// Entrée de rendu réduite pour les décors et objets de « La main vide » (a54, Anime Cube, 22/12/2026) : banc TestMainVide, sans dépendre
// des épisodes en cours dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-decors.tsx TestMainVide out/t4/main-vide/vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_MV, TestMainVide} from "./t4/TestMainVide";
const RootMV: React.FC = () => (<>
	<Composition id="TestMainVide" component={TestMainVide} width={1080} height={1920} fps={30} durationInFrames={N_TEST_MV} defaultProps={{}} />
</>);
registerRoot(RootMV);
