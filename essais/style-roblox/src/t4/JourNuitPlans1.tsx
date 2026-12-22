// « Le jour et la nuit » p1 (v18) : plans 1a à 21a (lignes 1 à 21 du plan de fabrication = indices 0 à 20 de lignes.json).
// Acteurs = données pures (`acteurs`), objets et lumières dans `deco`. Coordonnées LOCALES de LieuJourNuit (origine JN.O).
// Caméra : déjà en mouvement à l'image 0 du plan (vitesse constante, `av` / `autour`), aucun tremblement.
import React from "react";
import * as THREE from "three";
import type {Angles4, Tenue4} from "./Perso4";
import type {V3} from "./Decor4";
import {MainDoigtsSeule, MainsQuiSeTiennent} from "../../../../bibliotheque/three/objets/MainsDoigts";
import {LingeEtendu} from "../../../../bibliotheque/three/objets/LingeEtendu";
import type {Passant} from "./CarteJourNuit";
import {boite} from "./Archi4";
import {matUni} from "./Mat4";
import {ECL_JN, JN} from "./LieuJourNuit";
import {melanger, pose} from "./Poses4";
import {CARTE_JN, DUREE_CARTE_JN, GensCarte, PASSANTS, SUJETS_CARTE} from "./CarteJourNuit";
import {BOULANGER, GARCON, HOMME_NUIT, LILA, MAIN_JOUR, MAIN_NUIT, POSE_ETOILE, figurantJour, figurantNuitJN} from "./TroupeJourNuit";
import {EtoileEnMain} from "./AccessoiresJourNuit";
import {LanterneFer} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {EtoilePapier, Miche} from "../../../../bibliotheque/three/objets/ObjetsBoulangerie";
import {paume, 
	AcT, ARGENT, DORE, Plan, L, M, assisBarque, autour, av, cl, k01, lerp3, mainM, mx, rad, raconte, rampe, tendre, tete, v3, t3, Vue, add3,
} from "./JourNuitCommun";
import {Vignettes} from "./JourNuitVignettes";

// ---------------------------------------------------------------- débuts de plans (calés sur les mots ; indices de lignes.json)
export const T1 = {
	a1: 0, b1: M(0, "Au") - 0.06, c1: M(0, "Et") - 0.05,
	a2: L(1) - 0.1, a2b: M(1, "On") - 0.05, b2: M(1, "Les") - 0.06,
	a3: L(2) - 0.08, b3: M(2, "la", 0, 1) - 0.05, c3: M(2, "et") - 0.04,
	a4: L(3) - 0.05, b4: M(3, "On") - 0.06,
	a5: L(4) - 0.1, b5: M(4, "exactement") + 0.1,
	a6: L(5) - 0.1, b6: M(5, "à") - 0.1, c6: M(5, "au") - 0.05,
	a7: L(6) - 0.1, a7b: M(6, "jour") - 0.15, b7: M(6, "Une") - 0.06,
	a8: L(7) - 0.1, b8: M(7, "Personne") - 0.07,
	a9: L(8) - 0.06, a9b: M(8, "sursaute") - 0.12,
	a10: L(9) - 0.06, b10: M(9, "des") - 0.06,
	a11: L(10) - 0.06, b11: M(10, "marche") - 0.05, c11: M(10, "et") - 0.05,
	a12: L(11) - 0.08,
	a13: L(12) - 0.07, b13: M(12, "Tout") - 0.1,
	a14: L(13) - 0.06, b14: M(13, "et") - 0.06, c14: M(13, "Une") - 0.05,
	a15: L(14) - 0.06,
	a16: L(15) - 0.08, a16b: M(15, "Donc") - 0.06,
	a17: L(16) - 0.08, b17: M(16, "s'est") - 0.05,
	a18: L(17) - 0.08, a18b: M(17, "d'être") - 0.05, b18: M(17, "Et") - 0.06, c18: M(17, "à", 0, 1) - 0.05,
	a19: L(18) - 0.08, b19: M(18, "Le") - 0.07,
	a20: L(19) - 0.07, b20: M(19, "Les") - 0.07,
	a21: L(20) - 0.07, a212: M(20, "Moi") - 0.1, fin21: L(21) - 0.08,
};
const T = T1;

