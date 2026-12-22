// Essai de fluidité (21/12/2026). Une composition « 60 i/s + flou » se déclare À 120 i/s avec des durées en secondes × fps ;
// tout le code lit le temps par useVideoConfig().fps (t = image / fps). Rendu : outils/rendu60_flou.sh src/index-fluidite.ts E120 out.mp4
// (FRAMES="4560-5279" pour un extrait 38-44 s : 38 × 120 → 44 × 120 − 1). Les F30/F60/F120 sont l'essai d'origine (RelectureDV3 en mode pas).
import React from "react";
import {Composition, registerRoot} from "remotion";
import {RelectureDV3} from "./t4/DeuxiemeVieP3";
import {Extrait120} from "./t4/DeuxiemeVieP3Fluide";
const mk = (fps: number) => () => React.createElement(RelectureDV3, {pas: 1 / fps, sansTexte: true});
const R: React.FC = () => React.createElement(React.Fragment, null,
	[30, 60, 120].map((fps) => React.createElement(Composition, {key: fps, id: "F" + fps, component: mk(fps), width: 1080, height: 1920, fps, durationInFrames: 45 * fps})),
	React.createElement(Composition, {id: "E120", component: Extrait120, width: 1080, height: 1920, fps: 120, durationInFrames: Math.round(81 * 120)}));
registerRoot(R);
