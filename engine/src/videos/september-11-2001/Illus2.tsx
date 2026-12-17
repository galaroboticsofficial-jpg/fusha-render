// Part 2 living illustrations: Manhattan on a 2001 CRT TV, Gander runway full of airliners, Pennsylvania farmland flyover.
import React from "react";
import { interpolate, random, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { clamp, useSec } from "../../styles/dossier/kit";
import { EZ, INK, SvgTape, PaperCard } from "../../styles/dossier/pro";
import { CloudPuff, Gull, WaveRow, Smokestack } from "../../styles/dossier/anim";
import { SkyEngraved, Hills } from "../../styles/dossier/env";
import { Airliner, PW, PH } from "./Illus";
import TLP2 from "./timeline_p2.json";

const frozen = (s: number, t0: number, t1: number) => (s > t0 - 0.3 && s < t1 + 0.4) ? s : (s < t0 ? t0 : t1);
const Frame: React.FC<{ id: string }> = ({ id }) => <>
  <rect width={PW} height={PH} fill={`url(#pp${id})`} opacity={0.42} style={{ mixBlendMode: "multiply" }} />
  <rect x={18} y={18} width={PW - 36} height={PH - 36} fill="none" stroke={INK} strokeWidth={3} /><rect x={28} y={28} width={PW - 56} height={PH - 56} fill="none" stroke={INK} strokeWidth={1.2} /></>;
const Defs: React.FC<{ id: string }> = ({ id }) => <defs><pattern id={`pp${id}`} width={1400} height={1400} patternUnits="userSpaceOnUse"><image href={staticFile("paper_fiber.jpg")} width={1400} height={1400} /></pattern></defs>;

// ---------------------------------------------------------------- Manhattan on a CRT TV (no impact shown: towers already burning)
const Tower: React.FC<{ x: number; base: number; h: number; s: number; burnY: number }> = ({ x, base, h, s, burnY }) => <g>
  <rect x={x} y={base - h} width={70} height={h} fill="#3a3630" stroke={INK} strokeWidth={2} />
  {Array.from({ length: 30 }, (_, i) => <line key={i} x1={x + 4 + i * 2.2} y1={base - h + 4} x2={x + 4 + i * 2.2} y2={base - 4} stroke="rgba(200,190,170,0.25)" strokeWidth={0.8} />)}
  <rect x={x} y={burnY} width={70} height={18} fill={`rgba(220,110,50,${0.55 + 0.25 * Math.sin(s * 9 + x)})`} />
</g>;
const Plume: React.FC<{ x: number; y: number; s: number; seed: string }> = ({ x, y, s, seed }) => <g>{Array.from({ length: 18 }, (_, i) => {
  const age = ((s * 0.22 + i / 18) % 1); const r = 18 + age * 120; const dx = age * 520 + noise2D(seed + i, age * 2, 0) * 30;
  return <circle key={i} cx={x + dx} cy={y - age * 90 - Math.sin(age * 3) * 20} r={r} fill={`rgba(62,58,54,${0.55 * (1 - age)})`} />; })}</g>;
export const TvManhattan: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const { s } = useSec(); const ss = frozen(s, t0, t1); const dt = ss - t0; const W = 1500, H = 900, HZ = 560;
  const flick = 0.92 + 0.08 * random(`tv${Math.floor(s * 30)}`);
  return <div style={{ position: "absolute", left: x - 900, top: y - 620, width: 1800, height: 1240 }}>
    <div style={{ position: "absolute", left: 60, top: 1200, width: 1700, height: 60, borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: "blur(20px)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: "linear-gradient(160deg,#4a4a47 0%,#2a2a28 60%,#1a1a19 100%)", boxShadow: "inset 0 4px 0 rgba(255,255,255,0.12), 40px 60px 80px rgba(0,0,0,0.7)" }} />
    <div style={{ position: "absolute", left: 90, top: 100, width: W + 20, height: H + 20, borderRadius: 70, background: "#0b0b0b", overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 10, top: 10, borderRadius: 64, opacity: flick }}>
        <SkyEngraved w={W} hz={HZ} />
        <CloudPuff x={200 + ss * 6} y={120} sc={0.9} seed="t1" /><CloudPuff x={1100 + ss * 4} y={90} sc={0.7} seed="t2" />
        {Array.from({ length: 26 }, (_, i) => { const bx = i * 62 - 40; const bh = 90 + random(`mb${i}`) * 170; return <rect key={i} x={bx} y={HZ - bh} width={54} height={bh} fill="#55504a" />; })}
        <Tower x={560} base={HZ} h={430} s={ss} burnY={HZ - 380} /><Tower x={660} base={HZ} h={425} s={ss} burnY={HZ - 300} />
        <rect x={591} y={HZ - 470} width={8} height={40} fill="#3a3630" />
        <Plume x={600} y={HZ - 380} s={ss} seed="pa" /><Plume x={700} y={HZ - 300} s={ss + 0.5} seed="pb" />
        <rect y={HZ} width={W} height={H - HZ} fill="#8f8a7f" />
        {[0, 1, 2, 3].map((i) => <WaveRow key={i} y={HZ + 30 + i * 40} x0={0} x1={W} amp={4 + i * 2} wl={90 + i * 20} speed={30 + i * 20} width={1.6} op={0.5} />)}
        {[0, 1].map((i) => { const fx = 200 + dt * (60 + i * 30) + i * 500; return <g key={i} transform={`translate(${fx},${HZ + 80 + i * 90})`}>
          <path d="M-90,0 L90,0 L74,26 L-74,26 Z" fill="#2e2a26" /><rect x={-50} y={-26} width={100} height={26} fill="#3a3630" />
          {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-44 + k * 18} y={-20} width={10} height={10} fill="#cfc6b0" />)}
          <path d={`M-90,22 q-60,6 -140,0`} stroke="rgba(250,244,228,0.7)" strokeWidth={3} fill="none" /></g>; })}
        <g transform={`translate(${1250 - dt * 40},${200 + Math.sin(ss * 2) * 6})`}><ellipse cx={0} cy={0} rx={50} ry={20} fill="#2e2a26" /><rect x={-110} y={-6} width={70} height={8} fill="#2e2a26" />
          <line x1={-60 + 50 * Math.cos(ss * 40)} y1={-24} x2={60 - 50 * Math.cos(ss * 40)} y2={-24} stroke="#2e2a26" strokeWidth={4} /><line x1={0} y1={-20} x2={0} y2={-24} stroke="#2e2a26" strokeWidth={4} /></g>
        {Array.from({ length: Math.floor(H / 4) }, (_, i) => <line key={i} x1={0} y1={i * 4} x2={W} y2={i * 4} stroke="rgba(0,0,0,0.12)" strokeWidth={1} />)}
        <rect width={W} height={H} fill="url(#tvglare)" />
        <defs><radialGradient id="tvglare" cx="35%" cy="25%" r="80%"><stop offset="0%" stopColor="rgba(255,255,255,0.10)" /><stop offset="60%" stopColor="rgba(0,0,0,0)" /><stop offset="100%" stopColor="rgba(0,0,0,0.45)" /></radialGradient></defs>
      </svg>
    </div>
    {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 1660, top: 260 + i * 160, width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #666, #222)" }} />)}
    <div style={{ position: "absolute", left: 1675, top: 700, width: 50, height: 300, background: "repeating-linear-gradient(0deg,#222 0 6px,#3a3a38 6px 12px)" }} />
  </div>;
};

// ---------------------------------------------------------------- Gander, Newfoundland: runway lined with diverted airliners
const CanadaFlag: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y})`}>
  <line x1={0} y1={0} x2={0} y2={-260} stroke={INK} strokeWidth={5} />
  {(() => { const w = 150, h = 76; const pts: string[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(`${u * w},${-258 + Math.sin(s * 6 - u * 5) * 6 * u}`); }
    for (let i = 12; i >= 0; i--) { const u = i / 12; pts.push(`${u * w},${-258 + h + Math.sin(s * 6 - u * 5) * 6 * u}`); }
    const wave = (u: number) => Math.sin(s * 6 - u * 5) * 6 * u;
    return <g><polygon points={pts.join(" ")} fill="#ece6d8" stroke={INK} strokeWidth={2} />
      <rect x={0} y={-258 + wave(0.1)} width={w * 0.25} height={h} fill="#b8322a" /><rect x={w * 0.75} y={-258 + wave(0.85)} width={w * 0.25} height={h} fill="#b8322a" opacity={0.95} />
      <path transform={`translate(${w / 2},${-258 + h / 2 + wave(0.5)}) scale(1.1)`} d="M0,-22 L5,-10 L12,-13 L9,2 L16,0 L10,8 L3,6 L3,20 L-3,20 L-3,6 L-10,8 L-16,0 L-9,2 L-12,-13 L-5,-10 Z" fill="#b8322a" /></g>; })()}
</g>;
const Bus: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y})`}>
  <rect x={-90} y={-60} width={180} height={52} rx={8} fill="#8a6a2e" stroke={INK} strokeWidth={2} />
  {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-80 + k * 32} y={-52} width={22} height={18} fill="#e8dfc6" />)}
  {[-55, 55].map((wx) => <g key={wx} transform={`translate(${wx},-6) rotate(${s * 300})`}><circle r={12} fill={INK} /><line x1={-10} y1={0} x2={10} y2={0} stroke="#8f8672" strokeWidth={2} /></g>)}
