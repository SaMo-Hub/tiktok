// « La flamme blanche » partie 1 (a22) — v5 (16/12/2026) : rythme de la référence (plans de 0,5 à 1,5 s, ~76 plans pour 79 s,
// chaque plan déjà lancé à sa première image), une seule horloge (temps de la voix actuelle : lignes.json / mots.json), histoire
// réécrite : lumière = pouvoir commun et utilitaire, ombre = pouvoir rare et craint ; la mère fait des ombres chinoises (il lui
// faut une bougie) ; Milo a la lumière ET l'ombre, l'ombre cachée (indices : restée devant l'orbe, géante sur la ville).
// Décors Decors4 / Lieu*.tsx, lumière Eclairage4, effets FX5 (+ FX5Extra, Pluie5), ombres Ombre5, expulsion Expulsion4, poses Poses4,
// visages animés (bouche = énergie de la voix du locuteur, jamais pour la voix off de Milo).
// Un plan = {n, t (début, s), lieu, vue (repère LOCAL du lieu), jeu}. Relecture : RelectureFlamme (3 instants par plan, ou `liste`).
// v4 (deux horloges, recalage.json) : episodes/a53-flamme-blanche-film/p1/v4/FlammeBlanche-v4.tsx.txt.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, AnglesJambe, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, bondLeve, coudre as coudreA, courseFoudre, lancerEau, lancerFeu, lancerLumiere, lancerTerre, marcheLasse, ordonner, pointerRire, recul, rireVif} from "./Anim4";
import {ECL_VILLAGE_SOIR, Champs, Colis, FiletEau, Forge, Houe, LanterneRue5, MurMonte, Puits, Seau, TraineeFoudre} from "./Ville5";
import {Cam4, V, V3, Vue4, cibleVue, Bougie} from "./Decor4";
import {BASTIEN, COME, DIRECTRICE4, GARDE4_A, GARDE4_B, MERE4, MILO, NAIA, ZEPHINE, figurant} from "./Troupe4";
import type {Maison} from "./Tenues4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF, PEAU_FONCEE, orbeSource} from "./EclRef";
import {LIEUX, NomLieu} from "./Decors4";
import {GrandeSalle, SALLE2} from "./LieuSalle";
import {ChaumiereNuit} from "./LieuChaumiere";
import {COUR, TerrasseNuit} from "./LieuNuit";
import {Vide} from "./Lieux4";
import {Yeux} from "./FX4";
import {Anneau5, Eau5, Eclats5, Etincelles5, Feu5, Foudre5, Lumiere5, Poussiere5, Terre5} from "./FX5";
import {CercleFlammes5, GrandOeil5} from "./FX5Extra";
import {Eclabousses5, Flaques, Gerbe5, Pluie5} from "./Pluie5";
import {OmbreChinoise, OmbrePlate, projeter} from "./Ombre5";
import {etendu, gardeTire, saisi, traine, vol} from "./Expulsion4";
import {combiner, enchainer, miroir, pose, poser} from "./Poses4";
import mots from "../../episodes/a53-flamme-blanche-film/p1/mots.json";
import bouches from "../../episodes/a53-flamme-blanche-film/p1/bouche.json";
import lignesVoix from "../../episodes/a53-flamme-blanche-film/p1/lignes.json";
import {boite, murPerce, panneauOgive} from "./Archi4";
import {matJeu, matLumi, matUni, pierre2, PAL} from "./Mat4";

const SLUG = "a53-film-p1";
// ---------------------------------------------------------------- v6 : personne n'est jamais statique
/** Couche vivante par défaut : tout le corps debout ; seulement le haut quand les jambes ou le bassin jouent déjà (marche,
 *  course, assis, à genoux, lancer). `vif={0}` = Perso4 brut (corps jeté en l'air, ombre plate). */
export const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: AnglesJambe) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
export const Perso4: React.FC<Perso4Props & Vif> = (p) => <PersoVif4 parties={autoParties(p.a)} {...p} />;
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
/** Début de la ligne i (+ fraction k de sa durée). */
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Début du mot `m` de la ligne i (n-ième occurrence `n`, + fraction k de sa durée). */
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
/** La directrice souffle la bougie sur « tournoi » : noir immédiat. */
const T_NOIR = M(35, "tournoi", 0.6);
/** Fin : dernier mot + 0,3 s, coupure nette. */
const FIN = LG[LG.length - 1].fin + 0.3;
export const FIN_FLAMME_FILM = FIN;
export const DUREE_FLAMME_FILM = Math.round(FIN * 30) / 30;
export const rad = THREE.MathUtils.degToRad;
export const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;

// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
export const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
export const sp = (t: number, t0: number, raideur = 170) => (t < t0 ? 0 : spring({frame: (t - t0) * 30, fps: 30, config: {damping: 9, stiffness: raideur, mass: 0.55}}));
export const lev = (t: number, t0: number, raideur = 170) => {if (t < t0) return 0; const u = t - t0; return sp(t, t0 + 0.1, raideur) - (u < 0.12 ? 0.14 * Math.sin((u / 0.12) * Math.PI) : 0);};

// ---------------------------------------------------------------- distribution
export const ELEVE_FEU = figurant(11, {maison: "feu"}), ELEVE_EAU = figurant(24, {maison: "eau"}), ELEVE_TERRE = figurant(37, {maison: "terre"});
export const ELEVE_LUMIERE = figurant(44, {maison: "air", genre: "garcon"}), ALLUMEUR = figurant(58, {maison: "village"}), PASSANT = figurant(66, {maison: "village", genre: "fille"});
export const VILLAGEOIS = figurant(52, {maison: "village"});
export const MAISONS5: Maison[] = ["feu", "eau", "terre", "foudre", "air"];
export const fig = (i: number) => figurant(1000 + i * 13, {maison: MAISONS5[i % 5]});
export type Pi = Perso4Props["expr"];

// ---------------------------------------------------------------- repères (locaux)
export const ORBE: V3 = [SALLE2.orbe[0], 3.95, SALLE2.orbe[2]];
export const TOUCHE: V3 = [-1.5, 0, -18.9];
export const TETE_T: V3 = [TOUCHE[0], 4.7, TOUCHE[2]];
export const MILO_FILE: V3 = [2.6, 0, -12];
export const DIR_P: V3 = [0, 1.1, -45.5];
export const TETE_DIR: V3 = [0, 6.2, -45.5];
export const MERE_C: V3 = [-2.8, 0.62, -6.1], MILO_CH: V3 = [-6.9, 0.8, -3.2];
export const FLAMME_CH: V3 = [-2.0, 4.42, -2.7];      // flamme de la bougie de la grande table (chaumière, ouvrage)
export const MUR_FOND = -7.5;   // devant les colombages (poutres jusqu’à −7,59) : l’ombre passe par-dessus le bois comme sur l’enduit                         // face intérieure du mur du fond de la chaumière
/** Terrasse (v5) : Milo dos à la ville, face à +z, près du parapet ; l'étoile devant lui projette son ombre sur la ville. */
const MILO_TER: V3 = [3, 0, -19.4], LACET_TER = 4;
export const ZF = COUR.ZF;

// ---------------------------------------------------------------- types de plan
export type Ctx = {t: number; d: number; k: number; dur: number};
export type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
export type Plan = {
	n: string; t: number; lieu: NomLieu; vue: Vue;
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; chocs?: number[]; jeu: (c: Ctx) => React.ReactNode;
	st?: number;
	/** v9 : force de la lumière rose du vide (1 = d'origine ; 0,3 quand Milo fait face à l'œil). */ videRose?: number;
	/** courbe d'avancement de la caméra (défaut : `vif`, déjà lancée à la première image) */ kf?: (k: number) => number;
};
/** Inverse du lissage de Cam4 : la caméra suit alors exactement u. */
export const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
/** Règle de rythme v5 : la caméra est déjà en mouvement à la première image (départ franc, fin douce). */
export const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
export const lineaire = (k: number) => invLis(k);
export const accel = (p: number) => (k: number) => invLis(Math.pow(cl(k, 0, 1), p));
export const choc = (t: number, chocs?: number[]) => (chocs ?? []).reduce((s, c) => s + (t >= c ? 0.35 * Math.exp(-(t - c) * 7) : 0), 0);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
export const gros = (c: V3, az: number, d = 10, o: {fov?: number; flou?: number; dy?: number; pas?: number; penche?: number; vy?: number; tourne?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 5, penche: o.penche};
};

// ---------------------------------------------------------------- état de l'orbe
export type EtatOrbe = {c: string; k: number};
const ROUGE = "#ff4a1a", BLEU = "#3aa0ff", VERT = "#3ad05a", VIOLET = "#a45cff", BLANC = "#fff6e0";
/** v9 : explosions de la ligne 0 (feu, eau, foudre, terre, blanc), puis la couleur de chaque ligne 1-5, puis vide (gris). */
const T_ORBE0 = [0, M(0, "monde") - 0.03, M(0, "quinze") - 0.05, M(0, "une") - 0.04, M(0, "choisit") - 0.05];
const T_BLANC = L(5, 0) - 0.04;
const orbeA = (t: number): EtatOrbe => {
	const flash = (t0: number) => 1 + 1.3 * Math.exp(-(t - t0) * 5);
	const pas: [number, string][] = [[T_ORBE0[0] - 0.2, ROUGE], [T_ORBE0[1], BLEU], [T_ORBE0[2], VIOLET], [T_ORBE0[3], VERT], [T_ORBE0[4], BLANC],
		[L(1, 0) - 0.08, ROUGE], [L(2, 0) - 0.06, BLEU], [L(3, 0) - 0.07, VERT], [L(4, 0) - 0.06, VIOLET], [T_BLANC, BLANC], [L(6, 0) - 0.1, ""],
		[M(12, "Naïa"), BLEU], [M(13, "Bastien"), VERT], [M(13, "deux") + 0.4, ""], [M(14, "Sa") + 0.05, ROUGE], [L(15, 0) + 1.2, ""]];
	let e: EtatOrbe = {c: ROUGE, k: 0};
	for (const [t0, c] of pas) if (t >= t0) e = c ? {c, k: c === BLANC ? 0.6 + 0.5 * Math.exp(-(t - t0) * 5) : flash(t0)} : {c: e.c, k: 0};
	if (t >= M(14, "Sa") && t < L(15, 0) + 1.2) e.k *= 1 - k01(t, L(15, 0) + 0.5, L(15, 0) + 1.2);
	return e;
};
/** Lueur blanche au cœur de l'orbe éteinte : minuscule à « Ni que dedans », grandit pendant le travelling jusqu'à remplir l'orbe. */
const T_LUEUR = L(24, 0), T_PLONGE = M(24, "quelque");
/** v6 : l'orbe devient sombre sous la main de Milo (encre violette qui monte), et le reste jusqu'au vide. */
const sombreA = (t: number) => t < L(18, 0) ? 0 : t > L(25, 0) ? 1 : lis(k01(t, L(18, 0) + 0.02, M(18, "sombre") + 0.25));
const lueurA = (t: number) => t < T_LUEUR ? 0 : t < T_PLONGE + 0.3 ? 0.035 * lis(k01(t, T_LUEUR, T_LUEUR + 0.25)) * (1 + 0.25 * Math.sin(t * 17)) : Math.min(1, 0.035 + 0.965 * Math.pow(k01(t, T_PLONGE + 0.3, L(25, 0) - 0.1), 2.4));

export const Rebond: React.FC = () => <pointLight position={[5.5, 5.2, -21.5]} color="#ffc890" intensity={22} distance={11} decay={1.6} />;
export const RebondFace: React.FC<{p: V3; i?: number}> = ({p, i = 14}) => <pointLight position={p} color="#ffd2a0" intensity={i} distance={9} decay={1.6} />;
export const ROC = new THREE.MeshStandardMaterial({color: "#6e5c48", roughness: 0.92, flatShading: true});

// ---------------------------------------------------------------- figurants de la salle
export const ALLEE = Array.from({length: 32}, (_, i) => {const cote = i % 2 ? 1 : -1, k = Math.floor(i / 2), col = k % 2, rang = Math.floor(k / 2); return {i, cote, x: cote * (7.4 + col * 2.5), z: 15 - rang * 3.6 - col * 1.6, tenue: fig(i)};}).filter((e) => e.z > -13.5);
/** Élèves en rangs de chaque côté de l'allée. `vers` = point que tous regardent ; `rire` ; `pointe` = les plus proches pointent. */
export const Allee: React.FC<{t: number; ecarte?: (x: number, z: number) => number; vers?: V3; expr?: Pi; rire?: boolean; pointe?: boolean; doute?: boolean}> = ({t, ecarte, vers, expr = "neutre", rire, pointe, doute}) => (
	<>{ALLEE.map((e) => {
		const ec = ecarte ? ecarte(e.x, e.z) : 0, x = e.x + e.cote * 1.6 * ec;
		const lacet = vers ? THREE.MathUtils.radToDeg(Math.atan2(vers[0] - x, vers[2] - e.z)) : e.cote > 0 ? -90 : 90;
		// v6 : rires variés (ventre, genou, pointe) et décalés ; doute = haussement d'épaules, tête penchée, on se tourne vers le voisin
		const a = rire ? poser(rireVif(t, e.i * 1.7, {manière: pointe && e.i % 3 === 0 ? "pointe" : undefined}))
			: doute ? poser({...pose("repos", t, {sol: false}), epaules: [0, 0.1 * Math.max(0, Math.sin(t * 3 + e.i)), 0], brasD: [8, 18, 40, 0, -20], brasG: [8, 18, 40, 0, -20], cou: [4, (e.i % 2 ? 1 : -1) * 22 * Math.max(0, Math.sin(t * 1.3 + e.i)), (e.i % 3 - 1) * 10]})
			: ec > 0.05 ? combiner(pose("repos"), {brasD: [10, 14 * ec, 20], brasG: [10, 14 * ec, 20]}, ["brasD", "brasG"]) : pose("repos", t);
		return <Perso4 key={e.i} nom={"A" + e.i} {...e.tenue} pos={[x, 0, e.z]} lacet={lacet} t={t + e.i * 0.37} ampl={0.35} expr={rire ? (e.i % 4 === 1 ? "moqueur" : "rire") : doute ? (["mepris", "neutre", "moqueur", "surpris"] as Pi[])[e.i % 4] : expr} a={a} incline={[0, -e.cote * 6 * ec]} humeur={rire ? "joyeux" : "calme"} vif={rire ? 0.4 : 1} />;
	})}</>
);
/** Tribune vivante (côté gauche) : `mode` calme (debout, sourires), leve (se lève d'un bond à t0, bras levés), rire. */
export const TRIB = (() => {
	const out: {i: number; x: number; y: number; z: number; tenue: Tenue4}[] = [];
	let i = 0;
	for (let k = 0; k < 4; k++) for (let z = -15.5 + (k % 2) * 2.6; z < 10.5; z += 5.2) {const g = 300 + i * 41; out.push({i: i++, x: -(20.4 + k * 2.1), y: 1.1 * (k + 1), z: z + ((g % 7) - 3) * 0.12, tenue: figurant(g, {maison: MAISONS5[(i * 2 + k) % 5], genre: i % 2 ? "fille" : "garcon"})});}
	return out;
})();
export const TRIB_Z: [number, number] = [-17, 11];
export const filtreFoule = (q: {x: number; z: number}) => !(q.x < 0 && q.z > TRIB_Z[0] && q.z < TRIB_Z[1]);
export const BRAS_LEVES: Angles4 = combiner(pose("poingLeve", 0), miroir(pose("poingLeve", 0)), ["brasG"]);
export const Tribune: React.FC<{t: number; t0?: number; mode: "calme" | "leve" | "rire"}> = ({t, t0 = 0, mode}) => (
	<>{TRIB.map((p) => {
		const td = t0 + (p.i % 7) * 0.05 + Math.floor(p.i / 7) * 0.03;
		const a = mode === "rire" ? poser(rireVif(t, p.i * 2.3)) : mode === "calme" ? combiner(pose("repos", t), {cou: [-4, (p.i % 3 - 1) * 8, 0]}, ["cou"])
			: poser(bondLeve(t - td, p.i, pose("aGenoux", 0, {sol: false})));
		const e: Pi = mode === "rire" ? (p.i % 4 === 1 ? "moqueur" : "rire") : mode === "calme" ? (["sourire", "neutre", "joie"] as Pi[])[p.i % 3] : t > td + 0.1 ? (["joie", "surpris", "joie", "sourire"] as Pi[])[p.i % 4] : "neutre";
		return <Perso4 key={p.i} nom={"T" + p.i} {...p.tenue} pos={[p.x, p.y, p.z]} lacet={90 + (p.i % 3 - 1) * 10} t={t + p.i * 0.3} ampl={0.5} expr={e} a={a} />;
	})}</>
);
type PlacePR = {p: V3; lacet: number; g: number; m: Maison};
export const PR_18: PlacePR[] = [{p: [-16.6, 0, 0.7], lacet: 78, g: 71, m: "eau"}, {p: [-17.2, 0, -2.7], lacet: 100, g: 83, m: "foudre"}];
export const PR_25: PlacePR[] = [{p: [-16.4, 0, -2.9], lacet: 96, g: 113, m: "terre"}, {p: [-17.0, 0, 0.8], lacet: 80, g: 127, m: "feu"}];
const TENUES_PR = new Map<number, Tenue4>();
export const tenuePR = (q: PlacePR) => {let v = TENUES_PR.get(q.g); if (!v) {v = figurant(q.g, {maison: q.m, genre: q.g % 2 ? "fille" : "garcon"}); TENUES_PR.set(q.g, v);} return v;};
export const PremierRang: React.FC<{t: number; t0?: number; rire?: boolean; places: PlacePR[]}> = ({t, t0 = 0, rire, places}) => (
	<>{places.map((q, i) => {
		const a = rire ? poser(rireVif(t, i * 3.1 + 0.4, {manière: i === 0 ? "pointe" : i === 1 ? "genou" : "ventre"}))
			: poser(bondLeve(t - t0 - i * 0.07, i * 5 + 1));
		return <Perso4 key={i} nom={"P" + i} {...tenuePR(q)} pos={q.p} lacet={q.lacet} t={t + i * 0.5} ampl={0.5} expr={rire ? (["rire", "moqueur", "rire"] as Pi[])[i] : (["joie", "surpris", "joie"] as Pi[])[i]} a={a} />;
	})}</>
);
export const Gardes: React.FC<{t: number}> = ({t}) => <>
	<Perso4 nom="GA" {...GARDE4_A} pos={[-7, 0, -27]} lacet={20} t={t} ampl={0.4} expr="neutre" a={pose("repos", t)} />
	<Perso4 nom="GB" {...GARDE4_B} pos={[7, 0, -27]} lacet={-20} t={t + 1} ampl={0.4} expr="neutre" a={pose("repos", t)} />
