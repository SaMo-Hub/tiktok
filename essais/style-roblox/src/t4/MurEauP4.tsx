// « Le mur d'eau » partie 4 « La date » (v14-mur-eau-p4, chaîne ville-absurde, 21/12/2026) : ouverture de la saison 2, suite directe de MurEauP3.tsx
// (même décor LieuMurEau, même troupe TroupeVille, helpers COPIÉS de la partie 3 pour ne rien changer à son rendu). Une seule horloge : la voix
// (episodes/v14-mur-eau-p4/lignes.json / mots.json / bouche.json). Sans musique : voix + bruitages. Plan de fabrication : episodes/v14-mur-eau-p4/plan-fabrication.md.
// ÉTAPE A : éléments nouveaux et fiche de contrôle `FicheMurEauP4` (images fixes) ; l'animation des plans vient à l'étape B.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {Bulles, BullesVoix, ECL_MUR, LieuMurEau, Meduse, MUR, PropsMurEau, Raie, texCoeur} from "./LieuMurEau";
import {LEO, MAIRE, MERE_NINA, NINA, PAPI, figurantVille, pompier} from "./TroupeVille";
import {BOULANGER} from "./TroupeLutins";
import {MODELES_TENUE} from "./Tenues4";
import {Barbe, Cheche, ChapeauMelon, CollierCoquillages, Coquillages, Homard, MechesLongues, MoustacheGuidon, TEMPS_VILLE, Cartable} from "./AccessoiresVille";
import {matLumi, matUni} from "./Mat4";
import {toile} from "./Tex4";
import {pose, poser} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {Megaphone, PanneauTexte, ValveNacree} from "../../../../bibliotheque/three/objets/ObjetsVille";
import {Baguette, BaguetteMolle} from "../../../../bibliotheque/three/objets/ObjetsFete";
import {CartonDemenagement, RouleauScotch} from "../../../../bibliotheque/three/objets/ObjetsDemenagement";
import {ASSISE_PUPITRE, Pupitre} from "../../../../bibliotheque/three/objets/Ecole";
import {SalleClasse} from "../../../../bibliotheque/three/decors/SalleClasse";
import {Eclaboussure, GoutteChute} from "../../../../bibliotheque/three/effets/Eclaboussure";
import mots from "../../episodes/v14-mur-eau-p4/mots.json";
import bouches from "../../episodes/v14-mur-eau-p4/bouche.json";
import lignesVoix from "../../episodes/v14-mur-eau-p4/lignes.json";

const SLUG = "v14-mur-eau-p4";
const F4 = React.Fragment;
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NINA_LIGNES = [18, 22];
/** À partir de la ligne 10 (le rocher, le ton devient grave) la bouche qui parle reste « entrouverte » (énergie < 0,4) : jamais les formes « a » et « o », dont la langue se lit comme un sourire. */
const T_GRAVE = 43.6;
/** Silence ajouté entre les lignes 2 et 3 (episodes/v14-mur-eau-p4/decaler_voix.py) : les temps ABSOLUS écrits avant le décalage sont à lui ajouter. */
const DT = 0.95;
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
/** Humeur de la couche vivante (par moments de l'histoire). */
/** Humeur de la couche vivante (par moments de l'histoire) : étape A, constante ; l'étape B la règle par ligne. */
const humeurDe = (_t: number): Humeur => "attentif";
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent une main (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
/** Props de PersoVif4 d'un acteur (mêmes calculs que `Ac`), pour le rendu et pour l'IK des mains. */
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? Math.min(en(qui, p.t), p.t >= T_GRAVE ? 0.39 : 1) : 0} as Perso4Props & Vif;
};
/** Contrôle chiffré (props `controle`) : chaque acteur écrit sa racine et ses deux paumes (console.warn « CTRL … »), lues par outils/controle_mureau_p3.py. */
let CUR = "";
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	if ((getInputProps() as {controle?: boolean}).controle) {
		const q = (v: THREE.Vector3) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
		const pos = Array.isArray(p.pos) ? p.pos : [p.pos.x, p.pos.y, p.pos.z];
		console.warn("CTRL " + JSON.stringify({plan: CUR, t: +p.t.toFixed(3), nom: p.nom, pos, taille: p.taille ?? 1, G: q(palmeDe(p, 1)), D: q(palmeDe(p, -1))}));
	}
	return <PersoVif4 {...argsAc(p, hc)} />;
};
// ---------------------------------------------------------------- mains qui se rejoignent (IK à 2 segments, par image)
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton sur 3 angles, mêmes
 *  matrices que le rendu. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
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
/** IK répétée jusqu'à ce que la paume soit à moins de 0,02 de la cible (repereMain4 via palmeDe). */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	let q = tendre1(f, cote, T);
	for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
	return q;
};
/** Deux acteurs qui se tiennent la main : `l` (meneur) a son bras `cl` fixe, `f` tend son bras `cf` jusqu'à la paume de `l`. */
const Couple: React.FC<{l: AcT; cl: 1 | -1; f: AcT; cf: 1 | -1}> = ({l, cl: c1, f, cf}) => {
	const lt: AcT = {...l, tenus: [...(l.tenus ?? []), c1 < 0 ? "brasD" : "brasG"]};
	const T = palmeDe(lt, c1), ft = tendre(f, cf, T);
	const dbg = !!(getInputProps() as {mainsDebug?: boolean}).mainsDebug;
	return <><Ac {...lt} /><Ac {...ft} />
		{dbg && <>{[[T, "#ff0000", 0.22], [palmeDe(ft, cf), "#00ff00", 0.12]].map(([q, c, r], i) => <mesh key={i} position={q as THREE.Vector3} renderOrder={50}><sphereGeometry args={[r as number, 10, 8]} /><meshBasicMaterial color={c as string} depthTest={false} toneMapped={false} /></mesh>)}</>}</>;
};
/** Deux personnages qui se joignent la main SUR la membrane (plan x = `x`) : la paume du meneur est calée sur le plan (repereMain4 via palmeDe, avec la couche vivante), l'autre racine est symétrique,
 *  chaque bras est enfoncé de moitié ; l'IK du second est repassée jusqu'à ce que les deux paumes soient à moins de 0,02. */
const CoupleMur: React.FC<{l: AcT; cl: 1 | -1; f: AcT; cf: 1 | -1; x?: number; dec?: V3}> = ({l, cl: c1, f, cf, x = SX, dec = [0, 0, 0]}) => {
	const cle = c1 < 0 ? "brasD" : "brasG", ab = ((l.a?.[cle] as number[] | undefined) ?? [90, 4, 8]);
	const lt0: AcT = {...l, a: {...l.a, [cle]: [ab[0], ab[1], ab[2] ?? 8, ab[3] ?? 0, ab[4] ?? 0]} as Angles4, tenus: [...(l.tenus ?? []), cle], ampl: 0.12, parties: ["cou"] as Partie[]};
	const P0 = lt0.pos as V3, p0 = palmeDe(lt0, c1);
	const lt: AcT = {...lt0, pos: [P0[0] + (x - p0.x), P0[1], P0[2]]};
	const T0 = palmeDe(lt, c1), T = T0.clone().add(new THREE.Vector3(dec[0], dec[1], dec[2])), F0 = f.pos as V3;
	let ft = tendre({...f, ampl: 0.12, parties: ["cou"] as Partie[], pos: [x - 0.94 * ((lt.pos as V3)[0] - x), F0[1], F0[2]]} as AcT, cf, T);
	for (let i = 0; i < 6; i++) {const q = palmeDe(ft, cf); if (q.distanceTo(T) < 0.015) break; const fp = ft.pos as V3; ft = tendre({...ft, pos: [fp[0] + (T.x - q.x), fp[1], fp[2]]} as AcT, cf, T);}
	if ((getInputProps() as {controle?: boolean}).controle) console.warn("DBG " + JSON.stringify({l: l.nom, res: +palmeDe(ft, cf).distanceTo(T).toFixed(3), lpx: +(lt.pos as V3)[0].toFixed(2), fpx: +(ft.pos as V3)[0].toFixed(2), T: [T.x, T.y, T.z].map((v) => +v.toFixed(2)), fa: ft.a?.[cf < 0 ? "brasD" : "brasG"], la: lt.a?.[cle]}));
	return <><Ac {...lt} /><Ac {...ft} /></>;
};
const MAINS: Angles4 = {brasD: [4, 6, 12, 0, 4], brasG: [4, 6, 12, 0, 4]};
// ---------------------------------------------------------------- v6 : l'eau fait flotter davantage
const hh = React.createElement;
const NINA_V: Tenue4 = {...NINA, flotte: 1.2, jupeFlotte: 2.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 1.3}))};
/** Gros plans de nuit : cheveux presque immobiles (les yeux restent visibles). */
const NINA_GP: Tenue4 = {...NINA_V, flotte: 0.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.25}))};
const MERE_V: Tenue4 = {...MERE_NINA, flotte: 1.0};
const eau = (T: Tenue4): Tenue4 => ({...T, flotte: (T.flotte ?? 0) * 2.2 + 0.25});


// ---------------------------------------------------------------- lieux et repères (la place du village : le mur y a avancé, p2)
const CZ = MUR.cachette.z;                                // -162 : la cachette
const LZ = -160.8;
const HD = 4.7;
const LPX = -41.7, NPX = -38.3;                           // Léo et Nina à égale distance de la paroi (x = -40), un bras enfoncé de moitié chacun
const SX = -40;                                           // front du mur sur la place
const PLACE_Z = 8;
const FACE_AUBE = {c: "#ffe6d0", i: 4.2, az: 0, el: 8};
const AUBE: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 5.2, dir: [-18, 7, 12]}, face: FACE_AUBE, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const AUBE_V: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 4.6, dir: [-18, 7, 12]}, face: {c: "#fff0e0", i: 5.5, az: 0, el: 8}, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const CIEL_HAUT: Partial<Eclairage4Props> = {soleil: {c: "#fff0d8", i: 5.4, dir: [-18, 10, 12]}};
const MATIN: Partial<Eclairage4Props> = {soleil: {c: "#ffd8a0", i: 4.8, dir: [-14, 14, 10]}, face: {c: "#fff0e0", i: 5, az: 0, el: 8}, hemi: ["#b0c4f0", "#d8a878", 1.4]};
const SEPIA_E: Partial<Eclairage4Props> = {soleil: {c: "#ffcf90", i: 5.0, dir: [-10, 13, 8]}, face: {c: "#fff0dc", i: 5.2, az: 0, el: 8}, hemi: ["#d8c4a0", "#c8a070", 1.5]};
const PL = {lum: "sable" as const, ecl: AUBE, lieu: {panneau: false} as Partial<PropsMurEau>};
const FL = {lum: "sable" as const, ecl: SEPIA_E, lieu: {panneau: false, sansMur: true, sansCoeur: true, poissons: false} as Partial<PropsMurEau>};

// ---------------------------------------------------------------- tenues
const LEO_AIR: Tenue4 = {...LEO, flotte: 0.12};
/** Pendentif de papi (cordon du plan 16 de la p2 + demi-coquillage « M ») : `k` 0…1 = sorti de la chemise. */
const PendentifPapi: React.FC<{k: number}> = ({k}) => {
	const m = matUni("#4a3220", 0.9);
	return <group>
		<mesh material={m} position={[0, 1.92, 0.12]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.025, 6, 24]} /></mesh>
		<mesh material={m} position={[0.0, 1.62 - 0.1 * k, 0.78]} rotation={[0.05, 0, 0]} scale={[1, 0.8 + 0.2 * k, 1]}><cylinderGeometry args={[0.022, 0.022, 0.6, 5]} /></mesh>
		<group position={[0, 1.28 + 0.1 * (1 - k), 0.92 - 0.2 * (1 - k)]} rotation={[0.1, 0, 0]} scale={0.001 + 1.0 * k}><ValveNacree lettre="M" bas /></group>
	</group>;
};
const papiColl = (k: number): Tenue4 => ({...PAPI, extraBuste: hh(PendentifPapi, {k})});
// ---------------------------------------------------------------- voix : bulles qui sortent de la bouche
const ParoleBulles: React.FC<{t: number; bouche: V3; lignes: number[]; dir?: V3}> = ({t, bouche, lignes, dir}) => <>
	{lignes.map((i) => t > LG[i].debut - 0.2 && t < LG[i].fin + 2.2 ? <BullesVoix key={i} de={bouche} dir={dir ?? [-0.8, -0.12, 0.7]} t={t} t0={LG[i].debut} t1={LG[i].fin} taux={11} vit={1.1} vie={1.4} leve={0.12} taille={0.065} /> : null)}
</>;
const ParoleNina: React.FC<{t: number; bouche: V3; dir?: V3}> = ({t, bouche, dir}) => <ParoleBulles t={t} bouche={bouche} lignes={NINA_LIGNES} dir={dir} />;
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

// ---------------------------------------------------------------- bornes de plan et accessoires (copiés de la p2)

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
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	zoom?: number; zd?: number; hum?: Humeur; eclF?: (t: number) => Partial<Eclairage4Props>;
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MUR; lieu?: Partial<PropsMurEau> | ((t: number) => Partial<PropsMurEau>);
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
/** Au sol : la bande mouillée devant le mur et, un mètre à l'intérieur, la rangée de bornes blanches de l'ancienne limite. */
const TraceLimite: React.FC = () => <group>
	<mesh material={matUni("#2e2012", 1)} position={[SX - 1.0, 0.12, 0]} receiveShadow><boxGeometry args={[0.32, 0.05, 90]} /></mesh>
	<mesh material={matUni("#8a6a44", 1)} position={[SX - 0.5, 0.09, 0]} receiveShadow><boxGeometry args={[0.7, 0.04, 90]} /></mesh>
