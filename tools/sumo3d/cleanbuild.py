# cleanbuild.py — rebuild a dense image-to-3D scan as a clean game mesh (headless Blender module):
#   1. pose: turn the head (fit.headTurn) and swing the arms out to an A-pose about the shoulders,
#      using arm membership taken from a first skin (rig.py output), blended smoothly at the shoulders
#   2. make it solid: voxelise, close small holes and cracks, marching cubes
#   3. retopology: even voxel quad grid, thinned to the budget, snapped back onto the scan, unwrapped
#   4. bake the scan's own colours (and a normal map for detail) onto the clean mesh
# Usage: python3 cleanbuild.py <norm.glb> <skinned.glb> <fit.json> <out.glb> [--faces=20000 (quads; x2 = triangles)] [--arms=24] [--tex=2048]
import sys, json, math, time, numpy as np, bpy, bmesh
from mathutils import Vector
from mathutils.kdtree import KDTree
from scipy import ndimage
from skimage import measure
argv = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
NORM, SKIN, FIT, OUT = argv
FACES, ARMS, TEX = int(opt.get('faces', 20000)), float(opt.get('arms', 24)), int(opt.get('tex', 2048))
H = float(opt.get('voxel', 0.004)); CLOSE = int(opt.get('close', 3))
fit = json.load(open(FIT)); J = fit['joints']
b = lambda j: Vector((j[0], -j[2], j[1]))      # glTF (y up) -> Blender (z up)
def jget(n):
    if n in J: return b(J[n])
    l = J[n.replace('Right', 'Left')]; return b([-l[0], l[1], l[2]])
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(path):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.data.objects if o not in before]
hp = [o for o in imp(NORM) if o.type == 'MESH'][0]
sys.path.insert(0, __import__('os').path.dirname(__file__)); from glbio import read_glb
Js, acc, _ = read_glb(SKIN)
prim = Js['meshes'][0]['primitives'][0]['attributes']
skco = acc(prim['POSITION']).astype(np.float64); skco = np.c_[skco[:, 0], -skco[:, 2], skco[:, 1]]
jn = [Js['nodes'][i]['name'] for i in Js['skins'][0]['joints']]
JJ, WW = acc(prim['JOINTS_0']).astype(int), acc(prim['WEIGHTS_0']).astype(np.float64)
isL = np.array([n in ('LeftArm', 'LeftForeArm', 'LeftHand') for n in jn]); isR = np.array([n in ('RightArm', 'RightForeArm', 'RightHand') for n in jn])
wl = (WW * isL[JJ]).sum(1); wr = (WW * isR[JJ]).sum(1)
print('arm membership: left verts', int((wl > 0.5).sum()), 'right verts', int((wr > 0.5).sum()))
kd = KDTree(len(skco))
for i, c in enumerate(skco): kd.insert(c, i)
kd.balance()
me = hp.data; M = hp.matrix_world
co = np.array([M @ v.co for v in me.vertices]); n0 = len(co)
# head turn (same as rig.py) before the lookup, so the head matches the first skin
ht = fit.get('headTurn')
if ht:
    t = np.clip((co[:, 2] - ht['from']) / (ht['to'] - ht['from']), 0, 1); t = t * t * (3 - 2 * t)
    a = np.radians(ht['deg']) * t; pv = b(J['Head']); dx, dy = co[:, 0] - pv.x, co[:, 1] - pv.y
    co[:, 0], co[:, 1] = pv.x + dx * np.cos(a) - dy * np.sin(a), pv.y + dx * np.sin(a) + dy * np.cos(a)
