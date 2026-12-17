// SEPTEMBER 11, 2001 - PART 1 (0:00 - 2:07). Theme coldWarGrey, Special Elite labels (Fusha pick B).
// One desk world: flight strip + clock (opener) -> Boston plate -> whole desk (tickets, towers, 3,000 marks) -> relief map of
// Afghanistan + photo prints -> planning card (10 -> 4) -> Hamburg plate -> three pilot prints -> sketch chart Hamburg-Florida
// -> Florida plate -> MAIN sketch chart of the US Northeast (airports, flights, AA 11 turns south) -> attendants card -> North Tower blueprint.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { geoPath } from "d3-geo";
import { T } from "../../styles/dossier/tokens";
import { BurnFlash, clamp, FilmLayer, PenPath, Stamp, useSec, wobblyEllipse } from "../../styles/dossier/kit";
import {
  along, Blinds, camAt, Cam3D, CK, DepthOfField, dOf, DustBeam, EZ, Engrave, Fade, fixWinding, geoDense, INK, InkHighlight, JetPro,
  LampPools, LightGrade, P2, PaperCard, PenArrow, PulsePro, ProDesk, qPts, RGB, subPath, SvgTape,
} from "../../styles/dossier/pro";
import { ForeLayer, FG, rackFocus, Wisps, Smokestack } from "../../styles/dossier/anim";
import { THEMES, ThemeGrade, SketchChart, ReliefChart, fitProj } from "../../styles/dossier/variety";
import { PlateBoston, PlateHamburg, PlateFlorida, PW, PH } from "./Illus";
import TL from "./timeline.json";
import GEO from "./geo.json";

const E = TL.ev as Record<string, { t: number; cps: number; text: string }>; const M = TL.m as Record<string, number>;
const TH = THEMES.coldWarGrey; const RED = TH.accent;
const G = GEO as any;
const FX = (arr: any[]) => arr.map((f) => ({ ...f, geometry: fixWinding(f.geometry) }));
const STATES = FX(G.states), CANADA = FX(G.canada), AFG = FX(G.afg), ATL = FX(G.atl);
const AFG_ONLY = AFG.filter((f: any) => f.properties.name === "Afghanistan");

// ---------- world layout ----------
const STRIP = { x: 0, y: 80, w: 1150, h: 200 }; const CLOCK = { x: 880, y: -250, r: 150 }; const MUG = { x: -820, y: -330 };
const BOS = { x: 2750, y: -320 };
const TK = { x: 640, y: 1180 };
const TOWC = { x: 1500, y: 1320, w: 560, h: 700 };
const DOTS = { x: -320, y: 1320, w: 760, h: 560 };
const AFGC = { x: -2700, y: 1500, w: 2000, h: 1250 };
const KSMP = { x: -1420, y: 980 }, OBLP = { x: -1420, y: 1950 };
const PLAN = { x: -2650, y: 3350, w: 1400, h: 820 };
const HAM = { x: 300, y: 3500 };
const PR = [{ x: 2350, y: 3200 }, { x: 2900, y: 3240 }, { x: 3450, y: 3190 }];
const ATLC = { x: 5600, y: 1350, w: 2300, h: 1400 };
const FLA = { x: 5600, y: 3300 };
const NE = { x: 2700, y: 5900, w: 2900, h: 1850 };
const ATT = { x: 820, y: 5250, w: 1060, h: 330 };
const TOW = { x: 5700, y: 5750, w: 1000, h: 1420 };

// ---------- projections (static) ----------
const ATL_BOX: [number, number, number, number] = [-92, 18, 18, 60];
const ATLP = fitProj(ATL_BOX, ATLC.w, ATLC.h); const atl = (ll: P2) => ATLP(ll) as P2;
const atlW = (ll: P2): P2 => { const p = atl(ll); return [ATLC.x - ATLC.w / 2 + p[0], ATLC.y - ATLC.h / 2 + p[1]]; };
const NE_BOX: [number, number, number, number] = [-84, 37.6, -69.2, 44.2];
const NEP = fitProj(NE_BOX, NE.w, NE.h); const ne = (ll: P2) => NEP(ll) as P2;
const neW = (ll: P2): P2 => { const p = ne(ll); return [NE.x - NE.w / 2 + p[0], NE.y - NE.h / 2 + p[1]]; };
const LL = { ham: [9.99, 53.55] as P2, fla: [-82.44, 27.07] as P2, bos: [-71.01, 42.36] as P2, iad: [-77.46, 38.94] as P2, ewr: [-74.17, 40.69] as P2,
  wtc: [-74.013, 40.712] as P2, dc: [-77.04, 38.9] as P2, hij11: [-72.6, 42.55] as P2 };
const HAM_FLA = geoDense([LL.ham, [-5, 52], [-30, 46], [-55, 38], [-72, 31], LL.fla], 0.01);
const AA11_W = geoDense([LL.bos, [-71.9, 42.5], LL.hij11, [-73.4, 42.55]], 0.004);
const AA11_S = geoDense([[-73.4, 42.55], [-73.8, 42.2], [-73.9, 41.6], [-74.0, 41.1], LL.wtc], 0.004);