</group>;
// ---------------------------------------------------------------- le mur d'eau : feuille de la place, qui peut monter, s'ouvrir en arche
const MUR3_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const MUR3_F = `varying vec3 vW; uniform float uT; uniform float uA; uniform float uFond; uniform float uTop; uniform float uArc; uniform float uZc;
void main() {
	float y = vW.y, h = clamp(y / 90.0, 0.0, 1.0);
	if (y > uTop) discard;
	float R = max(3.0 * uArc, 0.001), Hh = 10.0 * uArc, dz = abs(vW.z - uZc), d = 1000.0;
	if (uArc > 0.001) {d = (y < Hh - R) ? dz - R : length(vec2(dz, y - (Hh - R))) - R; if (d < 0.0) discard;}
	vec3 deep = mix(vec3(0.03, 0.30, 0.45), vec3(0.01, 0.14, 0.34), h);
	float r1 = sin(vW.z * 0.9 + uT * 0.9 + y * 0.18) * 0.5 + 0.5, r2 = sin(vW.z * 2.3 - uT * 1.4 + y * 0.6) * 0.5 + 0.5;
	float caus = pow(r1 * r2, 3.0), glint = pow(sin(vW.z * 1.7 + y * 0.9 - uT * 2.1) * 0.5 + 0.5, 18.0);
	vec3 col = deep + vec3(0.25, 0.6, 0.65) * caus * 0.55 + vec3(1.0, 0.9, 0.7) * glint * 0.35;
	float men = 1.0 - smoothstep(0.0, 0.8 + 0.2 * sin(vW.z * 3.0 + uT * 3.0), y);
	col = mix(col, vec3(0.9, 0.99, 1.0), men);
	float a = uFond > 0.5 ? 0.97 : uA * (0.9 + 0.2 * caus);
	if (uFond > 0.5) col = vec3(0.01, 0.07, 0.17) + deep * 0.16 + vec3(0.1, 0.3, 0.4) * pow(r1, 6.0) * 0.12 * (1.0 - h);
	float rim = uArc > 0.001 ? smoothstep(1.4, 0.0, d) : 0.0;
	col = mix(col, vec3(0.8, 1.0, 1.0), rim * 0.9) + vec3(0.5, 0.8, 0.9) * rim * (0.4 + 0.3 * sin(vW.z * 5.0 + uT * 4.0 + y));
	float top = uTop < 1000.0 ? smoothstep(uTop - 2.2, uTop, y) : 0.0;
	col = mix(col, vec3(1.0), top * 0.92);
	gl_FragColor = vec4(col, max(max(mix(a, 0.97, men), rim), top));
}`;
/** Feuille du mur à x = `x` (fond d'eau profonde opaque 22 derrière) : `top` = hauteur de l'eau qui monte (1e9 = tout), `arc` 0…1 = arche ouverte (6 × 10 à 1), centrée en z = `zc`. */
const Mur3: React.FC<{t: number; x?: number; leger?: boolean; top?: number; arc?: number; zc?: number; alpha?: number; opaque?: boolean}> = ({t, x = SX, leger, top = 1e9, arc = 0, zc = PLACE_Z, alpha, opaque}) => {
	const ms = useMemo(() => [0, 1].map((f) => new THREE.ShaderMaterial({transparent: f === 0, depthWrite: f === 1, side: THREE.DoubleSide, fog: false, uniforms: {uT: {value: 0}, uA: {value: 0.4}, uFond: {value: f}, uTop: {value: 1e9}, uArc: {value: 0}, uZc: {value: PLACE_Z}}, vertexShader: MUR3_V, fragmentShader: MUR3_F})), []);
	ms.forEach((m) => {m.uniforms.uT.value = t; m.uniforms.uA.value = alpha ?? (leger ? 0.22 : 0.34); m.uniforms.uTop.value = top; m.uniforms.uArc.value = arc; m.uniforms.uZc.value = zc;});
	return <group>
		<mesh material={ms[1]} position={[x + 22, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={6}><planeGeometry args={[900, 520]} /></mesh>
		{opaque && <mesh material={ms[1]} position={[x + 0.03, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={8}><planeGeometry args={[900, 520]} /></mesh>}
		<mesh material={ms[0]} position={[x, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={9}><planeGeometry args={[900, 520]} /></mesh>
	</group>;
};
/** Ce qu'on voit à travers l'arche : le sol de la ville d'eau au même niveau que celui de la place, maisons de corail, méduses-lampadaires, voile bleu. */
const VilleEauDerriere: React.FC<{t: number; k: number}> = ({t, k}) => {
	const M = ["#e88a70", "#6ac0b8", "#e8b0a0", "#7aa8d8"];
	return <group>
		<mesh material={matUni("#78aeb0", 0.9)} position={[SX + 12, 0.085, PLACE_Z]} receiveShadow><boxGeometry args={[24, 0.05, 44]} /></mesh>
		{[[SX + 13, -9], [SX + 15, 4], [SX + 14, 21], [SX + 12, 29], [SX + 16, -2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
			<mesh material={matUni(M[i % 4], 0.8)} position={[0, 3.6, 0]} castShadow><boxGeometry args={[5.4, 7.2, 5.4]} /></mesh>
			<mesh material={matUni("#d86a58", 0.8)} position={[0, 7.4, 0]}><boxGeometry args={[6, 0.5, 6]} /></mesh>
			<mesh material={matLumi("#aef0ff", 1.2)} position={[-2.75, 4.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.1, 16]} /></mesh>
		</group>)}
		{[[SX + 5, 8, PLACE_Z - 5], [SX + 7, 7, PLACE_Z + 6], [SX + 9, 8.5, PLACE_Z + 1]].map(([x, y, z], i) => <Meduse key={i} p={[x, y, z]} t={t} c={i % 2 ? "#ff7ad8" : "#6af0ff"} i={14 * k} s={1.1} g={i * 1.7} />)}
		<pointLight color="#8ae8ff" intensity={60 * k} distance={26} decay={2} position={[SX + 5, 6, PLACE_Z]} />
		<mesh position={[SX + 15, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={7}><planeGeometry args={[900, 520]} /><meshBasicMaterial color="#2a8aa8" transparent opacity={0.34} depthWrite={false} fog={false} /></mesh>
	</group>;
};
/** Lumière d'aube qui traverse l'eau : caustiques mouvantes sur le sable devant l'arche + rayons obliques. `k` 0…1. */
const LumiereArche: React.FC<{t: number; k: number}> = ({t, k}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: {uT: {value: 0}, uK: {value: 0}},
		vertexShader: `varying vec2 vU; varying vec3 vW; void main() {vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`,
		fragmentShader: `varying vec2 vU; varying vec3 vW; uniform float uT; uniform float uK; void main() {float a = sin(vW.z * 1.3 + uT * 1.1 + sin(vW.x * 0.9 + uT)) * 0.5 + 0.5, b = sin(vW.x * 2.1 - uT * 1.6 + vW.z * 0.7) * 0.5 + 0.5;
			float c = pow(a * b, 3.0) * 1.6; float f = smoothstep(0.0, 0.25, vU.x) * smoothstep(1.0, 0.45, vU.x) * smoothstep(0.0, 0.2, vU.y) * smoothstep(1.0, 0.8, vU.y);
			gl_FragColor = vec4(vec3(0.7, 0.95, 1.0) * c * f * uK, c * f * uK * 0.5);}`}), []);
	const r = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: {uT: {value: 0}, uK: {value: 0}},
		vertexShader: `varying vec2 vU; void main() {vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`,
		fragmentShader: `varying vec2 vU; uniform float uT; uniform float uK; void main() {float f = smoothstep(0.0, 0.3, vU.y) * smoothstep(1.0, 0.5, vU.y) * smoothstep(0.0, 0.3, vU.x) * smoothstep(1.0, 0.7, vU.x); gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * f * uK * (0.12 + 0.05 * sin(uT * 2.0 + vU.y * 5.0)), 1.0);}`}), []);
	m.uniforms.uT.value = t; m.uniforms.uK.value = k; r.uniforms.uT.value = t; r.uniforms.uK.value = k;
	return <group>
		<mesh material={m} position={[SX - 6.5, 0.16, PLACE_Z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={14}><planeGeometry args={[13, 22]} /></mesh>
		{[-3.2, -1.2, 0.8, 2.8].map((dz, i) => <mesh key={i} material={r} position={[SX - 3.5 - i * 0.4, 5.2, PLACE_Z + dz]} rotation={[0, Math.PI / 2, rad(-38)]} renderOrder={15}><planeGeometry args={[1.8, 14]} /></mesh>)}
	</group>;
};
/** Poissons qui traversent le ciel d'eau au-dessus de l'arche (devant la paroi, côté eau). */
const PoissonsArche: React.FC<{t: number; x0?: number; y0?: number; z0?: number; n?: number; ech?: number; gros?: number}> = ({t, x0 = SX + 1.2, y0 = 11.5, z0 = -8, n = 9, ech = 1, gros = 1}) => <group>
	{Array.from({length: n}, (_, i) => {const z = z0 + ((i * 6.7 * ech + t * (2.2 + (i % 3) * 0.5) * ech) % (40 * ech)), y = y0 + ((i * 1.7) % 6) * ech + 0.4 * sin(t * 2 + i), x = x0 + (i % 4) * 1.1;
		return <group key={i} position={[x, y, z]} scale={gros}><mesh material={matUni(["#ffb03a", "#ff6a4a", "#f2e04a", "#5ad0e8"][i % 4], 0.5)} scale={[0.3, 0.34, 0.85]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.95]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.5, 0.05]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;})}
</group>;

const CX = -1.15 - 0.55 * 0.75 * 1.07 - 0.03, CY = MUR.cachette.coeur[1] + 0.1, CZZ = MUR.cachette.coeur[2];
const dessineCoeur = (g: CanvasRenderingContext2D, a: string, b: string, neuf: boolean, ep = 13) => {
	g.clearRect(0, 0, 512, 512); g.lineJoin = "round"; g.lineCap = "round";
	const coeur = () => {g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.closePath();};
	const grave = (f: () => void, e: number) => {
		g.save(); g.translate(-3, -3); g.lineWidth = e + 6; g.strokeStyle = neuf ? "rgba(250,240,220,0.95)" : "rgba(236,224,200,0.75)"; f(); g.stroke(); g.restore();
		g.save(); g.lineWidth = e; g.strokeStyle = neuf ? "rgba(60,42,30,1)" : "rgba(48,40,34,0.92)"; f(); g.stroke(); g.restore();
		g.save(); g.translate(2, 2); g.lineWidth = e * 0.4; g.strokeStyle = "rgba(20,16,14,0.9)"; f(); g.stroke(); g.restore();
	};
	grave(coeur, ep);
	g.font = '900 96px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	for (const [l, x] of [[a, 196], [b, 318]] as [string, number][]) {g.save(); g.fillStyle = neuf ? "rgba(58,40,28,1)" : "rgba(58,48,40,0.33)"; if (neuf) {g.translate(-2, -2); g.fillStyle = "rgba(250,240,220,0.9)"; g.fillText(l, x, 245); g.translate(2, 2); g.fillStyle = "rgba(58,40,28,1)";} g.fillText(l, x, 245); g.restore();}
	g.fillStyle = neuf ? "rgba(58,40,28,1)" : "rgba(40,32,26,0.6)"; g.font = '900 54px Georgia, serif'; g.fillText("+", 256, 245);
	if (!neuf) for (let i = 0; i < 40; i++) {g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.ellipse(150 + ((i * 37) % 220), 200 + ((i * 53) % 90), 6 + (i % 5) * 4, 4 + (i % 3) * 3, i, 0, 7); g.fill(); g.restore();}
};

const kid = (g: number, genre?: "garcon" | "fille"): Tenue4 => ({...figurantVille(g, "sable", genre ? {genre} : {}), taille: 1.0} as Tenue4);
const echant = (pts: [number, number][], pas: number, n: number) => {
	const out: {x: number; z: number; lacet: number}[] = []; let reste = 0, i = 0, x = pts[0][0], z = pts[0][1], prev = pts[0];
	out.push({x, z, lacet: 90});
	while (out.length < n && i < pts.length - 1) {
		const [bx, bz] = pts[i + 1], d = Math.hypot(bx - x, bz - z);
		if (d + reste >= pas) {const k = (pas - reste) / d; const nx = x + (bx - x) * k, nz = z + (bz - z) * k; out.push({x: nx, z: nz, lacet: 0}); x = nx; z = nz; reste = 0; }
		else {reste += d; x = bx; z = bz; i++;}
	}
	out.forEach((o, j) => {const q = j ? out[j - 1] : {x: SX - 1, z: PLACE_Z}; o.lacet = Math.atan2(q.x - o.x, q.z - o.z) * 180 / Math.PI;});
	return out;
};
/** Centre de la salle (monde du lieu) : fenêtre tournée vers +x, face au mur d'eau (x = 0), au-delà de la dernière maison (z > 126). Repère local de la salle : x → -z du lieu, z → +x. */
const CL: V3 = [-26, 0, 150];
const loc = (x: number, y: number, z: number): V3 => [CL[0] + z, y, CL[2] - x];
const PU_RANGS = [-5.9, -1.7, 2.5];
const ELEVES: [number, number, number, "garcon" | "fille"][] = [[-7, -5.9, 3, "garcon"], [7, -5.9, 14, "garcon"],
	[-7, -1.7, 17, "fille"], [-4.2, -1.7, 20, "garcon"], [4.2, -1.7, 29, "garcon"],
	[-7, 2.5, 32, "garcon"], [-4.2, 2.5, 35, "fille"], [4.2, 2.5, 38, "garcon"], [7, 2.5, 41, "fille"],
	[-2.2, 2.5, 44, "fille"], [0, 2.5, 50, "garcon"], [2.2, 2.5, 47, "garcon"]];
/** Fiche seulement : essaie plusieurs départs d'IK et garde la meilleure (l'étape B fixera le départ de chaque plan à la main). */
const tendreMieux = (f: AcT, cote: 1 | -1, T: THREE.Vector3, departs: number[][]): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG"; let best: AcT | null = null, be = 1e9;
	for (const d of departs) {const q = tendre({...f, a: {...f.a, [cle]: [d[0], d[1], d[2], 0, 0]} as Angles4}, cote, T), e = palmeDe(q, cote).distanceTo(T); if (e < be) {be = e; best = q;}}
	return best!;
};
const DEP = [[60, 0, 12], [35, 62, 24], [20, 30, 20], [45, 35, 40], [70, 45, 30], [90, 10, 60], [30, -30, 40], [80, 70, 80], [50, 20, 100]];
/** Ce qu'on voit par la fenêtre (monde du lieu, face à +x) : la paroi d'eau verticale à x = -2, des maisons de sable devant, des poissons dedans. */
const DehorsClasse: React.FC<{t: number}> = ({t}) => <group>
	<Mur3 t={t} x={-2} opaque /><Bulles sources={[[-2.6, 0.4, 144], [-2.6, 0.4, 150], [-2.6, 0.4, 156]]} t={t} n={30} haut={14} taille={0.12} />
	{[[-9.6, 140.0, 5.6, 5.2, 8], [-9.2, 160.4, 5.6, 4.4, 8.4], [-6.0, 149.6, 3.0, 1.8, 3.6]].map(([x, z, w, h, d], i) => <group key={i} position={[x, 0, z]}>
		<mesh material={matUni(["#d9a064", "#c98e56", "#e2b074"][i], 0.9)} position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
		<mesh material={matUni("#b8804a", 0.9)} position={[0, h + 0.2, 0]}><boxGeometry args={[w + 0.4, 0.4, d + 0.4]} /></mesh>
		<mesh material={matUni("#4a3020", 0.9)} position={[-w / 2 - 0.02, h * 0.38, 0]}><boxGeometry args={[0.1, h * 0.3, 1.6]} /></mesh>
	</group>)}
	{Array.from({length: 11}, (_, i) => {const z = 140 + ((i * 3.1 + t * (1.6 + (i % 3) * 0.4)) % 20), y = 5.6 + ((i * 1.9) % 6) + 0.3 * sin(t * 2 + i);
		return <group key={i} position={[-3.3, y, z]} scale={1.2}><mesh material={matUni(["#ffb03a", "#ff6a4a", "#f2e04a", "#5ad0e8"][i % 4], 0.5)} scale={[0.3, 0.34, 0.85]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.95]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.5, 0.05]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;})}
</group>;
const ArcheDecor: React.FC<{t: number; alpha?: number; opaque?: boolean; poissons?: number}> = ({t, alpha, opaque, poissons = 1}) => <><Mur3 t={t} arc={1} alpha={alpha} opaque={opaque} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} /><PoissonsArche t={t} gros={poissons} /></>;
const mouille = (g: CanvasRenderingContext2D) => {
	const w = g.canvas.width, h = g.canvas.height;
	g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "#8d9aa6"; g.fillRect(0, 0, w, h); g.restore();
	g.save(); g.fillStyle = "rgba(34,50,70,0.22)"; let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
	for (let i = 0; i < 16; i++) g.fillRect(r() * w, r() * h * 0.5, 4 + r() * 8, 40 + r() * h * 0.45); g.restore();
};
const MB = MODELES_TENUE.boulanger;
MODELES_TENUE.boulangerMouille = {torse: (g, d) => {MB.torse(g, d); mouille(g);}, cote: (g) => {MB.cote(g); mouille(g);}, manche: (g, pe) => {MB.manche(g, pe); mouille(g);}, jambe: (g) => {MB.jambe(g); mouille(g);}};
const BOUL_T: Tenue4 & {objetD?: React.ReactNode} = {...BOULANGER, cheveux: "#120a04", habit: {...(BOULANGER.habit as object), modele: "boulangerMouille"} as never,
	objetD: hh("group", {position: [0, 0.05, 0.1], rotation: [0.1, 0.15, 0.05]}, hh(BaguetteMolle, {long: 3.6, plie: 1.25, taille: 1}))};
const JOUES = hh(F4, null, [-1, 1].map((s) => hh("mesh", {key: s, material: matUni("#eebc98", 0.8), position: [s * 0.44, -0.26, 0.36], scale: [1, 0.95, 0.9]}, hh("sphereGeometry", {args: [0.2, 14, 10]}))));
const MAIRE_COINCE: Tenue4 = {...MAIRE, extraTete: hh(F4, null, hh(MoustacheGuidon, {c: "#3e2c22"}), JOUES)};
const MAIRE_Z = 13.6;
// ---------------------------------------------------------------- la maison de corail de la mère, ses cartons
const MaisonCorail: React.FC<{p: V3}> = ({p}) => <group position={p}>
	<mesh material={matUni("#e88a70", 0.8)} position={[0, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[5.4, 7.2, 5.4]} /></mesh>
	<mesh material={matUni("#d86a58", 0.8)} position={[0, 7.4, 0]}><boxGeometry args={[6, 0.5, 6]} /></mesh>
	<mesh material={matUni("#7a3a2a", 0.8)} position={[-2.72, 1.55, 0]}><boxGeometry args={[0.1, 3.1, 1.9]} /></mesh>
	<mesh material={matLumi("#aef0ff", 1.2)} position={[-2.75, 4.9, 1.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.1, 16]} /></mesh>
	{[[-2, 7.9, 1.5, 0.7], [0.5, 8.1, -1, 0.9], [2, 7.8, 1.8, 0.6], [-1, 8.0, -2, 0.7]].map(([x, y, z, s], i) => <mesh key={i} material={matUni(["#ff6a8a", "#ffd040", "#a05ad8", "#3ad0c0"][i], 0.7)} position={[x, y + s * 0.4, z]} castShadow><coneGeometry args={[s * 0.45, s * 1.5, 7]} /></mesh>)}
	{[[-2.9, 0.6, -2.2], [-2.9, 0.5, 2.3]].map(([x, y, z], i) => <mesh key={"c" + i} material={matUni(i ? "#ff9ab8" : "#ff8a3a", 0.7)} position={[x, y, z]} castShadow><sphereGeometry args={[0.7, 10, 8]} /></mesh>)}
</group>;
const MAISON_P: V3 = [-25.6, 0.1, -7.0];
const CARTONS: [number, number, number, number][] = [[-29.6, 3.4, -8.8, 0], [-28.6, 2.2, -4.4, 1], [-30.4, 4.8, -6.6, 2], [-27.8, 4.0, -7.8, 3], [-29.4, 1.4, -9.4, 4]];
const MERE_P2: V3 = [-32.0, 0.1, -7.0];
const MereCartons: React.FC<{t: number; larmes?: boolean}> = ({t, larmes}) => <>
	<MaisonCorail p={MAISON_P} />
	<mesh material={matUni("#78aeb0", 0.9)} position={[SX + 8, 0.085, 12]} receiveShadow><boxGeometry args={[18, 0.05, 30]} /></mesh>
	{CARTONS.map(([x, y, z, g], i) => <group key={i} position={[x, y + 0.25 * sin(t * 0.6 + g), z]} rotation={[0.35 * sin(t * 0.35 + g), t * 0.12 + g * 1.7, 0.3 * sin(t * 0.3 + g * 2)]} scale={0.62}><CartonDemenagement graine={g} ouvert={0.3} /></group>)}
	<group position={[-33.5, 2.2, -7.0]} rotation={[0, 1.57, 0]} scale={0.55}><CartonDemenagement graine={7} ouvert={0.05} /></group>
	<Ac nom="MereC" t={t} {...(larmes ? MERE_LARMES : MERE_V)} pos={MERE_P2} lacet={270} a={{brasD: [62, 12, 50, 0, 0], brasG: [46, -6, 40, 0, 0], taille: [8, 0, 0], cou: [larmes ? 4 : 8, 0, larmes ? 2 : 0]}} expr={larmes ? "triste" : "triste"} regard={[0.4, -0.3]} humeur="triste" />
	{!larmes && <group position={[-33.2, 3.5, -6.1]} rotation={[0.3, 0.9, 0]} scale={0.9}><RouleauScotch deroule={0.8} /></group>}
	<Bulles sources={[[-29, 0.3, -6.4], [-31, 0.3, -11], [-28, 0.3, -4]]} t={t} n={14} haut={9} taille={0.07} />
</>;
/** Larmes-bulles : petites bulles rondes brillantes posées sous les yeux (repère d'`extraTete` : yeux à y ≈ −0,08, θ ±23°), immobiles. */
const LarmesBulles: React.FC<{k?: number}> = ({k = 1}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#bfeaf8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.5, emissive: "#6ac8e8", emissiveIntensity: 0.25}), []);
	const hl = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}), []);
	const B: [number, number, number][] = [[0.235, -0.185, 0.034], [0.262, -0.235, 0.027], [0.21, -0.265, 0.022], [0.285, -0.285, 0.017]];
	return <>{[-1, 1].flatMap((s) => B.map(([x, y, r], i) => {
		const z = Math.sqrt(Math.max(0.01, 0.36 - (x * x))) + r * 0.5;
		return <group key={`${s}${i}`} position={[s * x, y, z]} scale={k}><mesh material={m}><sphereGeometry args={[r, 14, 10]} /></mesh><mesh material={hl} position={[-0.3 * r, 0.35 * r, 0.8 * r]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[r * 0.28, 8, 6]} /></mesh></group>;
	}))}</>;
};
const MERE_LARMES: Tenue4 = {...MERE_V, extraTete: hh(LarmesBulles)};
// ---------------------------------------------------------------- la date du rocher en quatre états (plans 10 à 14)
// flou de chaque état (écart-type en px d'un canevas de 512) : 1 = le plus flou … 3 = presque lisible sans l'être ; 5 = état intermédiaire ; 4 = net
const FLOU_ETAT: Record<number, number> = {1: 26, 2: 21, 5: 17, 3: 13};
const rngP = (seed: number) => {let sd = seed; return () => (sd = (sd * 16807) % 2147483647) / 2147483647;};
/** Pierre du rocher (mêmes teintes que M.roche de LieuMurEau) : base, taches, grain. */
const pierreDalle = (g: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
	const r = rngP(seed);
	g.fillStyle = "#c2a982"; g.fillRect(0, 0, w, h);
	const T = ["#ccb48e", "#b39b76", "#c2a982", "#a89068", "#d6c09c"];
	for (let i = 0; i < 90; i++) {g.fillStyle = T[i % T.length]; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(r() * w, r() * h, 14 + r() * 50, 8 + r() * 24, r() * 3, 0, 7); g.fill();}
	g.globalAlpha = 1;
	for (let i = 0; i < 2600; i++) {g.fillStyle = r() < 0.5 ? "rgba(60,46,34,0.35)" : "rgba(214,196,164,0.4)"; g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2);}
};
const textesDate = (g: CanvasRenderingContext2D, etat: number, ou: (txt: string, x: number, y: number) => void) => {
	g.font = '900 92px Georgia, serif'; g.textAlign = "left"; g.textBaseline = "middle";
	const T1 = "24.12.", w1 = g.measureText(T1).width, x = 256 - w1 / 2, y = 84;
	ou(T1, x, y); ou("2026", x + w1, y);
	return {w1, x, y};
};
/** Date gravée dans la dalle : pierre beige (couleur) + gravure creusée ; `bump` = relief (blanc = haut). Les états 1, 2, 5, 3 sont flous et couverts de sable humide, l'état 4 est net, l'année cachée sous le sable. */
const dateTex = (etat: number, bump = false) => toile(`date4d-${bump ? "b" : "c"}-${etat}`, 512, 160, (g) => {
	const r = rngP(31 + etat), net = etat === 4;
	if (bump) {g.fillStyle = "#b4b4b4"; g.fillRect(0, 0, 512, 160);} else pierreDalle(g, 512, 160, 77);
	if (!net) {
		const fl = FLOU_ETAT[etat] ?? 8;
		g.save(); g.filter = `blur(${fl}px)`;
		textesDate(g, etat, (t, x, y) => {g.fillStyle = bump ? "#8a8a8a" : "rgba(56,42,30,0.72)"; g.fillText(t, x, y);});
		g.restore();
		// sable humide étalé en couche (plus on avance, moins il en reste) ; l'année (moitié droite) reste TOUJOURS couverte
		const dens = ({1: 0.62, 2: 0.5, 5: 0.36, 3: 0.2} as Record<number, number>)[etat] ?? 0.3;
		g.save(); g.filter = "blur(7px)"; g.fillStyle = bump ? "#c4c4c4" : `rgba(190,150,98,${dens})`; g.fillRect(-10, -10, 532, 180); g.restore();
		g.font = '900 92px Georgia, serif'; const x0b = 256 + g.measureText("24.12.").width / 2 - 8; g.save(); g.filter = "blur(5px)"; g.fillStyle = bump ? "#cfcfcf" : "rgba(176,138,90,0.92)"; g.fillRect(x0b, -10, 532 - x0b, 180); g.restore();
		for (let i = 0; i < 900; i++) {g.fillStyle = bump ? (r() < 0.5 ? "#d4d4d4" : "#a8a8a8") : (r() < 0.5 ? "rgba(214,176,124,0.5)" : "rgba(120,88,52,0.4)"); g.fillRect(r() * 512, r() * 160, 1 + r() * 2.4, 1 + r() * 2.4);}
	} else {
		const {w1, x, y} = (() => {g.font = '900 92px Georgia, serif'; const w1 = g.measureText("24.12.").width; return {w1, x: 256 - w1 / 2, y: 84};})();
		g.font = '900 92px Georgia, serif'; g.textAlign = "left"; g.textBaseline = "middle";
		if (bump) {g.save(); g.filter = "blur(1.6px)"; g.fillStyle = "#222"; g.fillText("24.12.", x, y); g.fillText("2026", x + w1, y); g.restore();}
		else {
			g.save(); g.translate(-2.5, -2.5); g.fillStyle = "rgba(236,222,190,0.75)"; g.fillText("24.12.", x, y); g.fillText("2026", x + w1, y); g.restore();
			g.fillStyle = "rgba(34,26,20,0.96)"; g.fillText("24.12.", x, y); g.fillText("2026", x + w1, y);
			g.save(); g.translate(2, 2); g.fillStyle = "rgba(8,6,4,0.55)"; g.fillText("24.12.", x + 1, y + 1); g.restore();
		}
		// nappe de sable humide étalée sur l'année (bord irrégulier, un peu plus sombre que le sable)
		const x0 = x + w1 - 8;
		g.beginPath(); g.moveTo(x0, -4);
		for (let yy = 0; yy <= 164; yy += 8) g.lineTo(x0 + 7 * Math.sin(yy * 0.31) + r() * 9, yy);
		g.lineTo(516, 164); g.lineTo(516, -4); g.closePath();
		if (bump) {g.fillStyle = "#c4c4c4"; g.fill();} else {
			const gr = g.createLinearGradient(x0, 0, 512, 0); gr.addColorStop(0, "#b49a78"); gr.addColorStop(1, "#a08462"); g.fillStyle = gr; g.fill();
			for (let i = 0; i < 700; i++) {g.fillStyle = r() < 0.5 ? "rgba(120,88,52,0.45)" : "rgba(214,176,124,0.4)"; g.fillRect(x0 + r() * (512 - x0), r() * 160, 1 + r() * 2.4, 1 + r() * 2.4);}
		}
	}
}, undefined, !bump);
/** Sable fin et granuleux autour de la dalle (remplace les rides de vent du sol, qui font « parquet » de près) : plaque aux bords fondus. */
const SableFin: React.FC<{c: V3; w?: number}> = ({c, w = 5}) => {
	const [map, alpha] = useMemo(() => [toile("sable-fin-4", 1024, 1024, (g) => {
		const r = rngP(9); g.fillStyle = "#dfb178"; g.fillRect(0, 0, 1024, 1024);
		for (let i = 0; i < 22000; i++) {const q = r(); g.fillStyle = q < 0.4 ? "rgba(255,226,170,0.55)" : q < 0.8 ? "rgba(168,118,64,0.45)" : "rgba(120,84,46,0.5)"; g.fillRect(r() * 1024, r() * 1024, 1.5 + r() * 2.2, 1.5 + r() * 2.2);}
		for (let i = 0; i < 60; i++) {g.fillStyle = "rgba(190,140,86,0.18)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 20 + r() * 50, r() * 3, 0, 7); g.fill();}
	}), toile("sable-fin-4a", 128, 128, (g) => {const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, "#fff"); gr.addColorStop(0.62, "#fff"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);}, undefined, false)], []);
	return <mesh position={[c[0], 0.009, c[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow renderOrder={1}><planeGeometry args={[w, w]} /><meshStandardMaterial map={map} alphaMap={alpha} transparent roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>;
};
// ================================================================ PARTIE 4 : acteurs, gags et plans (lignes 1 à 12 : fabricant 1 ; 13 à 23 : plans provisoires)
const NL = LG.length - 1;
const T_FIGE = L(NL, 1) + 0.1;                           // image figée à la fin du dernier mot « minuit »
const T_NOIR = T_FIGE + 0.5;                             // 0,5 s d'image figée, puis noir sec
const FIN = T_NOIR + 0.5;
export const DUREE_MUREAU_P4 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_MUREAU_P4, T_FIGE as T_FIGE_P4};
const mixAng = (a: Angles4, b: Angles4, k: number): Angles4 => {
	const o: Record<string, number[]> = {};
	for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
		const x = ((a as Record<string, number[]>)[key] ?? []), y = ((b as Record<string, number[]>)[key] ?? []), n = Math.max(x.length, y.length);
		o[key] = Array.from({length: n}, (_, i) => (x[i] ?? 0) + ((y[i] ?? 0) - (x[i] ?? 0)) * k);
	}
	return o as unknown as Angles4;
};
const merge = (b: AcT, o: Partial<AcT>): AcT => ({...b, ...o, a: {...b.a, ...(o.a ?? {})}} as AcT);
const nP = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Nina", t, ...NINA_V, pos: [NPX, 0, PLACE_Z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.8, 0.1]} as AcT, o);
const lP = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Leo", t, ...LEO_AIR, pos: [LPX, 0, PLACE_Z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "determine", regard: [0.8, 0.1]} as AcT, o);
const ARCHE_ECL: Partial<Eclairage4Props> = {...MATIN, soleil: {c: "#fff0d8", i: 5.0, dir: [-14, 14, 10]}};
const PLA = {lum: "sable" as const, ecl: ARCHE_ECL, lieu: {panneau: false, sansPalmiers: true} as Partial<PropsMurEau>};
const FROID2: Partial<Eclairage4Props> = {soleil: {c: "#e6ecff", i: 4.4, dir: [-14, 14, 10]}, face: {c: "#eaf0ff", i: 4.4, az: 0, el: 8}, hemi: ["#a8b8e8", "#c0ac90", 1.3]};
const FROID: Partial<Eclairage4Props> = {soleil: {c: "#bcd2ff", i: 3.6, dir: [-14, 14, 10]}, face: {c: "#d4e2ff", i: 4.2, az: 0, el: 8}, hemi: ["#8aa8f0", "#2a3a6a", 1.1]};
const SOIR_A: Partial<Eclairage4Props> = {soleil: {c: "#fff0d8", i: 5.0, dir: [-14, 14, 10]}, face: {c: "#fff0e0", i: 5, az: 0, el: 8}, hemi: ["#b0c4f0", "#d8a878", 1.4]};
const SOIR_B: Partial<Eclairage4Props> = {soleil: {c: "#ff7440", i: 3.0, dir: [-14, 2, 10]}, face: {c: "#ffb08a", i: 3.2, az: 0, el: 8}, hemi: ["#4a56b0", "#b8604a", 0.85]};
const eclMix = (A: Partial<Eclairage4Props>, B: Partial<Eclairage4Props>, k: number): Partial<Eclairage4Props> => {
	const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString();
	const a = A.soleil as any, b = B.soleil as any, fa = A.face as any, fb = B.face as any, ha = A.hemi as any, hb = B.hemi as any;
	return {soleil: {...a, c: c(a.c, b.c), i: mx(a.i, b.i, k), dir: [mx(a.dir[0], b.dir[0], k), mx(a.dir[1], b.dir[1], k), mx(a.dir[2], b.dir[2], k)] as V3},
		face: {...fa, c: c(fa.c, fb.c), i: mx(fa.i, fb.i, k)}, hemi: [c(ha[0], hb[0]), c(ha[1], hb[1]), mx(ha[2], hb[2], k)] as never};
};
/** Léo et Nina main dans la main sous l'arche, de part et d'autre du plan du mur ; `dec` décale un peu la paume de Nina (deux mains lisibles). */
const LN: React.FC<{t: number; n?: Partial<AcT>; l?: Partial<AcT>; sansL?: boolean; sansN?: boolean; dec?: V3}> = ({t, n, l, sansL, sansN, dec}) =>
	sansL ? <Ac {...nP(t, n)} /> : sansN ? <Ac {...lP(t, l)} /> : <CoupleMur cl={-1} cf={1} l={nP(t, n)} f={lP(t, l)} dec={dec} />;
const marcheDe = (t: number, ph = 0, vit = 0.85): Angles4 => pose("marcher", t + ph, {vitesse: vit});
/** Léo et Nina qui passent l'arche côte à côte, main dans la main (même montage que « 21a » de la partie 3) : `x(t)` = position commune. */
const CoupleMarche: React.FC<{t: number; x: number; ph?: number}> = ({t, x, ph = 0}) => <Couple cl={1} cf={-1}
	l={{nom: "Leo", t, ...LEO_AIR, pos: [x, 0, PLACE_Z + 1.9], lacet: 90, a: {...marcheDe(t, ph), brasG: [40, 14, 24, 0, 0], brasD: [8, 8, 14]}, parties: VIF.marche, expr: "joie", regard: [0.6, 0.1]} as AcT}
	f={{nom: "Nina", t, ...NINA_V, pos: [x, 0, PLACE_Z - 1.9], lacet: 90, a: {...marcheDe(t, ph + 0.5)}, parties: VIF.marche, expr: "joie", regard: [0.6, 0.1]} as AcT} />;
// ---------------------------------------------------------------- la file d'attente (plan 3a) : une seule file qui serpente côté sable, symétrique côté eau
const serpent = (pts: [number, number][], pas: number, n: number, versX: number, versZ: number) => echant(pts, pas, n).map((o, j, all) => {
	const q = j ? all[j - 1] : {x: versX, z: versZ}; return {...o, lacet: Math.atan2(q.x - o.x, q.z - o.z) * 180 / Math.PI};});
/** Une seule file qui serpente par rangées (z 10 → 24, demi-tours de rayon 3,4) : des points tous les `pas`, chacun regarde vers celui de devant. */
const serpentin = (x0: number, dx: number, z0: number, z1: number, r = 3.2): [number, number][] => {
	const pts: [number, number][] = [[x0, z0], [x0, z1]];
	for (let i = 1; i < 12; i++) {const a = Math.PI * i / 12; pts.push([x0 - dx / 2 + (dx / 2) * Math.cos(a), z1 + (z1 < z0 ? -1 : 1) * r * Math.sin(a)]);}
	pts.push([x0 - dx, z1], [x0 - dx, z0 > z1 ? 14 : -14]);
	return pts;
};
const FILE_S = serpent(serpentin(-43.8, 6.4, 9.4, -10), 3.8, 14, SX - 1, PLACE_Z);
const FILE_E = serpent(serpentin(-36.2, -6.4, 9.4, -10), 4.0, 8, SX + 1, PLACE_Z);
const FileAttente: React.FC<{t: number}> = ({t}) => <>
	{FILE_S.map((o, i) => <Ac key={"s" + i} nom={"Fs" + i} t={t} {...figurantVille(31 + i * 3, "sable", i % 3 === 1 ? {genre: "fille"} : {})} pos={[o.x, 0, o.z]} lacet={o.lacet + (i % 3 - 1) * 4} a={impatient(i, t)} expr={(i % 4 === 1 ? "gene" : "neutre") as never} regard={[0, 0]} humeur="nerveux" />)}
	{FILE_E.map((o, i) => <Ac key={"e" + i} nom={"Fe" + i} t={t} {...eau(figurantVille(91 + i * 4, "eau", i % 3 === 0 ? {genre: "fille"} : {}))} pos={[o.x, 0.12, o.z]} lacet={o.lacet} a={impatient(i + 1, t)} expr={"neutre" as never} regard={[0, 0]} humeur="nerveux" />)}
	<group position={[-53.6, 0, -3.2]} rotation={[0, -Math.PI / 2 - 0.1, 0]}><PanneauTexte lignes={["ATTENTE :", "3 H"]} fond="#f2d24a" ry={0} w={8.4} h={4.8} haut={9.6} /></group>
</>;
const impatient = (i: number, t: number): Angles4 => i % 5 === 2 ? {brasD: [72, 34, 118, 0, 0], brasG: [8, 8, 14], cou: [8, 10, 0]} : i % 4 === 0 ? {taille: [0, 0, 5], jambeD: [0, 0, 0, 6], brasG: [10, 8], brasD: [10, 8]} : {brasD: [10 + 3 * sin(t + i), 8], brasG: [12, 8]};
// ---------------------------------------------------------------- le boulanger recraché (plans 4a à 4d)
const T_REC = M(3, "recraché"), T_FLY = T_REC - 0.2, T_LAND = T_REC + 0.55;
const BAG_DROITE = hh("group", {position: [0, 0.1, 0.1], rotation: [0, 0, Math.PI / 2]}, hh(Baguette, {long: 3.4, dore: 0.9}));
const BOUL_SEC: Tenue4 = {...BOULANGER, objetD: BAG_DROITE} as Tenue4;
const SIT = poser({jambeD: [-80, 14, 0, 4], jambeG: [-86, 24, 0, 4], taille: [10, 0, 0], cou: [6, 0, 6], brasG: [-34, 24, 12, 0, 0], brasD: [72, 6, 20, 0, 0]} as Angles4);
const BOUL_POS = (t: number): {x: number; y: number; lacet: number; u: number} => {
	const u = k01(t, T_FLY, T_LAND);
	if (t < T_FLY) return {x: mx(-52.5, -40.7, k01(t, L(3) - 0.05, T_FLY)), y: 0, lacet: 90, u: 0};
	return {x: mx(-40.7, -46.6, 1 - (1 - u) * (1 - u)), y: 3.4 * Math.sin(Math.PI * u), lacet: mx(90, 270, lis(k01(u, 0.05, 0.9))), u};
};
/** Props de l'acteur « boulanger » à l'instant t (partagées par le rendu et par le calcul de la position de sa main pour l'insert 4d). */
const boulProps = (t: number): AcT => {
	const {x, y, lacet, u} = BOUL_POS(t), wet = t >= T_REC - 0.01, vol = t >= T_FLY;
	const marche: Angles4 = {...marcheDe(t, 0, 0.9), brasD: [62, 16, 44, 0, 0], brasG: [-18, 10, 14]};
	const air: Angles4 = {jambeD: [-50, 20, 0, 10], jambeG: [-20, 30, 0, 10], taille: [-20, 0, 0], brasD: [120, 30, 40, 0, 0], brasG: [130, 30, 40, 0, 0], racine: [0, -35, 0], cou: [-20, 0, 0]};
	const pre = lis(k01(t, T_FLY - 0.2, T_FLY + 0.04)), a = !vol ? mixAng(marche, air, pre) : u < 1 ? mixAng(air, SIT, lis(k01(u, 0.5, 1))) : SIT;
	return {nom: "Boulanger", t, ...(wet ? BOUL_T : BOUL_SEC), pos: [x, y, PLACE_Z + 0.2], lacet, a, parties: !vol ? (pre > 0 ? [] : VIF.marche) : u < 1 ? [] : VIF.assis,
		expr: wet ? ([[T_REC, "choque"], [M(3, "Trempé") + 0.2, "malheureux"]] as never) : "determine", regard: [0.2, 0.2], humeur: wet ? "tendu" : "joyeux"} as unknown as AcT;
};
/** Filet de gouttes en volume (sphères étirées, instanciées) qui tombent d'un point `p` de `h` unités : `n` gouttes, rayon `r`. */
const FilGouttes: React.FC<{p: V3; t: number; n?: number; r?: number; h?: number; ecart?: number}> = ({p, t, n = 8, r = 0.1, h = 2.2, ecart = 0.25}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({color: "#cfeeff", roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.88, emissive: "#6aa8c8", emissiveIntensity: 0.35}), n); m.frustumCulled = false; return m;}, [n]);
	const o = new THREE.Object3D();
	for (let i = 0; i < n; i++) {
		const u = (t * (0.85 + (i % 3) * 0.12) + (i * 0.381) % 1) % 1, g = i * 2.4;
		o.position.set(p[0] + Math.sin(g) * ecart, p[1] - u * u * h, p[2] + Math.cos(g * 1.3) * ecart);
		const sz = r * (0.55 + 0.45 * Math.min(1, u * 5)) * (1 - 0.6 * Math.max(0, u - 0.85) / 0.15);
		o.scale.set(sz, sz * (1.2 + 1.1 * u), sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
const Boulanger: React.FC<{t: number}> = ({t}) => {
	const {x, y, u} = BOUL_POS(t), wet = t >= T_REC - 0.01;
	const aterri = k01(t, T_LAND - 0.05, T_LAND + 0.6);
	return <>
		<Ac {...boulProps(t)} />
		{wet && <Gouttes p={[x, y + 3.9, PLACE_Z + 0.2]} t={t} n={18} k={1} r={0.9} />}
		{wet && u >= 1 && <FilGouttes p={[-47.0, 5.2, PLACE_Z + 0.5]} t={t} n={9} r={0.11} h={4.6} ecart={0.9} />}
		<mesh material={matUni("#a8844f", 1)} position={[-46.8, 0.03, PLACE_Z + 0.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.8 * aterri, 2.0 * aterri, 1]}><circleGeometry args={[1, 28]} /></mesh>
		<Eclaboussure p={[-40.3, 0.1, PLACE_Z]} age={t - T_FLY} r={4.4} haut={6.5} />
		<Eclaboussure p={[-46.6, 0.1, PLACE_Z + 0.3]} age={t - T_LAND} r={2.4} haut={2.6} />
		{t > T_FLY - 0.4 && t < T_FLY + 0.6 && <group position={[SX, 3.8, PLACE_Z]}><Membrane p={[0, 0, 0]} t={t} k={0.5 + 0.5 * lis(k01(t, T_FLY - 0.4, T_FLY))} /></group>}
	</>;
};
// ---------------------------------------------------------------- le maire qui plonge dans la paroi (plans 5a à 5c)
const T_DIVE = M(4, "deux");
/** Un poisson qui traverse le champ d'un côté à l'autre entre t0 et t0 + 0,9 s (devant la caméra, côté eau). */
const PoissonPasse: React.FC<{t: number; t0: number; x: number; y: number; z0: number; z1: number}> = ({t, t0, x, y, z0, z1}) => {
	const u = k01(t, t0, t0 + 0.9); if (u <= 0 || u >= 1) return null;
	return <group position={[x, y + 0.2 * sin(u * 9), mx(z0, z1, u)]} rotation={[0, z1 < z0 ? Math.PI : 0, 0]} scale={1.3}><mesh material={matUni("#ffb03a", 0.5)} scale={[0.3, 0.34, 0.85]}><sphereGeometry args={[1, 10, 8]} /></mesh>
		<mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.95]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.5, 0.05]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;
};
const MaireGag: React.FC<{t: number}> = ({t}) => {
	const u = lis(k01(t, T_DIVE - 0.12, T_DIVE + 0.3)), stuck = t >= T_DIVE - 0.12, walk = k01(t, L(4) - 0.05, T_DIVE - 0.12);
	const x = stuck ? SX - 0.2 : mx(-49.6, SX - 0.2, walk), batt = sin(t * 8.5), tH = Math.max(0, t - (T_DIVE - 0.1));
	const a: Angles4 = stuck ? {racine: [2.7 * u, 100 * u, 0], taille: [-6 * u, 0, 0], cou: [-20 * u, 0, 0], brasD: [88, 14, 4, 0, 0], brasG: [84, -14, 4, 0, 0],
		jambeD: [-16 + 14 * batt * u, 8, 0, 4], jambeG: [18 - 14 * batt * u, 26, 0, 4]} : {...marcheDe(t, 0.2, 0.8), brasD: [70, 10, 8, 0, 0], brasG: [66, -10, 8, 0, 0], taille: [6, 0, 0]};
	return <>
		<Ac nom="Maire" t={t} {...(stuck ? MAIRE_COINCE : MAIRE)} pos={[x, -1.8 * u, MAIRE_Z]} lacet={90} parties={stuck ? [] : VIF.marche} a={a} expr="colere" regard={[0, 0]} humeur="tendu" />
		{stuck && <group position={[SX - 1.2 - 1.9 * Math.min(1, tH * 1.6), Math.max(0.42, 5.6 - 30 * tH * tH + 4 * tH), MAIRE_Z - 0.4 - 1.4 * Math.min(1, tH * 1.6)]} rotation={[0.5 * Math.min(1, tH * 2), 0.6 + 3 * tH, 2.2 * Math.min(1, tH * 1.5)]}><ChapeauMelon c="#26222c" /></group>}
		{stuck && <Bulles sources={[[SX + 1.0, 2.2, MAIRE_Z + 0.3], [SX + 1.2, 2.6, MAIRE_Z - 0.3], [SX + 0.8, 3.2, MAIRE_Z]]} t={t} n={12} haut={4} taille={0.12} />}
	</>;
};
// ---------------------------------------------------------------- le pompier de l'eau, la main dans la pince du homard (plans 6a à 6c)
const HZ = 9.3;
/** Le homard marche à 2,6 u/s (même vitesse que la marche du pompier) et passe le plan du mur (x = −40) à « homard » + 0,5 s. */
const hom = (t: number): {p: V3; bob: number} => ({p: [-40 - 2.6 * (t - 28.0), 0.38 + 0.05 * Math.abs(sin(t * 8)), HZ], bob: 0});
/** Pointe de la pince gauche du homard (côté −z : le pompier marche de ce côté, sa main gauche dedans). */
const pinceHomard = (HOMp: V3): THREE.Vector3 => {
	const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z), k = -1;
	const m = new THREE.Matrix4().multiply(T(...HOMp)).multiply(new THREE.Matrix4().makeRotationY(rad(HOM_L))).multiply(new THREE.Matrix4().makeScale(HOM_T, HOM_T, HOM_T))
		.multiply(T(k * 0.32, 0.55, 1.0)).multiply(new THREE.Matrix4().makeRotationY(rad(k * -22))).multiply(T(k * 0.6, 0.3, 1.5))
		.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rad(-8), rad(k * 8), 0)));
	return new THREE.Vector3(0, 0.16, 0.62).applyMatrix4(m);
};
const HOM_L = -90, HOM_T = 1.7;
let POMP_BEST: number[] | null = null;
const PompierHomard: React.FC<{t: number; joie?: boolean}> = ({t, joie}) => {
	const {p: HP} = hom(t), T = pinceHomard(HP);
	const jam = marcheDe(t, 0.1, 1.0);
	const base: AcT = {nom: "Pomp", t, ...eau(pompier(1)), pos: [0, 0.1, 0], lacet: -90, a: {...jam, brasD: [10, 8, 14], taille: [26, 0, 9], cou: [-38, 8, 0]}, parties: VIF.marche, expr: "determine", regard: [-0.3, 0], humeur: "tendu"} as unknown as AcT;
	if (!POMP_BEST) {
		POMP_BEST = [30, 8, 10]; let be = 1e9;
		for (let a1 = 0; a1 <= 100; a1 += 5) for (const b1 of [-10, 0, 10, 20, 30]) for (const c1 of [0, 14, 28, 45, 70]) {
			const h = palmeDe({...base, a: {...base.a, brasG: [a1, b1, c1, 0, 0]} as Angles4}, 1);
			const e = Math.abs(h.y - T.y) * 3 + Math.max(0, 0.6 - h.z) * 2 + Math.max(0, h.z - 1.3) * 2 + Math.abs(h.x + 0.3) * 0.5; if (e < be) {be = e; POMP_BEST = [a1, b1, c1];}
		}
	}
	const q0: AcT = {...base, a: {...base.a, brasG: [POMP_BEST[0], POMP_BEST[1], POMP_BEST[2], 0, 0]} as Angles4};
	// le pompier marche à HZ − 2,7 ; le homard se cale sur SA paume (translation dans le plan du sol seulement) : aucune IK qui échoue
	const h = palmeDe(q0, 1), pf: AcT = {...q0, pos: [T.x - h.x, 0.1 + 0.04 * Math.abs(sin(t * 8 + 1)), HZ - 2.7]};
	const P0 = palmeDe(pf, 1), HP2: V3 = [HP[0] + (P0.x - T.x), HP[1], HP[2] + (P0.z - T.z)], pp = pf.pos as V3;
	// v5 : la paume est posée PAR IK sur la pointe de la pince déplacée (avant : 0,43 au-dessus, et le contrôle mesurait l'ancienne pince)
	const T2 = pinceHomard(HP2), pf2 = tendre({...pf, tenus: ["brasG"]} as AcT, 1, T2), P = palmeDe(pf2, 1);
	if ((getInputProps() as {controle?: boolean}).controle) {
		// contact : distance (plan xz) de la racine du pompier à l'axe du corps du homard (z local −1,8 … 1,5), rayon du corps 0,85 + pattes 1,46 ; pompier : rayon 1,0
		const c = Math.cos(rad(HOM_L)), sn = Math.sin(rad(HOM_L)); let dmin = 1e9;
		for (let u = -1.8; u <= 1.5; u += 0.1) {const wx = HP2[0] + HOM_T * u * sn, wz = HP2[2] + HOM_T * u * c; dmin = Math.min(dmin, Math.hypot(pp[0] - wx, pp[2] - wz));}
		console.warn("CONTACT " + JSON.stringify({plan: CUR, t: +t.toFixed(2), pompier: [+pp[0].toFixed(2), +pp[2].toFixed(2)], homard: [+HP2[0].toFixed(2), +HP2[2].toFixed(2)], dRacineAxe: +dmin.toFixed(2), jeuPattes: +(dmin - 1.0 - 1.46).toFixed(2), jeuCorps: +(dmin - 1.0 - 0.85).toFixed(2), mainPince: +Math.hypot(P.x - T2.x, P.y - T2.y, P.z - T2.z).toFixed(3), dy: +(P.y - T2.y).toFixed(2)}));
	}
	return <><Homard p={HP2} lacet={HOM_L} t={t} taille={HOM_T} blase={joie ? 0 : 0.9} /><Ac {...pf2} expr={joie ? "sourire" : "determine"} /></>;
};

