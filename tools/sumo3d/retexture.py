# retexture.py — repaint a normalized image-to-3D model's texture from the picture it was made from.
# The front of the model is projected straight from the picture (face, skin tone, mawashi, hair curls),
# with occlusion and a feathered edge; everything the picture can't see (back, sides) gets the picture's
# colours by per-material colour transfer, learned from the texels both can see.
# Usage: python3 retexture.py <normalized.glb> <picture.png> <out_texture.png> [settings.json] [debug_dir]
import sys, os, json
import numpy as np
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import mesh_arrays

src, pic_path, out_path = sys.argv[1:4]
cfg = json.load(open(sys.argv[4])).get('retexture', {}) if len(sys.argv) > 4 else {}
dbg = sys.argv[5] if len(sys.argv) > 5 else None
if dbg: os.makedirs(dbg, exist_ok=True)

P, N, UV, F, img = mesh_arrays(src)
tex = cv2.imdecode(np.frombuffer(img, np.uint8), cv2.IMREAD_COLOR)  # BGR
TS = tex.shape[0]
pic = cv2.imread(pic_path, cv2.IMREAD_COLOR)
PH, PW = pic.shape[:2]

def bary(px, py, A, B, C):
    d = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1])
    d = np.where(np.abs(d) < 1e-12, 1e-12, d)
    l0 = ((B[:, 1] - C[:, 1]) * (px - C[:, 0]) + (C[:, 0] - B[:, 0]) * (py - C[:, 1])) / d
    l1 = ((C[:, 1] - A[:, 1]) * (px - C[:, 0]) + (A[:, 0] - C[:, 0]) * (py - C[:, 1])) / d
    return np.stack([l0, l1, 1 - l0 - l1], 1)

def raster_ids(pts2d, shape, order):
    """triangle id per pixel (-1 = none); later triangles in `order` overwrite earlier ones."""
    ids = np.full(shape, -1, np.int32)
    canvas = np.zeros(shape, np.float32) - 1
    for t in order:
        tri = np.round(pts2d[F[t]] * 16).astype(np.int32)
        cv2.fillConvexPoly(canvas, tri, float(t), lineType=cv2.LINE_8, shift=4)
    ids[:] = canvas.astype(np.int32)
    return ids

# ---- 1. texel -> surface point (UV raster) ----
uvpx = np.stack([UV[:, 0] * TS - 0.5, UV[:, 1] * TS - 0.5], 1)  # glTF UV: v down, matches image rows
tid = raster_ids(uvpx, (TS, TS), range(len(F)))
ty_, tx_ = np.nonzero(tid >= 0)
t = tid[ty_, tx_]
bc = bary(tx_.astype(float), ty_.astype(float), uvpx[F[t, 0]], uvpx[F[t, 1]], uvpx[F[t, 2]])
bc = np.clip(bc, 0, 1); bc /= bc.sum(1, keepdims=True)
Pt = np.einsum('ij,ijk->ik', bc, P[F[t]])
Nt = np.einsum('ij,ijk->ik', bc, N[F[t]]); Nt /= np.maximum(np.linalg.norm(Nt, axis=1, keepdims=True), 1e-9)
print('texels on surface', len(t))

