"""Export the rigged, animated chibi as a compressed GLB for the website."""
import bpy, sys
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'D:/DaniVexChibi/work/DaniVexChibi.glb'
import os
SRC = os.environ.get('CHIBI_BLEND', 'D:/DaniVexChibi/work/c5_cartoon.blend')
bpy.ops.wm.open_mainfile(filepath=SRC)
arm = bpy.data.objects['ChibiRig']
arm.animation_data.action = bpy.data.actions['Idle']
for o in bpy.context.scene.objects:
    o.select_set(o.name == 'ChibiRig' or (o.type == 'MESH' and o.parent and o.parent.name == 'ChibiRig'))
bpy.context.view_layer.objects.active = arm
bpy.context.scene.frame_set(0)
bpy.ops.export_scene.gltf(
    filepath=out, export_format='GLB', use_selection=True,
    export_image_format='WEBP', export_image_quality=88,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
    export_draco_position_quantization=14, export_draco_normal_quantization=10,
    export_draco_texcoord_quantization=12,
    export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True,
    export_frame_step=1, export_optimize_animation_size=True,
    export_morph=True, export_morph_normal=False, export_skins=True, export_all_influences=False,
    export_yup=True, export_apply=False, export_copyright='DaniVex',
)
import os
print('EXPORTED', out, os.path.getsize(out))
