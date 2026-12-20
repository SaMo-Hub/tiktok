// Intérieurs et accessoires du style Three.js (23/11/2026) : chambre (matin / nuit), salle de classe, cantine,
// cabinet du docteur, et les objets qui portent l'écrit dans le décor (calendrier, réveil, billet, nuancier…).
// Chaque intérieur est une pièce sans plafond posée loin de la place (x = 300, 400…), éclairée par le soleil.
import React from "react";
import * as THREE from "three";
import {mat} from "./Perso";
import {rbox} from "./Ville";
import {plusFonce, rnd, toile} from "./Textures";

const rad = THREE.MathUtils.degToRad;
const mats = new Map<string, THREE.Material>();
export const matT = (cle: string, map: THREE.Texture, rug = 0.85, emis = 0) => {
	let m = mats.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({map, roughness: rug, emissive: emis ? "#ffffff" : "#000000", emissiveMap: emis ? map : null, emissiveIntensity: emis}); mats.set(cle, m);}
	return m;
};
const ECRIT = "Outfit, Arial Black, sans-serif";

// ---------------------------------------------------------------- textures d'objets
export const parquet = () => toile("parquet", 512, 512, (g) => {
	for (let i = 0; i < 16; i++) {
		g.fillStyle = ["#c8935c", "#bd8752", "#d29d66", "#c48e57"][i % 4]; g.fillRect(0, i * 32, 512, 32);
		g.fillStyle = "rgba(90,50,20,0.25)"; g.fillRect(0, i * 32 + 30, 512, 2);
		g.fillRect((rnd(i, 3) * 512) | 0, i * 32, 2, 32);
	}
}, [4, 4]);
export const carrelage = (a = "#f2f2ee", b = "#dfe6ea") => toile(`carrelage-${a}-${b}`, 256, 256, (g) => {
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64);}
	g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) {g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();}
}, [6, 6]);
export const papierPeint = (c: string, motif: string) => toile(`pp-${c}-${motif}`, 256, 256, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 256);
	g.fillStyle = motif;
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.beginPath(); g.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 6, 0, 7); g.fill();}
}, [5, 3]);

