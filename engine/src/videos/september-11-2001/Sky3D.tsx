// B-level 3D engine for the 9/11 documentary: WTC (impacts, smoke, collapse) + Pentagon.
// Units: 1 = 10 m. x = east, z = south, y = up. All motion is a pure function of the global narration time t.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

const FPS = 30;
const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
export const TW = 6.34, TH = 41.7;
export const NT_POS = new THREE.Vector3(0, 0, 0), ST_POS = new THREE.Vector3(7.2, 0, 8.6);
const floorY = (n: number) => TH * (n / 110);
const WIND = new THREE.Vector3(0.62, 0.0, 0.78); // smoke drifted south-east over Brooklyn

// ---------------- textures ----------------
const mkCanvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
const facadeTex = () => { const [c, g] = mkCanvas(512, 2048);
  const bg = g.createLinearGradient(0, 0, 0, 2048); bg.addColorStop(0, "#3c434b"); bg.addColorStop(1, "#2c3238"); g.fillStyle = bg; g.fillRect(0, 0, 512, 2048);
  for (let x = 0; x < 512; x += 16) { const v = 182 + Math.floor(random(`col${x}`) * 26); g.fillStyle = `rgb(${v},${v + 3},${v + 8})`; g.fillRect(x, 0, 10, 2048);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(x + 1, 0, 2, 2048); }
  for (let y = 0; y < 2048; y += 19) { g.fillStyle = "rgba(15,18,22,0.22)"; g.fillRect(0, y, 512, 2); }
  // mechanical floors (41-42, 75-76, 108-110) read as darker bands
  [41.5, 75.5, 108.5].forEach((f) => { const y = 2048 * (1 - f / 110); g.fillStyle = "rgba(60,64,70,0.35)"; g.fillRect(0, y - 6, 512, 12); });
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1.85, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cityTex = () => { const [c, g] = mkCanvas(256, 512); g.fillStyle = "#8a857c"; g.fillRect(0, 0, 256, 512);
  for (let y = 6; y < 512; y += 16) for (let x = 6; x < 256; x += 14) { const v = 30 + random(`w${x}-${y}`) * 80; g.fillStyle = `rgb(${v},${v + 5},${v + 12})`; g.fillRect(x, y, 8, 9); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const skyTex = () => { const [c, g] = mkCanvas(16, 512); const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#3f7fc4"); gr.addColorStop(0.55, "#8fbbe3"); gr.addColorStop(0.8, "#c3d4e1"); gr.addColorStop(1, "#b9c9d6"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const puffTex = (seed: string) => { const S = 256; const [c, g] = mkCanvas(S, S); const img = g.createImageData(S, S);
  const G = 32; const grid: number[] = []; for (let i = 0; i < (G + 1) * (G + 1) * 4; i++) grid.push(random(`${seed}n${i}`));
  const vn = (x: number, y: number, o: number) => { const n = G >> o; const fx = (x / S) * n, fy = (y / S) * n; const ix = Math.floor(fx), iy = Math.floor(fy); const tx = fx - ix, ty = fy - iy;
    const at = (a: number, b: number) => grid[(((a % n) + (b % n) * (G + 1)) + o * 977) % grid.length]; const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = (x - S / 2) / (S / 2), ny = (y - S / 2) / (S / 2); const r = Math.sqrt(nx * nx + ny * ny);
    const fbm = vn(x, y, 3) * 0.5 + vn(x, y, 2) * 0.28 + vn(x, y, 1) * 0.15 + vn(x, y, 0) * 0.07;
    const edge = 1 - Math.min(1, Math.max(0, (r - 0.35 - fbm * 0.45) / 0.22)); const a = Math.max(0, edge) * (0.55 + fbm * 0.6);
    const light = Math.min(1, Math.max(0.35, 0.95 - (nx * 0.25 + ny * 0.45) * 0.6 - (1 - fbm) * 0.35)); // lit from upper left
    const v = Math.round(255 * light); const i = (y * S + x) * 4; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = Math.round(255 * Math.min(1, a)); }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const fireTex = () => { const [c, g] = mkCanvas(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.25, "rgba(255,230,150,0.95)"); gr.addColorStop(0.55, "rgba(255,140,40,0.6)"); gr.addColorStop(1, "rgba(200,60,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c); };

export type Tex = ReturnType<typeof useTex>;
const useTex = () => useMemo(() => ({ facade: facadeTex(), city: cityTex(), sky: skyTex(), puffA: puffTex("A"), puffB: puffTex("B"), fire: fireTex() }), []);

// ---------------- camera ----------------
export type CamKey = { t: number; a: number; r: number; h: number; tx?: number; ty?: number; tz?: number; fov?: number };
const Cam: React.FC<{ t: number; keys: CamKey[]; shakes: number[] }> = ({ t, keys, shakes }) => {
  const { camera } = useThree();
  const ts = keys.map((k) => k.t); const E = { ...CL, easing: Easing.inOut(Easing.sin) };
  const v = (f: (k: CamKey) => number) => keys.length === 1 ? f(keys[0]) : interpolate(t, ts, keys.map(f), E);
  const a = v((k) => k.a), r = v((k) => k.r), h = v((k) => k.h);
  const tgt = new THREE.Vector3(v((k) => k.tx ?? 3.6), v((k) => k.ty ?? 24), v((k) => k.tz ?? 4.3));
  let sx = 0, sy = 0; for (const s of shakes) { if (t > s && t < s + 1.6) { const k = (1 - (t - s) / 1.6) ** 2; sx += (random(`sx${Math.floor(t * 30)}`) - 0.5) * 0.9 * k; sy += (random(`sy${Math.floor(t * 30)}`) - 0.5) * 0.9 * k; } }
  camera.position.set(tgt.x + Math.cos(a) * r + sx, h + sy, tgt.z + Math.sin(a) * r);
  (camera as THREE.PerspectiveCamera).fov = v((k) => k.fov ?? 36);
  camera.lookAt(tgt); camera.updateProjectionMatrix(); return null;
};

export type CamFn = (t: number) => { p: [number, number, number]; l: [number, number, number]; fov?: number };
const CamF: React.FC<{ t: number; fn: CamFn; shakes: number[] }> = ({ t, fn, shakes }) => {
  const { camera } = useThree(); const c = fn(t);
  let sx = 0, sy = 0; for (const s of shakes) { if (t > s && t < s + 1.6) { const k = (1 - (t - s) / 1.6) ** 2; sx += (random(`fx${Math.floor(t * 30)}`) - 0.5) * 0.7 * k; sy += (random(`fy${Math.floor(t * 30)}`) - 0.5) * 0.7 * k; } }
  camera.position.set(c.p[0] + sx, c.p[1] + sy, c.p[2]); (camera as THREE.PerspectiveCamera).fov = c.fov ?? 40;
  camera.lookAt(new THREE.Vector3(...c.l)); camera.updateProjectionMatrix(); return null;
};
export const flightPos = (imp: Impact, t: number, dur = 4.2) => { const u = Math.max(0, Math.min(1, (t - (imp.t - dur)) / dur)); const tp = towerPos(imp.tower);
  const end = new THREE.Vector3(tp.x + imp.face[0] * (TW / 2 + 0.2), floorY(imp.floor) - 0.3, tp.z + imp.face[1] * (TW / 2 + 0.2)); const p = new THREE.Vector3().lerpVectors(new THREE.Vector3(...imp.from), end, u); p.y += Math.sin(u * Math.PI) * 1.2 * (1 - u); return { p, end }; };

// ---------------- world ----------------
const Sun: React.FC = () => <>
  <hemisphereLight args={["#dfeaf5", "#7d7466", 1.25]} />
  <directionalLight position={[55, 70, -45]} intensity={3.1} color="#fff2df" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
    shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70} shadow-camera-near={1} shadow-camera-far={260} shadow-bias={-0.0005} />
  <directionalLight position={[-40, 25, 60]} intensity={0.55} color="#c8d6e6" />
</>;

const City: React.FC<{ tex: Tex }> = ({ tex }) => {
  const { mesh } = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ map: tex.city, roughness: 0.85 });
    const items: { x: number; z: number; w: number; d: number; h: number; c: THREE.Color }[] = [];
    const pal = ["#b9ad9a", "#9b8b78", "#8f7766", "#a8a59c", "#7f8a93", "#c7c0b2", "#6f747a"];
    for (let i = 0; i < 4200; i++) {
      const far = i >= 1100; const x = far ? -190 + random(`bx${i}`) * 390 : -24 + random(`bx${i}`) * 95, z = far ? -200 + random(`bz${i}`) * 400 : -70 + random(`bz${i}`) * 150;
      if (far && Math.hypot(x - 4, z - 4) < 75) continue;
      if (Math.abs(x - 3.6) < 12.5 && Math.abs(z - 4.3) < 12.5) continue; // WTC plaza
      if (x < -21 && x > -59) continue; // Hudson
      const dWtc = Math.hypot(x - 4, z - 4); const fin = z < -45 ? 1.5 : 1; // midtown taller to the north
      const h = far ? 1 + random(`bh${i}`) ** 3 * 9 : (1.5 + random(`bh${i}`) ** 2.4 * (dWtc < 30 ? 24 : 16)) * fin;
      items.push({ x, z, w: 1.6 + random(`bw${i}`) * 3.2, d: 1.6 + random(`bd${i}`) * 3.2, h, c: new THREE.Color(pal[Math.floor(random(`bc${i}`) * pal.length)]) });
    }
    const m = new THREE.InstancedMesh(geo, mat, items.length); const o = new THREE.Object3D();
    items.forEach((b, i) => { o.position.set(b.x, 0, b.z); o.scale.set(b.w, b.h, b.d); o.rotation.y = (random(`br${i}`) - 0.5) * 0.1; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, b.c); });
    m.castShadow = true; m.receiveShadow = true; return { mesh: m };
  }, [tex]);
  return <primitive object={mesh} />;
};

