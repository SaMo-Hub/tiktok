// « Le Roi Démon » v2 : plans S9 à S13 (37,32 → 97,42 s), d'après episodes/a52-roi-demon/plan-fabrication-v2.md (22/12/2026).
// Mêmes outils que RoiDemon2S1.tsx : `add2(L, n, t, lieu, type, cam2, jeu, opts)` de RoiDemon2Cam.ts ; tableau exporté `PLANS_S2`.
// Acteurs, poses et constantes de la v4 (RoiDemon.tsx) ; les corrections de traversées de la v4 (meubles à l'échelle, foules espacées,
// mains jamais dans un visage, poing autour de la poignée) sont reprises telles quelles.
import React from "react";
import * as THREE from "three";
import {add2, Plan2, Cam2, camRaccord, clesGrue, clesOrbite, ndcDe, vueDe2} from "./RoiDemon2Cam";
import {
	AIKO_C_P, AIKO_FILE, AS_B, AS_T, BOUNCE, C, DemiCercle, E, ELEVES, FILE, Fissures, Goutte, HARU_C, HARU_C_P, HARU_LUN_32, HARU_LUN_59, HARU_LUN_ROUGE, HC, HY_DEBOUT, L32, L59, M, MAINC,
	OmbreCornue, PV, Pj, Petales, REG, REP, S, TENZO_P, cam, en, k01, lis, mainDe, posPourMain, rad, texAura, v3,
} from "./RoiDemon";
import type {Ex, Jeu, P} from "./RoiDemon";
import {AIKO, HARU, HARU_ROUGE, K_CORPS, K_TETE, MOQUEUR, PALADIN_A, PALADIN_B, TENZO, haruLunettes, villageoisRD} from "./TroupeRoiDemon";
import {Carre, CarreCtx, LunettesSoleilHaru} from "./AccessoiresRoiDemon";
import {rayonTeteCarree} from "./Perso4";
import type {Tenue4} from "./Perso4";
import {useCurrentFrame} from "remotion";
import {pose, poser, melanger} from "./Poses4";
import type {Angles4} from "./Perso4";
import type {V3} from "./Decor4";
import {VIF, ressortT} from "./Anim4";
import {Anneau5, Etincelles5, HaloFX, Poussiere5} from "./FX5";
import {BouleRiz, EpeeSacree, matOr} from "./ObjetsRoiDemon";

const L: Plan2[] = [];
const PI = Math.PI;
const AF: V3 = AIKO_FILE;   // (0, 0, 1,7) : Aiko devant le socle
/** Instant de bouche la plus ouverte du locuteur `qui` entre `a` et `b` (pour l'image de la planche). */
const ouvert = (qui: string, a: number, b: number) => {let t = a, m = -1; for (let x = a; x <= b; x += 1 / 60) {const e = en(qui, x); if (e > m) {m = e; t = x;}} return t;};
const ECL_OR = (k: number, fl = 3): P => E("rdParvis", fl, {source: {p: [PV.O[0], 6, PV.O[2] + 0.5], c: "#ffd884", i: 16 * k, portee: 20}});
const SANS_EPEE = () => ({epee: false});
/** Lunettes de soleil de Haru à verres NOIRS OPAQUES (v5 : celles de la v4 avaient `opacite` 0,72 et laissaient voir les yeux rouges). `reglage.v` = lunettes absentes tant que faux. */
const LN32 = {v: false}, LN59 = {v: false};
const lunNoires = (base: Tenue4, reglage?: {v: boolean}): Tenue4 => ({...base, extraTete: React.createElement(Carre, {k: K_TETE}, React.createElement(LunettesSoleilHaru, {reglage}))});
const HARU_LN32 = lunNoires(HARU, LN32), HARU_LN59 = lunNoires(HARU_ROUGE, LN59), HARU_LN_FIXE = lunNoires(HARU_ROUGE);
const GEO_BX = new THREE.BoxGeometry(1, 1, 1);
/** Bouche de Tenzo agrandie (v5 : la bouche peinte, sous la moustache, n'était qu'un point) : ellipse sombre posée sur le visage, ouverte par `BT.o` (0…1, = bouche de la voix « tenzo ») ; largeur ouverte ≈ 1/3 du visage. */
const BT = {o: 0};
const MAT_BOUCHE = new THREE.MeshBasicMaterial({color: "#3a0a12", polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), MAT_LANGUE = new THREE.MeshBasicMaterial({color: "#c8505a", polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6});
const GEO_DISQUE = new THREE.CircleGeometry(1, 20);
const BoucheTenzo: React.FC = () => {
	useCurrentFrame();
	const K = React.useContext(CarreCtx), R = rayonTeteCarree(0, K) + 0.025, o = BT.o;
	if (o < 0.03) return null;
	const w = 0.17 + 0.03 * o, h = 0.03 + 0.17 * o;
	return <group position={[0, -0.395, R]}>
		<mesh geometry={GEO_DISQUE} material={MAT_BOUCHE} scale={[w, h, 1]} />
		<mesh geometry={GEO_DISQUE} material={MAT_LANGUE} position={[0, -h * 0.45, 0.004]} scale={[w * 0.6, h * 0.42, 1]} />
	</group>;
};
const MAT_FISS_LUM = new THREE.MeshBasicMaterial({color: "#ff3a1c", toneMapped: false});
/** Fissures lumineuses (13F) : mêmes tracés que `Fissures` (v4), plus larges, rouge vif, posées sous les fissures sombres. */
const FissuresLum: React.FC<{c: V3; k: number}> = ({c, k}) => (
	<group position={[c[0], 0.055, c[2]]}>{Array.from({length: 9}).flatMap((_, i) => {
		const a0 = i * 0.698 + 0.3, Ltot = (2.4 + (i % 3) * 1.6) * k, N = 5;
		let x = 0, z = 0, a = a0;
		return Array.from({length: N}).map((__, j) => {
			const Lg = Ltot / N, w = (0.13 - 0.022 * j) * (1 + 0.3 * (i % 2)) * 2.6 + 0.06;
			a = a0 + 0.42 * S(i * 2.1 + j * 1.9) * (j > 0 ? 1 : 0);
			const mx = x + S(a) * Lg / 2, mz = z + C(a) * Lg / 2; x += S(a) * Lg; z += C(a) * Lg;
			return <mesh key={i + "-" + j} geometry={GEO_BX} material={MAT_FISS_LUM} position={[mx, 0, mz]} rotation={[0, a, 0]} scale={[w, 0.02, Lg * 1.1]} />;
		});
	})}</group>
);
/** Flash plein cadre collé à l'objectif (additif, blanc-or) : `k` 0…1 ; la caméra est celle du plan (`cam`, `t0`). */
const VoileObjectif: React.FC<{t: number; cam: Parameters<typeof vueDe2>[0]; t0: number; k: number; c?: string}> = ({t, cam: c2, t0, k, c = "#fff0c0"}) => {
	if (k < 0.01) return null;
	const v = vueDe2(c2, t, t0, [0, 0, 0]), d = v.vers.clone().sub(v.de).normalize(), p = v.de.clone().addScaledVector(d, 0.7);
	return <HaloFX p={p.toArray() as V3} c={c} s={9} o={Math.min(1, k)} />;
};
const eleveF = (k: number) => ELEVES[k % 24];
/** Point au sol à la distance `d` devant la caméra (`de` → `vers`), décalé de `lat` vers la droite de l'écran ; `lacet` = le personnage regarde dans le sens de la caméra (de dos). */
const devant = (de: V3, vers: V3, d: number, lat: number) => {
	const f = new THREE.Vector3(vers[0] - de[0], 0, vers[2] - de[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
	return {p: [de[0] + f.x * d + r.x * lat, 0, de[2] + f.z * d + r.z * lat] as V3, lacet: (Math.atan2(f.x, f.z) * 180) / PI};
};
/** Élève assis à une table (lacet 180 = face −z, 0 = face +z). */
const Assis: React.FC<{k: number; t: number; p: V3; lacet: number; expr?: Ex}> = ({k, t, p, lacet, expr = "neutre"}) =>
	<Pj nom={"Z" + k} tn={eleveF(k)} t={t} p={p} lacet={lacet} expr={expr} a={AS_T(t, {cou: [-3, 4 * S(t * 1.7 + k), 0]})} humeur="attentif" vif={1.1} parties={VIF.assis} ampl={0.25} />;

// ================================================================ S9 — la cantine (37,32 → 57,21)
const A_T0 = 37.32;
const CAN2 = [[7, 0, -5]] as V3[];   // 2ᵉ table (RD.cantine.tables[0]) : bancs à z −6,9 (nord, face +z) et −3,1 (sud, face −z)
const T2: V3 = CAN2[0];
/** Aiko arrive : elle traverse la terrasse derrière la table (x 3,5 → −1,2), pivote, enjambe le banc et s'assoit (rebond). */
const aikoArrive = (t: number) => {
	// v5 : elle entre par le bord gauche dès le début du plan, traverse devant la table en sautillant, enjambe le banc, rebondit en s'asseyant
	const u = t - A_T0, w = k01(u, 0.05, 1.5), tu = lis(k01(u, 1.5, 1.75)), mv = lis(k01(u, 1.65, 2.1)), sit = lis(k01(u, 1.75, 2.25));
	const x = 6.4 - 7.6 * w, z = 5.6 - 2.7 * mv, hop = 0.45 * S(PI * mv) + 0.16 * Math.abs(S(PI * 2.6 * u)) * (1 - w) * (u < 1.5 ? 1 : 0) + (u > 2.1 ? 0.1 * Math.max(0, S((u - 2.1) * 9)) * Math.exp(-(u - 2.1) * 5) : 0);
	const marche = poser({...pose("marcher", t, {vitesse: 1.6, force: 0.9, sol: true}), cou: [-4, 0, 0]});
	return {p: [x, hop, z] as V3, lacet: -90 - 90 * tu, a: melanger(marche, AS_B(t), sit)};
};
const jeu9A: Jeu = ({t}) => {
	const q = aikoArrive(t);
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr="neutre" a={AS_B(t, {cou: [-4 + 3 * Math.abs(S(t * 3.2)), 10 * lis(k01(t, 37.9, 38.5)) * (1 - lis(k01(t, 38.9, 39.5))), 0], brasD: [30 + 10 * S(t * 3.2), 8, 30, 10, 10]})} humeur="attentif" vif={1.2} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={q.p} lacet={q.lacet} expr="sourire" a={q.a} humeur="joyeux" vif={1.0} parties={VIF.assis} />
	</>;
};
add2(L, "9A", A_T0, "rdCantine", "arc d'approche + amorce", {...cam([12.5, 2.6, -10.5], [-3, 2.6, 2.9], 52),
	cles: [{t: A_T0, de: [15.5, 5.2, -10.0], vers: [-2.6, 2.7, 3.0], fov: 52}, {t: 38.3, de: [8.0, 6.4, -11.2], vers: [-3.4, 2.7, 3.0], fov: 50}, {t: 39.6, de: [1.2, 4.6, -8.6], vers: [-3.0, 3.0, 2.9], fov: 46}], lisse: true, dep: 0.03}, jeu9A,
	{sujet: () => [-3.0, 3.1, 3.6], rayon: 4.5, flou: 3, images: [38.8]});

// 9B : les mains d'Aiko cassent la boule ; la caméra suit la moitié tendue jusqu'à la main de Haru, puis monte à son presque-sourire
const T9B = 39.77;
/** Boule de riz sur la table, entre les mains d'Aiko : soulevée, cassée en deux, la moitié glisse vers Haru (x −1,4 → −4,2). */
const boule9B = (t: number) => {
	const lev = lis(k01(t, 39.95, 40.35)) * (1 - lis(k01(t, 40.95, 41.2))), c = lis(k01(t, 40.5, 40.95)), g = lis(k01(t, 41.0, 41.75)) * 2.0;
	return {p: [-1.4, 2.05 + 0.3 * lev, 1.75] as V3, c, g};
};
const jeu9B: Jeu = ({t}) => {
	const {p, c, g} = boule9B(t), pose2 = lis(k01(t, 40.5, 41.0)) * (1 - lis(k01(t, 41.4, 41.9))), hh = lis(k01(t, 41.5, 42.0));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "neutre"], [41.9, "sourire"]] as unknown as Ex}
			a={AS_T(t, {brasD: [40 + 6 * hh, 14 * hh, 30, 12, 14], cou: [-4, 8 * hh, 0]})} humeur="attentif" vif={1.0} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={180} expr="sourire" a={AS_T(t, {brasD: [40, -6, 30, 12, 14], brasG: [40, 6, 30, 12, 14], taille: [-3 * pose2, 0, 0], cou: [-4, 12 * pose2, 0]})} humeur="joyeux" vif={1.0} />
		<BouleRiz p={p} r={[0, 0, 0]} s={0.75} casse={c} glisse={g / 0.75} />
	</>;
};
const gl9B = (t: number): V3 => {const b = boule9B(t); return [b.p[0] - 0.45 * b.c - b.g, b.p[1] + 0.3, b.p[2]];};
add2(L, "9B", T9B, "rdCantine", "insert + suivi + amorce", {...cam([2.8, 3.8, -4.6], [-1.9, 2.6, 2.4], 38),
	cles: [{t: T9B, de: [2.8, 4.6, -4.6], vers: [-1.7, 2.5, 2.2], fov: 38}, {t: 41.0, de: [0.9, 4.5, -3.7], vers: [-2.4, 2.3, 1.9], fov: 36}, {t: 41.8, de: [-1.6, 4.6, -3.6], vers: [-3.9, 2.4, 1.9], fov: 34}, {t: 42.35, de: [-3.0, 4.4, -4.4], vers: [-4.6, 3.0, 2.9], fov: 42}], lisse: true, dep: 0.03}, jeu9B,
	{sujet: (t) => gl9B(t), rayon: 3, flou: 3, images: [40.6, 41.4]});

