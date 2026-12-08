"""Re-bake the color atlas from the cleaned concept (no painted mouth/brows) onto the existing UVs."""
import bpy

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/c5_cartoon.blend')
low = bpy.data.objects['Chibi']
arm = bpy.data.objects['ChibiRig']
arm.animation_data.action = None
for b in arm.pose.bones:
    b.rotation_mode = 'QUATERNION'
    b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
with bpy.data.libraries.load('D:/DaniVexChibi/work/b4_painted_high.blend') as (src, dst):
    dst.objects = ['Sculpt']
high = dst.objects[0]
bpy.context.scene.collection.objects.link(high)
pm = high.data.materials[0]
for n in pm.node_tree.nodes:
    if n.bl_idname == 'ShaderNodeTexImage':
        n.image = bpy.data.images.load('D:/DaniVexChibi/work/concept_clean_dilated.png', check_existing=True)
        n.extension = 'EXTEND'
pnt = pm.node_tree
mix = [n for n in pnt.nodes if n.bl_idname == 'ShaderNodeMix'][0]
em = pnt.nodes.new('ShaderNodeEmission'); pnt.links.new(mix.outputs[2], em.inputs[0])
out = [n for n in pnt.nodes if n.bl_idname == 'ShaderNodeOutputMaterial'][0]
pnt.links.new(em.outputs[0], out.inputs[0])
mat = low.data.materials[0]
tex = [n for n in mat.node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage'][0]
mat.node_tree.nodes.active = tex
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'OPTIX'
except TypeError:
    prefs.compute_device_type = 'CUDA'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type != 'CPU'
sc.cycles.device = 'GPU'; sc.cycles.samples = 4
bpy.context.view_layer.update()
for o in sc.objects:
    o.select_set(o in (high, low))
bpy.context.view_layer.objects.active = low
bk = sc.render.bake
bk.use_selected_to_active = True; bk.cage_extrusion = 0.012; bk.max_ray_distance = 0.03; bk.margin = 8
bpy.ops.object.bake(type='EMIT')
img = tex.image
img.filepath_raw = 'D:/DaniVexChibi/work/chibi_base.png'; img.file_format = 'PNG'; img.save()
bpy.data.objects.remove(high)
arm.animation_data.action = bpy.data.actions['Idle']
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/c6_face.blend')
print('REBAKED', img.size[:])
