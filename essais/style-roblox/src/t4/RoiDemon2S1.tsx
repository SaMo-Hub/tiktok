// « Le Roi Démon » v2 : plans S1 à S8 (0 → 37,32 s), compositions du plan episodes/a52-roi-demon/plan-fabrication-v2.md (images fixes d'abord : poses lisibles, animation fine ensuite).
// Chaque plan = add2(L, n, t, lieu, type, cam2, jeu, opts). Coordonnées en repère du lieu (le moteur ajoute l'origine). Temps absolus du film (s).
import React from "react";
import * as THREE from "three";
import {Perso4Props} from "./Perso4";
import {ressortT} from "./Anim4";
import {pose, poser} from "./Poses4";
import {VIF} from "./Anim4";
import type {V3} from "./Decor4";
import {Plan2, add2, camRaccord, clesGrue, clesOrbite, clesSuivi, vueDe2} from "./RoiDemon2Cam";
import {mainDe, AS, BOUNCE, BOIS, C, Classe, DIR_FEN, DUEL, E, ELEVES, EpeeVole, GAR_M, HARU_ASSIS, HARU_C, HHA, HS, HY_DEBOUT, L32, M, MONT_VERS, OmbreCornue, P18_H, P18_M, PI2, PlumeMain, Pj, REP, S, V_MARCHE, cl, k01, lis, marcheSaute, rad, zHaru, T16, CHIENS16, jb, Ex, OndeBouche, sommetDe, duel18, lames18, LAC18_H, LAC18_M, S18, matRouge, matPeau} from "./RoiDemon";
import {HARU, MOQUEUR, PALADIN_A, PALADIN_B, PROF, villageoisRD} from "./TroupeRoiDemon";
import {RoiDemonGeant} from "./AccessoiresRoiDemon";
import {Bulletin} from "./ObjetsRoiDemon";
import {Chien} from "../../../../bibliotheque/three/objets/Chien";
import {Pupitre} from "../../../../bibliotheque/three/objets/Ecole";
import {EpeeBois} from "../../../../bibliotheque/three/armes/EpeeBois";
import {K_MEUBLE, K_PLATEAU} from "./LieuxRoiDemon";
import {Anneau5, Eclats5, Etincelles5, HaloFX, Poussiere5} from "./FX5";

void [ressortT, VIF, poser, pose, jb, T16, CHIENS16, OndeBouche, sommetDe, duel18, lames18, LAC18_H, LAC18_M, S18, P18_H, P18_M, DUEL, Anneau5, Poussiere5, V_MARCHE, zHaru, marcheSaute, HY_DEBOUT, L32, GAR_M, BOIS, cl, C, S, PI2];
export const PLANS_S1: Plan2[] = [];
const L = PLANS_S1;
const rep = ressortT;
const ex = (x: unknown) => x as Ex;
const ELV = (i: number) => ELEVES[i % 24];
type Ang = NonNullable<Perso4Props["a"]>;

// ================================================================ petits décors et objets (briques de ce fichier : tout est mémoïsé au niveau du module)
const GB = new THREE.BoxGeometry(1, 1, 1), GC = new THREE.CylinderGeometry(1, 1, 1, 10), GS = new THREE.SphereGeometry(1, 12, 10), GP = new THREE.PlaneGeometry(1, 1);
const mat = (c: string, r = 0.8) => new THREE.MeshStandardMaterial({color: c, roughness: r});
const MCRAY = mat("#e8c030"), MBOUT = mat("#d86a7a");
const MB = {bois: mat("#7a5430", 0.85), boisClair: mat("#a67c48", 0.8), rouge: mat("#b8282c"), creme: mat("#f2e6c8"), or: mat("#d8a838", 0.35), noir: mat("#2a2a30"), fruit: mat("#e04a28"), vert: mat("#4a8a3a"),
	lanterne: new THREE.MeshStandardMaterial({color: "#ffd884", emissive: "#ffb040", emissiveIntensity: 1.2, roughness: 0.4}), feuille: new THREE.MeshBasicMaterial({color: "#fffaf0", side: THREE.DoubleSide, toneMapped: false}),
	nuit: new THREE.MeshBasicMaterial({color: "#07080d", toneMapped: false, transparent: true, opacity: 1, depthWrite: false}),
		fum: Array.from({length: 9}, () => new THREE.MeshBasicMaterial({color: "#4a2634", transparent: true, opacity: 0, depthWrite: false, toneMapped: false}))};
/** Étal de marché (table, caisses de fruits, auvent rayé) : 3 × 1,6, table à y 1,7 (jamais plus haut que la poitrine des personnages). */
const Etal: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<mesh geometry={GB} material={MB.bois} position={[0, 0.85, 0]} scale={[3, 1.7, 1.6]} castShadow />
		{[-1, 0, 1].map((i) => <mesh key={i} geometry={GB} material={MB.fruit} position={[i * 0.9, 1.95, 0]} scale={[0.7, 0.45, 0.8]} castShadow />)}
		<mesh geometry={GC} material={MB.boisClair} position={[-1.45, 2.6, -0.7]} scale={[0.07, 5.2, 0.07]} /><mesh geometry={GC} material={MB.boisClair} position={[1.45, 2.6, -0.7]} scale={[0.07, 5.2, 0.07]} />
		<mesh geometry={GB} material={MB.rouge} position={[0, 5.15, -0.3]} rotation={[0.35, 0, 0]} scale={[3.4, 0.1, 2.2]} castShadow />
		<mesh geometry={GB} material={MB.creme} position={[0.6, 5.12, -0.3]} rotation={[0.35, 0, 0]} scale={[0.5, 0.12, 2.2]} /><mesh geometry={GB} material={MB.creme} position={[-0.6, 5.12, -0.3]} rotation={[0.35, 0, 0]} scale={[0.5, 0.12, 2.2]} />
	</group>
);
/** Lanterne de rue sur potence : mât, lanterne dorée allumée. */
const Lanterne: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh geometry={GC} material={MB.noir} position={[0, 3.4, 0]} scale={[0.14, 6.8, 0.14]} castShadow />
		<mesh geometry={GB} material={MB.lanterne} position={[0, 6.2, 0]} scale={[0.8, 1.1, 0.8]} /><mesh geometry={GB} material={MB.noir} position={[0, 6.9, 0]} scale={[1.0, 0.18, 1.0]} />
	</group>
);
/** Voisin de Haru : pupitre en plus dans l'allée (x 5,2, entre les colonnes 2 et 3) et son élève (lunettes), `a` = angles, `p` = décalage (chaise poussée). */
export const VOISIN_P: V3 = [5.2, 0, 9.45];
export const Voisin: React.FC<{t: number; gx?: number; dy?: number; dx?: number; dz?: number; a?: Ang; lacet?: number; expr?: string; humeur?: "attentif" | "nerveux" | "joyeux"}> = ({t, gx = 0, dy = 0, dx = 0, dz = 0, a, lacet = 180, expr = "neutre", humeur = "attentif"}) => (
	<>
		<group position={[5.2 + gx, 0, 8.0 + 1.45 * (1 - K_MEUBLE)]} scale={[K_MEUBLE, K_PLATEAU, K_MEUBLE]}><Pupitre chaise={false} graine={77} objets={["cahier"]} plaque={null} /></group>
		<Pj nom="Voisin" tn={ELV(1)} t={t} p={[VOISIN_P[0] + gx + dx, dy, VOISIN_P[2] + dz]} lacet={lacet} expr={ex(expr)} a={a ?? AS(t, {brasD: [48, 6, 18, 12, 14], brasG: [48, -6, 18, 12, 14]})} humeur={humeur} vif={1.6} parties={VIF.assis} ampl={0.25} />
	</>
);
/** Fumée rouge-grise qui monte d'un point (9 volutes) : `k` = 0…1 avancement, `p` = origine. Matériaux partagés, opacité réglée à chaque image. */
const Fumee: React.FC<{p: V3; t: number; t0: number; haut?: number}> = ({p, t, t0, haut = 3.4}) => (
	<>{MB.fum.map((m, i) => {
		const u = k01(t, t0 + i * 0.1, t0 + i * 0.1 + 1.0), s = 0.12 + 0.3 * u;
		m.opacity = 0.62 * Math.sin(Math.PI * u) ** 0.8; if (m.opacity < 0.01) return null;
		return <mesh key={i} geometry={GS} material={m} position={[p[0] + 0.25 * Math.sin(i * 2.1 + u * 4), p[1] + haut * u, p[2] + 0.2 * Math.cos(i * 1.7)]} scale={s} renderOrder={4} />;
	})}</>
);
/** Feuilles volantes (papiers) qui fusent vers `vers` depuis `p` : age en s. */
const Feuilles: React.FC<{p: V3; vers: V3; age: number; n?: number}> = ({p, vers, age, n = 16}) => (
	<>{age > 0 && Array.from({length: n}).map((_, i) => {
		const u = Math.min(1, age / (0.9 + (i % 4) * 0.12)), a = i * 2.4, sp = 0.9 + (i % 5) * 0.15;
		const q: V3 = [p[0] + (vers[0] - p[0]) * u * sp + 1.2 * Math.sin(a) * u, p[1] + (vers[1] - p[1]) * u * sp + 1.0 * Math.cos(a * 1.3) * u, p[2] + (vers[2] - p[2]) * u * sp + 0.8 * Math.sin(a * 0.7) * u];
		return <mesh key={i} geometry={GP} material={MB.feuille} position={q} rotation={[age * 7 + i, age * 5, i]} scale={[0.7, 0.9, 1]} />;
	})}</>
);
/** Bras de professeur (manche grise) qui tient le bulletin : tendu de l'épaule `a` à la main `b`. */
const matManche = mat("#4a4e66", 0.8), matPeauP = mat("#f0cdb4", 0.7);
const BrasProf: React.FC<{a: V3; b: V3}> = ({a, b}) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return (<group>
		<mesh geometry={GB} material={matManche} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[0.75, len, 0.75]} castShadow />
		<mesh geometry={GB} material={matPeauP} position={b} scale={0.55} />
	</group>);
};

