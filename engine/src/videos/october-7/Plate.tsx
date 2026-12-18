// OCTOBER 7 - static Middle East map plate, rendered ONCE to an image (speed rule). No lettering: on-screen text is limited to the approved list.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { fixWinding } from "../../styles/dossier/pro";
import { SketchChart, fitProj } from "../../styles/dossier/variety";
import GEO from "./geo.json";
const G = GEO as any;
export const ME_W = 3000, ME_H = 2250; export const ME_BOX: [number, number, number, number] = [23.5, 10.0, 64.5, 42.5];
export const meProj = fitProj(ME_BOX, ME_W, ME_H);
const FEATS = (G.countries as any[]).map((f) => ({ ...f, geometry: fixWinding(f.geometry) }));
export const Oct7MePlate: React.FC = () => <AbsoluteFill style={{ background: "#e4dcc6", width: ME_W, height: ME_H }}>
  <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "1400px", mixBlendMode: "multiply" }} />
  <SketchChart w={ME_W} h={ME_H} box={ME_BOX} features={FEATS} t={-10} dur={1} id="mep" wash="rgba(176,150,104,0.34)" />
  <div style={{ position: "absolute", inset: 0, border: "4px solid #1d1914", margin: 22 }} /><div style={{ position: "absolute", inset: 0, border: "1.5px solid #1d1914", margin: 34 }} />
</AbsoluteFill>;
