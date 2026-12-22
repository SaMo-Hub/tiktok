// Objets génériques de soirée et d'argent (kit cubique t4, nés de « Costard blanc » cb01, 21/12/2026) : mallette de billets, liasse,
// flacon de collyre, micro sur pied et micro à main, smartphone qui filme, gâteau à étages (intact, qui bascule, écrasé), sac à main,
// guirlande lumineuse, boule à facettes, arche de ballons, banderole à texte. Aucune dépendance à un fichier de chaîne : three + react.
// Unités du monde t4 (un personnage fait ~5 de haut ; les objets tenus sont un peu exagérés, comme dans le style Roblox).
// Prise en main (`cadre: "main"`, en `objetD`/`objetG` d'un Perso4) : même convention que les épées du kit : objet le long de +y dans
// son repère, `angle` 0 = perpendiculaire à l'avant-bras (vers l'avant quand le bras pend), `roule` autour de son axe, `tourne` = torsion.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		if (rep) {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);} cacheTex.set(cle, t);}
	return t;
};
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const std = (c: string, rug = 0.6, metal = 0, emissif = 0) => memoM(`so-${c}-${rug}-${metal}-${emissif}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emissif ? c : "#000000", emissiveIntensity: emissif}));
const lumi = (c: string, f = 1.6) => memoM(`so-l-${c}-${f}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(f), toneMapped: false}));
const OR = () => memoM("so-or", () => new THREE.MeshStandardMaterial({color: "#e2b04a", roughness: 0.28, metalness: 0.75, emissive: new THREE.Color("#7a5414"), emissiveIntensity: 0.35}));
const CHROME = () => memoM("so-chrome", () => new THREE.MeshStandardMaterial({color: "#dfe3ea", roughness: 0.22, metalness: 0.7, emissive: new THREE.Color("#8a8e98"), emissiveIntensity: 0.25}));
const POLICE = '"Outfit", "Arial Black", sans-serif';
const geoArrondi = new Map<string, THREE.BufferGeometry>();
const arrondi = (w: number, h: number, d: number, r = 0.04) => {const k = `${w},${h},${d},${r}`; let g = geoArrondi.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, r); geoArrondi.set(k, g);} return g;};
/** Repère « main » des objets tenus (comme les épées du kit) : rotation de `angle`, puis `decal` le long de l'objet. */
const enMain = (angle: number, roule: number, tourne: number, decal: number) => new THREE.Matrix4().makeRotationY(rad(tourne)).multiply(new THREE.Matrix4().makeRotationX(rad(90 + angle))).multiply(new THREE.Matrix4().makeRotationY(rad(roule))).multiply(new THREE.Matrix4().makeTranslation(0, decal, 0));
const Matrice: React.FC<{m: THREE.Matrix4; children: React.ReactNode}> = ({m, children}) => <group matrixAutoUpdate={false} matrix={m}>{children}</group>;

