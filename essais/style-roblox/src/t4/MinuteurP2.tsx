// « Le minuteur » partie 2, fin (v20-minuteur-p2, ville-absurde, 22/12/2026). Kit t4, 9:16, 30 i/s, ~116 s.
// Plan : episodes/v17-minuteur-p1/plan-fabrication.md (« Partie 2 »). Horloge : la voix (lignes.json / mots.json).
// Chaque plan déclare ses ACTEURS (`act`, poses et IK déjà appliquées) : la caméra, les objets et le contrôle chiffré
// (outils/controle_minuteur_p2.sh) lisent les mêmes.
import React from "react";
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Tenue4, usePret4} from "./Perso4";
import {VIF} from "./Anim4";
import {V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose, auSol} from "./Poses4";
import {Point, Halo} from "./Archi4";
import {ChambreLilaMN, CuisineMN, COUETTE, ECL_MN, HopitalMN, JardinMN, OrageMN, RueMN, SalonMN, ToitMN} from "./LieuMinuteur";
import {BolGlace, Couverture, DonDore, Pancakes, Vernis} from "./ObjetsMinuteur";
import {HUGO, HUGO_TREMPE, LILA, LILA_ADO, LILA_BLOUSE, LILA_MARIEE, LILA_PYJAMA, LILA_VELO, LILA_VIEILLE, MAMAN, PASSANTS, avecMinuteur} from "./TroupeMinuteur";
import {MinuteurPoignet, formatMinuteur} from "./ObjetsMinuteur";
import {Bx, Sp, emi, memoG, memoM, std} from "./BriquesMinuteur";
import {LarmesJoues} from "./AccessoiresCorde2";
import {PluieCamera} from "../../../../bibliotheque/three/effets/Pluie";
import {Citadine} from "../../../../bibliotheque/three/objets/ObjetsPluie";
import {squel, A3, Ac, AcT, Cabriolet, CouloirHopital, Camera, Doigt, Flottants, L, L3, LG, M, MT, Manchette, Mot, Ongles, Pinceau, Velo, Vue, ac, add, bouche, cadran, cl, gros, insert, k01, lis, mv, mx, paume, tendre, teteDe, V, viser, droit, posee} from "./MinuteurP2Base";

const SLUG = "v20-minuteur-p2";
/** Passer à true quand `episodes/v20-minuteur-p2/bruitages.mp3` existe. */
const AVEC_BRUITAGES = false;
const h = React.createElement;
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const DUREE_MINUTEURP2 = Math.round(Math.min(115.6, LG[LG.length - 1].fin + 1.7) * 30) / 30;
const T_FIN = DUREE_MINUTEURP2;

// ---------------------------------------------------------------- valeurs du minuteur
const AN = 365 * 86400, J = 86400;
const V_MATIN = J + 18 * 3600 + 38 * 60 + 37, V_BELLE = J + 9 * 3600 + 34 * 60 + 11, V_HOP = 49 * 60 + 12, V_DON = 27 * 60 + 35;
const HUGO_68 = 68 * AN + 114 * J + 3600;
const min = (tn: Tenue4, valeur: number, o: {tourne?: number; eclat?: number; halo?: number} = {}) => avecMinuteur(tn, {valeur: Math.max(0, valeur), ...o});

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; u: number; dur: number};
type Plan = {
	n: string; t: number; flou?: number; act: (c: Ctx) => AcT[]; vue: (c: Ctx, a: AcT[]) => Vue; lieu: (c: Ctx, a: AcT[]) => React.ReactNode;
	ecl: Partial<Eclairage4Props>; sujet?: (c: Ctx, a: AcT[]) => V3[]; rayon?: number; st?: number; fixe?: boolean; filtre?: string; reve?: boolean;
};

// ================================================================ positions communes
const tousAssis = {jambeD: [-88, 0], jambeG: [-88, 0]} as unknown as Angles4;
const bras = (d?: number[], g?: number[], o: Angles4 = {}): Angles4 => ({...(d ? {brasD: d as Angles4["brasD"]} : {}), ...(g ? {brasG: g as Angles4["brasG"]} : {}), ...o});

/** Lila couchée dans son lit (pieds en `pos`, tête vers −z). */
const dodo = (t: number, tn: Tenue4, o: Partial<AcT> = {}): AcT => ac("Lila", tn, t, {pos: [-4, 2.16, -5.62], incline: [-78, 0], expr: "endormi", parties: VIF.souffle, a: bras([4, 8, 8], [14, -2, 12]), ...o});
const COUV_LILA = () => <Couverture cle="p2-lit" p={[-4, 2.3, -5.0]} w={4.15} l={5.0} h={0.8} m={COUETTE()} />;
const chambre = (t: number, o: {trempe?: boolean; rideaux?: number; couv?: boolean} = {}) => (<>
	<ChambreLilaMN t={t} trempe={o.trempe} rideaux={o.rideaux ?? 1} sansCouverture />{o.couv !== false && <COUV_LILA />}
</>);
/** Hugo trempé : châtain foncé mouillé (raccord avec le toit). */
const HT: Tenue4 = {...HUGO_TREMPE, cheveux: "#4a2c17", cheveux2: "#684528"};
/** Minuteur de `tn` avec l'écran tourné. */
const ecran = (a: AcT, valeur: number, tourne: number): AcT => ({...a, extraMainG: h(MinuteurPoignet, {valeur, tourne, s: (a.taille ?? 1) < 0.85 ? 0.92 : 1})});
/** Lila à l'hôpital. */
const hop = (t: number, tn: Tenue4, o: Partial<AcT> = {}): AcT => ac("Lila", tn, t, {pos: [-2, 2.38, -3.97], incline: [-78, 0], expr: "endormi", parties: VIF.souffle, a: bras([4, 8, 8], [26, 30, 10]), ...o});
const hopital = (t: number, o: {aube?: boolean; bpm?: number; sansMoniteur?: boolean; porte?: number} = {}) => (<>
	<HopitalMN t={t} aube={o.aube} bpm={o.bpm ?? 70} sansMoniteur={o.sansMoniteur} porteOuverte={o.porte ?? 0} />
	<Couverture cle="p2-hop" p={[-2, 2.4, -3.3]} w={3.9} l={6.0} h={0.75} c="#cfe6f4" />
</>);
/** Lila redressée sur l'oreiller, Hugo assis au bord du lit face à elle : mains l'une dans l'autre au niveau du drap, sous les mentons. */
const mains = (t: number, vl: number, vh: number): AcT[] => {
	const li = hop(t, min(LILA_BLOUSE, vl, {tourne: 0}), {pos: [-2, 2.36, -3.9], incline: [-52, 0], expr: "calme", parties: VIF.souffle, a: bras([6, 8, 10], [34, -6, 34], {cou: [10, 0, 0]})});
	const hu0 = ac("Hugo", min(HT, vh), t, {pos: [-0.22, 1.0, -4.0], lacet: 180, expr: "tendre", regard: [0, -0.3], parties: VIF.souffle, a: bras([-12, 12, 12], [56, 6, 30], {...tousAssis, buste: [12, 0], cou: [8, 0, 0]})});
	const P = paume(li, 1);
	return [tendre(hu0, 1, P.clone().add(new THREE.Vector3(0.02, 0.06, 0.53))), li];
};
/** Caméra de l'image choc : côté gauche de Lila, un peu au-dessus du matelas ; visage à l'écran vers (540, 820). */
const cam0a = (li: AcT, k: number) => {
	const H = V(teteDe(li)), pos = H.clone().add(new THREE.Vector3(0.5, 0.64, 0.58).normalize().multiplyScalar(9.2 - 0.3 * k));
	const vers = H.clone(); const r = surEcran(pos, H, 36, 540, 800, pos.distanceTo(H)); vers.sub(r.sub(H));
	return {pos, vers};
};
/** Point du monde vu au pixel (x, y) d'un cadre 1080×1920, à la distance `d` de la caméra. */
const surEcran = (de: THREE.Vector3, vers: THREE.Vector3, fov: number, x: number, y: number, d: number) => {
	const f = vers.clone().sub(de).normalize(), dr = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), ht = dr.clone().cross(f);
	const k = Math.tan((fov * PI) / 360) / 960;
	return de.clone().addScaledVector(f.addScaledVector(dr, (x - 540) * k).addScaledVector(ht, (960 - y) * k).normalize(), d);
};
/** Le don (corrections C) : Lila redressée, la tête un peu tournée vers Hugo, assis de l'autre côté et penché vers elle ; les mains entre eux sur le drap. */
const don = (t: number, vl: number, vh: number): AcT[] => {
	const li0 = hop(t, min(LILA_BLOUSE, vl, {tourne: 0}), {pos: [-2, 2.36, -3.9], incline: [-52, 0], expr: "calme", parties: VIF.souffle, a: bras([6, 8, 10], [34, -6, 34], {cou: [8, 22, 0]})});
	const hu1 = ac("Hugo", min(HT, vh), t, {pos: [0, 0, 0], lacet: -58, expr: "tendre", regard: [0, -0.15], parties: VIF.souffle, a: bras([20, 10, 30], [50, 6, 30], {...tousAssis, buste: [13, 0], cou: [6, 0, 0]})});
	const hu0 = posee(hu1, new THREE.Vector3(0.05, 5.15, -5.8));
	const P = new THREE.Vector3(-0.6, 3.45, -5.0);
	const li = tendre(li0, 1, P.clone().add(new THREE.Vector3(-0.22, -0.03, -0.1)));
	return [tendre(hu0, 1, paume(li, 1).add(new THREE.Vector3(0.42, 0.08, 0.2))), li];
};
/** Trois quarts depuis le pied du lit, côté opposé à Hugo. */
const troisQuarts = (k: number, fov: number): Vue => mv(k, [-6.6, 7.1, 4.0], [-6.2, 6.9, 3.4], [-0.75, 4.35, -5.9], [-0.75, 4.35, -5.95], fov);
/** Profil des deux visages à l'hôpital (caméra côté droit du lit). */
const profil = (k: number, fov = 36): Vue => mv(k, [9.6, 5.4, -5.5], [8.6, 5.2, -5.55], [-1.1, 4.0, -5.6], [-1.1, 4.0, -5.65], fov);

/** Minuteur de Lila qui remonte (ligne 15) : secondes → ans. */
const montee = (t: number): {texte?: string; valeur?: number} => {
	const a = M(15, "monter") - 0.2, b = M(15, "Soixante-dix") - 0.05;
	if (t >= b) return {texte: "70 A"};
	const k = Math.pow(k01(t, a, b), 1.25);
	return {valeur: Math.exp(mx(Math.log(V_HOP - 24 - (t - 62)), Math.log(70 * AN), k))};
};

