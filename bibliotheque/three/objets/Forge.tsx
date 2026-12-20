// Outils de forge génériques (kit cubique t4) : enclume sur billot (option dorée à la peinture), marteau, pinces, soufflet,
// bac de trempe (vapeur), pot de peinture et pinceau. Faits pour la forge de « La lame rouge » (Anime Cube, 20/12/2026),
// réutilisables pour tout atelier, forge ou chantier. Aucune dépendance à un fichier de chaîne : three + react seulement.
// Unités du monde t4 (un personnage fait ~5 de haut, taille à ~2,3). Facettes nettes, matières mates, textures peintes en canvas.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};
const std = (k: string, color: string, roughness = 0.6, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
	memoM(`std-${k}-${color}-${roughness}-${metalness}`, () => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o}));
const toile = (k: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!, alea(k.length * 131 + w));
	const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

// ---------------------------------------------------------------- matières
/** Fer forgé : gris-bleu sombre martelé (taches, coups de marteau), rugueux. */
const texFer = () => toile("fer-forge", 256, 256, (g, r) => {
	g.fillStyle = "#3a3a42"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 260; i++) {const x = r() * 256, y = r() * 256, s = 4 + r() * 16; g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.03 + r() * 0.05})` : `rgba(0,0,0,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill();}
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(120,60,30,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 4 + r() * 8, r() * 3, 0, 7); g.fill();}
});
const matFer = () => memoM("fer-forge", () => new THREE.MeshStandardMaterial({map: texFer(), color: "#ffffff", roughness: 0.55, metalness: 0.55}));
/** Table polie de l'enclume : acier plus clair, rayures. */
const matTable = () => memoM("table-enclume", () => new THREE.MeshStandardMaterial({map: toile("table-enclume", 256, 64, (g, r) => {
	g.fillStyle = "#7a7c86"; g.fillRect(0, 0, 256, 64);
	for (let i = 0; i < 90; i++) {g.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`; g.lineWidth = 0.6 + r(); const x = r() * 256, y = r() * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 6); g.stroke();}
	for (let i = 0; i < 30; i++) {g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`; g.fillRect(r() * 256, r() * 64, 2 + r() * 5, 1 + r() * 3);}
}), roughness: 0.32, metalness: 0.7}));
/** Bois de billot : écorce (côtés) et cernes (dessus). */
const matEcorce = () => memoM("ecorce", () => new THREE.MeshStandardMaterial({map: toile("ecorce", 256, 256, (g, r) => {
	g.fillStyle = "#3e2a1c"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 40; i++) {const x = r() * 256; g.fillStyle = `rgba(${20 + r() * 30},${12 + r() * 16},8,${0.5 + r() * 0.4})`; g.fillRect(x, 0, 2 + r() * 7, 256);}
	for (let i = 0; i < 120; i++) {g.fillStyle = `rgba(110,80,50,${0.15 + r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 6 + r() * 30);}
}), roughness: 0.95}));
const matCernes = () => memoM("cernes", () => new THREE.MeshStandardMaterial({map: toile("cernes", 256, 256, (g, r) => {
	g.fillStyle = "#a07a50"; g.fillRect(0, 0, 256, 256);
	for (let k = 0; k < 16; k++) {g.strokeStyle = `rgba(70,40,20,${0.25 + r() * 0.25})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.ellipse(128 + (r() - 0.5) * 6, 128 + (r() - 0.5) * 6, 8 + k * 7.5, 7 + k * 7.6, 0, 0, 7); g.stroke();}
	for (let i = 0; i < 6; i++) {g.strokeStyle = "rgba(40,20,10,0.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 128); const a = r() * 6.28; g.lineTo(128 + Math.cos(a) * (40 + r() * 80), 128 + Math.sin(a) * (40 + r() * 80)); g.stroke();}
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(20,10,5,${0.2 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); g.fill();} // brûlures
}), roughness: 0.9}));
const matBoisFonce = () => std("bois-fonce", "#5a3a24", 0.85);
const matCuir = () => std("cuir", "#6a3a22", 0.8);
const matLaiton = () => std("laiton", "#b88a3a", 0.35, 0.75);

