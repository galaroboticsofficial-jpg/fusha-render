# Scene 2 (realistic 3D): dawn on a river plain, 66 Ma. Ground-level camera, real HDRI sky (Poly Haven kloppenheim_06_puresky),
# scanned trees/ferns/grass (Poly Haven, CC0), mirror river, dinosaurs as back-lit silhouettes, the fireball as a second sun.
# usage: python3 scene2_bl.py <frames "0,40" (local frames of the scene, 30 fps)> <outdir> <resx> <resy> <samples> <assetdir> [prefix_offset]
import bpy, bmesh, math, sys, os, time, random
from mathutils import Vector, Matrix, Euler
a = sys.argv; FR, OUT, RX, RY, SPP, AD = a[-7], a[-6], int(a[-5]), int(a[-4]), int(a[-3]), a[-2]; OFF = int(a[-1])
frames = []
for part in FR.split(','):
    if '-' in part: x, y = part.split('-'); frames += list(range(int(x), int(y) + 1))
    elif part.strip(): frames.append(int(part))
DUR = 4.4667         # seconds this scene is on screen (local frames 0..133)
SKY_ROT = math.radians(float(os.environ.get('SKY_ROT', '-116')))
rad = math.radians; lerp = lambda a_, b_, u: a_ + (b_ - a_) * u; clamp = lambda x, lo=0.0, hi=1.0: max(lo, min(hi, x)); eio = lambda u: u * u * (3 - 2 * u)
random.seed(66); SHOT = os.environ.get('SHOT', ''); HERD = SHOT == 'herd'; SEA = SHOT in ('coast', 'wave'); TAN = SHOT == 'tanis'; RED = SHOT == 'redsky'; DEAD = SHOT == 'dead'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.render.threads_mode = 'AUTO'; sc.render.resolution_x = RX; sc.render.resolution_y = RY; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 24; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
except Exception as ex: print('view', ex)
sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.3'))
def sock(coll, ident): return [s for s in coll if s.identifier == ident][0]

# ---------------------------------------------------------------- sky (lighting + background)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; wl = w.node_tree.links
env = wn.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(AD, 'sky_8k.hdr')); mp = wn.new('ShaderNodeMapping'); wtc = wn.new('ShaderNodeTexCoord')
wl.new(wtc.outputs['Generated'], mp.inputs['Vector']); wl.new(mp.outputs['Vector'], env.inputs['Vector']); mp.inputs['Rotation'].default_value = (0, 0, SKY_ROT)
bg = wn['Background']; wtint = wn.new('ShaderNodeMix'); wtint.data_type = 'RGBA'; wtint.blend_type = 'MULTIPLY'; sock(wtint.inputs, 'Factor_Float').default_value = 1.0; wl.new(env.outputs['Color'], sock(wtint.inputs, 'A_Color')); WCOL = sock(wtint.inputs, 'B_Color'); WCOL.default_value = (1, 1, 1, 1); wl.new(sock(wtint.outputs, 'Result_Color'), bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.0; BGS = bg.inputs['Strength']

# ---------------------------------------------------------------- terrain: near bank, river channel, far bank rising to a ridge
RIV_Y = 38.0; RIV_W = 9.5
def yc(x): return RIV_Y + 3.0 * math.sin(x / 38.0) + 1.0 * math.sin(x / 13.0 + 1.0)
def hgt(x, y):
    d = abs(y - yc(x)) - RIV_W                                   # >0 outside the channel
    if SEA and y > yc(x): d = -1.0                              # open sea beyond the near shore
    n = 0.35 * math.sin(x * 0.11 + y * 0.07) + 0.22 * math.sin(x * 0.23 - y * 0.19 + 1.3) + 0.12 * math.sin(x * 0.57 + y * 0.43)
    if d < 0: return -1.4 + 0.25 * n
    bank = 1.0 - math.exp(-d / 3.2)                              # shore slope
    far = max(0.0, y - yc(x)); rise = 0.022 * max(0.0, far - RIV_W) + 7.0 * (1 / (1 + math.exp(-(far - 150) / 22)))
    return -1.4 + (1.75 + n * 0.9) * bank + rise
bm = bmesh.new(); NX, NY = 260, 230; X0, X1, Y0, Y1 = -260.0, 260.0, -12.0, 330.0; vs = []
for j in range(NY + 1):
    for i in range(NX + 1):
        x = X0 + (X1 - X0) * i / NX; y = Y0 + (Y1 - Y0) * (j / NY) ** 1.35; vs.append(bm.verts.new((x, y, hgt(x, y))))
for j in range(NY):
    for i in range(NX):
        k = j * (NX + 1) + i; bm.faces.new((vs[k], vs[k + 1], vs[k + NX + 2], vs[k + NX + 1]))
gm = bpy.data.meshes.new('ground'); bm.to_mesh(gm); bm.free(); ground = bpy.data.objects.new('ground', gm); sc.collection.objects.link(ground)
for p in gm.polygons: p.use_smooth = True
mg = bpy.data.materials.new('ground'); mg.use_nodes = True; N_ = mg.node_tree.nodes; L_ = mg.node_tree.links; bs = N_['Principled BSDF']; tc = N_.new('ShaderNodeTexCoord')
def gtex(name, scale, cs='sRGB'):
    m_ = N_.new('ShaderNodeMapping'); m_.inputs['Scale'].default_value = (scale, scale, scale); L_.new(tc.outputs['Object'], m_.inputs['Vector'])
    n = N_.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(AD, 'tex', name)); n.image.colorspace_settings.name = cs; n.extension = 'REPEAT'; L_.new(m_.outputs['Vector'], n.inputs['Vector']); return n
