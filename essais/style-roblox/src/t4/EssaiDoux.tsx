// Essai « lumière douce » (22/12/2026) pour « Le dos » (a57) : image fixe A = Naël dans la rue, son gardien géant de dos derrière lui.
// Props : `n` = nombre de passes accumulées (24 brouillon, 96 final).
import React, {useMemo} from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {DEUX_B, ESSAIS_YEUX, TROIS_B, VERT} from "./EssaiDouxYeux";
import {Brute, Dame, Dresseur, Fille, Garcon} from "./EssaiDouxPersos";
import {HOSTILES, Yeux} from "./EssaiDouxYeux";
import {BOUCHES, SERREE} from "./EssaiDouxBouches";
import * as THREE from "three";
import {Angles4, Perso4, usePret4} from "./EssaiDouxPerso4";
import {LumDoux, Plan, RenduDoux, RenduProps, V3} from "./EssaiDouxRendu";
import {Paves, RueDouce} from "./EssaiDouxRue";
import {Canard, GardienDeDos, Habitante, Heros, Visage} from "./EssaiDouxTroupe";

// ---------------------------------------------------------------- image A : « Et le mien me tourne le dos » (mètres, caméra vers −z)
export const LUM_A: LumDoux = {soleil: {c: "#ffd7a0", i: 4.7, dir: [-0.52, 0.76, 0.5], angle: 1.8}, ciel: {zenith: "#7fa6d6", horizon: "#f4dcc0", i: 0.8}, rebond: ["#c98f5e", "#a8adb4", 0.95]};
const DE_A: V3 = [0, 0.95, 5], VERS_A: V3 = [0, 2.1, -5.9], FOV_A = 50;
const GARDIEN_A = <GardienDeDos pos={[1.32, 0, -12.4]} lacet={-4} taille={1.46} />;
export const FondA: React.FC<{vide?: boolean}> = ({vide}) => (<>
	<RueDouce paves={[-14.4, -52]} ciel={{haut: "#5f92cc", milieu: "#a9c6df", bas: "#f3dfc6"}} nuages={[[-30, 46, -120, 13, 1], [26, 40, -112, 11, 2], [-14, 34, -108, 9, 3], [52, 62, -170, 17, 4], [-50, 78, -190, 20, 5], [8, 96, -230, 20, 6]]} />
	{!vide && <>{GARDIEN_A}
	<Habitante nom="" costume="#3a4152" jupe={false} pos={[-3.2, 0.03, -12]} lacet={16} taille={0.36} robe="#3a4152" modele="edCostume" chapeau="#2c2f3a" v={{peau: "#f0c09a", sourcil: "#4a2a18", oeil: "rond", iris: "#5a3a20", bouche: "moue", moustache: true}} a={{brasD: [18, 5, 12], brasG: [-16, 6, 12], jambeD: 16, jambeG: -16}} />
	<Canard pos={[-3.5, 0, -17]} lacet={18} taille={1.0} /></>}
</>);
export const Sol: React.FC = () => {
	const sol = useMemo(() => new THREE.MeshStandardMaterial({color: "#7d6d5c", roughness: 0.95}), []);
	return (<><Paves gris={0} de={5} a={-14.5} /><mesh material={sol} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4.7]} receiveShadow><planeGeometry args={[7.8, 19.6]} /></mesh></>);
};
const AvantA: React.FC = () => <><Sol />{GARDIEN_A}</>;
/** Ombres tirées vers le violet (réglage du 22/12/2026, d'après la première référence). */
export const OMBRES = "#0c0618";
type Reste = Partial<Pick<RenduProps, "mobile" | "mobileFin" | "mesure">>;
/** La rue de A avec sa lumière et son étalonnage ; `avant` = ce qui se joue devant. */
export const Rendu: React.FC<{plan: Plan; n: number; f: number; avant: React.ReactNode; fond?: React.ReactNode} & Reste> = ({plan, n, f, avant, fond, ...reste}) => <RenduDoux n={n} planAvant={plan} planFond={plan} lumFond={LUM_A} brume={["#e6d8cc", 22, 300]} ombreFond={{demi: 42, centre: [0, 4, -36]}} ombreAvant={{demi: 11, centre: [0, 3.5, -6]}}
	objectif={{r: 0.007, f}} objectifSurFond etal={{expo: 1.26, contraste: 1.24, sat: 1.2, balance: "#fff4e6", ombres: OMBRES, halo: 0.22, vignette: 0.35}} fond={fond ?? <FondA />} avant={avant} {...reste} />;