// ---------- camera ----------
const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const HAMW = atlW(LL.ham), FLAW = atlW(LL.fla), BOSW = neW(LL.bos), IADW = neW(LL.iad), EWRW = neW(LL.ewr), HIJW = neW(LL.hij11), WTCW = neW(LL.wtc);
const CAM: CK[] = [
  { t: 0, x: STRIP.x + 80, y: STRIP.y + 60, z: 1.12, tilt: 28, roll: -2.2 },
  { t: 7.3, x: STRIP.x + 140, y: STRIP.y + 40, z: 1.28, tilt: 22, roll: -1, e: "soft" },
  { t: M.whip_bos - 0.05, x: mid(STRIP, BOS).x, y: -160, z: 0.82, tilt: 3, roll: 1.5, e: "in" },
  { t: M.whip_bos + 0.2, x: BOS.x, y: BOS.y, z: 1.0, tilt: 0, roll: 0, e: "out" },
  { t: M.back_strip - 0.25, x: BOS.x + 30, y: BOS.y + 10, z: 1.07, tilt: 0, e: "soft" },
  { t: M.back_strip - 0.03, x: mid(STRIP, BOS).x, y: -100, z: 0.82, tilt: 3, roll: -1.5, e: "in" },
  { t: M.back_strip + 0.2, x: STRIP.x - 120, y: STRIP.y, z: 1.3, tilt: 16, roll: 0, e: "out" },
  { t: M.circle_aa11 - 0.2, x: STRIP.x - 200, y: STRIP.y, z: 1.36, tilt: 15, e: "soft" },
  { t: M.circle_aa11 + 0.15, x: STRIP.x - 390, y: STRIP.y + 10, z: 1.85, tilt: 12, e: "crash" },
  { t: M.desk - 0.3, x: STRIP.x - 380, y: STRIP.y + 10, z: 1.95, tilt: 12, e: "soft" },
  { t: M.desk + 0.9, x: TK.x + 120, y: TK.y - 20, z: 0.9, tilt: 14, roll: 1, e: "io" },
  { t: M.tickets + 0.4, x: TK.x + 140, y: TK.y + 30, z: 1.0, tilt: 12, roll: 0, e: "soft" },
  { t: M.towers + 0.2, x: TOWC.x - 280, y: TOWC.y - 40, z: 0.9, tilt: 10, e: "io" },
  { t: M.people - 0.5, x: TOWC.x - 240, y: TOWC.y - 40, z: 0.96, tilt: 10, e: "soft" },
  { t: M.people + 0.3, x: DOTS.x + 60, y: DOTS.y, z: 1.05, tilt: 10, e: "io" },
  { t: M.afg - 0.4, x: DOTS.x + 20, y: DOTS.y, z: 1.14, tilt: 9, e: "soft" },
  { t: M.afg + 0.15, x: AFGC.x, y: AFGC.y - 150, z: 1.5, tilt: 33, roll: -3, e: "io" },
  { t: M.afg + 1.7, x: AFGC.x + 150, y: AFGC.y, z: 0.78, tilt: 18, roll: -0.5, e: "out" },
  { t: M.ksm + 0.2, x: KSMP.x - 250, y: KSMP.y + 120, z: 1.0, tilt: 14, roll: 0, e: "io" },
  { t: M.obl + 0.2, x: OBLP.x - 200, y: OBLP.y - 60, z: 1.0, tilt: 14, e: "io" },
  { t: M.afg_ink, x: AFGC.x - 100, y: AFGC.y, z: 1.02, tilt: 18, e: "io" },
  { t: M.plan - 0.3, x: AFGC.x - 80, y: AFGC.y + 20, z: 1.08, tilt: 17, e: "soft" },
  { t: M.plan + 0.55, x: PLAN.x, y: PLAN.y, z: 1.08, tilt: 10, e: "io" },
  { t: M.ten, x: PLAN.x + 40, y: PLAN.y - 20, z: 1.16, tilt: 9, e: "soft" },
  { t: M.whip_ham - 0.05, x: PLAN.x + 90, y: PLAN.y - 30, z: 1.24, tilt: 8, e: "soft" },
  { t: M.whip_ham + 0.18, x: mid(PLAN, HAM).x, y: HAM.y - 100, z: 0.82, tilt: 3, roll: -1.5, e: "in" },
  { t: M.whip_ham + 0.4, x: HAM.x, y: HAM.y, z: 1.0, tilt: 0, roll: 0, e: "out" },
  { t: M.atta - 0.3, x: HAM.x + 30, y: HAM.y, z: 1.07, tilt: 0, e: "soft" },
  { t: M.atta - 0.08, x: mid(HAM, PR[0]).x, y: HAM.y - 120, z: 0.82, tilt: 3, roll: 1.5, e: "in" },
  { t: M.atta + 0.15, x: PR[0].x + 60, y: PR[0].y, z: 1.3, tilt: 10, roll: 0, e: "out" },
  { t: M.shehhi + 0.2, x: PR[1].x, y: PR[1].y, z: 1.3, tilt: 10, e: "io" },
  { t: M.jarrah + 0.2, x: PR[2].x - 40, y: PR[2].y, z: 1.3, tilt: 10, e: "io" },
  { t: M.atl - 0.35, x: PR[1].x + 100, y: PR[1].y, z: 0.95, tilt: 10, e: "soft" },
  { t: M.atl + 0.15, x: HAMW[0] - 200, y: HAMW[1], z: 1.5, tilt: 32, roll: -3, e: "io" },
  { t: M.flew, x: HAMW[0] - 300, y: HAMW[1] + 60, z: 0.95, tilt: 16, roll: -1, e: "out" },
  { t: M.flew + 1.4, x: FLAW[0] + 200, y: FLAW[1] - 40, z: 0.95, tilt: 14, roll: 0, e: "io" },
  { t: M.fla - 0.1, x: FLAW[0] + 160, y: FLAW[1] - 40, z: 1.02, tilt: 13, e: "soft" },
  { t: M.fla + 0.12, x: mid({ x: FLAW[0], y: FLAW[1] }, FLA).x, y: (FLAW[1] + FLA.y) / 2, z: 0.82, tilt: 3, roll: 1.5, e: "in" },
  { t: M.fla + 0.35, x: FLA.x, y: FLA.y, z: 1.0, tilt: 0, roll: 0, e: "out" },
  { t: M.ne - 0.02, x: FLA.x + 30, y: FLA.y + 10, z: 1.07, tilt: 0, e: "soft" },
  { t: M.ne, x: NE.x, y: NE.y + 200, z: 1.5, tilt: 30, roll: -2, e: "lin" },
  { t: M.ne + 2.2, x: NE.x, y: NE.y, z: 0.66, tilt: 14, roll: 0, e: "out" },
  { t: M.bos - 0.2, x: NE.x + 100, y: NE.y - 20, z: 0.72, tilt: 12, e: "soft" },
  { t: M.bos + 0.6, x: BOSW[0] - 260, y: BOSW[1] + 80, z: 1.1, tilt: 12, e: "io" },
  { t: M.iad + 0.6, x: IADW[0] - 160, y: IADW[1] - 40, z: 1.05, tilt: 12, e: "io" },
  { t: M.ewr + 0.6, x: EWRW[0] + 120, y: EWRW[1] + 40, z: 1.15, tilt: 12, e: "io" },
  { t: M.fuel - 0.4, x: NE.x + 150, y: NE.y - 50, z: 0.72, tilt: 13, e: "io" },
  { t: M.aa11_go + 0.4, x: BOSW[0] - 300, y: BOSW[1] - 20, z: 1.15, tilt: 12, e: "io" },
  { t: M.hijack - 0.05, x: HIJW[0], y: HIJW[1], z: 1.3, tilt: 11, e: "soft" },
  { t: M.hijack + 0.15, x: HIJW[0], y: HIJW[1] + 10, z: 1.9, tilt: 8, e: "crash" },
  { t: M.south - 0.2, x: HIJW[0] - 40, y: HIJW[1] + 20, z: 1.55, tilt: 9, e: "soft" },
  { t: M.south + 2.4, x: (HIJW[0] + WTCW[0]) / 2 - 20, y: (HIJW[1] + WTCW[1]) / 2 + 40, z: 0.92, tilt: 12, e: "io" },
  { t: M.att + 0.5, x: ATT.x, y: ATT.y + 40, z: 1.25, tilt: 12, e: "io" },
  { t: M.tower - 0.35, x: ATT.x + 40, y: ATT.y + 40, z: 1.3, tilt: 11, e: "soft" },
  { t: M.tower + 0.6, x: TOW.x, y: TOW.y, z: 0.66, tilt: 8, e: "io" },
  { t: M.floors - 0.1, x: TOW.x, y: TOW.y - 60, z: 0.72, tilt: 8, e: "soft" },
  { t: M.floors + 0.8, x: TOW.x + 40, y: TOW.y - 340, z: 1.2, tilt: 8, e: "io" },
  { t: M.end1, x: TOW.x + 40, y: TOW.y - 340, z: 1.3, tilt: 7, e: "soft" },
];
const SHAKES = [{ t: M.circle_aa11 + 0.15, amp: 8, dur: 0.35 }, { t: M.four, amp: 12, dur: 0.4 }, { t: M.hijack + 0.15, amp: 22, dur: 0.6 }];

