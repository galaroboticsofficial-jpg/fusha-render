# Night-side Earth over the Middle East. usage: VAR=A|B|C T=<seconds> python3 earth.py <frames> <outdir> <resx> <resy> <samples> <assetdir with earth/night8k.jpg>
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from o7lib import *
a = sys.argv; FR, OUT, RX, RY, SPP, AD = a[-6], a[-5], int(a[-4]), int(a[-3]), int(a[-2]), a[-1]; VAR = os.environ.get('VAR', 'A')
frames = [int(x) for x in FR.split(',') if x.strip()]
sc = setup(RX, RY, SPP, expo=float(os.environ.get('EXPO', '0.0')), look='AgX - High Contrast', mblur=False)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
R = 6371.0
def ll(lat, lon, r=R): la, lo = rad(lat), rad(lon); return Vector((r * math.cos(la) * math.cos(lo), r * math.cos(la) * math.sin(lo), r * math.sin(la)))
def globe(name, r, nlon=360, nlat=180, lon0=-20, lon1=110, lat0=-15, lat1=70):
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('uv'); g = [[bm.verts.new(ll(lerp(lat0, lat1, j / nlat), lerp(lon0, lon1, i / nlon), r)) for i in range(nlon + 1)] for j in range(nlat + 1)]
    for j in range(nlat):
        for i in range(nlon):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); f.smooth = True
            for lp, (ii, jj) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uvl].uv = ((lerp(lon0, lon1, ii / nlon) + 180) / 360, (lerp(lat0, lat1, jj / nlat) + 90) / 180)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
