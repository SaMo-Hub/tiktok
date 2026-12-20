// Dedans de « La montagne de cadeaux » (ville-absurde, 07, 17/12/2026) : le passage creusé dans les paquets (de plus en plus vieux
// en descendant, étiquettes datées, rubans qui pendent), la cavité du fond et sa boîte dorée (couvercle à la liste des vœux), et
// les intérieurs (chambre de Léo pleine de gommes, cuisine des planchas, boulangerie au four en or). Chaque zone est rendue seule
// par `LieuMontagne zone=…` ; ses coordonnées sont celles du lieu (origine `TUNNEL.O`, `CHAMBRE.O`…). N'importe rien de
// `LieuMontagne` (pas d'import circulaire).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import {Halo, Lot, Maillages, Point, Poussiere, boite, cylindre} from "./Archi4";
import {alea, toile} from "./Tex4";
import {bois2, matJeu, matLumi, matUni} from "./Mat4";
import {NOEUD, Paq, Paquets, papierAlea} from "./PaquetsCadeaux";

const rad = THREE.MathUtils.degToRad;
const UP = new THREE.Vector3(0, 1, 0);

// ================================================================ le passage
const CHEMIN: V3[] = [[0, 0, 0], [0, -1, -10], [-5, -4, -21], [-5, -8, -33], [2, -11, -43], [8, -15, -54], [6, -18, -66], [0, -20, -76]];
const COURBE = new THREE.CatmullRomCurve3(CHEMIN.map((v) => new THREE.Vector3(...v)), false, "catmullrom", 0.5);
const LONG = COURBE.getLength();
/** demi-largeur, demi-hauteur, hauteur du centre au-dessus du sol */
const A = 2.9, B = 3.5, HC = 3.4;
const FIN = COURBE.getPointAt(1), TFIN = COURBE.getTangentAt(1);
const CAV = FIN.clone().addScaledVector(new THREE.Vector3(TFIN.x, 0, TFIN.z).normalize(), 9);
export const TUNNEL = {
	O: [0, -400, 0] as V3,
	/** sol de la cavité (centre, coordonnées du lieu), haut du socle où pose la boîte */ cavite: [CAV.x, CAV.y - 400, CAV.z] as V3, socle: 2.4,
	/** années des grandes étiquettes et leur position le long du passage (0…1) */ etiquettes: [[1990, 0.25], [1960, 0.45], [1930, 0.65], [1880, 0.85]] as [number, number][],
};
/** Repère du passage à l'abscisse `u` (0 = entrée, 1 = fond) : point du sol, direction, côté droit (en coordonnées du LIEU). */
export const repereTunnel = (u: number) => {
	const C = COURBE.getPointAt(Math.min(1, Math.max(0, u))), T = COURBE.getTangentAt(Math.min(1, Math.max(0, u)));
	const N = new THREE.Vector3().crossVectors(T, UP).normalize();
	const O = new THREE.Vector3(...TUNNEL.O);
	return {sol: C.clone().add(O), dir: T.clone(), droite: N.clone(), lacet: (Math.atan2(T.x, T.z) * 180) / Math.PI};
};
/** Point du passage : `u` le long, `x` vers la droite, `y` au-dessus du sol (coordonnées du lieu). */
export const ptTunnel = (u: number, x = 0, y = 0): V3 => {const R = repereTunnel(u); const p = R.sol.addScaledVector(R.droite, x).addScaledVector(UP, y); return [p.x, p.y, p.z];};
/** Âge des paquets le long du passage (neuf à l'entrée, très vieux au fond). */
const ageA = (u: number) => Math.min(1, Math.max(0, (u - 0.04) * 1.15)) ** 0.85;

const genPassage = (u0: number, u1: number, graine: number) => {
	const r = alea(graine), items: Paq[] = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), qj = new THREE.Quaternion(), e = new THREE.Euler();
	for (let L = u0 * LONG; L < u1 * LONG; L += 1.0) {
		const u = L / LONG, C = COURBE.getPointAt(u), T = COURBE.getTangentAt(u), N = new THREE.Vector3().crossVectors(T, UP).normalize(), U = new THREE.Vector3().crossVectors(N, T).normalize();
		const age = ageA(u);
		let th = rad(-52) + r() * 0.2;
		while (th < rad(232)) {
			const bw = 0.8 + 1.5 * r(), sy = 0.6 + 1.0 * r(), sz = 0.9 + 1.3 * r(), cs = Math.cos(th), sn = Math.sin(th);
			const er = N.clone().multiplyScalar(B * cs).addScaledVector(U, A * sn).normalize(), et = N.clone().multiplyScalar(-A * sn).addScaledVector(U, B * cs).normalize();
			const zt = new THREE.Vector3().crossVectors(et, er);
			M.makeBasis(et, er, zt); q.setFromRotationMatrix(M).multiply(qj.setFromEuler(e.set((r() - 0.5) * 0.25, (r() - 0.5) * 0.4, (r() - 0.5) * 0.25)));
			const Pe = C.clone().addScaledVector(U, HC).addScaledVector(N, A * cs).addScaledVector(U, B * sn);
			const haut = sn > 0.35 ? 1 : 0;
			const pa = papierAlea(r, Math.min(1, age + (r() - 0.5) * 0.12));
			items.push({...pa, p: Pe.clone().addScaledVector(er, sy / 2 + r() * 0.2).toArray() as V3, q: q.clone(), s: [bw, sy, sz], haut});
			const s2 = 1.2 + r() * 1.4;
			items.push({...papierAlea(r, age), noeud: false, p: Pe.clone().addScaledVector(er, sy + 0.35 + s2 / 2).toArray() as V3, q: q.clone(), s: [bw * 1.4, s2, sz * 1.2], haut});
			th += (bw * 0.82) / 3.2;
		}
		// sol : paquets écrasés à plat
		for (let x = -A + 0.4; x < A - 0.3; x += 0.9 + r() * 0.5) {
			const sx = 0.9 + r() * 0.8, sy = 0.25 + r() * 0.2, sz = 0.9 + r() * 0.8;
			q.setFromAxisAngle(UP, Math.atan2(T.x, T.z) + (r() - 0.5) * 0.8);
			items.push({...papierAlea(r, Math.min(1, age + 0.1)), noeud: false, p: C.clone().addScaledVector(N, x).addScaledVector(UP, sy / 2 - 0.08).toArray() as V3, q: q.clone(), s: [sx, sy, sz]});
		}
	}
	return items;
};
/** Paquets de la cavité : coupole (plafond à part : il peut s'ouvrir), sol, et la cloison autour de l'arrivée du passage. */
const genCavite = (graine: number) => {
	const r = alea(graine), mur: Paq[] = [], plafond: (Paq & {dy: number})[] = [], q = new THREE.Quaternion(), qy = new THREE.Quaternion();
	const RX = 8.5, RY = 10, n = 900, arrivee = new THREE.Vector3(-TFIN.x, 0, -TFIN.z).normalize();
	for (let i = 0; i < n; i++) {
		const y = 1 - (i + 0.5) / n * 1.08, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, d = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
		if (d.y < -0.05) continue;
		if (d.dot(arrivee) > 0.78 && d.y < 0.55) continue;
		const s = 1.0 + r() * 1.8, sy = 0.7 + r() * 1.0;
		q.setFromUnitVectors(UP, d.clone().multiplyScalar(-1)).multiply(qy.setFromAxisAngle(UP, r() * 6.28));
		const base = new THREE.Vector3(d.x * RX, d.y * RY, d.z * RX).add(CAV);
		for (const couche of [0, 1]) {
			const off = couche ? sy + 0.4 + 0.8 : sy / 2;
			const it = {...papierAlea(r, 0.85 + r() * 0.15), noeud: false, p: base.clone().addScaledVector(d, off).toArray() as V3, q: q.clone(), s: [s * (couche ? 1.5 : 1), sy * (couche ? 1.5 : 1), s * (couche ? 1.5 : 1)] as V3, haut: d.y > 0.5 ? 1 : 0};
			if (d.y > 0.78) plafond.push({...it, dy: d.y}); else mur.push(it);
		}
	}
	// sol de la cavité : vieux paquets à plat, caisses
	for (let i = 0; i < 160; i++) {
		const a = r() * 6.28, d = 3.6 + r() * 5, x = CAV.x + Math.cos(a) * d, z = CAV.z + Math.sin(a) * d;
		const sy = 0.3 + r() * (d > 6 ? 1.6 : 0.6);
		mur.push({...papierAlea(r, 0.9 + r() * 0.1), noeud: r() < 0.15, p: [x, CAV.y + sy / 2 - 0.05, z], q: new THREE.Quaternion().setFromAxisAngle(UP, r() * 6.28), s: [0.9 + r() * 1.4, sy, 0.9 + r() * 1.4]});
	}
	return {mur, plafond};
};

