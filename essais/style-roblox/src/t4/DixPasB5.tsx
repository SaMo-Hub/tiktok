// « Dix pas » (a55), lot B, S7 « Le retour, la pierre » et S8 « La fin » : plans 34A → 37B (116,71 → 135,00 s).
import React from "react";
import * as THREE from "three";
import {DPD, ECL_DPD, PrairieDP} from "./LieuxDixPasDehors";
import {BallonDP, DOS_ILLISIBLE, R_BALLON} from "./ObjetsDixPas";
import {ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {GARDE_DP_TETE, MERE_DP, NINO, TIMO, fouleDehors, fouleVille} from "./TroupeDixPas";
import {CasqueNasalDP} from "./AccessoiresDixPas";
import {boite} from "./Archi4";
import {matUni} from "./Mat4";
import {Flamme} from "./Decor4";
import {LanterneMain, main, propsPorte} from "./DixPasB0";
import {Acteur, Angles4, Cle, PlanDP, Pj, REPOS, V3, allure, k01, lis, mel, mel3, mix, plus, rebondSq, res, vise, S, C, cl} from "./DixPasBase";

// ================================================================ 34A → 34C : côté ville, porte grande ouverte
const villeNuit = () => ({porte: 1, poutre: 0, nuit: true, fenetres: 1, foule: false, feu: 0, bougies: 0});
const ACC: [number, number, number][] = [[-3.9, 46.5, 1], [4.3, 47.2, 5], [-4.1, 51.0, 9], [4.5, 51.6, 2]];
const ACC_T = ACC.map(([, , g]) => fouleVille(g));
const Accueil: React.FC<{t: number}> = ({t}) => (<>
	{ACC.map(([x, z], i) => {
		const k = res(t, 116.95 + i * 0.16, 2.4, 0.4);
		const c: Acteur = {nom: "a" + i, tn: ACC_T[i], t: t + i, p: [x, 0, z], lacet: vise([x, 0, z], [0, 0, 45]), a: {brasD: [mel(20, 40, k), 46, 40], brasG: [8, 12, 20], cou: [-6 * k, 0, 6 * S(i * 3)]},
			sq: 1 + rebondSq(t, 117.0 + i * 0.16, 0.08, 3, 6), expr: "surpris", parties: ["cou", "taille", "epaules"] as never};
		return <React.Fragment key={i}><Pj {...c} /><LanterneMain c={c} cote={-1} s={0.75} lumiere={16} bal={0.1 * S(t * 3 + i)} /></React.Fragment>;
	})}
</>);
const freres = (t: number) => {
	const z = mel(50.2, 43.4, k01(t, 116.71, 118.3));
	return (<>
		{([["timo", TIMO, 1.7, 0.0, "emu"], ["nino", NINO, -1.5, 0.4, "sourire"]] as const).map(([nom, tn, x, ph, ex]) => {
			const al = allure(t, false, 1 - k01(t, 118.2, 118.35), ph);
			return <Pj key={nom} nom={nom} tn={tn} t={t} p={[x, al.y, z]} lacet={180 + (x > 0 ? 3 : -3)} a={{...al.a, cou: [-6, 8 * S(t * 2 + ph * 5), 0]}} sq={al.sq} expr={ex} parties={["cou", "epaules"]} />;
		})}
	</>);
};
const Jeu34A: React.FC<{t: number}> = ({t}) => (<>{freres(t)}<Accueil t={t} /></>);

const M34: V3 = [-2.4, 0, 37.5];
const cire = () => matUni("#f3e6c6", 0.6, 0, 0.25);
const T_LACHE_B = 118.55;
/** instant où la bougie touche le sol (bruitage) */
export const T_SOL_B = 119.0;
/** elle tient la bougie bas, à la poitrine, de la main loin de la caméra (sa droite) */
const TIENT_B: Angles4 = {brasD: [34, -4, 58], brasG: [20, 8, 30], cou: [0, 0, 0]};
const Jeu34B: React.FC<{t: number}> = ({t}) => {
	const k = res(t, T_LACHE_B, 2.8, 0.4);
	const a: Angles4 = mix(TIENT_B, {brasD: [30, 44, 134, 30], brasG: [30, 44, 134, 30], cou: [-8, 0, 5], taille: [-6, 0, 0]}, k);
	const m: Acteur = {nom: "mere", tn: MERE_DP, t, p: M34, lacet: vise(M34, [-0.6, 0, 46]), a, sq: 1 + rebondSq(t, T_LACHE_B, 0.09, 3, 6), expr: t < T_LACHE_B - 0.1 ? "choque" : "emu", parties: ["cou"] as never, vif: 1.5};
	const tenu: Acteur = {...m, t: T_LACHE_B, a: TIENT_B, sq: 1};
	const hd = main(tenu, -1), av = vise(M34, [-0.6, 0, 46]) * Math.PI / 180, fx = S(av), fz = C(av);
	const h: V3 = [hd[0] + fx * 0.35, hd[1] + 0.2, hd[2] + fz * 0.35], u = cl((t - T_LACHE_B) / (T_SOL_B - T_LACHE_B));
	const couchee = t >= T_SOL_B;
	const p: V3 = [h[0] + fx * 1.3 * u + 0.7 * u, couchee ? 0.13 : mel(h[1], 0.13, u * u), h[2] + fz * 1.3 * u];
	return (<>
		<Pj {...m} />
		<group position={p} rotation={[couchee ? 0 : u * 3, 0, couchee ? Math.PI / 2 : u * u * 1.57]}>
			<mesh geometry={boite(0.22, 0.85, 0.22)} material={cire()} />
			{t < T_SOL_B + 0.12 ? <Flamme p={[0, 0.46, 0]} s={1.4} t={t} g={2} /> : null}
		</group>
	</>);
};

const G34: V3 = [2.6, 0, 35.5];
const Jeu34C: React.FC<{t: number}> = ({t}) => {
	const g: Acteur = {nom: "garde", tn: GARDE_DP_TETE, t, p: G34, lacet: 8, a: {brasD: [14, -12, 80, 20], brasG: [14, -12, 80, 20], cou: [mel(10, 24, lis(k01(t, 119.45, 120.2))), 0, 0]},
		sq: 1 + rebondSq(t, 119.5, -0.05, 2.4, 4), expr: t < 119.9 ? "choque" : "emu", parties: ["epaules"] as never, vif: 1.5};
	const a = main(g, -1), b = main(g, 1), s = GARDE_DP_TETE.taille ?? 1.1;
	const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2 + 0.35];
	return (<>
		<Pj {...g} />
		<group position={[c[0], c[1] - 0.4 * s, c[2]]} scale={s * 0.78} rotation={[0.25, 0, 0]}><CasqueNasalDP c="#c3cedd" bord="#f0bc3c" /></group>
		<BallonDP p={[2.0, R_BALLON, 37.6]} etat="use" creve rot={[0, 0.6, 0]} />
	</>);
};

