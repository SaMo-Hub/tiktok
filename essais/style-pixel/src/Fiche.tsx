// Planche de contrôle du personnage : une vue par image (face, dos, profil, gros plans des expressions).
// Rendu : remotion render src/index.ts Fiche out/fiche --sequence --image-format=png
import React from "react";
import {useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Ambiance, Cam} from "./Monde";
import {Perso, Pose, TETE_Y} from "./Perso";
import {sable} from "./tex";

const corps = (pos: Cam["pos"]): Cam => ({pos, cible: [0, 0.86, 0], fov: 36});
const visage = (x: number, z = 0.85): Cam => ({pos: [x, TETE_Y + 0.02, z], cible: [0, TETE_Y - 0.01, 0], fov: 30});

const VUES: {cam: Cam; pose?: Partial<Pose>; t?: number}[] = [
  {cam: corps([1.0, 1.05, 2.9]), pose: {gestes: [["hanches", 1]]}},
  {cam: corps([0.8, 1.05, 2.9]), pose: {gestes: [["index", 1]], parle: true}},
  {cam: corps([0.6, 1.05, 2.9]), pose: {gestes: [["haussement", 1]], expr: "gene"}},
  {cam: corps([1.0, 1.05, 2.9]), pose: {gestes: [["menton", 1]], teteZ: 0.12}},
  {cam: corps([1.4, 1.05, 2.7]), pose: {gestes: [["montre", 1]], expr: "content", teteY: -0.3}},
  {cam: corps([0.6, 1.05, 2.9]), pose: {gestes: [["surprise", 1]], expr: "surpris"}},
  {cam: corps([3.0, 1.0, 0.3]), pose: {marche: Math.PI / 2}},
  {cam: corps([1.6, 1.05, 2.6]), pose: {marche: -Math.PI / 2}},
  {cam: visage(0.12), pose: {parle: true}, t: 0.1},
  {cam: corps([-1.3, 1.2, -2.6]), pose: {gestes: [["hanches", 1]]}},
];
export const FICHE_N = VUES.length;

export const Fiche: React.FC = () => {
  const v = VUES[useCurrentFrame()];
  return (
    <ThreeCanvas width={1080} height={1920} shadows="variance" flat dpr={1} camera={{fov: 36, near: 0.05, far: 400, position: [0, 1, 3]}}>
      <Ambiance cam={v.cam} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshLambertMaterial map={sable([40, 40])} />
      </mesh>
      <Perso pose={{pos: [0, 0, 0], ry: 0, expr: "normal", ...v.pose}} t={v.t ?? 1.3} />
    </ThreeCanvas>
  );
};