// ---------------------------------------------------------------- la classe (plans 8a à 9c) : Léo et Nina à deux pupitres collés, mains jointes sur la jonction
const LEO_C = {...LEO_AIR};
const NINA_C: Tenue4 = {...NINA, flotte: 0.1, jupeFlotte: 0.6, extraTete: hh(F4, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.1}))};
let DEP_L: number[] | null = null, DEP_N: number[] | null = null;
const affine = (q: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {for (let i = 0; i < 12 && palmeDe(q, cote).distanceTo(T) > 0.004; i++) q = tendre1(q, cote, T); return q;};
const tendreDe = (f: AcT, cote: 1 | -1, T: THREE.Vector3, cache: number[] | null, set: (d: number[]) => void): AcT => {
	if (cache) return affine(tendre({...f, a: {...f.a, [cote < 0 ? "brasD" : "brasG"]: [cache[0], cache[1], cache[2], 0, 0]} as Angles4}, cote, T), cote, T);
	let best: AcT | null = null, be = 1e9, bd = DEP[0];
	for (const d of DEP) {const dd = cote < 0 ? [d[0], -d[1], d[2]] : d; const q = tendre({...f, a: {...f.a, [cote < 0 ? "brasD" : "brasG"]: [dd[0], dd[1], dd[2], 0, 0]} as Angles4}, cote, T), e = palmeDe(q, cote).distanceTo(T); if (e < be) {be = e; best = q; bd = dd;}}
	set(bd); return affine(best!, cote, T);
};
const BAC_X = -1.0, BAC_Y = 5.35;
const texBac = (k: number) => toile(`bac4-${k}`, 512, 200, (g) => {
	g.clearRect(0, 0, 512, 200); g.save(); g.beginPath(); g.rect(0, 0, 512 * k / 20, 200); g.clip();
	g.font = '900 150px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
	g.fillStyle = "rgba(248,246,236,0.96)"; g.fillText("BAC ?", 256, 104); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; g.strokeText("BAC ?", 258, 106); g.restore();
});
const MaitresseMain: React.FC<{t: number}> = ({t}) => {
	const w = k01(t, 33.35 + DT, 34.3 + DT), pt = lis(k01(t, 34.5 + DT, 34.8 + DT)), x = mx(BAC_X - 1.4, BAC_X + 1.4, w), y = 5.3 + 0.12 * sin(t * 11) * (1 - pt) - 0.3 * pt;
	const kk = Math.round(w * 20);
	return <group>
		<pointLight position={[-1, 6.8, -8.2]} color="#fff0d8" intensity={34} distance={10} decay={2} />
		{kk > 0 && <mesh position={[BAC_X, BAC_Y, -9.69]}><planeGeometry args={[2.9, 1.14]} /><meshBasicMaterial map={texBac(kk)} transparent toneMapped={false} /></mesh>}
		<group position={[x, y, -9.3]} rotation={[0, -0.9 * pt, 0]}>
			<mesh material={matUni("#2a4a7a", 0.85)} position={[0.95, 0.5, 0.5]} rotation={[0.3, -0.5, -1.18]}><cylinderGeometry args={[0.40, 0.27, 2.2, 10]} /></mesh>
			<mesh material={matUni("#e8dcc8", 0.85)} position={[-0.04, 0.1, 0.06]} rotation={[0.3, -0.5, -1.18]}><cylinderGeometry args={[0.29, 0.29, 0.14, 10]} /></mesh>
			<mesh material={matUni("#f0c4a0", 0.8)} position={[-0.02, 0, 0]}><boxGeometry args={[0.46, 0.34, 0.52]} /></mesh>
			<mesh material={matUni("#f4f2ea", 0.9)} position={[-0.1, 0.02, -0.38]} rotation={[Math.PI / 2, 0, 0.4]}><cylinderGeometry args={[0.06, 0.06, 0.6, 8]} /></mesh>
		</group>
	</group>;
};
const JouesN: React.FC<{k: number}> = ({k}) => k < 0.02 ? null : <>{[-1, 1].map((q) => <mesh key={q} material={matUni("#f4c8a8", 0.8)} position={[q * 0.44, -0.26, 0.36]} scale={[k, k * 0.95, k * 0.9]}><sphereGeometry args={[0.2, 14, 10]} /></mesh>)}</>;
const ninaC = (k: number): Tenue4 => ({...NINA_C, extraTete: hh(F4, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.1}), hh(JouesN, {k}))});
const Classe: React.FC<{t: number}> = ({t}) => {
	const siege = (x: number, rang: number): V3 => [x, 0, rang + ASSISE_PUPITRE[2]];
	const T_RIRE = M(8, "oui") + 0.08, tourne = lis(k01(t, M(8, "se", 0, 0) + 0.3, M(8, "tenir") + 0.2)), rire = lis(k01(t, T_RIRE, T_RIRE + 0.25)) * (1 - lis(k01(t, T_RIRE + 1.3, T_RIRE + 1.8)));
	const etouffe = lis(k01(t, M(7, "Sinon"), M(7, "noie"))) * (1 - lis(k01(t, LG[7].fin + 0.2, LG[7].fin + 0.7)));
		const nod = Math.sin(Math.PI * k01(t, M(8, "oui") - 0.1, M(8, "oui") + 0.5)), gene = lis(k01(t, M(8, "Nina") - 0.1, M(8, "oui")));
	const kid = (i: number, x: number, r: number, g: number, genre: "garcon" | "fille") => {
		const dx = -x, dz = -0.25 - (r + 1.45), Lt = Math.atan2(dx, dz) * 180 / Math.PI;
		let dl = ((Lt - 180 + 540) % 360) - 180; const lac = 180 + dl * 0.7 * tourne;
		return <Ac key={i} nom={"El" + i} t={t} {...kidT(g, genre)} pos={siege(x, r)} lacet={lac} a={{...pose("assis", t + i * 0.37), cou: [4, (i % 5 - 2) * 3, 0], taille: [-4 * rire + (-5 + 4 * Math.abs(sin(t * 15 + i))) * rire, 0, 0]}} parties={VIF.assis} expr={(rire > 0.3 ? "rire" : i % 3 ? "neutre" : "sourire") as never} regard={[0, -0.1]} humeur="attentif" />;
	};
	const L0 = {nom: "Leo", t, ...LEO_C, pos: siege(1.4, -1.7), lacet: 180, a: {...pose("assis", t), cou: [4 + 3 * gene, -6 * gene, 0]}, parties: VIF.assis,
		expr: [[0, "sourire"], [M(8, "Nina") - 0.1, "gene"]] as never, regard: [0, -0.1], humeur: "attentif"} as unknown as AcT;
	const N0 = {nom: "Nina", t, ...ninaC(etouffe), pos: siege(-1.4, -1.7), lacet: 180, a: {...pose("assis", t), cou: [4 + 12 * nod, 4 * nod, 0]}, parties: VIF.assis,
		expr: [[0, "sourire"], [M(7, "Sinon") - 0.05, "surpris"], [LG[7].fin + 0.3, "sourire"], [M(8, "Nina") - 0.2, "determine"]] as never, regard: [0, -0.1], humeur: "attentif"} as unknown as AcT;
	const TL = new THREE.Vector3(-0.022, 2.96, -1.73), TN = new THREE.Vector3(0.022, 2.98, -1.71);
	const nt = tendreDe(N0, -1, TN, DEP_N, (d) => {DEP_N = d;}), lt0 = tendreDe(L0, 1, TL, DEP_L, (d) => {DEP_L = d;});
	return <><DehorsClasse t={t} /><group position={CL} rotation={[0, Math.PI / 2, 0]}>
		<SalleClasse />
		{PU_RANGS.flatMap((r, ri) => [-7, -4.2, -1.4, 1.4, 4.2, 7].map((x, xi) => <Pupitre key={`${ri}-${xi}`} p={[x, 0, r]} graine={ri * 7 + xi} objets={ri === 1 && (xi === 2 || xi === 3) ? [] : ["cahier"]} />))}
		{ELEVES.map(([x, r, g, genre], i) => kid(i, x, r, g, genre))}
		<Ac {...lt0} /><Ac {...nt} />
		<Gouttes p={[-1.4, 4.7, -1.7 + 1.45]} t={t} n={10} k={0.8} r={0.7} />
		{t > M(7, "noie") - 0.1 && t < L(7).valueOf() + 99 && <BullesVoix de={[-1.55, 3.95, -0.85]} dir={[-0.9, 0.35, -0.5]} t={t} t0={M(7, "noie") - 0.05} t1={LG[7].fin} taux={9} vit={0.9} vie={1.5} taille={0.09} />}
		<MaitresseMain t={t} />
	</group></>;
};
const kidT = (g: number, genre?: "garcon" | "fille"): Tenue4 => ({...figurantVille(g, "sable", genre ? {genre} : {}), taille: 1.0} as Tenue4);
// ---------------------------------------------------------------- l'école sous l'eau (plans 10a à 10c) : copie de la partie 2, en pleine lumière du matin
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
const LEO_EAU: Tenue4 = {...LEO, flotte: 1.1, extraBuste: hh(F4, null, hh(Cartable, {c: "#7a4826"}), hh(FoulardFlotte))};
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
const BEBES = Array.from({length: 3}, (_, i) => ({...figurantVille(60 + i * 2, "eau"), taille: 0.62, flotte: 1.4} as Tenue4));
const MAITRESSE: Tenue4 = {...figurantVille(77, "eau", {genre: "fille"}), taille: 1.0, flotte: 0.9};
const nage = (t: number, pitch = 28, ph = 0): Angles4 => ({cou: [-0.6 * pitch, 4 * sin(t * 1.3 + ph), 0], racine: [0, pitch + 4 * sin(t * 2.2 + ph), 3 * sin(t * 1.7 + ph)], jambeD: [-10 + 22 * sin(t * 5 + ph), 12], jambeG: [-10 - 22 * sin(t * 5 + ph), 12], taille: [4, 0, 4 * sin(t * 1.3 + ph)]});
const EAU_LIEU = {panneau: false, barrieres: false, lanterne: 0} as Partial<PropsMurEau>;
const EAU_ECL: Partial<Eclairage4Props> = {face: {c: "#fff6ec", i: 5.6, az: 0, el: 8}, hemi: ["#b4e8f4", "#4a8aa8", 1.4], soleil: {c: "#fffaf0", i: 5.0, dir: [-3, 30, 6]}};
const T_COULE = M(9, "coule"), T_AIDE = M(9, "bébés");
const EcoleEau: React.FC<{t: number}> = ({t}) => {
	const sink = lis(k01(t, T_COULE - 0.15, T_COULE + 0.55)) * (1 - lis(k01(t, T_AIDE + 0.15, T_AIDE + 0.7)));
	const lz = -51.6 + 0.4 * sin(t * 0.8), ly = 3.3 - 2.4 * sink + 0.16 * sin(t * 1.9) + 1.0 * lis(k01(t, T_AIDE + 0.2, T_AIDE + 0.9));
	return <>
		<EcoleFront p={[12.2, 0, -52]} />
		<Ac nom="Maitresse" t={t} {...MAITRESSE} pos={[10.8, 0, -48.6]} lacet={-90} a={{brasD: [100, 30, 40], brasG: [20, 10]}} expr="sourire" humeur="joyeux" />
		<Couple cl={-1} cf={1}
			l={{nom: "Nina", t, ...NINA_V, pos: [8.9, 2.5 + 0.1 * sin(t * 1.4), lz], lacet: 0, a: {...nage(t, 24, 1.7), brasD: [4, 19, 4, 0, 0], brasG: [24, 46, 8]}, parties: VIF.haut, expr: "sourire", regard: [0.2, 0.2]} as AcT}
			f={{nom: "Leo", t, ...LEO_EAU, pos: [5.3, ly, lz], lacet: 0, a: {...nage(t, 24 - 14 * sink, 0), brasG: [4, 19, 4, 0, 0], brasD: [24 + 40 * sink, 46, 8]}, parties: VIF.haut, expr: [[0, "inquiet"], [T_AIDE, "joie"]] as never, regard: [0.2, 0.2]} as AcT} />
		{BEBES.map((b, i) => {
			const aide = i >= 1, ka = lis(k01(t, T_AIDE - 0.3, T_AIDE + 0.25));
			const pos: V3 = aide ? [mx(1.0 + i * 1.4, i === 1 ? 3.7 : 6.9, ka), Math.max(0.8, mx(3.4 + i * 0.6, ly - 1.9 + (i === 1 ? 0.15 : 0), ka)), mx(-56.0, lz + 0.4, ka)]
				: [9.0 + [0, 1.8, 3.6, 0, 0, 5.4][i] - 1.1 * (t - 38.2), 3.6 + (i % 3) * 0.85 + 0.3 * sin(t * 1.6 + i), -58.6 + [0, 1.7, 3.4, 0, 0, 5.8][i] + 0.15 * sin(t * 0.9 + i * 1.7)];
			const bat = 12 * sin(t * 7 + i);
			return <Ac key={i} nom={"Bebe" + i} t={t} {...b} pos={pos} lacet={aide ? mx(56, 56, ka) : 56} tenus={["brasD", "brasG"]} a={{...nage(t, aide ? mx(70, 8, ka) : 70, i), brasD: aide ? [mx(150, 172, ka) + bat * (1 - ka), 10, 6] : [150 + bat, 18, 10], brasG: aide ? [mx(150, 172, ka) - bat * (1 - ka), -10, 6] : [150 - bat, -18, 10]}} parties={VIF.haut} expr={aide ? "determine" : "joie"} vif={1.6} />;
		})}
		<Bulles sources={[[5.2, ly + 3, lz + 0.5], [7.6, 3, lz]]} t={t} n={6} haut={4} taille={0.07} />
	</>;
};
// ---------------------------------------------------------------- la date du rocher : fondu de deux états
const DalleDate2: React.FC<{etat: number; etat2?: number; u?: number}> = ({etat, etat2, u = 0}) => {
	const m = useMemo(() => [etat, etat2 ?? etat].map((e, k) => new THREE.MeshStandardMaterial({map: dateTex(e), bumpMap: dateTex(e, true), bumpScale: 0.9, transparent: k === 1, roughness: 0.95, depthWrite: k === 0, polygonOffset: true, polygonOffsetFactor: -4 - k})), [etat, etat2]);
	m[1].opacity = etat2 ? u : 0;
	return <group position={[CX - 0.5, 0, CZZ]} rotation={[0, -Math.PI / 2, 0]}>
		<SableFin c={[0, 0, 0]} w={5} />
		<mesh material={matUni("#c2a982", 1)} position={[0, 0.025, 0]} rotation={[0, 0, 0.03]} receiveShadow castShadow><boxGeometry args={[0.95, 0.05, 0.36]} /></mesh>
		<mesh position={[0, 0.0565, 0]} rotation={[-Math.PI / 2, 0, 0.03]} renderOrder={5} material={m[0]} receiveShadow><planeGeometry args={[0.94, 0.294]} /></mesh>
		{etat2 && u > 0.001 && <mesh position={[0, 0.0575, 0]} rotation={[-Math.PI / 2, 0, 0.03]} renderOrder={6} material={m[1]}><planeGeometry args={[0.94, 0.294]} /></mesh>}
		<mesh material={matUni("#d2a972", 1)} position={[-0.52, 0.008, -0.16]} scale={[0.1, 0.02, 0.08]} receiveShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
	</group>;
};
/** Gravure du grand cœur (comme texCoeur de LieuMurEau, mais « 1526 » juste sous le cœur, loin du petit cœur L + N). */
const texCoeur4 = () => toile("coeur4-1526", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); g.lineJoin = "round"; g.lineCap = "round";
	const coeur = () => {g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.closePath();};
	const grave = (f: () => void, ep: number) => {
		g.save(); g.translate(-3, -3); g.lineWidth = ep + 6; g.strokeStyle = "rgba(236,224,200,0.75)"; f(); g.stroke(); g.restore();
		g.save(); g.lineWidth = ep; g.strokeStyle = "rgba(48,40,34,0.92)"; f(); g.stroke(); g.restore();
		g.save(); g.translate(2, 2); g.lineWidth = ep * 0.4; g.strokeStyle = "rgba(20,16,14,0.9)"; f(); g.stroke(); g.restore();
	};
	grave(coeur, 13);
	g.font = '900 96px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	for (const [l, x] of [["A", 196], ["M", 318]] as [string, number][]) {g.save(); g.globalAlpha = 0.33; g.fillStyle = "#3a3028"; g.fillText(l, x, 245); g.restore();}
	g.fillStyle = "rgba(40,32,26,0.6)"; g.font = '900 54px Georgia, serif'; g.fillText("+", 256, 245);
	for (let i = 0; i < 40; i++) {g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.ellipse(150 + ((i * 37) % 220), 200 + ((i * 53) % 90), 6 + ((i % 5) * 4), 4 + (i % 3) * 3, i, 0, 7); g.fill(); g.restore();}
	g.font = '900 74px Georgia, serif';
	g.save(); g.translate(-3, -3); g.fillStyle = "rgba(236,224,200,0.7)"; g.fillText("1526", 256, 436); g.restore();
	g.fillStyle = "rgba(40,32,26,0.95)"; g.fillText("1526", 256, 436);
});
const CoeurDate2: React.FC<{etat: number; etat2?: number; u?: number}> = ({etat, etat2, u}) => {
	const tex = useMemo(() => ({vieux: texCoeur4(), ln: toile("coeur-ln", 512, 512, (g) => {dessineCoeur(g, "L", "N", true, 15); g.save(); g.lineJoin = "round"; g.strokeStyle = "#f2e2b8"; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.stroke(); g.restore();})}), []);
	const mat = (map: THREE.Texture) => <meshStandardMaterial map={map} transparent roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />;
	return <group>
		<mesh position={[CX, CY, CZZ]} rotation={[0, -Math.PI / 2, 0]} renderOrder={3}><planeGeometry args={[1.0, 1.0]} />{mat(tex.vieux)}</mesh>
		<mesh position={[CX - 0.004, CY - 0.64, CZZ]} rotation={[0, -Math.PI / 2, 0]} renderOrder={5}><planeGeometry args={[0.52, 0.52]} />{mat(tex.ln)}</mesh>
		<DalleDate2 etat={etat} etat2={etat2} u={u} />
	</group>;
};
/** Poussière de pierre : quelques grains fins et clairs qui tombent de la gravure (`k` 0…1 = quantité). */
const PoussierePierre: React.FC<{t: number; k: number}> = ({t, k}) => <>
	{Array.from({length: 12}, (_, i) => {const u = ((t * (0.35 + (i % 4) * 0.08) + i * 0.231) % 1), on = i < 12 * k;
		return <mesh key={i} material={matLumi("#f2e6cc", 0.25)} position={[CX - 0.5 + 0.04 * Math.sin(i * 3.1), 0.2 - 0.18 * u * u, CZZ - 0.26 + (i * 0.049) % 0.45]} scale={on ? 0.0045 + 0.0018 * (i % 3) : 0}><sphereGeometry args={[1, 6, 5]} /></mesh>;})}
