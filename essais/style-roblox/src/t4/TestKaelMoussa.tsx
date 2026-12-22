// Banc de l'essai « style Moussa City » sur Kael (21/12/2026) : rue en feu de a30, trois cadrages copiés sur les références
// (gros plan tête + buste de face, en pied, très gros plan des yeux), chacun « aujourd'hui » (Kael et lumière de a30), « essai »
// (`styleAC` + `eclAC`) et « yeux simplifiés ». Image = 3 × cadrage + version (0-8), puis 9-12 = expressions (voir EXPRS).
// Rendu : ../../node_modules/.bin/remotion still src/index-kael-moussa.ts TestKaelMoussa out/t4/kael-moussa/i<N>.png --frame=<N> (N = 0…12) --concurrency=1
// puis /usr/bin/python3 outils/planche_kael_moussa.py → out/t4/kael-moussa/planche.jpg.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {VILLAGE_FEU, VillageEnFeu} from "./FXDeuxiemeVie";
import {CielRouge} from "./LieuxDV2";
import {BeteCendres} from "./BeteDV3";
import {DV3, ECL_DV3} from "./LieuxDV3";
import {EpeeFermier} from "./ObjetsDV2";
import {poser} from "./Poses4";
import {KAEL_A30, KAEL_MC, KAEL_MC_SIMPLE, eclKaelMC} from "./KaelMoussa";

const KR = DV3.kael.rue, LAC = 10, T = 7;
const rad = THREE.MathUtils.degToRad;
/** Caméra à `d` devant Kael (côté de son regard), hauteur `y`, visée à `vy`. */
const devant = (d: number, y: number, vy: number, fov: number) => ({de: [KR[0] + Math.sin(rad(LAC)) * d, y, KR[2] + Math.cos(rad(LAC)) * d] as V3, vers: [KR[0], vy, KR[2]] as V3, fov});
type Cadrage = {nom: string; cam: ReturnType<typeof devant>; rayon: number; sujetY: number};
const CADRAGES: Cadrage[] = [
	{nom: "gros", cam: devant(6.8, 4.35, 4.0, 32), rayon: 2.6, sujetY: 4.6},
	{nom: "pied", cam: devant(14.8, 3.4, 3.9, 40), rayon: 4, sujetY: 3.6},
	{nom: "yeux", cam: devant(3.5, 4.9, 4.98, 32), rayon: 2.4, sujetY: 4.6},
];
/** 3 versions par cadrage (0 aujourd'hui, 1 essai, 2 œil simplifié) + 4 images d'expressions en très gros plan (essai surpris, essai
 *  colère, simplifié surpris, simplifié colère). */
const EXPRS: [number, "surpris" | "colere"][] = [[1, "surpris"], [1, "colere"], [2, "surpris"], [2, "colere"]];
export const N_TEST_KAEL_MC = CADRAGES.length * 3 + EXPRS.length;
const BR = {brasD: [8, 8, 20, 0, 0] as [number, number, number, number, number], brasG: [8, 8, 20, 0, 0] as [number, number, number, number, number], cou: [2, 0, 0] as [number, number, number]};

const Scene: React.FC<{c: Cadrage; v: number; expr?: "neutre" | "surpris" | "colere"}> = ({c, v, expr = "neutre"}) => {
	const essai = v > 0;
	const pret = usePret4(), O = VILLAGE_FEU.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const V = (p: V3) => new THREE.Vector3(...w(p));
	const sujet = V([KR[0], c.sujetY, KR[2]]);
	const base: Partial<Eclairage4Props> = essai ? eclKaelMC(c.nom === "pied" ? {forcePerso: 2.1} : {}) : {...ECL_DV3.rue, forcePerso: c.nom === "pied" ? 1.4 : 1.8};
	const tn: Tenue4 = v === 2 ? KAEL_MC_SIMPLE : v === 1 ? KAEL_MC : KAEL_A30;
	return (<>
		<Cam4 v={{de: V(c.cam.de), vers: V(c.cam.vers), fov: c.cam.fov}} k={0} t={T} />
		<Eclairage4 amb="salle" {...base} cible={w([KR[0], c.sujetY, KR[2]])} sujets={[sujet]} rayon={c.rayon} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<VillageEnFeu t={T} />
			<CielRouge k={0.6} t={T} />
			<BeteCendres t={T} p={DV3.bete.combat.p} lacet={0} tete={[0, -8]} gueule={0.15} fumee={0.6} cendres={0.6} />
			{pret && <Perso4 nom="Ka" {...tn} t={T} pos={[KR[0], 0, KR[2]]} lacet={LAC} expr={expr} ouverts regard={[0, 0]} ampl={0} a={poser(BR)} objetD={<EpeeFermier angle={82} />} />}
		</group>
	</>);
};
export const TestKaelMoussa: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_TEST_KAEL_MC - 1), n = CADRAGES.length * 3;
	const c = f < n ? CADRAGES[Math.floor(f / 3)] : CADRAGES[2], v = f < n ? f % 3 : EXPRS[f - n][0], expr = f < n ? "neutre" : EXPRS[f - n][1];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene c={c} v={v} expr={expr} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
