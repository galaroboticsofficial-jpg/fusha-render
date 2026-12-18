# October 7 cold open - studio mix (voice + one music track cut on its beat grid + small synced effects). Output: stems + mix, 48 kHz stereo.
import numpy as np, soundfile as sf, subprocess, os, sys
SR = 48000; DUR = 18.4; N = int(DUR * SR); OUT = os.path.dirname(os.path.abspath(__file__)); SFX = '/home/claude/fusha-render/engine/public/sfx_clean'
def load(path, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + (['-t', str(t)] if t is not None else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
def put(bus, x, t, gain_db=0.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)] * db(gain_db); l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    bus[i:i + len(x), 0] += x[:, 0] * l; bus[i:i + len(x), 1] += x[:, 1] * r
def env(points):     # [(t, dB)] -> gain curve (linear interpolation in dB)
    t = np.arange(N) / SR; return db(np.interp(t, [p[0] for p in points], [p[1] for p in points]))[:, None]
def lowpass(x, fc):
    from numpy.fft import rfft, irfft, rfftfreq
    X = rfft(x, axis=0); f = rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (f / fc) ** 8); return irfft(X * H[:, None], n=len(x), axis=0).astype(np.float32)
def bandpass(x, f0, f1):
    from numpy.fft import rfft, irfft, rfftfreq
    X = rfft(x, axis=0); f = rfftfreq(len(x), 1 / SR); H = (1 / np.sqrt(1 + (f / f1) ** 8)) * (1 - 1 / np.sqrt(1 + (f / f0) ** 8)); return irfft(X * H[:, None], n=len(x), axis=0).astype(np.float32)
def st(m): return np.stack([m, m], 1).astype(np.float32)
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- timeline (seconds)
T_SKY, T_TRUCK, T_BLACK, T_MAP, T_EARTH, T_FLASH = 3.6, 7.4, 9.967, 10.2, 15.067, 17.617
BEAT = 0.4644; M_OFF = 52.07 - T_TRUCK       # Simulacra: the beat at 52.07 s (start of the big section) lands on the first truck frame

# ---------------------------------------------------------------- voice
voice = np.zeros((N, 2), np.float32); v = load('/home/claude/oct7/voice/voice.wav'); put(voice, v, 0.0)

# ---------------------------------------------------------------- music (one track, continuous, gain automation only)
music = np.zeros((N, 2), np.float32); m0 = 3.685; mt = load('/home/claude/oct7/music/simulacra.mp3', ss=m0 + M_OFF, t=DUR - m0 + 1); put(music, mt, m0)
music *= env([(0, -90), (m0 - 0.01, -90), (m0 + 0.15, -2), (T_TRUCK - 0.6, 0), (T_TRUCK - 0.05, 3), (T_TRUCK, 4), (T_BLACK - 0.02, 4), (T_BLACK + 0.03, -60), (T_MAP - 0.03, -60), (T_MAP + 0.02, -8), (T_EARTH - 0.4, -8), (T_EARTH, -8), (T_FLASH - 0.6, -6), (T_FLASH, -4), (T_FLASH + 0.04, -16), (T_FLASH + 0.5, -60), (DUR, -90)])

