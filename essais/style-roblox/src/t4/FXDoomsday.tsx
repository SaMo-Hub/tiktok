// Effets de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026). Tout en code, mêmes briques que La deuxième vie (`Sprites` :
// quads face caméra en aplats francs, cœur blanc, un appel de dessin par lot) et FX5 (`Anneau5`, `Etincelles5`, `HaloFX`, `FaceCam`).
// API : positions MONDE (ou du parent), `age` en s depuis le début de l'effet, `t` = temps absolu (scintillement).
//  - Univers : `Terre {p, r, seed, rot}` (planète peinte : océans, continents, glace, nuages, atmosphère), `TerresAlignees {o, dir, n,
//    ecart, r, t}` (des milliers de Terres en file jusqu'à l'horizon, comme les pages d'un livre), `TerreCubes {p, r, k, choc, t}`
//    (une Terre qui se défait en cubes depuis le point de choc ; `k` 0 = intacte, 1 = dispersée).
//  - `SignalCiel {de, haut, age}` (fusée de lumière qui part du bouclier levé et éclate en étoile cerclée dans le ciel, ondes).
//  - `PortailStrange {p, r, k, t, ry, rx, couleur}` (cercle d'étincelles orange qui tourne, gouttes de feu qui tombent ; « bleu » =
//    portail des Quatre Fantastiques).
//  - `EclairDD {de, vers, age, c}` (éclair de couleur : bleu de Thor, vert de Fatalis) et `ArcsArmure {centre, h, age, c}` (arcs qui
//    courent sur l'armure).
//  - `JetFlammes {de, vers, age, vert, retour}` (jet de flammes orange ; `vert` = le vert gagne depuis la cible ; `retour` = le flot
//    s'inverse vers le tireur), `FlammesCorps {centre, t, vert, pts}` (langues de flammes autour d'un corps embrasé).
//  - `FumeeVerte {centre, rx, rz, t, k}` (nappe de fumée verte au ras du sol), `ChampForce {p, r, k, t}` (bulle violette à alvéoles),
//    `BrasElastique {de, vers, t}` (bras de Mr Fantastique étiré), `TirToile {de, vers, k, mou}` (fil de toile et éclaboussure).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {Anneau5, FaceCam, HaloFX, LumFX} from "./FX5";
import {ADDITIF, Point} from "./Archi4";
import {alea, toile} from "./Tex4";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const nrm = (a: V3): V3 => {const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l];};
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const TEINTES_VERT = ["#f4ffe8", "#c8ff70", "#5ae83a", "#1aa02a", "#0a5a18"];
export const TEINTES_ORANGE = ["#fffbe0", "#ffd23a", "#ff7414", "#e0300c", "#a8180a"];
const TEINTES_BLEU = ["#ffffff", "#c8e8ff", "#5aa8ff", "#2a5ad8", "#10248a"];
const halo = () => toile("fxdd-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.3, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});

// ================================================================ la Terre
/** Bruit de valeur lissé (graine) sur la sphère, échantillonné en latitude/longitude ; renvoie une fonction (lon, lat) → 0…1. */
const bruitSphere = (seed: number) => {
	const r = alea(seed), N = 24, G = Array.from({length: N * N * N}, () => r());
	const v = (x: number, y: number, z: number) => G[((x % N + N) % N) + ((y % N + N) % N) * N + ((z % N + N) % N) * N * N];
	const n3 = (x: number, y: number, z: number) => {
		const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi, s = (t: number) => t * t * (3 - 2 * t);
		const L = (a: number, b: number, t: number) => a + (b - a) * s(t);
		return L(L(L(v(xi, yi, zi), v(xi + 1, yi, zi), fx), L(v(xi, yi + 1, zi), v(xi + 1, yi + 1, zi), fx), fy), L(L(v(xi, yi, zi + 1), v(xi + 1, yi, zi + 1), fx), L(v(xi, yi + 1, zi + 1), v(xi + 1, yi + 1, zi + 1), fx), fy), fz);
	};
	return (lon: number, lat: number, f = 1) => {
		const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
		let s = 0, a = 1, t = 0;
		for (let o = 0; o < 4; o++) {const q = 2.2 * f * (1 << o); s += a * n3(x * q + 7, y * q + 3, z * q + 11); t += a; a *= 0.5;}
		return s / t;
	};
};
/** Couleurs d'une Terre (équirectangulaire 512 × 256) : océans, terres (vert, ocre, sable), calottes, nuages. Graine = un univers. */
const pixelsTerre = (seed: number) => {
	const W = 512, H = 256, b = bruitSphere(seed), nu = bruitSphere(seed + 50), px = new Uint8ClampedArray(W * H * 4);
	for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
		const lon = (i / W) * Math.PI * 2, lat = (0.5 - j / H) * Math.PI, h = b(lon, lat), c = nu(lon, lat, 1.6), al = Math.abs(lat) / (Math.PI / 2);
		let col: number[];
		if (h < 0.5) {const d = cl((0.5 - h) * 5); col = [18 + 30 * (1 - d), 70 + 60 * (1 - d), 140 + 60 * (1 - d)];}
		else if (h < 0.52) col = [214, 196, 140];
		else {const sec = cl((h - 0.6) * 6) * cl(1 - Math.abs(lat * 2.2 - 0.6)); col = [60 + 120 * sec, 130 + 40 * sec, 50 + 40 * sec];}
		if (al > 0.82) col = [236, 242, 248];
		const nc = cl((c - 0.55) * 4) * 0.85; col = col.map((x) => x + (250 - x) * nc);
		const k = (j * W + i) * 4; px[k] = col[0]; px[k + 1] = col[1]; px[k + 2] = col[2]; px[k + 3] = 255;
	}
	return {W, H, px};
};
const CACHE_TERRE = new Map<number, {tex: THREE.Texture; W: number; H: number; px: Uint8ClampedArray}>();
const terre = (seed: number) => {
	let e = CACHE_TERRE.get(seed);
	if (!e) {const {W, H, px} = pixelsTerre(seed); const tex = toile(`fxdd-terre-${seed}`, W, H, (g) => g.putImageData(new ImageData(px, W, H), 0, 0)); e = {tex, W, H, px}; CACHE_TERRE.set(seed, e);}
	return e;
};
const matTerre = (seed: number) => {const m = new THREE.MeshStandardMaterial({map: terre(seed).tex, roughness: 0.75, emissiveMap: terre(seed).tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.22}); return m;};
const MATS_T = new Map<number, THREE.Material>();
const mTerre = (seed: number) => {let m = MATS_T.get(seed); if (!m) {m = matTerre(seed); MATS_T.set(seed, m);} return m;};
const SPHERE = new THREE.SphereGeometry(1, 48, 32);
/** Atmosphère : liseré bleu additif (fresnel) autour d'une sphère. */
const matAtmo = (c: string) => new THREE.ShaderMaterial({
	uniforms: {uC: {value: new THREE.Color(c)}},
	vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
	fragmentShader: "uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(1.0 - dot(vN, vV), 0.0, 1.0), 2.6); gl_FragColor = vec4(uC * f * 1.6, f); }",
	transparent: true, depthWrite: false, ...ADDITIF,
});
const ATMO = matAtmo("#7ab8ff");
/** Une Terre : rayon `r`, graine `seed` (chaque univers a ses continents), rotation `rot` (rad). */
export const Terre: React.FC<{p: V3; r?: number; seed?: number; rot?: number; atmo?: boolean}> = ({p, r = 4, seed = 1, rot = 0, atmo = true}) => (
	<group position={p}>
		<mesh geometry={SPHERE} material={mTerre(seed)} scale={r} rotation={[0.2, rot, 0.1]} />
		{atmo && <mesh geometry={SPHERE} material={ATMO} scale={r * 1.06} />}
	</group>
);
/** Des milliers de Terres en file (`n`), de `o` le long de `dir`, espacées de `ecart`, légère houle comme des pages ; 6 univers peints
 *  différents en alternance ; chaque Terre tourne lentement ; lueurs d'atmosphère en sprites. */
