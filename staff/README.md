# Staff Room: adding a teacher

Private, class-only. Photos never leave this PC (`staff/photos/` is git-ignored).

## 1. What to send per teacher
Subject, what students call them, 2-3 quirks/catchphrases, props (RD Sharma / chalk / duster ...), vibe, anything off-limits, 1-4 photos
(front-facing, face clearly visible, good light, glasses on if they always wear them).
Rules baked in: affectionate roast only. No jokes about looks, religion, caste, family or body. No voice cloning.

## 2. Create the spec
Copy `duggu_sir.json` to `<id>.json` and edit: id, nameplate, moves, super text, lines, victimLines, `bake.photo.file/crop`, outfit colours.
`bake.photo.crop` = [left, top, width, height] of the FACE in the photo; `bake.map.photoRows` = y of hairline, eyes, nose, mouth, chin inside that crop (400px scale).
`base` picks the body scan (dhruv = slim, polo/trousers). Other bodies: samay (check shirt + jeans), ravi (shirt + chinos), akhilesh, vijay.

## 3. Build
    node tools/make-staff.mjs <id>        # bake desktop+mobile, portrait, rebuild overlay
Supers: `staff/super/<id>.js` (copy `duggu_sir.js`, change names/colours/lines). Missing super = falls back to the base fighter's super.

## 4. Run
    start-server.bat      # open http://localhost:4173
    start-private.bat     # same + password gate (password in app/data/access-password.txt)
Check: select screen -> STAFF ROOM row. TestLab (the flask button, localhost only) can fire any super directly.
