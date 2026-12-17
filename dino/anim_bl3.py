# The Last Day of the Dinosaurs - Blender (Cycles) shots for the 15 s cold open.
# usage: python3 anim_bl.py <frames: "0,9,18" or "0-125"> <outdir> <resx> <resy> <samples> <assetdir>
# Global frame numbers at 30 fps: shot 1 (space) = 0..125, shot 3 (impact) = 246..347.
import bpy, math, sys, os, time
from mathutils import Vector, Matrix
FR, OUT, RX, RY, SPP, AD = sys.argv[-6], sys.argv[-5], int(sys.argv[-4]), int(sys.argv[-3]), int(sys.argv[-2]), sys.argv[-1]
frames = []
for part in FR.split(','):
    if '-' in part: a, b = part.split('-'); frames += list(range(int(a), int(b) + 1))
    elif part.strip(): frames.append(int(part))
K = 1000.0; rad = math.radians
def ll(lon, lat): return Vector((math.cos(rad(lat)) * math.cos(rad(lon)), math.cos(rad(lat)) * math.sin(rad(lon)), math.sin(rad(lat))))
D = ll(-72.8916, 26.295)                      # Chicxulub site at 66 Ma (GPlates MULLER2016)
E = Vector((0, 0, 1)).cross(D).normalized(); N = D.cross(E)
T = (math.sin(rad(60)) * D + math.cos(rad(60)) * (N + E) / math.sqrt(2)).normalized()   # incoming from the NE, 60 deg up
S = (math.cos(rad(15)) * (0.85 * E - 0.53 * N).normalized() + math.sin(rad(15)) * D).normalized()  # early-morning sun
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x)); lerp = lambda a, b, u: a + (b - a) * u
eio = lambda u: u * u * (3 - 2 * u); eout = lambda u: 1 - (1 - u) ** 3

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.render.threads_mode = 'AUTO'; sc.render.resolution_x = RX; sc.render.resolution_y = RY; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 8
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as ex: print('view', ex)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
def sock(coll, ident): return [s for s in coll if s.identifier == ident][0]
def img(path, cs='sRGB'):
    i = bpy.data.images.load(path); i.colorspace_settings.name = cs; return i
class NT:
    def __init__(s, mat): s.N = mat.node_tree.nodes; s.L = mat.node_tree.links
    def val(s, v=0.0):
        n = s.N.new('ShaderNodeValue'); n.outputs[0].default_value = v; return n
    def m(s, op, a=None, b=None, c=None):
        n = s.N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: s.L.new(v, n.inputs[i])
        return n.outputs[0]
    def mix(s, fac, a, b):
        n = s.N.new('ShaderNodeMix'); n.data_type = 'RGBA'
        for ident, v in (('Factor_Float', fac), ('A_Color', a), ('B_Color', b)):
            so = sock(n.inputs, ident)
            if isinstance(v, (tuple, list, float, int)): so.default_value = v
            else: s.L.new(v, so)
        return sock(n.outputs, 'Result_Color')
P = {}   # per-frame animated value nodes

# ---------------------------------------------------------------- Earth (66 Ma) + impact shader
bpy.ops.mesh.primitive_uv_sphere_add(segments=256, ring_count=128, radius=K); earth = bpy.context.object; bpy.ops.object.shade_smooth()
me = bpy.data.materials.new('earth'); me.use_nodes = True; t = NT(me); N_, L_ = t.N, t.L; bsdf = N_['Principled BSDF']
tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); L_.new(tc.outputs['Object'], sep.inputs[0])
uu = t.m('MULTIPLY_ADD', t.m('ARCTAN2', sep.outputs['Y'], sep.outputs['X']), 1 / (2 * math.pi), 0.5)
zz = t.m('MINIMUM', t.m('MAXIMUM', t.m('DIVIDE', sep.outputs['Z'], K), -1.0), 1.0); vv = t.m('MULTIPLY_ADD', t.m('ARCSINE', zz), 1 / math.pi, 0.5)
uv = N_.new('ShaderNodeCombineXYZ'); L_.new(uu, uv.inputs[0]); L_.new(vv, uv.inputs[1])
def tex(name, cs='sRGB'):
    n = N_.new('ShaderNodeTexImage'); n.image = img(os.path.join(AD, name), cs); n.interpolation = 'Cubic'; n.extension = 'REPEAT'; L_.new(uv.outputs[0], n.inputs[0]); return n
