// OUTILS DES LIEUX DE LA MAISON (15/12/2026) — briques communes de Maison.tsx : primitives, éclairage d'intérieur, murs, plancher
// rafistolé (avec trou), molette murale, fenêtre à vue peinte, porte, textures peintes (papiers peints, photos de famille, posters).
// ÉCHELLE : un personnage = 3,1 unités (1 unité ≈ 55 cm). Porte 4 × 1,9 · plafond 5,6 · table 1,45 · assise 0,85-0,9 · poignée 1,9 · interrupteur 2,2.
import React from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {mat} from "../../moteur/Perso";
import {rbox} from "../../moteur/Ville";
import {Plaque, affiche, matT} from "../../moteur/Lieux";
import {plusClair, plusFonce, rnd, toile} from "../../moteur/Textures";

export type V3 = [number, number, number];
export const rad = THREE.MathUtils.degToRad;
export const alea = rnd;
const ECRIT = "Outfit, Arial Black, sans-serif";

// ---------------------------------------------------------------- primitives (copiées de Monde.tsx : rotations en radians)
export const B: React.FC<{p: V3; s: V3; c: string; r?: number; rot?: V3; ombre?: boolean; e?: number}> = ({p, s, c, r = 0.85, rot, ombre = true, e = 0}) =>
	<mesh position={p} rotation={rot} material={mat(c, r, e)} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;
export const R: React.FC<{p: V3; s: V3; c: string; a?: number; r?: number; rot?: V3; ombre?: boolean}> = ({p, s, c, a = 0.1, r = 0.8, rot, ombre = true}) =>
	<mesh position={p} rotation={rot} geometry={rbox(s[0], s[1], s[2], a)} material={mat(c, r)} castShadow={ombre} receiveShadow />;
export const C: React.FC<{p: V3; r: number; h: number; c: string; rb?: number; rot?: V3; n?: number; rug?: number; e?: number; ombre?: boolean}> = ({p, r, h, c, rb, rot, n = 14, rug = 0.8, e = 0, ombre = true}) =>
	<mesh position={p} rotation={rot} material={mat(c, rug, e)} castShadow={ombre} receiveShadow><cylinderGeometry args={[r, rb ?? r, h, n]} /></mesh>;
export const S: React.FC<{p: V3; r: number; c: string; s?: V3; rug?: number; e?: number; ombre?: boolean}> = ({p, r, c, s, rug = 0.9, e = 0, ombre = true}) =>
	<mesh position={p} scale={s} material={mat(c, rug, e)} castShadow={ombre} receiveShadow><sphereGeometry args={[r, 18, 12]} /></mesh>;
export const Sol: React.FC<{p: V3; s: [number, number]; c: string; rot?: number; op?: number}> = ({p, s, c, rot = 0, op}) => op !== undefined
	? <mesh position={p} rotation={[-Math.PI / 2, 0, rot]} renderOrder={2}><planeGeometry args={s} /><meshBasicMaterial color={c} transparent opacity={op} depthWrite={false} /></mesh>
	: <mesh position={p} rotation={[-Math.PI / 2, 0, rot]} material={mat(c, 1)} receiveShadow><planeGeometry args={s} /></mesh>;
/** Plan texturé (affiche, écran, photo). `rot` en degrés. `emis` > 0 : la texture brille (écran, fenêtre). */
export const Tex: React.FC<{p: V3; l: number; h: number; tex: THREE.Texture; cle: string; rot?: V3; emis?: number}> = ({p, l, h, tex, cle, rot = [0, 0, 0], emis = 0}) =>
	<mesh position={p} rotation={rot.map(rad) as V3} material={matT(cle, tex, 0.8, emis)}><planeGeometry args={[l, h]} /></mesh>;
/** Un objet qui brille (ampoule, abat-jour, écran). */
export const Lueur: React.FC<{p: V3; r: number; c: string; s?: V3; e?: number}> = ({p, r, c, s, e = 1.2}) =>
	<mesh position={p} scale={s} material={mat(c, 0.4, e)}><sphereGeometry args={[r, 14, 10]} /></mesh>;

// ---------------------------------------------------------------- éclairage d'un intérieur
/** Ambiance d'une pièce : fond, lumière d'ambiance (ciel/sol), lumière principale avec ombres (venue de l'avant, en hauteur), contre-jour doux. */
export const Eclairage: React.FC<{cible: V3; fond?: string; ciel?: string; sol?: string; hemi?: number; soleil?: string; force?: number; dir?: V3; zone?: number; contre?: number}> =
	({cible, fond = "#3a2f45", ciel = "#fff1dc", sol = "#d9b48a", hemi = 1.5, soleil = "#fff0d6", force = 2.1, dir = [-14, 22, 26], zone = 15, contre = 0.5}) => {
	const {scene} = useThree();
	scene.background = new THREE.Color(fond); scene.fog = null;
	const lum = React.useMemo(() => {
		const d = new THREE.DirectionalLight(soleil, force);
		d.position.set(cible[0] + dir[0], cible[1] + dir[1], cible[2] + dir[2]); d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
		const c = d.shadow.camera as THREE.OrthographicCamera; c.left = -zone; c.right = zone; c.top = zone; c.bottom = -zone; c.near = 1; c.far = 120;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.04; d.shadow.radius = 4;
		return d;
	}, [cible[0], cible[2], soleil, force, zone]);
	return (<><primitive object={lum} /><primitive object={lum.target} /><hemisphereLight args={[ciel, sol, hemi]} />
		<directionalLight color="#bfd6ff" intensity={contre} position={[cible[0] + 18, cible[1] + 10, cible[2] - 20]} /></>);
};

