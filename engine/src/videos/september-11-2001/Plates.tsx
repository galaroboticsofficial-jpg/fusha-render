// Static map plates rendered ONCE to PNG (speed rule): the hand-drawn sketch charts are expensive (turbulence filters),
// so Part 2+ shows them as images and only animates routes, jets, pulses and labels on top.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { fixWinding, P2 } from "../../styles/dossier/pro";
import { SketchChart, fitProj } from "../../styles/dossier/variety";
import { Engrave } from "../../styles/dossier/pro";
import GEO from "./geo.json";

const G = GEO as any;
const FX = (arr: any[]) => arr.map((f) => ({ ...f, geometry: fixWinding(f.geometry) }));
const STATES = FX(G.states), CANADA = FX(G.canada);
export const NE_W = 2900, NE_H = 1850; export const NE_BOX: [number, number, number, number] = [-84, 37.6, -69.2, 44.2];
export const US_W = 2900, US_H = 1750; export const US_BOX: [number, number, number, number] = [-124.5, 24.5, -66.9, 49.2];
export const neProj = fitProj(NE_BOX, NE_W, NE_H); export const usProj = fitProj(US_BOX, US_W, US_H);

const Paper: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) =>
  <AbsoluteFill style={{ background: "#e2dccb", width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("paper_fiber.jpg")})`, backgroundSize: "1400px", mixBlendMode: "multiply" }} />
    {children}
    <div style={{ position: "absolute", inset: 0, border: "4px solid #1d1914", margin: 22 }} /><div style={{ position: "absolute", inset: 0, border: "1.5px solid #1d1914", margin: 34 }} />
  </AbsoluteFill>;

export const NePlate: React.FC = () => <Paper w={NE_W} h={NE_H}>
  <SketchChart w={NE_W} h={NE_H} box={NE_BOX} features={[...STATES, ...CANADA]} t={-10} dur={1} id="nep" wash="rgba(150,155,140,0.32)">
    {(P) => <g>
      <Engrave x={P([-70.6, 39.4])[0]} y={P([-70.6, 39.4])[1]} text="ATLANTIC OCEAN" t={-10} size={58} italic op={0.5} />
      {([["NEW YORK", [-75.4, 42.9]], ["PENNSYLVANIA", [-77.4, 40.45]], ["OHIO", [-82.6, 40.3]], ["MASSACHUSETTS", [-72.95, 42.36]], ["WASHINGTON", [-77.3, 38.55]]] as [string, P2][]).map(([n, ll]) =>
        <Engrave key={n} x={P(ll)[0]} y={P(ll)[1]} text={n} t={-10} size={n === "WASHINGTON" ? 28 : 34} op={0.7} />)}
    </g>}
  </SketchChart>
</Paper>;

export const UsPlate: React.FC = () => <Paper w={US_W} h={US_H}>
  <SketchChart w={US_W} h={US_H} box={US_BOX} features={[...STATES, ...CANADA]} t={-10} dur={1} id="usp" wash="rgba(150,155,140,0.32)">
    {(P) => <g>
      <Engrave x={P([-58, 33])[0]} y={P([-58, 33])[1]} text="ATLANTIC OCEAN" t={-10} size={50} italic op={0.5} />
    </g>}
  </SketchChart>
</Paper>;
