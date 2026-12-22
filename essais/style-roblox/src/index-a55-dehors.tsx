// Entrée de rendu réduite pour les décors « dehors » et les objets de « Dix pas » (a55, Anime Cube, 22/12/2026) : banc TestDixPasDehors,
// sans dépendre des épisodes en cours dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-dehors.tsx TestDixPasDehors out/t4/dix-pas/vues-dehors --sequence --image-format=jpeg --concurrency=1 --timeout=180000
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_DPD, TestDixPasDehors} from "./t4/TestDixPasDehors";
const RootDPD: React.FC = () => (<>
	<Composition id="TestDixPasDehors" component={TestDixPasDehors} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DPD} defaultProps={{}} />
</>);
registerRoot(RootDPD);