// ---------- helpers ----------
const Tape: React.FC<{ k: string; x: number; y: number; size?: number; red?: boolean; anchor?: "start" | "end" | "middle"; out?: number }> = ({ k, x, y, size = 26, red, anchor, out }) =>
  <SvgTape x={x} y={y} text={E[k].text} t={E[k].t} cps={E[k].cps} size={size} red={red} anchor={anchor} out={out} />;
const SVG: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) =>
  <svg width={10} height={10} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>{children}</svg>;

// ---------- S1 opener: flight strip + desk clock + mug ----------
const DeskClock: React.FC = () => {
  const { s } = useSec(); const min = interpolate(s, [0, 7.6], [55, 59], clamp); const sec = Math.floor(s) * 6 + 6 * EZ.out(Math.min(1, (s % 1) * 6));
  const { x, y, r } = CLOCK; const hand = (deg: number, len: number, w: number, c: string) => <line x1={0} y1={0} x2={Math.sin(deg * Math.PI / 180) * len} y2={-Math.cos(deg * Math.PI / 180) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return <SVG x={x} y={y}><circle r={r + 24} fill="rgba(0,0,0,0.5)" transform="translate(26,34)" /><circle r={r + 14} fill="#2a2723" /><circle r={r + 6} fill="#8a8170" /><circle r={r} fill="#e8e0cc" />
    {Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, l = i % 5 ? 8 : 20; return <line key={i} x1={Math.sin(a) * (r - 6)} y1={-Math.cos(a) * (r - 6)} x2={Math.sin(a) * (r - 6 - l)} y2={-Math.cos(a) * (r - 6 - l)} stroke={INK} strokeWidth={i % 5 ? 1.5 : 4} />; })}
    {hand(7 * 30 + min * 0.5, r * 0.5, 9, INK)}{hand(min * 6, r * 0.78, 6, INK)}{hand(sec, r * 0.84, 2, RED)}<circle r={9} fill={INK} /></SVG>;
};
const Strip: React.FC = () => {
  const { s } = useSec(); const f = T.font.mono;
  return <PaperCard x={STRIP.x} y={STRIP.y} w={STRIP.w} h={STRIP.h} rot={-3} t0={0.05} from={[0, -40, 4]} tape>
    <div style={{ position: "absolute", left: 150, top: 0, width: 3, height: "100%", background: "rgba(29,25,20,0.55)" }} />
    <svg width={STRIP.w} height={STRIP.h} style={{ position: "absolute" }}>
      <text x={75} y={118} textAnchor="middle" fontFamily={f} fontSize={44} fill={INK}>{E.S_fl.text.slice(0, Math.max(0, Math.floor((s - E.S_fl.t) * E.S_fl.cps)))}</text>
      <text x={190} y={92} fontFamily={f} fontSize={50} letterSpacing="0.06em" fill={INK}>{E.S_rt.text.slice(0, Math.max(0, Math.floor((s - E.S_rt.t) * E.S_rt.cps)))}</text>
      <text x={192} y={146} fontFamily={f} fontSize={26} letterSpacing="0.08em" fill="rgba(29,25,20,0.75)" opacity={interpolate(s, [2.2, 2.6], [0, 1], clamp)}>B767 · N334AA · GATE B32</text>
      <text x={STRIP.w - 230} y={118} fontFamily={f} fontSize={66} fill={INK}>{E.S_tm.text.slice(0, Math.max(0, Math.floor((s - E.S_tm.t) * E.S_tm.cps)))}</text>
      <PenPath d={wobblyEllipse(STRIP.w - 140, 96, 128, 58, 4)} t={E.S_tm.t + 0.45} dur={0.5} width={5} color={RED} />
      <PenPath d={wobblyEllipse(76, 104, 70, 52, 7)} t={M.circle_aa11} dur={0.45} width={5} color={RED} />
    </svg>
  </PaperCard>;
};
const Mug: React.FC = () => <SVG x={MUG.x} y={MUG.y}><circle r={118} fill="rgba(0,0,0,0.5)" transform="translate(26,34)" /><circle r={112} fill="#cfc7b4" stroke="#7d776a" strokeWidth={6} /><circle r={88} fill="#22180f" />
  <path d="M108,-20 Q170,-24 170,10 Q170,40 108,34" fill="none" stroke="#cfc7b4" strokeWidth={22} /><Wisps x={0} y={-20} n={3} height={320} width={12} drift={70} seed="mug" /></SVG>;

