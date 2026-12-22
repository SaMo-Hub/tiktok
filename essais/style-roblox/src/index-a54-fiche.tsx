// Entrée de rendu réduite pour « La main vide » (a54, Anime Cube, 22/12/2026) : fiche des personnages de référence, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu (toujours --frames, --concurrency=1, par ../../outils/silence.sh) :
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVide out/t4/main-vide/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-<N-1>
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVideRang out/t4/main-vide/rang --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-2
// puis /usr/bin/python3 outils/planche_main_vide.py
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheMainVide, FicheMainVideRang, N_FICHE_MV, N_RANGS_MV} from "./t4/FicheMainVide";
const RootMainVide: React.FC = () => (<>
	<Composition id="FicheMainVide" component={FicheMainVide} width={1080} height={1350} fps={30} durationInFrames={N_FICHE_MV} />
	<Composition id="FicheMainVideRang" component={FicheMainVideRang} width={1920} height={1080} fps={30} durationInFrames={N_RANGS_MV} />
</>);
registerRoot(RootMainVide);