// ---------------------------------------------------------------- textures peintes
export type Papier = "rayures" | "pois" | "etoiles" | "losanges" | "uni";
export const papier = (fond: string, motif: string, style: Papier, rep: [number, number]) => toile(`pp3-${fond}-${motif}-${style}`, 256, 256, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, 256, 256);
	g.fillStyle = motif; g.strokeStyle = motif;
	if (style === "rayures") for (let i = 0; i < 4; i++) {g.globalAlpha = 0.55; g.fillRect(i * 64 + 22, 0, 22, 256); g.globalAlpha = 1; g.fillRect(i * 64 + 31, 0, 4, 256);}
	if (style === "pois") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.beginPath(); g.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 7, 0, 7); g.fill();}
	if (style === "etoiles") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
		const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 32; g.beginPath();
		for (let k = 0; k < 10; k++) {const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 5 : 12; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);}
		g.closePath(); g.fill();
	}
	if (style === "losanges") {g.lineWidth = 3; for (let i = -4; i < 8; i++) {g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 256, 256); g.moveTo(i * 64 + 256, 0); g.lineTo(i * 64, 256); g.stroke();}}
	// léger grain : un mur n'est jamais parfaitement plat
	for (let i = 0; i < 500; i++) {g.fillStyle = rnd(i, 4) > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(rnd(i, 1) * 256, rnd(i, 2) * 256, 3, 3);}
}, rep);
/** Mur en pierres irrégulières (cave). */
export const pierres = (rep: [number, number]) => toile("pierres-cave", 512, 512, (g) => {
	g.fillStyle = "#4a4640"; g.fillRect(0, 0, 512, 512);
	let y = 0, k = 0;
	while (y < 512) {
		const hh = 52 + rnd(k, 1) * 30; let x = -rnd(k, 2) * 60;
		while (x < 512) {
			const w = 70 + rnd(k + x, 3) * 80, t = rnd(k * 7 + x, 5);
			g.fillStyle = ["#8d8678", "#7c766a", "#9b9384", "#6f6a60", "#a39a88"][Math.floor(t * 5)];
			g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, hh - 6, 14); g.fill();
			g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 9, y + 7, w - 24, 6);
			g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(x + 9, y + hh - 13, w - 22, 7);
			x += w; k++;
		}
		y += hh;
	}
	for (let i = 0; i < 90; i++) {g.fillStyle = "rgba(40,50,20,0.10)"; g.beginPath(); g.arc(rnd(i, 8) * 512, rnd(i, 9) * 512, 6 + rnd(i, 7) * 18, 0, 7); g.fill();}
}, rep);
export const betonCave = (rep: [number, number]) => toile("beton-cave", 512, 512, (g) => {
	g.fillStyle = "#8a8d92"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 1400; i++) {g.fillStyle = rnd(i, 3) > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.09)"; g.fillRect(rnd(i, 1) * 512, rnd(i, 2) * 512, 4, 4);}
	g.strokeStyle = "rgba(20,22,26,0.55)"; g.lineWidth = 3; g.strokeRect(2, 2, 508, 508);
	g.lineWidth = 2; g.beginPath(); g.moveTo(80, 0); g.lineTo(100, 90); g.lineTo(70, 180); g.lineTo(110, 260); g.moveTo(340, 512); g.lineTo(300, 420); g.lineTo(350, 330); g.stroke();
	g.fillStyle = "rgba(25,25,32,0.30)"; g.beginPath(); g.ellipse(390, 160, 70, 40, 0.3, 0, 7); g.fill();
}, rep);
export const vue = (soir = false) => toile(`vue-fenetre-${soir}`, 512, 448, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 448); d.addColorStop(0, soir ? "#6f7fd6" : "#4f9df2"); d.addColorStop(1, soir ? "#ffc89a" : "#d8f0ff");
	g.fillStyle = d; g.fillRect(0, 0, 512, 448);
	g.fillStyle = "#fff"; for (const [x, y, r] of [[120, 90, 38], [165, 100, 30], [90, 105, 26], [380, 60, 34], [420, 70, 24]]) {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();}
	g.fillStyle = "#6cc56a"; g.beginPath(); g.ellipse(120, 400, 320, 120, 0, 0, 7); g.fill();
	g.fillStyle = "#58b85c"; g.beginPath(); g.ellipse(420, 430, 280, 120, 0, 0, 7); g.fill();
	for (let i = 0; i < 3; i++) {const x = 230 + i * 85; g.fillStyle = ["#f3c9b0", "#f6e3b4", "#dfe9f2"][i]; g.fillRect(x, 270 - i * 10, 70, 70); g.fillStyle = ["#d9623a", "#7d6f8c", "#b9523a"][i]; g.beginPath(); g.moveTo(x - 6, 270 - i * 10); g.lineTo(x + 35, 225 - i * 10); g.lineTo(x + 76, 270 - i * 10); g.fill(); g.fillStyle = "#6fb4e8"; g.fillRect(x + 12, 290 - i * 10, 18, 22); g.fillRect(x + 40, 290 - i * 10, 18, 22);}
	g.fillStyle = "#7a4a2a"; g.fillRect(60, 250, 22, 150); g.fillStyle = "#3f9f3a"; g.beginPath(); g.arc(70, 230, 62, 0, 7); g.arc(34, 262, 40, 0, 7); g.arc(106, 262, 42, 0, 7); g.fill();
	g.fillStyle = "#2f8f36"; g.beginPath(); g.arc(88, 208, 30, 0, 7); g.fill();
});
const POSTERS = ["fusee", "groupe", "planete", "montagne", "robot", "dino", "carte"] as const;
export type Affiche = typeof POSTERS[number];
export const poster = (k: Affiche) => toile(`poster-${k}`, 384, 512, (g) => {
	const rond = (x: number, y: number, r: number, c: string) => {g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();};
	const titre = (t: string, c: string, y = 470) => {g.fillStyle = c; g.font = `900 52px ${ECRIT}`; g.textAlign = "center"; g.fillText(t, 192, y, 350);};
	if (k === "fusee") {g.fillStyle = "#1c1f5e"; g.fillRect(0, 0, 384, 512); for (let i = 0; i < 40; i++) rond(rnd(i, 1) * 384, rnd(i, 2) * 420, 2 + rnd(i, 3) * 3, "#fff6c8");
		rond(90, 110, 50, "#ff8a3a"); g.fillStyle = "#e8343a"; g.beginPath(); g.moveTo(192, 90); g.lineTo(240, 200); g.lineTo(240, 330); g.lineTo(144, 330); g.lineTo(144, 200); g.fill();
		g.fillStyle = "#f4f1ea"; g.fillRect(144, 200, 96, 130); rond(192, 245, 24, "#6fb4e8"); g.fillStyle = "#e8343a"; g.beginPath(); g.moveTo(144, 290); g.lineTo(104, 350); g.lineTo(144, 330); g.moveTo(240, 290); g.lineTo(280, 350); g.lineTo(240, 330); g.fill();
		g.fillStyle = "#ffd23a"; g.beginPath(); g.moveTo(160, 330); g.lineTo(192, 420); g.lineTo(224, 330); g.fill(); titre("DÉCOLLAGE", "#ffd23a");}
	if (k === "groupe") {g.fillStyle = "#b02a8a"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#ffd23a"; for (let i = 0; i < 8; i++) {g.beginPath(); g.moveTo(192, 230); g.lineTo(192 + Math.cos(i * 0.785) * 420, 230 + Math.sin(i * 0.785) * 420); g.lineTo(192 + Math.cos(i * 0.785 + 0.2) * 420, 230 + Math.sin(i * 0.785 + 0.2) * 420); g.fill();}
		[["#2fb7a6", 90], ["#ff8a1f", 165], ["#3f6fd0", 240], ["#e8343a", 305]].forEach(([c, x], i) => {rond(x as number, 215 + (i % 2) * 20, 38, "#ffe0c2"); g.fillStyle = c as string; g.fillRect((x as number) - 40, 255 + (i % 2) * 20, 80, 120); rond(x as number, 190 + (i % 2) * 20, 38, ["#2a2238", "#8a4f2a", "#c8553d", "#3a2a1e"][i]); rond(x as number, 218 + (i % 2) * 20, 33, "#ffe0c2");});
		titre("LES COMÈTES", "#ffffff", 440); g.font = `900 30px ${ECRIT}`; g.fillText("TOURNÉE ÉTÉ", 192, 488);}
	if (k === "planete") {g.fillStyle = "#0e1240"; g.fillRect(0, 0, 384, 512); for (let i = 0; i < 50; i++) rond(rnd(i, 4) * 384, rnd(i, 5) * 512, 1 + rnd(i, 6) * 3, "#ffffff");
		rond(192, 240, 110, "#ff9a3c"); g.fillStyle = "#e8742a"; g.fillRect(82, 210, 220, 22); g.fillRect(98, 262, 190, 16); g.strokeStyle = "#ffe08a"; g.lineWidth = 12; g.beginPath(); g.ellipse(192, 240, 190, 40, -0.35, 0, 7); g.stroke(); titre("SATURNE", "#ffe08a");}
	if (k === "montagne") {const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#ff9a6a"); d.addColorStop(1, "#ffe9a8"); g.fillStyle = d; g.fillRect(0, 0, 384, 512); rond(270, 140, 46, "#fff6c8");
		g.fillStyle = "#4a6fa8"; g.beginPath(); g.moveTo(0, 420); g.lineTo(120, 190); g.lineTo(230, 380); g.lineTo(300, 260); g.lineTo(384, 420); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(88, 250); g.lineTo(120, 190); g.lineTo(152, 250); g.lineTo(120, 236); g.fill();
		g.fillStyle = "#2f7a3a"; g.fillRect(0, 410, 384, 102); titre("ALTITUDE", "#2a2238", 470);}
	if (k === "robot") {g.fillStyle = "#3a2a8a"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#c9ccd6"; g.fillRect(112, 120, 160, 130); g.fillRect(132, 260, 120, 140); g.fillRect(92, 270, 30, 100); g.fillRect(262, 270, 30, 100);
		rond(158, 180, 22, "#7fd0ff"); rond(226, 180, 22, "#7fd0ff"); g.fillStyle = "#1c1b22"; g.fillRect(150, 222, 84, 10); g.fillStyle = "#e8343a"; g.fillRect(180, 300, 24, 24); g.fillStyle = "#c9ccd6"; g.fillRect(188, 90, 8, 30); rond(192, 86, 10, "#ffd23a"); titre("ROBOT 3000", "#7fd0ff");}
	if (k === "dino") {g.fillStyle = "#7fd0ff"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#58b85c"; g.fillRect(0, 380, 384, 132); g.fillStyle = "#3fa04a"; g.beginPath(); g.ellipse(190, 300, 110, 70, 0, 0, 7); g.fill();
		g.beginPath(); g.moveTo(90, 290); g.lineTo(20, 340); g.lineTo(100, 330); g.fill(); g.beginPath(); g.moveTo(260, 270); g.lineTo(300, 160); g.lineTo(350, 160); g.lineTo(350, 200); g.lineTo(310, 210); g.lineTo(300, 300); g.fill(); rond(328, 178, 8, "#fff"); rond(330, 178, 4, "#1c1b22");
		[[130, 350], [230, 350]].forEach(([x, y]) => g.fillRect(x, y, 26, 60)); g.fillStyle = "#ffd23a"; for (let i = 0; i < 5; i++) {g.beginPath(); g.moveTo(130 + i * 32, 238); g.lineTo(146 + i * 32, 205); g.lineTo(162 + i * 32, 238); g.fill();} titre("GRRR !", "#e8343a", 100);}
	if (k === "carte") {g.fillStyle = "#f2dfae"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#7fd0ff"; g.fillRect(14, 14, 356, 484); g.fillStyle = "#6cc56a"; g.beginPath(); g.ellipse(120, 180, 70, 90, 0.4, 0, 7); g.ellipse(270, 150, 90, 60, -0.2, 0, 7); g.ellipse(250, 310, 60, 90, 0.2, 0, 7); g.ellipse(110, 380, 50, 60, 0, 0, 7); g.fill();
		g.strokeStyle = "#e8343a"; g.lineWidth = 4; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(120, 180); g.lineTo(200, 240); g.lineTo(250, 310); g.stroke(); titre("LE MONDE", "#2f5aa8", 470);}
});
/** Photo de famille : fond, têtes rondes, épaules, d'après un numéro. */
export const photo = (i: number) => toile(`photo-fam-${i}`, 256, 200, (g) => {
	const fonds = ["#9fd8ff", "#ffd9a0", "#bfe8c0", "#f4c2d8", "#d9d0f4", "#ffe58a"], peaux = ["#ffe0c2", "#f3c9a0", "#ffe9d2"], hauts = ["#e8343a", "#3f6fd0", "#58b84a", "#ff8a1f", "#7a5ad0", "#2fb7a6", "#d94f8a"], cheveux = ["#8a4f2a", "#2a2238", "#d9d9e0", "#c8553d", "#f0c040", "#3a2a1e"];
	const d = g.createLinearGradient(0, 0, 0, 200); d.addColorStop(0, fonds[i % 6]); d.addColorStop(1, plusFonce(fonds[i % 6], 0.82)); g.fillStyle = d; g.fillRect(0, 0, 256, 200);
	const n = 2 + (i % 3);
	for (let k = 0; k < n; k++) {
		const x = 256 / (n + 1) * (k + 1) + (rnd(i * 5 + k, 1) - 0.5) * 16, taille = k === 0 && n > 2 ? 0.8 : 1, y = 124 + (k % 2) * 12;
		g.fillStyle = hauts[(i * 3 + k) % 7]; g.beginPath(); g.ellipse(x, y + 58, 40 * taille, 46 * taille, 0, Math.PI, 0); g.fill();
		g.fillStyle = cheveux[(i + k * 2) % 6]; g.beginPath(); g.arc(x, y - 6, 30 * taille, 0, 7); g.fill();
		g.fillStyle = peaux[(i + k) % 3]; g.beginPath(); g.arc(x, y, 27 * taille, 0.15, Math.PI - 0.15 + 0.0, false); g.arc(x, y - 3, 27 * taille, 0, 7); g.fill();
		g.fillStyle = "#1c1b22"; g.beginPath(); g.arc(x - 10 * taille, y - 2, 3.2, 0, 7); g.arc(x + 10 * taille, y - 2, 3.2, 0, 7); g.fill();
		g.strokeStyle = "#1c1b22"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y + 6, 9 * taille, 0.2, Math.PI - 0.2); g.stroke();
	}
});

