// Objets propres à « Le tournoi » (a24, 17/12/2026) : rochers de Bastien (entiers, coupés en deux), soleil concentré en un point, plaque de sable qui
// devient verre (braise → blanc → verre lisse), barrière de bois qui éclate, gong, tableau des combats (affiche en français),
// cuillère, cachot, soleil dans le ciel, ombre qui rit sous le lit. Les mains qui s'effacent sont dans `Perso4` (prop `fantome`).
import React, {useMemo, useRef} from "react";
import {useFrame} from "@react-three/fiber";
import {Reflector} from "three/examples/jsm/objects/Reflector.js";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {boite, cylindre, ADDITIF, Halo} from "./Archi4";
import {alea, halo} from "./Tex4";
import {matLumi, matUni, matJeu, enduit} from "./Mat4";
import {Anneau5, Eclats5, HaloFX} from "./FX5";

const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;

// ---------------------------------------------------------------- rochers
export const MAT_ROC = new THREE.MeshStandardMaterial({color: "#8a7458", roughness: 0.95, flatShading: true, side: THREE.DoubleSide});
const MAT_COUPE = new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.9, 0.9), toneMapped: false, side: THREE.DoubleSide});
const bruitDir = (x: number, y: number, z: number, s: number) => Math.sin(x * 3.1 + s) * Math.cos(y * 2.7 + s * 1.7) * 0.5 + Math.sin(z * 4.3 + s * 0.6 + x * 1.3) * 0.5;
const rocBase = (seed: number): THREE.BufferGeometry => {
	const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute("position");
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const k = 1 + 0.22 * bruitDir(v.x, v.y, v.z, seed); p.setXYZ(i, v.x * k * 1.05, v.y * k * 0.88, v.z * k);}
	g.computeVertexNormals();
	return g;
};
const CACHE_ROC = new Map<string, THREE.BufferGeometry[]>();
/** Rocher entier (0) ou ses deux moitiés (1 : x < 0, 2 : x > 0), coupées au plan x = 0 (arête plane, face de coupe en fan). */
export const rocGeo = (seed: number): THREE.BufferGeometry[] => {
	const cle = String(seed); let r = CACHE_ROC.get(cle);
	if (r) return r;
	const base = rocBase(seed), p = base.getAttribute("position");
	const moitie = (signe: -1 | 1) => {
		const pos: number[] = [];
		for (let f = 0; f < p.count / 3; f++) {
			const cx = (p.getX(f * 3) + p.getX(f * 3 + 1) + p.getX(f * 3 + 2)) / 3;
			if (cx * signe <= 0) continue;
			for (let v = 0; v < 3; v++) {const x = p.getX(f * 3 + v); pos.push(signe > 0 ? Math.max(x, 0) : Math.min(x, 0), p.getY(f * 3 + v), p.getZ(f * 3 + v));}
		}
		// face de coupe : sommets sur x = 0, triés par angle autour de leur centre
		const bord = new Map<string, [number, number]>();
		for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i]) < 1e-6) bord.set(pos[i + 1].toFixed(3) + pos[i + 2].toFixed(3), [pos[i + 1], pos[i + 2]]);
		const pts = [...bord.values()]; const cy = pts.reduce((s, q) => s + q[0], 0) / pts.length, cz = pts.reduce((s, q) => s + q[1], 0) / pts.length;
		pts.sort((a, b) => Math.atan2(a[0] - cy, a[1] - cz) - Math.atan2(b[0] - cy, b[1] - cz));
		const cap: number[] = [];
		for (let i = 0; i < pts.length; i++) {const a = pts[i], b = pts[(i + 1) % pts.length]; cap.push(0, cy, cz, 0, a[0], a[1], 0, b[0], b[1]);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
		const gc = new THREE.BufferGeometry(); gc.setAttribute("position", new THREE.Float32BufferAttribute(cap, 3));
		return [g, gc];
	};
	const [a, ac] = moitie(-1), [b, bc] = moitie(1);
	r = [base, a, ac, b, bc]; CACHE_ROC.set(cle, r);
	return r;
};
export const Roc: React.FC<{p: V3; s?: number; seed?: number; rot?: V3; ombre?: boolean}> = ({p, s = 1, seed = 1, rot = [0, 0, 0], ombre = true}) => (
	<mesh geometry={rocGeo(seed)[0]} material={MAT_ROC} position={p} rotation={rot} scale={s} castShadow={ombre} receiveShadow />
);
/** Rocher coupé en deux par l'épée : `k` 0 = entier, puis les deux moitiés s'écartent (axe de coupe `incl` degrés autour de z), face de coupe qui rougeoie. */
export const RocCoupe: React.FC<{p: V3; s?: number; seed?: number; k: number; incl?: number; ry?: number}> = ({p, s = 1, seed = 1, k, incl = 20, ry = 0}) => {
	const [base, a, ac, b, bc] = rocGeo(seed);
	if (k <= 0) return <mesh geometry={base} material={MAT_ROC} position={p} rotation={[0, ry, 0]} scale={s} castShadow receiveShadow />;
	const e = Math.pow(k, 0.7), tomb = Math.pow(k, 2);
	const lueur = new THREE.Color(2.6, 1.9, 0.9).multiplyScalar(Math.max(0.1, 1 - k * 1.1));
	const Moitie: React.FC<{sig: 1 | -1; g: THREE.BufferGeometry; gc: THREE.BufferGeometry}> = ({sig, g, gc}) => (
		<group position={[sig * (0.04 + 0.8 * e) * s, -tomb * 1.6 * s, 0]} rotation={[0, 0, sig * -0.5 * e]}>
			<mesh geometry={g} material={MAT_ROC} scale={s} castShadow receiveShadow />
			<mesh geometry={gc} scale={s} rotation={[0, sig > 0 ? 0 : Math.PI, 0]}><meshBasicMaterial color={lueur} toneMapped={false} side={THREE.DoubleSide} /></mesh>
		</group>
	);
	return (
		<group position={p} rotation={[0, ry, THREE.MathUtils.degToRad(incl)]}>
			<Moitie sig={-1} g={a} gc={ac} /><Moitie sig={1} g={b} gc={bc} />
		</group>
	);
};

