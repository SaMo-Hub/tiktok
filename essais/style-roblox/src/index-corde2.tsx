// Entrée de rendu réduite pour « La corde de lettres » partie 2 (v12, 20/12/2026) : l'épisode et sa relecture, sans dépendre des
// autres épisodes. Rendu : ../../node_modules/.bin/remotion render src/index-corde2.tsx CordeP2 out/t4/corde2/corde-p2-v1.mp4 --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {CordeP2, DUREE_CORDE_P2, N_RELECTURE_CORDE_P2, RelectureCordeP2} from "./t4/CordeP2";
const RootCordeP2: React.FC = () => (<>
	<Composition id="CordeP2" component={CordeP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_CORDE_P2 * 30)} />
	<Composition id="RelectureCordeP2" component={RelectureCordeP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CORDE_P2} defaultProps={{}} />
</>);
registerRoot(RootCordeP2);