/** Peinture d'or « faite main » : or mat un peu trop brillant, coups de pinceau, manques, coulures (map + carte de couverture). */
const texOrPeint = () => toile("or-peint", 512, 512, (g, r) => {
	g.fillStyle = "#e0a832"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 260; i++) {const x = r() * 512, y = r() * 512, w = 30 + r() * 90; g.strokeStyle = r() < 0.5 ? `rgba(255,236,150,${0.15 + r() * 0.25})` : `rgba(150,90,10,${0.12 + r() * 0.2})`; g.lineWidth = 3 + r() * 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + (r() - 0.5) * 14, x + w, y + (r() - 0.5) * 8); g.stroke();}
	for (let i = 0; i < 50; i++) {const x = r() * 512, y = r() * 400, l = 20 + r() * 90; const d = g.createLinearGradient(0, y, 0, y + l); d.addColorStop(0, "rgba(255,220,110,0.5)"); d.addColorStop(1, "rgba(190,120,20,0.9)"); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, 5 + r() * 6, l, 4); g.fill(); g.beginPath(); g.ellipse(x + 5, y + l, 6, 7, 0, 0, 7); g.fill();}
});
/** Carte de couverture (canal vert) : taches dont la valeur = seuil d'apparition ; `alphaTest` = 1 − `dore` → la peinture gagne par taches. */
const texCouverture = () => toile("couverture-or", 256, 256, (g, r) => {
	g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 520; i++) {const v = Math.floor(40 + r() * 215); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 26, 8 + r() * 18, r() * 3, 0, 7); g.fill();}
}, false);
const matOrPeint = () => memoM("or-peint", () => {
	const m = new THREE.MeshStandardMaterial({map: texOrPeint(), alphaMap: texCouverture(), alphaTest: 0.5, color: "#ffffff", roughness: 0.45, metalness: 0.35, emissive: "#ffb830", emissiveIntensity: 0.12, polygonOffset: true, polygonOffsetFactor: -2});
	return m;
});

