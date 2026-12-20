// Grande fiche de « La deuxième vie » (Anime Cube, 17/12/2026) : tous les nouveaux personnages, Milo et Côme comme étalons.
// Images (P = 10 personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 gros plans d'expression (neutre, colère ou moqueur, surpris) ; 11P → 12P-1 un plan par personnage dans le village de
// jour (lumière de scène) ; puis 6 images de figurants de rang (mineurs, soldats, garde royale ; de face puis de trois quarts dos).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheDeuxiemeVie out/t4/deuxieme-vie/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_deuxieme_vie.py → out/t4/deuxieme-vie/fiche.jpg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {ECL_REF, PEAU_FONCEE} from "./EclRef";
import {COME, MILO} from "./Troupe4";
import {gardeRoyal, mineur, soldat, TROUPE_DEUXIEME_VIE} from "./TroupeDeuxiemeVie";
import type {Expr} from "./Visage4";

export const FICHE_DV: [string, string, Tenue4][] = [["Milo", "étalon (La flamme blanche)", MILO], ["Côme", "étalon (La flamme blanche)", COME], ...TROUPE_DEUXIEME_VIE];
const P = FICHE_DV.length, LACETS = [0, 40, 90, 180];
/** Deuxième expression : colère pour les héros, moquerie pour la brute et le Gardien. */
const EXPR2: Record<string, Expr> = {Varen: "moqueur", "Le Gardien": "moqueur"} as Record<string, Expr>;
export const exprFiche = (nom: string): Expr[] => ["neutre", EXPR2[nom] ?? "colere", "surpris"] as Expr[];
const I_TETES = P * 4, I_EXPR = P * 8, I_SCENE = P * 11, I_FIG = P * 12;
const I_BUSTE = I_FIG + 6;
/** Gros plans de buste (17/12/2026, tenues « premium ») : Kael roi puis Aurel garde puis un garde royal, de face, 3/4 et 3/4 dos. */
const BUSTES: [number, number][] = [[3, 0], [3, 35], [3, 150], [6, 0], [6, 35], [6, 150]];
const I_LEVE = I_BUSTE + BUSTES.length + 3;
/** Bras levé (17/12/2026, épaulières en lames) : Aurel garde de face et de 3/4, un garde royal de face ; bras droit levé de côté, bras gauche levé devant. */
const LEVES: [number, number][] = [[6, 0], [6, 40], [-1, 0]];
export const N_FICHE_DV = I_LEVE + LEVES.length;
const FIGS: Tenue4[][] = [Array.from({length: 5}, (_, i) => mineur(i + 1)), Array.from({length: 5}, (_, i) => soldat(i + 1)), Array.from({length: 5}, (_, i) => gardeRoyal(i + 1))];

const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), t = 1.3;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, [, , tenue] = FICHE_DV[k >> 2], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = pied ? {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6} : {de: V(0, 4.42 * T, 40), vers: V(0, 4.42 * T, 0), fov: 3.4 * T};
		return (<><Studio /><Cam4 v={v} k={0} t={0} />
			{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" />}</>);
	}
	if (f < I_SCENE) {
		const j = f - I_EXPR, [nom, , tenue] = FICHE_DV[Math.floor(j / 3)], e = exprFiche(nom)[j % 3], T = tenue.taille ?? 1;
		return (<><Studio /><Cam4 v={{de: V(4 * T, 4.42 * T, 39.8), vers: V(0, 4.42 * T, 0), fov: 3.1 * T}} k={0} t={0} />
			{pret && <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...tenue} expr={e} />}</>);
	}
	if (f >= I_LEVE) {
		const [p, lacet] = LEVES[f - I_LEVE], tenue = p >= 0 ? FICHE_DV[p][2] : gardeRoyal(2);
		return (<><Studio /><Cam4 v={{de: V(0, 3.4, 60), vers: V(0, 3.4, 0), fov: 7}} k={0} t={0} />
			{pret && <Perso4 nom="L" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" a={{brasD: [20, 95, 10], brasG: [120, 10, 20]}} />}</>);
	}
	if (f >= I_BUSTE) {
		const b = f - I_BUSTE, [p, lacet] = b < BUSTES.length ? BUSTES[b] : [-1, [0, 35, 150][b - BUSTES.length]];
		const tenue = p >= 0 ? FICHE_DV[p][2] : gardeRoyal(2), T = tenue.taille ?? 1;
		return (<><Studio /><Cam4 v={{de: V(0, 3.7 * T, 40), vers: V(0, 3.7 * T, 0), fov: 5.2 * T}} k={0} t={0} />
			{pret && <Perso4 nom="B" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" />}</>);
	}
	const g = f - I_FIG, groupe = g % 3, dos = g >= 3;
	return (<><Studio /><Cam4 v={{de: V(0, 2.95, 80), vers: V(0, 2.95, 0), fov: 15}} k={0} t={0} />
		{pret && FIGS[groupe].map((tenue, j) => <Perso4 key={j} nom={"F" + groupe + j} ouverts pos={[(j - 2) * 4.1, 0, 0]} lacet={dos ? 150 : [0, 15, -10, 25, -20][j]} t={t} ampl={0} {...tenue} expr="neutre" />)}</>);
};

/** Un plan par personnage dans la rue du village, en plein jour (préréglage `villeJour`). */
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), t = 1.3, [, , tenue] = FICHE_DV[i], L = LIEUX.village, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const T = tenue.taille ?? 1, Pp: V3 = [-2, 0, 22], sujet: V3 = [Pp[0], 4.7 * T, Pp[2]];
	const fonce = tenue.peau === "#9a6444";
	return (<>
		<Cam4 v={{de: V(...w([-0.4, 5.0 * T + 0.3, 33.5])), vers: V(...w([Pp[0], 3.0 * T + 0.4, Pp[2]])), fov: 30}} k={0} t={t} />
		<Eclairage4 amb="jour" {...L.ecl} {...ECL_REF.villeJour} {...(fonce ? PEAU_FONCEE : {})} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.6} flou={1.5} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && <Perso4 nom="S" ouverts pos={w(Pp)} lacet={12} t={t} ampl={0} {...tenue} expr="neutre" />}
	</>);
};

export const FicheDeuxiemeVie: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_DV - 1), scene = f >= I_SCENE && f < I_FIG;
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
