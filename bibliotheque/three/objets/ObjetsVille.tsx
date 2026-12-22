// Objets génériques de ville (kit cubique t4) : mégaphone, voiture ancienne, sac de sable, barrière de chantier, demi-coquille.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";

const std = (color: string, roughness = 0.7, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o});
const rad = THREE.MathUtils.degToRad;

/** @brique objets — mégaphone en tôle peinte (cône rouge et blanc, embout, poignée) ; repère de la main : axe le long de -y, pavillon vers -y ; `long` = longueur */
export const Megaphone: React.FC<{long?: number; c1?: string; c2?: string}> = ({long = 1.5, c1 = "#d83a2a", c2 = "#f4efe6"}) => {
	const m = useMemo(() => [std(c1, 0.45, 0.25), std(c2, 0.45, 0.25), std("#2a2a2e", 0.5, 0.4), std("#6a4a2a", 0.8)], [c1, c2]);
	const n = 4, seg = long / n, r0 = 0.17, r1 = 0.66;
	return <group rotation={[rad(90), 0, 0]}>
		{/* repère local : l'axe du cône est z ; le pavillon part vers +z puis on couche le groupe sur -y */}
		{Array.from({length: n}, (_, i) => {const a = r0 + (r1 - r0) * (i / n) ** 1.2, b = r0 + (r1 - r0) * ((i + 1) / n) ** 1.2;
			return <mesh key={i} material={m[i % 2]} position={[0, 0, -long * 0.15 + seg * (i + 0.5)]} rotation={[rad(90), 0, 0]} castShadow><cylinderGeometry args={[b, a, seg, 20, 1, true]} /></mesh>;})}
		<mesh material={m[2]} position={[0, 0, long * 0.85 - long * 0.15]} rotation={[rad(90), 0, 0]}><torusGeometry args={[r1, 0.035, 6, 24]} /></mesh>
		<mesh material={m[2]} position={[0, 0, -long * 0.15 - 0.05]} rotation={[rad(90), 0, 0]}><cylinderGeometry args={[r0 * 1.05, r0 * 1.2, 0.14, 12]} /></mesh>
		<mesh material={m[3]} position={[0.0, -0.3, long * 0.3]} castShadow><boxGeometry args={[0.09, 0.4, 0.12]} /></mesh>
	</group>;
};