// ---------------------------------------------------------------- soleil concentré
const RS_V = /* glsl */ `varying vec3 vN; varying vec3 vV; varying float vH;
void main() {vH = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;}`;
const RS_F = /* glsl */ `uniform vec3 couleur; uniform float o; varying vec3 vN; varying vec3 vV; varying float vH;
void main() {float e = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.2); float l = 0.3 + 0.7 * pow(clamp(1.0 - vH, 0.0, 1.0), 1.1); gl_FragColor = vec4(couleur * o * e * l, 1.0);}`;
/** Cône de lumière additif large à la source (`de`, rayon r0), qui se resserre vers `vers` (rayon r1) et brille davantage près de `vers`. */
const RayonSoleil: React.FC<{de: V3; vers: V3; r0: number; r1: number; o: number; c?: string}> = ({de, vers, r0, r1, o, c = "#ffe6a0"}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: RS_V, fragmentShader: RS_F, uniforms: {couleur: {value: new THREE.Color()}, o: {value: 0}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...ADDITIF}), []);
	mat.uniforms.couleur.value.set(c); mat.uniforms.o.value = o;
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a), h = d.length();
	const geo = useMemo(() => new THREE.CylinderGeometry(r0, r1, 1, 28, 1, true), [r0, r1]);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
	return <mesh geometry={geo} material={mat} position={a.clone().addScaledVector(d, 0.5).toArray()} quaternion={q} scale={[1, h, 1]} renderOrder={5} />;
};
const FaisceauFin: React.FC<{de: V3; vers: V3; r: number; c: THREE.Color; additif?: boolean; o?: number}> = ({de, vers, r, c, additif, o = 1}) => {
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a), h = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return <mesh position={a.clone().addScaledVector(d, 0.5).toArray()} quaternion={q} scale={[1, h, 1]} renderOrder={6}><cylinderGeometry args={[r, r, 1, 10, 1, true]} />
		<meshBasicMaterial color={c} toneMapped={false} fog={false} depthWrite={false} transparent={!!additif} opacity={o} side={THREE.DoubleSide} {...(additif ? ADDITIF : {})} /></mesh>;
};
/** Rayons de soleil qui convergent vers `main` (conv 0 → large faisceau parallèle, 1 → un seul point), visibles à `vis`, puis un fin faisceau blanc de `main` à `cible` (fais 0…1). */
export const SoleilConcentre: React.FC<{main: V3; cible: V3; conv: number; fais: number; vis?: number; dir?: V3}> = ({main, cible, conv, fais, vis = 1, dir = [-26, 21, 20]}) => {
	const d = new THREE.Vector3(...dir).normalize(), up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
	const u = new THREE.Vector3().crossVectors(d, up).normalize(), w = new THREE.Vector3().crossVectors(d, u);
	const o = vis * (1 - 0.35 * k01(fais, 0, 1));
	const rayons = Array.from({length: 11}, (_, i) => {
		const th = i * 2.399 + 0.3, ro = 2.0 + (i % 4) * 2.6;
		const fin = new THREE.Vector3(...main).addScaledVector(u, Math.cos(th) * ro * (1 - conv)).addScaledVector(w, Math.sin(th) * ro * (1 - conv));
		const ciel = fin.clone().addScaledVector(d, 60).addScaledVector(u, Math.cos(th) * ro * 0.7).addScaledVector(w, Math.sin(th) * ro * 0.7);
		return {fin: fin.toArray() as V3, ciel: ciel.toArray() as V3, r0: 1.6 + (i % 3) * 0.8, r1: 0.14 + 0.7 * (1 - conv)};
	});
	return (
		<group>
			{o > 0.01 && rayons.map((r, i) => <RayonSoleil key={i} de={r.ciel} vers={r.fin} r0={r.r0} r1={r.r1} o={0.9 * o} />)}
			{fais > 0.01 && <>
				<FaisceauFin de={main} vers={cible} r={0.075} c={new THREE.Color(4, 4, 3.4)} />
				<FaisceauFin de={main} vers={cible} r={0.26} c={new THREE.Color(1.3, 1.1, 0.7)} additif o={0.3 * fais} />
				<Halo p={cible} c="#fff6e0" s={3.0} o={0.7 * fais} />
				<HaloFX p={cible} c="#ffffff" s={5.5} o={0.16 * fais} />
				<mesh position={[cible[0], cible[1] + 0.05, cible[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={9}><circleGeometry args={[0.4 * fais, 24]} /><meshBasicMaterial color={new THREE.Color(5, 5, 5)} toneMapped={false} transparent opacity={fais} depthWrite={false} /></mesh>
			</>}
			{conv > 0.25 && <Halo p={main} c="#fff6d8" s={0.5 + 1.3 * lis(k01(conv, 0.25, 1))} o={0.9 * lis(k01(conv, 0.25, 0.9)) * vis} />}
		</group>
	);
};
/** Le soleil dans le ciel (disque blanc + halo) dans la direction `dir` à grande distance. */
export const SoleilCiel: React.FC<{dir?: V3; o?: number}> = ({dir = [-26, 21, 20], o = 1}) => {
	const d = new THREE.Vector3(...dir).normalize().multiplyScalar(260).toArray() as V3;
	return <group>
		<Halo p={d} c="#fff0c0" s={160} o={0.55 * o} /><Halo p={d} c="#ffffff" s={64} o={0.95 * o} />
		<mesh position={d}><sphereGeometry args={[7, 20, 14]} /><meshBasicMaterial color={new THREE.Color(8, 7, 5.5)} toneMapped={false} fog={false} /></mesh>
	</group>;
};

// ---------------------------------------------------------------- sable → verre
const texVerre = () => {
	const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!;
	const f = g.createRadialGradient(256, 256, 20, 256, 256, 256); f.addColorStop(0, "#f2fffb"); f.addColorStop(0.55, "#bdeee6"); f.addColorStop(1, "#6cc4bc");
	g.fillStyle = f; g.fillRect(0, 0, 512, 512);
	const r = alea(77);
	g.lineCap = "round";
	for (let i = 0; i < 16; i++) {const x = r() * 512, y = r() * 512, L = 80 + r() * 190; g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`; g.lineWidth = 3 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.6, y - L * 0.8); g.stroke();}
	for (let i = 0; i < 40; i++) {g.strokeStyle = `rgba(40,120,120,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 512, y = r() * 512; g.arc(x, y, 6 + r() * 30, 0, 7); g.stroke();}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const texFissure = () => {
	const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
	g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 2.5; g.lineCap = "round";
	const r = alea(5);
	for (let i = 0; i < 7; i++) {
		let x = 128, y = 128, a = (i / 7) * 6.28 + r() * 0.4; g.beginPath(); g.moveTo(x, y);
		for (let j = 0; j < 4; j++) {a += (r() - 0.5) * 0.9; const L = 9 + r() * 14 - j * 2; x += Math.cos(a) * L; y += Math.sin(a) * L; g.lineTo(x, y);} g.stroke();
	}
	g.strokeStyle = "rgba(20,90,90,0.9)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(128, 128); g.lineTo(150, 118); g.lineTo(172, 126); g.stroke();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const texBraise = (c0: string, c1: string, c2: string) => {
	const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
	const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, c0); f.addColorStop(0.55, c1); f.addColorStop(0.92, c2); f.addColorStop(1, "rgba(0,0,0,0)");
	g.fillStyle = f; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
let TX: {verre: THREE.Texture; fissure: THREE.Texture; rouge: THREE.Texture; blanc: THREE.Texture} | null = null;
const tx = () => TX ?? (TX = {verre: texVerre(), fissure: texFissure(), rouge: texBraise("#fff2b0", "#ff8a1c", "#9a1408"), blanc: texBraise("#ffffff", "#fff6e6", "#ffe2b0")});
/** Plaque de sable (aire de combat) à l'endroit `p`. */
export const PlaqueSable: React.FC<{p: V3; r?: number}> = ({p, r = 7.2}) => {
	const sable = useMemo(() => matJeu("arene-sable", enduit("sable", "#c8a46a"), 6, {rug: 1}), []);
	const geo = useMemo(() => {const g = new THREE.CircleGeometry(r, 64), q = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i), q.getY(i)); return g;}, [r]);
	return <group position={[p[0], 0.03, p[2]]} rotation={[-Math.PI / 2, 0, 0]}>
		<mesh geometry={geo} material={sable} receiveShadow />
		<mesh position={[0, 0, 0.01]} receiveShadow><ringGeometry args={[r - 0.05, r + 0.45, 64]} /><meshStandardMaterial color="#7a5a34" roughness={1} /></mesh>
	</group>;
};
/** Sable qui rougit (`rouge` 0…1), blanchit (`blanc`), puis devient verre lisse (`verre`) ; `fissure` 0…1 : une fissure minuscule au centre. `R` = rayon final du verre. */
export const VerrePlaque: React.FC<{p: V3; rouge: number; blanc: number; verre: number; fissure?: number; fp?: [number, number]; R?: number; chaud?: number; miroir?: boolean}> = ({p, rouge, blanc, verre, fissure = 0, fp = [0, 0], R = 4.6, chaud = 1, miroir}) => {
	const T = tx();
	const rayon = R * (0.3 + 0.7 * lis(rouge));
	return <group position={[p[0], 0.04, p[2]]}>
		{rouge > 0.01 && verre < 0.98 && <mesh rotation={[-Math.PI / 2, 0, 0]} scale={rayon * 1.05} renderOrder={2}><circleGeometry args={[1, 48]} /><meshBasicMaterial map={T.rouge} color={new THREE.Color(1.6, 1.1, 0.9)} transparent opacity={lis(rouge) * (1 - blanc)} depthWrite={false} toneMapped={false} /></mesh>}
		{blanc > 0.01 && verre < 0.98 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={R * 1.05} renderOrder={3}><circleGeometry args={[1, 48]} /><meshBasicMaterial map={T.blanc} color={new THREE.Color(3, 3, 3)} transparent opacity={lis(blanc) * (1 - verre)} depthWrite={false} toneMapped={false} /></mesh>}
		{verre > 0.01 && <group>
			<mesh position={[0, 0.07, 0]} castShadow receiveShadow><cylinderGeometry args={[R, R * 1.03, 0.16, 64]} /><meshStandardMaterial map={T.verre} color="#ffffff" roughness={0.06} metalness={0.15} emissive={new THREE.Color(1, 1, 1)} emissiveMap={T.verre} emissiveIntensity={0.08 + 1.2 * chaud * (1 - verre) + 0.1} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}><ringGeometry args={[R * 1.02, R * 1.16, 64]} /><meshBasicMaterial color={new THREE.Color(1.6, 0.45, 0.2)} transparent opacity={0.8 * (1 - 0.7 * k01(verre, 0.5, 1))} toneMapped={false} depthWrite={false} /></mesh>
		</group>}
		{miroir && verre > 0.9 && <Miroir p={[0, 0.17, 0]} R={R * 0.99} />}
		{fissure > 0.01 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[fp[0] - p[0], 0.17, fp[1] - p[2]]} renderOrder={6}><planeGeometry args={[1.6 * fissure, 1.6 * fissure]} /><meshBasicMaterial map={T.fissure} transparent depthWrite={false} toneMapped={false} /></mesh>}
		{rouge > 0.05 && verre < 0.9 && <pointLight position={[0, 2.4, 0]} color={blanc > 0.5 ? "#fff0e0" : "#ff7a30"} intensity={26 * Math.min(1, rouge) * (1 - verre)} distance={14} decay={1.6} />}
	</group>;
};

// ---------------------------------------------------------------- barrière de bois
const BOIS = new THREE.MeshStandardMaterial({color: "#7a4e2a", roughness: 0.92});
export const MAT_BOIS = BOIS;
/** Barrière à trois lisses entre poteaux (x de -10,5 à 10,5, pas de 3,5), posée à `p` ; `age` ≥ 0 : une brèche s'ouvre vers +z autour de x = 0. */
export const BarriereBois: React.FC<{p: V3; age?: number}> = ({p, age = -1}) => {
	const casse = age >= 0, a = Math.max(age, 0);
	const posts = [-10.5, -7, -3.5, 0, 3.5, 7, 10.5], segs: {x: number; y: number}[] = [];
	for (let i = 0; i < posts.length - 1; i++) for (const y of [1.0, 2.0, 3.0]) segs.push({x: (posts[i] + posts[i + 1]) / 2, y});
	return <group position={p}>
		{posts.map((x) => {
			const tombe = casse && x === 0, ang = tombe ? -0.9 * Math.min(1, a * 3) : 0;
			return <mesh key={x} geometry={cylindre(0.36, 0.42, 4.2, 8)} material={BOIS} position={[x, 2.1 - (tombe ? 0.5 * Math.min(1, a * 3) : 0), tombe ? 0.5 * a : 0]} rotation={[ang, 0, 0]} castShadow receiveShadow />;
		})}
		{segs.map((s, i) => {
			const proche = Math.abs(s.x) < 4, vol = casse && proche;
			const dir = s.x < 0 ? -1 : 1, e = vol ? a : 0, v = 6 + (i % 3) * 3;
			const pos: V3 = [s.x + (vol ? dir * 0.9 * e : 0), s.y - (vol ? 4.5 * e * e : 0), vol ? v * e : 0];
			return <mesh key={i} geometry={boite(3.3, 0.3, 0.32)} material={BOIS} position={pos} rotation={vol ? [e * (2 + i % 3), e * dir * 2.4, dir * e * 1.4] : [0, 0, 0]} castShadow receiveShadow />;
		})}
		{casse && a < 1.4 && <Eclats5 p={[0, 2.2, 0.5]} age={a} n={22} vitesse={9} taille={0.34} mat={BOIS} dur={1.4} seed={9} />}
	</group>;
};

// ---------------------------------------------------------------- gong
export const Gong: React.FC<{p: V3; ry?: number; age: number}> = ({p, ry = 0, age}) => {
	const vib = age > 0 ? Math.exp(-age * 2.4) * Math.sin(age * 70) * 0.06 : 0, mail = age > -0.35 && age < 0.15 ? (age < 0 ? -0.9 * lis(k01(age, -0.35, -0.04)) : -0.9 * (1 - lis(k01(age, 0, 0.14))) + 0.5 * lis(k01(age, 0, 0.14))) : 0.25;
	const bronze = new THREE.Color("#b88a3a");
	return <group position={p} rotation={[0, ry, 0]}>
		{[-3.2, 3.2].map((x) => <mesh key={x} geometry={boite(0.5, 9.5, 0.5)} material={BOIS} position={[x, 4.75, 0]} castShadow />)}
		<mesh geometry={boite(7.4, 0.5, 0.6)} material={BOIS} position={[0, 9.3, 0]} castShadow />
		<group position={[0, 5.4, 0]} rotation={[vib * 3, 0, vib * 0.5]}>
			<mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[2.6, 2.6, 0.28, 40]} /><meshStandardMaterial color={bronze} roughness={0.28} metalness={0.85} emissive={bronze} emissiveIntensity={0.18 + (age > 0 ? 0.5 * Math.exp(-age * 3) : 0)} /></mesh>
			<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.16]}><circleGeometry args={[0.9, 24]} /><meshStandardMaterial color="#e8c06a" roughness={0.25} metalness={0.9} /></mesh>
		</group>
		<mesh geometry={cylindre(0.03, 0.03, 4, 6)} material={matUni("#3a2a1a", 0.9)} position={[-1.2, 7.4, 0]} rotation={[0, 0, 0.5]} />
		<group position={[0, 5.4, 2.2]} rotation={[mail, 0, 0]}><mesh geometry={cylindre(0.1, 0.1, 3.4, 8)} material={BOIS} position={[0, 0, 1.7]} rotation={[Math.PI / 2, 0, 0]} /><mesh position={[0, 0, 3.5]}><sphereGeometry args={[0.55, 12, 10]} /><meshStandardMaterial color="#5a2a1a" roughness={0.9} /></mesh></group>
		{age > 0 && <><Anneau5 p={[0, 5.4, 0.4]} age={age} rayon={8} dur={0.9} c="#ffe8b0" vertical /><Anneau5 p={[0, 5.4, 0.4]} age={age - 0.18} rayon={6} dur={0.9} c="#ffffff" vertical /></>}
	</group>;
};

