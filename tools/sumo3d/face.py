# face.py — rebuild a fighter's face from one reference picture (3/4 view), body untouched:
#   1. shape: landmark differences between a render of the model and the picture (after removing
#      scale/position) move the face vertices in the picture plane; the better-seen side is mirrored
#      to the other so the face stays symmetric
#   2. texture: the picture is projected onto the reshaped face (hidden side from the mirror),
#      toned to the model's own skin, feathered into the old texture; the baked normal map is
#      flattened under the new face so old wrinkles don't fight the new features
# Usage: python3 face.py <source.glb> <face.json> <out.glb> [--shape=1] [--tone=1] [--debug=dir]
import sys, os, json, io, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from raster import load, camera, project, raster, sample, render
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
import cv2
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
SRC, CFG, OUT = args
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
cfg = json.load(open(CFG)); cm = cfg['camera']
SHAPE, TONE = float(opt.get('shape', 1)), float(opt.get('tone', 1))
DBG = opt.get('debug')
if DBG: os.makedirs(DBG, exist_ok=True)
P, UV, F, tex, nrm, J = load(SRC)
TEX = tex.shape[0]
cam = camera(np.array(cm['target']), cm['yaw'], cm['pitch'], cm['dist'], cm['fov'], cm['size'])
S = cm['size']
pic = Image.open(os.path.join(ROOT, cfg['picture'])).convert('RGB').crop(tuple(cfg['crop'])).resize((S, S), Image.LANCZOS)
pic = np.asarray(pic).astype(np.float64)
names = list(cfg['landmarks']); A = np.array([cfg['landmarks'][n][0] for n in names], float); B = np.array([cfg['landmarks'][n][1] for n in names], float)
# similarity picture -> render (scale, rotation, shift), so only the shape difference is left
def similarity(src, dst):
    ms, md = src.mean(0), dst.mean(0); s0, d0 = src - ms, dst - md
    U, Sg, Vt = np.linalg.svd(d0.T @ s0); R = U @ Vt
    if np.linalg.det(R) < 0: U[:, -1] *= -1; R = U @ Vt
    sc = Sg.sum() / (s0 ** 2).sum(); return lambda p: (p - ms) @ (sc * R).T + md, sc, R, ms, md
sim, sc, Rm, ms, md = similarity(B, A)
B2 = sim(B)
print('picture->render scale', round(sc, 3), 'landmark shape offsets px', np.round(np.linalg.norm(B2 - A, axis=1)).astype(int).tolist())
head_c = np.array(cm['target'])
xy, z = project(cam, P)
# face weight per vertex: front of the head, inside the landmark area (feathered), below the hairline
hull = cv2.convexHull(A.astype(np.float32)).astype(np.int32)
mask = np.zeros((S, S), np.uint8); cv2.fillConvexPoly(mask, hull, 255)
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=int(opt.get('grow', 28)))
maskf = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), float(opt.get('feather', 14)))
# symmetry plane of the face, from left/right landmark pairs found on the model in 3D
tid0, bary0, _ = raster(xy, z, F, S, P[F].mean(1)[:, 1] > 1.3)
def at3d(p):
    xi, yi = int(p[0]), int(p[1]); t = tid0[yi, xi]
    return (bary0[yi, xi][:, None] * P[F[t]]).sum(0)