tcol = tex('earth66_color8k.jpg'); tspec = tex('earth66_spec8k.jpg', 'Non-Color'); tbump = tex('earth66_bump8k.jpg', 'Non-Color'); tcl = tex('clouds.jpg', 'Non-Color')
nrm = N_.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; L_.new(tc.outputs['Object'], nrm.inputs[0])
dt = N_.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L_.new(nrm.outputs[0], dt.inputs[0]); dt.inputs[1].default_value = D
theta = t.m('ARCCOSINE', t.m('MINIMUM', t.m('MAXIMUM', dt.outputs['Value'], -1.0), 1.0))
for k_, v_ in (('ringR', 0.0), ('ringW', 0.01), ('ringE', 0.0), ('heatR', 0.02), ('heatE', 0.0), ('clearR', 0.0)): P[k_] = t.val(v_)
ring = t.m('EXPONENT', t.m('MULTIPLY', t.m('POWER', t.m('ABSOLUTE', t.m('DIVIDE', t.m('SUBTRACT', theta, P['ringR'].outputs[0]), P['ringW'].outputs[0])), 2.0), -1.0))
heat = t.m('MULTIPLY', t.m('EXPONENT', t.m('MULTIPLY', t.m('DIVIDE', theta, P['heatR'].outputs[0]), -1.0)), P['heatE'].outputs[0])
clearf = t.m('MINIMUM', t.m('MAXIMUM', t.m('DIVIDE', t.m('SUBTRACT', theta, P['clearR'].outputs[0]), t.m('MULTIPLY_ADD', P['clearR'].outputs[0], 0.25, 1e-4)), 0.0), 1.0)
def enoise(scale, detail, rough):
    n = N_.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; L_.new(tc.outputs['Object'], n.inputs['Vector']); return n.outputs[0]
nd = enoise(0.55, 10, 0.7); nc = enoise(0.22, 12, 0.72); nc2 = enoise(1.3, 6, 0.7)
cl = t.m('POWER', t.m('MINIMUM', t.m('MULTIPLY', tcl.outputs[0], 1.25), 1.0), 1.3)
cl = t.m('MINIMUM', t.m('MULTIPLY', t.m('MULTIPLY', cl, t.m('MULTIPLY_ADD', nc, 1.25, 0.42)), t.m('MULTIPLY_ADD', nc2, 0.5, 0.78)), 1.0); cl = t.m('MULTIPLY', cl, clearf)
dcol = N_.new('ShaderNodeMix'); dcol.data_type = 'RGBA'; dcol.blend_type = 'MULTIPLY'; sock(dcol.inputs, 'Factor_Float').default_value = 0.55; L_.new(tcol.outputs[0], sock(dcol.inputs, 'A_Color')); L_.new(t.m('MULTIPLY_ADD', nd, 1.15, 0.43), sock(dcol.inputs, 'B_Color'))
base = t.mix(t.m('MULTIPLY_ADD', clearf, -0.75, 0.75), sock(dcol.outputs, 'Result_Color'), (0.035, 0.02, 0.012, 1))      # scorched ground inside the blast
L_.new(t.mix(cl, base, (0.92, 0.93, 0.95, 1)), bsdf.inputs['Base Color'])
L_.new(t.m('MAXIMUM', t.m('MULTIPLY_ADD', tspec.outputs[0], -0.62, 0.92), cl), bsdf.inputs['Roughness'])
bmp = N_.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.6; bmp.inputs['Distance'].default_value = 6.0
L_.new(t.m('ADD', tbump.outputs[0], t.m('MULTIPLY', cl, 0.6)), bmp.inputs['Height']); L_.new(bmp.outputs[0], bsdf.inputs['Normal'])
L_.new(t.mix(ring, (1.0, 0.32, 0.06, 1), (1.0, 0.86, 0.62, 1)), bsdf.inputs['Emission Color'])
L_.new(t.m('ADD', t.m('MULTIPLY', ring, P['ringE'].outputs[0]), heat), bsdf.inputs['Emission Strength'])
earth.data.materials.append(me)

# ---------------------------------------------------------------- atmosphere shell
bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=96, radius=K * 1.013); atm = bpy.context.object; bpy.ops.object.shade_smooth()
ma = bpy.data.materials.new('atm'); ma.use_nodes = True; t = NT(ma); N_, L_ = t.N, t.L
for x in list(N_): N_.remove(x)
out = N_.new('ShaderNodeOutputMaterial'); tr = N_.new('ShaderNodeBsdfTransparent'); em = N_.new('ShaderNodeEmission'); mx = N_.new('ShaderNodeMixShader')
lw = N_.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.22
geo = N_.new('ShaderNodeNewGeometry'); dot = N_.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; L_.new(geo.outputs['Normal'], dot.inputs[0]); dot.inputs[1].default_value = S
lit = t.m('MINIMUM', t.m('MAXIMUM', t.m('MULTIPLY_ADD', dot.outputs['Value'], 1.6, 0.45), 0.0), 1.0)
fac = t.m('MULTIPLY', t.m('MULTIPLY', t.m('POWER', lw.outputs['Facing'], 3.0), lit), 0.85)
em.inputs['Color'].default_value = (0.20, 0.46, 1.0, 1); em.inputs['Strength'].default_value = 2.4
L_.new(fac, mx.inputs[0]); L_.new(tr.outputs[0], mx.inputs[1]); L_.new(em.outputs[0], mx.inputs[2]); L_.new(mx.outputs[0], out.inputs['Surface'])
atm.data.materials.append(ma)
try: atm.visible_shadow = False
except Exception: pass