// ---------- S4 hook: tickets, tower sketch, 3,000 marks ----------
const Ticket: React.FC<{ k: string; x: number; y: number; rot: number; t0: number }> = ({ k, x, y, rot, t0 }) =>
  <PaperCard x={x} y={y} w={430} h={200} rot={rot} t0={t0} from={[80, -120, 10]} tape={false} bg="#ddd6c4">
    <div style={{ position: "absolute", left: 0, top: 0, width: 26, height: "100%", background: "repeating-linear-gradient(180deg, rgba(29,25,20,0.5) 0 6px, rgba(0,0,0,0) 6px 14px)" }} />
    <svg width={430} height={200} style={{ position: "absolute" }}><Tape k={k} x={60} y={70} size={34} />
      <line x1={60} y1={140} x2={380} y2={140} stroke="rgba(29,25,20,0.35)" strokeWidth={2} strokeDasharray="6 6" /></svg>
  </PaperCard>;
const TowerSketch: React.FC = () => {
  const { s } = useSec(); if (s < M.towers - 0.2) return null; const t = M.towers + 0.1;
  const tw = (x: number, h: number, dt: number) => <><PenPath d={`M${x},640 L${x},${640 - h} L${x + 110},${640 - h} L${x + 110},640`} t={t + dt} dur={0.55} width={4} color={INK} />
    {x < 200 ? <PenPath d={`M${x + 55},${640 - h} L${x + 55},${640 - h - 70}`} t={t + dt + 0.5} dur={0.2} width={4} color={INK} /> : null}
    {Array.from({ length: 16 }, (_, i) => <PenPath key={i} d={`M${x + 8},${640 - h + 20 + i * ((h - 30) / 16)} L${x + 102},${640 - h + 20 + i * ((h - 30) / 16)}`} t={t + dt + 0.4 + i * 0.02} dur={0.15} width={1.2} color="rgba(29,25,20,0.45)" />)}</>;
  return <PaperCard x={TOWC.x} y={TOWC.y} w={TOWC.w} h={TOWC.h} rot={3} t0={M.towers - 0.15} from={[90, -110, 10]}>
    <svg width={TOWC.w} height={TOWC.h} style={{ position: "absolute" }}>{tw(120, 520, 0)}{tw(300, 515, 0.25)}
      <PenPath d="M40,642 L520,642" t={t + 0.6} dur={0.3} width={3} color={INK} /></svg>
  </PaperCard>;
};
const Marks: React.FC = () => {
  const { s } = useSec(); if (s < M.people - 0.2) return null; const cols = 75, n = 2977, cell = 9;
  const shown = Math.floor(interpolate(s, [M.people + 0.1, M.people + 1.6], [0, n], { ...clamp, easing: EZ.soft }));
  return <PaperCard x={DOTS.x} y={DOTS.y} w={DOTS.w} h={DOTS.h} rot={-2} t0={M.people - 0.15} from={[-80, -100, -8]}>
    <svg width={DOTS.w} height={DOTS.h} style={{ position: "absolute" }}><g transform="translate(42,52)">
      {Array.from({ length: shown }, (_, i) => <rect key={i} x={(i % cols) * cell} y={Math.floor(i / cols) * cell} width={6} height={6} rx={1} fill={INK} opacity={0.8} />)}</g></svg>
  </PaperCard>;
};

// ---------- S5 relief map Afghanistan + prints ----------
const Print: React.FC<{ src: string; x: number; y: number; rot: number; t0: number; k: string; w?: number }> = ({ src, x, y, rot, t0, k, w = 420 }) => {
  const h = w * 1.25 + 90; return <PaperCard x={x} y={y} w={w + 40} h={h} rot={rot} t0={t0} from={[70, -140, rot * 3]} bg="#ece6d8">
    <Img src={staticFile(`september-11-2001/${src}`)} style={{ position: "absolute", left: 20, top: 20, width: w, height: w * 1.25, filter: "contrast(1.08) sepia(0.12)" }} />
    <div style={{ position: "absolute", left: 20, top: 20, width: w, height: w * 1.25, boxShadow: "inset 0 0 30px rgba(40,30,20,0.35)" }} />
    <svg width={w + 40} height={h} style={{ position: "absolute" }}><Tape k={k} x={22} y={w * 1.25 + 58} size={24} /></svg>
  </PaperCard>;
};
const AFG_D = geoPath(fitProj([59.5, 28.5, 76.5, 39.8], AFGC.w, AFGC.h))(AFG_ONLY[0]) ?? "";
const AfgMap: React.FC = () => {
  const { s } = useSec(); if (s < M.afg - 1) return null;
  return <div style={{ position: "absolute", left: AFGC.x - AFGC.w / 2, top: AFGC.y - AFGC.h / 2, width: AFGC.w, height: AFGC.h, boxShadow: "30px 50px 80px rgba(0,0,0,0.7)" }}>
    <ReliefChart w={AFGC.w} h={AFGC.h} box={[59.5, 28.5, 76.5, 39.8]} features={AFG} t={M.afg + 0.2} id="afg" height={26} land="#c9c3ae" side="#5b5a50" sea="#4d5552">
      {(P) => <g>
        <InkHighlight id="afgink" d={AFG_D} t={M.afg_ink} rgb={RGB.red} seed={P([66.0, 33.9])} reach={700} width={4} fill={0.3} />
        <Engrave x={P([65.8, 33.6])[0]} y={P([65.8, 33.6])[1]} text="AFGHANISTAN" t={M.afg + 1.2} size={46} />
        <PulsePro x={P([65.71, 31.61])[0]} y={P([65.71, 31.61])[1]} t={M.afg_ink + 0.2} r={10} color={RED} />
        <SvgTape x={P([61.0, 37.6])[0]} y={P([61.0, 37.6])[1]} text={E.L_afg.text} t={E.L_afg.t} cps={E.L_afg.cps} size={34} />
      </g>}
    </ReliefChart>
    <div style={{ position: "absolute", inset: 0, border: "14px solid #2b2925", boxShadow: "inset 0 0 50px rgba(0,0,0,0.5)" }} />
  </div>;
};

