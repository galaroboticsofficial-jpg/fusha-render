// A/B/C choice frame for the viewer: font + label size + theme on the opener (flight strip + desk clock).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import "@fontsource/special-elite/400.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import { useSec, FilmLayer, clamp } from "../../styles/dossier/kit";
import { ProDesk, LampPools, Blinds, DustBeam, LightGrade, PaperCard } from "../../styles/dossier/pro";
import { Wisps } from "../../styles/dossier/anim";
import { THEMES, ThemeGrade } from "../../styles/dossier/variety";

type V = { font: string; weight: number; size: number; theme: keyof typeof THEMES };
export const VARIANTS: Record<string, V> = {
  A: { font: "'Courier Prime', monospace", weight: 700, size: 20, theme: "ashDisaster" },
  B: { font: "'Special Elite', monospace", weight: 400, size: 24, theme: "coldWarGrey" },
  C: { font: "'IBM Plex Mono', monospace", weight: 600, size: 28, theme: "noirSteel" },
};

const Tape: React.FC<{ x: number; y: number; text: string; v: V; red?: string; t: number }> = ({ x, y, text, v, red, t }) => {
  const { s } = useSec(); const n = Math.max(0, Math.min(text.length, Math.floor((s - t) * 26)));
  return <div style={{ position: "absolute", left: x, top: y, background: red ?? "#0e0c0a", color: "#efe6d2", fontFamily: v.font, fontWeight: v.weight,
    fontSize: v.size, letterSpacing: "0.08em", padding: `${v.size * 0.22}px ${v.size * 0.5}px`, whiteSpace: "pre", boxShadow: "0 2px 6px rgba(0,0,0,0.5)" }}>
    {text.slice(0, n)}{n < text.length || Math.floor(s * 4) % 2 ? "_" : " "}</div>;
};

const DeskClock: React.FC<{ x: number; y: number; r: number; accent: string }> = ({ x, y, r, accent }) => {
  const { s } = useSec(); const min = interpolate(s, [0, 2.2], [54, 59], { ...clamp }); const sec = (s * 6) % 60;
  const hand = (deg: number, len: number, w: number, c: string) => <line x1={0} y1={0} x2={Math.sin(deg * Math.PI / 180) * len} y2={-Math.cos(deg * Math.PI / 180) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return <svg style={{ position: "absolute", left: x - r - 20, top: y - r - 20, overflow: "visible" }} width={r * 2 + 40} height={r * 2 + 40}>
    <g transform={`translate(${r + 20},${r + 20})`}>
      <circle r={r + 14} fill="#2a2723" /><circle r={r + 6} fill="#8a8170" /><circle r={r} fill="#e8e0cc" />
      {Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, l = i % 5 ? 8 : 20; return <line key={i} x1={Math.sin(a) * (r - 6)} y1={-Math.cos(a) * (r - 6)} x2={Math.sin(a) * (r - 6 - l)} y2={-Math.cos(a) * (r - 6 - l)} stroke="#1d1914" strokeWidth={i % 5 ? 1.5 : 4} />; })}
      {hand(7 * 30 + min * 0.5, r * 0.5, 9, "#1d1914")}{hand(min * 6, r * 0.78, 6, "#1d1914")}{hand(sec * 6, r * 0.84, 2, accent)}
      <circle r={9} fill="#1d1914" />
    </g></svg>;
};

