// Décors de « Le Roi Démon » (Anime Cube, a52, 21/12/2026 ; script : episodes/a52-roi-demon/script.md). Ville sainte de fantasy en
// plein jour : pierre claire couleur miel et crème, toits d'ardoise bleu-vert, dômes et flèches dorés, soleil doré partout comme
// symbole ; une grande montagne enneigée derrière l'école (`MontagneRD`, sommet tranché qui glisse : `sommet` 0…1). École : bordeaux,
// or, pierre claire. Lieux (coordonnées LOCALES, repères dans `RD`, lumières `ECL_RD`, registre `LIEUX_RD`) :
//  - `ClasseRD`   : salle de classe (pupitres en rangs, tableau noir à la craie, fenêtres à meneaux sur la montagne, carte du royaume).
//  - `RueRD`      : rue pavée à façades claires et balcons, fanions or, auvents, basilique au bout ; chiens (`chiens`, `incline`).
//  - `EscrimeRD`  : cour d'escrime sablée entourée d'arcades, râteliers d'épées en bois, mannequins, l'école et son dôme derrière.
//  - `CantineRD`  : cour de la cantine en terrasse : grand arbre, table et bancs, murets, vue sur les toits et la montagne.
//  - `PhotoRD`    : gradins de 3 rangs devant la façade de l'école, photographe et son appareil à soufflet.
//  - `ParvisRD`   : parvis de cérémonie : dallage clair, cercle doré et soleil incrusté, socle de l'épée sacrée, l'école, la statue.
//  - `StatueRD`   : place à la statue du Grand Prêtre Tenzo (robe, mitre, bras levé tenant l'épée), gerbes de fleurs.
//  - `PasseRD`    : il y a 500 ans : la ville sainte en flammes au crépuscule, ciel rouge-orangé, place vide pour le Roi Démon géant.
// Contrôle : composition `TestRoiDemon` (entrée src/index-a52-decors.tsx) → outils/planche_roi_demon_decors.py.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Collines, Halo, Lot, Maillages, Nuages, Point, Poussiere, Rayon, boite, cadreOgive, cylindre, murPerce, panneauOgive} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {Jeu, ardoises, bois2, dalles2, enduit, matJeu, matLumi, matUni, normale, pierre2, rayure} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {eclAC} from "./StyleAC";
import {Spr, Sprites} from "./FXDeuxiemeVie";
import {Banc, Pupitre, TableJardin} from "../../../../bibliotheque/three/objets/Ecole";
import {Chien, RobeChien} from "../../../../bibliotheque/three/objets/Chien";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {EpeeBois} from "../../../../bibliotheque/three/armes/EpeeBois";
import {AppareilSoufflet, EpeeSacree, StatueTenzo, geoSoleil, matOr} from "./ObjetsRoiDemon";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================ repères
/** Origines (monde) et repères (coordonnées LOCALES du lieu). Un personnage de taille 1 fait ~5 de haut (tête vers y 4,7). */
export const RD = {
	classe: {
		O: [81000, 0, 0] as V3, X: 12, Z0: -11, Z1: 13.5, H: 9.5,
		/** pupitres : colonnes (x) et rangs (z du pupitre) ; l'élève est assis à z + 1,45 (`placeClasse`), lacet 180 (regarde le tableau, −z) */
		colonnes: [-7.8, -2.6, 2.6, 7.8], rangs: [-4.6, -0.4, 3.8, 8.0],
		/** Haru : dernier rang, colonne de la fenêtre (assis) ; son pupitre */
		haru: [7.8, 0, 9.45] as V3, pupitreHaru: [7.8, 0, 8.0] as V3,
		/** tableau noir (centre, mur z −11), estrade (dessus y 0,4, z −11…−7,2), place du professeur, bureau du professeur */
		tableau: [0, 4.9, -10.85] as V3, estrade: 0.4, prof: [1.5, 0.4, -9.0] as V3, bureauProf: [-4.2, 0.4, -8.6] as V3,
		/** fenêtres du mur x +12 (z des centres ; appui y 2, haut de l'arc y 7,9) ; celle de Haru (juste derrière lui en 3/4 face) ; la montagne vers +x+z (sol de dehors à y −26 : les toits restent sous l'appui) */
		fenetres: [-4.8, 2.9, 10.6], fenetreHaru: [12, 4.9, 10.6] as V3, montagne: [560, -26, 350] as V3, montagneRy: 1.0,
		/** porte double (mur du fond z +13,5), carte du royaume (mur x −12), bibliothèques (mur du fond) */
		porte: [-7.6, 0, 13.5] as V3, carte: [-11.85, 4.9, -1.5] as V3,
	},
	rue: {
		O: [82000, 0, 0] as V3,
		/** chaussée pavée x ±7, trottoirs jusqu'à ±9,6 (y 0,2), façades à x ±9,6 ; rue de z +64 à −104, place et basilique au bout (z −150) */
		chaussee: 7, facade: 9.6, z0: 64, z1: -104, basilique: [0, 0, -150] as V3,
		/** chiens (au sol, tournés vers l'axe de la rue où passe Haru, x ≈ 0) */
		chiens: [[-5.4, 0, 6, 70], [4.6, 0, -1, -110], [-3.8, 0, -9, 60], [5.8, 0, 12, -80], [2.4, 0, -17, -150], [-6.6, 0, -22, 40]] as [number, number, number, number][],
		montagne: [60, 0, -640] as V3,
	},
	escrime: {
		O: [83000, 0, 0] as V3,
		/** aire de sable x ±12, z −10…10 ; dallage jusqu'aux arcades (x ±19, z −16) ; balustrade au sud (z +16) au-dessus de la ville */
		sable: {x: 12, z0: -10, z1: 10}, arcades: {x: 19, z: -16}, balustrade: 16,
		/** râteliers d'épées en bois (contre les arcades), mannequins, bancs ; l'école et son dôme derrière l'arcade nord */
		rateliers: [[-12, 0, -14.6], [12, 0, -14.6]] as V3[], mannequins: [[-15.6, 0, 4], [15.6, 0, -3]] as V3[], ecole: [0, 0, -44] as V3,
		/** duel (deux élèves en garde) */ duel: [[-2.4, 0, 1], [2.4, 0, 1]] as V3[],
		montagne: [-90, 0, -660] as V3,
	},
	cantine: {
		O: [84000, 0, 0] as V3,
		/** terrasse x ±16, z −12…10 (y 0) ; muret au sud (z +10) et à l'est (x +16), haut 1,6 ; en contrebas (y −26) les toits de la ville */
		X: 16, Z0: -12, Z1: 10, muret: 1.6,
		/** grand arbre ; table (le long de x, plateau 2,4) ; bancs à ±1,9 ; Haru et Aiko côte à côte sur le banc sud (lacet 180, regardent −z) */
		arbre: [-9.5, 0, -3.5] as V3, table: [-3, 0, 1] as V3, haru: [-4.8, 0, 2.9] as V3, aiko: [-1.2, 0, 2.9] as V3,
		/** autres tables (élèves) */ tables: [[7, 0, -5], [7, 0, 4.5]] as V3[],
		montagne: [200, -26, 600] as V3,
	},
	photo: {
		O: [85000, 0, 0] as V3,
		/** façade de l'école à z −22 ; gradins x ±13 : rang 0 au sol (z −1), rang 1 (y 1,2, z −3,6), rang 2 (y 2,4, z −6,2) ; 9 places par rang */
		facade: -22, rangs: [{y: 0, z: -1.0}, {y: 1.2, z: -3.6}, {y: 2.4, z: -6.2}], xs: [-10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.4],
		/** appareil à soufflet sur trépied (objectif vers −z) et place du photographe derrière */
		appareil: [0, 0, 13] as V3, photographe: [0, 0, 15.2] as V3,
		montagne: [0, 0, -680] as V3,
	},
	parvis: {
		O: [86000, 0, 0] as V3,
		/** dallage x ±46, z −30…64 ; façade de l'école à z −30 ; cercle doré (rayon 9) et socle au centre (0, 0, 0) */
		facade: -30, cercle: 9, socle: [0, 0, 0] as V3,
		/** dessus du socle (y 1,5), garde de l'épée plantée (y 4,2 ; lame de 3 plantée de 0,3), poignée vers le haut ; place du Grand Prêtre à côté du socle */
		dessusSocle: 1.5, garde: [0, 4.2, 0] as V3, tenzo: [-3.4, 0, -1.2] as V3,
		/** file des élèves : de (0, 0, 3,6) vers +z, un tous les 2,2 */ file: [0, 0, 3.6] as V3, pasFile: 2.2,
		/** statue de Tenzo plus loin sur le parvis (socle 6, statue ×3) */ statue: [26, 0, -10] as V3,
		montagne: [0, 0, -700] as V3,
	},
	statue: {
		O: [87000, 0, 0] as V3,
		/** place ronde (rayon 30), statue au centre sur son piédestal (dessus y 6,6 ; marche 8 × 8), regarde +z ; gerbes de fleurs au pied (z ≈ 4,5) */
		centre: [0, 0, 0] as V3, piedestal: 6.6, rayon: 30,
		montagne: [-40, 0, -680] as V3,
	},
	passe: {
		O: [88000, 0, 0] as V3,
		/** colline d'où l'on regarde (sol y ≈ 10 vers z +70) ; la ville brûle de z −10 à −230 ; place vide (rayon 28) pour le Roi Démon géant, avenue dégagée (|x| < 10) de la colline à la place */
		colline: [0, 10, 72] as V3, roi: [0, 0, -115] as V3, rayonRoi: 28,
	},
};
/** Place assise d'un élève au pupitre (colonne 0…3, rang 0…3) : `pose("assis")` à cette position, lacet 180. */
export const placeClasse = (col: number, rang: number): V3 => [RD.classe.colonnes[col], 0, RD.classe.rangs[rang] + 1.45];
/** Places des gradins de la photo : rang 0…2, place 0…8 (`pos` d'un Perso4 debout, lacet 0 : face à l'appareil). */
export const placePhoto = (rang: number, i: number): V3 => [RD.photo.xs[i], RD.photo.rangs[rang].y, RD.photo.rangs[rang].z];
/** Places de la file devant le socle (k = 0 le plus proche), lacet 180 (regardent le socle, −z). */
export const placeFile = (k: number): V3 => [RD.parvis.file[0] + (k % 2 ? 0.9 : -0.9), 0, RD.parvis.file[2] + k * RD.parvis.pasFile];

// ================================================================ matières
const hache = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
const jeux = new Map<string, Jeu>();
/** Canvas couleur + hauteur → normal map (comme `jeu` de Mat4, privé). */
const jeuRD = (cle: string, W: number, H: number, dessin: (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, r: () => number) => void, force = 2.5): Jeu => {
	let j = jeux.get(cle);
	if (!j) {
		const a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = b.width = W; a.height = b.height = H;
		const h = b.getContext("2d")!; h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
		dessin(a.getContext("2d")!, h, alea(hache(cle)));
		j = {couleur: a, relief: normale(b, force)}; jeux.set(cle, j);
	}
	return j;
};
const cacheT = new Map<string, THREE.Texture>();
const toileRD = (cle: string, W: number, H: number, dessin: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true) => {
	let t = cacheT.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = W; c.height = H; dessin(c.getContext("2d")!, alea(hache(cle))); t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheT.set(cle, t);}
	return t;
};
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};

const PIERRE_MIEL = ["#e2cc9c", "#e8d6aa", "#d8c08e", "#eedcb6", "#d2b886", "#e6cea0"];
const PIERRE_CREME = ["#eee4cc", "#f3ead8", "#e4d8bc", "#f7f0e0", "#ddd0b2"];
const ARDOISE_VB = ["#3c6a6c", "#467678", "#355e62", "#4f7f7e", "#2f5257", "#58888a"];
const BORDEAUX = "#7a1a2c", OR = "#e8b448";
/** Sable ratissé de la cour d'escrime : grains, traces de râteau en arcs, empreintes. */
const sable = () => jeuRD("sable", 512, 512, (c, h, r) => {
	c.fillStyle = "#e6d2a6"; c.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 26000; i++) {const v = r(); c.fillStyle = v < 0.5 ? `rgba(255,248,226,${0.1 + r() * 0.2})` : `rgba(140,110,70,${0.08 + r() * 0.18})`; c.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);}
	for (let k = 0; k < 40; k++) {const y = k * 12.8; c.strokeStyle = "rgba(150,118,74,0.16)"; h.strokeStyle = "rgba(90,90,90,0.5)"; for (const g of [c, h]) {g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= 512; x += 16) {const yy = y + Math.sin(x * 0.012 + k * 0.4) * 3; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);} g.stroke();}}
	for (let i = 0; i < 18; i++) {const x = r() * 512, y = r() * 512, a = r() * 6; c.fillStyle = "rgba(150,118,74,0.22)"; h.fillStyle = "rgba(70,70,70,0.6)"; for (const g of [c, h]) {g.beginPath(); g.ellipse(x, y, 9, 5, a, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + Math.cos(a) * 22, y + Math.sin(a) * 22, 9, 5, a, 0, 7); g.fill();}}
}, 1.6);
/** Volet persienne (lames horizontales) dans la teinte `c` ; une tuile = un volet de 0,8 × 2,8. */
const persienne = (c0: string) => jeuRD(`persienne-${c0}`, 64, 224, (c, h) => {
	c.fillStyle = c0; c.fillRect(0, 0, 64, 224);
	for (let y = 10; y < 214; y += 9) {c.fillStyle = nuance(c0, 0.72); c.fillRect(6, y + 6, 52, 3); c.fillStyle = nuance(c0, 1.18); c.fillRect(6, y, 52, 2); h.fillStyle = "#b0b0b0"; h.fillRect(6, y, 52, 6); h.fillStyle = "#404040"; h.fillRect(6, y + 6, 52, 3);}
	c.strokeStyle = nuance(c0, 0.6); c.lineWidth = 6; c.strokeRect(3, 3, 58, 218); h.strokeStyle = "#c0c0c0"; h.lineWidth = 6; h.strokeRect(3, 3, 58, 218);
}, 2);
/** Ferronnerie de balcon (barreaux, volutes) sur fond transparent : à poser sur un plan en alphaTest, tuile 1,1. */
const matFerronnerie = () => memoM("rd-ferronnerie", () => {
	const t = toileRD("ferronnerie", 128, 128, (g) => {
		g.clearRect(0, 0, 128, 128); g.strokeStyle = "#1e2026"; g.lineCap = "round";
		g.lineWidth = 7; g.beginPath(); g.moveTo(0, 6); g.lineTo(128, 6); g.moveTo(0, 122); g.lineTo(128, 122); g.stroke();
		g.lineWidth = 4; for (const x of [8, 64, 120]) {g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 122); g.stroke();}
		g.lineWidth = 3.5; for (const cx of [36, 92]) {g.beginPath(); g.arc(cx, 44, 16, Math.PI * 0.2, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(cx, 88, 16, Math.PI * 1.2, Math.PI * 2.9); g.stroke(); g.beginPath(); g.moveTo(cx, 60); g.lineTo(cx, 72); g.stroke();}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.1, 1 / 1.1);
	return new THREE.MeshStandardMaterial({map: t, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5});
});
/** Bannière bordeaux de l'école : champ de velours, bordure et franges d'or, grand soleil doré à 16 rayons. */
const banniereSoleil = (fond: string) => jeuRD(`ban-soleil-${fond}`, 256, 640, (c, h, r) => {
	c.fillStyle = "#c8962e"; c.fillRect(0, 0, 256, 640);
	const d = c.createLinearGradient(0, 0, 256, 0); d.addColorStop(0, nuance(fond, 0.78)); d.addColorStop(0.5, nuance(fond, 1.12)); d.addColorStop(1, nuance(fond, 0.78));
	c.fillStyle = d; c.fillRect(16, 0, 224, 600);
	dessineSoleil(c, 128, 230, 84, "#f0c050", "#b8862a");
	c.fillStyle = "#f0c050"; c.fillRect(40, 380, 176, 6); c.fillRect(40, 400, 176, 3);
	for (let k = 0; k < 3; k++) {const y = 440 + k * 46; c.beginPath(); c.moveTo(128, y); c.lineTo(146, y + 18); c.lineTo(128, y + 36); c.lineTo(110, y + 18); c.closePath(); c.fill();}
	for (let x = 16; x < 240; x += 12) {c.fillStyle = "#e0aa3a"; c.fillRect(x, 600, 6, 40);}
	for (let y = 0; y < 600; y += 3) {c.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; c.fillRect(16, y, 224, 1);}
	h.fillStyle = "#909090"; for (let y = 0; y < 600; y += 3) h.fillRect(0, y, 256, 1);
}, 1.2);
/** Soleil doré dessiné (disque, anneau, 16 rayons alternés droits et ondulés). */
export const dessineSoleil = (g: CanvasRenderingContext2D, cx: number, cy: number, R: number, c: string, ombre: string) => {
	g.save(); g.translate(cx, cy);
	for (let k = 0; k < 16; k++) {
		g.save(); g.rotate((k / 16) * Math.PI * 2);
		g.fillStyle = k % 2 ? ombre : c; g.beginPath();
		if (k % 2) {g.moveTo(-R * 0.08, -R * 0.5); g.quadraticCurveTo(R * 0.12, -R * 0.68, -R * 0.02, -R * 0.82); g.lineTo(R * 0.06, -R * 0.82); g.quadraticCurveTo(R * 0.2, -R * 0.66, R * 0.08, -R * 0.5);}
		else {g.moveTo(-R * 0.1, -R * 0.5); g.lineTo(0, -R); g.lineTo(R * 0.1, -R * 0.5);}
		g.closePath(); g.fill(); g.restore();
	}
	g.fillStyle = ombre; g.beginPath(); g.arc(0, 0, R * 0.5, 0, 7); g.fill();
	g.fillStyle = c; g.beginPath(); g.arc(0, 0, R * 0.44, 0, 7); g.fill();
	g.strokeStyle = ombre; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R * 0.32, 0, 7); g.stroke();
	g.restore();
};

