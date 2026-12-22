// Objets de décor « ville verticale » (kit t4, 22/12/2026, nés de « La maison la plus haute ») : toboggan en spirale, piscine à eau qui
// scintille, mouettes, montagne d'ordures, transat, palmier en pot, onde de poussière d'impact, bulles d'eau en apesanteur.
// Aucune dépendance à une chaîne : three + react seulement. Tout se calcule depuis `t` / `age` (s) : rendu image par image sûr ;
// géométries, matières et textures en cache (jamais de `new` dans le corps d'un rendu).
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const alea = (s: number) => {let a = s >>> 0; return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
const MC = new Map<string, THREE.Material>();
const std = (c: string, rug = 0.8, metal = 0, emi = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
	const k = `${c}|${rug}|${metal}|${emi}|${JSON.stringify(o)}`; let m = MC.get(k);
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emi ? c : "#000000", emissiveIntensity: emi, ...o}); MC.set(k, m);}
	return m as THREE.MeshStandardMaterial;
};
const GC = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = GC.get(k); if (!g) {g = f(); GC.set(k, g);} return g;};

// ================================================================ toboggan
const geoToboggan = (R: number, haut: number, tours: number, larg: number, sens: number) => geo(`tob${R},${haut},${tours},${larg},${sens}`, () => {
	const N = Math.round(tours * 56), h = larg / 2;
	const prof: [number, number][] = [[-h, 1.0], [-h, -0.3], [h, -0.3], [h, 1.0], [h - 0.28, 1.0], [h - 0.28, 0.0], [-h + 0.28, 0.0], [-h + 0.28, 1.0]];
	const ring: THREE.Vector3[][] = [];
	for (let i = 0; i <= N; i++) {
		const f = i / N, th = f * tours * Math.PI * 2 * sens, c = new THREE.Vector3(R * Math.cos(th), haut * (1 - f), R * Math.sin(th));
		const T = new THREE.Vector3(-R * Math.sin(th) * sens, -haut / (tours * Math.PI * 2), R * Math.cos(th) * sens).normalize();
		const Rr = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
		const U = new THREE.Vector3().crossVectors(T, Rr).normalize(); if (U.y < 0) U.negate();
		ring.push(prof.map(([s, u]) => c.clone().addScaledVector(Rr, s).addScaledVector(U, u)));
	}
	const pos: number[] = [], P = prof.length;
	for (let i = 0; i < N; i++) for (let j = 0; j < P; j++) {
		const a = ring[i][j], b = ring[i][(j + 1) % P], c = ring[i + 1][(j + 1) % P], d = ring[i + 1][j];
		for (const v of [a, b, c, a, c, d]) pos.push(v.x, v.y, v.z);
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** @brique objets — toboggan géant en spirale autour d'un axe vertical (gouttière en U à bords relevés, `couleur`, supports blancs vers l'axe tous les quarts de tour) ; l'axe est l'origine, le haut du toboggan est à y = `haut` (rayon `R`, `tours` tours, `larg` de la gouttière, `sens` ±1 = sens de rotation en descendant) ; l'arrivée est en y 0 au bout de la dernière spire */
export const Toboggan: React.FC<{R?: number; haut?: number; tours?: number; larg?: number; couleur?: string; sens?: 1 | -1; supports?: boolean}> = ({R = 16, haut = 60, tours = 2.5, larg = 3.4, couleur = "#ff9a1f", sens = 1, supports = true}) => {
	const g = geoToboggan(R, haut, tours, larg, sens);
	const sup = useMemo(() => {
		const a: {p: V3; ry: number; y: number}[] = [], N = Math.round(tours * 4);
		for (let i = 0; i <= N; i++) {const f = i / N, th = f * tours * Math.PI * 2 * sens; a.push({p: [Math.cos(th) * R * 0.5, haut * (1 - f) - 0.55, Math.sin(th) * R * 0.5], ry: -th, y: haut * (1 - f)});}
		return a;
	}, [R, haut, tours, sens]);
	return <group>
		<mesh geometry={g} material={std(couleur, 0.45, 0.05, 0, {side: THREE.DoubleSide})} castShadow receiveShadow />
		{supports && sup.map((s, i) => <mesh key={i} material={std("#f4f6fa", 0.6)} position={s.p} rotation={[0, s.ry, 0]} castShadow><boxGeometry args={[R, 0.5, 0.7]} /></mesh>)}
	</group>;
};

// ================================================================ piscine
const texEau = () => {
	const k = "eau-mh"; let t = GT.get(k);
	if (!t) {
		const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = alea(11);
		const d = g.createLinearGradient(0, 0, 256, 256); d.addColorStop(0, "#2cc4e0"); d.addColorStop(0.5, "#46dcee"); d.addColorStop(1, "#2ab8da"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
		g.lineWidth = 2.2;
		for (let i = 0; i < 46; i++) { // lignes de caustiques (bouclent sur les bords)
			const x = r() * 256, y = r() * 256, l = 18 + r() * 40; g.strokeStyle = `rgba(230,255,255,${0.22 + r() * 0.3})`;
			for (const [ox, oy] of [[0, 0], [-256, 0], [256, 0], [0, -256], [0, 256]]) {g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + l * 0.5, y + oy + (r() - 0.5) * 20, x + ox + l, y + oy + (r() - 0.5) * 10); g.stroke();}
		}
		for (let i = 0; i < 60; i++) {const x = r() * 256, y = r() * 256; g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.fillRect(x, y, 2 + r() * 2.5, 2 + r() * 2.5);}
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; GT.set(k, t);
	}
	return t;
};
const GT = new Map<string, THREE.CanvasTexture>();
/** @brique objets — piscine à eau turquoise qui scintille (caustiques et éclats qui glissent) : surface du plan de la terrasse en y 0, eau en y −0,25, margelle blanche de 0,9 ; centre à l'origine, `w` (x) × `d` (z) ; `debordement` = côté sans margelle où l'eau affleure le bord (« +z » ou « −z », « +x », « −x », false = aucun), `t` (s) = scintillement, `rond` = bassin circulaire de rayon `w`/2 (alors `d` ignoré) ; `terrasse` = largeur du dallage blanc autour (0 = aucun) */
export const Piscine: React.FC<{w?: number; d?: number; t?: number; debordement?: "+z" | "-z" | "+x" | "-x" | false; rond?: boolean; terrasse?: number; carrelage?: string}> = ({w = 30, d = 14, t = 0, debordement = false, rond = false, terrasse = 0, carrelage = "#f4f6fa"}) => {
	const tex = texEau(); tex.repeat.set(Math.max(1, (rond ? w : w) / 14), Math.max(1, (rond ? w : d) / 14)); tex.offset.set(t * 0.035, t * 0.021);
	const eau = (MC.get("eau-mat") as THREE.MeshStandardMaterial) ?? (() => {const m = new THREE.MeshStandardMaterial({map: tex, color: "#ffffff", emissive: "#2cc4e0", emissiveIntensity: 0.38, roughness: 0.16, metalness: 0.05}); MC.set("eau-mat", m); return m;})();
	const mg = std(carrelage, 0.55), L = 0.9;
	if (rond) {
		return <group>
			<mesh material={eau} position={[0, -1.7, 0]} receiveShadow><cylinderGeometry args={[w / 2, w / 2, 2.9, 48]} /></mesh>
			<mesh material={mg} position={[0, -0.25, 0]} castShadow receiveShadow><cylinderGeometry args={[w / 2 + L, w / 2 + L, 0.5, 48, 1, true]} /></mesh>
			<mesh material={mg} position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[w / 2, w / 2 + L, 48]} /></mesh>
		</group>;
	}
	const cotes: {k: string; p: V3; s: V3}[] = [
		{k: "+z", p: [0, -0.25, d / 2 + L / 2], s: [w + 2 * L, 0.5, L]}, {k: "-z", p: [0, -0.25, -d / 2 - L / 2], s: [w + 2 * L, 0.5, L]},
		{k: "+x", p: [w / 2 + L / 2, -0.25, 0], s: [L, 0.5, d]}, {k: "-x", p: [-w / 2 - L / 2, -0.25, 0], s: [L, 0.5, d]},
	];
	return <group>
		<mesh material={eau} position={[0, -1.85, 0]} receiveShadow><boxGeometry args={[w, 3.2, d]} /></mesh>
		{cotes.filter((c) => c.k !== debordement).map((c) => <mesh key={c.k} material={mg} position={c.p} castShadow receiveShadow><boxGeometry args={c.s} /></mesh>)}
		{terrasse > 0 && <group>
			{[[0, d / 2 + L + terrasse / 2, w + 2 * L + 2 * terrasse, terrasse], [0, -d / 2 - L - terrasse / 2, w + 2 * L + 2 * terrasse, terrasse]].map(([x, z, ww, dd], i) => <mesh key={i} material={mg} position={[x, -0.3, z]} receiveShadow><boxGeometry args={[ww, 0.4, dd]} /></mesh>)}
			{[1, -1].map((s) => <mesh key={s} material={mg} position={[s * (w / 2 + L + terrasse / 2), -0.3, 0]} receiveShadow><boxGeometry args={[terrasse, 0.4, d + 2 * L]} /></mesh>)}
		</group>}
	</group>;
};

// ================================================================ mouettes
const matMo = () => ({b: std("#f6f6f2", 0.85), g: std("#8a929a", 0.85), n: std("#3a4048", 0.7), j: std("#f0b020", 0.6), y: std("#101418", 0.5)});
/** @brique objets — une mouette (corps blanc, ailes à bouts gris, bec jaune, queue) ; regarde +z, pieds à y 0 ; `vol` 0…1 = ailes déployées qui battent (0 = posée, ailes repliées), `t` (s), `s` = échelle (envergure ~ 2,4 × s) */
export const Mouette: React.FC<{p?: V3; ry?: number; s?: number; t?: number; vol?: number; phase?: number}> = ({p = [0, 0, 0], ry = 0, s = 1, t = 0, vol = 1, phase = 0}) => {
	const m = useMemo(matMo, []);
	const bat = vol * (0.55 * Math.sin(t * 7.5 + phase) + 0.08), repli = 1 - vol;
	return <group position={p} rotation={[0, ry, 0]} scale={s}>
		<group position={[0, 0.34 + vol * 0.4, 0]}>
			<mesh material={m.b} castShadow><boxGeometry args={[0.52, 0.46, 1.3]} /></mesh>
			<mesh material={m.b} position={[0, 0.2, 0.78]}><boxGeometry args={[0.36, 0.34, 0.4]} /></mesh>
			<mesh material={m.j} position={[0, 0.15, 1.12]}><boxGeometry args={[0.1, 0.09, 0.34]} /></mesh>
			<mesh material={m.y} position={[0.15, 0.27, 0.9]}><boxGeometry args={[0.04, 0.06, 0.06]} /></mesh>
			<mesh material={m.y} position={[-0.15, 0.27, 0.9]}><boxGeometry args={[0.04, 0.06, 0.06]} /></mesh>
			<mesh material={m.b} position={[0, 0.02, -0.82]} rotation={[rad(-8), 0, 0]}><boxGeometry args={[0.46, 0.08, 0.52]} /></mesh>
			{[1, -1].map((k) => <group key={k} position={[k * 0.24, 0.12, 0.05]} rotation={[0, repli * k * rad(-8), k * (bat + repli * rad(-10))]}>
				<mesh material={m.b} position={[k * 0.62, 0, 0]} castShadow><boxGeometry args={[1.24, 0.07, 0.62]} /></mesh>
				<mesh material={m.g} position={[k * 1.48, 0, -0.04]}><boxGeometry args={[0.52, 0.075, 0.5]} /></mesh>
				<mesh material={m.n} position={[k * 1.82, 0, -0.1]}><boxGeometry args={[0.2, 0.08, 0.36]} /></mesh>
			</group>)}
		</group>
		{repli > 0.5 && [0.12, -0.12].map((x) => <mesh key={x} material={m.j} position={[x, 0.14, 0.08]}><boxGeometry args={[0.05, 0.28, 0.05]} /></mesh>)}
	</group>;
};
/** @brique objets — volée de mouettes qui tournent en cercle autour de `p` (rayon `rayon`, `n` oiseaux à des hauteurs et vitesses différentes, ailes battantes) ; `t` (s), `s` = échelle d'un oiseau, `vitesse` (tours/min) */
export const Mouettes: React.FC<{p?: V3; rayon?: number; n?: number; s?: number; t?: number; graine?: number; vitesse?: number; haut?: number}> = ({p = [0, 20, 0], rayon = 30, n = 6, s = 2, t = 0, graine = 3, vitesse = 5, haut = 8}) => {
	const bs = useMemo(() => {const r = alea(graine); return Array.from({length: n}, (_, i) => ({a0: (i / n) * Math.PI * 2 + r(), rr: rayon * (0.55 + r() * 0.6), dy: (r() - 0.5) * haut, v: (0.75 + r() * 0.5) * (r() < 0.2 ? -1 : 1), ph: r() * 6}));}, [n, rayon, graine, haut]);
	return <group position={p}>{bs.map((b, i) => {
		const a = b.a0 + t * b.v * vitesse * (Math.PI * 2 / 60), x = Math.cos(a) * b.rr, z = Math.sin(a) * b.rr, vx = -Math.sin(a) * Math.sign(b.v), vz = Math.cos(a) * Math.sign(b.v);
		return <group key={i} position={[x, b.dy + Math.sin(t * 0.9 + b.ph) * 1.6, z]} rotation={[0, Math.atan2(vx, vz), 0]}><group rotation={[0, 0, -0.3 * Math.sign(b.v)]}><Mouette s={s} t={t} vol={1} phase={b.ph} /></group></group>;
	})}</group>;
};

// ================================================================ ordures
const hSmooth = (q: number) => (q >= 1 ? 0 : (1 - q) ** 0.85);
/** @brique objets — montagne d'ordures stylisée (butte de terre noire couverte de sacs poubelle noirs, verts, gris et blancs, cartons, pneus, matelas rayés, frigos, bidons ; une seule instance par sorte) ; centre au sol à l'origine, `w` (x) × `d` (z) à la base, `haut` au sommet, `n` objets (~ 900), `graine` ; rien ne bouge */
export const MontagneOrdures: React.FC<{w?: number; d?: number; haut?: number; n?: number; graine?: number}> = ({w = 50, d = 30, haut = 14, n = 900, graine = 5}) => {
	const objs = useMemo(() => {
		const r = alea(graine), h = (x: number, z: number) => haut * hSmooth((x / (w / 2)) ** 2 + (z / (d / 2)) ** 2) * (0.82 + 0.18 * Math.sin(x * 0.37 + z * 0.51));
		// butte (grille déformée, sommets colorés)
		const NX = 30, NZ = 20, pos: number[] = [], col: number[] = [], idx: number[] = [], c0 = new THREE.Color();
		for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
			const x = (i / NX - 0.5) * w * 1.12, z = (j / NZ - 0.5) * d * 1.12;
			pos.push(x, h(x, z) * 0.9, z); c0.set(["#3a3228", "#2e2a24", "#443a2c", "#2a3028"][(i * 7 + j * 3) % 4]); col.push(c0.r, c0.g, c0.b);
		}
		for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);}
		const butte = new THREE.BufferGeometry(); butte.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); butte.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); butte.setIndex(idx); butte.computeVertexNormals();
		const T = {sac: [] as number[][], carton: [] as number[][], pneu: [] as number[][], mat: [] as number[][], frigo: [] as number[][], bidon: [] as number[][]};
		for (let i = 0; i < n; i++) {
			const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.98, x = Math.cos(a) * rr * w / 2, z = Math.sin(a) * rr * d / 2, y = h(x, z) + 0.15, k = r();
			const e = [x, y, z, r() * 6.28, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9, 0.8 + r() * 0.6];
			if (k < 0.62) T.sac.push(e); else if (k < 0.77) T.carton.push(e); else if (k < 0.85) T.pneu.push(e); else if (k < 0.89) T.mat.push(e); else if (k < 0.92) T.frigo.push(e); else T.bidon.push(e);
		}
		return {butte, T};
	}, [w, d, haut, n, graine]);
	const lots: [keyof typeof objs.T, THREE.BufferGeometry, THREE.Material, string[], V3][] = [
		["sac", geo("o-sac", () => new THREE.IcosahedronGeometry(1, 1)), std("#ffffff", 0.55, 0, 0, {flatShading: true}), ["#15181a", "#1c2224", "#1f5a30", "#2c7a3e", "#4a5660", "#e6e8e2", "#13161a", "#7a8a96"], [1.5, 1.05, 1.35]],
		["carton", geo("o-carton", () => new THREE.BoxGeometry(1, 1, 1)), std("#ffffff", 0.95), ["#b58a56", "#a07a48", "#c49a64", "#8e6c40"], [2.2, 1.1, 2.6]],
		["pneu", geo("o-pneu", () => new THREE.TorusGeometry(0.85, 0.38, 8, 16)), std("#ffffff", 0.9), ["#1a1a1c", "#232326"], [1, 1, 1]],
		["mat", geo("o-mat", () => new THREE.BoxGeometry(1, 1, 1)), std("#ffffff", 0.9), ["#c8d4e8", "#e8d890", "#a8c0a8"], [6, 0.9, 3]],
		["frigo", geo("o-frigo", () => new THREE.BoxGeometry(1, 1, 1)), std("#ffffff", 0.5, 0.1), ["#e8eaee", "#d8dce2", "#c8d0d4"], [2.3, 4.6, 2.3]],
		["bidon", geo("o-bidon", () => new THREE.CylinderGeometry(0.8, 0.8, 1.8, 12)), std("#ffffff", 0.5, 0.2), ["#2e66b4", "#b43a2a", "#3a8a4a", "#d8a82a"], [1, 1, 1]],
	];
	const ims = useMemo(() => lots.map(([k, g, m, cols, S], li) => {
		const L = objs.T[k], im = new THREE.InstancedMesh(g, m, Math.max(1, L.length)), o = new THREE.Object3D(), c = new THREE.Color();
		L.forEach((e, i) => {
			o.position.set(e[0], e[1] + (k === "frigo" ? S[1] * 0.2 : 0), e[2]); o.rotation.set(k === "pneu" ? 1.2 + e[4] : e[4] * (k === "frigo" ? 0.6 : 1), e[3], k === "pneu" ? e[3] : e[5] * (k === "frigo" ? 0.6 : 1));
			const sc = e[6] * (k === "sac" ? 1 : 1) * (0.85 + (i % 5) * 0.06); o.scale.set(S[0] * sc, S[1] * sc, S[2] * sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
			c.set(cols[(i * 7 + li) % cols.length]); im.setColorAt(i, c);
		});
		im.count = L.length; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im;
	}), [objs]);
	return <group>
		<mesh geometry={objs.butte} material={std("#ffffff", 0.95, 0, 0, {vertexColors: true, flatShading: true})} receiveShadow />
		{ims.map((im, i) => <primitive key={i} object={im} />)}
	</group>;
};

