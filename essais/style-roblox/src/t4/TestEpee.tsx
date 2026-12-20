// Banc d'essai de l'épée de lumière (`EpeeLumiere`, 17/12/2026) : Milo (tenue paysan) de nuit dans les champs, comme les plans
// 10a/10b de « Le prix de l'ombre ». Quatre plans par variante : naissance, gros plan de lame, visage éclairé de 3/4, coup sur
// l'épouvantail (traînée). Sans props : les trois variantes à la suite (vidéo) ; `liste` [[variante, plan, t], …] = images choisies.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {propsVif} from "./PersoVif4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {MILO} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF} from "./EclRef";
import {LIEUX} from "./Decors4";
import {Champs, LanterneRue5} from "./Ville5";
import {Etincelles5, Eclats5, matFX} from "./FX5";
import {pose} from "./Poses4";
import {VIF} from "./Anim4";
import {Perso4, gros, vif} from "./FlammeBlanche";
import {Epouvantail} from "./ObjetsPrixOmbre";
import {EpeeLumiere, TraineeEpee, VarianteEpee, EpeeMonde, matriceVol, matriceLameDansMain, longueurEpee} from "./EpeeLumiere";

const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const NUIT_CHAMP: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, ciel: [[0, "#01031a"], [0.5, "#050a3a"], [1, "#0e1858"]], hemi: ["#6a78d8", "#10163e", 0.5], brume: ["#080e30", 30, 240], soleil: {c: "#aab8ff", i: 2.8, dir: [-10, 16, 14], ombre: 30}};
const CHAMP0: V3 = [0, 0, 90];
const LANTERNES_CH: {p: V3; ry: number}[] = [{p: [-8, 0, 100], ry: 0}, {p: [9, 0, 107], ry: Math.PI}, {p: [-9, 0, 115], ry: 0}, {p: [8, 0, 122], ry: Math.PI}, {p: [-5, 0, 131], ry: 0}];
const ChampNuit: React.FC<{t: number}> = ({t}) => <><Champs p={CHAMP0} />{LANTERNES_CH.map((l, i) => <LanterneRue5 key={i} p={l.p} ry={l.ry} on={1} t={t} g={i} />)}</>;
const MILO_P: V3 = [0, 0, 100];

type PlanE = {n: string; dur: number; vue: (v: VarianteEpee) => {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number}; sujet: V3; jeu: (t: number, v: VarianteEpee) => React.ReactNode};

// ---------------------------------------------------------------- poses
const T_NAIS = 0.9;
/** naissance : le poing monte sur le côté, l'épée jaillit vers le haut, loin du visage */
const angNais = (t: number): Angles4 => {
	const k = lis(k01(t, 0.15, 0.75)), s = lis(k01(t, T_NAIS - 0.05, T_NAIS + 0.25));
	return {...pose("repos", t), brasD: [mx(10, 96, k) + 8 * s, mx(4, 46, k), mx(10, 46, k), mx(0, -20, k), -14 * s], brasG: [10, 10, 18], taille: [mx(0, -4, k), 0, mx(0, -6, k)], cou: [mx(0, -6, k), mx(0, 22, k), 0]};
};
const propsNais = (t: number): Perso4Props => ({nom: "Mi", ...MILO, pos: MILO_P, lacet: 180, t, ampl: 0.3, a: angNais(t), expr: t < T_NAIS ? "determine" : "colere"});
/** garde : épée verticale devant l'épaule droite */
const angGarde = (t: number): Angles4 => ({...pose("repos", t), brasD: [8, 40, 74, -6, 0], brasG: [12, 8, 20], cou: [4, -14, 0]});
/** coup : armé haut derrière, tranche en diagonale vers le bas, suivi */
const T_COUP = 1.0;
const angCoup = (t: number): Angles4 => {
	const arme = lis(k01(t, 0.1, T_COUP - 0.12)), coup = k01(t, T_COUP - 0.12, T_COUP + 0.08), cc = 1 - Math.pow(1 - coup, 2.4), r = lis(k01(t, T_COUP + 0.3, T_COUP + 0.9));
	const lever = coup > 0 ? mx(160, 28, cc) : mx(40, 160, arme), ecart = coup > 0 ? mx(30, -34, cc) : mx(0, 30, arme), coude = coup > 0 ? mx(50, 6, cc) : mx(60, 50, arme);
	return {...pose("repos", t), brasD: [mx(lever, 40, r * 0.3), mx(ecart, -20, r * 0.3), coude, 0, 0], brasG: [mx(14, 30, cc), mx(8, 20, cc), 40], taille: [mx(-6 * arme, 16, cc), mx(-10 * arme, 14, cc), 0], cou: [mx(0, 10, cc), 0, 0], racine: [0, mx(0, 6, cc), 0]};
};
const COUP_P: V3 = [1.7, 0, 102.4];
const propsCoup = (t: number): Perso4Props => ({nom: "Mi", ...MILO, pos: COUP_P, lacet: -90, t, ampl: 0.3, a: angCoup(t), expr: "colere"});
const main = (p: Perso4Props) => repereMain4(propsVif({...p, humeur: "tendu", parties: VIF.haut}), -1);