// ================================================================ 35A → 36B : la pierre, au matin
const P = DPD.pierre, n: V3 = [S(DPD.ryPierre), 0, C(DPD.ryPierre)], sc: V3 = [C(DPD.ryPierre), 0, -S(DPD.ryPierre)];
/** point à `dn` devant la face et `ds` de côté, à la hauteur `y` */
const pp = (dn: number, ds: number, y: number): V3 => [P[0] + n[0] * dn + sc[0] * ds, y, P[2] + n[2] * dn + sc[2] * ds];
const dpPierre = (t: number) => ({moment: "matin", pierre: true, village: false});
const Jeu35: React.FC<{t: number}> = ({t}) => {
	const lit = table35(t), trouve = res(t, 123.3, 2.4, 0.4);
	// il se tient de trois quarts : le visage reste visible de la caméra, posée sur le côté de la pierre
	const L0: V3 = [DPD.lecteur[0], 0, DPD.lecteur[2]], vers3q = DPD.lacetLecteur + mel(1.2, 0.55, lis(k01(t, 121.2, 122.8))) * ((((vise(L0, pp(2.0, 6.6, 0)) - DPD.lacetLecteur) % 360) + 540) % 360 - 180);
	return <Pj nom="nino" tn={NINO} t={t} p={L0} lacet={vers3q} a={mix({...REPOS, cou: [lit, 14 * S(t * 1.5), 0]}, {...REPOS, cou: [-2, 0, 7], taille: [6, 0, 0], brasD: [8, 16, 20]}, trouve)}
		sq={1 + rebondSq(t, 123.4, 0.05, 2.6, 4)} expr={t < 123.35 ? "neutre" : "surpris"} parties={["cou", "taille", "epaules"]} vif={1.5} />;
};
const table35 = (t: number) => -10 + 8 * S((t - 120.4) * 2.2);
/** arc d'approche : de la pierre en large jusqu'à Nino en plan taille */
const cles35: Cle[] = Array.from({length: 13}, (_, i) => {
	const t = mel(120.43, 124.47, i / 12), k = lis(k01(t, 120.6, 123.6));
	const de = pp(mel(17, 2.0, k), mel(7, 6.6, k) + 3.0 * S(Math.PI * k), mel(5.4, 3.8, k));
	// Nino tenu à 28 % de la largeur dès la première image : on vise à sa droite (rotation de la visée), la stèle est de l'autre côté
	const y = mel(3.5, 2.8, lis(k01(t, 120.5, 122.0))), dx = DPD.lecteur[0] - de[0], dz = DPD.lecteur[2] - de[2], phi = 0.092;
	const vers: V3 = [de[0] + dx * Math.cos(phi) - dz * Math.sin(phi), y, de[2] + dz * Math.cos(phi) + dx * Math.sin(phi)];
	return {t, de, vers, fov: 41, e: "lin" as const};
});
const Jeu36B: React.FC<{t: number}> = ({t}) => (<Pj nom="nino" tn={NINO} t={t} p={pp(4.4, 0.1, 0)} lacet={DPD.lacetLecteur} a={{...REPOS, cou: [mel(-6, 2, lis(k01(t, 126.9, 128.4))), 0, mel(5, -3, res(t, 127.6, 2, 0.5))]}}
	sq={1 + rebondSq(t, 127.45, 0.04, 2.6, 4)} expr={t < 127.45 ? "surpris" : "triste"} parties={["cou"]} vif={1.5} />);