export const TerresAlignees: React.FC<{o: V3; dir?: V3; n?: number; ecart?: number; r?: number; t: number; houle?: number}> = ({o, dir = [0, 0, -1], n = 1500, ecart = 11, r = 4, t, houle = 1}) => {
	const lots = useMemo(() => [11, 12, 13, 14, 15, 16].map((s) => {const m = new THREE.InstancedMesh(SPHERE, mTerre(s), Math.ceil(n / 6) + 1); m.frustumCulled = false; return m;}), [n]);
	const d = nrm(dir), u = nrm(cross(d, [0, 1, 0])), v = cross(u, d);
	const pos = (i: number): V3 => {const s = i * ecart; return add(add(add(o, d, s), u, Math.sin(i * 0.11) * 2.5 * houle + Math.sin(i * 0.031) * 9 * houle), v, Math.sin(i * 0.07 + 1) * 1.6 * houle);};
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), cnt = [0, 0, 0, 0, 0, 0];
	for (let i = 0; i < n; i++) {
		const L = i % 6; Q.setFromEuler(new THREE.Euler(0.2, t * 0.15 + i * 0.7, 0.1)); M.compose(new THREE.Vector3(...pos(i)), Q, new THREE.Vector3(r, r, r));
		lots[L].setMatrixAt(cnt[L]++, M);
	}
	lots.forEach((m, L) => {m.count = cnt[L]; m.instanceMatrix.needsUpdate = true;});
	const lueurs: Spr[] = useMemo(() => [], []); lueurs.length = 0;
	for (let i = 0; i < n; i += 1) lueurs.push({p: pos(i), w: r * 2.9, h: r * 2.9, c: [0.35, 0.6, 1], a: 0.35});
	return (<group>
		{lots.map((m, i) => <primitive key={i} object={m} />)}
		<Sprites forme="doux" melange="additif" items={lueurs} t={t} ordre={3} />
	</group>);
};
/** Une Terre qui se défait en cubes : coque de cubes colorés comme la planète (graine `seed`), cœur de magma ; `k` 0 = intacte,
 *  1 = dispersée ; les cubes partent d'abord du côté du choc (`choc` = direction du point d'impact depuis le centre). */
