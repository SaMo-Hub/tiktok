// « La deuxième vie » partie 1 (a28, Anime Cube, 17/12/2026). Même structure que « Le tournoi » (Tournoi.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : lignes.json / mots.json de a28), Eclairage4, FX5, poses/animations Anim4, visages animés.
// Le duel (lignes 22-26) est UNE simulation continue en temps absolu (`Duel`) ; chaque plan ne fait que la filmer.
// Objets propres : ObjetsDV1.tsx. Relecture : RelectureDV1 (3 instants par plan, `liste`, `pas`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, lancerFeu, rireVif, recul, pointerRire, cles, ajouter, COURBES, tremble, sautille, coupLame, encourager, tombeGenoux, marcheFiere, bondLeve, ordonner, reception, encaisse, marcheLasse} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, NomLieu} from "./Decors4";
import {Anneau5, Etincelles5, Poussiere5, Eau5, Feu5} from "./FX5";
import {pose, poser} from "./Poses4";
import {figurant} from "./Troupe4";
import {Balai, DV, ECL_DV, Pioche, flashPlace, CouleurRang} from "./LieuxDeuxiemeVie";
import {AUREL, AUREL_GARDE, BOULANGERE, GARDIEN_CRISTAL, KAEL, KAEL_ROI, LINA, VAREN, mineur, soldat, gardeRoyal} from "./TroupeDeuxiemeVie";
import {CouronneRoyale, ManteauRoyal} from "./AccessoiresDeuxiemeVie";
import {Charbon, CouronneRoule} from "./ObjetsDV1";
import {PointeEpeeDV} from "./FXDeuxiemeVie";
import {PEAU_FONCEE} from "./EclRef";
import {BouleFeuDV, ImpactFeuDV, TrajFantomeDV, FlammePoingDV, FlashCristalDV, GerbeFontaineDV, VillageEnFeu, VILLAGE_FEU, ECL_VILLAGE_FEU, dureeVol, secousseFeu} from "./FXDeuxiemeVie";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import mots from "../../episodes/a28-deuxieme-vie-p1/mots.json";
import bouches from "../../episodes/a28-deuxieme-vie-p1/bouche.json";
import lignesVoix from "../../episodes/a28-deuxieme-vie-p1/lignes.json";

void (null as unknown as _P);
const SLUG = "a28-deuxieme-vie-p1";
// ---------------------------------------------------------------- horloge : la voix de a28
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Mot d'une ligne (casse et ponctuation ignorées). Mot absent : repli proportionnel à sa place dans le texte, signalé dans ABSENTS. */
const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return L(i, 0.5) + k * 0.2;}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_DV1 = LG[LG.length - 1].fin + 0.35;
export const DUREE_DV1 = Math.round(FIN_DV1 * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const S3 = Math.sin;
const E_T = DV.trone.estrade, C = DV.place.cristal, FONT = DV.place.fontaine;

// ---------------------------------------------------------------- acteurs
type Pj = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; objetD?: React.ReactNode; objetG?: React.ReactNode; ampl?: number; incline?: [number, number]};
const Pj: React.FC<Pj> = ({tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, ...r}) => (
	<PersoVif4 {...tn} {...r} t={t} pos={p} lacet={lacet} ampl={ampl} parle={qui ? en(qui, t) : 0} humeur={humeur} vif={v} parties={parties} />
);
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const kaelCh = (forme: "couronne" | "epee", k = 1): Tenue4 => ({...KAEL, extraTete: <Charbon forme={forme} k={k} />});
const kaelRoi = (lame: number, couronne: boolean, age = 1): Tenue4 => ({...KAEL_ROI, extraTete: couronne ? <CouronneRoyale /> : undefined, extraBuste: <><ManteauRoyal c="#1f2b62" /><PointeEpeeDV p={[0.08, 1.1, 0.52]} dir={[-0.45, 0.5, 1]} k={lame} age={age} local /></>});
const FIG = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => figurant(6100 + i * 17, {maison: "village", genre: i % 3 === 2 ? "fille" : "garcon"}));

/** Figurants en rang (réactions de foule) : `mode` = cheer | rire | choc | calme. */
const Rang: React.FC<{t: number; c: V3; n?: number; ecart?: number; lacet?: number; mode?: "cheer" | "rire" | "choc" | "calme" | "mur"; expr?: Ex; g?: number; t0?: number}> = ({t, c, n = 6, ecart = 3.0, lacet = 0, mode = "calme", expr, g = 0, t0 = 0}) => <>
	{Array.from({length: n}, (_, i) => {
		const f = FIG[(i + g) % FIG.length];
		const a = mode === "cheer" ? encourager(t, i * 1.7 + 0.3 + g, 1)
			: mode === "rire" ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"])
			: mode === "choc" ? ajouter(recul(t - t0 - 0.05 * i, i), sautille(t, i, 0.3), ["jambeD", "jambeG"])
			: mode === "mur" ? ajouter({brasD: [8, 10, 26], brasG: [8, 10, 26]}, sautille(t, i + g, 0.25), ["jambeD", "jambeG", "racine"]) : ajouter(BR, sautille(t, i + g, 0.3), ["jambeD", "jambeG"]);
		return <Pj key={i} nom={"Fg" + i + g} tn={f} t={t + i * 0.7} p={[c[0] + (i - (n - 1) / 2) * ecart, c[1], c[2] + (i % 2) * 1.2]} lacet={lacet + (i - n / 2) * 7} expr={expr ?? (mode === "cheer" ? "joie" : mode === "rire" ? "rire" : mode === "choc" ? "surpris" : "neutre")} a={poser(a)} humeur="nerveux" vif={0.6} parties={VIF.corps} />;
	})}
</>;

// ---------------------------------------------------------------- lumières
/** Flashback : désaturé, sépia, vignette forte. */
const FLASH = (base: Partial<Eclairage4Props>): Partial<Eclairage4Props> => ({...base, etal: {...base.etal, sat: -0.62, ombres: ["#40362a", 0.06], lumieres: ["#e6d6b4", 0.1], vignette: 0.85, contraste: 0.12} as Eclairage4Props["etal"]});
const E_TRONE = ECL_DV.trone, E_CH = ECL_DV.chambre, E_PLACE = ECL_DV.place;
const E_MINE = {...ECL_DV.mine, force: 1.2, etal: {...ECL_DV.mine.etal, expo: 1.5, sat: -0.4}} as Partial<Eclairage4Props>, E_MINE_0 = ECL_DV.mine, E_CAS = ECL_DV.caserne, E_ESC = ECL_DV.escalier;
const NUIT_VILLAGE: Partial<Eclairage4Props> = {...ECL_DV.place, ciel: "#10122a", brume: ["#1a1830", 80, 300], hemi: ["#5a64b0", "#2a1a1a", 0.7], soleil: {c: "#7a88d8", i: 0.9, dir: [-10, 20, 10], ombre: 30}, etal: {expo: 1.3, sat: 0.2, vignette: 0.5, ombres: ["#1a1840", 0.06], lumieres: ["#ffb070", 0.06]} as Eclairage4Props["etal"]};

// ---------------------------------------------------------------- état du cristal de la place (couleur persistante + flash qui retombe)
const T_G = M(5, "gris"), T_BL = M(6, "bleu"), T_OR = M(7, "or"), T_OR13 = M(16, "or"), T_OR14 = M(17, "feu"), T_G15 = M(18, "gris"), T_OR27 = M(30, "or"), T_G27 = M(30, "gris");
const EVTS: [number, CouleurRang, number][] = [[0, "neutre", 0], [T_G, "gris", 0.05], [T_BL, "bleu", 0.05], [T_OR, "or", 0.05], [L(15), "neutre", 0], [T_OR13, "or", 0.12], [T_OR14, "or", 0.12], [M(18, "puis"), "neutre", 0], [T_G15, "gris", 0.2], [T_OR27, "or", 0.2], [T_G27, "gris", 0.2]];
const cristal = (t: number): {couleur: CouleurRang; k: number} => {
	let e = EVTS[0]; for (const q of EVTS) if (t >= q[0]) e = q; else break;
	return {couleur: e[1], k: Math.min(1, Math.max(e[2], Math.exp(-(t - e[0]) / (e[1] === "gris" ? 2.4 : 0.9))))};
};

// ---------------------------------------------------------------- temps clés
const T_ROI = M(0, "roi"), T_PLANTE = M(0, "planté"), T_DOS = M(0, "dos");
const T_REVEIL = L(3), T_LINA = L(11);
// duel
const DUEL_G1 = M(26, "gauche"), T_L1 = M(26, "pas") - 0.12;                // fantôme 1 puis boule 1
const T_SAUT = M(27, "saute") - 0.12, T_L2 = T_SAUT + 0.32, T_ACC = T_SAUT - 0.5;
const T_HES = M(28, "hésite"), T_PRISE = M(28, "fallait") - 0.95;
const T_COUP = M(29, "balai") - 0.04, T_PLOUF = T_COUP + 0.32;

