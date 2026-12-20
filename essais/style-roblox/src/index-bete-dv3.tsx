// Entrée de rendu réduite de la fiche de la Bête des cendres et des décors de a30 (20/12/2026) : n'enregistre que `FicheBeteDV3`.
// Rendu : ../../node_modules/.bin/remotion render src/index-bete-dv3.tsx FicheBeteDV3 out/t4/dv3/fiche --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheBeteDV3, N_FICHE_BETE} from "./t4/FicheBeteDV3";
const RootBeteDV3: React.FC = () => (<>
	<Composition id="FicheBeteDV3" component={FicheBeteDV3} width={1080} height={1920} fps={30} durationInFrames={N_FICHE_BETE} />
</>);
registerRoot(RootBeteDV3);
