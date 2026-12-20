// Entrée de rendu de « La lame rouge » partie 1 (a43, Anime Cube, 20/12/2026), indépendante des autres épisodes.
// Rendu : ../../node_modules/.bin/remotion render src/index-lame-rouge.tsx LameRougeP1 <sortie> --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_TOTALE_LR1, LameRougeP1, N_RELECTURE_LR1, RelectureLR1} from "./t4/LameRougeP1";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
const RootLR1: React.FC = () => (<>
	<Composition id="LameRougeP1" component={LameRougeP1} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_LR1} defaultProps={{}} />
	<Composition id="RelectureLR1" component={RelectureLR1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LR1} defaultProps={{}} />
	<Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/a43-lame-rouge-p1/fond-carton.jpg", partie: 2, titre: "LA NUIT ROUGE"}} />
</>);
registerRoot(RootLR1);
