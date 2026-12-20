// Fiche de la troupe de « Le mur d'eau » (v01, 16/12/2026) : tous les nouveaux personnages ensemble.
// Images : 0-27 en pied (lumière neutre, face / trois quarts / profil / dos) ; 28-55 têtes, mêmes angles ; 56-71 expressions de
// Léo puis de Nina (8 chacun) ; 72-79 figurants (sable de face, eau de face, puis les mêmes de trois quarts dos) ; 80-81 le homard ;
// 82-88 un plan par personnage en lumière de scène (décor `murEau`).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheVille out/t4/ville/troupe --sequence --image-format=jpeg --concurrency=1
// puis python3 outils/planche_ville.py → out/t4/ville/fiche-troupe-ville.jpg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {figurantVille, TROUPE_VILLE} from "./TroupeVille";
import {Homard} from "./AccessoiresVille";
import {ECL_MUR, LieuMurEau, MUR} from "./LieuMurEau";
import type {Expr} from "./Visage4";

const NP = TROUPE_VILLE.length, LACETS = [0, 40, 90, 180];
export const EXPR_FICHE: Expr[] = ["neutre", "sourire", "rire", "surpris", "choque", "triste", "peur", "determine"] as Expr[];
const FIG_S = Array.from({length: 10}, (_, i) => figurantVille(i + 1, "sable")), FIG_E = Array.from({length: 10}, (_, i) => figurantVille(i + 1, "eau"));
const I_TETES = NP * 4, I_EXPR = NP * 8, I_FIG = I_EXPR + 16, I_HOM = I_FIG + 8, I_SCENE = I_HOM + 2;
export const N_FICHE_VILLE = I_SCENE + NP;

const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), t = 1.3;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, [, , tenue] = TROUPE_VILLE[k >> 2], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = pied ? {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6} : {de: V(0, 4.42 * T, 40), vers: V(0, 4.42 * T, 0), fov: 3.4 * T};
		return (<><Studio /><Cam4 v={v} k={0} t={0} />
			{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" />}</>);
	}
	if (f < I_FIG) {
		const j = f - I_EXPR, tenue = TROUPE_VILLE[j < 8 ? 0 : 1][2], e = EXPR_FICHE[j % 8];
		return (<><Studio /><Cam4 v={{de: V(4, 4.42, 39.8), vers: V(0, 4.42, 0), fov: 3.1}} k={0} t={0} />
			{pret && <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...tenue} expr={e} />}</>);
	}
	if (f < I_HOM) {
		const g = f - I_FIG, eau = g % 2 === 1, groupe = (g >> 1) % 2, dos = g >= 4, L = eau ? FIG_E : FIG_S;
		return (<><Studio /><Cam4 v={{de: V(0, 2.95, 80), vers: V(0, 2.95, 0), fov: 15}} k={0} t={0} />
			{pret && L.slice(groupe * 5, groupe * 5 + 5).map((tenue, j) => <Perso4 key={j} nom={"F" + g + j} ouverts pos={[(j - 2) * 4.1, 0, 0]} lacet={dos ? 150 : [0, 15, -10, 25, -20][j]} t={t} ampl={0} {...tenue} expr="neutre" />)}</>);
	}
	const k = f - I_HOM;
	return (<><Studio /><Cam4 v={{de: k ? V(0, 2.4, 14) : V(9, 5, 10), vers: V(0, 0.8, 0), fov: 22}} k={0} t={0} />
		<Homard p={[0, 0, 0]} t={t} lacet={0} /></>);
};

/** Un plan par personnage dans son décor (sable de jour ou sous l'eau), lumière de scène. */
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), t = 1.3, [, info, tenue] = TROUPE_VILLE[i], eau = info.startsWith("eau");
	const O = MUR.O, w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const T = tenue.taille ?? 1, x = eau ? 6 : -6, P: V3 = w([x, 0, 6]), sujet: V3 = w([x, 4.7 * T, 6]);
	const de: V3 = w(eau ? [x + 2.4, 5.1, 16] : [x - 2.4, 5.1, 16]);
	return (<>
		<Cam4 v={{de: V(...de), vers: V(...w([x, 4.1 * T, 6])), fov: 30}} k={0} t={t} />
		<Eclairage4 amb="jour" {...(eau ? ECL_MUR.eau : ECL_MUR.sable)} cible={sujet} sujets={[new THREE.Vector3(...sujet)]} rayon={2.6} flou={1.5} net={new THREE.Vector3(...sujet)} />
		<group position={O}><LieuMurEau t={t} /></group>
		{pret && <Perso4 nom="S" ouverts pos={P} lacet={eau ? 10 : -10} t={t} ampl={0} {...tenue} expr="neutre" />}
	</>);
};

export const FicheVille: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_VILLE - 1), scene = f >= I_SCENE;
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			{scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}><Scene i={f - I_SCENE} /></ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Neutre f={f} /></ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
export type {Tenue4};
