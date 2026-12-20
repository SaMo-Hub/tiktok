// Entrée de rendu réduite pour le duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026) : fiche des personnages de référence, sans
// dépendre des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-duo-fiche.tsx FicheDuo out/t4/duo/rendu --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheDuo, N_FICHE_DUO} from "./t4/FicheDuo";
const RootDuo: React.FC = () => (<>
	<Composition id="FicheDuo" component={FicheDuo} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_DUO} />
</>);
registerRoot(RootDuo);
