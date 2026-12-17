// SEPTEMBER 11, 2001 - PART 3 (3:52 - end). Quiet: the towers' blueprints erase into dust, ghost outlines remain;
// 7 WTC; casualty data card; firefighters + debris; whole-desk montage (firefighters, controllers, Gander, the 40);
// memorial pools at dusk; lamp dims, fade.
import React from "react";
import { AbsoluteFill, interpolate, random, Sequence } from "remotion";
import { noise2D } from "@remotion/noise";
import { T } from "../../styles/dossier/tokens";
import { clamp, FilmLayer, PenPath, Roll, useSec } from "../../styles/dossier/kit";
import { Blinds, camAt, Cam3D, CK, DepthOfField, DustBeam, EZ, Fade, INK, LampPools, LightGrade, P2, PaperCard, ProDesk, SvgTape } from "../../styles/dossier/pro";
import { ForeLayer, FG, SectionGrade, Smokestack } from "../../styles/dossier/anim";
import { THEMES, ThemeGrade } from "../../styles/dossier/variety";
import { SkyEngraved, Skyline } from "../../styles/dossier/env";
import { PlateGander } from "./Illus2";
import { PW, PH } from "./Illus";
import TL from "./timeline_p3.json";

const E = TL.ev as Record<string, any>; const M = TL.m as Record<string, number>;
const TH = THEMES.coldWarGrey; const RED = TH.accent;
const P3S = M.p3, P3E = M.end;

const NT = { x: 0, y: 0, w: 1000, h: 1420 }, ST = { x: 1150, y: 40, w: 1000, h: 1420 };
const W7 = { x: 2650, y: 160, w: 760, h: 980 };
const DATA = { x: 2750, y: 1750, w: 1500, h: 950 };
const FIRE = { x: 600, y: 1900, w: 1150, h: 820 };
const DEB = { x: -1000, y: 1700, w: 950, h: 720 };
const LED = { x: -1000, y: 2700, w: 1100, h: 820 };
const STRIP = { x: 600, y: 2650, w: 1100, h: 520 };
const GAN = { x: 600, y: 3460 };
const PHN = { x: 600, y: 4370, w: 1000, h: 700 };
const POOL = { x: 600, y: 5280 };

const CAM: CK[] = [
  { t: P3S, x: (NT.x + ST.x) / 2, y: -60, z: 0.62, tilt: 8 },
  { t: M.fall_s - 0.6, x: (NT.x + ST.x) / 2 + 20, y: -60, z: 0.68, tilt: 8, e: "soft" },
  { t: M.fall_n + 2.5, x: (NT.x + ST.x) / 2, y: -40, z: 0.66, tilt: 8, e: "soft" },
  { t: M.wtc7 + 0.6, x: W7.x, y: W7.y, z: 0.95, tilt: 9, e: "io" },
  { t: M.data - 0.2, x: W7.x + 20, y: W7.y, z: 1.0, tilt: 9, e: "soft" },
  { t: M.data + 0.8, x: DATA.x, y: DATA.y, z: 0.98, tilt: 10, e: "io" },
  { t: M.fire - 0.3, x: DATA.x + 30, y: DATA.y, z: 1.06, tilt: 9, e: "soft" },
  { t: M.fire + 0.7, x: FIRE.x, y: FIRE.y, z: 1.08, tilt: 10, e: "io" },
  { t: M.debris - 0.2, x: FIRE.x - 20, y: FIRE.y, z: 1.14, tilt: 10, e: "soft" },
  { t: M.debris + 0.7, x: DEB.x, y: DEB.y, z: 1.2, tilt: 10, e: "io" },
  { t: M.desk - 0.1, x: DEB.x + 20, y: DEB.y, z: 1.26, tilt: 10, e: "soft" },
  { t: M.desk + 0.5, x: LED.x, y: LED.y, z: 1.0, tilt: 9, e: "io" },
  { t: 294.6, x: LED.x + 30, y: LED.y + 10, z: 1.14, tilt: 9, e: "soft" },
  { t: 295.7, x: 900, y: 2600, z: 0.33, tilt: 0, roll: 1.5, e: "io" },
  { t: M.f_fire - 0.6, x: 950, y: 2600, z: 0.36, tilt: 0, roll: 0, e: "soft" },
  { t: M.f_fire + 0.4, x: FIRE.x, y: FIRE.y, z: 0.95, tilt: 10, e: "io" },
  { t: M.f_ctrl - 0.5, x: FIRE.x + 20, y: FIRE.y, z: 1.0, tilt: 10, e: "soft" },
  { t: M.f_ctrl + 0.3, x: STRIP.x, y: STRIP.y, z: 1.05, tilt: 10, e: "io" },
  { t: M.f_town - 0.5, x: STRIP.x + 20, y: STRIP.y, z: 1.09, tilt: 10, e: "soft" },
  { t: M.f_town + 0.4, x: GAN.x, y: GAN.y, z: 0.95, tilt: 4, e: "io" },
  { t: M.f_sky - 0.5, x: GAN.x, y: GAN.y + 20, z: 0.98, tilt: 4, e: "soft" },
  { t: M.f_sky + 0.3, x: PHN.x, y: PHN.y, z: 1.08, tilt: 9, e: "io" },
  { t: M.pools - 1.1, x: PHN.x + 20, y: PHN.y, z: 1.12, tilt: 9, e: "soft" },
  { t: M.pools + 0.3, x: POOL.x, y: POOL.y, z: 1.0, tilt: 0, e: "io" },
  { t: M.dim - 2, x: POOL.x, y: POOL.y + 10, z: 0.95, tilt: 0, e: "soft" },
  { t: P3E, x: POOL.x, y: POOL.y + 20, z: 0.62, tilt: 2, e: "io" },
];

