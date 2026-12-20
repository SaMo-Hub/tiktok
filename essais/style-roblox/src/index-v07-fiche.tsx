// Entrée de rendu réduite pour la fiche des personnages, animaux et objets de « La minute grise » (v07, 19/12/2026) : seulement
// `FicheMinuteGrise` et `FicheMinuteGriseGroupe`, pour ne pas dépendre des épisodes en cours d'écriture dans d'autres sessions.
// Rendu : remotion render src/index-v07-fiche.tsx FicheMinuteGrise <dossier> --sequence --props='{"section":"gp"}' … (voir FicheMinuteGrise.tsx)
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheMinuteGrise, FicheMinuteGriseGroupe, N_FICHE_MINUTE, N_GROUPE_MINUTE} from "./t4/FicheMinuteGrise";
const RootFicheV07: React.FC = () => (<>
	<Composition id="FicheMinuteGrise" component={FicheMinuteGrise} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_MINUTE} />
	<Composition id="FicheMinuteGriseGroupe" component={FicheMinuteGriseGroupe} width={1920} height={1080} fps={30} durationInFrames={N_GROUPE_MINUTE} />
</>);
registerRoot(RootFicheV07);