// ---------------------------------------------------------------- cuillère
export const Cuillere: React.FC<{s?: number}> = ({s = 1}) => (
	<group scale={s}>
		<mesh geometry={cylindre(0.05, 0.075, 1.5, 6)} position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow><meshStandardMaterial color="#eef1f8" roughness={0.18} metalness={0.7} emissive="#a8b4cc" emissiveIntensity={0.45} /></mesh>
		<mesh position={[0, 0, 0.95]} scale={[0.27, 0.1, 0.4]} castShadow><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#f4f6fc" roughness={0.12} metalness={0.8} emissive="#b8c4dc" emissiveIntensity={0.5} /></mesh>
	</group>
);

// ---------------------------------------------------------------- vague de dalles qui se soulève sous Milo (9a)
const MAT_DALLE = new THREE.MeshStandardMaterial({color: "#8a7c68", roughness: 0.9, flatShading: true});
/** Trois files de dalles qui se soulèvent l'une après l'autre de `z0` vers `z1` (vague qui court sur la piste) ; `age` = s depuis le coup de Bastien. */
export const VagueDalles: React.FC<{z0: number; z1: number; age: number; vitesse?: number}> = ({z0, z1, age, vitesse = 26}) => {
	const N = 11, dalles: React.ReactNode[] = [];
	for (let i = 0; i < N; i++) {
		const f = i / (N - 1), z = mx(z0, z1, f), ta = Math.abs(z - z0) / vitesse, amp = 0.7 + 3.1 * f * f, u = (age - ta) / 0.3;
		for (const x of [-3.6, 0, 3.6]) {
			const lift = u < -1 || u > 2.6 ? 0 : amp * Math.exp(-u * u * 0.5) * (u > 0 ? 1 : 0.6 + 0.4 * (u + 1)) , tilt = -0.5 * (1 - f) * lift / Math.max(amp, 0.1) * Math.sign(z1 - z0) * 0.6;
			if (lift < 0.05) continue;
			dalles.push(<mesh key={`${i}${x}`} geometry={boite(3.2, 0.7, 2.3)} material={MAT_DALLE} position={[x + 0.18 * Math.sin(i * 3 + x), -0.2 + lift, z]} rotation={[tilt, 0.12 * Math.sin(i + x), 0.1 * Math.sin(i * 2 + x)]} castShadow receiveShadow />);
		}
	}
	return <group>{dalles}</group>;
};