// ================================================================ S1 — ouverture
// 1A 0,00 → 3,57 : classe de côté depuis l'allée centrale ; élève de dos en amorce (gauche), Haru bas droite, ombre cornue énorme en haut ; grue + travelling.
const T_RENAIT = M(0, "renaît", 0.2);
const etire = (t: number): Ang => {
	const k = lis(k01(t, 0.5, 1.6)) * (1 - lis(k01(t, 2.7, 3.5))), r = lis(k01(t, 0.25, 1.1));
	return HARU_ASSIS(t, {brasD: [48 + 118 * k, 6 + 12 * k, 18 - 10 * k, 12, 14], brasG: [48 + 118 * k, -10 - 12 * k, 18 - 10 * k, 12, 14], taille: [-4 - 12 * k, 0, 0], cou: [-24 * (1 - r) - 8 * k, 0, 0], epaules: [0, 0.14 * k]});
};
const OMB: V3 = [8.6, 3.6, 12.1], OMB_S = 14, OMB_YEUX = OMB[1] + OMB_S * 0.1875;
const Ombre1: React.FC<{t: number}> = ({t}) => {
	const g = lis(k01(t, 2.45, 2.8));
	return <>
		<OmbreCornue p={OMB} ry={Math.PI} s={OMB_S} a={1} />
		{(MB.nuit.opacity = 1 - g) < 0.999 && null}
		{g < 0.999 && [-1, 1].map((sg) => <mesh key={sg} geometry={GP} material={MB.nuit} position={[OMB[0] + sg * 0.82, OMB_YEUX, OMB[2] - 0.05]} rotation={[0, Math.PI, 0]} scale={[1.9, 1.1, 1]} renderOrder={6} />)}
		{[-1, 1].map((sg) => <HaloFX key={sg} p={[OMB[0] + sg * 0.82, OMB_YEUX, OMB[2] - 0.08]} c="#ff2a14" s={1.1} o={0.9 * g} />)}
	</>;
};
add2(L, "1A", 0.0, "rdClasse", "grue + travelling", {
	de: [3.4, 3.0, 0.0], vers: [8.6, 4.4, 9.6], fov: 50, lisse: true,
	cles: [{t: 0, de: [3.4, 3.9, -1.0], vers: [9.2, 4.4, 9.6], fov: 52}, {t: 1.9, de: [4.8, 4.3, 0.2], vers: [8.9, 4.6, 9.6], fov: 49}, {t: 3.45, de: [6.0, 4.9, 1.6], vers: [8.5, 4.9, 9.6], fov: 46}],
	balayage: {t0: 3.2, t1: 3.57, a0: 0, a1: 62},
}, ({t}) => <>
	<Classe t={t} garde={(c, r) => !(c === 3 && r === 2)} />
	<Pj nom="Amorce" tn={ELV(4)} t={t} p={[7.8, 0, 5.25]} lacet={22} expr={ex("neutre")} a={AS(t, {cou: [-4, 20 * Math.sin(t * 0.7), 0]})} humeur="attentif" vif={1.6} parties={VIF.assis} ampl={0.25} />
	<Ombre1 t={t} />
	<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={ex("neutre")} a={etire(t)} humeur="attentif" />
</>, {flou: 0, sujet: () => HHA, rayon: 4, trans: true});

// 1B 3,57 → 5,36 : grue le long de l'épée sacrée (départ contre-plongée centrée sur le soleil derrière la garde, descente jusqu'au socle), paladins qui entrent et s'agenouillent.
const PALS: {sx: number; x: number; z: number; ts: number; tn: typeof PALADIN_A}[] = [
	{sx: -1, x: -3.5, z: 2.2, ts: 4.0, tn: PALADIN_A}, {sx: 1, x: 3.5, z: 2.2, ts: 4.1, tn: PALADIN_B}, {sx: -1, x: -5.0, z: 4.6, ts: 4.25, tn: PALADIN_B}, {sx: 1, x: 5.0, z: 4.6, ts: 4.35, tn: PALADIN_A}];
add2(L, "1B", 3.57, "rdParvis", "grue le long de l'épée", {
	de: [0, 1, 7.5], vers: [0, 6.6, 0], fov: 52, lisse: true, dep: 0.03,
	cles: [{t: 3.57, de: [0, 6.0, 9.5], vers: [0, 7.1, 0], fov: 52}, {t: 4.4, de: [0, 3.6, 13], vers: [0, 4.2, 0], fov: 50}, {t: 5.3, de: [0, 1.5, 17.5], vers: [0, 2.7, 0.6], fov: 48}],
}, ({t}) => <>{PALS.map((q, i) => {
	const arr = q.ts + 0.75, w = k01(t, q.ts, arr), x0 = q.sx * 10.5, x = x0 + (q.x - x0) * lis(w), kn = t >= arr;
	const face = (Math.atan2(-q.x, -q.z) * 180) / Math.PI, lac = kn ? face : q.sx > 0 ? -90 : 90;
	return <Pj key={i} nom={"Pal" + i} tn={q.tn} t={t} p={[x, 0, q.z]} lacet={lac + (kn ? 14 * (1 - rep(t - arr, 5, 0.4)) : 0)} expr={ex("determine")} a={kn ? {...pose("unGenou", t, {sol: true}), cou: [-4, 0, 0]} : poser({...pose("marcher", t - q.ts, {vitesse: 1.4, force: 1.0, sol: false}), cou: [-3, 0, 0]})} humeur="fier" vif={1.6} parties={VIF.tete} />;
})}</>, {flou: 0, sujet: () => [0, 3.4, 2.0], rayon: 5, lp: () => ({epee: true}), trans: false, images: [4.4]});

