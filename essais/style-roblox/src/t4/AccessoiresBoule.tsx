// Accessoires de « La boule à neige » (v06-v08, ville-absurde, 18/12/2026). Repère : celui de la ville dans la boule (LieuBoule :
// sol de la ville à y = 0, centre de la sphère en `BOULE.C`), unités de la ville ; le salon est à 18 unités par cm (`BOULE.ECH`).
//  - `MainEnfant` : main droite d'enfant (8 ans, potelée, ongles) et manche de pyjama bleu ciel à étoiles jaunes. Modelée en cm puis
//    agrandie (`s`, défaut `BOULE.ECH`). Repère : poignet à l'origine, doigts vers +z, paume vers −y, pouce côté −x.
//    `serre` 0…1 (doigts ouverts → refermés sur la boule), `ecarte` 0…1 (doigts écartés à l'approche).
//  - `etatSecousse(u)` : la secousse de 18 h, `u` en secondes depuis l'entrée de la main (≈ 3 s) → `{pose, main, tempete}` à passer
//    tels quels à `LieuBoule` (`pose={s.pose} tempete={s.tempete} main={<MainEnfant {...s.main} />}`).
//  - `FeuilleVivants` : feuille de cahier à grands carreaux (Seyès) arrachée, « Vous êtes / vivants ? » au feutre, posée debout sur la
//    commode et plaquée contre l'avant de la boule. Recto (dehors, +z) à l'endroit ; vue de dedans on voit le verso : texte en miroir.
//  - `LeoAuVerre` : un personnage collé contre la face intérieure du verre (`lat`, `lon`), joue et paumes à plat, buée.
//    `POSE_COLLE`, `poseEmporte(t)` : angles `a` de Perso4.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {alea, toile} from "./Tex4";
import {matUni} from "./Mat4";
import {Perso4, Tenue4, usePret4, type Angles4} from "./Perso4";
import type {Expr} from "./Visage4";
import {BOULE, surSphere} from "./LieuBoule";

const rad = THREE.MathUtils.degToRad;
const sm = (a: number, b: number, x: number) => {const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k);};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ================================================================ la main d'enfant
const texPyjama = () => toile("boule-pyjama", 512, 512, (g) => {
	g.fillStyle = "#a6d2f2"; g.fillRect(0, 0, 512, 512);
	const r = alea(88);
	for (let i = 0; i < 9000; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(40,80,120,0.06)"; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1);}
	const etoile = (x: number, y: number, s: number, a: number) => {g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) {const b = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr);} g.closePath(); g.fill(); g.restore();};
	for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
		const px = x * 128 + 64 + (y % 2) * 64 + (r() - 0.5) * 16, py = y * 128 + 64 + (r() - 0.5) * 16, s = 26 + r() * 10;
		g.fillStyle = "#e8b828"; etoile(px + 2, py + 3, s, r()); g.fillStyle = "#f8d84a"; etoile(px, py, s, r() * 0 + (x + y) * 0.4);
		g.fillStyle = "#fff4b0"; g.beginPath(); g.arc(px + (r() - 0.5) * 60, py + 50, 4, 0, 7); g.fill();
	}
}, [3, 2]);
const texBordCote = () => toile("boule-bord-cote", 256, 64, (g) => {g.fillStyle = "#8cc0e8"; g.fillRect(0, 0, 256, 64); for (let x = 0; x < 256; x += 8) {g.fillStyle = "#74aed8"; g.fillRect(x, 0, 3, 64);}}, [6, 1]);
const capsule = (() => {const c = new Map<string, THREE.BufferGeometry>(); return (r: number, l: number) => {const k = `${r},${l}`; let g = c.get(k); if (!g) {g = new THREE.CapsuleGeometry(r, Math.max(0.01, l), 6, 16); g.rotateX(Math.PI / 2); g.translate(0, 0, l / 2); c.set(k, g);} return g;};})();
type Doigt = {k: V3; ec: number; l: [number, number, number]; r: number; ouvert: [number, number, number]; prise: [number, number, number]};
/** Doigts (cm) : jointure, écart (°), longueurs des phalanges, rayon, courbure ouverte et refermée (°). */
const DOIGTS: Doigt[] = [
	{k: [-2.35, -0.1, 6.9], ec: -9, l: [2.05, 1.4, 1.2], r: 0.78, ouvert: [8, 10, 6], prise: [48, 26, 16]},
	{k: [-0.78, -0.05, 7.2], ec: -2, l: [2.3, 1.55, 1.25], r: 0.8, ouvert: [7, 9, 6], prise: [46, 28, 18]},
	{k: [0.78, -0.1, 7.0], ec: 5, l: [2.15, 1.45, 1.2], r: 0.77, ouvert: [8, 11, 7], prise: [50, 28, 18]},
	{k: [2.25, -0.2, 6.4], ec: 13, l: [1.7, 1.2, 1.05], r: 0.69, ouvert: [10, 12, 8], prise: [54, 30, 20]},
];
export type PropsMain = {p?: V3; r?: V3; serre?: number; ecarte?: number; s?: number; peau?: string; manche?: boolean;
	/** sphère à empoigner (centre et rayon dans le repère du parent) : les phalanges se replient jusqu'à toucher le verre */ boule?: {c: V3; r: number};
	/** (v3, 18/12/2026) courbures imposées en degrés : `doigts` = 4 × [phalange 1, 2, 3] (index → auriculaire), `pouce` = {r: [lacet,
	 *  tangage, roulis] du métacarpe, c: [phalange 1, 2]} ; absents = calcul d'origine (rendu inchangé). Pince : `PINCE_DOIGTS` (AccessoiresBouleV3). */
	doigts?: [number, number, number][]; pouce?: {r?: V3; c?: [number, number]}};
