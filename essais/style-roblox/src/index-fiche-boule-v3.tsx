// Entrée de rendu réduite pour la fiche des nouveaux éléments de « La boule à neige » v3 (18/12/2026) : seulement `FicheBouleV3`, pour ne
// pas dépendre des épisodes en cours de fabrication dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : remotion render src/index-fiche-boule-v3.tsx FicheBouleV3 episodes/v06-boule-neige-p1/fiches/brut-v3 --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheBouleV3, N_FICHE_BOULE_V3} from "./t4/FicheBouleV3";
const RootFicheBouleV3: React.FC = () => <Composition id="FicheBouleV3" component={FicheBouleV3} width={1080} height={1920} fps={30} durationInFrames={N_FICHE_BOULE_V3} />;
registerRoot(RootFicheBouleV3);