// ---------------------------------------------------------------- murs, plinthes, lambris
const Mur: React.FC<{p: V3; ry?: number; l: number; hh: number; fond: string; motif: string; style: Papier}> = ({p, ry = 0, l, hh, fond, motif, style}) => {
	const rep: [number, number] = [Math.max(1, Math.round(l / 3.6)), Math.max(1, Math.round(hh / 3.6))];
	return <mesh position={p} rotation={[0, rad(ry), 0]} receiveShadow material={matT(`pp3-${fond}-${motif}-${style}-${rep}`, papier(fond, motif, style, rep), 0.95)}><planeGeometry args={[l, hh]} /></mesh>;
};
const Lambris: React.FC<{p: V3; ry?: number; l: number; hh: number; c: string}> = ({p, ry = 0, l, hh, c}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<B p={[0, hh / 2, 0.05]} s={[l, hh, 0.1]} c={plusFonce(c, 0.94)} ombre={false} />
	{Array.from({length: Math.round(l / 1.7) + 1}, (_, i) => <B key={i} p={[-l / 2 + i * (l / Math.round(l / 1.7)), hh / 2, 0.1]} s={[0.14, hh - 0.2, 0.06]} c={c} ombre={false} />)}
	<R p={[0, hh, 0.12]} s={[l, 0.22, 0.2]} c={c} a={0.06} ombre={false} /><B p={[0, 0.3, 0.1]} s={[l, 0.12, 0.06]} c={c} ombre={false} />
</group>);
/** Pièce ouverte côté caméra : mur du fond (z = −p/2), murs gauche et droit, plinthes, corniche, lambris facultatif. `ouverture` perce le mur du fond (porte). Pas de plafond. */
export const Salle: React.FC<{l: number; p: number; H?: number; fond: string; motif: string; style: Papier; plinthe?: string; lambris?: string; lambrisH?: number; ouverture?: {x: number; l: number; h: number}; plafond?: string | false; lambrisFond?: boolean; children?: React.ReactNode}> =
	({l, p, H = 5.6, fond, motif, style, plinthe = "#fbf7ee", lambris, lambrisH = 1.9, ouverture, plafond = "#f1e6cf", lambrisFond = true, children}) => (<group>
	{plafond && <mesh position={[0, H + 0.01, 7]} rotation={[Math.PI / 2, 0, 0]} ><planeGeometry args={[l, p + 14]} /><meshBasicMaterial color={plafond} /></mesh>}
	{ouverture ? (<>
		<Mur p={[(-l / 2 + ouverture.x - ouverture.l / 2) / 2, H / 2, -p / 2]} l={ouverture.x - ouverture.l / 2 + l / 2} hh={H} fond={fond} motif={motif} style={style} />
		<Mur p={[(l / 2 + ouverture.x + ouverture.l / 2) / 2, H / 2, -p / 2]} l={l / 2 - ouverture.x - ouverture.l / 2} hh={H} fond={fond} motif={motif} style={style} />
		<Mur p={[ouverture.x, (H + ouverture.h) / 2, -p / 2]} l={ouverture.l} hh={H - ouverture.h} fond={fond} motif={motif} style={style} />
	</>) : <Mur p={[0, H / 2, -p / 2]} l={l} hh={H} fond={fond} motif={motif} style={style} />}
	<Mur p={[-l / 2, H / 2, 0]} ry={90} l={p} hh={H} fond={fond} motif={motif} style={style} />
	<Mur p={[l / 2, H / 2, 0]} ry={-90} l={p} hh={H} fond={fond} motif={motif} style={style} />
	{lambris && <>{!ouverture && lambrisFond && <Lambris p={[0, 0, -p / 2]} l={l} hh={lambrisH} c={lambris} />}<Lambris p={[-l / 2, 0, 0]} ry={90} l={p} hh={lambrisH} c={lambris} /><Lambris p={[l / 2, 0, 0]} ry={-90} l={p} hh={lambrisH} c={lambris} /></>}
	<B p={[0, 0.24, -p / 2 + 0.09]} s={[l, 0.48, 0.18]} c={plinthe} ombre={false} /><B p={[-l / 2 + 0.09, 0.24, 0]} s={[0.18, 0.48, p]} c={plinthe} ombre={false} /><B p={[l / 2 - 0.09, 0.24, 0]} s={[0.18, 0.48, p]} c={plinthe} ombre={false} />
	<B p={[0, H - 0.17, -p / 2 + 0.11]} s={[l, 0.34, 0.22]} c={plinthe} ombre={false} /><B p={[-l / 2 + 0.11, H - 0.17, 0]} s={[0.22, 0.34, p]} c={plinthe} ombre={false} /><B p={[l / 2 - 0.11, H - 0.17, 0]} s={[0.22, 0.34, p]} c={plinthe} ombre={false} />
	{children}
</group>);