// ================================================================ 37A : la porte grande ouverte, les enfants des deux côtés
const ENF: {g: number; ville: boolean; x: number; dx: number; z0: number; z1: number; t0: number}[] = [
	{g: 3, ville: true, x: -2.2, dx: 3.6, z0: 45, z1: 58, t0: 128.2}, {g: 3, ville: false, x: 2.6, dx: -4.2, z0: 59, z1: 45.5, t0: 128.3},
	{g: 7, ville: true, x: 1.0, dx: 5.0, z0: 46, z1: 55, t0: 129.2}, {g: 7, ville: false, x: -5.4, dx: 4.0, z0: 56, z1: 46, t0: 129.0},
	{g: 11, ville: true, x: -6.0, dx: -1.5, z0: 52, z1: 62, t0: 128.5}, {g: 11, ville: false, x: 6.2, dx: -2.4, z0: 63, z1: 52, t0: 128.6},
];
const ENF_T = ENF.map((e) => (e.ville ? fouleVille(e.g) : fouleDehors(e.g)));
const Jeu37A: React.FC<{t: number}> = ({t}) => (<>
	{ENF.map((e, i) => {
		const u = (t - e.t0) / 2.6, aller = Math.floor(u) % 2 === 0, f = u - Math.floor(u), k = aller ? f : 1 - f;
		const p0: V3 = [e.x, 0, e.z0], p1: V3 = [e.x + e.dx, 0, e.z1], al = allure(t, true, 1, i * 0.23);
		const p = mel3(p0, p1, cl(k)); p[1] = al.y;
		return <Pj key={i} nom={"k" + i} tn={ENF_T[i]} t={t + i} p={p} lacet={aller ? vise(p0, p1) : vise(p1, p0)} a={{...al.a, brasD: i % 3 === 0 ? [130, 30, 20] : al.a.brasD}} sq={al.sq} expr="sourire" />;
	})}
</>);

