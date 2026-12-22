// Entrée de rendu de l'essai « lumière douce » (22/12/2026), indépendante des épisodes en cours.
//   ../../outils/silence.sh ../../node_modules/.bin/remotion still src/index-essai-doux.ts EssaiDouxA out/t4/essai-doux/a.png --props='{"n":96}'
import React from "react";
import {Composition, registerRoot} from "remotion";
import {EssaiDouxA, EssaiDouxBouches, EssaiDouxCoiffes, EssaiDouxControle, EssaiDouxExpr, EssaiDouxPersos, EssaiDouxPropre, EssaiDouxYeux, N_VUES} from "./t4/EssaiDoux";
import {EssaiDouxReleve, EssaiDouxYeuxPlat} from "./t4/EssaiDouxYeux";
const C = (id: string, component: React.FC, n: number, fps = 30) => React.createElement(Composition, {key: id, id, component, width: 1080, height: 1920, fps, durationInFrames: n});
const R: React.FC = () => React.createElement(React.Fragment, null, C("EssaiDouxA", EssaiDouxA, 30), C("EssaiDouxA60", EssaiDouxA, 60, 60), C("EssaiDouxExpr", EssaiDouxExpr, 12), C("EssaiDouxBouches", EssaiDouxBouches, 8), C("EssaiDouxCoiffes", EssaiDouxCoiffes, 25), C("EssaiDouxPropre", EssaiDouxPropre, 12), C("EssaiDouxPersos", EssaiDouxPersos, 28), C("EssaiDouxYeux", EssaiDouxYeux, 12), C("EssaiDouxReleve", EssaiDouxReleve, 1), C("EssaiDouxYeuxPlat", EssaiDouxYeuxPlat, 1), C("EssaiDouxControle", EssaiDouxControle, N_VUES));
registerRoot(R);
