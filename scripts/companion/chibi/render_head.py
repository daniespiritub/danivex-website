"""Head close-ups of the current blend (EEVEE, soft studio light). Args: -- prefix [views] [center_z] [scale]"""
import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
prefix = argv[0]
views = argv[1].split(',') if len(argv) > 1 else ['0', '30', '60']
cz = float(argv[2]) if len(argv) > 2 else 1.33
sc_ = float(argv[3]) if len(argv) > 3 else 0.95
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.5, 0.52, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1
for name, rot, e in [('key', (55, 0, 30), 2.2), ('fill', (70, 0, -50), 0.8)]:
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = e; ld.angle = math.radians(20)
    lo = bpy.data.objects.new(name, ld); scene.collection.objects.link(lo); lo.rotation_euler = [math.radians(a) for a in rot]
scene.view_settings.view_transform = 'Standard'
cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = sc_
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam
center = Vector((0, 0, cz))
scene.render.resolution_x = scene.render.resolution_y = 900
frame = int(argv[4]) if len(argv) > 4 else None
if frame is not None:
    scene.frame_set(frame)
for v in views:
    a = math.radians(float(v)); d = 6
    cam.location = center + Vector((math.sin(a) * d, -math.cos(a) * d, 0.0))
    cam.rotation_euler = (center - cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = f'{prefix}_{v}.png'
    bpy.ops.render.render(write_still=True)
print('DONE')
