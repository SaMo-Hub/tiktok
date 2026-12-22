// Entrée réduite de « La fille qui arrête la pluie » (v16). N'édite pas src/index.ts.
// Rendu : ../../node_modules/.bin/remotion render src/index-v16.tsx FillePluie out/t4/fillePluie/x.mp4 --concurrency=1 --frames=0-N
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_FILLEPLUIE, FillePluie, N_RELECTURE_FILLEPLUIE, RelectureFillePluie} from "./t4/FillePluie";
const RootV16: React.FC = () => (<>
	<Composition id="FillePluie" component={FillePluie} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_FILLEPLUIE * 30)} />
	<Composition id="RelectureFillePluie" component={RelectureFillePluie} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_FILLEPLUIE} defaultProps={{}} />
</>);
registerRoot(RootV16);
