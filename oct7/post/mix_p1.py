# October 7 - PART 1 mix: approved narration (one pass, tempo untouched) + Simulacra bed (continues from the cold open) + small synced graphic effects.
import numpy as np, soundfile as sf, subprocess, os
SR = 48000; LEAD = 0.4; DUR = 103.4; N = int(DUR * SR); OUT = '/home/claude/oct7/p1/'; SFX = '/home/claude/fusha-render/engine/public/sfx_clean'
def load(path, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + (['-t', str(t)] if t is not None else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
db = lambda x: 10 ** (x / 20)
def put(bus, x, t, gain_db=0.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)] * db(gain_db); l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    bus[i:i + len(x), 0] += x[:, 0] * l; bus[i:i + len(x), 1] += x[:, 1] * r
def env(points): t = np.arange(N) / SR; return db(np.interp(t, [p[0] for p in points], [p[1] for p in points]))[:, None]
voice = np.zeros((N, 2), np.float32); music = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)
v = load('/home/claude/oct7/voice/full/voice_full_raw.wav', 0, 102.25); v[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]; put(voice, v, LEAD)
m = load('/home/claude/oct7/music/simulacra.mp3', 63.04, DUR); music[:len(m)] = m[:N]
MB = float(os.environ.get('MUSIC', '-15'))
# bed under the voice; small lifts where the picture carries (maps, long shots without a sentence start)
music *= env([(0, -30), (0.5, MB), (53.6, MB), (54.0, MB + 3), (56.3, MB + 3), (56.9, MB), (DUR - 1.2, MB), (DUR, -60)])
n2 = lambda s: s + LEAD
put(fx, load(SFX + '/stamp.wav'), n2(53.55) + 0.2, -12)
for t0, L in ((33.7, 12), (38.3, 12), (89.7, 18)):
    for k in range(L): put(fx, load(SFX + '/key%d.wav' % (k % 4)), n2(t0) + k / 30.0, -24, pan=-0.3)
put(fx, load(SFX + '/pen.wav'), n2(18.75) + 0.1, -18, pan=-0.1)
for tt in (0.9, 3.35, 4.2, 5.7): put(fx, load(SFX + '/pin.wav'), n2(18.75) + tt, -18, pan=0.2)
put(fx, load(SFX + '/pen.wav'), n2(61.2) + 0.75, -18)
for k in range(6): put(fx, load(SFX + '/key%d.wav' % (k % 4)), n2(61.2) + 1.2 + k / 22.0, -24, pan=0.1)
for tt in (2.75, 2.95, 3.25, 5.9): put(fx, load(SFX + '/pin.wav'), n2(69.4) + tt, -18, pan=0.2)
put(fx, load(SFX + '/pen.wav'), n2(69.4) + 6.55, -18)
mix = voice + music + fx
for name, bus in (('voice', voice), ('music', music), ('fx', fx), ('mix_raw', mix)): sf.write(OUT + 'p1_' + name + '.wav', bus, SR)
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('RMS voice %.1f music %.1f fx %.1f peak %.2f' % (rms(voice), rms(music), rms(fx), np.abs(mix).max()))
