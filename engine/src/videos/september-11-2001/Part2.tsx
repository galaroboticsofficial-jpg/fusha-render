// SEPTEMBER 11, 2001 - PART 2 (2:07 - 3:52). Same desk language as Part 1; map plates are pre-rendered images (speed rule).
// North+South Tower blueprints -> Manhattan on a CRT TV -> NE chart: AA 77 -> Pentagon plan card -> US chart: airspace closes
// -> clock time-lapse to 12:16 -> Gander plate -> NE chart: UA 93 turns back -> airphone tally (37 calls) -> farmland plate
// -> Shanksville -> distance to Washington.
import React from "react";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import { BurnFlash, clamp, FilmLayer, PenPath, useSec, wobblyEllipse } from "../../styles/dossier/kit";
import {
  along, Blinds, camAt, Cam3D, CK, DepthOfField, dOf, DustBeam, EZ, Fade, geoDense, INK, JetPro, LampPools, LightGrade, P2,
  PaperCard, PenArrow, PulsePro, ProDesk, subPath, SvgTape,
} from "../../styles/dossier/pro";
import { ForeLayer, FG, Letterbox, SectionGrade, Smokestack, DayNight } from "../../styles/dossier/anim";
import { THEMES, ThemeGrade } from "../../styles/dossier/variety";
import { TvManhattan, PlateGander, PlateFarm } from "./Illus2";
import { PW, PH } from "./Illus";
import { neProj, usProj, NE_W, NE_H, US_W, US_H } from "./Plates";
import TL from "./timeline_p2.json";

const E = TL.ev as Record<string, { t: number; cps: number; text: string }>; const M = TL.m as Record<string, number>;
const TH = THEMES.coldWarGrey; const RED = TH.accent;
const P2S = M.p2, P2E = M.end;

// ---------- world layout ----------
const NT = { x: 0, y: 0, w: 1000, h: 1420 }, ST = { x: 1150, y: 40, w: 1000, h: 1420 };
const TV = { x: 3400, y: -150 };
const NE = { x: 0, y: 2900 };
const PENT = { x: 3300, y: 2700, w: 1300, h: 1050 };
const US = { x: 6800, y: 500 };
const CLK = { x: 6700, y: 2350, w: 900, h: 900 };
const GAN = { x: 8900, y: 2600 };
const PHN = { x: 1400, y: 5200, w: 1200, h: 820 };
const FARM = { x: 3900, y: 5200 };

const ne = (ll: P2) => neProj(ll) as P2; const neW = (ll: P2): P2 => { const p = ne(ll); return [NE.x - NE_W / 2 + p[0], NE.y - NE_H / 2 + p[1]]; };
const us = (ll: P2) => usProj(ll) as P2; const usW = (ll: P2): P2 => { const p = us(ll); return [US.x - US_W / 2 + p[0], US.y - US_H / 2 + p[1]]; };
const LL = { iad: [-77.46, 38.94] as P2, ohioS: [-82.6, 38.95] as P2, pent: [-77.056, 38.871] as P2, ewr: [-74.17, 40.69] as P2, ohioN: [-81.6, 41.3] as P2,
  shank: [-78.905, 40.052] as P2, dc: [-77.04, 38.9] as P2, mid93: [-80.2, 40.7] as P2 };
const AA77 = geoDense([LL.iad, [-79.5, 39.2], [-81.6, 39.1], LL.ohioS, [-81.8, 38.6], [-79.6, 38.7], LL.pent], 0.004);
const UA93_W = geoDense([LL.ewr, [-76.5, 40.95], [-79.5, 41.25], LL.ohioN], 0.004);
const UA93_B = geoDense([LL.ohioN, [-81.2, 40.95], LL.mid93], 0.004);
const UA93_C = geoDense([LL.mid93, [-79.6, 40.35], LL.shank], 0.004);
const DCLINE = geoDense([LL.shank, LL.dc], 0.004);

