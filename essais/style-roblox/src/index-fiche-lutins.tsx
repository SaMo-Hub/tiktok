// Entrée de rendu réduite pour la fiche des personnages de « Les lutins » (18/12/2026) : seulement `FicheLutins`, pour ne pas dépendre
// des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : remotion render src/index-fiche-lutins.tsx FicheLutins <dossier> --sequence --props='{"section":"grosPlans"}' …
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheLutins, N_FICHE_LUTINS} from "./t4/FicheLutins";
const RootFicheLutins: React.FC = () => <Composition id="FicheLutins" component={FicheLutins} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_LUTINS} />;
registerRoot(RootFicheLutins);