// ================================================================ billets et liasses
const texBillet = () => toile("so-billet", 512, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 512, 256); d.addColorStop(0, "#9fd0a4"); d.addColorStop(0.5, "#6fb88a"); d.addColorStop(1, "#4f9a78");
	g.fillStyle = d; g.fillRect(0, 0, 512, 256);
	g.strokeStyle = "rgba(20,70,50,0.35)"; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) {g.beginPath(); g.arc(380, 128, 20 + i * 6, 0, 7); g.stroke();}
	g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(150, 128, 70, 86, 0, 0, 7); g.fill(); // filigrane
	g.strokeStyle = "rgba(30,90,60,0.6)"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 236);
	// arche stylisée (pas un vrai billet), « 100 » et « € »
	g.fillStyle = "rgba(30,90,60,0.55)"; g.fillRect(250, 70, 18, 110); g.fillRect(320, 70, 18, 110); g.beginPath(); g.arc(294, 70, 44, Math.PI, 0); g.lineTo(338, 70); g.lineTo(320, 70); g.arc(294, 70, 26, 0, Math.PI, true); g.closePath(); g.fill();
	g.fillStyle = "#1c5a40"; g.font = `900 96px ${POLICE}`; g.textAlign = "left"; g.fillText("100", 28, 112);
	g.font = `900 54px ${POLICE}`; g.fillText("€", 430, 220); g.font = `900 40px ${POLICE}`; g.fillText("100", 24, 230);
});
const texTranche = () => toile("so-tranche", 64, 64, (g) => {
	g.fillStyle = "#e8efe2"; g.fillRect(0, 0, 64, 64);
	for (let y = 0; y < 64; y += 2) {g.fillStyle = y % 4 ? "rgba(70,130,100,0.55)" : "rgba(255,255,255,0.6)"; g.fillRect(0, y, 64, 1);}
}, [3, 1]);
const texBague = () => toile("so-bague", 128, 64, (g) => {g.fillStyle = "#f3e6c4"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#8a5a1a"; g.font = `900 30px ${POLICE}`; g.textAlign = "center"; g.fillText("10 000", 64, 42);});
const GEO_LIASSE = new THREE.BoxGeometry(0.5, 0.1, 0.26);
/** @brique objets — liasse de billets (100 €, stylisés, jamais un vrai billet) : 0,5 × 0,1 × 0,26, bague de papier crème « 10 000 » au milieu ; base en y = 0, long de x ; `bague` (bool) */
export const Liasse: React.FC<{bague?: boolean}> = ({bague = true}) => {
	const m = useMemo(() => {
		const dessus = memoM("so-liasse-dessus", () => new THREE.MeshStandardMaterial({map: texBillet(), roughness: 0.75}));
		const tranche = memoM("so-liasse-tranche", () => new THREE.MeshStandardMaterial({map: texTranche(), roughness: 0.9}));
		return [tranche, tranche, dessus, dessus, tranche, tranche];
	}, []);
	return <group>
		<mesh geometry={GEO_LIASSE} material={m} position={[0, 0.05, 0]} castShadow receiveShadow />
		{bague && <mesh material={memoM("so-bague", () => new THREE.MeshStandardMaterial({map: texBague(), roughness: 0.8}))} position={[0, 0.05, 0]}><boxGeometry args={[0.1, 0.106, 0.266]} /></mesh>}
	</group>;
};
/** Places des liasses dans le fond de la mallette (3 colonnes × 4 rangs × `couches`), légèrement de travers, en tas au milieu. */
const placesLiasses = (couches: number) => {
	const r = alea(33), P: {p: [number, number, number]; ry: number}[] = [];
	for (let c = 0; c < couches; c++) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
		const bombe = c === couches - 1 ? 0.03 * (1 - Math.abs(i - 1)) : 0;
		P.push({p: [(i - 1) * 0.5 + (r() - 0.5) * 0.03, c * 0.1 + bombe, (j - 1.5) * 0.245 + (r() - 0.5) * 0.02], ry: (r() - 0.5) * 0.08});
	}
	return P;
};

// ================================================================ mallette
const texCuir = (c: string) => toile(`so-cuir-${c}`, 256, 256, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 256);
	const r = alea(91); for (let i = 0; i < 2600; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);}
}, [2, 2]);
const texDoublure = (c: string) => toile(`so-doubl-${c}`, 256, 256, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2;
	for (let k = -256; k < 512; k += 32) {g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke();}
	g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, 0, 256, 256);
}, [3, 2]);
export type PropsMallette = {ouvert?: number; plein?: number; couches?: number; c?: string; doublure?: string; lueur?: number; cadre?: "pose" | "main"};
/** @brique objets — mallette de cuir noir à coins et serrures dorés, pleine de liasses de 100 € (`Liasse`) ; posée à plat : base en y = 0, long de x (1,6), profondeur z (1,1), charnière à -z, poignée et serrures à +z ; `ouvert` 0…1 (couvercle jusqu'à ~118°, assez bas pour voir un visage derrière, doublure capitonnée bordeaux), `plein` 0…1 (part des liasses), `couches` (2), `c`, `doublure`, `lueur` = vraie lumière verte-dorée des billets sur les visages (0 = aucune ; 2-4) ; `cadre: "main"` = portée à la main (objetD : poignée dans le poing, mallette qui pend, à plat contre la jambe), fermée */
export const Mallette: React.FC<PropsMallette> = ({ouvert = 0, plein = 1, couches = 2, c = "#17151a", doublure = "#8a1e36", lueur = 0, cadre = "pose"}) => {
	const W = 1.6, D = 1.1, H = 0.22;
	const cuir = memoM(`so-mal-cuir-${c}`, () => new THREE.MeshStandardMaterial({map: texCuir(c), roughness: 0.42, metalness: 0.05, color: "#ffffff"}));
	const doubl = memoM(`so-mal-doubl-${doublure}`, () => new THREE.MeshStandardMaterial({map: texDoublure(doublure), roughness: 0.55}));
	const liasses = useMemo(() => placesLiasses(couches), [couches]);
	const n = Math.round(liasses.length * cl(plein));
	const a = cadre === "main" ? 0 : rad(118) * cl(ouvert);
	const corps = (
		<group>
			{/* fond : coque, doublure intérieure, liasses */}
			<mesh geometry={arrondi(W, H, D, 0.05)} material={cuir} position={[0, H / 2, 0]} castShadow receiveShadow />
			<mesh material={doubl} position={[0, H - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.1, D - 0.1]} /></mesh>
			{ouvert > 0.02 && liasses.slice(0, n).map((q, i) => <group key={i} position={[q.p[0], H - 0.16 + q.p[1], q.p[2]]} rotation={[0, q.ry, 0]}><Liasse /></group>)}
			{/* coins dorés, serrures et poignée (côté +z) */}
			{[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} material={OR()} position={[sx * (W / 2 - 0.05), H / 2, sz * (D / 2 - 0.05)]}><boxGeometry args={[0.13, H + 0.02, 0.13]} /></mesh>))}
			{[-1, 1].map((s) => <group key={s} position={[s * 0.5, H - 0.02, D / 2 + 0.012]}><mesh material={OR()}><boxGeometry args={[0.16, 0.12, 0.03]} /></mesh><mesh material={std("#3a2a10", 0.5, 0.4)} position={[0, 0, 0.018]}><boxGeometry args={[0.05, 0.05, 0.01]} /></mesh></group>)}
			<group position={[0, H, D / 2 + 0.04]}>
				{[-1, 1].map((s) => <mesh key={s} material={OR()} position={[s * 0.25, 0, 0]}><boxGeometry args={[0.07, 0.07, 0.07]} /></mesh>)}
				<mesh material={cuir} position={[0, 0, 0.1]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.045, 0.42, 4, 10]} /></mesh>
			</group>
			{/* couvercle : charnière à -z, s'ouvre loin de la poignée */}
			<group position={[0, H, -D / 2]} rotation={[-a, 0, 0]}>
				<mesh geometry={arrondi(W, 0.2, D, 0.05)} material={cuir} position={[0, 0.1, D / 2]} castShadow receiveShadow />
				<mesh material={doubl} position={[0, 0.005, D / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.1, D - 0.1]} /></mesh>
				{/* sangles élastiques de la doublure */}
				{[-0.4, 0.4].map((x) => <mesh key={x} material={std("#1a0a10", 0.7)} position={[x, -0.01, D / 2]}><boxGeometry args={[0.08, 0.02, D - 0.12]} /></mesh>)}
				{[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} material={OR()} position={[sx * (W / 2 - 0.05), 0.1, D / 2 + sz * (D / 2 - 0.05)]}><boxGeometry args={[0.13, 0.22, 0.13]} /></mesh>))}
			</group>
			{lueur > 0 && ouvert > 0.3 && <pointLight position={[0, H + 0.9, 0.2]} color="#c8ffb0" intensity={lueur * ouvert} distance={6} decay={2} />}
		</group>
	);
	if (cadre === "pose") return corps;
	// à la main : poignée (0, H, D/2 + 0,14) amenée à l'origine, mallette qui pend, long d'avant en arrière, à plat contre la jambe
	// (la poignée descend de 0,3 : le poing R6 fait 1 de large et 0,3 sous la paume, la mallette doit pendre sous la main, pas dedans)
	return <group position={[0, -0.3, 0]}><group rotation={[0, Math.PI / 2, 0]}><group rotation={[-Math.PI / 2, 0, 0]}><group position={[0, -H, -(D / 2 + 0.14)]}>{corps}</group></group></group></group>;
};