// ---------------------------------------------------------------- distribution
type O = Partial<AcT>;
const gar = (t: number, o: O = {}): AcT => ({nom: "garcon", t, ...GARCON, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const lil = (t: number, o: O = {}): AcT => ({nom: "lila", t, ...LILA, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const boul = (t: number, o: O = {}): AcT => ({nom: "boulanger", t, ...BOULANGER, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const per = (t: number, nom: string, tn: Tenue4, pos: V3, lacet: number, o: O = {}): AcT => ({nom, t, ...tn, pos, lacet, expr: "neutre", ...o} as AcT);
// figurants (créés une fois)
const FJ = [figurantJour(8, {genre: "garcon"}), figurantJour(5, {genre: "fille"}), figurantJour(3, {genre: "fille"}), figurantJour(12, {genre: "garcon"}), figurantJour(2, {genre: "fille"}), figurantJour(7, {genre: "garcon"})];
const FN = [figurantNuitJN(3, {genre: "fille"}), figurantNuitJN(6, {genre: "garcon"}), figurantNuitJN(5, {genre: "garcon"}), figurantNuitJN(2, {genre: "fille"}), figurantNuitJN(9, {genre: "garcon"})];

// ---------------------------------------------------------------- la barque : deux sièges (garçon à gauche vu de dos = x−, Lila à droite)
const SG = JN.barque.sieges.gauche.pos, SD = JN.barque.sieges.droite.pos;
const GENOUX: Angles4 = {brasD: [34, -6, 10, 0, 0], brasG: [34, -6, 10, 0, 0]};
/** mains posées à plat sur la coque, derrière les hanches ; coudes sur les genoux */
const COQUE: Angles4 = {brasD: [-18, 3, 6, 0, 0], brasG: [-18, 3, 6, 0, 0]};
const COUDES: Angles4 = {taille: [22, 0, 0], brasD: [44, -6, 58, 0, 0], brasG: [44, -6, 58, 0, 0]};
/** petit geste de conteur, bas devant le ventre */
const petit = (t: number, ph: number): [number, number, number, number, number] => [30 + 6 * Math.sin(t * 2.6 + ph), 2 + 3 * Math.sin(t * 1.9 + ph), 46 + 14 * Math.sin(t * 3.1 + ph), 0, 0];
/** tourné vers la ville (|lacet| < 90, gros plans lac derrière) : assis côté ville, les jambes hors de la coque */
const face = (p: V3, lacet?: number): V3 => (Math.abs(lacet ?? 180) < 90 ? [p[0], p[1], 2 * JN.barque.pos[2] - p[2]] : p);
/** regard tourné vers le voisin : positif = vers SA gauche (le monde −x quand on fait face au lac) */
const G = (t: number, o: O & {cou?: [number, number, number]; a?: Angles4} = {}): AcT => {const {cou, a, ...r} = o; return gar(t, {pos: face(SG, r.lacet), lacet: 180, a: assisBarque({...GENOUX, ...(cou ? {cou} : {}), ...a}), ...r});};
const Li = (t: number, o: O & {cou?: [number, number, number]; a?: Angles4; etoile?: boolean} = {}): AcT => {
	const {cou, a, etoile = true, ...r} = o;
	return lil(t, {pos: face(SD, r.lacet), lacet: 180, a: assisBarque({...GENOUX, ...(cou ? {cou} : {}), ...a}), ...(etoile ? {objetD: ETOILE_MAIN} : {}), ...r});
};
const ETOILE_MAIN = <EtoileEnMain s={2.4} lumiere={0.25} decale={[0, 0.2, 1.0]} rot={[90, 0, 0]} />;
/** étoile tenue par une main : point de l'étoile dans le repère du lieu */
const etoileEn = (a: AcT, cote: 1 | -1 = -1) => new THREE.Vector3(0, 0.2, 1.0).applyMatrix4(mainM(a, cote));

/** Lila, l'étoile levée sous le menton (bras droit posé par IK) ; `lacet` 0 = face à la ville (caméra), lac derrière */
const LiE = (t: number, o: Parameters<typeof Li>[1] = {}): AcT => {
	const l = Li(t, {...o, etoile: false}), h = tete(l), r = rad(l.lacet);
	return tendre(l, -1, v3([h[0] + Math.sin(r) * 1.25 - Math.cos(r) * 0.15, h[1] - 1.9, h[2] + Math.cos(r) * 1.25 + Math.sin(r) * 0.15]));
};
/** l'étoile tenue droite par sa pointe du bas, tournée vers l'angle `ry` */
const EtoileDroite: React.FC<{a: AcT; ry?: number; s?: number; dec?: number}> = ({a, ry = 0, s: e = 1.5, dec = 0.95}) => {
	const p = paume(a, -1), r = rad(a.lacet);
	return <group position={[p.x + Math.sin(r) * 0.45 + Math.cos(r) * dec, p.y + 0.3 * e, p.z + Math.cos(r) * 0.45 - Math.sin(r) * dec]} rotation={[0, rad(ry), 0.1]}><EtoilePapier s={e} lumiere={0.3} /></group>;
};
/** crépuscule des gros plans : clé dorée, moins d'orange */
const dore = (s: number) => {const c = crep(s); return {...c, face: {c: "#fff0d8", i: 4, az: 0, el: 8}, etal: {...c.etal, sat: 0.18, contraste: 0.1}};};

// ---------------------------------------------------------------- lumières et décor
/** phare à droite du soleil dans le cadre pour une caméra posée en (x, z) */
const phx = (x: number, z: number) => x + 0.15 * (z + 410);
const crep = (s: number, e = 0) => ECL_JN.crep(s, e);
const LC = (s: number, o: object = {}) => ({lum: "crep" as const, soleil: s, phare: cl((0.9 - s) * 1.6, 0.25, 1), ...o});
const JOUR = {lum: "jour" as const};
const NUIT = {lum: "nuit" as const, etoiles: 1, phare: 0.8};

/** étal de marché (repère du lieu) : table, auvent rayé, pains */
const Etal: React.FC<{p: V3; c: string}> = ({p, c}) => (<group position={p}>
	<mesh geometry={boite(2.6, 0.3, 3.6)} material={matUni("#8a5a38", 0.85)} position={[0, 2.1, 0]} castShadow receiveShadow />
	{[[-1.1, -1.6], [1.1, -1.6], [-1.1, 1.6], [1.1, 1.6]].map(([x, z], i) => <mesh key={i} geometry={boite(0.22, 6.2, 0.22)} material={matUni("#5a3a22", 0.9)} position={[x, 3.1, z]} castShadow />)}
	{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={boite(3.0, 0.18, 0.66)} material={matUni(i % 2 ? "#f2ead8" : c, 0.9)} position={[0, 6.3, -1.65 + i * 0.66]} rotation={[0, 0, 0.12]} castShadow />)}
	{[-1.1, 0, 1.1].map((z, i) => <group key={i} position={[0, 2.25, z]}><Miche s={0.5} ry={i * 40} /></group>)}
</group>);
/** lanterne dans la main droite d'un passant de nuit */
const LANT = <group position={[0, -1.35, 0.25]}><LanterneFer s={0.85} allume={1} /></group>;

// ---------------------------------------------------------------- 4b : la lanterne posée sur la marche de la rive de nuit
const MARCHE_B: V3 = [7.75, -1.6, 81.6], T_POSE = M(3, "marches") - 0.05;
const mainLanterne = (t: number): V3 => {
	const haut: V3 = [8.1, 0.75, 81.6], bas: V3 = [MARCHE_B[0], MARCHE_B[1] + 1.6, MARCHE_B[2]];
	if (t <= T_POSE) return lerp3(haut, bas, rampe(t, T.b4, T_POSE));
	return lerp3(bas, [8.6, 0.95, 81.7], rampe(t, T_POSE + 0.08, T_POSE + 0.6));
};
const porteurLant = (t: number): AcT => tendre(gar(t, {pos: [9.05, -0.8, 81.3], lacet: -90, a: {...pose("unGenou", 0), taille: [18, 0, 0], cou: [-7, 0, 0], brasG: [20, 8, 40, 0, 0]}, expr: "sourire", regard: [0, -0.15], vif: 1}), -1, v3(mainLanterne(t)));

// ---------------------------------------------------------------- 5 : l'homme de la nuit dans la ruelle (mêmes place et pas avant / après)
const T_EFF = M(4, "t'effaces") - 0.05;
const U_REV = T_EFF + 0.5 - T.a5;                                       // temps de marche à l'endroit où il disparaît puis réapparaît
const uRuelle = (t: number) => (t < T.b5 ? Math.min(t - T.a5, U_REV) : U_REV + 0.3 * (t - T.b5));
const homme = (t: number, fx?: AcT["fx"]): AcT => {
	const u = uRuelle(t);
	return per(t, "homme", HOMME_NUIT, [30 - 1.3 * u, 0, 150.3], -90, {a: pose("marcher", u, {vitesse: 0.75}), expr: "neutre", fx, vif: 1});
};
/** une seule avancée de caméra sur les deux moments (aube puis soir) */
const vue5 = (t: number): Vue => {const k = k01(t, T.a5, T.a6), de: V3 = [mx(19.0, 20.0, k), mx(4.8, 4.6, k), mx(151.0, 150.8, k)]; return {de, vers: [30, 3.6, 150.2], fov: 38};};

// ---------------------------------------------------------------- 6 : la chambre
const CHAMBRE = {...ECL_JN.chambre, cleAuto: false};
const CH = JN.chambre, C = (p: V3): V3 => add3(CH.O, p);
const LIT_X = CH.lit[0];
/** couverture tirée : bord côté tête en z (repère de la chambre) */
const bordCouv = (t: number) => mx(-2.2, -3.1, rampe(t, T.b6 + 0.1, T.b6 + 0.85));
const COUCHE: Angles4 = {racine: [0, -90, 0], brasD: [6, 6, 8, 0, 0], brasG: [6, 6, 8, 0, 0], jambeD: [0, 0, 0, 3], jambeG: [0, 0, 0, 3]};
const couche = (t: number, o: O & {cou?: [number, number, number]; mains?: boolean} = {}): AcT => {
	const {cou = [24, 0, 0], mains = true, ...r} = o;
	let a = per(t, "homme", HOMME_NUIT, C([LIT_X, 0.75, -1.7]), 0, {a: {...COUCHE, cou}, parties: [], vif: 0.6, humeur: "calme", ...r});
	if (mains) {
		const z = bordCouv(t) + 0.12;
		a = tendre(a, 1, v3(C([LIT_X + 1.15, 3.55, z]))); a = tendre(a, -1, v3(C([LIT_X - 1.15, 3.55, z])));
	}
	return a;
};
const Couverture: React.FC<{t: number}> = ({t}) => {
	const z = bordCouv(t), l = 2.3 - z;
	return (<group position={C([LIT_X, 0, 0])}>
		<mesh geometry={boite(5.0, 1.3, 1)} material={matUni("#9a4e48", 0.95)} position={[0, 3.05, z + l / 2]} scale={[1, 1, l]} castShadow receiveShadow />
		<mesh geometry={boite(5.05, 1.4, 0.55)} material={matUni("#eee6d6", 0.95)} position={[0, 3.07, z + 0.27]} castShadow />
	</group>);
};
const fenetreDe = (t: number) => mx(0.28, 0.9, k01(t, T.a6, T.a7));

// ---------------------------------------------------------------- 7a : les deux rives apparaissent sur le quai
// groupe sur le grand quai (z ≤ 19 : au-delà ce sont les maisons), face au lac, entre le belvédère et les arbres
const QUAI: {tn: Tenue4; p: V3; l: number; c: string; d: number}[] = [
	{tn: FJ[2], p: [-27.4, 0.06, 10.5], l: 95, c: DORE, d: 0.0},
	{tn: FN[0], p: [-24.3, 0.06, 10.8], l: -95, c: ARGENT, d: 0.12},
	{tn: FJ[3], p: [-30.2, 0.06, 6.0], l: 40, c: DORE, d: 0.35},
	{tn: FN[1], p: [-26.4, 0.06, 5.4], l: -20, c: ARGENT, d: 0.5},
	{tn: FJ[4], p: [-22.8, 0.06, 5.8], l: -60, c: DORE, d: 0.7},
	{tn: FN[3], p: [-30.6, 0.06, 12.6], l: 110, c: ARGENT, d: 0.85},
];
/** salut ; `k` 0…1 = le bras monte depuis le repos (jamais de bascule d'une image à l'autre) */
const salue = (t: number, ph: number, cote: "brasD" | "brasG" = "brasD", k = 1): Angles4 => ({[cote]: [mx(6, 70 + 6 * Math.sin(t * 4 + ph), k), mx(6, 34 + 8 * Math.sin(t * 6 + ph), k), mx(12, 62, k), 0, mx(4, 0, k)], cou: [mx(2, 6 + 4 * Math.sin(t * 2.4 + ph), k), 0, 0]} as Angles4);

// ---------------------------------------------------------------- 3c, 4a : de vraies pièces de linge en travers de la rivière
const Cordes3c: React.FC<{t: number}> = ({t}) => (<>
	{([[161, 13.5, 0], [170, 20, 1], [180, 27.5, 2]] as [number, number, number][]).map(([z, y, i]) => (
		<group key={i} position={[0.5, y, z]}><LingeEtendu t={t + i} long={34} pieces={[
			{k: "chemise", x: -6.5 + i, c: "#e8485c"}, {k: "drap", x: -3.0 + i, c: "#fbf6ea", raye: "#3a78c0"}, {k: "pantalon", x: 0.4 + i, c: "#3c5a8c"},
			{k: "chemise", x: 3.2 + i, c: "#f7f3e8"}, {k: "drap", x: 6.6 + i, c: "#f4d25a"}, {k: "chemise", x: 9.6 + i, c: "#4aa878"}]} /></group>))}
</>);
const Cordes4a: React.FC<{t: number}> = ({t}) => (<>
	<group position={[0.2, 10.6, 50]}><LingeEtendu t={t} long={26} lueur={0.28} pieces={[
		{k: "chemise", x: -3.6, c: "#e8485c"}, {k: "drap", x: -0.2, c: "#fdf6e6", raye: "#e0a030", l: 3.2, h: 3.6}, {k: "chemise", x: 3.3, c: "#4a86c8"}]} /></group>
	<group position={[1.2, 13.6, 44]}><LingeEtendu t={t + 2} long={26} lueur={0.2} pieces={[{k: "pantalon", x: -4.6, c: "#3c5a8c"}, {k: "chemise", x: 4.6, c: "#f7f3e8"}]} /></group>
</>);

// ---------------------------------------------------------------- 8a : deux mains qui se lâchent
const T_LACHE = M(7, "disparaisse") - 0.25;
const MAINS_X = -25.6, MAINS: V3 = [MAINS_X, 2.55, -5];
const sol8 = (t: number) => (t < T_LACHE ? mx(0.62, 0.22, k01(t, T.a8, T_LACHE)) : mx(0.22, 0.03, k01(t, T_LACHE, T.b8)));
const Mains8: React.FC<{t: number}> = ({t}) => (
	<group position={[MAINS[0], MAINS[1] + 0.03 * Math.sin(t * 2.2), MAINS[2]]} rotation={[0.55, -0.4, 0]} scale={0.8}>
		<MainsQuiSeTiennent ouvre={rampe(t, T_LACHE, T_LACHE + 0.95)} decale={-0.1} ecart={0.07} gauche={{peau: "#f6cfa8", manche: "#d9a414", poignet: "#fff0c0"}} droite={{peau: "#6e3f28", manche: "#1f2a80", poignet: "#8c9ae8"}} />
		<pointLight position={[0, 0.8, 2.6]} color="#ffffff" intensity={8} distance={9} decay={2} />
	</group>);

// ---------------------------------------------------------------- 9a : le boulanger sursaute, le pain tombe
// clé fixe : la clé automatique changeait de source d'une image à l'autre (saut de lumière)
const BOUL_ECL = {...ECL_JN.boulangerie, cleAuto: false};
const BOUL_GP = {...BOUL_ECL, face: {c: "#fff8f2", i: 1.0, az: 0, el: 8}, etal: {...BOUL_ECL.etal, expo: 0.74}};
const T_SURS = M(8, "sursaute") + 0.02;
const sursaute = (t: number) => (t < T_SURS ? 0 : Math.min(1, (t - T_SURS) / 0.12) * (1 - 0.55 * rampe(t, T_SURS + 0.5, T_SURS + 1.2)));
const boulComptoir = (t: number): AcT => {
	const s = sursaute(t);
	const b = boul(t, {pos: [-27.0, 0.06, 82.2], lacet: 90, a: {taille: [mx(8, -16, s), 0, 0], cou: [mx(8, -12, s), 0, 0], racine: [mx(0, 0.25, s), mx(3, -8, s), 0], brasD: [mx(14, 6, s), mx(8, 30, s), mx(30, 34, s), 0, 0], brasG: [50, 6, 50, 0, 0]},
		expr: [[0, "neutre"], [T_SURS, "surpris"]], regard: [0, 0], vif: 1});
	// gros plan 9a2 : bras bas et ouverts, rien devant le visage ; la miche est devant le ventre et tombe
	if (t >= T.a9b) return {...b, a: {...b.a, taille: [mx(1, -16, s), 0, 0], cou: [mx(-7, -12, s), 0, 0], brasD: [mx(34, 12, s), mx(8, 30, s), mx(46, 24, s), 0, 0], brasG: [mx(34, 12, s), mx(8, 30, s), mx(46, 24, s), 0, 0]}} as AcT;
	const v: AcT = {...b, a: {...b.a, taille: [9 + 3 * Math.sin(t * 3.1), 4 * Math.sin(t * 2.2), 0], cou: [6 + 4 * Math.sin(t * 3.6), 9 * Math.sin(t * 2.4), 3 * Math.sin(t * 1.7)], brasD: [12 + 6 * Math.sin(t * 4), 8, 26, 0, 0], brasG: [12, 8, 26, 0, 0]}, parties: ["cou", "taille", "epaules"], expr: "sourire", vif: 1.3} as AcT;
	return tendre(v, 1, v3([-25.5, 3.3 + 0.18 * Math.sin(t * 4), 81.9 + 0.2 * Math.sin(t * 2.5)]));
};
const PainTombe: React.FC<{t: number; b: AcT}> = ({t, b}) => {
	if (t < T.a9b) return <group position={new THREE.Vector3(0, -0.2, 0.55).applyMatrix4(mainM(b, -1))}><Miche s={0.75} /></group>;
	const u = t - T_SURS, depart = new THREE.Vector3(-25.75, 3.55, 82.15), fond = 3.32;
	const p = depart.clone();
	if (u > 0) {
		const tc = Math.sqrt((depart.y - fond) / 7), v = Math.min(u, tc);
		p.set(depart.x + 0.35 * Math.min(u, tc + 0.2), depart.y + 0.9 * v - 7 * v * v - 0.9 * v * (v / tc), depart.z);
		if (u >= tc) p.y = fond + 0.35 * Math.exp(-(u - tc) * 6) * Math.abs(Math.sin((u - tc) * 13));
	}
	return <group position={p} rotation={[0, 0, -Math.min(1, Math.max(0, u * 2.5)) * 0.6]}><Miche s={0.7} /></group>;
};

const P10: V3 = [-13.6, 0.06, 70];

// ---------------------------------------------------------------- 11a : la miche posée sur la marche de la boulangerie
const T_MICHE = M(10, "pain") + 0.35;
const MICHE_P: V3 = [-16.55, 0.5, 88.4];
const poseur = (t: number): AcT => {
	const k = rampe(t, T.a11, T_MICHE), r = rampe(t, T_MICHE + 0.1, T_MICHE + 0.6);
	const b = boul(t, {pos: [-15.3, 0.02, 87.3], lacet: -42, a: {...pose("unGenou", 0), taille: [mx(8, 24, k) - 8 * r, 0, 0], cou: [-6, 14, 0], brasG: [20, 10, 40, 0, 0]}, expr: "tendre", regard: [-0.2, -0.2], vif: 1});
	const cible = lerp3(lerp3([-16.1, 2.6, 88.4], [MICHE_P[0] + 0.15, MICHE_P[1] + 0.8, MICHE_P[2]], k), [-16.0, 1.9, 88.5], r);
	return tendre(b, -1, v3(cible));
};

// ---------------------------------------------------------------- 21a : l'étoile passe d'une main à l'autre
const T_DON = M(20, "Moi") + 0.3, T_PRIS = M(20, "ton") + 0.2;
const X21 = JN.barque.pos[0], PT21: V3 = [X21, 3.6, 7.3];
/** insert de profil, à hauteur des mains : Lila tend l'étoile par une pointe, la main du garçon la prend par l'autre, puis la sienne se retire */
const Don21: React.FC<{t: number}> = ({t}) => {
	const kl = rampe(t, T.a212, T_DON), kg = rampe(t, T.a212 + 0.1, T_PRIS), kr = rampe(t, T_PRIS + 0.1, T_PRIS + 0.75);
	const sx = mx(0.45, 0, kl) - 0.22 * kr, sy = mx(-0.28, 0, kl) + 0.03 * Math.sin(t * 2.4) + 0.08 * kr;
	const lx = sx + 0.66 + 0.7 * kr, ly = sy - 0.1 - 0.35 * kr;
	const gx = mx(-2.6, sx - 0.66, kg), gy = mx(sy - 0.75, sy - 0.04, kg);
	return (
		<group position={PT21}>
			<group position={[sx, sy, 0.1]} rotation={[0, 0, -0.12 + 0.1 * kr]}><EtoilePapier s={1.0} lumiere={0.5} /></group>
			<group position={[lx, ly, -0.02]} rotation={[0, Math.PI + 0.12, mx(0.2, 0.08, kl) - 0.12 * kr]} scale={0.66}><MainDoigtsSeule peau="#f6dfd0" manche="#27306a" poignet="#c8d0e8" pli={mx(0.42, 0.12, kr)} /></group>
			<group position={[gx, gy, 0]} rotation={[0, -0.12, 0.08]} scale={0.66}><MainDoigtsSeule peau="#e4bb90" manche="#d29216" poignet="#f4e2c4" pli={mx(0, 0.45, rampe(t, T_DON, T_PRIS + 0.05))} /></group>
			<pointLight position={[0, 0.8, 2.6]} color="#ffe2cc" intensity={2.5} distance={9} decay={2} />
		</group>);
};

/** 8b : qui part, d'où, vers où (lacet), et avec quel retard */
const DEPARTS: [Tenue4, number, number, number, number][] = [
	[FJ[2], -29.8, 5.6, 274, 0.05], [FN[1], -28.2, 3.3, 274, 0.15], [FJ[3], -25.7, 3.6, 86, 0.1], [FN[3], -23.9, 6.1, 86, 0.2], [FJ[1], -28.7, 8.6, 348, 0.3], [FN[4], -25.8, 9.3, 10, 0.25],
];
/** 18a : Lila arrive et s'assoit sur la barque, tournée vers la ville */
const assoit = (t: number): AcT => {
	const k = rampe(t, T.a18 + 0.3, T.a18 + 0.9), w = k01(t, T.a18, T.a18 + 0.55);
	const s = face(SD, -60), dep = [s[0] + 2.2, 0, s[2] + 0.5] as V3;
	const marche = pose("marcher", t - T.a18, {vitesse: 0.75});
	const assis = assisBarque({...GENOUX, brasD: [42, -8, 46, 0, 0]});
	const l = lil(t, {pos: lerp3(dep, s, rampe(w, 0, 1)), lacet: mx(-78, -60, k), a: melanger(marche, assis, k), expr: [[0, "neutre"], [T.a18 + 0.7, "tendre"]], regard: [0, 0.1], humeur: "calme"});
	return tendre(l, -1, v3(etoile18(l)));
};
/** point de l'étoile de 18a : devant la poitrine, sous le menton */
const etoile18 = (l: AcT): V3 => {const h = tete(l), r = rad(l.lacet); void r; return [h[0] - 0.3, h[1] - 1.8, h[2] + 1.9];};

// ================================================================ les plans
const sursautBarque = (t: number, t0: number) => rampe(t, t0, t0 + 0.14) * (1 - rampe(t, t0 + 0.6, t0 + 1.3));
const T_APP = T.b14 + 0.08;                                              // Lila se rassemble
const T_SG = T_APP + 0.95;                                               // le garçon sursaute
const T_PART = M(16, "j'ai") - 0.45;                                     // le garçon s'efface (« j'ai disparu »)

/** plan sur la barque : lumière de crépuscule, soleil donné (constant ou qui descend) */
const bq = (n: string, t: number, soleil: (t: number) => number, etoiles = 0, o: object = {}) => ({
	n, t, ecl: (x: number) => crep(soleil(x), etoiles), lieu: (x: number) => LC(soleil(x), {etoiles, ...o}),
});
const desc = (a: number, b: number, s0: number, s1: number) => (t: number) => mx(s0, s1, k01(t, a, b));

const tete0 = (a: AcT) => tete(a);
/** têtes des deux sièges au repos (cibles de caméra fixes) */
const TG = tete0(G(0)), TL = tete0(Li(0));
const etoile14 = etoileEn(Li(T.c14, {a: {brasD: [24, 14, 58, 0, 0]}, vif: 0}));

/** 1a : la carte validée par Sacha, mêmes six passants ; les deux du jour commencent à peine à s'effacer (encore visible au milieu du plan) */
const PASSANTS_1A: Passant[] = PASSANTS.map((p) => (p.sens === "part" ? {...p, age: -0.4} : p.sens === "vient" ? {...p, age: (p.age ?? 0) - 1} : p));

export const PLANS_1: Plan[] = [
	// ======================================== ligne 1 : la carte postale
	{n: "1a", t: T.a1, dit: "Dans cette ville, au lever du soleil, les gens de la nuit s'effacent.", st: 330,
		vue: (t) => {const u = t / DUREE_CARTE_JN, c = CARTE_JN; return {de: [c.de[0], c.de[1] - 0.45 * u, c.de[2] - 3.2 * u], vers: c.vers, fov: c.fov - 2.5 * u, far: 2600};},
		ecl: {...ECL_JN.crep(CARTE_JN.soleil, 0), flou: 0}, lieu: {lum: "crep", soleil: 0.5, phare: 0.7, phareX: CARTE_JN.phareX}, sujets: SUJETS_CARTE, rayon: 4,
		monde: ({d}) => <GensCarte t={d} passants={PASSANTS_1A} />},
	{n: "1b", t: T.b1, dit: "Au coucher du soleil, c'est nous.", st: 1400,
		vue: (t) => autour([-53, 3.0, 9], 24, 22.5 - (t - T.b1) * 1.6, 0, {fov: 30, dy: 1.0, flou: 2}), ecl: crep(0.55), lieu: LC(0.55, {phareX: -38}),
		sujets: [[-53, 4.2, 9]], rayon: 3.5,
		acteurs: ({t, d}) => [per(t, "passant", figurantJour(10, {genre: "garcon"}), [-53, 0.06, 9], 22, {a: {...pose("repos", t), cou: [-3, mx(-24, 14, rampe(d, 0.05, 0.5)), 0]}, expr: "sourire", regard: [0, 0.05], vif: 1.6, humeur: "calme", fx: {age: d - 0.45, sens: "part", c: DORE, duree: 0.7, bande: 0.7}})]},
	{n: "1c", t: T.c1, dit: "Et on ne partage qu'une seule minute.",
		vue: av([-48, 7, -4], [-49, 6.3, -70], 0.3, {fov: 40}), ecl: (t) => crep(desc(T.c1, T.a2, 0.58, 0.48)(t)), lieu: (t) => LC(desc(T.c1, T.a2, 0.58, 0.48)(t), {phareX: 14}), sujets: []},
	// ======================================== ligne 2 : le jour, la rive est ; la rive ouest, la nuit
	{n: "2a", t: T.a2, dit: "Moi, je suis du jour.",
		vue: av([-13.5, 5.9, 128], [-13.6, 3.2, 108], 0.16, {fov: 40}), ecl: ECL_JN.jour, lieu: JOUR, sujets: [[-13.6, 4.2, 116]], rayon: 8,
		deco: () => <><Etal p={[-16.0, 0, 111]} c="#c0402c" /><Etal p={[-11.4, 0, 100]} c="#3a70a8" /></>,
		acteurs: ({t, d}) => [
			gar(t, {pos: [-13.4, 0.06, 115 + 2.0 * d], lacet: 0, a: pose("marcher", d, {vitesse: 0.85}), expr: "sourire", regard: [0, 0], humeur: "joyeux"}),
			per(t, "m1", FJ[1], [-16.4, 0.06, 104], -80, {a: {brasD: raconte(t, 1)}, expr: "sourire", humeur: "joyeux"}),
			per(t, "m2", FJ[3], [-9.9, 0.06, 103], -110, {expr: "sourire", a: {cou: [4, 0, 6]}}),
			per(t, "m3", FJ[5], [-17.0, 0.06, 95 + 1.7 * d], 0, {a: pose("marcher", d + 0.4, {vitesse: 0.75}), humeur: "calme"})]},
	{n: "2a2", t: T.a2b, dit: "On vit sur la rive est.",
		vue: av([-10.6, 9.0, 131], [-14.2, 3.6, 100], 0.18, {fov: 42}), ecl: ECL_JN.jour, lieu: JOUR, rayon: 6, sujets: [[-13.4, 4.2, 116]],
		deco: () => <><Etal p={[-16.0, 0, 106]} c="#c0402c" /><Etal p={[-11.0, 0, 94]} c="#3a70a8" /></>,
		acteurs: ({t, d}) => [
			gar(t, {pos: [-13.4, 0.06, 117 - 2.0 * d], lacet: 180, a: {...pose("marcher", d, {vitesse: 0.85}), cou: [-3, -30, 0]}, expr: "sourire", humeur: "joyeux"}),
			per(t, "m1", FJ[1], [-16.2, 0.06, 105], 40, {a: {brasD: raconte(t, 1)}, expr: "sourire", humeur: "joyeux"}),
			per(t, "m2", FJ[3], [-10.6, 0.06, 101], -30, {expr: "sourire", humeur: "joyeux"}),
			per(t, "m5", FJ[4], [-12.6, 0.06, 90 + 1.6 * d], 0, {a: pose("marcher", t, {vitesse: 0.7})})]},
	{n: "2b", t: T.b2, dit: "Les gens de la nuit vivent sur la rive ouest.",
		vue: av([14.3, 5.8, 134], [14, 3.4, 106], 0.17, {fov: 40}), ecl: {...ECL_JN.nuit, cleAuto: false}, lieu: NUIT, sujets: [[13.6, 4.2, 117]], rayon: 8,
		acteurs: ({t, d}) => [
			per(t, "n1", FN[0], [12.4, 0.06, 115 + 1.4 * d], 0, {a: {...pose("marcher", d, {vitesse: 0.65}), brasD: [26, 14, 30]}, objetD: LANT, expr: "sourire"}),
			per(t, "n2", FN[1], [15.0, 0.06, 111 + 1.4 * d], 6, {a: pose("marcher", d + 0.6, {vitesse: 0.65}), expr: "neutre"}),
			per(t, "n3", FN[2], [12.0, 0.06, 102], 60, {a: {brasG: raconte(t, 2)}, expr: "sourire"}),
			per(t, "n4", FN[3], [15.2, 0.06, 103], -55, {expr: "tendre", a: {cou: [3, 0, -5]}})]},
	// ======================================== ligne 3 : la rivière, la boulangerie, le linge
	{n: "3a", t: T.a3, dit: "On partage la rivière,",
		vue: av([1.6, -0.5, 100], [0, 2.2, 40], 0.14, {fov: 62}), ecl: {...ECL_JN.jour, etal: {...ECL_JN.jour.etal, ao: 0.15}}, lieu: JOUR, sujets: []},
	{n: "3b", t: T.b3, dit: "la boulangerie,",
		vue: av([5.5, 4.2, 89], [-18, 8.6, 85], 0.22, {fov: 58}), ecl: ECL_JN.jour, lieu: JOUR, sujets: [[-16.9, 5, 88.4]], rayon: 4,
		acteurs: ({t}) => [boul(t, {pos: [-16.6, 0.5, 88.4], lacet: 90, a: {taille: [8, 0, 0], cou: [2, 14 * Math.sin((t - T.b3) * 3), 0], brasD: [36, 8, 44], brasG: [10, 8, 20]}, expr: "sourire"})]},
	{n: "3c", t: T.c3, dit: "et les fils à linge.",
		vue: av([-2, 2, 150], [1, 30, 182], 0.16, {fov: 60}), ecl: ECL_JN.jour, lieu: {lum: "jour", linge: false}, sujets: [], deco: ({d}) => <Cordes3c t={d} />},
	// ======================================== ligne 4 : le linge pour notre soleil ; la lanterne sur leur marche
	{n: "4a", t: T.a4, dit: "Ils étendent leur linge pour notre soleil.",
		vue: av([0, 7.0, 62], [0.4, 9.6, 46], 0.14, {fov: 46}), ecl: ECL_JN.jour, lieu: {lum: "jour", soleil: 1.0, linge: false}, sujets: [], deco: ({d}) => <Cordes4a t={d} />},
	{n: "4b", t: T.b4, dit: "On laisse des lanternes sur leurs marches.", st: 1400,
		vue: av([-3.0, 2.3, 86.6], [8.6, 1.5, 81.3], 0.14, {fov: 31, flou: 2}), ecl: ECL_JN.nuit, lieu: NUIT, sujets: [[8.6, 1.6, 81.4]], rayon: 3.5,
		acteurs: ({t}) => [porteurLant(t)],
		deco: ({t}, a) => {
			const p = new THREE.Vector3().setFromMatrixPosition(mainM(a[0], -1));
			const base: V3 = t < T_POSE ? [p.x, p.y - 1.6, p.z] : MARCHE_B;
			return <group position={base}><LanterneFer t={t} allume={1} s={1.15} lumiere={22} halo /></group>;
		}},
	// ======================================== ligne 5 : il s'efface à l'aube, il réapparaît le soir au même endroit
	{n: "5a", t: T.a5, dit: "Quand tu t'effaces, tu reviens", vue: vue5, ecl: ECL_JN.aube(0.1), lieu: {lum: "aube", soleil: 0.1}, rayon: 3.5, sujets: [[30 - 1.3 * U_REV, 4.2, 150.3]],
		acteurs: ({t}) => [homme(t, {age: t - T_EFF, sens: "part", c: ARGENT})]},
	{n: "5b", t: T.b5, dit: "exactement là où tu étais.", vue: vue5, ecl: crep(0.55), lieu: LC(0.55), rayon: 3.5, sujets: [[30 - 1.3 * U_REV, 4.2, 150.3]],
		acteurs: ({t, d}) => [homme(t, {age: d + 0.2, sens: "vient", c: ARGENT, duree: 0.5})]},
	// ======================================== ligne 6 : il se dépêche de se coucher
	{n: "6a", t: T.a6, dit: "Alors les gens de la nuit font attention",
		vue: av(C([-9.2, 5.6, -3.4]), C([0.6, 3.2, 2.2]), 0.14, {fov: 54}), ecl: CHAMBRE, lieu: (t) => ({lum: "nuit", zone: "chambre", fenetre: fenetreDe(t), lanterne: 1}), rayon: 4, sujets: [C([0.5, 4, 1.5])],
		acteurs: ({t, d}) => {const u = k01(d, 0, T.b6 - T.a6); return [per(t, "homme", HOMME_NUIT, C([mx(4.6, -1.6, u), 0.02, mx(3.6, 0.8, u)]), -114, {a: pose("courir", d, {vitesse: 0.75}), expr: "surpris", regard: [0, 0], parties: ["cou", "epaules"], vif: 1})];}},
	{n: "6b", t: T.b6, dit: "à l'endroit où ils sont",
		vue: av(C([3.4, 9.6, 3.0]), C([-5.2, 2.9, -3.4]), 0.16, {fov: 40}), ecl: CHAMBRE, lieu: (t) => ({lum: "nuit", zone: "chambre", fenetre: fenetreDe(t), lanterne: 1}), rayon: 3, sujets: [C([LIT_X, 3.2, -4.3])],
		acteurs: ({t}) => [couche(t, {mains: false, expr: "determine", cou: [28, mx(0, 22, rampe(t, T.b6 + 0.6, T.c6)), 0], regard: [0, 0]})],
		deco: ({t}) => <Couverture t={t} />},
	{n: "6c", t: T.c6, dit: "au lever du soleil.", st: 1560,
		vue: av(C([-7.9, 9.0, 5.0]), C([-2.8, 4.7, -7.4]), 0.05, {fov: 47, flou: 1}), ecl: CHAMBRE, lieu: (t) => ({lum: "nuit", zone: "chambre", fenetre: mx(0.35, 1, k01(t, T.c6, T.a7 - 0.2)), lanterne: 1}), rayon: 2.6, sujets: [C([LIT_X, 3.2, -4.35])],
		acteurs: ({t}) => [couche(t, {mains: false, cou: [30, mx(30, 14, rampe(t, T.c6 + 0.5, T.a7)), 0], expr: [[0, "neutre"], [T.c6 + 0.35, "sourire"]], regard: [mx(0.7, 0, rampe(t, T.c6 + 0.5, T.a7)), 0.2]})],
		deco: ({t}) => <Couverture t={t} />},
	// ======================================== ligne 7 : la minute commune
	{n: "7a", t: T.a7, dit: "Et au crépuscule, pendant que le soleil s'enfonce dans le lac,",
		vue: av([-26.6, 7.6, 19.3], [-26.6, 3.0, 4.0], 0.12, {fov: 56}), ecl: (t) => ({...crep(desc(T.a7, T.a7b, 1.0, 0.72)(t)), soleil: {c: "#ffa860", i: 4.2, dir: [0.8, 0.35, -0.45], ombre: 90}}),
		lieu: (t) => LC(desc(T.a7, T.a7b, 1.0, 0.72)(t), {phareX: -18}), rayon: 9, sujets: [[-26.5, 4.2, 9]],
		acteurs: ({t}) => QUAI.map((q, i) => per(t, "q" + i, q.tn, q.p, q.l, {a: i < 4 ? salue(t, i, i % 2 ? "brasG" : "brasD", rampe(t, T.a7 + q.d + 1.0, T.a7 + q.d + 1.8)) : {cou: [2, 0, 0]}, expr: "sourire", regard: [0, 0.05], humeur: "joyeux",
			fx: {age: t - (T.a7 + 0.15 + q.d), sens: "vient", c: q.c}}))},
	{n: "7a2", t: T.a7b, dit: "le jour et la nuit sont là tous les deux.",
		vue: av([-25.6, 4.9, 24], [-25.6, 3.9, 6], 0.18, {fov: 34, flou: 2}), ecl: (t) => crep(desc(T.a7b, T.b7, 0.72, 0.66)(t)), lieu: (t) => LC(desc(T.a7b, T.b7, 0.72, 0.66)(t), {phareX: -21}), rayon: 3.5, sujets: [[-27.7, 4.4, 6], [-23.5, 4.4, 6]],
		acteurs: ({t}) => [
			per(t, "jourA", FJ[3], [-27.7, 0.06, 6], 62, {a: salue(t, 0, "brasG"), expr: "sourire", regard: [0.4, 0], humeur: "joyeux"}),
			per(t, "nuitB", FN[0], [-23.5, 0.06, 6], -62, {a: salue(t, 2, "brasD"), expr: "sourire", regard: [-0.4, 0], humeur: "joyeux"})]},
	{n: "7b", t: T.b7, dit: "Une minute.",
		vue: av([-30, 6, -4], [-33.2, 6.1, -80], 0.34, {fov: 28}), ecl: (t) => crep(desc(T.b7, T.a8, 0.66, 0.62)(t)), lieu: (t) => LC(desc(T.b7, T.a8, 0.66, 0.62)(t), {phareX: 24}), sujets: []},
	// ======================================== ligne 8 : lâche la main ; personne ne dit pourquoi
	{n: "8a", t: T.a8, dit: "On sait une seule chose. Lâche la main avant que le soleil disparaisse.", st: 1420,
		vue: av([MAINS_X, 3.95, 0.2], [MAINS_X, 2.95, -5], 0.12, {fov: 33, flou: 2}), ecl: (t) => crep(sol8(t)), lieu: (t) => LC(sol8(t), {phareX: MAINS_X + 66}), rayon: 2, sujets: [MAINS],
		deco: ({t}) => <Mains8 t={t} />},
	{n: "8b", t: T.b8, dit: "Personne ne dit pourquoi.",
		vue: av([-27.0, 11.5, 23], [-27.0, 2.2, 5], 0.06, {fov: 44}), ecl: {...crep(0.2, 0.2), forcePerso: 1.5, face: ECL_JN.boulangerie.face, peau: 2}, lieu: LC(0.05, {etoiles: 0.1, pale: 1}), rayon: 7, sujets: [[-27, 4.2, 9]],
		acteurs: ({t}) => DEPARTS.map(([tn, x, z, but, dl], i) => {
			const k = rampe(t, T.b8 + dl, T.b8 + dl + 0.45), d = Math.max(0, t - T.b8 - dl - 0.25), l = mx(180, but, k);
			return per(t, "r" + i, tn, [x + Math.sin(rad(but)) * 2.4 * d, 0.06, z + Math.cos(rad(but)) * 2.4 * d], l,
				{a: d > 0 ? {...pose("marcher", d + i * 0.37, {vitesse: 0.85}), cou: [6, 0, 0]} : {cou: [8, 0, 0]}, expr: "tendre", regard: [0, -0.1], humeur: "triste"});
		})},
	// ======================================== ligne 9 : le boulanger sursaute
	{n: "9a", t: T.a9, dit: "Le boulanger est le seul qui",
		vue: av([-19.0, 6.6, 88.6], [-26.2, 4.7, 81.6], 0.08, {fov: 54}), ecl: BOUL_ECL, lieu: JOUR, rayon: 3, sujets: [[-27, 5.6, 82.2]],
		acteurs: ({t}) => [boulComptoir(t), per(t, "client", FN[2], [-23.0, 0.06, 81.8], -100, {a: {brasG: [4, 4, 8], brasD: [4, 4, 8], cou: [2, 0, 4]}, expr: "sourire", humeur: "joyeux", vif: 0.8, parties: ["cou", "taille"]})],
		deco: ({t}, a) => <PainTombe t={t} b={a[0]} />},
	{n: "9a2", t: T.a9b, dit: "sursaute quand on le dit.",
		vue: av([-22.8, 7.7, 84.5], [-27.0, 4.2, 82.1], 0.06, {fov: 52, flou: 2}), ecl: BOUL_GP, lieu: JOUR, rayon: 3, sujets: [[-27, 5.6, 82.2]],
		acteurs: ({t}) => [boulComptoir(t)], deco: ({t}, a) => <PainTombe t={t} b={a[0]} />},
	// ======================================== ligne 10 : il parle des étoiles comme s'il les avait vues
	{n: "10a", t: T.a10, dit: "C'est un homme du jour, mais il parle",
		vue: av([-12.2, 1.3, 79.0], [-13.6, 5.7, 70], 0.16, {fov: 36, flou: 2}), ecl: ECL_JN.jour, lieu: {lum: "jour", linge: false}, rayon: 3.5, sujets: [[-13.6, 5.6, 70]],
		acteurs: ({t}) => {const k = rampe(t, T.a10 + 0.1, T.a10 + 1.0); return [boul(t, {pos: P10, lacet: 8, a: {taille: [mx(7, 0, k), 0, 0], cou: [mx(2, -16, k), 0, mx(0, 5, k)], brasD: [5, 5, 10], brasG: [5, 5, 10]}, expr: [[0, "neutre"], [T.a10 + 0.6, "tendre"]], regard: [0, mx(0.2, 0.8, k)], humeur: "calme"})];}},
	{n: "10b", t: T.b10, dit: "des étoiles comme s'il les avait vues.", st: 1500,
		vue: (t) => autour(tete(boul(T.b10, {pos: P10, lacet: 8, a: {taille: [0, 0, 0], cou: [-12, 0, 0]}}), 0.02), 10, 9.6 - (t - T.b10) * 0.45, 0, {fov: 23, dy: -0.1, flou: 3}),
		ecl: ECL_JN.jour, lieu: {lum: "jour", linge: false}, rayon: 2.2,
		acteurs: ({t}) => [boul(t, {pos: P10, lacet: 8, a: {taille: [0, 0, 0], cou: [-12, 0, 0], brasD: [5, 5, 10], brasG: [5, 5, 10]}, expr: [[0, "tendre"], [T.b10 + 0.8, "triste"]], regard: [0, 0.6], vif: 0.8})]},
	// ======================================== ligne 11 : le pain sur la marche
	{n: "11a", t: T.a11, dit: "Chaque soir, il laisse un pain sur la",
		vue: av([-13.4, 3.4, 99.0], [-15.9, 2.3, 88.0], 0.16, {fov: 34}), ecl: (t) => crep(desc(T.a11, T.a12, 0.92, 0.8)(t)), lieu: (t) => LC(desc(T.a11, T.a12, 0.92, 0.8)(t)), rayon: 3.5, sujets: [[-15.6, 3.6, 88.4]],
		acteurs: ({t}) => [poseur(t)],
		deco: ({t}, a) => {
			const q = new THREE.Vector3(0, -0.35, 0.35).applyMatrix4(mainM(a[0], -1));
			return <group position={t < T_MICHE ? q : new THREE.Vector3(...MICHE_P)}><Miche s={0.8} /></group>;
		}},
	{n: "11b", t: T.b11, dit: "marche de la boulangerie,",
		vue: autour([-16.55, 1.0, 88.4], 58, 9.5, 0.3, {fov: 26, dy: 2.6, flou: 3}), ecl: crep(0.84), lieu: LC(0.84), rayon: 2, sujets: [[-16.55, 1.0, 88.4]],
		deco: () => <group position={MICHE_P}><Miche s={0.8} /></group>},
	{n: "11c", t: T.c11, dit: "et il rentre chez lui.",
		vue: av([-12.8, 6.0, 95], [-13.9, 3.6, 76], 0.0, {fov: 40}), ecl: crep(0.78), lieu: LC(0.78), rayon: 4, sujets: [[-14, 4.6, 84]],
		acteurs: ({t, d}) => [boul(t, {pos: [-14.0, 0.06, 87 - 5.0 * d], lacet: 180, a: {...pose("marcher", d, {vitesse: 1.1}), taille: [10, 0, 0], cou: [10, 0, 0]}, humeur: "las"})],
		deco: () => <group position={MICHE_P}><Miche s={0.8} /></group>},
	// ======================================== ligne 12 : la barque derrière les roseaux (un seul travelling)
	{n: "12a", t: T.a12, dit: "Derrière les roseaux, au bout du lac, il y a une barque retournée que personne n'utilise.",
		vue: {de: [-99, 6.6, 38], a: [-121.5, 5.6, 27], vers: [-113, 3.6, 7], aVers: [-124, 2.6, 9], fov: 42, far: 2600}, ecl: (t) => crep(desc(T.a12, T.a13, 0.82, 0.72)(t)), lieu: (t) => LC(desc(T.a12, T.a13, 0.82, 0.72)(t), {phareX: -55}), sujets: []},
	// ======================================== ligne 13 : seul sur la barque
	{...bq("13a", T.a13, desc(T.a13, T.b13, 0.8, 0.72), 0, {phareX: -63}), dit: "C'est là que je vais regarder le coucher du soleil.",
		vue: av([-130.5, 6.2, 20], [-124.8, 3.4, 4], 0.2, {fov: 36}), rayon: 3,
		acteurs: ({t}) => [G(t, {cou: [-3, mx(10, -4, rampe(t, T.a13, T.b13)), 0], expr: "neutre", humeur: "calme"})]},
	{...bq("13b", T.b13, desc(T.b13, T.a14, 0.72, 0.68)), ecl: dore(0.7), dit: "Tout seul.",
		vue: autour(tete(G(0, {lacet: 38})), 8, 10.0, 0.18, {fov: 29, dy: 0.2, flou: 2}), rayon: 2.6, sujets: [tete(G(0, {lacet: 38}))],
		acteurs: ({t}) => [G(t, {lacet: 38, cou: [mx(2, 7, rampe(t, T.b13, T.a14)), 0, 4], expr: "triste", regard: [0.1, mx(0.15, -0.15, rampe(t, T.b13 + 0.3, T.a14))], humeur: "triste"})]},
	// ======================================== ligne 14 : la fille apparaît
	{...bq("14a", T.a14, desc(T.a14, T.b14, 0.64, 0.5), 0, {phareX: -62}), dit: "Sauf qu'un soir, le soleil a touché l'eau",
		vue: av([-127.8, 6.6, 24], [-125.2, 4.4, -60], 0.07, {fov: 33}), rayon: 3, sujets: [TG],
		acteurs: ({t}) => [G(t, {cou: [-2, 0, 0], humeur: "calme"})]},
	{...bq("14b", T.b14, () => 0.5), dit: "et une fille est apparue, assise sur ma barque.",
		vue: av([-124.2, 6.4, 26], [-123.9, 4.0, -8], 0.08, {fov: 46}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => {
			const s = sursautBarque(t, T_SG), r = rampe(t, T_SG, T_SG + 0.3);
			return [
				G(t, {cou: [mx(4, -6, s), mx(0, -62, r), 0], a: {taille: [-9 * s, 0, 6 * s], brasG: [mx(34, 52, s), mx(-2, 24, s), mx(10, 56, s), 0, 0]}, expr: [[0, "triste"], [T_SG, "surpris"]], regard: [mx(0, 0.7, r), 0]}),
				Li(t, {cou: [2, mx(0, 58, rampe(t, T_SG + 0.35, T_SG + 0.9)), 0], expr: [[0, "neutre"], [T_SG + 0.6, "malice"]], regard: [mx(0, -0.4, rampe(t, T_SG + 0.3, T_SG + 0.7)), 0], fx: {age: t - T_APP, sens: "vient", c: ARGENT}}),
			];
		}},
	{...bq("14c", T.c14, () => 0.48), ecl: dore(0.48), dit: "Une étoile en papier dans la main.", st: 1600,
		vue: av([-121.9 - 0.6, 4.2, 20.3], [-122.4, 3.0, 12.6], 0.14, {fov: 27, flou: 3}), rayon: 2, sujets: [[-122.4, 3.2, 12.7]],
		acteurs: ({t}) => [LiE(t, {lacet: -22, cou: [8, -6, 0], expr: "tendre", regard: [0, -0.4], vif: 0.5})],
		deco: (_c, a) => <EtoileDroite a={a[0]} s={1.55} dec={0.4} />},
	// ======================================== ligne 15 : « T'es sur ma barque »
	{...bq("15a", T.a15, () => 0.45), ecl: dore(0.45), dit: "« T'es sur ma barque », j'ai dit.",
		vue: autour(tete(G(0, {lacet: 34})), -10, 10.0, 0.14, {fov: 29, dy: 0.1, flou: 2}), rayon: 2.6, sujets: [tete(G(0, {lacet: 34}))],
		acteurs: ({t}) => [G(t, {lacet: 34, cou: [2, mx(10, -16, rampe(t, T.a15, T.a15 + 0.4)), 0], a: {taille: [-2, 0, -7 * rampe(t, T.a15, T.a15 + 0.45)]}, expr: [[0, "surpris"], [M(14, "j'ai"), "neutre"]], qui: t < M(14, "j'ai") - 0.04 ? "narr" : undefined, regard: [0.6, 0]})]},
	// ======================================== ligne 16 : « Je me suis effacée ici ce matin… »
	{...bq("16a", T.a16, () => 0.42, 0, {phare: 0}), ecl: dore(0.42), dit: "Je me suis effacée ici ce matin.", st: 1580,
		vue: autour(tete(Li(0, {lacet: -20})), 15, 11.5, 0.14, {fov: 30, dy: -0.5, flou: 2}), rayon: 2.6, sujets: [tete(Li(0, {lacet: -20}))],
		acteurs: ({t}) => [LiE(t, {lacet: -20, qui: "lila", cou: [1, 10, -3], expr: [[0, "malice"], [M(15, "matin") - 0.3, "surpris"]], regard: [-0.4, 0]})],
		deco: (_c, a) => <EtoileDroite a={a[0]} ry={6} />},
	{...bq("16a2", T.a16b, () => 0.37), dit: "Donc techniquement, c'est toi qui es sur la mienne.",
		vue: av([-124, 6.8, 26], [-124, 4.4, -20], 0.07, {fov: 49}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => [
			G(t, {a: COQUE, cou: [mx(0, 6, rampe(t, M(15, "mienne"), L(16))), -66, 0], expr: [[0, "surpris"], [M(15, "toi"), "neutre"], [M(15, "mienne") + 0.3, "sourire"]], regard: [0.6, 0]}),
			Li(t, {a: COQUE, qui: "lila", cou: [-2, 60, mx(-2, -7, rampe(t, M(15, "toi"), M(15, "toi") + 0.4))], expr: [[0, "malice"], [M(15, "mienne") + 0.1, "sourire"]], regard: [0.35, 0]})]},
	// ======================================== ligne 17 : « Elle s'appelait Lila… et j'ai disparu. »
	{...bq("17a", T.a17, desc(T.a17, T.b17, 0.36, 0.18), 0.1, {phareX: -109.5}), dit: "Elle s'appelait Lila. Puis le soleil",
		// sur la barque, de dos à la ville : trois quarts face à face, le lac, le soleil entre eux et le phare
		vue: av([X21 + 0.9, 4.7, 24.6], [X21, 4.25, 8.15], 0.07, {fov: 37, flou: 1}), rayon: 4, sujets: [TG, TL],
		acteurs: ({t}) => [
			G(t, {lacet: 106, pos: [SG[0], SG[1], SG[2] - 0.45], a: {brasD: [14, 4, 30, 0, 0], brasG: [14, 4, 30, 0, 0]}, cou: [mx(0, 4, rampe(t, T.a17, T.b17)), mx(-52, -36, rampe(t, T.a17, T.a17 + 1.2)), 0], expr: "tendre", regard: [0, 0], humeur: "calme"}),
			Li(t, {lacet: -106, pos: [SD[0], SD[1], SD[2] - 0.45], a: {brasD: [14, 4, 30, 0, 0], brasG: [14, 4, 30, 0, 0]}, cou: [mx(0, 4, rampe(t, T.a17, T.b17)), mx(52, 36, rampe(t, T.a17 + 0.3, T.a17 + 1.5)), 0], etoile: false, expr: "sourire", regard: [0, 0], humeur: "calme"})]},
	{n: "17b", t: T.b17, dit: "s'est couché, et j'ai disparu.",
		vue: av([-123.4, 6.0, 24.5], [-124, 4.0, -2], 0.1, {fov: 46}), ecl: (t) => crep(desc(T.b17, T.a18, 0.1, 0.0)(t), 0.6), lieu: (t) => LC(desc(T.b17, T.a18, 0.1, 0.0)(t), {etoiles: mx(0.35, 1, k01(t, T.b17, T.a18))}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => {
			const r = rampe(t, T_PART + 0.75, T_PART + 1.3);
			return [
				G(t, {cou: [2, -55, 0], expr: "surpris", regard: [0.6, 0], fx: {age: t - T_PART, sens: "part", c: DORE, duree: 0.9}}),
				Li(t, {cou: [mx(0, 8, r), mx(10, 72, r), 0], a: {taille: [0, 0, mx(0, 20, r)], brasD: [34, -6, 10, 0, 0], brasG: [34, -6, 10, 0, 0]}, expr: [[0, "sourire"], [T_PART + 0.4, "surpris"], [T_PART + 1.2, "triste"]], regard: [mx(0.2, 0.6, r), mx(0, -0.2, r)], humeur: "triste"}),
			];
		}},
	// ======================================== ligne 18 : chaque lever, chaque coucher
	{n: "18a", t: T.a18, dit: "Après ça, elle faisait en sorte",
		vue: av([-120.9, 5.3, 24.5], [-121.0, 3.7, 11], 0.1, {fov: 36, flou: 1}), ecl: (t) => ({...ECL_JN.aube(desc(T.a18, T.b18, 0.05, 0.14)(t)), face: {c: "#ffe8d8", i: 3, az: 0, el: 8}}), lieu: (t) => ({lum: "aube", soleil: desc(T.a18, T.b18, 0.05, 0.14)(t), phare: 0.5, phareX: -100}), rayon: 3.5, sujets: [[-121.4, 4.2, 11.8]],
		acteurs: ({t}) => [assoit(t)],
		deco: (_c, a) => {const p = etoile18(a[0]); return <group position={[p[0], p[1] + 0.35, p[2] + 0.35]}><group rotation={[0, rad(8), 0.1]}><EtoilePapier s={1.35} lumiere={0.4} /></group><pointLight position={[0, 0.3, 1.2]} color="#ffe2a0" intensity={6} distance={6} decay={2} /></group>;}},
	{n: "18a2", t: T.a18b, dit: "d'être sur la barque à chaque lever de soleil.", st: 1580,
		vue: autour(tete(Li(0, {lacet: -28})), 9, 13.0, 0.2, {fov: 29, dy: -0.4, flou: 2}), ecl: (t) => ECL_JN.aube(desc(T.a18, T.b18, 0.05, 0.14)(t)), lieu: (t) => ({lum: "aube", soleil: desc(T.a18, T.b18, 0.05, 0.14)(t), phare: 0.5, phareX: -100}), rayon: 2.8, sujets: [tete(Li(0, {lacet: -28}))],
		acteurs: ({t}) => [LiE(t, {lacet: -28, cou: [mx(8, -5, rampe(t, T.a18b, T.a18b + 0.8)), mx(-30, 0, rampe(t, T.a18b, T.a18b + 0.9)), 0], expr: [[0, "neutre"], [T.a18b + 0.6, "tendre"]], regard: [0, 0.2], humeur: "calme"})],
		deco: (_c, a) => <EtoileDroite a={a[0]} ry={9} />},
	{...bq("18b", T.b18, () => 0.62, 0, {phareX: -110}), ecl: {...dore(0.62), face: {c: "#fff2e0", i: 6, az: 0, el: 8}, forcePerso: 1.4}, dit: "Et moi, j'y étais",
		vue: (t) => {const x = mx(-112.5, -119.5, k01(t, T.b18, T.c18)); return {de: [x - 9.0, 4.6, 3.0], vers: [x + 0.2, 3.6, 15.6], fov: 40, far: 2600};}, rayon: 3.5, sujets: [[-116, 4.4, 15]],
		acteurs: ({t, d}) => [gar(t, {pos: [mx(-112.5, -119.5, k01(t, T.b18, T.c18)), 0.0, 15.6], lacet: -90, a: {...pose("courir", d, {vitesse: 0.9}), brasD: [22 * Math.sin(d * 11), 10, 28], brasG: [-22 * Math.sin(d * 11), 10, 28]}, parties: ["cou", "epaules"], expr: "sourire", regard: [0, 0]})]},
	{...bq("18c", T.c18, () => 0.55), dit: "à chaque coucher.",
		vue: av([X21 + 7.0, 8.8, -6.0], [X21, 3.1, 8.4], 0.1, {fov: 34, flou: 1}), rayon: 4, sujets: [TG, TL],
		acteurs: ({t, d}) => [
			G(t, {cou: [-8, -40, 0], a: {...COUDES, taille: [20 + 3 * Math.sin(d * 9) * (1 - rampe(t, T.c18, T.a19)), 0, 0]}, expr: "sourire", regard: [0.5, 0.1], humeur: "joyeux"}),
			Li(t, {cou: [-4, 42, -4], expr: "sourire", regard: [-0.5, 0], humeur: "joyeux"})]},
	// ======================================== ligne 19 : le jeu des échanges, les choses du jour
	{...bq("19a", T.a19, desc(T.a19, T.b19, 0.55, 0.5)), ecl: dore(0.52), dit: "On jouait à un jeu. Les échanges. Je lui racontais une chose du jour.",
		vue: av([-126.6, 4.7, 23], [-125.4, 3.6, 8.2], 0.14, {fov: 35, flou: 2}), rayon: 4, sujets: [tete(G(0, {lacet: 48}))],
		acteurs: ({t}) => {
			const p = rampe(t, T.a19 + 0.05, T.a19 + 0.6);
			const main = (ph: number): [number, number, number, number, number] => [mx(34, 24 + 9 * Math.sin(t * 2.6 + ph), p), mx(-2, 36 + 14 * Math.sin(t * 1.9 + ph), p), mx(10, 42 + 20 * Math.sin(t * 3.1 + ph), p), 0, 0];
			return [
				G(t, {lacet: 48, cou: [-2 + 3 * Math.sin(t * 2.3), 8, 3 * Math.sin(t * 1.4)], a: {brasD: main(0), brasG: main(2.6)}, expr: [[0, "sourire"], [M(18, "échanges"), "tendre"], [M(18, "Je"), "sourire"]], regard: [0.4, 0.1], humeur: "joyeux"}),
				Li(t, {etoile: false, lacet: -55, cou: [4 + 2 * Math.sin(t * 1.7), 0, -6], expr: "tendre", regard: [-0.3, 0], humeur: "attentif"})];
		}},
	{...bq("19b", T.b19, desc(T.b19, T.a20, 0.5, 0.46)), dit: "Le ciel bleu. Les papillons. Les ombres.", st: 1420,
		vue: av([-124, 6.0, 27], [-124, 5.4, -20], 0.07, {fov: 48}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => [
			G(t, {cou: [-6, -58, 0], a: {brasG: petit(t, 0), brasD: COQUE.brasD}, expr: "sourire", regard: [0.4, 0.2], humeur: "joyeux"}),
			Li(t, {cou: [-8, 34, -4], expr: [[0, "tendre"], [M(18, "papillons"), "sourire"]], regard: [0.2, 0.6], humeur: "joyeux"})],
		surimp: ({t}) => <Vignettes t={t} liste={[["ciel", M(18, "Le") - 0.05, M(18, "Les", 0, 1) - 0.05], ["papillon", M(18, "Les", 0, 1) - 0.05, M(18, "Les", 0, 2) - 0.05], ["ombre", M(18, "Les", 0, 2) - 0.05, T.a20 + 0.2]]} />},
	// ======================================== ligne 20 : les choses de la nuit
	{...bq("20a", T.a20, () => 0.42, 0.25), ecl: dore(0.42), dit: "Elle me racontait une chose de la nuit.", st: 1580,
		vue: autour(tete(Li(0, {lacet: -18})), -7, 12.0, 0.14, {fov: 30, dy: -0.55, flou: 2}), rayon: 2.6, sujets: [tete(Li(0, {lacet: -18}))],
		acteurs: ({t}) => [LiE(t, {lacet: -18, cou: [-6 - 2 * Math.sin(t * 2), -6, -3], a: {brasG: raconte(t, 1)}, expr: "ravi", ouverts: true, lueur: true, regard: [0.25, 0.5], humeur: "joyeux"})],
		deco: (_c, a) => <EtoileDroite a={a[0]} ry={-7} />},
	{...bq("20b", T.b20, desc(T.b20, T.a21, 0.4, 0.3), 0.4, {phareX: -63}), dit: "Les lucioles. La lune. Le lac qui brille.", st: 1420,
		vue: av([-113.5, 7.6, 28], [-125.5, 4.9, 2], 0.06, {fov: 40}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => [G(t, {a: COUDES, cou: [-14, -24, 0], humeur: "attentif"}), Li(t, {cou: [-10 - 3 * Math.sin(t * 1.6), mx(34, 8, rampe(t, M(19, "lune"), M(19, "lune") + 0.6)), 0], a: {brasG: petit(t, 0.8), brasD: [30, -8, 36, 0, 0]}, humeur: "joyeux"})],
		surimp: ({t}) => <Vignettes t={t} liste={[["lucioles", M(19, "Les") - 0.05, M(19, "La", 0, 0) - 0.05], ["lune", M(19, "La") - 0.05, M(19, "Le") - 0.05], ["lac", M(19, "Le") - 0.05, T.a21 + 0.2]]} />},
	// ======================================== ligne 21 : « Toi, t'as ma nuit. Moi, j'ai ton jour. »
	{...bq("21a", T.a21, () => 0.34, 0.2), ecl: dore(0.34), dit: "Toi, t'as ma nuit.", st: 260,
		vue: autour(tete(Li(0, {lacet: -20})), 12, 9.6, 0.12, {fov: 28, dy: -0.8, flou: 2}), rayon: 2.6, sujets: [tete(Li(0, {lacet: -20}))],
		acteurs: ({t}) => [LiE(t, {lacet: -20, qui: "lila", cou: [mx(2, 7, rampe(t, T.a21, T.a212)), 6, -5], expr: "tendre", ouverts: true, regard: [-0.35, 0.05], vif: 0.7, humeur: "calme"})],
		deco: (_c, a) => <EtoileDroite a={a[0]} s={1.0} dec={1.15} />},
	{...bq("21a2", T.a212, () => 0.34, 0.2), dit: "Moi, j'ai ton jour.", st: 1560, fin: T.fin21,
		vue: av([X21 + 0.3, 4.75, 18.0], [X21, 3.4, 7.3], 0.1, {fov: 43, flou: 1}), rayon: 3, sujets: [PT21],
		deco: ({t}) => <Don21 t={t} />},
];