export const Toile: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false, preserveDrawingBuffer: true}}>{children}</ThreeCanvas></AbsoluteFill>;
/** Banc de contrôle : une vue par image (raccords de près, bras pendants et pliés, face et trois quarts). */
const PENDANT: Angles4 = {brasD: [3, 7, 5], brasG: [-3, 7, 5], jambeD: [0, 0, 0, 3], jambeG: [0, 0, 0, 3]}, PLIE: Angles4 = {brasD: [20, 12, 85], brasG: [6, 62, 40, -90], jambeD: [-5, 0, 0, 4], jambeG: [4, 0, 0, 5]};
const VUES: [Angles4, number, V3, V3, number, boolean?][] = [
	[PENDANT, 0, [0.55, 0.9, 6], [0.55, 0.75, 1.2], 38, true], [PENDANT, 0, [0, 0.8, 3.8], [0, 0.72, 1.2], 48], [PENDANT, 38, [0, 0.8, 3.8], [0, 0.72, 1.2], 48], [PLIE, 0, [0.08, 0.95, 4.2], [0.08, 0.8, 1.2], 50], [PLIE, 38, [0, 0.95, 4.2], [0, 0.8, 1.2], 46],
	[PENDANT, 0, [0, 0.45, 3.0], [0, 0.2, 1.2], 24], [PLIE, 38, [0, 0.45, 3.0], [0, 0.2, 1.2], 24], [PENDANT, -140, [0, 0.8, 4.2], [0, 0.72, 1.2], 36]];
export const N_VUES = VUES.length;
const Controle: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number}, [a, l, de, vers, fov, ref] = VUES[Math.min(useCurrentFrame(), VUES.length - 1)]; if (!pret) return null;
	return <Rendu plan={{de, vers, fov}} n={ip.n ?? 32} f={de[2] - 1.2} avant={<><Sol /><Heros pos={[0, 0.026, 1.2]} lacet={l} taille={0.315} visage={NAEL_3B} a={a} epauleG={a === PLIE ? [0.44, -0.42] : undefined} />{ref && <Perso4 nom="ref" nu ouverts visageNu peau="#8c8c8c" cheveux="#000000" coiffure="chauve" habit={{type: "mesure", modele: "edAnatole", c1: "#888888"}} pos={[1.12, 0.025, 1.2]} lacet={0} t={1} ampl={0} taille={0.315} corpsK={0.8} teteCarree={0.8} a={PENDANT} />}</>} />;
};
export const EssaiDouxControle: React.FC = () => <Toile><Controle /></Toile>;
/** Naël ; `t` (s) = instant du geste de l'essai de mouvement (bras qui salue, tête qui penche), absent = pose de l'image A. */
export const NAEL_VISAGE = {bouche: "gene" as const, sourcils: [10, -26] as [number, number], regard: [0.25, 0.05] as [number, number], joues: 1.35};
/** Naël validé le 22/12/2026 : yeux 3b au propre, sourcils au trait, sans nez. */
export const NAEL_3B = {...NAEL_VISAGE, sansNez: true, iris: VERT, yeux: TROIS_B, trait: [-204, -20, 22, 24] as [number, number, number, number], encreSourcil: "#4a2a1c"};
const Nael: React.FC<{t?: number}> = ({t}) => {
	const s = (f: number, ph = 0) => (t === undefined ? 0 : Math.sin(t * Math.PI * 2 * f + ph) - Math.sin(ph));
	return <Heros pos={[-0.1, 0.026, 1.2]} lacet={6} taille={0.315} visage={NAEL_3B} epauleG={[0.44, -0.42]}
		a={{cou: [-2 + 5 * s(2, 1), -4 + 10 * s(1), 7 + 8 * s(1.5)], brasG: [4 + 6 * s(2), 72 + 20 * s(2), 26 + 16 * s(2, 0.8), -90], brasD: [4 - 14 * s(1.5), 7, 5], jambeD: [-3, 0, 0, 4], jambeG: [3, 0, 0, 5], taille: [0, 2 + 3 * s(1.5), 0]}} />;
};
const Scene: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number; plan?: Plan; f?: number; bouge?: boolean; obturateur?: number}; const {fps} = useVideoConfig(), t = useCurrentFrame() / fps; if (!pret) return null;
	const pl: Plan = ip.plan ?? {de: DE_A, vers: VERS_A, fov: FOV_A};
	return <Rendu plan={pl} n={ip.n ?? 24} f={ip.f ?? 3.6} avant={<AvantA />} mobile={<Nael t={ip.bouge ? t : undefined} />} mobileFin={ip.bouge && ip.obturateur !== 0 ? <Nael t={t + (ip.obturateur ?? 0.5) / fps} /> : undefined} mesure={ip.bouge} />;
};
export const EssaiDouxA: React.FC = () => <Toile><Scene /></Toile>;