// ---------------------------------------------------------------- étiquettes datées
const texEtiquette = (annee: number, age: number, grande: boolean) => toile(`etiq-${annee}-${grande}`, 512, 300, (g) => {
	const r = alea(annee), fond = new THREE.Color("#f4ecd8").lerp(new THREE.Color("#c8a468"), age * 0.75);
	g.fillStyle = "#" + fond.getHexString();
	g.beginPath(); g.moveTo(70, 0); g.lineTo(512, 0); g.lineTo(512, 300); g.lineTo(70, 300); g.lineTo(0, 225); g.lineTo(0, 75); g.closePath(); g.fill();
	for (let i = 0; i < 14; i++) {g.fillStyle = `rgba(110,70,20,${0.08 * age * r()})`; g.beginPath(); g.ellipse(r() * 512, r() * 300, 20 + r() * 70, 14 + r() * 40, r() * 3, 0, 7); g.fill();}
	g.strokeStyle = `rgba(90,60,30,${0.35 + age * 0.3})`; g.lineWidth = 4; g.strokeRect(86, 16, 410, 268);
	g.fillStyle = "#3a2a1c"; g.beginPath(); g.arc(42, 150, 16, 0, 7); g.fill(); g.strokeStyle = "#a88a5a"; g.lineWidth = 5; g.beginPath(); g.arc(42, 150, 21, 0, 7); g.stroke();
	const encre = age > 0.6 ? "#5a3a22" : "#2a2238";
	g.fillStyle = encre; g.textAlign = "center"; g.textBaseline = "middle";
	g.font = 'italic 46px "Snell Roundhand", "Bradley Hand", cursive'; g.fillText("Joyeux Noël", 292, 82);
	g.font = `700 ${grande ? 128 : 110}px "Baskerville", Georgia, serif`; g.fillText(String(annee), 292, 196);
});
const Etiquette: React.FC<{p: V3; n: V3; annee: number; age: number; taille?: number; ficelle?: number}> = ({p, n, annee, age, taille = 1, ficelle = 0.5}) => {
	const q = useMemo(() => {const v = new THREE.Vector3(...n); v.y = 0; v.normalize(); const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); return qq.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rad(-8 + (annee % 7) * 3)));}, [n, annee]);
	const tex = useMemo(() => texEtiquette(annee, age, taille > 1), [annee, age, taille]);
	return (<group position={p} quaternion={q} scale={taille}>
		<mesh castShadow><planeGeometry args={[1.3, 0.76]} /><meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} transparent alphaTest={0.5} /></mesh>
		<mesh material={matUni("#c8b48a", 0.9)} position={[-0.56, ficelle / 2, -0.01]} rotation={[0, 0, rad(10)]}><cylinderGeometry args={[0.012, 0.012, ficelle + 0.05, 4]} /></mesh>
	</group>);
};

// ---------------------------------------------------------------- rubans qui pendent (bolduc frisé)
const RUBAN = (() => {
	const pos: number[] = [], idx: number[] = [], N = 60, L = 1, R = 0.09, tours = 4.5, w = 0.05;
	for (let i = 0; i <= N; i++) {
		const u = i / N, a = u * tours * Math.PI * 2, y = -u * L, cx = Math.cos(a) * R * (0.4 + u), cz = Math.sin(a) * R * (0.4 + u);
		pos.push(cx - Math.sin(a) * 0, y + w, cz, cx, y - w, cz);
		if (i < N) {const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
})();
const Rubans: React.FC<{items: {p: V3; l: number; c: string; ry: number}[]}> = ({items}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(RUBAN, new THREE.MeshStandardMaterial({roughness: 0.3, metalness: 0.15, side: THREE.DoubleSide}), Math.max(1, items.length)), o = new THREE.Object3D(), c = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(0, it.ry, 0); o.scale.set(1, it.l, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.c));});
		m.count = items.length; m.castShadow = true; m.frustumCulled = false; return m;
	}, [items]);
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- la boîte dorée et son couvercle
const LIGNES: [string, string, string][] = [
	["1937", "« Plus de cadeaux. »", "Lucien"], ["1951", "« Plus de cadeaux. »", "Marcelle"], ["1966", "« Plus de cadeaux. »", "Gaston"],
	["1988", "« Encore plus de cadeaux. »", "Josiane"], ["2003", "« Encore plus de cadeaux. »", "Didier"], ["2019", "« Une infinité de cadeaux. »", "Le Maire"],
];
const OR = "#f2c75a", ORF = "#b88a2a";
/** Petite étoile dessinée à la main (cinq branches d'un trait, un peu tremblée). */
const etoileMain = (g: CanvasRenderingContext2D, x: number, y: number, R: number) => {
	g.beginPath();
	for (let i = 0; i <= 5; i++) {const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5, j = i % 2 ? 1.06 : 0.96; i ? g.lineTo(x + Math.cos(a) * R * j, y + Math.sin(a) * R * j) : g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R);}
	g.stroke();
};
/** Couvercle (1700 × 1200 : 1,7 × 1,2 unités) : laque bleu nuit, liste des vœux à l'encre d'or ; `k` 0…1 = la nouvelle ligne
 *  « Un seul vœu. Celui qui parle en premier. » qui s'écrit de gauche à droite. */