pairs = [(n, n.replace('near', 'far')) for n in names if n.startswith('near')] + [('mouth_near', 'mouth_far')]
L3 = {n: at3d(cfg['landmarks'][n][0]) for n in names}
mids = np.array([(L3[a] + L3[b]) / 2 for a, b in pairs]); dirs = np.array([L3[b] - L3[a] for a, b in pairs])
nrm_plane = (dirs / np.linalg.norm(dirs, axis=1, keepdims=True)).mean(0); nrm_plane[1] = 0; nrm_plane /= np.linalg.norm(nrm_plane)
c_plane = mids.mean(0)
print('face mirror plane: normal', np.round(nrm_plane, 3).tolist(), 'centre', np.round(c_plane, 3).tolist())
sd = lambda X: (X - c_plane) @ nrm_plane                     # signed distance, + = the side the camera sees well
if sd(cam['eye'][None])[0] < 0: nrm_plane = -nrm_plane
mirror = lambda X: X - 2 * sd(X)[:, None] * nrm_plane[None]
mirror_dir = lambda V: V - 2 * (V @ nrm_plane)[:, None] * nrm_plane[None]
# vertex normals
vn = np.zeros_like(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
for k in range(3): np.add.at(vn, F[:, k], fn)
vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12
_, _, depth = raster(xy, z, F, S, P[F].mean(1)[:, 1] > 1.3)
def visible(xy_, z_, tol=0.004):
    xi = np.clip(xy_[:, 0].astype(int), 0, S - 1); yi = np.clip(xy_[:, 1].astype(int), 0, S - 1)
    return z_ <= depth[yi, xi] + tol
view = cam['eye'] - P; view /= np.linalg.norm(view, axis=1, keepdims=True)
facing = (vn * view).sum(1)
def wmask(pts):
    xi = np.clip(pts[:, 0].astype(int), 0, S - 1); yi = np.clip(pts[:, 1].astype(int), 0, S - 1)
    return maskf[yi, xi]
front = (P[:, 2] > head_c[2]) & (P[:, 1] > 1.40) & (P[:, 1] < 1.70)
# ---- 1. shape
disp = np.zeros_like(P)
if SHAPE > 0:
    # zero-displacement anchors around the face so the warp fades out
    ang = np.linspace(0, 2 * np.pi, 24, endpoint=False); c0 = A.mean(0)
    rad = np.linalg.norm(A - c0, axis=1).max() * 1.9
    anchors = c0 + rad * np.c_[np.cos(ang), np.sin(ang)]
    tps = RBFInterpolator(np.r_[A, anchors], np.r_[B2 - A, np.zeros_like(anchors)], kernel='thin_plate_spline', smoothing=float(opt.get('smooth', 5)))
    dpx = tps(xy)
    seen = front & (facing > 0.15) & visible(xy, z)
    w = wmask(xy) * seen
    # screen px -> world, in the camera plane at the vertex depth
    k = (z / cam['fpx'])[:, None]
    dworld = (dpx[:, :1] * k) * cam['R'][0] + (-dpx[:, 1:] * k) * cam['R'][1]
    dworld *= (w * SHAPE)[:, None]
    # the camera sees his left (+x) side well: keep it, mirror it to the right side
    tree = cKDTree(P); _, j = tree.query(mirror(P))
    dm = mirror_dir(dworld[j])
    t = np.clip(sd(P) / 0.02 + 0.5, 0, 1)      # blend across the midline
    disp = t[:, None] * dworld + (1 - t[:, None]) * dm
    disp[~front] *= 0
    # smooth the displacement over the surface a little
    e = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]
    from scipy.sparse import coo_matrix
    _, weld = np.unique(np.round(P, 5), axis=0, return_inverse=True); weld = weld.ravel()
    nu = weld.max() + 1; ew = weld[e]
    Adj = coo_matrix((np.ones(len(ew) * 2), (np.r_[ew[:, 0], ew[:, 1]], np.r_[ew[:, 1], ew[:, 0]])), shape=(nu, nu)).tocsr(); Adj.data[:] = 1
    deg = np.maximum(np.asarray(Adj.sum(1)).ravel(), 1)[:, None]
    ud = np.zeros((nu, 3)); np.add.at(ud, weld, disp); cnt = np.bincount(weld, minlength=nu)[:, None]; ud /= np.maximum(cnt, 1)
    for _ in range(int(opt.get('dsmooth', 6))): ud = 0.5 * ud + 0.5 * (Adj @ ud) / deg
    disp = ud[weld]
    print('shape: verts moved', int((np.linalg.norm(disp, axis=1) > 1e-4).sum()), 'max move mm', round(float(np.linalg.norm(disp, axis=1).max() * 1000), 1))
