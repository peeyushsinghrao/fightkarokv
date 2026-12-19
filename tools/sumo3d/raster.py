# raster.py — small numpy z-buffer rasterizer for a textured mesh (used to line a picture up with the model)
import numpy as np, io
from PIL import Image
from glbio import read_glb

def load(path):
    J, acc, image = read_glb(path)
    p = J['meshes'][0]['primitives'][0]; a = p['attributes']
    P = acc(a['POSITION']).astype(np.float64); UV = acc(a['TEXCOORD_0']).astype(np.float64)
    F = acc(p['indices']).reshape(-1, 3).astype(np.int64)
    pbr = J['materials'][p['material']]['pbrMetallicRoughness']
    tex = np.array(Image.open(io.BytesIO(image(J['textures'][pbr['baseColorTexture']['index']]['source']))).convert('RGB'))
    nrm = None
    if 'normalTexture' in J['materials'][p['material']]:
        nrm = np.array(Image.open(io.BytesIO(image(J['textures'][J['materials'][p['material']]['normalTexture']['index']]['source']))).convert('RGB'))
    return P, UV, F, tex, nrm, J

def camera(target, yaw_deg, pitch_deg, dist, fov_deg, size):
    th, ph = np.radians(yaw_deg), np.radians(pitch_deg)
    d = np.array([np.sin(th) * np.cos(ph), np.sin(ph), np.cos(th) * np.cos(ph)])
    eye = np.asarray(target) + d * dist
    f = -d; r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    fpx = size / 2 / np.tan(np.radians(fov_deg) / 2)
    return dict(eye=eye, R=np.stack([r, u, f]), fpx=fpx, size=size)

def project(cam, X):
    c = (X - cam['eye']) @ cam['R'].T          # x right, y up, z forward (depth)
    s = cam['size']
    return np.stack([s / 2 + cam['fpx'] * c[:, 0] / c[:, 2], s / 2 - cam['fpx'] * c[:, 1] / c[:, 2]], 1), c[:, 2]

def raster(xy, z, F, size, mask_tris=None):
    """returns tri id per pixel (-1 none), barycentrics (size,size,3), depth"""
    tid = np.full((size, size), -1, np.int64); bary = np.zeros((size, size, 3)); depth = np.full((size, size), np.inf)
    T = np.arange(len(F)) if mask_tris is None else np.flatnonzero(mask_tris)
    for t in T:
        a, b, c = F[t]; pa, pb, pc = xy[a], xy[b], xy[c]
        x0, x1 = int(max(0, np.floor(min(pa[0], pb[0], pc[0])))), int(min(size - 1, np.ceil(max(pa[0], pb[0], pc[0]))))
        y0, y1 = int(max(0, np.floor(min(pa[1], pb[1], pc[1])))), int(min(size - 1, np.ceil(max(pa[1], pb[1], pc[1]))))
        if x1 < x0 or y1 < y0: continue
        den = (pb[1] - pc[1]) * (pa[0] - pc[0]) + (pc[0] - pb[0]) * (pa[1] - pc[1])
        if abs(den) < 1e-12: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        l0 = ((pb[1] - pc[1]) * (X - pc[0]) + (pc[0] - pb[0]) * (Y - pc[1])) / den
        l1 = ((pc[1] - pa[1]) * (X - pc[0]) + (pa[0] - pc[0]) * (Y - pc[1])) / den
        l2 = 1 - l0 - l1
        ins = (l0 >= -1e-6) & (l1 >= -1e-6) & (l2 >= -1e-6)
        if not ins.any(): continue
        zz = l0 * z[a] + l1 * z[b] + l2 * z[c]
        sub = depth[y0:y1 + 1, x0:x1 + 1]
        win = ins & (zz < sub)
        sub[win] = zz[win]
        tid[y0:y1 + 1, x0:x1 + 1][win] = t
        bb = bary[y0:y1 + 1, x0:x1 + 1]; bb[win] = np.stack([l0, l1, l2], -1)[win]
    return tid, bary, depth

def sample(tex, uv):
    h, w = tex.shape[:2]
    x = np.clip(uv[..., 0] * w - 0.5, 0, w - 1); y = np.clip(uv[..., 1] * h - 0.5, 0, h - 1)   # glTF uv: v down
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); x1, y1 = np.minimum(x0 + 1, w - 1), np.minimum(y0 + 1, h - 1)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    t = tex.astype(np.float64)
    return (t[y0, x0] * (1 - fx) * (1 - fy) + t[y0, x1] * fx * (1 - fy) + t[y1, x0] * (1 - fx) * fy + t[y1, x1] * fx * fy)

def render(P, UV, F, tex, cam, light=True, mask_tris=None):
    xy, z = project(cam, P)
    tid, bary, depth = raster(xy, z, F, cam['size'], mask_tris)
    img = np.full((cam['size'], cam['size'], 3), 40.0)
    m = tid >= 0
    uv = (bary[m][:, :, None] * UV[F[tid[m]]]).sum(1)
    col = sample(tex, uv)
    if light:
        n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        L = -cam['R'][2] + np.array([0.3, 0.5, 0]); L /= np.linalg.norm(L)
        col *= (0.45 + 0.55 * np.clip(n[tid[m]] @ L, 0, 1))[:, None]
    img[m] = col
    return np.clip(img, 0, 255).astype(np.uint8), tid, bary, depth, xy, z
