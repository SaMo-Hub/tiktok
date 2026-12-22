// Feu de camp (créé pour « Dix pas », a55, 22/12/2026 ; générique) : pierres, bûches, langues de flamme en shader (billboards verticaux
// additifs), braises et étincelles qui montent. Géométries et matières au niveau du module ; seules les étincelles ont un tampon par feu.
import React, {useLayoutEffect, useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const fr = (x: number) => x - Math.floor(x);
const h1 = (i: number, s = 1) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);

const VS = `attribute float graine; uniform float uT; varying vec2 vUv; varying float vG;
void main() {vUv = uv; vG = graine; vec4 c = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0); c.x += position.x * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * c;}`;
const FS = `uniform float uT; uniform float uForce; varying vec2 vUv; varying float vG;
float bruit(vec2 p) {return sin(p.x * 3.1 + sin(p.y * 2.3)) * 0.5 + sin(p.x * 7.3 - p.y * 4.1) * 0.25 + sin(p.y * 11.0 + p.x) * 0.12;}
void main() {
	float y = vUv.y, t = uT * (2.2 + vG * 0.7);
	float x = (vUv.x - 0.5) * 2.0 + bruit(vec2(y * 3.0 - t, vG * 9.0)) * 0.35 * y;
	float larg = (1.0 - pow(y, 1.4)) * (0.75 + 0.25 * sin(y * 9.0 - t * 2.0 + vG * 5.0));
	float langue = smoothstep(larg, larg * 0.55, abs(x));
	float coupe = smoothstep(0.98, 0.62 + 0.18 * sin(t * 1.3 + vG * 7.0), y + 0.08 * bruit(vec2(x * 2.0, t)));
	float a = langue * coupe;
	if (a < 0.01) discard;
	float coeur = smoothstep(larg * 0.75, 0.0, abs(x)) * (1.0 - y);
	vec3 c = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.62, 0.16), smoothstep(0.0, 0.6, coeur + 0.25 * (1.0 - y)));
	c = mix(c, vec3(1.0, 0.95, 0.75), smoothstep(0.45, 0.9, coeur));
	gl_FragColor = vec4(c * uForce * 2.2, a);
}`;
let MF: THREE.ShaderMaterial | null = null;
const matFlamme = () => MF ?? (MF = new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, uniforms: {uT: {value: 0}, uForce: {value: 1}}, transparent: true, depthWrite: false,
	blending: THREE.AdditiveBlending, toneMapped: false, fog: false}));
const GF: THREE.BufferGeometry[] = [];
const geoFlamme = (k: number) => {
	if (!GF[k]) {const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.translate(0, 0.5, 0); g.setAttribute("graine", new THREE.Float32BufferAttribute(new Array(4).fill(h1(k, 4)), 1)); GF[k] = g;}
	return GF[k];
};
let TH: THREE.Texture | null = null;
const texHalo = () => {
	if (TH) return TH;
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.35, "rgba(255,255,255,0.35)"); d.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = d; g.fillRect(0, 0, 128, 128); TH = new THREE.CanvasTexture(c); return TH;
};
const M = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => {let m = M.get(k); if (!m) {m = f(); M.set(k, m);} return m;};
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = G.get(k); if (!g) {g = f(); G.set(k, g);} return g;};
const NP = 9, NE = 26;