# ---------------------------------------------------------------- asteroid (NASA shape model of Bennu, scaled to ~12 km)
bpy.ops.wm.stl_import(filepath=os.path.join(AD, 'bennu.stl')); ast = bpy.context.selected_objects[0]; bpy.context.view_layer.objects.active = ast
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS'); bpy.ops.object.shade_smooth()
sA = 0.00188 * K / max(ast.dimensions); ast.scale = (sA, sA, sA)
mr = bpy.data.materials.new('rock'); mr.use_nodes = True; t = NT(mr); N_, L_ = t.N, t.L; b = N_['Principled BSDF']; tc2 = N_.new('ShaderNodeTexCoord')
def noise(scale, detail, rough=0.6):
    n = N_.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; L_.new(tc2.outputs['Object'], n.inputs['Vector']); return n
n1 = noise(2.2 * sA, 12, 0.62); n2 = noise(14.0 * sA, 10, 0.7); n3 = noise(70.0 * sA, 6, 0.7)
vor = N_.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 4.5 * sA; L_.new(tc2.outputs['Object'], vor.inputs['Vector'])
vor2 = N_.new('ShaderNodeTexVoronoi'); vor2.inputs['Scale'].default_value = 13.0 * sA; L_.new(tc2.outputs['Object'], vor2.inputs['Vector'])
cr = t.m('MINIMUM', t.m('DIVIDE', vor.outputs['Distance'], 0.35), 1.0); cr2 = t.m('MINIMUM', t.m('DIVIDE', vor2.outputs['Distance'], 0.35), 1.0)
ramp = N_.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.035, 0.032, 0.030, 1); ramp.color_ramp.elements[1].color = (0.30, 0.27, 0.235, 1); L_.new(n1.outputs[0], ramp.inputs[0]); L_.new(ramp.outputs[0], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = 0.96
hh = t.m('ADD', t.m('ADD', t.m('ADD', n1.outputs[0], t.m('MULTIPLY', n2.outputs[0], 0.25)), t.m('MULTIPLY', n3.outputs[0], 0.06)), t.m('ADD', t.m('MULTIPLY', cr, 0.38), t.m('MULTIPLY', cr2, 0.14)))
bm = N_.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1.0; bm.inputs['Distance'].default_value = 0.07; L_.new(hh, bm.inputs['Height']); L_.new(bm.outputs[0], b.inputs['Normal'])
ast.data.materials.append(mr)
sub = ast.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
txa = bpy.data.textures.new('rockn', 'CLOUDS'); txa.noise_scale = 0.045; txa.noise_depth = 4
dsp = ast.modifiers.new('dsp', 'DISPLACE'); dsp.texture = txa; dsp.texture_coords = 'LOCAL'; dsp.strength = 0.012; dsp.mid_level = 0.5

# ---------------------------------------------------------------- impact objects: bolide + trail, fireball, ejecta curtain
def emis_mat(name):
    m_ = bpy.data.materials.new(name); m_.use_nodes = True; t_ = NT(m_)
    for x in list(t_.N): t_.N.remove(x)
    return m_, t_
QD = D.to_track_quat('Z', 'Y'); QT = T.to_track_quat('Z', 'Y')
# fireball
bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=80, radius=1.0); fb = bpy.context.object; bpy.ops.object.shade_smooth(); fb.rotation_mode = 'QUATERNION'; fb.rotation_quaternion = QD
txf = bpy.data.textures.new('fbn', 'CLOUDS'); txf.noise_scale = 0.55; txf.noise_depth = 4
fbe = bpy.data.objects.new('fb_noise_origin', None); sc.collection.objects.link(fbe)
dsf = fb.modifiers.new('dsp', 'DISPLACE'); dsf.texture = txf; dsf.texture_coords = 'OBJECT'; dsf.texture_coords_object = fbe; dsf.strength = 0.34; dsf.mid_level = 0.45
mf, t = emis_mat('fire'); N_, L_ = t.N, t.L; out = N_.new('ShaderNodeOutputMaterial'); em = N_.new('ShaderNodeEmission'); tr = N_.new('ShaderNodeBsdfTransparent'); mx = N_.new('ShaderNodeMixShader')
lw = N_.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5; tcf = N_.new('ShaderNodeTexCoord')
nf = N_.new('ShaderNodeTexNoise'); nf.inputs['Scale'].default_value = 2.4; nf.inputs['Detail'].default_value = 8; nf.inputs['Roughness'].default_value = 0.65; L_.new(tcf.outputs['Object'], nf.inputs['Vector'])
P['fbPhase'] = nf.inputs['Scale']
heatv = t.m('MULTIPLY', t.m('POWER', lw.outputs['Facing'], 1.3), t.m('MULTIPLY_ADD', nf.outputs[0], 1.1, 0.25))      # 0 centre .. 1 edge
rp = N_.new('ShaderNodeValToRGB'); e_ = rp.color_ramp.elements; e_[0].position = 0.0; e_[0].color = (1.0, 0.95, 0.80, 1); e_[1].position = 1.0; e_[1].color = (0.25, 0.02, 0.0, 1)
x1 = e_.new(0.35); x1.color = (1.0, 0.62, 0.16, 1); x2 = e_.new(0.7); x2.color = (0.85, 0.16, 0.02, 1); L_.new(heatv, rp.inputs[0]); L_.new(rp.outputs[0], em.inputs['Color'])
P['fbE'] = em.inputs['Strength']
L_.new(t.m('MINIMUM', t.m('MULTIPLY', t.m('POWER', lw.outputs['Facing'], 3.0), 1.2), 1.0), mx.inputs[0]); L_.new(em.outputs[0], mx.inputs[1]); L_.new(tr.outputs[0], mx.inputs[2]); L_.new(mx.outputs[0], out.inputs['Surface'])
fb.data.materials.append(mf); fb.visible_shadow = False
# ejecta curtain (open inverted cone, streaky dust lit by the sun, glowing at the base)
bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=0.5, radius2=1.0, depth=1.0, end_fill_type='NOTHING'); ej = bpy.context.object; bpy.ops.object.shade_smooth(); ej.rotation_mode = 'QUATERNION'; ej.rotation_quaternion = QD
mj = bpy.data.materials.new('ejecta'); mj.use_nodes = True; t = NT(mj); N_, L_ = t.N, t.L; bj = N_['Principled BSDF']; out = [n for n in N_ if n.type == 'OUTPUT_MATERIAL'][0]
tcj = N_.new('ShaderNodeTexCoord'); sp = N_.new('ShaderNodeSeparateXYZ'); L_.new(tcj.outputs['Object'], sp.inputs[0])
ang = t.m('ARCTAN2', sp.outputs['Y'], sp.outputs['X']); cv = N_.new('ShaderNodeCombineXYZ'); L_.new(t.m('MULTIPLY', ang, 7.0), cv.inputs[0]); L_.new(t.m('MULTIPLY', sp.outputs['Z'], 1.4), cv.inputs[1])
nj = N_.new('ShaderNodeTexNoise'); nj.inputs['Scale'].default_value = 1.0; nj.inputs['Detail'].default_value = 7; nj.inputs['Roughness'].default_value = 0.7; L_.new(cv.outputs[0], nj.inputs['Vector'])
zf = t.m('ADD', sp.outputs['Z'], 0.5)                                                          # 0 base .. 1 rim
streak = t.m('MINIMUM', t.m('MAXIMUM', t.m('MULTIPLY_ADD', nj.outputs[0], 3.0, -0.9), 0.0), 1.0)
P['ejA'] = t.val(0.0)
alpha = t.m('MULTIPLY', t.m('MULTIPLY', streak, t.m('POWER', t.m('SUBTRACT', 1.0, zf), 0.8)), P['ejA'].outputs[0])
bj.inputs['Base Color'].default_value = (0.32, 0.26, 0.20, 1); bj.inputs['Roughness'].default_value = 1.0
L_.new(t.mix(zf, (1.0, 0.55, 0.15, 1), (0.6, 0.12, 0.02, 1)), bj.inputs['Emission Color']); P['ejE'] = t.val(0.0)
L_.new(t.m('MULTIPLY', t.m('POWER', t.m('SUBTRACT', 1.0, zf), 2.5), P['ejE'].outputs[0]), bj.inputs['Emission Strength'])
trj = N_.new('ShaderNodeBsdfTransparent'); mxj = N_.new('ShaderNodeMixShader'); L_.new(alpha, mxj.inputs[0]); L_.new(trj.outputs[0], mxj.inputs[1]); L_.new(bj.outputs[0], mxj.inputs[2]); L_.new(mxj.outputs[0], out.inputs['Surface'])
ej.data.materials.append(mj); ej.visible_shadow = False
# bolide head + trail
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0); bh = bpy.context.object; bpy.ops.object.shade_smooth()
mb, t = emis_mat('bolide'); N_, L_ = t.N, t.L; out = N_.new('ShaderNodeOutputMaterial'); em = N_.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.90, 0.72, 1); P['bhE'] = em.inputs['Strength']; L_.new(em.outputs[0], out.inputs['Surface'])
bh.data.materials.append(mb); bh.visible_shadow = False
bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=1.0, radius2=0.04, depth=1.0, end_fill_type='NOTHING'); bt = bpy.context.object; bpy.ops.object.shade_smooth(); bt.rotation_mode = 'QUATERNION'; bt.rotation_quaternion = QT
mt, t = emis_mat('trail'); N_, L_ = t.N, t.L; out = N_.new('ShaderNodeOutputMaterial'); em = N_.new('ShaderNodeEmission'); tr = N_.new('ShaderNodeBsdfTransparent'); mx = N_.new('ShaderNodeMixShader')
tct = N_.new('ShaderNodeTexCoord'); spt = N_.new('ShaderNodeSeparateXYZ'); L_.new(tct.outputs['Object'], spt.inputs[0]); zt = t.m('ADD', spt.outputs['Z'], 0.5)   # 0 head .. 1 tail
L_.new(t.mix(zt, (1.0, 0.82, 0.55, 1), (0.9, 0.22, 0.03, 1)), em.inputs['Color']); P['btE'] = em.inputs['Strength']
L_.new(t.m('POWER', zt, 0.38), mx.inputs[0]); L_.new(em.outputs[0], mx.inputs[1]); L_.new(tr.outputs[0], mx.inputs[2]); L_.new(mx.outputs[0], out.inputs['Surface'])
bt.data.materials.append(mt); bt.visible_shadow = False


