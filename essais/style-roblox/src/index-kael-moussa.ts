// Entrée de rendu réduite pour l'essai « style Moussa City » sur Kael (21/12/2026), indépendante des épisodes en cours.
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_KAEL_MC, TestKaelMoussa} from "./t4/TestKaelMoussa";
const RootKM: React.FC = () => React.createElement(Composition, {id: "TestKaelMoussa", component: TestKaelMoussa, width: 1080, height: 1920, fps: 30, durationInFrames: N_TEST_KAEL_MC, defaultProps: {}});
registerRoot(RootKM);