// ---------------------------------------------------------------- plancher en planches, rafistolé, avec ou sans trou
export type Trou = {x: number; z: number; l: number; p: number};
const PALETTE_BOIS = ["#c8935c", "#bd8752", "#d29d66", "#c48e57", "#b9804c"];
/** Planches de 0,9 de large, longueurs variées, teintes différentes (réparations en pin neuf, planches foncées, une planche repeinte), rustine de contreplaqué vissée.
 *  `trou` : les planches manquent, bords éclatés, vide sombre avec solives. Sans `trou`, une zone de planches neuves marque l'endroit de la future réparation. */
export const Plancher: React.FC<{l: number; p: number; axe?: "x" | "z"; trou?: Trou; marque?: Trou; rustine?: Trou; graine?: number; palette?: string[]; neuf?: boolean}> =
	({l, p, axe = "x", trou, marque, rustine, graine = 1, palette = PALETTE_BOIS, neuf}) => {
	const ll = axe === "x" ? l : p, pp = axe === "x" ? p : l, W = 0.9;
	const {planches, eclats} = React.useMemo(() => {
		const out: {x: number; z: number; lx: number; c: string}[] = [], ecl: {x: number; z: number; k: "g" | "d" | "h" | "b"; t: number; len: number; c: string}[] = [];
		const n = Math.ceil(pp / W);
		for (let r = 0; r < n; r++) {
			const z = -pp / 2 + W * (r + 0.5);
			let x = -ll / 2, k = 0;
			while (x < ll / 2 - 0.05) {
				let len = Math.min(2.8 + alea(r * 13 + k, graine) * 4.6, ll / 2 - x);
				if (ll / 2 - (x + len) < 1.6) len = ll / 2 - x;
				const u = alea(r * 7 + k, graine + 2), cx = x + len / 2;
				let c = palette[Math.floor(alea(r * 5 + k, graine + 5) * palette.length)];
				if (!neuf) c = u < 0.12 ? "#e6c486" : u < 0.2 ? "#8a5a34" : u < 0.235 ? "#a9b8b0" : c;
				if (marque && !trou && cx > marque.x - marque.l / 2 - 0.1 && cx < marque.x + marque.l / 2 + 0.1 && Math.abs(z - marque.z) < marque.p / 2 + 0.2) c = "#ecc98a";
				if (trou && z + W / 2 > trou.z - trou.p / 2 && z - W / 2 < trou.z + trou.p / 2) {
					const bord = Math.abs(z - trou.z) > trou.p / 2 - 0.6 ? 0.6 : 0;
					const hx0 = trou.x - trou.l / 2 + bord + (alea(r, 3) - 0.5) * 0.9, hx1 = trou.x + trou.l / 2 - bord + (alea(r, 4) - 0.5) * 0.9;
					if (x < hx0 && x + len > hx0 - 0.0) {
						const l1 = hx0 - x; if (l1 > 0.2) out.push({x: x + l1 / 2, z, lx: l1, c});
						if (x + len > hx1) {const l2 = x + len - hx1; if (l2 > 0.2) out.push({x: hx1 + l2 / 2, z, lx: l2, c});}
						if (r % 2 === 0) ecl.push({x: hx0, z, k: "g", t: 50 + alea(r, 8) * 25, len: 0.5 + alea(r, 9) * 0.5, c: "#a8743e"});
						if (x + len > hx1 && r % 2 === 1) ecl.push({x: hx1, z, k: "d", t: 50 + alea(r, 10) * 25, len: 0.5 + alea(r, 11) * 0.5, c: "#a8743e"});
					} else if (x >= hx0 && x + len > hx1 && x < hx1) {
						const l2 = x + len - hx1; if (l2 > 0.2) out.push({x: hx1 + l2 / 2, z, lx: l2, c});
						if (r % 2 === 1) ecl.push({x: hx1, z, k: "d", t: 50 + alea(r, 10) * 25, len: 0.5 + alea(r, 11) * 0.5, c: "#a8743e"});
					} else if (x >= hx1 || x + len <= hx0) out.push({x: cx, z, lx: len, c});
				} else out.push({x: cx, z, lx: len, c});
				x += len; k++;
			}
		}
		if (trou) for (let i = 0; i < 4; i++) {
			ecl.push({x: trou.x - trou.l / 2 + 0.7 + i * (trou.l - 1.4) / 3, z: trou.z - trou.p / 2 + 0.1, k: "h", t: 55 + alea(i, 12) * 20, len: 0.5 + alea(i, 13) * 0.4, c: "#a8743e"});
			ecl.push({x: trou.x - trou.l / 2 + 0.9 + i * (trou.l - 1.8) / 3, z: trou.z + trou.p / 2 - 0.1, k: "b", t: 55 + alea(i, 14) * 20, len: 0.5 + alea(i, 15) * 0.4, c: "#a8743e"});
		}
		return {planches: out, eclats: ecl};
	}, [ll, pp, graine, trou?.x, trou?.z, marque?.x]);
	const T = trou;
	return (<group rotation={[0, axe === "z" ? Math.PI / 2 : 0, 0]}>
		{planches.map((q, i) => <B key={i} p={[q.x, -0.15, q.z]} s={[q.lx - 0.05, 0.3, W - 0.07]} c={q.c} r={0.78} />)}
		{/* sous-plancher sombre (les joints entre planches) */}
		{T ? (<>
			<B p={[(-ll / 2 + T.x - T.l / 2) / 2, -0.34, 0]} s={[T.x - T.l / 2 + ll / 2, 0.1, pp]} c="#2a1a10" ombre={false} /><B p={[(ll / 2 + T.x + T.l / 2) / 2, -0.34, 0]} s={[ll / 2 - T.x - T.l / 2, 0.1, pp]} c="#2a1a10" ombre={false} />
			<B p={[T.x, -0.34, (-pp / 2 + T.z - T.p / 2) / 2]} s={[T.l, 0.1, T.z - T.p / 2 + pp / 2]} c="#2a1a10" ombre={false} /><B p={[T.x, -0.34, (pp / 2 + T.z + T.p / 2) / 2]} s={[T.l, 0.1, pp / 2 - T.z - T.p / 2]} c="#2a1a10" ombre={false} />
			{/* le vide : parois brutes, solives qui traversent, fond noir */}
			<B p={[T.x, -5.2, T.z]} s={[T.l + 1.6, 0.2, T.p + 1.6]} c="#07060c" ombre={false} />
			<B p={[T.x - T.l / 2 - 0.3, -2.7, T.z]} s={[0.1, 5, T.p + 1.6]} c="#2a1c12" ombre={false} /><B p={[T.x + T.l / 2 + 0.3, -2.7, T.z]} s={[0.1, 5, T.p + 1.6]} c="#2a1c12" ombre={false} />
			<B p={[T.x, -2.7, T.z - T.p / 2 - 0.3]} s={[T.l + 1.6, 5, 0.1]} c="#2a1c12" ombre={false} /><B p={[T.x, -2.7, T.z + T.p / 2 + 0.3]} s={[T.l + 1.6, 5, 0.1]} c="#2a1c12" ombre={false} />
			<B p={[T.x - 0.3, -0.9, T.z]} s={[0.5, 0.8, T.p + 1.6]} c="#6a4426" /><B p={[T.x + T.l / 2 - 0.4, -0.9, T.z]} s={[0.5, 0.8, T.p + 1.6]} c="#5a3a22" />
			{eclats.map((e, i) => <group key={i} position={[e.x, 0, e.z]} rotation={e.k === "g" ? [0, 0, -rad(e.t)] : e.k === "d" ? [0, 0, rad(e.t)] : e.k === "h" ? [rad(e.t), 0, 0] : [-rad(e.t), 0, 0]}>
				<B p={e.k === "g" ? [e.len / 2, -0.15, 0] : e.k === "d" ? [-e.len / 2, -0.15, 0] : e.k === "h" ? [0, -0.15, e.len / 2] : [0, -0.15, -e.len / 2]}
					s={e.k === "g" || e.k === "d" ? [e.len, 0.3, W - 0.12] : [W - 0.12, 0.3, e.len]} c={e.c} /></group>)}
		</>) : <B p={[0, -0.34, 0]} s={[ll, 0.1, pp]} c="#2a1a10" ombre={false} />}
		{rustine && (<group position={[rustine.x, 0.03, rustine.z]}>
			<B p={[0, 0, 0]} s={[rustine.l, 0.06, rustine.p]} c="#e9c88f" r={0.7} />
			{[-1, 1].map((a) => [-1, 0, 1].map((b) => <B key={`${a}${b}`} p={[a * (rustine.l / 2 - 0.25), 0.04, b * (rustine.p / 2 - 0.25)]} s={[0.1, 0.03, 0.1]} c="#5a5a62" ombre={false} />))}
			<B p={[0, 0.035, 0]} s={[0.04, 0.02, rustine.p]} c="#b8935a" ombre={false} />
		</group>)}
	</group>);
};