// ================================================================ transat et palmier
/** @brique objets — transat de piscine (cadre blanc, coussin rayé `couleur`/blanc, dossier incliné de `dossier` degrés) ; regarde +z, pieds à y 0, ~ 2 × 6,2 */
export const Transat: React.FC<{couleur?: string; dossier?: number}> = ({couleur = "#1ec4d8", dossier = 55}) => {
	const m = useMemo(() => [std("#f4f6fa", 0.5), std(couleur, 0.8), std("#ffffff", 0.8)], [couleur]);
	return <group>
		{[[-0.9, -2.6], [0.9, -2.6], [-0.9, 2.2], [0.9, 2.2]].map(([x, z], i) => <mesh key={i} material={m[0]} position={[x, 0.45, z]} castShadow><boxGeometry args={[0.16, 0.9, 0.16]} /></mesh>)}
		<mesh material={m[0]} position={[0, 0.95, 0]} castShadow><boxGeometry args={[2, 0.16, 6]} /></mesh>
		{Array.from({length: 5}, (_, i) => <mesh key={i} material={m[i % 2 ? 2 : 1]} position={[0, 1.12, 2.1 - i * 0.62]} castShadow><boxGeometry args={[1.78, 0.2, 0.62]} /></mesh>)}
		<group position={[0, 1.05, -2.9]} rotation={[rad(dossier), 0, 0]}>
			<mesh material={m[0]} position={[0, 0.08, -1.55]} castShadow><boxGeometry args={[2, 0.16, 3.2]} /></mesh>
			{Array.from({length: 4}, (_, i) => <mesh key={i} material={m[i % 2 ? 1 : 2]} position={[0, 0.25, -0.3 - i * 0.74]} castShadow><boxGeometry args={[1.78, 0.2, 0.74]} /></mesh>)}
		</group>
	</group>;
};
/** @brique objets — palmier en pot blanc (tronc courbe à anneaux, 9 palmes à facettes qui frémissent) ; pied à y 0, ~ 6,5 de haut, `t` (s), `s` = échelle */
export const PalmierPot: React.FC<{s?: number; t?: number; graine?: number}> = ({s = 1, t = 0, graine = 1}) => {
	const m = useMemo(() => [std("#f4f6fa", 0.5), std("#8a6a44", 0.9), std("#3f9a3c", 0.8), std("#2f7e32", 0.8), std("#4a3a2a", 0.9)], []);
	return <group scale={s}>
		<mesh material={m[0]} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[1.0, 0.75, 1.6, 12]} /></mesh>
		<mesh material={m[4]} position={[0, 1.62, 0]}><cylinderGeometry args={[0.92, 0.92, 0.06, 12]} /></mesh>
		<mesh material={m[1]} position={[0.1, 2.6, 0]} rotation={[0, 0, rad(-4)]} castShadow><cylinderGeometry args={[0.2, 0.3, 2.2, 8]} /></mesh>
		<mesh material={m[1]} position={[0.3, 4.4, 0]} rotation={[0, 0, rad(-9)]} castShadow><cylinderGeometry args={[0.16, 0.2, 2.0, 8]} /></mesh>
		<group position={[0.45, 5.4, 0]}>
			{Array.from({length: 9}, (_, i) => <group key={i} rotation={[0, (i / 9) * Math.PI * 2 + graine, rad(58 + (i % 3) * 8 + Math.sin(t * 1.3 + i) * 2.5)]}>
				<mesh material={m[i % 2 ? 2 : 3]} position={[1.35, 0, 0]} scale={[1, 0.06, 0.34]} castShadow><boxGeometry args={[2.7, 1, 1]} /></mesh>
				<mesh material={m[i % 2 ? 3 : 2]} position={[2.6, -0.28, 0]} rotation={[0, 0, rad(-34)]} scale={[1, 0.06, 0.28]}><boxGeometry args={[1.5, 1, 1]} /></mesh>
			</group>)}
		</group>
	</group>;
};

