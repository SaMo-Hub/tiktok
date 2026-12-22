// Sous-titres de « La main vide » (a54), rendus à part à 60 i/s sur fond transparent (posés APRÈS le flou par outils/assembler_a54.sh) :
//   remotion render src/index-a54-st.tsx SousTitresA54 out/t4/main-vide/soustitres.mov --codec=prores --prores-profile=4444
//     --pixel-format=yuva444p10le --image-format=png --concurrency=1
//   Images de contrôle : composition ControleSTA54, --props='{"liste":[24.6,…]}' --sequence --image-format=png
import React from "react";
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame} from "remotion";
import {loadFont} from "@remotion/fonts";
import {SousTitresAC} from "./t4/SousTitresAC";
import mots from "../episodes/a54-main-vide/mots.json";
import lignes from "../episodes/a54-main-vide/lignes.json";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const MOTS_CLES = ["pouvoir", "quinze ans", "sans pouvoir", /[Qq]uarante-sept/, "main vide", "carnet", "Maintenant"];
const CRIS = lignes.filter((l) => l.qui === "gamine" || l.qui === "homme").map((l) => l.ligne);
// position (haut du texte, px) : 1250 par défaut ; sinon [début du plan (s), px] pour passer sous le menton, sous l'objet montré
// (carnet, noms) ou, à la dernière phrase, au-dessus de la main posée sur le carnet.
const POS: [number, number][] = [
	[0, 1250], [5.7, 1440], [7.7333, 1250], [13.0667, 1340], [14.7667, 1250], [20.1333, 1400], [21.8, 1250], [59.2, 1340], [61.55, 1250],
	[68.0333, 1440], [69.8833, 1440], [72.7667, 1340], [74.6833, 1420], [76.3333, 1250], [80.65, 1440], [81.2333, 1250],
	[111.0667, 1420], [112.7667, 1320], [115.8667, 1250], [125.5, 1440], [127.1, 1420], [129.9333, 1430], [132, 1440],
	[134.2333, 1400], [139.4333, 380],
];
const st = (q: number) => {let p = POS[0][1]; for (const [t, y] of POS) if (q >= t - 0.001) p = y; return p;};
const ST: React.FC<{liste?: number[]}> = ({liste}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SousTitresAC mots={(mots as {mots: never[]}).mots} lignes={lignes as never} st={st} motsCles={MOTS_CLES} cris={CRIS} f={liste ? Math.round(liste[f] * 60) : undefined} fps={60} />
		</AbsoluteFill>
	);
};
registerRoot(() => (<>
	<Composition id="SousTitresA54" component={ST} width={1080} height={1920} fps={60} durationInFrames={141 * 60} defaultProps={{}} />
	<Composition id="ControleSTA54" component={ST} width={1080} height={1920} fps={60} durationInFrames={6} defaultProps={{liste: [24.0, 2.45, 35.9, 68.9, 83.6, 140.0]}} />
</>));