// ---------------------------------------------------------------- miroir (verre poli) : vraie réflexion de la scène
export const Miroir: React.FC<{p: V3; R: number; c?: string}> = ({p, R, c = "#c4f2ea"}) => {
	const r = useMemo(() => {const m = new Reflector(new THREE.CircleGeometry(R, 64), {color: new THREE.Color(c), textureWidth: 1024, textureHeight: 1024, clipBias: 0.003}); m.rotation.x = -Math.PI / 2; return m;}, [R, c]);
	return <primitive object={r} position={[p[0], p[1], p[2]]} />;
};

// ---------------------------------------------------------------- tableau des combats (affiche en français)
const afficheCombats = (() => {
	let t: THREE.CanvasTexture | null = null;
	return () => {
		if (t) return t;
		const W = 768, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
		const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, "#eadcb6"); f.addColorStop(1, "#d6c294"); g.fillStyle = f; g.fillRect(0, 0, W, H);
		const r = alea(31); for (let i = 0; i < 260; i++) {g.fillStyle = `rgba(110,80,40,${0.02 + r() * 0.05})`; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 16, 0, 7); g.fill();}
		g.strokeStyle = "rgba(90,60,30,0.6)"; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28);
		const T = (s: string, x: number, y: number, size: number, col: string, w = "bold", al: CanvasTextAlign = "center") => {g.font = `${w} ${size}px Georgia, 'Times New Roman', serif`; g.textAlign = al; g.fillStyle = col; g.fillText(s, x, y);};
		T("TOURNOI D'HIVER", W / 2, 90, 54, "#1a2a6a");
		T("DEMI-FINALE", W / 2, 205, 104, "#7a1010");
		g.strokeStyle = "#7a1010"; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 250); g.lineTo(W - 90, 250); g.stroke();
		g.fillStyle = "#f5d060"; g.fillRect(60, 300, W - 120, 150); g.strokeStyle = "#5a3a14"; g.lineWidth = 6; g.strokeRect(60, 300, W - 120, 150); T("MILO", W / 2, 408, 118, "#14306a");
		T("contre", W / 2, 520, 62, "#2a1a0e", "italic bold");
		g.fillStyle = "#6a3ac8"; g.fillRect(60, 560, W - 120, 150); g.strokeStyle = "#2a1450"; g.strokeRect(60, 560, W - 120, 150); T("ZÉPHINE", W / 2, 668, 118, "#fff2ff");
		g.fillStyle = "#ffe060"; g.beginPath(); g.moveTo(636, 586); g.lineTo(596, 646); g.lineTo(626, 646); g.lineTo(600, 700); g.lineTo(668, 626); g.lineTo(636, 626); g.closePath(); g.fill();
		// petit tableau des combats : huit noms, les battus barrés
		const noms = [["BASTIEN", true], ["MILO", false], ["ELIO", true], ["NAÏA", true], ["ZÉPHINE", false], ["LUNE", true]] as [string, boolean][];
		T("Tableau des combats", W / 2, 775, 38, "#2a1a0e", "bold");
		noms.forEach(([n, battu], i) => {const x = i < 3 ? 130 : 640, y = 820 + (i % 3) * 56, al: CanvasTextAlign = i < 3 ? "left" : "right"; T(n, x, y, 34, battu ? "#8a7a60" : "#14306a", "bold", al);
			if (battu) {const w = g.measureText(n).width; g.strokeStyle = "#7a1010"; g.lineWidth = 5; g.beginPath(); const x0 = i < 3 ? x : x - w; g.moveTo(x0 - 4, y - 12); g.lineTo(x0 + w + 4, y - 12); g.stroke();}});
		g.strokeStyle = "#2a1a0e"; g.lineWidth = 4; g.beginPath(); g.moveTo(330, 815); g.lineTo(384, 815); g.lineTo(384, 870); g.moveTo(438, 870); g.lineTo(438, 815); g.lineTo(390 + 48, 815); g.stroke();
		T("demain, à l'aube", W / 2, 985, 40, "#7a1010", "italic bold");
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
	};
})();
/** Panneau de bois sur deux poteaux avec l'affiche des combats (français). Regarde vers +z. */
export const TableauCombats: React.FC<{p: V3; ry?: number; t: number; vent?: number}> = ({p, ry = 0, t, vent = 0.08}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(3.6, 4.8, 8, 10), []);
	useMemo(() => {const pos = geo.getAttribute("position"); for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.05 + vent * 0.2 * Math.sin(t * 6 + pos.getY(i) * 2 + pos.getX(i))); geo.computeVertexNormals();}, [geo, Math.round(t * 30)]);
	const fer = matUni("#2a2630", 0.5, 0.7);
	return <group position={p} rotation={[0, ry, 0]}>
		{[-2.3, 2.3].map((x) => <mesh key={x} geometry={boite(0.4, 8.6, 0.4)} material={BOIS} position={[x, 4.3, 0]} castShadow receiveShadow />)}
		<mesh geometry={boite(5.5, 6.4, 0.24)} material={BOIS} position={[0, 5.2, 0.02]} castShadow receiveShadow />
		<mesh geometry={boite(6.0, 0.36, 0.5)} material={BOIS} position={[0, 8.6, 0.05]} castShadow />
		<mesh geometry={geo} position={[0, 5.2, 0.2]}><meshStandardMaterial map={afficheCombats()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
		{[[-1.5, 7.3], [1.5, 7.3], [-1.5, 3.1], [1.5, 3.1]].map(([x, y], i) => <mesh key={i} geometry={cylindre(0.09, 0.09, 0.16, 6)} material={fer} position={[x, y, 0.32]} rotation={[Math.PI / 2, 0, 0]} />)}
	</group>;
};