// ================================================================ impact
/** @brique effets — onde de poussière d'un impact au sol : anneau de gros nuages de poussière qui s'étale puis retombe, gerbe centrale, débris qui retombent et restent (aucune transparence) ; `p` (impact, sol), `age` en s depuis l'impact (< 0 : rien), `r` = rayon final de l'anneau, `haut` = hauteur du nuage, `sol` = y du sol (pour les débris), `teinte` de la poussière, `n` débris, `graine` */
export const OndeImpact: React.FC<{p?: V3; age: number; r?: number; haut?: number; sol?: number; teinte?: string; n?: number; graine?: number}> = ({p = [0, 0, 0], age, r = 120, haut = 14, sol = 0, teinte = "#d6bd94", n = 80, graine = 2}) => {
	const NP = 110;
	const st = useMemo(() => {
		const R = alea(graine);
		const puffs = Array.from({length: NP}, (_, i) => ({a: (i / NP) * Math.PI * 2 + R() * 0.1, v: 0.65 + R() * 0.5, s: 0.5 + R() * 0.9, y: R(), c: R()}));
		const deb = Array.from({length: n}, () => {const a = R() * Math.PI * 2, v = 18 + R() * 80; return {a, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 22 + R() * 70, s: 0.4 + R() * 1.6, w: (R() - 0.5) * 10, c: R()};});
		return {puffs, deb};
	}, [graine, n]);
	const mat = useMemo(() => std("#ffffff", 1, 0, 0, {flatShading: true, emissive: "#6a5a40", emissiveIntensity: 0.25}), []);
	const imP = useMemo(() => {const m = new THREE.InstancedMesh(geo("ic2", () => new THREE.IcosahedronGeometry(1, 1)), mat, NP); m.frustumCulled = false; m.castShadow = false; return m;}, [mat]);
	const imD = useMemo(() => {const m = new THREE.InstancedMesh(geo("bx", () => new THREE.BoxGeometry(1, 1, 1)), mat, n); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; return m;}, [mat, n]);
	const o = new THREE.Object3D(), c = new THREE.Color(), base = new THREE.Color(teinte), fonce = new THREE.Color("#9a8260");
	const a = Math.max(0, age), ap = a;
	st.puffs.forEach((u, i) => {
		const R = r * (1 - Math.exp(-ap * 0.85 * u.v)) * (0.88 + u.s * 0.14), vie = Math.min(1, Math.max(0, 1 - (a - 5) / 4)), gr = Math.min(1, a * 2.2);
		const s = (haut * 0.55 + u.s * haut * 0.35) * gr * vie * (0.35 + 0.65 * Math.min(1, a / 2.5));
		o.position.set(Math.cos(u.a) * R, s * 0.55 + u.y * haut * 0.4 * Math.min(1, a), Math.sin(u.a) * R); o.scale.set(s, s * 0.8, s); o.rotation.set(0, i, 0); o.updateMatrix();
		imP.setMatrixAt(i, age < 0 ? new THREE.Matrix4().makeScale(0, 0, 0) : o.matrix); imP.setColorAt(i, c.copy(base).lerp(fonce, u.c * 0.6));
	});
	st.deb.forEach((u, i) => {
		const g = 60, t = a, y0 = 0, x = u.vx * t * (1 - Math.min(0.7, t * 0.12)), z = u.vz * t * (1 - Math.min(0.7, t * 0.12)), yy = Math.max(sol - p[1] + u.s * 0.4, y0 + u.vy * t - 0.5 * g * t * t);
		const spin = Math.min(t, 1.8) * u.w;
		o.position.set(x, yy, z); o.scale.set(u.s, u.s * 0.7, u.s * 0.9); o.rotation.set(spin, spin * 0.6 + u.a, spin * 0.3); o.updateMatrix();
		imD.setMatrixAt(i, age < 0 ? new THREE.Matrix4().makeScale(0, 0, 0) : o.matrix); imD.setColorAt(i, c.set(["#c9b080", "#8a7a64", "#f0c030", "#6e6a64", "#a89070"][Math.floor(u.c * 5) % 5]));
	});
	imP.instanceMatrix.needsUpdate = true; imD.instanceMatrix.needsUpdate = true; if (imP.instanceColor) imP.instanceColor.needsUpdate = true; if (imD.instanceColor) imD.instanceColor.needsUpdate = true;
	return <group position={p}><primitive object={imP} /><primitive object={imD} /></group>;
};

