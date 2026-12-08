"""Eyelid meshes with shape keys (Blink, Sleepy, Relaxed, Curious, Smile) fitted to the painted eyes."""
import bpy, json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/c2_anim.blend')
al = json.load(open('D:/DaniVexChibi/work/a2_align.json'))
k, ox, oz = al['k'], al['ox'], al['oz']
body = bpy.data.objects['Chibi']
arm = bpy.data.objects['ChibiRig']
arm.animation_data.action = None
for b in arm.pose.bones:
    b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(body, deps)

# eye outlines in concept pixels (u, v): corner A -> corner B, upper and lower lash curves
EYES = {
    'R': dict(upper=[(430, 390), (443, 365), (487, 350), (527, 363), (537, 410)],
              lower=[(430, 390), (450, 427), (500, 440), (533, 423), (537, 410)]),
    'L': dict(upper=[(635, 397), (643, 360), (690, 340), (733, 357), (750, 370)],
              lower=[(635, 397), (647, 420), (683, 428), (727, 415), (750, 370)]),
}
COLS, ROWS = 22, 10
# grow the lid so it covers the thick painted upper lash and the corner wings
for e in EYES.values():
    for key, dv in (('upper', -15), ('lower', 7)):
        pts = [list(p) for p in e[key]]
        for p in pts[1:-1]:
            p[1] += dv
        e[key] = pts
    for key in ('upper', 'lower'):
        pts = e[key]
        a, b = pts[0], pts[-1]
        da = -13 if a[0] < b[0] else 13
        pts[0] = [a[0] + da, a[1] - 3]; pts[-1] = [b[0] - da, b[1] - 3]
OFFSET = 0.0085


def curve(pts, s):
    p = np.array(pts, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; d /= d[-1]
    return np.array([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])])


def world_xz(uv):
    return ox + k * uv[0], oz - k * uv[1]


def front_y(x, z):
    hit = bvh.ray_cast(Vector((x, -2.0, z)), Vector((0, 1, 0)), 5.0)
    return hit[0].y if hit[0] is not None else None


verts, faces, uvs, keys = [], [], [], {n: [] for n in ['Blink', 'Sleepy', 'Relaxed', 'Curious', 'Smile']}
for side, eye in EYES.items():
    # fit a smooth surface y = f(x, z) on a ring around the eye (skips the socket cavity)
    up = np.array([curve(eye['upper'], s) for s in np.linspace(0, 1, 40)])
    lo = np.array([curve(eye['lower'], s) for s in np.linspace(0, 1, 40)])
    c = np.r_[up, lo].mean(0)
    samples = []
    for scale in (1.12, 1.22, 1.32):
        for p in np.r_[up, lo]:
            q = c + (p - c) * scale
            x, z = world_xz(q)
            y = front_y(x, z)
            if y is not None:
                samples.append((x, z, y))
    S = np.array(samples)
    Am = np.c_[np.ones(len(S)), S[:, 0], S[:, 1], S[:, 0] ** 2, S[:, 1] ** 2, S[:, 0] * S[:, 1]]
    coef, *_ = np.linalg.lstsq(Am, S[:, 2], rcond=None)
    f = lambda x, z: coef @ np.array([1, x, z, x * x, z * z, x * z])
    base = len(verts)

    def pos(s, t):
        uv = curve(eye['upper'], s) * (1 - t) + curve(eye['lower'], s) * t
        x, z = world_xz(uv)
        yf = f(x, z); yr = front_y(x, z)
        y = yf if (yr is None or yr - yf > 0.008) else yr
        return (x, y - OFFSET, z)
    closure = {'Blink': 1.0, 'Sleepy': 0.58, 'Relaxed': 0.3, 'Curious': 0.42 if side == 'L' else 0.0, 'Smile': 0.22}
    for r in range(ROWS):
        tr = r / (ROWS - 1)
        for ci in range(COLS):
            s = ci / (COLS - 1)
            verts.append(pos(s, 0.0))
            for name, amt in closure.items():
                keys[name].append(pos(s, tr * amt))
    for r in range(ROWS - 1):
        for ci in range(COLS - 1):
            a = base + r * COLS + ci
            faces.append((a, a + 1, a + COLS + 1, a + COLS))
    print('eye', side, 'surface samples', len(S))

me = bpy.data.meshes.new('Lids')
me.from_pydata(verts, [], faces)
me.update()
for poly in me.polygons:
    poly.use_smooth = True
uvl = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        vi = me.loops[li].vertex_index
        r = (vi % (ROWS * COLS)) // COLS
        ci = vi % COLS
        uvl.data[li].uv = (ci / (COLS - 1), 1 - r / (ROWS - 1))
lids = bpy.data.objects.new('Lids', me)
bpy.context.scene.collection.objects.link(lids)
lids.shape_key_add(name='Basis')
for name, pts in keys.items():
    sk = lids.shape_key_add(name=name)
    for i, p in enumerate(pts):
        sk.data[i].co = p
# texture: skin with a dark lash line at the lower edge
W, H = 8, 64
img = bpy.data.images.new('LidTex', W, H, alpha=False)
px = np.zeros((H, W, 4), np.float32)
skin = np.array([0.96, 0.67, 0.53])
crease = np.array([0.84, 0.57, 0.44])
lash = np.array([0.20, 0.10, 0.08])
for y in range(H):
    t = 1 - y / (H - 1)   # t=0 top (v=1), t=1 lower edge (v=0)
    c = skin * (1 - 0.35 * max(0, 1 - t / 0.25)) + crease * 0.35 * max(0, 1 - t / 0.25)
    if t > 0.84:
        c = lash
    px[y, :, :3] = c; px[y, :, 3] = 1
img.pixels = px.ravel()
img.filepath_raw = 'D:/DaniVexChibi/work/lid_tex.png'; img.file_format = 'PNG'; img.save()
mat = bpy.data.materials.new('LidMat'); mat.use_nodes = True
nt = mat.node_tree
tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; tex.interpolation = 'Linear'
bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = 0.6
nt.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
mat.use_backface_culling = False
me.materials.append(mat)
# skin to head
lids.parent = arm
g = lids.vertex_groups.new(name='DEF-Head')
g.add(list(range(len(verts))), 1.0, 'REPLACE')
mod = lids.modifiers.new('Armature', 'ARMATURE'); mod.object = arm
arm.animation_data.action = bpy.data.actions['Idle']
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/c3_lids.blend')
print('SAVED verts', len(verts))