/** Planche des yeux : images 0-5 en gros plan, 6-11 en pied ; seuls les yeux (et le trait des sourcils) changent. */
const SOURCILS: ([number, number, number, number?] | undefined)[] = [undefined, [-196, -18, 17, 22], [-204, -20, 22, 24], [-192, -20, 32, 24], [-190, -20, 28, 24], [-178, -20, 29, 22]];
export const PoseCalme: Angles4 = {cou: [-1, -3, 4], brasD: [3, 7, 5], brasG: [-3, 7, 5], jambeD: [0, 0, 0, 3], jambeG: [0, 0, 0, 3]};
const PlancheYeux: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number}, i = useCurrentFrame(), k = i % 6, pied = i >= 6; if (!pret) return null;
	const v = {...NAEL_VISAGE, regard: [0.2, 0.05] as [number, number], sansNez: true, ...(k ? {iris: VERT, yeux: ESSAIS_YEUX[k], trait: SOURCILS[k], encreSourcil: "#4a2a1c"} : {})};
	return <Rendu plan={pied ? {de: [0, 0.95, 4.6], vers: [0, 0.8, 1.2], fov: 44} : {de: [0, 1.3, 3.2], vers: [0, 1.27, 1.2], fov: 34}} n={ip.n ?? 32} f={pied ? 3.4 : 1.8} avant={<><Sol /><Heros pos={[0, 0.026, 1.2]} lacet={5} taille={0.315} visage={v} a={PoseCalme} /></>} />;
};
export const EssaiDouxYeux: React.FC = () => <Toile><PlancheYeux /></Toile>;

/** Planche des personnages. Images 0-4 en pied, 5-9 gros plan, 10-12 yeux du Dresseur, 13-17 trois quarts bras pliés, 18-22 dos, 23-27 pieds. */
export const REPOS: Angles4 = {cou: [0, -2, 0], brasD: [3, 7, 5], brasG: [-3, 7, 5], jambeD: [0, 0, 0, 3], jambeG: [0, 0, 0, 3]}, CANNE: Angles4 = {...REPOS, brasD: [12, 8, 78]};
const PLIES: Angles4 = {...REPOS, brasD: [14, 10, 76], brasG: [6, 24, 70]};
const TROUPE = [{C: Dresseur, a: CANNE, h: 1.79}, {C: Brute, a: REPOS, h: 1.82}, {C: Fille, a: {...REPOS, cou: [0, 0, 5]} as Angles4, h: 1.21}, {C: Garcon, a: REPOS, h: 1.25}, {C: Dame, a: REPOS, h: 1.68}] as const;
const PlanchePersos: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number}, i = useCurrentFrame(); if (!pret) return null;
	const yx = i >= 10 && i < 13, k = yx ? 0 : i < 10 ? i % 5 : (i - 13) % 5, {C, a, h} = TROUPE[k], m = i < 5 ? 0 : i < 13 ? 1 : i < 18 ? 2 : i < 23 ? 3 : 4, e = k === 1 ? 1.12 : k === 0 ? 1.05 : k === 4 ? 1.02 : 1;
	const plan: Plan = m === 1 ? {de: [0, h + 0.03, 3.4], vers: [0, h - 0.03, 1.2], fov: 32 * e} : m === 4 ? {de: [0.7, 0.75, 3.2], vers: [0, 0.3, 1.2], fov: 34 * e} : {de: [0, 1.15, 5.0], vers: [0, 1.06, 1.2], fov: m === 0 ? 52 : 46};
	const yeux = yx ? [HOSTILES.deux, HOSTILES.trois, HOSTILES.melange][i - 10] : undefined;
	return <Rendu plan={plan} n={ip.n ?? 32} f={m === 1 ? 1.95 : m === 4 ? 2 : 3.7} fond={<FondA vide />} avant={<><Sol /><C pos={[0, 0.026, 1.2]} lacet={m === 3 ? 152 : m === 2 ? 38 : 6} a={m === 2 ? PLIES : a} yeux={yeux} visage={yx && i > 10 ? {trait: [-182, 40, 27, 8]} : undefined} /></>} />;
};
export const EssaiDouxPersos: React.FC = () => <Toile><PlanchePersos /></Toile>;