// ---------------------------------------------------------------- la molette murale
const cadran = () => toile("cadran-molette", 1024, 1024, (g) => {
	const cx = 512, cy = 512, pos = (a: number, r: number): [number, number] => [cx + Math.sin(rad(a)) * r, cy - Math.cos(rad(a)) * r];
	g.fillStyle = "#fff8e6"; g.beginPath(); g.arc(cx, cy, 512, 0, 7); g.fill();
	for (let i = 0; i < 99; i++) {   // bande de couleur : vert → jaune → rouge
		const a = -150 + (i / 99) * 300, t = i / 99; g.strokeStyle = `hsl(${120 - 120 * t}, 85%, 48%)`; g.lineWidth = 36; g.lineCap = "butt";
		const [x1, y1] = pos(a, 478), [x2, y2] = pos(a + 3.2, 478); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
	}
	for (let i = 0; i < 100; i++) {
		const a = -150 + (i / 99) * 300, maj = i === 0 || (i + 1) % 10 === 0;
		const [x1, y1] = pos(a, maj ? 392 : 415), [x2, y2] = pos(a, 452); g.strokeStyle = "#1c1b22"; g.lineWidth = maj ? 11 : 4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
	}
	g.fillStyle = "#1c1b22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 58px ${ECRIT}`;
	[1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].forEach((n) => {const a = -150 + ((n - 1) / 99) * 300, [x, y] = pos(a, 336); g.fillText(String(n), x, y, 90);});
});
/** Molette murale : plaque, cadran gradué de 1 à 100, gros bouton rouge cranté avec aiguille jaune ; `valeur` 1 à 200 (au-delà de 100, le voyant « ×2 » s'allume et l'aiguille refait un tour). `p` = centre sur le mur, `rot` degrés autour de y (0 = face à +z). */
export const Molette: React.FC<{p: V3; rot?: number; valeur?: number; r?: number; etiquette?: boolean; plat?: boolean}> = ({p, rot = 0, valeur = 1, r = 1.15, etiquette = true, plat}) => {
	const v = Math.max(1, Math.min(200, valeur)), ang = -150 + ((((v - 1) % 100) + 100) % 100) / 99 * 300, tour2 = v > 100;
	const lueur = React.useMemo(() => affiche(["ÂGE"], "#ffd23a", "#2b2f55", 400, 120, false), []);
	return (<group position={p} rotation={[0, rad(rot), 0]} scale={[1, 1, plat ? 0.45 : 1]}>
		<R p={[0, 0, 0.16]} s={[3.1 * r, 3.1 * r, 0.32]} c="#2b2f55" a={0.18} r={0.5} />
		<R p={[0, 0, 0.3]} s={[2.9 * r, 2.9 * r, 0.06]} c="#3b4180" a={0.14} r={0.5} />
		{[-1, 1].map((a) => [-1, 1].map((b) => <group key={`${a}${b}`}><C p={[a * 1.35 * r, b * 1.35 * r, 0.36]} r={0.11 * r} h={0.1} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} n={10} rug={0.3} /><B p={[a * 1.35 * r, b * 1.35 * r, 0.42]} s={[0.12 * r, 0.03 * r, 0.02]} c="#6a5420" ombre={false} /></group>))}
		<mesh position={[0, 0, 0.36]} material={mat("#d9b44a", 0.3)} castShadow><torusGeometry args={[1.38 * r, 0.07 * r, 10, 48]} /></mesh>
		<mesh position={[0, 0, 0.345]} material={matT("cadran-molette", cadran(), 0.6)}><circleGeometry args={[1.35 * r, 64]} /></mesh>
		{etiquette && <Tex p={[0, 1.85 * r, 0.33]} l={1.5 * r} h={0.45 * r} tex={lueur} cle="molette-age" />}
		<C p={[0, 0, 0.5]} r={0.3 * r} rb={0.36 * r} h={0.32} c="#8a8f9a" rot={[Math.PI / 2, 0, 0]} n={16} rug={0.3} />
		<group position={[0, 0, 0.55]} rotation={[0, 0, -rad(ang)]}>
			<C p={[0, 0, 0.2]} r={0.7 * r} h={0.55} c="#e8343a" rot={[Math.PI / 2, 0, 0]} n={32} rug={0.45} />
			<C p={[0, 0, 0.5]} r={0.6 * r} rb={0.66 * r} h={0.1} c="#ff6a5c" rot={[Math.PI / 2, 0, 0]} n={32} rug={0.4} />
			{Array.from({length: 28}, (_, i) => {const a = (i / 28) * Math.PI * 2; return <B key={i} p={[Math.cos(a) * 0.7 * r, Math.sin(a) * 0.7 * r, 0.2]} rot={[0, 0, a]} s={[0.1 * r, 0.17 * r, 0.52]} c="#b8202a" ombre={false} />;})}
			<B p={[0, 0.35 * r, 0.57]} s={[0.12 * r, 0.7 * r, 0.04]} c="#ffffff" ombre={false} />
			<B p={[0, 0.58 * r, 0.04]} s={[0.1 * r, 1.05 * r, 0.06]} c="#ffd23a" r={0.4} ombre={false} />
			<B p={[0, 1.12 * r, 0.04]} s={[0.2 * r, 0.2 * r, 0.06]} c="#e8343a" rot={[0, 0, Math.PI / 4]} ombre={false} />
		</group>
		<S p={[1.15 * r, 1.4 * r, 0.42]} r={0.13 * r} c={tour2 ? "#ff3b3b" : "#5a2a2a"} e={tour2 ? 1.6 : 0} />
		{tour2 && <Tex p={[1.15 * r, 1.14 * r, 0.34]} l={0.5 * r} h={0.22 * r} tex={affiche(["×2"], "#2b2f55", "#ff6a5c", 200, 100, false)} cle="molette-x2" />}
	</group>);
};