</>;
const T_SORTEZ = M(19, "Sortez-le");
export const Directrice: React.FC<{t: number; parle?: boolean; pointe?: boolean}> = ({t, parle, pointe}) => <Perso4 nom="Dir" {...DIRECTRICE4} pos={DIR_P} lacet={0} t={t} ampl={0.5}
	expr={pointe ? [[0, "mepris"], [T_SORTEZ, "colere"]] : "mepris"} parle={parle ? en("directrice", t) : 0}
	a={pointe ? poser(ordonner(t - T_SORTEZ + 0.02)) : {...pose("repos", t), brasG: [24, 4, 80, 70, 10], brasD: [24, 4, 82, 70, 10], cou: [parle ? 6 : 2, 0, 0]}} humeur="fier" vif={pointe ? 0.5 : 0.8} parties={pointe ? VIF.souffle : VIF.debout} />;
/** Élève qui touche l'orbe : bras droit qui se lève jusqu'à l'orbe (`l` 0…1), paume ouverte. */
export const mainOrbe = (l: number, extra: Angles4 = {}): Angles4 => ({...pose("repos"), brasD: [mx(4, 84, l), mx(3, -2, l), mx(8, 6, l), 0, mx(4, -30, l)], taille: [mx(0, 4, l), 0, mx(0, 6, l)], ...extra});
export const Toucheur: React.FC<{tenue: Tenue4; t: number; l: number; nom: string; expr?: Pi; extra?: Angles4; incline?: [number, number]; parle?: number; regard?: [number, number]; humeur?: Vif["humeur"]}> = ({tenue, t, l, nom, expr = "determine", extra, incline, parle, regard, humeur = "attentif"}) => (
	<Perso4 nom={nom} {...tenue} pos={TOUCHE} lacet={180} t={t} ampl={0.4} expr={expr} a={mainOrbe(l, extra)} incline={incline} parle={parle} regard={regard} humeur={humeur} parties={l > 0.3 ? VIF.haut : VIF.debout} />
);
/** v6 : élève qui lance son pouvoir devant l'orbe (geste Anim4 complet, posé au sol ; vivant réduit au souffle). */
export const Lanceur: React.FC<{tenue: Tenue4; t: number; nom: string; expr?: Pi; a: Angles4}> = ({tenue, t, nom, expr, a}) => (
	<Perso4 nom={nom} {...tenue} pos={TOUCHE} lacet={180} t={t} ampl={0.3} expr={expr} a={poser(a)} vif={0.5} parties={VIF.souffle} />
);
export const MiloFile: React.FC<{t: number; expr?: Pi}> = ({t, expr = "determine"}) => <Perso4 nom="Mi" {...MILO} pos={MILO_FILE} lacet={180} t={t} ampl={0.5} expr={expr} a={pose("repos", t)} />;
/** Point de la paume droite (repère local) + décalage monde (sinon la main cache l'effet). */
export const paume = (p: Perso4Props, dz = 0.45, dy = -0.15): V3 => {const m = repereMain4(p, -1), v = new THREE.Vector3(0, dy, dz).applyMatrix4(m); return [v.x, v.y, v.z];};

// ---------------------------------------------------------------- expulsion (Expulsion4, d'après la référence)
const T_PRISE = M(20, "attrapé") - 0.02;                 // les mains se referment
const T_TRAINE = L(21, 0) - 0.05;                        // v9 : ils le traînent dès la pique de Côme (salle)
const T_JET = M(22, "jeté") - 0.06;                      // lâché par la porte (cour)
const T_SOL = T_JET + 0.5;                               // impact sur les pavés
const VIT_TRAINE = 3.6;
const zTraine = (t: number) => -11 + (t - T_TRAINE) * VIT_TRAINE;
/** v9 : Côme attend au bord de l'allée ; Milo (traîné à reculons) lui passe devant : sur « Dommage », Côme se penche par-dessus
 *  son épaule, cruel. */
const COME_PQ: V3 = [3.6, 0, zTraine(M(21, "mère")) + 0.9];
const ComePique: React.FC<{t: number}> = ({t}) => {
	const lean = lis(k01(t, M(21, "Dommage") - 0.25, M(21, "Dommage") + 0.12));
	const a = mix(pose("brasCroises", t), {...pose("brasCroises", t), taille: [24, 0, 22], cou: [14, -12, 14], racine: [0, 10, 0]}, lean);
	return <Perso4 nom="Come" {...COME} pos={COME_PQ} lacet={mx(-170, -150, lean)} t={t} ampl={0.4} expr={[[0, "moqueur"], [M(21, "Dommage") - 0.1, "mepris"], [M(21, "mère") + 0.05, "moqueur"]]} parle={en("come", t)} a={a} regard={[-0.5, -0.1]} vif={0.6} parties={VIF.tete} humeur="fier" />;
};
/** Milo saisi puis traîné dans l'allée (face à l'orbe, tiré en arrière vers la porte) ; gardes de part et d'autre. */
const Trainee: React.FC<{t: number; z?: number; x?: number; expr?: Pi}> = ({t, z, x = 0, expr = "douleur"}) => {
	const zz = z ?? zTraine(t);
	const am = poser(traine(t));
	return <>
		<Perso4 nom="Mi" {...MILO} pos={[x, 0, zz]} lacet={180} t={t} ampl={0} expr={expr} a={am} regard={[0.5 * Math.sin(t * 2.4), 0.2]} />
		{([1, -1] as const).map((c) => {
			const ag = poser({...gardeTire(t, c), ...(c > 0 ? {brasG: [-28, -30, 36, 10, 0]} : {brasD: [-28, -30, 36, 10, 0]})} as Angles4);
			return <Perso4 key={c} nom={c > 0 ? "GA" : "GB"} {...(c > 0 ? GARDE4_A : GARDE4_B)} pos={[x + c * 2.05, 0, zz + 0.95]} lacet={c * -4} t={t} ampl={0} expr="neutre" a={ag} />;
		})}
	</>;
};
/** La prise devant l'orbe : gardes qui arrivent en courant depuis l'estrade (`t0` = départ), puis saisie à T_PRISE. */
const Prise: React.FC<{t: number; t0: number}> = ({t, t0}) => {
	const u = t - T_PRISE;
	const am = u < 0 ? mainOrbe(0.0, {cou: [12, 0, 0]}) : poser(saisi(u));
	return <>
		<Perso4 nom="Mi" {...MILO} pos={TOUCHE} lacet={180} t={t} ampl={u < 0 ? 0.3 : 0} expr={u < 0 ? "malheureux" : u < 0.5 ? "douleur" : "peur"} a={am} />
		{([1, -1] as const).map((c) => {
			const dep: V3 = [c * 7, 0, -27], arr: V3 = [TOUCHE[0] + c * 2.0, 0, TOUCHE[2] + 0.9];
			const k = lis(k01(t, t0, T_PRISE - 0.06));
			const p: V3 = [mx(dep[0], arr[0], k), 0, mx(dep[2], arr[2], k)];
			const course = t < T_PRISE - 0.06;
			const lacet = course ? THREE.MathUtils.radToDeg(Math.atan2(arr[0] - dep[0], arr[2] - dep[2])) : 180;
			const a = course ? pose("courir", t, {vitesse: 1.2, phase: c * 0.2}) : poser(gardeTire(t, c > 0 ? -1 : 1, false));
			return <Perso4 key={c} nom={c > 0 ? "GA" : "GB"} {...(c > 0 ? GARDE4_A : GARDE4_B)} pos={p} lacet={lacet} t={t} ampl={0.2} expr={course ? "colere" : "neutre"} a={a} />;
		})}
	</>;
};

// ---------------------------------------------------------------- dehors, sous la pluie (cour)
export const ATTERRIT: V3 = [0.4, 0, ZF + 10.6];
/** Un corps jeté (v9, généralisé) : vol en arc depuis `p0` (un tour complet en arrière), impact en `pa` à `ts`, rebond, glissade,
 *  puis étendu sur le dos. */
export const JeteCorps: React.FC<{t: number; tj: number; ts: number; p0: V3; pa: V3; tenue: Tenue4; nom: string}> = ({t, tj, ts, p0, pa, tenue, nom}) => {
	const u = t - tj, dV = ts - tj;
	let pos: V3, rx: number, a: Angles4;
	if (u < 0) {pos = p0; rx = 0; a = vol(0);}
	else if (u < dV) {const k = u / dV; pos = [mx(p0[0], pa[0], k), mx(p0[1], 0.55, k) + 4.2 * 4 * k * (1 - k), mx(p0[2], pa[2] - 0.6, k)]; rx = 450 * Math.pow(k, 0.85); a = vol(u);}
	else {
		const w = u - dV, rebond = w < 0.35 ? Math.sin((w / 0.35) * Math.PI) * 0.55 * Math.exp(-w * 2) : 0, gl = 1.4 * (1 - Math.exp(-w * 7));
		pos = [pa[0], 0.55 + rebond, pa[2] - 0.6 + gl]; rx = 450 + (w < 0.35 ? -14 * Math.sin((w / 0.35) * Math.PI) : 0);
		a = w < 0.25 ? vol(u) : etendu(t);
	}
	return <group position={pos} rotation={[rad(rx), 0, rad(u > dV ? 8 : 0)]}>
		<PersoVif4 nom={nom} {...tenue} pos={[0, -2.1, 0]} lacet={180} t={t} ampl={0} expr={u < dV + 0.4 ? "douleur" : [[0, "douleur"], [ts + 0.9, "triste"]]} a={a} ouverts={u < dV} vif={0} />
	</group>;
};
const Jete: React.FC<{t: number}> = ({t}) => <JeteCorps t={t} tj={T_JET} ts={T_SOL} p0={[0, 3.4, ZF + 2.4]} pa={ATTERRIT} tenue={MILO} nom="Mi" />;
/** Porte de la façade ouverte sur la salle chaude (plan lumineux dans l'ogive), deux gardes debout dans l'encadrement ; `ferme` 0…1. */
export const PorteCour: React.FC<{t: number; ferme?: number; jette?: boolean}> = ({t, ferme = 0, jette}) => {
	const o = 1 - lis(ferme);
	return <>
		{o > 0.01 && <mesh geometry={panneauOgive(7.0 * o, 7.9, 1.5)} material={matLumi("#ffc878", 1.6)} position={[0, 0, ZF - 0.35]} />}
		{o > 0.01 && <pointLight position={[0, 4, ZF + 3]} color="#ffb870" intensity={60 * o} distance={22} decay={1.4} />}
		{[-1, 1].map((c) => <Perso4 key={c} nom={c > 0 ? "GA" : "GB"} {...(c > 0 ? GARDE4_A : GARDE4_B)} pos={[c * 1.7, 1.5, ZF + 2.4]} lacet={-c * 8} t={t} ampl={0.2} expr="mepris"
			a={jette ? enchainer([{t: -1, pose: (u) => ({...pose("repos", u), brasD: [40, -20, 60], brasG: [40, -20, 60]})}, {t: T_JET - 0.05, pose: {brasD: [96, -10, 4, 0, -20], brasG: [96, -10, 4, 0, -20], taille: [10, 0, 0], jambeD: [-24, 10]}, raideur: 230}, {t: T_JET + 0.7, pose: "repos"}], t) : pose("repos", t)} />)}
	</>;
};
export const Averse: React.FC<{t: number; c?: V3}> = ({t, c = [0, 9, ZF + 12]}) => <>
	<Pluie5 centre={c} etendue={[36, 22, 36]} n={1100} t={t} />
	<Eclabousses5 centre={[c[0], 0, c[2]]} etendue={[26, 26]} n={220} t={t} />
	<Flaques centre={[0, 0, ZF + 11]} etendue={[16, 16]} />
</>;

// ---------------------------------------------------------------- ombres
/** Pose de l'ombre restée devant l'orbe : debout, bras le long du corps, tête qui pivote (`tourne` en degrés, dans le plan du sol). */
/** L'ombre part de ses pieds à l'opposé de l'orbe (comme si l'orbe l'éclairait), étirée de 1,7 : sa tête tombe sur le damier. */
export const OMBRE_DIR = -26;
export const ombreAngles = (tourne: number): Angles4 => ({...pose("repos"), cou: [0, 0, tourne]});
/** Ombre géante sur la ville (terrasse) : de ses pieds vers −z, longueur du front `front` (unités), posée au-dessus des toits. */
const T_OMBRE0 = M(29, "toutes") - 0.08, T_OMBRE1 = M(30, "lumière");
const frontOmbre = (t: number) => 6 + 205 * k01(t, T_OMBRE0, T_OMBRE1);
const lumVille = (t: number) => (x: number, z: number) => {
	const d = MILO_TER[2] - z + Math.abs(x - MILO_TER[0]) * 0.15, f = frontOmbre(t);
	return t < T_OMBRE0 ? 1 : 1 - cl((f - d) / 6, 0, 1);
};
const Y_OMBRE = -6.8;
/** Lune plus forte sur la ville (v5) : les toits restent lisibles une fois les lumières éteintes, l'ombre noire s'y découpe. */
const NUIT_CLAIRE: Partial<Eclairage4Props> = {hemi: ["#7a8cff", "#1c2454", 0.62], soleil: {c: "#c4ceff", i: 3.6, dir: [-10, 16, 12], ombre: 30}};
const OISEAU0 = M(31, "faisait") - 0.05, OISEAU1 = M(31, "ville") - 0.1;
const OmbreVille: React.FC<{t: number; a: Angles4}> = ({t, a}) => {
	const f = frontOmbre(t), s = f / 5.4;
	const oiseau = t > OISEAU0 && t < OISEAU1 ? lis(k01(t, OISEAU0, OISEAU0 + 0.15)) * (1 - lis(k01(t, OISEAU1 - 0.15, OISEAU1))) : 0;
	return <>
		{oiseau < 0.5 && <OmbrePlate tenue={MILO} p={[MILO_TER[0], Y_OMBRE, -22.5]} dir={180} long={s} large={s * 0.85} a={a} t={t} nom="OmbreVille" />}
		{oiseau > 0 && <group position={[MILO_TER[0], Y_OMBRE + 0.4, -22.5 - 105]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
			<OmbreChinoise p={[0, 0, 0]} taille={130} ph={t * Math.PI * 2 * 1.1} o={0.96 * oiseau} flou={2} c="#05040a" />
		</group>}
	</>;
};

// ---------------------------------------------------------------- chaumière : la mère et ses ombres chinoises
const T_MAINS = M(8, "Son") - 0.2, T_MAINS_BAS = L(9, 0) + 0.15;
export const angMere = (t: number, coud: boolean): Angles4 => {
	const c = Math.sin(t * 5.2) * 7, ph = t * Math.PI * 2 * 1.6, w = Math.sin(ph) * 22;
	const coudre: Angles4 = {...pose("assis", t, {sol: false}), ...coudreA(t)}; void c;
	if (coud) return coudre;
	const oiseau: Angles4 = {...pose("assis", t, {sol: false}), brasD: [102, 30, 46, 40, w], brasG: [100, -50, 48, 40, -w], cou: [-8, -22, 0], taille: [-2, 4, -10]};
	return enchainer([{t: 0, pose: coudre}, {t: T_MAINS, pose: () => oiseau, raideur: 150}, {t: T_MAINS_BAS, pose: () => ({...coudre, cou: [2, 0, 0]}), raideur: 120}], t);
};
export const propsMere = (t: number, coud: boolean, parle = false): Perso4Props => ({nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, parle: parle ? en("mere", t) : 0, a: angMere(t, coud)});
export const DEBUG_OISEAU = false;
/** Où les mains de la mère forment l'oiseau (repère local) : au-dessus de la flamme, entre elle et la bougie ; projeté sur le mur
 * du fond, l'oiseau tombe à gauche de sa tête (x ≈ −6,7, y ≈ 6,8), grossi ×2,7. */
export const MAINS_OISEAU: V3 = [-3.7, 5.3, -4.6];
/** Flaque de lumière de la bougie sur le mur, derrière l'oiseau (un vrai théâtre d'ombres : l'ombre se lit dans le rond éclairé). */
export const MAT_FLAQUE_LUMIERE = (() => {const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,190,110,0.55)"); r.addColorStop(0.6, "rgba(255,150,70,0.2)"); r.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending});})();
/** Oiseau en ombre chinoise : projeté depuis la flamme à travers le milieu des deux mains sur le mur du fond. */
export const OiseauMur: React.FC<{t: number}> = ({t}) => {
	const pm = propsMere(t, false);
	const hD = new THREE.Vector3(0, -0.2, 0).applyMatrix4(repereMain4(pm, -1)), hG = new THREE.Vector3(0, -0.2, 0).applyMatrix4(repereMain4(pm, 1));
	const h = hD.add(hG).multiplyScalar(0.5);
	// point de projection = MAINS_OISEAU (près des vraies mains, à leur droite) : place et taille réglées une fois pour toutes
	const {p, s} = projeter(FLAMME_CH, MAINS_OISEAU, MUR_FOND);
	const o = lis(k01(t, T_MAINS + 0.15, T_MAINS + 0.45)) * (1 - lis(k01(t, T_MAINS_BAS, T_MAINS_BAS + 0.3)));
	if (!DEBUG_OISEAU && (o <= 0.01 || !isFinite(s) || s < 0)) return null;
	if (DEBUG_OISEAU) return <><mesh position={[h.x, h.y, h.z]}><sphereGeometry args={[0.15]} /><meshBasicMaterial color="red" depthTest={false} /></mesh><mesh position={p}><sphereGeometry args={[0.25]} /><meshBasicMaterial color="lime" depthTest={false} /></mesh><OmbreChinoise p={[p[0], p[1], MUR_FOND + 0.03]} taille={0.5 * s} ph={t * Math.PI * 2 * 1.6} o={0.82 * o} flou={2 + s} roule={rad(-8)} /></>;
	return <><mesh position={[p[0], p[1], MUR_FOND + 0.02]} scale={[3.6 * s, 3.0 * s, 1]} material={MAT_FLAQUE_LUMIERE} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh><OmbreChinoise p={[p[0], p[1], MUR_FOND + 0.03]} taille={0.62 * s} ph={t * Math.PI * 2 * 1.6} o={0.85 * o} flou={2 + s} roule={rad(-8)} /></>;
};

// ---------------------------------------------------------------- fenêtre de la directrice (fin)
const SET: V3 = [0, 150, 260];
const DIR_FEN: V3 = [SET[0], SET[1], SET[2] - 1.15];
const TETE_FEN: V3 = [SET[0], SET[1] + 5.1, SET[2] - 1.15];
const MAT_FOND = new THREE.MeshStandardMaterial({color: "#1a1318", roughness: 0.95, side: THREE.BackSide});
const FenetreDirectrice: React.FC<{t: number; expr: Perso4Props["expr"]; souffle?: number}> = ({t, expr, souffle = 0}) => {
	const pm = matJeu("nuit-pierre", pierre2("bleue", PAL.bleue, "#262836", 6), 6, {relief: 1.1});
	const allumee = t < T_NOIR, s = lis(souffle);
	return <>
		<mesh geometry={murPerce(14, 18, 1.0, [{x: 0, y: 9.3, w: 2.8, h: 2.2, k: 1.5}])} material={pm} position={[SET[0], SET[1] - 6, SET[2]]} />
		<mesh geometry={boite(3.6, 0.22, 1.5)} material={pm} position={[SET[0], SET[1] + 3.2, SET[2] + 0.15]} />
		<mesh material={MAT_FOND} position={[SET[0], SET[1] + 4, SET[2] - 4.2]}><boxGeometry args={[9, 9, 7]} /></mesh>
		<group position={[SET[0] - 0.8, SET[1] + 3.33, SET[2] + 0.1]} rotation={[0, 0.25, 0]}>
			<mesh geometry={boite(1.15, 0.06, 0.82)} material={matUni("#3a1a12", 0.8)} />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.54, 0.05, 0.74)} material={matUni("#e2d4ae", 0.9)} position={[c * 0.28, 0.05, 0]} rotation={[0, 0, -c * 0.07]} />)}
		</group>
		{allumee ? <Bougie p={[SET[0] + 0.85, SET[1] + 3.31, SET[2] + 0.25]} h={0.42} t={t} g={2} lumiere={10} />
			: <mesh geometry={boite(0.22, 0.42, 0.22)} material={matUni("#f3ead2", 0.6)} position={[SET[0] + 0.85, SET[1] + 3.52, SET[2] + 0.25]} />}
		<Perso4 nom="DirF" {...DIRECTRICE4} pos={DIR_FEN} lacet={0} t={t} ampl={0.3} expr={expr} parle={en("directrice", t)} regard={[0.15, -0.22]}
			a={{...pose("repos", t), cou: [2 + 16 * s, -10 * s, 0], taille: [6 * s, 0, 0]}} />
	</>;
};

