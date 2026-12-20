// Accessoires et écrans du « Système » (Anime Cube, série 4, 20/12/2026).
//  MasqueCorrecteur  : masque blanc lisse qui coiffe toute la tête (extraTete), fente lumineuse horizontale qui clignote comme un curseur ;
//                      `fendu` = fissure d'or (le Premier Correcteur), `rouge` = fente rouge.
//  EpeeEntrainement  : épée d'entraînement de l'académie (lame d'acier mat à bout arrondi, garde d'or, poignée blanche), même API que
//                      `EpeeFermier` (`cadre="main"` : `angle`, `roule`, `tourne` ; `cadre="lame"` : origine à la garde, lame vers +y).
//  Tartine           : tranche de pain grillé à la confiture de fraise, `mordue` 0…3 (croquées en demi-lunes) ; origine au centre, à plat
//                      dans le plan xz (face confiture vers +y) ; `cadre="main"` = tenue entre les doigts, face vers l'avant.
//  EcranTete         : écran du Système au-dessus d'une tête (Sprite : toujours face caméra, aucune orientation à calculer), dessiné en
//                      code. `l1` (classe), `l2` (niveau), `etat` : "bleu" | "or" | "rouge" (ERREUR qui grésille) | "blanc" (vide) |
//                      "curseur" (pas d'écran : un curseur qui clignote, au-dessus des Correcteurs) ; `t` = temps (grésillement,
//                      clignotement) ; `glitch` 0…1 = force du grésillement (défaut 1 pour rouge, 0 sinon) ; `s` = échelle (1 = 2,4 de large).
//                      À placer dans le repère du monde au-dessus de la tête : `posEcran(pos, taille)`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- couleurs du Système
export const SYS = {
	bleu: "#38d6ff", bleuF: "#0a2a4a", or: "#ffcf4a", orF: "#3a2a08", rouge: "#ff2a3a", rougeF: "#3a0610", blanc: "#f4f8ff", vert: "#4cff9a",
};

// ---------------------------------------------------------------- masque des Correcteurs
export const MasqueCorrecteur: React.FC<{t?: number; fendu?: boolean; rouge?: boolean; allume?: number}> = ({t = 0, fendu = false, rouge = false, allume = 1}) => {
	const G = useMemo(() => ({coque: new RoundedBoxGeometry(1.3, 1.34, 1.3, 6, 0.52)}), []);
	const M = useMemo(() => ({
		blanc: new THREE.MeshStandardMaterial({color: "#f6f7fa", roughness: 0.18, metalness: 0.05}),
		fente: new THREE.MeshBasicMaterial({color: "#05070a"}),
		or: new THREE.MeshStandardMaterial({color: "#e2b444", roughness: 0.3, metalness: 0.6, emissive: "#6a4a10", emissiveIntensity: 0.6}),
	}), []);
	// clignotement de curseur : allumée 0,6 s, éteinte 0,25 s (créneau adouci)
	const ph = (t * 1.18) % 1, on = ph < 0.7 ? 1 : 0.15;
	const lum = new THREE.Color(rouge ? SYS.rouge : "#bff4ff").multiplyScalar((0.6 + 3.2 * on) * allume);
	return (<group>
		<mesh geometry={G.coque} material={M.blanc} position={[0, 0.02, 0]} castShadow receiveShadow />
		{/* fente : creux noir puis trait lumineux */}
		<mesh material={M.fente} position={[0, 0.1, 0.662]} scale={[0.86, 0.085, 0.02]}><boxGeometry /></mesh>
		<mesh position={[0, 0.1, 0.672]} scale={[0.8, 0.04, 0.01]}><boxGeometry /><meshBasicMaterial color={lum} toneMapped={false} /></mesh>
		{fendu && <group position={[0.18, 0.1, 0.664]}>
			{[[0, 0.28, -14, 0.32], [0.05, -0.02, 22, 0.3], [-0.03, -0.3, -18, 0.34]].map(([x, y, a, l], i) => <mesh key={i} material={M.or} position={[x, y, 0]} rotation={[0, 0, rad(a)]} scale={[0.035, l, 0.02]}><boxGeometry /></mesh>)}
		</group>}
	</group>);
};

