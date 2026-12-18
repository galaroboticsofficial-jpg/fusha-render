// OCTOBER 7 - PART 1 (narration 0-102.5 s): three dossier map inserts + transparent text overlay. Approved on-screen text only.
import React from "react";
import { AbsoluteFill, Img, staticFile, interpolate, random, Easing } from "remotion";
import { T } from "../../styles/dossier/tokens";
import { PenPath, useSec, wobblyEllipse, FilmLayer } from "../../styles/dossier/kit";
import { Cam3D, CK, DustBeam, geoDense, LampPools, LightGrade, P2, ProDesk, PulsePro, RoutePro, SvgTape, Blinds, EZ, dOf, fixWinding } from "../../styles/dossier/pro";
import { THEMES, ThemeGrade, SketchChart, fitProj } from "../../styles/dossier/variety";
import { meProj, ME_W, ME_H } from "./Plate";
import GEO from "./geo.json";
const TH = THEMES.desertKhaki; const RED = "#b8262b"; const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const S720: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}>{children}</div>;
// ---------- Gaza close-up plate (static, rendered once)
export const GZ_W = 2400, GZ_H = 1800; export const GZ_BOX: [number, number, number, number] = [34.02, 31.13, 34.84, 31.66];
export const gzProj = fitProj(GZ_BOX, GZ_W, GZ_H);
const FEATS = ((GEO as any).countries as any[]).map((f) => ({ ...f, geometry: fixWinding(f.geometry) }));
const COAST: P2[] = [[33.80, 31.105], [34.00, 31.19], [34.218, 31.323], [34.300, 31.400], [34.380, 31.480], [34.440, 31.545], [34.490, 31.596], [34.56, 31.68], [34.66, 31.80]];
export const Oct7GazaPlate: React.FC = () => { const c = COAST.map((ll) => gzProj(ll) as P2); const sea = dOf([...c, [-200, -200] as P2, [-200, GZ_H + 200] as P2]) + " Z";
  return <AbsoluteFill style={{ background: "#e4dcc6", width: GZ_W, height: GZ_H }}>
  <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "1400px", mixBlendMode: "multiply" }} />
  <svg width={GZ_W} height={GZ_H} style={{ position: "absolute", inset: 0 }}>
    <defs><pattern id="gzh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><line x1="0" y1="0" x2="14" y2="0" stroke="#2b2118" strokeWidth="1.1" opacity="0.28" /></pattern></defs>
    <path d={sea} fill="rgba(92,112,118,0.20)" /><path d={sea} fill="url(#gzh)" />
    <path d={dOf(c)} fill="none" stroke="#2b2118" strokeWidth={5} strokeLinejoin="round" /><path d={dOf(c)} fill="none" stroke="#2b2118" strokeWidth={1.6} opacity={0.5} transform="translate(-7,-6)" />
  </svg>
  <div style={{ position: "absolute", inset: 0, border: "4px solid #1d1914", margin: 22 }} /><div style={{ position: "absolute", inset: 0, border: "1.5px solid #1d1914", margin: 34 }} />
</AbsoluteFill>; };
const Desk: React.FC<{ keys: CK[]; pools: { x: number; y: number; r: number }[]; children: React.ReactNode }> = ({ keys, pools, children }) => <AbsoluteFill style={{ background: "#0c0a08" }}>
  <Cam3D keys={keys} hand={0.7} maxBlur={5}>
    <ProDesk x0={-4500} y0={-3600} w={9000} h={7200} /><LampPools pools={pools} />
    {children}
    <Blinds x0={-4500} y0={-3600} w={9000} h={7200} op={0.12} />
  </Cam3D>
  <DustBeam op={0.6} /><LightGrade v={0.74} /><ThemeGrade theme={TH} /><FilmLayer vignette={0.4} />
