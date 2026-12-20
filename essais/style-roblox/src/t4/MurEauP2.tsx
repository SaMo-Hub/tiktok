// « Le mur d'eau » partie 2 « Le contact » (v03-mur-eau-p2, chaîne ville-absurde, 17/12/2026) : suite directe de MurEau.tsx (même
// décor LieuMurEau, même troupe TroupeVille, mêmes helpers copiés de la partie 1 pour ne rien changer à son rendu). ~70 s + carton.
// Plan de fabrication : episodes/v03-mur-eau-p2/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v03-mur-eau-p2/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, choc, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {Eau5} from "./FX5";
import {Bulles, BullesVoix, ECL_MUR, LieuMurEau, Meduse, MotBulles, MUR, PropsMurEau, Raie} from "./LieuMurEau";
import {GARDIEN_ARME, LEO, MAIRE, MERE_NINA, NINA, PAPI, figurantVille, pompier} from "./TroupeVille";
import {Cartable, Coquillages, Homard, JetEau, MechesLongues, TEMPS_VILLE, Tuyau} from "./AccessoiresVille";
import {matLumi, matUni} from "./Mat4";
import {toile} from "./Tex4";
import {pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/v03-mur-eau-p2/mots.json";
import bouches from "../../episodes/v03-mur-eau-p2/bouche.json";
import lignesVoix from "../../episodes/v03-mur-eau-p2/lignes.json";

const SLUG = "v03-mur-eau-p2";
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
/** `fp` = dernier mot d'une phrase (. ? ! … :) d'après le texte de la ligne : un groupe de sous-titre ne le dépasse jamais. */
(() => {
	(lignesVoix as unknown as {texte: string}[]).forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NL = LG.length - 1;                                 // dernière ligne (« Et elle grandissait. »)
const T_FIGE = L(NL, 1) + 0.9;                            // la fissure grandit encore 0,9 s après le dernier mot, puis image figée
const T_NOIR = T_FIGE + 0.5;
const FIN = T_NOIR + 0.4;
export const DUREE_MUREAU_P2 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_MUREAU_P2, T_FIGE as T_FIGE_P2};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
const NINA_LIGNES = [3, 9, 18];

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
/** Un personnage vivant ; `qui` = locuteur dont la voix anime la bouche (rien = bouche fermée). */
/** Humeur de la couche vivante, donnée par le plan (contexte) : joyeux, attentif, triste, nerveux, tendu. */
const HumeurCtx = React.createContext<Humeur>("calme");
const humeurDe = (t: number): Humeur => t < L(5) ? "attentif" : t < L(12) ? "joyeux" : t < L(14) ? "nerveux" : t < L(17) ? "triste" : "tendu";
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent une main (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
/** Props de PersoVif4 d'un acteur (mêmes calculs que `Ac`), pour le rendu et pour l'IK des mains. */
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
};
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	return <PersoVif4 {...argsAc(p, hc)} />;
};
// ---------------------------------------------------------------- mains qui se rejoignent (IK à 2 segments, par image)
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton sur 3 angles, mêmes
 *  matrices que le rendu. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		// (JᵀJ + λI) Δ = Jᵀe, 3×3
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 115);
	}
	return mk(q);
};
/** Deux acteurs qui se tiennent la main : `l` (meneur) a son bras `cl` fixe, `f` tend son bras `cf` jusqu'à la paume de `l`. */
const Couple: React.FC<{l: AcT; cl: 1 | -1; f: AcT; cf: 1 | -1}> = ({l, cl: c1, f, cf}) => {
	const lt: AcT = {...l, tenus: [...(l.tenus ?? []), c1 < 0 ? "brasD" : "brasG"]};
	const T = palmeDe(lt, c1), ft = tendre(f, cf, T);
	const dbg = !!(getInputProps() as {mainsDebug?: boolean}).mainsDebug;
	return <><Ac {...lt} /><Ac {...ft} />
		{dbg && <>{[[T, "#ff0000", 0.22], [palmeDe(ft, cf), "#00ff00", 0.12]].map(([q, c, r], i) => <mesh key={i} position={q as THREE.Vector3} renderOrder={50}><sphereGeometry args={[r as number, 10, 8]} /><meshBasicMaterial color={c as string} depthTest={false} toneMapped={false} /></mesh>)}</>}</>;
};
const MAINS: Angles4 = {brasD: [4, 6, 12, 0, 4], brasG: [4, 6, 12, 0, 4]};

// ---------------------------------------------------------------- v6 : l'eau fait flotter davantage
const hh = React.createElement;
const NINA_V: Tenue4 = {...NINA, flotte: 1.2, jupeFlotte: 2.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 1.3}))};
/** Gros plans de nuit : cheveux presque immobiles (les yeux restent visibles). */
const NINA_GP: Tenue4 = {...NINA_V, flotte: 0.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.25}))};
const MERE_V: Tenue4 = {...MERE_NINA, flotte: 1.0};
const eau = (T: Tenue4): Tenue4 => ({...T, flotte: (T.flotte ?? 0) * 2.2 + 0.25});

// ---------------------------------------------------------------- lieux et repères
const CZ = MUR.cachette.z;                                // -162 : la cachette (le mur y est mince)
const LZ = -160.8;                                        // z des deux enfants à la cachette
const LEO_S: V3 = [-2.9, 0, LZ], NINA_S: V3 = [2.9, 0, LZ];
const HD = 4.7;                                           // hauteur de la tête debout
const LPX = -42.5, NPX = -39.1;                            // Léo juste devant la paroi, Nina juste derrière, mains à x = -40,8
const SX = -40;                                           // front du mur qui a avancé (place du village, plans 13 à 17)
const PLACE_Z = 8;                                        // z où Léo tient la main de Nina à travers le mur avancé
const Nuit = {nuit: true, barrieres: true, lanterne: 1} as const;
const SANS_MEDUSES = {...Nuit, meduses: false};
const NUIT_EAU = {nuit: true, barrieres: false, lanterne: 0, panneau: false} as const;
const FACE_NUIT = {c: "#d8e6ff", i: 5, az: 0, el: 8};
const FACE_EAU = {c: "#fff0e6", i: 7, az: 0, el: 8};
const FACE_AUBE = {c: "#ffe6d0", i: 4.2, az: 0, el: 8};
const SANS_POISSONS = {poissons: false};
const DESERT: Partial<PropsMurEau> = {nuit: true, barrieres: false, lanterne: 0, panneau: false};
const FACE_DESERT = {face: {c: "#eef2ff", i: 12, az: 0, el: 8}};

// ---------------------------------------------------------------- tenues : sous l'eau / dans l'air
/** Foulard rouge de Léo qui flotte dans l'eau : deux rubans partis de la nuque, qui ondulent (temps `TEMPS_VILLE`). */
const FoulardFlotte: React.FC<{c?: string}> = ({c = "#c4302a"}) => {
	const {geo, mat} = useMemo(() => {
		const g = new THREE.PlaneGeometry(0.3, 1.9, 1, 26); g.translate(0, -0.95, 0); g.rotateX(Math.PI / 2);
		const m = new THREE.MeshStandardMaterial({color: c, roughness: 0.8, side: THREE.DoubleSide});
		m.onBeforeCompile = (sh) => {
			sh.uniforms.uFt = TEMPS_VILLE;
			sh.vertexShader = "uniform float uFt;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			{float d = max(0.0, -transformed.z); transformed.y += d * 0.22 + sin(uFt * 3.2 + d * 2.6) * 0.13 * d; transformed.x += sin(uFt * 2.4 + d * 1.9) * 0.1 * d;}`);
		};
		return {geo: g, mat: m};
	}, [c]);
	return <group>{[-0.12, 0.14].map((x, i) => <mesh key={i} geometry={geo} material={mat} position={[x, 2.0, -0.62]} rotation={[0, i ? -0.18 : 0.12, 0]} castShadow />)}</group>;
};
/** Léo sous l'eau : cheveux qui flottent comme ceux de Nina, foulard qui ondule. */
const LEO_EAU: Tenue4 = {...LEO, flotte: 1.1, extraBuste: hh(React.Fragment, null, hh(Cartable, {c: "#7a4826"}), hh(FoulardFlotte))};
const NINA_EAU_P2: Tenue4 = {...NINA_V};
/** Nina côté air : cheveux mouillés qui retombent (`flotte` presque nul), mèches plaquées. `vent` > 0 : ils se soulèvent. */
const ninaAir = (vent = 0): Tenue4 => ({...NINA, flotte: 0.1 + vent, jupeFlotte: 0.6 + vent, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.1 + vent}))});
/** Léo de retour dans l'air : cheveux mouillés qui retombent. */
const LEO_AIR: Tenue4 = {...LEO, flotte: 0.12};
/** Cordon de papi (plan 16) : un cordon de cuir au cou qui disparaît sous la chemise, un éclat de coquillage entre les doigts. */
const CordonPapi: React.FC = () => {
	const m = matUni("#4a3220", 0.9), c = matUni("#efe3cf", 0.5);
	return <group>
		<mesh material={m} position={[0, 2.06, 0.5]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.52, 0.025, 6, 24]} /></mesh>
		<mesh material={m} position={[0.0, 1.78, 0.62]} rotation={[0.1, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.5, 5]} /></mesh>
		<mesh material={c} position={[0.0, 1.55, 0.66]} rotation={[0.2, 0.2, 0.4]} scale={[0.1, 0.07, 0.03]}><sphereGeometry args={[1, 8, 6]} /></mesh>
	</group>;
};
const PAPI_CORDON: Tenue4 = {...PAPI, extraBuste: hh(CordonPapi)};

// ---------------------------------------------------------------- voix : bulles qui sortent de la bouche
const ParoleBulles: React.FC<{t: number; bouche: V3; lignes: number[]; dir?: V3}> = ({t, bouche, lignes, dir}) => <>
	{lignes.map((i) => t > LG[i].debut - 0.2 && t < LG[i].fin + 2.2 ? <BullesVoix key={i} de={bouche} dir={dir ?? [-0.8, -0.12, 0.7]} t={t} t0={LG[i].debut} t1={LG[i].fin} taux={11} vit={1.1} vie={1.4} leve={0.12} taille={0.065} /> : null)}
