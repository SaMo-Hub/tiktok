// Décor « ville cubique faite maison » (23/11/2026) : place pavée, maisons pastel aux arêtes arrondies, fenêtres en
// relief, stores rayés, enseignes, guirlandes de fanions, arbres ronds, réverbères, collines et nuages.
// Inspiration : la place de thedrizzleshow et la banlieue saturée de goopie.yt (collection « Ai Creative »).
import React, {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat} from "./Perso";
import {asphalte, ciel, enseigne, facade, herbe, pavés, plusClair, plusFonce, rayuresStore, rnd} from "./Textures";

const rad = THREE.MathUtils.degToRad;
const boite = new Map<string, THREE.BufferGeometry>();
export const rbox = (l: number, h: number, p: number, r = 0.12) => {
	const k = `${l}-${h}-${p}-${r}`;
	let g = boite.get(k);
	if (!g) {g = new RoundedBoxGeometry(l, h, p, 3, Math.min(r, l / 2 - 0.01, h / 2 - 0.01, p / 2 - 0.01)); boite.set(k, g);}
	return g;
};
const matTex = new Map<string, THREE.Material>();
const mt = (cle: string, map: THREE.Texture, rug = 0.9, emissif = 0) => {
	let m = matTex.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({map, roughness: rug, emissive: emissif ? "#ffffff" : "#000000", emissiveMap: emissif ? map : null, emissiveIntensity: emissif}); matTex.set(cle, m);}
	return m;
};

// ---------------------------------------------------------------- éléments
const Fenetre: React.FC<{pos: [number, number, number]; l?: number; h?: number; cadre?: string; volets?: string}> = ({pos, l = 1.6, h = 2.1, cadre = "#ffffff", volets}) => (
	<group position={pos}>
		<mesh geometry={rbox(l + 0.36, h + 0.36, 0.3, 0.1)} material={mat(cadre, 0.6)} castShadow receiveShadow />
		<mesh geometry={rbox(l, h, 0.12, 0.04)} material={mat("#7cc6f2", 0.15, 0.12)} position={[0, 0, 0.12]} />
		<mesh geometry={rbox(0.12, h, 0.12, 0.04)} material={mat(cadre, 0.6)} position={[0, 0, 0.2]} />
		<mesh geometry={rbox(l, 0.12, 0.12, 0.04)} material={mat(cadre, 0.6)} position={[0, 0.1, 0.2]} />
		<mesh geometry={rbox(l * 0.4, h * 0.5, 0.05, 0.02)} material={mat("#ffffff", 0.1, 0.35)} position={[-l * 0.22, h * 0.2, 0.19]} rotation={[0, 0, rad(-20)]} scale={[0.3, 0.6, 1]} />
		<mesh geometry={rbox(l + 0.6, 0.22, 0.5, 0.08)} material={mat(cadre, 0.6)} position={[0, -h / 2 - 0.26, 0.12]} castShadow />
		{volets && [-1, 1].map((c) => <mesh key={c} geometry={rbox(l * 0.55, h + 0.3, 0.14, 0.06)} material={mat(volets, 0.7)} position={[c * (l * 0.55 / 2 + l / 2 + 0.2), 0, 0.05]} castShadow />)}
	</group>
);
const Porte: React.FC<{pos: [number, number, number]; couleur: string}> = ({pos, couleur}) => (
	<group position={pos}>
		<mesh geometry={rbox(2.3, 3.7, 0.3, 0.1)} material={mat("#ffffff", 0.6)} castShadow />
		<mesh geometry={rbox(1.8, 3.3, 0.2, 0.08)} material={mat(couleur, 0.55)} position={[0, -0.1, 0.12]} />
		<mesh geometry={rbox(0.9, 1.0, 0.06, 0.04)} material={mat("#bfe6ff", 0.15, 0.15)} position={[0, 0.7, 0.24]} />
		<mesh position={[0.6, -0.3, 0.3]} material={mat("#e5b94a", 0.3)}><sphereGeometry args={[0.1, 12, 8]} /></mesh>
		<mesh geometry={rbox(2.6, 0.3, 0.9, 0.08)} material={mat("#d8d2c6", 0.8)} position={[0, -1.95, 0.4]} receiveShadow castShadow />
	</group>
);
export type MaisonProps = {pos: [number, number, number]; rot?: number; l: number; h: number; p?: number; couleur: string; briques?: boolean;
	toit?: string; etages?: number; porte?: string; volets?: string; store?: [string, string]; enseigne?: [string, string, string]; vitrine?: boolean};
