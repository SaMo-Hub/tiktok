// Objets propres à « Costard blanc » cb01 (identité de la chaîne : restent ici, pas dans la bibliothèque) : figurines en sucre de Dorian et
// Romy (têtes à leurs vrais visages-images, cheveux de leurs coupes en miniature) et gâteau de Romy (GateauEtages de la bibliothèque + les
// deux figurines main dans la main). Les visages viennent des toiles recomposées par `usePretToro()` (IMAGES_VISAGE `vtoro-*`) : poser
// ces objets seulement quand `usePretToro()` est prêt.
import React, {useMemo} from "react";
import * as THREE from "three";
import {IMAGES_VISAGE} from "./Visage4";
import {CheveuxToro} from "./AccessoiresToro";
import {cleVisage} from "./TroupeToro";
import {GateauEcrase, GateauEtages} from "../../../../bibliotheque/three/objets/ObjetsSoiree";

const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
/** Pâte à sucre : mate, un peu satinée, légèrement émissive (reste claire et nette sur le gâteau). */
const sucre = (c: string) => memoM(`cb-sucre-${c}`, () => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: new THREE.Color(c), emissiveIntensity: 0.1}));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Tête R6 (profil de Perso4 : rayon 0,6, demi-hauteur 0,6, congé 0,3), UV u autour, v en hauteur. */
let TETE: THREE.BufferGeometry | null = null;
const geoTete = () => {
	if (TETE) return TETE;
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 8; i++) {const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 8; i++) {const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 40, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	return (TETE = g);
};
/** Visage de face (toile carrée bord à bord) projeté sur le demi-tour avant d'une toile cylindrique (comme `projeterVisage`). */
const texVisage = new Map<string, THREE.Texture>();
const visage = (cle: string, peau: string) => {
	const k = `${cle}-${peau}`; let t = texVisage.get(k);
	if (t) return t;
	const src = IMAGES_VISAGE[cle] as unknown as HTMLCanvasElement | undefined;
	const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
	const g = c.getContext("2d")!; g.fillStyle = peau; g.fillRect(0, 0, 1024, 512);
	if (src) for (let px = 0; px < 1024; px++) {
		const th = ((px + 0.5) / 1024 - 0.5) * Math.PI * 2;
		if (Math.abs(th) >= Math.PI / 2) continue;
		const xs = (0.5 + 0.5 * Math.sin(th)) * src.width, dx = Math.max(0.6, 0.5 * Math.cos(th) * ((Math.PI * 2) / 1024) * src.width);
		g.drawImage(src, Math.max(0, Math.min(src.width - dx, xs - dx / 2)), 0, dx, src.height, px, 0, 1.2, 512);
	}
	t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texVisage.set(k, t);
	return t;
};

export type QuiFig = "dorian" | "romy";
const FIG = {
	dorian: {code: "toro" as const, expr: "sourire_leger", peau: "#ffe9bc", haut: "#fbfbfd", bas: "#fbfbfd", bras: "#fbfbfd", chaussure: "#16161a", cheveux: {style: "animeToro" as const, c: "#eef2f8", emissif: 0.25}},
	romy: {code: "mia" as const, expr: "sourire", peau: "#fde4b2", haut: "#f2bccb", bas: "#fde4b2", bras: "#fde4b2", chaussure: "#ecd2a4", cheveux: {style: "animeMia" as const, c: "#f6ecd0", emissif: 0.28}},
};
/** Une pièce de la figurine : position et rotation « debout » et « tombée cassée » (repère de la figurine, en unités de personnage). */
type Piece = {debout: [number, number, number]; tombe: [number, number, number]; rot: [number, number, number]};
const PIECES: Record<string, Piece> = {
	tete: {debout: [0, 4.6, 0], tombe: [2.2, 0.6, 1.4], rot: [0.3, 0.6, 1.4]},
	torse: {debout: [0, 3, 0], tombe: [0, 0.55, 0], rot: [0, 0.2, Math.PI / 2]},
	brasD: {debout: [-1.5, 3, 0], tombe: [-1.2, 0.5, 2.0], rot: [0.4, 1.2, 1.5]},
	brasG: {debout: [1.5, 3, 0], tombe: [0.4, 1.5, -0.2], rot: [0, 0.2, Math.PI / 2]},
	jambes: {debout: [0, 1, 0], tombe: [-2.0, 0.55, 0.3], rot: [0, -0.3, Math.PI / 2]},
};
/** Figurine en sucre de Dorian ou de Romy (copie miniature du personnage en pâte à sucre : costume blanc / robe rose, vrai visage, coupe en
 *  miniature), ~0,7 de haut (`ech` × 5,4) ; origine sous les pieds, face +z. `main` = la main tendue vers l'autre figurine (côté +x pour
 *  Dorian, −x pour Romy). `casse` 0…1 = de debout à tombée par terre en morceaux (tête détachée qui a roulé, bras cassé, corps couché). */
