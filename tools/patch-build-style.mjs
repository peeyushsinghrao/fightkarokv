// build-staff.mjs: register the Duggu super style (SURPRISE TEST) in $o / bo / xo and ship its module.
import fs from 'node:fs';
const f = new URL('./build-staff.mjs', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// ---- style ----')) { console.log('already patched'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) throw new Error('anchor missing: ' + a.slice(0, 80)); s = s.replace(a, b); };
rep("// unlock-all: Chapter 2 bosses",
`// ---- style ----
{
  const st = specs[0].style, modSrc = path.join(ROOT, 'staff/super', specs[0].id + '_test.js');
  if (st && fs.existsSync(modSrc)) {
    rep('dhruv_bell:yo.style,', 'dhruv_bell:yo.style,' + st.id + ':yo.style,');
    rep('dhruv_bell:\`dhruv\`,', 'dhruv_bell:\`dhruv\`,' + st.id + ':\`' + specs[0].id + '\`,');
    const entry = '{id:\`' + st.id + '\`,char:\`' + specs[0].id + '\`,name:' + J(st.name) + ',desc:' + J(st.desc) + ',load:()=>import(\`./staff-' + specs[0].id + '_test.js\`).then(e=>e.default),clip:' + J('/assets/duggu_style.mp3') + '},';
    rep('},{id:\`kim_rocket\`,char:', '},' + entry.slice(0, -1) + ',{id:\`kim_rocket\`,char:');
  }
}
// unlock-all: Chapter 2 bosses`);
rep("if (fs.existsSync(sup)) cp(sup, `assets/staff-${s.id}.js`);", "{ const tst = path.join(ROOT, `staff/super/${s.id}_test.js`); if (fs.existsSync(tst)) cp(tst, `assets/staff-${s.id}_test.js`); }\n  if (fs.existsSync(sup)) cp(sup, `assets/staff-${s.id}.js`);");
fs.writeFileSync(f, s);
console.log('style wiring patched');