P2 = P + disp
# ---- 2. texture
xy2, z2 = project(cam, P2)
# landmark positions on the reshaped model, and a warp from there into the picture
A2 = A + (B2 - A) * SHAPE * np.clip(wmask(A)[:, None] * 0 + 1, 0, 1)
tps2 = RBFInterpolator(np.r_[A2, anchors if SHAPE > 0 else np.zeros((0, 2))], np.r_[B, (anchors - md) @ np.linalg.inv(sc * Rm).T + ms if SHAPE > 0 else np.zeros((0, 2))], kernel='thin_plate_spline', smoothing=2)
_, _, depth = raster(xy2, z2, F, S, P2[F].mean(1)[:, 1] > 1.3)
# texel -> 3D point on the face
cf = P2[F].mean(1); ftri = (cf[:, 2] > head_c[2] - 0.02) & (cf[:, 1] > 1.38) & (cf[:, 1] < 1.72)
tid, bary, _ = raster(UV * TEX, np.zeros(len(UV)), F, TEX, ftri)
m = tid >= 0
X = (bary[m][:, :, None] * P2[F[tid[m]]]).sum(1)
vn2 = np.zeros_like(P2); fn2 = np.cross(P2[F[:, 1]] - P2[F[:, 0]], P2[F[:, 2]] - P2[F[:, 0]])
for k in range(3): np.add.at(vn2, F[:, k], fn2)
vn2 /= np.linalg.norm(vn2, axis=1, keepdims=True) + 1e-12
N = (bary[m][:, :, None] * vn2[F[tid[m]]]).sum(1); N /= np.linalg.norm(N, axis=1, keepdims=True)
# where the picture shows skin (not background, hair or eyebrows' outer edge): only those pixels are used
pr, pg, pb = pic[..., 0], pic[..., 1], pic[..., 2]
skin = ((pr > 85) & (pr > pb + 25)).astype(np.uint8)
skin = cv2.morphologyEx(skin, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))   # keep eyes, brows, lips inside
skin &= ~((pb > pr) & (pr < 90)).astype(np.uint8) & 1                                     # never the background
skin = cv2.erode(skin, np.ones((3, 3), np.uint8), iterations=int(opt.get('skinErode', 5)))
skinf = cv2.GaussianBlur(skin.astype(np.float32), (0, 0), 3)
if DBG: Image.fromarray((skinf * 255).astype(np.uint8)).save(os.path.join(DBG, 'skin.png'))
def lookup(Xp, Np, tol=0.006):
    q, zq = project(cam, Xp)
    vw = cam['eye'] - Xp; vw /= np.linalg.norm(vw, axis=1, keepdims=True)
    fac = (Np * vw).sum(1)
    ok = visible(q, zq, tol) & (fac > 0.1)
    src = tps2(q)
    xi, yi = np.clip(src[:, 0], 0, S - 1.001), np.clip(src[:, 1], 0, S - 1.001)
    col = sample(pic, np.c_[(xi + 0.5) / S, (yi + 0.5) / S])
    sk = skinf[yi.astype(int), xi.astype(int)]
    return col, ok * np.clip((fac - 0.1) / 0.3, 0, 1) * wmask(q) * sk, q
col1, w1, q1 = lookup(X, N)
col2, w2, _ = lookup(mirror(X), mirror_dir(N), tol=0.03)   # the mirror image of a point can sit a little off the surface
# use the direct view on the side the camera sees well, the mirror on the other side
side = np.clip(sd(X) / float(opt.get('blend', 0.05)) + 0.5, 0, 1)
wa = w1 * side
wb = w2 * (1 - side)
tot = wa + wb
col = (col1 * wa[:, None] + col2 * wb[:, None]) / np.maximum(tot, 1e-6)[:, None]
wt = np.clip(np.maximum(w1 * side, w2 * (1 - side)), 0, 1)
old = tex[m].astype(np.float64)
# tone: keep the picture's features, take the overall skin tone of the model's face
if TONE > 0:
    lab = lambda c: cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8)[None], cv2.COLOR_RGB2LAB)[0].astype(np.float64)
    Lo = lab(old)
    # tone each source (direct view / mirror) on its own: the picture is lit from one side
    for cc, ww in ((col1, w1), (col2, w2)):
        Lc = lab(cc); sel = ww > 0.6
        if sel.sum() < 50: continue
        shift = (np.median(Lo[sel], 0) - np.median(Lc[sel], 0)) * TONE
        cc[:] = cv2.cvtColor(np.clip(Lc + shift, 0, 255).astype(np.uint8)[None], cv2.COLOR_LAB2RGB)[0]
        print('tone shift Lab', np.round(shift, 1).tolist())
    col = (col1 * wa[:, None] + col2 * wb[:, None]) / np.maximum(tot, 1e-6)[:, None]
