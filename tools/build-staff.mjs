// build-staff.mjs - generate the "Staff Room" overlay in app/public/ from staff/*.json
//   node build-staff.mjs
// The mirror (reference/site-mirror) is NEVER modified. We parse the pinned minified bundle with acorn,
// insert properties into every character-keyed table, add a Staff Room row to the select screen,
// register the custom super, and copy models/faces. The server serves app/public/ before the mirror.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as acorn from 'acorn';

const ROOT = path.resolve(import.meta.dirname, '..');
const MIRROR = path.join(ROOT, 'reference/site-mirror');
const OUT = path.join(ROOT, 'app/public');
const STAFF = path.join(ROOT, 'staff');
const specs = fs.readdirSync(STAFF)
  .filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(STAFF, f), 'utf8')))
  .filter(s => s.id && (s.bake || s.builder))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.id.localeCompare(b.id));
if (!specs.length) throw new Error('no staff specs found');
const ids = specs.map(s => s.id);
// content-hash in model/portrait file names: the service worker caches /models and /faces by ?v, so renamed files can never go stale
// a character's built files: staff/out/ (local, git-ignored bakes) first, else the committed staff/models/
const staffFile = rel => { const out = path.join(ROOT, 'staff/out', rel); if (fs.existsSync(out)) return out; const kept = path.join(ROOT, 'staff/models', rel); return fs.existsSync(kept) ? kept : out; };
const fileTag = id => { const h = crypto.createHash('sha1'); for (const f of [`${id}.glb`, `${id}.mobile.glb`, `faces/${id}.webp`]) h.update(fs.readFileSync(staffFile(f))); return h.digest('hex').slice(0, 8); };
const tags = Object.fromEntries(ids.map(i => [i, fileTag(i)]));
// the tag drives the service-worker cache purge, so it must change whenever ANY shipped staff file changes
const buildTag = 'staff-' + (() => {
  const h = crypto.createHash('sha1').update(JSON.stringify(specs));
  for (const dir of ['staff/super', 'staff/entry', 'staff/audio', 'staff/out', 'staff/out/faces', 'staff/models', 'staff/models/faces']) { const d = path.join(ROOT, dir); if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) { const fp = path.join(d, f); if (fs.statSync(fp).isFile()) h.update(f).update(fs.readFileSync(fp)); } }
  return h.digest('hex').slice(0, 8);
})();
const J = JSON.stringify;
const kname = p => p.key && (p.key.name ?? p.key.value);

const parse = src => acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
function walkAll(node, fn, parent = null) { fn(node, parent); for (const k in node) { const v = node[k]; if (v && typeof v === 'object') { if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && walkAll(x, fn, node)); else if (typeof v.type === 'string') walkAll(v, fn, node); } } }
const applyEdits = (src, edits) => { let out = src; for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end); return out; };

// ---------- per-spec generated source text ----------
const lines = s => J(s);
const soRecord = s => `{id:${J(s.id)},name:${J(s.nameplate)},fullName:${J(s.fullName)},party:${J(s.party)},accent:${J(s.accent)},look:{...oo,scale:${s.scale ?? 1}},walkFwd:${s.fighter.walkFwd},walkBack:${s.fighter.walkBack},jumpV:${s.fighter.jumpV},jumpVx:${s.fighter.jumpVx},damageMul:${s.fighter.damageMul},fightClips:!0,moveNames:${J(s.moveNames)},superName:${J(s.superName)},superDesc:${J(s.superDesc)},introLine:${J(s.introLine)},winLine:${J(s.winLine)},facePhoto:${J(`faces/${s.id}.${tags[s.id]}.webp`)},modelHeight:${s.modelHeight ?? s.scale ?? 1},${s.headScale !== undefined ? `headScale:${s.headScale},` : ''}dance:${J(s.dance)}}`;
const overrides = s => ({
  so: soRecord(s),
  Ha: J(s.superSfx),
  Nh: J(s.nameplate),
  Ph: J(s.callName ?? `${s.fullName} ji`),
  qh: J(s.superLines),
  Jh: J(s.excuses),
  s: J(s.headlines.big),
  c: J(s.headlines.close),
  Xh: J(s.taunts),
  iA: '`${nA}faces/' + s.id + '.' + tags[s.id] + '.webp`',
  Yn: J(s.id === 'duggu_sir' && fs.existsSync(path.join(ROOT, 'staff/audio/duggu_super.mp3')) ? '/assets/duggu_super.mp3' : (s.superClip ?? '/assets/bell-DW1wbKh0.mp3')),
  NC: '__StaffSuper',
  '#anon0': J(s.victimLines.grab),
  '#anon1': J(s.victimLines.tariff),
  '#anon2': J(s.victimLines.bulldozer),
});