</>;
const ParoleNina: React.FC<{t: number; bouche: V3; dir?: V3}> = ({t, bouche, dir}) => <ParoleBulles t={t} bouche={bouche} lignes={NINA_LIGNES} dir={dir} />;
/** Bulles de la respiration de Léo sous l'eau (`t0`…`t1`). */
const BullesLeo: React.FC<{t: number; bouche: V3; t0: number; t1: number; taux?: number; dir?: V3}> = ({t, bouche, t0, t1, taux = 9, dir}) =>
	t > t0 - 0.1 && t < t1 + 2.2 ? <BullesVoix de={bouche} dir={dir ?? [0.8, 0.1, 0.7]} t={t} t0={t0} t1={t1} taux={taux} vit={1.0} vie={1.5} leve={0.2} taille={0.07} /> : null;

/** Gouttes d'eau qui tombent d'une tête mouillée (Nina ou Léo dans l'air) : `p` = centre de la tête, `k` 0…1 = quantité. */
const Gouttes: React.FC<{p: V3; t: number; n?: number; k?: number; r?: number}> = ({p, t, n = 14, k = 1, r = 0.9}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({color: "#c8ecff", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: "#6aa8c8", emissiveIntensity: 0.25}), n); m.frustumCulled = false; return m;}, [n]);
	const o = new THREE.Object3D();
	for (let i = 0; i < n; i++) {
		const g = i * 2.399 + 1.3, u = (t * (0.7 + (i % 5) * 0.09) + (i * 0.37) % 1) % 1, h = p[1] + 0.3 - u * u * 4.4;
		const on = i < n * k && h > 0.05;
		o.position.set(p[0] + Math.sin(g) * r * (0.6 + 0.4 * u), h, p[2] + Math.cos(g * 1.7) * r * 0.8);
		o.scale.set(on ? 0.05 : 0, on ? 0.085 : 0, on ? 0.05 : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- bornes de la traversée du mur (lignes 1 à 4, puis 8-9)
const T_PASSE0 = M(1, "à") - 0.25, T_PASSE1 = M(1, "travers") + 0.3;      // la main de Léo passe dans le mur
const T_TENUE = M(2, "senti") - 0.25;                                      // Nina reprend sa main
const T_TRAV0 = M(4, "Main") + 0.05, T_TRAV1 = M(4, "Et") + 0.1;           // Léo traverse (Nina le tire)
/** Léo (x) : contre le mur, la main qui passe, puis la traversée vers l'eau. Les mains se rejoignent à LX + 1,7. */
const LX = (t: number) => t < T_TRAV0 ? mx(-1.7, -1.1, lis(k01(t, T_PASSE0, T_PASSE1))) : mx(-1.1, 2.6, lis(k01(t, T_TRAV0, T_TRAV1)));
/** Nina (x) : retient sa main au passage, la reprend, puis recule en tirant Léo (mains à 3,4 l'une de l'autre). */
const NX = (t: number) => t < T_TENUE ? 1.7 : t < T_TRAV0 ? mx(1.7, LX(t) + 3.4, lis(k01(t, T_TENUE, M(2, "sa") + 0.3))) : LX(t) + 3.4;
/** Retour (ligne 8-9) : Nina passe la première (tête hors du mur), Léo la suit ; les mains à 3,4 (Nina devant, bras en arrière). */
const NXR = (t: number) => t < M(8, "Et") + 0.1 ? mx(1.6, -0.5, lis(k01(t, M(8, "Puis") - 0.1, M(8, "Et") + 0.1))) : mx(-0.5, -3.6, lis(k01(t, L(9) - 0.1, L(9) + 1.3)));
const LXR = (t: number) => NXR(t);
// ---------------------------------------------------------------- la caserne de nuit (repères de la partie 1, plans 5a-5c)
const POMP: [V3, number][] = [[[7.8, 0, -18.6], -112], [[9.7, 0, -19.4], -108], [[11.5, 0, -18.4], -104]];
const HOM: V3 = [3.4, 0, -23.2];
const bec = (P: V3, lacet: number): V3 => {const a = lacet * Math.PI / 180; return [P[0] + Math.sin(a) * 2.5, 3.55, P[2] + Math.cos(a) * 2.5];};
// ---------------------------------------------------------------- accessoires du film
/** Bâton de Léo (repère de la main : -y le long des doigts, +z devant) : pointe vers l'avant et le bas. */
const Baton: React.FC = () => <mesh material={matUni("#6a4a2a", 0.85)} position={[0, -0.95, 0.34]} rotation={[-0.35, 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.04, 2.6, 6]} /></mesh>;
const Roche = ({p, s, c = "#8c7a64"}: {p: V3; s: V3; c?: string}) => <mesh material={matUni(c, 0.95)} position={p} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
/** Les deux rochers plats où ils s'assoient, de chaque côté du mur. */
const Rochers: React.FC = () => <>
	<Roche p={[LEO_S[0] - 0.2, 0.28, LEO_S[2]]} s={[1.7, 0.56, 1.9]} c="#9a8468" />
	<Roche p={[NINA_S[0] + 0.2, 0.28, NINA_S[2]]} s={[1.7, 0.56, 1.9]} c="#6f8f8a" />
</>;
/** Surface du mur autour des doigts (lumineuse, qui ondule) : deux feuilles minces de part et d'autre de x = 0 ; `k` 0…1 = la surface
 *  frémit puis se creuse vers les doigts (`dir` : -1 vers Léo, +1 vers Nina). Posée en (0, y, z), vue de profil. */
const Membrane: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => {
	const mats = useMemo(() => [-1, 1].map((dir) => new THREE.ShaderMaterial({
		transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
		uniforms: {uT: {value: 0}, uK: {value: 0}, uDir: {value: dir}, uC: {value: new THREE.Color(dir < 0 ? "#ffd8a0" : "#9adcff")}},
		vertexShader: `uniform float uT; uniform float uK; uniform float uDir; varying vec2 vP;
			void main() {vec3 q = position; float r = length(q.xy); vP = q.xy;
				float cr = 0.03 * sin(r * 15.0 - uT * 7.0) * exp(-r * 0.8) * (0.5 + uK);
				float dim = uK * uK * 0.5 * exp(-r * r * 2.4);
				q.z += uDir * (cr + dim);
				gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);}`,
		fragmentShader: `uniform float uT; uniform float uK; uniform vec3 uC; varying vec2 vP;
			void main() {float r = length(vP); float ring = 0.5 + 0.5 * sin(r * 15.0 - uT * 7.0);
				float a = smoothstep(2.1, 0.4, r) * (0.09 + 0.3 * ring * ring) + 0.55 * exp(-r * r * 3.2) * (0.2 + uK);
				vec3 c = mix(uC, vec3(1.0), ring * 0.5 + 0.3 * exp(-r * r * 4.0));
				gl_FragColor = vec4(c * a, a);}`,
	})), []);
	mats.forEach((m) => {m.uniforms.uT.value = t; m.uniforms.uK.value = k;});
	return <group position={p} rotation={[0, Math.PI / 2, 0]}>
		<mesh position={[0, 0, -0.015]} material={mats[0]}><planeGeometry args={[4.6, 3.8, 72, 56]} /></mesh>
		<mesh position={[0, 0, 0.015]} material={mats[1]}><planeGeometry args={[4.6, 3.8, 72, 56]} /></mesh>
	</group>;
};
/** Lumières des deux mains : lanterne chaude côté sable, méduses bleues côté eau. */
const LumieresMains: React.FC<{i?: number}> = ({i = 9}) => <>
	<pointLight color="#ffb060" intensity={i} distance={8} decay={2} position={[-0.8, 3.7, -161.6]} />
	<pointLight color="#6ad8ff" intensity={i} distance={8} decay={2} position={[0.8, 3.7, -161.6]} />
</>;
/** Congère de sable soufflée dans la rue : de quoi écrire dedans (les pavés cacheraient le mot). */
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MUR; lieu?: Partial<PropsMurEau>;
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; chocs?: number[];
};
// ---------------------------------------------------------------- v6 : un geste par réplique, des réactions, des gags
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const REST_B = [8, 8, 14, 0, 4];
/** Nina qui parle (ligne i) : anticipation (0,12 s), tête penchée, buste vers le mur avec dépassement, une main qui accompagne, tenue qui vibre. */
const parleNina = (t: number, i: number, main: "mur" | "poitrine" | "bouche" | "ouverte" = "mur"): Angles4 => {
	const l = LG[i], p = imp(t, l.debut - 0.12) * (1 - lis(k01(t, l.fin + 0.1, l.fin + 0.7)));
	const v = (Math.sin(t * 17 + i) + Math.sin(t * 29)) * 0.5 * p;
	const a: Angles4 = {cou: [-2 * p, 5 * sin(t * 2.3 + i) * p, 5 * p + v], taille: [1.5 * p, 0, -2 * p + v * 0.5]};
	if (main === "poitrine") a.brasG = mixA(REST_B, [14 + 2 * v, -22, 80, 10, 10], p);
	if (main === "bouche") a.brasG = mixA(REST_B, [16, -14, 60, 0, 0], p); if (main === "bouche") a.brasD = mixA(REST_B, [72, 34, 118 + 4 * v, 0, 0], p);
	if (main === "mur") a.brasD = mixA(REST_B, [70 + 4 * v, 10, 40, 0, 0], p);
	if (main === "ouverte") {a.brasG = mixA(REST_B, [14, 38, 26 + 3 * v, 0, 0], p); a.brasD = mixA(REST_B, [14, 38, 26 - 3 * v, 0, 0], p);}
	return a;
};
/** Nina se rapproche du mur (x) pendant sa réplique. */
const nx = (t: number, i: number) => -0.15 * imp(t, LG[i].debut - 0.12, 3, 0.4) * (1 - lis(k01(t, LG[i].fin + 0.1, LG[i].fin + 0.7)));
/** Sursaut (spring) : buste en arrière, bras qui se lèvent, tête rejetée. */
const sursaut = (t: number, t0: number, force = 1, bras = true): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], ...(bras ? {brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)} : {})};
};
/** Léo hausse les épaules (bras écartés, épaules qui montent, tête de côté). */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};