const Ground: React.FC<{ tex: Tex }> = ({ tex }) => <>
  <primitive attach="background" object={tex.sky} />
  <fog attach="fog" args={["#b9c9d6", 170, 760]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[1600, 1600]} /><meshStandardMaterial color="#4a4946" roughness={1} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-40, 0.02, 0]}><planeGeometry args={[36, 1600]} /><meshStandardMaterial color="#3d5a6e" roughness={0.25} metalness={0.4} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.03, 4.3]} receiveShadow><planeGeometry args={[24, 24]} /><meshStandardMaterial color="#a39d92" roughness={0.9} /></mesh>
</>;

// ---------------- towers ----------------
export type Impact = { tower: "N" | "S"; t: number; floor: number; from: [number, number, number]; face: [number, number]; exit: [number, number, number]; flight: string };
export type Collapse = { tower: "N" | "S"; t: number; dur: number; tilt: [number, number] };
const towerPos = (w: "N" | "S") => (w === "N" ? NT_POS : ST_POS);
const collapseP = (c: Collapse | undefined, t: number) => c ? interpolate(t, [c.t, c.t + c.dur], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }) : 0;

const Tower: React.FC<{ w: "N" | "S"; t: number; tex: Tex; imp?: Impact; col?: Collapse }> = ({ w, t, tex, imp, col }) => {
  const p = towerPos(w); const north = w === "N";
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex.facade, roughness: 0.38, metalness: 0.35, color: "#f2f4f6" }), [tex]);
  const topMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d9298", roughness: 0.7 }), []);
  const breakY = imp ? floorY(imp.floor) : TH * 0.85;
  const cp = collapseP(col, t); const front = breakY * (1 - cp);
  const tiltK = col ? interpolate(t, [col.t, col.t + col.dur * 0.35], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }) : 0;
  const topH = TH - breakY; const showTop = cp < 0.82;
  const hit = imp && t >= imp.t; const lowerH = col && t >= col.t ? front : breakY;
  const flick = (k: number) => 0.75 + 0.25 * Math.sin(t * 17 + k * 2.1) * Math.sin(t * 7.3 + k);
  return <group position={[p.x, 0, p.z]}>
    {lowerH > 0.05 ? <mesh position={[0, lowerH / 2, 0]} material={[mat, mat, topMat, topMat, mat, mat]} castShadow receiveShadow>
      <boxGeometry args={[TW, lowerH, TW]} /></mesh> : null}
    {(!col || t < col.t || showTop) ? <group position={[0, col && t >= col.t ? front : breakY, 0]} rotation={[-(col?.tilt[1] ?? 0) * tiltK, 0, (col?.tilt[0] ?? 0) * -tiltK]}>
      <group scale={[1, col && t >= col.t ? Math.max(0.04, 1 - cp * 1.15) : 1, 1]}>
        <mesh position={[0, topH / 2, 0]} material={[mat, mat, topMat, topMat, mat, mat]} castShadow><boxGeometry args={[TW, topH, TW]} /></mesh>
        {north ? <mesh position={[0, topH + 1.8, 0]} castShadow><cylinderGeometry args={[0.1, 0.22, 3.6, 10]} /><meshStandardMaterial color="#d0d3d6" metalness={0.5} roughness={0.4} /></mesh> : null}
      </group>
    </group> : null}
    {/* impact gash + fire bands, only while the impact zone still stands */}
    {hit && (!col || t < col.t + 0.25) ? <group position={[0, breakY, 0]}>
      {[0, 1, 2, 3].map((side) => <group key={side} rotation={[0, Math.atan2(imp!.face[0], imp!.face[1]) + side * Math.PI / 2, 0]}>
        <mesh position={[0, -0.15, TW / 2 + 0.03]}><planeGeometry args={[TW * [0.8, 0.45, 0.25, 0.45][side], [1.7, 1.0, 0.7, 1.0][side]]} /><meshBasicMaterial color="#1a120d" transparent opacity={0.9} /></mesh>
        <mesh position={[0, -0.5 + 0.2 * Math.sin(side + t * 3), TW / 2 + 0.05]}><planeGeometry args={[TW * (0.55 + 0.4 * flick(side)), 0.45]} />
          <meshBasicMaterial map={tex.fire} color={new THREE.Color(1, 0.55 * flick(side + 3), 0.15)} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      </group>)}
      <pointLight position={[0, 0, 0]} intensity={14 * flick(9)} distance={18} color="#ff8a3a" />
    </group> : null}
  </group>;
};