# ---- 2. place the model on the picture (front, orthographic): silhouette fit ----
bgm = (pic[..., 0].astype(int) > pic[..., 2].astype(int) + 8) & (pic[..., 0] >= pic[..., 1]) & (pic[..., 2] < 110)
fg = ~bgm
fg[int(PH * 0.97):] = False
A = cfg.get('align')
def proj(Pts, a): return np.stack([a['tx'] + Pts[:, 0] * a['s'] * a['ax'], a['ty'] - Pts[:, 1] * a['s']], 1)
if not A:
    D = 4; fgs = cv2.resize(fg.astype(np.uint8), (PW // D, PH // D), interpolation=cv2.INTER_AREA) > 0
    def iou(a):
        q = proj(P, a) / D; m = np.zeros(fgs.shape, np.uint8)
        cv2.fillPoly(m, [np.round(q[f] * 16).astype(np.int32) for f in F], 1, shift=4)
        m = m > 0; return (m & fgs).sum() / (m | fgs).sum()
    ys, xs = np.nonzero(fg)
    s0 = (ys.max() - ys.min()) / (P[:, 1].max() - P[:, 1].min())
    best = None
    for s in s0 * np.linspace(0.95, 1.0, 6):
        for ax in (0.92, 0.96, 1.0, 1.04):
            for tx in xs.mean() + np.linspace(-15, 15, 7):
                for ty in ys.max() + np.linspace(-20, 5, 6):
                    a = dict(s=s, ax=ax, tx=tx, ty=ty); v = iou(a)
                    if best is None or v > best[0]: best = (v, a)
    A = best[1]; print('silhouette fit', round(best[0], 4), {k: round(v, 3) for k, v in A.items()})
headY = float(cfg.get('headBelow', 1.45))
J0 = json.load(open(sys.argv[4]))['joints'] if len(sys.argv) > 4 else None
PIV = np.array(J0['Head']) if J0 else np.array([0, headY + 0.08, 0])
def Ry(a): return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
def head_view(Pts, delta):
    # turn the head part about the Head joint by delta (deg) so its pose matches the picture's head
    w = np.clip((Pts[:, 1] - (headY - 0.08)) / 0.08, 0, 1)[:, None]
    R = Ry(np.radians(delta)); return Pts * (1 - w) + ((Pts - PIV) @ R.T + PIV) * w
HD = float(cfg.get('headDelta', 0))
P0 = P; P = head_view(P0, HD)
pp = proj(P, A)

# ---- 3. what the picture sees: front-most surface per picture pixel ----
order = np.argsort(P[F].mean(1)[:, 2])  # back to front (+Z faces the camera)
pid = raster_ids(pp, (PH, PW), order)
def front_z(px, py):
    px = np.clip(np.round(px).astype(int), 0, PW - 1); py = np.clip(np.round(py).astype(int), 0, PH - 1)
    k = pid[py, px]; ok = k >= 0; z = np.full(len(px), -9.0)
    b = bary(px[ok].astype(float), py[ok].astype(float), pp[F[k[ok], 0]], pp[F[k[ok], 1]], pp[F[k[ok], 2]])
    z[ok] = np.einsum('ij,ij->i', np.clip(b, 0, 1) / np.clip(b, 0, 1).sum(1, keepdims=True), P[F[k[ok]]][:, :, 2])
    return z

# head: refine the fit on the face itself (ECC on the picture vs. the model's own texture seen from the front)
def render_front(a, ids):
    yy, xx = np.nonzero(ids >= 0); k = ids[yy, xx]
    b = bary(xx.astype(float), yy.astype(float), proj(P, a)[F[k, 0]], proj(P, a)[F[k, 1]], proj(P, a)[F[k, 2]])
    b = np.clip(b, 0, 1); b /= b.sum(1, keepdims=True)
    uv = np.einsum('ij,ijk->ik', b, UV[F[k]])
    out = np.zeros((PH, PW, 3), np.uint8)
    out[yy, xx] = tex[np.clip((uv[:, 1] * TS).astype(int), 0, TS - 1), np.clip((uv[:, 0] * TS).astype(int), 0, TS - 1)]
    return out
mesh_front = render_front(A, pid)
hy0 = int(A['ty'] - P[:, 1].max() * A['s']) - 10; hy1 = int(A['ty'] - headY * A['s'])
hx = pp[P[:, 1] > headY, 0]; hx0, hx1 = int(hx.min()) - 10, int(hx.max()) + 10
crop = lambda im: cv2.cvtColor(im[hy0:hy1, hx0:hx1], cv2.COLOR_BGR2GRAY).astype(np.float32)
warp = np.eye(2, 3, dtype=np.float32)
try:
    _, warp = cv2.findTransformECC(cv2.GaussianBlur(crop(pic), (0, 0), 2), cv2.GaussianBlur(crop(mesh_front), (0, 0), 2), warp,
                                   getattr(cv2, 'MOTION_' + cfg.get('faceMotion', 'TRANSLATION')), (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6))
    warp = cv2.invertAffineTransform(warp)  # ECC maps picture -> model; we need model -> picture
    print('face refine', np.round(warp, 3).tolist())
except cv2.error as e:
    print('face refine failed, using body fit', e)
if dbg:
    cv2.imwrite(f'{dbg}/front_model.png', mesh_front)
    ov = pic.copy(); ov[mesh_front.sum(2) > 0] = (0.5 * ov + 0.5 * mesh_front)[mesh_front.sum(2) > 0]
    cv2.imwrite(f'{dbg}/overlay.png', ov)

# dense refinement: optical flow from the model's own front view to the picture lines up features the
# silhouette fit can't (fists, the mawashi flap, the navel)
flow = None
if cfg.get('flow', False):  # off by default: the model's raw texture is too unlike the picture for flow
    g1 = cv2.GaussianBlur(cv2.cvtColor(mesh_front, cv2.COLOR_BGR2GRAY), (0, 0), 1.5)
    g2 = cv2.GaussianBlur(cv2.cvtColor(pic, cv2.COLOR_BGR2GRAY), (0, 0), 1.5)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    flow = dis.calc(g1, g2, None)
    flow = np.stack([cv2.GaussianBlur(flow[..., k], (0, 0), 6) for k in range(2)], -1)
    lim = float(cfg.get('flowMax', 25)); mag = np.linalg.norm(flow, axis=2, keepdims=True)
    flow *= np.minimum(1, lim / np.maximum(mag, 1e-6))
    flow[mesh_front.sum(2) == 0] = 0
    print('flow refine: median shift px', round(float(np.median(np.linalg.norm(flow[mesh_front.sum(2) > 0], axis=1))), 2))

def picture_xy(Pts):
    if flow is not None:
        q = proj(Pts, A)
        qi = np.clip(np.round(q).astype(int), [0, 0], [PW - 1, PH - 1])
        return q + flow[qi[:, 1], qi[:, 0]]
    return picture_xy_ecc(Pts)

def picture_xy_ecc(Pts):
    q = proj(Pts, A)
    head = Pts[:, 1] > headY - 0.08
    w = np.clip((Pts[:, 1] - (headY - 0.08)) / 0.08, 0, 1)[:, None]  # blend into the head fit over the neck
    qc = q - [hx0, hy0]
    qh = np.stack([warp[0, 0] * qc[:, 0] + warp[0, 1] * qc[:, 1] + warp[0, 2], warp[1, 0] * qc[:, 0] + warp[1, 1] * qc[:, 1] + warp[1, 2]], 1) + [hx0, hy0]
    return q * (1 - w) + qh * w

# ---- 4. project the picture onto texels it sees ----
Pt = head_view(Pt, HD)
wN = np.clip((Pt[:, 1] - (headY - 0.08)) / 0.08, 0, 1)[:, None]
Nt = Nt * (1 - wN) + (Nt @ Ry(np.radians(HD)).T) * wN
qt = picture_xy(Pt)
zf = front_z(*proj(Pt, A).T)
facing = Nt[:, 2]
inside = cv2.erode(fg.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
qi = np.clip(np.round(qt).astype(int), [0, 0], [PW - 1, PH - 1])
vis = (np.abs(zf - Pt[:, 2]) < float(cfg.get('depthTol', 0.012))) & inside[qi[:, 1], qi[:, 0]]
f0, f1 = cfg.get('facing', [0.05, 0.35])
wproj = vis * np.clip((facing - f0) / (f1 - f0), 0, 1)
# feather: fade near the edge of what the picture sees (distance in the picture's own mask)
dist = cv2.distanceTransform(inside.astype(np.uint8), cv2.DIST_L2, 5)
wproj *= np.clip(dist[qi[:, 1], qi[:, 0]] / 12.0, 0, 1)
def sample(im, q):  # bilinear
    x = np.clip(q[:, 0], 0, im.shape[1] - 1.001); y = np.clip(q[:, 1], 0, im.shape[0] - 1.001)
    x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
    I = im.astype(np.float32)
    return (I[y0, x0] * (1 - fx) * (1 - fy) + I[y0, x0 + 1] * fx * (1 - fy) + I[y0 + 1, x0] * (1 - fx) * fy + I[y0 + 1, x0 + 1] * fx * fy)
picc = sample(pic, qt)

# the far side of a turned face is barely visible in the picture: borrow it from the near side, mirrored
# across the face's own centre plane (the head's turn in the source: -headTurn.deg, or turn.Neck + turn.Head)
_c = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
turn = sum(_c.get('turn', {}).get(k, 0) for k in ('Neck', 'Head')) - float(_c.get('headTurn', {}).get('deg', 0))
if cfg.get('mirrorFace', True) and len(sys.argv) > 4:
    J = json.load(open(sys.argv[4]))['joints']
    piv = np.array(J['Head']); th = np.radians(turn + HD)
    # the mirror plane runs through the nose tip (the head joint is rarely on the face's centre line)
    fdir = np.array([np.sin(th), 0, np.cos(th)])
    cand = np.nonzero((P[:, 1] > headY + 0.04) & (P[:, 1] < headY + 0.17))[0]
    nose = cand[np.argmax((P[cand] - piv) @ fdir)]
    piv = np.array([P[nose, 0], piv[1], P[nose, 2]])
    print('face mirror plane through nose tip at', np.round(P[nose], 3).tolist())
    Ry = lambda a: np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    Mx = Ry(th) @ np.diag([-1, 1, 1]) @ Ry(-th)
    head = Pt[:, 1] > headY - 0.02
    Pm = (Pt[head] - piv) @ Mx.T + piv; Nm = Nt[head] @ Mx.T
    zm = front_z(*proj(Pm, A).T)
    qm = picture_xy(Pm); qmi = np.clip(np.round(qm).astype(int), [0, 0], [PW - 1, PH - 1])
    vm = (np.abs(zm - Pm[:, 2]) < 0.03) & inside[qmi[:, 1], qmi[:, 0]]
    # the side of the face turned away from the camera (local x < 0 when the head looks toward -X) is
    # taken from the near side wherever the mirror point is well seen; the nose line stays direct
    lx = ((Pt[head] - piv) @ Ry(-th).T)[:, 0] * (1 if th < 0 else -1)
    far = np.clip((-lx - float(cfg.get('mirrorMid', 0.012))) / 0.02, 0, 1)
    wm = vm * np.clip((Nm[:, 2] - f0) / (f1 - f0), 0, 1) * np.maximum(far, 1 - wproj[head])
    picc[head] = picc[head] * (1 - wm[:, None]) + sample(pic, qm) * wm[:, None]
    wproj[head] = np.maximum(wproj[head], wm)
    print('face texels mirrored from the near side', int((wm > 0.5).sum()))
orig = tex[ty_, tx_].astype(np.float32)
# only take a picture pixel where it shows the same material as the model there (skin on skin, cloth on
# cloth, hair on hair): stops thigh skin landing on the mawashi flap, or a fist's shadow on the belly
def material(bgr):
    l = cv2.cvtColor(np.clip(bgr, 0, 255).astype(np.uint8).reshape(-1, 1, 3), cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    c = np.zeros(len(l), np.int8); ch = np.hypot(l[:, 1] - 128, l[:, 2] - 128)
    c[l[:, 0] < cfg.get('hairL', 70)] = 1; c[(ch < cfg.get('clothChroma', 18)) & (l[:, 0] > 110)] = 2
    return c
same = material(orig) == material(picc)
wproj *= np.where(same, 1.0, float(cfg.get('mismatchWeight', 0.0)))
print('texels painted from the picture', int((wproj > 0.5).sum()))

# ---- 5. colour transfer for what the picture can't see, per material ----
lab = cv2.cvtColor(tex, cv2.COLOR_BGR2LAB).astype(np.float32)
labp = cv2.cvtColor(np.clip(picc, 0, 255).astype(np.uint8).reshape(-1, 1, 3), cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
L, a_, b_ = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
chroma = np.hypot(a_, b_)
cls = np.zeros(lab.shape[:2], np.int8)            # 0 skin
cls[L < cfg.get('hairL', 70)] = 1                 # 1 hair / very dark
cls[(chroma < cfg.get('clothChroma', 18)) & (L > 110)] = 2  # 2 mawashi (pale, unsaturated)
out = lab.copy()
pair = wproj > 0.8
for c, name in [(0, 'skin'), (1, 'hair'), (2, 'mawashi')]:
    sel = pair & (cls[ty_, tx_] == c)
    if sel.sum() < 200: print('not enough paired texels for', name); continue
    so, sp = lab[ty_[sel], tx_[sel]], labp[sel]
    mo, do, mp, dp = so.mean(0), so.std(0) + 1e-3, sp.mean(0), sp.std(0) + 1e-3
    gain = np.clip(dp / do, 0.6, 1.6)
    m = cls == c
    out[m] = (lab[m] - mo) * gain + mp
    print(f'{name}: {int(sel.sum())} paired texels, mean Lab {np.round(mo,1).tolist()} -> {np.round(mp,1).tolist()}')
recol = cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
# image-to-3D textures are often blocky; soften skin the picture can't repaint (edge-preserving)
if cfg.get('soften', 1):
    soft = cv2.bilateralFilter(recol, 9, 40, 6)
    soft = cv2.bilateralFilter(soft, 9, 40, 6)
    m = (cls == 0)[..., None]
    recol = np.where(m, soft, recol)
# smooth the class seams a little
recol = np.where((cv2.GaussianBlur(cls.astype(np.float32), (0, 0), 1.5) % 1 != 0)[..., None], cv2.GaussianBlur(recol, (0, 0), 1.0), recol)

final = recol.copy()
wp = wproj[:, None]
final[ty_, tx_] = np.clip(recol[ty_, tx_] * (1 - wp) + picc * wp, 0, 255).astype(np.uint8)
cv2.imwrite(out_path, final)
if dbg:
    cv2.imwrite(f'{dbg}/recolour_only.png', recol)
    wm = np.zeros((TS, TS), np.uint8); wm[ty_, tx_] = (wproj * 255).astype(np.uint8); cv2.imwrite(f'{dbg}/projected.png', wm)
print('wrote', out_path)
