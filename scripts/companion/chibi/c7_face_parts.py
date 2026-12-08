"""Movable mouth (cavity + lip line) and eyebrows, fitted to the face, with expression shape keys."""
import bpy, json, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/c6_face.blend')
al = json.load(open('D:/DaniVexChibi/work/a2_align.json'))
K_, OX, OZ = al['k'], al['ox'], al['oz']
body = bpy.data.objects['Chibi']; arm = bpy.data.objects['ChibiRig']
arm.animation_data.action = None
for b in arm.pose.bones:
    b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
bpy.context.view_layer.update()
bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())


def wxz(u, v):
    return OX + K_ * u, OZ - K_ * v


def skin_y(x, z):
    """Front skin depth at (x, z), looking through hair strands that sit in front of the skin."""
    o = Vector((x, -2.0, z)); d = Vector((0, 1, 0))
    first = None; best = None
    for _ in range(6):
        hit = bvh.ray_cast(o, d, 5.0)
        if hit[0] is None:
            break
        if first is None:
            first = hit[0].y
        if hit[0].y - first > 0.06:
            break
        if hit[1].y < 0:          # front-facing surface
            best = hit[0].y
        o = hit[0] + d * 0.0008
    return best


def fitted_surface(samples_uv):
    S = []
    for u, v in samples_uv:
        x, z = wxz(u, v); y = skin_y(x, z)
        if y is not None:
            S.append((x, z, y))
    S = np.array(S)
    A = np.c_[np.ones(len(S)), S[:, 0], S[:, 1], S[:, 0] ** 2, S[:, 1] ** 2, S[:, 0] * S[:, 1]]
    coef, *_ = np.linalg.lstsq(A, S[:, 2], rcond=None)
    return lambda x, z: float(coef @ np.array([1, x, z, x * x, z * z, x * z]))


def make_obj(name, grids, rows, cols, offset, surf, mat):
    """grids: {shape: [(u, v)] * rows*cols}; first key is the basis."""
    names = list(grids)

    def to3d(u, v):
        x, z = wxz(u, v)
        return (x, surf(x, z) - offset, z)
    base = [to3d(*p) for p in grids[names[0]]]
    faces = []
    for r in range(rows - 1):
        for c in range(cols - 1):
            a = r * cols + c
            faces.append((a, a + 1, a + cols + 1, a + cols))
    me = bpy.data.meshes.new(name); me.from_pydata(base, [], faces); me.update()
    for p in me.polygons:
        p.use_smooth = True
    uvl = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            r, c = divmod(vi, cols)
            uvl.data[li].uv = (c / (cols - 1), 1 - r / (rows - 1))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ob.shape_key_add(name='Basis')
    for n in names[1:]:
        sk = ob.shape_key_add(name=n)
        for i, p in enumerate(grids[n]):
            sk.data[i].co = to3d(*p)
    me.materials.append(mat)
    ob.parent = arm
    g = ob.vertex_groups.new(name='DEF-Head'); g.add(list(range(len(base))), 1.0, 'REPLACE')
    m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = arm
    return ob


def image_mat(name, px, rough=0.7):
    h, w, _ = px.shape
    img = bpy.data.images.new(name + 'Tex', w, h, alpha=True)
    img.pixels = np.flipud(px).astype(np.float32).ravel()
    img.filepath_raw = f'D:/DaniVexChibi/work/{name}.png'; img.file_format = 'PNG'; img.save()
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = rough
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img
    nt.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], bs.inputs['Alpha'])
    mat.blend_method = 'BLEND' if hasattr(mat, 'blend_method') else None
    try:
        mat.surface_render_method = 'BLENDED'
    except Exception:
        pass
    return mat

# ------------------------------------------------------------------ mouth
SMILE = np.array([(545.6, 478.5), (557.5, 482.8), (582.5, 483.5), (607.5, 482.3), (627.5, 475.6), (636.9, 471.3)])
CX = (SMILE[0, 0] + SMILE[-1, 0]) / 2; HW = (SMILE[-1, 0] - SMILE[0, 0]) / 2


def smile_v(u):
    return float(np.interp(u, SMILE[:, 0], SMILE[:, 1]))


def lift_corners(x, amt):
    return -amt * x * x


SHAPES = {   # name: (width scale, top(x, u), bottom(x, u)) in concept pixels; x in [-1, 1]
    'Closed': (1.0, lambda x, u: smile_v(u), lambda x, u: smile_v(u) + 0.01),
    'MouthOpen': (0.70, lambda x, u: smile_v(u) - 1, lambda x, u: smile_v(u) + 14 * (1 - x * x) ** 0.8),
    'MouthO': (0.30, lambda x, u: 481 - 8 * (1 - x * x) ** 0.5, lambda x, u: 483 + 9 * (1 - x * x) ** 0.5),
    'MouthWide': (1.05, lambda x, u: smile_v(u) - 1.5 + lift_corners(x, 4), lambda x, u: smile_v(u) - 1.5 + lift_corners(x, 4) + 18 * (1 - x * x) ** 0.7),
    'MouthE': (0.82, lambda x, u: smile_v(u) - 0.5, lambda x, u: smile_v(u) + 7 * (1 - x * x) ** 0.7),
    'MouthFrown': (0.72, lambda x, u: 476 + 8 * x * x, lambda x, u: 476.01 + 8 * x * x),
    'MouthSmirk': (0.92, lambda x, u: 482 + 2 * x * x - 9 * max(0.0, x) ** 2, lambda x, u: 482.01 + 2 * x * x - 9 * max(0.0, x) ** 2),
    'MouthSmallO': (0.18, lambda x, u: 481 - 4.5 * (1 - x * x) ** 0.5, lambda x, u: 482 + 4.5 * (1 - x * x) ** 0.5),
}
MR, MC = 9, 25
cav, line = {}, {}
for name, (sx, top, bot) in SHAPES.items():
    gc, gl = [], []
    xs = np.linspace(-1, 1, MC)
    for r in range(MR):
        s = r / (MR - 1)
        for x in xs:
            u = CX + sx * HW * x
            t, b = top(x, u), bot(x, u)
            gc.append((u, t + (b - t) * s))
    # lip line: a thin band along the top edge (thicker in the middle, tapered at the corners)
    for r in range(3):
        for x in xs:
            u = CX + sx * HW * x
            th = 1.4 + 0.9 * (1 - x * x)
            gl.append((u, top(x, u) + (r - 1) * th))
    key = 'Basis' if name == 'Closed' else name
    cav[key] = gc; line[key] = gl