# ---------------------------------------------------------------- soot / dust shell (SHOT=dark, ejecta) and modern Earth (SHOT=final)
bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=96, radius=K * 1.007); soot = bpy.context.object; bpy.ops.object.shade_smooth()
ms = bpy.data.materials.new('soot'); ms.use_nodes = True; ts = NT(ms); Ns, Ls = ts.N, ts.L; bss = Ns['Principled BSDF']; outs = [n for n in Ns if n.type == 'OUTPUT_MATERIAL'][0]
tcs = Ns.new('ShaderNodeTexCoord'); nrs = Ns.new('ShaderNodeVectorMath'); nrs.operation = 'NORMALIZE'; Ls.new(tcs.outputs['Object'], nrs.inputs[0])
dts = Ns.new('ShaderNodeVectorMath'); dts.operation = 'DOT_PRODUCT'; Ls.new(nrs.outputs[0], dts.inputs[0]); dts.inputs[1].default_value = D
ths = ts.m('ARCCOSINE', ts.m('MINIMUM', ts.m('MAXIMUM', dts.outputs['Value'], -1.0), 1.0))
P['sootF'] = ts.val(0.0); P['sootA'] = ts.val(0.0); P['sootE'] = ts.val(0.0)
nsn = Ns.new('ShaderNodeTexNoise'); nsn.inputs['Scale'].default_value = 0.004; nsn.inputs['Detail'].default_value = 10; nsn.inputs['Roughness'].default_value = 0.68; Ls.new(tcs.outputs['Object'], nsn.inputs['Vector'])
frn = ts.m('MINIMUM', ts.m('MAXIMUM', ts.m('DIVIDE', ts.m('SUBTRACT', ts.m('ADD', P['sootF'].outputs[0], ts.m('MULTIPLY_ADD', nsn.outputs[0], 0.5, -0.25)), ths), 0.30), 0.0), 1.0)
als = ts.m('MULTIPLY', ts.m('MULTIPLY', frn, ts.m('MINIMUM', ts.m('MULTIPLY_ADD', nsn.outputs[0], 0.7, 0.62), 1.0)), P['sootA'].outputs[0])
bss.inputs['Base Color'].default_value = (0.20, 0.175, 0.155, 1); bss.inputs['Roughness'].default_value = 1.0
bss.inputs['Emission Color'].default_value = (1.0, 0.42, 0.10, 1); Ls.new(ts.m('MULTIPLY', ts.m('POWER', ts.m('MAXIMUM', ts.m('SUBTRACT', 1.0, ts.m('DIVIDE', ths, ts.m('MAXIMUM', P['sootF'].outputs[0], 0.01))), 0.0), 2.0), P['sootE'].outputs[0]), bss.inputs['Emission Strength'])
trs = Ns.new('ShaderNodeBsdfTransparent'); mxs = Ns.new('ShaderNodeMixShader'); Ls.new(als, mxs.inputs[0]); Ls.new(trs.outputs[0], mxs.inputs[1]); Ls.new(bss.outputs[0], mxs.inputs[2]); Ls.new(mxs.outputs[0], outs.inputs['Surface'])
soot.data.materials.append(ms); soot.visible_shadow = False
if os.environ.get('SHOT', '') == 'final':
    tcol.image = img(os.path.join(AD, 'earth_day_4096.jpg')); sock(dcol.inputs, 'Factor_Float').default_value = 0.0
    bmp.inputs['Strength'].default_value = 0.0; tspec.image = None