def mixc(fac, A, B, blend='MIX'):
    n = N_.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend
    for ident, v in (('Factor_Float', fac), ('A_Color', A), ('B_Color', B)):
        s_ = sock(n.inputs, ident)
        if isinstance(v, (tuple, list, float, int)): s_.default_value = v
        else: L_.new(v, s_)
    return sock(n.outputs, 'Result_Color')
def nz(scale, detail=4, rough=0.6):
    n = N_.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; L_.new(tc.outputs['Object'], n.inputs['Vector']); return n.outputs[0]
mud_d = gtex('brown_mud_leaves_01_diff.jpg', 0.33); mud_n = gtex('brown_mud_leaves_01_nor.jpg', 0.33, 'Non-Color'); mud_r = gtex('brown_mud_leaves_01_rough.jpg', 0.33, 'Non-Color')
gr_d = gtex('sparse_grass_diff.jpg', 0.21); gr_n = gtex('sparse_grass_nor.jpg', 0.21, 'Non-Color'); gr_r = gtex('sparse_grass_rough.jpg', 0.21, 'Non-Color')
sepz = N_.new('ShaderNodeSeparateXYZ'); L_.new(tc.outputs['Object'], sepz.inputs[0])
mr = N_.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -0.9; mr.inputs['From Max'].default_value = 0.5; L_.new(sepz.outputs['Z'], mr.inputs['Value'])   # 0 at the waterline -> 1 on the plain
fm = N_.new('ShaderNodeMath'); fm.operation = 'MULTIPLY_ADD'; L_.new(nz(0.09, 5, 0.6), fm.inputs[0]); fm.inputs[1].default_value = 0.9; fm.inputs[2].default_value = -0.45
fa = N_.new('ShaderNodeMath'); fa.operation = 'ADD'; fa.use_clamp = True; L_.new(mr.outputs[0], fa.inputs[0]); L_.new(fm.outputs[0], fa.inputs[1])
col = mixc(fa.outputs[0], mud_d.outputs[0], gr_d.outputs[0]); col = mixc(0.55, col, nz(0.035, 3, 0.5), 'MULTIPLY')
hue = N_.new('ShaderNodeHueSaturation'); hue.inputs['Saturation'].default_value = 0.9; hue.inputs['Value'].default_value = 1.35; GROUND_HUE = hue; L_.new(col, hue.inputs['Color']); L_.new(hue.outputs[0], bs.inputs['Base Color'])
L_.new(mixc(fa.outputs[0], mud_r.outputs[0], gr_r.outputs[0]), bs.inputs['Roughness'])
nm = N_.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.2; L_.new(mixc(fa.outputs[0], mud_n.outputs[0], gr_n.outputs[0]), nm.inputs['Color']); L_.new(nm.outputs[0], bs.inputs['Normal'])
ground.data.materials.append(mg)

# ---------------------------------------------------------------- river (mirror water with slow ripples)
bpy.ops.mesh.primitive_plane_add(size=1); water = bpy.context.object; water.scale = ((60000, 60000, 1) if SEA else (520, 340, 1)); water.location = ((0, 29000, -0.62) if SEA else (0, 160, -0.62))
mw = bpy.data.materials.new('water'); mw.use_nodes = True; N_ = mw.node_tree.nodes; L_ = mw.node_tree.links; bw = N_['Principled BSDF']; tcw = N_.new('ShaderNodeTexCoord')
bw.inputs['Base Color'].default_value = (0.012, 0.018, 0.016, 1); bw.inputs['Roughness'].default_value = 0.025; bw.inputs['IOR'].default_value = 1.33
mpw = N_.new('ShaderNodeMapping'); L_.new(tcw.outputs['Object'], mpw.inputs['Vector']); mpw.inputs['Scale'].default_value = ((60000 * 0.55, 60000 * 1.6, 1) if SEA else (500 * 0.9, 340 * 2.6, 1))
nw = N_.new('ShaderNodeTexNoise'); nw.noise_dimensions = '4D'; nw.inputs['Scale'].default_value = 1.0; nw.inputs['Detail'].default_value = 3; nw.inputs['Roughness'].default_value = 0.55; L_.new(mpw.outputs[0], nw.inputs['Vector'])
bwp = N_.new('ShaderNodeBump'); bwp.inputs['Strength'].default_value = 0.09; bwp.inputs['Distance'].default_value = 1.0; L_.new(nw.outputs[0], bwp.inputs['Height']); L_.new(bwp.outputs[0], bw.inputs['Normal'])
water.data.materials.append(mw); WATER_W = nw.inputs['W']