// ---------------------------------------------------------------- fenêtre (vue peinte), rideaux, porte
export const Rideaux: React.FC<{p: V3; l: number; hh: number; c: string; sous?: string}> = ({p, l, hh, c, sous = "#ffffff"}) => (<group position={p}>
	<C p={[0, hh / 2 + 0.35, 0.3]} r={0.08} h={l + 1.8} c="#6a4a2a" rot={[0, 0, Math.PI / 2]} n={8} rug={0.4} />
	{[-1, 1].map((k) => <C key={k} p={[k * (l / 2 + 0.95), hh / 2 + 0.35, 0.3]} r={0.16} h={0.16} c="#d9b44a" n={8} />)}
	{[-1, 1].map((k) => <group key={k}>{Array.from({length: 5}, (_, i) => <R key={i} p={[k * (l / 2 + 0.2 + (i - 2) * 0.32 - k * 0.05 + (k > 0 ? 0 : 0)), -0.15, 0.32 + (i % 2) * 0.1]} s={[0.4, hh + 0.5, 0.18]} c={i % 2 ? c : plusFonce(c, 0.88)} a={0.07} r={0.95} />)}
		<B p={[k * (l / 2 + 0.2), -hh * 0.1, 0.5]} s={[1.9, 0.12, 0.1]} c={plusFonce(c, 0.7)} /></group>)}
	<B p={[0, -0.1, 0.22]} s={[l - 0.4, hh - 0.1, 0.04]} c={sous} ombre={false} e={0} />
</group>);
/** Fenêtre posée sur un mur : cadre, vue peinte qui brille, croisillons, tablette, rideaux facultatifs. `p` = centre ; `ry` = degrés (0 = mur du fond). */
export const Fenetre: React.FC<{p: V3; ry?: number; l?: number; hh?: number; rideau?: string; soir?: boolean; cle?: string}> = ({p, ry = 0, l = 3.6, hh = 3.2, rideau, soir, cle = "f"}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<B p={[0, 0, 0.04]} s={[l + 0.7, hh + 0.7, 0.14]} c="#fbf7ee" ombre={false} />
		<Tex p={[0, 0, 0.13]} l={l} h={hh} tex={vue(soir)} cle={`vue-${cle}-${soir}`} emis={0.55} />
		<B p={[0, 0, 0.18]} s={[0.14, hh, 0.08]} c="#fbf7ee" ombre={false} /><B p={[0, 0.2, 0.18]} s={[l, 0.14, 0.08]} c="#fbf7ee" ombre={false} />
		<B p={[0, -hh / 2 - 0.34, 0.3]} s={[l + 1.1, 0.2, 0.7]} c="#f1ece0" />
		{rideau && <Rideaux p={[0, 0, 0.1]} l={l} hh={hh} c={rideau} />}
	</group>
);
export const Porte2: React.FC<{p: V3; ry?: number; c: string; plaque?: string[]; plaqueFond?: string; ouverte?: number; lg?: number}> = ({p, ry = 0, c, plaque, plaqueFond = "#ffd23a", ouverte = 0, lg = 1.9}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<B p={[0, 4.15, 0.02]} s={[lg + 0.8, 0.3, 0.26]} c="#fbf7ee" ombre={false} />
		{[-1, 1].map((k) => <B key={k} p={[k * (lg / 2 + 0.2), 2.0, 0.02]} s={[0.3, 4.0, 0.26]} c="#fbf7ee" ombre={false} />)}
		<group position={[-lg / 2, 0, 0]} rotation={[0, rad(ouverte), 0]}>
			<R p={[lg / 2, 2.0, 0.07]} s={[lg - 0.04, 3.96, 0.14]} c={c} a={0.04} r={0.55} />
			{[1.0, 3.0].map((y) => <B key={y} p={[lg / 2, y, 0.16]} s={[lg - 0.55, 1.45, 0.04]} c={plusFonce(c, 0.88)} ombre={false} />)}
			{[1.0, 3.0].map((y) => <B key={y} p={[lg / 2, y, 0.19]} s={[lg - 0.85, 1.15, 0.03]} c={plusClair(c, 1.1)} ombre={false} />)}
			<C p={[lg - 0.3, 1.9, 0.24]} r={0.12} h={0.06} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} n={10} rug={0.3} /><B p={[lg - 0.55, 1.9, 0.3]} s={[0.55, 0.1, 0.09]} c="#d9b44a" r={0.3} />
			{[0.6, 2.0, 3.4].map((y) => <C key={y} p={[0.04, y, 0.15]} r={0.07} h={0.32} c="#b9bdc8" n={8} rug={0.3} />)}
			{plaque && <Tex p={[lg / 2, 3.35, 0.22]} l={1.1} h={0.5} tex={affiche(plaque, plaqueFond, "#1c1b22", 500, 230)} cle={`plq-${plaque.join("|")}-${plaqueFond}`} />}
		</group>
	</group>
);
export const Interrupteur: React.FC<{p: V3; ry?: number; n?: number}> = ({p, ry = 0, n = 1}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0, 0.03]} s={[0.5, 0.5 + (n - 1) * 0.4, 0.06]} c="#fbf7ee" a={0.04} ombre={false} />
	{Array.from({length: n}, (_, i) => <B key={i} p={[0, (n - 1) * 0.2 - i * 0.4, 0.09]} s={[0.18, 0.28, 0.05]} c="#e8e2d2" ombre={false} />)}