// ---------- generic id-table patcher ----------
function patchTables(src, ast, keyOf) {
  const edits = []; let anon = 0; const seen = [];
  walkAll(ast, (node, parent) => {
    if (node.type !== 'ObjectExpression') return;
    const names = node.properties.map(kname);
    if (!names.includes('modi') && !names.includes('rahul')) {
      // tables like t_ (no modi) still carry per-fighter keys; handle only if they hold the base id
      if (!names.includes('dhruv') || names.length < 3) return;
    }
    if (!names.includes('dhruv')) return;
    let owner = parent?.type === 'VariableDeclarator' ? parent.id.name : parent?.type === 'AssignmentExpression' ? 'MemberExpression' : parent?.type === 'Property' ? '.' + kname(parent) : parent?.type;
    if (owner === 'MemberExpression' || owner === 'CallExpression') owner = '#anon' + anon++;
    const baseProp = node.properties.find(p => kname(p) === 'dhruv');
    const last = node.properties[node.properties.length - 1];
    let add = '';
    for (const s of specs) {
      const donorProp = node.properties.find(p => kname(p) === s.base) ?? baseProp;
      const ov = overrides(s)[owner];
      let val = ov ?? src.slice(donorProp.value.start, donorProp.value.end).replaceAll(`${s.base}.glb`, `${s.id}.${tags[s.id]}.glb`);
      add += `,${J(s.id)}:${val}`;
    }
    seen.push({ owner, overridden: owner in overrides(specs[0]) });
    edits.push({ start: last.end, end: last.end, text: add });
  });
  return { edits, seen };
}

// ---------- main bundle ----------
const mainSrc = fs.readFileSync(path.join(MIRROR, 'assets/main-CCWTWGpF.js'), 'utf8');
const mainAst = parse(mainSrc);
let { edits, seen } = patchTables(mainSrc, mainAst);
const need = ['so', 'Ha', 'Nh', 'Ph', 'qh', 'Jh', 's', 'c', 'Xh', 'iA', 'NC', 'kp', 'Ap', 'rh', 'ih', 'Ba', 'Yn', '#anon0', '#anon1', '#anon2'];
for (const n of need) if (!seen.find(x => x.owner === n)) throw new Error('table not found in bundle: ' + n);
console.log('patched tables:', seen.map(x => x.owner + (x.overridden ? '*' : '')).join(' '));

// prelude after the last import
const lastImport = mainAst.body.filter(n => n.type === 'ImportDeclaration').pop();
const baseMap = Object.fromEntries(specs.map(s => [s.id, s.base ?? 'dhruv']));
const prelude = `;var __STAFF=${J(ids)},__staffBase=${J(baseMap)},__staffSuper={};class __StaffSuper{constructor(e){const id=e.caster.char.id;return new(__staffSuper[id]??NC[__staffBase[id]??'dhruv'])(e)}}`;
edits.push({ start: lastImport.end, end: lastImport.end, text: prelude });
let out = applyEdits(mainSrc, edits);