// ================================================================ les instants des coupes
const T = {
	a0: 0, b0: 2.1, c0: M(0, "Ma") - 0.08, d0: M(0, "Et") - 0.08,
	a25: L(1) - 0.08, b25: M(1, "C'était") - 0.06,
	a26: L(2) - 0.06, b26: M(2, "Joyeux") - 0.1, c26: M(2, "Et") - 0.08,
	a27: L(3) - 0.07, b27: M(3, "offert") - 0.08,
	a28: L(4) - 0.07, b28: M(4, "Une") - 0.07, c28: M(4, "Je") - 0.08, d28: M(4, "On") - 0.08, e28: M(4, "On", 1) - 0.07,
	a29: L(5) - 0.08, b29: M(5, "Mais") - 0.08,
	a30: L(6) - 0.07, f30: M(6, "qu'on") - 0.08, b30: M(6, "Puis") - 0.07, c30: M(6, "comptant") - 0.1,
	a31: L(7) - 0.08, b31: M(7, "Maman") - 0.07, c31: M(7, "et") - 0.05,
	a32: L(8) - 0.06, b32: M(8, "Par") - 0.08,
	a33: L(9) - 0.04, b33: M(9, "Elle", 1) - 0.08, c33: M(9, "et") - 0.07,
	a34: L(10) - 0.06,
	a35: L(11) - 0.06, b35: M(11, "Et") - 0.06,
	a36: L(12) - 0.08, b36: M(12, "Puis") - 0.07, c36: M(12, "Quarante-neuf") + 0.62,
	z37: L(13) - 0.06, a37: M(13, "J'ai") - 0.07,
	a38: L(14) - 0.08,
	a39: L(15) - 0.07,
	a40: L(16) - 0.07,
	a41: L(17) - 0.08, b41: M(17, "et") - 0.06,
	a42: L(18) - 0.08, b42: M(18, "L'orage") - 0.08,
	a43: L(19) - 0.07, b43: M(19, "Pas") - 0.07,
	a44: L(20) - 0.07, b44: M(20, "Je", 1) - 0.07,
	a45: L(21) - 0.07, b45: M(21, "Et") - 0.06,
	a46: L(22) - 0.07, b46: M(22, "apprendra") - 0.08, c46: M(22, "qui", 1) - 0.07, d46: M(22, "qui", 2) - 0.06, e46: M(22, "Elle", 0) - 0.07,
	a47: L(23) - 0.07, b47: M(23, "J'ai") - 0.07,
	a48: L(24) - 0.08, b48: M(24, "Alors") + 2.3,
};

// ---------------------------------------------------------------- acteurs réutilisés
/** Lila rit à la table de la cuisine. */
const lilaTable = (t: number, v: number, o: Partial<AcT> = {}): AcT => ac("Lila", min(LILA_PYJAMA, v), t, {pos: [3, 0.78, -4.0], expr: "rire", parties: VIF.souffle, humeur: "joyeux",
	a: bras([28, 16, 70], [72 + 8 * sin(t * 11), -8, 38], {jambeD: [-68, 60] as never, jambeG: [-68, 60] as never, cou: [-8 + 5 * sin(t * 11), 0, 5 * sin(t * 5.5)], taille: [-3 + 3 * sin(t * 11), 0, 0]}), ...o});
/** Hugo et Lila côte à côte assis dehors, petits doigts crochetés. */
const PT: V3 = [0.35, 2.05, 3.0];
const doigts = (t: number, v: number): AcT[] => {
	const hu = ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-1.55, -1.42, 1.8], lacet: 8, expr: "tendre", regard: [0.7, -0.2], parties: VIF.souffle, a: bras([20, 12, 30], [50, -10, 30], {...tousAssis, cou: [8, 26, 0]})});
	const li = ac("Lila", min(LILA_PYJAMA, v), t, {pos: [2.0, -1.02, 1.8], lacet: -8, expr: "sourire", regard: [-0.7, 0.2], humeur: "joyeux", parties: VIF.souffle, a: bras([55, -10, 30], [20, 12, 30], {...tousAssis, cou: [-6, -28, 0]})});
	const P = V(PT);
	return [tendre(hu, 1, P.clone().add(new THREE.Vector3(-0.42, -0.02, 0))), tendre(li, -1, P.clone().add(new THREE.Vector3(0.42, 0.02, 0)))];
};
/** Lila endormie sur la poitrine d'Hugo, dans l'herbe. */
const surHugo = (t: number): AcT[] => {
	const hu = ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [0, 0.54, 2.5], incline: [-90, 0], expr: "tendre", regard: [0.1, -0.6], parties: VIF.souffle, a: bras([12, 30, 10], [150, 34, 60], {cou: [12, 8, 0]})});
	const li = ac("Lila", min(LILA_PYJAMA, V_BELLE - 2400 - t), t, {pos: [0.06, 1.59, 3.3], incline: [-90, 0], lacet: 0, expr: "endormi", parties: VIF.souffle, a: bras([6, 12, 8], [8, 12, 8], {cou: [-4, -12, 6]})});
	return [hu, li];
};
/** Maman porte Lila : en travers des bras, la tête de Lila contre son épaule, visage vers nous. */
const porte = (t: number, u: number): AcT[] => {
	const z = -1.5 + u * 1.25, a = THREE.MathUtils.degToRad(12), fx = sin(a), fz = cos(a), lx = cos(a), lz = -sin(a);
	const m = ac("Maman", MAMAN, t, {pos: [-1.2, 0, z], lacet: 12, expr: "triste", regard: [-0.5, -0.4], parties: ["cou"], a: bras([50, -6, 44], [50, -6, 44], {cou: [12, -18, 0], jambeD: [-22 * sin(u * 7), 18 + 18 * sin(u * 7)] as never, jambeG: [22 * sin(u * 7), 18 - 18 * sin(u * 7)] as never})});
	const li0 = ac("Lila", min(LILA_PYJAMA, 3 * 3600 - 3 * t), t, {lacet: 102, incline: [-42, 0], expr: "endormi", parties: VIF.souffle, a: bras([20, 10, 30], [70, -26, 74], {cou: [-4, -64, 10], jambeD: [-52, 60] as never, jambeG: [-44, 56] as never})});
	const H = new THREE.Vector3(-1.2 - lx * 1.4 + fx * 1.5, 4.05 + 0.05 * sin(u * 14), z - lz * 1.4 + fz * 1.5);
	return [m, posee(li0, H)];
};
/** Hugo qui court. */
const court = (t: number, tn: Tenue4, pos: V3, lacet: number, o: Partial<AcT> = {}): AcT => {
	const a = pose("courir", t);
	return ac("Hugo", tn, t, {pos: [pos[0], pos[1] + auSol(a) + 0.05, pos[2]], lacet, a, expr: "determine", parties: ["epaules"], ...o});
};
/** Hugo embrasse Lila sur le front (`k` 0 = redressé, 1 = lèvres posées) : il est de l'autre côté du lit, sa bouche est amenée sur le front. */
const baiser = (t: number, k: number): AcT[] => {
	const li = hop(t, avecMinuteur(LILA_BLOUSE, {texte: "70 A"}), {pos: [-2, 2.38, -3.97], expr: "endormi", a: bras([4, -14, 8], [4, -4, 8], {cou: [4, -30, 0]})});
	const hu0 = ac("Hugo", min(HT, V_DON - 110 - t), t, {pos: [0, 0, 0], lacet: -62, expr: "fermes", parties: [], ampl: 0,
		a: bras([-14 * k, 16, 12], [-14 * k, 16, 12], {buste: [mx(14, 30, k), 0], cou: [mx(2, 12, k), 0, 0]})});
	const tl = squel(li).tete, F = new THREE.Vector3(0, 0.3, 0.6).applyMatrix4(tl), n = new THREE.Vector3(0, 0.2, 1).transformDirection(tl);
	const th = squel(hu0).tete, bouc = new THREE.Vector3(0, -0.36, 0.6).applyMatrix4(th).sub(new THREE.Vector3().setFromMatrixPosition(th));
	const H = F.clone().addScaledVector(n, mx(1.3, 0.08, k)).sub(bouc);
	return [posee(hu0, H), li];
};

// ---------------------------------------------------------------- orage
/** Éclair : montée de 2 images, retombée douce, à chaque instant (s dans le plan) de `l`. */
const eclairs = (d: number, l: number[]) => l.reduce((m, a) => Math.max(m, d < a ? 0 : Math.min(1, (d - a) / 0.07) * Math.exp(-Math.max(0, d - a - 0.07) * 7)), 0);
const OrageVoiture: React.FC<{phares?: boolean}> = ({phares}) => (<group scale={0.92}><Citadine c="#3f78c4" mouillee={1} />{phares && <><Point p={[7, 2.4, 0]} c="#fff0c0" i={90} portee={20} />{[-1.4, 1.4].map((z) => <Halo key={z} p={[5.6, 2.3, z]} c="#fff0c0" s={2.4} o={0.6} />)}{[-1.5, 1.5].map((z) => <Halo key={"r" + z} p={[-5.6, 2.4, z]} c="#ff3020" s={2} o={0.6} />)}</>}</group>);
const Eclaboussures: React.FC<{t: number; p: V3}> = ({t, p}) => (<group position={p}>
	{Array.from({length: 26}, (_, i) => {const u = (t * 3 + i * 0.137) % 1, a = i * 2.4; return <Sp key={i} p={[cos(a) * u * 1.1 - u * 1.4, sin(PI * u) * (0.35 + (i % 5) * 0.13), sin(a) * u * 0.9]} r={0.06 * (1 - u * 0.6)} c="#aab8f0" ombre={false} />;})}
</group>);

