// Entrée de rendu réduite pour « La nuit des cendres » (a30, Anime Cube, 20/12/2026) : n'enregistre que les compositions de l'épisode.
// Rendu : ../../node_modules/.bin/remotion render src/index-a30.tsx DeuxiemeVieP3|RelectureDV3 <sortie> --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_TOTALE_DV3, DeuxiemeVieP3, N_RELECTURE_DV3, RelectureDV3} from "./t4/DeuxiemeVieP3";
const RootA30: React.FC = () => (<>
	<Composition id="DeuxiemeVieP3" component={DeuxiemeVieP3} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_DV3} />
	<Composition id="RelectureDV3" component={RelectureDV3} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_DV3} defaultProps={{}} />
</>);
registerRoot(RootA30);
