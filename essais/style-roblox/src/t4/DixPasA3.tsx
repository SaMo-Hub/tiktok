// « Dix pas » (a55), lot A, séquence 3 « Le message » (35,17 → 55,18) : plans 10A → 15C.
import React from "react";
import {DPV, ECL_DPV, VilleDP, murLocal} from "./LieuxDixPasVille";
import {GARDE_DP, NINO, PRISE_BALLON_DP, centreBallonDP, fouleVille} from "./TroupeDixPas";
import * as THREE from "three";
import {BallonDP, NueeDP, R_BALLON} from "./ObjetsDixPas";
import {memoG, memoM} from "./ObjetsDixPasVille";
import {Fig, PjA, melEcl} from "./DixPasACommun";
import {grandeBouche} from "./DixPasB0";
import {PrairieA} from "./DixPasAPrairie";
import {Nuee} from "../../../../bibliotheque/three/objets/Nuee";
import {Acteur, Angles4, Pj, PlanDP, V3, allure, chemin, cl, k01, lis, mix, propsDe, rebondSq, res, vise, S, Pas, mel, mel3, pose, poser, rad, en} from "./DixPasBase";

// ---------------------------------------------------------------- la cour (repère local du pan de mur : +z vers la ville, x le long du mur)
export const CM = (x: number, y: number, z: number): V3 => murLocal(DPV.cour.a, x, y, z);
export const ryCour = DPV.cour.a + Math.PI;
// le garde arrive du fond (côté puits) en diagonale vers la caméra, fonce sur l'étal, l'évite au dernier moment (36,1)
const PTS: [number, number, number][] = [[35.17, 1.9, 0.9], [35.72, 1.4, 1.1], [36.1, 0.6, 1.5], [36.45, 0.6, 2.0], [36.95, 0.5, 2.4]];
const CHEMIN10: Pas[] = PTS.map(([t, x, z]) => {const q = CM(x, 0, z); return [t, q[0], q[2]];});
// bouche du garde : quatre dessins (grand « o » rond du cri, « a », petit rond sans langue, lèvres fermées), chacun à sa taille
const G_OH = grandeBouche(GARDE_DP, 5.2, -40), G_AH = grandeBouche(GARDE_DP, 3.0, -24);
const G_PO = grandeBouche(GARDE_DP, 4.4, -26, {cri: {bouche: "petitO"}}), G_FE = grandeBouche(GARDE_DP, 1.9, -10, {cri: {bouche: "serre"}});
/** ligne 10 (bouche.json, via bouche60) : « Au feu ! » 35,25-35,55, pause, « Personne » à 35,72 (lèvres closes sur le P), « ne regarde » jusqu'à 36,58 */
const boucheGarde = (t: number): {tn: typeof GARDE_DP; parle: number} => {
	const oh = {tn: G_OH, parle: 1}, ah = {tn: G_AH, parle: 0.55}, po = {tn: G_PO, parle: 0}, fe = {tn: G_FE, parle: 0};
	if (t < 35.2 || t >= 36.62) return fe;
	if (t < 35.56) return t >= 35.32 && t < 35.36 ? po : oh;
	if (t < 35.78) return fe;
	// creux entre les syllabes (per-sonne, ne, re-gar-de)
	if ((t >= 35.93 && t < 36.0) || (t >= 36.16 && t < 36.22) || (t >= 36.33 && t < 36.38)) return fe;
	const v = en("garde", t);
	if ((t >= 36.0 && t < 36.07) || (t >= 36.45 && t < 36.52)) return po;
	return v > 0.6 ? ah : v > 0.3 ? po : fe;
};
const FIG10 = [fouleVille(21), fouleVille(14), fouleVille(30)];
/** les gens de la cour, au second plan contre le mur */
const PLACE10: [number, number][] = [[2.7, 0.15], [4.1, 0.15]];

/** le ballon rouge usé dans les bras d'un personnage (mêmes props) */
export const BallonTenu: React.FC<{c: Acteur; avance?: number; rot?: number; dy?: number}> = ({c, avance = 0.18, rot = 0, dy = 0}) => {
	const q = centreBallonDP(propsDe(c), avance);
	return <BallonDP p={[q.x, q.y + dy, q.z]} etat="use" rot={[0, (c.lacet * Math.PI) / 180 + rot, 0]} s={c.tn.taille! * 0.82} />;
};

