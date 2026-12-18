# WORLD WAR 3 film - photoreal weapon shots. usage: SHOT=launch|swarm|b2|bunker|tomahawk VAR=A|B T=<sec> python3 ww3.py <frames> <outdir> <resx> <resy> <samples> <assetdir>
# Stills: frames "0" renders the start frame at T (default per shot). Animation: frames "0-119" -> t = T0 + f/30.
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from o7lib import *
a = sys.argv; FR, OUT, RX, RY, SPP, AD = a[-6], a[-5], int(a[-4]), int(a[-3]), int(os.environ.get('SPP', a[-2])), a[-1]
SHOT = os.environ.get('SHOT', 'launch'); VAR = os.environ.get('VAR', 'A'); E = lambda k, d: float(os.environ.get(k, d))
frames = []
for part in FR.split(','):
    if '-' in part: x, y = part.split('-'); frames += list(range(int(x), int(y) + 1))
    elif part.strip(): frames.append(int(part))
rng = random.Random(11); os.makedirs(OUT, exist_ok=True)
NIGHT = SHOT in ('swarm', 'tomahawk', 'bunker', 'hall')
sc = setup(RX, RY, SPP, expo=E('EXPO', {'launch': -0.3, 'swarm': 1.3, 'b2': -0.9, 'bunker': 0.0, 'tomahawk': 1.2, 'hall': 0.2}[SHOT]))
SKYN = os.environ.get('SKY', {'launch': 'syferfontein_0d_clear_puresky', 'b2': 'qwantani_dawn_puresky'}.get(SHOT, 'qwantani_dawn_puresky'))
bg, skymap = sky(sc, os.path.join(AD, SKYN + '.hdr'), E('SUNROT', {'launch': 40, 'b2': -126, 'swarm': 205}.get(SHOT, 0)), E('SKYSTR', {'launch': 0.9, 'swarm': 0.014, 'b2': 0.75, 'bunker': 0.02, 'tomahawk': 0.010, 'hall': 0.0}[SHOT]),
                 tint=((0.55, 0.68, 1.0) if NIGHT else (1, 1, 1)))

def lamp(kind, loc, energy, col=(1, 1, 1), size=1.0, look=None, **kw):
    bpy.ops.object.light_add(type=kind, location=loc); o = bpy.context.object; o.data.energy = energy; o.data.color = col
    if kind == 'AREA': o.data.size = size
    if kind == 'SUN': o.data.angle = rad(size)
    if kind == 'POINT': o.data.shadow_soft_size = size
    if look is not None: o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    for k, v in kw.items(): setattr(o, k, v)
    return o
def sun(az, el, energy, col=(1, 1, 1), ang=1.0):
    d = Vector((math.cos(rad(el)) * math.cos(rad(az)), math.cos(rad(el)) * math.sin(rad(az)), math.sin(rad(el))))   # direction TO the sun
    return lamp('SUN', (0, 0, 0), energy, col, ang, look=tuple(-d))
def revolve(name, prof, mat, segs=32, axis='y'):
    """Body of revolution. prof: [(station, radius)] nose -> tail along +axis (station decreasing = further back)."""
    bm = bmesh.new(); rings = []
    for s, r in prof: rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / segs), s, r * math.sin(2 * math.pi * k / segs))) for k in range(segs)])
    for A, B in zip(rings, rings[1:]):
        for k in range(segs): bm.faces.new((A[k], B[k], B[(k + 1) % segs], A[(k + 1) % segs]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat); o.modifiers.new('e', 'EDGE_SPLIT').split_angle = rad(40); return o
def plate(name, pts, th, mat):
    """Thin plate from an outline in the local XY plane (fins, wings)."""
    bm = bmesh.new(); vs = [bm.verts.new((x, y, -th / 2)) for x, y in pts]; f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, th)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL'); b.width = th * 0.35; b.segments = 2; return o
