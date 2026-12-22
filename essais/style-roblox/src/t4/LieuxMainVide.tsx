// Décors de « La main vide » (a54, Anime Cube, 22/12/2026 ; script : episodes/a54-main-vide/script.md). Ville de pierre claire au
// soleil doré (enduits crème, sable, ocre pâle, toits plats et tuiles de terre cuite, volets bleu-vert), loin de l'arène gothique grise de
// « La flamme blanche » (même compte : il ne faut pas qu'on la reconnaisse). Lieux (coordonnées LOCALES, repères dans `MV`, lumières
// `ECL_MV`, registre `LIEUX_MV`) :
//  - `CercleMV`  : le Cercle, arène RONDE de pierre claire en plein jour : piste de dalles gravées concentriques (47 symboles, grand cercle,
//                  main ouverte gravée au centre), rebord où s'asseoir, 47 torches sur le mur du pourtour (`torches` 0…47), gradins pleins
//                  (`foule`, `exalte`, `vague`), loge à colonnes et fronton de tuiles, portique d'entrée, voiles safran en couronne,
//                  plaques du tirage au bord de la piste (`plaques`, `allume`, `noms`), ville et collines au loin.
//  - `ToitMV`    : toit-terrasse d'une maison, la nuit : ville en contrebas aux fenêtres allumées, le Cercle et ses torches au loin, lune
//                  qui passe (`lune` 0…1), saisons (`saison` : "neige" | "feuilles" | null).
//  - `ChambreMV` : chambre de Nao à la bougie (pierre et bois, lit, table, carnet, fenêtre sur la nuit) et couloir d'où Eli regarde (`porte`).
//  - `CourMV`    : cour d'entraînement poussiéreuse au pied du Cercle (poteaux, râtelier de bâtons, sacs de sable, abreuvoir).
// Contrôle : composition `TestMainVide` (entrée src/index-a54-decors.tsx) → outils/planche_main_vide_decors.py.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Banniere4, CielEtoile, Collines, Drapeau, Foule, Lot, Lune, Maillages, Nuages, Place, boite, cone, cylindre, murPerce} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {Jeu, bois2, courtepointe, dalles2, enduit, jeu, matJeu, matUni, pierre2, symbole, Symbole, tapisRond, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {eclAC} from "./StyleAC";
import {BougieC} from "./LieuChaumiere";
import {Banc} from "../../../../bibliotheque/three/objets/Ecole";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {SacSable} from "../../../../bibliotheque/three/objets/ObjetsVille";
import {LanterneFer} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Baton, Carnet, Flocons, Lueurs, PlaquesTirage} from "./ObjetsMainVide";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pol = (a: number, r: number, y = 0): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const cacheL = new Map<string, {m: THREE.Material; g: THREE.BufferGeometry}[]>();
const memoLot = (k: string, f: () => {m: THREE.Material; g: THREE.BufferGeometry}[]) => {let l = cacheL.get(k); if (!l) {l = f(); cacheL.set(k, l);} return l;};

// ================================================================ repères
const RP = 17;
/** Origines (monde) et repères (coordonnées LOCALES du lieu). Un personnage de taille 1 fait ~5 de haut (tête vers y 4,7). */
export const MV = {
	cercle: {
		O: [91000, 0, 0] as V3,
		/** piste de rayon 17 (dalles gravées), rebord de pierre r 17…18,3 (dessus y 1,42 : on s'y assoit en pose `assis` à y 0), allée de
		 *  sable r 18,3…20,2, mur du pourtour r 20,2…21,8 (haut y 4,6 + corniche 5,1) qui porte les 47 torches (r 20,75, flammes vers y 7,7) */
		RP, rebord: [17, 18.3] as [number, number], hRebord: 1.42, allee: [18.3, 20.2] as [number, number], mur: 20.2, hMur: 4.6,
		/** gradins : rang k (0…11) au rayon 22,6 + 1,8 k, dessus y 5,4 + 1,25 k ; couronne (mur à fenêtres, voiles) r 45,2, haut y 23,5 */
		gradins: {r0: 22.6, pas: 1.8, haut: 1.25, y0: 5.4, n: 12}, couronne: 45.2,
		/** entrée (portique, arche dans le mur, passage dans les gradins |x| < 3,5) côté +z ; loge côté −z (plateau y 12,9, z −23,5…−34) */
		entree: [0, 0, 20.2] as V3, loge: [0, 12.9, -27] as V3,
		/** duel : deux places face à face (lacets 90 et −90) */
		duel: [[-3.4, 0, 0], [3.4, 0, 0]] as V3[],
		/** plaques du tirage (centre du socle, faces vers +z), au bord de la piste côté loge */
		plaques: [0, 0, -13.6] as V3,
		/** les deux frères assis sur le rebord, face au centre, filmés de dos depuis les gradins : caméra sur le rayon 153,25° (entre deux
		 *  torches, `angleTorche`), haute (y 17) pour passer au-dessus des flammes */
		bord: [pol(rad(149.5), 17.65), pol(rad(157), 17.65)] as V3[], lacetsBord: [149.5 + 180, 157 + 180],
		/** plans 88-89 : les frères assis côté entrée, de dos, caméra basse dans le passage (`rebordFerme` + `sansTorchesEntree`) */
		bordEntree: [[-1.25, 0, 17.65], [1.25, 0, 17.65]] as V3[], lacetBordEntree: 180,
	},
	toit: {
		O: [92000, 0, 0] as V3,
		/** terrasse x ±8, z ±6 (sol y 0), parapet 1,3 ; la rue est à y −14 ; cabane d'escalier (−5,6, 0, −3,8) ; le Cercle au loin vers −z */
		X: 8, Z: 6, rue: -14, cabane: [-5.6, 0, -3.8] as V3, cercle: [-30, -14, -160] as V3,
		/** Eli et Nao face à face au milieu de la terrasse (lacets 90 et −90) */
		eli: [-2.2, 0, 1] as V3, nao: [2.2, 0, 1] as V3,
	},
	chambre: {
		O: [93000, 0, 0] as V3,
		/** chambre x ±6, z ±5, H 7,5 ; couloir z 5,6…9,6 (x −6…9) ; porte (mur z +5,3) de x 2,5 à 4,7 */
		X: 6, Z: 5, H: 7.5, porte: [3.6, 0, 5.3] as V3,
		/** table au milieu-ouest, à 2,2 du mur (plateau y 2,4, x −3,8…−1,8, z −2,6…1), tabouret, Nao assis face à la table (lacet −90) ; bougie, carnet */
		table: [-2.8, 2.4, -0.8] as V3, nao: [-1.35, 0, -0.8] as V3, bougie: [-3.3, 2.4, -2.2] as V3, carnet: [-2.65, 2.4, -0.5] as V3,
		/** fenêtre (mur ouest, z −0,8, appui y 3,4) ; lit le long du mur nord (x 1,2…5,6) ; Eli dans le couloir, face à la porte (lacet 180) */
		fenetre: [-6, 4.6, -0.8] as V3, lit: [3.4, 0, -3.75] as V3, eli: [3.6, 0, 7.6] as V3,
	},
	cour: {
		O: [94000, 0, 0] as V3,
		/** cour x ±16, z −24 (pied du Cercle) … +8 (portail) ; places d'entraînement ; poteaux ; râtelier (mur ouest) */
		X: 16, Z0: -24, Z1: 8, eli: [-2.4, 0, -3] as V3, nao: [2.6, 0, -3] as V3, cercle: [0, 0, -70] as V3,
		poteaux: [[-9, 0, -14], [-4.5, 0, -17], [9.5, 0, -13]] as V3[], ratelier: [-15.2, 0, -6] as V3,
	},
};
/** Places de la foule des gradins (coordonnées locales du Cercle), sans l'entrée, la loge ni les escaliers. */
export const placesFouleMV = (() => {
	let cache: Place[] | null = null;
	return () => {
		if (cache) return cache;
		const G = MV.cercle.gradins, r = alea(23), pl: Place[] = [];
		for (let k = 0; k < G.n; k++) {
			const rr = G.r0 + k * G.pas + 0.25, y = G.y0 + k * G.haut, n = Math.round((2 * Math.PI * rr) / 1.32);
			for (let i = 0; i < n; i++) {
				const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
				if (z > 0 && Math.abs(x) < 4.2) continue; // entrée
				if (z < 0 && Math.abs(x) < 7.4 && k <= 7) continue; // loge
				const da = ((a % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
				if (Math.abs(da) < 0.9 / rr) continue; // escaliers
				if (r() < 0.035) continue;
				pl.push({x: x + (r() - 0.5) * 0.25, y, z: z + (r() - 0.5) * 0.25, lacet: Math.atan2(-x, -z) + (r() - 0.5) * 0.5});
			}
		}
		return (cache = pl);
	};
})();
/** `n` poitrines de spectateurs (coordonnées locales du Cercle) dans un secteur d'angle (`a0`…`a1`, radians, 0 = +z), pour `Lumieres47` plonge. */
export const ciblesFouleMV = (n = 47, a0 = Math.PI * 0.62, a1 = Math.PI * 1.38, graine = 5): V3[] => {
	const r = alea(graine), pl = placesFouleMV().filter((p) => {const a = (Math.atan2(p.x, p.z) + Math.PI * 2) % (Math.PI * 2); return a >= a0 && a <= a1;});
	return Array.from({length: n}, () => {const p = pl[Math.floor(r() * pl.length)]; return [p.x, p.y + 1.15 * 1.15, p.z] as V3;});
};

// ================================================================ matières
const CLAIRE = ["#ebe3d0", "#f1eadb", "#e2d8c2", "#f5efe2", "#dbd0b8", "#e8dfca"];
const M = {
	pierre: () => matJeu("mv-pierre", pierre2("mv-claire", CLAIRE, "#a8997e", 6), 6, {relief: 1.1}),
	pierreG: () => matJeu("mv-pierre-g", pierre2("mv-claire-g", CLAIRE, "#a8997e", 4), 9),
	ocre: () => matJeu("mv-ocre", pierre2("mv-ocre", ["#e6cca2", "#dcbf90", "#efd8b2", "#d6b688"], "#9a7e58", 5), 5),
	gradin: () => matJeu("mv-gradin", pierre2("mv-gradin", ["#e4dac4", "#d8ccb2", "#ece3cf", "#d0c3a8", "#e9dfc9"], "#8a7c62", 2), 3.6),
	chaude: () => matJeu("mv-chaude", pierre2("mv-chaude", ["#e2d0b0", "#d8c4a0", "#ead9bc", "#cfb994"], "#8c7656", 5), 5),
	sable: () => matJeu("mv-sable", poussiere(), 7, {rug: 1}),
	terre: () => matJeu("mv-terre", poussiere(), 16, {rug: 1, teinte: "#e8dcc4"}),
	tuiles: () => matJeu("mv-tuiles", tuiles("mv-tuiles", "#c4683c"), 4),
	tomettes: () => matJeu("mv-tomettes", dalles2("mv-tomettes", ["#b8603c", "#c46a44", "#a85634", "#cc7650", "#b25a38"], "#6a3a22", 6, 1024, 0.25, 0.1), 4.5),
	plancher: () => matJeu("mv-plancher", bois2("mv-plancher", "#8a5a34", 8, 512, false), 4.2),
	bois: () => matJeu("mv-bois", bois2("mv-bois", "#6a4428", 5, 512, true), 2.4),
	boisClair: () => matJeu("mv-bois-c", bois2("mv-bois-c", "#a8784a", 4, 512, true), 2.4),
	couette: () => matJeu("mv-couette", courtepointe(), 2.6, {rug: 0.95}),
	tapis: () => matJeu("mv-tapis", tapisRond(), 4.8, {rug: 1}),
	bronze: () => matUni("#9a6a2e", 0.38, 0.75),
	fer: () => matUni("#2a2630", 0.55, 0.6),
	teal: () => matUni("#1f6f78", 0.85),
	neige: () => matJeu("mv-neige", enduit("mv-neige", "#f4f8ff"), 6, {rug: 0.9}),
	sombre: () => matUni("#120e0c", 1),
};
/** Poussière de sable battu : grains, cailloux, traces de pas et de glissades. */
const poussiere = () => jeu("mv-poussiere", 512, 512, (c, h, r) => {
	c.fillStyle = "#dcc69c"; c.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 70; i++) {const x = r() * 512, y = r() * 512, rr = 20 + r() * 70; const v = r() < 0.5; c.fillStyle = v ? `rgba(255,244,214,${0.06 + r() * 0.08})` : `rgba(150,112,70,${0.05 + r() * 0.08})`; c.beginPath(); c.ellipse(x, y, rr, rr * 0.6, r() * 3, 0, 7); c.fill();}
	for (let i = 0; i < 26000; i++) {const v = r(); c.fillStyle = v < 0.5 ? `rgba(255,248,226,${0.1 + r() * 0.2})` : `rgba(130,98,60,${0.08 + r() * 0.18})`; c.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);}
	for (let i = 0; i < 60; i++) {const x = r() * 512, y = r() * 512, s = 2 + r() * 5; c.fillStyle = `rgb(${170 + r() * 50},${150 + r() * 40},${120 + r() * 30})`; h.fillStyle = "#c8c8c8"; for (const g of [c, h]) {g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill();}}
	for (let i = 0; i < 12; i++) {const x = r() * 512, y = r() * 512, a = r() * 6; c.fillStyle = "rgba(140,104,64,0.2)"; h.fillStyle = "rgba(70,70,70,0.5)"; for (const g of [c, h]) {g.beginPath(); g.ellipse(x, y, 9, 5, a, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + Math.cos(a) * 22, y + Math.sin(a) * 22, 9, 5, a, 0, 7); g.fill();}}
}, 1.6);
/** Piste du Cercle : dalles en anneaux concentriques, joints creusés, 47 symboles gravés en couronne, grand cercle gravé, main ouverte
 *  gravée au centre, usure, fissures, sable poussé vers le bord. Canevas 2048 (60 px par unité) posé sur le disque de rayon 17. */
