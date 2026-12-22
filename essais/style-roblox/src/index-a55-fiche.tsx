// Entrée de rendu réduite pour « Dix pas » (a55, Anime Cube, 22/12/2026) : fiche des personnages de référence, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu (toujours --frames, --concurrency=1, par ../../outils/silence.sh) :
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-fiche.tsx FicheDixPas out/t4/dix-pas/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-<N-1>
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-fiche.tsx FicheDixPasRang out/t4/dix-pas/rang --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-5
//   idem FicheDixPasCoupes out/t4/dix-pas/coupes --frames=0-19 (comparaison des coupes, puis outils/planche_dix_pas.py --coupes)
// puis /usr/bin/python3 outils/planche_dix_pas.py
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheDixPas, FicheDixPasCoupes, FicheDixPasRang, N_COUPES, N_FICHE_DP, N_RANGS_DP} from "./t4/FicheDixPas";
const RootDixPas: React.FC = () => (<>
	<Composition id="FicheDixPas" component={FicheDixPas} width={1080} height={1350} fps={30} durationInFrames={N_FICHE_DP} />
	<Composition id="FicheDixPasCoupes" component={FicheDixPasCoupes} width={1080} height={1350} fps={30} durationInFrames={N_COUPES} />
	<Composition id="FicheDixPasRang" component={FicheDixPasRang} width={1920} height={1080} fps={30} durationInFrames={N_RANGS_DP} />
</>);
registerRoot(RootDixPas);
