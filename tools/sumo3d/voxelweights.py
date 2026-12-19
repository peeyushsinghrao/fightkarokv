# voxelweights.py — geodesic voxel skin weights (after Dionne & de Lasa, "Geodesic Voxel Binding").
# The model is voxelized into a solid; each bone's distance is measured *through the body* to every
# voxel, so touching parts (arm against belly, thighs under a belly) don't grab each other's skin.
# Works on messy image-to-3D meshes where Blender's heat solve fails.
import numpy as np
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra


def _sample_surface(V, F, h, rng):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    area = 0.5 * np.linalg.norm(np.cross(b - a, c - a), axis=1)
    k = np.clip(np.ceil(area / (h * h * 0.15)), 1, 400).astype(np.int64)
    ti = np.repeat(np.arange(len(F)), k)
    r1, r2 = rng.random(len(ti)), rng.random(len(ti))
    s = np.sqrt(r1)
    u, v = 1 - s, s * (1 - r2)
    w = 1 - u - v
    P = a[ti] * u[:, None] + b[ti] * v[:, None] + c[ti] * w[:, None]
    return np.concatenate([V, P, (a + b) / 2, (b + c) / 2, (c + a) / 2])


def voxel_weights(V, F, bones, h, power=4.0, region=None, max_inf=4):
    """V (n,3) vertices, F (m,3) triangles, bones: list of (name, head(3), tail(3)), h voxel size.
    region(name, V) -> extra distance (n,) added for that bone, or None. Returns (n, len(bones)) weights."""
    rng = np.random.default_rng(7)
    lo = V.min(0) - 4 * h
    dims = np.ceil((V.max(0) + 4 * h - lo) / h).astype(int) + 1
    vox = lambda P: np.clip(np.floor((P - lo) / h).astype(int), 0, dims - 1)
    surf = np.zeros(dims, bool)
    S = vox(_sample_surface(V, F, h, rng)); surf[S[:, 0], S[:, 1], S[:, 2]] = True
    shell = ndimage.binary_dilation(surf, iterations=1)
    solid = ndimage.binary_fill_holes(shell)
    # bones are always inside the body
    segs = []
    for name, p0, p1 in bones:
        n = max(2, int(np.ceil(np.linalg.norm(p1 - p0) / (h * 0.4))))
        t = np.linspace(0, 1, n)[:, None]
        segs.append(vox(p0[None] * (1 - t) + p1[None] * t))
    for s in segs: solid[s[:, 0], s[:, 1], s[:, 2]] = True
    idx = -np.ones(dims, np.int64)
    coords = np.argwhere(solid); idx[tuple(coords.T)] = np.arange(len(coords))
    # 26-neighbour graph over solid voxels
    rows, cols, lens = [], [], []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                if (dx, dy, dz) <= (0, 0, 0): continue
                q = coords + (dx, dy, dz)
                ok = np.all((q >= 0) & (q < dims), axis=1)
                j = np.full(len(coords), -1); j[ok] = idx[tuple(q[ok].T)]
                m = j >= 0
                rows.append(np.nonzero(m)[0]); cols.append(j[m]); lens.append(np.full(m.sum(), np.sqrt(dx*dx + dy*dy + dz*dz)))
    G = coo_matrix((np.concatenate(lens), (np.concatenate(rows), np.concatenate(cols))), shape=(len(coords),) * 2).tocsr()
    # each vertex reads the nearest solid voxel
    vv = vox(V)
    _, near = ndimage.distance_transform_edt(~solid, return_indices=True)
    nv = near[:, vv[:, 0], vv[:, 1], vv[:, 2]].T
    vnode = idx[nv[:, 0], nv[:, 1], nv[:, 2]]
    D = np.empty((len(V), len(bones)))
    for k, s in enumerate(segs):
        src = np.unique(idx[s[:, 0], s[:, 1], s[:, 2]])
        d = dijkstra(G, directed=False, indices=src, min_only=True)
        D[:, k] = d[vnode] * h
        if region is not None:
            extra = region(bones[k][0], V)
            if extra is not None: D[:, k] += extra
    D[~np.isfinite(D)] = 1e3
    W = 1.0 / np.power(D + 0.5 * h, power)
    # keep the strongest few, normalized
    order = np.argsort(-W, axis=1)
    keep = np.zeros_like(W, bool); np.put_along_axis(keep, order[:, :max_inf], True, axis=1)
    W[~keep] = 0
    W /= W.sum(1, keepdims=True)
    return W, dict(dims=dims.tolist(), solid=int(solid.sum()), nodes=len(coords))
