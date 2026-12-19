# rig.py — skin a normalized static model to the fighter skeleton with Blender's automatic (heat) weights.
# Runs on the Blender Python module (pip install bpy). Input must be Draco-free (normalize.mjs output is).
# Usage: python3 rig.py <normalized.glb> <fit.json> <out_skinned.glb> [max_tris]
# Output: mesh + armature in the FIT pose (bones at the fit joints), no animations. assemble.mjs then
# moves the weights onto the real fighter skeleton and its 22 clips.
import sys, json, math
import bpy, bmesh
from mathutils import Vector

src, fit_path, out = sys.argv[1:4]
max_tris = int(sys.argv[4]) if len(sys.argv) > 4 else 0

PARENT = {'LeftUpLeg': 'Hips', 'LeftLeg': 'LeftUpLeg', 'LeftFoot': 'LeftLeg', 'LeftToeBase': 'LeftFoot',
          'Spine': 'Hips', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'LeftShoulder': 'Spine2', 'LeftArm': 'LeftShoulder',
          'LeftForeArm': 'LeftArm', 'LeftHand': 'LeftForeArm', 'Neck': 'Spine2', 'Head': 'Neck'}
for k, v in list(PARENT.items()):
    if k.startswith('Left'): PARENT['Right' + k[4:]] = 'Right' + v[4:] if v.startswith('Left') else v
AIM = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head', 'Head': 'HeadTop',
       'LeftUpLeg': 'LeftLeg', 'LeftLeg': 'LeftFoot', 'LeftFoot': 'LeftToeBase', 'LeftToeBase': 'LeftToeEnd',
       'LeftShoulder': 'LeftArm', 'LeftArm': 'LeftForeArm', 'LeftForeArm': 'LeftHand', 'LeftHand': 'LeftHandEnd'}
for k, v in list(AIM.items()):
    if k.startswith('Left'): AIM['Right' + k[4:]] = 'Right' + v[4:]

fit = json.load(open(fit_path))
J = dict(fit['joints'])
for k, v in fit['joints'].items():
    if k.startswith('Left') and ('Right' + k[4:]) not in J: J['Right' + k[4:]] = [-v[0], v[1], v[2]]
S = 10.0  # Blender's heat solver fails on human-sized (~1.8 m) meshes; work at 10x and scale back at the end
b = lambda p: Vector((p[0], -p[2], p[1])) * S  # glTF (Y up) -> Blender (Z up)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in bpy.data.objects:
    if o.type != 'MESH': bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1: bpy.ops.object.join()
body = bpy.context.view_layer.objects.active
body.name = 'SumoBody'
body.scale = (S, S, S)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# clean: weld seams, drop loose bits, then decimate to budget
bm = bmesh.new(); bm.from_mesh(body.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5 * S)
bm.to_mesh(body.data); bm.free()
tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
print('tris before', tris)
if max_tris and tris > max_tris:
    mod = body.modifiers.new('dec', 'DECIMATE'); mod.ratio = max_tris / tris; mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='dec')
    print('tris after', sum(len(p.vertices) - 2 for p in body.data.polygons))
body.data.validate(clean_customdata=False)

arm_data = bpy.data.armatures.new('Rig'); arm = bpy.data.objects.new('Rig', arm_data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
for name, tgt in AIM.items():
    eb = arm_data.edit_bones.new(name)
    eb.head = b(J[name]); eb.tail = b(J[tgt])
    if (eb.tail - eb.head).length < 1e-3: eb.tail = eb.head + Vector((0, 0, 0.05))
for name, par in PARENT.items():
    arm_data.edit_bones[name].parent = arm_data.edit_bones[par]
    arm_data.edit_bones[name].use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')

# Weights: geodesic voxel binding (voxelweights.py). Blender's heat solve fails on most image-to-3D meshes
# (holes, inner shells, touching parts), so it is only used when the fit file asks for it ("weights": "heat").
import os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if fit.get('weights') == 'heat':
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
else:
    from voxelweights import voxel_weights
    me = body.data; me.calc_loop_triangles()
    V = np.array([v.co[:] for v in me.vertices])
    F = np.array([t.vertices[:] for t in me.loop_triangles])
    bones = [(n, np.array(b(J[n])[:]), np.array(b(J[t])[:])) for n, t in AIM.items()]
    hipZ = b(J['LeftUpLeg']).z
    seg = {n: (h0, t0) for n, h0, t0 in bones}
    arm_r = float(fit.get('armRadius', 0.07)) * S
    def region(name, P):
        # legs must not pull the belly / lower back: skin above the hip joints is the torso's
        if 'UpLeg' in name: return np.maximum(0.0, P[:, 2] - hipZ) * 4.0
        # arms must not pull the torso they hang against: penalize skin on the body side of the arm,
        # beyond the arm's own thickness
        if name.endswith(('Arm', 'ForeArm', 'Hand')) and 'Shoulder' not in name:
            a, c = seg[name]; ab = c - a
            t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
            o = P - (a + t[:, None] * ab)
            medial = -o[:, 0] if a[0] > 0 else o[:, 0]
            return np.maximum(0.0, medial - arm_r) * 6.0
        return None
    W, info = voxel_weights(V, F, bones, float(fit.get('voxel', 0.012)) * S, region=region)
    print('voxel weights', info)
    for k, (n, _, _) in enumerate(bones):
        g = body.vertex_groups.new(name=n)
        for w in np.unique(np.round(W[:, k], 3)):
            if w <= 0: continue
            sel = np.nonzero(np.round(W[:, k], 3) == w)[0].tolist()
            g.add(sel, float(w), 'REPLACE')
    body.parent = arm
    am = body.modifiers.new('Armature', 'ARMATURE'); am.object = arm
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
    bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=int(fit.get('smooth', 3)))
    bpy.ops.object.mode_set(mode='OBJECT')
# any vertex still without weights: take the nearest bone segment
def seg_dist(p, a, c):
    ab = c - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-12)))
    return (a + ab * t - p).length
groups = {g.name: g for g in body.vertex_groups}
segs = [(n, b(J[n]), b(J[t])) for n, t in AIM.items()]
missing = 0
for v in body.data.vertices:
    if sum(g.weight for g in v.groups) < 1e-4:
        missing += 1
        n = min(segs, key=lambda s: seg_dist(v.co, s[1], s[2]))[0]
        groups[n].add([v.index], 1.0, 'REPLACE')
print('verts', len(body.data.vertices), 'filled by nearest bone', missing)
# keep the 4 strongest weights, normalized (what glTF / three.js skinning uses)
bpy.context.view_layer.objects.active = body
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')
# back to real size
bpy.ops.object.select_all(action='DESELECT')
arm.scale = (1 / S, 1 / S, 1 / S); arm.select_set(True); body.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_skins=True,
                          export_yup=True, export_apply=False)
print('wrote', out)
