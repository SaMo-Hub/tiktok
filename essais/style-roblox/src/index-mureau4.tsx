// Entrée de rendu réduite pour « Le mur d'eau » partie 4 (v14, 21/12/2026).
// Rendu : ../../node_modules/.bin/remotion render src/index-mureau4.tsx MurEauP4 out/t4/mureau/p4/x.mp4 --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_MUREAU_P4, MurEauP4, N_RELECTURE_MUREAU_P4, RelectureMurEauP4} from "./t4/MurEauP4";
const RootMurEauP4: React.FC = () => (<>
	<Composition id="MurEauP4" component={MurEauP4} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MUREAU_P4 * 30)} />
	<Composition id="RelectureMurEauP4" component={RelectureMurEauP4} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MUREAU_P4} />
</>);
registerRoot(RootMurEauP4);