// 9C : Aiko au premier plan (3/4), Haru net derrière qui la regarde ; orbite lente vers elle ; sur « démons » : insert sur sa main à la médaille
const T9C = 42.41;
const jeu9C: Jeu = ({t}) => {
	const k = lis(k01(t, 44.6, 45.1));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "neutre"], [43.6, "triste"]] as unknown as Ex} a={AS_B(t, {cou: [-3, 26 * lis(k01(t, 42.6, 43.1)), 0]})} humeur="attentif" vif={1.1} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={180} expr={[[0, "sourire"], [43.2, "neutre"], [43.6, "triste"]] as unknown as Ex}
			a={AS_T(t, {brasD: [40, -6, 30, 12, 14], cou: [-3, -10 * lis(k01(t, 43.3, 43.9)), 0]})} humeur="attentif" vif={1.0} />
	</>;
};
add2(L, "9C", T9C, "rdCantine", "deux plans de profondeur + orbite courte", {...cam([-2.75, 5.2, -5.9], [-2.75, 2.8, 2.9], 56),
	cles: [{t: T9C, de: [-2.75, 5.2, -5.9], vers: [-2.75, 2.8, 2.9], fov: 56}, {t: 43.6, de: [-2.75, 5.1, -5.4], vers: [-2.75, 2.8, 2.9], fov: 54}, {t: 45.2, de: [-2.75, 5.0, -4.9], vers: [-2.75, 2.8, 2.9], fov: 52}, {t: 45.8, de: [-3.0, 4.9, -4.7], vers: [-2.75, 2.8, 2.9], fov: 51}], lisse: true}, jeu9C,
	{sujet: () => [-4.8, 3.1, 2.9], rayon: 3.5, flou: 3, fin: 45.81, images: [43.5, 44.6]});


// 9D : plan large en contre-plongée : Aiko bondit debout sur le banc, poing levé ; Haru s'étouffe
const T9D = 45.81;
const jeu9D: Jeu = ({t}) => {
	const u = t - T9D, h = 1.2 * Math.max(0, S(lis(k01(u, 0.1, 0.5)) * PI)) + 1.18 * lis(k01(u, 0.1, 0.5)), k = ressortT(u - 0.3, 6, 0.38), pump = u > 0.5 ? 7 * S((u - 0.5) * 11) * Math.exp(-(u - 0.5) * 0.8) : 0;
	const tape = u > 0.35 ? Math.abs(S((u - 0.35) * 5.2)) : 0;
	return <>
		<Pj nom="Aiko" tn={AIKO} t={t} p={[AIKO_C_P[0], h, AIKO_C_P[2]]} lacet={118} expr="determine" ouverts a={u < 0.12 ? AS_T(t) : REP(t, {brasD: [160 + 12 * k + pump, 36, 4, 0, 0], brasG: [6, 12, 8, 0, 0], jambeD: [-4, 6, 0, 3], jambeG: [-4, 6, 0, 3], taille: [-6 + 2 * S(u * 9), 0, 0], cou: [-8, 0, 0], racine: [0.1 * Math.abs(S(u * 11)) * (u > 0.5 ? 1 : 0), 0, 0]})} humeur="fier" vif={0.9} parties={VIF.tete} />
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={108} expr="choque" ouverts a={AS_T(t, {taille: [6 * S(t * 18), 0, 0], cou: [-4, 0, 0], brasD: [40 + 28 * tape, 20, 78 + 6 * tape, 20, 20]})} humeur="nerveux" vif={1.2} />
	</>;
};
add2(L, "9D", T9D, "rdCantine", "plan large contre-plongée, par le bout du banc", {...cam([5.8, 1.0, -0.4], [-2.6, 3.8, 2.9], 52),
	cles: [{t: T9D, de: [6.2, 0.9, -0.8], vers: [-2.7, 3.5, 2.9], fov: 54}, {t: 46.6, de: [5.6, 1.0, -0.2], vers: [-2.5, 4.4, 2.9], fov: 52}, {t: 47.9, de: [5.0, 1.3, 0.3], vers: [-2.4, 4.8, 2.9], fov: 50}], lisse: true}, jeu9D,
	{sujet: () => [-2.4, 4.6, 2.9], rayon: 5, flou: 3, images: [46.6, 47.7]});

// 9E : coup d'avancée du plan large jusqu'aux yeux écarquillés de Haru (la seule tête seule de la scène), goutte de sueur
const T9E = 48.35;
const jeu9E: Jeu = ({t}) => <>
	<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "neutre"], [T9E + 0.5, "surpris"], [49.72, "peur"]] as unknown as Ex} a={AS_T(t, {cou: [-3, 0, 0], taille: [6 * lis(k01(t, T9E + 0.45, T9E + 0.6)), 0, 0]})} humeur="attentif" />
	<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={180} expr="sourire" a={AS_T(t, {brasD: [30, -10, 40, 20, 10]})} humeur="joyeux" vif={1.0} />
	<Assis k={7} t={t} p={[T2[0] + 0.5, 0, T2[2] - 1.9]} lacet={0} />
	{t > T9E + 0.75 && <Goutte p={[HC[0] - 0.7, HC[1] + 0.7, HC[2] - 0.78]} k={k01(t, T9E + 0.8, T9E + 1.95) * 1.7} />}
</>;
add2(L, "9E", T9E, "rdCantine", "coup d'avancée → yeux", {...cam([-4.8, 4.0, -10.5], [-3.0, 2.9, 2.9], 56, {zooms: [M(18, "yeux")]}),
	cles: [{t: T9E, de: [-4.8, 4.0, -10.5], vers: [-3.0, 2.9, 2.9], fov: 56}, {t: 48.5, de: [-4.8, 4.0, -10.5], vers: [-3.0, 2.9, 2.9], fov: 56}, {t: 49.0, de: [HC[0], 3.0, HC[2] - 5.1], vers: [HC[0], 2.88, HC[2]], fov: 20}], dep: 0.04}, jeu9E,
	{sujet: () => HC, rayon: 2.4, flou: 5, images: [49.5]});