const POUCE = {base: [-2.9, -0.55, 1.7] as V3, l: [2.4, 1.9, 1.5] as [number, number, number], r: [1.12, 0.92, 0.88], ouvert: [6, 6] as [number, number]};
/** Courbure de chaque phalange (radians) : ouverte → refermée jusqu'au contact de la sphère (balayage par pas de 2°). */
const courbures = (M0: THREE.Matrix4, l: number[], rr: number[], ouvert: number[], s: number, boule?: {c: V3; r: number}, maxs = [62, 80, 70]) => {
	const out: number[] = [], C = boule ? new THREE.Vector3(...boule.c) : null, v = new THREE.Vector3();
	let M = M0.clone();
	for (let j = 0; j < l.length; j++) {
		let a = rad(ouvert[j]);
		if (C && boule) {
			const cible = boule.r + rr[j] * s * 0.85;
			for (let d = ouvert[j]; d <= (maxs[j] ?? 70); d += 2) {
				a = rad(d);
				v.set(0, 0, l[j]).applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeRotationX(a)));
				if (v.distanceTo(C) <= cible) break;
			}
		}
		out.push(a);
		M = M.clone().multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(0, 0, l[j]));
	}
	return out;
};
/** Main droite d'enfant et manche de pyjama (voir l'en-tête). `r` en degrés, ordre YXZ (lacet, tangage, roulis). */
export const MainEnfant: React.FC<PropsMain> = ({p = [0, 0, 0], r = [0, 0, 0], serre = 0, ecarte = 0, s = BOULE.ECH, peau = "#f5cdb2", manche = true, boule, doigts, pouce: pouceImp}) => {
	const mPeau = useMemo(() => new THREE.MeshStandardMaterial({color: peau, roughness: 0.55}), [peau]);
	const mOngle = matUni("#f2b8b0", 0.35);
	const mManche = useMemo(() => new THREE.MeshStandardMaterial({map: texPyjama(), roughness: 0.95}), []);
	const mBord = useMemo(() => new THREE.MeshStandardMaterial({map: texBordCote(), roughness: 0.95}), []);
	const paume = useMemo(() => new RoundBox(6.7, 2.4, 7.6, 1.05), []);
	const manchon = useMemo(() => {
		const g = new THREE.CylinderGeometry(4.6, 5.6, 34, 40, 24, true), q = g.getAttribute("position");
		for (let i = 0; i < q.count; i++) {const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), d = 1 + 0.06 * Math.sin(a * 3 + y * 0.35) + 0.04 * Math.sin(a * 5 - y * 0.6) + 0.03 * Math.sin(y * 1.3);
			q.setXYZ(i, x * d, y, z * d);}
		g.computeVertexNormals(); g.rotateX(-Math.PI / 2); g.translate(0, 0, -19.5); return g;
	}, []);
	const k = Math.max(0, Math.min(1, serre));
	const Mh = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(r[1]), rad(r[0]), rad(r[2]), "YXZ")), new THREE.Vector3(s, s, s));
	const angles = DOIGTS.map((d) => {
		const e = rad(d.ec * (1 + ecarte * 1.4));
		const M0 = Mh.clone().multiply(new THREE.Matrix4().makeTranslation(...d.k)).multiply(new THREE.Matrix4().makeRotationY(e));
		const prise = boule ? courbures(M0, d.l, [d.r, d.r * 0.95, d.r * 0.92], d.ouvert, s, boule) : d.prise.map(rad);
		return {e, c: doigts?.[DOIGTS.indexOf(d)] ? doigts[DOIGTS.indexOf(d)].map(rad) : d.ouvert.map((o, j) => lerp(rad(o), prise[j], k))};
	});
	const rp = pouceImp?.r ? pouceImp.r.map(rad) : [rad(lerp(18, 40, k)), rad(lerp(-52, -30, k)), rad(lerp(-35, -50, k))];
	const pouce = (() => {
		const M0 = Mh.clone().multiply(new THREE.Matrix4().makeTranslation(...POUCE.base)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rp[0], rp[1], rp[2], "YXZ"))).multiply(new THREE.Matrix4().makeTranslation(0, 0, POUCE.l[0]));
		const pr = boule ? courbures(M0, POUCE.l.slice(1), POUCE.r.slice(1), POUCE.ouvert, s, boule, [55, 60]) : [rad(26), rad(28)];
		return pouceImp?.c ? pouceImp.c.map(rad) : POUCE.ouvert.map((o, j) => lerp(rad(o), pr[j], k));
	})();
	return (<group position={p} rotation={[rad(r[1]), rad(r[0]), rad(r[2]), "YXZ"]} scale={s}>
		{/* paume (légèrement creusée quand la main serre) */}
		<mesh geometry={paume.g} material={mPeau} position={[0, 0, 3.7]} rotation={[rad(-4 * k), 0, 0]} castShadow receiveShadow />
		{/* poignet, manche, bord-côte */}
		<mesh geometry={capsule(2.45, 3)} material={mPeau} position={[0, 0.1, -2.6]} castShadow />
		{manche && <>
			<mesh geometry={manchon} material={mManche} castShadow receiveShadow />
			<mesh material={mBord} position={[0, 0, -2.4]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[3.3, 3.5, 3.2, 40, 1, false]} /></mesh>
		</>}
		{/* doigts */}
		{DOIGTS.map((d, i) => {
			const {c, e} = angles[i];
			return (<group key={i} position={d.k} rotation={[c[0], e, 0, "YXZ"]}>
				<mesh geometry={capsule(d.r, d.l[0])} material={mPeau} castShadow />
				<group position={[0, 0, d.l[0]]} rotation={[c[1], 0, 0]}>
					<mesh geometry={capsule(d.r * 0.95, d.l[1])} material={mPeau} castShadow />
					<group position={[0, 0, d.l[1]]} rotation={[c[2], 0, 0]}>
						<mesh geometry={capsule(d.r * 0.92, d.l[2])} material={mPeau} castShadow />
						<mesh material={mOngle} position={[0, d.r * 0.8, d.l[2] * 0.78]} rotation={[rad(-8), 0, 0]} scale={[d.r * 0.62, d.r * 0.16, d.r * 0.68]}><sphereGeometry args={[1, 14, 8]} /></mesh>
					</group>
				</group>
			</group>);
		})}
		{/* pouce : métacarpe charnu, deux phalanges, ongle ; se replie vers l'avant et sous la paume quand la main serre */}
		<group position={POUCE.base} rotation={[rp[0], rp[1], rp[2], "YXZ"]}>
			<mesh geometry={capsule(1.12, 2.4)} material={mPeau} castShadow />
			<group position={[0, 0, 2.4]} rotation={[pouce[0], 0, 0]}>
				<mesh geometry={capsule(0.92, 1.9)} material={mPeau} castShadow />
				<group position={[0, 0, 1.9]} rotation={[pouce[1], 0, 0]}>
					<mesh geometry={capsule(0.88, 1.5)} material={mPeau} castShadow />
					<mesh material={mOngle} position={[0, 0.66, 1.15]} rotation={[rad(-8), 0, 0]} scale={[0.7, 0.2, 0.8]}><sphereGeometry args={[1, 14, 8]} /></mesh>
				</group>
			</group>
		</group>
	</group>);
};
/** Pavé arrondi (paume), un peu plus large côté doigts. */
class RoundBox {
	g: THREE.BufferGeometry;
	constructor(w: number, h: number, d: number, rr: number) {
		const g = new THREE.SphereGeometry(1, 40, 24), q = g.getAttribute("position");
		// superellipsoïde : on écrase une sphère en pavé arrondi
		for (let i = 0; i < q.count; i++) {
			const x = q.getX(i), y = q.getY(i), z = q.getZ(i), f = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
			const largeur = w / 2 * (1 + 0.07 * z), X = f(x, 0.35) * largeur, Z = f(z, 0.35) * d / 2;
			// paume creusée en coquille (rayon ~6 cm) : les bords descendent vers la boule
			q.setXYZ(i, X, f(y, 0.6) * h / 2 - (X * X + Z * Z * 0.8) / 14, Z);
		}
		g.computeVertexNormals(); void rr; this.g = g;
	}
}