// ---------------- airliner ----------------
const Airliner: React.FC<{ livery: "AA" | "UA" }> = ({ livery }) => {
  const fus = useMemo(() => { const pts: THREE.Vector2[] = []; const L = 4.85;
    for (let i = 0; i <= 24; i++) { const u = i / 24; const y = -L / 2 + u * L; const r = u < 0.12 ? 0.27 * Math.sin((u / 0.12) * Math.PI / 2) : u > 0.82 ? 0.27 * (1 - ((u - 0.82) / 0.18) * 0.75) : 0.27; pts.push(new THREE.Vector2(Math.max(0.02, r), y)); }
    const g = new THREE.LatheGeometry(pts, 20); g.rotateX(-Math.PI / 2); return g; }, []);
  const wing = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0.5); s.lineTo(2.4, -0.55); s.lineTo(2.4, -0.85); s.lineTo(0, -0.35); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); g.rotateX(Math.PI / 2); return g; }, []);
  const fin = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.9, 0); s.lineTo(1.25, 1.05); s.lineTo(0.85, 1.05); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g; }, []);
  const body = livery === "AA" ? "#dfe2e6" : "#9aa2ad", belly = livery === "AA" ? "#c9ccd0" : "#2f3d5c";
  const m = { color: body, metalness: 0.6, roughness: 0.28 };
  return <group>
    <mesh geometry={fus} castShadow><meshStandardMaterial {...m} /></mesh>
    <mesh position={[0, -0.05, 0]} scale={[1.01, 0.5, 0.985]} geometry={fus}><meshStandardMaterial color={belly} metalness={0.4} roughness={0.4} /></mesh>
    {[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}>
      <mesh geometry={wing} position={[0.15, -0.1, 0.35]} castShadow><meshStandardMaterial {...m} /></mesh>
      <mesh position={[1.0, -0.32, 0.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.13, 0.75, 14]} /><meshStandardMaterial color="#b4b8bd" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0.1, 0.05, -1.95]} rotation={[0, 0, 0]}><boxGeometry args={[1.0, 0.035, 0.38]} /><meshStandardMaterial {...m} /></mesh>
    </group>)}
    <mesh geometry={fin} position={[0, 0.2, -1.55]} rotation={[0, Math.PI, 0]}><meshStandardMaterial color={livery === "AA" ? "#dfe2e6" : "#2f3d5c"} metalness={0.4} roughness={0.35} /></mesh>
    {livery === "AA" ? [["#b4262c", 0.06], ["#1d3d8f", -0.02]].map(([c, y], i) => <mesh key={i} position={[0, y as number, 0.1]} scale={[1.012, 0.08, 0.9]} geometry={fus}><meshBasicMaterial color={c as string} /></mesh>) : null}
  </group>;
};

