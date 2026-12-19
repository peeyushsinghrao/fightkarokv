// Sansad Showdown local backend.
// Serves the mirrored client from ../reference/site-mirror and implements the /api/* surface the
// client calls (profile, auth, coins, pay, ice, room signalling, ranked matchmaking).
// Wire shapes come from reference/beautified/{main-CCWTWGpF,rooms-gTsKdpkn}.js.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { WebSocketServer } from 'ws';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../reference/site-mirror');
const OVERLAY = path.join(HERE, 'public'); // Staff Room build (tools/build-staff.mjs); wins over the mirror
const VENDOR = path.join(HERE, 'vendor');  // files the mirror is missing (see vendor/README.txt)
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
fs.mkdirSync(path.join(HERE, 'data'), { recursive: true });

// ───────────────────────── database ─────────────────────────
const db = new DatabaseSync(path.join(HERE, 'data', 'sansad.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS players(
  id TEXT PRIMARY KEY, name TEXT NOT NULL, name_lc TEXT NOT NULL UNIQUE, avatar TEXT NOT NULL,
  guest INTEGER NOT NULL DEFAULT 1, rename_at INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 1000, rd REAL NOT NULL DEFAULT 350, matches INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0, losses INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0,
  quits INTEGER NOT NULL DEFAULT 0, coins INTEGER NOT NULL DEFAULT 0,
  owned TEXT NOT NULL DEFAULT '[]', equipped TEXT NOT NULL DEFAULT '{}', progress TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS tickets(ticket TEXT PRIMARY KEY, player TEXT NOT NULL, kind TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY, a TEXT NOT NULL, b TEXT NOT NULL, ra REAL NOT NULL, rb REAL NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS reports(match_id TEXT NOT NULL, player TEXT NOT NULL, result TEXT NOT NULL, delta REAL NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(match_id, player));
`);
const q = {
  byId: db.prepare('SELECT * FROM players WHERE id=?'),
  byName: db.prepare('SELECT * FROM players WHERE name_lc=?'),
  insert: db.prepare('INSERT INTO players(id,name,name_lc,avatar,created) VALUES(?,?,?,?,?)'),
};

// ───────────────────────── constants (from client) ─────────────────────────
const AVATARS = ['modi','rahul','didi','trump','yogi','nitin','ravi','lalu','amit','dhruv','akhilesh','vijay','amitabh','samay','mbapu','putin','kim_jong_un','melodi','hitler','queen_elizabeth','duggu_sir','sumo_sonii'];
const NAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,15}$/;
const STYLE_CHAR = { modi_thali:'modi', rahul_khatakhat:'rahul', didi_khela:'didi', trump_visa:'trump', yogi_naam:'yogi', nitin_toll:'nitin', ravi_dhishoom:'ravi', lalu_samosa:'lalu', mbapu_bandar:'mbapu', amit_chronology:'amit', dhruv_bell:'dhruv', duggu_test:'duggu_sir', sumo_hathi:'sumo_sonii', kim_rocket:'kim_jong_un', melodi_vesuvio:'melodi', putin_frozen:'putin', hitler_safe:'hitler', queen_salute:'queen_elizabeth' };
const BOSS_STYLES = new Set(['kim_rocket','melodi_vesuvio','putin_frozen','hitler_safe','queen_salute']);
const DISABLED_STYLES = new Set(['dhruv_bell']);
const price = s => (BOSS_STYLES.has(s) ? 2500 : 1500);
const REWARD = { fightWon: 5, fightLost: 1, daily: 20 };
const BAD = /madarchod|maderchod|bhosd|bakchod|chutiya|chudai|gandu|haramzada|bhadwa|randi|lund|fuck|shit|bitch|nigg/i;
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }], relay: false };

// ───────────────────────── helpers ─────────────────────────
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.mp3':'audio/mpeg','.mp4':'video/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.glb':'model/gltf-binary','.wasm':'application/wasm','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml' };
const rid = n => crypto.randomBytes(n).toString('base64url');
const json = (res, status, body, headers = {}) => { const s = JSON.stringify(body); res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers }); res.end(s); };
const readBody = req => new Promise(r => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n < 1e6) c.push(d); }); req.on('end', () => { try { r(JSON.parse(Buffer.concat(c).toString() || '{}')); } catch { r({}); } }); req.on('error', () => r({})); });
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
const sidOf = req => cookies(req).ss_sid;
const playerOf = req => { const s = sidOf(req); return s ? q.byId.get(s) ?? null : null; };
// unlock-all: every style is owned in this private build (the original sells them for coins)
const ALL_STYLES = () => Object.keys(STYLE_CHAR).filter(k => !DISABLED_STYLES.has(k));
const wallet = p => ({ coins: p.coins, owned: ALL_STYLES(), equipped: JSON.parse(p.equipped) });
const randomName = () => { const A = ['Chalak','Toofan','Sher','Jugaadu','Desi','Rangeela','Bindaas','Dhakad']; const B = ['Yodha','Mantri','Neta','Sher','Babu','Bhai','Pehlwan']; for (;;) { const n = A[Math.random()*A.length|0] + B[Math.random()*B.length|0] + (1000 + Math.random()*9000|0); if (!q.byName.get(n.toLowerCase())) return n.slice(0, 16); } };
const profileOut = p => ({ username: p.name, avatar: p.avatar, guest: !!p.guest, renameAt: p.rename_at });
const mePublic = p => ({ name: p.name, avatar: p.avatar, rating: Math.round(p.rating), rd: Math.round(p.rd), matches: p.matches });
const nameCheck = (name, selfId) => {
  if (!NAME_RE.test(name)) return 'Use 5-16 English letters, numbers and _, starting with a letter';
  if (BAD.test(name)) return 'This name can\'t be used';
  const o = q.byName.get(name.toLowerCase());
  if (o && o.id !== selfId) return 'Already taken';
  return null;
};

// ───────────────────────── HTTP API ─────────────────────────
async function api(req, res, url) {
  const p = url.pathname, act = url.searchParams.get('action'), M = req.method;
  const me = playerOf(req);

  if (p === '/api/ice') return json(res, 200, ICE);

  // ── profile ──
  if (p === '/api/profile') {
    if (act === 'start' && M === 'POST') {
      const b = await readBody(req);
      if (me) return json(res, 200, profileOut(me));
      const id = rid(18), name = randomName(), avatar = AVATARS.includes(b.avatar) ? b.avatar : AVATARS[Math.random()*14|0];
      q.insert.run(id, name, name.toLowerCase(), avatar, Date.now());
      return json(res, 200, profileOut(q.byId.get(id)), { 'Set-Cookie': `ss_sid=${id}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` });
    }
    if (!me) return json(res, 401, { error: 'No profile' });
    if (act === 'check' && M === 'GET') {
      const name = (url.searchParams.get('name') || '').trim(); const why = nameCheck(name, me.id);
      return json(res, 200, why ? { ok: false, reason: why } : { ok: true });
    }
    if (act === 'update' && M === 'POST') {
      const b = await readBody(req); let name = me.name, avatar = me.avatar, renameAt = me.rename_at;
      if (typeof b.avatar === 'string') { if (!AVATARS.includes(b.avatar)) return json(res, 400, { error: 'Bad avatar' }); avatar = b.avatar; }
      if (typeof b.username === 'string' && b.username.trim() !== me.name) {
        if (me.rename_at > Date.now()) return json(res, 429, { error: 'You can rename once every 30 days' });
        const n = b.username.trim(), why = nameCheck(n, me.id); if (why) return json(res, 400, { error: why });
        name = n; renameAt = me.guest && me.matches === 0 && !me.rename_at ? Date.now() + 0 : Date.now() + 30 * 864e5;
        if (me.name_lc === name.toLowerCase()) renameAt = me.rename_at;
      }
      db.prepare('UPDATE players SET name=?, name_lc=?, avatar=?, rename_at=? WHERE id=?').run(name, name.toLowerCase(), avatar, renameAt, me.id);
      return json(res, 200, profileOut(q.byId.get(me.id)));
    }
    if (act === 'profile' && M === 'DELETE') { db.prepare('DELETE FROM players WHERE id=?').run(me.id); return json(res, 200, { ok: true }, { 'Set-Cookie': 'ss_sid=; Path=/; Max-Age=0' }); }
    return json(res, 404, { error: 'Not found' });
  }

  // ── auth (Google sign-in is not available locally; guests are full players) ──
  if (p === '/api/auth') {
    if (act === 'nonce') return json(res, 503, { error: 'Sign-in isn\'t available on this server. Guest progress is saved for you.' });
    if (act === 'me') return me ? json(res, 200, { name: me.name, progress: JSON.parse(me.progress) }) : json(res, 401, { error: 'Not signed in' });
    if (act === 'sync' && M === 'POST') { if (!me) return json(res, 401, { error: 'Not signed in' }); const b = await readBody(req); if (b.progress) db.prepare('UPDATE players SET progress=? WHERE id=?').run(JSON.stringify(b.progress), me.id); return json(res, 200, { progress: b.progress ?? {} }); }
    if (act === 'logout') return json(res, 200, { ok: true });
    if (act === 'account' && M === 'DELETE') { if (me) db.prepare('DELETE FROM players WHERE id=?').run(me.id); return json(res, 200, { ok: true }, { 'Set-Cookie': 'ss_sid=; Path=/; Max-Age=0' }); }
    return json(res, 404, { error: 'Not found' });
  }

  // ── coins / wallet ──
  if (p === '/api/coins') {
    if (!me) return json(res, 401, { error: 'No profile' });
    const b = M === 'POST' ? await readBody(req) : {};
    const give = (n) => db.prepare('UPDATE players SET coins=coins+? WHERE id=?').run(n, me.id);
    const out = (extra = {}) => json(res, 200, { wallet: wallet(q.byId.get(me.id)), ...extra });
    switch (act) {
      case 'sync': return out();
      case 'start': {
        const t = 'ss_' + rid(18); db.prepare('INSERT INTO tickets(ticket,player,kind,at) VALUES(?,?,?,?)').run(t, me.id, String(b.kind || 'match'), Date.now());
        return json(res, 200, { ticket: t });
      }
      case 'finish': {
        const t = db.prepare('SELECT * FROM tickets WHERE ticket=? AND player=?').get(String(b.ticket), me.id);
        if (!t || t.used || Date.now() - t.at < 4000) return out({ gained: [] });
        db.prepare('UPDATE tickets SET used=1 WHERE ticket=?').run(t.ticket);
        const n = t.kind === 'daily' ? (b.won ? REWARD.daily : 0) : (b.won ? REWARD.fightWon : REWARD.fightLost);
        if (n) give(n);
        return out({ gained: n ? [{ kind: t.kind === 'daily' ? 'daily' : 'fight', coins: n }] : [] });
      }
      case 'buy': {
        const s = String(b.style);
        if (!STYLE_CHAR[s] || DISABLED_STYLES.has(s)) return json(res, 400, { error: 'Unknown style' });
        const owned = ALL_STYLES(); if (owned.includes(s)) return out();
        if (me.coins < price(s)) return json(res, 402, { error: 'Not enough coins', wallet: wallet(me) });
        owned.push(s); db.prepare('UPDATE players SET coins=coins-?, owned=? WHERE id=?').run(price(s), JSON.stringify(owned), me.id);
        return out();
      }
      case 'equip': {
        const eq = JSON.parse(me.equipped), c = String(b.char), s = b.style;
        if (!AVATARS.includes(c)) return json(res, 400, { error: 'Bad character' });
        if (s === null || s === undefined) eq[c] = null;
        else { if (STYLE_CHAR[s] !== c || !ALL_STYLES().includes(s)) return json(res, 403, { error: 'Not owned' }); eq[c] = s; }
        db.prepare('UPDATE players SET equipped=? WHERE id=?').run(JSON.stringify(eq), me.id); return out();
      }
      case 'pass': { // sign the equipped style so the opponent can render it in a friend room
        const eq = JSON.parse(me.equipped), c = String(b.char); let s = eq[c];
        if (s === undefined) s = ALL_STYLES().find(k => STYLE_CHAR[k] === c);
        if (!s || !ALL_STYLES().includes(s)) return json(res, 404, { error: 'No style' });
        return json(res, 200, { style: s, pass: passSign({ s, c, r: b.room, o: b.role }) });
      }
      case 'check': { const d = passOpen(String(b.pass)); if (!d || d.c !== b.char || d.r !== b.room || d.o === b.role) return json(res, 403, { error: 'Bad pass' }); return json(res, 200, { style: d.s }); }
      case 'adticket': case 'adtest': return json(res, 404, { error: 'Not found' });
    }
    return json(res, 404, { error: 'Not found' });
  }

  // ── payments (no gateway locally) ──
  if (p === '/api/pay') return json(res, me ? 503 : 401, { error: 'Buying coins isn\'t available on this server.' });

  // ── ranked REST ──
  if (p === '/api/mm/me') return me ? json(res, 200, { protocol: 3, signedIn: true, me: { ...mePublic(me), wins: me.wins, losses: me.losses, streak: me.streak } }) : json(res, 401, { error: 'No profile' });
  if (p === '/api/mm/leaderboard') {
    const rows = db.prepare('SELECT name,avatar,rating,wins,losses FROM players WHERE matches>0 ORDER BY rating DESC, wins DESC LIMIT 100').all()
      .map((r, i, a) => ({ name: r.name, avatar: r.avatar, rating: Math.round(r.rating), wins: r.wins, losses: r.losses, position: i > 0 && Math.round(a[i-1].rating) === Math.round(r.rating) ? undefined : i + 1 }));
    let last = 1; rows.forEach((r, i) => { if (r.position === undefined) r.position = last; else last = r.position; });
    return json(res, 200, { protocol: 3, rows });
  }
  if (p === '/api/mm/player') {
    const r = q.byName.get((url.searchParams.get('name') || '').toLowerCase()); if (!r) return json(res, 404, { error: 'No such player' });
    return json(res, 200, { ...mePublic(r), wins: r.wins, losses: r.losses, streak: r.streak, history: [] });
  }
  if (p === '/api/mm/result' && M === 'POST') return mmResult(req, res, me);
  if (p === '/api/mm/rematch' && M === 'POST') return json(res, 410, { error: 'Too late' });

  // ── rooms: HTTP fallbacks / live-room helpers ──
  if (p === '/api/room/join' && M === 'GET') {
    const r = rooms.get((url.searchParams.get('code') || '').toUpperCase()); if (!r || !r.offer) return json(res, 404, { error: 'Room not found' });
    return json(res, 200, { offer: r.offer, ice: ICE });
  }
  if (p === '/api/room/answer' && M === 'POST') {
    const r = rooms.get((url.searchParams.get('code') || '').toUpperCase()); if (!r || !r.offer) return json(res, 404, { error: 'Room not found' });
    if (r.answer) return json(res, 409, { error: 'Room is full' });
    const b = await readBody(req); if (!b.answer?.sdp) return json(res, 400, { error: 'Bad answer' });
    r.answer = b.answer; wsSend(r.host, { t: 'answer', desc: b.answer }); return json(res, 200, { ok: true });
  }
  if (p === '/api/room/close') { const r = rooms.get((url.searchParams.get('code') || '').toUpperCase()); if (r && r.secret === url.searchParams.get('secret')) closeRoom(r.code); return json(res, 200, { ok: true }); }
  if (p === '/api/room') return roomHttp(req, res, url);

  return json(res, 404, { error: 'Not found' });
}

// signed style pass (HMAC) so friend rooms can show the host's equipped style
const SECRET = (() => { const f = path.join(HERE, 'data', 'secret.key'); if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32)); return fs.readFileSync(f); })();
const passSign = o => { const b = Buffer.from(JSON.stringify(o)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); };
const passOpen = s => { const [b, m] = s.split('.'); if (!b || !m) return null; const e = crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); if (m.length !== e.length || !crypto.timingSafeEqual(Buffer.from(m), Buffer.from(e))) return null; try { return JSON.parse(Buffer.from(b, 'base64url').toString()); } catch { return null; } };

// ───────────────────────── rooms (WebRTC signalling) ─────────────────────────
const rooms = new Map(); // code -> {code,secret,offer,answer,host,ready,expires}
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => { for (;;) { let c = ''; for (let i = 0; i < 4; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]; if (!rooms.has(c)) return c; } };
const wsSend = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
function closeRoom(code) { const r = rooms.get(code); if (!r) return; rooms.delete(code); try { r.host?.close(1000); } catch {} }
setInterval(() => { const now = Date.now(); for (const [c, r] of rooms) if (r.expires < now) closeRoom(c); }, 15000).unref();

// plain-HTTP polling fallback used only when the live WebSocket room is unavailable
const pollRooms = new Map(); // code -> {secret, offer, answer, waiters:[], expires}
async function roomHttp(req, res, url) {
  const code = (url.searchParams.get('code') || '').toUpperCase(), act = url.searchParams.get('action'), M = req.method;
  if (M === 'POST' && !code && !act) {
    const b = await readBody(req); if (!b.offer?.sdp) return json(res, 400, { error: 'Bad offer' });
    const c = newCode(), secret = rid(18); pollRooms.set(c, { secret, offer: b.offer, answer: null, waiters: [], expires: Date.now() + 6e5 });
    return json(res, 200, { code: c, secret });
  }
  const r = pollRooms.get(code); if (!r || r.expires < Date.now()) return json(res, 404, { error: 'Room not found' });
  if (M === 'GET' && !act && !url.searchParams.get('secret')) return json(res, 200, { offer: r.offer, ice: ICE });
  if (M === 'POST' && act === 'answer') { if (r.answer) return json(res, 409, { error: 'Room is full' }); const b = await readBody(req); r.answer = b.answer; r.waiters.splice(0).forEach(f => f()); return json(res, 200, { ok: true }); }
  if (url.searchParams.get('secret') !== r.secret) return json(res, 403, { error: 'Forbidden' });
  if (M === 'DELETE') { pollRooms.delete(code); return json(res, 200, { ok: true }); }
  if (M === 'GET') { // long-poll for the guest's answer
    if (!r.answer) await new Promise(f => { r.waiters.push(f); setTimeout(f, Math.min(25, Number(url.searchParams.get('wait')) || 25) * 1000); });
    return r.answer ? json(res, 200, { answer: r.answer }) : json(res, 200, { answer: null });
  }
  return json(res, 404, { error: 'Not found' });
}

// ───────────────────────── ranked matchmaking ─────────────────────────
const queue = new Map();   // playerId -> {ws, since}
const online = new Map();  // playerId -> ws
const pending = new Map(); // matchId -> {a,b,accepted:Set,timer,hostId}
const cooldown = new Map();// playerId -> until
const ACCEPT_MS = 15000;
const windowFor = ms => { const t = ms / 1000; return t >= 40 ? Infinity : Math.min(500, 75 + 12 * t); };

function hello(ws, p) { wsSend(ws, { t: 'hello', me: mePublic(p), wins: p.wins, losses: p.losses, streak: p.streak, quits: p.quits }); }
function enqueue(id, ws) { queue.set(id, { ws, since: Date.now() }); wsSend(ws, { t: 'queued' }); }
function tick() {
  const now = Date.now(), ids = [...queue.keys()];
  for (const [id, e] of queue) { const p = q.byId.get(id); if (!p) { queue.delete(id); continue; } wsSend(e.ws, { t: 'queue', searching: queue.size, window: Number.isFinite(windowFor(now - e.since)) ? Math.round(windowFor(now - e.since)) : null }); }
  const used = new Set();
  for (const a of ids) {
    if (used.has(a) || !queue.has(a)) continue;
    const pa = q.byId.get(a); let best = null, bd = Infinity;
    for (const b of ids) {
      if (b === a || used.has(b) || !queue.has(b)) continue;
      const pb = q.byId.get(b), d = Math.abs(pa.rating - pb.rating);
      const w = Math.max(windowFor(now - queue.get(a).since), windowFor(now - queue.get(b).since));
      if (d <= w && d < bd) { best = b; bd = d; }
    }
    if (best) { used.add(a); used.add(best); makeMatch(a, best); }
  }
}
setInterval(tick, 1000).unref();
function makeMatch(a, b) {
  const pa = q.byId.get(a), pb = q.byId.get(b), id = rid(9), wa = queue.get(a).ws, wb = queue.get(b).ws;
  queue.delete(a); queue.delete(b);
  db.prepare('INSERT INTO matches(id,a,b,ra,rb,at) VALUES(?,?,?,?,?,?)').run(id, a, b, pa.rating, pb.rating, Date.now());
  const m = { id, a, b, accepted: new Set(), hostId: Math.random() < .5 ? a : b, timer: setTimeout(() => expire(id), ACCEPT_MS + 1500) };
  pending.set(id, m);
  wsSend(wa, { t: 'found', id, opp: { name: pb.name, avatar: pb.avatar, rating: Math.round(pb.rating) }, acceptMs: ACCEPT_MS, earlier: 0 });
  wsSend(wb, { t: 'found', id, opp: { name: pa.name, avatar: pa.avatar, rating: Math.round(pa.rating) }, acceptMs: ACCEPT_MS, earlier: 0 });
}
const other = (m, id) => (m.a === id ? m.b : m.a);
function dropMatch(id) { const m = pending.get(id); if (m) { clearTimeout(m.timer); pending.delete(id); } return m; }
function expire(id) { const m = pending.get(id); if (!m) return; for (const pid of [m.a, m.b]) { if (m.accepted.has(pid)) { const ws = online.get(pid); if (ws) { wsSend(ws, { t: 'requeued', why: 'opp-timeout' }); enqueue(pid, ws); } } else { cool(pid, 'dodge'); } } dropMatch(id); }
function cool(pid, why) { const until = Date.now() + 30000; cooldown.set(pid, until); const ws = online.get(pid); wsSend(ws, { t: 'cooldown', until, why }); }
function onMm(pid, ws, m) {
  switch (m.t) {
    case 'cancel': queue.delete(pid); wsSend(ws, { t: 'cancelled', why: 'cancelled' }); break;
    case 'accept': { const mm = pending.get(m.id); if (!mm || !(mm.a === pid || mm.b === pid)) break; mm.accepted.add(pid); wsSend(online.get(other(mm, pid)), { t: 'opp-accepted' });
      if (mm.accepted.size === 2) { clearTimeout(mm.timer); mm.timer = setTimeout(() => dropMatch(m.id), 120000); for (const x of [mm.a, mm.b]) wsSend(online.get(x), { t: 'go', id: mm.id, role: x === mm.hostId ? 'host' : 'guest' }); } break; }
    case 'decline': { const mm = dropMatch(m.id); if (!mm) break; cool(pid, 'dodge'); const o = other(mm, pid), ow = online.get(o); wsSend(ow, { t: 'requeued', why: 'opp-declined' }); if (ow) enqueue(o, ow); break; }
    case 'room': { const mm = pending.get(m.id); if (mm && mm.hostId === pid) wsSend(online.get(other(mm, pid)), { t: 'room', id: m.id, code: String(m.code) }); break; }
    case 'connected': break;
    case 'failed': { const mm = dropMatch(m.id); if (!mm) break; for (const x of [mm.a, mm.b]) { const w = online.get(x); wsSend(w, { t: 'requeued', why: 'failed' }); if (w) enqueue(x, w); } break; }
  }
}

function mmResult(req, res, me) {
  return readBody(req).then(b => {
    if (!me) return json(res, 401, { error: 'No profile' });
    const m = db.prepare('SELECT * FROM matches WHERE id=?').get(String(b.id));
    if (!m || (m.a !== me.id && m.b !== me.id)) return json(res, 404, { error: 'No such match' });
    const rep = b.report || {}, outcome = ['win', 'loss', 'void'].includes(rep.outcome) ? rep.outcome : 'void';
    if (db.prepare('SELECT 1 FROM reports WHERE match_id=? AND player=?').get(m.id, me.id)) return json(res, 409, { error: 'Already reported' });
    const mine = m.a === me.id ? m.ra : m.rb, theirs = m.a === me.id ? m.rb : m.ra;
    let delta = 0, result = outcome;
    if (outcome !== 'void') { const exp = 1 / (1 + 10 ** ((theirs - mine) / 400)), K = me.matches < 20 ? 40 : 24; delta = Math.round(K * ((outcome === 'win' ? 1 : 0) - exp)); }
    const rating = me.rating + delta, matches = me.matches + (outcome === 'void' ? 0 : 1), rd = Math.max(60, 350 - 12 * matches);
    const w = me.wins + (outcome === 'win' ? 1 : 0), l = me.losses + (outcome === 'loss' ? 1 : 0);
    const streak = outcome === 'win' ? Math.max(0, me.streak) + 1 : outcome === 'loss' ? Math.min(0, me.streak) - 1 : me.streak;
    db.prepare('UPDATE players SET rating=?, rd=?, matches=?, wins=?, losses=?, streak=? WHERE id=?').run(rating, rd, matches, w, l, streak, me.id);
    db.prepare('INSERT INTO reports(match_id,player,result,delta,at) VALUES(?,?,?,?,?)').run(m.id, me.id, result, delta, Date.now());
    return json(res, 200, { result, delta, rating: Math.round(rating), rd: Math.round(rd), matches, weight: outcome === 'void' ? 0 : 1, how: rep.how || 'ko' });
  });
}

// ───────────────────────── static files ─────────────────────────
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const clean = path.posix.normalize(rel);
  if (clean.includes('..')) { res.writeHead(400); return res.end(); }
  const base = path.posix.basename(clean);
  const cands = [path.join(OVERLAY, clean), path.join(ROOT, clean), path.join(ROOT, 'pages', clean), path.join(ROOT, 'pages', clean + '.html'),
    // the game asks for its Draco decoder under /assets/, but the Stage 1 mirror stored the wasm in /wasm/ and missed the wrapper
    ...(clean.startsWith('/assets/draco_') ? [path.join(ROOT, 'wasm', base), path.join(VENDOR, base)] : [])];
  const file = cands.find(f => (f.startsWith(ROOT) || f.startsWith(OVERLAY) || f.startsWith(VENDOR)) && fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  const fromOverlay = file.startsWith(OVERLAY); // Staff Room build files keep the original URLs, so never cache them hard
  const st = fs.statSync(file), ext = path.extname(file).toLowerCase();
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': fromOverlay ? 'no-cache' : /\/assets\//.test(clean) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  const rng = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (rng) { const s = rng[1] ? +rng[1] : 0, e = rng[2] ? Math.min(+rng[2], st.size - 1) : st.size - 1; if (s > e || s >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); } res.writeHead(206, { ...headers, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 }); return req.method === 'HEAD' ? res.end() : fs.createReadStream(file, { start: s, end: e }).pipe(res); }
  res.writeHead(200, { ...headers, 'Content-Length': st.size });
  req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res);
}

// ───────────────────────── server wiring ─────────────────────────
const SEC_HEADERS = { 'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' };

const server = http.createServer(async (req, res) => {
  try {
    for (const [k, v] of Object.entries(SEC_HEADERS)) res.setHeader(k, v);
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('User-agent: *\nDisallow: /\n'); }
    if (url.pathname === '/sitemap.xml') { res.writeHead(404); return res.end(); }
    if (url.pathname === '/__noop.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end('/* analytics disabled */'); }
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    return serveStatic(req, res, url);
  } catch (e) { console.error(e); if (!res.headersSent) json(res, 500, { error: 'Server error' }); else res.end(); }
});

const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/room/ws') return wss.handleUpgrade(req, socket, head, ws => roomWs(ws, url));
  if (url.pathname === '/api/mm/ws') return wss.handleUpgrade(req, socket, head, ws => mmWs(ws, req, url));
  socket.destroy();
});

function roomWs(ws, url) {
  const code = url.searchParams.get('code'), secret = url.searchParams.get('secret');
  let room;
  if (code) { // resume after a dropped socket
    room = rooms.get(code.toUpperCase());
    if (!room) return ws.close(4404);
    if (room.secret !== secret) return ws.close(4403);
    room.host = ws; wsSend(ws, { t: 'resumed', ready: room.ready });
    if (room.answer) wsSend(ws, { t: 'answer', desc: room.answer });
  } else {
    room = { code: newCode(), secret: rid(18), offer: null, answer: null, host: ws, ready: false, expires: Date.now() + 6e5 };
    rooms.set(room.code, room);
    wsSend(ws, { t: 'room', code: room.code, secret: room.secret, ice: ICE });
  }
  ws.on('message', d => {
    let m; try { m = JSON.parse(String(d)); } catch { return; }
    if (m.t === 'offer') { if (!m.desc?.sdp) return ws.close(4400); room.offer = m.desc; room.ready = true; wsSend(ws, { t: 'ready' }); }
    else if (m.t === 'close') closeRoom(room.code);
  });
  ws.on('close', () => { if (room.host === ws) room.host = null; });
}

function mmWs(ws, req, url) {
  if (url.searchParams.get('v') !== '3') return ws.close(4426);
  const p = playerOf(req); if (!p) return ws.close(4401);
  const until = cooldown.get(p.id);
  const prev = online.get(p.id); if (prev && prev !== ws) { queue.delete(p.id); try { prev.close(4409); } catch {} }
  online.set(p.id, ws);
  hello(ws, p);
  if (until && until > Date.now()) { wsSend(ws, { t: 'cooldown', until, why: 'dodge' }); return; }
  enqueue(p.id, ws);
  ws.on('message', d => { let m; try { m = JSON.parse(String(d)); } catch { return; } onMm(p.id, ws, m); });
  ws.on('close', () => {
    if (online.get(p.id) === ws) online.delete(p.id);
    if (queue.get(p.id)?.ws === ws) queue.delete(p.id);
    for (const [id, m] of pending) if ((m.a === p.id || m.b === p.id) && !m.accepted.has(p.id)) { dropMatch(id); const o = other(m, p.id), ow = online.get(o); wsSend(ow, { t: 'requeued', why: 'opp-left' }); if (ow) enqueue(o, ow); }
  });
}

server.listen(PORT, HOST, () => console.log(`Sansad Showdown server on http://localhost:${PORT}  (client: ${ROOT})`));
