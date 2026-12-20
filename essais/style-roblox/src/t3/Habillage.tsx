// Habillage commun du style Three.js (01/12/2026) : ambiances de lumière et mobilier qui remplit les pièces.
// Fait pour la qualité « soignée » et pour la production automatique : on choisit une ambiance et on pose un
// habillage de pièce, sans réécrire de décor. Les pièces viennent de Lieux.tsx (chambre, classe) et OmbreP1.tsx (salon).
import React, {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {mat} from "./Perso";
import {rbox} from "./Ville";
import {CHAMBRE, CLASSE, Plaque, affiche} from "./Lieux";
import {toile} from "./Textures";

const rad = THREE.MathUtils.degToRad;
type V3 = [number, number, number];

// ---------------------------------------------------------------- ambiances
export type Ambiance = "jour" | "doree" | "soir" | "nuit";
type Reglage = {ciel: [string, string, string]; brume: string; soleil: string; force: number; hauteur: number; azimut: number;
	ciel_l: string; sol_l: string; hemi: number; contre: string; contreForce: number; expo: number};
export const AMBIANCES: Record<Ambiance, Reglage> = {
	jour: {ciel: ["#5fb6f5", "#a9dcff", "#e4f5ff"], brume: "#cfeeff", soleil: "#fff3df", force: 2.9, hauteur: 55, azimut: -35, ciel_l: "#d9efff", sol_l: "#e8d9c0", hemi: 1.25, contre: "#bfe0ff", contreForce: 0.6, expo: 1.05},
	doree: {ciel: ["#5fa8ee", "#a9d4f5", "#ffe6c4"], brume: "#e6e8ee", soleil: "#ffe2bf", force: 3.3, hauteur: 24, azimut: -55, ciel_l: "#e4efff", sol_l: "#c9b8a4", hemi: 1.05, contre: "#a8c4ff", contreForce: 0.55, expo: 1.03},
	soir: {ciel: ["#3a4a8a", "#c98a9a", "#ffd0a8"], brume: "#c8b0c0", soleil: "#ffcfa0", force: 2.4, hauteur: 14, azimut: -65, ciel_l: "#dcdcf2", sol_l: "#7a6a70", hemi: 0.85, contre: "#7a8aff", contreForce: 0.45, expo: 1.05},
	nuit: {ciel: ["#070b24", "#14205a", "#26357a"], brume: "#1a2450", soleil: "#9fb8ff", force: 0.9, hauteur: 40, azimut: 30, ciel_l: "#3a4aa8", sol_l: "#101428", hemi: 0.45, contre: "#6a7aff", contreForce: 0.3, expo: 1.1},
};
const degradeCiel = (c: [string, string, string]) => toile(`ciel-${c.join("-")}`, 16, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512);
	d.addColorStop(0, c[0]); d.addColorStop(0.62, c[1]); d.addColorStop(1, c[2]);
	g.fillStyle = d; g.fillRect(0, 0, 16, 512);
});
/** Ciel, brume et lumières d'une ambiance, centrés sur `cible` (centre de la pièce ou de la place). */
export const Lumiere: React.FC<{ambiance?: Ambiance; cible?: V3}> = ({ambiance = "jour", cible = [0, 0, 0]}) => {
	const r = AMBIANCES[ambiance];
	const {scene} = useThree();
	scene.background = degradeCiel(r.ciel);
	scene.fog = new THREE.Fog(r.brume, 110, 320);
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight(r.soleil, r.force);
		const h = rad(r.hauteur), a = rad(r.azimut), L = 80;
		d.position.set(cible[0] + Math.sin(a) * Math.cos(h) * L, Math.sin(h) * L, cible[2] + Math.cos(a) * Math.cos(h) * L);
		d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const s = d.shadow.camera as THREE.OrthographicCamera;
		s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 220;
		d.shadow.bias = -0.0003; d.shadow.normalBias = 0.03; d.shadow.radius = 4;
		return d;
	}, [cible, r]);
	return (<>
		<primitive object={soleil} /><primitive object={soleil.target} />
		<hemisphereLight args={[r.ciel_l, r.sol_l, r.hemi]} />
		<directionalLight color={r.contre} intensity={r.contreForce} position={[cible[0] + 30, 20, cible[2] - 40]} />
	</>);
};

