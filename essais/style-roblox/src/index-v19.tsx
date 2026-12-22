// Entrée de rendu réduite de « La maison la plus haute » partie 1 (v19, 22/12/2026) : l'épisode et sa relecture. N'édite pas src/index.ts.
// Rendu : ../../node_modules/.bin/remotion render src/index-v19.tsx MaisonHaute out/t4/maisonHaute/x.mp4 --concurrency=1 --frames=0-N
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_MAISONHAUTE, MaisonHaute, N_RELECTURE_MAISONHAUTE, RelectureMaisonHaute} from "./t4/MaisonHaute";
const RootV19: React.FC = () => (<>
	<Composition id="MaisonHaute" component={MaisonHaute} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MAISONHAUTE * 30)} />
	<Composition id="RelectureMaisonHaute" component={RelectureMaisonHaute} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MAISONHAUTE} defaultProps={{}} />
</>);
registerRoot(RootV19);