# ---------------------------------------------------------------- Moon (for the fly-by shot, SHOT=moon)
SHOT = os.environ.get('SHOT', '')
if SHOT == 'moon':
    RM = 272.7; MD = 30.0 * K
    Sp = (S - S.dot(D) * D).normalized()
    mdir = (math.cos(rad(58)) * S + math.sin(rad(58)) * S.cross(Vector((0, 0, 1))).normalized()).normalized()
    MC = mdir * MD
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256, ring_count=128, radius=RM, location=MC); moon = bpy.context.active_object; bpy.ops.object.shade_smooth()
    mm = bpy.data.materials.new('moon'); mm.use_nodes = True; tm_ = NT(mm); Nm, Lm = tm_.N, tm_.L; bmn = Nm['Principled BSDF']; bmn.inputs['Roughness'].default_value = 0.95
    cpath = os.path.join(AD, 'moon_color.tif'); cpath = cpath if os.path.exists(cpath) else os.path.join(AD, 'moon_1024.jpg')
    ti = Nm.new('ShaderNodeTexImage'); ti.image = img(cpath); ti.interpolation = 'Cubic'
    gam = Nm.new('ShaderNodeGamma'); gam.inputs['Gamma'].default_value = 1.25; Lm.new(ti.outputs['Color'], gam.inputs['Color']); Lm.new(gam.outputs[0], bmn.inputs['Base Color'])
    tcm = Nm.new('ShaderNodeTexCoord')
    def mnoise(scale, detail, rough=0.6):
        n = Nm.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; Lm.new(tcm.outputs['Object'], n.inputs['Vector']); return n
    def mvor(scale):
        v = Nm.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; Lm.new(tcm.outputs['Object'], v.inputs['Vector']); return tm_.m('MINIMUM', tm_.m('DIVIDE', v.outputs['Distance'], 0.45), 1.0)
    hm = tm_.m('ADD', tm_.m('ADD', tm_.m('MULTIPLY', mvor(0.035), 1.0), tm_.m('MULTIPLY', mvor(0.09), 0.5)), tm_.m('ADD', tm_.m('MULTIPLY', mvor(0.25), 0.22), tm_.m('MULTIPLY', mnoise(0.02, 12, 0.65).outputs[0], 1.4)))
    dpath = os.path.join(AD, 'moon_disp.tif')
    if os.path.exists(dpath):
        td = Nm.new('ShaderNodeTexImage'); td.image = img(dpath, 'Non-Color'); td.interpolation = 'Cubic'; hm = tm_.m('ADD', tm_.m('MULTIPLY', td.outputs['Color'], 9.0), tm_.m('MULTIPLY', hm, 0.35))
    bmp = Nm.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 1.0; bmp.inputs['Distance'].default_value = 2.2; Lm.new(hm, bmp.inputs['Height']); Lm.new(bmp.outputs[0], bmn.inputs['Normal'])
    moon.data.materials.append(mm)

