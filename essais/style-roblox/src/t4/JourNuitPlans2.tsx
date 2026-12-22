// « Le jour et la nuit » p1 (v18) : plans 22a à 43b (lignes 22 à 43 du plan de fabrication = indices 21 à 42 de lignes.json).
// Même modèle que `JourNuitPlans1.tsx` : acteurs = données pures (`acteurs`), objets dans `deco`, coordonnées LOCALES de
// LieuJourNuit. Le premier plan commence à `T1.fin21` ; le dernier dure jusqu'à la fin (voix + 0,8 s), coupe sèche.
import React from "react";
import * as THREE from "three";
import {AbsoluteFill} from "remotion";
import type {Angles4} from "./Perso4";
import type {V3} from "./Decor4";
import {boite} from "./Archi4";
import {matUni} from "./Mat4";
import {ECL_JN, JN} from "./LieuJourNuit";
import {coqueY} from "./JourNuitBase";
import {pose} from "./Poses4";
import {mix} from "./Anim4";
import {BOULANGER, BOULANGER_JEUNE, GARCON, LILA, POSE_ETOILE, VIEILLE} from "./TroupeJourNuit";
import {CaillouEnMain, EtoileEnMain} from "./AccessoiresJourNuit";
import {EtoilePapier, Miche} from "../../../../bibliotheque/three/objets/ObjetsBoulangerie";
import {MainDoigtsSeule, MainsQuiSeTiennent} from "../../../../bibliotheque/three/objets/MainsDoigts";
import {Marteau} from "../../../../bibliotheque/three/objets/Forge";
import {pointCoque} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {RidesEau} from "../../../../bibliotheque/three/effets/RidesEau";
import {AcT, FIN, Plan, SOIR, L, M, assisBarque, autour, av, k01, lerp3, mainM, paume, mx, rampe, tendre, tete, v3, add3} from "./JourNuitCommun";
import {T1} from "./JourNuitPlans1";

// ---------------------------------------------------------------- débuts de plans (indices de lignes.json)
const T = {
	a22: T1.fin21, b22: M(21, "Deux", 0, 1) - 0.07,
	a23: L(22) - 0.08, b23: M(22, "Elle", 0, 1) - 0.07,
	a24: L(23) - 0.08, b24: M(23, "La") - 0.07,
	a25: L(24) - 0.08,
	a26: L(25) - 0.08, b26: M(25, "Maintenant") - 0.07,
	a27: L(26) - 0.08,
	a28: L(27) - 0.08,
	a29: L(28) - 0.08, b29: M(28, "Elle") - 0.08, c29: M(28, "Aucun") - 0.07,
	a30: L(29) - 0.08, b30: M(29, "Un") - 0.1,
	a31: L(30) - 0.1,
	a32: L(31) - 0.08,
	a33: L(32) - 0.08, b33: M(32, "et") - 0.08,
	a34: L(33) - 0.08, b34: M(33, "Des") - 0.07,
	a35: L(34) - 0.08, b35: M(34, "l'eau") + 0.14,
	a36: M(35, "regardé") - 0.06, b36: M(35, "Elle") - 0.08,
	a37: L(36) - 0.08, b37: M(36, "On") - 0.07,
	a38: L(37) - 0.08,
	a39: L(38) - 0.08, b39: M(38, "Et") - 0.07,
	a40: L(39) - 0.07,
	a41: L(40) - 0.08, b41: M(40, "C'était") - 0.08, c41: M(40, "à") - 0.02,
	a42: L(41) - 0.08, b42: M(41, "Puis") - 0.07,
	a43: L(42) - 0.08, b43: M(42, "et") - 0.07,
};