// 9F : Haru chausse ses lunettes d'un geste sec (plan poitrine de 3/4), Aiko derrière ; ⟶ raccord d'objet sur les lunettes
const T9F = 50.32, HARU_LAC_9F = 200;
const GL_F: V3 = [HARU_C_P[0] + 0.62 * S(rad(HARU_LAC_9F)), 3.16, HARU_C_P[2] + 0.62 * C(rad(HARU_LAC_9F))];   // lunettes de Haru à la cantine (face tournée de 20° vers −x)
const cam9F0 = {de: [-9.3, 3.3, 0.5] as V3, vers: [-4.2, 3.0, 2.9] as V3, fov: 38};
const cam9F1b = {de: [-8.6, 3.25, 0.9] as V3, vers: [-4.1, 3.0, 2.9] as V3, fov: 36};
/** Fin de 9F : la caméra avance de 10 % sur les lunettes (la coupe vers la photo se fait à cette taille). */
const camFinCam9F = {de: cam9F1b.de.map((x, i) => x + 0.1 * (GL_F[i] - x)) as V3, vers: cam9F1b.vers, fov: cam9F1b.fov};
const jeu9F: Jeu = ({t}) => {
	const kk = lis(k01(t, T9F + 0.05, T9F + 0.4)) * (1 - lis(k01(t, T9F + 0.45, T9F + 0.8))), lun = t > T9F + 0.38;
	LN32.v = lun;
	return <>
		<Pj nom="Haru" tn={HARU_LN32} t={t} p={HARU_C_P} lacet={HARU_LAC_9F} expr="neutre" a={AS_B(t, {brasD: [24 + 120 * kk, 8 + 55 * kk, 22 + 60 * kk, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" />
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={190} expr="sourire" a={AS_T(t, {brasD: [30, -10, 40, 20, 10], cou: [-3, -22 * lis(k01(t, T9F + 0.2, T9F + 0.6)), 0]})} humeur="joyeux" vif={1.1} />
	</>;
};
add2(L, "9F", T9F, "rdCantine", "plan poitrine 3/4 + amorce Aiko, avancée sur les lunettes", {...cam(cam9F0.de, cam9F0.vers, 38),
	cles: [{t: T9F, ...cam9F0}, {t: 51.0, ...cam9F1b}, {t: 51.47, ...camFinCam9F}], lisse: true}, jeu9F,
	{sujet: () => [-3.0, 3.1, 2.9], rayon: 3.2, flou: 5, trans: true, images: [50.8, 51.4]});

// 9G : la photo de classe. R3 : les lunettes retombent au même point de l'écran, puis R8 recul qui révèle les gradins ; flash de l'appareil à la fin
const T9G = 51.48, PHOTO_Z = 2.6;

const NDC_F: [number, number] = [-0.03, -0.2];   // position des lunettes à l'écran sur la dernière image de 9F (mesurée sur le rendu du 22/12)   // position des lunettes à l'écran à la dernière image de 9F (calculée)
void ndcDe; void GL_F;
const GL_PH: V3 = [0, 1.2 + HY_DEBOUT - 0.15, -3.6 + 0.5];
void PHOTO_Z;
const D_RACC = v3(camFinCam9F.de).distanceTo(v3(GL_F)) * 1.3;   // même distance, même fov : les lunettes gardent leur taille à la coupe
const RACC = camRaccord(GL_PH, NDC_F, [0.45, -0.1, -1], D_RACC, camFinCam9F.fov);
const photoJeu: Jeu = ({t}) => <>
	{[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({r, i}))).map(({r, i}) => {
		const k = r * 9 + i, haru = r === 1 && i === 4, aiko = r === 1 && i === 5, atch = r === 0 && i === 3;
			if (aiko) return null;   // Aiko est posée à part, collée à Haru
		if (r === 0 && (i === 4 || i === 5) && t < 52.95) return null;   // pas de tête en travers du plan serré sur Haru
		const rg = [0, 1.2, 2.4][r], zz = [-1.0, -3.6, -6.2][r], x = [-10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.4][i] * 1.2 * (r === 2 ? 0.92 : 1);
		const kV = lis(k01(t, 52.8, 53.2)), sn = lis(k01(t, 52.6, 52.9)) * (1 - lis(k01(t, 52.9, 53.2)));   // Aiko : V, se penche sur Haru
		let a: Angles4 = BOUNCE(t, k);
		if (aiko) a = REP(t, {brasD: [150 + 14 * kV, 18, 30 - 6 * kV, 0, 0], taille: [0, -12 * kV, 0], cou: [-4, 14 * kV, 0]});
		if (atch) a = BOUNCE(t, k, 1.2);
		if (atch) a = {...a, taille: [-14 * sn + 12 * lis(k01(t, 53.0, 53.15)) * (1 - lis(k01(t, 53.2, 53.4))), 0, 0], cou: [-22 * sn + 16 * lis(k01(t, 53.0, 53.15)), 0, 0]};
		return <Pj key={k} nom={"P" + k} tn={haru ? haruLunettes(0) : aiko ? AIKO : eleveF(k)} t={t} p={[x, rg, zz]} lacet={0} expr={atch && sn > 0.4 ? "surpris" : haru ? "sourire" : "joie"} a={a} humeur="joyeux" vif={1.0} ampl={0.25} />;
	})}
	{/* Aiko juste à côté de Haru (épaule contre épaule), fait un V et se penche vers lui, grand sourire */}
	<Pj nom="PAiko" tn={AIKO} t={t} p={[1.75, 1.2, -3.6]} lacet={0} expr="joie" a={REP(t, {brasD: [12 + 152 * lis(k01(t, 52.7, 53.1)), 18, 30, 0, 0], taille: [0, -10 * lis(k01(t, 52.8, 53.2)), 0], cou: [-4, 18 * lis(k01(t, 52.8, 53.2)), 0]})} humeur="joyeux" vif={1.2} ampl={0.25} />
</>;
add2(L, "9G", T9G, "rdPhoto", "raccord lunettes → léger recul → recul qui révèle", {...cam(RACC.de, RACC.vers, 40),
	cles: [{t: T9G, de: RACC.de, vers: RACC.vers, fov: RACC.fov}, {t: 51.95, ...camRaccord(GL_PH, NDC_F, [0.45, -0.1, -1], D_RACC * 1.35, camFinCam9F.fov)}, {t: 52.6, de: [1.6, 4.9, 4.2], vers: [0.2, 4.3, -3.6], fov: 40}, {t: 53.3, de: [0, 6.3, 17], vers: [0, 3.6, -4], fov: 40}], lisse: true, dep: 0.03}, photoJeu,
	{sujet: () => [0, 3.6, -3.6], rayon: 6, flou: 0, lp: () => ({appareil: false}), images: [52.7], fin: 53.4});
add2(L, "9Gf", 53.4, "rdPhoto", "flash de l'appareil", {...cam([0, 6.3, 17], [0, 3.6, -4], 40),
	cles: [{t: 53.4, de: [0, 6.3, 17], vers: [0, 3.6, -4], fov: 40}, {t: 53.6, de: [0, 6.3, 17.4], vers: [0, 3.6, -4], fov: 40}]}, photoJeu,
	{sujet: () => [0, 3.6, -3.6], rayon: 6, flou: 0, lp: () => ({appareil: false}), flash: "#fffaf0"});

// 9H : de dos, à deux sur le banc face à la montagne ; Aiko rit et donne un coup d'épaule ; recul en grue ; au sol, l'ombre de Haru prend des cornes
const T9H = 53.64;
const HN: V3 = [-3.1, 0, -0.9], AN: V3 = [-1.0, 0, -0.9];   // banc nord (face +z), vers la montagne ; têtes à ≥ 0,9 l'une de l'autre, même au coup d'épaule
const jeu9H: Jeu = ({t}) => {
	const bump = Math.exp(-Math.max(0, t - 54.6) * 4) * (t > 54.6 ? S((t - 54.6) * 14) : 0), rie = lis(k01(t, 54.4, 54.7));
	const sh = lis(k01(t, 55.0, 55.5)) * (1 - lis(k01(t, 56.4, 56.9)));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[HN[0] - 0.1 * bump, 0, HN[2]]} lacet={0} expr={[[0, "sourire"], [55.0, "neutre"], [55.6, "triste"]] as unknown as Ex} a={AS_B(t, {taille: [0, 3 * bump, 0], cou: [-3, 0, 0]})} humeur="attentif" vif={1.1} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={[AN[0] - 0.3 * bump, 0, AN[2]]} lacet={0} expr="rire" a={AS_B(t, {taille: [-5 + 3 * S(t * 14), -2 * rie, 0], cou: [-8 * rie, -62 * rie * (1 - 0.5 * lis(k01(t, 55.0, 55.4))), 0], brasG: [24, 8, 22, 10, 10]})} humeur="joyeux" vif={1.4} />
		<OmbreCornue p={[HN[0] + 0.4, 3.6, 7.5]} ry={PI} s={8} a={sh * 0.9} />
	</>;
};
add2(L, "9H", T9H, "rdCantine", "de dos à deux + recul en grue", {...cam([-2.0, 4.2, -9.4], [-2, 3, 3], 38),
	cles: [{t: T9H, de: [-1.4, 4.0, -9.0], vers: [-2.1, 3.0, 3.0], fov: 40}, {t: 55.4, de: [-0.6, 5.6, -10.4], vers: [-2.1, 2.8, 4.5], fov: 44}, {t: 57.1, de: [-1.6, 8.0, -11.2], vers: [-2.0, 2.2, 5.5], fov: 48}], lisse: true}, jeu9H,
	{sujet: () => [-2.0, 3.0, -0.9], rayon: 3.5, flou: 3, images: [54.9, 56.0]});

// ================================================================ S10 — Tenzo arrive (57,21 → 64,20)
const TE_Z = (t: number, t0: number, v = 4.0) => -14 + v * (t - t0);
const marche = (t: number, ph = 0): Angles4 => poser({...pose("marcher", t - ph, {vitesse: 1.0, force: 1.0, sol: false}), cou: [-3, 0, 0]});
const jeu10A: Jeu = ({t}) => <>
	<Pj nom="Tenzo" tn={TENZO} t={t} p={[-0.9, 0, TE_Z(t, 57.21)]} lacet={0} expr="neutre" a={marche(t)} humeur="fier" vif={0.8} parties={VIF.tete} />
	{[[-2.7, 1], [2.7, 1], [-2.7, 4], [2.7, 4]].map(([x, d], i) => <Pj key={i} nom={"Pal" + i} tn={i % 2 ? PALADIN_B : PALADIN_A} t={t} p={[x, 0, TE_Z(t, 57.21) + d - 1.3]} lacet={0} a={marche(t, 0.1 * i)} humeur="fier" vif={0.8} parties={VIF.tete} />)}
</>;
add2(L, "10A", 57.21, "rdParvis", "procession + recul bas + amorces qui tournent la tête", {...cam([0, 2.0, 6.5], [0, 3.4, -10], 54),
	cles: [{t: 57.21, de: [0, 2.0, 6.5], vers: [0, 3.4, -10], fov: 54}, {t: 59.45, de: [0, 2.2, 9.0], vers: [0, 3.5, -5.5], fov: 44}], lisse: true}, jeu10A,
	{sujet: (t) => [-0.1, 3.6, TE_Z(t, 57.21)], rayon: 7, flou: 0, images: [58.3]});

const T10B = 59.52, T_PLANTE = T10B + 0.55;
const EPEE_Y = (t: number) => PV.garde[1] + 4.6 * (1 - lis(k01(t, T10B + 0.1, T_PLANTE))) ** 1.5;
const jeu10B: Jeu = ({t}) => {
	const pl = lis(k01(t, T10B + 0.1, T_PLANTE));
	return <>
		{/* Tenzo de trois quarts face, à gauche du socle : le bras tendu guide l'épée, il baisse le poing à l'impact (aucun bras devant son visage) */}
		<Pj nom="Tenzo" tn={TENZO} t={t} p={[-2.5, 0, 0.5]} lacet={14} expr="determine" a={REP(t, {brasD: [112 - 40 * pl, 38, 6, 0, 0], brasG: [14, 14, 40, 0, 0], cou: [-5, 0, 0]})} humeur="fier" vif={0.8} />
		<group position={[0, EPEE_Y(t), 0]} rotation={[PI, 0, 0]}><EpeeSacree cadre="lame" s={2} t={t} allume={0} /></group>
		{[-8, -5, -2.6, 2.6, 5, 8].map((x, i) => {const zz = -7.5 - 1.8 * ressortT(t - T_PLANTE - 0.05, 5, 0.4);
			return <Pj key={i} nom={"Rc" + i} tn={eleveF(i * 5 + 2)} t={t} p={[x, 0, zz - (i % 2) * 0.9]} lacet={0} ouverts expr={(["peur", "choque", "surpris"] as Ex[])[i % 3]} a={BOUNCE(t, i)} humeur="nerveux" vif={1.3} ampl={0.25} />;})}
		{t > T_PLANTE && <>
			<Etincelles5 p={[0, 2.5, 0]} age={t - T_PLANTE} n={40} vitesse={9} dur={0.9} c="#ffe49a" />
			<Poussiere5 p={[0, 0.4, 0]} age={t - T_PLANTE} n={6} rayon={3} dur={0.9} taille={0.6} />
			<Anneau5 p={[0, 0.3, 0]} age={t - T_PLANTE} rayon={14} dur={0.7} c="#fff3d0" />
		</>}
	</>;
};
add2(L, "10B", T10B, "rdParvis", "ras des dalles : socle au premier plan, l'épée plantée", {...cam([2.4, 0.4, 6.4], [-0.5, 2.9, -0.2], 58),
	cles: [{t: T10B, de: [2.9, 0.4, 7.4], vers: [-0.6, 3.2, -0.2], fov: 58}, {t: 60.6, de: [2.2, 0.35, 6.0], vers: [-0.6, 2.8, -0.2], fov: 54}], lisse: true, secousses: [{t: T_PLANTE, amp: 0.1, dur: 0.5}]}, jeu10B,
	{sujet: () => [-0.6, 3.0, 0.4], rayon: 4, flou: 0, lp: SANS_EPEE, ecl: () => E("rdParvis", 0), images: [T_PLANTE + 0.15]});

// 10C : grue le long de la statue (centrée, contre-plongée), de l'épée levée jusqu'au pied où des enfants déposent des fleurs
const enfant = (k: number) => ({...villageoisRD(k * 2 + 1), taille: 0.62});
const GEO_STB = new THREE.BoxGeometry(1, 1, 1);
/** Superposition sur la statue de Tenzo (3 × son échelle, socle 6,6) : garde dorée large, lame élargie, pommeau, pour que l'épée se lise comme une épée et non comme un bâton. */
const EpeeStatueLisible: React.FC = () => {
	const or = matOr(0.2), X = -4.62, Y0 = 6.6 + 5.46 * 3;
	return <group position={[X, Y0, 0]}>
		<mesh geometry={GEO_STB} material={or} position={[0, 0, 0]} scale={[3.0, 0.5, 0.7]} />
		<mesh geometry={GEO_STB} material={or} position={[0, 3.3, 0]} scale={[0.9, 6.0, 0.28]} />
		<mesh geometry={GEO_STB} material={or} position={[0, -0.9, 0]} scale={[0.5, 1.3, 0.5]} />
		<mesh geometry={GEO_STB} material={or} position={[0, -1.7, 0]} scale={[0.8, 0.6, 0.8]} />
	</group>;
};
const MAT_TIGE = new THREE.MeshBasicMaterial({color: "#3e7a3a"}), MAT_FL = ["#ff7a9a", "#ffd23a", "#f4f0e8"].map((c) => new THREE.MeshBasicMaterial({color: c}));
const GEO_FL = new THREE.IcosahedronGeometry(0.2, 0), GEO_TIGE = new THREE.CylinderGeometry(0.05, 0.05, 0.7, 5);
/** Bouquet tenu par un enfant : descend de la hauteur des mains jusqu'au sol (b 0…1). */
const Bouquet: React.FC<{p: V3; b: number}> = ({p, b}) => <group position={[p[0], p[1] + 1.55 - 1.3 * b, p[2]]}>
	<mesh geometry={GEO_TIGE} material={MAT_TIGE} position={[0, 0.2, 0]} />
	{[[0, 0.62, 0], [-0.22, 0.52, 0.06], [0.22, 0.52, -0.05], [0.05, 0.5, 0.2]].map((q, i) => <mesh key={i} geometry={GEO_FL} material={MAT_FL[i % 3]} position={q as V3} />)}
</group>;
const jeu10C: Jeu = ({t}) => <>
	<EpeeStatueLisible />
	{[-2.4, -0.8, 0.9, 2.5].map((x, i) => {const b = lis(k01(t, 61.7 + i * 0.12, 62.2 + i * 0.12)); const px = x, pz = 6.7 + (i % 2) * 0.5;
		return <React.Fragment key={i}>
			<Pj nom={"En" + i} tn={enfant(i)} t={t} p={[px, 0, pz]} lacet={180 + (i % 2 ? 12 : -12)} expr="sourire" a={REP(t, {taille: [28 * b, 0, 0], brasD: [60 * b, 0, 20, 0, 0], brasG: [60 * b, 0, 20, 0, 0]})} humeur="joyeux" vif={1.2} />
			{i === 1 && <Bouquet p={[px, 0, pz - 0.6]} b={b} />}
		</React.Fragment>;})}
</>;
add2(L, "10C", 60.83, "rdStatue", "grue le long de la statue (contre-plongée centrée)", {...cam([0, 3, 26], [0, 19, 0], 54),
	cles: clesGrue({de: [0, 2.6, 26], vers: [-1.5, 22, 0], fov: 50}, {de: [0, 1.6, 17.5], vers: [0, 2.2, 5.5], fov: 48}, 60.83, 62.6, 3), lisse: true, dep: 0.03}, jeu10C,
	{sujet: () => [0, 12, 0], rayon: 10, flou: 2, images: [61.8, 62.45]});

// 10D : foule en trois couches : pétales au premier plan, foule qui acclame, Tenzo au fond qui salue
const jeu10D: Jeu = ({t}) => <>
	<Pj nom="Tenzo" tn={TENZO} t={t} p={[-2.9, 0, 12]} lacet={0} expr="sourire" a={REP(t, {brasD: [100 + 18 * S(t * 8), 20, 40, 0, 0], cou: [-4, 0, 0]})} humeur="fier" vif={1.0} />
	{/* premier plan : 4 villageois de dos, nets, bras levés en rythme (décalés les uns des autres) */}
	{[[-2.6, 19.0, 0], [0.6, 20.2, 1], [2.9, 21.4, 2], [-0.9, 22.6, 3]].map(([x, z, j]) => <Pj key={j} nom={"Av" + j} tn={villageoisRD(j * 3 + 1)} t={t} p={[x, 0, z]} lacet={180} expr="joie"
		a={REP(t, {brasD: [150 + 22 * S(t * 7.2 + j * 1.7), 14, 10, 0, 0], brasG: [150 + 22 * S(t * 7.2 + j * 1.7 + 1.5), -14, 10, 0, 0], racine: [0.15 * Math.abs(S(t * 6 + j * 1.3)), 0, 0], cou: [-3, 8 * S(t * 3 + j), 0]})} humeur="joyeux" vif={1.2} />)}
	{[-1, 1].flatMap((sg) => [0, 1, 2, 3, 4].map((j) => ({sg, j}))).map(({sg, j}) => <Pj key={sg + "" + j} nom={"V" + sg + j} tn={villageoisRD(j * 2 + (sg > 0 ? 1 : 0))} t={t} p={[sg * (4.4 + (j % 2) * 1.3), 0, 14 + j * 1.9]} lacet={sg > 0 ? -150 : 150} expr="joie"
		a={REP(t, {brasD: [150 + 20 * S(t * 7 + j), 10, 10, 0, 0], brasG: [150 + 20 * S(t * 7 + j + 1), 10, 10, 0, 0], racine: [0.15 * Math.abs(S(t * 6 + j)), 0, 0]})} humeur="joyeux" vif={1.2} />)}
	<Petales t={t} c={[0, 0, 16]} r={7} /><Petales t={t + 0.4} c={[-0.5, 0, 24]} r={3.2} n={22} />
</>;
add2(L, "10D", 62.70, "rdStatue", "foule en trois couches", {...cam([2.4, 4.6, 36.5], [-0.4, 4.4, 10], 44),
	cles: [{t: 62.7, de: [2.8, 4.8, 37.5], vers: [-0.2, 4.6, 10], fov: 46}, {t: 64.1, de: [2.0, 5.0, 35.5], vers: [-0.6, 4.4, 10], fov: 42}], lisse: true}, jeu10D,
	{sujet: () => [-1.0, 4.0, 12], rayon: 5, flou: 2});

// ================================================================ S11 — la menace (64,20 → 72,15)
const T11A = 64.20;
/** Tenzo dont la bouche est descendue sous la moustache peinte (11A, 11B1 : la bouche ouverte doit se lire). */
const TENZO_BOUCHE: Tenue4 = {...TENZO, extraTete: <>{TENZO.extraTete}<Carre k={K_TETE}><BoucheTenzo /></Carre></>} as Tenue4;
const THp = TENZO_P, TH: V3 = [THp[0], 4.3, THp[2]];
const jeu11A: Jeu = ({t}) => {
	BT.o = en("tenzo", t);
	const g = lis(k01(t, 64.9, 65.2)) * (1 - lis(k01(t, 65.9, 66.3)));
	return <>
		<Pj nom="Tenzo" tn={TENZO_BOUCHE} t={t} p={[THp[0] + 0.5 * lis(k01(t, 64.2, 65.3)), 0, THp[2] + 0.6 * lis(k01(t, 64.2, 65.3))]} lacet={15} expr={[[0, "sourire"], [T11A + 0.9, "neutre"], [T11A + 1.5, "determine"]] as unknown as Ex} qui="tenzo"
			a={REP(t, {brasD: [10, 72 * g, 0, 0, 0], taille: [-4 * g, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" vif={1.2} parties={VIF.souffle} />
		{[[6.5, -2.7, 3], [9.0, 2.8, 5]].map(([d, lat, k], i) => {const q = devant([-1.0, 5.0, 11.5], [-3.2, 3.9, -1.0], d, lat); return <Pj key={i} nom={"Ee" + i} tn={eleveF(k + 5)} t={t} p={q.p} lacet={q.lacet + 8 * (i ? -1 : 1)} a={REP(t, {cou: [-3, 6 * S(t * 2 + i), 0]})} humeur="nerveux" vif={1.2} />;})}
	</>;
};
add2(L, "11A", T11A, "rdParvis", "par-dessus les épaules + orbite", {...cam([-1.5, 4.5, 8.0], TH, 30, {zooms: [M(22, "école")]}),
	cles: [{t: T11A, de: [-1.0, 5.0, 13.0], vers: [-3.2, 3.9, -1.0], fov: 46}, {t: 65.3, de: [-1.4, 4.9, 12.8], vers: [-3.2, 4.0, -1.0], fov: 45}, {t: 66.3, de: [-1.8, 4.8, 12.6], vers: [-3.2, 4.0, -1.0], fov: 44}], lisse: true, zooms: [M(22, "école")]}, jeu11A,
	{sujet: () => [THp[0] + 0.3, 4.2, THp[2] + 0.4], rayon: 3.2, flou: 0, images: [ouvert("tenzo", 64.2, 65.6)]});

// 11B1 : l'épée sacrée en amorce devant le rang d'élèves en diagonale ; Tenzo marche le long du rang en parlant ; un élève recule d'un pas
const T11B = 66.40, T11B2 = M(23, "caché") - 0.02;
const ROW = (k: number): V3 => [2.7 - 0.5 * k, 0, 6.6 + 2.2 * k];   // rang d'élèves en diagonale, tous à plus d'une unité derrière la lame (x 0, z 0)
const txB = (t: number) => -0.4 - 0.22 * (t - T11B);   // Tenzo longe le rang de droite à gauche de l'écran (x croissant = vers la gauche), à z 4,6
const jeu11B: Jeu = ({t}) => {
	BT.o = en("tenzo", t);
	const r = lis(k01(t, 67.72, 68.1)) * (1 - 0.0);
	return <>
		{Array.from({length: 6}).map((_, k) => {const p = ROW(k); return <Pj key={k} nom={"F" + k} tn={k === 3 ? HARU : eleveF(k * 5 + 2)} t={t} p={[p[0] + (k === 1 ? 0.5 * r : 0), p[1], p[2] + (k === 1 ? 0.9 * r : 0)]} lacet={180 + 12}
			a={BOUNCE(t, k, k === 1 && r > 0.1 ? 1.6 : 1)} ouverts={k % 2 === 0} expr={k === 1 ? (r > 0.3 ? "peur" : "choque") : "neutre"} humeur="nerveux" vif={1.3} ampl={0.25} />;})}
		<Pj nom="Tenzo" tn={TENZO_BOUCHE} t={t} p={[txB(t), 0, 4.6]} lacet={125} expr="determine" qui="tenzo" a={{...BOUNCE(t, 5, 0.8), brasD: [-2, 42, 0, 0, 0], brasG: [-2, 40, 0, 0, 0], cou: [-3, 8 * S(t * 2), 0]}} humeur="tendu" vif={1.0} parties={VIF.souffle} />
	</>;
};
const cam11B = (t: number, de: V3, vers: V3, fov: number) => ({t, de, vers, fov});
add2(L, "11B1", T11B, "rdParvis", "épée en amorce à gauche + rang en diagonale + Tenzo longe le rang", {...cam([-3.0, 2.8, -7.0], [-1.2, 3.5, 1.5], 46),
	cles: [cam11B(T11B, [-3.0, 2.8, -7.0], [-1.2, 3.5, 1.5], 46), cam11B(67.4, [-2.8, 2.8, -6.9], [-0.7, 3.5, 2.0], 45), cam11B(68.1, [-2.7, 2.8, -6.8], [-0.5, 3.5, 2.2], 38), cam11B(T11B2 - 0.03, [-2.5, 2.9, -6.6], [0.1, 3.6, 2.8], 37)], lisse: true}, jeu11B,
	{sujet: (t) => [txB(t), 4.0, 4.6], rayon: 5, flou: 0, fin: T11B2, images: [ouvert("tenzo", 66.4, 67.1), 67.9, 68.4]});

// 11B2 / 11C : Aiko devant (serre sa médaille), Haru net derrière elle ; puis la caméra glisse d'Aiko à Haru (R12)
const A11: V3 = [-1.0, 0, 8.4], H11: V3 = [1.0, 0, 11.0];
const HM: V3 = [H11[0] + 0.55, 2.35, H11[2] - 0.95];
const jeu11C: Jeu = ({t}) => {
	const k = lis(k01(t, 70.7, 71.2)), c = lis(k01(t, 71.4, 71.8)), med = lis(k01(t, T11B2, T11B2 + 0.3));
	return <>
		<Pj nom="Aiko" tn={AIKO} t={t} p={A11} lacet={180} expr="peur" a={REP(t, {brasD: [30 + 2 * med, -34 * med, 50 * med, 30 * med, 10 * med], cou: [-4, 0, 0]})} humeur="nerveux" vif={1.3} />
		<Pj nom="Haru" tn={HARU} t={t} p={H11} lacet={180} expr={[[0, "neutre"], [70.9, "surpris"], [71.4, "neutre"]] as unknown as Ex}
			a={REP(t, {brasD: [22 + 6 * k - 14 * c, -26 * k, 86 * k - 40 * c, 0, 0], cou: [-4, 0, 0]})} regard={[0.15, -0.55 * k * (1 - c)]} humeur="attentif" />
		{[[-4.0, 9.4], [4.2, 9.6], [-3.3, 12.6], [3.3, 13.4]].map(([x, z], i) => <Pj key={i} nom={"Fo" + i} tn={eleveF(i * 7 + 1)} t={t} p={[x, 0, z]} lacet={180} a={BOUNCE(t, i, 1.2)} expr="peur" humeur="nerveux" vif={1.3} ampl={0.25} />)}
		{t > 70.9 && t < 71.5 && <><Etincelles5 p={HM} age={t - 70.9} n={9} vitesse={1.6} dur={0.6} c="#ff2a1a" seed={3} haut={0.6} /><HaloFX p={HM} c="#ff3018" s={0.4} o={0.45 * (1 - c)} /></>}
	</>;
};
add2(L, "11B2", T11B2, "rdParvis", "deux plans de profondeur (Aiko devant, Haru derrière)", {...cam([-2.8, 4.0, 4.4], [0.2, 3.7, 10.4], 38),
	cles: [{t: T11B2, de: [-2.6, 4.6, -4.5], vers: [0, 3.7, 9.8], fov: 44}, {t: 70.35, de: [-2.6, 4.6, -4.3], vers: [0, 3.7, 9.8], fov: 43}]}, jeu11C,
	{sujet: () => [H11[0], 3.7, H11[2]], rayon: 4, flou: 0, fin: 70.40});
add2(L, "11C", 70.40, "rdParvis", "glissé d'Aiko à Haru (R12)", {...cam([-3.0, 3.9, 4.2], [0.2, 3.6, 10.5], 38),
	cles: [{t: 70.4, de: [-2.6, 4.6, -4.3], vers: [0, 3.7, 9.8], fov: 43}, {t: 71.2, de: [0.5, 3.6, 3.0], vers: [0.6, 3.3, 10.0], fov: 32}, {t: 72.1, de: [3.2, 3.0, 7.6], vers: [1.4, 2.8, 10.1], fov: 28}], lisse: true}, jeu11C,
	{sujet: () => [H11[0], 3.4, H11[2]], rayon: 3, flou: 0, images: [71.0]});

// ================================================================ S12 — l'épreuve (72,15 → 81,39)
const FILE_SANS = (t: number, n = 9, sauf: number[] = [], dep = 0) => <>{Array.from({length: n}).map((_, k) => {
	if (sauf.includes(k)) return null;
	const p = FILE(k);
	return <Pj key={k} nom={"F" + k} tn={k === 3 ? HARU : eleveF(k * 5 + 2)} t={t} p={[p[0], p[1], p[2] - dep]} lacet={180} a={BOUNCE(t, k)} humeur="attentif" vif={1.2} ampl={0.25} />;
})}</>;
const MP: V3 = [0, 5.18, 0];   // paume sur la poignée plantée (voir RoiDemon.tsx)
const aPoignee = (k: number, droite: boolean): Angles4 => REP(0, droite ? {brasD: [90, 52 * (1 - k), 0, 0, 0], brasG: [4, 10, 8, 0, 0]} : {brasG: [90, 52 * (1 - k), 0, 0, 0], brasD: [4, 10, 8, 0, 0]});
const ElevePoignee: React.FC<{nom: string; tn: typeof HARU; t: number; t0: number; droite: boolean; expr?: Ex; extra?: Angles4; deux?: boolean}> = ({nom, tn, t, t0, droite, expr = "neutre", extra = {}, deux}) => {
	const k = lis(k01(t, t0, t0 + 0.4)), a0 = aPoignee(k, droite), p0 = posPourMain(tn, 180, aPoignee(1, droite), t0 + 0.4, MP, droite);
	// à deux mains : les deux bras vont vers le centre (la poignée est entre les deux paumes)
	const a: Angles4 = deux ? {...a0, brasD: [90, -19 + 71 * (1 - k), 0, 0, 0], brasG: [90, -19 + 71 * (1 - k), 0, 0, 0]} : a0, p = deux ? [MP[0], p0[1], p0[2]] as V3 : p0;
	return <Pj nom={nom} tn={tn} t={t} p={p} lacet={180} expr={expr} a={{...a, cou: [-4, 0, 0], ...extra}} humeur="attentif" vif={0.6} />;
};
const MAT_ECLAT = new THREE.MeshBasicMaterial({color: "#fff4d0", transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending});
const MAT_ECLAT_ROUGE = new THREE.MeshBasicMaterial({color: "#ff5a3a", transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending});
const GEO_PLAN = new THREE.PlaneGeometry(1, 1);
/** Éclat de lumière qui court sur la lame (73,3 → 74,3 s) puis, sur « Roi Démon » (74,24), une lueur rouge et l'ombre cornue qui affleurent dans le métal (opacité 40 %, petites). */
const reflet = (t: number) => {
	const y = 3.0 + 1.9 * lis(k01(t, 73.2, 74.15)), a = Math.sin(Math.PI * k01(t, 73.2, 74.15)), f = lis(k01(t, 74.24, 74.6)) * (1 - lis(k01(t, 74.85, 75.1)));
	MAT_ECLAT.opacity = 0.85 * a; MAT_ECLAT_ROUGE.opacity = 0.5 * f;
	return <>
		<HaloFX p={[0, y, 0.2]} c="#fff4d0" s={0.7} o={0.8 * a} />
		<HaloFX p={[0, 3.45, 0.2]} c="#ff3a22" s={0.6} o={0.35 * f} />
		<OmbreCornue p={[0, 3.5, 0.16]} s={0.4} a={0.5 * f} />
	</>;
};
const jeu12A: Jeu = ({t}) => <>
	{t > 73.2 && t < 75.0 && reflet(t)}
	{FILE_SANS(t, 9, [0, 1])}
</>;
add2(L, "12A", 72.15, "rdParvis", "grue le long de la lame → reflet → file", {...cam([0, 0.8, 9], [0, 5.5, 0], 54),
	cles: [{t: 72.15, de: [0.5, 6.6, 4.6], vers: [0, 5.9, 0], fov: 34}, {t: 73.3, de: [0.3, 4.2, 3.0], vers: [0, 4.0, 0], fov: 28}, {t: 74.2, de: [0.2, 3.4, 2.5], vers: [0, 3.3, 0], fov: 24}, {t: 74.9, de: [0.3, 3.4, 2.6], vers: [0, 3.3, 0], fov: 24}, {t: 75.2, de: [-2.8, 3.6, 2.4], vers: [0, 3.4, 0], fov: 40}, {t: 75.6, de: [-3.0, 3.8, -9.0], vers: [1.2, 3.4, 12], fov: 48}], lisse: true, dep: 0.03}, jeu12A,
	{sujet: () => [0, 4.0, 2.5], rayon: 6, flou: 0, images: [74.6]});

// 12B : plongée totale sur la file en diagonale ; les élèves avancent d'un pas à chaque passage
const pasFile = (t: number) => 2.2 * (lis(k01(t, 76.0, 76.5)) + lis(k01(t, 76.9, 77.4)));
const jeu12B: Jeu = ({t}) => <>
	{Array.from({length: 9}).map((_, k) => {const p = FILE(k), z = Math.max(p[2] - pasFile(t), 2.8 + 0 * k);
		return <Pj key={k} nom={"F" + k} tn={k === 3 ? HARU : eleveF(k * 5 + 2)} t={t} p={[p[0] + (k % 2 ? 0.5 : -0.5), 0, z - (k > 0 ? 0 : 0) + (z <= 2.8 && k > 0 ? 0 : 0)]} lacet={180} a={BOUNCE(t, k)} humeur="attentif" vif={1.2} ampl={0.25} />;})}
</>;
add2(L, "12B", 75.43, "rdParvis", "plongée totale sur la file", {...cam([4, 20, 9], [0, 0, 7], 36),
	cles: clesOrbite([0, 0, 11], 4, 20, 80, 28, 75.43, 77.95, 44, {n: 4}), lisse: true}, jeu12B,
	{sujet: () => [0, 1.5, 11], rayon: 12, flou: 0, images: [76.7]});

// 12C : rafale, 3 coupes, 3 axes
const T12C = [78.01, 78.65, 79.15];
const tire = (t: number) => {const u = t - 78.1, sec = u > 0 ? S(u * 55) * Math.exp(-u * 2.2) * (1 - lis(k01(t, 78.45, 78.55))) : 0; return {taille: [-24 * lis(k01(t, 78.2, 78.45)) + 5 * sec, 0, 0] as [number, number, number], racine: [0.35 * lis(k01(t, 78.5, 78.64)), -14 * lis(k01(t, 78.2, 78.45)) - 55 * lis(k01(t, 78.48, 78.64)), 0] as [number, number, number]};};
add2(L, "12C1", T12C[0], "rdParvis", "rafale : l'élève tire et bascule", {...cam([6.4, 4.2, -3.8], [0, 4.4, 0.5], 44),
	cles: [{t: T12C[0], de: [6.6, 4.3, -3.6], vers: [0, 4.5, 0.3], fov: 42}, {t: 78.6, de: [6.0, 4.2, -3.4], vers: [0, 4.4, 0.5], fov: 40}]},
	({t}) => <ElevePoignee nom="F1" tn={eleveF(2)} t={t} t0={78.05} droite={false} expr={t > 78.25 ? "douleur" : "determine"} extra={tire(t)} />,
	{sujet: () => [0, 4.8, 0.4], rayon: 3.5, flou: 0, fin: T12C[1], images: [78.4]});
add2(L, "12C2", T12C[1], "rdParvis", "rafale : une main, rien", {...cam([-5.6, 5.5, -3.4], [0, 5.0, 1.0], 34),
	cles: [{t: T12C[1], de: [-5.8, 5.4, -3.6], vers: [0, 5.0, 0.9], fov: 36}, {t: 79.1, de: [-5.0, 5.5, -3.0], vers: [0, 5.0, 1.0], fov: 32}]},
	({t}) => <ElevePoignee nom="F2" tn={eleveF(3)} t={t} t0={78.7} droite={true} />,
	{sujet: () => [0, 5.1, 0.6], rayon: 2.6, flou: 0, fin: T12C[2]});
const MOQ: V3 = [0.2, 0, 2.2];
add2(L, "12C3", T12C[2], "rdParvis", "rafale : le moqueur secoue sa main", {...cam([3.0, 4.6, 8.4], [0.2, 4.0, 2.2], 36),
	cles: [{t: T12C[2], de: [5.6, 4.4, -5.2], vers: [0.1, 3.8, 2.2], fov: 42}, {t: 79.55, de: [4.8, 4.4, -4.6], vers: [0.1, 4.0, 2.2], fov: 40}]},
	({t}) => {const u = t - 79.15, sh = Math.exp(-u * 1.5) * S(u * 38);
		return <Pj nom="Moq" tn={MOQUEUR} t={t} p={MOQ} lacet={180 + 12} expr="rage" a={REP(t, {brasD: [66 + 14 * sh, 20 + 10 * sh, 40 - 26 * sh, 0, 0], brasG: [6, 6, 10, 0, 0], taille: [4, 0, 6 * sh], cou: [-4, 8 * sh, 2]})} humeur="tendu" vif={1.4} />;},
	{sujet: () => [0.2, 4.0, 2.2], rayon: 3, flou: 0});

// 12D : de dos derrière Aiko qui marche vers l'épée (par-dessus l'épaule), la file en amorce ; Haru tourne la tête
const Z12D = (t: number) => 8.8 - 3.6 * lis(k01(t, 79.7, 81.2));
const jeu12D: Jeu = ({t}) => {
	const ha = lis(k01(t, 80.2, 80.7));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[2.8, 0, 2.6]} lacet={215} expr="peur" a={BOUNCE(t, 3)} regard={[0, 0.4 * ha]} humeur="nerveux" vif={1.5} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={[0, 0, Z12D(t)]} lacet={180} expr="determine" a={marche(t - 79.63)} humeur="fier" vif={0.8} parties={VIF.tete} />
		{[[-2.9, 2.2, 2], [-3.5, 4.8, 4], [3.6, 5.0, 8], [-2.2, 7.0, 12]].map(([x, z, k], i) => <Pj key={i} nom={"Fa" + i} tn={eleveF(k + 4)} t={t} p={[x, 0, z]} lacet={180} a={BOUNCE(t, i + 6, 1.1)} expr="peur" humeur="nerveux" vif={1.3} ampl={0.25} />)}
	</>;
};
add2(L, "12D", 79.63, "rdParvis", "de dos derrière Aiko (par-dessus l'épaule)", {...cam([0, 7, 13.5], [0, 3.6, 0], 42),
	cles: [{t: 79.63, de: [0, 7.2, 14.0], vers: [0, 3.5, 0], fov: 42}, {t: 81.3, de: [0, 6.8, 12.5], vers: [0, 3.6, 0], fov: 40}], lisse: true}, jeu12D,
	{sujet: (t) => [0, 3.8, Z12D(t)], rayon: 5, flou: 0, images: [80.5]});

// ================================================================ S13 — le retournement (81,39 → 97,42)
const T13A = 81.39, T13A2 = 82.99;
const DEC49 = 0.8, DEC53 = 0.65;
const K49 = (t: number) => lis(k01(t, T13A + 0.1, T13A + 0.85)), T49C = T13A + 0.9;
const BR49 = (t: number): Angles4 => REP(t, {brasD: [90, 52 * (1 - K49(t)), 0, 0, 0], brasG: [4, 10, 8, 0, 0], cou: [-4, 0, 0]});
const AIKO_49: V3 = posPourMain(AIKO, 180, BR49(T49C), T49C, [0, 4.2 + K_CORPS * (0.55 + DEC49) - 0.13, -K_CORPS * MAINC]);
const jeu13A1: Jeu = ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_49} lacet={180} expr="determine" a={BR49(t)} humeur="attentif" vif={0.6}
	objetD={t >= T49C ? <group position={[0, MAINC, 0]}><EpeeSacree angle={180} roule={0} decale={DEC49} s={2 / K_CORPS} allume={0} lumiere={0} t={t} /></group> : undefined} />;
// insert serré : la main se referme sur la poignée (caméra proche, de face, Aiko visible derrière)
add2(L, "13A1", T13A, "rdParvis", "insert : la main se referme sur la poignée", {...cam([-7.0, 5.6, -3.0], [0, 4.7, 0.1], 44),
	cles: [{t: T13A, de: [-7.0, 5.6, -3.0], vers: [0, 4.7, 0.1], fov: 44}, {t: 82.9, de: [-6.0, 5.4, -2.6], vers: [0, 4.7, 0.1], fov: 36}], lisse: true}, jeu13A1,
	{sujet: () => [-0.1, 4.8, 0.1], rayon: 1.8, flou: 0, fin: T13A2, lp: (t) => ({epee: t < T49C}), images: [82.2, 82.8]});
const T_ALL = M(28, "soleil") - 0.3;
const AIKO_A2: V3 = [-2.6, 0, 0.4];   // Aiko à côté du socle, pas derrière
const CAM13A2 = {...cam([-1.6, 3.2, -8], [0, 4.6, 1.2], 46, {zooms: [M(28, "soleil")]}),
	cles: [{t: T13A2, de: [-1.6, 3.2, -8.0], vers: [-0.2, 4.2, 1.2], fov: 46}, {t: 83.9, de: [-1.1, 4.6, -10.5], vers: [-1.0, 4.2, 1.4], fov: 48}, {t: 85.1, de: [-0.8, 6.4, -12.8], vers: [-1.0, 3.8, 1.8], fov: 50}], lisse: true, dep: 0.03} as unknown as Cam2;
const jeu13A2: Jeu = ({t}) => {
	const k = lis(k01(t, T13A2, T_ALL + 0.5)), lev = lis(k01(t, T13A2, T13A2 + 0.35)), kf = k01(t, 83.2, 84.2);
	return <>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.07, 0]} renderOrder={2}><circleGeometry args={[12, 48]} /><meshBasicMaterial color="#ffc860" transparent opacity={0.5 * kf} depthWrite={false} toneMapped={false} /></mesh>
		<DemiCercle t={t} recul={1.5 * ressortT(t - 84.4, 6, 0.4)} haru />
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_A2} lacet={180} expr={[[0, "determine"], [T13A2 + 0.3, "surpris"]] as unknown as Ex} ouverts a={REP(t, {brasD: [98 + 72 * lev, 2, 6, 0, 0], taille: [-4 * k, 0, 0], cou: [-6 * k, 0, 0]})} humeur="attentif" vif={1.0} objetD={<EpeeSacree angle={90} allume={k} lumiere={8} t={t} />} />
		<Pj nom="Tenzo" tn={TENZO} t={t} p={[2.0, 0, -1.0]} lacet={190} expr="sourire" a={REP(t, {brasD: [30 * lis(k01(t, 83.6, 84.1)), 20, 20, 0, 0], cou: [-4, 0, 0]})} humeur="fier" vif={1.0} />
		<Etincelles5 p={[AIKO_A2[0], 6.4, AIKO_A2[2]]} age={t - T_ALL} n={30} vitesse={6} dur={1.2} c="#ffe49a" seed={7} />
		<HaloFX p={[AIKO_A2[0], 6.6, AIKO_A2[2] - 0.2]} c="#ffd070" s={11} o={0.8 * k} />
		<VoileObjectif t={t} cam={CAM13A2} t0={T13A2} k={1 - k01(t, T13A2 + 0.05, T13A2 + 0.45)} c="#fff0c0" />
	</>;
};
add2(L, "13A2", T13A2, "rdParvis", "flash d'or, recul et montée : l'épée embrasée, le parvis d'or", CAM13A2, jeu13A2,
	{sujet: () => [-1.0, 3.8, 2.0], rayon: 8, flou: 0, lp: SANS_EPEE, fin: 85.20, ecl: (t) => E("rdParvis", 0, {source: {p: [PV.O[0], 3.2, PV.O[2] + 1.7], c: "#ffd884", i: 16 + 40 * k01(t, T13A2, 84.0), portee: 24}}), images: [83.1, 83.6, 84.4]});

// 13B : plan taille sur Haru : main en visière, paupières mi-closes, tête qui se détourne de la lumière ; reflet d'or sur son visage ; élèves en amorce
const cam13B0 = {de: [-2.3, 3.9, 5.2] as V3, vers: [0.9, 3.6, 10.2] as V3, fov: 40};
add2(L, "13B", 85.20, "rdParvis", "plan taille : main en visière + amorces", {...cam(cam13B0.de, cam13B0.vers, 40),
	cles: [{t: 85.2, ...cam13B0}, {t: 86.1, de: [-1.9, 3.9, 5.8], vers: [0.9, 3.6, 10.2], fov: 37}]},
	({t}) => {const rr = ressortT(t - 85.45, 5, 0.4), vis = lis(k01(t, 85.4, 85.7));
		return <>{FILE_SANS(t, 9, [0, 1, 2, 3])}
			{[[3.4, -1.5], [4.4, 1.7]].map(([d, lat], i) => {const q = devant(cam13B0.de, cam13B0.vers, d, lat); return <Pj key={i} nom={"Fb" + i} tn={eleveF(i * 7 + 3)} t={t} p={q.p} lacet={q.lacet + (i ? -38 : 38)} a={BOUNCE(t, i, 1.1)} humeur="nerveux" vif={1.3} ampl={0.25} />;})}
			<Pj nom="Haru" tn={HARU} t={t} p={[FILE(3)[0], 0, FILE(3)[2] + 0.5 * rr]} lacet={180} expr="neutre" a={REP(t, {brasD: [58 * vis, -6, 122 * vis, 10 * vis, 20 * vis], brasG: [10, 14, 20, 0, 0], taille: [-6 * rr, 0, 0], cou: [-5 - 4 * rr, -26 * vis, 0]})} humeur="attentif" vif={1.4} />
			<pointLight position={[FILE(3)[0] - 1.0, 5.0, FILE(3)[2] - 3.0]} color="#ffc060" intensity={12} distance={9} decay={1.6} />
		</>;},
	{sujet: () => [FILE(3)[0], 3.6, FILE(3)[2]], rayon: 3, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(1.5, 0), images: [85.5, 85.9]});

// 13C : orbite d'au moins 80° autour d'Aiko, à côté du socle, corps entier visible ; l'épée pivote, elle résiste de tout le corps, pieds qui glissent
const AIKO_C: V3 = [-2.3, 0, 0.8];
const jeu13C: Jeu = ({t}) => {
	const k = lis(k01(t, 86.3, 88.3)), u = t - 86.15, ts = Math.exp(-u * 0.4) * S(u * 20);
	return <Pj nom="Aiko" tn={AIKO} t={t} p={[AIKO_C[0] + 0.1 * k, 0, AIKO_C[2] + 1.2 * k]} lacet={180 + 18 * k} expr={[[0, "surpris"], [87.5, "peur"]] as unknown as Ex}
		a={REP(t, {brasD: [50, 16, 34, 0, 0], jambeD: [-22 * k, 14 * k, 0, 4], jambeG: [18 * k, 12 * k, 0, 4], racine: [0.05 * S(t * 14) * k, -16 * k + 1.5 * ts, 3 * ts], taille: [2 * S(t * 8) + 6 * k, 0, 0], cou: [-4, 0, 0]})} humeur="nerveux" vif={1.2}
		objetD={<group position={[0, MAINC, 0]}><EpeeSacree angle={70} roule={-90 * k} decale={DEC53} allume={1} lumiere={0} t={t} /></group>} />;
};
add2(L, "13C", 86.15, "rdParvis", "orbite autour d'Aiko (corps entier, pieds qui glissent)", {...cam([-5.5, 3.4, -8.0], [AIKO_C[0], 3.4, AIKO_C[2]], 36),
	cles: clesOrbite([AIKO_C[0], 2.9, AIKO_C[2] + 0.5], 9.5, 200, 292, 0.5, 86.15, 88.65, 42, {n: 4}), lisse: true}, jeu13C,
	{sujet: () => [AIKO_C[0], 3.6, AIKO_C[2] + 0.5], rayon: 3.5, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.7, 0), images: [86.9, 87.7, 88.4]});

