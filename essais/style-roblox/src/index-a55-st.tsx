// Sous-titres de « Dix pas » (a55), rendus à part à 60 i/s sur fond transparent (posés APRÈS le flou) :
//   remotion render src/index-a55-st.tsx SousTitresA55 out/t4/dix-pas/soustitres.mov --codec=prores --prores-profile=4444
//     --pixel-format=yuva444p10le --image-format=png --concurrency=1
//   Images de contrôle : composition ControleSTA55, --props='{"liste":[24.6,…]}' --sequence --image-format=png
// La position verticale (`st`) vient du plan courant (DixPas.tsx).
import React from "react";
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame} from "remotion";
import {loadFont} from "@remotion/fonts";
import {SousTitresAC} from "./t4/SousTitresAC";
import {stA} from "./t4/DixPas";
import {DUREE_DP} from "./t4/DixPasBase";
import mots from "../episodes/a55-dix-pas/mots.json";
import lignes from "../episodes/a55-dix-pas/lignes.json";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const MOTS_CLES = ["dix pas", "disparais", "brûle", "onze", /^onze/i, "disparu", "porte", "le mien"];
const CRIS = [10, 21, 31, 32];
const ST: React.FC<{liste?: number[]}> = ({liste}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SousTitresAC mots={(mots as unknown as {mots?: never[]}).mots ?? (mots as never)} lignes={lignes as never} st={stA} motsCles={MOTS_CLES} cris={CRIS} f={liste ? Math.round(liste[f] * 60) : undefined} fps={60} />
		</AbsoluteFill>
	);
};
registerRoot(() => (<>
	<Composition id="SousTitresA55" component={ST} width={1080} height={1920} fps={60} durationInFrames={DUREE_DP * 60} defaultProps={{}} />
	<Composition id="ControleSTA55" component={ST} width={1080} height={1920} fps={60} durationInFrames={6} defaultProps={{liste: [6.3, 12.1, 21.2, 35.5, 69.5, 114.8]}} />
</>));
