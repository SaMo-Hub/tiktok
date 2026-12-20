// « La lanterne noire » partie 1 (a21, 15/12/2026) : épisode complet en style t4, qualité visée : « The Black Orb ».
// Voix : episodes/a21-lanterne-noire (narr = Milo en voix off, mere, come, directrice, nuit). Un plan = {t, lieu, amb, vue, jeu}.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, Chandelier, Lumiere4, Amb4, Post4, SALLE, Salle, V, Vue4, cibleVue, V3} from "./Decor4";
import {COME, DIRECTRICE, ELEVES, GARDE, MERE, MILO} from "./Troupe4";
import {Expr} from "./Visage4";
import {halo} from "./Tex4";
import {Ambiance, Eclairage4} from "./Eclairage4";
import {AnneauImpact, Debris, Eclairs, Etincelles, Feu, FlammeNoire, Glace, Poussiere, Yeux, YeuxFlamme} from "./FX4";
import {BougiesSalle, CH0, Chaise, Chaumiere, EtatLanterne, Lanterne as LanterneObj, PlafondSalle, Quai, Rempart, Rue, Tribune, VIDE0, Vide, posBougie} from "./Lieux4";
import mots from "../../episodes/a21-lanterne-noire/mots.json";
import bouches from "../../episodes/a21-lanterne-noire/bouche.json";

const SLUG = "a21-lanterne-noire";
export const DUREE_LANTERNE = 69.7;
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lerp = THREE.MathUtils.lerp;
const lis = (k: number) => k * k * (3 - 2 * k);

// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
/** Ressort 0 → ~1 (léger dépassement) à partir de l'instant t0. */
const sp = (t: number, t0: number, raideur = 170) => (t < t0 ? 0 : spring({frame: (t - t0) * 30, fps: 30, config: {damping: 9, stiffness: raideur, mass: 0.55}}));
/** Geste franc : courte anticipation (recul de 0,12 s) puis ressort avec dépassement. */
const lev = (t: number, t0: number, raideur = 170) => {
	if (t < t0) return 0;
	const u = t - t0;
	return sp(t, t0 + 0.1, raideur) - (u < 0.12 ? 0.14 * Math.sin((u / 0.12) * Math.PI) : 0);
};
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const pt = (pos: V3, lacet: number, x: number, y: number, z: number): V3 => {const c = Math.cos(rad(lacet)), s = Math.sin(rad(lacet)); return [pos[0] + x * c + z * s, pos[1] + y, pos[2] - x * s + z * c];};
const marche = (t: number, v = 9) => {const s = Math.sin(t * v) * 30; return {jambeD: s, jambeG: -s, brasD: [-s * 0.8, 2] as [number, number], brasG: [s * 0.8, 2] as [number, number]};};

// ---------------------------------------------------------------- distribution
const T = (o: Partial<Tenue4> & Pick<Tenue4, "peau" | "cheveux" | "coiffure" | "habit">): Tenue4 => o as Tenue4;
const GENERAL = T({peau: "#d8a47c", iris: "#7a3a1a", cheveux: "#c9c4be", coiffure: "court", habit: {type: "uniforme", c1: "#b3202a", accent: "#e8b93c", clair: "#f4f0e6", embleme: "flamme"}, col: "#b3202a", cape: "#6a1018", boules: "#e8c45a", etole: "#4a2a1a"});
const CAPITAINE = T({peau: "#f0c6a2", iris: "#2a6ac8", cheveux: "#2a2030", coiffure: "longue", habit: {type: "uniforme", c1: "#23348c", accent: "#e8e8f4", clair: "#f4f0e6", embleme: "goutte"}, col: "#23348c", cape: "#16205a", boules: "#e8e8f4"});
const BALAYEUR = T({peau: "#e3b690", iris: "#5a5a4a", cheveux: "#8a8478", coiffure: "court", habit: {type: "tunique", c1: "#6a6a58", chemise: "#cfc6ac", pantalon: "#4a4438", graine: 5}, echarpe: "#7a5a3a"});

// ---------------------------------------------------------------- types de plan
type Lieu = "salle" | "chaumiere" | "rue" | "rempart" | "quai" | "vide";
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {t: number; lieu: Lieu; amb: Amb4; force?: number | ((t: number) => number); clef?: number; clefC?: string; vue: Vue4; lant?: EtatLanterne; chocs?: number[]; halo?: number; jeu: (c: Ctx) => React.ReactNode; tribune?: number};
const v = (de: V3, vers: V3, o: Partial<Omit<Vue4, "de" | "vers" | "a" | "aVers">> & {a?: V3; aVers?: V3} = {}): Vue4 =>
	({de: V(...de), vers: V(...vers), a: o.a ? V(...o.a) : undefined, aVers: o.aVers ? V(...o.aVers) : undefined, fov: o.fov, flou: o.flou, penche: o.penche, secousse: o.secousse});
/** Gros plan : la caméra est à `d` unités du point visé, côté `az` (degrés, 0 = vers +z), et s'approche de `pas`. À d = 10 et fov 32 la tête occupe ~53 % de la largeur ; épaules et haut du torse visibles. */
const gros = (c: V3, az: number, d = 10, o: {fov?: number; flou?: number; dy?: number; pas?: number; penche?: number} = {}) => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9;
	return v([c[0] + s * d, c[1] + dy, c[2] + co * d], c, {a: [c[0] + s * (d - pas), c[1] + dy, c[2] + co * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche});
};
/** Secousse de caméra qui retombe après chaque choc (instants `chocs`). */
const choc = (t: number, chocs?: number[]) => (chocs ?? []).reduce((s, c) => s + (t >= c ? 0.42 * Math.exp(-(t - c) * 7) : 0), 0);