// ---------------------------------------------------------------- le mur qui a avancé (plans 13 à 17, place du village)
const DALLE_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const DALLE_F = `varying vec3 vW; uniform float uT; uniform float uA; uniform float uFond;
void main() {
	float y = vW.y, h = clamp(y / 90.0, 0.0, 1.0);
	vec3 deep = mix(vec3(0.03, 0.30, 0.45), vec3(0.01, 0.14, 0.34), h);
	float r1 = sin(vW.z * 0.9 + uT * 0.9 + y * 0.18) * 0.5 + 0.5, r2 = sin(vW.z * 2.3 - uT * 1.4 + y * 0.6) * 0.5 + 0.5;
	float caus = pow(r1 * r2, 3.0), glint = pow(sin(vW.z * 1.7 + y * 0.9 - uT * 2.1) * 0.5 + 0.5, 18.0);
	vec3 col = deep + vec3(0.25, 0.6, 0.65) * caus * 0.55 + vec3(1.0, 0.9, 0.7) * glint * 0.35;
	float men = 1.0 - smoothstep(0.0, 0.8 + 0.2 * sin(vW.z * 3.0 + uT * 3.0), y);
	col = mix(col, vec3(0.9, 0.99, 1.0), men);
	float a = uFond > 0.5 ? 0.97 : uA * (0.9 + 0.2 * caus);
	if (uFond > 0.5) col = vec3(0.01, 0.07, 0.17) + deep * 0.16 + vec3(0.1, 0.3, 0.4) * pow(r1, 6.0) * 0.12 * (1.0 - h);
	gl_FragColor = vec4(col, mix(a, 0.97, men));
}`;
/** Le mur d'eau avancé d'un mètre sur la place : une feuille fine et nette à x = SX (surface qui ondule, bord lumineux au sol, éclats)
 *  devant un fond d'eau profonde opaque à SX + 22 ; ce qui est entre les deux (fontaine, étal, jarres, poissons) se voit à travers la surface. */
const Dalle: React.FC<{t: number; leger?: boolean}> = ({t, leger}) => {
	const ms = useMemo(() => [0, 1].map((f) => new THREE.ShaderMaterial({transparent: f === 0, depthWrite: f === 1, side: THREE.DoubleSide, fog: false, uniforms: {uT: {value: 0}, uA: {value: 0.4}, uFond: {value: f}}, vertexShader: DALLE_V, fragmentShader: DALLE_F})), []);
	ms.forEach((m) => {m.uniforms.uT.value = t; m.uniforms.uA.value = leger ? 0.22 : 0.34;});
	return <group>
		<mesh material={ms[1]} position={[SX + 22, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={6}><planeGeometry args={[900, 520]} /></mesh>
		<mesh material={ms[0]} position={[SX, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={9}><planeGeometry args={[900, 520]} /></mesh>
	</group>;
};
/** Au sol : la bande mouillée devant le mur et, un mètre à l'intérieur, la rangée de bornes blanches de l'ancienne limite. */
const TraceLimite: React.FC = () => <group>
	<mesh material={matUni("#2e2012", 1)} position={[SX - 1.0, 0.12, 0]} receiveShadow><boxGeometry args={[0.32, 0.05, 90]} /></mesh>
	<mesh material={matUni("#8a6a44", 1)} position={[SX - 0.5, 0.09, 0]} receiveShadow><boxGeometry args={[0.7, 0.04, 90]} /></mesh>
</group>;
/** Jarres, fruits et un étal qui flottent dans le mur avancé (le marché avalé). */
const AvaleDuMarche: React.FC<{t: number}> = ({t}) => <group>
	{Array.from({length: 16}, (_, i) => {
		const g = i * 2.399, y = 1.6 + (i * 1.37) % 7 + 0.35 * sin(t * 0.9 + g), x = SX + 3 + (i * 3.1) % 14, z = -8 + (i * 5.3) % 34;
		return i % 3 === 0
			? <mesh key={i} material={matUni(["#b8643a", "#a85a30", "#c87a4a"][i % 3], 0.8)} position={[x, y, z]} rotation={[0.4 * sin(t * 0.5 + g), g, 0.3 * sin(t * 0.7 + g)]} castShadow><cylinderGeometry args={[0.45, 0.3, 1.1, 10]} /></mesh>
			: <mesh key={i} material={matUni(["#e8a030", "#c83a2a", "#e8d040", "#7aa83a"][i % 4], 0.6)} position={[x, y, z]} castShadow><sphereGeometry args={[0.24, 10, 8]} /></mesh>;
	})}
	<group position={[SX + 7, 4.6 + 0.3 * sin(t * 0.6), 13]} rotation={[0.35, 0.8, 0.5 + 0.06 * sin(t * 0.8)]}>
		<mesh material={matUni("#7a5634", 0.9)} position={[0, 1.0, 0]}><boxGeometry args={[3.4, 0.2, 1.6]} /></mesh>
		{[[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]].map(([a, b], k) => <mesh key={k} material={matUni("#6a4428", 0.9)} position={[a, 1.4, b]}><boxGeometry args={[0.12, 2.8, 0.12]} /></mesh>)}
		<mesh material={matUni("#c83a2a", 0.8)} position={[0, 2.85, 0]} rotation={[0.12, 0, 0]}><boxGeometry args={[3.8, 0.05, 2.2]} /></mesh>
	</group>
	<Raie p={[SX + 12, 9 + sin(t * 0.4), 4 - t * 0.5]} t={t} s={0.9} ry={Math.PI / 2} />
	{Array.from({length: 14}, (_, i) => {const z = -20 + ((i * 7.3 + t * (1.4 + (i % 3) * 0.4)) % 52), y = 3 + (i * 2.1) % 9 + 0.4 * sin(t * 2 + i), x = SX + 2.5 + (i * 1.7) % 10;
		return <group key={"p" + i} position={[x, y, z]} rotation={[0, 0, 0]}><mesh material={matUni(["#ffb03a", "#ff6a4a", "#f2e04a", "#5ad0e8"][i % 4], 0.5)} scale={[0.25, 0.28, 0.7]}><sphereGeometry args={[1, 10, 8]} /></mesh><mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.8]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 0.4, 0.04]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;})}
</group>;

// ---------------------------------------------------------------- la foule de la place
const FIG_SABLE = Array.from({length: 14}, (_, i) => figurantVille(31 + i * 3, "sable"));
/** Habitants de la place (x -52…-44, z -16…3) ; `tourne(i)` = lacet de chacun (degrés), `mar` = marche vers leur place depuis (x, z). */
const FOULE: [number, number, number][] = [[-45.5, -2, 0], [-48, -5, 1], [-50.5, -1, 2], [-46.5, -8.5, 3], [-49.5, -10.5, 4], [-44.5, -11.5, 5], [-52, -6, 6], [-47.5, -13.5, 7], [-51.5, 2, 8], [-46, 2.5, 9]];
const Foule: React.FC<{t: number; lacet: (i: number, x: number, z: number) => number; sans?: number[]; geste?: (i: number) => Angles4}> = ({t, lacet, sans = [], geste}) => <>
	{FOULE.map(([x, z, f], i) => sans.includes(i) ? null : <Ac key={i} nom={"Foule" + i} t={t} {...FIG_SABLE[f]} pos={[x, 0, z]} lacet={lacet(i, x, z)} a={{brasD: [10 + 4 * sin(t * 1.1 + i), 8], brasG: [12, 8], ...(geste?.(i) ?? {})}} expr={i % 3 === 0 ? "surpris" : i % 3 === 1 ? "peur" : "choque"} vif={1.0} />)}
</>;
const versLeo = (x: number, z: number) => Math.atan2(LPX - x, PLACE_Z - z) * 180 / Math.PI;
const MAIRE_P: V3 = [-47.5, 0, 5.5];

// ---------------------------------------------------------------- le sable qui coule et se secoue (grondement, plan 13a)
const SableQuiCoule: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matUni("#d8aa68", 1), 90); m.frustumCulled = false; return m;}, []);
	const o = new THREE.Object3D();
	for (let i = 0; i < 90; i++) {
		const g = i * 2.399, u = (t * (0.35 + (i % 7) * 0.05) + (i * 0.173) % 1) % 1;
		o.position.set(p[0] + (i % 9 - 4) * 0.55 + u * 3.6 + sin(g) * 0.3, p[1] - u * 2.4 + 0.1 * sin(t * 40 + i), p[2] + (Math.floor(i / 9) - 5) * 0.5);
		const s = (0.05 + 0.07 * ((i * 37) % 10) / 10) * k; o.scale.set(s, s, s); o.rotation.set(g, g * 2, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- sous l'eau : lampadaires-méduses qui s'allument, école de nage
/** Lampadaire-méduse qui s'allume : `on` 0…1 (verre, cœur et vraie lumière). */
const LampadaireP2: React.FC<{p: V3; t: number; on: number; c?: string; g?: number}> = ({p, t, on, c = "#ff7ad8", g = 0}) => {
	const cloche = useMemo(() => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 0.1, transparent: true, opacity: 0.8, roughness: 0.3}), [c]);
	const coeur = useMemo(() => new THREE.MeshBasicMaterial({color: c, toneMapped: false}), [c]);
	cloche.emissiveIntensity = 0.05 + 1.2 * on; coeur.color.set(c).multiplyScalar(0.25 + 2.2 * on);
	const fer = matUni("#2a3036", 0.5, 0.6);
	return <group position={p}>
		<mesh material={fer} position={[0, 3.4, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 6.8, 8]} /></mesh>
		<mesh material={fer} position={[0.7, 6.8, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.7, 0.07, 6, 12, Math.PI]} /></mesh>
		<group position={[1.4, 5.9 + sin(t * 1.1 + g) * 0.1, 0]} scale={0.8}>
			<mesh material={cloche} scale={[1, 0.72 + sin(t * 2.2 + g) * 0.06, 1]}><sphereGeometry args={[0.75, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh material={coeur} position={[0, 0.12, 0]} scale={[0.4, 0.3, 0.4]}><sphereGeometry args={[1, 12, 8]} /></mesh>
			{Array.from({length: 7}, (_, k) => {const a = (k / 7) * Math.PI * 2; return <mesh key={k} material={cloche} position={[Math.cos(a) * 0.45, -0.7, Math.sin(a) * 0.45]} rotation={[sin(t * 1.6 + k + g) * 0.25, 0, Math.cos(t * 1.3 + k * 2 + g) * 0.25]}><cylinderGeometry args={[0.03, 0.012, 1.4, 4]} /></mesh>;})}
			{on > 0.02 && <pointLight color={c} intensity={30 * on} distance={14} decay={2} position={[0, -0.2, 0]} />}
		</group>
	</group>;
};
/** Façade de l'école de nage (plaque « ÉCOLE », porte ronde, hublots), face vers -x, posée contre les maisons côté eau. */
const EcoleFront: React.FC<{p: V3}> = ({p}) => {
	const tex = useMemo(() => toile("mureau-ecole-eau", 512, 128, (g) => {
		g.fillStyle = "#2a5a8a"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#f0e4c8"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112);
		g.fillStyle = "#f6ecd0"; g.font = "900 78px Outfit, 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ÉCOLE", 256, 68);
	}), []);
	return <group position={p} rotation={[0, -Math.PI / 2, 0]}>
		<mesh material={matUni("#e8a890", 0.85)} position={[0, 4.8, 0]} castShadow receiveShadow><boxGeometry args={[11, 9.6, 0.6]} /></mesh>
		<mesh material={matUni("#d86a58", 0.85)} position={[0, 9.9, 0]} castShadow><boxGeometry args={[11.6, 0.6, 1.0]} /></mesh>
		<mesh position={[0, 7.8, 0.34]}><planeGeometry args={[5.2, 1.3]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
		<mesh material={matUni("#2a7a9a", 0.7)} position={[0, 1.8, 0.34]}><cylinderGeometry args={[1.4, 1.4, 0.2, 24, 1, false, 0, Math.PI]} /></mesh>
		<mesh material={matUni("#2a7a9a", 0.7)} position={[0, 0.9, 0.34]}><boxGeometry args={[2.8, 1.8, 0.2]} /></mesh>
		{[-4, 4].map((x) => <mesh key={x} material={matLumi("#9adcff", 1.3)} position={[x, 4.4, 0.34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.8, 0.8, 0.12, 20]} /></mesh>)}
	</group>;
};
const BEBES = Array.from({length: 6}, (_, i) => ({...figurantVille(60 + i * 2, "eau"), taille: 0.42, flotte: 1.4} as Tenue4));
const MAITRESSE: Tenue4 = {...figurantVille(77, "eau", {genre: "fille"}), taille: 1.0, flotte: 0.9};

// ---------------------------------------------------------------- la fissure tout en haut du mur
const FISS_N = 70;
/** Fissure blanche et lumineuse dans la paroi (vue du côté sable, à x = -0,12) : marche aléatoire en zigzag depuis le centre, `k` 0…1 = longueur révélée. */
const Fissure: React.FC<{p: V3; k: number; t: number; echelle?: number; fin?: number}> = ({p, k, t, echelle = 1, fin = 1}) => {
	const geo = useMemo(() => {
		const r = (() => {let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647;})();
		const pos: number[] = [], ap: number[] = [], idx: number[] = [];
		const branche = (z0: number, y0: number, dir: number, long: number, larg0: number, n: number) => {
			const larg = larg0 * fin;
			let z = z0, y = y0, base = pos.length / 3;
			for (let i = 0; i <= n; i++) {
				const u = i / n, w = larg * (1 - u * 0.85);
				pos.push(-z, y + w, 0, -z, y - w, 0); ap.push(u, u);
				const a = Math.atan2(0.5, 1) * (r() < 0.5 ? 1 : -1) * (0.4 + r());
				z += dir * (long / n) * Math.cos(a); y += (long / n) * Math.sin(a) * 1.2 * (i % 2 ? -1 : 1) + (r() - 0.5) * 0.4;
				if (i < n) idx.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
			}
		};
		branche(0, 0, 1, 34, 1.3, FISS_N); branche(0, 0, -1, 30, 1.3, FISS_N);
		branche(8, 0.4, 1, 10, 0.6, 24); branche(-9, -0.5, -1, 9, 0.6, 24); branche(14, -0.6, 1, 8, 0.5, 20);
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(ap, 1)); g.setIndex(idx);
		return g;
	}, [fin]);
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
		uniforms: {uK: {value: 0}, uT: {value: 0}},
		vertexShader: `attribute float aU; varying float vU; void main() {vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`,
		fragmentShader: `uniform float uK; uniform float uT; varying float vU; void main() {float a = smoothstep(uK, uK - 0.12, vU); vec3 c = mix(vec3(0.55, 0.85, 1.0), vec3(1.0), 0.6 + 0.4 * sin(uT * 9.0 + vU * 20.0)); gl_FragColor = vec4(c * 2.2 * a, a);}`}), []);
	m.uniforms.uK.value = k * 1.1; m.uniforms.uT.value = t;
	return <group position={p} rotation={[0, Math.PI / 2, 0]} scale={echelle}>
		<mesh geometry={geo} material={m} renderOrder={12} />
		<mesh geometry={geo} material={m} renderOrder={12} scale={[1, 1 + 1.4 * fin, 1]} />
	</group>;
};
/** Goutte géante qui se détache de la fissure : sphère d'eau translucide, `age` en secondes depuis son décrochage. */
const GoutteGeante: React.FC<{p: V3; age: number; r?: number}> = ({p, age, r = 2.4}) => {
	if (age < 0) return null;
	const g = 30, y = p[1] - 0.5 * g * age * age, s = r * (1 + 0.1 * sin(age * 9)) * Math.min(1, age * 3);
	return <mesh position={[p[0] - 0.6 * age * age * 4, y, p[2]]} scale={[s * 0.9, s * (1.2 + Math.min(age, 1) * 0.5), s * 0.9]} renderOrder={11}>
		<sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#bfe8ff" roughness={0.05} metalness={0.1} transparent opacity={0.7} emissive="#7ac0e8" emissiveIntensity={0.55} />
	</mesh>;
};

