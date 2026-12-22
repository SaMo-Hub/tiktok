// Entrée de rendu réduite pour l'essai « style Moussa City », héros de jour (21/12/2026), indépendante des épisodes en cours.
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_HJ, TestHerosJour} from "./t4/TestHerosJour";
const RootHJ: React.FC = () => React.createElement(Composition, {id: "TestHerosJour", component: TestHerosJour, width: 1080, height: 1920, fps: 30, durationInFrames: N_TEST_HJ, defaultProps: {}});
registerRoot(RootHJ);
