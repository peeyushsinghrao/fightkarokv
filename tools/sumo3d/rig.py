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
# a head that looks sideways in the source (as in the picture) is turned to face forward in the mesh itself,
# twisting smoothly through the neck, so no bone has to carry the turn
ht = fit.get('headTurn')
if ht:
    import numpy as np
    co = np.empty(len(body.data.vertices) * 3); body.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    y0, y1 = float(ht.get('from', 1.36)) * S, float(ht.get('to', 1.47)) * S
    t = np.clip((co[:, 2] - y0) / (y1 - y0), 0, 1); t = t * t * (3 - 2 * t)
    ang = np.radians(float(ht['deg'])) * t
    pv = b(J['Head'])
    dx, dy = co[:, 0] - pv.x, co[:, 1] - pv.y
    co[:, 0] = pv.x + dx * np.cos(ang) - dy * np.sin(ang)
    co[:, 1] = pv.y + dx * np.sin(ang) + dy * np.cos(ang)
    body.data.vertices.foreach_set('co', co.ravel()); body.data.update()
    print('turned head', ht)
# image-to-3D heads often come out with small stair-steps (brow, nose); smooth them away, head only
sh = fit.get('smoothHead')
if sh:
    below = float(sh.get('below', 1.45)) * S
    vg = body.vertex_groups.new(name='_smooth')
    for v in body.data.vertices:
        w = min(1.0, max(0.0, (v.co.z - below) / (0.06 * S)))
        if w > 0: vg.add([v.index], w, 'REPLACE')
    mod = body.modifiers.new('ls', 'LAPLACIANSMOOTH'); mod.vertex_group = '_smooth'
    mod.lambda_factor = float(sh.get('factor', 0.6)); mod.iterations = int(sh.get('repeat', 8))
    mod.use_volume_preserve = True; mod.use_normalized = True
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier='ls')
    body.vertex_groups.remove(body.vertex_groups['_smooth'])
    print('smoothed head below', sh)
if body.data.has_custom_normals:
    bpy.context.view_layer.objects.active = body
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
for poly in body.data.polygons: poly.use_smooth = True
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

def seg_dist(p, a, c):
    ab = c - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-12)))
    return (a + ab * t - p).length
segs = [(n, b(J[n]), b(J[t])) for n, t in AIM.items()]