// ---------- S6 planning card: pictograms, 10 PLANES struck, stamp 4 ----------
const PlaneIcon: React.FC<{ x: number; y: number; sc?: number; c?: string }> = ({ x, y, sc = 1, c = INK }) =>
  <path transform={`translate(${x},${y}) scale(${sc})`} d="M-30,0 L30,-3 Q40,0 30,3 Z M-4,-2 L-16,-22 L-8,-22 L10,-2 Z M-4,2 L-16,22 L-8,22 L10,2 Z M-26,-1 L-32,-10 L-26,-10 L-20,-1 Z" fill={c} />;
const Plan: React.FC = () => {
  const { s } = useSec(); if (s < M.plan - 0.3) return null; const W = PLAN.w, H = PLAN.h;
  const pop = (t: number) => interpolate(s, [t, t + 0.25], [0, 1], { ...clamp, easing: EZ.over });
  const strikeU = interpolate(s, [M.strike, M.strike + 0.45], [0, 1], { ...clamp, easing: EZ.io });
  return <PaperCard x={PLAN.x} y={PLAN.y} w={W} h={H} rot={-1.5} t0={M.plan} from={[-100, -140, -8]}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,110,0.13) 0 1.5px, rgba(0,0,0,0) 1.5px 46px)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {/* pictograms: pilot cap -> airliner -> building */}
      <g transform="translate(150,190)">
        <PenPath d="M-60,20 Q0,-50 60,20 Z M-70,20 L70,20 M-20,-2 L20,-2" t={M.pic_pilot} dur={0.5} width={4} color={INK} />
        <PenPath d="M110,0 L190,0" t={M.pic_pilot + 0.5} dur={0.25} width={4} color={INK} /><PenPath d="M178,-10 L192,0 L178,10" t={M.pic_pilot + 0.7} dur={0.15} width={4} color={INK} />
        <g opacity={pop(M.pic_jet)}><PlaneIcon x={330} y={0} sc={1.8} /></g>
        <PenPath d="M420,0 L500,0" t={M.pic_jet + 0.6} dur={0.25} width={4} color={INK} /><PenPath d="M488,-10 L502,0 L488,10" t={M.pic_jet + 0.8} dur={0.15} width={4} color={INK} />
        <PenPath d="M560,80 L560,-90 L620,-90 L620,80 M640,80 L640,-80 L700,-80 L700,80 M540,80 L720,80" t={M.pic_bld} dur={0.6} width={4} color={INK} />
      </g>
      <g transform="translate(110,470)"><Tape k="L_10" x={0} y={0} size={40} />
        {strikeU > 0 ? <line x1={-10} y1={2} x2={-10 + 330 * strikeU} y2={-4} stroke={RED} strokeWidth={7} strokeLinecap="round" /> : null}</g>
      {/* ten planes across two coasts */}
      <PenPath d="M560,420 Q575,520 560,640" t={M.coasts} dur={0.35} width={3} color="rgba(29,25,20,0.6)" />
      <PenPath d="M1260,420 Q1245,520 1260,640" t={M.coasts + 0.1} dur={0.35} width={3} color="rgba(29,25,20,0.6)" />
      {Array.from({ length: 10 }, (_, i) => { const x = 640 + (i % 5) * 120, y = 470 + Math.floor(i / 5) * 120; const keep = i < 4;
        const p = pop(M.ten + 0.35 + i * 0.08); const fade = keep ? 1 : interpolate(s, [M.strike + 0.2, M.strike + 0.7], [1, 0.35], clamp);
        return <g key={i} opacity={p * fade}><PlaneIcon x={x} y={y} sc={1.3 * p} />{!keep && s > M.strike + 0.15 ? <PenPath d={`M${x - 40},${y - 30} L${x + 40},${y + 30}`} t={M.strike + 0.15 + (i - 4) * 0.05} dur={0.15} width={4} color={RED} /> : null}</g>; })}
    </svg>
    <Stamp text="4" t={M.four} x={250} y={640} rot={-8} size={120} />
  </PaperCard>;
};

