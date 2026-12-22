// Sous-titres de « Le Roi Démon » partie 1 (a52), rendus à part à 60 i/s sur fond transparent (superposés après le flou) :
//   ../../node_modules/.bin/remotion render src/index-a52-st.tsx SousTitresA52 out/t4/roi-demon/soustitres.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --concurrency=1
import React from "react";
import {AbsoluteFill, Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {SousTitresAC} from "./t4/SousTitresAC";
import {FIN_RD, PLANS_RD} from "./t4/RoiDemon";
import mots from "../episodes/a52-roi-demon/mots.json";
import lignes from "../episodes/a52-roi-demon/lignes.json";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS_RD.length; j++) if (t >= PLANS_RD[j].t) i = j; return i;};
const MOTS_CLES = ["Roi Démon", "cinq cents ans", "héros", "Haru", "sixième", "un pour cent", "sommet", "chiens", "moins mille", "Aucun pouvoir", "Aucun avenir", "Aiko", "yeux rouges", "lunettes de soleil", "Tenzo", "épée sacrée", "brûlera", "soleil", "dix pour cent"];
// plan 24 : bulletin en plein cadre, sous-titre au-dessus ; Tenzo (barbe jusqu'à la poitrine) et très gros plans : sous le menton
const FORCE: Record<string, number> = {"24": 1310, "25": 1130, "39": 1520, "40b": 1520, "41a": 1470, "5": 1470, "31": 1470, "58": 1470};
const ST: React.FC = () => (
	<AbsoluteFill>
		<SousTitresAC mots={(mots as {mots: never[]}).mots} lignes={lignes as never} st={(q) => {const p = PLANS_RD[idx(q)]; return p.st ?? FORCE[p.n] ?? (p.fov <= 32 ? 1470 : 1250);}}   /* gros plan de visage : les yeux sont vers 1250 px, le sous-titre passe sous le menton */ motsCles={MOTS_CLES} cris={[32]} />
	</AbsoluteFill>
);
registerRoot(() => <Composition id="SousTitresA52" component={ST} width={1080} height={1920} fps={60} durationInFrames={Math.ceil(FIN_RD * 60)} />);