// ================================================================ bulles d'eau en apesanteur
/** @brique effets — bulles d'eau turquoise en apesanteur (sphères de tailles variées qui dérivent lentement et tournent autour de `p`, dans une coquille de rayons `r0` à `r1`) ; `n`, `t` (s), `taille` = rayon moyen, `graine` */
export const BullesEau: React.FC<{p?: V3; r0?: number; r1?: number; n?: number; t?: number; taille?: number; graine?: number}> = ({p = [0, 0, 0], r0 = 10, r1 = 26, n = 36, t = 0, taille = 1.2, graine = 4}) => {
	const bs = useMemo(() => {const R = alea(graine); return Array.from({length: n}, () => {const a = R() * 6.28, e = (R() - 0.5) * 2.2, rr = r0 + R() * (r1 - r0); return {a, e, rr, s: taille * (0.4 + R() * 1.6), v: 0.03 + R() * 0.06, ph: R() * 6};});}, [n, r0, r1, taille, graine]);
	const mat = useMemo(() => std("#8cecf6", 0.1, 0, 0, {transparent: true, opacity: 0.72, emissive: "#38c8e0", emissiveIntensity: 0.35, roughness: 0.12}), []);
	const g = geo("bulle", () => new THREE.SphereGeometry(1, 16, 12));
	return <group position={p}>{bs.map((b, i) => {
		const a = b.a + t * b.v;
		return <mesh key={i} geometry={g} material={mat} position={[Math.cos(a) * b.rr * Math.cos(b.e * 0.5), Math.sin(b.e) * b.rr * 0.45 + Math.sin(t * 0.7 + b.ph) * 0.6, Math.sin(a) * b.rr * Math.cos(b.e * 0.5)]} scale={b.s * (1 + 0.04 * Math.sin(t * 2 + b.ph))} />;
	})}</group>;
};