// ---------------------------------------------------------------- épée d'entraînement de l'académie
export const EpeeEntrainement: React.FC<{cadre?: "main" | "lame"; angle?: number; roule?: number; tourne?: number; long?: number; lueur?: number}> = ({cadre = "main", angle = 25, roule = 0, tourne = 0, long = 1, lueur = 0}) => {
	const M = useMemo(() => ({
		acier: new THREE.MeshStandardMaterial({color: "#b8c0cc", roughness: 0.38, metalness: 0.55, flatShading: true}),
		or: new THREE.MeshStandardMaterial({color: "#e2b444", roughness: 0.3, metalness: 0.6}),
		blanc: new THREE.MeshStandardMaterial({color: "#eef0f4", roughness: 0.7}),
	}), []);
	const L = 3.3;
	const corps = (
		<group scale={long}>
			<mesh material={M.acier} position={[0, L / 2 + 0.05, 0]} castShadow><boxGeometry args={[0.26, L, 0.07]} /></mesh>
			<mesh material={M.acier} position={[0, L + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.07, 10, 1, false, 0, Math.PI]} /></mesh>
			<mesh material={M.acier} position={[0, L / 2 + 0.05, 0.04]} scale={[0.03, L * 0.92, 0.01]}><boxGeometry /></mesh>
			{lueur > 0 && <mesh position={[0, L / 2 + 0.05, 0]} scale={[0.34, L * 1.04, 0.1]}><boxGeometry /><meshBasicMaterial color={new THREE.Color(SYS.or).multiplyScalar(1 + 2 * lueur)} transparent opacity={0.35 * lueur} toneMapped={false} depthWrite={false} /></mesh>}
			<mesh material={M.or} position={[0, -0.02, 0]} castShadow><boxGeometry args={[1.0, 0.13, 0.2]} /></mesh>
			<mesh material={M.blanc} position={[0, -0.5, 0]} castShadow><cylinderGeometry args={[0.09, 0.1, 0.82, 8]} /></mesh>
			<mesh material={M.or} position={[0, -0.98, 0]}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
		</group>
	);
	if (cadre === "lame") return corps;
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.5 * long, 0]}>{corps}</group></group></group></group>;
};

// ---------------------------------------------------------------- deux doigts tendus (la main R6 n'a pas de doigts)
/** Index et majeur tendus au bout du bloc de la main (`extraMainD` / `extraMainG`, repère de `objetD`) : deux petits doigts arrondis
 *  couleur peau, écartés de `ecart`, le long du prolongement de l'avant-bras. Pour le plan de la lame bloquée entre les deux. */
export const DeuxDoigts: React.FC<{peau?: string; ecart?: number}> = ({peau = "#fcdfd0", ecart = 0.2}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: peau, roughness: 0.65}), [peau]);
	const g = useMemo(() => new RoundedBoxGeometry(0.17, 0.46, 0.2, 3, 0.07), []);
	return (<group position={[0, -0.32, 0.18]}>
		{[-1, 1].map((k) => <mesh key={k} geometry={g} material={m} position={[k * ecart * 0.5, -0.2, 0]} rotation={[0, 0, k * -0.06]} castShadow />)}
	</group>);
};

