// Contrôle du décor de « La corde de lettres » (v09, 19/12/2026) : une image 9:16 par vue, cadrages proches des plans prévus
// (episodes/v09-corde-p1/plan-fabrication.md). Coordonnées en repère LOCAL du lieu (ajoutées à CORDE.O).
// Rendu : ../../node_modules/.bin/remotion render src/index-fiche-corde.tsx DecorCorde out/t4/corde/decor --sequence --image-format=jpeg --concurrency=1
// (`--props='{"nom":"1a-carte"}'` = une seule vue, `--props='{"vue":{…}}'` remplace le cadrage) puis outils/planche_corde.py grille.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4} from "./PersoVif4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {AnneauxCorde, CORDE, ECL_CORDE, LieuCorde, PropsLieuCorde, TasCorde} from "./LieuCorde";
import {CELESTE, FACTEUR_HAUT, MathildeAuFauteuil, POSE_PARAPLUIE, figurantBas, figurantHaut} from "./TroupeCorde";
import {LEO, MAIRE} from "./TroupeVille";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
export type VueDecor = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsLieuCorde>; acteurs?: Acteur[];
	mathilde?: boolean; sujet?: V3; rayon?: number; extra?: (t: number) => React.ReactNode; far?: number};
const A = (tenue: Tenue4, pos: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre"): Acteur => ({tenue, pos, lacet, a, expr});
const H = CORDE.YH;
const W = (o: V3): V3 => [o[0] + CORDE.O[0], o[1] + CORDE.O[1], o[2] + CORDE.O[2]];
const FIG_HAUT = [A(figurantHaut(1), [5.0, H, -3.6], -20, undefined, "sourire"), A(figurantHaut(2, {genre: "fille"}), [11.2, H, -5.6], -40, undefined, "sourire"), A(figurantHaut(5), [8.0, H, -10.0], 10, undefined, "joie")];
const FIG_BAS = [A(figurantBas(1), [-5.5, 0, 6.5], 160), A(figurantBas(2, {genre: "fille"}), [6.5, 0, -2.5], 220), A(figurantBas(3, {parapluie: true}), [-8.5, 0, -2.0], 120, POSE_PARAPLUIE)];

export const VUES_DECOR: VueDecor[] = [
	// 1a : la carte postale (vue en coupe) — image 0 de l'épisode
	{nom: "1a-carte", de: [0, 54, 122], vers: [0, 38, 0], fov: 42, ecl: {...ECL_CORDE.carte, cible: [0, 40, 0]}, lieu: {vue: "carte", seau: 48}, far: 1500, mathilde: true,
		acteurs: [A(LEO, CORDE.leo, 200, undefined, "sourire"), A(CELESTE, CORDE.celeste, 0, undefined, "joie"), ...FIG_HAUT, ...FIG_BAS]},
	// 1a fin de grue (la caméra est descendue)
	{nom: "1a-carte-bas", de: [0, 30, 118], vers: [0, 20, 0], fov: 41, ecl: {...ECL_CORDE.carte, cible: [0, 30, 0]}, lieu: {vue: "carte", seau: 40}, far: 1500, mathilde: true,
		acteurs: [A(LEO, CORDE.leo, 200, undefined, "sourire"), ...FIG_BAS]},
	// place d'en haut : balcon, poulie, Céleste, café
	{nom: "8b-poulie", de: [-5, H + 5.5, -11], vers: [0.6, H + 4.4, -0.8], fov: 46, ecl: ECL_CORDE.haut, lieu: {vue: "haut", seau: H + 1.4}, sujet: [1.1, H + 4.6, -1.0], rayon: 3,
		acteurs: [A(CELESTE, CORDE.celeste, 210, undefined, "joie"), ...FIG_HAUT]},
	// Céleste en gros plan au soleil (11a)
	{nom: "11a-celeste", de: [6.0, H + 4.9, 5.0], vers: [1.1, H + 4.5, -1.0], fov: 32, flou: 4, ecl: ECL_CORDE.haut, lieu: {vue: "haut", seau: H + 1.4}, sujet: [1.1, H + 4.6, -1.0], rayon: 2.6,
		acteurs: [A(CELESTE, CORDE.celeste, 35, undefined, "sourire")]},
	// terrasse du café (4c)
	{nom: "4c-terrasse", de: [1.0, H + 6.5, 6.0], vers: [8.6, H + 3.0, -7.5], fov: 58, ecl: ECL_CORDE.haut, lieu: {vue: "haut"}, sujet: [8.4, H + 4.5, -7], rayon: 5, acteurs: FIG_HAUT},
	// horloge à midi (15a)
	{nom: "15a-horloge", de: [-2.6, H + 6.0, 3.5], vers: [-6.5, H + 7.6, -5.5], fov: 34, ecl: ECL_CORDE.haut, lieu: {vue: "haut", heure: 11.98}},
	// mairie d'en haut + le maire (13b / 14a)
	{nom: "14a-mairie", de: [2.0, H + 5, -3.0], vers: [0, H + 6.5, -24], fov: 52, ecl: ECL_CORDE.haut, lieu: {vue: "haut"}, sujet: [1, H + 4.6, -13], rayon: 3,
		acteurs: [A(MAIRE, [1, H, -13], 15, undefined, "mepris"), A(FACTEUR_HAUT, [-3.5, H, -8.5], 30, undefined, "joie")]},
	// par-dessus le garde-corps : la mer de nuages, la corde qui plonge, le seau
	{nom: "3a-garde-corps", de: [-10, H + 5.0, 9], vers: [-3.8, H + 2.0, -3.0], fov: 54, ecl: ECL_CORDE.haut, lieu: {vue: "haut", seau: H - 6}, sujet: [-2.5, H + 4.6, -3.2], rayon: 3,
		acteurs: [A(FACTEUR_HAUT, [-4.2, H, -3.6], 10, {brasD: [100, 0, 10], brasG: [100, 0, 10]}, "joie")]},
	// place d'en bas : réverbères, boulangerie, passants
	{nom: "5b-place-bas", de: [4, 5.2, 17], vers: [-2, 4, -4], fov: 56, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: 4}, sujet: [0.9, 4.6, 1.7], rayon: 4, mathilde: true,
		acteurs: [A(LEO, CORDE.leo, 20), ...FIG_BAS]},
	// 6a : Léo au pied de la corde, Mathilde floue au fond
	{nom: "6a-leo-pied", de: [3.6, 4.0, 8.8], vers: [0.7, 4.7, 1.7], fov: 34, flou: 4, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.7, 1.7], rayon: 2.6, mathilde: true,
		acteurs: [A(LEO, CORDE.leo, 25, {cou: [-24, 0, 0]}, "neutre")]},
	// 13a : Mathilde qui tricote au pied de la corde
	{nom: "13a-mathilde", de: [-0.2, 4.6, 7.2], vers: [-3.5, 3.4, -2.0], fov: 38, flou: 3, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: 9}, sujet: [-3.4, 3.9, -1.9], rayon: 3, mathilde: true},
	// 6b / 13a : contre-plongée le long de la corde qui se perd dans le gris
	{nom: "6b-contreplongee", de: [2.2, 1.4, 5.0], vers: [0, 40, 0], fov: 62, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: 14}, mathilde: true},
	// 2b : dans la couche de brouillard, la corde qui traverse la purée
	{nom: "2b-dedans", de: [1.5, 38.4, 2.4], vers: [0.4, 40.3, 0], fov: 50, ecl: ECL_CORDE.dedans, lieu: {vue: "dedans", seau: 39.4}},
	// 12a : gros plan de la tresse
	{nom: "12a-tresse", de: [0.15, 4.2, 1.25], vers: [0, 4.0, 0], fov: 30, flou: 3, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null}, sujet: [0, 4, 0]},
	// 17c : la corde tombée, anneaux sur la ville, passant enseveli
	{nom: "17c-tas", de: [1.5, 12, 9.5], vers: [4, 0.8, 2.5], fov: 62, ecl: ECL_CORDE.bas, lieu: {vue: "bas", coupe: 74, chute: 1, seau: null}, mathilde: true,
		acteurs: [A(figurantBas(4), CORDE.passant, 200, undefined, "surpris"), A(LEO, [-1.6, 0, 4.4], 170, undefined, "choque")],
		extra: () => <><AnneauxCorde k={1} /><TasCorde p={CORDE.passant} /></>},
	// la corde coupée qui tombe en spirale (17b), vue en coupe
	{nom: "17b-chute", de: [0, 46, 118], vers: [0, 34, 0], fov: 44, ecl: {...ECL_CORDE.carte, cible: [0, 40, 0]}, lieu: {vue: "carte", coupe: 74, chute: 0.45, seau: null}, far: 1500},
];

