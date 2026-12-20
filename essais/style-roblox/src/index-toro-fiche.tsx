// Entrée de rendu réduite pour la troupe « style Toro » (Toro, Mia, Jade ; nouvelle chaîne, 20/12/2026), sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-toro-fiche.tsx FicheToro out/t4/toro/rendu --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheToro, N_FICHE_TORO} from "./t4/FicheToro";
const RootToro: React.FC = () => (<>
	<Composition id="FicheToro" component={FicheToro} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_TORO} />
</>);
registerRoot(RootToro);
