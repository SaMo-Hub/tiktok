// Entrée de rendu réduite pour « Le Roi Démon » (a52, Anime Cube, 21/12/2026) : fiche des personnages de référence, sans dépendre des
// épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu (toujours --frames) :
//   ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemon out/t4/roi-demon/rendu --sequence --image-format=jpeg --concurrency=2 --frames=0-<N-1>
//   ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemonRang out/t4/roi-demon/rang --sequence --image-format=jpeg --concurrency=1 --frames=0-<M-1>
// puis /usr/bin/python3 outils/planche_roi_demon.py
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheRoiDemon, FicheRoiDemonForme, FicheRoiDemonRang, N_FICHE_RD, N_FORME_RD, N_RANGS_RD} from "./t4/FicheRoiDemon";
const RootRoiDemon: React.FC = () => (<>
	<Composition id="FicheRoiDemon" component={FicheRoiDemon} width={1080} height={1350} fps={30} durationInFrames={N_FICHE_RD} />
	<Composition id="FicheRoiDemonForme" component={FicheRoiDemonForme} width={1080} height={1350} fps={30} durationInFrames={N_FORME_RD} />
	<Composition id="FicheRoiDemonRang" component={FicheRoiDemonRang} width={1920} height={1080} fps={30} durationInFrames={N_RANGS_RD} />
</>);
registerRoot(RootRoiDemon);
