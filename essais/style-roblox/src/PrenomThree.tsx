// Test Three.js (22/11/2026, demande de Sacha) : les 10 premières secondes de « Prénom » refaites entièrement en
// Three.js, pour comparer avec la version tournée dans Roblox Studio (out/b01b-prenom-garcons.mp4). Même voix, mêmes
// sous-titres, mêmes visages v7, membres d'un seul bloc ; décor = la rue exportée de Studio (public/rue.json).
// Avantages attendus : 30 i/s parfaits, rendu en quelques minutes, animation libre. Limite : pas de vêtements du
// catalogue Roblox (couleurs unies).
import React, {useEffect, useMemo, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {Rue} from "./Rue";
import {SousTitre, norme, Mot} from "./EpisodeRoblox";
import props from "../episodes/b01b-prenom-garcons/props.json";
import bouches from "../episodes/b01b-prenom-garcons/bouche.json";

export const FPS_P3 = 30;
export const DUREE_P3 = 10;
const SLUG = "b01b-prenom-garcons";
const SOL = -22.85;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const doux = (x: number) => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;
const rnd = (i: number, s: number) => {
	const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
// début des répliques (voix de Lucas, lignes.json)
const T2 = 2.402, T3 = 4.142, T4 = 7.119;

// ---------------------------------------------------------------- visages v7 (calques PNG de Roblox)
const CALQUES = ["yeux_s_normal", "yeux_s_cligne", "yeux_s_malin", "yeux_s_fermes", "yeux_s_surpris", "yeux_s_blase", "yeux_s_colere",
	"bouche_s_smirk", "bouche_s_o", "bouche_s_grand_o", "bouche_s_mi", "bouche_s_ouverte", "bouche_s_sourire", "bouche_s_ligne", "bouche_s_petit_sourire", "bouche_s_rire"];
const TEX: Record<string, THREE.Texture> = {};
let chargement: Promise<void> | null = null;
const charger = () => {
	if (!chargement) chargement = Promise.all(CALQUES.map((n) => new Promise<void>((ok, ko) => new THREE.TextureLoader().load(
		staticFile(`three/visages/${n}.png`), (t) => {t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX[n] = t; ok();}, undefined, ko)))).then(() => undefined);
	return chargement;
};
const useVisages = () => {
	const [h] = useState(() => delayRender("visages v7"));
	const [pret, setPret] = useState(false);
	const {advance} = useThree();
	useEffect(() => {charger().then(() => setPret(true));}, []);
	// Remotion ne redessine le canevas qu'au changement d'image : après le chargement, forcer un rendu puis rendre la main
	useEffect(() => {if (pret) {advance(performance.now()); requestAnimationFrame(() => continueRender(h));}}, [pret, advance, h]);
	return pret;
};
const graine = (nom: string) => [...nom].reduce((s, c) => s + c.charCodeAt(0), 0) % 23;
const cligne = (t: number, g: number) => ((t + g * 0.77) % (2.6 + (g % 5) * 0.35)) < 0.12;
const energie = (qui: "lucas" | "clemence", t: number) => {
	const s = (bouches as Record<string, string | number>)[qui] as string;
	const i = Math.floor(t * 30);
	return i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;
};
const levres = (t: number, fermee: string) => {
	const e = energie("lucas", t);
	if (e < 0.12) return fermee;
	if (e < 0.4) return "s_mi";
	return Math.floor(t * 9) % 3 === 2 ? "s_o" : "s_ouverte";
};

// ---------------------------------------------------------------- textures de texte (badges, panneaux)
const textes = new Map<string, THREE.CanvasTexture>();
const texte = (lignes: string[], fond: string, encre: string, l = 512, h = 288) => {
	const cle = lignes.join("|") + fond + encre + l + h;
	let t = textes.get(cle);
	if (t) return t;
	const c = document.createElement("canvas");
	c.width = l; c.height = h;
	const g = c.getContext("2d")!;
	g.fillStyle = fond; g.beginPath(); g.roundRect(6, 6, l - 12, h - 12, 28); g.fill();
	g.lineWidth = 10; g.strokeStyle = "#141418"; g.stroke();
	g.fillStyle = encre; g.textAlign = "center"; g.textBaseline = "middle";
	const taille = Math.min(h / (lignes.length + 0.6), 150);
	g.font = `900 ${taille}px Outfit, Arial Black, sans-serif`;
	lignes.forEach((ln, i) => g.fillText(ln, l / 2, h / 2 + (i - (lignes.length - 1) / 2) * taille * 1.05, l - 40));
	t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
	textes.set(cle, t);
	return t;
};

// ---------------------------------------------------------------- le personnage (R6 : 6 blocs, membres d'un seul bloc)
const GEO = {
	tete: new RoundedBoxGeometry(1.25, 1.22, 1.22, 5, 0.36),
	torse: new RoundedBoxGeometry(2, 2, 1, 2, 0.05),
	membre: new RoundedBoxGeometry(1, 2, 1, 2, 0.05),
	plan: new THREE.PlaneGeometry(1, 1),
};
const matieres = new Map<string, THREE.Material>();
const mat = (couleur: string, rug = 0.6, emissif = 0) => {
	const cle = couleur + rug + emissif;
	let m = matieres.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({color: couleur, roughness: rug, emissive: emissif ? couleur : "#000", emissiveIntensity: emissif}); matieres.set(cle, m);}
	return m;
};

type Angles = {cou?: [number, number, number]; brasD?: [number, number]; brasG?: [number, number]; jambeD?: number; jambeG?: number; buste?: [number, number]};
type PersoProps = {
	nom: string; pos: THREE.Vector3; lacet: number; t: number;
	peau: string; haut: string; bas: string; cheveux: string; coiffure: "pointes" | "meche" | "raie" | "bonnet" | "longue";
	yeux?: string; bouche?: string; parle?: boolean; ouverts?: boolean;
	a?: Angles; chute?: number; badge?: [string, string, string]; criniere?: number; pierre?: boolean; ampl?: number;
};
/** Mouvements de vie (respiration, tête, épaules) ajoutés à la pose. */
const vie = (t: number, g: number, ampl: number, parle: boolean) => {
	const e = parle ? energie("lucas", t) : 0;
	return {
		cou: [Math.sin(t * 2.7 + g * 3) * 3 * ampl + e * 6, Math.sin(t * 1.1 + g) * 7 * ampl + Math.sin(t * 2.6 + g) * 5 * e, Math.sin(t * 1.9 + g * 1.5) * 3 * ampl],
		buste: [Math.sin(t * 2.1 + g) * 2 * ampl, Math.sin(t * 0.9 + g * 2) * 4 * ampl],
		bras: Math.sin(t * 2.1 + g) * 3 * ampl,
		souffle: 1 + Math.sin(t * 2.2 + g) * 0.012,
	};
};
const Coiffure: React.FC<{type: PersoProps["coiffure"]; couleur: string}> = ({type, couleur}) => {
	const m = mat(couleur, 0.7);
	const b = (p: [number, number, number], s: [number, number, number], r: [number, number, number] = [0, 0, 0], k = 0) =>
		<mesh key={k} material={m} position={p} rotation={r} castShadow><boxGeometry args={s} /></mesh>;
	if (type === "pointes") return <group>{b([0, 0.6, -0.05], [1.36, 0.3, 1.3])}{[-0.45, -0.15, 0.15, 0.45].map((x, i) => b([x, 0.85, 0.05 - (i % 2) * 0.2], [0.34, 0.55, 0.34], [0.3 * (i % 2 ? 1 : -1), 0, (i - 1.5) * 0.25], i + 1))}{b([0, 0.3, -0.63], [1.38, 0.9, 0.2], [0, 0, 0], 9)}</group>;
	if (type === "meche") return <group>{b([0, 0.6, -0.05], [1.38, 0.28, 1.34])}{b([0.15, 0.45, 0.6], [1.0, 0.35, 0.18], [0.4, 0, -0.25], 1)}{b([0, 0.2, -0.63], [1.4, 1.0, 0.2], [0, 0, 0], 2)}{b([0.66, 0.25, -0.05], [0.16, 0.8, 1.2], [0, 0, 0], 3)}{b([-0.66, 0.25, -0.05], [0.16, 0.8, 1.2], [0, 0, 0], 4)}</group>;
	if (type === "raie") return <group>{b([0, 0.6, -0.04], [1.38, 0.3, 1.34])}{b([-0.3, 0.52, 0.6], [0.7, 0.25, 0.16], [0.3, 0, 0.2], 1)}{b([0.32, 0.5, 0.6], [0.6, 0.2, 0.16], [0.3, 0, -0.15], 2)}{b([0, 0.3, -0.63], [1.4, 0.8, 0.2], [0, 0, 0], 3)}</group>;
	if (type === "bonnet") return <group>{b([0, 0.58, 0], [1.42, 0.45, 1.4])}{b([0, 0.36, 0.02], [1.46, 0.16, 1.44], [0, 0, 0], 1)}</group>;
	return <group>{b([0, 0.6, -0.04], [1.38, 0.3, 1.34])}{b([0, -0.1, -0.64], [1.42, 1.8, 0.2], [0, 0, 0], 1)}{b([0.68, 0.0, -0.1], [0.16, 1.6, 1.1], [0, 0, 0], 2)}{b([-0.68, 0.0, -0.1], [0.16, 1.6, 1.1], [0, 0, 0], 3)}{b([0, 0.5, 0.6], [1.2, 0.25, 0.14], [0.2, 0, 0], 4)}</group>;
};
const Perso: React.FC<PersoProps> = (p) => {
	const g = graine(p.nom);
	const v = vie(p.t, g, p.ampl ?? 1, !!p.parle);
	const a = p.a ?? {};
	const cou = [(a.cou?.[0] ?? 0) + v.cou[0], (a.cou?.[1] ?? 0) + v.cou[1], (a.cou?.[2] ?? 0) + v.cou[2]];
	const buste = [(a.buste?.[0] ?? 0) + v.buste[0], (a.buste?.[1] ?? 0) + v.buste[1]];
	const peau = p.pierre ? mat("#8f9096", 0.95) : mat(p.peau, 0.5);
	let yeux = p.yeux ?? "s_normal";
	if (!p.ouverts && cligne(p.t, g)) yeux = "s_cligne";
	const bouche = p.parle ? levres(p.t, p.bouche ?? "s_petit_sourire") : (p.bouche ?? "s_petit_sourire");
	const visageY = TEX[`yeux_${yeux}`], visageB = TEX[`bouche_${bouche}`];
	const ch = p.chute ?? 0;
	return (
		<group position={p.pos} rotation={[0, rad(p.lacet), 0]}>
			<group rotation={[rad(-88 * ch), 0, 0]}>
				{/* jambes (pivot à la hanche) */}
				<group position={[-0.5, 2, 0]} rotation={[rad(a.jambeD ?? 0), 0, 0]}><mesh geometry={GEO.membre} material={mat(p.bas)} position={[0, -1, 0]} castShadow receiveShadow /></group>
				<group position={[0.5, 2, 0]} rotation={[rad(a.jambeG ?? 0), 0, 0]}><mesh geometry={GEO.membre} material={mat(p.bas)} position={[0, -1, 0]} castShadow receiveShadow /></group>
				{/* buste */}
				<group position={[0, 2, 0]} rotation={[rad(buste[0]), rad(buste[1]), 0]}>
					<mesh geometry={GEO.torse} material={mat(p.haut)} position={[0, 1, 0]} scale={[1, v.souffle, 1]} castShadow receiveShadow />
					{p.badge && (
						<mesh geometry={GEO.plan} position={[0, 1.25, 0.515]} scale={[1.25, 0.7, 1]} rotation={[0, 0, rad(-3)]}>
							<meshBasicMaterial map={texte([p.badge[0], p.badge[1]], "#ffffff", p.badge[2])} toneMapped={false} />
						</mesh>
					)}
					{/* bras (pivot à l'épaule) : [avant/arrière, écarté] en degrés */}
					<group position={[-1.5, 1.85, 0]} rotation={[rad(-(a.brasD?.[0] ?? 0) - v.bras), 0, rad(-(a.brasD?.[1] ?? 0) - 2)]}>
						<mesh geometry={GEO.membre} material={peau} position={[0, -0.85, 0]} castShadow receiveShadow />
					</group>
					<group position={[1.5, 1.85, 0]} rotation={[rad(-(a.brasG?.[0] ?? 0) + v.bras), 0, rad((a.brasG?.[1] ?? 0) + 2)]}>
						<mesh geometry={GEO.membre} material={peau} position={[0, -0.85, 0]} castShadow receiveShadow />
					</group>
					{/* tête (pivot au cou) */}
					<group position={[0, 2, 0]} rotation={[rad(cou[0]), rad(cou[1]), rad(cou[2])]}>
						<group position={[0, 0.62, 0]}>
							<mesh geometry={GEO.tete} material={peau} castShadow receiveShadow />
							{visageY && <mesh geometry={GEO.plan} position={[0, -0.02, 0.615]} scale={[1.1, 1.1, 1]}><meshBasicMaterial map={visageY} transparent depthWrite={false} toneMapped={false} /></mesh>}
							{visageB && <mesh geometry={GEO.plan} position={[0, -0.02, 0.616]} scale={[1.1, 1.1, 1]}><meshBasicMaterial map={visageB} transparent depthWrite={false} toneMapped={false} /></mesh>}
							<Coiffure type={p.coiffure} couleur={p.cheveux} />
							{p.criniere ? Array.from({length: 14}, (_, i) => {
								const an = (i / 14) * Math.PI * 2, r = 1.0 * p.criniere!;
								return <mesh key={i} material={mat(i % 2 ? "#f6bd3a" : "#df8c22", 0.6)} position={[Math.cos(an) * r, Math.sin(an) * r * 0.9 + 0.1, -0.45]}
									rotation={[0, 0, an]} scale={[0.95 * p.criniere!, 0.5 * p.criniere!, 0.3]} castShadow><boxGeometry args={[1, 1, 1]} /></mesh>;
							}) : null}
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- effets
const Eclats: React.FC<{centre: THREE.Vector3; n: number; rayon: number; t: number; couleur: string; taille: number; haut?: number}> = ({centre, n, rayon, t, couleur, taille, haut}) => (
	<group position={centre}>
		{Array.from({length: n}, (_, i) => {
			const a = rnd(i, 1) * Math.PI * 2 + t * (0.8 + rnd(i, 2));
			const r = rayon * (0.55 + 0.45 * rnd(i, 4));
			const h = (rnd(i, 3) * 2 - 1) * (haut ?? rayon) + Math.sin(t * 2 + i) * 0.25;
			const s = taille * (0.6 + 0.8 * rnd(i, 5)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 5 + i)));
			return <mesh key={i} position={[Math.cos(a) * r, h, Math.sin(a) * r]} rotation={[t * 3 + i, t * 2 + i, 0]} scale={s} material={mat(couleur, 1, 1.6)}><boxGeometry args={[1, 1, 1]} /></mesh>;
		})}
	</group>
);
const Onde: React.FC<{centre: THREE.Vector3; k: number; rmax: number; couleur: string; sol?: boolean}> = ({centre, k, rmax, couleur, sol}) => (
	<mesh position={centre} rotation={sol ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} scale={Math.max(0.05, rmax * k)}>
		<ringGeometry args={[0.72, 1, 64]} />
		<meshBasicMaterial color={couleur} transparent opacity={0.85 * (1 - k)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
	</mesh>
);
const Panneau: React.FC<{pos: THREE.Vector3; l: number; h: number; lignes: string[]; fond: string; encre: string; rot?: number}> = ({pos, l, h, lignes, fond, encre, rot}) => (
	<mesh position={pos} rotation={[0, rot ?? 0, 0]} scale={[l, h, 1]}>
		<planeGeometry args={[1, 1]} />
		<meshBasicMaterial map={texte(lignes, fond, encre, 640, Math.round(640 * h / l))} toneMapped={false} />
	</mesh>
);

// ---------------------------------------------------------------- distribution
const LEO = {peau: "#eab892", haut: "#2f7a3c", bas: "#262a33", cheveux: "#f2c033", coiffure: "pointes" as const};
const PIERRE = {peau: "#9a9aa0", haut: "#7fb2e0", bas: "#3b4a6b", cheveux: "#b5652b", coiffure: "raie" as const};
const VICTOR = {peau: "#c68c69", haut: "#1d1d24", bas: "#1d1d24", cheveux: "#7a3d1c", coiffure: "raie" as const};
const LUCAS = {peau: "#f2cdac", haut: "#3a66b5", bas: "#7aa3d6", cheveux: "#17171d", coiffure: "meche" as const};
const MERE = {peau: "#f2cdac", haut: "#ffffff", bas: "#2c2c34", cheveux: "#2a1d18", coiffure: "longue" as const};
const PASSANTS = [
	{peau: "#c68c69", haut: "#e0483d", bas: "#2e4f9a", cheveux: "#1e1a18", coiffure: "pointes" as const},
	{peau: "#f2cdac", haut: "#f2b93b", bas: "#3b3b3b", cheveux: "#6b3d1f", coiffure: "raie" as const},
	{peau: "#a8714f", haut: "#8e5ad6", bas: "#222", cheveux: "#111", coiffure: "bonnet" as const},
	{peau: "#eab892", haut: "#47b8a0", bas: "#5a3a22", cheveux: "#d9d9d9", coiffure: "raie" as const},
	{peau: "#f2cdac", haut: "#ff8fb1", bas: "#444", cheveux: "#4a2a12", coiffure: "longue" as const},
	{peau: "#c68c69", haut: "#ffffff", bas: "#2e4f9a", cheveux: "#111", coiffure: "meche" as const},
];
const RUE = (x: number, z: number) => V(x, SOL, z);

// ---------------------------------------------------------------- les plans (même découpage que Roblox)
type Plan = {debut: number; cam: (t: number, k: number) => {pos: THREE.Vector3; cible: THREE.Vector3; fov: number}};
const glisse = (a: [THREE.Vector3, THREE.Vector3, number], b: [THREE.Vector3, THREE.Vector3, number], k: number) => {
	const d = doux(k);
	return {pos: a[0].clone().lerp(b[0], d), cible: a[1].clone().lerp(b[1], d), fov: lerp(a[2], b[2], d)};
};
const tete = (pos: THREE.Vector3) => pos.clone().add(V(0, 4.6, 0));
const devant = (pos: THREE.Vector3, dist: number, haut = 0.3, lat = 0) => [tete(pos).add(V(lat, haut, dist)), tete(pos).add(V(0, -0.4, 0)), 50] as [THREE.Vector3, THREE.Vector3, number];
const P_LEO = RUE(-4.2, 2), P_PIERRE = RUE(-1.4, 0.5), P_VICTOR = RUE(1.4, 0.5), P_LUCAS = RUE(4.2, 2);
const PLANS: Plan[] = [
	{debut: 0, cam: (t, k) => glisse([RUE(0, 19).add(V(0, 5.6, 0)), RUE(0, 1).add(V(0, 3.6, 0)), 50], [RUE(1.2, 12).add(V(0, 4.6, 0)), RUE(1.2, 1).add(V(0, 4, 0)), 50], k)},
	{debut: T2, cam: (t, k) => glisse([RUE(0.6, 12).add(V(0, 5, 0)), RUE(0.6, -3).add(V(0, 4.8, 0)), 54], [RUE(1.2, 9).add(V(0, 4.8, 0)), RUE(1.2, -3).add(V(0, 4.6, 0)), 54], k)},
	{debut: T3, cam: (t, k) => glisse(devant(RUE(0, 2), 5.6, 0.3), devant(RUE(0, 2), 4.4, 0.3), k)},
	{debut: T3 + 0.9, cam: (t) => ({pos: tete(RUE(0, 2)).add(V(0, 0.3, 4.6)), cible: tete(RUE(0, 2)).add(V(0, -0.3, 0)), fov: 50})},
	{debut: T3 + 1.8, cam: () => ({pos: RUE(0, 30).add(V(0, 10, 0)), cible: RUE(0, 4).add(V(0, 1.6, 0)), fov: 64})},
	{debut: T4, cam: (t, k) => glisse([tete(RUE(1.3, 1)).add(V(0, 0.3, 9)), tete(RUE(1.3, 1)).add(V(0, -0.8, 0)), 50], [tete(RUE(1.3, 1)).add(V(0, 0.1, 7.2)), tete(RUE(1.3, 1)).add(V(0, -0.6, 0)), 50], k)},
];
const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].debut) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].debut : DUREE_P3;
	return {i, k: k01(t, PLANS[i].debut, fin), d: t - PLANS[i].debut};
};
const secousse = (t: number, a: number) => V(Math.sin(t * 91) * a, Math.sin(t * 77 + 1) * a, 0);