// ---------- camera ----------
const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const IADW = neW(LL.iad), OHSW = neW(LL.ohioS), PNTW = neW(LL.pent), EWRW = neW(LL.ewr), OHNW = neW(LL.ohioN), SHKW = neW(LL.shank), DCW = neW(LL.dc), M93W = neW(LL.mid93);
const bandY = (c: { y: number; h: number }, top: number) => c.y - c.h / 2 + 1300 - (top / 110) * 1080;
const CAM: CK[] = [
  { t: P2S, x: NT.x + 40, y: bandY(NT, 96), z: 1.3, tilt: 7 },
  { t: M.south_card + 0.9, x: mid(NT, ST).x, y: NT.y - 120, z: 0.6, tilt: 8, e: "io" },
  { t: M.south_hit - 0.3, x: mid(NT, ST).x + 60, y: NT.y - 140, z: 0.64, tilt: 8, e: "soft" },
  { t: M.south_hit + 0.4, x: ST.x - 20, y: bandY(ST, 81), z: 1.2, tilt: 7, e: "io" },
  { t: M.tv - 0.05, x: ST.x - 10, y: bandY(ST, 81), z: 1.26, tilt: 7, e: "soft" },
  { t: M.tv + 0.18, x: mid(ST, TV).x, y: -100, z: 0.82, tilt: 3, roll: 1.5, e: "in" },
  { t: M.tv + 0.42, x: TV.x - 40, y: TV.y - 40, z: 1.0, tilt: 2, roll: 0, e: "out" },
  { t: M.aa77 - 0.02, x: TV.x - 20, y: TV.y - 40, z: 1.08, tilt: 2, e: "soft" },
  { t: M.aa77, x: (IADW[0] + OHSW[0]) / 2, y: IADW[1] + 120, z: 1.45, tilt: 28, roll: -2, e: "lin" },
  { t: M.aa77 + 1.2, x: (IADW[0] + OHSW[0]) / 2, y: IADW[1] + 40, z: 0.95, tilt: 14, roll: 0, e: "out" },
  { t: M.pentagon - 0.02, x: PNTW[0] - 100, y: PNTW[1], z: 1.15, tilt: 12, e: "io" },
  { t: M.pentagon, x: PENT.x, y: PENT.y, z: 0.92, tilt: 10, e: "lin" },
  { t: M.airspace - 0.6, x: PENT.x - 60, y: PENT.y + 60, z: 1.22, tilt: 8, e: "soft" },
    { t: M.airspace + 0.1, x: US.x, y: US.y - 200, z: 1.5, tilt: 33, roll: -3, e: "io" },
  { t: M.airspace + 1.8, x: US.x, y: US.y, z: 0.7, tilt: 16, roll: -0.5, e: "out" },
  { t: M.land, x: US.x + 60, y: US.y, z: 0.76, tilt: 14, roll: 0, e: "soft" },
  { t: M.clock - 0.2, x: US.x + 80, y: US.y + 20, z: 0.8, tilt: 13, e: "soft" },
  { t: M.clock + 0.4, x: CLK.x, y: CLK.y, z: 1.0, tilt: 10, e: "io" },
  { t: M.gander - 0.05, x: CLK.x + 20, y: CLK.y, z: 1.08, tilt: 10, e: "soft" },
  { t: M.gander + 0.18, x: mid(CLK, GAN).x, y: CLK.y + 100, z: 0.82, tilt: 3, roll: 1.5, e: "in" },
  { t: M.gander + 0.42, x: GAN.x, y: GAN.y, z: 1.0, tilt: 0, roll: 0, e: "out" },
  { t: M.ua93 - 0.02, x: GAN.x + 30, y: GAN.y + 10, z: 1.07, tilt: 0, e: "soft" },
  { t: M.ua93, x: (EWRW[0] + OHNW[0]) / 2, y: EWRW[1] - 60, z: 1.4, tilt: 26, roll: -2, e: "lin" },
  { t: M.ua93 + 1.4, x: (EWRW[0] + OHNW[0]) / 2 + 420, y: EWRW[1] - 20, z: 0.85, tilt: 13, roll: 0, e: "out" },
  { t: M.ua93_hij + 0.3, x: OHNW[0] + 150, y: OHNW[1] + 40, z: 1.15, tilt: 12, e: "io" },
  { t: M.calls - 0.4, x: M93W[0], y: M93W[1], z: 1.05, tilt: 12, e: "io" },
  { t: M.calls + 0.5, x: PHN.x, y: PHN.y, z: 1.05, tilt: 10, e: "io" },
  { t: M.farm - 0.05, x: PHN.x + 40, y: PHN.y, z: 1.12, tilt: 10, e: "soft" },
  { t: M.farm + 0.18, x: mid(PHN, FARM).x, y: PHN.y - 100, z: 0.82, tilt: 3, roll: -1.5, e: "in" },
  { t: M.farm + 0.42, x: FARM.x, y: FARM.y, z: 1.0, tilt: 0, roll: 0, e: "out" },
  { t: M.throw - 0.05, x: FARM.x + 30, y: FARM.y, z: 1.07, tilt: 0, e: "soft" },
  { t: M.throw + 0.5, x: (M93W[0] + SHKW[0]) / 2, y: (M93W[1] + SHKW[1]) / 2, z: 1.2, tilt: 12, e: "io" },
  { t: M.crash - 0.3, x: SHKW[0], y: SHKW[1], z: 1.35, tilt: 11, e: "io" },
  { t: M.crash + 0.2, x: SHKW[0], y: SHKW[1] + 10, z: 1.7, tilt: 9, e: "crash" },
  { t: M.quiet, x: SHKW[0] + 20, y: SHKW[1], z: 1.6, tilt: 9, e: "soft" },
  { t: M.measure + 0.2, x: (SHKW[0] + DCW[0]) / 2, y: (SHKW[1] + DCW[1]) / 2 - 40, z: 0.95, tilt: 12, e: "io" },
  { t: P2E, x: (SHKW[0] + DCW[0]) / 2, y: (SHKW[1] + DCW[1]) / 2 - 40, z: 0.88, tilt: 12, e: "soft" },
];
const SHAKES = [{ t: M.crash + 0.2, amp: 14, dur: 0.5 }];