// 13D : Aiko loin derrière le socle, l'épée tendue ; la pointe nette en avant du cadre, Haru à plus de 6 unités au bout de l'axe ; coup de zoom vers lui
const AIKO_D: V3 = [0.6, 0, -3.0];
const jeu13D: Jeu = ({t}) => <>
	<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_D} lacet={2} expr="determine" a={REP(t, {brasD: [88, -10, 4, 0, 0], brasG: [6, 8, 10, 0, 0], taille: [0, 0, 0], cou: [-4, 0, 0]})} humeur="tendu" vif={0.8}
		objetD={<EpeeSacree angle={90} allume={1} dore={0.95} lumiere={0} t={t} />} />
	<Pj nom="Haru" tn={HARU} t={t} p={FILE(3)} lacet={180} expr={[[0, "neutre"], [88.95, "choque"]] as unknown as Ex} ouverts a={REP(t, {cou: [-3, 0, 0], taille: [-14 * ressortT(t - 89.1, 6, 0.4), 0, 0], racine: [0, -6 * ressortT(t - 89.1, 6, 0.4), 0]})} humeur="attentif" vif={1.0} />
</>;
add2(L, "13D", 88.73, "rdParvis", "pointe en avant du cadre, Haru au bout de l'axe", {...cam([-1.8, 5.4, -9.6], [1.0, 3.8, 10.2], 34, {zooms: [M(30, "moi")]}),
	cles: [{t: 88.73, de: [-1.8, 5.4, -9.6], vers: [1.0, 3.8, 10.2], fov: 34}, {t: 89.6, de: [-1.5, 5.2, -8.8], vers: [1.0, 3.8, 10.2], fov: 31}], zooms: [M(30, "moi")]}, jeu13D,
	{sujet: () => [0.9, 3.8, 10.2], rayon: 4, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.45, 0), images: [89.1, 89.5]});