</g>;
export const PlateGander: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const { s } = useSec(); const ss = frozen(s, t0, t1); const dt = ss - t0; const HZ = 520;
  const land = interpolate(ss, [t0 + 4.5, t0 + 8.5], [0, 1], { ...clamp, easing: EZ.out });
  return <PaperCard x={x} y={y} w={PW} h={PH} rot={0.9} t0={0} tape>
    <svg width={PW} height={PH} style={{ position: "absolute", overflow: "hidden" }}><Defs id="gd" />
      <SkyEngraved w={PW} hz={HZ} />
      <CloudPuff x={150 + ss * 8} y={140} sc={1.2} seed="g1" /><CloudPuff x={820 + ss * 6} y={100} sc={1.0} seed="g2" /><CloudPuff x={1400 + ss * 9} y={200} sc={0.8} seed="g3" />
      <Hills w={PW} hz={HZ} s={ss} speed={6} tone="#8f8a7c" amp={50} seed="gh" />
      {/* little town: houses with chimney smoke */}
      {Array.from({ length: 7 }, (_, i) => { const hx = 120 + i * 120 - dt * 8; return <g key={i}><rect x={hx} y={HZ - 50} width={80} height={50} fill="#5b554c" stroke={INK} strokeWidth={1.5} />
        <path d={`M${hx - 6},${HZ - 50} L${hx + 40},${HZ - 84} L${hx + 86},${HZ - 50} Z`} fill="#3a3630" /><rect x={hx + 54} y={HZ - 90} width={10} height={26} fill="#3a3630" />
        <rect x={hx + 14} y={HZ - 36} width={14} height={14} fill={`rgba(255,220,150,${0.5 + 0.2 * Math.sin(ss * 2 + i)})`} />
        <Smokestack x={hx + 59} y={HZ - 92} s={ss + i * 0.3} wind={-40} n={6} sc={0.45} /></g>; })}
      <rect y={HZ} width={PW} height={PH - HZ} fill="#7d776b" />
      <rect y={HZ + 150} width={PW} height={90} fill="#5f5a51" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 120 + 20} y={HZ + 192} width={60} height={5} fill="#efe6cf" />)}
      {/* parked airliners in a line (perspective rows) */}
      {Array.from({ length: 6 }, (_, i) => <Airliner key={i} x={1580 - i * 250 - dt * 10} y={HZ + 64 + i * 3} sc={0.5 - i * 0.03} gear={1} tone="#3a3630" />)}
      {/* one more airliner landing */}
      {land < 1 ? <Airliner x={-200 + land * 1100} y={HZ - 150 + land * 290} sc={0.62} rot={4 * (1 - land)} gear={land > 0.5 ? 1 : 0} /> : <Airliner x={900 + (ss - t0 - 8.5) * 40} y={HZ + 140} sc={0.62} gear={1} />}
      {[0, 1].map((i) => <Bus key={i} x={((300 + i * 500 + dt * 70) % (PW + 300)) - 150} y={PH - 110 + i * 30} s={ss} />)}
      <CanadaFlag x={1560} y={PH - 60} s={ss} />
      {[0, 1, 2].map((i) => <Gull key={i} x={400 + i * 160 + dt * (40 + i * 10)} y={230 + Math.sin(ss + i) * 18 + i * 26} s={ss} ph={i} sc={1.0 - i * 0.12} />)}
      <SvgTape x={90} y={110} text="GANDER, NEWFOUNDLAND" t={t0 + 3.4} cps={32} size={28} />
      <SvgTape x={PW - 90} y={PH - 90} text={TLP2.ev.L_38.text} t={TLP2.ev.L_38.t} cps={TLP2.ev.L_38.cps} size={30} red anchor="end" />
      <Frame id="gd" />
    </svg>
  </PaperCard>;
};

