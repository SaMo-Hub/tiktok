// Entrée de rendu réduite pour la fiche des personnages de « La fille qui arrête la pluie » (v16, 22/12/2026) :
// seulement `FicheFillePluie` et `FicheFillePluieGroupe`. Rendu : voir src/t4/FicheFillePluie.tsx (toujours `--frames`).
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheFillePluie, FicheFillePluieGroupe, N_FICHE_FP, N_GROUPE_FP} from "./t4/FicheFillePluie";
const RootFicheV16: React.FC = () => (<>
	<Composition id="FicheFillePluie" component={FicheFillePluie} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_FP} />
	<Composition id="FicheFillePluieGroupe" component={FicheFillePluieGroupe} width={1920} height={1080} fps={30} durationInFrames={N_GROUPE_FP} />
</>);
registerRoot(RootFicheV16);