# ---------------------------------------------------------------- sun + camera
sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 6.0; sd.angle = rad(0.53); so = bpy.data.objects.new('sun', sd); sc.collection.objects.link(so); so.rotation_euler = S.to_track_quat('Z', 'Y').to_euler()
fl = bpy.data.lights.new('fill', 'SUN'); fl.energy = 0.35; fl.color = (0.55, 0.68, 1.0); fl.angle = rad(20); flo = bpy.data.objects.new('fill', fl); sc.collection.objects.link(flo)
try:
    acol = bpy.data.collections.new('ast_only'); sc.collection.children.link(acol); acol.objects.link(ast); flo.light_linking.receiver_collection = acol
except Exception as ex: print('light linking', ex); fl.energy = 0.0
cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.clip_start = 0.05; cd.clip_end = K * 30
co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
def set_cam(pos, fw, up, fov):
    fw = fw.normalized(); rt = fw.cross(up).normalized(); up2 = rt.cross(fw); cd.angle_y = rad(fov)
    co.matrix_world = Matrix(((rt.x, up2.x, -fw.x, pos.x), (rt.y, up2.y, -fw.y, pos.y), (rt.z, up2.z, -fw.z, pos.z), (0, 0, 0, 1)))
HIDE = Vector((0, 0, -50 * K))
def hide(o): o.location = HIDE; o.scale = (0.001, 0.001, 0.001)

