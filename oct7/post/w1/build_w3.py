# October 7 - PART 1 assembly (narration 0-102.5 s). Real news/archive footage + 3 dossier maps + approved text overlay. 1280x720, 30 fps.
import subprocess, os, sys, glob, cv2, numpy as np
R = '/home/claude/oct7/footage/raw/'; M = '/home/claude/oct7/w1/maps/'; SEG = '/home/claude/oct7/w1/seg3/'; M2D = '/home/claude/oct7/w1/maps2/'; LEAD = 0.4; FPS = 30
FIT = 'scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720'
# (id, narration start, source, in-point, extra filter before FIT, transition INTO this shot)
SH = [
 ('a', -0.4, 'day1.mp4', 1167.5, '', 'fade'),
 ('b', 2.60, 'invade.webm', 55.27, '', 'cut'),
 ('c', 5.20, 'shebaa.webm', 365.0, 'crop=1212:682:20:104,', 'cut'),
 ('L3D', 10.25, 'ABS:/home/claude/oct7/w1/anim/launch_A.mp4', 0.2667, '', 'cut'),
 ('k', 14.00, 'carney_wsj.webm', 22.42, '', 'cut'),
 ('j0', 16.60, 'drone_gaza.webm', 30.0, '', 'cut'),
 ('M1s', 19.20, 'ABS:/home/claude/oct7/w1/maps2/WMap1s.mp4', 0, '', 'mix'),
 ('d', 23.40, '../raw2/apr2024.webm', 26.0, 'crop=1536:864:192:0,', 'mix'),
 ('f', 27.50, '../raw2/apr2024.webm', 16.2, 'crop=1536:864:192:0,', 'mix'),
 ('M2', 30.70, 'MAP:WMap2.mp4', 0, '', 'mix'),
 ('g', 34.30, '../raw2/apr2024.webm', 1.0, '', 'mix'),
 ('h', 41.00, '../raw2/jun2025_launch.webm', 20.5, 'crop=1536:864:192:0,', 'cut'),
 ('i', 47.30, '../raw2/dv_b2_midnight.mp4', 46.5, '', 'cut'),
 ('j', 50.50, 'drone_gaza.webm', 8.0, '', 'cut'),
 ('l1', 59.10, '../raw2/cc/video_2029508475932303421.mp4', 21.9, '', 'cut'),
 ('l2', 62.10, '../raw2/dv_lincoln1.mp4', 0.2, '', 'cut'),
 ('n1', 65.20, '../raw2/navy_launch.webm', 5.0, '', 'cut'),
 ('T3D', 68.30, 'ABS:/home/claude/oct7/w1/anim/tomahawk_B.mp4', 1.0, '', 'cut'),
 ('o', 71.00, '../raw2/cc/video_2028178743504564241.mp4', 9.75, '', 'cut'),
 ('p1', 74.70, '../raw2/cc/video_2028153060782973175.mp4', 17.35, '', 'cut'),
 ('p2', 78.50, '../raw2/cc/video_2027814907119321481.mp4', 19.9, '', 'cut'),
 ('M3A', 81.50, 'MAP:WMap3A.mp4', 0, '', 'mix'),
 ('B', 84.90, 'ABS:/home/claude/oct7/w1/anim/bomb_C.mp4', 0, '', 'mix'),
 ('H3D', 87.40, 'ABS:/home/claude/oct7/w1/anim/hall_A.mp4', 0.3333, '', 'cut'),
 ('q1', 91.20, '../raw2/cc/video_2028221114422337776.mp4', 5.98, '', 'cut'),
 ('r', 94.75, '../raw2/cc/video_2028553001644736808.mp4', 0.2, '', 'cut'),
 ('q2', 98.80, '../raw2/cc/video_2028289199678341599.mp4', 3.3, '', 'cut'),
 ('s', 102.20, '../raw2/cc/video_2029222307676238030.mp4', 2.0, '', 'cut'),
 ('t', 110.40, '../raw2/cc/video_2029412335916376164.mp4', 6.5, '', 'cut'),
]
END = 113.7; MIX = 6
fr = lambda n: int(round((n + LEAD) * FPS))
starts = [fr(s[1]) for s in SH] + [fr(END)]
def cut(i, only=None):
    sid, _, src, ss, flt, _ = SH[i]; n = starts[i + 1] - starts[i]; out = SEG + sid + '.mp4'
    if os.path.exists(out) and not (only and sid in only): return
    if src.startswith('MAP:'): cmd = ['ffmpeg', '-v', 'error', '-y', '-i', M + src[4:], '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    elif src.startswith('ABS:'): cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-i', src[4:], '-vf', FIT + ',fps=30', '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    else: cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-i', R + src, '-vf', flt + FIT + ',fps=30', '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]
    subprocess.run(cmd, check=True)
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for i in range(len(SH)): cut(i, only)
# overlay PNG frames: comp frame f = narration second * 30 -> film frame f + LEAD*30
OV = {}
for d in glob.glob(M2D + 'ov_*'):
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