export const TerreCubes: React.FC<{p: V3; r?: number; k: number; choc?: V3; seed?: number; t: number; rot?: number}> = ({p, r = 4, k, choc = [1, 0, 0], seed = 12, t, rot = 0}) => {
	const vox = useMemo(() => {
		const e = terre(seed), s = r / 8, out: {c: V3; n: V3; col: THREE.Color; g: number[]}[] = [], rr = alea(seed * 7 + 3);
		for (let x = -r; x <= r; x += s) for (let y = -r; y <= r; y += s) for (let z = -r; z <= r; z += s) {
			const d = Math.hypot(x, y, z); if (d > r || d < r - s * 1.5) continue;
			// couleur : rotation `rot` autour de y, puis latitude / longitude dans la toile de la Terre
			const lon = (Math.atan2(z, x) + rot + Math.PI * 4) % (Math.PI * 2), lat = Math.asin(cl(y / d, -1, 1));
			const i = Math.floor((lon / (Math.PI * 2)) * e.W) % e.W, j = Math.floor((0.5 - lat / Math.PI) * e.H), q = (Math.min(e.H - 1, j) * e.W + i) * 4;
			const col = new THREE.Color(e.px[q] / 255, e.px[q + 1] / 255, e.px[q + 2] / 255).convertSRGBToLinear();
			out.push({c: [x, y, z], n: nrm([x, y, z]), col, g: [rr(), rr(), rr(), rr()]});
		}
		return {list: out, s};
	}, [r, seed, rot]);
	const mesh = useMemo(() => {
		const g = new THREE.BoxGeometry(1, 1, 1), m = new THREE.MeshStandardMaterial({roughness: 0.7});
		const im = new THREE.InstancedMesh(g, m, vox.list.length); im.frustumCulled = false;
		vox.list.forEach((v, i) => im.setColorAt(i, v.col)); im.instanceColor!.needsUpdate = true;
		return im;
	}, [vox]);
	const cn = nrm(choc), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
	vox.list.forEach((v, i) => {
		const front = (1 - (v.n[0] * cn[0] + v.n[1] * cn[1] + v.n[2] * cn[2])) / 2; // 0 au point de choc, 1 à l'opposé
		const u = cl((k * 1.7 - front * 0.7 - v.g[0] * 0.15) / 0.8);
		const dep = u * u * r * (2.2 + v.g[1] * 2.5), dir = nrm(add(v.n, add(mul(cn, -0.6), [v.g[2] - 0.5, v.g[3] - 0.5, v.g[1] - 0.5])));
		const sc = vox.s * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4 * 0.9);
		E.set(u * (3 + v.g[0] * 6), u * (2 + v.g[2] * 5), u * v.g[3] * 4); Q.setFromEuler(E);
		M.compose(new THREE.Vector3(...add(v.c, dir, dep)), Q, new THREE.Vector3(sc, sc, sc)); mesh.setMatrixAt(i, M);
	});
	mesh.instanceMatrix.needsUpdate = true;
	const coeur = r * 0.82 * (1 - lis(k * 1.4));
	return (<group position={p}>
		<primitive object={mesh} />
		{coeur > 0.05 && <mesh geometry={SPHERE} scale={coeur}><meshBasicMaterial color={new THREE.Color("#ff6a1a").multiplyScalar(1.6)} toneMapped={false} /></mesh>}
		{k > 0.02 && k < 0.9 && <HaloFX p={[0, 0, 0]} c="#ff8a3a" s={r * 5} o={0.25 * (1 - k)} />}
		{k < 0.05 && <mesh geometry={SPHERE} material={ATMO} scale={r * 1.06} />}
		{void t}
	</group>);
};

// ================================================================ le signal de Captain dans le ciel
const texEmbleme = () => toile("fxdd-embleme", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); const c = 256;
	g.strokeStyle = "#ffffff"; g.lineWidth = 26; g.beginPath(); g.arc(c, c, 220, 0, 7); g.stroke();
	g.lineWidth = 10; g.beginPath(); g.arc(c, c, 180, 0, 7); g.stroke();
	g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 62 : 158; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);} g.closePath(); g.fill();
});
/** Le signal : une fusée de lumière bleue et blanche part de `de` (le bouclier levé) et monte de `haut` en 0,55 s, puis éclate en un
 *  grand emblème (étoile cerclée) dans le ciel, entouré d'ondes qui partent toutes les 0,7 s ; `taille` = diamètre de l'emblème. */