def setup(g):
    tt = g / 30.0
    for k_ in ('ringE', 'heatE', 'clearR', 'ejA', 'ejE'): P[k_].outputs[0].default_value = 0.0
    P['ringR'].outputs[0].default_value = 0.0; P['fbE'].default_value = 0.0; P['bhE'].default_value = 0.0; P['btE'].default_value = 0.0
    for o in (fb, ej, bh, bt): hide(o)
    P['sootA'].outputs[0].default_value = 0.0; P['sootE'].outputs[0].default_value = 0.0; sd.energy = 6.0
    if SHOT == 'moon':                            # ---------- MOON FLY-BY: the rock slips past the Moon, the Earth small ahead (12 s)
        u = clamp(tt / 12.0); f0 = (-mdir).normalized()
        sp = (S - S.dot(mdir) * mdir).normalized(); q_ = mdir.cross(sp).normalized(); upm = (math.cos(rad(38)) * sp + math.sin(rad(38)) * q_).normalized()
        pos = MC + upm * (RM + lerp(115, 135, u)) + mdir * lerp(700, 610, u) + upm.cross(mdir) * lerp(-40, 40, u)
        fw = (f0 * math.cos(rad(7.5)) - upm * math.sin(rad(7.5))).normalized(); r2 = fw.cross(upm).normalized(); up2 = r2.cross(fw)
        e = eio(u); AS = sA * 26.0
        ast.location = pos + r2 * lerp(30, 9, e) + up2 * lerp(-2, 5, e) + fw * lerp(95, 620, e ** 1.3); ast.scale = (AS, AS, AS); ast.rotation_euler = (0.9 + 0.05 * tt, 0.35, 1.2 + 0.08 * tt)
        flo.rotation_euler = (-(fw) - 0.9 * r2 + 0.25 * up2).normalized().to_track_quat('Z', 'Y').to_euler()
        ast.visible_shadow = False
        cd.clip_end = K * 80; set_cam(pos, fw, upm, 24); return
    if SHOT == 'ejecta':                          # ---------- what went up: the plume and the shock front spreading round the planet (12 s)
        hide(ast); tau = clamp(tt / 12.0); q = tau ** 0.9; hdj = (0.55 * E - 0.83 * N).normalized(); elj = rad(lerp(34, 40, tau)); cdir = (math.sin(elj) * D + math.cos(elj) * hdj).normalized()
        pos = cdir * lerp(3900, 4700, eio(tau)); set_cam(pos, -pos + D * lerp(520, 900, tau), D, 40)
        rr = 0.22 + 1.25 * q; P['ringR'].outputs[0].default_value = rr; P['ringW'].outputs[0].default_value = 0.012 + 0.03 * q; P['ringE'].outputs[0].default_value = lerp(7, 1.5, q)
        P['clearR'].outputs[0].default_value = 0.16 + 0.10 * q; P['heatR'].outputs[0].default_value = 0.07; P['heatE'].outputs[0].default_value = lerp(8, 3, q)
        R = lerp(80, 150, q); fb.location = D * (K + R * 0.4); fb.scale = (R, R, R * 1.6); P['fbE'].default_value = lerp(5.0, 1.6, q); fbe.location = (tt * 0.2, tt * 0.12, tt * 0.3); P['fbPhase'].default_value = 3.0
        hgt = 380 + 1500 * q; rtp = 260 + 1500 * q; ej.location = D * (K + hgt / 2); ej.scale = (rtp, rtp, hgt); P['ejA'].outputs[0].default_value = 0.9; P['ejE'].outputs[0].default_value = lerp(2.2, 0.5, q)
        P['sootF'].outputs[0].default_value = rr * 0.85; P['sootA'].outputs[0].default_value = 0.8; P['sootE'].outputs[0].default_value = lerp(1.6, 0.5, q); return
    if SHOT == 'dark':                            # ---------- the long night: dust and soot close over the whole planet, the sunlight fades (12 s)
        for o in (ast,): hide(o)
        tau = clamp(tt / 12.0); hdk = (-0.35 * E + 0.94 * N).normalized(); cdir = (math.sin(rad(25)) * D + math.cos(rad(25)) * (S * 0.75 + hdk * 0.66).normalized()).normalized()
        pos = cdir * lerp(2750, 3050, tau); set_cam(pos, -pos, Vector((0, 0, 1)), 44)
        P['sootF'].outputs[0].default_value = lerp(0.9, 3.6, eio(tau)); P['sootA'].outputs[0].default_value = lerp(0.82, 0.97, tau); P['sootE'].outputs[0].default_value = 0.0
        P['clearR'].outputs[0].default_value = 0.15; P['heatR'].outputs[0].default_value = 0.05; P['heatE'].outputs[0].default_value = lerp(2.0, 0.3, tau)
        sd.energy = lerp(6.0, 4.2, tau); return
    if SHOT == 'final':                           # ---------- today: sunrise over the Earth we inherited (14 s)
        hide(ast); tau = clamp(tt / 14.0); ax = S.cross(Vector((0, 0, 1))).normalized(); a_ = rad(lerp(138, 82, eio(tau)))
        cdir = (math.cos(a_) * S + math.sin(a_) * ax).normalized(); upf = (Vector((0, 0, 1)) * 0.9 + ax * 0.2).normalized()
        pos = cdir * lerp(2500, 2900, tau); set_cam(pos, -pos + upf * 380, upf, 40)
        P['sootA'].outputs[0].default_value = 0.0; sd.energy = 6.5; return
    if SHOT == 'entry':                           # ---------- ENTRY: over the rock's shoulder, the Earth fills the sky, the air starts to burn (12 s)
        u = clamp(tt / 12.0); s_ = lerp(1.22, 0.17, eio(u) ** 0.8); C = (D + s_ * T) * K
        f0 = (-C).normalized(); r = f0.cross(Vector((0, 0, 1))).normalized(); up = r.cross(f0)
        f = (f0 * math.cos(rad(9)) - r * math.sin(rad(9))).normalized(); r2 = f.cross(up).normalized(); up2 = r2.cross(f)
        e = eio(u); px, py, pz = lerp(-1.33, -0.75, e), lerp(-0.74, -0.42, e), lerp(3.70, 4.6, e)
        ast.location = C + r2 * px + up2 * py + f * pz; ast.scale = (sA, sA, sA); ast.rotation_euler = (0.9 + 0.10 * (tt + 2.53), 0.35, 1.2 + 0.16 * (tt + 2.53))
        flo.rotation_euler = (-(f) - 0.9 * r2 + 0.25 * up2).normalized().to_track_quat('Z', 'Y').to_euler()
        hot = clamp((u - 0.62) / 0.38); bh.location = ast.location + f * 0.62; hs = 0.74 + 0.10 * hot; bh.scale = (hs, hs, hs); P['bhE'].default_value = 26.0 * hot ** 1.5
        if hot <= 0: hide(bh)
        cd.clip_start = 0.02; set_cam(C, f, up, 50); return
    if g < 200 and SHOT != 'impact2':                                   # ---------- SHOT 1: over the asteroid's shoulder, falling toward the Earth
        u = clamp(tt / 2.5333); s_ = lerp(1.60, 1.22, eio(u)); C = (D + s_ * T) * K
        f0 = (-C).normalized(); r = f0.cross(Vector((0, 0, 1))).normalized(); up = r.cross(f0)
        f = (f0 * math.cos(rad(11)) - r * math.sin(rad(11))).normalized(); r2 = f.cross(up).normalized(); up2 = r2.cross(f)
        e = 1 - (1 - u) ** 2.2; px, py, pz = lerp(-0.35, -1.33, e), lerp(-0.30, -0.74, e), lerp(1.55, 3.70, e)
        ast.location = C + r2 * px + up2 * py + f * pz; ast.scale = (sA, sA, sA); ast.rotation_euler = (0.9 + 0.10 * tt, 0.35, 1.2 + 0.16 * tt)
        flo.rotation_euler = (-(f) - 0.9 * r2 + 0.25 * up2).normalized().to_track_quat('Z', 'Y').to_euler()
        set_cam(C, f, up, 50)
    else:                                                 # ---------- SHOT 3: impact seen from orbit (time-compressed)
        hide(ast); T0 = 1.9; T1 = 2.6; I2 = SHOT == 'impact2'; tp = (T0 + tt * 0.31) if I2 else (tt - 7.0)      # flash at 8.9 s, sound arrives / crash zoom-out at 9.6 s
        z = eout(clamp((tp - T1) / 0.45)); drift = clamp((tp - T1) / 2.0); el = lerp(38, 60, z)
        hdir = (0.25 * E - 0.97 * N).normalized(); cdir = (math.sin(rad(el)) * D + math.cos(rad(el)) * hdir).normalized()
        dist = lerp(lerp(1150, 800, eio(clamp(tp / T1))), 2050 + 260 * drift, z)
        tgt = D * K * (1 - 0.72 * z) + D * 110 * (1 - z); pos = D * K + cdir * dist
        if I2:                                            # low oblique orbit view: the fireball on the curve of the Earth, camera pulling back
            u2 = clamp(tt / 8.4); hd2 = (-0.80 * E - 0.60 * N).normalized(); el2 = rad(lerp(17, 24, u2)); cdir = (math.sin(el2) * D + math.cos(el2) * hd2).normalized()
            pos = D * K + cdir * lerp(430, 760, eio(u2) ** 0.8); tgt = D * (K + 10) - hd2 * lerp(40, 10, u2); set_cam(pos, tgt - pos, D, 44)
        else: set_cam(pos, tgt - pos, D, 48)
        if tp < T0:                                       # bolide coming down the 60 deg trajectory
            a = clamp(tp / T0); sb = lerp(1500, 6, a); hp = D * K + T * sb
            bh.location = hp; bh.scale = (6.5, 6.5, 6.5); P['bhE'].default_value = 140.0
            Lt = lerp(260, 460, a); bt.location = hp + T * (Lt / 2); bt.scale = (6.0, 6.0, Lt); P['btE'].default_value = 9.0
            P['heatR'].outputs[0].default_value = 0.03; P['heatE'].outputs[0].default_value = 6.0 * clamp((a - 0.94) / 0.06)
        else:
            tau = clamp((tp - T0) / 2.6); q = tau ** 0.85
            rr = 0.012 + 0.42 * q
            P['ringR'].outputs[0].default_value = rr; P['ringW'].outputs[0].default_value = 0.003 + 0.007 * q; P['ringE'].outputs[0].default_value = lerp(22, 6, q)
            P['clearR'].outputs[0].default_value = rr * 0.96; P['heatR'].outputs[0].default_value = 0.012 + 0.035 * q; P['heatE'].outputs[0].default_value = lerp(40, 5, q)
            R = lerp(8, 64, eout(clamp(tau / 0.3))) + 16 * tau; zs = 1.0 + 0.35 * q
            fb.location = D * (K + R * 0.15 * zs); fb.scale = (R, R, R * zs); P['fbE'].default_value = lerp(22, 3.5, q ** 0.6); fbe.location = (tp * 0.35, tp * 0.22, tp * 0.5); P['fbPhase'].default_value = 2.4 + 0.9 * tau
            hgt = 30 + 300 * q; rb = R * 0.85; rtp = rb + 300 * q
            ej.location = D * (K + hgt / 2); ej.scale = (rtp, rtp, hgt)    # cone mesh: radius1 0.5 -> base = rtp*0.5
            P['ejA'].outputs[0].default_value = clamp(tau * 5) * 0.95; P['ejE'].outputs[0].default_value = lerp(8, 1, q)

os.makedirs(OUT, exist_ok=True)
for g in frames:
    t1 = time.time(); setup(g); sc.render.filepath = os.path.join(OUT, ({'moon': 'm_%04d.png', 'entry': 'e_%04d.png', 'impact2': 'i_%04d.png', 'ejecta': 'j_%04d.png', 'dark': 'k_%04d.png', 'final': 'z_%04d.png'}.get(SHOT, 'f_%04d.png')) % g); bpy.ops.render.render(write_still=True)
    print('FRAME', g, 'SECONDS', round(time.time() - t1, 1), flush=True)
