// Entrée de rendu réduite pour les décors et le sabre de « La lame rouge » (a43, Anime Cube, 20/12/2026) : banc TestLameRouge,
// sans dépendre des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-lame-rouge-decors.tsx TestLameRouge out/t4/lame-rouge/vues --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_LR, TestLameRouge} from "./t4/TestLameRouge";
const RootLR: React.FC = () => (<>
	<Composition id="TestLameRouge" component={TestLameRouge} width={1080} height={1920} fps={30} durationInFrames={N_TEST_LR} defaultProps={{}} />
</>);
registerRoot(RootLR);
