// Patch build-staff.mjs: voice clips, entry animation injection, win-clip table.
import fs from 'node:fs';
const f = new URL('./build-staff.mjs', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// ---- entry + voice ----')) { console.log('already patched'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) throw new Error('anchor missing: ' + a.slice(0, 80)); s = s.replace(a, b); };

// Yn (super voice clip) now defaults to our generated clip when present
rep("Yn: J(s.superClip ?? '/assets/bell-DW1wbKh0.mp3'),", "Yn: J(fs.existsSync(path.join(ROOT, 'staff/audio/duggu_super.mp3')) ? '/assets/duggu_super.mp3' : (s.superClip ?? '/assets/bell-DW1wbKh0.mp3')),");

// after the generic replacements (just before the syntax gate) inject entry + Zn
rep("acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module' }); // syntax gate",
`// ---- entry + voice ----
{
  const hasAudio = n => fs.existsSync(path.join(ROOT, 'staff/audio', n));
  // win-line voice clip table (Zn = { ravi, amit }): add ours when the clip exists
  if (hasAudio('duggu_win.mp3')) rep('Zn={ravi:Ln,amit:Rn}', 'Zn={ravi:Ln,amit:Rn,duggu_sir:"/assets/duggu_win.mp3"}');
  // entrance animation: register id + class, inject class source before the exports
  const entrySrc = path.join(ROOT, 'staff/entry/duggu_sir.entry.js');
  if (fs.existsSync(entrySrc)) {
    rep('e===\`vijay\`;function ED(e){', 'e===\`vijay\`||e===\`duggu_sir\`;function ED(e){');
    rep('e.fighter.char.id===\`vijay\`?new VD(e):null}', 'e.fighter.char.id===\`vijay\`?new VD(e):e.fighter.char.id===\`duggu_sir\`?new __DugguEntry(e):null}');
    const code = fs.readFileSync(entrySrc, 'utf8').replace('__DUGGU_ENTRY_CLIP__', '/assets/duggu_entry.mp3');
    const at = out.lastIndexOf('export{'); if (at < 0) throw new Error('export anchor');
    out = out.slice(0, at) + ';\\n' + code + '\\n' + out.slice(at);
  } else console.warn('WARN no entry animation source');
}
acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module' }); // syntax gate`);

// copy generated audio into the overlay
rep("fs.writeFileSync(path.join(OUT, 'BUILD.txt')",
`{ const ad = path.join(ROOT, 'staff/audio'); if (fs.existsSync(ad)) for (const f of fs.readdirSync(ad)) if (/^duggu_.*\\.mp3$/.test(f)) fs.copyFileSync(path.join(ad, f), path.join(OUT, 'assets', f)); }
fs.writeFileSync(path.join(OUT, 'BUILD.txt')`);

// include audio + entry source in the cache-purge tag
rep("for (const dir of ['staff/super', 'staff/out', 'staff/out/faces'])", "for (const dir of ['staff/super', 'staff/entry', 'staff/audio', 'staff/out', 'staff/out/faces'])");
fs.writeFileSync(f, s);
console.log('build-staff.mjs patched');