// ---------------------------------------------------------------- les deux enfants à la cachette
type Sur = Partial<AcP>;
const T_PIV0 = T_TRAV0 + 0.5, T_PIV1 = T_TRAV1 + 0.2;        // après la traversée : Nina vient se placer à côté de Léo, face à +x
const MAINS_LEO: Angles4["brasG"] = [90, 4, 8, 0, 0];
const ESP = 4.2;                                              // écart des corps côte à côte (épaules à 1,5 : les bras pendent un peu vers l'autre)
/** Props de Léo et de Nina à la cachette (lignes 0 à 4) ; Nina mène, Léo tend la main gauche jusqu'à sa main droite. */
const ninaProps = (t: number): AcT => {
	const trav = t > T_TRAV0 - 0.1 && t < T_TRAV1 + 0.3, piv = lis(k01(t, T_PIV0, T_PIV1)), x = mx(NX(t), LX(t), piv);
	const bump = lis(k01(t, M(1, "à") - 0.1, M(1, "travers"))) * (1 - lis(k01(t, M(2, "senti") - 0.2, M(2, "sa") + 0.2)));
	return {nom: "Nina", t, ...NINA_V, pos: [x, 0, mx(LZ, LZ - ESP, piv)], lacet: mx(-90, 90, piv), a: {...(trav ? pose("marcher", t, {vitesse: 0.95}) : {}), brasD: mixA(mixA([90, 4, 8, 0, 0], [30, 14, 36, 0, 0], bump) as unknown as number[], [4, 16, 8, 0, 0], piv), brasG: [8, 8, 14], taille: [trav ? -6 : 0, 0, 0]},
		parties: trav ? VIF.marche : VIF.debout, expr: "determine", tenus: ["brasD"]} as AcT;
};
const leoProps = (t: number): AcT => {
	const trav = t > T_TRAV0 - 0.1 && t < T_TRAV1 + 0.3, x = LX(t);
	return {nom: "Leo", t, ...(x > -0.3 ? LEO_EAU : LEO), pos: [x, 0, LZ], lacet: 90, a: {...(trav ? pose("marcher", t, {vitesse: 0.95}) : {}), brasG: MAINS_LEO, brasD: [8, 8, 14]}, parties: trav ? VIF.marche : VIF.debout, expr: "determine"} as AcT;
};
const LeoA: React.FC<{t: number} & Sur> = ({t, ...s}) => <Ac {...tendre(leoProps(t), 1, palmeDe(ninaProps(t), -1))} {...s} />;
const NinaA: React.FC<{t: number} & Sur> = ({t, ...s}) => <Ac {...ninaProps(t)} {...s} tenus={["brasD"]} a={s.a ? {...s.a, brasD: ninaProps(t).a!.brasD} : ninaProps(t).a} />;
/** Membrane (surface lumineuse du mur), `k` : calme 0,3 → creusée 1 ; plus grande pendant la traversée. */
const km = (t: number) => t < M(0, "Et") ? 1 : t < M(0, "rien") + 0.3 ? mx(1, 0.3, lis(k01(t, M(0, "Et"), M(0, "rien")))) : t < T_PASSE1 ? mx(0.3, 1.0, lis(k01(t, T_PASSE0 - 0.1, T_PASSE1))) : t < T_TRAV0 - 0.3 ? 0.8 : t < T_TRAV1 + 0.3 ? 1.0 : mx(1.0, 0.3, lis(k01(t, T_TRAV1 + 0.3, T_TRAV1 + 1.4)));
const MembraneG: React.FC<{t: number; s?: number; y?: number}> = ({t, s = 1, y = 3.85}) => <group position={[0, y, -162.3]} scale={s}><Membrane p={[0, 0, 0]} t={t} k={km(t)} /></group>;
const BullesMur: React.FC<{t: number}> = ({t}) => <Bulles sources={[[0.1, 3.3, -162.0], [-0.1, 3.5, -162.5]]} t={t} n={5} haut={2.6} taille={0.05} />;
const CN = {lum: "nuit" as const, lieu: SANS_MEDUSES as Partial<PropsMurEau>, ecl: {face: FACE_NUIT}};
/** Bulles de Nina (parole), à la cachette, bouche à x - 0,62. */
const bNina = (t: number) => <ParoleNina t={t} bouche={[NX(t) - 0.62, 3.95, LZ - 0.1]} />;
/** Geste de parole de Nina sans lâcher la main : seulement la tête et le buste de `parleNina`. */
const teteNina = (t: number, i: number): Angles4 => {const g = parleNina(t, i, "mur"); return {cou: g.cou, taille: g.taille};};

// ---------------------------------------------------------------- en nage : poses et bras
/** Nage à plat ventre (les pieds traînent) : `pitch` = inclinaison avant du corps tout entier (degrés). */
const nage = (t: number, pitch = 28, ph = 0): Angles4 => ({cou: [-0.6 * pitch, 4 * sin(t * 1.3 + ph), 0], racine: [0, pitch + 4 * sin(t * 2.2 + ph), 3 * sin(t * 1.7 + ph)], jambeD: [-10 + 22 * sin(t * 5 + ph), 12], jambeG: [-10 - 22 * sin(t * 5 + ph), 12], taille: [4, 0, 4 * sin(t * 1.3 + ph)]});
const LAT_D: Angles4["brasD"] = [6, 62, 6, 0, 0], LAT_G: Angles4["brasG"] = [6, 62, 6, 0, 0];
const flot = (T: Tenue4): Tenue4 => ({...T, flotte: Math.max(T.flotte ?? 0, 1.1)});