export const SignalCiel: React.FC<{de: V3; haut?: number; age: number; taille?: number; t?: number}> = ({de, haut = 60, age, taille = 34, t = 0}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({map: texEmbleme(), transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	if (age < 0) return null;
	const T = 0.55, mont = lis(age / T), tete = add(de, [0, haut * mont, 0]), haut3 = add(de, [0, haut, 0]);
	const trainee: Spr[] = [];
	if (age < T + 0.3) for (let i = 0; i < 26; i++) {const s = i / 26, q = add(de, [Math.sin(i * 1.7) * 0.15, haut * mont * s, 0]); trainee.push({p: q, w: 2.2, h: 0.5 + s * 0.8, dir: [0, 1, 0], a: cl(1 - (age - T) / 0.3) * (0.3 + 0.7 * s), g: i});}
	const ec = age - T, kE = ec > 0 ? 1 - Math.pow(1 - cl(ec / 0.35), 3) : 0;
	mat.color.set("#bcd8ff").multiplyScalar(2.2 * (0.85 + 0.15 * Math.sin(t * 6)) * cl(ec / 0.08));
	return (<group>
		{age < T + 0.3 && <Sprites forme="tiret" melange="additif" items={trainee} t={age} teintes={TEINTES_BLEU} />}
		{age < T && <HaloFX p={tete} c="#9ac8ff" s={5} o={0.6} />}
		{ec > 0 && <FaceCam p={haut3}><mesh material={mat} scale={taille * kE}><planeGeometry /></mesh></FaceCam>}
		{ec > 0 && <HaloFX p={haut3} c="#7ab0ff" s={taille * 2.2 * kE} o={0.28} />}
		{ec > 0 && [0, 1, 2, 3].map((i) => {const a = ec - i * 0.7; return a > 0 && a < 1.4 ? <Anneau5 key={i} p={haut3} age={a} dur={1.4} rayon={taille * 1.6} c="#bcd8ff" vertical /> : null;})}
		{ec > 0 && <LumFX p={haut3} c="#9ac0ff" i={260 * cl(1 - ec / 3) + 60} portee={220} />}
	</group>);
};

// ================================================================ portails de Doctor Strange
/** Portail : cercle d'étincelles qui tourne (rayon `r`, `k` 0…1 = ouverture), étincelles projetées en tangente et gouttes de feu qui
 *  tombent, intérieur voilé ; orienté par `ry` (lacet, rad) et `rx` (tangage : π/2 = couché au sol, face vers le haut).
 *  `couleur` "orange" (Strange) | "bleu" (portail des Quatre Fantastiques). */
export const PortailStrange: React.FC<{p: V3; r?: number; k?: number; t: number; ry?: number; rx?: number; couleur?: "orange" | "bleu"; n?: number; lumiere?: number}> = ({p, r = 3, k = 1, t, ry = 0, rx = 0, couleur = "orange", n = 420, lumiere = 40}) => {
	const R = useMemo(() => {const a = alea(r * 100 + n); return Array.from({length: n * 4}, () => a());}, [r, n]);
	const voile = useMemo(() => new THREE.MeshBasicMaterial({map: halo(), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...ADDITIF}), []);
	if (k <= 0.001) return null;
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, "YXZ"));
	const W = (x: number, y: number, z = 0): V3 => {const v = new THREE.Vector3(x, y, z).applyQuaternion(q); return [p[0] + v.x, p[1] + v.y, p[2] + v.z];};
	const D = (x: number, y: number): V3 => {const v = new THREE.Vector3(x, y, 0).applyQuaternion(q); return [v.x, v.y, v.z];};
	const rr = r * lis(k) * (1 + 0.04 * Math.sin(t * 9));
	const tir: Spr[] = [], gouttes: Spr[] = [];
	for (let i = 0; i < n; i++) {
		const v = 2.6 + R[i] * 1.8, a = (i / n) * Math.PI * 2 + t * v * (R[i + n] < 0.85 ? 1 : -1), e = rr * (0.94 + R[i + 2 * n] * 0.12);
		const x = Math.cos(a) * e, y = Math.sin(a) * e;
		tir.push({p: W(x, y), w: 0.35 + R[i + 3 * n] * 0.55, h: 0.09, dir: D(-Math.sin(a), Math.cos(a)), a: 0.7 + 0.3 * Math.sin(t * 20 + i), g: R[i]});
	}
	// étincelles éjectées (tangente) et gouttes qui tombent sous le cercle, cycle de 0,9 s
	for (let i = 0; i < 70; i++) {
		const L = 0.9, ph = ((t + R[i] * L) % L) / L, a = R[i + 100] * Math.PI * 2 + t * 3;
		const x0 = Math.cos(a) * rr, y0 = Math.sin(a) * rr, vt = 4 + R[i + 200] * 3, dx = -Math.sin(a) * vt * ph * 0.6, dy = Math.cos(a) * vt * ph * 0.6;
		const pw = W(x0 + dx, y0 + dy); pw[1] -= 4.5 * ph * ph;
		gouttes.push({p: pw, w: 0.3, h: 0.08, dir: nrm([D(-Math.sin(a), Math.cos(a))[0], D(-Math.sin(a), Math.cos(a))[1] - ph * 2, D(-Math.sin(a), Math.cos(a))[2]]), a: 1 - ph, g: R[i + 300]});
	}
	const T5 = couleur === "orange" ? ["#ffffff", "#ffe08a", "#ff9a20", "#e0500c", "#8a2008"] : TEINTES_BLEU;
	const c = couleur === "orange" ? "#ff9a30" : "#6ab0ff";
	voile.color.set(c).multiplyScalar(0.35);
	return (<group>
		<Sprites forme="tiret" melange="additif" items={tir} t={t} teintes={T5} emissif={1.6} />
		<Sprites forme="tiret" melange="additif" items={gouttes} t={t} teintes={T5} emissif={1.4} />
		<group position={p} quaternion={q}><mesh material={voile} scale={rr * 2.3}><planeGeometry /></mesh></group>
		<LumFX p={p} c={c} i={lumiere * k} portee={20} />
	</group>);
};