// ================================================================ la secousse de 18 h
/** Pose de la main posée sur la boule (repère de la ville) : doigts vers +x, paume sur le haut de la sphère inclinée de `phi`° vers la
 *  droite, `roulis` (pouce vers l'avant quand < 0), `dz` décalage avant/arrière ; `haut` = distance au-dessus du verre. */
export const posePrise = (phi = 20, roulis = -12, dz = -8, haut = -0.55 * BOULE.ECH) => {
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(phi), rad(90), rad(roulis), "YXZ"));
	const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q), C = new THREE.Vector3(...BOULE.C);
	const contact = C.clone().addScaledVector(n, BOULE.R + 0.4 * BOULE.ECH + haut).add(new THREE.Vector3(0, 0, dz));
	const p = contact.sub(new THREE.Vector3(0, -1.2, 3.7).multiplyScalar(BOULE.ECH).applyQuaternion(q));
	return {p: [p.x, p.y, p.z] as V3, r: [90, phi, roulis] as V3};
};
/** Sphère à empoigner (repère de la boule) pour `MainEnfant boule`. */
export const SPHERE_BOULE = {c: BOULE.C, r: BOULE.R + 2};
export const MAIN_PRISE = posePrise();
const MAIN_AU_DESSUS = posePrise(16, -8, -10, 70);
const MAIN_LOIN = {p: [-1900, 2300, 500] as V3, r: [90, 50, -30] as V3};
export type EtatSecousse = {pose: {p: V3; r: V3}; main: {p: V3; r: V3; serre: number; ecarte: number; boule: {c: V3; r: number}}; tempete: number};
/** Secousse de 18 h, `u` = secondes depuis le début du geste (`DUREE_SECOUSSE` ≈ 3 s) : approche (0-0,45), prise (0,45-0,65),
 *  soulève (0,65-0,85), trois allers-retours vifs (0,85-2,05), repose (2,05-2,35), lâche et repart (2,35-3,0). La tempête monte
 *  dès la 1re secousse et retombe lentement après (`tempete` reste > 0,5 pendant ~4 s après le geste). */