// ---------- helpers ----------
const SVG: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) =>
  <svg width={10} height={10} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>{children}</svg>;
const Tape: React.FC<{ k: string; x: number; y: number; size?: number; red?: boolean; anchor?: "start" | "end" | "middle"; out?: number }> = ({ k, x, y, size = 26, red, anchor, out }) =>
  <SvgTape x={x} y={y} text={E[k].text} t={E[k].t} cps={E[k].cps} size={size} red={red} anchor={anchor} out={out} />;

// ---------- tower blueprints ----------
const TowerCard: React.FC<{ c: typeof NT; t0: number; draw: number; band: [number, number]; hit: number; label?: string; labelT?: number; rot: number; north?: boolean }> =
  ({ c, t0, draw, band, hit, label, labelT, rot, north }) => {
    const { s } = useSec(); const W = c.w, H = c.h, X0 = 360, X1 = 640, TOP = 220, BOT = 1300; const fl = (n: number) => BOT - (n / 110) * (BOT - TOP);
    const bu = interpolate(s, [hit, hit + 0.8], [0, 1], { ...clamp, easing: EZ.out });
    return <PaperCard x={c.x} y={c.y} w={W} h={H} rot={rot} t0={t0} from={north ? [0, 0, 0] : [140, -160, 8]}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px), repeating-linear-gradient(90deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px)" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs><pattern id={`dm${c.x}`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={12} stroke={RED} strokeWidth={3.5} /></pattern></defs>
        {label ? <SvgTape x={50} y={80} text={label} t={labelT ?? -10} cps={30} size={32} /> : null}
        <PenPath d={`M${X0},${BOT} L${X0},${TOP} L${X1},${TOP} L${X1},${BOT}`} t={draw} dur={0.9} width={4} color={INK} />
        {north ? <PenPath d={`M${(X0 + X1) / 2},${TOP} L${(X0 + X1) / 2},${TOP - 120}`} t={draw + 0.8} dur={0.3} width={4} color={INK} /> : null}
        <PenPath d={`M${X0 - 160},${BOT} L${X1 + 160},${BOT}`} t={draw + 0.1} dur={0.5} width={3} color={INK} />
        {Array.from({ length: 22 }, (_, i) => <PenPath key={i} d={`M${X0 + 6},${fl((i + 1) * 5)} L${X1 - 6},${fl((i + 1) * 5)}`} t={draw + 0.7 + i * 0.03} dur={0.2} width={1.3} color="rgba(29,25,20,0.4)" />)}
        {bu > 0 ? <g><rect x={X0} y={fl(band[1])} width={(X1 - X0) * bu} height={fl(band[0]) - fl(band[1])} fill={`url(#dm${c.x})`} /><rect x={X0} y={fl(band[1])} width={(X1 - X0) * bu} height={fl(band[0]) - fl(band[1])} fill="rgba(200,60,40,0.22)" /></g> : null}
        {s > hit + 0.4 ? <><Smokestack x={X1 - 30} y={fl(band[1]) - 6} s={s} wind={45} n={16} sc={1.3} /><Smokestack x={X0 + 60} y={fl(band[1]) - 6} s={s + 0.4} wind={55} n={12} sc={1.0} /></> : null}
      </svg>
    </PaperCard>;
  };

