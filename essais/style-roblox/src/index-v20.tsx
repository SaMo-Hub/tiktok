// Entrée de rendu réduite de « Le minuteur » partie 2 (v20, 22/12/2026). N'édite ni src/index.ts ni src/index-v17.tsx.
// Rendu : ../../node_modules/.bin/remotion render src/index-v20.tsx MinuteurP2 out/t4/minuteur/p2/x.mp4 --concurrency=1 --frames=A-B
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_MINUTEURP2, MinuteurP2, N_RELECTURE_MINUTEURP2, RelectureMinuteurP2} from "./t4/MinuteurP2";
const RootV20: React.FC = () => (<>
	<Composition id="MinuteurP2" component={MinuteurP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MINUTEURP2 * 30)} />
	<Composition id="RelectureMinuteurP2" component={RelectureMinuteurP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MINUTEURP2} defaultProps={{}} />
</>);
registerRoot(RootV20);
