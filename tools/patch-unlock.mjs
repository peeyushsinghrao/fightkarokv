// Private-build unlocks: all Chapter 2 bosses playable/fightable, all coin styles owned (both backends), plus the Duggu style id.
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const edit = (rel, pairs) => { const f = new URL(rel, root); let s = fs.readFileSync(f, 'utf8'); if (s.includes('// unlock-all')) return console.log('skip', rel); for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(rel + ' anchor missing: ' + a.slice(0, 70)); s = s.replace(a, b); } fs.writeFileSync(f, s); console.log('patched', rel); };

// 1) build: unlock bosses in the client bundle
edit('tools/build-staff.mjs', [[
  "// ---- entry + voice ----",
  "// unlock-all: Chapter 2 bosses are selectable and fightable without story progress (private build)\n{ rep('isUnlocked(e){return!Da(e)||this.p.unlocked_fighters.includes(e)}', 'isUnlocked(e){return!0}'); rep('canFight(e){let t=Oa[e];return this.isDefeated(e)?{ok:!0}:', 'canFight(e){let t=Oa[e];return{ok:!0};'); }\n// ---- entry + voice ----"]]);

// 2) node server: every style owned
edit('app/server.mjs', [
  ["const wallet = p => ({ coins: p.coins, owned: JSON.parse(p.owned), equipped: JSON.parse(p.equipped) });",
   "// unlock-all: every style is owned in this private build (the original sells them for coins)\nconst ALL_STYLES = () => Object.keys(STYLE_CHAR).filter(k => !DISABLED_STYLES.has(k));\nconst wallet = p => ({ coins: p.coins, owned: ALL_STYLES(), equipped: JSON.parse(p.equipped) });"],
  ["dhruv_bell:'dhruv',", "dhruv_bell:'dhruv', duggu_test:'duggu_sir',"],
  ["const owned = JSON.parse(me.owned); if (owned.includes(s)) return out();", "const owned = ALL_STYLES(); if (owned.includes(s)) return out();"],
  ["if (STYLE_CHAR[s] !== c || !JSON.parse(me.owned).includes(s)) return json(res, 403, { error: 'Not owned' });", "if (STYLE_CHAR[s] !== c || !ALL_STYLES().includes(s)) return json(res, 403, { error: 'Not owned' });"],
  ["if (s === undefined) s = Object.keys(STYLE_CHAR).find(k => STYLE_CHAR[k] === c && JSON.parse(me.owned).includes(k) && !DISABLED_STYLES.has(k));", "if (s === undefined) s = ALL_STYLES().find(k => STYLE_CHAR[k] === c);"],
  ["if (!s || !JSON.parse(me.owned).includes(s)) return json(res, 404, { error: 'No style' });", "if (!s || !ALL_STYLES().includes(s)) return json(res, 404, { error: 'No style' });"],
]);

// 3) netlify edge function
edit('tools/netlify/gate.edge.js', [
  ["dhruv_bell:\"dhruv\",", "dhruv_bell:\"dhruv\", duggu_test:\"duggu_sir\","],
  ["const wal = q => ({ coins: q.c || 0, owned: q.o || [], equipped: q.e || {} });", "// unlock-all: every style is owned in this private build\n  const ALLS = Object.keys(STYLE_CHAR).filter(k => k !== \"dhruv_bell\");\n  const wal = q => ({ coins: q.c || 0, owned: ALLS, equipped: q.e || {} });"],
  ["if ((prof.o || []).includes(s)) return out(200, { wallet: wal(prof) });", "if (ALLS.includes(s)) return out(200, { wallet: wal(prof) });"],
  ["if (STYLE_CHAR[s] !== c || !(prof.o || []).includes(s)) return json(403, { error: \"Not owned\" });", "if (STYLE_CHAR[s] !== c || !ALLS.includes(s)) return json(403, { error: \"Not owned\" });"],
]);
