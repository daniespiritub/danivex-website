"""Skeleton + automatic (heat) skinning for the chibi web mesh."""
import bpy

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/b5_low.blend')
body = bpy.data.objects['Chibi']
# remove the high-res source from this file
for o in list(bpy.data.objects):
    if o.name == 'High':
        bpy.data.objects.remove(o)

Y = 0.09
bones = [
    ('Root', (0, Y, 0.0), (0, Y, 0.18), None),
    ('Hips', (0, Y, 0.56), (0, Y, 0.68), 'Root'),
    ('Spine', (0, Y, 0.68), (0, Y, 0.82), 'Hips'),
    ('Chest', (0, Y, 0.82), (0, Y, 0.98), 'Spine'),
    ('Neck', (0, Y, 0.98), (0, Y, 1.09), 'Chest'),
    ('DEF-Head', (0, Y, 1.09), (0, Y, 1.62), 'Neck'),
]
for s, sx in (('L', 1), ('R', -1)):
    bones += [
        (f'Shoulder.{s}', (0.07 * sx, Y, 0.95), (0.20 * sx, 0.11, 0.91), 'Chest'),
        (f'UpperArm.{s}', (0.20 * sx, 0.11, 0.91), (0.33 * sx, 0.12, 0.815), f'Shoulder.{s}'),
        (f'Forearm.{s}', (0.33 * sx, 0.12, 0.815), (0.435 * sx, 0.11, 0.725), f'UpperArm.{s}'),
        (f'Hand.{s}', (0.435 * sx, 0.11, 0.725), (0.545 * sx, 0.08, 0.63), f'Forearm.{s}'),
        (f'Thigh.{s}', (0.15 * sx, Y, 0.56), (0.165 * sx, 0.09, 0.34), 'Hips'),
        (f'Shin.{s}', (0.165 * sx, 0.09, 0.34), (0.19 * sx, 0.10, 0.15), f'Thigh.{s}'),
        (f'Foot.{s}', (0.19 * sx, 0.10, 0.15), (0.21 * sx, -0.10, 0.04), f'Shin.{s}'),
    ]
data = bpy.data.armatures.new('ChibiRig')
arm = bpy.data.objects.new('ChibiRig', data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
for o in bpy.context.scene.objects:
    o.select_set(o == arm)
bpy.ops.object.mode_set(mode='EDIT')
for name, h, t, p in bones:
    b = data.edit_bones.new(name)
    b.head = h; b.tail = t
    if p:
        b.parent = data.edit_bones[p]
        if (data.edit_bones[p].tail - b.head).length < 1e-4:
            b.use_connect = True
data.edit_bones['Root'].use_deform = False
bpy.ops.object.mode_set(mode='OBJECT')

# heat weights need a closed manifold: compute them on a voxel-remeshed proxy, then transfer
proxy = body.copy(); proxy.data = body.data.copy(); proxy.name = 'WeightProxy'
bpy.context.scene.collection.objects.link(proxy)
proxy.vertex_groups.clear()
rm = proxy.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.008
bpy.context.view_layer.objects.active = proxy
for o in bpy.context.scene.objects:
    o.select_set(o == proxy)
bpy.ops.object.modifier_apply(modifier='rm')
dc = proxy.modifiers.new('dc', 'DECIMATE'); dc.ratio = min(1.0, 60000 / max(1, len(proxy.data.polygons)))
bpy.ops.object.modifier_apply(modifier='dc')
print('PROXY', len(proxy.data.polygons))
for o in bpy.context.scene.objects:
    o.select_set(o in (proxy, arm))
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
pu = sum(1 for v in proxy.data.vertices if not any(g.weight > 0.01 for g in v.groups))
print('PROXY UNWEIGHTED', pu, len(proxy.data.vertices))
# transfer to body
for o in bpy.context.scene.objects:
    o.select_set(o == body)
bpy.context.view_layer.objects.active = body
body.vertex_groups.clear()
for g in proxy.vertex_groups:
    body.vertex_groups.new(name=g.name)
dt = body.modifiers.new('dt', 'DATA_TRANSFER'); dt.object = proxy
dt.use_vert_data = True; dt.data_types_verts = {'VGROUP_WEIGHTS'}
dt.vert_mapping = 'POLYINTERP_NEAREST'
dt.layers_vgroup_select_src = 'ALL'; dt.layers_vgroup_select_dst = 'NAME'
bpy.ops.object.modifier_apply(modifier='dt')
body.parent = arm
am = body.modifiers.new('Armature', 'ARMATURE'); am.object = arm
bpy.data.objects.remove(proxy)
groups = {g.index: g.name for g in body.vertex_groups}
unweighted = sum(1 for v in body.data.vertices if not any(g.weight > 0.01 for g in v.groups))
print('GROUPS', len(groups), 'UNWEIGHTED', unweighted, 'of', len(body.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/c1_rig.blend')
print('SAVED')