export const Maison: React.FC<MaisonProps> = (m) => {
	const p = m.p ?? 10, et = m.etages ?? Math.max(1, Math.floor(m.h / 5.2));
	const nf = Math.max(1, Math.floor(m.l / 4.2));
	const fen = Array.from({length: nf}, (_, i) => (i - (nf - 1) / 2) * (m.l / nf));
	return (
		<group position={m.pos} rotation={[0, rad(m.rot ?? 0), 0]}>
			<mesh geometry={rbox(m.l, m.h, p, 0.35)} material={mt(`fac-${m.couleur}-${m.briques}`, facade(m.couleur, m.briques))} position={[0, m.h / 2, -p / 2]} castShadow receiveShadow />
			{/* soubassement et corniche */}
			<mesh geometry={rbox(m.l + 0.3, 0.9, p + 0.3, 0.12)} material={mat(plusFonce(m.couleur, 0.82), 0.85)} position={[0, 0.45, -p / 2]} receiveShadow castShadow />
			<mesh geometry={rbox(m.l + 0.7, 0.5, p + 0.7, 0.15)} material={mat("#ffffff", 0.6)} position={[0, m.h + 0.1, -p / 2]} castShadow receiveShadow />
			{m.toit && <mesh material={mat(m.toit, 0.7)} position={[0, m.h + 0.35 + m.l * 0.18, -p / 2]} rotation={[0, rad(45), 0]} scale={[m.l * 0.74, m.l * 0.36, p * 0.74]} castShadow><coneGeometry args={[1, 1, 4, 1]} /></mesh>}
			{/* étages */}
			{Array.from({length: et}, (_, k) => k).map((k) => {
				const y = 2.6 + k * 4.6 + (k === 0 ? 0 : 0.5);
				if (k === 0 && (m.porte || m.vitrine)) {
					return (<group key={k}>
						{m.porte && <Porte pos={[m.vitrine ? m.l / 2 - 2.2 : 0, 2.05, 0.1]} couleur={m.porte} />}
						{m.vitrine && (<group position={[-1.2, 2.3, 0.1]}>
							<mesh geometry={rbox(m.l - 5.6, 3.1, 0.3, 0.1)} material={mat("#ffffff", 0.6)} castShadow />
							<mesh geometry={rbox(m.l - 6.2, 2.6, 0.1, 0.04)} material={mat("#ffe7b3", 0.2, 0.45)} position={[0, 0, 0.12]} />
						</group>)}
						{!m.vitrine && fen.filter((x) => Math.abs(x) > 2).map((x) => <Fenetre key={x} pos={[x, 2.9, 0.1]} volets={m.volets} />)}
					</group>);
				}
				return <group key={k}>{fen.map((x) => <Fenetre key={x} pos={[x, y + 0.3, 0.1]} volets={m.volets} />)}</group>;
			})}
			{m.store && (<mesh geometry={rbox(m.l - 0.6, 0.12, 2.2, 0.05)} material={mt(`store-${m.store.join()}`, rayuresStore(m.store[0], m.store[1]), 0.8)}
				position={[0, 4.55, 1.0]} rotation={[rad(22), 0, 0]} castShadow />)}
			{m.enseigne && (<mesh position={[0, m.store ? 5.6 : 4.6, 0.28]} geometry={rbox(Math.min(m.l - 1, 9), 1.5, 0.22, 0.1)}
				material={mt(`ens-${m.enseigne.join()}`, enseigne(m.enseigne[0], m.enseigne[1], m.enseigne[2]), 0.6)} castShadow />)}
		</group>
	);
};