// ================================================================ collyre
const texCollyre = () => toile("so-collyre", 256, 128, (g) => {
	g.fillStyle = "#f8f8fa"; g.fillRect(0, 0, 256, 128);
	g.fillStyle = "#2a7ad8"; g.fillRect(0, 18, 256, 30); g.fillStyle = "#7ac0f0"; g.fillRect(0, 48, 256, 6);
	g.fillStyle = "#ffffff"; g.font = `900 22px ${POLICE}`; g.textAlign = "center"; g.fillText("COLLYRE", 128, 41);
	g.fillStyle = "#3a4a60"; g.font = `700 14px ${POLICE}`; g.fillText("yeux secs · 10 ml", 128, 80);
	g.fillStyle = "#2a7ad8"; g.beginPath(); g.ellipse(128, 104, 18, 9, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 104, 4, 0, 7); g.fill();
});
/** @brique objets — petit flacon de collyre (plastique blanc, étiquette bleue « COLLYRE », embout effilé, bouchon bleu) ; base en y = 0, ~0,48 de haut × `s` (posé : s 0,7-1 ; tenu dans une main R6 : s ≈ 2,2, sinon il disparaît dans le poing) ; `ouvert` = sans bouchon (embout visible), `goutte` 0…1 = une goutte qui perle au bout */
export const Collyre: React.FC<{s?: number; ouvert?: boolean; goutte?: number}> = ({s = 1, ouvert = false, goutte = 0}) => {
	const etiq = memoM("so-collyre-etiq", () => new THREE.MeshStandardMaterial({map: texCollyre(), roughness: 0.45}));
	const plast = std("#f4f5f8", 0.35), bleu = std("#2a7ad8", 0.4);
	return <group scale={s}>
		{/* flacon compte-gouttes : corps souple étroit, épaule, long embout effilé, capuchon pointu */}
		<mesh material={plast} position={[0, 0.02, 0]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.04, 16]} /></mesh>
		<mesh material={[etiq, plast, plast]} position={[0, 0.17, 0]} castShadow><cylinderGeometry args={[0.09, 0.09, 0.26, 18]} /></mesh>
		<mesh material={plast} position={[0, 0.32, 0]}><cylinderGeometry args={[0.04, 0.09, 0.06, 16]} /></mesh>
		<mesh material={plast} position={[0, 0.42, 0]}><coneGeometry args={[0.035, 0.16, 12]} /></mesh>
		{!ouvert && <><mesh material={bleu} position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.045, 0.055, 0.14, 14]} /></mesh><mesh material={bleu} position={[0, 0.54, 0]}><coneGeometry args={[0.045, 0.12, 12]} /></mesh></>}
		{ouvert && goutte > 0 && <mesh material={memoM("so-goutte", () => new THREE.MeshPhysicalMaterial({color: "#dff4ff", roughness: 0.05, transmission: 0.4, transparent: true, opacity: 0.85}))} position={[0, 0.5 + 0.02 * goutte, 0]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.018 * goutte + 0.004, 10, 8]} /></mesh>}
	</group>;
};

// ================================================================ micro
const texGrille = () => toile("so-grille", 128, 128, (g) => {
	g.fillStyle = "#9aa0aa"; g.fillRect(0, 0, 128, 128);
	g.strokeStyle = "#2a2c32"; g.lineWidth = 2;
	for (let k = -128; k < 256; k += 8) {g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k + 128, 0); g.lineTo(k, 128); g.stroke();}
}, [4, 2]);
/** Le micro seul, le long de +y : manche noir (origine = milieu de la prise), grille argentée en haut. */
const MicroSeul: React.FC = () => {
	const grille = memoM("so-grille", () => new THREE.MeshStandardMaterial({map: texGrille(), roughness: 0.35, metalness: 0.55, emissive: new THREE.Color("#4a4e56"), emissiveIntensity: 0.3}));
	const noir = std("#141418", 0.35, 0.3);
	return <group>
		<mesh material={noir} position={[0, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.05, 0.62, 14]} /></mesh>
		<mesh material={CHROME()} position={[0, 0.33, 0]}><cylinderGeometry args={[0.085, 0.072, 0.08, 16]} /></mesh>
		<mesh material={grille} position={[0, 0.46, 0]} castShadow><sphereGeometry args={[0.13, 18, 14]} /></mesh>
		<mesh material={std("#26262c", 0.6)} position={[0, -0.33, 0]}><cylinderGeometry args={[0.05, 0.045, 0.06, 12]} /></mesh>
	</group>;
};
/** @brique objets — micro à main (manche noir, bague chromée, grille argentée en boule) ; `cadre: "main"` (défaut) en objetD/objetG : manche dans le poing, `angle` 0 = perpendiculaire à l'avant-bras, `roule`, `tourne` ; `s` = échelle (2,2 par défaut en main : la main R6 fait 1 de large, un micro à l'échelle réelle disparaît dans le poing) ; `cadre: "objet"` = le micro seul (échelle 1), le long de +y, origine au milieu de la prise */
export const MicroMain: React.FC<{cadre?: "main" | "objet"; angle?: number; roule?: number; tourne?: number; s?: number}> = ({cadre = "main", angle = 0, roule = 0, tourne = 0, s = 2.2}) =>
	cadre === "objet" ? <MicroSeul /> : <Matrice m={enMain(angle, roule, tourne, 0.1 * s)}><group scale={s}><MicroSeul /></group></Matrice>;
