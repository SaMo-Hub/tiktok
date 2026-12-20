// « Le mur d'eau » partie 1 (v01-mur-eau, chaîne ville-absurde, 17/12/2026) : épisode t4 complet, 9:16, ~106 s + carton « À SUIVRE ».
// Plan de fabrication : episodes/v01-mur-eau/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Un plan = {n, t (début, s), vue (repère LOCAL du lieu), lum (préréglage ECL_MUR), lieu (props du décor), jeu}. Relecture : RelectureMurEau.
// Décor LieuMurEau (une seule ville : sable à gauche, eau à droite), troupe TroupeVille, accessoires AccessoiresVille. Pièces de nuit
// (papi, maire, mère de Nina) = petites pièces closes posées en l'air (y = 90) de chaque côté du mur.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, choc, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {Eau5} from "./FX5";
import {Bulles, BullesVoix, DoucheSable, ECL_MUR, LieuMurEau, MotBulles, MotSable, MUR, PropsMurEau} from "./LieuMurEau";
import {FAMILLE_EAU, GARDIEN_ARME, LEO, MAIRE, MAIRE_JUMELLES, MERE_NINA, NINA, PAPI_CANNE, PAPI_LIT, figurantVille, pompier} from "./TroupeVille";
import {Coquillages, Homard, JetEau, MechesLongues, Tuyau} from "./AccessoiresVille";
import {matLumi, matUni} from "./Mat4";
import {toile} from "./Tex4";
import {pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/v01-mur-eau/mots.json";
import bouches from "../../episodes/v01-mur-eau/bouche.json";
import lignesVoix from "../../episodes/v01-mur-eau/lignes.json";

const SLUG = "v01-mur-eau";
type Ex = Perso4Props["expr"];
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
const T_FIGE = M(35, "Trois", 0.2);
const T_TROIS_LEO = M(35, "Trois") - 0.03;
const T_NOIR = LG[35].fin + 0.22;
const FIN = T_NOIR + 0.45;
export const DUREE_MUREAU = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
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
const NINA_LIGNES = [11, 14, 17, 24, 26, 27, 31, 33, 35];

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
const humeurDe = (t: number): Humeur => t < L(6) ? "joyeux" : t < L(11) ? "attentif" : t < L(19) ? "joyeux" : t < L(21) ? "triste" : t < L(24) ? "nerveux" : t < L(29) ? "triste" : "tendu";
const Ac: React.FC<AcP> = ({qui, vif, humeur, parties, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={qui ? en(qui, p.t) : 0} />;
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
const C = MUR.cachette, CZ = C.z;
const Z = -3;                                             // rue où Léo voit Nina
const LEO_R: V3 = [-5.5, 0, Z], NINA_R: V3 = [2.6, 0, Z];
const LEO_N: V3 = [-2.0, 0, -160.8], NINA_N: V3 = [2.0, 0, -160.8];  // debout (nuit)
const LEO_S: V3 = [-2.9, 0, -160.8], NINA_S: V3 = [2.9, 0, -160.8];  // assis sur leur rocher (jour)
const HS = 3.55;                                         // hauteur de la tête assise
const HD = 4.7;                                          // hauteur de la tête debout
const RS: V3 = [-80, 90, -40], RE: V3 = [80, 90, -40];   // pièces de nuit (sable, eau)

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
const Congere: React.FC<{p: V3}> = ({p}) => <mesh material={matUni("#e2b67a", 1)} position={[p[0], p[1] + 0.12, p[2]]} receiveShadow><boxGeometry args={[7.6, 0.24, 4.2]} /></mesh>;
/** Table ronde du petit-déjeuner sous l'eau : plateau, assiettes, algues en salade, verres qui laissent filer des bulles. */
const Table: React.FC<{p: V3; t: number}> = ({p, t}) => <group position={p}>
	<mesh material={matUni("#b8844c", 0.8)} position={[0, 2.35, 0]} castShadow receiveShadow><cylinderGeometry args={[1.9, 1.9, 0.22, 24]} /></mesh>
	<mesh material={matUni("#6a4426", 0.85)} position={[0, 1.15, 0]} castShadow><cylinderGeometry args={[0.28, 0.5, 2.3, 10]} /></mesh>
	{[[-1.0, 0.1], [1.0, -0.2], [0, 1.1], [0.1, -1.1]].map(([x, z], i) => <group key={i} position={[x, 2.5, z]}>
		<mesh material={matUni("#e8efe8", 0.5)} castShadow><cylinderGeometry args={[0.46, 0.38, 0.1, 14]} /></mesh>
		<mesh material={matUni(i % 2 ? "#3a9a5a" : "#c8604a", 0.8)} position={[0, 0.1, 0]}><sphereGeometry args={[0.26, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
	</group>)}
	<mesh material={matUni("#f0f4ff", 0.2, 0.1)} position={[0.2, 2.8, 0.1]}><cylinderGeometry args={[0.16, 0.12, 0.6, 10]} /></mesh>
	<Bulles sources={[[0.2, 3.1, 0.1], [-0.9, 2.7, 0.9]]} t={t} n={4} haut={3.2} taille={0.06} />
</group>;
/** Affiche de la mairie clouée sur un poteau (face vers +z, lisible depuis le côté sable). */
const Affiche: React.FC<{p: V3; ry?: number; pulse?: number}> = ({p, ry = 0, pulse = 0}) => {
	const tex = useMemo(() => toile("mureau-affiche", 512, 704, (g) => {
		g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 512, 704);
		for (let i = 0; i < 260; i++) {g.fillStyle = `rgba(120,90,40,${Math.random() * 0.06})`; g.fillRect(Math.random() * 512, Math.random() * 704, 30 + Math.random() * 90, 2);}
		g.strokeStyle = "#5a2a1a"; g.lineWidth = 10; g.strokeRect(18, 18, 476, 668);
		g.textAlign = "center"; g.fillStyle = "#2a1a12";
		g.font = "900 78px Outfit, 'Arial Black', sans-serif"; g.fillText("AVIS", 256, 120);
		g.fillRect(70, 145, 372, 6);
		g.font = "900 52px Outfit, 'Arial Black', sans-serif";
		g.fillText("DEMAIN MATIN,", 256, 245); g.fillText("ON BOUCHE", 256, 320); g.fillText("LE PASSAGE.", 256, 395);
		g.fillStyle = "#c01818"; g.font = "900 64px Outfit, 'Arial Black', sans-serif"; g.fillText("POUR", 256, 505); g.fillText("TOUJOURS.", 256, 580);
		g.fillStyle = "#2a1a12"; g.font = "700 28px Outfit, 'Arial Black', sans-serif"; g.fillText("LA MAIRIE", 256, 650);
	}), []);
	return <group position={p} rotation={[0, ry, 0]}>
		<mesh material={matUni("#5a3a20", 0.9)} position={[-1.5, 2.6, -0.1]} castShadow><boxGeometry args={[0.2, 5.2, 0.2]} /></mesh>
		<mesh material={matUni("#5a3a20", 0.9)} position={[1.5, 2.6, -0.1]} castShadow><boxGeometry args={[0.2, 5.2, 0.2]} /></mesh>
		<mesh material={matUni("#6a4826", 0.85)} position={[0, 3.9, -0.08]} castShadow><boxGeometry args={[3.5, 4.2, 0.1]} /></mesh>
		<mesh position={[0, 3.9, 0.0 + pulse * 0.04]}><planeGeometry args={[2.9, 3.98]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
	</group>;
};
/** Petite pièce close en l'air (papi, maire, mère de Nina) : un cube vu de l'intérieur, sol de bois, lampe. */
const Piece: React.FC<{o: V3; mur?: string; sol?: string; lampe?: V3; lampeC?: string; i?: number; fen?: string}> = ({o, mur = "#c8a878", sol = "#6a4a2e", lampe = [3, 6, -2], lampeC = "#ffb860", i = 90, fen = "#2a3a8a"}) => {
	const W = 24, D = 20, H = 11;
	return <group position={o}>
		<mesh position={[0, H / 2, 0]}><boxGeometry args={[W, H, D]} /><meshStandardMaterial color={mur} roughness={0.95} side={THREE.BackSide} /></mesh>
		<mesh position={[0, -0.1, 0]} receiveShadow><boxGeometry args={[W, 0.2, D]} /><meshStandardMaterial color={sol} roughness={0.9} /></mesh>
		<mesh position={[0, 0.25, -D / 2 + 0.12]}><boxGeometry args={[W - 0.2, 0.5, 0.2]} /><meshStandardMaterial color="#4a3220" roughness={0.9} /></mesh>
		<mesh material={matUni("#3a2a1a", 0.8)} position={[-4.5, 6.4, -D / 2 + 0.2]}><boxGeometry args={[4.6, 4.6, 0.2]} /></mesh>
		<mesh material={matLumi(fen, 1.6)} position={[-4.5, 6.4, -D / 2 + 0.32]}><boxGeometry args={[4.2, 4.2, 0.1]} /></mesh>
		<mesh material={matUni("#3a2a1a", 0.8)} position={[-4.5, 6.4, -D / 2 + 0.4]}><boxGeometry args={[0.18, 4.2, 0.12]} /></mesh>
		<mesh material={matLumi(lampeC, 3)} position={lampe}><sphereGeometry args={[0.32, 10, 8]} /></mesh>
		<pointLight color={lampeC} intensity={i} distance={34} decay={2} position={[lampe[0], lampe[1] - 0.2, lampe[2]]} />
	</group>;
};
/** Lit (cadre, matelas, oreiller, couverture) ; `h` = hauteur du dessus du matelas. */
const Lit: React.FC<{o: V3; h?: number; couv?: string; couvrir?: boolean}> = ({o, h = 1.5, couv = "#8a3a3a", couvrir = true}) => <group position={o}>
	<mesh material={matUni("#5a3a22", 0.85)} position={[0, (h - 0.6) / 2, 0.5]} castShadow receiveShadow><boxGeometry args={[6.4, h - 0.6, 10.6]} /></mesh>
	<mesh material={matUni("#e8e0d0", 0.95)} position={[0, h - 0.3, 0.5]} castShadow receiveShadow><boxGeometry args={[6.0, 0.6, 10.2]} /></mesh>
	<mesh material={matUni("#f4f0e8", 0.95)} position={[0, h + 0.2, -3.9]} castShadow><boxGeometry args={[3.2, 0.5, 1.9]} /></mesh>
	{couvrir && <mesh material={matUni(couv, 0.95)} position={[0, h + 0.7, 1.6]} castShadow><boxGeometry args={[5.7, 0.5, 4.6]} /></mesh>}
</group>;
const Bureau: React.FC<{o: V3}> = ({o}) => <group position={o}>
	<mesh material={matUni("#6a4426", 0.8)} position={[0, 2.9, 0]} castShadow receiveShadow><boxGeometry args={[7, 0.3, 3.4]} /></mesh>
	{[[-3.2, -1.4], [3.2, -1.4], [-3.2, 1.4], [3.2, 1.4]].map(([x, z], i) => <mesh key={i} material={matUni("#4a3018", 0.85)} position={[x, 1.4, z]} castShadow><boxGeometry args={[0.3, 2.8, 0.3]} /></mesh>)}
	<mesh material={matUni("#efe6cc", 0.9)} position={[-0.6, 3.07, 0.2]} rotation={[0, 0.15, 0]}><boxGeometry args={[1.8, 0.04, 2.3]} /></mesh>
	<mesh material={matUni("#8a6a30", 0.5, 0.6)} position={[2.4, 3.4, -0.6]}><cylinderGeometry args={[0.3, 0.45, 0.6, 10]} /></mesh>
	<mesh material={matLumi("#ffb860", 4)} position={[2.4, 3.95, -0.6]}><sphereGeometry args={[0.28, 10, 8]} /></mesh>
</group>;
/** Les neuf répliques de Nina : de petites bulles qui sortent de sa bouche (`mouche` = position de la bouche, `dir` : où elles filent). */
const ParoleNina: React.FC<{t: number; bouche: V3; dir?: V3}> = ({t, bouche, dir}) => <>
	{NINA_LIGNES.map((i) => t > LG[i].debut - 0.2 && t < LG[i].fin + 2.2 ? <BullesVoix key={i} de={bouche} dir={dir ?? [-0.8, -0.12, 0.7]} t={t} t0={LG[i].debut} t1={LG[i].fin} taux={11} vit={1.1} vie={1.4} leve={0.12} taille={0.065} /> : null)}
</>;

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MUR; lieu?: Partial<PropsMurEau>;
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; chocs?: number[];
};
const FACE_NUIT = {c: "#d8e6ff", i: 5, az: 0, el: 8};
const FACE_EAU = {c: "#fff0e6", i: 7, az: 0, el: 8};
const SANS_POISSONS = {poissons: false};

// ---------------------------------------------------------------- scènes réutilisées
/** Léo et Nina de chaque côté du mur à la cachette, assis. `l` / `n` = surcharges (pose, expression, regard…). */
type Sur = Partial<AcP>;
const Duo: React.FC<{t: number; l?: Sur; n?: Sur; leo?: boolean; nina?: boolean; bulles?: boolean}> = ({t, l, n, leo = true, nina = true, bulles = true}) => <>
	<Rochers />
	{leo && <Ac nom="Leo" t={t} {...LEO} pos={LEO_S} lacet={90} a={{...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [26, 6, 40, 12, 14]}} parties={VIF.assis} expr="sourire" {...l} />}
	{nina && <Ac nom="Nina" t={t} {...NINA_V} pos={NINA_S} lacet={-90} a={{...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [26, 6, 40, 12, 14]}} parties={VIF.assis} expr="sourire" {...n} />}
	{bulles && <ParoleNina t={t} bouche={[NINA_S[0] - 0.62, HS - 0.75, NINA_S[2] - 0.1]} />}
</>;
const Nuit = {nuit: true, barrieres: true, lanterne: 1} as const;
const SANS_MEDUSES = {...Nuit, meduses: false};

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
const PUSH: Record<string, [number, number, number][]> = {
	"11a": [[L(11) - 0.1, 0.45, 0.2]], "23c": [[M(23, "terrifiée") - 0.25, 0.8, 0.24]], "33b": [[M(33, "Un") - 0.1, 0.5, 0.1]],
	"34a": [[L(34) - 0.05, 0.4, 0.16]], "34b": [[M(34, "Deux") + 0.38, 0.3, 0.16]], "35a": [[M(35, "Trois") - 0.5, 0.45, 0.1]],
};
/** Recul des pompiers sous le jet (pulsé). */
const rc = (t: number, i: number) => 0.75 * imp(t, M(5, "Ils") + 0.05 + 0.12 * i, 3, 0.4) * (0.75 + 0.25 * sin(t * 6 + i));

// ---------------------------------------------------------------- les plans
const GRAND_VUE: Vue = {de: [-6, 72, 104], vers: [1.5, 0, -30], a: [-4.5, 38, 62], aVers: [1.5, 0, -30], fov: 56};
/** Léo marche le long du mur vers la caméra, puis s'arrête net (plan 6). */
const T_ARRET = M(6, "ans", 0.6);
const zLeo = (t: number) => Z - 3.4 * (T_ARRET - Math.min(t, T_ARRET)) - 0.5 * (1 - lis(k01(t, T_ARRET - 0.45, T_ARRET)));
const marcheLeo = (t: number): Angles4 => {
	const k = lis(k01(t, T_ARRET - 0.35, T_ARRET + 0.2));
	const a = pose("marcher", t, {vitesse: 1.05});
	return {...a, brasD: [mx((a.brasD as number[])[0], 6, k), mx((a.brasD as number[])[1], 6, k), mx((a.brasD as number[])[2], 14, k), 0, 4], brasG: [mx((a.brasG as number[])[0], 6, k), mx((a.brasG as number[])[1], 6, k), mx((a.brasG as number[])[2], 14, k), 0, 4],
		jambeD: k > 0.95 ? 0 : a.jambeD, jambeG: k > 0.95 ? 0 : a.jambeG, taille: [1 - 15 * choc(t - T_ARRET, 7, 5), 0, 0], cou: [-8 * choc(t - T_ARRET, 7, 5), 0, 0]};
};
/** Poses des pompiers (jets). */
const POMP: [V3, number][] = [[[7.8, 0, -18.6], -112], [[9.7, 0, -19.4], -108], [[11.5, 0, -18.4], -104]];
const HOM: V3 = [3.4, 0, -23.2];
const bec = (P: V3, lacet: number): V3 => {const a = lacet * Math.PI / 180; return [P[0] + Math.sin(a) * 2.5, 3.55, P[2] + Math.cos(a) * 2.5];};
const FAM = {pere: [5.2, 0, 19.0] as V3, mere: [9.4, 0, 19.2] as V3, enfant: [7.3, 0, 16.8] as V3, table: [7.3, 0, 19.0] as V3};
const GARDE: V3 = [-5.6, 0, -147.0];
const AFFICHE: V3 = [-9.0, 0, -147.4];
/** Marche des deux côtés du mur vers le fond de la ville (plan 9a). */
const Z9 = (t: number) => -58 - 3.5 * (t - L(9));

const PLANS: Plan[] = [
	// ======================================== ligne 0 : la ville coupée en deux
	{n: "0a", t: 0, vue: GRAND_VUE, sujet: null, jeu: () => null},
	{n: "0b", t: M(0, "L'autre") - 0.08, vue: {de: [0, 13, 78], vers: [0, 3.5, 12], a: [0, 8, 36], aVers: [0, 3.5, -32], fov: 58}, sujet: null, jeu: () => null},
	// ======================================== ligne 1 : le mur, le panneau
	{n: "1a", t: L(1), vue: {de: [-7.5, 1.3, 18], vers: [-1.5, 48, -32], a: [-7, 1.4, 8], aVers: [-1.5, 66, -40], fov: 70}, sujet: null, jeu: () => null},
	{n: "1b", t: M(1, "ne") - 0.12, vue: {de: [-7.6, 3.7, 12.9], vers: [-1.7, 3.3, 8.8], a: [-6.0, 3.55, 11.0], aVers: [-1.7, 3.3, 8.8], fov: 34, flou: 4}, sujet: [-1.7, 3.3, 9], jeu: () => null},
	// ======================================== ligne 2 : l'océan s'écroule (insert imaginaire, désaturé), papi
	{n: "2a", t: L(2), vue: {de: [-5, 3.0, 20], vers: [-3, 13, -14], a: [-5, 2.8, 16], aVers: [-3, 10, -12], fov: 62}, sujet: null, ecl: {etal: {sat: 0.0, contraste: 0.2, expo: 1.0}},
		jeu: ({t}) => <Eau5 p={[-3, 0, -22]} age={t - L(2) - 0.1} dur={1.9} forme="vague" s={5.5} ry={0} lumiere={60} />},
	{n: "2b", t: M(2, "C'est") - 0.1, vue: {de: [-6.2, 4.7, 12.6], vers: [-11.2, 4.3, 20], a: [-6.9, 4.6, 13.4], aVers: [-11.2, 4.4, 20], fov: 38, flou: 3}, sujet: [-11.4, 4.5, 20], rayon: 3,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_CANNE} pos={[-11.2, 0, 20]} lacet={145} a={{brasD: [10, 6], brasG: [150 + 4 * sin(t * 5), 10, 20]}} expr="determine" regard={[0.2, 0]} humeur="fier" />},
	// ======================================== ligne 3 : côté sable, on gratte
	{n: "3a", t: L(3), vue: {de: [-30, 4.2, 14], vers: [-38, 2.8, 0], a: [-32.5, 2.6, 8], aVers: [-38, 9.5, 0], fov: 50}, sujet: null, jeu: () => null},
	{n: "3b", t: M(3, "On") - 0.1, vue: {de: [-10.5, 4.6, 29], vers: [-6.5, 3.8, 22], a: [-9.2, 4.9, 26.6], aVers: [-6.5, 4.0, 22], fov: 38, flou: 3}, sujet: [-6.5, 4.6, 22], rayon: 3,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO} pos={[-6.5, 0, 22]} lacet={-30} a={{brasD: [30 + 12 * sin(t * 9), 8, 40 + 14 * sin(t * 9 + 1), 0, 10], brasG: [24 + 10 * sin(t * 8), 10, 50, 0, 10], taille: [6, 0, 10 * sin(t * 7)], racine: [0, 0, 6 * sin(t * 5)]}} expr={[[0, "sourire"], [M(3, "propres"), "gene"]]} /><DoucheSable p={[-6.5, 6.9, 22]} t={t} /></>},
	{n: "3c", t: M(3, "mais") - 0.05, vue: {de: [-9.8, 5.0, 29.6], vers: [-6.5, 4.4, 22], a: [-8.6, 4.9, 26.8], aVers: [-6.5, 4.5, 22], fov: 34, flou: 3}, sujet: [-6.5, 4.7, 22], rayon: 2.6,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO} pos={[-6.5, 0, 22]} lacet={-30} a={{brasD: [150 + 14 * sin(t * 18), -10, 38 + 16 * sin(t * 18 + 1)], brasG: [70 + 20 * sin(t * 14), 20, 60 + 20 * sin(t * 14 + 2)], taille: [10 * Math.abs(sin(t * 9)), 0, 14 * sin(t * 9)], racine: [0, 4 * sin(t * 9), 10 * sin(t * 9)], jambeD: [6 * sin(t * 9), 6], jambeG: [-6 * sin(t * 9), 6]}} expr="douleur" />
			<DoucheSable p={[-6.5, 6.9, 22]} t={t} k={0.6} /></>},
	// ======================================== ligne 4 : côté eau, ils respirent l'eau, peur du vent
	{n: "4a", t: L(4), vue: {de: [3.2, 7.4, 31.5], vers: [7.3, 3.0, 19], a: [5.0, 6.4, 27.5], aVers: [7.3, 3.1, 19], fov: 40, flou: 1}, lum: "eau", lieu: SANS_POISSONS, sujet: [7.3, 4, 19], rayon: 6,
		jeu: ({t}) => <><Table p={FAM.table} t={t} />
			<Ac nom="Pere" t={t} {...eau(FAMILLE_EAU[0])} pos={FAM.pere} lacet={90} a={{brasD: [30 + 8 * sin(t * 5), 6, 60], brasG: [14, 10, 50]}} expr="sourire" />
			<Ac nom="Mere" t={t} {...eau(FAMILLE_EAU[1])} pos={FAM.mere} lacet={-90} a={{brasD: [18, 10, 60], brasG: [30 + 8 * sin(t * 4 + 1), 6, 60]}} expr="joie" />
			<Ac nom="Enfant" t={t} {...eau(FAMILLE_EAU[2])} pos={FAM.enfant} lacet={0} a={{brasD: [30 + 10 * sin(t * 6), 8, 70], brasG: [16, 6, 60]}} expr="sourire" /></>},
	{n: "4b", t: M(4, "Pour") - 0.1, vue: gros([FAM.mere[0], 4.6, FAM.mere[2]], -52, 9.5, {fov: 34, flou: 3, pas: 1.2, tourne: 8}), lum: "eau", lieu: SANS_POISSONS, sujet: [FAM.mere[0], 4.7, FAM.mere[2]], rayon: 2.8,
		jeu: ({t}) => <><Table p={FAM.table} t={t} />
			<Ac nom="Mere" t={t} {...eau(FAMILLE_EAU[1])} pos={FAM.mere} lacet={-52} a={{...MAINS, cou: [-26, 4, 0], brasD: [30, 20, 60], brasG: [34, 14, 70]}} expr={[[0, "joie"], [M(4, "noyade"), "peur"]]} regard={[0, 0.9]} vif={0.6} /></>},
	{n: "4c", t: M(4, "Ils") - 0.08, vue: {de: [3.6, 4.0, 33], vers: [9.7, 3.4, 18.6], a: [4.6, 3.9, 30], aVers: [9.7, 3.5, 18.4], fov: 36, flou: 2}, lum: "eau", lieu: SANS_POISSONS, sujet: [9.5, 3.8, 18.6], rayon: 3.4,
		jeu: ({t}) => <><Table p={FAM.table} t={t} />
			<Ac nom="Mere" t={t} {...eau(FAMILLE_EAU[1])} pos={[FAM.mere[0] - 0.4, 0, FAM.mere[2]]} lacet={-20} a={{...MAINS, cou: [-26, 10, 0], brasG: [30, 20, 40], ...sursaut(t, M(4, "vent") - 0.3)}} expr="peur" regard={[0, 0.9]} />
			<Ac nom="Enfant" t={t} {...eau(FAMILLE_EAU[2])} pos={[FAM.mere[0] + 1.4 + 0.5 * imp(t, M(4, "vent") - 0.3, 3.4, 0.4), 0, FAM.mere[2] - 1.0]} lacet={-20} a={{...MAINS, cou: [8, -14, 0], brasD: [34, 16, 80], brasG: [50, 10, 90], ...sursaut(t, M(4, "vent") - 0.22, 1.2)}} expr="peur" regard={[-0.5, -0.1]} /></>},
	// ======================================== ligne 5 : les pompiers sur les homards
	{n: "5a", t: L(5), vue: {de: [-1, 5.5, -39], vers: [9.5, 3.8, -19.5], a: [2.8, 4.6, -35.5], aVers: [9.5, 3.8, -19.5], fov: 52}, lum: "eau", sujet: [9.6, 4.4, -19], rayon: 6,
		jeu: ({t}) => <>{POMP.map(([P, l], i) => <Ac key={i} nom={"Pomp" + i} t={t} {...eau(pompier(i + 1))} pos={P} lacet={l - 20} a={{brasD: [10, 6, 20], brasG: [10, 8]}} expr={i === 1 ? "surpris" : "determine"} humeur="tendu" />)}</>},
	{n: "5b", t: M(5, "Ils") - 0.08, vue: {de: [4.6, 4.2, -34], vers: [7.6, 2.6, -20.5], a: [5.8, 3.7, -30], aVers: [8.0, 2.6, -20], fov: 58}, lum: "eau", sujet: [9.6, 4.4, -19], rayon: 6,
		jeu: ({t}) => <>
			<Homard p={[HOM[0], HOM[1] + 0.14 * Math.abs(sin(t * 6.5)), HOM[2]]} lacet={70 + 9 * sin(t * 11)} t={t} taille={1.7} blase={0.65} />
			{POMP.map(([P, l], i) => <Ac key={i} nom={"Pomp" + i} t={t} {...eau(pompier(i + 1))} pos={[P[0] - sin(rad(l)) * rc(t, i), 0, P[2] - Math.cos(rad(l)) * rc(t, i)]} lacet={l} a={{brasD: [82, -6, 12], brasG: [74, -24, 52], racine: [0, -7 * rc(t, i), 0]}} expr={i === 2 ? "surpris" : "determine"} />)}
			{POMP.map(([P, l], i) => <JetEau key={i} de={bec([P[0] - sin(rad(l)) * rc(t, i), 0, P[2] - Math.cos(rad(l)) * rc(t, i)], l)} vers={[HOM[0] + 0.6, 1.4 + i * 0.4, HOM[2] + 0.8 - i * 0.6]} t={t + i * 0.37} />)}
			{POMP.map(([P], i) => <Tuyau key={`t${i}`} pts={[[P[0] + 0.3, 1.6, P[2] - 0.2], [P[0] + 0.6, 0.12, P[2] - 0.6], [P[0] + 1.6 + i * 0.3, 0.12, P[2] + 1.4], [12.2, 0.12, -12.6 + i * 0.4]]} />)}</>},
	{n: "5c", t: M(5, "homards") - 0.1, vue: {de: [-2.4, 3.8, -37], vers: [3.4, 1.5, -23.2], a: [-0.6, 3.3, -33.6], aVers: [3.4, 1.6, -23.2], fov: 34, flou: 3}, lum: "eau", sujet: [3.4, 1.8, -23.2], rayon: 2.6,
		jeu: ({t}) => <>
			<Homard p={[HOM[0], HOM[1] + 0.14 * Math.abs(sin(t * 6.5)), HOM[2]]} lacet={70 + 9 * sin(t * 11)} t={t} taille={1.7} blase={0.85} />
			{POMP.map(([P, l], i) => <JetEau key={i} de={bec(P, l)} vers={[HOM[0] + 0.6, 1.4 + i * 0.4, HOM[2] + 0.8 - i * 0.6]} t={t + i * 0.37} />)}</>},
	// ======================================== ligne 6 : Léo marche, s'arrête net, la voit
	{n: "6a", t: L(6), vue: {de: [-6.2, 4.4, Z + 13], vers: [-5.4, 3.6, Z - 3], a: [-6.4, 4.4, Z + 18], aVers: [-5.4, 3.6, Z], fov: 44, flou: 1}, sujet: [-5.5, 4.2, Z + 2], rayon: 4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={[LEO_R[0], 0, zLeo(t)]} lacet={0} a={marcheLeo(t)} parties={VIF.marche} expr="sourire" />},
	{n: "6b", t: T_ARRET - 0.1, vue: gros([LEO_R[0], 4.5, Z], 14, 8.5, {dy: -0.3, fov: 32, flou: 4, pas: 1.2, tourne: -6}), sujet: [LEO_R[0], 4.6, Z], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={[LEO_R[0], 0, zLeo(t)]} lacet={0} a={marcheLeo(t)} parties={VIF.marche} expr={[[0, "sourire"], [T_ARRET, "neutre"], [M(6, "jour"), "surpris"]]} />},
	{n: "6c", t: M(6, "je") - 0.12, vue: gros([LEO_R[0], 4.5, Z], 55, 8.2, {dy: -0.3, fov: 30, flou: 4, pas: 1.0, tourne: -10}), sujet: [LEO_R[0], 4.6, Z], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_R} lacet={mx(0, 80, lis(k01(t, M(6, "je") - 0.05, M(6, "vue"))))} a={{...MAINS, cou: [0, 0, 0]}} expr="choque" regard={[0.8, 0]} />},
	// ======================================== ligne 7 : l'autre côté du mur, une fille, les cheveux comme des algues
	{n: "7a", t: L(7), vue: {de: [-9.4, 5.6, Z + 4.2], vers: [2.4, 4.6, Z - 0.6], a: [-8.2, 5.3, Z + 3.2], aVers: [2.4, 4.7, Z - 0.4], fov: 36, flou: 2}, lum: "eau", lieu: SANS_POISSONS, sujet: [2.6, 4.6, Z], rayon: 3,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO} pos={LEO_R} lacet={85} a={MAINS} expr="surpris" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={NINA_R} lacet={-90} a={MAINS} expr="sourire" regard={[-0.4, 0]} /></>},
	{n: "7b", t: M(7, "Les") - 0.08, vue: gros([NINA_R[0], 4.5, Z], -78, 8.8, {fov: 30, flou: 4, pas: 1.4, tourne: 8, dy: 0.5}), lum: "eau", lieu: SANS_POISSONS, sujet: [NINA_R[0], 4.6, Z], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Nina" t={t} {...NINA_V} pos={NINA_R} lacet={-90} a={MAINS} expr={[[0, "sourire"], [M(7, "Elle"), "joie"]]} regard={[-0.4, 0]} />},
	{n: "7c", t: M(7, "Elle") - 0.1, vue: gros([LEO_R[0], 4.6, Z], 50, 8.4, {dy: -0.3, fov: 30, flou: 4, pas: 1.0, tourne: -8}), sujet: [LEO_R[0], 4.7, Z], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_R} lacet={90} a={{...MAINS, ...sursaut(t, M(7, "Elle") - 0.05, 1, false)}} expr={[[0, "surpris"], [M(7, "regardait"), "choque"]]} regard={[0.9, 0]} />},
	// ======================================== ligne 8 : on ne s'entend pas, SALUT dans le sable, NINA en bulles
	{n: "8a", t: L(8), vue: gros([LEO_R[0], 4.6, Z], 52, 8.8, {dy: -0.3, fov: 30, flou: 4, pas: 1.0, tourne: -8}), sujet: [LEO_R[0], 4.7, Z], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_R} lacet={90} a={{brasD: [165 + 10 * sin(t * 9), 35, 12, 0, 0], brasG: [165 - 10 * sin(t * 9), 35, 12, 0, 0], cou: [-4, 0, 0]}} vif={0.4} expr={[[0, "surpris"], [M(8, "s'entend"), "colere"], [M(8, "pas"), "douleur"]]} regard={[0.9, 0]} />},
	{n: "8b", t: M(8, "Alors") - 0.1, vue: {de: [-4.7, 9.8, Z + 3.0], vers: [-4.7, 0.3, Z + 0.9], a: [-4.7, 9.2, Z + 2.6], aVers: [-4.7, 0.3, Z + 1.0], fov: 58, flou: 0}, sujet: [-4.8, 2.0, Z + 0.4], rayon: 5,
		jeu: ({t}) => {
			const ko = k01(t, M(8, "Alors") + 0.02, M(8, "dans") + 0.05);
			return <><Congere p={[-4.7, 0, Z + 1.3]} /><MotSable texte="SALUT" p={[-4.7, 0.24, Z + 1.3]} h={1.25} k={ko} />
				<Ac nom="Leo" t={t} {...LEO} objetD={<Baton />} pos={[-4.8, 0, Z - 1.1]} lacet={0} a={{...pose("aGenoux", t), brasD: [86 + 6 * sin(t * 9), -4, 8, 0, -10], brasG: [30, 8, 40], cou: [8, 0, 0], taille: [10, 0, 0]}} vif={0.3} parties={VIF.tete} expr="determine" regard={[0.1, -0.5]} /></>;
		}},
	{n: "8c", t: M(8, "avec") - 0.05, vue: {de: [-8.6, 5.6, Z + 1.0], vers: [1.2, 5.6, Z + 0.3], a: [-7.0, 5.6, Z + 1.2], aVers: [1.4, 5.7, Z + 0.4], fov: 46, flou: 2}, lum: "eau", lieu: SANS_POISSONS, sujet: [2.2, 5.0, Z + 0.6], rayon: 3.4,
		jeu: ({t}) => <><MotBulles texte="NINA" p={[0.9, 7.0, Z + 0.4]} de={[2.0, 4.3, Z + 0.7]} t={t} k={k01(t, M(8, "avec") - 0.05, M(8, "Nina", 0.5))} h={0.85} lacet={-90} />
			<Ac nom="Nina" t={t} {...NINA_V} pos={[2.4, 0, Z + 0.6]} lacet={-100} a={{...MAINS, brasG: [70, 14, 40, 0, 0]}} expr="sourire" regard={[-0.3, 0.1]} /></>},
	{n: "8d", t: M(8, "Nina") - 0.12, vue: {de: [-7.6, 5.7, Z - 0.6], vers: [1.2, 5.8, Z + 0.3], a: [-6.0, 5.7, Z - 0.2], aVers: [1.3, 5.9, Z + 0.4], fov: 40, flou: 2}, lum: "eau", lieu: SANS_POISSONS, sujet: [1.6, 5.4, Z + 0.4], rayon: 3,
		jeu: ({t}) => <><MotBulles texte="NINA" p={[0.9, 7.0, Z + 0.4]} de={[2.0, 4.3, Z + 0.7]} t={t} k={1} monte={(t - M(8, "Nina")) * 0.3} h={0.85} lacet={-90} />
			<Ac nom="Nina" t={t} {...NINA_V} pos={[2.4, 0, Z + 0.6]} lacet={-100} a={{...MAINS, brasG: [70, 14, 40, 0, 0]}} expr="joie" regard={[-0.3, 0.1]} /></>},
	// ======================================== ligne 9 : elle fait signe, ils la suivent chacun de son côté, jusqu'aux rochers
	{n: "9a", t: L(9), vue: {de: [0, 4.8, Z9(L(9)) - 11.5], vers: [0, 4.3, Z9(L(9)) + 4], a: [0, 4.8, Z9(L(9) + 2) - 11.5], aVers: [0, 4.3, Z9(L(9) + 2) + 4], fov: 64, flou: 1}, sujet: [0, 4.7, Z9(L(9))], rayon: 6, lum: "sable", kf: lineaire,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO} pos={[-2.4, 0, Z9(t)]} lacet={180} a={pose("marcher", t, {vitesse: 1.15})} parties={VIF.marche} expr="sourire" regard={[0.6, 0]} />
			<Ac nom="Nina" t={t} {...NINA_V} pos={[2.4, 0, Z9(t)]} lacet={180} a={{...pose("marcher", t + 0.5, {vitesse: 1.15}), brasD: [88, 8, 40 + 20 * sin(t * 7)]}} parties={VIF.marche} expr="joie" regard={[-0.6, 0]} /></>},
	{n: "9b", t: M(9, "Tout") - 0.1, vue: {de: [0, 10.5, Z9(M(9, "Tout")) + 17], vers: [0, 4.0, Z9(M(9, "Tout")) - 6], a: [0, 10.0, Z9(L(10)) + 17], aVers: [0, 4.0, Z9(L(10)) - 6], fov: 52, flou: 1}, sujet: [0, 4.6, Z9(M(9, "Tout"))], rayon: 6, kf: lineaire,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO} pos={[-2.4, 0, Z9(t)]} lacet={180} a={pose("marcher", t, {vitesse: 1.15})} parties={VIF.marche} expr="sourire" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={[2.4, 0, Z9(t)]} lacet={180} a={{...pose("marcher", t + 0.5, {vitesse: 1.15}), brasD: [88, 8, 40 + 20 * sin(t * 7)]}} parties={VIF.marche} expr="joie" /></>},
	// ======================================== ligne 10 : le mur est plus fin, on s'entend
	{n: "10a", t: L(10), vue: {de: [-8.4, 6.4, -147.5], vers: [-0.2, 3.4, -162], a: [-7.4, 5.8, -150.6], aVers: [-0.1, 3.4, -162], fov: 48, flou: 2}, sujet: [0, 3.6, CZ + 1.2], rayon: 5,
		jeu: ({t}) => <Duo t={t} l={{expr: [[0, "sourire"], [M(10, "s'entend"), "joie"]]}} n={{expr: [[0, "sourire"], [M(10, "s'entend"), "joie"]]}} />},
	// ======================================== ligne 11 : « Tu m'entends ? »
	{n: "11a", t: L(11) - 0.12, vue: gros([NINA_S[0], HS + 0.2, NINA_S[2]], -48, 8.6, {fov: 30, flou: 4, pas: 1.3, tourne: 10}), lum: "eau", sujet: [NINA_S[0], HS + 0.2, NINA_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} leo={false} n={{qui: "nina", expr: "sourire", regard: [-0.2, 0], a: {...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [26, 6, 40, 12, 14], ...parleNina(t, 11, "mur")}}} />},
	{n: "11b", t: L(11, 1) + 0.04, vue: gros([LEO_S[0], HS + 0.2, LEO_S[2]], 48, 8.6, {dy: -0.3, fov: 30, flou: 4, pas: 1.0, tourne: -8}), sujet: [LEO_S[0], HS + 0.2, LEO_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} nina={false} l={{expr: [[0, "surpris"], [L(11, 1) + 0.45, "joie"]], a: {...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [26, 6, 40, 12, 14], ...sursaut(t, L(11, 1) - 0.1, 0.9, false)}}} />},
	// ======================================== ligne 12 : sa voix faisait des bulles (insert)
	{n: "12a", t: L(12) - 0.05, vue: {de: [0, 3.9, -146.0], vers: [0, 3.2, -160.8], a: [0, 3.8, -148.6], aVers: [0, 3.2, -160.8], fov: 56, flou: 2}, lum: "eau", sujet: [0, 3.4, -160.8], rayon: 6,
		jeu: ({t}) => <><Duo t={t} bulles={false} l={{expr: [[0, "sourire"], [L(12, 0.55), "surpris"]]}} n={{expr: "joie"}} />
			<BullesVoix de={[NINA_S[0] - 0.7, HS - 0.7, NINA_S[2] - 0.1]} dir={[-1, 0.0, 0.0]} t={t} t0={L(12) - 0.1} t1={L(12, 0.85)} taux={14} vit={2.5} vie={1.85} taille={0.2} eclate leve={0.1} /></>},
	// ======================================== ligne 13 : tous les jours, à seize heures
	{n: "13a", t: L(13), vue: {de: [-8.4, 6.2, -147.5], vers: [-0.6, 3.4, -161.4], a: [-6.8, 5.4, -150.0], aVers: [-0.6, 3.4, -161.4], fov: 46, flou: 1}, sujet: [0, 3.6, CZ + 1.2], rayon: 5,
		ecl: {soleil: {c: "#ffd890", i: 4.6, dir: [-8, 20, 14]}},
		jeu: ({t}) => {const k = lis(k01(t, L(13), L(13) + 0.55));
			return <><Duo t={t} leo={false} n={{expr: "joie", a: {...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [150 + 10 * sin(t * 9), 14, 30, 0, 0]}}} />
				<Ac nom="Leo" t={t} {...LEO} pos={[-4.6, 0, mx(-150.4, -157.6, k)]} lacet={mx(185, 120, k)} a={pose("marcher", t, {vitesse: 1.3})} parties={VIF.marche} expr="joie" regard={[0.6, 0]} /></>;}},
	{n: "13b", t: L(13) + 0.58, vue: {de: [5.0, 3.6, -152.6], vers: [-1.4, 3.7, -160.8], a: [4.0, 3.9, -153.8], aVers: [-1.4, 3.7, -160.8], fov: 40, flou: 1}, sujet: [0, 3.6, CZ + 1.2], rayon: 5,
		ecl: {soleil: {c: "#f4f0ff", i: 3.0, dir: [-6, 26, 6]}, brume: ["#d8dcec", 200, 780]},
		jeu: ({t}) => <Duo t={t} l={{expr: "rire", a: {...pose("assis", t), brasG: [60 + 14 * sin(t * 5), 20, 50], brasD: [26, 6, 40]}}} n={{expr: "joie", a: {...pose("assis", t), brasD: [26, 6, 40], brasG: [150 + 10 * sin(t * 9), 14, 30, 0, 0]}}} /> },
	{n: "13c", t: L(13) + 1.02, vue: {de: [0.05, 7.6, -149.0], vers: [0, 3.2, -160.8], a: [0.05, 6.8, -151.2], aVers: [0, 3.2, -160.8], fov: 46, flou: 1}, sujet: [0, 3.6, CZ + 1.2], rayon: 5,
		ecl: {soleil: {c: "#ff9a4a", i: 5.4, dir: [-18, 7, 12]}},
		jeu: ({t}) => <Duo t={t} l={{expr: "sourire"}} n={{expr: "sourire", a: {...pose("assis", t), brasD: [26, 6, 40], brasG: [140 + 10 * sin(t * 9), 14, 30, 0, 0]}}} /> },
	{n: "13d", t: M(13, "seize") - 0.06, vue: {de: [-2.6, 11.0, -33], vers: [-11.1, 12.7, -42.4], a: [-5.2, 11.4, -35.5], aVers: [-11.1, 12.8, -42.4], fov: 30, flou: 0}, sujet: null, lieu: {heure: 16},
		jeu: () => null},
	// ======================================== lignes 14-15 : « C'est quoi, le soleil ? » / « Imagine un bain chaud… »
	{n: "14a", t: L(14) - 0.1, vue: gros([NINA_S[0], HS + 0.3, NINA_S[2]], -62, 8.4, {fov: 30, flou: 4, pas: 1.2, tourne: 14}), lum: "eau", sujet: [NINA_S[0], HS + 0.3, NINA_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} leo={false} n={{qui: "nina", expr: [[0, "surpris"], [M(14, "le"), "sourire"]], a: {...pose("assis", t), brasG: [26, 6, 40, 12, 14], brasD: [26, 6, 40, 12, 14], ...parleNina(t, 14, "ouverte")}}} /> },
	{n: "15a", t: L(15) - 0.05, vue: gros([LEO_S[0], HS + 0.3, LEO_S[2]], 78, 8.2, {fov: 30, flou: 4, pas: 1.2, tourne: -8, dy: -0.4}), sujet: [LEO_S[0], HS + 0.3, LEO_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} nina={false} l={{qui: "narr", expr: "sourire", a: {...pose("assis", t), brasG: [mx(30, 150, lis(k01(t, M(15, "bain"), M(15, "chaud")))), 24, 20, 0, 0], brasD: [26, 6, 40, 12, 14], cou: [-6, 0, 0]}, regard: [0, 0.4]}} /> },
	{n: "15b", t: M(15, "mais") - 0.05, vue: gros([LEO_S[0], HS + 0.3, LEO_S[2]], 70, 8.6, {fov: 32, flou: 3, pas: 1.4, tourne: -10, dy: -2.2, vy: 0.7}), sujet: [LEO_S[0], HS + 0.5, LEO_S[2]], rayon: 3,
		jeu: ({t}) => <Duo t={t} nina={false} l={{qui: "narr", expr: "joie", a: {...pose("assis", t), brasG: [165, 24, 14, 0, 0], brasD: [26, 6, 40, 12, 14], cou: [-12, 0, 0]}, regard: [0, 0.9]}} /> },
	// ======================================== ligne 16 : elle a ri, des bulles partout
	{n: "16a", t: L(16) - 0.06, vue: gros([NINA_S[0], HS + 0.3, NINA_S[2]], -44, 8.4, {fov: 30, flou: 4, pas: 1.0, tourne: 10}), lum: "eau", sujet: [NINA_S[0], HS + 0.3, NINA_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} leo={false} bulles={false} n={{extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.4})), flotte: 0.4, expr: "rire", a: {...pose("assis", t), taille: [-4 + 2 * Math.abs(sin(t * 8)), 0, 0], cou: [-6, 0, 2], brasD: [30, 18, 70], brasG: [30, 18, 70]}, parties: ["taille", "epaules"] as Partie[], vif: 0.6}} />},
	{n: "16b", t: M(16, "Des") - 0.1, vue: {de: [-9.0, 6.0, -151.0], vers: [0.4, 4.4, -161], a: [-7.8, 6.2, -153.2], aVers: [0.4, 4.6, -161], fov: 52, flou: 1}, lum: "eau", sujet: [0, 4, -160.8], rayon: 5,
		jeu: ({t}) => <><Duo t={t} bulles={false} l={{expr: "joie"}} n={{expr: "rire", a: {...pose("assis", t), taille: [-8 + 3 * Math.abs(sin(t * 8)), 0, 0], cou: [-14, 0, 4], brasD: [30, 18, 70], brasG: [30, 18, 70]}}} />
			<Bulles sources={[[2.6, 3.0, -160.2], [1.6, 3.4, -161.4], [3.8, 2.9, -161.0], [2.2, 3.1, -159.6], [0.9, 2.6, -160.4]]} t={t} n={10} haut={7} taille={0.17} /></>},
	// ======================================== lignes 17-18 : « Et toi… tu as la main chaude ? » / personne ne m'avait jamais tenu la main
	{n: "17a", t: L(17) - 0.1, vue: gros([NINA_S[0], HS + 0.25, NINA_S[2]], -40, 8.6, {fov: 28, flou: 4, pas: 1.3, tourne: 8}), lum: "eau", sujet: [NINA_S[0], HS + 0.3, NINA_S[2]], rayon: 2.6,
		jeu: ({t}) => <Duo t={t} leo={false} n={{qui: "nina", extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.4})), flotte: 0.4, expr: [[0, "sourire"], [M(17, "tu"), "triste"]], regard: [-0.3, -0.1], a: {...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [30, 6, 60, 0, 0], ...parleNina(t, 17, "ouverte"), taille: [0, 0, 0], cou: [0, 14, 2]}}} /> },
	{n: "17b", t: M(17, "tu") - 0.06, vue: {de: [-6.0, 5.6, -153.4], vers: [1.2, 3.9, -160.4], a: [-4.8, 5.0, -154.6], aVers: [1.3, 3.8, -160.4], fov: 26, flou: 3}, lum: "eau", sujet: [NINA_S[0] - 0.3, 3.7, NINA_S[2]], rayon: 2.8,
		jeu: ({t}) => <Duo t={t} leo={false} n={{qui: "nina", expr: "triste", regard: [-0.5, 0], a: {...pose("assis", t), brasD: [26, 6, 40, 12, 14], brasG: [mx(30, 92, lis(k01(t, M(17, "main") - 0.3, M(17, "chaude")))), 6, 18, 0, -6]}}} /> },
	{n: "18a", t: L(18) - 0.06, vue: gros([LEO_S[0] + 0.5, HS - 0.5, LEO_S[2]], 96, 8.2, {fov: 32, flou: 2, pas: 1.4, tourne: -4, dy: 2.4, vy: -0.4}), sujet: [LEO_S[0] + 0.5, HS - 0.3, LEO_S[2]], rayon: 3,
		jeu: ({t}) => <Duo t={t} nina={false} l={{expr: [[0, "surpris"], [M(18, "pas"), "triste"]], regard: [0.3, -0.8], a: {...pose("assis", t), brasG: [26, 6, 40, 12, 14], brasD: mixA([30, 8, 14, 0, -50], [66, -24, 124, 30, 10], imp(t, M(18, "savais") - 0.1)), cou: [14, 0, 0]}}} /> },
	{n: "18b", t: M(18, "Personne") - 0.05, vue: gros([LEO_S[0] + 0.5, HS - 0.5, LEO_S[2]], 96, 8.2, {fov: 32, flou: 2, pas: 1.4, tourne: -4, dy: 2.4, vy: -0.4}), sujet: [LEO_S[0] + 0.5, HS - 0.3, LEO_S[2]], rayon: 3,
		jeu: ({t}) => <Duo t={t} nina={false} l={{expr: "triste", regard: [0.5, -0.9], a: {...pose("assis", t), brasG: [26, 6, 40, 12, 14], brasD: [mx(40, 80, lis(k01(t, M(18, "tenu") - 0.3, M(18, "main")))), -26, 50, 0, -50], cou: [14, 0, 0]}}} /> },
	// ======================================== lignes 19-20 : le cœur gravé, 1526, « Avant nous. »
	{n: "19a", t: L(19) - 0.06, vue: {de: [0, 5.2, -145.4], vers: [-0.4, 2.8, -161], a: [0, 4.6, -148.0], aVers: [-0.4, 2.7, -161], fov: 48, flou: 2}, sujet: [-0.4, 3, -160.8], rayon: 6,
		jeu: ({t}) => <Duo t={t} l={{expr: "sourire"}} n={{expr: "sourire"}} /> },
	{n: "19b", t: M(19, "il") - 0.08, vue: {de: [-4.4, 1.9, -158.0], vers: [-1.62, 0.9, -162.4], a: [-3.9, 1.3, -160.6], aVers: [-1.62, 0.78, -162.4], fov: 32, flou: 4}, sujet: [-1.65, 0.8, -162.4], rayon: 1.6, jeu: ({t}) => <Duo t={t} leo={false} nina={false} /> },
	{n: "19c", t: M(19, "Deux") - 0.1, vue: {de: [-4.8, 2.0, -160.2], vers: [-1.62, 0.9, -162.4], a: [-4.0, 1.5, -160.8], aVers: [-1.62, 0.84, -162.4], fov: 30, flou: 4}, sujet: [-1.65, 0.8, -162.4], rayon: 1.6, jeu: () => null},
	{n: "19d", t: M(19, "Et") - 0.05, vue: {de: [-3.9, 1.2, -161.6], vers: [-1.65, 0.8, -162.4], a: [-3.1, 1.0, -161.8], aVers: [-1.65, 0.78, -162.4], fov: 24, flou: 5}, sujet: [-1.65, 0.8, -162.4], rayon: 1.4, jeu: () => null},
	{n: "20a", t: L(20) - 0.05, vue: {de: [-1.7, 1.3, -157.3], vers: [-1.62, 0.8, -162.4], a: [0.0, 4.4, -146.8], aVers: [0.0, 3.7, -160.8], fov: 42, flou: 3}, sujet: [-1.5, 2, -161.5], rayon: 4, kf: lineaire,
		jeu: ({t}) => <Duo t={t} l={{expr: "triste", regard: [0.2, -0.3]}} n={{expr: "triste"}} /> },
	{n: "20b", t: M(20, "Avant") - 0.05, vue: {de: [0, 4.3, -146.5], vers: [0, 3.7, -160.8], a: [0, 4.2, -149.6], aVers: [0, 3.7, -160.8], fov: 58, flou: 2}, sujet: [0, 3.6, -160.8], rayon: 6,
		jeu: ({t}) => <Duo t={t} l={{expr: "triste"}} n={{expr: "triste"}} /> },
	// ======================================== ligne 21 : le maire derrière la dune
	{n: "21a", t: L(21) - 0.06, vue: gros([-19, 14.5, 66], 22, 11.5, {fov: 40, flou: 2, pas: 2.2, tourne: 10, dy: 0.1}), sujet: [-19, 15.0, 66], rayon: 3.4,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...(MAIRE_JUMELLES(0.9) as Tenue4)} pos={[-19, 11.3, 66]} lacet={48} a={{brasD: [40 + 6 * sin(t * 5.3), 10, 112 + 9 * sin(t * 4.1), 0, 0], brasG: [42 + 5 * sin(t * 4.4 + 1), 10, 108 + 8 * sin(t * 3.7), 0, 0], cou: [-4 + 3 * sin(t * 2.2), 8 * sin(t * 1.3), 0]}} expr="mepris" /> },
	{n: "21b", t: M(21, "Le") - 0.08, vue: gros([-19, 16.2, 66], 20, 8.6, {fov: 30, flou: 4, pas: 1.4, tourne: 14}), sujet: [-19, 16.3, 66], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...(MAIRE_JUMELLES(0.7) as Tenue4)} pos={[-19, 11.3, 66]} lacet={70} a={{brasD: [40 + 6 * sin(t * 5.3), 10, 112 + 9 * sin(t * 4.1), 0, 0], brasG: [42 + 5 * sin(t * 4.4 + 1), 10, 108 + 8 * sin(t * 3.7), 0, 0], cou: [-4 + 3 * sin(t * 2.2), 8 * sin(t * 1.3), 0]}} expr={[[0, "mepris"], [M(21, "maire"), "determine"]]} /> },
	// ======================================== ligne 22 : barrières, gardien, affiche
	{n: "22a", t: L(22) - 0.05, vue: {de: [-12, 4.4, -140], vers: [-5, 3.4, -150], a: [-10.4, 4.6, -141.4], aVers: [-5, 3.4, -150.4], fov: 44, flou: 2}, lieu: {barrieres: true, lanterne: 0}, sujet: [GARDE[0], 4.4, GARDE[2]], rayon: 4,
		jeu: ({t}) => <><Affiche p={AFFICHE} />
			<Ac nom="Garde" t={t} {...(GARDIEN_ARME(0, 0) as Tenue4)} pos={GARDE} lacet={-37} a={{brasD: [8, 6], brasG: [10, 8]}} expr="determine" /></> },
	{n: "22b", t: M(22, "Et") - 0.1, vue: {de: [-8.6, 3.7, -135.5], vers: [-8.8, 3.0, -147.4], a: [-8.8, 3.3, -139.5], aVers: [-9.0, 3.0, -147.4], fov: 30, flou: 2}, lieu: {barrieres: true, lanterne: 0}, sujet: null, st: 1660,
		jeu: () => <Affiche p={AFFICHE} /> },
	{n: "22c", t: M(22, "Pour") - 0.2, vue: {de: [-9.0, 3.4, -136.6], vers: [-9.0, 3.0, -147.4], a: [-9.0, 3.2, -139.4], aVers: [-9.0, 3.0, -147.4], fov: 34, flou: 0}, lieu: {barrieres: true, lanterne: 0}, sujet: null, st: 1600,
		jeu: ({t}) => <Affiche p={AFFICHE} pulse={1 + sin(t * 8) * 0.3} /> },
	// ======================================== ligne 23 : la mère de Nina
	{n: "23a", t: L(23) - 0.05, vue: {de: [-4.6, 4.8, -151.0], vers: [4.0, 4.2, -158.2], a: [-3.4, 4.7, -152.0], aVers: [4.6, 4.2, -158.4], fov: 42, flou: 2}, lum: "eau", sujet: [4.0, 4.2, -158.2], rayon: 5,
		jeu: ({t}) => {const k = lis(k01(t, L(23, 0.1), M(23, "bras", 0.6)));
			return <><Ac nom="Nina" t={t} {...NINA_V} pos={[mx(2.1, 4.9, k), 0, -158.2]} lacet={mx(-90, -75, k)} a={{brasD: [8, 6, 14], brasG: [mx(20, 60, k), 30, 24], taille: [-8 * k, 0, 0], cou: [0, 0, 0]}} expr={[[0, "joie"], [L(23, 0.1), "surpris"]]} regard={[-0.7, 0]} />
				<Ac nom="Mere" t={t} {...MERE_V} pos={[mx(5.2, 8.0, k), 0, -158.0]} lacet={90} a={{brasD: [-86, -6, 14, 0, 0], brasG: [10, 8, 20], taille: [8 * k, 0, 0]}} expr="peur" regard={[-0.2, 0]} /></>;}},
	{n: "23b", t: M(23, "Elle") - 0.1, vue: gros([5.6, 4.6, -156], -38, 9.4, {fov: 32, flou: 4, pas: 1.4, tourne: 8}), lum: "eau", sujet: [5.6, 4.7, -156], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Mere" t={t} {...MERE_V} pos={[5.6, 0, -156]} lacet={-38} a={MAINS} expr={[[0, "triste"], [M(23, "fâchée"), "neutre"]]} regard={[-0.6, 0]} humeur="tendu" /> },
	{n: "23c", t: M(23, "Elle", 0, 1) - 0.1, vue: gros([5.6, 4.6, -156], -38, 9.0, {fov: 28, flou: 4, pas: 1.8, tourne: 10}), lum: "eau", sujet: [5.6, 4.7, -156], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Mere" t={t} {...MERE_V} pos={[5.6, 0, -156]} lacet={-38} a={{...MAINS, brasD: [60, 14, 90, 0, 0], brasG: [14, 8, 30]}} expr={[[0, "neutre"], [M(23, "terrifiée") - 0.1, "horreur"]]} regard={[-0.4, 0.1]} vif={0.6} /> },
	// ======================================== ligne 24 : « Ce soir. Minuit. »
	{n: "24a", t: L(24) - 0.1, vue: {de: [10.8, 4.6, -146.0], vers: [4.4, 4.5, -154.8], a: [9.6, 4.6, -145.4], aVers: [4.6, 4.5, -152], fov: 34, flou: 3}, lum: "eau", sujet: [4.5, 4.6, -154.6], rayon: 3,
		jeu: ({t}) => <Ac nom="Nina" t={t} {...NINA_V} pos={[4.2, 0, mx(-156.5, -150.5, lis(k01(t, L(24), L(24, 1.5))))]} lacet={30} a={{...pose("marcher", t, {vitesse: 1.0}), cou: [0, 62, 0], brasD: mixA([20, 6, 30, 0, 0], [72, 34, 118, 0, 0], imp(t, L(24) - 0.1))}} parties={VIF.marche} qui="nina" expr="peur" regard={[-0.8, 0]} />},
	// ======================================== ligne 25 : minuit, il passe sous les barrières, elle est là
	{n: "25a", t: L(25) - 0.1, vue: {de: [-0.2, 2.0, -158.8], vers: [-3.8, 1.5, -148.5], a: [-0.5, 1.9, -159.8], aVers: [-3.8, 1.5, -148.8], fov: 56, flou: 1}, lum: "nuit", lieu: {...Nuit, lanterne: 0.35}, sujet: [-3.4, 1.7, -151.0], rayon: 4.6,
		ecl: {face: {c: "#a8c0ff", i: 2.2, az: 0, el: 8}, forcePerso: 0.8, etal: {expo: 0.78}, hemi: ["#6a7ae8", "#101840", 0.7]},
		jeu: ({t}) => {const k = lis(k01(t, L(25, 0.05), M(25, "barrières", 0.9)));
			return <><Ac nom="Leo" t={t} {...LEO} pos={[-3.4, 0, mx(-143.8, -149.0, k)]} lacet={180} a={{racine: [-1.1 + 0.1 * Math.abs(sin(t * 6)), 76 + 5 * sin(t * 6), 4 * sin(t * 6)], brasD: [150 + 30 * sin(t * 6), 10, 8 + 24 * Math.max(0, sin(t * 6)), 0, 0], brasG: [140 - 30 * sin(t * 6), -10, 8 + 24 * Math.max(0, -sin(t * 6)), 0, 0], jambeD: [-30 + 26 * sin(t * 6), 70, 0, 0], jambeG: [-6 - 26 * sin(t * 6), 50, 0, 0], cou: [-62 + 6 * sin(t * 3), 8 * sin(t * 6), 0], taille: [8, 0, 12 * sin(t * 6)]}} vif={1.0} parties={VIF.tete} expr="peur" regard={[0, 0.3]} />
				<Ac nom="Garde" t={t} {...(GARDIEN_ARME(1, 0) as Tenue4)} pos={[-7.4, 0, -146.6]} lacet={190} a={{brasD: [10, 6], brasG: [12, 8], cou: [20 + 22 * Math.pow(0.5 + 0.5 * sin(t * 1.3), 3) * ((t * 0.32) % 1 > 0.93 ? 0 : 1), 10, 8], taille: [4 * sin(t * 1.3), 0, 0]}} expr="endormi" />
				<pointLight color="#ffb050" intensity={6} distance={9} decay={2} position={[-6.4, 3.4, -147.6]} /></>;}},
	{n: "25b", t: M(25, "Elle") - 0.1, vue: {de: [-6.5, 3.2, -158.8], vers: [1.8, 4.9, -161.0], a: [-5.6, 3.6, -157.8], aVers: [1.8, 4.9, -161.0], fov: 44, flou: 2}, lum: "nuit", lieu: Nuit, sujet: [1.9, 4.5, -160.8], rayon: 3, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Nina" t={t} {...NINA_V} pos={NINA_N} lacet={-90} a={MAINS} expr={[[0, "triste"], [M(25, "là"), "sourire"]]} regard={[-0.5, 0]} /> },
	// ======================================== lignes 26-27 : « Demain, on ne se verra plus jamais. » / « Mais avant… »
	{n: "26a", t: L(26) - 0.08, vue: gros([NINA_N[0], 4.5, NINA_N[2]], -76, 8.4, {fov: 30, flou: 3, pas: 1.4, tourne: 4, dy: 0.0}), lum: "nuit", lieu: Nuit, sujet: [NINA_N[0], 4.7, NINA_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><ParoleNina t={t} bouche={[NINA_N[0] - 0.62, 3.95, NINA_N[2] - 0.1]} /><Ac nom="Nina" t={t} {...NINA_GP} pos={[NINA_N[0] + nx(t, 26), 0, NINA_N[2]]} lacet={-90} a={{...MAINS, ...parleNina(t, 26, "poitrine")}} qui="nina" expr="triste" regard={[-0.4, -0.1]} humeur="triste" /></>},
	{n: "27a", t: L(27) - 0.05, vue: gros([NINA_N[0], 4.5, NINA_N[2]], -76, 8.4, {fov: 28, flou: 3, pas: 1.2, tourne: 4, dy: 0.0}), lum: "nuit", lieu: Nuit, sujet: [NINA_N[0], 4.7, NINA_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><ParoleNina t={t} bouche={[NINA_N[0] - 0.62, 3.95, NINA_N[2] - 0.1]} /><Ac nom="Nina" t={t} {...NINA_GP} pos={[NINA_N[0] + nx(t, 27), 0, NINA_N[2]]} lacet={-90} a={{...MAINS, ...parleNina(t, 27, "poitrine")}} qui="nina" expr={[[0, "triste"], [M(27, "je"), "determine"]]} regard={[-0.5, -0.5]} humeur="triste" /></>},
	{n: "27b", t: M(27, "Si") - 0.08, vue: gros([LEO_N[0], 4.55, LEO_N[2]], 58, 8.4, {fov: 28, flou: 3, pas: 1.2, tourne: -12, dy: -0.3}), lum: "nuit", lieu: SANS_MEDUSES, sujet: [LEO_N[0], 4.7, LEO_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={MAINS} expr="surpris" regard={[0.6, 0]} /> },
	{n: "27c", t: M(27, "ta") - 0.02, vue: gros([NINA_N[0], 4.5, NINA_N[2]], -76, 9.0, {fov: 26, flou: 3, pas: 1.6, tourne: 4, dy: 0.0}), lum: "nuit", lieu: Nuit, sujet: [NINA_N[0], 4.7, NINA_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><ParoleNina t={t} bouche={[NINA_N[0] - 0.62, 3.95, NINA_N[2] - 0.1]} /><Ac nom="Nina" t={t} {...NINA_GP} pos={[NINA_N[0] + nx(t, 27), 0, NINA_N[2]]} lacet={-90} a={{...MAINS, ...parleNina(t, 27, "mur")}} qui="nina" expr={[[0, "determine"], [M(27, "chaude"), "triste"]]} regard={[-0.7, 0.1]} /></>},
	// ======================================== ligne 28 : sa main monte vers le mur
	{n: "28a", t: L(28) - 0.08, vue: {de: [-5.8, 5.4, -151.2], vers: [0.4, 3.9, -160.9], a: [-4.8, 5.0, -153.0], aVers: [0.4, 3.9, -160.9], fov: 38, flou: 1}, lum: "nuit", lieu: SANS_MEDUSES, sujet: [0.4, 4.1, -160.9], rayon: 5, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><LumieresMains /><Membrane p={[0, 3.85, -162.3]} t={t} k={0.1} />
			<Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{brasD: [8, 8, 14], brasG: [mx(10, 90, lis(k01(t, M(28, "levé"), M(28, "main", 0.9)))), 4, 8, 0, 0]}} expr="surpris" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={NINA_N} lacet={-90} a={{brasG: [8, 8, 14], brasD: [mx(10, 90, lis(k01(t, M(28, "levé"), M(28, "main", 0.9)))), 4, 8, 0, 0]}} expr="determine" regard={[-0.5, 0.1]} /></>},
	{n: "28b", t: M(28, "À") - 0.05, vue: {de: [-1.9, 4.4, -148.6], vers: [0, 3.9, -161.0], a: [-1.5, 4.3, -150.8], aVers: [0, 3.9, -161.0], fov: 44, flou: 1}, lum: "nuit", lieu: SANS_MEDUSES, sujet: [0, 3.9, -160.8], rayon: 6, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><LumieresMains /><Membrane p={[0, 3.85, -162.3]} t={t} k={0.2} />
			<Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}} expr="surpris" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={NINA_N} lacet={-90} a={{brasG: [8, 8, 14], brasD: [90, 4, 8, 0, 0]}} expr="determine" /></>},
	// ======================================== ligne 29 : papi, le maire, la mère
	{n: "29a", t: L(29) - 0.05, vue: {de: [RS[0] - 1.0, RS[1] + 5.2, RS[2] + 8.4], vers: [RS[0] - 3.0, RS[1] + 2.9, RS[2] - 0.5], a: [RS[0] - 1.8, RS[1] + 4.6, RS[2] + 6.8], aVers: [RS[0] - 3.2, RS[1] + 2.9, RS[2] - 0.5], fov: 36, flou: 2}, lum: "nuit", sujet: [RS[0] - 2.6, RS[1] + 2.8, RS[2] - 0.5], rayon: 4, ecl: {face: {c: "#ffd8a8", i: 2.6, az: 0, el: 10}, force: 0.14},
		jeu: ({t}) => <group position={RS}><Piece o={[0, 0, 0]} lampe={[5, 4.6, -6]} i={26} fen="#3a4a9a" />
			<group position={[0, 0, -0.5]} rotation={[0, Math.PI / 2, 0]}><Lit o={[0, 0, 0]} couvrir={false} /></group>
			<mesh material={matUni("#8a3a3a", 0.95)} position={[1.9, 2.7, -0.5]} castShadow><boxGeometry args={[5.0, 1.7, 3.4]} /></mesh>
			<group position={[1.1, 2.6, -0.5]} rotation={[0, 0, Math.PI / 2]}><Ac nom="Papi" t={t} {...PAPI_LIT} pos={[0, 0, 0]} lacet={0} a={{brasD: [6, 6, 30], brasG: [6, 6, 30], cou: [4, 16 * sin(t * 1.7), 0]}} vif={0.5} parties={VIF.tete} expr="triste" regard={[0.3 * sin(t * 1.7), 0]} /></group></group>},
	{n: "29b", t: M(29, "Le") - 0.1, vue: {de: [RS[0] + 2.6, RS[1] + 5.0, RS[2] + 10.0], vers: [RS[0], RS[1] + 3.6, RS[2] - 3.0], a: [RS[0] + 1.6, RS[1] + 4.8, RS[2] + 8.6], aVers: [RS[0], RS[1] + 3.8, RS[2] - 3.0], fov: 38, flou: 2}, lum: "nuit", sujet: [RS[0], RS[1] + 4.0, RS[2] - 2.8], rayon: 4, ecl: {face: {c: "#ffd8a8", i: 2.6, az: 0, el: 10}, force: 0.14},
		jeu: ({t}) => <group position={RS}><Piece o={[0, 0, 0]} lampe={[4.5, 5.4, -4]} mur="#b89a78" i={26} fen="#ffd070" />
			<Lit o={[0, 0, 0]} couvrir={false} />
			<mesh material={matUni("#3a5a8a", 0.95)} position={[0, 2.0, 0.9]} castShadow><boxGeometry args={[5.4, 1.0, 4.8]} /></mesh>
			<Ac nom="Maire" t={t} {...(MAIRE as Tenue4)} pos={[0, 0.95, -2.7]} lacet={0} a={{...pose("assis", t), brasD: [50, 4, 70, 0, 0], brasG: [46, 4, 80, 0, 0], cou: [6, 0, 0]}} parties={VIF.assis} expr={[[0, "mepris"], [M(29, "prison"), "determine"]]} regard={[0, -0.2]} /></group>},
	{n: "29c", t: M(29, "Sa") - 0.1, vue: {de: [RE[0] - 8.8, RE[1] + 5.4, RE[2] - 3.6], vers: [RE[0] - 2.0, RE[1] + 3.8, RE[2]], a: [RE[0] - 7.4, RE[1] + 5.0, RE[2] - 2.2], aVers: [RE[0] - 2.0, RE[1] + 3.9, RE[2]], fov: 38, flou: 3}, lum: "eau", sujet: [RE[0] - 2.0, RE[1] + 4.2, RE[2]], rayon: 3, ecl: {face: {c: "#ffe6d0", i: 4, az: 0, el: 8}, force: 0.5},
		jeu: ({t}) => <group position={RE}><Piece o={[0, 0, 0]} lampe={[-4, 6, 4]} mur="#5a8aa0" sol="#4a5a5a" lampeC="#9adcff" i={40} />
			<Lit o={[0, 0, 0]} h={0.55} couv="#2a5a8a" />
			<Ac nom="Mere" t={t} {...MERE_V} pos={[-2.0, 0, 0]} lacet={-90} a={{...pose("assis", t), brasD: [30, 10, 80, 20, 10], brasG: [34, 10, 90, 20, 10], cou: [4, -8, 0]}} parties={VIF.assis} expr={[[0, "triste"], [M(29, "peur"), "peur"]]} regard={[-0.8, 0]} /></group>},
	// ======================================== lignes 30-35 : les derniers instants
	{n: "30a", t: L(30) - 0.1, vue: gros([LEO_N[0], 4.55, LEO_N[2]], 58, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: -12, dy: -0.3}), lum: "nuit", lieu: SANS_MEDUSES, sujet: [LEO_N[0], 4.7, LEO_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{...MAINS, ...hausse(t, M(30, "On") - 0.1)}} qui="narr" expr={[[0, "peur"], [M(30, "On"), "gene"]]} regard={[0.7, 0]} humeur="nerveux" /> },
	{n: "31a", t: L(31) - 0.08, vue: gros([NINA_N[0], 4.45, NINA_N[2]], -58, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: 12, dy: 0.0}), lum: "nuit", lieu: Nuit, sujet: [NINA_N[0], 4.7, NINA_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><ParoleNina t={t} bouche={[NINA_N[0] - 0.62, 3.95, NINA_N[2] - 0.1]} /><Ac nom="Nina" t={t} {...NINA_GP} pos={[NINA_N[0] + nx(t, 31), 0, NINA_N[2]]} lacet={-90} a={{...MAINS, ...parleNina(t, 31, "ouverte")}} qui="nina" expr={[[0, "triste"], [M(31, "T'as"), "malice"]]} regard={[-0.7, 0]} /></>},
	{n: "32a", t: L(32) - 0.14, vue: gros([LEO_N[0], 4.55, LEO_N[2]], 58, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: -12, dy: -0.3}), lum: "nuit", lieu: SANS_MEDUSES, sujet: [LEO_N[0], 4.7, LEO_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{...MAINS, cou: [6 * Math.max(0, sin((t - L(32)) * 8)) * (t > L(32) - 0.1 && t < L(32) + 0.7 ? 1 : 0), 0, 0]}} vif={0.6} qui="narr" expr={[[0, "gene"], [L(32), "sourire"]]} regard={[0.8, 0]} /> },
	{n: "33a", t: L(33) - 0.08, vue: gros([NINA_N[0], 4.45, NINA_N[2]], -58, 8.4, {fov: 28, flou: 3, pas: 1.2, tourne: 12, dy: 0.0}), lum: "nuit", lieu: SANS_MEDUSES, sujet: [NINA_N[0], 4.6, NINA_N[2]], rayon: 2.8, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <><ParoleNina t={t} bouche={[NINA_N[0] - 0.62, 3.95, NINA_N[2] - 0.1]} /><Ac nom="Nina" t={t} {...NINA_GP} pos={[NINA_N[0] + nx(t, 33), 0, NINA_N[2]]} lacet={-90} a={{...MAINS, ...parleNina(t, 33, "ouverte")}} qui="nina" ouverts expr={[[0, "sourire"], [M(33, "ensemble"), "determine"]]} regard={[-0.9, 0]} /></>},
	{n: "33b", t: M(33, "Un") - 0.22, vue: {de: [-0.9, 4.4, -145.6], vers: [0, 4.3, -161.4], a: [-0.8, 4.4, -146.8], aVers: [0, 4.3, -161.4], fov: 46, flou: 1}, lum: "nuit", lieu: SANS_MEDUSES, sujet: [0, 3.9, -161.2], rayon: 6, ecl: {face: FACE_NUIT},
		jeu: ({t}) => {const m = lis(k01(t, M(33, "Un") - 0.2, M(33, "Un") + 0.3));
			return <><LumieresMains /><Membrane p={[0, 3.85, -162.3]} t={t} k={0.3} /><Bulles sources={[[0.1, 3.3, -162.0], [-0.1, 3.5, -162.5]]} t={t} n={5} haut={2.6} taille={0.05} />
			<Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{brasG: [mx(50, 90, m), 4, 8, 0, 0], brasD: [8, 8, 14]}} expr="determine" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={NINA_N} lacet={-90} a={{brasG: [8, 8, 14], brasD: [mx(50, 90, m), 4, 8, 0, 0]}} qui="nina" expr="determine" /></>;}},
	{n: "34a", t: L(34) - 0.05, vue: gros([LEO_N[0], 4.5, LEO_N[2]], 62, 7.6, {fov: 22, flou: 3, pas: 1.4, tourne: -12, dy: -0.3}), lum: "nuit", lieu: SANS_MEDUSES, sujet: [LEO_N[0], 4.6, LEO_N[2]], rayon: 2.4, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO} pos={LEO_N} lacet={90} a={{brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}} qui="narr" expr="determine" regard={[0.8, 0]} /> },
	{n: "34b", t: M(34, "Deux") + 0.4, vue: gros([NINA_N[0], 4.5, NINA_N[2]], -62, 7.6, {fov: 22, flou: 3, pas: 1.4, tourne: 12, dy: 0.0}), lum: "nuit", lieu: Nuit, sujet: [NINA_N[0], 4.6, NINA_N[2]], rayon: 2.4, ecl: {face: FACE_NUIT},
		jeu: ({t}) => <Ac nom="Nina" t={t} {...NINA_GP} pos={NINA_N} lacet={-90} a={{brasG: [8, 8, 14], brasD: [90, 4, 8, 0, 0]}} expr="determine" regard={[-0.8, 0]} /> },
	{n: "35a", t: M(35, "Trois") - 0.57, vue: {de: [-0.9, 4.4, -146.4], vers: [0, 4.3, -161.4], a: [-0.8, 4.4, -147.6], aVers: [0, 4.3, -161.4], fov: 46, flou: 1}, lum: "nuit", lieu: SANS_MEDUSES, sujet: [0, 3.9, -161.2], rayon: 6, ecl: {face: FACE_NUIT}, kf: lineaire,
		jeu: ({t}) => {const a = lis(k01(t, M(35, "Trois") - 0.5, M(35, "Trois") + 0.2));
			return <><LumieresMains i={11} /><Membrane p={[0, 3.85, -162.3]} t={t} k={0.45 + 0.55 * lis(k01(t, M(35, "Trois") - 0.35, M(35, "Trois") + 0.2))} /><Bulles sources={[[0.1, 3.3, -162.0], [-0.1, 3.5, -162.5]]} t={t} n={5} haut={2.6} taille={0.05} />
			<Ac nom="Leo" t={t} {...LEO} pos={[mx(LEO_N[0], LEO_N[0] + 0.3, a), 0, LEO_N[2]]} lacet={90} a={{brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}} expr="determine" />
			<Ac nom="Nina" t={t} {...NINA_V} pos={[mx(NINA_N[0], NINA_N[0] - 0.3, a), 0, NINA_N[2]]} lacet={-90} a={{brasG: [8, 8, 14], brasD: [90, 4, 8, 0, 0]}} expr="determine" /></>;}},
];
// la fin du plan 34b est celle de 35a ; vérification de l'ordre des plans (pour ne pas lire un plan qui commence avant le précédent)
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MUR.O[0], q[1] + MUR.O[1], q[2] + MUR.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent) + poussées rapides sur les moments forts + secousse au grondement final
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	const kp = (PUSH[p.n] ?? []).reduce((acc, [t0, dd, kk]) => acc + kk * (1 - Math.pow(1 - k01(t, t0, t0 + dd), 3)), 0);
	if (kp > 0) {vue.de = vue.de.clone().lerp(vue.vers, kp); if (vue.a && vue.aVers) vue.a = vue.a.clone().lerp(vue.aVers, kp);}
	if (p.n === "35a") vue.secousse = 0.07 * lis(k01(t, T_TROIS_LEO - 0.15, T_TROIS_LEO + 0.1));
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
const AFF: [string[], string][] = [[["mille", "cinq", "cent", "vingt-six"], "1526"], [["seize", "heures"], "16 h"], [["Douze", "ans"], "12 ans"]];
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
const COUL: [RegExp, string][] = [[/sous|l'eau|d'eau/i, "#6ad0ff"], [/sable/i, "#ffc860"], [/^mur|\bmur\b|toucher/i, "#ffd93b"], [/nina/i, "#ff9ad0"], [/1526|minuit|ensemble|trois|16 h|12 ans/i, "#ffd93b"]];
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
/** Noir sec après « Trois ». */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
/** « Trois. » de Léo (prise du cache de la voix de Sacha, calée au niveau du narrateur) superposé à celui de Nina. */
export const MurEau: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* v6 : plus de musique (demande de Sacha) : voix, « Trois. » de Léo et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(T_TROIS_LEO * 30)}><Audio src={staticFile(`ep/${SLUG}/trois-leo.wav`)} /></Sequence>
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="Il se passe quoi, d'après toi ?" />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `sansTexte` (image sans sous-titres, pour le fond du carton) ; `repere` ignoré. */
export const N_RELECTURE_MUREAU = PLANS.length * 3;
export const PLANS_MUREAU = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMurEau: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean}> = ({pos, liste, pas, sansTexte}) => {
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
