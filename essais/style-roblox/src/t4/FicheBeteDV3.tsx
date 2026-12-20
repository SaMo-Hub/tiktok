// Fiche de contrôle de la Bête des cendres et des décors de a30 (20/12/2026) : une image par vue.
// Rendu : ../../node_modules/.bin/remotion render src/index-bete-dv3.tsx FicheBeteDV3 out/t4/dv3/fiche --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_bete_dv3.py → out/t4/dv3/fiche-bete.jpg ; `--props='{"nom":"…"}'` (une vue) ou `{"vue":{…}}`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {VILLAGE_FEU, VillageEnFeu} from "./FXDeuxiemeVie";
import {CielRouge} from "./LieuxDV2";
import {KAEL, LINA} from "./TroupeDeuxiemeVie";
import {BeteCendres, BeteProps, reperesBete} from "./BeteDV3";
import * as L3 from "./LieuxDV3";
import {Beffroi, CharretteRenversee, ChocMur, DecombresMatin, DV3, ECL_DV3, Grenouille, PUITS, Puits, assiseSeau, mainManivelle} from "./LieuxDV3";
import {pose} from "./Poses4";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; objetD?: React.ReactNode; objetG?: React.ReactNode; extraTete?: React.ReactNode; incline?: [number, number]};
type Lieu = "feu" | "vide" | "puits";
type PuitsP = {seau?: number; manivelle?: number; ondes?: number; rouge?: number; seauVisible?: boolean};
export type VueBete = {nom: string; lieu: Lieu; de: V3; vers: V3; fov?: number; t?: number; ecl?: Partial<Eclairage4Props>; bete?: Omit<BeteProps, "t"> | null; acteurs?: Acteur[]; sujet?: V3; rayon?: number; flou?: number; k?: number; ciel?: number; extra?: (t: number) => React.ReactNode; puits?: PuitsP; cielDir?: number};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, a, expr, ...extra});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const T0 = 1.3;
const vers = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];

// poses de référence
const C = DV3.bete.combat, CH = DV3.bete.chute;
const B_RUE: Omit<BeteProps, "t"> = {p: C.p, lacet: C.lacet, tete: [0, -8], gueule: 0.15, fumee: 0.6, cendres: 0.6};
const B_RUGIT: Omit<BeteProps, "t"> = {p: C.p, lacet: 50, tete: [25, 62], gueule: 1, fumee: 0.3, cendres: 0.8};
const B_MORTE: Omit<BeteProps, "t"> = {p: CH.p, lacet: CH.lacet, effondre: 1, epee: true, cascadeExtinction: 1, oeil: [0, 0.3], oeilEteint: 1, braises: 1, lumiere: 0};
const B_OEIL: Omit<BeteProps, "t"> = {p: CH.p, lacet: CH.lacet, effondre: 1, epee: true, cascadeExtinction: 0.55, oeil: [0, 0.9], pupille: 0.15, regard: [0.6, 0], fumee: 0.4};
const rR = reperesBete({...B_RUE, t: T0}), rG = reperesBete({...B_RUGIT, t: T0}), rM = reperesBete({...B_MORTE, t: T0}), rO = reperesBete({...B_OEIL, t: T0});

