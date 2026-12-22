// Mobilier d'école et de jardin génériques (kit cubique t4) : pupitre à chaise, banc, table de jardin. Faits pour « Le Roi Démon »
// (Anime Cube, a52, 21/12/2026), réutilisables pour toute classe, cantine, cour ou parc. Aucune dépendance à un fichier de chaîne :
// three + react seulement. Unités du monde t4 (un personnage de taille 1 fait ~5 de haut ; `pose("assis")` posée à y 0 a l'assise à 1,42).
// Bois peint en canvas (fil, nœuds, chants plus clairs), jamais d'aplat.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Boîte à UV en unités (le grain du bois garde son échelle quelle que soit la pièce). */
const boite = (w: number, h: number, d: number) => memo(`b${w},${h},${d}`, () => {
	const g = new THREE.BoxGeometry(w, h, d), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	const t = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
	for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {const k = f * 4 + i; uv.setXY(k, uv.getX(k) * t[f][0], uv.getY(k) * t[f][1]);}
	return g;
});
const cacheM = new Map<string, THREE.Material>();
const memoM = (k: string, f: () => THREE.Material) => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m;};
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};
const nuance = (c: string, k: number) => {const q = new THREE.Color(c); q.multiplyScalar(k); return "#" + q.getHexString();};

/** Bois : planches dans le sens de u, fil ondulé, nœuds, joints sombres ; `tuile` = taille d'une répétition en unités. */
const texBois = (teinte: string, planches: number, graine: number) => {
	const S = 512, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!, r = alea(graine);
	const H = S / planches;
	for (let p = 0; p < planches; p++) {
		const base = nuance(teinte, 0.88 + r() * 0.24); g.fillStyle = base; g.fillRect(0, p * H, S, H);
		for (let i = 0; i < 26; i++) {
			const y0 = p * H + r() * H, a = 1 + r() * 3, f = 0.004 + r() * 0.01, ph = r() * 6;
			g.strokeStyle = r() < 0.5 ? `rgba(255,236,200,${0.06 + r() * 0.08})` : `rgba(50,24,8,${0.08 + r() * 0.12})`; g.lineWidth = 0.8 + r() * 1.6;
			g.beginPath(); for (let x = 0; x <= S; x += 8) {const y = y0 + Math.sin(x * f + ph) * a; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);} g.stroke();
		}
		if (r() < 0.6) {const x = r() * S, y = p * H + H * (0.3 + r() * 0.4); g.fillStyle = "rgba(60,30,10,0.35)"; g.beginPath(); g.ellipse(x, y, 7 + r() * 6, 4 + r() * 3, 0, 0, 7); g.fill();}
		g.fillStyle = "rgba(30,14,4,0.55)"; g.fillRect(0, p * H, S, 2);
	}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
const matBois = (teinte: string, tuile = 2, planches = 5) => memoM(`bois-${teinte}-${tuile}-${planches}`, () => {const t = texBois(teinte, planches, teinte.length * 7 + planches); t.repeat.set(1 / tuile, 1 / tuile); return new THREE.MeshStandardMaterial({map: t, roughness: 0.62});});
const matFer = () => memoM("fer-ecole", () => new THREE.MeshStandardMaterial({color: "#2a2a30", roughness: 0.45, metalness: 0.6}));
const matLaiton = () => memoM("laiton-ecole", () => new THREE.MeshStandardMaterial({color: "#d8a840", roughness: 0.32, metalness: 0.55, emissive: "#3a2600", emissiveIntensity: 0.35}));
/** Pierre de banc : grain clair, mouchetures, arêtes plus claires (texture). */
const matPierreBanc = (teinte: string) => memoM(`pierre-banc-${teinte}`, () => {
	const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!, r = alea(91);
	g.fillStyle = teinte; g.fillRect(0, 0, S, S);
	for (let i = 0; i < 3000; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,250,235,${0.05 + r() * 0.1})` : `rgba(60,48,30,${0.05 + r() * 0.1})`; g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3);}
	for (let i = 0; i < 18; i++) {g.fillStyle = `rgba(80,60,40,${0.04 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); g.fill();}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.9});
});
/** Page de livre / cahier : lignes d'écriture grisées (illisibles de loin), marge rouge. */
const matPage = (lignes: boolean) => memoM(`page-${lignes}`, () => {
	const c = document.createElement("canvas"); c.width = 128; c.height = 160; const g = c.getContext("2d")!, r = alea(5);
	g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 128, 160);
	if (lignes) {g.strokeStyle = "rgba(90,120,170,0.35)"; for (let y = 18; y < 160; y += 9) {g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();} g.strokeStyle = "rgba(200,60,60,0.5)"; g.beginPath(); g.moveTo(16, 0); g.lineTo(16, 160); g.stroke();}
	g.fillStyle = "rgba(40,40,60,0.55)"; for (let y = 22; y < 150; y += 9) {let x = 20; while (x < 116) {const w = 4 + r() * 14; g.fillRect(x, y - 3, Math.min(w, 118 - x), 2); x += w + 3;}}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});
});

