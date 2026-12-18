# October 7 cold open, photoreal shots. usage: SHOT=fest|sky|trucks VAR=A|B|C python3 scenes.py <frames "0,12"> <outdir> <resx> <resy> <samples> <assetdir>
# Local frame f at 30 fps; t = f/30 seconds inside the shot.
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from o7lib import *
a = sys.argv; FR, OUT, RX, RY, SPP, AD = a[-6], a[-5], int(a[-4]), int(a[-3]), int(os.environ.get('SPP', a[-2])), a[-1]
SHOT = os.environ.get('SHOT', 'fest'); VAR = os.environ.get('VAR', 'A'); SKY = os.environ.get('SKY', 'qwantani_dawn_puresky'); SUNROT = float(os.environ.get('SUNROT', '-126')) + (180.0 if SHOT in ('sky', 'trucks') else 0.0)   # fest looks east (dawn); sky/trucks look west, towards Gaza   # puts the HDRI sun at +Y
frames = []
for part in FR.split(','):
    if '-' in part: x, y = part.split('-'); frames += list(range(int(x), int(y) + 1))
    elif part.strip(): frames.append(int(part))
rng = random.Random(7); sc = setup(RX, RY, SPP, expo=float(os.environ.get('EXPO', '0.0')))
bg, skymap = sky(sc, os.path.join(AD, SKY + '.hdr'), SUNROT, float(os.environ.get('SKYSTR', ('0.45' if SHOT != 'fest' else '0.7'))), light=float(os.environ.get('SKYLIGHT', '0.3')))
H = Human(os.path.join(AD, 'human.npz'))
bpy.ops.object.light_add(type='SUN'); SUN = bpy.context.object; SUN.data.energy = float(os.environ.get('SUNE', ('0.6' if SHOT == 'trucks' else '0'))); SUN.data.color = (1.0, 0.62, 0.36); SUN.data.angle = rad(float(os.environ.get('SUNANG', '30')))
SUN.rotation_euler = Vector((0, (1 if SHOT in ('sky', 'trucks') else -1), -math.tan(rad(float(os.environ.get('SUNEL', '6.0')))))).to_track_quat('-Z', 'Y').to_euler()   # low sun shining from +Y
gr = ground(AD, tex='sandy_gravel_02', size=1600, scale=0.35, tint=(0.60, 0.55, 0.47), n=160)
t1, t1h = load_gltf(AD, 'island_tree_01'); t2, t2h = load_gltf(AD, 'island_tree_02'); shr, shh = load_gltf(AD, 'shrub_02')

def treeline(y0, y1, x0, x1, n, hmin=9, hmax=17, keep=None):
    for i in range(n):
        x = rng.uniform(x0, x1); y = rng.uniform(y0, y1)
        if keep and not keep(x, y): continue
        s, h0 = (t1, t1h) if rng.random() < 0.5 else (t2, t2h); inst(s, h0, x, y, rng.uniform(hmin, hmax), rnd=rng)