const Flight: React.FC<{ t: number; imp: Impact; dur?: number }> = ({ t, imp, dur = 4.2 }) => {
  if (t < imp.t - dur || t >= imp.t) return null;
  const u = interpolate(t, [imp.t - dur, imp.t], [0, 1], CL);
  const tp = towerPos(imp.tower); const end = new THREE.Vector3(tp.x + imp.face[0] * (TW / 2 + 0.2), floorY(imp.floor) - 0.3, tp.z + imp.face[1] * (TW / 2 + 0.2));
  const start = new THREE.Vector3(...imp.from);
  const pos = new THREE.Vector3().lerpVectors(start, end, u); pos.y += Math.sin(u * Math.PI) * 1.2 * (1 - u);
  const ahead = new THREE.Vector3().lerpVectors(start, end, Math.min(1, u + 0.02)); const dir = ahead.sub(pos).normalize();
  const yaw = Math.atan2(dir.x, dir.z), pitch = -Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
  const bank = imp.tower === "S" ? interpolate(u, [0, 0.55, 1], [-0.1, -0.62, -0.55], CL) : interpolate(u, [0, 0.6, 1], [0.05, -0.12, -0.08], CL);
  return <group position={pos} rotation={[0, yaw, 0]}><group rotation={[pitch, 0, bank]}><Airliner livery={imp.flight.startsWith("AA") ? "AA" : "UA"} /></group></group>;
};

// ---------------- particles ----------------
type Pt = { p: [number, number, number]; s: number; o: number; c: THREE.Color; tx: 0 | 1; rot: number };
const Sprites: React.FC<{ list: Pt[]; tex: Tex; additive?: boolean; fire?: boolean }> = ({ list, tex, additive, fire }) => <>{list.map((q, i) => q.o > 0.004 ?
  <sprite key={i} position={q.p} scale={[q.s, q.s, 1]}><spriteMaterial map={fire ? tex.fire : q.tx ? tex.puffB : tex.puffA} color={q.c} rotation={q.rot} transparent opacity={q.o} depthWrite={false} fog
    blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} /></sprite> : null)}</>;

