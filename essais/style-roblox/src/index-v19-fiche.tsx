// Entrée de rendu réduite pour la fiche des personnages et des objets de « La maison la plus haute » (v19, 22/12/2026) :
// seulement `FicheMaisonHaute` et `FicheMaisonHauteGroupe`. Rendu : voir src/t4/FicheMaisonHaute.tsx (toujours `--frames`).
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheMaisonHaute, FicheMaisonHauteGroupe, N_FICHE_MH, N_GROUPE_MH} from "./t4/FicheMaisonHaute";
const RootFicheV19: React.FC = () => (<>
	<Composition id="FicheMaisonHaute" component={FicheMaisonHaute} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_MH} />
	<Composition id="FicheMaisonHauteGroupe" component={FicheMaisonHauteGroupe} width={1920} height={1080} fps={30} durationInFrames={N_GROUPE_MH} />
</>);
registerRoot(RootFicheV19);