# ---------------------------------------------------------------- vegetation (Poly Haven glTF, instanced)
def load_gltf(name):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(AD, name, name + '.gltf')); new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']; others = [o.name for o in new if o.type != 'MESH']
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1: bpy.ops.object.join()
    src = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for nme in others:
        ob = bpy.data.objects.get(nme)
        if ob is not None: bpy.data.objects.remove(ob)
    bb = [src.matrix_world @ Vector(c) for c in src.bound_box]; zmin = min(v.z for v in bb); hgt_ = max(v.z for v in bb) - zmin
    cx = sum(v.x for v in bb) / 8; cy = sum(v.y for v in bb) / 8
    src.data.transform(Matrix.Translation((-cx, -cy, -zmin))); src.matrix_world = Matrix.Identity(4); src.location = (0, 0, -500); src.hide_render = True
    return src, hgt_
def inst(src, h0, x, y, h, rz=None, sink=0.05):
    o = bpy.data.objects.new(src.name + '_i', src.data); sc.collection.objects.link(o); s_ = h / h0
    o.scale = (s_ * random.uniform(0.9, 1.1), s_ * random.uniform(0.9, 1.1), s_); o.rotation_euler = (random.uniform(-0.05, 0.05), random.uniform(-0.05, 0.05), random.uniform(0, 6.283) if rz is None else rz); o.location = (x, y, hgt(x, y) - sink * h); return o
t2, t2h = load_gltf('island_tree_02'); t1, t1h = load_gltf('island_tree_01'); shr, shh = load_gltf('shrub_02'); fern, fh = load_gltf('fern_02'); grs, gh = load_gltf('grass_medium_01')
print('heights', round(t2h, 2), round(t1h, 2), round(shh, 2), round(fh, 2), round(gh, 2))
for i in range(110):                                        # far-bank tree line and ridge
    x = random.uniform(-230, 230); far = random.uniform(26, 180); y = yc(x) + RIV_W + far
    if abs(x - 4) < 30 and far < 46 and i % 4: continue      # keep a clearing behind the herd
    if SEA: continue
    src, h0 = (t2, t2h) if random.random() < 0.6 else (t1, t1h); inst(src, h0, x, y, random.uniform(11, 21))
for i in range(46):                                         # shrubs along both shores
    x = random.uniform(-150, 150); side = random.choice((-1, 1)); y = yc(x) + side * (RIV_W + random.uniform(3.5, 16))
    if SEA and side > 0: continue
    inst(shr, shh, x, y, random.uniform(1.0, 2.6))
for i in range(26):                                         # foreground plants framing the lower corners only
    x = random.choice((-1, 1)) * random.uniform(3.4, 9.5); y = random.uniform(21.5, 27.0)
    inst(fern, fh, x, y, random.uniform(0.35, 0.7))
for i in range(170):
    x = random.uniform(-18, 18); y = random.uniform(20.5, 28.2); inst(grs, gh, x, y, random.uniform(0.3, 0.6), sink=0.02)