// 1C 5,36 → 8,10 : le passé. Flash rouge ; caméra basse près des toits en flammes, 4 villageois qui traversent le cadre en courant tout près de l'objectif ; recul et montée (échelle ×3) qui révèlent le Roi Démon géant derrière.
const VILL = [0, 1, 2, 3].map((i) => villageoisRD(i * 3 + 1));
const CAM1C: Plan2["cam"] = {
	de: [0, 8, -30], vers: [0, 22, -100], fov: 58, lisse: true, dep: 0.03,
	cles: [{t: 5.36, de: [0, 3.2, -8], vers: [0, 15, -100], fov: 60}, {t: 6.7, de: [0, 15, 14], vers: [0, 25, -112], fov: 56}, {t: 8.05, de: [0, 32, 42], vers: [0, 27, -110], fov: 52}],
};
add2(L, "1C", 5.36, "rdPasse", "recul et montée (R8)", CAM1C, ({t}) => {
	const cz = vueDe2(CAM1C, t, 5.36, [0, 0, 0]).de.z;
	return <>
		<RoiDemonGeant pos={[0, 0, -115]} lacet={0} taille={8} t={t} k={lis(k01(t, 5.5, 6.2))} />
		{VILL.map((v, i) => {
			const t0 = 5.5 + 0.22 * i, u = (t - t0) / 0.9, dir = i % 2 ? -1 : 1;
			if (u < 0 || u > 1) return null;
			const x = dir * (-4.8 + 9.6 * u), z = cz - 6.0 - 1.1 * i;
			return <Pj key={i} nom={"Vil" + i} tn={v} t={t} p={[x, 0.25 * Math.abs(Math.sin((t + i * 0.3) * 9)), z]} lacet={dir * 90} expr={ex("peur")} a={poser({...pose("courir", t - t0 + i * 0.13, {sol: false}), cou: [-3, 0, 0]})} humeur="nerveux" vif={1.6} parties={VIF.tete} />;
		})}
	</>;
}, {flou: 0, sujet: () => [0, 14, -70], rayon: 18, lp: () => ({k: 1}), flash: "#d8140c"});

// 1D 8,10 → 9,21 : avancée express dans le visage du géant jusqu'à ses deux yeux rouges qui remplissent l'écran, raccord d'objet vers les yeux de Haru.
export const GEANT_VUE_FIN = {de: [0, 38.4, -91] as V3, vers: [0, 38, -118] as V3, fov: 30};
add2(L, "1D", 8.10, "rdPasse", "avancée express (R7 inverse)", {
	de: [0, 40, -60], vers: [0, 38, -115], fov: 42,
	cles: [{t: 8.1, de: [0, 40.5, -52], vers: [0, 38, -115], fov: 44}, {t: 8.35, de: [0, 39.5, -66], vers: [0, 38, -116], fov: 40}, {t: 9.0, ...GEANT_VUE_FIN}],
}, ({t}) => <RoiDemonGeant pos={[0, 0, -115]} lacet={0} taille={8} t={t} k={lis(k01(t, 8.2, 8.5)) * 1.4} />,
{flou: 0, sujet: () => [0, 38, -115], rayon: 6, lp: () => ({k: 1}), trans: true, images: [8.6]});

// ================================================================ S2 — Haru se présente (9,21 → 13,57) : un seul plan, recul continu à travers la classe
/** R3 : les deux yeux du géant (mesurés sur la planche : milieu à ndc [−0,03 ; +0,2], écart ≈ 1,12) retombent sur les deux yeux de Haru (milieu [7,8 ; 2,62 ; 8,55], écart ≈ 0,8 mesuré sur la planche : profondeur 3,9 à fov 30, visée plongeante de 19° : le panneau du pupitre de Haru monte à y ≈ 2,95 et cacherait ses yeux à hauteur d'yeux). */
const T_SIXIEME = M(4, "sixième", 0.3);
const GV = -0.5; // décalage du voisin (pupitre et élève) vers la gauche, à l'écart de Haru
const GRIFFE = mat("#0a0608", 1);
/** Ombre de la main de Haru sur le pupitre : paume et 4 griffes qui s'allongent (de t0 à t1, puis disparaît). */
const OmbreGriffes: React.FC<{p: V3; k: number}> = ({p, k}) => (k > 0.01 ? <group position={p} rotation={[0, 0.3, 0]}>
	<mesh geometry={GB} material={GRIFFE} position={[0, 0, 0]} scale={[0.9, 0.02, 0.8]} />
	{[-0.36, -0.12, 0.12, 0.36].map((x, i) => <mesh key={i} geometry={GB} material={GRIFFE} position={[x, 0, -0.4 - 0.5 * k]} rotation={[0, (i - 1.5) * 0.12, 0]} scale={[0.11, 0.02, 0.2 + 1.0 * k]} />)}
</group> : null);
const JEU_S2: Parameters<typeof add2>[6] = ({t}) => {
	const lev = lis(k01(t, T_SIXIEME - 0.1, T_SIXIEME + 0.35)) * (1 - lis(k01(t, 13.35, 13.55)));
	const sourcil = t > 10.55 && t < 11.3 ? "surpris" : "neutre";
	const gri = lis(k01(t, 10.35, 10.55)) * (1 - lis(k01(t, 11.1, 11.35)));
	return <>
		<Classe t={t} humeur="attentif" vers={lis(k01(t, 11.0, 11.5))} garde={(c, r) => !(c === 3 && r === 2) && !(c === 2 && r === 3)} />
		<Voisin t={t} gx={GV} />
		<Pj nom="Prof" tn={PROF} t={t} p={[3.9, 0.4, -7.6]} lacet={0} expr={ex("neutre")} a={REP(t, {brasD: [60 + 6 * Math.sin(t * 3), 10, 40, 0, 0], cou: [-3, 0, 0]})} humeur="attentif" />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} qui="narr" bouchePlate bk={1.5} expr={ex(sourcil)} a={HARU_ASSIS(t, {brasD: [48 + 108 * lev, 6, 18 + 30 * lev, 12, 14 + 40 * lev], taille: [-3 + 2 * Math.sin(t * 5), 0, 0], cou: [-4, 6 * Math.sin(t * 2.2), 4 * Math.sin(t * 3)]})} humeur="attentif" />
		<OmbreGriffes p={[8.5, 1.78, 7.85]} k={gri} />
	</>;
};
add2(L, "2", 9.21, "rdClasse", "recul continu (R8)", {
	de: [7.8, 3.3, 7.4], vers: [7.8, 3.2, 9.4], fov: 30, lisse: true,
	cles: [{t: 9.21, ...camRaccord([7.8, 2.81, 8.55], [0.04, -0.49], [0, -0.34, 1], 2.0, 30)},
		{t: 10.2, de: [7.4, 3.9, 5.4], vers: [7.9, 3.0, 9.45], fov: 32},
		{t: 10.75, de: [8.7, 5.0, 5.4], vers: [8.2, 2.5, 8.4], fov: 36},
		{t: 11.3, de: [7.4, 4.0, 4.3], vers: [7.8, 3.2, 9.45], fov: 34},
		{t: 12.45, de: [7.1, 4.2, 2.9], vers: [7.75, 3.2, 9.45], fov: 36},
		{t: 13.05, de: [6.2, 5.6, -4.6], vers: [7.6, 2.8, 9.4], fov: 46},
		{t: 13.52, de: [5.6, 6.6, -9.2], vers: [7.6, 2.4, 9.4], fov: 58}],
}, JEU_S2, {flou: 0, sujet: () => HHA, rayon: 6, images: [10.2, 10.75, 12.3], trans: false});

