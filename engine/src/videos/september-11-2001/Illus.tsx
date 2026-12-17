// Living illustrations for september-11-2001 (Part 1): Boston Logan at dawn, Hamburg at night in rain, Florida flight school.
// Engraved paper plates, 4+ parallax layers, everything moves. No people.
import React from "react";
import { interpolate, staticFile, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { clamp, useSec } from "../../styles/dossier/kit";
import { EZ, INK, PaperCard, SvgTape } from "../../styles/dossier/pro";
import { CloudPuff, Gull, WaveRow, Smokestack } from "../../styles/dossier/anim";
import { SkyEngraved, Moon, Skyline, Rain, StreetLamp, Hills } from "../../styles/dossier/env";

export const PW = 1700, PH = 960;
const Plate: React.FC<{ x: number; y: number; rot: number; children: React.ReactNode }> = ({ x, y, rot, children }) =>
  <PaperCard x={x} y={y} w={PW} h={PH} rot={rot} t0={0} tape>
    <svg width={PW} height={PH} style={{ position: "absolute", overflow: "hidden" }}>
      <defs><pattern id={`pp${x}`} width={1400} height={1400} patternUnits="userSpaceOnUse"><image href={staticFile("paper_fiber.jpg")} width={1400} height={1400} /></pattern></defs>
      {children}
      <rect width={PW} height={PH} fill={`url(#pp${x})`} opacity={0.42} style={{ mixBlendMode: "multiply" }} />
      <rect x={18} y={18} width={PW - 36} height={PH - 36} fill="none" stroke={INK} strokeWidth={3} /><rect x={28} y={28} width={PW - 56} height={PH - 56} fill="none" stroke={INK} strokeWidth={1.2} />
    </svg>
  </PaperCard>;

/** wide-body airliner, side view (nose to the right), engraved ink silhouette with window row and engine */
export const Airliner: React.FC<{ x: number; y: number; sc?: number; rot?: number; gear?: number; tone?: string }> = ({ x, y, sc = 1, rot = 0, gear = 1, tone = "#2e2a26" }) =>
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}>
    <path d="M-250,-8 L-262,-78 L-236,-78 L-170,-14 Z" fill={tone} />
    <path d="M-250,-10 L-200,-6 L-188,-2 L-250,4 Z" fill="#4a443d" />
    <path d="M-262,-8 Q-262,-26 -230,-26 L190,-26 Q232,-24 250,-8 Q256,0 246,8 Q228,18 190,18 L-220,18 Q-262,14 -262,-8 Z" fill={tone} />
    <path d="M200,-22 Q226,-20 238,-10 L210,-10 Z" fill="#a9a191" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-200 + i * 13} y={-14} width={6} height={6} rx={2} fill="#cfc6b0" />)}
    <path d="M-40,6 L-110,40 L-80,42 L40,8 Z" fill="#1f1c19" />
    <rect x={-70} y={10} width={70} height={22} rx={10} fill="#4a443d" stroke={INK} strokeWidth={2} />
    {gear > 0.05 ? <g opacity={gear}><line x1={-30} y1={18} x2={-30} y2={18 + 26 * gear} stroke={INK} strokeWidth={5} /><circle cx={-30} cy={18 + 30 * gear} r={8} fill={INK} />
      <line x1={180} y1={18} x2={180} y2={18 + 22 * gear} stroke={INK} strokeWidth={4} /><circle cx={180} cy={18 + 26 * gear} r={6} fill={INK} /></g> : null}
  </g>;

