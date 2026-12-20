// Décors, lumière, caméra et post-traitement du style t4 (15/12/2026).
// Principe de la référence : jamais de lumière plate. Sources chaudes ponctuelles contre des fonds bleu nuit,
// tout ce qui émet bave en halo, couleurs poussées, arrière-plan flou sur les gros plans, caméra toujours mobile.
import React, {useMemo} from "react";
import {useFrame, useThree} from "@react-three/fiber";
import {Bloom, BrightnessContrast, DepthOfField, EffectComposer, HueSaturation, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {alea, bois, crepi, damier, degrade, halo, nuance, pierre, rosace, toile, vitrail} from "./Tex4";
import {mat4} from "./Perso4";

const rad = THREE.MathUtils.degToRad;
export type V3 = [number, number, number];
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const BLOC = new RoundedBoxGeometry(1, 1, 1, 2, 0.04);
const BOITE = new THREE.BoxGeometry(1, 1, 1);
const PLAN = new THREE.PlaneGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 24);
const SPH = new THREE.SphereGeometry(1, 32, 20);
export const PALETTE_VITRAIL = ["#ff3b3b", "#ffb21f", "#ffe14a", "#3ecf5a", "#27b6ff", "#3b62ff", "#3b62ff", "#8a4bff", "#ffd23a", "#1f9cff"];

const mTex = (() => {
	const c = new Map<string, THREE.Material>();
	return (cle: string, f: () => THREE.Material) => {let m = c.get(cle); if (!m) {m = f(); c.set(cle, m);} return m;};
})();
/** Matière émissive « plus que blanche » : sort du halo. */
export const lumi = (couleur: string, force = 2.2) => mTex(`lumi-${couleur}-${force}`, () => {
	const c = new THREE.Color(couleur).multiplyScalar(force);
	return new THREE.MeshBasicMaterial({color: c, toneMapped: false});
});
export const matPierre = (cle: string, teintes: string[], joint: string, rep: [number, number], rangs = 8, rug = 0.92) =>
	mTex(`pierre-${cle}-${rep}`, () => {const t = pierre(cle + rep.join("x"), teintes, joint, rep, rangs); return new THREE.MeshStandardMaterial({map: t.map, bumpMap: t.bumpMap, bumpScale: 2.2, roughness: rug});});
export const matBois = (cle: string, teinte: string, rep: [number, number], planches = 6, vertical = true) =>
	mTex(`bois-${cle}-${rep}`, () => new THREE.MeshStandardMaterial({map: bois(cle + rep.join("x"), teinte, rep, planches, vertical), roughness: 0.8}));
export const matCrepi = (cle: string, teinte: string, rep: [number, number]) => mTex(`crepi-${cle}-${rep}`, () => new THREE.MeshStandardMaterial({map: crepi(cle + rep.join("x"), teinte, rep), roughness: 0.95}));

export const B: React.FC<{p: V3; s: V3; m: THREE.Material | THREE.Material[]; r?: V3; net?: boolean; ombre?: boolean}> = ({p, s, m, r, net, ombre = true}) =>
	<mesh geometry={net ? BOITE : BLOC} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow={ombre} receiveShadow />;