const SYMS: Symbole[] = ["flamme", "flocon", "eclair", "feuille", "goutte", "montagne", "etoile", "lune", "oeil", "cle", "couronne"];
const texPiste = () => {
	const j = jeu("mv-piste", 2048, 2048, (c, h, r) => {
		const C = 1024, k = C / RP;
		c.fillStyle = "#a8997c"; c.fillRect(0, 0, 2048, 2048); h.fillStyle = "#303030"; h.fillRect(0, 0, 2048, 2048);
		const teintes = ["#e9e0cc", "#efe7d6", "#e2d8c2", "#f2ebdc", "#dcd1ba", "#e6dcc6", "#ede3cd"];
		const anneaux: [number, number][] = [[0, 3.4], [3.4, 6.9], [6.9, 10.4], [10.4, 13.9], [13.9, RP + 0.6]];
		anneaux.forEach(([r0, r1], i) => {
			const mid = (r0 + r1) / 2, n = i === 0 ? 1 : Math.round((2 * Math.PI * mid) / (2.3 + i * 0.2)), a0 = r() * 6.28, gap = 0.04 / Math.max(mid, 1);
			for (let s = 0; s < n; s++) {
				const aa = a0 + (s / n) * Math.PI * 2 + gap, bb = a0 + ((s + 1) / n) * Math.PI * 2 - gap;
				const coul = nuance(teintes[Math.floor(r() * teintes.length)], 0.96 + r() * 0.07), haut = 150 + Math.floor(r() * 20);
				for (const [g, f] of [[c, coul], [h, `rgb(${haut},${haut},${haut})`]] as [CanvasRenderingContext2D, string][]) {
					g.fillStyle = f; g.beginPath();
					if (i === 0) g.arc(C, C, (r1 - 0.04) * k, 0, 7); else {g.arc(C, C, (r1 - 0.035) * k, aa, bb); g.arc(C, C, (r0 + 0.035) * k, bb, aa, true); g.closePath();}
					g.fill();
				}
				// ombrage doux vers les joints (bord de dalle usé)
				if (i > 0) {const am = (aa + bb) / 2; c.fillStyle = `rgba(255,252,240,${0.05 + r() * 0.06})`; c.beginPath(); c.ellipse(C + Math.cos(am) * mid * k, C + Math.sin(am) * mid * k, (r1 - r0) * k * 0.35, (r1 - r0) * k * 0.25, am, 0, 7); c.fill();}
			}
		});
		// gravures : creux sombre (couleur + hauteur) et arête claire décalée
		const grave = (dessin: (g: CanvasRenderingContext2D) => void, w: number) => {
			c.save(); c.strokeStyle = "rgba(255,250,236,0.4)"; c.fillStyle = "rgba(255,250,236,0.4)"; c.lineWidth = w * 0.45; c.translate(2, 2.5); dessin(c); c.restore();
			c.save(); c.strokeStyle = "rgba(112,94,68,0.88)"; c.fillStyle = "rgba(112,94,68,0.88)"; c.lineWidth = w; dessin(c); c.restore();
			h.save(); h.strokeStyle = "#1c1c1c"; h.fillStyle = "#1c1c1c"; h.lineWidth = w; dessin(h); h.restore();
		};
		const cercle = (R: number) => (g: CanvasRenderingContext2D) => {g.beginPath(); g.arc(C, C, R * k, 0, 7); g.stroke();};
		for (const [R, w] of [[1.95, 14], [3.0, 8], [6.45, 9], [7.35, 9], [12.2, 16], [12.75, 6], [16.4, 9]] as [number, number][]) grave(cercle(R), w);
		// main ouverte gravée au centre (paume, quatre doigts, pouce), contour seul
		grave((g) => {
			g.save(); g.translate(C, C + 0.15 * k); g.scale(k * 0.9, k * 0.9); g.lineWidth /= k * 0.9; g.lineJoin = "round"; g.lineCap = "round";
			g.beginPath(); g.moveTo(-0.55, 0.55); g.quadraticCurveTo(-0.62, -0.1, -0.55, -0.25); g.lineTo(0.55, -0.25); g.quadraticCurveTo(0.62, -0.1, 0.5, 0.55); g.quadraticCurveTo(0, 0.85, -0.55, 0.55); g.stroke();
			for (const [x, l] of [[-0.41, 0.62], [-0.14, 0.78], [0.14, 0.74], [0.41, 0.56]] as [number, number][]) {g.beginPath(); g.moveTo(x - 0.1, -0.25); g.lineTo(x - 0.1, -0.25 - l); g.arc(x, -0.25 - l, 0.1, Math.PI, 0); g.lineTo(x + 0.1, -0.25); g.stroke();}
			g.beginPath(); g.moveTo(-0.55, 0.2); g.lineTo(-0.95, -0.12); g.arc(-0.88, -0.2, 0.1, Math.PI * 0.75, Math.PI * 1.9); g.lineTo(-0.5, -0.02); g.stroke();
			g.restore();
		}, 10);
		// douze symboles autour de la main, 47 symboles en couronne (un par pouvoir), traits du grand cercle
		const sym = (s: Symbole, R: number, a: number, taille: number) => grave((g) => {g.save(); g.translate(C + Math.cos(a) * R * k, C + Math.sin(a) * R * k); g.rotate(a + Math.PI / 2); symbole(g, s, 0, 0, taille * k, g.fillStyle as string); g.restore();}, 2);
		for (let i = 0; i < 12; i++) sym(SYMS[i % SYMS.length], 2.48, (i / 12) * Math.PI * 2, 0.26);
		for (let i = 0; i < 47; i++) sym(SYMS[(i * 4) % SYMS.length], 8.65, (i / 47) * Math.PI * 2 - Math.PI / 2, 0.36);
		for (let i = 0; i < 47; i++) {const a = (i / 47) * Math.PI * 2 - Math.PI / 2; grave((g) => {g.beginPath(); g.moveTo(C + Math.cos(a) * 12.25 * k, C + Math.sin(a) * 12.25 * k); g.lineTo(C + Math.cos(a) * 12.7 * k, C + Math.sin(a) * 12.7 * k); g.stroke();}, 7);}
		// usure : grains, fissures, sable poussé au bord, traces de glissade au centre
		for (let i = 0; i < 160000; i++) {const v = r(); c.fillStyle = v < 0.5 ? `rgba(255,252,238,${0.05 + r() * 0.12})` : `rgba(120,100,70,${0.04 + r() * 0.1})`; c.fillRect(r() * 2048, r() * 2048, 1 + r() * 2.5, 1 + r() * 2.5);}
		for (let i = 0; i < 70; i++) {let x = r() * 2048, y = r() * 2048; c.strokeStyle = "rgba(100,84,60,0.4)"; h.strokeStyle = "#383838"; c.lineWidth = h.lineWidth = 1.6; c.beginPath(); h.beginPath(); c.moveTo(x, y); h.moveTo(x, y); for (let s = 0; s < 6; s++) {x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); h.lineTo(x, y);} c.stroke(); h.stroke();}
		const bord = c.createRadialGradient(C, C, 14.6 * k, C, C, RP * k); bord.addColorStop(0, "rgba(214,190,146,0)"); bord.addColorStop(1, "rgba(214,190,146,0.55)"); c.fillStyle = bord; c.fillRect(0, 0, 2048, 2048);
		for (let i = 0; i < 26; i++) {const a = r() * 6.28, R = (4 + r() * 9) * k; c.fillStyle = `rgba(190,160,110,${0.06 + r() * 0.07})`; c.beginPath(); c.ellipse(C + Math.cos(a) * R, C + Math.sin(a) * R, 40 + r() * 90, 12 + r() * 20, r() * 3, 0, 7); c.fill();}
	}, 2.4);
	return {
		map: memoT("mv-piste-c", () => {const t = new THREE.CanvasTexture(j.couleur); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;}),
		nrm: memoT("mv-piste-n", () => {const t = new THREE.CanvasTexture(j.relief); t.anisotropy = 8; return t;}),
	};
};
const cacheT = new Map<string, THREE.Texture>();
const memoT = (k: string, f: () => THREE.Texture) => {let t = cacheT.get(k); if (!t) {t = f(); cacheT.set(k, t);} return t;};
const matPiste = () => memoM("mv-piste", () => {const T = texPiste(); return new THREE.MeshStandardMaterial({map: T.map, normalMap: T.nrm, roughness: 0.9});});

