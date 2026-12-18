# October 7 - PART 1 mix: approved narration (one pass, tempo untouched) + Simulacra bed (continues from the cold open) + small synced graphic effects.
import numpy as np, soundfile as sf, subprocess, os
SR = 48000; LEAD = 0.4; DUR = 114.1; N = int(DUR * SR); OUT = '/home/claude/oct7/w1/'; SFX = '/home/claude/fusha-render/engine/public/sfx_clean'
def load(path, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + (['-t', str(t)] if t is not None else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
db = lambda x: 10 ** (x / 20)
def put(bus, x, t, gain_db=0.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)] * db(gain_db); l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    bus[i:i + len(x), 0] += x[:, 0] * l; bus[i:i + len(x), 1] += x[:, 1] * r
def env(points): t = np.arange(N) / SR; return db(np.interp(t, [p[0] for p in points], [p[1] for p in points]))[:, None]
voice = np.zeros((N, 2), np.float32); music = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)
v = load('/home/claude/oct7/voice/full3/voice_full_raw.wav', 0, 113.05); v[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]; put(voice, v, LEAD)
m = load('/home/claude/oct7/music/simulacra.mp3', 63.04, DUR); music[:len(m)] = m[:N]
MB = float(os.environ.get('MUSIC', '-15'))
# bed under the voice; small lifts where the picture carries (maps, long shots without a sentence start)
music *= env([(0, -30), (0.5, MB), (DUR - 1.2, MB), (DUR, -60)])
n2 = lambda s: s + LEAD
for ts in (27.55, 41.0, 65.25): put(fx, load(SFX + '/stamp.wav'), n2(ts) + 0.2, -12)
for t0, L in ((35.2, 20), (47.7, 16), (68.6, 14), (85.2, 20), (91.15, 12), (94.8, 12), (103.0, 27)):
    for k in range(L): put(fx, load(SFX + '/key%d.wav' % (k % 4)), n2(t0) + k / 30.0, -24, pan=-0.3)
M1, M2, M3A = 19.2, 30.7, 81.5
put(fx, load(SFX + '/pin.wav'), n2(M1) + 1.8, -18, pan=0.2); put(fx, load(SFX + '/pen.wav'), n2(M1) + 2.3, -17, pan=0.3)
for k in range(6): put(fx, load(SFX + '/key%d.wav' % (k % 4)), n2(M1) + 2.45 + k / 22.0, -24, pan=0.3)
put(fx, load(SFX + '/pin.wav'), n2(M2) + 0.25, -18); put(fx, load(SFX + '/pen.wav'), n2(M2) + 0.35, -18)
for t0, L in ((M3A + 0.05, 6), (M3A + 1.1, 6), (M3A + 2.05, 7)):
    put(fx, load(SFX + '/pin.wav'), n2(t0) - 0.05, -18)
    for k in range(L): put(fx, load(SFX + '/key%d.wav' % (k % 4)), n2(t0) + k / 30.0, -24, pan=0.2)
for k in range(5): put(fx, load(SFX + '/flap0.wav'), n2(71.05 + k * 0.5), -20, pan=-0.4 + k * 0.2)
mix = voice + music + fx
for name, bus in (('voice', voice), ('music', music), ('fx', fx), ('mix_raw', mix)): sf.write(OUT + 'w2_' + name + '.wav', bus, SR)
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('RMS voice %.1f music %.1f fx %.1f peak %.2f' % (rms(voice), rms(music), rms(fx), np.abs(mix).max()))