// ---------- S9 sketch chart: Hamburg -> Florida ----------
const AtlChart: React.FC = () => {
  const { s } = useSec(); if (s < M.atl - 1) return null; const route = HAM_FLA.map(atl);
  const u = interpolate(s, [M.flew, M.flew + 1.5], [0, 1], { ...clamp, easing: EZ.io }); const h = along(route, Math.max(0.001, u));
  return <div style={{ position: "absolute", left: ATLC.x - ATLC.w / 2, top: ATLC.y - ATLC.h / 2, width: ATLC.w, height: ATLC.h, background: "#e2dccb", boxShadow: "30px 50px 80px rgba(0,0,0,0.7)" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "1400px", mixBlendMode: "multiply" }} />
    <SketchChart w={ATLC.w} h={ATLC.h} box={ATL_BOX} features={ATL} t={M.atl} dur={1.2} id="atl" wash="rgba(150,155,140,0.35)">
      {(P) => <g>
        <Engrave x={P([-40, 36])[0]} y={P([-40, 36])[1]} text="ATLANTIC OCEAN" t={M.atl + 0.8} size={50} italic op={0.55} />
        <PulsePro x={P(LL.ham)[0]} y={P(LL.ham)[1]} t={M.atl + 0.6} r={10} color={RED} />
        {u > 0 ? <path d={dOf(subPath(route, 0, u))} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" /> : null}
        {u > 0 && u < 1 ? <JetPro p={h.p} ang={h.ang} trail={subPath(route, Math.max(0, u - 0.08), u)} size={64} alt={30} op={1} /> : null}
        {u >= 1 ? <PulsePro x={P(LL.fla)[0]} y={P(LL.fla)[1]} t={M.flew + 1.5} r={12} color={RED} /> : null}
        <SvgTape x={P(LL.fla)[0] + 40} y={P(LL.fla)[1] - 70} text={E.L_fla.text} t={E.L_fla.t} cps={E.L_fla.cps} size={30} />
      </g>}
    </SketchChart>
    <div style={{ position: "absolute", inset: 0, border: "3px solid #1d1914", margin: 22 }} />
  </div>;
};

// ---------- S11/S12 MAIN sketch chart: US Northeast ----------
const Gauge: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => { const { s } = useSec(); if (s < t) return null; const u = interpolate(s, [t, t + 0.6], [0, 1], { ...clamp, easing: EZ.out });
  return <g transform={`translate(${x},${y})`}><rect x={-16} y={-60} width={32} height={60} rx={4} fill="none" stroke={INK} strokeWidth={3} /><rect x={-11} y={-55 + 50 * (1 - u)} width={22} height={50 * u} fill={RED} opacity={0.75} /></g>; };
const NeChart: React.FC = () => {
  const { s } = useSec(); if (s < M.ne - 1) return null;
  const w1 = AA11_W.map(ne), s1 = AA11_S.map(ne);
  const uW = interpolate(s, [M.aa11_go, M.hijack + 0.6], [0, 1], { ...clamp, easing: EZ.soft });
  const uS = interpolate(s, [M.south, M.south + 2.6], [0, 1], { ...clamp, easing: EZ.io });
  const path = uS > 0 ? [...w1, ...subPath(s1, 0, uS)] : subPath(w1, 0, uW); const hd = path.length > 1 ? along(path, 1) : { p: ne(LL.bos), ang: 0 };
  const jetOp = interpolate(s, [M.aa11_go, M.aa11_go + 0.3, M.tower - 0.3, M.tower], [0, 1, 1, 0], clamp);
  const lab = (ll: P2) => ne(ll);
  return <div style={{ position: "absolute", left: NE.x - NE.w / 2, top: NE.y - NE.h / 2, width: NE.w, height: NE.h, background: "#e2dccb", transform: "rotate(-0.6deg)", boxShadow: "30px 50px 90px rgba(0,0,0,0.7)" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "1400px", mixBlendMode: "multiply" }} />
    <SketchChart w={NE.w} h={NE.h} box={NE_BOX} features={[...STATES, ...CANADA]} t={M.ne + 0.1} dur={1.8} id="ne" wash="rgba(150,155,140,0.32)">
      {(P) => <g>
        <Engrave x={P([-70.6, 39.4])[0]} y={P([-70.6, 39.4])[1]} text="ATLANTIC OCEAN" t={M.ne + 1.4} size={58} italic op={0.5} />
        {([["NEW YORK", [-75.4, 42.9]], ["PENNSYLVANIA", [-77.8, 41.0]], ["OHIO", [-82.6, 40.3]], ["MASSACHUSETTS", [-72.95, 42.36]], ["WASHINGTON", [-77.3, 38.55]]] as [string, P2][]).map(([n, ll], i) =>
          <Engrave key={n} x={P(ll)[0]} y={P(ll)[1]} text={n} t={M.ne + 1.0 + i * 0.12} size={n === "WASHINGTON" ? 28 : 34} op={0.7} />)}
        {/* airports */}
        <PulsePro x={P(LL.bos)[0]} y={P(LL.bos)[1]} t={M.men + 1.35} r={12} color={RED} />
        <SvgTape x={P(LL.bos)[0] + 34} y={P(LL.bos)[1] + 70} text={E.C_bos.text} t={E.C_bos.t} cps={E.C_bos.cps} size={34} />
        <SvgTape x={P(LL.bos)[0] + 34} y={P(LL.bos)[1] + 128} text={E.C_aa11.text} t={E.C_aa11.t} cps={E.C_aa11.cps} size={28} red />
        <SvgTape x={P(LL.bos)[0] + 34} y={P(LL.bos)[1] + 182} text={E.C_ua175.text} t={E.C_ua175.t} cps={E.C_ua175.cps} size={28} red />
        <PulsePro x={P(LL.iad)[0]} y={P(LL.iad)[1]} t={M.men + 1.5} r={12} color={RED} />
        <SvgTape x={P(LL.iad)[0] - 34} y={P(LL.iad)[1] - 70} text={E.C_iad.text} t={E.C_iad.t} cps={E.C_iad.cps} size={34} anchor="end" />
        <SvgTape x={P(LL.iad)[0] - 34} y={P(LL.iad)[1] - 14} text={E.C_aa77.text} t={E.C_aa77.t} cps={E.C_aa77.cps} size={28} red anchor="end" />
        <PulsePro x={P(LL.ewr)[0]} y={P(LL.ewr)[1]} t={M.men + 1.65} r={12} color={RED} />
        <SvgTape x={P(LL.ewr)[0] + 30} y={P(LL.ewr)[1] + 60} text={E.C_ewr.text} t={E.C_ewr.t} cps={E.C_ewr.cps} size={34} />
        <SvgTape x={P(LL.ewr)[0] + 30} y={P(LL.ewr)[1] + 116} text={E.C_ua93.text} t={E.C_ua93.t} cps={E.C_ua93.cps} size={28} red />
        {/* fuel gauges beside the four flight tags */}
        <Gauge x={P(LL.bos)[0] + 230} y={P(LL.bos)[1] + 136} t={M.fuel} /><Gauge x={P(LL.bos)[0] + 250} y={P(LL.bos)[1] + 180} t={M.fuel + 0.15} />
        <Gauge x={P(LL.iad)[0] - 240} y={P(LL.iad)[1] + 6} t={M.fuel + 0.3} /><Gauge x={P(LL.ewr)[0] + 220} y={P(LL.ewr)[1] + 126} t={M.fuel + 0.45} />
        {/* AA 11 */}
        {s > M.aa11_go ? <path d={dOf(path)} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" opacity={jetOp} /> : null}
        {s > M.south ? <PenArrow pts={s1} t={M.south} dur={2.6} width={7} color={RED} /> : null}
        {jetOp > 0 ? <JetPro p={hd.p} ang={hd.ang} trail={subPath(path, Math.max(0, 1 - 0.15), 1)} size={70} alt={34} op={jetOp} /> : null}
        {s > M.aa11_go ? <SvgTape x={P(LL.hij11)[0] - 60} y={P(LL.hij11)[1] - 90} text={E.L_0814.text} t={E.L_0814.t} cps={E.L_0814.cps} size={30} /> : null}
        {s > M.hijack ? <PenPath d={wobblyEllipse(P(LL.hij11)[0], P(LL.hij11)[1], 70, 50, 9)} t={M.hijack + 0.1} dur={0.45} width={5} color={RED} /> : null}
        {s > M.south + 2.4 ? <PulsePro x={P(LL.wtc)[0]} y={P(LL.wtc)[1]} t={M.south + 2.5} r={12} color={RED} /> : null}
      </g>}
    </SketchChart>
    <div style={{ position: "absolute", inset: 0, border: "4px solid #1d1914", margin: 22 }} /><div style={{ position: "absolute", inset: 0, border: "1.5px solid #1d1914", margin: 34 }} />
  </div>;
};
const Attendants: React.FC = () => {
  const { s } = useSec(); if (s < M.att - 0.2) return null;
  return <PaperCard x={ATT.x} y={ATT.y} w={ATT.w} h={ATT.h} rot={2} t0={M.att} from={[-90, -120, 8]}>
    <svg width={ATT.w} height={ATT.h} style={{ position: "absolute" }}>
      <Tape k="L_att1" x={60} y={110} size={40} /><Tape k="L_att2" x={60} y={200} size={28} red />
      <g transform="translate(900,150)" opacity={interpolate(s, [M.att + 0.3, M.att + 0.6], [0, 1], clamp)}><rect x={-50} y={-70} width={100} height={140} rx={16} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={-34} y={-50} width={68} height={70} fill="rgba(29,25,20,0.15)" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-20 + (i % 3) * 20} cy={36 + Math.floor(i / 3) * 0 - 0} r={0} />)}
        <path d="M-50,-40 Q-110,-40 -110,10 Q-110,60 -60,60" fill="none" stroke={INK} strokeWidth={5} /></g>
    </svg>
  </PaperCard>;
};