// ---------------------------------------------------------------- façades de la ville (fenêtres peintes, allumées la nuit)
/** Façade d'enduit à fenêtres : tuile de 18 × 14 unités (6 fenêtres × 4 étages de 3,5), volets bleu-vert ou bordeaux, appuis clairs. */
const FAC = {W: 18, H: 14, px: 1024 / 18};
const TEINTES_VILLE = ["#efe4cc", "#f4ecdc", "#e6d2ac", "#ecd8b8"];
const VOLETS = ["#3f7f86", "#2f6a72", "#5a8a6a", "#8a3a2e", "#4a6a96"];
const facade = (i: number) => jeu(`mv-facade-${i}`, 1024, 796, (c, h, r) => {
	const k = FAC.px, H = 796;
	c.fillStyle = TEINTES_VILLE[i]; c.fillRect(0, 0, 1024, H); h.fillStyle = "#909090"; h.fillRect(0, 0, 1024, H);
	for (let n = 0; n < 50; n++) {const x = r() * 1024, y = r() * H; c.fillStyle = r() < 0.5 ? `rgba(255,248,230,${0.05 + r() * 0.06})` : `rgba(120,90,50,${0.04 + r() * 0.06})`; c.beginPath(); c.ellipse(x, y, 30 + r() * 80, 15 + r() * 40, r() * 3, 0, 7); c.fill();}
	for (let n = 0; n < 12000; n++) {c.fillStyle = r() < 0.5 ? "rgba(255,250,236,0.12)" : "rgba(110,84,50,0.1)"; c.fillRect(r() * 1024, r() * H, 1.5, 1.5);}
	for (let e = 0; e < 4; e++) for (let f = 0; f < 6; f++) {
		const cx = (1.5 + f * 3) * k, y0 = H - (e * 3.5 + 1.0) * k, y1 = H - (e * 3.5 + 2.7) * k, w = 1.1 * k, vol = VOLETS[Math.floor(r() * VOLETS.length)];
		c.fillStyle = "#2a3346"; c.fillRect(cx - w / 2, y1, w, y0 - y1); h.fillStyle = "#303030"; h.fillRect(cx - w / 2, y1, w, y0 - y1);
		c.fillStyle = "rgba(160,190,230,0.25)"; c.fillRect(cx - w / 2 + 4, y1 + 4, w * 0.35, (y0 - y1) * 0.4);
		c.strokeStyle = "#5a4630"; c.lineWidth = 4; c.strokeRect(cx - w / 2, y1, w, y0 - y1); c.beginPath(); c.moveTo(cx, y1); c.lineTo(cx, y0); c.moveTo(cx - w / 2, (y0 + y1) / 2); c.lineTo(cx + w / 2, (y0 + y1) / 2); c.stroke();
		if (r() < 0.7) for (const sg of [-1, 1]) {c.fillStyle = vol; const x = cx + sg * (w / 2 + w * 0.28); c.fillRect(x - w * 0.27, y1, w * 0.54, y0 - y1); h.fillStyle = "#b0b0b0"; h.fillRect(x - w * 0.27, y1, w * 0.54, y0 - y1); c.fillStyle = "rgba(0,0,0,0.25)"; for (let yy = y1 + 6; yy < y0; yy += 9) c.fillRect(x - w * 0.24, yy, w * 0.48, 2);}
		c.fillStyle = nuance(TEINTES_VILLE[i], 1.06); c.fillRect(cx - w / 2 - 6, y0, w + 12, 8); h.fillStyle = "#d0d0d0"; h.fillRect(cx - w / 2 - 6, y0, w + 12, 8);
		c.fillStyle = "rgba(90,70,40,0.18)"; c.fillRect(cx - w / 2 - 6, y0 + 8, w + 12, 26);
	}
	for (let e = 1; e < 4; e++) {const y = H - e * 3.5 * k; c.fillStyle = "rgba(120,96,64,0.22)"; c.fillRect(0, y - 3, 1024, 4); h.fillStyle = "#b8b8b8"; h.fillRect(0, y - 3, 1024, 4);}
}, 2);
const masqueNuit = (i: number) => memoT(`mv-nuit-${i}`, () => {
	const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 796; const g = cv.getContext("2d")!, r = alea(400 + i), k = FAC.px, H = 796;
	g.fillStyle = "#000"; g.fillRect(0, 0, 1024, H);
	for (let e = 0; e < 4; e++) for (let f = 0; f < 6; f++) {
		if (r() > 0.42) continue;
		const cx = (1.5 + f * 3) * k, y0 = H - (e * 3.5 + 1.0) * k, y1 = H - (e * 3.5 + 2.7) * k, w = 1.1 * k, v = 0.55 + r() * 0.45;
		const d = g.createLinearGradient(0, y1, 0, y0); d.addColorStop(0, `rgba(255,${170 + r() * 40},${90 + r() * 30},${v})`); d.addColorStop(1, `rgba(255,${200 + r() * 40},${130 + r() * 40},${v})`);
		g.fillStyle = d; g.fillRect(cx - w / 2 + 4, y1 + 4, w - 8, y0 - y1 - 8); g.fillStyle = "#000"; g.fillRect(cx - 2, y1, 4, y0 - y1); g.fillRect(cx - w / 2, (y0 + y1) / 2 - 2, w, 4);
	}
	const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / FAC.W, 1 / FAC.H); return t;
});
const matFacade = (i: number, nuit: boolean) => {
	const m = matJeu(`mv-facade-${i}${nuit ? "-n" : ""}`, facade(i), [FAC.W, FAC.H], {rug: 0.9});
	if (nuit && !m.emissiveMap) {m.emissive.set("#ffc078"); m.emissiveMap = masqueNuit(i); m.emissiveIntensity = 2.4; m.needsUpdate = true;}
	return m;
};
/** Boîte à UV en unités, décalées de (du, dv) : chaque maison commence ses fenêtres à un endroit différent de la tuile. */
const boiteDec = (w: number, h: number, d: number, du: number, dv: number) => {
	const g = boite(w, h, d).clone(), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + du, uv.getY(i) + dv);
	return g;
};
const pyramide = () => memoG("mv-pyramide", () => cone(1, 1, 4).clone().rotateY(Math.PI / 4));
type OptsVille = {r0: number; r1: number; y0?: number; seed?: number; pas?: number; exclure?: (x: number, z: number) => boolean; hMax?: (x: number, z: number, d: number) => number; nuit?: boolean; neige?: boolean; tours?: boolean};
/** Ville de pierre claire autour de l'origine (anneau r0…r1) : maisons d'enduit à fenêtres peintes (allumées si `nuit`), toits plats à
 *  rebord ou toits de tuiles en pyramide (neige si `neige`), quelques tours à coupole de cuivre. Construite une fois par `cle`. */