const Jeu10A: React.FC<{t: number}> = ({t}) => {
	const g = chemin(t, CHEMIN10), f = 1 - k01(t, 36.6, 36.95), al = allure(t, true, f);
	const peur = res(t, 36.05, 3.2, 0.35) * (1 - lis(k01(t, 36.35, 36.7)));
	// visière : avant-bras droit à plat sur le front (épaules remontées et rapprochées), la bouche dégagée ; bras gauche écarté
	const a: Angles4 = {...al.a, brasD: [50, 135, 110, 45, 0], brasG: [(al.a.brasG?.[0] ?? 0) * 0.5 - 12, 20, 20, 0, 0], epaules: [0.2, 0.9, 0.2], cou: [mel(-22, -10, k01(t, 36.1, 36.5)), 0, 0]};
	const aPeur = mix(a, {...a, brasG: [-10, 30, 24, 0, -10], taille: [-9, 0, -6], racine: [al.a.racine?.[0] ?? 0, -9, 9], jambeD: [-50, 40, 0, 12]}, peur);
	const cri = mix(aPeur, {...aPeur, brasG: [0, 24, 16, 0, -6], taille: [-5, 0, 5], cou: [-8, 6, 0]}, res(t, 36.55, 2.8, 0.4));
	// il regarde droit devant lui en courant, puis se plante face à la cour
	const versCam = vise([g.p[0], 0, g.p[2]], CM(-3.4, 0, 8.5));
	let d = versCam - g.lacet; d = ((d + 540) % 360) - 180;
	const bouche = boucheGarde(t);
	const garde: Acteur = {nom: "garde", tn: bouche.tn, parle: bouche.parle, t, p: [g.p[0], al.y, g.p[2]], lacet: g.lacet + d * (0.8 + 0.2 * lis(k01(t, 36.3, 36.8))) - 14 * peur, qui: "garde", expr: "cri", a: cri,
		sq: al.sq + rebondSq(t, 36.08, -0.14, 3.5, 6), parties: ["cou", "taille", "jambeD", "jambeG", "racine"] as never, humeur: "tendu"};
	// Nino en amorce sur le bord, le ballon contre lui : il sursaute quand le garde frôle l'étal
	const pN = CM(0.1, 0, 5.6), rn = res(t, 35.55, 2.2, 0.4);
	const nino: Acteur = {nom: "nino", tn: NINO, t, p: pN, lacet: vise(pN, CM(1.6, 0, 1.6)) + 34, a: mix(PRISE_BALLON_DP, {...PRISE_BALLON_DP, cou: [-4, -14, 0], taille: [-4, 0, -6]}, rn),
		sq: 1 + rebondSq(t, 36.12, 0.09, 3.2, 6), expr: "surpris", parties: ["cou", "taille", "epaules", "jambeD", "jambeG"] as never};
	const mur = CM(0, 0, -20);
	return (<>
		<PjA {...garde} />
		{/* les gens de la cour se retournent face au mur, l'un après l'autre */}
		{PLACE10.map(([x, z], i) => {
			const p = CM(x, 0, z), t0 = 35.5 + i * 0.22, k = res(t, t0, 2.4, 0.42);
			const avant = vise(p, CM(0, 0, 8)), apres = vise(p, [p[0] + mur[0] - CM(0, 0, 0)[0], 0, p[2] + mur[2] - CM(0, 0, 0)[2]]);
			let d = apres - avant; d = ((d + 540) % 360) - 180;
			return <PjA key={i} nom={"cour" + i} tn={FIG10[i]} t={t} p={[p[0], 0.25 * Math.max(0, S(cl((t - t0) / 0.3) * Math.PI)), p[2]]} lacet={avant + d * k}
				a={mix({brasD: [6, 8], brasG: [6, 8]}, {brasD: [58, -26, 138, 10], brasG: [58, -26, 138, 10], cou: [14, 0, 0], taille: [8, 0, 0]}, res(t, t0 + 0.2, 2.6, 0.45))} expr={"surpris"} sq={1 + rebondSq(t, t0 + 0.28, -0.08, 3, 6)} />;
		})}
	</>);
};

