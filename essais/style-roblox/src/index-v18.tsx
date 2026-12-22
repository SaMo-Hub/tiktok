// Entrée de rendu réduite de « Le jour et la nuit » p1 (v18) : `JourNuit` et `RelectureJourNuit`. (src/index.ts n'est pas touché.)
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_JOUR_NUIT, JourNuit, N_RELECTURE_JN, RelectureJourNuit} from "./t4/JourNuit";
const RootV18: React.FC = () => (<>
	<Composition id="JourNuit" component={JourNuit} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_JOUR_NUIT * 30)} />
	<Composition id="RelectureJourNuit" component={RelectureJourNuit} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_JN} />
</>);
registerRoot(RootV18);
