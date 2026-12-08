"""Import the TripoSG shape, normalize it, save a .blend and a front silhouette for alignment."""
import bpy, json, math
from mathutils import Vector

SRC = r'C:\Users\D\frontend\.qa\triposg\output\DaniVex-triposg-solid-v1.glb'
OUT = 'D:/DaniVexChibi/work/'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in bpy.context.scene.objects:
    o.select_set(o in meshes)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
obj = bpy.context.view_layer.objects.active
obj.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o != obj:
        bpy.data.objects.remove(o)
obj.name = 'Sculpt'
# feet on z=0, centered in x/y, height 1.0 unit per 1 m-ish (keep source scale, just ground it)
vs = obj.data.vertices
mn = Vector((min(v.co.x for v in vs), min(v.co.y for v in vs), min(v.co.z for v in vs)))
mx = Vector((max(v.co.x for v in vs), max(v.co.y for v in vs), max(v.co.z for v in vs)))
shift = Vector((-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z))
for v in vs:
    v.co += shift
mn += shift; mx += shift
print('BOUNDS', tuple(mn), tuple(mx), 'verts', len(vs), 'faces', len(obj.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=OUT + 'a1_sculpt.blend')

scene = bpy.context.scene
S = (mx.z - mn.z) * 1.1
cx, cz = 0.0, (mx.z + mn.z) / 2
cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = S
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam
cam.location = (cx, -10, cz); cam.rotation_euler = (math.radians(90), 0, 0)
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'FLAT'
scene.display.shading.color_type = 'SINGLE'
scene.display.shading.single_color = (1, 1, 1)
scene.display.shading.background_type = 'VIEWPORT'
scene.display.shading.background_color = (0, 0, 0)
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.render.filepath = OUT + 'a1_front_mask.png'
bpy.ops.render.render(write_still=True)
json.dump({'S': S, 'cx': cx, 'cz': cz, 'res': 1024, 'bounds': [list(mn), list(mx)]}, open(OUT + 'a1_cam.json', 'w'))
print('DONE')