/** @brique objets — place assise d'un `Pupitre` (repère du pupitre) : `pos` de Perso4 en pose `assis` (y 0), lacet 180 */
export const ASSISE_PUPITRE: V3 = [0, 0, 1.45];
/** @brique objets — pupitre d'écolier en bois (plateau 2,8 × 1,6 à y 2,42, joues pleines, tablette à livres, panneau de façade, plaque de laiton) et sa chaise (assise 1,42, dossier à barreaux) ; origine au sol au centre du plateau, l'élève est du côté +z et regarde −z (place : `ASSISE_PUPITRE`) ; `bois` teinte, `chaise` (bool), `recul` = chaise reculée (unités), `objets` : "livre" | "cahier" | "encrier" | "rien" (combinables), `plaque` = couleur de la plaque (null = sans), `bureau` (false = la chaise seule, pour la poser à une autre échelle que le bureau) */
export const Pupitre: React.FC<{p?: V3; ry?: number; bois?: string; chaise?: boolean; recul?: number; objets?: ("livre" | "cahier" | "encrier")[]; plaque?: string | null; graine?: number; bureau?: boolean}> = ({p = [0, 0, 0], ry = 0, bois = "#b07a44", chaise = true, recul = 0, objets = ["cahier"], plaque = "#d8a840", graine = 0, bureau = true}) => {
	const M = useMemo(() => ({b: matBois(bois, 2.2), f: matBois(nuance(bois, 0.62), 1.6, 3), chant: matBois(nuance(bois, 1.18), 1.2, 2), fer: matFer(), laiton: matLaiton(), page: matPage(true), livre: matPage(false)}), [bois]);
	const L = useMemo(() => {
		const r = alea(graine * 13 + 3);
		return {livreC: ["#7a1e2a", "#1e3a6a", "#2a5a32", "#6a4a1e"][Math.floor(r() * 4)], rot: (r() - 0.5) * 0.4, dx: (r() - 0.5) * 0.6};
	}, [graine]);
	const Y = 2.42;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{/* plateau légèrement incliné vers l'élève, chant clair */}
			{bureau && <group position={[0, Y, 0]} rotation={[0.05, 0, 0]}>
				<mesh geometry={boite(2.8, 0.12, 1.6)} material={M.b} castShadow receiveShadow />
				<mesh geometry={boite(2.86, 0.06, 0.08)} material={M.chant} position={[0, 0.02, 0.81]} />
				{/* rainure à crayons */}
				<mesh geometry={boite(1.6, 0.03, 0.12)} material={M.f} position={[0, 0.06, -0.62]} />
				{objets.includes("cahier") && <group position={[L.dx * 0.5, 0.075, 0.12]} rotation={[0, L.rot, 0]}>
					<mesh geometry={boite(1.0, 0.03, 0.66)} material={M.page} castShadow />
					<mesh geometry={boite(0.02, 0.035, 0.66)} material={M.fer} />
				</group>}
				{objets.includes("livre") && <group position={[-0.7 - L.dx * 0.3, 0.1, -0.2]} rotation={[0, 0.3 + L.rot, 0]}>
					<mesh geometry={boite(0.62, 0.12, 0.82)} material={memoM(`couv-${L.livreC}`, () => new THREE.MeshStandardMaterial({color: L.livreC, roughness: 0.7}))} castShadow />
					<mesh geometry={boite(0.58, 0.1, 0.78)} material={M.livre} position={[0.02, 0, 0]} />
				</group>}
				{objets.includes("encrier") && <group position={[0.95, 0.06, -0.48]}>
					<mesh material={memoM("encrier", () => new THREE.MeshStandardMaterial({color: "#1a2238", roughness: 0.15, metalness: 0.2}))} position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 0.24, 10]} /></mesh>
					<mesh material={M.laiton} position={[0, 0.26, 0]}><cylinderGeometry args={[0.07, 0.08, 0.06, 8]} /></mesh>
					<mesh material={memoM("plume", () => new THREE.MeshStandardMaterial({color: "#f4f0e8", roughness: 0.8, side: THREE.DoubleSide}))} position={[0.05, 0.62, 0.02]} rotation={[0.2, 0, -0.35]} scale={[0.12, 0.6, 1]}><circleGeometry args={[1, 10]} /></mesh>
				</group>}
			</group>}
			{/* joues pleines (côtés), barre de pied, panneau de façade (côté −z), tablette à livres sous le plateau (côté façade) */}
			{bureau && [-1, 1].map((c) => <group key={c}>
				<mesh geometry={boite(0.12, Y - 0.06, 1.4)} material={M.b} position={[c * 1.28, (Y - 0.06) / 2, -0.02]} castShadow receiveShadow />
				<mesh geometry={boite(0.18, 0.14, 1.5)} material={M.f} position={[c * 1.28, 0.07, -0.02]} castShadow />
			</group>)}
			{bureau && <>
			<mesh geometry={boite(2.44, 1.2, 0.08)} material={M.b} position={[0, Y - 0.72, -0.72]} castShadow receiveShadow />
			<mesh geometry={boite(2.44, 0.06, 0.62)} material={M.f} position={[0, Y - 0.32, -0.42]} castShadow />
			<mesh geometry={boite(2.44, 0.1, 0.1)} material={M.f} position={[0, 0.42, -0.5]} castShadow />
			</>}
			{bureau && plaque && <mesh geometry={boite(0.34, 0.2, 0.03)} material={memoM(`plaque-${plaque}`, () => new THREE.MeshStandardMaterial({color: plaque, roughness: 0.3, metalness: 0.55, emissive: nuance(plaque, 0.15), emissiveIntensity: 0.6}))} position={[0, Y - 0.5, -0.77]} />}
			{chaise && <group position={[0, 0, ASSISE_PUPITRE[2] + recul]}>
				<mesh geometry={boite(1.1, 0.1, 1.0)} material={M.b} position={[0, 1.37, 0]} castShadow receiveShadow />
				<mesh geometry={boite(1.14, 0.05, 0.06)} material={M.chant} position={[0, 1.4, -0.5]} />
				{[[-0.48, -0.42], [0.48, -0.42], [-0.48, 0.42], [0.48, 0.42]].map(([x, z], i) => <mesh key={i} geometry={boite(0.11, 1.32, 0.11)} material={M.f} position={[x, 0.66, z]} castShadow />)}
				{/* dossier à barreaux (montants qui prolongent les pieds arrière) */}
				{[-0.48, 0.48].map((x) => <mesh key={x} geometry={boite(0.11, 1.8, 0.11)} material={M.f} position={[x, 2.2, 0.46]} castShadow />)}
				<mesh geometry={boite(1.06, 0.26, 0.08)} material={M.b} position={[0, 2.95, 0.46]} castShadow />
				{[-0.24, 0, 0.24].map((x) => <mesh key={x} geometry={boite(0.07, 0.8, 0.05)} material={M.f} position={[x, 2.4, 0.46]} castShadow />)}
				<mesh geometry={boite(1.0, 0.06, 0.06)} material={M.f} position={[0, 0.35, 0]} />
			</group>}
		</group>
	);
};