// ---------- NE chart (image plate + live overlays) ----------
const NeChart: React.FC = () => {
  const { s } = useSec();
  const a = AA77.map(ne); const ua = interpolate(s, [M.aa77 + 0.2, M.pentagon - 0.1], [0, 1], { ...clamp, easing: EZ.io });
  const a1 = UA93_W.map(ne), a2 = UA93_B.map(ne), a3 = UA93_C.map(ne);
  const u1 = interpolate(s, [M.ua93 + 0.3, M.ua93_hij], [0, 1], { ...clamp, easing: EZ.soft });
  const u2 = interpolate(s, [M.turnback, M.calls], [0, 1], { ...clamp, easing: EZ.io });
  const u3 = interpolate(s, [M.throw + 0.4, M.crash], [0, 1], { ...clamp, easing: EZ.in });
  const p93 = [...subPath(a1, 0, Math.max(0.001, u1)), ...(u2 > 0 ? subPath(a2, 0, u2) : []), ...(u3 > 0 ? subPath(a3, 0, u3) : [])];
  const h93 = along(p93, 1); const wob = s > M.throw ? Math.sin(s * 9) * 22 : 0;
  const op93 = interpolate(s, [M.ua93, M.ua93 + 0.3, M.crash - 0.05, M.crash], [0, 1, 1, 0], clamp);
  const ha = along(a, Math.max(0.001, ua)); const op77 = interpolate(s, [M.aa77, M.aa77 + 0.3, M.pentagon - 0.2, M.pentagon], [0, 1, 1, 0], clamp);
  const mU = interpolate(s, [M.measure, M.measure + 1.2], [0, 1], { ...clamp, easing: EZ.io }); const dl = DCLINE.map(ne);
  return <div style={{ position: "absolute", left: NE.x - NE_W / 2, top: NE.y - NE_H / 2, width: NE_W, height: NE_H, transform: "rotate(-0.6deg)", boxShadow: "30px 50px 90px rgba(0,0,0,0.7)" }}>
    <Img src={staticFile("september-11-2001/ne_plate.jpg")} style={{ position: "absolute", inset: 0, width: NE_W, height: NE_H }} />
    <svg width={NE_W} height={NE_H} style={{ position: "absolute", overflow: "hidden" }}>
      {/* AA 77 */}
      {s > M.aa77 && s < M.ua93 ? <g>
        <PulsePro x={ne(LL.iad)[0]} y={ne(LL.iad)[1]} t={M.aa77} r={12} color={RED} />
        <path d={dOf(subPath(a, 0, Math.max(0.001, ua)))} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
        {op77 > 0 ? <JetPro p={ha.p} ang={ha.ang} trail={subPath(a, Math.max(0, ua - 0.08), ua)} size={70} alt={34} op={op77} /> : null}
        <SvgTape x={ne(LL.ohioS)[0] + 120} y={ne(LL.ohioS)[1] - 70} text={E.L_aa77.text} t={E.L_aa77.t} cps={E.L_aa77.cps} size={28} red />
        <PulsePro x={ne(LL.pent)[0]} y={ne(LL.pent)[1]} t={M.pent_hit} r={14} color={RED} />
        <SvgTape x={ne(LL.pent)[0] - 40} y={ne(LL.pent)[1] - 70} anchor="end" text={E.L_0937.text} t={E.L_0937.t} cps={E.L_0937.cps} size={32} />
      </g> : null}
      {/* UA 93 */}
      {s > M.ua93 ? <g>
        <PulsePro x={ne(LL.ewr)[0]} y={ne(LL.ewr)[1]} t={M.ua93} r={12} color={RED} />
        <SvgTape x={ne(LL.ewr)[0] - 40} y={ne(LL.ewr)[1] + 80} anchor="end" text={E.L_ua93.text} t={E.L_ua93.t} cps={E.L_ua93.cps} size={30} red />
        <path d={dOf(p93)} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
        {s > M.ua93_hij - 0.3 ? <><PenPath d={wobblyEllipse(ne(LL.ohioN)[0], ne(LL.ohioN)[1], 80, 56, 4)} t={M.ua93_hij} dur={0.45} width={5} color={RED} />
          <SvgTape x={ne(LL.ohioN)[0] - 40} y={ne(LL.ohioN)[1] + 110} text={E.L_0928.text} t={E.L_0928.t} cps={E.L_0928.cps} size={30} /></> : null}
        {op93 > 0 ? <g transform={`rotate(${wob},${h93.p[0]},${h93.p[1]})`}><JetPro p={h93.p} ang={h93.ang} trail={subPath(p93, 0.9, 1)} size={70} alt={30} op={op93} /></g> : null}
        {s > M.crash ? <><PulsePro x={ne(LL.shank)[0]} y={ne(LL.shank)[1]} t={M.crash} r={14} color={RED} /><Smokestack x={ne(LL.shank)[0]} y={ne(LL.shank)[1] - 6} s={s} wind={30} n={12} sc={0.8} />
          <SvgTape x={ne(LL.shank)[0] - 40} y={ne(LL.shank)[1] - 80} text={E.L_1003.text} t={E.L_1003.t} cps={E.L_1003.cps} size={32} anchor="end" /></> : null}
        {mU > 0 ? <g><path d={dOf(subPath(dl, 0, mU))} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="4 9" strokeLinecap="round" />
          <circle cx={along(dl, mU).p[0]} cy={along(dl, mU).p[1]} r={8} fill={INK} /><PulsePro x={ne(LL.dc)[0]} y={ne(LL.dc)[1]} t={M.measure + 1.1} r={14} color={RED} />
          <SvgTape x={along(dl, 0.5).p[0] + 60} y={along(dl, 0.5).p[1] + 30} text={E.L_dc.text} t={E.L_dc.t} cps={E.L_dc.cps} size={32} red /></g> : null}
      </g> : null}
    </svg>
  </div>;
};