DANCE = []; SPOTS = []; LEDN = []
def festival(crowd_n=420):
    """Stage at +Y (towards the rising sun), dance floor under coloured shade sails, crowd facing the stage."""
    SY = 62.0; dark = mat_basic('truss', (0.03, 0.03, 0.035), 0.5, 0.7); spk = mat_basic('spk', (0.012, 0.012, 0.012), 0.7)
    for sx in (-1, 1):
        for dy in (0, 5):
            cyl('stpost', 0.16, 10.5, (sx * 10.5, SY + dy, 5.25), dark, verts=10)
        box('sttop', (0.3, 5.3, 0.3), (sx * 10.5, SY + 2.5, 10.4), dark)
        for k in range(5): box('spk', (1.25, 1.1, 0.72), (sx * 12.6, SY - 0.6, 5.0 - k * 0.78 + 3.1), spk, rot=(rad(-4 - 3 * k), 0, 0), bevel=0.03)
        for k in range(2): box('sub', (1.5, 1.4, 1.1), (sx * (12.6 + k * 1.6 - 0.8), SY - 1.0, 0.55), spk, bevel=0.04)
    for dy in (0, 5):
        box('stbeam', (21.3, 0.3, 0.3), (0, SY + dy, 10.4), dark); box('stbeam2', (21.3, 0.25, 0.25), (0, SY + dy, 9.5), dark)
        for k in range(22): box('stdiag', (0.06, 0.06, 1.3), (-10.2 + k * 0.97, SY + dy, 9.95), dark, rot=(0, rad(45 if k % 2 else -45), 0))
    box('deck', (21, 6, 1.4), (0, SY + 2.5, 0.7), spk); box('djbooth', (4.2, 1.2, 1.1), (0, SY + 0.6, 1.95), spk, bevel=0.03)
    m, e = mat_emit('led', (0.75, 0.12, 0.95), float(os.environ.get('LED', '20'))); nt = m.node_tree; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; cr = nt.nodes.new('ShaderNodeValToRGB')
    els = cr.color_ramp.elements; els[0].position = 0.38; els[0].color = (0.9, 0.05, 0.6, 1); els[1].position = 0.62; els[1].color = (0.05, 0.75, 0.95, 1); nt.links.new(nz.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], e.inputs['Color'])
    box('ledwall', (17.5, 0.15, 5.6), (0, SY + 4.6, 4.9), m); LEDN.append((e, nz))
    for k in range(7):    # moving-head beams from the truss
        bpy.ops.object.light_add(type='SPOT', location=(-9 + k * 3, SY - 0.2, 9.3)); L = bpy.context.object; L.data.energy = float(os.environ.get('BEAM', '200000')); L.data.spot_size = rad(5.5); L.data.spot_blend = 0.3; L.data.shadow_soft_size = 0.05; L.visible_diffuse = False; L.visible_glossy = False; L.visible_transmission = False
        L.data.color = [(1.0, 0.2, 0.8), (0.2, 0.8, 1.0), (1.0, 0.85, 0.5)][k % 3]; tgt = Vector((-26 + k * 8.5 + rng.uniform(-4, 4), SY - 75, rng.uniform(16, 34))); L.rotation_euler = (tgt - L.location).to_track_quat('-Z', 'Y').to_euler(); SPOTS.append((L, tgt.copy(), k))
    # shade sails on poles over the dance floor
    cols = [(0.95, 0.35, 0.05), (0.85, 0.08, 0.25), (0.05, 0.55, 0.65), (0.55, 0.1, 0.7), (0.95, 0.7, 0.1), (0.1, 0.3, 0.8)]; fm = [mat_fabric('sail%d' % i, c, 0.6) for i, c in enumerate(cols)]
    pole = mat_basic('pole', (0.25, 0.2, 0.15), 0.7); pts = {}
    for j in range(5):
        for i in range(6):
            x = -30 + i * 12 + rng.uniform(-1.5, 1.5) + (6 if j % 2 else 0); y = 6 + j * 12.5 + rng.uniform(-1.5, 1.5); hgt = rng.uniform(6.0, 8.5); pts[(i, j)] = Vector((x, y, hgt)); cyl('pole', 0.07, hgt, (x, y, hgt / 2), pole, verts=8)
    k = 0
    for j in range(4):
        for i in range(5):
            for tri in (((i, j), (i + 1, j), (i, j + 1)), ((i + 1, j), (i + 1, j + 1), (i, j + 1))):
                if rng.random() < 0.22: continue
                A, B, C = [pts[q] for q in tri]; cen = (A + B + C) / 3; bm = bmesh.new(); n = 8; vv = {}
                for u in range(n + 1):
                    for v in range(n + 1 - u):
                        w = n - u - v; p = (A * u + B * v + C * w) / n; edge = min(u, v, w) / n; p = p + (cen - p) * 0.12 * (1 - edge * 3 if edge < 1 / 3 else 0) ; p.z -= 1.5 * edge * 3 * (1 if edge < 1 / 3 else 1) * 0.5; vv[(u, v)] = bm.verts.new(p)
                for u in range(n):
                    for v in range(n - u):
                        bm.faces.new((vv[(u, v)], vv[(u + 1, v)], vv[(u, v + 1)]))
                        if u + v < n - 1: bm.faces.new((vv[(u + 1, v)], vv[(u + 1, v + 1)], vv[(u, v + 1)]))
                me = bpy.data.meshes.new('sail'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('sail', me); sc.collection.objects.link(o); me.materials.append(fm[k % len(fm)]); k += 1
                for p in me.polygons: p.use_smooth = True
    # crowd
    meshes = []
    for i in range(36):
        d0 = pose_dance(rng); d1 = pose_dance(rng); of = rng.choice((0, 0, 1, 1, 2, 4)); me = H.mesh('dance%d' % i, d0, outfit=of); meshes.append(me); DANCE.append((me, d0, d1, of, rng.uniform(0, 6.283), rng.choice((1.0, 1.0, 0.5))))
    ppl = []
    for i in range(crowd_n):
        y = SY - 4 - abs(rng.gauss(0, 1)) * 22 - rng.uniform(0, 6); x = rng.gauss(0, 13)
        if y < -2: continue
        ppl.append(place(rng.choice(meshes), (x, y, 0), math.pi + rng.uniform(-0.5, 0.5), rng.uniform(0.92, 1.08)))
    return meshes, ppl, SY

def rockets(progress, n=26, seed=3, behind=False, t0s=None):
    """Salvo from Gaza. behind=False: launched beyond the horizon ahead (+Y), climbing over the camera. behind=True: from behind the camera, climbing away into the +Y sky."""
    r = random.Random(seed); out = []; sgn = -1 if behind else 1
    for i in range(n):
        x0 = r.uniform(-6500, 6500); y0 = sgn * r.uniform(4200, 9500); z = r.uniform(2200, 5200); x1 = x0 * 0.3 + r.uniform(-1500, 1500); y1 = -sgn * r.uniform(2500, 6000)
        pr = clamp(progress * r.uniform(0.7, 1.3) - r.uniform(0.0, 0.2))
        if pr <= 0.04: continue
        if behind: y1 = r.uniform(9000, 17000); x1 = x0 * 0.5 + r.uniform(-3000, 3000)
        out += rocket_trail('rk%d' % i, (x0, y0, 0), (x1, y1, z * (0.42 if behind else 0.85)), ((x0 + x1) / 2, y0 * 0.35, z * 1.35), progress=pr, r0=7, r1=r.uniform(16, 34), seed=i, segs=110, mat=(smoke_surface(lit=(0.16, 0.13, 0.15), shade=(0.16, 0.13, 0.15), key='trail_dark', strength=1.0) if behind else None))
    return out

# ============================================================================================ shots
if SHOT == 'fest':
    meshes, ppl, SY = festival(); treeline(SY + 40, SY + 140, -260, 260, 90); treeline(-40, 200, 70, 260, 60); treeline(-40, 200, -260, -70, 60)
    hz, hv = haze((700, 700, 60), (0, 80, 26), density=float(os.environ.get('HAZE', '0.003')))
    if VAR == 'A':     # in the crowd, eye level, arms against the sun
        for k, (x, y, yaw) in enumerate(((-0.75, 2.1, 3.05), (0.9, 2.6, 3.3), (-2.2, 3.6, 3.2), (2.4, 4.2, 2.9), (0.1, 4.6, 3.14))): place(meshes[(k * 5 + 1) % len(meshes)], (x, y, 0), yaw)
        cam = camera(sc, (0, 0, 1.62), (0.3, 40, 4.4), lens=26)
    elif VAR == 'B':   # crane height: sails, crowd, stage, big sky
        cam = camera(sc, (-7, -9, 6.2), (2, 50, 4.0), lens=21)
    else:              # long lens: compressed silhouettes with raised arms in front of the sun disc
        cam = camera(sc, (3, -52, 1.75), (0.5, SY, 3.2), lens=95)
    rk = rockets(0.5, n=12, seed=5, behind=True)
elif SHOT == 'sky':
    # looking west towards Gaza: the salvo climbs from the horizon over our heads, lit pink by a sun that has not reached the ground yet
    treeline(120, 260, -320, 320, 90); treeline(40, 120, -320, -60, 25); treeline(40, 120, 60, 320, 25)
    rk = rockets(float(os.environ.get('RKP', '0.62')), n=30, seed=5)
    for i, (x, y, z, r_) in enumerate(((-1500, 3800, 2500, 90), (1200, 4600, 3100, 120), (-2900, 5200, 2900, 100))): puff('ic%d' % i, (x, y, z), r_, seed=i)
    up = [H.mesh('up%d' % i, pose_point_up(rng, 'lr'[i % 2]), outfit=i % 3) for i in range(3)] + [H.mesh('st%d' % i, pose_stand(rng), outfit=(i + 1) % 3) for i in range(3)]
    def crowd_fg(pts):
        for k, (x, y) in enumerate(pts): place(up[k % len(up)], (x, y, 0), math.pi + 0.12 * (k - 2))
    if VAR == 'A':     # one paraglider close and low, two more behind it, salvo above
        g = paraglider(H, rng); g.location = (-2.5, 21, 9.5); g.rotation_euler = (rad(5), rad(-8), rad(12))
        g2 = paraglider(H, rng, name='pg2', passenger=True); g2.location = (17, 62, 21); g2.rotation_euler = (0, rad(6), rad(-8)); g3 = paraglider(H, rng, name='pg3'); g3.location = (-34, 110, 30); g3.rotation_euler = (0, rad(-5), rad(15))
        crowd_fg(((-2.3, 3.4), (2.2, 4.2), (4.0, 6.5), (-4.6, 7.5))); cam = camera(sc, (0, 0, 1.6), (-0.6, 30, 13.5), lens=24)
    elif VAR == 'B':   # wide: the whole sky ruled with trails, three paragliders in line astern
        for k, (x, y, z, yaw) in enumerate(((-16, 48, 19, 10), (9, 85, 30, -6), (38, 130, 40, 4))):
            g = paraglider(H, rng, name='pg%d' % k, passenger=(k == 1)); g.location = (x, y, z); g.rotation_euler = (0, rad(5), rad(yaw))
        crowd_fg(((-3.4, 3.6), (1.5, 3.2), (3.6, 5.4), (-0.6, 5.2), (-6.5, 8), (7, 9))); cam = camera(sc, (0, -1.5, 1.7), (1, 40, 30), lens=17)
    else:              # passing straight overhead: wing and pilot fill the frame, trails beyond
        g = paraglider(H, rng); g.location = (0.8, 8.5, 12.5); g.rotation_euler = (rad(-6), rad(5), rad(8))
        g2 = paraglider(H, rng, name='pg2'); g2.location = (-22, 55, 30); g2.rotation_euler = (0, 0, rad(10))
        cam = camera(sc, (0, 0, 1.6), (0.6, 7.5, 16), lens=20)
elif SHOT == 'trucks':
    # dirt track running +Y -> camera; trucks come out of their own dust, back-lit by the low sun; people flee across the field
    treeline(160, 300, -300, 300, 80); treeline(-60, 260, 60, 300, 50, keep=lambda x, y: x > 60);
    for i in range(140): inst(shr, shh, rng.uniform(-70, 70), rng.uniform(4, 150), rng.uniform(0.4, 1.1), rnd=rng) if abs(rng.uniform(-1, 1)) > 0.0 else None
    hz, hv = haze((500, 500, 40), (0, 90, 16), density=float(os.environ.get('HAZE', '0.005')))
    runm = [H.mesh('run%d' % i, pose_run(rng, 'lr'[i % 2]), outfit=rng.choice((0, 1, 2, 4)), bald=False) for i in range(14)]
    gun = [H.mesh('gun%d' % i, pose_rifle(rng, crouch=0.1 * (i % 2)), outfit=3, bald=True) for i in range(4)]
    def truck(x, y, yaw, n_men=3, name='tr'):
        t = pickup(name); t.location = (x, y, 0); t.rotation_euler = (0, 0, yaw)
        for k in range(n_men):
            m = place(gun[k % len(gun)], (0, 0, 0), 0); m.parent = t; m.location = ((-0.45, 0.45, 0.0)[k % 3], 1.4 + 0.55 * (k // 3) + 0.3 * (k % 2), 0.62); m.rotation_euler = (0, 0, (0.5, -0.4, 0.1)[k % 3])
            rf = rifle(); rf.parent = m; rf.location = (0.12, -0.52, 1.36); rf.rotation_euler = (rad(8), 0, rad(-12))
        # dust plume behind (one soft noisy volume, lit from behind / by the following headlights)
        back = Vector((-math.sin(-yaw) , math.cos(-yaw), 0)); c = Vector((x, y, 0)) + back * 26
        dust_cloud(name + '_dust', (c.x, c.y, 2.5), (9, 30, 6.5), rot_z=yaw, density=float(os.environ.get('DUST', '0.22')))
        return t
    if VAR == 'A':     # low on the track, lead truck close, two behind in the dust
        truck(0.6, 15, rad(4), 3, 'trA'); truck(-4.5, 44, rad(-3), 3, 'trB'); truck(5.5, 78, rad(2), 2, 'trC')
        for i in range(16):
            x = rng.choice((-1, 1)) * rng.uniform(7, 34); y = rng.uniform(6, 60); place(rng.choice(runm), (x, y, 0), rad(90 if x > 0 else -90) + rng.uniform(-0.5, 0.5) + math.pi)
        cam = camera(sc, (-1.9, 1.5, 1.15), (0.6, 15, 1.55), lens=34)
    elif VAR == 'B':   # long lens from the side of the field: runners in front, trucks cutting across behind in gold dust
        truck(-6, 62, rad(78), 3, 'trA'); truck(-34, 70, rad(80), 3, 'trB'); truck(26, 57, rad(76), 2, 'trC')
        for i in range(26):
            x = rng.uniform(-22, 22); y = rng.uniform(22, 48); place(rng.choice(runm), (x, y, 0), rad(-90) + rng.uniform(-0.3, 0.3))
        cam = camera(sc, (0, -18, 1.5), (0, 60, 1.6), lens=110)
    else:              # inside the fleeing crowd, looking back: runners rush past the lens, headlights behind
        truck(-2.5, 46, rad(3), 3, 'trA'); truck(6.5, 70, rad(-4), 3, 'trB'); truck(-12, 95, rad(6), 2, 'trC')
        for i in range(22):
            x = rng.uniform(-11, 11); y = rng.uniform(2.2, 34)
            if abs(x) < 0.9 and y < 6: x += 1.6
            place(rng.choice(runm), (x, y, 0), rng.uniform(-0.35, 0.35))
        cam = camera(sc, (0.2, 0, 1.35), (-1.0, 46, 1.7), lens=32)

os.makedirs(OUT, exist_ok=True)
if os.environ.get('DEBUG'):
    for L in bpy.data.objects:
        if L.type == 'LIGHT': print('LIGHT', L.name, L.data.type, L.data.energy, tuple(round(x, 2) for x in L.rotation_euler), flush=True)
    print('WORLD', sc.world.name, len(bpy.data.worlds), [(n.type, [(i.name, i.is_linked, getattr(i, 'default_value', None) if not hasattr(getattr(i, 'default_value', None), '__len__') else None) for i in n.inputs]) for n in sc.world.node_tree.nodes if n.type in ('BACKGROUND', 'OUTPUT_WORLD')], sc.world.cycles_visibility.diffuse, flush=True)
for f in frames:
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'{SHOT}_{VAR}_{f:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME', SHOT, VAR, f, flush=True)