</>;

// ---------------------------------------------------------------- plans
const FRAIS: Partial<Eclairage4Props> = {soleil: {c: "#eaf0ff", i: 4.6, dir: [-14, 14, 10]}, face: {c: "#f4f0ff", i: 4.6, az: 0, el: 8}, hemi: ["#b0c4f0", "#c8b8a0", 1.4]};
const FRAIS2: Partial<Eclairage4Props> = {soleil: {c: "#fff2e0", i: 4.1, dir: [-8, 9, 14]}, face: {c: "#fff4e8", i: 4.4, az: 0, el: 8}, hemi: ["#a8bcec", "#d0b8a0", 1.3]};
const ROCHER_VUE = {de: [-2.95, 1.55, CZZ + 0.5] as V3, vers: [CX - 0.45, 0.28, CZZ + 0.05] as V3, fov: 62, flou: 1};
const ECL_DATE: Partial<Eclairage4Props> = {soleil: {c: "#f2f2ff", i: 5.0, dir: [-6, 9, 3]}, face: {c: "#fff4e8", i: 3.0, az: 0, el: 8}, hemi: ["#b8c8f0", "#d0b890", 1.25]};
const FRAIS3: Partial<Eclairage4Props> = {soleil: {c: "#fff0d8", i: 4.8, dir: [-6, 7, 16]}, face: {c: "#fff4e8", i: 4.4, az: 0, el: 8}, hemi: ["#c8c0a8", "#d8b890", 1.4]};
const RASANT: Partial<Eclairage4Props> = {soleil: {c: "#fff0dc", i: 5.2, dir: [-14, 3.2, 3]}, face: {c: "#f4f0ff", i: 2.6, az: 0, el: 8}, hemi: ["#b0c4f0", "#c8b8a0", 0.9]};
const ROCHER = {lum: "sable" as const, ecl: FRAIS, lieu: {panneau: false, sansCoeur: true} as Partial<PropsMurEau>, sujet: [CX - 0.3, 0.4, CZZ] as V3, rayon: 2};
const FS4 = Array.from({length: 8}, (_, i) => figurantVille(7 + i * 5, "sable", i % 3 === 1 ? {genre: "fille"} : {}));
const FE4 = Array.from({length: 8}, (_, i) => ({...figurantVille(9 + i * 5, "eau", i % 3 === 0 ? {genre: "fille"} : {}), flotte: 1.2} as Tenue4));
const CROWD: [number, number, number][] = [[-49.6, 13.6, 0], [-47.6, 15.2, 1], [-51.2, 10.4, 2], [-52.6, 14.8, 3], [-50.4, 0.8, 4], [-48.6, -1.2, 5], [-52.2, 3.4, 6], [-53.0, 8.6, 7]];
const FoulePlace: React.FC<{t: number; expr?: string; lac?: number; sans?: number[]; haut?: number}> = ({t, expr = "choque", lac = 90, sans = [], haut = 0}) => <>
	{CROWD.map(([x, z, f], i) => sans.includes(i) ? null : <Ac key={i} nom={"Foule" + i} t={t} {...FS4[f]} pos={[x, 0, z]} lacet={lac + 8 * sin(i * 2.3)} a={{brasD: [10 + 4 * sin(t * 1.1 + i), 8], brasG: [12, 8], cou: [-haut * 24, 0, 0], taille: [i % 2 ? 3 * sin(t * 2 + i) : 0, 0, 0]}} expr={(i % 3 === 0 ? expr : i % 3 === 1 ? "surpris" : expr) as never} regard={[0, haut * 0.5]} vif={1.0} />)}
