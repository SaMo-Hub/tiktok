// Entrée de rendu réduite pour « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026) : fiche des personnages, planche des effets et
// décors (puis l'épisode), sans dépendre des épisodes en cours d'écriture dans d'autres sessions.
// Rendu : ../../node_modules/.bin/remotion render src/index-a50.tsx FicheDoomsdayP1|TestDoomsdayP1 <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheDoomsdayP1, N_FICHE_DDP1} from "./t4/FicheDoomsdayP1";
import {N_TEST_DDP1, TestDoomsdayP1} from "./t4/TestDoomsdayP1";
import {DUREE_TOTALE_DDP1, DoomsdayP1, N_RELECTURE_DDP1, RelectureDDP1} from "./t4/DoomsdayP1";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
const RootA50: React.FC = () => (<>
	<Composition id="FicheDoomsdayP1" component={FicheDoomsdayP1} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_DDP1} />
	<Composition id="TestDoomsdayP1" component={TestDoomsdayP1} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DDP1} defaultProps={{}} />
	<Composition id="DoomsdayP1" component={DoomsdayP1} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_DDP1} defaultProps={{}} />
	<Composition id="RelectureDDP1" component={RelectureDDP1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_DDP1} defaultProps={{}} />
	<Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/a50-doomsday-p1/fond-carton.jpg", partie: 2, titre: "DOOMSDAY"}} />
</>);
registerRoot(RootA50);