// ---------------------------------------------------------------- DUEL : simulation continue (repère LOCAL de la place)
const KX0 = -2.2, VX0 = 2.2, DZ = 3.0;
const BOUL: V3 = [-8.2, 0, 5.6];
const bump = (t: number, a: number, b: number, c: number) => (t < a ? 0 : t < b ? lis(k01(t, a, b)) : 1 - lis(k01(t, b, c)));
/** Position de Kael : pas à droite (+z), accroupi, course vers la boulangère puis vers Varen. */
const kaelPos = (t: number): V3 => {
	const dod = bump(t, T_L1 - 0.05, T_L1 + 0.2, T_L1 + 1.0);
	const aller = lis(k01(t, T_HES + 0.15, T_PRISE)), courir = lis(k01(t, T_PRISE + 0.55, T_COUP - 0.28));
	const x = mx(mx(KX0, BOUL[0] + 1.3, aller), 0.8, courir);
	const z = mx(mx(DZ + 1.3 * dod, BOUL[2] - 0.4, aller), DZ + 0.2, courir);
	return [x, 0, z];
};
/** Garde de combat à bras bas et écartés (jamais devant le visage en gros plan). */
const gardeBasse = (t: number): Angles4 => ({...pose("garde", t, {sol: false}), brasD: [8, 34, 40, 0, 0], brasG: [8, 34, 40, 0, 0]});
const kaelPoseDuel = (t: number): Angles4 => {
	const garde = gardeBasse(t);
	const dodge = t > T_L1 - 0.1 && t < T_L1 + 0.5 ? {brasD: [34, 30, 80, 0, 0], brasG: [20, 20, 70, 0, 0], taille: [4, 0, 0], racine: [0, 0, 14], cou: [0, 8, 0]} : garde;
	const acc = {jambeD: [-72, 112, -34, 10], jambeG: [-64, 106, -30, 10], racine: [-1.5, 6, 0], taille: [14, 0, 0], cou: [-12, 0, 0], brasD: [40, 30, 80, 0, 0], brasG: [40, 30, 80, 0, 0]} as Angles4;
	const courseA = pose("courir", t, {vitesse: 1.15, sol: false});
	return cles(t, [
		{u: -99, a: garde},
		{u: T_L1 - 0.12, d: 0.12, c: "sortie", a: dodge},
		{u: T_L1 + 0.45, d: 0.3, c: "doux", a: garde},
		{u: T_ACC, d: 0.22, c: "sortie", a: acc},
		{u: T_L2 + 0.55, d: 0.3, c: "doux", a: garde},
		{u: T_HES + 0.1, d: 0.35, c: "doux", a: () => marcheFiere(t, {vitesse: 1.0})},
		{u: T_PRISE - 0.05, d: 0.12, c: "sortie", a: {brasD: [96, 20, 20, 0, 0], brasG: [20, 10, 30, 0, 0], taille: [8, -10, 0], cou: [6, -10, 0], jambeD: [-14, 20, 0, 6], jambeG: [8, 10, 0, 6]}},
		{u: T_PRISE + 0.5, d: 0.18, c: "doux", a: () => courseA},
	]);
};
/** Kael en route vers Varen : bras armé (balai) puis coup horizontal ; avant, course. */
const kaelFinal = (t: number): Angles4 => {
	if (t < T_COUP - 0.45) return kaelPoseDuel(t);
	const c = coupLame(t - T_COUP, {sens: "horiz", pas: 0.6});
	return t < T_COUP - 0.3 ? mix(kaelPoseDuel(t), c.a, lis(k01(t, T_COUP - 0.45, T_COUP - 0.3))) : c.a;
};
const VP0: V3 = [VX0, 0, DZ];
/** Varen : garde fière, boule 1 (lancer), saut + boule 2, hésitation (main qui recule), puis frappé par le balai et projeté dans la fontaine. */
const T_FORGE1 = T_L1 - 0.45, T_FORGE2 = T_L2 - 0.45;
const varenPos = (t: number): V3 => {
	const saut = t > T_SAUT ? Math.sin(Math.PI * k01(t, T_SAUT, T_SAUT + 0.75)) * 1.9 : 0;
	const vol = k01(t, T_PLOUF - 0.34, T_PLOUF + 0.25);            // projeté en arrière
	const x = VP0[0] + 4.2 * lis(vol), y = saut + (t >= T_PLOUF - 0.34 ? 1.6 * Math.sin(Math.PI * Math.min(1, vol * 1.15)) - 0.5 * lis(k01(t, T_PLOUF + 0.1, T_PLOUF + 0.3)) : 0);
	return [x, Math.max(-0.5 + 0.5 * (t < T_PLOUF ? 1 : 0), y), DZ + 0.35 * lis(vol)];
};
const varenPose = (t: number): Angles4 => {
	const g = gardeBasse(t);
	const l1 = lancerFeu(t - T_L1, {cote: -1, depart: g, tenue: 0.6}), l2 = lancerFeu(t - T_L2, {cote: -1, depart: g, tenue: 0.6});
	const hes = {brasD: [30, 28, 100, 0, 0], brasG: [20, 26, 90, 0, 0], taille: [10, 0, 0], cou: [12, 0, 0], jambeD: [-14, 26, 0, 8], jambeG: [8, 20, 0, 8]} as Angles4;
	const recule = {brasD: [14, 30, 112, 0, 0], brasG: [10, 28, 100, 0, 0], taille: [14, 0, 0], cou: [16, 0, 0], racine: [-0.2, -6, 0], jambeD: [-20, 30, 0, 8], jambeG: [10, 22, 0, 8]} as Angles4;
	if (t < T_L1 + 1.5) return t < T_L1 - 1.2 ? g : l1;
	if (t < T_SAUT - 0.4) return g;
	if (t < T_HES - 0.2) return t < T_L2 + 1.2 ? (t < T_SAUT - 0.05 ? mix(g, {...g, jambeD: [-50, 80, 0, 8], jambeG: [-40, 70, 0, 8], taille: [8, 0, 0]}, lis(k01(t, T_SAUT - 0.4, T_SAUT))) : cles(t, [{u: -99, a: {...g, jambeD: [-50, 80, 0, 8], jambeG: [-40, 70, 0, 8]}}, {u: T_SAUT + 0.15, d: 0.12, c: "sortie", a: l2}])) : g;
	if (t < T_COUP - 0.25) return mix(mix(g, hes, lis(k01(t, T_HES - 0.1, T_HES + 0.2))), recule, lis(k01(t, T_HES + 0.4, T_HES + 0.9)));
	const hit = t - T_COUP;
	return cles(t, [{u: -99, a: recule}, {u: T_COUP, d: 0.1, c: "claque", a: {brasD: [110, 40, 60, 0, 0], brasG: [100, 40, 60, 0, 0], racine: [0, -26, 4], taille: [-14, 0, 0], cou: [20, 0, 0], jambeD: [-30, 40, 0, 8], jambeG: [-10, 30, 0, 8]}},
		{u: T_COUP + 0.3, d: 0.25, c: "doux", a: () => ({...pose("chuteArriere", Math.max(0, hit - 0.3), {sol: false}), racine: [0, -70 * Math.min(1, (hit - 0.3) * 3), 0]})}]);
};
const lanceBoule = (t: number, t0: number, cible: V3, vol: number, arc = 0): {p: V3; dir: V3; k: number} | null => {
	const u = (t - t0) / vol; if (u < 0 || u > 1.0) return null;
	const main = mainV(t0);
	const p: V3 = [mx(main[0], cible[0], u), mx(main[1], cible[1], u) + arc * Math.sin(Math.PI * u), mx(main[2], cible[2], u)];
	return {p, dir: [cible[0] - main[0], cible[1] - main[1], cible[2] - main[2]], k: 1};
};
/** Main gauche de Varen au temps t0 (la main qui lance), un peu devant la paume. */
const mainV = (t: number): V3 => {
	const p: Perso4Props = {nom: "Va", ...VAREN, pos: varenPos(t), lacet: -78, t, ampl: 0.35, a: varenPose(t)};
	const m = repereMain4(propsVif({...p, humeur: "fier", vif: 0.5, parties: VIF.corps}), 1), v = new THREE.Vector3(0, -0.3, 0.5).applyMatrix4(m);
	return [v.x, v.y, v.z];
};
const Varen: React.FC<{t: number; expr?: Ex; qui?: string; sans?: boolean}> = ({t, expr = "moqueur", qui, sans}) => {
	const pos = varenPos(t);
	return <Pj nom="Va" tn={VAREN} t={t} p={pos} lacet={-78} expr={expr} a={varenPose(t)} qui={qui} humeur="fier" vif={0.5} parties={VIF.corps} />;
};
const BALAI_R: V3 = [0.1, -0.5, 0.3];
/** Trajectoires des deux boules (repère de la place) : la première file bas vers la gauche de Kael, la seconde plonge par-dessus lui accroupi. */
const VIT = 13;
const DE1: V3 = mainV(T_L1), VERS1: V3 = [KX0 - 2.6, 0.6, DZ - 0.3];
const DE2: V3 = mainV(T_L2), VERS2: V3 = [KX0 - 2.8, 0.5, DZ + 0.1];
const FLIGHT1 = dureeVol(DE1, VERS1, VIT), FLIGHT2 = dureeVol(DE2, VERS2, VIT);
const Duel: React.FC<{t: number; boulang?: boolean; fantomes?: boolean; sansKael?: boolean; sansVaren?: boolean; eau?: boolean}> = ({t, boulang = true, fantomes = true, sansKael, sansVaren, eau = true}) => {
	const kp = kaelPos(t);
	const balaiK = t > T_PRISE + 0.1;
	const objK = balaiK ? <Balai p={BALAI_R} r={[1.45, 0, 0]} /> : undefined;
	const objB = t < T_PRISE + 0.1 ? <Balai p={BALAI_R} r={[0, 0, 0]} /> : undefined;
	return <>
		{!sansKael && <Pj nom="Ka" tn={KAEL} t={t} p={kp} lacet={t < T_HES + 0.15 ? 90 : t < T_PRISE + 0.1 ? 270 : 90} expr={t < T_HES ? "determine" : t > T_COUP - 0.2 ? "colere" : "determine"} a={kaelFinal(t)} humeur="tendu" vif={0.4} parties={VIF.corps} objetD={objK} regard={[0.2, 0]} />}
		{!sansVaren && <Varen t={t} expr={t < T_HES - 0.2 ? "moqueur" : t < T_COUP - 0.3 ? "peur" : t < T_COUP ? "choque" : "douleur"} />}
		{boulang && <Pj nom="Bo" tn={BOULANGERE} t={t} p={[BOUL[0], 0, BOUL[2]]} lacet={t < T_PRISE ? 95 : 70} expr={t < T_PRISE - 0.1 ? "surpris" : "colere"} a={t < T_PRISE ? {...BR, brasD: [44, 10, 60, 0, 0], taille: [2, 0, 0]} : {...BR, brasD: [40, 10, 40, 0, 0], brasG: [50, 20, 50, 0, 0]}} humeur="nerveux" vif={0.6} parties={VIF.corps} objetD={objB} />}
		{fantomes && <TrajFantomeDV de={DE1} vers={VERS1} age={t - (T_L1 - 0.4)} vitesse={VIT} s={1.2} />}
		<BouleFeuDV de={DE1} vers={VERS1} age={t - T_L1} vitesse={VIT} s={1.5} />
		<ImpactFeuDV p={VERS1} age={t - (T_L1 + FLIGHT1)} />
		{fantomes && <TrajFantomeDV de={DE2} vers={VERS2} age={t - (T_L2 - 0.4)} vitesse={VIT} s={1.2} />}
		<BouleFeuDV de={DE2} vers={VERS2} age={t - T_L2} vitesse={VIT} s={1.5} />
		<ImpactFeuDV p={VERS2} age={t - (T_L2 + FLIGHT2)} />
		{t > T_COUP && t < T_COUP + 0.5 && <Poussiere5 p={[VX0 - 0.6, 3.4, DZ]} age={t - T_COUP} n={7} rayon={2} taille={0.5} dur={0.8} c="#e8cf8a" />}
		{eau && <GerbeFontaineDV p={[FONT[0] - 0.6, 0.95, FONT[2] + 0.4]} age={t - T_PLOUF} dir={[-1, 0, 0]} rBassin={3.4} />}
	</>;
};
void [mx, secousseFeu];
/** Varen et Kael vus du plan « Varen dans la fontaine » : il ressort assis dans le bassin, trempé. */
const VarenBassin: React.FC<{t: number}> = ({t}) => {
	const u = t - (T_PLOUF + 0.2), y = 0.35, assis = lis(k01(u, 0.3, 0.9));
	const a = mix(pose("chuteArriere", 1.2, {sol: false}), {...pose("assis", t, {sol: false}), brasD: [10, 24, 40, 0, 0], brasG: [10, 24, 40, 0, 0], cou: [14, 0, 0]}, assis);
	return <>
		<Pj nom="Va" tn={{...VAREN, cheveux: "#5a1216"}} t={t} p={[FONT[0] - 2.4, y + 0.1 * assis, FONT[2] - 1.0]} lacet={-95} expr={u < 0.9 ? "choque" : "colere"} a={a} humeur="tendu" vif={0.5} parties={VIF.haut} />
	</>;
};

// ---------------------------------------------------------------- plans
type Suivi = {de: V3; vers: V3; fov?: number; flou?: number};
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Ecl = Partial<Eclairage4Props>;
type PlanDV = {n: string; t: number; lieu: NomLieu | "feu"; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>; suivi?: (t: number) => Suivi;
	sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};
const TR = "dvTrone" as const, CH = "dvChambre" as const, PL = "dvPlace" as const, MI = "dvMine" as const, CA = "dvCaserne" as const, ES = "dvEscalier" as const;
const placeEcl = (extra: Ecl = {}) => (t: number): Ecl => {const c = cristal(t); return {...flashPlace(c.couleur, c.k), ...extra};};
const SUJ_K = (p: V3, taille = 1): V3 => tete(p, taille);

// positions fixes
const KP: V3 = [0, E_T, -35.5];
const AP: V3 = [0, E_T, -37.3];
const GP: V3 = [-1.7, E_T, -38.3];
const LIT_K: V3 = [-5, 1.1, -1.2];
const MAIN_CR = {brasD: [62, 55, 10] as [number, number, number], brasG: [6, 8] as [number, number]};
const MAIN_CR_G = {brasG: [62, 55, 10] as [number, number, number], brasD: [6, 8] as [number, number]};
const PK: V3 = [2.3, 1.5, C[2] + 2.2], PA: V3 = [-2.6, 1.5, C[2] + 2.4];
const PVAR: V3 = [-3.0, 1.5, C[2] + 2.4];
const FILE: V3[] = [[-3.4, 0, 5.6], [-3.4, 0, 3.3], [-1.6, 0, 1.4], [1.6, 0, 0.6], [3.4, 0, 2.0]];
const FILE_T = [mineur(21), soldat(22), gardeRoyal(23), mineur(24), soldat(25)];
const LINA_H: V3 = [-9.0, 3.45, 8.0];


