# October 7 cold open - assembly: 3D frames (+glow, +titles) + dossier map clip -> one muted 720p stream, then mux with the studio mix.
# usage: python3 assemble.py <frames_dir> <out.mp4> [--allow-missing]
import cv2, numpy as np, subprocess, sys, os
FD, OUT = sys.argv[1], sys.argv[2]; ALLOW = '--allow-missing' in sys.argv
W, H, FPS = 1280, 720, 30
def bloom(im, thr=200, amt=0.5):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); m = cv2.merge([cv2.LUT(g, np.clip((np.arange(256) - thr) * 255.0 / (255 - thr), 0, 255).astype(np.uint8))] * 3)
    hi = cv2.multiply(im, m, scale=1 / 255.0); q = cv2.resize(hi, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA); b = cv2.addWeighted(cv2.GaussianBlur(q, (0, 0), 6), 0.6, cv2.GaussianBlur(q, (0, 0), 18), 0.6, 0)
    return cv2.addWeighted(im, 1.0, cv2.resize(b, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR), amt, 0)
def sharpen(im, amt=0.35): return cv2.addWeighted(im, 1 + amt, cv2.GaussianBlur(im, (0, 0), 1.1), -amt, 0)
def overlay(im, g):
    p = f'/home/claude/oct7/ov/element-{g:03d}.png'
    if not os.path.exists(p): return im
    o = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if o is None or o.shape[2] < 4 or o[..., 3].max() == 0: return im
    a = o[..., 3:4].astype(np.float32) / 255.0; return (im.astype(np.float32) * (1 - a) + o[..., :3].astype(np.float32) * a).astype(np.uint8)
mapcap = cv2.VideoCapture('/home/claude/oct7/map/map720.mp4'); MAPF = []
while True:
    ok, fr = mapcap.read()
    if not ok: break
    MAPF.append(fr)
print('map frames', len(MAPF))
last = {}
def shot(name, f):
    p = os.path.join(FD, f'{name}_{f:04d}.png'); im = cv2.imread(p)
    if im is None:
        if not ALLOW: raise SystemExit('missing ' + p)
        im = last.get(name, np.zeros((H, W, 3), np.uint8))
    last[name] = im; return sharpen(bloom(im))
SEQ = [('fest', f) for f in range(108)] + [('sky', f) for f in range(114)] + [('trucks', f) for f in range(77)] + [('black', 0)] * 7 + [('map', f) for f in range(144)] + [('map', 143)] * 2 + [('earth_B', f) for f in range(99)]
XF = 6; e0 = SEQ.index(('earth_B', 0))       # soft dissolve from the static map into the Earth
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
for g, (name, f) in enumerate(SEQ):
    if name == 'black': im = np.zeros((H, W, 3), np.uint8)
    elif name == 'map': im = MAPF[min(f, len(MAPF) - 1)]
    else: im = shot(name, f)
    if name == 'map' and g < SEQ.index(('map', 0)) + 3:       # 3-frame burn-in from black
        k = (g - SEQ.index(('map', 0)) + 1) / 4.0; im = cv2.convertScaleAbs(im, alpha=k)
    if e0 <= g < e0 + XF: k = (g - e0 + 1) / (XF + 1.0); im = cv2.addWeighted(MAPF[-1], 1 - k, im, k, 0)
    if g >= len(SEQ) - 8: im = cv2.convertScaleAbs(im, alpha=max(0.0, (len(SEQ) - 1 - g) / 8.0))     # fade out on the silence
    ff.stdin.write(overlay(im, g).tobytes())
ff.stdin.close(); ff.wait(); print('frames', len(SEQ), 'dur', len(SEQ) / FPS)