// ---------------------------------------------------------------- petits décors des corrections
const geo = (cle: string, f: () => THREE.BufferGeometry) => memoG(cle, f);
/** Taches d'humidité sombres et brillantes sur l'oreiller, autour de la tête. */
const Taches: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const m = memoM("p2-tache", () => new THREE.MeshStandardMaterial({color: "#6a76b0", roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.72}));
	const e = memoM("p2-eclat", () => new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}));
	return (<group position={p}>{[[0.72, 0.02, 0.12, 0.2], [0.92, 0.0, 0.42, 0.12], [0.62, 0.01, 0.55, 0.09], [-0.7, 0.02, 0.2, 0.15]].map(([x, y, z, r], i) => <group key={i} position={[x, y, z]}>
		<mesh geometry={geo("p2-goutte", () => new THREE.SphereGeometry(1, 20, 14))} material={m} scale={[r, r * 0.22, r * 1.2]} />
		<mesh geometry={geo("p2-goutte", () => new THREE.SphereGeometry(1, 20, 14))} material={e} position={[r * 0.25, r * 0.24, r * 0.3]} scale={r * 0.09 * (1 + 0.5 * sin(t * 5 + i * 2))} />
	</group>)}</group>);
};
/** Drap à pois et couverture repliée sous les deux poignets (plan vertical). */
const Drap: React.FC = () => (<group>
	<color attach="background" args={["#26304e"]} />
	<Bx p={[0, 4.4, 0]} s={[30, 0.5, 30]} c="#a8bcd8" rug={0.95} />
	{Array.from({length: 17 * 27}, (_, i) => {const x = (i % 17) - 8, y = Math.floor(i / 17) - 13; return <mesh key={i} geometry={geo("p2-pois", () => new THREE.CircleGeometry(1, 14))} material={std("#4f78c0", 0.9)} position={[x * 0.72 + (y % 2) * 0.36, 4.66, y * 0.56]} rotation={[-Math.PI / 2, 0, 0]} scale={0.13} />;})}
	<Bx p={[0, 5.0, 3.6]} s={[16, 0.9, 3.4]} c="#cfe6f4" r={0.45} rug={0.95} /><Bx p={[0, 5.5, 2.3]} s={[16, 0.35, 0.8]} c="#f4f8ff" r={0.17} rug={0.95} />
	<Bx p={[-3.6, 4.9, -1]} s={[2.6, 0.7, 9]} c="#cfe6f4" r={0.34} rug={0.95} /><Bx p={[3.6, 4.9, -1]} s={[2.6, 0.7, 9]} c="#cfe6f4" r={0.34} rug={0.95} />
</group>);
/** Avant-bras posé à plat sur le drap, minuteur face au ciel (le bras part vers le haut du cadre). */
const Poignet: React.FC<{x: number; s: number; manche: string; peau: string; valeur: number; pois?: boolean}> = ({x, s: k, manche, peau, valeur, pois}) => (<group position={[x, 6.6, 0.55]} rotation={[-Math.PI / 2, 0, 0]} scale={k}>
	<Bx p={[0, -0.05, 0]} s={[1.02, 0.85, 1.0]} c={peau} r={0.22} />{[-0.3, -0.1, 0.1, 0.3].map((q) => <Bx key={q} p={[q, -0.45, 0.1]} s={[0.17, 0.3, 0.7]} c={peau} r={0.06} />)}<Bx p={[x < 0 ? 0.56 : -0.56, -0.05, 0]} s={[0.24, 0.55, 0.45]} c={peau} r={0.1} />
	<Bx p={[0, 0.9, 0]} s={[0.98, 1.2, 0.98]} c={peau} r={0.14} />
	<Bx p={[0, 3.1, 0]} s={[1.14, 3.4, 1.14]} c={manche} r={0.16} rug={0.95} />
	{pois && Array.from({length: 14}, (_, i) => <Sp key={i} p={[((i % 3) - 1) * 0.34, 1.8 + Math.floor(i / 3) * 0.55, 0.58]} r={0.07} c="#4f78c0" s={[1, 1, 0.25]} />)}
	<MinuteurPoignet valeur={valeur} y={0.55} />
</group>);
/** Rayon de soleil orange qui tombe sur la place vide au pied du mur. */
const Rayon: React.FC<{k: number}> = ({k}) => {
	const m = memoM("p2-rayon", () => new THREE.MeshBasicMaterial({color: "#ff9a30", transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}));
	m.opacity = 0.09 * k;
	const g = geo("p2-cone", () => new THREE.CylinderGeometry(0.5, 1, 1, 32, 1, true));
	const de = new THREE.Vector3(-2.5, 9.5, -5.5), a = new THREE.Vector3(-7.0, 0.1, -1.8), d = de.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return (<group>
		{[1, 0.62].map((s) => <mesh key={s} geometry={g} material={m} position={a.clone().addScaledVector(d, 0.5)} quaternion={q} scale={[1.5 * s, d.length(), 1.5 * s]} renderOrder={4} />)}
		<mesh geometry={geo("p2-tache-sol", () => new THREE.CircleGeometry(1, 40))} material={m} position={[-6.9, 0.04, -1.8]} rotation={[-Math.PI / 2, 0, 0]} scale={1.6} />
	</group>);
};