idx = np.array([kd.find(Vector(c))[1] for c in co])
al, ar = wl[idx], wr[idx]
# weld split vertices and smooth membership around the shoulders only
_, weld = np.unique(np.round(co, 5), axis=0, return_inverse=True); weld = weld.ravel(); nu = weld.max() + 1
tris = np.array([[l.vertex_index for l in me.loops[p.loop_start:p.loop_start + p.loop_total]] for p in me.polygons if p.loop_total == 3])
ut = weld[tris]
ul = np.bincount(weld, al, nu) / np.bincount(weld, None, nu); ur = np.bincount(weld, ar, nu) / np.bincount(weld, None, nu)
uz = np.zeros(nu); uz[weld] = co[:, 2]
from scipy.sparse import coo_matrix
e = np.concatenate([ut[:, [0, 1]], ut[:, [1, 2]], ut[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(nu, nu)).tocsr(); A.data[:] = 1
deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
seam = min(jget('LeftArm').z, jget('RightArm').z) - float(opt.get('seam', 0.25))
free = uz > seam
for arr in (ul, ur):
    for _ in range(int(opt.get('smooth', 80))):
        nx = A @ arr / deg; arr[free] = nx[free]
th = math.radians(ARMS)
def swing(P, w, piv, sgn):
    a = sgn * th * w; dx, dz = P[:, 0] - piv.x, P[:, 2] - piv.z
    P[:, 0], P[:, 2] = piv.x + dx * np.cos(a) - dz * np.sin(a), piv.z + dx * np.sin(a) + dz * np.cos(a)
uco = np.zeros((nu, 3)); uco[weld] = co
pos = uco.copy()
swing(pos, ul, jget('LeftArm'), 1); swing(pos, ur, jget('RightArm'), -1)
# drop triangles the pose stretched (fist-to-hip contacts) and the bits they leave floating
L0 = np.linalg.norm(uco[ut] - uco[np.roll(ut, 1, 1)], axis=2).max(1); L1 = np.linalg.norm(pos[ut] - pos[np.roll(ut, 1, 1)], axis=2).max(1)
keep = L1 < np.maximum(2.5 * L0, L0 + 0.01)
kt = ut[keep]
from scipy.sparse.csgraph import connected_components
G = coo_matrix((np.ones(len(kt) * 3), (np.concatenate([kt[:, 0], kt[:, 1], kt[:, 2]]), np.concatenate([kt[:, 1], kt[:, 2], kt[:, 0]]))), shape=(nu, nu))
nc, lab = connected_components(G, directed=False)
size = np.bincount(lab); big = size[lab[kt[:, 0]]] > 0.01 * nu
print('pose: stretched tris dropped', int((~keep).sum()), 'floating bits', int((~big).sum()), 'tris', round(time.time() - t0, 1), 's')
kt = kt[big]
# posed high-poly as a Blender object (bake source): same faces, posed positions, original UVs
co_posed = pos[weld]
for i, v in enumerate(me.vertices): v.co = hp.matrix_world.inverted() @ Vector(co_posed[i])
keep_full = np.zeros(len(tris), bool); keep_full[np.flatnonzero(keep)[big]] = True
bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
tri_faces = [f for f in bm.faces if len(f.verts) == 3]
bmesh.ops.delete(bm, geom=[f for f, k in zip(tri_faces, keep_full) if not k], context='FACES')
bm.to_mesh(me); bm.free(); me.update()
def svol(tag):
    v = np.array([x.co[:] for x in low.data.vertices]); f = [p.vertices[:] for p in low.data.polygons]
    t = np.array([(q[0], q[i], q[i + 1]) for q in f for i in range(1, len(q) - 1)])
    print(tag, 'volume m3', round(float(np.einsum('ij,ij->i', v[t[:, 0]], np.cross(v[t[:, 1]], v[t[:, 2]])).sum() / 6), 4))
def outward(tag):
    c = np.array([p.center[:] for p in low.data.polygons]); n = np.array([p.normal[:] for p in low.data.polygons])
    print(tag, 'faces facing out (rough)', round(float(((n[:, :2] * (c[:, :2] - c[:, :2].mean(0))).sum(1) > 0).mean()), 2))
# --- solid: sample the surface into voxels, close holes, fill inside, marching cubes
P = pos[kt]; lo = pos.min(0) - 0.05; hi = pos.max(0) + 0.05
dims = np.ceil((hi - lo) / H).astype(int) + 1
occ = np.zeros(dims, bool)
ln = np.linalg.norm(P - np.roll(P, 1, 1), axis=2).max(1); nsub = np.clip(np.ceil(ln / (H * 0.5)).astype(int), 1, 64)
for n in np.unique(nsub):
    sel = P[nsub == n]; g = np.array([(i, j) for i in range(n + 1) for j in range(n + 1 - i)]) / n
    pts = sel[:, None, 0] * (1 - g[:, 0] - g[:, 1])[None, :, None] + sel[:, None, 1] * g[None, :, 0, None] + sel[:, None, 2] * g[None, :, 1, None]
    q = np.floor((pts.reshape(-1, 3) - lo) / H + 0.5).astype(int); occ[q[:, 0], q[:, 1], q[:, 2]] = True
ball = ndimage.generate_binary_structure(3, 1)
# inside test that survives holes in the scan: a voxel is inside when the surface lies on at least
# 5 of the 6 axis directions from it (a hole lets at most one direction escape)
sh1 = ndimage.binary_dilation(occ, ball, iterations=1)
score = np.zeros(dims, np.uint8)
for ax in range(3):
    score += np.maximum.accumulate(sh1, axis=ax).astype(np.uint8)
    score += np.flip(np.maximum.accumulate(np.flip(sh1, ax), axis=ax), ax).astype(np.uint8)
solid = (score >= 5) | sh1
shell = ndimage.binary_dilation(occ, ball, iterations=CLOSE)   # also close small cracks
lbl, _ = ndimage.label(~shell); outside = lbl == lbl[0, 0, 0]
solid |= ndimage.binary_erosion(~outside, ball, iterations=CLOSE)
solid = ndimage.binary_opening(solid, ball, iterations=1)
# fill pits the scan left where skin was hidden (fists on hips, arms on flanks)
if int(opt.get('pits', 4)): solid = ndimage.binary_closing(np.pad(solid, 8), ball, iterations=int(opt.get('pits', 4)))[8:-8, 8:-8, 8:-8]
solid = ndimage.binary_fill_holes(solid)
lbl, n = ndimage.label(solid); solid = lbl == (np.bincount(lbl.ravel())[1:].argmax() + 1)
f = ndimage.gaussian_filter(solid.astype(np.float32), 0.8)
vv, ff, _, _ = measure.marching_cubes(f, 0.5)
vv = vv * H + lo
print('solid: grid', dims.tolist(), 'mc verts', len(vv), round(time.time() - t0, 1), 's')
vol = np.einsum('ij,ij->i', vv[ff[:, 0]], np.cross(vv[ff[:, 1]], vv[ff[:, 2]])).sum() / 6
if vol < 0: ff = ff[:, ::-1]   # faces must point outward, or the voxel remesh reads it as a thin shell
mc = bpy.data.meshes.new('mc'); mc.from_pydata(vv.tolist(), [], ff.tolist()); mc.update()
low = bpy.data.objects.new('low', mc); bpy.context.collection.objects.link(low)
for o in list(bpy.context.selected_objects): o.select_set(False)
bpy.context.view_layer.objects.active = low; low.select_set(True)
svol('marching cubes')
# pre-thin, then even quads
m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 200000 / len(ff)); bpy.ops.object.modifier_apply(modifier='d'); svol('pre-thinned')
# even quad grid over the whole body (QuadriFlow is not built into the Blender module), then thin it
# to the triangle budget; collapsing an even grid keeps triangles even and puts more of them where the
# shape needs them (face, fists, feet)
low.data.remesh_voxel_size = float(opt.get('remesh', 0.01)); bpy.ops.object.voxel_remesh(); svol('voxel remesh')
grid = len(low.data.polygons)
m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, FACES * 2 / (grid * 2)); bpy.ops.object.modifier_apply(modifier='d')
ok = False
outward('after retopo'); print('retopo: voxel grid quads', grid, 'after thinning faces', len(low.data.polygons), round(time.time() - t0, 1), 's')
# hug the scan surface again (QuadriFlow drifts a little), triangulate for the game
if float(opt.get('snap', 0)):
    m = low.modifiers.new('sw', 'SHRINKWRAP'); m.target = hp; m.wrap_method = 'NEAREST_SURFACEPOINT'; bpy.ops.object.modifier_apply(modifier='sw')