// ---------------------------------------------------------------- distribution
type O = Partial<AcT>;
const gar = (t: number, o: O = {}): AcT => ({nom: "garcon", t, ...GARCON, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const lil = (t: number, o: O = {}): AcT => ({nom: "lila", t, ...LILA, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const boul = (t: number, o: O = {}): AcT => ({nom: "boulanger", t, ...BOULANGER, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const jeune = (t: number, o: O = {}): AcT => ({nom: "boulanger", t, ...BOULANGER_JEUNE, pos: [0, 0, 0], lacet: 0, ...o} as AcT);
const vieille = (t: number, o: O = {}): AcT => ({nom: "vieille", t, ...VIEILLE, pos: [0, 0, 0], lacet: 0, ...o} as AcT);

// vue de dos : le chignon posé sur la peau nue se lisait comme un visage ; coque de cheveux sur l'arrière du crâne (en cache)
const GEO_NUQUE = new THREE.SphereGeometry(0.71, 18, 12, Math.PI + 0.12, Math.PI - 0.24, 0, Math.PI * 0.74);
const Nuque: React.FC = () => <mesh geometry={GEO_NUQUE} material={matUni(VIEILLE.cheveux ?? "#8a8e99", 0.9)} position={[0, 0.02, -0.02]} scale={[1, 1.02, 1]} castShadow receiveShadow />;
const DOS_VIEILLE = <>{VIEILLE.extraTete}<Nuque /></>;

// ---------------------------------------------------------------- la barque (garçon x−, Lila x+, face au lac : lacet 180)
const SG = JN.barque.sieges.gauche.pos, SD = JN.barque.sieges.droite.pos;
const ETOILE_MAIN = <EtoileEnMain s={2.4} lumiere={0.3} decale={[0, 0.2, 1.0]} rot={[90, 0, 0]} />;
const G = (t: number, o: O & {cou?: [number, number, number]; a?: Angles4; etoile?: boolean} = {}): AcT => {
	const {cou, a, etoile, ...r} = o;
	return gar(t, {pos: SG, lacet: 180, a: assisBarque({...(cou ? {cou} : {}), ...a}), ...(etoile ? {objetD: ETOILE_MAIN} : {}), ...r});
};
const Li = (t: number, o: O & {cou?: [number, number, number]; a?: Angles4; etoile?: boolean} = {}): AcT => {
	const {cou, a, etoile = true, ...r} = o;
	return lil(t, {pos: SD, lacet: 180, a: assisBarque({...(cou ? {cou} : {}), ...a}), ...(etoile ? {objetD: ETOILE_MAIN} : {}), ...r});
};
const TG = tete(G(0)), TL = tete(Li(0));

// ---------------------------------------------------------------- les mains qui se tiennent : garçon main droite, Lila main gauche
const PT: V3 = [-124.02, 3.0, 6.95];
/** `k` 0 = chacun sa main sur les genoux → 1 = les mains jointes ; `serre` 0…1 = elles se serrent (écart des paumes) */
const tenir = (g: AcT, l: AcT, k: number, serre = 0): [AcT, AcT] => {
	const e = mx(0.3, 0.22, serre);
	const Pg = lerp3([-125.4, 2.25, 7.2], add3(PT, [-e, -0.03, -0.01]), k), Pl = lerp3([-122.6, 2.25, 7.25], add3(PT, [e, 0.03, 0.01]), k);
	return [tendre(g, -1, v3(Pg)), tendre(l, 1, v3(Pl))];
};
const duo = (t: number, k: number, serre: number, g: Parameters<typeof G>[1] = {}, l: Parameters<typeof Li>[1] = {}): AcT[] => {
	const {a: ga, ...gr} = g, {a: la, ...lr} = l;
	return tenir(G(t, {a: {brasD: [42, 6, 48, 0, 0], brasG: [22, -5, 30, 0, 10], ...ga}, ...gr}), Li(t, {a: {brasG: [42, 6, 48, 0, 0], brasD: [22, -5, 30, 0, 10], ...la}, ...lr}), k, serre);
};
const PAIRE: [string, string][] = [["garcon", "lila"]];

// ---------------------------------------------------------------- lumières et décor
const crep = (s: number, e = 0) => ECL_JN.crep(s, e);
const LC = (s: number, o: object = {}) => ({lum: "crep" as const, soleil: s, phare: Math.min(1, Math.max(0.25, (0.9 - s) * 1.6)), ...o});
const JOUR = {lum: "jour" as const};
const NUIT = {lum: "nuit" as const, etoiles: 1, phare: 0.8};
const desc = (a: number, b: number, s0: number, s1: number) => (t: number) => mx(s0, s1, k01(t, a, b));
const bq = (n: string, t: number, soleil: (t: number) => number, etoiles = 0, o: object = {}) => ({
	n, t, ecl: (x: number) => crep(soleil(x), etoiles), lieu: (x: number) => LC(soleil(x), {etoiles, ...o}),
});
/** nuit sur la barque : clair de lune */
const nuit = (n: string, t: number, o: object = {}) => ({n, t, ecl: ECL_JN.nuit, lieu: {...NUIT, ...o}});
/** clair de lune en plus fort sur le visage (gros plans de nuit) */
const ECL_NUIT_GP = {...ECL_JN.nuit, face: {c: "#c4ccff", i: 3.4, az: 0, el: 8}};

// ---------------------------------------------------------------- 22a : le 212e trait, gravé par Lila
const TR = (() => {const p = pointCoque(0.534, (5.5 * Math.PI) / 14, JN.barque.long, JN.barque.larg, JN.barque.haut); return add3(JN.barque.pos, p);})();
const T_TRAIT = T.a22 + 0.62;
// gros plans en mains seules (les bras R6 cachaient l'objet tendu) : mêmes couleurs que les plans 8a / 21a
const M_GAR = {peau: "#e4bb90", manche: "#d29216", poignet: "#f4e2c4"}, M_LIL = {peau: "#f6dfd0", manche: "#27306a", poignet: "#c8d0e8"};
/** devant la barque, au-dessus du lac : la caméra regarde -z (lac, phare, soleil) */
const MP: V3 = [-124, 2.55, -5];
const vueMains = (pct: number, fov = 31, dy = 0) => av([MP[0] + 0.5, 3.85 + dy, 0.2], [MP[0], 2.8, -5], pct, {fov, flou: 2});
const Lampe: React.FC<{i: number; c?: string}> = ({i, c = "#ffdcc0"}) => <pointLight position={[0, 0.8, 2.6]} color={c} intensity={i} distance={9} decay={2} />;
/** la main de Lila grave le 212e trait avec un caillou, sans corps dans le cadre */
const Grave: React.FC<{t: number}> = ({t}) => {
	const k = rampe(t, T.a22 + 0.12, T_TRAIT), r = rampe(t, T_TRAIT + 0.12, T_TRAIT + 0.5);
	const C = lerp3(lerp3(add3(TR, [-0.06, 0.42, 0.16]), add3(TR, [-0.1, -0.14, 0.02]), k), add3(TR, [-0.2, 0.3, 0.3]), r);
	const d = new THREE.Vector3(0.25, -0.5, -0.83).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d);
	const P = new THREE.Vector3(...C).addScaledVector(d, -0.44);
	return (<>
		<group position={P} quaternion={q} scale={0.6}><MainDoigtsSeule {...M_LIL} pli={0.55} /></group>
		<group position={[C[0] - 0.02, C[1] - 0.05, C[2] - 0.16]}><CaillouEnMain s={1.1} /></group>
		<pointLight position={[C[0] - 1.6, C[1] + 1.2, C[2] + 0.6]} color="#ffdcc0" intensity={4} distance={8} decay={2} />
	</>);
};

// ---------------------------------------------------------------- 24a : le marteau qui finit de clouer l'affiche
const CLOU: V3 = [JN.affiche.papier[0] + 0.75, JN.affiche.papier[1] + 2.42, JN.affiche.papier[2] + 0.06];
/** 0 = tête écartée du clou, 1 = frappe : trois coups */
const coup = (d: number) => {const u = ((d - 0.25) % 0.55 + 0.55) % 0.55; return d < 0.25 - 0.3 || d > 1.85 ? 0 : u < 0.08 ? 1 - u / 0.08 * 0.15 : u < 0.4 ? Math.max(0, 0.85 - (u - 0.08) * 4) : lisse((u - 0.4) / 0.15); };
const lisse = (k: number) => {const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x);};
const BASE_MARTEAU = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)));
const Cloueur: React.FC<{d: number}> = ({d}) => {
	const c = coup(d), ang = (1 - c) * 0.62, s = 1.5;
	// pivot = la prise, à droite de l'affiche (hors cadre) ; le manche revient vers le clou, la face frappe en -z
	return (<>
		<mesh geometry={boite(0.16, 0.16, 0.14)} material={matUni("#4a4a52", 0.5)} position={[CLOU[0], CLOU[1], CLOU[2] + 0.02 - 0.04 * lisse((d - 0.25) / 1.2)]} />
		<group position={[CLOU[0] + 1.45 * s, CLOU[1], CLOU[2] + 0.55]} rotation={[0, ang, 0]}>
			<group quaternion={BASE_MARTEAU} scale={s}><Marteau /></group>
		</group>
	</>);
};

const GEO_FLOCON = new THREE.OctahedronGeometry(0.09, 0), MAT_FLOCON = new THREE.MeshBasicMaterial({color: "#f4f8ff"});
/** 24b : la première neige, des flocons entre la caméra et la barque */
const Flocons: React.FC<{t: number}> = ({t}) => (<>{Array.from({length: 70}, (_, i) => {
	const a = (i * 0.618) % 1, b = (i * 0.414) % 1, c = (i * 0.732) % 1, y = 9 - ((b * 9 + t * (0.9 + 0.5 * c)) % 9);
	return <mesh key={i} geometry={GEO_FLOCON} material={MAT_FLOCON} position={[-130 + 10 * a + 0.3 * Math.sin(t * 1.4 + i), y, 9 + 16 * c]} />;
})}</>);

// ---------------------------------------------------------------- 25a : le boulanger pose sa miche, le garçon l'observe
const MICHE_P: V3 = [-16.6, 0.5, 89.5];
const T_MICHE = T.a25 + 0.75;
const poseur = (t: number): AcT => {
	const k = rampe(t, T.a25, T_MICHE), r = rampe(t, T_MICHE + 0.1, T_MICHE + 0.6);
	const b = boul(t, {pos: [-15.1, 0.02, 88.4], lacet: -90, a: {...pose("unGenou", 0), taille: [mx(14, 36, k) - 8 * r, 0, 0], cou: [14, 0, 0], brasG: [20, 10, 40, 0, 0]}, expr: "tendre", regard: [0, -0.3], vif: 1});
	const cible = lerp3(lerp3([-16.1, 2.6, 88.4], [MICHE_P[0] + 0.15, MICHE_P[1] + 0.8, MICHE_P[2]], k), [-16.0, 1.9, 88.5], r);
	return tendre(b, -1, v3(cible));
};

// ---------------------------------------------------------------- l'étoile tenue sous le menton, à deux mains (le personnage fait face au lac, -z)
const sousMenton = (tete0: V3): V3 => add3(tete0, [0, -1.28, -0.9]);
const CG = sousMenton(TG), CL = sousMenton(TL);
const tientEtoile = (a: AcT, c: V3): AcT => tendre(tendre(a, -1, v3(add3(c, [0.55, -0.4, 0.2]))), 1, v3(add3(c, [-0.55, -0.4, 0.2])));
const EtoileSous: React.FC<{c: V3; t: number}> = ({c, t}) => <group position={add3(c, [0, 0, -0.3])} rotation={[0, Math.PI, 0.1 * Math.sin(t * 1.4)]}><EtoilePapier s={1.45} lumiere={0.7} /></group>;

// ---------------------------------------------------------------- 36 : la main vide
const mainVide = (t: number, k: number, o: Parameters<typeof G>[1] = {}): AcT => {
	const b = G(t, {a: {brasD: [42, 6, 40, 0, 0], brasG: [30, 2, 34, 0, 6]}, ...o});
	return tendre(b, -1, v3(lerp3([-124.7, 2.55, 7.2], [-125.45, 3.0, 6.7], k)));
};

// ---------------------------------------------------------------- 37a : l'étoile laissée sur la coque, à la place de Lila
/** 37a : l'étoile posée sur le dessus de la coque, à la place de Lila */
const ETOILE37: V3 = [SD[0], coqueY(SD[0] - JN.barque.pos[0], 0) + 0.55, JN.barque.pos[2] - 0.3];
const PLACE: V3 = (() => {const x = SD[0] - JN.barque.pos[0], z = -1.35; return [SD[0], coqueY(x, z) + 0.2, JN.barque.pos[2] + z];})();

// ---------------------------------------------------------------- 39a : bord flou doux de l'image rêvée
const Reve: React.FC = () => (<>
	<AbsoluteFill style={{backdropFilter: "blur(16px)", maskImage: "radial-gradient(ellipse 66% 48% at 50% 46%, transparent 55%, black 100%)", WebkitMaskImage: "radial-gradient(ellipse 66% 48% at 50% 46%, transparent 55%, black 100%)"}} />
	<AbsoluteFill style={{background: "radial-gradient(ellipse 70% 52% at 50% 46%, rgba(255,236,214,0) 52%, rgba(255,232,210,0.55) 100%)"}} />
</>);

// ---------------------------------------------------------------- 41 : la vieille dame ramasse le pain
const vieilleMarche = (t: number): AcT => {
	const arr = rampe(t, T.a41, T.a41 + 0.8), bas = rampe(t, T.a41 + 0.5, T.a41 + 1.3), lev = rampe(t, T.a41 + 1.6, T.a41 + 2.5);
	const x = mx(-14.5, -15.1, arr), k = bas * (1 - lev);
	const b = vieille(t, {pos: [x, 0.02, 88.4], lacet: -90, a: mix({...pose("marcher", 0), taille: [8, 0, 0], cou: [6, 0, 0]} as Angles4, {...pose("unGenou", 0), taille: [32, 0, 0], cou: [14, 0, 0]} as Angles4, k), expr: "neutre", regard: [0, -0.3], vif: 0.8, parties: ["cou"]});
	const P = lerp3(lerp3([x - 0.9, 2.5, 88.4], [MICHE_P[0], MICHE_P[1] + 0.8, MICHE_P[2]], bas), [x - 1.5, 2.9, 88.4], lev);
	return tendre(tendre(b, -1, v3(add3(P, [0, 0, -0.55]))), 1, v3(add3(P, [0, 0, 0.55])));
};
const T_PREND = T.a41 + 1.4;
/** la miche : sur la marche, puis entre les deux paumes */
const micheVieille = (t: number, a: AcT) => (t < T_PREND ? new THREE.Vector3(...MICHE_P) : new THREE.Vector3(...MICHE_P).lerp(paume(a, -1).add(paume(a, 1)).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.2, 0)), rampe(t, T_PREND, T_PREND + 0.25)));