// ---------------------------------------------------------------- bougies et flammes
/** Flamme : deux gouttes émissives emboîtées + halo. `t` la fait vaciller. */
export const Flamme: React.FC<{p: V3; s?: number; t: number; g?: number; couleur?: string}> = ({p, s = 1, t, g = 0, couleur = "#ffb347"}) => {
	const k = 1 + Math.sin(t * 9 + g * 2.1) * 0.08 + Math.sin(t * 15.3 + g) * 0.05, dx = Math.sin(t * 6 + g * 1.7) * 0.03 * s;
	return (
		<group position={[p[0] + dx, p[1], p[2]]} scale={[s, s * k, s]}>
			<mesh material={lumi(couleur, 2.4)} position={[0, 0.2, 0]} scale={[0.11, 0.24, 0.11]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={lumi("#fff6d0", 3.2)} position={[0, 0.14, 0]} scale={[0.06, 0.13, 0.06]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<sprite scale={[1.5, 1.5, 1]} position={[0, 0.2, 0]}><spriteMaterial map={halo()} color={couleur} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
		</group>
	);
};
export const Bougie: React.FC<{p: V3; h?: number; t: number; g?: number; lumiere?: number}> = ({p, h = 0.7, t, g = 0, lumiere = 0}) => (
	<group position={p}>
		<mesh geometry={CYL} material={mat4("#f3ead2", 0.6)} position={[0, h / 2, 0]} scale={[0.11, h, 0.11]} castShadow />
		<Flamme p={[0, h, 0]} t={t} g={g} />
		{lumiere > 0 && <pointLight position={[0, h + 0.3, 0]} color="#ffb060" intensity={lumiere * (1 + Math.sin(t * 9 + g) * 0.06)} distance={26} decay={1.7} />}
	</group>
);
/** Chandelier sur pied (allée de la grande salle). */
export const Chandelier: React.FC<{p: V3; t: number; g?: number; lumiere?: number}> = ({p, t, g = 0, lumiere = 0}) => (
	<group position={p}>
		<mesh geometry={CYL} material={mat4("#2a2430", 0.5, 0.6)} position={[0, 0.08, 0]} scale={[0.5, 0.16, 0.5]} castShadow />
		<mesh geometry={CYL} material={mat4("#2a2430", 0.5, 0.6)} position={[0, 1.6, 0]} scale={[0.07, 3.1, 0.07]} castShadow />
		<mesh geometry={CYL} material={mat4("#c79a3a", 0.35, 0.7)} position={[0, 3.15, 0]} scale={[0.34, 0.1, 0.34]} castShadow />
		<Bougie p={[0, 3.2, 0]} h={0.8} t={t} g={g} lumiere={lumiere} />
	</group>
);
/** Nuée de bougies qui flottent sous la voûte (montent et descendent doucement). */
export const BougiesFlottantes: React.FC<{centre: V3; etendue: V3; n: number; t: number}> = ({centre, etendue, n, t}) => {
	const pts = useMemo(() => {const r = alea(n * 7); return Array.from({length: n}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r() * 9] as [number, number, number, number]);}, [n]);
	return <>{pts.map(([x, y, z, g], i) => <Bougie key={i} p={[centre[0] + x * etendue[0], centre[1] + y * etendue[1] + Math.sin(t * 0.8 + g) * 0.35, centre[2] + z * etendue[2]]} h={0.55} t={t} g={g} />)}</>;
};

// ---------------------------------------------------------------- vitraux
const geoOgive = (() => {
	const c = new Map<string, THREE.BufferGeometry>();
	return (w: number, h: number, pointe: number) => {
		const cle = `${w}-${h}-${pointe}`; let g = c.get(cle);
		if (!g) {
			const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h);
			s.quadraticCurveTo(w / 2, h + pointe * 0.6, 0, h + pointe); s.quadraticCurveTo(-w / 2, h + pointe * 0.6, -w / 2, h); s.closePath();
			g = new THREE.ShapeGeometry(s, 16);
			const p = g.getAttribute("position"), uv = g.getAttribute("uv");
			for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, p.getY(i) / (h + pointe));
			c.set(cle, g);
		}
		return g;
	};
})();
/** Vitrail en ogive : verre émissif en grille de carreaux, encadrement de pierre sombre. Regarde vers +z (tourner avec `ry`). */
export const Vitrail: React.FC<{p: V3; ry?: number; w?: number; h?: number; cle?: string; force?: number}> = ({p, ry = 0, w = 3, h = 8, cle = "a", force = 1.15}) => {
	const cols = 3, rangs = Math.round(((h + w * 0.7) / w) * cols);
	const m = mTex(`vit-${cle}-${cols}-${rangs}-${force}`, () => new THREE.MeshBasicMaterial({map: vitrail(`${cle}-${cols}x${rangs}`, cols, rangs, PALETTE_VITRAIL), color: new THREE.Color(force, force, force), toneMapped: false}));
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={geoOgive(w + 0.7, h + 0.35, w * 0.8)} material={mat4("#2b2733", 0.95)} position={[0, -0.2, -0.04]} />
			<mesh geometry={geoOgive(w, h, w * 0.7)} material={m} />
		</group>
	);
};
export const Rosace: React.FC<{p: V3; d?: number; force?: number}> = ({p, d = 9, force = 1.15}) => {
	const m = mTex(`rosace-${force}`, () => new THREE.MeshBasicMaterial({map: rosace(PALETTE_VITRAIL), color: new THREE.Color(force, force, force), toneMapped: false, transparent: true}));
	return (
		<group position={p}>
			<mesh material={mat4("#2b2733", 0.95)} position={[0, 0, -0.06]}><circleGeometry args={[d / 2 + 0.55, 48]} /></mesh>
			<mesh material={m}><circleGeometry args={[d / 2, 48]} /></mesh>
			<mesh material={mat4("#b98a34", 0.4, 0.6)} position={[0, 0, 0.02]}><torusGeometry args={[d / 2 + 0.2, 0.16, 8, 48]} /></mesh>
		</group>
	);
};
export const Banniere: React.FC<{p: V3; ry?: number; couleur: string; bord?: string; w?: number; h?: number; t?: number}> = ({p, ry = 0, couleur, bord = "#e0b33c", w = 2.2, h = 6, t = 0}) => {
	const g = useMemo(() => {
		const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h); s.lineTo(0, -h + w * 0.55); s.lineTo(-w / 2, -h); s.closePath();
		return new THREE.ShapeGeometry(s);
	}, [w, h]);
	const g2 = useMemo(() => {
		const k = 0.86, s = new THREE.Shape(); s.moveTo((-w / 2) * k, -0.2); s.lineTo((w / 2) * k, -0.2); s.lineTo((w / 2) * k, -h + 0.5); s.lineTo(0, -h + w * 0.55 + 0.32); s.lineTo((-w / 2) * k, -h + 0.5); s.closePath();
		return new THREE.ShapeGeometry(s);
	}, [w, h]);
	return (
		<group position={p} rotation={[rad(Math.sin(t * 1.3 + p[0]) * 1.5), ry, 0]}>
			<mesh geometry={g} material={mTex(`ban-${bord}`, () => new THREE.MeshStandardMaterial({color: bord, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide}))} castShadow />
			<mesh geometry={g2} material={mTex(`ban-${couleur}`, () => new THREE.MeshStandardMaterial({color: couleur, roughness: 0.9, side: THREE.DoubleSide}))} position={[0, 0, 0.02]} />
			<mesh geometry={CYL} material={mat4("#3a2a1c", 0.7)} position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, w + 0.5, 0.09]} />
		</group>
	);
};