// 13E : champ-contrechamp en plans étagés, puis les yeux de Haru
const AIKO_E = (t: number, o: Angles4 = {}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_D} lacet={2} expr="surpris" a={REP(t, {brasD: [88, -10, 4, 0, 0], brasG: [6, 8, 10, 0, 0], cou: [-4, 0, 0], ...o})} humeur="attentif" vif={0.8}
	objetD={<EpeeSacree angle={90} allume={1} dore={0.95} lumiere={0} t={t} />} />;
add2(L, "13E1", 89.65, "rdParvis", "étagés : Haru en amorce à gauche (de dos), Aiko entière à droite", {...cam([2.3, 4.0, 14.6], [1.4, 3.85, 10.1], 36),
	cles: [{t: 89.65, de: [2.3, 4.0, 14.6], vers: [1.4, 3.85, 10.1], fov: 36}, {t: 90.5, de: [2.1, 4.0, 14.2], vers: [1.3, 3.85, 9.8], fov: 35}], lisse: true},
	({t}) => <>{AIKO_E(t)}<Pj nom="Haru" tn={HARU} t={t} p={FILE(3)} lacet={190} expr="peur" a={BOUNCE(t, 3)} humeur="attentif" vif={1.2} parties={VIF.souffle} /></>,
	{sujet: () => [AIKO_D[0], 4.0, AIKO_D[2]], rayon: 3, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.6, 0), fin: 90.55, images: [89.9, 90.4]});