const VilleMV: React.FC<{cle: string; o: OptsVille}> = ({cle, o}) => {
	const lot = memoLot(`ville-${cle}`, () => {
		const l = new Lot(), r = alea(o.seed ?? 7), pas = o.pas ?? 13, y0 = o.y0 ?? 0, nuit = !!o.nuit;
		const plat = o.neige ? M.neige() : M.pierre(), tuile = o.neige ? M.neige() : M.tuiles();
		for (let gx = -o.r1; gx <= o.r1; gx += pas) for (let gz = -o.r1; gz <= o.r1; gz += pas) {
			const x = gx + (r() - 0.5) * pas * 0.45, z = gz + (r() - 0.5) * pas * 0.45, d = Math.hypot(x, z);
			const w = 6 + r() * 6, dd = 6 + r() * 6, ry = (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3, et0 = 1 + Math.floor(r() * 3) + (d > 110 && r() < 0.3 ? 1 : 0), teinte = Math.floor(r() * 4), toitPlat = r() < 0.55, rh = 1.6 + r() * 1.2, tour = r() < 0.05;
			const du = 3 * Math.floor(r() * 6), dv = 3.5 * Math.floor(r() * 4);
			if (d < o.r0 || d > o.r1 || r() < 0.1 || o.exclure?.(x, z)) continue;
			let et = et0; if (o.hMax) et = Math.max(1, Math.min(et, Math.floor((o.hMax(x, z, d) - 0.4) / 3.5)));
			const h = et * 3.5 + 0.4;
			l.add(matFacade(teinte, nuit), boiteDec(w, h, dd, du, dv), [x, y0 + h / 2, z], [0, ry, 0]);
			if (toitPlat) {
				l.add(plat, boite(w + 0.4, 0.35, dd + 0.4), [x, y0 + h + 0.17, z], [0, ry, 0]);
				for (const [px, pz, sx, sz] of [[0, dd / 2, w + 0.4, 0.3], [0, -dd / 2, w + 0.4, 0.3], [w / 2, 0, 0.3, dd + 0.4], [-w / 2, 0, 0.3, dd + 0.4]] as [number, number, number, number][]) {
					const c = Math.cos(ry), s = Math.sin(ry); l.add(plat, boite(sx, 0.6, sz), [x + px * c + pz * s, y0 + h + 0.6, z - px * s + pz * c], [0, ry, 0]);
				}
			} else l.add(tuile, pyramide(), [x, y0 + h + rh / 2, z], [0, ry, 0], [(w / 2 + 0.4) / 0.7071, rh, (dd / 2 + 0.4) / 0.7071]);
			if (tour && o.tours !== false && d > 60) {
				const th = 18 + r() * 10, tx = x + 3, tz = z - 2;
				l.add(matFacade((teinte + 1) % 4, nuit), boiteDec(4, th, 4, du, 0), [tx, y0 + th / 2, tz], [0, ry, 0]);
				l.add(M.pierre(), boite(4.8, 0.6, 4.8), [tx, y0 + th + 0.3, tz], [0, ry, 0]);
				l.add(o.neige ? M.neige() : matUni("#4f9a8c", 0.6, 0.25), memoG("mv-dome", () => new THREE.SphereGeometry(2.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), [tx, y0 + th + 0.6, tz]);
			}
		}
		return l.fusion();
	});
	return <Maillages lot={lot} ombre={false} />;
};

// ================================================================ torches du pourtour (instanciées, sans lumière)
const N_TORCHES = 47;
/** Angle de la torche `i` (0 = juste à droite de l'entrée, puis dans le sens des aiguilles vu d'en haut). */
export const angleTorche = (i: number) => ((i + 0.5) / N_TORCHES) * Math.PI * 2;
/** Position (locale du Cercle) du cœur de la flamme de la torche `i`. */
export const flammeTorche = (i: number): V3 => pol(angleTorche(i), 20.75, 7.75);
const goutte = () => memoG("mv-goutte", () => new THREE.LatheGeometry([[0, 0], [0.55, 0.05], [0.8, 0.3], [0.72, 0.65], [0.46, 1.05], [0.22, 1.55], [0.06, 2.0], [0, 2.3]].map(([x, y]) => new THREE.Vector2(x, y)), 10));
const TorchesMV: React.FC<{t: number; n: number; r?: number; y?: number; sansEntree?: boolean}> = ({t, n, r = 20.75, y = 5.1, sansEntree = false}) => {
	/** les quatre torches au-dessus de l'entrée (|x| < 4) */
	const cachee = (i: number) => sansEntree && (i < 2 || i >= N_TORCHES - 2);
	const refs = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)];
	const mats = useMemo(() => ({f1: new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}), f2: new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false})}), []);
	const G = {socle: memoG("mv-t-socle", () => new THREE.BoxGeometry(0.8, 0.5, 0.8)), tige: memoG("mv-t-tige", () => new THREE.BoxGeometry(0.16, 1.9, 0.16)), coupe: memoG("mv-t-coupe", () => new THREE.CylinderGeometry(0.5, 0.26, 0.45, 10))};
	React.useLayoutEffect(() => {
		const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pp = new THREE.Vector3(), c = new THREE.Color();
		for (let i = 0; i < N_TORCHES; i++) {
			const a = angleTorche(i), [x, , z] = pol(a, r), on = cl(n - i), fl = 1 + 0.09 * Math.sin(t * 11 + i * 2.1) + 0.05 * Math.sin(t * 19 + i * 1.3), g = on * 1.0;
			Q.setFromAxisAngle(Pp.set(0, 1, 0), a);
			Mx.compose(Pp.set(x, y + 0.25, z), Q, S.set(1, 1, 1)); refs[0].current?.setMatrixAt(i, Mx);
			Mx.compose(Pp.set(x, y + 1.45, z), Q, S.set(1, 1, 1)); refs[1].current?.setMatrixAt(i, Mx);
			Mx.compose(Pp.set(x, y + 2.5, z), Q, S.set(1, 1, 1)); refs[2].current?.setMatrixAt(i, Mx);
			Mx.compose(Pp.set(x + 0.03 * Math.sin(t * 7 + i), y + 2.62, z), Q, S.set(0.42 * g, 0.5 * g * fl, 0.42 * g)); refs[3].current?.setMatrixAt(i, Mx); refs[3].current?.setColorAt(i, c.setRGB(2.2, 0.62, 0.12));
			Mx.compose(Pp.set(x, y + 2.62, z), Q, S.set(0.22 * g, 0.28 * g * fl, 0.22 * g)); refs[4].current?.setMatrixAt(i, Mx); refs[4].current?.setColorAt(i, c.setRGB(2.8, 1.6, 0.5));
			if (cachee(i)) for (const rf of refs) rf.current?.setMatrixAt(i, Mx.makeScale(0, 0, 0));
		}
		for (const rf of refs) if (rf.current) {rf.current.instanceMatrix.needsUpdate = true; if (rf.current.instanceColor) rf.current.instanceColor.needsUpdate = true;}
	});
	const lueurs = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		for (let i = 0; i < N_TORCHES; i++) {const [x, , z] = pol(angleTorche(i), r), on = cl(n - i); pos[i * 3] = x; pos[i * 3 + 1] = y + 3.3; pos[i * 3 + 2] = z; col[i * 4] = 1.0; col[i * 4 + 1] = 0.42; col[i * 4 + 2] = 0.1; col[i * 4 + 3] = cachee(i) ? 0 : 0.5 * on; ta[i] = 3.2 * (1 + 0.06 * Math.sin(t * 9 + i));}
	};
	return (
		<group>
			<instancedMesh ref={refs[0]} args={[G.socle, M.pierre(), N_TORCHES]} castShadow receiveShadow frustumCulled={false} />
			<instancedMesh ref={refs[1]} args={[G.tige, M.fer(), N_TORCHES]} castShadow frustumCulled={false} />
			<instancedMesh ref={refs[2]} args={[G.coupe, M.bronze(), N_TORCHES]} castShadow frustumCulled={false} />
			<instancedMesh ref={refs[3]} args={[goutte(), mats.f1, N_TORCHES]} frustumCulled={false} renderOrder={5} />
			<instancedMesh ref={refs[4]} args={[goutte(), mats.f2, N_TORCHES]} frustumCulled={false} renderOrder={6} />
			<Lueurs n={N_TORCHES} maj={lueurs} dur={2.0} coeur={0.3} ordre={7} />
		</group>
	);
};

// ================================================================ 1. le Cercle
const NSEG = 64;
/** Coque du Cercle (tout ce qui ne bouge pas, fusionné par matière, construit une fois) : rebord, mur du pourtour et son arche, gradins et
 *  escaliers, couronne à fenêtres et voiles, loge, portique d'entrée. Réutilisée au loin par le toit et la cour. */