m = low.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
bm = bmesh.new(); bm.from_mesh(low.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6); bmesh.ops.triangulate(bm, faces=bm.faces)
bm.to_mesh(low.data); bm.free(); low.data.validate()
for p in low.data.polygons: p.use_smooth = True
outward('before fix')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
outward('after fix')
# UVs: xatlas makes few, large charts (Blender's smart project shatters a scan into thousands)
import xatlas
lv = np.array([v.co[:] for v in low.data.vertices], np.float32)
lf = np.array([p.vertices[:] for p in low.data.polygons], np.uint32)
# give the face more of the texture: scale it up for the unwrap only, so its charts come out bigger
fs = float(opt.get('faceScale', 1))
lvu = lv.copy()
if fs != 1:
    hc = jget('Head'); hz = jget('Neck').z
    wf = np.clip((lv[:, 2] - (hz - 0.02)) / 0.04, 0, 1) * np.clip((hc.y - lv[:, 1]) / 0.03 + 0.5, 0, 1)
    lvu = lv + (lv - np.array(hc[:], np.float32)) * ((fs - 1) * wf)[:, None]
atlas = xatlas.Atlas(); atlas.add_mesh(lvu.astype(np.float32), lf)
po = xatlas.PackOptions(); po.resolution = TEX; po.padding = 6; po.bilinear = True
co_ = xatlas.ChartOptions(); co_.max_iterations = 2
atlas.generate(co_, po)
vmap, ind, uvs = atlas[0]
uvl = low.data.uv_layers.new(name='UVMap'); loops_uv = uvs[ind.reshape(-1)]
uvl.data.foreach_set('uv', loops_uv.astype(np.float32).ravel())
print('uv charts', atlas.chart_count, 'utilization', round(float(atlas.utilization), 2))
print('uv done', round(time.time() - t0, 1), 's')
# --- bake: scan colour via emission (no lighting), then tangent-space normals
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1
sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = float(opt.get('cage', 0.015)); sc.render.bake.max_ray_distance = float(opt.get('ray', 0.05)); sc.render.bake.margin = 16
hmat = hp.material_slots[0].material; nt = hmat.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); outn = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
col_src = bsdf.inputs['Base Color'].links[0].from_socket
emi = nt.nodes.new('ShaderNodeEmission'); nt.links.new(col_src, emi.inputs['Color'])
def img(name, data):
    im = bpy.data.images.new(name, TEX, TEX, alpha=False, float_buffer=False); im.colorspace_settings.name = 'sRGB' if not data else 'Non-Color'
    return im