const exitV = (imp: Impact) => new THREE.Vector3(...imp.exit).normalize();
// fireball: bright core that rolls into dark smoke, blown out of the exit faces
const fireball = (imp: Impact, t: number, out: { fire: Pt[]; smoke: Pt[] }, scale = 1) => {
  const a = t - imp.t; if (a < 0 || a > 6) return;
  const tp = towerPos(imp.tower); const I = new THREE.Vector3(tp.x, floorY(imp.floor), tp.z); const ex = exitV(imp);
  for (let i = 0; i < 44; i++) {
    const r1 = random(`${imp.flight}fb${i}`), r2 = random(`${imp.flight}fc${i}`), r3 = random(`${imp.flight}fd${i}`);
    const th = r1 * Math.PI * 2; const spread = new THREE.Vector3(Math.cos(th), (r2 - 0.35) * 0.8, Math.sin(th));
    const dir = spread.multiplyScalar(0.55).add(ex.clone().multiplyScalar(0.9 + r3 * 0.6)).normalize();
    const reach = (5 + r3 * 9) * scale; const k = 1 - Math.exp(-a * 2.6);
    const pos = I.clone().add(dir.multiplyScalar(reach * k)); pos.y += a * a * 0.25 * scale;
    const life = 1.4 + r2 * 1.6; const heat = interpolate(a, [0, life], [1, 0], CL);
    const s = (2 + k * (5 + r1 * 4)) * scale * (1 + a * 0.15);
    if (heat > 0.02) out.fire.push({ p: [pos.x, pos.y, pos.z], s: s * 0.9, o: interpolate(a, [0, 0.06, life], [0, 1, 0], CL) * (imp.tower === "S" ? 0.75 : 0.6), c: new THREE.Color(1, 0.4 + 0.4 * heat, 0.12 + 0.5 * heat * heat), tx: 0, rot: r1 * 6 });
    out.smoke.push({ p: [pos.x + a * WIND.x * 0.6, pos.y + a * 0.6, pos.z + a * WIND.z * 0.6], s: s * 1.15 + a * 1.2, o: interpolate(a, [0.25, 1.1, 5, 6], [0, 0.85, 0.7, 0], CL),
      c: new THREE.Color().setRGB(0.07 + 0.3 * heat, 0.065 + 0.12 * heat, 0.06), tx: (i % 2) as 0 | 1, rot: r2 * 6 });
  }
};
// steady-state smoke column from a burning floor band; stops being fed when the tower falls
const smokeColumn = (origin: THREE.Vector3, t0: t0, t: number, stopAt: number, key: string, out: Pt[], N = 70, L = 16, width = TW) => {
  if (t < t0) return;
  for (let i = 0; i < N; i++) {
    const ph = (((t - t0) / L + i / N) % 1 + 1) % 1; const age = ph * L; const birth = t - age;
    if (birth < t0 || birth > stopAt) continue;
    const ox = (random(`${key}x${i}`) - 0.5) * width, oz = (random(`${key}z${i}`) - 0.5) * width;
    const rise = age * (0.55 + random(`${key}r${i}`) * 0.35) - age * age * 0.008;
    const p = new THREE.Vector3(origin.x + ox + WIND.x * age * 2.1 + Math.sin(age * 0.7 + i) * 0.8, origin.y + rise, origin.z + oz + WIND.z * age * 2.1);
    const s = 2.6 + age * 1.55 + random(`${key}s${i}`) * 1.6;
    const o = interpolate(age, [0, 0.6, L * 0.6, L], [0, 0.97, 0.8, 0], CL);
    const g = 0.035 + age * 0.014 + random(`${key}g${i}`) * 0.04;
    out.push({ p: [p.x, p.y, p.z], s, o, c: new THREE.Color().setRGB(g, g * 0.96, g * 0.92), tx: (i % 2) as 0 | 1, rot: random(`${key}q${i}`) * 6 + age * 0.05 });
  }
};
type t0 = number;
// collapse: dust ejected at the moving collapse front + pyroclastic ground cloud
const collapseDust = (col: Collapse, breakY: number, t: number, out: Pt[]) => {
  if (t < col.t) return; const tp = towerPos(col.tower);
  for (let i = 0; i < 120; i++) {
    const tb = col.t + (i / 120) * col.dur; const age = t - tb; if (age < 0) continue;
    const yAt = breakY * (1 - interpolate(tb, [col.t, col.t + col.dur], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }));
    const th = random(`${col.tower}j${i}`) * Math.PI * 2; const v = 3 + random(`${col.tower}v${i}`) * 3.5; const outR = TW * 0.5 + v * (1 - Math.exp(-age * 1.1)) * 3;
    out.push({ p: [tp.x + Math.cos(th) * outR + WIND.x * age, Math.max(1.5, yAt - age * 1.4 + random(`${col.tower}y${i}`) * 2), tp.z + Math.sin(th) * outR + WIND.z * age],
      s: 5 + age * 3.2, o: interpolate(age, [0, 0.25, 6, 14], [0, 0.9, 0.85, 0.6], CL), c: new THREE.Color().setRGB(0.8, 0.77, 0.71), tx: (i % 2) as 0 | 1, rot: th });
  }
  const g0 = col.t + col.dur * 0.55;
  for (let i = 0; i < 80; i++) {
    const tb = g0 + i * 0.035; const age = t - tb; if (age < 0) continue;
    const th = random(`${col.tower}g${i}`) * Math.PI * 2; const outR = 4 + (1 - Math.exp(-age * 0.35)) * (34 + random(`${col.tower}go${i}`) * 22);
    out.push({ p: [tp.x + Math.cos(th) * outR, 2 + (1 - Math.exp(-age * 0.4)) * (10 + random(`${col.tower}gy${i}`) * 9), tp.z + Math.sin(th) * outR],
      s: 9 + age * 2.6, o: interpolate(age, [0, 0.4, 10], [0, 0.95, 0.9], CL), c: new THREE.Color().setRGB(0.84, 0.81, 0.75), tx: (i % 2) as 0 | 1, rot: th });
  }
};
const Debris: React.FC<{ col?: Collapse; imp?: Impact; breakY: number; t: number }> = ({ col, imp, breakY, t }) => {
  const parts: React.ReactNode[] = [];
  if (imp && t >= imp.t && t < imp.t + 5) { const tp = towerPos(imp.tower); const ex = exitV(imp); const a = t - imp.t;
    for (let i = 0; i < 40; i++) { const v = new THREE.Vector3((random(`dx${imp.flight}${i}`) - 0.5) * 1.2 + ex.x * 2.2, random(`dy${imp.flight}${i}`) * 0.8, (random(`dz${imp.flight}${i}`) - 0.5) * 1.2 + ex.z * 2.2).multiplyScalar(4 + random(`dv${imp.flight}${i}`) * 5);
      const y = breakY + v.y * a - 4.9 * 0.12 * a * a * 10; if (y < 0) continue;
      parts.push(<mesh key={`i${i}`} position={[tp.x + v.x * a, y, tp.z + v.z * a]} rotation={[a * 5 + i, a * 3, i]}><boxGeometry args={[0.18, 0.05, 0.12]} /><meshStandardMaterial color="#e8e8e4" metalness={0.7} roughness={0.3} /></mesh>); } }
  if (col && t >= col.t) { const tp = towerPos(col.tower);
    for (let i = 0; i < 70; i++) { const tb = col.t + random(`rb${col.tower}${i}`) * col.dur * 0.9; const a = t - tb; if (a < 0 || a > 4) continue;
      const y0 = breakY * (1 - interpolate(tb, [col.t, col.t + col.dur], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }));
      const th = random(`rt${col.tower}${i}`) * Math.PI * 2; const v = 2.5 + random(`rv${col.tower}${i}`) * 4; const y = y0 - a * 2 - 4.9 * a * a * 0.6; if (y < 0) continue;
      parts.push(<mesh key={`c${i}`} position={[tp.x + Math.cos(th) * (TW / 2 + v * a), y, tp.z + Math.sin(th) * (TW / 2 + v * a)]} rotation={[a * 3 + i, a * 2, i]}>
        <boxGeometry args={[0.16, 1.4 + random(`rl${col.tower}${i}`) * 1.6, 0.16]} /><meshStandardMaterial color="#8e8c86" metalness={0.5} roughness={0.5} /></mesh>); } }
  return <>{parts}</>;
};

// ---------------- WTC scene ----------------
export type WtcCfg = { t0: number; t1: number; cam: CamKey[]; impacts: Impact[]; collapses: Collapse[]; showFlights?: boolean; camFn?: CamFn };
export const IMP_N: Impact = { tower: "N", t: 118.35, floor: 96, from: [-14, 50, -110], face: [0, -1], exit: [0.1, 0.05, 1], flight: "AA11" };
export const IMP_S: Impact = { tower: "S", t: 131.65, floor: 81, from: [-70, 60, 95], face: [0.25, 1], exit: [1, 0.12, -0.45], flight: "UA175" };