const lotsCercle = (sansArche = false) => memoLot(`cercle${sansArche ? "-ouvert" : ""}`, () => {
	const l = new Lot(), C = MV.cercle, G = C.gradins, pi = M.pierre(), gr = M.gradin(), oc = M.ocre(), ch = M.chaude();
	// rebord (banquette de pierre où l'on s'assoit), ouvert à l'entrée
	const nR = 48;
	for (let i = 0; i < nR; i++) {
		const a = ((i + 0.5) / nR) * Math.PI * 2, rm = (C.rebord[0] + C.rebord[1]) / 2, w = (2 * Math.PI * C.rebord[1]) / nR + 0.04;
		if (Math.cos(a) > 0 && Math.abs(Math.sin(a) * rm) < 3) continue;
		l.add(ch, boite(w, C.hRebord - 0.18, 1.3), pol(a, rm, (C.hRebord - 0.18) / 2), [0, a, 0]);
		l.add(pi, boite(w + 0.02, 0.18, 1.5), pol(a, rm - 0.05, C.hRebord - 0.09), [0, a, 0]);
	}
	// mur du pourtour (r 20,2…21,8), arche d'entrée à +z, corniche, plinthe ; pilastres tous les 4 segments
	const rM = C.mur + 0.8, wS = (2 * Math.PI * (rM + 0.8)) / NSEG + 0.05;
	for (let i = 0; i < NSEG; i++) {
		const a = ((i + 0.5) / NSEG) * Math.PI * 2;
		if (Math.abs(Math.sin(a)) * rM < 2.9 && Math.cos(a) > 0) continue;
		l.add(pi, boite(wS, C.hMur, 1.6), pol(a, rM, C.hMur / 2), [0, a, 0]);
		l.add(ch, boite(wS, 0.5, 2.1), pol(a, rM - 0.25, C.hMur + 0.25), [0, a, 0]);
		l.add(ch, boite(wS, 0.6, 1.9), pol(a, rM - 0.15, 0.3), [0, a, 0]);
		if (i % 4 === 2) l.add(oc, boite(0.9, C.hMur, 0.4), pol(a, C.mur - 0.15, C.hMur / 2), [0, a, 0]);
	}
	if (!sansArche) {
		l.add(pi, murPerce(6.4, C.hMur, 1.6, [{x: 0, y: 0, w: 4.2, h: 2.9, k: 0.9}]), [0, 0, rM], [0, 0, 0]);
		l.add(ch, boite(6.6, 0.5, 2.1), [0, C.hMur + 0.25, rM - 0.25]);
	}
	// gradins : chaque rang est un anneau de blocs pleins ; passage de l'entrée (|x| < 3,5) bordé de murs ; escaliers tous les 45°
	for (let k = 0; k <= G.n; k++) {
		const r = G.r0 + k * G.pas, top = G.y0 + k * G.haut, n = Math.round((2 * Math.PI * r) / 3.6), w = (2 * Math.PI * r) / n + 0.05;
		for (let i = 0; i < n; i++) {
			const a = ((i + 0.5) / n) * Math.PI * 2, [x, , z] = pol(a, r);
			if (z > 0 && Math.abs(x) < 3.6 + w / 2) continue;
			l.add(k === G.n ? pi : gr, boite(w, top, 1.9), [x, top / 2, z], [0, a, 0]);
		}
		for (const sg of [-1, 1]) l.add(pi, boite(0.9, top + 1.0, G.pas + 0.05), [sg * 3.95, (top + 1.0) / 2, Math.sqrt(Math.max(0, r * r - 16))]);
		if (k < G.n) for (let e = 0; e < 8; e++) {
			const a = (e + 0.5) * (Math.PI / 4); if (Math.cos(a) > 0.97 || Math.cos(a) < -0.97) continue;
			l.add(ch, boite(1.5, 0.625, 0.9), pol(a, r + 0.45, top + 0.31), [0, a, 0]);
		}
	}
	// couronne : mur à arcades et fenêtres (r 45,6), voiles safran sur mâts
	const rC = C.couronne + 0.4, wC = (2 * Math.PI * rC) / 72 + 0.06, Hc = 23.5;
	for (let i = 0; i < 72; i++) {
		const a = ((i + 0.5) / 72) * Math.PI * 2;
		l.add(pi, murPerce(wC, Hc, 1.2, [{x: 0, y: 0, w: 2.6, h: 3.6, k: 0.9}, {x: 0, y: 9.5, w: 2.0, h: 3.6, k: 0.9}, {x: 0, y: 20.1, w: 1.4, h: 1.8, carre: true}]), pol(a, rC), [0, a, 0]);
		l.add(ch, boite(wC, 0.6, 1.8), pol(a, rC, Hc + 0.3), [0, a, 0]);
		l.add(ch, boite(wC, 0.5, 1.6), pol(a, rC, 8.6), [0, a, 0]);
	}
	for (let i = 0; i < 16; i++) {const a = ((i + 0.5) / 16) * Math.PI * 2; l.add(M.bois(), cylindre(0.2, 0.26, 9, 8), pol(a, rC, Hc + 4.5), [0, a, 0]); l.add(M.bronze(), memoG("mv-boule-mat", () => new THREE.SphereGeometry(0.4, 10, 8)), pol(a, rC, Hc + 9.1));}
	// loge (côté −z) : plateau sur les rangs 0 à 6, colonnes, entablement, fronton de tuiles, disque de bronze
	const zL = -29, yL = G.y0 + 6 * G.haut;
	l.add(pi, boite(14, yL, 11), [0, yL / 2, zL]);
	l.add(oc, boite(14.4, 0.5, 11.4), [0, yL + 0.25, zL]);
	l.add(M.teal(), boite(12, 0.12, 9.5), [0, yL + 0.55, zL]);
	l.add(M.bronze(), boite(13, 0.25, 0.35), [0, yL + 1.55, zL + 5.3]);
	for (let x = -6; x <= 6; x += 1) l.add(M.bronze(), cylindre(0.06, 0.06, 1.0, 6), [x, yL + 1.0, zL + 5.3]);
	for (const z of [zL + 5.1, zL - 4.6]) for (const x of [-6.2, -2.1, 2.1, 6.2]) {
		l.add(pi, cylindre(0.5, 0.55, 8.6, 16), [x, yL + 0.5 + 4.3, z]);
		l.add(ch, boite(1.4, 0.5, 1.4), [x, yL + 0.75, z]); l.add(ch, boite(1.4, 0.5, 1.4), [x, yL + 9.0, z]);
	}
	l.add(ch, boite(14.6, 1.3, 11.6), [0, yL + 9.9, zL]);
	l.add(M.tuiles(), memoG("mv-fronton-toit", () => {const s = new THREE.Shape([new THREE.Vector2(-7.6, 0), new THREE.Vector2(7.6, 0), new THREE.Vector2(0, 3.2)]); const g = new THREE.ExtrudeGeometry(s, {depth: 12, bevelEnabled: false}); g.translate(0, 0, -6); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i)); return g;}), [0, yL + 10.55, zL]);
	l.add(M.bronze(), memoG("mv-disque-loge", () => new THREE.CylinderGeometry(1.1, 1.1, 0.2, 32).rotateX(Math.PI / 2)), [0, yL + 11.8, zL + 6.05]);
	// portique d'entrée (+z, derrière le passage) : deux piles, linteau, grand anneau de bronze
	for (const sg of [-1, 1]) {l.add(oc, boite(3.2, 30, 3.4), [sg * 5.2, 15, 47]); l.add(ch, boite(3.8, 0.8, 4.0), [sg * 5.2, 30.4, 47]); l.add(ch, boite(3.8, 1.2, 4.0), [sg * 5.2, 0.6, 47]);}
	l.add(ch, boite(14.2, 3.0, 3.6), [0, 27.4, 47]);
	l.add(M.bronze(), memoG("mv-anneau-portique", () => new THREE.TorusGeometry(2.6, 0.32, 10, 40)), [0, 21.5, 45.6]);
	l.add(M.bronze(), memoG("mv-barre-portique", () => new THREE.BoxGeometry(0.25, 2.9, 0.25)), [0, 25.0, 45.8]);
	return l.fusion();
});
/** Coque fixe du Cercle (piste, allée, sol, coque fusionnée) : le Cercle lui-même ou sa silhouette au loin. */
const CoqueCercle: React.FC<{sol?: boolean; sansArche?: boolean}> = ({sol = true, sansArche}) => (
	<group>
		<Maillages lot={lotsCercle(sansArche)} />
		<mesh geometry={memoG("mv-disque-piste", () => new THREE.CircleGeometry(RP + 0.6, 128))} material={matPiste()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow />
		<mesh geometry={memoG("mv-anneau-allee", () => {const g = new THREE.RingGeometry(RP + 0.5, 22, 128, 2), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); return g;})} material={M.sable()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow />
		{sol && <mesh geometry={memoG("mv-sol-ville", () => {const g = new THREE.CircleGeometry(700, 64), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); return g;})} material={M.terre()} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow />}
	</group>
);
const HABITS_MV = ["#c8202a", "#2a5ac8", "#1f8a4a", "#e8a020", "#7a3ab0", "#e86a2a", "#20a8b8", "#f2ead6", "#d83a7a", "#3a3f6a", "#f0c81c", "#8a5a2a"];
const COLLINES_JOUR = ["#b4ae6e", "#a6a262", "#c2b87a", "#9a9a5c", "#b8a46a"];
/** Le Cercle en plein jour. `foule` (gradins pleins), `exalte` 0…1 (bras levés), `vague` (ola), `torches` 0…47 (allumées dans l'ordre de
 *  `angleTorche`), `plaques` (plaques du tirage au bord de la piste), `allume` (0…1 ou une valeur par plaque), `noms`, `ville`. */
