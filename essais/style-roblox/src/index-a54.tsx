// Entrée de rendu réduite de « La main vide » (a54, Anime Cube) : seulement ses compositions (rien dans src/index.ts).
//   Film (120 i/s, muet) : FRAMES=a-b CONC=1 bash outils/rendu60_flou.sh src/index-a54.tsx MainVide out/t4/main-vide/image60.mp4
//   Essai d'un plan : remotion render src/index-a54.tsx RelectureMainVide <dossier> --sequence --image-format=jpeg --concurrency=1 --timeout=120000
//     --props='{"plan":"13","pas":0.0333333}' --frames=0-58     (ou {"liste":[["13",0.5],…]} ; sans props = 3 instants par plan)
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_MV_IMAGES, MainVide, N_RELECTURE_MV, RelectureMainVide} from "./t4/MainVide";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const RootA54: React.FC = () => (<>
	<Composition id="MainVide" component={MainVide} width={1080} height={1920} fps={120} durationInFrames={DUREE_MV_IMAGES} />
	<Composition id="MainVide30" component={MainVide} width={1080} height={1920} fps={30} durationInFrames={141 * 30} />
	<Composition id="RelectureMainVide" component={RelectureMainVide} width={1080} height={1920} fps={30} durationInFrames={Math.max(N_RELECTURE_MV, 600)} defaultProps={{}} />
</>);
registerRoot(RootA54);
