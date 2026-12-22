// « Dix pas » (a55), lot A, séquence 1 « Le monde » (0 → 20,85) : plans 1A → 5C.
import React from "react";
import * as THREE from "three";
import {AbsoluteFill} from "remotion";
import {GuirlandesFanions, FilFanions} from "../../../../bibliotheque/three/decors/Fanions";
import {Nuages} from "./Archi4";
import {DPV, ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {memoG, memoM} from "./ObjetsDixPasVille";
import {BallonDP} from "./ObjetsDixPas";
import {COUPLE_DP_A, COUPLE_DP_B, GARDE_DP, GARDE2_DP, HOMME_DP} from "./TroupeDixPas";
import {Acteur, Angles4, Pj, PlanDP, V3, allure, cl, k01, lis, mel, mel3, mix, rebondSq, res, vise, S, chemin, Pas, REPOS, pose, poser} from "./DixPasBase";
import {Fig, fig, PjA, Poussiere, tourne, ecart} from "./DixPasACommun";
import {PrairieA} from "./DixPasAPrairie";
import {Panneau, texAgence} from "./ObjetsDixPasVille";

// ---------------------------------------------------------------- 1B : le mur vu de dehors, loin du mur des disparus
const AW = 160 * Math.PI / 180;
export const polaire = (a: number, r: number, y: number): V3 => [r * Math.sin(a), y, r * Math.cos(a)];
const FILS_1B: FilFanions[] = [0, 1, 2, 3].map((i) => [polaire(AW - 0.2 + i * 0.1, 49.5, 9.6 + (i % 2) * 2.4), polaire(AW - 0.1 + i * 0.1, 49.5, 9.6 + ((i + 1) % 2) * 2.4), 1.1] as FilFanions);
const Jeu1B: React.FC<{t: number}> = ({t}) => {
	const a = AW + 0.055 - (t - 2.95) * 0.11, al = allure(t, false);
	return (<>
		<GuirlandesFanions fils={FILS_1B} t={t} taille={0.9} densite={1.1} />
		<PjA nom="ronde" tn={GARDE_DP} t={t} p={polaire(a, 48.65, 15.6 + al.y)} lacet={vise(polaire(a, 48.65, 0), polaire(a - 0.1, 48.65, 0))} a={al.a} sq={al.sq} expr="neutre" />
	</>);
};

// 1A : fins nuages que la caméra traverse en tombant
const Jeu1A: React.FC<{t: number}> = ({t}) => <><PrairieA t={t} touffes={false} /><group position={[0, 225, 6]} scale={[1, 0.16, 1]}><Nuages centre={[0, 0, 0]} n={9} etendue={[120, 120]} seed={14} couleur="#ffffff" ombre="#e4e9f2" taille={0.36} /></group></>;
// ---------------------------------------------------------------- 1C : la porte fermée
const Jeu1D: React.FC<{t: number}> = ({t}) => <PrairieA t={t} />;
const Jeu1C: React.FC<{t: number}> = ({t}) => (<>
	{[-1, 1].map((s) => <PjA key={s} nom={"g1c" + s} tn={s < 0 ? GARDE_DP : GARDE2_DP} t={t} p={[s * 2.9, 0, 44.4]} lacet={180} a={{brasD: [4, 9, 8], brasG: [4, 9, 8]}} expr="neutre" />)}
	{[[1, 39.0, 3], [-1, 41.0, 7]].map(([s, z, g], i) => {
		const al = allure(t, false, 1, i * 0.4), x = s * (2.0 - (t - 3.7) * 1.1);
		return <Fig key={i} g={g} t={t} p={[x, al.y, z]} lacet={-90 * s} a={{...al.a, brasD: [10, 8, 14], brasG: [10, 8, 14]}} sq={al.sq} expr="sourire" />;
	})}
</>);

// ---------------------------------------------------------------- 2A / 2B : la foule du chemin de ronde
const Y = 13.5, ZD = (i: number) => 49 + 2.2 * i;
const PAS2A: [number, number][] = [[5.3, 7], [5.55, 7], [5.77, 8], [6.09, 8], [6.31, 9], [6.73, 9], [6.95, 10]];
const sursaut = (t: number, t0: number) => ({y: 0.55 * Math.max(0, S(cl((t - t0) / 0.34) * Math.PI)), sq: 1 + rebondSq(t, t0, 0.11, 3, 6), k: res(t, t0, 3, 0.35)});
const FOULE2A: [number, number, number][] = [[-1.75, 47.3, 4], [1.8, 47.45, 6]];
const Jeu2A: React.FC<{t: number}> = ({t}) => {
	let z = ZD(7), h = 0;
	for (let i = 1; i < PAS2A.length; i++) if (t >= PAS2A[i - 1][0]) {const [a, na] = PAS2A[i - 1], [b, nb] = PAS2A[i], k = k01(t, a, b); z = mel(ZD(na), ZD(nb), k); h = na !== nb ? S(k * Math.PI) * 0.45 : 0;}
	const marche = h > 0.02 ? pose("marcher", t * 1.6, {sol: false}) : REPOS;
	return (<>
		<PrairieA t={t} touffes={false} />
		{t < 7.05 && <PjA nom="homme" tn={HOMME_DP} t={t} p={[0, 0.1 + h, z]} lacet={24} a={poser(marche)} expr="neutre" />}
		{FOULE2A.map(([x, zz, g], i) => {
			const j = sursaut(t, 7.08 + i * 0.03);
			return <Fig key={i} g={g} t={t} p={[x, Y - 0.35 + j.y, zz]} lacet={i ? 24 : -24} sq={j.sq} a={mix({brasD: [6, 9, 10], brasG: [6, 9, 10], cou: [10, 0, 0]}, {brasD: [10, 24, 30], brasG: [10, 24, 30], cou: [-4, 0, 0], taille: [-8, 0, 0]}, j.k)} expr={t < 7.08 ? "neutre" : "surpris"} />;
		})}
	</>);
};
/** chapeau du vieil homme (bord + calotte) */
const Chapeau: React.FC<{p: V3; rx: number}> = ({p, rx}) => {
	const m = memoM("dpa-chapeau", () => new THREE.MeshStandardMaterial({color: "#5a3a24", roughness: 0.85}));
	return (<group position={p} rotation={[rx, 0, 0]}>
		<mesh geometry={memoG("dpa-chap-bord", () => new THREE.CylinderGeometry(0.85, 0.85, 0.09, 20))} material={m} castShadow />
		<mesh geometry={memoG("dpa-chap-calotte", () => new THREE.CylinderGeometry(0.48, 0.56, 0.52, 20).translate(0, 0.28, 0))} material={m} castShadow />
	</group>);
};
const VIEUX = {...fig(8), cheveux: "#dcdae0", cheveux2: "#c4c2ca"};
const Jeu2B: React.FC<{t: number}> = ({t}) => {
	const b = lis(k01(t, 7.7, 8.5)), j = sursaut(t, 7.4), j2 = sursaut(t, 7.5);
	// la mère serre son enfant : il se blottit contre elle, le visage dans sa robe
	const serre = res(t, 7.45, 2.4, 0.45);
	return (<>
		<Fig g={2} t={t} p={[-2.0, Y, 47.5]} lacet={14} sq={j.sq} a={{brasD: mel3([6, 8, 10], [14, -18, 18], serre), brasG: mel3([6, 8, 10], [16, -8, 22], serre), cou: [12 * serre, -10 * serre, 0], taille: [6 * serre, 0, 0]}} expr="choque" />
		<Fig g={3} t={t} p={[-1.55, Y - 1.1 * serre, 47.6]} lacet={tourne(t, 7.45, 0, -128)} sq={j.sq} a={{brasD: [8, 6, 14], brasG: [8, 6, 14], cou: [14, 0, 0], taille: [5, 0, 0]}} expr="peur" />
		<PjA nom="vieux" tn={VIEUX} t={t} p={[0.45, Y, 47.45]} lacet={-4} a={mix({brasD: [5, 8, 8], brasG: [6, 8, 10]}, {brasD: [10, 14, 20], cou: [12, 0, 0], taille: [5, 0, 0]}, b)} expr="choque" sq={j2.sq} />
		<Chapeau p={[mel(0.45, 1.65, Math.sqrt(b)), mel(Y + 4.95, Y + 1.9, b * b), mel(47.75, 48.6, b)]} rx={1.15 * b} />
		<Fig g={4} t={t} p={[2.45, Y + j2.y, 47.5]} lacet={-16} sq={j2.sq} a={{brasD: [8, 16, 18], brasG: [8, 14, 16], taille: [-6, 0, 3 * S(t * 3)]}} expr="choque" />
		<Fig g={9} t={t} p={[-0.8, Y + j.y, 46.5]} lacet={6} sq={j.sq} a={{brasD: [8, 10, 18], brasG: [8, 12, 20], cou: [-4, 8, 0]}} expr="surpris" />
		<Fig g={10} t={t} p={[1.5, Y + j2.y, 46.4]} lacet={-8} sq={j2.sq} a={{brasD: [6, 18, 22], brasG: [6, 18, 22], taille: [-6, 0, 0]}} expr="surpris" />
	</>);
};

// ---------------------------------------------------------------- 3A / 3B : les gardes referment
/** porte : ouverte puis claquée à 12,06 */
export const porte3 = (t: number) => (t < 11.15 ? 1 : t < 12.06 ? 1 - Math.pow(k01(t, 11.15, 12.06), 1.7) : 0.035 * Math.max(0, S((t - 12.06) * 16)) * Math.exp(-(t - 12.06) * 7));
const Jeu3A: React.FC<{t: number}> = ({t}) => {
	const pret = res(t, 10.25, 2.2, 0.45);
	return (<>
		<PrairieA t={t} />
		{[-1, 1].map((s) => <PjA key={s} nom={"g3" + s} tn={s < 0 ? GARDE_DP : GARDE2_DP} t={t} p={[s * 2.1, 0, 42.6 + 0.3 * pret]} lacet={tourne(t, 10.2, s * -90 * 0, s * 40)}
			a={mix({brasD: [5, 8, 8], brasG: [5, 8, 8]}, {brasD: [50, 12, 40], brasG: [50, 12, 40], taille: [14, 0, 0], jambeD: [-22, 30, 0, 8], jambeG: [12, 18, 0, 8]}, pret)} expr="determine" sq={1 + rebondSq(t, 10.25, -0.07, 3, 6)} />)}
	</>);
};
const Jeu3B: React.FC<{t: number}> = ({t}) => {
	const o = porte3(t), a = o * 92, ar = a * Math.PI / 180, fini = res(t, 12.08, 3.4, 0.3);
	const pas = S(t * 17), pousse = 1 - cl((t - 12.06) * 8);
	return (<>
		{[-1, 1].map((s) => {
			// devant le chant du battant (côté ville), à 0,4 du bois : jamais dedans, et toujours un écart entre les deux gardes
			const ecartx = Math.max(1.7 + 0.45 * cl((t - 11.9) * 4), 4 - 4 * Math.cos(ar) - 0.55);
			const p: V3 = [s * ecartx, 0, 46.35 - 4 * Math.sin(ar) - 1.6];
			const effort: Angles4 = {brasD: [92, 6, 14], brasG: [84, 6, 26], taille: [30 + 3 * pas, 0, 0], racine: [0, 14, 0], jambeD: [-34 - 14 * pas, 52, 0, 4], jambeG: [36 + 14 * pas, 14, 0, 4], cou: [-22, 0, 0]};
			const recul: Angles4 = {brasD: [20, 34, 30], brasG: [20, 34, 30], taille: [-12, 0, 0], racine: [0, -6, 0], cou: [-10, 0, 0]};
			return <PjA key={s} nom={"g3" + s} tn={s < 0 ? GARDE_DP : GARDE2_DP} t={t} p={[p[0], 0.55 * Math.max(0, S(cl((t - 12.06) / 0.35) * Math.PI)), p[2] - 0.7 * fini]}
				lacet={tourne(t, 12.25, s * 42, -s * 30)} a={t < 12.06 ? poser(effort) : mix(poser(effort), recul, fini)} expr={pousse > 0.5 ? "determine" : "surpris"} sq={1 + rebondSq(t, 12.06, -0.16, 3.6, 6)} />;
		})}
		<Poussiere t={t} t0={12.06} p={[0, 0.2, 45.4]} large={8} nom="3b" />
		<Poussiere t={t} t0={12.1} p={[0, 9.6, 45.8]} large={8} n={9} nom="3b-haut" />
	</>);
};

// ---------------------------------------------------------------- 4A : « vue sur mur »
const VM = DPV.vueMur, L4 = VM.local, rv = 180 + VM.ry * 180 / Math.PI;
const Jeu4A: React.FC<{t: number}> = ({t}) => {
	const souffle = res(t, 14.5, 1.4, 0.35), penche = res(t, 13.95, 2.8, 0.4);
	return (<>
		<group position={L4(0, 0, 0)} rotation={[0, VM.ry, 0]}>
			<Panneau tex={texAgence} cle="agence" p={[0, 9.95, 1.02]} w={0.95} h={1.27} />
		</group>
		{([[-2.22, 2.8, COUPLE_DP_A, "mari"], [-0.02, 1.86, COUPLE_DP_B, "femme"]] as const).map(([x, z, tn, nom], i) => {
			const p = L4(x + 0.25 * penche, 5, z - 0.15 * penche), fen = vise(p, L4(0.2, 5, 0.9)), cam = vise(p, L4(3.1, 5, 6.9));
			const ouvre: Angles4 = {brasD: [2, 5, 4], brasG: [2, 5, 4], taille: [2, 0, 0]};
			const penchee: Angles4 = {brasD: [2, 6, 5], brasG: [2, 6, 5], taille: [5 + 2 * S(t * 4), 0, 0], cou: [-6, 0, (i ? -6 : 6)]};
			return <PjA key={i} nom={nom} tn={tn} t={t} p={p} lacet={tourne(t, 14.3 + i * 0.08, cam + ecart(cam, fen) * 0.3, cam + ecart(cam, fen) * 0.12, 1.8)} a={mix(ouvre, penchee, souffle)} expr={t < 14.35 ? "surpris" : "neutre"} sq={1 + rebondSq(t, 14.5, 0.07, 1.6, 3)} />;
		})}
	</>);
};
const volets4 = (t: number) => ({volets: res(t, 14.0, 2.4, 0.5), foule: false, lunette: false});

// ---------------------------------------------------------------- 5A : le ballon lâché
const CH: V3 = [-1.1, 0, 37.6];
const bal5A = (t: number): V3 => {
	const u = Math.max(0, t - 15.95), tient: V3 = [CH[0] + 0.95, 5.1, CH[2] - 0.2];
	return [tient[0] + 0.5 * S(u * 3) * Math.min(1, u), tient[1] + u * 16 + u * u * 8, tient[2] + u * 13];
};
const Jeu5A: React.FC<{t: number}> = ({t}) => {
	const leve = res(t, 16.05, 2.4, 0.45), soupir = res(t, 16.78, 2.2, 0.4);
	const b = bal5A(t);
	return (<>
		{t < 16.8 && <BallonDP p={b} s={1.05} couleur="#2f7ef0" etoile={false} dos="" rot={[0, t * 0.7, 0.1 * S(t * 5)]} />}
		<Fig g={3} nom="enfant5" t={t} p={[CH[0], 0.3 * Math.max(0, S(cl((t - 15.95) / 0.3) * Math.PI)), CH[2]]} lacet={160}
			a={mix({brasD: [140, 28, 24], brasG: [6, 8, 8], cou: [-10, 0, 0]}, {brasD: [150, 24, 20], brasG: [20, 30, 30], cou: [-26, 0, 0], taille: [-8, 0, 0]}, leve)} expr={"surpris"} sq={1 + rebondSq(t, 16.8, -0.1, 3, 5)} />
		{([[-2.5, 38.4, 1, 165], [1.6, 39.0, 6, 188], [2.35, 37.8, 8, 198], [-2.2, 40.4, 12, 172]] as const).map(([x, z, g, l], i) => {
			const la = res(t, 16.1 + i * 0.07, 2.2, 0.45), so = res(t, 16.82 + i * 0.05, 2.0, 0.4);
			return <Fig key={i} g={g} t={t} p={[x, 0, z]} lacet={l} a={mix(mix({brasD: [6, 9, 10], brasG: [6, 9, 10]}, {brasD: [14, 14, 20], brasG: [14, 14, 20], cou: [-24, 0, 0], taille: [-6, 0, 0]}, la), {brasD: [8, 3, 4], brasG: [8, 3, 4], cou: [22, 0, 0], taille: [14, 0, 0]}, so)}
				expr={t < 16.82 ? "surpris" : "triste"} sq={1 - 0.05 * soupir + rebondSq(t, 16.84, -0.07, 2.4, 5)} />;
		})}
	</>);
};
// 5B : un ballon apparaît en plein ciel et retombe
const bal5B = (t: number): V3 => {
	if (t < 18.22) {const u = k01(t, 17.35, 18.22); return [mel(1.0, 0.1, u), mel(22, 0.6, u * u), mel(46, 38.2, u)];}
	const v = t - 18.22; return [0.1 - v * 0.6, 0.6 + Math.abs(S(v * 5.2)) * 2.4 * Math.exp(-v * 1.6), 38.2 - v * 1.4];
};
const Jeu5B: React.FC<{t: number}> = ({t}) => (<>
	{t >= 17.35 && <BallonDP p={bal5B(t)} s={0.85} couleur="#ffc61a" etoile={false} dos="" rot={[t * 3, 0.4, t * 1.7]} />}
	{([[-1.3, 39.2, 1, 1], [1.35, 39.6, 6, -1], [-2.4, 37.8, 8, 1], [2.45, 38.2, 4, -1]] as const).map(([x, z, g, s], i) => {
		const k = 0.6 * res(t, 17.75 + i * 0.05, 2.2, 0.45), al = allure(t, true, Math.sin(cl(k01(t, 17.75, 18.35)) * Math.PI));
		return <Fig key={i} g={g} t={t} p={[x - s * 0.45 * k, al.y * 0.5, z + (i % 2) * 0.5]} lacet={vise([x, 0, z], [0, 0, 38.2])} sq={al.sq}
			a={mix({brasD: [8, 10, 10], brasG: [8, 10, 10], cou: [-20, 0, 0]}, {brasD: [10, 14, 18], brasG: [10, 14, 18], taille: [-12, 0, 0], cou: [-6, 0, 0]}, k)} expr={"peur"} />;
	})}
</>);
// 5C : le garde jette le ballon au feu sans regarder
const F = DPV.feu.foyer, LA = DPV.feu.lancer;
const Jeu5C: React.FC<{t: number}> = ({t}) => {
	const jet = res(t, 18.72, 2.6, 0.45), u = k01(t, 18.8, 19.25);
	// sans regarder : tête détournée du feu, yeux fermés ; le bras libre reste bas
	const a: Angles4 = {brasG: [6, 16, 18], brasD: mel3([-30, 22, 20], [50, 16, 14], jet), cou: [-9, mel(0, -34, jet), 0], taille: [mel(-6, 14, jet), 0, 0], jambeD: [mel(0, -22, jet), mel(0, 24, jet), 0, 5]};
	const vg = vise(LA, F);
	const b: V3 = t < 18.8 ? [LA[0] + 0.3, 2.2, LA[2] + 1.0] : [mel(LA[0] + 1.2, F[0], u), 2.2 + 1.6 * S(u * Math.PI) - 1.0 * u * u, mel(LA[2] + 0.6, F[2], u)];
	return (<>
		<PjA nom="garde5" tn={GARDE_DP} t={t} p={[LA[0], 0, LA[2]]} lacet={vg - 30} a={a} expr={t < 18.85 ? "neutre" : "endormi"} sq={1 + rebondSq(t, 18.8, 0.08, 3, 5)} />
		{t < 19.75 && <BallonDP p={b} s={0.85} couleur="#2fbf5a" etoile={false} dos="" rot={[u * 3, 0.5, 0]} brule={k01(t, 19.25, 19.75)} />}
		{([[17.0, 29.3, 5, 12], [18.5, 28.0, 9, -10], [19.2, 30.4, 2, -30], [15.0, 28.2, 6, 25]] as const).map(([x, z, g], i) => {
			const p: V3 = [x, 0, z], dos = vise(p, F), k = res(t, 19.15 + i * 0.12, 2.2, 0.45), cam = vise(p, [16.6, 0, 42.3]);
			return <Fig key={i} g={g} t={t} p={p} lacet={dos + (i % 2 ? 1 : -1) * 42 * k + (cam - dos) * 0.15} a={mix({brasD: [6, 9, 10], brasG: [6, 9, 10]}, {brasD: [40, -10, 80], brasG: [8, 6, 10], cou: [22, 0, 0], taille: [6, 0, 0]}, k)} expr={t < 19.3 ? "neutre" : "triste"} sq={1 + rebondSq(t, 19.2 + i * 0.12, -0.07, 3, 6)} />;
		})}
	</>);
};

const Ville = VilleDP;
export const PLANS_A1: PlanDP[] = [
	{id: "1A", debut: 0, fin: 2.95, flouFond: 0, ecl: ECL_DPV.plongee, Decor: Ville, Scene: Jeu1A, dp: () => ({herbe: false}), st: 1350, sujet: () => [0, 0, 0],
		cles: [{t: 0, de: [0, 390, 10], vers: [0, 0, 0], fov: 40, roll: 0}, {t: 1.5, de: [2, 300, 12], vers: [0, 0, 0], fov: 40, roll: 0.05, e: "in"}, {t: 2.95, de: [4, 118, 14], vers: [0, 0, 4], fov: 44, roll: 0.14, e: "in"}]},
	{id: "1B", debut: 2.95, fin: 3.7, flouFond: 0, ecl: ECL_DPV.jourSol(150, 40), Decor: Ville, dp: () => ({foule: false}), sujet: () => polaire(AW, 46, 10), Scene: Jeu1B, st: 1350,
		cles: [{t: 2.95, de: polaire(AW + 0.05, 66, 2.0), vers: polaire(AW + 0.012, 49, 12.5), fov: 60}, {t: 3.7, de: polaire(AW + 0.01, 65, 4.0), vers: polaire(AW - 0.012, 49, 14.5), fov: 58, e: "out"}]},
	{id: "1C", debut: 3.7, fin: 4.45, flouFond: 0, ecl: ECL_DPV.porte, Decor: Ville, dp: () => ({foule: false}), sujet: () => [0, 4, 45], Scene: Jeu1C, st: 1400,
		cles: [{t: 3.7, de: [0, 0.9, 29.0], vers: [0, 8.4, 47], fov: 65}, {t: 4.45, de: [0, 1.0, 31.4], vers: [0, 8.3, 47], fov: 64, e: "out"}]},
	{id: "1D", debut: 4.45, fin: 5.7, flouFond: 0, ecl: ECL_DPV.jourSol(160, 34), Decor: Ville, dp: () => ({herbe: false, foule: false, porte: 1, poutre: 0}), Scene: Jeu1D, sujet: () => [0, 0, 56], rayon: 8, st: 1380,
		cles: [{t: 4.45, de: [1.3, 3.4, 48.4], vers: [0, 0.4, 60], fov: 54}, {t: 5.7, de: [0.8, 2.6, 56.0], vers: [0, 0.5, 72], fov: 54, e: "out"}]},
	{id: "2A", debut: 5.7, fin: 7.35, flouFond: 3, ecl: ECL_DPV.jourSol(205, 48), Decor: Ville, dp: () => ({herbe: false, foule: false}), sujet: () => [0, 2.5, 67], rayon: 6, Scene: Jeu2A, st: 1380,
		cles: [{t: 5.7, de: [0.5, 25.4, 41.6], vers: [0, 0, 66], fov: 34}, {t: 7.05, de: [0.2, 25.0, 42.2], vers: [0, 0, 67], fov: 31}, {t: 7.35, de: [0.15, 24.9, 42.3], vers: [0, 0, 67], fov: 30, e: "pop"}]},
	{id: "2B", debut: 7.35, fin: 9.15, flouFond: 3, ecl: ECL_DPV.jourSol(25, 34), Decor: Ville, dp: () => ({herbe: false}), sujet: () => [0, 16.6, 47.4], rayon: 4, Scene: Jeu2B, st: 1380,
		cles: [{t: 7.35, de: [2.4, 20.0, 61.5], vers: [0.1, 15.9, 47.6], fov: 40}, {t: 8.2, de: [3.4, 20.6, 63.6], vers: [0.1, 15.8, 47.5], fov: 41}, {t: 9.15, de: [5.2, 21.8, 66.5], vers: [0, 15.6, 47.4], fov: 42, e: "out"}]},
	{id: "3A", debut: 9.15, fin: 11.0, flouFond: 0, ecl: ECL_DPV.porte, Decor: Ville, dp: () => ({porte: 1, poutre: 0, herbe: false, foule: false}), sujet: () => [0, 3, 44], rayon: 6, Scene: Jeu3A, st: 1350,
		cles: [{t: 9.15, de: [0, 7.0, 25.5], vers: [0, 4.6, 52], fov: 63}, {t: 11.0, de: [0, 5.8, 31.0], vers: [0, 3.2, 58], fov: 63, e: "out"}]},
	{id: "3B", debut: 11.0, fin: 12.9, flouFond: 0, ecl: ECL_DPV.porte, Decor: Ville, dp: (t) => ({porte: porte3(t), poutre: 0, herbe: false, foule: false}), sujet: () => [0, 3, 44], rayon: 6, Scene: Jeu3B, st: 1350,
		secousses: [{t: 12.06, amp: 0.45, dur: 0.6}],
		cles: [{t: 11.0, de: [3.4, 5.4, 31.6], vers: [0.0, 3.6, 44.4], fov: 68}, {t: 12.06, de: [6.2, 4.6, 35.0], vers: [0.1, 3.5, 44.8], fov: 66}, {t: 12.68, de: [6.0, 4.6, 35.0], vers: [-0.1, 3.6, 45], fov: 66},
			{t: 12.9, de: [4.0, 5.0, 35.8], vers: [-19, 5, 42], fov: 60, e: "in"}]},
	{id: "4A", debut: 12.9, fin: 15.7, flouFond: 0, ecl: ECL_DPV.chambre, Decor: Ville, dp: volets4, sujet: () => L4(-0.5, 8.4, 2.4), rayon: 3, Scene: Jeu4A, st: 1380,
		cles: [{t: 12.9, de: L4(3.15, 9.5, 7.1), vers: L4(-0.9, 7.7, 1.56), fov: 79}, {t: 14.1, de: L4(2.9, 9.3, 6.8), vers: L4(-0.9, 8.0, 1.56), fov: 78, e: "lin"}, {t: 15.7, de: L4(2.55, 9.2, 6.3), vers: L4(-0.88, 8.2, 1.65), fov: 76, e: "out"}]},
	{id: "5A", debut: 15.7, fin: 17.1, flouFond: 0, ecl: ECL_DPV.porte, Decor: Ville, dp: () => ({foule: false}), sujet: () => CH, rayon: 5, Scene: Jeu5A, st: 1400,
		cles: [{t: 15.7, de: [-0.4, 2.6, 27.5], vers: [-0.6, 4.0, 38], fov: 60}, {t: 16.0, de: [-0.4, 2.6, 27.5], vers: [-0.6, 4.3, 38], fov: 60}, {t: 16.65, de: [-0.4, 1.8, 25.5], vers: [-0.4, 14, 49], fov: 70}, {t: 17.1, de: [-0.4, 1.8, 25.4], vers: [-0.4, 12, 49], fov: 70}]},
	{id: "5B", debut: 17.1, fin: 18.55, flouFond: 0, ecl: ECL_DPV.porte, Decor: Ville, dp: () => ({foule: false}), sujet: () => [0, 2, 38], rayon: 6, Scene: Jeu5B, st: 1380,
		cles: [{t: 17.1, de: [0.7, 1.4, 30.0], vers: [0.4, 11.5, 46], fov: 68}, {t: 17.55, de: [0.7, 1.5, 30.0], vers: [0.4, 10.5, 45], fov: 68}, {t: 18.25, de: [0.6, 3.4, 30.0], vers: [0, 3.0, 38.5], fov: 67}, {t: 18.55, de: [0.6, 3.4, 30.2], vers: [0, 2.8, 38.3], fov: 66}]},
	{id: "5C", debut: 18.55, fin: 20.85, flouFond: 2, ecl: ECL_DPV.feu, Decor: Ville, dp: () => ({foule: false, feu: 1}), sujet: () => [LA[0] + 2, 3, LA[2] + 0.5], rayon: 5, Scene: Jeu5C, st: 1400,
		cles: [{t: 18.55, de: [16.4, 4.3, 45.2], vers: [18.2, 2.9, 32.9], fov: 64}, {t: 20.85, de: [19.0, 4.5, 44.8], vers: [18.5, 2.9, 32.6], fov: 63, e: "lin"}]},
];
void GARDE2_DP; void AbsoluteFill; void chemin; void lis; void mel3;
export type {Acteur, Pas};
