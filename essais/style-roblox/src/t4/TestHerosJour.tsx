// 2ᵉ banc de l'essai « style Moussa City » (21/12/2026) : héros de test en tenue claire, de jour, dans la cour de « La lame rouge »
// (`lrCour`), mêmes trois cadrages que `TestKaelMoussa` (gros plan élargi : les bras restent visibles sur les bords), chacun
// « sans options », « essai » (`styleAC` + `eclAC`) et « yeux simplifiés ». Image = 3 × cadrage + version (0-8).
// Rendu : ../../node_modules/.bin/remotion still src/index-heros-jour.ts TestHerosJour out/t4/kael-moussa/j<N>.png --frame=<N> --concurrency=1 (N = 0…8)
// puis /usr/bin/python3 outils/planche_kael_moussa.py --jour → out/t4/kael-moussa/planche-jour.jpg.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {figurant} from "./Troupe4";
import {poser} from "./Poses4";
import {ECL_LR} from "./LieuxLameRouge";
import {HEROS_JOUR, HEROS_JOUR_MC, HEROS_JOUR_SIMPLE, eclJourMC} from "./HerosJour";

const H: V3 = [0, 0, 6], LAC = 8, T = 4.7;
const rad = THREE.MathUtils.degToRad;
const devant = (d: number, y: number, vy: number, fov: number) => ({de: [H[0] + Math.sin(rad(LAC)) * d, y, H[2] + Math.cos(rad(LAC)) * d] as V3, vers: [H[0], vy, H[2]] as V3, fov});
type Cadrage = {nom: string; cam: ReturnType<typeof devant>; rayon: number; sujetY: number};
const CADRAGES: Cadrage[] = [
	{nom: "gros", cam: devant(9, 5.0, 4.05, 38), rayon: 2.8, sujetY: 4.6},
	{nom: "pied", cam: devant(14.8, 3.4, 3.9, 40), rayon: 4, sujetY: 3.6},
	{nom: "yeux", cam: devant(3.5, 4.9, 4.98, 32), rayon: 2.4, sujetY: 4.6},
];
export const N_TEST_HJ = CADRAGES.length * 3;
const BR = {brasD: [8, 8, 20, 0, 0] as [number, number, number, number, number], brasG: [8, 8, 20, 0, 0] as [number, number, number, number, number], cou: [2, 0, 0] as [number, number, number]};
const FIGS: {tn: Tenue4; p: V3; lacet: number}[] = [
	{tn: figurant(12, {maison: "village"}), p: [-6, 0, -4], lacet: 30}, {tn: figurant(7, {maison: "village"}), p: [6.5, 0, -7], lacet: -20},
];

const Scene: React.FC<{c: Cadrage; v: number}> = ({c, v}) => {
	const essai = v > 0;
	const pret = usePret4(), L = LIEUX.lrCour, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const V = (p: V3) => new THREE.Vector3(...w(p));
	const sujet = V([H[0], c.sujetY, H[2]]);
	const base: Partial<Eclairage4Props> = essai ? eclJourMC() : ECL_LR.cour;
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={{de: V(c.cam.de), vers: V(c.cam.vers), fov: c.cam.fov}} k={0} t={T} />
		<Eclairage4 amb="jour" {...base} cible={w([H[0], c.sujetY, H[2]])} sujets={[sujet]} rayon={c.rayon} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T} />
			{pret && <>
				<Perso4 nom="Hj" {...(v === 2 ? HEROS_JOUR_SIMPLE : v === 1 ? HEROS_JOUR_MC : HEROS_JOUR)} t={T} pos={H} lacet={LAC} expr="neutre" ouverts regard={[0, 0]} ampl={0} a={poser(BR)} />
				{FIGS.map((f, i) => <Perso4 key={i} nom={"F" + i} {...f.tn} t={T} pos={f.p} lacet={f.lacet} expr="neutre" ouverts ampl={0} />)}
			</>}
		</group>
	</>);
};
export const TestHerosJour: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_TEST_HJ - 1), c = CADRAGES[Math.floor(f / 3)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene c={c} v={f % 3} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