add2(L, "13E2", 90.55, "rdParvis", "étagés : Aiko en amorce basse, Tenzo net plus haut et sur le côté qui plisse les yeux", {...cam([3.2, 6.0, -8.0], [-2, 3.6, -1.2], 38),
	cles: [{t: 90.55, de: [3.4, 6.2, -8.6], vers: [-2.0, 3.7, -1.2], fov: 40}, {t: 91.5, de: [3.0, 5.9, -7.6], vers: [-2.1, 3.9, -1.2], fov: 34}], lisse: true},
	({t}) => {BT.o = 0; return <>{AIKO_E(t)}<Pj nom="Tenzo" tn={TENZO_BOUCHE} t={t} p={TENZO_P} lacet={150} expr={[[0, "neutre"], [90.95, "determine"]] as unknown as Ex} a={BOUNCE(t, 5, 0.5)} humeur="attentif" vif={1.2} parties={VIF.souffle} /></>;},
	{sujet: () => [TENZO_P[0], 4.3, TENZO_P[2]], rayon: 3, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.6, 0), fin: 91.55, images: [90.8, 91.3]});
const T_BLINK = 91.85;
add2(L, "13E3", 91.55, "rdParvis", "très gros plan des yeux de Haru (dernière tête seule)", {...cam([FILE(3)[0] - 0.3, 3.52, FILE(3)[2] - 3.4], [FILE(3)[0], 3.52, FILE(3)[2]], 22),
	cles: [{t: 91.55, de: [FILE(3)[0] - 0.3, 3.55, FILE(3)[2] - 3.8], vers: [FILE(3)[0], 3.52, FILE(3)[2]], fov: 24}, {t: 92.0, de: [FILE(3)[0] - 0.1, 3.52, FILE(3)[2] - 3.3], vers: [FILE(3)[0], 3.52, FILE(3)[2]], fov: 21}]},
	({t}) => <Pj nom="Haru" tn={t >= T_BLINK + 0.015 ? HARU_ROUGE : HARU} t={t} p={FILE(3)} lacet={175} expr={[[0, "peur"], [91.67, "surpris"], [T_BLINK - 0.01, "fermes"], [T_BLINK + 0.045, "surpris"]] as unknown as Ex} a={REP(t, {cou: [-4, 0, 0]})} humeur="attentif" vif={1.2} parties={VIF.souffle} />,
	{sujet: () => [FILE(3)[0], 3.52, FILE(3)[2]], rayon: 2, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.6, 0), fin: 92.07, images: [92.0]});

