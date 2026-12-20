// Objets de maison et petits objets magiques (kit cubique t4, 19/12/2026, nés de « La minute grise », ville-absurde).
// Aucune dépendance à un fichier de chaîne : three + react + briques de la bibliothèque. Unités du monde t4 (un personnage de
// taille 1 fait ~5,2 de haut, une main R6 fait 1 de large : 1 m ≈ 3,4 unités).
//  - `ClefSoleil` : grosse clé dorée, anneau gravé d'un soleil ; pend depuis son œillet (origine) le long de -y, gravure vers +z.
//  - `PierreChaude` : galet qui rougeoie (fissures émissives, lueur douce) et air chaud qui ondule au-dessus.
//  - `BocalVerre`, `BocalLucioles` : bocal de verre à couvercle de fer-blanc ; lucioles qui volent et clignent dedans.
//  - `Chausson` : pantoufle de feutre (unie ou écossaise, col de laine) ; `mouille` = gouttes de rosée qui brillent, `goutte` = une
//    goutte qui glisse puis tombe. Repère d'un pied de Perso4 (`extraPiedD/G`) : semelle à y 0, pointe vers +z.
//  - `FichePaie` : bulletin de paie (côté jour / côté nuit) tenu par le haut, pend le long de -y, face +z.
//  - `BolSoupe` : bol de faïence et sa soupe (légumes, croûtons), `remous`, vapeur.
//  - `CadrePhoto` : cadre posé sur son chevalet, photo vers +z, dos de carton vers -z (la photo n'est jamais montrée).
//  - `Telephone`, `CombineTelephone` : téléphone fixe à cadran (base + combiné, fil en spirale) et combiné seul pour la main.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
const memoMat = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const mat = (c: string, rough = 0.7, metal = 0, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
	memoMat(`m|${c}|${rough}|${metal}|${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({color: c, roughness: rough, metalness: metal, ...o}));
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoGeo = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k) as T | undefined; if (!g) {g = f(); cacheG.set(k, g);} return g;};
const rbox = (w: number, h: number, d: number, r = 0.08, s = 3) => memoGeo(`rb${w},${h},${d},${r},${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)));
/** Hasard reproductible. */
const alea = (s: number) => {let x = (s * 9301 + 49297) % 233280 || 1; return () => {x = (x * 9301 + 49297) % 233280; return x / 233280;};};
const cacheT = new Map<string, THREE.CanvasTexture>();
const toile = (k: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, srgb = true) => {
	let t = cacheT.get(k);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cacheT.set(k, t);}
	return t;
};
/** Carte de normales tirée d'une carte de hauteur dessinée en gris (blanc = haut). */
const normaleDe = (k: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, force = 2) => {
	let t = cacheT.get(k);
	if (!t) {
		const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; dessin(g);
		const src = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), H = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const dx = (H(x + 1, y) - H(x - 1, y)) * force, dy = (H(x, y + 1) - H(x, y - 1)) * force, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
			out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
		}
		g.putImageData(out, 0, 0); t = new THREE.CanvasTexture(c); cacheT.set(k, t);
	}
	return t;
};
/** Mélange additif qui ne touche pas l'alpha (le flou de profondeur ne floute pas toute l'image). */
const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
const texHalo = () => toile("om-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});
const Halo: React.FC<{p?: V3; c: string; s: number; o: number}> = ({p = [0, 0, 0], c, s, o}) => (
	<sprite position={p} scale={[s, s, 1]} renderOrder={12}><spriteMaterial map={texHalo()} color={c} transparent opacity={o} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
);
/** Or lisible sans carte d'environnement : métal à moitié, un peu d'émissif (sinon il sort brun-noir). */
const OR = (c = "#e2b23e") => mat(c, 0.32, 0.55, {emissive: new THREE.Color(c).multiplyScalar(0.12), clearcoat: 0.4, clearcoatRoughness: 0.3});

// ================================================================ la clé au soleil
const SOLEIL_GRAVE = (g: CanvasRenderingContext2D, S: number, haut: boolean) => {
	// haut = carte de hauteur (gris) ; sinon couleur (creux brun doré)
	const c = S / 2;
	g.fillStyle = haut ? "#b0b0b0" : "#e6b842"; g.fillRect(0, 0, S, S);
	if (!haut) {const d = g.createRadialGradient(c * 0.7, c * 0.6, 0, c, c, c); d.addColorStop(0, "#fbe08a"); d.addColorStop(1, "#c8922a"); g.fillStyle = d; g.fillRect(0, 0, S, S);}
	const creux = haut ? "#3a3a3a" : "#7a5214";
	g.strokeStyle = creux; g.fillStyle = creux; g.lineCap = "round";
	// bord en relief (liseré) puis soleil gravé : disque, 12 rayons alternés droits et ondulés, visage simple
	g.lineWidth = S * 0.035; g.beginPath(); g.arc(c, c, S * 0.44, 0, 7); g.stroke();
	g.lineWidth = S * 0.03; g.beginPath(); g.arc(c, c, S * 0.17, 0, 7); g.stroke();
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2, r0 = S * 0.21, r1 = i % 2 ? S * 0.33 : S * 0.38;
		g.beginPath();
		if (i % 2) {g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); for (let u = 0; u <= 1.001; u += 0.1) {const r = r0 + (r1 - r0) * u, o = Math.sin(u * Math.PI * 2) * 0.09; g.lineTo(c + Math.cos(a + o) * r, c + Math.sin(a + o) * r);}}
		else {g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);}
		g.stroke();
	}
	// petits yeux et sourire du soleil
	g.lineWidth = S * 0.018;
	for (const k of [-1, 1]) {g.beginPath(); g.arc(c + k * S * 0.06, c - S * 0.03, S * 0.022, Math.PI * 1.1, Math.PI * 1.9); g.stroke();}
	g.beginPath(); g.arc(c, c + S * 0.01, S * 0.07, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
};
/** @brique objets — grosse clé dorée ancienne dont l'anneau est un disque gravé d'un soleil (rayons droits et ondulés, petit visage) ; pend depuis son œillet (origine) le long de -y, gravure vers +z, ~0,95 de long × `s` ; `eclat` 0…1 = éclat de soleil sur l'or (étoile + halo) ; `c` = teinte de l'or */
export const ClefSoleil: React.FC<{s?: number; eclat?: number; c?: string; t?: number}> = ({s = 1, eclat = 0, c = "#e2b23e", t = 0}) => {
	const or = OR(c);
	const disque = memoMat(`clef-disque-${c}`, () => new THREE.MeshPhysicalMaterial({map: toile("clef-soleil-c", 256, 256, (g) => SOLEIL_GRAVE(g, 256, false)),
		normalMap: normaleDe("clef-soleil-n", 256, 256, (g) => SOLEIL_GRAVE(g, 256, true), 3.2), roughness: 0.3, metalness: 0.5, emissive: new THREE.Color(c).multiplyScalar(0.1), clearcoat: 0.4}));
	const R = 0.23, Y = -0.08 - R;
	return (<group scale={s}>
		{/* œillet pour le cordon */}
		<mesh material={or} position={[0, -0.04, 0]}><torusGeometry args={[0.055, 0.018, 8, 16]} /></mesh>
		{/* anneau : disque épais à bord torique, face gravée devant et derrière */}
		<mesh material={or} position={[0, Y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[R, R, 0.06, 32]} /></mesh>
		<mesh material={or} position={[0, Y, 0]}><torusGeometry args={[R, 0.03, 8, 36]} /></mesh>
		<mesh material={disque} position={[0, Y, 0.031]}><circleGeometry args={[R * 0.98, 32]} /></mesh>
		<mesh material={disque} position={[0, Y, -0.031]} rotation={[0, Math.PI, 0]}><circleGeometry args={[R * 0.98, 32]} /></mesh>
		{/* collet et tige */}
		<mesh material={or} position={[0, Y - R - 0.03, 0]} castShadow><cylinderGeometry args={[0.055, 0.045, 0.07, 12]} /></mesh>
		<mesh material={or} position={[0, Y - R - 0.04 - 0.25, 0]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.5, 10]} /></mesh>
		<mesh material={or} position={[0, Y - R - 0.12, 0]}><torusGeometry args={[0.045, 0.012, 6, 12]} /></mesh>
		{/* panneton : deux dents */}
		<mesh material={or} position={[0.07, Y - R - 0.44, 0]} castShadow><boxGeometry args={[0.12, 0.08, 0.05]} /></mesh>
		<mesh material={or} position={[0.06, Y - R - 0.53, 0]} castShadow><boxGeometry args={[0.1, 0.06, 0.05]} /></mesh>
		<mesh material={or} position={[0, Y - R - 0.555, 0]}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
		{eclat > 0 && <Halo p={[0.1, Y + 0.08, 0.08]} c="#fff2c0" s={0.35 + 0.25 * eclat * (0.85 + 0.15 * Math.sin(t * 9))} o={0.55 * eclat} />}
	</group>);
};