/** @brique objets — berline ancienne de maire : carrosserie noire, chromes, fanion tricolore ; axe long = x ; `k` 0…1 = écrasée (hauteur ×0,25, roues écartées, portière tombée) ; `fanion` */
export const VoitureAncienne: React.FC<{k?: number; t?: number; fanion?: boolean; c?: string}> = ({k = 0, t = 0, fanion = true, c = "#16161a"}) => {
	const m = useMemo(() => ({body: std(c, 0.28, 0.5), chrome: std("#d8dce2", 0.18, 0.9), glass: std("#26364a", 0.12, 0.2, {transparent: true, opacity: 0.8}), tyre: std("#1a1a1c", 0.9),
		lamp: new THREE.MeshBasicMaterial({color: "#fff2c0", toneMapped: false}), bleu: std("#2a4aa8", 0.6, 0, {side: THREE.DoubleSide}), blanc: std("#f2f2f2", 0.6, 0, {side: THREE.DoubleSide}), rouge: std("#d02a2a", 0.6, 0, {side: THREE.DoubleSide}),
		eau: new THREE.MeshStandardMaterial({color: "#8ad0f0", roughness: 0.05, transparent: true, opacity: 0.55, emissive: "#3a88b0", emissiveIntensity: 0.4})}), [c]);
	const h = 1 - 0.75 * k, spl = 0.55 * k;
	return <group>
		{/* carrosserie écrasée vers le sol */}
		<group scale={[1, h, 1]}>
			<mesh material={m.body} position={[0, 1.35, 0]} castShadow receiveShadow><boxGeometry args={[6.6, 1.5, 2.9]} /></mesh>
			<mesh material={m.body} position={[2.3, 2.25, 0]} castShadow><boxGeometry args={[2.0, 0.35, 2.7]} /></mesh>
			<mesh material={m.body} position={[-0.7, 2.75, 0]} castShadow><boxGeometry args={[3.0, 1.35, 2.6]} /></mesh>
			<mesh material={m.glass} position={[-0.7, 2.85, 0]}><boxGeometry args={[3.04, 0.8, 2.3]} /></mesh>
			<mesh material={m.body} position={[-0.7, 3.5, 0]}><boxGeometry args={[3.2, 0.12, 2.8]} /></mesh>
			{[-1.3, 1.3].map((z) => <mesh key={z} material={m.body} position={[2.7, 1.0, z]} castShadow><boxGeometry args={[1.5, 0.5, 0.35]} /></mesh>)}
			{/* chromes : calandre, pare-chocs, phares */}
			<mesh material={m.chrome} position={[3.35, 1.45, 0]}><boxGeometry args={[0.1, 0.9, 1.5]} /></mesh>
			<mesh material={m.chrome} position={[3.5, 0.75, 0]}><boxGeometry args={[0.18, 0.2, 3.2]} /></mesh>
			<mesh material={m.chrome} position={[-3.5, 0.75, 0]}><boxGeometry args={[0.18, 0.2, 3.2]} /></mesh>
			{[-1.0, 1.0].map((z) => <mesh key={z} material={m.lamp} position={[3.2, 1.9, z]}><sphereGeometry args={[0.28, 10, 8]} /></mesh>)}
		</group>
		{/* roues : écartées quand la voiture est écrasée */}
		{[[2.2, 1.45], [-2.2, 1.45], [2.2, -1.45], [-2.2, -1.45]].map(([x, z], i) => <group key={i} position={[x, 0.62 - 0.1 * k, z + Math.sign(z) * spl]} rotation={[Math.sign(z) * rad(-26) * k, 0, rad(-12) * k * Math.sign(x)]}>
			<mesh material={m.tyre} rotation={[rad(90), 0, 0]} castShadow><cylinderGeometry args={[0.66, 0.66, 0.5, 16]} /></mesh>
			<mesh material={m.chrome} position={[0, 0, Math.sign(z) * 0.26]} rotation={[rad(90), 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 12]} /></mesh>
		</group>)}
		{/* fanion tricolore sur l'aile avant */}
		{fanion && <group position={[3.0, 2.3 * h + 0.15, 1.1]}>
			<mesh material={m.chrome} position={[0, 0.7, 0]}><cylinderGeometry args={[0.03, 0.03, 1.4, 5]} /></mesh>
			{[m.bleu, m.blanc, m.rouge].map((mm, i) => <mesh key={i} material={mm} position={[-0.26 - 0.0, 1.25, (i - 1) * 0.24 + 0.0]} rotation={[0, 0, Math.sin(t * 6 + i) * 0.1]}><planeGeometry args={[0.5, 0.24]} /></mesh>)}
		</group>}
		{/* portière arrachée, à plat à côté */}
		{k > 0.5 && <mesh material={m.body} position={[-0.6, 0.12, 2.4 + k]} rotation={[0.05, 0.12, 0]} castShadow><boxGeometry args={[1.8, 0.14, 1.2]} /></mesh>}
		{/* eau qui ruisselle autour */}
		{k > 0 && <mesh material={m.eau} position={[0, 0.05, 0]} scale={[1 + 0.9 * k, 1, 1 + 0.9 * k]}><cylinderGeometry args={[3.8, 3.8, 0.06, 36]} /></mesh>}
	</group>;
};