// select screen: remove staff from chapter 1, add STAFF ROOM row, bump service-worker build id
const rep = (a, b) => { if (!out.includes(a)) throw new Error('anchor missing: ' + a.slice(0, 60)); out = out.replace(a, b); };
rep('[...r.filter(t=>!e.includes(t)),`random`]', '[...r.filter(t=>!e.includes(t)&&!__STAFF.includes(t)),`random`]');
rep('e.length&&t(`ch3`,`CHAPTER 3 · AGLA NETA KAUN?`,e,n)}KA()', 'e.length&&t(`ch3`,`CHAPTER 3 · AGLA NETA KAUN?`,e,n),__STAFF.length&&t(`staff`,`STAFF ROOM`,__STAFF,n)}KA()');
rep('sw.js?b=mxrp9h4d', `sw.js?b=${buildTag}`);
// privacy: no analytics in the private build (the original loads Google Tag Manager)
const GTAG = 'https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(nt)}'; // literal text inside a template string in the bundle
if (!out.includes(GTAG)) throw new Error('gtag anchor missing');
out = out.replace(GTAG, '/__noop.js');
// load the custom super modules right after main has evaluated (dynamic import avoids a static cycle)
out += `\n;${ids.map(id => `import("./staff-${id}.js").then(m=>{__staffSuper[${J(id)}]=m.default}).catch(e=>console.warn("[staff] super failed",e));`).join('')}\n`;
// ---- style ----
for (const s of specs) {
  const st = s.style;
  if (!st) continue;
  const styleFile = s.styleFile ?? (fs.existsSync(path.join(ROOT, 'staff/super', `${s.id}_test.js`)) ? `${s.id}_test.js` : `${s.id}_${st.id}.js`);
  const modSrc = path.join(ROOT, 'staff/super', styleFile);
  if (!fs.existsSync(modSrc)) continue;
  const clip = st.clip ?? (s.id === 'duggu_sir' ? '/assets/duggu_style.mp3' : (s.superClip ?? '/assets/bell-DW1wbKh0.mp3'));
  rep('dhruv_bell:yo.style,', `dhruv_bell:yo.style,${st.id}:yo.style,`);
  rep('dhruv_bell:`dhruv`,', `dhruv_bell:\`dhruv\`,${st.id}:${J(s.id)},`);
  const entry = `{id:${J(st.id)},char:${J(s.id)},name:${J(st.name)},desc:${J(st.desc)},load:()=>import(\`./staff-${styleFile}\`).then(e=>e.default),clip:${J(clip)}}`;
  rep('},{id:`kim_rocket`,char:', `},${entry},{id:\`kim_rocket\`,char:`);
}
// unlock-all: Chapter 2 bosses are selectable and fightable without story progress (private build)
{ rep('isUnlocked(e){return!Da(e)||this.p.unlocked_fighters.includes(e)}', 'isUnlocked(e){return!0}'); rep('canFight(e){let t=Oa[e];return this.isDefeated(e)?{ok:!0}:', 'canFight(e){let t=Oa[e];return{ok:!0};'); }
// ---- entry + voice ----
{
  const hasAudio = n => fs.existsSync(path.join(ROOT, 'staff/audio', path.basename(n)));
  // win-line voice clip table (Zn = { ravi, amit }): add staff win clips when present
  const winPairs = [];
  for (const s of specs) {
    const wc = s.winClip ?? (s.id === 'duggu_sir' ? '/assets/duggu_win.mp3' : null);
    if (wc && hasAudio(wc)) winPairs.push(`${s.id}:${J(wc)}`);
  }
  if (winPairs.length) rep('Zn={ravi:Ln,amit:Rn}', `Zn={ravi:Ln,amit:Rn,${winPairs.join(',')}}`);

  // entrance animations: register every staff fighter with staff/entry/<id>.entry.js
  const entryBlocks = [];
  const entryMapPairs = [];
  const entryIds = [];
  for (const s of specs) {
    const entrySrc = path.join(ROOT, 'staff/entry', `${s.id}.entry.js`);
    if (!fs.existsSync(entrySrc)) continue;
    let code = fs.readFileSync(entrySrc, 'utf8');
    const clip = s.entryClip ?? (s.id === 'duggu_sir' ? '/assets/duggu_entry.mp3' : '');
    code = code.replaceAll('__DUGGU_ENTRY_CLIP__', clip).replaceAll('__ENTRY_CLIP__', clip);
    const m = code.match(/var\s+(__\w+Entry)\s*=\s*class\b/);
    if (!m) throw new Error('entry class name not found in ' + entrySrc);
    entryBlocks.push(code);
    entryMapPairs.push(`${J(s.id)}:e=>new ${m[1]}(e)`);
    entryIds.push(s.id);
  }
  if (entryIds.length) {
    rep('e===`vijay`;function ED(e){', `(${entryIds.map(id => `e===${J(id)}`).join('||')}||e===\`vijay\`);function ED(e){`);
    rep('e.fighter.char.id===`vijay`?new VD(e):null}', `e.fighter.char.id===\`vijay\`?new VD(e):(__staffEntryMap[e.fighter.char.id]?.(e)??null)}`);
    const at = out.lastIndexOf('export{'); if (at < 0) throw new Error('export anchor');
    out = out.slice(0, at) + ';\n' + entryBlocks.join('\n;\n') + `\n;var __staffEntryMap={${entryMapPairs.join(',')}};\n` + out.slice(at);
  } else console.warn('WARN no entry animation source');
}
// ---- customizable controls: allow 50%-200% resize, expose in Settings on all devices + Pause menu button ----
{
  rep('Jw=.6,Yw=1.6,', 'Jw=.5,Yw=2,');
  rep('f[m].s<=.600001,y.disabled=f[m].s>=1.5999990000000002,', 'f[m].s<=.500001,y.disabled=f[m].s>=1.999999,');
  rep('render(t){if(!e.touch){t.append(N(`p`,`st-board-sub`,`Keyboard`));let e=N(`ul`,`ce-keys`);for(let[t,n]of ST){let r=N(`li`);r.append(N(`span`,``,t),N(`kbd`,``,n)),e.append(r)}t.append(e,N(`p`,`st-note`,`Playing on a phone or tablet? This tab lets you move and resize the on-screen joystick and buttons.`));return}',
    'render(t){if(!e.touch){t.append(N(`p`,`st-board-sub`,`Keyboard`));let k=N(`ul`,`ce-keys`);for(let[a,b]of ST){let c=N(`li`);c.append(N(`span`,``,a),N(`kbd`,``,b)),k.append(c)}t.append(k);}');
  rep('fM.addEventListener(`click`,bM),q.onStateChange=pM,pM();',
    'fM.addEventListener(`click`,bM),q.onStateChange=pM,pM(),document.querySelector(`#pause-controls-btn`)?.addEventListener(`click`,()=>{q.uiTap(),oA.pause.classList.add(`hidden`),xT({tap:()=>q.uiTap(),track:(a,b)=>k(a,b),closed:()=>oA.pause.classList.remove(`hidden`)})});');
}
acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module' }); // syntax gate
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/main-CCWTWGpF.js'), out);