// ================================================================ 37B : le dernier ballon
const K37: V3 = [-0.5, 0, 57.5];
const KT = fouleDehors(7);
const T_JET = 131.95;
const Jeu37B: React.FC<{t: number}> = ({t}) => {
	const arme = res(t, 131.35, 2.6, 0.45), jet = res(t, T_JET - 0.12, 3.6, 0.35);
	const a: Angles4 = mix(mix({brasD: [40, -8, 70], brasG: [40, -8, 70], cou: [0, 0, 0]}, {brasD: [-14, 4, 60], brasG: [-14, 4, 60], taille: [-12, 0, 0], jambeD: [-16, 10], jambeG: [16, 8]}, arme),
		{brasD: [128, 22, 10], brasG: [128, 22, 10], taille: [14, 0, 0], cou: [-12, 0, 0]}, jet);
	const c: Acteur = {nom: "enfant", tn: KT, t, p: [K37[0], 0.5 * S(Math.PI * k01(t, T_JET, T_JET + 0.5)), K37[2]], lacet: 3, a, sq: 1 + rebondSq(t, T_JET, 0.13, 3, 5), expr: t < T_JET ? "determine" : "sourire", parties: ["cou"] as never};
	const d = main(c, -1), g = main(c, 1), mi: V3 = [(d[0] + g[0]) / 2, (d[1] + g[1]) / 2 - 0.3, (d[2] + g[2]) / 2 + 0.45];
	const u = k01(t, T_JET, 135.0), k = 1 - Math.pow(1 - u, 1.7), fin: V3 = [0, 4.15, 64.5];
	// il monte par le côté, sans passer devant le visage de l'enfant
	const q: V3 = t < T_JET ? mi : [mel(mi[0], fin[0], k) - 2.6 * S(Math.PI * cl(k * 1.15)), mel(mi[1], fin[1], k) + 2.1 * S(Math.PI * k) * (1 - 0.3 * k), mel(mi[2], fin[2], k)];
	const reste = 1 - lis(k01(t, T_JET, 134.7));
	return (<>
		<Pj {...c} />
		<BallonDP p={q} s={0.85} etat="use" dos={DOS_ILLISIBLE} rot={t < T_JET ? [0, 0, 0] : [-Math.PI * 4 * reste, Math.PI + Math.PI * 2 * reste, 0.25 * reste]} />
	</>);
};