/** @brique objets — pied de micro de scène (socle rond lesté, tube chromé, serrage, pince inclinée vers +z) ; origine au sol ; `h` = hauteur de la pince (4,1 : bouche d'un personnage de taille 1 posé sur le même sol), `micro` = le micro est dans la pince (false : pris), `penche` (°, 15) */
export const MicroPied: React.FC<{h?: number; micro?: boolean; penche?: number}> = ({h = 4.1, micro = true, penche = 15}) => {
	const noir = std("#18181c", 0.4, 0.35);
	return <group>
		<mesh material={noir} position={[0, 0.05, 0]} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.55, 0.1, 24]} /></mesh>
		<mesh material={CHROME()} position={[0, h * 0.3, 0]} castShadow><cylinderGeometry args={[0.04, 0.045, h * 0.58, 10]} /></mesh>
		<mesh material={noir} position={[0, h * 0.6, 0]}><cylinderGeometry args={[0.075, 0.075, 0.14, 12]} /></mesh>
		<mesh material={CHROME()} position={[0, h * 0.78, 0]} castShadow><cylinderGeometry args={[0.03, 0.03, h * 0.36, 10]} /></mesh>
		<group position={[0, h - 0.05, 0]} rotation={[rad(penche), 0, 0]}>
			<mesh material={noir} position={[0, 0.06, 0]}><boxGeometry args={[0.16, 0.12, 0.12]} /></mesh>
			{micro && <group position={[0, 0.25, 0]}><MicroSeul /></group>}
		</group>
	</group>;
};

// ================================================================ smartphone qui filme
const texEcranFilme = (sec: number) => toile(`so-ecran-${sec}`, 256, 512, (g) => {
	// l'image filmée : scène sombre, deux projecteurs roses et violets, silhouette sur une estrade
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#1a1030"); d.addColorStop(0.6, "#3a1a48"); d.addColorStop(1, "#2a1428"); g.fillStyle = d; g.fillRect(0, 0, 256, 512);
	for (const [x, c] of [[60, "rgba(255,110,190,0.55)"], [200, "rgba(150,110,255,0.5)"]] as [number, string][]) {const r = g.createRadialGradient(x, 120, 4, x, 140, 110); r.addColorStop(0, c); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 512);}
	// estrade et personnage en costume blanc vu de face : épaules larges, bras, tête ronde, cheveux blancs en pointes, pied de micro
	g.fillStyle = "#c08a5a"; g.fillRect(0, 380, 256, 132);
	g.fillStyle = "#ece6f0"; g.beginPath(); g.moveTo(70, 380); g.lineTo(78, 240); g.quadraticCurveTo(128, 222, 178, 240); g.lineTo(186, 380); g.closePath(); g.fill();
	g.fillRect(58, 244, 22, 110); g.fillRect(176, 244, 22, 110);
	g.fillStyle = "#18161c"; g.beginPath(); g.moveTo(112, 236); g.lineTo(128, 290); g.lineTo(144, 236); g.fill();
	g.fillStyle = "#f2d6a8"; g.beginPath(); g.ellipse(128, 196, 34, 32, 0, 0, 7); g.fill();
	g.fillStyle = "#ffffff"; for (let k = -3; k <= 3; k++) {g.beginPath(); g.moveTo(128 + k * 11 - 9, 186); g.lineTo(128 + k * 12, 150 - (3 - Math.abs(k)) * 5); g.lineTo(128 + k * 11 + 9, 186); g.fill();}
	g.fillStyle = "#2a2a30"; g.fillRect(205, 230, 5, 150); g.beginPath(); g.arc(207, 226, 9, 0, 7); g.fill();
	for (let i = 0; i < 9; i++) {g.fillStyle = `rgba(20,10,30,0.9)`; g.beginPath(); g.arc(14 + i * 30, 470, 24, 0, 7); g.fill();} // têtes du public
	// interface : rond rouge d'enregistrement, minuteur, cadre de mise au point, bouton
	g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 0, 256, 40);
	g.fillStyle = "#ff2a3a"; g.beginPath(); g.arc(80, 20, 8, 0, 7); g.fill();
	g.fillStyle = "#ffffff"; g.font = `700 20px ${POLICE}`; g.textAlign = "left"; g.fillText(`00:${String(sec).padStart(2, "0")}`, 96, 28);
	g.strokeStyle = "rgba(255,220,80,0.9)"; g.lineWidth = 3; for (const [x, y, sx, sy] of [[88, 140, 1, 1], [168, 140, -1, 1], [88, 300, 1, -1], [168, 300, -1, -1]]) {g.beginPath(); g.moveTo(x, y + sy * 18); g.lineTo(x, y); g.lineTo(x + sx * 18, y); g.stroke();}
	g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 430, 256, 82);
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 470, 26, 0, 7); g.fill(); g.fillStyle = "#ff2a3a"; g.fillRect(116, 458, 24, 24);
});
/** @brique objets — smartphone qui filme (coque noire à liseré doré, trois objectifs et flash au dos, écran allumé sur l'interface d'enregistrement : point rouge, minuteur, image de la scène) ; écran vers +z, long de +y (0,46 × 0,9) ; `sec` = secondes au minuteur, `flash` = lampe du dos allumée (petite vraie lumière), `ecran` 0…1 (luminosité), `lumiere` = lueur de l'écran sur le visage (≤ 1,5) ; `cadre: "main"` = tenu (bas du téléphone dans la main, mêmes `angle`/`roule`/`tourne` que les épées ; écran vers le personnage : roule 180), `s` = échelle en main (1,7 par défaut : la main R6 fait 1 de large) */
export const SmartphoneFilme: React.FC<{sec?: number; flash?: boolean; ecran?: number; lumiere?: number; cadre?: "objet" | "main"; angle?: number; roule?: number; tourne?: number; s?: number}> = ({sec = 12, flash = false, ecran = 1, lumiere = 0, cadre = "objet", angle = 0, roule = 180, tourne = 0, s: ech = 1.7}) => {
	const s = Math.round(cl(sec, 0, 59));
	const mEcran = memoM(`so-ecran-m-${s}-${ecran.toFixed(2)}`, () => new THREE.MeshBasicMaterial({map: texEcranFilme(s), toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(0.95 * ecran)}));
	const coque = std("#141216", 0.35, 0.4);
	const tel = <group>
		<mesh geometry={arrondi(0.46, 0.9, 0.05, 0.04)} material={coque} castShadow />
		<mesh material={OR()} position={[0, 0, 0]}><boxGeometry args={[0.47, 0.91, 0.02]} /></mesh>
		<mesh material={mEcran} position={[0, 0, 0.027]}><planeGeometry args={[0.41, 0.84]} /></mesh>
		<group position={[-0.1, 0.3, -0.028]}>
			<mesh material={std("#26242a", 0.3, 0.5)}><boxGeometry args={[0.2, 0.2, 0.02]} /></mesh>
			{[[-0.045, 0.045], [-0.045, -0.045], [0.045, 0.045]].map(([x, y], i) => <mesh key={i} material={std("#05060a", 0.1, 0.8)} position={[x, y, -0.012]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.02, 14]} /></mesh>)}
			<mesh material={flash ? lumi("#fff6e0", 2.2) : std("#c8c0a0", 0.4)} position={[0.045, -0.045, -0.012]}><boxGeometry args={[0.03, 0.03, 0.01]} /></mesh>
			{flash && <pointLight position={[0.045, -0.045, -0.3]} color="#fff4e0" intensity={1.2} distance={5} decay={2} />}
		</group>
		{lumiere > 0 && <pointLight position={[0, 0, 0.5]} color="#b8a8ff" intensity={lumiere * ecran} distance={2.4} decay={2} />}
	</group>;
	return cadre === "main" ? <Matrice m={enMain(angle, roule, tourne, 0.42 * ech)}><group scale={ech}>{tel}</group></Matrice> : tel;
};