const PLANS_E: PlanE[] = [
	{n: "naissance", dur: 2.0, sujet: [0, 4.9, 100], vue: () => gros([1.4, 6.0, 100], 192, 11.5, {fov: 46, flou: 3, pas: 1.0, dy: -1.4}),
		jeu: (t, v) => <Perso4 {...propsNais(t)} humeur="tendu" parties={VIF.haut} objetD={<EpeeLumiere age={t - T_NAIS} t={t} variante={v} angle={30} />} />},
	{n: "gros", dur: 1.4, sujet: [0, 6.6, 100], vue: (v) => {
		const m = main(propsNais(2.2)).multiply(matriceLameDansMain(30)), L = longueurEpee(v);
		const a = new THREE.Vector3(0, L * 0.15, 0).applyMatrix4(m), b = new THREE.Vector3(0, L * 0.75, 0).applyMatrix4(m), c = a.clone().lerp(b, 0.5);
		const cam = c.clone().add(new THREE.Vector3(-2.2, -0.8, -6.2));
		return {de: cam.toArray() as V3, vers: c.toArray() as V3, a: cam.clone().add(new THREE.Vector3(0.3, 0.1, 0.5)).toArray() as V3, aVers: c.clone().add(new THREE.Vector3(0, 0.2, 0)).toArray() as V3, fov: 34, flou: 4};
	},
		jeu: (t, v) => <Perso4 {...propsNais(t + 1.4)} humeur="tendu" parties={VIF.haut} objetD={<EpeeLumiere age={t + 0.5} t={t} variante={v} angle={30} />} />},
	{n: "visage", dur: 1.4, sujet: [0, 4.7, 100], vue: () => gros([0.6, 5.0, 100], 158, 10, {fov: 38, flou: 4, pas: 0.6, dy: -0.4}),
		jeu: (t, v) => <Perso4 nom="Mi" {...MILO} pos={MILO_P} lacet={180} t={t} ampl={0.3} a={angGarde(t)} expr="determine" ouverts humeur="tendu" parties={VIF.souffle} objetD={<EpeeLumiere age={t + 2} t={t} variante={v} angle={0} roule={90} />} />},
	{n: "coup", dur: 2.0, sujet: [0, 4.4, 102.5], vue: () => ({de: [-7.5, 4.2, 89.5], vers: [0, 4.6, 102.6], a: [-7.0, 4.3, 90.3], aVers: [0, 4.6, 102.6], fov: 40, flou: 0}),
		jeu: (t, v) => {
			const cut = k01(t, T_COUP, T_COUP + 0.7);
			return <>
				<Epouvantail p={[-1.8, 0, 102.6]} ry={Math.PI} cut={cut} t={t} />
				<Perso4 {...propsCoup(t)} humeur="tendu" parties={VIF.haut} objetD={<EpeeLumiere age={t + 1.5} t={t} variante={v} angle={30} />} />
				<TraineeEpee histoire={(dt) => main(propsCoup(Math.max(0, t - dt)))} t={t} variante={v} angle={30} />
				{t > T_COUP - 0.02 && <><Etincelles5 p={[-1.2, 4.2, 102.6]} age={t - T_COUP} n={30} vitesse={10} c="#ffe08a" /><Eclats5 p={[-1.2, 4.0, 102.6]} age={t - T_COUP} n={10} vitesse={7} taille={0.16} mat={MAT_ECLAT} /></>}
			</>;
		}},
	{n: "lancee", dur: 1.4, sujet: [0, 5, 100], vue: () => ({de: [3.5, 5.6, 100], vers: [0, 5.6, 105], a: [3.0, 5.7, 100.5], aVers: [-1, 5.8, 107], fov: 50, flou: 0}),
		jeu: (t, v) => {
			const k = k01(t, 0.2, 1.0);
			const m = (tt: number) => matriceVol([6, 4.6, 96], [-8, 6.5, 114], k01(tt, 0.2, 1.0), tt * 300);
			return <>{k > 0 && k < 1 && <><EpeeMonde m={m(t)} age={2} variante={v} cadre="lame" sobre lumiere={30} /><TraineeEpee histoire={(dt) => m(t - dt)} t={t} variante={v} cadre="lame" duree={0.2} /></>}</>;
		}},
];
const MAT_ECLAT = matFX({teintes: ["#ffffff", "#fff0b0", "#ffc040"], coord: "facette", emissif: [2.6, 1.8, 1.3]});
const VARS: VarianteEpee[] = ["cristal", "etoile", "runes"];
const D = PLANS_E.map((p) => Math.round(p.dur * 30)), PAR_VAR = D.reduce((a, b) => a + b, 0);
export const N_TEST_EPEE = PAR_VAR * VARS.length;

