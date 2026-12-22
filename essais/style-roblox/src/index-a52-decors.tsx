// Entrée de rendu réduite pour les décors et objets de « Le Roi Démon » (a52, Anime Cube, 21/12/2026) : banc TestRoiDemon, sans
// dépendre des épisodes en cours dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-a52-decors.tsx TestRoiDemon out/t4/roi-demon/vues --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {N_TEST_RD, TestRoiDemon} from "./t4/TestRoiDemon";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const RootRD: React.FC = () => (<>
	<Composition id="TestRoiDemon" component={TestRoiDemon} width={1080} height={1920} fps={30} durationInFrames={N_TEST_RD} defaultProps={{}} />
</>);
registerRoot(RootRD);
