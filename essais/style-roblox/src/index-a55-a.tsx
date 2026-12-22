// Lot A seul + le test 27B (indépendant des fichiers du lot B, en cours d'écriture ailleurs) : mêmes compositions que index-a55.
//   Brouillon d'un extrait : remotion render src/index-a55.tsx BrouillonDixPas out.mp4 --frames=1055-1120 --concurrency=1 --timeout=120000
//   Planche : remotion render src/index-a55.tsx RelectureDixPas <dossier> --sequence --image-format=jpeg --concurrency=1
//     --props='{"cles":["1A","1B"]}'  (ou "liste" [[plan, 0…1]], "temps" [s…], "plan"+"pas", "brouillon": false)
//   Film final (120 i/s, muet) : FRAMES=a-b CONC=1 bash outils/rendu60_flou.sh src/index-a55.tsx DixPas out.mp4
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {BrouillonDixPas, DixPas, nImages, PropsRelecture, RelectureDixPas} from "./t4/DixPasSeulA";
import {DUREE_DP} from "./t4/DixPasBase";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const meta = ({props}: {props: PropsRelecture}) => ({durationInFrames: nImages(props)});
const RootA55: React.FC = () => (<>
	<Composition id="DixPas" component={DixPas} width={1080} height={1920} fps={120} durationInFrames={Math.round(DUREE_DP * 120)} />
	<Composition id="BrouillonDixPas" component={BrouillonDixPas} width={540} height={960} fps={30} durationInFrames={Math.round(DUREE_DP * 30)} />
	<Composition id="RelectureDixPas" component={RelectureDixPas} width={540} height={960} fps={30} durationInFrames={1} defaultProps={{} as PropsRelecture} calculateMetadata={meta} />
</>);
registerRoot(RootA55);
