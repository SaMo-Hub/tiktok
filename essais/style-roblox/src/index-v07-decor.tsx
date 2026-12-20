// Entrée de rendu réduite pour le décor de « La minute grise » (v07, 19/12/2026) : seulement `TestMinuteGrise`, pour ne pas dépendre
// des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : remotion render src/index-v07-decor.tsx TestMinuteGrise out/t4/minute/decor-brut --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_MG, TestMinuteGrise} from "./t4/TestMinuteGrise";
const RootV07Decor: React.FC = () => <Composition id="TestMinuteGrise" component={TestMinuteGrise} width={1080} height={1920} fps={30} durationInFrames={N_TEST_MG} />;
registerRoot(RootV07Decor);