export const Arbre: React.FC<{pos: [number, number, number]; s?: number; couleur?: string}> = ({pos, s = 1, couleur = "#5fbf4a"}) => (
	<group position={pos} scale={s}>
		<mesh material={mat("#8a5a36", 0.9)} position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.32, 0.45, 3.2, 10]} /></mesh>
		{[[0, 4.2, 0, 1.9], [1.1, 3.6, 0.4, 1.3], [-1.0, 3.7, -0.3, 1.35], [0.2, 5.3, -0.2, 1.3], [-0.3, 3.5, 1.0, 1.1]].map(([x, y, z, r], i) =>
			<mesh key={i} material={mat(i % 2 ? plusClair(couleur, 1.12) : couleur, 0.85)} position={[x, y, z]} castShadow receiveShadow><sphereGeometry args={[r, 22, 16]} /></mesh>)}
	</group>
);
export const Lampadaire: React.FC<{pos: [number, number, number]}> = ({pos}) => (
	<group position={pos}>
		<mesh material={mat("#2c3340", 0.4)} position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, 6, 10]} /></mesh>
		<mesh material={mat("#2c3340", 0.4)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.35, 0.42, 0.5, 10]} /></mesh>
		<mesh geometry={rbox(0.7, 0.9, 0.7, 0.12)} material={mat("#fff2c2", 0.3, 0.9)} position={[0, 6.3, 0]} />
		<mesh material={mat("#2c3340", 0.4)} position={[0, 6.95, 0]}><coneGeometry args={[0.6, 0.45, 4]} /></mesh>
	</group>
);
/** Guirlande de fanions entre deux points (chaînette). */
export const Guirlande: React.FC<{a: [number, number, number]; b: [number, number, number]; n?: number; flèche?: number}> = ({a, b, n = 14, flèche = 1.2}) => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
	const couleurs = ["#ff5d6c", "#ffc93c", "#4cc3ff", "#7be07b", "#b98bff", "#ff9a3c"];
	const pts = Array.from({length: n}, (_, i) => {
		const k = (i + 0.5) / n;
		return A.clone().lerp(B, k).add(new THREE.Vector3(0, -Math.sin(k * Math.PI) * flèche, 0));
	});
	const ang = Math.atan2(B.x - A.x, B.z - A.z) - Math.PI / 2;
	const forme = useMemo(() => {const s = new THREE.Shape(); s.moveTo(-0.35, 0); s.lineTo(0.35, 0); s.lineTo(0, -0.75); s.closePath(); return new THREE.ShapeGeometry(s);}, []);
	return (<group>
		{pts.map((p, i) => <mesh key={i} geometry={forme} position={p} rotation={[0, ang, 0]}>
			<meshStandardMaterial color={couleurs[i % couleurs.length]} roughness={0.8} side={THREE.DoubleSide} /></mesh>)}
	</group>);
};
const Nuage: React.FC<{pos: [number, number, number]; s: number}> = ({pos, s}) => (
	<group position={pos} scale={s}>
		{[[0, 0, 0, 1.6], [1.5, -0.3, 0.2, 1.2], [-1.5, -0.3, 0, 1.15], [0.6, 0.7, -0.2, 1.1], [-0.7, 0.5, 0.3, 1.0]].map(([x, y, z, r], i) =>
			<mesh key={i} position={[x, y, z]} material={mat("#ffffff", 1, 0.25)}><sphereGeometry args={[r, 20, 14]} /></mesh>)}
	</group>
);

// ---------------------------------------------------------------- ciel, lumières
export const Ciel: React.FC = () => {
	const {scene} = useThree();
	scene.background = ciel();
	scene.fog = new THREE.Fog("#cfeeff", 120, 320);
	return null;
};
export const Lumieres: React.FC<{cible?: [number, number, number]; force?: number}> = ({cible = [0, 0, 0], force = 1}) => {
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight("#fff3df", 2.9 * force);
		d.position.set(cible[0] - 30, 60, cible[2] + 45); d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const s = d.shadow.camera as THREE.OrthographicCamera;
		s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 200;
		d.shadow.bias = -0.0003; d.shadow.normalBias = 0.03; d.shadow.radius = 4;
		return d;
	}, [cible, force]);
	return (<>
		<primitive object={soleil} /><primitive object={soleil.target} />
		<hemisphereLight args={["#d9efff", "#e8d9c0", 1.25 * force]} />
		<directionalLight color="#bfe0ff" intensity={0.6 * force} position={[cible[0] + 30, 20, cible[2] - 40]} />
	</>);
};