// ---------------------------------------------------------------- 11A / 12A : le ballon dans les bras, l'étoile puis les trois mots
const LZ = vise(CM(0, 0, 0), CM(0, 0, 1));
const PN11 = CM(-0.3, 0, 2.4);
/** les gens de la cour tournés vers le mur, au fond */
const DOS11: [number, number, number][] = [[-2.6, 0.4, 21], [0.2, 0.2, 14], [2.4, 0.5, 30]];
const FondDos: React.FC<{t: number}> = ({t}) => (<>
	{DOS11.map(([x, z, g], i) => <Fig key={i} g={g} t={t} p={CM(x, 0, z)} lacet={LZ + 180 + (i - 1) * 5} a={{brasD: [52, -24, 130, 10], brasG: [52, -24, 130, 10], cou: [16, 3 * S(t * 1.7 + i), 0], taille: [9 + 2 * S(t * 2 + i), 0, 0]}} expr="peur" />)}
</>);
const nino11 = (t: number): Acteur => ({nom: "nino", tn: NINO, t, p: PN11, lacet: LZ, a: {...PRISE_BALLON_DP, cou: [mel(14, -2, res(t, 38.45, 2, 0.5)), 0, 4 * S(t * 1.8)], taille: [2 * S(t * 2.1), 0, 0]},
	expr: t < 38.45 ? "triste" : t < 39.7 ? "surpris" : "emu", sq: 1 + rebondSq(t, 38.5, 0.05, 2.4, 4)});