// ================================================================ éclairs colorés
const cheminE = (de: V3, vers: V3, seed: number, n = 12, amp = 0.09) => {
	const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), L = A.distanceTo(B), r = alea(Math.floor(seed * 997) + 1);
	const d = B.clone().sub(A).normalize(), ax = Math.abs(d.z) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
	const u = new THREE.Vector3().crossVectors(d, ax).normalize(), w = new THREE.Vector3().crossVectors(d, u);
	return Array.from({length: n + 1}, (_, i) => {const s = i / n, e = i === 0 || i === n ? 0 : (r() - 0.5) * 2 * amp * L; return A.clone().lerp(B, s).addScaledVector(u, e).addScaledVector(w, (r() - 0.5) * amp * L * 0.6);});
};
/** Éclair de `de` à `vers` (cœur blanc, gaine colorée `c`), redessiné toutes les 2 images, `dur` s, `branches` secondaires, `lumiere`. */
export const EclairDD: React.FC<{de: V3; vers: V3; age: number; dur?: number; c?: string; seed?: number; w?: number; branches?: number; lumiere?: number}> = ({de, vers, age, dur = 0.4, c = "#6ab8ff", seed = 1, w = 0.12, branches = 2, lumiere = 120}) => {
	const pas = Math.floor(Math.max(age, 0) * 15);
	const geos = useMemo(() => {
		const main = cheminE(de, vers, seed + pas * 0.37), out = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main, false, "catmullrom", 0), 60, w, 4, false)];
		const r = alea(seed * 13 + pas), L = new THREE.Vector3(...de).distanceTo(new THREE.Vector3(...vers));
		for (let b = 0; b < branches; b++) {const i = 2 + Math.floor(r() * 8), P = main[Math.min(i, main.length - 2)], fin: V3 = [P.x + (r() - 0.5) * L * 0.35, P.y + (r() - 0.5) * L * 0.3, P.z + (r() - 0.5) * L * 0.35];
			out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cheminE([P.x, P.y, P.z], fin, seed + b + pas, 6, 0.14), false, "catmullrom", 0), 24, w * 0.55, 4, false));}
		return out;
	}, [de.join(), vers.join(), seed, pas, w, branches]);
	if (age < 0 || age > dur) return null;
	const f = (1 - Math.pow(age / dur, 2)) * (0.65 + 0.35 * Math.abs(Math.sin(age * 80 + seed)));
	return (<group>
		{geos.map((g, i) => <mesh key={i} geometry={g} renderOrder={5}><meshBasicMaterial color={new THREE.Color("#ffffff").multiplyScalar(2.6 * f)} toneMapped={false} /></mesh>)}
		{geos.map((g, i) => <mesh key={"h" + i} geometry={g} scale={1} renderOrder={4}><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(1.8 * f)} transparent opacity={0.5} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>)}
		{lumiere > 0 && <Point p={lerp(de, vers, 0.5)} c={c} i={lumiere * f} portee={30} />}
	</group>);
};
/** Arcs qui courent sur une armure : `n` petits éclairs entre deux points d'un cylindre autour du corps (`centre` = pieds, `h` hauteur,
 *  `rayon`), redessinés toutes les 2 images pendant `dur`. */