const Scene: React.FC<{v: VueDecor}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	const vue: Vue4 = {de: new THREE.Vector3(...W(v.de)), vers: new THREE.Vector3(...W(v.vers)), fov: v.fov ?? 40, far: v.far ?? 900};
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	const {cible, ...ecl} = v.ecl as Partial<Eclairage4Props> & {cible?: V3};
	return (<>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={W(cible ?? v.sujet ?? v.vers)} sujets={v.sujet ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={CORDE.O}>
			<LieuCorde t={t} {...v.lieu} soleil={(ecl.soleil?.dir as V3 | undefined) ?? undefined} />
			{v.extra?.(t)}
			{pret && v.mathilde && <group position={CORDE.fauteuil} rotation={[0, THREE.MathUtils.degToRad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group>}
			{pret && v.acteurs?.map((a, i) => <PersoVif4 key={i} nom={"A" + i} pos={a.pos} lacet={a.lacet} t={t} {...a.tenue} a={a.a} expr={a.expr ?? "neutre"} vif={0.5} />)}
		</group>
	</>);
};
export const N_DECOR_CORDE = VUES_DECOR.length;
export const DecorCorde: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDecor>; nom?: string};
	const base = ip.nom ? VUES_DECOR.find((v) => v.nom === ip.nom)! : VUES_DECOR[Math.min(f, VUES_DECOR.length - 1)];
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={{...base, ...(ip.vue ?? {})}} /></ThreeCanvas>
	</AbsoluteFill>);
};