// ================================================================ les plans
const PLANS: Plan[] = [
	// ---------------------------------------- ligne 0
	// image choc (corrections C) : le visage de Lila entier au tiers du milieu, le poignet en bas du cadre, devant elle mais jamais sur elle.
	{n: "0a", t: T.a0, st: 250, rayon: 3, flou: 0.6,
		act: ({t}) => {
			const li0 = dodo(t, min(LILA_PYJAMA, V_MATIN - t), {a: bras([4, 8, 8], [14, -2, 12], {cou: [6, 30, 0]}), extraTete: h(React.Fragment, null, LILA_PYJAMA.extraTete, h(LarmesJoues, {k: 1, t})) as never});
			const {pos: de, vers} = cam0a(li0, 0.5);
			const C = surEcran(de, vers, 36, 540, 1420, 6.3);
			const li = viser(li0, C, de.clone().sub(C).normalize().add(new THREE.Vector3(0, 0.1, 0)).normalize(), "0a-c");
			return [ecran(li, V_MATIN - t, droit(li, de, vers))];
		},
		vue: ({k, t}) => {const {pos, vers} = cam0a(dodo(t, min(LILA_PYJAMA, V_MATIN - t), {a: bras([4, 8, 8], [14, -2, 12], {cou: [6, 30, 0]})}), 0.5); return {de: A3(pos.clone().lerp(vers, 0.07 * k)), vers: A3(vers), fov: 36};},
		sujet: (_, [li]) => [teteDe(li), A3(cadran(li).c)], ecl: {...ECL_MN.interieur, cle: {c: "#fff0e4", i: 1.5, az: 35, el: 34}},
		lieu: ({t}, [li]) => {const te = teteDe(li); return <>{chambre(t, {trempe: true})}<Taches p={[te[0], te[1] - 0.42, te[2]]} t={t} /></>;}},
	{n: "0b", t: T.b0,st: 420, rayon: 6,
		act: ({t, d}) => [[0, 2.6, 5.9], [1, -0.6, 3.0], [3, -3.8, 0.1]].map(([g, x, z], i) => {
			const m = pose("marcher", t + i * 0.37);
			return ac("p" + i, min(PASSANTS[g], [12 * AN + 40 * J, 3 * AN + 7 * J, 41 * AN + 200 * J][i] - t, {eclat: 1.25, halo: 0.75}), t, {pos: [x + d * 1.1, 0, z], lacet: 90, expr: i === 1 ? "triste" : "neutre", parties: ["epaules"], a: {...m, brasD: [3, 9, 6], brasG: [3, 9, 6]} as Angles4});
		}),
		vue: ({k}) => mv(k, [17.6, 5.6, 3.6], [16.2, 5.3, 3.4], [0.4, 2.6, 2.3], [0.7, 2.6, 2.4], 41), sujet: (_, a) => [teteDe(a[1])], ecl: ECL_MN.jardin, lieu: ({t}) => <RueMN t={t} />},
	{n: "0c", t: T.c0,st: 1520, rayon: 5,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-1.2, 0, -5.7], lacet: -105, expr: "triste", regard: [0, -0.4], a: bras([8, -6, 14], [8, -6, 14], {cou: [9, 0, 0]})}), dodo(t, min(LILA_PYJAMA, V_MATIN - t))],
		vue: ({k}) => mv(k, [-9.7, 9.2, -6.6], [-9.3, 8.9, -6.7], [-2.95, 3.65, -7.3], [-2.95, 3.65, -7.3], 56), sujet: (_, [hu]) => [teteDe(hu)], ecl: {...ECL_MN.interieur, cle: {c: "#fff0e4", i: 1.8, az: -70, el: 34}}, lieu: ({t}) => chambre(t, {trempe: true})},
	{n: "0d", t: T.d0, st: 1340, rayon: 3,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-0.9, 0, -6.6], lacet: -90, expr: "triste", regard: [0.1, -0.6], a: bras([6, 8, 8], [10, 8, 12], {cou: [13, 0, 0]})}), dodo(t, min(LILA_PYJAMA, V_MATIN - t), {a: bras([4, 8, 8], [14, -2, 12])})],
		vue: ({k}, [hu]) => gros(teteDe(hu), -52, 9.4, 27, k, {dy: 0.5, pas: 1.2}), ecl: ECL_MN.interieur, lieu: ({t}) => chambre(t, {trempe: true})},
	// ---------------------------------------- ligne 1
	{n: "25a", t: T.a25, st: 370, rayon: 3,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [0.6, 0, -2.4], lacet: 12, expr: [[T.a25, "triste"], [M(1, "compris") - 0.1, "surpris"], [M(1, "Ça") - 0.1, "choque"]], regard: [0, 0.1], a: bras([8, 10, 12], [8 + 30 * lis(k01(t, M(1, "compris"), M(1, "compris") + 0.5)), 10, 18 + 74 * lis(k01(t, M(1, "compris"), M(1, "compris") + 0.5))], {cou: [-4, 0, 0]})})],
		vue: ({k}, [hu]) => gros(teteDe(hu), 52, 12, 30, k, {tourne: -66, pas: 1.6, dy: 0.3, vy: -0.4}), ecl: ECL_MN.interieur, lieu: ({t}) => chambre(t, {couv: false})},
	{n: "25b", t: T.b25, st: 350, rayon: 2,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [0.6, 0, -2.4], lacet: 0, expr: "triste", ouverts: true, parties: VIF.souffle, a: bras([8, 10, 12], [8, 10, 12])})],
		vue: ({k}, [hu]) => gros(add(teteDe(hu), [0, -0.06, 0]), 12, 7.2, 14.5, k, {dy: 0.05, pas: 0.8}), ecl: ECL_MN.interieur, lieu: ({t}) => chambre(t, {couv: false})},
	// ---------------------------------------- ligne 2
	{n: "26a", t: T.a26, st: 1360, rayon: 3,
		act: ({t, d}) => {const C = new THREE.Vector3(3.55, 3.3, -1.9), N = new THREE.Vector3(-0.26, 0.3, 0.92); const li = viser(lilaTable(t, 0), C, N, "26a"); return [ecran(li, V_MATIN + 3600 * 9 - d * 4200, droit(li, C.clone().addScaledVector(N, 8), C))];},
		vue: ({k}) => mv(k, [1.4, 6.0, 5.8], [1.8, 5.5, 4.4], [3.2, 3.4, -3.0], [3.3, 3.4, -2.8], 33), sujet: (_, [li]) => [teteDe(li)], ecl: ECL_MN.interieur,
		lieu: ({t}) => <><CuisineMN t={t} /><group position={[3, 2.62, -0.7]}><Pancakes s={0.85} /></group></>},
	{n: "26c", t: T.b26,st: 1560, rayon: 3,
		act: ({t, d}) => {
			const li0 = dodo(t, min(LILA_PYJAMA, 0), {expr: "pleure", extraTete: h(React.Fragment, null, LILA_PYJAMA.extraTete, h(LarmesJoues, {k: 1, t})) as never, a: bras([24, -8, 40], [14, -2, 12], {cou: [8 + 3 * sin(t * 9), 8, 4]})});
			const te = V(teteDe(li0)), C = te.clone().add(new THREE.Vector3(0.75, 0.35, 1.7)), N = new THREE.Vector3(0.35, 0.8, 0.5);
			const li = viser(li0, C, N, "26c"), c = cadran(li).c;
			return [ecran(li, V_MATIN + 3600 * 4 - d * 1500, droit(li, c.clone().addScaledVector(N, 6), c))];
		},
		vue: ({k}, [li]) => {const te = teteDe(li); return mv(k, add(te, [3.2, 6.2, 5.0]), add(te, [2.6, 5.2, 4.2]), add(te, [0.3, 0, 0.75]), add(te, [0.25, 0, 0.6]), 30);},
		sujet: (_, [li]) => [teteDe(li)], ecl: {...ECL_MN.chambreSoir, cle: {c: "#e8d8ff", i: 2.0, az: -10, el: 40}}, lieu: ({t}, [li]) => {const te = teteDe(li); return <>{chambre(t, {trempe: true})}<Taches p={[te[0], te[1] - 0.42, te[2]]} t={t} /></>;}},
	{n: "26b", t: T.c26, st: 1380, rayon: 2,
		act: ({t}) => [dodo(t, min(LILA_PYJAMA, V_MATIN - (t - T.c26)))],
		vue: ({k}, [li]) => insert(li, k, {d: 6.4, biais: -0.9, pas: 1.2, fov: 34}), sujet: (_, [li]) => [A3(cadran(li).c)], ecl: ECL_MN.interieur, lieu: ({t}) => chambre(t, {trempe: true})},
	// ---------------------------------------- ligne 3
	{n: "27a", t: T.a27, st: 1350, rayon: 4,
		act: ({t}) => {const o = lis(k01(t, T.a27 + 0.25, T.a27 + 1.1)); return [ac("Hugo", HUGO, t, {pos: [2.6, 0, -8.3], lacet: 224, expr: "determine", parties: ["cou", "taille"], a: bras([118, -6 + 52 * o, 26 - 10 * o], [4, 8, 10], {cou: [-8, 0, 0], jambeD: [0, 0, 0, 4 * o] as never, jambeG: [0, 0, 0, 4 * o] as never})})];},
		vue: ({k}) => mv(k, [-4.6, 5.4, -8.4], [-3.6, 5.2, -8.7], [2.4, 4.5, -8.5], [2.4, 4.6, -8.5], 40), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.interieur, cle: {c: "#ffe8d0", i: 1.6, az: -60, el: 22}, contre: {c: "#ffe0a0", i: 3.0, az: 165, el: 30}}, lieu: ({t}) => <>{chambre(t, {rideaux: lis(k01(t, T.a27 + 0.3, T.a27 + 1.15)), couv: false})}<Point p={[2.6, 6.4, -9.2]} c="#ffd890" i={70 * lis(k01(t, T.a27 + 0.3, T.a27 + 1.15))} portee={16} /></>},
	{n: "27b", t: T.b27, st: 1350, rayon: 3,
		act: ({t}) => {const s = lis(k01(t, T.b27 + 0.35, T.b27 + 1.25)); return [dodo(t, min(LILA_PYJAMA, V_MATIN - t), {expr: [[T.b27, "endormi"], [T.b27 + 0.4, "gene"], [T.b27 + 1.0, "sourire"]], a: bras([mx(34, 24, s), mx(20, 18, s), mx(30, 40, s)], [14 + 20 * s, 10, 20 + 10 * s], {buste: [54 * s, 0], cou: [-10 * s, 0, 0]})})];},
		vue: ({k}, [li]) => {const te = teteDe(li); return mv(k, [0.8, 8.2, -1.2], [0.0, 7.6, -2.2], [-4, 3.4, -7.6], [-4, 3.8, -7.4], 34);},
		sujet: (_, [li]) => [teteDe(li)], ecl: {...ECL_MN.interieur, soleil: {c: "#ffe4b0", i: 2.4, dir: [6, 16, -6]}}, lieu: ({t}) => <>{chambre(t)}<Point p={[1.5, 6, -8.6]} c="#ffd890" i={55} portee={16} /></>},
	// ---------------------------------------- ligne 4 : la plus belle journée
	{n: "28a", t: T.a28, st: 1370, rayon: 4,
		act: ({t}) => [lilaTable(t, V_BELLE - t * 3, {expr: "joie", a: bras([96 + 10 * sin(t * 9), 22, 40], [96 - 10 * sin(t * 9), 22, 40], {jambeD: [-68, 60] as never, jambeG: [-68, 60] as never, cou: [6, 0, 0]})}),
			ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-0.3, 0, -3.3], lacet: 46, expr: "sourire", regard: [0.4, -0.2], parties: ["cou", "taille", "epaules"], a: bras([8, 10, 14], [8, 10, 16], {cou: [-6, 10, 0]})})],
		vue: ({k}) => mv(k, [4.4, 6.8, 7.8], [3.4, 6.2, 6.4], [1.3, 3.2, -2.6], [1.6, 3.2, -2.6], 42), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: ECL_MN.interieur,
		lieu: ({t}) => <><CuisineMN t={t} saut={Math.max(0, sin(t * 4)) * 0.6} /><group position={[3, 2.62, -1.25]}><Pancakes s={1} /></group></>},
	{n: "28b", t: T.b28, st: 1370, rayon: 5,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-2.0, -1.2, -1.4], lacet: -14, expr: "sourire", regard: [-0.5, 0], parties: VIF.souffle, a: bras([30, 12, 40], [80 + 18 * sin(t * 3), 24, 30], {...tousAssis, cou: [4, -20, 0]})}),
			ac("Lila", min(LILA, V_BELLE - 900 - t * 3), t, {pos: [-6.05, -0.84, -1.4], lacet: 14, expr: "rire", humeur: "joyeux", parties: VIF.souffle, a: bras([60 + 12 * sin(t * 8), 12, 70], [60 - 12 * sin(t * 8), 12, 70], {...tousAssis, cou: [-6, 14, 6 * sin(t * 4)]})})],
		vue: ({k}) => mv(k, [-3.4, 4.8, 9.0], [-3.7, 4.4, 8.0], [-3.8, 2.3, -1.4], [-3.8, 2.3, -1.4], 56), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: {...ECL_MN.chambreSoir, cle: {c: "#ffe0c0", i: 3.4, az: -10, el: 24}},
		lieu: ({t}, a) => <><SalonMN t={t} cabane soir />{a.map((x) => {const q = teteDe(x); return <Point key={x.nom} p={[q[0] + 0.3, q[1] + 0.5, q[2] + 1.8]} c="#ffb468" i={14} portee={7} />;})}</>},
	{n: "28c", t: T.c28, st: 1380, rayon: 3,
		act: ({t}) => {
			const hu0 = ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-1.15, -1.2, 1.5], lacet: 62, expr: "gene", regard: [0.5, -0.5], parties: VIF.souffle, objetG: h(Ongles, {n: Math.floor(1 + 3 * k01(t, T.c28, T.d28))}), a: bras([14, 12, 24], [40, -20, 40], {...tousAssis, cou: [12, 22, 0]})});
			const Tg = new THREE.Vector3(0.35, 2.2, 2.75), hu = tendre(hu0, 1, Tg);
			const li0 = ac("Lila", min(LILA, V_BELLE - 2000 - t * 3), t, {pos: [2.55, -0.84, 1.5], lacet: -40, expr: "joie", regard: [-0.6, -0.5], parties: VIF.souffle, a: bras([52, -14, 30], [14, 12, 24], {...tousAssis, buste: [14, 0], cou: [10, -10, 0]})});
			const li = tendre(li0, -1, Tg.clone().add(new THREE.Vector3(0.95 + 0.05 * sin(t * 9), 0.72, 0.25)));
			return [hu, li];
		},
		vue: ({k}, [hu, li]) => {const m = L3(teteDe(hu), teteDe(li), 0.5); return mv(k, add(m, [-4.6, 4.0, 8.4]), add(m, [-3.8, 3.3, 7.2]), add(m, [0, -0.9, 0.5]), add(m, [0, -0.85, 0.5]), 46);},
		sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: {...ECL_MN.chambreSoir, cle: {c: "#ffe4cc", i: 2.6, az: -20, el: 26}},
		lieu: ({t}, [hu, li]) => {const p = paume(hu, 1), m = L3(teteDe(hu), teteDe(li), 0.5); return <><SalonMN t={t} soir /><Point p={add(m, [0, 0.8, 1.8])} c="#ffc078" i={22} portee={9} /><Pinceau de={paume(li, -1)} a={p.clone().add(new THREE.Vector3(0.08, 0.14, 0.45))} /><group position={[1.0, 0.0, 3.2]}><Vernis s={1.2} /></group></>;}},
	{n: "28d", t: T.d28, st: 1370, rayon: 3,
		act: ({t}) => [lilaTable(t, V_BELLE - 4000 - t * 3, {expr: [[T.d28, "surpris"], [T.d28 + 0.55, "rire"]], extraTete: h(React.Fragment, null, LILA_PYJAMA.extraTete, h(Sp, {p: [0.02, -0.17, 0.61], r: 0.15, c: "#ff8ab4", s: [1.25, 0.9, 0.7]}), h(Sp, {p: [0.2, -0.3, 0.58], r: 0.075, c: "#ff8ab4"}), h(Sp, {p: [-0.04, -0.12, 0.72], r: 0.04, c: "#ffd8e6"})) as never,
			a: bras([36 + 8 * sin(t * 7), 16, 84], [30, 16, 60], {jambeD: [-68, 60] as never, jambeG: [-68, 60] as never, cou: [-4, 8, 8]})})],
		vue: ({k}, [li]) => gros(teteDe(li), -12, 8.8, 27, k, {dy: 0.6, pas: 1.2, vy: -0.2}), ecl: {...ECL_MN.cuisineNuit, cle: {c: "#ffd8b0", i: 2.2, az: -30, el: 26}},
		lieu: ({t}) => <><CuisineMN t={t} nuit /><group position={[3.75, 2.62, -2.1]}><BolGlace s={1.05} /></group></>},
	{n: "28e", t: T.e28, st: 1400,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-2.0, 0.54, 2.6], incline: [-90, 0], expr: "sourire", regard: [0.6, 0.3], parties: VIF.souffle, a: bras([10, 14, 8], [10, 6, 8], {cou: [4, 14, 0]})}),
			ac("Lila", min(LILA_PYJAMA, V_BELLE - 6000 - t * 3), t, {pos: [2.0, 0.4, 1.45], incline: [-90, 0], expr: "joie", regard: [0, 0.3], parties: VIF.souffle, tenus: ["brasD"], a: bras([122 + 4 * sin(t * 2.4), 16 + 5 * sin(t * 1.2), 4], [8, 12, 8], {cou: [2, -12, 0]})})],
		vue: ({k}) => mv(k, [3.4, 5.6, 11.4], [2.8, 5.2, 10.2], [0.3, 2.6, -0.3], [0.3, 2.7, -0.4], 38), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], rayon: 6,
		ecl: {...ECL_MN.jardinNuit, cle: {c: "#c8d0ff", i: 1.7, az: -20, el: 30}}, lieu: ({t}) => <><JardinMN t={t} nuit derriere /><Flottants t={t} c={[0, 2.6, -0.5]} n={26} r={[3.6, 1.6, 4]} /></>},
	// ---------------------------------------- ligne 5
	{n: "29a", t: T.a29,st: 1580, rayon: 2, flou: 5,
		act: ({t}) => {
			const li0 = ac("Lila", min(LILA, 0), t, {pos: [0, 0, 3], lacet: 10, expr: "rire", parties: VIF.souffle, a: bras([20, 14, 40], [68, -10, 46], {cou: [-6, 0, 6 * sin(t * 7)]})});
			const te = V(teteDe(li0)), C = te.clone().add(new THREE.Vector3(0.15, -0.95, 1.9)), N = new THREE.Vector3(0, 0.2, 1);
			const li = viser(li0, C, N, "29a"), c = cadran(li).c;
			return [ecran(li, V_BELLE - (t - T.a29) * 2100, droit(li, c.clone().addScaledVector(N, 6), c))];
		},
		vue: ({k}, [li]) => {const c = cadran(li).c; return mv(k, A3(c.clone().add(new THREE.Vector3(0.1, 0.9, 5.6))), A3(c.clone().add(new THREE.Vector3(0.05, 0.7, 4.6))), A3(c.clone().add(new THREE.Vector3(0, 0.45, 0))), A3(c.clone().add(new THREE.Vector3(0, 0.4, 0))), 32);},
		sujet: (_, [li]) => [A3(cadran(li).c), teteDe(li)], ecl: ECL_MN.jardin, lieu: ({t}) => <JardinMN t={t} />},
	{n: "29b", t: T.b29, st: 1370, rayon: 3,
		act: ({t}) => {
			const li0 = ac("Lila", min(LILA, 0), t, {pos: [0, 0.14 * Math.abs(sin((t - T.b29) * 4.4)), 3], lacet: 8, expr: "rire", humeur: "joyeux", parties: VIF.souffle,
				a: bras([112 + 18 * sin(t * 9), 46, 30], [58, -2, 52], {cou: [-14 + 5 * sin(t * 12), 0, 7 * sin(t * 6)], taille: [-7 + 4 * sin(t * 12), 0, 4 * sin(t * 6)]})});
			const C = new THREE.Vector3(1.35, 2.55, 4.3), N = new THREE.Vector3(0.3, 0.1, 0.95), li = viser(li0, C, N, "29b");
			return [ecran(li, V_BELLE - 3600 - (t - T.b29) * 1700, droit(li, C.clone().addScaledVector(N, 8), C))];
		},
		vue: ({k}, [li]) => {const c = cadran(li).c, te = V(teteDe(li)), m = te.clone().lerp(c, 0.42); return mv(k, A3(m.clone().add(new THREE.Vector3(3.4, 0.4, 9.6))), A3(m.clone().add(new THREE.Vector3(2.6, 0.1, 8.2))), A3(m), A3(m), 28);},
		sujet: (_, [li]) => [teteDe(li), A3(cadran(li).c)], ecl: ECL_MN.jardin, lieu: ({t}) => <><JardinMN t={t} /><Flottants t={t} c={[0, 4, 0]} n={14} r={[4, 2, 2]} couleur="#ffd84a" k={1} s={0.07} /></>},
	// ---------------------------------------- ligne 6
	{n: "30a", t: T.a30, st: 1390, rayon: 3,
		act: ({t}) => doigts(t, V_BELLE - 9000 - t * 2),
		vue: ({k}) => mv(k, add(PT, [2.6, 2.0, 13.0]), add(PT, [2.0, 1.6, 11.4]), add(PT, [0, 0.25, -0.4]), add(PT, [0, 0.3, -0.4]), 38), sujet: () => [PT],
		ecl: {...ECL_MN.jardinNuit, cle: {c: "#ffe0c8", i: 1.9, az: -20, el: 25}},
		lieu: ({t}, [hu, li]) => {const P = V(PT); return <><JardinMN t={t} nuit derriere /><Doigt de={paume(hu, 1)} a={P.clone().add(new THREE.Vector3(-0.07, 0, 0.14))} peau="#f0c3a0" s={1} /><Doigt de={paume(li, -1)} a={P.clone().add(new THREE.Vector3(0.07, 0.03, 0.2))} peau="#f6d0b4" s={-1} /></>;}},
	{n: "30a2", t: T.f30, st: 1390, rayon: 5,
		act: ({t}) => doigts(t, V_BELLE - 9000 - t * 2),
		vue: ({k}) => mv(k, [-4.4, 3.9, 15.0], [-3.6, 3.6, 13.4], [0.3, 2.3, 2], [0.3, 2.4, 2], 41), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: {...ECL_MN.jardinNuit, cle: {c: "#ffe0c8", i: 1.9, az: -10, el: 20}},
		lieu: ({t}, [hu, li]) => {const P = V(PT); return <><JardinMN t={t} nuit derriere /><Doigt de={paume(hu, 1)} a={P.clone().add(new THREE.Vector3(-0.07, 0, 0.14))} peau="#f0c3a0" s={1} /><Doigt de={paume(li, -1)} a={P.clone().add(new THREE.Vector3(0.07, 0.03, 0.2))} peau="#f6d0b4" s={-1} /></>;}},
	{n: "30b", t: T.b30, st: 1400, rayon: 4,
		act: ({t}) => surHugo(t),
		vue: ({k}) => mv(k, [2.4, 10.8, 6.6], [1.4, 8.8, 4.8], [0, 1.2, -0.9], [0, 1.2, -1.1], 36), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: {...ECL_MN.jardinNuit, cle: {c: "#d0d4ff", i: 1.7, az: -25, el: 30}}, lieu: ({t}) => <><JardinMN t={t} nuit derriere /><Flottants t={t} c={[0, 2.8, -1]} n={22} r={[3.4, 1.4, 3.6]} /></>},
	{n: "30c", t: T.c30, st: 1400, rayon: 6,
		act: ({t}) => surHugo(t),
		vue: ({k}) => {const s = lis(k); return mv(s, [9.4, 6.0, 2.4], [2.0, 3.0, 13.0], [0, 1.2, -1.0], [0, 15, -18], 40, 58);}, sujet: (_, a) => [teteDe(a[0])],
		ecl: {...ECL_MN.jardinNuit, cle: {c: "#d0d4ff", i: 1.5, az: -25, el: 30}}, lieu: ({t}) => <><JardinMN t={t} nuit derriere /><Flottants t={t} c={[0, 7, -5]} n={40} r={[6, 5, 4]} couleur="#dfe8ff" s={0.06} /></>},
	// ---------------------------------------- ligne 7 : le troisième jour
	{n: "31a", t: T.a31,st: 1500, rayon: 4,
		act: ({t}) => [ac("Hugo", min(HUGO, HUGO_68 - t), t, {pos: [-6.6, 0, -7.7], lacet: 90, expr: "peur", regard: [0, -0.4], parties: ["cou", "epaules"], a: bras([-20, 18, 10], [46 + 3 * sin(t * 9), -4, 30], {buste: [22 + 2 * sin(t * 5), 0], cou: [-4, 0, 0]})}),
			dodo(t, min(LILA_PYJAMA, 3 * 3600 - 3 * t))],
		vue: ({k}) => mv(k, [0.2, 7.4, -7.0], [-0.4, 7.0, -7.2], [-4.6, 3.1, -8.3], [-4.7, 3.1, -8.3], 36), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: {...ECL_MN.interieur, hemi: ["#c8d0e8", "#6a6470", 1.1], soleil: {c: "#c8d4f0", i: 1.1, dir: [14, 22, 20]}, cle: {c: "#e8ecff", i: 1.6, az: 80, el: 28}}, lieu: ({t}) => chambre(t)},
	{n: "31b", t: T.b31,st: 1500, rayon: 5, filtre: "brightness(0.74) saturate(0.5) contrast(1.06)",
		act: ({t, d}) => porte(t, d),
		vue: ({k}, [m]) => {const q = m.pos as V3; return mv(k, [q[0] - 1.6, 5.6, q[2] + 12.2], [q[0] - 1.3, 5.3, q[2] + 11.2], [q[0] - 0.55, 3.8, q[2] + 0.6], [q[0] - 0.55, 3.9, q[2] + 0.6], 34);}, sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: {...ECL_MN.jardin, ciel: "#565e74", brume: ["#687086", 26, 120], hemi: ["#98a8d0", "#4a5250", 1.1], soleil: {c: "#b8c4e4", i: 0.6, dir: [-20, 34, 30]}, cle: {c: "#dce4ff", i: 1.7, az: -20, el: 25}},
		lieu: ({t}) => <><JardinMN t={t} /><group position={[-6.5, 0, -5]} rotation={[0, -Math.PI / 2, 0]}><OrageVoiture phares /></group><PluieCamera t={t} n={1800} o={0.55} vent={[0.2, 0.05]} /></>},
	{n: "31c", t: T.c31, st: 1370, rayon: 6, act: () => [],
		vue: ({k}) => mv(k, [-17, 6.2, 12.5], [-15.5, 5.6, 11.5], [-2, 3.0, 4], [9, 2.6, 4], 40), sujet: ({u}) => [[-6 + u * 13, 3, 4]], ecl: ECL_MN.orage,
		lieu: ({t, u, d}) => <><OrageMN t={t} eclair={eclairs(d, [0.35])} /><group position={[-7 + u * 13 + d * d * 3, 0, 4.4]}><OrageVoiture phares /></group></>},
	// ---------------------------------------- ligne 8 : la course
	{n: "32a", t: T.a32, st: 1500, rayon: 4,
		act: ({t, d}) => [court(t, min(HT, HUGO_68 - t), [-9 + d * 7.6, 0, 3.6], 90, {regard: [0, 0]})],
		vue: ({k, d}) => {const x = -9 + d * 7.6; return {de: [x + 11 - 2 * k, 4.6, 15.5 - 2.5 * k], vers: [x + 0.4, 3.2, 3.6], fov: 34};}, sujet: (_, [hu]) => [teteDe(hu)],
		filtre: "brightness(1.28)", ecl: {...ECL_MN.orage, cle: {c: "#d8d4ff", i: 3.2, az: -30, el: 22}}, lieu: ({t, d}, [hu]) => <><OrageMN t={t} eclair={eclairs(d, [0.25, 1.15])} /><Eclaboussures t={t} p={[(hu.pos as V3)[0], 0.1, 3.6]} /></>},
	{n: "32b", t: T.b32,st: 1500, rayon: 4, filtre: "brightness(1.3)",
		act: ({t, d, dur}) => {
			const u = d / dur, z = -7.0 - u * 6.0, y = sin(PI * u) * 3.0, air = lis(k01(y, 0.2, 1.6));
			const a = pose("courir", t);
			const saut = {...a, jambeD: L4(a.jambeD as number[], [-84, 96, 0, 4], air), jambeG: L4(a.jambeG as number[], [-58, 110, 0, 4], air), brasD: L4(a.brasD as number[], [96, 30, 40, 0, 0], air), brasG: L4(a.brasG as number[], [40, 40, 50, 0, 0], air)} as Angles4;
			return [ac("Hugo", min(HT, HUGO_68 - t), t, {pos: [0.6, y + auSol(a) * (1 - air) + 0.05, z], lacet: 180, a: saut, expr: "determine", parties: ["epaules"]})];
		},
		vue: ({k}) => mv(k, [-9.4, 4.6, -2.8], [-8.8, 4.4, -3.4], [0.6, 3.6, -10], [0.6, 3.6, -10], 52), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.orage, cle: {c: "#e0dcff", i: 4.4, az: -90, el: 25}}, lieu: ({t, d, dur}) => <OrageMN t={t} eclair={eclairs(d, [dur / 2 - 0.05])} />},
	// ---------------------------------------- lignes 9-10 : l'hôpital
	{n: "33a", t: T.a33,st: 1500, rayon: 6,
		act: ({t, d}) => [hop(t, min(LILA_BLOUSE, 3400 - d), {}), ac("Hugo", min(HT, HUGO_68 - t), t, {pos: [5.6, 0, -4.7], lacet: -78, expr: "peur", regard: [0.2, -0.3], humeur: "tendu", parties: ["epaules", "taille"], a: bras([10, 18, 20], [10, 18, 20], {taille: [6, 0, 0]})})],
		vue: ({k}) => mv(k, [9.8, 9.4, -5.6], [9.2, 9.0, -5.7], [-1.8, 2.6, -6.2], [-1.9, 2.6, -6.3], 42), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t, {bpm: 62})},
	{n: "33b", t: T.b33, st: 1370, rayon: 3,
		act: ({t, d}) => [hop(t, min(LILA_BLOUSE, 3390 - d), {expr: [[T.b33, "endormi"], [M(9, "ouvert"), "gene"], [M(9, "yeux"), "neutre"]], ouverts: true, a: bras([4, 8, 8], [10, 24, 8], {cou: [0, 10 * lis(k01(t, M(9, "m'a"), M(9, "vu") + 0.3)), 0]})})],
		vue: ({k}, [li]) => {const te = teteDe(li); return mv(k, add(te, [2.4, 5.6, 5.2]), add(te, [1.8, 4.6, 4.0]), add(te, [0, 0, 0.3]), te, 24);},
		sujet: (_, [li]) => [teteDe(li)], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t)},
	{n: "33c", t: T.c33, st: 1380, rayon: 2,
		act: ({t, d}) => [hop(t, min(LILA_BLOUSE, 3380 - d), {expr: [[T.c33, "neutre"], [T.c33 + 0.2, "tendre"]], ouverts: true, a: bras([4, 8, 8], [10, 24, 8], {cou: [0, 10, 3]})})],
		vue: ({k}, [li]) => {const te = teteDe(li); return mv(k, add(te, [-1.6, 5.0, 3.2]), add(te, [-1.3, 4.2, 2.6]), te, te, 19);},
		sujet: (_, [li]) => [teteDe(li)], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t)},
	{n: "34a", t: T.a34,st: 1540, rayon: 3,
		act: ({t}) => [hop(t, min(LILA_BLOUSE, 3370 - (t - T.a34)), {expr: "tendre", parle: bouche("lila", t), ouverts: true, a: bras([4, 8, 8], [10, 24, 8], {cou: [8, 24, -4]})}),
			ac("Hugo", min(HT, HUGO_68 - t), t, {pos: [1.2, 0, -3.9], lacet: -100, expr: "tendre", parties: ["epaules"], a: bras([8, 10, 12], [8, 10, 12])})],
		vue: ({k}) => mv(k, [4.6, 7.2, -4.2], [3.8, 6.7, -4.7], [-1.9, 3.1, -6.8], [-1.95, 3.1, -6.85], 30), sujet: (_, [li]) => [teteDe(li)], ecl: {...ECL_MN.hopitalNuit, cle: {c: "#fff0e8", i: 2.2, az: 30, el: 26}}, lieu: ({t}) => hopital(t)},
	// ---------------------------------------- ligne 11
	{n: "35a", t: T.a35,st: 1500, rayon: 3,
		act: ({t}) => mains(t, 2997 - (t - T.a35), HUGO_68 - t),
		vue: ({k}) => profil(k, 34),
		sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t, {sansMoniteur: true})},
	{n: "35b", t: T.b35, st: 1390, rayon: 4, act: () => [], filtre: "sepia(0.85) contrast(1.05) brightness(1.04)",
		vue: ({k}) => mv(k, [5.2, 5.6, -2.2], [6.1, 4.7, -5.2], [6.5, 4.3, -8.9], [6.5, 4.25, -8.9], 30), sujet: () => [[6.5, 4.2, -8.9]], ecl: ECL_MN.interieur,
		lieu: ({t}) => <><SalonMN t={t} /><Flottants t={t} c={[6.5, 4.6, -7]} n={18} r={[2, 1.6, 1]} couleur="#ffe8b0" s={0.035} /></>},
	// ---------------------------------------- ligne 12 : les deux minuteurs
	{n: "36a", t: T.a36, st: 1390, rayon: 2,
		act: ({t}) => [ac("Hugo", min(HT, HUGO_68 - (t - T.a36)), t, {pos: [2.6, 0, -5.6], lacet: -24, expr: "determine", parties: VIF.souffle, a: bras([8, 10, 12], [70, -16, 40])})],
		vue: ({k}, [hu]) => insert(hu, k, {d: 9.4, biais: 0.9, pas: 2.2}), sujet: (_, [hu]) => [A3(cadran(hu).c)], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t)},
	{n: "36b", t: T.b36, st: 1390, rayon: 2,
		act: ({t}) => [hop(t, min(LILA_BLOUSE, V_HOP + Math.max(0, M(12, "Quarante-neuf") - t)), {a: bras([4, 8, 8], [46, 22, 16])})],
		vue: ({k}, [li]) => insert(li, k, {d: 6.4, biais: -0.7, pas: 1.4, fov: 34}), sujet: (_, [li]) => [A3(cadran(li).c)], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t)},
	{n: "36c", t: T.c36, st: 1470, rayon: 3,
		act: () => [],
		vue: ({k}) => ({de: [0, mx(21.5, 19.8, k), 0.3], vers: [0, 7, 0], fov: 21, up: [0, 0, -1]}), sujet: () => [[0, 7, 0]],
		ecl: {...ECL_MN.hopitalNuit, cle: {c: "#e8ecff", i: 1.6, az: -20, el: 20}},
		lieu: ({t, d}) => <><Drap /><Poignet x={-0.82} s={1.05} manche="#12402c" peau="#f0c3a0" valeur={HUGO_68 - (t - T.a36)} /><Poignet x={0.82} s={0.92} manche="#f6f8fc" peau="#f6d0b4" valeur={V_HOP - (t - M(12, "Quarante-neuf"))} pois /></>},
	// ---------------------------------------- lignes 13-14 : le don
	{n: "37z", t: T.z37, st: 1390, rayon: 2,
		act: ({t}) => [ac("Hugo", min(HT, HUGO_68 - t), t, {pos: [2.6, 0, -5.6], lacet: -34, expr: [[T.z37, "triste"], [M(13, "rien"), "determine"]], regard: [-0.3, -0.2], ouverts: true, parties: VIF.souffle, a: bras([8, 10, 12], [8, 10, 12], {cou: [8 - 10 * lis(k01(t, M(13, "dit"), M(13, "personne") + 0.4)), 0, 0]})})],
		vue: ({k}, [hu]) => gros(teteDe(hu), 8, 9, 22, k, {pas: 1.3, dy: -0.1, vy: -0.45}), filtre: "brightness(1.2)", ecl: {...ECL_MN.hopitalNuit, cle: {c: "#e8ecff", i: 2.6, az: -15, el: 18}}, lieu: ({t}) => hopital(t)},
	{n: "37a", t: T.a37,st: 1500, rayon: 4,
		act: ({t}) => don(t, 2940 - (t - T.a37), HUGO_68 - t),
		vue: ({k, t}) => {const z = lis(k01(t, M(13, "tout") - 0.08, M(13, "tout") + 0.2)); return troisQuarts(k, 37 - 4 * z);},
		sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: {...ECL_MN.hopitalNuit, cle: {c: "#e8e4ff", i: 1.7, az: -25, el: 24}}, lieu: ({t}) => hopital(t, {sansMoniteur: true})},
	{n: "38a", t: T.a38,st: 1500, rayon: 5,
		act: ({t}) => {const [hu, li] = don(t, 2930 - (t - T.a38), HUGO_68 - (t - T.a38) * 9e8 / 8); return [{...hu, expr: [[T.a38, "tendre"], [T.a38 + 1.6, "fermes"]]}, li];},
		vue: ({k}) => troisQuarts(k, 34), sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])],
		ecl: {...ECL_MN.hopitalNuit, hemi: ["#7a84c8", "#262a4a", 0.95], cle: {c: "#e8e4ff", i: 1.6, az: -25, el: 24}},
		lieu: ({t}, [hu, li]) => {const g = paume(hu, 1), l = paume(li, 1), k = lis(k01(t, T.a38 + 0.15, T.a38 + 1.7)), m = g.clone().lerp(l, 0.5); return <>{hopital(t, {sansMoniteur: true})}<DonDore de={[g.x + 0.15, g.y + 0.1, g.z + 0.1]} vers={[l.x - 0.15, l.y + 0.1, l.z - 0.1]} t={t} k={k} lumiere={3} /><Point p={[m.x - 0.3, m.y + 0.35, m.z + 0.7]} c="#ffb850" i={14 * k} portee={7} /><Halo p={[m.x, m.y + 0.05, m.z + 0.2]} c="#ffc860" s={1.5 * k} o={0.4} /></>;}},
	// ---------------------------------------- lignes 15-16
	{n: "39a", t: T.a39, st: 1390, rayon: 2,
		act: ({t}) => [hop(t, avecMinuteur(LILA_BLOUSE, montee(t)), {a: bras([4, 8, 8], [46, 22, 16])})],
		vue: ({k}, [li]) => insert(li, k, {d: 6.4, biais: 0.6, pas: 1.8, fov: 34}), sujet: (_, [li]) => [A3(cadran(li).c)], ecl: ECL_MN.hopitalNuit,
		lieu: ({t}, [li]) => {const c = cadran(li).c; return <>{hopital(t, {sansMoniteur: true})}<Point p={[c.x + 0.8, c.y + 0.6, c.z + 0.6]} c="#ffb850" i={8} portee={6} /><Flottants t={t * 2} c={A3(c)} n={34} r={[1.3, 1.3, 0.8]} couleur="#ffd060" k={2} s={0.04} /></>;}},
	{n: "40a", t: T.a40, st: 1390, rayon: 2,
		act: ({t}) => [ac("Hugo", min(HT, V_DON - (t - T.a40)), t, {pos: [2.6, 0, -5.6], lacet: 12, expr: "sourire", parties: VIF.souffle, a: bras([8, 10, 12], [64, -18, 46])})],
		vue: ({k}, [hu]) => insert(hu, k, {d: 9, biais: -1.0, pas: 2.2}), sujet: (_, [hu]) => [A3(cadran(hu).c)], ecl: ECL_MN.hopitalNuit, lieu: ({t}) => hopital(t)},
	// ---------------------------------------- ligne 17
	{n: "41a", t: T.a41,st: 1540, rayon: 3,
		act: ({t}) => baiser(t, lis(k01(t, T.a41 + 0.1, T.a41 + 0.75))),
		vue: ({k}, [, li]) => {const q = teteDe(li); return mv(k, add(q, [-7.4, 0.9, 5.4]), add(q, [-6.7, 0.85, 4.9]), add(q, [0.15, 0.75, -0.15]), add(q, [0.15, 0.75, -0.15]), 25);}, sujet: (_, a) => [teteDe(a[0]), teteDe(a[1])], ecl: {...ECL_MN.hopitalNuit, cle: {c: "#ffe8dc", i: 2.2, az: -55, el: 16}}, lieu: ({t}) => hopital(t, {sansMoniteur: true})},
	{n: "41b", t: T.b41, st: 1380, rayon: 3,
		act: ({t}) => {
			const k = lis(k01(t, M(17, "avant") - 0.2, M(17, "poignet")));
			return [ac("Hugo", HT, t, {pos: [0, 0, 0], lacet: 16, expr: "gene", regard: [0.5, -0.5], parties: ["epaules"], extraMainG: h(React.Fragment, null, h(MinuteurPoignet, {valeur: V_DON - 130 - t}), h(Manchette, {k})) as never,
				a: bras([14 + 9 * k, -66 + 4 * sin(t * 6), 8], [-18, -34, 36, 45, 0, 0] as never, {cou: [14, 14, 0]})})];
		},
		vue: ({k}) => mv(k, [2.6, 6.6, 8.4], [2.0, 6.0, 7.0], [0.5, 3.45, 0.5], [0.6, 3.45, 0.6], 27), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.hopitalNuit, cle: {c: "#e8ecff", i: 2.4, az: -20, el: 26}}, lieu: () => <CouloirHopital />},
	// ---------------------------------------- lignes 18-19 : le toit
	{n: "42a", t: T.a42, st: 1370, rayon: 4,
		act: ({t, d}) => {const s = lis(k01(d, 0.3, 1.3)); return [ac("Hugo", min(HUGO, V_DON - 180 - t), t, {pos: [-10.1, 0, 1.95 + 1.9 * s], lacet: 10, expr: [[T.a42, "neutre"], [T.a42 + 0.7, "surpris"]], regard: [0.2, 0.3], a: s > 0 && s < 1 ? bras([80 - 60 * s, 8, 10], [10, 10, 14], {jambeD: [-20 * sin(d * 9), 18] as never, jambeG: [20 * sin(d * 9), 18] as never, cou: [-8, 0, 0]}) : bras([80 - 60 * s, 8, 10], [10, 10, 14], {cou: [-8 - 8 * k01(d, 1, 1.4), 0, 0]}), parties: VIF.marche})];},
		vue: ({k}) => mv(k, [-3.6, 6.0, 15.0], [-5.0, 5.6, 13.2], [-10.0, 3.8, 1.6], [-10.0, 3.8, 2.6], 38), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.toit, cle: {c: "#ffd8c0", i: 2.0, az: -25, el: 24}},
		lieu: ({t, d}) => <><ToitMN t={t} lever={0.4} porte={lis(k01(d, 0.05, 0.6))} /><Bx p={[-10.4, 3.35, 1.13]} s={[2.6, 6.7, 0.06]} m={emi("#3a2c40", 1)} ombre={false} /></>},
	{n: "42b", t: T.b42, st: 1380, rayon: 4,
		act: ({t, d}) => {const s = k01(d, 0, 1.9), z = -2.2 - 4.4 * (s - 0.18 * s * s) / 0.82; const m = pose("marcher", t); return [ac("Hugo", min(HUGO, V_DON - 190 - t), t, {pos: [-4.6, 0, z], lacet: 184, expr: "surpris", parties: s < 1 ? VIF.marche : VIF.debout, a: s < 1 ? m : bras([8, 10, 12], [8, 10, 12], {cou: [-10, 0, 0]})})];},
		vue: ({k}) => mv(k, [0.6, 8.0, 11.0], [-0.8, 7.0, 7.6], [-5.6, 4.4, -12], [-6.4, 4.8, -14], 56), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: ECL_MN.toit, lieu: ({t, u}) => <ToitMN t={t} lever={0.4 + 0.18 * u} porte={1} />},
	{n: "43a", t: T.a43, st: 1370, rayon: 4,
		act: ({t}) => [ac("Hugo", min(HUGO, V_DON - 260 - t), t, {pos: [-4.9, 0, -9.3], lacet: 8, expr: [[T.a43, "surpris"], [M(19, "maman") - 0.1, "sourire"]], regard: [-0.2, -0.3], a: bras([-24, 20, 24], [-24, 20, 24], {cou: [10 - 6 * lis(k01(t, M(19, "maman"), M(19, "maman") + 0.8)), -12, 0]})})],
		vue: ({k}) => mv(k, [-3.4, 5.6, -2.6], [-4.0, 5.1, -3.8], [-4.9, 3.6, -9.3], [-4.9, 3.8, -9.3], 42), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.toit, cle: {c: "#ffd4bc", i: 2.2, az: -25, el: 22}}, lieu: ({t}) => <ToitMN t={t} lever={0.56} porte={1} />},
	{n: "43b", t: T.b43, st: 1450, rayon: 2,
		act: ({t}) => [ac("Hugo", min(HUGO, V_DON - 270 - t), t, {pos: [-4.9, 0, -9.3], lacet: 8, expr: [[T.b43, "surpris"], [M(19, "heureux") - 0.3, "joie"]], regard: [0.1, 0.1], a: bras([-24, 20, 24], [-24, 20, 24], {cou: [-4 - 6 * lis(k01(t, M(19, "heureux"), M(19, "heureux") + 0.5)), -6, 0]})})],
		vue: ({k}, [hu]) => gros(teteDe(hu), -30, 9.6, 21, k, {pas: 1.4, dy: 0.1}), ecl: {...ECL_MN.toit, cle: {c: "#ffd0b0", i: 2.2, az: -15, el: 20}}, lieu: ({t}) => <ToitMN t={t} lever={0.6} porte={1} />},
	// ---------------------------------------- ligne 20 : le lever de soleil
	{n: "44a", t: T.a44, st: 1390, rayon: 4,
		act: ({t}) => [assisMur(t, HUGO, V_DON - 420 - t, "calme")],
		vue: ({k}) => mv(k, [5.6, 5.4, 10.4], [3.4, 4.6, 7.6], [-6.4, 3.6, -4.6], [-6.6, 3.4, -4.4], 46), sujet: (_, [hu]) => [teteDe(hu)],
		ecl: {...ECL_MN.toit, cle: {c: "#ffc898", i: 1.9, az: -20, el: 18}}, lieu: ({t, u}) => <><ToitMN t={t} lever={0.55 + 0.15 * u} porte={0} /><Flottants t={t} c={[-5, 4, -2]} n={16} r={[3, 2, 3]} couleur="#ffd8a0" k={1.4} s={0.035} /></>},
	{n: "44b", t: T.b44, st: 1460, rayon: 2,
		act: ({t}) => [assisMur(t, HUGO, V_DON - 430 - t, "tendre")],
		vue: ({k}, [hu]) => gros(teteDe(hu), 60, 9.4, 20, k, {pas: 1.5, dy: 0}), ecl: {...ECL_MN.toit, cle: {c: "#ffb880", i: 2.3, az: 24, el: 14}, contre: {c: "#ffa0b0", i: 2.0, az: -140, el: 30}}, lieu: ({t}) => <ToitMN t={t} lever={0.72} />},
	// ---------------------------------------- ligne 21
	{n: "45a", t: T.a45, st: 1470, rayon: 2,
		act: ({t}) => {const a = assisMur(t, HUGO, 640 - (t - T.a45) * 3, "fermes", [[T.a45, "tendre"], [T.a45 + 0.7, "fermes"]]); return [{...a, a: {...a.a, brasD: [2, 14, 8], brasG: [2, 14, 8]} as Angles4}];},
		vue: ({k}, [hu]) => {const q = teteDe(hu); return mv(k, add(q, [6.8, -0.9, 5.2]), add(q, [6.0, -0.8, 4.6]), add(q, [0.1, 0.2, 0]), add(q, [0.1, 0.25, 0]), 22);}, ecl: {...ECL_MN.toit, cle: {c: "#ffc090", i: 2.1, az: -25, el: 16}}, lieu: ({t}) => <ToitMN t={t} lever={0.78} />},
	{n: "45b", t: T.b45, st: 1390, rayon: 2,
		act: ({t}) => [assisMur(t, HUGO, 560 - (t - T.b45) * 9, "fermes")],
		vue: ({k}, [hu]) => insert(hu, k, {d: 9, biais: 0.8, pas: 2.0}), sujet: (_, [hu]) => [A3(cadran(hu).c)], ecl: ECL_MN.toit, lieu: ({t}) => <ToitMN t={t} lever={0.8} />},
	// ---------------------------------------- ligne 22 : les images rêvées
	{n: "46a", t: T.a46, st: 1390, rayon: 4, reve: true,
		act: ({t, d}) => {const a = d * 6.5, p = sin(a * 0.6), q = cos(a * 0.6);
			return [ac("Lila", LILA_VELO, t, {pos: [-5 + d * 4.6, 0.55, 4], lacet: 90, expr: "rire", humeur: "joyeux", parties: ["cou"], a: bras([56, -2, 16], [56, -2, 16], {jambeD: [-62 - 14 * p, 62 + 16 * q] as never, jambeG: [-62 + 14 * p, 62 - 16 * q] as never, buste: [8, 0], cou: [-10, 6 * sin(t * 3), 0]})})];},
		vue: ({k, d}) => {const x = -5 + d * 4.6; return {de: [x + 8.5 - 1.5 * k, 4.4, 7.6 - 0.2 * k], vers: [x + 0.1, 3.0, 4], fov: 48};}, sujet: (_, [li]) => [teteDe(li)],
		ecl: {...ECL_MN.jardin, soleil: {c: "#ffe8c0", i: 2.7, dir: [20, 26, 24]}}, lieu: ({t, d}) => <><RueMN t={t} /><Velo p={[-5 + d * 4.6, 0, 4]} ry={Math.PI / 2} a={d * 6.5} /><Flottants t={t} c={[0, 4, 5]} n={26} r={[7, 3, 3]} couleur="#fff4d0" k={1.2} s={0.05} /></>},
	{n: "46b", t: T.b46, st: 1390, rayon: 4, reve: true,
		act: ({t}) => [ac("Lila", LILA_ADO, t, {pos: [-6 + (t - T.b46) * 3 - 0.25, -0.2, 4], lacet: 90, expr: "joie", parties: ["cou"], a: bras([70 + 3 * sin(t * 5), -12, 26], [70 - 3 * sin(t * 5), -12, 26], {jambeD: [-88, 20] as never, jambeG: [-88, 20] as never, cou: [-4, 8 * sin(t * 2.4), 4]})})],
		vue: ({k, d}) => {const x = -6 + d * 3; return {de: [x + 11 - 1.4 * k, 6.4, 8.2], vers: [x, 3.0, 4], fov: 40};}, sujet: (_, [li]) => [teteDe(li)], ecl: {...ECL_MN.jardin, soleil: {c: "#ffe0b0", i: 2.8, dir: [24, 22, 24]}},
		lieu: ({t, d}) => <><RueMN t={t} /><group position={[-6 + d * 3, 0, 4]} rotation={[0, Math.PI / 2, 0]}><Cabriolet p={[0, 0, 0]} a={d * 12} /></group></>},
	{n: "46c", t: T.c46, st: 1390, rayon: 3, reve: true,
		act: ({t}) => [ac("Lila", LILA_MARIEE, t, {pos: [0, 0, 4], lacet: -8, expr: "joie", parties: VIF.souffle, a: bras([70, 8, 60], [70, 8, 60], {cou: [-4, 6, 8], taille: [0, 0, 5 * sin(t * 4)]})})],
		vue: ({k}, [li]) => gros(add(teteDe(li), [0, -0.6, 0]), 16, 15, 24, k, {pas: 2.2, dy: 0.8}), sujet: (_, [li]) => [teteDe(li)], ecl: {...ECL_MN.jardin, soleil: {c: "#fff0e0", i: 2.5, dir: [16, 30, 24]}},
		lieu: ({t}) => <><JardinMN t={t} /><Flottants t={t} c={[0, 5, 5]} n={60} r={[3.2, 3.6, 1.6]} couleur="#ffc8da" k={1.1} s={0.09} chute={1.8} /></>},
	{n: "46d", t: T.d46, st: 1390, rayon: 3, reve: true,
		act: ({t}) => {const r = sin(t * 12); return [ac("Lila", LILA_VIEILLE, t, {pos: [0, 0.08 * Math.abs(sin(t * 6)), 3], lacet: 10, expr: "rire", humeur: "joyeux", parties: VIF.souffle,
			a: bras([34, 6, 92 + 4 * r], [60 + 10 * r, 30, 40], {cou: [-10 + 6 * r, 0, 6 * sin(t * 6)], taille: [-4 + 6 * lis(k01(t, M(22, "tellement"), M(22, "respirer"))) + 3 * r, 0, 4 * sin(t * 3)]})})];},
		vue: ({k}, [li]) => gros(add(teteDe(li), [0, -0.5, 0]), -14, 15.5, 23, k, {pas: 4.4, dy: 0.6}), sujet: (_, [li]) => [teteDe(li)],
		ecl: {...ECL_MN.jardin, soleil: {c: "#ffd8a0", i: 2.6, dir: [-28, 16, 22]}}, lieu: ({t}) => <><JardinMN t={t} derriere /><Flottants t={t} c={[0, 4, 3]} n={22} r={[3, 2.6, 1.6]} couleur="#ffe0a0" k={1.4} s={0.05} /></>},
	{n: "46e", t: T.e46, st: 1460, rayon: 2,
		act: ({t}) => [assisMur(t, HUGO, 120 - (t - T.e46) * 6, "sourire")],
		vue: ({k}, [hu]) => gros(teteDe(hu), 82, 9, 20, k, {pas: 0.9, dy: -0.3}), ecl: {...ECL_MN.toit, cle: {c: "#ffc090", i: 2.2, az: 20, el: 16}}, lieu: ({t}) => <ToitMN t={t} lever={0.84} />},
	// ---------------------------------------- ligne 23
	{n: "47a", t: T.a47, st: 1390, rayon: 2,
		act: ({t}) => [assisMur(t, HUGO, 60 - Math.floor(Math.max(0, t - T.a47 - 0.4) * 1.8), "sourire")],
		vue: ({k}, [hu]) => insert(hu, k, {d: 9.6, biais: -0.7, pas: 3.0}), sujet: (_, [hu]) => [A3(cadran(hu).c)], ecl: ECL_MN.toit, lieu: ({t}) => <ToitMN t={t} lever={0.86} />},
	{n: "47b", t: T.b47,st: 350, rayon: 2,
		act: ({t}) => [{...assisMur(t, HUGO, 56 - Math.floor(t - T.b47), "sourire", [[T.b47, "sourire"], [M(23, "fermé") + 0.1, "endormi"]]), parties: VIF.souffle}],
		vue: ({k}, [hu]) => gros(add(teteDe(hu), [0, -0.06, 0]), 90, 7.6, 14.5, k, {pas: 0.9, dy: 0.02}), ecl: {...ECL_MN.toit, cle: {c: "#ffc8a0", i: 2.2, az: -20, el: 14}}, lieu: ({t}) => <ToitMN t={t} lever={0.9} />},
	// ---------------------------------------- ligne 24 : fin
	{n: "48a", t: T.a48, st: 1390, rayon: 6, act: () => [],
		vue: ({k}) => mv(k, [1.0, 6.8, 0.0], [-2.4, 6.0, -6.4], [-10, 3.4, -40], [-18, 6.0, -80], 46, 42), sujet: () => [[-4, 3, -10]], ecl: ECL_MN.toit,
		lieu: ({t, u}) => <><ToitMN t={t} lever={0.82 + 0.16 * u} /><Flottants t={t} c={[-4, 5, -9]} n={22} r={[5, 3, 2]} couleur="#ffd8a0" k={1.4} s={0.045} /></>},
	{n: "48b", t: T.b48,st: 1390, rayon: 5, act: () => [],
		vue: ({k}) => mv(k, [4.8, 5.4, 9.8], [3.0, 4.6, 7.4], [-6.6, 3.0, -4.4], [-6.9, 2.6, -3.8], 46), sujet: () => [[-7.3, 1.5, -1.8]],
		ecl: {...ECL_MN.toit, cle: {c: "#ffbc80", i: 2.4, az: -15, el: 16}}, lieu: ({t, u}) => <><ToitMN t={t} lever={0.95 + 0.05 * u} /><Rayon k={0.6 + 0.4 * u} /><Point p={[-6.6, 2.4, -1.8]} c="#ffa040" i={30 + 20 * u} portee={8} /><Flottants t={t} c={[-6.6, 2.6, -1.8]} n={26} r={[1, 2.4, 1]} couleur="#ffe0a8" k={1.8} s={0.045} /></>},
];