const ARM = {type: "armure" as const, c1: "#8f96a8", accent: "#c8d0dc", tabard: "#2c4f8c", tabardBord: "#c8d0dc"};
const ARM_K: Tenue4 = {...KAEL, habit: ARM, epauliere: "#a4acbc", epaulieres: true};
const ARM_V: Tenue4 = {...VAREN, habit: ARM, epauliere: "#a4acbc", epaulieres: true, capeCourte: undefined, capeDoublure: undefined};
/** Mineur qui frappe la roche (profil ou 3/4) : pioche en main, éclats et poussière à l'impact. `fort` = grand geste. */
const MineurTravail: React.FC<{t: number; tn: Tenue4; p: V3; lacet: number; ph: number; fort?: boolean; expr?: Ex}> = ({t, tn, p, lacet, ph, fort, expr = "malheureux"}) => {
	const c = (t * 2.2 + ph) % 1, g = c < 0.5 ? lis(c / 0.5) : 1 - lis((c - 0.5) / 0.5), imp = c > 0.48 && c < 0.6;
	const dirx = Math.sin(lacet * Math.PI / 180);
	return <>
		<Pj nom={"Mt" + ph} tn={tn} t={t} p={p} lacet={lacet} expr={expr} a={poser({brasD: [60 + 110 * g, 8, 50 - 30 * g, 0, 0], brasG: [50 + 100 * g, -8, 50 - 30 * g, 0, 0], taille: [-4 + 16 * (1 - g), 0, 0], cou: [6, 0, 0], jambeD: [-8, 14, 0, 6], jambeG: [8, 8, 0, 6]})} humeur="las" vif={0.3} parties={VIF.haut} objetD={<Pioche p={[0, -0.2, 0.3]} r={[0.5, 0, 0]} />} />
		{imp && <Etincelles5 p={[p[0] + dirx * 2.5, p[1] + 3.0, p[2]]} age={(c - 0.48) * 1.0} n={10} vitesse={4} dur={0.5} c="#ffd890" />}
		{c > 0.5 && c < 0.95 && <Poussiere5 p={[p[0] + dirx * 2.6, p[1] + 3.0, p[2]]} age={(c - 0.5) * 1.6} n={4} rayon={1.6} taille={0.6} dur={1.1} c="#9a9aa4" />}
	</>;
};