// ---------- Pentagon plan card ----------
const pentPts = (r: number, cx: number, cy: number) => Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5 + Math.PI / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as P2; });
const Pentagon: React.FC = () => {
  const { s } = useSec(); if (s < M.pentagon - 0.3) return null; const W = PENT.w, H = PENT.h, cx = 640, cy = 540;
  const rings = [380, 330, 280, 230, 180, 130];
  const hatch = interpolate(s, [M.pentagon + 0.5, M.pentagon + 1.4], [0, 1], { ...clamp, easing: EZ.out });
  const wedge = pentPts(390, cx, cy); const wedgeIn = pentPts(140, cx, cy);
  return <PaperCard x={PENT.x} y={PENT.y} w={W} h={H} rot={1.5} t0={M.pentagon} from={[120, -140, 8]}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px), repeating-linear-gradient(90deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs><pattern id="pdmg" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={12} stroke={RED} strokeWidth={3.5} /></pattern>
        <clipPath id="pwedge"><polygon points={`${wedge[2][0]},${wedge[2][1]} ${wedge[3][0]},${wedge[3][1]} ${wedgeIn[3][0]},${wedgeIn[3][1]} ${wedgeIn[2][0]},${wedgeIn[2][1]}`} /></clipPath></defs>
      {rings.map((r, i) => <PenPath key={r} d={"M" + pentPts(r, cx, cy).map((p) => p.join(",")).join(" L") + " Z"} t={M.pentagon + 0.15 + i * 0.12} dur={0.5} width={i === 0 || i === rings.length - 1 ? 4 : 1.6} color={INK} />)}
      {pentPts(380, cx, cy).map((p, i) => <PenPath key={i} d={`M${p[0]},${p[1]} L${pentPts(130, cx, cy)[i][0]},${pentPts(130, cx, cy)[i][1]}`} t={M.pentagon + 0.7 + i * 0.05} dur={0.3} width={1.4} color="rgba(29,25,20,0.5)" />)}
      {hatch > 0 ? <g clipPath="url(#pwedge)" opacity={hatch}><rect width={W} height={H} fill="url(#pdmg)" /><rect width={W} height={H} fill="rgba(200,60,40,0.2)" /></g> : null}
      <PenArrow pts={[[90, 1000], [230, 900], [380, 800]] as P2[]} t={M.pentagon + 0.3} dur={0.4} width={6} color={RED} />
      {s > M.pentagon + 0.9 ? <><Smokestack x={(wedge[2][0] + wedge[3][0]) / 2} y={(wedge[2][1] + wedge[3][1]) / 2} s={s} wind={60} n={14} sc={1.1} /></> : null}
    </svg>
  </PaperCard>;
};

