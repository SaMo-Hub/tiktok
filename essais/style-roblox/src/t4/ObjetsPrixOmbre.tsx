// Objets propres à « Le prix de l'ombre » (a23, 16/12/2026) : avis de recherche et affiche du tournoi (textures canvas, texte en français),
// panneau d'affichage, maison du guérisseur (porte qui claque), lame de lumière, épouvantail tranché, muret qui bascule, main d'ombre
// géante, traînée blanche des sauts de lanterne en lanterne, six petits yeux, torche à la main, ombre qui se détache.
import React, {useEffect, useMemo, useRef} from "react";
import {useFrame} from "@react-three/fiber";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Flamme} from "./Decor4";
import {boite, cylindre, ADDITIF} from "./Archi4";
import {alea} from "./Tex4";
import {matLumi, matUni, matJeu, pierre2, PAL, enduit, bois2} from "./Mat4";

const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;

// ---------------------------------------------------------------- textures de papier (canvas, texte lisible)
const cache = new Map<string, THREE.CanvasTexture>();
const papier = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cache.get(cle);
	if (!t) {
		const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
		const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, "#e8d8b0"); f.addColorStop(1, "#d2bd8e"); g.fillStyle = f; g.fillRect(0, 0, w, h);
		const r = alea(w + h);
		for (let i = 0; i < 260; i++) {g.fillStyle = `rgba(110,80,40,${0.02 + r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 14, 0, 7); g.fill();}
		g.strokeStyle = "rgba(90,60,30,0.55)"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
		dessin(g);
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(cle, t);
	}
	return t;
};
const centre = (g: CanvasRenderingContext2D, s: string, y: number, taille: number, couleur = "#2a1a0e", poids = "bold") => {
	g.font = `${poids} ${taille}px Georgia, 'Times New Roman', serif`; g.textAlign = "center"; g.fillStyle = couleur; g.fillText(s, g.canvas.width / 2, y);
};
const texAvis = () => papier("avis", 640, 900, (g) => {
	centre(g, "RECHERCHÉ", 150, 92, "#7a1010");
	g.fillStyle = "#14101a"; // main noire peinte, doigts écartés
	const cx = 320, cy = 470;
	g.beginPath(); g.ellipse(cx, cy + 40, 118, 110, 0, 0, 7); g.fill();
	[[-110, -120, -0.5, 150], [-50, -190, -0.18, 190], [20, -200, 0.05, 200], [88, -170, 0.3, 170], [140, -50, 1.0, 130]].forEach(([dx, dy, rot, long]) => {
		g.save(); g.translate(cx + dx * 0.9, cy + dy * 0.55 + 30); g.rotate(rot as number); g.beginPath(); g.roundRect(-26, -(long as number), 52, long as number, 24); g.fill(); g.restore();
	});
	g.fillStyle = "rgba(20,16,26,0.5)"; for (let i = 0; i < 14; i++) {g.beginPath(); g.arc(cx + (i * 53 % 300) - 150, cy + 150 + (i * 37 % 60), 6 + i % 5 * 3, 0, 7); g.fill();}
	centre(g, "celui qui a éteint", 735, 50); centre(g, "la ville", 790, 54);
	centre(g, "500 PIÈCES D'OR", 858, 46, "#7a1010");
});
const texTournoi = () => papier("tournoi", 640, 900, (g) => {
	centre(g, "TOURNOI", 170, 118, "#1a2a6a"); centre(g, "D'HIVER", 280, 118, "#1a2a6a");
	g.strokeStyle = "#7a1010"; g.lineWidth = 8; g.beginPath(); g.moveTo(90, 322); g.lineTo(550, 322); g.stroke();
	centre(g, "Bats un élève", 430, 66); centre(g, "de l'académie,", 505, 66);
	centre(g, "prends sa place.", 625, 78, "#7a1010");
	g.fillStyle = "#c8202a"; g.beginPath(); g.moveTo(320, 700); g.lineTo(398, 800); g.lineTo(320, 860); g.lineTo(242, 800); g.closePath(); g.fill();
	g.fillStyle = "#f5d060"; g.beginPath(); g.arc(320, 790, 26, 0, 7); g.fill();
});

/** Panneau d'affichage en bois sur deux poteaux, une feuille clouée (`avis` | `tournoi`), qui bat un peu au vent (`vent` 0…1). */
export const PanneauAffiche: React.FC<{p: V3; ry?: number; feuille: "avis" | "tournoi"; t: number; vent?: number; echelle?: number}> = ({p, ry = 0, feuille, t, vent = 0.4, echelle = 1}) => {
	const bois = matUni("#5a3c22", 0.9), fer = matUni("#2a2630", 0.5, 0.7);
	const tex = feuille === "avis" ? texAvis() : texTournoi();
	const geo = useMemo(() => new THREE.PlaneGeometry(2.6, 3.7, 10, 14), []);
	useEffect(() => {
		const pos = geo.getAttribute("position"); const w = 2.6, h = 3.7;
		for (let i = 0; i < pos.count; i++) {
			const x = pos.getX(i), y = pos.getY(i), u = (x + w / 2) / w, v = (h / 2 - y) / h; // u : charnière (clouée en haut), coin bas libre
			const amp = vent * 0.34 * Math.pow(v, 1.4) * (0.4 + 0.6 * u);
			pos.setZ(i, 0.1 + amp * (0.5 + 0.5 * Math.sin(t * 7 - v * 5 + u * 2.5)) + 0.04 * vent * Math.sin(t * 13 + x * 3) * v);
			pos.setY(i, y + vent * 0.05 * Math.pow(v, 2) * Math.sin(t * 7 + 1));
		}
		pos.needsUpdate = true; geo.computeVertexNormals();
	}, [geo, Math.round(t * 30), vent]);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={echelle}>
			{[-1.75, 1.75].map((x) => <mesh key={x} geometry={boite(0.34, 7.4, 0.34)} material={bois} position={[x, 3.7, 0]} castShadow receiveShadow />)}
			<mesh geometry={boite(4.1, 4.5, 0.2)} material={bois} position={[0, 5.0, 0.02]} castShadow receiveShadow />
			<mesh geometry={boite(4.5, 0.3, 0.44)} material={bois} position={[0, 7.4, 0.05]} castShadow />
			<mesh geometry={geo} position={[0, 5.0, 0.22]}><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
			{[[-1.1, 6.7], [1.1, 6.7], [-1.1, 3.4], [1.1, 3.4]].map(([x, y], i) => <mesh key={i} geometry={cylindre(0.08, 0.08, 0.14, 6)} material={fer} position={[x, y, 0.3]} rotation={[Math.PI / 2, 0, 0]} />)}
		</group>
	);
};

// ---------------------------------------------------------------- maison du guérisseur : la porte claque
const texEnseigne = () => papier("guerisseur", 512, 512, (g) => {
	g.fillStyle = "#2c8a48"; g.fillRect(176, 40, 160, 400); g.fillRect(52, 164, 408, 160);
	g.fillStyle = "#e8f0d8"; g.fillRect(212, 76, 88, 328); g.fillRect(88, 200, 336, 88);
	g.fillStyle = "#2c8a48"; g.fillRect(232, 96, 48, 288); g.fillRect(108, 220, 296, 48);
});
const texFiole = () => papier("fiole", 256, 256, (g) => {
	g.fillStyle = "rgba(60,160,90,0.95)"; g.beginPath(); g.moveTo(100, 40); g.lineTo(156, 40); g.lineTo(156, 110); g.quadraticCurveTo(222, 150, 214, 200); g.quadraticCurveTo(206, 236, 128, 236); g.quadraticCurveTo(50, 236, 42, 200); g.quadraticCurveTo(34, 150, 100, 110); g.closePath(); g.fill();
	g.fillStyle = "#6a4020"; g.fillRect(96, 22, 64, 28);
});
/** Façade d'un guérisseur (décor de rue : mur de crépi, toit, enseigne à croix verte et fiole). `porte` : 0 fermée … 1 grande ouverte. */
export const MaisonGuerisseur: React.FC<{p: V3; ry?: number; porte: number; t: number}> = ({p, ry = 0, porte, t}) => {
	const mur = useMemo(() => matJeu("guer-enduit", enduit("guer", "#d8c8a4"), 6), []);
	const bois = matUni("#5a3a20", 0.85), boisSombre = matUni("#3a2414", 0.9), tuiles = matUni("#7a3a28", 0.8), chaux = matUni("#2a1a12", 0.9);
	const ouv = lis(porte) * 1.6;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={boite(12, 8.4, 3)} material={mur} position={[0, 4.2, 0]} castShadow receiveShadow />
			<mesh geometry={boite(12.8, 0.5, 4.2)} material={tuiles} position={[0, 8.6, 0.2]} castShadow />
			<mesh geometry={boite(11.2, 0.45, 3.5)} material={tuiles} position={[0, 9.1, 0.1]} rotation={[0.18, 0, 0]} castShadow />
			{[-4.4, 4.4].map((x) => <mesh key={x} geometry={boite(0.34, 8.4, 0.34)} material={boisSombre} position={[x, 4.2, 1.6]} castShadow />)}
			<mesh geometry={boite(12, 0.34, 0.34)} material={boisSombre} position={[0, 5.9, 1.62]} castShadow />
			{/* encadrement + intérieur sombre de la porte */}
			<mesh geometry={boite(3.4, 5.4, 0.3)} material={boisSombre} position={[0, 2.7, 1.52]} />
			<mesh geometry={boite(2.8, 5.0, 0.1)} material={matUni("#0a0606", 1)} position={[0, 2.5, 1.62]} />
			{/* le vantail, charnière à gauche (x = -1,4) : s'ouvre vers l'extérieur (vers +z), claque en revenant */}
			<group position={[-1.4, 0, 1.7]} rotation={[0, ouv, 0]}>
				<mesh geometry={boite(2.8, 5.0, 0.2)} material={bois} position={[1.4, 2.5, 0.1]} castShadow />
				{[1.0, 2.5, 4.0].map((y) => <mesh key={y} geometry={boite(2.8, 0.16, 0.24)} material={chaux} position={[1.4, y, 0.12]} />)}
				<mesh geometry={cylindre(0.12, 0.12, 0.2, 8)} material={matUni("#c9a14a", 0.3, 0.8)} position={[2.4, 2.4, 0.3]} rotation={[Math.PI / 2, 0, 0]} />
			</group>
			{/* enseigne en potence : croix verte ; fiole sur la fenêtre */}
			<group position={[3.6, 6.5, 2.2]} rotation={[0, 0, Math.sin(t * 2.2) * 0.02]}>
				<mesh geometry={boite(2.4, 0.14, 0.14)} material={chaux} position={[-0.6, 1.0, 0]} />
				<mesh position={[-0.6, -0.2, 0]}><planeGeometry args={[2.2, 2.2]} /><meshStandardMaterial map={texEnseigne()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
			</group>
			<mesh geometry={boite(2.6, 2.6, 0.2)} material={boisSombre} position={[-4.0, 4.0, 1.58]} />
			<mesh position={[-4.0, 4.0, 1.7]}><planeGeometry args={[1.9, 1.9]} /><meshStandardMaterial map={texFiole()} transparent roughness={0.6} /></mesh>
			<mesh geometry={boite(3.2, 0.2, 0.9)} material={boisSombre} position={[-4.0, 2.6, 1.9]} />
			<mesh geometry={boite(5.6, 0.18, 2.2)} material={matUni("#8a2a2a", 0.85)} position={[0, 6.4, 2.6]} rotation={[0.22, 0, 0]} castShadow />
			<mesh geometry={boite(4.6, 0.3, 2.0)} material={matUni("#77705e", 0.9)} position={[0, 0.15, 2.7]} receiveShadow />
		</group>
	);
};

// ---------------------------------------------------------------- lame de lumière
const MAT_LAME_C = matLumi("#ffffff", 3.4), MAT_LAME_M = matLumi("#fff1c4", 1.9), MAT_LAME_B = matLumi("#ffe27a", 1.7);
/** Lame de lumière à facettes : cœur blanc, corps crème, liseré jaune pâle ; `k` 0…1 = longueur déployée ; à poser en `objetD` (le long de l'avant-bras,
 *  -y vers les doigts). `long` en unités. */
export const LameLumiere: React.FC<{k: number; long?: number; t: number; lumiere?: number}> = ({k, long = 4.6, t, lumiere = 14}) => {
	if (k <= 0.01) return null;
	const L = long * k, fr = 1 + 0.03 * Math.sin(t * 40);
	return (
		<group position={[0, -0.45, 0.1]}>
			<group position={[0, -L / 2, 0]} scale={[fr, 1, fr]}>
				<mesh material={MAT_LAME_B} scale={[0.5, L, 0.12]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[0.5, 0.5, 1, 4]} /></mesh>
				<mesh material={MAT_LAME_M} scale={[0.42, L * 0.99, 0.09]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[0.5, 0.5, 1, 4]} /></mesh>
				<mesh material={MAT_LAME_C} scale={[0.17, L * 0.97, 0.06]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[0.5, 0.5, 1, 4]} /></mesh>
			</group>
			<mesh material={MAT_LAME_C} position={[0, -L - 0.12, 0]} scale={[0.5, 0.5, 0.12]} rotation={[Math.PI, Math.PI / 4, 0]}><coneGeometry args={[0.5, 1, 4]} /></mesh>
			<mesh material={MAT_LAME_M} position={[0, 0.12, 0]} scale={[0.7, 0.16, 0.34]}><boxGeometry args={[1, 1, 1]} /></mesh>
			<pointLight position={[0, -L * 0.5, 0.6]} color="#fff0c0" intensity={lumiere * k} distance={14} decay={1.6} />
		</group>
	);
};

// ---------------------------------------------------------------- épouvantail tranché
const texSac = () => papier("sac", 128, 128, (g) => {
	g.fillStyle = "#c8a870"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#3a2410"; g.lineWidth = 5; g.lineCap = "round";
	g.beginPath(); g.moveTo(34, 52); g.lineTo(54, 66); g.moveTo(54, 52); g.lineTo(34, 66); g.moveTo(76, 52); g.lineTo(96, 66); g.moveTo(96, 52); g.lineTo(76, 66);
	g.moveTo(34, 92); g.quadraticCurveTo(64, 104, 96, 90); for (let x = 40; x < 96; x += 14) {g.moveTo(x, 86); g.lineTo(x + 2, 102);} g.stroke();
});
/** Épouvantail : poteau, traverse, sac à tête cousue, chapeau, paille. `cut` 0…1 : le haut glisse le long de la coupe (oblique) et tombe. */
export const Epouvantail: React.FC<{p: V3; ry?: number; cut: number; t: number}> = ({p, ry = 0, cut, t}) => {
	const bois = matUni("#6a4a2a", 0.9), paille = matUni("#d8b84a", 0.9), toile = matUni("#7a6a4a", 0.95, 0, 0, true), chap = matUni("#4a3a2a", 0.9);
	const c = lis(cut), glisse = lis(k01(cut, 0, 0.35)), chute = Math.pow(k01(cut, 0.25, 1), 2);
	const tr = [0.5 * glisse + 1.2 * chute, -0.35 * glisse - 3.6 * chute, 0] as V3; // glisse vers le haut de la pente de coupe puis tombe
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={cylindre(0.2, 0.26, 4.3, 8)} material={bois} position={[0, 2.15, 0]} castShadow />
			<mesh geometry={boite(0.7, 0.18, 0.5)} material={toile} position={[0, 0.9, 0]} />
			<group position={tr} rotation={[0, 0, -0.18 * glisse - 0.5 * chute]}>
				<mesh geometry={cylindre(0.2, 0.2, 2.2, 8)} material={bois} position={[0, 5.3, 0]} castShadow />
				<mesh geometry={boite(4.6, 0.18, 0.18)} material={bois} position={[0, 5.0, 0]} castShadow />
				<mesh geometry={boite(1.5, 2.1, 0.9)} material={toile} position={[0, 4.4, 0]} castShadow />
				{[-2.35, 2.35].map((x) => <mesh key={x} geometry={boite(0.5, 0.35, 0.45)} material={paille} position={[x, 5.0, 0]} />)}
				{[-0.5, 0.5].map((x) => <mesh key={x} geometry={boite(0.1, 0.9, 0.1)} material={paille} position={[x, 3.4, 0.3]} rotation={[0, 0, x * 0.5]} />)}
				<mesh position={[0, 6.15, 0]} castShadow><sphereGeometry args={[0.8, 14, 10]} /><meshStandardMaterial map={texSac()} roughness={0.95} /></mesh>
				<mesh geometry={cylindre(1.3, 1.3, 0.09, 12)} material={chap} position={[0, 6.7, 0]} />
				<mesh position={[0, 7.25, 0]} castShadow><coneGeometry args={[0.72, 1.2, 8]} /><meshStandardMaterial color="#4a3a2a" roughness={0.9} /></mesh>
				{/* tranche nette : liseré clair le long de la coupe */}
				{cut > 0 && <mesh position={[0, 3.35, 0]} rotation={[0, 0, 0.18]} scale={[1.5, 0.04, 0.95]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={new THREE.Color(3, 2.6, 1.8).multiplyScalar(Math.max(0.15, 1 - c))} toneMapped={false} /></mesh>}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- muret de ferme qui bascule
const MURET = (() => {
	const r = alea(17), blocs: {x: number; y: number; w: number; h: number; d: number; vx: number; vy: number; rot: number}[] = [];
	for (let rang = 0; rang < 7; rang++) {
		let x = -4.8 + (rang % 2) * 0.7;
		while (x < 4.8) {const w = 1.5 + r() * 1.1; blocs.push({x: x + w / 2, y: rang * 1.0 + 0.5, w: w - 0.06, h: 0.94, d: 1.4 + r() * 0.3, vx: (r() - 0.5) * 4, vy: r() * 2, rot: (r() - 0.5) * 3}); x += w;}
	}
	return blocs;
})();
/** Vieux mur de pierre : debout (`k` 0) puis bascule autour de son pied (axe x) vers -z/+z selon `sens` ; `k` en radians d'inclinaison (0…~1,5) ;
 *  `eclate` 0…1 : les blocs se détachent et dérivent (retenu en l'air quand `tient`). */
export const Muret: React.FC<{p: V3; ry?: number; incl: number; eclate?: number; t: number}> = ({p, ry = 0, incl, eclate = 0, t}) => {
	const pierre = useMemo(() => matJeu("muret", pierre2("muret", ["#8a7e6c", "#7a6e5e", "#988c78", "#6e6454"], "#3a342c", 6), 5, {relief: 1.2}), []);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<group rotation={[incl, 0, 0]}>
				{MURET.map((b, i) => {
					const e = eclate * eclate;
					return <mesh key={i} geometry={boite(b.w, b.h, b.d)} material={pierre} castShadow receiveShadow
						position={[b.x + b.vx * e * 0.35, b.y + b.vy * e * 0.3 + 0.07 * Math.sin(t * 9 + i) * eclate, 0 + 0.5 * e * Math.sin(i)]} rotation={[b.rot * e * 0.18, b.rot * e * 0.12, b.rot * e * 0.14]} />;
				})}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- traînée blanche des sauts (lanterne à lanterne)
/** Ruban lumineux blanc en zigzag entre `a` et `b` ; `age` en secondes depuis le départ du saut (dure 0,22 s, s'efface sur 0,3 s). */
export const SautBlanc: React.FC<{a: V3; b: V3; age: number; seed?: number}> = ({a, b, age, seed = 1}) => {
	const duree = 0.2, vie = age < 0 ? 0 : 1 - k01(age, duree, duree + 0.35);
	const geo = useMemo(() => {
		const r = alea(seed * 13 + Math.floor(age * 15)), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts: THREE.Vector3[] = [];
		const n = 9, lat = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3(0, 1, 0)).normalize();
		for (let i = 0; i <= n; i++) {const f = i / n, p = A.clone().lerp(B, f), z = Math.sin(f * Math.PI) * 0.9; p.addScaledVector(lat, (r() - 0.5) * z * 1.6); p.y += (r() - 0.5) * z * 1.2; pts.push(p);}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.16, 5, false);
	}, [a[0], a[1], a[2], b[0], b[1], b[2], seed, Math.floor(age * 15)]);
	useEffect(() => () => geo.dispose(), [geo]);
	if (age < 0 || vie <= 0) return null;
	const head = k01(age, 0, duree);
	return <>
		<mesh geometry={geo} renderOrder={6}><meshBasicMaterial color={new THREE.Color(3.4, 3.2, 2.6)} toneMapped={false} transparent opacity={vie} /></mesh>
		<mesh geometry={geo} renderOrder={5} scale={1}><meshBasicMaterial color={new THREE.Color(1.8, 1.5, 0.9)} transparent opacity={0.35 * vie} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>
		<mesh position={[mx(a[0], b[0], head), mx(a[1], b[1], head), mx(a[2], b[2], head)]} renderOrder={7}><sphereGeometry args={[0.5 * vie, 8, 8]} /><meshBasicMaterial color={new THREE.Color(4, 4, 3.4)} toneMapped={false} /></mesh>
	</>;
};

// ---------------------------------------------------------------- torche à la main (gardes)
/** Torche tenue en `objetD` / `objetG` : manche le long des doigts, flamme au bout, lumière orangée (≤ 30 : ne brûle pas un visage). */
export const TorcheMain: React.FC<{t: number; g?: number; lumiere?: number}> = ({t, g = 0, lumiere = 26}) => (
	<group position={[0, -0.2, 0.25]} rotation={[-0.5, 0, 0]}>
		<mesh geometry={cylindre(0.08, 0.1, 2.0, 6)} material={matUni("#5a3a20", 0.9)} position={[0, 0.5, 0]} castShadow />
		<mesh geometry={cylindre(0.2, 0.12, 0.5, 6)} material={matUni("#2a1a10", 0.95)} position={[0, 1.6, 0]} />
		<Flamme p={[0, 2.0, 0]} s={1.5} t={t} g={g} />
		<pointLight position={[0, 2.4, 0.2]} color="#ffa850" intensity={lumiere * (1 + 0.08 * Math.sin(t * 11 + g))} distance={20} decay={1.6} />
	</group>
);

// ---------------------------------------------------------------- six petits yeux dans une ombre
const texOeil = () => {
	let t = cache.get("oeil6");
	if (!t) {
		const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!;
		g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#f4efff"; g.beginPath(); g.moveTo(4, 36); g.quadraticCurveTo(64, -8, 124, 36); g.quadraticCurveTo(64, 70, 4, 36); g.fill();
		g.fillStyle = "#1a0a30"; g.beginPath(); g.ellipse(64, 34, 9, 16, 0, 0, 7); g.fill();
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cache.set("oeil6", t);
	}
	return t;
};
/** Six petits yeux à plat sur le sol (dans une ombre) : `o` 0…1 opacité. Posés autour de `p` (repère local du groupe, y = sol). */
export const SixYeuxSol: React.FC<{p: V3; o: number; s?: number; dir?: number}> = ({p, o, s = 1, dir = 0}) => {
	if (o <= 0.01) return null;
	const place: [number, number, number][] = [[-1.2, -0.3, 1.0], [0, -0.7, 1.35], [1.2, -0.3, 1.0], [-0.6, 0.55, 0.8], [0.6, 0.55, 0.8], [0, 1.2, 0.65]];
	return (
		<group position={[p[0], p[1] + 0.04, p[2]]} rotation={[0, (dir * Math.PI) / 180, 0]}>
			{place.map(([x, z, sc], i) => (
				<mesh key={i} position={[x * s, 0, z * s]} rotation={[-Math.PI / 2, 0, 0]} scale={[s * 0.62 * sc, s * 0.31 * sc * Math.min(1, o * 1.6), 1]} renderOrder={8}>
					<planeGeometry args={[1, 1]} /><meshBasicMaterial map={texOeil()} transparent opacity={o} depthWrite={false} toneMapped={false} color={new THREE.Color(1.6, 1.0, 2.8)} />
				</mesh>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- sans ombre portée
/** Enveloppe qui coupe `castShadow` sur tout ce qu'elle contient (personnage qui ne projette plus d'ombre). */
export const SansOmbre: React.FC<{actif?: boolean; children: React.ReactNode}> = ({actif = true, children}) => {
	const ref = useRef<THREE.Group>(null);
	useFrame(() => {if (actif && ref.current) ref.current.traverse((o) => {if ((o as THREE.Mesh).isMesh) o.castShadow = false;});});
	return <group ref={ref}>{children}</group>;
};

// ---------------------------------------------------------------- main d'ombre géante
const MAT_OMBRE = new THREE.MeshBasicMaterial({color: "#040208", toneMapped: false});
const MAT_LISERE = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.0, 5.0), side: THREE.BackSide, toneMapped: false});
const Bloc: React.FC<{w: number; h: number; d: number; p: V3; r?: V3}> = ({w, h, d, p, r = [0, 0, 0]}) => (
	<group position={p} rotation={r}>
		<mesh geometry={boite(w, h, d)} material={MAT_OMBRE} castShadow />
		<mesh geometry={boite(w, h, d)} material={MAT_LISERE} scale={[1.16, 1.16, 1.16]} />
	</group>
);
/** Main d'ombre géante qui sort du sol : bras vertical enfoui, paume à plat vers le haut, cinq doigts écartés vers -z (vers Milo), liseré violet ;
 *  `k` 0…1 = hauteur de la paume (de -9 à y = 4,9). */
export const MainOmbre: React.FC<{p: V3; k: number; t: number}> = ({p, k, t}) => {
	if (k <= 0.01) return null;
	const y = mx(-9, 1.4, k) + 0.05 * Math.sin(t * 40) * (k > 0.95 ? 1 : 0);
	const doigts: [number, number, number][] = [[-1.35, 2.7, 0.14], [-0.45, 3.2, 0.04], [0.45, 3.0, -0.04], [1.3, 2.3, -0.14]];
	return (
		<group position={[p[0], y, p[2]]}>
			<mesh geometry={cylindre(0.8, 1.0, 18, 8)} material={MAT_OMBRE} position={[0, -9.9, 0]} />
			<mesh geometry={cylindre(0.92, 1.12, 18, 8)} material={MAT_LISERE} position={[0, -9.9, 0]} />
			<group rotation={[Math.PI / 2, 0, 0]}>
				<Bloc w={3.5} h={0.8} d={3.4} p={[0, 0, 0]} />
				{doigts.map(([x, l, r], i) => (
					<group key={i} position={[x, 0, -1.7]} rotation={[0, r, 0]}>
						<Bloc w={0.78} h={0.6} d={l * 0.55} p={[0, 0, -l * 0.275]} />
						<group position={[0, 0, -l * 0.55]} rotation={[0.2, 0, 0]}><Bloc w={0.7} h={0.55} d={l * 0.5} p={[0, 0, -l * 0.25]} /></group>
					</group>
				))}
				<group position={[1.9, 0, -0.4]} rotation={[0, -0.9, 0]}><Bloc w={0.9} h={0.65} d={1.5} p={[0, 0, -0.7]} /><group position={[0, 0, -1.5]} rotation={[0.3, 0, 0]}><Bloc w={0.8} h={0.6} d={1.2} p={[0, 0, -0.55]} /></group></group>
			</group>
		</group>
	);
};
/** Rend en ombre portée bleutée translucide (au lieu du noir plein) tout ce qu'elle contient : une ombre posée à plat sur la piste. */
const MAT_OMBRE_BLEUE = new THREE.MeshBasicMaterial({color: "#0a1440", transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false});
export const OmbreBleue: React.FC<{children: React.ReactNode}> = ({children}) => {
	const ref = useRef<THREE.Group>(null);
	useFrame(() => {if (ref.current) ref.current.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh && m.material !== MAT_OMBRE_BLEUE) {m.material = MAT_OMBRE_BLEUE; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3;}});});
	return <group ref={ref}>{children}</group>;
};