export const ArcsArmure: React.FC<{centre: V3; h?: number; rayon?: number; age: number; dur?: number; c?: string; n?: number; seed?: number}> = ({centre, h = 5.5, rayon = 1.35, age, dur = 0.8, c = "#6ab8ff", n = 6, seed = 3}) => {
	if (age < 0 || age > dur) return null;
	const pas = Math.floor(age * 15), r = alea(seed * 31 + pas * 7);
	return (<group>{Array.from({length: n}, (_, i) => {
		const a = r() * Math.PI * 2, y = 0.8 + r() * (h - 1.2), b = a + (r() - 0.5) * 1.6, y2 = y + (r() - 0.5) * 1.6;
		const P: V3 = add(centre, [Math.cos(a) * rayon, y, Math.sin(a) * rayon]), Q: V3 = add(centre, [Math.cos(b) * rayon, y2, Math.sin(b) * rayon]);
		return <EclairDD key={i + "-" + pas} de={P} vers={Q} age={0.02} dur={0.2} c={c} seed={seed + i + pas} w={0.04} branches={0} lumiere={0} />;
	})}<LumFX p={add(centre, [0, h * 0.55, 0])} c={c} i={40 * (1 - age / dur)} portee={10} /></group>);
};

// ================================================================ flammes : jet qui verdit et se retourne, corps embrasé
/** Jet de flammes de `de` (la main de la Torche) vers `vers` (Fatalis). `vert` 0…1 : le vert gagne depuis la cible ; `retour` 0…1 :
 *  0 = le flot va vers la cible, 1 = il repart vers le tireur (bascule douce) ; `s` = épaisseur. */
export const JetFlammes: React.FC<{de: V3; vers: V3; age: number; vert?: number; retour?: number; s?: number; t?: number; lumiere?: number}> = ({de, vers, age, vert = 0, retour = 0, s = 1, t = 0, lumiere = 40}) => {
	const R = useMemo(() => {const a = alea(5); return Array.from({length: 400}, () => a());}, []);
	if (age < 0) return null;
	const N = 70, kN = cl(age / 0.25), dir = nrm(sub(vers, de)), L = Math.hypot(...sub(vers, de));
	const orange: Spr[] = [], verts: Spr[] = [], lueurs: Spr[] = [];
	const ret = lis(retour);
	for (let i = 0; i < N; i++) {
		const ph = (i / N + age * 1.6 + R[i] * 0.05) % 1;
		const sv = ph * kN, sp = ret > 0.5 ? 1 - sv : sv; // position le long du jet (0 = tireur, 1 = cible)
		const off: V3 = [(R[i + 100] - 0.5) * 0.9 * s * (0.3 + sp), (R[i + 200] - 0.5) * 0.9 * s * (0.3 + sp), (R[i + 300] - 0.5) * 0.9 * s * (0.3 + sp)];
		const pos = add(lerp(de, vers, sp), off), d = ret > 0.5 ? mul(dir, -1) : dir;
		const taille = (0.9 + sp * 1.4) * s, estVert = sp > 1 - vert * 1.05;
		const it: Spr = {p: pos, w: taille * 1.5, h: taille, dir: d, a: 0.85, g: R[i] * 9};
		(estVert ? verts : orange).push(it);
		if (i % 7 === 0) lueurs.push({p: pos, w: taille * 3, h: taille * 3, c: estVert ? "#5aff6a" : "#ff8a2a", a: 0.18});
	}
	return (<group>
		<Sprites forme="flamme" items={orange} t={t} teintes={TEINTES_ORANGE} />
		<Sprites forme="flamme" items={verts} t={t} teintes={TEINTES_VERT} />
		<Sprites forme="doux" melange="additif" items={lueurs} t={t} />
		<LumFX p={lerp(de, vers, 0.6)} c={vert > 0.5 ? "#6aff6a" : "#ff8a3a"} i={lumiere * kN} portee={Math.max(14, L)} />
	</group>);
};
/** Points d'un corps debout (pieds en `centre`, taille 1, bras le long du corps) où naissent les langues de flammes. */
const PTS_CORPS: V3[] = [[0, 5.2, 0], [-0.4, 5.0, 0.2], [0.4, 5.0, -0.2], [-1.5, 3.9, 0], [1.5, 3.9, 0], [-1.5, 2.6, 0.2], [1.5, 2.6, -0.2], [0, 3.6, 0.5], [0, 3.2, -0.5], [-0.5, 1.6, 0.4], [0.5, 1.6, -0.4], [-0.5, 0.4, 0], [0.5, 0.4, 0]];
/** Langues de flammes qui montent de tout le corps de la Torche (`centre` = pieds, `s` = taille du personnage), braises ; `vert` 0…1
 *  (teintes vertes), `pts` = points de naissance (repère du corps) si le personnage n'est pas debout bras le long du corps. */
