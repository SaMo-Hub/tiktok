// Sous-titres de « Le Roi Démon » partie 1 (a52) v5 (plans v2), rendus à part à 60 i/s sur fond transparent (superposés après le flou) :
//   ../../node_modules/.bin/remotion render src/index-a52-st2.tsx SousTitresA52v2 out/t4/roi-demon/final-v5/soustitres.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --concurrency=1
import React from "react";
import {AbsoluteFill, Composition, registerRoot, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {SousTitresAC} from "./t4/SousTitresAC";
import {FIN_RD} from "./t4/RoiDemon";
import {PLANS2, vueDe2} from "./t4/RoiDemon2";
import {REG} from "./t4/RoiDemon";
import mots from "../episodes/a52-roi-demon/mots.json";
import lignes from "../episodes/a52-roi-demon/lignes.json";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS2.length; j++) if (t >= PLANS2[j].t) i = j; return i;};
const MOTS_CLES = ["Roi Démon", "cinq cents ans", "héros", "Haru", "sixième", "un pour cent", "sommet", "chiens", "moins mille", "Aucun pouvoir", "Aucun avenir", "Aiko", "yeux rouges", "lunettes de soleil", "Tenzo", "épée sacrée", "brûlera", "soleil", "dix pour cent"];
// FOV minimal du plan (échantillonné) : gros plan de visage -> sous le menton, sinon 1250 ; FORCE (par nom de plan) corrige au cas par cas
const FORCE: Record<string, number> = {};
const posPlan = (i: number): number => {
	const p = PLANS2[i];
	if (FORCE[p.n] !== undefined) return FORCE[p.n];
	const fin = PLANS2[i + 1]?.t ?? FIN_RD, O = REG[p.lieu].O;
	let m = 999;
	for (let t = p.t + 0.05; t < fin; t += 0.1) m = Math.min(m, vueDe2(p.cam, t, p.t, O).fov);
	return m <= 32 ? 1470 : 1250;
};
const CACHE = PLANS2.map((_, i) => posPlan(i));
// corrections après relecture de la planche (temps du film en s) : visage ou bouche sous le sous-titre
const PAR_TEMPS: [number, number, number][] = [[0, 3.4, 960], [8.9, 10.2, 1560], [17.3, 18.8, 1000], [35.9, 37.4, 1650]];
const posT = (q: number) => PAR_TEMPS.find(([a, b]) => q >= a && q < b)?.[2] ?? CACHE[idx(q)];
const ST: React.FC = () => (
	<AbsoluteFill>
		<SousTitresAC mots={(mots as {mots: never[]}).mots} lignes={lignes as never} st={posT} motsCles={MOTS_CLES} cris={[32]} />
	</AbsoluteFill>
);
registerRoot(() => <Composition id="SousTitresA52v2" component={ST} width={1080} height={1920} fps={60} durationInFrames={Math.ceil(FIN_RD * 60)} />);
