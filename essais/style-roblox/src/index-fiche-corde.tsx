// Entrée de rendu réduite pour « La corde de lettres » (v09, 19/12/2026) : fiches des personnages et du décor, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : remotion render src/index-fiche-corde.tsx FicheCorde|DecorCorde <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheCorde, N_FICHE_CORDE} from "./t4/FicheCorde";
import {DecorCorde, N_DECOR_CORDE} from "./t4/DecorCorde";
const RootCorde: React.FC = () => (<>
	<Composition id="FicheCorde" component={FicheCorde} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_CORDE} />
	<Composition id="DecorCorde" component={DecorCorde} width={1080} height={1920} fps={30} durationInFrames={N_DECOR_CORDE} />
</>);
registerRoot(RootCorde);
