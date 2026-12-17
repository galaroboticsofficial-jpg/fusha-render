// B-level 3D test: Lower Manhattan, AA 11 approach + impact on the North Tower, fireball, smoke plume, collapse with dust.
// Units: 1 = 10 m. x = east, z = south, y = up. 30 fps, 20 s.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

const FPS = 30;
const T_IMPACT = 7.8, C0 = 12.6, C1 = 18.2; // impact, collapse start/end
const TW = 6.34, TH = 41.7, NT = new THREE.Vector3(0, 0, 0), ST = new THREE.Vector3(7.2, 0, 8.6);
const IMPACT_Y = TH * (96 / 110);
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// ---------- textures (deterministic canvas) ----------
const facadeTex = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#3a3f44"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 8) { const v = 150 + Math.floor(random(`col${x}`) * 40); g.fillStyle = `rgb(${v},${v + 4},${v + 10})`; g.fillRect(x, 0, 5, 512); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(20,22,26,0.55)"; g.fillRect(0, y, 256, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 6); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const cityTex = () => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#6d6a63"; g.fillRect(0, 0, 128, 256);
  for (let y = 4; y < 256; y += 14) for (let x = 4; x < 128; x += 12) { const v = 40 + random(`w${x}-${y}`) * 70; g.fillStyle = `rgb(${v},${v + 3},${v + 8})`; g.fillRect(x, y, 7, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
const puffTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  for (let i = 0; i < 9; i++) { const x = 64 + (random(`px${i}`) - 0.5) * 50, y = 64 + (random(`py${i}`) - 0.5) * 50, r = 26 + random(`pr${i}`) * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); return t; };

// ---------- camera ----------
const Cam: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  const a = interpolate(t, [0, 7, 12.5, 20], [-1.0, -0.85, -0.72, -0.5], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const r = interpolate(t, [0, 7, 9, 12.5, 20], [92, 70, 66, 80, 84], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const h = interpolate(t, [0, 7, 12.5, 20], [46, 40, 36, 30], clamp);
  const shake = t > T_IMPACT && t < T_IMPACT + 1.2 ? (random(`sh${Math.floor(t * 30)}`) - 0.5) * 0.5 * (1 - (t - T_IMPACT) / 1.2) : 0;
  const tgt = new THREE.Vector3(3, interpolate(t, [0, 12.5, 20], [26, 28, 18], clamp), 3);
  camera.position.set(tgt.x + Math.cos(a) * r, h + shake, tgt.z + Math.sin(a) * r);
  camera.lookAt(tgt); camera.updateProjectionMatrix(); return null;
};

// ---------- city ----------
const City: React.FC = () => {
  const tex = useMemo(cityTex, []);
  const blocks = useMemo(() => { const out: { x: number; z: number; w: number; d: number; h: number; c: number }[] = [];
    for (let i = 0; i < 420; i++) { const x = -22 + random(`bx${i}`) * 70, z = -40 + random(`bz${i}`) * 80;
      if (Math.abs(x - 3.6) < 13 && Math.abs(z - 4.3) < 13) continue; // WTC plaza
      const far = Math.hypot(x - 4, z - 4); const h = (2 + random(`bh${i}`) ** 2.2 * 22) * (far < 25 ? 1 : 0.8);
      out.push({ x, z, w: 2 + random(`bw${i}`) * 3.5, d: 2 + random(`bd${i}`) * 3.5, h, c: 0.75 + random(`bc${i}`) * 0.25 }); }
    return out; }, []);
  return <group>{blocks.map((b, i) => <mesh key={i} position={[b.x, b.h / 2, b.z]}><boxGeometry args={[b.w, b.h, b.d]} />
    <meshStandardMaterial map={tex} color={new THREE.Color(b.c, b.c * 0.98, b.c * 0.94)} roughness={0.9} /></mesh>)}
    {/* WTC 7 + plaza low buildings */}
    <mesh position={[0, 9.4, -17]}><boxGeometry args={[10, 18.8, 6]} /><meshStandardMaterial map={tex} color="#8c7b6a" roughness={0.9} /></mesh>
    <mesh position={[-9, 2.5, 10]}><boxGeometry args={[6, 5, 6]} /><meshStandardMaterial color="#77756f" /></mesh>
  </group>;
};

// ---------- towers ----------
const Tower: React.FC<{ p: THREE.Vector3; t: number; north?: boolean }> = ({ p, t, north }) => {
  const tex = useMemo(facadeTex, []);
  // collapse front for the North Tower: falls from impact zone to ground with gravity-like ease
  const cp = north ? interpolate(t, [C0, C1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
  const front = IMPACT_Y * (1 - cp);
  const topH = TH - IMPACT_Y; const topDrop = north ? IMPACT_Y - front : 0;
  const tilt = north ? interpolate(t, [C0, C0 + 1.2], [0, 0.09], clamp) : 0;
  const topVisible = 1 - cp > 0.08;
  const lowerH = north ? front : TH;
  const hole = north && t >= T_IMPACT;
  return <group position={[p.x, 0, p.z]}>
    {lowerH > 0.05 ? <mesh position={[0, lowerH / 2, 0]}><boxGeometry args={[TW, lowerH, TW]} /><meshStandardMaterial map={tex} roughness={0.5} metalness={0.25} color="#eef0f2" /></mesh> : null}
    {north ? (topVisible ? <group position={[0, IMPACT_Y - topDrop, 0]} rotation={[tilt * 0.4, 0, -tilt]} scale={[1, Math.max(0.05, 1 - cp * 1.1), 1]}>
      <mesh position={[0, topH / 2, 0]}><boxGeometry args={[TW, topH, TW]} /><meshStandardMaterial map={tex} roughness={0.5} metalness={0.25} color="#eef0f2" /></mesh>
      <mesh position={[0, topH + 1.8, 0]}><cylinderGeometry args={[0.12, 0.2, 3.6, 8]} /><meshStandardMaterial color="#c9ccd0" metalness={0.7} roughness={0.4} /></mesh>
    </group> : null)
      : <mesh position={[0, TH / 2, 0]}><boxGeometry args={[TW, TH, TW]} /><meshStandardMaterial map={tex} roughness={0.5} metalness={0.25} color="#eef0f2" /></mesh>}
    {hole && cp < 0.02 ? <>
      <mesh position={[0, IMPACT_Y - 0.5, -TW / 2 - 0.02]}><planeGeometry args={[4.6, 1.6]} /><meshBasicMaterial color="#120d0a" side={THREE.DoubleSide} /></mesh>
      {[0, 1, 2, 3].map((side) => <mesh key={side} position={[0, IMPACT_Y - 0.5, 0]} rotation={[0, side * Math.PI / 2, 0]}>
        <mesh position={[0, 0, -TW / 2 - 0.03]}><planeGeometry args={[TW * 0.98, 0.5]} /><meshBasicMaterial color={new THREE.Color(1, 0.45 + 0.15 * Math.sin(t * 23 + side), 0.1)} transparent opacity={0.85} side={THREE.DoubleSide} /></mesh></mesh>)}
    </> : null}
  </group>;
};

// ---------- the airliner ----------
const PATH0 = new THREE.Vector3(18, 47, -95), PATH1 = new THREE.Vector3(0, IMPACT_Y - 0.4, -TW / 2);
const Plane: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.8 || t >= T_IMPACT) return null;
  const u = interpolate(t, [3.8, T_IMPACT], [0, 1], clamp);
  const pos = new THREE.Vector3().lerpVectors(PATH0, PATH1, u); pos.y += Math.sin(u * Math.PI) * 1.5 * (1 - u);
  const dir = new THREE.Vector3().subVectors(PATH1, PATH0).normalize();
  const yaw = Math.atan2(dir.x, dir.z); const pitch = -Math.asin(dir.y); const bank = interpolate(u, [0, 0.6, 1], [0.0, -0.35, -0.18]);
  const al = "#e8e9ea";
  return <group position={pos} rotation={[0, yaw, 0]}><group rotation={[pitch, 0, bank]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.27, 0.27, 4.4, 16]} /><meshStandardMaterial color={al} metalness={0.8} roughness={0.25} /></mesh>
    <mesh position={[0, 0, 2.45]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.27, 0.6, 16]} /><meshStandardMaterial color={al} metalness={0.8} roughness={0.25} /></mesh>
    <mesh position={[0, -0.08, 0.1]}><boxGeometry args={[4.8, 0.05, 0.75]} /><meshStandardMaterial color={al} metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 0.55, -2.0]}><boxGeometry args={[0.05, 1.0, 0.6]} /><meshStandardMaterial color={al} metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 0.08, -2.05]}><boxGeometry args={[1.9, 0.04, 0.42]} /><meshStandardMaterial color={al} metalness={0.8} roughness={0.3} /></mesh>
    {[-1.0, 1.0].map((x) => <mesh key={x} position={[x, -0.28, 0.45]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.7, 12]} /><meshStandardMaterial color="#b9bcc0" metalness={0.7} roughness={0.35} /></mesh>)}
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.275, 0.275, 4.0, 16, 1, true]} /><meshStandardMaterial color="#a9b4c2" metalness={0.6} roughness={0.3} transparent opacity={0.0} /></mesh>
  </group></group>;
};