earth = globe('earth', R); m = bpy.data.materials.new('earth'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
ti = N.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(os.path.join(AD, 'earth', 'night8k.jpg')); ti.interpolation = 'Cubic'
pw = N.new('ShaderNodeGamma'); pw.inputs['Gamma'].default_value = 1.35; L.new(ti.outputs['Color'], pw.inputs['Color'])
tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; sock(tint.inputs, 'Factor_Float').default_value = 1.0; L.new(pw.outputs[0], sock(tint.inputs, 'A_Color')); sock(tint.inputs, 'B_Color').default_value = (1.0, 0.78, 0.52, 1)
L.new(sock(tint.outputs, 'Result_Color'), bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = float(os.environ.get('CITY', '30')); bs.inputs['Base Color'].default_value = (0.012, 0.02, 0.035, 1); bs.inputs['Roughness'].default_value = 0.75
earth.data.materials.append(m)
# atmosphere: thin shell that only shows at grazing angles (limb glow)
atm = globe('atm', R + 70, 180, 90); ma = bpy.data.materials.new('atm'); ma.use_nodes = True; N = ma.node_tree.nodes; L = ma.node_tree.links
for x in list(N): N.remove(x)
o_ = N.new('ShaderNodeOutputMaterial'); e_ = N.new('ShaderNodeEmission'); e_.inputs['Color'].default_value = (0.20, 0.42, 1.0, 1); e_.inputs['Strength'].default_value = float(os.environ.get('ATM', '1.6')); t_ = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.06; p_ = N.new('ShaderNodeMath'); p_.operation = 'POWER'; p_.inputs[1].default_value = 3.0; L.new(lw.outputs['Facing'], p_.inputs[0])
L.new(p_.outputs[0], mx.inputs[0]); L.new(t_.outputs[0], mx.inputs[1]); L.new(e_.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o_.inputs['Surface']); atm.data.materials.append(ma); atm.visible_shadow = False
# moonlight so coasts and clouds are faintly readable
bpy.ops.object.light_add(type='SUN'); mo = bpy.context.object; mo.data.energy = float(os.environ.get('MOON', '0.05')); mo.data.color = (0.6, 0.7, 1.0); mo.rotation_euler = (-ll(15, 20).normalized()).to_track_quat('-Z', 'Y').to_euler()
def glow(name, lat, lon, radius, col, strength, alt=12.0):
    c = ll(lat, lon, R + alt); bpy.ops.mesh.primitive_circle_add(vertices=48, radius=radius, fill_type='NGON', location=c); o = bpy.context.object; o.name = name; o.rotation_euler = c.normalized().to_track_quat('Z', 'Y').to_euler()
    m_ = bpy.data.materials.new(name); m_.use_nodes = True; n = m_.node_tree.nodes; l = m_.node_tree.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength; t = n.new('ShaderNodeBsdfTransparent'); mx_ = n.new('ShaderNodeMixShader')
    tc = n.new('ShaderNodeTexCoord'); ln = n.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; l.new(tc.outputs['Object'], ln.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = radius; mr.inputs['To Min'].default_value = 1.0; mr.inputs['To Max'].default_value = 0.0
    l.new(ln.outputs['Value'], mr.inputs['Value']); pp = n.new('ShaderNodeMath'); pp.operation = 'POWER'; pp.inputs[1].default_value = 2.6; l.new(mr.outputs[0], pp.inputs[0])
    l.new(pp.outputs[0], mx_.inputs[0]); l.new(t.outputs[0], mx_.inputs[1]); l.new(e.outputs[0], mx_.inputs[2]); l.new(mx_.outputs[0], out.inputs['Surface']); o.data.materials.append(m_); o.visible_shadow = False; return o
T = float(os.environ.get('T', '2.6'))        # seconds into the shot (3.5 s long): fronts light up one after another, then the flash
RED = (1.0, 0.07, 0.03)
FRONTS = [('gaza', 31.4, 34.4, 0.0, 150), ('lebanon', 33.4, 35.5, 0.45, 170), ('syria', 33.5, 36.3, 0.8, 150), ('yemen', 15.3, 44.2, 1.1, 260), ('iraq', 33.3, 44.4, 1.35, 170), ('iran', 35.7, 51.4, 1.6, 300), ('iran2', 32.6, 51.7, 1.75, 240), ('redsea', 14.0, 42.2, 1.25, 200), ('gulf', 25.3, 51.5, 2.0, 180)]
for nme, la, lo, t0, rr in FRONTS:
    k = eio((T - t0 * 0.6) / 0.5)
    if k > 0: glow('f_' + nme, la, lo, rr * (0.5 + 0.5 * k), RED, 14.0 * k); glow('c_' + nme, la, lo, rr * 0.22, (1.0, 0.35, 0.12), 60.0 * k, alt=14.0)
if os.environ.get('FLASH', '1') == '1':    # hypothetical: one white flash beyond the horizon, no place implied
    fk = eio((T - 2.2) / 0.9)
    FL = {'A': (47.0, 92.0), 'B': (52.0, 96.0), 'C': (40.0, 88.0)}[VAR]
    if fk > 0: glow('flash', FL[0], FL[1], 1400 * fk, (1.0, 0.96, 0.9), 9000.0 * fk * (1 + 6 * clamp((T - 2.6) / 0.7)), alt=80.0); glow('flash2', FL[0], FL[1], 2600 * fk, (1.0, 0.75, 0.5), 25.0 * fk, alt=90.0)
def cam_level(loc, look, lens):
    cam = camera(sc, loc, look, lens=lens); fwd = (Vector(look) - Vector(loc)).normalized(); up = Vector(loc).normalized(); right = fwd.cross(up).normalized(); up2 = right.cross(fwd).normalized()
    cam.rotation_euler = Matrix((right, up2, -fwd)).transposed().to_euler(); return cam      # horizon level
if VAR == 'A':     # low orbit over the eastern Mediterranean, looking east across the region to the limb
    cam = cam_level(ll(27.0, 20.0, R + 700), ll(31.5, 39.0, R), 30)
elif VAR == 'B':   # higher and wider: the whole region under the curve of the Earth
    cam = cam_level(ll(16.0 - 0.5 * T, 14.0 - 0.7 * T, R + 1900 + 130 * T), ll(28.0, 38.0, R), 32)
else:              # very low, grazing: lights streaming to a close horizon
    cam = cam_level(ll(30.0, 26.0, R + 380), ll(32.0, 36.0, R), 24)
os.makedirs(OUT, exist_ok=True)
for f in frames:
    sc.render.filepath = os.path.join(OUT, f'earth_{VAR}_{f:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME earth', VAR, f, flush=True)
