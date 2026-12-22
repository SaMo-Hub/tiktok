// Banc des décors et objets de « Le Roi Démon » (a52, Anime Cube, 21/12/2026) : une image par vue, proche des futurs plans. Personnages
// de test (héros de jour `HEROS_JOUR_MC` au style Anime Cube et figurants du village) pour l'échelle et la lumière des visages ; la
// troupe de l'épisode est faite par une autre session. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-a52-decors.tsx TestRoiDemon out/t4/roi-demon/vues --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_roi_demon_decors.py → out/t4/roi-demon/decors.jpg ; `--props='{"nom":"…"}'` (une vue, `--frames=0`)
// ou `{"vue":{…}}` (surcharge d'un cadrage).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {figurant} from "./Troupe4";
import {pose} from "./Poses4";
import {HEROS_JOUR_MC} from "./HerosJour";
import {ECL_RD, LIEUX_RD, RD, placeClasse, placeFile, placePhoto} from "./LieuxRoiDemon";
import {Bento, Bulletin, BouleRiz, EpeeSacree, EpeeSacreeProps, JaugePouvoir} from "./ObjetsRoiDemon";
import {EpeeBois} from "../../../../bibliotheque/three/armes/EpeeBois";
import {Chien, RobeChien} from "../../../../bibliotheque/three/objets/Chien";

type NomLieu = keyof typeof LIEUX_RD;
type Lieu = {O: V3; Comp: React.FC<Record<string, unknown>>; ecl: Partial<Eclairage4Props>};
const REG = LIEUX_RD as unknown as Record<NomLieu, Lieu>;
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]; epee?: EpeeSacreeProps; bois?: boolean; taille?: number};
export type VueRD = {nom: string; lieu: NomLieu; de: V3; vers: V3; fov?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	monde?: (w: (p: V3) => V3, mains: THREE.Matrix4[]) => React.ReactNode; jauge?: number;
	/** cadrage calculé sur l'épée du premier acteur : point `u` le long de la lame (0 garde … 1 pointe), distance `d`, azimut `az` (° autour
	 *  de l'acteur, 0 = devant lui), élévation `el` (°) */ surEpee?: {d: number; az: number; el: number; u?: number}};

const FIG = (g: number) => figurant(g, {maison: "village"});
const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const H = HEROS_JOUR_MC;
const BRAS: Angles4 = {brasD: [6, 8], brasG: [6, 8]};
const ASSIS: Angles4 = {...pose("assis"), brasD: [40, 6, 60, 0, 0], brasG: [40, 6, 60, 0, 0], cou: [6, 0, 0]};
const GARDE: Angles4 = {...pose("repos"), brasD: [52, -12, 38, 0, 0], brasG: [44, 18, 40], cou: [4, 0, 0]};
/** Épée tenue dressée devant l'épaule (gros plans de lame). */
const DRESSE: Angles4 = {...pose("repos"), brasD: [34, 30, 80, -4, 0], brasG: [8, 8, 12], cou: [4, -12, 0]};
/** Bras tendu vers l'avant, épée qui pointe. */
const TEND: Angles4 = {...pose("repos"), brasD: [82, 4, 6, 0, 0], brasG: [8, 8, 12], cou: [2, 0, 0]};
const TOUCHE: Angles4 = {...pose("repos"), brasD: [70, -6, 30, 0, 0], brasG: [8, 8, 12], cou: [8, 0, 0]};
const C = RD.classe, Ru = RD.rue, Pv = RD.parvis, Ca = RD.cantine, Es = RD.escrime;
const eleves = (n: number, saufHaru = true): Acteur[] => {
	const out: Acteur[] = [];
	for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {if (saufHaru && i === 3 && j === 3) continue; if (out.length >= n) break; if ((i * 3 + j) % 3 === 1) continue; out.push(A(FIG(10 + i * 4 + j), placeClasse(i, j), 180, {a: ASSIS}));}
	return out;
};
const HARU = A(H, C.haru, 180, {a: ASSIS, expr: "neutre"});
const DIR_FEN = (() => {const d = new THREE.Vector3(C.montagne[0] - C.haru[0], 0, C.montagne[2] - C.haru[2]).normalize(); return d;})();

