"""Render clip:frame poses (front + 3/4) into one sheet. Args: -- blend out.png Clip:frame,...  [angles]"""
import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]
poses = [p.split(':') for p in argv[1].split(',')]
angles = [float(a) for a in (argv[2].split(',') if len(argv) > 2 else ['0', '35'])]
scene = bpy.context.scene
arm = bpy.data.objects['ChibiRig']
scene.render.engine = 'BLENDER_EEVEE'
scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.5, 0.52, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1
for name, r, e in [('key', (55, 0, 30), 2.2), ('fill', (70, 0, -50), 0.8)]:
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = e
    lo = bpy.data.objects.new(name, ld); scene.collection.objects.link(lo); lo.rotation_euler = [math.radians(a) for a in r]
scene.view_settings.view_transform = 'Standard'
cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = 2.5
cam = bpy.data.objects.new('cam', cd); scene.collection.objects.link(cam); scene.camera = cam
RES = int(argv[3]) if len(argv) > 3 else 420
scene.render.resolution_x = scene.render.resolution_y = RES
center = Vector((0, 0, 1.0))
files = []
for clip, frame in poses:
    arm.animation_data.action = bpy.data.actions[clip]
    for a in angles:
        scene.frame_set(int(frame))
        r = math.radians(a)
        cam.location = center + Vector((math.sin(r) * 6, -math.cos(r) * 6, 0))
        cam.rotation_euler = (center - cam.location).to_track_quat('-Z', 'Y').to_euler()
        fp = f'{out[:-4]}_{clip}_{frame}_{int(a)}.png'
        scene.render.filepath = fp
        bpy.ops.render.render(write_still=True)
        files.append(fp)
import numpy as np
imgs = [bpy.data.images.load(f) for f in files]
cols = len(angles) * 4
rows = math.ceil(len(imgs) / cols)
W = RES
sheet = bpy.data.images.new('sheet', W * cols, W * rows)
px = np.zeros((W * rows, W * cols, 4), np.float32)
for i, im in enumerate(imgs):
    a = np.array(im.pixels[:], np.float32).reshape(W, W, 4)
    r_, c_ = divmod(i, cols)
    px[(rows - 1 - r_) * W:(rows - r_) * W, c_ * W:(c_ + 1) * W] = a
sheet.pixels = px.ravel()
sheet.filepath_raw = out; sheet.file_format = 'PNG'; sheet.save()
print('SHEET', out)