// ================================================================ S3 — les paladins
const PAL3 = [PALADIN_A, PALADIN_B, PALADIN_A, PALADIN_B, PALADIN_A, PALADIN_B];
// 3A 13,57 → 14,97 : caméra basse qui recule devant le rang de paladins qui marche vers elle ; étal en amorce.
add2(L, "3A", 13.57, "rdRue", "recul devant la marche", {
	de: [0.4, 1.5, 9.0], vers: [0.2, 3.6, -4.0], fov: 46, lisse: true,
	cles: [{t: 13.57, de: [0.5, 1.5, 9.0], vers: [0.2, 3.6, -4.0], fov: 46}, {t: 14.97, de: [0.4, 1.9, 13.4], vers: [0.2, 3.6, -1.0], fov: 46}],
}, ({t}) => <>
	<Etal p={[-1.6, 0, 6.4]} ry={0.25} />
	{PAL3.map((tn, i) => {
		const x = [-4.0, -1.4, 1.4, 4.0, -2.7, 2.7][i], z0 = [-2, -2, -2, -2, -7.5, -7.5][i], z = z0 + 3.6 * (t - 13.57);
		return <Pj key={i} nom={"Pal" + i} tn={tn} t={t} p={[x, 0, z]} lacet={0} expr={ex("determine")} a={{...marcheSaute(t - 13.57 + i * 0.17), brasD: [6, 14, 16, 0, 0], brasG: [6, -14, 16, 0, 0]}} humeur="fier" vif={1.6} parties={VIF.tete} />;
	})}
</>, {flou: 3, sujet: () => [0, 3.4, 0], rayon: 6});

// 3B 14,97 → 16,51 : contrechamp ; Haru entier sur le tiers gauche (3/4, il déglutit et se tasse), les paladins à ~8 unités derrière lui qui se retournent d'un coup. Orbite de 24°.
const H3: V3 = [1.5, 0, 1.4];
add2(L, "3B", 14.97, "rdRue", "deux profondeurs + orbite", {
	de: [0, 2.4, -4.5], vers: H3, fov: 42, lisse: true,
	cles: clesOrbite([1.7, 2.7, 5.0], 13, 190, 214, -0.2, 14.97, 16.4, 42, {n: 3}),
}, ({t}) => {
	const tt = 15.2, k = rep(t - tt, 4.5, 0.4), tasse = lis(k01(t, 15.25, 15.7));
	return <>
		<Etal p={[1.4, 0, -1.2]} ry={0.1} />
		<Pj nom="Haru" tn={HARU} t={t} p={H3} lacet={205} expr={ex(t < 15.3 ? "neutre" : "peur")} a={REP(t, {taille: [10 * tasse, 0, 0], cou: [-4 + 10 * tasse - 6 * Math.sin((t - 15.5) * 14) * (t > 15.5 && t < 15.8 ? 1 : 0), 0, 0], brasD: [10, 14, 22, 0, 0], brasG: [10, -14, 22, 0, 0], racine: [-0.15 * tasse, 0, 0]})} humeur="nerveux" vif={1.6} />
		{PAL3.map((tn, i) => <Pj key={i} nom={"Pal" + i} tn={tn} t={t} p={[[-2.6, -1.0, 0.6, 2.2, -1.8, 1.4][i], 0, [9.0, 9.7, 9.2, 9.9, 11.4, 11.8][i]]} lacet={170 * k + 0} expr={ex(k > 0.5 ? "determine" : "neutre")} a={REP(t, {cou: [-3, 0, 0], taille: [-6 * k * Math.exp(-(t - tt) * 3), 0, 0]})} humeur="fier" vif={1.6} />)}
	</>;
}, {flou: 5, sujet: () => [H3[0], 3.3, H3[2]], rayon: 4, images: [15.2]});

// ================================================================ S4 — un pour cent
const MAIN_HARU = (t: number): Ang => HARU_ASSIS(t, {brasD: [58, 14, 84 - 14 * lis(k01(t, 17.0, 17.6)), 20, 0]});
const MAIN_P: V3 = [8.3, 2.55, 8.5];
// 4A 16,51 → 18,42 : insert main de trois quarts sur le pupitre, étincelle rouge vive ; poing serré, fumée opaque ; la caméra suit la fumée jusqu'au visage de Haru de 3/4, voisin à lunettes flou en amorce au bord du cadre.
add2(L, "4A", 16.51, "rdClasse", "suit la fumée (R2)", {
	de: [9.2, 3.5, 7.4], vers: MAIN_P, fov: 34, lisse: true,
	cles: [{t: 16.51, de: [5.6, 3.8, 6.0], vers: [8.4, 2.3, 8.4], fov: 30}, {t: 17.45, de: [5.6, 4.7, 5.8], vers: [8.1, 4.0, 8.8], fov: 34}, {t: 18.35, de: [1.0, 4.0, 8.2], vers: [7.7, 3.4, 9.45], fov: 34}],
}, ({t}) => {
	const sp = lis(k01(t, 16.7, 17.1)), h = mainDe(HARU, HS, 180, MAIN_HARU(t)), q: V3 = [h[0], h[1] + 0.55, h[2]];
	return <>
		<Classe t={t} humeur="attentif" garde={(c, r) => !(c === 2 && r === 3)} />
		<Voisin t={t} gx={GV} />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={ex(t < 17.8 ? "neutre" : "determine")} a={HARU_ASSIS(t, {brasD: [58 + 10 * sp, 14, 84 - 24 * lis(k01(t, 17.0, 17.6)), 20, 0], cou: [-4 - 6 * (1 - lis(k01(t, 17.6, 18.3))), 30 * lis(k01(t, 17.7, 18.3)), 0]})} humeur="attentif" />
		<Etincelles5 p={q} age={(t - 16.7) % 1.0} n={12} vitesse={1.3} dur={0.9} c="#ff1e10" seed={5} haut={0.7} />
		<HaloFX p={q} c="#ff2010" s={1.3} o={0.95 * lis(k01(t, 16.65, 16.85)) * (1 - k01(t, 17.5, 18.0))} />
		<Fumee p={q} t={t} t0={17.0} haut={3.0} />
	</>;
}, {flou: 3, sujet: (t) => (t < 17.7 ? [8.2, 3.0, 8.6] : [7.6, 3.4, 9.45]), rayon: 3});

