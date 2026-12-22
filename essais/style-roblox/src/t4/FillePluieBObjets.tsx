import {useThree} from "@react-three/fiber";
// « La fille qui arrête la pluie » : objets du lot B (téléphone, fenêtre du calendrier, horloge floue, larme, balcons, traits de vent,
// tache d'eau, triptyque en trois cibles de rendu). Tout est en cache : aucune géométrie, matière ni texture créée à l'image.
import React, {useMemo} from "react";
import * as THREE from "three";
import {createPortal, useFrame} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {V3} from "./Decor4";
import {FP, LieuFillePluie} from "./LieuFillePluie";
import {GouttesVitre} from "./FXFillePluie";
import {memoM} from "./AccessoiresPont";
import {matUni} from "./Mat4";

const cacheG = new Map<string, THREE.BufferGeometry>();
export const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k) as T | undefined; if (!g) {g = f(); cacheG.set(k, g);} return g;};
export const boite = (x: number, y: number, z: number) => memoG(`fpb-b-${x}-${y}-${z}`, () => new THREE.BoxGeometry(x, y, z));
export const arrondi = (x: number, y: number, z: number, r: number) => memoG(`fpb-r-${x}-${y}-${z}-${r}`, () => new RoundedBoxGeometry(x, y, z, 3, r));
export const plan = (w: number, h: number) => memoG(`fpb-p-${w}-${h}`, () => new THREE.PlaneGeometry(w, h));
export const sphere = (r: number) => memoG(`fpb-s-${r}`, () => new THREE.SphereGeometry(r, 16, 12));
const toile = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};
export const texte = (g: CanvasRenderingContext2D, s: string, x: number, y: number, taille: number, c: string, poids = 900) => {g.fillStyle = c; g.font = `${poids} ${taille}px Outfit, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);};
const mImg = (cle: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void, o: {transparent?: boolean} = {}) =>
	memoM(cle, () => new THREE.MeshBasicMaterial({map: toile(w, h, f), toneMapped: false, transparent: !!o.transparent, depthWrite: !o.transparent, fog: false}));

// ---------------------------------------------------------------- téléphone (écran 1,64 × 2,8, face +z)
const fondApp = (g: CanvasRenderingContext2D) => {
	const d = g.createLinearGradient(0, 0, 0, 1400); d.addColorStop(0, "#8ccaf8"); d.addColorStop(0.55, "#d8efff"); d.addColorStop(1, "#ffffff"); g.fillStyle = d; g.fillRect(0, 0, 820, 1400);
	texte(g, "LE SOLEIL", 410, 190, 100, "#14386a"); texte(g, "POUR 5 €", 410, 295, 112, "#e8601a");
	g.fillStyle = "#ffd93b"; g.beginPath(); g.arc(410, 500, 90, 0, 7); g.fill(); g.strokeStyle = "#3a2410"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.arc(410, 510, 45, 0.3, 2.85); g.stroke();
	g.fillStyle = "#3a2410"; for (const x of [378, 442]) {g.beginPath(); g.arc(x, 480, 12, 0, 7); g.fill();}
};
const ecranSupprimer = (g: CanvasRenderingContext2D) => {
	fondApp(g); g.fillStyle = "rgba(10,16,30,0.62)"; g.fillRect(0, 0, 820, 1400);
	g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(60, 560, 700, 600, 56); g.fill();
	texte(g, "Supprimer", 410, 670, 104, "#14141a"); texte(g, "le site ?", 410, 785, 104, "#14141a");
	g.fillStyle = "#e6e8ee"; g.beginPath(); g.roundRect(110, 940, 280, 150, 75); g.fill(); texte(g, "NON", 250, 1017, 74, "#44506a");
};
const boutonOui = (g: CanvasRenderingContext2D) => {g.fillStyle = "#d8202e"; g.beginPath(); g.roundRect(0, 0, 280, 150, 75); g.fill(); texte(g, "OUI", 140, 77, 86, "#ffffff");};
const ecranSupprime = (g: CanvasRenderingContext2D) => {
	g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, 820, 1400);
	g.fillStyle = "#2aa45a"; g.beginPath(); g.arc(410, 560, 190, 0, 7); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 46; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(320, 565); g.lineTo(388, 640); g.lineTo(515, 490); g.stroke();
	texte(g, "Site supprimé", 410, 880, 104, "#14141a"); texte(g, "soleil-a-la-demande.fr", 410, 990, 46, "#8a90a0", 700);
};
/** `k` 0…1 : fondu vers « Site supprimé » ; `presse` 0…1 : bouton OUI enfoncé ; `doigt` position du pouce (repère de l'écran) */
export const EcranSuppression: React.FC<{k: number; presse: number; doigt: V3}> = ({k, presse, doigt}) => {
	const fin = mImg("fpb-ecran-fin", 820, 1400, ecranSupprime, {transparent: true}); fin.opacity = k;
	const oui = mImg("fpb-oui", 280, 150, boutonOui, {transparent: true});
	// bouton : centre en pixels (570, 1015) de la toile 820 × 1400 → plan 1,64 × 2,8
	const bx = (570 - 410) / 500, by = (700 - 1015) / 500;
	oui.color.setScalar(1 - 0.34 * presse);
	return <group>
		<mesh geometry={arrondi(1.78, 2.96, 0.12, 0.05)} position={[0, 0, -0.08]} material={matUni("#1a1b22", 0.3, 0.5)} />
		<mesh geometry={plan(1.64, 2.8)} material={mImg("fpb-ecran-suppr", 820, 1400, ecranSupprimer)} />
		<mesh geometry={plan(0.56, 0.3)} position={[bx, by, 0.012]} scale={1 - 0.1 * presse} material={oui} />
		<mesh geometry={plan(1.64, 2.8)} position={[0, 0, 0.02]} material={fin} />
		{/* main : paume derrière le téléphone, doigts sur le bord gauche, pouce qui appuie */}
		<mesh geometry={arrondi(1.5, 1.3, 0.5, 0.12)} position={[0.25, -1.75, -0.45]} material={matUni("#f0c6a4", 0.7)} />
		<mesh geometry={arrondi(1.2, 1.7, 1.0, 0.1)} position={[0.6, -3.1, -0.5]} rotation={[0, 0, 0.25]} material={matUni("#3b3f47", 0.85)} />
		{[-0.55, -0.95, -1.35].map((y) => <mesh key={y} geometry={arrondi(0.36, 0.34, 0.4, 0.1)} position={[-0.98, y, -0.1]} material={matUni("#f0c6a4", 0.7)} />)}
		<group position={doigt}>
			<mesh geometry={arrondi(0.36, 1.0, 0.34, 0.14)} position={[0.3, -0.42, 0.12]} rotation={[0.1, 0, 0.62]} material={matUni("#f0c6a4", 0.7)} />
		</group>
	</group>;
};

// ---------------------------------------------------------------- petite fenêtre de pluie à côté du calendrier (face +z)
export const FenetrePluie: React.FC<{t: number; w?: number; h?: number}> = ({t, w = 1.3, h = 2.2}) => <group>
	<mesh geometry={plan(w, h)} material={mImg(`fpb-fen-${w}-${h}`, 256, 432, (g) => {const d = g.createLinearGradient(0, 0, 0, 432); d.addColorStop(0, "#56627a"); d.addColorStop(1, "#8a96aa"); g.fillStyle = d; g.fillRect(0, 0, 256, 432); g.fillStyle = "#3a4458"; for (const [x, y, ww] of [[0, 280, 70], [80, 230, 60], [150, 300, 106]]) g.fillRect(x, y, ww, 432 - y); g.fillStyle = "#c8d0dc"; for (let i = 0; i < 26; i++) g.fillRect((i * 97) % 240 + 8, 250 + ((i * 53) % 170), 7, 9);})} />
	<group position={[0, 0, 0.04]}><GouttesVitre w={w} h={h} t={t} densite={1.4} vitesse={1.3} c="#dfe6f4" o={1} /></group>
	{([[0, h / 2, w + 0.24, 0.14], [0, -h / 2, w + 0.24, 0.14], [w / 2, 0, 0.14, h], [-w / 2, 0, 0.14, h], [0, 0, 0.08, h], [0, 0, w, 0.08]] as number[][]).map(([x, y, a, b], i) =>
		<mesh key={i} geometry={boite(a, b, 0.14)} position={[x, y, 0.08]} material={matUni("#f4f2ec", 0.5)} />)}
</group>;

// ---------------------------------------------------------------- horloge « 3 h » floue (le flou est dans la toile), face +z
export const HorlogeFloue: React.FC<{r: number}> = ({r}) => <mesh geometry={plan(1, 1)} scale={[r * 2.6, r * 2.6, 1]} material={mImg("fpb-horloge", 512, 512, (g) => {
	g.filter = "blur(7px)";
	g.fillStyle = "#2a2420"; g.beginPath(); g.arc(256, 256, 196, 0, 7); g.fill(); g.fillStyle = "#fbf4e4"; g.beginPath(); g.arc(256, 256, 170, 0, 7); g.fill();
	g.strokeStyle = "#1a1a1a"; g.lineCap = "round";
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.lineWidth = i % 3 ? 8 : 16; g.beginPath(); g.moveTo(256 + Math.sin(a) * 135, 256 - Math.cos(a) * 135); g.lineTo(256 + Math.sin(a) * 158, 256 - Math.cos(a) * 158); g.stroke();}
	g.lineWidth = 24; g.beginPath(); g.moveTo(256, 256); g.lineTo(350, 256); g.stroke(); g.lineWidth = 15; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 122); g.stroke();
}, {transparent: true})} />;

// ---------------------------------------------------------------- larme
export const Larme: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => <group position={p} scale={s}>
	<mesh geometry={sphere(0.055)} scale={[0.85, 1.25, 0.7]} material={memoM("fpb-larme", () => new THREE.MeshStandardMaterial({color: "#bfeaff", emissive: "#3aa0e0", emissiveIntensity: 0.55, roughness: 0.05, transparent: true, opacity: 0.9}))} />
	<mesh geometry={sphere(0.016)} position={[-0.012, 0.02, 0.045]} material={memoM("fpb-larme-r", () => new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}))} />
</group>;

// ---------------------------------------------------------------- balcon adossé à une façade (face +z, sol en y 0, profondeur 1,8)
export const Balcon: React.FC<{c?: string; w?: number}> = ({c = "#d8d4cc", w = 3.6}) => <group>
	<mesh geometry={boite(w, 0.3, 1.9)} position={[0, -0.15, 0]} material={matUni(c, 0.7)} castShadow receiveShadow />
	<mesh geometry={boite(w, 0.12, 0.12)} position={[0, 2.0, 0.9]} material={matUni("#2a2c30", 0.5, 0.4)} />
	{Array.from({length: Math.round(w / 0.38) + 1}, (_, i) => <mesh key={i} geometry={boite(0.07, 2.0, 0.07)} position={[-w / 2 + (i * w) / Math.round(w / 0.38), 1.0, 0.9]} material={matUni("#2a2c30", 0.5, 0.4)} />)}
	<mesh geometry={boite(1.9, 4.6, 0.1)} position={[0, 2.3, -0.9]} material={matUni("#3a4450", 0.3, 0.2)} />
</group>;

// ---------------------------------------------------------------- tache d'eau (place vide) et gouttes posées
export const Flaquette: React.FC<{r?: number; t: number}> = ({r = 0.8, t}) => <group>
	<mesh geometry={memoG("fpb-tache", () => new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2))} scale={[r, 1, r * 0.75]} material={memoM("fpb-tache-m", () => new THREE.MeshStandardMaterial({color: "#2e8ab0", roughness: 0.03, metalness: 0.3, transparent: true, opacity: 0.66, depthWrite: false, emissive: "#1a6090", emissiveIntensity: 0.3}))} />
	{Array.from({length: 9}, (_, i) => <mesh key={i} geometry={sphere(0.07)} position={[Math.sin(i * 2.3) * r * (0.3 + (i % 3) * 0.25), 0.02, Math.cos(i * 2.3) * r * 0.55]} scale={[1, 0.55 + 0.08 * Math.sin(t * 2 + i), 1]} material={memoM("fpb-perle", () => new THREE.MeshStandardMaterial({color: "#bfeaff", emissive: "#3aa0e0", emissiveIntensity: 0.4, roughness: 0.05, transparent: true, opacity: 0.85}))} />)}
</group>;

// ---------------------------------------------------------------- traits de vent (chute) : filent vers le haut autour de `p`
export const VentChute: React.FC<{p: V3; t: number; n?: number; r?: number; v?: number}> = ({p, t, n = 30, r = 6, v = 22}) => <group position={p}>
	{Array.from({length: n}, (_, i) => {const a = i * 2.399, d = 2.4 + ((i * 0.618) % 1) * r, u = (t * (v / 18) * (0.8 + (i % 5) * 0.1) + i * 0.37) % 1;
		return <mesh key={i} geometry={boite(0.02, 1, 0.02)} position={[Math.sin(a) * d, -9 + u * 18, Math.cos(a) * d]} scale={[1, 1.1 + (i % 4) * 0.4, 1]}
			material={memoM("fpb-vent", () => new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false, fog: false}))} />;})}
</group>;

// ---------------------------------------------------------------- triptyque : trois cameras sur les trois rues, une cible par bande
const Bande: React.FC<{i: number; t: number; k: number; scene: THREE.Scene; rt: THREE.WebGLRenderTarget; cam: THREE.PerspectiveCamera}> = ({i, t, k, scene, rt, cam}) => {
	const R = FP.triptyque.rues[i], s = i === 1 ? -1 : 1;
	cam.position.set(R[0] + s * (1.6 - 3.2 * k), 5.2, 29 - 3.5 * k); cam.lookAt(R[0] + s * (0.4 - 0.8 * k), 13.5, -100); cam.updateMatrixWorld();
	useFrame(({gl}) => {
		const avant = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = true;
		gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(avant); gl.autoClear = auto;
	}, -2);
	return null;
};
/** trois panneaux côte à côte, plein cadre pour une caméra à `dist` (champ vertical `fov`) regardant −z depuis l'origine du groupe */
export const Triptyque: React.FC<{t: number; k: number; dist: number; fov: number; entree: number}> = ({t, k, dist, fov, entree}) => {
	const H = 2 * dist * Math.tan((fov * Math.PI) / 360), W = (H * 9) / 16;
	const scene = useMemo(() => new THREE.Scene(), []);
	const rts = useMemo(() => [0, 1, 2].map(() => new THREE.WebGLRenderTarget(384, 2048, {type: THREE.HalfFloatType, samples: 4})), []);
	const cams = useMemo(() => [0, 1, 2].map(() => {const c = new THREE.PerspectiveCamera(66, (W / 3) / H, 0.5, 20000); c.position.set(FP.triptyque.rues[1][0], 5, 30); return c;}), [W, H]);
	const mats = useMemo(() => rts.map((r) => new THREE.MeshBasicMaterial({map: r.texture, fog: false})), [rts]);
	return <>
		{createPortal(<>
			<hemisphereLight args={["#d8ecff", "#b8a890", 1.7]} />
			<directionalLight position={[-30, 46, 34]} intensity={2.4} color="#fff3de" />
			<LieuFillePluie zone="triptyque" t={t} />
		</>, scene, {camera: cams[1]})}
		{[0, 1, 2].map((i) => <Bande key={i} i={i} t={t} k={k} scene={scene} rt={rts[i]} cam={cams[i]} />)}
		<mesh geometry={plan(W * 1.4, H * 1.4)} position={[0, 0, -dist - 0.02]} material={memoM("fpb-noir", () => new THREE.MeshBasicMaterial({color: "#05060a", fog: false}))} />
		{[0, 1, 2].map((i) => <mesh key={i} geometry={memoG("fpb-bande", () => new THREE.PlaneGeometry(1, 1))} material={mats[i]}
			position={[(i - 1) * (W / 3), (i === 1 ? -1 : 1) * H * (1 - entree) * 0.14, -dist]} scale={[W / 3 - 0.014 * W, H * 1.02, 1]} />)}
	</>;
};

/** Cache les barres, poteaux et poignées suspendues côté banquette (x = −2,6 du train) le temps du plan (même réglage que le lot A). */
export const SansPoignees: React.FC = () => {
	const scene = useThree((s) => s.scene);
	React.useLayoutEffect(() => {
		const vus: THREE.Object3D[] = [];
		scene.traverse((o) => {const g = (o as THREE.Mesh).geometry as (THREE.BufferGeometry & {parameters?: {height?: number}}) | undefined, p = o.parent;
			const cote = Math.abs(o.position.x + 2.6) < 0.01, poteau = (g?.parameters?.height ?? 0) > 6 && (cote || Math.abs(o.position.x) < 0.01) && o.position.y > 3;
			if (g?.type === "CylinderGeometry" && (poteau || (cote && o.position.y > 3)) && Math.abs(o.position.z) < 14 && o.visible) {o.visible = false; vus.push(o);}
			if (g?.type === "TorusGeometry" && p && Math.abs(p.position.x + 2.6) < 0.01 && Math.abs(p.position.z) < 14 && p.visible) {p.visible = false; vus.push(p);}});
		return () => vus.forEach((o) => {o.visible = true;});
	});
	return null;
};