// ---------------------------------------------------------------- éléments récurrents de la salle
const LAN: V3 = SALLE.orbe;
/** Deux colonnes d'élèves en rangs face à la lanterne. `ex` = bras levés fixes (0…1) ; `onde` = instant où la vague de bras levés démarre (décalée rang par rang). `ecart` = demi-largeur de l'allée. */
const Rangs: React.FC<{t: number; ex?: number; onde?: number; ecart?: number; n?: number}> = ({t, ex = 0, onde, ecart = 6.6, n = 12}) => (
	<>{Array.from({length: n}, (_, i) => {
		const cote = i % 2 ? 1 : -1, rang = Math.floor(i / 2), x = cote * (ecart + (rang % 2) * 1.3), z = 6 - rang * 3.6, e = ELEVES[i % ELEVES.length];
		const l = onde !== undefined ? lev(t, onde + rang * 0.1 + (cote > 0 ? 0.04 : 0), 150) : ex * (0.55 + 0.45 * Math.sin(t * 6.5 + i * 1.7));
		const gai = l > 0.45, saut = gai ? Math.max(0, Math.sin(t * 6.5 + i * 1.7)) * 0.35 * Math.min(1, l) : 0;
		const expr: Expr = gai ? (i % 3 === 0 ? "joie" : i % 3 === 1 ? "surpris" : "sourire") : (["neutre", "calme", "sourire", "neutre", "surpris", "mepris"][i % 6] as Expr);
		return <Perso4 key={i} nom={"R" + i} {...e} pos={[x, saut, z]} lacet={cote > 0 ? -82 : 82} t={t + i * 0.4} expr={expr}
			a={{brasD: [168 * l + 6, 12 + l * 6], brasG: [168 * l * (0.9 + 0.1 * Math.sin(i)) + 4, 12 + l * 6]}} />;
	})}</>
);
const Gardes: React.FC<{t: number}> = ({t}) => (
	<>{[[-13, -2], [13, -2], [-13, 10], [13, 10]].map(([x, z], i) => <Perso4 key={i} nom={"G" + i} {...GARDE} pos={[x, 0, z]} lacet={x > 0 ? -90 : 90} t={t + i} expr="neutre" ampl={0.4} />)}</>
);
const Chandeliers: React.FC<{t: number; lum?: boolean}> = ({t, lum}) => (
	<>{[-1, 1].map((c) => [14, 4, -6].map((z, i) => <Chandelier key={`${c}${z}`} p={[c * 5.2, 0, z]} t={t} g={i + c} lumiere={lum && i === 1 ? 6 : 0} />))}</>
);
/** Élève qui touche la lanterne : côté +1 (x = 2,9, bras D) ou -1 (x = -2,9, bras G). `l` = 0…1 du bras. */
const Toucheur: React.FC<{cote: 1 | -1; tenue: Tenue4; t: number; l: number; expr: Expr; nom: string}> = ({cote, tenue, t, l, expr, nom}) => (
	<Perso4 nom={nom} {...tenue} pos={[cote * 2.9, 0, LAN[2] + 1.5]} lacet={-cote * 90} t={t} expr={expr} a={cote > 0 ? {brasD: [85 * l, 0]} : {brasG: [85 * l, 0]}} />
);

// ---------------------------------------------------------------- bougies : éteintes en vague, rallumées en noir
const dLan = (x: number, z: number) => Math.hypot(x - LAN[0], z - LAN[2]);
const T_VAGUE = 36.95, T_RALLUME = 62.2, FV = 2.6;
const etatBougie = (t: number) => (_i: number, x: number, z: number) => {
	const d = dLan(x, z) / 32;
	if (t >= T_RALLUME) {const s = (t - T_RALLUME - d * 1.9) / 0.22; return s > 0 ? {v: cl(s, 0, 1), noir: true} : {v: 0};}
	return {v: 1 - cl((t - T_VAGUE - d * FV) / 0.14, 0, 1)};
};
/** Lueur du plafond : chaude tant que les bougies brûlent, éteinte pendant la nuit, violette quand elles se rallument en noir. */
const lueurPlafond = (t: number): {lum: number; c: string} => (t < T_VAGUE ? {lum: 1, c: "#ffb060"} : t < T_VAGUE + FV + 0.3 ? {lum: 1 - k01(t, T_VAGUE + 0.3, T_VAGUE + FV + 0.3), c: "#ffb060"} : t < T_RALLUME ? {lum: 0, c: "#ffb060"} : {lum: 0.5 * k01(t, T_RALLUME, T_RALLUME + 2.2), c: "#8a4dff"});
const lanterneGlobale = (t: number): {etat: EtatLanterne; kn: number} => {
	if (t < 25.85) return {etat: "eteinte", kn: 1};
	if (t < 29.5) return {etat: "#ff6a1a", kn: 1};
	if (t < 34.5) return {etat: "eteinte", kn: 1};
	return {etat: "noire", kn: k01(t, 34.5, 35.6)};
};
const forceGlobale = (t: number) => (t < 34.5 ? 1 : t < 36.8 ? lerp(1, 0.4, k01(t, 34.5, 36.8)) : t < 39.6 ? lerp(0.4, 0.12, k01(t, 36.8, 39.6)) : 0.12);

// ---------------------------------------------------------------- repères
const choisir = (dCible: number, autour: V3) => {
	let best = 0, bd = 1e9;
	for (let i = 0; i < 64; i++) {const q = posBougie(i), d = Math.abs(dLan(q[0], q[2]) - dCible) + Math.hypot(q[0] - autour[0], q[2] - autour[2]) * 0.15; if (d < bd) {bd = d; best = i;}}
	return posBougie(best);
};
const BA = choisir(27, [6, 19, 4]) /* s'éteint vers 39,2 */, BB = choisir(10, [-5, 19, -6]), BC = choisir(17, [6, 19, 2]);
const SW: V3 = [599, 0, -2], SWL = 70;
const LAN_CEINT = pt(SW, SWL, 1.25, 0.9, 0.2);
const MERE_P: V3 = [CH0[0], 0.6, -4.7], MILO_C: V3 = [CH0[0] - 4.4, 0, -5.0];
const MERE_T: V3 = [CH0[0], 5.0, -4.7], MILO_T: V3 = [CH0[0] - 4.4, 4.7, -5.0];
const VISE_FACE = (c: V3, lacet: number, d = 10, o = {}) => gros(c, lacet, d, o);

const hook = (t: number, cote: 1 | -1, tenue: Tenue4, expr: Expr, nom: string) => <Toucheur cote={cote} tenue={tenue} t={t} l={1} expr={expr} nom={nom} />;
/** Milo (ou Côme) debout dans le vide + son reflet sur le sol brillant (copie retournée sous le sol translucide). */
const PV: React.FC<{t: number; expr: Expr; lacet?: number; lueur?: boolean; pos?: V3}> = ({t, expr, lacet = 180, lueur, pos = VIDE0}) => (
	<><Perso4 nom="Mi" {...MILO} pos={pos} lacet={lacet} t={t} expr={expr} lueur={lueur} />
		<group position={[0, -0.4, 0]} scale={[1, -1, 1]}><Perso4 nom="Mi" {...MILO} pos={pos} lacet={lacet} t={t} expr={expr} lueur={lueur} /></group></>
);