/** @brique objets — sac de sable : toile beige, ventre rebondi, nœud de ficelle aux deux bouts */
export const SacSable: React.FC<{c?: string}> = ({c = "#c8b48a"}) => {
	const m = useMemo(() => [std(c, 0.95), std("#7a6648", 0.9)], [c]);
	return <group>
		<mesh material={m[0]} scale={[0.62, 0.3, 0.34]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		<mesh material={m[1]} position={[0.58, 0.02, 0]} rotation={[0, 0, rad(90)]}><torusGeometry args={[0.2, 0.025, 5, 10]} /></mesh>
		<mesh material={m[1]} position={[-0.58, 0.02, 0]} rotation={[0, 0, rad(90)]}><torusGeometry args={[0.2, 0.025, 5, 10]} /></mesh>
		<mesh material={m[0]} position={[0.72, 0.04, 0]} scale={[0.14, 0.2, 0.2]}><sphereGeometry args={[1, 8, 6]} /></mesh>
		<mesh material={m[0]} position={[-0.72, 0.04, 0]} scale={[0.14, 0.2, 0.2]}><sphereGeometry args={[1, 8, 6]} /></mesh>
	</group>;
};

/** @brique objets — barrière de chantier en bois (deux planches rouges et blanches sur chevalets), `ry` = rotation, largeur ~3 */
export const BarriereChantier: React.FC<{ry?: number}> = ({ry = 0}) => {
	const m = useMemo(() => [std("#a8402a", 0.8), std("#efe6d4", 0.8), std("#6a4a2a", 0.9)], []);
	return <group rotation={[0, ry, 0]}>
		{[-1.3, 1.3].map((x) => <mesh key={x} material={m[2]} position={[x, 0.75, 0]} castShadow><boxGeometry args={[0.18, 1.5, 0.5]} /></mesh>)}
		{[1.0, 1.55].map((y, j) => Array.from({length: 4}, (_, i) => <mesh key={`${j}${i}`} material={m[(i + j) % 2]} position={[-1.05 + i * 0.7, y, 0.28]} castShadow><boxGeometry args={[0.7, 0.4, 0.07]} /></mesh>))}
	</group>;
};

/** @brique objets — valve de coquille Saint-Jacques nacrée (éventail à stries, charnière en bas, lettre gravée sur la face bombée +z), `halo` 0…1 = lueur ; rayon 0,5 */
export const ValveNacree: React.FC<{lettre?: string; halo?: number; echelle?: number; bas?: boolean}> = ({lettre = "M", halo = 0, echelle = 1, bas = false}) => {
	const {geo, mat, lettreMat, oreille} = useMemo(() => {
		const NA = 28, NR = 10, R = 0.5, pos: number[] = [], idx: number[] = [], uv: number[] = [], col: number[] = [];
		for (let r = 0; r <= NR; r++) for (let a = 0; a <= NA; a++) {
			const th = rad(-72 + (144 * a) / NA), u = r / NR, edge = 1 + 0.045 * (Math.abs(Math.sin(th * 4.5)) - 0.5), rr = R * u * edge;
			const z = 0.15 * Math.sin(Math.min(1, u) * 1.5) * (1 - 0.35 * (th / rad(72)) ** 2) * (0.8 + 0.2 * Math.abs(Math.sin(th * 9)));
			pos.push(Math.sin(th) * rr, 0.06 + Math.cos(th) * rr * 1.0, z); uv.push(a / NA, u); const rib = Math.abs(Math.sin(th * 4.5)), cc = 0.82 + 0.18 * rib - 0.1 * u; col.push(0.96 * cc, 0.9 * cc, 0.85 * cc);
		}
		for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++) {const i = r * (NA + 1) + a; idx.push(i, i + 1, i + NA + 1, i + 1, i + NA + 2, i + NA + 1);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
		const mm = new THREE.MeshStandardMaterial({color: "#ffffff", vertexColors: true, roughness: 0.26, metalness: 0.12, side: THREE.DoubleSide, emissive: "#ffe8d0", emissiveIntensity: 0.0});
		const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g2 = cv.getContext("2d")!;
		g2.font = "900 96px Georgia, serif"; g2.textAlign = "center"; g2.textBaseline = "middle";
		g2.fillStyle = "rgba(255,246,232,0.8)"; g2.fillText(lettre, 62, 62); g2.fillStyle = "#4a2e1c"; g2.fillText(lettre, 64, 66);
		const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
		return {geo: g, mat: mm, oreille: new THREE.MeshStandardMaterial({color: "#e8d8c8", roughness: 0.3, metalness: 0.1}), lettreMat: new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4})};
	}, [lettre]);
	mat.emissiveIntensity = 0.5 * halo;
	return <group scale={echelle} rotation={[0, 0, bas ? Math.PI : 0]}>
		<mesh geometry={geo} material={mat} castShadow />
		<mesh material={lettreMat} position={[0, 0.3, 0.19]} rotation={[bas ? 0.3 : -0.3, 0, bas ? Math.PI : 0]} renderOrder={10}><planeGeometry args={[0.46, 0.46]} /></mesh>
		{[-1, 1].map((s) => <mesh key={s} material={oreille} position={[s * 0.16, 0.04, 0.02]} rotation={[0, 0, s * rad(-18)]} scale={[0.14, 0.07, 0.04]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
		{halo > 0 && <mesh position={[0, 0.3, 0.1]} renderOrder={20}><circleGeometry args={[0.45 + 0.35 * halo, 24]} /><meshBasicMaterial color="#fff4d8" transparent opacity={0.5 * halo} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>}
	</group>;
};

const cachePanneau = new Map<string, THREE.CanvasTexture>();
/** @brique objets — panneau de bois sur un poteau planté, texte peint (1 à 3 lignes, lettres crème sur fond de couleur, liseré, rivets) ; pied du poteau à l'origine, planche de `w` × `h` (2,6 × 1,5) à `haut` (3,3), face lisible vers +z puis tournée de `ry` (degrés) ; `lignes` = textes, `fond` / `encre` = couleurs, `incline` = penché de quelques degrés */
export const PanneauTexte: React.FC<{lignes: string[]; fond?: string; encre?: string; w?: number; h?: number; haut?: number; ry?: number; incline?: number}> = ({lignes, fond = "#f2d24a", encre = "#2a1a10", w = 2.6, h = 1.5, haut = 3.3, ry = 0, incline = 0}) => {
	const cle = `${lignes.join("|")}|${fond}|${encre}`;
	const tex = useMemo(() => {
		let t = cachePanneau.get(cle);
		if (!t) {
			const W = 768, H = Math.round(768 * h / w), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
			g.fillStyle = fond; g.fillRect(0, 0, W, H); g.strokeStyle = encre; g.lineWidth = 16; g.strokeRect(22, 22, W - 44, H - 44);
			const n = lignes.length, tail = Math.min(H / (n + 0.6) * 0.8, 170);
			g.fillStyle = encre; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(tail)}px Outfit, "Arial Black", sans-serif`;
			lignes.forEach((l, i) => g.fillText(l, W / 2, H * (i + 0.5) / n, W - 110));
			t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cachePanneau.set(cle, t);
		}
		return t;
	}, [cle, fond, encre, h, w, lignes]);
	const bois = useMemo(() => std("#6a4428", 0.9), []);
	return <group rotation={[0, rad(ry), rad(incline)]}>
		<mesh material={bois} position={[0, haut / 2, -0.08]} castShadow><boxGeometry args={[0.24, haut, 0.24]} /></mesh>
		<mesh position={[0, haut, 0.06]} castShadow><boxGeometry args={[w, h, 0.1]} />
			{[0, 1, 2, 3, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color={fond} roughness={0.6} />)}
			<meshStandardMaterial attach="material-4" map={tex} roughness={0.55} metalness={0.05} /></mesh>
		{[-1, 1].map((s) => <mesh key={s} material={std("#c8c8d0", 0.3, 0.8)} position={[s * (w / 2 - 0.16), haut + h / 2 - 0.16, 0.13]}><sphereGeometry args={[0.055, 8, 6]} /></mesh>)}
	</group>;
};