# ---------------------------------------------------------------- dinosaurs: scientific profiles (PhyloPic) as back-lit silhouettes
def card(name, x, y, h, flip=False, yaw=0.0, z=None, pitch=90.0, dark=0.022):
    im = bpy.data.images.load(os.path.join(AD, 'sil', name + '.png')); wpx, hpx = im.size; wd = h * wpx / hpx
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.name = 'dino_' + name
    o.data.transform(Matrix.Translation((0, 0.5, 0))); o.data.transform(Matrix.Diagonal((wd * (-1 if flip else 1), h, 1, 1)))    # origin at the feet
    o.rotation_euler = (rad(pitch), 0, rad(yaw)); o.location = (x, y, (hgt(x, y) - 0.04) if z is None else z)
    m_ = bpy.data.materials.new('sil_' + name); m_.use_nodes = True; n = m_.node_tree.nodes; l = m_.node_tree.links; b = n['Principled BSDF']
    ti = n.new('ShaderNodeTexImage'); ti.image = im; ti.extension = 'CLIP'; l.new(ti.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Base Color'].default_value = (dark * 1.15, dark, dark * 0.9, 1); b.inputs['Roughness'].default_value = 0.85
    o.data.materials.append(m_); return o
D_ = {}
sy = lambda x: yc(x) + RIV_W                                 # far shoreline
D_['tri5'] = card('tri5', 7, sy(7) + 2.2, 3.5, flip=True, yaw=-8); D_['tri4'] = card('tri4', -4, sy(-4) + 6.0, 3.0, flip=True, yaw=6)
D_['tri3'] = card('tri3', 17, sy(17) + 9, 2.3, flip=True, yaw=-14); D_['anky'] = card('anky2', 25, sy(25) + 4.0, 1.9, yaw=10)
D_['trex'] = card('trex2', -15.5, sy(-15.5) + 7, 4.1, flip=True, yaw=5)
for i, (x, far, h) in enumerate(((30, 40, 3.9), (40, 46, 3.6), (52, 43, 3.8))): D_['ed%d' % i] = card('edmo1', x, sy(x) + far, h, flip=True, yaw=random.uniform(-10, 10))
D_['q1'] = card('quetz2', 14, 150, 5.2, z=42, pitch=58, yaw=-25); D_['q2'] = card('quetz2', 30, 190, 4.4, z=50, pitch=55, yaw=-18)

# ---------------------------------------------------------------- the second sun: fireball + its light
FB_AZ, FB_EL = rad(float(os.environ.get('FB_AZ', '-17'))), rad(float(os.environ.get('FB_EL', '13.5')))   # left of the view axis, above the horizon
fdir = Vector((math.sin(FB_AZ) * math.cos(FB_EL), math.cos(FB_AZ) * math.cos(FB_EL), math.sin(FB_EL)))
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0); fbo = bpy.context.object; bpy.ops.object.shade_smooth(); fbo.visible_shadow = False
mf = bpy.data.materials.new('fb'); mf.use_nodes = True; n = mf.node_tree.nodes; l = mf.node_tree.links
for x_ in list(n): n.remove(x_)
o_ = n.new('ShaderNodeOutputMaterial'); e_ = n.new('ShaderNodeEmission'); e_.inputs['Color'].default_value = (1.0, 0.93, 0.80, 1); l.new(e_.outputs[0], o_.inputs['Surface']); fbo.data.materials.append(mf); FB_E = e_.inputs['Strength']
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0); halo = bpy.context.object; bpy.ops.object.shade_smooth(); halo.visible_shadow = False
mh = bpy.data.materials.new('halo'); mh.use_nodes = True; n = mh.node_tree.nodes; l = mh.node_tree.links
for x_ in list(n): n.remove(x_)
o_ = n.new('ShaderNodeOutputMaterial'); eh = n.new('ShaderNodeEmission'); eh.inputs['Color'].default_value = (1.0, 0.80, 0.52, 1); th = n.new('ShaderNodeBsdfTransparent'); mxh = n.new('ShaderNodeMixShader'); lwh = n.new('ShaderNodeLayerWeight'); lwh.inputs['Blend'].default_value = 0.5
iv = n.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1.0; l.new(lwh.outputs['Facing'], iv.inputs[1]); pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 4.5; l.new(iv.outputs[0], pw.inputs[0])
ml = n.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = 0.55; l.new(pw.outputs[0], ml.inputs[0])
l.new(ml.outputs[0], mxh.inputs[0]); l.new(th.outputs[0], mxh.inputs[1]); l.new(eh.outputs[0], mxh.inputs[2]); l.new(mxh.outputs[0], o_.inputs['Surface']); halo.data.materials.append(mh); HALO_E = eh.inputs['Strength']
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=1.0, radius2=0.03, depth=1.0, end_fill_type='NOTHING'); tro = bpy.context.object; bpy.ops.object.shade_smooth(); tro.visible_shadow = False
mt = bpy.data.materials.new('trail'); mt.use_nodes = True; n = mt.node_tree.nodes; l = mt.node_tree.links
for x_ in list(n): n.remove(x_)
o_ = n.new('ShaderNodeOutputMaterial'); e2 = n.new('ShaderNodeEmission'); tr_ = n.new('ShaderNodeBsdfTransparent'); mx_ = n.new('ShaderNodeMixShader'); tct = n.new('ShaderNodeTexCoord'); sp_ = n.new('ShaderNodeSeparateXYZ'); l.new(tct.outputs['Object'], sp_.inputs[0])
za = n.new('ShaderNodeMath'); za.operation = 'ADD'; za.inputs[1].default_value = 0.5; l.new(sp_.outputs['Z'], za.inputs[0]); zp = n.new('ShaderNodeMath'); zp.operation = 'POWER'; zp.inputs[1].default_value = 0.45; l.new(za.outputs[0], zp.inputs[0])
e2.inputs['Color'].default_value = (1.0, 0.72, 0.38, 1); TR_E = e2.inputs['Strength']; l.new(zp.outputs[0], mx_.inputs[0]); l.new(e2.outputs[0], mx_.inputs[1]); l.new(tr_.outputs[0], mx_.inputs[2]); l.new(mx_.outputs[0], o_.inputs['Surface']); tro.data.materials.append(mt)
tdir = (fdir + Vector((-0.42, 0.05, 0.34))).normalized()     # the trail points back up the sky, away from the ground
tro.rotation_mode = 'QUATERNION'; tro.rotation_quaternion = tdir.to_track_quat('Z', 'Y')
ld = bpy.data.lights.new('fb_light', 'SUN'); ld.angle = rad(2.5); ld.color = (1.0, 0.86, 0.66); lo = bpy.data.objects.new('fb_light', ld); sc.collection.objects.link(lo); lo.rotation_euler = fdir.to_track_quat('Z', 'Y').to_euler()