const PLANS: Plan[] = [
	// ------------------------------------------------ accroche : trois démonstrations
	{t: 0, lieu: "salle", amb: "salle", force: 0.7, lant: "#ff5a1a", chocs: [0.05], vue: v([7, 3.0, 24], [0, 6.5, -8], {a: [4.5, 3.6, 21], aVers: [0, 8, -8], fov: 44, flou: 1}),
		jeu: ({t, d}) => <>{hook(t, 1, ELEVES[0], "joie", "H0")}<Rangs t={t} ex={1} ecart={9} /><Feu p={[0, 6, -8]} age={d + 0.18} dur={0.95} h={12} r={1.7} t={t} seed={1} /><Etincelles p={[0, 8, -8]} age={d + 0.2} /><AnneauImpact p={[0, 0.1, -8]} age={d + 0.1} rayon={13} /></>},
	{t: 0.9, lieu: "salle", amb: "salle", force: 0.7, lant: "#6ac0ff", chocs: [0.95], vue: v([-7, 3.0, 24], [0, 6.4, -8], {a: [-4.5, 3.6, 21], aVers: [0, 7, -8], fov: 44, flou: 1}),
		jeu: ({t, d}) => <>{hook(t, -1, ELEVES[2], "surpris", "H1")}<Rangs t={t} ex={1} ecart={9} /><Glace p={[0, 6.2, -8]} age={d + 0.15} dur={0.8} n={22} taille={5.4} /><AnneauImpact p={[0, 0.1, -8]} age={d + 0.1} rayon={11} couleur="#aee0ff" /></>},
	{t: 1.6, lieu: "salle", amb: "salle", force: 0.7, lant: "#a45cff", chocs: [1.65], vue: v([0, 3, 22], [0, 6.4, -8], {a: [0, 4.6, 19], aVers: [0, 7, -8], fov: 46, flou: 1, penche: 4}),
		jeu: ({t, d}) => <>{hook(t, -1, ELEVES[3], "joie", "H2")}<Rangs t={t} ex={1} ecart={9} /><Eclairs p={[0, 6.2, -8]} age={d + 0.15} dur={0.8} t={t} n={7} longueur={11} /></>},
	{t: 2.3, lieu: "salle", amb: "salle", force: 0.55, lant: "#ff4a1a", vue: v([2.4, 5.2, 7], [0, 4.7, -8], {a: [1.4, 4.9, 4.5], aVers: [0, 4.7, -8], fov: 32, flou: 4}), jeu: () => null},
	{t: 3.1, lieu: "salle", amb: "salle", force: 0.6, lant: "#a45cff", vue: v([0, 24.5, 27], [0, 0, -4], {a: [0, 23, 18], aVers: [0, 0, -6], fov: 62, penche: 6}),
		jeu: ({t, d}) => <><Rangs t={t} ex={1} ecart={9} /><Feu p={[-9, 0, -2]} age={d + 0.2} dur={1.2} h={9} t={t} seed={2} lumiere={50} /><Glace p={[9, 0, -2]} age={d + 0.2} dur={1.2} taille={5} lumiere={45} /><Eclairs p={[0, 0.5, 5]} age={d + 0.2} dur={1.2} t={t} n={6} longueur={9} lumiere={50} /></>},
	{t: 3.9, lieu: "salle", amb: "salle", force: 0.55, lant: "#ff5a1a", vue: v([-9, 3.4, 7], [-1.2, 5.0, -7.3], {a: [-7.5, 4, 5], aVers: [-1.0, 6, -7.5], fov: 38, flou: 2}),
		jeu: ({t, d}) => <>{hook(t, -1, ELEVES[0], "joie", "H3")}<Feu p={[0, 6, -8]} age={d + 0.4} dur={1.8} h={10} r={1.6} t={t} seed={4} /><Etincelles p={[0, 8, -8]} age={d + 0.2} seed={9} /></>},
	{t: 5.2, lieu: "salle", amb: "salle", force: 0.55, lant: "#6ac0ff", vue: v([9, 3.4, 7], [1.2, 5, -7.3], {a: [7.5, 4, 5], aVers: [1, 6.2, -7.5], fov: 38, flou: 2}),
		jeu: ({t, d}) => <>{hook(t, 1, ELEVES[2], "surpris", "H4")}<Glace p={[0, 6.2, -8]} age={d + 0.4} dur={1.8} n={24} taille={5.6} /></>},
	{t: 6.5, lieu: "salle", amb: "salle", force: 0.55, lant: "#a45cff", vue: v([0, 2, 6], [0, 6.2, -8], {a: [0, 3.4, 2], aVers: [0, 7.2, -8], fov: 48, flou: 2, penche: -5}),
		jeu: ({t, d}) => <>{hook(t, -1, ELEVES[3], "joie", "H5")}<Eclairs p={[0, 6.2, -8]} age={d + 0.3} dur={1.7} t={t} n={8} longueur={12} /></>},
	// ------------------------------------------------ les métiers (extérieurs : plan moyen, trois quarts, effet au premier plan)
	{t: 7.9, lieu: "rempart", amb: "or", chocs: [8.05], vue: v([902, 3.4, 20], [902.2, 4.8, 2.5], {a: [902.4, 3.8, 17], aVers: [902.3, 5.2, 2.5], fov: 42, flou: 1}),
		jeu: ({t, d}) => <>
			<Perso4 nom="Gen" {...GENERAL} pos={[900, 0, 2]} lacet={25} t={t} expr="determine" a={{brasG: [158 * lev(t, 8.0), 8], brasD: [34 * lev(t, 8.0), 6], buste: [0, 0]}} incline={[0, -6 * lev(t, 8.0)]} />
			{[[-6, 0.5], [-9, 3.5]].map(([x, z], i) => <Perso4 key={i} nom={"S" + i} {...GARDE} pos={[900 + x, 0, z]} lacet={25} t={t + i} expr="neutre" ampl={0.4} />)}
			<Feu p={[904.3, 0, 4.2]} age={d + 0.3} dur={1.7} h={11} r={1.7} t={t} seed={5} lumiere={55} /></>},
	{t: 9.3, lieu: "quai", amb: "or", chocs: [9.45], vue: v([1198.6, 4.8, 20], [1198.4, 5.4, 2.5], {a: [1198.6, 5.2, 17], aVers: [1198.2, 5.8, 2.5], fov: 42, flou: 1}),
		jeu: ({t, d}) => <>
			<Perso4 nom="Cap" {...CAPITAINE} pos={[1200, 1.1, 2]} lacet={-25} t={t} expr="determine" a={{brasD: [158 * lev(t, 9.4), 8], brasG: [34 * lev(t, 9.4), 6]}} incline={[0, 6 * lev(t, 9.4)]} />
			<Glace p={[1196.4, 1.3, 4.2]} age={d + 0.3} dur={1.6} n={24} taille={4.6} /></>},
	{t: 10.9, lieu: "rue", amb: "or", vue: v([608, 3.4, 12], [599, 3.2, -2], {a: [604.5, 3.5, 7], aVers: [599.5, 3.2, -2], fov: 34, flou: 1}),
		jeu: ({t}) => <>
			<Perso4 nom="Bal" {...BALAYEUR} pos={SW} lacet={SWL} t={t} expr="triste" a={{cou: [18, 0, 0], brasD: [30 + Math.sin(t * 3.4) * 12, 4], brasG: [26 + Math.sin(t * 3.4) * 12, 4], buste: [8, 0]}} />
			<group position={pt(SW, SWL, -0.6, 0, 2.3)} rotation={[0, rad(SWL), rad(-10)]}><mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.1, 0.1, 5.4, 6]} /><meshStandardMaterial color="#6a4a2a" roughness={0.9} /></mesh><mesh position={[0, 0.3, 0]} scale={[0.8, 0.9, 0.5]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#c9a45a" roughness={1} /></mesh></group>
			<LanterneObj p={LAN_CEINT} etat="eteinte" t={t} echelle={0.17} /></>},
	{t: 12.5, lieu: "rue", amb: "or", vue: v([602.4, 3.6, 8], [599.5, 3.6, -8], {a: [602.0, 4.4, 6], aVers: [599.5, 3.6, -9], fov: 38, flou: 1}),
		jeu: ({t, d}) => {const z = mx(-3, -9.5, lis(k01(d, 0, 1.2))), pos: V3 = [599.5, 0, z], ceint = pt(pos, 180, 1.25, 0.95, 0.15);
			return <><Perso4 nom="Bal" {...BALAYEUR} pos={pos} lacet={180} t={t} expr="triste" a={{...marche(t, 6), cou: [14, 0, 0], buste: [6, 0]}} />
				<LanterneObj p={ceint} etat="eteinte" t={t} echelle={0.3} /></>;}},
	// ------------------------------------------------ la chaumière
	{t: 13.7, lieu: "chaumiere", amb: "chaumiere", clef: 0.8, clefC: "#ffd2a8", vue: v([CH0[0] - 1.0, 5.4, 7.6], [CH0[0] - 1.6, 4.2, -4.5], {a: [CH0[0] - 0.6, 5.2, 5.4], aVers: [CH0[0] - 1.6, 4.4, -4.5], fov: 62, flou: 0}),
		jeu: ({t}) => <><MereCoud t={t} /><MiloVeille t={t} expr="calme" /></>},
	{t: 15.4, lieu: "chaumiere", amb: "chaumiere", clef: 1.0, clefC: "#ffeedd", vue: gros(MERE_T, -22, 12.5, {flou: 3, fov: 27, dy: 0.9}),
		jeu: ({t}) => <><MereCoud t={t} /><MiloVeille t={t} expr="calme" /></>},
	{t: 17.7, lieu: "chaumiere", amb: "chaumiere", clef: 1.0, clefC: "#ffeedd", vue: gros(MILO_T, 38, 12.5, {flou: 4, fov: 27, dy: 1.0}),
		jeu: ({t}) => <><MereCoud t={t} /><MiloVeille t={t} expr="triste" /></>},
	{t: 18.9, lieu: "chaumiere", amb: "chaumiere", clef: 1.0, clefC: "#ffeedd", vue: gros([CH0[0], 5.1, -4.7], 16, 12.5, {flou: 4, fov: 27, dy: 0.8}),
		jeu: ({t}) => <><MereCoud t={t} parle expr={t > 20.7 ? "joie" : "sourire"} /><MiloVeille t={t} expr="calme" /></>},
	{t: 20.5, lieu: "chaumiere", amb: "chaumiere", clef: 1.0, clefC: "#ffeedd", vue: gros(MILO_T, 46, 12.5, {flou: 5, penche: -3, fov: 27, dy: 1.0}),
		jeu: ({t}) => <><MereCoud t={t} expr="joie" /><MiloVeille t={t} expr="joie" /></>},
	// ------------------------------------------------ la grande salle : Côme
	{t: 22.0, lieu: "salle", amb: "salle", force: 0.85, vue: v([0, 3.4, 27], [0, 6, -6], {a: [0, 14, 31], aVers: [0, 9, -8], fov: 48, flou: 0}), tribune: 0,
		jeu: ({t}) => <><Rangs t={t} /><Gardes t={t} /><Chandeliers t={t} /><Perso4 nom="Dir" {...DIRECTRICE} pos={[2.4, 1, -29]} lacet={0} t={t} expr="calme" /><Perso4 nom="Mi" {...MILO} pos={[-0.4, 0, 8]} lacet={180} t={t} expr="neutre" /></>},
	{t: 24.1, lieu: "salle", amb: "salle", force: 0.85, vue: v([4.6, 2.6, -11.8], [1.4, 4.5, 2], {a: [3.8, 2.9, -10.6], aVers: [1.4, 4.5, 0], fov: 38, flou: 1}),
		jeu: ({t, d}) => <><Rangs t={t} ecart={10} /><Perso4 nom="Come" {...COME} pos={[mx(1.8, 2.9, lis(k01(d, 0, 1.25))), 0, mx(4, -4.4, lis(k01(d, 0, 1.25)))]} lacet={180} t={t} expr="sourire" a={d > 1.2 ? {} : marche(t, 11)} /></>},
	{t: 25.4, lieu: "salle", amb: "salle", force: 0.85, vue: v([-6.9, 4.5, 8.3], [1.5, 4.3, -7.3], {a: [-6.3, 4.5, 7.3], aVers: [1.4, 4.3, -7.3], fov: 36, flou: 1}),
		jeu: ({t}) => <><Rangs t={t} ecart={10} /><Perso4 nom="Come" {...COME} pos={[2.9, 0, -6.5]} lacet={-90} t={t} expr="determine" a={{brasD: [mx(40, 86, lev(t, 25.5)), 0]}} /></>},
	{t: 26.4, lieu: "salle", amb: "salle", halo: 0.45, force: 0.8, lant: "#ff5a1a", chocs: [26.4], vue: v([0, 1.4, 9], [0, 9, -8], {a: [0, 2.2, 6], aVers: [0, 13, -8], fov: 62, flou: 0}),
		jeu: ({t}) => <><Rangs t={t} onde={26.5} /><Perso4 nom="Come" {...COME} pos={[2.9, 0, -6.5]} lacet={-90} t={t} expr="joie" a={{brasD: [86, 0]}} /></>},
	{t: 27.3, lieu: "salle", amb: "salle", halo: 0.45, force: 0.8, vue: v([-7, 2.4, 9], [3, 5.4, -5], {a: [-4, 3.2, 6], aVers: [2, 7, -7], fov: 48, flou: 1}),
		jeu: ({t}) => <><Rangs t={t} onde={26.5} /><Perso4 nom="Come" {...COME} pos={[2.9, 0, -6.5]} lacet={-90} t={t} expr="joie" a={{brasD: [86, 0]}} /></>},
	{t: 28.3, lieu: "salle", amb: "salle", halo: 0.45, force: 0.8, vue: v([0.2, 1.8, 5.5], [2.8, 4.8, -6.5], {a: [0.8, 2.2, 4.4], aVers: [2.8, 5.4, -6.5], fov: 40, flou: 3, penche: 5}),
		jeu: ({t, d}) => <Perso4 nom="Come" {...COME} pos={[2.9, 0, -6.5]} lacet={mx(-90, -12, lis(k01(d, 0, 0.35)))} t={t} expr="joie" a={{brasD: [168 * lev(t, 28.35), 10], brasG: [20, 12], cou: [-8, 0, 0]}} incline={[-4, 0]} />},
	{t: 29.6, lieu: "salle", amb: "salle", force: 0.85, chocs: [29.95], vue: v([5.8, 3.3, 16], [0.4, 3.8, 0], {a: [4.4, 3.4, 14.5], aVers: [0.3, 3.8, 0], fov: 44, flou: 1}),
		jeu: ({t, d}) => {const u = lis(k01(d, 0, 0.45)), s = lev(t, 29.9);
			return <><Rangs t={t} />
			<Perso4 nom="Mi" {...MILO} pos={[mx(0, -1.7, Math.min(1, s)), 0, 0.3]} lacet={180} t={t} expr={s > 0.1 ? "surpris" : "neutre"} incline={[s * 14, s * 18]} roulis={-s * 8} a={{brasD: [s * 28, 14], brasG: [s * 38, 14], jambeD: s * 12, jambeG: -s * 8}} />
			<Perso4 nom="Come" {...COME} pos={[mx(2.9, 0.9, u), 0, mx(-2.5, 1.5, u)]} lacet={mx(10, 0, u)} t={t} expr="mepris" a={{...(d < 0.45 ? marche(t, 12) : {}), brasD: d < 0.2 ? [0, 2] : [mx(10, 104, lev(t, 29.8, 220)), 20]}} /></>;}},
	{t: 30.8, lieu: "salle", amb: "salle", force: 0.85, vue: gros([1.0, 4.2, 1.4], -8, 10, {dy: -1.3, flou: 4, penche: 6}),
		jeu: ({t}) => <Perso4 nom="Come" {...COME} pos={[1.0, 0, 1.4]} lacet={-8} t={t} expr="mepris" parle={en("come", t)} a={{brasD: [8, 12], brasG: [8, 12], cou: [-6, 0, 4]}} />},
	// ------------------------------------------------ la flamme noire
	{t: 32.0, lieu: "salle", amb: "salle", force: 0.85, vue: v([6.9, 4.5, 8.3], [-1.5, 4.3, -7.3], {a: [6.3, 4.5, 7.3], aVers: [-1.4, 4.3, -7.3], fov: 36, flou: 1}),
		jeu: ({t}) => <><Rangs t={t} ecart={10} /><Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="determine" a={{brasG: [86 * lev(t, 32.1), 0]}} /></>},
	{t: 33.4, lieu: "salle", amb: "salle", force: 0.9, vue: v([4.6, 4.7, 4.2], [-1.9, 4.5, -7.3], {a: [4.1, 4.7, 3.2], aVers: [-1.8, 4.5, -7.3], fov: 34, flou: 2}),
		jeu: ({t}) => <Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="surpris" a={{brasG: [86, 0]}} />},
	{t: 34.5, lieu: "salle", amb: "salle", force: forceGlobale, vue: v([0, 4.4, 0], [0, 4.0, -8], {a: [0, 4.7, -2.4], aVers: [0, 4.0, -8], fov: 32, flou: 3}),
		jeu: ({t}) => <Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="peur" a={{brasG: [86, 0]}} />},
	{t: 35.6, lieu: "salle", amb: "salle", force: forceGlobale, vue: gros([-2.9, 4.3, -6.5], 60, 10, {flou: 4}),
		jeu: ({t}) => <Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="peur" a={{brasG: [86, 0]}} />},
	{t: 36.85, lieu: "salle", amb: "salle", force: forceGlobale, vue: v([0, 21, 38], [0, 13, -8], {a: [0, 23, 29], aVers: [0, 12, -8], fov: 58, flou: 0, penche: 5}), tribune: 0,
		jeu: ({t}) => <><Rangs t={t} ex={0} /><Gardes t={t} /><Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="peur" a={{brasG: [86, 0]}} /></>},
	{t: 38.4, lieu: "salle", amb: "salleNuit", force: 1, vue: v([BA[0] - 1.6, BA[1] + 0.9, BA[2] + 4.6], [BA[0], BA[1] + 0.5, BA[2]], {a: [BA[0] - 1.1, BA[1] + 0.7, BA[2] + 3.4], aVers: [BA[0], BA[1] + 0.5, BA[2]], fov: 30, flou: 5}), jeu: () => null},
	{t: 39.8, lieu: "salle", amb: "salleNuit", force: 1, clef: 1.1, vue: v([1, 3.4, 13], [7, 4.5, 2], {a: [2, 3.6, 11], aVers: [7, 4.6, 1], fov: 46, flou: 2}),
		jeu: ({t}) => <Rires t={t} />},
	{t: 41.4, lieu: "salle", amb: "salleNuit", force: 1, clef: 0.8, vue: v([3.4, 3.2, 3.6], [-1, 4.3, -7], {a: [2.6, 3.8, 1.2], aVers: [-1, 4.6, -7], fov: 40, flou: 2, penche: -4}),
		jeu: ({t}) => <><Rires t={t} /><Perso4 nom="Mi" {...MILO} pos={[-2.9, 0, -6.5]} lacet={90} t={t} expr="triste" a={{brasG: [20, 6], cou: [14, 0, 0]}} /></>},
	{t: 42.7, lieu: "salle", amb: "salleNuit", force: 1, clef: 1.3, vue: gros([5, 4.7, -9.5], 14, 12.5, {flou: 5, pas: 1.4}),
		jeu: ({t}) => <Perso4 nom="Dir" {...DIRECTRICE} pos={[5, 0, -9.5]} lacet={0} t={t} expr="mepris" parle={en("directrice", t)} />},
	{t: 44.8, lieu: "vide", amb: "vide", vue: v([VIDE0[0] + 6, 3, 20], [VIDE0[0], 3, 0]), jeu: () => null},
	// ------------------------------------------------ le vide
	{t: 45.2, lieu: "vide", amb: "vide", vue: v([VIDE0[0] + 8, 3.2, 15], [VIDE0[0], 3.8, 0], {a: [VIDE0[0] + 6, 7, 19], aVers: [VIDE0[0], 3.4, 0], fov: 40, flou: 0}),
		jeu: ({t}) => <PV t={t} expr="peur" lacet={0} />},
	{t: 46.6, lieu: "vide", amb: "vide", vue: v([VIDE0[0] + 2.4, 4.6, 17], [VIDE0[0], 5, -14], {a: [VIDE0[0] + 1.4, 4.8, 13.5], aVers: [VIDE0[0], 5.2, -14], fov: 44, flou: 2}),
		jeu: ({t}) => <PV t={t} expr="peur" />},
	{t: 48.6, lieu: "vide", amb: "vide", clef: 0.8, clefC: "#b8c8ff", vue: v([VIDE0[0] + 1.6, 3.9, -9.5], [VIDE0[0], 4.2, 0], {a: [VIDE0[0] + 1.0, 3.9, -7.8], aVers: [VIDE0[0], 4.3, 0], fov: 36, flou: 2}),
		jeu: ({t}) => <><PV t={t} expr="surpris" /><pointLight position={[VIDE0[0] + 0.5, 6.5, 3.5]} color="#ff7ae0" intensity={90} distance={26} decay={1.6} /></>},
	{t: 50.0, lieu: "vide", amb: "vide", vue: v([VIDE0[0] + 17, 6, 15], [VIDE0[0], 6, 0], {a: [VIDE0[0] + 4, 6.5, 18.5], aVers: [VIDE0[0], 6, 0], fov: 46, flou: 1}),
		jeu: ({t}) => <PV t={t} expr="peur" lacet={170} />},
	{t: 50.8, lieu: "vide", amb: "vide", chocs: [51.0], vue: v([VIDE0[0] + 2, 2.0, 16], [VIDE0[0], 14, -34], {a: [VIDE0[0] + 6, 8, 28], aVers: [VIDE0[0], 22, -34], fov: 60, flou: 0}),
		jeu: ({t}) => <PV t={t} expr="surpris" />},
	{t: 53.0, lieu: "vide", amb: "vide", clef: 0.7, clefC: "#b8c8ff", vue: gros([VIDE0[0], 4.3, VIDE0[2]], 165, 10, {flou: 5}),
		jeu: ({t}) => <PV t={t} expr="surpris" />},
	{t: 55.3, lieu: "vide", amb: "vide", vue: v([VIDE0[0] - 14, 3, 8], [VIDE0[0], 14, -34], {a: [VIDE0[0] - 8, 22, 12], aVers: [VIDE0[0], 24, -34], fov: 60, flou: 0}),
		jeu: ({t}) => <PV t={t} expr="determine" />},
	{t: 57.0, lieu: "vide", amb: "vide", clef: 0.7, clefC: "#b8c8ff", vue: gros([VIDE0[0], 4.5, VIDE0[2]], 200, 10, {dy: -0.8, flou: 5}),
		jeu: ({t}) => <PV t={t} expr="determine" lueur />},
	// ------------------------------------------------ retour dans la salle
	{t: 58.6, lieu: "salle", amb: "salleNuit", force: 1, clef: 1.3, vue: v([0, 3.6, 27], [0, 4, 5], {a: [0, 3.8, 29], aVers: [0, 4, 8], fov: 44, flou: 0}),
		jeu: ({t, d}) => <Traine t={t} z={mx(3, 8.5, d / 1.2)} />},
	{t: 59.8, lieu: "salle", amb: "salleNuit", force: 1, clef: 1.3, vue: v([-9, 3.6, 26], [0, 4, 11], {a: [-7, 3.8, 29], aVers: [0, 4, 15], fov: 44, flou: 0}),
		jeu: ({t, d}) => <><Rires t={t} /><Traine t={t} z={mx(8.5, 15, d / 1.4)} /></>},
	{t: 61.2, lieu: "salle", amb: "salleNuit", force: 1, clef: 1.4, chocs: [62.4], vue: v([19.3, 3.4, 10.1], [8, 2.8, 6], {a: [18.0, 3.4, 9.0], aVers: [6.6, 1.8, 3.0], fov: 42, flou: 1}),
		jeu: ({t}) => {const kf = k01(t, 62.15, 62.4), tombe = t > 62.3, b = 96 * kf * kf + (t > 62.4 ? 4 * Math.exp(-(t - 62.4) * 9) * Math.sin((t - 62.4) * 28) : 0) - (t > 61.85 && t < 62.15 ? 5 * Math.sin(((t - 61.85) / 0.3) * Math.PI) : 0);
			return <><Chaise p={[8, 0, 6]} ry={rad(35)} bascule={b}>
				<Perso4 nom="Come" {...COME} pos={[0, 0.66, 0.1]} lacet={0} t={t} expr={tombe ? "vide" : "joie"} roulis={t < 62.15 ? Math.sin(t * 13) * 4 : 0} a={{jambeD: -90, jambeG: -90, brasD: [50 + (t > 62.1 ? 70 : 0), 6], brasG: [50 + (t > 62.1 ? 70 : 0), 6]}} incline={[-4, 0]} /></Chaise>
				<Poussiere p={[4.6, 0.2, 3.0]} age={t - 62.4} n={10} rayon={3.5} dur={1.6} taille={0.9} /></>;}},
	{t: 62.8, lieu: "salle", amb: "salleNuit", force: 1, vue: v([BB[0] + 1.2, BB[1] + 0.9, BB[2] + 4.2], [BB[0], BB[1] + 0.5, BB[2]], {a: [BB[0] + 0.8, BB[1] + 0.7, BB[2] + 3.0], aVers: [BB[0], BB[1] + 0.5, BB[2]], fov: 30, flou: 5}), jeu: () => <pointLight position={[BB[0], BB[1] + 1.1, BB[2] + 0.6]} color="#8a4dff" intensity={5} distance={7} decay={1.6} />},
	{t: 63.8, lieu: "salle", amb: "salleNuit", force: 1, vue: v([BC[0] + 1.5, BC[1] + 0.3, BC[2] + 4.0], [BC[0], BC[1] + 0.5, BC[2]], {a: [BC[0] + 1.0, BC[1] + 0.6, BC[2] + 3.0], aVers: [BC[0], BC[1] + 0.5, BC[2]], fov: 30, flou: 5}), jeu: () => null},
	{t: 64.7, lieu: "salle", amb: "salleNuit", force: 1, clef: 0.6, vue: v([-8, 19, 31], [0, 12, -8], {a: [-4, 20, 25], aVers: [0, 12, -8], fov: 60, flou: 0, penche: -4}), tribune: 0,
		jeu: ({t}) => <Rires t={t} />},
	{t: 65.6, lieu: "salle", amb: "salleNuit", force: 1, clef: 0.8, vue: v([0, 0.3, 21], [0, 13, 0], {a: [0, 2, 19.5], aVers: [0, 13.8, 0], fov: 70, flou: 1}),
		jeu: ({t, d}) => <><Perso4 nom="Mi" {...MILO} pos={[0, 0, 8.6]} lacet={0} t={t} expr="determine" /><Ombre t={t} k={lis(k01(d, 0.05, 1.0))} pos={[0, 0, 6.2]} /></>},
	{t: 66.7, lieu: "salle", amb: "salleNuit", force: 1, clef: 0.9, vue: v([0, 0.3, 21], [0, 13.8, 0], {a: [0, 3.0, 19.5], aVers: [0, 14.8, 0], fov: 70, flou: 1}),
		jeu: ({t}) => <><Perso4 nom="Mi" {...MILO} pos={[0, 0, 8.6]} lacet={0} t={t} expr="determine" lueur /><pointLight position={[1.5, 5.5, 12]} color="#ff9ae8" intensity={14} distance={14} decay={1.6} /><Ombre t={t} k={1} pos={[0, 0, 6.2]} /></>},
];

