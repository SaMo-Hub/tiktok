// Accessoires et objets propres à « La maison la plus haute » (v19, ville-absurde, 22/12/2026). Génériques (coupe, échelle, cabine,
// dinosaure, porte-clés) : `bibliotheque/three/objets/` (`ObjetsHauteur`, `Dinosaure`). Ici : lunettes noires et oreillette du vigile,
// montre dorée et sac à dos de Sami, la clé en or (porte-clés dinosaure), l'écran géant du hall (portrait de Léo peint une fois).
// Emplacements Perso4 : `extraTete` (centre de la tête, visage vers +z, yeux à y ≈ −0,08), `extraBuste` (torse x ±1, y 0…2, z ±0,5),
// `extraMainD/G` (repère de la main, doigts vers −y). Tout en cache : aucun `new …Geometry/Material/Texture` dans un rendu.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import {IMAGES_VISAGE, visage} from "./Visage4";
import {LEO} from "./TroupeVille";
import {PorteClesDino, Dinosaure} from "../../../../bibliotheque/three/objets/Dinosaure";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.04) => {const k = `${w},${h},${d},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {const k = c + JSON.stringify(o); let m = cacheM.get(k); if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: 0.5, ...o}); cacheM.set(k, m);} return m;};
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheTex.set(cle, t);}
	return t;
};
const OR = () => mat("#e8b838", {metalness: 0.85, roughness: 0.26, clearcoat: 0.6});

// ================================================================ le vigile : lunettes noires, oreillette
/** Lunettes de soleil noires, SUR les yeux (extraTete) : deux verres carrés arrondis noir brillant à reflet, pont, branches jusqu'aux oreilles. Yeux à y ≈ −0,08 dans ce repère. */
/** Reflet dans un verre de lunettes (14b) : ciel pâle en haut, une petite silhouette de Léo (tête, sweat gris, pièce bleue au coude, jean) ; texture peinte une seule fois. `k` ±1 = côté (le reflet est décalé). */
const texReflet = (k: number) => toile("reflet-leo-" + k, 264, 136, (g) => {
	g.clearRect(0, 0, 264, 136);
	const d = g.createLinearGradient(0, 0, 0, 136); d.addColorStop(0, "rgba(150,196,255,0.42)"); d.addColorStop(1, "rgba(220,236,255,0.12)"); g.fillStyle = d; g.fillRect(0, 0, 264, 136);
	const x = 132 + k * 14, y0 = 14;
	g.fillStyle = "rgba(60,40,28,0.95)"; g.fillRect(x - 11, y0, 22, 10);                 // cheveux
	g.fillStyle = "rgba(226,174,132,0.95)"; g.fillRect(x - 10, y0 + 8, 20, 17);           // visage
	g.fillStyle = "rgba(169,175,184,0.95)"; g.fillRect(x - 17, y0 + 26, 34, 38);         // sweat gris
	g.fillStyle = "rgba(60,110,200,0.95)"; g.fillRect(x - 20, y0 + 40, 8, 8);            // pièce bleue
	g.fillStyle = "rgba(50,80,140,0.95)"; g.fillRect(x - 14, y0 + 64, 12, 46); g.fillRect(x + 2, y0 + 64, 12, 46); // jean
	g.fillStyle = "rgba(240,240,240,0.95)"; g.fillRect(x - 15, y0 + 108, 14, 7); g.fillRect(x + 1, y0 + 108, 14, 7);
	g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(12, 0); g.lineTo(60, 0); g.lineTo(20, 136); g.lineTo(0, 136); g.closePath(); g.fill();
});
const matReflet = (k: number) => {const c = "mr" + k; let m = cacheM.get(c); if (!m) {m = new THREE.MeshBasicMaterial({map: texReflet(k), transparent: true, depthWrite: false, toneMapped: false}); cacheM.set(c, m);} return m;};
export const LunettesNoires: React.FC<{y?: number; ecart?: number; l?: number; h?: number; leo?: boolean}> = ({y = -0.06, ecart = 0.31, l = 0.66, h = 0.34, leo = false}) => {
	const noir = mat("#08080b", {roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.2}), monture = mat("#15151a", {roughness: 0.3}), reflet = useMemo(() => new THREE.MeshBasicMaterial({color: "#9aa6c0", transparent: true, opacity: 0.55, depthWrite: false}), []);
	return (<group>
		{[-1, 1].map((k) => {
			const x = k * ecart, z = 0.645;
			return (<group key={k} position={[x, y, z]} rotation={[0, k * rad(7), 0]}>
				<mesh geometry={rbox(l + 0.04, h + 0.04, 0.05, 0.05)} material={monture} />
				<mesh geometry={rbox(l, h, 0.07, 0.05)} material={noir} position={[0, 0, 0.01]} />
				{leo && <mesh material={matReflet(k)} position={[0, 0, 0.0475]}><planeGeometry args={[l * 0.94, h * 0.9]} /></mesh>}
				<mesh material={reflet} position={[-k * 0.1, 0.05, 0.05]} rotation={[0, 0, rad(-18)]}><planeGeometry args={[0.2, 0.04]} /></mesh>
				<mesh geometry={rbox(0.035, 0.045, 0.62, 0.01)} material={monture} position={[k * (l / 2 + 0.01), 0.08, -0.33]} rotation={[0, k * rad(-3), 0]} />
			</group>);
		})}
		<mesh geometry={rbox(0.14, 0.05, 0.05, 0.02)} material={monture} position={[0, y + 0.05, 0.665]} />
	</group>);
};
/** Oreillette de garde du corps (extraTete) : petit écouteur noir dans l'oreille côté `cote` et fil spiralé qui descend vers le col. */
export const Oreillette: React.FC<{cote?: 1 | -1}> = ({cote = 1}) => {
	const noir = mat("#101014", {roughness: 0.4}), fil = mat("#d9d2c2", {roughness: 0.6});
	return (<group>
		<mesh geometry={rbox(0.07, 0.15, 0.12, 0.03)} material={noir} position={[cote * 0.63, -0.1, 0.02]} />
		<mesh geometry={rbox(0.014, 0.62, 0.014, 0.005)} material={fil} position={[cote * 0.655, -0.5, -0.04]} rotation={[0, 0, cote * 0.05]} />
	</group>);
};

// ================================================================ Sami : montre dorée, sac à dos
/** Montre dorée au poignet (extraMainG de Sami, repère de la main, doigts vers −y) : bracelet doré qui fait le tour, boîtier carré à cadran crème sur le dessus de la main (côté +x pour la main gauche). */
export const MontreDoree: React.FC<{cote?: 1 | -1; y?: number}> = ({cote = 1, y = 0.4}) => {
	const or = mat("#ffd24a", {roughness: 0.3, metalness: 0.1}), cadran = mat("#fbf6e2", {roughness: 0.3});
	return (<group position={[0, y, 0]}>
		<mesh geometry={rbox(1.06, 0.1, 1.06, 0.03)} material={or} />
		<mesh geometry={rbox(0.1, 0.26, 0.3, 0.03)} material={or} position={[cote * 0.55, 0, 0]} />
		<mesh geometry={rbox(0.03, 0.2, 0.22, 0.02)} material={cadran} position={[cote * 0.61, 0, 0]} />
		<mesh material={mat("#2a2418")} position={[cote * 0.627, 0.012, 0.0]}><boxGeometry args={[0.012, 0.07, 0.01]} /></mesh>
		<mesh material={mat("#2a2418")} position={[cote * 0.627, 0.0, 0.03]}><boxGeometry args={[0.012, 0.01, 0.05]} /></mesh>
	</group>);
};
/** Petit sac à dos de Sami (extraBuste) : bleu roi à poche avant et bretelles, avec le PORTE-CLÉS DINOSAURE vert accroché à la tirette de la poche, sur le côté, bien visible de dos et de trois quarts. */
export const SacADosSami: React.FC<{c?: string; dino?: boolean}> = ({c = "#2f5fc8", dino = true}) => {
	const m = mat4(c, 0.55), f = mat4("#244c9e", 0.6), s = mat4("#1c2c52", 0.8), or = OR();
	return (<group>
		<mesh geometry={rbox(1.5, 1.7, 0.62, 0.18)} material={m} position={[0, 1.0, -0.84]} castShadow />
		<mesh geometry={rbox(1.2, 0.8, 0.26, 0.1)} material={f} position={[0, 0.62, -1.2]} castShadow />
		<mesh geometry={rbox(0.5, 0.07, 0.1, 0.02)} material={or} position={[0, 1.12, -1.34]} />
		{[-1, 1].map((k) => <mesh key={k} geometry={rbox(0.2, 0.08, 0.98, 0.02)} material={s} position={[k * 0.45, 1.9, -0.18]} />)}
		{[-1, 1].map((k) => <mesh key={k} geometry={rbox(0.2, 1.7, 0.06, 0.02)} material={s} position={[k * 0.45, 1.05, 0.54]} />)}
		{[-1, 1].map((k) => <mesh key={k} geometry={rbox(0.2, 0.08, 0.6, 0.02)} material={s} position={[k * 0.45, 0.2, -0.18]} />)}
		{dino && <group position={[0.72, 0.98, -1.36]} rotation={[0, Math.PI - rad(25), 0]}><PorteClesDino s={1.05} balance={rad(6)} /></group>}
	</group>);
};

// ================================================================ la clé en or
const cleCorps = (s: number, reflet: number, dino: boolean) => {
	const or = OR();
	return (<group scale={s}>
		{/* tige le long de +y, panneton à dents en haut, anneau (poignée) en bas */}
		<mesh geometry={rbox(0.13, 1.25, 0.1, 0.03)} material={or} position={[0, 0.62, 0]} castShadow />
		{/* (22/12, v2) panneton de clé classique : plaque au bout de la tige, TROIS dents de longueurs différentes sur son bord bas (la v1 en double croix se lisait comme une croix) */}
		<mesh geometry={rbox(0.36, 0.18, 0.1, 0.02)} material={or} position={[0.2, 1.16, 0]} castShadow />
		{[[0.12, 0.2], [0.235, 0.1], [0.35, 0.22]].map(([x, h], i) => <mesh key={i} geometry={rbox(0.08, h, 0.1, 0.015)} material={or} position={[x, 1.07 - h / 2, 0]} castShadow />)}
		<mesh material={or} position={[0, -0.28, 0]} castShadow><torusGeometry args={[0.28, 0.065, 10, 28]} /></mesh>
		<mesh geometry={rbox(0.2, 0.14, 0.1, 0.03)} material={or} position={[0, 0.02, 0]} />
		{/* reflet qui traverse la clé */}
		{reflet > 0 && <mesh position={[0, -0.4 + reflet * 1.9, 0.056]} rotation={[0, 0, rad(20)]}><planeGeometry args={[0.5, 0.07]} /><meshBasicMaterial color="#fffbe8" transparent opacity={0.8 * Math.sin(Math.PI * cl(reflet))} depthWrite={false} toneMapped={false} /></mesh>}
		{dino && <group position={[0, -0.56, 0]}><PorteClesDino s={0.55} /></group>}
	</group>);
};
const enMain = (angle: number, roule: number, tourne: number, decal: number) => new THREE.Matrix4().makeRotationY(rad(tourne)).multiply(new THREE.Matrix4().makeRotationX(rad(90 + angle))).multiply(new THREE.Matrix4().makeRotationY(rad(roule))).multiply(new THREE.Matrix4().makeTranslation(0, decal, 0));
/** Clé en or de l'histoire : tige à panneton, anneau rond, PORTE-CLÉS DINOSAURE vert pendu au bas de l'anneau ; ~2 de long (clé 1,25 + porte-clés) × `s` (1,4) ; `cadre` "main" (objetD/objetG : tige entre les doigts, anneau et dinosaure qui pendent ; angle 0 = tige vers l'avant quand l'avant-bras est horizontal), "objet" (debout, `p`, `r`), "sol" (posée à plat sur un seuil, dinosaure couché à côté ; origine au milieu de la tige, repère : tige vers −z) ; `reflet` 0…1 = éclat qui traverse la clé ; `dino` false = sans porte-clés */
export const CleOr: React.FC<{cadre?: "main" | "objet" | "sol"; angle?: number; roule?: number; tourne?: number; s?: number; reflet?: number; dino?: boolean; p?: V3; r?: V3}> =
({cadre = "main", angle = 0, roule = 0, tourne = 0, s: sp, reflet = 0, dino = true, p = [0, 0, 0], r = [0, 0, 0]}) => {
	const s = sp ?? (cadre === "main" ? 0.6 : 0.95);   // PETITE clé en main (~0,9 de long ≈ une main), un peu plus grande posée ou debout
	const corps = cleCorps(s, reflet, dino);
	if (cadre === "objet") return <group position={p} rotation={r}>{corps}</group>;
	if (cadre === "sol") return <group position={[p[0], p[1] + 0.07 * s, p[2]]} rotation={[-Math.PI / 2, 0, r[1]]}><group rotation={[0, 0, r[2]]}>{corps}</group></group>;
	return <group matrixAutoUpdate={false} matrix={enMain(angle, roule, tourne, 0.12 * s)}>{corps}</group>;
};

// ================================================================ l'écran géant du hall
const MOTS = ["#f6f6ff"];
const nuanceC = (c: string) => {const n = parseInt(c.slice(1), 16); const f = (v: number) => Math.min(255, Math.round(v * 1.22)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;};
const portraitLeo = () => toile("mh-portrait-leo-" + (IMAGES_VISAGE["tete-leo-1"] ? 1 : 0), 512, 640, (g) => {
	// portrait « scan » de Léo : tête de face (visage de la tête t4), cheveux, épaules, fond bleu nuit ; peint une seule fois
	const f = g.createLinearGradient(0, 0, 0, 640); f.addColorStop(0, "#142a52"); f.addColorStop(1, "#0a1630"); g.fillStyle = f; g.fillRect(0, 0, 512, 640);
	g.fillStyle = "#aab2bc"; g.beginPath(); g.moveTo(60, 640); g.quadraticCurveTo(70, 520, 190, 500); g.lineTo(322, 500); g.quadraticCurveTo(442, 520, 452, 640); g.closePath(); g.fill();   // épaules (sweat)
	g.fillStyle = "#e6b88f"; g.fillRect(212, 430, 88, 90);                                                                                                                           // cou
	g.fillStyle = "#f2c9a4"; g.beginPath(); g.roundRect(96, 110, 320, 360, [120, 120, 150, 150]); g.fill();                                                                         // tête
	if (IMAGES_VISAGE["tete-leo-1"]) {const v = visage({image: "tete-leo-1", yeuxY: LEO.visageYeuxY, boucheY: LEO.visageBoucheY, peau: LEO.peau, iris: LEO.iris, expr: "neutre", t: 0, graine: 3, ouverts: true}).map.image as CanvasImageSource; const W = (v as HTMLCanvasElement).width, H = (v as HTMLCanvasElement).height; g.drawImage(v, W * 0.355, H * 0.04, W * 0.29, H * 0.94, 96, 120, 320, 345);}
	// cheveux bruns bouclés de Léo : nuage de boucles (même couleur que la tête t4), front dégagé sur le milieu
	const al = (() => {let a = 77; return () => {a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296;};})();
	const cc = LEO.cheveux as string;
	for (const [cx, cy, rr] of [[256, 96, 120], [150, 130, 70], [362, 130, 70], [100, 220, 56], [412, 220, 56], [200, 70, 70], [312, 70, 70]] as number[][]) {g.fillStyle = cc; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();}
	for (let i = 0; i < 46; i++) {const a = Math.PI * (1.0 + al() * 1.0), rx = 150 + al() * 36, cx = 256 + Math.cos(a) * rx, cy = 190 + Math.sin(a) * (rx * 0.95), rr = 24 + al() * 20; g.fillStyle = al() < 0.5 ? cc : nuanceC(cc); g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();}
	g.fillStyle = cc; g.beginPath(); g.moveTo(112, 190); g.quadraticCurveTo(160, 150, 256, 170); g.quadraticCurveTo(352, 150, 400, 190); g.lineTo(404, 120); g.lineTo(108, 120); g.closePath(); g.fill();
	for (const [cx, cy, rr] of [[130, 200, 22], [382, 200, 22], [190, 168, 24], [322, 168, 24], [256, 160, 26]] as number[][]) {g.fillStyle = cc; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();}
	g.fillStyle = "rgba(60,150,255,0.18)"; g.fillRect(0, 0, 512, 640);                                                                                                                // teinte du scan
	g.strokeStyle = "rgba(120,200,255,0.55)"; g.lineWidth = 3;
	for (const [x, y, sx, sy] of [[40, 40, 1, 1], [472, 40, -1, 1], [40, 600, 1, -1], [472, 600, -1, -1]] as number[][]) {g.beginPath(); g.moveTo(x, y + 50 * sy); g.lineTo(x, y); g.lineTo(x + 50 * sx, y); g.stroke();}
});
const FOND_BLEU = (g: CanvasRenderingContext2D, w: number, h: number) => {const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, "#0c2a66"); f.addColorStop(1, "#14407f"); g.fillStyle = f; g.fillRect(0, 0, w, h);};
const texEcran = (etat: "eteint" | "allume" | "visage" | "alerte", w = 1280, h = 720, k = 0) => toile(`mh-ecran-${etat}-${k}-${IMAGES_VISAGE["tete-leo-1"] ? 1 : 0}`, w, h, (g) => {
	if (etat === "eteint") {const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, "#0a0c12"); f.addColorStop(0.5, "#161b26"); f.addColorStop(1, "#080a10"); g.fillStyle = f; g.fillRect(0, 0, w, h); return;}
	if (etat === "allume") {
		// neige bleue puis interface : un tirage de grains par `k` (4 variantes tirées en boucle), grille et anneaux au centre
		FOND_BLEU(g, w, h);
		const r = (() => {let a = 1234 + k * 977; return () => {a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296;};})();
		for (let i = 0; i < 5200; i++) {g.fillStyle = `rgba(${150 + r() * 105 | 0},${190 + r() * 65 | 0},255,${0.15 + r() * 0.5})`; g.fillRect(r() * w, r() * h, 3 + r() * 16, 2 + r() * 3);}
		g.strokeStyle = "rgba(140,210,255,0.8)"; g.lineWidth = 6; for (const rr of [90, 170, 250]) {g.beginPath(); g.arc(w / 2, h / 2, rr, 0, 7); g.stroke();}
		g.fillStyle = "rgba(170,230,255,0.9)"; g.font = "bold 54px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RECHERCHE EN COURS", w / 2, h * 0.88);
		return;
	}
	if (etat === "visage") {
		FOND_BLEU(g, w, h);
		g.strokeStyle = "rgba(120,200,255,0.18)"; g.lineWidth = 2; for (let x = 0; x < w; x += 64) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();} for (let y = 0; y < h; y += 64) {g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();}
		const p = portraitLeo().image as HTMLCanvasElement; g.drawImage(p, w / 2 - 218, 14, 436, 545);
		g.fillStyle = "rgba(6,14,36,0.92)"; g.fillRect(0, h - 140, w, 112); g.strokeStyle = "#6fd0ff"; g.lineWidth = 5; g.strokeRect(10, h - 140, w - 20, 112);
		g.fillStyle = MOTS[0]; g.font = "bold 62px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NOUVEAU PROPRIÉTAIRE IDENTIFIÉ", w / 2, h - 84);
		g.fillStyle = "#79e8a8"; g.beginPath(); g.arc(56, 56, 16, 0, 7); g.fill(); g.fillStyle = "#e8f6ff"; g.font = "bold 30px Outfit, sans-serif"; g.textAlign = "left"; g.fillText("CORRESPONDANCE 100 %", 84, 58);
		return;
	}
	// alerte : fond rouge, bandes, « ATTENTION »
	const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#b01218"); f.addColorStop(1, "#6a0a10"); g.fillStyle = f; g.fillRect(0, 0, w, h);
	g.fillStyle = "#ffd21f"; for (let x = -h; x < w + h; x += 90) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 45, 0); g.lineTo(x + 45 - 60, 60); g.lineTo(x - 60, 60); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, h); g.lineTo(x + 45, h); g.lineTo(x + 45 - 60, h - 60); g.lineTo(x - 60, h - 60); g.closePath(); g.fill();}
	g.fillStyle = "#fff4f0"; g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2 + 120, 330); g.lineTo(w / 2 - 120, 330); g.closePath(); g.fill();
	g.fillStyle = "#c81620"; g.fillRect(w / 2 - 12, 190, 24, 80); g.fillRect(w / 2 - 12, 288, 24, 24);
	g.fillStyle = "#ffffff"; g.font = "bold 150px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ATTENTION", w / 2, h * 0.68);
});
/** Image des écrans de façade (27a) : portrait de Léo (scan) sur fond bleu, 16:9, en cache. */
export const texEcranFacade = () => toile("mh-ecran-facade-" + (IMAGES_VISAGE["tete-leo-1"] ? 1 : 0), 1280, 720, (g) => {
	FOND_BLEU(g, 1280, 720);
	g.strokeStyle = "rgba(120,200,255,0.18)"; g.lineWidth = 2; for (let x = 0; x < 1280; x += 64) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 720); g.stroke();}
	g.drawImage(portraitLeo().image as HTMLCanvasElement, 352, 0, 576, 720);
	g.fillStyle = "#e8f6ff"; g.font = "bold 60px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
	g.fillText("NOUVEAU", 150, 300); g.fillText("PROPRIÉTAIRE", 1090, 300); g.fillStyle = "#79e8a8"; g.fillText("100 %", 150, 400);
});
export type EtatEcran = "eteint" | "allume" | "visage" | "alerte";
/** Écran géant du hall du manoir (cadre doré sur socle noir, dalle plane tournée vers +z) : `etat` "eteint" (verre noir), "allume" (neige bleue qui crépite puis cercles de recherche : `t` en s fait tourner 4 images de neige), "visage" (portrait de Léo peint une seule fois dans une texture en cache + bandeau « NOUVEAU PROPRIÉTAIRE IDENTIFIÉ »), "alerte" (fond rouge à bandes jaunes, « ATTENTION », clignote avec `t` quand `clignote`) ; origine = milieu du bas, ~`w` × `h` (14 × 7,9) ; `lumiere` = intensité d'une vraie lumière de la couleur de l'écran devant lui (0 = aucune) */
export const EcranGeant: React.FC<{etat?: EtatEcran; t?: number; w?: number; h?: number; clignote?: boolean; lumiere?: number; p?: V3; ry?: number; couleurLum?: string}> = ({etat = "eteint", t = 0, w = 14, h = 7.9, clignote = true, lumiere = 0, p = [0, 0, 0], ry = 0, couleurLum}) => {
	const or = OR(), noir = mat("#0c0d12", {roughness: 0.4, metalness: 0.4});
	const k = etat === "allume" ? Math.floor(t * 12) % 4 : 0;
	const tex = texEcran(etat, 1280, 720, k);
	const lum = etat === "alerte" && clignote ? 0.55 + 0.45 * (Math.sin(t * 9) > -0.2 ? 1 : 0) : 1;
	const cl2 = etat === "eteint" ? 0 : lum;
	const couleur = couleurLum ?? (etat === "alerte" ? "#ff2a2a" : "#5aa8ff");
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={rbox(w + 0.7, h + 0.7, 0.4, 0.08)} material={or} position={[0, h / 2 + 0.2, -0.05]} castShadow />
			<mesh geometry={rbox(w + 0.15, h + 0.15, 0.3, 0.04)} material={noir} position={[0, h / 2 + 0.2, 0.03]} />
			<mesh position={[0, h / 2 + 0.2, 0.2]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(etat === "eteint" ? 1 : cl2 * 1.05)} /></mesh>
			<mesh geometry={rbox(w * 0.6, 0.5, 1.4, 0.06)} material={or} position={[0, 0.25, 0]} />
			{lumiere > 0 && etat !== "eteint" && <pointLight color={couleur} intensity={lumiere * cl2} distance={w * 2.2} decay={1.4} position={[0, h * 0.5, 4]} />}
		</group>
	);
};

export {PorteClesDino, Dinosaure};
