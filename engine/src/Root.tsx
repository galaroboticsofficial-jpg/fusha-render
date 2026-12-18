import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
import { MapStyles } from "./selftest/MapStyles";
import { Falklands1982, DURATION as FALK_DUR } from "./videos/_example-falklands-1982/World";
import { OpenerA, OpenerB, OpenerC } from "./videos/september-11-2001/ChoiceOpener";
import { Sept11Part1, PART1_END } from "./videos/september-11-2001/Part1";
import { NePlate, UsPlate, NE_W, NE_H, US_W, US_H } from "./videos/september-11-2001/Plates";
import { Sept11Part2, Sept11Part2_720, PART2_FRAMES } from "./videos/september-11-2001/Part2";
import { Sept11Part3_720, PART3_FRAMES } from "./videos/september-11-2001/Part3";
import { Wtc3DTest, WTC3D_FRAMES } from "./videos/september-11-2001/Wtc3D";
import { Sky3D_S1, Sky3D_S2, Sky3D_S3, Sky3D_S4, SKY_FRAMES } from "./videos/september-11-2001/Sky3D";
import { TrN1, TrN2, TrN3, TrN4, TrN5, TR_FRAMES } from "./videos/september-11-2001/Sky3D";
import { Oct7MePlate, ME_W, ME_H } from "./videos/october-7/Plate";
import { Oct7Map, Oct7Map720, MAP_DUR } from "./videos/october-7/MapScene";
import { Oct7Overlay720, OV_DUR } from "./videos/october-7/Overlay";
import { WMap1_720, M1_DUR, WMap2_720, M2_DUR, WMap3A_720, M3A_DUR, WMap3B_720, M3B_DUR, W1Ov720, W1_OV_DUR, WMap1s_720, M1S_DUR, W1Ov2_720, WMapG_720, WMapR_720, MG_DUR, MR_DUR, P2Ov_720, P2_OV_DUR, WMapH_720, MH_DUR, P3Ov_720, P3_OV_DUR } from "./videos/october-7/W1";
import { Oct7GazaPlate, GZ_W, GZ_H, Oct7MapKib720, KIB_DUR, Oct7MapNorth720, NORTH_DUR, Oct7MapSpread720, SPREAD_DUR, Oct7P1Ov720, P1_OV_DUR } from "./videos/october-7/P1";
// VIDEO-REGISTRY: add one <Composition> per video (id = slug in PascalCase, duration from its timeline.json).
// Videos render MUTED; the studio mix is muxed afterwards (tools/mix_studio.py + ffmpeg), so audio fixes never need a re-render.
export const Root: React.FC = () => <>
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="MapStyles" component={MapStyles} width={1920} height={1080} fps={30} durationInFrames={180} />
  <Composition id="ExampleFalklands1982" component={Falklands1982} width={1920} height={1080} fps={30} durationInFrames={FALK_DUR} />
  <Composition id="OpenerA" component={OpenerA} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="OpenerB" component={OpenerB} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="OpenerC" component={OpenerC} width={1920} height={1080} fps={30} durationInFrames={120} />
  <Composition id="Sept11Part1" component={Sept11Part1} width={1920} height={1080} fps={30} durationInFrames={Math.round(PART1_END * 30)} />
  <Composition id="NePlate" component={NePlate} width={NE_W} height={NE_H} fps={30} durationInFrames={1} />
  <Composition id="UsPlate" component={UsPlate} width={US_W} height={US_H} fps={30} durationInFrames={1} />
  <Composition id="Sept11Part2" component={Sept11Part2} width={1920} height={1080} fps={30} durationInFrames={PART2_FRAMES} />
  <Composition id="Sept11Part2720" component={Sept11Part2_720} width={1280} height={720} fps={30} durationInFrames={PART2_FRAMES} />
  <Composition id="Sept11Part3720" component={Sept11Part3_720} width={1280} height={720} fps={30} durationInFrames={PART3_FRAMES} />
  <Composition id="Wtc3DTest" component={Wtc3DTest} width={1280} height={720} fps={30} durationInFrames={WTC3D_FRAMES} />
  <Composition id="Sky3DS1" component={Sky3D_S1} width={1280} height={720} fps={30} durationInFrames={SKY_FRAMES.s1} />
  <Composition id="Sky3DS2" component={Sky3D_S2} width={1280} height={720} fps={30} durationInFrames={SKY_FRAMES.s2} />
  <Composition id="Sky3DS3" component={Sky3D_S3} width={1280} height={720} fps={30} durationInFrames={SKY_FRAMES.s3} />
  <Composition id="Sky3DS4" component={Sky3D_S4} width={1280} height={720} fps={30} durationInFrames={SKY_FRAMES.s4} />
  <Composition id="TrN1" component={TrN1} width={1920} height={1080} fps={30} durationInFrames={TR_FRAMES.n1} />
  <Composition id="TrN2" component={TrN2} width={1920} height={1080} fps={30} durationInFrames={TR_FRAMES.n2} />
  <Composition id="TrN3" component={TrN3} width={1920} height={1080} fps={30} durationInFrames={TR_FRAMES.n3} />
  <Composition id="TrN4" component={TrN4} width={1920} height={1080} fps={30} durationInFrames={TR_FRAMES.n4} />
  <Composition id="TrN5" component={TrN5} width={1920} height={1080} fps={30} durationInFrames={TR_FRAMES.n5} />
  <Composition id="Oct7MePlate" component={Oct7MePlate} width={ME_W} height={ME_H} fps={30} durationInFrames={1} />
  <Composition id="Oct7Map" component={Oct7Map} width={1920} height={1080} fps={30} durationInFrames={Math.round(MAP_DUR * 30)} />
  <Composition id="Oct7Map720" component={Oct7Map720} width={1280} height={720} fps={30} durationInFrames={Math.round(MAP_DUR * 30)} />
  <Composition id="Oct7Overlay720" component={Oct7Overlay720} width={1280} height={720} fps={30} durationInFrames={Math.round(OV_DUR * 30)} />
  <Composition id="Oct7GazaPlate" component={Oct7GazaPlate} width={GZ_W} height={GZ_H} fps={30} durationInFrames={1} />
  <Composition id="Oct7MapKib720" component={Oct7MapKib720} width={1280} height={720} fps={30} durationInFrames={Math.round(KIB_DUR * 30)} />
  <Composition id="Oct7MapNorth720" component={Oct7MapNorth720} width={1280} height={720} fps={30} durationInFrames={Math.round(NORTH_DUR * 30)} />
  <Composition id="Oct7MapSpread720" component={Oct7MapSpread720} width={1280} height={720} fps={30} durationInFrames={Math.round(SPREAD_DUR * 30)} />
  <Composition id="Oct7P1Ov720" component={Oct7P1Ov720} width={1280} height={720} fps={30} durationInFrames={Math.round(P1_OV_DUR * 30)} />
  <Composition id="WMap1" component={WMap1_720} width={1280} height={720} fps={30} durationInFrames={Math.round(M1_DUR * 30)} />
  <Composition id="WMap2" component={WMap2_720} width={1280} height={720} fps={30} durationInFrames={Math.round(M2_DUR * 30)} />
  <Composition id="WMap3A" component={WMap3A_720} width={1280} height={720} fps={30} durationInFrames={Math.round(M3A_DUR * 30)} />
  <Composition id="WMap3B" component={WMap3B_720} width={1280} height={720} fps={30} durationInFrames={Math.round(M3B_DUR * 30)} />
  <Composition id="W1Ov" component={W1Ov720} width={1280} height={720} fps={30} durationInFrames={Math.round(W1_OV_DUR * 30)} />
  <Composition id="WMap1s" component={WMap1s_720} width={1280} height={720} fps={30} durationInFrames={Math.round(M1S_DUR * 30)} />
  <Composition id="W1Ov2" component={W1Ov2_720} width={1280} height={720} fps={30} durationInFrames={Math.round(W1_OV_DUR * 30)} />
  <Composition id="WMapG" component={WMapG_720} width={1280} height={720} fps={30} durationInFrames={Math.round(MG_DUR * 30)} />
  <Composition id="WMapR" component={WMapR_720} width={1280} height={720} fps={30} durationInFrames={Math.round(MR_DUR * 30)} />
  <Composition id="P2Ov" component={P2Ov_720} width={1280} height={720} fps={30} durationInFrames={Math.round(P2_OV_DUR * 30)} />
  <Composition id="WMapH" component={WMapH_720} width={1280} height={720} fps={30} durationInFrames={Math.round(MH_DUR * 30)} />
  <Composition id="P3Ov" component={P3Ov_720} width={1280} height={720} fps={30} durationInFrames={Math.round(P3_OV_DUR * 30)} />
</>;