/** @brique objets — banc (assise à y 1,42 : `pose("assis")` à y 0) en `bois` (lattes sur pieds de fer forgé) ou en `pierre` (dalle sur deux blocs) ; origine au sol au centre, long de x (`long`, 4,5), profondeur 1 ; `dossier` (bois seulement), `teinte` */
export const Banc: React.FC<{p?: V3; ry?: number; long?: number; matiere?: "bois" | "pierre"; dossier?: boolean; teinte?: string}> = ({p = [0, 0, 0], ry = 0, long = 4.5, matiere = "bois", dossier = false, teinte}) => {
	if (matiere === "pierre") {
		const m = matPierreBanc(teinte ?? "#d8ccb0");
		return <group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={boite(long, 0.32, 1.15)} material={m} position={[0, 1.26, 0]} castShadow receiveShadow />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.7, 1.12, 0.85)} material={m} position={[c * (long / 2 - 0.6), 0.56, 0]} castShadow receiveShadow />)}
		</group>;
	}
	const b = matBois(teinte ?? "#9a6a3a", 2, 4), fer = matFer();
	return <group position={p} rotation={[0, ry, 0]}>
		{[-0.33, 0, 0.33].map((z) => <mesh key={z} geometry={boite(long, 0.1, 0.3)} material={b} position={[0, 1.37, z]} castShadow receiveShadow />)}
		{[-1, 1].map((c) => <group key={c} position={[c * (long / 2 - 0.45), 0, 0]}>
			<mesh geometry={boite(0.12, 1.32, 0.12)} material={fer} position={[0, 0.66, -0.38]} castShadow />
			<mesh geometry={boite(0.12, dossier ? 3.0 : 1.32, 0.12)} material={fer} position={[0, dossier ? 1.5 : 0.66, 0.38]} castShadow />
			<mesh geometry={boite(0.1, 0.1, 0.9)} material={fer} position={[0, 1.28, 0]} />
			<mesh geometry={boite(0.1, 0.1, 0.9)} material={fer} position={[0, 0.3, 0]} />
		</group>)}
		{dossier && [2.2, 2.7].map((y) => <mesh key={y} geometry={boite(long, 0.26, 0.08)} material={b} position={[0, y, 0.44]} castShadow />)}
	</group>;
};