const Jeu11A: React.FC<{t: number}> = ({t}) => {const n = nino11(t); return (<><FondDos t={t} /><PjA {...n} /><BallonTenu c={n} dy={-0.22} avance={0.3} /></>);};
const Jeu12A: React.FC<{t: number}> = ({t}) => {
	const vu = res(t, 41.55, 1.8, 0.5), emu = res(t, 42.4, 2, 0.45);
	const n: Acteur = {nom: "nino", tn: NINO, t, p: PN11, lacet: LZ, a: {...PRISE_BALLON_DP, cou: [mel(0, 6, vu) - 8 * emu, 0, 3 * S(t * 1.6)], taille: [mel(0, 4, vu), 2 * S(t * 2), 0]},
		expr: t < 41.7 ? "neutre" : t < 42.45 ? "surpris" : "emu", sq: 1 + rebondSq(t, 41.75, 0.05, 2.4, 4)};
	const q = centreBallonDP(propsDe(n), 0.18);
	return (<><FondDos t={t} /><PjA {...n} />
		<BallonDP p={[q.x, q.y - 0.14 * vu, q.z]} etat="use" s={n.tn.taille! * 0.82} rot={[-0.55 * vu, rad(LZ) - 0.5 * vu * (1 - res(t, 42.3, 1.6, 0.6) * 0.4), 0]} />
	</>);
};
// ---------------------------------------------------------------- 13A : le ballon sur le muret (les trois mots)
const M13 = CM(2.9, 2.2 + R_BALLON, 7.4);
const Jeu13A: React.FC<{t: number}> = ({t}) => <BallonDP p={M13} etat="use" rot={[0.06 * S(t * 2), rad(LZ) + 0.05 * S(t * 1.4), 0]} />;
// ---------------------------------------------------------------- 13B : la porte, au loin
const Jeu13B: React.FC<{t: number}> = ({t}) => {
	const leve = res(t, 46.5, 1.6, 0.45), n: Acteur = {nom: "nino", tn: NINO, t, p: [0, 0, 30], lacet: 0, a: {...PRISE_BALLON_DP, cou: [mel(2, -11, leve), 0, 0], taille: [mel(3, -2, leve), 0, 1.5 * S(t * 2)]}, expr: "determine", sq: 1 + rebondSq(t, 46.55, 0.05, 2, 4)};
	return (<><PjA {...n} /><BallonTenu c={n} /></>);
};
// ---------------------------------------------------------------- 14A : dix traits de craie, pas de onzième
const PN14 = CM(0, 0, 6.3);
const trait = (i: number): V3 => CM(-1.6 + i * 0.3 + (i > 4 ? 0.22 : 0), 0.05, 4.7);
const debutTrait = (i: number) => 47.75 + i * 0.15;
const Jeu14A: React.FC<{t: number}> = ({t}) => {
	const geo = memoG("dpa-trait", () => new THREE.BoxGeometry(0.09, 0.02, 1.0).translate(0, 0, 0.5));
	const craie = memoM("dpa-craie", () => new THREE.MeshStandardMaterial({color: "#fffdf2", emissive: "#8a8a80", roughness: 1}));
	const n = cl(Math.floor((t - 47.75) / 0.15), 0, 9), fini = res(t, 49.3, 2, 0.45), perplexe = res(t, 49.75, 2, 0.45);
	const geste = S(cl(((t - 47.75) % 0.15) / 0.15) * Math.PI) * (t < debutTrait(10) ? 1 : 0);
	const a = pose("aGenoux", t, {sol: false});
	const bras: Angles4 = {...a, taille: [mel(6, -4, perplexe), 0, mel(10 - n * 2.2, -4, fini)], cou: [mel(-36, -42, perplexe), 0, 12 * perplexe], brasD: mel3([58 - 8 * geste, mel(-18, 24, n / 9), 14], [46, 30, 96], perplexe), brasG: [26, 16, 30]};
	const nino: Acteur = {nom: "nino", tn: NINO, t, p: PN14, lacet: LZ + 180, a: poser(bras), expr: t < 49.7 ? "determine" : "surpris", sq: 1 + rebondSq(t, 49.8, 0.06, 2.4, 4),
		objetD: <mesh geometry={memoG("dpa-craie-b", () => new THREE.BoxGeometry(0.13, 0.13, 0.6))} material={craie} />};
	return (<>
		<PjA {...nino} />
		{Array.from({length: 10}, (_, i) => {
			const k = k01(t, debutTrait(i), debutTrait(i) + 0.12);
			return k > 0 ? <mesh key={i} geometry={geo} material={craie} position={trait(i)} rotation={[0, rad(LZ) + 0.04 * S(i * 3), 0]} scale={[1, 1, k]} /> : null;
		})}
	</>);
};
// ---------------------------------------------------------------- 15 : les oiseaux, depuis le haut du mur
const MX = 0.95, YM = 15.6;
/** nuée vue de la ville : vol ouest → est puis, au retour, tournée vers la ville */
const Jeu15A: React.FC<{t: number}> = ({t}) => (<>
	<Nuee t={t} de={[-1, 17.5, 71]} vers={[19, 18.5, 71]} duree={2.4} t0={50.3} n={34} s={1.5} etale={3.6} c="#24202a" />
	<NinoMur t={t} />
</>);
/** de face, depuis le dehors : il regarde les oiseaux s'éloigner */
const Jeu15Aa: React.FC<{t: number}> = ({t}) => <NinoMur t={t} />;
const Jeu15B: React.FC<{t: number}> = ({t}) => (<><NueeDP t={t} efface={52.75} /><NinoMur t={t} /></>);
const Jeu15C: React.FC<{t: number}> = ({t}) => (<>
	<group position={[0, 0, 71]} rotation={[0, Math.PI / 2, 0]}><group position={[0, 0, -71]}><NueeDP t={t} efface={53.0} revient={53.85} /></group></group>
	<NinoMur t={t} />
</>);
const NinoMur: React.FC<{t: number}> = ({t}) => {
	const volte = res(t, 54.25, 1.9, 0.5);
	const saut = res(t, 54.15, 2.4, 0.38), bond = Math.max(0, S(cl((t - 54.15) / 0.45) * Math.PI));
	const assis = pose("assis", t, {sol: false});
	const debout: Angles4 = {brasD: [18, 16, 24], brasG: [130, 30, 20], cou: [-6, 0, 0], taille: [-6, 0, 0]};
	const a = mix({...assis, cou: [2, 10 * S(t * 2.4), 0], taille: [2 * S(t * 2), 0, 3 * S(t * 1.7)]}, debout, saut);
	return <><PrairieA t={t} /><PjA nom="nino" tn={NINO} t={t} p={[MX, mel(YM - 0.45, YM, saut) + 1.2 * bond, 48.65]} lacet={mel(0, -138, volte)} a={a} expr={t < 54.05 ? "neutre" : "surpris"} sq={1 + rebondSq(t, 54.6, -0.14, 3, 5)} /></>;
};
const CR: any = ECL_DPV.crepuscule;
const CREP = {...CR, soleil: {...CR.soleil, c: "#d8d0ff"}, contre: {...CR.contre, c: "#b0a8ff"}, face: {...CR.face, c: "#ffffff", i: 3.0}};
const soir = (t: number) => melEcl(ECL_DPV.jourSol(160, 40), CREP, Math.round(k01(t, 53.4, 54.2) * 8) / 8);
const C15 = [{de: [-1.8, 22.0, 39.0] as V3, vers: [1.8, 11.0, 68] as V3}];

