// Entrée de rendu réduite pour les références de « Costard blanc » cb01 (tenues, décors, objets ; 21/12/2026), sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-cb01.tsx TestCostard out/t4/cb01/vues --sequence --image-format=jpeg --concurrency=1
//         ../../node_modules/.bin/remotion render src/index-cb01.tsx FicheCostard out/t4/cb01/fiche --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheCostard, N_FICHE_CB, N_TEST_CB, TestCostard} from "./t4/TestCostard";
import {CostardMillion, DUREE_MILLION_FRAMES, N_RELECTURE_MILLION, RelectureMillion} from "./t4/CostardMillion";
const RootCB: React.FC = () => (<>
	<Composition id="TestCostard" component={TestCostard} width={1080} height={1920} fps={30} durationInFrames={N_TEST_CB} defaultProps={{}} />
	<Composition id="FicheCostard" component={FicheCostard} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_CB} />
	<Composition id="MillionCB" component={CostardMillion} width={1080} height={1920} fps={30} durationInFrames={DUREE_MILLION_FRAMES} />
	<Composition id="RelectureMillionCB" component={RelectureMillion} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MILLION} defaultProps={{}} />
</>);
registerRoot(RootCB);
