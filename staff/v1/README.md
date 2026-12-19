# Sumo Sonii v1 (kept for comparing)

The clean Blender rebuild as it was at commit c22dd27, before the face was rebuilt from Kunal's
reference picture. The game does not load anything in this folder.

- `sumo_sonii.glb` / `sumo_sonii.mobile.glb`: the fighter files the game used (desktop / mobile)
- `faces/sumo_sonii.webp`: select-screen portrait
- `sumo_sonii.source.glb`: the clean A-pose source mesh with its baked textures
- `sumo_sonii.settings.json`: the settings make.mjs used

To play v1 again, copy the two GLBs and the portrait back into `staff/models/` and run
`node tools/build-staff.mjs`.