export const FigurineSucre: React.FC<{qui: QuiFig; ech?: number; casse?: number}> = ({qui, ech = 0.13, casse = 0}) => {
	const F = FIG[qui], k = cl(casse), lis = k * k * (3 - 2 * k);
	const mTete = useMemo(() => new THREE.MeshStandardMaterial({map: visage(cleVisage(F.code, F.expr), F.peau), roughness: 0.55, emissive: new THREE.Color("#ffffff"), emissiveMap: visage(cleVisage(F.code, F.expr), F.peau), emissiveIntensity: 0.06}), [qui]);
	const pose = (n: string) => {const p = PIECES[n]; const q: [number, number, number] = [p.debout[0] + (p.tombe[0] - p.debout[0]) * lis, p.debout[1] + (p.tombe[1] - p.debout[1]) * lis, p.debout[2] + (p.tombe[2] - p.debout[2]) * lis]; return {position: q, rotation: [p.rot[0] * lis, p.rot[1] * lis, p.rot[2] * lis] as [number, number, number]};};
	const s = qui === "dorian" ? 1 : -1, tend = 1 - lis;
	return (
		<group scale={ech}>
			<group {...pose("tete")}>
				<mesh geometry={geoTete()} material={mTete} castShadow />
				<CheveuxToro style={F.cheveux.style} c={F.cheveux.c} emissif={F.cheveux.emissif} sheen={0.2} />
			</group>
			<group {...pose("torse")}>
				<mesh material={sucre(F.haut)} castShadow><boxGeometry args={[2, 2, 1]} /></mesh>
				{qui === "dorian" && <>
					<mesh material={sucre("#141418")} position={[0, 0.6, 0.505]}><planeGeometry args={[0.36, 0.8]} /></mesh>
					<mesh material={sucre("#e8b84a")} position={[0, 0.5, 0.51]}><torusGeometry args={[0.32, 0.04, 4, 16, Math.PI]} /></mesh>
					{[-0.3, 0.3].map((x) => <mesh key={x} material={sucre("#d8dbe2")} position={[x, -0.3, 0.51]}><circleGeometry args={[0.08, 10]} /></mesh>)}
				</>}
				{qui === "romy" && <>
					<mesh material={sucre(F.peau)} position={[0, 0.82, 0.505]}><planeGeometry args={[2, 0.36]} /></mesh>
					<mesh material={sucre("#f1dcb0")} position={[0, -0.1, 0.51]}><boxGeometry args={[2.02, 0.2, 0.02]} /></mesh>
					{/* jupe évasée en cône sous le torse */}
					<mesh material={sucre(F.haut)} position={[0, -1.35, 0]} castShadow><cylinderGeometry args={[1.05, 1.5, 0.9, 20]} /></mesh>
				</>}
			</group>
			<group {...pose("brasD")}><group position={[0, 1, 0]} rotation={[s < 0 ? 0.5 * tend : 0, 0, 0]}><mesh material={sucre(F.bras)} position={[0, -1, 0]} castShadow><boxGeometry args={[1, 2, 1]} /></mesh>
				<mesh material={sucre(F.peau)} position={[0, -1.85, 0]}><boxGeometry args={[1.02, 0.3, 1.02]} /></mesh></group></group>
			<group {...pose("brasG")}><group position={[0, 1, 0]} rotation={[s > 0 ? 0.5 * tend : 0, 0, s > 0 ? 0.35 * tend : 0]}><mesh material={sucre(F.bras)} position={[0, -1, 0]} castShadow><boxGeometry args={[1, 2, 1]} /></mesh>
				<mesh material={sucre(F.peau)} position={[0, -1.85, 0]}><boxGeometry args={[1.02, 0.3, 1.02]} /></mesh></group></group>
			<group {...pose("jambes")}>
				{[-0.5, 0.5].map((x) => <group key={x}>
					<mesh material={sucre(F.bas)} position={[x, 0.15, 0]} castShadow><boxGeometry args={[0.98, 1.7, 1]} /></mesh>
					<mesh material={sucre(F.chaussure)} position={[x, -0.82, 0.05]}><boxGeometry args={[1, 0.36, 1.1]} /></mesh>
				</group>)}
			</group>
			{/* miettes de sucre quand elle est cassée */}
			{k > 0.5 && [[0.8, 0.1, 0.9], [-0.6, 0.1, 1.6], [1.6, 0.1, -0.4], [-1.4, 0.1, -0.8], [0.2, 0.1, 2.4]].map((p, i) => <mesh key={i} material={sucre(i % 2 ? F.haut : "#ffffff")} position={p as [number, number, number]} rotation={[i, i * 2, 0]}><boxGeometry args={[0.35, 0.3, 0.3]} /></mesh>)}
		</group>
	);
};
/** Les deux figurines côte à côte, main dans la main, sur le dessus du gâteau (Dorian à gauche de l'image vue de face, Romy à droite). */
export const FigurinesCouple: React.FC<{casse?: number}> = ({casse = 0}) => (<>
	<group position={[-0.19, 0, 0]}><FigurineSucre qui="dorian" casse={casse} /></group>
	<group position={[0.19, 0, 0]}><FigurineSucre qui="romy" casse={casse} /></group>
</>);
/** Gâteau de Romy : `GateauEtages` (blanc, coulures framboise, rosettes) avec les figurines de Dorian et Romy dessus ; `bascule` 0…1 (le
 *  gâteau part vers +z autour du bord de son plateau) ; `figurines` false = dessus vide (elles sont déjà tombées : poser `FigurineSucre casse`). */
export const GateauRomy: React.FC<{bascule?: number; figurines?: boolean}> = ({bascule = 0, figurines = true}) => (
	<GateauEtages bascule={bascule} accent="#e8457a">{figurines ? <FigurinesCouple /> : null}</GateauEtages>
);
/** Gâteau écrasé par terre, figurines cassées juste devant le tas (≈ 3,7 vers +z, hors de la crème : sinon elles disparaissent dessous) ;
 *  origine au sol, s'étale vers +z. */
export const GateauRomyEcrase: React.FC = () => (<group>
	<GateauEcrase accent="#e8457a" />
	<group position={[-0.6, 0, 3.6]} rotation={[0, 0.5, 0]}><FigurineSucre qui="dorian" casse={1} ech={0.16} /></group>
	<group position={[0.6, 0, 3.9]} rotation={[0, -0.8, 0]}><FigurineSucre qui="romy" casse={1} ech={0.16} /></group>
</group>);