export const VUES_RD: VueRD[] = [
	// ======================================================== salle de classe
	{nom: "classe-fenetre", lieu: "rdClasse", de: [1.0, 5.6, 3.6], vers: [10.0, 4.6, 10.6], fov: 40, acteurs: [HARU, ...eleves(9)], sujet: [7.8, 3.9, 9.45], rayon: 3, jauge: 1},
	{nom: "classe-fenetre-gros", lieu: "rdClasse", de: [2.6, 5.3, 4.6], vers: [9.6, 4.6, 10.5], fov: 30, acteurs: [HARU, ...eleves(9)], sujet: [7.8, 3.9, 9.45], rayon: 2.6},
	{nom: "classe-porte", lieu: "rdClasse", de: [5.5, 6.6, -8.8], vers: [-4, 3.2, 10], fov: 50, acteurs: [HARU, ...eleves(12)], sujet: [0, 3.9, 3], rayon: 6},
	{nom: "classe-tableau", lieu: "rdClasse", de: [1.3, 6.3, 9.8], vers: [-0.5, 4.6, -11], fov: 46, acteurs: [HARU, ...eleves(12), A(FIG(3), C.prof, 160, {a: {...pose("repos"), brasG: [70, -10, 20, 0, 0]}})], sujet: [1.5, 5.0, -9], rayon: 4},
	{nom: "fenetre-montagne", lieu: "rdClasse", de: [10.0, 5.2, 9.2], vers: [C.haru[0] + DIR_FEN.x * 400, 80, C.haru[2] + DIR_FEN.z * 400], fov: 44},
	{nom: "montagne-debut", lieu: "rdClasse", de: [12.9, 5.2, 10.6], vers: [C.haru[0] + DIR_FEN.x * 600, 210, C.haru[2] + DIR_FEN.z * 600], fov: 26, props: {sommet: 0.04}},
	{nom: "montagne-glisse", lieu: "rdClasse", de: [12.9, 5.2, 10.6], vers: [C.haru[0] + DIR_FEN.x * 600, 210, C.haru[2] + DIR_FEN.z * 600], fov: 26, props: {sommet: 0.45}},
	{nom: "montagne-tombe", lieu: "rdClasse", de: [12.9, 5.2, 10.6], vers: [C.haru[0] + DIR_FEN.x * 600, 180, C.haru[2] + DIR_FEN.z * 600], fov: 30, props: {sommet: 0.85}},
	{nom: "insert-bulletin", lieu: "rdClasse", de: [7.7, 6.4, 9.2], vers: [7.62, 2.5, 7.95], fov: 24,
		monde: (w) => <Bulletin p={w([7.6, 2.52, 7.95])} r={[-Math.PI / 2 + 0.05, 0, 0.12]} s={1.6} pli={0.02} />},
	// ======================================================== rue de la ville (chiens)
	{nom: "rue-chiens", lieu: "rdRue", de: [0.6, 5.2, 30], vers: [0, 3.0, -6], fov: 44, props: {incline: 1}, acteurs: [A(H, [0, 0.0, 8], 0, {a: BRAS}), A(FIG(21), [-6.2, 0.2, -14], 160, {a: BRAS}), A(FIG(22), [6.8, 0.2, -30], 200, {a: BRAS}), A(FIG(23), [-4, 0, -40], 10, {a: BRAS})], sujet: [0, 4.6, 8], rayon: 3},
	{nom: "rue-chien-bas", lieu: "rdRue", de: [-2.2, 1.5, 11.2], vers: [-5.2, 1.0, 6.2], fov: 38, props: {incline: 0.5}, acteurs: [A(H, [-1.6, 0, 3.5], 0, {a: BRAS})], sujet: [-5.4, 1.2, 6], rayon: 2.4},
	{nom: "rue-large", lieu: "rdRue", de: [5, 9, 56], vers: [0, 14, -80], fov: 46, props: {incline: 0}, acteurs: [A(FIG(24), [-5.8, 0.2, 30], 180, {a: BRAS}), A(FIG(25), [3, 0, 20], 0, {a: BRAS}), A(FIG(26), [6.5, 0.2, 4], 180, {a: BRAS})], sujet: [0, 4.6, 20], rayon: 8},
	// ======================================================== cour d'escrime
	{nom: "escrime-duel", lieu: "rdEscrime", de: [0.8, 5.2, 13.5], vers: [0, 4.2, 0.5], fov: 42,
		acteurs: [A(H, Es.duel[0], 90, {a: GARDE, bois: true, expr: "neutre"}), A(FIG(31), Es.duel[1], -90, {a: GARDE, bois: true, expr: "determine"}), A(FIG(32), [-8, 0, -7], 30, {a: GARDE, bois: true}), A(FIG(33), [8, 0, -6], -40, {a: GARDE, bois: true})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "escrime-large", lieu: "rdEscrime", de: [15, 13, 14], vers: [-3, 3, -9], fov: 50, acteurs: [A(H, Es.duel[0], 90, {a: GARDE, bois: true}), A(FIG(31), Es.duel[1], -90, {a: GARDE, bois: true}), A(FIG(34), [-6, 0, 6], 45, {a: BRAS})], sujet: [0, 4.6, 1], rayon: 8},
	{nom: "escrime-ratelier", lieu: "rdEscrime", de: [-7.6, 4.6, -4.8], vers: [-12.4, 2.8, -14.6], fov: 44, acteurs: [A(FIG(35), [-15.2, 0, -11.4], 150, {a: BRAS})], sujet: [-12.4, 2.8, -14.4], rayon: 3},
	// ======================================================== cour de la cantine
	{nom: "cantine-banc", lieu: "rdCantine", de: [-3.0, 5.4, -8.6], vers: [-3.0, 4.0, 3.4], fov: 40, acteurs: [A(H, Ca.haru, 180, {a: ASSIS}), A(FIG(41), Ca.aiko, 180, {a: ASSIS, expr: "sourire"})], sujet: [-3.0, 3.9, 2.9], rayon: 3,
		monde: (w) => <><BouleRiz p={w([-2.0, 2.42, 1.5])} s={1.4} casse={0.6} r={[0, -0.3, 0]} /><Bento p={w([-5.6, 2.42, 0.6])} s={1.0} r={[0, -0.2, 0]} /></>},
	{nom: "cantine-large", lieu: "rdCantine", de: [13, 9.5, -10], vers: [-4, 3, 3], fov: 50, acteurs: [A(H, Ca.haru, 180, {a: ASSIS}), A(FIG(41), Ca.aiko, 180, {a: ASSIS}), A(FIG(42), [7 - 1.2, 0, -5 - 1.9], 0, {a: ASSIS}), A(FIG(43), [8.5, 0, 4.5 + 1.9], 180, {a: ASSIS})], sujet: [-3, 3.9, 2.9], rayon: 6},
	{nom: "cantine-toits", lieu: "rdCantine", de: [8, 5.2, 4], vers: [40, -10, 80], fov: 46},
	{nom: "insert-riz", lieu: "rdCantine", de: [-2.4, 4.6, -2.6], vers: [-3.2, 2.7, 1.3], fov: 28,
		monde: (w) => <><BouleRiz p={w([-2.4, 2.42, 1.4])} s={1.4} casse={0.6} r={[0, 0.15, 0]} /><BouleRiz p={w([-3.4, 2.42, 1.6])} s={1.4} r={[0, -0.3, 0]} /><Bento p={w([-4.6, 2.42, 1.0])} s={1.2} r={[0, -0.2, 0]} /></>},
	// ======================================================== photo de classe
	{nom: "photo-gradins", lieu: "rdPhoto", de: [0, 4.8, 13.6], vers: [0, 4.4, -4], fov: 50, props: {appareil: false},
		acteurs: [0, 1, 2].flatMap((rg) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => A(rg === 2 && i === 7 ? H : FIG(50 + rg * 9 + i), placePhoto(rg, i), 0, {a: BRAS}))), sujet: [0, 5.5, -3.6], rayon: 8},
	{nom: "photo-appareil", lieu: "rdPhoto", de: [3.5, 4.6, 3.0], vers: [-0.5, 4.0, 15], fov: 44, acteurs: [A(FIG(60), RD.photo.photographe, 180, {a: {...pose("repos"), brasD: [70, 0, 30, 0, 0]}})], sujet: [0, 4.6, 15.2], rayon: 3},
	// ======================================================== parvis de cérémonie
	{nom: "parvis-contreplongee", lieu: "rdParvis", de: [0, 1.0, 5.4], vers: [0, 6.0, 0], fov: 52, sujet: [0, 4.4, 0]},
	{nom: "parvis-file", lieu: "rdParvis", de: [16, 11, 30], vers: [0, 3, 2], fov: 46,
		acteurs: [A(FIG(70), Pv.tenzo, 20, {a: BRAS}), ...Array.from({length: 12}, (_, k) => A(k === 3 ? H : FIG(71 + k), placeFile(k), 180, {a: BRAS}))], sujet: [0, 4.6, 5], rayon: 8},
	{nom: "parvis-ecole", lieu: "rdParvis", de: [-6, 4.8, 44], vers: [0, 14, -30], fov: 48, acteurs: [A(FIG(84), [-3, 0, 20], 180, {a: BRAS}), A(FIG(85), [4, 0, 26], 160, {a: BRAS})], sujet: [0, 4.6, 20], rayon: 6},
	{nom: "parvis-allume", lieu: "rdParvis", de: [5.5, 5.0, -4.5], vers: [0.2, 4.2, 1.2], fov: 42, props: {allume: 1}, ecl: ECL_RD.parvisAllume(1),
		acteurs: [A(FIG(72), [0.3, 0, 2.3], 180, {a: TOUCHE, expr: "surpris"})], sujet: [0.3, 4.6, 2.3], rayon: 3},
	// ======================================================== place à la statue
	{nom: "statue", lieu: "rdStatue", de: [0, 3.2, 24], vers: [0, 15, 0], fov: 48, sujet: [0, 14, 0]},
	{nom: "statue-fleurs", lieu: "rdStatue", de: [4.5, 3.0, 13], vers: [0, 2.4, 4.4], fov: 40},
	// ======================================================== il y a 500 ans
	{nom: "passe-feu", lieu: "rdPasse", de: [0, 22, 74], vers: [0, 18, -110], fov: 50},
	{nom: "passe-place", lieu: "rdPasse", de: [5, 7, -64], vers: [0, 24, -118], fov: 50},
	// ======================================================== épée sacrée, gros plans, et chiens
	{nom: "epee-eteinte", lieu: "rdParvis", de: [0, 0, 0], vers: [0, 0, 0], fov: 34, surEpee: {d: 6.5, az: 25, el: 4, u: 0.35}, props: {epee: false},
		acteurs: [A(H, [0, 0, 14], 0, {a: DRESSE, expr: "determine", epee: {angle: 0, roule: 90, allume: 0}})], sujet: [0, 4.6, 14], rayon: 3},
	{nom: "epee-allumee", lieu: "rdParvis", de: [0, 0, 0], vers: [0, 0, 0], fov: 34, surEpee: {d: 6.5, az: 25, el: 4, u: 0.35}, props: {epee: false}, ecl: ECL_RD.parvisAllume(0.8, [RD.parvis.O[0] + 0.6, 6, RD.parvis.O[2] + 14.6]),
		acteurs: [A(FIG(41), [0, 0, 14], 0, {a: DRESSE, expr: "surpris", epee: {angle: 0, roule: 90, allume: 1, t: 1.3}})], sujet: [0, 4.6, 14], rayon: 3},
	{nom: "epee-pointe", lieu: "rdParvis", de: [9, 5.2, 18.5], vers: [0, 4.4, 14.5], fov: 38, props: {epee: false}, ecl: ECL_RD.parvisAllume(0.6, [RD.parvis.O[0] + 1.8, 5, RD.parvis.O[2] + 15]),
		acteurs: [A(FIG(41), [-1.8, 0, 14], 90, {a: TEND, expr: "surpris", epee: {angle: 70, allume: 1, pointe: 1, cible: [RD.parvis.O[0] + 6, 4.6, RD.parvis.O[2] + 14.6], t: 1.3}}), A(H, [6, 0, 14.6], -90, {a: BRAS, expr: "choque"})], sujet: [1.8, 4.6, 14.3], rayon: 4},
	{nom: "epee-socle", lieu: "rdParvis", de: [2.4, 3.4, 5.2], vers: [0, 3.0, 0], fov: 36},
	{nom: "chiens-debout", lieu: "rdRue", de: [0, 3.2, 12], vers: [0, 1.1, 0], fov: 36, props: {chiens: false},
		monde: (w) => <>{(["roux", "noir", "blanc"] as RobeChien[]).map((r, i) => <Chien key={r} p={w([(i - 1) * 1.35, 0, 0])} ry={0.45 - i * 0.45} robe={r} t={1.3} graine={i} />)}</>},
	{nom: "chiens-inclines", lieu: "rdRue", de: [0, 3.2, 12], vers: [0, 0.9, 0], fov: 36, props: {chiens: false},
		monde: (w) => <>{(["roux", "noir", "blanc"] as RobeChien[]).map((r, i) => <Chien key={r} p={w([(i - 1) * 1.35, 0, 0])} ry={0.45 - i * 0.45} robe={r} incline={[0.5, 1, 1][i]} t={1.3} graine={i} />)}</>},
];