// ---------------------------------------------------------------- cachot (insert éclair)
export const Cachot: React.FC<{t: number}> = ({t}) => {
	const fer = matUni("#34323c", 0.45, 0.85), pierre = useMemo(() => matJeu("cachot", enduit("cachot", "#5c5a62"), 5), []);
	return <group>
		<mesh geometry={boite(30, 16, 0.6)} material={pierre} position={[0, 6, -3]} receiveShadow />
		<mesh geometry={boite(30, 0.5, 16)} material={pierre} position={[0, -0.2, 4]} receiveShadow />
		{/* barreaux à gauche, la chaîne et les menottes bien visibles à droite */}
		{Array.from({length: 5}, (_, i) => <mesh key={i} geometry={cylindre(0.16, 0.16, 13, 8)} material={fer} position={[-4.2 + i * 1.1, 6.2, 0.6]} castShadow />)}
		<mesh geometry={boite(4.6, 0.3, 0.35)} material={fer} position={[-2.0, 3.2, 0.6]} /><mesh geometry={boite(4.6, 0.3, 0.35)} material={fer} position={[-2.0, 9.4, 0.6]} />
		{Array.from({length: 9}, (_, i) => <mesh key={i} position={[2.2 + 0.08 * Math.sin(t * 1.4 + i * 0.4), 10.6 - i * 0.7, -2.5]} rotation={[0, (i % 2) * Math.PI / 2, 0]} castShadow><torusGeometry args={[0.26, 0.08, 6, 12]} /><meshStandardMaterial color="#5a5864" roughness={0.45} metalness={0.9} /></mesh>)}
		<mesh position={[2.2, 4.0, -2.4]} rotation={[0, 0.3, 0]} castShadow><torusGeometry args={[0.8, 0.16, 8, 18]} /><meshStandardMaterial color="#5a5864" roughness={0.4} metalness={0.9} /></mesh>
		<mesh position={[3.5, 4.2, -2.4]} rotation={[0, -0.3, 0]} castShadow><torusGeometry args={[0.8, 0.16, 8, 18]} /><meshStandardMaterial color="#5a5864" roughness={0.4} metalness={0.9} /></mesh>
		<mesh geometry={boite(2.2, 0.4, 0.5)} material={fer} position={[2.8, 10.9, -2.6]} />
		<pointLight position={[-1, 7, 8]} color="#8aa8ff" intensity={110} distance={30} decay={1.5} />
		<pointLight position={[6, 4.5, 3]} color="#ffb070" intensity={70} distance={16} decay={1.6} />
	</group>;
};