// ---------------------------------------------------------------- acteurs réutilisés
const MereCoud: React.FC<{t: number; parle?: boolean; expr?: Expr}> = ({t, parle, expr = "calme"}) => {
	const coud = Math.sin(t * 5.2) * 6;
	return <Perso4 nom="Mere" {...MERE} pos={MERE_P} lacet={0} t={t} expr={expr} parle={parle ? en("mere", t) : 0}
		a={{jambeD: -90, jambeG: -90, brasD: [36 + coud, 4], brasG: [40 - coud, -4], cou: parle ? [-4, 0, 3] : [24, 0, 0], buste: [4, 0]}} />;
};
const MiloVeille: React.FC<{t: number; expr: Expr}> = ({t, expr}) => <Perso4 nom="Milo" {...MILO} pos={MILO_C} lacet={80} t={t} expr={expr} regard={[1, 0]} a={{cou: [4, 0, 0]}} />;
/** Foule qui rit dans la pénombre : élèves en rangs. */
const Rires: React.FC<{t: number}> = ({t}) => (
	<>{Array.from({length: 12}, (_, i) => {
		const cote = i % 2 ? 1 : -1, rang = Math.floor(i / 2), e = ELEVES[i % ELEVES.length], r = Math.sin(t * 11 + i * 1.3);
		return <Perso4 key={i} nom={"R" + i} {...e} pos={[cote * (6.6 + (rang % 2) * 1.3), 0, 6 - rang * 3.6]} lacet={cote > 0 ? -70 : 70} t={t + i} expr={i % 3 ? "joie" : "mepris"} incline={[10 + r * 6, 0]} a={{brasD: [30 + r * 12, 8], brasG: [30 - r * 12, 8], cou: [-6, 0, 0]}} />;
	})}</>
);
/** Les gardes tirent Milo par les bras vers la porte (+z). */
const Traine: React.FC<{t: number; z: number}> = ({t, z}) => {
	const m = Math.sin(t * 8) * 18;
	return <>
		<Perso4 nom="Mi" {...MILO} pos={[0, 0, z]} lacet={0} t={t} expr="peur" incline={[-14, 0]} a={{brasD: [8, 70], brasG: [8, 70], jambeD: -m * 0.5 - 12, jambeG: m * 0.5 - 12}} />
		{[-1, 1].map((c) => <Perso4 key={c} nom={"Gg" + c} {...GARDE} pos={[c * 3.4, 0, z + 0.4]} lacet={c * -6} t={t} expr="neutre" a={{...marche(t, 8), brasD: c < 0 ? [10, 20] : [20, -50], brasG: c < 0 ? [20, -50] : [10, 20]}} />)}
	</>;
};
/** Ombre géante de Milo : vrai personnage R6 en silhouette (×3,2), mêmes mèches, bras écartés en croix levés à 25°, yeux blancs en amande inclinés, sourire en dents de scie, couronne de 9 flammes noires à liseré violet. */
const AM = (() => {const s = new THREE.Shape(); s.moveTo(-1, 0); s.quadraticCurveTo(0, 0.95, 1, 0); s.quadraticCurveTo(0, -0.7, -1, 0); return new THREE.ShapeGeometry(s, 10);})();
const matBlanc = new THREE.MeshBasicMaterial({color: new THREE.Color(3.4, 3.4, 3.6), toneMapped: false, side: THREE.DoubleSide});
const Ombre: React.FC<{t: number; k: number; pos: V3}> = ({t, k, pos}) => {
	const e = 3.2 * (0.35 + 0.65 * k);
	const dents = Array.from({length: 9}, (_, i) => i);
	return (
		<group>
			<sprite position={[pos[0], 12, pos[2] - 7]} scale={[80, 80, 1]}><spriteMaterial map={halo()} color="#9a55ff" transparent opacity={0.85 * k} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
			<pointLight position={[0, 13, pos[2] - 9]} color="#8a4dff" intensity={220 * k} distance={60} decay={1.4} />
			<pointLight position={[-14, 9, pos[2] - 3]} color="#c05aff" intensity={70 * k} distance={40} decay={1.4} />
			<pointLight position={[14, 9, pos[2] - 3]} color="#c05aff" intensity={70 * k} distance={40} decay={1.4} />
			<group position={pos} scale={e}>
				<Perso4 nom="Ombre" {...MILO} silhouette pos={[0, 0, 0]} lacet={0} t={t} ampl={0} expr="neutre" a={{brasD: [0, 115], brasG: [0, 115], jambeD: 4, jambeG: -4}} />
				<group position={[0, 4.62, 0.64]}>
					{[-1, 1].map((c) => <mesh key={c} geometry={AM} material={matBlanc} position={[c * 0.27, 0.05, 0]} rotation={[0, 0, c * 0.4]} scale={[0.22, 0.13, 1]} />)}
					{dents.map((i) => <mesh key={i} material={matBlanc} position={[(i - 4) * 0.085, -0.27 + (i - 4) * (i - 4) * 0.007, 0]} rotation={[0, 0, Math.PI]} scale={[0.045, 0.1, 0.045]}><coneGeometry args={[1, 1, 3]} /></mesh>)}
				</group>
				{Array.from({length: 9}, (_, i) => {const a = ((i - 4) / 4) * Math.PI * 0.46; return <FlammeNoire key={i} p={[Math.sin(a) * 0.78, 5.25 + Math.cos(a) * 0.22, -0.05]} h={1.5 + (i % 3) * 0.45} r={0.34} t={t} n={5} seed={i + 2} lumiere={i === 4 ? 14 : 0} />;})}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- scène
/** `--props='{"lumiere":"v2"}'` : rend l'épisode avec Eclairage4 (lumière t4 v2) au lieu de Lumiere4 + Post4 (rendu d'origine par défaut). */
const estV2 = () => (getInputProps() as {lumiere?: string}).lumiere === "v2";
const AMB_V2: Record<Amb4, Ambiance> = {salle: "salle", chaumiere: "bougies", jour: "jour", or: "jour", nuit: "nuit", salleNuit: "nuit", vide: "vide"};
const Scene: React.FC<{t: number}> = ({t: tt}) => {
	const pret = usePret4(), V2 = estV2();
	const t = Math.min(tt, DUREE_LANTERNE - 0.05);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : DUREE_LANTERNE, d = t - p.t, k = d / (fin - p.t);
	const ctx: Ctx = {t, d, k, dur: fin - p.t};
	const lg = lanterneGlobale(t), etat = p.lant ?? lg.etat, kn = p.lant ? 1 : lg.kn;
	const force = typeof p.force === "function" ? p.force(t) : p.force ?? 1;
	const cible = p.lieu === "chaumiere" ? V(CH0[0], 3, -2) : p.lieu === "rue" ? V(600, 0, -2) : p.lieu === "rempart" ? V(900, 0, 0) : p.lieu === "quai" ? V(1200, 0, 0) : p.lieu === "vide" ? V(VIDE0[0], 0, 0) : V(0, 0, -4);
	const vue: Vue4 = {...p.vue, secousse: (p.vue.secousse ?? 0) + choc(t, p.chocs)};
	const cam = cibleVue(vue, k), clef = p.clef ?? (p.amb === "salleNuit" ? 1.0 : 0), lp = lueurPlafond(t);
	return (<>
		<Cam4 v={vue} k={k} t={t} />
		{V2 ? <Eclairage4 amb={AMB_V2[p.amb]} cible={cible.toArray() as V3} force={force} sujets={[cam]} rayon={(p.vue.fov ?? 40) > 40 ? 4 : 2.8} flou={p.vue.flou ?? 0} net={cam} etal={p.halo ? {halo: p.halo} : undefined} /> : <Lumiere4 amb={p.amb} cible={cible.toArray() as V3} force={force} />}
		{!V2 && clef ? <pointLight position={p.vue.de.clone().lerp(p.vue.a ?? p.vue.de, k).toArray()} color={p.clefC ?? "#a8b8ff"} intensity={clef} distance={0} decay={0} /> : null}
		{p.lieu === "salle" && <>
			<Salle t={t} bougies={0} />
			<PlafondSalle lum={lp.lum} couleur={lp.c} />
			<BougiesSalle t={t} etat={etatBougie(t)} />
			<LanterneObj etat={etat} t={t} force={force > 0.5 ? 1 : 0.8} kNoire={kn} />
			{p.tribune !== undefined && <><Tribune p={[-12, 0, -6]} ry={Math.PI / 2} t={t} exalte={t > 26.4 && t < 29.5 ? 1 : 0} seed={1} /><Tribune p={[12, 0, -6]} ry={-Math.PI / 2} t={t} exalte={t > 26.4 && t < 29.5 ? 1 : 0} seed={2} /></>}
			{t >= 26.4 && t < 30 && <><Feu p={[0, 6, -8]} age={t - 26.4} dur={2.9} h={19} r={2.4} t={t} lumiere={42} seed={7} />
				<Debris p={[0, 3, -8]} age={t - 26.45} n={18} /><Poussiere p={[0, 0, -8]} age={t - 26.5} n={12} rayon={7} dur={2.2} /><Etincelles p={[0, 7, -8]} age={t - 26.6} n={36} zone={9} />
				<AnneauImpact p={[0, 0.1, -8]} age={t - 26.4} rayon={16} /><AnneauImpact p={[0, 0.1, -8]} age={t - 26.65} rayon={11} dur={0.6} /></>}
		</>}
		{p.lieu === "chaumiere" && <Chaumiere t={t} lumiere={9} />}
		{p.lieu === "rue" && <Rue t={t} />}
		{p.lieu === "rempart" && <Rempart />}
		{p.lieu === "quai" && <Quai t={t} />}
		{p.lieu === "vide" && <>
			<Vide t={t} />
			<Yeux centre={[VIDE0[0], 0, VIDE0[2]]} age={t - 48.5} n={38} etale={2.2} />
			{t >= 50.8 && <>
				<FlammeNoire p={[VIDE0[0], 0, -34]} h={40} r={9} n={15} t={t} k={Math.min(1, sp(t, 50.8, 40)) * 0.98} lumiere={110} yeux seed={11} />
				<YeuxFlamme p={[VIDE0[0], 0, -34]} r={9} h={40} age={t - 51.6} n={14} />
				<group scale={[1, -1, 1]}><FlammeNoire p={[VIDE0[0], 0, -34]} h={40} r={9} n={15} t={t} k={Math.min(1, sp(t, 50.8, 40)) * 0.98} lumiere={0} seed={11} /></group>
			</>}
		</>}
		{pret && p.jeu(ctx)}
		{!V2 && <Post4 cible={cam} flou={p.vue.flou ?? 0} halo={p.halo ?? 1} sombre={p.lieu === "salle" && p.amb === "salleNuit" ? 0.6 : 0.5} />}
	</>);
};

// ---------------------------------------------------------------- sous-titres : un ou deux mots à la fois
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/^rouge/i, "#ff6a4a"], [/^bleu/i, "#6ab4ff"], [/^violet/i, "#c08aff"], [/lanterne|flamme|noir|ombre|vide|yeux|feu|glace|foudre/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1160}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const T_CARTON = 67.75;
const Noir: React.FC<{t: number}> = ({t}) => (t >= 44.8 && t < 45.2 ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null);
const Carton: React.FC<{t: number}> = ({t}) => {
	if (t < T_CARTON) return null;
	const ligne = (txt: string, t0: number, taille: number, top: number) => {
		const s = interpolate(spring({frame: Math.round((t - t0) * 30), fps: 30, config: {damping: 11, stiffness: 230, mass: 0.5}}), [0, 1], [0.4, 1]);
		return <div style={{position: "absolute", top, width: 1080, textAlign: "center", transform: `scale(${s}) rotate(${-3}deg)`, fontFamily: "Outfit", fontWeight: 900, fontSize: taille, color: "#ffd93b", WebkitTextStroke: "13px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.4)", opacity: t >= t0 ? 1 : 0}}>{txt}</div>;
	};
	return <AbsoluteFill>{ligne("À SUIVRE", T_CARTON, 100, 880)}{ligne("PARTIE 2", T_CARTON + 0.18, 70, 975)}{ligne("LE TOURNOI", T_CARTON + 0.36, 86, 1045)}</AbsoluteFill>;
};

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}}>
		<Scene t={t} />
	</ThreeCanvas>
);
/** Bruitages : on garde les sons existants à ≤ 0,45 ; le reste (impacts, foule) vient du compositeur (bruitages.mp3). */
const SFX: [number, string, number][] = [[0.0, "k_boum.wav", 0.4], [1.6, "k_tonnerre.wav", 0.3], [26.4, "k_boum.wav", 0.45], [34.5, "k_panne.wav", 0.35], [51.0, "k_boum.wav", 0.3]];
export const Lanterne: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Noir t={t} />
			<SousTitres f={f} />
			<Carton t={t} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			{SFX.map(([s, n, vol], j) => <Sequence key={j} from={Math.round(s * fps)} durationInFrames={75}><Audio src={staticFile(`sfx/${n}`)} volume={vol} /></Sequence>)}
		</AbsoluteFill>
	);
};

/** Relecture : une image au milieu de chaque plan, numérotée. */
export const N_RELECTURE_LANTERNE = PLANS.length;
export const RelectureLanterne: React.FC = () => {
	const f = useCurrentFrame();
	const a = PLANS[f].t, b = f + 1 < PLANS.length ? PLANS[f + 1].t : DUREE_LANTERNE, t = a + (b - a) * 0.55;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Noir t={t} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{f}</div>
		</AbsoluteFill>
	);
};
void Sequence;