</AbsoluteFill>;
// ---------- MAP A: Gaza envelope towns (7.25 s). local 0 = narration 18.75
const G0 = 0; const G = (ll: P2): P2 => { const p = gzProj(ll) as P2; return [p[0] - GZ_W / 2, p[1] - GZ_H / 2]; };
const STRIP: P2[] = [[34.490, 31.596], [34.556, 31.553], [34.565, 31.536], [34.513, 31.498], [34.478, 31.470], [34.452, 31.430], [34.400, 31.375], [34.372, 31.320], [34.330, 31.265], [34.267, 31.220], [34.218, 31.323], [34.300, 31.400], [34.380, 31.480], [34.440, 31.545], [34.490, 31.596]];
const TOWNS: { ll: P2; t: number }[] = [{ ll: [34.470, 31.398], t: 0.9 }, { ll: [34.491, 31.424], t: 3.35 }, { ll: [34.533, 31.484], t: 4.2 }, { ll: [34.402, 31.310], t: 5.7 }];
export const KIB_DUR = 7.25; const kc = G([34.44, 31.40]);
const KCAM: CK[] = [{ t: 0, x: kc[0] - 40, y: kc[1] + 20, z: 0.8, tilt: 14, roll: -1.2 }, { t: 3.2, x: kc[0] + 40, y: kc[1] - 10, z: 0.9, tilt: 12, roll: -0.5, e: "soft" }, { t: KIB_DUR, x: kc[0] + 70, y: kc[1] + 5, z: 0.98, tilt: 11, roll: 0.4, e: "soft" }];
export const Oct7MapKib: React.FC = () => <Desk keys={KCAM} pools={[{ x: kc[0], y: kc[1], r: 1300 }]}>
  <div style={{ position: "absolute", left: -GZ_W / 2, top: -GZ_H / 2, width: GZ_W, height: GZ_H, transform: "rotate(0.6deg)", boxShadow: "26px 40px 70px rgba(0,0,0,0.6), 2px 3px 6px rgba(0,0,0,0.5)" }}>
    <Img src={staticFile("october-7/gz_plate.jpg")} style={{ position: "absolute", inset: 0, width: GZ_W, height: GZ_H }} />
    <svg width={GZ_W} height={GZ_H} viewBox={`${-GZ_W / 2} ${-GZ_H / 2} ${GZ_W} ${GZ_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={dOf(STRIP.map(G)) + " Z"} fill="rgba(184,38,43,0.10)" />
      <PenPath d={dOf(STRIP.map(G)) + " Z"} t={0.1} dur={1.1} width={8} color={RED} />
      {TOWNS.map((c, i) => { const p = G(c.ll); return <PulsePro key={i} x={p[0]} y={p[1]} t={c.t} r={i === 0 ? 12 : 17} color={i === 0 ? "#1d1914" : RED} />; })}
    </svg>
  </div>
</Desk>;
// ---------- MAP B: the north (2.8 s). local 0 = narration 61.2
const W = (ll: P2): P2 => { const p = meProj(ll) as P2; return [p[0] - ME_W / 2, p[1] - ME_H / 2]; };
const GAZA: P2 = [34.40, 31.42], SLEB: P2 = [35.45, 33.22], BEI: P2 = [35.50, 33.89], IRQ1: P2 = [42.44, 33.79], IRQ2: P2 = [44.0, 36.2], SYR: P2 = [38.6, 33.5], YEM: P2 = [44.20, 15.35], EIL: P2 = [34.95, 29.55];
const Plate: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: -ME_W / 2, top: -ME_H / 2, width: ME_W, height: ME_H, transform: "rotate(-0.8deg)", boxShadow: "26px 40px 70px rgba(0,0,0,0.6), 2px 3px 6px rgba(0,0,0,0.5)" }}>
  <Img src={staticFile("october-7/me_plate.jpg")} style={{ position: "absolute", inset: 0, width: ME_W, height: ME_H }} />
  <svg width={ME_W} height={ME_H} viewBox={`${-ME_W / 2} ${-ME_H / 2} ${ME_W} ${ME_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg></div>;
export const NORTH_DUR = 2.8; const g = W(GAZA), sl = W(SLEB), be = W(BEI);
const NCAM: CK[] = [{ t: 0, x: g[0] + 10, y: g[1] - 20, z: 3.0, tilt: 15, roll: -1.2 }, { t: 1.3, x: sl[0] - 6, y: sl[1] + 2, z: 3.3, tilt: 13, roll: -0.4, e: "io" }, { t: NORTH_DUR, x: sl[0] - 2, y: sl[1] - 2, z: 3.45, tilt: 12, roll: 0, e: "soft" }];
export const Oct7MapNorth: React.FC = () => <Desk keys={NCAM} pools={[{ x: sl[0], y: sl[1], r: 700 }]}><Plate>
  <PulsePro x={g[0]} y={g[1]} t={-2} r={3.2} color={RED} />
  <PenPath d={wobblyEllipse(sl[0], sl[1] - 1, 17, 11, 5)} t={0.75} dur={0.5} width={2.2} color={RED} />
  <PulsePro x={sl[0]} y={sl[1]} t={0.65} r={3.2} color={RED} />
  <circle cx={be[0]} cy={be[1]} r={2.4} fill="#1d1914" />
  <SvgTape x={be[0] + 7} y={be[1] + 3} text="BEIRUT" t={1.2} size={9} cps={22} />
</Plate></Desk>;
// ---------- MAP C: the fire spreads - Iraq, then Yemen (8.5 s). local 0 = narration 69.4
export const SPREAD_DUR = 8.5; const i1 = W(IRQ1), i2 = W(IRQ2), sy = W(SYR), ye = W(YEM), mid = W([40.0, 31.0]), red = W([40.5, 23.0]);
const SCAM: CK[] = [{ t: 0, x: sl[0] + 20, y: sl[1] + 30, z: 3.6, tilt: 13, roll: -0.6 }, { t: 2.6, x: mid[0], y: mid[1], z: 1.5, tilt: 10, roll: 0.3, e: "io" }, { t: 5.4, x: mid[0] + 20, y: mid[1] + 20, z: 1.42, tilt: 10, roll: 0.5, e: "soft" }, { t: 7.0, x: red[0], y: red[1], z: 0.98, tilt: 8, roll: 0.9, e: "io" }, { t: SPREAD_DUR, x: red[0] - 10, y: red[1] + 14, z: 0.94, tilt: 8, roll: 1.0, e: "soft" }];
const YR = geoDense([YEM, [42.0, 19.0], [38.6, 24.6], EIL], 0.02).map(W);
export const Oct7MapSpread: React.FC = () => { const { s } = useSec(); const u = interpolate(s, [6.55, 8.2], [0, 1], { ...CL, easing: EZ.io });
  return <Desk keys={SCAM} pools={[{ x: mid[0], y: mid[1], r: 1700 }]}><Plate>
    <PulsePro x={g[0]} y={g[1]} t={-2} r={5} color={RED} /><PulsePro x={sl[0]} y={sl[1]} t={-2} r={5} color={RED} />
    <PulsePro x={sy[0]} y={sy[1]} t={2.75} r={7} color={RED} /><PulsePro x={i1[0]} y={i1[1]} t={2.95} r={8} color={RED} /><PulsePro x={i2[0]} y={i2[1]} t={3.25} r={8} color={RED} />
    <PulsePro x={ye[0]} y={ye[1]} t={5.9} r={13} color={RED} />
    {u > 0 ? <RoutePro pts={YR} u={u} color={RED} width={9} /> : null}
  </Plate></Desk>; };
export const Oct7MapKib720: React.FC = () => <S720><Oct7MapKib /></S720>;
export const Oct7MapNorth720: React.FC = () => <S720><Oct7MapNorth /></S720>;
export const Oct7MapSpread720: React.FC = () => <S720><Oct7MapSpread /></S720>;
// ---------- transparent overlay. comp time = narration time
const Tape: React.FC<{ text: string; t: number; out: number; x: number; y: number; size?: number; cps?: number; red?: boolean }> = ({ text, t, out, x, y, size = 32, cps = 30, red }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const n = Math.min(text.length, Math.floor((s - t) * cps)); const op = interpolate(s, [out - 0.2, out], [1, 0], CL);
  return <div style={{ position: "absolute", left: x, top: y, opacity: op, background: red ? "#b8262b" : "rgba(14,12,10,0.92)", color: "#efe6d2", fontFamily: T.font.mono, fontSize: size, letterSpacing: "0.08em", padding: `${size * 0.32}px ${size * 0.6}px ${size * 0.22}px`, whiteSpace: "pre", boxShadow: "0 3px 10px rgba(0,0,0,0.45)" }}>
    {text.slice(0, n)}<span style={{ opacity: n < text.length ? 1 : 0 }}>_</span></div>; };
const Stamp: React.FC<{ text: string; t: number; out: number; top?: number }> = ({ text, t, out, top = 196 }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const u = interpolate(s, [t, t + 0.32], [0, 1], { ...CL, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const ls = interpolate(u, [0, 1], [0.95, 0.16]); const sc = interpolate(u, [0, 1], [1.32, 1]); const k = Math.max(0, 1 - (s - t - 0.26) / 0.28) * (s > t + 0.26 ? 1 : 0);
  const sx = (random(`sx${Math.floor(s * 30)}`) - 0.5) * 16 * k, sy2 = (random(`sy${Math.floor(s * 30)}`) - 0.5) * 12 * k; const op = Math.min(1, u * 2.5) * interpolate(s, [out - 0.18, out], [1, 0], CL);
  const line = interpolate(s, [t + 0.3, t + 0.62], [0, 1], { ...CL, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: op, transform: `translate(${sx}px,${sy2}px) scale(${sc})`, textShadow: "0 1px 2px rgba(255,255,255,0.25)" }}>
    <div style={{ fontFamily: T.font.mono, fontSize: 70, color: "#1d1914", letterSpacing: `${ls}em`, marginRight: `-${ls}em`, whiteSpace: "nowrap" }}>{text}</div>
    <div style={{ height: 5, width: 760 * line, background: "#b8262b", marginTop: 6, boxShadow: "0 2px 8px rgba(0,0,0,0.6)" }} /></div>; };
export const P1_OV_DUR = 103;
export const Oct7P1Ov720: React.FC = () => <S720><AbsoluteFill>
  <Tape text="1,200 KILLED" t={33.7} out={36.5} x={96} y={890} red />
  <Tape text="251 HOSTAGES" t={38.3} out={42.3} x={96} y={890} />
  <Stamp text="OCTOBER 8, 2023" t={53.55} out={56.35} top={120} />
  <Tape text="105 HOSTAGES FREED" t={89.7} out={92.6} x={96} y={890} />
</AbsoluteFill></S720>;
