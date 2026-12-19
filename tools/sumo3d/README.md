# sumo3d: image-to-3D model -> playable staff fighter

Turns a static, textured GLB made from a picture (Meshy, Tripo or any image-to-3D tool) into a fighter that
uses Nitin's 22-bone skeleton and all 22 of his move clips, so every move, super and entrance just works.

## Needs
- Node deps in `tools/` (`npm ci` there).
- Blender as a Python module plus helpers: `pip install bpy scipy scikit-image opencv-python-headless` (Python 3.11+). The pip build can't read Draco files,
  so the pipeline always hands Blender Draco-free copies.
- Chrome/Chromium for the previews and the smoke test (`CHROME_PATH` env var, defaults to the Windows Chrome path).

## Steps
1. Make the model on meshy.ai or tripo3d.ai from the character picture (texture on; T-pose or A-pose if offered)
   and save it as `staff/sumo3d/<id>.source.glb`.
2. `node tools/sumo3d/make.mjs <id>`: the first run writes a joint guess to `staff/work/<id>.fit.json` and a
   front/side drawing to `staff/work/<id>.fit.png` (grid = 10 cm, left joints red, right blue). Move the joints
   onto the model (only the Left side and the middle are needed; Right mirrors Left), then put them in
   `staff/sumo3d/<id>.json` under `"joints"`.
3. `node tools/sumo3d/make.mjs <id> --build`: skins desktop (60k tris, 2048 texture) and mobile (24k tris,
   1024 texture) versions, writes them to `staff/models/` (committed) and `staff/out/`, renders the select-screen
   portrait, and rebuilds the Staff Room overlay.
4. Check in the game: `node tools/sumo3d/smoke.mjs <outDir> [--mobile]` screenshots select, entrance, punch,
   kick, grab and the Super, and fails on any page error or missing file.

## Very dense models
`"simplify": true` cuts each version down to its `tris` budget with meshoptimizer (`simplify.mjs`), which keeps
UV seams and the silhouette; Blender's decimate breaks dense scans apart. For a multi-million-triangle export,
run `node tools/sumo3d/simplify.mjs big.glb staff/sumo3d/<id>.source.glb 40000` once and commit the result.
`yaw` squares up a model that stands turned to the camera; `partRadius` widens the arm zones for thick arms.

## Fixing what free image-to-3D models get wrong
- `retexture`: `{ "picture": "staff/photos/<id>.png", "align": {...}, "headDelta": 25 }` repaints the texture from
  the picture (`retexture.py`): the front is projected straight from the picture (face, skin tone, mawashi, hair),
  the far side of a turned face is mirrored from the near side, and everything the picture can't see is recoloured
  to the picture's colours per material. `align` is the model-to-picture fit (found automatically if left out);
  `headDelta` turns the head to match the picture's head pose.
- `headTurn`: `{ "deg": 65, "from": 1.36, "to": 1.47 }` turns a head that looks sideways in the source to face
  forward, twisting smoothly through the neck.
- `smoothHead`: smooths stair-steps on the head (brow, nose).
- `rebuildArms`: true rebuilds each arm below the armpit as its own closed surface (`armrebuild.py`) and closes the
  body's sides with the voxel body surface. Use it when the source has arms fused to the torso (skin tears when
  the arm lifts). `armVoxel`, `armGrab`, `armTris`, `armTex`, `patchMargin`, `armpitDrop` tune it.

## Config (`staff/sumo3d/<id>.json`)
`source`, `height` (normalized height, default 1.75; the spec's `modelHeight` scales him in the game),
`yaw` (degrees, if the source doesn't face +Z), `tris.desktop` / `tris.mobile`, `voxel` (weight-solve voxel size,
default 0.012 m), `armRadius` (default 0.07 m), `smooth` (weight smoothing passes, default 3), `portrait`
(extra render-glb options), `joints`.

## How it works
- `normalize.mjs`: bakes node transforms, turns +Z forward, feet on y=0, scales to `height`.
- `rig.py` + `voxelweights.py`: builds bones at the fit joints and computes skin weights by geodesic distance
  through a voxelized body (Blender's heat solve fails on most image-to-3D meshes). Legs don't pull skin above
  the hips; arms don't pull the torso they hang against.
- `assemble.mjs`: keeps Nitin's bone rest rotations (the game's procedural poses depend on them), gives the
  bones the model's own lengths, builds inverse bind matrices from the fit pose (so any source pose works),
  scales the Hips translation keys to the new hip height, then writes Draco + WebP.

## Clean rebuild of a dense scan (cleanbuild.py)

For a very dense image-to-3D model (millions of triangles, arms fused to the body), rebuild it as a
clean game mesh before rigging:

1. `node tools/sumo3d/normalize.mjs <scan.glb> staff/work/hp_norm.glb --height=1.75 --yaw=<deg>`
2. skin it once with the old settings: `python3 tools/sumo3d/rig.py staff/work/hp_norm.glb <fit.json> staff/work/hp_skinned.glb 0`
3. `node tools/sumo3d/repose.mjs staff/work/hp_skinned.glb <fit.json> staff/work/hp_posed.glb staff/work/hp_posed.fit.json --arms=24`
   (only for the new arm joint positions; copy its "joints" into the config)
4. `python3 tools/sumo3d/cleanbuild.py staff/work/hp_norm.glb staff/work/hp_skinned.glb <fit.json> staff/sumo3d/<id>.source.glb --faces=20000`
   poses the arms out (A-pose) and the head forward, makes the body solid, even voxel retopology thinned
   to 40k triangles, xatlas UVs, bakes the scan's own colours and a normal map at 2048. Needs `pip install xatlas`.
5. set `yaw` 0, drop `headTurn`/`capArmCut`, add `keepArmContact` and `singleSided`, and run make.mjs as usual.

## Rebuilding the face from a picture (face.py)

`staff/sumo3d/sumo_sonii.face.json` holds the camera that matches the picture's 3/4 view and 17
face landmarks (eyes, brows, nose, mouth, chin) marked on a render of the model and on the picture.

1. Rebuild the clean model with a bigger face in the texture: `cleanbuild.py ... --faceScale=3.5`
2. `python3 tools/sumo3d/face.py <clean.glb> staff/sumo3d/sumo_sonii.face.json <prefix> --grow=16 --feather=10 [--debug=dir]`
   moves the face vertices toward the picture's proportions (mirrored so the face stays symmetric),
   projects the picture's face onto the model (the side the picture doesn't show comes from the
   mirror), tones it to the model's own skin and clears the old wrinkles from the normal map.
3. `node tools/sumo3d/applyface.mjs <clean.glb> <prefix> staff/sumo3d/sumo_sonii.source.glb`, then make.mjs.

The version before the face rebuild is kept in `staff/v1/`.
