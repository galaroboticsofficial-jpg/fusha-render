// OCTOBER 7 cold open - transparent title / label overlay (rendered as a PNG sequence with alpha and composited over the 3D shots).
// Approved on-screen text only: "OCTOBER 7, 2023 · 06:29" (kinetic stamp, style B), "NOVA FESTIVAL · RE'IM, ISRAEL" (small label), "SCENARIO" (small label).
import React from "react";
import { AbsoluteFill, interpolate, random, Easing } from "remotion";
import { T } from "../../styles/dossier/tokens";
import { useSec } from "../../styles/dossier/kit";
export const OV_DUR = 18.3; const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const Tape: React.FC<{ text: string; t: number; out: number; x: number; y: number; size?: number; cps?: number; red?: boolean }> = ({ text, t, out, x, y, size = 24, cps = 30, red }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const n = Math.min(text.length, Math.floor((s - t) * cps)); const op = interpolate(s, [out - 0.2, out], [1, 0], CL);
  return <div style={{ position: "absolute", left: x, top: y, opacity: op, background: red ? "#b8262b" : "rgba(14,12,10,0.92)", color: "#efe6d2", fontFamily: T.font.mono, fontSize: size, letterSpacing: "0.08em", padding: `${size * 0.32}px ${size * 0.6}px ${size * 0.22}px`, whiteSpace: "pre", boxShadow: "0 3px 10px rgba(0,0,0,0.45)" }}>
    {text.slice(0, n)}<span style={{ opacity: n < text.length ? 1 : 0 }}>_</span></div>;
};
const Stamp: React.FC<{ t: number; out: number; dark?: boolean; top?: number }> = ({ t, out, dark, top = 196 }) => {
  const { s } = useSec(); if (s < t || s > out) return null; const u = interpolate(s, [t, t + 0.32], [0, 1], { ...CL, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const ls = interpolate(u, [0, 1], [0.95, 0.16]); const sc = interpolate(u, [0, 1], [1.32, 1]); const k = Math.max(0, 1 - (s - t - 0.26) / 0.28) * (s > t + 0.26 ? 1 : 0);
  const sx = (random(`sx${Math.floor(s * 30)}`) - 0.5) * 16 * k, sy = (random(`sy${Math.floor(s * 30)}`) - 0.5) * 12 * k; const op = Math.min(1, u * 2.5) * interpolate(s, [out - 0.18, out], [1, 0], CL);
  const line = interpolate(s, [t + 0.3, t + 0.62], [0, 1], { ...CL, easing: Easing.bezier(0.65, 0, 0.35, 1) }); const sub = interpolate(s, [t + 0.5, t + 0.7], [0, 1], CL);
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: op, transform: `translate(${sx}px,${sy}px) scale(${sc})`, textShadow: dark ? "0 1px 2px rgba(255,255,255,0.25)" : "0 4px 22px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)" }}>
    <div style={{ fontFamily: T.font.mono, fontSize: 70, color: dark ? "#1d1914" : "#f1e9d6", letterSpacing: `${ls}em`, marginRight: `-${ls}em`, whiteSpace: "nowrap" }}>OCTOBER 7, 2023</div>
    <div style={{ height: 5, width: 760 * line, background: "#b8262b", marginTop: 6, boxShadow: "0 2px 8px rgba(0,0,0,0.6)" }} />
    <div style={{ fontFamily: T.font.mono, fontSize: 34, color: dark ? "#1d1914" : "#f1e9d6", letterSpacing: "0.34em", marginRight: "-0.34em", marginTop: 16, opacity: sub }}>06:29</div>
  </div>;
};
export const Oct7Overlay: React.FC = () => <AbsoluteFill>
  <Stamp t={0.4} out={3.65} dark top={640} />
  <Tape text="NOVA FESTIVAL · RE'IM, ISRAEL" t={4.2} out={7.25} x={96} y={900} size={24} />
  <Tape text="SCENARIO" t={15.25} out={18.3} x={96} y={84} size={24} red />
</AbsoluteFill>;
export const Oct7Overlay720: React.FC = () => <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", transform: "scale(0.6666667)", transformOrigin: "0 0" }}><Oct7Overlay /></div>;
