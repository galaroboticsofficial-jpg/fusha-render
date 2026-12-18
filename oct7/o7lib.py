# Shared Blender (Cycles) helpers for the "October 7" cold open. Axes: +z up. People: +x = subject's left, -y = front.
import bpy, bmesh, math, os, random, numpy as np
from mathutils import Vector, Matrix
rad = math.radians
def lerp(a, b, u): return a + (b - a) * u
def clamp(x, lo=0.0, hi=1.0): return max(lo, min(hi, x))
def eio(u): u = clamp(u); return u * u * (3 - 2 * u)
def sock(coll, ident): return [s for s in coll if s.identifier == ident][0]

def setup(rx, ry, spp, expo=0.0, look='AgX - Medium High Contrast', mblur=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = spp; sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
    sc.render.threads_mode = 'AUTO'; sc.render.resolution_x = rx; sc.render.resolution_y = ry; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'; sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 16; sc.cycles.volume_bounces = 1
    sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False; sc.cycles.volume_step_rate = 2.0
    sc.render.use_motion_blur = mblur; sc.render.motion_blur_shutter = 0.35; sc.render.fps = 30
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look
    except Exception as ex: print('view', ex)
    sc.view_settings.exposure = expo
    return sc

def sky(sc, path, rot_deg, strength=1.0, tint=(1, 1, 1), light=1.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(path); mp = n.new('ShaderNodeMapping'); tc = n.new('ShaderNodeTexCoord')
    l.new(tc.outputs['Generated'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], env.inputs['Vector']); mp.inputs['Rotation'].default_value = (0, 0, rad(rot_deg))
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; sock(mx.inputs, 'Factor_Float').default_value = 1.0
    l.new(env.outputs['Color'], sock(mx.inputs, 'A_Color')); sock(mx.inputs, 'B_Color').default_value = (*tint, 1)
    bg = n['Background']; l.new(sock(mx.outputs, 'Result_Color'), bg.inputs['Color']); bg.inputs['Strength'].default_value = strength
    if light != 1.0:   # the camera sees the real sky; as a light source it is replaced by soft controllable lamps (silhouette control)
        cv = w.cycles_visibility; cv.diffuse = False; cv.glossy = False; cv.transmission = False; cv.scatter = False
        bpy.ops.object.light_add(type='SUN'); z = bpy.context.object; z.name = 'amb_zenith'; z.data.angle = rad(170); z.data.energy = 1.2 * strength * light; z.data.color = (0.62, 0.72, 1.0)
    return bg, mp

def mat_basic(name, col, rough=0.6, metal=0.0, emit=None, estr=0.0, alpha=1.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit is not None: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if trans > 0: b.inputs['Transmission Weight'].default_value = trans
    return m

def mat_emit(name, col, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength; l.new(e.outputs[0], o.inputs['Surface'])
    return m, e

def mat_fabric(name, col, translucency=0.45):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    o = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); t = n.new('ShaderNodeBsdfTranslucent'); mx = n.new('ShaderNodeMixShader')
    d.inputs['Color'].default_value = (*col, 1); t.inputs['Color'].default_value = (*col, 1); mx.inputs[0].default_value = translucency
    l.new(d.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs['Surface']); return m

def mat_volume(name, density, col=(1, 1, 1), aniso=0.0, emit=None, estr=0.0, noise_scale=None, noise_contrast=2.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    o = n.new('ShaderNodeOutputMaterial'); v = n.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = (*col, 1); v.inputs['Density'].default_value = density; v.inputs['Anisotropy'].default_value = aniso
    if emit is not None: v.inputs['Emission Color'].default_value = (*emit, 1); v.inputs['Emission Strength'].default_value = estr
    if noise_scale:
        tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = noise_scale; nz.inputs['Detail'].default_value = 5; nz.inputs['Roughness'].default_value = 0.6
        l.new(tc.outputs['Object'], nz.inputs['Vector']); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.5 - 0.5 / noise_contrast; mr.inputs['From Max'].default_value = 0.5 + 0.5 / noise_contrast
        mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = density; l.new(nz.outputs[0], mr.inputs['Value']); l.new(mr.outputs[0], v.inputs['Density'])
    l.new(v.outputs[0], o.inputs['Volume']); return m, v

def box(name, size, loc, mat=None, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name; o.scale = size; o.location = loc; o.rotation_euler = rot
    if bevel > 0:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 3
        for p in o.data.polygons: p.use_smooth = True
    if mat: o.data.materials.append(mat)
    return o

def cyl(name, r, h, loc, mat=None, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h); o = bpy.context.object; o.name = name; o.location = loc; o.rotation_euler = rot
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    if mat: o.data.materials.append(mat)
    return o

def parent(children, name='grp'):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for c in children:
        if c.parent is None: c.parent = e
    return e

def haze(size, loc, density=0.006, col=(1.0, 0.92, 0.82), aniso=0.78, noise_scale=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = 'haze'; o.scale = size; o.location = loc
    m, v = mat_volume('haze', density, col, aniso, noise_scale=noise_scale); o.data.materials.append(m); o.visible_shadow = False; return o, v

# ------------------------------------------------------------------ ground
def ground(ad, tex='dry_ground_01', size=900, scale=0.22, hfun=None, tint=(1, 1, 1), n=220, center=(0, 0)):
    bm = bmesh.new(); vs = []
    for j in range(n + 1):
        for i in range(n + 1):
            u = (i / n - 0.5); v = (j / n - 0.5); x = center[0] + size * math.copysign(abs(u * 2) ** 1.6, u) / 2; y = center[1] + size * math.copysign(abs(v * 2) ** 1.6, v) / 2
            vs.append(bm.verts.new((x, y, hfun(x, y) if hfun else 0.0)))
    for j in range(n):
        for i in range(n):
            k = j * (n + 1) + i; bm.faces.new((vs[k], vs[k + 1], vs[k + n + 2], vs[k + n + 1]))
    me = bpy.data.meshes.new('ground'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('ground', me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    m = bpy.data.materials.new('ground'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord')
    def gt(suffix, cs, sc_):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc_, sc_, sc_); L.new(tc.outputs['Object'], mp.inputs['Vector'])
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(ad, 'tex', f'{tex}_{suffix}.jpg')); t.image.colorspace_settings.name = cs; L.new(mp.outputs[0], t.inputs['Vector']); return t
    d = gt('diff', 'sRGB', scale); d2 = gt('diff', 'sRGB', scale * 0.13); nr = gt('nor', 'Non-Color', scale); rg = gt('rough', 'Non-Color', scale)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; sock(mx.inputs, 'Factor_Float').default_value = 0.6; L.new(d.outputs[0], sock(mx.inputs, 'A_Color')); L.new(d2.outputs[0], sock(mx.inputs, 'B_Color'))
    hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = 1.5; hs.inputs['Saturation'].default_value = 0.5; L.new(sock(mx.outputs, 'Result_Color'), hs.inputs['Color'])
    tn = N.new('ShaderNodeMix'); tn.data_type = 'RGBA'; tn.blend_type = 'MULTIPLY'; sock(tn.inputs, 'Factor_Float').default_value = 1.0; L.new(hs.outputs[0], sock(tn.inputs, 'A_Color')); sock(tn.inputs, 'B_Color').default_value = (*tint, 1)
    L.new(sock(tn.outputs, 'Result_Color'), bs.inputs['Base Color']); L.new(rg.outputs[0], bs.inputs['Roughness'])
    nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.4; L.new(nr.outputs[0], nm.inputs['Color']); L.new(nm.outputs[0], bs.inputs['Normal'])
    me.materials.append(m); return o

# ------------------------------------------------------------------ vegetation
def load_gltf(ad, name):
    sc = bpy.context.scene; before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ad, name, name + '.gltf')); new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']; others = [o.name for o in new if o.type != 'MESH']
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1: bpy.ops.object.join()
    src = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for nme in others:
        ob = bpy.data.objects.get(nme)
        if ob is not None: bpy.data.objects.remove(ob)
    bb = [src.matrix_world @ Vector(c) for c in src.bound_box]; zmin = min(v.z for v in bb); h = max(v.z for v in bb) - zmin
    cx = sum(v.x for v in bb) / 8; cy = sum(v.y for v in bb) / 8
    src.data.transform(Matrix.Translation((-cx, -cy, -zmin))); src.matrix_world = Matrix.Identity(4); src.location = (0, 0, -500); src.hide_render = True
    return src, h
def inst(src, h0, x, y, h, z=0.0, rz=None, rnd=random):
    o = bpy.data.objects.new(src.name + '_i', src.data); bpy.context.scene.collection.objects.link(o); s = h / h0
    o.scale = (s * rnd.uniform(0.9, 1.1), s * rnd.uniform(0.9, 1.1), s); o.rotation_euler = (0, 0, rnd.uniform(0, 6.283) if rz is None else rz); o.location = (x, y, z - 0.03 * h); return o

# ------------------------------------------------------------------ people
class Human:
    def __init__(self, npz):
        d = np.load(npz); self.v = d['verts'].astype(np.float64); self.f = d['faces']; self.part = d['part']; self.W = d['W'].astype(np.float64); self.names = [str(x) for x in d['names']]
        self.h = d['heads'].astype(np.float64); self.t = d['tails'].astype(np.float64); self.par = d['parents']; self.ix = {n: i for i, n in enumerate(self.names)}
        fc = self.v[self.f].mean(1); self.fc = fc
        # clothes / hair helpers take their skin weights from the nearest body vertex (bone-heat is unreliable on separate shells)
        bodyv = np.unique(self.f[self.part == 0]); other = np.setdiff1d(np.unique(self.f[self.part != 0]), bodyv)
        for k in range(0, len(other), 500):
            o = other[k:k + 500]; d2 = ((self.v[o][:, None, :] - self.v[bodyv][None, :, :]) ** 2).sum(2); self.W[o] = self.W[bodyv[d2.argmin(1)]]
        # vertex normals (for pushing clothes outwards)
        tri = self.v[self.f[:, :3]]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); vn = np.zeros_like(self.v)
        for k in range(4): np.add.at(vn, self.f[:, k], fn)
        self.vn = vn / (np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12)
        self.mats = None; self._bodyv = np.unique(self.f[self.part == 0])
    def materials(self):
        if self.mats: return self.mats
        def cloth(name, ramp):
            m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; oi = n.new('ShaderNodeObjectInfo'); cr = n.new('ShaderNodeValToRGB')
            cr.color_ramp.interpolation = 'CONSTANT'; els = cr.color_ramp.elements
            while len(els) > 1: els.remove(els[-1])
            els[0].position = 0; els[0].color = (*ramp[0], 1)
            for i, c in enumerate(ramp[1:], 1): e = els.new(i / len(ramp)); e.color = (*c, 1)
            l.new(oi.outputs['Random'], cr.inputs['Fac']); l.new(cr.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.85; return m
        skin = mat_basic('skin', (0.42, 0.26, 0.19), 0.55); hair = mat_basic('hair', (0.02, 0.015, 0.012), 0.5)
        top = cloth('top', [(0.8, 0.8, 0.78), (0.05, 0.05, 0.06), (0.55, 0.1, 0.08), (0.1, 0.25, 0.5), (0.75, 0.6, 0.2), (0.9, 0.9, 0.9), (0.15, 0.4, 0.3), (0.5, 0.2, 0.5)])
        bot = cloth('bot', [(0.05, 0.06, 0.09), (0.12, 0.16, 0.28), (0.25, 0.22, 0.18), (0.03, 0.03, 0.03), (0.5, 0.45, 0.35), (0.08, 0.1, 0.16)])
        self.mats = [skin, top, bot, hair]; return self.mats
    def pose_verts(self, dirs, outfit=0, loose=0.012):
        """dirs: {bone: target direction (subject space)}; bones not listed follow their parent. Returns posed verts (feet NOT re-grounded)."""
        nb = len(self.names); D = [None] * nb; ph = [None] * nb
        for i in range(nb):
            p = self.par[i]; r = Vector(self.t[i] - self.h[i]).normalized(); n = self.names[i]
            if n in dirs: D[i] = np.array(r.rotation_difference(Vector(dirs[n]).normalized()).to_matrix())
            else: D[i] = D[p] if p >= 0 else np.eye(3)
            ph[i] = self.h[i].copy() if p < 0 else ph[p] + D[p] @ (self.h[i] - self.h[p])
        v0 = self.v + self.vn * (loose * self._cloth_vmask())[:, None]
        out = np.zeros_like(v0)
        for i in range(nb):
            w = self.W[:, i]
            if w.max() <= 0: continue
            out += w[:, None] * (ph[i] + (v0 - self.h[i]) @ D[i].T)
        return out
    def _cloth_vmask(self):
        if not hasattr(self, '_cm'):
            m = np.zeros(len(self.v)); m[np.unique(self.f[self.part == 1])] = 1.0; m[np.unique(self.f[self.part == 0])] = 0.0; self._cm = m
        return self._cm
    def face_sel(self, outfit):
        """outfit: 0 tee+shorts, 1 tee+long pants, 2 tank+shorts, 3 long sleeves+pants (attackers), 4 dress-ish (skirt)."""
        z = self.fc[:, 2]; x = np.abs(self.fc[:, 0]); P = self.part; keep = (P == 0) | (P == 2); mat = np.zeros(len(P), np.int32); mat[P == 2] = 3
        torso = (P == 1) & (z > 0.98) & (z < 1.47) & (x < (0.24 if outfit == 2 else 0.36)); sleeves = (P == 1) & (z > 0.9) & (x >= 0.36) & (outfit == 3)
        legs_lo = {0: 0.62, 1: 0.1, 2: 0.66, 3: 0.08, 4: 0.9}[outfit]; pants = (P == 1) & (z <= 1.0) & (z > legs_lo)
        keep |= torso | sleeves | pants; mat[torso | sleeves] = 1; mat[pants] = 2
        if outfit == 4: sk = (P == 3); keep |= sk; mat[sk] = 1
        return keep, mat
    def mesh(self, name, dirs, outfit=0, ground=True, bald=False):
        v = self.pose_verts(dirs, outfit); keep, mat = self.face_sel(outfit)
        if bald: keep &= self.part != 2
        if ground: v[:, 2] -= v[np.unique(self.f[self.part == 0])][:, 2].min()
        me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], self.f[keep].tolist()); me.update()
        for m in self.materials(): me.materials.append(m)
        me.polygons.foreach_set('material_index', mat[keep].tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); return me

def blend_pose(a, b, u):
    out = {}
    for k in a:
        va = Vector(a[k]).normalized(); vb = Vector(b.get(k, a[k])).normalized(); v = va.lerp(vb, u); out[k] = tuple(v if v.length > 1e-4 else va)
    return out

def pose_dance(rng):
    d = {}; tw = rng.uniform(-0.25, 0.25); d['hips'] = (rng.uniform(-0.08, 0.08), rng.uniform(-0.08, 0.05), 1); d['spine'] = (tw * 0.3, rng.uniform(-0.2, 0.08), 1); d['chest'] = (tw * 0.5, rng.uniform(-0.25, 0.1), 1)
    d['head'] = (rng.uniform(-0.2, 0.2), rng.uniform(-0.35, 0.3), 1)
    for s, sg in (('l', 1), ('r', -1)):
        k = rng.random()
        if k < 0.5:   # arm raised
            d['uarm.' + s] = (sg * rng.uniform(0.15, 0.8), rng.uniform(-0.35, 0.1), rng.uniform(0.5, 1.0)); d['farm.' + s] = (sg * rng.uniform(-0.25, 0.5), rng.uniform(-0.4, 0.1), 1.0)
        elif k < 0.8:  # bent at chest
            d['uarm.' + s] = (sg * 0.45, rng.uniform(-0.2, 0.2), -0.85); d['farm.' + s] = (sg * rng.uniform(-0.5, 0.2), -0.75, rng.uniform(0.1, 0.9))
        else:          # loose
            d['uarm.' + s] = (sg * 0.3, rng.uniform(-0.3, 0.3), -1); d['farm.' + s] = (sg * 0.25, rng.uniform(-0.5, 0.0), -0.9)
        f = rng.uniform(-0.12, 0.3); d['thigh.' + s] = (sg * rng.uniform(0.02, 0.22), -f, -1); d['shin.' + s] = (sg * 0.03, rng.uniform(0.0, 0.35) + f * 0.5, -1); d['foot.' + s] = (sg * 0.15, -1, -0.15)
    return d
def pose_run(rng, lead='l'):
    o = 'r' if lead == 'l' else 'l'; sg = 1 if lead == 'l' else -1; a = rng.uniform(0.8, 1.15); d = {}
    d['hips'] = (0, -0.18, 1); d['spine'] = (0, -0.28, 1); d['chest'] = (-sg * 0.08, -0.33, 1); d['head'] = (rng.uniform(-0.25, 0.25), rng.uniform(-0.25, 0.1), 1)
    d['thigh.' + lead] = (sg * 0.05, -0.8 * a, -0.62); d['shin.' + lead] = (0, 0.25, -1); d['foot.' + lead] = (0, -1, -0.1)
    d['thigh.' + o] = (-sg * 0.05, 0.42 * a, -0.9); d['shin.' + o] = (0, 1.0, -0.35 / a); d['foot.' + o] = (0, 0.2, -1)
    d['uarm.' + lead] = (sg * 0.2, 0.6, -0.8); d['farm.' + lead] = (sg * 0.05, -0.45, -0.75)
    d['uarm.' + o] = (-sg * 0.2, -0.55, -0.8); d['farm.' + o] = (-sg * -0.1, -0.85, 0.55)
    return d
def pose_stand(rng):
    d = {'hips': (0, 0, 1), 'spine': (0, -0.03, 1), 'head': (rng.uniform(-0.2, 0.2), rng.uniform(-0.1, 0.3), 1)}
    for s, sg in (('l', 1), ('r', -1)): d['uarm.' + s] = (sg * 0.16, 0.02, -1); d['farm.' + s] = (sg * 0.12, -0.2, -1); d['thigh.' + s] = (sg * 0.08, 0, -1); d['shin.' + s] = (sg * 0.03, 0.03, -1)
    return d
def pose_point_up(rng, side='r'):
    d = pose_stand(rng); sg = 1 if side == 'l' else -1; d['uarm.' + side] = (sg * 0.3, -0.5, 0.8); d['farm.' + side] = (sg * 0.2, -0.5, 0.85); d['head'] = (0, 0.45, 1); d['chest'] = (0, 0.12, 1); return d
def pose_rifle(rng, crouch=0.0):
    d = {'hips': (0, -0.05, 1), 'spine': (0, -0.12, 1), 'chest': (0.15, -0.2, 1), 'head': (0.05, -0.2, 1)}
    d['uarm.r'] = (-0.25, -0.55, -0.75); d['farm.r'] = (0.55, -0.8, 0.15); d['uarm.l'] = (0.2, -0.9, -0.35); d['farm.l'] = (-0.35, -0.9, 0.1)
    for s, sg in (('l', 1), ('r', -1)): d['thigh.' + s] = (sg * 0.2, -0.25 - crouch, -1); d['shin.' + s] = (sg * 0.02, 0.3 + crouch, -1); d['foot.' + s] = (sg * 0.2, -1, -0.1)
    return d
def pose_sit(rng):
    d = {'hips': (0, 0.12, 1), 'spine': (0, 0.05, 1), 'chest': (0, -0.05, 1), 'head': (0, -0.1, 1)}
    for s, sg in (('l', 1), ('r', -1)): d['thigh.' + s] = (sg * 0.18, -1, 0.12); d['shin.' + s] = (sg * 0.02, -0.25, -1); d['foot.' + s] = (0, -1, -0.2); d['uarm.' + s] = (sg * 0.25, -0.25, 0.9); d['farm.' + s] = (sg * -0.05, 0.05, 1)
    return d

def update_mesh(H, me, dirs, outfit=0, ground=True, dz=0.0):
    v = H.pose_verts(dirs, outfit)
    if ground: v[:, 2] -= v[H._bodyv][:, 2].min()
    v[:, 2] += dz; me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.update()

def place(me, loc, yaw=0.0, scale=1.0, name='p'):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, yaw); o.scale = (scale,) * 3; return o

def rifle(mat=None):
    mat = mat or mat_basic('gun', (0.02, 0.02, 0.02), 0.5)
    a = box('gun', (0.05, 0.72, 0.07), (0, 0, 0), mat); b = box('gunmag', (0.04, 0.08, 0.2), (0, -0.05, -0.12), mat, rot=(rad(-15), 0, 0)); c = box('gunstock', (0.045, 0.26, 0.11), (0, 0.42, -0.03), mat)
    b.parent = a; c.parent = a; return a

# ------------------------------------------------------------------ pickup truck (generic white double-cab)
def pickup(name='truck', lights=True, dusty=0.35):
    white = mat_basic(name + '_paint', (0.72 - dusty * 0.2, 0.71 - dusty * 0.22, 0.68 - dusty * 0.28), 0.38 + dusty * 0.4); dark = mat_basic(name + '_dark', (0.015, 0.015, 0.016), 0.55)
    glass = mat_basic(name + '_glass', (0.02, 0.025, 0.03), 0.08); tyre = mat_basic(name + '_tyre', (0.02, 0.02, 0.02), 0.9); rim = mat_basic(name + '_rim', (0.5, 0.5, 0.5), 0.35, 0.9)
    parts = []
    # x = right, y = forward (front at -y, like people), length 5.3
    bm = bmesh.new()
    def loft(secs):       # secs: list of (y, halfwidth_bottom, halfwidth_top, z0, z1)
        rings = []
        for (y, wb, wt, z0, z1) in secs: rings.append([bm.verts.new((-wb, y, z0)), bm.verts.new((wb, y, z0)), bm.verts.new((wt, y, z1)), bm.verts.new((-wt, y, z1))])
        for a, b in zip(rings, rings[1:]):
            for k in range(4): bm.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    loft([(-2.65, 0.80, 0.78, 0.50, 0.92), (-2.45, 0.90, 0.88, 0.42, 1.02), (-1.25, 0.90, 0.88, 0.40, 1.10), (0.95, 0.90, 0.89, 0.40, 1.08), (2.60, 0.90, 0.89, 0.42, 1.08), (2.68, 0.88, 0.87, 0.48, 1.06)])
    me = bpy.data.meshes.new(name + '_body'); bm.to_mesh(me); bm.free(); body = bpy.data.objects.new(name + '_body', me); bpy.context.scene.collection.objects.link(body); me.materials.append(white)
    md = body.modifiers.new('bv', 'BEVEL'); md.width = 0.06; md.segments = 4
    for p in me.polygons: p.use_smooth = True
    parts.append(body)
    bm = bmesh.new()
    def loft2(secs, bmm):
        rings = []
        for (y, w, z) in secs: rings.append((bmm.verts.new((-w, y, z)), bmm.verts.new((w, y, z))))
        return rings
    # cabin (greenhouse) as a lofted profile: windshield rake, roof, rear glass
    prof = [(-1.25, 0.86, 1.08), (-0.55, 0.74, 1.78), (0.85, 0.74, 1.80), (1.00, 0.84, 1.08)]
    r = loft2(prof, bm)
    for a, b in zip(r, r[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    bm.faces.new([x[0] for x in r][::-1]); bm.faces.new([x[1] for x in r]); bm.faces.new((r[0][0], r[-1][0], r[-1][1], r[0][1]))
    me = bpy.data.meshes.new(name + '_cab'); bm.to_mesh(me); bm.free(); bmesh.ops  # noqa
    cab = bpy.data.objects.new(name + '_cab', me); bpy.context.scene.collection.objects.link(cab); me.materials.append(white); me.materials.append(glass)
    for p in me.polygons:
        nrm = p.normal
        if abs(nrm.z) < 0.75: p.material_index = 1     # all upright faces read as glass; pillars added below
        p.use_smooth = False
    md = cab.modifiers.new('bv', 'BEVEL'); md.width = 0.05; md.segments = 3; parts.append(cab)
    for sx in (-1, 1):
        parts.append(box(name + '_pA', (0.07, 0.09, 1.0), (sx * 0.80, -0.92, 1.42), white, rot=(rad(-45), 0, rad(-sx * 7)), bevel=0.02))
        parts.append(box(name + '_pB', (0.06, 0.12, 0.74), (sx * 0.80, 0.12, 1.44), white, rot=(0, rad(sx * 8), 0), bevel=0.02))
        parts.append(box(name + '_pC', (0.07, 0.16, 0.76), (sx * 0.80, 0.92, 1.43), white, rot=(rad(10), rad(sx * 8), 0), bevel=0.02))
        parts.append(box(name + '_mirror', (0.2, 0.08, 0.14), (sx * 1.02, -0.95, 1.2), dark, bevel=0.02))
        parts.append(box(name + '_bedwall', (0.07, 1.62, 0.42), (sx * 0.86, 1.83, 1.28), white, bevel=0.02))
        for wy in (-1.62, 1.55):
            w = cyl(name + '_wheel', 0.385, 0.27, (sx * 0.83, wy, 0.385), tyre, rot=(0, rad(90), 0), verts=32); parts.append(w)
            parts.append(cyl(name + '_rim', 0.23, 0.28, (sx * 0.835, wy, 0.385), rim, rot=(0, rad(90), 0), verts=16))
            parts.append(cyl(name + '_arch', 0.48, 0.3, (sx * 0.80, wy, 0.45), dark, rot=(0, rad(90), 0), verts=24))
        if lights:
            m, e = mat_emit(name + '_hl', (1.0, 0.93, 0.8), 400.0); parts.append(box(name + '_head', (0.34, 0.05, 0.13), (sx * 0.62, -2.635, 0.86), m, bevel=0.02))
            bpy.ops.object.light_add(type='SPOT', location=(sx * 0.62, -2.75, 0.86)); L = bpy.context.object; L.data.energy = 9000; L.data.spot_size = rad(70); L.data.spot_blend = 0.5; L.data.color = (1.0, 0.93, 0.82); L.rotation_euler = (rad(86), 0, 0); L.data.shadow_soft_size = 0.08; parts.append(L)
        parts.append(box(name + '_tail', (0.1, 0.04, 0.3), (sx * 0.8, 2.69, 0.92), mat_basic(name + '_tl', (0.3, 0.01, 0.01), 0.3), bevel=0.01))
    parts.append(box(name + '_tailgate', (1.72, 0.07, 0.42), (0, 2.62, 1.28), white, bevel=0.02)); parts.append(box(name + '_bedfront', (1.72, 0.07, 0.42), (0, 1.03, 1.28), white, bevel=0.02))
    parts.append(box(name + '_grille', (1.05, 0.05, 0.22), (0, -2.66, 0.82), dark, bevel=0.02)); parts.append(box(name + '_bumper', (1.74, 0.16, 0.2), (0, -2.66, 0.52), dark, bevel=0.04)); parts.append(box(name + '_rbumper', (1.74, 0.14, 0.16), (0, 2.7, 0.5), dark, bevel=0.03))
    parts.append(box(name + '_under', (1.5, 4.6, 0.22), (0, 0, 0.36), dark)); parts.append(box(name + '_rollbar', (1.7, 0.07, 0.07), (0, 1.12, 1.74), dark, bevel=0.02))
    for sx in (-1, 1): parts.append(box(name + '_rollpost', (0.07, 0.07, 0.3), (sx * 0.82, 1.12, 1.62), dark, bevel=0.02))
    return parent(parts, name)

# ------------------------------------------------------------------ powered paraglider
def paraglider(H, rng, col=(0.55, 0.06, 0.05), col2=(0.85, 0.85, 0.82), name='pg', passenger=False):
    parts = []; span_half = rad(58); R = 5.6; chord = 2.7; ncell = 34; nch = 8; bm = bmesh.new(); grid = []
    for i in range(ncell + 1):
        a = lerp(-span_half, span_half, i / ncell); taper = 1 - 0.55 * abs(i / ncell * 2 - 1) ** 2.6; row = []
        for j in range(nch + 1):
            u = j / nch; y = (u - 0.3) * chord * taper; camber = 0.22 * math.sin(math.pi * u ** 0.8) * taper; puff = 0.045 * abs(math.sin(math.pi * i)) if False else 0.0
            rr = R + camber + 0.05 * (math.cos(math.pi * 2 * (i % 2) / 2)); row.append(bm.verts.new((rr * math.sin(a), y, rr * math.cos(a) - R + 7.2)))
        grid.append(row)
    for i in range(ncell):
        for j in range(nch): f = bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1])); f.material_index = 0 if (i // 4) % 3 else 1
    me = bpy.data.meshes.new(name + '_wing'); bm.to_mesh(me); bm.free(); wing = bpy.data.objects.new(name + '_wing', me); bpy.context.scene.collection.objects.link(wing)
    me.materials.append(mat_fabric(name + '_f1', col, 0.5)); me.materials.append(mat_fabric(name + '_f2', col2, 0.55))
    for p in me.polygons: p.use_smooth = True
    md = wing.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.16; md.offset = -1; parts.append(wing)
    # lines
    cu = bpy.data.curves.new(name + '_lines', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.006; cu.bevel_resolution = 1
    for i in range(1, ncell, 3):
        a = lerp(-span_half, span_half, i / ncell)
        for u in (0.05, 0.45, 0.85):
            taper = 1 - 0.55 * abs(i / ncell * 2 - 1) ** 2.6; top = Vector((R * math.sin(a), (u - 0.3) * chord * taper, R * math.cos(a) - R + 7.2)); sx = 1 if a > 0 else -1
            sp = cu.splines.new('POLY'); sp.points.add(1); sp.points[0].co = (*top, 1); sp.points[1].co = (sx * 0.3, 0.05, 1.35, 1)
    lo = bpy.data.objects.new(name + '_lines', cu); bpy.context.scene.collection.objects.link(lo); cu.materials.append(mat_basic(name + '_line', (0.03, 0.03, 0.03), 0.6)); parts.append(lo)
    # pilot(s) + motor cage
    dark = mat_basic(name + '_frame', (0.02, 0.02, 0.02), 0.5, 0.6)
    pm = H.mesh(name + '_pilot', pose_sit(rng), outfit=3, ground=False); p = place(pm, (0, 0, -0.45), 0.0); parts.append(p)
    if passenger:
        pm2 = H.mesh(name + '_pilot2', pose_sit(rng), outfit=3, ground=False); parts.append(place(pm2, (0, -0.55, -0.6), 0.0))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.68, minor_radius=0.018, major_segments=48, minor_segments=8, location=(0, 0.42, 0.75), rotation=(rad(90), 0, 0)); cage = bpy.context.object; cage.data.materials.append(dark); parts.append(cage)
    for k in range(6):
        a = k * math.pi / 3; parts.append(cyl(name + '_spoke', 0.008, 0.68, (0.34 * math.cos(a), 0.42, 0.75 + 0.34 * math.sin(a)), dark, rot=(0, math.pi / 2 - a, 0), verts=6))
    disc = cyl(name + '_prop', 0.62, 0.01, (0, 0.46, 0.75), mat_basic(name + '_propm', (0.05, 0.05, 0.05), 0.4, alpha=0.18), rot=(rad(90), 0, 0), verts=32); parts.append(disc)
    parts.append(box(name + '_engine', (0.3, 0.22, 0.34), (0, 0.33, 0.72), dark, bevel=0.03)); parts.append(box(name + '_seat', (0.42, 0.5, 0.06), (0, -0.1, 0.42), dark, bevel=0.02))
    return parent(parts, name)

_SMK = {}
def smoke_surface(lit=(1.0, 0.70, 0.58), shade=(0.30, 0.36, 0.50), z_lit=(900.0, 2600.0), strength=1.25, key='trail', nscale=0.012, soft=1.6):
    """Fast camera-only smoke: soft-edged, noisy, sun-lit above z_lit (the sun reaches high altitude first at dawn), blue-grey in the earth's shadow below."""
    if key in _SMK: return _SMK[key]
    m = bpy.data.materials.new('smoke_' + key); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); t = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); geo = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'], sep.inputs[0])
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = z_lit[0]; mr.inputs['From Max'].default_value = z_lit[1]; l.new(sep.outputs['Z'], mr.inputs['Value'])
    cm = n.new('ShaderNodeMix'); cm.data_type = 'RGBA'; l.new(mr.outputs[0], sock(cm.inputs, 'Factor_Float')); sock(cm.inputs, 'A_Color').default_value = (*shade, 1); sock(cm.inputs, 'B_Color').default_value = (*lit, 1)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = nscale; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = 0.62; l.new(geo.outputs['Position'], nz.inputs['Vector'])
    cb = n.new('ShaderNodeMix'); cb.data_type = 'RGBA'; cb.blend_type = 'MULTIPLY'; sock(cb.inputs, 'Factor_Float').default_value = 0.75; l.new(sock(cm.outputs, 'Result_Color'), sock(cb.inputs, 'A_Color')); l.new(nz.outputs[0], sock(cb.inputs, 'B_Color'))
    l.new(sock(cb.outputs, 'Result_Color'), e.inputs['Color']); e.inputs['Strength'].default_value = strength * 2.0
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5; inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0; l.new(lw.outputs['Facing'], inv.inputs[1])
    pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = soft; l.new(inv.outputs[0], pw.inputs[0])
    nm = n.new('ShaderNodeMapRange'); nm.inputs['From Min'].default_value = 0.32; nm.inputs['From Max'].default_value = 0.62; l.new(nz.outputs[0], nm.inputs['Value'])
    al = n.new('ShaderNodeMath'); al.operation = 'MULTIPLY'; l.new(pw.outputs[0], al.inputs[0]); l.new(nm.outputs[0], al.inputs[1])
    l.new(al.outputs[0], mx.inputs[0]); l.new(t.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs['Surface']); _SMK[key] = m; return m

