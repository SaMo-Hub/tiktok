// Entrée de rendu réduite de « Le pont d'une seule fois » (v08, 19/12/2026) : n'enregistre que la fiche, l'épisode et le carton,
// pour ne pas dépendre des épisodes fabriqués en même temps dans d'autres sessions (src/index.ts / Root.tsx).
// Bundle : remotion bundle src/index-pont.tsx --out-dir=out/t4/pont/bundle ; rendu : remotion render out/t4/pont/bundle <Compo> … --port=<libre>
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FichePont, N_FICHE_PONT} from "./t4/FichePont";
import {FichePontP2, N_FICHE_PONT_P2} from "./t4/FichePontP2";
import {DUREE_PONT_P2, N_RELECTURE_PONT_P2, PontP2, RelecturePontP2} from "./t4/PontP2";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
import {DUREE_PONT_P1, N_RELECTURE_PONT_P1, PontP1, RelecturePontP1} from "./t4/PontP1";
const RootPont: React.FC = () => (<>
	<Composition id="FichePont" component={FichePont} width={1080} height={1920} fps={30} durationInFrames={N_FICHE_PONT} />
	<Composition id="FichePontP2" component={FichePontP2} width={1080} height={1920} fps={30} durationInFrames={N_FICHE_PONT_P2} />
	<Composition id="PontP1" component={PontP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_PONT_P1 * 30)} />
	<Composition id="RelecturePontP1" component={RelecturePontP1} width={1080} height={1920} fps={30} durationInFrames={Math.max(N_RELECTURE_PONT_P1, 900)} />
	<Composition id="PontP2" component={PontP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_PONT_P2 * 30)} />
	<Composition id="RelecturePontP2" component={RelecturePontP2} width={1080} height={1920} fps={30} durationInFrames={Math.max(N_RELECTURE_PONT_P2, 900)} />
	<Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/v08-pont-p1/fond-carton.jpg", partie: 1, titre: "Maman a traversé pour qui, d'après toi ?"}} />
</>);
registerRoot(RootPont);