// ---------- S13 blueprint: North Tower ----------
const NorthTower: React.FC = () => {
  const { s } = useSec(); if (s < M.tower - 0.3) return null; const W = TOW.w, H = TOW.h;
  const X0 = 360, X1 = 640, TOP = 220, BOT = 1300; const fl = (n: number) => BOT - (n / 110) * (BOT - TOP);
  const band = interpolate(s, [M.floors + 0.15, M.floors + 1.0], [0, 1], { ...clamp, easing: EZ.out });
  return <PaperCard x={TOW.x} y={TOW.y} w={W} h={H} rot={-1.2} t0={M.tower} from={[120, -160, -8]}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px), repeating-linear-gradient(90deg, rgba(60,80,110,0.10) 0 1.5px, rgba(0,0,0,0) 1.5px 40px)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Tape k="L_0846" x={50} y={80} size={32} />
      <defs><pattern id="twdmg" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={12} stroke={RED} strokeWidth={3.5} /></pattern></defs>
      <PenPath d={`M${X0},${BOT} L${X0},${TOP} L${X1},${TOP} L${X1},${BOT}`} t={M.draw_tower} dur={0.9} width={4} color={INK} />
      <PenPath d={`M${(X0 + X1) / 2},${TOP} L${(X0 + X1) / 2},${TOP - 120}`} t={M.draw_tower + 0.8} dur={0.3} width={4} color={INK} />
      <PenPath d={`M${X0 - 160},${BOT} L${X1 + 160},${BOT}`} t={M.draw_tower + 0.1} dur={0.5} width={3} color={INK} />
      {Array.from({ length: 22 }, (_, i) => <PenPath key={i} d={`M${X0 + 6},${fl((i + 1) * 5)} L${X1 - 6},${fl((i + 1) * 5)}`} t={M.draw_tower + 0.7 + i * 0.03} dur={0.2} width={1.3} color="rgba(29,25,20,0.4)" />)}
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={X0 + 20 + i * 20} y1={TOP + 6} x2={X0 + 20 + i * 20} y2={BOT - 6} stroke="rgba(29,25,20,0.12)" strokeWidth={1.2} opacity={interpolate(s, [M.draw_tower + 1.0, M.draw_tower + 1.6], [0, 1], clamp)} />)}
      {band > 0 ? <g><rect x={X0} y={fl(99)} width={(X1 - X0) * band} height={fl(93) - fl(99)} fill="url(#twdmg)" /><rect x={X0} y={fl(99)} width={(X1 - X0) * band} height={fl(93) - fl(99)} fill="rgba(200,60,40,0.22)" /></g> : null}
      {s > M.floors + 0.5 ? <><Smokestack x={X1 - 30} y={fl(99) - 6} s={s} wind={45} n={16} sc={1.3} /><Smokestack x={X0 + 60} y={fl(99) - 6} s={s + 0.4} wind={55} n={12} sc={1.0} /></> : null}
      {s > M.floors ? <><PenPath d={`M${X1 + 20},${(fl(93) + fl(99)) / 2} L${X1 + 70},${(fl(93) + fl(99)) / 2 + 90}`} t={M.floors} dur={0.25} width={4} color={RED} />
        <Tape k="L_floors" x={X1 + 40} y={(fl(93) + fl(99)) / 2 + 120} size={28} red /></> : null}
      <g opacity={0.7}><rect x={W - 330} y={H - 130} width={290} height={86} fill="none" stroke={INK} strokeWidth={2} /><line x1={W - 330} y1={H - 94} x2={W - 40} y2={H - 94} stroke={INK} strokeWidth={1.5} /></g>
    </svg>
  </PaperCard>;
};