// 4B 18,42 → 19,10 : plan taille à deux (Haru, le voisin), orbite de 26° qui continue pendant tout le plan.
const ORB4B = clesOrbite([6.3, 3.1, 9.3], 12.5, 166, 192, 1.0, 18.42, 20.6, 40, {n: 4});
const T_CRAY = 19.12, T_SURS = 19.42;
const Jeu4B: Parameters<typeof add2>[6] = ({t}) => {
	const u = t - T_SURS, s = rep(u, 6, 0.38), v = Math.exp(-Math.max(0, u) * 1.5), cass = t > T_CRAY;
	const hop = u > 0 ? Math.max(0, 0.9 * Math.sin(u * 11) * Math.exp(-u * 3.2)) : 0, ca = lis(k01(t, T_CRAY, T_CRAY + 0.5));
	return <>
		<Classe t={t} humeur="attentif" garde={(c, r) => (r === 3 || c < 2) && !(c === 2 && r === 3)} />
		<Voisin t={t} gx={GV} dx={-1.2 * s} dz={0.6 * s} dy={hop} lacet={180 + 14 * s} expr={u > 0 ? "peur" : "neutre"} a={AS(t, {brasD: [48 + 30 * s, 6, 18, 12, 14], brasG: [48 + 30 * s, -6, 18, 12, 14], taille: [-14 * s, 0, 6 * s * v], cou: [-3 + 6 * s, 0, 0], racine: [0.12 * Math.abs(Math.sin(t * 20)) * v, 0, 4 * s]})} humeur="nerveux" />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={ex("neutre")} a={HARU_ASSIS(t, {brasD: [48, 6, 18, 12, 14], taille: [-2, 0, 0], cou: [-3, 4 * Math.sin(t * 2), 0], racine: [0, 0, 1.2 * Math.sin(t * 40) * (t > T_CRAY && t < T_CRAY + 0.3 ? 1 : 0)]})} humeur="attentif" />
		{!cass && <mesh geometry={GB} material={MCRAY} position={[8.4, 1.84, 7.95]} rotation={[0, 0.5, 0]} scale={[1.5, 0.1, 0.1]} />}
		{cass && <>
			<mesh geometry={GB} material={MCRAY} position={[8.0 - 0.5 * ca, 1.84 + 0.5 * Math.sin(Math.PI * ca), 7.8 - 0.3 * ca]} rotation={[0, 0.5 + 1.2 * ca, 0.9 * ca]} scale={[0.75, 0.1, 0.1]} />
			<mesh geometry={GB} material={MBOUT} position={[8.8 + 0.5 * ca, 1.84 + 0.7 * Math.sin(Math.PI * ca), 8.1 + 0.3 * ca]} rotation={[0, 0.5 - 1.0 * ca, -1.1 * ca]} scale={[0.7, 0.1, 0.1]} />
		</>}
	</>;
};
add2(L, "4B", 18.42, "rdClasse", "plan à deux + orbite (R5)", {de: [6.5, 4.8, -3.6], vers: [6.5, 3.3, 9.4], fov: 40, lisse: true, cles: ORB4B}, Jeu4B, {flou: 0, sujet: () => [6.5, 3.2, 9.4], rayon: 5, fin: T_CRAY - 0.02});
// 4B' 19,10 → 19,42 : insert 0,3 s sur le crayon qui casse, sur le pupitre de Haru.
add2(L, "4B'", T_CRAY - 0.02, "rdClasse", "insert crayon", {
	de: [9.0, 3.5, 7.2], vers: [8.4, 1.9, 8.0], fov: 30, lisse: true,
	cles: [{t: T_CRAY - 0.02, de: [10.6, 4.0, 5.2], vers: [8.3, 1.9, 8.0], fov: 34}, {t: T_SURS, de: [10.2, 3.7, 5.6], vers: [8.3, 1.9, 8.0], fov: 31}],
}, Jeu4B, {flou: 0, sujet: () => [8.3, 2.0, 8.0], rayon: 3, fin: T_SURS});
// 4B'' 19,42 → 20,74 : retour au plan taille, le voisin bondit de côté avec sa chaise (ressort), l'orbite continue.
add2(L, "4B''", T_SURS, "rdClasse", "plan à deux + orbite (suite)", {de: [6.5, 4.8, -3.6], vers: [6.5, 3.3, 9.4], fov: 40, lisse: true, cles: ORB4B}, Jeu4B, {flou: 0, sujet: () => [6.5, 3.2, 9.4], rayon: 5});

// 4C 20,74 → 22,93 : plan moyen en diagonale ; anticipation, éternuement : la caméra est soufflée avec l'onde, vers et à travers la fenêtre ; feuilles lancées APRÈS l'éternuement ; la vitre éclate ; la visée pivote vers la montagne (raccord exact avec 5A).
const T13 = 21.82;
add2(L, "4C", 20.74, "rdClasse", "soufflée par l'onde", {
	de: [3.0, 4.2, 4.2], vers: [7.2, 3.3, 9.4], fov: 44, lisse: true,
	cles: [{t: 20.74, de: [11.4, 5.0, 2.4], vers: [7.5, 3.4, 9.2], fov: 46}, {t: T13, de: [11.3, 5.0, 2.5], vers: [7.5, 3.4, 9.2], fov: 46}, {t: 22.2, de: [10.9, 5.3, 3.4], vers: [8.2, 3.6, 8.8], fov: 48},
		{t: 22.55, de: [10.7, 5.2, 7.0], vers: [11.8, 4.9, 10.6], fov: 48}, {t: 22.93, de: [9.6, 4.8, 9.6], vers: MONT_VERS, fov: 42}],
	secousses: [{t: T13 + 0.1, amp: 0.35, dur: 0.6}],
}, ({t}) => {
	const u = t - T13, s = rep(u - 0.12, 6, 0.4), ant = lis(k01(t, 21.0, T13)) * (1 - lis(k01(t, T13, T13 + 0.1)));
	const bl = lis(k01(u, 0.12, 0.55));
	return <>
		<Classe t={t} humeur="nerveux" garde={(c, r) => (c >= 2 || r >= 2) && !(c === 2 && r === 3)} />
		<Voisin t={t} gx={GV} dx={-2.2 * bl} dz={1.4 * bl} lacet={180 + 30 * bl} expr="peur" a={AS(t, {brasD: [48 + 10 * bl, 6, 18, 12, 14], brasG: [48 + 10 * bl, -6, 18, 12, 14], taille: [-18 * bl, 0, 8 * bl], cou: [-3 - 10 * bl, 0, 0]})} humeur="nerveux" />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={ex(t < T13 + 0.15 ? "douleur" : "surpris")} a={HARU_ASSIS(t, {taille: [20 * s - 5 - 8 * ant, 0, 0], cou: [-8 - 16 * s - 14 * ant, 0, 0], epaules: [0, 0.08 * s + 0.16 * ant]})} humeur="attentif" />
		<OndeBouche p={[7.4, 2.5, 8.3]} vers={[3.4, 3.4, 4.6]} age={u - 0.16} />
		<Feuilles p={[7.5, 2.1, 8.4]} vers={[3.0, 5.4, 4.8]} age={u - 0.35} />
		{u > 0.15 && <Eclats5 p={[11.6, 4.9, 10.6]} age={u - 0.15} n={34} vitesse={9} dur={1.0} taille={0.22} seed={11} />}
	</>;
}, {flou: 0, sujet: () => HHA, rayon: 4, lp: (t) => ({sommet: 0.04, dehors: true, brise: t > T13 + 0.15}), trans: true});

