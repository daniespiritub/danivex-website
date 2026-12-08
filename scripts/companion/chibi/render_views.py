"""Render front/3-4/side/back views of a GLB or .blend scene.
Usage: blender -b [file.blend] -P render_views.py -- <input.glb|-> <out_prefix> [res] [engine] [views]
"""
import bpy, sys, math
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
src, prefix = argv[0], argv[1]
res = int(argv[2]) if len(argv) > 2 else 768
engine = argv[3] if len(argv) > 3 else 'WORKBENCH'
views = argv[4].split(',') if len(argv) > 4 else ['0', '35', '90', '180']

if src != '-':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)

scene = bpy.context.scene
meshes = [o for o in scene.objects if o.type == 'MESH' and o.visible_get()]
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
deps = bpy.context.evaluated_depsgraph_get()
for o in meshes:
    ev = o.evaluated_get(deps)
    for c in ev.bound_box:
        w = o.matrix_world @ Vector(c)
        mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
center = (mn + mx) / 2
height = (mx - mn).z
size = max((mx - mn).x, (mx - mn).y, height)

cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = size * 1.15
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam

if engine == 'WORKBENCH':
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = argv[5] if len(argv) > 5 else 'TEXTURE'
    scene.display.shading.show_cavity = True
else:
    scene.render.engine = 'BLENDER_EEVEE'
    if not scene.world:
        scene.world = bpy.data.worlds.new('w')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (0.35, 0.35, 0.38, 1); bg.inputs[1].default_value = 1.0
    if not any(o.type == 'LIGHT' for o in scene.objects):
        for name, rot, energy in [('key', (50, 0, 30), 4.0), ('fill', (60, 0, -60), 1.5), ('rim', (110, 0, 180), 3.0)]:
            ld = bpy.data.lights.new(name, 'SUN'); ld.energy = energy
            lo = bpy.data.objects.new(name, ld); scene.collection.objects.link(lo)
            lo.rotation_euler = [math.radians(a) for a in rot]
    scene.view_settings.view_transform = 'Standard'

scene.render.resolution_x = res; scene.render.resolution_y = res
scene.render.film_transparent = False
scene.render.image_settings.file_format = 'PNG'

# glTF is Y-up imported to Blender Z-up; front faces -Y
for v in views:
    a = math.radians(float(v))
    d = size * 3
    cam.location = center + Vector((math.sin(a) * d, -math.cos(a) * d, 0))
    direction = center - cam.location
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = f'{prefix}_{v}.png'
    bpy.ops.render.render(write_still=True)
print('RENDERED', prefix, views, 'height', height)