// ---------------------------------------------------------------- acteurs réutilisés
export const Fil: React.FC<{de: V3; vers: V3}> = ({de, vers}) => {
	const geo = React.useMemo(() => {
		const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), m = a.clone().lerp(b, 0.5); m.y -= 0.12;
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(m, 0.5).add(new THREE.Vector3(0, 0.04, 0)), m, b]), 24, 0.024, 5, false);
	}, [de[0], de[1], de[2], vers[0], vers[1], vers[2]]);
	React.useEffect(() => () => geo.dispose(), [geo]);
	return <mesh geometry={geo} material={MAT_FIL} />;
};
export const MAT_FIL = new THREE.MeshStandardMaterial({color: "#ffd860", emissive: "#a87a18", roughness: 0.4, metalness: 0.3});
export const MAT_AIGUILLE = new THREE.MeshStandardMaterial({color: "#f4f0fa", emissive: "#3a3020", metalness: 0.85, roughness: 0.18});
export const AIGUILLE: V3 = [0, -0.38, 0.16];
export const Etoffe: React.FC = () => <>
	<mesh position={[-3.0, 3.42, -3.8]} rotation={[-Math.PI / 2, 0, 0.3]} castShadow receiveShadow><planeGeometry args={[2.6, 1.7, 1, 1]} /><meshStandardMaterial color="#8a1a3a" roughness={0.75} side={THREE.DoubleSide} /></mesh>
	<mesh position={[-3.6, 3.46, -3.5]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[1.2, 0.12]} /><meshStandardMaterial color="#e2b84a" roughness={0.4} metalness={0.5} side={THREE.DoubleSide} /></mesh>
</>;
/** La mère : coud (`coud`), ou fait l'oiseau devant la bougie (de T_MAINS à T_MAINS_BAS) ; `parle` = bouche sur sa voix. */
export const Mere: React.FC<{t: number; coud?: boolean; parle?: boolean}> = ({t, coud = false, parle}) => {
	const pm = propsMere(t, coud, parle);
	const couture = coud || t < T_MAINS + 0.05 || t > T_MAINS_BAS + 0.4;
	const bout = new THREE.Vector3(...AIGUILLE).add(new THREE.Vector3(0, -0.3, 0.17)).applyMatrix4(repereMain4(pm, -1));
	const leve = !coud && t > T_MAINS + 0.1 && t < T_MAINS_BAS + 0.2;
	return <>
		<Perso4 {...pm} parties={VIF.souffle} expr={parle ? "sourire" : leve ? "sourire" : "calme"} regard={parle ? [0.5, 0.1] : leve ? [-0.3, 0.6] : [0, -0.6]}
			objetD={couture ? <mesh position={AIGUILLE} rotation={[0.5, 0, 0]} material={MAT_AIGUILLE}><cylinderGeometry args={[0.035, 0.012, 0.95, 6]} /></mesh> : undefined} />
		{couture && <Fil de={[bout.x, bout.y, bout.z]} vers={[-3.25, 3.44, -3.75]} />}
		<Etoffe />
		{!coud && <OiseauMur t={t} />}
	</>;
};
export const MereDort: React.FC<{t: number}> = ({t}) => <>
	<Perso4 nom="Mere" {...MERE4} pos={MERE_C} lacet={10} t={t * 0.4} expr="endormi" ampl={0.25}
		a={{...pose("assis", t, {sol: false}), brasD: [72, -6, 88, 70], brasG: [72, 6, 88, 70], cou: [30, 8, 14], taille: [22, 0, 0]}} />
	<mesh position={[-3.0, 3.42, -3.8]} rotation={[-Math.PI / 2, 0, 0.3]} receiveShadow><planeGeometry args={[2.6, 1.7]} /><meshStandardMaterial color="#8a1a3a" roughness={0.75} side={THREE.DoubleSide} /></mesh>
</>;
export const MiloChaise: React.FC<{t: number; expr: Pi; lacet?: number; regard?: [number, number]}> = ({t, expr, lacet = 90, regard = [0.3, 0]}) => <Perso4 nom="Mi" {...MILO} pos={MILO_CH} lacet={lacet} t={t} expr={expr} ampl={0.5} regard={regard} a={{...pose("assis", t, {sol: false}), cou: [lacet > 100 ? -14 : 0, 0, 0]}} />;
// ---------------------------------------------------------------- v9 : la mère tousse, puis prend la main de Milo
const T_TOUX = M(9, "elle") - 0.12, T_TOUX2 = M(9, "soignent") - 0.25, T_MAIN = L(10, 0) - 0.3;
/** Quinte de toux : une secousse toutes les 0,3 s (épaules qui sautent, buste qui se plie), qui s'épuise en `dur` s. */
export const quinte = (t: number, t0: number, dur = 1.7) => {const u = t - t0; if (u < 0 || u > dur + 0.4) return 0; return Math.exp(-(u % 0.3) * 14) * (1 - lis(k01(u, dur - 0.4, dur + 0.4)));};
const quintes = (t: number) => Math.max(quinte(t, T_TOUX), quinte(t, T_TOUX2, 1.3));
export const MAIN_MERE: Angles4 = {...pose("assis", 0, {sol: false}), brasD: [22, 18, 36, 0, -10], brasG: [30, 6, 50, 12, 14], taille: [4, -10, -4], cou: [4, -30, 0]};
const angMereV9 = (t: number): Angles4 => {
	const q = quintes(t);
	const coud: Angles4 = {...pose("assis", t, {sol: false}), ...coudreA(t)};
	const toux: Angles4 = {...pose("assis", t, {sol: false}), brasD: [58, -26, 128, 24, 24], brasG: [34, 6, 70, 40, 10], taille: [6 + 12 * q, 0, 0], cou: [-4 + 8 * q, -4, 0], epaules: [0, 0.14 * q, 0.06 * q]};
	const m = Math.max(lis(k01(t, T_TOUX - 0.18, T_TOUX + 0.04)) * (1 - lis(k01(t, T_TOUX + 1.8, T_TOUX + 2.3))), lis(k01(t, T_TOUX2 - 0.18, T_TOUX2 + 0.04)));
	const a = mix(coud, toux, m);
	return mix(a, MAIN_MERE, lis(k01(t, T_MAIN, T_MAIN + 0.55)));
};
const propsMereV9 = (t: number): Perso4Props => ({nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, a: angMereV9(t)});
/** Main droite de la mère tendue vers Milo (repère local), puis Milo agenouillé placé pour que sa main droite la rejoigne. */
export const H_MERE = new THREE.Vector3(0, -0.25, 0.05).applyMatrix4(repereMain4({nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t: 0, a: MAIN_MERE}, -1));
export const LACET_PRES = 66;
export const brasPres = (th: number): Angles4 => ({...pose("repos", 0), brasD: [th, -10, 20, 0, -10], brasG: [8, 8, 16, 10, 10], cou: [-2, 8, 0], taille: [4, 0, 0]});
export const MILO_PRES_A: {a: Angles4; pos: V3} = (() => {
	let best = {e: 1e9, a: brasPres(40), pos: [0, 0, 0] as V3};
	for (let th = 0; th <= 100; th += 1) {
		const a = brasPres(th), m = new THREE.Vector3(0, -0.25, 0.05).applyMatrix4(repereMain4({nom: "Mi", ...MILO, pos: [0, 0, 0], lacet: LACET_PRES, t: 0, a: poser(a)}, -1));
		const e = Math.abs(H_MERE.y - m.y);
		if (e < best.e) best = {e, a: poser(a), pos: [H_MERE.x - m.x, 0, H_MERE.z - m.z]};
	}
	return best;
})();
export const MiloPres: React.FC<{t: number; expr: Perso4Props["expr"]; regard?: [number, number]}> = ({t, expr, regard = [0.1, 0.2]}) => (
	<PersoVif4 nom="Mi" {...MILO} pos={MILO_PRES_A.pos} lacet={LACET_PRES} t={t} ampl={0.4} expr={expr} regard={regard} a={MILO_PRES_A.a} vif={0.7} parties={VIF.tete} humeur="tendu" />
);
/** La mère v9 : coud, tousse (aiguille qui tombe), puis tend la main vers Milo ; `parle` = bouche sur sa voix. */
export const MereV9: React.FC<{t: number; parle?: boolean; expr?: Perso4Props["expr"]}> = ({t, parle, expr}) => {
	const pm = propsMereV9(t);
	const aiguille = t < T_TOUX + 0.08;
	const bout = new THREE.Vector3(...AIGUILLE).add(new THREE.Vector3(0, -0.3, 0.17)).applyMatrix4(repereMain4(pm, -1));
	const chute = (() => {if (aiguille) return null; const m0 = repereMain4(propsMereV9(T_TOUX + 0.08), -1), p0 = new THREE.Vector3(...AIGUILLE).applyMatrix4(m0), u = t - T_TOUX - 0.08; const y = Math.max(0.05, p0.y - 9.8 * 0.5 * u * u); return <mesh position={[p0.x + u * 0.4, y, p0.z + u * 0.6]} rotation={[0.5 + u * 9, 0, y <= 0.05 ? Math.PI / 2 : u * 6]} material={MAT_AIGUILLE}><cylinderGeometry args={[0.035, 0.012, 0.95, 6]} /></mesh>;})();
	const e: Perso4Props["expr"] = expr ?? [[0, "calme"], [T_TOUX, "douleur"], [T_TOUX + 1.8, "fermes"], [T_TOUX2, "douleur"], [T_TOUX2 + 1.2, "triste"], [M(10, "Milo") - 0.15, "sourire"]];
	return <>
		<PersoVif4 {...pm} vif={0.6} parties={VIF.tete} expr={e} parle={parle ? en("mere", t) : 0} regard={t > T_MAIN ? [-0.55, 0.05] : t > T_TOUX ? [0, -0.5] : [0, -0.6]}
			objetD={aiguille ? <mesh position={AIGUILLE} rotation={[0.5, 0, 0]} material={MAT_AIGUILLE}><cylinderGeometry args={[0.035, 0.012, 0.95, 6]} /></mesh> : undefined} />
		{aiguille && <Fil de={[bout.x, bout.y, bout.z]} vers={[-3.25, 3.44, -3.75]} />}
		{chute}
		<Etoffe />
	</>;
};
/** Trois pièces et une bourse vide sur la table, à côté de la bougie (insert « les guérisseurs »). */
const MAT_CUIVRE = new THREE.MeshStandardMaterial({color: "#e8b048", roughness: 0.28, metalness: 0.9, emissive: "#3a2408"});
const MAT_BOURSE = new THREE.MeshStandardMaterial({color: "#5a3a22", roughness: 0.9, flatShading: true});
const PIECES: [number, number, number][] = [[-2.62, -2.36, 0], [-2.92, -2.18, 0.4], [-2.78, -2.62, 1.1]];
export const Pieces: React.FC<{t: number}> = ({t}) => <>
	{PIECES.map(([x, z, r], i) => <mesh key={i} position={[x, 3.45 + (i === 1 ? 0.03 : 0), z]} rotation={[i === 1 ? 0.12 : 0, r, 0]} material={MAT_CUIVRE} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 0.05, 16]} /></mesh>)}
	{PIECES.map(([x, z], i) => <mesh key={`r${i}`} position={[x, 3.478 + (i === 1 ? 0.03 : 0), z]} rotation={[-Math.PI / 2 + (i === 1 ? 0.12 : 0), 0, 0]} material={MAT_BOURSE}><ringGeometry args={[0.13, 0.15, 16]} /></mesh>)}
	<mesh position={[-3.45, 3.58, -2.3]} scale={[0.42, 0.24, 0.32]} rotation={[0, 0.5 + 0.02 * Math.sin(t * 2), 0.2]} material={MAT_BOURSE} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
	<mesh position={[-3.2, 3.48, -2.0]} scale={[0.36, 0.05, 0.22]} rotation={[0, 0.3, 0]} material={MAT_BOURSE}><icosahedronGeometry args={[1, 1]} /></mesh>
</>;
const T_ETOILE_VIDE = M(26, "sauver") - 0.1;   // v9 : la main qui se tend vers l'œil (tenté)
export const propsMiloVide = (t: number, lacet: number, main?: boolean): Perso4Props => ({nom: "Mi", ...MILO, pos: [0, 0, 0], lacet, t,
	a: main ? {...pose("repos", t), brasD: [mx(8, 74, lis(k01(t, T_ETOILE_VIDE - 0.4, T_ETOILE_VIDE + 0.1))), -8, mx(0, 62, lis(k01(t, T_ETOILE_VIDE - 0.4, T_ETOILE_VIDE + 0.1))), 16, mx(0, -40, lis(k01(t, T_ETOILE_VIDE - 0.4, T_ETOILE_VIDE + 0.1)))], brasG: [6, 10, 10]} : {...pose("repos", t), brasD: [6, 14, 10], brasG: [6, 14, 10]}});