/** inclinaison avant (degrés, `incline[0]` de Perso4) pour qu'un personnage debout sur le crâne ait l'axe `hautTete`. */
const inclinaison = (r: ReturnType<typeof reperesBete>) => {const f = r.avantTete, l = Math.hypot(f[0], f[2]) || 1, h = r.hautTete; return Math.atan2((h[0] * f[0] + h[2] * f[2]) / l, h[1]) * 180 / Math.PI;};
const perp = (n: V3): V3 => {const l = Math.hypot(n[0], n[2]) || 1; return [-n[2] / l, 0, n[0] / l];};
export const VUES_BETE: VueBete[] = [
	// 1. Bête entière dans la rue, 3/4 contre-plongée, Kael pour l'échelle (sur la place, de dos)
	{nom: "rue-34", lieu: "feu", de: [1, 3, 44], vers: [0, 16, 4], fov: 62, bete: {...B_RUE, lacet: 18}, ciel: 1,
		acteurs: [A(KAEL, [-2.4, 0, 35], 140, BRAS, "determine")], sujet: [-2.4, 4.6, 35], rayon: 3},
	// 2. profil (lieu neutre, sol + ciel rouge)
	{nom: "profil", lieu: "vide", de: [118, 15, -3], vers: [0, 15, -3], fov: 46, bete: {p: [0, 0, 0], lacet: 0, tete: [0, 0], gueule: 0.3, fumee: 0.5}, ciel: 1, cielDir: 270,
		acteurs: [A(KAEL, [7, 0, 14], 90, BRAS, "neutre")]},
	// 3. gorge et écaille pâle (contre-plongée, de face)
	{nom: "gorge", lieu: "feu", de: vers(rR.gorge, [0.25, -0.55, 0.8], 15), vers: rR.gorge, fov: 40, bete: {...B_RUE, visee: 0.5}, ciel: 1},
	// 4. très gros plan de l'œil (tête couchée)
	{nom: "oeil", lieu: "feu", de: vers(rO.oeilD, rO.nOeilD, 7.5), vers: rO.oeilD, fov: 32, bete: B_OEIL, ciel: 1, ecl: {...ECL_DV3.rue, force: 0.9}},
	// 5. effondrée sur la place, épée plantée, braises éteintes
	{nom: "effondree", lieu: "feu", de: [-18, 5, 45], vers: [-1.5, 3, 26.5], fov: 48, bete: {...B_MORTE, lueurEcaille: 0.4}, ciel: 1,
		acteurs: [A(KAEL, [-8.5, 0, 36.5], -48, BRAS, "triste"), A(LINA, [-9.6, 0, 37.3], -42, BRAS, "peur")], sujet: [-9, 4, 37], rayon: 4},
	// 6. rugit vers le ciel, Kael sur la tête tenant une corne
	{nom: "rugit-kael", lieu: "feu", de: [rG.teteHaut[0] - 10, rG.teteHaut[1] - 7, rG.teteHaut[2] + 36], vers: [rG.teteHaut[0] + 2, rG.teteHaut[1] - 1, rG.teteHaut[2]], fov: 40, bete: B_RUGIT, ciel: 1,
		acteurs: [A(KAEL, rG.teteHaut, rG.lacetTete, {brasG: [160, 14, 15], brasD: [70, 50, 20]}, "determine", {incline: [inclinaison(rG), 0]})], sujet: rG.teteHaut, rayon: 3},
	// 7. plan à deux de profil : tête couchée (œil ouvert) et Kael (20a)
	{nom: "deux-profil", lieu: "feu", de: [-34, 6.5, 38.5], vers: [-1.5, 4.5, 38.5], fov: 34, bete: B_OEIL, ciel: 1, cielDir: 90,
		acteurs: [A(KAEL, [-2.5, 0, 42.6], 200, BRAS, "choque")], sujet: [-2.5, 4.6, 42.6], rayon: 3},
	// 8. Kael accroché à la patte avant levée (14b)
	...(() => {const b: Omit<BeteProps, "t"> = {...B_RUE, patte: {lequel: "avG", leve: 1}, tete: [-40, 22], lumiere: 0}, r = reperesBete({...b, t: T0}), q = r.patteAvant, dh = r.patteDehors;
		return [{nom: "patte", lieu: "feu" as Lieu, de: [-1.5, 3, q[2] + 15] as V3, vers: [q[0] - 1, q[1] - 2.5, q[2]] as V3, fov: 48, bete: b, ciel: 1,
			acteurs: [A(KAEL, [q[0] + dh[0] * 0.8, q[1] - 6.3, q[2] + dh[2] * 0.8], 160, {brasD: [175, -5, 10], brasG: [170, 5, 10], jambeD: [-25, 0, 30], jambeG: [20, 0, 10]}, "douleur")], sujet: [q[0], q[1] - 2, q[2]], rayon: 3}];})(),
];

