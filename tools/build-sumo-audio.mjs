// build-sumo-audio.mjs — mix & loudnorm Sumo Sonii's 4 MP3 tracks from scratch WAV stems into staff/audio/.
// Usage: node tools/build-sumo-audio.mjs [--stems=<dir>]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'staff/audio');
const argStem = process.argv.find(a => a.startsWith('--stems='));
const STEMS = argStem
  ? argStem.split('=')[1]
  : 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-audio';

for (const reqFile of ['elephant_sfx.wav', 'hathi_short.wav', 'skibidi_orig.wav', 'gorilla_sfx.wav']) {
  if (!fs.existsSync(path.join(STEMS, reqFile))) {
    throw new Error(`Missing raw stem ${reqFile} in ${STEMS}`);
  }
}
fs.mkdirSync(OUT, { recursive: true });

const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'warning', ...args], { stdio: 'inherit' });
const stem = n => path.join(STEMS, n);
const outFile = n => path.join(OUT, n);

// 1) sumo_entry.mp3 (~9.1s): 0.0-1.4s elephant trumpet ("moww!") + 1.3-9.1s Ek Mota Hathi chorus
ff([
  '-i', stem('elephant_sfx.wav'),
  '-i', stem('hathi_short.wav'),
  '-filter_complex', [
    '[0:a]atrim=start=0.05:end=1.55,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.04,afade=t=out:st=1.25:d=0.30,volume=1.25[el]',
    '[1:a]atrim=start=0.0:end=7.85,asetpts=PTS-STARTPTS,adelay=1250|1250,afade=t=in:st=1.25:d=0.15,afade=t=out:st=8.55:d=0.55,volume=1.10[song]',
    '[el][song]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]'
  ].join(';'),
  '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '128k',
  outFile('sumo_entry.mp3'),
]);

// 2) sumo_super.mp3 (~6.4s): 0.0-1.35s Gorilla roar + chomp buildup -> 1.15-6.4s Skibidi Dop Dop main lines
ff([
  '-i', stem('gorilla_sfx.wav'),
  '-i', stem('skibidi_orig.wav'),
  '-filter_complex', [
    '[0:a]atrim=start=4.15:end=5.55,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.05,afade=t=out:st=1.15:d=0.25,volume=1.25[gor]',
    '[1:a]atrim=start=0.75:end=6.00,asetpts=PTS-STARTPTS,adelay=1100|1100,afade=t=in:st=1.10:d=0.12,afade=t=out:st=5.80:d=0.55,volume=1.15[skib]',
    '[gor][skib]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]'
  ].join(';'),
  '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '128k',
  outFile('sumo_super.mp3'),
]);

// 3) sumo_style.mp3 (~5.8s): Hathi Stampede bonus style (big 2nd trumpet + upbeat Ek Mota Hathi hook loop)
ff([
  '-i', stem('elephant_sfx.wav'),
  '-i', stem('hathi_short.wav'),
  '-filter_complex', [
    '[0:a]atrim=start=1.55:end=3.15,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.05,afade=t=out:st=1.20:d=0.40,volume=1.20[el]',
    '[1:a]atrim=start=0.0:end=4.55,asetpts=PTS-STARTPTS,adelay=1150|1150,afade=t=in:st=1.15:d=0.15,afade=t=out:st=5.15:d=0.55,volume=1.10[song]',
    '[el][song]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]'
  ].join(';'),
  '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '128k',
  outFile('sumo_style.mp3'),
]);

// 4) sumo_win.mp3 (~3.0s): short celebratory elephant moww + Skibidi Yes Yes sting
ff([
  '-i', stem('elephant_sfx.wav'),
  '-i', stem('skibidi_orig.wav'),
  '-filter_complex', [
    '[0:a]atrim=start=0.10:end=1.10,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.04,afade=t=out:st=0.80:d=0.20,volume=1.10[el]',
    '[1:a]atrim=start=0.95:end=3.15,asetpts=PTS-STARTPTS,adelay=820|820,afade=t=in:st=0.82:d=0.10,afade=t=out:st=2.55:d=0.45,volume=1.10[skib]',
    '[el][skib]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]'
  ].join(';'),
  '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '128k',
  outFile('sumo_win.mp3'),
]);

for (const f of ['sumo_entry.mp3', 'sumo_super.mp3', 'sumo_style.mp3', 'sumo_win.mp3']) {
  const fp = outFile(f);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', fp], { encoding: 'utf8' }).trim();
  console.log(f, `${(+dur).toFixed(2)}s`, `${(fs.statSync(fp).size / 1024).toFixed(1)} KB`);
}