// ================================================================ S5 — la montagne
const T5A = 22.93;
/** Le sommet commence à glisser dès 23,3 s (« montagne » dit à 23,0). */
const somm = (t: number) => (t < 24.45 ? 0.04 + 0.5 * lis(k01(t, 23.3, 24.0)) + 0.06 * lis(k01(t, 24.0, 24.45)) : 0.6 + 0.4 * lis(k01(t, 24.45, 25.0)));
// 5A 22,93 → 24,45 : la montagne par la fenêtre brisée (même pose que la fin de 4C, sans coupe), le sommet tranché glisse dès 23,3 s.
add2(L, "5A", T5A, "rdClasse", "fenêtre brisée", {
	de: [9.6, 4.8, 9.6], vers: MONT_VERS, fov: 42,
	cles: [{t: T5A, de: [9.6, 4.8, 9.6], vers: MONT_VERS, fov: 42}, {t: 24.4, de: [10.9, 4.95, 10.2], vers: MONT_VERS, fov: 35}],
}, () => null, {flou: 0, sujet: () => [12.9, 5.2, 10.6], rayon: 1, lp: (t) => ({sommet: somm(t), dehors: true, brise: true})});
// 5B 24,45 → 25,03 : le sommet tombe (coup de zoom sur « sommet »), poussière.
add2(L, "5B", 24.45, "rdClasse", "sommet qui tombe", {
	de: [10.6, 4.9, 10.1], vers: [MONT_VERS[0], 130, MONT_VERS[2]], fov: 62,
	zooms: [M(9, "sommet")],
}, () => null, {flou: 0, sujet: () => [12.9, 5.2, 10.6], rayon: 1, lp: (t) => ({sommet: somm(t), dehors: true, brise: true})});
// 5C 25,03 → 25,53 : vu de l'intérieur, les élèves se précipitent à la fenêtre (de dos, espacés), Haru assis net au premier plan regarde le plafond en sifflotant.
const RUN5: {z: number; x0: number; x1: number; d: number; k: number}[] = [{z: 10.7, x0: 5.0, x1: 10.8, d: 0, k: 2}, {z: 11.9, x0: 3.2, x1: 10.3, d: 0.05, k: 5}, {z: 12.9, x0: 5.8, x1: 10.9, d: 0.1, k: 8}, {z: 11.3, x0: 1.4, x1: 8.9, d: 0.08, k: 11}];
add2(L, "5C", 25.03, "rdClasse", "élèves à la fenêtre, Haru au plafond", {
	de: [4.2, 4.5, 5.3], vers: [9.4, 3.6, 10.2], fov: 58,
	cles: [{t: 25.03, de: [4.2, 4.5, 5.3], vers: [9.4, 3.6, 10.2], fov: 58}, {t: 25.53, de: [4.9, 4.4, 5.6], vers: [9.8, 3.7, 10.3], fov: 54}],
}, ({t}) => <>
	<Classe t={t} humeur="nerveux" garde={(c, r) => !(c === 3 && r === 2) && !(c === 2 && r === 3)} />
	{RUN5.map((q, i) => {
		const u = lis(k01(t, 25.03 + q.d, 25.45 + q.d)), x = q.x0 + (q.x1 - q.x0) * u;
		return <Pj key={i} nom={"Fen" + i} tn={ELV(q.k)} t={t} p={[x, 0.22 * Math.abs(Math.sin(t * 13 + i)) * (u < 1 ? 1 : 0.3), q.z]} lacet={90} ouverts ouvre={0.6 + 0.3 * Math.abs(Math.sin(t * 8 + i))} expr={ex(i % 2 ? "choque" : "surpris")} a={poser({...pose("courir", t - 25.03 + i * 0.11, {sol: false}), cou: [-4, 0, 0]})} humeur="nerveux" vif={1.6} parties={VIF.tete} />;
	})}
	<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} ouvre={0.3 * Math.abs(Math.sin(t * 9))} expr={ex("neutre")} a={HARU_ASSIS(t, {cou: [-34 + 3 * Math.sin(t * 6), 0, 0], taille: [-4, 0, 0], brasD: [30, 6, 20, 12, 14], brasG: [30, -10, 20, 12, 14]})} humeur="attentif" />
</>, {flou: 0, sujet: () => [8.4, 3.6, 9.8], rayon: 5, lp: () => ({sommet: 1, dehors: true, brise: true, sansMeneaux: true})});

// ================================================================ S6 — les chiens (25,53 → 28,05) : un seul plan, travelling latéral bas qui suit Haru
const CH6: [number, "roux" | "noir" | "blanc"][] = [[0.5, "roux"], [2.4, "noir"], [4.2, "blanc"], [6.1, "roux"], [7.9, "noir"]];
add2(L, "6A", 25.53, "rdRue", "travelling latéral bas", {
	de: [-9.2, 3.3, -2.8], vers: [0.2, 2.0, -0.8], fov: 48, av: 0, derive: [0, 0, 4.6],
}, ({t}) => {
	const z = zHaru(t), pas = (t - T16);
	return <>
		<Pj nom="Haru" tn={HARU_C} t={t} p={[0.4 + 0.1 * Math.sin(pas * 3), 0, z]} lacet={-35 + 4 * Math.sin(pas * 2.6)} expr={ex("neutre")} a={{...marcheSaute(t - T16), brasD: [6, 14, 38, 0, 0], brasG: [6, -14, 38, 0, 0]}} humeur="attentif" vif={1.6} parties={VIF.tete} />
		{CH6.map(([dz, robe], i) => {
			const zc = z0chien(dz), tb = T16 + (zc - 1.6 + 1.5) / 4.6, e = lis(k01(t, tb - 0.2, tb + 0.2)) * (1 - lis(k01(t, tb + 1.0, tb + 1.5))), inc = cl(e * (1 + 0.15 * Math.sin((t - tb) * 14) * (t > tb + 0.2 ? Math.exp(-(t - tb - 0.2) * 3) : 0)), 0, 1);
			return <Chien key={i} p={[-5.0, 0, zc]} ry={rad(90)} robe={robe} incline={inc} t={t} graine={i} s={1.0} />;
		})}
		{[[10.0, 4.0], [10.4, 8.5], [10.0, 12.5]].map(([x, zz], i) => {
			const tu = lis(k01(t, 26.1 + i * 0.2, 26.4 + i * 0.2)), st = lis(k01(t, 26.0 + i * 0.2, 26.3 + i * 0.2));
			return <Pj key={i} nom={"Pas" + i} tn={villageoisRD(i * 2 + 3)} t={t} p={[x, 0, zz + 2.5 * i - 1.5 * (1 - st)]} lacet={-90 + 25 * tu} expr={ex("choque")} a={REP(t, {brasD: [10 + 40 * lis(k01(t, 26.4 + i * 0.2, 26.8)), 6, 20, 0, 0], cou: [-4, 40 * tu, 0]})} humeur="nerveux" vif={1.6} />;
		})}
	</>;
}, {flou: 3, sujet: (t) => [0.2, 2.8, zHaru(t) + 0.8], rayon: 4, lp: () => ({chiens: false}), images: [26.3, 26.9, 27.5]});
function z0chien(dz: number) {return dz + 1.2;}

