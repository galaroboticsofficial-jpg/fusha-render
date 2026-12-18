# October 7 - PART 1 assembly (narration 0-102.5 s). Real news/archive footage + 3 dossier maps + approved text overlay. 1280x720, 30 fps.
import subprocess, os, sys, glob, cv2, numpy as np
R = '/home/claude/oct7/footage/raw/'; M = '/home/claude/oct7/w1/maps/'; SEG = '/home/claude/oct7/p2/seg/'; M2D = '/home/claude/oct7/p2/maps/'; LEAD = -113.2; FPS = 30
FIT = 'scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720'
# (id, narration start, source, in-point, extra filter before FIT, transition INTO this shot)
SH = [
 ('A', 113.20, 'ABS:/home/claude/oct7/footage/raw3/6K3cmnHEKCo.webm', 178.75, 'crop=1760:990:80:90,', 'fade'),
 ('B', 118.40, 'ABS:/home/claude/oct7/footage/raw3/vEC2Hd-ONLE.webm', 40.4, 'crop=1312:738:548:40,', 'cut'),
 ('C', 124.10, '../raw2/cc/video_2029543711407837528.mp4', 0.6, '', 'cut'),
 ('D', 126.70, 'ABS:/home/claude/oct7/footage/raw3/vEC2Hd-ONLE.webm', 59.6, 'crop=1312:738:548:40,', 'cut'),
 ('E', 129.50, 'ABS:/home/claude/oct7/footage/raw3/vEC2Hd-ONLE.webm', 34.35, 'crop=1312:738:548:40,', 'cut'),
 ('F', 134.70, 'ABS:/home/claude/oct7/footage/raw3/6K3cmnHEKCo.webm', 220.5, 'crop=1760:990:80:90,', 'cut'),
 ('G', 137.50, 'ABS:/home/claude/oct7/footage/raw3/boats.webm', 217.3, 'crop=720:405:330:130,', 'cut'),
 ('H', 140.50, 'ABS:/home/claude/oct7/footage/raw3/boats.webm', 136.6, 'crop=720:405:40:130,', 'cut'),
 ('I', 142.80, 'ABS:/home/claude/oct7/footage/raw3/TmValdXcbzk.webm', 33.0, '', 'cut'),
 ('J1', 146.10, 'ABS:/home/claude/oct7/footage/raw3/6K3cmnHEKCo.webm', 206.8, 'crop=1760:990:80:90,', 'cut'),
 ('J2', 149.00, 'ABS:/home/claude/oct7/footage/raw3/TmValdXcbzk.webm', 0.15, '', 'cut'),
 ('MG', 152.50, 'ABS:/home/claude/oct7/p2/maps/WMapG.mp4', 0, '', 'mix'),
 ('K', 164.40, 'ABS:/home/claude/oct7/footage/raw3/77rObFSUkGM.webm', 11.5, '', 'mix'),
 ('MR', 168.30, 'ABS:/home/claude/oct7/p2/maps/WMapR.mp4', 0, '', 'mix'),
 ('N', 172.90, 'ABS:/home/claude/oct7/footage/raw3/nurBe2ap-hY.webm', 0.4, 'crop=960:540:300:180,', 'mix'),
 ('O', 179.60, 'ABS:/home/claude/oct7/footage/raw3/Xi8p3nGqB3A.webm', 161.65, 'setpts=1.45*PTS,crop=1574:885:40:30,', 'cut'),
 ('P', 184.30, 'ABS:/home/claude/oct7/footage/raw3/Xi8p3nGqB3A.webm', 582.05, 'crop=1574:885:40:30,', 'cut'),
 ('Q', 187.00, 'ABS:/home/claude/oct7/footage/raw3/Xi8p3nGqB3A.webm', 165.08, 'setpts=1.75*PTS,crop=1574:885:40:30,', 'cut'),
 ('R', 189.70, 'ABS:/home/claude/oct7/footage/raw3/Xi8p3nGqB3A.webm', 344.0, 'crop=1574:885:40:30,', 'cut'),
 ('S', 196.80, 'ABS:/home/claude/oct7/footage/raw3/w4eYjFLF2KA.webm', 0.3, 'crop=870:490:380:225,', 'cut'),
]
END = 201.9; MIX = 6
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