export const FlammesCorps: React.FC<{centre: V3; t: number; vert?: number; s?: number; pts?: V3[]; lacet?: number; lumiere?: number; langues?: boolean}> = ({centre, t, vert = 0, s = 1, pts = PTS_CORPS, lacet = 0, lumiere = 18, langues: avecLangues = false}) => {
	const R = useMemo(() => {const a = alea(17); return Array.from({length: 600}, () => a());}, []);
	const cs = Math.cos(lacet), sn = Math.sin(lacet), W = (p: V3): V3 => [centre[0] + (p[0] * cs + p[2] * sn) * s, centre[1] + p[1] * s, centre[2] + (-p[0] * sn + p[2] * cs) * s];
	const langues: Spr[] = [], braises: Spr[] = [];
	pts.forEach((p, i) => {
		for (let j = 0; j < 3; j++) {
			const k = i * 3 + j, hh = (0.9 + R[k] * 0.9) * s * (1 + 0.15 * Math.sin(t * (9 + R[k + 50] * 5) + k));
			langues.push({p: W(add(p, [(R[k + 100] - 0.5) * 0.7, -0.2, (R[k + 200] - 0.5) * 0.7])), w: hh, h: hh * 0.7, dir: [(R[k + 300] - 0.5) * 0.3, 1, 0], ancre: 1, g: R[k + 400] * 9, q: 0.1, a: 0.95});
		}
	});
	for (let i = 0; i < 26; i++) {const L = 1.1, ph = ((t + R[i + 500] * L) % L) / L, b = pts[i % pts.length]; braises.push({p: W(add(b, [(R[i] - 0.5) * 2, ph * 3.5, (R[i + 30] - 0.5) * 2])), w: 0.22, h: 0.12, dir: [0, 1, 0], a: 1 - ph, g: R[i + 60]});}
	const T = vert > 0.5 ? TEINTES_VERT : TEINTES_ORANGE;
	// (20/12) les langues de flammes sont désormais PORTÉES par la tenue `torche()` (FlammesTete/Buste/Membre, elles suivent la pose) :
	// ici il ne reste que les braises et la lumière, sauf `langues` explicitement demandé (personnage qui n'est pas `torche()`).
	return (<group>
		{avecLangues && <Sprites forme="langue" items={langues} t={t} teintes={T} />}
		<Sprites forme="braise" melange="additif" items={braises} t={t} teintes={T} />
		<LumFX p={W([0, 3.4, 0.8])} c={vert > 0.5 ? "#7aff6a" : "#ff9a3a"} i={lumiere} portee={12} />
	</group>);
};

// ================================================================ fumée verte au sol
/** Nappe de fumée verte (bouffées en aplats, au ras du sol) dans l'ellipse `rx` × `rz` autour de `centre` ; `k` 0…1 = densité,
 *  dérive lente, lueur verte par en dessous. */
export const FumeeVerte: React.FC<{centre: V3; rx?: number; rz?: number; t: number; k?: number; n?: number; taille?: number}> = ({centre, rx = 14, rz = 10, t, k = 1, n = 46, taille = 1}) => {
	const R = useMemo(() => {const a = alea(23); return Array.from({length: n * 6}, () => a());}, [n]);
	const items: Spr[] = [];
	for (let i = 0; i < n; i++) {
		const a = R[i] * Math.PI * 2, d = Math.sqrt(R[i + n]), x = Math.cos(a) * d * rx + Math.sin(t * 0.25 + i) * 0.8, z = Math.sin(a) * d * rz + Math.cos(t * 0.2 + i * 1.3) * 0.6;
		const s = (1.8 + R[i + 2 * n] * 2.2) * taille;
		items.push({p: add(centre, [x, 0.15 + R[i + 3 * n] * 0.5 * taille, z]), w: s, h: s * 0.45, c: [0.1 + R[i + 4 * n] * 0.05, 0.26 + R[i + 5 * n] * 0.1, 0.12], a: k * (0.6 + 0.25 * Math.sin(t * 0.7 + i)), q: 0.35, g: R[i + 4 * n] * 9, rot: 0});
	}
	return <Sprites forme="fumee" melange="alpha" items={items} t={t} teintes={TEINTES_VERT} alpha={0.6} ordre={2} />;
};

// ================================================================ la Femme invisible : champ de force
/** Bulle de force (rayon `r`, `k` 0…1 = déploiement) : liseré violet-bleu (fresnel), alvéoles hexagonales à peine visibles, onde qui court ;
 *  `choc` 0…1 = onde d'impact plus forte. */