// ---------- desk props + foreground ----------
const Props: React.FC = () => <SVG x={0} y={0}>
  <g transform="translate(-1500,600) rotate(-8)"><rect x={0} y={0} width={900} height={60} rx={4} fill="#7d7766" />{Array.from({ length: 45 }, (_, i) => <line key={i} x1={i * 20} y1={0} x2={i * 20} y2={i % 5 === 0 ? 26 : 14} stroke="#2b2925" strokeWidth={2} />)}</g>
  <g transform="translate(2300,900) rotate(22)"><rect x={0} y={0} width={560} height={24} rx={4} fill="#2f3a2f" /><polygon points="560,0 630,12 560,24" fill="#d8c29a" /><polygon points="612,8 630,12 612,16" fill="#222" /></g>
  <g transform="translate(-600,2500)"><rect x={-130} y={-80} width={260} height={160} rx={20} fill="rgba(0,0,0,0.45)" transform="translate(20,26)" /><rect x={-130} y={-80} width={260} height={160} rx={20} fill="#2c2c2a" stroke="#111" strokeWidth={4} />
    <rect x={-100} y={-55} width={150} height={60} fill="#6f7a62" />{[0, 1, 2].map((i) => <circle key={i} cx={80} cy={-40 + i * 40} r={12} fill="#555" />)}</g>
  <g opacity={0.3}><circle cx={-500} cy={-700} r={110} fill="none" stroke="rgba(40,40,30,0.9)" strokeWidth={9} strokeDasharray="420 60 200 30" /></g>
  <g transform="translate(4300,4500) rotate(-30)" fill="none" stroke="#9a9a94" strokeWidth={5}><path d="M0,0 L0,90 Q0,110 20,110 Q40,110 40,90 L40,20 Q40,6 28,6 Q16,6 16,20 L16,80" /></g>
</SVG>;
const FORE: FG[] = [
  { x: -600, y: 300, r: 240, f: 1.7, kind: "disc" }, { x: 1700, y: 600, r: 170, f: 1.8, kind: "ring" },
  { x: -1500, y: 2400, r: 200, f: 1.7, kind: "bar", rot: -25 }, { x: 4200, y: 2300, r: 180, f: 1.75, kind: "disc", op: 0.9 }, { x: 4300, y: 6900, r: 200, f: 1.7, kind: "ring" },
];

export const PART1_END = M.end1;
export const Sept11Part1: React.FC = () => {
  const { s } = useSec(); const c = camAt(CAM, s);
  return <AbsoluteFill style={{ background: "#0b0c0b" }}>
    <Cam3D keys={CAM} shakes={SHAKES} hand={1} focus={rackFocus(s, 0.0, 0.5, 7)}>
      <ProDesk x0={-4200} y0={-1800} w={12600} h={9800} />
      <LampPools pools={[{ x: STRIP.x, y: STRIP.y, r: 1200 }, { x: TK.x + 400, y: TK.y, r: 1400, a: 0.18 }, { x: AFGC.x, y: AFGC.y, r: 1500 }, { x: PLAN.x, y: PLAN.y, r: 1100 },
        { x: PR[1].x, y: PR[1].y, r: 1100 }, { x: ATLC.x, y: ATLC.y, r: 1500 }, { x: NE.x, y: NE.y, r: 1900, a: 0.18 }, { x: TOW.x, y: TOW.y, r: 1200 }]} />
      <Props />
      <Mug />
      <DeskClock />
      <Strip />
      <SVG x={STRIP.x - 560} y={STRIP.y - 250}><Tape k="L_date" x={0} y={0} size={34} /></SVG>
      <PlateBoston x={BOS.x} y={BOS.y} t0={M.whip_bos} t1={M.back_strip} roll={M.jet_roll} lift={M.jet_lift} />
      {[["K_aa11", -120, 0, -6], ["K_ua175", 300, 120, 4], ["K_aa77", -60, 270, 3], ["K_ua93", 360, 380, -5]].map(([k, dx, dy, r], i) =>
        <Ticket key={k as string} k={k as string} x={TK.x + (dx as number)} y={TK.y + (dy as number) - 150} rot={r as number} t0={M.desk + 0.55 + i * 0.35} />)}
      <TowerSketch />
      <Marks />
      <AfgMap />
      {s > M.ksm - 0.2 ? <Print src="01_mohammed.jpg" x={KSMP.x} y={KSMP.y} rot={-4} t0={M.ksm} k="L_ksm" /> : null}
      {s > M.obl - 0.2 ? <Print src="02_binladen.jpg" x={OBLP.x} y={OBLP.y} rot={3} t0={M.obl} k="L_obl" /> : null}
      <Plan />
      <PlateHamburg x={HAM.x} y={HAM.y} t0={M.whip_ham} t1={M.atta} />
      {s > M.atta - 0.2 ? <Print src="03_atta.jpg" x={PR[0].x} y={PR[0].y} rot={-3} t0={M.atta} k="L_atta" w={400} /> : null}
      {s > M.shehhi - 0.2 ? <Print src="04_alshehhi.jpg" x={PR[1].x} y={PR[1].y} rot={2} t0={M.shehhi} k="L_shehhi" w={400} /> : null}
      {s > M.jarrah - 0.2 ? <Print src="05_jarrah.jpg" x={PR[2].x} y={PR[2].y} rot={-2} t0={M.jarrah} k="L_jarrah" w={400} /> : null}
      <AtlChart />
      <PlateFlorida x={FLA.x} y={FLA.y} t0={M.fla} t1={M.ne} />
      <SVG x={FLA.x + PW / 2 - 120} y={FLA.y - PH / 2 + 90}><SvgTape x={0} y={0} text={E.L_cost.text} t={E.L_cost.t} cps={E.L_cost.cps} size={34} red anchor="end" /></SVG>
      <NeChart />
      <Attendants />
      <NorthTower />
      <Blinds x0={-4200} y0={-1800} w={12600} h={9800} op={0.14} />
    </Cam3D>
    <ForeLayer cam={CAM} items={FORE} />
    <DepthOfField amt={Math.max(0, c.tilt - 4) / 4.5} />
    <DustBeam />
    <LightGrade v={0.7} />
    <ThemeGrade theme={TH} />
    <BurnFlash t={M.ne} dur={0.45} />
    <FilmLayer vignette={0.35} />
    <Fade a={0} b={0.35} from={1} to={0} />
  </AbsoluteFill>;
};
