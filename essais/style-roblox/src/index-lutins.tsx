// Entrée de rendu réduite pour « Les lutins » (18/12/2026) : seulement les compositions des deux parties, pour ne pas dépendre des épisodes
// en cours d'écriture dans d'autres sessions. Rendu : remotion render src/index-lutins.tsx Lutins <sortie.mp4> --muted --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_LUTINS, Lutins, N_RELECTURE_LUTINS, RelectureLutins} from "./t4/Lutins";
import {DUREE_LUTINS_P2, LutinsP2, N_RELECTURE_LUTINS_P2, RelectureLutinsP2} from "./t4/LutinsP2";
const RootLutins: React.FC = () => (<>
	<Composition id="Lutins" component={Lutins} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_LUTINS * 30)} />
	<Composition id="RelectureLutins" component={RelectureLutins} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LUTINS} defaultProps={{}} />
	<Composition id="LutinsP2" component={LutinsP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_LUTINS_P2 * 30)} />
	<Composition id="RelectureLutinsP2" component={RelectureLutinsP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LUTINS_P2} defaultProps={{}} />
</>);
registerRoot(RootLutins);