# Weights: geodesic voxel binding (voxelweights.py). Blender's heat solve fails on most image-to-3D meshes
# (holes, inner shells, touching parts), so it is only used when the fit file asks for it ("weights": "heat").
import os, numpy as np
import cv2
from scipy.spatial import cKDTree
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
    neckZ = b(J['Neck']).z
    seg = {n: (h0, t0) for n, h0, t0 in bones}
    arm_r = float(fit.get('armRadius', 0.07)) * S
    def region(name, P):
        # legs must not pull the belly / lower back: skin above the hip joints is the torso's
        if 'UpLeg' in name: return np.maximum(0.0, P[:, 2] - hipZ) * 4.0
        # the head (jaw and chin included) turns as one piece: chest bones keep off it
        if name in ('Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder'):
            return np.maximum(0.0, P[:, 2] - (neckZ + 0.03 * S)) * 8.0
        # arms must not pull the torso they hang against: penalize skin on the body side of the arm,
        # beyond the arm's own thickness
        if name.endswith(('Arm', 'ForeArm', 'Hand')) and 'Shoulder' not in name:
            a, c = seg[name]; ab = c - a
            t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
            o = P - (a + t[:, None] * ab)
            medial = -o[:, 0] if a[0] > 0 else o[:, 0]
            return np.maximum(0.0, medial - arm_r) * 6.0
        return None
    RAD = {'Hips': .26, 'Spine': .28, 'Spine1': .28, 'Spine2': .26, 'Neck': .10, 'Head': .12, 'Shoulder': .12,
           'UpLeg': .18, 'Leg': .12, 'Foot': .07, 'ToeBase': .05, 'Arm': .09, 'ForeArm': .07, 'Hand': .055}
    RAD.update(fit.get('partRadius', {}))
    rad = lambda n: RAD.get(n.replace('Left', '').replace('Right', ''), .1) * S
    part = lambda n: (1 if n.startswith('Left') else 2) if n.endswith(('Arm', 'Hand')) else 0
    cut = (b(J['LeftArm']).z - float(fit.get('armpitDrop', 0.12)) * S)
    W, info = voxel_weights(V, F, bones, float(fit.get('voxel', 0.012)) * S, region=region,
                            parts=[part(n) for n, _, _ in bones], radii=[rad(n) for n, _, _ in bones], cut_z=cut, smooth=int(fit.get('smooth', 3)),
                            torso=[i for i, (n, _, _) in enumerate(bones) if n in ('Hips', 'Spine', 'Spine1', 'Spine2')], torsoSmooth=int(fit.get('torsoSmooth', 0)),
                            normals=np.array([v.normal[:] for v in me.vertices]))
    vpart = info.pop('vpart'); print('voxel weights', info)
    if os.environ.get('SUMO3D_DEBUG'): np.savez(os.environ['SUMO3D_DEBUG'], V=V / S, F=F, W=W, vpart=vpart, names=[n for n, _, _ in bones])
    mixed = np.nonzero((vpart[F].min(1) != vpart[F].max(1)) & (V[F][:, :, 2].max(1) < cut))[0]
    print('faces joining arm and body below the armpit', len(mixed))
    for k, (n, _, _) in enumerate(bones):
        g = body.vertex_groups.new(name=n)
        for w in np.unique(np.round(W[:, k], 3)):
            if w <= 0: continue
            sel = np.nonzero(np.round(W[:, k], 3) == w)[0].tolist()
            g.add(sel, float(w), 'REPLACE')
    # Where an arm was modelled pressed against the body, the surface runs straight from arm to torso and
    # would stretch into a web when the arm lifts. Cut those faces and cap each side.
    surf = None
    if fit.get('rebuildArms'):
        from armrebuild import arm_surfaces, bake_texture
        grab = float(fit.get('armGrab', 1.4))  # arms take a little more of the flesh they were pressed into
        surf = arm_surfaces(V, F, bones, [part(n) for n, _, _ in bones], [rad(n) * (grab if part(n) else 1) for n, _, _ in bones], cut,
                            float(fit.get('armVoxel', 0.006)) * S, overlap=float(fit.get('armOverlap', 0.03)) * S)
        body_tree = cKDTree(surf[0][0]) if 0 in surf else None
        print('original verts inside the rebuilt arms', int((surf['inside_arm'](V) & (V[:, 2] < cut)).sum()))
    if len(mixed) and not fit.get('keepArmContact'):
        tri_poly = np.array([t.polygon_index for t in me.loop_triangles])
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        uv = bm.loops.layers.uv.active
        doomed = set(np.unique(tri_poly[mixed]).tolist())
        if fit.get('rebuildArms'):
            # the arms get rebuilt below the armpit: take away every face there that an arm moves
            armw = W[:, [k for k, (n, _, _) in enumerate(bones) if part(n) != 0]].sum(1)
            inarm = surf['inside_arm'](V) & (V[:, 2] < cut)
            for f in bm.faces:
                if f.calc_center_median().z < cut and any(vpart[v.index] != 0 or armw[v.index] > 0.2 or inarm[v.index] for v in f.verts):
                    doomed.add(f.index)
        doomed_c = np.array([bm.faces[i].calc_center_median()[:] for i in sorted(doomed)])
        bmesh.ops.delete(bm, geom=[bm.faces[i] for i in sorted(doomed)], context='FACES_ONLY')
        # cap each side separately: walk every hole, split it into arm runs and body runs, close each run
        bm.verts.ensure_lookup_table()
        seen, new_faces = set(), []
        loops = []
        for e0 in [e for e in bm.edges if e.is_boundary]:
            if e0 in seen: continue
            loop, v, e = [], e0.verts[0], e0
            while e not in seen:
                seen.add(e); loop.append(v); v = e.other_vert(v)
                e = next((x for x in v.link_edges if x.is_boundary and x not in seen), e)
            if len(loop) >= 3: loops.append(loop)
        print('holes', len(loops), 'sizes', sorted(len(l) for l in loops)[-8:])
        if fit.get('rebuildArms'): loops = []  # the rebuilt pieces close the body instead
        for loop in loops:
            loop = [x for x in loop if x.is_valid]
            if len(loop) < 3: continue
            lab = [int(vpart[x.index]) for x in loop]
            # one polygon per part, its vertices in loop order (an arm hole and the body hole under it share
            # a loop where they meet at the armpit)
            runs = [[x for x, l in zip(loop, lab) if l == pid] for pid in sorted(set(lab))]
            for run in runs:
                run = list(dict.fromkeys(x for x in run if x.is_valid))  # a pinched rim visits a vertex twice
                if len(run) < 3: continue
                pid = int(vpart[run[0].index])
                if pid != 0 and (fit.get('rebuildArms') or not fit.get('capArmCut', False)): continue
                try: f = bm.faces.new(run)
                except ValueError as ex: print('cap failed', len(run), ex); continue
                c = f.calc_center_median()
                near = min((sd for sd in segs if part(sd[0]) == pid), key=lambda sd: seg_dist(c, sd[1], sd[2]))
                a, bb = near[1], near[2]; ab = bb - a
                t = max(0.0, min(1.0, (c - a).dot(ab) / max(ab.length_squared, 1e-12)))
                away = c - (a + ab * t)
                mid = sorted(run, key=lambda x: x.co.z)[len(run) // 2]  # one skin texel for the whole cap
                tris = bmesh.ops.triangulate(bm, faces=[f])['faces']
                for tf in tris:
                    tf.smooth = True; tf.normal_update()
                    if tf.normal.dot(away) < 0: tf.normal_flip()
                    if uv is not None:
                        src = next((o for o in mid.link_loops if o.face not in tris), None)
                        if src is not None:
                            for l in tf.loops: l[uv].uv = src[uv].uv
                if pid == 0 and surf is not None and body_tree is not None:
                    # shape the body's patch like the body: densify it, pull its inside onto the body surface
                    # the voxel solve found under the arm, and relax it, keeping its rim on the original skin
                    for _ in range(2):
                        tset = set(tris)
                        eds = [e for e in {e for tf in tris for e in tf.edges} if all(ff in tset for ff in e.link_faces)]
                        if not eds: break
                        r = bmesh.ops.subdivide_edges(bm, edges=eds, cuts=2)
                        tris = list({g for g in r['geom'] if isinstance(g, bmesh.types.BMFace)} | {tf for tf in tris if tf.is_valid})
                        tris = bmesh.ops.triangulate(bm, faces=[tf for tf in tris if tf.is_valid])['faces']
                    tset = set(tris)
                    inner = [v for v in {v for tf in tris for v in tf.verts} if all(ff in tset for ff in v.link_faces)]
                    for it in range(6):
                        if inner:
                            _, nn = body_tree.query(np.array([v.co[:] for v in inner]))
                            for v, j in zip(inner, nn): v.co = v.co.lerp(Vector(surf[0][0][j]), 0.7)
                        new = {v: sum((e.other_vert(v).co for e in v.link_edges), v.co * 0) / max(len(v.link_edges), 1) for v in inner}
                        for v, co in new.items(): v.co = v.co * 0.5 + co * 0.5
                    for tf in tris: tf.smooth = True; tf.normal_update()
                if pid != 0:
                    # an arm's cap stands in for the inner side of the arm that the source never modelled:
                    # subdivide it and push its inside onto a round arm around the bone, so it reads as skin
                    # when the arm lifts instead of a flat panel
                    tset = set(tris)
                    eds = [e for e in {e for tf in tris for e in tf.edges} if all(ff in tset for ff in e.link_faces)]
                    r = bmesh.ops.subdivide_edges(bm, edges=eds, cuts=2) if eds else {'geom': []}
                    tris = [g for g in r['geom'] if isinstance(g, bmesh.types.BMFace)] + [tf for tf in tris if tf.is_valid]
                    tris = list({tf for tf in tris if tf.is_valid})
                    tris = bmesh.ops.triangulate(bm, faces=tris)['faces']
                    inner = {v for tf in tris for v in tf.verts if not any(not (ff in tris) for ff in v.link_faces)}
                    armr = float(fit.get('armRadius', 0.07)) * S
                    for v in inner:
                        sd = min((x for x in segs if part(x[0]) == pid), key=lambda x: seg_dist(v.co, x[1], x[2]))
                        a2, ab2 = sd[1], sd[2] - sd[1]
                        t2 = max(0.0, min(1.0, (v.co - a2).dot(ab2) / max(ab2.length_squared, 1e-12)))
                        c2 = a2 + ab2 * t2; d = v.co - c2
                        if d.length > 1e-6: v.co = c2 + d.normalized() * armr * 0.9
                    for _ in range(4):  # relax
                        new = {v: sum((e.other_vert(v).co for e in v.link_edges), v.co * 0) / max(len(v.link_edges), 1) for v in inner}
                        for v, co in new.items(): v.co = v.co * 0.5 + co * 0.5
                new_faces += tris
        bm.to_mesh(me); bm.free()
        print('cut arm contact faces', len(np.unique(tri_poly[mixed])), 'capped with', len(new_faces))
    if fit.get('rebuildArms'):
        from glbio import mesh_arrays
        # drop the original arm skin below the armpit
        sP, sN, sUV, sF, sImg = mesh_arrays(sys.argv[1])
        sP = np.stack([sP[:, 0], -sP[:, 2], sP[:, 1]], 1) * S
        stex = cv2.cvtColor(cv2.imdecode(np.frombuffer(sImg, np.uint8), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
        names = [n for n, _, _ in bones]
        arm_tris = int(fit.get('armTris', max(800, int((max_tris or 40000) * 0.05))))
        def add_piece(aV, aF, name, wsrc, tris_target, smooth_it=6):
            am_ = bpy.data.meshes.new(name); am_.from_pydata(aV.tolist(), [], aF.tolist()); am_.update()
            ob = bpy.data.objects.new(name, am_); bpy.context.scene.collection.objects.link(ob)
            bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
            if smooth_it:
                ls = ob.modifiers.new('ls', 'LAPLACIANSMOOTH'); ls.iterations = smooth_it; ls.lambda_factor = 0.5; ls.use_volume_preserve = True
                bpy.ops.object.modifier_apply(modifier='ls')
            n0 = len(am_.polygons)
            if n0 > tris_target:
                dm = ob.modifiers.new('dec', 'DECIMATE'); dm.ratio = tris_target / n0; bpy.ops.object.modifier_apply(modifier='dec')
            for poly in am_.polygons: poly.use_smooth = True
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
            bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(island_margin=0.02)
            bpy.ops.object.mode_set(mode='OBJECT')
            am_.calc_loop_triangles()
            lv = np.array([l.vertex_index for l in am_.loops]); co = np.array([v.co[:] for v in am_.vertices])
            luv = np.array([d.uv[:] for d in am_.uv_layers.active.data])
            lt = np.array([t.loops[:] for t in am_.loop_triangles])
            tex = bake_texture(co[lv], lt, np.stack([luv[:, 0], 1 - luv[:, 1]], 1), sP, sF, sUV, stex, size=int(fit.get('armTex', 512)))
            img = bpy.data.images.new(name + '_tex', tex.shape[1], tex.shape[0])
            rgba = np.concatenate([tex[::-1].astype(np.float32) / 255, np.ones(tex.shape[:2] + (1,), np.float32)], 2)
            img.pixels.foreach_set(rgba.ravel()); img.pack()
            mat = bpy.data.materials.new(name + '_mat'); mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get('Principled BSDF'); tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
            mat.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
            am_.materials.append(mat)
            _, nn = cKDTree(V[wsrc]).query(co)
            Wn = W[wsrc[nn]]
            for k, nme in enumerate(names):
                g = ob.vertex_groups.new(name=nme)
                for w in np.unique(np.round(Wn[:, k], 3)):
                    if w > 0: g.add(np.nonzero(np.round(Wn[:, k], 3) == w)[0].tolist(), float(w), 'REPLACE')
            print(f'rebuilt {name}: {len(am_.vertices)} verts, {len(am_.polygons)} tris')
            bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); body.select_set(True)
            bpy.context.view_layer.objects.active = body
            bpy.ops.object.join()
        for pid in [k for k in surf if k not in (0, 'inside_arm')]:
            add_piece(surf[pid][0], surf[pid][1], f'arm{pid}', np.nonzero(vpart == pid)[0], arm_tris)
        if 0 in surf and len(doomed_c):
            # close the body's sides with the voxel body surface where skin was taken away (slight overlap
            # with the kept skin, so no seam has to be stitched)
            bV, bF = surf[0]
            d, _ = cKDTree(doomed_c).query(bV[bF].mean(1))
            keep = d < float(fit.get('patchMargin', 0.025)) * S
            used = np.unique(bF[keep]); remap = -np.ones(len(bV), np.int64); remap[used] = np.arange(len(used))
            add_piece(bV[used], remap[bF[keep]], 'side_patch', np.nonzero(vpart == 0)[0], int(arm_tris * 1.2), smooth_it=2)
        me = body.data
    body.parent = arm
    am = body.modifiers.new('Armature', 'ARMATURE'); am.object = arm
    # (weights are already smoothed inside voxel_weights, without crossing the arm/body split)
# any vertex still without weights: take the nearest bone segment
groups = {g.name: g for g in body.vertex_groups}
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