// ---------------------------------------------------------------- l'ombre qui rit sous le lit
const texOeil = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!;
	g.fillStyle = "#f4efff"; g.beginPath(); g.moveTo(4, 36); g.quadraticCurveTo(64, -8, 124, 36); g.quadraticCurveTo(64, 70, 4, 36); g.fill();
	g.fillStyle = "#1a0a30"; g.beginPath(); g.ellipse(64, 34, 9, 16, 0, 0, 7); g.fill();
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
const texSourire = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d")!;
	g.fillStyle = "#f6f0ff"; g.beginPath(); g.moveTo(20, 20); g.quadraticCurveTo(256, 190, 492, 20); g.quadraticCurveTo(256, 90, 20, 20); g.fill();
	g.fillStyle = "#1a0a30"; for (let i = 1; i < 8; i++) {const x = 20 + i * 59; g.fillRect(x - 2, 28 + Math.sin(i / 8 * Math.PI) * 38, 4, 22);}
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
/** Masse d'ombre noire avec six yeux qui s'ouvrent l'un après l'autre (à partir de `t0`) puis un grand sourire qui rit (`rire` 0…1 : tremble). Regarde vers +x si `ry` = π/2. */
export const OmbreRieuse: React.FC<{p: V3; ry?: number; t: number; t0: number; rire?: number; s?: number}> = ({p, ry = 0, t, t0, rire = 0, s = 1}) => {
	const sec = rire * 0.05 * Math.sin(t * 90);
	const yeux: [number, number, number][] = [[-1.5, 0.5, 0.9], [0, 0.95, 1.0], [1.5, 0.5, 0.9], [-0.8, -0.1, 0.8], [0.8, -0.1, 0.8], [0, 0.35, 0.7]];
	return <group position={[p[0] + sec, p[1], p[2]]} rotation={[0, ry, 0]} scale={s}>
		<mesh scale={[3.2, 1.05, 1]} position={[0, 0.2, 0.05]}><circleGeometry args={[1, 40]} /><meshBasicMaterial color="#020104" /></mesh>
		{yeux.map(([x, y, sc], i) => {const o = lis(k01(t, t0 + i * 0.1, t0 + i * 0.1 + 0.3)); return o > 0.01 ? <mesh key={i} position={[x, y, 0.75]} scale={[0.62 * sc, 0.31 * sc * (0.3 + 0.7 * o) * (1 - 0.35 * rire), 1]} renderOrder={8}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texOeil()} transparent opacity={o} depthWrite={false} toneMapped={false} color={new THREE.Color(1.7, 1.0, 3.0)} /></mesh> : null;})}
		{lis(k01(t, t0 + 0.7, t0 + 1.0)) > 0.01 && <mesh position={[0, -0.78, 0.8]} scale={[2.3 * (1 + 0.04 * rire * Math.sin(t * 40)), 0.72 * lis(k01(t, t0 + 0.7, t0 + 1.0)), 1]} renderOrder={8}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texSourire()} transparent opacity={lis(k01(t, t0 + 0.7, t0 + 1.0))} depthWrite={false} toneMapped={false} color={new THREE.Color(1.5, 1.1, 2.2)} /></mesh>}
		<pointLight position={[0, 0.2, 1.6]} color="#9a60ff" intensity={5 * lis(k01(t, t0, t0 + 0.6))} distance={7} decay={1.6} />
	</group>;
};

const INVISIBLE = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false});
/** Enveloppe qui rend invisible tout ce qu'elle contient mais lui laisse projeter son ombre (l'ombre d'un personnage qui n'est plus là : 19b, 20b). */
export const OmbreSeule: React.FC<{children: React.ReactNode}> = ({children}) => {
	const ref = useRef<THREE.Group>(null);
	useFrame(() => {if (ref.current) ref.current.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) {m.material = Array.isArray(m.material) ? m.material.map(() => INVISIBLE) : INVISIBLE; m.castShadow = true; m.receiveShadow = false;}});});
	return <group ref={ref}>{children}</group>;
};

// ---------------------------------------------------------------- a24 v4 : combat de Côme contre Naïa (colonne d'eau, bulles, flamme bleue, vapeur)
const VERT_COL = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = position; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG_COL = `uniform float uT; uniform float uBout; uniform float uO; uniform float uTrait; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uBleu; uniform float uFeu;
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  float fr = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
  float y = vUv.y, a = vUv.x;
  // filets torsadés qui montent, plus serrés et plus agités quand l'eau bout
  float sp = fract(a * 9.0 + y * 2.2 - uT * (0.55 + 1.4 * uBout));
  float fil = smoothstep(0.80, 0.9, sp) * (1.0 - smoothstep(0.9, 0.97, sp));
  float nz = n2(vec2(a * 22.0, y * 7.0 - uT * (1.2 + 3.0 * uBout)));
  float ecume = smoothstep(0.72 - 0.25 * uBout, 0.9, nz);
  vec3 c = mix(uC1, uC2, clamp(fr * 1.4 + 0.15 * nz, 0.0, 1.0));
  c = mix(c, uC3, clamp((fil * 0.8 + ecume * (0.5 + 0.5 * uBout)) * uTrait + smoothstep(0.75, 1.0, fr) * 0.7 * (0.4 + 0.6 * uTrait), 0.0, 1.0));
  // la flamme bleue au centre éclaire l'eau de l'intérieur (plus fort au milieu de la face, à mi-hauteur basse)
  float coeur = (1.0 - fr) * exp(-pow((y - 0.12) * 3.2, 2.0));
  c += uBleu * uFeu * (0.12 + 0.6 * coeur) * (0.8 + 0.2 * sin(uT * 17.0));
  float al = clamp(0.10 + 0.55 * pow(fr, 1.6) * (0.5 + 0.5 * uTrait) + (0.22 * fil + 0.3 * ecume * (0.3 + uBout)) * uTrait, 0.0, 0.9) * uO;
  gl_FragColor = vec4(max(c, vec3(0.0)), clamp(al, 0.0, 1.0));
}`;
const lin3 = (c: string) => new THREE.Color(c);
/** Colonne d'eau « haute comme une tour » (Naïa) : cylindre translucide (le prisonnier se voit au travers), filets torsadés qui montent,
 *  écume, liseré clair sur les bords ; `nais` 0…1 = la colonne monte du sol ; `bout` 0…1 = l'eau bout (filets et écume affolés,
 *  surface qui gonfle) ; `feu` 0…1 = la flamme bleue l'éclaire de l'intérieur ; `o` = opacité globale (0 = disparue). Couronne
 *  d'écume en pointes au sommet. */