/** Planche « yeux propres » : 2 avant, 2b, 3 avant, 3b ; images 0-3 visage, 4-7 œil en très gros plan, 8-11 en pied. */
const PlanchePropre: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number}, i = useCurrentFrame(), k = i % 4, m = Math.floor(i / 4), j = k < 2 ? 1 : 2; if (!pret) return null;
	const v = {...NAEL_VISAGE, regard: [0.2, 0.05] as [number, number], sansNez: true, iris: VERT, yeux: [ESSAIS_YEUX[1], DEUX_B, ESSAIS_YEUX[2], TROIS_B][k], trait: SOURCILS[j], encreSourcil: "#4a2a1c", def: 4};
	const plan: Plan = m === 0 ? {de: [0, 1.3, 3.2], vers: [0, 1.27, 1.2], fov: 34} : m === 1 ? {de: [0.064, 1.25, 3.2], vers: [0.064, 1.246, 1.2], fov: 7.4} : {de: [0, 0.95, 4.6], vers: [0, 0.8, 1.2], fov: 44};
	return <Rendu plan={plan} n={ip.n ?? 32} f={m === 2 ? 3.4 : 1.8} avant={<><Sol /><Heros pos={[0, 0.026, 1.2]} lacet={5} taille={0.315} visage={v} a={PoseCalme} /></>} />;
};
export const EssaiDouxPropre: React.FC = () => <Toile><PlanchePropre /></Toile>;