// ---------------------------------------------------------------- les plans
const FACE_D: Partial<Eclairage4Props> = {face: FACE_EAU};
const CIEL_HAUT: Partial<Eclairage4Props> = {soleil: {c: "#fff0d8", i: 5.4, dir: [-18, 10, 12]}};
const AUBE_V: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 4.6, dir: [-18, 7, 12]}, face: {c: "#fff0e0", i: 5.5, az: 0, el: 8}, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const AUBE: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 5.2, dir: [-18, 7, 12]}, face: FACE_AUBE, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const NEAU: Partial<Eclairage4Props> = {face: {c: "#d8f0ff", i: 5.6, az: 0, el: 8}, hemi: ["#5cc8e8", "#0a3050", 1.25]};
const Lueur: React.FC<{p: V3; i?: number}> = ({p, i = 70}) => <pointLight color="#9aeaff" intensity={i} distance={22} decay={2} position={p} />;
const SW = 4.0;                                          // x de la rue sous l'eau (nage)
const PLANS: Plan[] = [
	// ======================================== ligne 0 : on a touché le mur… rien (reprise exacte du dernier plan de la partie 1)
	{n: "1a", t: 0, vue: {de: [-0.9, 4.4, -146.4], vers: [0, 4.3, -161.4], a: [-0.8, 4.4, -147.0], aVers: [0, 4.3, -161.4], fov: 46, flou: 1}, ...CN, sujet: [0, 3.9, -161.2], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><LumieresMains i={11} /><MembraneG t={t} /><BullesMur t={t} /><LeoA t={t} /><NinaA t={t} /></>},
	{n: "1b", t: M(0, "Et") - 0.06, vue: {de: [-0.8, 4.4, -147.0], vers: [0, 4.2, -161.4], a: [-0.5, 4.2, -153.0], aVers: [0.1, 4.0, -161.3], fov: 42, flou: 1}, ...CN, sujet: [0, 3.9, -161.2], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><LumieresMains i={9} /><MembraneG t={t} /><LeoA t={t} expr={[[0, "determine"], [M(0, "rien"), "surpris"]]} regard={[0.5, 0]} /><NinaA t={t} expr={[[0, "determine"], [M(0, "rien"), "surpris"]]} regard={[-0.5, 0]} /></>},
	// ======================================== ligne 1 : ma main est passée à travers, eau tiède
	{n: "2a", t: L(1) - 0.08, vue: {de: [-0.5, 3.95, -151.6], vers: [0.25, 3.8, -161.4], a: [-0.35, 3.9, -153.6], aVers: [0.3, 3.75, -161.4], fov: 34, flou: 2}, ...CN, sujet: [0.2, 3.8, -161.2], rayon: 4, kf: lineaire,
		jeu: ({t}) => <><LumieresMains i={9} /><MembraneG t={t} /><BullesMur t={t} /><LeoA t={t} expr="surpris" regard={[0.9, 0]} /><NinaA t={t} expr="surpris" regard={[-0.7, 0]} /></>},
	{n: "2b", t: M(1, "Comme") - 0.1, vue: gros([-1.1, 4.55, LZ], 62, 8.2, {fov: 30, flou: 4, pas: 1.2, tourne: -8, dy: -0.3}), ...CN, sujet: [-1.1, 4.6, LZ], rayon: 2.8,
		jeu: ({t}) => <><MembraneG t={t} /><LeoA t={t} qui="narr" expr={[[0, "surpris"], [M(1, "l'eau"), "sourire"]]} regard={[0.9, 0.1]} /><NinaA t={t} /></>},
	// ======================================== ligne 2 : j'ai senti sa main, elle était chaude
	{n: "3a", t: L(2) - 0.06, vue: {de: [0.05, 4.0, -149.6], vers: [0.3, 3.85, -161.2], a: [0.1, 3.95, -152.6], aVers: [0.3, 3.8, -161.2], fov: 36, flou: 2}, ...CN, sujet: [0.3, 3.8, -161.2], rayon: 4, kf: lineaire,
		jeu: ({t}) => <><LumieresMains i={9} /><MembraneG t={t} /><BullesMur t={t} /><LeoA t={t} expr="surpris" regard={[0.9, 0]} /><NinaA t={t} expr="sourire" regard={[-0.7, 0]} /></>},
	{n: "3b", t: M(2, "Elle") - 0.1, vue: gros([-1.1, 4.55, LZ], 58, 8.2, {fov: 28, flou: 4, pas: 1.3, tourne: -8, dy: -0.3}), ...CN, sujet: [-1.1, 4.6, LZ], rayon: 2.8,
		jeu: ({t}) => <><MembraneG t={t} /><LeoA t={t} qui="narr" expr={[[0, "surpris"], [M(2, "chaude"), "joie"]]} regard={[0.9, 0]} /><NinaA t={t} /></>},
	// ======================================== ligne 3 : Nina « Elle est chaude… »
	{n: "4a", t: L(3) - 0.1, vue: gros([NX(L(3)), 4.5, LZ], -66, 8.4, {fov: 28, flou: 3, pas: 1.2, tourne: 4, dy: 0.0}), ...CN, sujet: [NX(L(3)), 4.7, LZ], rayon: 2.8,
		jeu: ({t}) => <>{bNina(t)}<MembraneG t={t} /><LeoA t={t} /><NinaA t={t} qui="nina" a={{brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14], ...teteNina(t, 3)}} expr={[[0, "joie"], [M(3, "est"), "sourire"], [M(3, "chaude"), "surpris"]]} regard={[-0.5, 0.1]} /></>},
	// ======================================== ligne 4 : main dans la main, on a traversé, j'ai respiré de l'eau
	{n: "5a", t: L(4) - 0.05, vue: {de: [-0.9, 4.4, -147.2], vers: [0.2, 3.9, -161], a: [-0.2, 4.5, -148.6], aVers: [1.2, 3.9, -161], fov: 48, flou: 1}, ...CN, sujet: [0.8, 3.9, -161], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><LumieresMains i={9} /><MembraneG t={t} s={1.8} y={3.2} /><BullesMur t={t} /><LeoA t={t} expr={[[0, "determine"], [T_TRAV0, "surpris"]]} /><NinaA t={t} expr="joie" regard={[-0.8, 0]} />
			<Bulles sources={[[0.3, 2.4, LZ + 0.4], [0.2, 3.6, LZ + 0.2], [0.5, 4.8, LZ + 0.6]]} t={t} n={6} haut={2.4} taille={0.06} /></>},
	{n: "5b", t: M(4, "Et") - 0.12, vue: gros([2.5, 4.55, LZ], 74, 8.4, {fov: 30, flou: 3, pas: 1.0, tourne: -6, dy: -0.2}), ...CN, sujet: [2.5, 4.7, LZ], rayon: 2.8,
		jeu: ({t}) => <><LeoA t={t} joues expr={[[0, "gene"], [M(4, "respiré") - 0.1, "gene"]]} regard={[0.9, 0.2]} /><NinaA t={t} expr="joie" regard={[-0.9, 0]} /></>},
	{n: "5c", t: M(4, "respiré") + 0.08, vue: gros([2.5, 4.55, LZ], 70, 8.4, {fov: 26, flou: 3, pas: 1.6, tourne: -6, dy: -0.2}), ...CN, sujet: [2.5, 4.7, LZ], rayon: 2.8,
		jeu: ({t}) => <><BullesLeo t={t} bouche={[3.0, 3.95, LZ - 0.1]} t0={M(4, "respiré") + 0.12} t1={M(4, "de") + 0.2} taux={14} /><BullesLeo t={t} bouche={[3.0, 3.95, LZ - 0.1]} t0={M(4, "Sans")} t1={M(4, "noyer") + 0.2} taux={8} />
			<LeoA t={t} qui="narr" expr={[[0, "surpris"], [M(4, "de") - 0.05, "choque"], [M(4, "Sans"), "joie"]]} regard={[0.9, 0.1]} /><NinaA t={t} expr="joie" regard={[-0.9, 0]} /></>},
	// ======================================== ligne 5 : tant qu'on se tenait la main, j'étais comme elle
	{n: "6a", t: L(5) - 0.05, vue: {de: [5.8, 3.4, -42.0], vers: [6.4, 3.8, -58], a: [6.4, 3.8, -45.0], aVers: [6.4, 3.9, -57], fov: 44, flou: 1}, lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [6.4, 3.8, -58], rayon: 6,
		jeu: ({t}) => {const z = -60 + 1.4 * (t - L(5));
			return <><Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [8.9, 2.4, z], lacet: 0, a: {...nage(t, 28, 1.7), brasD: [4, 19, 4, 0, 0], brasG: [24, 46, 8]}, parties: VIF.haut, expr: "joie", regard: [0, 0.2]}} f={{nom: "Leo", t, ...flot(LEO_EAU), pos: [5.1, 2.4, z], lacet: 0, a: {...nage(t, 28), brasG: [4, 19, 4, 0, 0], brasD: [24, 46, 8]}, parties: VIF.haut, expr: "joie", regard: [0, 0.2]}} />

				<Bulles sources={[[5.2, 3, z + 0.5], [7.6, 3, z]]} t={t} n={6} haut={4} taille={0.07} /><Lueur p={[6.4, 5.2, z + 6]} /></>;}},
	{n: "6b", t: M(5, "j'étais") - 0.1, vue: gros([6.4, 4.2, -54], 20, 11.5, {fov: 34, flou: 3, pas: 1.6, tourne: -10, dy: 0.2}), lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [6.4, 4.4, -54], rayon: 3,
		jeu: ({t}) => <><Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [8.7, 1.2, -54.3], lacet: -15, a: {...nage(t, 18, 1.7), brasD: [4, 19, 4, 0, 0], brasG: [30, 20, 20]}, parties: VIF.haut, expr: "sourire", regard: [-0.4, 0.1]}} f={{nom: "Leo", t, ...flot(LEO_EAU), pos: [4.9, 1.2, -54], lacet: 15, a: {...nage(t, 18), brasG: [4, 19, 4, 0, 0], brasD: [30, 20, 20]}, parties: VIF.haut, qui: "narr", expr: "joie", regard: [0.4, 0.1]}} />
			<Lueur p={[6.4, 5.5, -46]} i={45} /></>},
	// ======================================== ligne 6 : sa ville, les maisons de corail, les méduses, l'école
	{n: "7a", t: L(6) - 0.05, vue: {de: [7.0, 3.2, -30], vers: [6.2, 3.8, -46], a: [6.4, 3.6, -33.5], aVers: [6.0, 3.9, -46], fov: 42, flou: 1}, lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [6.2, 3.8, -42], rayon: 6, kf: lineaire,
		jeu: ({t}) => {const z = -50 + 1.5 * (t - L(6));
			return <><Lueur p={[6.4, 5.4, z + 6]} /><Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [8.9, 1.9, z + 0.2], lacet: 0, a: {...nage(t, 24, 1.7), brasD: [4, 19, 4, 0, 0], brasG: [24, 46, 8]}, parties: VIF.haut, expr: "joie", regard: [0.2, 0.2]}} f={{nom: "Leo", t, ...flot(LEO_EAU), pos: [5.1, 1.9, z], lacet: 0, a: {...nage(t, 24), brasG: [4, 19, 4, 0, 0], brasD: [24, 46, 8]}, parties: VIF.haut, expr: "surpris", regard: [0.5, 0.2]}} />