// ---------------------------------------------------------------- fonctions utilisées par les plans (déclarées : hissées)
function L4(a: number[] | undefined, b: number[], k: number) {return b.map((v, i) => mx(a?.[i] ?? 0, v, k));}
function assisMur(t: number, tn: Tenue4, valeur: number, expr: AcT["expr"], piste?: AcT["expr"]): AcT {
	return ac("Hugo", min(tn, valeur), t, {pos: [-7.3, -1.48, -1.8], lacet: 90, expr: piste ?? expr, regard: [0.3, 0.1], parties: ["taille", "epaules"], a: bras([30, 10, 40], [44, -12, 38], {jambeD: [-88, 4] as never, jambeG: [-88, 4] as never, cou: [-6, 6, 0]})});
}

const finDe = (i: number) => (i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIN);
export const PLANS_MINUTEURP2 = PLANS.map((p, i) => ({n: p.n, t: p.t, fin: finDe(i)}));
export const N_RELECTURE_MINUTEURP2 = PLANS.length * 3;
export const ctxDe = (i: number, t: number): Ctx => {const d = t - PLANS[i].t, dur = finDe(i) - PLANS[i].t; const u = cl(d / dur, 0, 1); return {t, d, dur, u, k: u * (0.35) + 0.65 * (1 - (1 - u) * (1 - u))};};
/** Pour le contrôle chiffré : les acteurs d'un plan à l'instant t. */
export const acteursDe = (i: number, t: number) => PLANS[i].act(ctxDe(i, t));
export const vueDe = (i: number, t: number) => {const c = ctxDe(i, t), a = PLANS[i].act(c); return PLANS[i].vue(c, a);};