// ---------------------------------------------------------------- Pennsylvania farmland: the airliner flies low over the hills
export const PlateFarm: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const { s } = useSec(); const ss = frozen(s, t0, t1); const dt = ss - t0; const HZ = 560;
  const px = 300 + dt * 90, py = 300 + Math.sin(ss * 1.3) * 18 + noise2D("wob", ss * 1.5, 0) * 16, rot = noise2D("wr", ss * 1.2, 0) * 6;
  return <PaperCard x={x} y={y} w={PW} h={PH} rot={-1.0} t0={0} tape>
    <svg width={PW} height={PH} style={{ position: "absolute", overflow: "hidden" }}><Defs id="fm" />
      <SkyEngraved w={PW} hz={HZ} />
      <CloudPuff x={100 + ss * 20} y={160} sc={1.1} seed="f1" /><CloudPuff x={700 + ss * 14} y={110} sc={0.9} seed="f2" /><CloudPuff x={1300 + ss * 18} y={230} sc={0.8} seed="f3" />
      <Hills w={PW} hz={HZ - 20} s={ss} speed={18} tone="#9a957f" amp={80} seed="fa" />
      <Hills w={PW} hz={HZ + 40} s={ss} speed={40} tone="#827c6a" amp={60} seed="fb" />
      {Array.from({ length: 4 }, (_, i) => { const bx = ((i * 520 - dt * 70) % (PW + 520) + PW + 520) % (PW + 520) - 260; return <g key={i}>
        <rect x={bx} y={HZ - 20} width={120} height={80} fill="#5b4a3a" stroke={INK} strokeWidth={2} /><path d={`M${bx - 10},${HZ - 20} L${bx + 60},${HZ - 70} L${bx + 130},${HZ - 20} Z`} fill="#3a2e24" />
        <rect x={bx + 140} y={HZ - 90} width={36} height={150} rx={18} fill="#6b6459" stroke={INK} strokeWidth={2} /></g>; })}
      <rect y={HZ + 60} width={PW} height={PH - HZ - 60} fill="#8a846f" />
      {Array.from({ length: 40 }, (_, i) => { const fx = ((i * 60 - dt * 260) % (PW + 120) + PW + 120) % (PW + 120) - 60; return <line key={i} x1={fx} y1={HZ + 70} x2={fx - 120} y2={PH} stroke="rgba(42,32,22,0.25)" strokeWidth={2} />; })}
      {Array.from({ length: 18 }, (_, i) => { const fx = ((i * 110 - dt * 420) % (PW + 220) + PW + 220) % (PW + 220) - 110; return <g key={i}><rect x={fx} y={PH - 190} width={9} height={130} fill={INK} /><line x1={fx} y1={PH - 170} x2={fx + 110} y2={PH - 170} stroke={INK} strokeWidth={3} /></g>; })}
      <Airliner x={px} y={py} sc={0.85} rot={rot} gear={0} tone="#2e2a26" />
      <SvgTape x={90} y={110} text="09:57" t={t0 + 1.7} cps={14} size={30} />
      <Frame id="fm" />
    </svg>
  </PaperCard>;
};