# ---------------------------------------------------------------- camera
cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.clip_start = 0.1; cd.clip_end = 20000; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
def set_cam(pos, tgt, fov):
    fw = (tgt - pos).normalized(); up = Vector((0, 0, 1)); rt = fw.cross(up).normalized(); up2 = rt.cross(fw); cd.angle_y = rad(fov)
    co.matrix_world = Matrix(((rt.x, up2.x, -fw.x, pos.x), (rt.y, up2.y, -fw.y, pos.y), (rt.z, up2.z, -fw.z, pos.z), (0, 0, 0, 1)))
if SEA:
    for k_, o_ in D_.items(): o_.location = (0, 0, -900)
    nsy = lambda x: yc(x) - RIV_W
    D_['ed0'].location = (-30.0, nsy(-30) - 1.0, hgt(-30, nsy(-30) - 1.0) - 0.04); D_['ed1'].location = (-42.0, nsy(-42) - 2.2, hgt(-42, nsy(-42) - 2.2) - 0.04)
# ---------------- megatsunami wall (SHOT=wave): a long ridge of water with a foaming crest, far out, coming in
bmw = bmesh.new(); WNX, WNY = 400, 60; wv = []
for j in range(WNY + 1):
    for i in range(WNX + 1):
        u_ = i / WNX; v_ = j / WNY; x = -1.0 + 2.0 * u_; p = v_                    # p: 0 front foot .. 1 back
        z = math.exp(-((p - 0.42) / 0.26) ** 2) if p > 0.42 else math.exp(-((p - 0.42) / 0.085) ** 2) ** 0.8
        wv.append(bmw.verts.new((x, p - 0.42 + 0.9 * x * x, z)))
for j in range(WNY):
    for i in range(WNX):
        k = j * (WNX + 1) + i; bmw.faces.new((wv[k], wv[k + 1], wv[k + WNX + 2], wv[k + WNX + 1]))