// ---------- particles ----------
type P = { pos: [number, number, number]; s: number; o: number; col: THREE.Color };
const Puffs: React.FC<{ list: P[]; tex: THREE.Texture; additive?: boolean }> = ({ list, tex, additive }) => <>{list.map((p, i) => p.o > 0.005 ?
  <sprite key={i} position={p.pos} scale={[p.s, p.s, 1]}><spriteMaterial map={tex} color={p.col} transparent opacity={p.o} depthWrite={false} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} /></sprite> : null)}</>;

const Effects: React.FC<{ t: number }> = ({ t }) => {
  const tex = useMemo(puffTex, []);
  const fire: P[] = [], smoke: P[] = [], dust: P[] = [];
  const I = new THREE.Vector3(0, IMPACT_Y - 0.5, 0);
  if (t >= T_IMPACT) {
    const a = t - T_IMPACT;
    // fireball: bursts out of all faces, strongest through the south (exit) side
    for (let i = 0; i < 46; i++) { const th = random(`ft${i}`) * Math.PI * 2, el = (random(`fe${i}`) - 0.3) * 0.9; const sp = 3 + random(`fs${i}`) * 7;
      const south = random(`fz${i}`) < 0.6 ? 1 : 0; const dirx = Math.cos(th), dirz = Math.sin(th) * 0.6 + south * 0.9;
      const k = 1 - Math.exp(-a * 2.2); const life = 1.6 + random(`fl${i}`) * 1.4; const o = interpolate(a, [0, 0.08, life * 0.5, life], [0, 1, 0.8, 0], clamp);
      const heat = interpolate(a, [0, life], [1, 0], clamp);
      fire.push({ pos: [I.x + dirx * sp * k, I.y + el * sp * k + a * 0.8, I.z + dirz * sp * k], s: 1.5 + k * (3 + random(`fr${i}`) * 3.5), o: o * 0.75,
        col: new THREE.Color().setRGB(0.55 + 0.45 * heat, 0.18 + 0.4 * heat, 0.04 + 0.12 * heat * heat) }); }
    // smoke plume: continuous, drifting south-east with the wind, rising slightly
    for (let i = 0; i < 200; i++) { const tb = T_IMPACT + 0.3 + i * 0.055; const age = t - tb; if (age < 0) continue;
      const side = random(`ss${i}`) < 0.5 ? -1 : 1; const ox = side * TW * 0.45, oz = (random(`sz${i}`) - 0.2) * TW;
      const top = t > C0 ? interpolate(t, [C0, C1], [IMPACT_Y, 4], clamp) : IMPACT_Y;
      smoke.push({ pos: [I.x + ox + age * 1.9 + Math.sin(age + i) * 0.6, Math.min(top, I.y) + age * 0.55 + random(`sy${i}`) * 1.2, I.z + oz + age * 1.4],
        s: 3 + age * 1.8, o: interpolate(age, [0, 0.5, 7, 10], [0, 0.75, 0.6, 0.4], clamp), col: new THREE.Color().setRGB(0.13 + random(`sc${i}`) * 0.1, 0.125, 0.12) }); }
  }
  if (t >= C0) {
    const a = t - C0;
    const front = IMPACT_Y * (1 - interpolate(t, [C0, C1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }));
    // ejected dust and debris jets around the collapse front
    for (let i = 0; i < 150; i++) { const tb = C0 + i * ((C1 - C0) / 150); const age = t - tb; if (age < 0) continue;
      const yAt = IMPACT_Y * (1 - interpolate(tb, [C0, C1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }));
      const th = random(`dt${i}`) * Math.PI * 2; const out = 4 + age * (4 + random(`do${i}`) * 3);
      dust.push({ pos: [Math.cos(th) * out, yAt - age * 1.2 + random(`dy${i}`), Math.sin(th) * out], s: 4 + age * 3, o: interpolate(age, [0, 0.3, 4, 8], [0, 0.6, 0.5, 0.3], clamp),
        col: new THREE.Color().setRGB(0.78, 0.75, 0.68) }); }
    // ground-level dust cloud rolling through the streets
    if (front < IMPACT_Y * 0.5 || a > 3.5) for (let i = 0; i < 70; i++) { const tb = C0 + 3.2 + i * 0.04; const age = t - tb; if (age < 0) continue;
      const th = random(`gt${i}`) * Math.PI * 2; const out = 3 + age * (6 + random(`go${i}`) * 5);
      dust.push({ pos: [Math.cos(th) * out, 1.5 + age * 0.9 + random(`gy${i}`) * 2, Math.sin(th) * out], s: 6 + age * 4, o: interpolate(age, [0, 0.4, 5], [0, 0.9, 0.8], clamp),
        col: new THREE.Color().setRGB(0.82, 0.79, 0.72) }); }
    void front;
  }
  const flash = t >= T_IMPACT ? interpolate(t - T_IMPACT, [0, 0.1, 1.5], [0, 60, 0], clamp) : 0;
  return <group>
    <pointLight position={[I.x, I.y, I.z + 4]} intensity={flash * 0.5} distance={50} color="#ffae5a" />
    <Puffs list={smoke} tex={tex} /><Puffs list={dust} tex={tex} /><Puffs list={fire} tex={tex} />
  </group>;
};

