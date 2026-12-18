# Build a skinned human (MakeHuman CC0 base mesh) once: python3 build_human.py base.obj human.npz
# Output: rest verts (metres, Blender axes: +x subject-left, -y front, +z up, feet at z=0), faces, per-face part id, bone heads/tails, weights.
import bpy, sys, collections, numpy as np
from mathutils import Vector
src, out = sys.argv[-2], sys.argv[-1]
V = []; F = []; FG = []; J = collections.defaultdict(set); cur = None
KEEP = {'body': 0, 'helper-tights': 1, 'helper-hair': 2, 'helper-skirt': 3}
for l in open(src):
    if l.startswith('v '): V.append(tuple(map(float, l.split()[1:4])))
    elif l.startswith('g '): cur = l.split()[1]
    elif l.startswith('f '):
        idx = [int(t.split('/')[0]) - 1 for t in l.split()[1:]]
        if cur.startswith('joint'): J[cur].update(idx)
        elif cur in KEEP: F.append(idx); FG.append(KEEP[cur])
S = 1.70 / 16.66
def cv(p): return (p[0] * S, -p[2] * S, (p[1] + 8.18) * S)
jp = {k: Vector(cv([sum(c) / len(v) for c in zip(*[V[i] for i in v])])) for k, v in J.items()}
used = sorted({i for f in F for i in f}); remap = {o: n for n, o in enumerate(used)}
verts = np.array([cv(V[i]) for i in used], np.float32); faces = [[remap[i] for i in f] for f in F]
B = [('hips', 'pelvis', 'spine-3', None), ('spine', 'spine-3', 'spine-1', 'hips'), ('chest', 'spine-1', 'neck', 'spine'), ('neck', 'neck', 'head', 'chest'), ('head', 'head', 'head-2', 'neck')]
for s in 'lr':
    B += [('clav.' + s, s + '-clavicle', s + '-shoulder', 'chest'), ('uarm.' + s, s + '-shoulder', s + '-elbow', 'clav.' + s), ('farm.' + s, s + '-elbow', s + '-hand', 'uarm.' + s), ('hand.' + s, s + '-hand', s + '-finger-3-1', 'farm.' + s),
          ('thigh.' + s, s + '-upper-leg', s + '-knee', 'hips'), ('shin.' + s, s + '-knee', s + '-ankle', 'thigh.' + s), ('foot.' + s, s + '-ankle', s + '-foot-2', 'shin.' + s)]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
me = bpy.data.meshes.new('h'); me.from_pydata(verts.tolist(), [], faces); me.update(); ob = bpy.data.objects.new('h', me); sc.collection.objects.link(ob)
arm = bpy.data.armatures.new('a'); ao = bpy.data.objects.new('a', arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
for n, h, t, p in B:
    eb = arm.edit_bones.new(n); eb.head = jp['joint-' + h]; eb.tail = jp['joint-' + t]
    if p: eb.parent = arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
for o in sc.objects: o.select_set(False)
ob.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active = ao
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
names = [b[0] for b in B]; W = np.zeros((len(verts), len(names)), np.float32); gi = {g.index: names.index(g.name) for g in ob.vertex_groups if g.name in names}
for v in me.vertices:
    for g in v.groups:
        if g.group in gi: W[v.index, gi[g.group]] = g.weight
bad = W.sum(1) < 1e-4; print('unweighted', int(bad.sum()))
if bad.any():      # copy weights from nearest weighted vertex
    good = np.where(~bad)[0]
    for i in np.where(bad)[0]: W[i] = W[good[np.argmin(((verts[good] - verts[i]) ** 2).sum(1))]]
W /= W.sum(1, keepdims=True)
fl = np.array([len(f) for f in faces]); assert set(fl) <= {3, 4}
quads = np.array([f if len(f) == 4 else f + [f[2]] for f in faces], np.int32)
np.savez_compressed(out, verts=verts, faces=quads, part=np.array(FG, np.int8), W=W, names=np.array(names), heads=np.array([jp['joint-' + b[1]] for b in B], np.float32), tails=np.array([jp['joint-' + b[2]] for b in B], np.float32), parents=np.array([names.index(b[3]) if b[3] else -1 for b in B]))
print('ok', verts.shape, quads.shape, 'height', verts[:, 2].max())