# ------------------------------------------------------------------ rockets: smoke trail along a ballistic arc
def rocket_trail(name, p0, p1, apex, progress=1.0, r0=1.2, r1=4.0, seed=0, density=0.35, glow=True, segs=64, sun_tint=(1.0, 0.86, 0.72), mat=None):
    """Tube mesh with a noisy smoke volume following a quadratic arc p0 -> apex -> p1, drawn up to `progress` (0..1)."""
    rng = random.Random(seed); P0, P1, A = Vector(p0), Vector(p1), Vector(apex); bm = bmesh.new(); rings = []; n = max(6, int(segs * progress)); tip = None
    for i in range(n + 1):
        u = progress * i / n; c = (1 - u) ** 2 * P0 + 2 * u * (1 - u) * A + u * u * P1; tg = (2 * (1 - u) * (A - P0) + 2 * u * (P1 - A)).normalized()
        age = progress - u; r = lerp(r0 * 0.3, r1, clamp(age / 0.6) ** 0.7) * (0.85 + 0.3 * rng.random())
        ph = seed * 1.7; kink = clamp(age * 2.2); c = c + Vector((math.sin(u * 23 + ph) + 0.6 * math.sin(u * 61 + ph * 2), math.cos(u * 17 + ph) * 0.7, 0.35 * math.sin(u * 37 + ph))) * r1 * 1.6 * kink + Vector((1, 0.3, 0)) * 260 * age * age * (0.4 + (seed % 5) * 0.2)
        side = tg.cross(Vector((0, 0, 1))); side = side.normalized() if side.length > 1e-4 else Vector((1, 0, 0)); up = side.cross(tg)
        rings.append([bm.verts.new(c + (side * math.cos(a) + up * math.sin(a)) * r) for a in [k * math.pi / 6 for k in range(12)]]); tip = (c, tg)
    for a, b in zip(rings, rings[1:]):
        for k in range(12): bm.faces.new((a[k], a[(k + 1) % 12], b[(k + 1) % 12], b[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    for p_ in me.polygons: p_.use_smooth = True
    me.materials.append(mat or smoke_surface()); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; o.visible_volume_scatter = False
    out = [o]
    if glow and progress < 0.999:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r0 * 0.9, location=tip[0] + tip[1] * r0, segments=12, ring_count=8); g = bpy.context.object; mm, e = mat_emit(name + '_fl', (1.0, 0.62, 0.25), 600.0); g.data.materials.append(mm); g.visible_shadow = False; g.visible_diffuse = False; g.visible_volume_scatter = False; g.visible_transmission = False; out.append(g)
    return out

def puff(name, loc, r, seed=0, lit=(1.0, 0.84, 0.74)):
    """Interception burst: a lumpy soft smoke ball (camera-only surface smoke)."""
    rng = random.Random(seed); out = []; tex = bpy.data.textures.new(name + '_t', 'CLOUDS'); tex.noise_scale = r * 0.55; tex.noise_depth = 3
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r * rng.uniform(0.5, 0.9), location=Vector(loc) + Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.6, 0.6))) * r * 0.55); o = bpy.context.object
        md = o.modifiers.new('d', 'DISPLACE'); md.texture = tex; md.strength = r * 0.6; md.texture_coords = 'GLOBAL'
        for p_ in o.data.polygons: p_.use_smooth = True
        o.data.materials.append(smoke_surface(lit=lit, z_lit=(-2.0, -1.0), key='puff%d' % int(r), nscale=2.2 / r, soft=1.2)); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; o.visible_volume_scatter = False; out.append(o)
    return out