// 13F : contre-plongée basse : aura rouge pleine, fissures lumineuses sous ses pieds, élèves aux bords qui reculent ; recul ; sur « cent » il chausse ses lunettes noires
const T13F = 92.07, T_LUN = M(31, "cent") + 0.1, FP = FILE(3);
const jeu13F: Jeu = ({t}) => {
	LN59.v = t > T_LUN;
	const k = lis(k01(t, T13F + 0.1, T13F + 0.7)), u = t - T13F, g = lis(k01(t, T_LUN - 0.25, T_LUN)) * (1 - lis(k01(t, T_LUN, T_LUN + 0.35))), rec = lis(k01(t, T13F + 0.3, T13F + 1.2));
	return <>
		<Pj nom="Haru" tn={HARU_LN59} t={t} p={FP} lacet={180} expr="determine" a={REP(t, {brasD: [10 + 85 * g, -6 * g, 20 + 95 * g, 0, 0], brasG: [10, 18, 20, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" vif={1.4} parties={VIF.souffle} />
		<FissuresLum c={FP} k={lis(k01(t, T13F + 0.08, T13F + 0.6))} />
		<Fissures c={FP} k={lis(k01(t, T13F + 0.08, T13F + 0.6))} />
		<mesh position={[FP[0], 3.3, FP[2] + 2.2]} scale={0.8 + 1.0 * k} renderOrder={3}><planeGeometry args={[8, 8]} /><meshBasicMaterial map={texAura()} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
		<HaloFX p={[FP[0], 3.0, FP[2] + 0.7]} c="#ff1a0a" s={11 * k} o={0.5 * k} />
		<HaloFX p={[FP[0], 1.2, FP[2] + 0.5]} c="#ff3a18" s={7 * k} o={0.35 * k} />
		<Etincelles5 p={[FP[0], 3.6, FP[2]]} age={u - 0.05} n={40} vitesse={3.4} dur={2.0} c="#ff5a40" seed={9} haut={1.0} />
		<Anneau5 p={[FP[0], 0.15, FP[2]]} age={u - 0.1} rayon={9} dur={0.7} c="#ff5a40" />
		<Anneau5 p={[FP[0], 0.15, FP[2]]} age={u - 0.3} rayon={13} dur={0.8} c="#ff2a20" />
		<Etincelles5 p={[FP[0], 0.4, FP[2]]} age={u - 0.1} n={44} vitesse={3.4} dur={2.2} c="#ff2a1a" seed={5} haut={1.4} />
		<pointLight position={[FP[0], 2.2, FP[2] + 1.6]} color="#ff2a18" intensity={12 * k} distance={11} decay={1.6} />
		{/* 4 élèves aux bords du cadre qui reculent d'un pas */}
		{[[-2.3, -1.2], [2.5, -0.6], [-3.5, 2.4], [3.7, 2.0]].map(([dx, dz], i) => <Pj key={i} nom={"Ar" + i} tn={eleveF(i * 3 + 8)} t={t} p={[FP[0] + dx * (1 + 0.25 * rec), 0, FP[2] + dz + 1.4 * rec]} lacet={180 + (dx > 0 ? 25 : -25)} ouverts expr={(["peur", "choque", "surpris", "peur"] as Ex[])[i]} a={{...BOUNCE(t, i, 1.3), racine: [0.1 * Math.abs(S(t * 6 + i)), -10 * rec, 0]}} humeur="nerveux" vif={1.4} ampl={0.25} />)}
	</>;
};
add2(L, "13F", T13F, "rdParvis", "contre-plongée basse, aura, fissures, recul", {...cam([-0.3, 0.3, 5.6], [0.9, 4.4, 10.2], 62),
	cles: [{t: T13F, de: [-0.3, 0.3, 5.6], vers: [0.9, 4.5, 10.2], fov: 62}, {t: 93.4, de: [-3.2, 0.45, 4.6], vers: [0.9, 4.2, 10.2], fov: 58}, {t: 94.6, de: [-6.5, 0.8, 2.6], vers: [0.9, 4.0, 10.2], fov: 54}], lisse: true, zooms: [M(31, "dix")]}, jeu13F,
	{sujet: () => [FP[0], 3.4, FP[2] + 3.5], rayon: 6, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.4, 0), images: [92.5, 93.3, 93.7, 94.4]});

// 13G : Haru de dos et lunettes noires en amorce basse-gauche, Aiko face à lui (plan poitrine jusqu'à 96,8 s), bouche agrandie, sursaut de tout le corps et épée qui se lève sur « toi » ; recul en grue ensuite
const T13G = 94.74, HG: V3 = [-1.6, 0, 7.0], AG: V3 = [0.2, 0, 3.6], T_TOI = M(32, "toi");
const jeu13G: Jeu = ({t}) => {
	const u = t - T13G, rs = ressortT(t - T_TOI, 7, 0.35), a = ressortT(u, 8, 0.38) * 0.4, lev = lis(k01(t, T_TOI, T_TOI + 0.25));
	return <>
		<Pj nom="Haru" tn={HARU_LN_FIXE} t={t} p={HG} lacet={180} expr="determine" a={REP(t, {cou: [-4, 0, 0]})} humeur="tendu" vif={1.1} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={[AG[0], 0.12 * rs, AG[2]]} lacet={-12} expr={[[0, "peur"], [T_TOI - 0.08, "surpris"]] as unknown as Ex} qui="aiko" bouchePlate bk={1.9} ampl={1.0} ouverts
			a={REP(t, {brasD: [88 - 28 * lev, 30 + 20 * lev, 4, 0, 0], brasG: [6, 8, 10, 0, 0], taille: [-5 * a + 8 * rs, 0, 0], jambeD: [0, 12, 0, 3], jambeG: [0, 8, 0, 3], racine: [0.3 * rs, -8 * rs, 0], cou: [-9 * rs - 3, 0, 0]})} humeur="tendu" vif={u < 0.3 ? 0.6 : 1.4} parties={VIF.souffle}
			objetD={<EpeeSacree angle={90} allume={1} dore={0.95} lumiere={0} t={t} />} />
	</>;
};
add2(L, "13G", T13G, "rdParvis", "Haru de dos en amorce basse, Aiko parle (plan poitrine), recul en grue après 96,8", {...cam([-0.2, 3.4, 11.0], [-0.2, 2.9, 3.6], 28),
	cles: [{t: T13G, de: [-0.3, 3.4, 11.4], vers: [-0.2, 2.9, 3.6], fov: 29}, {t: 96.0, de: [0.9, 3.4, 10.9], vers: [-0.1, 2.9, 3.6], fov: 27}, {t: 96.8, de: [1.1, 3.4, 10.9], vers: [-0.1, 2.9, 3.6], fov: 27}, {t: 97.4, de: [5.8, 9.8, 22.5], vers: [-0.4, 2.6, 4.5], fov: 44}], lisse: true}, jeu13G,
	{sujet: () => [AG[0], 4.0, AG[2]], rayon: 5, flou: 0, lp: SANS_EPEE, ecl: () => ECL_OR(0.5, 0), images: [ouvert("aiko", 94.7, 95.1), ouvert("aiko", 95.5, 96.4), 96.65, 96.95]});

void [REG, vueDe2, mainDe, PALADIN_A, HARU_C, v3];

export const PLANS_S2: Plan2[] = L;