const LIEU_FEU = {O: VILLAGE_FEU.O, Comp: VillageEnFeu, ecl: ECL_VILLAGE_FEU};
/** Position monde (locale au lieu) du bout de la main d'un personnage posé par `Pj` (même couche vivante). */
const mainPos = (tn: Tenue4, nom: string, p: V3, lacet: number, a: Angles4, t: number, cote: 1 | -1, humeur: Vif["humeur"] = "tendu", v = 0.3): V3 => {
	const m = repereMain4(propsVif({nom, ...tn, pos: p, lacet, t, ampl: 0.35, a, humeur, vif: v, parties: VIF.corps}), cote), q = new THREE.Vector3(0, -0.4, 0.3).applyMatrix4(m);
	return [q.x, q.y, q.z];
};
/** Flash des cristaux : un FlashCristalDV à chaque changement de couleur de la place (rangs, verdicts). */
const FlashAuto: React.FC<{t: number}> = ({t}) => <>{EVTS.map(([t0, c], i) => c !== "neutre" && t >= t0 && t < t0 + 2.6 ? <FlashCristalDV key={i} p={[C[0], 9.5, C[2]]} couleur={c} age={t - t0} /> : null)}</>;
const PLANS_RAW: PlanDV[] = [
	// ======================================== ouverture : flash-forward du couronnement (lignes 0-1)
	{n: "0a", t: 0, lieu: TR, vue: {de: [0, 5.5, 29], vers: [0, 8.5, -40], a: [0, 4.6, 9], aVers: [0, 8.2, -40], fov: 50, flou: 0}, sujet: null, ecl: {...E_TRONE, forcePerso: 1.1}, st: 1280,
		jeu: ({t}) => <><Pj nom="Ka" tn={kaelRoi(0, false)} t={t} p={KP} lacet={0} expr="neutre" a={poser(BR)} humeur="fier" vif={0.7} /><Pj nom="Au" tn={AUREL_GARDE} t={t} p={[2.4, E_T, -33.4]} lacet={20} expr="neutre" a={poser({...BR, brasD: [6, 8, 30]})} humeur="tendu" /><Pj nom="Ga" tn={GARDIEN_CRISTAL} t={t} p={GP} lacet={10} expr="neutre" a={poser({brasD: [120, 14, 30, 0, 0], brasG: [120, 14, 30, 0, 0]})} /></>},
	{n: "0b", t: M(0, "devenu") - 0.12, lieu: TR, vue: {de: [1.8, E_T + 3.2, -28.6], vers: [0, E_T + 5.2, -35.5], a: [1.0, E_T + 3.8, -29.8], aVers: [0, E_T + 5.0, -35.5], fov: 40, flou: 3}, sujet: [0, E_T + 4.7, -35.5], rayon: 3, ecl: {...E_TRONE, forcePerso: 1.7},
		jeu: ({t}) => {const u = k01(t, M(0, "devenu"), T_ROI + 0.05), cr = lis(u);
			return <><Pj nom="Ka" tn={kaelRoi(0, u >= 1)} t={t} p={KP} lacet={6} expr="neutre" a={poser({...BR, cou: [-4, 0, 0]})} humeur="fier" vif={0.5} />
				<Pj nom="Ga" tn={GARDIEN_CRISTAL} t={t} p={[-1.7, E_T, -37.4]} lacet={20} expr="neutre" a={poser({brasD: [150, 14, 20, 0, 0], brasG: [150, 14, 20, 0, 0]})} />
				{u < 1 && <group position={[0, E_T + 4.7 + 2.4 * (1 - cr), -35.5]}><CouronneRoyale /></group>}</>;}},
	{n: "0c", t: M(0, "meilleur") - 0.1, lieu: TR, vue: gros([AP[0] + 0.6, E_T + 4.5, AP[2] + 1.0], 18, 11.4, {flou: 5, pas: 1.3, fov: 32, dy: 0.0, tourne: -10}), sujet: [AP[0] + 0.6, E_T + 4.7, AP[2] + 1.0], rayon: 2.6, ecl: {...E_TRONE, forcePerso: 1.7},
		jeu: ({t}) => <><Pj nom="Au" tn={AUREL_GARDE} t={t} p={[AP[0] + 0.6, E_T, AP[2] + 1.0]} lacet={18} expr="neutre" a={poser({brasD: [34, 18, 70, 0, 0], brasG: [10, 16, 30, 0, 0], cou: [4, -8, 0]})} regard={[-0.2, -0.1]} humeur="tendu" vif={0.5} parties={VIF.corps} />
			<Pj nom="Ka" tn={kaelRoi(0, true)} t={t} p={[-1.8, E_T, -34]} lacet={10} a={poser(BR)} /></>},
	{n: "0d", t: M(0, "planté") - 0.15, lieu: TR, vue: gros([0.3, E_T + 4.0, KP[2]], 38, 9.6, {flou: 5, pas: 1.2, fov: 32, dy: 0.0}), sujet: [0.2, E_T + 4.6, KP[2]], rayon: 2.8, ecl: {...E_TRONE, forcePerso: 1.7}, chocs: [T_PLANTE],
		jeu: ({t}) => {const k = lis(k01(t, T_PLANTE - 0.08, T_PLANTE + 0.12)), sh = t > T_PLANTE ? 1 : 0;
			return <Pj nom="Ka" tn={kaelRoi(k, true, t - (T_PLANTE - 0.08))} t={t} p={KP} lacet={0} expr={[[0, "neutre"], [T_PLANTE, "choque"]]} a={poser({brasD: [8 + 14 * sh, 12 + 10 * sh, 20 + 24 * sh, 0, 0], brasG: [8 + 14 * sh, 12 + 10 * sh, 20 + 24 * sh, 0, 0], cou: [-4 * sh, 0, 0], taille: [-3 * sh, 0, 0]})} regard={[0, 0]} humeur="tendu" vif={0.3} parties={VIF.souffle} />;}},
	{n: "0e", t: M(0, "dans") - 0.05, lieu: TR, vue: {de: [-8.2, E_T + 4.6, -31.2], vers: [0, E_T + 3.4, -36], a: [-6.8, E_T + 4.0, -32.4], aVers: [0, E_T + 3.0, -36], fov: 40, flou: 0}, sujet: null, ecl: {...E_TRONE, force: 1.05}, chocs: [T_DOS, T_DOS + 0.04],
		jeu: ({t}) => {const u = t - (M(0, "dans") + 0.05);
			return <><Pj nom="Ka" tn={kaelRoi(1, true, t - T_PLANTE)} t={t} p={[KP[0], E_T, KP[2] + 0.6 * lis(k01(u, 0, 0.6))]} lacet={0} expr="douleur" a={{...tombeGenoux(Math.max(0, u * 0.9))}} humeur="tendu" vif={0.2} parties={VIF.haut} />
				<Pj nom="Au" tn={AUREL_GARDE} t={t} p={[AP[0], E_T, AP[2] + 0.5]} lacet={0} expr="vide" a={poser({brasD: [92, 4, 4, 0, 0], brasG: [92, -4, 4, 0, 0], taille: [4, 0, 0]})} humeur="tendu" vif={0.1} parties={VIF.souffle} /></>;}},
	{n: "1a", t: L(1) - 0.04, lieu: TR, vue: gros([-0.3, E_T + 4.7, -35.0], 5, 9.6, {flou: 5, pas: 1.2, fov: 32, dy: -0.3, tourne: 6}), sujet: [-0.3, E_T + 4.7, -35.0], rayon: 2.6, ecl: {...E_TRONE, forcePerso: 1.7, etal: {...E_TRONE.etal, sat: 0.1} as Ecl["etal"]},
		jeu: ({t}) => <Pj nom="Au" tn={AUREL_GARDE} t={t} p={[-0.3, E_T, -35.0]} lacet={5} expr="triste" qui="aurel" a={poser({brasD: [30, 20, 60, 0, 0], brasG: [30, 20, 60, 0, 0], cou: [6, 0, 0], taille: [6, 0, 0]})} humeur="triste" vif={0.6} parties={VIF.corps} />},
	{n: "1b", t: L(2) - 0.05, lieu: TR, vue: {de: [-5.2, E_T + 2.6, -27.0], vers: [-0.2, E_T + 0.3, -33.4], a: [-4.2, E_T + 3.0, -27.8], aVers: [0.4, E_T + 0.2, -33.4], fov: 40, flou: 2}, sujet: null, ecl: (t) => ({...E_TRONE, forcePerso: 1.1, etal: {...E_TRONE.etal, sat: 0.36 - 0.5 * k01(t, L(2), L(2) + 0.9)} as Ecl["etal"]}),
		jeu: ({t}) => <CouronneRoule p={[-1.4, E_T - 0.5, -33.8]} u={t - (L(2) - 0.1)} />},
	{n: "2x", t: M(2, "marches") - 0.2, lieu: TR, vue: {de: [0, E_T + 11.5, -27.4], vers: [0, E_T - 0.3, -33.4], a: [0.6, E_T + 10.2, -29.2], aVers: [0, E_T - 0.3, -33.4], fov: 42, flou: 0}, sujet: null, ecl: {...E_TRONE, force: 1.0, forcePerso: 1.5},
		jeu: ({t}) => <><group position={[0, E_T + 0.55, -33.0]} rotation={[-Math.PI / 2, 0, 0]}><Pj nom="Ka" tn={kaelRoi(0, false)} t={t} p={[0, 0, 0]} lacet={0} expr="fermes" a={{brasD: [8, 30, 20], brasG: [8, 30, 20]}} humeur="las" vif={0.1} parties={VIF.souffle} /></group>
			<group position={[2.2, E_T + 0.3, -32.4]}><CouronneRoule p={[0, 0, 0]} u={5} /></group></>},
	// ======================================== le réveil : chambre à l'aube (ligne 2)
	{n: "2a", t: T_REVEIL, lieu: CH, vue: {de: [-5, 1.9, -1.0], vers: [-1.6, 6.4, -5.2], a: [-4.8, 2.6, -1.4], aVers: [-2.2, 6.2, -5.0], fov: 64, flou: 0}, sujet: null, ecl: {...E_CH, force: 1.1},
		jeu: () => null},
	{n: "2b", t: M(3, "Dans") - 0.12, lieu: CH, vue: {de: [-4.2, 4.9, 4.7], vers: [-5, 4.4, -1.4], a: [-4.6, 4.9, 3.9], aVers: [-5, 4.5, -1.4], fov: 52, flou: 0}, sujet: [-5, 4.5, -1.6], rayon: 3, ecl: {...E_CH, forcePerso: 1.7},
		jeu: ({t}) => {const k = lis(k01(t, M(3, "Dans") - 0.1, M(3, "Dans") + 0.25)), s = 0.5 * Math.sin(t * 17) * (1 - k);
			return <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1] - 0.2, LIT_K[2]]} lacet={0} expr={k < 0.4 ? "endormi" : "surpris"} a={mix({...pose("assis", t, {sol: false}), taille: [-34, 0, 0], cou: [-14, 0, 0], brasD: [10, 30, 40, 0, 0], brasG: [10, 30, 40, 0, 0]}, {...pose("assis", t, {sol: false}), brasD: [30, 30, 90, 0, 0], brasG: [34, 30, 80, 0, 0], taille: [-4, 0, 0], cou: [-6 + s, 0, 0]}, k)} humeur="tendu" vif={0.6} parties={VIF.haut} />;}},
	{n: "2c", t: M(3, "Trois") - 0.15, lieu: CH, vue: {de: [4.4, 7.2, 5.2], vers: [-2.4, 3.6, -1.4], a: [3.2, 6.6, 4.8], aVers: [-2.4, 3.2, -1.2], fov: 62, flou: 0}, sujet: null, ecl: {...E_CH, forcePerso: 1.2}, st: 1330,
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1], LIT_K[2]]} lacet={0} expr="surpris" a={poser({...pose("assis", t, {sol: false}), brasD: [58, 20, 100, 0, 0], brasG: [58, 18, 104, 0, 0], cou: [14, 0, 0]})} humeur="tendu" vif={0.6} parties={VIF.haut} regard={[0, -0.6]} />
			<LinaDort t={t} /></>},
	{n: "3d", t: M(3, "seize") - 0.35, lieu: CH, vue: gros([-3.6, 3.0, 0.3], 55, 6.2, {flou: 5, pas: 0.6, fov: 40, dy: 1.6}), sujet: [-3.6, 3.0, 0.3], rayon: 2.2, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0] + 0.2, LIT_K[1], -0.9]} lacet={55} expr={[[0, "surpris"], [M(3, "seize") + 0.3, "malheureux"]]} a={poser({...pose("assis", t, {sol: false}), brasD: [88, 22, 40, 0, 0], brasG: [88, 22, 40, 0, 0], cou: [16, 0, 0]})} regard={[0, -0.8]} humeur="tendu" vif={0.4} parties={VIF.souffle} />},
	{n: "3a", t: L(4) - 0.03, lieu: PL, vue: {de: [10, 12, 15], vers: [0, 5, -8], a: [4, 9.5, 11], aVers: [0, 6, -8], fov: 50, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 0.2}),
		jeu: () => null},
	{n: "3b", t: M(4, "cristal") - 0.12, lieu: PL, vue: {de: [4.0, 5.0, C[2] + 11], vers: [-1.2, 7.0, C[2] + 1], a: [2.6, 5.6, C[2] + 9.4], aVers: [-1.0, 7.0, C[2] + 1], fov: 50, flou: 0}, sujet: [PA[0], 6.2, PA[2]], rayon: 3, ecl: placeEcl({forcePerso: 1.2}), lp: (t) => ({...cristal(t), exalte: 0.2}),
		jeu: ({t}) => <Pj nom="Fm" tn={FIG[3]} t={t} p={PA} lacet={43} expr="neutre" a={poser(MAIN_CR_G)} humeur="tendu" vif={0.4} parties={VIF.corps} />},
	{n: "4a", t: L(5) - 0.04, lieu: PL, vue: {de: [-7, 6.5, C[2] + 14], vers: [0, 8.0, C[2]], a: [-5.4, 7.0, C[2] + 12.4], aVers: [0, 8.2, C[2]], fov: 48, flou: 0}, sujet: null, ecl: placeEcl({force: 1.0}), lp: (t) => ({...cristal(t), exalte: 0.1}), chocs: [T_G],
		jeu: () => null},
	{n: "4b", t: M(5, "tu") - 0.1, lieu: MI, vue: {de: [0.6, 4.4, 12.5], vers: [-0.4, 3.6, -22], a: [0.2, 4.4, 9.5], aVers: [-0.4, 3.6, -22], fov: 52, flou: 0}, sujet: null, ecl: {...E_MINE, force: 1.2, forcePerso: 2.0},
		jeu: ({t}) => <><MineurTravail t={t} tn={mineur(7)} p={[-2.5, 0, -2]} lacet={270} ph={0} /><MineurTravail t={t} tn={mineur(8)} p={[2.5, 0, -8.5]} lacet={90} ph={1.7} /><MineurTravail t={t} tn={mineur(9)} p={[-2.5, 0, -15]} lacet={270} ph={3.1} />
			{[[0.0, -2], [0.0, -9], [0.0, -16], [0.0, -23]].map(([x, z], i) => <pointLight key={i} position={[x, 6.4, z]} color="#ffb060" intensity={60} distance={14} decay={1.5} />)}</>},
	{n: "4c", t: M(5, "mines") - 0.35, lieu: MI, vue: {de: [1.4, 4.2, 10.5], vers: [1.6, 4.0, -4], a: [1.2, 4.2, 9.6], aVers: [1.8, 4.0, -4], fov: 42, flou: 1}, sujet: [1.0, 4.6, -4], rayon: 3.4, ecl: {...E_MINE, force: 1.2, forcePerso: 2.0},
		jeu: ({t}) => <><MineurTravail t={t} tn={mineur(7)} p={[1.0, 0, -4]} lacet={90} ph={0} fort />
			<pointLight position={[3.1, 6.2, -0.8]} color="#ffb060" intensity={45} distance={12} decay={1.5} /></>},
	{n: "5a", t: L(6) - 0.04, lieu: PL, vue: {de: [8, 6.5, C[2] + 14], vers: [0, 8.0, C[2]], a: [6.4, 7.0, C[2] + 12.4], aVers: [0, 8.2, C[2]], fov: 48, flou: 0}, sujet: null, ecl: placeEcl({force: 1.0}), lp: (t) => ({...cristal(t), exalte: 0.4}), chocs: [T_BL],
		jeu: () => null},
	{n: "5b", t: M(6, "l'armée") - 0.1, lieu: CA, vue: {de: [12, 6, -11], vers: [0, 3.4, 4], a: [9, 5.6, -8], aVers: [0, 3.4, 2], fov: 50, flou: 1}, sujet: [0.6, 4.6, 2], rayon: 4, ecl: {...E_CAS, forcePerso: 1.3},
		jeu: ({t}) => <Pj nom="So" tn={soldat(5)} t={t} p={[0.6, 0, 0.6]} lacet={-20} expr={[[0, "neutre"], [M(6, "paie"), "joie"]]} a={poser({...BR, brasD: [40 + 22 * lis(k01(t, M(6, "paie") - 0.1, M(6, "paie") + 0.2)), 12, 60]})} humeur="fier" vif={0.8} parties={VIF.corps} />},
	{n: "6a", t: L(7) - 0.04, lieu: PL, vue: {de: [0.5, 5.0, C[2] + 15], vers: [0, 8.4, C[2]], a: [0.5, 6.4, C[2] + 13], aVers: [0, 8.8, C[2]], fov: 50, flou: 0}, sujet: null, ecl: placeEcl({force: 1.0}), lp: (t) => ({...cristal(t), exalte: 1}), chocs: [T_OR],
		jeu: () => null},
	{n: "6b", t: M(7, "gardes") - 0.2, lieu: ES, vue: {de: [3, 4.2, 22], vers: [0, 8, -30], a: [1, 5.2, 14], aVers: [0, 8, -30], fov: 48, flou: 0}, sujet: null, ecl: {...E_ESC, forcePerso: 1.2}, chocs: [M(7, "gardes") + 0.1],
		jeu: ({t}) => <>{[[-3.4, 6], [3.4, 6], [-3.4, 1], [3.4, 1], [-3.4, -4], [3.4, -4]].map(([x, z], i) => {const tt = M(7, "gardes") + 0.12, a = cles(t, [{u: -99, a: {brasD: [30, 4, 40, 0, 0], brasG: [30, 4, 40, 0, 0]}}, {u: tt - 0.3, d: 0.25, c: "sortie", a: {brasD: [80, 10, 20, 0, 0], brasG: [80, 10, 20, 0, 0], taille: [-6, 0, 0]}}, {u: tt, d: 0.07, c: "claque", a: {brasD: [20, 4, 40, 0, 0], brasG: [20, 4, 40, 0, 0], taille: [6, 0, 0], racine: [-0.2, 0, 0]}}]);
			return <Pj key={i} nom={"Gr" + i} tn={gardeRoyal(i)} t={t} p={[x, i < 2 ? 0 : 0.5, z]} lacet={i % 2 ? -10 : 10} expr="neutre" a={poser(a)} humeur="fier" vif={0.3} parties={VIF.haut} />;})}</>},
	// ======================================== la première vie (lignes 7-8) : flashback désaturé
	{n: "7a", t: L(8) - 0.04, lieu: PL, vue: {de: [0.6, 5.6, C[2] + 11.4], vers: [0, 6.0, C[2] + 2.6], a: [0.2, 5.9, C[2] + 9.6], aVers: [0, 6.0, C[2] + 2.6], fov: 40, flou: 2}, sujet: [0, 6.2, C[2] + 2.6], rayon: 3, ecl: FLASH({...E_PLACE, forcePerso: 1.4}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.1}),
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[0, 1.5, C[2] + 2.6]} lacet={5} expr="malheureux" a={poser({...BR, cou: [14, 0, 0], taille: [8, 0, 0]})} humeur="triste" vif={0.8} parties={VIF.corps} />
			<Rang t={t} c={[0, 0, -0.4]} n={4} ecart={5.4} lacet={175} mode="rire" g={2} /></>},
	{n: "8a", t: M(9, "fond") - 0.9, lieu: MI, vue: {de: [1.4, 4.2, 10.5], vers: [1.6, 4.0, -4], a: [1.2, 4.2, 9.6], aVers: [1.8, 4.0, -4], fov: 42, flou: 1}, sujet: [1.0, 4.6, -4], rayon: 3.4, ecl: FLASH({...E_MINE, force: 1.2, forcePerso: 2.2}),
		jeu: ({t}) => <><MineurTravail t={t} tn={KAEL} p={[1.0, 0, -4]} lacet={90} ph={0} fort expr="vide" />
			<pointLight position={[3.1, 6.2, -0.8]} color="#ffb060" intensity={45} distance={12} decay={1.5} /></>},
	{n: "8b", t: M(9, "village") - 0.25, lieu: "feu", vue: {...VILLAGE_FEU.vues.loin, de: VILLAGE_FEU.vues.loin.de, vers: VILLAGE_FEU.vues.loin.vers, a: [-4.4, 26, 62], aVers: [-2, 8, 0], flou: 0}, sujet: null, ecl: {...ECL_VILLAGE_FEU, forcePerso: 1.4},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={VILLAGE_FEU.kael} lacet={180} expr="vide" a={poser({...BR, cou: [8, 0, 0]})} humeur="triste" vif={0.4} parties={VIF.souffle} />},
	{n: "8b2", t: M(9, "brûlé") - 0.2, lieu: "feu", vue: {...VILLAGE_FEU.vues.moyen, a: [27, 21, 27], aVers: [0, 4, -6], flou: 0}, sujet: null, ecl: {...ECL_VILLAGE_FEU, force: 1.05},
		jeu: () => null},
	{n: "8c", t: M(9, "sœur") - 0.12, lieu: MI, vue: gros([0, 4.4, -4.5], 185, 9.8, {flou: 5, pas: 1.4, fov: 32, dy: 0.2}), sujet: [0, 4.6, -4.5], rayon: 2.6, ecl: FLASH({...E_MINE, forcePerso: 1.9}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, -4.5]} lacet={180 + 10} expr={[[0, "vide"], [M(9, "dedans") + 0.1, "horreur"]]} a={poser({brasD: [6, 14, 30, 0, 0], brasG: [6, 14, 30, 0, 0], cou: [-6, 0, 0]})} humeur="triste" vif={0.5} parties={VIF.corps} />},
	// ---- ligne 10 : la résolution, en couleur, dans la chambre
	{n: "10n", t: L(10) - 0.04, lieu: CH, vue: gros([-4.8, 4.8, -0.9], 55, 8.4, {flou: 5, pas: 1.1, fov: 32, dy: 0.1}), sujet: [-4.8, 4.8, -0.9], rayon: 2.6, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => {const k = lis(k01(t, L(10) + 0.2, L(10) + 0.9)); return <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0] + 0.2, LIT_K[1], -0.9]} lacet={55} expr={[[0, "neutre"], [L(10) + 0.4, "determine"]]} a={poser({...pose("assis", t, {sol: false}), brasD: [mx(14, 40, k), mx(30, 36, k), mx(70, 118, k), 0, 0], brasG: [14, 30, 50, 0, 0], cou: [-2, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} />;}},
	{n: "10o", t: M(10, "sauverai") - 1.1, lieu: CH, vue: {de: [4.4, 7.2, 5.2], vers: [-2.4, 3.6, -1.4], a: [3.2, 6.6, 4.8], aVers: [-2.4, 3.2, -1.2], fov: 62, flou: 0}, sujet: null, ecl: {...E_CH, forcePerso: 1.4},
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1], LIT_K[2]]} lacet={90} expr="determine" a={poser({...pose("assis", t, {sol: false}), brasD: [30, 26, 70, 0, 0], brasG: [30, 26, 70, 0, 0], cou: [6, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} regard={[0.6, -0.3]} /><LinaDort t={t} /></>},
	// ======================================== Lina (lignes 9-11), chambre
	{n: "9a", t: T_LINA - 0.04, lieu: CH, vue: {de: [0.6, 5.2, 4.4], vers: [-4.0, 5.3, 1.0], a: [-0.2, 5.3, 3.9], aVers: [-4.1, 5.3, 1.0], fov: 46, flou: 0}, sujet: [-4.2, 5.4, 1.4], rayon: 3.2, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => {const u = t - T_LINA, h = 0.35 * Math.abs(S3(u * 9)); return <><Pj nom="Ka" tn={kaelCh("couronne", 0)} t={t} p={[-5.2, LIT_K[1], -1.6]} lacet={56} expr="surpris" a={poser({...pose("assis", t, {sol: false}), taille: [-4, 0, 0], brasD: [10, 20, 60, 0, 0], brasG: [10, 20, 60, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} />
			<Pj nom="Li" tn={LINA} t={t} p={[-3.9, 1.7 + h, 1.2]} lacet={56} expr="joie" qui="lina" a={poser({brasD: [118, 42, 36, 0, 0], brasG: [40, 34, 60, 0, 0], cou: [-4, 0, 0], taille: [-2, 0, 6]})} humeur="joyeux" vif={0.9} parties={VIF.corps} objetD={<mesh position={[0, -0.2, 0.2]} scale={[0.28, 0.1, 0.1]} rotation={[0, 0, 0.5]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#14121a" roughness={0.9} /></mesh>} /></>;}},
	{n: "10a", t: L(12) - 0.04, lieu: CH, vue: gros([-4.8, 4.8, -0.9], 55, 8.2, {flou: 5, pas: 1.1, fov: 32, dy: 0.1}), sujet: [-4.8, 4.8, -0.9], rayon: 2.6, ecl: {...E_CH, forcePerso: 1.8},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0] + 0.2, LIT_K[1], -0.9]} lacet={55} expr={[[0, "surpris"], [M(12, "Vivante") + 0.1, "sourire"]]} a={poser({...pose("assis", t, {sol: false}), brasD: [20, 30, 70, 0, 0], brasG: [20, 30, 70, 0, 0], cou: [0, 0, 0]})} regard={[0.3, 0]} humeur="tendu" vif={0.7} parties={VIF.corps} />},
	{n: "10b", t: M(13, "couronne") - 0.2, lieu: CH, vue: gros([-4.6, 4.7, -0.9], 40, 8.6, {flou: 4, pas: 1.0, fov: 30, dy: 0.0, tourne: 8}), sujet: [-4.6, 4.7, -0.9], rayon: 2.4, ecl: {...E_CH, forcePerso: 1.9},
		jeu: ({t}) => <><Pj nom="Ka" tn={kaelCh("couronne")} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr="sourire" a={poser({...pose("assis", t, {sol: false}), brasD: [14, 20, 40, 0, 0], brasG: [14, 20, 40, 0, 0], cou: [0, -4, 0]})} humeur="joyeux" vif={0.6} parties={VIF.corps} />
			<Pj nom="Li" tn={LINA} t={t} p={[-6.3, LIT_K[1] + 0.2, -3.6]} lacet={50} expr="rire" a={poser(rireVif(t, 4.2))} humeur="joyeux" vif={0.8} parties={VIF.corps} /></>},
	{n: "11a", t: M(14, "Dans") - 0.1, lieu: CH, vue: gros([-4.6, 4.7, -0.9], 40, 8.6, {flou: 4, pas: 1.0, fov: 30, dy: 0.0, tourne: 8}), sujet: [-4.6, 4.7, -0.9], rayon: 2.4, ecl: FLASH({...E_CH, forcePerso: 2.6, etal: {...E_CH.etal, expo: 1.9} as Ecl["etal"]}),
		jeu: ({t}) => <Pj nom="Ka" tn={kaelCh("epee")} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr="vide" a={poser({...pose("assis", t, {sol: false}), brasD: [14, 20, 40, 0, 0], brasG: [14, 20, 40, 0, 0]})} humeur="triste" vif={0.4} parties={VIF.corps} />},
	{n: "11b", t: M(14, "épée") - 0.1, lieu: CH, vue: gros([-4.6, 4.7, -0.9], 40, 8.8, {flou: 4, pas: 1.2, fov: 30, dy: 0.0}), sujet: [-4.6, 4.7, -0.9], rayon: 2.4, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => {const k = lis(k01(t, M(14, "épée") + 0.1, M(14, "épée") + 0.6));
			return <Pj nom="Ka" tn={kaelCh("couronne")} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr={[[0, "surpris"], [M(14, "épée") + 0.3, "malheureux"]]} a={poser({...pose("assis", t, {sol: false}), brasG: [mx(14, 70, k), mx(20, 44, k), mx(40, 96, k), 0, 0], brasD: [14, 20, 40, 0, 0]})} regard={[0.5, 0]} humeur="triste" vif={0.5} parties={VIF.haut} />;}},
	// ======================================== la cérémonie (lignes 12-16), place
	{n: "12a", t: L(15) - 0.03, lieu: PL, vue: {de: [3, 15, 30], vers: [0, 5, -8], a: [2, 9.5, 14], aVers: [0, 4.5, -8], fov: 48, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 0.4}),
		jeu: ({t}) => <>{FILE.map((f, i) => <Pj key={i} nom={"Fi" + i} tn={FILE_T[i]} t={t} p={f} lacet={180} expr="neutre" a={poser(ajouter(BR, sautille(t, i, 0.3), ["jambeD", "jambeG"]))} humeur="nerveux" vif={0.6} parties={VIF.corps} />)}</>},
	{n: "12b", t: M(15, "comme") - 0.12, lieu: PL, vue: {de: [-8, 6.4, -4.4], vers: [-7, 5.8, 7], a: [-7.4, 6.4, -2.6], aVers: [-7, 5.8, 7], fov: 44, flou: 0}, sujet: [-7, 5.6, 7.2], rayon: 6, ecl: placeEcl({forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 0.4}),
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[-5.0, 0, 6.4]} lacet={185} expr="determine" a={poser({...BR, brasD: [6, 14, 30], cou: [-2, 0, 0]})} humeur="tendu" vif={0.9} parties={VIF.corps} />
			<Pj nom="Fx" tn={FIG[5]} t={t} p={[LINA_H[0], 0, LINA_H[2]]} lacet={175} expr="joie" a={poser({brasD: [46, 14, 40, 0, 0], brasG: [46, 14, 40, 0, 0]})} humeur="joyeux" vif={0.6} parties={VIF.corps} />
			<Pj nom="Li" tn={LINA} t={t} p={[LINA_H[0], LINA_H[1] + 0.1, LINA_H[2]]} lacet={175} expr="joie" a={{...pose("assis", t, {sol: false}), brasD: [150 + 14 * S3(t * 9), 44, 30, 0, -10], brasG: [150 + 14 * S3(t * 9 + 1.3), 44, 30, 0, -10], cou: [-6, 0, 0]}} humeur="joyeux" vif={0.8} parties={VIF.haut} /></>},
	{n: "13a", t: L(16) - 0.04, lieu: PL, vue: {de: [5.5, 6.0, C[2] + 13], vers: [0.8, 6.4, C[2]], a: [4.4, 6.0, C[2] + 11], aVers: [0.4, 6.4, C[2]], fov: 40, flou: 2}, sujet: [PA[0], 6.2, PA[2]], rayon: 3, ecl: placeEcl({forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 0.3}),
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={[2.3, 1.5, C[2] + 2.2]} lacet={25} expr="neutre" a={poser(MAIN_CR)} humeur="tendu" vif={0.4} parties={VIF.corps} />},
	{n: "13b", t: M(16, "Or") - 0.18, lieu: PL, vue: {de: [3.5, 6.2, C[2] + 15], vers: [-2.4, 6.2, C[2] + 3], a: [2.6, 6.0, C[2] + 13.4], aVers: [-2.4, 6.2, C[2] + 3], fov: 46, flou: 0}, sujet: [PA[0], 6.2, PA[2]], rayon: 3.4, ecl: placeEcl({forcePerso: 1.2}), lp: (t) => ({...cristal(t), exalte: 1}), chocs: [T_OR13],
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={PA} lacet={43} expr="neutre" a={poser(MAIN_CR_G)} humeur="tendu" vif={0.3} parties={VIF.corps} />},
	{n: "13c", t: M(16, "Rang") - 0.1, lieu: PL, vue: {de: [0, 9.6, -1.0], vers: [0, 4.4, 10], a: [1.2, 9.0, 0.2], aVers: [0, 4.6, 10], fov: 46, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 1}),
		jeu: ({t}) => <Rang t={t} c={[0, 0, 10.6]} n={6} ecart={3.4} lacet={175} mode="cheer" />},
	{n: "14a", t: L(17) - 0.04, lieu: PL, vue: {de: [-2.6, 5.4, 11.4], vers: [0.4, 4.6, 0.6], a: [-1.4, 5.2, 10.2], aVers: [0.4, 4.8, 1.4], fov: 42, flou: 1}, sujet: [0.4, 4.8, 2.4], rayon: 3.4, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.4}), lp: (t) => ({...cristal(t), exalte: 0.8}),
		jeu: ({t}) => {const k = k01(t, L(17), L(17) + 1.8); return <Pj nom="Va" tn={VAREN} t={t} p={[1.0 - 0.6 * k, 0, -1.8 + 5.4 * k]} lacet={-6} expr="moqueur" a={poser(marcheFiere(t, {vitesse: 0.9}))} humeur="fier" vif={0.5} parties={VIF.haut} />;}},
	{n: "14b", t: M(17, "feu") - 0.1, lieu: PL, vue: {de: [4.8, 5.8, C[2] + 12], vers: [0.2, 6.6, C[2] + 0.6], a: [3.4, 6.2, C[2] + 10], aVers: [0.2, 6.8, C[2] + 0.6], fov: 44, flou: 1}, sujet: [PVAR[0] + 5.6, 6.4, PVAR[2]], rayon: 3, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 1}), chocs: [T_OR14],
		jeu: ({t}) => {const a = poser({...MAIN_CR, brasG: [96, 26, 92, 0, 0]}), v: V3 = [2.3, 1.5, C[2] + 2.2], h = mainPos(VAREN, "Va", v, 25, a, t, 1, "fier");
			return <><Pj nom="Va" tn={VAREN} t={t} p={v} lacet={25} expr="moqueur" a={a} humeur="fier" vif={0.3} parties={VIF.corps} /><FlammePoingDV p={h} age={t - T_OR14} /></>;}},
	{n: "15a", t: M(18, "Puis") - 0.08, lieu: PL, vue: {de: [5.5, 6.0, C[2] + 13], vers: [0.8, 6.4, C[2]], a: [4.2, 6.0, C[2] + 11], aVers: [0.5, 6.4, C[2]], fov: 40, flou: 2}, sujet: [PK[0], 6.2, PK[2]], rayon: 3, ecl: placeEcl({forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 0.3}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={PK} lacet={25} expr="neutre" a={poser(MAIN_CR)} humeur="calme" vif={0.4} parties={VIF.corps} />},
	{n: "15b", t: M(18, "devenu") - 0.18, lieu: PL, vue: {de: [3.5, 6.5, C[2] + 15], vers: [-0.5, 6.5, C[2]], a: [2.6, 6.2, C[2] + 12.6], aVers: [-0.5, 6.5, C[2]], fov: 50, flou: 0}, sujet: [PK[0], 6.2, PK[2]], rayon: 3.4, ecl: placeEcl({forcePerso: 1.2}), lp: (t) => ({...cristal(t), exalte: 0}), chocs: [T_G15],
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={PK} lacet={25} expr={[[0, "neutre"], [T_G15, "determine"]]} a={poser(MAIN_CR)} humeur="calme" vif={0.3} parties={VIF.corps} />},
	{n: "16a", t: L(19) - 0.04, lieu: PL, vue: gros([-3.0, 4.8, 2.6], 15, 9.4, {flou: 5, pas: 1.3, fov: 32, dy: -0.2, tourne: 8}), sujet: [-3.0, 4.9, 2.6], rayon: 2.6, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => {const rire = Math.max(0, S3(t * 9)); return <Pj nom="Va" tn={VAREN} t={t} p={[-3.0, 0, 2.6]} lacet={15} expr="rire" qui="varen" a={poser({brasD: [10, 14, 40, 0, 0], brasG: [96, -4, 6, 0, 0], taille: [-6 + 3 * rire, 0, -8], cou: [-6, 0, 6]})} humeur="fier" vif={0.7} parties={VIF.corps} />;}},
	{n: "16b", t: M(19, "pioche") - 0.35, lieu: PL, vue: {de: [5.8, 6.2, 9.6], vers: [-0.6, 3.2, 3.6], a: [5.0, 6.0, 9.0], aVers: [-0.8, 3.2, 3.6], fov: 44, flou: 0}, sujet: [-0.6, 4.0, 3.6], rayon: 4, ecl: placeEcl({forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 0}), chocs: [M(19, "pioche") + 0.28],
		jeu: ({t}) => {const u = k01(t, M(19, "pioche") - 0.3, M(19, "pioche") + 0.28);
			return <><Pj nom="Ka" tn={KAEL} t={t} p={[-0.6, 0, 3.6]} lacet={50} expr="determine" a={poser({...BR, cou: [6, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.corps} regard={[0, 0.2]} />
				<group position={[mx(-7.5, -1.9, u), 0.6 + 4 * 4 * u * (1 - u), mx(3.0, 3.6, u)]} rotation={[u * 9, 0.4, 0.2]}><Pioche p={[0, 0, 0]} /></group>
				<Rang t={t} c={[-5.5, 0, -0.8]} n={3} ecart={3.6} lacet={150} mode="rire" g={1} /></>;}},
	// ======================================== la règle (lignes 17-21)
	{n: "17a", t: L(20) - 0.04, lieu: PL, vue: gros([-0.6, 4.7, 4.4], 12, 9.6, {flou: 5, pas: 1.3, fov: 32, dy: -0.2, tourne: -6}), sujet: [-0.6, 4.7, 4.4], rayon: 2.6, ecl: placeEcl({forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[-0.6, 0, 4.4]} lacet={12} expr={[[0, "determine"], [M(20, "regle") - 0.2, "sourire"]]} a={poser({...BR, cou: [-4, 0, 0]})} humeur="fier" vif={0.5} parties={VIF.corps} />},
	{n: "18a", t: L(21) - 0.04, lieu: PL, vue: {de: [-2.2, 3.4, 11.4], vers: [0, 1.2, C[2] + 6.15], a: [-1.0, 2.8, 10.0], aVers: [0, 1.2, C[2] + 6.15], fov: 40, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => {const k = lis(k01(t, M(21, "peut") - 0.1, M(21, "peut") + 0.5));
			return <><PlaqueRegle k={k} /><Pj nom="Ka" tn={KAEL} t={t} p={[-3.6, 0, -1.0]} lacet={170} expr="determine" a={poser({...BR, brasD: [70 + 20 * S3(t * 8), 10, 40, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} /></>;}},
	{n: "18b", t: M(21, "gagne") - 0.1, lieu: PL, vue: {de: [-3, 4.8, -1.0], vers: [1, 4.4, 7.6], a: [-2, 4.8, 0.2], aVers: [1.4, 4.4, 7.8], fov: 48, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => <Rang t={t} c={[0, 0, 7.2]} n={5} ecart={3.2} lacet={180} mode="choc" t0={M(21, "gagne")} g={3} expr="surpris" />},
	{n: "19a", t: L(22) - 0.04, lieu: PL, vue: {de: [0.4, 12.4, 19], vers: [0, 1.6, 3.2], a: [0.2, 10, 16.4], aVers: [0, 2.2, 3.2], fov: 50, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => <>
			<Pj nom="Ka" tn={KAEL} t={t} p={[KX0, 0, DZ]} lacet={90} expr="determine" a={poser(gardeBasse(t))} humeur="tendu" vif={0.4} parties={VIF.corps} />
			<Pj nom="Va" tn={VAREN} t={t} p={[VX0, 0, DZ]} lacet={-78} expr="moqueur" a={poser(gardeBasse(t))} humeur="fier" vif={0.4} parties={VIF.corps} /></>},
	{n: "20a", t: M(22, "Alors") - 0.1, lieu: PL, vue: gros([-2.4, 4.6, 4.0], 150, 9.8, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: -8}), sujet: [-2.4, 4.7, 4.0], rayon: 2.6, ecl: placeEcl({forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => {const k = lis(k01(t, M(22, "défié") - 0.3, M(22, "défié") + 0.1)); return <Pj nom="Ka" tn={KAEL} t={t} p={[-2.4, 0, 4.0]} lacet={150} expr="determine" a={poser({brasG: [mx(10, 92, k), mx(8, 14, k), mx(20, 0, k), 0, 0], brasD: [10, 12, 34, 0, 0], taille: [mx(0, 6, k), 0, mx(0, -10, k)], cou: [-2, -6, 0]})} humeur="tendu" vif={0.6} parties={VIF.haut} />;}},
	{n: "21a", t: L(23) - 0.04, lieu: PL, vue: gros([0.4, 4.9, 3.0], -20, 9.6, {flou: 5, pas: 1.3, fov: 32, dy: -0.2, tourne: 8}), sujet: [0.4, 4.9, 3.0], rayon: 2.6, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 0}),
		jeu: ({t}) => <><Pj nom="Va" tn={VAREN} t={t} p={[0.4, 0, 3.0]} lacet={-20} expr="rire" qui="varen" a={poser(rireVif(t, 6.1, {manière: "ventre"}))} humeur="fier" vif={0.6} parties={VIF.corps} />
			<Pj nom="Am1" tn={FIG[1]} t={t + 1} p={[4.6, 0, -2.4]} lacet={-40} expr="rire" a={poser(rireVif(t, 8.3, {manière: "genou"}))} /><Pj nom="Am2" tn={FIG[4]} t={t + 2} p={[-3.4, 0, -3.0]} lacet={25} expr="rire" a={poser(rireVif(t, 3.7))} /></>},
	// ======================================== le duel (lignes 22-26) : simulation continue
	{n: "22a", t: L(24) - 0.04, lieu: PL, vue: {de: [0.2, 5.4, 13.5], vers: [0, 4.4, 3.2], a: [0.8, 5.4, 12.2], aVers: [0, 4.4, 3.2], fov: 44, flou: 2}, sujet: [0, 4.6, 3.2], rayon: 4, ecl: FLASH({...E_PLACE, forcePerso: 1.5}), lp: () => ({couleur: "neutre", k: 0, exalte: 0.2}),
		jeu: ({t}) => <><Pj nom="Ka" tn={ARM_K} t={t} p={[-2.0, 0, 3.4]} lacet={12} expr="determine" a={poser({...BR, brasD: [14, 30, 50, 0, 0], brasG: [14, 30, 50, 0, 0]})} humeur="fier" vif={0.6} parties={VIF.corps} />
			<Pj nom="Va" tn={ARM_V} t={t} p={[2.0, 0, 3.0]} lacet={-12} expr="determine" a={poser({...BR, brasD: [14, 30, 50, 0, 0], brasG: [14, 30, 50, 0, 0]})} humeur="fier" vif={0.6} parties={VIF.corps} /></>},
	{n: "22a2", t: M(24, "trois") - 0.7, lieu: PL, vue: {de: [-4, 4.6, 8.8], vers: [-1, 4.8, 3], a: [-2.6, 4.6, 8], aVers: [-1, 4.8, 3], fov: 40, flou: 2}, sujet: [-1.8, 4.7, 3.4], rayon: 3.2, ecl: FLASH({...E_PLACE, forcePerso: 1.5}), lp: () => ({couleur: "neutre", k: 0, exalte: 0.2}),
		jeu: ({t}) => <><Pj nom="Ka" tn={ARM_K} t={t} p={[-1.8, 0, 3.4]} lacet={0} expr="determine" a={poser(ordonner(t - (M(24, "trois") - 0.2)))} humeur="fier" vif={0.5} parties={VIF.corps} />
			<Pj nom="Va" tn={ARM_V} t={t} p={[1.6, 0, 1.4]} lacet={-18} expr="neutre" a={poser({...BR, brasD: [30, 12, 60]})} humeur="tendu" vif={0.6} parties={VIF.corps} /></>},
	{n: "22b", t: L(25) - 0.04, lieu: PL, vue: {de: [-2.5, 8.8, 20.5], vers: [0, 2.4, DZ], a: [1.5, 8.4, 18.6], aVers: [0, 2.6, DZ], fov: 46, flou: 0}, sujet: null, ecl: placeEcl({...PEAU_FONCEE, force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}),
		jeu: ({t}) => <Duel t={t} boulang={false} fantomes={false} />},
	{n: "23a", t: L(26) - 0.04, lieu: PL, vue: {de: [-10.8, 6.8, 9.2], vers: [3.4, 4.2, DZ], a: [-9.8, 6.6, 8.4], aVers: [3.6, 4.2, DZ], fov: 40, flou: 1}, sujet: [VX0, 4.8, DZ], rayon: 3.2, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.5}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}), chocs: [T_L1],
		jeu: ({t}) => <Duel t={t} boulang={false} />},
	{n: "23b", t: DUEL_G1 - 0.05, lieu: PL, vue: gros([KX0 + 0.3, 4.7, DZ + 0.5], 40, 9.4, {flou: 4, pas: 1.4, fov: 32, dy: 0.0, tourne: -8}), sujetF: (t) => {const p = kaelPos(t); return [p[0], 4.7, p[2]];}, rayon: 2.6, ecl: placeEcl({forcePerso: 1.6}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}),
		jeu: ({t}) => <Duel t={t} boulang={false} />},
	{n: "23c", t: T_L1 - 0.5, lieu: PL, vue: {de: [-1.0, 7.7, 16.2], vers: [-1.4, 2.6, DZ], a: [-1.8, 7.6, 15.2], aVers: [-1.6, 2.6, DZ], fov: 54, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}), chocs: [T_L1 + FLIGHT1],
		jeu: ({t}) => <Duel t={t} boulang={false} />},
	{n: "24a", t: L(27) - 0.04, lieu: PL, vue: {de: [-1.0, 5.8, 12.0], vers: [VX0 - 0.6, 4.4, DZ], a: [0, 6.0, 11], aVers: [VX0 - 1.0, 4.6, DZ], fov: 42, flou: 0}, sujet: null, ecl: placeEcl({...PEAU_FONCEE, force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}),
		jeu: ({t}) => <Duel t={t} boulang={false} />},
	{n: "24b", t: T_ACC - 0.1, lieu: PL, vue: {de: [-1.0, 7.7, 16.2], vers: [-1.4, 2.6, DZ], a: [-1.8, 7.6, 15.2], aVers: [-1.6, 2.6, DZ], fov: 54, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}), chocs: [T_L2 + FLIGHT2],
		jeu: ({t}) => <Duel t={t} boulang={false} />},
	{n: "25a", t: L(28) - 0.04, lieu: PL, vue: gros([VX0 - 0.1, 4.9, DZ], -40, 9.4, {flou: 5, pas: 1.4, fov: 32, dy: -0.2, tourne: 6}), sujet: [VX0, 4.9, DZ], rayon: 2.6, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.7}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}),
		jeu: ({t}) => <Duel t={t} fantomes={false} />},
	{n: "25b", t: M(28, "seconde") - 0.15, lieu: PL, vue: {de: [2.5, 6.4, 11.8], vers: [-6, 3.6, 4.6], a: [1.5, 6.2, 11], aVers: [-6.4, 3.4, 4.4], fov: 48, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.3}),
		jeu: ({t}) => <Duel t={t} fantomes={false} />},
	{n: "26a", t: T_COUP - 0.55, lieu: PL, vue: {de: [-2.0, 6.0, 12.0], vers: [1.6, 3.0, DZ], a: [-0.4, 5.6, 11.2], aVers: [2.2, 3.2, DZ], fov: 44, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.4}), chocs: [T_COUP, T_COUP + 0.02],
		jeu: ({t}) => <Duel t={t} fantomes={false} />},
	{n: "26b", t: T_COUP + 0.28, lieu: PL, vue: {de: [6, 12.5, 16], vers: [7, 1.6, 3.6], a: [5.4, 12, 15], aVers: [7, 1.6, 3.6], fov: 50, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.6}), chocs: [T_PLOUF],
		jeu: ({t}) => <><Duel t={t} fantomes={false} sansVaren={t > T_PLOUF + 0.3} />{t > T_PLOUF + 0.3 && <VarenBassin t={t} />}</>},
	{n: "26c", t: M(29, "fontaine") - 0.1, lieu: PL, vue: {de: [0.4, 5.4, 11.6], vers: [FONT[0] - 2.4, 3.2, FONT[2] - 1.0], a: [1.2, 5.2, 11.2], aVers: [FONT[0] - 2.4, 3.2, FONT[2] - 1.0], fov: 40, flou: 1}, sujet: [FONT[0] - 2.4, 3.8, FONT[2] - 1.0], rayon: 3, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.4}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0.6}),
		jeu: ({t}) => <><Duel t={t} fantomes={false} sansVaren sansKael eau={false} boulang={false} /><VarenBassin t={t} /></>},
	// ======================================== le verdict (lignes 27-28)
	{n: "27a", t: L(30) - 0.04, lieu: PL, vue: {de: [0.5, 5.6, -0.6], vers: [0, 4.8, 7.6], a: [0.2, 5.3, 0.4], aVers: [0, 4.8, 7.6], fov: 46, flou: 0}, sujet: null, ecl: placeEcl({force: 1.05}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0}),
		jeu: ({t}) => <><Rang t={t} c={[0, 0, 7.6]} n={6} ecart={3.2} lacet={180} mode="mur" g={5} expr="surpris" /><Pj nom="Ka" tn={KAEL} t={t} p={[1.4, 0, 2.2]} lacet={0} expr="neutre" a={poser({...BR, brasD: [12, 10, 26]})} humeur="calme" vif={0.4} parties={VIF.haut} /></>},
	{n: "27b", t: T_OR27 - 0.3, lieu: PL, vue: {de: [5.5, 6.0, C[2] + 13], vers: [0.8, 6.4, C[2]], a: [4.0, 6.0, C[2] + 11.2], aVers: [0.4, 6.6, C[2]], fov: 40, flou: 1}, sujet: [PK[0], 6.2, PK[2]], rayon: 3, ecl: placeEcl({forcePerso: 1.1}), lp: (t) => ({...cristal(t), exalte: 1}), chocs: [T_OR27],
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={PK} lacet={25} expr={[[0, "neutre"], [T_OR27, "surpris"]]} a={poser(MAIN_CR)} humeur="calme" vif={0.3} parties={VIF.corps} />},
	{n: "27c", t: T_G27 - 0.3, lieu: PL, vue: {de: [-5.0, 6.2, C[2] + 13], vers: [-0.4, 6.4, C[2]], a: [-3.6, 6.0, C[2] + 11.4], aVers: [-0.2, 6.6, C[2]], fov: 42, flou: 1}, sujet: [PVAR[0], 6.2, PVAR[2]], rayon: 3, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.2}), lp: (t) => ({...cristal(t), exalte: 0}), chocs: [T_G27],
		jeu: ({t}) => {const tn = {...VAREN, cheveux: "#5a1216"}, a = poser({...MAIN_CR_G, brasD: [96, 26, 92, 0, 0]}), h = mainPos(tn, "Va", PA, 43, a, t, -1);
			return <><Pj nom="Va" tn={tn} t={t} p={PA} lacet={43} expr={[[0, "choque"], [T_G27, "horreur"]]} a={a} humeur="tendu" vif={0.3} parties={VIF.corps} /><FlammePoingDV p={h} age={t - (T_G27 - 1.0)} eteint={1.0} /></>;}},
	{n: "30d", t: M(30, "irait") - 0.3, lieu: PL, vue: gros([0.8, 3.3, 2.0], 0, 11.5, {flou: 3, pas: 1.0, fov: 38, dy: 0.6}), sujet: [0.8, 4.3, 2.0], rayon: 3.4, ecl: placeEcl({...PEAU_FONCEE, forcePerso: 1.5}), lp: () => ({couleur: "gris", k: 0.1, exalte: 0}),
		jeu: ({t}) => <><Pj nom="Va" tn={{...VAREN, cheveux: "#5a1216"}} t={t} p={[0.8, 0, 2.0]} lacet={0} expr="malheureux" a={poser({...BR, cou: [26, 0, 0], taille: [8, 0, 0]})} humeur="triste" vif={0.5} parties={VIF.corps} />
			<group position={[-0.2, 0.3, 3.9]} rotation={[0, 0.5, Math.PI / 2]}><Pioche p={[0, 0, 0]} /></group></>},
	{n: "28a", t: L(31) - 0.04, lieu: PL, vue: gros([LINA_H[0], 6.9, LINA_H[2]], 160, 9.6, {flou: 5, pas: 1.4, fov: 32, dy: 0.0}), sujet: [LINA_H[0], 6.9, LINA_H[2]], rayon: 3.0, ecl: placeEcl({forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 1}),
		jeu: ({t}) => <><Pj nom="Fx" tn={FIG[5]} t={t} p={[LINA_H[0], 0, LINA_H[2]]} lacet={172} expr="joie" a={poser({brasD: [30, 40, 40, 0, 0], brasG: [30, 40, 40, 0, 0]})} humeur="joyeux" vif={0.8} parties={VIF.corps} />
			<Pj nom="Li" tn={LINA} t={t} p={[LINA_H[0], LINA_H[1] + 0.1, LINA_H[2]]} lacet={172} expr="joie" qui="" a={{...pose("assis", t, {sol: false}), brasD: [150 + 10 * S3(t * 11), 50, 20, 0, -10], brasG: [150 + 10 * S3(t * 11 + 1.3), 50, 20, 0, -10], cou: [-6, 0, 0]}} humeur="joyeux" vif={0.8} parties={VIF.haut} />
			<Rang t={t + 0.4} c={[-9, 0, 12.5]} n={4} ecart={3.2} lacet={178} mode="cheer" g={2} /></>},
	// ======================================== le doute et la fin (lignes 29-34)
	{n: "29a", t: L(32) - 0.04, lieu: PL, vue: gros([-1.0, 4.7, 1.0], 35, 10.6, {flou: 4, pas: 3.4, fov: 32, dy: -0.2}), sujet: [-1.0, 4.7, 1.0], rayon: 2.6, ecl: placeEcl({forcePerso: 1.7}), lp: (t) => ({...cristal(t), exalte: 0.6}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[-1.0, 0, 1.0]} lacet={35} expr={[[0, "sourire"], [M(32, "clochait") - 0.1, "neutre"], [M(32, "clochait") + 0.5, "determine"]]} a={poser({...BR, cou: [0, 0, 0]})} humeur="calme" vif={0.6} parties={VIF.corps} />},
	{n: "30a", t: M(32, "Aurel") - 0.05, lieu: PL, vue: {de: [1.0, 5.4, -0.8], vers: [-1.0, 4.7, 7.5], a: [0.4, 5.2, 0.6], aVers: [-1.0, 4.7, 7.5], fov: 40, flou: 1}, sujet: [-1.0, 4.7, 7.5], rayon: 3.2, ecl: placeEcl({forcePerso: 1.5}), lp: (t) => ({...cristal(t), exalte: 0.8}),
		jeu: ({t}) => <><Rang t={t} c={[-9.0, 0, 9.0]} n={2} ecart={3.0} lacet={178} mode="cheer" g={3} /><Rang t={t} c={[7.0, 0, 8.6]} n={2} ecart={3.0} lacet={182} mode="cheer" g={6} />
			<Pj nom="Au" tn={AUREL} t={t} p={[-1.0, 0, 7.5]} lacet={180} expr="neutre" a={poser({...BR, brasD: [4, 8, 14], brasG: [4, 8, 14]})} regard={[0, 0]} humeur="calme" vif={0.1} parties={VIF.souffle} /></>},
	{n: "30b", t: M(32, "pas") - 0.4, lieu: PL, vue: gros([-1.0, 4.7, 7.5], 180, 9.0, {flou: 5, pas: 1.2, fov: 32, dy: -0.1, tourne: -6}), sujet: [-1.0, 4.7, 7.5], rayon: 2.6, ecl: placeEcl({forcePerso: 1.8}), lp: (t) => ({...cristal(t), exalte: 0.3}),
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={[-1.0, 0, 7.5]} lacet={180} expr="neutre" a={poser({...BR, brasD: [4, 8, 14], brasG: [4, 8, 14]})} regard={[0, 0]} humeur="calme" vif={0.1} parties={VIF.souffle} />},
	{n: "31a", t: L(33) - 0.04, lieu: PL, vue: {de: [7.5, 5.4, -1.5], vers: [-1.0, 4.4, 6], a: [6.8, 5.2, -0.5], aVers: [-1.2, 4.4, 5.2], fov: 44, flou: 1}, sujet: null, ecl: placeEcl({forcePerso: 1.3}), lp: (t) => ({...cristal(t), exalte: 0.4}),
		jeu: ({t}) => {const k = lis(k01(t, L(33) + 0.1, L(33) + 1.2)); return <Pj nom="Au" tn={AUREL} t={t} p={[mx(-1.0, -2.0, k), 0, mx(7.5, 2.0, k)]} lacet={180} expr="neutre" a={poser(marcheFiere(t, {vitesse: 0.85}))} humeur="calme" vif={0.3} parties={VIF.haut} />;}},
	{n: "31b", t: M(33, "tendu") - 0.25, lieu: PL, vue: {de: [-4.7, 6.0, 12.4], vers: [-4.7, 3.4, 0.5], a: [-4.7, 5.6, 11.6], aVers: [-4.7, 3.4, 0.5], fov: 42, flou: 2}, sujet: [-4.7, 3.8, 0.5], rayon: 4, ecl: placeEcl({forcePerso: 1.4}), lp: (t) => ({...cristal(t), exalte: 0.3}),
		jeu: ({t}) => {const k = lis(k01(t, M(33, "tendu") - 0.2, M(33, "tendu") + 0.3)); return <><Pj nom="Au" tn={AUREL} t={t} p={[-3.0, 0, 0.5]} lacet={270} expr="neutre" a={poser({brasD: [mx(8, 86, k), mx(8, 6, k), mx(20, 4, k), 0, 0], brasG: [8, 10, 20], taille: [4, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.haut} />
			<Pj nom="Ka" tn={KAEL} t={t} p={[-6.4, 0, 0.5]} lacet={90} expr="surpris" a={poser({...BR, brasD: [8, 22, 30, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.corps} /></>;}},
	{n: "32a", t: L(34) - 0.04, lieu: PL, vue: gros([-3.2, 4.8, 3.0], 74, 9.4, {flou: 5, pas: 1.2, fov: 32, dy: -0.1, tourne: 6}), sujet: [-3.2, 4.8, 3.0], rayon: 2.6, ecl: placeEcl({forcePerso: 1.8}), lp: (t) => ({...cristal(t), exalte: 0.2}),
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={[-3.2, 0, 3.0]} lacet={74} expr="neutre" qui="aurel" a={poser({brasD: [6, 12, 30], brasG: [6, 12, 30], cou: [2, 4, 0]})} humeur="calme" vif={0.2} parties={VIF.corps} />},
	{n: "32b", t: M(34, "Bien") - 0.1, lieu: PL, vue: gros([-5.4, 4.7, 3.0], 105, 9.2, {flou: 5, pas: 1.4, fov: 32, dy: -0.1, tourne: -8}), sujet: [-5.4, 4.7, 3.0], rayon: 2.6, ecl: placeEcl({forcePerso: 1.8}), lp: (t) => ({...cristal(t), exalte: 0.2}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[-5.4, 0, 3.0]} lacet={105} expr={[[0, "surpris"], [M(34, "Majesté") - 0.1, "choque"]]} a={poser({...BR, cou: [4, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.corps} />},
	{n: "33a", t: L(35) - 0.04, lieu: PL, vue: gros([-5.4, 4.7, 3.0], 108, 9.4, {flou: 5, pas: 3.0, fov: 32, dy: -0.1}), sujet: [-5.4, 4.7, 3.0], rayon: 2.6, ecl: placeEcl({forcePerso: 1.8}), lp: (t) => ({...cristal(t), exalte: 0.1}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[-5.4, 0, 3.0]} lacet={108} expr={[[0, "choque"], [M(35, "roi") - 0.2, "horreur"]]} a={poser({...BR, cou: [4, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} />},
	{n: "34a", t: L(36) - 0.04, lieu: PL, vue: gros([-3.2, 4.8, 3.0], 74, 8.0, {flou: 5, pas: 1.4, fov: 30, dy: -0.1}), sujet: [-3.2, 4.8, 3.0], rayon: 2.4, ecl: placeEcl({forcePerso: 1.8}), lp: (t) => ({...cristal(t), exalte: 0.1}),
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={[-3.2, 0, 3.0]} lacet={74} expr={[[0, "neutre"], [M(36, "tu") - 0.1, "sourire"]]} qui="aurel" a={poser({brasD: [6, 12, 30], brasG: [6, 12, 30], cou: [2, 4, 0]})} humeur="calme" vif={0.2} parties={VIF.corps} />},
];
const PLANS: PlanDV[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- petits ensembles
const LinaDort: React.FC<{t: number}> = ({t}) => (
	<group position={[5.2, 1.95, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
		<Pj nom="Li" tn={LINA} t={t} p={[0, 0, 0]} lacet={0} expr="endormi" a={{brasD: [8, 12, 24], brasG: [8, 12, 24]}} humeur="calme" vif={0.2} parties={VIF.souffle} />
	</group>
);
const LinaSaute: React.FC<{t: number}> = ({t}) => {
	const u = t - T_LINA, a = bondLeve(u - 0.0, 3.1, {...pose("repos", 0, {sol: false})});
	const y = LIT_K[1] + 0.55 + 1.6 * Math.max(0, Math.sin(Math.PI * k01(u, 0.0, 0.8)));
	const x = mx(-2.2, -4.0, k01(u, 0, 0.7));
	return <Pj nom="Li" tn={LINA} t={t} p={[x, y, mx(4.2, 1.4, k01(u, 0, 0.8))]} lacet={185} expr={[[0, "joie"], [0.5, "rire"]]} qui="lina" a={a} humeur="joyeux" vif={0.6} parties={VIF.haut}
		objetD={<mesh position={[0, -0.2, 0.2]} scale={[0.2, 0.08, 0.08]} rotation={[0, 0, 0.5]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#14121a" roughness={0.9} /></mesh>} />;
};
/** Règle gravée sur le socle du cristal, sous la poussière que la main de Kael essuie (`k` 0 → 1). */
const PlaqueRegle: React.FC<{k: number}> = ({k}) => {
	const tex = React.useMemo(() => {
		const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
		g.fillStyle = "#a89a84"; g.fillRect(0, 0, 1024, 512);
		for (let i = 0; i < 1800; i++) {g.fillStyle = `rgba(${90 + (i * 37) % 60},${80 + (i * 17) % 50},${66 + (i * 11) % 40},0.12)`; g.fillRect((i * 97) % 1024, (i * 53) % 512, 4, 4);}
		g.strokeStyle = "#4a3e2e"; g.lineWidth = 8; g.strokeRect(24, 24, 976, 464);
		g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "900 78px Outfit, sans-serif";
		["LE RANG F PEUT", "DÉFIER TOUT RANG.", "QUI GAGNE PREND", "SON RANG."].forEach((s, i) => g.fillText(s, 512, 130 + i * 110));
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	const pous = React.useMemo(() => {
		const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
		g.fillStyle = "#cfc4ae"; g.fillRect(0, 0, 1024, 512);
		for (let i = 0; i < 2400; i++) {g.fillStyle = `rgba(190,178,150,${0.3 + ((i * 13) % 10) / 20})`; g.fillRect((i * 83) % 1024, (i * 71) % 512, 12, 8);}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	return (
		<group position={[0, 1.15, C[2] + 6.15]} rotation={[0, 0, 0]}>
			<mesh><boxGeometry args={[4.6, 1.9, 0.12]} /><meshStandardMaterial color="#b8aa94" roughness={0.9} /></mesh>
			<mesh position={[0, 0, 0.07]}><planeGeometry args={[4.3, 1.7]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
			<mesh position={[0, 0, 0.09]}><planeGeometry args={[4.3, 1.7]} /><meshStandardMaterial map={pous} roughness={1} transparent opacity={1 - k} alphaTest={0.02} depthWrite={false} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_DV1 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_DV1, d = t - p.t, k = d / (fin - p.t);
	const Lx = (p.lieu === "feu" ? LIEU_FEU : LIEUX[p.lieu]) as (typeof LIEUX)["dvPlace"], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	const e = typeof p.ecl === "function" ? p.ecl(t) : p.ecl ?? {};
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{p.lieu === "dvPlace" && <FlashAuto t={t} />}
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, compositions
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
const COUL: [RegExp, string][] = [[/gris|F\b/i, "#cfcfdc"], [/bleu|\bB\b/i, "#6fb0ff"], [/\bor\b|\bS\b|roi|Majesté/i, "#ffd93b"], [/feu|boule|flamme|Varen/i, "#ff6a4a"], [/Aurel|vent/i, "#7fe0cc"]];
const T_NOIR = LG[LG.length - 1].fin - 0.12;
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	if (t > T_NOIR) return null;
	const pi = idx(t);
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, dd = 0.3) => t >= t0 && t < t0 + dd ? f * (1 - (t - t0) / dd) : 0;
	const flash = fl(T_PLANTE, 0.35, 0.18) + fl(T_G, 0.2, 0.2) + fl(T_BL, 0.2, 0.2) + fl(T_OR, 0.3, 0.2) + fl(T_OR13, 0.3, 0.22) + fl(T_OR14, 0.25, 0.2) + fl(T_OR27, 0.35, 0.25) + fl(T_COUP, 0.4, 0.14) + fl(T_PLOUF, 0.1, 0.2);
	const noir = t >= T_NOIR ? 1 : t >= T_REVEIL + 0.2 ? 0 : t >= T_REVEIL - 0.02 ? 1 : lis(k01(t, LG[2].fin - 0.8, LG[2].fin));
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: Math.min(1, noir)}} />}</>;
};

// ---------------------------------------------------------------- repères écrits (clarté) : texte haut-milieu ou en coin, apparition nette
const RT = (a: string, b: number) => LG[0].debut * 0 + b;
type Rep = {t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number};
const REPS: Rep[] = [
	{t0: M(3, "Trois") - 0.1, t1: M(3, "Trois") + 1.6, txt: "3 ANS PLUS TÔT"},
	{t0: L(8), t1: LG[9].fin + 0.2, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: M(14, "Dans") - 0.1, t1: M(14, "épée") - 0.1, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: L(24), t1: L(25) - 0.1, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: T_G - 0.04, t1: M(5, "tu") - 0.15, txt: "RANG F", c: "#d8d8e8", fs: 230},
	{t0: T_BL - 0.04, t1: M(6, "l'armée") - 0.15, txt: "RANG B", c: "#6fb0ff", fs: 230},
	{t0: T_OR - 0.04, t1: M(7, "gardes") - 0.25, txt: "RANG S", c: "#ffd93b", fs: 230},
	{t0: T_OR13 - 0.05, t1: LG[16].fin + 0.1, txt: "RANG S", c: "#ffd93b", fs: 200},
	{t0: T_G15 - 0.05, t1: T_G15 + 1.5, txt: "RANG F", c: "#d8d8e8", fs: 200},
	{t0: T_OR27 - 0.05, t1: Math.min(T_OR27 + 1.1, T_G27 - 0.35), txt: "RANG S", c: "#ffd93b", fs: 200},
	{t0: T_G27 - 0.05, t1: T_G27 + 1.1, txt: "RANG F", c: "#d8d8e8", fs: 200},
	{t0: L(21), t1: L(21) + 1.7, txt: "LA RÈGLE", c: "#fff4c8"},
	{t0: L(25), t1: L(25) + 1.5, txt: "DUEL", c: "#ff6a4a", fs: 200},
];
void RT;
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 64, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const DeuxiemeVieP1: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} /><SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
export const N_RELECTURE_DV1 = PLANS.length * 3;
export const PLANS_DV1 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureDV1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_DV1 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_DV1) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_DV1; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} /><SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [E_MINE_0, COURBES, tremble, reception, encaisse, pointerRire, Etincelles5, PL, TR, CH, MI, CA, ES, SUJ_K, GARDIEN_CRISTAL, AUREL_GARDE, soldat, mineur];
