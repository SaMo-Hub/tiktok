// Contrôle du décor de « La corde de lettres » partie 2 (v12, 20/12/2026) : une image 9:16 par vue, cadrages des plans prévus
// (episodes/v12-corde-p2/plan-fabrication.md). Coordonnées en repère LOCAL du lieu (ajoutées à CORDE.O).
// Rendu : ../../node_modules/.bin/remotion render src/index-fiche-corde2.tsx DecorCorde2 <dossier> --sequence --image-format=jpeg --concurrency=1
// (`--props='{"nom":"20b-bureau"}'` = une seule vue). Lumières propres à la partie 2 : `ECL_CORDE2.basNuit` (12a), `.hautSoir` (19a).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4} from "./PersoVif4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {CIBLES_ANNEAUX, CORDE, ECL_CORDE, LieuCorde, PropsLieuCorde, SOLEIL_CORDE, matCorde, geoCorde} from "./LieuCorde";
import {CELESTE, MathildeAuFauteuil, POSE_ASSISE, POSE_PARAPLUIE, figurantBas, figurantHaut} from "./TroupeCorde";
import {MAIRE_JEUNE, MATHILDE_JEUNE, maireQuiPleure} from "./TroupeCorde2";
import {LEO, MAIRE} from "./TroupeVille";
import {BoutCoupeGros, CordeSaison2, MeublesBureau, PIECE, PieceBureau, P} from "./BureauMaire";
import {CordeNeuve, LettrePliee, Stylo} from "./ObjetsCorde2";
import {PotYaourt} from "../../../../bibliotheque/three/objets/ObjetsCourrier";
import {alea} from "./Tex4";
import {SepiaCorde} from "./SepiaCorde";

/** Lumières de la partie 2 (additives : `ECL_CORDE` ne bouge pas). */
const SOLEIL_SOIR: V3 = [18, 3.5, 2];
export const ECL_CORDE2 = {
	/** 12a : la place d'en bas de nuit (brouillard bleu-gris foncé, réverbères en flaques chaudes) : lune bleue, hémisphère plus fort, exposition +1 stop */
	basNuit: {...ECL_CORDE.bas, hemi: ["#5a6ab0", "#161c3a", 0.95], soleil: {c: "#8aa0e0", i: 0.8, dir: [-6, 25, 10], ombre: 30}, face: {c: "#8a9ad8", i: 2.0, az: 0, el: 8}, etal: {expo: 0.72, sat: 0.02, pastel: 0.1, contraste: 0.16}} as Partial<Eclairage4Props>,
	/** 19a : soleil bas doré-rose venu de côté, qui modèle la mer de nuages */
	hautSoir: {...ECL_CORDE.haut, hemi: ["#f2b0c8", "#a08ac8", 1.15], soleil: {c: "#ffae78", i: 5.4, dir: SOLEIL_SOIR, ombre: 40}, face: {c: "#ffd0c0", i: 2.4, az: 0, el: 8}, etal: {expo: 1.1, sat: 0.34}} as Partial<Eclairage4Props>,
	/** bureau : lumière haute de la pièce, un peu plus douce que le plein soleil */
	bureau: {...ECL_CORDE.haut, hemi: ["#dcecff", "#e8d8c0", 1.4], soleil: {c: "#ffe2b0", i: 3.4, dir: SOLEIL_CORDE, ombre: 14}, face: {c: "#fff0e0", i: 3.6, az: 0, el: 8}, etal: {expo: 1.08, sat: 0.26}} as Partial<Eclairage4Props>,
};
type Acteur = {tenue: Tenue4 & {objetD?: React.ReactNode}; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
export type VueDecor2 = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsLieuCorde>; acteurs?: Acteur[];
	mathilde?: boolean | V3; sujet?: V3; rayon?: number; extra?: (t: number) => React.ReactNode; far?: number; sepia?: number; bureau?: boolean; bureauLampe?: number};