// ================================================================ la pierre chaude
const GALET = (() => {
	const g = new THREE.IcosahedronGeometry(1, 2), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(77);
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.9 + r() * 0.12); v.y *= 0.62; v.x *= 1.12; p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
})();
const texFissures = (couleur: boolean) => toile(`pierre-fissures-${couleur}`, 256, 128, (g) => {
	const r = alea(5);
	g.fillStyle = couleur ? "#9a8a80" : "#000000"; g.fillRect(0, 0, 256, 128);
	if (couleur) for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "20,16,14" : "120,104,96"},${0.15 + r() * 0.2})`; g.fillRect(r() * 256, r() * 128, 2 + r() * 3, 2 + r() * 3);}
	// fissures ramifiées
	g.strokeStyle = couleur ? "#1c1412" : "#ffffff"; g.lineCap = "round";
	for (let k = 0; k < 9; k++) {
		let x = r() * 256, y = r() * 128, a = r() * 6.28; g.lineWidth = couleur ? 2.2 : 3.2; g.beginPath(); g.moveTo(x, y);
		for (let j = 0; j < 9; j++) {a += (r() - 0.5) * 1.2; x += Math.cos(a) * 11; y += Math.sin(a) * 7; g.lineTo(x, y);} g.stroke();
	}
	if (!couleur) {g.globalCompositeOperation = "lighter"; g.filter = "blur(4px)"; g.drawImage(g.canvas, 0, 0); g.filter = "none";}
});
/** Ruban de chaleur : bande verticale qui ondule (vertex shader), claire, s'efface en montant. */
const CHALEUR_V = /* glsl */ `uniform float t; uniform float ph; varying vec2 vUv; void main() {vUv = uv; vec3 p = position; p.x += sin(p.y * 9.0 - t * 6.0 + ph) * 0.07 * (0.35 + uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);}`;
const CHALEUR_F = /* glsl */ `uniform vec3 c; uniform float o; uniform float t; varying vec2 vUv; void main() {float bord = 1.0 - smoothstep(0.0, 0.5, abs(vUv.x - 0.5)); float h = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)); float coupe = smoothstep(0.2, 0.6, sin(vUv.y * 9.0 - t * 2.0) * 0.5 + 0.5); gl_FragColor = vec4(c * o * bord * h * coupe, 1.0);}`;
/** @brique objets — pierre chaude : galet sombre (~0,55 × `s` de large) aux fissures orangées qui rougeoient en respirant, lueur douce et air chaud qui ondule au-dessus (rubans clairs) ; `t` (s), `chaleur` 0…1 (éteinte → braise douce), `ondule` (bool), `lumiere` = vraie lumière ponctuelle orangée (0 = aucune ; ≤ 6 près d'un visage) */
export const PierreChaude: React.FC<{t?: number; s?: number; chaleur?: number; ondule?: boolean; lumiere?: number}> = ({t = 0, s = 1, chaleur = 1, ondule = true, lumiere = 0}) => {
	const k = Math.max(0, Math.min(1, chaleur)), souffle = 0.85 + 0.15 * Math.sin(t * 2.4);
	const m = memoMat("pierre-chaude", () => new THREE.MeshStandardMaterial({map: texFissures(true), emissive: new THREE.Color("#ff6a1c"), emissiveMap: texFissures(false), roughness: 0.85}));
	(m as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * k * souffle;
	const rubans = useMemo(() => [0, 1, 2].map((i) => new THREE.ShaderMaterial({vertexShader: CHALEUR_V, fragmentShader: CHALEUR_F, uniforms: {t: {value: 0}, ph: {value: i * 2.1}, c: {value: new THREE.Color("#ffd6a0")}, o: {value: 0}},
		transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...ADDITIF})), []);
	rubans.forEach((r) => {r.uniforms.t.value = t; r.uniforms.o.value = 0.55 * k;});
	return (<group scale={s}>
		<mesh geometry={GALET} material={m} scale={0.44} position={[0, 0.27, 0]} castShadow receiveShadow />
		{k > 0.02 && <Halo p={[0, 0.25, 0]} c="#ff9a4a" s={1.2 + 0.15 * souffle} o={0.3 * k} />}
		{ondule && k > 0.02 && rubans.map((r, i) => <mesh key={i} material={r} position={[(i - 1) * 0.16, 0.85 + (i % 2) * 0.08, (i - 1) * 0.04]} rotation={[0, rad(i * 25 - 25), 0]} renderOrder={11}><planeGeometry args={[0.035, 0.8, 1, 24]} /></mesh>)}
		{lumiere > 0 && k > 0.02 && <pointLight color="#ff8a3a" intensity={lumiere * k * souffle} distance={5} decay={2} position={[0, 0.3, 0]} />}
	</group>);
};

// ================================================================ le bocal et ses lucioles
/** @brique objets — bocal de verre vide (~0,9 × `s` de haut, rayon 0,44) : verre fin, bords, couvercle de fer-blanc strié, ficelle ; base à y 0 ; `ry` en degrés ; `children` posés dedans */
export const BocalVerre: React.FC<{p?: V3; s?: number; ry?: number; children?: React.ReactNode}> = ({p = [0, 0, 0], s = 1, ry = 0, children}) => {
	const verre = memoMat("bv-verre", () => new THREE.MeshStandardMaterial({color: "#d8ecff", roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide}));
	const bord = memoMat("bv-bord", () => new THREE.MeshStandardMaterial({color: "#e8f4ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false}));
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		{children}
		<mesh material={verre} position={[0, 0.44, 0]} renderOrder={9}><cylinderGeometry args={[0.42, 0.44, 0.88, 28, 1, true]} /></mesh>
		<mesh material={verre} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={9}><circleGeometry args={[0.44, 28]} /></mesh>
		<mesh material={bord} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.37, 0.035, 6, 28]} /></mesh>
		<mesh material={bord} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.43, 0.025, 6, 28]} /></mesh>
		<mesh position={[0, 0.98, 0]} castShadow material={mat("#9aa0a8", 0.35, 0.8)}><cylinderGeometry args={[0.4, 0.4, 0.14, 28]} /></mesh>
		<mesh position={[0, 1.055, 0]} material={mat("#b8bcc4", 0.3, 0.8)}><cylinderGeometry args={[0.36, 0.4, 0.02, 28]} /></mesh>
		{/* petits trous d'aération dans le couvercle */}
		{[0, 1, 2, 3, 4].map((i) => {const a = i * 1.26; return <mesh key={i} position={[Math.cos(a) * 0.18, 1.067, Math.sin(a) * 0.18]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#2a2c30", 0.6)}><circleGeometry args={[0.03, 8]} /></mesh>;})}
		<mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("#c8a070", 0.9)}><torusGeometry args={[0.385, 0.02, 4, 28]} /></mesh>
	</group>);
};
/** @brique objets — positions et éclat des lucioles d'un `BocalLucioles` au temps `t` (repère du bocal non agrandi) : [x, y, z, éclat 0…1] ; sert à poser des taches de lumière ailleurs (plafond) en phase */
export const positionsLucioles = (t: number, n = 9, graine = 3): [number, number, number, number][] => {
	const r = alea(graine * 31 + n);
	return Array.from({length: n}, () => {
		const a = r() * 6.28, b = r() * 6.28, f1 = 0.5 + r() * 0.6, f2 = 0.4 + r() * 0.7, f3 = 0.7 + r() * 0.8, ph = r() * 6.28, fc = 1.2 + r() * 1.6;
		const x = Math.sin(t * f1 + a) * 0.26, z = Math.cos(t * f2 + b) * 0.26, y = 0.45 + Math.sin(t * f3 + ph) * 0.27;
		const c = Math.sin(t * fc + ph * 1.7), eclat = 0.25 + 0.75 * THREE.MathUtils.smoothstep(c, -0.2, 0.6);
		return [x, y, z, eclat];
	});
};
/** @brique objets — bocal de lucioles : `BocalVerre` + lucioles (corps sombre, ventre vert-jaune émissif, halo) qui volent en boucles et clignent chacune à son rythme ; `t` (s), `n`, `allume` 0…1, `lumiere` = vraie lumière douce vert-jaune au centre (0 = aucune ; 3-8 pour éclairer une chambre noire), `s`, `ry`, `graine` */
export const BocalLucioles: React.FC<{p?: V3; t?: number; s?: number; ry?: number; n?: number; allume?: number; lumiere?: number; graine?: number}> = ({p = [0, 0, 0], t = 0, s = 1, ry = 0, n = 9, allume = 1, lumiere = 0, graine = 3}) => {
	const L = positionsLucioles(t, n, graine), moy = L.reduce((a, l) => a + l[3], 0) / n;
	const ventre = memoMat("luciole-ventre", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#e6ff6a").multiplyScalar(2.4), toneMapped: false}));
	return (<BocalVerre p={p} s={s} ry={ry}>
		{L.map(([x, y, z, e], i) => <group key={i} position={[x, y, z]} rotation={[0, t * 2 + i, 0]}>
			<mesh material={mat("#2a2420", 0.6)} scale={[0.028, 0.022, 0.045]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<mesh material={ventre} position={[0, -0.004, -0.03]} scale={[0.026 * (0.5 + e * allume), 0.022 * (0.5 + e * allume), 0.03]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<Halo c="#d8ff70" s={0.22 + 0.16 * e} o={0.65 * e * allume} />
		</group>)}
		{lumiere > 0 && <pointLight color="#dcff90" intensity={lumiere * allume * (0.6 + 0.4 * moy)} distance={8} decay={2} position={[0, 0.5, 0]} />}
	</BocalVerre>);
};

// ================================================================ les chaussons
const texEcossais = (c: string) => toile(`chausson-ecossais-${c}`, 128, 128, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 128, 128);
	const lignes = (cc: string, a: number, larg: number, pas: number, dec: number) => {g.fillStyle = cc; g.globalAlpha = a; for (let x = dec; x < 128; x += pas) {g.fillRect(x, 0, larg, 128); g.fillRect(0, x, 128, larg);} g.globalAlpha = 1;};
	lignes("#1c1410", 0.35, 14, 32, 4); lignes("#d8b070", 0.55, 2, 32, 22); lignes("#7a1c18", 0.4, 4, 64, 40);
	const r = alea(c.length); for (let i = 0; i < 500; i++) {g.fillStyle = `rgba(255,255,255,${0.04 * r()})`; g.fillRect(r() * 128, r() * 128, 2, 2);}
});
const texFeutre = (c: string) => toile(`chausson-feutre-${c}`, 64, 64, (g) => {g.fillStyle = c; g.fillRect(0, 0, 64, 64); const r = alea(c.charCodeAt(1)); for (let i = 0; i < 400; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.05 * r()})`; g.fillRect(r() * 64, r() * 64, 2, 2);}});
/** @brique objets — chausson (pantoufle) de feutre : semelle, dessus bombé ouvert vers l'arrière, col de laine ; repère d'un pied de Perso4 (semelle à y 0, pointe vers +z, ~1,1 × 0,5 × 1,2) ; `c` teinte, `motif` "uni" | "ecossais", `col` (laine, null = sans), `pompon` (couleur ou null), `mouille` 0…1 = feutre assombri + gouttes de rosée qui brillent, `goutte` = s depuis qu'une goutte glisse du bout puis tombe (< 0 : aucune), `t` (scintillement) */
export const Chausson: React.FC<{c?: string; motif?: "uni" | "ecossais"; col?: string | null; pompon?: string | null; mouille?: number; goutte?: number; t?: number; semelle?: string; /** taille des gouttes (1 = d'origine ; 0,4 = petites perles translucides) */ fin?: number}> = ({c = "#7a4a32", motif = "ecossais", col = "#efe6d6", pompon = null, mouille = 0, goutte = -1, t = 0, semelle = "#2e2420", fin = 1}) => {
	const fonce = new THREE.Color(c).multiplyScalar(1 - 0.28 * mouille).getStyle();
	const dessus = memoMat(`chausson-${motif}-${fonce}`, () => new THREE.MeshStandardMaterial({map: motif === "ecossais" ? texEcossais(fonce) : texFeutre(fonce), roughness: 0.95}));
	const gouttes = useMemo(() => {const r = alea(41); return Array.from({length: 18}, (_, i) => {const u = r() * 2 - 1, v = 0.15 + r() * 0.85, s = 0.045 + r() * 0.04, ph = r() * 6.28;
			// une sur trois sur le bout (face avant, visible sous un bas de robe), les autres sur le dessus
			return i % 3 === 2 ? {p: [u * 0.42, 0.14 + r() * 0.26, 0.65] as V3, s, ph} : {p: [u * 0.4, 0.49 - 0.12 * v * v + r() * 0.02, -0.1 + v * 0.62] as V3, s, ph};});}, []);
	const eau = memoMat("goutte-rosee", () => new THREE.MeshPhysicalMaterial({color: "#e8f6ff", roughness: 0.02, metalness: 0, transmission: 0.3, transparent: true, opacity: 0.9, clearcoat: 1, emissive: new THREE.Color("#d8f0ff"), emissiveIntensity: 0.55}));
	const nG = Math.round(gouttes.length * Math.max(0, Math.min(1, mouille)));
	// goutte qui glisse sur le bout (0 → 0,6 s) puis tombe (chute libre)
	const gT = goutte, gPos: V3 | null = gT < 0 ? null : gT < 0.6 ? [0.05, 0.36 - gT * 0.25, 0.6 + gT * 0.05] : [0.05, 0.21 - 4.9 * (gT - 0.6) ** 2 * 0.6, 0.63];
	return (<group>
		<mesh geometry={rbox(1.12, 0.14, 1.22, 0.06)} material={mat(semelle, 0.9)} position={[0, 0.07, 0.04]} castShadow receiveShadow />
		<mesh geometry={rbox(1.08, 0.36, 0.86, 0.16)} material={dessus} position={[0, 0.3, 0.2]} castShadow receiveShadow />
		<mesh geometry={rbox(1.08, 0.22, 0.5, 0.08)} material={dessus} position={[0, 0.24, -0.3]} castShadow receiveShadow />
		{col && <mesh geometry={rbox(1.12, 0.12, 0.2, 0.05)} material={mat(col, 1)} position={[0, 0.47, -0.16]} castShadow />}
		{pompon && <mesh material={mat(pompon, 1)} position={[0, 0.5, 0.42]} castShadow><icosahedronGeometry args={[0.12, 1]} /></mesh>}
		{gouttes.slice(0, nG).map((d, i) => <group key={i} position={d.p}>
			<mesh material={eau} scale={[d.s * fin, d.s * fin * 0.7, d.s * fin]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={mat("#ffffff", 0.1, 0, {emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.2 * Math.min(1, fin)})} position={[-d.s * fin * 0.35, d.s * fin * 0.4, d.s * fin * 0.55]} scale={d.s * fin * 0.28}><sphereGeometry args={[1, 6, 5]} /></mesh>
			<Halo p={[d.s * fin * 0.3, d.s * fin * 0.4, d.s * fin * 0.5]} c="#ffffff" s={d.s * fin * (3 + 1.6 * Math.max(0, Math.sin(t * 3 + d.ph)))} o={0.6 * Math.min(1, fin)} />
		</group>)}
		{gPos && gPos[1] > -1.5 && <group position={gPos}><mesh material={eau} scale={[0.07, gT > 0.6 ? 0.1 : 0.06, 0.07]}><sphereGeometry args={[1, 10, 8]} /></mesh><Halo c="#ffffff" s={0.14} o={0.6} /></group>}
	</group>);
};

// ================================================================ la fiche de paie
const texFiche = (cote: "jour" | "nuit", nom: string) => toile(`fiche-paie-${cote}-${nom}`, 700, 1000, (g) => {
	const r = alea(cote === "jour" ? 3 : 9), bande = cote === "jour" ? "#f2c230" : "#2c3c8a", texte = "#2a2a32";
	g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 700, 1000);
	for (let i = 0; i < 1500; i++) {g.fillStyle = `rgba(140,130,110,${0.05 * r()})`; g.fillRect(r() * 700, r() * 1000, 3, 3);}
	g.fillStyle = bande; g.fillRect(0, 0, 700, 130);
	g.fillStyle = cote === "jour" ? "#2a2a32" : "#f4f2ea"; g.font = "bold 62px Helvetica, Arial, sans-serif"; g.textAlign = "center"; g.fillText("BULLETIN DE PAIE", 350, 66);
	g.font = "bold 40px Helvetica, Arial, sans-serif"; g.fillText(cote === "jour" ? "☀ CÔTÉ JOUR" : "☾ CÔTÉ NUIT", 350, 114);
	g.textAlign = "left"; g.fillStyle = texte; g.font = "30px Helvetica, Arial, sans-serif"; g.fillText(nom, 50, 190); g.fillText("Mairie", 470, 190);
	g.strokeStyle = "#8a8a90"; g.lineWidth = 2;
	for (let i = 0; i < 9; i++) {const y = 240 + i * 62; g.strokeRect(50, y, 600, 62); g.fillStyle = "#b8b8be"; g.fillRect(70, y + 24, 180 + r() * 160, 12); g.fillRect(520, y + 24, 90, 12);}
	g.fillStyle = bande; g.globalAlpha = 0.25; g.fillRect(50, 830, 600, 110); g.globalAlpha = 1; g.strokeRect(50, 830, 600, 110);
	g.fillStyle = texte; g.font = "bold 40px Helvetica, Arial, sans-serif"; g.fillText("NET À PAYER", 72, 900); g.textAlign = "right"; g.fillText("2 450,00 €", 630, 900);
});
/** @brique objets — bulletin de paie (papier 0,7 × 1,0 × `s`, bandeau jaune « ☀ CÔTÉ JOUR » ou bleu « ☾ CÔTÉ NUIT », lignes, « NET À PAYER ») ; tenu par le bord du haut (origine), pend le long de -y, face +z, légèrement cintré ; `cote` "jour" | "nuit", `nom`, `s` */
export const FichePaie: React.FC<{cote?: "jour" | "nuit"; nom?: string; s?: number}> = ({cote = "jour", nom = "M. le Maire", s = 1}) => {
	const geo = useMemo(() => {const g = new THREE.PlaneGeometry(0.7, 1.0, 8, 4), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) {const x = p.getX(i); p.setZ(i, -x * x * 0.25); p.setY(i, p.getY(i) - 0.5);} g.computeVertexNormals(); return g;}, []);
	const m = memoMat(`fiche-${cote}-${nom}`, () => new THREE.MeshStandardMaterial({map: texFiche(cote, nom), roughness: 0.9, side: THREE.DoubleSide}));
	return <mesh geometry={geo} material={m} scale={s} castShadow receiveShadow />;
};