# ---------------------------------------------------------------- effects
fx = np.zeros((N, 2), np.float32)
# festival sound system, heard from the crowd: 140 bpm kick + off-beat bass, band-limited; cut dead at the scene change
t = np.arange(int(T_SKY * SR)) / SR; bp = 60 / 140.0; ph = (t % bp); kick = np.sin(2 * np.pi * (45 * ph + (110 - 45) * 0.045 * (1 - np.exp(-ph / 0.045)))) * np.exp(-ph / 0.16)
ob = ((t + bp / 2) % bp); bass = np.sign(np.sin(2 * np.pi * 55 * t)) * np.exp(-ob / 0.12) * (ob < 0.2) * 0.35
lead = (np.sin(2 * np.pi * 220 * t) + 0.5 * np.sin(2 * np.pi * 330 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * (1 / (bp * 4)) * t)) * np.exp(-((t % (bp / 2))) / 0.05) * 0.10
fest = lowpass(st(kick * 0.9 + bass + lead), 900); fest *= np.minimum(1, t / 0.15)[:, None]; fest[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))[:, None]; put(fx, fest, 0.0, -19)
# title stamp + typed label
put(fx, load(SFX + '/stamp.wav'), 0.62, -10)
for k in range(0, 29, 2): put(fx, load(SFX + '/key%d.wav' % (k // 2 % 4)), 1.45 + k / 30.0, -22, pan=-0.3)
# air-raid siren (distant, rising) under the sky shot
ts = np.arange(int((T_TRUCK - T_SKY + 0.6) * SR)) / SR; f = 420 + 170 * (0.5 - 0.5 * np.cos(2 * np.pi * ts / 3.4)) ; phs = 2 * np.pi * np.cumsum(f) / SR
sir = (np.sin(phs) + 0.35 * np.sin(2 * phs) + 0.15 * np.sin(3 * phs)); sir = lowpass(st(sir), 1500) * np.minimum(1, ts / 1.2)[:, None] * np.minimum(1, (ts[-1] - ts) / 0.5)[:, None]
echo = np.zeros_like(sir); d = int(0.27 * SR); echo[d:] = sir[:-d] * 0.45; put(fx, sir + echo, T_SKY + 0.25, -30, pan=0.25)
# paramotor: two-stroke buzz that swells as the wing passes overhead
tp = np.arange(int(3.4 * SR)) / SR; f0 = 92 * (1 + 0.06 * np.clip((1.9 - tp) / 1.9, -1, 1)); php = 2 * np.pi * np.cumsum(f0) / SR
buzz = sum(np.sin(k * php) / k for k in range(1, 9)) * (0.75 + 0.25 * np.sin(2 * np.pi * 23 * tp)); buzz = bandpass(st(buzz), 70, 1400) * (np.exp(-((tp - 2.4) / 1.1) ** 2) * 0.9 + 0.1)[:, None]
put(fx, buzz, T_SKY + 0.4, -24, pan=-0.2)
for tt, pn in ((4.35, -0.5), (5.6, 0.4)): put(fx, load(SFX + '/missile.wav'), tt, -24, pan=pn)
# pickup trucks: engine growl rising to a pass-by, distant shots, then the hit on black
tr = np.arange(int((T_BLACK - T_TRUCK) * SR)) / SR; fe = 58 + 30 * (tr / tr[-1]) ** 2; fe = np.where(tr > tr[-1] - 0.22, fe * (1 - 0.18 * (tr - (tr[-1] - 0.22)) / 0.22), fe); phe = 2 * np.pi * np.cumsum(fe) / SR
eng = sum(np.sin(k * phe + k) / k ** 0.8 for k in range(1, 7)) + 0.25 * rng.standard_normal(len(tr)); eng = lowpass(st(eng), 480) * (0.12 + 0.88 * (tr / tr[-1]) ** 2.2)[:, None]; put(fx, eng, T_TRUCK, -15, pan=0.1)
for tt in (7.95, 8.22, 8.31, 8.9, 9.02, 9.11):
    n = int(0.28 * SR); e = np.exp(-np.arange(n) / (0.035 * SR)); pop = lowpass(st(rng.standard_normal(n) * e), 1600); tail = np.zeros((n + int(0.2 * SR), 2), np.float32); tail[:n] += pop; tail[int(0.11 * SR):int(0.11 * SR) + n] += pop * 0.3
    put(fx, tail, tt, -25, pan=float(rng.uniform(-0.6, 0.6)))
put(fx, load(SFX + '/boom.wav'), T_BLACK - 0.02, -7); put(fx, load(SFX + '/sub.wav'), T_BLACK - 0.02, -8)
# map desk: pen circle, two cards, typed figures, three pen lines
put(fx, load(SFX + '/pen.wav'), T_MAP + 0.15, -16, pan=0.2)
for tc in (T_MAP + 1.0, T_MAP + 1.75):
    put(fx, load(SFX + '/paper.wav'), tc, -14, pan=-0.2)
    for k in range(0, 12, 2): put(fx, load(SFX + '/key%d.wav' % (k // 2 % 4)), tc + 0.14 + k / 30.0, -22, pan=-0.25)
for tl, pn in ((T_MAP + 2.75, 0.0), (T_MAP + 3.05, 0.1), (T_MAP + 3.45, 0.35)): put(fx, load(SFX + '/pen.wav'), tl, -18, pan=pn)

mix = voice * db(0) + music * db(float(os.environ.get('MUSIC', '-7'))) + fx * db(float(os.environ.get('FX', '-4')))
pk = np.abs(mix).max(); print('peak before limit', round(float(pk), 3))
mix = np.tanh(mix * 0.9) / 0.9 if pk > 0.95 else mix
for name, bus in (('voice', voice), ('music', music * db(float(os.environ.get('MUSIC', '-7')))), ('fx', fx * db(float(os.environ.get('FX', '-4')))), ('mix_raw', mix)): sf.write(os.path.join(OUT, name + '.wav'), bus, SR)