const texCouvercle = (k: number, encre = false) => toile(`couvercle-${Math.round(k * 30)}-${encre}`, 1700, 1200, (g) => {
	const r = alea(1924);
	g.fillStyle = encre ? "#000000" : "#14122a"; g.fillRect(0, 0, 1700, 1200);
	if (!encre) for (let i = 0; i < 9000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "120,110,200" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 1700, r() * 1200, 2, 2);}
	g.strokeStyle = OR; g.lineWidth = 10; g.strokeRect(34, 34, 1632, 1132); g.lineWidth = 3; g.strokeRect(58, 58, 1584, 1084);
	for (const [x, y] of [[58, 58], [1642, 58], [58, 1142], [1642, 1142]]) {g.fillStyle = OR; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();}
	g.textBaseline = "middle"; g.fillStyle = OR; g.textAlign = "center";
	g.font = 'italic 64px "Snell Roundhand", "Bradley Hand", cursive'; g.fillText("Les vœux", 850, 128);
	g.strokeStyle = OR; g.lineWidth = 3; g.beginPath(); g.moveTo(560, 168); g.lineTo(1140, 168); g.stroke();
	const y0 = 240, pas = 104;
	g.textAlign = "left";
	// 1924 : la ligne grattée, une petite étoile à la place de la signature
	g.font = '700 62px "Baskerville", Georgia, serif'; g.fillText("1924", 120, y0);
	g.save(); g.globalAlpha = 0.6; g.font = 'italic 600 56px "Baskerville", Georgia, serif'; g.fillText("« Que personne ne soit… »", 320, y0); g.restore();
	g.strokeStyle = encre ? "#000000" : "#14122a"; g.lineWidth = 9; g.beginPath();
	for (let x = 312; x < 1010; x += 14) {g.lineTo(x, y0 - 22 + ((x / 14) % 2) * 44 + (r() - 0.5) * 8);} g.stroke();
	g.strokeStyle = ORF; g.lineWidth = 3; g.beginPath(); for (let x = 312; x < 1010; x += 22) {g.moveTo(x, y0 + 26); g.lineTo(x + 30, y0 - 26);} g.stroke();
	g.strokeStyle = OR; g.lineWidth = 5; etoileMain(g, 1110, y0, 26);
	// les autres vœux
	LIGNES.forEach(([an, voeu, sig], i) => {
		const y = y0 + (i + 1) * pas, maire = sig === "Le Maire";
		g.fillStyle = OR; g.font = '700 62px "Baskerville", Georgia, serif'; g.fillText(an, 120, y);
		g.font = 'italic 600 56px "Baskerville", Georgia, serif'; g.fillText(voeu, 320, y);
		g.font = `${maire ? 74 : 54}px "Snell Roundhand", "Bradley Hand", cursive`; g.fillText(sig, maire ? 1250 : 1330, y + 6);
		if (maire) {g.strokeStyle = OR; g.lineWidth = 4; g.beginPath(); g.moveTo(1240, y + 40); g.bezierCurveTo(1350, y + 70, 1500, y + 10, 1610, y + 44); g.stroke();}
	});
	// la nouvelle ligne
	if (k > 0) {
		const y = y0 + 7 * pas + 40;
		g.save(); g.beginPath(); g.rect(0, y - 70, 120 + k * 1480, 140); g.clip();
		g.textAlign = "center"; g.fillStyle = "#fff0b8"; g.shadowColor = "#ffd060"; g.shadowBlur = 30;
		g.font = 'italic 700 66px "Baskerville", Georgia, serif'; g.fillText("« Un seul vœu. Celui qui parle en premier. »", 850, y);
		g.restore();
	}
});
const texFlanc = () => toile("boite-flanc", 512, 256, (g) => {
	g.fillStyle = "#e2b443"; g.fillRect(0, 0, 512, 256);
	g.strokeStyle = "#9a6e1e"; g.lineWidth = 6; g.strokeRect(16, 16, 480, 224);
	g.lineWidth = 4; for (let x = 40; x < 480; x += 72) {g.beginPath(); g.arc(x + 36, 128, 28, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 128); g.bezierCurveTo(x + 20, 80, x + 52, 176, x + 72, 128); g.stroke();}
	const r = alea(4); for (let i = 0; i < 2000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,250,220" : "90,60,10"},0.08)`; g.fillRect(r() * 512, r() * 256, 2, 2);}
});
const GEO_CORPS = new RoundedBoxGeometry(1.6, 0.72, 1.1, 2, 0.06), GEO_COUV = new RoundedBoxGeometry(1.72, 0.14, 1.22, 2, 0.05);
/** Boîte dorée (base en `p`, 1,6 × 0,86 × 1,1) : couvercle à la liste (`k` = nouvelle ligne), lueur 0…1 (lumière, halo, encre). */
export const BoiteDoree: React.FC<{p?: V3; ry?: number; k?: number; lueur?: number; lumiere?: boolean}> = ({p = [0, 0, 0], ry = 0, k = 0, lueur = 1, lumiere = true}) => {
	const flanc = useMemo(texFlanc, []), couv = texCouvercle(k), encre = texCouvercle(k, true);
	return (<group position={p} rotation={[0, ry, 0]}>
		<mesh geometry={GEO_CORPS} position={[0, 0.36, 0]} castShadow receiveShadow><meshStandardMaterial map={flanc} roughness={0.3} metalness={0.35} emissive="#ffb040" emissiveIntensity={0.08 * lueur} /></mesh>
		<mesh position={[0, 0.735, 0]}><boxGeometry args={[1.62, 0.03, 1.12]} /><meshBasicMaterial color={new THREE.Color("#ffd878").multiplyScalar(1 + 1.6 * lueur)} toneMapped={false} /></mesh>
		<mesh geometry={GEO_COUV} material={matUni("#e2b443", 0.3, 0.35)} position={[0, 0.82, 0]} castShadow />
		<mesh position={[0, 0.892, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.62, 1.14]} /><meshStandardMaterial map={couv} emissiveMap={encre} emissive="#ffffff" emissiveIntensity={0.35 + 0.45 * lueur * Math.max(0.3, k)} roughness={0.45} metalness={0} /></mesh>
		{[[-0.82, -0.57], [0.82, -0.57], [-0.82, 0.57], [0.82, 0.57]].map(([x, z], i) => <mesh key={i} material={matUni("#c8202a", 0.2, 0.2, 0.2)} position={[x, 0.82, z]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
		{lumiere && lueur > 0 && <><Point p={[0, 3.2, 0.6]} c="#ffc860" i={14 * lueur} portee={16} /><Point p={[0, 0.5, 1.6]} c="#ffb850" i={3 * lueur} portee={6} /></>}
	</group>);
};

// ---------------------------------------------------------------- bras de pelleteuse qui entre par le plafond
const BrasPelleteuse: React.FC<{p: V3; incl?: number}> = ({p, incl = 25}) => {
	const J = matUni("#f0b21a", 0.5, 0.1), G = matUni("#7a7a84", 0.5, 0.08);
	return (<group position={p} rotation={[0, 0, rad(incl)]}>
		<mesh geometry={boite(0.8, 9, 0.9)} material={J} position={[0, 4.5, 0]} castShadow />
		<mesh material={G} position={[0.55, 5, 0]}><cylinderGeometry args={[0.14, 0.14, 7, 8]} /></mesh>
		<group rotation={[0, 0, rad(-40)]}>
			<mesh geometry={boite(2.4, 1.6, 2.0)} material={G} position={[0.6, -0.6, 0]} castShadow />
			{[-0.7, -0.23, 0.23, 0.7].map((z) => <mesh key={z} material={G} position={[1.6, -1.4, z]} rotation={[0, 0, rad(-30)]}><coneGeometry args={[0.14, 0.6, 5]} /></mesh>)}
		</group>
	</group>);
};

// ---------------------------------------------------------------- le tunnel (ou seulement son entrée, en ville)
export const Tunnel: React.FC<{t: number; entree?: boolean; tremble?: number; ouvert?: number; k?: number; boite?: boolean; lueur?: number}> = ({t, entree = false, tremble = 0, ouvert = 0, k = 0, boite: avecBoite = true, lueur = 1}) => {
	const passage = useMemo(() => genPassage(0, entree ? 0.16 : 1, entree ? 91 : 1924), [entree]);
	const cav = useMemo(() => (entree ? null : genCavite(1925)), [entree]);
	const plafond = useMemo(() => (cav ? cav.plafond.filter((it) => it.dy < 1 - ouvert * 0.16) : []), [cav, ouvert]);
	const deco = useMemo(() => {
		if (entree) return null;
		const r = alea(88), rubans: {p: V3; l: number; c: string; ry: number}[] = [], petites: {p: V3; n: V3; annee: number; age: number}[] = [];
		for (let L = 3; L < LONG - 2; L += 1.6) {
			const u = L / LONG, C = COURBE.getPointAt(u), T = COURBE.getTangentAt(u), N = new THREE.Vector3().crossVectors(T, UP).normalize();
			const age = ageA(u), sd = r() < 0.5 ? -1 : 1;
			const c = new THREE.Color(["#e8b83a", "#c8202a", "#f4efe6", "#2a8a4a", "#c8ccd4", "#e86aa0"][Math.floor(r() * 6)]).lerp(new THREE.Color("#a08050"), age * 0.7);
			rubans.push({p: C.clone().addScaledVector(N, sd * (1.4 + r() * 0.9)).setY(C.y + HC + B * 0.86).toArray() as V3, l: 1.0 + r() * 1.5, c: "#" + c.getHexString(), ry: r() * 6});
			if (r() < 0.32) {
				const an = Math.round(2026 - u * 150 - r() * 4);
				if (!TUNNEL.etiquettes.some(([a]) => Math.abs(a - an) < 6)) petites.push({p: C.clone().addScaledVector(N, sd * (A - 0.45)).setY(C.y + 1.6 + r() * 3.2).toArray() as V3, n: N.clone().multiplyScalar(-sd).toArray() as V3, annee: an, age});
			}
		}
		const grandes = TUNNEL.etiquettes.map(([annee, u]) => {const C = COURBE.getPointAt(u), T = COURBE.getTangentAt(u), N = new THREE.Vector3().crossVectors(T, UP).normalize(); return {p: C.clone().addScaledVector(N, A - 0.5).setY(C.y + 4.3).toArray() as V3, n: N.clone().multiplyScalar(-1).toArray() as V3, annee, age: ageA(u)};});
		return {rubans, petites, grandes};
	}, [entree]);
	// paquets qui tombent : tremblement du plafond (dans le passage, près de la caméra) ou pluie par le trou de la cavité
	const chutes = useMemo(() => {
		const r = alea(31), out: Paq[] = [];
		if (!entree && ouvert > 0) for (let i = 0; i < 18; i++) {
			const ph = r(), y = CAV.y + 26 - (((t * 0.55 + ph) % 1) * 26), a = r() * 6.28, d = r() * 3.2;
			out.push({...papierAlea(r, 0.1), p: [CAV.x + Math.cos(a) * d, y, CAV.z + Math.sin(a) * d], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(t * 2 + ph * 6, ph * 5, t * 1.3)), s: [0.8 + r(), 0.6 + r() * 0.8, 0.8 + r()]});
		}
		if (!entree && tremble > 0) for (let i = 0; i < 6; i++) {
			const u = 0.62 + r() * 0.1, C = COURBE.getPointAt(u), ph = r(), y = C.y + HC + B - (((t * 0.7 + ph) % 1) * (HC + B) * tremble);
			out.push({...papierAlea(r, ageA(u)), p: [C.x + (r() - 0.5) * 3, Math.max(C.y + 0.4, y), C.z + (r() - 0.5) * 3], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(t * 3 + ph * 6, ph * 4, 0)), s: [0.7 + r() * 0.6, 0.5 + r() * 0.5, 0.7 + r() * 0.6]});
		}
		return out;
	}, [entree, ouvert, tremble, t]);
	if (entree) return (<group>
		<Paquets items={passage} />
		{/* fond noir chaud (le passage descend et tourne) */}
		<mesh position={[0, 3, -15]}><planeGeometry args={[9, 9]} /><meshBasicMaterial color="#080402" /></mesh>
	</group>);
	return (<group position={TUNNEL.O}>
		<Paquets items={passage} />
		{cav && <Paquets items={cav.mur} />}
		<Paquets items={plafond} />
		{chutes.length > 0 && <Paquets items={chutes} />}
		{deco && <Rubans items={deco.rubans} />}
		{deco?.grandes.map((e) => <Etiquette key={e.annee} {...e} taille={1.25} />)}
		{deco?.petites.map((e, i) => <Etiquette key={i} {...e} taille={0.8} />)}
		{/* socle de vieilles caisses et la boîte */}
		<Caisses p={[CAV.x, CAV.y, CAV.z]} />
		{avecBoite && <BoiteDoree p={[CAV.x, CAV.y + TUNNEL.socle, CAV.z]} ry={Math.atan2(TFIN.x, TFIN.z) + Math.PI} k={k} lueur={lueur} />}
		<Poussiere centre={[CAV.x, CAV.y + 4, CAV.z]} etendue={[12, 8, 12]} n={220} c="#ffd8a0" t={t} taille={0.06} o={0.5} />
		<Poussiere centre={ptTunnelLocal(0.5, 3)} etendue={[30, 6, 30]} n={260} c="#ffe0b0" t={t} taille={0.05} o={0.35} />
		{ouvert > 0 && (<group>
			<mesh position={[CAV.x, CAV.y + 30, CAV.z]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[9, 32]} /><meshBasicMaterial color={new THREE.Color("#f4f8ff").multiplyScalar(1.6)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<RayonBlanc de={[CAV.x, CAV.y + 22, CAV.z]} vers={[CAV.x, CAV.y, CAV.z]} r0={2.4 * ouvert} r1={3.4 * ouvert} o={0.07 * ouvert} />
			<BrasPelleteuse p={[CAV.x + 4.5, CAV.y + 11 + (1 - ouvert) * 6, CAV.z + 0.5]} />
		</group>)}
	</group>);
};
const ptTunnelLocal = (u: number, y: number): V3 => {const C = COURBE.getPointAt(u); return [C.x, C.y + y, C.z];};
/** Rayon de jour qui tombe du trou (cône additif). */
const RayonBlanc: React.FC<{de: V3; vers: V3; r0: number; r1: number; o: number}> = ({de, vers, r0, r1, o}) => {
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a), h = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
	return <mesh position={a.clone().addScaledVector(d, 0.5).toArray()} quaternion={q} renderOrder={5}>
		<cylinderGeometry args={[Math.max(0.1, r0), Math.max(0.1, r1), h, 32, 1, true]} />
		<meshBasicMaterial color={new THREE.Color("#eef4ff").multiplyScalar(o)} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} blending={THREE.CustomBlending} blendSrc={THREE.SrcAlphaFactor} blendDst={THREE.OneFactor} blendSrcAlpha={THREE.ZeroFactor} blendDstAlpha={THREE.OneFactor} opacity={0.6} />
	</mesh>;
};
const Caisses: React.FC<{p: V3}> = ({p}) => {
	const m = matJeu("mt-caisse", bois2("mt-caisse", "#7a5a3a", 5, 512, false), 1.6, {rug: 0.95});
	return (<group position={p}>
		<mesh geometry={boite(2.8, 1.3, 2.3)} material={m} position={[0, 0.65, 0]} castShadow receiveShadow />
		<mesh geometry={boite(2.2, 1.1, 1.8)} material={m} position={[0.1, 1.85, -0.05]} rotation={[0, 0.25, 0]} castShadow receiveShadow />
		{[[-1.4, 0.65, 0], [1.4, 0.65, 0]].map((q, i) => <mesh key={i} geometry={boite(0.08, 1.3, 2.32)} material={matUni("#3a2a1a", 0.9)} position={q as V3} />)}
		<mesh position={[0, 1.31, 1.16]}><planeGeometry args={[1.4, 0.4]} /><meshStandardMaterial map={texPochoir()} roughness={0.9} transparent /></mesh>
	</group>);
};
const texPochoir = () => toile("pochoir-1924", 512, 146, (g) => {g.clearRect(0, 0, 512, 146); g.fillStyle = "rgba(30,20,12,0.75)"; g.font = '900 96px "Courier New", monospace'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1924", 256, 78);});

// ================================================================ intérieurs
export type Piece = {O: V3; W: number; D: number; H: number};
export const CHAMBRE: Piece = {O: [300, -400, 0], W: 18, D: 14, H: 9.5};
export const CUISINE: Piece = {O: [400, -400, 0], W: 20, D: 14, H: 9.5};
export const FOUR: Piece = {O: [500, -400, 0], W: 20, D: 14, H: 10};
const texPapierPeint = (cle: string, fond: string, motif: string, etoiles: boolean) => toile(`pp-${cle}`, 256, 256, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, 256, 256);
	g.fillStyle = motif; for (let x = 0; x < 256; x += 64) g.fillRect(x + 28, 0, 8, 256);
	if (etoiles) {g.font = "28px serif"; g.textAlign = "center"; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) g.fillText("★", x + 64, y + 40 + ((x / 64) % 2) * 32);}
	const r = alea(cle.length); for (let i = 0; i < 1500; i++) {g.fillStyle = `rgba(0,0,0,${0.03 * r()})`; g.fillRect(r() * 256, r() * 256, 2, 2);}
}, [5, 3]);
const texCarreaux = (cle: string, a: string, b: string) => toile(`carr-${cle}`, 256, 256, (g) => {
	for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 3; g.strokeRect(x * 64, y * 64, 64, 64);}
}, [8, 4]);
const texDehors = () => toile("fenetre-dehors", 512, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#b8cce4"); d.addColorStop(1, "#eef2f8"); g.fillStyle = d; g.fillRect(0, 0, 512, 512);
	const r = alea(12);
	for (let i = 0; i < 6; i++) {const x = i * 96 - 20 + r() * 30, w = 80 + r() * 40, h = 120 + r() * 120; g.fillStyle = ["#e8d4b8", "#d8c8b0", "#c8b8a8"][i % 3]; g.fillRect(x, 512 - h, w, h); g.fillStyle = "#f4f8fc"; g.beginPath(); g.moveTo(x - 10, 512 - h); g.lineTo(x + w / 2, 512 - h - 50); g.lineTo(x + w + 10, 512 - h); g.fill(); g.fillStyle = "#ffd890"; g.fillRect(x + 20, 512 - h + 30, 18, 24);}
	g.fillStyle = "#f8fbff"; for (let i = 0; i < 260; i++) {g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill();}
});
export const Murs: React.FC<{P: Piece; mur: THREE.Material; sol: THREE.Material; fenetre?: [number, number]}> = ({P, mur, sol, fenetre}) => {
	const {W, D, H} = P;
	return (<group>
		<mesh material={sol} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[W, D]} /></mesh>
		<mesh material={matUni("#f2ece2", 0.9)} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, D]} /></mesh>
		<mesh material={mur} position={[0, H / 2, -D / 2]} receiveShadow><planeGeometry args={[W, H]} /></mesh>
		<mesh material={mur} position={[-W / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[D, H]} /></mesh>
		<mesh material={mur} position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[D, H]} /></mesh>
		<mesh material={matUni("#e8e0d0", 0.8)} position={[0, 0.3, -D / 2 + 0.06]}><boxGeometry args={[W, 0.6, 0.12]} /></mesh>
		{fenetre && (<group position={[fenetre[0], fenetre[1], -D / 2 + 0.05]}>
			<mesh><planeGeometry args={[3.6, 4]} /><meshBasicMaterial map={texDehors()} toneMapped={false} color={new THREE.Color(1.15, 1.15, 1.2)} /></mesh>
			<mesh material={matUni("#f4f0e8", 0.6)} position={[0, 0, 0.08]}><boxGeometry args={[0.16, 4, 0.12]} /></mesh>
			<mesh material={matUni("#f4f0e8", 0.6)} position={[0, 0.4, 0.08]}><boxGeometry args={[3.6, 0.16, 0.12]} /></mesh>
			{[[-1.85, 0, 0.3, 4.4], [1.85, 0, 0.3, 4.4]].map(([x, y, w, h], i) => <mesh key={i} material={matUni("#f4f0e8", 0.6)} position={[x, y, 0.08]}><boxGeometry args={[w, h, 0.2]} /></mesh>)}
			<mesh material={matUni("#f4f0e8", 0.6)} position={[0, 2.1, 0.08]}><boxGeometry args={[4, 0.3, 0.2]} /></mesh>
			<mesh material={matUni("#f4f0e8", 0.6)} position={[0, -2.1, 0.25]}><boxGeometry args={[4.2, 0.25, 0.5]} /></mesh>
		</group>)}
	</group>);
};