const Scene: React.FC<{i: number; t: number; v: VarianteEpee}> = ({i, t, v}) => {
	const pret = usePret4();
	const P = PLANS_E[i], Lx = LIEUX.village, O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const q = P.vue(v), k = vif(t / P.dur);
	const vue: Vue4 = {de: w(q.de), vers: w(q.vers), a: q.a ? w(q.a) : undefined, aVers: q.aVers ? w(q.aVers) : undefined, fov: q.fov, flou: q.flou};
	const sujet = w(P.sujet);
	return <>
		<Cam4 v={vue} k={k} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} cible={sujet.toArray() as V3} sujets={[sujet]} rayon={3} flou={q.flou ?? 0} net={cibleVue(vue, k)} {...NUIT_CHAMP} forcePerso={1.4} etal={{}} />
		<group position={O}><Lx.Comp t={t} /><ChampNuit t={t} />{pret && P.jeu(t, v)}</group>
	</>;
};
export const TestEpee: React.FC<{liste?: [VarianteEpee, string, number][]}> = ({liste}) => {
	const f = useCurrentFrame();
	let v: VarianteEpee, i = 0, t: number;
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; v = e[0]; i = Math.max(0, PLANS_E.findIndex((p) => p.n === e[1])); t = e[2];}
	else {v = VARS[Math.floor(f / PAR_VAR) % VARS.length]; let r = f % PAR_VAR; while (r >= D[i]) {r -= D[i]; i++;} t = r / 30;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene i={i} t={t} v={v} /></ThreeCanvas>
			<div style={{position: "absolute", top: 30, left: 36, fontSize: 56, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill"}}>{v} · {PLANS_E[i].n} {t.toFixed(2)}</div>
		</AbsoluteFill>
	);
};