</>;
type Plan4 = Plan;
// ================================================================ lignes 13 à 23 (fabricant 2) : papi, la date lue, la porte, Nina, sa mère
const ZN = 8.0;                                          // z de la paroi où Léo et Nina se retrouvent (à côté de l'arche, jamais dessous)
const NZX = -37.4;                                       // Nina côté eau (2d : -37,2)
const DZ = ZN + 7.0;                                     // décalage de la scène de la mère (écrite à z = -7 dans la partie 3)
const T_MERE0 = 71.0 + DT;                                    // les cartons montent depuis cet instant
const BRAS_DOS: Angles4 = {brasD: [-40, 8, 12, 0, 0], brasG: [-40, 8, 12, 0, 0]};
const nW = (t: number, o: Partial<AcT> = {}): AcT => nP(t, merge({nom: "Nina", t, pos: [NZX, 0.1 + 0.1 * sin(t * 1.2), ZN], a: {...BRAS_DOS, cou: [14, 0, 0], taille: [-3, 0, 0]}, expr: "triste", regard: [-0.2, -0.8]} as unknown as AcT, o));
const lW = (t: number, o: Partial<AcT> = {}): AcT => lP(t, merge({nom: "Leo", t, pos: [LPX, 0, ZN], a: {brasG: [8, 8, 14], brasD: [8, 8, 14]}, expr: "peur", regard: [0.8, 0.1]} as unknown as AcT, o));
const PLB = {lum: "sable" as const, ecl: ARCHE_ECL, lieu: {panneau: false, sansPalmiers: true} as Partial<PropsMurEau>};
const ZONE_D = {lum: "sable" as const, ecl: FRAIS, lieu: {panneau: false, barrieres: true, sansPalmiers: true} as Partial<PropsMurEau>};
// ---- 13 : papi fait le grand tour par les dunes
const PAPI_X = -26.5;
const papiZ = (t: number) => -157 - 2.65 * (t - (L(12) - 0.05));
const T_MAINP = L(12) + 0.3;
let FIST: number[] | null = null;
const PAPI_PEND: number[] = (getInputProps() as {ppend?: number[]}).ppend ?? [-16, 4, 6];
const PAPI_SW: number = (getInputProps() as {psw?: number}).psw ?? 1;
const PAPI_COL: number[] = (getInputProps() as {pcol?: number[]}).pcol ?? [6, 2, 128, 0, 0];
const PapiDunes: React.FC<{t: number}> = ({t}) => {
	const kc = lis(k01(t, T_MAINP, T_MAINP + 0.5)), sw = marcheDe(t, 0.3, 1.0);
	const base: AcT = {nom: "Papi", t, ...papiColl(0.55), pos: [PAPI_X, 0, 0], lacet: 180, a: {...sw, taille: [0, 0, 0], cou: [-2, 10, 0], brasG: [6 + 10 * sin(t * 5.6), 6, 8, 0, 0]}, parties: ["cou"] as Partie[], expr: "triste", regard: [0.5, -0.35], humeur: "triste"} as unknown as AcT;
	if (!FIST) {
		const T = new THREE.Vector3(PAPI_X + 0.05, 2.9, -0.5); let best: AcT | null = null, be = 1e9;
		for (const d of DEP) {const dd = [d[0], -d[1], d[2]]; const q = tendre({...base, a: {...base.a, brasD: [dd[0], dd[1], dd[2], 0, 0]} as Angles4}, -1, T), P = palmeDe(q, -1), e = P.distanceTo(T) + 0.004 * Math.abs((q.a!.brasD as unknown as number[])[1]) + 0.002 * Math.max(0, (q.a!.brasD as unknown as number[])[0] - 60); if (e < be) {be = e; best = q;}}
		FIST = best!.a!.brasD as unknown as number[];
	}
	// v7 : le bras côté caméra (gauche) pend et balance avec le pas ; c'est le bras droit, côté opposé, qui monte au col.
	const col = mixA([8, 8, 14, 0, 0], PAPI_COL, kc), pend = [PAPI_PEND[0] + 10 * sin(t * 5.6), PAPI_PEND[1], PAPI_PEND[2], 0, 0];
	const bras = PAPI_SW ? {brasG: pend, brasD: col} : {brasG: col, brasD: pend};
	return <Ac {...base} pos={[PAPI_X, 0.08 * Math.abs(sin(t * 5.6)), papiZ(t)]} a={{...base.a, ...bras} as Angles4} tenus={["brasD", "brasG"]} />;
};
/** Piquets de bois et touffes d'herbe sèche le long du chemin de papi (premier plan et fond) : ils défilent pendant le travelling. */
const PIQUETS: [number, number, number][] = Array.from({length: 26}, (_, i) => [i % 2 ? PAPI_X - 4.4 : PAPI_X + 3.6, -150 - i * 1.15, i]);
const PiquetsDunes: React.FC = () => <group>
	{PIQUETS.map(([x, z, i]) => <group key={i} position={[x + 0.3 * sin(i * 2.1), 0, z + 0.4 * sin(i * 1.3)]}>
		{i % 4 < 2 ? <mesh material={matUni("#8a6a44", 0.9)} position={[0, 0.75, 0]} rotation={[0.05 * sin(i), 0, 0.08 * sin(i * 3)]} castShadow><boxGeometry args={[0.22, 1.5, 0.22]} /></mesh>
			: <mesh material={matUni("#b8a060", 1)} position={[0, 0.3, 0]} scale={[0.6, 0.6, 0.6]}><coneGeometry args={[0.8, 1.0, 6]} /></mesh>}
	</group>)}