// ================================================================ le bol de soupe
const BOL = (() => {
	const pts: THREE.Vector2[] = [];
	for (let i = 0; i <= 12; i++) {const u = i / 12; pts.push(new THREE.Vector2(0.2 + 0.36 * Math.sin(u * Math.PI / 2) ** 0.8, 0.04 + u * 0.4));}
	pts.push(new THREE.Vector2(0.575, 0.445), new THREE.Vector2(0.55, 0.44));
	for (let i = 12; i >= 0; i--) {const u = i / 12; pts.push(new THREE.Vector2(0.17 + 0.36 * Math.sin(u * Math.PI / 2) ** 0.8, 0.08 + u * 0.36));}
	pts.unshift(new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.21, 0.0));
	return new THREE.LatheGeometry(pts, 36);
})();
const texBol = (c: string) => toile(`bol-${c}`, 256, 64, (g) => {g.fillStyle = "#f6f1e6"; g.fillRect(0, 0, 256, 64); g.fillStyle = c; g.fillRect(0, 8, 256, 6); for (let x = 8; x < 256; x += 32) {g.beginPath(); g.arc(x, 34, 6, 0, 7); g.fill();} g.fillRect(0, 54, 256, 3);});
/** @brique objets — bol de faïence crème à frise (rayon 0,58 × `s`, haut 0,45) et sa soupe de légumes (velouté orangé, dés de carotte et de poireau, croûtons) ; base à y 0 ; `plein` 0…1, `remous` 0…1 (ondes qui partent du centre, après une chute de nez), `vapeur` (rubans qui montent), `t` (s), `c` = couleur de la frise */
export const BolSoupe: React.FC<{s?: number; plein?: number; remous?: number; vapeur?: boolean; t?: number; c?: string; soupe?: string}> = ({s = 1, plein = 0.85, remous = 0, vapeur = true, t = 0, c = "#2a5aa8", soupe = "#e0892e"}) => {
	const faience = memoMat(`bol-${c}`, () => {const m = new THREE.MeshPhysicalMaterial({map: texBol(c), roughness: 0.25, clearcoat: 0.6, side: THREE.DoubleSide}); m.map!.wrapS = THREE.RepeatWrapping; return m;});
	const y = 0.1 + 0.3 * plein;
	const surface = useMemo(() => new THREE.CircleGeometry(1, 40, 0, Math.PI * 2), []);
	const geoS = useMemo(() => surface.clone(), [surface]);
	{const p = geoS.getAttribute("position") as THREE.BufferAttribute, p0 = surface.getAttribute("position") as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {const x = p0.getX(i), yy = p0.getY(i), d = Math.hypot(x, yy); p.setZ(i, remous * 0.04 * Math.sin(d * 18 - t * 9) * Math.exp(-d * 1.5));} p.needsUpdate = true; geoS.computeVertexNormals();}
	const des = useMemo(() => {const r = alea(12); return Array.from({length: 11}, (_, i) => ({x: (r() - 0.5) * 0.6, z: (r() - 0.5) * 0.6, c: i < 4 ? "#f08a2a" : i < 8 ? "#6aa83a" : "#d8b070", s: 0.05 + r() * 0.03, a: r() * 3}));}, []);
	const rv = 0.2 + 0.36 * Math.sin(((y - 0.08) / 0.36) * Math.PI / 2) ** 0.8 - 0.02;
	return (<group scale={s}>
		<mesh geometry={BOL} material={faience} castShadow receiveShadow />
		{plein > 0.02 && <mesh geometry={geoS} material={mat(soupe, 0.35, 0, {clearcoat: 0.5})} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[rv, rv, 1]} />}
		{plein > 0.02 && des.filter((d) => Math.hypot(d.x, d.z) < rv - 0.06).map((d, i) => <mesh key={i} material={mat(d.c, 0.6)} position={[d.x, y + 0.01 + remous * 0.02 * Math.sin(t * 8 + i), d.z]} rotation={[d.a, d.a * 2, 0]}><boxGeometry args={[d.s, d.s, d.s]} /></mesh>)}
		{vapeur && plein > 0.02 && [0, 1, 2].map((i) => {const u = ((t * 0.35 + i / 3) % 1); return <Halo key={i} p={[Math.sin(t + i * 2) * 0.12, y + 0.25 + u * 0.9, Math.cos(t * 0.7 + i) * 0.1]} c="#ffffff" s={0.35 + u * 0.4} o={0.16 * Math.sin(u * Math.PI)} />;})}
	</group>);
};