/** Pancarte, affiche ou étiquette : lignes de texte (la 1re plus grosse). */
export const affiche = (lignes: string[], fond: string, encre: string, l = 512, h = 512, cadre = true) => toile(`aff-${lignes.join("|")}-${fond}-${encre}-${l}x${h}-${cadre}`, l, h, (g) => {
	g.fillStyle = fond; g.beginPath(); g.roundRect(0, 0, l, h, Math.min(l, h) * 0.06); g.fill();
	if (cadre) {g.lineWidth = Math.min(l, h) * 0.035; g.strokeStyle = plusFonce(fond, 0.6); g.stroke();}
	g.fillStyle = encre; g.textAlign = "center"; g.textBaseline = "middle";
	const n = lignes.length, pas = h / (n + 0.8);
	lignes.forEach((ln, i) => {
		const taille = Math.min(pas * (i === 0 ? 0.95 : 0.72), l * 1.6 / Math.max(4, ln.length));
		g.font = `900 ${taille}px ${ECRIT}`;
		g.fillText(ln, l / 2, pas * (i + 0.9), l * 0.92);
	});
});
/** Dessin d'enfant : un garçon qui parle avec des nuages violets. `moitie` : la feuille déchirée en deux. */
export const dessin = (moitie: "tout" | "g" | "d" = "tout") => toile(`dessin-${moitie}`, 512, 640, (g) => {
	g.save();
	if (moitie !== "tout") {
		g.beginPath();
		const pts = Array.from({length: 17}, (_, i) => [256 + (rnd(i, 7) - 0.5) * 46, i * 40]);
		if (moitie === "g") {g.moveTo(0, 0); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(0, 640);}
		else {g.moveTo(512, 0); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(512, 640);}
		g.closePath(); g.clip();
	}
	g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 512, 640);
	g.lineCap = g.lineJoin = "round";
	// soleil
	g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(440, 70, 40, 0, 7); g.fill();
	g.strokeStyle = "#ffb000"; g.lineWidth = 8; for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4; g.beginPath(); g.moveTo(440 + Math.cos(a) * 52, 70 + Math.sin(a) * 52); g.lineTo(440 + Math.cos(a) * 72, 70 + Math.sin(a) * 72); g.stroke();}
	// herbe
	g.strokeStyle = "#3fae3f"; g.lineWidth = 10; g.beginPath(); for (let x = 0; x <= 512; x += 24) g.lineTo(x, 590 + (x % 48 ? -14 : 0)); g.stroke();
	// le garçon (cheveux bruns, sweat violet)
	g.fillStyle = "#7b61e8"; g.fillRect(120, 330, 110, 140);
	g.fillStyle = "#3d5f9f"; g.fillRect(128, 470, 40, 100); g.fillRect(182, 470, 40, 100);
	g.fillStyle = "#f2cdac"; g.fillRect(132, 220, 86, 96);
	g.fillStyle = "#3a2418"; g.fillRect(126, 206, 98, 30);
	g.fillStyle = "#1c1b22"; g.beginPath(); g.arc(158, 260, 7, 0, 7); g.arc(194, 260, 7, 0, 7); g.fill();
	g.strokeStyle = "#1c1b22"; g.lineWidth = 6; g.beginPath(); g.arc(176, 284, 14, 0.2, Math.PI - 0.2); g.stroke();
	// nuages violets qui sortent de la bouche
	g.fillStyle = "#a77bff";
	[[270, 270, 34], [318, 240, 42], [372, 222, 48], [420, 250, 36], [340, 290, 34]].forEach(([x, y, r]) => {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();});
	g.strokeStyle = "#7b4fe0"; g.lineWidth = 5; [[318, 240, 42], [372, 222, 48]].forEach(([x, y, r]) => {g.beginPath(); g.arc(x, y, r, 3.6, 5.2); g.stroke();});
	// Clémence à côté, plus petite, qui lui tient la manche
	g.fillStyle = "#ff8fb1"; g.fillRect(40, 420, 66, 80);
	g.fillStyle = "#f2cdac"; g.fillRect(46, 352, 56, 60); g.fillStyle = "#3a2418"; g.fillRect(40, 342, 68, 20);
	g.strokeStyle = "#f2cdac"; g.lineWidth = 12; g.beginPath(); g.moveTo(104, 440); g.lineTo(126, 420); g.stroke();
	// coeur et signature
	g.fillStyle = "#ff3d63"; g.beginPath(); g.moveTo(70, 140); g.bezierCurveTo(10, 100, 40, 50, 70, 84); g.bezierCurveTo(100, 50, 130, 100, 70, 140); g.fill();
	g.fillStyle = "#3a6fd8"; g.font = `900 46px ${ECRIT}`; g.fillText("LUCAS", 300, 420); g.fillStyle = "#e6457b"; g.fillText("+ MOI", 316, 470);
	g.restore();
});
export const billet = () => toile("billet20", 512, 256, (g) => {
	g.fillStyle = "#7cc28a"; g.fillRect(0, 0, 512, 256);
	g.strokeStyle = "#3f8f52"; g.lineWidth = 12; g.strokeRect(14, 14, 484, 228);
	g.fillStyle = "#2f6f3f"; g.font = `900 140px ${ECRIT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("20 €", 256, 132);
});
export const feutres = () => toile("feutres", 512, 256, (g) => {
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256);
	const c = ["#ff3b3b", "#ff9a3c", "#ffd23a", "#4cc36a", "#4fb3ff", "#3a5fe0", "#a77bff", null, "#5a3a22", "#1c1b22"];
	c.forEach((col, i) => {
		const x = 20 + i * 48;
		if (!col) {g.fillStyle = "#e9e5dc"; g.fillRect(x, 30, 38, 200); g.fillStyle = "#8b8b8b"; g.font = `900 22px ${ECRIT}`; g.textAlign = "center"; g.fillText("GRIS ?", x + 19, 130); return;}
		g.fillStyle = col; g.fillRect(x, 30, 38, 200); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 6, 40, 8, 180);
	});
});

// ---------------------------------------------------------------- objets
export const Plaque: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; l: number; h: number; tex: THREE.Texture; cle: string; ep?: number; emis?: number}> =
	({pos, rot = [0, 0, 0], l, h, tex, cle, ep = 0.06, emis = 0}) => (
	<group position={pos} rotation={rot.map(rad) as [number, number, number]}>
		<mesh geometry={rbox(l, h, ep, Math.min(0.03, ep / 2.2))} material={mat("#f1ede4", 0.8)} castShadow receiveShadow />
		<mesh position={[0, 0, ep / 2 + 0.003]}><planeGeometry args={[l * 0.98, h * 0.98]} /><meshStandardMaterial map={tex} roughness={0.8} emissive={emis ? "#ffffff" : "#000000"} emissiveMap={emis ? tex : null} emissiveIntensity={emis} /></mesh>
		{cle ? null : null}
	</group>
);
export const Lit: React.FC<{pos: [number, number, number]; rot?: number; couleur: string}> = ({pos, rot = 0, couleur}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(4.6, 1.2, 8.4, 0.1)} material={mat("#b07a4c", 0.7)} position={[0, 0.6, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(4.3, 0.6, 8.0, 0.2)} material={mat("#ffffff", 0.9)} position={[0, 1.45, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(4.4, 0.4, 5.6, 0.18)} material={mat(couleur, 0.95)} position={[0, 1.85, 1.2]} castShadow receiveShadow />
		<mesh geometry={rbox(3.0, 0.6, 1.4, 0.25)} material={mat("#fdfbf4", 0.95)} position={[0, 2.0, -3.1]} castShadow receiveShadow />
		<mesh geometry={rbox(4.6, 3.2, 0.4, 0.12)} material={mat("#b07a4c", 0.7)} position={[0, 1.6, -4.2]} castShadow receiveShadow />
	</group>
);
export const Table: React.FC<{pos: [number, number, number]; l?: number; p?: number; h?: number; couleur?: string}> = ({pos, l = 4, p = 2.6, h = 2.6, couleur = "#c99b68"}) => (
	<group position={pos}>
		<mesh geometry={rbox(l, 0.25, p, 0.06)} material={mat(couleur, 0.7)} position={[0, h, 0]} castShadow receiveShadow />
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={rbox(0.25, h, 0.25, 0.05)} material={mat(plusFonce(couleur, 0.8), 0.7)} position={[a * (l / 2 - 0.25), h / 2, b * (p / 2 - 0.25)]} castShadow />)}
	</group>
);
export const Chaise: React.FC<{pos: [number, number, number]; rot?: number; couleur?: string}> = ({pos, rot = 0, couleur = "#4fb3ff"}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(1.9, 0.2, 1.9, 0.05)} material={mat(couleur, 0.6)} position={[0, 1.6, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(1.9, 1.8, 0.2, 0.05)} material={mat(couleur, 0.6)} position={[0, 2.5, -0.9]} castShadow />
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={rbox(0.16, 1.6, 0.16, 0.04)} material={mat("#555c66", 0.4)} position={[a * 0.8, 0.8, b * 0.8]} />)}
	</group>
);
export const Lampe: React.FC<{pos: [number, number, number]; allumee?: boolean}> = ({pos, allumee}) => (
	<group position={pos}>
		<mesh material={mat("#f0c75a", 0.5)} position={[0, 0.15, 0]}><cylinderGeometry args={[0.4, 0.45, 0.3, 16]} /></mesh>
		<mesh material={mat("#5a5a62", 0.4)} position={[0, 0.9, 0]}><cylinderGeometry args={[0.06, 0.06, 1.4, 8]} /></mesh>
		<mesh material={mat("#fff2c8", 0.6, allumee ? 1.4 : 0)} position={[0, 1.75, 0]}><cylinderGeometry args={[0.35, 0.65, 0.7, 18, 1, true]} /></mesh>
		{allumee && <pointLight color="#ffc77a" intensity={60} distance={22} decay={1.6} position={[0, 1.6, 0.3]} castShadow={false} />}
	</group>
);

// ---------------------------------------------------------------- pièces
type PieceProps = {origine: [number, number, number]; l: number; p: number; h?: number; mur: THREE.Texture; murCle: string; sol: THREE.Texture; solCle: string; fenetre?: "jour" | "nuit"; children?: React.ReactNode};
/** Pièce sans plafond : sol, mur du fond (z = -p/2), murs gauche et droit, plinthes, fenêtre sur le mur gauche. */
export const Piece: React.FC<PieceProps> = ({origine, l, p, h = 11, mur, murCle, sol, solCle, fenetre, children}) => (
	<group position={origine}>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={matT(solCle, sol, 0.8)}><planeGeometry args={[l, p]} /></mesh>
		<mesh position={[0, h / 2, -p / 2]} receiveShadow material={matT(murCle, mur, 0.95)}><planeGeometry args={[l, h]} /></mesh>
		<mesh position={[-l / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={matT(murCle, mur, 0.95)}><planeGeometry args={[p, h]} /></mesh>
		<mesh position={[l / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow material={matT(murCle, mur, 0.95)}><planeGeometry args={[p, h]} /></mesh>
		<mesh geometry={rbox(l, 0.5, 0.2, 0.04)} material={mat("#ffffff", 0.6)} position={[0, 0.25, -p / 2 + 0.1]} />
		{fenetre && (<group position={[-l / 2 + 0.12, 5.6, -p / 6]} rotation={[0, Math.PI / 2, 0]}>
			<mesh geometry={rbox(4.4, 4.0, 0.3, 0.1)} material={mat("#ffffff", 0.6)} />
			<mesh position={[0, 0, 0.17]}><planeGeometry args={[3.8, 3.4]} /><meshStandardMaterial color={fenetre === "jour" ? "#9fd8ff" : "#1d2a5c"} emissive={fenetre === "jour" ? "#bfe6ff" : "#1d2a5c"} emissiveIntensity={fenetre === "jour" ? 0.8 : 0.5} /></mesh>
			{fenetre === "nuit" && <mesh position={[1.0, 0.8, 0.2]}><circleGeometry args={[0.45, 24]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>}
			<mesh geometry={rbox(0.14, 3.4, 0.1, 0.04)} material={mat("#ffffff", 0.6)} position={[0, 0, 0.2]} />
		</group>)}
		{children}
	</group>
);

export const CHAMBRE: [number, number, number] = [300, 0, 0];
export const CLASSE: [number, number, number] = [400, 0, 0];
export const CANTINE: [number, number, number] = [500, 0, 0];
export const CABINET: [number, number, number] = [600, 0, 0];

/** Chambre de Lucas et Clémence : deux lits, bureau à feutres, calendrier, réveil, lampe. */
export const Chambre: React.FC<{nuit?: boolean}> = ({nuit}) => (
	<Piece origine={CHAMBRE} l={22} p={18} mur={papierPeint("#bfe3f5", "#d9f0fb")} murCle="pp-chambre" sol={parquet()} solCle="parquet" fenetre={nuit ? "nuit" : "jour"}>
		<Lit pos={[-5.5, 0, -2]} couleur="#7b61e8" />
		<Lit pos={[5.5, 0, -2]} couleur="#ff8fb1" />
		<Table pos={[0, 0, -7.4]} l={4.4} p={2.4} h={2.6} couleur="#e0b27c" />
		<Lampe pos={[1.4, 2.75, -7.6]} allumee={nuit} />
		<Plaque pos={[-1, 2.86, -7.1]} rot={[-90, 0, 0]} l={1.6} h={0.8} tex={feutres()} cle="feutres" ep={0.04} />
		<Plaque pos={[-3.2, 6.6, -8.9]} l={2.6} h={3.0} tex={affiche(["MARDI", "13", "13 ANS !"], "#ffffff", "#d8344a", 512, 600)} cle="calendrier" />
		<Plaque pos={[9.5, 6.2, -8.9]} l={3.4} h={2.4} tex={affiche(["★", "LUCAS"], "#ffd23a", "#3a2a8a", 600, 420)} cle="poster" />
		<group position={[-9.2, 2.2, -5.5]}>
			<mesh geometry={rbox(1.6, 2.2, 1.6, 0.08)} material={mat("#e0b27c", 0.7)} position={[0, -1.1, 0]} castShadow />
			<Plaque pos={[0, 0.55, 0.2]} rot={[-15, 0, 0]} l={1.3} h={0.8} tex={affiche(["6:00"], "#1c1b22", "#ff4a4a", 400, 240, false)} cle="reveil" emis={0.6} />
		</group>
	</Piece>
);
/** Salle de classe : tableau, bureau du prof, trois rangées de tables. */
export const Classe: React.FC<{tableau?: string[]}> = ({tableau = ["COULEURS", "BLEU = 18/20   ROUGE = 4/20   GRIS = ?"]}) => (
	<Piece origine={CLASSE} l={26} p={22} mur={papierPeint("#f4e2b8", "#efd9a6")} murCle="pp-classe" sol={carrelage("#e8e2d6", "#d6dde2")} solCle="sol-classe" fenetre="jour">
		<Plaque pos={[0, 6.2, -10.85]} l={11} h={4.2} tex={affiche(tableau, "#2f5d46", "#f4f4ea", 1100, 420, false)} cle={`tableau-${tableau.join("|")}`} ep={0.2} />
		<Table pos={[5.5, 0, -7]} l={5} p={2.6} h={2.7} couleur="#9b6a3e" />
		{[-6, 0, 6].map((x) => [-1, 4].map((z) => (<group key={`${x}${z}`}><Table pos={[x, 0, z]} l={4.2} p={2.2} h={2.3} couleur="#d9b07a" /><Chaise pos={[x, 0, z + 2.1]} rot={180} couleur={x === 0 ? "#ff9a3c" : "#4fb3ff"} /></group>)))}
		<Plaque pos={[-12.85, 6, 4]} rot={[0, 90, 0]} l={3} h={2.2} tex={affiche(["SILENCE", "MERCI"], "#ffffff", "#2f5aa8", 512, 380)} cle="silence" />
	</Piece>
);
/** Cantine : comptoir de service, plateaux, longues tables. */
export const Cantine: React.FC = () => (
	<Piece origine={CANTINE} l={30} p={22} mur={papierPeint("#cdeccf", "#bfe3c1")} murCle="pp-cantine" sol={carrelage("#f2f2ee", "#cfe4f0")} solCle="sol-cantine" fenetre="jour">
		<mesh geometry={rbox(16, 2.8, 2.4, 0.1)} material={mat("#c7cfd8", 0.3)} position={[-3, 1.4, -6.5]} castShadow receiveShadow />
		<mesh geometry={rbox(16, 0.2, 2.6, 0.06)} material={mat("#e6ecf2", 0.2)} position={[-3, 2.9, -6.5]} castShadow />
		{[-9, -6, -3, 0, 3].map((x, i) => <mesh key={i} geometry={rbox(2.0, 0.5, 1.4, 0.1)} material={mat(["#ffcf6a", "#ff9a6a", "#9ad76a", "#ffdf9a", "#c0905a"][i], 0.7)} position={[x, 3.2, -6.6]} castShadow />)}
		<Plaque pos={[-3, 7.5, -10.85]} l={8} h={2} tex={affiche(["MENU : FRITES"], "#ffffff", "#d8344a", 900, 220)} cle="menu" />
		<Table pos={[-3, 0, 3]} l={14} p={3} h={2.4} couleur="#f0c75a" />
		<Table pos={[9, 0, 3]} l={6} p={3} h={2.4} couleur="#9fb4c7" />
	</Piece>
);
/** Cabinet du docteur : bureau, nuancier des voix au mur. */
export const Cabinet: React.FC = () => (
	<Piece origine={CABINET} l={20} p={16} mur={papierPeint("#f6f8fb", "#e7eef6")} murCle="pp-cabinet" sol={carrelage("#ffffff", "#e3edf5")} solCle="sol-cabinet" fenetre="jour">
		<Table pos={[2.5, 0, -3]} l={6} p={3} h={2.7} couleur="#ffffff" />
		<Plaque pos={[-3.2, 6.3, -7.85]} l={5.6} h={6.4} tex={nuancier()} cle="nuancier" ep={0.1} />
		<Plaque pos={[4, 7, -7.85]} l={3.2} h={2.2} tex={affiche(["DOCTEUR", "VOIX & COULEURS"], "#ffffff", "#2f5aa8", 600, 400)} cle="doc" />
	</Piece>
);
export const nuancier = () => toile("nuancier", 600, 690, (g) => {
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 600, 690);
	g.fillStyle = "#1c1b22"; g.font = `900 52px ${ECRIT}`; g.textAlign = "center"; g.fillText("NUANCIER DES VOIX", 300, 70);
	const lignes: [string, string][] = [["#4fb3ff", "GENTIL"], ["#ff3b3b", "MÉCHANT"], ["#9a9a9a", "GRIS"]];
	lignes.forEach(([c, t], i) => {
		g.fillStyle = c; g.beginPath(); g.roundRect(40, 120 + i * 150, 170, 120, 20); g.fill();
		g.fillStyle = "#1c1b22"; g.font = `900 50px ${ECRIT}`; g.textAlign = "left"; g.fillText(t, 240, 195 + i * 150);
	});
	g.strokeStyle = "#d8344a"; g.lineWidth = 12; g.beginPath(); g.moveTo(230, 560); g.quadraticCurveTo(330, 640, 470, 560); g.stroke();
	g.fillStyle = "#d8344a"; g.font = `900 44px ${ECRIT}`; g.textAlign = "center"; g.fillText("1 SEULE FOIS !", 380, 660);
	g.fillStyle = "#ff3b3b"; g.beginPath(); g.roundRect(470, 470, 90, 90, 16); g.fill();
});