export const MiloVide: React.FC<{t: number; lacet: number; main?: boolean; expr: Pi; regard?: [number, number]; reflet?: boolean}> = ({t, lacet, main, expr, regard, reflet = true}) => {
	const p = propsMiloVide(t, lacet, main);
	return <><Perso4 {...p} expr={expr} regard={regard} />{reflet && <group position={[0, -0.4, 0]} scale={[1, -1, 1]}><Perso4 {...p} expr={expr} regard={regard} /></group>}</>;
};
/** v9 : l'ombre de Milo se dresse derrière lui (silhouette noire aux yeux blancs, plus grande), et tend la main vers son épaule. */
export const OmbreDebout: React.FC<{t: number; lv: number}> = ({t, lv}) => lv <= 0.01 ? null : (
	<Perso4 nom="OmbreD" {...MILO} silhouette pos={[0.7, -5.6 * (1 - lv), 1.9]} lacet={200} t={t} ampl={0.3} taille={1.22} a={{...pose("repos", t), brasD: [64 * lv, -14, 34, 0, -20], brasG: [10, 10, 14], cou: [16, -12, 0], taille: [10, 0, 0]}} vif={0.5} parties={VIF.tete} />
);
export const AnneauxVoix: React.FC<{t: number}> = ({t}) => {
	const e = en("orbe", t);
	return <group position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>{[3.2, 6.5, 10.5, 15].map((r, i) => <mesh key={r}><ringGeometry args={[r - 0.09, r + 0.09, 72]} /><meshBasicMaterial color={new THREE.Color("#b070ff").multiplyScalar(0.4 + 2.6 * e * (1 - i * 0.15))} toneMapped={false} transparent depthWrite={false} /></mesh>)}</group>;
};
/** Sol du vide qui luit (violet, dégradé radial) : l'ombre de Milo s'y découpe. */
export const SolLueur: React.FC = () => {
	const tex = React.useMemo(() => {const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "#5a2aa8"); r.addColorStop(0.55, "#2a1260"); r.addColorStop(1, "rgba(10,4,30,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;}, []);
	return <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[34, 48]} /><meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} /></mesh>;
};
/** Milo sur le toit (v5 : face à +z, la ville derrière lui) ; `etoile` = taille de l'étoile ; `poitrine` = main devant la poitrine. */
const T_MAIN_TOIT = M(28, "ouvert") - 0.1;
const angTerrasse = (t: number, poitrine: boolean, haut: boolean): Angles4 => {
	const devant: Angles4 = {...pose("repos", t), brasD: [46, -16, 70, 18, -36], brasG: [6, 6, 10], cou: [10, 0, 0]};
	const leve: Angles4 = {...pose("repos", t), brasD: [96, -6, 30, 10, -40], brasG: [8, 8, 12], cou: [-6, 0, 0]};
	if (poitrine) return poser(lancerLumiere(t - T_MAIN_TOIT - 0.1, {variante: "offre"}));
	return haut ? leve : enchainer([{t: 0, pose: "repos"}, {t: T_MAIN_TOIT, pose: devant, raideur: 150}], t);
};
const propsTerrasse = (t: number, poitrine = false, haut = false): Perso4Props => ({nom: "Mi", ...MILO, pos: MILO_TER, lacet: LACET_TER, t, ampl: 0.4, a: angTerrasse(t, poitrine, haut)});
const MiloTerrasse: React.FC<{t: number; poitrine?: boolean; haut?: boolean; etoile?: number; expr?: Pi}> = ({t, poitrine = false, haut = false, etoile = 0.5, expr = "determine"}) => {
	const p = propsTerrasse(t, poitrine, haut);
	const pm = paume(p, poitrine ? 0.75 : 0.5, poitrine ? 0.25 : 0.1);
	return <><Perso4 {...p} expr={expr} regard={poitrine ? [0, -0.5] : [0, 0]} />{etoile > 0 && t > T_MAIN_TOIT + 0.1 && <Lumiere5 p={pm} age={t - T_MAIN_TOIT - 0.1} dur={40} forme="etoile" s={etoile} lumiere={poitrine ? 18 : 12} />}</>;
};
/** Petite lanterne de rue (allumeur) : `on` 0…1. */
export const LanterneRue: React.FC<{p: V3; on: number; t: number}> = ({p, on, t}) => (
	<group position={p}>
		<mesh position={[0, 3.4, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 6.8, 8]} /><meshStandardMaterial color="#1e1b22" metalness={0.7} roughness={0.5} /></mesh>
		<mesh position={[0, 7.2, 0]}><sphereGeometry args={[0.5, 16, 12]} /><meshStandardMaterial color="#3a3440" emissive="#ffc070" emissiveIntensity={3.2 * on * (1 + 0.04 * Math.sin(t * 9))} roughness={0.4} toneMapped={false} /></mesh>
		{on > 0.02 && <pointLight position={[0, 7.2, 0]} color="#ffc070" intensity={45 * on} distance={16} decay={1.5} />}
	</group>
);