export const ColonneEau: React.FC<{p: V3; t: number; h?: number; r?: number; nais?: number; bout?: number; feu?: number; o?: number; trait?: number}> = ({p, t, h = 22, r = 3.4, nais = 1, bout = 0, feu = 0, o = 1, trait = 1}) => {
	const mats = useMemo(() => [THREE.BackSide, THREE.FrontSide].map((side) => new THREE.ShaderMaterial({vertexShader: VERT_COL, fragmentShader: FRAG_COL, transparent: true, depthWrite: false, side,
		uniforms: {uT: {value: 0}, uBout: {value: 0}, uO: {value: 1}, uFeu: {value: 0}, uTrait: {value: 1}, uC1: {value: lin3("#0a3f9a")}, uC2: {value: lin3("#2a9ae8")}, uC3: {value: lin3("#d8f6ff")}, uBleu: {value: new THREE.Color(0.35, 0.75, 2.2)}}})), []);
	const geo = useMemo(() => {
		const g = new THREE.CylinderGeometry(1, 1.12, 1, 40, 24, true); g.translate(0, 0.5, 0);
		return g;
	}, []);
	const pointes = useMemo(() => {const q = alea(71); return Array.from({length: 14}, (_, i) => ({a: (i / 14) * Math.PI * 2 + q() * 0.3, l: 1 + q() * 1.6, tilt: 0.3 + q() * 0.5, ph: q() * 6}));}, []);
	if (o <= 0.01 || nais <= 0.001) return null;
	const H = h * nais, gonfle = 1 + 0.05 * bout * Math.sin(t * 13) + 0.03 * bout;
	for (const m of mats) {const U = m.uniforms; U.uT.value = t; U.uBout.value = cl(bout, 0, 1); U.uO.value = cl(o, 0, 1); U.uFeu.value = cl(feu, 0, 1); U.uTrait.value = cl(trait, 0, 1);}
	return (
		<group position={p}>
			<mesh geometry={geo} material={mats[0]} scale={[r * gonfle, H, r * gonfle]} rotation={[0, t * 0.6, 0]} renderOrder={7} />
			<mesh geometry={geo} material={mats[1]} scale={[r * gonfle, H, r * gonfle]} rotation={[0, t * 0.6, 0]} renderOrder={8} />
			{pointes.map((q, i) => {const k = 0.6 + 0.4 * Math.sin(t * (6 + 8 * bout) + q.ph);
				return <group key={i} position={[0, H, 0]} rotation={[0, -q.a, 0]}><mesh position={[r * 0.85, 0, 0]} rotation={[0, 0, -q.tilt]} scale={[0.34 * r / 3.4, q.l * k * (1 + bout) * r / 3.4, 0.34 * r / 3.4]} renderOrder={9}>
					<coneGeometry args={[1, 1, 5, 1]} /><meshBasicMaterial color={new THREE.Color(1.2, 1.35, 1.45)} toneMapped={false} transparent opacity={0.9 * o} depthWrite={false} /></mesh></group>;})}
			<pointLight position={[0, Math.min(H, 4), 0]} color={feu > 0 ? "#3f8cff" : "#5ab8ff"} intensity={30 * o * (1 + 3 * feu)} distance={24} decay={1.5} />
		</group>
	);
};
const GEO_BULLE = new THREE.IcosahedronGeometry(1, 1);
const MAT_BULLE = new THREE.MeshBasicMaterial({color: new THREE.Color(1.15, 1.35, 1.5), toneMapped: false, transparent: true, opacity: 0.75, depthWrite: false});
const MAT_BULLE_C = new THREE.MeshBasicMaterial({color: new THREE.Color(0.35, 0.75, 1.3), toneMapped: false, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.BackSide});
// bulles éclairées par la flamme bleue (a24 v5)
const MAT_BULLE_B = new THREE.MeshBasicMaterial({color: new THREE.Color(0.9, 1.4, 2.6), toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false});
const MAT_BULLE_CB = new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 0.55, 2.0), toneMapped: false, transparent: true, opacity: 0.65, depthWrite: false, side: THREE.BackSide});
/** Bulles qui montent dans la colonne (rayon `r`, hauteur `h`) : petites et rares au repos, grosses, nombreuses et rapides quand
 *  `bout` monte (l'eau bout) ; chaque bulle = cœur clair + liseré. */
