// Entrée de rendu réduite pour « La corde de lettres » partie 1 (v09, 19/12/2026) : l'épisode et sa relecture, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions.
// Rendu : ../../node_modules/.bin/remotion render src/index-corde.tsx CordeP1 out/t4/corde/corde-p1-v1.mp4 ; relecture : RelectureCordeP1 --sequence.
import React from "react";
import {Composition, registerRoot} from "remotion";
import {CordeP1, DUREE_CORDE_P1, N_RELECTURE_CORDE_P1, RelectureCordeP1} from "./t4/CordeP1";
const RootCordeP1: React.FC = () => (<>
	<Composition id="CordeP1" component={CordeP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_CORDE_P1 * 30)} />
	<Composition id="RelectureCordeP1" component={RelectureCordeP1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CORDE_P1} defaultProps={{}} />
</>);
registerRoot(RootCordeP1);