</group>);
export const Prise: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0, 0.02]} s={[0.46, 0.46, 0.05]} c="#fbf7ee" a={0.05} ombre={false} />{[-0.09, 0.09].map((x) => <B key={x} p={[x, 0, 0.06]} s={[0.05, 0.1, 0.02]} c="#2a2a30" ombre={false} />)}
</group>);

// ---------------------------------------------------------------- objets décoratifs
export const CadrePhoto: React.FC<{p: V3; ry?: number; i: number; l?: number; hh?: number; bois?: string}> = ({p, ry = 0, i, l = 1.5, hh = 1.2, bois = "#6a4426"}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0, 0.05]} s={[l + 0.3, hh + 0.3, 0.1]} c={bois} a={0.04} r={0.5} />
	<B p={[0, 0, 0.11]} s={[l + 0.06, hh + 0.06, 0.02]} c="#fffdf4" ombre={false} />
	<Tex p={[0, 0, 0.125]} l={l - 0.14} h={hh - 0.14} tex={photo(i)} cle={`photo-${i}`} />
</group>);
export const Poster: React.FC<{p: V3; ry?: number; k: Affiche; l?: number; hh?: number}> = ({p, ry = 0, k, l = 1.8, hh = 2.4}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<B p={[0, 0, 0.02]} s={[l + 0.12, hh + 0.12, 0.04]} c="#1c1b22" ombre={false} />
	<Tex p={[0, 0, 0.05]} l={l} h={hh} tex={poster(k)} cle={`poster-${k}`} />
	{[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b], j) => <B key={j} p={[a * l / 2, b * hh / 2, 0.06]} s={[0.12, 0.12, 0.03]} c="#ffd23a" ombre={false} />)}
