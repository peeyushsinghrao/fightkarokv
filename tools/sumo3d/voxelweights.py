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


def _seg_dist(P, a, b):
    ab = b - a
    t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)


def voxel_weights(V, F, bones, h, power=4.0, region=None, max_inf=4, parts=None, radii=None, cut_z=None, normals=None, smooth=3, medialFrac=None, torso=None, torsoSmooth=0):
    """V (n,3) vertices, F (m,3) triangles, bones: list of (name, head(3), tail(3)), h voxel size.
    region(name, V) -> extra distance (n,) added for that bone, or None. Returns (n, len(bones)) weights.
    parts/radii/cut_z: optional body-part split. parts[k] is a part id per bone (0 = body, 1, 2 = arms...),
    radii[k] its rough flesh radius. Every voxel joins the part of the bone it is nearest to relative to that
    radius, and below height cut_z (axis 2) no path may cross between parts. That separates arms resting on
    the hips or belly, which a plain voxel solid fuses together."""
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
    R = np.concatenate(rows); C = np.concatenate(cols); Ls = np.concatenate(lens)
    if parts is not None:
        pos = lo + (coords + 0.5) * h
        rel = np.stack([_seg_dist(pos, b0, b1) / radii[k] for k, (_, b0, b1) in enumerate(bones)], axis=1)
        part = np.asarray(parts)[np.argmin(rel, axis=1)]
        low = (pos[R, 2] < cut_z) | (pos[C, 2] < cut_z)
        keep = ~((part[R] != part[C]) & low)
        R, C, Ls = R[keep], C[keep], Ls[keep]
    G = coo_matrix((Ls, (R, C)), shape=(len(coords),) * 2).tocsr()
    # each vertex reads the nearest solid voxel
    vv = vox(V)
    vpart = None
    if parts is not None:
        relv = np.stack([_seg_dist(V, b0, b1) / radii[k] for k, (_, b0, b1) in enumerate(bones)], axis=1)
        if normals is not None:
            # skin belongs to a limb only if it faces away from that limb's bone: the body's side under a
            # hanging arm faces the arm, so it stays with the body even where the two touch
            for k, (_, b0, b1) in enumerate(bones):
                if parts[k] == 0: continue
                ab = b1 - b0
                t = np.clip(((V - b0) @ ab) / max(ab @ ab, 1e-12), 0, 1)
                o = V - (b0 + t[:, None] * ab)
                facing = np.einsum('ij,ij->i', normals, o) / np.maximum(np.linalg.norm(o, axis=1), 1e-9)
                relv[facing < -0.15, k] = np.inf
                # skin on the arm's body side, where arm and torso were fused into one sheet, stays with
                # the body: the arm then shows its own (double-sided) inside instead of dragging a curtain
                if cut_z is not None and medialFrac:
                    side = np.sign((b0 + b1)[0] / 2) or 1.0
                    medial = -o[:, 0] * side
                    relv[(medial > medialFrac * radii[k]) & (V[:, 2] < cut_z), k] = np.inf
        vpart = np.asarray(parts)[np.argmin(relv, axis=1)]
        # smooth the split over the surface (majority of neighbours) so the cut line is clean, not jagged
        from scipy.sparse import csr_matrix
        e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
        A = csr_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(V),) * 2)
        A.data[:] = 1.0
        ids = np.unique(vpart)
        for _ in range(8):
            votes = np.stack([A @ (vpart == i).astype(float) + 1.5 * (vpart == i) for i in ids], axis=1)
            vpart = ids[np.argmax(votes, axis=1)]
        # islands: a small patch of one part surrounded by another (the inside of a curled fist read as
        # body, a scrap of armpit read as arm) joins the part around it, so nothing is left behind in a move
        from scipy.sparse.csgraph import connected_components
        Ac = A.tocoo()
        for _ in range(3):
            same = vpart[Ac.row] == vpart[Ac.col]
            G2 = csr_matrix((np.ones(same.sum()), (Ac.row[same], Ac.col[same])), shape=A.shape)
            n, comp = connected_components(G2, directed=False)
            sizes = np.bincount(comp)
            small = sizes[comp] < max(30, int(0.02 * len(V)))
            if not small.any(): break
            for c in np.unique(comp[small]):
                m = comp == c
                nb = vpart[(A @ m.astype(float) > 0) & ~m]
                if len(nb): vpart[m] = np.bincount(nb).argmax()
        grid_part = np.full(dims, -1); grid_part[tuple(coords.T)] = part
        vnode = np.empty(len(V), np.int64)
        for pid in np.unique(vpart):  # a vertex reads a voxel of its own part, so arm skin never reads the hip
            _, near = ndimage.distance_transform_edt(grid_part != pid, return_indices=True)
            sel = np.nonzero(vpart == pid)[0]
            nv = near[:, vv[sel, 0], vv[sel, 1], vv[sel, 2]].T
            vnode[sel] = idx[nv[:, 0], nv[:, 1], nv[:, 2]]
    else:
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
    if vpart is not None:
        # below the cut, body skin takes nothing from a limb and limb skin nothing from another part;
        # a short ramp under the cut keeps the shoulder blend smooth
        ramp = np.clip((V[:, 2] - cut_z) / (6 * h), 0, 1)
        P = np.asarray(parts)
        for k in range(len(bones)):
            other = vpart != P[k]
            W[other, k] *= ramp[other]
    W /= W.sum(1, keepdims=True)
    # smooth over the surface, never across the arm/body split below the cut
    if smooth:
        from scipy.sparse import csr_matrix
        e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
        if vpart is not None:
            ok = (vpart[e[:, 0]] == vpart[e[:, 1]]) | ((V[e[:, 0], 2] >= cut_z) & (V[e[:, 1], 2] >= cut_z))
            e = e[ok]
        A = csr_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(V),) * 2)
        A.data[:] = 1.0
        deg = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]
        for _ in range(int(smooth)): W = 0.5 * W + 0.5 * (A @ W) / deg
        # a big belly folds into the chest when the spine bends unless the trunk bones blend over a
        # long distance; spread them further, on trunk skin only (limbs keep their sharper joints)
        if torso is not None and torsoSmooth:
            tcols = np.asarray(torso); trunk = W[:, tcols].sum(1) > 0.9
            Wt = W[:, tcols].copy()
            for _ in range(int(torsoSmooth)):
                nx = 0.5 * Wt + 0.5 * (A @ Wt) / deg
                Wt[trunk] = nx[trunk]
            Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-9); W[trunk][:, tcols]
            W[np.ix_(trunk, tcols)] = Wt[trunk] * W[trunk][:, tcols].sum(1, keepdims=True)
    # keep the strongest few, normalized
    order = np.argsort(-W, axis=1)
    keep = np.zeros_like(W, bool); np.put_along_axis(keep, order[:, :max_inf], True, axis=1)
    W[~keep] = 0
    W /= W.sum(1, keepdims=True)
    info = dict(dims=dims.tolist(), solid=int(solid.sum()), nodes=len(coords))
    if vpart is not None: info['vpart'] = vpart
    return W, info