// ---------------------------------------------------------------- la grande salle
export const SALLE = {L: 46, P: 70, H: 27, orbe: [0, 0, -8] as V3};
/** Grande salle de pierre : damier de marbre, allée bleue bordée d'or, piliers, vitraux, rosace, boiseries, bannières,
 * bougies flottantes. Centre au sol à l'origine, fond à z = -P/2. */
export const Salle: React.FC<{t: number; bougies?: number}> = ({t, bougies = 70}) => {
	const {L, P, H} = SALLE;
	const mur = matPierre("salle2", ["#6e5a4c", "#7c6654", "#5f4e44", "#86705c", "#685648"], "#261c18", [L / 9, H / 9]);
	const murC = matPierre("salle2-c", ["#6e5a4c", "#7c6654", "#5f4e44", "#86705c", "#685648"], "#261c18", [P / 9, H / 9]);
	const pilier = matPierre("pilier", ["#b59a6a", "#c2a878", "#a58a5c", "#cdb485"], "#4a3a26", [0.45, 3], 6);
	const sol = mTex("sol-salle", () => new THREE.MeshStandardMaterial({map: damier("salle", "#2c44a8", "#e8e6ee", [L / 8, P / 8]), roughness: 0.5, metalness: 0.0}));
	const boiserie = matBois("boiserie", "#6a3f22", [5, 1], 7);
	const plafond = matBois("plafond", "#2e1d14", [6, 8], 5);
	const or = mat4("#d9a63a", 0.35, 0.65);
	const xs = [-27, -18, -9, 0, 9, 18, 27];
	return (
		<group>
			<mesh geometry={PLAN} material={sol} rotation={[-Math.PI / 2, 0, 0]} scale={[L, P, 1]} receiveShadow />
			{/* allée centrale et cercles incrustés autour du socle */}
			<mesh geometry={PLAN} material={mat4("#22348f", 0.75)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10]} scale={[5.2, P * 0.55, 1]} receiveShadow />
			{[-1, 1].map((c) => <mesh key={c} geometry={PLAN} material={or} rotation={[-Math.PI / 2, 0, 0]} position={[2.75 * c, 0.03, 10]} scale={[0.28, P * 0.55, 1]} receiveShadow />)}
			<group position={[SALLE.orbe[0], 0.04, SALLE.orbe[2]]} rotation={[-Math.PI / 2, 0, 0]}>
				<mesh material={mat4("#1c2c86", 0.7)} receiveShadow><circleGeometry args={[6.2, 64]} /></mesh>
				{[6.2, 4.4].map((r) => <mesh key={r} material={or} position={[0, 0, 0.01]} receiveShadow><ringGeometry args={[r - 0.16, r + 0.16, 64]} /></mesh>)}
				{PALETTE_VITRAIL.slice(0, 6).map((c, i) => {const a = (i / 6) * Math.PI * 2 + 0.5; return <mesh key={i} material={mat4(c, 0.5)} position={[Math.cos(a) * 5.3, Math.sin(a) * 5.3, 0.012]} receiveShadow><circleGeometry args={[0.55, 24]} /></mesh>;})}
			</group>
			{/* murs */}
			<mesh geometry={PLAN} material={mur} position={[0, H / 2, -P / 2]} scale={[L, H, 1]} receiveShadow />
			<mesh geometry={PLAN} material={mur} position={[0, H / 2, P / 2]} rotation={[0, Math.PI, 0]} scale={[L, H, 1]} receiveShadow />
			<mesh geometry={PLAN} material={murC} position={[-L / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[P, H, 1]} receiveShadow />
			<mesh geometry={PLAN} material={murC} position={[L / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[P, H, 1]} receiveShadow />
			<mesh geometry={PLAN} material={plafond} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[L, P, 1]} />
			{/* fond : boiserie, estrade, rosace, vitraux, bannières */}
			<B p={[0, 4.6, -P / 2 + 0.3]} s={[20, 9.2, 0.5]} m={boiserie} />
			<B p={[0, 9.5, -P / 2 + 0.45]} s={[21.5, 0.6, 0.9]} m={or} />
			<B p={[0, 0.5, -P / 2 + 4]} s={[24, 1, 8]} m={matPierre("estrade", ["#8a8494", "#958e9c", "#77708a"], "#2a2634", [3, 0.4], 2)} />
			<Rosace p={[0, 18.2, -P / 2 + 0.25]} d={9.6} />
			{[-15.5, -11.6, 11.6, 15.5].map((x, i) => <Vitrail key={x} p={[x, 7, -P / 2 + 0.2]} w={2.5} h={9} cle={"f" + i} />)}
			{[-6.6, 6.6].map((x) => <Banniere key={x} p={[x, 12.4, -P / 2 + 0.9]} couleur="#23348c" w={2.6} h={6.5} t={t} />)}
			{[-3, 0, 3].map((x) => <B key={x} p={[x, 2.9, -P / 2 + 1.4]} s={[1.7, 3.8, 1.5]} m={mat4("#2a2f7a", 0.6)} />)}
			{/* côtés : piliers ocre, vitraux, bannières de maison */}
			{xs.map((z, i) => [-1, 1].map((c) => (
				<group key={`${z}-${c}`}>
					<B p={[c * (L / 2 - 1.1), H / 2, z]} s={[2.2, H, 2.2]} m={pilier} />
					<B p={[c * (L / 2 - 1.1), 0.6, z]} s={[2.8, 1.2, 2.8]} m={pilier} />
					<B p={[c * (L / 2 - 1.1), H - 4.2, z]} s={[2.9, 0.7, 2.9]} m={pilier} />
					{i < xs.length - 1 && <Vitrail p={[c * (L / 2 - 0.15), 5.5, z + 4.5]} ry={-c * Math.PI / 2} w={3} h={9.5} cle={`c${i}${c}`} />}
					{i < xs.length - 1 && i % 2 === 0 && <Banniere p={[c * (L / 2 - 2.5), 20.5, z + 4.5]} ry={-c * Math.PI / 2} couleur={["#b3202a", "#1f7a3a", "#23348c", "#7a2a9a"][(i / 2 + (c > 0 ? 1 : 0)) % 4]} w={2.4} h={5.6} t={t} />}
				</group>)))}
			<BougiesFlottantes centre={[0, 19, -4]} etendue={[34, 6, 50]} n={bougies} t={t} />
		</group>
	);
};
/** Socle de pierre, griffes dorées et sphère de verre. `couleur` = lumière de l'orbe, `force` 0 = éteinte, `noir` = orbe noire. */
export const Orbe: React.FC<{p?: V3; couleur?: string; force?: number; noir?: boolean; t: number}> = ({p = SALLE.orbe, couleur = "#ffc24a", force = 1, noir, t}) => {
	const socle = matPierre("socle", ["#a89878", "#b8a888", "#9a8a6a"], "#5a4c38", [1.4, 0.8], 5);
	const or = mat4("#d9a63a", 0.3, 0.7);
	const verre = useMemo(() => new THREE.MeshPhysicalMaterial({roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05}), []);
	const c = new THREE.Color(noir ? "#050308" : couleur);
	verre.color.copy(noir ? c : c.clone().multiplyScalar(0.5)); verre.emissive.copy(noir ? new THREE.Color("#000") : c); verre.emissiveIntensity = noir ? 0 : 0.3 + force * 0.75;
	const pulse = 1 + Math.sin(t * 3.1) * 0.05;
	return (
		<group position={p}>
			<mesh material={socle} position={[0, 0.3, 0]} castShadow receiveShadow><cylinderGeometry args={[1.75, 2.1, 0.6, 28]} /></mesh>
			<mesh material={socle} position={[0, 1.5, 0]} castShadow receiveShadow><cylinderGeometry args={[0.95, 1.6, 1.9, 28]} /></mesh>
			<mesh material={or} position={[0, 2.5, 0]} castShadow><cylinderGeometry args={[1.1, 0.95, 0.22, 28]} /></mesh>
			{Array.from({length: 6}, (_, i) => {const a = (i / 6) * Math.PI * 2; return (
				<mesh key={i} geometry={BLOC} material={or} position={[Math.cos(a) * 1.22, 3.45, Math.sin(a) * 1.22]} rotation={[0, -a, rad(8)]} scale={[0.14, 1.9, 0.34]} castShadow />);})}
			<mesh geometry={SPH} material={verre} position={[0, 3.75, 0]} scale={1.22} castShadow />
			{!noir && force > 0 && <>
				<sprite position={[0, 3.75, 0]} scale={[7.5 * pulse, 7.5 * pulse, 1]}><spriteMaterial map={halo()} color={couleur} transparent opacity={0.42 * Math.min(1.4, force)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
				<pointLight position={[0, 4.6, 0.6]} color={couleur} intensity={70 * force * pulse} distance={38} decay={1.6} />
			</>}
		</group>
	);
};

// ---------------------------------------------------------------- lumière
export type Amb4 = "salle" | "chaumiere" | "jour" | "nuit" | "vide" | "salleNuit" | "or";
/** Ambiance de lumière. `cible` = centre de la zone filmée (le soleil d'ombre portée la suit). */
export const Lumiere4: React.FC<{amb: Amb4; cible?: V3; force?: number}> = ({amb, cible = [0, 0, 0], force = 1}) => {
	const {scene} = useThree();
	const R = {
		salle: {fond: "#120d1c", brume: ["#1b1428", 55, 150] as const, hemi: ["#a89ccc", "#4a3020", 0.5] as const, cle: ["#ffd2a0", 1.7, [10, 26, 26]] as const, contre: ["#5a78ff", 1.1, [-18, 16, -24]] as const},
		chaumiere: {fond: "#0a1030", brume: ["#140c0a", 40, 120] as const, hemi: ["#6a5a8a", "#2a1608", 0.28] as const, cle: ["#ffb060", 0.5, [6, 14, 12]] as const, contre: ["#4a6aff", 0.9, [-10, 9, -14]] as const},
		jour: {fond: "#5fb0ff", brume: ["#bfe2ff", 120, 420] as const, hemi: ["#cfe6ff", "#c9a877", 1.15] as const, cle: ["#ffe6b8", 3.3, [-26, 30, 22]] as const, contre: ["#9fc8ff", 0.7, [20, 14, -26]] as const},
		nuit: {fond: "#070b2a", brume: ["#0c1240", 70, 260] as const, hemi: ["#5a6ae0", "#141a3a", 0.75] as const, cle: ["#a8b8ff", 1.7, [-18, 32, 14]] as const, contre: ["#7a5aff", 0.9, [22, 12, -20]] as const},
		salleNuit: {fond: "#04061a", brume: ["#070b2a", 60, 160] as const, hemi: ["#7a8cff", "#2a2f6a", 0.85] as const, cle: ["#9fb0ff", 1.7, [10, 26, 26]] as const, contre: ["#a05aff", 1.4, [-18, 16, -24]] as const},
		or: {fond: "#5fb0ff", brume: ["#ffd9a8", 90, 360] as const, hemi: ["#8fc0ff", "#d8a060", 0.8] as const, cle: ["#ffc470", 3.6, [-30, 14, 22]] as const, contre: ["#7fb0ff", 0.8, [20, 14, -26]] as const},
		vide: {fond: "#020106", brume: ["#020106", 30, 110] as const, hemi: ["#5a4aa8", "#0a0618", 0.35] as const, cle: ["#b89aff", 1.2, [8, 22, 16]] as const, contre: ["#ff7ae0", 0.8, [-14, 8, -18]] as const},
	}[amb];
	scene.fog = new THREE.Fog(R.brume[0], R.brume[1], R.brume[2]);
	if (amb === "or") scene.background = degrade("or", [[0, "#1f66e0"], [0.5, "#5aa8ff"], [0.85, "#ffd2a0"], [1, "#ffb878"]]);
	else if (amb === "jour") scene.background = degrade("jour", [[0, "#2f7fe8"], [0.55, "#7cc0ff"], [1, "#e6f4ff"]]);
	else if (amb === "nuit") scene.background = degrade("nuit", [[0, "#04061c"], [0.6, "#101a5c"], [1, "#2a2f8a"]]);
	else scene.background = new THREE.Color(R.fond);
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight(); d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const c = d.shadow.camera; c.left = -34; c.right = 34; c.top = 34; c.bottom = -34; c.near = 1; c.far = 160; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.05; d.shadow.radius = 5;
		return d;
	}, []);
	soleil.color.set(R.cle[0]); soleil.intensity = R.cle[1] * force;
	soleil.position.set(cible[0] + R.cle[2][0], cible[1] + R.cle[2][1], cible[2] + R.cle[2][2]); soleil.target.position.set(...cible); soleil.target.updateMatrixWorld();
	return (
		<>
			<hemisphereLight args={[R.hemi[0], R.hemi[1], R.hemi[2] * force]} />
			<primitive object={soleil} /><primitive object={soleil.target} />
			<directionalLight color={R.contre[0]} intensity={R.contre[1] * force} position={[cible[0] + R.contre[2][0], cible[1] + R.contre[2][1], cible[2] + R.contre[2][2]]} />
		</>
	);
};