export const DUREE_SECOUSSE = 3.0;
export const etatSecousse = (u: number): EtatSecousse => {
	// main (dans le repère de la boule tant qu'elle la tient)
	let mp: V3, mr: V3, serre = 0, ecarte = 0;
	if (u < 0.45) {const k = sm(0, 0.45, u); mp = lerp3(MAIN_LOIN.p, MAIN_AU_DESSUS.p, 1 - (1 - k) ** 2); mr = lerp3(MAIN_LOIN.r, MAIN_AU_DESSUS.r, k); ecarte = 0.6;}
	else if (u < 0.65) {const k = sm(0.45, 0.65, u); mp = lerp3(MAIN_AU_DESSUS.p, MAIN_PRISE.p, k); mr = lerp3(MAIN_AU_DESSUS.r, MAIN_PRISE.r, k); serre = k; ecarte = 0.6 * (1 - k);}
	else if (u < 2.35) {mp = MAIN_PRISE.p; mr = MAIN_PRISE.r; serre = 1;}
	else if (u < 2.6) {const k = sm(2.35, 2.6, u); mp = lerp3(MAIN_PRISE.p, MAIN_AU_DESSUS.p, k); mr = lerp3(MAIN_PRISE.r, MAIN_AU_DESSUS.r, k); serre = 1 - k; ecarte = 0.4 * k;}
	else {const k = sm(2.6, 3.0, u); mp = lerp3(MAIN_AU_DESSUS.p, MAIN_LOIN.p, k * k); mr = lerp3(MAIN_AU_DESSUS.r, MAIN_LOIN.r, k); ecarte = 0.4;}
	// boule : soulevée, secouée (roulis ±28°, va-et-vient latéral et vertical), reposée avec un petit rebond
	let p: V3 = [0, 0, 0], r: V3 = [0, 0, 0];
	if (u >= 0.65 && u < 2.35) {
		const lev = sm(0.65, 0.85, u) * (1 - sm(2.05, 2.3, u)) * 340;
		const w = u > 0.85 && u < 2.05 ? Math.sin(((u - 0.85) / 1.2) * Math.PI * 2 * 3) : 0, env = sm(0.85, 0.95, u) * (1 - sm(1.95, 2.05, u));
		p = [w * 230 * env, lev + Math.abs(w) * 90 * env - 40 * env, 0];
		r = [w * 6 * env, 0, -w * 28 * env];
		if (u > 2.2) p[1] += Math.sin(((u - 2.2) / 0.15) * Math.PI) * 12 * (u < 2.35 ? 1 : 0);
	}
	const tempete = u < 0.8 ? 0 : u < 1.3 ? sm(0.8, 1.3, u) : u < 2.4 ? 1 : Math.max(0, 1 - (u - 2.4) / 6) ** 0.7;
	return {pose: {p, r}, main: {p: mp, r: mr, serre, ecarte, boule: SPHERE_BOULE}, tempete};
};