// ---------------------------------------------------------------- tartine
const texTartine = (mordue: number) => {
	const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
	g.clearRect(0, 0, 256, 256);
	// croûte dorée, mie grillée, confiture rouge brillante
	const forme = () => {g.beginPath(); g.moveTo(28, 228); g.lineTo(28, 92); g.bezierCurveTo(28, 20, 228, 20, 228, 92); g.lineTo(228, 228); g.closePath();};
	g.fillStyle = "#b8742e"; forme(); g.fill();
	g.save(); g.translate(128, 132); g.scale(0.86, 0.86); g.translate(-128, -132); g.fillStyle = "#e2b072"; forme(); g.fill(); g.restore();
	g.fillStyle = "#c8243a"; g.beginPath(); g.ellipse(128, 136, 74, 66, 0, 0, 7); g.fill();
	g.fillStyle = "#e84a5a"; for (const [x, y, r] of [[104, 118, 14], [150, 150, 10], [120, 166, 8]]) {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();}
	g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(108, 112, 14, 6, -0.5, 0, 7); g.fill();
	// morsures : demi-lunes découpées en haut à droite
	g.globalCompositeOperation = "destination-out";
	for (let i = 0; i < mordue; i++) {const a = -0.9 + i * 0.55; g.beginPath(); g.arc(128 + Math.cos(a) * 118, 120 + Math.sin(a) * 118, 40, 0, 7); g.fill();}
	g.globalCompositeOperation = "source-over";
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
export const Tartine: React.FC<{mordue?: number; cadre?: "libre" | "main"; s?: number}> = ({mordue = 0, cadre = "libre", s = 1}) => {
	const M = useMemo(() => {
		const map = texTartine(mordue);
		return {face: new THREE.MeshStandardMaterial({map, transparent: true, alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide}),
			tranche: new THREE.MeshStandardMaterial({map, transparent: true, alphaTest: 0.5, roughness: 0.8, color: "#c8864a", side: THREE.DoubleSide})};
	}, [mordue]);
	// pain = deux faces planes + une épaisseur suggérée (troisième plan décalé, teinte croûte)
	const pain = (<group scale={s}>
		<mesh material={M.face} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}><planeGeometry args={[0.9, 0.9]} /></mesh>
		{[0.0, 0.02, 0.04].map((y) => <mesh key={y} material={M.tranche} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}><planeGeometry args={[0.9, 0.9]} /></mesh>)}
	</group>);
	if (cadre === "libre") return pain;
	// tenue : la face confiture vers l'avant (+z de la main), un coin dans la paume
	return <group position={[0, -0.25, 0.35]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>{pain}</group>;
};