export const CercleMV: React.FC<{t: number; foule?: boolean; exalte?: number; vague?: number; torches?: number; plaques?: boolean; allume?: number | [number, number]; noms?: [string, string]; ville?: boolean; /** pas de foule instanciée à moins de `r` de `p` (place laissée à un personnage modelé) */ trou?: {p: V3; r: number}; /** banquette continue devant l'entrée */ rebordFerme?: boolean; sansTorchesEntree?: boolean; /** pas de mur d'arche dans le passage (caméra basse depuis l'entrée) */ sansArche?: boolean}> = ({rebordFerme, sansTorchesEntree, sansArche, t, foule = true, exalte = 0.15, vague = 0, torches = 47, plaques = true, allume = 0, noms, ville = true, trou}) => {
	const C = MV.cercle;
	const places = useMemo(() => (trou ? placesFouleMV().filter((q) => Math.hypot(q.x - trou.p[0], q.y - trou.p[1], q.z - trou.p[2]) > trou.r) : placesFouleMV()), [trou?.p[0], trou?.p[1], trou?.p[2], trou?.r]);
	return (
		<group>
			<CoqueCercle sansArche={sansArche} />
			<TorchesMV t={t} n={torches} sansEntree={sansTorchesEntree} />
			{rebordFerme && <group position={[0, 0, (C.rebord[0] + C.rebord[1]) / 2]}>
				<mesh geometry={memoG("mv-rebord-e", () => new THREE.BoxGeometry(6.6, C.hRebord - 0.18, 1.3))} material={M.chaude()} position={[0, (C.hRebord - 0.18) / 2, 0]} castShadow receiveShadow />
				<mesh geometry={memoG("mv-rebord-e2", () => new THREE.BoxGeometry(6.62, 0.18, 1.5))} material={M.pierre()} position={[0, C.hRebord - 0.09, -0.05]} castShadow receiveShadow />
			</group>}
			{foule && <Foule places={places} t={t} exalte={exalte} vague={vague} seed={21} echelle={1.15} habits={HABITS_MV} />}
			{foule && <Foule places={[-4.4, -2.2, 0, 2.2, 4.4].map((x) => ({x, y: C.gradins.y0 + 6 * C.gradins.haut + 0.6, z: -27.4, lacet: 0}))} t={t} seed={4} habits={["#1f6f78", "#f2ead6", "#d8a437"]} echelle={1.3} exalte={exalte * 0.3} />}
			{Array.from({length: 16}, (_, i) => {const a = ((i + 0.5) / 16) * Math.PI * 2; return <Drapeau key={i} p={pol(a, C.couronne + 0.4, 23.5 + 8.2)} c={i % 2 ? "#e49a2a" : "#1f6f78"} t={t + i * 0.37} s={1.3} />;})}
			{[-4.6, 4.6].map((x, i) => <Banniere4 key={x} p={[x, 12.2, -23.35]} c="#1f6f78" sym={i ? "etoile" : "flamme"} w={2.6} h={5.4} forme="fourche" t={t} bord="#e8c070" />)}
			{plaques && <PlaquesTirage p={C.plaques} allume={allume} noms={noms} t={t} />}
			{ville && <VilleMV cle="cercle" o={{r0: 64, r1: 300, seed: 11, exclure: (x, z) => Math.abs(x) < 11 && z > 40}} />}
			<Collines centre={[0, -0.5, 0]} r0={300} r1={640} haut={58} seed={8} couleurs={COLLINES_JOUR} />
			<Nuages centre={[0, 110, -160]} n={8} etendue={[460, 220]} seed={6} taille={1.7} />
			<Nuages centre={[0, 115, 240]} n={8} etendue={[460, 200]} seed={9} taille={1.7} />
			<Nuages centre={[-280, 100, 40]} n={5} etendue={[120, 320]} seed={13} taille={1.6} />
			<Nuages centre={[280, 100, 40]} n={5} etendue={[120, 320]} seed={14} taille={1.6} />
		</group>
	);
};

