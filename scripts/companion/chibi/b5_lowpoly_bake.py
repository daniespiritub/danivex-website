"""Decimate to a web mesh, UV unwrap, bake the painted high-res colors into a texture atlas."""
import bpy, sys

TRIS = int(sys.argv[sys.argv.index('--') + 1]) if '--' in sys.argv else 70000
TEX = 4096
bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/b4_painted_high.blend')
high = bpy.data.objects['Sculpt']
high.name = 'High'
# low poly copy
low = high.copy(); low.data = high.data.copy(); low.name = 'Chibi'
bpy.context.scene.collection.objects.link(low)
for a in list(low.data.attributes):
    if a.name in ('FrontW',):
        low.data.attributes.remove(a)
for ca in list(low.data.color_attributes):
    low.data.color_attributes.remove(ca)
bpy.context.view_layer.objects.active = low
for o in bpy.context.scene.objects:
    o.select_set(o == low)
mod = low.modifiers.new('dec', 'DECIMATE')
mod.ratio = TRIS / len(high.data.polygons)
bpy.ops.object.modifier_apply(modifier='dec')
print('LOW TRIS', len(low.data.polygons))
bpy.ops.object.shade_smooth()
# smooth the generator's chin crease
import bmesh
bm = bmesh.new(); bm.from_mesh(low.data)
sel = [v for v in bm.verts if abs(v.co.x) < 0.07 and 1.09 < v.co.z < 1.2 and v.co.y < -0.05]
for _ in range(12):
    bmesh.ops.smooth_vert(bm, verts=sel, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bm.to_mesh(low.data); bm.free()
print('chin smoothed', len(sel))
# UV
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002, area_weight=0.0)
bpy.ops.uv.pack_islands(margin=0.002, rotate=True)
bpy.ops.object.mode_set(mode='OBJECT')
# target image + material
img = bpy.data.images.new('ChibiBase', TEX, TEX, alpha=False)
mat = bpy.data.materials.new('ChibiMat'); mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes['Principled BSDF']
bsdf.inputs['Roughness'].default_value = 0.62
tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img
nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
nt.nodes.active = tex
low.data.materials.clear(); low.data.materials.append(mat)
# high: emission version of the paint
pm = high.data.materials[0]
pnt = pm.node_tree
mix = [n for n in pnt.nodes if n.bl_idname == 'ShaderNodeMix'][0]
em = pnt.nodes.new('ShaderNodeEmission')
pnt.links.new(mix.outputs[2], em.inputs[0])
out = [n for n in pnt.nodes if n.bl_idname == 'ShaderNodeOutputMaterial'][0]
pnt.links.new(em.outputs[0], out.inputs[0])
# bake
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
sc.cycles.device = 'GPU'
sc.cycles.samples = 4
for o in sc.objects:
    o.select_set(o in (high, low))
bpy.context.view_layer.objects.active = low
sc.render.bake.use_selected_to_active = True
sc.render.bake.cage_extrusion = 0.012
sc.render.bake.max_ray_distance = 0.03
sc.render.bake.margin = 8
bpy.ops.object.bake(type='EMIT')
img.filepath_raw = 'D:/DaniVexChibi/work/chibi_base.png'; img.file_format = 'PNG'; img.save()
high.hide_render = True; high.hide_set(True)
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/b5_low.blend')
print('BAKED')