const Tape: React.FC<{ k: string; x: number; y: number; size?: number; red?: boolean; anchor?: "start" | "end" | "middle" }> = ({ k, x, y, size = 26, red, anchor }) =>
  <SvgTape x={x} y={y} text={E[k].text} t={E[k].t} cps={E[k].cps} size={size} red={red} anchor={anchor} />;

// ---------- tower blueprint that erases downward into dust ----------
const Dust: React.FC<{ x: number; y: number; t: number; w: number }> = ({ x, y, t, w }) => { const { s } = useSec(); if (s < t) return null;
  const u = interpolate(s, [t, t + 3.5], [0, 1], { ...clamp, easing: EZ.out }); const op = interpolate(s, [t, t + 0.6, t + 6, t + 9], [0, 0.75, 0.55, 0.25], clamp);
  return <g opacity={op}>{Array.from({ length: 22 }, (_, i) => { const a = random(`d${t}${i}`); const r = 40 + a * 90 * (0.4 + u);
    return <circle key={i} cx={x + (random(`dx${t}${i}`) - 0.5) * w * (0.6 + u * 1.4)} cy={y - random(`dy${t}${i}`) * 260 * u} r={r} fill="rgba(120,114,104,0.35)" />; })}</g>; };
const Tower: React.FC<{ c: typeof NT; band: [number, number]; fall: number; label: string; tapeK: string; north?: boolean; rot: number }> = ({ c, band, fall, label, tapeK, north, rot }) => {
  const { s } = useSec(); const W = c.w, H = c.h, X0 = 360, X1 = 640, TOP = 220, BOT = 1300; const fl = (n: number) => BOT - (n / 110) * (BOT - TOP);
  const er = interpolate(s, [fall, fall + 2.2], [0, 1], { ...clamp, easing: EZ.in }); const cut = TOP - 130 + (BOT - TOP + 130) * er;
  const ghost = interpolate(s, [M.ghost, M.ghost + 0.8], [0, 1], clamp);
  return <PaperCard x={c.x} y={c.y} w={W} h={H} rot={rot} t0={-10}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px), repeating-linear-gradient(90deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs><clipPath id={`er${c.x}`}><rect x={0} y={cut} width={W} height={H} /></clipPath>
        <pattern id={`d3${c.x}`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={12} stroke={RED} strokeWidth={3.5} /></pattern></defs>
      <SvgTape x={50} y={80} text={label} t={-10} cps={30} size={32} />
      <g clipPath={`url(#er${c.x})`}>
        <path d={`M${X0},${BOT} L${X0},${TOP} L${X1},${TOP} L${X1},${BOT}`} fill="none" stroke={INK} strokeWidth={4} />
        {north ? <path d={`M${(X0 + X1) / 2},${TOP} L${(X0 + X1) / 2},${TOP - 120}`} stroke={INK} strokeWidth={4} /> : null}
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={X0 + 6} y1={fl((i + 1) * 5)} x2={X1 - 6} y2={fl((i + 1) * 5)} stroke="rgba(29,25,20,0.4)" strokeWidth={1.3} />)}
        <rect x={X0} y={fl(band[1])} width={X1 - X0} height={fl(band[0]) - fl(band[1])} fill={`url(#d3${c.x})`} /><rect x={X0} y={fl(band[1])} width={X1 - X0} height={fl(band[0]) - fl(band[1])} fill="rgba(200,60,40,0.22)" />
      </g>
      {er < 0.05 ? <><Smokestack x={X1 - 30} y={fl(band[1]) - 6} s={s} wind={45} n={16} sc={1.3} /><Smokestack x={X0 + 60} y={fl(band[1]) - 6} s={s + 0.4} wind={55} n={12} sc={1.0} /></> : null}
      <path d={`M${X0 - 160},${BOT} L${X1 + 160},${BOT}`} stroke={INK} strokeWidth={3} />
      <Dust x={(X0 + X1) / 2} y={BOT} t={fall + 0.3} w={X1 - X0} />
      {ghost > 0 ? <path d={`M${X0},${BOT} L${X0},${TOP} L${X1},${TOP} L${X1},${BOT}`} fill="none" stroke="rgba(29,25,20,0.45)" strokeWidth={2.5} strokeDasharray="10 10" opacity={ghost} /> : null}
      {north && ghost > 0 ? <g opacity={ghost}><line x1={X0 - 70} y1={TOP} x2={X0 - 70} y2={BOT} stroke={INK} strokeWidth={2} /><line x1={X0 - 90} y1={TOP} x2={X0 - 50} y2={TOP} stroke={INK} strokeWidth={2} /><line x1={X0 - 90} y1={BOT} x2={X0 - 50} y2={BOT} stroke={INK} strokeWidth={2} />
        <g transform={`translate(${X0 - 90},${(TOP + BOT) / 2}) rotate(-90)`}><Tape k="L_110" x={0} y={0} size={28} anchor="middle" /></g></g> : null}
      <Tape k={tapeK} x={W - 40} y={170} size={46} red anchor="end" />
    </svg>
  </PaperCard>;
};
const Wtc7: React.FC = () => { const { s } = useSec(); if (s < M.wtc7 - 0.3) return null; const { w, h } = W7; const X0 = 230, X1 = 530, TOP = 260, BOT = 860;
  const er = interpolate(s, [M.fall_7, M.fall_7 + 1.6], [0, 1], { ...clamp, easing: EZ.in }); const cut = TOP + (BOT - TOP) * er;
  return <PaperCard x={W7.x} y={W7.y} w={w} h={h} rot={2.5} t0={M.wtc7} from={[100, -120, 8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}><defs><clipPath id="e7"><rect x={0} y={cut} width={w} height={h} /></clipPath></defs>
      <g clipPath="url(#e7)"><PenPath d={`M${X0},${BOT} L${X0},${TOP} L${X1},${TOP} L${X1},${BOT}`} t={M.wtc7 + 0.2} dur={0.6} width={4} color={INK} />
        {Array.from({ length: 12 }, (_, i) => <PenPath key={i} d={`M${X0 + 6},${TOP + 40 + i * 48} L${X1 - 6},${TOP + 40 + i * 48}`} t={M.wtc7 + 0.6 + i * 0.03} dur={0.2} width={1.2} color="rgba(29,25,20,0.4)" />)}</g>
      <path d={`M${X0 - 100},${BOT} L${X1 + 100},${BOT}`} stroke={INK} strokeWidth={3} />
      <Dust x={(X0 + X1) / 2} y={BOT} t={M.fall_7 + 0.2} w={X1 - X0} />
      <Tape k="L_7wtc" x={40} y={80} size={30} />
    </svg>
  </PaperCard>; };

// ---------- casualties data card ----------
const Data: React.FC = () => { const { s } = useSec(); if (s < M.data - 0.3) return null; const { w, h } = DATA; const cols = 72, cell = 10.5, n = 2977;
  const RT = M.data + 0.4; const shown = Math.floor(interpolate(s, [RT, E.R_2977.t2], [0, n], { ...clamp, easing: EZ.soft }));
  const col = (i: number) => i < 2753 ? (s > E.L_ny.t ? "#2b2622" : "#4a4540") : i < 2937 ? (s > E.L_pen.t ? "rgb(52,98,160)" : "#4a4540") : (s > E.L_pa.t ? RED : "#4a4540");
  return <PaperCard x={DATA.x} y={DATA.y} w={w} h={h} rot={-1.2} t0={M.data} from={[-120, -140, -8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}>
      <g transform={`translate(${w - 60 - cols * cell},90)`}>{Array.from({ length: shown }, (_, i) => <rect key={i} x={(i % cols) * cell} y={Math.floor(i / cols) * cell} width={8} height={8} rx={1} fill={col(i)} />)}</g>
      {[["L_ny", "#2b2622"], ["L_pen", "rgb(52,98,160)"], ["L_pa", RED]].map(([k, c], i) => s >= E[k].t ? <g key={k}><rect x={60} y={560 + i * 90} width={34} height={34} rx={3} fill={c} /><Tape k={k} x={112} y={578 + i * 90} size={30} /></g> : null)}
    </svg>
    <div style={{ position: "absolute", left: 40, top: 120, width: 560, textAlign: "center", fontFamily: T.font.serif, fontWeight: 700, fontSize: 170, color: INK, lineHeight: 1 }}>{Math.round(interpolate(s, [RT, E.R_2977.t2], [0, 2977], { ...clamp, easing: EZ.out })).toLocaleString("en-US")}</div>
  </PaperCard>; };

// ---------- firefighters + debris ----------
const Fire: React.FC = () => { const { s } = useSec(); if (s < M.fire - 0.3) return null; const { w, h } = FIRE;
  const cross = "M0,-110 L28,-40 L110,0 L28,40 L0,110 L-28,40 L-110,0 L-28,-40 Z";
  const steps = Array.from({ length: 10 }, (_, i) => `L${700 + (i % 2 ? 160 : 0)},${640 - i * 50}`).join(" ");
  return <PaperCard x={FIRE.x} y={FIRE.y} w={w} h={h} rot={1.6} t0={M.fire} from={[100, -130, 8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}>
      <g transform="translate(260,300)"><PenPath d={cross} t={M.fire + 0.3} dur={0.6} width={5} color={RED} /><circle r={42} fill="none" stroke={INK} strokeWidth={4} opacity={interpolate(s, [M.fire + 0.8, M.fire + 1.0], [0, 1], clamp)} /></g>
      <PenPath d={`M700,640 ${steps}`} t={M.stairs} dur={1.6} width={4} color={INK} />
      <path d="M860,200 l-14,-40 l14,-30 l10,30 Z" fill={RED} opacity={interpolate(s, [M.stairs + 1.4, M.stairs + 1.8], [0, 0.85], clamp)} />
      <Tape k="L_343" x={60} y={h - 90} size={38} red />
    </svg>
    <div style={{ position: "absolute", left: 420, top: 160, width: 300, fontFamily: T.font.serif, fontWeight: 700, fontSize: 130, color: INK }}><Roll from={0} to={343} t={E.R_343.t} t2={E.R_343.t2} /></div>
  </PaperCard>; };
const Debris: React.FC = () => { const { s } = useSec(); if (s < M.debris - 0.3) return null; const { w, h } = DEB;
  return <PaperCard x={DEB.x} y={DEB.y} w={w} h={h} rot={-2} t0={M.debris} from={[-100, -120, -8]}>
    <svg width={w} height={h} style={{ position: "absolute" }}>
      {Array.from({ length: 14 }, (_, i) => { const y = 520 - Math.floor(i / 4) * 60, x = 180 + (i % 4) * 150 + (Math.floor(i / 4) % 2) * 70; const r = (random(`b${i}`) - 0.5) * 24;
        return <g key={i} transform={`rotate(${r},${x},${y})`}><PenPath d={`M${x - 70},${y} L${x + 70},${y} M${x - 70},${y - 16} L${x + 70},${y - 16} M${x - 70},${y} L${x - 70},${y - 16} M${x + 70},${y} L${x + 70},${y - 16}`} t={M.debris + 0.4 + i * 0.08} dur={0.3} width={3} color={INK} /></g>; })}
      <Tape k="L_tons" x={60} y={h - 80} size={36} />
    </svg>
  </PaperCard>; };

// ---------- montage props: controllers' flight strip, UA 93 calls card ----------
const STRIPS = [["UAL", "ORD → SFO"], ["DAL", "ATL → LAX"], ["ACA", "YYZ → YVR"], ["SWA", "PHX → BWI"]];
const Strip: React.FC = () => <PaperCard x={STRIP.x} y={STRIP.y} w={STRIP.w} h={STRIP.h} rot={-2.5} t0={-10}>
  <svg width={STRIP.w} height={STRIP.h} style={{ position: "absolute" }}>{STRIPS.map(([c, r], i) => { const y = 40 + i * 115;
    return <g key={i} transform={`rotate(${(i % 2 ? 1 : -1) * 0.8},550,${y + 45})`}><rect x={50} y={y} width={1000} height={92} fill="#efe6cf" stroke="rgba(29,25,20,0.55)" strokeWidth={2} /><line x1={190} y1={y} x2={190} y2={y + 92} stroke="rgba(29,25,20,0.55)" strokeWidth={2} />
      <text x={120} y={y + 60} textAnchor="middle" fontFamily={T.font.mono} fontSize={40} fill={INK}>{c}</text><text x={230} y={y + 60} fontFamily={T.font.mono} fontSize={40} fill={INK}>{r}</text>
      <path d={`M${880},${y + 30} l60,30 l-60,30`} fill="none" stroke={RED} strokeWidth={5} /></g>; })}</svg>
</PaperCard>;
// ledger: 19 men · 4 planes · cost
const Ledger: React.FC = () => <PaperCard x={LED.x} y={LED.y} w={LED.w} h={LED.h} rot={1.5} t0={-10}>
  <svg width={LED.w} height={LED.h} style={{ position: "absolute" }}>
    <SvgTape x={80} y={190} text="19 MEN" t={M.desk + 0.2} cps={20} size={64} />
    <SvgTape x={80} y={380} text="4 PLANES" t={285.85} cps={20} size={64} />
    <SvgTape x={80} y={570} text="$400,000–500,000" t={287.5} cps={22} size={64} red />
  </svg>
</PaperCard>;
const Calls: React.FC = () => <PaperCard x={PHN.x} y={PHN.y} w={PHN.w} h={PHN.h} rot={2} t0={-10}>
  <svg width={PHN.w} height={PHN.h} style={{ position: "absolute" }}><g transform="translate(180,350)"><rect x={-80} y={-220} width={160} height={440} fill="none" stroke={INK} strokeWidth={4} /><rect x={-55} y={-180} width={110} height={120} fill="none" stroke={INK} strokeWidth={3} /></g>
    <g transform="translate(360,180)">{Array.from({ length: 37 }, (_, i) => { const grp = Math.floor(i / 5), k = i % 5; const gx = (grp % 4) * 150, gy = Math.floor(grp / 4) * 140;
      return k < 4 ? <line key={i} x1={gx + k * 24} y1={gy} x2={gx + k * 24 + 4} y2={gy + 90} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <line key={i} x1={gx - 10} y1={gy + 72} x2={gx + 90} y2={gy + 12} stroke={RED} strokeWidth={6} strokeLinecap="round" />; })}</g>
    <SvgTape x={360} y={560} text="UA 93 · 40 ON BOARD" t={M.f_sky - 0.2} cps={26} size={38} red /></svg>
</PaperCard>;

// ---------- memorial pools at dusk ----------
const Pools: React.FC = () => { const { s } = useSec(); const t0 = M.pools; const ss = s < t0 - 0.3 ? t0 : s; const HZ = 360;
  const Y0 = 480, Y1 = 700, IN = 70;
  return <PaperCard x={POOL.x} y={POOL.y} w={PW} h={PH} rot={0.6} t0={-10} tape>
    <svg width={PW} height={PH} style={{ position: "absolute", overflow: "hidden" }}>
      <SkyEngraved w={PW} hz={HZ} night />
      <circle cx={1350} cy={160} r={40} fill="#f4ecd6" opacity={0.8} />
      <g opacity={0.85}><Skyline w={PW} hz={HZ + 10} s={ss} seed="nyc" speed={2} scale={0.9} tone="#3a3630" /></g>
      <rect y={HZ} width={PW} height={PH - HZ} fill="#6f6a60" />
      {/* trees swaying */}
      {Array.from({ length: 9 }, (_, i) => { const tx = 80 + i * 200; const sw = noise2D(`tr${i}`, ss * 0.6, 0) * 6;
        return <g key={i}><rect x={tx - 5} y={HZ + 30} width={10} height={70} fill="#2b2722" /><ellipse cx={tx + sw} cy={HZ + 20} rx={60} ry={46} fill="#3e3a33" /></g>; })}
      {[[150, 780], [920, 1550]].map(([X0, X1], p) => <g key={p}>
        <polygon points={`${X0},${Y0} ${X1},${Y0} ${X1 + 40},${Y1} ${X0 - 40},${Y1}`} fill="#5a4a32" />
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 17 }, (_, i) => <rect key={`${r}-${i}`} x={X0 - 25 + i * 38 + r * 3} y={Y0 + 18 + r * 46} width={22} height={4} fill="rgba(230,210,160,0.55)" />))}
        <polygon points={`${X0 + IN},${Y0 + 30} ${X1 - IN},${Y0 + 30} ${X1 - IN + 20},${Y1 - 20} ${X0 + IN - 20},${Y1 - 20}`} fill="#2a2825" />
        {Array.from({ length: 50 }, (_, i) => { const x = X0 + IN - 10 + i * ((X1 - X0 - 2 * IN + 20) / 50); const ph = ((ss * 1.4 + random(`w${p}${i}`)) % 1);
          return <line key={i} x1={x} y1={Y0 + 36 + ph * 60} x2={x} y2={Y0 + 70 + ph * 60} stroke={`rgba(235,232,222,${0.55 * (1 - ph)})`} strokeWidth={3} />; })}
        <rect x={(X0 + X1) / 2 - 100} y={Y1 - 90} width={200} height={60} fill="#141311" />
        {Array.from({ length: 20 }, (_, i) => { const x = (X0 + X1) / 2 - 95 + i * 10; const ph = ((ss * 1.8 + random(`v${p}${i}`)) % 1); return <line key={i} x1={x} y1={Y1 - 90 + ph * 50} x2={x} y2={Y1 - 76 + ph * 50} stroke={`rgba(235,232,222,${0.45 * (1 - ph)})`} strokeWidth={2} />; })}
      </g>)}
      <rect y={Y1} width={PW} height={PH - Y1} fill="#5f5a51" />
      <rect x={18} y={18} width={PW - 36} height={PH - 36} fill="none" stroke={INK} strokeWidth={3} /><rect x={28} y={28} width={PW - 56} height={PH - 56} fill="none" stroke={INK} strokeWidth={1.2} />
    </svg>
  </PaperCard>; };