// ================================================================ scène
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv + 0.0004, T_FIN - 0.001);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], c = ctxDe(i, t), a = p.act(c), v0 = p.vue(c, a);
	// caméra à la main : bruit lent proportionnel à la distance de visée (jamais un tirage par image)
	const dist = V(v0.de).distanceTo(V(v0.vers)), am = 0.0016 * dist;
	const hn = (g: number): V3 => [sin(t * 1.3 + g) * am, sin(t * 1.7 + g * 2) * am * 0.7, sin(t * 0.9 + g * 3) * am];
	const vue: Vue = {...v0, de: add(v0.de, hn(1)), vers: add(v0.vers, hn(4))};
	const sujets = (p.sujet ? p.sujet(c, a) : a.slice(0, 1).map((x) => teteDe(x))).map((s) => V(s));
	return (<>
		<Camera v={vue} />
		<Eclairage4 amb="jour" {...p.ecl} cible={(sujets[0] ? A3(sujets[0]) : vue.vers)} sujets={sujets} rayon={p.rayon ?? 3} flou={p.flou ?? 0} net={sujets[0] ?? V(vue.vers)} {...(getInputProps() as Partial<Eclairage4Props>)} />
		{p.lieu(c, a)}
		{pret && a.map((x) => <Ac key={x.nom} {...x} />)}
	</>);
};

