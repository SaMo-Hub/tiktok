// Entrée de rendu réduite pour les décors « ville » de « Dix pas » (a55, Anime Cube, 22/12/2026) : banc TestDixPasVille, sans dépendre
// des épisodes en cours dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-ville.tsx TestDixPasVille out/t4/dix-pas/ville-vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_DPV, TestDixPasVille, TestDixPasVille540} from "./t4/TestDixPasVille";
const RootDPV: React.FC = () => (<>
	<Composition id="TestDixPasVille" component={TestDixPasVille} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DPV} defaultProps={{}} />
	<Composition id="TestDixPasVille540" component={TestDixPasVille540} width={540} height={960} fps={30} durationInFrames={N_TEST_DPV} defaultProps={{}} />
</>);
registerRoot(RootDPV);