wm = bpy.data.meshes.new('wave'); bmw.to_mesh(wm); bmw.free(); wave = bpy.data.objects.new('wave', wm); sc.collection.objects.link(wave)
for p_ in wm.polygons: p_.use_smooth = True
txw = bpy.data.textures.new('wn', 'CLOUDS'); txw.noise_scale = 0.06; txw.noise_depth = 5
dw = wave.modifiers.new('d', 'DISPLACE'); dw.texture = txw; dw.texture_coords = 'LOCAL'; dw.strength = 0.11; dw.mid_level = 0.5
mwv = bpy.data.materials.new('wavemat'); mwv.use_nodes = True; n = mwv.node_tree.nodes; l = mwv.node_tree.links; bwv = n['Principled BSDF']; tcv = n.new('ShaderNodeTexCoord'); spv = n.new('ShaderNodeSeparateXYZ'); l.new(tcv.outputs['Object'], spv.inputs[0])
nv = n.new('ShaderNodeTexNoise'); nv.inputs['Scale'].default_value = 1.0; nv.inputs['Detail'].default_value = 9; nv.inputs['Roughness'].default_value = 0.72; mpv = n.new('ShaderNodeMapping'); mpv.inputs['Scale'].default_value = (90.0, 30.0, 2.2); l.new(tcv.outputs['Object'], mpv.inputs['Vector']); l.new(mpv.outputs[0], nv.inputs['Vector'])
ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; l.new(nv.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 0.5; l.new(spv.outputs['Z'], ad.inputs[2])
rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0.70; rp.color_ramp.elements[0].color = (0.02, 0.05, 0.06, 1); rp.color_ramp.elements[1].position = 1.02; rp.color_ramp.elements[1].color = (0.82, 0.86, 0.88, 1); l.new(ad.outputs[0], rp.inputs[0])
l.new(rp.outputs[0], bwv.inputs['Base Color']); rr_ = n.new('ShaderNodeMapRange'); rr_.inputs['To Min'].default_value = 0.06; rr_.inputs['To Max'].default_value = 0.85; l.new(rp.outputs[0], rr_.inputs['Value']); l.new(rr_.outputs[0], bwv.inputs['Roughness'])
bpv = n.new('ShaderNodeBump'); bpv.inputs['Strength'].default_value = 1.0; bpv.inputs['Distance'].default_value = 0.08; l.new(nv.outputs[0], bpv.inputs['Height']); l.new(bpv.outputs[0], bwv.inputs['Normal'])
wave.data.materials.append(mwv); wave.location = (0, 0, -900)

# ---------------- falling streaks (glass rain / ash): two stacked sheets of thin crossed quads that scroll downward
def streaks(n, w, h, glow, seed):
    rnd = random.Random(seed); bmS = bmesh.new(); HB = 70.0
    for i in range(n):
        x = rnd.uniform(-70, 70); y = rnd.uniform(22, 150); z = rnd.uniform(0, HB)
        for dx, dy in ((w, 0), (0, w)):
            v = [bmS.verts.new((x - dx, y - dy, z)), bmS.verts.new((x + dx, y + dy, z)), bmS.verts.new((x + dx, y + dy, z + h)), bmS.verts.new((x - dx, y - dy, z + h))]; bmS.faces.new(v)
    me_ = bpy.data.meshes.new('streaks'); bmS.to_mesh(me_); bmS.free(); objs = []
    mm_ = bpy.data.materials.new('streak'); mm_.use_nodes = True; nn = mm_.node_tree.nodes; ll = mm_.node_tree.links
    for x_ in list(nn): nn.remove(x_)
    oo = nn.new('ShaderNodeOutputMaterial')
    if glow: ee = nn.new('ShaderNodeEmission'); ee.inputs['Color'].default_value = (1.0, 0.62, 0.28, 1); ee.inputs['Strength'].default_value = 30.0; ll.new(ee.outputs[0], oo.inputs['Surface']); val = ee.inputs['Strength']
    else: dd = nn.new('ShaderNodeBsdfDiffuse'); dd.inputs['Color'].default_value = (0.75, 0.75, 0.75, 1); ll.new(dd.outputs[0], oo.inputs['Surface']); val = None
    me_.materials.append(mm_)
    for k in range(2):
        o = bpy.data.objects.new('streaks%d' % k, me_); sc.collection.objects.link(o); o.visible_shadow = False; o.location = (0, 0, -900); objs.append(o)
    return objs, HB, val
def scroll(objs, HB, dist):
    z = -(dist % HB)
    objs[0].location = (0, 0, z); objs[1].location = (0, 0, z + HB)
RAIN = streaks(900, 0.012, 2.6, True, 5) if (TAN or RED) else None
ASH = streaks(5000, 0.035, 0.07, False, 9) if DEAD else None
if DEAD:
    GROUND_HUE.inputs['Saturation'].default_value = 0.08; GROUND_HUE.inputs['Value'].default_value = 2.2
    for m_ in bpy.data.materials:
        if m_.name in ('ground', 'water', 'streak') or m_.name.startswith('sil_') or not m_.use_nodes: continue
        nn = m_.node_tree.nodes; ll = m_.node_tree.links; pb = [x for x in nn if x.type == 'BSDF_PRINCIPLED']
        if not pb or not pb[0].inputs['Base Color'].links: continue
        src_ = pb[0].inputs['Base Color'].links[0].from_socket; hs = nn.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 0.10; hs.inputs['Value'].default_value = 0.55
        ll.new(src_, hs.inputs['Color']); ll.new(hs.outputs[0], pb[0].inputs['Base Color'])
BASE = {k: (o.location.copy(), o.rotation_euler.copy()) for k, o in D_.items()}

def setup(lf):
    ls = lf / 30.0; u = clamp(ls / (10.0 if HERD else DUR))
    cz = hgt(0, 19) + 2.0 + 0.2 * eio(u); set_cam(Vector((-1.0 + 1.4 * eio(u), 18.0 + 2.4 * u, cz)), Vector((1.5, 62.0, 4.6 + 0.8 * u)), 34.0)
    k = clamp((ls - 0.55) / (DUR - 0.55)); ke = k ** 1.6; on = clamp((ls - 0.55) / 0.3)
    if TAN:                                                  # Tanis: the river sloshes, a surge runs up the valley, then the glass starts to fall (13 s)
        u = clamp(ls / 13.0); cz = hgt(-6, 22) + 1.5; set_cam(Vector((-7.0 + 1.5 * u, 21.5, cz)), Vector((70.0, 41.0, 1.2 + 1.5 * u)), 40.0)
        for o_ in (fbo, halo, tro): o_.scale = (0.001,) * 3
        ld.energy = 0.0; amp = 0.85 * clamp(ls / 3.0); water.location = (0, 160, -0.62 + amp * math.sin(ls * 1.45) + 0.9 * clamp((ls - 6.0) / 4.0)); WATER_W.default_value = ls * 1.3; bwp.inputs['Strength'].default_value = 0.09 + 0.25 * clamp(ls / 4.0)
        wx = lerp(170.0, 62.0, clamp((ls - 3.0) / 5.5) ** 0.85); wave.rotation_euler = (0, 0, rad(90)); wave.location = (wx, yc(wx), -0.9); wave.scale = (26.0, 40.0, lerp(4.0, 7.0, clamp((ls - 4.2) / 3.0)) * (1.0 - 0.97 * eio(clamp((ls - 7.6) / 2.6))))
        g_ = clamp((ls - 9.3) / 2.0); WCOL.default_value = (1.0, lerp(1.0, 0.62, g_), lerp(1.0, 0.42, g_), 1); sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.3')) - 0.5 * g_
        if g_ > 0: scroll(RAIN[0], RAIN[1], (ls - 9.3) * 55.0)
        else:
            for o_ in RAIN[0]: o_.location = (0, 0, -900)
        for k_ in ('ed0', 'ed1', 'ed2', 'q1', 'q2'): D_[k_].location = (0, 0, -900)
        return
    if RED:                                                  # the sky glows: falling debris heats the upper air (16.6 s)
        u = clamp(ls / 16.6); cz = hgt(0, 19) + 2.0; set_cam(Vector((-3.0 + 2.0 * u, 18.0, cz)), Vector((2.0, 62.0, lerp(9.0, 14.0, eio(u)))), 42.0)
        for o_ in (fbo, halo, tro): o_.scale = (0.001,) * 3
        ld.energy = 0.0; k_ = eio(clamp(ls / 7.0)); WCOL.default_value = (1.0, lerp(0.9, 0.26, k_), lerp(0.85, 0.08, k_), 1); BGS.default_value = lerp(0.9, 1.7, k_) * (1 + 0.06 * math.sin(ls * 2.3))
        sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.3')) - 0.2; WATER_W.default_value = ls * 0.4; scroll(RAIN[0], RAIN[1], ls * 48.0); RAIN[2].default_value = lerp(18.0, 60.0, k_)
        for kname, amp in (('tri5', 2.4), ('tri4', 2.0), ('tri3', 1.6)):
            loc, rot = BASE[kname]; D_[kname].rotation_euler = (rot.x, rad(amp * 0.9), rot.z)
        return
    if DEAD:                                                 # the long winter: grey light, dead trees, ash coming down (10.5 s)
        u = clamp(ls / 10.5); cz = hgt(0, 19) + 1.8; set_cam(Vector((2.0 - 2.5 * u, 18.0 + 1.5 * u, cz)), Vector((0.0, 62.0, 5.0)), 36.0)
        for o_ in (fbo, halo, tro): o_.scale = (0.001,) * 3
        ld.energy = 0.0; wtint.blend_type = 'MIX'; sock(wtint.inputs, 'Factor_Float').default_value = 0.86; WCOL.default_value = (0.20, 0.20, 0.225, 1); BGS.default_value = 1.0; sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.3')) + 0.9
        WATER_W.default_value = ls * 0.15; scroll(ASH[0], ASH[1], ls * 2.2)
        for k_, o_ in D_.items(): o_.location = (0, 0, -900)
        return
    if SHOT == 'coast':                                      # the Gulf shore: a second sun falls to the horizon, then the flash (9.6 s)
        u = clamp(ls / 9.6); cz = hgt(0, 19) + 1.9; set_cam(Vector((-2.0 + 1.5 * u, 17.0 + 1.0 * u, cz)), Vector((-8.0, 80.0, 9.0 - 2.0 * u)), 40.0)
        el = rad(lerp(19.0, 0.8, u ** 1.25)); az = rad(lerp(-16.0, -6.0, u)); fd = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
        R = 3000.0; k2 = u ** 1.4; r_ = R * math.tan(rad(lerp(1.1, 3.6, k2)) / 2); fl = clamp((ls - 9.1) / 0.5)
        fbo.location = fd * R; fbo.scale = (r_, r_, r_); FB_E.default_value = lerp(600, 2600, k2)
        tdu = (fd + Vector((-0.30, -0.10, 0.52))).normalized(); tro.rotation_quaternion = tdu.to_track_quat('Z', 'Y'); Lt = R * math.tan(rad(lerp(12, 20, k2)))
        tro.location = fd * R + tdu * (Lt / 2); tro.scale = (r_ * 0.8, r_ * 0.8, Lt); TR_E.default_value = lerp(90, 320, k2)
        hr = r_ * lerp(3.0, 4.2, k2) * (1 + 4 * fl); halo.location = fd * (R * 0.98); halo.scale = (hr, hr, hr); HALO_E.default_value = lerp(1.6, 9.0, k2) * (1 + 2 * fl)
        lo.rotation_euler = fd.to_track_quat('Z', 'Y').to_euler(); ld.energy = lerp(0.5, 12.0, k2) * (1 + 1.5 * fl); WATER_W.default_value = ls * 0.35
        for i, kn in enumerate(('ed0', 'ed1')): D_[kn].rotation_euler = (BASE[kn][1].x, rad(lerp(-1.5, 2.0, eio(clamp((ls - 2.0 - i) / 1.0)))), BASE[kn][1].z)
        return
    if SHOT == 'wave':                                       # megatsunami: a wall of water climbs over the horizon and comes in (14 s)
        u = clamp(ls / 14.0); cz = hgt(0, 19) + 2.2; set_cam(Vector((1.0, 17.0, cz + 0.6 * u)), Vector((0.0, 90.0, cz + lerp(3.0, 13.0, eio(u)))), lerp(36.0, 40.0, u))
        for o_ in (fbo, halo, tro): o_.scale = (0.001,) * 3
        ld.energy = 0.0; WATER_W.default_value = ls * 0.6
        dist = lerp(4600.0, 1250.0, u ** 0.9); H = lerp(260.0, 640.0, eio(u)); wave.location = (0, dist, -0.8); wave.scale = (7000.0, lerp(1500.0, 1000.0, u), H)
        txw.noise_scale = 0.06; dw.strength = 0.11
        sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.3')) - 0.55 * u
        for kn in ('ed0', 'ed1'): D_[kn].location = (0, 0, -900)
        return
    if HERD:                                                 # calm morning, long lens, slow sideways track; no fireball
        on = 0.0; cz = hgt(0, 20) + 1.5; set_cam(Vector((-7.0 + 6.0 * u, 20.0, cz)), Vector((-2.0 + 5.0 * u, 62.0, 3.6)), 24.0)
    R = 3000.0; ang = rad(lerp(0.55, 3.4, ke)); r_ = R * math.tan(ang / 2)
    fbo.location = fdir * R; fbo.scale = (r_, r_, r_) if on > 0 else (0.001,) * 3; FB_E.default_value = lerp(120, 1400, ke) * on
    Lt = R * math.tan(rad(lerp(4, 11, ke))); tro.location = fdir * R + tdir * (Lt / 2); tro.scale = (r_ * 0.8, r_ * 0.8, Lt) if on > 0 else (0.001,) * 3; TR_E.default_value = lerp(25, 160, ke) * on
    halo.location = fdir * (R * 0.98); hr = r_ * lerp(3.4, 4.6, ke); halo.scale = (hr, hr, hr) if on > 0 else (0.001,) * 3; HALO_E.default_value = lerp(1.6, 9.0, ke) * on
    ld.energy = lerp(0.0, 11.0, ke) * on
    WATER_W.default_value = ls * 0.35
    lift = eio(clamp((ls - 2.3) / 0.7))                      # heads come up when the light changes
    for kname, amp in (('tri5', 2.4), ('tri4', 2.0), ('tri3', 1.6)):
        loc, rot = BASE[kname]; D_[kname].rotation_euler = (rot.x, rad(lerp(-amp + 0.4 * math.sin(ls * 2.1 + amp), amp * 0.9, lift)), rot.z)
    loc, rot = BASE['trex']; walk = (0.22 * ls - 3.0) if HERD else min(ls, 2.6); D_['trex'].location = (loc.x + 1.5 * walk, loc.y, loc.z + 0.05 * abs(math.sin(walk * 3.6))); D_['trex'].rotation_euler = (rot.x, rad(0.7 * math.sin(walk * 3.6) + 1.6 * lift), rot.z)
    for i in range(3):
        loc, rot = BASE['ed%d' % i]; D_['ed%d' % i].location = (loc.x + 0.9 * ls, loc.y, loc.z + 0.03 * abs(math.sin(ls * 3 + i)))
    for kname, v in (('q1', 9.0), ('q2', 7.0)):
        loc, rot = BASE[kname]; D_[kname].location = (loc.x + v * ls, loc.y + 2 * ls, loc.z + 0.8 * math.sin(ls * 1.1)); D_[kname].rotation_euler = (rot.x + rad(3 * math.sin(ls * 0.9)), rot.y, rot.z)

os.makedirs(OUT, exist_ok=True)
for lf in frames:
    t1_ = time.time(); setup(lf); sc.render.filepath = os.path.join(OUT, ({'herd': 'h_%04d.png', 'coast': 'c_%04d.png', 'wave': 'w_%04d.png', 'tanis': 't_%04d.png', 'redsky': 'r_%04d.png', 'dead': 'd_%04d.png'}.get(SHOT, 'f_%04d.png')) % (lf + OFF)); bpy.ops.render.render(write_still=True)
    print('FRAME', lf, 'SECONDS', round(time.time() - t1_, 1), flush=True)