// ---------------------------------------------------------------- v9 : ouverture en rafale (Dg6Gv4eRhix 0-12 s)
// Ligne 0 : quatre orbes qui explosent (un plan de 0,4-0,5 s chacun, effet déjà né à la 1re image) puis la salle ; lignes 1-6 :
// l'orbe prend la couleur (0,4 s) puis un plan-gag par pouvoir dans la ville (général, fontainière, maçon, éclair, allumeur),
// et l'orbe vide : un villageois jeté hors de la porte de ville.
const VG = "village" as const;
export const MACON = figurant(103, {maison: "village", genre: "garcon"});
export const LIVREUR = figurant(118, {maison: "village", genre: "garcon"}), ENFANT_LUM = figurant(212, {maison: "village", genre: "fille"});
export const PASSANTS_SOIR = [131, 137, 142, 149].map((g, i) => figurant(g, {maison: "village", genre: i % 2 ? "fille" : "garcon"}));
export const GENERAL: Tenue4 = {...GARDE4_A, habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#9a1a1a", tabardBord: "#e8b93c"}, plumet: "#d02020", epauliere: "#d6a437", capeCourte: "#9a1a1a", capeDoublure: "#e8b93c", taille: 1.1};
export const SOLDAT_A: Tenue4 = {...GARDE4_A, habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#9a1a1a", tabardBord: "#e8b93c"}, plumet: "#d02020"};
const SOLDAT_B: Tenue4 = {...GARDE4_B, habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#9a1a1a", tabardBord: "#e8b93c"}, plumet: "#d02020"};
export const FONTAINIERE = figurant(94, {maison: "eau", genre: "fille"});
const ROI: Tenue4 = {...figurant(141, {maison: "village", genre: "garcon"}), capeCourte: "#7a1020", capeDoublure: "#e8b93c", epauliere: "#d6a437", couronne: "#f2c23a", taille: 1.08};
const ELEVE_FOUDRE = figurant(31, {maison: "foudre"});
/** Point de la paume (repère du lieu) pour des props déjà « vivantes ». */
const paumeV = (p: Perso4Props, dz = 0.45, dy = -0.15) => paume(p, dz, dy);

// ---- l'orbe explose
type ElO = "feu" | "eau" | "foudre" | "terre" | "lumiere";
/** L'orbe explose dans la couleur du pouvoir (`t0` = naissance de l'effet, 0,15-0,2 s avant la coupe : déjà plein cadre). */
const Explosion: React.FC<{el: ElO; t: number; t0: number}> = ({el, t, t0}) => {
	const u = t - t0, c: V3 = [ORBE[0], ORBE[1], ORBE[2]];
	if (el === "feu") return <><Feu5 p={[0, 2.6, -22]} age={u} dur={1.6} forme="colonne" s={1.25} lumiere={70} /><Feu5 p={[0, 2.4, -22]} age={u + 0.05} dur={1.5} forme="nappe" s={1.2} lumiere={0} seed={3} /><Etincelles5 p={[0, 5, -22]} age={u - 0.04} n={34} vitesse={13} /><Anneau5 p={c} age={u} rayon={9} c="#ffd080" vertical /></>;
	if (el === "eau") return <><Eau5 p={[0, 2.8, -22]} age={u} dur={1.6} forme="colonne" s={1.35} lumiere={70} /><Etincelles5 p={[0, 5, -22]} age={u - 0.04} n={30} c="#bfe4ff" vitesse={12} /><Anneau5 p={c} age={u} rayon={8} c="#c8ecff" vertical /></>;
	if (el === "foudre") return <><Foudre5 p={c} age={u} dur={1.4} forme="sphere" r={1.75} lumiere={60} />{[1, 2, 3, 4].map((s) => <Foudre5 key={s} p={[Math.sin(s * 1.7) * 1.4, 2.2, -22 + Math.cos(s * 1.7) * 1.4]} age={u - (s - 1) * 0.05} dur={0.9} forme="eclair" h={12 + s} seed={s + 10} lumiere={s === 1 ? 120 : 0} />)}</>;
	if (el === "terre") return <><Terre5 p={[0, 0, -22]} age={u} dur={1.6} taille={1.5} n={8} lumiere={50} seed={11} /><Poussiere5 p={[0, 0, -22]} age={u - 0.03} rayon={3.2} n={10} taille={0.8} c="#a89478" /><Eclats5 p={[0, 1.8, -22]} age={u} n={18} vitesse={10} taille={0.32} seed={4} mat={ROC} /></>;
	return <><Lumiere5 p={c} age={u} dur={1.6} forme="rayons" s={1.5} lumiere={50} /><Etincelles5 p={c} age={u - 0.04} n={30} c="#fff4c8" vitesse={14} /></>;
};
/** Un plan d'orbe qui explose : l'élève a la main dessus, le visage pris dans la lumière. */
const planOrbe = (n: string, t: number, el: ElO, vue: Vue, tenue: Tenue4, avance = 0.17): Plan => ({n, t, lieu: "salle", vue, sujet: TETE_T, rayon: 3, chocs: [t - 0.02], ecl: {forcePerso: 1.3},
	jeu: ({t: tt}) => <><Toucheur tenue={tenue} t={tt} l={1} nom={"O" + n} expr={[[0, "surpris"], [t + 0.18, "joie"]]} incline={[-8 * sp(tt, t - avance), 0]} humeur="nerveux" /><Explosion el={el} t={tt} t0={t - avance} /></>});
const T_O = [0, M(0, "monde") - 0.03, M(0, "quinze") - 0.05, M(0, "une") - 0.04, M(0, "choisit") - 0.05];
const T_C = {r: L(1, 0) - 0.08, b: L(2, 0) - 0.06, v: L(3, 0) - 0.07, vi: L(4, 0) - 0.06};

// ---- 1 : le général et son mur de flammes
const GEN_P: V3 = [-4.2, 0, 8], T_MURFEU = M(1, "feu") + 0.02;
/** Rangs de soldats derrière le général (face à +x) : poings levés à `t0`, cri. */
const ARMEE = Array.from({length: 10}, (_, i) => ({i, p: [-8.2 - (i % 2) * 2.4 - Math.floor(i / 4) * 0.3, 0, 2.5 + (i % 5) * 2.6 + (i % 2) * 0.8] as V3}));
const Armee: React.FC<{t: number; t0: number}> = ({t, t0}) => <>{ARMEE.map((s) => {
	const k = sp(t, t0 + (s.i % 5) * 0.04, 190);
	const a = mix(pose("repos", t), {...BRAS_LEVES, cou: [-12, 0, 0]}, Math.min(1.1, k));
	return <Perso4 key={s.i} nom={"Sol" + s.i} {...(s.i % 2 ? SOLDAT_B : SOLDAT_A)} pos={s.p} lacet={88 + (s.i % 3 - 1) * 5} t={t + s.i * 0.4} ampl={0.4} expr={t > t0 ? "colere" : "determine"} a={a} vif={0.6} />;
})}</>;
const Mur: React.FC<{t: number}> = ({t}) => <><Feu5 p={[3.0, 0, 1.6]} age={t - T_MURFEU} dur={4} forme="mur" long={22} s={2.6} lumiere={80} /><Etincelles5 p={[2, 4, 2]} age={t - T_MURFEU - 0.05} n={30} vitesse={11} /></>;
const PLAN_GENERAL: Plan = {n: "1b", t: M(1, "le") - 0.06, lieu: VG, vue: gros([GEN_P[0], 6.0, GEN_P[2]], 18, 13, {fov: 44, pas: 1.4, flou: 2, tourne: 6, dy: -1.2}), sujet: [GEN_P[0], 5.2, GEN_P[2]], rayon: 3, chocs: [T_MURFEU], ecl: {...ECL_REF.villeJour, forcePerso: 1.6},
	jeu: ({t}) => <><Perso4 nom="Gen" {...GENERAL} pos={GEN_P} lacet={90} t={t} ampl={0.3} expr={[[0, "determine"], [T_MURFEU, "colere"]]} a={poser(lancerFeu(t - T_MURFEU))} vif={0.4} parties={VIF.souffle} /><Mur t={t} /><Armee t={t} t0={T_MURFEU + 0.2} /></>};
const PLAN_ARMEE: Plan = {n: "1c", t: M(1, "tu") - 0.05, lieu: VG, vue: {de: [3.5, 6.5, 24], vers: [-4.5, 4.2, 5], a: [3.0, 5.8, 22], aVers: [-4.5, 4.4, 5.5], fov: 50, flou: 0}, sujet: [GEN_P[0], 5.2, GEN_P[2]], rayon: 6, ecl: {...ECL_REF.villeJour, forcePerso: 1.4},
	jeu: ({t}) => <><Perso4 nom="Gen" {...GENERAL} pos={GEN_P} lacet={90} t={t} ampl={0.3} expr="colere" a={poser(ordonner(t - M(1, "commandes") + 0.1))} vif={0.4} parties={VIF.souffle} /><Mur t={t} /><Armee t={t} t0={T_MURFEU + 0.2} /></>};

// ---- 2 : la fontainière fait jaillir la fontaine du roi
const FONT_P: V3 = [-2.6, 0, -25.4], PUITS_P: V3 = [1.0, 0, -31], T_JET_EAU = M(2, "l'eau") + 0.02;
const Jaillit: React.FC<{t: number}> = ({t}) => <><Puits p={PUITS_P} /><Eau5 p={[PUITS_P[0], 1.2, PUITS_P[2]]} age={t - T_JET_EAU} dur={4} forme="colonne" s={2.3} lumiere={60} /><Etincelles5 p={[PUITS_P[0], 20, PUITS_P[2]]} age={t - T_JET_EAU - 0.4} n={30} c="#cfeaff" vitesse={9} /></>;
const PLAN_FONTAINE: Plan = {n: "2b", t: M(2, "l'eau") - 0.08, lieu: VG, vue: {de: [6.4, 3.6, -15.5], vers: [-1.4, 6.0, -27.5], a: [6.0, 3.4, -16.6], aVers: [-1.2, 6.8, -27.8], fov: 50, flou: 2}, sujet: [FONT_P[0], 4.7, FONT_P[2]], rayon: 3, ecl: {...ECL_REF.villeJour, forcePerso: 1.5},
	jeu: ({t}) => <><Perso4 nom="Font" {...FONTAINIERE} pos={FONT_P} lacet={150} t={t} ampl={0.3} expr={[[0, "determine"], [T_JET_EAU + 0.1, "joie"]]} a={poser(lancerEau(t - T_JET_EAU))} vif={0.4} parties={VIF.souffle} /><Jaillit t={t} /></>};
const ROI_P: V3 = [3.4, 0, -19.5];
const applaudir = (t: number): Angles4 => {const c = Math.abs(Math.sin(t * 9)); return {...pose("repos", t), brasD: [62, -14, 70 + 22 * c, 10, 0], brasG: [62, -14, 70 + 22 * c, 10, 0], cou: [-14, 0, 0]};};
const PLAN_ROI: Plan = {n: "2c", t: M(2, "fontaines") - 0.05, lieu: VG, vue: {de: [5.8, 3.0, -9.5], vers: [0.6, 9.5, -31], a: [5.4, 2.8, -10.6], aVers: [0.6, 10.5, -31], fov: 54, flou: 0}, sujet: [ROI_P[0], 5.0, ROI_P[2]], rayon: 3, ecl: {...ECL_REF.villeJour, forcePerso: 1.5},
	jeu: ({t}) => <><Jaillit t={t} /><Perso4 nom="Font" {...FONTAINIERE} pos={FONT_P} lacet={150} t={t} ampl={0.3} expr="joie" a={poser(lancerEau(t - T_JET_EAU))} vif={0.4} parties={VIF.souffle} />
		<Perso4 nom="Roi" {...ROI} pos={ROI_P} lacet={-150} t={t} ampl={0.3} expr="joie" a={applaudir(t)} vif={0.5} parties={VIF.tete} />
		{[[6.2, -18.0], [0.4, -18.4]].map(([x, z], i) => <Perso4 key={i} nom={"RG" + i} {...(i ? GARDE4_B : GARDE4_A)} pos={[x, 0, z]} lacet={-160} t={t} ampl={0.3} expr="surpris" a={pose("repos", t)} />)}</>};

// ---- 3 : le maçon fait monter les remparts
const MACON_P: V3 = [-2.8, 0, -24.2], T_MUR = M(3, "terre") - 0.06;
const Rempart: React.FC<{t: number}> = ({t}) => {const k = lis(k01(t, T_MUR - 0.05, T_MUR + 0.9)); return <>
	<MurMonte p={[-0.6, 0, -31]} k={k} w={15} rangs={12} t={t} />
	<Poussiere5 p={[-0.6, 0, -30]} age={t - T_MUR} rayon={5} n={12} taille={1.1} c="#b8a486" />
	<Eclats5 p={[-0.6, 0.4, -29.5]} age={t - T_MUR} n={16} vitesse={8} taille={0.28} seed={9} mat={ROC} /></>;};
const PLAN_MUR: Plan = {n: "3b", t: M(3, "la") - 0.05, lieu: VG, vue: {de: [1.6, 2.6, -11.0], vers: [-2.2, 5.0, -28], a: [2.0, 2.4, -13.0], aVers: [-1.4, 5.6, -28], fov: 48, flou: 0}, sujet: [MACON_P[0], 4.7, MACON_P[2]], rayon: 3, chocs: [T_MUR], ecl: {forcePerso: 1.7, ...ECL_REF.villeJour, ...PEAU_FONCEE},
	jeu: ({t}) => <><Rempart t={t} /><Perso4 nom="Macon" {...MACON} pos={MACON_P} lacet={6} t={t} ampl={0.3} expr={[[0, "determine"], [T_MUR - 0.1, "colere"]]} a={lancerTerre(t - T_MUR)} vif={0.3} parties={VIF.souffle} /></>};
const PLAN_REMPART: Plan = {n: "3c", t: M(3, "tu") - 0.05, lieu: VG, vue: {de: [-3.5, 1.0, -5.0], vers: [-0.5, 8.5, -31], a: [-3.0, 0.9, -7.0], aVers: [-0.5, 10.5, -31], fov: 58, flou: 0}, sujet: [MACON_P[0], 4.7, MACON_P[2]], rayon: 5, chocs: [T_MUR + 0.5], ecl: {...ECL_REF.villeJour, ...PEAU_FONCEE, forcePerso: 1.4},
	jeu: ({t}) => <><Rempart t={t} /><Perso4 nom="Macon" {...MACON} pos={MACON_P} lacet={6} t={t} ampl={0.3} expr="colere" a={lancerTerre(t - T_MUR)} vif={0.3} parties={VIF.souffle} />
		{[[5.2, -20.5, -150], [-6.2, -21.0, 160]].map(([x, z, l], i) => <Perso4 key={i} nom={"Ba" + i} {...PASSANTS_SOIR[i + 2]} pos={[x, 0, z]} lacet={l} t={t} ampl={0.4} expr="surpris" humeur="nerveux" a={recul(t - T_MUR - 0.15 - i * 0.1, i + 4)} />)}</>};

// ---- 4 : la foudre explose dans la rue ; une chance sur mille
const T_FOUDRE = M(4, "foudre");
const zLivreur = (t: number) => -63 + (t - (M(4, "la") - 0.4)) * 27;
const PLAN_LIVREUR: Plan = {n: "4b", t: M(4, "la") - 0.06, lieu: VG, vue: {de: [4.6, 1.5, -33], vers: [1.5, 3.2, zLivreur(M(4, "la") - 0.06)], aVers: [1.4, 3.4, zLivreur(M(4, "une") - 0.08)], a: [4.8, 1.4, -33.6], fov: 44, flou: 0, penche: -4}, sujet: null, kf: lineaire, chocs: [T_FOUDRE],
	jeu: ({t}) => {
		const z = zLivreur(t), trace = (x: number): V3 => [1.5, 3.1, zLivreur(x)];
		return <>
			<Perso4 nom="Livr" {...LIVREUR} pos={[1.5, 0, z]} lacet={0} t={t} ampl={0} expr="determine" a={courseFoudre(t)} vif={0} objetG={<Colis />} />
			<TraineeFoudre trace={trace} t={t} long={0.32} />
			<Foudre5 p={[1.5, 3.4, z - 0.6]} age={t - 7.0} dur={9} forme="sphere" r={1.05} lumiere={70} />
			{t > T_FOUDRE - 0.02 && <Foudre5 p={[1.5, 0, z]} age={t - T_FOUDRE} dur={0.5} forme="eclair" h={14} lumiere={160} seed={4} />}
			{t > T_FOUDRE - 0.02 && <Foudre5 p={[-1.5, 0, -40]} age={t - T_FOUDRE - 0.06} dur={0.6} forme="eclair" h={18} lumiere={0} seed={7} />}
			<Eclats5 p={[1.5, 0.3, -41]} age={t - T_FOUDRE} n={14} vitesse={9} taille={0.25} seed={14} mat={ROC} />
			{[[-5.5, -40, 90], [6.2, -46, -70]].map(([x, zz, l], i) => <Perso4 key={i} nom={"PL" + i} {...PASSANTS_SOIR[i]} pos={[x, 0, zz]} lacet={l} t={t} ampl={0.4} expr="surpris" humeur="nerveux" a={recul(t - T_FOUDRE + 0.05, i)} />)}
		</>;
	}};
// 4c : « une chance sur mille » : Zéphine, sourire en coin, la foudre qui crépite autour d'elle (orbe violette)
const PLAN_ZEPHINE: Plan = {n: "4c", t: M(4, "une") - 0.06, lieu: "salle", vue: gros([TOUCHE[0], 4.75, TOUCHE[2]], 214, 10, {flou: 3, pas: 1.8, fov: 34, tourne: 12}), sujet: [TOUCHE[0], 4.7, TOUCHE[2]], rayon: 2.6, chocs: [M(4, "chance")],
	jeu: ({t}) => <><Toucheur tenue={ZEPHINE} t={t} l={1} nom="Ze" expr="malice" incline={[-5, 0]} humeur="fier" /><Foudre5 p={[0, 5.1, -22]} age={t - M(4, "une") + 0.1} dur={1.2} forme="eclair" h={11} lumiere={160} /><Foudre5 p={[-2.6, 3.2, -18]} age={t - M(4, "chance")} dur={0.6} forme="eclair" h={6} lumiere={0} seed={22} /></>};

// ---- 5 : la lumière (blasé, allumeur, rue, fillette)
const T_LANT = M(5, "lanternes") + 0.06, T_ENFANT = M(5, "tout") + 0.06;
const LANT_P: V3 = [-7.2, 0, 50], CAGE: V3 = [-6.1, 5.7, 50], ALLUMEUR_P: V3 = [-4.3, 0, 47.7];
const rue = (t: number, t0: number, i: number) => lis(k01(t, t0 + i * 0.09, t0 + i * 0.09 + 0.2));
export const LanternesRue: React.FC<{t: number; t0?: number}> = ({t, t0 = 99}) => <>{[58, 66, 74].flatMap((z, i) => [-1, 1].map((c) => <LanterneRue5 key={`${z}${c}`} p={[c * 7.2, 0, z]} ry={c > 0 ? Math.PI : 0} on={rue(t, t0, i * 2 + (c > 0 ? 1 : 0))} t={t} g={i + c} />))}
	{[34, 42].flatMap((z, i) => [-1, 1].map((c) => <LanterneRue5 key={`b${z}${c}`} p={[c * 7.2, 0, z]} ry={c > 0 ? Math.PI : 0} on={1} t={t} g={i * 3 + c} />))}</>;
const PLAN_ALLUMEUR: Plan = {n: "5b", t: M(5, "tu") - 0.06, lieu: VG, vue: {de: [3.6, 4.5, 58.6], vers: [-4.6, 5.0, 48.8], a: [3.0, 4.6, 57.4], aVers: [-4.7, 5.1, 48.8], fov: 38, flou: 3}, sujet: [ALLUMEUR_P[0], 4.7, ALLUMEUR_P[2]], rayon: 3, ecl: {...ECL_REF.villeSoir, ...PEAU_FONCEE, forcePerso: 1.5},
	jeu: ({t}) => {
		const u = t - T_LANT, p = propsVif({nom: "Al", ...ALLUMEUR, pos: ALLUMEUR_P, lacet: -38, t, ampl: 0.3, expr: [[0, "vide"], [T_LANT + 0.35, "endormi"]], a: lancerLumiere(u, {variante: "pichenette"}), humeur: "las", vif: 0.6, parties: VIF.souffle});
		const doigt = paumeV(p, 0.1, -0.35), k = lis(k01(t, T_LANT, T_LANT + 0.28));
		const s: V3 = [mx(doigt[0], CAGE[0], k), mx(doigt[1], CAGE[1], k) + Math.sin(k * Math.PI) * 0.5, mx(doigt[2], CAGE[2], k)];
		return <>
			<PersoVif4 {...p} vif={0} />
			<LanterneRue5 p={LANT_P} on={lis(k01(t, T_LANT + 0.25, T_LANT + 0.42))} t={t} />
			{u > -0.02 && u < 0.32 && <Lumiere5 p={s} age={u + 0.02} dur={0.4} forme="etoile" s={0.14} lumiere={10} />}
			<LanternesRue t={t} />
		</>;
	}};
const PLAN_RUE_SOIR: Plan = {n: "5c", t: M(5, "Comme") - 0.05, lieu: VG, vue: {de: [2.5, 9.0, 72.5], vers: [0, 3.2, 48], a: [2.0, 8.2, 71.0], aVers: [0, 3.0, 46], fov: 44, flou: 0}, sujet: [0, 4.6, 62], rayon: 8, ecl: ECL_REF.villeSoir,
	jeu: ({t}) => <>
		<LanternesRue t={t} t0={M(5, "Comme") - 0.2} />
		{PASSANTS_SOIR.map((te, i) => {
			const x = [-3.6, 2.8, -1.0, 4.4][i], z0 = [38, 44, 32, 48][i], dirz = i % 2 ? -1 : 1, z = z0 + dirz * (t - 12) * 1.7;
			const p = propsVif({nom: "PS" + i, ...te, pos: [x, 0, z], lacet: dirz > 0 ? 0 : 180, t, ampl: 0.4, expr: (["calme", "sourire", "vide", "calme"] as Pi[])[i], a: combiner(pose("marcher", t, {vitesse: 0.75, phase: i * 0.3}), {brasD: [48, -16, 76, 18, -40]}, ["brasD"]), humeur: "calme", parties: VIF.marche});
			return <React.Fragment key={i}><PersoVif4 {...p} vif={0} /><Lumiere5 p={paumeV(p, 0.6, 0.15)} age={2 + i * 0.3} dur={20} forme="etoile" s={0.12} lumiere={8} /></React.Fragment>;
		})}
	</>};
const ENFANT_P: V3 = [2.4, 0, 47];
const PLAN_ENFANT: Plan = {n: "5d", t: M(5, "tout") - 0.06, lieu: VG, vue: gros([ENFANT_P[0], 3.9, ENFANT_P[2]], -18, 10, {flou: 5, pas: 1.2, fov: 34, tourne: 8}), sujet: [ENFANT_P[0], 4.2, ENFANT_P[2]], rayon: 2.4, ecl: {...ECL_REF.villeSoir, ...PEAU_FONCEE, forcePerso: 1.7},
	jeu: ({t}) => {
		const u = t - T_ENFANT, p = propsVif({nom: "Enf", ...ENFANT_LUM, pos: ENFANT_P, lacet: -18, t, ampl: 0.4, taille: 0.85, expr: [[0, "calme"], [T_ENFANT + 0.1, "endormi"]], a: lancerLumiere(u), humeur: "las", vif: 0.7, parties: VIF.haut});
		return <><PersoVif4 {...p} vif={0} />{u > 0 && <Lumiere5 p={paumeV(p, 0.6, 0.3)} age={u} dur={3} forme="etoile" s={0.2} lumiere={14} />}<LanternesRue t={t} t0={0} /></>;
	}};

// ---- 6 : l'orbe reste vide : jeté hors des murs (porte de ville, côté champs)
const T_JET_V = M(6, "jette") - 0.02, T_SOL_V = T_JET_V + 0.5;
const P0_V: V3 = [0, 3.0, 82.6], ATT_V: V3 = [0.6, 0, 93];
const GardesPorteVille: React.FC<{t: number}> = ({t}) => <>{[-1, 1].map((c) => <Perso4 key={c} nom={c > 0 ? "GA" : "GB"} {...(c > 0 ? GARDE4_A : GARDE4_B)} pos={[c * 1.8, 0, 81.8]} lacet={-c * 8} t={t} ampl={0.2} expr="mepris"
	a={enchainer([{t: -1, pose: (u) => ({...pose("repos", u), brasD: [40, -20, 60], brasG: [40, -20, 60]})}, {t: T_JET_V - 0.05, pose: {brasD: [96, -10, 4, 0, -20], brasG: [96, -10, 4, 0, -20], taille: [10, 0, 0], jambeD: [-24, 10]}, raideur: 230}, {t: T_JET_V + 0.7, pose: "repos"}], t)} />)}</>;
const PLAN_JET_V: Plan = {n: "6b", t: M(6, "on") - 0.05, lieu: VG, vue: {de: [3.4, 1.4, 104], vers: [0, 4.2, 82], a: [3.8, 1.2, 105.5], aVers: [0, 2.8, 88], fov: 46, flou: 0, penche: -3}, sujet: [0, 3, 86], rayon: 6, chocs: [T_SOL_V], ecl: {...ECL_REF.villeSoir, forcePerso: 1.4},
	jeu: ({t}) => <><Champs p={[0, 0, 90]} /><GardesPorteVille t={t} /><JeteCorps t={t} tj={T_JET_V} ts={T_SOL_V} p0={P0_V} pa={ATT_V} tenue={VILLAGEOIS} nom="Vi" /><Poussiere5 p={[ATT_V[0], 0, ATT_V[2]]} age={t - T_SOL_V} rayon={3.4} n={12} taille={1.2} c="#b89a74" /></>};
const PLAN_SOL_V: Plan = {n: "6c", t: M(6, "hors") - 0.04, lieu: VG, vue: {de: [5.0, 1.8, 103], vers: [0.4, 1.6, 91.5], a: [5.2, 1.6, 104], aVers: [0.4, 1.4, 91.8], fov: 44, flou: 2}, sujet: [0.6, 1.2, 93.4], rayon: 3, chocs: [T_SOL_V], ecl: {...ECL_REF.villeSoir, forcePerso: 1.4},
	jeu: ({t}) => <><Champs p={[0, 0, 90]} /><GardesPorteVille t={t} /><JeteCorps t={t} tj={T_JET_V} ts={T_SOL_V} p0={P0_V} pa={ATT_V} tenue={VILLAGEOIS} nom="Vi" /><Poussiere5 p={[ATT_V[0], 0, ATT_V[2]]} age={t - T_SOL_V} rayon={3.4} n={12} taille={1.2} c="#b89a74" /><Eclats5 p={[ATT_V[0], 0.3, ATT_V[2]]} age={t - T_SOL_V} n={12} vitesse={6} taille={0.2} seed={31} mat={ROC} /></>};

// ---------------------------------------------------------------- plans
export const S = "salle" as const, CH = "chaumiere" as const, TE = "terrasse" as const, VI = "vide" as const, CO = "cour" as const;
export const ecart = (zc: number) => (x: number, z: number) => Math.abs(x) < 9.5 ? lis(1 - cl((Math.abs(z - zc) - 1) / 3.5, 0, 1)) : 0;
const T_COME_MARCHE = L(14, 0);
const T_NAIA = L(12, 0) + 0.15;
const zCome = (t: number) => mx(3, -9.5, lis(k01(t, T_COME_MARCHE - 0.3, M(14, "Sa"))));
const T_FEU_COME = M(14, "Sa") + 0.04;
const T_DEBOUT = L(15, 0) + 0.05;

const PLANS: Plan[] = [
	// ======================================== A. ouverture en rafale (0-15,5 s)
	// ligne 0 : quatre orbes qui explosent, puis la salle entière dans la lumière blanche (« ton pouvoir »)
	planOrbe("o1", T_O[0], "feu", {de: [4.6, 2.3, -11.8], vers: [-0.2, 6.2, -22], a: [4.1, 2.2, -13.0], aVers: [-0.2, 6.6, -22], fov: 50, flou: 0}, ELEVE_FEU, 0.2),
	planOrbe("o2", T_O[1], "eau", {de: [-4.2, 2.6, -33.5], vers: [-0.4, 5.6, -21], a: [-3.6, 2.4, -32.2], aVers: [-0.4, 6.0, -21], fov: 52, flou: 0}, ELEVE_EAU),
	planOrbe("o3", T_O[2], "foudre", {de: [-11.0, 1.7, -19.6], vers: [0, 5.2, -22], a: [-9.8, 1.6, -19.9], aVers: [0, 5.6, -22], fov: 52, flou: 0}, ELEVE_FOUDRE),
	planOrbe("o4", T_O[3], "terre", {de: [6.4, 8.0, -31.5], vers: [-0.5, 2.6, -21], a: [5.8, 7.2, -30.4], aVers: [-0.5, 2.8, -21], fov: 50, flou: 0}, ELEVE_TERRE),
	{n: "o5", t: T_O[4], lieu: S, vue: {de: [0, 7.5, -4], vers: [0, 6.5, -30], a: [0, 12.5, 8], aVers: [0, 7.5, -32], fov: 56, flou: 0}, sujet: null, chocs: [T_O[4]],
		jeu: ({t}) => <><Allee t={t} expr="surpris" vers={TETE_T} /><Toucheur tenue={ELEVE_LUMIERE} t={t} l={1} nom="E5" /><Gardes t={t} /><Directrice t={t} /><Explosion el="lumiere" t={t} t0={T_O[4] - 0.12} /></>},
	// ligne 1 : rouge → le général et son mur de flammes → l'armée
	planOrbe("1a", T_C.r, "feu", gros([TOUCHE[0], 4.75, TOUCHE[2]], 214, 10, {flou: 2, pas: 1.6, fov: 40, tourne: -10}), ELEVE_FEU),
	PLAN_GENERAL, PLAN_ARMEE,
	// ligne 2 : bleu → la fontainière → la fontaine du roi
	planOrbe("2a", T_C.b, "eau", {de: [-9.8, 4.6, -26.4], vers: [-0.2, 5.6, -20.0], a: [-8.4, 5.2, -24.8], aVers: [-0.2, 6.6, -20.0], fov: 50, flou: 1}, ELEVE_EAU),
	PLAN_FONTAINE, PLAN_ROI,
	// ligne 3 : vert → le maçon → les remparts
	planOrbe("3a", T_C.v, "terre", {de: [2.4, 6.6, -36.5], vers: [-0.4, 3.4, -21.5], a: [1.9, 6.0, -34.4], aVers: [-0.4, 3.8, -21.5], fov: 46, flou: 0}, ELEVE_TERRE),
	PLAN_MUR, PLAN_REMPART,
	// ligne 4 : violet → l'éclair dans la rue → Zéphine, une chance sur mille
	planOrbe("4a", T_C.vi, "foudre", {de: [9.6, 1.2, -25.2], vers: [-1.4, 6.2, -20.2], a: [8.4, 0.9, -23.8], aVers: [-1.4, 8.0, -20.2], fov: 58, flou: 1}, ELEVE_FOUDRE),
	PLAN_LIVREUR, PLAN_ZEPHINE,
	// ligne 5 : « Et blanc, la lumière » : l'élève blasé et sa lueur minuscule (la chute), l'allumeur, la rue, la fillette
	{n: "5a", t: L(5, 0) - 0.04, lieu: S, st: 1600, vue: gros([TOUCHE[0], 4.1, TOUCHE[2]], 188, 10.5, {flou: 4, pas: 1.2, fov: 36, tourne: -8, dy: 0.6}), sujet: [TOUCHE[0], 4.6, TOUCHE[2]], rayon: 2.6, ecl: {forcePerso: 1.3},
		jeu: ({t}) => {
			const tm = M(5, "blanc") - 0.05;
			const a = enchainer([{t: -1, pose: mainOrbe(1)}, {t: tm, pose: {...pose("repos", t), brasD: [44, -34, 74, 18, -36], cou: [8, 0, 6]}, raideur: 120}], t);
			const p: Perso4Props = {nom: "El", ...ELEVE_LUMIERE, pos: TOUCHE, lacet: 180, t, ampl: 0.3, a};
			return <><Perso4 {...p} expr={[[0, "calme"], [M(5, "lumière"), "vide"]]} regard={[0.6, -0.2]} humeur="las" />{t > tm + 0.3 && <Lumiere5 p={paume(p, 0.7, 0.2)} age={t - tm - 0.3} dur={6} forme="etoile" s={0.26} lumiere={12} />}<RebondFace p={[-3.4, 5.2, -24.0]} /></>;
		}},
	PLAN_ALLUMEUR, PLAN_RUE_SOIR, PLAN_ENFANT,
	// ligne 6 : l'orbe reste vide (le villageois) → jeté par les gardes hors de la porte de ville → il rebondit dans la poussière
	{n: "6a", t: L(6, 0) - 0.02, lieu: S, vue: {de: [-9.2, 5.0, -30.8], vers: [-0.7, 4.4, -20.8], a: [-8.0, 4.8, -29.0], aVers: [-0.9, 4.6, -20.6], fov: 40, flou: 2}, sujet: TETE_T, rayon: 2.8, ecl: {forcePerso: 1.4},
		jeu: ({t}) => <><Toucheur tenue={VILLAGEOIS} t={t} l={1} nom="Vi" expr={[[0, "determine"], [M(6, "vide"), "malheureux"]]} extra={{cou: [mx(0, 14, k01(t, M(6, "vide"), M(6, "on"))), 0, 0]}} /><Rebond /><RebondFace p={[-4.0, 5.6, -24.0]} /></>},
	PLAN_JET_V, PLAN_SOL_V,
	// ======================================== B. la chaumière (13-22,6 s)
	{n: "14", t: L(7, 0), lieu: CH, vue: gros([MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], 45, 10, {flou: 5, pas: 1.8}), sujet: [MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], rayon: 2.4, ecl: {etal: {expo: 1.1}},
		jeu: ({t}) => <><Mere t={t} coud /><MiloChaise t={t} expr={[[0, "calme"], [M(7, "Milo"), "sourire"]]} /></>},
	{n: "15", t: M(7, "Ma"), lieu: CH, vue: {de: [5.6, 6.6, 4.2], vers: [-3.6, 3.8, -3.8], a: [4.2, 6.1, 2.8], aVers: [-3.6, 3.9, -4.0], fov: 54, flou: 0}, sujet: [-2.8, 5.0, -5.6], rayon: 4,
		jeu: ({t}) => <><Mere t={t} coud /><MiloChaise t={t} expr="calme" /></>},
	{n: "16", t: M(7, "avec") - 0.05, lieu: CH, vue: {de: [3.0, 5.3, 0.9], vers: [-2.95, 4.0, -4.4], a: [2.5, 5.1, 0.2], aVers: [-2.95, 4.0, -4.4], fov: 40, flou: 6}, sujet: [-2.8, 3.75, -4.4], rayon: 2.0, ecl: {forcePerso: 0.4, force: 0.8}, st: 1500,
		jeu: ({t}) => <><Mere t={t} coud /><MiloChaise t={t} expr="calme" /></>},
	// 17 : « Son seul pouvoir » : elle pose l'aiguille et lève les mains devant la bougie (geste lancé à la 1re image)
	{n: "17", t: L(8, 0), lieu: CH, vue: gros([-3.4, 5.2, -6.0], -28, 11, {flou: 4, pas: 1.6, dy: 0.5, fov: 40}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.6, ecl: {forcePerso: 0.7, etal: {expo: 1.0}},
		jeu: ({t}) => <><Mere t={t} /><MiloChaise t={t} expr="calme" /></>},
	// 18 : l'oiseau bat des ailes sur le mur, au-dessus d'elle ; Milo le regarde en souriant
	{n: "18", t: M(8, "faire") - 0.04, lieu: CH, vue: {de: [3.4, 6.4, 4.6], vers: [-5.4, 5.4, -6.2], a: [2.6, 6.8, 3.6], aVers: [-5.6, 5.6, -6.2], fov: 52, flou: 0}, sujet: [-2.8, 5.2, -6.0], rayon: 4, ecl: {forcePerso: 0.8, etal: {expo: 1.0}},
		jeu: ({t}) => <><Mere t={t} /><MiloChaise t={t} lacet={140} regard={[0.2, 0.7]} expr={[[0, "surpris"], [M(8, "ombres"), "joie"]]} /></>},
	// ---- v9, ligne 9 : la quinte de toux, Milo inquiet, les pièces trop rares, la mère tousse encore
	{n: "19", t: L(9, 0) - 0.02, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -44, 10.5, {flou: 5, pas: 1.4, dy: -0.4}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {forcePerso: 0.7}, chocs: [T_TOUX + 0.02],
		jeu: ({t}) => <MereV9 t={t} />},
	{n: "19b", t: M(9, "plus", 0, 0) - 0.05, lieu: CH, vue: gros([MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], 95, 9.5, {flou: 5, pas: 1.4}), sujet: [MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], rayon: 2.4,
		jeu: ({t}) => <><MereV9 t={t} /><MiloChaise t={t} expr={[[0, "surpris"], [M(9, "plus", 0, 0) + 0.15, "malheureux"]]} lacet={125} regard={[0.1, 0.15]} /></>},
	{n: "19c", t: M(9, "Et") - 0.05, lieu: CH, vue: {de: [-1.8, 6.6, 0.4], vers: [-2.95, 3.45, -2.4], a: [-2.0, 6.2, -0.1], aVers: [-2.95, 3.45, -2.4], fov: 34, flou: 6}, sujet: [-2.85, 3.5, -2.4], rayon: 1.4, ecl: {forcePerso: 0.4, force: 0.85}, st: 1500,
		jeu: ({t}) => <><Pieces t={t} /><MereV9 t={t} /></>},
	{n: "19d", t: M(9, "soignent") - 0.05, lieu: CH, vue: {de: [-2.6, 5.4, 3.4], vers: [-4.6, 4.3, -5.8], a: [-2.8, 5.2, 2.6], aVers: [-4.6, 4.3, -5.8], fov: 48, flou: 0}, sujet: [-3.6, 4.8, -5.8], rayon: 3.4, ecl: {forcePerso: 0.8},
		jeu: ({t}) => <><MereV9 t={t} /><MiloPres t={t} expr={[[0, "peur"], [T_TOUX2 + 0.9, "triste"]]} /><Pieces t={t} /></>},
	// ---- ligne 10 : « Entre à l'académie, Milo. Pour nous deux. » : elle lui prend la main
	{n: "20", t: L(10, 0) - 0.05, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -48, 10.5, {flou: 5, pas: 1.3, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {forcePerso: 0.75},
		jeu: ({t}) => <><MereV9 t={t} parle /><MiloPres t={t} expr="triste" /></>},
	{n: "20c", t: M(10, "Pour") - 0.45, lieu: CH, vue: gros([MILO_PRES_A.pos[0], 4.6, MILO_PRES_A.pos[2]], 15, 8.5, {flou: 5, pas: 1.2, fov: 34}), sujet: [MILO_PRES_A.pos[0], 4.6, MILO_PRES_A.pos[2]], rayon: 2.4, ecl: {forcePerso: 0.45, force: 0.8},
		jeu: ({t}) => <><MereV9 t={t} parle /><MiloPres t={t} expr={[[0, "triste"], [M(10, "Pour") + 0.1, "determine"]]} regard={[0.25, 0.25]} /></>},
	// ======================================== C. la cérémonie (22,6-34,5 s)
	{n: "21", t: L(11, 0), lieu: S, vue: {de: [0, 22, 26], vers: [0, 6, -30], a: [0, 10, -2], aVers: [0, 6, -40], fov: 54, flou: 0}, sujet: null,
		jeu: ({t}) => <><Allee t={t} expr="sourire" /><MiloFile t={t} /><Gardes t={t} /><Directrice t={t} /></>},
	{n: "22", t: M(11, "toute"), lieu: S, vue: {de: [-6.0, 7.6, 3.5], vers: [-23.5, 7.0, -0.5], a: [-7.4, 7.9, 0.2], aVers: [-23.5, 7.2, -3.2], fov: 42, flou: 0}, sujet: [-21.5, 6.3, -1], rayon: 8, ecl: {forcePerso: 1.3},
		jeu: ({t}) => <><Tribune t={t} mode="calme" /><PremierRang t={t} t0={-5} places={PR_18} /></>},
	{n: "23", t: L(12, 0), lieu: S, vue: {de: [5.2, 1.4, -8.4], vers: [-0.6, 11, -40], a: [4.8, 1.3, -10.2], aVers: [-0.6, 13.5, -40], fov: 60, flou: 0}, sujet: TETE_T, rayon: 3,
		jeu: ({t}) => <><Lanceur tenue={NAIA} t={t} nom="Na" expr={[[0, "calme"], [T_NAIA - 0.2, "determine"], [T_NAIA + 0.3, "joie"]]} a={lancerEau(t - T_NAIA, {depart: mainOrbe(1)})} /><Eau5 p={[0, 4.9, -22.6]} age={t - T_NAIA + 0.2} dur={2.1} forme="colonne" s={2.0} lumiere={110} /><Gardes t={t} /></>},
	// 24 : la vague monte jusqu'aux vitraux : contre-plongée qui suit le sommet
	{n: "24", t: M(12, "vague"), lieu: S, vue: {de: [9.0, 3.0, -9.0], vers: [0, 12, -22.6], a: [8.0, 2.6, -10.5], aVers: [0, 22, -22.6], fov: 62, flou: 0}, sujet: null, chocs: [M(12, "vitraux")],
		jeu: ({t}) => <><Lanceur tenue={NAIA} t={t} nom="Na" expr="joie" a={lancerEau(t - T_NAIA, {depart: mainOrbe(1)})} /><Eau5 p={[0, 4.9, -22.6]} age={t - T_NAIA + 0.2} dur={2.7} forme="colonne" s={2.0} lumiere={110} /><Etincelles5 p={[0, 18, -22.6]} age={t - M(12, "vitraux")} n={26} c="#bfe4ff" vitesse={10} /></>},
	{n: "25", t: L(13, 0), lieu: S, vue: {de: [-6.8, 2.0, -35.0], vers: [-1.2, 4.6, -19.6], a: [-6.0, 1.7, -33.4], aVers: [-1.2, 4.9, -19.6], fov: 46, flou: 0}, sujet: [TOUCHE[0], 4.8, TOUCHE[2]], rayon: 3, chocs: [M(13, "fendu")], ecl: {forcePerso: 1.3},
		jeu: ({t}) => {const t0 = M(13, "fendu") - 0.12; return <><Lanceur tenue={BASTIEN} t={t} nom="Ba" expr={[[0, "determine"], [t0 - 0.2, "colere"]]} a={lancerTerre(t - t0, {variante: "frappe", depart: mainOrbe(1)})} /><Terre5 p={[-3.2, 0, -27.6]} age={t - t0} dur={1.4} taille={1.5} n={7} lumiere={70} seed={5} /><Poussiere5 p={[-3.2, 0, -27.6]} age={t - t0 - 0.04} rayon={2.4} n={7} taille={0.42} seed={6} c="#a89478" /><Eclats5 p={[-3.2, 0.6, -27.6]} age={t - t0 - 0.02} n={14} vitesse={9} taille={0.32} seed={8} mat={ROC} /></>;}},
	// 26 : réaction : trois élèves du premier rang reculent, éclats de pierre devant eux
	{n: "26", t: M(13, "sol") - 0.06, lieu: S, vue: gros([5.6, 4.6, -12.2], -100, 11, {flou: 3, pas: -1.2, fov: 38}), sujet: [5.6, 4.7, -12.2], rayon: 3.4, chocs: [M(13, "sol")], ecl: {forcePerso: 1.4},
		jeu: ({t}) => {const r = sp(t, M(13, "sol") - 0.1, 220); return <>
			{[[5.0, -12.6, -70], [6.6, -10.4, -80], [6.2, -14.6, -60]].map(([x, z, l0], i) => <Perso4 key={i} nom={"R" + i} {...fig(70 + i)} pos={[x, 0, z]} lacet={l0} t={t + i} ampl={0.3} expr={(["choque", "peur", "surpris"] as Pi[])[i]}
				a={poser(recul(t - M(13, "sol") + 0.1 - i * 0.04, i * 3 + 1))} humeur="tendu" vif={0.5} />)}
			<Eclats5 p={[0.5, 1.5, -13]} age={t - M(13, "sol") + 0.2} n={16} vitesse={11} taille={0.3} seed={12} mat={ROC} />
		</>;}},
	{n: "27", t: L(14, 0), lieu: S, vue: {de: [1.4, 4.7, -9.6], vers: [0, 4.5, 3], a: [1.2, 4.7, -15.0], aVers: [0, 4.5, -3.5], fov: 40, flou: 2}, sujet: null,
		jeu: ({t}) => {const z = zCome(t); return <><Perso4 nom="Come" {...COME} pos={[-1.2, 0, z]} lacet={180} t={t} expr="moqueur" a={pose("marcher", t, {vitesse: 1.15})} /><Allee t={t} ecarte={ecart(z)} expr="surpris" /></>;}},
	// 28 : « le fils du gouverneur » : gros plan de Côme qui avance, caméra qui recule devant lui
	{n: "28", t: M(14, "le", 0, 0) - 0.04, lieu: S, vue: gros([-1.2, 4.75, -6.6], 180, 8.5, {flou: 5, pas: -1.6, fov: 34}), sujet: [-1.2, 4.7, -6.6], rayon: 2.4, ecl: {forcePerso: 1.4},
		jeu: ({t}) => <Perso4 nom="Come" {...COME} pos={[-1.2, 0, zCome(t)]} lacet={180} t={t} expr={[[0, "moqueur"], [M(14, "gouverneur"), "mepris"]]} a={pose("marcher", t, {vitesse: 1.15})} />},
	// 29 : la main de Côme, la flamme jaillit (contre-plongée basse)
	{n: "29", t: M(14, "Sa") - 0.04, lieu: S, vue: {de: [3.0, 0.9, -6.0], vers: [-0.6, 9, -22], a: [2.8, 0.9, -7.0], aVers: [-0.6, 11, -22], fov: 66, flou: 0}, sujet: [TOUCHE[0], 4.7, TOUCHE[2]], rayon: 3, chocs: [T_FEU_COME],
		jeu: ({t}) => <><Lanceur tenue={COME} t={t} nom="Come" expr={[[0, "determine"], [T_FEU_COME, "joie"]]} a={lancerFeu(t - T_FEU_COME, {depart: mainOrbe(1)})} /><Feu5 p={[0, 4.9, -23.5]} age={t - T_FEU_COME} dur={3.0} forme="colonne" s={2.4} lumiere={140} /><Anneau5 p={[0, 0, -22]} age={t - T_FEU_COME} rayon={16} c="#fff0c0" /></>},
	// 30 : la flamme lèche le plafond : la caméra monte avec elle jusqu'aux poutres
	{n: "30", t: M(14, "léché") - 0.04, lieu: S, vue: {de: [7.0, 6, -9.5], vers: [0, 12, -23], a: [6.4, 9, -10.0], aVers: [0, 24, -23], fov: 64, flou: 0}, sujet: null, chocs: [M(14, "plafond")],
		jeu: ({t}) => <><Lanceur tenue={COME} t={t} nom="Come" expr="joie" a={lancerFeu(t - T_FEU_COME, {depart: mainOrbe(1)})} /><Feu5 p={[0, 4.9, -23.5]} age={t - T_FEU_COME} dur={3.0} forme="colonne" s={2.4} lumiere={140} /><Etincelles5 p={[0, 24, -23]} age={t - M(14, "plafond") + 0.1} n={40} vitesse={14} /></>},
	{n: "31", t: L(15, 0), lieu: S, vue: {de: [-6.0, 7.6, 1.5], vers: [-23.5, 7.0, -2.5], a: [-7.4, 8.0, 0.2], aVers: [-23.5, 7.4, -3.4], fov: 42, flou: 0}, sujet: [-21.5, 6.3, -1], rayon: 8, ecl: {forcePerso: 1.3},
		jeu: ({t}) => <><Tribune t={t} t0={T_DEBOUT - 0.15} mode="leve" /><PremierRang t={t} t0={T_DEBOUT - 0.1} places={PR_18} /><Feu5 p={[0, 4.9, -23.5]} age={t - T_FEU_COME} dur={3.0} forme="colonne" s={2.4} lumiere={140} /></>},
	{n: "32", t: M(15, "d'un") - 0.04, lieu: S, vue: gros([-16.9, 4.9, -1.0], 88, 10, {flou: 4, pas: 1.4, fov: 40}), sujet: [-16.9, 4.9, -1.0], rayon: 3, ecl: {forcePerso: 1.3},
		jeu: ({t}) => <><Tribune t={t} t0={T_DEBOUT - 0.15} mode="leve" /><PremierRang t={t} t0={T_DEBOUT - 0.1} places={PR_18} /></>},
	// 33 : « Dépêche-toi, le paysan » : Côme revient, bouscule Milo
	{n: "33", t: L(16, 0) - 0.04, lieu: S, vue: {de: [10.5, 5.2, -21.5], vers: [-0.1, 4.2, -12.5], a: [9.4, 5.2, -20.6], aVers: [-0.1, 4.2, -11.9], fov: 44, flou: 1}, sujet: [1.4, 4.7, -11.5], rayon: 4,
		jeu: ({t}) => {const t0 = L(16, 0) - 0.3, z = mx(-17.5, -6.5, lis(k01(t, t0, t0 + 1.35))), s = lev(t, M(16, "le") - 0.1, 200), s1 = Math.min(1, s);
			return <>
				<Perso4 nom="Mi" {...MILO} pos={[MILO_FILE[0] + 0.9 * s1, 0, MILO_FILE[2] + 0.3 * s]} lacet={180 - 22 * s} t={t} expr={s > 0.1 ? "surpris" : "determine"} a={{...pose("repos", t), racine: [0, 0, -10 * s], taille: [-4 * s, -6 * s, 0], brasD: [s * 26, 18 * s, 20], brasG: [s * 34, 14, 20], jambeD: [-14 * s, 10 * s], jambeG: [8 * s, 4]}} />
				<Perso4 nom="Come" {...COME} pos={[0.4, 0, z]} lacet={-8} t={t} expr="moqueur" parle={en("come", t)} a={combiner(pose("marcher", t), {brasG: [s > 0.1 ? 26 : 10, 12, 30]}, ["brasG"])} /></>;}},
	{n: "34", t: M(16, "paysan") - 0.12, lieu: S, vue: gros([0.4, 4.75, -6.5], 150, 10, {flou: 5, pas: 1.4}), sujet: [0.4, 4.7, -6.5], rayon: 2.5,
		jeu: ({t}) => {const t0 = M(16, "paysan") - 0.12; return <><Perso4 nom="Come" {...COME} pos={[0.4, 0, -6.5]} lacet={mx(60, 196, lis(k01(t, t0 - 0.1, t0 + 0.25)))} t={t} expr={[[0, "moqueur"], [M(16, "paysan") + 0.15, "mepris"]]} parle={en("come", t)} a={pose("brasCroises", t)} /><Allee t={t} /></>;}},
	// ======================================== D. rien (34,5-38,9 s)
	{n: "35", t: L(17, 0), lieu: S, vue: {de: [-9.8, 5.0, -24.2], vers: [-0.9, 4.4, -20.5], a: [-9.0, 4.95, -23.7], aVers: [-0.9, 4.4, -20.5], fov: 34, flou: 7}, sujet: [-0.7, 4.4, -20.6], rayon: 2.4, ecl: {forcePerso: 1.2},
		jeu: ({t}) => <><Toucheur tenue={MILO} t={t} l={lis(k01(t, L(17, 0) - 0.25, M(17, "main")))} nom="Mi" expr="determine" /><Rebond /><RebondFace p={[-4.5, 5.8, -23.5]} /></>},
	// 36 : « J'ai pensé à ma mère » : il ferme les yeux ; 36b : souvenir, la mère qui lui prend la main à la bougie (flash chaud)
	{n: "36", t: M(17, "J'ai", 0, 1) - 0.06, lieu: S, vue: {de: [-2.4, 3.4, -27.8], vers: [-1.5, 4.7, -18.9], a: [-2.1, 3.5, -26.8], aVers: [-1.5, 4.7, -18.9], fov: 34, flou: 6}, sujet: TETE_T, rayon: 2.4, ecl: {forcePerso: 1.2},
		jeu: ({t}) => <><Toucheur tenue={MILO} t={t} l={1} nom="Mi" expr={[[0, "determine"], [M(17, "pensé") + 0.05, "fermes"]]} extra={{cou: [mx(2, 8, k01(t, M(17, "J'ai", 0, 1), L(17, 1))), 0, 0]}} /><RebondFace p={[-3.0, 4.2, -24.5]} /></>},
	{n: "36b", t: M(17, "ma") - 0.06, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -48, 10.0, {flou: 6, pas: 1.6, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {forcePerso: 0.75},
		jeu: ({t}) => <><MereV9 t={T_MAIN + 1.2 + (t - M(17, "ma"))} expr="sourire" /><MiloPres t={t} expr="triste" /></>},
	// 38 : « L'orbe est devenue sombre » : la main de Milo sur l'orbe ; l'encre violette monte et tourne dans le verre
	{n: "38", t: L(18, 0) - 0.06, lieu: S, vue: {de: [2.55, 5.15, -7.3], vers: [0, 3.15, -22], a: [1.5, 4.6, -11.6], aVers: [0, 3.5, -22], fov: 34, flou: 4}, sujet: ORBE, rayon: 2, ecl: {force: 0.85},
		jeu: ({t}) => <Toucheur tenue={MILO} t={t} l={1} nom="Mi" expr="fermes" humeur="tendu" />},
	// 38b : « sombre » : gros plan bas sur l'orbe noire, les flammes d'un candélabre au premier plan se penchent vers elle
	{n: "38b", t: M(18, "sombre") - 0.08, lieu: S, vue: {de: [9.7, 4.6, -17.3], vers: [0, 3.95, -22], a: [9.1, 4.5, -17.6], aVers: [0, 3.95, -22], fov: 34, flou: 6}, sujet: ORBE, rayon: 2, ecl: {force: 0.8},
		jeu: ({t}) => <Toucheur tenue={MILO} t={t} l={1} nom="Mi" expr="fermes" humeur="tendu" />},
	// 38c : « Tout le monde a cru qu'elle était vide » : vue haute, la salle regarde l'orbe noire, haussements d'épaules
	{n: "38c", t: M(18, "Tout") - 0.05, lieu: S, vue: {de: [0, 19, 16], vers: [0, 2.5, -22], a: [0, 20.5, 20], aVers: [0, 2.5, -22], fov: 40, flou: 0}, sujet: null, ecl: {force: 0.8},
		jeu: ({t}) => <><Toucheur tenue={MILO} t={t} l={1} nom="Mi" expr="fermes" extra={{cou: [12, 0, 0]}} /><Allee t={t} vers={TETE_T} doute /><Gardes t={t} /><Directrice t={t} /></>},
	// 39 : « … qu'elle était vide » : il rouvre les yeux sur l'orbe noire, reflet violet sur le visage, le visage tombe
	{n: "39", t: M(18, "cru") - 0.04, lieu: S, vue: gros(TETE_T, 222, 9, {flou: 4, pas: 1.6, fov: 34}), sujet: TETE_T, rayon: 2.4, ecl: {forcePerso: 1.1},
		jeu: ({t}) => <><Toucheur tenue={MILO} t={t} l={1} nom="Mi" humeur="tendu" expr={[[0, "fermes"], [M(18, "cru") + 0.12, "surpris"], [M(18, "vide") + 0.15, "malheureux"]]} regard={[0.1, -0.35]} /><pointLight position={[-1.0, 3.6, -20.6]} color="#8a4ae8" intensity={6} distance={4} decay={1.5} /></>},
	{n: "40", t: L(19, 0) - 0.04, lieu: S, vue: {de: [2.6, 2.4, -36.6], vers: [0, 6.5, -45.5], a: [2.1, 2.2, -37.8], aVers: [0, 6.6, -45.5], fov: 40, flou: 3}, sujet: TETE_DIR, rayon: 2.8,
		ecl: {cle: {c: "#c8d8ff", i: 2.6}, cleAuto: false, contre: {c: "#9ab8ff", i: 2.6}, etal: {ombres: ["#1a2a7a", 0.05], sat: 0.25}},
		jeu: ({t}) => <><Directrice t={t} parle /><Gardes t={t} /></>},
	// 41 : « Sortez-le. » : elle tend le bras vers la porte ; caméra à 65° du geste (visage libre)
	{n: "41", t: T_SORTEZ - 0.08, lieu: S, vue: gros(TETE_DIR, 64, 10, {flou: 4, pas: 1.6, fov: 34, dy: -0.6}), sujet: TETE_DIR, rayon: 2.6,
		ecl: {cle: {c: "#c8d8ff", i: 2.6}, cleAuto: false, contre: {c: "#9ab8ff", i: 2.6}, etal: {ombres: ["#1a2a7a", 0.05], sat: 0.25}},
		jeu: ({t}) => <Directrice t={t} parle pointe />},
	// ======================================== E. l'expulsion (41,2-47,9 s), mécanique de la référence
	// 42 : de dos, les deux gardes foncent sur lui depuis l'estrade
	{n: "42", t: L(20, 0), lieu: S, vue: {de: [3.0, 10.5, -3.0], vers: [-1.2, 3.0, -23], a: [2.4, 9.0, -6.0], aVers: [-1.3, 3.2, -23], fov: 52, flou: 0}, sujet: TETE_T, rayon: 4,
		jeu: ({t}) => <><Prise t={t} t0={L(20, 0) - 0.3} /><Directrice t={t} /></>},
	// 43 : la prise, en face : les bras partent en arrière d'un coup, secousse, yeux serrés
	{n: "43", t: M(20, "m'ont") + 0.02, lieu: S, vue: gros([TETE_T[0], 4.0, TETE_T[2]], 202, 11.5, {flou: 3, pas: 1.8, fov: 38, tourne: 6}), sujet: [TETE_T[0], 4.4, TETE_T[2]], rayon: 3, chocs: [T_PRISE], ecl: {forcePerso: 1.3},
		jeu: ({t}) => <><Prise t={t} t0={L(20, 0) - 0.3} /><RebondFace p={[-4.5, 5.4, -23.5]} /></>},
	// 44 : Côme pointe et rit
	// 44 : « Pas d'académie » : Côme attend au bord de l'allée, sourire en coin ; les gardes arrivent en traînant Milo
	{n: "44", t: L(21, 0) - 0.02, lieu: S, vue: {de: [5.4, 6.6, COME_PQ[2] - 7.0], vers: [3.0, 4.8, COME_PQ[2]], a: [5.2, 6.4, COME_PQ[2] - 6.2], aVers: [3.0, 4.8, COME_PQ[2]], fov: 38, flou: 2}, sujet: [COME_PQ[0], 4.8, COME_PQ[2]], rayon: 2.8, ecl: {forcePerso: 1.5},
		jeu: ({t}) => <><ComePique t={t} /><Trainee t={t} /><Allee t={t} rire vers={[0, 0, zTraine(t)]} /></>},
	// 44b : « pas de guérisseur » : Milo traîné, de face, le coup porte
	{n: "44b", t: M(21, "pas") - 0.05, lieu: S, vue: {de: [1.4, 4.3, zTraine(M(21, "pas")) - 7.5], vers: [0, 4.0, zTraine(M(21, "pas")) + 1], a: [1.4, 4.3, zTraine(M(21, "Dommage")) - 7.0], aVers: [0, 4.0, zTraine(M(21, "Dommage")) + 1], fov: 38, flou: 3}, sujet: [0, 4.2, -6], rayon: 3, ecl: {forcePerso: 1.3}, kf: lineaire,
		jeu: ({t}) => <><Trainee t={t} expr={[[0, "douleur"], [M(21, "guérisseur"), "choque"]]} /><ComePique t={t} /><Allee t={t} rire vers={[0, 0, zTraine(t)]} /></>},
	// 44c : « Dommage pour ta mère » : Côme se penche par-dessus son épaule, cruel ; Milo encaisse
	{n: "44c", t: M(21, "Dommage") - 0.05, lieu: S, vue: {de: [-3.2, 3.9, COME_PQ[2] - 7.2], vers: [1.8, 4.7, COME_PQ[2] - 0.5], a: [-2.8, 3.9, COME_PQ[2] - 6.4], aVers: [1.8, 4.7, COME_PQ[2] - 0.3], fov: 40, flou: 2}, sujet: [1.6, 4.7, COME_PQ[2] - 0.6], rayon: 3, ecl: {forcePerso: 1.5},
		jeu: ({t}) => <><Trainee t={t} expr={[[0, "choque"], [M(21, "mère"), "malheureux"]]} /><ComePique t={t} /><Allee t={t} rire vers={[0, 0, zTraine(t)]} /></>},
	// 45 : la tribune rit
	{n: "45", t: M(21, "mère") + 0.05, lieu: S, vue: {de: [-5.8, 9.4, -2.6], vers: [-23.5, 7.4, -0.6], a: [-6.4, 9.8, -4.2], aVers: [-23.5, 7.6, -0.2], fov: 44, flou: 0}, sujet: [-21.5, 6.6, -4], rayon: 8, ecl: {forcePerso: 1.3},
		jeu: ({t}) => <><Tribune t={t} mode="rire" /><PremierRang t={t} rire places={PR_25} /></>},
	// 46 : traîné dans l'allée : la caméra recule avec eux, devant son visage ; talons qui raclent ; rangs qui rient derrière
	{n: "46", t: L(22, 0), lieu: S, vue: {de: [1.6, 3.9, zTraine(L(22, 0)) - 8.5], vers: [0, 3.4, zTraine(L(22, 0)) + 2], a: [1.6, 3.9, zTraine(M(22, "l'académie")) - 8.5], aVers: [0, 3.4, zTraine(M(22, "l'académie")) + 2], fov: 46, flou: 2}, sujet: [0, 4.2, -10], rayon: 3.4, ecl: {forcePerso: 1.3}, kf: lineaire,
		jeu: ({t}) => <><Trainee t={t} /><Allee t={t} rire pointe vers={[0, 0, zTraine(t)]} /></>},
	// 47 : au ras du sol, devant lui : les talons qui raclent le damier, le trio qui recule vers la porte entre deux haies de rieurs (travelling)
	{n: "47", t: M(22, "l'académie"), lieu: S, vue: {de: [1.0, 1.2, zTraine(M(22, "l'académie")) - 5.5], vers: [0, 3.0, zTraine(M(22, "l'académie")) + 1], a: [1.0, 1.2, zTraine(M(22, "jeté")) - 5.5], aVers: [0, 3.0, zTraine(M(22, "jeté")) + 1], fov: 60, flou: 0, penche: 5}, sujet: [0, 2.5, 0], rayon: 4, ecl: {forcePerso: 1.2}, kf: lineaire,
		jeu: ({t}) => <><Trainee t={t} /><Allee t={t} rire pointe vers={[0, 0, zTraine(t)]} /></>},
	// 48 : dehors, caméra basse sur les pavés mouillés : il est jeté par la porte, fait un tour en l'air et s'écrase vers nous
	{n: "48", t: M(22, "jeté") - 0.1, lieu: CO, vue: {de: [2.8, 1.3, ZF + 21], vers: [0, 3.2, ZF], a: [3.2, 1.0, ZF + 22.5], aVers: [0, 2.2, ZF + 6], fov: 46, flou: 0, penche: -3}, sujet: [0, 3, ZF + 8], rayon: 6, chocs: [T_SOL],
		ecl: {etal: {expo: 1.05}},
		jeu: ({t}) => <><PorteCour t={t} jette /><Jete t={t} /><Averse t={t} /><Gerbe5 p={[ATTERRIT[0], 0, ATTERRIT[2]]} age={t - T_SOL} s={1.1} /></>},
	// 49 : étendu sous la pluie, vu de derrière sa tête ; au fond la porte se referme sur la lumière et les gardes
	{n: "49", t: M(22, "sous") - 0.06, lieu: CO, vue: {de: [3.0, 5.4, ATTERRIT[2] + 9.5], vers: [0.3, 0.8, ATTERRIT[2] - 1.5], a: [2.6, 4.8, ATTERRIT[2] + 8.7], aVers: [0.3, 0.8, ATTERRIT[2] - 1.5], fov: 44, flou: 2, penche: 6}, sujet: [0.4, 0.8, ATTERRIT[2] + 1.6], rayon: 2.6, ecl: {forcePerso: 0.9, etal: {expo: 1.0}},
		jeu: ({t}) => <><PorteCour t={t} ferme={k01(t, L(22, 1) + 0.25, L(23, 0) - 0.05)} /><Jete t={t} /><Averse t={t} c={[0.4, 8, ATTERRIT[2]]} /></>},
	// ======================================== F. l'ombre restée devant l'orbe (47,9-53,6 s)
	{n: "50", t: L(23, 0), lieu: S, vue: {de: [0, 9.5, -30], vers: [0, 4.0, 12], a: [0, 9.0, -27], aVers: [0, 4.2, 14], fov: 48, flou: 0}, sujet: null,
		jeu: ({t}) => <><Allee t={t} rire pointe vers={[0, 0, 40]} /><Directrice t={t} /></>},
	// 51 : plongée sur le damier devant l'orbe : l'ombre de Milo est restée, seule ; des pieds d'élèves qui passent en riant
	{n: "51", t: M(23, "Personne") - 0.04, lieu: S, vue: {de: [-3.0, 18.5, -10.0], vers: [-3.3, 0, -15.4], a: [-3.0, 16.0, -10.8], aVers: [-3.3, 0, -15.2], fov: 52, flou: 0}, sujet: null, ecl: {force: 1.0},
		jeu: ({t}) => <><OmbrePlate tenue={MILO} p={TOUCHE} dir={OMBRE_DIR} long={1.7} a={ombreAngles(0)} t={t} />{[0, 1].map((i) => <Perso4 key={i} nom={"Pr" + i} {...fig(90 + i)} pos={[3.2 + i * 1.4, 0, mx(-8 - i * 3, -22, k01(t, M(23, "Personne") - 0.5, L(23, 1) + 1))]} lacet={180} t={t} ampl={0.4} expr="rire" a={pose("marcher", t, {phase: i * 0.4})} />)}</>},
	// 52 : au ras du sol : l'ombre tourne lentement la tête
	{n: "52", t: M(23, "était") - 0.04, lieu: S, vue: {de: [-5.8, 12.5, -8.2], vers: [-4.6, 0.0, -12.8], a: [-5.7, 10.8, -8.8], aVers: [-4.6, 0.0, -12.8], fov: 46, flou: 0}, sujet: null, ecl: {force: 0.9},
		jeu: ({t}) => <OmbrePlate tenue={MILO} p={TOUCHE} dir={OMBRE_DIR} long={1.7} a={ombreAngles(36 * lis(k01(t, M(23, "était") + 0.2, L(23, 1) + 0.1)))} t={t} />},
	{n: "53", t: L(24, 0), lieu: S, vue: {de: [2.55, 5.15, -7.3], vers: [0, 3.15, -22], a: [2.15, 5.0, -9.6], aVers: [0, 3.35, -22], fov: 34, flou: 4}, sujet: ORBE, rayon: 2, ecl: {force: 0.85},
		jeu: () => null},
	{n: "54", t: T_PLONGE, lieu: S, vue: {de: [2.15, 5.0, -9.6], vers: [0, 3.35, -22], a: [0.3, 4.1, -20.3], aVers: [0, 3.95, -22], fov: 34, flou: 2}, sujet: ORBE, rayon: 2, ecl: {force: 0.8}, kf: accel(1.7),
		jeu: () => null},
	// ======================================== G. le vide (53,6-58,9 s)
	{n: "55", t: L(25, 0), lieu: VI, vue: {de: [9, 17, 19], vers: [0, 2.2, 0], a: [6.6, 14.6, 15.4], aVers: [0, 2.6, 0], fov: 50, flou: 0}, sujet: [0, 4.4, 0], rayon: 3,
		jeu: ({t}) => <><MiloVide t={t} lacet={mx(0, 40, k01(t, L(25, 0), L(25, 1)))} expr="surpris" regard={[Math.sin(t * 3) * 0.6, 0.2]} /><Yeux centre={[0, 0, 0]} age={t - L(25, 0) + 0.3} n={44} etale={1.2} /></>},
	{n: "56", t: M(25, "n'a") - 0.04, lieu: VI, vue: {de: [2.4, 6.0, 8.0], vers: [-3.8, 8.0, -26], a: [2.1, 5.9, 7.0], aVers: [-3.6, 8.2, -26], fov: 50, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {contre: {c: "#d0a0ff", i: 6.5}},
		jeu: ({t}) => <><MiloVide t={t} lacet={180} expr="choque" /><GrandOeil5 p={[0, 9.5, -26]} s={6.5} ouvre={lis(k01(t, M(25, "n'a") - 0.3, M(25, "n'a") + 0.1))} t={t} pulse={en("orbe", t)} regard={[0, -0.6]} /><AnneauxVoix t={t} /><Yeux centre={[0, 0, 0]} age={4} n={44} etale={1.2} /></>},
	// v9, ligne 26 : « Ta mère, je peux la sauver… » : le grand œil en gros plan, pupille qui se resserre
	{n: "57", t: L(26, 0) - 0.02, lieu: VI, vue: {de: [0.8, 8.6, 6], vers: [0, 9.4, -26], a: [0.6, 8.9, 2], aVers: [0, 9.5, -26], fov: 34, flou: 0}, sujet: null, ecl: {contre: {c: "#d0a0ff", i: 6.5}},
		jeu: ({t}) => <><GrandOeil5 p={[0, 9.5, -26]} s={6.5} ouvre={1} t={t} pulse={en("orbe", t)} regard={[0, -0.25 - 0.2 * k01(t, L(26, 0), M(26, "sauver"))]} /><AnneauxVoix t={t} /></>},
	// 57b : « je peux la sauver » : Milo tenté, la main qui se lève vers l'œil, reflet violet
	{n: "57b", t: M(26, "je") - 0.05, lieu: VI, videRose: 0, vue: gros([0, 4.7, 0], 128, 9, {flou: 4, pas: 1.3, fov: 34, tourne: 6}), sujet: [0, 4.7, 0], rayon: 2.4, ecl: {forcePerso: 1.7, cleAuto: false, cle: {c: "#ece4ff", i: 4.4, az: 25, el: 15}},
		jeu: ({t}) => <><SolLueur /><MiloVide t={t} lacet={180} expr={[[0, "surpris"], [M(26, "sauver") - 0.1, "triste"]]} regard={[0, 0.45]} reflet={false} /></>},
	// 58 : « si tu me laisses sortir » : son ombre se lève du sol derrière lui et lui pose la main sur l'épaule ; les flammes meurent
	{n: "58", t: M(26, "si") - 0.05, lieu: VI, videRose: 0.1, vue: {de: [6.6, 10.5, -10.5], vers: [0.3, 3.6, 1.2], a: [6.0, 9.8, -9.4], aVers: [0.3, 3.8, 1.2], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {forcePerso: 1.1, cleAuto: false, cle: {c: "#ece4ff", i: 3.0, az: 25, el: 15}},
		jeu: ({t}) => {const t0 = M(26, "si") - 0.25, lv = lis(k01(t, t0, t0 + 0.45)); return <>
			<SolLueur /><MiloVide t={t} lacet={180} main expr={[[0, "triste"], [M(26, "sortir") - 0.1, "peur"]]} regard={[0.4, 0.2]} reflet={false} />
			<OmbreDebout t={t} lv={lv} />
			<CercleFlammes5 centre={[0, 0, 0]} r={4.3} n={12} t={t} eteintes={Array.from({length: 12}, (_, i) => t0 + 0.1 + i * 0.07)} apparition={-99} /></>;}},
	// ======================================== H. la nuit, le toit (58,9-69,8 s)
	{n: "59", t: L(27, 0), lieu: CH, vue: {de: [3.6, 8.2, 3.2], vers: [-4.4, 4.3, -6.8], a: [3.8, 8.0, 2.4], aVers: [-2.0, 4.3, -7.0], fov: 46, flou: 0}, sujet: [-3.4, 4.6, -7.2], rayon: 3.5, ecl: {force: 0.85, etal: {expo: 0.98}},
		jeu: ({t}) => {const x = mx(-7.2, 0.6, k01(t, L(27, 0) - 0.3, L(27, 0) + 1.6)); return <><MereDort t={t} /><Perso4 nom="Mi" {...MILO} pos={[x, 0, -7.35]} lacet={90} t={t} expr="triste" regard={[0.4, -0.4]} a={{...pose("marcher", t, {vitesse: 0.55, force: 0.6}), cou: [10, 38, 0]}} /></>;}},
	{n: "60", t: M(27, "Je") - 0.04, lieu: CH, vue: {de: [3.0, 5.3, 0.9], vers: [-2.95, 4.0, -4.4], a: [2.4, 5.1, 0.2], aVers: [-2.95, 4.0, -4.4], fov: 40, flou: 6}, sujet: [MERE_C[0], 4.0, MERE_C[2] + 0.8], rayon: 2.4, ecl: {forcePerso: 0.5, etal: {expo: 0.95}},
		jeu: ({t}) => <MereDort t={t} />},
	// 61 : sur le toit, la ville allumée derrière lui, en contrebas
	{n: "61", t: L(28, 0), lieu: TE, vue: {de: [11, 6.5, -4], vers: [-1, -2, -40], a: [9.5, 6.0, -6.5], aVers: [-1, -2, -42], fov: 48, flou: 0}, sujet: [MILO_TER[0], 4.6, MILO_TER[2]], rayon: 3,
		jeu: ({t}) => <MiloTerrasse t={t} etoile={0} />},
	// 62 : la main s'ouvre devant sa poitrine : l'étoile naît
	{n: "62", t: M(28, "j'ai") - 0.04, lieu: TE, vue: gros([MILO_TER[0], 4.2, MILO_TER[2]], LACET_TER + 18, 8.5, {flou: 6, pas: 1.4, dy: -0.4, fov: 34}), sujet: [MILO_TER[0], 4.6, MILO_TER[2]], rayon: 2.4,
		ecl: {forcePerso: 0.35, force: 0.7, etal: {expo: 0.9}}, st: 1330,
		jeu: ({t}) => <MiloTerrasse t={t} poitrine etoile={0.5} />},
	// 63 : son ombre se déploie derrière lui sur toute la ville et avale les lumières
	{n: "63", t: L(29, 0) - 0.04, lieu: TE, vue: {de: [9, 12, 3], vers: [-2, -16, -95], a: [8, 15, 6], aVers: [-2, -17, -110], fov: 52, flou: 0}, sujet: [MILO_TER[0], 4.6, MILO_TER[2]], rayon: 3,
		jeu: ({t}) => <><MiloTerrasse t={t} poitrine etoile={0.5} /><OmbreVille t={t} a={angTerrasse(t, true, false)} /></>},
	// 64 : au-dessus des toits : le bord de l'ombre passe, les fenêtres et les réverbères meurent
	{n: "64", t: M(29, "flammes") - 0.06, lieu: TE, vue: {de: [26, 4, -66], vers: [-14, -18, -150], a: [22, 3, -78], aVers: [-14, -18, -165], fov: 50, flou: 0}, sujet: null,
		jeu: ({t}) => <OmbreVille t={t} a={angTerrasse(t, true, false)} />},
	// 65 : « Il ne restait qu'une lumière » : tout est noir ; une seule étoile sur le toit
	{n: "65", t: L(30, 0), lieu: TE, vue: {de: [58, 34, 46], vers: [0, -6, -40], a: [52, 30, 40], aVers: [2, -6, -36], fov: 44, flou: 0}, sujet: null, ecl: {force: 0.75},
		jeu: ({t}) => <><MiloTerrasse t={t} poitrine etoile={0.7} /><OmbreVille t={t} a={angTerrasse(t, true, false)} /></>},
	{n: "66", t: M(30, "La") - 0.04, lieu: TE, vue: gros([MILO_TER[0], 4.5, MILO_TER[2]], LACET_TER - 14, 9.5, {flou: 6, pas: 1.4, dy: -0.7}), sujet: [MILO_TER[0], 4.6, MILO_TER[2]], rayon: 2.4,
		ecl: {forcePerso: 0.3, force: 0.65, etal: {expo: 0.85}}, st: 1330,
		jeu: ({t}) => <MiloTerrasse t={t} poitrine etoile={0.5} />},
	// 67 : « Et derrière moi, sur les toits » : contrechamp haut, lui au premier plan, l'ombre immense sur la ville
	{n: "67", t: L(31, 0) - 0.04, lieu: TE, vue: {de: [12, 11, 2], vers: [-3, -12, -80], a: [10, 13.5, 5], aVers: [-3, -14, -95], fov: 50, flou: 0}, sujet: [MILO_TER[0], 4.6, MILO_TER[2]], rayon: 3,
		jeu: ({t}) => <><MiloTerrasse t={t} poitrine etoile={0.6} expr="vide" /><OmbreVille t={t} a={angTerrasse(t, true, false)} /></>},
	// 68 : vue d'oiseau : l'ombre fait la taille de la ville ; un instant, c'est l'oiseau de sa mère
	{n: "68", t: M(31, "mon") - 0.04, lieu: TE, vue: {de: [10, 120, 30], vers: [0, -18, -95], a: [8, 140, 40], aVers: [0, -18, -100], fov: 50, flou: 0}, sujet: null, ecl: {force: 1.1, etal: {expo: 1.15}},
		jeu: ({t}) => <><MiloTerrasse t={t} poitrine etoile={0.9} /><OmbreVille t={t} a={angTerrasse(t, true, false)} /></>},
	// ======================================== I. la fenêtre de la directrice (69,8-fin)
	{n: "69", t: L(32, 0), lieu: TE, vue: {de: [9, 6.5, -12], vers: [36.2, 44, -221.6], a: [11, 8.5, -30], aVers: [36.0, 45, -221.6], fov: 17, flou: 0}, sujet: null, ecl: {force: 0.8},
		jeu: ({t}) => <OmbreVille t={t} a={angTerrasse(t, true, false)} />},
	{n: "69b", t: M(32, "une") - 0.04, lieu: TE, vue: {de: [12.5, 9.5, -40], vers: [36.2, 44, -221.6], a: [14.5, 11.5, -62], aVers: [36.0, 45.5, -221.6], fov: 12, flou: 0}, sujet: null, ecl: {force: 0.8},
		jeu: () => null},
	{n: "70", t: L(33, 0), lieu: TE, vue: gros(TETE_FEN, -22, 11, {flou: 5, pas: 1.0, dy: 0.15, fov: 32}), sujet: TETE_FEN, rayon: 2.4, st: 1560, ecl: {forcePerso: 0.9},
		jeu: ({t}) => <FenetreDirectrice t={t} expr={[[0, "mepris"], [M(33, "l'ombre"), "determine"]]} />},
	{n: "71", t: L(34, 0), lieu: TE, vue: {de: [-30, 105, 50], vers: [0, -18, -105], a: [-24, 118, 58], aVers: [0, -18, -108], fov: 50, flou: 0}, sujet: null, ecl: {force: 1.1, etal: {expo: 1.15}},
		jeu: ({t}) => <OmbreVille t={t} a={angTerrasse(t, true, false)} />},
	{n: "72", t: M(34, "ville") - 0.04, lieu: TE, vue: gros(TETE_FEN, 14, 10, {flou: 5, pas: 0.8, dy: 0.1, fov: 32}), sujet: TETE_FEN, rayon: 2.4, st: 1560, ecl: {forcePerso: 0.9},
		jeu: ({t}) => <FenetreDirectrice t={t} expr="determine" />},
	{n: "73", t: L(35, 0) - 0.04, lieu: TE, vue: gros(TETE_FEN, -8, 8.6, {flou: 6, pas: 0.8, dy: 0.05, fov: 30}), sujet: TETE_FEN, rayon: 2.2, st: 1560, ecl: {forcePerso: 0.9},
		jeu: ({t}) => <FenetreDirectrice t={t} expr="determine" souffle={k01(t, T_NOIR - 0.32, T_NOIR - 0.08)} />},
];

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const vue: Vue4 = {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode = null, ecl: Partial<Eclairage4Props> = {};
	if (p.lieu === "salle") {
		const o = orbeA(t), debout = t >= T_DEBOUT && t < L(17, 0), vivante = (t >= M(11, "toute") && t < L(12, 0)) || (t >= T_DEBOUT && t < L(16, 0)) || (t >= M(21, "mère") - 0.1 && t < L(22, 0));
		const porte = undefined;
		decor = <GrandeSalle t={t} orbe={o.c} orbeK={o.k} orbeLueur={lueurA(t)} eleves={false} exalte={debout ? 0.8 : t >= M(21, "mère") - 0.1 && t < L(22, 0) ? 0.5 : 0} porte={porte} foulePlaces={vivante ? filtreFoule : undefined} orbeSombre={sombreA(t)} candelabres aspire={sombreA(t) * (t < L(20, 0) ? 1 : 0.6)} />;
		ecl = {face: ECL_REF.salleJour.face, ...(o.k > 0.05 ? orbeSource([ORBE[0] + O[0], ORBE[1], ORBE[2] + O[2] + 1.2], o.c, o.k) : {})};
		if (t >= M(17, "J'ai", 0, 1) && t < L(25, 0)) ecl = {...ecl, ...ECL_REF.salleSombre(sombreA(t))};
	} else if (p.lieu === "chaumiere") {decor = <ChaumiereNuit t={t} bougie={t > L(27, 0) - 0.5 ? 0.28 : 0.9} ouvrage />; ecl = ECL_REF.bougie;}
	else if (p.lieu === "terrasse") {const tf = M(32, "rallumée"); decor = <TerrasseNuit t={t} ville lum={lumVille(t)} fenetre={lis(k01(t, tf, tf + 0.28))} />; ecl = ECL_REF.toitNuit;}
	else if (p.lieu !== "vide") {decor = <Lx.Comp t={t} />; if (p.lieu === "cour") ecl = ECL_REF.cour;}
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={net} {...p.ecl}
			etal={{...(ecl.etal ?? {}), ...(p.ecl?.etal ?? {})}} />
		{p.lieu === "vide" ? <><Vide t={t} rose={p.videRose ?? 1} /><Vide t={t} rose={p.videRose ?? 1} anneaux={false} /></> : null}
		{/* mesure des brûlures (outils/brulures.py --masques) : disque magenta sur la tête du sujet, par-dessus tout */}
		{repere && sujet && p.sujet && p.sujet[1] > 3 && p.sujet !== ORBE ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			{decor}
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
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
const COUL: [RegExp, string][] = [[/^rouge|feu|flamme$/i, "#ff6a4a"], [/^bleu|l'eau|vague/i, "#6ab4ff"], [/^vert|terre|sol/i, "#6ae07a"], [/^violet|foudre/i, "#c08aff"], [/ombre/i, "#9b8cff"], [/lumière|blanc|étincelle|mienne/i, "#fff4c8"], [/orbe|rien|yeux|tournoi|éteint|pluie/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-end", alignItems: "center", paddingBottom: 62}}>
				<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 92, lineHeight: 1, color: c, WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1700, whiteSpace: "nowrap"}}>{b.m}</div>
			</AbsoluteFill>
	);
};
/** Voiles : flash de l'orbe, passage par le blanc dans l'orbe, noir après la porte, noir final. */
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55) => t >= t0 && t < t0 + 0.32 ? f * (1 - (t - t0) / 0.32) : 0;
	const flash = fl(T_ORBE0[4], 0.4) + fl(T_BLANC, 0.3) + fl(M(17, "ma") - 0.06, 0.5);
	const tb = L(25, 0);
	const blanc = t >= tb - 0.45 && t < tb ? lis(k01(t, tb - 0.45, tb)) : t >= tb && t < tb + 0.4 ? 1 - lis(k01(t, tb, tb + 0.4)) : 0;
	const noir = t >= T_NOIR ? 1 : t >= L(7, 0) - 0.25 && t < L(7, 0) ? lis(k01(t, L(7, 0) - 0.25, L(7, 0) - 0.05)) * 0.9 : 0;
	return <>{flash + blanc > 0 && <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, flash + blanc)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: noir}} />}</>;
};

/** Titre de chapitre discret en haut à gauche (3 s, après la première phrase). */
const TitreChapitre: React.FC<{t: number; texte: string; t0: number}> = ({t, texte, t0}) => {
	const u = t - t0; if (u < 0 || u > 3.2) return null;
	const o = Math.min(1, u / 0.4, (3.2 - u) / 0.5);
	return <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "flex-start", padding: "54px 70px"}}><div style={{opacity: o, fontFamily: "Outfit", fontWeight: 900, fontSize: 40, letterSpacing: 4, color: "#fff", WebkitTextStroke: "8px #0d0d10", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.3)"}}>{texte}</div></AbsoluteFill>;
};
const T_CHAPITRE = L(1, 0) - 0.1, CHAPITRE = "1 · L'ORBE SOMBRE";
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
/** Bruitages ponctuels [temps, fichier, volume] (le reste est dans bruitages.mp3, composé par outils/musique/compose.py). */
const SFX: [number, string, number][] = [[M(4, "foudre"), "k_tonnerre.wav", 0.3], [T_ORBE0[2], "k_tonnerre.wav", 0.18]];
export const FlammeBlancheFilm: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={f} />
				<TitreChapitre t={t} texte={CHAPITRE} t0={T_CHAPITRE} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* phase 3 : musique + bruitages recalés (pistes absentes du brouillon de la phase 1) */}
			{(getInputProps() as {complet?: boolean}).complet && <><Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} volume={0.72} /><Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} /></>}
			{SFX.map(([s, n, vol], j) => <Sequence key={j} from={Math.round(s * fps)} durationInFrames={60}><Audio src={staticFile(`sfx/${n}`)} volume={vol} /></Sequence>)}
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `pos` = même instant pour tous ;
 * `liste` = [[n° du plan, instant 0…1], …] (image f = liste[f]). */
export const N_RELECTURE_FLAMME_FILM = PLANS.length * 3;
/** Débuts des plans (pour les planches et le contrôle du rythme). */
export const PLANS_FLAMME_FILM = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureFlammeFilm: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={Math.round(t * 30)} />
				<TitreChapitre t={t} texte={CHAPITRE} t0={T_CHAPITRE} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