</>;}},
	{n: "7b", t: M(6, "Les", 0, 1) - 0.1, vue: {de: [4.8, 3.4, -24], vers: [6.0, 5.4, -48], a: [5.2, 3.8, -29], aVers: [6.0, 5.6, -48], fov: 52, flou: 1}, lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [6.0, 4.6, -40], rayon: 9,
		jeu: ({t}) => <>{[0, 1, 2, 3, 4, 5].map((i) => <LampadaireP2 key={i} p={[3.4 + (i % 2) * 5.6, 0, -33 - i * 3.6]} t={t} g={i * 1.3} c={i % 2 ? "#ff7ad8" : "#6af0ff"} on={lis(k01(t, M(6, "s'allument") - 0.1 + 0.2 * i, M(6, "s'allument") + 0.25 + 0.2 * i))} />)}
			<Ac nom="Passant0" t={t} {...eau(figurantVille(5, "eau"))} pos={[6.6, 0, -38 + 0.9 * (t - M(6, "Les", 0, 1))]} lacet={0} a={pose("marcher", t, {vitesse: 0.6})} parties={VIF.marche} expr="sourire" />
			<Ac nom="Passant1" t={t} {...eau(figurantVille(9, "eau", {genre: "fille"}))} pos={[7.8, 0, -44 + 0.8 * (t - M(6, "Les", 0, 1))]} lacet={0} a={pose("marcher", t + 0.4, {vitesse: 0.6})} parties={VIF.marche} expr="surpris" regard={[0, 0.5]} />
			<Lueur p={[6.0, 6.5, -30]} i={30} /></>},
	{n: "7c", t: M(6, "Son") - 0.06, vue: {de: [0.9, 3.6, -52.4], vers: [8.6, 4.0, -52.2], a: [1.3, 3.7, -52.4], aVers: [8.8, 4.2, -52.2], fov: 60, flou: 1}, lum: "nuit", lieu: {...NUIT_EAU, poissons: false}, ecl: NEAU, sujet: [8.0, 3.0, -52], rayon: 6,
		jeu: ({t}) => <><EcoleFront p={[12.2, 0, -52]} />
			<Ac nom="Maitresse" t={t} {...MAITRESSE} pos={[10.2, 0, -52]} lacet={-90} a={{brasD: [100, 30, 40], brasG: [20, 10]}} expr="determine" humeur="tendu" />
			{BEBES.map((b, i) => <Ac key={i} nom={"Bebe" + i} t={t} {...b} pos={[7.0 + (i % 2) * 0.8, 1.3 + 0.4 * sin(t * 2 + i) + (i === 3 ? 0.8 : 0), -54.2 + i * 0.85]} lacet={i === 4 ? 100 : 90} a={{...nage(t, i === 3 ? -150 : 14, i), brasD: [60 + 50 * sin(t * 6 + i), 30, 10], brasG: [60 - 50 * sin(t * 6 + i), 30, 10]}} parties={VIF.haut} expr={i === 3 ? "choque" : "joie"} vif={1.6} />)}
			<Bulles sources={[[7.2, 1.5, -54], [7.0, 1.5, -52], [7.4, 1.5, -50]]} t={t} n={6} haut={4} taille={0.08} /><Lueur p={[3.0, 5.5, -52]} /></>},
	// ======================================== ligne 7 : les pompiers et le homard qui dort (caserne de nuit)
	{n: "8a", t: L(7) - 0.05, vue: {de: [2.2, 4.4, -37.0], vers: [8.4, 3.6, -20], a: [3.6, 4.6, -33.5], aVers: [8.6, 3.6, -19.6], fov: 54, flou: 1}, lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [9.6, 4.0, -19], rayon: 7,
		jeu: ({t}) => <>
			<Homard p={[HOM[0], HOM[1] + 0.05 * sin(t * 2.6), HOM[2]]} lacet={70} t={t} taille={1.7} blase={1} />
			{POMP.map(([P, l], i) => <Ac key={i} nom={"Pomp" + i} t={t} {...eau(pompier(i + 1))} pos={P} lacet={l - 20} a={{brasD: [82, -6, 12], brasG: [74, -24, 52], racine: [0, -4, 0]}} expr={i === 2 ? "surpris" : "determine"} />)}
			{POMP.map(([P, l], i) => <JetEau key={i} de={bec(P, l)} vers={[HOM[0] + 0.6, 1.4 + i * 0.4, HOM[2] + 0.8 - i * 0.6]} t={t + i * 0.37} />)}
			{POMP.map(([P], i) => <Tuyau key={`t${i}`} pts={[[P[0] + 0.3, 1.6, P[2] - 0.2], [P[0] + 0.6, 0.12, P[2] - 0.6], [P[0] + 1.6 + i * 0.3, 0.12, P[2] + 1.4], [12.2, 0.12, -12.6 + i * 0.4]]} />)}</>},
	{n: "8b", t: M(7, "Il") - 0.1, vue: {de: [2.4, 3.2, -32], vers: [4.2, 2.6, -23.2], a: [3.2, 3.0, -30.5], aVers: [4.2, 2.8, -23.2], fov: 38, flou: 2}, lum: "nuit", lieu: NUIT_EAU, ecl: NEAU, sujet: [3.4, 2.2, -23.2], rayon: 3.5,
		jeu: ({t}) => <>
			<Homard p={[HOM[0], HOM[1] + 0.05 * sin(t * 2.6), HOM[2]]} lacet={70} t={t} taille={1.7} blase={1} />
			{POMP.map(([P, l], i) => <JetEau key={i} de={bec(P, l)} vers={[HOM[0] + 0.6, 1.4 + i * 0.4, HOM[2] + 0.8 - i * 0.6]} t={t + i * 0.37} />)}
			{[0, 1, 2].map((i) => <MotBulles key={i} texte="Z" p={[HOM[0] + 1.4 + i * 0.5, 3.9 + i * 0.9, HOM[2] + 1.0]} de={[HOM[0] + 1.6, 2.6, HOM[2] + 1.8]} t={t} k={k01(t, M(7, "dormait") - 0.15 + 0.3 * i, M(7, "dormait") + 0.35 + 0.3 * i)} h={1.5 + 0.35 * i} lacet={180} monte={(t - M(7, "dormait")) * 0.35} />)}</>},
	// ======================================== ligne 8 : on passe de mon côté, elle sent le vent
	{n: "9a", t: M(8, "Puis") - 0.06, vue: {de: [-8.8, 4.6, -148.0], vers: [-0.2, 3.9, -161], a: [-7.4, 4.5, -150.0], aVers: [-0.8, 3.9, -161], fov: 44, flou: 1}, ...CN, sujet: [-0.4, 3.9, -161], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><MembraneG t={t} s={1.8} y={3.2} /><Bulles sources={[[0.1, 2.6, LZ], [-0.1, 3.8, LZ - 0.4]]} t={t} n={6} haut={2.4} taille={0.05} />
			<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...(NXR(t) < 0.2 ? ninaAir() : NINA_V), pos: [NXR(t), 0, LZ + 1.9], lacet: -90, a: {...pose("marcher", t, {vitesse: 0.9}), brasD: [4, 19, 4, 0, 0], brasG: [8, 8, 14]}, parties: VIF.marche, expr: "surpris", regard: [-0.8, 0.1]}} f={{nom: "Leo", t, ...(LXR(t) > 0.2 ? LEO_EAU : LEO_AIR), pos: [LXR(t), 0, LZ - 1.9], lacet: -90, a: {...pose("marcher", t, {vitesse: 0.9}), brasG: [4, 19, 4, 0, 0], brasD: [8, 8, 14]}, parties: VIF.marche, expr: "joie", regard: [-0.6, 0.1]}} />
</>},
	{n: "9b", t: M(8, "Et") - 0.12, vue: gros([-0.55, 4.5, LZ + 1.9], -72, 8.2, {fov: 28, flou: 3, pas: 1.3, tourne: 6, dy: 0.0}), ...CN, sujet: [-0.55, 4.6, LZ + 1.9], rayon: 2.8,
		jeu: ({t}) => <><MembraneG t={t} s={1.8} y={3.2} /><Gouttes p={[NXR(t), 4.6, LZ + 1.9]} t={t} n={12} r={1.3} />
			<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...ninaAir(), pos: [NXR(t), 0, LZ + 1.9], lacet: -90, a: {brasD: [4, 19, 4, 0, 0], brasG: [8, 8, 14], cou: [-3, 6 * sin(t * 2), 0]}, expr: [[0, "surpris"], [M(8, "vent"), "choque"]], regard: [-0.8, 0.1]}} f={{nom: "Leo", t, ...LEO_EAU, pos: [LXR(t), 0, LZ - 1.9], lacet: -90, a: {brasG: [4, 19, 4, 0, 0], brasD: [8, 8, 14]}, expr: "joie", regard: [-0.6, 0.1]}} />
</>},
	// ======================================== ligne 9 : « C'est ça, le vent ? Ça chatouille ! »
	{n: "10a", t: L(9) - 0.1, vue: gros([-2.6, 4.5, LZ + 1.9], -70, 8.2, {fov: 30, flou: 3, pas: 1.2, tourne: 6, dy: 0.0}), ...CN, ecl: FACE_DESERT, sujet: [-2.6, 4.6, LZ + 1.9], rayon: 2.8,
		jeu: ({t}) => <><Gouttes p={[NXR(t), 4.6, LZ + 1.9]} t={t} n={14} k={0.7} />
			<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...ninaAir(0.8), pos: [NXR(t), 0, LZ + 1.9], lacet: -90, a: {brasD: [4, 19, 4, 0, 0], brasG: [mx(8, 14, imp(t, L(9))), 16, 20], cou: [-4, 6 * sin(t * 6), 3 * sin(t * 9)], taille: [-3 * Math.abs(sin(t * 8)), 0, 0]}, qui: "nina", expr: [[0, "choque"], [M(9, "vent"), "rire"]], regard: [-0.8, 0.2]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [LXR(t), 0, LZ - 1.9], lacet: -90, a: {brasG: [4, 19, 4, 0, 0], brasD: [8, 8, 14]}, expr: "rire", regard: [-0.6, 0.1]}} />