</group>;
const LeoGuet: React.FC<{t: number}> = ({t}) => <Ac {...lP(t, {pos: [-4.7, 0, -160.6], lacet: 270, a: {...poser({...pose("unGenou", t, {sol: false})} as Angles4), cou: [0, 4, 0]}, parties: VIF.haut, expr: "triste", regard: [-0.6, 0.0], humeur: "triste"})} />;
// ---- 14 : Léo à genoux devant la dalle, il souffle le sable
const T_PLAT = new THREE.Vector3(-2.2, 0.3, CZZ + 0.3);
const LEO_SOUFFLE: Tenue4 = {...LEO_AIR, extraTete: JOUES};
const leoGenoux = (t: number): AcT => {
	const b = poser({...pose("unGenou", t, {sol: false}), taille: [52 + 2 * sin(t * 2.2), 0, 0], cou: [-34 + 4 * sin(t * 9), 0, 0]} as Angles4);
	return {nom: "Leo", t, ...LEO_SOUFFLE, pos: [-2.9, 0, CZZ + 1.7], lacet: 212, a: {...b, cou: [-34 + 4 * sin(t * 9), 34, 0], brasD: [40, 4, 30, 0, 0], brasG: [12, 8, 74, 0, 0]}, parties: VIF.haut, expr: "triste", regard: [0.0, -0.8], humeur: "attentif"} as unknown as AcT;
};
const SableSouffle: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => <>
	{Array.from({length: 30}, (_, i) => {const a = t - (t0 + (i / 30) * (t1 - t0)), u = a / 1.2, on = a > 0 && a < 1.2;
		return <mesh key={i} material={matUni(i % 2 ? "#e2bd86" : "#cfa66c", 1)} position={[-2.4 + 1.1 * u + 0.05 * sin(i * 3.7), 0.14 + 0.5 * u * (1 - u) + 0.04 * (i % 4), CZZ - 0.4 + ((i * 0.071) % 0.8) + 0.15 * u * sin(i)]} scale={on ? 0.016 + 0.01 * (i % 3) : 0}><sphereGeometry args={[1, 5, 4]} /></mesh>;})}
</>;
const T_LU = M(13, "lue");
const uDate = (t: number) => lis(k01(t, M(13, "matin") - 0.1, T_LU + 0.15));
// ---- 16 : Léo debout, les yeux qui s'agrandissent
const leoDebout = (t: number): AcT => lP(t, {pos: [-3.5, 0, CZZ + 0.3], lacet: 70, a: {brasG: [8, 8, 14], brasD: [8, 8, 14], cou: [8, 0, 0]}, expr: "inquiet" as never, ouverts: true, regard: [0.0, 0.0], humeur: "tendu"} as Partial<AcT>);
// ---- 17 : Léo court à la porte
const T17 = L(16) - 0.33, T17B = M(16, "Nina") - 0.04;
const leoCourse = (t: number) => {const u = k01(t, T17, T17B + 0.2), x = mx(-41.9, -41.6, u), z = mx(ZN + 9.6, ZN + 6.0, u);
	return {x, z, lacet: Math.atan2(mx(-41.9, -41.6, Math.min(1, u + 0.05)) - x, mx(ZN + 9.6, ZN + 6.0, Math.min(1, u + 0.05)) - z) * 180 / Math.PI};};
const LeoCourt: React.FC<{t: number}> = ({t}) => {const {x, z, lacet} = leoCourse(t);
	return <Ac nom="Leo" t={t} {...LEO_AIR} pos={[x, 0, z]} lacet={lacet} a={{...pose("courir", t - T17, {sol: true, vitesse: 1.45}), taille: [14, 0, 0]}} parties={VIF.marche} expr="peur" regard={[0, 0.1]} humeur="tendu" />;};
// ---- 20 et 21 : la mère de Nina et ses cartons qui flottent
/** Larmes-bulles de la mère (repère de `LarmesBulles`) + une bulle de plus qui naît puis reste posée (`nais` 0…1). */
const LarmesP4: React.FC<{nais?: number}> = ({nais = 0}) => <>
	<LarmesBulles />
	{nais > 0.001 && <group position={[0.31, -0.205, 0.31]}><mesh material={matUni("#cdeefa", 0.1)} scale={nais}><sphereGeometry args={[0.03, 14, 10]} /></mesh>
		<mesh material={matLumi("#ffffff", 1.0)} position={[-0.01 * nais, 0.011 * nais, 0.024 * nais]} scale={nais}><sphereGeometry args={[0.0075, 8, 6]} /></mesh></group>}
</>;
const mereT = (nais: number): Tenue4 => ({...MERE_V, extraTete: hh(LarmesP4, {nais})});
const T_PASSE = M(19, "flottaient") - 0.1;
const SceneMere: React.FC<{t: number; nais?: number; cou?: number; sansPasse?: boolean}> = ({t, nais = 0, cou = 10, sansPasse}) => {
	const mt = t - T_MERE0, up = 0.5 * Math.max(0, mt), sw = sin(t * 3.1);
	const u = k01(t, T_PASSE, T_PASSE + 0.8);
	return <>
		<group position={[0, 0, DZ]}>
			<MaisonCorail p={MAISON_P} />
			<mesh material={matUni("#78aeb0", 0.9)} position={[SX + 8, 0.085, 12]} receiveShadow><boxGeometry args={[18, 0.05, 30]} /></mesh>
			{CARTONS.map(([x, y, z, g], i) => <group key={i} position={[x, y + up + 0.25 * sin(t * 0.6 + g), z]} rotation={[0.35 * sin(t * 0.35 + g), t * 0.12 + g * 1.7, 0.3 * sin(t * 0.3 + g * 2)]} scale={0.62}><CartonDemenagement graine={g} ouvert={0.3} /></group>)}
			<group position={[-33.5, 2.7 + 0.04 * sin(t * 1.3), -7.0]} rotation={[0, 1.57, 0]} scale={0.55}><CartonDemenagement graine={7} ouvert={0.05} /></group>
			<group position={[-33.2, 3.5, -6.1]} rotation={[0.3, 0.9, 0]} scale={0.9}><RouleauScotch deroule={0.5 + 0.3 * sin(t * 1.4)} /></group>
			<Bulles sources={[[-29, 0.3, -6.4], [-31, 0.3, -11], [-28, 0.3, -4]]} t={t} n={14} haut={9} taille={0.07} />
		</group>
		{!sansPasse && u > 0 && u < 1 && <group position={[mx(-36.9, -36.5, u), mx(3.0, 5.6, u), mx(ZN + 5.4, ZN + 3.4, u)]} rotation={[0.3 * sin(t * 4), 0.4 + 1.8 * u, 0.5 * u]} scale={0.7}><CartonDemenagement graine={3} ouvert={0.2} /></group>}
		<Ac nom="MereC" t={t} {...mereT(nais)} parties={VIF.haut} pos={[-32.0, 0.1, ZN]} lacet={270} a={{brasD: [46 + 7 * sw, 12, 44, 0, 0], brasG: [36, -6, 36, 0, 0], taille: [8, 0, 0], cou: [cou, 0, 3]}} expr="triste" regard={[0.4, -0.5]} humeur="triste" />
	</>;
};
const ParoleN: React.FC<{t: number}> = ({t}) => <ParoleNina t={t} bouche={[NZX - 0.62, 3.95, ZN - 0.1]} />;
// ---- 22 : la paume de Léo à plat sur la paroi (même calcul que CoupleMur : la paume est calée sur le plan x = SX)
const TORS = (getInputProps() as {tors?: number}).tors ?? 80;
const PAUME_Y = (getInputProps() as {py?: number}).py ?? 4.5, PAUME_DZ = (getInputProps() as {pdz?: number}).pdz ?? -1.5;
let PAUME_A: number[] | null = null;
const leoMain = (t: number): AcT => {
	const k = lis(k01(t, L(21) - 0.2, L(21) + 0.5));
	const mk = (b: number[]) => lW(t, {qui: "narr", ampl: 0.12, parties: ["cou"] as Partie[], tenus: ["brasG"], a: {brasG: b as never, cou: [4, -6, 0]}, expr: [[0, "peur"], [M(21, "vingt-quatre") - 0.1, "triste"]] as never} as Partial<AcT>);
	// v5 : la paume monte À CÔTÉ du visage (pas devant) : IK une fois (repereMain4), puis le corps est recalé pour que la paume touche le plan x = SX
	if (!PAUME_A) {const q = tendre(mk([70, 40, 60, TORS, -20, 0]), 1, new THREE.Vector3(SX + 0.6, PAUME_Y, ZN + PAUME_DZ)); PAUME_A = (q.a!.brasG as unknown as number[]).slice();}
	const fin = PAUME_A, rest = [8, 8, 14, 0, 0, 0];
	const pa = palmeDe(mk(fin), 1), P0 = mk(fin).pos as V3;
	return {...mk(rest.map((v, i) => mx(v, fin[i] ?? 0, k))), pos: [P0[0] + (SX - pa.x), P0[1], P0[2]]} as AcT;
};
const leoSouffle = (t: number, o: Partial<AcT> = {}): AcT => lW(t, {qui: "narr", a: {taille: [14 + 3.5 * sin(t * 11), 0, 0], cou: [-12, 6, 0], epaules: [0, 0.18 * sin(t * 11)]}, expr: "peur", regard: [0.8, 0.0], ...o} as Partial<AcT>);
const sandBack = (t: number, op = true) => <><Mur3 t={t} arc={1} opaque={op} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} /><PoissonsArche t={t} /></>;
const T_P2 = M(1, "quatre");
const NDH = (getInputProps() as {ndh?: number}).ndh ?? 2.15, NDR = (getInputProps() as {ndr?: number}).ndr ?? 0.5, NDL = (getInputProps() as {ndl?: number}).ndl ?? 0.08;
/** Nina côté eau, de trois quarts, les poignets croisés dans le dos (IK des deux paumes sur un point au creux des reins, départ fixe). */
/** Nina côté eau, les mains dans le dos serrées contre la robe (coudes près du corps, mains cachées) : plans 17b et 17c. */
const nDos2 = (t: number, at: V3, lac: number): AcT => nP(t, {pos: [at[0], 0.1 + 0.1 * sin(t * 1.2), at[2]], lacet: lac, a: {brasD: [-30, -6, 14, 0, 0], brasG: [-30, -6, 14, 0, 0], cou: [12, 0, 0], taille: [-3, 0, 0]}, expr: "triste", regard: [-0.1, -0.5]} as Partial<AcT>);
const nDos = (t: number, at: V3 = [-38.9, 0, -3.5], lac = -55, couDos: number[] = [2, 0, 0], hM = 2.55, rM = 0.62, lM = 0.16): AcT => {
	const f0 = nP(t, {pos: [at[0], 0.1 + 0.1 * sin(t * 1.2), at[2]], lacet: lac, a: {brasD: [-40, 8, 12, 0, 0], brasG: [-40, 8, 12, 0, 0], cou: couDos, taille: [-3, 0, 0]}, expr: "triste", regard: [-0.1, -0.25]} as Partial<AcT>);
	const P = f0.pos as V3, ang = rad(lac), fx = Math.sin(ang), fz = Math.cos(ang), c = hM + 0.02 * sin(t * 1.2);
	const T = (dy: number, dl: number) => new THREE.Vector3(P[0] - fx * rM + fz * dl, P[1] + c + dy, P[2] - fz * rM - fx * dl);
	const g = tendre(f0, 1, T(0.1, -lM));
	return tendre(g, -1, T(-0.05, lM));
};

