"""Helper: build a material that projects the concept image from the front (world X/Z)."""
import bpy, json

ALIGN = json.load(open('D:/DaniVexChibi/work/a2_align.json'))
CONCEPT = r'D:/DaniVexChibi/work/concept_dilated.png'


def projection_uv_nodes(nt, image_path=CONCEPT, img_w=None, img_h=None):
    """Returns an Image Texture node whose vector is the front projection of world position."""
    k, ox, oz = ALIGN['k'], ALIGN['ox'], ALIGN['oz']
    w = img_w or ALIGN['img_w']; h = img_h or ALIGN['img_h']
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Position'], sep.inputs[0])
    # u = (x - ox) / k / w
    mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'
    mu.inputs[1].default_value = 1 / (k * w); mu.inputs[2].default_value = -ox / (k * w)
    nt.links.new(sep.outputs['X'], mu.inputs[0])
    # v_tex = 1 - (oz - z)/k/h = 1 - oz/(k h) + z/(k h)
    mv = nt.nodes.new('ShaderNodeMath'); mv.operation = 'MULTIPLY_ADD'
    mv.inputs[1].default_value = 1 / (k * h); mv.inputs[2].default_value = 1 - oz / (k * h)
    nt.links.new(sep.outputs['Z'], mv.inputs[0])
    comb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(mu.outputs[0], comb.inputs[0]); nt.links.new(mv.outputs[0], comb.inputs[1])
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(image_path, check_existing=True)
    tex.extension = 'EXTEND'
    nt.links.new(comb.outputs[0], tex.inputs[0])
    return tex


def projection_material(name='Projection', emission=True):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tex = projection_uv_nodes(nt)
    if emission:
        em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(tex.outputs[0], em.inputs[0])
        nt.links.new(em.outputs[0], out.inputs[0])
    else:
        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(tex.outputs[0], bsdf.inputs[0])
        nt.links.new(bsdf.outputs[0], out.inputs[0])
    return mat
