// Entrée de rendu réduite pour le décor de « Le jour et la nuit » (v18, 22/12/2026) : `TestJourNuit` (vues) et `CarteJourNuit` (plan 1a).
import React from "react";
import {Composition, registerRoot} from "remotion";
import {N_TEST_JN, TestJourNuit} from "./t4/TestJourNuit";
import {CarteJourNuit, DUREE_CARTE_JN} from "./t4/CarteJourNuit";
const RootV18Decor: React.FC = () => (<>
	<Composition id="TestJourNuit" component={TestJourNuit} width={1080} height={1920} fps={30} durationInFrames={N_TEST_JN} />
	<Composition id="CarteJourNuit" component={CarteJourNuit} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTE_JN * 30} />
</>);
registerRoot(RootV18Decor);