// ================================================================ 2. le toit de nuit
const COLLINES_NUIT = ["#1a2848", "#203058", "#162240", "#26365e"];
const SAISON_ARBRE = {neige: ["#e8eef8", "#cfd8ea", "#f4f8ff"], feuilles: ["#e07a2a", "#c85a1e", "#f0a040"], ete: ["#3e7a3a", "#2f6a30", "#4f8a44"]};
/** Ciel de nuit vu par la fenêtre de la chambre (dégradé bleu, toits en silhouette, fenêtres allumées), sans éclairage. */
const texNuitFenetre = () => memoT("mv-nuit-fenetre", () => {
	const c = document.createElement("canvas"); c.width = 1024; c.height = 768; const g = c.getContext("2d")!, r = alea(61);
	const d = g.createLinearGradient(0, 0, 0, 768); d.addColorStop(0, "#081450"); d.addColorStop(0.6, "#1a3490"); d.addColorStop(1, "#2a48b0"); g.fillStyle = d; g.fillRect(0, 0, 1024, 768);
	for (let i = 0; i < 90; i++) {g.fillStyle = `rgba(220,230,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 1024, r() * 380, 2, 2);}
	g.fillStyle = "#f4f6ff"; g.beginPath(); g.arc(760, 150, 46, 0, 7); g.fill(); g.fillStyle = "rgba(170,190,255,0.25)"; g.beginPath(); g.arc(760, 150, 90, 0, 7); g.fill();
	let x = 0; while (x < 1024) {const w = 80 + r() * 140, h = 180 + r() * 240; g.fillStyle = "#101a40"; g.fillRect(x, 768 - h, w, h); if (r() < 0.5) {g.beginPath(); g.moveTo(x - 6, 768 - h); g.lineTo(x + w / 2, 768 - h - 50); g.lineTo(x + w + 6, 768 - h); g.fill();}
		for (let e = 0; e < 4; e++) for (let f = 0; f < 3; f++) if (r() < 0.35) {g.fillStyle = `rgba(255,${180 + r() * 50},110,0.9)`; g.fillRect(x + 14 + f * (w / 3), 768 - h + 30 + e * 52, 16, 24);}
		x += w + 6;}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
});
const lotsToit = (neige: boolean) => memoLot(`toit-${neige}`, () => {
	const l = new Lot(), T = MV.toit, pi = M.pierre(), ch = M.chaude(), cap = neige ? M.neige() : ch;
	l.add(matFacade(0, true), boiteDec(2 * T.X + 0.6, -T.rue, 2 * T.Z + 0.6, 0, 0), [0, T.rue / 2 - 0.2, 0]);
	l.add(M.tomettes(), boite(2 * T.X, 0.2, 2 * T.Z), [0, -0.1, 0]);
	for (const [x, z, w, d] of [[0, T.Z, 2 * T.X + 0.6, 0.5], [0, -T.Z, 2 * T.X + 0.6, 0.5], [T.X, 0, 0.5, 2 * T.Z], [-T.X, 0, 0.5, 2 * T.Z]] as [number, number, number, number][]) {
		l.add(pi, boite(w, 1.15, d), [x, 0.575, z]); l.add(cap, boite(w + 0.16, 0.16, d + 0.2), [x, 1.23, z]);
	}
	// cabane d'escalier, toit plat à rebord, porte
	const [cx, , cz] = T.cabane;
	l.add(matFacade(2, false), boiteDec(4.2, 3.9, 3.6, 0, 0), [cx, 1.95, cz]);
	l.add(cap, boite(4.6, 0.3, 4.0), [cx, 4.05, cz]);
	l.add(M.bois(), boite(1.5, 2.9, 0.12), [cx + 0.6, 1.45, cz + 1.82]);
	l.add(M.fer(), boite(0.12, 0.12, 0.08), [cx + 1.1, 1.5, cz + 1.9]);
	// jarres, pots de fleurs, auvent de bois contre la cabane
	for (const [x, z, s] of [[7.0, -5.0, 1], [6.1, -5.2, 0.75], [-7.0, 5.0, 0.9], [7.0, 4.9, 0.8]] as [number, number, number][]) l.add(M.tuiles(), memoG("mv-jarre", () => new THREE.LatheGeometry([[0, 0], [0.45, 0.05], [0.7, 0.5], [0.62, 1.1], [0.32, 1.45], [0.36, 1.6], [0, 1.6]].map(([a, b]) => new THREE.Vector2(a, b)), 14)), [x, 0, z], [0, 0, 0], [s, s, s]);
	for (let i = 0; i < 4; i++) l.add(M.bois(), boite(0.2, 2.6, 0.2), [cx + 3 + i * 1.3, 1.3, cz - 1.4]);
	l.add(M.bois(), boite(4.6, 0.15, 1.8), [cx + 4.95, 2.65, cz - 1.0]);
	return l.fusion();
});
/** Le toit-terrasse la nuit. `lune` 0…1 = la lune traverse le ciel de gauche à droite (le temps passe), `saison` : neige (sol et toits
 *  blancs, flocons, arbre givré) ou feuilles (arbre roux, feuilles qui tombent et jonchent le sol), `cercle` = le Cercle et ses torches
 *  au loin, `lanterne` = lanterne chaude à la porte de la cabane. */
export const ToitMV: React.FC<{t: number; lune?: number; saison?: "neige" | "feuilles" | null; cercle?: boolean; lanterne?: boolean}> = ({t, lune = 0.35, saison = null, cercle = true, lanterne = true}) => {
	const T = MV.toit, neige = saison === "neige";
	const pl: V3 = [-300 + 600 * lune, 70 + 110 * Math.sin(Math.PI * cl(lune)), -380];
	const feuilles = useMemo(() => {const r = alea(17); return Array.from({length: 70}, () => ({p: [(r() - 0.5) * 15, 0.03, (r() - 0.5) * 11] as V3, a: r() * 6.28, c: ["#c85a1e", "#e07a2a", "#a8441a", "#f0a040"][Math.floor(r() * 4)], s: 0.25 + r() * 0.2}));}, []);
	return (
		<group>
			<Maillages lot={lotsToit(neige)} />
			{neige && <mesh geometry={boite(2 * T.X - 0.5, 0.08, 2 * T.Z - 0.5)} material={M.neige()} position={[0, 0.04, 0]} receiveShadow />}
			{saison === "feuilles" && feuilles.map((f, i) => <mesh key={i} geometry={memoG("mv-feuille", () => new THREE.CircleGeometry(1, 5).rotateX(-Math.PI / 2))} material={matUni(f.c, 0.9, 0, 0, true)} position={f.p} rotation={[0, f.a, 0]} scale={[f.s, 1, f.s * 0.6]} receiveShadow />)}
			<Banc p={[4.8, 0, -4.9]} matiere="bois" long={3.6} />
			{lanterne && <group position={[T.cabane[0] + 1.6, 3.1, T.cabane[2] + 2.05]}><LanterneFer s={0.7} allume={1} t={t} lumiere={7} /></group>}
			<Arbre p={[-12.5, T.rue, 3]} s={1.25} cols={saison ? SAISON_ARBRE[saison] : SAISON_ARBRE.ete} graine={4} t={t} />
			<VilleMV cle={neige ? "toit-neige" : "toit"} o={{r0: 12, r1: 280, y0: T.rue, seed: 31, nuit: true, neige, exclure: (x, z) => (Math.abs(x) < 10.5 && Math.abs(z) < 8.5) || Math.hypot(x - T.cercle[0], z - T.cercle[2]) < 54 || (x < -9 && x > -16 && z > -2 && z < 8), hMax: (x, z, d) => (d < 40 ? 11 : 40)}} />
			{cercle && <group position={T.cercle}><CoqueCercle sol={false} /><TorchesMV t={t} n={47} /></group>}
			<mesh geometry={memoG("mv-sol-nuit", () => new THREE.CircleGeometry(700, 48))} material={matUni("#2a3048", 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, T.rue - 0.05, 0]} receiveShadow />
			<Collines centre={[0, T.rue - 0.5, 0]} r0={300} r1={620} haut={60} seed={12} couleurs={neige ? ["#c8d0e8", "#b8c2e0", "#d4dcf0", "#aab4d4"] : COLLINES_NUIT} />
			<Lune p={pl} d={34} />
			<CielEtoile centre={[0, 0, 0]} r={430} n={170} seed={8} t={t} />
			{neige && <Flocons t={t} centre={[0, 6, 0]} etendue={[60, 28, 60]} n={1400} vitesse={1.6} taille={0.17} />}
			{saison === "feuilles" && <Flocons t={t} centre={[-4, 5, 0]} etendue={[30, 16, 26]} n={140} vitesse={0.9} taille={0.36} couleurs={["#e07a2a", "#c85a1e", "#f0a040", "#a8441a"]} balance={1.4} graine={9} />}
		</group>
	);
};

// ================================================================ 3. la chambre de Nao
const lotsChambre = () => memoLot("chambre", () => {
	const l = new Lot(), Ch = MV.chambre, X = Ch.X, Z = Ch.Z, H = Ch.H;
	const mur = matJeu("mv-mur-ch", pierre2("mv-mur-ch", ["#d8c8a8", "#cdbb98", "#e0d0b2", "#c8b48e", "#d4c2a0"], "#7a6a50", 7), 5);
	const enduitM = matJeu("mv-enduit-ch", enduit("mv-enduit-ch", "#e6d6b6"), 5);
	// sol, plafond à poutres
	l.add(M.plancher(), boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
	l.add(enduitM, boite(2 * X + 1.2, 0.3, 2 * Z + 1.2), [0, H + 0.15, 0]);
	for (let x = -X + 1; x < X; x += 2.4) l.add(M.bois(), boite(0.45, 0.55, 2 * Z), [x, H - 0.27, 0]);
	// murs : ouest (fenêtre), nord, est, sud (porte) ; soubassement de pierre, haut enduit
	l.add(mur, murPerce(2 * Z + 1.2, H, 0.6, [{x: 0.8, y: 3.4, w: 2.2, h: 2.6, carre: true}]), [-X - 0.3, 0, 0], [0, Math.PI / 2, 0]);
	l.add(mur, boite(2 * X + 1.2, H, 0.6), [0, H / 2, -Z - 0.3]);
	l.add(mur, boite(0.6, H, 2 * Z), [X + 0.3, H / 2, 0]);
	l.add(mur, murPerce(2 * X + 1.2, H, 0.6, [{x: Ch.porte[0], y: 0, w: 2.2, h: 4.6, carre: true}]), [0, 0, Z + 0.3]);
	// encadrements de bois (fenêtre, porte), appui
	for (const [p, s] of [[[-X + 0.02, 6.07, -0.8], [0.25, 0.25, 2.7]], [[-X + 0.02, 3.33, -0.8], [0.4, 0.16, 2.9]], [[-X + 0.02, 4.7, 0.5], [0.22, 2.7, 0.22]], [[-X + 0.02, 4.7, -2.1], [0.22, 2.7, 0.22]]] as [V3, V3][]) l.add(M.bois(), boite(...s), p);
	for (const [p, s] of [[[Ch.porte[0], 4.72, Z - 0.02], [2.7, 0.26, 0.25]], [[Ch.porte[0] - 1.22, 2.3, Z - 0.02], [0.24, 4.6, 0.25]], [[Ch.porte[0] + 1.22, 2.3, Z - 0.02], [0.24, 4.6, 0.25]]] as [V3, V3][]) l.add(M.bois(), boite(...s), p);
	// volets ouverts contre le mur (dehors)
	for (const sg of [-1, 1]) l.add(M.bois(), boite(0.1, 2.5, 1.1), [-X - 0.66, 4.7, -0.8 + sg * 1.75]);
	// table (plateau y 2,4) et tabouret (assise 1,42)
	const [tx, , tz] = Ch.table;
	l.add(M.boisClair(), boite(2.0, 0.16, 3.6), [tx, 2.32, tz]);
	for (const [dx, dz] of [[-0.8, -1.6], [0.8, -1.6], [-0.8, 1.6], [0.8, 1.6]]) l.add(M.bois(), boite(0.18, 2.24, 0.18), [tx + dx, 1.12, tz + dz]);
	l.add(M.bois(), boite(1.7, 0.12, 0.12), [tx, 0.5, tz - 1.6]); l.add(M.bois(), boite(1.7, 0.12, 0.12), [tx, 0.5, tz + 1.6]);
	const [nx, , nz] = Ch.nao;
	l.add(M.boisClair(), cylindre(0.6, 0.6, 0.14, 12), [nx, 1.35, nz]);
	for (let i = 0; i < 3; i++) {const a = (i / 3) * Math.PI * 2; l.add(M.bois(), boite(0.12, 1.3, 0.12), [nx + Math.cos(a) * 0.4, 0.65, nz + Math.sin(a) * 0.4]);}
	// lit (cadre, matelas, couette, oreiller), coffre au pied
	const [bx, , bz] = Ch.lit;
	l.add(M.bois(), boite(4.6, 1.0, 2.5), [bx, 0.5, bz]); l.add(M.bois(), boite(0.25, 2.4, 2.6), [bx + 2.3, 1.2, bz]);
	l.add(matUni("#efe6d2", 0.95), boite(4.3, 0.4, 2.3), [bx, 1.2, bz]);
	l.add(M.couette(), boite(3.3, 0.22, 2.42), [bx - 0.5, 1.48, bz]);
	l.add(matUni("#f4eee0", 0.95), boite(0.9, 0.35, 1.7), [bx + 1.55, 1.58, bz]);
	l.add(M.bois(), boite(1.9, 1.3, 1.2), [-0.2, 0.65, -4.2]);
	for (const dx of [-0.6, 0.6]) l.add(M.fer(), boite(0.12, 1.34, 1.24), [-0.2 + dx, 0.65, -4.2]);
	// étagère murale (mur est) : livres, pots ; manteau pendu
	l.add(M.bois(), boite(0.6, 0.12, 3.2), [X - 0.3, 4.8, 1.6]);
	const r = alea(9);
	for (let z = 0.2; z < 3.0; z += 0.32) l.add(matUni(["#7a2a22", "#2a4a6a", "#5a6a2a", "#8a6a2a", "#4a2a5a"][Math.floor(r() * 5)], 0.8), boite(0.45, 0.6 + r() * 0.35, 0.24), [X - 0.32, 5.2, z]);
	l.add(matUni("#3a4a6a", 0.9), boite(0.3, 2.8, 1.2), [X - 0.2, 3.6, -2.6]);
	// couloir : sol, mur du fond, bouts, plafond, petite fenêtre au bout (x 9,3)
	l.add(M.plancher(), boite(16, 0.2, 4.6), [1.5, -0.1, 7.9]);
	l.add(mur, boite(16.4, 7, 0.6), [1.5, 3.5, 10.5]);
	l.add(mur, boite(0.6, 7, 4.6), [-6.5, 3.5, 7.9]);
	l.add(mur, boite(0.6, 7.2, 5.4), [9.8, 3.6, 7.7]);
	// raccords : mur entre la chambre et le bout du couloir, seuil sous la porte (aucun ciel visible)
	l.add(mur, boite(3.8, 7.3, 0.6), [8.3, 3.65, Z + 0.3]); l.add(M.plancher(), boite(16.4, 0.2, 1.2), [1.5, -0.12, Z + 0.3]);
	l.add(enduitM, boite(16.4, 0.3, 5.2), [1.5, 7.15, 7.9]);
	return l.fusion();
});
/** La chambre de Nao à la bougie, et le couloir d'où Eli regarde. `bougie` 0…1 (flamme et lumière), `porte` 0…1 (entrouverte → ouverte
 *  vers l'intérieur), `carnet` = carnet posé ouvert sur la table (`ouvert`, `barres`), `lueurPorte` 0…1 = lumière de bougie qui passe
 *  par la porte (plans du couloir : la bougie elle-même est hors de vue). */
export const ChambreMV: React.FC<{t: number; bougie?: number; porte?: number; carnet?: boolean; ouvert?: number; barres?: number; lueurPorte?: number; bougieP?: V3}> = ({bougieP, t, bougie = 1, porte = 0.45, carnet = true, ouvert = 1, barres = 0, lueurPorte = 0}) => {
	const Ch = MV.chambre;
	return (
		<group>
			<Maillages lot={lotsChambre()} />
			<group position={[Ch.porte[0] - 1.1, 0, Ch.Z + 0.08]} rotation={[0, rad(80 * porte), 0]}><mesh geometry={boite(2.15, 4.55, 0.16)} material={M.bois()} position={[1.08, 2.28, 0]} castShadow receiveShadow /><mesh geometry={boite(0.1, 0.1, 0.3)} material={M.fer()} position={[1.85, 2.3, -0.1]} /></group>
			<mesh geometry={memoG("mv-tapis", () => new THREE.CircleGeometry(2.4, 40).rotateX(-Math.PI / 2))} material={M.tapis()} position={[0.4, 0.02, 0.6]} receiveShadow />
			<mesh geometry={memoG("mv-nuit-plan", () => new THREE.PlaneGeometry(26, 19.5))} material={memoM("mv-nuit-plan", () => new THREE.MeshBasicMaterial({map: texNuitFenetre(), color: new THREE.Color(0.9, 0.9, 1.0), fog: false}))} position={[-16, 4.5, -0.8]} rotation={[0, Math.PI / 2, 0]} />
			{bougie > 0.02 && <BougieC p={bougieP ?? Ch.bougie} t={t} i={38 * bougie} />}
			{carnet && <Carnet p={Ch.carnet} ry={Math.PI / 2} s={0.8} ouvert={ouvert} barres={barres} />}
			<pointLight position={[8.2, 4.6, 7.9]} color="#8aa0ff" intensity={5} distance={11} decay={1.6} />
			{lueurPorte > 0 && <pointLight position={[Ch.porte[0] - 0.4, 3.2, Ch.Z - 1.6]} color="#ffa850" intensity={14 * lueurPorte} distance={9} decay={1.5} />}
		</group>
	);
};

// ================================================================ 4. la cour d'entraînement
const lotsCour = () => memoLot("cour", () => {
	const l = new Lot(), Co = MV.cour, pi = M.pierre(), ch = M.chaude();
	l.add(M.sable(), boite(2 * Co.X, 0.2, Co.Z1 - Co.Z0 + 2), [0, -0.1, (Co.Z0 + Co.Z1) / 2]);
	for (const sg of [-1, 1]) {l.add(pi, boite(0.8, 3.4, Co.Z1 - Co.Z0 + 1), [sg * (Co.X + 0.4), 1.7, (Co.Z0 + Co.Z1) / 2]); l.add(ch, boite(1.1, 0.3, Co.Z1 - Co.Z0 + 1.2), [sg * (Co.X + 0.4), 3.55, (Co.Z0 + Co.Z1) / 2]);}
	l.add(pi, murPerce(2 * Co.X + 1.6, 4.2, 0.8, [{x: 0, y: 0, w: 4.2, h: 3.2, k: 0.9}]), [0, 0, Co.Z1 + 0.4]);
	l.add(ch, boite(2 * Co.X + 1.8, 0.3, 1.1), [0, 4.35, Co.Z1 + 0.4]);
	// poteaux d'entraînement (bois, cordes enroulées)
	for (const [x, , z] of Co.poteaux) {l.add(M.bois(), cylindre(0.32, 0.36, 5.2, 10), [x, 2.6, z]); for (const y of [2.2, 2.7, 3.2, 3.7]) l.add(matUni("#c8b088", 0.95), cylindre(0.4, 0.4, 0.22, 10), [x, y, z]); l.add(M.bois(), boite(2.2, 0.3, 0.3), [x, 4.0, z]);}
	// râtelier de bâtons (mur ouest)
	const [rx, , rz] = Co.ratelier;
	l.add(M.bois(), boite(0.4, 0.25, 4.2), [rx, 3.9, rz]); l.add(M.bois(), boite(0.4, 0.25, 4.2), [rx, 0.8, rz]);
	for (const dz of [-1.9, 1.9]) l.add(M.bois(), boite(0.3, 4.3, 0.3), [rx, 2.15, rz + dz]);
	// abreuvoir de pierre, bancs de pierre contre le mur est
	l.add(ch, boite(3.6, 1.2, 1.6), [11.5, 0.6, 3.5]); l.add(matUni("#5a8aa0", 0.25, 0.1), boite(3.2, 0.1, 1.2), [11.5, 1.12, 3.5]);
	return l.fusion();
});
/** Cour d'entraînement poussiéreuse au pied du Cercle (sa couronne ferme le fond, vers −z) : poteaux, râtelier de bâtons, sacs de sable. */
export const CourMV: React.FC<{t: number}> = ({t}) => {
	const Co = MV.cour;
	return (
		<group>
			<Maillages lot={lotsCour()} />
			{[-1.4, -0.7, 0, 0.7, 1.4].map((dz, i) => <group key={i} position={[Co.ratelier[0] + 0.25, 0.3, Co.ratelier[2] + dz]} rotation={[0, 0, -0.06 * (i % 2 ? 1 : -1)]}><Baton cadre="objet" s={2} p={[0, 2.3, 0]} bande={i % 2 ? "#c8202a" : "#e8dcc0"} /></group>)}
			{([[13, -16, 0.3], [12.4, -15, 1.2], [13.4, -14.6, 2]] as [number, number, number][]).map(([x, z, a], i) => <group key={i} position={[x, 0, z]} rotation={[0, a, 0]} scale={1.6}><SacSable /></group>)}
			<Banc p={[14.8, 0, -5]} ry={Math.PI / 2} matiere="pierre" long={4.4} />
			<Arbre p={[-12, 0, 4.5]} s={0.85} cols={["#8a9a4a", "#7a8a3e", "#a0aa5a"]} graine={7} t={t} />
			<group position={Co.cercle}><CoqueCercle sol={false} /></group>
			<mesh geometry={memoG("mv-sol-cour", () => {const g = new THREE.CircleGeometry(600, 48), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); return g;})} material={M.terre()} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow />
			<VilleMV cle="cour" o={{r0: 26, r1: 260, seed: 41, exclure: (x, z) => Math.hypot(x - Co.cercle[0], z - Co.cercle[2]) < 52 || (Math.abs(x) < 18 && z > -26 && z < 10)}} />
			<Collines centre={[0, -0.5, 0]} r0={280} r1={620} haut={55} seed={10} couleurs={COLLINES_JOUR} />
			<Nuages centre={[0, 110, -200]} n={8} etendue={[460, 220]} seed={6} taille={1.7} />
		</group>
	);
};

// ================================================================ lumières (toutes bâties sur `eclAC` : visages de face, flou du fond)
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const CIEL_MV: [number, string][] = [[0, "#2a66d4"], [0.5, "#6eaaf0"], [0.86, "#dce8f6"], [1, "#f6ead2"]];
/** Soleil doré (direction vers le soleil) : `az` en degrés autour de la verticale (0 = vers +z, 90 = vers +x), `el` hauteur. */
const dirSol = (az: number, el = 46): V3 => [Math.sin(rad(az)) * Math.cos(rad(el)) * 40, Math.sin(rad(el)) * 40, Math.cos(rad(az)) * Math.cos(rad(el)) * 40];
const jourMV = (az: number, o: P = {}): P => ({amb: "jour", ciel: CIEL_MV, brume: ["#e6ecf4", 420, 1600], hemi: ["#b8ccff", "#d4b88c", 1.4],
	soleil: {c: "#ffe6c0", i: 3.6, dir: dirSol(az), ombre: 62} as P["soleil"], face: face("#ffe8d8", 3.4), ombreSoleil: true, etal: {expo: 1.1, balance: "#fffaf2"} as P["etal"], ...o});
const nuitMV = (dir: V3): P => ({amb: "nuit", ciel: [[0, "#040c48"], [0.5, "#0e2890"], [0.85, "#1e40c0"], [1, "#2a50d0"]], brume: ["#22348c", 300, 900], hemi: ["#7a86d8", "#1a2050", 0.62],
	soleil: {c: "#b8c4ff", i: 2.1, dir, ombre: 30} as P["soleil"], face: face("#d8dcff", 2.6), etal: {expo: 1.05} as P["etal"]});
const BOUGIE_MV: P = {amb: "bougies", ciel: [[0, "#0a1c9a"], [0.55, "#1a3ae0"], [1, "#3a66ff"]], brume: ["#1a1008", 60, 300], hemi: ["#ffb060", "#1a0c04", 0.12],
	soleil: {c: "#7a90ff", i: 0.8, dir: [-14, 10, -2], ombre: 16} as P["soleil"]};
export const ECL_MV = {
	/** Cercle de jour, soleil doré du côté de l'entrée (+z) : pour les caméras qui regardent vers −z (loge, plaques, duel de face). */
	cercle: eclAC(jourMV(20)),
	/** Cercle, soleil à l'azimut `az` (°, 0 = +z, 90 = +x) : le mettre du côté de la caméra (≥ 15° de hauteur, ici 46). */
	cercleSol: (az: number, el = 46): P => eclAC(jourMV(az, {soleil: {c: "#ffe6c0", i: 3.6, dir: dirSol(az, el), ombre: 62} as P["soleil"]})),
	/** Contre-plongée vers le ciel depuis la piste : exposition un peu baissée (ciel bleu dense, pierre claire qui ne brûle pas). */
	cercleContre: eclAC(jourMV(20, {etal: {expo: 0.98, balance: "#fff8ee"} as P["etal"], hemi: ["#b0c4ff", "#d4b88c", 1.25]})),
	/** Toit la nuit, lune à gauche-devant ; `toitLune(l)` suit la prop `lune` de `ToitMV`. */
	toit: eclAC(nuitMV([-14, 22, -20]), {contre: {c: "#a8c0ff"}}),
	toitLune: (l: number): P => eclAC(nuitMV([(-300 + 600 * l) / 20, (70 + 110 * Math.sin(Math.PI * cl(l))) / 20, -19]), {contre: {c: "#a8c0ff"}}),
	/** Chambre à la bougie (visage chaud, jamais brûlé : débouchage frontal modéré) ; couloir bleu par la petite fenêtre. */
	chambre: eclAC(BOUGIE_MV, {contre: {c: "#ffb868", i: 2.4}, face: {c: "#ffdcc0", i: 2.4, az: 0, el: 10}}),
	/** Couloir : Eli dans la pénombre bleue, la porte de la chambre éclairée devant lui. */
	couloir: eclAC({...BOUGIE_MV, hemi: ["#8a9aff", "#1a1020", 0.25]}, {contre: {c: "#ffb060", i: 2.6}, face: {c: "#e0d8ff", i: 2.2, az: 0, el: 10}}),
	cour: eclAC(jourMV(30)),
};
/** Registre (même forme que `LIEUX_RD`). */
export const LIEUX_MV = {
	mvCercle: {O: MV.cercle.O, Comp: CercleMV as React.FC<{t: number}>, ecl: ECL_MV.cercle},
	mvToit: {O: MV.toit.O, Comp: ToitMV as React.FC<{t: number}>, ecl: ECL_MV.toit},
	mvChambre: {O: MV.chambre.O, Comp: ChambreMV as React.FC<{t: number}>, ecl: ECL_MV.chambre},
	mvCour: {O: MV.cour.O, Comp: CourMV as React.FC<{t: number}>, ecl: ECL_MV.cour},
};
export type {Jeu};