// ---------------------------------------------------------------- écran au-dessus des têtes
export type EtatEcran = "bleu" | "or" | "rouge" | "blanc" | "curseur";
const W = 512, H = 200;
/** Dessine l'écran (cadre néon à coins, fond translucide, deux lignes de texte) ; `glitch` décale des tranches et sépare le rouge. */
export const dessineEcran = (g: CanvasRenderingContext2D, l1: string, l2: string, etat: EtatEcran, glitch: number, graine: number) => {
	g.clearRect(0, 0, W, H);
	const coul = etat === "or" ? SYS.or : etat === "rouge" ? SYS.rouge : etat === "blanc" ? SYS.blanc : SYS.bleu;
	const fondC = etat === "or" ? "rgba(58,42,8,0.62)" : etat === "rouge" ? "rgba(58,6,16,0.66)" : etat === "blanc" ? "rgba(240,246,255,0.5)" : "rgba(6,28,54,0.62)";
	if (etat === "curseur") {
		g.fillStyle = SYS.blanc; g.fillRect(W / 2 - 12, 40, 24, 120); return;
	}
	const m = 16;
	g.fillStyle = fondC; g.beginPath(); g.roundRect(m, m, W - 2 * m, H - 2 * m, 14); g.fill();
	g.strokeStyle = coul; g.lineWidth = 4; g.beginPath(); g.roundRect(m, m, W - 2 * m, H - 2 * m, 14); g.stroke();
	// coins renforcés
	g.lineWidth = 9; const c = 34;
	for (const [x, y, dx, dy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {g.beginPath(); g.moveTo(x, y + dy * c); g.lineTo(x, y); g.lineTo(x + dx * c, y); g.stroke();}
	// lignes de balayage
	g.fillStyle = "rgba(255,255,255,0.05)"; for (let y = m; y < H - m; y += 6) g.fillRect(m, y, W - 2 * m, 2);
	g.textAlign = "center"; g.textBaseline = "middle";
	const ecrire = (dx: number, couleur: string) => {
		g.fillStyle = couleur;
		if (l2) {g.font = "900 46px Outfit, Arial"; g.fillText(l1, W / 2 + dx, 76); g.font = "900 58px Outfit, Arial"; g.fillText(l2, W / 2 + dx, 134);}
		else {g.font = "900 78px Outfit, Arial"; g.fillText(l1, W / 2 + dx, H / 2 + 4);}
	};
	if (glitch > 0) {ecrire(-6 * glitch, "rgba(255,40,60,0.85)"); ecrire(6 * glitch, "rgba(60,220,255,0.7)");}
	ecrire(0, etat === "blanc" ? "#9aa8c0" : "#ffffff");
	// grésillement : tranches horizontales déplacées
	if (glitch > 0) {
		let r = graine * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
		const n = Math.round(3 + 5 * glitch);
		for (let i = 0; i < n; i++) {
			const y = Math.floor(rnd() * (H - 30)), h = 6 + Math.floor(rnd() * 22), dx = Math.round((rnd() - 0.5) * 70 * glitch);
			const img = g.getImageData(0, y, W, h); g.clearRect(0, y, W, h); g.putImageData(img, dx, y);
		}
		g.fillStyle = `rgba(255,42,58,${0.25 * glitch})`; g.fillRect(m, Math.floor(rnd() * H), W - 2 * m, 4);
	}
};
const cacheEcran = new Map<string, THREE.CanvasTexture>();
const texEcran = (l1: string, l2: string, etat: EtatEcran, glitch: number, graine: number) => {
	const cle = `${l1}|${l2}|${etat}|${glitch.toFixed(2)}|${graine}`;
	let t = cacheEcran.get(cle);
	if (!t) {
		if (cacheEcran.size > 400) {for (const v of cacheEcran.values()) v.dispose(); cacheEcran.clear();}
		const c = document.createElement("canvas"); c.width = W; c.height = H;
		dessineEcran(c.getContext("2d", {willReadFrequently: true})!, l1, l2, etat, glitch, graine);
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cacheEcran.set(cle, t);
	}
	return t;
};
/** Position de l'écran au-dessus d'un personnage posé en `pos` (taille `taille`). */
export const posEcran = (pos: V3, taille = 1, haut = 0.95): V3 => [pos[0], pos[1] + (5.35 + haut) * taille, pos[2]];
export const EcranTete: React.FC<{p: V3; l1: string; l2?: string; etat?: EtatEcran; t?: number; glitch?: number; s?: number; lumiere?: number; opacite?: number}> = ({p, l1, l2 = "", etat = "bleu", t = 0, glitch, s = 1, lumiere = 1.6, opacite = 1}) => {
	const gl = glitch ?? (etat === "rouge" ? 1 : 0);
	// grésillement : nouvelle découpe 12 fois par seconde ; par moments un sursaut plus fort
	const pas = Math.floor(t * 12), sursaut = gl > 0 && (pas % 17 === 3 || pas % 23 === 7) ? 1.6 : 1;
	const g2 = gl > 0 ? Math.min(1.6, gl * sursaut * (0.7 + 0.3 * ((pas * 37) % 7) / 6)) : 0;
	// curseur : clignote (allumé 0,6 s, éteint 0,25 s)
	const visible = etat !== "curseur" || (t * 1.18) % 1 < 0.7;
	const map = texEcran(l1, l2, etat, Math.round(g2 * 4) / 4, gl > 0 ? pas % 24 : 0);
	const mat = useMemo(() => new THREE.SpriteMaterial({transparent: true, depthWrite: false, toneMapped: false}), []);
	mat.map = map; mat.color.setScalar(lumiere); mat.opacity = visible ? opacite : 0; mat.needsUpdate = true;
	const larg = 2.4 * s;
	return <sprite position={p} scale={[larg, larg * H / W, 1]} material={mat} renderOrder={20} />;
};