/** Maisons de corail, algues et méduses-lampadaires posées côté eau (fonds de plan : 1b, 2d). */
const CorailFond: React.FC<{t: number; pts: [number, number][]}> = ({t, pts}) => {
	const M = ["#e88a70", "#6ac0b8", "#e8b0a0", "#7aa8d8"];
	return <group>
		{pts.map(([x, z], i) => <group key={i} position={[x, 0.1, z]}>
			<mesh material={matUni(M[i % 4], 0.8)} position={[0, 3.6, 0]} castShadow><boxGeometry args={[5.4, 7.2 + (i % 3), 5.4]} /></mesh>
			<mesh material={matUni("#d86a58", 0.8)} position={[0, 7.4 + (i % 3), 0]}><boxGeometry args={[6, 0.5, 6]} /></mesh>
			<mesh material={matLumi("#aef0ff", 1.2)} position={[-2.75, 4.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.1, 16]} /></mesh>
			{[0, 1, 2].map((j) => <mesh key={j} material={matUni(["#1f8a4a", "#2aa860", "#168048"][j], 0.7)} position={[-3.6 - j * 0.5 + 0.25 * sin(t * 1.3 + i + j), 2.2 + j * 0.3, -1.6 + j * 1.6]} rotation={[0, 0, 0.18 * sin(t * 1.1 + i * 2 + j)]}><cylinderGeometry args={[0.12, 0.2, 4.4 + j, 6]} /></mesh>)}
		</group>)}
	</group>;
};
const PLANS: Plan4[] = [
	// ======================================== ligne 1 : le mur d'eau, la porte, deux mains
	{n: "1a", t: 0, vue: {de: [-58, 2.5, 8.0], vers: [-40, 8.8, 8.0], a: [-56.8, 2.5, 8.0], aVers: [-40, 9.2, 8.0], fov: 68, flou: 0}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-45, 3, 8], rayon: 11, kf: lineaire, hum: "joyeux", st: 1440,
		jeu: ({t}) => <><ArcheDecor t={t} alpha={0.74} poissons={1.8} /><CoupleMarche t={t} x={mx(-46.2, -42.8, k01(t, 0, 1.8))} /></>},
	{n: "1b", t: M(0, "deux", 0, 0), vue: {de: [-47, 9.5, 64], vers: [-40, 7, 14], a: [-46, 10, 50], aVers: [-40, 7, 6], fov: 58, flou: 0}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: null, rayon: 20, hum: "joyeux",
		jeu: ({t}) => <><ArcheDecor t={t} alpha={0.5} poissons={1.8} />
			<PoissonsArche t={t} x0={SX - 1.2} y0={3} z0={14} n={16} ech={1.5} gros={1.7} /><CorailFond t={t} pts={[[-31.5, 12], [-29.5, 25], [-32.5, 38], [-30, -2], [-27.5, 50]]} />
			{[[-46, 22, 0], [-44.5, 1, 1], [-47.5, 34, 2], [-45, -9, 3]].map(([x, z, f], i) => <Ac key={"s" + i} nom={"S" + i} t={t} {...FS4[f]} pos={[x, 0, z]} lacet={90} a={impatient(i, t)} expr="surpris" humeur="joyeux" />)}
			{[[-36, 20, 0], [-34, 2, 1], [-35.5, 32, 2]].map(([x, z, f], i) => <Ac key={"e" + i} nom={"E" + i} t={t} {...FE4[f]} pos={[x, 0.12, z]} lacet={-90} a={impatient(i + 1, t)} expr="surpris" humeur="joyeux" />)}
			<LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} /></>},
	{n: "1c", t: M(0, "deux", 0, 1), vue: {de: [-41.2, 6.6, -6.5], vers: [-40, 3.9, 7.6], a: [-41.0, 6.4, -5.0], aVers: [-40, 3.8, 7.6], fov: 46, flou: 2}, ...PLA, sujet: [-40, 4.2, 6.4], rayon: 3.4, hum: "joyeux",
		jeu: ({t}) => <>{sandBack(t, false)}<LN t={t} n={{expr: "joie", regard: [-0.8, 0.1]}} l={{expr: "joie", regard: [0.8, 0.1]}} dec={[0.06, 0.04, 0.05]} />
			<Bulles sources={[[-38.9, 3.2, 7.2], [-39.0, 3.6, 6.8]]} t={t} n={9} haut={1.8} taille={0.05} /></>},
	// ======================================== ligne 2 : Moi c'est Léo, Nina, quatre jours (flash-forward)
	{n: "2a", t: 5.3, vue: {de: [-35.0, 6.0, 16.5], vers: [-41.5, 4.5, 7.3], a: [-35.4, 5.9, 15.9], aVers: [-41.5, 4.5, 7.3], fov: 32, flou: 2}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-41.4, 4.4, PLACE_Z], rayon: 3.2, hum: "joyeux", st: 1300,
		jeu: ({t}) => <><ArcheDecor t={t} alpha={0.5} /><LN t={t} n={{expr: "joie", regard: [-0.7, 0.05], a: {cou: [0, 3 * sin(t * 1.5), 0]}}} l={{qui: "narr", expr: "sourire", ouverts: true, regard: [0.6, 0.3]} as never} dec={[0.06, 0.04, 0.05]} /></>},
	{n: "2b", t: 6.57, vue: {de: [-45.0, 6.0, 16.5], vers: [-38.8, 4.0, 8.1], a: [-44.6, 5.9, 15.8], aVers: [-38.8, 4.0, 8.1], fov: 42, flou: 2}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-38.8, 4.3, PLACE_Z], rayon: 3.2, hum: "joyeux", st: 1300,
		jeu: ({t}) => <><ArcheDecor t={t} alpha={0.5} /><LN t={t} n={{expr: "joie", regard: [-0.7, 0.05], a: {cou: [0, 3 * sin(t * 1.5), 0]}}} l={{qui: "narr", expr: "sourire", regard: [0.6, 0.3]}} dec={[0.06, 0.04, 0.05]} /></>},
	{n: "2c", t: M(1, "Et") - 0.05, vue: {de: [-3.4, 1.5, CZZ], vers: [-2.12, 0.06, CZZ], a: [-3.1, 1.35, CZZ], aVers: [-2.12, 0.06, CZZ], fov: 50, flou: 1}, ...ROCHER, ecl: ECL_DATE, zoom: M(1, "quatre") - 0.04, st: 1330,
		jeu: () => <CoeurDate2 etat={4} />},
	{n: "2d", t: 9.0, vue: {de: [-46.0, 4.8, -16.5], vers: [-38.9, 3.7, -3.5], a: [-45.4, 4.7, -15.4], aVers: [-38.9, 3.7, -3.5], fov: 40, flou: 2}, ...PLA, ecl: FROID2, sujet: [-38.9, 3.9, -3.5], rayon: 3.4, hum: "triste", st: 1300,
		jeu: ({t}) => <><Mur3 t={t} arc={1} alpha={0.36} /><CorailFond t={t} pts={[[-33.5, 3], [-30.5, 9], [-34, 14], [-31, -12]]} /><Bulles sources={[[-38.2, 0.3, -5], [-37.0, 0.3, -2], [-38.6, 0.3, -3.5]]} t={t} n={9} haut={6} taille={0.08} />
			<Ac {...nDos(t, [-38.9, 0, -3.5], -100, [10, 0, 0], NDH, NDR, NDL)} regard={[0.1, -0.6]} /></>},
	// ======================================== ligne 3 : toute la ville a fait la queue
	{n: "3a", t: L(2) - 0.03, vue: {de: [-72, 32, -9], vers: [-46, 1, 1.5], a: [-68, 34, -7], aVers: [-46, 0, 1.5], fov: 46, flou: 1}, lum: "sable", ecl: ARCHE_ECL, lieu: {panneau: false, sansPalmiers: true}, sujet: [-47, 3, 1], rayon: 24, hum: "nerveux", kf: lineaire,
		jeu: ({t}) => <><ArcheDecor t={t} /><FileAttente t={t} /></>},
	// ======================================== ligne 4 : le boulanger recraché
	{n: "4a", t: L(3) - 0.05, vue: {de: [-44.5, 3.6, 15.5], vers: [-50.5, 3.7, 8.2], a: [-43.0, 3.6, 15.2], aVers: [-45.2, 3.7, 8.2], fov: 66, flou: 2}, ...PLA, sujet: [-48, 3.6, 8.2], rayon: 7, hum: "joyeux", kf: lineaire,
		jeu: ({t}) => <><ArcheDecor t={t} /><Boulanger t={t} /></>},
	{n: "4b", t: M(3, "tenant") - 0.04, vue: {de: [-53, 7.4, -4.5], vers: [-44.5, 3.2, 8.2], a: [-52.4, 7.0, -4.0], aVers: [-43.5, 3.2, 8.2], fov: 50, flou: 2}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-44, 3.7, 8.2], rayon: 7, hum: "joyeux",
		jeu: ({t}) => <><ArcheDecor t={t} /><Boulanger t={t} /></>},
	{n: "4c", t: T_REC - 0.07, vue: {de: [-57, 3.8, 10], vers: [-46, 3.6, 8.4], a: [-53.4, 3.5, 9.8], aVers: [-46.6, 3.4, 8.5], fov: 50, flou: 2}, ...PLA, sujet: [-46.5, 2.8, 8.3], rayon: 5, zoom: M(3, "Trempé") - 0.03, hum: "tendu",
		jeu: ({t}) => <><ArcheDecor t={t} /><Boulanger t={t} /></>},
	{n: "4d", t: M(3, "La", 0, 1) - 0.03, vue: {de: [-57.0, 2.0, 6.6], vers: [-48.4, 2.9, 7.5], a: [-55.6, 2.0, 6.3], aVers: [-48.4, 2.8, 7.4], fov: 38, flou: 2}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-48.4, 2.0, 6.5], rayon: 3, hum: "triste",
		jeu: ({t}) => <><ArcheDecor t={t} /><Boulanger t={t} />
			<FilGouttes p={[-48.0, 2.4, 5.0]} t={t} n={6} r={0.15} h={2.0} ecart={0.2} /><FilGouttes p={[-48.0, 2.1, 7.2]} t={t + 0.4} n={6} r={0.15} h={1.8} ecart={0.2} /></>},
	// ======================================== ligne 5 : le maire coincé dans la paroi
	{n: "5a", t: L(4) - 0.05, vue: {de: [-51.8, 2.3, 7.2], vers: [-43.6, 3.5, 13.2], a: [-50.0, 2.4, 8.4], aVers: [-42.4, 3.4, 13.4], fov: 56, flou: 2}, lum: "sable", ecl: ARCHE_ECL, lieu: {panneau: false, sansPalmiers: true}, sujet: [-43, 3.4, 13.4], rayon: 6, hum: "tendu", zoom: T_DIVE - 0.05,
		jeu: ({t}) => <><ArcheDecor t={t} opaque /><MaireGag t={t} /></>},
	{n: "5b", t: T_DIVE, vue: {de: [-33.6, 0.7, 11.4], vers: [-38.0, 3.6, 13.6], a: [-35.0, 0.9, 12.4], aVers: [-38.0, 3.5, 13.6], fov: 44, flou: 2}, ...PLA, sujet: [-38.0, 4.0, 13.6], rayon: 4, hum: "tendu",
		jeu: ({t}) => <><ArcheDecor t={t} /><MaireGag t={t} /><PoissonPasse t={t} t0={T_DIVE + 0.5} y={3.2} x={-36.4} z0={MAIRE_Z + 3.4} z1={MAIRE_Z - 3.0} /></>},
	{n: "5c", t: M(4, "coincé"), vue: {de: [-44.5, 3.4, -3.5], vers: [-40.8, 2.8, 8.6], a: [-44.0, 3.3, -2.8], aVers: [-40.8, 2.8, 8.6], fov: 44, flou: 2}, lum: "sable", ecl: SOIR_A, lieu: {panneau: false, sansPalmiers: true}, sujet: [-41.8, 3.4, 13.6], rayon: 5, hum: "tendu", eclF: (t) => eclMix(SOIR_A, SOIR_B, lis(k01(t, M(4, "jusqu'au") - 0.1, M(4, "soir") + 0.15))),
		jeu: ({t}) => <><ArcheDecor t={t} opaque /><MaireGag t={t} /></>},
	// ======================================== ligne 6 : les pompiers de l'eau et le homard
	{n: "6a", t: L(5) - 0.05, vue: {de: [-39.4, 6.6, 12.4], vers: [-29.6, 2.4, 7.0], a: [-38.9, 4.4, 13.4], aVers: [-35.4, 3.0, 7.0], fov: 52, flou: 2}, kf: lineaire, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-37, 2.8, 8], rayon: 5, hum: "tendu",
		jeu: ({t}) => <><ArcheDecor t={t} /><PompierHomard t={t} /></>},
	{n: "6b", t: M(5, "homard") + 0.1, vue: {de: [-35.4, 8.6, 16.2], vers: [-35.6, 2.4, 7.0], a: [-38.6, 8.6, 16.2], aVers: [-38.8, 2.4, 7.0], fov: 52, flou: 2}, kf: lineaire, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-41, 2.7, 8], rayon: 5, hum: "tendu",
		jeu: ({t}) => <><ArcheDecor t={t} /><PompierHomard t={t} /></>},
	{n: "6c", t: M(5, "Personne") - 0.05, vue: {de: [-42.0, 12.0, -1.0], vers: [-50, 2.4, 9.5], a: [-42.4, 11.8, -0.7], aVers: [-50, 2.4, 9.5], fov: 54, flou: 2}, ...PLA, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-47, 3.2, 10], rayon: 8, hum: "nerveux",
		jeu: ({t}) => <><Mur3 t={t} arc={1} /><VilleEauDerriere t={t} k={1} /><PompierHomard t={t} joie />{[[-46.8, 2.6, 1], [-46.9, 15.4, 2], [-49.0, 1.0, 3], [-49.0, 4.0, 4], [-49.3, 13.8, 5], [-51.3, 2.4, 6], [-51.0, 11.2, 7], [-51.6, 15.2, 0], [-53.6, 0.0, 1], [-53.8, 12.4, 2]].map(([x, z, f], i) => <Ac key={"c" + i} nom={"Foule" + i} t={t} {...FS4[f]} pos={[x, 0, z]} lacet={90 + 10 * sin(i * 2.3)} a={{brasD: [10 + 4 * sin(t * 1.1 + i), 8], brasG: [12, 8], cou: [-6, 0, 0], taille: [i % 2 ? 3 * sin(t * 2 + i) : 0, 0, 0]}} expr={(i % 3 === 1 ? "surpris" : "choque") as never} regard={[0, 0.1]} vif={1.0} />)}
			<Ac nom="Boulanger" t={t} {...BOUL_T} pos={[-47.4, 0, 11.9]} lacet={70} a={{brasD: [4, 8, 12], brasG: [4, 8, 12]}} expr="choque" regard={[0, 0]} humeur="tendu" /><Gouttes p={[-47.4, 3.9, 11.9]} t={t} n={14} k={1} r={0.9} /></>},
	// ======================================== ligne 7 : seize heures, main dans la main
	{n: "7a", t: L(6) - 0.1, vue: {de: [-3.6, 12.8, -42.4], vers: [-11.1, 12.6, -42.4], a: [-4.6, 12.8, -42.4], aVers: [-11.1, 12.6, -42.4], fov: 30, flou: 2}, lum: "sable", ecl: ARCHE_ECL, sujet: [-11.1, 12.6, -42.4], rayon: 4, hum: "joyeux", zoom: M(6, "seize") - 0.03,
		lieu: (t) => ({panneau: false, heure: 16 - 0.05 * (1 - lis(k01(t, M(6, "à") - 0.7, M(6, "à") + 0.02)))}), jeu: () => <></>},
	{n: "7b", t: M(6, "seize") - 0.0, vue: {de: [-33.5, 4.2, 9.5], vers: [-43.0, 3.6, 8], a: [-33.8, 4.1, 9.0], aVers: [-38.8, 3.6, 8], fov: 56, flou: 2}, ...PLA, sujet: [-41, 3.4, 8], rayon: 6, hum: "joyeux",
		jeu: ({t}) => <><ArcheDecor t={t} /><CoupleMarche t={t} x={mx(-45.5, -39.4, k01(t, M(6, "seize"), L(7) - 0.05))} /></>},
	// ======================================== ligne 8 : le lundi, dans mon école
	{n: "8a", t: L(7) - 0.05, vue: {de: loc(0.2, 6.6, -8.9), vers: loc(0, 3.7, -1.2), a: loc(0.1, 6.2, -8.3), aVers: loc(0, 3.6, -1.2), fov: 52, flou: 1}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(0, 3.8, -1.2), rayon: 5, hum: "attentif",
		jeu: ({t}) => <Classe t={t} />},
	{n: "8b", t: M(7, "On"), vue: {de: loc(-4.2, 4.3, -6.6), vers: loc(0, 3.2, -1.4), a: loc(-3.8, 4.2, -6.0), aVers: loc(0, 3.2, -1.4), fov: 42, flou: 1}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(0, 3.4, -1.7), rayon: 4, hum: "attentif", st: 1300, zoom: M(7, "main") - 0.05,
		jeu: ({t}) => <Classe t={t} />},
	{n: "8c", t: M(7, "Sinon") - 0.05, vue: {de: loc(1.9, 5.0, -6.1), vers: loc(-1.4, 3.9, -1.0), a: loc(1.6, 4.9, -5.6), aVers: loc(-1.4, 3.9, -1.0), fov: 34, flou: 2}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(-1.4, 4.0, -1.0), rayon: 3, hum: "attentif", st: 400,
		jeu: ({t}) => <Classe t={t} />},
	// ======================================== ligne 9 : la maîtresse, « jusqu'au bac »
	{n: "9a", t: L(8) - 0.05, vue: {de: loc(-0.8, 6.4, -4.9), vers: loc(-1.0, 5.3, -9.7), a: loc(-0.7, 6.2, -5.5), aVers: loc(-1.0, 5.3, -9.7), fov: 56, flou: 1}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(-1, 5.3, -9.5), rayon: 4, hum: "attentif",
		jeu: ({t}) => <Classe t={t} />},
	{n: "9b", t: M(8, "tenir"), vue: {de: loc(-5.6, 6.4, -9.8), vers: loc(0.0, 3.5, -1.7), a: loc(-5.1, 6.3, -9.2), aVers: loc(0.0, 3.5, -1.7), fov: 50, flou: 1}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(0, 4.2, -1.7), rayon: 5, hum: "attentif", st: 1300,
		jeu: ({t}) => <Classe t={t} />},
	{n: "9c", t: M(8, "Nina") - 0.05, vue: {de: loc(-0.8, 7.4, -8.6), vers: loc(0, 3.4, -1.9), a: loc(-0.6, 7.2, -8.0), aVers: loc(0, 3.4, -1.9), fov: 48, flou: 2}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: loc(0, 3.6, -1.7), rayon: 4, hum: "attentif", st: 1300,
		jeu: ({t}) => <Classe t={t} />},
	// ======================================== ligne 10 : le mardi, l'école sous l'eau
	{n: "10a", t: L(9) - 0.05, vue: {de: [2.4, 5.4, -31.5], vers: [7.2, 5.0, -52], a: [3.6, 5.2, -34.5], aVers: [7.2, 5.0, -52], fov: 52, flou: 1}, lum: "eau", ecl: EAU_ECL, lieu: EAU_LIEU, sujet: [7, 4.6, -52], rayon: 6, hum: "joyeux",
		jeu: ({t}) => <EcoleEau t={t} />},
	{n: "10b", t: M(9, "Là-bas") - 0.05, vue: {de: [-1.5, 4.6, -67], vers: [8.0, 4.4, -54], a: [-0.5, 4.5, -65.5], aVers: [8.0, 4.4, -54], fov: 58, flou: 1}, lum: "eau", ecl: EAU_ECL, lieu: EAU_LIEU, sujet: [8, 3, -55], rayon: 8, hum: "joyeux",
		jeu: ({t}) => <EcoleEau t={t} />},
	{n: "10c", t: M(9, "Moi") - 0.05, vue: {de: [-1.0, 3.6, -42.0], vers: [5.4, 3.4, -51.6], a: [-0.6, 3.9, -42.8], aVers: [5.4, 4.5, -51.6], fov: 50, flou: 1}, lum: "eau", ecl: EAU_ECL, lieu: EAU_LIEU, sujet: [5.4, 2.6, -51.6], rayon: 6, hum: "nerveux", zoom: T_AIDE - 0.05,
		jeu: ({t}) => <EcoleEau t={t} />},
	// ======================================== lignes 11 et 12 : le rocher et la date
	{n: "11a", t: L(10) - 0.05, vue: {de: [-9.5, 3.6, -167], vers: [-3.6, 3.4, -157.5], a: [-9, 3.6, -166.5], aVers: [-3.6, 3.4, -158.5], fov: 44, flou: 2}, lum: "sable", ecl: FRAIS, lieu: {panneau: false, barrieres: true}, sujet: [-3.6, 3.6, -156], rayon: 6, kf: lineaire, hum: "triste",
		jeu: ({t}) => <><CoeurDate2 etat={1} /><Ac {...lP(t, {pos: [-3.6, 0, mx(-152.4, -159.6, k01(t, L(10), M(10, "Notre") + 0.1))], lacet: 180, a: {...marcheDe(t, 0, 0.7), brasD: [8, 8, 14], brasG: [8, 8, 14]}, parties: VIF.marche, expr: "triste", regard: [0, 0]})} /></>},
	{n: "11b", t: M(10, "Notre") - 0.05, vue: {de: [-2.95, 1.7, CZZ + 0.55], vers: [CX - 0.45, 0.95, CZZ + 0.1], a: [-2.95, 1.25, CZZ + 0.4], aVers: [CX - 0.45, 0.22, CZZ + 0.05], fov: 54, flou: 1}, ...ROCHER, kf: lineaire,
		jeu: () => <CoeurDate2 etat={1} />},
	{n: "12a", t: L(11) - 0.08, vue: {de: [-2.95, 1.25, CZZ + 0.4], vers: [CX - 0.45, 0.22, CZZ + 0.05], a: [-2.7, 1.1, CZZ - 0.6], aVers: [-2.12, 0.15, CZZ - 0.1], fov: 54, flou: 1}, ...ROCHER, hum: "triste", kf: lis, eclF: (t) => eclMix(eclMix(FRAIS, FRAIS2, lis(k01(t, M(11, "matin") - 0.05, M(11, "matin") + 0.45))), FRAIS3, lis(k01(t, M(11, "peu") - 0.05, M(11, "peu") + 0.45))),
		jeu: ({t}) => {const u1 = lis(k01(t, M(11, "matin") - 0.05, M(11, "matin") + 0.45)), u2 = lis(k01(t, M(11, "peu") - 0.05, M(11, "peu") + 0.45));
			return t < M(11, "peu") - 0.1 ? <CoeurDate2 etat={1} etat2={2} u={u1} /> : <CoeurDate2 etat={2} etat2={3} u={u2} />;}},
	{n: "12b", t: M(11, "Comme") - 0.0, vue: {de: [-2.6, 1.25, CZZ + 0.45], vers: [CX - 0.45, 0.3, CZZ + 0.02], a: [-2.55, 1.05, CZZ + 0.3], aVers: [CX - 0.45, 0.24, CZZ + 0.02], fov: 52, flou: 1}, lum: "nuit", ecl: {face: {c: "#a8c4ff", i: 3.4, az: 0, el: 8}, hemi: ["#8a9af0", "#2a3060", 1.5]}, lieu: {panneau: false, sansCoeur: true, nuit: true}, sujet: [CX - 0.3, 0.4, CZZ], rayon: 2,
		jeu: ({t}) => <><CoeurDate2 etat={3} /><PoussierePierre t={t} k={lis(k01(t, M(11, "gravait") - 0.2, M(11, "gravait") + 0.4))} /></>},
];
// ======================================== lignes 13 à 23 (fabricant 2)
PLANS.push(
	// ---- 13 : papi fait le grand tour
	{n: "13a", t: L(12) - 0.05, vue: {de: [7, 3.4, -156], vers: [-27, 4.2, -162], a: [7, 3.4, -156], aVers: [-27, 4.2, -164.5], fov: 48, flou: 0}, ...ZONE_D, sujet: [-27, 3.8, -161], rayon: 8, kf: lineaire, hum: "triste",
		jeu: ({t}) => <><PapiDunes t={t} /><LeoGuet t={t} /></>},
	{n: "13b", t: M(12, "Il") - 0.05, vue: {de: [PAPI_X - 7.2, 3.0, papiZ(M(12, "Il") - 0.05) - 5.8], vers: [PAPI_X, 2.6, papiZ(M(12, "Il") - 0.05) - 0.9], a: [PAPI_X - 7.2, 3.0, papiZ(L(13) - 0.05) - 5.8 + 0.6], aVers: [PAPI_X, 2.6, papiZ(L(13) - 0.05) - 0.9 + 0.6], fov: 46, flou: 0}, ...ZONE_D, lieu: {panneau: false, barrieres: false, sansPalmiers: true}, sujet: [PAPI_X, 3.4, papiZ(M(12, "Il") + 0.6)], rayon: 3, hum: "triste", st: 1310, kf: lineaire,
		jeu: ({t}) => <><PapiDunes t={t} /><PiquetsDunes /></>},
	// ---- 14 : Léo à genoux, il souffle le sable de la dalle
	{n: "14a", t: L(13) - 0.05, vue: {de: [-8.0, 3.4, CZZ - 5.0], vers: [-2.7, 1.3, CZZ + 1.2], a: [-7.4, 3.0, CZZ - 4.4], aVers: [-2.7, 1.3, CZZ + 1.2], fov: 40, flou: 1}, ...ROCHER, ecl: FRAIS, sujet: [-2.7, 1.2, CZZ + 1.2], rayon: 3, hum: "attentif", st: 1310,
		jeu: ({t}) => <><CoeurDate2 etat={3} etat2={4} u={uDate(t)} /><Ac {...leoGenoux(t)} /><SableSouffle t={t} t0={M(13, "matin") - 0.1} t1={T_LU + 0.1} /></>},
	// ---- 15 : « 24.12 » net, vu du dessus (axe de 2c changé de plus de 30°)
	{n: "15a", t: M(14, "Vingt-quatre") - 0.05, vue: {de: [-2.8, 1.7, CZZ], vers: [-2.12, 0.06, CZZ], a: [-2.6, 1.45, CZZ], aVers: [-2.12, 0.06, CZZ], fov: 50, flou: 1}, ...ROCHER, ecl: ECL_DATE, zoom: M(14, "décembre") - 0.04, sujet: [-2.12, 0.1, CZZ], rayon: 1.6, kf: lineaire,
		jeu: () => <CoeurDate2 etat={4} />},
	// ---- 16 : très gros plan des yeux de Léo
	{n: "16a", t: M(15, "Dans") - 0.05, vue: gros([-3.44, 4.5, CZZ + 0.14], 70, 4.6, {fov: 15, flou: 2, pas: 0.4, dy: 0.0, vy: 0.05}), ...ROCHER, ecl: FRAIS, sujet: [-3.5, 4.6, CZZ + 0.3], rayon: 1.6, hum: "tendu", st: 1310, zoom: M(15, "quatre") - 0.05, zd: 0.5,
		jeu: ({t}) => <Ac {...leoDebout(t)} />},
	// ---- 17 : Léo court à la porte, Nina de son côté, les mains dans le dos
	{n: "17a", t: T17, vue: {de: [-44.0, 4.5, 1.5], vers: [-41.8, 3.0, ZN + 8.4], a: [-43.9, 4.5, 1.8], aVers: [-41.7, 3.0, ZN + 6.4], fov: 46, flou: 1}, kf: lineaire, lum: "sable", ecl: ARCHE_ECL, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-42.0, 3.4, ZN + 7], rayon: 9, hum: "tendu",
		jeu: ({t}) => <><Mur3 t={t} leger /><LeoCourt t={t} /></>},
	{n: "17b", t: T17B, vue: {de: [-39.5, 4.7, ZN + 7.5], vers: [-39.5, 4.0, ZN], a: [-39.5, 4.7, ZN + 6.7], aVers: [-39.5, 4.0, ZN], fov: 66, flou: 1}, ...PLB, lieu: {panneau: false, sansPalmiers: true, sansEtal: true}, sujet: [-39.6, 3.9, ZN], rayon: 7, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} alpha={0.2} /><Bulles sources={[[NZX + 1.4, 0.3, ZN + 1.4], [NZX + 2.0, 0.3, ZN - 1.0]]} t={t} n={8} haut={6} taille={0.08} /><Ac {...leoSouffle(t)} /><Ac {...nDos(t, [NZX, 0, ZN], -90, [12, 0, 0], NDH, NDR, NDL)} regard={[-0.1, -0.55]} /></>},
	{n: "17c", t: M(16, "première") - 0.05, vue: {de: [-45.6, 4.5, ZN + 3.0], vers: [NZX, 3.9, ZN - 0.1], a: [-44.4, 4.4, ZN + 2.4], aVers: [NZX, 3.9, ZN - 0.1], fov: 40, flou: 2}, ...PLB, ecl: FROID2, sujet: [NZX, 3.9, ZN], rayon: 3.4, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} alpha={0.3} /><Bulles sources={[[NZX + 2.4, 0.3, ZN + 1.0], [NZX + 3.2, 0.3, ZN - 1.2]]} t={t} n={8} haut={6} taille={0.08} /><Ac {...nDos(t, [NZX, 0, ZN], -55, [14, 0, 0], NDH, NDR, NDL)} regard={[-0.1, -0.6]} /></>},
	// ---- 18 : Léo essoufflé devant la paroi (contrechamp)
	{n: "18a", t: L(17) - 0.05, vue: gros([LPX, 4.3, ZN], 58, 8.4, {fov: 30, flou: 3, pas: 1.0, tourne: -6, dy: 0}), ...PLB, sujet: [LPX, 4.4, ZN], rayon: 3, hum: "tendu", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} alpha={0.11} /><Ac {...leoSouffle(t)} /></>},
	// ---- 19 : très gros plan de Nina à travers l'eau
	{n: "19a", t: L(18) - 0.05, vue: gros([NZX, 4.35, ZN], -110, 7.0, {fov: 19, flou: 3, pas: 1.0, tourne: 3, dy: 0.0, vy: -0.15}), ...PLB, sujet: [NZX, 4.4, ZN], rayon: 2, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} alpha={0.05} /><ParoleN t={t} /><Ac {...nW(t, {qui: "nina", expr: "triste", ouverts: true, regard: [-0.45, mx(-0.95, 0.9, lis(k01(t, M(18, "Depuis") - 0.25, M(18, "Depuis") + 0.15)))], a: {...BRAS_DOS, cou: [12, 0, 0], taille: [-3, 0, 0]}})} /></>},
	// ---- 20 : par-dessus l'épaule de Nina, la mère et ses cartons
	{n: "20a", t: L(19) - 0.05, vue: {de: [-39.6, 3.6, ZN + 4.8], vers: [-32.1, 4.4, ZN - 0.2], a: [-38.6, 3.7, ZN + 4.2], aVers: [-32.1, 4.4, ZN - 0.2], fov: 46, flou: 2}, ...PLB, sujet: [-32, 4, ZN], rayon: 6, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...nDos(t, [NZX, 0, ZN], 90)} regard={[0.2, -0.7]} /><SceneMere t={t} cou={-4} /></>},
	// ---- 21 : la mère qui pleure, puis ses yeux et les bulles qui ne remontent pas
	{n: "21a", t: L(20) - 0.05, vue: gros([-32.0, 4.5, ZN], -112, 8.4, {fov: 25, flou: 3, pas: 1.0, tourne: 4, dy: -0.8, vy: 0.1}), ...PLB, sujet: [-32, 4.5, ZN], rayon: 3, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} leger /><SceneMere t={t} cou={-2} sansPasse /></>},
	{n: "21b", t: M(20, "Sous") - 0.05, vue: gros([-32.25, 4.5, ZN - 0.35], -54, 5.2, {fov: 20, flou: 3, pas: 0.6, tourne: 3, dy: 0.0, vy: -0.32}), ...PLB, sujet: [-32, 4.55, ZN], rayon: 1.6, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} leger /><SceneMere t={t} cou={9} nais={lis(k01(t, M(20, "bulles") + 0.1, M(20, "bulles") + 0.6))} sansPasse /></>},
	// ---- 22 : Léo pose la main à plat sur la paroi
	{n: "22a", t: L(21) - 0.05, vue: {de: [-30.6, 4.4, ZN - 0.55], vers: [-41.0, 4.3, ZN - 0.55], a: [-31.4, 4.4, ZN - 0.55], aVers: [-41.0, 4.3, ZN - 0.55], fov: 40, flou: 1}, ...PLB, sujet: [-40.2, 3.9, ZN - 0.7], rayon: 3.5, hum: "tendu", st: 1310,
		jeu: ({t}) => {const lm = leoMain(t), pa = palmeDe(lm, 1), kk = lis(k01(t, L(21) + 0.15, L(21) + 0.6));
			return <><Mur3 t={t} alpha={0.07} /><Ac {...lm} /><group position={[SX - 0.24, pa.y, pa.z]}><Membrane p={[0, 0, 0]} t={t} k={0.3 + 0.7 * kk} /><Membrane p={[0, 0, 0]} t={t + 0.13} k={0.3 + 0.7 * kk} /></group></>;}},
	// ---- 23 : très gros plan de Nina qui lève les yeux vers lui
	{n: "23a", t: L(22) - 0.05, vue: gros([NZX - 0.12, 4.4, ZN - 0.27], -66, 5.8, {fov: 13, flou: 3, pas: 0.4, tourne: 2, dy: 0.0, vy: -0.1}), ...PLB, sujet: [NZX, 4.45, ZN], rayon: 1.8, hum: "triste", st: 1310,
		jeu: ({t}) => <><Mur3 t={t} alpha={0.05} /><ParoleN t={t} /><Ac {...nW(t, {qui: "nina", expr: "triste", ouverts: true, regard: [-0.5, mx(-0.95, 0.6, lis(k01(t, M(22, "Léo") - 0.05, M(22, "Léo") + 0.3)))], a: {...BRAS_DOS, cou: [mx(10, -8, lis(k01(t, L(22) - 0.1, L(22) + 0.6))), 0, 0], taille: [-3, 0, 0]}})} /></>},
);
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});
// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MUR.O[0], q[1] + MUR.O[1], q[2] + MUR.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const ovr = (getInputProps() as {ov?: {plan: string; de: V3; vers: V3; fov?: number}}).ov;
	const p = ovr && ovr.plan === PLANS[i].n ? {...PLANS[i], vue: {...PLANS[i].vue, de: ovr.de, a: ovr.de, vers: ovr.vers, aVers: ovr.vers, fov: ovr.fov ?? PLANS[i].vue.fov}} : PLANS[i]; CUR = p.n; const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	let kc = (p.kf ?? vif)(Math.min(1, k));
	if (p.zoom !== undefined) {const z = lis(k01(t, p.zoom - 0.03, p.zoom + (p.zd ?? 0.14))); kc = 0.45 * kc + 0.55 * z;}
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_MUR[p.lum ?? "sable"];
	const e0 = p.eclF ? p.eclF(t) : p.ecl ?? {};
	const ecl = {...base, ...e0, etal: {...(base.etal ?? {}), ...((e0 as Partial<Eclairage4Props>).etal ?? {})}};
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MUR.O}>
			<LieuMurEau t={t} {...lieu} />
			{pret && <HumeurCtx.Provider value={p.hum ?? "attentif"}>{p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};
// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["seize", "heures"], "16 h"], [["Vingt-quatre", "décembre"], "24 décembre"], [["vingt-quatre"], "24"]];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number; jaune?: boolean};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	out.forEach((b, j) => {if (/^quatre$/i.test(b.m)) {b.jaune = true; if (out[j + 1] && /^jours$/i.test(out[j + 1].m)) out[j + 1].jaune = true;}});
	return out;
})();
const COUL: [RegExp, string][] = [[/deux mains|homard|^16 h|\bdate\b|24 décembre|cartons/i, "#ffd93b"], [/^nina$/i, "#ff9ad0"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + (suiv ? 0.55 : 0.85), suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.93, 1]);
	const c = b.jaune ? "#ffd93b" : COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
const rendu = (t: number) => <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>;
export const MurEauP4: React.FC = () => {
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
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} suite="À SUIVRE…" partie={4} titre="Il se passe quoi le 24 à minuit, d'après toi ?" tailleTitre={84} haut={1010} />
			</Sequence>
		</AbsoluteFill>
	);
};
/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes depuis `t0` ; `tMax` borne le temps (relecture de la première moitié) ; `sansTexte`. */
export const N_RELECTURE_MUREAU_P4 = PLANS.length * 3;
export const PLANS_MUREAU_P4 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMurEauP4: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
