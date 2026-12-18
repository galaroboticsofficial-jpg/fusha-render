# Animated shots (approved start frames: fest B, sky A, trucks A). usage: SHOT=fest|sky|trucks python3 anim.py <frames "0-107"> <outdir> <resx> <resy> <samples> <assetdir>
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, 'scenes.py')).read().split('# =====')[0])
DUR = {'fest': 3.6, 'sky': 3.8, 'trucks': 2.65}[SHOT]; ANIM = []; PERFRAME = []
def look_rot(loc, look, roll=0.0):
    e = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); e.rotate_axis('Z', rad(roll)); return e
def wob(t, seed, amp=1.0):    # smooth handheld noise
    return amp * (math.sin(t * 2.1 + seed) * 0.5 + math.sin(t * 5.3 + seed * 2.3) * 0.3 + math.sin(t * 11.7 + seed * 0.7) * 0.2)
def beat(t, bpm=140.0): ph = (t * bpm / 60.0) % 1.0; return math.exp(-ph * 4.0)
TMP = []
def clear_tmp():
    for o in TMP:
        me = o.data; bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0 and isinstance(me, bpy.types.Mesh): bpy.data.meshes.remove(me)
    TMP.clear()

if SHOT == 'fest':
    meshes, ppl, SY = festival(); treeline(SY + 40, SY + 140, -260, 260, 90); treeline(-40, 200, 70, 260, 60); treeline(-40, 200, -260, -70, 60)
    hz, hv = haze((700, 700, 60), (0, 80, 26), density=float(os.environ.get('HAZE', '0.003')))
    cam = camera(sc, (-7, -9, 6.2), (2, 50, 4.0), lens=21)
    def cam_fn(t):
        u = eio(t / DUR) * 0.6 + 0.4 * (t / DUR); loc = Vector((lerp(-9.5, -5.5, u), lerp(-17.0, -5.0, u), lerp(8.2, 5.4, u))); return loc, look_rot(loc, (2 + wob(t, 1, 0.15), 50, 4.0 + wob(t, 2, 0.1)))
    ANIM.append((cam, cam_fn))
    def per(t):
        for me, d0, d1, of, ph, rate in DANCE:
            u = 0.5 - 0.5 * math.cos(2 * math.pi * (140 / 60.0) * rate * 0.5 * t + ph); update_mesh(H, me, blend_pose(d0, d1, u), of, dz=0.05 * beat(t + ph * 0.01))
        for e, nz in LEDN: e.inputs['Strength'].default_value = float(os.environ.get('LED', '20')) * (0.7 + 0.6 * beat(t)); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Distortion'].default_value = 0.5 + 2.0 * (t % 1.0); nz.inputs['Detail'].default_value = 2.0
        for L, tgt, k in SPOTS:
            tg = tgt + Vector((14 * math.sin(t * 1.9 + k), 0, 7 * math.sin(t * 2.6 + k * 1.7))); L.rotation_euler = (tg - L.location).to_track_quat('-Z', 'Y').to_euler()
        clear_tmp(); pr = clamp((t - 1.5) / 2.1) * 0.95
        if pr > 0.02: TMP.extend(rockets(pr, n=18, seed=5, behind=True))
    PERFRAME.append(per)
elif SHOT == 'sky':
    treeline(120, 260, -320, 320, 90); treeline(40, 120, -320, -60, 25); treeline(40, 120, 60, 320, 25)
    up = [H.mesh('up%d' % i, pose_point_up(rng, 'lr'[i % 2]), outfit=i % 3) for i in range(3)] + [H.mesh('st%d' % i, pose_stand(rng), outfit=(i + 1) % 3) for i in range(3)]
    for k, (x, y) in enumerate(((-2.3, 3.4), (2.2, 4.2), (4.0, 6.5), (-4.6, 7.5))): place(up[k % len(up)], (x, y, 0), math.pi + 0.12 * (k - 2))
    G = []
    for nm, loc, rot, pas in (('pg', (-2.5, 21, 9.5), (5, -8, 12), False), ('pg2', (17, 62, 21), (0, 6, -8), True), ('pg3', (-34, 110, 30), (0, -5, 15), False)):
        g = paraglider(H, rng, name=nm, passenger=pas); G.append((g, Vector(loc), rot))
    for i, (g, loc0, rot0) in enumerate(G):
        def gfn(t, loc0=loc0, rot0=rot0, i=i):
            d = t - 1.9; yaw = rad(rot0[2]); v = Vector((math.sin(yaw) * -8.5, -8.5 * math.cos(yaw), -0.55)); loc = loc0 + v * d + Vector((0.5 * math.sin(t * 1.3 + i), 0, 0.35 * math.sin(t * 1.9 + i * 2)))
            from mathutils import Euler
            return loc, Euler((rad(rot0[0] + 2.5 * math.sin(t * 1.7 + i)), rad(rot0[1] + 5 * math.sin(t * 1.1 + i * 1.3)), yaw))
        ANIM.append((g, gfn))
    cam = camera(sc, (0, 0, 1.6), (-0.6, 30, 13.5), lens=24)
    def cam_fn(t):
        d = t - 1.9; loc = Vector((wob(t, 3, 0.03), wob(t, 4, 0.03), 1.6 + wob(t, 5, 0.02))); return loc, look_rot(loc, (-0.6 + 0.5 * d + wob(t, 6, 0.25), 30, 13.5 - 0.9 * d + wob(t, 7, 0.2)), roll=wob(t, 8, 0.5))
    ANIM.append((cam, cam_fn))
    PUFFS = [((-1500, 3800, 2500, 90), 0.9), ((1200, 4600, 3100, 120), 1.7), ((-2900, 5200, 2900, 100), 2.6)]
    def per(t):
        clear_tmp(); TMP.extend(rockets(lerp(0.42, 0.80, t / DUR), n=30, seed=5))
        for i, ((x, y, z, r_), t0) in enumerate(PUFFS):
            if t > t0: k = 1 - math.exp(-(t - t0) * 3.0); TMP.extend(puff('ic%d' % i, (x, y, z), r_ * (0.25 + 0.75 * k), seed=i))
    PERFRAME.append(per)
