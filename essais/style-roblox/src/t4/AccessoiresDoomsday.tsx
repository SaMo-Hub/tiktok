// Accessoires des personnages de « Doomsday » (a49, Anime Cube, 20/12/2026). Repères (comme AccessoiresCadeauVide) : `extraTete` =
// centre de la tête (visage vers +z, rayon 0,6, yeux vers y +0,17, bouche −0,36, haut du crâne +0,6) ; `extraBuste` = haut des hanches
// (torse de y 0 à 2, devant à z +0,5) ; `extraMainD/G` et `objetD/G` = point de la paume (repère du bras : −y le long des doigts, +z
// devant quand le bras pend) ; `extraPiedD/G` = semelle à y 0, pointe vers +z.
//  - Riku : `Badge` (« VISITEUR ») ; la mère : `Hachimaki` (bandeau d'entraînement) ; le marchand : `Hachimaki` blanc noué.
//  - Thor : `Marteau` (Mjolnir : tête d'acier gravée, manche gainé de cuir, dragonne) ; Hulk : `ChaussureGeante` (baskets géantes).
//  - Fatalis : `MasqueFatalis` (casque-masque d'acier rivé, fentes des yeux à lueur verte, grille de bouche), `CapucheFatalis`.
//  - Le chef : `PlatreBras`, `PlatrePied`, `Echarpe` (bras en écharpe), `Bequille`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import {alea, toile} from "./Tex4";