// ---------------------------------------------------------------- caméra et post-traitement
export type Vue4 = {de: THREE.Vector3; vers: THREE.Vector3; a?: THREE.Vector3; aVers?: THREE.Vector3; fov?: number; flou?: number; penche?: number; secousse?: number;
	/** (18/12/2026, « La boule à neige » : salon géant) plans de profondeur ; absents = 0,1 et 900 comme avant. `aNear` = near à la fin
	 *  du plan (interpolation géométrique, pour une caméra qui passe de loin à tout près). */
	near?: number; far?: number; aNear?: number};
const lisse = (k: number) => k * k * (3 - 2 * k);
/** Caméra d'un plan : glisse de `de` à `a` (et de `vers` à `aVers`) pendant le plan, `k` = avancement 0…1. */
export const Cam4: React.FC<{v: Vue4; k: number; t: number}> = ({v, k, t}) => {
	const {camera} = useThree();
	const poser = () => {
		const c = camera as THREE.PerspectiveCamera, u = lisse(Math.max(0, Math.min(1, k)));
		const pos = v.a ? v.de.clone().lerp(v.a, u) : v.de.clone(), cible = v.aVers ? v.vers.clone().lerp(v.aVers, u) : v.vers.clone();
		if (v.secousse) {pos.x += Math.sin(t * 47) * v.secousse; pos.y += Math.sin(t * 61 + 1) * v.secousse;}
		c.position.copy(pos); c.up.set(Math.sin(rad(v.penche ?? 0)), Math.cos(rad(v.penche ?? 0)), 0); c.lookAt(cible);
		c.fov = v.fov ?? 40; c.near = v.aNear !== undefined ? (v.near ?? 0.1) ** (1 - u) * v.aNear ** u : v.near ?? 0.1; c.far = v.far ?? 900; c.updateProjectionMatrix();
	};
	poser(); useFrame(poser);
	return null;
};
export const cibleVue = (v: Vue4, k: number) => (v.aVers ? v.vers.clone().lerp(v.aVers, lisse(Math.max(0, Math.min(1, k)))) : v.vers);
/** Lumière « beauté » qui suit la caméra : une clé blanche chaude sur le sujet visé et un liseré froid venu de derrière.
 * La référence éclaire toujours ses personnages plus que le décor ; sans elle les visages prennent la couleur de l'ambiance. */