/** @brique objets — table de jardin / de cantine en bois massif (plateau à y 2,4, `long` × `prof`, deux pieds en tréteau, entretoise) ; origine au sol au centre ; à border de deux `Banc` à ±1,9 du centre (assise 1,42) */
export const TableJardin: React.FC<{p?: V3; ry?: number; long?: number; prof?: number; teinte?: string}> = ({p = [0, 0, 0], ry = 0, long = 5, prof = 2.4, teinte = "#9a6a3a"}) => {
	const b = matBois(teinte, 2.2, 5), f = matBois(nuance(teinte, 0.7), 1.6, 3);
	return <group position={p} rotation={[0, ry, 0]}>
		<mesh geometry={boite(long, 0.16, prof)} material={b} position={[0, 2.32, 0]} castShadow receiveShadow />
		{[-1, 1].map((c) => <group key={c} position={[c * (long / 2 - 0.6), 0, 0]}>
			{[-1, 1].map((s) => <mesh key={s} geometry={boite(0.16, 2.5, 0.18)} material={f} position={[0, 1.15, s * 0.45]} rotation={[s * 0.28, 0, 0]} castShadow />)}
			<mesh geometry={boite(0.18, 0.16, prof - 0.3)} material={f} position={[0, 2.18, 0]} />
		</group>)}
		<mesh geometry={boite(long - 1.2, 0.14, 0.16)} material={f} position={[0, 0.9, 0]} castShadow />
	</group>;
};