const WtcWorld: React.FC<{ cfg: WtcCfg; t: number }> = ({ cfg, t }) => {
  const tex = useTex();
  const impN = cfg.impacts.find((i) => i.tower === "N"), impS = cfg.impacts.find((i) => i.tower === "S");
  const colN = cfg.collapses.find((c) => c.tower === "N"), colS = cfg.collapses.find((c) => c.tower === "S");
  const fire: Pt[] = [], smoke: Pt[] = [], dust: Pt[] = [];
  for (const imp of cfg.impacts) {
    const fb = { fire, smoke }; fireball(imp, t, fb, imp.tower === "S" ? 1.35 : 1);
    const tp = towerPos(imp.tower); const col = cfg.collapses.find((c) => c.tower === imp.tower);
    const stop = col ? col.t + 0.4 : 1e9;
    smokeColumn(new THREE.Vector3(tp.x, floorY(imp.floor) + 0.6, tp.z), imp.t + 0.3, t, stop, imp.flight, smoke, imp.tower === "N" ? 120 : 100);
  }
  for (const col of cfg.collapses) { const imp = cfg.impacts.find((i) => i.tower === col.tower); collapseDust(col, imp ? floorY(imp.floor) : TH * 0.85, t, dust); }
  const shakes = [...cfg.impacts.map((i) => i.t), ...cfg.collapses.map((c) => c.t + c.dur * 0.6)];
  return <>
    {cfg.camFn ? <CamF t={t} fn={cfg.camFn} shakes={shakes} /> : <Cam t={t} keys={cfg.cam} shakes={shakes} />}
    <Sun /><Ground tex={tex} /><City tex={tex} />
    <Tower w="N" t={t} tex={tex} imp={impN && t >= impN.t ? impN : undefined} col={colN} />
    <Tower w="S" t={t} tex={tex} imp={impS && t >= impS.t ? impS : undefined} col={colS} />
    {cfg.showFlights !== false ? cfg.impacts.map((imp) => <Flight key={imp.flight} t={t} imp={imp} />) : null}
    {impN ? <Debris imp={impN} col={colN} breakY={floorY(impN.floor)} t={t} /> : null}
    {impS ? <Debris imp={impS} col={colS} breakY={floorY(impS.floor)} t={t} /> : null}
    {cfg.impacts.map((imp) => { const a = t - imp.t; const tp = towerPos(imp.tower); return a >= 0 && a < 2 ?
      <pointLight key={imp.flight + "L"} position={[tp.x + imp.exit[0] * 6, floorY(imp.floor), tp.z + imp.exit[2] * 6]} intensity={interpolate(a, [0, 0.08, 2], [0, 260, 0], CL)} distance={70} color="#ffb060" /> : null; })}
    <Sprites list={smoke} tex={tex} /><Sprites list={dust} tex={tex} /><Sprites list={fire} tex={tex} fire additive />
  </>;
};

// ---------------- Pentagon ----------------
const pentaPts = (R: number) => Array.from({ length: 5 }, (_, k) => { const a = Math.PI / 2 + (k * 2 * Math.PI) / 5; return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R); });
const ringGeo = (Ro: number, Ri: number, h: number) => { const s = new THREE.Shape(pentaPts(Ro)); s.holes.push(new THREE.Path(pentaPts(Ri).reverse()));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; };
export const PENT = { t0: 139.0, t1: 154.3, imp: 142.25 };
const PentWorld: React.FC<{ t: number; cam: CamKey[] }> = ({ t, cam }) => {
  const tex = useTex();
  const rings = useMemo(() => { const out: THREE.BufferGeometry[] = []; let R = 23.8; for (let i = 0; i < 5; i++) { const w = i === 0 ? 3.0 : 2.3; out.push(ringGeo(R, R - w, i === 0 ? 2.4 : 2.5)); R -= w + 0.55; } return out; }, []);
  const wallTex = useMemo(() => { const [c, g] = mkCanvas(512, 64); g.fillStyle = "#cfc6b4"; g.fillRect(0, 0, 512, 64);
    for (let r = 0; r < 5; r++) for (let x = 2; x < 512; x += 7) { g.fillStyle = "rgba(45,50,58,0.8)"; g.fillRect(x, 6 + r * 11.5, 4, 6.5); }
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(0.5, 0.42); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);
  const n = new THREE.Vector3(Math.cos((198 * Math.PI) / 180), 0, -Math.sin((198 * Math.PI) / 180)); // west face normal (shape y -> world -z)
  const ap = 23.8 * Math.cos(Math.PI / 5); const I = n.clone().multiplyScalar(ap); I.y = 1.0;
  const imp: Impact = { tower: "N", t: PENT.imp, floor: 0, from: [-150, 3.2, I.z + 34], face: [n.x, n.z], exit: [-n.x, 0.15, -n.z], flight: "AA77" };
  const fire: Pt[] = [], smoke: Pt[] = [];
  // fireball (custom origin) + plume
  const a = t - PENT.imp;
  if (a >= 0) {
    for (let i = 0; i < 46; i++) { const r1 = random(`pf${i}`), r2 = random(`pg${i}`), r3 = random(`ph${i}`);
      const dir = new THREE.Vector3(n.x * (0.6 + r3) + (r1 - 0.5) * 1.6, 0.25 + r2 * 0.9, n.z * (0.6 + r3) + (random(`pk${i}`) - 0.5) * 1.6).normalize();
      const k = 1 - Math.exp(-a * 2.4); const reach = 6 + r3 * 10; const pos = I.clone().add(dir.multiplyScalar(reach * k)); pos.y += a * a * 0.3;
      const life = 1.4 + r2 * 1.8; const heat = interpolate(a, [0, life], [1, 0], CL); const s = 2.5 + k * (6 + r1 * 5);
      if (heat > 0.02) fire.push({ p: [pos.x, pos.y, pos.z], s, o: interpolate(a, [0, 0.06, life], [0, 1, 0], CL) * 0.55, c: new THREE.Color(1, 0.45 + 0.45 * heat, 0.12 + 0.5 * heat * heat), tx: 0, rot: r1 * 6 });
      smoke.push({ p: [pos.x, pos.y + a * 0.9, pos.z], s: s * 1.2 + a * 1.4, o: interpolate(a, [0.3, 1.2, 9, 12], [0, 0.85, 0.75, 0.5], CL), c: new THREE.Color().setRGB(0.08 + 0.2 * heat, 0.06, 0.05), tx: (i % 2) as 0 | 1, rot: r2 * 6 }); }
    smokeColumn(new THREE.Vector3(I.x * 0.9, 2.2, I.z * 0.9), PENT.imp + 0.5, t, 1e9, "pent", smoke, 70, 14, 7);
  }
  const lot = (x: number, z: number, w: number, d: number, r: number) => <mesh position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, r]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#8d8a84" roughness={1} /></mesh>;
  return <>
    <Cam t={t} keys={cam} shakes={[PENT.imp]} />
    <Sun />
    <primitive attach="background" object={tex.sky} />
    <fog attach="fog" args={["#b9c9d6", 140, 600]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[4000, 4000]} /><meshStandardMaterial color="#5f6e45" roughness={1} /></mesh>
    {lot(30, 22, 34, 26, 0.3)}{lot(-6, 40, 40, 18, -0.1)}{lot(34, -22, 30, 22, -0.4)}
    <mesh position={[-34, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0.32]}><planeGeometry args={[5, 300]} /><meshStandardMaterial color="#47474a" roughness={0.9} /></mesh>
    {Array.from({ length: 90 }, (_, i) => { const x = -60 + random(`tx${i}`) * 140, z = -70 + random(`tz${i}`) * 140; if (Math.hypot(x, z) < 34) return null;
      return <mesh key={i} position={[x, 1.0, z]} castShadow><sphereGeometry args={[1.1 + random(`ts${i}`) * 0.8, 8, 6]} /><meshStandardMaterial color="#3e4a2c" roughness={1} /></mesh>; })}
    {rings.map((g, i) => <mesh key={i} geometry={g} castShadow receiveShadow material={[new THREE.MeshStandardMaterial({ color: "#5e6266", roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: wallTex, color: "#e6dece", roughness: 0.85 })]} />)}
    {a >= 0 ? <group position={[I.x, 1.2, I.z]} rotation={[0, Math.atan2(n.x, n.z), 0]}>
      <mesh position={[0, 0, 0.06]}><planeGeometry args={[9, 2.2]} /><meshBasicMaterial color="#160f0b" transparent opacity={0.9} /></mesh>
      <mesh position={[0, 0.1, 0.1]}><planeGeometry args={[8 * (0.8 + 0.2 * Math.sin(t * 9)), 1.4]} /><meshBasicMaterial map={tex.fire} color="#ff8f3a" transparent blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <pointLight intensity={interpolate(a, [0, 0.1, 2, 4], [0, 300, 40, 25], CL)} distance={60} color="#ff9a4a" position={[0, 2, 3]} />
    </group> : null}
    <FlightTo t={t} tImp={PENT.imp} from={new THREE.Vector3(...imp.from)} to={I.clone().add(n.clone().multiplyScalar(0.4))} dur={3.2} livery="AA" bank={-0.08} />
    <Sprites list={smoke} tex={tex} /><Sprites list={fire} tex={tex} fire additive />
  </>;
};
// the Flight component aims at a tower face; for the Pentagon we override the end point via a tiny wrapper
const FlightTo: React.FC<{ t: number; tImp: number; from: THREE.Vector3; to: THREE.Vector3; dur: number; livery: "AA" | "UA"; bank?: number }> = ({ t, tImp, from, to, dur, livery, bank = 0 }) => {
  if (t < tImp - dur || t >= tImp) return null; const u = interpolate(t, [tImp - dur, tImp], [0, 1], CL);
  const pos = new THREE.Vector3().lerpVectors(from, to, u); const dir = to.clone().sub(from).normalize();
  return <group position={pos} rotation={[0, Math.atan2(dir.x, dir.z), 0]}><group rotation={[-Math.asin(dir.y), 0, bank]}><Airliner livery={livery} /></group></group>;
};
void FlightTo;