// ---------------------------------------------------------------- la chambre de Léo (gommes, pull XXXL, caillou « Kevin »)
const GOMME = new RoundedBoxGeometry(0.5, 0.2, 0.32, 1, 0.05);
const GOMMES_C = ["#f4a8b8", "#f4f2ea", "#7ab0e0", "#a8d8a0", "#f8dc7a", "#f4f2ea", "#e87a8a", "#c8a8e8"];
const texPull = () => toile("pull-xxxl", 512, 512, (g) => {
	g.fillStyle = "#b8242c"; g.fillRect(0, 0, 512, 512);
	for (let y = 0; y < 512; y += 8) for (let x = 0; x < 512; x += 8) {g.fillStyle = `rgba(0,0,0,${((x + y) / 8) % 2 ? 0.06 : 0})`; g.fillRect(x, y, 8, 8);}
	g.fillStyle = "#f4efe4"; for (const y0 of [120, 330]) {for (let x = 0; x < 512; x += 32) {g.beginPath(); g.moveTo(x, y0 + 16); g.lineTo(x + 16, y0); g.lineTo(x + 32, y0 + 16); g.lineTo(x + 16, y0 + 32); g.fill();} g.fillRect(0, y0 - 14, 512, 6); g.fillRect(0, y0 + 40, 512, 6);}
	g.fillStyle = "#1f6a3a"; for (let x = 32; x < 512; x += 96) {g.beginPath(); g.moveTo(x, 260); g.lineTo(x + 22, 210); g.lineTo(x + 44, 260); g.fill();}
});
const texEtiquettePull = () => toile("pull-etiq", 256, 128, (g) => {g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#1a1a24"; g.font = '900 78px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("XXXL", 128, 68);});
const texKevin = () => toile("kevin", 256, 128, (g) => {g.clearRect(0, 0, 256, 128); g.fillStyle = "#1a1a28"; g.font = '700 64px "Marker Felt", "Bradley Hand", cursive'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Kevin", 128, 70);});
const CAILLOU = (() => {const g = new THREE.SphereGeometry(1, 28, 18), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.06 * Math.sin(v.x * 3.1 + 1) * Math.sin(v.z * 2.3) + 0.04 * Math.sin(v.y * 5 + v.x * 2)); v.y *= 0.62; v.x *= 1.12; p.setXYZ(i, v.x, v.y, v.z);} g.computeVertexNormals(); return g;})();
/** Le caillou Kevin (posé sur sa base en `p`) : galet gris, deux yeux mobiles, son nom au feutre. */
export const Kevin: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 0.6}) => (
	<group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh geometry={CAILLOU} material={matUni("#8a8a8e", 0.85)} position={[0, 0.6, 0]} castShadow receiveShadow />
		{[-0.32, 0.32].map((x) => (<group key={x} position={[x, 0.86, 0.9]}>
			<mesh material={matUni("#ffffff", 0.3)} scale={[1, 1, 0.5]}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
			<mesh material={matUni("#111111", 0.3)} position={[x * 0.12, -0.05, 0.09]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
		</group>))}
		<mesh position={[0, 0.42, 0.97]} rotation={[-0.35, 0, 0]}><planeGeometry args={[1.0, 0.5]} /><meshStandardMaterial map={texKevin()} transparent roughness={0.8} /></mesh>
	</group>
);
const genGommes = () => {
	const r = alea(3000), out: {p: V3; s: number; ry: number; rx?: number; c: string}[] = [];
	const tas: [number, number, number, number][] = [[-2, 3, 3.6, 2.4], [3.5, 1.5, 3, 1.8], [6.5, -4.5, 2.4, 3.2], [0.5, -4.8, 2.6, 1.4], [-7.6, 4.6, 1.8, 1.2]];
	for (const [cx, cz, R, H] of tas) for (let i = 0; i < R * R * 110; i++) {
		const a = r() * 6.28, d = R * Math.sqrt(r()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, h = H * (1 - (d / R) ** 2) * (0.7 + 0.3 * r());
		out.push({p: [x, h * r() ** 0.3, z], s: 1, ry: r() * 6.28, rx: (r() - 0.5) * 1.2, c: GOMMES_C[Math.floor(r() * GOMMES_C.length)]});
	}
	// sur le lit et sur le bureau, en rangées sur l'étagère
	for (let i = 0; i < 260; i++) out.push({p: [-6.4 + (r() - 0.5) * 4, 2.05 + r() * 0.3, -0.5 + r() * 5.5], s: 1, ry: r() * 6.28, rx: (r() - 0.5) * 0.6, c: GOMMES_C[Math.floor(r() * 8)]});
	for (let i = 0; i < 160; i++) out.push({p: [4.8 + (r() - 0.5) * 3.6, 3.3 + r() * 0.8, -5.6 + (r() - 0.5) * 1.4], s: 1, ry: r() * 6.28, c: GOMMES_C[Math.floor(r() * 8)]});
	for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) out.push({p: [1.2 + i * 0.52, 5.9 + row * 0.22, -6.7 + (r() - 0.5) * 0.05], s: 1, ry: 0, c: GOMMES_C[(i + row) % 8]});
	return out;
};
const InstC: React.FC<{geo: THREE.BufferGeometry; items: {p: V3; s: number; ry?: number; rx?: number; c: string}[]; rug?: number}> = ({geo, items, rug = 0.75}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness: rug}), items.length), o = new THREE.Object3D(), c = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(it.rx ?? 0, it.ry ?? 0, 0); o.scale.setScalar(it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.c));});
		m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
	}, [geo, items, rug]);
	return <primitive object={im} />;
};
export const Chambre: React.FC<{t: number}> = () => {
	const P = CHAMBRE, gommes = useMemo(genGommes, []);
	const mur = useMemo(() => new THREE.MeshStandardMaterial({map: texPapierPeint("chambre", "#bcd2e6", "#a8c2dc", true), roughness: 0.9}), []);
	const sol = matJeu("mt-parquet", bois2("mt-parquet", "#a8784a", 8, 512, false), 4, {rug: 0.7});
	const bois = matJeu("mt-meuble", bois2("mt-meuble", "#c89a6a", 6, 512, true), 2, {rug: 0.75});
	const pull = useMemo(() => {const t = texPull(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});}, []);
	return (<group position={P.O}>
		<Murs P={P} mur={mur} sol={sol} fenetre={[-1.5, 5.2]} />
		{/* lit le long du mur gauche, tête vers le fond */}
		<mesh geometry={boite(4.6, 1.2, 9)} material={bois} position={[-6.5, 0.6, -2]} castShadow receiveShadow />
		<mesh geometry={boite(4.6, 3.4, 0.4)} material={bois} position={[-6.5, 1.7, -6.6]} castShadow />
		<mesh material={matUni("#f4f2ec", 0.9)} position={[-6.5, 1.5, -2]} castShadow receiveShadow><boxGeometry args={[4.3, 0.6, 8.6]} /></mesh>
		<mesh material={matUni("#3a5a9a", 0.9)} position={[-6.5, 1.9, -0.2]} castShadow receiveShadow><boxGeometry args={[4.5, 0.32, 5.4]} /></mesh>
		<mesh material={matUni("#f8f6f0", 0.9)} position={[-6.5, 2.15, -5.2]} castShadow receiveShadow scale={[1.7, 0.42, 0.9]}><sphereGeometry args={[1, 20, 12]} /></mesh>
		<Kevin p={[-6.5, 2.42, -5.0]} ry={0.1} s={0.6} />
		{/* bureau, lampe, étagère */}
		<mesh geometry={boite(4.8, 0.25, 2.4)} material={bois} position={[4.8, 3.1, -5.6]} castShadow receiveShadow />
		{[[-2.2, -1], [2.2, -1], [-2.2, 1], [2.2, 1]].map(([x, z], i) => <mesh key={i} geometry={boite(0.25, 3, 0.25)} material={bois} position={[4.8 + x, 1.5, -5.6 + z * 0.95]} castShadow />)}
		<mesh geometry={boite(14, 0.2, 0.8)} material={bois} position={[7, 5.75, -6.6]} castShadow />
		<mesh material={matUni("#e8b83a", 0.5)} position={[6.6, 3.9, -6.2]}><coneGeometry args={[0.5, 0.6, 16, 1, true]} /></mesh>
		<mesh material={matLumi("#fff0c8", 1.6)} position={[6.6, 3.7, -6.2]}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
		{/* le pull XXXL accroché au mur de droite */}
		<group position={[P.W / 2 - 0.25, 0, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
			<mesh material={matUni("#6a4a30", 0.6)} position={[0, 7.6, 0.15]}><cylinderGeometry args={[0.12, 0.12, 0.4, 8]} /></mesh>
			<mesh material={pull} position={[0, 4.3, 0.3]} castShadow><boxGeometry args={[5.4, 6.4, 0.3]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={pull} position={[k * 3.6, 3.6, 0.25]} rotation={[0, 0, k * rad(14)]} castShadow><boxGeometry args={[1.5, 6.2, 0.28]} /></mesh>)}
			<mesh material={matUni("#9a1c24", 0.95)} position={[0, 7.45, 0.32]}><boxGeometry args={[2.2, 0.35, 0.32]} /></mesh>
			<mesh position={[0, 6.9, 0.47]}><planeGeometry args={[1.0, 0.5]} /><meshStandardMaterial map={texEtiquettePull()} roughness={0.8} /></mesh>
		</group>
		<InstC geo={GOMME} items={gommes} />
		<Point p={[0, P.H - 1, 0]} c="#ffe2b8" i={60} portee={24} ombre />
		<Point p={[6.6, 3.6, -5.6]} c="#fff0c8" i={6} portee={6} />
	</group>);
};