// ================================================================ gâteau à étages
const texFondant = (c: string, perles: string) => toile(`so-fondant-${c}-${perles}`, 512, 256, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 512, 256);
	const r = alea(5); for (let i = 0; i < 1200; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(180,150,160,0.06)"; g.fillRect(r() * 512, r() * 256, 2, 2);}
	// festons de perles en guirlande sur le flanc
	for (let k = 0; k < 8; k++) for (let i = 0; i <= 10; i++) {const u = i / 10, x = k * 64 + u * 64, y = 90 + 40 * Math.sin(u * Math.PI);
		const d = g.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 5); d.addColorStop(0, "#ffffff"); d.addColorStop(1, perles); g.fillStyle = d; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();}
});
const texCoulure = (c: string, fond: string) => toile(`so-coulure-${c}-${fond}`, 512, 256, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, 512, 256);
	const r = alea(9); g.fillStyle = c; g.fillRect(0, 0, 512, 40);
	for (let x = 0; x < 512; x += 22 + r() * 14) {const l = 40 + r() * 110, w = 10 + r() * 8; g.beginPath(); g.moveTo(x - w, 30); g.lineTo(x - w * 0.6, l); g.arc(x, l, w * 0.6, Math.PI, 0, true); g.lineTo(x + w, 30); g.closePath(); g.fill();}
	g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 6, 512, 6);
});
/** Tranche de gâteau : couches de génoise dorée, crème blanche et confiture framboise (faces coupées des morceaux). */
const texTranche3 = (accent: string) => toile(`so-tranche3-${accent}`, 128, 128, (g) => {
	const couches: [number, string][] = [[0, "#fff6f2"], [10, "#f0d29a"], [40, "#fff4ee"], [50, accent], [58, "#f0d29a"], [88, "#fff4ee"], [98, accent], [104, "#f0d29a"], [128, ""]];
	for (let i = 0; i < couches.length - 1; i++) {g.fillStyle = couches[i][1]; g.fillRect(0, couches[i][0], 128, couches[i + 1][0] - couches[i][0]);}
	const r = alea(12); for (let i = 0; i < 400; i++) {g.fillStyle = `rgba(120,70,20,${r() * 0.18})`; g.beginPath(); g.arc(r() * 128, r() * 128, 0.8 + r() * 1.4, 0, 7); g.fill();}
});
const ETAGES = [{r: 1.25, h: 0.78}, {r: 0.95, h: 0.68}, {r: 0.66, h: 0.6}];
/** @brique objets — hauteur du dessus de `GateauEtages` (plateau compris, ~2,14) dans son repère : y du repère des `children` (figurines) */
export const HAUT_GATEAU = 0.08 + ETAGES.reduce((s, e) => s + e.h, 0);
const Rosettes: React.FC<{r: number; y: number; n: number; c: string}> = ({r, y, n, c}) => {
	const m = std(c, 0.5);
	return <>{Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2; return <mesh key={i} material={m} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={[1, 0.7, 1]}><torusKnotGeometry args={[0.055, 0.03, 24, 5, 2, 3]} /></mesh>;})}</>;
};
/** @brique objets — gâteau d'anniversaire à trois étages (fondant blanc à festons de perles, coulures rose framboise sur l'étage du haut, rosettes roses, rubans dorés, plateau doré) ; origine au centre du plateau, ~2,1 de haut (`HAUT_GATEAU`) ; `children` = décor du dessus (repère : centre du dessus de l'étage du haut, ex. figurines) ; `bascule` 0…1 = le gâteau bascule vers +z autour du bord de son plateau (jusqu'à ~80°, les étages glissent et se décalent) ; `c`, `accent` */
export const GateauEtages: React.FC<{bascule?: number; c?: string; accent?: string; children?: React.ReactNode}> = ({bascule = 0, c = "#fff6f2", accent = "#e8457a", children}) => {
	const fondant = memoM(`so-fond-${c}`, () => new THREE.MeshStandardMaterial({map: texFondant(c, "#f4e8ee"), roughness: 0.55}));
	const coulure = memoM(`so-coul-${c}-${accent}`, () => new THREE.MeshStandardMaterial({map: texCoulure(accent, c), roughness: 0.35}));
	const dessus = std(c, 0.55), dessusRose = std(accent, 0.35);
	const k = cl(bascule), a = rad(82) * (k * k * (3 - 2 * k));
	let y = 0.08;
	const etages = ETAGES.map((e, i) => {
		const y0 = y; y += e.h;
		const glisse = k * k * 0.35 * i, tilt = k * 0.12 * i;
		const haut = i === 2;
		return <group key={i} position={[0, y0, glisse]} rotation={[tilt, 0, 0]}>
			<mesh material={[haut ? coulure : fondant, haut ? dessusRose : dessus, dessus]} position={[0, e.h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[e.r, e.r, e.h, 40]} /></mesh>
			<mesh material={OR()} position={[0, 0.06, 0]}><cylinderGeometry args={[e.r + 0.012, e.r + 0.012, 0.09, 40, 1, true]} /></mesh>
			{i < 2 && <Rosettes r={ETAGES[i + 1].r + 0.12} y={e.h + 0.04} n={i === 0 ? 16 : 12} c={accent} />}
			{haut && <group position={[0, e.h, 0]}>{children}</group>}
		</group>;
	});
	return <group position={[0, 0, ETAGES[0].r + 0.1]} rotation={[a, 0, 0]}><group position={[0, 0, -(ETAGES[0].r + 0.1)]}>
		<mesh material={OR()} position={[0, 0.04, 0]} castShadow receiveShadow><cylinderGeometry args={[1.45, 1.5, 0.08, 40]} /></mesh>
		{etages}
	</group></group>;
};
/** @brique objets — gâteau écrasé au sol (après la chute) : plateau doré retourné, morceaux d'étages éventrés (génoise et crème), traînées de crème et de coulis rose, miettes et rosettes éparpillées ; origine au sol, s'étale sur ~3,5 vers +z ; `c`, `accent`, `graine` */
export const GateauEcrase: React.FC<{c?: string; accent?: string; graine?: number}> = ({c = "#fff6f2", accent = "#e8457a", graine = 3}) => {
	const P = useMemo(() => {
		const r = alea(graine);
		return {
			mottes: Array.from({length: 9}, () => ({p: [(r() - 0.5) * 2.4, 0, 0.4 + r() * 2.6] as [number, number, number], s: [0.35 + r() * 0.45, 0.16 + r() * 0.16, 0.3 + r() * 0.4] as [number, number, number]})),
			morceaux: Array.from({length: 8}, (_, i) => ({p: [(r() - 0.5) * 2.6, 0.17, 0.5 + r() * 2.6] as [number, number, number], ry: r() * 6, rz: (r() - 0.5) * 0.5, r: 0.22 + 0.08 * (i % 3), h: 0.34})),
			miettes: Array.from({length: 60}, () => [(r() - 0.5) * 3.4, 0.02, -0.2 + r() * 3.8] as [number, number, number]),
		};
	}, [graine]);
	const creme = std(c, 0.45), genoise = memoM(`so-tr3-${accent}`, () => new THREE.MeshStandardMaterial({map: texTranche3(accent), roughness: 0.8})), rose = std(accent, 0.3), mie = std("#f0d29a", 0.85);
	return <group>
		<mesh material={OR()} position={[0.4, 0.05, 1.0]} rotation={[0.08, 0.4, Math.PI - 0.06]} castShadow receiveShadow><cylinderGeometry args={[1.45, 1.5, 0.08, 40]} /></mesh>
		{/* traînées de crème écrasée (plates, pas des boules), étage du haut couché sur le flanc avec ses coulures */}
		{P.mottes.map((m, i) => <mesh key={i} material={i % 3 === 0 ? rose : creme} position={m.p} scale={[m.s[0] * 0.9, m.s[1] * 0.35, m.s[2] * 0.9]} castShadow receiveShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
		<group position={[0.9, 0.62, 1.6]} rotation={[0.2, 0.7, Math.PI / 2 - 0.12]}>
			<mesh material={[memoM(`so-coul-${c}-${accent}`, () => new THREE.MeshStandardMaterial({map: texCoulure(accent, c), roughness: 0.35})), rose, creme]} castShadow receiveShadow><cylinderGeometry args={[0.62, 0.62, 0.6, 32, 1, false, 0, Math.PI * 1.5]} /></mesh>
			<mesh material={genoise} rotation={[0, -Math.PI * 0.25, 0]} position={[0, 0, 0]}><planeGeometry args={[1.24, 0.6]} /></mesh>
		</group>
		{P.morceaux.map((m, i) => <group key={i} position={m.p} rotation={[0, m.ry, m.rz]}>
			<mesh material={[creme, creme, mie]} castShadow receiveShadow><cylinderGeometry args={[m.r, m.r, m.h, 16, 1, false, 0, Math.PI * 1.1]} /></mesh>
			<mesh material={genoise} position={[0, 0, 0]} rotation={[0, -Math.PI * 0.45, 0]}><planeGeometry args={[m.r * 2, m.h]} /></mesh>
		</group>)}
		<mesh material={rose} position={[-0.3, 0.012, 1.6]} rotation={[-Math.PI / 2, 0, 0.5]} scale={[1.6, 0.6, 1]} receiveShadow><circleGeometry args={[1, 20]} /></mesh>
		{P.miettes.map((p, i) => <mesh key={i} material={i % 4 ? mie : creme} position={p}><boxGeometry args={[0.07, 0.05, 0.07]} /></mesh>)}
		<Rosettes r={1.6} y={0.03} n={6} c={accent} />
	</group>;
};

// ================================================================ sac à main
const texMatelasse = (c: string) => toile(`so-matel-${c}`, 256, 256, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 256);
	for (let i = -4; i < 8; i++) for (let j = -4; j < 8; j++) {const x = i * 40 + j * 20, y = j * 40 - i * 20; const d = g.createRadialGradient(x + 20, y + 20, 2, x + 20, y + 20, 26); d.addColorStop(0, "rgba(255,255,255,0.18)"); d.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = d; g.fillRect(x, y, 40, 40);}
	g.strokeStyle = "rgba(120,80,90,0.5)"; g.lineWidth = 2;
	for (let k = -256; k < 512; k += 40) {g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke();}
}, [1.5, 1.5]);
/** @brique objets — petit sac à main matelassé (cuir clair, rabat à fermoir doré, chaîne dorée en anse) ; base en y = 0, 0,95 × 0,62 × 0,32, face +z ; `ouvert` 0…1 = rabat relevé (intérieur sombre visible), `anse` = hauteur de la chaîne au-dessus du sac (0 = repliée derrière), `c` */
export const SacMain: React.FC<{ouvert?: number; anse?: number; c?: string}> = ({ouvert = 0, anse = 0.7, c = "#f6dfe4"}) => {
	const cuir = memoM(`so-sac-${c}`, () => new THREE.MeshStandardMaterial({map: texMatelasse(c), roughness: 0.5}));
	const W = 0.95, H = 0.62, D = 0.32, a = rad(150) * cl(ouvert);
	const maillons = useMemo(() => Array.from({length: 22}, (_, i) => {const u = i / 21, x = (u - 0.5) * (W - 0.1), y = H + Math.sin(u * Math.PI) * anse; return [x, y, 0] as [number, number, number];}), [anse]);
	return <group>
		<mesh geometry={arrondi(W, H, D, 0.08)} material={cuir} position={[0, H / 2, 0]} castShadow receiveShadow />
		<mesh material={std("#2a1a20", 0.8)} position={[0, H - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.12, D - 0.1]} /></mesh>
		<group position={[0, H, -D / 2]} rotation={[-a, 0, 0]}>
			<mesh geometry={arrondi(W + 0.02, 0.05, D + 0.02, 0.02)} material={cuir} position={[0, 0.02, D / 2]} />
			<mesh geometry={arrondi(W + 0.02, H * 0.55, 0.05, 0.02)} material={cuir} position={[0, -H * 0.27, D + 0.01]} />
			<mesh material={OR()} position={[0, -H * 0.45, D + 0.05]}><boxGeometry args={[0.16, 0.1, 0.04]} /></mesh>
		</group>
		{anse > 0 && maillons.map((p, i) => <mesh key={i} material={OR()} position={p} rotation={[0, 0, i % 2 ? 0 : Math.PI / 2]}><torusGeometry args={[0.035, 0.012, 5, 10]} /></mesh>)}
	</group>;
};

// ================================================================ fête : guirlande, boule à facettes, arche de ballons, banderole
/** @brique objets — guirlande lumineuse entre deux points (fil sombre en chaînette, `n` ampoules rondes émissives qui scintillent doucement) ; `a`, `b` (repère du parent), `mou` = flèche au milieu (vers le bas), `couleurs` (une ou plusieurs teintes, défaut blanc chaud), `eclat` (force), `t` (s), `r` = rayon d'une ampoule */
export const GuirlandeLumineuse: React.FC<{a: [number, number, number]; b: [number, number, number]; mou?: number; n?: number; couleurs?: string[]; eclat?: number; t?: number; r?: number; graine?: number}> = ({a, b, mou = 0.6, n = 24, couleurs = ["#ffd9a0"], eclat = 1.6, t = 0, r = 0.07, graine = 1}) => {
	const ref = useRef<THREE.InstancedMesh>(null!);
	const cle = `${a.join()}|${b.join()}|${mou}|${n}`;
	const pts = useMemo(() => Array.from({length: n}, (_, i) => {const u = (i + 0.5) / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - mou * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);}), [cle]);
	const fil = useMemo(() => {const c = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), ...pts, new THREE.Vector3(...b)]); return new THREE.TubeGeometry(c, n * 3, 0.012, 4, false);}, [cle]);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	useLayoutEffect(() => {
		const m = new THREE.Matrix4(), c = new THREE.Color(), rr = alea(graine);
		pts.forEach((p, i) => {m.makeTranslation(p.x, p.y - r, p.z); ref.current.setMatrixAt(i, m);
			const f = eclat * (0.8 + 0.2 * Math.sin(t * 2.3 + i * 1.7 + rr() * 6)); c.set(couleurs[i % couleurs.length]).multiplyScalar(f); ref.current.setColorAt(i, c);});
		ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
	});
	return <group>
		<mesh geometry={fil} material={std("#1a1814", 0.8)} />
		<instancedMesh ref={ref} args={[undefined, undefined, n]} material={mat}><sphereGeometry args={[r, 8, 6]} /></instancedMesh>
	</group>;
};
const texFacettes = () => toile("so-facettes", 512, 256, (g) => {
	const r = alea(17);
	for (let i = 0; i < 64; i++) for (let j = 0; j < 32; j++) {const v = r(); const c = v > 0.92 ? "#ffffff" : v > 0.75 ? "#d8e0ff" : v > 0.45 ? "#8a90a8" : "#3a3c48"; g.fillStyle = c; g.fillRect(i * 8, j * 8, 7, 7);}
	for (let i = 0; i < 40; i++) {g.fillStyle = ["#ff7ac8", "#8ad8ff", "#c8a0ff"][i % 3]; g.fillRect(Math.floor(r() * 64) * 8, Math.floor(r() * 32) * 8, 7, 7);}
});
/** @brique objets — boule à facettes de discothèque (miroirs carrés aux reflets blancs et colorés, attache) ; centre à l'origine, rayon `r` ; `t` (s) = rotation lente, `eclat` = brillance propre des facettes (reste lisible sans carte d'environnement) */
export const BouleFacettes: React.FC<{r?: number; t?: number; eclat?: number}> = ({r = 0.9, t = 0, eclat = 0.9}) => {
	const m = memoM(`so-boule-${eclat}`, () => {const tx = texFacettes(); return new THREE.MeshStandardMaterial({map: tx, emissiveMap: tx, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: eclat, roughness: 0.25, metalness: 0.5, flatShading: true});});
	return <group>
		<mesh material={m} rotation={[0, t * 0.6, 0]}><sphereGeometry args={[r, 28, 16]} /></mesh>
		<mesh material={CHROME()} position={[0, r + 0.08, 0]}><cylinderGeometry args={[0.08, 0.1, 0.16, 10]} /></mesh>
		<mesh material={std("#1a1a1e", 0.6)} position={[0, r + 1.2, 0]}><cylinderGeometry args={[0.015, 0.015, 2.2, 4]} /></mesh>
	</group>;
};
/** @brique objets — arche de ballons (grappes serrées le long d'un arc de cercle, couleurs en alternance, petits ballons de remplissage) ; pieds en (±`larg`/2, 0, 0), sommet à `haut` ; `couleurs` (rose, blanc, or par défaut), `rb` = rayon d'un ballon (0,42), `t` (s) = balancement, `eclat` = ballons qui s'éclairent d'eux-mêmes (pénombre) */
export const ArcheBallons: React.FC<{larg?: number; haut?: number; couleurs?: string[]; rb?: number; t?: number; eclat?: number; graine?: number}> = ({larg = 8, haut = 6.5, couleurs = ["#ff8fb8", "#ffffff", "#f2c45a", "#ffb8d2"], rb = 0.42, t = 0, eclat = 0.15, graine = 4}) => {
	const ref = useRef<THREE.InstancedMesh>(null!);
	const B = useMemo(() => {
		const r = alea(graine), P: {p: THREE.Vector3; s: number; c: THREE.Color}[] = [];
		// demi-ellipse de (−larg/2, 0) à (larg/2, 0), sommet à `haut` ; une grappe de 4 ballons tous les ~0,8 rb
		const L = Math.PI * (larg / 2 + haut) / 2, n = Math.round(L / (rb * 0.85));
		for (let i = 0; i <= n; i++) {
			const u = (i / n) * Math.PI, cx = -Math.cos(u) * larg / 2, cy = Math.sin(u) * haut;
			for (let k = 0; k < 4; k++) {const a = k * Math.PI / 2 + i * 0.7; P.push({p: new THREE.Vector3(cx + Math.cos(a) * rb * 0.7 * Math.sin(u), cy + Math.cos(a) * rb * 0.7 * Math.cos(u) * 0 + (k % 2 ? rb * 0.5 : -rb * 0.2), Math.sin(a) * rb * 0.75), s: rb * (0.85 + r() * 0.25), c: new THREE.Color(couleurs[(i + k) % couleurs.length])});}
			if (i % 2) P.push({p: new THREE.Vector3(cx, cy, rb * 1.05), s: rb * 0.45, c: new THREE.Color(couleurs[(i + 2) % couleurs.length])});
		}
		return P;
	}, [larg, haut, rb, graine, couleurs.join()]);
	const mat = useMemo(() => {
		const m = new THREE.MeshStandardMaterial({roughness: 0.25, metalness: 0.05, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: eclat});
		// l'émissif suit la couleur de chaque instance
		m.onBeforeCompile = (sh) => {sh.fragmentShader = sh.fragmentShader.replace("vec3 totalEmissiveRadiance = emissive;", "vec3 totalEmissiveRadiance = emissive * vColor;");};
		return m;
	}, [eclat]);
	useLayoutEffect(() => {
		const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
		B.forEach((b, i) => {s.set(b.s, b.s * 1.12, b.s); m.compose(b.p.clone().add(new THREE.Vector3(0, 0, Math.sin(t * 1.3 + i) * 0.03)), q, s); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, b.c);});
		ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
	});
	return <instancedMesh ref={ref} args={[undefined, undefined, B.length]} material={mat} castShadow><sphereGeometry args={[1, 16, 12]} /></instancedMesh>;
};
const texBanniere = (texte: string, fond: string, encre: string, bord: string) => toile(`so-ban-${texte}-${fond}-${encre}`, 2048, 320, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 320); d.addColorStop(0, fond); d.addColorStop(1, new THREE.Color(fond).multiplyScalar(0.82).getStyle()); g.fillStyle = d; g.fillRect(0, 0, 2048, 320);
	g.fillStyle = bord; g.fillRect(0, 0, 2048, 18); g.fillRect(0, 302, 2048, 18);
	const r = alea(23); for (let i = 0; i < 160; i++) {g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; const x = r() * 2048, y = 30 + r() * 260, s = 2 + r() * 5; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.3, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.3, y); g.fill();}
	let taille = 190; g.font = `900 ${taille}px ${POLICE}`; while (g.measureText(texte).width > 1900 && taille > 60) {taille -= 6; g.font = `900 ${taille}px ${POLICE}`;}
	g.textAlign = "center"; g.textBaseline = "middle";
	g.fillStyle = "rgba(60,20,40,0.35)"; g.fillText(texte, 1030, 172);
	g.lineWidth = 10; g.strokeStyle = new THREE.Color(encre).multiplyScalar(0.55).getStyle(); g.strokeText(texte, 1024, 164);
	const e = g.createLinearGradient(0, 80, 0, 250); e.addColorStop(0, "#fff6d0"); e.addColorStop(0.5, encre); e.addColorStop(1, new THREE.Color(encre).multiplyScalar(0.7).getStyle()); g.fillStyle = e; g.fillText(texte, 1024, 164);
});
/** @brique objets — banderole de tissu tendue à texte (lettres dorées en relief peint, paillettes, liserés) ; centre de la banderole à l'origine, face +z, `larg` × larg × 0,156 ; `texte` (une ligne, taille de police ajustée), `fond`, `encre`, `bord`, `t` = légère ondulation */
export const BanderoleTexte: React.FC<{texte: string; larg?: number; fond?: string; encre?: string; bord?: string; t?: number}> = ({texte, larg = 12, fond = "#ff7aa8", encre = "#f2c24a", bord = "#ffffff", t = 0}) => {
	const h = larg * 320 / 2048;
	const geo = useMemo(() => new THREE.PlaneGeometry(larg, h, 32, 2), [larg, h]);
	const base = useMemo(() => Float32Array.from((geo.getAttribute("position") as THREE.BufferAttribute).array), [geo]);
	const pos = geo.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < pos.count; i++) {const x = base[i * 3]; pos.setZ(i, 0.06 * Math.sin(x * 1.1 + t * 1.8) * (1 - (Math.abs(x) / (larg / 2)) ** 2)); pos.setY(i, base[i * 3 + 1] - 0.18 * (1 - (2 * x / larg) ** 2));}
	pos.needsUpdate = true; geo.computeVertexNormals();
	const m = memoM(`so-banm-${texte}-${fond}-${encre}`, () => new THREE.MeshStandardMaterial({map: texBanniere(texte, fond, encre, bord), roughness: 0.7, side: THREE.DoubleSide, emissive: new THREE.Color(1, 1, 1), emissiveMap: texBanniere(texte, fond, encre, bord), emissiveIntensity: 0.12}));
	return <group>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		{[-1, 1].map((s) => <mesh key={s} material={std("#e8e0d0", 0.8)} position={[s * larg / 2, h / 2 + 0.5, -0.02]} rotation={[0, 0, s * 0.3]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /></mesh>)}
	</group>;
};
