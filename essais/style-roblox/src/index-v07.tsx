// Entrée de rendu réduite de « La minute grise » partie 1 (v07, 19/12/2026) : seulement l'épisode, sa relecture et le carton,
// pour ne pas dépendre des épisodes en cours d'écriture dans d'autres sessions (src/index.ts).
// Rendu : remotion render src/index-v07.tsx MinuteGrise out/t4/minute/brut-v1.mp4 --concurrency=2
//         remotion render src/index-v07.tsx RelectureMinuteGrise <dossier> --sequence --image-format=jpeg --frames=0-N --props='{"liste":[["1a",0.5]]}'
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_MINUTE, MinuteGrise, N_RELECTURE_MINUTE, RelectureMinuteGrise} from "./t4/MinuteGrise";
const RootV07: React.FC = () => <>
	<Composition id="MinuteGrise" component={MinuteGrise} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MINUTE * 30)} />
	<Composition id="RelectureMinuteGrise" component={RelectureMinuteGrise} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MINUTE} />
</>;
registerRoot(RootV07);