elif SHOT == 'trucks':
    treeline(160, 300, -300, 300, 80); treeline(-60, 260, 60, 300, 50, keep=lambda x, y: x > 60)
    for i in range(140): inst(shr, shh, rng.uniform(-70, 70), rng.uniform(4, 150), rng.uniform(0.4, 1.1), rnd=rng)
    hz, hv = haze((500, 500, 40), (0, 90, 16), density=float(os.environ.get('HAZE', '0.005')))
    gun = [H.mesh('gun%d' % i, pose_rifle(rng, crouch=0.1 * (i % 2)), outfit=3, bald=True) for i in range(4)]
    SPEED = 13.0; TSTILL = 1.9
    def truck(x, y, yaw, n_men=3, name='tr', seed=0):
        t_ = pickup(name); t_.location = (x, y, 0); t_.rotation_euler = (0, 0, yaw)
        for k in range(n_men):
            m = place(gun[k % len(gun)], (0, 0, 0), 0); m.parent = t_; m.location = ((-0.45, 0.45, 0.0)[k % 3], 1.4 + 0.55 * (k // 3) + 0.3 * (k % 2), 0.62); m.rotation_euler = (0, 0, (0.5, -0.4, 0.1)[k % 3])
            rf = rifle(); rf.parent = m; rf.location = (0.12, -0.52, 1.36); rf.rotation_euler = (rad(8), 0, rad(-12))
        d = dust_cloud(name + '_dust', (0, 0, 0), (9, 30, 6.5), density=float(os.environ.get('DUST', '0.22'))); d.parent = t_; d.location = (0, 26, 2.5)
        def fn(t, x=x, y=y, yaw=yaw, seed=seed):
            from mathutils import Euler
            dd = SPEED * (TSTILL - t); return Vector((x + math.sin(yaw) * dd + 0.25 * math.sin(t * 2.2 + seed), y + math.cos(yaw) * dd, 0.03 * abs(math.sin(t * 9 + seed)))), Euler((rad(0.9 * math.sin(t * 8 + seed)), rad(0.8 * math.sin(t * 6.3 + seed * 2)), yaw))
        ANIM.append((t_, fn)); return t_
    truck(0.6, 15, rad(4), 3, 'trA', 0); truck(-4.5, 44, rad(-3), 3, 'trB', 1); truck(5.5, 78, rad(2), 2, 'trC', 2)
    RUN = []
    for i in range(18):
        x = rng.choice((-1, 1)) * rng.uniform(6, 30); y = rng.uniform(8, 62); yaw = rad(90 if x > 0 else -90) + rng.uniform(-0.6, 0.6) - (0.5 if x > 0 else -0.5)
        of = rng.choice((0, 1, 2, 4)); dl = pose_run(rng, 'l'); dr = pose_run(rng, 'r'); me = H.mesh('run%d' % i, dl, outfit=of); o = place(me, (x, y, 0), yaw); sp = rng.uniform(4.6, 6.2); ph = rng.uniform(0, 6.283); RUN.append((me, dl, dr, of, ph))
        def rfn(t, x=x, y=y, yaw=yaw, sp=sp):
            from mathutils import Euler
            d = sp * (t - TSTILL); return Vector((x + math.sin(yaw) * d, y - math.cos(yaw) * d, 0)), Euler((0, 0, yaw))
        ANIM.append((o, rfn))
    cam = camera(sc, (-1.9, 1.5, 1.15), (0.6, 15, 1.55), lens=34)
    def cam_fn(t):
        ty = 15 + SPEED * (TSTILL - t) * math.cos(rad(4)); tx = 0.6 + SPEED * (TSTILL - t) * math.sin(rad(4)); k = clamp((t - 1.6) / 1.0)      # follow the lead truck harder as it gets close
        sh = 0.05 + 0.10 * clamp(t / DUR); loc = Vector((-1.9 + wob(t * 2.2, 1, sh), 1.5 + wob(t * 2.0, 2, sh * 0.5), 1.15 + wob(t * 2.6, 3, sh)))
        look = Vector((lerp(0.2, tx, 0.6 + 0.4 * k), max(ty, 6.5), 1.5 + wob(t * 2.4, 4, 0.12))); return loc, look_rot(loc, look, roll=wob(t * 2.0, 5, 1.2))
    ANIM.append((cam, cam_fn))
    def per(t):
        for me, dl, dr, of, ph in RUN:
            u = 0.5 - 0.5 * math.cos(2 * math.pi * 1.55 * t + ph); update_mesh(H, me, blend_pose(dl, dr, u), of, dz=0.06 * abs(math.sin(2 * math.pi * 1.55 * t + ph)))
    PERFRAME.append(per)

os.makedirs(OUT, exist_ok=True)
for f in frames:
    for g in (f - 1, f, f + 1):
        tt = max(0.0, g / 30.0)
        for o, fn in ANIM:
            loc, rot = fn(tt); o.location = loc; o.rotation_euler = rot; o.keyframe_insert('location', frame=g); o.keyframe_insert('rotation_euler', frame=g)
    for p in PERFRAME: p(f / 30.0)
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'{SHOT}_{f:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME', SHOT, f, flush=True)