const PP = DV3.puits.p, pw = (q: V3): V3 => [q[0] + PP[0], q[1] + PP[1], q[2] + PP[2]];
const ASSIS = pose("assis");
const seauHaut = PUITS.haut + 0.2, seauBas = -PUITS.profond + 0.25;
const linaSeau = (seau: number): V3 => {const a = assiseSeau(seau); return [a[0], a[1] - 1.5 * 0.8, a[2]];};
export const VUES_DECORS: VueBete[] = [
	// puits sur la place (village) : Kael à la manivelle, Lina assise dans le seau posé sur la margelle
	{nom: "puits-ext", lieu: "feu", de: [-18.5, 5.2, 44], vers: [-10.5, 3.4, 31.5], fov: 42, ciel: 1, bete: null,
		extra: (t) => <Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} />,
		acteurs: [A(KAEL, pw([mainManivelle(0.6)[0] + 0.7, 0, 1.2]), -110, {brasD: [80, -10, 30], brasG: [20, 10]}, "determine"),
			A(LINA, pw(linaSeau(seauHaut)), -40, ASSIS, "peur")], sujet: pw([0, 3.5, 0]), rayon: 4},
	// vu du fond du puits : Kael penché au rebord, rond de ciel rouge
	{nom: "puits-bas", lieu: "puits", de: [0.35, -8.7, 0.25], vers: [0, 3.5, 1.2], fov: 58, puits: {seauVisible: false, rouge: 1},
		acteurs: [A(KAEL, [0, 0, PUITS.R + 0.25], 180, {taille: [62, 0, 0], brasD: [70, 20, 20], brasG: [70, 20, 20], cou: [-10, 0, 0]}, "determine")], sujet: [0, 3.2, 1.6], rayon: 2.6},
	// vu d'en haut : Lina assise dans le seau au fond, reflet du ciel dans l'eau
	{nom: "puits-haut", lieu: "puits", de: [0.95, -1.6, 0.95], vers: [0.25, -7.4, 0.25], fov: 32, puits: {seau: seauBas, ondes: 0.3, rouge: 1, seauRy: Math.PI / 4},
		acteurs: [A(LINA, vers(linaSeau(seauBas), [0.3, 0, 0.3], 1), 45, {...ASSIS, cou: [-45, 0, 0]}, "peur")], sujet: [0, seauBas + 2.2, 0], rayon: 2.4},
	// beffroi, cloche en volée, contre-jour rouge
	{nom: "beffroi", lieu: "feu", de: [21, 12, 56], vers: [17, 23.5, 37], fov: 46, ciel: 1, bete: null, extra: (t) => <Beffroi t={t} balance={0.45 * Math.sin(t * 2.4)} />},
	// grenouille sur la tête de Lina
	{nom: "grenouille", lieu: "feu", de: [-6.6, 4.3, 41.5], vers: [-7.6, 3.75, 33.6], fov: 30, ciel: 1, bete: null, flou: 5,
		acteurs: [A(LINA, [-7.6, 0, 33.6], 8, BRAS, "colere", {extraTete: <Grenouille p={[0, 0.78, 0.05]} s={1.1} t={T0} regard={[0.4, 0]} />})], sujet: [-7.6, 3.75, 33.6], rayon: 2.4},
	// charrette renversée dans la rue, la Bête derrière
	{nom: "charrette", lieu: "feu", de: [-2.2, 3.6, 26], vers: [3.0, 1.4, 18.5], fov: 44, ciel: 1, bete: B_RUE, extra: () => <CharretteRenversee />},
	// Kael s'écrase contre le mur (plâtre fissuré, poussière)
	{nom: "mur-choc", lieu: "feu", de: [3.4, 3.4, -14.5], vers: [-5.5, 2.8, -22], fov: 46, ciel: 1, bete: B_RUE, extra: () => <ChocMur age={0.35} />,
		acteurs: [A(KAEL, [-4.85, 0.4, -22], 90, {brasD: [70, 75, 10], brasG: [70, 75, 10], cou: [-18, 0, 0]}, "douleur", {incline: [-9, 0]})], sujet: [-4.7, 4.6, -22], rayon: 3},
	// 5a : la Bête entre au bout de la rue, Kael minuscule au premier plan
	{nom: "entree", lieu: "feu", de: [2.2, 2.2, 32], vers: [0, 17, -50], fov: 56, ciel: 1, bete: {p: [0, 0, -46], lacet: 0, tete: [0, 5], gueule: 0.25, marche: 0.25, cendres: 0.6, fumee: 0.5},
		acteurs: [A(KAEL, [-0.8, 0, 19], 180, BRAS, "determine")], sujet: [-0.8, 4.6, 19], rayon: 3},
	// PREMIÈRE VIE : village brûlé au petit matin
	{nom: "cendres-matin", lieu: "feu", de: [1.5, 3.2, 22], vers: [-1, 7.5, -8], fov: 52, k: 0.1, ecl: ECL_DV3.cendresMatin, bete: null, extra: (t) => <DecombresMatin t={t} />},
	// fin : la lumière refroidit sur un visage (Aurel non chargé ici : Kael pour l'éclairage)
	{nom: "froid", lieu: "feu", de: [-2.5, 4.8, 40.5], vers: [-1, 4.7, 31], fov: 32, flou: 6, ciel: 0.6, ecl: ECL_DV3.aurelFroid(1), bete: null,
		acteurs: [A(KAEL, [-1, 0, 31], 10, BRAS, "choque")], sujet: [-1, 4.7, 31], rayon: 2.6},
];


// ---------------------------------------------------------------- lieu neutre : sol de pavés sombres + ciel rouge
const SolVide: React.FC = () => (<group>
	<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#2a2624" roughness={1} /></mesh>
</group>);

const Scene: React.FC<{v: VueBete}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? T0;
	const O: V3 = v.lieu === "puits" ? L3.DV3_PUITS_O : VILLAGE_FEU.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const ecl = v.ecl ?? (v.lieu === "puits" ? ECL_DV3.puits : ECL_DV3.rue);
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="nuit" {...ecl} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}>
				{v.lieu === "feu" && <VillageEnFeu t={t} k={v.k ?? 1} />}
				{v.lieu === "vide" && <SolVide />}
				{v.lieu === "puits" && <L3.PuitsDedans t={t} {...v.puits} />}
				{v.ciel ? <CielRouge k={v.ciel} t={t} dir={v.cielDir} /> : null}
				{v.bete && <BeteCendres {...v.bete} t={t} />}
				{v.extra?.(t)}
			</group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0.15} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} objetD={a.objetD} objetG={a.objetG} extraTete={a.extraTete} incline={a.incline} />)}
		</>
	);
};
export const N_FICHE_BETE = VUES_BETE.length + VUES_DECORS.length;
export const FicheBeteDV3: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueBete>; nom?: string};
	const toutes = [...VUES_BETE, ...VUES_DECORS] as VueBete[];
	const base = ip.nom ? toutes.find((v) => v.nom === ip.nom)! : toutes[Math.min(f, toutes.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