// ---------------------------------------------------------------- mobilier
export const Plante: React.FC<{pos: V3; s?: number; pot?: string}> = ({pos, s = 1, pot = "#d9735a"}) => (
	<group position={pos} scale={s}>
		<mesh material={mat(pot, 0.7)} position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.75, 0.55, 1.4, 16]} /></mesh>
		{[[0, 2.3, 0, 1.0], [0.55, 1.9, 0.2, 0.7], [-0.5, 2.0, -0.1, 0.75], [0.1, 2.9, -0.2, 0.7]].map(([x, y, z, r], i) =>
			<mesh key={i} geometry={rbox(r * 1.4, r * 1.4, r * 1.4, r * 0.5)} material={mat(i % 2 ? "#4fae4a" : "#5fbf4a", 0.85)} position={[x, y, z]} rotation={[0.3 * i, i, 0.2]} castShadow />)}
	</group>
);
const LIVRES = ["#e8473c", "#4fb3ff", "#ffd23a", "#7b61e8", "#2fb5a0", "#ff9a3c", "#ff8fb1", "#3a4a8a"];
export const Etagere: React.FC<{pos: V3; rot?: number; l?: number; h?: number; bois?: string; jouets?: boolean}> = ({pos, rot = 0, l = 4.2, h = 6, bois = "#c99b68", jouets}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(l, h, 0.2, 0.04)} material={mat(bois, 0.7)} position={[0, h / 2, -0.6]} receiveShadow />
		{[0, 1, 2, 3].map((k) => <mesh key={k} geometry={rbox(l, 0.18, 1.3, 0.04)} material={mat(bois, 0.7)} position={[0, 0.1 + k * (h - 0.2) / 3, 0]} castShadow receiveShadow />)}
		{[-1, 1].map((c) => <mesh key={c} geometry={rbox(0.18, h, 1.3, 0.04)} material={mat(bois, 0.7)} position={[c * l / 2, h / 2, 0]} castShadow />)}
		{[0, 1, 2].map((k) => {
			const y = 0.2 + k * (h - 0.2) / 3;
			return Array.from({length: 7}, (_, i) => {
				const hh = 1.0 + ((i * 7 + k * 3) % 4) * 0.12, x = -l / 2 + 0.45 + i * 0.42;
				if (jouets && k === 1 && i > 3) return i === 4 ? <mesh key={i} geometry={rbox(1.0, 1.0, 1.0, 0.25)} material={mat("#ff5d6c", 0.6)} position={[x + 0.4, y + 0.6, 0]} rotation={[0, 0.4, 0]} castShadow /> : null;
				return <mesh key={i} geometry={rbox(0.34, hh, 0.95, 0.03)} material={mat(LIVRES[(i + k * 3) % LIVRES.length], 0.7)} position={[x, y + hh / 2 + 0.05, 0.05]} rotation={[0, 0, i === 6 ? rad(14) : 0]} castShadow />;
			});
		})}
	</group>
);
export const Tapis: React.FC<{pos: V3; l: number; p: number; couleur: string; bord?: string; rond?: boolean}> = ({pos, l, p, couleur, bord = "#ffffff", rond}) => (
	<group position={pos}>
		{rond ? (<>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow material={mat(bord, 0.95)}><circleGeometry args={[l / 2, 40]} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow material={mat(couleur, 0.95)}><circleGeometry args={[l / 2 - 0.35, 40]} /></mesh>
		</>) : (<>
			<mesh geometry={rbox(l, 0.06, p, 0.02)} material={mat(bord, 0.95)} position={[0, 0.03, 0]} receiveShadow />
			<mesh geometry={rbox(l - 0.6, 0.07, p - 0.6, 0.02)} material={mat(couleur, 0.95)} position={[0, 0.035, 0]} receiveShadow />
		</>)}
	</group>
);
export const Cadre: React.FC<{pos: V3; rot?: number; l?: number; h?: number; dessin: string[]; fond?: string; encre?: string}> = ({pos, rot = 0, l = 1.8, h = 1.4, dessin, fond = "#ffffff", encre = "#3a4a8a"}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(l + 0.24, h + 0.24, 0.12, 0.04)} material={mat("#5a3a22", 0.6)} castShadow />
		<Plaque pos={[0, 0, 0.07]} l={l} h={h} tex={affiche(dessin, fond, encre, 300, Math.round(300 * h / l), false)} cle={`cadre-${dessin.join("|")}-${fond}`} ep={0.02} />
	</group>
);
export const Coussin: React.FC<{pos: V3; couleur: string; rot?: number}> = ({pos, couleur, rot = 0}) =>
	<mesh geometry={rbox(1.3, 1.2, 0.5, 0.22)} material={mat(couleur, 0.95)} position={pos} rotation={[rad(-12), rad(rot), 0]} castShadow />;
