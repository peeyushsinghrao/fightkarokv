# glbio.py — minimal reader for plain (Draco-free) single-mesh GLBs, enough for retexture.py
import json, struct
import numpy as np

_CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
_N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read_glb(path):
    data = open(path, 'rb').read()
    assert data[:4] == b'glTF'
    jlen = struct.unpack_from('<I', data, 12)[0]
    J = json.loads(data[20:20 + jlen])
    off = 20 + jlen
    blen = struct.unpack_from('<I', data, off)[0]
    B = data[off + 8: off + 8 + blen]
    def acc(i):
        a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
        dt = np.dtype(_CT[a['componentType']]); n = _N[a['type']]
        start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride', 0)
        if stride and stride != dt.itemsize * n:
            raw = np.frombuffer(B, np.uint8, count=stride * a['count'], offset=start).reshape(a['count'], stride)
            out = raw[:, :dt.itemsize * n].copy().view(dt).reshape(a['count'], n)
        else:
            out = np.frombuffer(B, dt, count=a['count'] * n, offset=start).reshape(a['count'], n).copy()
        if a.get('normalized'): out = out.astype(np.float32) / np.iinfo(dt).max
        return out
    def image(i):
        im = J['images'][i]; bv = J['bufferViews'][im['bufferView']]
        s = bv.get('byteOffset', 0); return B[s:s + bv['byteLength']]
    return J, acc, image


def mesh_arrays(path):
    """All triangles of all primitives, with the base-colour image of the first material."""
    J, acc, image = read_glb(path)
    P, N, UV, F, base = [], [], [], [], 0
    tex_img = None
    for m in J['meshes']:
        for p in m['primitives']:
            a = p['attributes']
            pos = acc(a['POSITION']); P.append(pos)
            N.append(acc(a['NORMAL']) if 'NORMAL' in a else np.zeros_like(pos))
            UV.append(acc(a['TEXCOORD_0']))
            F.append(acc(p['indices']).reshape(-1, 3).astype(np.int64) + base); base += len(pos)
            if tex_img is None and 'material' in p:
                pbr = J['materials'][p['material']].get('pbrMetallicRoughness', {})
                if 'baseColorTexture' in pbr:
                    tex_img = image(J['textures'][pbr['baseColorTexture']['index']]['source'])
    return np.concatenate(P), np.concatenate(N), np.concatenate(UV), np.concatenate(F), tex_img