const A = (tenue: Tenue4 & {objetD?: React.ReactNode}, pos: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre"): Acteur => ({tenue, pos, lacet, a, expr});
const H = CORDE.YH;
const rad = THREE.MathUtils.degToRad;
const W = (o: V3): V3 => [o[0] + CORDE.O[0], o[1] + CORDE.O[1], o[2] + CORDE.O[2]];
const FIG_BAS = [A(figurantBas(1), [-5.5, 0, 6.5], 160), A(figurantBas(2, {genre: "fille"}), [6.5, 0, -2.5], 220), A(figurantBas(3, {parapluie: true}), [-8.5, 0, -2.0], 120, POSE_PARAPLUIE)];
export const CELESTE_1A: V3 = [2.2, H, -1.0];   // décalée de ~1 : le gros bout de corde ne passe plus devant elle
const FIG_HAUT = [A(figurantHaut(1), [5.0, H, -3.6], -20, undefined, "sourire"), A(figurantHaut(2, {genre: "fille"}), [11.2, H, -5.6], -40, undefined, "sourire")];
export const AU_SOL = -1.55;
export const SIEGE_BUREAU: V3 = P(PIECE.assise[0], 0.07, PIECE.assise[2]);
const main = (x: React.ReactNode, loc: V3 = [0, -0.35, 0.18], rot: V3 = [0, 0, 0]) => <group position={loc} rotation={[rad(rot[0]), rad(rot[1]), rad(rot[2])]}>{x}</group>;
/** Le maire assis à son bureau, 3/4 face, qui écrit : plume dans la main droite (pose de contrôle, les mains seront calées au plan). */
const MAIRE_ECRIT = A({...MAIRE, objetD: main(<Stylo s={1.3} />, [0, -0.5, 0.3], [-60, 0, 0])}, SIEGE_BUREAU, 22, {...POSE_ASSISE, brasD: [40, -4, 52], brasG: [26, 8, 40], cou: [22, 0, 0], taille: [6, 0, 0]}, "sourire");
const MAIRE_JETTE = A(MAIRE, SIEGE_BUREAU, 22, {...POSE_ASSISE, brasD: [40, -4, 52], brasG: [70, 10, 40], cou: [6, 58, 0], taille: [6, 0, 0]}, "neutre");
const POT_MAIRE = A({...MAIRE, objetD: main(<PotYaourt />, [0, -0.45, 0.2], [90, 0, 0])}, [1.4, H + 1.6 + 0.07, -1.1], -38, {...POSE_ASSISE, brasD: [95, 25, 135], brasG: [30, 8, 40]}, "tendre");
/** Une corde bariolée enroulée en gros tas (12a) : spires qui montent. */
export const tasNeuf = (c: V3, h = 3.2, r = 2.2) => {const pts: THREE.Vector3[] = [], tours = h / 0.5; for (let i = 0; i <= tours * 30; i++) {const u = i / (tours * 30), ph = u * tours * Math.PI * 2, rr = r * (1 - 0.25 * u) * (1 + 0.05 * Math.sin(ph * 2.7)); pts.push(new THREE.Vector3(c[0] + Math.cos(ph) * rr, 0.25 + u * h, c[2] + Math.sin(ph) * rr));} return pts;};

/** Tas de corde tombée, épais, beige-gris, posé à plat avec une ombre de contact (remplace les anneaux flottants de la partie 1 dans les cartes postales). */
export const TasPlat: React.FC<{p: V3; r?: number; haut?: number}> = ({p, r = 1.7, haut = 1.1}) => {
	const geo = React.useMemo(() => {const pts: THREE.Vector3[] = [], tours = 3.4; for (let i = 0; i <= tours * 36; i++) {const u = i / (tours * 36), ph = u * tours * Math.PI * 2, rr = r * (1 - 0.55 * u) * (1 + 0.06 * Math.sin(ph * 3.1)); pts.push(new THREE.Vector3(Math.cos(ph) * rr, 0.42 + u * haut, Math.sin(ph) * rr));} return geoCorde(pts, 0.42, 0.08, 12);}, [r, haut]);
	const ombre = React.useMemo(() => new THREE.MeshBasicMaterial({color: "#14161c", transparent: true, opacity: 0.22, depthWrite: false}), []);
	return (<group position={p}><mesh material={ombre} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}><circleGeometry args={[r * 1.15, 20]} /></mesh>
		<mesh geometry={geo} material={matCorde()} castShadow receiveShadow /></group>);
};
export const TAS_1A: V3[] = [...CIBLES_ANNEAUX.slice(0, 7), [4.0, 0.2, -4.2], [8.5, 0.2, 2.0]];
/** Base des nuages d'en haut cassée : boules irrégulières et lambeaux sous la ligne droite des bourrelets (vue carte). */
export const BaseNuages: React.FC = () => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#e6e2f2", roughness: 1, emissive: "#efeaff", emissiveIntensity: 0.14}), []);
	const l = React.useMemo(() => {const r = alea(77), out: number[][] = []; for (let x = -46; x <= 46; x += 1.3) {if (r() < 0.22) continue; const s = 1.2 + r() * 2.6; out.push([x + (r() - 0.5) * 1.5, CORDE.H1 - 3.5 - r() * 5.5, -2.5 - r() * 3, s]);} return out;}, []);
	return <group>{l.map(([x, y, z, s], i) => <mesh key={i} material={m} position={[x, y, z]} scale={[s * 1.3, s * (0.6 + (i % 3) * 0.25), s]}><icosahedronGeometry args={[1, 1]} /></mesh>)}</group>;
};
/** Flaques de lumière orangée sous les réverbères + lumière chaude (nuit). */
export const FlaquesNuit: React.FC<{t: number}> = ({t}) => {
	const m = React.useMemo(() => new THREE.MeshBasicMaterial({color: "#ff9a40", transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), []);
	return <group>{CORDE.reverberes.slice(0, 4).map((p, i) => <group key={i}><mesh material={m} rotation={[-Math.PI / 2, 0, 0]} position={[p[0], 0.1, p[2]]}><circleGeometry args={[3.6 + 0.15 * Math.sin(t * 3 + i), 28]} /></mesh>
		<pointLight color="#ffb060" intensity={26} distance={15} decay={2} position={[p[0], 4.5, p[2]]} /></group>)}</group>;
};

export const VUES_DECOR2: VueDecor2[] = [
	// 1a : carte postale, corde coupée : le bout (épaissi) pend sous la base des nuages, la corde tombée jonche la ville d'en bas (image 0 de l'épisode)
	{nom: "1a-carte", de: [0, 58, 122], vers: [0, 42, 0], fov: 44, ecl: {...ECL_CORDE.carte, cible: [0, 40, 0]}, lieu: {vue: "carte", seau: null, coupe: 77.3, chute: 1}, far: 1500, mathilde: [-2.2, 0, -4.0],
		acteurs: [A(LEO, CORDE.leo, 200, undefined, "triste"), A(CELESTE, CELESTE_1A, 0, undefined, "surpris"), ...FIG_HAUT, ...FIG_BAS],
		extra: (t) => <><BoutCoupeGros t={t} L={21} r={0.6} balance={2.5} /><BaseNuages />{TAS_1A.map((p, i) => <TasPlat key={i} p={p} r={i < 7 ? 1.5 : 1.9} />)}<TasPlat p={CORDE.passant} r={2.2} haut={1.6} /></>},
	// 1b : l'image choc, vue de dos du balcon, axe vers l'extérieur : la poulie, le bout effiloché sur la mer de nuages
	{nom: "1b-bout", de: [6.5, 62.0, 13.0], vers: [0, 64.0, 0], fov: 44, ecl: ECL_CORDE.haut, lieu: {vue: "haut", seau: null, coupe: 77.3, chute: 1}, sujet: [0, H + 4, 0], rayon: 3, far: 1500,
		extra: (t) => <BoutCoupeGros t={t} L={13} r={0.45} />},
	// 20b : le maire écrit, la 2e corde au-dessus de la ville des nuages derrière lui
	{nom: "20b-bureau", de: P(0.4, 4.6, 6.0), vers: P(0.0, 4.5, -6), fov: 46, ecl: {...ECL_CORDE2.bureau, cible: P(0, 3, -2)}, lieu: {vue: "haut", seau: null}, sujet: P(-1.2, 4.4, -4.1), rayon: 3, far: 1500, bureau: true, acteurs: [MAIRE_ECRIT]},
	// 20a : la corbeille déborde de factures, il en jette une sans regarder
	{nom: "20a-corbeille", de: P(6.4, 5.6, 5.4), vers: P(1.0, 2.5, -3.2), fov: 54, ecl: {...ECL_CORDE2.bureau, cible: P(0, 3, -2)}, lieu: {vue: "haut", seau: null}, sujet: P(-0.5, 3.0, -3.0), rayon: 3, far: 1500, bureau: true, acteurs: [MAIRE_JETTE]},
	// le bureau en vue large : lambris, portrait, drapeau, fenêtre sans la façade de la mairie
	{nom: "bureau-large", de: P(-5.8, 6.0, 5.8), vers: P(1.5, 3.4, -5.0), fov: 62, ecl: {...ECL_CORDE2.bureau, cible: P(0, 3, 0)}, lieu: {vue: "haut", seau: null}, sujet: P(-1.2, 4.0, -4.1), rayon: 3, far: 1500, bureau: true, acteurs: [MAIRE_ECRIT]},
	// 16d : le maire en larmes (gros plan, couverture) : chapeau melon, moustache trempée
	{nom: "16d-larmes", de: [2.3, H + 3.7, -2.6], vers: [-0.2, H + 3.1, -12.4], fov: 32, ecl: ECL_CORDE.haut, lieu: {vue: "haut"}, sujet: [-0.4, H + 3.2, -12.4], rayon: 2.4, flou: 3,
		acteurs: [A(maireQuiPleure(1.3, 1, true), [-0.4, H, -12.4], 18, {...POSE_ASSISE, racine: [AU_SOL, 0, 0], brasD: [100, 0, 110], brasG: [100, 0, 110]}, "triste")]},
	// 12a : la place d'en bas de nuit, on tresse sous les réverbères
	{nom: "12a-nuit-bas", de: [2.5, 14, 9.5], vers: [0.6, 2.6, 0.6], fov: 50, ecl: ECL_CORDE2.basNuit, lieu: {vue: "bas", seau: null, coupe: 77.3, chute: 1, brume: {db: 0.02, dim: 0.9, gris: 0.1}}, sujet: [0.9, 3, 1.7], rayon: 4, mathilde: true,
		acteurs: [A(LEO, CORDE.leo, 12, undefined, "determine"), ...FIG_BAS], extra: (t) => <><CordeNeuve pts={tasNeuf([2.8, 0, -1.0], 3.2, 2.3)} /><FlaquesNuit t={t} /></>},
	// 12b : matin gris, Léo noue le bout de la corde bariolée, Mathilde dans son fauteuil
	{nom: "12b-matin-corde", de: [-3.4, 5.6, 12.5], vers: [-1.3, 3.1, -0.5], fov: 52, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null, coupe: 77.3, chute: 1}, sujet: [0.4, 3, 1.7], rayon: 4, mathilde: true,
		acteurs: [A({...LEO}, [0.2, 0, 1.9], -22, {brasD: [40, 6, 60], brasG: [38, -6, 56], taille: [14, 0, 0]}, "determine"), ...FIG_BAS], extra: () => <CordeNeuve pts={tasNeuf([2.4, 0, -0.4], 2.6, 2.2)} />},
	// 19a : soir en haut, le maire assis au balcon, le pot à l'oreille, vu de l'extérieur (côté mer de nuages)
	{nom: "19a-soir-haut", de: [5.6, H + 1.0, 14], vers: [1.4, H + 3.2, -1.1], fov: 40, ecl: ECL_CORDE2.hautSoir, lieu: {vue: "haut", seau: null, coupe: 77.3, chute: 1, soleil: SOLEIL_SOIR}, sujet: [1.4, H + 3.0, -1.1], rayon: 3, far: 1500,
		acteurs: [POT_MAIRE], extra: () => <mesh position={[1.4, H + 0.8, -1.1]} castShadow><boxGeometry args={[1.8, 1.6, 1.8]} /><meshStandardMaterial color="#8a5a34" roughness={0.7} /></mesh>},
	// 3b : flash-back sépia, le maire à 18 ans au garde-corps, la lettre dans la main (pas de corde en 1966)
	{nom: "3b-sepia", de: [-7.6, H + 4.2, 5.0], vers: [-4.2, H + 3.5, -3.6], fov: 40, ecl: ECL_CORDE.haut, lieu: {vue: "haut", seau: null, sansCorde: true}, sujet: [-4.2, H + 3.6, -3.6], rayon: 3, sepia: 1,
		acteurs: [A({...MAIRE_JEUNE, objetD: main(<LettrePliee s={0.6} />, [0, -0.7, 0.3], [-20, 0, 0])}, [-4.2, H, -3.6], -28, {brasD: [110, -6, 70], brasG: [20, 8, 30]}, "tendre")]},
	// 3c : flash-back sépia, Mathilde à 18 ans en bas, tête levée, une lettre pliée dans la main, chignon visible (pas de corde)
	{nom: "3c-sepia", de: [4.6, 5.0, 11], vers: [0.4, 4.3, 2.0], fov: 36, flou: 3, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null, sansCorde: true}, sujet: [0.9, 4.2, 2.0], rayon: 2.6, sepia: 1,
		acteurs: [A({...MATHILDE_JEUNE, objetD: main(<LettrePliee s={0.6} />, [0, -0.7, 0.3], [-20, 0, 0])}, [0.9, 0, 2.0], 30, {brasD: [120, -12, 70], brasG: [26, 8, 40], cou: [-20, 0, 0]}, "surpris")]},
	// 4a : le retour en couleur : sépia / mi-chemin / couleur (3 états)
	{nom: "4a-sepia", de: [4.8, 4.8, 13], vers: [0.7, 4.3, 1.7], fov: 40, flou: 4, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null, coupe: 77.3, chute: 1}, sujet: [0.9, 4.5, 1.7], rayon: 2.6, sepia: 1,
		acteurs: [A(LEO, CORDE.leo, 25, {cou: [-8, 0, 0]}, "moqueur")]},
	{nom: "4a-mi", de: [4.8, 4.8, 13], vers: [0.7, 4.3, 1.7], fov: 40, flou: 4, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null, coupe: 77.3, chute: 1}, sujet: [0.9, 4.5, 1.7], rayon: 2.6, sepia: 0.5,
		acteurs: [A(LEO, CORDE.leo, 25, {cou: [-8, 0, 0]}, "moqueur")]},
	{nom: "4a-couleur", de: [4.8, 4.8, 13], vers: [0.7, 4.3, 1.7], fov: 40, flou: 4, ecl: ECL_CORDE.bas, lieu: {vue: "bas", seau: null, coupe: 77.3, chute: 1}, sujet: [0.9, 4.5, 1.7], rayon: 2.6, sepia: 0,
		acteurs: [A(LEO, CORDE.leo, 25, {cou: [-8, 0, 0]}, "moqueur")]},
];
export const N_DECOR_CORDE2 = VUES_DECOR2.length;