// ================================================================ sous-titres (mots jaunes du plan)
const JAUNES: [number, string[]][] = [[0, ["minuteur"]], [0, ["pleurer"]], [1, ["compris"]], [1, ["son", "cœur"]], [3, ["la", "plus", "belle", "journée"]], [5, ["minuteur"]], [12, ["minuteur"]], [12, ["Soixante-huit", "ans"]], [12, ["Quarante-neuf", "minutes"]],
	[13, ["tout", "donné"]], [15, ["minuteur"]], [15, ["Soixante-dix", "ans"]], [23, ["Mon", "minuteur"]], [23, ["une", "minute"]], [24, ["minuteur"]], [24, ["les", "miennes"]], [24, ["toutes", "données"]]];
const jaunes = new Set<Mot>();
for (const [li, ws] of JAUNES) {
	const mw = MT.filter((m) => m.ligne === li);
	for (let i = 0; i + ws.length <= mw.length; i++) if (ws.every((w, j) => mw[i + j].mot === w)) ws.forEach((_, j) => jaunes.add(mw[i + j]));
}
type Bloc = {m: string; debut: number; fin: number; j: boolean};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MT.length; i++) {
		const a = MT[i], b = MT[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25 && jaunes.has(a) === jaunes.has(b)) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, j: jaunes.has(a)}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, j: jaunes.has(a)});
	}
	return out;
})();
const SousTitres: React.FC<{t: number}> = ({t}) => {
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = 0.86 + 0.14 * Math.min(1, Math.max(0, (t - b.debut) * 30) / 2);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1300}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: b.j ? "#ffd93b" : "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};