lmat = bpy.data.materials.new('clean'); lmat.use_nodes = True; low.data.materials.append(lmat)
lnt = lmat.node_tree; lb = lnt.nodes['Principled BSDF']
ic, inrm = img('base', False), img('normal', True)
tc = lnt.nodes.new('ShaderNodeTexImage'); tc.image = ic; tn = lnt.nodes.new('ShaderNodeTexImage'); tn.image = inrm
def bake(kind, node):
    lnt.nodes.active = node
    for o in bpy.context.selected_objects: o.select_set(False)
    hp.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active = low
    bpy.ops.object.bake(type=kind, normal_space='TANGENT') if kind == 'NORMAL' else bpy.ops.object.bake(type=kind)
link_bsdf = outn.inputs['Surface'].links[0]
nt.links.new(emi.outputs['Emission'], outn.inputs['Surface']); bake('EMIT', tc)
print('baked colour', round(time.time() - t0, 1), 's')
nt.links.new(bsdf.outputs['BSDF'], outn.inputs['Surface']); bake('NORMAL', tn)
print('baked normals', round(time.time() - t0, 1), 's')
# fill texels the bake rays missed (skin the scan never had, e.g. where fists pressed on hips) from
# their neighbours on the same chart, so nothing shows as a black or magenta patch
import cv2
cover = np.zeros((TEX, TEX), np.uint8)
for tri in (loops_uv.reshape(-1, 3, 2) * TEX): cv2.fillConvexPoly(cover, np.round(tri).astype(np.int32), 1)
cover = cv2.dilate(cover, np.ones((5, 5), np.uint8))
# below the hair line nothing on him is near-black, so near-black body texels are misses too (rays that
# went through a gap in the scan and hit its dark inside)
fz = np.array([p.center.z for p in low.data.polygons]); hairline = jget('Neck').z + float(opt.get('hairline', 0.05))
body = np.zeros((TEX, TEX), np.uint8)
for tri in (loops_uv.reshape(-1, 3, 2) * TEX)[fz < hairline]: cv2.fillConvexPoly(body, np.round(tri).astype(np.int32), 1)
# texels whose bake ray met the scan from inside (tangent normal pointing away) carry the scan's inside colour too
npx = np.array(inrm.pixels[:], np.float32).reshape(TEX, TEX, 4)
inside_hit = (npx[..., 2] < 0.6) & (cover > 0)
inside_hit = cv2.dilate(inside_hit.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
for im, flat in ((ic, None), (inrm, (0.5, 0.5, 1.0))):
    px = np.array(im.pixels[:], np.float32).reshape(TEX, TEX, 4)
    miss = px[..., :3].sum(-1) == 0   # Cycles writes pure black where no bake ray reached the scan
    if flat is None:
        lum = px[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32)
        miss |= ((body > 0) & (lum < float(opt.get('dark', 0.3)))) | inside_hit
    holes = (miss & (cover > 0)).astype(np.uint8)
    print(im.name, 'missed texels on charts', int(holes.sum()))
    rgb = (px[..., :3] * 255).astype(np.uint8)
    if flat is not None:
        # where the colour bake missed, or the ray hit the scan from inside (normal points away), use a flat normal
        miss |= base_miss | (px[..., 2] < 0.6)
        print('normal texels flattened', int((miss & (cover > 0)).sum()))
        rgb[miss] = (np.array(flat) * 255).astype(np.uint8)
    else:
        # every texel that is not good colour on a chart (misses, and the space between charts) takes the
        # colour of the nearest good texel, so neither black gaps nor seam lines can bleed in
        bad = miss | (cover == 0)
        _, (ri, ci) = ndimage.distance_transform_edt(bad, return_indices=True)
        rgb = rgb[ri, ci]
        rgb = cv2.inpaint(rgb, ((miss & (cover > 0))).astype(np.uint8), 4, cv2.INPAINT_TELEA)
        base_miss = miss & (cover > 0)
    px[..., :3] = rgb.astype(np.float32) / 255; im.pixels[:] = px.ravel()
for im in (ic, inrm): im.pack()
nm = lnt.nodes.new('ShaderNodeNormalMap'); lnt.links.new(tc.outputs['Color'], lb.inputs['Base Color'])
lnt.links.new(tn.outputs['Color'], nm.inputs['Color']); lnt.links.new(nm.outputs['Normal'], lb.inputs['Normal'])
lb.inputs['Metallic'].default_value = 0; lb.inputs['Roughness'].default_value = 0.88
ic.save_render(OUT.replace('.glb', '.base.png')); inrm.save_render(OUT.replace('.glb', '.normal.png'))
for o in list(bpy.data.objects):
    if o is not low: bpy.data.objects.remove(o, do_unlink=True)
low.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_yup=True, export_image_format='JPEG', export_jpeg_quality=95, export_tangents=False)
print('wrote', OUT, 'tris', len(low.data.polygons), round(time.time() - t0, 1), 's')