// ---------------- shell: grade, grain, fades ----------------
const Shell: React.FC<{ t0: number; t1: number; children: React.ReactNode }> = ({ t0, t1, children }) => {
  const { width, height } = useVideoConfig(); const f = useCurrentFrame(); const dur = (t1 - t0) * FPS;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "saturate(0.95) contrast(1.06)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 36, near: 0.5, far: 1400, position: [60, 40, -60] }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.38) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.09, backgroundImage: `url(${staticFile(`grain${f % 4}.png`)})`, backgroundSize: "cover", mixBlendMode: "overlay" }} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 8, dur - 8, dur], [0.0, 0, 0, 0.0], CL) }} />
  </AbsoluteFill>;
};

// ---------------- the four scenes ----------------
export const SCENES = {
  s1: { t0: 116.0, t1: 127.6, cam: [
    { t: 116.0, a: -0.95, r: 110, h: 52, ty: 28 }, { t: 118.2, a: -0.82, r: 82, h: 46, ty: 33 }, { t: 121.5, a: -0.74, r: 70, h: 42, ty: 34 }, { t: 127.6, a: -0.55, r: 78, h: 40, ty: 30 }],
    impacts: [IMP_N], collapses: [] } as WtcCfg,
  s2: { t0: 127.6, t1: 138.9, cam: [
    { t: 127.6, a: 1.78, r: 106, h: 34, ty: 28 }, { t: 131.5, a: 1.62, r: 88, h: 33, ty: 31 }, { t: 134.0, a: 1.56, r: 84, h: 32, ty: 31 }, { t: 138.9, a: 1.42, r: 100, h: 34, ty: 27 }],
    impacts: [{ ...IMP_N, t: 118.35 - 60 * 17 / 60 * 0 - 0.0 }, IMP_S], collapses: [] } as WtcCfg,
  s4: { t0: 232.0, t1: 251.2, cam: [
    { t: 232.0, a: -0.55, r: 100, h: 52, ty: 26 }, { t: 239.5, a: -0.66, r: 88, h: 48, ty: 25 }, { t: 245.0, a: -0.74, r: 90, h: 46, ty: 20 }, { t: 251.2, a: -0.86, r: 104, h: 48, ty: 14 }],
    impacts: [IMP_N, IMP_S], collapses: [{ tower: "S", t: 241.0, dur: 5.5, tilt: [0.32, 0.12] }, { tower: "N", t: 247.0, dur: 5.0, tilt: [0.04, -0.03] }], showFlights: false } as WtcCfg,
};
// scene 1/4 show smoke already well established in s4: shift impact clocks so the plumes look ~1 hour old
const aged = (cfg: WtcCfg): WtcCfg => cfg === SCENES.s4 ? { ...cfg, impacts: cfg.impacts.map((i) => ({ ...i, t: i.t - 0.0 })) } : cfg;

