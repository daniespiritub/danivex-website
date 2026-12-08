"""Put diffused colors + front weight on the high-res sculpt with a mixing material; save blend."""
import bpy, sys, numpy as np
sys.path.insert(0, 'D:/DaniVexChibi/scripts')
from proj_material import projection_uv_nodes

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/a1_sculpt.blend')
obj = bpy.data.objects['Sculpt']
me = obj.data
d = np.load('D:/DaniVexChibi/work/b3_colors.npz')
col, wgt = d['col'], d['wgt']
for name in list(me.color_attributes.keys()):
    me.color_attributes.remove(me.color_attributes[name])
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
rgba = np.concatenate([col, np.ones((len(col), 1), np.float32)], 1)
# Blender float color attributes are linear; image texture sRGB -> convert
lin = np.where(rgba[:, :3] <= 0.04045, rgba[:, :3] / 12.92, ((rgba[:, :3] + 0.055) / 1.055) ** 2.4)
rgba[:, :3] = lin
ca.data.foreach_set('color', rgba.ravel())
fa = me.attributes.new('FrontW', 'FLOAT', 'POINT')
fa.data.foreach_set('value', wgt)

mat = bpy.data.materials.new('Paint'); mat.use_nodes = True
nt = mat.node_tree
for n_ in list(nt.nodes):
    nt.nodes.remove(n_)
out = nt.nodes.new('ShaderNodeOutputMaterial')
tex = projection_uv_nodes(nt)
attc = nt.nodes.new('ShaderNodeAttribute'); attc.attribute_name = 'Col'
attw = nt.nodes.new('ShaderNodeAttribute'); attw.attribute_name = 'FrontW'
mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
nt.links.new(attw.outputs['Fac'], mix.inputs['Factor'])
nt.links.new(attc.outputs['Color'], mix.inputs[6])
nt.links.new(tex.outputs['Color'], mix.inputs[7])
bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
bsdf.inputs['Roughness'].default_value = 0.6
nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
nt.links.new(bsdf.outputs[0], out.inputs[0])
me.materials.clear(); me.materials.append(mat)
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/b4_painted_high.blend')
print('SAVED')