export const LumiereSujet: React.FC<{cible: THREE.Vector3; force?: number}> = ({cible, force = 1}) => {
	const {camera} = useThree();
	const L = useMemo(() => {
		const cle = new THREE.SpotLight("#fff0e0", 1, 0, 0.42, 0.9, 0), contre = new THREE.SpotLight("#cfe0ff", 1, 0, 0.6, 0.8, 0);
		return {cle, contre};
	}, []);
	const dir = cible.clone().sub(camera.position), d = Math.max(3, dir.length()); dir.normalize();
	const droite = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
	L.cle.position.copy(camera.position).addScaledVector(droite, -d * 0.45).add(new THREE.Vector3(0, d * 0.35, 0));
	L.cle.target.position.copy(cible); L.cle.target.updateMatrixWorld(); L.cle.distance = d * 2.2; L.cle.intensity = 0.95 * force;
	L.contre.position.copy(cible).addScaledVector(dir, d * 0.7).addScaledVector(droite, d * 0.4).add(new THREE.Vector3(0, d * 0.6, 0));
	L.contre.target.position.copy(cible); L.contre.target.updateMatrixWorld(); L.contre.distance = d * 2.4; L.contre.intensity = 1.7 * force;
	return <><primitive object={L.cle} /><primitive object={L.cle.target} /><primitive object={L.contre} /><primitive object={L.contre.target} /></>;
};
export const Post4: React.FC<{cible: THREE.Vector3; flou?: number; halo?: number; sombre?: number; sat?: number}> = ({cible, flou = 0, halo: h = 1, sombre = 0.5, sat = 0.22}) => (<>
	<LumiereSujet cible={cible} />
	<EffectComposer multisampling={0}>
		<N8AO aoRadius={1.4} intensity={2.4} distanceFalloff={0.6} quality="high" />
		{/* règle de Sacha (20/12/2026) : aucun flou, l'effet n'est plus monté */}
		{false && flou > 0 && <DepthOfField target={cible} worldFocusRange={4.5} bokehScale={flou} />}
		<Bloom intensity={1.05 * h} luminanceThreshold={0.78} luminanceSmoothing={0.2} mipmapBlur radius={0.8} />
		<HueSaturation saturation={sat} />
		<BrightnessContrast brightness={0.0} contrast={0.14} />
		<SMAA />
		<Vignette offset={0.32} darkness={sombre} />
	</EffectComposer>
</>);
export {BLOC, BOITE, PLAN, CYL, SPH, toile, nuance};