// ================================================================ la feuille « Vous êtes vivants ? »
const FW = 2048, FH = 1448;
const dessinFeuille = (g: CanvasRenderingContext2D, verso: boolean) => {
	const mm = FW / 297, r = alea(2412);
	g.fillStyle = verso ? "#f4f2ea" : "#fbfaf3"; g.fillRect(0, 0, FW, FH);
	const a = verso ? 0.35 : 1;
	// Seyès : lignes fines tous les 2 mm, plus marquées tous les 8 mm, verticales tous les 8 mm, marge rouge
	for (let y = 0, i = 0; y < FH; y += 2 * mm, i++) {g.fillStyle = i % 4 === 0 ? `rgba(120,130,210,${0.8 * a})` : `rgba(170,178,228,${0.6 * a})`; g.fillRect(0, y, FW, i % 4 === 0 ? 2.4 : 1.4);}
	for (let x = 40 * mm; x < FW; x += 8 * mm) {g.fillStyle = `rgba(150,160,220,${0.7 * a})`; g.fillRect(x, 0, 1.6, FH);}
	g.fillStyle = `rgba(226,80,96,${0.9 * a})`; g.fillRect(36 * mm, 0, 3, FH);
	// bord gauche arraché (trous de la spirale déchirés)
	g.globalCompositeOperation = "destination-out";
	g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= FH; y += 18) g.lineTo(10 + r() * 16, y); g.lineTo(0, FH); g.fill();
	for (let y = 60; y < FH; y += 9.2 * mm) {g.beginPath(); g.ellipse(26, y, 10, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(14, y - 6); g.lineTo(0, y - 9); g.lineTo(0, y + 9); g.lineTo(14, y + 6); g.fill();}
	g.globalCompositeOperation = "source-over";
	// texte au feutre : lettres d'enfant, un peu de travers, deux passages
	const lignes = ["Vous êtes", "vivants ?"], taille = 128;
	g.font = `${taille}px "Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive`; g.textBaseline = "alphabetic";
	if (verso) g.filter = "blur(2.5px)";
	lignes.forEach((txt, li) => {
		const largeur = [...txt].reduce((s, c) => s + g.measureText(c).width * 1.04, 0);
		let x = (FW - largeur) / 2 + (li ? 24 : -16), y0 = 720 + li * 165;
		for (const c of txt) {
			const w = g.measureText(c).width, rot = (r() - 0.5) * 0.12, dy = (r() - 0.5) * 12 + Math.sin(x * 0.01) * 5;
			for (const [ox, oy, al] of [[0, 0, 1], [1.5, 1, 0.55]] as [number, number, number][]) {
				g.save(); g.translate(x + w / 2 + ox, y0 + dy + oy); g.rotate(rot);
				g.fillStyle = verso ? `rgba(24,34,110,${0.62 * al})` : `rgba(22,34,128,${0.95 * al})`; g.fillText(c, -w / 2, 0); g.restore();
			}
			x += w * 1.04;
		}
	});
	g.filter = "none";
	// petite tache de feutre et trait de soulignement
	if (!verso) {g.strokeStyle = "rgba(22,34,128,0.85)"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(760, 960); g.quadraticCurveTo(1030, 975, 1300, 952); g.stroke();}
	else {g.strokeStyle = "rgba(24,34,110,0.5)"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(760, 960); g.quadraticCurveTo(1030, 975, 1300, 952); g.stroke();}
};
const texRecto = () => toile("boule-feuille-recto", FW, FH, (g) => dessinFeuille(g, false));
const texVerso = () => toile("boule-feuille-verso", FW, FH, (g) => dessinFeuille(g, true));
export type PropsFeuille = {
	/** lumière de la lampe à travers le papier, vue de dedans (0…1) */ retro?: number;
	/** 0 = feuille posée contre la boule, 1 = écartée de 1,2 × (la main l'apporte) */ ecart?: number;
	/** courbure (rayon du cylindre, unités) */ courbe?: number; p?: V3; rx?: number};