const WtcComp: React.FC<{ cfg: WtcCfg }> = ({ cfg }) => { const f = useCurrentFrame(); const t = cfg.t0 + f / FPS;
  return <Shell t0={cfg.t0} t1={cfg.t1}><WtcWorld cfg={aged(cfg)} t={t} /></Shell>; };
export const Sky3D_S1: React.FC = () => <WtcComp cfg={SCENES.s1} />;
export const Sky3D_S2: React.FC = () => <WtcComp cfg={SCENES.s2} />;
export const Sky3D_S4: React.FC = () => <WtcComp cfg={SCENES.s4} />;
export const PENT_CAM: CamKey[] = [
  { t: 139.0, a: -2.75, r: 95, h: 34, tx: 0, ty: 0, tz: 0 }, { t: 142.1, a: -2.6, r: 72, h: 24, tx: -8, ty: 1, tz: 4 }, { t: 146.0, a: -2.5, r: 70, h: 26, tx: -8, ty: 4, tz: 4 }, { t: 154.3, a: -2.25, r: 92, h: 34, tx: -4, ty: 6, tz: 2 }];
export const Sky3D_S3: React.FC = () => { const f = useCurrentFrame(); const t = PENT.t0 + f / FPS;
  return <Shell t0={PENT.t0} t1={PENT.t1}><PentWorld t={t} cam={PENT_CAM} /></Shell>; };
export const SKY_FRAMES = { s1: Math.round((SCENES.s1.t1 - SCENES.s1.t0) * FPS), s2: Math.round((SCENES.s2.t1 - SCENES.s2.t0) * FPS), s3: Math.round((PENT.t1 - PENT.t0) * FPS), s4: Math.round((SCENES.s4.t1 - SCENES.s4.t0) * FPS) };

// ---------------- trailer angles ----------------
const v3 = (v: THREE.Vector3) => [v.x, v.y, v.z] as [number, number, number];
const COLS: Collapse[] = [{ tower: "S", t: 241.0, dur: 5.5, tilt: [0.32, 0.12] }, { tower: "N", t: 247.0, dur: 5.0, tilt: [0.04, -0.03] }];
export const TRAILER: Record<string, WtcCfg> = {
  // N1: airliner screams past the lens, camera whips after it into the South Tower impact
  n1: { t0: 129.7, t1: 133.0, cam: [], impacts: [IMP_N, IMP_S], collapses: [], camFn: (t) => {
    const a = new THREE.Vector3(...IMP_S.from), b = flightPos(IMP_S, IMP_S.t).end; const dir = b.clone().sub(a).normalize(); const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const P = a.clone().lerp(b, 0.62).add(side.multiplyScalar(3.2)).add(new THREE.Vector3(0, -1.1, 0));
    const look = t < IMP_S.t ? flightPos(IMP_S, t).p : flightPos(IMP_S, IMP_S.t).end.clone().add(new THREE.Vector3(0, (t - IMP_S.t) * 1.2, 0));
    return { p: v3(P), l: v3(look), fov: 46 }; } },
  // N2: cockpit-style POV over the Hudson, ends a split second before the North Tower
  n2: { t0: 115.2, t1: 118.25, cam: [], impacts: [IMP_N], collapses: [], showFlights: false, camFn: (t) => {
    const { p, end } = flightPos(IMP_N, t); const ahead = flightPos(IMP_N, t + 0.4).p; const k = Math.max(0, (t - 115.2) / 3);
    return { p: [p.x + Math.sin(t * 13) * 0.04 * k, p.y + 0.35 + Math.sin(t * 17) * 0.05 * k, p.z], l: v3(ahead.lerp(end, 0.5)), fov: 58 }; } },
  // N3: street-level low angle, North Tower impact overhead
  n3: { t0: 116.6, t1: 120.4, cam: [], impacts: [IMP_N], collapses: [], camFn: (t) => ({ p: [12.5, 1.7, -6.5], l: [0, 33 + Math.min(3, Math.max(0, t - 118.35)) * 0.6, -2], fov: 60 }) },
  // N4: dust wall rolling down a street canyon toward the lens
  n4: { t0: 243.4, t1: 247.9, cam: [], impacts: [IMP_N, IMP_S], collapses: COLS, showFlights: false, camFn: (t) => ({ p: [-30, 2.6, 12], l: [6, 9 + (t - 243.4) * 0.9, 6], fov: 50 }) },
  // N5: slow orbit around both burning towers
  n5: { t0: 233.0, t1: 236.2, cam: [{ t: 233.0, a: -0.15, r: 62, h: 30, ty: 30 }, { t: 236.2, a: 0.45, r: 56, h: 32, ty: 31 }], impacts: [IMP_N, IMP_S], collapses: [], showFlights: false },
};
const TrailerComp: React.FC<{ k: string }> = ({ k }) => { const cfg = TRAILER[k]; const f = useCurrentFrame(); const t = cfg.t0 + f / FPS;
  return <Shell t0={cfg.t0} t1={cfg.t1}><WtcWorld cfg={cfg} t={t} /></Shell>; };
export const TrN1: React.FC = () => <TrailerComp k="n1" />; export const TrN2: React.FC = () => <TrailerComp k="n2" />;
export const TrN3: React.FC = () => <TrailerComp k="n3" />; export const TrN4: React.FC = () => <TrailerComp k="n4" />; export const TrN5: React.FC = () => <TrailerComp k="n5" />;
export const TR_FRAMES = Object.fromEntries(Object.entries(TRAILER).map(([k, c]) => [k, Math.round((c.t1 - c.t0) * FPS)]));