const Scene: React.FC<{v: VueRD}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = REG[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Lieu = L.Comp;
	const P: Perso4Props[] = (v.acteurs ?? []).map((a, i) => ({nom: "A" + i, ouverts: true, pos: w(a.pos), lacet: a.lacet, t, ampl: 0, ...a.tenue, taille: a.taille ?? a.tenue.taille, expr: a.expr ?? "neutre", a: a.a}));
	const mains = P.map((p) => repereMain4(p, -1));
	let vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const a0 = v.acteurs?.[0];
	if (v.surEpee && a0?.epee && mains[0]) {
		const e = a0.epee, s = e.s ?? 2, base = new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(e.tourne ?? 0)).multiply(new THREE.Matrix4().makeRotationX(THREE.MathUtils.degToRad(90 + (e.angle ?? 25)))).multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(e.roule ?? 0)));
		const c = new THREE.Vector3(0, 0.55 + 1.5 * s * (v.surEpee.u ?? 0.4), 0).applyMatrix4(mains[0].clone().multiply(base));
		const q = v.surEpee, az = THREE.MathUtils.degToRad(a0.lacet + q.az), el = THREE.MathUtils.degToRad(q.el);
		vue = {de: c.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(q.d)), vers: c, fov: v.fov ?? 36};
	}
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const net = v.surEpee ? vue.vers : s;
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 {...(v.ecl ?? L.ecl) as Eclairage4Props} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} net={net} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} {...P[i]} objetD={a.epee ? <EpeeSacree {...a.epee} /> : a.bois ? <EpeeBois angle={18} /> : undefined} />)}
			{pret && v.monde?.(w, mains)}
		</>
	);
};
export const N_TEST_RD = VUES_RD.length;
export const TestRoiDemon: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueRD>; nom?: string};
	const base = ip.nom ? VUES_RD.find((v) => v.nom === ip.nom)! : VUES_RD[Math.min(f, VUES_RD.length - 1)];
	const v = {...base, ...(ip.vue ?? {})};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={v} />
			</ThreeCanvas>
			{v.jauge !== undefined && <JaugePouvoir valeur={v.jauge} echelle={1.35} />}
		</AbsoluteFill>
	);
};