// ================================================================ le cadre photo
const texDosCadre = () => toile("cadre-dos", 256, 320, (g) => {
	const r = alea(4); g.fillStyle = "#b89468"; g.fillRect(0, 0, 256, 320);
	for (let i = 0; i < 1600; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "90,60,30" : "230,200,160"},${0.1 * r()})`; g.fillRect(r() * 256, r() * 320, 2 + r() * 3, 1);}
	g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(150, 250, 80, 38); g.strokeStyle = "rgba(90,70,50,0.5)"; g.strokeRect(150, 250, 80, 38);
	g.fillStyle = "rgba(60,40,30,0.55)"; g.fillRect(160, 262, 46, 3); g.fillRect(160, 272, 34, 3);
});
const texPhoto = () => toile("cadre-photo", 256, 320, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 320); d.addColorStop(0, "#d8c8a8"); d.addColorStop(1, "#8a7458"); g.fillStyle = d; g.fillRect(0, 0, 256, 320);
	g.fillStyle = "rgba(60,44,30,0.55)"; for (const x of [90, 170]) {g.beginPath(); g.arc(x, 130, 30, 0, 7); g.fill(); g.fillRect(x - 40, 160, 80, 160);}
	g.fillStyle = "#f4ead8"; g.fillRect(0, 0, 256, 12); g.fillRect(0, 308, 256, 12); g.fillRect(0, 0, 12, 320); g.fillRect(244, 0, 12, 320);
});
/** @brique objets — cadre photo de buffet (0,8 × 1,0 × `s`) : moulure de bois doré, verre, photo vers +z (sépia indistincte, jamais montrée de près), dos de carton kraft à quatre agrafes, étiquette et chevalet vers -z ; origine = milieu du bas, cadre debout incliné de `incline`° en arrière sur son chevalet ; `couche` = posé à plat, face contre le meuble (chevalet replié) */
export const CadrePhoto: React.FC<{s?: number; incline?: number; couche?: boolean; c?: string}> = ({s = 1, incline = 12, couche = false, c = "#b8913e"}) => {
	const W = 0.8, H = 1.0, moul = mat(c, 0.4, 0.35, {emissive: new THREE.Color(c).multiplyScalar(0.06)});
	const dos = memoMat("cadre-dos", () => new THREE.MeshStandardMaterial({map: texDosCadre(), roughness: 0.95}));
	const photo = memoMat("cadre-photo", () => new THREE.MeshStandardMaterial({map: texPhoto(), roughness: 0.6}));
	const cadre = (<group>
		{([[0, H - 0.05, W, 0.1], [0, 0.05, W, 0.1]] as [number, number, number, number][]).map(([x, y, w, h], i) => <mesh key={i} geometry={rbox(w, h, 0.09, 0.02)} material={moul} position={[x, y, 0]} castShadow />)}
		{([[-W / 2 + 0.05, H / 2], [W / 2 - 0.05, H / 2]] as [number, number][]).map(([x, y], i) => <mesh key={"v" + i} geometry={rbox(0.1, H, 0.09, 0.02)} material={moul} position={[x, y, 0]} castShadow />)}
		<mesh material={photo} position={[0, H / 2, 0.01]}><planeGeometry args={[W - 0.16, H - 0.16]} /></mesh>
		<mesh material={mat("#ffffff", 0.05, 0, {transparent: true, opacity: 0.12})} position={[0, H / 2, 0.035]}><planeGeometry args={[W - 0.14, H - 0.14]} /></mesh>
		<mesh material={dos} position={[0, H / 2, -0.03]} rotation={[0, Math.PI, 0]} castShadow><planeGeometry args={[W - 0.06, H - 0.06]} /></mesh>
		{([[-0.3, 0.5], [0.3, 0.5], [0, 0.12], [0, 0.88]] as [number, number][]).map(([x, y], i) => <mesh key={"a" + i} material={mat("#9a9ca2", 0.35, 0.8)} position={[x, y, -0.035]} rotation={[0, 0, i < 2 ? Math.PI / 2 : 0]}><boxGeometry args={[0.1, 0.025, 0.01]} /></mesh>)}
		{/* chevalet : patte de carton articulée en haut du dos */}
		<group position={[0, H * 0.72, -0.04]} rotation={[couche ? 0 : rad(-(incline + 14)), 0, 0]}>
			<mesh material={mat("#8a6a44", 0.95)} position={[0, -0.35, -0.01]} castShadow><boxGeometry args={[0.18, 0.7, 0.02]} /></mesh>
		</group>
	</group>);
	return <group scale={s}>{couche ? <group rotation={[rad(90), 0, 0]} position={[0, 0.06, -H / 2]}>{cadre}</group> : <group rotation={[rad(-incline), 0, 0]}>{cadre}</group>}</group>;
};

// ================================================================ le téléphone fixe
/** @brique objets — combiné de téléphone fixe seul (pour la main : axe le long de y, écouteur en haut à +0,45, micro en bas à -0,45, face vers +z) ; `c` = teinte ; `fil` = amorce de fil en spirale qui pend du bas */
export const CombineTelephone: React.FC<{c?: string; fil?: boolean}> = ({c = "#c8423a", fil = true}) => {
	const m = mat(c, 0.35, 0, {clearcoat: 0.6});
	const spirale = useMemo(() => {const pts: THREE.Vector3[] = []; for (let i = 0; i <= 160; i++) {const u = i / 160; pts.push(new THREE.Vector3(Math.cos(u * 60) * 0.035, -0.5 - u * 0.7, Math.sin(u * 60) * 0.035 - u * 0.1));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.009, 5);}, []);
	return (<group>
		<mesh geometry={rbox(0.16, 0.7, 0.13, 0.06)} material={m} castShadow />
		{[1, -1].map((k) => <group key={k} position={[0, k * 0.4, 0.06]} rotation={[rad(-k * 20), 0, 0]}>
			<mesh geometry={rbox(0.24, 0.2, 0.2, 0.08)} material={m} castShadow />
			<mesh material={mat("#2a2420", 0.6)} position={[0, 0, 0.101]}><circleGeometry args={[0.06, 16]} /></mesh>
		</group>)}
		{fil && <mesh geometry={spirale} material={mat("#3a2c28", 0.6)} />}
	</group>);
};
/** @brique objets — téléphone fixe à cadran (base ~0,7 × 0,32 × 0,6, cadran rotatif ivoire, fil en spirale) ; base à y 0, cadran vers +z ; `decroche` = combiné absent de son socle (fil qui pend) ; `c` = teinte, `sonne` 0…1 = petit tremblement de la base */
export const Telephone: React.FC<{c?: string; decroche?: boolean; sonne?: number; t?: number}> = ({c = "#c8423a", decroche = false, sonne = 0, t = 0}) => {
	const m = mat(c, 0.35, 0, {clearcoat: 0.6}), tr = sonne * 0.02 * Math.sin(t * 60);
	return (<group position={[tr, 0, 0]}>
		<mesh geometry={rbox(0.72, 0.26, 0.6, 0.1)} material={m} position={[0, 0.13, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(0.5, 0.16, 0.4, 0.06)} material={m} position={[0, 0.3, -0.04]} castShadow />
		{/* cadran : disque ivoire, dix trous, butée */}
		<group position={[0, 0.25, 0.27]} rotation={[rad(-50), 0, 0]}>
			<mesh material={mat("#efe6d2", 0.4)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 28]} /></mesh>
			{Array.from({length: 10}, (_, i) => {const a = rad(60 + i * 27); return <mesh key={i} material={mat("#2a2420", 0.6)} position={[Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.017]}><circleGeometry args={[0.028, 10]} /></mesh>;})}
			<mesh material={mat("#d8c8a8", 0.5)} position={[0, 0, 0.018]}><circleGeometry args={[0.07, 16]} /></mesh>
		</group>
		{/* fourche du combiné */}
		{[-0.27, 0.27].map((x) => <mesh key={x} geometry={rbox(0.1, 0.14, 0.14, 0.04)} material={m} position={[x, 0.42, -0.04]} castShadow />)}
		{!decroche && <group position={[0, 0.52, -0.04]} rotation={[0, 0, Math.PI / 2]}><CombineTelephone c={c} fil={false} /></group>}
		{/* fil en spirale qui sort sur le côté */}
		<mesh material={mat("#3a2c28", 0.6)} geometry={useMemo(() => {const pts: THREE.Vector3[] = []; for (let i = 0; i <= 120; i++) {const u = i / 120; pts.push(new THREE.Vector3(-0.36 - u * 0.35 + Math.cos(u * 46) * 0.03, 0.15 - u * (decroche ? 0.1 : 0.12) + Math.sin(u * 46) * 0.03, 0.05 + u * 0.15));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.009, 5);}, [decroche])} />
	</group>);
};
