"""Per-vertex front visibility on the high-res sculpt; export geometry for color diffusion."""
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/a1_sculpt.blend')
obj = bpy.data.objects['Sculpt']
me = obj.data
n = len(me.vertices)
co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
nor = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', nor); nor = nor.reshape(-1, 3)
ne = len(me.edges)
edges = np.empty(ne * 2, np.int32); me.edges.foreach_get('vertices', edges); edges = edges.reshape(-1, 2)
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(obj, deps)
d = Vector((0, -1, 0))
vis = np.zeros(n, np.uint8)
for i in range(n):
    p = co[i]
    o = Vector((p[0], p[1] - 0.002, p[2]))
    hit = bvh.ray_cast(o, d, 10.0)
    vis[i] = 0 if hit[0] is not None else 1
np.savez('D:/DaniVexChibi/work/b2_geo.npz', co=co, nor=nor, edges=edges, vis=vis)
print('VIS', vis.mean(), n, ne)