const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const metal = (c: string, rug = 0.32, met = 0.75) => memoM(`dd-metal-${c}-${rug}-${met}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: met, envMapIntensity: 1}));
const POLICE = '"Outfit", "Arial Black", sans-serif';

// ================================================================ Riku : badge « VISITEUR »
const texBadge = (texte: string) => toile(`dd-badge-${texte}`, 512, 300, (g) => {
	g.fillStyle = "#f8f6f0"; g.beginPath(); g.roundRect(0, 0, 512, 300, 22); g.fill();
	g.fillStyle = "#c81e24"; g.beginPath(); g.roundRect(0, 0, 512, 92, [22, 22, 0, 0]); g.fill();
	g.fillStyle = "#ffffff"; g.font = `900 46px ${POLICE}`; g.textAlign = "center"; g.fillText("AVENGERS", 256, 64);
	g.fillStyle = "#1a1a1a"; g.font = `900 92px ${POLICE}`; g.fillText(texte, 256, 214);
	g.fillStyle = "#9a9a9a"; g.font = `700 26px ${POLICE}`; g.fillText("ACCÈS LIMITÉ", 256, 270);
	g.strokeStyle = "#c8c4bc"; g.lineWidth = 6; g.beginPath(); g.roundRect(3, 3, 506, 294, 20); g.stroke();
});
/** Badge plastifié épinglé à gauche de la poitrine (extraBuste), lisible en gros plan : bandeau rouge « AVENGERS », gros « VISITEUR ».
 *  `s` = échelle (1 = 0,7 × 0,41), `penche` = degrés. */
export const Badge: React.FC<{texte?: string; s?: number; penche?: number; x?: number; y?: number}> = ({texte = "VISITEUR", s = 1, penche = -6, x = -0.48, y = 1.42}) => {
	const m = memoM(`dd-badge-${texte}`, () => new THREE.MeshStandardMaterial({map: texBadge(texte), roughness: 0.25}));
	return (<group position={[x, y, 0.53]} rotation={[0, 0, rad(penche)]} scale={s}>
		<mesh material={m} position={[0, 0, 0.012]}><planeGeometry args={[0.7, 0.41]} /></mesh>
		<mesh material={mat4("#d8d8dc", 0.3, 0.6)} position={[0, 0.2, 0.01]}><boxGeometry args={[0.14, 0.07, 0.03]} /></mesh>
		<mesh material={mat4("#e8e8ec", 0.15)} position={[0, 0, 0.003]}><boxGeometry args={[0.73, 0.44, 0.012]} /></mesh>
	</group>);
};

// ================================================================ bandeau noué (hachimaki)
/** Bandeau noué autour du front (extraTete) : tour de tissu à y `y` (0,36 : au-dessus des sourcils), nœud et deux pans à l'arrière,
 *  `c` couleur, `point` = disque rouge au front (null = sans), `r` = rayon du tour (0,64 sur une tête nue ; 0,7 par-dessus des cheveux). */
export const Hachimaki: React.FC<{c?: string; point?: string | null; y?: number; r?: number; t?: number}> = ({c = "#f4f0e6", point = null, y = 0.36, r = 0.64, t = 0}) => {
	const m = mat4(c, 0.85);
	return (<group position={[0, y, 0]}>
		<mesh castShadow><cylinderGeometry args={[r, r, 0.17, 28, 1, true]} /><meshStandardMaterial color={c} roughness={0.85} side={THREE.DoubleSide} /></mesh>
		{point && <mesh material={mat4(point, 0.6)} position={[0, 0, r + 0.005]}><circleGeometry args={[0.07, 16]} /></mesh>}
		<group position={[0.12, 0, -r]}>
			<mesh material={m} scale={[0.14, 0.12, 0.08]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={m} position={[k * 0.08, -0.2, -0.05]} rotation={[rad(-18 + 4 * Math.sin(t * 3 + k)), 0, k * rad(22)]}><boxGeometry args={[0.1, 0.4, 0.02]} /></mesh>)}
		</group>
	</group>);
};

// ================================================================ Mjolnir
const texGravure = () => toile("dd-mjolnir", 256, 256, (g) => {
	g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 256, 256);
	const r = alea(4); for (let k = 0; k < 600; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.fillRect(r() * 256, r() * 256, 3, 1);} // brossé
	g.strokeStyle = "#5a5e66"; g.lineWidth = 6; g.strokeRect(22, 22, 212, 212);
	g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 5; i++) {const x = 50 + i * 39; g.moveTo(x, 60); g.bezierCurveTo(x + 20, 100, x - 20, 156, x, 196);} g.stroke(); // entrelacs
}, [1, 1]);
/** Mjolnir. `cadre="libre"` : origine au milieu du manche, tête en haut (+y), faces gravées vers ±z. `cadre="main"` (défaut) : tenu par
 *  le manche, `angle` comme `Louche` (−90 = tête en bas, le long du bras qui pend ; 0 = tête devant) ; `lueur` 0…1 = éclairs bleus. */
export const Marteau: React.FC<{cadre?: "main" | "libre"; angle?: number; roule?: number; s?: number; lueur?: number; t?: number}> = ({cadre = "main", angle = -90, roule = 0, s = 1, lueur = 0, t = 0}) => {
	const G = useMemo(() => ({tete: new RoundedBoxGeometry(1.05, 0.62, 0.62, 2, 0.06)}), []);
	const acier = memoM("dd-mjolnir", () => new THREE.MeshStandardMaterial({map: texGravure(), color: "#d8dce2", roughness: 0.4, metalness: 0.45}));
	const cuir = mat4("#5a3a22", 0.85), metalF = metal("#7a7e86");
	const corps = (<group scale={s}>
		<mesh geometry={G.tete} material={acier} position={[0, 0.98, 0]} castShadow />
		{[-1, 1].map((k) => <mesh key={k} material={metalF} position={[k * 0.53, 0.98, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.24, 0.24, 0.04, 16]} /></mesh>)}
		<mesh material={cuir} position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.075, 0.075, 1.3, 8]} /></mesh>
		{Array.from({length: 6}, (_, i) => <mesh key={i} material={mat4("#3a2414", 0.85)} position={[0, -0.45 + i * 0.2, 0]} rotation={[rad(14), 0, 0]}><torusGeometry args={[0.08, 0.012, 4, 10]} /></mesh>)}
		<mesh material={metalF} position={[0, -0.66, 0]}><cylinderGeometry args={[0.1, 0.08, 0.14, 8]} /></mesh>
		<mesh material={cuir} position={[0, -0.86, 0.06]} rotation={[rad(70), 0, 0]}><torusGeometry args={[0.16, 0.025, 4, 14]} /></mesh>
		{lueur > 0.02 && Array.from({length: 4}, (_, i) => {const a = t * 9 + i * 1.6; return <mesh key={"e" + i} position={[Math.cos(a) * 0.4, 0.98 + Math.sin(a * 1.3) * 0.25, Math.sin(a) * 0.4]} rotation={[a, a * 0.7, 0]}>
			<boxGeometry args={[0.5, 0.025, 0.025]} /><meshBasicMaterial color={new THREE.Color("#a8d8ff").multiplyScalar(2.5 * lueur)} toneMapped={false} /></mesh>;})}
	</group>);
	if (cadre === "libre") return corps;
	// la main serre le manche à 0,35 sous son milieu ; le manche part dans l'axe donné par `angle` autour de x
	return <group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.35 * s, 0]}>{corps}</group></group></group>;
};

// ================================================================ Hulk : baskets géantes
/** Basket géante (extraPiedD/G, ou posée au sol : semelle à y 0, pointe +z, ~1,25 × 0,7 × 1,5 avant l'échelle du personnage). */
export const ChaussureGeante: React.FC<{c?: string; c2?: string; cote?: 1 | -1}> = ({c = "#f2f0ea", c2 = "#5a3478", cote = 1}) => {
	const G = useMemo(() => ({tige: new RoundedBoxGeometry(1.12, 0.62, 1.42, 3, 0.2), semelle: new RoundedBoxGeometry(1.2, 0.2, 1.55, 2, 0.08)}), []);
	return (<group position={[0, 0, 0.18]}>
		<mesh geometry={G.semelle} material={mat4("#e0dcd2", 0.7)} position={[0, 0.1, 0]} castShadow receiveShadow />
		<mesh geometry={G.tige} material={mat4(c, 0.65)} position={[0, 0.48, -0.02]} castShadow receiveShadow />
		<mesh material={mat4(c2, 0.6)} position={[cote * 0.57, 0.46, -0.1]} rotation={[0, Math.PI / 2 * cote, rad(-12)]}><planeGeometry args={[1.0, 0.18]} /></mesh>
		{[0, 1, 2].map((i) => <mesh key={i} material={mat4("#f8f8f4", 0.6)} position={[0, 0.8, 0.28 - i * 0.18]} rotation={[0, 0, 0]}><boxGeometry args={[0.6, 0.04, 0.05]} /></mesh>)}
		<mesh material={mat4(c2, 0.6)} position={[0, 0.66, -0.73]}><boxGeometry args={[0.6, 0.3, 0.04]} /></mesh>
	</group>);
};

// ================================================================ Fatalis
const texMasque = () => toile("dd-masque", 512, 256, (g) => {
	g.fillStyle = "#9aa1aa"; g.fillRect(0, 0, 512, 256);
	const r = alea(12); for (let k = 0; k < 900; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.fillRect(r() * 512, r() * 256, 4, 1);}
	g.fillStyle = "rgba(0,0,0,0.12)"; for (let k = 0; k < 7; k++) g.fillRect(r() * 512, r() * 256, 30 + r() * 60, 8); // éraflures
}, [1, 1]);
/** Masque et casque de Fatalis (extraTete) : coque d'acier qui enveloppe toute la tête (lisible de dos), plaque du visage rivée, arête du
 *  nez, deux fentes horizontales sombres à lueur verte (`yeux` 0…1), grille de bouche à cinq fentes, joues en plaques. */
export const MasqueFatalis: React.FC<{yeux?: number; t?: number}> = ({yeux = 0.7, t = 0}) => {
	const acier = memoM("dd-masque", () => new THREE.MeshStandardMaterial({map: texMasque(), color: "#c4cad2", roughness: 0.45, metalness: 0.4}));
	const sombre = metal("#3a3e46", 0.5, 0.6), noir = mat4("#0a0c0e", 0.6);
	const vert = new THREE.Color("#7aff8a").multiplyScalar(0.4 + 1.6 * yeux * (0.92 + 0.08 * Math.sin(t * 5)));
	const G = useMemo(() => ({coque: new RoundedBoxGeometry(1.3, 1.32, 1.3, 4, 0.34), plaque: new RoundedBoxGeometry(1.0, 1.0, 0.12, 2, 0.05)}), []);
	return (<group>
		<mesh geometry={G.coque} material={acier} position={[0, 0.03, -0.01]} castShadow receiveShadow />
		{/* plaque du visage (devant la coque), sourcils en V, arête du nez */}
		<mesh geometry={G.plaque} material={acier} position={[0, -0.04, 0.64]} />
		<mesh material={sombre} position={[0, 0.3, 0.72]} rotation={[0, 0, 0]} scale={[0.92, 0.06, 0.05]}><boxGeometry /></mesh>
		<mesh material={acier} position={[0, -0.04, 0.72]} scale={[0.07, 0.42, 0.06]}><boxGeometry /></mesh>
		{[-1, 1].map((k) => <group key={k} position={[k * 0.22, 0.14, 0.71]} rotation={[0, 0, k * rad(-6)]}>
			<mesh material={noir} scale={[0.27, 0.075, 0.03]}><boxGeometry /></mesh>
			<mesh position={[0, 0, 0.018]} scale={[0.2, 0.035, 0.01]}><boxGeometry /><meshBasicMaterial color={vert} toneMapped={false} /></mesh>
		</group>)}
		{/* grille de bouche */}
		{[-2, -1, 0, 1, 2].map((i) => <mesh key={i} material={noir} position={[i * 0.085, -0.33, 0.715]} scale={[0.035, 0.2, 0.02]}><boxGeometry /></mesh>)}
		{/* rivets et bord de la plaque */}
		{[[-0.42, 0.36], [0.42, 0.36], [-0.42, -0.46], [0.42, -0.46], [-0.44, -0.05], [0.44, -0.05]].map(([x, y], i) => <mesh key={i} material={sombre} position={[x, y, 0.71]}><sphereGeometry args={[0.035, 6, 5]} /></mesh>)}
		{/* rabat de nuque et bande du sommet (le casque se lit de dos) */}
		<mesh material={sombre} position={[0, 0.66, 0]} scale={[0.14, 0.05, 1.2]}><boxGeometry /></mesh>
		<mesh material={acier} position={[0, -0.6, -0.5]} rotation={[rad(-12), 0, 0]} scale={[1.2, 0.22, 0.3]}><boxGeometry /></mesh>
	</group>);
};
/** Capuche relevée de Fatalis (extraTete, par-dessus le casque) : coque de tissu vert qui couvre le dessus, les côtés et l'arrière,
 *  ouverte devant (le masque reste entier), bord épais, pan qui tombe sur la nuque. */
export const CapucheFatalisA49: React.FC<{c?: string}> = ({c = "#2a5a32"}) => {
	const geo = useMemo(() => {
		// sphère ouverte devant : azimut de 60° à 300° (devant = 0) ; écrasée pour coiffer la tête carrée
		const g = new THREE.SphereGeometry(1, 36, 18, rad(90 + 52), rad(360 - 104), 0, rad(118));
		g.scale(0.86, 0.95, 0.86); g.translate(0, 0.08, -0.03); return g;
	}, []);
	const m = memoM(`dd-capuche-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, side: THREE.DoubleSide}));
	const bord = memoM(`dd-capuche-b-${c}`, () => new THREE.MeshStandardMaterial({color: new THREE.Color(c).multiplyScalar(0.7), roughness: 0.9}));
	return (<group>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		{/* bord de la capuche autour de l'ouverture du visage */}
		<mesh material={bord} position={[0, 0.08, 0.2]} rotation={[0, 0, 0]} scale={[0.86, 0.95, 1]}><torusGeometry args={[0.8, 0.07, 6, 24, Math.PI * 1.12]} /></mesh>
		<mesh material={m} position={[0, -0.75, -0.62]} rotation={[rad(14), 0, 0]} scale={[1.5, 0.7, 0.12]}><boxGeometry /></mesh>
	</group>);
};