</group>);
/** Guirlande lumineuse entre deux points d'un mur (points en coordonnées locales du parent). */
export const Guirlande: React.FC<{a: V3; b: V3; n?: number; creux?: number}> = ({a, b, n = 12, creux = 0.7}) => (<group>
	{Array.from({length: n}, (_, i) => {const t = i / (n - 1), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * creux, z = a[2] + (b[2] - a[2]) * t;
		return <group key={i}><S p={[x, y, z]} r={0.12} c={["#ff5d8f", "#ffd23a", "#4fb3ff", "#7bd24a", "#ff8a1f"][i % 5]} e={1.4} ombre={false} /><B p={[x, y + 0.1, z]} s={[0.05, 0.12, 0.05]} c="#2a2a30" ombre={false} /></group>;})}
</group>);
export const Peluche: React.FC<{p: V3; c?: string; s?: number; rot?: number}> = ({p, c = "#c8855a", s = 1, rot = 0}) => (<group position={p} scale={s * 0.5} rotation={[0, rad(rot), 0]}>
	<S p={[0, 0.5, 0]} r={0.5} c={c} s={[1, 1.1, 0.9]} /><S p={[0, 1.2, 0.05]} r={0.4} c={c} />
	{[-1, 1].map((k) => <group key={k}><S p={[k * 0.3, 1.5, 0]} r={0.15} c={c} /><S p={[k * 0.58, 0.55, 0.1]} r={0.18} c={c} s={[0.7, 1.4, 0.7]} /><S p={[k * 0.28, 0.05, 0.25]} r={0.2} c={c} s={[1, 0.7, 1.2]} /><S p={[k * 0.15, 1.28, 0.36]} r={0.05} c="#1c1b22" /></group>)}
	<S p={[0, 1.1, 0.35]} r={0.15} c="#f1dcc0" s={[1.2, 0.9, 0.8]} /><S p={[0, 1.15, 0.47]} r={0.05} c="#1c1b22" />
</group>);
export const Chat: React.FC<{p: V3; rot?: number; c?: string}> = ({p, rot = 0, c = "#ff9a3a"}) => (<group position={p} rotation={[0, rad(rot), 0]} scale={0.7}>
	<S p={[0, 0.4, 0]} r={0.55} c={c} s={[1.45, 0.75, 0.9]} /><S p={[0.8, 0.5, 0.1]} r={0.34} c={c} />
	{[-1, 1].map((k) => <C key={k} p={[0.82, 0.88, 0.1 + k * 0.2]} r={0.1} rb={0.001} h={0.22} c={plusFonce(c, 0.85)} n={4} />)}
	<S p={[-0.85, 0.35, -0.1]} r={0.2} c={c} s={[1.8, 0.6, 0.6]} rug={1} /><B p={[1.05, 0.52, 0.1]} s={[0.05, 0.06, 0.2]} c="#1c1b22" ombre={false} />
	{[0.3, -0.2].map((x) => <B key={x} p={[x, 0.7, 0.3]} s={[0.04, 0.5, 0.04]} c={plusFonce(c, 0.8)} ombre={false} rot={[0, 0, 0]} />)}
</group>);
export const SacADos: React.FC<{p: V3; rot?: number; c?: string; couche?: boolean}> = ({p, rot = 0, c = "#e8343a", couche}) => (<group position={p} rotation={[couche ? -1.25 : 0, rad(rot), 0]} scale={0.6}>
	<R p={[0, 0.95, 0]} s={[1.5, 1.9, 0.9]} c={c} a={0.35} r={0.7} /><R p={[0, 0.55, 0.52]} s={[1.2, 0.9, 0.3]} c={plusFonce(c, 0.85)} a={0.12} r={0.7} />
	<B p={[0, 1.15, 0.5]} s={[1.0, 0.04, 0.04]} c="#2a2a30" ombre={false} /><S p={[0.42, 1.15, 0.54]} r={0.07} c="#ffd23a" /><R p={[0, 1.65, 0.4]} s={[0.5, 0.18, 0.18]} c="#2a2a30" a={0.07} />
	<mesh position={[0.4, 1.4, 0.5]} material={mat("#7fd0ff", 0.5)}><boxGeometry args={[0.3, 0.3, 0.04]} /></mesh>
</group>);
export const Baskets: React.FC<{p: V3; rot?: number; c?: string}> = ({p, rot = 0, c = "#ff8a1f"}) => (<group position={p} rotation={[0, rad(rot), 0]} scale={0.8}>
	{[-1, 1].map((k, i) => <group key={k} position={[k * 0.28, 0, 0]} rotation={[0, k * 0.15 * (i + 1), 0]}><R p={[0, 0.08, 0]} s={[0.4, 0.16, 0.9]} c="#f4f1ea" a={0.06} /><R p={[0, 0.27, -0.08]} s={[0.36, 0.26, 0.6]} c={c} a={0.1} /><B p={[0, 0.41, 0.12]} s={[0.26, 0.03, 0.2]} c="#ffffff" ombre={false} /></group>)}
</group>);
export const Pouf: React.FC<{p: V3; c: string; s?: number}> = ({p, c, s = 1}) => (<group position={p} scale={s * 0.55}><S p={[0, 0.8, 0]} r={1.1} c={c} s={[1, 0.8, 1]} rug={0.95} /><S p={[0, 1.55, 0]} r={0.5} c={plusFonce(c, 0.9)} s={[1, 0.3, 1]} /></group>);
export const Panier: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.55}>
	<C p={[0, 0.9, 0]} r={0.95} rb={0.8} h={1.8} c="#c99b68" n={14} rug={0.95} />{[0.4, 0.9, 1.4].map((y) => <C key={y} p={[0, y, 0]} r={0.95 - (1.8 - y - 0.9) * 0.08 + 0.02} h={0.08} c="#a87a46" n={14} />)}
	<S p={[0, 1.85, 0.1]} r={0.7} c="#4fb3ff" s={[1.1, 0.6, 1]} /><S p={[0.35, 2.05, -0.1]} r={0.4} c="#ffd23a" s={[1.2, 0.5, 1]} /><R p={[-0.6, 2.0, 0.4]} s={[0.9, 0.3, 0.5]} c="#ff5d8f" a={0.12} rot={[0, 0.4, 0.6]} />
</group>);
export const Livres: React.FC<{p: V3; n?: number; rot?: number; k?: number}> = ({p, n = 4, rot = 0, k = 0}) => (<group position={p} rotation={[0, rad(rot), 0]} scale={0.62}>
	{Array.from({length: n}, (_, i) => <R key={i} p={[(rnd(i, k) - 0.5) * 0.12, 0.09 + i * 0.18, 0]} s={[1.1 - rnd(i, k + 1) * 0.2, 0.17, 0.8]} c={["#e8473c", "#4fb3ff", "#ffd23a", "#7b61e8", "#2fb5a0", "#ff9a3c"][(i + k) % 6]} a={0.03} rot={[0, (rnd(i, k + 2) - 0.5) * 0.4, 0]} />)}
</group>);
export const Mug: React.FC<{p: V3; c?: string}> = ({p, c = "#ff5d8f"}) => (<group position={p} scale={0.7}><C p={[0, 0.2, 0]} r={0.17} h={0.4} c={c} n={14} /><mesh position={[0.2, 0.2, 0]} material={mat(c, 0.6)}><torusGeometry args={[0.1, 0.03, 6, 12]} /></mesh><C p={[0, 0.38, 0]} r={0.15} h={0.03} c="#5a3a22" n={14} /></group>);
export const Vase: React.FC<{p: V3; c?: string; fleurs?: boolean; s?: number}> = ({p, c = "#4fb3ff", fleurs = true, s = 1}) => (<group position={p} scale={s * 0.55}>
	<C p={[0, 0.45, 0]} r={0.36} rb={0.28} h={0.9} c={c} n={14} rug={0.35} />
	{fleurs && Array.from({length: 7}, (_, i) => {const a = i * 0.9, x = Math.sin(a) * 0.34, z = Math.cos(a) * 0.2;
		return <group key={i}><C p={[x * 0.5, 1.3, z * 0.5]} r={0.02} h={0.9} c="#3f9f3a" n={5} rot={[z * 0.6, 0, -x * 0.6]} /><S p={[x, 1.78, z]} r={0.17} c={["#ff5d8f", "#ffd23a", "#ffffff", "#ff8a1f", "#b06cff"][i % 5]} /></group>;})}
</group>);
/** Toile d'araignée dans un angle (triangle translucide). */
export const Toile: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => (<mesh position={p} rotation={rot.map(rad) as V3} scale={s}>
	<circleGeometry args={[1.3, 3, 0]} /><meshBasicMaterial color="#e8e8ee" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} wireframe />
</mesh>);
export {Plaque, affiche};