const FORE: FG[] = [{ x: -700, y: 800, r: 240, f: 1.7, kind: "disc" }, { x: 3600, y: 1200, r: 170, f: 1.8, kind: "ring" }, { x: 600, y: 3000, r: 200, f: 1.7, kind: "bar", rot: -25 }];
const World: React.FC = () => {
  const { s } = useSec(); const c = camAt(CAM, s);
  return <AbsoluteFill style={{ background: "#0b0c0b" }}>
    <Cam3D keys={CAM} hand={1}>
      <ProDesk x0={-3000} y0={-2000} w={11000} h={8500} />
      <LampPools pools={[{ x: (NT.x + ST.x) / 2, y: 0, r: 1500 }, { x: DATA.x, y: DATA.y, r: 1200 }, { x: FIRE.x, y: FIRE.y, r: 1100 }, { x: POOL.x, y: POOL.y, r: 1300 }, { x: GAN.x, y: GAN.y, r: 1300 }, { x: LED.x, y: LED.y, r: 1100 }, { x: PHN.x, y: PHN.y, r: 1100 }]} />
      <Tower c={NT} band={[93, 99]} fall={M.fall_n} label="08:46 · NORTH TOWER" tapeK="L_1028" north rot={-1.2} />
      <Tower c={ST} band={[77, 85]} fall={M.fall_s} label="09:03 · SOUTH TOWER" tapeK="L_0959" rot={1.4} />
      <Wtc7 /><Data /><Fire /><Debris /><Strip />
      <PlateGander x={GAN.x} y={GAN.y} t0={M.f_town - 0.8} t1={M.f_sky + 0.5} />
      <Calls /><Pools /><Ledger />
      <Blinds x0={-3000} y0={-2000} w={11000} h={8500} op={0.14} />
    </Cam3D>
    <ForeLayer cam={CAM} items={FORE} />

    <SectionGrade a={M.fall_s - 1.5} b={M.wtc7} sat={0.5} bright={0.9} />
    <SectionGrade a={M.data} b={M.fire} sat={0.55} bright={0.92} />
    <DustBeam />
    <LightGrade v={0.7} />
    <ThemeGrade theme={TH} />
    <Fade a={M.dim} b={P3E - 1.0} from={0} to={0.35} />
    <FilmLayer vignette={0.35} />
    <Fade a={P3E - 1.0} b={P3E} from={0} to={1} />
  </AbsoluteFill>;
};
export const PART3_FRAMES = Math.round((P3E - P3S) * 30);
export const Sept11Part3: React.FC = () => <Sequence from={-Math.round(P3S * 30)}><World /></Sequence>;
export const Sept11Part3_720: React.FC = () => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}><Sept11Part3 /></div>;