export const Carton: React.FC<{pos: V3; s?: number; rot?: number}> = ({pos, s = 1, rot = 0}) => (
	<group position={pos} rotation={[0, rad(rot), 0]} scale={s}>
		<mesh geometry={rbox(1.6, 1.2, 1.2, 0.04)} material={mat("#c9a06a", 0.85)} position={[0, 0.6, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(1.62, 0.12, 0.3, 0.02)} material={mat("#e8d29a", 0.7)} position={[0, 1.2, 0]} />
	</group>
);
export const Ballon: React.FC<{pos: V3; couleur?: string}> = ({pos, couleur = "#ff5d6c"}) =>
	<mesh material={mat(couleur, 0.5)} position={pos} castShadow><sphereGeometry args={[0.55, 20, 14]} /></mesh>;

// ---------------------------------------------------------------- habillages de pièces
/** Salon (origine SALON = x 900) : étagère, plantes, cadres, tapis, coussins, raclette sur la table. */
export const HabillageSalon: React.FC<{x0: number; raclette?: boolean}> = ({x0, raclette}) => (
	<group position={[x0, 0, 0]}>
		<Tapis pos={[-4, 0, -3.2]} l={9} p={5.5} couleur="#e98a5a" bord="#f6d9b8" />
		<Etagere pos={[-12.2, 0, -2.5]} rot={90} l={4.6} h={6.4} />
		<Plante pos={[-10.6, 0, -8.6]} s={1.2} />
		<Plante pos={[12, 0, -6]} s={1.0} pot="#4fb3ff" />
		{[[-6.5, "#ffd23a"], [-4.2, "#ff8fb1"], [-1.6, "#7fd0ff"]].map(([x, c], i) => <Coussin key={i} pos={[x as number, 2.0, -7.0]} couleur={c as string} rot={i * 8 - 8} />)}
		<Cadre pos={[4.6, 6.6, -9.85]} dessin={["☀"]} fond="#7fd0ff" encre="#ffd23a" />
		<Cadre pos={[6.8, 5.6, -9.85]} l={1.3} h={1.7} dessin={["♥"]} fond="#ffe3ec" encre="#e8473c" />
		<Cadre pos={[-12.85, 6.4, -6.4]} rot={90} l={2.2} h={1.6} dessin={["MAMIE", "♥"]} fond="#fff4dc" encre="#c0453a" />
		<Carton pos={[11.4, 0, 3.6]} rot={20} />
		{raclette && (<group position={[7, 2.88, -2]}>
			<mesh geometry={rbox(2.4, 0.5, 1.4, 0.1)} material={mat("#2c3340", 0.4)} position={[0, 0.3, 0]} castShadow />
			<mesh geometry={rbox(2.2, 0.08, 1.2, 0.03)} material={mat("#ff7a3a", 0.4, 1.2)} position={[0, 0.58, 0]} />
			{[-1.3, 1.3].map((x) => <mesh key={x} material={mat("#ffffff", 0.4)} position={[x, 0.03, 0.9]}><cylinderGeometry args={[0.6, 0.55, 0.06, 20]} /></mesh>)}
			{[-1.3, 1.3].map((x) => <mesh key={x} geometry={rbox(0.7, 0.18, 0.5, 0.08)} material={mat("#ffd56a", 0.6)} position={[x, 0.15, 0.9]} />)}
			{[-0.5, 0, 0.5].map((x) => <mesh key={x} material={mat("#c9a24a", 0.6)} position={[x, 0.18, -0.95]}><sphereGeometry args={[0.24, 12, 10]} /></mesh>)}
		</group>)}
	</group>
);
/** Chambre (origine CHAMBRE) : étagère à jouets, tapis rond, posters, plante, ballon, cartons. */
export const HabillageChambre: React.FC = () => (
	<group position={CHAMBRE}>
		<Tapis pos={[0, 0, -1.5]} l={6} p={6} couleur="#ffd23a" bord="#ffffff" rond />
		<Etagere pos={[10.4, 0, -4.5]} rot={-90} l={4.6} h={6} bois="#e0b27c" jouets />
		<Plante pos={[-10, 0, -8]} s={1.0} pot="#7b61e8" />
		<Cadre pos={[6.6, 6.4, -8.85]} l={2.0} h={2.6} dessin={["ROBOT"]} fond="#3a2a8a" encre="#7fd0ff" />
		<Cadre pos={[-7.4, 7.0, -8.85]} l={2.2} h={1.6} dessin={["★ ★"]} fond="#ffe3ec" encre="#ff5d8f" />
		<Ballon pos={[2.6, 0.55, 1.6]} />
		<Carton pos={[-9.4, 0, 2.5]} rot={-15} s={0.9} />
	</group>
);
/** Classe (origine CLASSE) : bibliothèque, plantes, affiches, globe sur le bureau, cartables. */
export const HabillageClasse: React.FC = () => (
	<group position={CLASSE}>
		<Etagere pos={[9.6, 0, -10.2]} l={5} h={5.6} bois="#b07a4c" />
		<Plante pos={[-11.6, 0, -9.6]} s={1.3} pot="#2fb5a0" />
		<Cadre pos={[-8.6, 7.4, -10.85]} l={3.0} h={2.0} dessin={["A B C", "D E F"]} fond="#fff4dc" encre="#2f5aa8" />
		<Cadre pos={[12.85, 6.6, -4]} rot={-90} l={3.4} h={2.2} dessin={["FRANCE"]} fond="#9fd8ff" encre="#2f7a3a" />
		<group position={[5.5, 2.95, -7]}>
			<mesh material={mat("#7fd0ff", 0.4)} position={[0, 0.9, 0]} castShadow><sphereGeometry args={[0.6, 20, 14]} /></mesh>
			<mesh material={mat("#5a3a22", 0.5)} position={[0, 0.2, 0]}><cylinderGeometry args={[0.3, 0.4, 0.3, 12]} /></mesh>
		</group>
		{[[-6, 1.4, "#e8473c"], [0, 6.4, "#4fb3ff"], [6, 1.4, "#ffd23a"]].map(([x, z, c], i) => <mesh key={i} geometry={rbox(1.1, 1.2, 0.6, 0.15)} material={mat(c as string, 0.7)} position={[(x as number) + 1.4, 0.6, z as number]} rotation={[0, 0.3 * i, 0]} castShadow />)}
	</group>
);