const M = {
	pierre: () => matJeu("rd-pierre", pierre2("rd-pierre", PIERRE_MIEL, "#9a8258", 6), 5, {rug: 0.9}),
	creme: () => matJeu("rd-creme", pierre2("rd-creme", PIERRE_CREME, "#b0a080", 4), 3, {rug: 0.85}),
	bossage: () => matJeu("rd-bossage", pierre2("rd-bossage", PIERRE_MIEL, "#7e6644", 3), 5.5, {rug: 0.9, relief: 1.5}),
	enduit: (c: string) => matJeu(`rd-enduit-${c}`, enduit(`rd-${c}`, c), 5, {rug: 0.95}),
	dalles: () => matJeu("rd-dalles", dalles2("rd-dalles", ["#ece2cc", "#f2e9d6", "#e2d6bc", "#f6eedc", "#dccfb4"], "#a2947a", 5, 1024, 0.16, 0.22), 9, {rug: 0.85, relief: 1.1}),
	paves: () => matJeu("rd-paves", dalles2("rd-paves", ["#c4b8a0", "#d0c4ac", "#b8ac94", "#d6cab2", "#b0a48c"], "#6a604e", 12, 1024, 0.08, 0.05), 6, {rug: 0.9, relief: 1.6}),
	ardoise: () => matJeu("rd-ardoise", ardoises("rd-ardoise-vb", ARDOISE_VB, 12), 3.2, {rug: 0.45, metal: 0.15}),
	bois: () => matJeu("rd-bois", bois2("rd-bois", "#6a4428", 5), 2.2, {rug: 0.75}),
	boisClair: () => matJeu("rd-bois-clair", bois2("rd-bois-clair", "#a8743e", 5), 2.2, {rug: 0.7}),
	parquet: () => matJeu("rd-parquet", bois2("rd-parquet", "#b07a46", 8, 512, false), 3, {rug: 0.6}),
	lambris: () => matJeu("rd-lambris", bois2("rd-lambris", "#7a4e2c", 4), 2.6, {rug: 0.7}),
	vitre: () => memoM("rd-vitre", () => new THREE.MeshStandardMaterial({color: "#34506e", roughness: 0.12, metalness: 0.4, emissive: "#28466a", emissiveIntensity: 0.35})),
	blanc: () => matUni("#f2ece0", 0.6),
	fer: () => matUni("#23252c", 0.45, 0.6),
	or: () => matOr(),
	bordeaux: () => matJeu("rd-bordeaux", enduit("rd-bordeaux", BORDEAUX), 2, {rug: 0.9}),
	sable: () => matJeu("rd-sable", sable(), 6, {rug: 1, relief: 1.2}),
	volet: (c: string) => matJeu(`rd-volet-${c}`, persienne(c), [0.8, 2.8], {rug: 0.7}),
	store: (c: string) => matJeu(`rd-store-${c}`, rayure(c, "#f4ecd8", 8), 2.4, {rug: 0.9, double: true}),
	terre: () => matUni("#b85a32", 0.85),
	mur: () => matJeu("rd-mur-classe", pierre2("rd-mur-classe", ["#f2e8d4", "#f6eedf", "#ece0c8", "#f8f2e6"], "#cbbd9e", 7), 4.5, {rug: 0.9, relief: 0.6}),
};