const Camera: React.FC<{t: number}> = ({t}) => {
	const {camera} = useThree();
	useFrame(() => {
		const {i, k, d} = planA(t);
		const c = PLANS[i].cam(t, k);
		let s = V(0, 0, 0);
		if (i === 3 && d > 0.55) s = secousse(t, 0.25 * (1 - k01(d, 0.6, 1.4)));
		if (i === 4) s = secousse(t, 0.35 * (1 - k));
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.copy(c.pos.clone().add(s));
		cam.lookAt(c.cible);
		cam.fov = c.fov; cam.near = 0.1; cam.far = 900;
		cam.updateProjectionMatrix();
	});
	return null;
};
const Ciel: React.FC = () => {
	const {scene} = useThree();
	const tex = useMemo(() => {
		const c = document.createElement("canvas");
		c.width = 4; c.height = 512;
		const g = c.getContext("2d")!;
		const d = g.createLinearGradient(0, 0, 0, 512);
		d.addColorStop(0, "#2f8fe8"); d.addColorStop(0.65, "#79bff3"); d.addColorStop(1, "#cfe9fb");
		g.fillStyle = d; g.fillRect(0, 0, 4, 512);
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	scene.background = tex;
	return null;
};
const Lumieres: React.FC = () => {
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight("#fff6e6", 2.4);
		d.position.set(-40, 70, 70); d.target.position.set(0, -23, 4);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const s = d.shadow.camera as THREE.OrthographicCamera;
		s.left = -60; s.right = 60; s.top = 60; s.bottom = -60; s.near = 1; s.far = 250;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.04;
		return d;
	}, []);
	return (<><primitive object={soleil} /><primitive object={soleil.target} /><hemisphereLight args={["#dff0ff", "#8aa86a", 1.0]} /><ambientLight intensity={0.4} /></>);
};