/** @brique effets — feu de camp : cercle de pierres, bûches croisées, langues de flamme vivantes (shader additif, toujours face caméra), braises rouges, étincelles qui montent, halo ; origine au sol, flammes ~1,6 × `s` de haut ; `t` (s), `s`, `allume` 0…1, `lumiere` = intensité d'une vraie lumière ponctuelle chaude (0 = aucune), `portee`, `graine` (`three/effets/FeuCamp.tsx`) */
export const FeuCamp: React.FC<{p?: V3; t?: number; s?: number; allume?: number; lumiere?: number; portee?: number; graine?: number}> = ({p = [0, 0, 0], t = 0, s = 1, allume = 1, lumiere = 0, portee = 14, graine = 1}) => {
	const pierre = mat("pierre", () => new THREE.MeshStandardMaterial({color: "#6d6660", roughness: 0.95, flatShading: true}));
	const buche = mat("buche", () => new THREE.MeshStandardMaterial({color: "#5a3a22", roughness: 0.9}));
	const charbon = mat("charbon", () => new THREE.MeshStandardMaterial({color: "#1a100c", roughness: 1, emissive: "#ff4a10", emissiveIntensity: 1.2}));
	const gP = geo("p", () => new THREE.DodecahedronGeometry(0.28, 0)), gB = geo("b", () => new THREE.CylinderGeometry(0.12, 0.14, 1.5, 7)), gC = geo("c", () => new THREE.CylinderGeometry(0.62, 0.7, 0.12, 10));
	const mf = matFlamme(); (mf.uniforms.uT as {value: number}).value = t; (mf.uniforms.uForce as {value: number}).value = 1;
	const etinc = useMemo(() => {
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NE * 3), 3));
		const m = new THREE.PointsMaterial({map: texHalo(), color: new THREE.Color(1.6, 0.7, 0.2), size: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false});
		return {g, m};
	}, []);
	useLayoutEffect(() => () => {etinc.g.dispose(); etinc.m.dispose();}, [etinc]);
	useLayoutEffect(() => {
		const a = etinc.g.getAttribute("position") as THREE.BufferAttribute;
		for (let i = 0; i < NE; i++) {
			const v = 0.8 + h1(i, graine) * 1.2, ph = h1(i, graine + 1), u = fr(t * v * 0.35 + ph), ang = h1(i, graine + 2) * 6.28;
			a.setXYZ(i, Math.cos(ang) * 0.3 * (1 + u) + Math.sin(t * 3 + i) * 0.15 * u, 0.4 + u * 3.6 * allume, Math.sin(ang) * 0.3 * (1 + u) + Math.cos(t * 2.6 + i) * 0.15 * u);
		}
		a.needsUpdate = true;
	});
	const vac = 1 + 0.12 * Math.sin(t * 9.1 + graine) + 0.08 * Math.sin(t * 15.7);
	return (
		<group position={p} scale={s}>
			{Array.from({length: NP}, (_, i) => {const a = (i / NP) * 6.28 + h1(i, graine) * 0.3; return <mesh key={i} geometry={gP} material={pierre} position={[Math.cos(a) * 0.95, 0.14, Math.sin(a) * 0.95]} rotation={[h1(i, 2) * 3, h1(i, 3) * 3, 0]} scale={0.8 + h1(i, 5) * 0.5} castShadow receiveShadow />;})}
			{[0, 1, 2, 3].map((i) => <mesh key={i} geometry={gB} material={buche} position={[0, 0.32, 0]} rotation={[0.95, (i / 4) * 6.28 + graine, 0]} castShadow />)}
			<mesh geometry={gC} material={charbon} position={[0, 0.07, 0]} />
			{allume > 0 && <>
				{[0, 1, 2, 3, 4].map((k) => <mesh key={k} geometry={geoFlamme(k + graine * 5)} material={mf} position={[(h1(k, graine + 7) - 0.5) * 0.4, 0.15, (h1(k, graine + 8) - 0.5) * 0.4]} scale={[(0.7 + h1(k, 9) * 0.5) * allume, (1.1 + h1(k, 11) * 0.8) * allume * vac, 1]} renderOrder={7} />)}
				<points geometry={etinc.g} material={etinc.m} renderOrder={8} />
				<sprite position={[0, 0.8, 0]} scale={[4.2 * allume, 4.2 * allume, 1]} renderOrder={6}>
					<spriteMaterial map={texHalo()} color="#ff8a30" transparent opacity={0.45 * allume} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
				</sprite>
				{lumiere > 0 && <pointLight position={[0, 1.3, 0]} color="#ff9a48" intensity={lumiere * allume * vac} distance={portee * s} decay={1.6} />}
			</>}
		</group>
	);
};