def paint(name, col, rough=0.42, metal=0.0, wear=0.5, scale=3.0):
    """Painted metal with soft dirt / wear so nothing reads as flat CG."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.65; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 0.06, 1); L.new(tc.outputs['Object'], mp.inputs['Vector']); st = N.new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value = scale * 5; st.inputs['Detail'].default_value = 4; L.new(mp.outputs[0], st.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; sock(mx.inputs, 'A_Color').default_value = (*[c * (1 - 0.45 * wear) for c in col], 1); sock(mx.inputs, 'B_Color').default_value = (*[min(1, c * (1 + 0.25 * wear)) for c in col], 1)
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.use_clamp = True; L.new(nz.outputs[0], ad.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 0.35; L.new(st.outputs[0], mu.inputs[0]); su = N.new('ShaderNodeMath'); su.operation = 'SUBTRACT'; L.new(ad.outputs[0], su.inputs[0]); L.new(mu.outputs[0], su.inputs[1])
    L.new(nz.outputs[0], sock(mx.inputs, 'Factor_Float')); L.new(sock(mx.outputs, 'Result_Color'), b.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough * 0.75; rr.inputs['To Max'].default_value = min(1, rough * 1.5); L.new(st.outputs[0], rr.inputs['Value']); L.new(rr.outputs[0], b.inputs['Roughness']); b.inputs['Metallic'].default_value = metal
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.05; bp.inputs['Distance'].default_value = 0.02; L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def flame(name, length, r, strength=220.0, col=(1.0, 0.55, 0.2)):
    o = revolve(name, [(0, r * 0.55), (-length * 0.25, r), (-length * 0.6, r * 0.7), (-length, 0.02)], None or bpy.data.materials.new(name), 20)
    m = o.data.materials[0]; m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for x in list(N): N.remove(x)
    out = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); t = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -length; mr.inputs['From Max'].default_value = 0.0; L.new(sp.outputs['Y'], mr.inputs['Value'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*col, 1); cr.color_ramp.elements[1].color = (1, 0.95, 0.85, 1); L.new(mr.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], e.inputs['Color'])
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6; L.new(mr.outputs[0], pw.inputs[0]); ms = N.new('ShaderNodeMath'); ms.operation = 'MULTIPLY'; ms.inputs[1].default_value = strength; L.new(pw.outputs[0], ms.inputs[0]); L.new(ms.outputs[0], e.inputs['Strength'])
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35; iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1.0; L.new(lw.outputs['Facing'], iv.inputs[1]); al = N.new('ShaderNodeMath'); al.operation = 'MULTIPLY'; L.new(iv.outputs[0], al.inputs[0]); L.new(mr.outputs[0], al.inputs[1])
    L.new(al.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])
    o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def aim(o, d, up='Z'):
    o.rotation_euler = Vector(d).to_track_quat('Y', up).to_euler()
def dunes(x, y, amp=6.0):
    return amp * (0.55 * math.sin(x * 0.011 + 0.6 * math.sin(y * 0.006)) + 0.35 * math.sin(y * 0.017 + x * 0.004 + 1.3) + 0.18 * math.sin(x * 0.043 + y * 0.031))

# ====================================================================================================== LAUNCH (Yemen, day)
def ballistic(name='bm'):
    body = paint(name + '_b', (0.78, 0.74, 0.62), 0.45, wear=0.7, scale=1.2); dark = paint(name + '_d', (0.10, 0.10, 0.10), 0.5); red = paint(name + '_r', (0.45, 0.05, 0.04), 0.5)
    L_, R_ = 11.5, 0.44
    o = revolve(name, [(L_, 0.01), (L_ - 0.5, 0.13), (L_ - 1.4, 0.27), (L_ - 2.6, 0.38), (L_ - 3.3, R_), (0.4, R_), (0.25, R_ * 1.03), (0.0, R_ * 0.9)], body, 40)
    kids = [revolve(name + '_band', [(L_ - 3.35, R_ * 1.004), (L_ - 3.75, R_ * 1.004)], red, 40), revolve(name + '_band2', [(3.0, R_ * 1.004), (2.6, R_ * 1.004)], dark, 40), revolve(name + '_noz', [(0.0, R_ * 0.62), (-0.35, R_ * 0.78)], dark, 24)]
    for k in range(4):
        f = plate(name + '_fin%d' % k, [(0, 0.05), (0, 1.5), (0.75, 0.55), (0.75, 0.05)], 0.035, body); f.rotation_euler = (0, rad(90 * k), 0); f.location = (R_ * 0.96 * math.cos(rad(90 * k)), 0, -R_ * 0.96 * math.sin(rad(90 * k))); kids.append(f)
    for k_ in kids: k_.parent = o
    return o, L_
if SHOT == 'launch':
    t0 = E('T', 1.5)
    gr = ground(AD, tex='sandy_gravel_02', size=2600, scale=0.3, tint=(0.82, 0.70, 0.55), n=200, hfun=lambda x, y: dunes(x, y, 2.0) + 120 * clamp((math.hypot(x, y - 200) - 700) / 700) ** 1.5 * (0.6 + 0.4 * math.sin(x * 0.004 + 1) * math.sin(y * 0.005)))
    sun(70, 34, 4.2, (1.0, 0.93, 0.82), 1.2); haze((5000, 5000, 900), (0, 0, 449.5), density=0.00003, col=(0.95, 0.88, 0.78), aniso=0.6)
    # launcher truck (simple, mostly hidden in dust)
    olive = paint('olive', (0.30, 0.29, 0.20), 0.6, wear=0.9); tb = box('tel', (2.8, 11.0, 1.5), (0, -3.0, 1.55), olive, bevel=0.08); box('cab', (2.7, 2.6, 2.2), (0, 3.3, 1.9), olive, bevel=0.15)
    for wy in (-7, -5, -1, 2.5):
        for sx in (-1, 1): cyl('w', 0.62, 0.5, (sx * 1.35, wy, 0.62), mat_basic('tyre', (0.03, 0.03, 0.03), 0.9), rot=(0, rad(90), 0))
    box('rail', (0.5, 0.5, 9.5), (0, -7.6, 6.2), olive)
    def state(t):
        h = 1.6 + 0.5 * 26.0 * max(0, t) ** 2
        return Vector((0, -7.6 + 0.02 * h, h)), Vector((0, 0.03, 1)).normalized()
    M, ML = ballistic()
    def pose(t):
        p, d = state(t); M.location = p; aim(M, d)
    pose(t0); fl = flame('fl', 9.0, 0.5, 260.0); fl.parent = M; fl.location = (0, -0.3, 0)
    pl = lamp('POINT', (0, -1.5, 0), 60000, (1.0, 0.6, 0.3), 0.6); pl.parent = M
    def build(t):
        for o in [o for o in bpy.data.objects if o.name.startswith('trl') or o.name.startswith('dst')]: bpy.data.objects.remove(o, do_unlink=True)
        p, d = state(t); tail = p - d * 0.6
        if t > 0.05:
            z = 1.5; k = 0
            while z < tail.z - 1.0:
                age = (tail.z - z) / max(1.0, tail.z); r = 1.0 + 3.2 * age ** 0.8 + 0.5 * math.sin(k * 1.7)
                for o_ in puff('trl%d' % k, (0.35 * math.sin(k * 0.9) * (1 + 3 * age), -7.6 + 0.3 * math.cos(k * 1.3) * (1 + 3 * age), z), r, seed=k, lit=(0.96, 0.93, 0.88)): o_.name = 'trl%d' % k
                z += r * 0.75; k += 1
        g = min(1.0, t / 1.2)
        dust_cloud('dst0', (0, -7.6, 2.0), (12 + 16 * g, 12 + 16 * g, 3.5 + 4 * g), density=0.035, col=(0.93, 0.84, 0.70), nscale=2.2)
    build(t0)
    CAMS = {'A': dict(loc=(26, -44, 1.6), lens=24, look=lambda t: state(t)[0] * 0.55 + Vector((0, -7.6, 3)) * 0.45),
            'B': dict(loc=(-150, -210, 6.0), lens=85, look=lambda t: state(t)[0] * 0.8 + Vector((0, -7.6, 4)) * 0.2)}[VAR]
    cam = camera(sc, CAMS['loc'], tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        pose(t); build(t); d = Vector(CAMS['look'](t)) - Vector(CAMS['loc']); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== SWARM (night desert, Shahed drones)
def shahed(name='sh'):
    skin = paint(name + '_s', (0.62, 0.60, 0.52), 0.55, wear=0.6, scale=2.5); dark = mat_basic(name + '_k', (0.02, 0.02, 0.02), 0.5)
    fus = revolve(name, [(1.75, 0.01), (1.6, 0.12), (1.2, 0.24), (0.3, 0.30), (-1.2, 0.27), (-1.6, 0.20), (-1.75, 0.16)], skin, 24)
    w = plate(name + '_w', [(0, 1.35), (1.25, -1.05), (1.25, -1.6), (-1.25, -1.6), (-1.25, -1.05)], 0.11, skin); w.parent = fus; w.location = (0, 0, -0.02)
    for sx in (-1, 1):
        f = plate(name + '_f', [(-0.42, 0.0), (0.42, 0.0), (0.3, -0.55), (-0.3, -0.55)], 0.03, skin); f.parent = fus; f.rotation_euler = (rad(90), 0, rad(90)); f.location = (sx * 1.25, -1.05, 0.0)
        f.rotation_euler = (0, rad(90), 0); f.location = (sx * 1.25, -1.0, 0.0)
    pr = cyl(name + '_p', 0.42, 0.012, (0, -1.80, 0), mat_basic(name + '_pm', (0.05, 0.05, 0.05), 0.4, alpha=0.22), rot=(rad(90), 0, 0)); pr.parent = fus; pr.visible_shadow = False
    eg = cyl(name + '_e', 0.13, 0.3, (0, -1.6, 0.0), dark, rot=(rad(90), 0, 0)); eg.parent = fus
    return fus
if SHOT == 'swarm':
    t0 = E('T', 1.0)
    gr = ground(AD, tex='sandy_gravel_02', size=5000, scale=0.25, tint=(0.80, 0.68, 0.52), n=260, hfun=lambda x, y: dunes(x, y, 9.0) + dunes(x * 3.1, y * 2.7, 1.2))
    sun(150, 16, 0.55, (0.66, 0.76, 1.0), 2.0); sun(-10, 24, 0.05, (0.8, 0.8, 1.0), 8.0)                       # moon, ahead-left: rim light on the airframes, long dune shadows
    haze((9000, 9000, 700), (0, 2000, 349.0), density=0.00010, col=(0.55, 0.66, 0.9), aniso=0.7)
    V = 52.0; slots = [(0, 0, 0), (-9, -14, 1.5), (10, -17, -1.0), (-21, -31, 2.5), (22, -36, 0.8), (-6, -44, 3.2), (33, -58, 2.0), (-35, -62, 0.5), (4, -78, 4.0), (-17, -95, 1.2), (48, -90, 3.5), (-52, -104, 2.2), (21, -118, 1.0)]
    slots = [(x * 0.62, y * 0.36, z * 0.8) for x, y, z in slots]; D = [shahed('sh%d' % i) for i in range(len(slots))]
    def pose(t):
        for i, (o, (sx, sy, sz)) in enumerate(zip(D, slots)):
            y = sy + V * t; x = sx + 1.2 * math.sin(t * 0.7 + i); z = 46 + sz + dunes(x, y, 2.0) * 0.3 + 0.6 * math.sin(t * 1.1 + i * 2.1)
            o.location = (x, y, z); o.rotation_euler = (rad(1.5 * math.sin(t * 0.9 + i)), rad(4 * math.sin(t * 0.7 + i)), rad(1.2 * math.sin(t * 0.5 + i * 1.7)))
    pose(t0)
    nsm = smoke_surface(lit=(0.75, 0.80, 0.95), shade=(0.20, 0.25, 0.38), z_lit=(500.0, 6000.0), strength=0.5, key='night', nscale=0.004, soft=1.5)
    def build(t):
        for o in [o for o in bpy.data.objects if o.name.startswith('trl')]: bpy.data.objects.remove(o, do_unlink=True)
        for k in range(6):
            r_ = random.Random(40 + k); x0 = r_.uniform(-9000, 9000); y0 = r_.uniform(9000, 16000); pr = clamp(0.25 + 0.08 * k + t * 0.035 * (1 + k % 3), 0, 0.97)
            rocket_trail('trl%d' % k, (x0, y0, 0), (x0 - 9000 + r_.uniform(-2000, 2000), y0 + r_.uniform(-3000, 3000), 16000), (x0 - 2500, y0, 9000), progress=pr, r0=16, r1=42, seed=k, glow=True, segs=40, mat=nsm)
    build(t0)
    lead = lambda t: Vector(D[0].location)
    CAMS = {'A': dict(pos=lambda t: Vector((9.5, -53 + V * t, 50.4)), look=lambda t: Vector((-3, 30 + V * t, 49.0)), lens=28),
            'B': dict(pos=lambda t: Vector((16.5, -9.5 + V * t * 0.992, 45.6)), look=lambda t: Vector((-3, -7.5 + V * t, 47.2)), lens=52)}[VAR]
    cam = camera(sc, tuple(CAMS['pos'](t0)), tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        pose(t); build(t); cam.location = CAMS['pos'](t); cam.rotation_euler = (CAMS['look'](t) - CAMS['pos'](t)).to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== B-2 + GBU-57 (above the clouds)
def gbu57(name='mop'):
    body = paint(name + '_b', (0.16, 0.19, 0.17), 0.5, wear=0.5, scale=2.0); yel = paint(name + '_y', (0.62, 0.50, 0.06), 0.5); dark = paint(name + '_d', (0.07, 0.07, 0.07), 0.5)
    o = revolve(name, [(3.1, 0.02), (2.85, 0.16), (2.3, 0.31), (1.6, 0.39), (1.0, 0.40), (-2.2, 0.40), (-2.7, 0.33), (-3.1, 0.30)], body, 36)
    b1 = revolve(name + '_band', [(1.45, 0.402), (1.3, 0.402)], yel, 36); b1.parent = o
    for k in range(4):                                      # lattice (grid) tail fins
        g = bpy.data.objects.new(name + '_g%d' % k, None); sc.collection.objects.link(g); g.parent = o; g.rotation_euler = (0, rad(45 + 90 * k), 0)
        for i in range(5): bx = box('gf', (0.03, 0.34, 0.74), (0.42 + i * 0.165, -2.72, 0), dark); bx.parent = g; bx.rotation_euler = (0, 0, 0)
        for j in range(5): by = box('gf', (0.70, 0.34, 0.03), (0.75, -2.72, -0.36 + j * 0.18), dark); by.parent = g
    return o
def b2(name='b2'):
    skin = paint(name + '_s', (0.035, 0.038, 0.043), 0.38, metal=0.3, wear=0.35, scale=0.35); dark = mat_basic(name + '_k', (0.006, 0.006, 0.006), 0.8)
    HS = 26.2; TE = [(0, -10.4), (3.9, -5.0), (8.1, -7.5), (12.9, -2.7), (22.6, -8.4), (26.2, -4.6)]
    def yte(x):
        for (x0, y0), (x1, y1) in zip(TE, TE[1:]):
            if x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
        return TE[-1][1]
    yle = lambda x: 10.5 - (10.5 + 4.6) * x / HS
    def th(x): return 0.10 + 0.95 * (1 - x / HS) ** 1.3 + 1.75 * math.exp(-(x / 3.4) ** 2) + 0.55 * math.exp(-((x - 5.6) / 1.5) ** 2)
    af = lambda c: 2.6 * (c ** 0.5) * (1 - c) ** 1.05 + 0.02
    bm = bmesh.new(); NX, NC = 72, 26; top = {}; bot = {}
    for i in range(-NX, NX + 1):
        x = HS * abs(i) / NX; sx = (1 if i >= 0 else -1) * x; le, te = yle(x), yte(x)
        for j in range(NC + 1):
            c = (1 - math.cos(math.pi * j / NC)) / 2; y = le + (te - le) * c; z = th(x) * af(c) * (0.35 if abs(i) == NX else 1)
            top[i, j] = bm.verts.new((sx, y, z * 0.62)); bot[i, j] = bm.verts.new((sx, y, -z * 0.42)) if 0 < j < NC and abs(i) < NX else top[i, j]
    for i in range(-NX, NX):
        for j in range(NC):
            bm.faces.new((top[i, j], top[i + 1, j], top[i + 1, j + 1], top[i, j + 1]))
            q = [bot[i, j], bot[i, j + 1], bot[i + 1, j + 1], bot[i + 1, j]]; q = [v for k, v in enumerate(q) if v not in q[:k]]
            if len(q) >= 3 and len({top[i, j], top[i + 1, j], top[i + 1, j + 1], top[i, j + 1]} & set(q)) < len(q): bm.faces.new(q)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(skin)
    for p in me.polygons: p.use_smooth = True
    for sx in (-1, 1):                                      # open weapon bays + doors, engine exhaust slots, cockpit glass
        bay = box(name + '_bay', (2.0, 6.4, 0.5), (sx * 1.35, -0.6, -0.86), dark); bay.parent = o
        for dx in (-1.02, 1.02): d = box(name + '_door', (0.06, 6.3, 1.1), (sx * 1.35 + dx, -0.6, -1.5), skin, rot=(0, rad(8 * (1 if dx > 0 else -1)), 0)); d.parent = o
        ex = box(name + '_ex', (2.6, 2.2, 0.05), (sx * 5.6, -4.6, 0.62), dark, rot=(rad(4), 0, 0)); ex.parent = o
    gl = box(name + '_gl', (2.2, 1.5, 0.5), (0, 6.3, 1.18), mat_basic(name + '_g', (0.01, 0.015, 0.02), 0.08, metal=0.6), rot=(rad(-16), 0, 0), bevel=0.2); gl.parent = o
    return o
if SHOT == 'b2':
    t0 = E('T', 1.2); ALT = 12000.0
    sun(-36 + 180, 5.5, 3.2, (1.0, 0.72, 0.46), 1.0)       # low sun ahead-right: warm rim on the bomber, long light across the cloud tops
    # cloud deck: displaced sheet with soft translucent shading, far below
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=420, y_subdivisions=420, size=120000, location=(0, 30000, ALT - 1500)); cd = bpy.context.object
    for nm, sz, st in (('c1', 9000, 1500), ('c2', 2600, 520), ('c3', 700, 150)):
        tx = bpy.data.textures.new(nm, 'CLOUDS'); tx.noise_scale = sz; tx.noise_depth = 4; md = cd.modifiers.new(nm, 'DISPLACE'); md.texture = tx; md.strength = st; md.texture_coords = 'GLOBAL'
    for p in cd.data.polygons: p.use_smooth = True
    cm = bpy.data.materials.new('cloud'); cm.use_nodes = True; cb = cm.node_tree.nodes['Principled BSDF']; cb.inputs['Base Color'].default_value = (0.93, 0.93, 0.95, 1); cb.inputs['Roughness'].default_value = 1.0
    cb.inputs['Subsurface Weight'].default_value = 1.0; cb.inputs['Subsurface Radius'].default_value = (900, 900, 900); cb.inputs['Subsurface Scale'].default_value = 1.0; cd.data.materials.append(cm)
    pass
    B = b2(); V = 210.0
    Mp = gbu57()
    if VAR == 'C': B.location = (0, -90000, 0); B.hide_render = True
    def bpos(t): return Vector((0, 70 * t, ALT - 250 - 150 * t))
    def pose(t):
        if VAR == 'C':
            Mp.location = bpos(t); Mp.rotation_euler = (rad(-64 + 1.5 * math.sin(t * 2.2)), rad(8 * t), rad(2 * math.sin(t * 1.7))); return
        B.location = (0, V * t, ALT); B.rotation_euler = (rad(1.5), rad(1.2 * math.sin(t * 0.6)), 0)
        td = max(0.0, t - 0.25); drop = 0.5 * 9.81 * td * td
        Mp.location = (1.35, V * t - 0.6 - 0.9 * td * td, ALT - 1.6 - drop); Mp.rotation_euler = (rad(-min(28, 9 * td * td)), 0, rad(6 * td))
    pose(t0)
    CAMS = {'A': dict(pos=lambda t: Vector((-17, V * t - 30, ALT - 15.5)), look=lambda t: Vector((3.5, V * t + 5.0, ALT - 3.2 - 0.35 * 9.81 * max(0, t - 0.25) ** 2)), lens=27),
            'C': dict(pos=lambda t: bpos(t) + Vector((13.5 - 0.9 * t, 4.0 - 1.0 * t, -1.4 + 0.3 * t)), look=lambda t: bpos(t) + Vector((0, 0.3, -0.5)), lens=38),
            'B': dict(pos=lambda t: Vector((64, V * t + 16, ALT - 9.0)), look=lambda t: Vector((0, V * t - 0.5, ALT - 2.5 - 0.3 * 9.81 * max(0, t - 0.25) ** 2)), lens=50)}[VAR]
    cam = camera(sc, tuple(CAMS['pos'](t0)), tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        pose(t); cam.location = CAMS['pos'](t); cam.rotation_euler = (CAMS['look'](t) - CAMS['pos'](t)).to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== BUNKER cutaway (mountain, night)
if SHOT == 'bunker':
    t0 = E('T', 1.1); DEPTH = 82.0
    rock = bpy.data.materials.new('rock'); rock.use_nodes = True; N = rock.node_tree.nodes; L = rock.node_tree.links; rb = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.012, 0.012, 0.16); mp.inputs['Rotation'].default_value = (0, rad(7), 0); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.0; n1.inputs['Detail'].default_value = 12; n1.inputs['Roughness'].default_value = 0.7; L.new(mp.outputs[0], n1.inputs['Vector'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 0.35; n2.inputs['Detail'].default_value = 10; n2.inputs['Roughness'].default_value = 0.75; L.new(tc.outputs['Object'], n2.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = 0.3; e[0].color = (0.055, 0.045, 0.038, 1); e[1].position = 0.72; e[1].color = (0.34, 0.27, 0.21, 1); m3 = e.new(0.5); m3.color = (0.17, 0.14, 0.115, 1); L.new(n1.outputs[0], cr.inputs[0])
    mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; sock(mm.inputs, 'Factor_Float').default_value = 0.6; L.new(cr.outputs[0], sock(mm.inputs, 'A_Color')); L.new(n2.outputs[0], sock(mm.inputs, 'B_Color')); L.new(sock(mm.outputs, 'Result_Color'), rb.inputs['Base Color'])
    rb.inputs['Roughness'].default_value = 0.92; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.9; bp.inputs['Distance'].default_value = 0.6; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], rb.inputs['Normal'])
    surf = lambda x: 22 * math.exp(-((x + 30) / 95) ** 2) + 6 * math.sin(x * 0.045) + 2.2 * math.sin(x * 0.13 + 1) - 8
    bm = bmesh.new(); xs = [-260 + i * 4 for i in range(131)]; front = [bm.verts.new((x, 0, surf(x))) for x in xs] + [bm.verts.new((260, 0, -190)), bm.verts.new((-260, 0, -190))]
    f = bm.faces.new(front); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 420, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('mtn'); bm.to_mesh(me); bm.free(); mt = bpy.data.objects.new('mtn', me); sc.collection.objects.link(mt); me.materials.append(rock)
    def cutter(name, size, loc):
        c = box(name, size, loc); c.display_type = 'WIRE'; c.hide_render = True; md = mt.modifiers.new(name, 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'; return c
    HZ = -DEPTH; cutter('hall', (74, 30, 10), (0, 14.9, HZ + 5)); cutter('tun', (5.5, 30, 5), (-70, 14.9, HZ + 2.5)); cutter('tun2', (64, 5, 5), (-40.5, 5, HZ + 2.5)) if False else None
    conc = paint('conc', (0.42, 0.41, 0.39), 0.8, wear=0.8, scale=0.6); box('floor', (74, 30, 0.3), (0, 15, HZ + 0.15), conc); box('ceil', (74, 30, 0.25), (0, 15, HZ + 9.9), conc); box('back', (74, 0.3, 10), (0, 29.8, HZ + 5), conc)
    steel = paint('steel', (0.62, 0.64, 0.66), 0.28, metal=0.9, wear=0.3, scale=6)
    for i in range(34):
        for j in range(5):
            x = -34 + i * 2.05; y = 4.0 + j * 4.6; c = cyl('cf', 0.3, 3.4, (x, y, HZ + 2.0), steel); cyl('cfc', 0.36, 0.22, (x, y, HZ + 3.75), conc)
        if i % 2 == 0: box('pipe', (0.12, 22, 0.12), (-34 + i * 2.05, 14, HZ + 4.4), steel)
    for i in range(9): lamp('AREA', (-32 + i * 8, 12, HZ + 9.6), 420, (1.0, 0.86, 0.66), 5.0, look=(-32 + i * 8, 12, HZ))
    lamp('AREA', (0, -200, 60), 900000, (0.60, 0.72, 1.0), 260.0, look=(0, 0, -50))                 # cool fill on the cut face
    sun(60, 30, 0.35, (0.62, 0.74, 1.0), 2.0)
    XB = 6.0; Mp = gbu57(); Mp.scale = (2.2, 2.2, 2.2)                                                  # slightly oversized so it reads at this scale
    VB = 300.0; ztop = surf(XB)
    def zb(t): return ztop - 6 - 46.0 * max(0, t)
    shaft = None
    def build(t):
        global shaft
        for o in [o for o in bpy.data.objects if o.name.startswith('shf') or o.name.startswith('dst') or o.name.startswith('gl_')]: bpy.data.objects.remove(o, do_unlink=True)
        z = zb(t); h = ztop - z + 2
        s = box('shf', (3.2, 2.2, h), (XB, 0.9, z + h / 2 - 1), mat_basic('shaftm', (0.012, 0.01, 0.009), 1.0)); s.visible_shadow = False
        g, _ = mat_emit('gl_m', (1.0, 0.36, 0.10), 5.0); hb = box('gl_h', (1.2, 0.4, 6.0), (XB, -0.05, z + 11.0), g); hb.visible_shadow = False
        dust_cloud('dst0', (XB, 4, ztop + 14), (26, 20, 22), density=0.10, col=(0.62, 0.52, 0.42), nscale=2.4)
        dust_cloud('dst1', (XB, 0.5, z + 9), (3.4, 2.2, 11), density=0.55, col=(0.50, 0.42, 0.34), nscale=3.0)
    def pose(t):
        Mp.location = (XB, -0.2, zb(t)); aim(Mp, (0, 0, -1), up='X')
    pose(t0); build(t0); lamp('POINT', (XB, -3, ztop + 6), 90000, (1.0, 0.55, 0.25), 2.0)
    CAMS = {'A': dict(pos=lambda t: Vector((-10 + 3 * t, -118, -40)), look=lambda t: Vector((2, 0, -48)), lens=30),
            'B': dict(pos=lambda t: Vector((-46 + 2 * t, -84, HZ - 4)), look=lambda t: Vector((2, 0, -52)), lens=30)}[VAR]
    cam = camera(sc, tuple(CAMS['pos'](t0)), tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        pose(t); build(t); cam.location = CAMS['pos'](t); cam.rotation_euler = (CAMS['look'](t) - CAMS['pos'](t)).to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== HALL (inside the mountain)
if SHOT == 'hall':
    t0 = E('T', 1.3); Lh, Wh, Hh = 150.0, 22.0, 8.5
    conc = paint('conc', (0.36, 0.35, 0.33), 0.72, wear=0.9, scale=0.35); floor_m = paint('floor', (0.20, 0.21, 0.22), 0.16, wear=0.6, scale=0.5); steel = paint('steel', (0.70, 0.72, 0.74), 0.20, metal=0.95, wear=0.12, scale=0.8)
    yel = paint('yel', (0.62, 0.48, 0.05), 0.5, wear=0.7); dk = mat_basic('dk', (0.02, 0.02, 0.02), 0.6)
    box('fl', (Wh, Lh, 0.3), (0, Lh / 2, -0.15), floor_m); box('cl', (Wh, Lh, 0.4), (0, Lh / 2, Hh + 0.2), conc); box('wl', (0.4, Lh, Hh), (-Wh / 2, Lh / 2, Hh / 2), conc); box('wr', (0.4, Lh, Hh), (Wh / 2, Lh / 2, Hh / 2), conc); box('end', (Wh, 0.4, Hh), (0, Lh, Hh / 2), conc); box('bk', (Wh, 0.4, Hh), (0, -6, Hh / 2), conc)
    for k in range(int(Lh / 7.5)):                         # ribs, ceiling lights, cable trays
        y = 4 + k * 7.5; box('rib', (Wh, 0.5, 0.6), (0, y, Hh - 0.3), conc); box('pl', (0.5, 0.5, Hh), (-Wh / 2 + 0.45, y, Hh / 2), conc); box('pr', (0.5, 0.5, Hh), (Wh / 2 - 0.45, y, Hh / 2), conc)
        for sx in (-5.2, 0.0, 5.2):
            g, _ = mat_emit('tube%d' % (k % 3), (1.0, 0.93, 0.82), 9.0); tb = box('tube', (0.16, 2.6, 0.08), (sx, y + 3.6, Hh - 0.75), g); tb.visible_shadow = False
            pass
    for k in range(int(Lh / 15) + 1): lamp('AREA', (0, 6 + k * 15, Hh - 0.9), 700, (1.0, 0.90, 0.76), 12.0, look=(0, 6 + k * 15, 0))
    for sx in (-8.9, 8.9): box('tray', (0.9, Lh, 0.12), (sx, Lh / 2, Hh - 1.5), steel); box('ystripe', (0.18, Lh, 0.02), (sx * 0.72, Lh / 2, 0.01), yel)
    rows = (-7.4, -5.9, -3.6, -2.1, 2.1, 3.6, 5.9, 7.4)
    CF = cyl('cf', 0.17, 3.3, (rows[0], 3.8, 1.95), steel, verts=16); CB = cyl('cb', 0.24, 0.3, (rows[0], 3.8, 0.15), dk, verts=12)
    for k in range(int((Lh - 10) / 1.15)):                  # centrifuge cascades (linked instances: fast to build)
        y = 5 + k * 1.15
        for x in rows:
            for src_, z_ in ((CF, 1.95), (CB, 0.15)):
                o_ = bpy.data.objects.new('cfi', src_.data); o_.location = (x, y, z_); sc.collection.objects.link(o_)
    for x in rows: box('hd', (0.07, Lh - 10, 0.07), (x, Lh / 2, 3.75), steel); box('hd2', (0.05, Lh - 10, 0.05), (x + 0.2, Lh / 2, 3.55), steel)
    sc.cycles.max_bounces = 3; sc.cycles.glossy_bounces = 2; sc.cycles.diffuse_bounces = 2; sc.cycles.volume_bounces = 0
    if os.environ.get('HAZE'): haze((Wh, Lh + 6, Hh), (0, Lh / 2, Hh / 2 + 0.02), density=0.006, col=(0.9, 0.88, 0.84), aniso=0.3)
    YB = 62.0; fire, _ = mat_emit('fire', (1.0, 0.42, 0.12), 1.0)
    def build(t):
        for o in [o for o in bpy.data.objects if o.name.startswith(('dst', 'gl_', 'blast'))]: bpy.data.objects.remove(o, do_unlink=True)
        u = max(0.0, t - 1.0)                                # the penetrator breaks through the ceiling at t = 1.0
        if u <= 0: return
        g = min(1.0, u / 0.5); r = 2.0 + 26.0 * (1 - math.exp(-u * 2.2))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r * 0.55, location=(0.5, YB, Hh * 0.55)); b = bpy.context.object; b.name = 'blast'; m_, e_ = mat_emit('blastm', (1.0, 0.50, 0.16), 14.0 * math.exp(-u * 1.6) + 1.5); b.data.materials.append(m_); b.visible_shadow = False
        tx = bpy.data.textures.new('bt', 'CLOUDS'); tx.noise_scale = 3.0; md = b.modifiers.new('d', 'DISPLACE'); md.texture = tx; md.strength = r * 0.25
        lamp('POINT', (0.5, YB - r * 0.3, Hh * 0.5), 9.0e5 * math.exp(-u * 1.2) + 3e4, (1.0, 0.52, 0.2), 2.5).name = 'gl_p'
        dust_cloud('dst0', (0, YB - r * 0.55, Hh * 0.5), (Wh * 0.55, r * 1.5, Hh * 0.62), density=0.9 * g, col=(0.42, 0.36, 0.30), nscale=2.6)
    build(t0)
    CAMS = {'A': dict(pos=lambda t: Vector((0.9, 3.0 + 2.2 * t, 1.65)), look=lambda t: Vector((0.2, 80, 2.6)), lens=22),
            'B': dict(pos=lambda t: Vector((-9.6, 8.0 + 1.6 * t, 5.6)), look=lambda t: Vector((2.0, 80, 1.8)), lens=26)}[VAR]
    cam = camera(sc, tuple(CAMS['pos'](t0)), tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        build(t); sh = 0.05 * math.exp(-max(0, t - 1.0) * 1.5) * (1 if t > 1.0 else 0)
        cam.location = CAMS['pos'](t) + Vector((math.sin(t * 61) * sh, 0, math.cos(t * 47) * sh)); cam.rotation_euler = (CAMS['look'](t) - CAMS['pos'](t)).to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== TOMAHAWK (night sea)
def tomahawk(name='tlam'):
    skin = paint(name + '_s', (0.46, 0.48, 0.50), 0.40, wear=0.45, scale=2.2); dark = mat_basic(name + '_k', (0.015, 0.015, 0.015), 0.5)
    o = revolve(name, [(2.78, 0.01), (2.68, 0.13), (2.45, 0.22), (2.1, 0.26), (-2.2, 0.26), (-2.6, 0.21), (-2.78, 0.17)], skin, 36)
    for sx in (-1, 1):
        w = plate(name + '_w', [(0, 0.28), (1.32, 0.22), (1.32, -0.18), (0, -0.30)], 0.04, skin); w.parent = o; w.location = (sx * 0.2, 0.15, -0.14); w.scale = (sx, 1, 1)
    for k in range(4):
        f = plate(name + '_f', [(0, 0.22), (0.50, 0.05), (0.50, -0.22), (0, -0.25)], 0.025, skin); f.parent = o; f.rotation_euler = (0, rad(45 + 90 * k), 0); f.location = (0.24 * math.cos(rad(45 + 90 * k)), -2.4, -0.24 * math.sin(rad(45 + 90 * k)))
    it = box(name + '_in', (0.30, 0.7, 0.16), (0, -1.5, -0.30), skin, bevel=0.05); it.parent = o; ih = box(name + '_ih', (0.22, 0.05, 0.10), (0, -1.14, -0.31), dark); ih.parent = o
    g, _ = mat_emit(name + '_g', (1.0, 0.52, 0.22), 60.0); ex = cyl(name + '_ex', 0.12, 0.04, (0, -2.80, 0), g, rot=(rad(90), 0, 0)); ex.parent = o
    return o
if SHOT == 'tomahawk':
    t0 = E('T', 1.0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); sea = bpy.context.object; oc = sea.modifiers.new('ocean', 'OCEAN'); oc.geometry_mode = 'GENERATE'; oc.resolution = int(E('OCEANRES', 14)); oc.spatial_size = 420; oc.repeat_x = 6; oc.repeat_y = 12
    oc.wave_scale = 1.3; oc.choppiness = 1.1; oc.wind_velocity = 9; oc.wave_alignment = 0.4; oc.wave_direction = rad(40); oc.time = t0 * 1.0; sea.location = (-1260, -420, 0)
    wm = bpy.data.materials.new('water'); wm.use_nodes = True; wb = wm.node_tree.nodes['Principled BSDF']; wb.inputs['Base Color'].default_value = (0.004, 0.012, 0.022, 1); wb.inputs['Roughness'].default_value = 0.06; wb.inputs['IOR'].default_value = 1.33; wb.inputs['Specular IOR Level'].default_value = 0.8; sea.data.materials.append(wm)
    for p in sea.data.polygons: p.use_smooth = True
    sun(86, 9, 0.9, (0.78, 0.84, 1.0), 3.0)                                                         # low moon ahead: glitter path on the water
    haze((12000, 12000, 500), (0, 3500, 249.0), density=0.00007, col=(0.5, 0.62, 0.9), aniso=0.8)
    # far coast: dark land strip + town lights
    box('coast', (16000, 600, 26), (0, 7800, 6), mat_basic('land', (0.006, 0.006, 0.007), 1.0)); r2 = random.Random(5)
    for i in range(240):
        c = r2.choice([(1.0, 0.72, 0.42), (1.0, 0.62, 0.30), (0.85, 0.9, 1.0)]); m_, _ = mat_emit('l%d' % i, c, 160.0 * r2.uniform(0.4, 1.6))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r2.uniform(1.6, 3.4), location=(r2.gauss(300, 1900), 7500 + r2.uniform(-150, 150), r2.uniform(14, 40))); bpy.context.object.data.materials.append(m_); bpy.context.object.visible_shadow = False
    M = tomahawk(); V = 240.0
    def pose(t):
        M.location = (0, V * t, 13.0 + 0.5 * math.sin(t * 1.3)); M.rotation_euler = (rad(1.5 + 0.6 * math.sin(t * 1.3)), rad(2.0 * math.sin(t * 0.8)), 0); oc.time = t * 1.0
    pose(t0)
    CAMS = {'A': dict(pos=lambda t: Vector((5.4, V * t - 11.5, 15.6)), look=lambda t: Vector((-1.2, V * t + 40, 12.0)), lens=30),
            'B': dict(pos=lambda t: Vector((-7.5, V * t + 9.5 - 1.5 * t, 11.2)), look=lambda t: Vector((0.3, V * t - 0.4, 13.1)), lens=38)}[VAR]
    cam = camera(sc, tuple(CAMS['pos'](t0)), tuple(CAMS['look'](t0)), lens=CAMS['lens'])
    def update(t):
        pose(t); cam.location = CAMS['pos'](t); cam.rotation_euler = (CAMS['look'](t) - CAMS['pos'](t)).to_track_quat('-Z', 'Y').to_euler()

# ====================================================================================================== render
STILL = len(frames) == 1 and os.environ.get('ANIM') is None
for f in frames:
    t = t0 if STILL else E('T0', 0.0) + f / 30.0
    sc.frame_set(f); update(t)
    if not STILL and sc.render.use_motion_blur:      # motion blur from neighbouring poses
        for df in (-1, 1):
            update(t + df / 30.0)
            for o in bpy.data.objects:
                if o.type in ('MESH', 'CAMERA', 'EMPTY') and not o.name.startswith(('trl', 'dst', 'shf', 'gl_')):
                    try: o.keyframe_insert('location', frame=f + df); o.keyframe_insert('rotation_euler', frame=f + df)
                    except Exception: pass
        update(t)
        for o in bpy.data.objects:
            if o.type in ('MESH', 'CAMERA', 'EMPTY') and not o.name.startswith(('trl', 'dst', 'shf', 'gl_')):
                try: o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
                except Exception: pass
        sc.frame_set(f)
    sc.render.filepath = os.path.join(OUT, f'{SHOT}_{VAR}_{f:04d}.png' if STILL else f'{SHOT}_{f:04d}.png'); bpy.ops.render.render(write_still=True); print('RENDERED', sc.render.filepath, flush=True)