// ---------- types (id list) + rooms (enabled flags) ----------
{
  const src = fs.readFileSync(path.join(MIRROR, 'assets/types-BcWGTVRW.js'), 'utf8'); const ast = parse(src);
  let arr; walkAll(ast, n => { if (n.type === 'ArrayExpression' && n.elements.length > 10 && n.elements.every(e => e?.type === 'Literal' || e?.type === 'TemplateLiteral') && src.slice(n.start, n.end).includes('modi')) arr = n; });
  const last = arr.elements[arr.elements.length - 1];
  const o = applyEdits(src, [{ start: last.end, end: last.end, text: ids.map(i => `,${J(i)}`).join('') }]);
  acorn.parse(o, { ecmaVersion: 'latest', sourceType: 'module' }); fs.writeFileSync(path.join(OUT, 'assets/types-BcWGTVRW.js'), o);
}
{
  const src = fs.readFileSync(path.join(MIRROR, 'assets/rooms-gTsKdpkn.js'), 'utf8'); const ast = parse(src); const r = patchTables(src, ast);
  if (!r.seen.find(x => x.owner === 'a')) throw new Error('rooms enabled-table missing');
  const o = applyEdits(src, r.edits); acorn.parse(o, { ecmaVersion: 'latest', sourceType: 'module' }); fs.writeFileSync(path.join(OUT, 'assets/rooms-gTsKdpkn.js'), o);
}

// ---------- css ----------
{
  const css = fs.readFileSync(path.join(MIRROR, 'assets/main-C1yGrHVi.css'), 'utf8');
  const add = `\n.cs-row.staff .cs-row-label{color:#7fe3a8;border-bottom-color:#7fe3a859}.cs-row.staff .cs-grid{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:var(--tile)}#select.journey .cs-row.staff{display:none}\n`;
  fs.writeFileSync(path.join(OUT, 'assets/main-C1yGrHVi.css'), css + add);
}