/** Feuille A4 (à 18 unités par cm : 535 × 378) debout sur la commode, contre l'avant de la boule (voir l'en-tête). */
export const FeuilleVivants: React.FC<PropsFeuille> = ({retro = 0, ecart = 0, courbe = 330, p, rx = -9}) => {
	const W = 297 * BOULE.ECH / 10, H = 210 * BOULE.ECH / 10;
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(W, H, 64, 8), q = g.getAttribute("position");
		for (let i = 0; i < q.count; i++) {const x = q.getX(i); q.setZ(i, -(x * x) / (2 * courbe) + Math.sin(x * 0.02 + q.getY(i) * 0.01) * 1.2);}
		g.computeVertexNormals(); return g;
	}, [W, H, courbe]);
	const recto = useMemo(() => new THREE.MeshStandardMaterial({map: texRecto(), roughness: 0.92, side: THREE.FrontSide, transparent: true, alphaTest: 0.5}), []);
	const verso = useMemo(() => new THREE.MeshStandardMaterial({map: texVerso(), roughness: 0.92, side: THREE.BackSide, transparent: true, alphaTest: 0.5, emissive: "#ffe8c8"}), []);
	verso.emissiveMap = verso.map; verso.emissiveIntensity = 0.85 * retro;
	const pos: V3 = p ?? [0, BOULE.base + 3 + H / 2 * Math.cos(rad(rx)), BOULE.R + 12 + 140 * ecart];
	return (<group position={pos} rotation={[rad(rx), 0, 0]}>
		<mesh geometry={geo} material={recto} castShadow receiveShadow />
		<mesh geometry={geo} material={verso} />
	</group>);
};