// ---------------------------------------------------------------- enclume
const geoCorpsEnclume = () => memo("enclume-corps", () => {
	// profil de côté (x le long de l'enclume, y en haut) : pieds évasés, taille cintrée, table ; la bigorne est un cône à part
	const s = new THREE.Shape();
	s.moveTo(-1.0, 0); s.lineTo(1.0, 0); s.lineTo(0.95, 0.12); s.lineTo(0.55, 0.22); s.quadraticCurveTo(0.42, 0.42, 0.62, 0.66);
	s.lineTo(0.95, 0.68); s.lineTo(0.95, 0.98); s.lineTo(-1.12, 0.98); s.lineTo(-1.12, 0.74); s.lineTo(-0.66, 0.66);
	s.quadraticCurveTo(-0.42, 0.42, -0.55, 0.22); s.lineTo(-0.95, 0.12); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.78, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 1, curveSegments: 6});
	g.translate(0, 0, -0.39); return g;
});
const geoBigorne = () => memo("enclume-bigorne", () => {
	// cône couché vers +x, dessous bombé : profil tourné, aplati en y
	const pts = [[0, 0.001], [0.12, 0.33], [0.45, 0.31], [0.8, 0.23], [1.05, 0.12], [1.2, 0.001]].map(([x, r]) => new THREE.Vector2(r, x));
	const g = new THREE.LatheGeometry(pts, 10); g.rotateZ(-Math.PI / 2); g.scale(1, 0.9, 1.1); return g;
});
/** @brique objets — enclume de forgeron (corps à pieds évasés, table polie, bigorne, trou carré) sur son billot de bois (écorce, cernes brûlés) ; origine au sol, enclume le long de x (bigorne vers +x), table à y ≈ 2,3 avec le billot (`billot` false : enclume seule, table à y 0,98) ; `dore` 0…1 = recouverte de peinture d'or faite main par taches (coulures sur le billot et au sol à 1) */
export const Enclume: React.FC<{billot?: boolean; dore?: number; s?: number}> = ({billot = true, dore = 0, s = 1}) => {
	const yb = billot ? 1.32 : 0;
	const or = matOrPeint();
	const d = Math.max(0, Math.min(1, dore));
	const cache = (m: THREE.Material) => (d > 0.002 ? m : null);
	or.alphaTest = Math.max(0.002, 1 - d);
	const coulures = useMemo(() => {const r = alea(17); return Array.from({length: 9}, (_, i) => ({x: -0.9 + i * 0.24 + (r() - 0.5) * 0.08, z: r() < 0.5 ? 0.41 : -0.41, l: 0.15 + r() * 0.35, w: 0.05 + r() * 0.05, seuil: 0.35 + r() * 0.6}));}, []);
	return (
		<group scale={s}>
			{billot && <group>
				<mesh material={[matEcorce(), matCernes(), matCernes()]} castShadow receiveShadow position={[0, yb / 2, 0]}><cylinderGeometry args={[0.78, 0.9, yb, 11]} /></mesh>
				{[0, 1, 2, 3].map((k) => <mesh key={k} material={matEcorce()} position={[Math.cos(k * 1.6 + 0.3) * 0.86, 0.12, Math.sin(k * 1.6 + 0.3) * 0.86]} rotation={[0, -k * 1.6, 0.5]} scale={[0.22, 0.3, 0.2]} castShadow><boxGeometry args={[1, 1, 1]} /></mesh>)}
			</group>}
			<group position={[0, yb, 0]}>
				<mesh geometry={geoCorpsEnclume()} material={matFer()} castShadow receiveShadow />
				<mesh geometry={geoBigorne()} material={matFer()} position={[0.93, 0.82, 0]} castShadow />
				<mesh material={matTable()} position={[-0.08, 1.0, 0]} receiveShadow><boxGeometry args={[2.06, 0.04, 0.8]} /></mesh>
				<mesh material={std("trou", "#0a0a0c", 0.9)} position={[-0.85, 1.025, 0.12]}><boxGeometry args={[0.13, 0.01, 0.13]} /></mesh>
				<mesh material={std("trou", "#0a0a0c", 0.9)} position={[-0.6, 1.025, -0.15]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 10]} /></mesh>
				{/* peinture d'or : mêmes formes, à peine gonflées, couverture par taches */}
				{cache(or) && <>
					<mesh geometry={geoCorpsEnclume()} material={or} scale={[1.006, 1.006, 1.02]} position={[0, -0.003, 0]} />
					<mesh geometry={geoBigorne()} material={or} position={[0.93, 0.82, 0]} scale={1.03} />
					<mesh material={or} position={[-0.08, 1.006, 0]}><boxGeometry args={[2.07, 0.045, 0.81]} /></mesh>
					{coulures.map((c, i) => d > c.seuil && <mesh key={i} material={matOrGoutte()} position={[c.x, 0.98 - c.l / 2 - 0.05, c.z * 1.06]} scale={[c.w, c.l * Math.min(1, (d - c.seuil) * 4), c.w * 0.6]}><capsuleGeometry args={[0.5, 1, 3, 6]} /></mesh>)}
				</>}
			</group>
			{billot && d > 0.6 && <>
				{[[0.62, 0.9, 0.5], [-0.5, 0.7, 0.66], [0.2, 1.1, -0.78]].map(([x, y, z], i) => <mesh key={i} material={matOrGoutte()} position={[x, y, z]} scale={[0.07, 0.4 * (d - 0.6) * 2.5, 0.05]}><capsuleGeometry args={[0.5, 1, 3, 6]} /></mesh>)}
				{[[1.1, 0.4], [-0.6, 1.2], [0.3, -1.25], [-1.3, -0.4]].map(([x, z], i) => <mesh key={"f" + i} material={matOrGoutte()} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, i]} scale={[0.22 + 0.1 * i, 0.16 + 0.05 * i, 1]}><circleGeometry args={[1, 12]} /></mesh>)}
			</>}
		</group>
	);
};
const matOrGoutte = () => memoM("or-goutte", () => new THREE.MeshStandardMaterial({color: "#e8ae36", roughness: 0.35, metalness: 0.4, emissive: "#ffb830", emissiveIntensity: 0.15}));