new = tex.copy().astype(np.float64)
new[m] = old * (1 - wt[:, None]) + col * wt[:, None]
wimg = np.zeros((TEX, TEX)); wimg[m] = wt
# fill the gaps between charts again so seams don't pick up old colour
bad = ~m
_, (ri, ci) = ndimage.distance_transform_edt(bad, return_indices=True)
newf = new.copy(); edge = bad & (ndimage.distance_transform_edt(bad) < 6); newf[edge] = new[ri[edge], ci[edge]]
tex2 = np.clip(newf, 0, 255).astype(np.uint8)
nrm2 = nrm
if nrm is not None:
    flat = np.array([128, 128, 255], float); n2 = nrm.astype(np.float64)
    # the old wrinkles (scowl, mouth-corner pucker) live in the normal map: clear them under the whole new face
    wn = np.zeros((TEX, TEX)); wn[m] = np.clip(np.maximum(w1 * side, w2 * (1 - side)) * 2, 0, 1)
    # and over the whole front of the face down to the jaw, both sides alike
    fr = np.clip((X[:, 2] - (head_c[2] + 0.02)) / 0.03, 0, 1) * np.clip((X[:, 1] - 1.42) / 0.03, 0, 1) * np.clip((1.66 - X[:, 1]) / 0.03, 0, 1) * np.clip((0.085 - np.abs(sd(X))) / 0.02, 0, 1)
    wn[m] = np.maximum(wn[m], fr)
    wn = cv2.GaussianBlur(cv2.dilate(wn.astype(np.float32), np.ones((5, 5), np.uint8), iterations=3), (0, 0), 3)
    k = (np.clip(wn, 0, 1) * float(opt.get('flatten', 1.0)))[..., None]; n2 = n2 * (1 - k) + flat * k
    nrm2 = np.clip(n2, 0, 255).astype(np.uint8)
print('face texels replaced', int((wt > 0.5).sum()))
if DBG:
    Image.fromarray(tex2).save(os.path.join(DBG, 'tex.png'))
    img, *_ = render(P2, UV, F, tex2, cam, mask_tris=P2[F].mean(1)[:, 1] > 1.3, light=False); Image.fromarray(img).save(os.path.join(DBG, 'r35.png'))
    img, *_ = render(P2, UV, F, tex2, camera(np.array(cm['target']), 0, 2, cm['dist'], cm['fov'], S), mask_tris=P2[F].mean(1)[:, 1] > 1.3, light=False); Image.fromarray(img).save(os.path.join(DBG, 'r0.png'))
    img, *_ = render(P2, UV, F, tex2, camera(np.array(cm['target']), -35, 2, cm['dist'], cm['fov'], S), mask_tris=P2[F].mean(1)[:, 1] > 1.3, light=False); Image.fromarray(img).save(os.path.join(DBG, 'rm35.png'))
# ---- write: same file with new positions and textures
from glbio import read_glb
import struct
data = bytearray(open(SRC, 'rb').read())
Jj = json.loads(data[20:20 + struct.unpack_from('<I', data, 12)[0]])
np.save(os.path.join(DBG or '/tmp', 'P2.npy'), P2)
json.dump({'out': OUT}, open(os.path.join(DBG or '/tmp', 'face_done.json'), 'w'))
Image.fromarray(tex2).save(OUT + '.base.png'); Image.fromarray(nrm2).save(OUT + '.normal.png') if nrm2 is not None else None
np.save(OUT + '.pos.npy', P2.astype(np.float32))
print('wrote', OUT + '.base.png', OUT + '.normal.png', OUT + '.pos.npy')