// ---------------------------------------------------------------- L1 Boston Logan at dawn
export const PlateBoston: React.FC<{ x: number; y: number; t0: number; t1: number; roll: number; lift: number }> = ({ x, y, t0, t1, roll, lift }) => {
  const { s } = useSec(); const live = s > t0 - 0.3 && s < t1 + 0.4; const ss = live ? s : (s < t0 ? t0 : t1);
  const HZ = 600; const dt = ss - t0;
  const run = interpolate(ss, [roll, lift], [0, 1], { ...clamp, easing: EZ.in });
  const climb = interpolate(ss, [lift, lift + 3], [0, 1], { ...clamp, easing: EZ.out });
  const px = 250 + run * 700 + climb * 600, py = HZ + 92 - climb * 330, prot = -10 * Math.min(1, climb * 1.6);
  const sunY = 470 - dt * 6;
  return <Plate x={x} y={y} rot={-1.1}>
    <SkyEngraved w={PW} hz={HZ} />
    <circle cx={1280} cy={sunY} r={70} fill="#f6efdc" stroke="rgba(42,32,22,0.45)" strokeWidth={2} />
    {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + ss * 0.08; return <line key={i} x1={1280 + Math.cos(a) * 88} y1={sunY + Math.sin(a) * 88} x2={1280 + Math.cos(a) * 128} y2={sunY + Math.sin(a) * 128} stroke="rgba(42,32,22,0.28)" strokeWidth={2} />; })}
    <CloudPuff x={260 + ss * 9} y={170} sc={1.1} seed="b1" /><CloudPuff x={900 + ss * 6} y={110} sc={0.8} seed="b2" /><CloudPuff x={1500 + ss * 11} y={260} sc={0.7} seed="b3" />
    <g opacity={0.55}><Skyline w={PW} hz={HZ - 40} s={ss} seed="bos" speed={6} scale={0.55} tone="#6d6455" /></g>
    <Hills w={PW} hz={HZ} s={ss} speed={12} tone="#8f8672" amp={30} seed="bh" />
    {/* control tower */}
    <g transform={`translate(${1320 - dt * 18},0)`}><rect x={-14} y={HZ - 230} width={28} height={230} fill="#3a352e" stroke={INK} strokeWidth={2} />
      <path d={`M-52,${HZ - 230} L52,${HZ - 230} L40,${HZ - 290} L-40,${HZ - 290} Z`} fill="#4c463d" stroke={INK} strokeWidth={2} />
      <rect x={-34} y={HZ - 282} width={68} height={40} fill={`rgba(255,226,160,${0.55 + 0.25 * Math.sin(ss * 2)})`} />
      <circle cx={0} cy={HZ - 300} r={8} fill={`rgba(220,70,50,${0.5 + 0.5 * Math.sin(ss * 6)})`} /></g>
    {/* runway band */}
    <rect x={0} y={HZ + 60} width={PW} height={70} fill="#6f685b" />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={((i * 120 - dt * 140) % (PW + 240) + PW + 240) % (PW + 240) - 120} y={HZ + 92} width={60} height={6} fill="#efe6cf" />)}
    <rect x={0} y={HZ + 130} width={PW} height={PH - HZ - 130} fill="#8a8170" />
    {Array.from({ length: 50 }, (_, i) => <line key={i} x1={i * 40} y1={HZ + 140} x2={i * 40 - 20} y2={PH} stroke="rgba(42,32,22,0.2)" strokeWidth={1.4} />)}
    {/* airliner */}
    {climb > 0.05 ? <path d={`M${px - 260},${py - 4} Q${px - 700},${py + 120 * climb} ${px - 1100},${HZ + 70}`} fill="none" stroke="rgba(250,244,228,0.55)" strokeWidth={6} strokeDasharray="20 14" /> : null}
    <Airliner x={px} y={py} sc={0.95} rot={prot} gear={1 - climb} />
    {run > 0.05 && climb < 0.2 ? Array.from({ length: 6 }, (_, i) => { const ph = (ss * 3 + i / 6) % 1; return <circle key={i} cx={px - 120 - ph * 160} cy={py + 30} r={6 + ph * 18} fill={`rgba(240,232,214,${0.45 * (1 - ph)})`} />; }) : null}
    {/* near fence posts (fast parallax) */}
    {Array.from({ length: 16 }, (_, i) => { const fx = ((i * 130 - dt * 420) % (PW + 260) + PW + 260) % (PW + 260) - 130; return <g key={i}><rect x={fx} y={PH - 210} width={10} height={150} fill={INK} />
      <line x1={fx} y1={PH - 190} x2={fx + 130} y2={PH - 190} stroke={INK} strokeWidth={3} /><line x1={fx} y1={PH - 130} x2={fx + 130} y2={PH - 130} stroke={INK} strokeWidth={3} /></g>; })}
    {[0, 1, 2].map((i) => <Gull key={i} x={300 + i * 140 + dt * (50 + i * 10)} y={250 + Math.sin(ss + i) * 18 + i * 26} s={ss} ph={i} sc={1.1 - i * 0.12} />)}
    <SvgTape x={60} y={78} text="BOSTON" t={t0 + 4.2} cps={22} size={28} />
  </Plate>;
};

