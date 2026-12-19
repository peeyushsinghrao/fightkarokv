# armrebuild.py — image-to-3D models usually fuse a hanging arm to the torso: one sheet of skin runs from
# arm to belly, so the arm can't lift without tearing. This rebuilds each arm below the armpit as its own
# closed surface: the body is voxelized, voxels are split into arm and body by nearest bone (relative to
# each bone's flesh radius), and the arm's voxels are turned back into a smooth mesh (marching cubes).
# Its texture is baked from the original surface (nearest point), its skin weights copied from the
# original arm vertices.
import numpy as np
import cv2
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes


def _seg_dist(P, a, b):
    ab = b - a
    t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)


def _surface_samples(V, F, UV, step):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    area = 0.5 * np.linalg.norm(np.cross(b - a, c - a), axis=1)
    k = np.clip(np.ceil(area / (step * step)), 1, 200).astype(np.int64)
    ti = np.repeat(np.arange(len(F)), k)
    rng = np.random.default_rng(3)
    r1, r2 = rng.random(len(ti)), rng.random(len(ti))
    s = np.sqrt(r1); u, v = 1 - s, s * (1 - r2); w = 1 - u - v
    P = a[ti] * u[:, None] + b[ti] * v[:, None] + c[ti] * w[:, None]
    T = UV[F[ti, 0]] * u[:, None] + UV[F[ti, 1]] * v[:, None] + UV[F[ti, 2]] * w[:, None]
    return np.concatenate([P, V]), np.concatenate([T, UV]), np.concatenate([ti, -np.ones(len(V), np.int64)])


def arm_surfaces(V, F, bones, parts, radii, cut_z, h, overlap, smooth_sigma=1.0):
    """Returns {part_id: (verts, faces)} closed arm surfaces, in the coordinates of V (axis 2 is up)."""
    lo = V.min(0) - 4 * h
    dims = np.ceil((V.max(0) + 4 * h - lo) / h).astype(int) + 1
    # solid: rasterize the surface densely, close, fill
    pts, _, _ = _surface_samples(V, F, np.zeros((len(V), 2)), h * 0.5)
    vi = np.clip(np.floor((pts - lo) / h).astype(int), 0, dims - 1)
    surf = np.zeros(dims, bool); surf[vi[:, 0], vi[:, 1], vi[:, 2]] = True
    solid = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_dilation(surf), iterations=1))
    coords = np.argwhere(solid)
    pos = lo + (coords + 0.5) * h
    rel = np.stack([_seg_dist(pos, b0, b1) / radii[k] for k, (_, b0, b1) in enumerate(bones)], axis=1)
    lab = np.asarray(parts)[np.argmin(rel, axis=1)]
    out = {}
    # the body's own surface where it met the arms: used to shape the patches that close the body's side
    m0 = np.zeros(dims, np.float32); m0[tuple(coords[(lab == 0) & (pos[:, 2] < cut_z + 3 * overlap)].T)] = 1
    m0 = ndimage.gaussian_filter(m0, smooth_sigma)
    if m0.max() >= 0.5:
        v0, f0, _, _ = marching_cubes(m0, 0.5)
        out[0] = (lo + (v0 + 0.5) * h, f0[:, ::-1].astype(np.int64))
    armgrid = np.zeros(dims, bool)
    for pid in sorted(set(parts) - {0}):
        m = np.zeros(dims, np.float32)
        sel = (lab == pid) & (pos[:, 2] < cut_z + overlap)
        m[tuple(coords[sel].T)] = 1
        armgrid |= m > 0
        m = ndimage.binary_opening(m > 0, iterations=1).astype(np.float32)
        lbl, n = ndimage.label(m > 0)
        if n > 1:  # keep the biggest piece
            sizes = ndimage.sum(m > 0, lbl, range(1, n + 1)); m = (lbl == 1 + int(np.argmax(sizes))).astype(np.float32)
        m = ndimage.gaussian_filter(m, smooth_sigma)
        if m.max() < 0.5: continue
        verts, faces, _, _ = marching_cubes(m, 0.5)
        out[pid] = (lo + (verts + 0.5) * h, faces[:, ::-1].astype(np.int64))  # outward winding
    # original skin that lies on (or just outside) a rebuilt arm is replaced by it
    armgrid = ndimage.binary_dilation(armgrid, iterations=2)
    out['inside_arm'] = lambda P: armgrid[tuple(np.clip(np.floor((P - lo) / h).astype(int), 0, dims - 1).T)]
    return out


def bake_texture(newV, newF, newUV, srcV, srcF, srcUV, src_tex, size=512, step=None):
    """Texture for a new mesh, sampled from the original surface through nearest points."""
    step = step or float(np.median(np.linalg.norm(srcV[srcF[:, 0]] - srcV[srcF[:, 1]], axis=1))) * 0.5
    P, T, _ = _surface_samples(srcV, srcF, srcUV, step)
    tree = cKDTree(P)
    TS = src_tex.shape[0]
    tex = np.zeros((size, size, 3), np.uint8); filled = np.zeros((size, size), np.uint8)
    uvpx = newUV * size - 0.5
    ids = np.full((size, size), -1, np.int32); can = np.full((size, size), -1.0, np.float32)
    for t in range(len(newF)):
        cv2.fillConvexPoly(can, np.round(uvpx[newF[t]] * 16).astype(np.int32), float(t), shift=4)
    ids = can.astype(np.int32)
    yy, xx = np.nonzero(ids >= 0); k = ids[yy, xx]
    A, B, C = uvpx[newF[k, 0]], uvpx[newF[k, 1]], uvpx[newF[k, 2]]
    d = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1]); d = np.where(np.abs(d) < 1e-12, 1e-12, d)
    l0 = ((B[:, 1] - C[:, 1]) * (xx - C[:, 0]) + (C[:, 0] - B[:, 0]) * (yy - C[:, 1])) / d
    l1 = ((C[:, 1] - A[:, 1]) * (xx - C[:, 0]) + (A[:, 0] - C[:, 0]) * (yy - C[:, 1])) / d
    bc = np.clip(np.stack([l0, l1, 1 - l0 - l1], 1), 0, 1); bc /= bc.sum(1, keepdims=True)
    p3 = np.einsum('ij,ijk->ik', bc, newV[newF[k]])
    _, nn = tree.query(p3)
    uv = T[nn]
    x = np.clip(uv[:, 0] * TS - 0.5, 0, TS - 1.001); y = np.clip(uv[:, 1] * TS - 0.5, 0, TS - 1.001)
    x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
    I = src_tex.astype(np.float32)
    tex[yy, xx] = np.clip(I[y0, x0] * (1 - fx) * (1 - fy) + I[y0, x0 + 1] * fx * (1 - fy) + I[y0 + 1, x0] * (1 - fx) * fy + I[y0 + 1, x0 + 1] * fx * fy, 0, 255).astype(np.uint8)
    filled[yy, xx] = 1
    # pad islands so mip-maps don't pull in black
    for _ in range(6):
        dil = cv2.dilate(tex, np.ones((3, 3), np.uint8)); dm = cv2.dilate(filled, np.ones((3, 3), np.uint8))
        grow = (dm > 0) & (filled == 0); tex[grow] = dil[grow]; filled = dm
    tex = cv2.medianBlur(tex, 3)
    return tex