export const PLANS_B5: PlanDP[] = [
	{
		id: "34A", debut: 116.71, fin: 118.1, flouFond: 2, ecl: {...ECL_DPV.porteNuit, forcePerso: 2.0}, Decor: VilleDP, dp: villeNuit, Scene: Jeu34A, sujet: (t) => [0, 3.2, mel(50.2, 43.4, k01(t, 116.71, 118.3))], rayon: 4, st: 1430,
		cles: [{t: 116.71, de: [0.4, 5.8, 22.5], vers: [-0.05, 3.3, 45], fov: 29}, {t: 118.1, de: [0.1, 5.2, 24.0], vers: [0, 3.3, 44], fov: 29}],
	},
	{
		id: "34B", debut: 118.1, fin: 119.4, flouFond: 5, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: villeNuit, Scene: Jeu34B, sujet: () => [M34[0], 3.4, M34[2]], rayon: 2.5, st: 1450,
		cles: [{t: 118.1, de: [1.6, 4.0, 48.6], vers: [-2.3, 2.1, 37.8], fov: 37}, {t: 118.6, de: [1.2, 3.9, 48.0], vers: [-2.45, 1.95, 37.8], fov: 36}, {t: 119.4, de: [0.7, 3.8, 47.2], vers: [-2.45, 2.0, 37.8], fov: 35, e: "lin"}],
	},
	{
		id: "34C", debut: 119.4, fin: 120.43, flouFond: 3, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: villeNuit, Scene: Jeu34C, sujet: () => [2.3, 2.6, 36.5], rayon: 2.5, st: 1450,
		cles: [{t: 119.4, de: [-0.6, 6.8, 43.8], vers: [2.3, 2.95, 36.4], fov: 45}, {t: 120.43, de: [-0.1, 6.4, 42.8], vers: [2.35, 3.0, 36.4], fov: 43}],
	},
	{
		id: "35A", debut: 120.43, fin: 124.47, flouFond: 2, ecl: ECL_DPD.matin(150), Decor: PrairieDP, dp: dpPierre, Scene: Jeu35, sujet: () => [DPD.lecteur[0], 2.6, DPD.lecteur[2]], rayon: 4, st: 1420, cles: cles35,
	},
	{
		id: "36A", debut: 124.47, fin: 126.9, flouFond: 0, ecl: ECL_DPD.matin(150), Decor: PrairieDP, dp: dpPierre, sujet: () => DPD.nino, rayon: 1.5, st: 1460,
		cles: [{t: 124.47, de: pp(5.0, 0.7, 3.5), vers: pp(0.8, 0.1, 3.05), fov: 32}, {t: 126.0, de: pp(3.9, 0.3, 3.3), vers: pp(0.8, 0.1, 3.05), fov: 29}, {t: 126.9, de: pp(3.6, 0.2, 3.25), vers: pp(0.8, 0.1, 3.05), fov: 28, e: "lin"}],
	},
	{
		id: "36B", debut: 126.9, fin: 128.64, flouFond: 5, ecl: ECL_DPD.matin(-30), Decor: PrairieDP, dp: dpPierre, Scene: Jeu36B, sujet: () => pp(4.4, 0.1, 3.25), rayon: 1.5, st: 1450,
		cles: [{t: 126.9, de: pp(1.0, 0.55, 3.45), vers: pp(4.4, 0.1, 3.13), fov: 30}, {t: 128.64, de: pp(1.7, 0.25, 3.3), vers: pp(4.4, 0.1, 3.14), fov: 27, e: "lin"}],
	},
	{
		id: "37A", debut: 128.64, fin: 131.3, flouFond: 0, ecl: ECL_DPD.matin(30), Decor: PrairieDP, dp: (t) => ({moment: "matin", porte: 1, porteProps: propsPorte(t, false, {jour: true, lumiere: 0.6}), pierre: false, village: false}),
		Scene: Jeu37A, sujet: () => [0, 3, 52], rayon: 8, st: 1430,
		cles: [{t: 128.64, de: [2.0, 4.2, 70], vers: [0, 4.0, 47], fov: 44}, {t: 129.6, de: [2.6, 5.6, 74], vers: [0, 4.4, 47], fov: 44}, {t: 131.3, de: [5.0, 17, 93], vers: [0, 3.6, 48], fov: 45}],
	},
	{
		id: "37B", debut: 131.3, fin: 135.0, flouFond: 3, ecl: ECL_DPD.matin(20), Decor: PrairieDP, dp: (t) => ({moment: "matin", porte: 1, porteProps: propsPorte(t, false, {jour: true, lumiere: 0.6}), pierre: false, village: false}),
		Scene: Jeu37B, sujet: (t) => [0, 3.4, mel(57.8, 63.5, lis(k01(t, 132.4, 134.8)))], rayon: 2.5, st: 1420,
		cles: [{t: 131.3, de: [0.3, 3.9, 68.6], vers: [-0.2, 3.3, 56], fov: 40}, {t: 132.6, de: [0.15, 4.0, 68.4], vers: [-0.1, 3.9, 57], fov: 40}, {t: 135.0, de: [0, 4.15, 68.0], vers: [0, 4.15, 60], fov: 38}],
	},
];
void THREE; void plus;
