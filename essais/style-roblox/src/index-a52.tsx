// Entrée de rendu réduite de « Le Roi Démon » partie 1 (a52, Anime Cube, 21/12/2026) : seulement ses compositions (rien dans src/index.ts).
//   Film (120 i/s, muet) : FRAMES=a-b CONC=2 bash outils/rendu60_flou.sh src/index-a52.tsx RoiDemon out/t4/roi-demon/image60.mp4
//   Relecture : remotion render src/index-a52.tsx RelectureRoiDemon out/t4/roi-demon/relecture --sequence --image-format=jpeg --concurrency=2 --timeout=120000 --frames=0-182
//     (sans props = 3 instants par plan ; --props='{"liste":[["16",0.5],["60",0.5]]}' --frames=0-1 ; --props='{"pas":0.5}' ; essai d'un plan :
//      --props='{"plan":"16","pas":0.0333333}' --frames=0-37)
import React from "react";
import {Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_RD_IMAGES, N_RELECTURE_RD, RelectureRoiDemon, RoiDemon} from "./t4/RoiDemon";
import {BrouillonRoiDemon2, N_STORY2, RoiDemon2, StoryRoiDemon2, imagesEntre} from "./t4/RoiDemon2";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const RootA52: React.FC = () => (<>
	<Composition id="RoiDemon" component={RoiDemon} width={1080} height={1920} fps={120} durationInFrames={DUREE_RD_IMAGES} />
	<Composition id="RelectureRoiDemon" component={RelectureRoiDemon} width={1080} height={1920} fps={30} durationInFrames={Math.max(N_RELECTURE_RD, 400)} defaultProps={{}} />
	<Composition id="RoiDemon2" component={RoiDemon2} width={1080} height={1920} fps={120} durationInFrames={DUREE_RD_IMAGES} />
	<Composition id="BrouillonRoiDemon2" component={BrouillonRoiDemon2} width={540} height={960} fps={30} durationInFrames={Math.round(DUREE_RD_IMAGES / 4)} />
	<Composition id="StoryRoiDemon2" component={StoryRoiDemon2} width={1080} height={1920} fps={30} durationInFrames={Math.max(N_STORY2, 8)} defaultProps={{}} calculateMetadata={({props}) => ({durationInFrames: Math.max(1, ((props as {liste?: unknown[]}).liste?.length) ?? imagesEntre((props as {de?: number}).de, (props as {jusqu?: number}).jusqu).length)})} />
</>);
registerRoot(RootA52);