export const ChampForce: React.FC<{p: V3; r?: number; k?: number; t: number; choc?: number}> = ({p, r = 4, k = 1, t, choc = 0}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({
		uniforms: {uT: {value: 0}, uK: {value: 1}, uC: {value: 0}},
		vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
		fragmentShader: `uniform float uT; uniform float uK; uniform float uC; varying vec3 vN; varying vec3 vV; varying vec3 vP;
			float hexa(vec2 p){ p *= 7.0; vec2 q = vec2(p.x * 1.1547, p.y + p.x * 0.57735); vec2 i = floor(q); vec2 f = fract(q); float v = mod(i.x + i.y, 3.0);
				float a = v < 1.0 ? 1.0 - max(f.x, f.y) : (v < 2.0 ? min(f.x, f.y) : abs(f.x - f.y)); return smoothstep(0.0, 0.06, a); }
			void main(){ float f = pow(clamp(1.0 - abs(dot(vN, vV)), 0.0, 1.0), 2.4);
				vec3 d = normalize(vP); vec2 uv = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));
				float h = 1.0 - hexa(uv);
				float onde = smoothstep(0.08, 0.0, abs(fract(d.y * 0.5 + 0.5 - uT * 0.35) - 0.5) - 0.42) * (0.35 + uC);
				vec3 c = mix(vec3(0.45, 0.55, 1.0), vec3(0.75, 0.55, 1.0), f);
				float a = (f * 0.9 + h * 0.10 + onde * 0.25) * uK;
				gl_FragColor = vec4(c * a * 1.5, a); }`,
		transparent: true, depthWrite: false, ...ADDITIF,
	}), []);
	m.uniforms.uT.value = t; m.uniforms.uK.value = cl(k); m.uniforms.uC.value = choc;
	if (k <= 0.01) return null;
	return <mesh geometry={SPHERE} material={m} position={p} scale={r * (0.7 + 0.3 * lis(k))} renderOrder={8} />;
};

// ================================================================ Mr Fantastique : bras étiré
/** Bras étiré de `de` (l'épaule ou la main réelle) à `vers` (la main au bout), légère ondulation qui s'amortit (`t`), bleu de la
 *  combinaison, anneaux plus sombres, poing ganté bleu nuit au bout. `ep` = épaisseur. */
export const BrasElastique: React.FC<{de: V3; vers: V3; t: number; ep?: number; c?: string; gant?: string; onde?: number}> = ({de, vers, t, ep = 0.36, c = "#3a74c8", gant = "#1a2c50", onde = 1}) => {
	const geo = useMemo(() => {
		const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), d = B.clone().sub(A), L = d.length(), u = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
		const pts = Array.from({length: 24}, (_, i) => {const s = i / 23; return A.clone().lerp(B, s).addScaledVector(u, Math.sin(s * Math.PI * 3 - t * 9) * Math.sin(s * Math.PI) * 0.35 * onde).add(new THREE.Vector3(0, Math.sin(s * Math.PI) * L * 0.04, 0));});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, ep, 10, false);
	}, [de.join(), vers.join(), Math.round(t * 30), ep, onde]);
	const tex = toile("fxdd-bras", 64, 256, (g) => {g.fillStyle = c; g.fillRect(0, 0, 64, 256); g.fillStyle = "rgba(10,20,50,0.45)"; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 64, 5); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 64, 2);}, [10, 1]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: tex, roughness: 0.55}), [tex]);
	const d = nrm(sub(vers, de)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...d));
	return (<group>
		<mesh geometry={geo} material={m} castShadow />
		<mesh position={vers} quaternion={q} castShadow><boxGeometry args={[0.78, 0.6, 0.78]} /><meshStandardMaterial color={gant} roughness={0.6} /></mesh>
	</group>);
};

// ================================================================ Spider-Man : tir de toile
const texToile = () => toile("fxdd-toile", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); g.strokeStyle = "#f4f6fa"; g.lineWidth = 5; g.lineCap = "round";
	const r = alea(61);
	for (let i = 0; i < 10; i++) {const a = (i / 10) * Math.PI * 2 + r() * 0.3; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * (180 + r() * 60), 256 + Math.sin(a) * (180 + r() * 60)); g.stroke();}
	for (let k = 1; k <= 4; k++) {g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2, rr = k * 50 * (i % 2 ? 0.9 : 1); i ? g.lineTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr) : g.moveTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr);} g.stroke();}
});
/** Fil de toile de `de` (le poignet) vers `vers` : `k` 0…1 = le fil file (0,15 s suffit), puis éclaboussure en étoile au bout (face au
 *  tireur) ; `mou` 0…1 = le fil se détend et pend (toile lâchée). */
export const TirToile: React.FC<{de: V3; vers: V3; k: number; t?: number; mou?: number; ep?: number}> = ({de, vers, k, mou = 0, ep = 0.04}) => {
	const kk = cl(k), bout = lerp(de, vers, kk), L = Math.hypot(...sub(bout, de));
	const geo = useMemo(() => {
		if (L < 0.05) return null;
		const pts = Array.from({length: 16}, (_, i) => {const s = i / 15, P = lerp(de, bout, s); P[1] -= Math.sin(s * Math.PI) * L * 0.25 * mou; return new THREE.Vector3(...P);});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, ep, 5, false);
	}, [de.join(), bout.join(), mou, ep, L]);
	const m = useMemo(() => new THREE.MeshBasicMaterial({map: texToile(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, toneMapped: false, color: "#f4f6fa"}), []);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nrm(sub(de, vers))));
	return (<group>
		{geo && <mesh geometry={geo}><meshStandardMaterial color="#f4f6fa" roughness={0.5} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>}
		{kk >= 0.999 && mou < 0.3 && <mesh material={m} position={vers} quaternion={q} scale={2.2}><planeGeometry /></mesh>}
	</group>);
};
void sub; void Point;