// ================================================================ géométries
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Polygone convexe plan (sommets dans l'ordre trigonométrique vus de l'extérieur), UV en unités sur le plan (u le long du 1er côté). */
const poly = (pts: THREE.Vector3[]) => {
	const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize(), tu = pts[1].clone().sub(pts[0]).normalize(), tv = n.clone().cross(tu);
	const pos: number[] = [], uv: number[] = [], nor: number[] = [];
	for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) {pos.push(q.x, q.y, q.z); const d = q.clone().sub(pts[0]); uv.push(d.dot(tu), d.dot(tv)); nor.push(n.x, n.y, n.z);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
	return g;
};
/** Plan w × h (face +z, centré) à UV en unités. */
const plan = (w: number, h: number) => memoG(`pl${w},${h}`, () => {const g = new THREE.PlaneGeometry(w, h), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); return g;});
const demiSphere = (r: number, n = 20) => memoG(`ds${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n / 2), 0, Math.PI * 2, 0, Math.PI / 2));
const ico = (r: number) => memoG(`ico${r}`, () => new THREE.IcosahedronGeometry(r, 0));

/** Toit à deux pans d'ardoise (faîte le long de x) sur un corps w × d dont la façade est à z = 0 et le fond à z = −d ; base à `y0`,
 *  débord `o`, hauteur `hr` ; pignons en `pignon`, faîtage, sous-face du débord. Repère local de la maison. */
const toit = (add: (m: THREE.Material, g: THREE.BufferGeometry, p?: V3, r?: V3) => void, w: number, d: number, y0: number, hr: number, o: number, pignon: THREE.Material, faite: THREE.Material) => {
	const a = -w / 2 - o, b = w / 2 + o, zf = o, zb = -d - o, zr = -d / 2, yr = y0 + hr;
	const ya = y0; // égout
	add(M.ardoise(), poly([V(a, ya, zf), V(b, ya, zf), V(b, yr, zr), V(a, yr, zr)]));
	add(M.ardoise(), poly([V(b, ya, zb), V(a, ya, zb), V(a, yr, zr), V(b, yr, zr)]));
	add(M.bois(), poly([V(a, ya - 0.02, zf), V(a, yr - 0.02, zr), V(b, yr - 0.02, zr), V(b, ya - 0.02, zf)]));
	add(M.bois(), poly([V(b, ya - 0.02, zb), V(b, yr - 0.02, zr), V(a, yr - 0.02, zr), V(a, ya - 0.02, zb)]));
	add(pignon, poly([V(-w / 2, y0, -d), V(-w / 2, y0, 0), V(-w / 2, yr - 0.1, zr)]));
	add(pignon, poly([V(w / 2, y0, 0), V(w / 2, y0, -d), V(w / 2, yr - 0.1, zr)]));
	add(faite, boite(w + 2 * o + 0.2, 0.32, 0.5), [0, yr + 0.08, zr]);
	add(M.bois(), boite(w + 2 * o, 0.3, 0.22), [0, ya - 0.1, zf - 0.05]);
};

// ================================================================ maisons de la ville sainte
type Maison = {x: number; z: number; ry: number; w: number; d: number; n: number; s: number; balcon?: boolean; boutique?: string | null; seed: number; y0?: number; detail?: 0 | 1 | 2};
const HREZ = 5.8, HE = 5.0;
const STYLES = [
	{mur: () => M.enduit("#f2e8d2"), volet: "#3e7a76", faite: () => M.ardoise()},
	{mur: () => M.pierre(), volet: null, faite: () => M.ardoise()},
	{mur: () => M.enduit("#ecd4a2"), volet: "#7a2432", faite: () => M.ardoise()},
	{mur: () => M.enduit("#f6f1e6"), volet: "#4a6e9a", faite: () => M.or()},
] as const;
const FLEURS = ["#e8506a", "#f4f0f0", "#e83a3a", "#f0a020", "#c05ad8"];
/** Ajoute une maison (façade vers +z de son repère, largeur w le long de x, profondeur d, `n` niveaux) au lot, posée en (x, y0, z), tournée de ry. */
const ajouteMaison = (l: Lot, m: Maison) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry), y0 = m.y0 ?? 0, det = m.detail ?? 2;
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y0 + y, m.z - x * s + z * c];
	const add = (mat: THREE.Material, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], rr: V3 = [0, 0, 0]) => l.add(mat, g, P(p[0], p[1], p[2]), [rr[0], m.ry + rr[1], rr[2]]);
	const B = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, rr: V3 = [0, 0, 0]) => add(mat, boite(sx, sy, sz), [x, y, z], rr);
	const st = STYLES[m.s % STYLES.length], H = HREZ + (m.n - 1) * HE, orne = M.creme(), mur = st.mur();
	B(mur, 0, H / 2, -m.d / 2, m.w, H, m.d);
	toit(add, m.w, m.d, H + 0.75, m.d * 0.42, 0.7, mur, st.faite());
	B(orne, 0, H + 0.25, 0.22, m.w + 0.3, 0.5, 0.62); B(orne, 0, H + 0.6, 0.36, m.w + 0.6, 0.26, 0.9);
	const nW = Math.max(1, Math.floor((m.w - 1.0) / 3.1)), pas = m.w / nW;
	if (det === 0) {
		for (let i = 1; i < m.n; i++) B(M.vitre(), 0, HREZ + (i - 1) * HE + 2.4, 0.03, m.w - 1.6, 2.4, 0.06);
		B(M.bossage(), 0, HREZ / 2, 0.06, m.w + 0.04, HREZ, 0.12);
		return;
	}
	B(M.bossage(), 0, HREZ / 2, 0.07, m.w + 0.06, HREZ, 0.14);
	for (let i = 1; i < m.n; i++) B(orne, 0, HREZ + (i - 1) * HE - 0.05, 0.16, m.w + 0.2, 0.32, 0.32);
	if (det === 2) for (let y = HREZ, k = 0; y < H - 0.5; y += 0.9, k++) for (const sg of [-1, 1]) {const ww = k % 2 ? 0.9 : 0.6; B(orne, sg * (m.w / 2 - ww / 2), y + 0.42, 0.1, ww, 0.8, 0.2);}
	const volet = st.volet && det === 2 ? M.volet(st.volet) : null;
	for (let i = 1; i < m.n; i++) for (let j = 0; j < nW; j++) {
		const x = -m.w / 2 + (j + 0.5) * pas, yb = HREZ + (i - 1) * HE + 1.0, ww = 1.5, wh = 2.8;
		B(M.vitre(), x, yb + wh / 2, 0.03, ww, wh, 0.05);
		B(M.blanc(), x, yb + wh / 2, 0.08, 0.09, wh, 0.05); B(M.blanc(), x, yb + wh * 0.66, 0.08, ww, 0.09, 0.05);
		for (const sg of [-1, 1]) B(orne, x + sg * (ww / 2 + 0.13), yb + wh / 2, 0.1, 0.26, wh + 0.2, 0.2);
		B(orne, x, yb + wh + 0.22, 0.12, ww + 0.8, 0.4, 0.24);
		if (det === 2) B(orne, x, yb + wh + 0.3, 0.2, 0.36, 0.56, 0.3);
		B(orne, x, yb - 0.1, 0.2, ww + 0.6, 0.2, 0.42);
		if (volet) for (const sg of [-1, 1]) B(volet, x + sg * (ww / 2 + 0.66), yb + wh / 2, 0.1, 0.8, wh, 0.06);
		if (det === 2 && i === 1 && m.balcon) {
			B(orne, x, yb - 0.12, 0.62, ww + 1.3, 0.24, 1.24);
			add(matFerronnerie(), plan(ww + 1.2, 1.1), [x, yb + 0.55, 1.2]);
			for (const sg of [-1, 1]) add(matFerronnerie(), plan(1.1, 1.1), [x + sg * (ww / 2 + 0.62), yb + 0.55, 0.62], [0, Math.PI / 2, 0]);
			B(M.fer(), x, yb + 1.12, 1.2, ww + 1.3, 0.08, 0.1);
			if (r() < 0.6) {B(M.terre(), x, yb + 0.25, 1.0, ww + 0.6, 0.32, 0.34); for (let k = 0; k < 5; k++) add(matUni(FLEURS[Math.floor(r() * FLEURS.length)], 0.8), ico(0.2 + r() * 0.08), [x - ww / 2 + k * (ww / 4), yb + 0.55, 1.0]);}
		}
	}
	// rez : porte (encadrement, imposte), boutique (vitrine, auvent rayé, enseigne au soleil) ou fenêtres basses à grilles
	const dx = m.boutique ? -m.w / 2 + 1.7 : (nW % 2 ? 0 : -pas / 2) ;
	B(st.volet && m.s !== 1 ? matUni(nuance(st.volet, 0.8), 0.6) : M.bois(), dx, 1.85, 0.16, 1.7, 3.7, 0.08);
	B(M.vitre(), dx, 4.15, 0.16, 1.5, 0.6, 0.05);
	for (const sg of [-1, 1]) B(orne, dx + sg * 1.0, 2.25, 0.2, 0.32, 4.5, 0.26);
	B(orne, dx, 4.6, 0.22, 2.4, 0.36, 0.3); B(orne, dx, 0.1, 0.55, 2.2, 0.2, 0.7);
	B(M.or(), dx + 0.5, 1.85, 0.22, 0.1, 0.3, 0.08);
	if (m.boutique) {
		const sw = Math.min(5.2, m.w - 4.6), sx = m.w / 2 - 1.2 - sw / 2;
		B(M.vitre(), sx, 2.3, 0.17, sw, 2.8, 0.05);
		const bc = matUni(m.boutique, 0.6);
		B(bc, sx, 0.55, 0.2, sw + 0.4, 1.1, 0.14); B(bc, sx, 3.85, 0.2, sw + 0.4, 0.3, 0.14);
		for (const k of [-0.5, 0, 0.5]) B(bc, sx + k * sw, 2.3, 0.22, 0.14, 2.8, 0.1);
		add(M.store(m.boutique), boite(sw + 0.8, 0.06, 2.0), [sx, 4.55, 0.95], [0.38, 0, 0]);
		B(bc, sx, 5.0, 0.2, sw + 0.8, 0.5, 0.16);
		add(M.or(), geoSoleil(0.42, 0.1), [sx + sw / 2 + 0.2, 5.0, 0.32]);
	} else for (let j = 0; j < nW; j++) {
		const x = -m.w / 2 + (j + 0.5) * pas; if (Math.abs(x - dx) < 1.8) continue;
		B(M.vitre(), x, 2.8, 0.17, 1.3, 2.0, 0.05); B(orne, x, 1.7, 0.24, 1.9, 0.2, 0.36); B(orne, x, 3.95, 0.24, 1.9, 0.3, 0.3);
		for (let k = -2; k <= 2; k++) B(M.fer(), x + k * 0.26, 2.8, 0.26, 0.05, 2.0, 0.05);
	}
	if (det === 2) {
		// lucarnes et cheminée
		const yS = (z: number) => H + 0.75 + m.d * 0.42 * (0.7 - z) / (0.7 + m.d / 2);
		const nd = Math.max(1, Math.floor(m.w / 4.6));
		for (let k = 0; k < nd; k++) {
			const x = -m.w / 2 + (k + 0.5) * (m.w / nd), zf = -0.9, yb = yS(zf);
			B(mur, x, yb + 0.9, zf - 1.0, 1.7, 2.2, 2.0);
			B(M.vitre(), x, yb + 1.0, zf + 0.03, 1.0, 1.3, 0.05); B(M.blanc(), x, yb + 1.0, zf + 0.07, 0.07, 1.3, 0.05);
			B(orne, x, yb + 1.75, zf + 0.06, 1.5, 0.2, 0.2);
			add(M.ardoise(), memoG("cone-lucarne", () => new THREE.ConeGeometry(1.45, 1.1, 4, 1).rotateY(Math.PI / 4)), [x, yb + 2.55, zf - 1.0], [0, 0, 0]);
		}
		const cx = m.w / 2 - 1.3, cz = -m.d * 0.62;
		B(orne, cx, yS(cz) + 1.2, cz, 0.95, 3.0, 0.95); B(orne, cx, yS(cz) + 2.8, cz, 1.25, 0.22, 1.25);
		B(M.terre(), cx - 0.2, yS(cz) + 3.1, cz, 0.24, 0.4, 0.24); B(M.terre(), cx + 0.2, yS(cz) + 3.1, cz, 0.24, 0.4, 0.24);
	}
};
/** Rangée de maisons accolées le long d'une ligne (façades vers +z du repère tourné de `ry`), de `u0` à `u1`. */
const rangee = (l: Lot, o: {x0: number; z0: number; ry: number; u0: number; u1: number; seed: number; y0?: number; detail?: 0 | 1 | 2; boutiques?: number; nMin?: number; nMax?: number; trous?: [number, number][]}) => {
	const r = alea(o.seed), c = Math.cos(o.ry), s = Math.sin(o.ry);
	let u = o.u0;
	while (u < o.u1 - 5) {
		const w = Math.min(7.5 + Math.floor(r() * 4) * 1.0, o.u1 - u), mid = u + w / 2;
		if (o.trous?.some(([a, b]) => mid > a && mid < b)) {u += w; continue;}
		const n = (o.nMin ?? 3) + Math.floor(r() * ((o.nMax ?? 4) - (o.nMin ?? 3) + 1));
		ajouteMaison(l, {x: o.x0 + mid * c, z: o.z0 - mid * s, ry: o.ry, w: w - 0.05, d: 9 + r() * 2, n, s: Math.floor(r() * 4), balcon: r() < 0.7, boutique: r() < (o.boutiques ?? 0.4) ? [BORDEAUX, "#2a6a6a", "#c8902a", "#3a5a8a"][Math.floor(r() * 4)] : null, seed: Math.floor(r() * 99999), y0: o.y0, detail: o.detail});
		u += w;
	}
};

// ================================================================ grands bâtiments
/** Dôme doré sur tambour : tambour de pierre crème à pilastres et baies, coupole d'or, lanterne, flèche au soleil. Pied du tambour en p. */
const dome = (l: Lot, p: V3, R: number, k = 1) => {
	const [x, y, z] = p, Ht = R * 0.85 * k;
	l.add(M.creme(), cylindre(R, R, Ht, 24), [x, y + Ht / 2, z]);
	l.add(M.creme(), cylindre(R + 0.4, R + 0.4, 0.6, 24), [x, y + Ht, z]);
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
		l.add(M.pierre(), boite(0.7, Ht, 0.5), [x + ca * (R + 0.1), y + Ht / 2, z + sa * (R + 0.1)], [0, -a + Math.PI / 2, 0]);
		const b = a + Math.PI / 12;
		l.add(M.vitre(), boite(R * 0.32, Ht * 0.55, 0.3), [x + Math.cos(b) * (R - 0.08), y + Ht * 0.5, z + Math.sin(b) * (R - 0.08)], [0, -b + Math.PI / 2, 0]);
	}
	l.add(M.or(), demiSphere(R * 1.02, 28), [x, y + Ht + 0.3, z], [0, 0, 0], [1, 1.12, 1]);
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; l.add(M.creme(), memoG(`cote${R}`, () => new THREE.TorusGeometry(R * 1.04, R * 0.035, 4, 16, Math.PI / 2)), [x, y + Ht + 0.3, z], [0, a, 0], [1, 1.12, 1]);}
	const yl = y + Ht + 0.3 + R * 1.12;
	l.add(M.creme(), cylindre(R * 0.2, R * 0.22, R * 0.45, 12), [x, yl + R * 0.2, z]);
	l.add(M.or(), demiSphere(R * 0.24, 12), [x, yl + R * 0.42, z]);
	l.add(M.or(), cylindre(0.05 * R, 0.12 * R, R * 0.55, 8), [x, yl + R * 0.85, z]);
	l.add(M.or(), geoSoleil(R * 0.2, R * 0.05), [x, yl + R * 1.2, z]);
};
/** Tour carrée à flèche d'ardoise (pyramide) et fleuron doré ; base en p, côté `w`, hauteur du corps `h`. */
const tour = (l: Lot, p: V3, w: number, h: number, ry = 0) => {
	const [x, y, z] = p;
	l.add(M.creme(), boite(w, h, w), [x, y + h / 2, z], [0, ry, 0]);
	for (const yy of [h * 0.55, h * 0.85]) for (let k = 0; k < 4; k++) {const a = ry + (k * Math.PI) / 2; l.add(M.vitre(), boite(w * 0.3, h * 0.12, 0.2), [x + Math.sin(a) * (w / 2 + 0.02), y + yy, z + Math.cos(a) * (w / 2 + 0.02)], [0, a, 0]);}
	l.add(M.pierre(), boite(w + 0.8, 0.6, w + 0.8), [x, y + h, z], [0, ry, 0]);
	l.add(M.ardoise(), memoG(`fleche${w}`, () => new THREE.ConeGeometry(w * 0.74, w * 2.2, 4, 1).rotateY(Math.PI / 4)), [x, y + h + 0.3 + w * 1.1, z], [0, ry, 0]);
	l.add(M.or(), cylindre(0.08, 0.16, 2.2, 6), [x, y + h + 0.3 + w * 2.2 + 1.0, z]);
	l.add(M.or(), geoSoleil(0.7, 0.14), [x, y + h + 0.3 + w * 2.2 + 2.4, z], [0, ry, 0]);
};
/** Basilique : nef de pierre crème, portique à colonnes et fronton au soleil, grand dôme doré, deux clochers. Façade vers +z en p. */
const basilique = (l: Lot, p: V3, k = 1) => {
	const [x, y, z] = p, W = 28 * k, D = 40 * k, Hn = 16 * k;
	l.add(M.creme(), boite(W, Hn, D), [x, y + Hn / 2, z - D / 2]);
	for (let i = 0; i < 6; i++) {const xx = x - W / 2 + (i + 0.5) * (W / 6); l.add(M.vitre(), boite(1.6 * k, 5 * k, 0.2), [xx, y + Hn * 0.6, z + 0.05]); l.add(M.pierre(), boite(0.9 * k, Hn, 0.4), [x - W / 2 + i * (W / 6), y + Hn / 2, z + 0.1]);}
	l.add(M.creme(), boite(16 * k, 1.2 * k, 6 * k), [x, y + Hn - 1.6 * k, z + 3 * k]);
	for (let i = 0; i < 4; i++) l.add(M.creme(), cylindre(0.7 * k, 0.8 * k, Hn - 2.2 * k, 14), [x - 6 * k + i * 4 * k, y + (Hn - 2.2 * k) / 2, z + 5 * k]);
	l.add(M.creme(), poly([V(x - 8.4 * k, y + Hn - 1, z + 6 * k), V(x + 8.4 * k, y + Hn - 1, z + 6 * k), V(x, y + Hn + 4.5 * k, z + 6 * k)]));
	l.add(M.or(), geoSoleil(1.6 * k, 0.3), [x, y + Hn + 1.0 * k, z + 6.1 * k]);
	{const lo = y + Hn - 1, hi = y + Hn + 4.6 * k, f = z + 6.2 * k, b = z; l.add(M.ardoise(), poly([V(x - 8.6 * k, lo, f), V(x, hi, f), V(x, hi, b), V(x - 8.6 * k, lo, b)])); l.add(M.ardoise(), poly([V(x + 8.6 * k, lo, b), V(x, hi, b), V(x, hi, f), V(x + 8.6 * k, lo, f)]));}
	l.add(M.creme(), boite(W + 1, 1.0 * k, D + 1), [x, y + Hn + 0.5 * k, z - D / 2]);
	dome(l, [x, y + Hn, z - D / 2], 9 * k);
	for (const sg of [-1, 1]) tour(l, [x + sg * (W / 2 + 2.5 * k), y, z - 3 * k], 6 * k, 22 * k);
};
/** Façade de l'école (vers +z, largeur 64, profondeur 22) : rez en bossage à arcades, étage à hautes fenêtres entre pilastres,
 *  avant-corps à 4 colonnes et fronton au soleil doré, balustrade d'attique, toit d'ardoise, dôme doré, deux tours à flèche. */
const ecole = (l: Lot, p: V3, W = 64) => {
	const [x0, y0, z0] = p, D = 22, H1 = 7, H2 = 15;
	const B = (m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => l.add(m, boite(sx, sy, sz), [x0 + x, y0 + y, z0 + z]);
	B(M.creme(), 0, H2 / 2, -D / 2, W, H2, D);
	B(M.bossage(), 0, H1 / 2, 0.08, W + 0.1, H1, 0.16);
	const nb = 12, pas = W / nb;
	for (let i = 0; i < nb; i++) {
		const x = -W / 2 + (i + 0.5) * pas; if (Math.abs(x) < 9) continue;
		l.add(M.vitre(), panneauOgive(3.0, 3.2, 1), [x0 + x, y0 + 0.6, z0 + 0.18]);
		l.add(M.creme(), cadreOgive(3.0, 3.2, 1, 0.42, 0.34), [x0 + x, y0 + 0.6, z0 + 0.2]);
		l.add(M.or(), geoSoleil(0.35, 0.08), [x0 + x, y0 + 5.65, z0 + 0.4]);
		l.add(M.vitre(), boite(2.2, 4.4, 0.06), [x0 + x, y0 + H1 + 3.4, z0 + 0.04]);
		B(M.blanc(), x, H1 + 3.4, 0.1, 0.1, 4.4, 0.05); B(M.blanc(), x, H1 + 4.8, 0.1, 2.2, 0.1, 0.05);
		B(M.creme(), x, H1 + 1.0, 0.24, 3.0, 0.22, 0.5); B(M.creme(), x, H1 + 5.95, 0.2, 3.1, 0.5, 0.32);
		l.add(matFerronnerie(), plan(2.8, 1.0), [x0 + x, y0 + H1 + 1.6, z0 + 0.45]);
	}
	for (let i = 0; i <= nb; i++) {const x = -W / 2 + i * pas; if (Math.abs(x) < 9.5) continue; B(M.pierre(), x, H1 + (H2 - H1) / 2, 0.2, 0.9, H2 - H1, 0.4); B(M.or(), x, H2 - 0.4, 0.3, 1.1, 0.35, 0.5);}
	B(M.creme(), 0, H1, 0.3, W + 0.2, 0.5, 0.6);
	B(M.creme(), 0, H2 + 0.3, 0.45, W + 0.8, 0.6, 1.0);
	// balustrade d'attique
	B(M.creme(), 0, H2 + 0.75, 0.1, W, 0.3, 0.9); B(M.creme(), 0, H2 + 2.05, 0.1, W + 0.2, 0.3, 1.0);
	for (let x = -W / 2 + 0.4; x < W / 2; x += 0.75) l.add(M.creme(), memoG("balustre", () => new THREE.CylinderGeometry(0.16, 0.24, 1.0, 8)), [x0 + x, y0 + H2 + 1.4, z0 + 0.1]);
	// toit d'ardoise en croupe
	const yt = y0 + H2 + 2.2, hr = 7;
	const a = x0 - W / 2, b = x0 + W / 2, zf = z0 - 0.6, zb = z0 - D, zm = (zf + zb) / 2;
	l.add(M.ardoise(), poly([V(a, yt, zf), V(b, yt, zf), V(b - 8, yt + hr, zm), V(a + 8, yt + hr, zm)]));
	l.add(M.ardoise(), poly([V(b, yt, zb), V(a, yt, zb), V(a + 8, yt + hr, zm), V(b - 8, yt + hr, zm)]));
	l.add(M.ardoise(), poly([V(a, yt, zb), V(a, yt, zf), V(a + 8, yt + hr, zm)]));
	l.add(M.ardoise(), poly([V(b, yt, zf), V(b, yt, zb), V(b - 8, yt + hr, zm)]));
	l.add(M.or(), boite(W - 16, 0.3, 0.4), [x0, yt + hr + 0.15, zm]);
	// avant-corps : 4 colonnes, entablement, fronton au soleil, porte, marches
	B(M.creme(), 0, H2 / 2, 1.6, 19, H2, 3.2);
	B(M.bordeaux(), 0, 3.2, 3.25, 4.4, 6.4, 0.1);
	l.add(M.creme(), cadreOgive(4.6, 4.2, 1, 0.55, 0.4), [x0, y0, z0 + 3.3]);
	for (let i = 0; i < 4; i++) {const x = -7.5 + i * 5; l.add(M.creme(), cylindre(0.85, 0.95, H2 - 1.2, 18), [x0 + x, y0 + 0.6 + (H2 - 1.2) / 2, z0 + 5.2]); B(M.pierre(), x, 0.3, 5.2, 2.3, 0.6, 2.3); B(M.or(), x, H2 - 0.45, 5.2, 2.1, 0.5, 2.1);}
	B(M.creme(), 0, H2 + 0.4, 4.2, 20, 1.2, 3.0);
	l.add(M.creme(), poly([V(x0 - 10.5, y0 + H2 + 1.0, z0 + 5.6), V(x0 + 10.5, y0 + H2 + 1.0, z0 + 5.6), V(x0, y0 + H2 + 6.4, z0 + 5.6)]));
	l.add(M.ardoise(), poly([V(x0 - 10.8, y0 + H2 + 1.0, z0 + 5.8), V(x0, y0 + H2 + 6.6, z0 + 5.8), V(x0, y0 + H2 + 6.6, z0 + 0.4), V(x0 - 10.8, y0 + H2 + 1.0, z0 + 0.4)]));
	l.add(M.ardoise(), poly([V(x0 + 10.8, y0 + H2 + 1.0, z0 + 0.4), V(x0, y0 + H2 + 6.6, z0 + 0.4), V(x0, y0 + H2 + 6.6, z0 + 5.8), V(x0 + 10.8, y0 + H2 + 1.0, z0 + 5.8)]));
	l.add(M.or(), geoSoleil(2.0, 0.35), [x0, y0 + H2 + 3.0, z0 + 5.75]);
	for (let k = 0; k < 4; k++) B(M.creme(), 0, (4 - k) * 0.15, 6.8 + k * 0.7, 21, (4 - k) * 0.3, 0.7);
	// dôme central, tours d'angle
	dome(l, [x0, y0 + H2 + 7.6, z0 - D / 2], 7.5);
	for (const sg of [-1, 1]) tour(l, [x0 + sg * (W / 2 - 2), y0, z0 - 4], 8, 24);
};

// ================================================================ montagne enneigée (sommet qui peut glisser)
type Tri = {a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; col: THREE.Color};
const COUL_MONT = {neige: ["#ffffff", "#f4f8ff", "#eaf0fa"], roche: ["#4e566a", "#5a6276", "#454c5e", "#636a7c"], foret: ["#3e6a36", "#4a7640", "#365e30"]};
/** Facettes d'un pic (anneaux autour d'un sommet), couleur par facette selon la hauteur (forêt, roche, neige). */
const facettesPic = (H: number, R: number, graine: number, cx = 0, cz = 0, Hneige = 0.5): Tri[] => {
	const r = alea(graine), N = 26, J = 11, ph = [r() * 6, r() * 6, r() * 6];
	const pts: THREE.Vector3[][] = [];
	for (let j = 0; j <= J; j++) {
		const u = j / J, ring: THREE.Vector3[] = [];
		for (let i = 0; i < N; i++) {
			const a = (i / N) * Math.PI * 2 + (j ? (r() - 0.5) * 0.12 : 0);
			const rr = j === 0 ? 0 : R * Math.pow(u, 0.9) * (1 + 0.2 * Math.sin(3 * a + ph[0]) + 0.1 * Math.sin(7 * a + ph[1]) + (r() - 0.5) * 0.14);
			const y = j === J ? -6 : H * (1 - Math.pow(u, 0.72)) * (1 + (j ? (r() - 0.5) * 0.07 : 0)) + H * 0.05 * Math.sin(5 * a + ph[2]) * u * (1 - u) * 4;
			ring.push(V(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr));
		}
		pts.push(ring);
	}
	const T: Tri[] = [];
	const col = (p: THREE.Vector3, slope: number) => {
		const h = p.y / H + (r() - 0.5) * 0.08, pal = h > Hneige + (slope > 0.75 ? 0.08 : 0) ? COUL_MONT.neige : h > 0.16 ? COUL_MONT.roche : COUL_MONT.foret;
		return new THREE.Color(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.94 + r() * 0.12);
	};
	const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
		const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), m = a.clone().add(b).add(c).multiplyScalar(1 / 3);
		const out = V(m.x - cx, 0, m.z - cz);
		const ok = n.dot(out) + n.y * 0.001 >= 0 || n.y > 0;
		const [A, Bq, C] = ok ? [a, b, c] : [a, c, b];
		T.push({a: A.clone(), b: Bq.clone(), c: C.clone(), col: col(m, 1 - Math.abs(n.y))});
	};
	for (let j = 0; j < J; j++) for (let i = 0; i < N; i++) {
		const i1 = (i + 1) % N, a = pts[j][i], b = pts[j][i1], c = pts[j + 1][i], d = pts[j + 1][i1];
		if (j === 0) tri(a, d, c); else {tri(a, b, d); tri(a, d, c);}
	}
	return T;
};
/** Coupe des facettes par un plan (point C, normale n) : dessous, dessus, et les points du bord de coupe. */
const couper = (T: Tri[], C: THREE.Vector3, n: THREE.Vector3, rMax = Infinity) => {
	const dessous: Tri[] = [], dessus: Tri[] = [], bord: THREE.Vector3[] = [];
	const d = (p: THREE.Vector3) => p.clone().sub(C).dot(n);
	for (const t of T) {
		const P = [t.a, t.b, t.c], D = P.map(d), m = t.a.clone().add(t.b).add(t.c).multiplyScalar(1 / 3);
		if (Math.hypot(m.x - C.x, m.z - C.z) > rMax) {dessous.push(t); continue;}
		if (D.every((x) => x <= 0)) {dessous.push(t); continue;}
		if (D.every((x) => x >= 0)) {dessus.push(t); continue;}
		const haut: THREE.Vector3[] = [], bas: THREE.Vector3[] = [];
		for (let i = 0; i < 3; i++) {
			const p = P[i], q = P[(i + 1) % 3], dp = D[i], dq = D[(i + 1) % 3];
			if (dp >= 0) haut.push(p); if (dp <= 0) bas.push(p);
			if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) {const x = p.clone().lerp(q, dp / (dp - dq)); haut.push(x); bas.push(x); bord.push(x);}
		}
		for (let i = 1; i < haut.length - 1; i++) dessus.push({a: haut[0], b: haut[i], c: haut[i + 1], col: t.col});
		for (let i = 1; i < bas.length - 1; i++) dessous.push({a: bas[0], b: bas[i], c: bas[i + 1], col: t.col});
	}
	return {dessous, dessus, bord};
};
const geoTris = (T: Tri[]) => {
	const pos: number[] = [], col: number[] = [];
	for (const t of T) for (const p of [t.a, t.b, t.c]) {pos.push(p.x, p.y, p.z); col.push(t.col.r, t.col.g, t.col.b);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
	return g;
};
/** Face de coupe : enveloppe convexe des points du bord (dans le plan), triangulée en éventail ; `sens` 1 = normale +n, −1 = −n. */
const geoCoupe = (bord: THREE.Vector3[], C: THREE.Vector3, n: THREE.Vector3, sens: 1 | -1) => {
	const e1 = V(0, 0, 1).cross(n).normalize(), e2 = n.clone().cross(e1);
	const P2 = bord.map((p) => {const q = p.clone().sub(C); return {x: q.dot(e1), y: q.dot(e2), p};}).sort((a, b) => a.x - b.x || a.y - b.y);
	const cr = (o: {x: number; y: number}, a: {x: number; y: number}, b: {x: number; y: number}) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
	const lo: typeof P2 = [], hi: typeof P2 = [];
	for (const p of P2) {while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p);}
	for (let i = P2.length - 1; i >= 0; i--) {const p = P2[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p);}
	const env = lo.slice(0, -1).concat(hi.slice(0, -1));
	const ctr = env.reduce((s, q) => s.add(q.p), V(0, 0, 0)).multiplyScalar(1 / Math.max(1, env.length));
	const pos: number[] = [], uv: number[] = [];
	for (let i = 0; i < env.length; i++) {
		const a = env[i].p, b = env[(i + 1) % env.length].p, tri = sens === 1 ? [ctr, a, b] : [ctr, b, a];
		const nn = tri[1].clone().sub(tri[0]).cross(tri[2].clone().sub(tri[0]));
		const ordre = nn.dot(n) * sens >= 0 ? tri : [tri[0], tri[2], tri[1]];
		for (const q of ordre) {pos.push(q.x, q.y, q.z); const d = q.clone().sub(C); uv.push(d.dot(e1) / 40, d.dot(e2) / 40);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
	return {g, env: env.map((q) => q.p), ctr};
};
/** Roche fraîchement tranchée : strates claires et sombres, veines, grain. */
const matCoupe = () => memoM("rd-coupe", () => {
	const t = toileRD("coupe-roche", 256, 256, (g, r) => {
		g.fillStyle = "#d8d0c0"; g.fillRect(0, 0, 256, 256);
		for (let y = 0; y < 256; y += 6 + r() * 14) {g.fillStyle = r() < 0.5 ? `rgba(255,250,240,${0.12 + r() * 0.15})` : `rgba(70,66,74,${0.1 + r() * 0.18})`; g.fillRect(0, y, 256, 3 + r() * 8);}
		for (let i = 0; i < 4000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "40,40,50"},${0.06 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.9, side: THREE.DoubleSide});
});
const matMont = () => memoM("rd-montagne", () => new THREE.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: 0.95, emissive: "#1a2234", emissiveIntensity: 0.1}));
/** Grande montagne enneigée à facettes (pic principal + deux épaules), à `p`, hauteur `H` ; `sommet` 0…1 = sommet
 *  tranché net qui glisse le long de la coupe (vers +x du repère tourné de `ry`) puis tombe, avec trait de lumière sur la coupe au
 *  début et nuages de poussière ; `t` (s). */
export const MontagneRD: React.FC<{p: V3; H?: number; ry?: number; sommet?: number; t?: number; chuteAvant?: number}> = ({p, H = 260, ry = 0, sommet = 0, t = 0, chuteAvant = 0}) => {
	const d = useMemo(() => {
		const R = H * 1.15;
		const pic = facettesPic(H, R, 7, 0, 0, 0.58);
		const beta = THREE.MathUtils.degToRad(18), C = V(0, H * 0.76, 0), n = V(Math.sin(beta), Math.cos(beta), 0);
		const {dessous, dessus, bord} = couper(pic, C, n, R * 0.36);
		const capB = geoCoupe(bord, C, n, 1), capH = geoCoupe(bord, C, n, -1);
		const ep1 = facettesPic(H * 0.62, R * 0.8, 21, -R * 0.62, R * 0.08, 0.55), ep2 = facettesPic(H * 0.5, R * 0.7, 33, R * 0.66, -R * 0.12, 0.55);
		const descente = V(Math.cos(beta), -Math.sin(beta), 0);
		return {bas: geoTris([...dessous, ...ep1, ...ep2]), haut: geoTris(dessus), capB: capB.g, capH: capH.g, env: capB.env, ctr: capB.ctr, descente, n};
	}, [H]);
	const u = cl(sommet);
	const g1 = cl((u - 0.04) / 0.56), g2 = cl((u - 0.6) / 0.4);
	const glisse = H * 0.16 * g1 * g1 + H * 0.22 * g2;
	const off = d.descente.clone().multiplyScalar(glisse).add(V(0, -H * 0.42 * g2 * g2, -H * chuteAvant * g2 * g2));
	const ang = -(0.06 * g1 * g1 + 0.7 * g2 * g2);
	const flash = u > 0 ? lis(u / 0.02) * (1 - lis((u - 0.03) / 0.12)) : 0;
	const anneau = useMemo(() => {
		if (d.env.length < 3) return null;
		const pts = [...d.env, d.env[0]].map((q) => q.clone());
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0), 120, H * 0.005, 5, true);
	}, [d]);
	// poussière : pluie de roches fines le long de la coupe pendant la glissade, nuage au pied quand le sommet tombe
	const R = alea(5), puffs: Spr[] = [];
	if (u > 0.06) {
		const pied = d.ctr.clone().add(off);
		for (let i = 0; i < 26; i++) {
			const k = R(), q = d.env[Math.floor(R() * d.env.length)] ?? d.ctr, vie = cl((u - 0.06 - k * 0.3) / 0.5);
			if (vie <= 0 || vie >= 1) continue;
			const pp = q.clone().lerp(pied, 0.3 + R() * 0.4).add(V(0, -H * 0.25 * vie, 0));
			puffs.push({p: [pp.x, pp.y, pp.z], w: H * (0.06 + 0.1 * vie), h: H * (0.06 + 0.1 * vie), c: [0.6, 0.58, 0.6], a: 1 - vie, rot: i, g: i * 0.37});
		}
		if (u > 0.62) for (let i = 0; i < (chuteAvant ? 34 : 18); i++) {
			const vie = cl((u - 0.62 - R() * 0.12) / 0.38), a = R() * Math.PI * 2;
			const kk = chuteAvant ? 1.4 : 1, pp = d.ctr.clone().add(off).add(V(Math.cos(a) * H * 0.15 * (1 + vie) * kk, chuteAvant ? H * (-0.25 + 0.5 * vie) : -H * 0.05, Math.sin(a) * H * 0.15 * (1 + vie) * kk - (chuteAvant ? H * 0.3 : 0)));
			puffs.push({p: [pp.x, pp.y, pp.z], w: H * (0.1 + 0.25 * vie) * kk, h: H * (0.1 + 0.25 * vie) * kk, c: [0.78, 0.74, 0.7], a: 0.8 * (1 - vie * 0.6), rot: i * 1.3, g: i * 0.61});
		}
	}
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={d.bas} material={matMont()} receiveShadow />
			<mesh geometry={d.capB} material={matCoupe()} />
			<group position={off.toArray()}>
				<group position={d.ctr.toArray()} rotation={[0, 0, ang]}>
					<group position={d.ctr.clone().negate().toArray()}>
						<mesh geometry={d.haut} material={matMont()} />
						<mesh geometry={d.capH} material={matCoupe()} />
					</group>
				</group>
			</group>
			{flash > 0.01 && anneau && <mesh geometry={anneau} material={matLumi("#fff4d8", 2.6 * flash)} />}
			{flash > 0.01 && <Halo p={d.ctr.toArray()} c="#fff0c8" s={H * 0.9} o={0.35 * flash} />}
			{puffs.length > 0 && <Sprites forme="fumee" melange="alpha" items={puffs} t={t} />}
		</group>
	);
};

// ================================================================ horizon : ville lointaine, collines, nuages, montagne
/** Ville lointaine en instances (maisons claires à toits d'ardoise bleu-vert), quelques dômes dorés et flèches, collines, nuages.
 *  `exclure(x, z)` vrai = pas de maison (la zone construite du lieu). */
const HorizonRD: React.FC<{exclure: (x: number, z: number) => boolean; r0?: number; r1?: number; y0?: number; seed?: number}> = ({exclure, r0 = 70, r1 = 240, y0 = 0, seed = 3}) => {
	const maisons = useMemo(() => {
		const r = alea(seed * 31 + 7), L: {x: number; z: number; y: number; w: number; d: number; h: number; ry: number; c: string}[] = [];
		for (let i = 0; i < 520; i++) {
			const a = r() * Math.PI * 2, dist = r0 + Math.pow(r(), 0.8) * (r1 - r0), x = Math.cos(a) * dist, z = Math.sin(a) * dist;
			if (exclure(x, z)) continue;
			L.push({x, z, y: y0 + Math.max(0, (dist - r0) * 0.05), w: 6 + r() * 5, d: 6 + r() * 4, h: 7 + r() * 9, ry: Math.round(a / (Math.PI / 2)) * (Math.PI / 2) + (r() - 0.5) * 0.15, c: ["#efe5cf", "#e8d4a8", "#f4eee2", "#e2cc9c", "#ecdcb8"][Math.floor(r() * 5)]});
		}
		return L;
	}, [seed, r0, r1, y0]);
	const reperes = useMemo(() => {
		const r = alea(seed * 17 + 3), l = new Lot();
		let n = 0;
		for (let i = 0; i < 40 && n < 6; i++) {const a = r() * Math.PI * 2, dist = r0 + 30 + r() * (r1 - r0 - 40), x = Math.cos(a) * dist, z = Math.sin(a) * dist; if (exclure(x, z)) continue; n++; if (n % 2) dome(l, [x, y0 + (dist - r0) * 0.05 + 10, z], 5 + r() * 4); else tour(l, [x, y0 + (dist - r0) * 0.05, z], 5, 18 + r() * 8);}
		return l.fusion();
	}, [seed, r0, r1, y0]);
	const refM = React.useRef<THREE.InstancedMesh>(null), refT = React.useRef<THREE.InstancedMesh>(null), refF = React.useRef<THREE.InstancedMesh>(null);
	const prisme = useMemo(() => {const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.46)]); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g;}, []);
	React.useLayoutEffect(() => {
		const o = new THREE.Object3D(), c = new THREE.Color();
		maisons.forEach((m, i) => {
			o.position.set(m.x, m.y + m.h / 2, m.z); o.rotation.set(0, m.ry, 0); o.scale.set(m.w, m.h, m.d); o.updateMatrix(); refM.current!.setMatrixAt(i, o.matrix); refM.current!.setColorAt(i, c.set(m.c));
			o.position.set(m.x, m.y + m.h, m.z); o.scale.set(m.w + 1.2, m.w * 0.9, m.d + 1.0); o.updateMatrix(); refT.current!.setMatrixAt(i, o.matrix); refT.current!.setColorAt(i, c.set(ARDOISE_VB[i % ARDOISE_VB.length]));
			o.position.set(m.x, m.y + m.h * 0.6, m.z); o.scale.set(m.w * 0.82, m.h * 0.42, m.d + 0.08); o.updateMatrix(); refF.current!.setMatrixAt(i, o.matrix);
		});
		for (const q of [refM, refT, refF]) {q.current!.instanceMatrix.needsUpdate = true; if (q.current!.instanceColor) q.current!.instanceColor.needsUpdate = true;}
	}, [maisons]);
	const fen = useMemo(() => {const t = toileRD("fenetres-loin", 64, 64, (g) => {g.fillStyle = "#f0e6d0"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#3a5272"; for (let x = 6; x < 64; x += 16) for (let y = 6; y < 64; y += 30) g.fillRect(x, y, 8, 18);}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); return new THREE.MeshStandardMaterial({map: t, roughness: 0.9});}, []);
	return (
		<group>
			<instancedMesh ref={refM} args={[boite(1, 1, 1), undefined, maisons.length]} castShadow receiveShadow><meshStandardMaterial roughness={0.9} /></instancedMesh>
			<instancedMesh ref={refT} args={[prisme, undefined, maisons.length]} castShadow receiveShadow><meshStandardMaterial roughness={0.5} metalness={0.15} /></instancedMesh>
			<instancedMesh ref={refF} args={[boite(1, 1, 1), fen, maisons.length]} />
			<Maillages lot={reperes} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y0 - 0.06, 0]} receiveShadow><circleGeometry args={[r1 + 30, 48]} /><meshStandardMaterial color="#b8ab90" roughness={1} /></mesh>
			<Collines centre={[0, y0 - 1, 0]} r0={r1 + 20} r1={880} haut={46} seed={seed + 11} couleurs={["#8aa44e", "#9cb058", "#7a9446", "#b0b862"]} />
			<Nuages centre={[0, 150, -300]} n={9} etendue={[600, 160]} seed={seed + 6} couleur="#ffffff" ombre="#d4dcf0" taille={1.6} />
			<Nuages centre={[0, 140, 320]} n={7} etendue={[600, 160]} seed={seed + 9} couleur="#ffffff" ombre="#d4dcf0" taille={1.5} />
		</group>
	);
};

/** Bannière de l'école qui ondule (velours bordeaux, soleil doré) pendue à sa barre ; avant +z, `h` hauteur, `w` largeur. */
export const BanniereRD: React.FC<{p: V3; ry?: number; w?: number; h?: number; t: number; fond?: string; g?: number}> = ({p, ry = 0, w = 2, h = 5.2, t, fond = BORDEAUX, g = 0}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 6, 14).translate(0, -h / 2, 0), [w, h]);
	const pos = geo.getAttribute("position") as THREE.BufferAttribute, base = useMemo(() => Float32Array.from(pos.array as Float32Array), [geo]);
	for (let i = 0; i < pos.count; i++) {const x = base[i * 3], y = base[i * 3 + 1], k = -y / h; pos.setZ(i, Math.sin(x * 2.2 + t * 1.6 + g) * 0.05 + Math.sin(t * 1.1 + y * 0.8 + g) * 0.2 * k * k);}
	pos.needsUpdate = true; geo.computeVertexNormals();
	const m = useMemo(() => {const mm = matJeu(`rd-ban-${fond}`, banniereSoleil(fond), [w, h], {rug: 0.85, double: true}); return mm;}, [fond, w, h]);
	const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
	if (!geo.userData.uvMonde) {for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); geo.userData.uvMonde = true;}
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={geo} material={m} castShadow receiveShadow />
			<mesh material={M.or()} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, w + 0.5, 8]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={M.or()} position={[k * (w / 2 + 0.3), 0, 0]}><sphereGeometry args={[0.14, 8, 6]} /></mesh>)}
		</group>
	);
};
/** Guirlande de fanions (or, bordeaux, crème) entre deux points. */
const Fanions: React.FC<{a: V3; b: V3; n?: number; creux?: number; t: number; g?: number}> = ({a, b, n = 18, creux = 1.6, t, g = 0}) => {
	const cordon = useMemo(() => {const pts = Array.from({length: 20}, (_, i) => {const u = i / 19; return V(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux, a[2] + (b[2] - a[2]) * u);}); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.04, 4);}, [a.join(), b.join(), creux]);
	const tri = useMemo(() => {const s = new THREE.Shape([new THREE.Vector2(-0.42, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0, -1.0)]); return new THREE.ShapeGeometry(s);}, []);
	const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2, cols = [OR, BORDEAUX, "#f6eedc"];
	return <>
		<mesh geometry={cordon} material={M.fer()} />
		{Array.from({length: n}, (_, i) => {const u = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux; return <mesh key={i} geometry={tri} material={matUni(cols[i % 3], 0.75, 0, 0, true)} position={[a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]} rotation={[Math.sin(t * 2.4 + i + g) * 0.2, ry, 0]} castShadow />;})}
	</>;
};
/** Lanterne murale dorée sur potence (éteinte de jour). */
const LanterneMur = (l: Lot, p: V3, ry: number) => {
	const c = Math.cos(ry), s = Math.sin(ry), P = (x: number, y: number, z: number): V3 => [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c];
	l.add(M.fer(), boite(0.1, 0.1, 1.2), P(0, 0.5, 0.6), [0, ry, 0]);
	l.add(M.or(), boite(0.5, 0.7, 0.5), P(0, 0, 1.15), [0, ry, 0]);
	l.add(matUni("#fff2d0", 0.3, 0, 0.25), boite(0.4, 0.5, 0.4), P(0, 0, 1.15), [0, ry, 0]);
	l.add(M.or(), memoG("chapeau-lant", () => new THREE.ConeGeometry(0.42, 0.4, 4).rotateY(Math.PI / 4)), P(0, 0.55, 1.15), [0, ry, 0]);
};

// ================================================================ 1. salle de classe
/** Tableau noir à la craie : équations, triangle, petit soleil, date, traces d'effaçage. */
const texTableau = () => toileRD("tableau-noir", 1536, 512, (g, r) => {
	g.fillStyle = "#28342e"; g.fillRect(0, 0, 1536, 512);
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(220,230,224,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1536, r() * 512, 60 + r() * 160, 20 + r() * 50, r() * 0.4, 0, 7); g.fill();}
	for (let i = 0; i < 9000; i++) {g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * 1536, r() * 512, 1, 1);}
	const craie = (txt: string, x: number, y: number, s: number, c = "#f4f2ea") => {g.font = `${s}px "Chalkduster", "Bradley Hand", "Comic Sans MS", cursive`; g.fillStyle = c; g.globalAlpha = 0.92; g.fillText(txt, x, y); g.globalAlpha = 0.25; g.fillText(txt, x + 1.5, y + 1); g.globalAlpha = 1;};
	craie("Lundi", 1340, 60, 34, "#f6e6a0");
	craie("x² − 5x + 6 = 0", 70, 110, 58);
	craie("Δ = b² − 4ac = 1", 80, 196, 48);
	craie("x = 2   ou   x = 3", 90, 282, 48, "#f6e6a0");
	craie("√49 = 7", 120, 380, 46);
	craie("3/4 + 1/8 = 7/8", 90, 460, 44, "#bfe2f2");
	g.strokeStyle = "#f4f2ea"; g.lineWidth = 5; g.globalAlpha = 0.9;
	g.beginPath(); g.moveTo(820, 400); g.lineTo(1120, 400); g.lineTo(820, 150); g.closePath(); g.stroke();
	g.strokeRect(820, 370, 30, 30);
	g.globalAlpha = 1;
	craie("a", 790, 290, 40); craie("b", 960, 450, 40); craie("c", 990, 260, 40);
	craie("a² + b² = c²", 880, 110, 50, "#f6c0c8");
	g.strokeStyle = "#f6e6a0"; g.lineWidth = 4; g.beginPath(); g.arc(1360, 280, 46, 0, 7); g.stroke();
	for (let k = 0; k < 12; k++) {const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(1360 + Math.cos(a) * 58, 280 + Math.sin(a) * 58); g.lineTo(1360 + Math.cos(a) * 82, 280 + Math.sin(a) * 82); g.stroke();}
	craie("☺", 1338, 296, 40, "#f6e6a0");
});
/** Carte du royaume sur parchemin : côte, montagnes, rivières, forêts, routes, la ville sainte au soleil doré, rose des vents. */
const texCarte = () => toileRD("carte-royaume", 1024, 700, (g, r) => {
	const d = g.createRadialGradient(512, 350, 100, 512, 350, 620); d.addColorStop(0, "#f2e2b8"); d.addColorStop(1, "#cfae72");
	g.fillStyle = d; g.fillRect(0, 0, 1024, 700);
	g.fillStyle = "#8fb8c8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(260, 0);
	for (let y = 0; y <= 700; y += 35) g.lineTo(200 + Math.sin(y * 0.03) * 60 + r() * 30, y);
	g.lineTo(0, 700); g.closePath(); g.fill();
	g.strokeStyle = "#5a7a88"; g.lineWidth = 3; g.stroke();
	for (let i = 0; i < 26; i++) {const x = 560 + r() * 380, y = 60 + r() * 220, s = 26 + r() * 26; g.fillStyle = "#9a8a72"; g.beginPath(); g.moveTo(x - s, y + s); g.lineTo(x, y - s * 0.4); g.lineTo(x + s, y + s); g.closePath(); g.fill(); g.fillStyle = "#fbf8f0"; g.beginPath(); g.moveTo(x - s * 0.3, y + s * 0.1); g.lineTo(x, y - s * 0.4); g.lineTo(x + s * 0.3, y + s * 0.1); g.closePath(); g.fill(); g.strokeStyle = "#5a4a3a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - s, y + s); g.lineTo(x, y - s * 0.4); g.lineTo(x + s, y + s); g.stroke();}
	for (let i = 0; i < 160; i++) {const x = 300 + r() * 280, y = 380 + r() * 260; g.fillStyle = r() < 0.5 ? "#5a7a42" : "#6a8a4a"; g.beginPath(); g.arc(x, y, 6 + r() * 5, 0, 7); g.fill();}
	g.strokeStyle = "#4a88b0"; g.lineWidth = 5; g.beginPath(); g.moveTo(720, 260); g.bezierCurveTo(640, 360, 520, 300, 420, 420); g.bezierCurveTo(360, 500, 300, 520, 240, 560); g.stroke();
	g.strokeStyle = "#8a5a2a"; g.setLineDash([10, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(640, 400); g.lineTo(820, 520); g.moveTo(640, 400); g.lineTo(450, 250); g.moveTo(640, 400); g.lineTo(700, 620); g.stroke(); g.setLineDash([]);
	dessineSoleil(g, 640, 400, 46, "#e8a828", "#a8701a");
	g.fillStyle = "#3a2a1a"; g.font = 'bold 34px "Georgia", serif'; g.fillText("ROYAUME DU SOLEIL", 560, 680);
	g.font = 'italic 24px "Georgia", serif'; g.fillText("Ville sainte", 600, 470); g.fillText("Mont Blanc-Ciel", 640, 40); g.fillText("Mer d'Azur", 40, 350);
	for (const [x, y] of [[820, 520], [450, 250], [700, 620]]) {g.fillStyle = "#7a1a2c"; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();}
	g.save(); g.translate(930, 600); g.strokeStyle = "#5a3a1a"; g.lineWidth = 2; for (let k = 0; k < 8; k++) {g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, k % 2 ? -30 : -52); g.stroke();} g.restore();
	g.strokeStyle = "#7a5a32"; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 684);
});
/** Livres d'une étagère (dos de couleurs, hauteurs variées) ajoutés au lot. */
const livres = (l: Lot, x0: number, x1: number, y: number, z: number, graine: number, ry = 0) => {
	const r = alea(graine), cols = ["#7a1a2c", "#1e3a6a", "#2a5a32", "#6a4a1e", "#c89a3a", "#4a2a5a", "#e8e0cc"];
	let x = x0;
	while (x < x1 - 0.2) {const w = 0.16 + r() * 0.16, h = 0.85 + r() * 0.45; if (r() < 0.08) {x += 0.3; continue;} l.add(matUni(cols[Math.floor(r() * cols.length)], 0.75), boite(w, h, 0.72), ry ? [z, y + h / 2, x + w / 2] : [x + w / 2, y + h / 2, z], [0, ry, r() < 0.05 ? 0.2 : 0]); x += w + 0.02;}
};
export const ClasseRD: React.FC<{t: number; dehors?: boolean; sommet?: number; sansMeneaux?: boolean}> = ({t, dehors = true, sommet = 0, sansMeneaux = false}) => {
	const C = RD.classe, {X, Z0, Z1, H} = C;
	const lots = useMemo(() => {
		const env = new Lot(), l = new Lot(), mf = new Lot();
		const L = Z1 - Z0, zc = (Z0 + Z1) / 2;
		env.add(M.parquet(), boite(2 * X, 0.2, L), [0, -0.1, zc]);
		env.add(M.enduit("#f3ead6"), boite(2 * X, 0.3, L), [0, H + 0.15, zc]);
		// murs : enduit crème au-dessus d'un lambris de bois ; mur des fenêtres (x +X) projette l'ombre du soleil (taches de lumière au sol)
		env.add(M.mur(), boite(2 * X, H, 0.4), [0, H / 2, Z0 - 0.2]);
		env.add(M.mur(), boite(2 * X, H, 0.4), [0, H / 2, Z1 + 0.2]);
		env.add(M.mur(), boite(0.4, H, L), [-X - 0.2, H / 2, zc]);
		mf.add(M.mur(), murPerce(L, H, 0.8, C.fenetres.map((z) => ({x: z - zc, y: 2.0, w: 4.2, h: 3.8, k: 1}))), [X + 0.4, 0, zc], [0, -Math.PI / 2, 0]);
		for (const [w, p, ry] of [[2 * X, [0, 1.3, Z0 + 0.06], 0], [2 * X, [0, 1.3, Z1 - 0.06], 0], [L, [-X + 0.06, 1.3, zc], Math.PI / 2], [L, [X - 0.06, 1.0, zc], Math.PI / 2]] as [number, V3, number][]) {
			l.add(M.lambris(), boite(w, p[1] * 2, 0.12), p, [0, ry, 0]);
			l.add(M.bois(), boite(w, 0.18, 0.26), [p[0], p[1] * 2 + 0.05, p[2]], [0, ry, 0]);
		}
		// pilastres à chapiteau doré et poutres du plafond à caissons
		for (let z = Z0 + 2.3; z < Z1; z += 4.6) {for (const x of [-X + 0.2]) {l.box(M.pierre(), [x, H / 2, z], [0.5, H, 0.8]); l.box(M.or(), [x + 0.05, H - 0.9, z], [0.6, 0.35, 0.95]);} l.box(M.boisClair(), [0, H - 0.22, z], [2 * X, 0.44, 0.45]);}
		for (const x of [-X / 2, 0, X / 2]) l.box(M.boisClair(), [x, H - 0.16, zc], [0.34, 0.32, L]);
		l.box(M.creme(), [0, H - 0.1, Z0 + 0.25], [2 * X, 0.3, 0.5]); l.box(M.creme(), [0, H - 0.1, Z1 - 0.25], [2 * X, 0.3, 0.5]);
		// fenêtres : encadrement de pierre, meneaux et traverses, appui ; vitres absentes (vue nette sur la montagne)
		for (const z of C.fenetres) {
			l.add(M.creme(), cadreOgive(4.2, 3.8, 1, 0.4, 0.3), [X - 0.05, 2.0, z], [0, -Math.PI / 2, 0]);
			l.box(M.creme(), [X - 0.3, 1.9, z], [0.9, 0.22, 4.9]);
			if (!sansMeneaux) {
				l.box(M.blanc(), [X + 0.4, 4.0, z], [0.16, 4.0, 0.16]);
				for (const y of [3.6, 5.4]) l.box(M.blanc(), [X + 0.4, y, z], [0.14, 0.14, 4.2]);
				for (const a of [-0.6, 0, 0.6]) {const aa = Math.PI / 2 + a; l.add(M.blanc(), boite(0.12, 2.1, 0.12), [X + 0.4, 5.8 + Math.sin(aa) * 1.05, z + Math.cos(aa) * 1.05], [-a, 0, 0]);}
			}
		}
		// estrade, tableau noir (cadre, auget, craies), soleil doré, horloge
		l.box(M.parquet(), [0, C.estrade / 2, Z0 + 1.9], [2 * X, C.estrade, 3.8]);
		l.box(M.bois(), [0, C.estrade / 2, Z0 + 3.82], [2 * X, C.estrade, 0.1]);
		l.box(M.bois(), [0, 4.9, Z0 + 0.06], [13.6, 4.8, 0.12]);
		l.box(M.bois(), [0, 2.48, Z0 + 0.3], [13.4, 0.14, 0.42]);
		for (let k = 0; k < 4; k++) l.box(matUni("#f6f4ee", 0.9), [-4 + k * 1.3 + (k % 2) * 0.3, 2.6, Z0 + 0.32], [0.35, 0.09, 0.09]);
		l.box(M.bois(), [3.6, 2.66, Z0 + 0.3], [0.9, 0.24, 0.34]); l.box(matUni("#8a8a8a", 0.95), [3.6, 2.54, Z0 + 0.3], [0.86, 0.08, 0.3]);
		l.add(M.or(), geoSoleil(1.1, 0.16), [0, 8.15, Z0 + 0.12]);
		l.add(M.or(), cylindre(0.75, 0.75, 0.14, 24), [-X + 0.1, 7.2, -6.5], [0, 0, Math.PI / 2]);
		l.add(matUni("#fbf6e8", 0.6), cylindre(0.62, 0.62, 0.16, 24), [-X + 0.12, 7.2, -6.5], [0, 0, Math.PI / 2]);
		for (const [a, k] of [[0.5, 0.45], [2.1, 0.32]] as [number, number][]) l.add(M.fer(), boite(0.04, k, 0.06), [-X + 0.24, 7.2 + Math.cos(a) * k / 2, -6.5 + Math.sin(a) * k / 2], [a, 0, 0]);
		// bureau du professeur (sur l'estrade) : caisson, livres, globe
		const bp = C.bureauProf;
		l.box(M.bois(), [bp[0], bp[1] + 1.25, bp[2]], [4.6, 2.5, 2.0]); l.box(M.boisClair(), [bp[0], bp[1] + 2.55, bp[2]], [4.9, 0.14, 2.3]);
		l.box(M.lambris(), [bp[0], bp[1] + 1.25, bp[2] + 1.02], [4.0, 2.0, 0.06]);
		l.add(M.or(), geoSoleil(0.32, 0.06), [bp[0], bp[1] + 1.6, bp[2] + 1.08]);
		livres(l, bp[0] - 2.1, bp[0] - 0.6, bp[1] + 2.62, bp[2] - 0.2, 5);
		// porte double du fond, patères et cartables
		const pt = C.porte;
		l.box(M.bois(), [pt[0], 3.1, Z1 - 0.08], [3.6, 6.2, 0.14]);
		for (const k of [-0.9, 0.9]) {l.box(M.vitre(), [pt[0] + k, 4.6, Z1 - 0.16], [1.1, 1.8, 0.04]); l.box(M.or(), [pt[0] + k * 0.18, 3.0, Z1 - 0.2], [0.1, 0.5, 0.1]);}
		l.box(M.creme(), [pt[0], 6.45, Z1 - 0.15], [4.4, 0.5, 0.3]); for (const k of [-1, 1]) l.box(M.creme(), [pt[0] + k * 2.0, 3.1, Z1 - 0.15], [0.4, 6.2, 0.3]);
		for (let k = 0; k < 4; k++) {const x = -4 + k * 1.2; l.box(M.or(), [x, 4.4, Z1 - 0.15], [0.1, 0.1, 0.3]); if (k % 2 === 0) l.box(matUni(["#6a3a1e", BORDEAUX, "#2a3a5a"][k % 3], 0.8), [x, 3.75, Z1 - 0.35], [0.8, 1.1, 0.4]);}
		// bibliothèques du mur du fond (x 0…10)
		for (const x0 of [0.6, 5.8]) {
			l.box(M.bois(), [x0 + 2.2, 3.3, Z1 - 0.7], [4.6, 6.6, 1.2]);
			l.box(matUni("#3a2414", 0.9), [x0 + 2.2, 3.3, Z1 - 0.62], [4.2, 6.2, 1.0]);
			for (let k = 0; k < 4; k++) {l.box(M.bois(), [x0 + 2.2, 0.5 + k * 1.55, Z1 - 0.65], [4.3, 0.1, 1.05]); livres(l, x0 + 0.2, x0 + 4.2, 0.55 + k * 1.55, Z1 - 0.7, 11 + k * 7 + x0);}
			l.box(M.or(), [x0 + 2.2, 6.7, Z1 - 0.7], [4.8, 0.2, 1.3]);
		}
		return {env: env.fusion(), obj: l.fusion(), mur: mf.fusion()};
	}, [sansMeneaux]);
	// carte du royaume, bannière, tableau
	const tab = useMemo(() => new THREE.MeshStandardMaterial({map: texTableau(), roughness: 0.85}), []);
	const carte = useMemo(() => new THREE.MeshStandardMaterial({map: texCarte(), roughness: 0.9}), []);
	const dehorsLot = useMemo(() => {
		if (!dehors) return null;
		const l = new Lot(), y0 = -26;
		l.add(M.dalles(), boite(50, 0.2, 200), [X + 25, y0 - 0.1, 0]);
		l.add(M.creme(), boite(2, 26, 200), [X + 1.2, y0 + 13, 0]);
		for (let i = 0; i < 4; i++) rangee(l, {x0: 46 + i * 26, z0: -90, ry: -Math.PI / 2, u0: 0, u1: 180, seed: 300 + i, y0, detail: i < 2 ? 2 : 1, boutiques: 0.1});
		dome(l, [150, y0 + 16, -80], 12); dome(l, [210, y0 + 14, 60], 9);
		tour(l, [140, y0, -30], 7, 30); tour(l, [190, y0, 10], 6, 26);
		basilique(l, [165, y0, 40], 0.9);
		return l.fusion();
	}, [dehors]);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.mur} ombre />
			<Maillages lot={lots.obj} />
			<mesh material={tab} position={[0, 4.9, Z0 + 0.13]}><planeGeometry args={[13, 4.33]} /></mesh>
			<mesh material={carte} position={C.carte} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6.2, 4.24]} /></mesh>
			<mesh geometry={boite(0.12, 4.7, 6.7)} material={M.or()} position={[C.carte[0] - 0.08, C.carte[1], C.carte[2]]} />
			<BanniereRD p={[-X + 0.35, 8.2, 6.5]} ry={Math.PI / 2} w={2.2} h={5.0} t={t} />
			<BanniereRD p={[X - 0.5, 8.6, -0.95]} ry={-Math.PI / 2} w={1.6} h={4.2} t={t} g={1.4} />
			{/* pupitres en rangs (le pupitre de Haru a un livre et un encrier) */}
			{C.rangs.flatMap((z, j) => C.colonnes.map((x, i) => <group key={`${i}-${j}`}>
				<group position={[x, 0, z + 1.45 * (1 - K_MEUBLE)]} scale={[K_MEUBLE, K_PLATEAU, K_MEUBLE]}><Pupitre chaise={false} graine={i * 7 + j} objets={i === 3 && j === 3 ? ["cahier", "livre", "encrier"] : (i + j) % 3 === 0 ? ["livre"] : ["cahier"]} plaque={OR} /></group>
				<group position={[x, 0, z + 1.45 * (1 - K_MEUBLE)]} scale={K_MEUBLE}><Pupitre bureau={false} graine={i * 7 + j} /></group></group>))}
			{/* plafonniers : vasques de verre dépoli sur chaîne dorée (éteints de jour) */}
			{[-5, 3].map((z) => [-5, 5].map((x) => <group key={`${x}${z}`} position={[x, H - 2.2, z]}>
				<mesh material={M.or()} position={[0, 1.1, 0]}><cylinderGeometry args={[0.04, 0.04, 2.2, 4]} /></mesh>
				<mesh material={M.or()}><cylinderGeometry args={[0.7, 0.4, 0.3, 12]} /></mesh>
				<mesh material={matUni("#fff4e0", 0.4, 0, 0.35)} position={[0, -0.32, 0]}><sphereGeometry args={[0.55, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
			</group>))}
			{/* soleil par les fenêtres : rayons visibles et poussière */}
			{C.fenetres.map((z) => <Rayon key={z} de={[X + 5, 9, z - 1.4]} vers={[X - 7.5, -1, z + 2]} c="#fff0d0" r0={1.6} r1={2.4} o={0.1} />)}
			<Poussiere centre={[X - 4, 4, 3]} etendue={[7, 6, 18]} n={220} t={t} c="#fff2d8" taille={0.07} o={0.55} />
			{dehorsLot && <group><Maillages lot={dehorsLot} /></group>}
			{dehors && <>
				<HorizonRD exclure={(x, z) => x < 240 && x > -40 && Math.abs(z) < 150} r0={60} r1={320} y0={-26} seed={4} />
				<MontagneRD p={C.montagne} H={320} ry={C.montagneRy} t={t} sommet={sommet} chuteAvant={0.55} />
			</>}
		</group>
	);
};

// ================================================================ 2. rue de la ville
export const RueRD: React.FC<{t: number; chiens?: boolean; incline?: number; montagne?: boolean}> = ({t, chiens = true, incline = 0, montagne = true}) => {
	const R = RD.rue, F = R.facade;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.paves(), boite(2 * R.chaussee, 0.2, R.z0 - R.z1 + 40), [0, -0.1, (R.z0 + R.z1) / 2 - 20]);
		for (const sg of [-1, 1]) {
			env.add(M.dalles(), boite(F - R.chaussee, 0.4, R.z0 - R.z1), [sg * (R.chaussee + F) / 2, 0.0, (R.z0 + R.z1) / 2]);
			l.box(M.creme(), [sg * (R.chaussee + 0.15), 0.1, (R.z0 + R.z1) / 2], [0.3, 0.42, R.z0 - R.z1]);
		}
		// façades des deux côtés (une ruelle à z ≈ −40 côté ouest)
		rangee(l, {x0: -F, z0: R.z0, ry: Math.PI / 2, u0: 0, u1: R.z0 - R.z1, seed: 11, trous: [[100, 108]], boutiques: 0.5, y0: 0.2});
		rangee(l, {x0: F, z0: R.z1, ry: -Math.PI / 2, u0: 0, u1: R.z0 - R.z1, seed: 23, boutiques: 0.5, y0: 0.2});
		for (let z = R.z0 - 6; z > R.z1; z -= 13) for (const sg of [-1, 1]) LanterneMur(l, [sg * F, 7.6, z + sg * 3], sg > 0 ? -Math.PI / 2 : Math.PI / 2);
		// place au bout : dallage, basilique au dôme doré, maisons autour
		env.add(M.dalles(), boite(90, 0.2, 70), [0, -0.08, R.z1 - 34]);
		basilique(l, R.basilique, 1.1);
		rangee(l, {x0: -45, z0: R.z1, ry: Math.PI / 2, u0: 0, u1: 70, seed: 47, detail: 1});
		rangee(l, {x0: 45, z0: R.z1 - 70, ry: -Math.PI / 2, u0: 0, u1: 70, seed: 49, detail: 1});
		rangee(l, {x0: -45, z0: -205, ry: 0, u0: 0, u1: 90, seed: 41, detail: 0, nMin: 4, nMax: 5});
		// derrière les façades : toits de la seconde rangée (silhouettes)
		rangee(l, {x0: -F - 13, z0: R.z0, ry: Math.PI / 2, u0: 0, u1: R.z0 - R.z1, seed: 51, detail: 0, nMin: 4, nMax: 5});
		rangee(l, {x0: F + 13, z0: R.z1, ry: -Math.PI / 2, u0: 0, u1: R.z0 - R.z1, seed: 53, detail: 0, nMin: 4, nMax: 5});
		// bout de rue côté +z : un arc de porte de ville
		l.box(M.creme(), [0, 12, R.z0 + 3], [2 * F + 4, 6, 4]);
		for (const sg of [-1, 1]) l.box(M.pierre(), [sg * (F - 0.5), 6, R.z0 + 3], [3, 12, 4]);
		l.add(M.or(), geoSoleil(1.4, 0.25), [0, 12, R.z0 + 1.0]);
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			{[R.z0 - 10, R.z0 - 34, R.z0 - 58, R.z0 - 82, R.z0 - 106, R.z0 - 130].map((z, i) => <Fanions key={z} a={[-F, 12.5, z]} b={[F, 12.5, z - 3]} t={t} g={i} />)}
			{[R.z0 - 22, R.z0 - 70, R.z0 - 118].map((z, i) => <BanniereRD key={z} p={[i % 2 ? F - 0.3 : -F + 0.3, 11, z]} ry={i % 2 ? -Math.PI / 2 : Math.PI / 2} w={1.8} h={4.6} t={t} g={i} />)}
			{chiens && R.chiens.map(([x, y, z, ry], i) => <Chien key={i} p={[x, y, z]} ry={THREE.MathUtils.degToRad(ry)} robe={(["roux", "noir", "blanc"] as RobeChien[])[i % 3]} incline={incline} t={t} graine={i} s={0.95 + (i % 3) * 0.08} />)}
			{[[-7.9, 18], [7.9, -6], [-7.9, -30], [7.9, -54]].map(([x, z], i) => <group key={i}>
				<mesh geometry={cylindre(0.9, 0.7, 1.2, 10)} material={M.creme()} position={[x, 0.8, z]} castShadow />
				<Arbre p={[x, 1.3, z]} s={0.32} graine={i + 4} t={t} />
			</group>)}
			<HorizonRD exclure={(x, z) => Math.abs(x) < 60 && z > -200 && z < 80} r0={70} r1={300} seed={5} />
			{montagne && <MontagneRD p={R.montagne} H={300} t={t} />}
		</group>
	);
};

// ================================================================ 3. cour d'escrime
/** Mannequin d'entraînement : poteau, buste de paille ficelé, bras en traverse, tête en sac. */
const mannequin = (l: Lot, p: V3, ry = 0) => {
	const [x, y, z] = p, paille = matUni("#d8b860", 0.95), toile = matUni("#c8b48a", 0.95);
	l.add(M.bois(), boite(0.35, 4.6, 0.35), [x, y + 2.3, z]);
	l.add(M.bois(), boite(1.4, 0.3, 1.4), [x, y + 0.15, z]);
	l.add(paille, boite(1.7, 1.9, 0.9), [x, y + 3.3, z], [0, ry, 0]);
	l.add(matUni("#6a4a2a", 0.9), boite(1.75, 0.12, 0.95), [x, y + 3.0, z], [0, ry, 0]);
	l.add(matUni("#6a4a2a", 0.9), boite(1.75, 0.12, 0.95), [x, y + 3.7, z], [0, ry, 0]);
	l.add(M.bois(), boite(3.0, 0.24, 0.24), [x, y + 3.9, z], [0, ry, 0]);
	l.add(toile, boite(0.95, 0.95, 0.85), [x, y + 4.8, z], [0, ry, 0]);
	l.add(M.bordeaux(), boite(1.72, 0.5, 0.92), [x, y + 2.55, z], [0, ry, 0]);
};
/** Râtelier d'épées en bois (deux montants, traverses, `n` épées debout) ; avant +z. */
const Ratelier: React.FC<{p: V3; ry?: number; n?: number}> = ({p, ry = 0, n = 7}) => (
	<group position={p} rotation={[0, ry, 0]}>
		{[-1, 1].map((k) => <mesh key={k} geometry={boite(0.3, 3.6, 0.45)} material={M.bois()} position={[k * 2.3, 1.8, 0]} castShadow />)}
		<mesh geometry={boite(5.0, 0.24, 0.55)} material={M.bois()} position={[0, 0.5, 0.05]} castShadow />
		<mesh geometry={boite(5.0, 0.24, 0.35)} material={M.bois()} position={[0, 2.7, -0.05]} castShadow />
		<mesh geometry={boite(5.2, 0.3, 0.6)} material={M.or()} position={[0, 3.65, 0]} castShadow />
		{Array.from({length: n}, (_, i) => <EpeeBois key={i} cadre="objet" s={1.8} p={[-1.9 + (i * 3.8) / (n - 1), 1.35, 0.12]} r={[-0.06, (i % 2 ? 0.25 : -0.2), 0]} bois={i % 3 ? "#c8965a" : "#a87a44"} />)}
	</group>
);
/** Arcade (une travée) : mur percé d'un arc en plein cintre, encadrement, pilastre ; galerie derrière (sol, mur du fond, plafond). */
const arcades = (l: Lot, env: Lot, x0: number, z0: number, ry: number, n: number, pas = 4.75) => {
	const c = Math.cos(ry), s = Math.sin(ry), P = (u: number, y: number, v: number): V3 => [x0 + u * c + v * s, y, z0 - u * s + v * c];
	const L = n * pas;
	for (let i = 0; i < n; i++) {
		const u = (i + 0.5) * pas;
		l.add(M.creme(), murPerce(pas, 7.4, 0.9, [{x: 0, y: 0, w: 3.3, h: 3.4, k: 1}]), P(u, 0, 0), [0, ry, 0]);
		l.add(M.pierre(), cadreOgive(3.3, 3.4, 1, 0.38, 1.0), P(u, 0, 0.02), [0, ry, 0]);
		l.add(M.pierre(), boite(0.75, 7.4, 1.1), P(i * pas, 3.7, 0.1), [0, ry, 0]);
		l.add(M.or(), boite(0.95, 0.3, 1.2), P(i * pas, 5.7, 0.15), [0, ry, 0]);
		l.add(M.or(), geoSoleil(0.32, 0.08), P(u, 6.4, 0.5), [0, ry, 0]);
	}
	l.add(M.pierre(), boite(0.75, 7.4, 1.1), P(L, 3.7, 0.1), [0, ry, 0]);
	l.add(M.creme(), boite(L + 1, 0.6, 1.4), P(L / 2, 7.6, 0.1), [0, ry, 0]);
	// galerie : sol dallé, mur du fond (enduit, portes), toit en appentis d'ardoise
	env.add(M.dalles(), boite(L, 0.2, 5), P(L / 2, 0.0, -2.9), [0, ry, 0]);
	env.add(M.enduit("#efe2c6"), boite(L, 11, 0.5), P(L / 2, 5.5, -5.4), [0, ry, 0]);
	env.add(M.enduit("#f3ead6"), boite(L, 0.3, 5.4), P(L / 2, 7.3, -2.7), [0, ry, 0]);
	for (let i = 1; i < n; i += 2) {l.add(M.bois(), boite(2.0, 3.6, 0.1), P((i + 0.5) * pas, 1.8, -5.1), [0, ry, 0]); l.add(M.creme(), boite(2.6, 0.4, 0.2), P((i + 0.5) * pas, 3.8, -5.05), [0, ry, 0]);}
	const yb = 7.9, yh = 11.2, a = P(-0.6, yb, 1.0), b = P(L + 0.6, yb, 1.0), cc = P(L + 0.6, yh, -5.6), d = P(-0.6, yh, -5.6);
	l.add(M.ardoise(), poly([V(...a), V(...b), V(...cc), V(...d)]));
};
export const EscrimeRD: React.FC<{t: number; montagne?: boolean}> = ({t, montagne = true}) => {
	const E = RD.escrime, A = E.arcades, S = E.sable;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalles(), boite(2 * A.x, 0.2, 34), [0, -0.1, 0]);
		// aire de sable bordée de pierre
		l.box(M.creme(), [0, 0.06, S.z0 - 0.2], [2 * S.x + 0.8, 0.2, 0.4]); l.box(M.creme(), [0, 0.06, S.z1 + 0.2], [2 * S.x + 0.8, 0.2, 0.4]);
		for (const sg of [-1, 1]) l.box(M.creme(), [sg * (S.x + 0.2), 0.06, 0], [0.4, 0.2, S.z1 - S.z0]);
		arcades(l, env, -A.x, A.z, 0, 8);
		arcades(l, env, -A.x, 16, Math.PI / 2, 7, 32 / 7);
		arcades(l, env, A.x, A.z, -Math.PI / 2, 7, 32 / 7);
		// balustrade au sud, au-dessus de la ville en contrebas
		l.box(M.creme(), [0, 0.4, E.balustrade], [2 * A.x, 0.8, 1.0]); l.box(M.creme(), [0, 2.0, E.balustrade], [2 * A.x, 0.3, 1.1]);
		for (let x = -A.x + 0.4; x < A.x; x += 0.7) l.add(M.creme(), memoG("balustre", () => new THREE.CylinderGeometry(0.16, 0.24, 1.0, 8)), [x, 1.3, E.balustrade]);
		for (const x of [-A.x + 0.5, -6, 6, A.x - 0.5]) {l.box(M.pierre(), [x, 1.3, E.balustrade], [0.9, 2.6, 1.2]); l.add(M.or(), geoSoleil(0.4, 0.1), [x, 2.9, E.balustrade], [Math.PI / 2, 0, 0]);}
		env.add(M.dalles(), boite(70, 0.2, 60), [0, -14.1, 48]);
		rangee(l, {x0: -60, z0: 30, ry: 0, u0: 0, u1: 120, seed: 61, y0: -14, detail: 1});
		rangee(l, {x0: -60, z0: 52, ry: 0, u0: 0, u1: 120, seed: 63, y0: -14, detail: 1});
		l.box(M.pierre(), [0, -7, 17.2], [2 * A.x + 2, 14, 1.6]);
		ecole(l, E.ecole, 70);
		for (const p of E.mannequins) mannequin(l, p, 0.3);
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			<mesh geometry={boite(2 * S.x, 0.1, S.z1 - S.z0)} material={M.sable()} position={[0, 0.05, (S.z0 + S.z1) / 2]} receiveShadow />
			{E.rateliers.map((p, i) => <Ratelier key={i} p={p} />)}
			{[-14.5, -4.5, 4.5, 14.5].map((x, i) => <BanniereRD key={x} p={[x, 7.1, A.z + 0.75]} w={1.6} h={4.2} t={t} g={i} />)}
			<Banc p={[-15, 0, -13.6]} matiere="pierre" long={4.4} /><Banc p={[15, 0, 9]} ry={Math.PI / 2} matiere="pierre" long={4.4} />
			<HorizonRD exclure={(x, z) => Math.abs(x) < 90 && z > -90 && z < 80} r0={80} r1={300} seed={6} y0={-14} />
			{montagne && <MontagneRD p={E.montagne} H={300} t={t} />}
		</group>
	);
};

// ================================================================ 4. cour de la cantine (terrasse)
/** Échelle des pupitres, tables et bancs : celle des corps (`K_CORPS` de TroupeRoiDemon, 0,82), sinon le plateau arrive au menton. */
export const K_MEUBLE = 0.82;
/** Échelle en hauteur des plateaux (pupitres, tables) : le plateau (≈ 1,75) arrive au ventre, sous les coudes, avant-bras posés dessus. */
export const K_PLATEAU = 0.72;
export const CantineRD: React.FC<{t: number; montagne?: boolean}> = ({t, montagne = true}) => {
	const C = RD.cantine, {X, Z0, Z1} = C;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalles(), boite(2 * X, 0.2, Z1 - Z0), [0, -0.1, (Z0 + Z1) / 2]);
		// murets (sud et est) : soubassement de pierre, chaperon crème, pots de fleurs
		l.box(M.pierre(), [0, C.muret / 2 - 0.1, Z1 + 0.4], [2 * X + 1.6, C.muret + 0.2, 0.8]); l.box(M.creme(), [0, C.muret + 0.1, Z1 + 0.4], [2 * X + 1.8, 0.24, 1.0]);
		l.box(M.pierre(), [X + 0.4, C.muret / 2 - 0.1, (Z0 + Z1) / 2], [0.8, C.muret + 0.2, Z1 - Z0 + 0.8]); l.box(M.creme(), [X + 0.4, C.muret + 0.1, (Z0 + Z1) / 2], [1.0, 0.24, Z1 - Z0 + 1.0]);
		for (const [x, z] of [[-12, Z1 + 0.4], [-4, Z1 + 0.4], [4, Z1 + 0.4], [12, Z1 + 0.4], [X + 0.4, -6], [X + 0.4, 2]] as [number, number][]) {
			l.box(M.terre(), [x, C.muret + 0.55, z], [1.0, 0.7, 0.7]);
			for (let k = 0; k < 4; k++) l.add(matUni(FLEURS[(k + Math.round(x)) % FLEURS.length], 0.8), ico(0.28), [x - 0.3 + (k % 2) * 0.6, C.muret + 1.05 + (k > 1 ? 0.15 : 0), z + (k > 1 ? 0.15 : -0.15)]);
		}
		// bâtiment de la cantine au nord (z0) et à l'ouest : pierre miel, porte en arc, fenêtres, toit d'ardoise
		l.add(M.pierre(), murPerce(2 * X + 4, 12, 0.8, [{x: -4, y: 0, w: 3.6, h: 3.6, k: 1}, {x: 5, y: 2.2, w: 2.6, h: 2.6, k: 1}, {x: 11, y: 2.2, w: 2.6, h: 2.6, k: 1}, {x: -11, y: 2.2, w: 2.6, h: 2.6, k: 1}]), [0, 0, Z0 - 0.4]);
		for (const x of [-11, 5, 11]) {l.add(M.vitre(), panneauOgive(2.6, 2.6, 1), [x, 2.2, Z0 - 0.5]); l.add(M.creme(), cadreOgive(2.6, 2.6, 1, 0.35, 0.3), [x, 2.2, Z0 + 0.05]); l.box(M.creme(), [x, 2.1, Z0 + 0.15], [3.4, 0.2, 0.5]);}
		l.add(M.bois(), panneauOgive(3.6, 3.6, 1), [-4, 0, Z0 - 0.6]); l.add(M.creme(), cadreOgive(3.6, 3.6, 1, 0.45, 0.4), [-4, 0, Z0 + 0.1]);
		l.box(M.creme(), [0, 12.2, Z0 - 0.2], [2 * X + 5, 0.6, 1.4]);
		env.add(M.enduit("#efe2c6"), boite(2 * X + 4, 12, 14), [0, 6, Z0 - 7.6]);
		l.add(M.ardoise(), poly([V(-X - 3, 12.4, Z0 + 0.6), V(X + 3, 12.4, Z0 + 0.6), V(X + 3, 19, Z0 - 7.6), V(-X - 3, 19, Z0 - 7.6)]));
		l.add(M.or(), geoSoleil(1.3, 0.2), [-4, 7.0, Z0 + 0.15]);
		const zc = (Z0 + Z1) / 2;
		l.add(M.pierre(), murPerce(Z1 - Z0 + 1, 12, 0.8, [{x: -(-6 - zc), y: 2.2, w: 2.6, h: 2.6, k: 1}, {x: -(2 - zc), y: 2.2, w: 2.6, h: 2.6, k: 1}]), [-X - 0.4, 0, zc], [0, Math.PI / 2, 0]);
		for (const z of [-6, 2]) {l.add(M.vitre(), panneauOgive(2.6, 2.6, 1), [-X - 0.5, 2.2, z], [0, Math.PI / 2, 0]); l.add(M.creme(), cadreOgive(2.6, 2.6, 1, 0.35, 0.3), [-X + 0.05, 2.2, z], [0, Math.PI / 2, 0]); l.box(M.creme(), [-X + 0.15, 2.1, z], [0.5, 0.2, 3.4]);}
		env.add(M.enduit("#efe2c6"), boite(10, 12, Z1 - Z0 + 1), [-X - 5.6, 6, zc]);
		l.add(M.ardoise(), poly([V(-X + 0.6, 12.4, Z1 + 1), V(-X + 0.6, 12.4, Z0 - 3), V(-X - 7.6, 19, Z0 - 3), V(-X - 7.6, 19, Z1 + 1)]));
		l.box(M.creme(), [-X - 0.2, 12.2, (Z0 + Z1) / 2], [1.4, 0.6, Z1 - Z0 + 2]);
		// la ville en contrebas (y −14) : toits, dômes, une tour
		const y0 = -26;
		env.add(M.paves(), boite(220, 0.2, 220), [40, y0 - 0.1, 60]);
		l.box(M.pierre(), [0, -13, Z1 + 1.2], [2 * X + 3, 26, 1.2]); l.box(M.pierre(), [X + 1.2, -13, 0], [1.2, 26, Z1 - Z0 + 3]);
		for (let i = 0; i < 4; i++) rangee(l, {x0: 100, z0: 20 + i * 24, ry: Math.PI, u0: 0, u1: 160, seed: 70 + i, y0, detail: i < 2 ? 1 : 0, nMin: 3, nMax: 4});
		for (let i = 0; i < 4; i++) rangee(l, {x0: 22 + i * 24, z0: -60, ry: -Math.PI / 2, u0: 0, u1: 70, seed: 80 + i, y0, detail: i < 1 ? 1 : 0});
		dome(l, [60, y0 + 16, 114], 9); tour(l, [-30, y0, 108], 6, 28); basilique(l, [150, y0, -20], 0.8);
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	const T = C.table;
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			<Arbre p={C.arbre} s={1.15} graine={3} t={t} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[C.arbre[0], 0.02, C.arbre[2]]} receiveShadow><circleGeometry args={[2.6, 20]} /><meshStandardMaterial color="#6a5236" roughness={1} /></mesh>
			<group position={C.arbre}>{Array.from({length: 12}, (_, i) => {const a = (i / 12) * Math.PI * 2; return <mesh key={i} geometry={boite(1.4, 0.5, 0.6)} material={M.creme()} position={[Math.cos(a) * 2.8, 0.25, Math.sin(a) * 2.8]} rotation={[0, -a + Math.PI / 2, 0]} castShadow receiveShadow />;})}</group>
			{/* table et bancs à la taille des corps réduits (corpsK 0,82) : plateau au ventre (y 1,97), assise 1,16 ; la table est creusée en profondeur pour rester à portée de bras */}
			<group position={T} scale={[1, K_PLATEAU, 1]}><TableJardin long={6} prof={2.54} /></group>
			<group position={[T[0], 0, T[2] - 1.9]} scale={K_MEUBLE}><Banc long={6 / K_MEUBLE} /></group><group position={[T[0], 0, T[2] + 1.9]} scale={K_MEUBLE}><Banc long={6 / K_MEUBLE} /></group>
			{C.tables.map((q, i) => <group key={i}><group position={q} scale={[1, K_PLATEAU, 1]}><TableJardin long={5.4} prof={2.54} teinte="#8a5a30" /></group><group position={[q[0], 0, q[2] - 1.9]} scale={K_MEUBLE}><Banc long={5.4 / K_MEUBLE} teinte="#8a5a30" /></group><group position={[q[0], 0, q[2] + 1.9]} scale={K_MEUBLE}><Banc long={5.4 / K_MEUBLE} teinte="#8a5a30" /></group></group>)}
			<BanniereRD p={[-12.5, 10.6, Z0 + 0.6]} w={1.8} h={4.4} t={t} /><BanniereRD p={[3.0, 10.6, Z0 + 0.6]} w={1.8} h={4.4} t={t} g={1.2} />
			<HorizonRD exclure={(x, z) => x > -60 && x < 120 && z > -70 && z < 140} r0={90} r1={320} y0={-26} seed={7} />
			{montagne && <MontagneRD p={C.montagne} H={300} ry={Math.PI} t={t} />}
		</group>
	);
};

// ================================================================ 5. photo de classe (gradins devant la façade)
export const PhotoRD: React.FC<{t: number; appareil?: boolean; montagne?: boolean}> = ({t, appareil = true, montagne = true}) => {
	const Ph = RD.photo;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalles(), boite(110, 0.2, 80), [0, -0.1, 16]);
		ecole(l, [0, 0, Ph.facade], 70);
		// gradins : deux plateaux de bois (y 1,2 et 2,4), contremarches bordeaux à galon d'or, joues de pierre
		for (const [k, rg] of [[1, Ph.rangs[1]], [2, Ph.rangs[2]]] as [number, {y: number; z: number}][]) {
			l.box(M.boisClair(), [0, rg.y - 0.06, rg.z], [27, 0.12, 2.6]);
			l.box(M.bois(), [0, (rg.y - 0.12) / 2, rg.z], [26.6, rg.y - 0.12, 2.5]);
			l.box(M.bordeaux(), [0, (rg.y - 0.12) / 2, rg.z + 1.27], [26.8, rg.y - 0.12, 0.06]);
			l.box(M.or(), [0, rg.y - 0.25, rg.z + 1.31], [26.8, 0.1, 0.04]);
			void k;
		}
		for (const sg of [-1, 1]) {l.box(M.pierre(), [sg * 13.9, 1.3, -4.9], [0.8, 2.8, 5.4]); l.add(M.or(), geoSoleil(0.5, 0.12), [sg * 13.9, 2.9, -2.1], [0, 0, 0]);}
		for (const x of [-16.5, 16.5]) {l.box(M.terre(), [x, 0.6, -1.5], [1.6, 1.2, 1.6]);}
		rangee(l, {x0: 60, z0: 40, ry: Math.PI, u0: 0, u1: 120, seed: 91, detail: 1});
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			{[-16.5, 16.5].map((x, i) => <Arbre key={x} p={[x, 1.2, -1.5]} s={0.4} graine={8 + i} t={t} />)}
			{[-30, -18, 18, 30].map((x, i) => <BanniereRD key={x} p={[x, 14.4, Ph.facade + 0.6]} w={2.0} h={5.0} t={t} g={i} />)}
			{appareil && <AppareilSoufflet p={Ph.appareil} ry={Math.PI} />}
			<HorizonRD exclure={(x, z) => Math.abs(x) < 70 && z > -60 && z < 70} r0={90} r1={320} seed={8} />
			{montagne && <MontagneRD p={Ph.montagne} H={300} t={t} />}
		</group>
	);
};

// ================================================================ 6. parvis de cérémonie
/** Disque incrusté au centre du parvis : dallage rayonnant clair, anneaux et soleil d'or à 16 rayons. */
const texDisque = () => jeuRD("disque-soleil", 1024, 1024, (c, h, r) => {
	c.fillStyle = "#efe6d0"; c.fillRect(0, 0, 1024, 1024);
	for (let k = 0; k < 4; k++) {const r0 = 120 + k * 100, n = 12 + k * 8; for (let i = 0; i < n; i++) {const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2; c.fillStyle = ["#ece2cc", "#f4ecda", "#e4d8bc", "#f6efe0"][(i + k) % 4]; c.beginPath(); c.arc(512, 512, r0 + 100, a0, a1); c.arc(512, 512, r0, a1, a0, true); c.closePath(); c.fill(); c.strokeStyle = "#a89a7c"; c.lineWidth = 3; c.stroke(); h.strokeStyle = "#404040"; h.lineWidth = 4; h.beginPath(); h.arc(512, 512, r0 + 100, a0, a1); h.arc(512, 512, r0, a1, a0, true); h.closePath(); h.stroke();}}
	for (let i = 0; i < 9000; i++) {c.fillStyle = `rgba(${r() < 0.5 ? "255,255,250" : "90,70,40"},${0.04 + r() * 0.06})`; c.fillRect(r() * 1024, r() * 1024, 2, 2);}
	dessineSoleil(c, 512, 512, 330, "#e8b030", "#b07a1e");
	c.strokeStyle = "#e8b030"; c.lineWidth = 16; c.beginPath(); c.arc(512, 512, 500, 0, 7); c.stroke();
	c.lineWidth = 6; c.beginPath(); c.arc(512, 512, 468, 0, 7); c.stroke();
	h.fillStyle = "#a0a0a0"; h.beginPath(); h.arc(512, 512, 165, 0, 7); h.fill();
}, 1.4);
const matDisque = () => memoM("rd-disque", () => {const j = texDisque(); const t = new THREE.CanvasTexture(j.couleur); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const n = new THREE.CanvasTexture(j.relief); return new THREE.MeshStandardMaterial({map: t, normalMap: n, roughness: 0.55, metalness: 0.15});});
/** Socle de l'épée sacrée : trois marches octogonales, bloc de pierre crème à frises d'or et soleil en relief, berceau doré au sommet. */
export const SocleEpee: React.FC<{p?: V3; epee?: boolean; allume?: number; t?: number}> = ({p = [0, 0, 0], epee = true, allume = 0, t = 0}) => {
	const lot = useMemo(() => {
		const l = new Lot();
		for (let k = 0; k < 3; k++) l.add(M.creme(), cylindre(2.9 - k * 0.55, 2.9 - k * 0.55, 0.3, 8), [0, 0.15 + k * 0.3, 0], [0, Math.PI / 8, 0]);
		l.add(M.creme(), boite(1.6, 0.6, 1.6), [0, 1.2, 0]);
		for (const k of [0, 1]) l.add(M.or(), boite(1.72, 0.08, 1.72), [0, 0.94 + k * 0.52, 0]);
		for (let i = 0; i < 4; i++) {const a = (i * Math.PI) / 2; l.add(M.or(), geoSoleil(0.22, 0.05), [Math.sin(a) * 0.82, 1.2, Math.cos(a) * 0.82], [0, a, 0]);}
		// berceau : deux ailes en rayons de soleil qui tiennent la lame
		// pierre claire dans laquelle la lame est plantée (la pointe de l'épée est à y 1,2) : blocs superposés, soleil gravé en or sur la face avant
		l.add(M.creme(), boite(1.5, 0.85, 1.5), [0, 1.62, 0], [0, 0.35, 0]); l.add(M.creme(), boite(1.15, 0.5, 1.2), [0.05, 2.2, -0.04], [0, -0.2, 0.05]);
		l.add(M.creme(), boite(0.5, 0.35, 0.55), [0.55, 2.05, 0.3], [0.1, 0.5, 0.2]);
		l.add(M.or(), geoSoleil(0.3, 0.05), [0.0, 1.62, 0.9], [0, 0.35, 0]);
		return l.fusion();
	}, []);
	return (
		<group position={p}>
			<Maillages lot={lot} />
			{epee && <group position={[0, RD.parvis.garde[1], 0]} rotation={[Math.PI, 0, 0]}><EpeeSacree cadre="lame" allume={allume} t={t} s={2} /></group>}
		</group>
	);
};
export const ParvisRD: React.FC<{t: number; epee?: boolean; allume?: number; statue?: boolean; montagne?: boolean}> = ({t, epee = true, allume = 0, statue = true, montagne = true}) => {
	const Pv = RD.parvis;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalles(), boite(100, 0.2, 110), [0, -0.1, 16]);
		ecole(l, [0, 0, Pv.facade], 76);
		// anneaux d'or autour du disque, allée vers le sud (dalles plus sombres), bornes et bannières
		l.add(M.or(), memoG("anneau-or", () => new THREE.RingGeometry(Pv.cercle - 0.35, Pv.cercle, 64).rotateX(-Math.PI / 2)), [0, 0.03, 0]);
		l.add(M.or(), memoG("anneau-or2", () => new THREE.RingGeometry(Pv.cercle + 1.6, Pv.cercle + 1.8, 64).rotateX(-Math.PI / 2)), [0, 0.03, 0]);
		l.add(matJeu("rd-allee", dalles2("rd-allee", ["#d8ccb2", "#e0d4bc", "#cfc2a6"], "#9a8c70", 4, 1024, 0.1, 0.1), 4, {rug: 0.8}), boite(5, 0.06, 48), [0, 0.01, Pv.cercle + 1.8 + 24]);
		for (let i = 0; i < 8; i++) {const a = (i / 8) * Math.PI * 2 + Math.PI / 8; const x = Math.cos(a) * 14, z = Math.sin(a) * 14; l.add(M.creme(), cylindre(0.45, 0.55, 1.2, 8), [x, 0.6, z]); l.add(M.or(), memoG("sphere-or", () => new THREE.SphereGeometry(0.36, 12, 8)), [x, 1.5, z]);}
		// maisons qui ferment le parvis à l'est et à l'ouest, et au sud
		rangee(l, {x0: -46, z0: 60, ry: Math.PI / 2, u0: 0, u1: 82, seed: 101, detail: 1});
		rangee(l, {x0: 46, z0: -22, ry: -Math.PI / 2, u0: 0, u1: 82, seed: 103, detail: 1});
		rangee(l, {x0: 46, z0: 66, ry: Math.PI, u0: 0, u1: 92, seed: 105, detail: 1});
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			<mesh material={matDisque()} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[Pv.cercle - 0.3, 64]} /></mesh>
			<SocleEpee p={Pv.socle} epee={epee} allume={allume} t={t} />
			{[-24, -12, 12, 24].map((x, i) => <group key={x}><mesh geometry={cylindre(0.12, 0.14, 12, 8)} material={M.or()} position={[x, 6, -14]} castShadow /><BanniereRD p={[x, 11.6, -13.85]} w={2.4} h={6.4} t={t} g={i} /></group>)}
			{[-34, -22, 22, 34].map((x, i) => <BanniereRD key={x} p={[x, 14.4, Pv.facade + 0.6]} w={2.0} h={5.0} t={t} g={i + 2} />)}
			{statue && <StatueTenzo p={Pv.statue} ry={-0.5} />}
			<HorizonRD exclure={(x, z) => Math.abs(x) < 80 && z > -70 && z < 90} r0={90} r1={320} seed={9} />
			{montagne && <MontagneRD p={Pv.montagne} H={310} t={t} />}
		</group>
	);
};

// ================================================================ 7. place à la statue
export const StatueRD: React.FC<{t: number; montagne?: boolean}> = ({t, montagne = true}) => {
	const S = RD.statue;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		env.add(M.dalles(), boite(120, 0.2, 120), [0, -0.1, 0]);
		l.add(M.or(), memoG("anneau-statue", () => new THREE.RingGeometry(9.6, 10, 64).rotateX(-Math.PI / 2)), [0, 0.03, 0]);
		l.add(matJeu("rd-allee", dalles2("rd-allee", ["#d8ccb2", "#e0d4bc", "#cfc2a6"], "#9a8c70", 4, 1024, 0.1, 0.1), 4, {rug: 0.8}), cylindre(9.6, 9.6, 0.06, 48), [0, 0.0, 0]);
		// anneau de façades autour de la place, rues aux quatre points cardinaux
		for (let k = 0; k < 4; k++) {
			const ry = (k * Math.PI) / 2, c = Math.cos(ry), s = Math.sin(ry);
			for (const [u0, u1] of [[-S.rayon - 6, -5], [5, S.rayon + 6]] as [number, number][]) {
				const x0 = u0 * c + -S.rayon * s, z0 = -u0 * s + -S.rayon * c;
				rangee(l, {x0, z0, ry, u0: 0, u1: u1 - u0, seed: 120 + k * 7 + (u0 > 0 ? 3 : 0), detail: 2, boutiques: 0.5});
			}
		}
		return {l: l.fusion(), env: env.fusion()};
	}, []);
	const gerbes = useMemo(() => {const r = alea(77); return Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 1.1 - Math.PI * 0.05 + Math.PI * 0.5 - Math.PI * 0.55; return {p: [Math.cos(a + Math.PI / 2) * 4.2, 0, Math.sin(a + Math.PI / 2) * 4.2 * 0 + 3.6 + (r() - 0.5) * 0.8] as V3, a, c: [FLEURS[i % FLEURS.length], FLEURS[(i + 2) % FLEURS.length]]};});}, []);
	return (
		<group>
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.l} />
			<StatueTenzo p={S.centre} />
			{gerbes.map((g, i) => <group key={i} position={[(i - 4.5) * 0.85, 0, 4.6 + (i % 2) * 0.5]} rotation={[0.25 * (i % 2 ? 1 : -1) * 0.4, g.a * 0.2, 0]}>
				<group position={[0, 0.7, 0]} rotation={[-0.45, 0, 0]}>
					<mesh material={matUni(i % 3 ? "#f4ecda" : "#e8d8f0", 0.8, 0, 0, true)} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.55, 1.4, 7, 1, true]} /></mesh>
					<mesh material={matUni("#3e7a3a", 0.9)} position={[0, 0.55, 0]}><cylinderGeometry args={[0.45, 0.3, 0.3, 7]} /></mesh>
					{Array.from({length: 7}, (_, k) => {const a = (k / 7) * Math.PI * 2; return <mesh key={k} material={matUni(g.c[k % 2], 0.75)} position={[Math.cos(a) * (k ? 0.3 : 0), 0.82 + (k ? 0 : 0.12), Math.sin(a) * (k ? 0.3 : 0)]} rotation={[a, k, 0]} castShadow><dodecahedronGeometry args={[0.2, 0]} /></mesh>;})}
					{[0, 1, 2].map((k) => <mesh key={"f" + k} material={matUni("#4a9a3e", 0.8, 0, 0, true)} position={[Math.cos(k * 2.1) * 0.42, 0.7, Math.sin(k * 2.1) * 0.42]} rotation={[0.6, k * 2.1, 0]}><planeGeometry args={[0.18, 0.5]} /></mesh>)}
				</group>
			</group>)}
			{[-1, 1].map((sg) => <group key={sg}><mesh geometry={cylindre(0.12, 0.14, 7, 8)} material={M.or()} position={[sg * 8, 3.5, 4]} castShadow /><mesh material={matUni("#fff2d0", 0.3, 0, 0.3)} position={[sg * 8, 7.3, 4]}><sphereGeometry args={[0.45, 12, 8]} /></mesh></group>)}
			<HorizonRD exclure={(x, z) => Math.hypot(x, z) < 70} r0={70} r1={300} seed={10} />
			{montagne && <MontagneRD p={S.montagne} H={300} t={t} />}
		</group>
	);
};

// ================================================================ 8. il y a 500 ans : la ville sainte en flammes
export const PasseRD: React.FC<{t: number; k?: number}> = ({t, k = 1}) => {
	const Ps = RD.passe;
	const {lots, foyers} = useMemo(() => {
		const l = new Lot(), r = alea(500), F: {p: V3; h: number; w: number}[] = [];
		const brule = matJeu("rd-brule", enduit("rd-brule", "#8a7a6a"), 5, {rug: 1}), suie = matUni("#2a2220", 1), toitB = matUni("#2a3034", 0.8), braise = matLumi("#ff7a2a", 2.2);
		for (let i = 0; i < 230; i++) {
			const x = (r() - 0.5) * 220, z = -10 - r() * 230;
			if (Math.hypot(x - Ps.roi[0], z - Ps.roi[2]) < Ps.rayonRoi || (Math.abs(x) < 10 && z > Ps.roi[2])) continue;
			const w = 6 + r() * 5, d = 7 + r() * 3, h = 7 + r() * 9, ry = Math.round(r() * 4) * (Math.PI / 2) + (r() - 0.5) * 0.1, casse = r();
			l.add(r() < 0.5 ? brule : M.creme(), boite(w, h * (casse < 0.25 ? 0.6 : 1), d), [x, h * (casse < 0.25 ? 0.3 : 0.5), z], [0, ry, 0]);
			if (casse > 0.25) l.add(toitB, memoG("prisme-feu", () => {const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.45)]); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g;}), [x, h, z], [0, ry, 0], [w + 1, w * 0.9, d + 1]);
			l.add(braise, boite(w * 0.7, 0.8, 0.1), [x, h * 0.55, z + 0.02], [0, ry, 0], [1, 1, d * 10 + 1]);
			l.add(suie, boite(w * 0.8, h * 0.3, d + 0.1), [x, h * 0.85, z], [0, ry, 0]);
			if (r() < 0.55 && F.length < 70) F.push({p: [x, h * (casse < 0.25 ? 0.6 : 1) + 0.5, z], h: 6 + r() * 9, w: w});
		}
		// dômes noircis et une tour brisée, colline au premier plan
		dome(l, [-40, 14, -150], 10); dome(l, [60, 14, -190], 8); tour(l, [30, 0, -70], 7, 20);
		return {lots: l.fusion(), foyers: F};
	}, []);
	const sol = useMemo(() => {
		const g = new THREE.PlaneGeometry(600, 600, 80, 80).rotateX(-Math.PI / 2), p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {const z = p.getZ(i), x = p.getX(i); p.setY(i, Math.max(0, (z - 30) * 0.28) * (1 - Math.min(1, Math.abs(x) / 260)) + Math.max(0, (z - 30)) * 0.0);}
		g.computeVertexNormals(); return g;
	}, []);
	const feu: Spr[] = [], fum: Spr[] = [], braises: Spr[] = [], lueurs: Spr[] = [];
	const R = alea(9);
	foyers.forEach((f, i) => {
		const hh = f.h * k * (1 + 0.1 * Math.sin(t * 8 + i));
		feu.push({p: f.p, w: hh, h: hh * 0.7, dir: [0.1, 1, 0], ancre: 1, g: i * 0.37, q: 0.15, biais: 0.02});
		feu.push({p: [f.p[0] + f.w * 0.25, f.p[1] - 0.5, f.p[2]], w: hh * 0.7, h: hh * 0.5, dir: [-0.1, 1, 0], ancre: 1, g: i * 0.71, q: 0.2});
		lueurs.push({p: [f.p[0], f.p[1] + 2, f.p[2]], w: 26 * k, h: 26 * k, c: "#ff5a14", a: 0.16});
		for (let j = 0; j < 12; j++) {const u = (t * 0.04 + j / 12 + R() * 0.03) % 1, sz = (6 + u * 26) * k; fum.push({p: [f.p[0] + u * u * 40, f.p[1] + 2 + u * 70, f.p[2] + Math.sin(u * 5 + i) * 3], w: sz, h: sz, rot: j + i, c: [0.07 + u * 0.05, 0.05 + u * 0.04, 0.06 + u * 0.05], a: 0.9 * (1 - lis((u - 0.5) / 0.5)) * lis(u / 0.06), q: Math.pow(1 - u, 4) * k, g: (i * 12 + j) * 0.29});}
		for (let j = 0; j < 6; j++) {const L = 3 + R() * 2, u = ((t + R() * L) % L) / L; braises.push({p: [f.p[0] + Math.sin(j + i) * 3 + u * 6, f.p[1] + u * 22, f.p[2] + Math.cos(j * 1.3) * 3], w: 0.6, h: 0.15, dir: [0.4, 1, 0.1], c: R() < 0.5 ? "#ffc040" : "#ff6a18", a: (1 - u)});}
	});
	lueurs.push({p: [0, 30, -160], w: 360, h: 120, c: "#ff4a14", a: 0.32 * k});
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={sol} receiveShadow><meshStandardMaterial color="#3a302a" roughness={1} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[Ps.roi[0], 0.05, Ps.roi[2]]} receiveShadow><circleGeometry args={[Ps.rayonRoi, 40]} /><meshStandardMaterial color="#4a3a32" roughness={1} /></mesh>
			<Collines centre={[0, 0, -120]} r0={200} r1={700} haut={60} couleurs={["#2a1a1e", "#341e20", "#22161a", "#3a2224"]} seed={13} />
			<MontagneRD p={[-60, 0, -600]} H={280} t={t} />
			<Sprites forme="langue" items={feu} t={t} />
			<Sprites forme="fumee" items={fum} t={t} melange="alpha" />
			<Sprites forme="braise" items={braises} t={t} emissif={2.2} />
			<Sprites forme="doux" items={lueurs} t={t} melange="additif" emissif={1.2} />
			{foyers.slice(0, 7).map((f, i) => <Point key={i} p={[f.p[0], f.p[1] + 2, f.p[2] + 4]} c="#ff7a2a" i={300 * k} portee={40} />)}
		</group>
	);
};

// ================================================================ lumières (toutes bâties sur `eclAC` : visages de face, flou du fond)
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const CIEL_JOUR: [number, string][] = [[0, "#2c6cd6"], [0.55, "#7cb4f2"], [0.88, "#e2ecf8"], [1, "#f8ecd8"]];
const jour = (o: P = {}): P => ({amb: "jour", ciel: CIEL_JOUR, brume: ["#e4ecf6", 380, 1500], hemi: ["#b4c8ff", "#c8a878", 1.45],
	soleil: {c: "#fff0d4", i: 3.8, dir: [-20, 30, 24], ombre: 44}, face: face("#ffe8d8", 3.5), ombreSoleil: true, etal: {expo: 1.18, balance: "#fffaf2"}, ...o});
const BASE_RD = {
	classe: {amb: "salle", ciel: CIEL_JOUR, brume: ["#e4ecf6", 380, 1500], hemi: ["#fff4e6", "#9a8068", 1.35], soleil: {c: "#fff0d4", i: 3.4, dir: [30, 24, -8], ombre: 26},
		face: face("#ffe8d8", 2.8), etal: {expo: 1.22, balance: "#fffaf2", ombres: ["#3a3a7a", 0.03], lumieres: ["#fff0d8", 0.03]}} as P,
	rue: jour({soleil: {c: "#fff0d4", i: 3.8, dir: [-24, 32, 22], ombre: 46}}),
	escrime: jour({soleil: {c: "#fff0d4", i: 3.8, dir: [-18, 30, 26], ombre: 40}}),
	cantine: jour({soleil: {c: "#fff0d4", i: 3.6, dir: [-20, 32, -18], ombre: 32}}),
	photo: jour({soleil: {c: "#fff0d4", i: 3.6, dir: [-16, 30, 30], ombre: 40}}),
	parvis: jour({soleil: {c: "#fff0d4", i: 3.8, dir: [-18, 32, 28], ombre: 48}}),
	statue: jour({soleil: {c: "#fff0d4", i: 3.8, dir: [-22, 30, 26], ombre: 40}}),
	passe: {amb: "crepuscule", ciel: [[0, "#1a0a1e"], [0.45, "#5a1626"], [0.78, "#c4401e"], [0.92, "#ff7a2a"], [1, "#ffb060"]], brume: ["#6a2418", 160, 900], hemi: ["#ff9a6a", "#2a1010", 0.75],
		soleil: {c: "#ff8a4a", i: 2.2, dir: [-30, 8, -40], ombre: 60}, face: face("#ffc8a0", 1.8), etal: {expo: 1.3, sat: 0.12}} as P,
};
export const ECL_RD = {
	/** Classe au matin : soleil blanc chaud par les fenêtres (mur x +12, taches au sol), intérieur clair et doux. */
	classe: eclAC(BASE_RD.classe),
	/** Rue : plein soleil doré mi-haut, ciel bleu franc, ombres bleutées. */
	rue: eclAC(BASE_RD.rue),
	escrime: eclAC(BASE_RD.escrime),
	cantine: eclAC(BASE_RD.cantine),
	photo: eclAC(BASE_RD.photo),
	/** Parvis de la cérémonie (épée éteinte) ; `parvisAllume(k)` : l'épée s'allume comme le soleil (lumière dorée sur le centre). */
	parvis: eclAC(BASE_RD.parvis),
	parvisAllume: (k: number, p: V3 = [RD.parvis.O[0], RD.parvis.garde[1] + 1, RD.parvis.O[2]]): P => eclAC(BASE_RD.parvis, {source: {p, c: "#ffd884", i: 28 * k, portee: 22}}),
	statue: eclAC(BASE_RD.statue),
	/** Il y a 500 ans : crépuscule rouge-orangé, la ville brûle ; liseré orange. */
	passe: eclAC(BASE_RD.passe, {contre: {c: "#ff8a3c"}}),
};
/** Registre (même forme que `LIEUX` de Decors4, sans le toucher). */
export const LIEUX_RD = {
	rdClasse: {O: RD.classe.O, Comp: ClasseRD as React.FC<{t: number}>, ecl: ECL_RD.classe},
	rdRue: {O: RD.rue.O, Comp: RueRD as React.FC<{t: number}>, ecl: ECL_RD.rue},
	rdEscrime: {O: RD.escrime.O, Comp: EscrimeRD as React.FC<{t: number}>, ecl: ECL_RD.escrime},
	rdCantine: {O: RD.cantine.O, Comp: CantineRD as React.FC<{t: number}>, ecl: ECL_RD.cantine},
	rdPhoto: {O: RD.photo.O, Comp: PhotoRD as React.FC<{t: number}>, ecl: ECL_RD.photo},
	rdParvis: {O: RD.parvis.O, Comp: ParvisRD as React.FC<{t: number}>, ecl: ECL_RD.parvis},
	rdStatue: {O: RD.statue.O, Comp: StatueRD as React.FC<{t: number}>, ecl: ECL_RD.statue},
	rdPasse: {O: RD.passe.O, Comp: PasseRD as React.FC<{t: number}>, ecl: ECL_RD.passe},
};