// 41b : elle casse la croûte du dessus
const CASSE: V3 = [-15.2, 3.2, 88.4];
const casse = (t: number) => rampe(t, T.b41 + 0.3, T.b41 + 0.85);

/** 43b : le point du ciel où la main lève l'étoile (au-dessus du lac, dos à la ville) */
const CIEL: V3 = [-124, 10, -2];

// ---------------------------------------------------------------- 30 : le soleil s'enfonce pendant le plan tenu, de la moitié au filet
const descente30 = (t: number) => mx(0.5, 0.1, rampe(t, T.a30 + 0.45, T.a31 - 0.25));

// ---------------------------------------------------------------- 33 : de dos face au soleil, puis un arc par son côté gauche jusqu'à son visage
const vue33 = (t: number) => {
	const k = rampe(t, T.a33 + 0.8, T.b33 + 0.3), m = Math.sin(Math.PI * k);
	const H = add3(TG, [0, -0.2, 0]), C = lerp3([-126.9, 5.6, -14], H, rampe(k, 0.01, 0.3));
	// arc court (d ≤ 6,5 à mi-course) : les roseaux côté ouest commencent à x ≈ −133
	const az = mx(8, -174, k) * Math.PI / 180, d = mx(17, 9.4, k) - 7.4 * m - 1.2 * rampe(t, T.b33 + 0.3, T.a34) - 1.2 * rampe(t, T.a33, T.a33 + 1) * (1 - k);
	const de: V3 = [H[0] + Math.sin(az) * d, H[1] + mx(2.2, -0.15, k) + 0.5 * m, H[2] + Math.cos(az) * d];
	return {de, vers: C, fov: mx(34, 27, k) + 17 * m, flou: 3 * k, far: 2600};
};