// falling steel during the collapse
const Debris: React.FC<{ t: number }> = ({ t }) => { if (t < C0) return null; return <group>{Array.from({ length: 60 }, (_, i) => {
  const tb = C0 + random(`rb${i}`) * (C1 - C0 - 1); const age = t - tb; if (age < 0 || age > 4) return null;
  const y0 = IMPACT_Y * (1 - interpolate(tb, [C0, C1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }));
  const th = random(`rt${i}`) * Math.PI * 2; const v = 3 + random(`rv${i}`) * 4; const y = y0 - 4.9 * 0.1 * age * age * 10 / 10 * 1.2 - age * 1.5;
  if (y < 0) return null;
  return <mesh key={i} position={[Math.cos(th) * (TW / 2 + v * age), y, Math.sin(th) * (TW / 2 + v * age)]} rotation={[age * 3 + i, age * 2, i]}>
    <boxGeometry args={[0.15, 1.2 + random(`rl${i}`) * 1.5, 0.15]} /><meshStandardMaterial color="#9a9a96" metalness={0.6} roughness={0.5} /></mesh>; })}</group>; };

const Scene: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return <>
    <Cam t={t} />
    <color attach="background" args={["#c9d4dc"]} />
    <fog attach="fog" args={["#cfd6da", 70, 230]} />
    <hemisphereLight args={["#eef3f7", "#8a8070", 1.6]} />
    <directionalLight position={[60, 60, -50]} intensity={3.0} color="#fff1dc" /><directionalLight position={[40, 30, 60]} intensity={0.8} color="#cfd8e0" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#6e6a62" roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-95, 0.02, 0]}><planeGeometry args={[140, 600]} /><meshStandardMaterial color="#4f5d66" roughness={0.35} metalness={0.3} /></mesh>
    <City />
    <Tower p={NT} t={t} north /><Tower p={ST} t={t} />
    <Plane t={t} />
    <Effects t={t} /><Debris t={t} />
  </>;
};

export const WTC3D_FRAMES = 20 * FPS;
export const Wtc3DTest: React.FC = () => {
  const { width, height } = useVideoConfig(); const f = useCurrentFrame();
  const grain = random(`g${f}`);
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "sepia(0.32) saturate(0.78) contrast(1.06) brightness(0.98)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.5, far: 600, position: [-60, 40, -60] }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.06, backgroundImage: `url(${staticFile("grain3.png")})`, backgroundPosition: `${Math.floor(grain * 300)}px ${Math.floor(grain * 200)}px`, mixBlendMode: "overlay" }} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 12, WTC3D_FRAMES - 15, WTC3D_FRAMES], [1, 0, 0, 1], clamp) }} />
  </AbsoluteFill>;
};