// ================================================================ S7 — l'escrime
const T18 = 28.05, T19 = 29.28;
const EPEE_VOL = (t: number): {p: V3; r: V3} => {
	const k = k01(t, 29.34, 30.1), h = 2.4 + 6.6 * Math.sin(Math.PI * Math.min(1, k * 1.25)) ** 0.8 * (k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2 * 0.25);
	return {p: [-3.4 - 0.4 * lis(k), k >= 1 ? 0.35 : Math.max(0.35, h * (1 - 0.8 * lis(k01(k, 0.62, 1)))), 1.4 + 2.7 * lis(k)], r: [k * 17, k * 5, k * 9]};
};
// 7A 28,05 → 30,12 : plan large à deux, corps entiers ; le moqueur attaque, Haru en garde molle se laisse tomber ; la caméra suit l'épée de bois qui tourne en l'air puis redescend vers Haru au sol.
add2(L, "7A", T18, "rdEscrime", "plan large + suit l'épée (R2)", {
	de: [6.0, 3.8, 11.0], vers: [0, 3.0, 1.2], fov: 52, lisse: true,
	cles: [{t: T18, de: [6.4, 3.8, 11.4], vers: [0, 3.0, 1.2], fov: 52}, {t: 29.25, de: [5.4, 3.6, 10.6], vers: [-0.8, 2.8, 1.2], fov: 50},
		...clesSuivi((t) => EPEE_VOL(t).p, 29.5, 30.1, [4.6, 1.2, 7.6], 44, {pas: 0.2, retard: 0.06})],
}, ({t}) => {
	const u = t - T19, ev = EPEE_VOL(t), choc = t > T18 + 0.5 && t < T18 + 1.0;
	const hAng0 = t < T19 ? duel18("h", t) : null, mAng0 = duel18("m", t);
	const rc = lis(k01(t, 28.4, 28.95)), basse = (q: Ang, d: number): Ang => ({...q, brasD: [(q.brasD?.[0] ?? 0) + d, ...(q.brasD ?? [0, 0, 0, 0, 0]).slice(1)] as unknown as Ang["brasD"]});
	const hAng: [Ang, number] | null = hAng0 ? [{...basse(hAng0[0], -50), taille: [-16 * rc, 0, 0], cou: [-4 - 8 * rc, 0, 0]}, hAng0[1] - 60] : null;
	const mAng: [Ang, number] = [basse(mAng0[0], -16), mAng0[1] - 22];
	const xH = P18_H[0] - 0.8 * rc;
	const chute = pose("chuteArriere", t - T19 - 0.12, {sol: true});
	return <>
		<Pj nom="Moqueur" tn={MOQUEUR} t={t} p={P18_M} lacet={LAC18_M} expr={ex("moqueur")} a={t < T19 ? mAng[0] : REP(t, {brasD: [100, 6, 10, 0, 0]})} objetD={<EpeeBois angle={t < T19 ? mAng[1] : 20} s={S18} />} humeur="attentif" vif={1.6} />
		<Pj nom="Haru" tn={HARU} t={t} p={t < T19 ? [xH, 0, P18_H[2]] : [P18_H[0] - 0.8 - 0.9 * lis(k01(u, 0.1, 0.6)), 0, P18_H[2]]} lacet={t < T19 ? LAC18_H : 90} expr={ex(t < T19 + 0.2 ? "neutre" : "surpris")} a={hAng ? hAng[0] : u < 0.12 ? REP(t, {brasD: [50, 10, 60, 0, 0]}) : {...chute, brasD: [-50, 50, 30, 0, -10], brasG: [-50, 50, 30, 0, -10]}} objetD={t < T19 ? <EpeeBois angle={hAng ? hAng[1] : 80} s={S18} /> : undefined} ampl={t < T19 ? 0.35 : 0.1} humeur="las" vif={1.6} />
		{t > T19 && <EpeeVole p={ev.p} r={ev.r} />}
		{choc && <><Etincelles5 p={[0, 2.4, 1.25]} age={t - T18 - 0.5} n={16} vitesse={5} dur={0.5} c="#ffe49a" seed={4} /><Anneau5 p={[0, 2.4, 1.25]} age={t - T18 - 0.5} rayon={2.2} dur={0.3} c="#fff3d0" /></>}
	</>;
}, {flou: 3, sujet: (t) => (t < T19 + 0.2 ? [0, 3.0, 1.2] : [-3.0, 2.6, 1.3]), rayon: 5, images: [29.7]});
// 7B 30,12 → 30,60 « Tous » : plongée totale, Haru couché (pion).
add2(L, "7B", 30.12, "rdEscrime", "plongée totale", {
	de: [0.3, 22, 3.8], vers: [-3.0, 0, 1.0], fov: 38, av: 0.02,
}, () => <Pj nom="Haru" tn={HARU} t={30.2} p={[-3.0, 0, 1.0]} lacet={40} expr={ex("surpris")} a={pose("chuteArriere", 1.0, {sol: true})} ampl={0.1} humeur="attentif" vif={1.6} />, {flou: 3, sujet: () => [-3.0, 0.6, 1.0], rayon: 5});
// 7C 30,60 → 31,00 « les » : Haru assis, l'épée de bois lui retombe sur la tête.
add2(L, "7C", 30.60, "rdEscrime", "l'épée retombe", {
	de: [5.2, 2.6, 8.6], vers: [-2.0, 2.6, 1.0], fov: 46, av: 0.03,
}, ({t}) => {
	const u = k01(t, 30.62, 30.86), y = 9.0 - (9.0 - 4.9) * u * u, hit = t > 30.86;
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[-2.0, 0, 1.0]} lacet={50} expr={ex(hit ? "douleur" : "surpris")} a={{...pose("assis", t, {sol: true}), jambeD: [-84, 10, 0, 4], jambeG: [-84, 10, 0, 4], taille: [-6 + 26 * rep(t - 30.86, 6, 0.4), 0, 0], racine: [0.12 * rep(t - 30.86, 6, 0.4), 0, 0], cou: [(hit ? 14 : -6) + 20 * rep(t - 30.86, 7, 0.35), 0, 0], brasD: [-15, 14, 30, 0, 0], brasG: [-15, -14, 30, 0, 0]}} ampl={0.1} humeur="attentif" vif={1.6} />
		<EpeeVole p={[-2.0, y, 1.0]} r={[0.4, 0.2, 0.3 + 6 * u]} />
		{hit && <Etincelles5 p={[-2.0, 4.6, 1.0]} age={t - 30.86} n={9} vitesse={3} dur={0.35} c="#fff0a0" seed={2} />}
	</>;
}, {flou: 3, sujet: () => [-2.0, 3.0, 1.0], rayon: 4});
// 7D 31,00 → 31,42 « matchs. » : Haru pendu par les deux mains à une barre haute, corps droit, pieds qui pendent et se balancent.
const MBARRE = mat("#8a5a2c", 0.8);
add2(L, "7D", 31.00, "rdEscrime", "pendu à la barre", {
	de: [-8.2, 3.6, -4.8], vers: [-12, 3.9, -13.8], fov: 50, av: 0.03,
}, ({t}) => <>
	{[-2.3, 2.3].map((dx) => <mesh key={dx} geometry={GC} material={MBARRE} position={[-12 + dx, 3.7, -13.9]} scale={[0.16, 7.4, 0.16]} castShadow />)}
	<mesh geometry={GC} material={MBARRE} position={[-12, 7.3, -13.9]} rotation={[0, 0, Math.PI / 2]} scale={[0.14, 4.8, 0.14]} castShadow />
	<Pj nom="Haru" tn={HARU} t={t} p={[-12.0, 2.0, -13.4]} lacet={0} expr={ex("peur")} a={{brasD: [172, 4, 0, 0, 0], brasG: [172, -4, 0, 0, 0], jambeD: [4 + 6 * S(t * 9), 4, 0, 0], jambeG: [4 - 6 * S(t * 9), -4, 0, 0], cou: [6, 0, 0], racine: [0, 0, 2.5 * S(t * 11)]}} ampl={0.1} humeur="attentif" vif={1.6} />
</>, {flou: 3, sujet: () => [-12, 3.5, -13.6], rayon: 4});
// 7E 31,42 → 32,98 : trois couches ; le moqueur en plan poitrine, net, qui parle (grande bouche) et pointe Haru ; Haru de dos sur le bord gauche (≤ 30 % du cadre, flou) ; deux copains derrière qui se plient en deux de rire, en décalé ; avancée de caméra.
add2(L, "7E", 31.42, "rdEscrime", "trois couches", {
	de: [1.0, 4.0, 10.2], vers: [0.7, 3.5, 1.4], fov: 40, lisse: true,
	cles: [{t: 31.42, de: [1.0, 4.0, 10.6], vers: [0.7, 3.5, 1.4], fov: 40}, {t: 32.98, de: [1.0, 3.95, 9.0], vers: [0.7, 3.5, 1.4], fov: 40}],
}, ({t}) => {
	const r = rep(t - 31.6, 5, 0.4), tr = Math.sin((t - 31.42) * 17);
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[2.2, 0, 5.4]} lacet={180} expr={ex("neutre")} a={{...pose("assis", t, {sol: true}), jambeD: [-84, 10, 0, 4], jambeG: [-84, 10, 0, 4], cou: [-8, 6 * Math.sin(t * 2), 0], brasD: [10, 10, 20, 0, 0], brasG: [10, -10, 20, 0, 0], taille: [-4 + 1.5 * Math.sin(t * 3), 0, 0]}} ampl={0.1} humeur="las" vif={1.6} />
		<Pj nom="Moqueur" tn={MOQUEUR} t={t} p={[0.7, 0, 1.4]} lacet={4} qui="come" bouchePlate bk={2.2} expr={ex(t < 32.36 ? "rire" : "moqueur")} a={REP(t, {brasD: [88, 70 + 5 * Math.sin(t * 5), 6, 0, 0], cou: [-4 - 14 * r, 6 * Math.sin(t * 3.1), 3 * tr], taille: [-6 * r + 2.6 * Math.sin(t * 22), 0, 2 * Math.sin(t * 22 + 1)], racine: [0.07 * Math.abs(Math.sin(t * 22)), 0, 0]})} humeur="joyeux" vif={1.6} ampl={0.45} />
		{[[-1.8, -3.6, 3], [2.6, -3.2, 7]].map(([x, z, k], i) => {
			const pl = lis(k01(t, 31.75 + 0.3 * i, 32.15 + 0.3 * i));
			return <Pj key={i} nom={"Cop" + i} tn={ELV(k)} t={t} p={[x, 0, z]} lacet={20 - 40 * i} expr={ex("rire")} a={REP(t, {taille: [8 + 55 * pl + 6 * Math.sin(t * 15 + i * 2), 0, 0], cou: [-4 + 24 * pl + 4 * Math.sin(t * 15 + i), 0, 0], brasD: [40 + 30 * pl, 6, 60, 0, 0], brasG: [40 + 30 * pl, -6, 60, 0, 0], racine: [0.14 * Math.abs(Math.sin(t * 15 + i * 2)), 0, 0]})} humeur="joyeux" vif={1.5} />;
		})}
	</>;
}, {flou: 5, sujet: () => [0.7, 3.6, 1.4], rayon: 3.4});

