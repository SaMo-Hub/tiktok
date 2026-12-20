// Entrée de rendu réduite pour « La corde de lettres » partie 2 (v12, 20/12/2026) : fiches des personnages, des objets et du décor (sans dépendre des
// épisodes des autres sessions). Rendu : remotion render src/index-fiche-corde2.tsx FichePersosCorde2|FicheObjetsCorde2|DecorCorde2 <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FichePersosCorde2, FicheObjetsCorde2, N_PERSOS_CORDE2, N_OBJETS_CORDE2} from "./t4/FicheCorde2";
import {DecorCorde2, N_DECOR_CORDE2} from "./t4/DecorCorde2";
const RootCorde2: React.FC = () => (<>
	<Composition id="FichePersosCorde2" component={FichePersosCorde2} width={1080} height={1080} fps={30} durationInFrames={N_PERSOS_CORDE2} />
	<Composition id="FicheObjetsCorde2" component={FicheObjetsCorde2} width={1080} height={1080} fps={30} durationInFrames={N_OBJETS_CORDE2} />
	<Composition id="DecorCorde2" component={DecorCorde2} width={1080} height={1920} fps={30} durationInFrames={N_DECOR_CORDE2} />
</>);
registerRoot(RootCorde2);
