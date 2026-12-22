// Entrée de rendu réduite pour les décors et effets de « La fille qui arrête la pluie » (v16, 22/12/2026) : seulement `TestFillePluie`,
// indépendante des épisodes en cours dans d'autres sessions (n'édite pas src/index.ts).
// Rendu : remotion render src/index-v16-decor.tsx TestFillePluie out/t4/fillePluie/decor-brut --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_FP, TestFillePluie} from "./t4/TestFillePluie";
const RootV16Decor: React.FC = () => <Composition id="TestFillePluie" component={TestFillePluie} width={1080} height={1920} fps={30} durationInFrames={N_TEST_FP} />;
registerRoot(RootV16Decor);
