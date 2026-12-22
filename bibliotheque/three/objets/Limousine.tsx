// Limousine noire allongée (kit cubique t4, née de « Costard blanc » cb01, 21/12/2026). Aucune dépendance à un fichier de chaîne.
// Unités du monde t4 (un personnage fait ~5 de haut) : ~24 de long, 5,8 de large, 4,35 de haut ; un adulte entre par la porte arrière
// en se baissant (comme une vraie). Peinture noire laquée lisible de nuit grâce à une carte d'environnement peinte (rue de nuit).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const std = (c: string, rug = 0.6, metal = 0, emissif = 0) => memoM(`li-${c}-${rug}-${metal}-${emissif}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emissif ? c : "#000000", emissiveIntensity: emissif}));
const lumi = (c: string, f = 1.6) => memoM(`li-l-${c}-${f}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(f), toneMapped: false}));
const geoB = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r: number) => {const k = `${w},${h},${d},${r}`; let g = geoB.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 3, r); geoB.set(k, g);} return g;};

/** Carte d'environnement peinte (équirectangulaire) : ciel de nuit, façades sombres, rangée de lampadaires et vitrines chaudes à l'horizon :
 *  c'est elle qui dessine les reflets sur la laque noire et les vitres. */
let ENV: THREE.Texture | null = null;
const envNuit = () => {
	if (ENV) return ENV;
	const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
	const g = c.getContext("2d")!;
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#0a1030"); d.addColorStop(0.45, "#2a3060"); d.addColorStop(0.5, "#6a5a70"); d.addColorStop(0.56, "#1a1820"); d.addColorStop(1, "#0c0a0e");
	g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
	for (let x = 0; x < 1024; x += 64) {g.fillStyle = "#14121c"; g.fillRect(x, 170 + (x % 128 ? 20 : 0), 58, 90);} // façades
	for (let x = 20; x < 1024; x += 37) {const r = g.createRadialGradient(x, 228, 0, x, 228, 16); r.addColorStop(0, "rgba(255,220,160,1)"); r.addColorStop(1, "rgba(255,180,100,0)"); g.fillStyle = r; g.fillRect(x - 16, 212, 32, 32);}
	for (let x = 0; x < 1024; x += 90) {g.fillStyle = ["#ff9acb", "#b89aff", "#ffd28a"][(x / 90) % 3]; g.fillRect(x + 10, 250, 30, 14);}
	g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(0, 120, 1024, 3); // long reflet du ciel
	g.fillStyle = "rgba(170,180,230,0.55)"; g.fillRect(0, 60, 1024, 40); // bande de ciel clair : lit la laque de haut
	for (const x of [130, 470, 820]) {const r = g.createRadialGradient(x, 90, 0, x, 90, 70); r.addColorStop(0, "rgba(255,240,220,1)"); r.addColorStop(1, "rgba(255,200,150,0)"); g.fillStyle = r; g.fillRect(x - 70, 20, 140, 140);}
	const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
	return (ENV = t);
};
const laque = (c: string) => memoM(`li-laque-${c}`, () => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.18, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08, envMap: envNuit(), envMapIntensity: 3.2}));
const vitre = () => memoM("li-vitre", () => new THREE.MeshPhysicalMaterial({color: "#05060a", roughness: 0.04, metalness: 0.2, envMap: envNuit(), envMapIntensity: 2.2, clearcoat: 1}));
const chrome = () => memoM("li-chrome", () => new THREE.MeshStandardMaterial({color: "#e8ecf2", roughness: 0.12, metalness: 1, envMap: envNuit(), envMapIntensity: 3.2}));

const Roue: React.FC<{p: [number, number, number]}> = ({p}) => (
	<group position={p} rotation={[Math.PI / 2, 0, 0]}>
		<mesh material={std("#0c0c0e", 0.85)} castShadow><cylinderGeometry args={[0.95, 0.95, 0.75, 28]} /></mesh>
		{[-1, 1].map((s) => <group key={s} position={[0, s * 0.385, 0]}>
			<mesh material={chrome()}><cylinderGeometry args={[0.6, 0.6, 0.04, 24]} /></mesh>
			{[0, 1, 2, 3, 4].map((k) => <mesh key={k} material={std("#2a2c32", 0.4, 0.6)} position={[Math.cos(k * 1.2566) * 0.3, s * 0.025, Math.sin(k * 1.2566) * 0.3]} rotation={[0, -k * 1.2566, 0]}><boxGeometry args={[0.5, 0.03, 0.1]} /></mesh>)}
			<mesh material={chrome()} position={[0, s * 0.04, 0]}><cylinderGeometry args={[0.14, 0.14, 0.06, 12]} /></mesh>
		</group>)}
	</group>
);

export type PropsLimousine = {porte?: number; cote?: 1 | -1; phares?: number; feux?: number; interieur?: number; c?: string};
/** @brique objets — limousine noire allongée (laque à reflets de rue de nuit, vitres teintées, chromes, 4 roues jantes chromées, phares et feux) ; origine au sol au milieu, long de x (avant à +x, ~24), largeur z 5,8, toit à 4,35 ; `porte` 0…1 = porte arrière ouverte (charnière à l'avant de la porte, s'ouvre vers l'extérieur jusqu'à ~70°) du côté `cote` (−1 = côté −z, défaut), `phares` / `feux` 0…1 (avant blancs, arrière rouges), `interieur` 0…1 = bandeau lumineux violet et banquette visibles par la porte ouverte (petite vraie lumière), `c` = teinte de la laque. Repère : `LIMO` (seuil de la porte, siège intérieur) */
export const Limousine: React.FC<PropsLimousine> = ({porte = 0, cote = -1, phares = 0.6, feux = 0.8, interieur = 1, c = "#1a1c24"}) => {
	const W = 5.8, s = cote, P0 = LIMO.porte.x0, P1 = LIMO.porte.x1;
	const L = laque(c), V = vitre(), C = chrome();
	const caisse = (x0: number, x1: number, sans?: boolean) => {
		const l = x1 - x0, cx = (x0 + x1) / 2;
		return <group key={`${x0}`}>
			{!sans && <mesh geometry={rb(l, 1.6, W, 0.3)} material={L} position={[cx, 1.75, 0]} castShadow receiveShadow />}
		</group>;
	};
	const a = rad(70) * cl(porte);
	return (
		<group>
			{/* caisse basse en trois tronçons : avant, porte (sans le flanc du côté de la porte), arrière */}
			{caisse(-12, P0)}{caisse(P1, 12)}
			<mesh material={L} position={[(P0 + P1) / 2, 1.75, -s * (W / 2 - 0.15)]} castShadow><boxGeometry args={[P1 - P0, 1.6, 0.3]} /></mesh>
			<mesh material={std("#141218", 0.9)} position={[(P0 + P1) / 2, 1.1, 0]} receiveShadow><boxGeometry args={[P1 - P0, 0.3, W - 0.3]} /></mesh>
			{/* bas de caisse, pare-chocs, capot, coffre */}
			<mesh material={std("#0a0a0c", 0.5, 0.3)} position={[0, 0.75, 0]} castShadow><boxGeometry args={[23.6, 0.4, W - 0.25]} /></mesh>
			<mesh geometry={rb(5.8, 0.4, W - 0.2, 0.18)} material={L} position={[9.1, 2.62, 0]} rotation={[0, 0, rad(-3.5)]} castShadow />
			<mesh geometry={rb(2.6, 0.35, W - 0.2, 0.16)} material={L} position={[-10.6, 2.62, 0]} castShadow />
			<mesh material={C} position={[12.05, 1.2, 0]}><boxGeometry args={[0.18, 0.22, W - 0.6]} /></mesh>
			<mesh material={C} position={[-12.05, 1.2, 0]}><boxGeometry args={[0.18, 0.22, W - 0.6]} /></mesh>
			{/* calandre chromée et phares, feux arrière */}
			<mesh material={C} position={[12.02, 1.95, 0]}><boxGeometry args={[0.1, 0.62, 2.0]} /></mesh>
			{[-0.24, 0, 0.24].map((y) => <mesh key={y} material={std("#0a0a0c", 0.5)} position={[12.08, 1.95 + y, 0]}><boxGeometry args={[0.04, 0.08, 1.9]} /></mesh>)}
			{[-1, 1].map((k) => <group key={k}>
				<mesh material={phares > 0.05 ? lumi("#fff4dc", 0.6 + 1.6 * phares) : std("#dfe6ee", 0.1, 0.4)} position={[12.0, 2.0, k * 2.15]}><boxGeometry args={[0.12, 0.38, 0.95]} /></mesh>
				<mesh material={feux > 0.05 ? lumi("#ff2a30", 0.6 + 1.4 * feux) : std("#7a0a10", 0.2)} position={[-12.02, 2.1, k * 2.25]}><boxGeometry args={[0.1, 0.32, 0.9]} /></mesh>
			</group>)}
			{phares > 0.05 && <pointLight position={[13, 2, 0]} color="#fff0d8" intensity={6 * phares} distance={9} decay={2} />}
			{/* habitacle : vitres teintées sur les côtés, montants, toit, pare-brise et lunette inclinés */}
			<mesh material={V} position={[(P0 - 9.45) / 2, 3.35, s * (W / 2 - 0.42)]}><boxGeometry args={[P0 + 9.45, 1.5, 0.08]} /></mesh>
			<mesh material={V} position={[(P1 + 5.6) / 2, 3.35, s * (W / 2 - 0.42)]}><boxGeometry args={[5.6 - P1, 1.5, 0.08]} /></mesh>
			<mesh material={V} position={[-1.75, 3.35, -s * (W / 2 - 0.42)]}><boxGeometry args={[14.7, 1.5, 0.08]} /></mesh>
			{/* (côté porte, le tronçon vitré au-dessus de la porte est porté par la porte elle-même) */}
			{[-9.45, P0, P1, 5.65].map((x) => [-1, 1].map((k) => <mesh key={`${x}${k}`} material={L} position={[x, 3.35, k * (W / 2 - 0.42)]} castShadow><boxGeometry args={[0.28, 1.55, 0.14]} /></mesh>))}
			<mesh geometry={rb(15.4, 0.3, W - 0.7, 0.12)} material={L} position={[-1.85, 4.2, 0]} castShadow receiveShadow />
			<mesh material={V} position={[6.55, 3.3, 0]} rotation={[0, 0, rad(-50)]}><boxGeometry args={[0.08, 2.1, W - 0.9]} /></mesh>
			<mesh material={V} position={[-10.1, 3.3, 0]} rotation={[0, 0, rad(42)]}><boxGeometry args={[0.08, 1.9, W - 0.9]} /></mesh>
			<mesh material={std("#0a0a0e", 0.3, 0.4)} position={[-1.75, 2.55, 0]}><boxGeometry args={[15.4, 0.12, W - 0.75]} /></mesh>
			{/* filets chromés le long de la caisse et sous les vitres */}
			{[-1, 1].map((k) => <group key={k}>
				<mesh material={C} position={[0, 2.5, k * (W / 2 + 0.005)]}><boxGeometry args={[23.4, 0.09, 0.03]} /></mesh>
				<mesh material={C} position={[0, 1.08, k * (W / 2 - 0.05)]}><boxGeometry args={[18, 0.08, 0.04]} /></mesh>
				<mesh material={C} position={[-1.85, 4.06, k * (W / 2 - 0.36)]}><boxGeometry args={[15.2, 0.1, 0.06]} /></mesh>
				<mesh material={C} position={[-1.85, 2.6, k * (W / 2 - 0.36)]}><boxGeometry args={[15.2, 0.1, 0.06]} /></mesh>
			</group>)}
			{/* rétroviseurs */}
			{[-1, 1].map((k) => <mesh key={k} material={L} position={[5.4, 2.85, k * (W / 2 + 0.25)]}><boxGeometry args={[0.35, 0.3, 0.5]} /></mesh>)}
			{/* roues */}
			{[8.4, -8.4].flatMap((x) => [-1, 1].map((k) => <Roue key={`${x}${k}`} p={[x, 0.95, k * (W / 2 - 0.3)]} />))}
			{/* intérieur vu par la porte : banquette de cuir crème, moquette, bandeau violet au plafond */}
			<group position={[(P0 + P1) / 2, 0, 0]}>
				<mesh geometry={rb(2.2, 0.7, 3.6, 0.15)} material={std("#2a2228", 0.45)} position={[-0.2, 1.6, -s * 0.6]} castShadow />
				<mesh geometry={rb(2.2, 1.6, 0.6, 0.15)} material={std("#2a2228", 0.45)} position={[-0.2, 2.7, -s * 2.3]} />
				<mesh material={std("#0c0a10", 0.9)} position={[0, 4.04, 0]}><boxGeometry args={[P1 - P0, 0.06, W - 0.6]} /></mesh>
				{interieur > 0.02 && <>
					<mesh material={lumi("#9a6aff", 1.2 * interieur)} position={[0, 3.98, -s * 1.2]}><boxGeometry args={[P1 - P0 - 0.2, 0.04, 0.12]} /></mesh>
					<pointLight position={[0, 3.6, -s * 0.8]} color="#8a5aff" intensity={2.2 * interieur} distance={4} decay={2} />
				</>}
			</group>
			{/* porte arrière : charnière à l'avant (x1), s'ouvre vers l'extérieur */}
			<group position={[P1, 0, s * (W / 2 - 0.15)]} rotation={[0, s * a, 0]}>
				<group position={[-(P1 - P0) / 2, 0, 0]}>
					<mesh material={L} position={[0, 1.75, 0]} castShadow receiveShadow><boxGeometry args={[P1 - P0 - 0.05, 1.6, 0.3]} /></mesh>
					<mesh material={V} position={[0, 3.35, -s * 0.27]}><boxGeometry args={[P1 - P0 - 0.3, 1.5, 0.08]} /></mesh>
					<mesh material={C} position={[0, 2.5, s * 0.16]}><boxGeometry args={[P1 - P0 - 0.1, 0.05, 0.02]} /></mesh>
					<mesh material={C} position={[0.7, 2.25, s * 0.18]}><boxGeometry args={[0.45, 0.1, 0.06]} /></mesh>
					<mesh material={std("#2a2228", 0.6)} position={[0, 1.9, -s * 0.16]}><boxGeometry args={[P1 - P0 - 0.2, 1.3, 0.02]} /></mesh>
				</group>
			</group>
		</group>
	);
};
/** @brique objets — repères de la `Limousine` (repère de la voiture, côté −z) : porte arrière de x0 à x1 (charnière à x1), `seuil` = point au sol juste devant la porte ouverte (où se tient celui qui monte), `siege` = place assise visible par la porte (pose `assis` : pos au plancher y 0,95 du sol de la rue, à ajuster) */
export const LIMO = {porte: {x0: -6.4, x1: -3.6}, seuil: [-5.0, 0, -4.3] as [number, number, number], siege: [-5.2, 0.6, -0.9] as [number, number, number], long: 24, larg: 5.8, haut: 4.35};
