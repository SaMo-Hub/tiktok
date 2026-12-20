// Comparaison avec la référence : une vue par image, cadrée comme les plans de la vidéo d'origine.
// Rendu : remotion render src/index.ts Comparaison out/comparaison --sequence --image-format=png
import React from "react";
import {useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Ambiance, Cam} from "./Monde";
import {Etalon, PoseEtalon} from "./Etalon";
import {sable} from "./tex";

/** Bras le long du corps (au repos, ils sont écartés de 19°). */
const BRAS_BAS: PoseEtalon["os"] = {"bras.L": [0, 0, -0.24], "bras.R": [0, 0, 0.24]};

export const VUES_COMPARAISON: {nom: string; cam: Cam; pose?: PoseEtalon}[] = [
  {nom: "visage", cam: {pos: [0.04, 1.46, 0.85], cible: [0, 1.4, 0], fov: 32}},
  {nom: "torse", cam: {pos: [-0.25, 1.22, 1.25], cible: [0, 1.05, 0], fov: 42}},
  {nom: "pied34", cam: {pos: [0.9, 1.05, 2.7], cible: [0, 0.8, 0], fov: 36}, pose: {os: {...BRAS_BAS, "bras.L": [0, 0.35, 0.7], "avantbras.L": [0, 0.2, -1.75], "main.L": [0, 0, 0.3]}}},
  {nom: "pied", cam: {pos: [0, 1.0, 3.1], cible: [0, 0.82, 0], fov: 36}},
  {nom: "dos", cam: {pos: [-0.5, 1.0, -2.6], cible: [0, 0.8, 0], fov: 36}},
  {nom: "tete34", cam: {pos: [0.5, 1.52, 0.62], cible: [0, 1.43, 0], fov: 34}, pose: {expr: "surpris"}},
];

export const Comparaison: React.FC = () => {
  const v = VUES_COMPARAISON[useCurrentFrame()];
  return (
    <ThreeCanvas width={1080} height={1920} shadows="variance" flat dpr={1} camera={{fov: 36, near: 0.05, far: 400, position: [0, 1, 3]}}>
      <Ambiance cam={v.cam} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshLambertMaterial map={sable([40, 40])} />
      </mesh>
      <Etalon pose={{os: BRAS_BAS, ...v.pose}} />
    </ThreeCanvas>
  );
};