// ---------------------------------------------------------------- la place
/** La place du village : centre (0, 0, 0), le collège au fond (z ≈ -26), la boulangerie à gauche, les maisons autour. */
export const Place: React.FC = () => (
	<group>
		{/* sols */}
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mt("paves", pavés(), 0.95)}><planeGeometry args={[110, 110]} /></mesh>
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow material={mt("herbe", herbe(), 1)}><planeGeometry args={[700, 700]} /></mesh>
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 40]} receiveShadow material={mt("asphalte", asphalte(), 0.9)}><planeGeometry args={[110, 9]} /></mesh>
		{[-40, -26, -12, 2, 16, 30, 44].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 40]} material={mat("#ffffff", 0.6)}><planeGeometry args={[5, 0.4]} /></mesh>)}
		{/* bâtiments */}
		<Maison pos={[0, 0, -26]} l={26} h={13} couleur="#d9735a" briques toit="#4a5d8f" etages={3} porte="#2f5aa8" enseigne={["COLLÈGE", "#ffffff", "#2f5aa8"]} />
		<Maison pos={[-25, 0, -16]} rot={50} l={13} h={9.4} couleur="#ffd9a8" store={["#ff8fa3", "#ffffff"]} vitrine porte="#c0453a" enseigne={["BOULANGERIE", "#fff4dc", "#c0453a"]} />
		<Maison pos={[25, 0, -16]} rot={-50} l={13} h={10.5} couleur="#b9e3c9" toit="#d85f4f" volets="#4f9d6b" porte="#4f9d6b" etages={2} />
		<Maison pos={[-33, 0, 2]} rot={85} l={14} h={10} couleur="#c7d7ff" toit="#e2885a" porte="#3d63b8" etages={2} volets="#ffffff" />
		<Maison pos={[33, 0, 2]} rot={-85} l={14} h={11} couleur="#ffe78c" toit="#5c86d6" porte="#d0594a" etages={2} store={["#7fd3ff", "#ffffff"]} vitrine enseigne={["CAFÉ", "#7fd3ff", "#ffffff"]} />
		<Maison pos={[-17, 0, -30]} rot={20} l={10} h={14} couleur="#f4b6c9" toit="#7a5cc7" etages={3} />
		<Maison pos={[17, 0, -30]} rot={-20} l={10} h={12} couleur="#ffc98a" toit="#4f9d6b" etages={2} volets="#3d63b8" />
		{/* mobilier */}
		{[[-12, 0, -10], [12, 0, -10], [-14, 0, 10], [14, 0, 10]].map((p, i) => <Lampadaire key={i} pos={p as [number, number, number]} />)}
		<Guirlande a={[-12, 6.8, -10]} b={[12, 6.8, -10]} n={20} />
		<Guirlande a={[-14, 6.8, 10]} b={[-12, 6.8, -10]} n={16} />
		<Guirlande a={[14, 6.8, 10]} b={[12, 6.8, -10]} n={16} />
		<Guirlande a={[-14, 6.8, 10]} b={[14, 6.8, 10]} n={20} flèche={1.6} />
		{[[-20, 0, 18, 1.1], [20, 0, 18, 1.0], [-30, 0, -26, 1.3], [30, 0, -26, 1.2], [-8, 0, -36, 1.0], [8, 0, -37, 1.1]].map(([x, y, z, s], i) =>
			<Arbre key={i} pos={[x, y, z]} s={s} couleur={i % 2 ? "#4fb34a" : "#6ccc52"} />)}
		{/* fontaine */}
		<group position={[-13, 0, 13]}>
			<mesh material={mat("#e9e4da", 0.7)} position={[0, 0.5, 0]} castShadow receiveShadow><cylinderGeometry args={[3.2, 3.4, 1, 28]} /></mesh>
			<mesh material={mat("#6cc9f2", 0.1, 0.15)} position={[0, 0.95, 0]}><cylinderGeometry args={[2.85, 2.85, 0.1, 28]} /></mesh>
			<mesh material={mat("#e9e4da", 0.7)} position={[0, 1.8, 0]} castShadow><cylinderGeometry args={[0.45, 0.6, 2, 14]} /></mesh>
			<mesh material={mat("#e9e4da", 0.7)} position={[0, 2.9, 0]} castShadow><cylinderGeometry args={[1.3, 0.7, 0.4, 20]} /></mesh>
		</group>
		{/* collines et nuages */}
		{[[-90, -150, 60, "#7fcf6a"], [10, -170, 75, "#6cc45c"], [110, -150, 58, "#86d672"], [-180, -90, 50, "#79cc66"], [190, -100, 55, "#7fcf6a"]].map(([x, z, r, c], i) =>
			<mesh key={i} position={[x as number, -(r as number) * 0.55, z as number]} scale={[1, 0.75, 1]} material={mat(c as string, 1)}><sphereGeometry args={[r as number, 40, 24]} /></mesh>)}
		{[[-40, 55, -120, 4], [30, 62, -140, 5], [80, 48, -110, 3.5], [-90, 45, -100, 3.8]].map(([x, y, z, s], i) => <Nuage key={i} pos={[x, y, z]} s={s} />)}
	</group>
);

/** Nuage de voix : la couleur de la voix sort de la bouche en boules qui gonflent puis s'effacent (« pouf »). */
export const Pouf: React.FC<{centre: THREE.Vector3; k: number; couleur: string; taille?: number; dir?: THREE.Vector3}> = ({centre, k, couleur, taille = 1, dir}) => {
	if (k <= 0 || k >= 1) return null;
	const d = dir ?? new THREE.Vector3(0, 0.25, 1);
	const enfle = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3);
	const fond = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
	return (
		<group position={centre.clone().add(d.clone().multiplyScalar(enfle * 1.4 * taille))}>
			{Array.from({length: 9}, (_, i) => {
				const a = i * 2.4, r = (i === 0 ? 0 : 0.55 + rnd(i, 2) * 0.35) * taille * enfle;
				const s = (0.55 - (i === 0 ? -0.15 : rnd(i, 3) * 0.2)) * taille * enfle * (0.85 + 0.15 * Math.sin(k * 20 + i));
				return (<mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.7 + k * 0.6 * taille, rnd(i, 5) * 0.3]} scale={s}>
					<sphereGeometry args={[1, 20, 14]} />
					<meshStandardMaterial color={couleur} emissive={couleur} emissiveIntensity={0.55} roughness={0.6} transparent opacity={0.92 * fond} />
				</mesh>);
			})}
		</group>
	);
};