// ================================================================ rendu
const Image: React.FC<{t: number; texte: boolean}> = ({t, texte}) => {
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], d = t - p.t, dur = finDe(i) - p.t;
	const voileReve = p.reve ? 1 - lis(k01(d, 0, 0.28)) : 0;
	const noir = k01(t, T_FIN - 0.45, T_FIN - 0.04);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<AbsoluteFill style={{filter: p.filtre ?? (p.reve ? "brightness(1.07) saturate(0.92) contrast(0.96)" : "none")}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>
			</AbsoluteFill>
			{p.reve && <AbsoluteFill style={{background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(255,250,240,0) 45%, rgba(255,246,232,0.75) 100%)"}} />}
			{voileReve > 0.01 && <AbsoluteFill style={{backgroundColor: "#fff8ee", opacity: 0.6 * voileReve}} />}
			{p.n === "32b" && d >= dur / 2 - 0.02 && d < dur / 2 + 0.08 && <AbsoluteFill style={{backgroundColor: "#d8ccff", opacity: 0.42}} />}
			{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: noir}} />}
			{texte && <SousTitres t={t} />}
		</AbsoluteFill>
	);
};
export const MinuteurP2: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Image t={f / 30} texte={!getInputProps().sansSousTitres} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{AVEC_BRUITAGES && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
/** Relecture : sans props, 3 instants par plan (10 %, 50 %, 92 % : image i*3+j) ; `liste` = [[plan, 0…1], …]. */
const POS3 = [0.1, 0.5, 0.92];
export const RelectureMinuteurP2: React.FC<{liste?: [string, number][]; sansTexte?: boolean}> = ({liste, sansTexte}) => {
	const f = useCurrentFrame();
	let i = Math.floor(f / 3), u = POS3[f % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	i = Math.min(i, PLANS.length - 1);
	const t = PLANS[i].t + (finDe(i) - PLANS[i].t) * u;
	return (<AbsoluteFill><Image t={t} texte={!sansTexte} />
		<div style={{position: "absolute", top: 30, left: 30, fontSize: 96, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 52}}> {t.toFixed(1)}s</span></div></AbsoluteFill>);
};
