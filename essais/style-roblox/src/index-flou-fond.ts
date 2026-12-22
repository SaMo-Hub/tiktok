// Entrée de rendu réduite pour le contrôle de `flouFond` (Eclairage4, 21/12/2026), indépendante des épisodes en cours.
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_FLOU_FOND, TestFlouFond} from "./t4/TestFlouFond";
const RootFF: React.FC = () => React.createElement(Composition, {id: "TestFlouFond", component: TestFlouFond, width: 1080, height: 1920, fps: 30, durationInFrames: N_TEST_FLOU_FOND, defaultProps: {}});
registerRoot(RootFF);