// ---------------------------------------------------------------- la cuisine des planchas
const texCartonPlancha = () => toile("carton-plancha", 256, 256, (g) => {
	g.fillStyle = "#c49a68"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c8202a"; g.fillRect(0, 150, 256, 46);
	g.fillStyle = "#f4efe6"; g.font = '900 38px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PLANCHA", 128, 174);
	g.fillStyle = "#2a2a2e"; g.fillRect(48, 52, 160, 70); g.fillStyle = "#4a4a50"; for (let x = 56; x < 200; x += 12) g.fillRect(x, 58, 6, 58);
});
const ajoutePlancha = (l: Lot, M: Record<string, THREE.Material>, p: V3, ry: number, k: number) => {
	const c = Math.cos(ry), s = Math.sin(ry), P = (x: number, y: number, z: number): V3 => [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c];
	const corps = ["noir", "rouge", "inox", "noir", "inox"][k % 5];
	l.add(M[corps], boite(2.6, 0.45, 1.7), P(0, 0.3, 0), [0, ry, 0]);
	l.add(M.fonte, boite(2.3, 0.1, 1.4), P(0, 0.58, -0.05), [0, ry, 0]);
	for (const x of [-0.6, 0.6]) l.add(M.bouton, cylindre(0.12, 0.12, 0.12, 10), P(x, 0.3, 0.9), [Math.PI / 2, ry, 0]);
	for (const [x, z] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]]) l.add(M.noir, boite(0.2, 0.08, 0.2), P(x, 0.04, z), [0, ry, 0]);
	return 0.62;
};
/** `vide` (partie 2, 18/12/2026) : cuisine sans les planchas ni les cartons (elles sont parties par la fenêtre). */
export const Cuisine: React.FC<{t: number; vide?: boolean}> = ({vide = false}) => {
	const P = CUISINE;
	const {lots, cartons} = useMemo(() => {
		const M: Record<string, THREE.Material> = {noir: matUni("#1e1e22", 0.5, 0.2), rouge: matUni("#b8242c", 0.45, 0.1), inox: matUni("#b8bcc4", 0.3, 0.6), fonte: matUni("#2a2a2c", 0.8, 0.3), bouton: matUni("#0e0e10", 0.4)};
		const l = new Lot(), r = alea(47), cartons: {p: V3; ry: number; s: V3}[] = [];
		let k = 0;
		const pile = (x: number, y: number, z: number, n: number, ry = 0) => {for (let i = 0; i < n; i++) {ajoutePlancha(l, M, [x + (r() - 0.5) * 0.2, y + i * 0.62, z + (r() - 0.5) * 0.2], ry + (r() - 0.5) * 0.25, k++);}};
		for (let x = -8; x <= 7; x += 3) pile(x, 3.4, -5.6, 2 + Math.floor(r() * 3));       // plan de travail du fond
		for (let z = -3; z <= 4; z += 2.4) pile(8.4, 3.4, z, 2 + Math.floor(r() * 3), Math.PI / 2); // plan de travail de droite
		for (const [x, z] of [[-6, 2], [-3.5, 4.5], [1, 5], [4.5, 3], [-8, 5.5]]) pile(x, 0, z, 3 + Math.floor(r() * 4), r() * 3);  // piles au sol
		pile(-1, 3.2, 0.5, 2); pile(2, 3.2, 0.5, 1); // table
		pile(-8.6, 7.6, -5.2, 1);                    // sur le frigo
		for (let i = 0; i < 9; i++) cartons.push({p: [-9 + r() * 18, 0.85 + Math.floor(r() * 2) * 1.7, 6 + r() * 1.2] as V3, ry: (r() - 0.5) * 0.5, s: [2.8, 1.7, 2] as V3});
		return {lots: l.fusion(), cartons, n: k};
	}, []);
	const mur = useMemo(() => new THREE.MeshStandardMaterial({map: texCarreaux("cuisine", "#f4f2ec", "#c8dce8"), roughness: 0.4}), []);
	const sol = useMemo(() => new THREE.MeshStandardMaterial({map: texCarreaux("cuisine-sol", "#2a2a30", "#e8e4dc"), roughness: 0.6}), []);
	const meuble = matUni("#e8e2d4", 0.6), plan = matJeu("mt-plan", bois2("mt-plan", "#a8784a", 6, 512, false), 2, {rug: 0.6});
	const carton = useMemo(() => new THREE.MeshStandardMaterial({map: texCartonPlancha(), roughness: 0.9}), []);
	return (<group position={P.O}>
		<Murs P={P} mur={mur} sol={sol} fenetre={[2, 5.6]} />
		<mesh geometry={boite(P.W - 0.2, 3.2, 2.4)} material={meuble} position={[0, 1.6, -P.D / 2 + 1.2]} castShadow receiveShadow />
		<mesh geometry={boite(P.W - 0.1, 0.22, 2.6)} material={plan} position={[0, 3.3, -P.D / 2 + 1.3]} receiveShadow />
		<mesh geometry={boite(2.4, 3.2, 10)} material={meuble} position={[P.W / 2 - 1.2, 1.6, 0]} castShadow receiveShadow />
		<mesh geometry={boite(2.6, 0.22, 10)} material={plan} position={[P.W / 2 - 1.3, 3.3, 0]} receiveShadow />
		<mesh geometry={boite(2.6, 7.6, 2.4)} material={matUni("#dcdcdc", 0.35, 0.2)} position={[-P.W / 2 + 1.4, 3.8, -P.D / 2 + 1.4]} castShadow />
		{/* table */}
		<mesh geometry={boite(6, 0.3, 3.4)} material={plan} position={[0.5, 3.0, 0.5]} castShadow receiveShadow />
		{[[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]].map(([x, z], i) => <mesh key={i} geometry={boite(0.3, 2.9, 0.3)} material={plan} position={[0.5 + x, 1.45, 0.5 + z]} castShadow />)}
		{!vide && <Maillages lot={lots} />}
		{!vide && cartons.map((c, i) => <mesh key={i} material={carton} position={c.p} rotation={[0, c.ry, 0]} castShadow receiveShadow><boxGeometry args={c.s} /></mesh>)}
		{/* la 47e, emballée : nœud rouge et étiquette */}
		{!vide && <><mesh geometry={NOEUD} material={matUni("#c8202a", 0.35)} position={[2, 4.0, 0.5]} scale={1.1} castShadow />
		<Etiquette p={[3.4, 3.7, 1.4]} n={[0.3, 0, 1]} annee={47} age={0} taille={0.7} ficelle={0.3} /></>}
		<Point p={[0, P.H - 1, 0]} c="#ffe8c8" i={70} portee={26} ombre />
	</group>);
};