/** visage du garde éclairé de face sous la visière */
const J10: any = ECL_DPV.jourSol(108);
const E10 = {...J10, face: {...J10.face, i: J10.face.i * 1.45}};
export const PLANS_A3: PlanDP[] = [
	{
		id: "10A", debut: 35.17, fin: 37.28, flouFond: 0, ecl: E10, sujet: () => CM(-0.3, 3.0, 3.0), rayon: 4,
		cles: [
			{t: 35.17, de: CM(-3.6, 4.3, 6.7), vers: CM(1.9, 3.0, 1.2), fov: 60},
			{t: 36.1, de: CM(-3.5, 4.25, 6.7), vers: CM(0.8, 3.0, 1.6), fov: 57},
			{t: 36.55, de: CM(-3.2, 4.1, 6.6), vers: CM(0.55, 3.15, 2.1), fov: 54, e: "pop"},
			{t: 37.28, de: CM(-3.0, 4.05, 6.5), vers: CM(0.5, 3.2, 2.3), fov: 52},
		],
		secousses: [{t: 36.12, amp: 0.1, dur: 0.5}],
		Decor: VilleDP, dp: () => ({linge: false, foule: false}), st: 1350,
		Scene: Jeu10A,
	},
	{id: "11A", debut: 37.28, fin: 40.93, flouFond: 5, ecl: ECL_DPV.jourSol(108), Decor: VilleDP, dp: () => ({foule: false, linge: false}), sujet: () => [PN11[0], 2.7, PN11[2]], rayon: 2.5, Scene: Jeu11A, st: 1390,
		cles: [{t: 37.28, de: CM(-2.4, 3.85, 6.6), vers: CM(-0.3, 2.45, 2.4), fov: 57}, {t: 38.3, de: CM(-2.0, 3.8, 6.7), vers: CM(-0.3, 2.45, 2.4), fov: 56}, {t: 39.6, de: CM(-0.9, 3.7, 6.8), vers: CM(-0.3, 2.75, 2.4), fov: 53}, {t: 40.93, de: CM(-0.3, 3.65, 6.7), vers: CM(-0.3, 2.85, 2.4), fov: 50, e: "out"}]},
	{id: "12A", debut: 40.93, fin: 43.43, flouFond: 5, ecl: ECL_DPV.jourSol(108), Decor: VilleDP, dp: () => ({foule: false, linge: false}), sujet: () => [PN11[0], 3, PN11[2]], rayon: 2, Scene: Jeu12A, st: 1400,
		cles: [{t: 40.93, de: CM(1.0, 3.9, 7.2), vers: CM(-0.3, 2.85, 2.4), fov: 48}, {t: 43.43, de: CM(0.5, 3.75, 6.6), vers: CM(-0.3, 2.95, 2.4), fov: 46, e: "out"}]},
	{id: "13A", debut: 43.43, fin: 45.9, flouFond: 5, ecl: ECL_DPV.jourSol(108), Decor: VilleDP, dp: () => ({foule: false}), sujet: () => M13, rayon: 2, Scene: Jeu13A, st: 1380,
		cles: [{t: 43.43, de: CM(2.3, 3.7, 3.2), vers: CM(2.9, 2.7, 7.4), fov: 44}, {t: 45.9, de: CM(2.7, 3.35, 4.0), vers: CM(2.9, 2.75, 7.4), fov: 43, e: "out"}]},
	{id: "13B", debut: 45.9, fin: 47.68, flouFond: 0, ecl: ECL_DPV.porte, Decor: VilleDP, dp: () => ({foule: false}), sujet: () => [0, 3, 30], rayon: 4, Scene: Jeu13B, st: 1420,
		cles: [{t: 45.9, de: [1.3, 4.6, 21.4], vers: [0.1, 4.6, 46], fov: 46}, {t: 47.68, de: [0.6, 4.4, 21.8], vers: [0, 6.0, 46.5], fov: 45, e: "out"}]},
	{id: "14A", debut: 47.68, fin: 50.53, flouFond: 0, ecl: ECL_DPV.jourSol(-72, 55), Decor: VilleDP, dp: () => ({foule: false, linge: false}), sujet: () => CM(0, 0, 5.4), rayon: 3, Scene: Jeu14A, st: 1400,
		cles: [{t: 47.68, de: CM(-1.6, 5.5, 2.3), vers: CM(0, 1.85, 5.6), fov: 60}, {t: 49.4, de: CM(0, 5.6, 2.2), vers: CM(0, 1.9, 5.6), fov: 59, e: "lin"}, {t: 50.53, de: CM(1.3, 5.1, 2.3), vers: CM(0.55, 2.2, 5.9), fov: 56, e: "out"}]},
	{id: "15A", debut: 50.53, fin: 51.3, flouFond: 0, ecl: ECL_DPV.jourSol(160, 40), Decor: VilleDP, dp: () => ({herbe: false, foule: false}), sujet: () => [MX, 17, 49], rayon: 4, Scene: Jeu15A, st: 1380,
		cles: [{t: 50.53, de: [-2.8, 20.4, 41.8], vers: [4.8, 14.6, 58], fov: 48}, {t: 52.24, de: [-2.3, 20.1, 42.6], vers: [4.4, 14.8, 58], fov: 46, e: "out"}]},
	{id: "15Aa", debut: 51.3, fin: 52.24, flouFond: 3, ecl: ECL_DPV.jourSol(25, 34), Decor: VilleDP, dp: () => ({herbe: false, foule: false}), sujet: () => [MX, 17.5, 48.65], rayon: 3, Scene: Jeu15Aa, st: 1400,
		cles: [{t: 51.3, de: [MX + 5.6, 18.6, 57.2], vers: [MX, 17.3, 48.65], fov: 40}, {t: 52.24, de: [MX + 4.8, 18.4, 56.2], vers: [MX, 17.4, 48.65], fov: 39, e: "out"}]},
	{id: "15B", debut: 52.24, fin: 53.33, flouFond: 0, ecl: ECL_DPV.jourSol(160, 40), Decor: VilleDP, dp: () => ({herbe: false, foule: false}), sujet: () => [0, 10, 60], rayon: 14, Scene: Jeu15B, st: 1380,
		cles: [{t: 52.24, ...C15[0], fov: 52}, {t: 53.33, de: [-1.75, 21.9, 39.3], vers: [1.8, 11.0, 68], fov: 51, e: "lin"}]},
	{id: "15C", debut: 53.33, fin: 55.18, flouFond: 0, ecl: soir, Decor: VilleDP, dp: () => ({herbe: false, foule: false}), sujet: () => [0, 10, 60], rayon: 14, Scene: Jeu15C, st: 1380,
		cles: [{t: 53.33, de: [-1.75, 21.9, 39.3], vers: [1.8, 11.0, 68], fov: 51}, {t: 53.9, de: [-1.65, 21.7, 39.6], vers: [4.6, 12.6, 68], fov: 52, e: "out"}, {t: 55.18, de: [-0.4, 21.0, 40.6], vers: [3.4, 15.0, 66], fov: 50, e: "out"}]},
];