// ---------- US chart: airspace closes ----------
const HUBS: P2[] = [[-84.43, 33.64], [-87.9, 41.98], [-97.04, 32.9], [-104.67, 39.86], [-118.41, 33.94], [-122.38, 37.62], [-122.31, 47.45], [-73.78, 40.64], [-71, 42.36], [-80.29, 25.79],
  [-112.01, 33.43], [-95.34, 29.98], [-93.22, 44.88], [-83.35, 42.21], [-80.94, 35.21], [-115.15, 36.08], [-111.98, 40.79], [-90.37, 38.75], [-94.71, 39.3], [-80.23, 40.49]];
const DOTS = Array.from({ length: 520 }, (_, i) => { const h = HUBS[Math.floor(random(`h${i}`) * HUBS.length)]; const g = () => (random(`g${i}${Math.random}`) - 0.5);
  const lon = Math.min(-68, Math.max(-123, h[0] + (random(`x${i}`) - 0.5) * 12)); const lat = Math.min(48.5, Math.max(26, h[1] + (random(`y${i}`) - 0.5) * 7));
  const near = HUBS.reduce((b, p) => (Math.hypot(p[0] - lon, p[1] - lat) < Math.hypot(b[0] - lon, b[1] - lat) ? p : b), HUBS[0]);
  return { ll: [lon, lat] as P2, ang: random(`a${i}`) * 360, sp: 6 + random(`s${i}`) * 10, near, lag: random(`l${i}`) }; });