// ---------------------------------------------------------------- marteau, pinces
/** @brique objets — marteau de forgeron (tête de fer à panne, manche de bois) ; origine = prise (bas du manche), manche le long de +y, tête à y ≈ 1,45, panne vers +x ; dans une main (`objetD` t4) : rotation x de 90° (manche perpendiculaire à l'avant-bras) ; `long` × */
export const Marteau: React.FC<{long?: number}> = ({long = 1}) => (
	<group>
		<mesh material={matBoisFonce()} position={[0, 0.75 * long, 0]} castShadow><cylinderGeometry args={[0.07, 0.085, 1.6 * long, 7]} /></mesh>
		<group position={[0, 1.45 * long, 0]}>
			<mesh material={matFer()} castShadow><boxGeometry args={[0.62, 0.28, 0.28]} /></mesh>
			<mesh material={matFer()} position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.16, 0.15, 0.16, 8]} /></mesh>
			<mesh material={matFer()} position={[0.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.35]} castShadow><cylinderGeometry args={[0.03, 0.15, 0.24, 4]} /></mesh>
		</group>
	</group>
);
/** @brique objets — pinces de forgeron (deux longs bras de fer rivés, mâchoires courbes) ; origine = bout des poignées, bras le long de +y, mâchoires à y ≈ 2 ; `ouvert` 0…1 ; `prise` = objet tenu entre les mâchoires (repère des mâchoires) */
export const Pinces: React.FC<{ouvert?: number; long?: number; prise?: React.ReactNode}> = ({ouvert = 0, long = 1, prise}) => {
	const a = ouvert * 0.16, L = 1.6 * long;
	return (
		<group>
			{[-1, 1].map((c) => <group key={c} position={[0, L, 0]} rotation={[0, 0, c * a]}>
				<mesh material={matFer()} position={[c * 0.04, -L / 2, 0]} castShadow><boxGeometry args={[0.06, L, 0.06]} /></mesh>
				<mesh material={matFer()} position={[c * 0.07, 0.2, 0]} rotation={[0, 0, -c * 0.35]} castShadow><boxGeometry args={[0.07, 0.42, 0.1]} /></mesh>
				<mesh material={matFer()} position={[c * 0.03, 0.42, 0]} rotation={[0, 0, c * 0.5]} castShadow><boxGeometry args={[0.06, 0.12, 0.14]} /></mesh>
			</group>)}
			<mesh material={matLaiton()} position={[0, L, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.12, 8]} /></mesh>
			{prise && <group position={[0, L + 0.45, 0]}>{prise}</group>}
		</group>
	);
};

