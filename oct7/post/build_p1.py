# October 7 - PART 1 assembly (narration 0-102.5 s). Real news/archive footage + 3 dossier maps + approved text overlay. 1280x720, 30 fps.
import subprocess, os, sys, glob, cv2, numpy as np
R = '/home/claude/oct7/footage/raw/'; M = '/home/claude/oct7/p1/maps/'; SEG = '/home/claude/oct7/p1/seg/'; LEAD = 0.4; FPS = 30
FIT = 'scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720'
# (id, narration start, source, in-point, extra filter before FIT, transition INTO this shot)
SH = [
 ('A', -0.4, 'day1.mp4', 130.10, '', 'fade'),
 ('B', 2.20, 'day1.mp4', 1002.30, '', 'cut'),
 ('C', 5.10, 'day1.mp4', 164.30, 'setpts=1.138*PTS,', 'cut'),
 ('D1', 10.05, 'day1.mp4', 111.20, '', 'cut'),
 ('D2', 12.75, 'day1.mp4', 178.80, '', 'cut'),
 ('E', 14.40, 'day2.mp4', 286.95, '', 'cut'),
 ('F', 16.45, 'day2.mp4', 329.60, '', 'cut'),
 ('MK', 18.75, 'MAP:kib.mp4', 0, '', 'mix'),
 ('I1', 26.00, 'kfar_reuters.mp4', 11.10, '', 'mix'),
 ('I2', 29.20, 'kfar_reuters.mp4', 23.45, '', 'cut'),
 ('J1', 32.40, 'day1.mp4', 134.58, '', 'cut'),
 ('J2', 35.90, 'day1.mp4', 138.22, '', 'cut'),
 ('K', 38.30, 'wsj_capture.webm', 37.60, '', 'cut'),
 ('L', 47.00, 'kfar_reuters.mp4', 81.30, '', 'cut'),
 ('M', 48.70, 'day1.mp4', 1370.0, '', 'cut'),
 ('N', 53.50, 'day2.mp4', 231.80, '', 'cut'),
 ('O', 56.40, 'day1.mp4', 1167.5, '', 'cut'),
 ('P', 58.50, 'day2.mp4', 419.50, '', 'cut'),
 ('MN', 61.20, 'MAP:north.mp4', 0, '', 'mix'),
 ('R', 64.00, 'shebaa.webm', 365.0, 'crop=1212:682:20:104,', 'mix'),
 ('MS', 69.40, 'MAP:spread.mp4', 0, '', 'mix'),
 ('T', 77.90, 'carney_wsj.webm', 22.42, '', 'cut'),
 ('U', 80.80, 'galaxy.mp4', 0.40, '', 'cut'),
 ('V', 83.70, 'invade.webm', 55.27, '', 'cut'),
 ('W', 88.20, 'release.webm', 19.00, 'crop=720:405:0:470,', 'cut'),
 ('X', 92.70, 'day2.mp4', 411.30, '', 'cut'),
 ('Y', 94.50, 'drone_gaza.webm', 8.00, '', 'cut'),
]
END = 103.0; MIX = 6
fr = lambda n: int(round((n + LEAD) * FPS))
starts = [fr(s[1]) for s in SH] + [fr(END)]
def cut(i, only=None):
    sid, _, src, ss, flt, _ = SH[i]; n = starts[i + 1] - starts[i]; out = SEG + sid + '.mp4'
    if only and sid not in only and os.path.exists(out): return
    if src.startswith('MAP:'): cmd = ['ffmpeg', '-v', 'error', '-y', '-i', M + src[4:], '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    else: cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-i', R + src, '-vf', flt + FIT + ',fps=30', '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    subprocess.run(cmd, check=True)
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for i in range(len(SH)): cut(i, only)
# overlay PNG frames: comp frame f = narration second * 30 -> film frame f + LEAD*30
OV = {}
for d in glob.glob(M + 'ov_*'):
    if os.path.isdir(d):
        for p in glob.glob(d + '/*.png'): OV[int(os.path.basename(p).split('-')[-1].split('.')[0]) + int(LEAD * FPS)] = p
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
