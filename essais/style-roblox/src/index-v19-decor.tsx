// Entrée de rendu réduite pour le décor de « La maison la plus haute » (v19, 22/12/2026) : seulement `TestMaisonHaute`, indépendante des
// épisodes en cours dans d'autres sessions (n'édite pas src/index.ts).
// Rendu : remotion render src/index-v19-decor.tsx TestMaisonHaute out/t4/maisonHaute/decor-brut --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_MH, TestMaisonHaute} from "./t4/TestMaisonHaute";
const RootV19Decor: React.FC = () => <Composition id="TestMaisonHaute" component={TestMaisonHaute} width={1080} height={1920} fps={30} durationInFrames={N_TEST_MH} />;
registerRoot(RootV19Decor);
