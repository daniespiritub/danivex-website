import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]; states = argv[1].split(';'); angles = [float(a) for a in argv[2].split(',')]
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.5, 0.52, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1
for name, r, e in [('key', (55, 0, 30), 2.2), ('fill', (70, 0, -50), 0.8)]:
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = e
    lo = bpy.data.objects.new(name, ld); scene.collection.objects.link(lo); lo.rotation_euler = [math.radians(a) for a in r]
scene.view_settings.view_transform = 'Standard'
cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = 0.62
cam = bpy.data.objects.new('cam', cd); scene.collection.objects.link(cam); scene.camera = cam
R = 380; scene.render.resolution_x = scene.render.resolution_y = R
center = Vector((0, 0, 1.27))
objs = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
files = []
for st in states:
    vals = dict(a.split('=') for a in st.split(',')) if st else {}
    for o in objs:
        for kb in o.data.shape_keys.key_blocks[1:]:
            kb.value = float(vals.get(kb.name, 0))
    for a in angles:
        r = math.radians(a)
        cam.location = center + Vector((math.sin(r) * 6, -math.cos(r) * 6, 0))
        cam.rotation_euler = (center - cam.location).to_track_quat('-Z', 'Y').to_euler()
        fp = f'{out[:-4]}_{len(files)}.png'; scene.render.filepath = fp
        bpy.ops.render.render(write_still=True); files.append(fp)
import numpy as np
cols = len(angles); rows = len(states)
px = np.zeros((R * rows, R * cols, 4), np.float32)
for i, f in enumerate(files):
    im = bpy.data.images.load(f); a = np.array(im.pixels[:], np.float32).reshape(R, R, 4)
    r_, c_ = divmod(i, cols); px[(rows - 1 - r_) * R:(rows - r_) * R, c_ * R:(c_ + 1) * R] = a
sh = bpy.data.images.new('s', R * cols, R * rows); sh.pixels = px.ravel(); sh.filepath_raw = out; sh.file_format = 'PNG'; sh.save()
print('SHEET')
