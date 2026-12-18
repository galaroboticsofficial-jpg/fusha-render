# October 7 - PART 1 assembly (narration 0-102.5 s). Real news/archive footage + 3 dossier maps + approved text overlay. 1280x720, 30 fps.
import subprocess, os, sys, glob, cv2, numpy as np
R = '/home/claude/oct7/footage/raw/'; M = '/home/claude/oct7/w1/maps/'; SEG = '/home/claude/oct7/p3/seg/'; M2D = '/home/claude/oct7/p3/maps/'; LEAD = -202.0; FPS = 30
FIT = 'scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720'
# (id, narration start, source, in-point, extra filter before FIT, transition INTO this shot)
SH = [
 ('a', 202.00, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 14.3, '', 'fade'),
 ('b', 207.00, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 25.3, '', 'mix'),
 ('c', 210.50, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 31.7, '', 'cut'),
 ('d', 213.60, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 100.3, 'crop=1344:756:576:0,', 'cut'),
 ('e', 217.90, 'ABS:/home/claude/oct7/footage/raw3/boats.webm', 62.5, 'crop=720:405:330:130,', 'cut'),
 ('f', 220.40, 'ABS:/home/claude/oct7/footage/raw3/vEC2Hd-ONLE.webm', 48.2, 'crop=1312:738:548:40,', 'cut'),
 ('g', 224.40, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 90.2, '', 'cut'),
 ('h', 227.00, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 29.8, '', 'cut'),
 ('i', 232.50, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 1.6, '', 'cut'),
 ('j', 237.00, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 52.2, '', 'cut'),
 ('k', 242.40, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 92.9, '', 'cut'),
 ('l', 247.50, 'ABS:/home/claude/oct7/footage/raw4/sky0315.mp4', 97.0, 'crop=1536:864:192:0,', 'cut'),
 ('MH', 250.00, 'ABS:/home/claude/oct7/p3/maps/WMapH.mp4', 0, '', 'mix'),
 ('m', 259.70, 'ABS:/home/claude/oct7/footage/raw4/f24.mp4', 25.0, '', 'mix'),
 ('n', 263.70, 'ABS:/home/claude/oct7/footage/raw4/cnn.mp4', 103.0, '', 'cut'),
 ('o', 269.30, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 16.45, 'setpts=1.9*PTS,', 'cut'),
 ('p', 272.30, 'ABS:/home/claude/oct7/footage/raw4/cnn.mp4', 340.0, '', 'cut'),
 ('q', 281.20, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 35.4, '', 'cut'),
 ('r', 287.80, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 67.95, 'setpts=1.3*PTS,', 'cut'),
 ('s', 293.60, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 85.0, 'setpts=2.3*PTS,', 'cut'),
 ('t', 297.50, 'ABS:/home/claude/oct7/footage/raw4/guard.mp4', 82.0, 'setpts=2.2*PTS,crop=1440:810:480:0,', 'cut'),
 ('u', 302.50, 'ABS:/home/claude/oct7/footage/raw4/cnn.mp4', 137.0, '', 'cut'),
 ('w', 309.00, 'ABS:/home/claude/oct7/footage/raw4/abc.mp4', 42.0, 'crop=1024:576:128:0,', 'cut'),
 ('x', 313.40, 'ABS:/home/claude/oct7/footage/raw4/sky0315.mp4', 86.6, 'crop=1536:864:192:0,', 'cut'),
]
END = 318.2; MIX = 6
fr = lambda n: int(round((n + LEAD) * FPS))
starts = [fr(s[1]) for s in SH] + [fr(END)]
def cut(i, only=None):
    sid, _, src, ss, flt, _ = SH[i]; n = starts[i + 1] - starts[i]; out = SEG + sid + '.mp4'
    if os.path.exists(out) and not (only and sid in only): return
    if src.startswith('MAP:'): cmd = ['ffmpeg', '-v', 'error', '-y', '-i', M + src[4:], '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    elif src.startswith('ABS:'): cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-i', src[4:], '-vf', flt + FIT + ',fps=30', '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    else: cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-i', (R + src), '-vf', flt + FIT + ',fps=30', '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    subprocess.run(cmd, check=True)
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for i in range(len(SH)): cut(i, only)
# overlay PNG frames: comp frame f = narration second * 30 -> film frame f + LEAD*30
OV = {}
for d in glob.glob(M2D + 'ov_*'):
    if os.path.isdir(d):
        for p in glob.glob(d + '/*.png'): OV[int(os.path.basename(p).split('-')[-1].split('.')[0])] = p
out = sys.argv[1]; total = starts[-1]
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1280x720', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
prev_last = None; g = 0
for i, s in enumerate(SH):
    cap = cv2.VideoCapture(SEG + s[0] + '.mp4'); n = starts[i + 1] - starts[i]; last = None
    for k in range(n):
        ok, f = cap.read()
        if not ok: f = last.copy()
        last = f; o = f
        if s[5] == 'mix' and k < MIX and prev_last is not None: a = (k + 1) / (MIX + 1); o = cv2.addWeighted(f, a, prev_last, 1 - a, 0)
        if g < 5: o = cv2.convertScaleAbs(o, alpha=(g + 1) / 6.0)
        if total - g <= 10: o = cv2.convertScaleAbs(o, alpha=max(0, (total - g - 1) / 10.0))
        if g in OV:
            p = cv2.imread(OV[g], cv2.IMREAD_UNCHANGED); al = p[:, :, 3:4].astype(np.uint16); o = ((p[:, :, :3].astype(np.uint16) * al + o.astype(np.uint16) * (255 - al)) // 255).astype(np.uint8)
        enc.stdin.write(o.tobytes()); g += 1
    prev_last = last; cap.release()
enc.stdin.close(); enc.wait(); print('frames', g, 'overlay frames', len(OV))
for i, s in enumerate(SH): print(s[0], round(starts[i] / 30, 2), round((starts[i + 1] - starts[i]) / 30, 2))
