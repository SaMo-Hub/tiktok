// Entrée de rendu réduite pour « Le Système » (Anime Cube, série 4, a37+, 20/12/2026) : fiche des personnages, décors, épisode partie 1,
// sans dépendre des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-a37.tsx FicheSysteme <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {FicheSysteme, N_FICHE_SYS} from "./t4/FicheSysteme";
import {N_TEST_SYS, TestSysteme} from "./t4/TestSysteme";
import {DUREE_TOTALE_SYS1, N_RELECTURE_SYS1, RelectureSys1, SystemeP1} from "./t4/SystemeP1";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const RootA37: React.FC = () => (<>
	<Composition id="FicheSysteme" component={FicheSysteme} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_SYS} />
	<Composition id="TestSysteme" component={TestSysteme} width={1080} height={1920} fps={30} durationInFrames={N_TEST_SYS} defaultProps={{}} />
	<Composition id="SystemeP1" component={SystemeP1} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_SYS1} />
	<Composition id="RelectureSys1" component={RelectureSys1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_SYS1} defaultProps={{}} />
</>);
registerRoot(RootA37);