export const BullesEau: React.FC<{p: V3; t: number; r?: number; h?: number; n?: number; bout?: number; o?: number; bleu?: number}> = ({p, t, r = 3, h = 20, n = 46, bout = 0, o = 1, bleu = 0}) => {
	const B = useMemo(() => {const q = alea(33); return Array.from({length: n}, () => ({a: q() * 6.28, rr: Math.sqrt(q()), v: 0.6 + q(), ph: q(), s: 0.08 + q() * 0.12, seuil: q()}));}, [n]);
	if (o <= 0.01) return null;
	return <group position={p}>{B.map((b, i) => {
		if (b.seuil > 0.35 + 0.65 * bout) return null;
		const v = (2 + 7 * bout) * b.v, y = ((t * v / h + b.ph) % 1) * h, w = Math.sin(t * 5 + i) * 0.15 * (1 + bout);
		const s = (b.s + 0.35 * bout * b.v) * (0.6 + 0.6 * y / h) * o;
		const x = Math.cos(b.a + w) * b.rr * r * 0.9, z = Math.sin(b.a + w) * b.rr * r * 0.9;
		return <group key={i} position={[x, y, z]} scale={s}><mesh geometry={GEO_BULLE} material={bleu > 0.5 ? MAT_BULLE_CB : MAT_BULLE_C} renderOrder={9} /><mesh geometry={GEO_BULLE} material={bleu > 0.5 ? MAT_BULLE_B : MAT_BULLE} scale={0.55} position={[0.25, 0.3, 0.3]} renderOrder={10} /></group>;
	})}</group>;
};
/** Flamme bleue de Côme (le feu qui brûle sous l'eau) : `Feu5` aux teintes bleues autour du corps + couronne de petites flammes. */
export const TEINTES_BLEU: [string, string, string] = ["#ffffff", "#7cc8ff", "#1f5cff"];
const GEO_BOUFFEE = new THREE.IcosahedronGeometry(1, 3);
const VERT_VAP = `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG_VAP = `uniform float uO; varying vec3 vN; varying vec3 vV;
void main(){ vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.45, 0.85, 0.35)));
  vec3 c = l > 0.35 ? vec3(1.0, 1.0, 1.0) : l > -0.15 ? vec3(0.86, 0.9, 0.97) : vec3(0.66, 0.74, 0.88);
  float rim = smoothstep(0.55, 0.9, 1.0 - clamp(dot(n, normalize(vV)), 0.0, 1.0));
  c = mix(c, vec3(1.0), rim * 0.35);
  gl_FragColor = vec4(c * 1.04, clamp(uO, 0.0, 1.0)); }`;
const matsVapeur = new Map<number, THREE.ShaderMaterial>();
/** Matière d'une bouffée de vapeur en 3 aplats fixes (blanc, gris-bleu, ombre bleutée ; lumière d'en haut à gauche, sans le soleil
 *  chaud de l'arène qui la rendait crème), opacité quantifiée (une matière par palier : jamais deux bouffées qui écrasent
 *  l'opacité l'une de l'autre). */
const matVapeur = (o: number) => {
	const k = Math.round(cl(o, 0, 1) * 12);
	let m = matsVapeur.get(k);
	if (!m) {m = new THREE.ShaderMaterial({vertexShader: VERT_VAP, fragmentShader: FRAG_VAP, uniforms: {uO: {value: k / 12}}, transparent: k < 12, depthWrite: k >= 12}); matsVapeur.set(k, m);}
	return m;
};
type Bouffee = {a: number; d: number; y: number; s: number; del: number; sub: [number, number, number, number][]};
/** Explosion de vapeur (la colonne qui éclate) : des bouffées en cumulus blancs à ombre bleutée jaillissent du centre, filent le
 *  long du sol jusqu'à `R`, gonflent et montent, puis se dissipent (`dur`). `age` en s depuis l'explosion. `haut` = part qui monte. */
export const NuageVapeur: React.FC<{p: V3; age: number; R?: number; n?: number; dur?: number; haut?: number; seed?: number; s?: number; evite?: V3; rEvite?: number}> = ({p, age, R = 26, n = 46, dur = 4.5, haut = 1, seed = 5, s = 1, evite, rEvite = 10}) => {
	const B = useMemo<Bouffee[]>(() => {const q = alea(seed * 13 + 1); return Array.from({length: n}, (_, i) => ({a: q() * 6.28, d: (0.25 + 0.75 * Math.sqrt(q())) * R, y: q() * q() * 14 * haut, s: (1.8 + q() * 2.6) * s, del: q() * 0.12 + (i % 5) * 0.015,
		sub: Array.from({length: 3}, () => [(q() - 0.5) * 1.4, (q() - 0.2) * 0.9, (q() - 0.5) * 1.4, 0.55 + q() * 0.45] as [number, number, number, number])}));}, [n, R, haut, seed, s]);
	if (age < 0 || age > dur) return null;
	const fin = 1 - COURBES_V(cl((age - dur * 0.55) / (dur * 0.45), 0, 1));
	return <group position={p}>{B.map((b, i) => {
		const u = age - b.del; if (u <= 0) return null;
		const k = 1 - Math.pow(1 - cl(u / 0.9, 0, 1), 3), r = b.d * k, y = b.y * k + u * 0.6 * haut + 1.0;
		const sc = b.s * (0.25 + 0.75 * k) * (1 + 0.08 * u) * (0.75 + 0.25 * fin);
		const px = Math.sin(b.a) * r, pz = Math.cos(b.a) * r;
		// `evite` (a24 v5) : une bouffée qui arrive sur la caméra fond (au plus quelques images plein cadre)
		const dc = evite ? Math.hypot(p[0] + px - evite[0], p[1] + y - evite[1], p[2] + pz - evite[2]) - sc : 99, ke = evite ? cl((dc - 1) / rEvite, 0, 1) : 1;
		if (ke <= 0.02) return null;
		const m = matVapeur(fin * ke);
		return <group key={i} position={[Math.sin(b.a) * r, y, Math.cos(b.a) * r]} rotation={[0, b.a + u * 0.2, 0]}>
			{b.sub.map((q, j) => <mesh key={j} geometry={GEO_BOUFFEE} material={m} position={[q[0] * sc, q[1] * sc, q[2] * sc]} scale={sc * q[3] * (1 + 0.04 * Math.sin(u * 3 + j + i))} />)}
		</group>;
	})}</group>;
};
const COURBES_V = (x: number) => x * x * (3 - 2 * x);
/** Vapeur qui stagne (l'arène envahie, les cheveux qui fument) : bouffées posées autour de `p` dans un rayon `R`, qui roulent
 *  lentement, montent et se renouvellent (cycle `cycle` s) ; `o` = densité 0…1. */
export const VapeurStagne: React.FC<{p: V3; t: number; R?: number; n?: number; s?: number; o?: number; haut?: number; cycle?: number; seed?: number}> = ({p, t, R = 8, n = 18, s = 1, o = 1, haut = 1, cycle = 2.4, seed = 9}) => {
	const B = useMemo(() => {const q = alea(seed * 7 + 3); return Array.from({length: n}, () => ({a: q() * 6.28, d: Math.sqrt(q()) * R, ph: q(), s: (0.6 + q()) * s, dx: (q() - 0.5) * 2}));}, [n, R, s, seed]);
	if (o <= 0.01) return null;
	return <group position={p}>{B.map((b, i) => {
		const u = ((t / cycle) + b.ph) % 1, vie = Math.sin(Math.PI * u), y = u * 3 * haut;
		const sc = b.s * (0.5 + 0.7 * u) * vie;
		if (sc < 0.02) return null;
		return <mesh key={i} geometry={GEO_BOUFFEE} material={matVapeur(o * (0.35 + 0.65 * vie))} position={[Math.sin(b.a) * b.d + b.dx * u, y, Math.cos(b.a) * b.d]} scale={sc} />;
	})}</group>;
};

export {matLumi, ADDITIF, halo};