// ---------------------------------------------------------------- 22b : trois soirs qui se succèdent
const DUREE_SOIR = (T.a23 - T.b22) / 3, FONDU_SOIR = 0.3;
const soir22 = (t: number) => {
	const k = SOIR.force ?? Math.max(0, Math.min(2, Math.floor((t - T.b22) / DUREE_SOIR)));
	const d = (t - T.b22 - k * DUREE_SOIR) / DUREE_SOIR;
	return {k, s: [0.92, 0.55, 0.2][k] - 0.07 * d, e: [0, 0, 0.3][k]};
};

// ================================================================ les plans
export const PLANS_2: Plan[] = [
	// ======================================== ligne 22 : deux cent douze échanges
	{n: "22a", t: T.a22, dit: "Deux cent douze échanges.", st: 1540,
		vue: av(add3(TR, [-4.8, 2.7, 1.9]), add3(TR, [0, 0.15, 0.1]), 0.16, {fov: 36, flou: 2}), ecl: crep(0.55), lieu: (t) => LC(0.55, {traits: t < T_TRAIT ? 211 : 212}), rayon: 2.4, sujets: [TR],
		deco: ({t}) => <Grave t={t} />},
	{n: "22b", t: T.b22, dit: "Deux cent douze minutes.", st: 1580,
		vue: av([-128.4, 7.4, 31], [-125.4, 3.8, 4], 0.12, {fov: 42}),
		ecl: (t) => crep(soir22(t).s, soir22(t).e), lieu: (t) => LC(soir22(t).s, {etoiles: soir22(t).e, traits: 212, phareX: -112}), sujets: []},
	// fondu enchaîné entre les soirs : posé à l'assemblage (outils/soirs_jn.sh + assembler_jn.sh)
	// ======================================== ligne 23 : le soleil qu'elle n'a jamais senti
	{...bq("23a", T.a23, desc(T.a23, T.b23, 0.68, 0.6), 0, {phareX: -100}), dit: "Elle a entendu parler du soleil deux cents fois.", st: 1540,
		vue: av([-119.6, 6.4, 22], [-125.0, 4.2, -20], 0.1, {fov: 40}), rayon: 3, sujets: [TL],
		acteurs: ({t}) => {
			const k = rampe(t, T.a23 + 0.15, T.a23 + 1.3);
			return [Li(t, {etoile: false, cou: [-4 * k, 6 * k, 0], a: {brasD: [mx(30, 110, k), mx(2, 16, k), mx(34, 4, k), 0, 0], brasG: [12, 4, 18, 0, 6]}, parties: ["cou", "brasG"], humeur: "calme"})];
		}},
	{...bq("23b", T.b23, desc(T.b23, T.a24, 0.6, 0.45), 0, {phareX: -58}), dit: "Elle ne l'a jamais senti chauffer.", st: 1500,
		vue: vueMains(0.16, 30), rayon: 2.6, sujets: [MP],
		deco: ({t}) => {
			const k = rampe(t, T.b23, T.b23 + 0.9);
			return (<group position={[MP[0] + 0.1, mx(2.0, 2.65, k), MP[2]]}>
				<group rotation={[0, mx(0.5, 0.15, k), 1.42 + 0.02 * Math.sin(t * 2.1)]} scale={0.95}><MainDoigtsSeule {...M_LIL} pli={mx(0.45, 0.06, k)} /></group>
				<Lampe i={5} />
			</group>);
		}},
	// ======================================== ligne 24 : on rentre les barques
	{n: "24a", t: T.a24, dit: "Puis la ville a dit qu'on rentrerait les barques pour l'hiver.", st: 1440,
		vue: av([-29.8, 6.4, 24.0], [-30.0, 5.4, 6.8], 0.16, {fov: 34}), ecl: ECL_JN.jour, lieu: {...JOUR, affiche: true}, rayon: 3, sujets: [JN.affiche.papier],
		deco: ({d}) => <Cloueur d={d} />},
	{n: "24b", t: T.b24, dit: "La semaine d'après, notre coin n'existerait plus.",
		vue: av([-127.5, 11.5, 32], [-124, 1.4, 9.0], 0.2, {fov: 34}), ecl: {...ECL_JN.jour, etal: {...ECL_JN.jour.etal, sat: -0.5, expo: 1.05}}, lieu: {...JOUR, neige: 1, traits: 212}, rayon: 6, sujets: [[-124, 2, 10]],
		deco: ({t}) => <Flocons t={t} />},
	// ======================================== ligne 25 : le boulanger
	{n: "25a", t: T.a25, dit: "C'est là que je me suis souvenu du boulanger.",
		vue: av([-14.3, 4.9, 99.0], [-15.1, 2.4, 85.0], 0.12, {fov: 43}), ecl: crep(0.8), lieu: LC(0.8), rayon: 6, sujets: [[-13.0, 4.2, 81.5], [-15.6, 3.4, 88.4]],
		acteurs: ({t}) => [poseur(t), gar(t, {pos: [-12.9, 0.06, 81.2], lacet: -20, a: {cou: [mx(2, 8, rampe(t, T.a25, T.a26)), mx(-4, 2, rampe(t, T.a25, T.a26)), 6], brasD: [6, 6, 10], brasG: [6, 6, 10]}, expr: "neutre", regard: [-0.2, -0.2], humeur: "attentif"})],
		deco: ({t}, a) => {
			const q = new THREE.Vector3(0, -0.35, 0.35).applyMatrix4(mainM(a[0], -1));
			return <group position={t < T_MICHE ? q : new THREE.Vector3(...MICHE_P)}><Miche s={0.8} /></group>;
		}},
	// ======================================== ligne 26 : avant, c'était un homme de la nuit (souvenir noir et blanc)
	{n: "26a", t: T.a26, dit: "Avant, c'était un homme de la nuit… tenu une main trop longtemps.", st: 1420,
		vue: av([-119.6, 2.2, -6.0], [-124.4, 4.9, 4.5], 0.2, {fov: 36}), ecl: ECL_JN.nb(ECL_NUIT_GP), lieu: {...NUIT, phareX: -150}, rayon: 3, sujets: [[-124.4, 4.6, 4.3]],
		acteurs: ({t}) => [jeune(t, {pos: [-124.4, -0.3, 4.5], lacet: 134, a: {cou: [mx(-6, -22, rampe(t, T.a26, T.a26 + 2.2)), 0, 0], brasD: [6, 6, 10], brasG: [6, 6, 10]}, expr: [[0, "neutre"], [M(25, "tenu") - 0.1, "tendre"]], regard: [0, 0.5], vif: 1, humeur: "calme"})]},
	{n: "26b", t: T.b26, dit: "Maintenant, il est du jour.",
		vue: av([-16.6, 5.6, 60.0], [-12.6, 3.8, 72], 0.12, {fov: 34}), ecl: ECL_JN.jour, lieu: JOUR, rayon: 4, sujets: [[-13.4, 4.4, 71]],
		acteurs: ({t, d}) => [boul(t, {pos: [-13.4, 0.06, 68.4 + 2.1 * d], lacet: 52, a: {...pose("marcher", d, {vitesse: 0.62}), taille: [9, 0, 0], cou: [8, 0, 0]}, humeur: "calme", parties: ["cou"]})]},
	// ======================================== ligne 27 : donc ça marche
	{...bq("27a", T.a27, () => 0.62, 0, {phareX: -110}), dit: "Donc ça marche. On peut passer.", st: 1430,
		vue: autour(add3(TG, [0, -0.15, 0]), 164, 9.2, 0.24, {fov: 27, dy: 0.1}), rayon: 2.4, sujets: [TG],
		acteurs: ({t}) => [G(t, {cou: [mx(8, -8, rampe(t, T.a27 + 0.15, T.a27 + 0.8)), mx(4, -10, rampe(t, T.a27, T.a27 + 0.9)), 0], expr: [[0, "neutre"], [M(26, "marche") - 0.05, "surpris"], [M(26, "On") + 0.1, "tendre"]], regard: [0.15, 0.25], humeur: "joyeux"})]},
	// ======================================== ligne 28 : « Si je tiens bon… »
	{...bq("28a", T.a28, () => 0.55, 0, {phareX: -135}), dit: "Si je tiens bon, je passe de ton côté.", st: 1500,
		vue: autour(add3(TL, [0, -0.65, -0.3]), 198, 10.4, 0.18, {fov: 30, dy: -2.3}), rayon: 2.6, sujets: [TL, CL],
		acteurs: ({t}) => [tientEtoile(Li(t, {etoile: false, qui: "lila", cou: [mx(6, -3, rampe(t, T.a28, T.a28 + 0.8)), mx(8, 0, rampe(t, T.a28, T.a28 + 1)), 0], expr: [[0, "neutre"], [M(27, "tiens") - 0.05, "determine"], [M(27, "côté") + 0.1, "sourire"]], regard: [0, 0.05], parties: ["cou"]}), CL)],
		deco: ({t}) => <EtoileSous c={CL} t={t} />},
	// ======================================== ligne 29 : le dernier soir, les mains
	{...bq("29a", T.a29, desc(T.a29, T.b29, 0.95, 0.55), 0, {phareX: -118}), dit: "Notre dernier soir, le soleil a touché le lac.",
		vue: av([-124, 6.8, 30], [-124, 4.6, -30], 0.12, {fov: 42}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => duo(t, 0, 0, {cou: [-4, mx(0, -20, rampe(t, T.a29 + 1.2, T.a29 + 2)), 0], humeur: "calme"}, {cou: [-4, mx(0, 16, rampe(t, T.a29 + 1.5, T.a29 + 2.3)), 0], humeur: "calme"}), contact: PAIRE},
	{...bq("29b", T.b29, () => 0.52, 0, {phareX: -58}), dit: "Elle m'a pris la main.", st: 1480,
		vue: vueMains(0.16, 44), rayon: 2.2, sujets: [MP],
		deco: ({t}) => (<group position={[MP[0], MP[1] + 0.03 * Math.sin(t * 2.2), MP[2]]} scale={0.72}>
			<MainsQuiSeTiennent decale={-0.1} ecart={0.07} ouvre={1 - rampe(t, T.b29 + 0.02, T.b29 + 0.85)} gauche={M_GAR} droite={M_LIL} />
			<Lampe i={2.5} />
		</group>)},
	{...bq("29c", T.c29, desc(T.c29, T.a30, 0.52, 0.5), 0, {phareX: -135}), dit: "Aucun de nous n'a lâché.",
		vue: av([-126.2, 6.2, 27], [-123.6, 3.9, 6.0], 0.16, {fov: 38, penche: 9}), rayon: 6, sujets: [TG, TL],
		acteurs: ({t}) => duo(t, 1, rampe(t, T.c29 + 0.3, T.c29 + 1), {cou: [-3, -10, 0]}, {cou: [-3, 9, 0]}), contact: PAIRE},
	// ======================================== ligne 30 : la moitié, un filet
	{...bq("30a", T.a30, descente30, 0, {phareX: -100}), dit: "La moitié. Un filet.",
		ecl: (x: number) => crep(descente30(x), 0.15 * rampe(x, T.b30, T.a31)), lieu: (x: number) => LC(descente30(x), {etoiles: 0.15 * rampe(x, T.b30, T.a31), phareX: -100}),
		vue: av([-123.6, 5.0, 31.5], [-124.1, 4.1, 4], 0.18, {fov: 40}), rayon: 7, sujets: [TG, TL],
		acteurs: ({t}) => duo(t, 1, 0.5 + 0.2 * rampe(t, T.b30, T.b30 + 0.8), {cou: [mx(-4, 0, rampe(t, T.b30, T.a31)), mx(-4, -12, rampe(t, T.b30, T.a31)), 0], humeur: "calme"}, {cou: [mx(-4, 2, rampe(t, T.b30, T.a31)), mx(4, 14, rampe(t, T.b30, T.a31)), 0], humeur: "calme"}), contact: PAIRE},
	// ======================================== ligne 31 : « Lâche pas. »
	{...bq("31a", T.a31, () => 0.1, 0.25), dit: "Lâche pas.", st: 1440,
		vue: autour(add3(TL, [0, -0.15, 0]), 207, 9.4, 0.16, {fov: 27, dy: -2.4}), rayon: 2.4, sujets: [TL],
		acteurs: ({t}) => [Li(t, {etoile: false, qui: "lila", a: {brasG: [8, 4, 14], brasD: [8, 4, 14]}, cou: [2, 8, -3], expr: "fermes", humeur: "tendu"})]},
	// ======================================== ligne 32 : les mains se serrent
	{...bq("32a", T.a32, () => 0.09, 0.3, {phareX: -58}), dit: "J'ai pas lâché.", st: 1480,
		vue: vueMains(0.2, 38), rayon: 1.8, sujets: [MP],
		deco: ({t}) => {
			const k = rampe(t, T.a32 + 0.15, T.a32 + 0.75);
			return (<group position={[MP[0], MP[1] + 0.02 * Math.sin(t * 9) * k, MP[2]]} scale={[mx(0.75, 0.68, k), mx(0.75, 0.8, k), 0.75]}>
				<MainsQuiSeTiennent decale={-0.1} ecart={0.07} ouvre={0.22 * (1 - k)} gauche={M_GAR} droite={M_LIL} />
				<Lampe i={2} c="#ffd0d8" />
			</group>);
		}},
	// ======================================== ligne 33 : le soleil disparaît
	{...bq("33a", T.a33, desc(T.a33, T.b33 - 0.2, 0.08, 0.0), 0, {phareX: -68}), dit: "Le soleil a disparu… et j'étais toujours là.", st: 1430,
		ecl: (x: number) => {const k = rampe(x, T.b33 - 0.25, T.b33 + 0.75), e = crep(desc(T.a33, T.b33 - 0.2, 0.08, 0.0)(x), 0.55 * k); return {...e, face: {c: "#d4d8ff", i: 5.4 * k, az: 0, el: 2}};},
		lieu: (x: number) => LC(desc(T.a33, T.b33 - 0.2, 0.08, 0.0)(x), {etoiles: 0.55 * rampe(x, T.b33 - 0.25, T.b33 + 0.75), phareX: -68}),
		vue: vue33, rayon: 2.4, sujets: [TG],
		acteurs: ({t}) => [G(t, {a: {brasD: [8, 4, 14], brasG: [8, 4, 14]}, cou: [mx(4, -9, rampe(t, T.b33 - 0.2, T.b33 + 0.3)), 0, 0], expr: [[0, "fermes"], [T.b33 + 0.28, "surpris"]], regard: [0, 0.1], humeur: "calme"})]},
	// ======================================== ligne 34 : les étoiles
	{n: "34a", t: T.a34, dit: "Les étoiles sont sorties au-dessus du lac.",
		vue: {de: [-124, 3.4, 16], vers: [-124, 14, -40], a: [-124, 3.2, 12], aVers: [-124, 24, -40], fov: 56, far: 2600},
		ecl: (t) => crep(0.0, desc(T.a34, T.b34, 0.1, 1)(t)), lieu: (t) => LC(0.0, {etoiles: desc(T.a34, T.b34 - 0.15, 0.02, 1)(t), phareX: -112}), sujets: []},
	{n: "34b", t: T.b34, dit: "Des vraies. Pour la première fois de ma vie.", st: 1440, ecl: {...ECL_NUIT_GP, face: {c: "#ccd2ff", i: 5, az: 0, el: -4}}, lieu: {...NUIT, phareX: -63},
		vue: autour(add3(TG, [0, -0.1, 0]), 196, 8.2, 0.2, {fov: 26, dy: -0.55}), rayon: 2.4, sujets: [TG],
		acteurs: ({t}) => [G(t, {cou: [mx(4, -18, rampe(t, T.b34, T.b34 + 1.1)), 0, 3], expr: [[0, "surpris"], [M(33, "Pour") - 0.05, "tendre"]], regard: [0, 0.6], humeur: "joyeux"})]},
	// ======================================== ligne 35 : « Ça a marché ! » — le rire
	{...nuit("35a", T.a35, {phareX: -100}), dit: "Ça a marché ! J'ai ri si fort que ça a résonné sur l'eau.", st: 1500,
		vue: av([-121.0, 2.6, -7.0], [-124, 5.4, 10], 0.16, {fov: 32}), rayon: 3.5, sujets: [[-124, 6.2, 10]],
		acteurs: ({t, d}) => {
			const k = rampe(t, T.a35 + 0.05, T.a35 + 0.55), r = rampe(t, M(34, "J'ai") - 0.1, M(34, "J'ai") + 0.25);
			const s = Math.abs(Math.sin(t * 7.6)) * r, v = Math.sin(t * 2.3);
			return [gar(t, {pos: [-124, coqueY(0, 0.45) - 0.02, 10], lacet: 180, a: {racine: [0, -2 * r, 2 * v * r], taille: [-6 * r - 4 * s, 0, 3 * v], cou: [-8 - 12 * r + 7 * s, 0, 4 * v * r],
				brasD: [mx(20, 146, k) + 8 * Math.sin(t * 8.5) * k, mx(8, 18, k), mx(20, 16, k) + 8 * s, 0, 0], brasG: [mx(20, 142, k) + 8 * Math.sin(t * 8.5 + 1.4) * k, mx(8, 20, k), mx(20, 18, k) + 8 * s, 0, 0], jambeD: [0, 4, 0, 6], jambeG: [-4, 6, 0, 6]},
				expr: [[0, "sourire"], [M(34, "J'ai") - 0.1, "rire"]], qui: t < M(34, "J'ai") - 0.1 ? "narr" : undefined, parties: ["cou"], vif: 1, humeur: "joyeux", ampl: 0.6 + 0 * d})];
		}},
	{...nuit("35b", T.b35, {phareX: -135}), dit: "(l'écho sur l'eau)",
		vue: av([-124, 17, -2], [-124, -4, -46], 0.16, {fov: 46}), sujets: [],
		deco: ({t}) => <RidesEau p={[-124, -3.9, -36]} age={t - T.b35 + 0.45} r={24} n={5} pas={0.2} duree={1.7} force={0.2} />},
	// ======================================== ligne 36 : la main vide
	{...nuit("36a", T.a36, {phareX: -63}), dit: "Puis j'ai regardé ma main.", st: 1430, ecl: ECL_NUIT_GP,
		vue: autour(add3(TG, [0.3, -0.9, -0.5]), 187, 11.6, 0.14, {fov: 30, dy: -2.4}), rayon: 3, sujets: [TG],
		acteurs: ({t}) => {const k = rampe(t, T.a36 + 0.05, T.a36 + 0.75); return [mainVide(t, k, {cou: [mx(-2, 20, k), mx(0, -18, k), 0], expr: "neutre", regard: [mx(0, 0.25, k), mx(0, -0.7, k)]})];}},
	{...nuit("36b", T.b36, {phareX: -58}), dit: "Elle était vide.", st: 1480, ecl: ECL_NUIT_GP,
		vue: vueMains(0.2, 27), rayon: 2.2, sujets: [MP],
		deco: ({t}) => {
			const k = rampe(t, T.b36 + 0.1, T.b36 + 1.1);
			return (<group position={[MP[0] - 0.25, MP[1] + 0.2 - 0.18 * k, MP[2]]}>
				<group rotation={[-0.95, 0, 0.55 - 0.06 * k]} scale={0.85}><MainDoigtsSeule {...M_GAR} pli={mx(0.08, 0.3, k)} /></group>
				<Lampe i={6} c="#c4ccff" />
			</group>);
		}},
	// ======================================== ligne 37 : on avait échangé
	{...nuit("37a", T.a37, {phareX: -135}), dit: "Elle n'était pas passée de mon côté.", ecl: ECL_NUIT_GP,
		// la place vide : l'étoile posée sur la coque, le lac de nuit et les étoiles derrière
		vue: av([PLACE[0] + 1.6, ETOILE37[1] + 1.9, ETOILE37[2] + 11], [ETOILE37[0], ETOILE37[1] + 0.5, ETOILE37[2]], 0.14, {fov: 38, flou: 1, far: 2600}), rayon: 3, sujets: [ETOILE37], st: 1520,
		deco: () => <group position={ETOILE37} rotation={[-0.5, 0.0, 0.25]}><EtoilePapier s={2.4} lumiere={1.6} /></group>},
	{...nuit("37b", T.b37, {phareX: -63}), dit: "On avait échangé.", st: 1430, ecl: ECL_NUIT_GP,
		vue: autour(add3(TG, [0, -0.2, 0]), 158, 9.0, -0.38, {fov: 29, dy: -2.3}), rayon: 2.6, sujets: [TG],
		acteurs: ({t}) => [G(t, {cou: [mx(2, -7, rampe(t, T.b37, T.b37 + 0.5)), mx(-6, -16, rampe(t, T.b37 + 0.05, T.b37 + 0.55)), 0], expr: "surpris", a: {brasD: [8, 4, 14], brasG: [8, 4, 14]}, regard: [0.55, 0], humeur: "tendu"})],
		deco: () => <group position={PLACE} rotation={[-2.3, 0.0, 0.25]}><EtoilePapier s={2.4} lumiere={1.6} /></group>},
	// ======================================== ligne 38 : le garçon de la nuit
	{...nuit("38a", T.a38, {phareX: -100}), dit: "J'étais devenu un garçon de la nuit. Et Lila, une fille du jour…",
		vue: {de: [-121.6, 5.4, 21], vers: [-125.9, 4.0, 7.6], a: [-120.4, 8.4, 29], aVers: [-125.8, 5.2, 3], fov: 40, far: 2600}, rayon: 4, sujets: [TG],
		acteurs: ({t}) => [G(t, {etoile: true, a: {brasD: [40, 26, 58, 0, 0]}, cou: [mx(14, -8, rampe(t, M(37, "Lila"), M(37, "Lila") + 1.6)), mx(-14, -4, rampe(t, M(37, "Lila"), M(37, "Lila") + 1.6)), 4], expr: "triste", regard: [0, 0], humeur: "triste"})]},
	// ======================================== ligne 39 : demain, au lever du soleil
	{n: "39a", t: T.a39, dit: "Demain, au lever du soleil, elle reviendra sur la barque, au chaud pour la première fois.", st: 1430,
		vue: autour(add3(TL, [0, -0.25, 0]), 196, 11.0, 0.3, {fov: 30, dy: 0.0}),
		ecl: (t) => ECL_JN.aube(desc(T.a39, T.b39, 0.12, 0.85)(t)), lieu: (t) => ({lum: "aube" as const, soleil: desc(T.a39, T.b39, 0.12, 0.85)(t), phare: 0.3}), rayon: 2.6, sujets: [TL],
		acteurs: ({t}) => [Li(t, {etoile: false, cou: [mx(8, -12, rampe(t, M(38, "reviendra"), M(38, "chaud") + 0.6)), 4, -2], expr: [[0, "fermes"], [M(38, "reviendra") - 0.05, "joie"]], humeur: "calme"})],
		surimp: () => <Reve />},
	{...nuit("39b", T.b39, {phareX: -135}), dit: "Et moi, je m'effacerai là où je serai.", st: 1500, ecl: ECL_NUIT_GP,
		vue: autour(add3(TG, [0, -0.65, -0.3]), 174, 11.0, 0.16, {fov: 30, dy: -2.5}), rayon: 2.6, sujets: [TG, CG],
		acteurs: ({t}) => [tientEtoile(G(t, {cou: [mx(-6, 3, rampe(t, T.b39 + 0.2, T.b39 + 1.3)), 0, 3], expr: "triste", regard: [-0.1, -0.35], humeur: "triste", parties: ["cou"]}), CG)],
		deco: ({t}) => <EtoileSous c={CG} t={t} />},
	// ======================================== ligne 40 : je suis rentré
	{n: "40a", t: T.a40, dit: "Je suis rentré en ville dans le noir.", ecl: {...ECL_JN.nuit, etal: {...ECL_JN.nuit.etal, expo: 0.7}, cleAuto: false}, lieu: NUIT, rayon: 3.5,
		vue: (t) => {const z = 138 - 2.2 * (t - T.a40); return {de: [12.2, 5.6, z + 12.5], vers: [13.5, 3.6, z], fov: 36, far: 2600};}, sujets: [[13.6, 4.2, 136]],
		acteurs: ({t, d}) => [gar(t, {pos: [13.6, 0.06, 138 - 2.2 * d], lacet: 180, a: {...pose("marcher", d, {vitesse: 0.72}), brasD: [5, -4, 8, 0, 0], brasG: [5, -4, 8, 0, 0], cou: [10, 0, 0]}, parties: ["cou"], humeur: "triste"})]},
	// ======================================== ligne 41 : la vieille dame
	{n: "41a", t: T.a41, st: 1590, dit: "Sur la marche, une vieille dame de la nuit ramassait le pain.", ecl: ECL_NUIT_GP, lieu: {...NUIT, boutique: 0.45},
		vue: av([-15.6, 5.0, 101.0], [-15.6, 3.0, 88.4], 0.14, {fov: 32}), rayon: 4, sujets: [[-15.2, 3.4, 88.4]],
		acteurs: ({t}) => [vieilleMarche(t)],
		deco: ({t}, a) => {
			return <group position={micheVieille(t, a[0])}><Miche s={0.8} /></group>;
		}},
	{n: "41b", t: T.b41, dit: "C'était la fille du jour", st: 1460, ecl: ECL_NUIT_GP, lieu: {...NUIT, boutique: 0.45},
		vue: av([-9.6, 9.0, 91.0], add3(CASSE, [0.15, 0.15, 0]), 0.14, {fov: 35, flou: 3}), rayon: 2.2, sujets: [CASSE],
		acteurs: ({t}) => {
			const k = casse(t);
			const b = vieille(t, {pos: [-16.4, 0.02, 88.4], lacet: 90, a: {taille: [6, 0, 0], cou: [14, 0, 0], brasD: [50, 8, 60, 0, 0], brasG: [50, 8, 60, 0, 0]}, expr: "tendre", regard: [0, -0.5], vif: 0.5});
			return [tendre(tendre(b, 1, v3(add3(CASSE, [-0.3, -0.05, -0.95]))), -1, v3(lerp3(add3(CASSE, [-0.1, 0.75, 0.65]), add3(CASSE, [0.25, 1.2, 1.25]), k)))];
		},
		deco: ({t}) => <group position={CASSE} rotation={[-0.42, 0, 0]}><Miche s={0.82} entame={casse(t)} ry={0} /></group>},
	{n: "41c", t: T.c41, dit: "à qui le boulanger avait tenu la main.", st: 1450, ecl: {...ECL_JN.nuit, face: {c: "#a4b4ff", i: 1.7, az: 0, el: 8}, etal: {...ECL_JN.nuit.etal, expo: 0.95}}, lieu: {...NUIT, boutique: 0.45},
		vue: autour(tete(gar(0, {pos: [-12.6, 0.06, 80.0], lacet: 205})), 188, 8.6, 0.26, {fov: 28, dy: -0.1}), rayon: 2.4, sujets: [tete(gar(0, {pos: [-12.6, 0.06, 80.0], lacet: 205}))],
		acteurs: ({t}) => [gar(t, {pos: [-12.6, 0.06, 80.0], lacet: 205, a: {cou: [mx(8, -2, rampe(t, T.c41 + 0.25, T.c41 + 0.9)), 0, 4], brasD: [6, 6, 10], brasG: [6, 6, 10]}, expr: [[0, "neutre"], [M(40, "boulanger") - 0.05, "surpris"], [M(40, "tenu") + 0.1, "tendre"]], ouverts: true, regard: [0.1, -0.1], vif: 1, humeur: "attentif"})]},
	// ======================================== ligne 42 : la vitrine
	{n: "42a", t: T.a42, dit: "Elle a regardé la vitrine de la boulangerie, longtemps.", ecl: {...ECL_NUIT_GP, cleAuto: false, face: {c: "#dcd8ff", i: 5.5, az: 0, el: 8}, etal: {...ECL_JN.nuit.etal, expo: 1.2}}, lieu: {...NUIT, boutique: 0},
		vue: av([-11.2, 5.8, 95.0], [-15.8, 4.6, 81.6], 0.12, {fov: 42}), rayon: 5, sujets: [[-14.2, 4.0, 81.6]],
		acteurs: ({t}) => [vieille(t, {extraTete: DOS_VIEILLE, pos: [-13.6, 0.06, 81.6], lacet: -90, a: {cou: [mx(6, -6, rampe(t, T.a42 + 0.3, T.a42 + 1.8)), mx(8, -4, rampe(t, T.a42 + 0.8, T.a42 + 2)), 0], taille: [6, 0, 0], brasD: [8, 4, 14], brasG: [30, 4, 62]}, vif: 1, humeur: "triste"})],
		deco: ({t}, a) => (<>
			<group position={new THREE.Vector3(0, -0.3, 0.35).applyMatrix4(mainM(a[0], 1))}><Miche s={0.7} entame={1} /></group>
			{/* reflet de lune sur la vitrine éteinte */}
			<pointLight position={[-15.6, 4.8, 82.8]} color="#8898ff" intensity={14} distance={10} decay={2} />
		</>)},
	{n: "42b", t: T.b42, dit: "Puis elle est partie.", ecl: ECL_NUIT_GP, lieu: {...NUIT, boutique: 0},
		vue: av([-12.4, 5.6, 100], [-13.4, 3.6, 74], 0.1, {fov: 36}), rayon: 4, sujets: [[-13.4, 4.2, 78]],
		acteurs: ({t, d}) => [vieille(t, {extraTete: DOS_VIEILLE, pos: [-13.6, 0.06, 81 - 2.1 * d], lacet: 180, a: {...pose("marcher", d, {vitesse: 0.6}), taille: [8, 0, 0], cou: [12, 0, 0], brasG: [30, 4, 62]}, parties: ["cou"], humeur: "triste"})]},
	// ======================================== ligne 43 : t'as mon jour, j'ai ta nuit
	{...nuit("43a", T.a43, {phareX: -63}), dit: "Et j'ai enfin compris notre jeu. On a échangé nos moitiés en se tenant fort. Maintenant, t'as mon jour…", st: 1500, ecl: ECL_NUIT_GP,
		vue: autour(add3(TG, [0, -0.65, -0.3]), 163, 12.0, 0.3, {fov: 30, dy: -2.8}), rayon: 2.6, sujets: [TG, CG],
		acteurs: ({t}) => {
			const h = rampe(t, M(42, "On") - 0.3, M(42, "On") + 1.2);
			return [tientEtoile(G(t, {cou: [mx(12, -9, h), mx(4, 0, h), 3], expr: [[0, "neutre"], [M(42, "moitiés") - 0.1, "calme"], [M(42, "Maintenant") - 0.05, "sourire"]], regard: [0, mx(-0.35, 0.35, h)], humeur: "calme", parties: ["cou"]}), CG)];
		},
		deco: ({t}) => <EtoileSous c={CG} t={t} />},
	{...nuit("43b", T.b43, {phareX: -150}), dit: "et moi, j'ai ta nuit.", st: 1520,
		vue: (t) => {const k = k01(t, T.b43, FIN); return {de: add3(CIEL, [0.5 - 0.1 * k, -2.2 + 0.15 * k, 8.4 - 0.7 * k]), vers: add3(CIEL, [0, -0.35, 0]), fov: 24, flou: 0, far: 2600};},
		rayon: 2.4, sujets: [CIEL],
		deco: ({t}) => {
			const h = 0.25 * rampe(t, T.b43, T.b43 + 1.1);
			return (<group position={add3(CIEL, [0, h - 0.2, 0])}>
				<group position={[0, -1.02, -0.12]} rotation={[0, -0.25, Math.PI / 2 + 0.03 * Math.sin(t * 1.5)]} scale={0.85}><MainDoigtsSeule {...M_GAR} pli={0.45} /></group>
				<group position={[0, -0.34, -0.3]} rotation={[0, 0.12, 0.1 + 0.05 * Math.sin(t * 1.3)]}><EtoilePapier s={1.55} lumiere={1.2} /></group>
				<Lampe i={3} c="#c4ccff" />
			</group>);
		}},
];
export {T as T2, PT as PT_MAINS, SG, SD};
