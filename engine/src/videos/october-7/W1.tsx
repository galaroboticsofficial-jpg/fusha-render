// WORLD WAR 3 film - PART 1 (narration 0-113.7 s): dossier maps + transparent text overlay. Approved on-screen text only.
import React from "react";
import { AbsoluteFill, Img, staticFile, interpolate, random, Easing } from "remotion";
import { T } from "../../styles/dossier/tokens";
import { PenPath, useSec, wobblyEllipse, FilmLayer } from "../../styles/dossier/kit";
import { Cam3D, CK, DustBeam, geoDense, LampPools, LightGrade, P2, ProDesk, PulsePro, RoutePro, SvgTape, Blinds, EZ } from "../../styles/dossier/pro";
import { THEMES, ThemeGrade } from "../../styles/dossier/variety";
import { meProj, ME_W, ME_H } from "./Plate";
const TH = THEMES.desertKhaki; const RED = "#b8262b"; const INK = "#1d1914"; const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const S720: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}>{children}</div>;
const W = (ll: P2): P2 => { const p = meProj(ll) as P2; return [p[0] - ME_W / 2, p[1] - ME_H / 2]; };
const Desk: React.FC<{ keys: CK[]; pools: { x: number; y: number; r: number }[]; children: React.ReactNode }> = ({ keys, pools, children }) => <AbsoluteFill style={{ background: "#0c0a08" }}>
  <Cam3D keys={keys} hand={0.7} maxBlur={5}>
    <ProDesk x0={-4500} y0={-3600} w={9000} h={7200} /><LampPools pools={pools} />
    <div style={{ position: "absolute", left: -ME_W / 2, top: -ME_H / 2, width: ME_W, height: ME_H, transform: "rotate(-0.8deg)", boxShadow: "26px 40px 70px rgba(0,0,0,0.6), 2px 3px 6px rgba(0,0,0,0.5)" }}>
      <Img src={staticFile("october-7/me_plate.jpg")} style={{ position: "absolute", inset: 0, width: ME_W, height: ME_H }} />
      <svg width={ME_W} height={ME_H} viewBox={`${-ME_W / 2} ${-ME_H / 2} ${ME_W} ${ME_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></div>
    <Blinds x0={-4500} y0={-3600} w={9000} h={7200} op={0.12} />
  </Cam3D>
  <DustBeam op={0.6} /><LightGrade v={0.74} /><ThemeGrade theme={TH} /><FilmLayer vignette={0.4} />
</AbsoluteFill>;
const Route: React.FC<{ pts: P2[]; t: number; dur: number; width?: number }> = ({ pts, t, dur, width = 8 }) => { const { s } = useSec(); const u = interpolate(s, [t, t + dur], [0, 1], { ...CL, easing: EZ.io }); return u > 0 ? <RoutePro pts={pts} u={u} color={RED} width={width} /> : null; };
const Dot: React.FC<{ p: P2; r?: number }> = ({ p, r = 3 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={INK} />;
const GAZA: P2 = [34.40, 31.42], SLEB: P2 = [35.45, 33.22], IRQ1: P2 = [42.44, 33.79], IRQ2: P2 = [44.0, 36.2], YEM: P2 = [44.20, 15.35], TEH: P2 = [51.39, 35.69], ISR: P2 = [34.85, 31.9], DAM: P2 = [36.29, 33.51];
const g = W(GAZA), sl = W(SLEB), i1 = W(IRQ1), i2 = W(IRQ2), ye = W(YEM), te = W(TEH), is = W(ISR), da = W(DAM);
const D = (a: P2[]) => geoDense(a, 0.02).map(W);
// ---------- MAP 1 (18.9 s): the fronts -> one country. local 0 = narration 8.6
export const M1_DUR = 18.9; const c1 = W([39.5, 32.5]), c2 = W([42.5, 27.0]), c3 = W([35.6, 31.8]), c4 = W([49.5, 34.2]), c5 = W([43.5, 33.6]);
const CAM1: CK[] = [{ t: 0, x: c1[0], y: c1[1], z: 1.9, tilt: 13, roll: -0.8 }, { t: 1.9, x: c1[0] + 10, y: c1[1] + 4, z: 1.8, tilt: 12, roll: -0.5, e: "soft" }, { t: 3.6, x: c2[0], y: c2[1], z: 0.92, tilt: 9, roll: 0.4, e: "io" }, { t: 7.9, x: c2[0] + 14, y: c2[1] - 10, z: 0.96, tilt: 9, roll: 0.6, e: "soft" },
  { t: 9.9, x: c3[0], y: c3[1], z: 2.5, tilt: 13, roll: -0.6, e: "io" }, { t: 10.9, x: c3[0] + 8, y: c3[1], z: 2.5, tilt: 13, roll: -0.5, e: "soft" }, { t: 13.2, x: c4[0], y: c4[1], z: 1.7, tilt: 11, roll: 0.4, e: "io" }, { t: 14.9, x: c4[0] + 6, y: c4[1] - 3, z: 1.78, tilt: 11, roll: 0.5, e: "soft" }, { t: 16.6, x: c5[0], y: c5[1], z: 1.12, tilt: 9, roll: 0.2, e: "io" }, { t: M1_DUR, x: c5[0] + 8, y: c5[1] + 4, z: 1.16, tilt: 9, roll: 0.3, e: "soft" }];
export const WMap1: React.FC = () => <Desk keys={CAM1} pools={[{ x: c5[0], y: c5[1], r: 1900 }]}>
  <PulsePro x={g[0]} y={g[1]} t={-2} r={5} color={RED} /><PulsePro x={sl[0]} y={sl[1]} t={-2} r={5} color={RED} />
  <PulsePro x={i1[0]} y={i1[1]} t={0.1} r={7} color={RED} /><PulsePro x={i2[0]} y={i2[1]} t={0.45} r={7} color={RED} />
  <PulsePro x={ye[0]} y={ye[1]} t={2.4} r={12} color={RED} />
  <Route pts={D([GAZA, [40.5, 33.2], [46.5, 34.9], TEH])} t={5.3} dur={1.7} /><Route pts={D([SLEB, [41.0, 35.6], [47.0, 36.4], TEH])} t={5.45} dur={1.6} />
  <Route pts={D([IRQ1, [47.0, 34.6], TEH])} t={5.6} dur={1.3} /><Route pts={D([YEM, [47.5, 22.0], [50.5, 30.0], TEH])} t={5.3} dur={1.9} />
  <PulsePro x={te[0]} y={te[1]} t={7.0} r={11} color={RED} />
  <PenPath d={wobblyEllipse(te[0], te[1], 52, 36, 9)} t={12.9} dur={0.6} width={4.5} color={RED} />
  <SvgTape x={te[0] + 30} y={te[1] - 34} text="TEHRAN" t={13.05} size={20} cps={22} />
  <PulsePro x={is[0]} y={is[1]} t={15.3} r={9} color={INK} />
</Desk>;
// ---------- MAP 2 (5.9 s): Damascus, then Iran fires at Israel. local 0 = narration 30.7
export const M2_DUR = 5.9; const d2 = W([41.5, 33.4]);
const CAM2: CK[] = [{ t: 0, x: da[0] - 10, y: da[1] + 6, z: 3.1, tilt: 14, roll: -1 }, { t: 3.0, x: da[0] - 4, y: da[1] + 2, z: 3.3, tilt: 13, roll: -0.6, e: "soft" }, { t: 4.3, x: d2[0], y: d2[1], z: 1.22, tilt: 9, roll: 0.4, e: "io" }, { t: M2_DUR, x: d2[0] + 8, y: d2[1] + 3, z: 1.26, tilt: 9, roll: 0.5, e: "soft" }];
export const WMap2: React.FC = () => <Desk keys={CAM2} pools={[{ x: da[0], y: da[1], r: 900 }, { x: d2[0], y: d2[1], r: 1700 }]}>
  <PulsePro x={da[0]} y={da[1]} t={0.25} r={4} color={RED} /><PenPath d={wobblyEllipse(da[0], da[1], 15, 11, 5)} t={0.35} dur={0.5} width={2.2} color={RED} />
  <PulsePro x={te[0]} y={te[1]} t={-2} r={8} color={INK} />
  {[[46.3, 38.1], [47.1, 34.3], [51.7, 32.6], [48.7, 31.3]].map((o, i) => <Route key={i} pts={D([o as P2, [(o[0] + 35) / 2, o[1] + 0.6 - i * 0.5], ISR])} t={3.5 + i * 0.18} dur={1.5} width={6} />)}
  <PulsePro x={is[0]} y={is[1]} t={5.0} r={9} color={RED} />
</Desk>;
// ---------- MAP 3 (two takes of one Iran map). A: 3.4 s, local 0 = narration 81.5.  B: 6.4 s, local 0 = narration 91.2
const NAT: P2 = [51.73, 33.72], FOR: P2 = [50.99, 34.88], ISF: P2 = [51.67, 32.65], BAN: P2 = [56.27, 27.19], KHA: P2 = [50.32, 29.25];
const Site: React.FC<{ ll: P2; text: string; t: number; side?: "start" | "end" }> = ({ ll, text, t, side = "start" }) => { const p = W(ll); return <g><PulsePro x={p[0]} y={p[1]} t={t} r={6} color={RED} /><SvgTape x={p[0] + (side === "start" ? 14 : -14)} y={p[1] + 5} text={text} t={t + 0.05} size={22} cps={30} anchor={side} /></g>; };
export const M3A_DUR = 3.4, M3B_DUR = 6.4; const n3 = W([52.6, 33.6]), b3 = W([53.6, 28.6]);
const CAM3A: CK[] = [{ t: 0, x: n3[0] - 20, y: n3[1] + 10, z: 1.45, tilt: 12, roll: -0.6 }, { t: M3A_DUR, x: n3[0] + 6, y: n3[1], z: 1.62, tilt: 11, roll: 0, e: "soft" }];
const CAM3B: CK[] = [{ t: 0, x: n3[0] + 6, y: n3[1] + 40, z: 1.62, tilt: 11, roll: 0 }, { t: 1.6, x: b3[0] + 40, y: b3[1] - 10, z: 1.75, tilt: 11, roll: 0.5, e: "io" }, { t: 3.4, x: b3[0] + 30, y: b3[1] - 6, z: 1.8, tilt: 11, roll: 0.5, e: "soft" }, { t: 4.9, x: b3[0] - 60, y: b3[1] + 6, z: 1.85, tilt: 11, roll: -0.2, e: "io" }, { t: M3B_DUR, x: b3[0] - 66, y: b3[1] + 8, z: 1.9, tilt: 11, roll: -0.3, e: "soft" }];
export const WMap3A: React.FC = () => <Desk keys={CAM3A} pools={[{ x: n3[0], y: n3[1], r: 1100 }]}><Dot p={te} r={2.5} /><Site ll={NAT} text="NATANZ" t={0.0} /><Site ll={FOR} text="FORDOW" t={1.05} side="end" /><Site ll={ISF} text="ISFAHAN" t={2.0} /></Desk>;
export const WMap3B: React.FC = () => <Desk keys={CAM3B} pools={[{ x: b3[0], y: b3[1], r: 1300 }]}><Dot p={te} r={2.5} /><Site ll={NAT} text="NATANZ" t={-5} /><Site ll={FOR} text="FORDOW" t={-5} side="end" /><Site ll={ISF} text="ISFAHAN" t={-5} /><Site ll={BAN} text="BANDAR ABBAS" t={0.15} side="end" /><Site ll={KHA} text="KHARG ISLAND" t={3.75} side="end" /></Desk>;
export const WMap1_720: React.FC = () => <S720><WMap1 /></S720>; export const WMap2_720: React.FC = () => <S720><WMap2 /></S720>;
export const WMap3A_720: React.FC = () => <S720><WMap3A /></S720>; export const WMap3B_720: React.FC = () => <S720><WMap3B /></S720>;
// ---------- transparent overlay. comp time = narration time
const Tape: React.FC<{ text: string; t: number; out: number; x: number; y: number; size?: number; cps?: number; red?: boolean }> = ({ text, t, out, x, y, size = 32, cps = 30, red }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const n = Math.min(text.length, Math.floor((s - t) * cps)); const op = interpolate(s, [out - 0.2, out], [1, 0], CL);
  return <div style={{ position: "absolute", left: x, top: y, opacity: op, background: red ? "#b8262b" : "rgba(14,12,10,0.92)", color: "#efe6d2", fontFamily: T.font.mono, fontSize: size, letterSpacing: "0.08em", padding: `${size * 0.32}px ${size * 0.6}px ${size * 0.22}px`, whiteSpace: "pre", boxShadow: "0 3px 10px rgba(0,0,0,0.45)" }}>
    {text.slice(0, n)}<span style={{ opacity: n < text.length ? 1 : 0 }}>_</span></div>; };
const Stamp: React.FC<{ text: string; t: number; out: number; top?: number; dark?: boolean }> = ({ text, t, out, top = 196, dark }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const u = interpolate(s, [t, t + 0.32], [0, 1], { ...CL, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const ls = interpolate(u, [0, 1], [0.95, 0.16]); const sc = interpolate(u, [0, 1], [1.32, 1]); const k = Math.max(0, 1 - (s - t - 0.26) / 0.28) * (s > t + 0.26 ? 1 : 0);
  const sx = (random(`sx${Math.floor(s * 30)}`) - 0.5) * 16 * k, sy2 = (random(`sy${Math.floor(s * 30)}`) - 0.5) * 12 * k; const op = Math.min(1, u * 2.5) * interpolate(s, [out - 0.18, out], [1, 0], CL);
  const line = interpolate(s, [t + 0.3, t + 0.62], [0, 1], { ...CL, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: op, transform: `translate(${sx}px,${sy2}px) scale(${sc})`, textShadow: dark ? "0 1px 2px rgba(255,255,255,0.25)" : "0 4px 22px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)" }}>
    <div style={{ fontFamily: T.font.mono, fontSize: 70, color: dark ? "#1d1914" : "#f1e9d6", letterSpacing: `${ls}em`, marginRight: `-${ls}em`, whiteSpace: "nowrap" }}>{text}</div>
    <div style={{ height: 5, width: 760 * line, background: "#b8262b", marginTop: 6, boxShadow: "0 2px 8px rgba(0,0,0,0.6)" }} /></div>; };
export const W1_OV_DUR = 115;
export const W1Ov720: React.FC = () => <S720><AbsoluteFill>
  <Stamp text="APRIL 2024" t={27.55} out={30.5} top={430} />
  <Stamp text="JUNE 2025" t={41.0} out={44.2} />
  <Stamp text="FEBRUARY 28, 2026" t={65.25} out={69.6} top={110} dark />
  <Tape text="8,000 TARGETS · 130 VESSELS" t={103.0} out={109.6} x={96} y={890} />
</AbsoluteFill></S720>;

// ====================== PART 1 v2 (fewer maps, weapon cards, casualty cards)
// MAP 1 short (4.2 s): the fronts converge on one country. local 0 = narration 19.2
export const M1S_DUR = 4.2; const s1 = W([43.0, 29.5]), s2 = W([49.6, 34.3]);
const CAM1S: CK[] = [{ t: 0, x: s1[0], y: s1[1], z: 0.98, tilt: 10, roll: -0.4 }, { t: 1.7, x: s1[0] + 20, y: s1[1] - 14, z: 1.04, tilt: 10, roll: 0, e: "soft" }, { t: 2.9, x: s2[0], y: s2[1], z: 1.75, tilt: 11, roll: 0.5, e: "io" }, { t: M1S_DUR, x: s2[0] + 5, y: s2[1] - 2, z: 1.82, tilt: 11, roll: 0.6, e: "soft" }];
export const WMap1s: React.FC = () => <Desk keys={CAM1S} pools={[{ x: c5[0], y: c5[1], r: 1900 }]}>
  <PulsePro x={g[0]} y={g[1]} t={-2} r={7} color={RED} /><PulsePro x={sl[0]} y={sl[1]} t={-2} r={7} color={RED} /><PulsePro x={i1[0]} y={i1[1]} t={-2} r={8} color={RED} /><PulsePro x={i2[0]} y={i2[1]} t={-2} r={8} color={RED} /><PulsePro x={ye[0]} y={ye[1]} t={-2} r={12} color={RED} />
  <Route pts={D([GAZA, [40.5, 33.2], [46.5, 34.9], TEH])} t={0.2} dur={1.5} /><Route pts={D([SLEB, [41.0, 35.6], [47.0, 36.4], TEH])} t={0.3} dur={1.4} />
  <Route pts={D([IRQ1, [47.0, 34.6], TEH])} t={0.45} dur={1.1} /><Route pts={D([YEM, [47.5, 22.0], [50.5, 30.0], TEH])} t={0.2} dur={1.7} />
  <PulsePro x={te[0]} y={te[1]} t={1.8} r={11} color={RED} />
  <PenPath d={wobblyEllipse(te[0], te[1], 52, 36, 9)} t={2.3} dur={0.55} width={4.5} color={RED} />
  <SvgTape x={te[0] + 30} y={te[1] - 34} text="TEHRAN" t={2.45} size={20} cps={22} />
</Desk>;
export const WMap1s_720: React.FC = () => <S720><WMap1s /></S720>;
const KIA: [string, string][] = [["ALI KHAMENEI", "SUPREME LEADER"], ["ALI SHAMKHANI", "DEFENCE COUNCIL SECRETARY"], ["MOHAMMAD PAKPOUR", "IRGC COMMANDER-IN-CHIEF"], ["ABDOLRAHIM MOUSAVI", "CHIEF OF THE GENERAL STAFF"], ["AZIZ NASIRZADEH", "MINISTER OF DEFENCE"]];
const KCard: React.FC<{ i: number; t: number; out: number }> = ({ i, t, out }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const u = interpolate(s, [t, t + 0.22], [0, 1], { ...CL, easing: Easing.bezier(0.16, 1, 0.3, 1) }); const op = Math.min(1, u * 3) * interpolate(s, [out - 0.2, out], [1, 0], CL);
  const st = interpolate(s, [t + 0.22, t + 0.34], [0, 1], { ...CL, easing: Easing.bezier(0.16, 1, 0.3, 1) }); const rot = [-2.2, 1.4, -1.0, 1.9, -1.5][i];
  return <div style={{ position: "absolute", left: 96 + i * 305, top: 150 + i * 152, width: 520, height: 142, opacity: op, transform: `rotate(${rot}deg) scale(${interpolate(u, [0, 1], [1.18, 1])})`, background: "#e4dcc6", boxShadow: "10px 16px 34px rgba(0,0,0,0.65), 1px 2px 4px rgba(0,0,0,0.5)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "700px", mixBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: "#b8262b" }} />
    <div style={{ position: "absolute", left: 30, top: 18, fontFamily: T.font.mono, fontSize: 31, color: "#1d1914", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{KIA[i][0]}</div>
    <div style={{ position: "absolute", left: 31, top: 62, fontFamily: T.font.mono, fontSize: 17, color: "#3a3128", letterSpacing: "0.10em", whiteSpace: "nowrap" }}>{KIA[i][1]}</div>
    <div style={{ position: "absolute", left: 30, top: 96, fontFamily: T.font.mono, fontSize: 16, color: "#b8262b", border: "2px solid #b8262b", padding: "5px 10px 2px", letterSpacing: "0.12em", opacity: st * 0.92, transform: `rotate(-1.5deg) scale(${interpolate(st, [0, 1], [1.5, 1])})`, transformOrigin: "left center", whiteSpace: "nowrap" }}>KILLED · FEBRUARY 28, 2026</div>
  </div>; };
export const W1Ov2_720: React.FC = () => <S720><AbsoluteFill>
  <Stamp text="APRIL 2024" t={27.55} out={30.5} top={430} />
  <Tape text="SHAHED-136 · RANGE 1,600 KM · $20,000 EACH" t={35.2} out={40.2} x={96} y={120} />
  <Stamp text="JUNE 2025" t={41.0} out={44.2} />
  <Tape text="B-2 SPIRIT · PAYLOAD 40,000 LB" t={47.7} out={50.3} x={96} y={890} />
  <Stamp text="FEBRUARY 28, 2026" t={65.25} out={68.15} top={110} dark />
  <Tape text="TOMAHAWK · RANGE 1,600 KM" t={68.6} out={70.85} x={96} y={890} />
  {KIA.map((_, i) => <KCard key={i} i={i} t={71.05 + i * 0.5} out={74.65} />)}
  <Tape text="GBU-57 · 30,000 LB · PENETRATES 200 FT" t={85.2} out={90.9} x={96} y={890} />
  <Tape text="BANDAR ABBAS" t={91.15} out={94.6} x={96} y={890} />
  <Tape text="KHARG ISLAND" t={94.8} out={101.5} x={96} y={890} />
  <Tape text="8,000 TARGETS · 130 VESSELS" t={103.0} out={109.6} x={96} y={890} />
</AbsoluteFill></S720>;

// ====================== PART 2 (narration 113.2-201.9): Gulf map (11.9 s, local 0 = 152.5), Ras Tanura map (4.6 s, local 0 = 168.3), overlay (local 0 = 113.2)
const UDE: P2 = [51.31, 25.12], BAH: P2 = [50.60, 26.20], KUW: P2 = [47.95, 29.30], UAE: P2 = [54.40, 24.40], KSA: P2 = [47.60, 24.10], JOR: P2 = [36.20, 31.80], RTN: P2 = [50.16, 26.64];
export const MG_DUR = 11.9, MR_DUR = 4.6; const gc = W([49.0, 27.6]), gu = W([51.6, 25.4]), gr = W([50.4, 26.7]);
const CAMG: CK[] = [{ t: 0, x: gc[0] + 30, y: gc[1] - 20, z: 1.05, tilt: 11, roll: -0.5 }, { t: 5.6, x: gc[0], y: gc[1], z: 1.12, tilt: 10, roll: 0.2, e: "soft" }, { t: 7.2, x: gu[0], y: gu[1], z: 2.5, tilt: 12, roll: 0.5, e: "io" }, { t: MG_DUR, x: gu[0] + 6, y: gu[1] - 3, z: 2.65, tilt: 12, roll: 0.7, e: "soft" }];
const SRC: P2[] = [[52.6, 29.6], [51.4, 30.6], [49.6, 32.4], [55.6, 28.4], [50.6, 31.6], [47.2, 34.4]];
export const WMapG: React.FC = () => <Desk keys={CAMG} pools={[{ x: gc[0], y: gc[1], r: 1800 }]}>
  <Dot p={te} r={2.5} />
  {[UDE, BAH, KUW, UAE, KSA, JOR].map((d, i) => { const o = SRC[i]; const p = W(d); return <g key={i}><Route pts={D([o, [(o[0] + d[0]) / 2 + 0.8, (o[1] + d[1]) / 2 + 0.5], d])} t={1.2 + i * 0.72} dur={0.9} width={5} /><PulsePro x={p[0]} y={p[1]} t={2.05 + i * 0.72} r={6} color={RED} /></g>; })}
  <Site ll={UDE} text="AL UDEID" t={6.45} />
</Desk>;
const CAMR: CK[] = [{ t: 0, x: gr[0] - 14, y: gr[1] + 8, z: 2.5, tilt: 12, roll: -0.5 }, { t: MR_DUR, x: gr[0] + 4, y: gr[1], z: 2.7, tilt: 12, roll: 0.1, e: "soft" }];
export const WMapR: React.FC = () => <Desk keys={CAMR} pools={[{ x: gr[0], y: gr[1], r: 1000 }]}><Site ll={UDE} text="AL UDEID" t={-5} /><Site ll={RTN} text="RAS TANURA" t={0.1} side="end" /></Desk>;
export const WMapG_720: React.FC = () => <S720><WMapG /></S720>; export const WMapR_720: React.FC = () => <S720><WMapR /></S720>;
export const P2_OV_DUR = 88.7;
export const P2Ov_720: React.FC = () => <S720><AbsoluteFill>
  <Tape text="2,500 MISSILES" t={2.3} out={5.0} x={96} y={890} />
  <Tape text="FATTAH-1 · RANGE 1,400 KM · MACH 15 (IRAN'S CLAIM)" t={29.7} out={32.7} x={96} y={890} />
  <Tape text="BAHRAIN" t={51.25} out={54.9} x={96} y={890} />
  <Tape text="RAS LAFFAN" t={59.75} out={66.2} x={96} y={890} />
  <Tape text="DUBAI" t={66.5} out={72.0} x={96} y={890} />
  <Tape text="2,500 MISSILES AND DRONES · UAE" t={80.2} out={83.4} x={96} y={890} />
  <Tape text="TEL AVIV" t={83.7} out={88.4} x={96} y={890} />
</AbsoluteFill></S720>;

// ====================== PART 3 (narration 202.0-318.2): Iran's own channel map (9.7 s, local 0 = 250.0), overlay (local 0 = 202.0)
export const MH_DUR = 9.7; const hz = W([56.25, 26.45]), hw = W([55.6, 26.5]);
const CAMH: CK[] = [{ t: 0, x: hz[0] + 40, y: hz[1] + 30, z: 2.4, tilt: 12, roll: -0.6 }, { t: 2.2, x: hz[0], y: hz[1], z: 3.6, tilt: 13, roll: 0, e: "io" }, { t: MH_DUR, x: hw[0], y: hw[1] - 2, z: 3.9, tilt: 13, roll: 0.6, e: "soft" }];
export const WMapH: React.FC = () => <Desk keys={CAMH} pools={[{ x: hz[0], y: hz[1], r: 700 }]}>
  <Route pts={D([[57.7, 24.9], [56.95, 25.9], [56.6, 26.6], [56.15, 26.62], [55.3, 26.38], [54.3, 26.05]])} t={2.3} dur={4.2} width={3} />
  <SvgTape x={hz[0] + 16} y={hz[1] + 22} text="STRAIT OF HORMUZ" t={0.4} size={9} cps={30} />
</Desk>;
export const WMapH_720: React.FC = () => <S720><WMapH /></S720>;
export const P3_OV_DUR = 116.2;
export const P3Ov_720: React.FC = () => <S720><AbsoluteFill>
  <Tape text="STRAIT OF HORMUZ" t={2.9} out={8.2} x={96} y={890} />
  <Tape text="5,000–6,000 MINES" t={26.9} out={30.3} x={96} y={890} />
  <Tape text="2,000 SHIPS · 20,000 SAILORS" t={41.0} out={45.3} x={96} y={890} />
  <Tape text="$120 A BARREL" t={67.6} out={70.2} x={96} y={890} />
  <Tape text="400 MILLION BARRELS" t={71.3} out={77.5} x={96} y={120} />
  <Tape text="84% TO ASIA" t={82.7} out={85.7} x={96} y={890} />
</AbsoluteFill></S720>;