def dust_cloud(name, loc, size, rot_z=0.0, density=0.05, col=(0.95, 0.80, 0.62), nscale=3.0):
    """Soft dust volume: noisy density that fades to nothing towards the ellipsoid surface (no visible boundary)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=loc); o = bpy.context.object; o.name = name; o.scale = size; o.rotation_euler = (0, 0, rot_z)
    m = bpy.data.materials.new(name + '_v'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); v = n.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = (*col, 1); v.inputs['Anisotropy'].default_value = 0.5
    tc = n.new('ShaderNodeTexCoord'); ln = n.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; l.new(tc.outputs['Object'], ln.inputs[0])
    fall = n.new('ShaderNodeMapRange'); fall.interpolation_type = 'SMOOTHSTEP'; fall.inputs['From Min'].default_value = 0.25; fall.inputs['From Max'].default_value = 0.95; fall.inputs['To Min'].default_value = 1.0; fall.inputs['To Max'].default_value = 0.0; l.new(ln.outputs['Value'], fall.inputs['Value'])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = nscale; nz.inputs['Detail'].default_value = 5; nz.inputs['Roughness'].default_value = 0.6; l.new(tc.outputs['Object'], nz.inputs['Vector'])
    nr = n.new('ShaderNodeMapRange'); nr.inputs['From Min'].default_value = 0.3; nr.inputs['From Max'].default_value = 0.75; nr.inputs['To Min'].default_value = 0.0; nr.inputs['To Max'].default_value = density; l.new(nz.outputs[0], nr.inputs['Value'])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(nr.outputs[0], mu.inputs[0]); l.new(fall.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], v.inputs['Density']); l.new(v.outputs[0], out.inputs['Volume'])
    o.data.materials.append(m); o.visible_shadow = False; return o

def camera(sc, loc, look, lens=35, roll=0.0, dof=None, fstop=2.8):
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = lens; cam.sensor_width = 36; cam.clip_start = 0.05; cam.clip_end = 60000
    co.location = loc; d = Vector(look) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); co.rotation_euler.rotate_axis('Z', rad(roll))
    if dof: cam.dof.use_dof = True; cam.dof.focus_distance = dof; cam.dof.aperture_fstop = fstop
    return co