/** Capuche relevée de Fatalis, v2 (20/12/2026, a50, retour de Sacha : « double capuche », « elle s'arrête juste au-dessus de la tête ») :
 *  UNE coque d'étoffe continue (sphère de rayon 1 centrée au-dessus et en arrière de la tête, assez grande pour envelopper le casque) qui
 *  couvre le dessus, les côtés et l'arrière jusqu'aux épaules, ouverte devant en ogive (±44°) : elle encadre le masque, sans bourrelet
 *  ni second bord ; doublure plus sombre (face intérieure), ourlet peint au bord de l'ouverture, plis. L'ancienne est `CapucheFatalisA49`. */
const OUV_HAUT = 46, OUV_LARG = 44, THETA_MAX = 128;
const ouvLarg = (th: number) => th < OUV_HAUT ? -1 : th < OUV_HAUT + 30 ? OUV_LARG * Math.sqrt((th - OUV_HAUT) / 30) : OUV_LARG;
const texCapuche = (c: string, doublure: boolean) => toile(`dd-capuche2-${c}-${doublure}`, 1024, 512, (g) => {
	const W = 1024, H = 512, X = (lon: number) => W / 2 + (lon / 360) * W, Yc = (th: number) => (th / THETA_MAX) * H;
	g.fillStyle = doublure ? new THREE.Color(c).multiplyScalar(0.45).getStyle() : c; g.fillRect(0, 0, W, H);
	const r = alea(23); for (let k = 0; k < 2500; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},0.05)`; g.fillRect(r() * W, r() * H, 3, 2);}
	if (!doublure) for (let k = 0; k < 9; k++) {const x = r() * W; g.strokeStyle = "rgba(0,0,0,0.16)"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, H * 0.25); g.quadraticCurveTo(x + 20, H * 0.6, x - 10, H); g.stroke();} // plis
	// ourlet le long de l'ouverture (bande plus sombre), puis l'ouverture elle-même (transparente)
	const bord = (marge: number) => {g.beginPath(); g.moveTo(X(0), Yc(OUV_HAUT - marge)); for (let th = OUV_HAUT; th <= THETA_MAX + 2; th += 1) g.lineTo(X(ouvLarg(th) + marge), Yc(th)); g.lineTo(X(-OUV_LARG - marge), Yc(THETA_MAX + 2)); for (let th = THETA_MAX + 2; th >= OUV_HAUT; th -= 1) g.lineTo(X(-ouvLarg(th) - marge), Yc(th)); g.closePath();};
	g.fillStyle = new THREE.Color(c).multiplyScalar(doublure ? 0.35 : 0.68).getStyle(); bord(5); g.fill();
	g.globalCompositeOperation = "destination-out"; bord(0); g.fill(); g.globalCompositeOperation = "source-over";
});
export const CapucheFatalis: React.FC<{c?: string}> = ({c = "#2a5a32"}) => {
	const geo = useMemo(() => new THREE.SphereGeometry(1, 72, 40, -Math.PI / 2, Math.PI * 2, 0, rad(THETA_MAX)), []);
	const ext = memoM(`dd-capuche2-${c}`, () => new THREE.MeshStandardMaterial({map: texCapuche(c, false), alphaTest: 0.5, roughness: 0.9, side: THREE.FrontSide}));
	const int = memoM(`dd-capuche2-int-${c}`, () => new THREE.MeshStandardMaterial({map: texCapuche(c, true), alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide}));
	return (<group position={[0, 0.06, -0.06]} scale={[1, 1.04, 1]}>
		<mesh geometry={geo} material={ext} castShadow receiveShadow />
		<mesh geometry={geo} material={int} receiveShadow />
		<mesh material={mat4(c, 0.9)} position={[0, -0.78, -0.6]} rotation={[rad(14), 0, 0]} scale={[1.4, 0.6, 0.12]} castShadow><boxGeometry /></mesh>
	</group>);
};

// ================================================================ le chef : plâtre, écharpe, béquille
const platre = () => memoM("dd-platre", () => new THREE.MeshStandardMaterial({color: "#f4f2ec", roughness: 0.95}));
const texSignatures = () => toile("dd-signatures", 256, 256, (g) => {
	g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "#2a5ac8"; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 80); g.bezierCurveTo(60, 50, 90, 110, 130, 70); g.stroke();
	g.strokeStyle = "#c81e24"; g.beginPath(); g.moveTo(120, 170); g.bezierCurveTo(150, 140, 180, 200, 220, 160); g.stroke();
	g.fillStyle = "#2a2a2a"; g.font = `700 30px ${POLICE}`; g.fillText("Courage !", 40, 230);
}, [1, 1]);
/** Plâtre de l'avant-bras (extraMainD/G) : manchon blanc du poignet au coude, signatures au feutre. */
export const PlatreBras: React.FC = () => {
	const m = memoM("dd-platre-sig", () => new THREE.MeshStandardMaterial({map: texSignatures(), roughness: 0.95}));
	const G = useMemo(() => new RoundedBoxGeometry(1.14, 1.15, 1.14, 2, 0.12), []);
	return <mesh geometry={G} material={m} position={[0, 0.5, 0]} castShadow receiveShadow />;
};
/** Plâtre de la jambe (extraPiedD/G) : botte de plâtre jusqu'au genou, orteils qui dépassent. */
export const PlatrePied: React.FC = () => {
	const G = useMemo(() => new RoundedBoxGeometry(1.16, 1.35, 1.2, 2, 0.14), []);
	return (<group>
		<mesh geometry={G} material={platre()} position={[0, 0.66, 0.05]} castShadow receiveShadow />
		{[-0.3, -0.1, 0.1, 0.3].map((x) => <mesh key={x} material={mat4("#f0c8b0", 0.7)} position={[x, 0.12, 0.66]}><sphereGeometry args={[0.09, 8, 6]} /></mesh>)}
	</group>);
};
/** Écharpe de bras (extraBuste) : triangle de tissu bleu ciel en bandoulière qui porte l'avant-bras droit plié devant la poitrine. */
export const EcharpeBras: React.FC = () => (<group>
	<mesh material={mat4("#8ab8e0", 0.9)} position={[0.22, 1.15, 0.56]} rotation={[0, 0, rad(-8)]} scale={[1.3, 0.62, 0.05]}><boxGeometry /></mesh>
	<mesh material={mat4("#8ab8e0", 0.9)} position={[0.05, 1.5, 0.53]} rotation={[0, 0, rad(38)]} scale={[0.14, 0.95, 0.04]}><boxGeometry /></mesh>
</group>);
/** Béquille tenue sous le bras (objetD/G) : fût d'alu, poignée à hauteur de la main, appui sous l'aisselle, embout au sol (`long` = de la
 *  main au sol, 2,1 pour un adulte de taille 1). */
export const Bequille: React.FC<{long?: number}> = ({long = 2.1}) => {
	const alu = metal("#c8ccd2", 0.3, 0.7), noir = mat4("#1e1e22", 0.7);
	return (<group position={[0, 0, 0.05]}>
		<mesh material={alu} position={[0, (1.55 - long) / 2, -0.32]}><cylinderGeometry args={[0.05, 0.05, 1.55 + long, 6]} /></mesh>
		<mesh material={noir} position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.5, 6]} /></mesh>
		<mesh material={noir} position={[0, 1.6, -0.32]}><boxGeometry args={[0.2, 0.12, 0.55]} /></mesh>
		<mesh material={noir} position={[0, -long + 0.06, -0.32]}><cylinderGeometry args={[0.08, 0.09, 0.14, 8]} /></mesh>
	</group>);
};

// ================================================================ le grand-père : tempes blanches
/** Cheveux blancs du grand-père (extraTete, tête chauve) : deux mèches fines et plates au-dessus des oreilles et un fin liseré sur la
 *  nuque, collés à la surface de la tête (rayon 0,6), sans boules : rubans effilés à section aplatie, de y −0,12 à +0,18. */
export const TempesBlanches: React.FC<{c?: string}> = ({c = "#eeece8"}) => {
	const geo = useMemo(() => {
		const pos: number[] = [], idx: number[] = [];
		let base = 0;
		const ruban = (az0: number, az1: number, y0: number, y1: number, larg: number) => {
			const S = 14, N = 6;
			for (let j = 0; j <= S; j++) {
				const u = j / S, az = az0 + (az1 - az0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 0.03;
				const w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.95)), 0.7), ep = 0.022;
				const n = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
				for (let k = 0; k < N; k++) {const th = (k / N) * Math.PI * 2, r = 0.605 + ep + Math.sin(th) * ep; pos.push(Math.sin(az) * r, y + Math.cos(th) * w, Math.cos(az) * r);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = base + j * N + k, a1 = base + j * N + ((k + 1) % N); idx.push(a0, a0 + N, a1, a1, a0 + N, a1 + N);}
				void n;
			}
			base += (S + 1) * N;
		};
		for (const s of [-1, 1]) for (let m = 0; m < 4; m++) {
			const a0 = s * rad(78 + m * 9), a1 = s * rad(118 + m * 12);
			ruban(a0, a1, 0.12 - m * 0.06, 0.06 - m * 0.05, 0.05);
		}
		ruban(rad(130), rad(230), -0.08, -0.06, 0.045); // liseré de nuque
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, []);
	return <mesh geometry={geo} material={mat4(c, 0.9)} castShadow />;
};