// ---------- per-character assets ----------
for (const s of specs) {
  const cp = (from, to) => { fs.mkdirSync(path.dirname(path.join(OUT, to)), { recursive: true }); fs.copyFileSync(from, path.join(OUT, to)); };
  cp(staffFile(`${s.id}.glb`), `models/${s.id}.${tags[s.id]}.glb`);
  cp(staffFile(`${s.id}.mobile.glb`), `models/mobile/${s.id}.${tags[s.id]}.glb`);
  cp(staffFile(`faces/${s.id}.webp`), `faces/${s.id}.${tags[s.id]}.webp`);
  const sup = path.join(ROOT, `staff/super/${s.id}.js`);
  const styleFile = s.style ? (s.styleFile ?? (fs.existsSync(path.join(ROOT, 'staff/super', `${s.id}_test.js`)) ? `${s.id}_test.js` : `${s.id}_${s.style.id}.js`)) : null;
  if (styleFile) { const tst = path.join(ROOT, `staff/super/${styleFile}`); if (fs.existsSync(tst)) cp(tst, `assets/staff-${styleFile}`); }
  if (fs.existsSync(sup)) cp(sup, `assets/staff-${s.id}.js`); else console.warn('WARN no super module for', s.id);
}
{ const ad = path.join(ROOT, 'staff/audio'); if (fs.existsSync(ad)) for (const f of fs.readdirSync(ad)) if (/\.mp3$/i.test(f)) fs.copyFileSync(path.join(ad, f), path.join(OUT, 'assets', f)); }

// ---------- cache-busting index.html + sw.js (ensures returning browsers drop stale v1/v2 SW caches automatically) ----------
{
  const idx = fs.readFileSync(path.join(MIRROR, 'pages/index.html'), 'utf8')
    .replace('<button id="pause-gfx-btn"', '<button id="pause-controls-btn" type="button">✏️ CUSTOMISE CONTROLS</button>\n      <button id="pause-gfx-btn"');
  const guard = `<script>(function(){try{var k='ss_staff_build',b=${J(buildTag)};if(localStorage.getItem(k)!==b){var hasSw=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);if(!hasSw){localStorage.setItem(k,b);return;}var p=[];if(window.caches)p.push(caches.keys().then(function(ns){return Promise.all(ns.map(function(n){return caches.delete(n)}))}));if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}));Promise.all(p).then(function(){localStorage.setItem(k,b);location.reload();},function(){localStorage.setItem(k,b);location.reload();});}}catch(e){}})();</script>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), idx.replace('<head>', '<head>\n    ' + guard));

  const sw = `// build: ${buildTag}
const CACHE = 'ss-files-v2';
const BUILD = ${J(buildTag)};
const IMMUTABLE_ASSETS = /^\\/assets\\/(three-|draco_|staff-)/;
const VERSIONED = /^\\/(models|faces|art|fonts|video)\\//;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    const cache = await caches.open(CACHE);
    const marker = new Request('/__build');
    const prev = await cache.match(marker);
    if (!prev || (await prev.text()) !== BUILD) {
      for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith('/assets/')) await cache.delete(req);
      await cache.put(marker, new Response(BUILD));
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || req.headers.has('range')) return;
  // Network-first for core patched app bundles so staff updates show immediately
  if (url.pathname.startsWith('/assets/') && !IMMUTABLE_ASSETS.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok && res.status === 200) cache.put(req, res.clone()).catch(() => {});
        return res;
      } catch {
        const hit = await cache.match(req, { ignoreVary: true });
        if (hit) return hit;
        throw new Error('offline');
      }
    })());
    return;
  }
  const cacheFirst = IMMUTABLE_ASSETS.test(url.pathname) || (VERSIONED.test(url.pathname) && url.searchParams.has('v') && !url.searchParams.has('retry'));
  if (!cacheFirst) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.status === 200 && res.type === 'basic') {
      const copy = res.clone();
      event.waitUntil((async () => {
        for (const old of await cache.keys()) {
          const o = new URL(old.url);
          if (o.pathname === url.pathname && o.search !== url.search) await cache.delete(old);
        }
        await cache.put(req, copy);
      })().catch(() => {}));
    }
    return res;
  })());
});
`;
  fs.writeFileSync(path.join(OUT, 'sw.js'), sw);
}

fs.writeFileSync(path.join(OUT, 'BUILD.txt'), `${buildTag}\n${new Date().toISOString()}\n${ids.join(',')}\n`);
console.log('built', buildTag, ids.join(','));
