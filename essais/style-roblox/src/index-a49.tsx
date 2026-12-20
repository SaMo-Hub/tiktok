// Entrée de rendu réduite pour « Doomsday » (a49, Anime Cube, 20/12/2026) : fiche des personnages, décors et objets (puis l'épisode),
// sans dépendre des épisodes en cours d'écriture dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts).
// Rendu : ../../node_modules/.bin/remotion render src/index-a49.tsx FicheDoomsday|TestDoomsday <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheDoomsday, N_FICHE_DD} from "./t4/FicheDoomsday";
import {N_TEST_DD, TestDoomsday} from "./t4/TestDoomsday";
import {DUREE_TOTALE_DD, Doomsday, N_RELECTURE_DD, RelectureDoomsday} from "./t4/Doomsday";
const RootA49: React.FC = () => (<>
	<Composition id="FicheDoomsday" component={FicheDoomsday} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_DD} />
	<Composition id="TestDoomsday" component={TestDoomsday} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DD} defaultProps={{}} />
	<Composition id="Doomsday" component={Doomsday} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_DD} defaultProps={{}} />
	<Composition id="RelectureDoomsday" component={RelectureDoomsday} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_DD} defaultProps={{}} />
</>);
registerRoot(RootA49);