ring = []
for a in np.linspace(0, 2 * math.pi, 48, endpoint=False):
    for sc in (1.35, 1.6, 1.9):
        ring.append((CX + math.cos(a) * HW * sc, 484 + math.sin(a) * HW * sc * 0.55))
mouth_surf = fitted_surface(ring)

# textures
W = 64
px = np.zeros((W, W, 4)); yy, xx = np.mgrid[0:W, 0:W] / (W - 1)   # yy: 0 top row (s=0)
xs_ = xx * 2 - 1
interior = np.array([0.40, 0.09, 0.10]); rim = np.array([0.26, 0.06, 0.06])
teeth = np.array([0.97, 0.95, 0.92]); tongue = np.array([0.86, 0.38, 0.40])
col = np.broadcast_to(interior, (W, W, 3)).copy()
tmask = (yy > 0.06) & (yy < 0.20) & (np.abs(xs_) < 0.6)
col[tmask] = teeth
gmask = ((xs_ / 0.62) ** 2 + ((yy - 0.92) / 0.38) ** 2) < 1
col[gmask] = tongue
edge = np.minimum(np.minimum(yy, 1 - yy) / 0.12, (1 - np.abs(xs_)) / 0.10)
e = np.clip(edge, 0, 1)[..., None]
col = rim * (1 - e) + col * e
px[..., :3] = col; px[..., 3] = 1
cav_mat = image_mat('MouthCavity', px)
lp = np.zeros((8, 64, 4)); lp[..., :3] = np.array([0.42, 0.14, 0.11]);
yl = np.linspace(-1, 1, 8)[:, None]; xl = np.linspace(-1, 1, 64)[None, :]
lp[..., 3] = np.clip((1 - np.abs(yl)) * 2.2, 0, 1) * np.clip((1 - np.abs(xl)) / 0.06, 0, 1)
line_mat = image_mat('LipLine', lp)
make_obj('MouthCavity', cav, MR, MC, 0.0035, mouth_surf, cav_mat)
make_obj('MouthLine', line, 3, MC, 0.0048, mouth_surf, line_mat)

# ------------------------------------------------------------------ eyebrows
BROWS = {
    'R': np.array([(447, 310.4), (460, 310.0), (475, 312.3), (490, 315.5), (505, 319.5), (520, 324.0), (531, 327.0)]),  # outer -> inner
    'L': np.array([(620, 324.0), (636, 316.5), (653, 309.5), (669, 303.0), (686, 297.5), (702, 295.5), (717, 293.5)]),  # inner -> outer
}
BR, BC = 3, 18
bmat_px = np.zeros((8, 64, 4)); bmat_px[..., :3] = np.array([0.23, 0.12, 0.08])
yb = np.linspace(-1, 1, 8)[:, None]; xb = np.linspace(-1, 1, 64)[None, :]
bmat_px[..., 3] = np.clip((1 - np.abs(yb)) * 2.5, 0, 1) * np.clip((1 - np.abs(xb)) / 0.12, 0, 1)
brow_mat = image_mat('Brow', bmat_px)
for side, pts in BROWS.items():
    inner_first = side == 'L'
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; d /= d[-1]
    ts = np.linspace(0, 1, BC)
    cu = np.interp(ts, d, pts[:, 0]); cv = np.interp(ts, d, pts[:, 1])
    inner_w = (1 - ts) if inner_first else ts          # 1 at the inner end
    thick = (7.5 if side == 'L' else 6.5) * (0.55 + 0.45 * np.sin(np.clip(ts, 0, 1) * math.pi) ** 0.5 + 0.15 * inner_w)

    def grid(dv_inner=0.0, dv_outer=0.0, dv_all=0.0, arch=0.0):
        g = []
        for r in range(BR):
            for i in range(BC):
                v = cv[i] + dv_all + dv_inner * inner_w[i] + dv_outer * (1 - inner_w[i]) - arch * math.sin(ts[i] * math.pi)
                g.append((cu[i], v + (r - 1) * thick[i] * 0.5))
        return g
    shapes = {
        'Basis': grid(),
        'BrowUp': grid(dv_all=-8, arch=3),
        'BrowSad': grid(dv_inner=-8, dv_outer=2),
        'BrowAngry': grid(dv_inner=6, dv_outer=-2),
        'BrowSkeptic': grid(dv_all=-9, arch=2) if side == 'L' else grid(dv_all=3, dv_inner=1),
    }
    ring = [(u, v - 22) for u, v in zip(cu, cv)] + [(u, v + 16) for u, v in zip(cu, cv)] + [(u, v - 10) for u, v in zip(cu, cv)]
    bs = fitted_surface(ring)
    make_obj(f'Brow.{side}', shapes, BR, BC, 0.0042, bs, brow_mat)

arm.animation_data.action = bpy.data.actions['Idle']
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/c7_face.blend')
print('SAVED face parts')