// ================================================================ S8 — le bulletin (32,98 → 37,32)
const BS = 1.5, P0: V3 = [-3.2, 3.1, -8.6], BUL_B: V3 = [7.85, 2.2, 8.15];
const TIGE = (a: V3, b: V3, r: number, m: THREE.Material) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return <mesh geometry={GC} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, d.length(), r]} />;
};
/** Bord du dévoilement (x local du bulletin) pour la ligne 1 (« Aucun pouvoir ») et la ligne 2 (« Aucun avenir ») : suit la voix. */
const bord1 = (t: number) => -0.28 + 0.44 * lis(k01(t, 34.85, 35.5)), bord2 = (t: number) => -0.2285 + 0.47 * lis(k01(t, 35.76, 36.1));
const MPAPIER = mat("#f6efdc", 0.95), MTABLE = mat("#6a4526", 0.85), MPLUME = mat("#f4efe4", 0.6), MPOINTE = mat("#2a1418", 0.5);
/** Pointe de la plume (x, y locaux du bulletin, hauteur au-dessus du papier) : au bord de la ligne qui s'écrit, en l'air avant et entre les deux lignes. */
const pointe = (t: number): [number, number, number] => {
	if (t < 34.82) {const k = lis(k01(t, 33.4, 34.8)); return [-0.34 + 0.06 * k + 0.02 * Math.sin(t * 7), -0.2 - 0.08 * k, 0.45 - 0.4 * k];}
	if (t < 35.5) return [bord1(t), -0.315 + 0.014 * Math.sin(t * 38), 0.02];
	if (t < 35.76) {const k = lis(k01(t, 35.5, 35.76)); return [0.16 - 0.3885 * k, -0.315 - 0.09 * k, 0.02 + 0.35 * Math.sin(Math.PI * k)];}
	if (t < 36.1) return [bord2(t), -0.4 + 0.014 * Math.sin(t * 38), 0.02];
	return [0.24, -0.4, 0.02 + 0.6 * lis(k01(t, 36.1, 36.3))];
};
const ZOOM8 = [34.82, 35.72];
// 8A 32,98 → 36,10 : insert sur le bulletin posé à plat sur le bureau du professeur, vu de trois quarts en plongée, avec une marge ; une plume fine écrit « Aucun pouvoir » puis « Aucun avenir » au rythme de la voix.
add2(L, "8A", 32.98, "rdClasse", "insert bulletin à plat", {
	de: [-3.3, 5.9, -6.0], vers: P0, fov: 38, lisse: true, zooms: ZOOM8,
	cles: [{t: 32.98, de: [-2.2, 6.6, -5.8], vers: [-3.2, 3.1, -8.5], fov: 40}, {t: 34.5, de: [-2.5, 6.1, -6.3], vers: [-3.2, 3.1, -8.3], fov: 41}, {t: 36.1, de: [-2.8, 5.9, -6.7], vers: [-3.2, 3.1, -8.4], fov: 42}],
}, ({t}) => {
	const e1 = bord1(t), e2 = bord2(t), [xl, yl, h] = pointe(t);
	const tip: V3 = [P0[0] + BS * xl, P0[1] + 0.03 + h, P0[2] - BS * yl], top: V3 = [tip[0] + 0.55, tip[1] + 1.5, tip[2] + 0.4];
	return <>
		<group position={[P0[0], P0[1] + 0.01, P0[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={BS}>
			<Bulletin pli={0.015} />
			{e1 < 0.28 && <mesh geometry={GB} material={MPAPIER} position={[(e1 + 0.3) / 2, -0.31, 0.004]} scale={[0.3 - e1, 0.098, 0.002]} />}
			{(e2 < 0.28 || t < 36.1) && <mesh geometry={GB} material={MPAPIER} position={[(e2 + 0.3) / 2, -0.4, 0.006]} scale={[0.3 - e2, 0.11, 0.002]} />}
		</group>
		{TIGE(tip, top, 0.022, MPLUME)}
		<mesh geometry={GC} material={MPOINTE} position={[tip[0] + 0.01, tip[1] + 0.05, tip[2]]} scale={[0.012, 0.12, 0.012]} />
	</>;
}, {flou: 3, sujet: () => P0, rayon: 3, fin: 36.1, images: [34.8, 35.7]});
// 8B 36,10 → 37,32 : changement de lieu à la voix ; le bulletin glisse jusqu'à Haru (par le côté, sous son visage) ; la caméra le suit ; Haru le tient bas, sous le menton, à deux mains, un sourcil qui monte.
const bulB = (t: number): V3 => {const k = lis(k01(t, 36.1, 36.62)); return [9.7 + (BUL_B[0] - 9.7) * k, 2.55 + (BUL_B[1] - 2.55) * k, 5.6 + (BUL_B[2] - 5.6) * k];};
add2(L, "8B", 36.1, "rdClasse", "suit le bulletin vers Haru", {
	de: [8.6, 4.0, 3.6], vers: [8.4, 2.9, 7.6], fov: 38, lisse: true,
	cles: [{t: 36.1, de: [9.6, 4.1, 3.2], vers: [9.0, 2.8, 7.2], fov: 38}, {t: 36.6, de: [8.3, 4.3, 3.3], vers: [7.85, 2.9, 8.4], fov: 38}, {t: 37.32, de: [8.3, 4.3, 3.5], vers: [7.85, 2.95, 8.6], fov: 38}],
}, ({t}) => {
	const bp = bulB(t), k = lis(k01(t, 36.1, 36.62)), s = 1.6 + (1.25 - 1.6) * k, mn = lis(k01(t, 36.1, 36.6));
	return <>
		<Classe t={t} humeur="attentif" garde={(c, r) => !(c === 3 && r === 2) && !(c === 3 && r === 1)} />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={ex(t < 36.62 ? "neutre" : "moqueur")} ouverts a={HARU_ASSIS(t, {cou: [-2, 0, 0], brasD: [60 + 26 * mn, 8, 30 - 6 * mn, 12, 14], brasG: [60 + 26 * mn, -8, 30 - 6 * mn, 12, 14]})} humeur="attentif" />
		<group position={bp} rotation={[0, Math.PI, 0]} scale={s}><Bulletin /></group>
		{t > 36.5 && [-1, 1].map((sg) => <mesh key={sg} geometry={GB} material={matPeau} position={[bp[0] + sg * 0.5 * s, bp[1] + 0.55 * s, bp[2] + 0.05]} scale={[0.3, 0.2, 0.28]} />)}
	</>;
}, {flou: 3, sujet: () => bulB(36.6), rayon: 2.5, fin: 37.32, images: [36.4, 36.9]});

void [HARU_ASSIS, DIR_FEN, E, Chien, HARU_C, PROF, M, Classe, BOUNCE, AS, REP, Pj, EpeeVole, GAR_M, Poussiere5, Anneau5, DUEL, Eclats5, clesGrue];