// ---------------------------------------------------------------- la boulangerie et son four en or
export const Four: React.FC<{t: number}> = ({t}) => {
	const P = FOUR;
	const mur = useMemo(() => new THREE.MeshStandardMaterial({map: texCarreaux("boulangerie", "#f4efe2", "#e8dcc4"), roughness: 0.5}), []);
	const sol = matJeu("mt-sol-four", bois2("mt-sol-four", "#8a6a4a", 8, 512, false), 4, {rug: 0.8});
	const orM = matUni("#e8b843", 0.26, 0.4, 0.05), orF = matUni("#c8962a", 0.3, 0.4);
	const pains = useMemo(() => {
		const r = alea(7), out: {p: V3; s: number; ry: number; rx?: number; c: string}[] = [];
		for (let e = 0; e < 3; e++) for (let i = 0; i < 18; i++) out.push({p: [-8.6 + i * 0.95, 2.4 + e * 2.0, -P.D / 2 + 0.9], s: 1, ry: 0, rx: 0, c: ["#c8863a", "#b8742a", "#d89a4a"][Math.floor(r() * 3)]});
		return out;
	}, []);
	const baguette = useMemo(() => {const g = new THREE.CapsuleGeometry(0.22, 1.2, 4, 10); g.rotateZ(Math.PI / 2); return g;}, []);
	const flamme = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04, base = useMemo(() => pave(7, 2.6, 5.6, 0.3), []);
	return (<group position={P.O}>
		<Murs P={P} mur={mur} sol={sol} />
		{/* étagères à pain du mur du fond (à gauche) */}
		{[0, 1, 2].map((e) => <mesh key={e} geometry={boite(18, 0.2, 1.6)} material={matJeu("mt-etagere", bois2("mt-etagere", "#9a7048", 6, 512, false), 2)} position={[-0.5, 2.1 + e * 2, -P.D / 2 + 0.8]} castShadow receiveShadow />)}
		<InstC geo={baguette} items={pains} rug={0.8} />
		{/* le four en or, au milieu de la pièce */}
		<group position={[3.5, 0, -1.5]}>
			<mesh geometry={base} material={orM} position={[0, 1.3, 0]} castShadow receiveShadow />
			<mesh material={orM} position={[0, 2.6, 0]} scale={[3.3, 3.0, 2.6]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh material={orF} position={[0, 2.62, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.79, 1]}><torusGeometry args={[3.3, 0.12, 8, 40]} /></mesh>
			{/* bouche : voûte sombre, braises */}
			<mesh material={matUni("#1a0c06", 0.9)} position={[0, 3.6, 2.45]}><boxGeometry args={[2.4, 1.8, 0.4]} /></mesh>
			<mesh material={matLumi("#ff7a20", 1.6 * flamme)} position={[0, 3.0, 2.3]}><boxGeometry args={[2.0, 0.5, 0.3]} /></mesh>
			<mesh material={orF} position={[0, 4.6, 2.55]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.35, 0.14, 8, 24, Math.PI]} /></mesh>
			<mesh material={orM} position={[2.2, 6.6, -0.6]} castShadow><cylinderGeometry args={[0.45, 0.55, 3.8, 16]} /></mesh>
			{/* gros nœud rouge sur le dôme : c'est un cadeau */}
			<mesh geometry={NOEUD} material={matUni("#c8202a", 0.35)} position={[-0.6, 5.5, 0.4]} scale={3} castShadow />
			<Point p={[0, 3.4, 3.4]} c="#ff9a40" i={14 * flamme} portee={10} />
		</group>
		{/* comptoir */}
		<mesh geometry={boite(9, 3.2, 2)} material={matJeu("mt-comptoir", bois2("mt-comptoir", "#7a5030", 6, 512, true), 2)} position={[-4, 1.6, 3.2]} castShadow receiveShadow />
		<Point p={[0, P.H - 1, 1]} c="#ffe2b8" i={65} portee={26} ombre />
	</group>);
};
const pave = (w: number, h: number, d: number, r = 0.3) => {
	const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
	return g;
};