/** Planche des expressions : images 0-5 Naël (3b), 6-11 le Dresseur (2b) : neutre, choc, colère, tristesse, joie, méfiant. */
type Expr = Partial<Visage> & {y: object};
export const EXPR_N: Expr[] = [
	{y: {}, trait: [-204, -8, 22, 24], bouche: BOUCHES.neutre.fermee},
	{y: {ouvre: 1.15, bas: -0.42, r: 0.5, pli: 0.5}, trait: [-250, -30, 24, 44], bouche: BOUCHES.choc.A, oeilDy: 26, joues: 0.5, regard: [0, 0]},
	{y: {colere: 0.8, bas: 0.34, r: 0.78, epais: 1.35, pli: 0}, trait: [-172, 104, 36, 4], bouche: SERREE, oeilDy: 12, joues: 1.7, regard: [0, 0.05]},
	{y: {triste: 0.62, ferme: 0.16, bas: 0.06, r: 1.02}, trait: [-172, -88, 24, -6], bouche: BOUCHES.triste.entr, oeilDy: 14, larme: 1, regard: [0, -0.3]},
	{y: {rit: 1, epais: 1.5}, trait: [-222, 0, 24, 34], bouche: BOUCHES.joie.A, oeilDy: 6, joues: 2},
	{y: {ferme: 0.46, bas: 0.24, r: 0.86, epais: 1.3}, trait: [-128, 30, 28, 4], trait2: [-206, 6, 26, 36], bouche: BOUCHES.mefiant.fermee, regard: [0.55, 0]},
];
export const EXPR_D: Expr[] = [
	{y: {}, trait: [-160, 40, 27, 8]},
	{y: {colere: 0, ferme: 0, bas: -0.42, ouvre: 1.3, r: 0.42, pente: 0}, trait: [-244, -26, 27, 40], bouche: {...BOUCHES.choc.A, dy: -30}, oeilDy: 10, regard: [0, 0]},
	{y: {colere: 0.8, ferme: 0.02, bas: 0.34, r: 0.66, epais: 1.4, pli: 0}, trait: [-148, 108, 42, 0], bouche: SERREE, regard: [0, 0.05]},
	{y: {colere: 0, ferme: 0.2, triste: 0.62, bas: 0.05, r: 0.9}, trait: [-160, -88, 26, -6], bouche: BOUCHES.triste.entr, oeilDy: 8, larme: 1, regard: [0, -0.3]},
	{y: {rit: 1, epais: 1.6}, trait: [-200, 26, 28, 24], bouche: {...BOUCHES.joie.A, dy: -30}, joues: 0.5},
	{y: {colere: 0.12, ferme: 0.5, bas: 0.26, r: 0.8, epais: 1.35}, trait: [-116, 34, 32, 4], trait2: [-196, 14, 30, 34], bouche: BOUCHES.mefiant.fermee, regard: [0.55, 0]},
];
/** Naël ou le Dresseur en gros plan avec un état du visage. */
const Portrait: React.FC<{D: boolean; e: Expr}> = ({D, e: {y, ...r}}) => {
	const ip = getInputProps() as {n?: number}, h = D ? 1.79 : 1.27, v = {...r, yeux: {...(D ? HOSTILES.deux : TROIS_B), ...y} as Yeux};
	return <Rendu plan={{de: [0, h + 0.03, 3.3], vers: [0, h - 0.02, 1.2], fov: D ? 33 : 32}} n={ip.n ?? 32} f={1.86} fond={<FondA vide />} avant={<><Sol />{D ? <Dresseur pos={[0, 0.026, 1.2]} lacet={5} a={REPOS} visage={v} /> : <Heros pos={[0, 0.026, 1.2]} lacet={5} taille={0.315} visage={{...NAEL_3B, regard: [0, 0.03], ...v}} a={PoseCalme} />}</>} />;
};
const PlancheExpr: React.FC = () => {const pret = usePret4(), i = useCurrentFrame(); return pret ? <Portrait D={i >= 6} e={(i >= 6 ? EXPR_D : EXPR_N)[i % 6]} /> : null;};
/** Bouche qui parle : images 0-3 Naël joyeux, 4-7 le Dresseur en colère : fermée, entrouverte, A, O. */
const PlancheBouches: React.FC = () => {
	const pret = usePret4(), i = useCurrentFrame(), D = i >= 4, o = (["fermee", "entr", "A", "O"] as const)[i % 4]; if (!pret) return null;
	return <Portrait D={D} e={D ? {...EXPR_D[2], y: {...EXPR_D[2].y, colere: 0.66}, bouche: BOUCHES.colere[o]} : {y: {ouvre: 0.1, bas: 0.3, r: 1.02}, trait: [-216, -2, 23, 32], joues: 1.7, bouche: BOUCHES.joie[o]}} />;
};
export const EssaiDouxBouches: React.FC = () => <Toile><PlancheBouches /></Toile>;
export const EssaiDouxExpr: React.FC = () => <Toile><PlancheExpr /></Toile>;

/** Contrôle des coiffures : 5 vues (face, trois quarts gauche, trois quarts droit, dos, dessus) × Garçon, Fille, Dame, Dresseur, Naël (images 0-4, 5-9…). */
const PlancheCoiffes: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number}, i = useCurrentFrame(), k = Math.floor(i / 5), q = i % 5; if (!pret) return null;
	const T = [TROUPE[3], TROUPE[2], TROUPE[4], TROUPE[0]][k], h = T ? T.h : 1.27, l = [4, 44, -44, 180, 20][q], C = T?.C;
	const plan: Plan = q === 4 ? {de: [0, h + 1.75, 2.75], vers: [0, h + 0.02, 1.2], fov: 25} : {de: [0, h + 0.12, 3.3], vers: [0, h + 0.01, 1.2], fov: k === 3 ? 33 : 30};
	return <Rendu plan={plan} n={ip.n ?? 32} f={q === 4 ? 2.2 : 1.9} fond={<FondA vide />} avant={<><Sol />{C ? <C pos={[0, 0.026, 1.2]} lacet={l} a={REPOS} /> : <Heros pos={[0, 0.026, 1.2]} lacet={l} taille={0.315} visage={NAEL_3B} a={PoseCalme} />}</>} />;
};
export const EssaiDouxCoiffes: React.FC = () => <Toile><PlancheCoiffes /></Toile>;