export const ChoiceOpener: React.FC<{ variant: string }> = ({ variant }) => {
  const v = VARIANTS[variant]; const th = THEMES[v.theme]; const { s } = useSec();
  const push = 1 + s * 0.01;
  return <AbsoluteFill style={{ background: "#0b0a09", overflow: "hidden" }}>
    <AbsoluteFill style={{ perspective: 1700 }}>
      <div style={{ position: "absolute", left: -260, top: -240, width: 2440, height: 1560, transform: `rotateX(22deg) scale(${push})`, transformOrigin: "50% 60%" }}>
        <ProDesk x0={0} y0={0} w={2440} h={1560} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, rgb(${th.deskLight}) 0%, rgb(${th.deskDark}) 80%)`, mixBlendMode: "soft-light", opacity: 1 }} />
        <LampPools pools={[{ x: 1060, y: 760, r: 760, a: 0.26 }, { x: 1780, y: 640, r: 380, a: 0.16 }]} />
        {/* coffee mug */}
        <svg style={{ position: "absolute", left: 300, top: 420, overflow: "visible" }} width={10} height={10}>
          <ellipse cx={110} cy={150} rx={120} ry={46} fill="rgba(0,0,0,0.45)" />
          <path d="M10 60 L10 150 Q110 190 210 150 L210 60 Z" fill="#cfc7b4" /><path d="M210 80 Q270 90 262 120 Q254 146 210 140" stroke="#cfc7b4" strokeWidth={16} fill="none" />
          <ellipse cx={110} cy={60} rx={100} ry={30} fill="#d9d1bd" /><ellipse cx={110} cy={62} rx={88} ry={24} fill="#2a1a10" />
          <Wisps x={110} y={50} n={3} height={260} seed="mug" />
        </svg>
        <PaperCard x={1080} y={800} w={1180} h={200} rot={-3} t0={0} tape>
          <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: "100%", borderRight: "3px solid rgba(29,25,20,0.55)", display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 4,
            fontFamily: v.font, fontWeight: v.weight, fontSize: Math.min(v.size * 2.1, 48), whiteSpace: "nowrap", color: "#1d1914" }}>AA 11</div>
          <div style={{ position: "absolute", left: 190, top: 34, fontFamily: v.font, fontWeight: v.weight, fontSize: v.size * 2.2, color: "#1d1914", letterSpacing: "0.06em" }}>BOS → LAX</div>
          <div style={{ position: "absolute", left: 190, top: 34 + v.size * 2.9, fontFamily: v.font, fontWeight: v.weight, fontSize: v.size * 1.3, color: "rgba(29,25,20,0.8)", letterSpacing: "0.08em" }}>B767 · N334AA · GATE B32</div>
          <div style={{ position: "absolute", right: 80, top: 40, fontFamily: v.font, fontWeight: v.weight, fontSize: v.size * 2.8, color: "#1d1914" }}>
            <span style={{ position: "relative", display: "inline-block" }}>07:59
              <svg style={{ position: "absolute", left: -30, top: -18, overflow: "visible" }} width={10} height={10} viewBox="0 0 10 10">
                <ellipse cx={0} cy={0} rx={1} ry={1} fill="none" />
              </svg>
              <svg style={{ position: "absolute", left: "-14%", top: "-22%", width: "128%", height: "144%", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
                <ellipse cx={50} cy={52} rx={49} ry={46} fill="none" stroke={th.accent} strokeWidth={2.2} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 5 }} pathLength={1} strokeDasharray={s < 2.2 ? "1.05" : undefined} strokeDashoffset={s < 2.2 ? interpolate(s, [1.6, 2.2], [1.05, 0], clamp) : undefined} transform="rotate(-3 50 50)" />
              </svg></span></div>
        </PaperCard>
        <DeskClock x={1900} y={560} r={150} accent={th.accent} />
      </div>
    </AbsoluteFill>
    <Blinds x0={0} y0={0} w={1920} h={1080} op={0.2} />
    <DustBeam />
    <LightGrade v={0.78} />
    <ThemeGrade theme={th} /><ThemeGrade theme={th} />
    <Tape x={70} y={60} text="TUESDAY · 11 SEP 2001" v={v} t={0.2} />
    <Tape x={70} y={60 + v.size * 2} text="AMERICAN AIRLINES FLIGHT 11" v={v} red={th.accent} t={0.9} />
    <FilmLayer vignette={0.35} />
  </AbsoluteFill>;
};
export const OpenerA: React.FC = () => <ChoiceOpener variant="A" />;
export const OpenerB: React.FC = () => <ChoiceOpener variant="B" />;
export const OpenerC: React.FC = () => <ChoiceOpener variant="C" />;
