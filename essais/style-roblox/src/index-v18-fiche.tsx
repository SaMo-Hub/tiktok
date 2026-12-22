// Entrée de rendu réduite pour la fiche des personnages, de l'effacement et des objets de « Le jour et la nuit » (v18, 22/12/2026) :
// seulement `FicheJourNuit` et `FicheJourNuitGroupe`, pour ne pas dépendre des épisodes en cours d'écriture dans d'autres sessions.
// Rendu : voir src/t4/FicheJourNuit.tsx (toujours `--frames`).
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheJourNuit, FicheJourNuitGroupe, N_FICHE_JN, N_GROUPE_JN} from "./t4/FicheJourNuit";
const RootFicheV18: React.FC = () => (<>
	<Composition id="FicheJourNuit" component={FicheJourNuit} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_JN} />
	<Composition id="FicheJourNuitGroupe" component={FicheJourNuitGroupe} width={1920} height={1080} fps={30} durationInFrames={N_GROUPE_JN} />
</>);
registerRoot(RootFicheV18);