// ================================================================ Léo dans la tempête et collé au verre
/** Pose « emporté » : bras et jambes écartés, qui ondulent (t en s). */
export const poseEmporte = (t: number): Angles4 => {
	const o = Math.sin(t * 2.3), o2 = Math.sin(t * 1.7 + 1);
	return {brasD: [30 + 10 * o, 112 + 8 * o2, 18], brasG: [26 - 8 * o, 108 - 8 * o2, 22], jambeD: [14 + 10 * o2, 26, 0, 26], jambeG: [-18 - 8 * o, 34, 0, 24], taille: [-8, 0, 4 * o], cou: [-12, 6 * o2, 0]};
};
/** Pose « collé au verre » : paumes à plat de chaque côté de la tête, tête tournée (joue contre le verre). */
export const POSE_COLLE: Angles4 = {brasD: [14, 118, 24, 0, -10], brasG: [10, 124, 20, 0, -10], jambeD: [-4, 12, 0, 22], jambeG: [6, 18, 0, 24], taille: [-4, 0, 0], cou: [-2, 32, 6]};
/** Où poser un personnage collé contre la face intérieure du verre : face tournée vers dehors (normale du verre), tête vers le haut
 *  du verre. `recul` = distance du centre du corps au verre. Renvoie les props Perso4 `pos`, `lacet`, `incline`. */
export const surVerre = (lat: number, lon: number, recul = 1.05, taille = 1) => {
	const n = new THREE.Vector3(...surSphere(lat, lon)).sub(new THREE.Vector3(...BOULE.C)).normalize();
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(-lat), rad(lon), 0, "YXZ"));
	const centre = new THREE.Vector3(...BOULE.C).addScaledVector(n, BOULE.R - recul);
	const pied = centre.clone().sub(new THREE.Vector3(0, 2.6 * taille, 0).applyQuaternion(q));
	return {pos: [pied.x, pied.y, pied.z] as V3, lacet: lon, incline: [-lat, 0] as [number, number], n: [n.x, n.y, n.z] as V3, q};
};
export type PropsLeoAuVerre = {tenue: Tenue4; nom?: string; lat: number; lon: number; t: number; expr?: Expr; a?: Angles4; recul?: number;
	/** 0…1 : corps écrasé contre le verre (aplati de 18 %) */ ecrase?: number; /** buée sur le verre devant la bouche 0…1 */ buee?: number; regard?: [number, number]};
/** Personnage collé contre le verre, vu de dehors à travers lui (repère de la ville, à mettre dans les `children` de LieuBoule). */
export const LeoAuVerre: React.FC<PropsLeoAuVerre> = ({tenue, nom = "leoVerre", lat, lon, t, expr = "douleur", a = POSE_COLLE, recul = 1.05, ecrase = 1, buee = 0.6, regard}) => {
	const pret = usePret4();
	const T = tenue.taille ?? 1, S = surVerre(lat, lon, recul, T), C = new THREE.Vector3(...BOULE.C);
	/** point du verre en face d'un point du corps (repère du corps) */
	const surLeVerre = (x: number, y: number) => {const d = new THREE.Vector3(...S.pos).add(new THREE.Vector3(x * T, y * T, 0.4 * T).applyQuaternion(S.q)).sub(C).normalize(); return {p: C.clone().addScaledVector(d, BOULE.R - 0.1), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)};};
	const tex = useMemo(() => toile("boule-buee", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, "rgba(255,255,255,0.9)"); d.addColorStop(0.6, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);}), []);
	const e = 1 - 0.18 * ecrase;
	// traces pâles là où la joue et les paumes s'écrasent, buée sous la bouche
	const traces: [number, number, number, number, number][] = [[0.5, 4.5, 0.55, 0.45, 0.6], [3.55, 5.55, 0.6, 0.75, 0.65], [-3.55, 5.55, 0.6, 0.75, 0.65], [0.15, 3.8, 0.7, 0.42, buee]];
	return (<>
		{pret && <group position={S.pos} quaternion={S.q}><group scale={[1, 1, e]}>
			<Perso4 nom={nom} ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0.4} {...tenue} expr={expr} a={a} regard={regard} />
		</group></group>}
		{ecrase > 0 && traces.map(([x, y, rx, ry, o], i) => {const v = surLeVerre(x, y); return o > 0 ? <mesh key={i} position={v.p} quaternion={v.q} scale={[rx * T, ry * T, 1]} renderOrder={11}><circleGeometry args={[1, 32]} /><meshBasicMaterial map={tex} transparent opacity={(i === 3 ? 0.35 : 0.3) * o * ecrase} depthWrite={false} color={i === 3 ? "#eef4ff" : "#fff0ea"} /></mesh> : null;})}
	</>);
};