const Scene: React.FC<{v: VueDecor2}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	const vue: Vue4 = {de: new THREE.Vector3(...W(v.de)), vers: new THREE.Vector3(...W(v.vers)), fov: v.fov ?? 40, far: v.far ?? 900};
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	const {cible, ...ecl} = v.ecl as Partial<Eclairage4Props> & {cible?: V3};
	return (<>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={W(cible ?? v.sujet ?? v.vers)} sujets={v.sujet ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={CORDE.O}>
			<LieuCorde t={t} {...v.lieu} soleil={(ecl.soleil?.dir as V3 | undefined) ?? undefined} />
			{v.bureau && <><PieceBureau t={t} /><MeublesBureau /><CordeSaison2 t={t} /></>}
			{v.extra?.(t)}
			{pret && v.mathilde && <group position={Array.isArray(v.mathilde) ? v.mathilde : CORDE.fauteuil} rotation={[0, THREE.MathUtils.degToRad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group>}
			{pret && v.acteurs?.map((a, i) => <PersoVif4 key={i} nom={"A" + i} pos={a.pos} lacet={a.lacet} t={t} {...a.tenue} a={a.a} expr={a.expr ?? "neutre"} vif={0.5} />)}
		</group>
	</>);
};
export const DecorCorde2: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDecor2>; nom?: string};
	const base = ip.nom ? VUES_DECOR2.find((v) => v.nom === ip.nom)! : VUES_DECOR2[Math.min(f, VUES_DECOR2.length - 1)];
	const v = {...base, ...(ip.vue ?? {})};
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<SepiaCorde k={v.sepia ?? 0}><ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={v} /></ThreeCanvas></SepiaCorde>
	</AbsoluteFill>);
};
void maireQuiPleure;