</>},
	// ======================================== ligne 10 : le désert sous la lune, un grain de sable, c'était nul
	{n: "11a", t: L(10) - 0.08, vue: {de: [-135.8, 2.8, -3], vers: [-136, 4.4, -16], a: [-135.6, 3.2, -5.5], aVers: [-136, 4.6, -15], fov: 44, flou: 1}, ...CN, ecl: FACE_DESERT, lieu: DESERT, sujet: [-136, 4.4, -14.5], rayon: 3.2, kf: lineaire,
		jeu: ({t}) => {const z = -16 + 1.15 * (t - L(10));
			return <><Couple cl={1} cf={-1} l={{nom: "Nina", t, ...ninaAir(0.2), pos: [-137.9, 0, z], lacet: 0, a: {...pose("marcher", t + 0.5, {vitesse: 0.8}), brasG: [4, 19, 4, 0, 0]}, parties: VIF.marche, expr: "joie", regard: [-0.4, 0.2]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [-134.1, 0, z], lacet: 0, a: {...pose("marcher", t, {vitesse: 0.8}), brasD: [4, 19, 4, 0, 0]}, parties: VIF.marche, expr: "sourire", regard: [0.4, 0]}} />
</>;}},
	{n: "11b", t: M(10, "Elle", 0, 1) - 0.1, vue: gros([-136, 4.5, -9], 52, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: -6, dy: 0.1}), ...CN, ecl: FACE_DESERT, lieu: DESERT, sujet: [-136, 4.6, -9], rayon: 2.8,
		jeu: ({t}) => <Ac nom="Nina" t={t} {...ninaAir(0.15)} pos={[-136, 0, -9]} lacet={52} a={{...parleNina(t, 10, "bouche"), brasD: mixA(REST_B, [72, 34, 118, 0, 0], imp(t, M(10, "goûté") - 0.25))}} expr={[[0, "surpris"], [M(10, "goûté") + 0.15, "gene"]]} regard={[0, -0.1]} /> },
	{n: "11c", t: M(10, "Elle", 0, 2) - 0.1, vue: {de: [-128.5, 3.6, -7.0], vers: [-136, 4.4, -12.5], a: [-129.5, 3.9, -8.0], aVers: [-136, 4.5, -12.5], fov: 34, flou: 2}, ...CN, ecl: FACE_DESERT, lieu: DESERT, sujet: [-136, 4.4, -12.5], rayon: 4,
		jeu: ({t}) => <><Couple cl={-1} cf={1} l={{nom: "Nina", t, ...ninaAir(0.15), pos: [-134.2, 0, -12.5], lacet: 20, a: {brasD: [4, 19, 4, 0, 0], brasG: mixA(REST_B, [20, 50, 20], imp(t, M(10, "nul") - 0.1)), taille: [3, 0, 0]}, expr: [[0, "gene"], [M(10, "nul") - 0.12, "mepris"]], regard: [0.2, 0]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [-138, 0, -12.5], lacet: 20, a: {brasG: [4, 19, 4, 0, 0], brasD: [30, 8, 40], taille: [-6 * Math.abs(sin(t * 7)), 0, 3 * sin(t * 7)]}, expr: "rire", regard: [0.8, 0]}} />
</>},
	// ======================================== ligne 11 : toute la nuit, la main dans la main (plan tenu, très lent)
	{n: "12a", t: L(11) - 0.1, vue: {de: [-33.6, 15.4, 68.4], vers: [-8, 13.0, 59.5], a: [-32.8, 15.3, 68.0], aVers: [-8, 13.4, 59.5], fov: 66, flou: 1}, ...CN, ecl: FACE_DESERT, lieu: DESERT, sujet: [-22, 12.8, 64], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><Couple cl={1} cf={-1} l={{nom: "Nina", t, ...ninaAir(0.05), pos: [-21.55, 11.8, 65.8], lacet: 70, a: {...pose("assis", t), brasG: [6, 17, 6, 0, 0], taille: [0, 0, -5]}, parties: VIF.assis, expr: "joie", regard: [0.6, 0.3]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [-22.85, 11.8, 62.2], lacet: 70, a: {...pose("assis", t), brasD: [6, 17, 6, 0, 0], taille: [0, 0, 5]}, parties: VIF.assis, expr: "sourire", regard: [0.6, 0.3]}} />
</>},
	// ======================================== ligne 12 : à l'aube, un grondement, toute la ville l'a entendu
	{n: "13a", t: L(12) - 0.05, vue: {de: [-7.5, 19.5, 77.0], vers: [-22.0, 13.6, 64.5], a: [-8.5, 19.6, 75.6], aVers: [-22.0, 13.7, 64.5], fov: 42, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-22, 12.8, 64], rayon: 5,
		jeu: ({t}) => <><SableQuiCoule p={[-19.5, 11.2, 60.5]} t={t} k={k01(t, M(12, "bruit") - 0.2, M(12, "bruit") + 0.5)} />
			<Couple cl={1} cf={-1} l={{nom: "Nina", t, ...ninaAir(0.05), pos: [-22.2, 11.8, 65.9], lacet: 90, a: {...pose("assis", t), brasG: [6, 17, 6, 0, 0], ...sursaut(t, M(12, "bruit") - 0.05, 0.9, false)}, parties: VIF.assis, expr: [[0, "joie"], [M(12, "bruit") - 0.05, "peur"]], regard: [0.6, 0.1]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [-22.2, 11.8, 62.1], lacet: 90, a: {...pose("assis", t), brasD: [6, 17, 6, 0, 0], ...sursaut(t, M(12, "bruit") - 0.1, 0.8, false)}, parties: VIF.assis, expr: [[0, "sourire"], [M(12, "bruit") - 0.05, "peur"]], regard: [0.6, 0.1]}} />
</>},
	{n: "13b", t: M(12, "Toute") - 0.12, vue: {de: [-55.0, 4.8, -13.5], vers: [-46.5, 4.4, 0], a: [-54.0, 5.0, -11.0], aVers: [-46.0, 4.4, 1], fov: 50, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-48, 4.4, -2], rayon: 8,
		jeu: ({t}) => <><Dalle t={t} /><TraceLimite />
			<Foule t={t} sans={[6, 7]} lacet={(i, x, z) => 90 + 14 * sin(i * 2.1) + 6 * sin(t * 1.3 + i)} />
			<Ac nom="Passant" t={t} {...FIG_SABLE[11]} pos={[-52.5 + 2.4 * k01(t, M(12, "Toute"), M(12, "entendu")), 0, -2]} lacet={90} a={pose("marcher", t, {vitesse: 1.2})} parties={VIF.marche} expr="peur" regard={[0.6, 0]} /></>},
	// ======================================== ligne 13 : le mur avait avancé, d'un mètre, pour la première fois en 500 ans
	{n: "14a", t: L(13) - 0.05, vue: {de: [-54.0, 12.0, 1.0], vers: [-41.0, 6.0, 5.0], a: [-52.5, 9.5, 2.5], aVers: [-40.8, 6.0, 5.5], fov: 56, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-44, 4, 4], rayon: 14,
		jeu: ({t}) => <><Dalle t={t} /><TraceLimite /><AvaleDuMarche t={t} />
			<Foule t={t} lacet={(i) => 90 + 10 * sin(i * 2.1)} />
			<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [NPX, 0, PLACE_Z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.8, 0.1]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [LPX, 0, PLACE_Z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "peur", regard: [0.8, 0.1]}} /></>},
	{n: "14b", t: M(13, "D'un") - 0.1, vue: {de: [-44.5, 1.2, -13], vers: [-40.4, 0.4, -7], a: [-43.9, 1.3, -9.5], aVers: [-40.2, 0.5, -1], fov: 38, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-40.5, 0.4, -6], rayon: 5, kf: lineaire,
		jeu: ({t}) => <><Dalle t={t} /><TraceLimite /><AvaleDuMarche t={t} /></>},
	{n: "14c", t: M(13, "Pour") - 0.05, vue: {de: [-48.0, 3.0, -9.0], vers: [-39.0, 3.6, 0.0], a: [-46.5, 3.4, -7.0], aVers: [-39.0, 3.8, 0.0], fov: 44, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-39.5, 3.4, 0], rayon: 8,
		jeu: ({t}) => <><Dalle t={t} /><TraceLimite /><AvaleDuMarche t={t} /></>},
	// ======================================== ligne 14 : le maire pointe son doigt sur moi, toute la ville se tourne
	{n: "15a", t: L(14) - 0.06, vue: gros([-47.5, 4.9, 5.5], 125, 6.3, {fov: 34, flou: 3, pas: 0.9, tourne: -6, dy: 0.1}), lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-47.5, 5.0, 5.5], rayon: 3,
		jeu: ({t}) => <><Dalle t={t} /><Ac nom="Maire" t={t} {...(MAIRE as Tenue4)} pos={MAIRE_P} lacet={67} a={{brasD: [88 + 3 * sin(t * 5), 4, 0, 0, 4], brasG: [10, 10], taille: [4, 0, 0], cou: [0, 0, 0]}} qui="narr" expr="colere" regard={[0.4, 0]} humeur="tendu" /></>},
	{n: "15b", t: M(14, "Toute") - 0.1, vue: {de: [-42.9, 5.4, 15.5], vers: [-43.6, 4.5, 0.0], a: [-42.8, 5.0, 14.0], aVers: [-43.5, 4.5, 0.0], fov: 52, flou: 1}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-43.5, 4.5, 6], rayon: 8,
		jeu: ({t}) => {const s = lis(k01(t, M(14, "tournée") - 0.35, M(14, "tournée") + 0.05));
			return <><Dalle t={t} /><TraceLimite />
				<Foule t={t} lacet={(i, x, z) => mx(90, versLeo(x, z), s)} sans={[1]} geste={(i) => ({cou: [0, 10 * s * (i % 2 ? 1 : -1), 0]})} />
				<Ac nom="Maire" t={t} {...(MAIRE as Tenue4)} pos={MAIRE_P} lacet={mx(90, 67, s)} a={{brasD: [88, 4, 0, 0, 4], brasG: [10, 10]}} expr="colere" />
				<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [NPX, 0, PLACE_Z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.8, 0.1]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [LPX, 0, PLACE_Z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14], ...hausse(t, M(14, "Toute"))}, qui: "narr", expr: "peur", regard: [0.8, 0.1]}} /></>;}},
	// ======================================== ligne 15 : papi m'a regardé, il avait l'air triste, comme s'il savait
	{n: "16a", t: L(15) - 0.06, vue: gros([-44.2, 4.7, 13.0], 172, 8.4, {fov: 30, flou: 4, pas: 1.2, tourne: -6, dy: -0.1}), lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-44.2, 4.8, 13.0], rayon: 2.8,
		jeu: ({t}) => {const s = lis(k01(t, M(15, "Il", 0, 1), M(15, "triste")));
			return <Ac nom="Papi" t={t} {...PAPI_CORDON} pos={[-44.2, 0, 13.0]} lacet={mx(148, 158, s)} a={{brasD: [8, 8, 14], brasG: mixA(REST_B, [20, -24, 84, 14, 10], lis(k01(t, M(15, "Il", 0, 1), M(15, "avait"))))}} qui="narr" expr={[[0, "triste"], [M(15, "triste"), "malheureux"]]} regard={[mx(0.4, 0.05, s), mx(0, 0.5, s)]} humeur="triste" />;}},
	{n: "16b", t: M(15, "Comme") - 0.1, vue: gros([-44.2, 3.6, 13.0], 176, 6.6, {fov: 28, flou: 3, pas: 0.9, tourne: 4, dy: 0.5, vy: 0.4}), lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-44.2, 4.2, 13.0], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_CORDON} pos={[-44.2, 0, 13.0]} lacet={162} a={{brasD: [8, 8, 14], brasG: [20, -24, 84, 14, 10]}} qui="narr" expr="malheureux" regard={[0.1, mx(0.3, 0.95, lis(k01(t, M(15, "savait") - 0.4, M(15, "savait") + 0.3)))]} humeur="triste" /> },
	// ======================================== ligne 16 : de l'autre côté, la mère de Nina est arrivée, elle a vu nos mains
	{n: "17a", t: L(16) - 0.06, vue: {de: [-41.2, 4.6, -1.0], vers: [-40.6, 4.0, 7.0], a: [-41.0, 4.5, 0.6], aVers: [-40.4, 4.0, 7.2], fov: 42, flou: 2}, lum: "sable", ecl: AUBE, lieu: {panneau: false}, sujet: [-40.6, 3.8, 7.0], rayon: 5,
		jeu: ({t}) => {const k = lis(k01(t, L(16), M(16, "arrivée") + 0.3));
			return <><Dalle t={t} />
				<Couple cl={-1} cf={1} l={{nom: "Nina", t, ...NINA_V, pos: [NPX, 0, PLACE_Z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.8, 0.1]}} f={{nom: "Leo", t, ...LEO_AIR, pos: [LPX, 0, PLACE_Z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "peur", regard: [0.8, 0.1]}} />
				<Ac nom="Mere" t={t} {...MERE_V} pos={[mx(-30, -38.6, k), 0, 11.2]} lacet={-90} a={{...pose("marcher", t, {vitesse: 0.9}), brasD: [8, 8, 14], brasG: [8, 8, 14]}} parties={VIF.marche} expr="peur" regard={[-0.7, 0]} /></>;}},
	{n: "17b", t: M(16, "Elle") - 0.1, vue: gros([-38.6, 4.6, 11.2], -76, 8.2, {fov: 30, flou: 3, pas: 1.2, tourne: 6, dy: 0.0}), lum: "sable", ecl: AUBE_V, lieu: {panneau: false}, sujet: [-38.6, 4.7, 11.2], rayon: 2.8,
		jeu: ({t}) => <><Dalle t={t} leger /><Ac nom="Mere" t={t} {...MERE_V} pos={[-38.6, 0, 11.2]} lacet={-90} a={{...MAINS, brasD: mixA([8, 8, 14, 0, 0], [60, 14, 90, 0, 0], imp(t, M(16, "mains") - 0.1)), brasG: [14, 8, 30]}} expr={[[0, "peur"], [M(16, "mains"), "horreur"]]} regard={[-0.5, -0.2]} vif={0.6} /></>},
	// ======================================== lignes 17-18 : « Pas encore… Pas comme en 1526 » / « Maman… qu'est-ce qui s'est passé en 1526 ? »
	{n: "18a", t: L(17) - 0.06, vue: gros([-38.6, 4.6, 11.2], -50, 6.6, {fov: 28, flou: 3, pas: 1.2, tourne: 8, dy: 0.0}), lum: "sable", ecl: AUBE_V, lieu: {panneau: false}, sujet: [-38.6, 4.7, 11.2], rayon: 2.6,
		jeu: ({t}) => <><Dalle t={t} leger /><ParoleBulles t={t} bouche={[-39.22, 3.95, 11.1]} lignes={[17]} /><Ac nom="Mere" t={t} {...MERE_V} pos={[-38.6, 0, 11.2]} lacet={-90} a={{...MAINS, brasD: [60, 14, 90, 0, 0], brasG: [14, 8, 30], cou: [-2, 4 * sin(t * 2.4), 3 * sin(t * 15)]}} qui="mere" expr={[[0, "horreur"], [M(17, "Pas", 0, 1), "peur"]]} regard={[-0.5, 0.1]} vif={0.8} humeur="tendu" /></>},
	{n: "19a", t: L(18) - 0.06, vue: gros([NPX, 4.5, PLACE_Z], -78, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: 4, dy: 0.0}), lum: "sable", ecl: AUBE_V, lieu: {panneau: false}, sujet: [NPX, 4.7, PLACE_Z], rayon: 2.8,
		jeu: ({t}) => <><Dalle t={t} leger /><ParoleBulles t={t} bouche={[NPX - 0.62, 3.95, PLACE_Z - 0.1]} lignes={[18]} />
			<Ac nom="Nina" t={t} {...NINA_V} cheveux="#14b4dc" cheveux2="#a8e8ff" extraTete={hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#14aed6", c2: "#a8e8ff", flotte: 1.3}))} pos={[NPX, 0, PLACE_Z]} lacet={-90} a={{brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14], cou: [parleNina(t, 18).cou![0], parleNina(t, 18).cou![1], parleNina(t, 18).cou![2]], taille: parleNina(t, 18).taille}} qui="nina" expr={[[0, "triste"], [M(18, "Qu'est-ce"), "peur"]]} regard={[-0.6, 0.1]} /></>},
	// ======================================== ligne 19 : sa mère n'a pas répondu, elle a regardé tout en haut du mur
	{n: "20a", t: L(19) - 0.05, vue: gros([-38.6, 4.6, 11.2], -52, 6.8, {fov: 30, flou: 3, pas: 1.0, tourne: 6, dy: -1.4, vy: 0.5}), lum: "sable", ecl: AUBE_V, lieu: {panneau: false}, sujet: [-38.6, 4.7, 11.2], rayon: 2.6,
		jeu: ({t}) => {const s = lis(k01(t, M(19, "Elle") - 0.2, M(19, "regardé") + 0.5));
			return <><Dalle t={t} leger /><Ac nom="Mere" t={t} {...MERE_V} pos={[-38.6, 0, 11.2]} lacet={-90} a={{...MAINS, brasD: [60, 14, 90, 0, 0], brasG: [14, 8, 30], cou: [mx(0, -22, s), 0, 0]}} expr="peur" regard={[mx(-0.5, -0.2, s), mx(0, 0.95, s)]} vif={0.7} humeur="triste" /></>;}},
	// ======================================== lignes 20-21 : tout en haut, une fissure apparaît, et elle grandit
	{n: "21a", t: L(20) - 0.05, vue: {de: [-125, 215, 14], vers: [-40, 198, 3], a: [-130, 222, 16], aVers: [-40, 200, 3], fov: 70, flou: 0}, lum: "sable", ecl: CIEL_HAUT, lieu: {panneau: false}, sujet: null, kf: lineaire,
		jeu: ({t}) => <><Dalle t={t} /><Fissure echelle={1.9} fin={0.4} p={[SX - 0.3, 200, 3]} k={0.04 + 0.3 * lis(k01(t, L(20) + 0.3, M(20, "apparue") + 0.5))} t={t} /></>},
	{n: "22a", t: L(21) - 0.05, vue: {de: [-100, 236, 18], vers: [-40, 186, 3], a: [-108, 262, 22], aVers: [-40, 180, 3], fov: 64, flou: 0}, lum: "sable", ecl: CIEL_HAUT, lieu: {panneau: false}, sujet: null, kf: lineaire,
		jeu: ({t}) => <><Dalle t={t} /><Fissure echelle={1.9} p={[SX - 0.3, 200, 3]} k={0.56 + 0.44 * lis(k01(t, L(21) - 0.1, T_FIGE))} t={t} />
			{[[-10, 0], [8, 0.5], [-24, 0.9], [20, 1.2]].map(([dz, dt], i) => <GoutteGeante key={i} p={[SX - 0.8, 198 + (i % 2) * 4, 3 + dz]} age={t - (L(21) + 0.05 + dt)} r={3.4 + (i % 3) * 0.6} />)}</>},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MUR.O[0], q[1] + MUR.O[1], q[2] + MUR.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent) + secousses du grondement (13a) et de la fissure (22a)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	if (p.n === "13a") vue.secousse = 0.16 * lis(k01(t, M(12, "bruit") - 0.25, M(12, "bruit") + 0.25)) * (1 - 0.35 * lis(k01(t, M(12, "grondement"), M(12, "grondement") + 1.2)));
	if (p.n === "13b") vue.secousse = 0.06 * (1 - lis(k01(t, M(12, "Toute"), M(12, "entendu"))));
	if (p.n === "22a") vue.secousse = 0.05 * lis(k01(t, L(NL), L(NL) + 0.5));
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_MUR[p.lum ?? "sable"];
	const ecl = {...base, ...(p.lum === "eau" ? {face: FACE_EAU} : {}), ...(p.ecl ?? {}), etal: {...(base.etal ?? {}), ...(p.ecl?.etal ?? {})}};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MUR.O}>
			<LieuMurEau t={t} {...(p.lieu ?? {})} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["mille", "cinq", "cent", "vingt-six"], "1526"]];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/toucher|chaude|\beau\b|l'eau|vent|mètre|1526|fissure|\bmur\b/i, "#ffd93b"], [/nina/i, "#ff9ad0"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Noir sec après la fissure. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
export const MurEauP2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={2} titre="Qu'est-ce qui s'est passé en 1526 ?" />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_MUREAU_P2 = PLANS.length * 3;
export const PLANS_MUREAU_P2 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMurEauP2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean}> = ({pos, liste, pas, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
