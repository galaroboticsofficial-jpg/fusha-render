// OCTOBER 7 cold open - scene 4 (2.5D dossier map, 4.8 s): Gaza envelope circled in red -> two number cards -> red lines spread to Lebanon, Yemen, Iran.
// Local time 0 = global 10.20 s. Narration: "twelve hundred" lands at local 1.39 (card is on screen from 1.0); "never stopped spreading" runs local 3.3-5.7.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { PenPath, useSec, wobblyEllipse, FilmLayer } from "../../styles/dossier/kit";
import { Cam3D, CK, DustBeam, geoDense, LampPools, LightGrade, P2, PaperCard, ProDesk, PulsePro, RoutePro, SvgTape, Blinds, EZ, dOf } from "../../styles/dossier/pro";
import { THEMES, ThemeGrade } from "../../styles/dossier/variety";
import { interpolate } from "remotion";
import { meProj, ME_W, ME_H } from "./Plate";
const TH = THEMES.desertKhaki; const RED = "#b8262b";
const W = (ll: P2): P2 => { const p = meProj(ll) as P2; return [p[0] - ME_W / 2, p[1] - ME_H / 2]; };
const GAZA: P2 = [34.40, 31.42], LEB: P2 = [35.55, 33.55], YEM: P2 = [44.20, 15.35], IRN: P2 = [51.40, 35.70];
const g = W(GAZA);
const ROUTES: { pts: P2[]; t: number; dur: number }[] = [
  { pts: geoDense([GAZA, [35.2, 32.6], LEB], 0.02).map(W), t: 2.75, dur: 0.6 },
  { pts: geoDense([GAZA, [38.5, 24.5], [42.2, 18.2], YEM], 0.02).map(W), t: 3.05, dur: 1.0 },
  { pts: geoDense([GAZA, [40.5, 33.6], [46.5, 35.2], IRN], 0.02).map(W), t: 3.45, dur: 1.1 },
];
export const MAP_DUR = 4.8;
const CAM: CK[] = [
  { t: 0, x: g[0] - 95, y: g[1] + 5, z: 3.5, tilt: 16, roll: -1.5 },
  { t: 2.55, x: g[0] - 80, y: g[1] + 2, z: 3.2, tilt: 14, roll: -1, e: "soft" },
  { t: 3.75, x: W([42.5, 26.5])[0], y: W([42.5, 26.5])[1], z: 0.74, tilt: 9, roll: 0.6, e: "io" },
  { t: MAP_DUR, x: W([43.0, 26.3])[0], y: W([43.0, 26.3])[1], z: 0.70, tilt: 8, roll: 0.8, e: "soft" },
];
const Card: React.FC<{ x: number; y: number; text: string; t: number; rot: number; red?: boolean }> = ({ x, y, text, t, rot, red }) =>
  <PaperCard x={x} y={y} w={150} h={46} rot={rot} t0={t} tape={false} from={[-10, -26, -5]}>
    <svg width={150} height={46} style={{ position: "absolute" }}><SvgTape x={13} y={30} text={text} t={t + 0.12} cps={30} size={13.5} red={red} /></svg>
  </PaperCard>;
export const Oct7Map: React.FC = () => {
  const { s } = useSec();
  return <AbsoluteFill style={{ background: "#0c0a08" }}>
    <Cam3D keys={CAM} hand={0.7} maxBlur={5}>
      <ProDesk x0={-4500} y0={-3600} w={9000} h={7200} />
      <LampPools pools={[{ x: g[0], y: g[1], r: 900 }, { x: 300, y: -100, r: 1900 }]} />
      <div style={{ position: "absolute", left: -ME_W / 2, top: -ME_H / 2, width: ME_W, height: ME_H, transform: "rotate(-0.8deg)", boxShadow: "26px 40px 70px rgba(0,0,0,0.6), 2px 3px 6px rgba(0,0,0,0.5)" }}>
        <Img src={staticFile("october-7/me_plate.jpg")} style={{ position: "absolute", inset: 0, width: ME_W, height: ME_H }} />
        <svg width={ME_W} height={ME_H} viewBox={`${-ME_W / 2} ${-ME_H / 2} ${ME_W} ${ME_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <PenPath d={wobblyEllipse(g[0] - 2, g[1] + 2, 30, 23, 7)} t={0.15} dur={0.55} width={3.2} color={RED} />
          <PulsePro x={g[0]} y={g[1]} t={0.05} r={4} color={RED} />
          {ROUTES.map((r, i) => { const u = interpolate(s, [r.t, r.t + r.dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EZ.io });
            const end = r.pts[r.pts.length - 1];
            return <g key={i}>{u > 0 ? <RoutePro pts={r.pts} u={u} color={RED} width={11} /> : null}{u >= 1 ? <PulsePro x={end[0]} y={end[1]} t={r.t + r.dur} r={20} color={RED} /> : null}</g>; })}
        </svg>
        <div style={{ position: "absolute", left: ME_W / 2, top: ME_H / 2 }}>
          <Card x={g[0] - 148} y={g[1] - 24} text="1,200 KILLED" t={1.0} rot={-3} red />
          <Card x={g[0] - 136} y={g[1] + 36} text="251 HOSTAGES" t={1.75} rot={2} />
        </div>
      </div>
      <Blinds x0={-4500} y0={-3600} w={9000} h={7200} op={0.12} />
    </Cam3D>
    <DustBeam op={0.6} />
    <LightGrade v={0.74} />
    <ThemeGrade theme={TH} />
    <FilmLayer vignette={0.4} />
  </AbsoluteFill>;
};
export const Oct7Map720: React.FC = () => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}><Oct7Map /></div>;