// ---------------------------------------------------------------- L2 Hamburg at night, rain, U-Bahn on the bridge
const Arches: React.FC<{ y: number; s: number }> = ({ y, s }) => <g>
  <rect x={0} y={y} width={PW} height={26} fill="#2b2722" />
  {Array.from({ length: 9 }, (_, i) => { const ax = i * 220 - 60; return <path key={i} d={`M${ax},${y + 26} L${ax},${y + 210} L${ax + 40},${y + 210} Q${ax + 40},${y + 70} ${ax + 110},${y + 66} Q${ax + 180},${y + 70} ${ax + 180},${y + 210} L${ax + 220},${y + 210} L${ax + 220},${y + 26} Z`} fill="#2b2722" />; })}
  {Array.from({ length: 34 }, (_, i) => <line key={i} x1={i * 52} y1={y - 30} x2={i * 52} y2={y} stroke="#2b2722" strokeWidth={3} />)}
  <line x1={0} y1={y - 30} x2={PW} y2={y - 30} stroke="#2b2722" strokeWidth={3} />
</g>;
const UBahn: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y})`}>
  {Array.from({ length: 3 }, (_, c) => <g key={c} transform={`translate(${-c * 330},0)`}>
    <rect x={-150} y={-90} width={310} height={86} rx={14} fill="#3a342d" stroke={INK} strokeWidth={3} />
    <rect x={-150} y={-30} width={310} height={8} fill="#8f8672" />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={-136 + k * 50} y={-78} width={36} height={34} fill={`rgba(255,220,150,${0.6 + 0.2 * Math.sin(s * 5 + k + c)})`} />)}
    {[-110, 120].map((wx) => <circle key={wx} cx={wx} cy={-2} r={10} fill={INK} />)}</g>)}
  <polygon points="160,-60 480,-90 480,-20" fill="rgba(255,236,190,0.18)" />
  <circle cx={156} cy={-56} r={6} fill="#fff1c8" />
</g>;
export const PlateHamburg: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const { s } = useSec(); const live = s > t0 - 0.3 && s < t1 + 0.4; const ss = live ? s : (s < t0 ? t0 : t1); const dt = ss - t0;
  const HZ = 500, BR = 560;
  const tx = -300 + dt * 520;
  return <Plate x={x} y={y} rot={1.0}>
    <SkyEngraved w={PW} hz={HZ + 80} night />
    <Moon x={1320} y={170} r={56} s={ss} />
    <CloudPuff x={200 + ss * 7} y={120} sc={1.0} seed="h1" /><CloudPuff x={950 + ss * 5} y={210} sc={0.8} seed="h2" />
    <g opacity={0.7}><Skyline w={PW} hz={HZ + 40} s={ss} seed="hamf" speed={5} scale={0.75} tone="#4a443d" /></g>
    {/* church spire silhouettes (Hamburg) */}
    {[[380, 330], [1100, 300]].map(([sx, sh], i) => <path key={i} transform={`translate(${-dt * 6},0)`} d={`M${sx - 26},${HZ + 40} L${sx - 26},${HZ + 40 - sh * 0.5} L${sx},${HZ + 40 - sh} L${sx + 26},${HZ + 40 - sh * 0.5} L${sx + 26},${HZ + 40} Z`} fill="#3a352e" />)}
    <Skyline w={PW} hz={BR - 30} s={ss} seed="hamn" speed={14} scale={1.0} tone="#2b2722" />
    <rect x={0} y={BR + 180} width={PW} height={PH - BR - 180} fill="#4f4a42" />
    {[0, 1, 2, 3].map((i) => <WaveRow key={i} y={BR + 200 + i * 34} x0={0} x1={PW} amp={4 + i * 2} wl={90 + i * 20} speed={30 + i * 18} width={1.6} op={0.55} />)}
    {/* lamp reflections on the water */}
    {[320, 820, 1300].map((rx, i) => <rect key={i} x={rx - 6 + Math.sin(ss * 3 + i) * 4} y={BR + 200} width={12} height={150} fill={`rgba(255,220,150,${0.25 + 0.1 * Math.sin(ss * 4 + i)})`} />)}
    <UBahn x={tx} y={BR - 34} s={ss} />
    <Arches y={BR - 30} s={ss} />
    <StreetLamp x={1500} y={PH - 60} s={ss} h={330} />
    <Rain w={PW} h={PH} s={ss} n={160} angle={14} op={0.9} />
    <SvgTape x={60} y={78} text="HAMBURG, GERMANY" t={t0 + 2.8} cps={30} size={28} />
  </Plate>;
};

// ---------------------------------------------------------------- L3 Florida flight school, small plane takes off, palms, windsock
const Palm: React.FC<{ x: number; y: number; s: number; sc?: number; seed: string }> = ({ x, y, s, sc = 1, seed }) => {
  const sway = noise2D(seed, s * 0.8, 0) * 6;
  return <g transform={`translate(${x},${y}) scale(${sc})`}>
    <path d={`M-8,0 Q-14,-120 ${8 + sway * 0.4},-260 L${18 + sway * 0.4},-258 Q4,-120 8,0 Z`} fill="#2e2a26" />
    {Array.from({ length: 7 }, (_, i) => { const a = -170 + i * 28 + sway; const r = a * Math.PI / 180; const ex = Math.cos(r) * 120, ey = Math.sin(r) * 60 + 30;
      return <path key={i} d={`M${12 + sway * 0.4},-258 Q${12 + ex * 0.5},${-300 + ey * 0.2} ${12 + ex},${-258 + ey}`} fill="none" stroke="#2e2a26" strokeWidth={14} strokeLinecap="round" />; })}
  </g>;
};
const Cessna: React.FC<{ x: number; y: number; sc: number; rot: number; s: number }> = ({ x, y, sc, rot, s }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}>
  <path d="M-120,-10 L-132,-56 L-114,-56 L-80,-12 Z" fill="#2e2a26" />
  <path d="M-130,-6 Q-128,-22 -90,-22 L40,-30 Q80,-30 96,-12 Q100,2 86,6 L-110,8 Q-130,6 -130,-6 Z" fill="#3a352e" stroke={INK} strokeWidth={2} />
  <path d="M-10,-34 L70,-34 L66,-28 L-14,-28 Z" fill="#2e2a26" /><rect x={20} y={-26} width={34} height={14} fill="#cfc6b0" />
  <line x1={100} y1={-20} x2={100} y2={6} stroke={INK} strokeWidth={4} opacity={0.4 + 0.4 * Math.abs(Math.sin(s * 40))} />
  <ellipse cx={100} cy={-7} rx={4} ry={20} fill="rgba(42,32,22,0.25)" />
  <line x1={30} y1={8} x2={30} y2={26} stroke={INK} strokeWidth={3} /><circle cx={30} cy={28} r={6} fill={INK} />
</g>;
export const PlateFlorida: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const { s } = useSec(); const live = s > t0 - 0.3 && s < t1 + 0.4; const ss = live ? s : (s < t0 ? t0 : t1); const dt = ss - t0;
  const HZ = 620; const lift = t0 + 2.0;
  const run = interpolate(ss, [t0 + 0.2, lift], [0, 1], { ...clamp, easing: EZ.in }); const climb = interpolate(ss, [lift, lift + 4], [0, 1], { ...clamp, easing: EZ.out });
  const cx = 300 + run * 520 + climb * 700, cy = HZ + 70 - climb * 300, crot = -12 * Math.min(1, climb * 2);
  const sock = 8 * Math.sin(ss * 5) + noise2D("sock", ss, 0) * 10;
  return <Plate x={x} y={y} rot={-0.8}>
    <SkyEngraved w={PW} hz={HZ} />
    <circle cx={1350} cy={170} r={80} fill="#f6efdc" stroke="rgba(42,32,22,0.45)" strokeWidth={2} />
    {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2 + ss * 0.12; return <line key={i} x1={1350 + Math.cos(a) * 98} y1={170 + Math.sin(a) * 98} x2={1350 + Math.cos(a) * 150} y2={170 + Math.sin(a) * 150} stroke="rgba(42,32,22,0.3)" strokeWidth={2} />; })}
    <CloudPuff x={200 + ss * 8} y={210} sc={0.9} seed="f1" /><CloudPuff x={820 + ss * 5} y={130} sc={0.7} seed="f2" />
    <Hills w={PW} hz={HZ} s={ss} speed={8} tone="#9a917c" amp={22} seed="fh" />
    {/* hangar */}
    <g transform={`translate(${1150 - dt * 14},0)`}><path d={`M-200,${HZ} L-200,${HZ - 120} Q0,${HZ - 230} 200,${HZ - 120} L200,${HZ} Z`} fill="#4c463d" stroke={INK} strokeWidth={2} />
      <rect x={-120} y={HZ - 100} width={240} height={100} fill="#2b2722" />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-120 + i * 30} y1={HZ - 100} x2={-120 + i * 30} y2={HZ} stroke="#4c463d" strokeWidth={2} />)}</g>
    {[[150, 1.0, "p1"], [520, 0.8, "p2"], [1520, 1.1, "p3"]].map(([px, sc, sd]: any) => <Palm key={sd} x={px - dt * 20} y={HZ + 10} s={ss} sc={sc} seed={sd} />)}
    {/* windsock */}
    <g transform={`translate(${760 - dt * 20},${HZ})`}><line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={4} />
      <path d={`M0,-150 L90,${-142 + sock * 0.3} L90,${-122 + sock * 0.3} L0,-128 Z`} fill="#c8622a" stroke={INK} strokeWidth={2} transform={`rotate(${sock * 0.4},0,-140)`} /></g>
    <rect x={0} y={HZ + 50} width={PW} height={60} fill="#6f685b" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={((i * 120 - dt * 110) % (PW + 240) + PW + 240) % (PW + 240) - 120} y={HZ + 78} width={60} height={5} fill="#efe6cf" />)}
    <rect x={0} y={HZ + 110} width={PW} height={PH - HZ - 110} fill="#8e8673" />
    {climb > 0.05 ? <path d={`M${cx - 130},${cy}  Q${cx - 400},${cy + 100 * climb} ${cx - 700},${HZ + 60}`} fill="none" stroke="rgba(250,244,228,0.5)" strokeWidth={4} strokeDasharray="14 12" /> : null}
    <Cessna x={cx} y={cy} sc={1.25} rot={crot} s={ss} />
    {Array.from({ length: 14 }, (_, i) => { const gx = ((i * 140 - dt * 380) % (PW + 280) + PW + 280) % (PW + 280) - 140; return <path key={i} d={`M${gx},${PH - 40} q10,-50 20,0 q10,-36 20,0 q10,-44 20,0`} fill="#3a352e" />; })}
  </Plate>;
};