const UsChart: React.FC = () => {
  const { s } = useSec(); if (s < M.airspace - 1.5 || s > M.gander + 1) return null;
  return <div style={{ position: "absolute", left: US.x - US_W / 2, top: US.y - US_H / 2, width: US_W, height: US_H, transform: "rotate(0.5deg)", boxShadow: "30px 50px 90px rgba(0,0,0,0.7)" }}>
    <Img src={staticFile("september-11-2001/us_plate.jpg")} style={{ position: "absolute", inset: 0, width: US_W, height: US_H }} />
    <svg width={US_W} height={US_H} style={{ position: "absolute", overflow: "hidden" }}>
      {DOTS.map((d, i) => { const p0 = us(d.ll); const fly = (s - M.airspace) * d.sp; const a = d.ang * Math.PI / 180; const pf: P2 = [p0[0] + Math.cos(a) * fly, p0[1] + Math.sin(a) * fly];
        const u = interpolate(s, [M.land + d.lag * 2.5, M.land + d.lag * 2.5 + 1.2], [0, 1], { ...clamp, easing: EZ.io }); const pn = us(d.near);
        const p: P2 = [pf[0] + (pn[0] - pf[0]) * u, pf[1] + (pn[1] - pf[1]) * u]; const op = interpolate(s, [M.airspace - 0.5 + d.lag, M.airspace + d.lag, M.land + d.lag * 2.5 + 1.0, M.land + d.lag * 2.5 + 1.3], [0, 1, 1, 0], clamp);
        return op > 0 ? <g key={i} transform={`translate(${p[0]},${p[1]}) rotate(${d.ang})`} opacity={op}><path d="M-9,0 L9,-1 Q12,0 9,1 Z M-2,-1 L-6,-8 L-3,-8 L3,-1 Z M-2,1 L-6,8 L-3,8 L3,1 Z" fill={INK} /></g> : null; })}
      {HUBS.map((h, i) => s > M.land ? <PulsePro key={i} x={us(h)[0]} y={us(h)[1]} t={M.land + i * 0.05} r={7} color={RED} /> : null)}
      <Tape k="L_0945" x={700} y={1180} size={52} />
      <Tape k="L_4500" x={700} y={1270} size={46} red />
      <Tape k="L_700" x={700} y={1350} size={40} />
    </svg>
  </div>;
};
const Clock: React.FC = () => {
  const { s } = useSec(); if (s < M.clock - 0.4) return null; const { w, h } = CLK; const r = 330;
  const mins = interpolate(s, [M.clock + 0.2, M.empty], [9 * 60 + 45, 12 * 60 + 16], { ...clamp, easing: EZ.io });
  const hand = (deg: number, len: number, wd: number, c: string) => <line x1={0} y1={0} x2={Math.sin(deg * Math.PI / 180) * len} y2={-Math.cos(deg * Math.PI / 180) * len} stroke={c} strokeWidth={wd} strokeLinecap="round" />;
  return <PaperCard x={CLK.x} y={CLK.y} w={w} h={h} rot={-2} t0={M.clock - 0.2} from={[-100, -120, -8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}><g transform={`translate(${w / 2},${h / 2 + 30})`}>
      <circle r={r} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, l = i % 5 ? 10 : 28; return <line key={i} x1={Math.sin(a) * (r - 8)} y1={-Math.cos(a) * (r - 8)} x2={Math.sin(a) * (r - 8 - l)} y2={-Math.cos(a) * (r - 8 - l)} stroke={INK} strokeWidth={i % 5 ? 2 : 5} />; })}
      {hand((mins / 60) * 30, r * 0.5, 12, INK)}{hand((mins % 60) * 6, r * 0.78, 8, INK)}<circle r={14} fill={RED} /></g>
      <Tape k="L_1216" x={40} y={70} size={40} red />
    </svg>
  </PaperCard>;
};

// ---------- airphone + 37-call tally ----------
const Phone: React.FC = () => {
  const { s } = useSec(); if (s < M.calls - 0.3) return null; const { w, h } = PHN;
  const n = Math.floor(interpolate(s, [M.tally + 0.1, M.tally + 0.1 + 37 * 0.06], [0, 37], clamp));
  return <PaperCard x={PHN.x} y={PHN.y} w={w} h={h} rot={1.4} t0={M.calls} from={[-90, -130, 8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}>
      <g transform="translate(200,420)">
        <PenPath d="M-90,-250 L90,-250 L90,250 L-90,250 Z" t={M.calls + 0.2} dur={0.6} width={4} color={INK} />
        <PenPath d="M-60,-200 L60,-200 L60,-60 L-60,-60 Z" t={M.calls + 0.5} dur={0.4} width={3} color={INK} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-40 + (i % 3) * 40} cy={-10 + Math.floor(i / 3) * 44} r={13} fill="none" stroke={INK} strokeWidth={2.5} opacity={interpolate(s, [M.calls + 0.7 + i * 0.03, M.calls + 0.8 + i * 0.03], [0, 1], clamp)} />)}
        <PenPath d="M90,-150 Q170,-150 170,0 Q170,180 90,200" t={M.calls + 0.9} dur={0.4} width={4} color={INK} />
      </g>
      <g transform="translate(420,200)">{Array.from({ length: n }, (_, i) => { const grp = Math.floor(i / 5), k = i % 5; const gx = (grp % 4) * 170, gy = Math.floor(grp / 4) * 150;
        return k < 4 ? <line key={i} x1={gx + k * 26} y1={gy} x2={gx + k * 26 + 4} y2={gy + 100} stroke={INK} strokeWidth={6} strokeLinecap="round" /> :
          <line key={i} x1={gx - 12} y1={gy + 80} x2={gx + 98} y2={gy + 14} stroke={RED} strokeWidth={6} strokeLinecap="round" />; })}</g>
      <Tape k="L_37" x={420} y={h - 80} size={44} red />
    </svg>
  </PaperCard>;
};

