// Entrée de rendu réduite pour « La lame rouge » (Anime Cube, 20/12/2026) : fiche des personnages de référence, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-lame-rouge-fiche.tsx FicheLameRouge out/t4/lame-rouge/rendu --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheLameRouge, N_FICHE_LR} from "./t4/FicheLameRouge";
const RootLameRouge: React.FC = () => (<>
	<Composition id="FicheLameRouge" component={FicheLameRouge} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_LR} />
</>);
registerRoot(RootLameRouge);