// ---------------------------------------------------------------- soufflet
const geoPlanche = () => memo("soufflet-planche", () => {
	const s = new THREE.Shape(); s.moveTo(0, -0.18); s.quadraticCurveTo(0.9, -0.95, 2.1, -0.7); s.quadraticCurveTo(2.6, 0, 2.1, 0.7); s.quadraticCurveTo(0.9, 0.95, 0, 0.18); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.08, bevelEnabled: false, curveSegments: 10}); g.rotateX(Math.PI / 2); return g;
});
/** @brique objets — grand soufflet de forge (deux planches en poire, poche de cuir plissée, buse de fer, poignées) ; couché à plat, buse à l'origine vers −x, corps vers +x (~2,6 × 1,9) ; `souffle` 0…1 (0 = ouvert et gonflé, 1 = écrasé), `t` inutile (animer `souffle`) */
export const Soufflet: React.FC<{souffle?: number}> = ({souffle = 0}) => {
	const ouv = 0.75 * (1 - souffle) + 0.08, ang = Math.atan2(ouv, 2.2);
	const plis = useMemo(() => {
		// poche de cuir : anneaux plissés entre les planches, du bec (étroit) au fond (large)
		const g = new THREE.BufferGeometry(), N = 22, M = 14, pos: number[] = [];
		const pt = (i: number, j: number) => {
			const u = i / N, x = 0.1 + u * 2.15, w = (0.2 + 0.78 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)) * (u > 0.92 ? 1 - (u - 0.92) * 6 : 1);
			const v = j / M, h = v, pl = (j % 2 ? 1 : 0.86); return [x, h, w * pl];
		};
		for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const sgn of [-1, 1]) {
			const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
			const q = (p: number[]) => [p[0], p[1], p[2] * sgn];
			for (const p of [a, b, c, a, c, d]) pos.push(...q(p));
		}
		g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
	}, []);
	return (
		<group>
			{/* planche du bas fixe, planche du haut qui pivote autour du bec */}
			<mesh geometry={geoPlanche()} material={matBoisFonce()} position={[0.1, 0.08, 0]} castShadow receiveShadow />
			<group rotation={[0, 0, ang]}>
				<mesh geometry={geoPlanche()} material={matBoisFonce()} position={[0.1, 0.16, 0]} castShadow />
				<mesh material={matBoisFonce()} position={[2.75, 0.2, 0]} castShadow><boxGeometry args={[0.6, 0.12, 0.18]} /></mesh>
				{[0.7, 1.4].map((x) => <mesh key={x} material={matLaiton()} position={[x, 0.2, 0]}><boxGeometry args={[0.06, 0.03, 1.2]} /></mesh>)}
			</group>
			<mesh geometry={plis} material={matCuir()} scale={[1, Math.tan(ang) * 1.05, 1]} position={[0.05, 0.1, 0]} castShadow />
			<mesh material={matBoisFonce()} position={[2.75, 0.04, 0]} castShadow><boxGeometry args={[0.6, 0.1, 0.18]} /></mesh>
			<mesh material={matFer()} position={[-0.25, 0.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.06, 0.13, 0.6, 8]} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- bac de trempe
/** @brique objets — bac de trempe (demi-tonneau cerclé de fer, eau sombre qui miroite) avec vapeur qui monte (sprites doux) ; origine au sol, rayon ~0,95, haut 1,3 ; `vapeur` 0…1, `t` (s) ; `bouillon` 0…1 = remous et grosse bouffée (lame qu'on y plonge) */
export const BacTrempe: React.FC<{t?: number; vapeur?: number; bouillon?: number; r?: number}> = ({t = 0, vapeur = 0.5, bouillon = 0, r = 0.95}) => {
	const douves = useMemo(() => toile("douves", 256, 128, (g, rr) => {
		for (let i = 0; i < 16; i++) {g.fillStyle = `rgb(${80 + rr() * 30},${52 + rr() * 18},${30 + rr() * 10})`; g.fillRect(i * 16, 0, 16, 128); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(i * 16, 0, 2, 128);}
		for (let i = 0; i < 300; i++) {g.fillStyle = `rgba(0,0,0,${rr() * 0.15})`; g.fillRect(rr() * 256, rr() * 128, 1, 4 + rr() * 10);}
	}), []);
	const bois = memoM("douves", () => new THREE.MeshStandardMaterial({map: douves, roughness: 0.85}));
	const eau = memoM("eau-trempe", () => new THREE.MeshStandardMaterial({color: "#141c22", roughness: 0.08, metalness: 0.6}));
	const vap = useMemo(() => {const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "rgba(255,255,255,0.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);}, []);
	const bouf = useMemo(() => {const rr = alea(5); return Array.from({length: 14}, () => ({x: (rr() - 0.5) * r, z: (rr() - 0.5) * r, per: 2.4 + rr() * 1.6, ph: rr(), s: 0.6 + rr() * 0.6}));}, [r]);
	const H = 1.3;
	return (
		<group>
			<mesh material={bois} position={[0, H / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 0.9, H, 16, 1, true]} /></mesh>
			<mesh material={bois} position={[0, H / 2, 0]} scale={[0.93, 1, 0.93]}><cylinderGeometry args={[r, r * 0.9, H, 16, 1, true]} /></mesh>
			<mesh material={matBoisFonce()} position={[0, H - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r * 0.92, r, 24]} /></mesh>
			{[0.18, H - 0.22].map((y) => <mesh key={y} material={matFer()} position={[0, y, 0]}><cylinderGeometry args={[r * (1 - 0.1 * (1 - y / H)) + 0.03, r * (1 - 0.1 * (1 - y / H)) + 0.03, 0.12, 16, 1, true]} /></mesh>)}
			<mesh material={eau} position={[0, H - 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1]}><circleGeometry args={[r * 0.92, 20]} /></mesh>
			{bouillon > 0 && [0, 1, 2].map((k) => <mesh key={k} material={matEauClaire()} position={[(k - 1) * 0.25, H - 0.17, Math.sin(k) * 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + bouillon * (0.2 + 0.1 * Math.sin(t * 20 + k * 2))}><ringGeometry args={[0.7, 1, 16]} /></mesh>)}
			{(vapeur > 0 || bouillon > 0) && bouf.map((b, i) => {
				const u = ((t / b.per + b.ph) % 1), k = vapeur * 0.5 + bouillon;
				return <sprite key={i} position={[b.x + Math.sin(t * 0.7 + i) * 0.2 * u, H + u * (2.2 + bouillon * 2), b.z]} scale={[b.s * (0.6 + u * 1.6) * (1 + bouillon), b.s * (0.6 + u * 1.6) * (1 + bouillon), 1]}>
					<spriteMaterial map={vap} color="#e8eef4" transparent opacity={Math.min(0.45, k * 0.35) * Math.sin(Math.PI * u)} depthWrite={false} />
				</sprite>;
			})}
		</group>
	);
};
const matEauClaire = () => memoM("eau-claire", () => new THREE.MeshBasicMaterial({color: "#9ab8c8", transparent: true, opacity: 0.5, side: THREE.DoubleSide}));

// ---------------------------------------------------------------- peinture
/** @brique objets — pot de peinture en terre (anse de fil de fer, peinture qui a coulé sur les flancs) ; origine au sol, rayon 0,32 × `s`, haut 0,5 × `s` ; `c` = couleur de la peinture (or par défaut), `plein` 0…1 */
export const PotPeinture: React.FC<{c?: string; s?: number; plein?: number}> = ({c = "#e8ae36", s = 1, plein = 0.8}) => {
	const peint = std(`peint-${c}`, c, 0.4, c === "#e8ae36" ? 0.35 : 0, {emissive: c, emissiveIntensity: 0.08});
	const coul = useMemo(() => {const r = alea(c.length + 3); return Array.from({length: 5}, () => ({a: r() * 6.28, l: 0.12 + r() * 0.25}));}, [c]);
	return (
		<group scale={s}>
			<mesh material={std("terre-pot", "#8a5a3a", 0.85)} position={[0, 0.25, 0]} castShadow receiveShadow><cylinderGeometry args={[0.32, 0.27, 0.5, 12, 1, true]} /></mesh>
			<mesh material={std("terre-pot-int", "#4a2a1a", 0.9)} position={[0, 0.25, 0]} scale={[0.92, 1, 0.92]}><cylinderGeometry args={[0.32, 0.27, 0.5, 12, 1, true]} /></mesh>
			<mesh material={std("terre-pot", "#8a5a3a", 0.85)} position={[0, 0.01, 0]}><cylinderGeometry args={[0.27, 0.27, 0.02, 12]} /></mesh>
			<mesh material={peint} position={[0, 0.03 + 0.44 * plein, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.28 + 0.03 * plein, 14]} /></mesh>
			<mesh material={peint} position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.29, 0.335, 14]} /></mesh>
			{coul.map((q, i) => <mesh key={i} material={peint} position={[Math.cos(q.a) * 0.315, 0.5 - q.l / 2, Math.sin(q.a) * 0.315]} rotation={[0, -q.a, 0]} scale={[0.02, q.l, 0.05]}><capsuleGeometry args={[0.5, 1, 3, 6]} /></mesh>)}
			<mesh material={matFer()} position={[0, 0.5, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.33, 0.012, 4, 16, Math.PI]} /></mesh>
		</group>
	);
};
/** @brique objets — pinceau plat (manche de bois, virole de laiton, soies dont le bout est trempé dans `c`) ; origine = bout du manche, soies vers +y (~0,9 de long × `s`) ; `c` null = soies propres */
export const Pinceau: React.FC<{c?: string | null; s?: number}> = ({c = "#e8ae36", s = 1}) => (
	<group scale={s}>
		<mesh material={matBoisFonce()} position={[0, 0.27, 0]} castShadow><cylinderGeometry args={[0.03, 0.04, 0.55, 6]} /></mesh>
		<mesh material={matLaiton()} position={[0, 0.6, 0]}><boxGeometry args={[0.13, 0.12, 0.05]} /></mesh>
		<mesh material={std("soies", "#d8c8a0", 0.95)} position={[0, 0.7, 0]}><boxGeometry args={[0.12, 0.1, 0.045]} /></mesh>
		<mesh material={c ? std(`peint-${c}`, c, 0.4, 0.3, {emissive: c, emissiveIntensity: 0.08}) : std("soies", "#d8c8a0", 0.95)} position={[0, 0.8, 0]} scale={[1, 1, 1]}><boxGeometry args={[0.125, 0.12, 0.04]} /></mesh>
	</group>
);

// ---------------------------------------------------------------- râtelier mural
/** @brique objets — râtelier mural d'outils (planche de bois et chevilles) avec marteaux et pinces pendus ; à plaquer contre un mur, avant +z, origine = milieu de la planche (~3 de large) */
export const RatelierOutils: React.FC<{n?: number}> = ({n = 5}) => (
	<group>
		<mesh material={matBoisFonce()} castShadow receiveShadow><boxGeometry args={[3.2, 0.3, 0.14]} /></mesh>
		{Array.from({length: n}, (_, i) => {
			const x = -1.3 + (i * 2.6) / Math.max(1, n - 1);
			return <group key={i} position={[x, 0, 0.18]}>
				<mesh material={matBoisFonce()} position={[0, 0.02, -0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.22, 6]} /></mesh>
				<group position={[0, -0.05, 0.04]} rotation={[0, 0, Math.PI + (i % 2 ? 0.05 : -0.04)]}>
					{i % 2 === 0 ? <Marteau long={0.7 + (i % 3) * 0.12} /> : <Pinces long={0.65} ouvert={0.2} />}
				</group>
			</group>;
		})}
	</group>
);
