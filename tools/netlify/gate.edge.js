// Netlify Edge Function: stateless /api + open game passthrough (no password gate).
// Built by tools/build-netlify.mjs, which fills in the cookie HMAC secret below at build time.
// Multiplayer/ranked need a WebSocket server and are reported as unavailable here.

const SECRET = "__SECRET__";
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const b64u = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const hmacKey = crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
const mac = async s => hex(await crypto.subtle.sign("HMAC", await hmacKey, enc.encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const cookies = req => Object.fromEntries((req.headers.get("cookie") || "").split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf("="); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
const sign = async obj => { const p = b64u(JSON.stringify(obj)); return p + "." + (await mac("d:" + p)); };
const open = async s => { if (!s || !s.includes(".")) return null; const [p, m] = s.split("."); if (!same(m, await mac("d:" + p))) return null; try { return JSON.parse(unb64u(p)); } catch { return null; } };
const COOKIE = (n, v, age) => `${n}=${encodeURIComponent(v)}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", ...extra } });

// ───────────────────────── stateless API (profile + coins live in signed cookies) ─────────────────────────
const AVATARS = ["modi","rahul","didi","trump","yogi","nitin","ravi","lalu","amit","dhruv","akhilesh","vijay","amitabh","samay","mbapu","putin","kim_jong_un","melodi","hitler","queen_elizabeth","duggu_sir","sumo_sonii"];
const STYLE_CHAR = { modi_thali:"modi", rahul_khatakhat:"rahul", didi_khela:"didi", trump_visa:"trump", yogi_naam:"yogi", nitin_toll:"nitin", ravi_dhishoom:"ravi", lalu_samosa:"lalu", mbapu_bandar:"mbapu", amit_chronology:"amit", dhruv_bell:"dhruv", duggu_test:"duggu_sir", sumo_hathi:"sumo_sonii", kim_rocket:"kim_jong_un", melodi_vesuvio:"melodi", putin_frozen:"putin", hitler_safe:"hitler", queen_salute:"queen_elizabeth" };
const BOSS = new Set(["kim_rocket","melodi_vesuvio","putin_frozen","hitler_safe","queen_salute"]);
const price = s => (BOSS.has(s) ? 2500 : 1500);
const NAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,15}$/;
const BAD = /madarchod|maderchod|bhosd|bakchod|chutiya|chudai|gandu|haramzada|bhadwa|randi|lund|fuck|shit|bitch|nigg/i;
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const randomName = () => { const A = ["Chalak","Toofan","Sher","Jugaadu","Desi","Rangeela","Bindaas","Dhakad"], B = ["Yodha","Mantri","Neta","Sher","Babu","Bhai","Pehlwan"]; return (A[rnd(A.length)] + B[rnd(B.length)] + (1000 + rnd(9000))).slice(0, 16); };
const body = async req => { try { return await req.json(); } catch { return {}; } };

async function api(req, url) {
  const act = url.searchParams.get("action"), p = url.pathname, M = req.method;
  let prof = await open(cookies(req).ss_p);
  const out = async (status, data, p2 = prof) => json(status, data, p2 ? { "set-cookie": COOKIE("ss_p", await sign(p2), 31536000) } : {});
  const prOut = q => ({ username: q.u, avatar: q.a, guest: true, renameAt: q.ra || 0 });
  // unlock-all: every style is owned in this build
  const ALLS = Object.keys(STYLE_CHAR).filter(k => k !== "dhruv_bell");
  const wal = q => ({ coins: q.c || 0, owned: ALLS, equipped: q.e || {} });

  if (p === "/api/ice") return json(200, { iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }], relay: false });
  if (p === "/api/profile") {
    if (act === "start" && M === "POST") { const b = await body(req); if (!prof) prof = { u: randomName(), a: AVATARS.includes(b.avatar) ? b.avatar : AVATARS[rnd(14)], ra: 0, c: 0, o: [], e: {} }; return out(200, prOut(prof)); }
    if (!prof) return json(401, { error: "No profile" });
    if (act === "check") { const n = (url.searchParams.get("name") || "").trim(); const why = !NAME_RE.test(n) ? "Use 5-16 English letters, numbers and _, starting with a letter" : BAD.test(n) ? "This name can't be used" : null; return json(200, why ? { ok: false, reason: why } : { ok: true }); }
    if (act === "update" && M === "POST") {
      const b = await body(req);
      if (typeof b.avatar === "string") { if (!AVATARS.includes(b.avatar)) return json(400, { error: "Bad avatar" }); prof.a = b.avatar; }
      if (typeof b.username === "string" && b.username.trim() !== prof.u) {
        if ((prof.ra || 0) > Date.now()) return json(429, { error: "You can rename once every 30 days" });
        const n = b.username.trim(); if (!NAME_RE.test(n) || BAD.test(n)) return json(400, { error: "This name can't be used" });
        prof.u = n; prof.ra = Date.now() + 30 * 864e5;
      }
      return out(200, prOut(prof));
    }
    if (act === "profile" && M === "DELETE") return json(200, { ok: true }, { "set-cookie": "ss_p=; Path=/; Max-Age=0" });
    return json(404, { error: "Not found" });
  }
  if (p === "/api/auth") {
    if (act === "nonce") return json(503, { error: "Sign-in isn't available on this server. Guest progress is saved for you." });
    if (act === "me") return json(401, { error: "Not signed in" });
    if (act === "logout" || act === "sync") return json(200, { ok: true, progress: {} });
    return json(404, { error: "Not found" });
  }
  if (p === "/api/coins") {
    if (!prof) return json(401, { error: "No profile" });
    const b = M === "POST" ? await body(req) : {};
    switch (act) {
      case "sync": return out(200, { wallet: wal(prof) });
      case "start": { // self-verifying ticket: ss_<kind><time36><sig> (matches the client's /^ss_[A-Za-z0-9_-]{16,64}$/)
        const k = ({ match: "m", daily: "d", story: "s" })[String(b.kind)] || "m", t = Date.now().toString(36).padStart(9, "0");
        return json(200, { ticket: "ss_" + k + t + (await mac("t:" + k + t)).slice(0, 24) });
      }
      case "finish": {
        // stateless: a ticket can't be tracked for re-use, so rewards stay tiny and need a >=4s fight.
        const tk = String(b.ticket || ""), k = tk[3], t = tk.slice(4, 13), sig = tk.slice(13);
        let n = 0;
        if (tk.startsWith("ss_") && sig.length === 24 && same(sig, (await mac("t:" + k + t)).slice(0, 24))) {
          const age = Date.now() - parseInt(t, 36);
          if (age >= 4000 && age < 36e5) n = k === "d" ? (b.won ? 20 : 0) : (b.won ? 5 : 1);
        }
        if (n) prof.c = (prof.c || 0) + n;
        return out(200, { wallet: wal(prof), gained: n ? [{ kind: k === "d" ? "daily" : "fight", coins: n }] : [] });
      }
      case "buy": { const s = String(b.style); if (!STYLE_CHAR[s] || s === "dhruv_bell") return json(400, { error: "Unknown style" }); if (ALLS.includes(s)) return out(200, { wallet: wal(prof) }); if ((prof.c || 0) < price(s)) return json(402, { error: "Not enough coins", wallet: wal(prof) }); prof.c -= price(s); prof.o = [...(prof.o || []), s]; return out(200, { wallet: wal(prof) }); }
      case "equip": { const c = String(b.char), s = b.style; prof.e = prof.e || {}; if (s === null || s === undefined) prof.e[c] = null; else { if (STYLE_CHAR[s] !== c || !ALLS.includes(s)) return json(403, { error: "Not owned" }); prof.e[c] = s; } return out(200, { wallet: wal(prof) }); }
      case "pass": { const c = String(b.char); let s = (prof.e || {})[c]; if (s === undefined) s = ALLS.find(k => STYLE_CHAR[k] === c); if (!s || !ALLS.includes(s)) return json(404, { error: "No style" }); return json(200, { style: s, pass: await sign({ s, c, r: b.room, o: b.role }) }); }
      case "check": { const d = await open(String(b.pass)); if (!d || d.c !== b.char || d.r !== b.room || d.o === b.role) return json(403, { error: "Bad pass" }); return json(200, { style: d.s }); }
      default: return json(404, { error: "Not found" });
    }
  }
  if (p === "/api/pay") return json(prof ? 503 : 401, { error: "Buying coins isn't available on this server." });
  if (p === "/api/mm/leaderboard") return json(200, { protocol: 3, rows: [] });
  if (p === "/api/mm/me" || p.startsWith("/api/mm/") || p.startsWith("/api/room")) return json(503, { error: "Online play needs the game server; it isn't available on this host." });
  return json(404, { error: "Not found" });
}

// ───────────────────────── router ─────────────────────────
export default async (request, context) => {
  const url = new URL(request.url);
  if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
  if (url.pathname.startsWith("/api/")) return api(request, url);
  return context.next();
};

export const config = { path: "/*" };