const FORE: FG[] = [{ x: -800, y: 600, r: 240, f: 1.7, kind: "disc" }, { x: 2600, y: 1500, r: 170, f: 1.8, kind: "ring" }, { x: 5200, y: 3900, r: 200, f: 1.7, kind: "bar", rot: -25 }, { x: 8000, y: 1400, r: 180, f: 1.75, kind: "disc", op: 0.9 }];

const World: React.FC = () => {
  const { s } = useSec(); const c = camAt(CAM, s);
  return <AbsoluteFill style={{ background: "#0b0c0b" }}>
    <Cam3D keys={CAM} shakes={SHAKES} hand={1}>
      <ProDesk x0={-3000} y0={-2000} w={14000} h={9600} />
      <LampPools pools={[{ x: mid(NT, ST).x, y: NT.y, r: 1500 }, { x: TV.x, y: TV.y, r: 1300 }, { x: NE.x, y: NE.y, r: 1900, a: 0.18 }, { x: PENT.x, y: PENT.y, r: 1100 }, { x: US.x, y: US.y, r: 1900, a: 0.18 }, { x: CLK.x, y: CLK.y, r: 900 }, { x: PHN.x, y: PHN.y, r: 1000 }]} />
      <TowerCard c={NT} t0={-10} draw={-10} band={[93, 99]} hit={-10} label="08:46 · NORTH TOWER" north rot={-1.2} />
      <TowerCard c={ST} t0={M.south_card} draw={M.south_card + 0.25} band={[77, 85]} hit={M.south_hit} label={E.L_0903.text} labelT={E.L_0903.t} rot={1.4} />
      <TvManhattan x={TV.x} y={TV.y} t0={M.tv} t1={M.aa77} />
      <NeChart />
      <Pentagon />
      <UsChart />
      <Clock />
      <PlateGander x={GAN.x} y={GAN.y} t0={M.gander} t1={M.ua93} />
      <Phone />
      <PlateFarm x={FARM.x} y={FARM.y} t0={M.farm} t1={M.throw} />
      <Blinds x0={-3000} y0={-2000} w={14000} h={9600} op={0.14} />
    </Cam3D>
    <ForeLayer cam={CAM} items={FORE} />
    <DepthOfField amt={Math.max(0, c.tilt - 4) / 4.5} />
    <DayNight a={M.clock + 0.2} b={M.empty} cycles={1} depth={0.25} />
    <SectionGrade a={M.pentagon + 5.5} b={M.airspace - 0.2} sat={0.55} bright={0.9} />
    <SectionGrade a={M.quiet} b={M.measure} sat={0.5} bright={0.88} />
    <Letterbox a={M.pentagon} b={M.airspace - 0.3} h={110} />
    <DustBeam />
    <LightGrade v={0.7} />
    <ThemeGrade theme={TH} />
    <BurnFlash t={M.aa77} dur={0.4} />
    <BurnFlash t={M.ua93} dur={0.45} />
    <BurnFlash t={M.pentagon} dur={0.35} />
    <FilmLayer vignette={0.35} />
  </AbsoluteFill>;
};
export const PART2_FRAMES = Math.round((P2E - P2S) * 30);
export const Sept11Part2: React.FC = () => <Sequence from={-Math.round(P2S * 30)}><World /></Sequence>;

/** 720p draft wrapper (speed rule): same 1920 world, scaled to a native 1280x720 composition */
export const Sept11Part2_720: React.FC = () => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}><Sept11Part2 /></div>;