// ---------------------------------------------------------------- la scène
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = useVisages();
	const {i, k, d} = planA(t);
	if (!pret) return (<><Ciel /><Lumieres /><Rue /><Camera t={t} /></>);
	const eclatsVictor = (pos: THREE.Vector3) => <Eclats centre={pos.clone().add(V(0, 3, 0))} n={9} rayon={1.7} t={t} couleur="#ffcd3c" taille={0.2} haut={1.4} />;
	return (
		<>
			<Ciel /><Lumieres /><Rue /><Camera t={t} />
			{i === 0 && (<>
				<Perso nom="Leo" pos={P_LEO} lacet={-15} t={t} {...LEO} yeux="s_colere" bouche="s_smirk" badge={["LÉO", "= lion", "#e7a812"]} criniere={1} />
				<Perso nom="Pierre" pos={P_PIERRE} lacet={-5} t={t} {...PIERRE} pierre yeux="s_blase" bouche="s_ligne" badge={["PIERRE", "= pierre", "#78787f"]} />
				<Perso nom="Victor" pos={P_VICTOR} lacet={5} t={t} {...VICTOR} yeux="s_malin" bouche="s_sourire" a={{brasD: [80, 6]}} badge={["VICTOR", "= vainqueur", "#2a9a4a"]} />
				{eclatsVictor(P_VICTOR)}
				<Perso nom="Lucas" pos={P_LUCAS} lacet={15} t={t} {...LUCAS} parle badge={["LUCAS", "= ?", "#d93a3a"]} />
			</>)}
			{i === 1 && (<>
				<Panneau pos={RUE(-1.6, -4).add(V(0, 5.8, 0))} l={7} h={4} lignes={["TON PRÉNOM", "=", "TON POUVOIR"]} fond="#fff5c8" encre="#1e1e28" />
				<Perso nom="Lucas" pos={RUE(3, -1.5)} lacet={-20} t={t} {...LUCAS} parle bouche="s_sourire" a={{brasD: [10, 75]}} badge={["LUCAS", "= ?", "#d93a3a"]} />
			</>)}
			{i === 2 && <Perso nom="Leo" pos={RUE(0, 2)} lacet={0} t={t} {...LEO} yeux="s_malin" bouche="s_smirk" ampl={1.3} a={{brasD: [10, 28], brasG: [10, 28]}} badge={["LÉO", "= lion", "#e7a812"]} criniere={lerp(0.6, 1.05, doux(k))} />}
			{i === 3 && (() => {
				const elan = doux(k01(d, 0, 0.55)), coup = k01(d, 0.55, 0.7);
				const cou = d < 0.55 ? -22 * elan : lerp(-22, 30, coup) - 6 * Math.max(0, d - 0.9);
				const tetePos = tete(RUE(0, 2)).add(V(0, 0.2, 1.1));
				return (<>
					<Perso nom="Leo" pos={RUE(0, 2)} lacet={0} t={t} {...LEO} ouverts yeux={d < 0.55 ? "s_surpris" : "s_fermes"} bouche={d < 0.55 ? "s_o" : "s_grand_o"} a={{cou: [cou, 0, 0], buste: [cou * 0.4, 0]}} badge={["LÉO", "= lion", "#e7a812"]} criniere={1.05} />
					{d > 0.55 && <Onde centre={tetePos} k={k01(d, 0.55, 1.35)} rmax={2.6} couleur="#ffffff" />}
					{d > 0.55 && <Panneau pos={tete(RUE(0, 2)).add(V(1.5, 1.1, 0.8))} l={2.6} h={0.9} lignes={["ATCHOUM !"]} fond="#f6c33b" encre="#1e1e28" />}
				</>);
			})()}
			{i === 4 && (<>
				<Perso nom="Leo" pos={RUE(0, 2)} lacet={0} t={t} {...LEO} yeux="s_fermes" bouche="s_grand_o" a={{cou: [20, 0, 0]}} criniere={1.05} />
				<Onde centre={RUE(0, 2).add(V(0, 0.25, 0))} k={k01(d, 0, 0.9)} rmax={14} couleur="#ffffff" sol />
				{[[-6, 5, -90], [5, 6, 80], [-3, 9, 0], [7, -3, -20], [-4, -3, 30], [3, 10, -60], [-1, 13, 180]].map(([x, z, l], j) => {
					const kk = doux(k01(d, 0.03 * (j + 1), 0.03 * (j + 1) + 0.55));
					const p0 = RUE(x, z), dir = p0.clone().sub(RUE(0, 2)).setY(0).normalize();
					const p = p0.clone().add(dir.multiplyScalar(7 * kk)).add(V(0, Math.sin(kk * Math.PI) * 3, 0));
					return <Perso key={j} nom={`Passant${j}`} pos={p} lacet={l} t={t} {...PASSANTS[j % PASSANTS.length]} yeux="s_surpris" bouche="s_grand_o" ouverts chute={kk}
						a={{brasD: [0, 40 * kk], brasG: [0, 40 * kk]}} />;
				})}
			</>)}
			{i === 5 && (() => {
				const avance = doux(k01(d, 0.3, 1.6)), pli = doux(k01(d, 1.7, 2.1));
				const base = RUE(lerp(1.9, 0.95, avance), 1.5).add(V(0, 3.3, 0));
				return (<>
					<Perso nom="Pierre" pos={RUE(0, 1)} lacet={0} t={t} {...PIERRE} pierre yeux="s_blase" bouche="s_ligne" a={{cou: [0, 25 * doux(k01(d, 1.2, 1.6)), 0]}} badge={["PIERRE", "= pierre", "#78787f"]} />
					<Perso nom="Mere" pos={RUE(2.6, 1.8)} lacet={-90} t={t} {...MERE} yeux="s_surpris" bouche={d > 1.9 ? "s_grand_o" : "s_o"} a={{brasD: [50, -8]}} />
					<mesh position={base.clone().add(V(0.6, 0.1, 0))} rotation={[0, 0, rad(15)]} material={mat("#e6ebf5", 0.3)}><boxGeometry args={[1.2, 0.25, 0.25]} /></mesh>
					<mesh position={base.clone().add(V(-0.15, -0.05, 0))} rotation={[0, 0, rad(lerp(10, 95, pli))]} material={mat("#b4b4be", 0.25)}><boxGeometry args={[0.6, 0.06, 0.06]} /></mesh>
					{d > 1.6 && d < 2.4 && <Eclats centre={RUE(0.65, 1.5).add(V(0, 3.25, 0))} n={12} rayon={0.6} t={t * 3} couleur="#ffe678" taille={0.12} haut={0.5} />}
				</>);
			})()}
		</>
	);
};

export const PrenomThree: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS_P3;
	const jaunes = useMemo(() => new Set((props.jaunes as string[]).map(norme)), []);
	return (
		<AbsoluteFill style={{backgroundColor: "#79bff3"}}>
			<ThreeCanvas width={1080} height={1920} shadows flat dpr={1} gl={{antialias: true}}>
				<Scene t={t} />
			</ThreeCanvas>
			<SousTitre f={f} mots={props.mots as Mot[]} jaunes={jaunes} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
		</AbsoluteFill>
	);
};
