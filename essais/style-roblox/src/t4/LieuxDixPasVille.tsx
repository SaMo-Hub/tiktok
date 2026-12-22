// Décors « ville » de « Dix pas » (a55, Anime Cube, 22/12/2026 ; script : episodes/a55-dix-pas/script.md ; géographie commune :
// docs/episodes/a55-dix-pas.md). Une ville ronde, colorée et bondée, serrée dans son mur circulaire (rayon intérieur 46, épaisseur 3,
// chemin de ronde à y 13,5, créneaux jusqu'à 15,6), une seule grande porte au sud (+z) ; dehors, la prairie grise-verte à perte de vue et
// les dix dalles blanches. Tout est monté à l'ORIGINE DU MONDE (pas de position cachée) : `VilleDP` se pose tel quel, y compris vu à
// travers la fente de la porte (décors « dehors », autre fichier).
//  - Maisons : 5 rangées en couronnes autour de la place (fontaine, étals, arbres, marchand de ballons) + la grand-rue droite vers la porte ;
//    façades d'enduit vif, volets de couleurs, jardinières, toits de tuiles variés (deux pans, croupes, terrasses), cheminées, boutiques à
//    auvents rayés ; fenêtres en 4 groupes qui s'allument à la suite (`fenetres` 0…1).
//  - Lieux près du mur : place de la porte (règlement, guérite, étals), mur des disparus (noms gravés, TIMO, bougies), feu aux ballons,
//    immeuble « vue sur mur » (chambre à volets intérieurs, agence), cour pavée (puits, linge, marelle).
// Repères : `DPV` ; lumières : `ECL_DPV` (sur `eclAC`). Banc : TestDixPasVille (entrée src/index-a55-ville.tsx).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Collines, Lot, Maillages, Nuages, Lune, CielEtoile, Foule, Place, Point, boite, cylindre} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {enduit, matJeu, matUni, rayure, tuiles, ardoises} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {eclAC} from "./StyleAC";
import {ChambreVueMurDP, DallesDP, FeuBallonsDP, FontaineDP, MDP, MurNomsDP, NOMS_DP, Panneau, PorteVilleDP, PORTE, VUE_MUR, memoG, memoM, rad, texAgence, texFeu, texReglement, toileDP} from "./ObjetsDixPasVille";
import {GuirlandesFanions, FilFanions} from "../../../../bibliotheque/three/decors/Fanions";
import {BougiesRangees} from "../../../../bibliotheque/three/objets/Bougies";
import {EtalMarche, Marchandise} from "../../../../bibliotheque/three/objets/Marche";
import {Herbe, LanterneFer, LingeFil, LingeItem} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Ballons} from "../../../../bibliotheque/three/objets/ObjetsFete";
import {Pigeon} from "../../../../bibliotheque/three/objets/Oiseaux";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {Banc} from "../../../../bibliotheque/three/objets/Ecole";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const D = rad;

// ================================================================ géographie
export const R_MUR = 46, EP_MUR = 3, Y_RONDE = 13.5, H_PARAPET = 14.5, H_MERLON = 15.6;
/** Point du repère local d'un pan de mur (origine au pied de la face intérieure, à l'angle `a` (rad, 0 = +z, + vers +x) ; +z vers le centre
 *  de la ville, +x le long du mur (vers les angles décroissants)) → monde. Rotation y d'un groupe posé dans ce repère : `a + π`. */
export const murLocal = (a: number, x: number, y: number, z: number): V3 => [R_MUR * Math.sin(a) - x * Math.cos(a) - z * Math.sin(a), y, R_MUR * Math.cos(a) + x * Math.sin(a) - z * Math.cos(a)];
const polaire = (a: number, r: number, y = 0): V3 => [r * Math.sin(a), y, r * Math.cos(a)];
const A_DISP = D(-28), A_FEU = D(32), A_COUR = D(-72), A_VUE = D(105);

/** Repères de la ville (MONDE ; la ville est centrée sur l'origine, sol y 0, porte au sud +z). Personnage taille 1 ≈ 3,9 au centre de la tête. */
export const DPV = {
	R_MUR, EP_MUR, Y_RONDE, H_PARAPET, H_MERLON,
	place: {fontaine: [0, 0, 0] as V3, rayon: 10.5, ballons: polaire(D(180), 6.2), pigeons: [[1.8, 0, 4.6], [-2.6, 0, 4.9], [4.4, 0, 1.9], [0.6, 0, -4.8], [-4.2, 0, -2.2], [3.2, 0, -3.9]] as V3[]},
	/** grand-rue : x ±3,4 (façades), de la place (z 11) à la place de la porte (z 33) ; lanternes sur les façades */
	rue: {x: 3.4, z0: 11, z1: 33},
	porte: {
		centre: [0, 0, 47.5] as V3, charniere: PORTE.charniere, zBattants: PORTE.z, hauteur: 12, largeur: 8, pancarte: PORTE.pancarte,
		/** place de la porte (|x| < 11, z 33…46) ; deux gardes qui poussent (dos à la ville, mains sur les battants) ; Nino devant la pancarte */
		gardes: [[-2.0, 0, 44.9], [2.0, 0, 44.9]] as V3[], nino: [-1.0, 0, 43.2] as V3, reglement: [-8.6, 0, 41.5] as V3, guerite: [8.4, 0, 41.2] as V3,
		/** seuil extérieur (z 49) : la prairie commence */ seuil: [0, 0, 49.4] as V3,
	},
	/** dalle i (1…10), centre au sol */ dalle: (i: number): V3 => [0, 0.1, 49 + 2.2 * i],
	/** chemin de ronde : sol y 13,5, de r 46 à r 48,3 (parapet r 48,3–49, créneaux jusqu'à 15,6) ; au-dessus de la porte z 46…48,3 */
	ronde: {y: Y_RONDE, rayon: 47.2, dessusPorte: [0, Y_RONDE, 47.4] as V3, garde: [3.6, Y_RONDE, 47.5] as V3, point: (a: number): V3 => polaire(a, 47.2, Y_RONDE)},
	/** mur des disparus : bandeau de noms sur la face intérieure du mur à l'angle −28° ; TIMO à hauteur d'enfant (centre monde), marche à bougies */
	disparus: {a: A_DISP, timo: polaire(A_DISP, 45.9, NOMS_DP.timo.y), bougieTimo: polaire(A_DISP, 45.35, 0.62), nino: polaire(A_DISP, 42.6), centre: polaire(A_DISP, 41)},
	/** feu aux ballons : foyer sur une petite place près du mur (+32°) ; le garde lance depuis `lancer` ; un ballon au-dessus des flammes en `ballon` */
	feu: {a: A_FEU, foyer: polaire(A_FEU, 40.2), lancer: polaire(D(26), 36.6), ballon: polaire(A_FEU, 40.2, 2.4), panneau: polaire(D(38.5), 43.8)},
	/** immeuble « vue sur mur » (+105°) : repère local `murLocal(a, x, y, z)` ; chambre au 1er (plancher y 5, plafond 10,6), fenêtre face au mur à 0,6 */
	vueMur: {a: A_VUE, ry: A_VUE + Math.PI, local: (x: number, y: number, z: number) => murLocal(A_VUE, x, y, z), couple: VUE_MUR.couple.map(([x, y, z]) => murLocal(A_VUE, x, y, z)), camera: murLocal(A_VUE, ...VUE_MUR.camera), rue: murLocal(A_VUE, 0, 0, 10.5)},
	/** cour pavée (−72°) entre deux maisons, contre le mur ; muret à porche côté rue (r 38,6) ; le ballon s'arrête en `rebond` */
	cour: {a: A_COUR, centre: polaire(A_COUR, 42.2), rebond: polaire(D(-70), 41.2), nino: polaire(D(-73.5), 41.6), puits: polaire(D(-76), 43.6), porche: polaire(A_COUR, 38.6),
		/** caméra sûre : dans la cour, contre le mur, vers le porche */ camera: polaire(D(-68.5), 45.0, 5.2)},
	/** rue endormie (nuit) = la grand-rue ; Nino y court vers la porte */
	rueNuit: {depart: [0.8, 0, 13] as V3, arrivee: [0, 0, 40] as V3},
};

// ================================================================ matières de la ville
const MURS = ["#f4d35e", "#f29e7c", "#8ecae6", "#a8dcae", "#f7f0e2", "#eea6c4", "#f6b35a", "#c9b6e8", "#e8775e", "#fbe7a6", "#9ad6c8"];
const TOITS = ["#c95a32", "#b8402e", "#e07f3a", "#c95a32", "#a8482c", "#3f6a9a", "#2f8a8a", "#d06a3a", "#8a4a6a"];
const VOLETS = ["#2f7f7a", "#3a6ab0", "#c83a3a", "#f0b62e", "#5a9a3a", "#8a4ab0", "#f07a2a", "#2a4a8a"];
const FLEURS = ["#ff4a6a", "#ffd21f", "#ff8a1f", "#f6f1e6", "#c05ad8", "#e83a3a"];
const MV = {
	mur: (c: string) => matJeu(`dpv-enduit-${c}`, enduit(`dpv-${c}`, c), 5, {rug: 0.95}),
	toit: (c: string) => c === "#3f6a9a" ? matJeu("dpv-ardoise", ardoises("dpv-ardoise", ["#3a6290", "#4670a0", "#33587f", "#4f7aa8"], 10), 3, {rug: 0.5, metal: 0.1}) : matJeu(`dpv-tuiles-${c}`, tuiles(`dpv-${c}`, c, 8), 3, {rug: 0.75}),
	volet: (c: string) => matUni(c, 0.7),
	store: (c: string) => matJeu(`dpv-store-${c}`, rayure(c, "#f6f1e6", 8), 2.4, {rug: 0.9, double: true}),
	trim: () => matUni("#f7f3ea", 0.65),
	socle: () => matUni("#9a8e7c", 0.9),
	brique: () => matUni("#a24a32", 0.9),
	fleur: (c: string) => matUni(c, 0.75),
	fer: () => matUni("#26252b", 0.45, 0.6),
	porte: (c: string) => matUni(nuance(c, 0.82), 0.7),
};
/** Fenêtres en 4 groupes (matières partagées) : `fenetres` 0…1 les allume l'une après l'autre (groupe k à partir de k/4). */
const FEN = [0, 1, 2, 3].map((k) => memoM(`dpv-fen-${k}`, () => new THREE.MeshStandardMaterial({color: "#2c4058", roughness: 0.18, metalness: 0.35, emissive: "#ffb460", emissiveIntensity: 0})));
const reglerFenetres = (k: number, nuit: boolean) => FEN.forEach((m, i) => {
	const u = cl((k * 4.4 - i) / 1.0); m.emissiveIntensity = u * (nuit ? 2.8 : 0.7);
	m.color.set(u > 0.02 ? "#5a4020" : "#2c4058"); m.roughness = u > 0.02 ? 0.6 : 0.18;
});

// ================================================================ géométries maison
const poly = (pts: THREE.Vector3[]) => {
	const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize(), tu = pts[1].clone().sub(pts[0]).normalize(), tv = n.clone().cross(tu);
	const pos: number[] = [], uv: number[] = [], nor: number[] = [];
	for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) {pos.push(q.x, q.y, q.z); const d = q.clone().sub(pts[0]); uv.push(d.dot(tu), d.dot(tv)); nor.push(n.x, n.y, n.z);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
	return g;
};
const ico = (r: number) => memoG(`dpv-ico${r}`, () => new THREE.IcosahedronGeometry(r, 0));
const HREZ = 5.0, HE = 4.2;
type Maison = {x: number; z: number; ry: number; w: number; d: number; n: number; seed: number; boutique?: boolean; cotes?: boolean; fenDos?: boolean};
type Lanterne = {p: V3; ry: number};
const ajouteMaison = (l: Lot, m: Maison, lant?: Lanterne[]) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const add = (mat: THREE.Material, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], rr: V3 = [0, 0, 0], sc?: V3) => l.add(mat, g, P(p[0], p[1], p[2]), [rr[0], m.ry + rr[1], rr[2]], sc);
	const B = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => add(mat, boite(sx, sy, sz), [x, y, z]);
	const coul = MURS[Math.floor(r() * MURS.length)], mur = MV.mur(coul), toitC = TOITS[Math.floor(r() * TOITS.length)], vol = r() < 0.7 ? VOLETS[Math.floor(r() * VOLETS.length)] : null;
	const H = HREZ + (m.n - 1) * HE, w = m.w, d = m.d, tr = MV.trim();
	B(mur, 0, H / 2, -d / 2, w, H, d);
	B(MV.socle(), 0, 0.45, 0.04, w + 0.02, 0.9, 0.12);
	B(tr, 0, H - 0.15, 0.1, w + 0.2, 0.3, 0.3);
	// toit
	const o = 0.45, a = -w / 2 - o, b = w / 2 + o, zf = o, zb = -d - o, zr = -d / 2, hr = Math.min(3.4, d * 0.44), yb = H, yr = H + hr, tm = MV.toit(toitC);
	const type = r();
	if (type < 0.62) {
		add(tm, poly([V(a, yb, zf), V(b, yb, zf), V(b, yr, zr), V(a, yr, zr)])); add(tm, poly([V(b, yb, zb), V(a, yb, zb), V(a, yr, zr), V(b, yr, zr)]));
		add(mur, poly([V(-w / 2, yb, -d), V(-w / 2, yb, 0), V(-w / 2, yr - 0.1, zr)])); add(mur, poly([V(w / 2, yb, 0), V(w / 2, yb, -d), V(w / 2, yr - 0.1, zr)]));
		add(matUni(nuance(toitC, 0.7), 0.7), boite(w + 2 * o + 0.1, 0.25, 0.4), [0, yr + 0.05, zr]);
	} else if (type < 0.9) {
		const rx = Math.max(0, (w - d) / 2);
		add(tm, poly([V(a, yb, zf), V(b, yb, zf), V(rx, yr, zr), V(-rx, yr, zr)])); add(tm, poly([V(b, yb, zb), V(a, yb, zb), V(-rx, yr, zr), V(rx, yr, zr)]));
		add(tm, poly([V(a, yb, zb), V(a, yb, zf), V(-rx, yr, zr)])); add(tm, poly([V(b, yb, zf), V(b, yb, zb), V(rx, yr, zr)]));
	} else {
		// toit-terrasse : parapet, pots, réservoir, petite cabane
		B(MV.socle(), 0, H + 0.05, -d / 2, w, 0.1, d);
		for (const [x, z, sx, sz] of [[0, 0.05, w, 0.2], [0, -d + 0.1, w, 0.2], [-w / 2 + 0.1, -d / 2, 0.2, d], [w / 2 - 0.1, -d / 2, 0.2, d]]) B(mur, x, H + 0.4, z, sx, 0.7, sz);
		for (let k = 0; k < 3; k++) {const px = -w / 2 + 1 + r() * (w - 2), pz = -0.6 - r() * (d - 1.4); add(MDP.terre(), cylindre(0.35, 0.28, 0.6, 8), [px, H + 0.4, pz]); add(MV.fleur(k % 2 ? "#3a8a3a" : "#4aa04a"), ico(0.45), [px, H + 0.95, pz]);}
		add(matUni("#d8d4cc", 0.5, 0.3), cylindre(0.7, 0.7, 1.2, 10), [w / 2 - 1.2, H + 0.7, -d + 1.2]);
	}
	if (type < 0.9 && r() < 0.75) {const cx = (r() - 0.5) * (w - 2), cz = -d * (0.25 + r() * 0.5), yc = yb + hr * (1 - Math.abs(cz - zr) / (d / 2 + o)); B(MV.brique(), cx, yc + 0.6, cz, 0.8, 2.0, 0.8); B(tr, cx, yc + 1.65, cz, 1.0, 0.18, 1.0);}
	// fenêtres des étages (façade), volets, jardinières
	const nW = Math.max(1, Math.floor((w - 0.6) / 2.4)), pas = w / nW, fen = FEN[Math.floor(r() * 4)];
	const fenetre = (x: number, yb0: number, z: number, cote = 0) => {
		const rr: V3 = [0, cote, 0];
		const add2 = (mat: THREE.Material, g: THREE.BufferGeometry, p: V3) => add(mat, g, p, rr);
		const off = (dx: number, dz: number): V3 => cote ? [x + Math.sin(cote) * dz, 0, z + dx * (cote > 0 ? 1 : -1)] : [x + dx, 0, z + dz];
		const pt = (dx: number, y: number, dz: number): V3 => {const q = off(dx, dz); return [q[0], y, q[2]];};
		add2(tr, boite(1.45, 2.15, 0.06), pt(0, yb0 + 1.0, 0.02));
		add2(FEN[Math.floor(r() * 4)], boite(1.15, 1.85, 0.06), pt(0, yb0 + 1.0, 0.06));
		add2(tr, boite(1.7, 0.16, 0.3), pt(0, yb0 - 0.05, 0.14));
		if (vol) for (const sg of [-1, 1]) add2(MV.volet(vol), boite(0.62, 1.95, 0.07), pt(sg * 1.06, yb0 + 1.0, 0.07));
		if (!cote && r() < 0.42) {add2(MDP.terre(), boite(1.4, 0.32, 0.36), pt(0, yb0 + 0.12, 0.3)); for (let k = 0; k < 4; k++) add2(MV.fleur(FLEURS[Math.floor(r() * FLEURS.length)]), ico(0.2), pt(-0.5 + k * 0.33, yb0 + 0.42, 0.3));}
	};
	void fen;
	for (let i = 1; i < m.n; i++) for (let j = 0; j < nW; j++) fenetre(-w / 2 + (j + 0.5) * pas, HREZ + (i - 1) * HE + 0.9, 0);
	if (m.cotes !== false && d > 4.4) for (let i = 1; i < m.n; i++) for (const sg of [-1, 1]) {
		const yy = HREZ + (i - 1) * HE + 0.9, zc = -d / 2;
		add(tr, boite(0.06, 2.15, 1.45), [sg * (w / 2 + 0.02), yy + 1.0, zc]); add(FEN[Math.floor(r() * 4)], boite(0.06, 1.85, 1.15), [sg * (w / 2 + 0.05), yy + 1.0, zc]);
		if (vol) for (const u of [-1, 1]) add(MV.volet(vol), boite(0.07, 1.95, 0.62), [sg * (w / 2 + 0.06), yy + 1.0, zc + u * 1.06]);
	}
	if (m.fenDos) for (let i = 1; i < m.n; i++) for (let j = 0; j < nW; j++) {const x = -w / 2 + (j + 0.5) * pas, yy = HREZ + (i - 1) * HE + 0.9; add(FEN[Math.floor(r() * 4)], boite(1.15, 1.85, 0.06), [x, yy + 1.0, -d - 0.03]);}
	// rez-de-chaussée : porte, boutique (vitrine, auvent rayé, enseigne) ou fenêtre
	const dx = m.boutique ? -w / 2 + 1.25 : (nW % 2 ? (w > 5 ? -pas / 2 : 0) : -pas / 2), pc = vol ?? VOLETS[Math.floor(r() * VOLETS.length)];
	B(MV.porte(pc), dx, 1.55, 0.05, 1.3, 3.1, 0.1); B(tr, dx, 3.25, 0.1, 1.7, 0.3, 0.24); B(tr, dx, 0.08, 0.35, 1.6, 0.16, 0.6);
	B(matUni("#d8b040", 0.3, 0.8), dx + 0.45, 1.6, 0.13, 0.08, 0.22, 0.08);
	if (m.boutique) {
		const sw = Math.min(4.2, w - 3.2), sx = w / 2 - 0.6 - sw / 2, sc = VOLETS[Math.floor(r() * VOLETS.length)];
		B(FEN[0], sx, 2.0, 0.06, sw, 2.3, 0.06); B(MV.volet(sc), sx, 0.45, 0.1, sw + 0.3, 0.9, 0.14); B(MV.volet(sc), sx, 3.3, 0.1, sw + 0.3, 0.26, 0.14);
		add(MV.store(sc), boite(sw + 0.7, 0.05, 1.7), [sx, 3.75, 0.8], [0.42, 0, 0]);
		B(MV.volet(sc), sx, 4.4, 0.1, sw + 0.4, 0.55, 0.12);
		// caisses de marchandises devant la vitrine
		for (let k = 0; k < 2; k++) {const kx = sx - sw / 4 + k * (sw / 2); B(MDP.boisClair(), kx, 0.35, 0.55, 1.0, 0.7, 0.7); for (let q = 0; q < 5; q++) add(MV.fleur(FLEURS[Math.floor(r() * FLEURS.length)]), ico(0.17), [kx - 0.35 + q * 0.18, 0.8, 0.55 + (q % 2) * 0.15]);}
	} else {
		const fx = dx + (dx < 0 ? 2.3 : -2.3); if (Math.abs(fx) < w / 2 - 0.8) fenetre(fx, 1.2, 0);
	}
	// pots de fleurs au pied de la façade
	if (r() < 0.55) for (const sg of [-1, 1]) {const px = dx + sg * 1.05; add(MDP.terre(), cylindre(0.3, 0.24, 0.55, 8), [px, 0.28, 0.45]); add(MV.fleur(FLEURS[Math.floor(r() * FLEURS.length)]), ico(0.36), [px, 0.78, 0.45]);}
	if (lant && r() < 0.5) lant.push({p: P(dx + (r() < 0.5 ? 1.4 : -1.4), 4.25, 0.1), ry: m.ry});
};

// ================================================================ plan de la ville
type ZoneVide = (x: number, z: number) => boolean;
const angDiff = (a: number, b: number) => {let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d;};
const distLigne = (x: number, z: number, a: number) => {const ux = Math.sin(a), uz = Math.cos(a), t = x * ux + z * uz; return t < 0 ? Infinity : Math.abs(x * uz - z * ux);};
/** Espaces sans maison : grand-rue, rues rayonnantes, ruelles, place de la porte, lieux près du mur. */
export const videDP: ZoneVide = (x, z) => {
	const r = Math.hypot(x, z), a = Math.atan2(x, z);
	if (r < 10.4) return true;
	if (Math.abs(x) < 9.2 && z > 9 && z < 33.5) return true; // grand-rue (rangées droites à part)
	if (Math.abs(x) < 11.6 && z > 32.5) return true; // place de la porte
	for (const ar of [90, 180, 270]) if (distLigne(x, z, D(ar)) < 1.9) return true;
	if (r > 23) for (const ar of [45, 135, 225, 315]) if (distLigne(x, z, D(ar)) < 1.25) return true;
	if (r > 35.5 && Math.abs(angDiff(a, A_DISP)) < D(10)) return true;
	if (r > 35.5 && Math.abs(angDiff(a, A_FEU)) < D(9)) return true;
	if (r > 38.4 && Math.abs(angDiff(a, A_COUR)) < D(7)) return true;
	if (r > 37.8 && Math.abs(angDiff(a, A_VUE)) < D(4.8)) return true;
	return false;
};
type Rang = {r: number; sens: 1 | -1; d: [number, number]; n: [number, number]; boutique: number; seed: number; fenDos?: boolean; w?: [number, number]};
const RANGS: Rang[] = [
	{r: 10.5, sens: -1, d: [5.0, 5.4], n: [3, 4], boutique: 0.75, seed: 101, w: [4.2, 5.2]},
	{r: 21, sens: 1, d: [4.4, 4.6], n: [2, 4], boutique: 0.3, seed: 202},
	{r: 24.5, sens: -1, d: [5.0, 5.4], n: [2, 4], boutique: 0.3, seed: 303},
	{r: 36, sens: 1, d: [5.0, 5.4], n: [2, 3], boutique: 0.2, seed: 404},
	{r: 39, sens: -1, d: [6.75, 6.75], n: [2, 3], boutique: 0.15, seed: 505},
];
type Plan = {lot: {m: THREE.Material; g: THREE.BufferGeometry}[]; lanternes: Lanterne[]; foule: Place[]};
let PLAN: Plan | null = null;
const planVille = (): Plan => {
	if (PLAN) return PLAN;
	const l = new Lot(), lant: Lanterne[] = [];
	for (const R of RANGS) {
		const r = alea(R.seed);
		const a0 = r() * 0.3;
		let a = a0;
		while (a < a0 + 2 * Math.PI) {
			const W0 = R.w ?? [4.6, 7.4], w = W0[0] + r() * (W0[1] - W0[0]), da = w / R.r, ac = a + da / 2, d = R.d[0] + r() * (R.d[1] - R.d[0]);
			const ry = R.sens < 0 ? ac + Math.PI : ac, X = R.r * Math.sin(ac), Z = R.r * Math.cos(ac);
			const c = Math.cos(ry), s = Math.sin(ry), W = (x: number, z: number) => [X + x * c + z * s, Z - x * s + z * c];
			const ok = [[-w / 2 + 0.1, -0.1], [w / 2 - 0.1, -0.1], [-w / 2 + 0.1, -d + 0.1], [w / 2 - 0.1, -d + 0.1], [0, -d / 2], [0, -0.1]].every(([x, z]) => {const [px, pz] = W(x, z); return !videDP(px, pz);});
			if (ok && a + da <= a0 + 2 * Math.PI) ajouteMaison(l, {x: X, z: Z, ry, w: w - 0.06, d, n: R.n[0] + Math.floor(r() * (R.n[1] - R.n[0] + 1)), seed: Math.floor(r() * 1e6), boutique: r() < R.boutique}, R.r < 12 ? lant : undefined);
			a += ok ? da : 0.45 / R.r; // case refusée (rue, lieu) : on avance d'un petit pas pour coller la maison suivante à l'obstacle
		}
	}
	// grand-rue : deux rangées droites face à face (façades à x ±3,4)
	for (const sg of [-1, 1]) {
		const r = alea(sg > 0 ? 707 : 808);
		let z = 11;
		while (z < 32.6) {
			const w = Math.min(4.6 + r() * 2.0, 33 - z); if (w < 3.4) break;
			ajouteMaison(l, {x: sg * 3.4, z: z + w / 2, ry: sg > 0 ? -Math.PI / 2 : Math.PI / 2, w: w - 0.06, d: 5.5, n: 3 + Math.floor(r() * 2), seed: Math.floor(r() * 1e6), boutique: r() < 0.6}, lant);
			z += w;
		}
	}
	// place de la porte : maisons qui la ferment côté ville (façades vers la porte)
	for (const [x, w, n, sd] of [[-8.0, 7.2, 3, 11], [8.0, 7.2, 3, 12]] as [number, number, number, number][]) ajouteMaison(l, {x, z: 33.0, ry: 0, w, d: 5.2, n, seed: sd * 977, boutique: true}, lant);
	PLAN = {lot: l.fusion(), lanternes: lant, foule: placesFoule()};
	return PLAN;
};
/** Places des passants (foule instanciée) : place, grand-rue, place de la porte, couronnes. */
const placesFoule = (): Place[] => {
	const r = alea(4242), L: Place[] = [];
	const libre = (x: number, z: number) => {
		const rr = Math.hypot(x, z);
		if (rr < 4.6) return false; // fontaine
		for (const a of ETALS_PLACE) {const [ex, , ez] = polaire(D(a), 7.0); if (Math.hypot(x - ex, z - ez) < 2.6) return false;}
		for (const a of ARBRES_PLACE) {const [ex, , ez] = polaire(D(a), 8.7); if (Math.hypot(x - ex, z - ez) < 1.4) return false;}
		if (Math.hypot(x - DPV.place.ballons[0], z - DPV.place.ballons[2]) < 1.4) return false;
		return true;
	};
	const pousse = (x: number, z: number) => {if (z > 10 && Math.abs(x) < 1.8) return; if (libre(x, z)) L.push({x, y: 0, z, lacet: r() * Math.PI * 2});};
	for (let i = 0; i < 150; i++) {const a = r() * Math.PI * 2, d = 4.8 + r() * 5.2; pousse(d * Math.sin(a), d * Math.cos(a));}
	for (let i = 0; i < 40; i++) pousse((r() - 0.5) * 5.6, 11.5 + r() * 21);
	for (let i = 0; i < 40; i++) {const x = (r() - 0.5) * 18, z = 34 + r() * 9; if (Math.abs(x) > 4.2) pousse(x, z);}
	for (let i = 0; i < 110; i++) {const a = r() * Math.PI * 2, d = 21.8 + r() * 2.0; const x = d * Math.sin(a), z = d * Math.cos(a); if (!(Math.abs(x) < 9.2 && z > 0)) pousse(x, z);}
	for (let i = 0; i < 80; i++) {const a = r() * Math.PI * 2, d = 36.6 + r() * 1.8; const x = d * Math.sin(a), z = d * Math.cos(a); if (!(Math.abs(x) < 11.6 && z > 30) && Math.abs(angDiff(a, A_DISP)) > D(9) && Math.abs(angDiff(a, A_FEU)) > D(8)) pousse(x, z);}
	return L;
};
const ETALS_PLACE = [45, 100, 155, 205, 260, 315];
const ARBRES_PLACE = [72, 128, 232, 288];

// ================================================================ le mur d'enceinte
const cylUV = (r: number, h: number, th0: number, thL: number, seg: number, interieur: boolean) => {
	const g0 = new THREE.CylinderGeometry(r, r, h, seg, 1, true, th0, thL).toNonIndexed();
	const uv = g0.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * thL * r, uv.getY(i) * h);
	if (interieur) {
		const p = g0.getAttribute("position") as THREE.BufferAttribute, n = g0.getAttribute("normal") as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i += 3) for (const at of [p, n, uv]) {const k = at.itemSize; for (let c = 0; c < k; c++) {const t = at.getComponent(i + 1, c); at.setComponent(i + 1, c, at.getComponent(i + 2, c)); at.setComponent(i + 2, c, t);}}
		for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
	}
	return g0;
};
const anneauUV = (r0: number, r1: number, th0: number, thL: number, seg: number) => {
	const g = new THREE.RingGeometry(r0, r1, seg, 1, th0 - Math.PI / 2, thL); g.rotateX(-Math.PI / 2);
	const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
	return g;
};
const TOURS = [60, 140, 180, 220, 255, 305];
let LOT_MUR: Plan["lot"] | null = null;
const lotMur = () => {
	if (LOT_MUR) return LOT_MUR;
	const l = new Lot(), m = MDP.mur(), mc = MDP.murClair(), sol = MDP.dallesPlace();
	const thG = Math.asin(9.5 / 47.5), th0 = thG, thL = 2 * Math.PI - 2 * thG;
	l.add(m, cylUV(R_MUR, Y_RONDE, th0, thL, 160, true), [0, Y_RONDE / 2, 0]);
	l.add(m, cylUV(R_MUR + EP_MUR, H_PARAPET, th0, thL, 160, false), [0, H_PARAPET / 2, 0]);
	l.add(mc, cylUV(R_MUR + EP_MUR + 0.6, 1.4, th0, thL, 160, false), [0, 0.7, 0]); // socle extérieur
	l.add(m, cylUV(R_MUR + 2.3, H_PARAPET - Y_RONDE, th0, thL, 160, true), [0, (Y_RONDE + H_PARAPET) / 2, 0]);
	l.add(sol, anneauUV(R_MUR, R_MUR + 2.3, th0, thL, 160), [0, Y_RONDE, 0]);
	l.add(mc, anneauUV(R_MUR + 2.3, R_MUR + EP_MUR, th0, thL, 160), [0, H_PARAPET, 0]);
	l.add(mc, anneauUV(R_MUR - 0.01, R_MUR + EP_MUR + 0.6, th0, thL, 160), [0, 0.01, 0]); // dessous ignoré
	// rebord intérieur (petite lisse de pierre au bord du chemin de ronde)
	l.add(mc, cylUV(R_MUR + 0.2, 0.5, th0, thL, 160, true), [0, Y_RONDE + 0.25, 0]);
	// créneaux
	const nM = Math.round((thL * (R_MUR + 2.65)) / 1.9);
	for (let k = 0; k < nM; k++) {const a = th0 + (k + 0.5) * (thL / nM); l.add(mc, boite(1.0, H_MERLON - H_PARAPET, 0.7), polaire(a, R_MUR + 2.65, (H_PARAPET + H_MERLON) / 2), [0, a, 0]);}
	// porte : tronçon droit z 46…49, x ±9,5 ; ouverture |x| < 4, y < 12 ; voussures ; dessus = chemin de ronde
	for (const sg of [-1, 1]) l.box(m, [sg * 6.75, Y_RONDE / 2, 47.5], [5.5, Y_RONDE, 3]);
	l.box(m, [0, (12 + Y_RONDE) / 2, 47.5], [8, Y_RONDE - 12, 3]);
	l.box(sol, [0, Y_RONDE + 0.01, 47.15], [19, 0.02, 2.3]);
	l.box(m, [0, (Y_RONDE + H_PARAPET) / 2, 48.65], [19, H_PARAPET - Y_RONDE, 0.7]);
	l.box(mc, [0, Y_RONDE + 0.25, 46.1], [19, 0.5, 0.2]);
	for (let k = 0; k < 10; k++) l.box(mc, [-8.55 + k * 1.9, (H_PARAPET + H_MERLON) / 2, 48.65], [1.0, H_MERLON - H_PARAPET, 0.7]);
	for (const fz of [45.85, 49.15]) {
		for (const sg of [-1, 1]) l.box(mc, [sg * 4.45, 6, fz], [0.9, 12, 0.3]);
		l.box(mc, [0, 12.45, fz], [9.8, 0.9, 0.3]);
		for (let k = 0; k < 7; k++) l.box(mc, [-3.6 + k * 1.2, 12.45, fz + (fz < 47 ? -0.08 : 0.08)], [0.12, 0.92, 0.32]);
	}
	l.box(MDP.paves(), [0, 0.01, 47.5], [8, 0.02, 3]);
	// tours de la porte et tours du mur (toits pointus colorés)
	const tour = (x: number, z: number, rt: number, h: number, toit: string) => {
		l.add(m, cylindre(rt, rt * 1.05, h, 18), [x, h / 2, z]);
		l.add(mc, cylindre(rt + 0.35, rt + 0.35, 0.6, 18), [x, h + 0.3, z]);
		l.add(MV.toit(toit), memoG(`dpv-cone-${rt}`, () => {const g = new THREE.ConeGeometry(rt + 0.8, rt * 1.9, 18, 1, true); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (rt + 0.8) * 6.28, uv.getY(i) * rt * 2.1); return g;}), [x, h + 0.6 + rt * 0.95, z]);
		for (let k = 0; k < 4; k++) {const a = k * Math.PI / 2 + 0.4; l.add(matUni("#1e1c22", 0.9), boite(0.4, 1.4, 0.1), [x + Math.sin(a) * (rt + 0.02), h * 0.62, z + Math.cos(a) * (rt + 0.02)], [0, a, 0]);}
		l.add(MV.fer(), cylindre(0.06, 0.06, 2.4, 5), [x, h + 0.6 + rt * 1.9 + 1.0, z]);
	};
	for (const sg of [-1, 1]) tour(sg * 11.8, 47.4, 3.6, 19.5, "#b8402e");
	TOURS.forEach((ad, i) => {const [x, , z] = polaire(D(ad), R_MUR + 1.8); tour(x, z, 3.0, 18, i % 2 ? "#3f6a9a" : "#c95a32");});
	// portes des tours (côté ville) vers le chemin de ronde
	for (const sg of [-1, 1]) {l.box(MV.porte("#7a4a2a"), [sg * 10.6, 1.6, 44.75], [1.4, 3.2, 0.12]); l.box(MV.trim(), [sg * 10.6, 3.35, 44.78], [1.9, 0.3, 0.2]);}
	LOT_MUR = l.fusion();
	return LOT_MUR;
};
const DrapeauTour: React.FC<{p: V3; c: string; t: number; g: number}> = ({p, c, t, g}) => {
	const ang = Math.sin(t * 2 + g) * 0.25;
	return <mesh geometry={memoG("dpv-drapeau", () => new THREE.PlaneGeometry(1.6, 0.9).translate(0.8, 0, 0))} material={matUni(c, 0.8, 0, 0, true)} position={p} rotation={[0, ang + g, Math.sin(t * 3.3 + g) * 0.05]} />;
};

// ================================================================ sols : ville, place, prairie
const texPrairie = () => toileDP("dpv-prairie", 1024, 1024, (g, r) => {
	g.fillStyle = "#56625c"; g.fillRect(0, 0, 1024, 1024);
	const cols = ["#4e5a55", "#626e66", "#47534e", "#6c766f", "#58645e", "#747c76"];
	// taches dessinées avec leurs 8 copies décalées : texture sans raccord visible
	for (let i = 0; i < 320; i++) {const x = r() * 1024, y = r() * 1024, rx = 14 + r() * 70, ry = 10 + r() * 40, a = r() * 3; g.fillStyle = cols[Math.floor(r() * cols.length)] + "66"; for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) {g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, a, 0, 7); g.fill();}}
	for (let i = 0; i < 9000; i++) {g.strokeStyle = r() < 0.5 ? "rgba(40,52,46,0.35)" : "rgba(150,160,150,0.22)"; g.lineWidth = 1.5; const x = 8 + r() * 1008, y = 16 + r() * 1000; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke();}
});
const matPrairie = () => memoM("dpv-prairie", () => {const t = texPrairie(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({map: t, roughness: 1, color: "#ffffff"});});
const solDisque = (r: number, seg = 64, uvK = 1) => {const g = new THREE.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * uvK, p.getZ(i) * uvK); return g;};
const evitePrairie = (x: number, z: number) => Math.abs(x) < 1.05 && Math.abs(((z + 74 - 49) % 2.2 + 2.2) % 2.2 - 0) < 1.0 && z + 74 > 50 && z + 74 < 72.2;
const evitePrairie2 = (x: number, z: number) => {const Z = z + 74, an = Math.atan2(x, z); if (Math.hypot(x / 21, z / 22) > 0.72 + 0.16 * Math.sin(an * 5) + 0.08 * Math.sin(an * 11 + 1)) return true; if (Math.abs(x) > 1.0 || Z < 50.2 || Z > 72) return false; const k = Math.round((Z - 49) / 2.2); return Math.abs(Z - (49 + 2.2 * k)) < 0.95;};
void evitePrairie;

// ================================================================ place, cour, lieux près du mur (objets posés)
const lotLieux = () => {
	const l = new Lot(), mc = MDP.murClair(), b = MDP.bois(), bc = MDP.boisClair();
	// place : anneau de dalles plus sombres, bornes, bancs de pierre autour de la fontaine
	l.add(MDP.paves(), memoG("dpv-anneau-place", () => anneauUV(9.6, 10.4, 0, Math.PI * 2, 64)), [0, 0.03, 0]);
	// guérite de garde (rayée rouge et blanc), barils, caisses sur la place de la porte
	const G = DPV.porte.guerite;
	l.box(MV.store("#c83a3a"), [G[0], 2.2, G[2]], [2.2, 4.4, 2.2]); l.box(MV.toit("#b8402e"), [G[0], 4.6, G[2]], [2.8, 0.4, 2.8]); l.box(FEN[1], [G[0] - 1.12, 2.8, G[2]], [0.06, 1.2, 1.3]);
	for (const [x, z] of [[6.0, 44.3], [6.9, 44.6], [6.4, 43.4], [-6.5, 44.2], [-7.4, 43.8]]) {l.add(b, cylindre(0.55, 0.62, 1.4, 12), [x, 0.7, z]); l.add(MV.fer(), cylindre(0.64, 0.64, 0.1, 12), [x, 0.35, z]); l.add(MV.fer(), cylindre(0.6, 0.6, 0.1, 12), [x, 1.15, z]);}
	for (const [x, z, ry] of [[-9.6, 44.6, 0.2], [-10.3, 43.4, -0.3], [9.8, 44.2, 0.1]]) l.box(bc, [x, 0.5, z], [1.0, 1.0, 1.0], [0, ry, 0]);
	// mur des disparus : marche de pierre au pied (arc de 15°), vases de fleurs
	for (let k = 0; k < 10; k++) {const a = A_DISP - D(7.5) + (k + 0.5) * D(1.5); l.add(mc, boite(1.25, 0.6, 1.0), polaire(a, 45.45, 0.3), [0, a, 0]);}
	const rf = alea(91);
	for (let k = 0; k < 22; k++) {const a = A_DISP + (rf() - 0.5) * D(14), d = 43.6 + rf() * 1.2; l.add(MV.fleur(FLEURS[k % FLEURS.length]), ico(0.16), polaire(a, d, 0.12)); l.add(MV.fleur("#3a7a3a"), boite(0.06, 0.4, 0.06), polaire(a, d, 0.2));}
	for (const da of [-7, 7]) {const p = polaire(A_DISP + D(da), 44.8); l.add(mc, cylindre(0.45, 0.3, 1.1, 10), [p[0], 0.55, p[2]]); for (let q = 0; q < 6; q++) l.add(MV.fleur(FLEURS[q % 6]), ico(0.22), [p[0] + Math.cos(q) * 0.3, 1.3 + (q % 2) * 0.2, p[2] + Math.sin(q) * 0.3]);}
	// feu : bancs autour, tas de ballons en attente dans une caisse grillagée
	const F = DPV.feu.foyer;
	l.box(b, [F[0] + 2.9, 0.4, F[2] + 2.2], [2.6, 0.2, 0.7], [0, 0.6, 0]);
	// cour : muret à porche sur la rue (r 38,6), puits, marelle, caisses, tonneau
	const C = DPV.cour, ac = A_COUR;
	for (const sg of [-1, 1]) {const a0 = ac + sg * D(2.2), a1 = ac + sg * D(6.6), am = (a0 + a1) / 2, len = 38.6 * Math.abs(a1 - a0); l.add(mc, boite(len, 2.2, 0.6), polaire(am, 38.6, 1.1), [0, am, 0]);}
	for (const sg of [-1, 1]) l.add(mc, boite(0.8, 4.4, 0.8), polaire(ac + sg * D(2.4), 38.6, 2.2), [0, ac, 0]);
	l.add(mc, boite(3.6, 0.7, 0.9), polaire(ac, 38.6, 4.55), [0, ac, 0]);
	const pu = C.puits;
	l.add(mc, cylindre(1.1, 1.15, 1.3, 16), [pu[0], 0.65, pu[2]]); l.add(matUni("#123040", 0.2), cylindre(0.85, 0.85, 0.05, 16), [pu[0], 1.25, pu[2]]);
	for (const sg of [-1, 1]) l.add(b, boite(0.2, 2.6, 0.2), [pu[0] + sg * 1.0, 2.3, pu[2]]); l.add(b, boite(2.4, 0.2, 0.2), [pu[0], 3.5, pu[2]]); l.add(MV.toit("#c95a32"), boite(2.8, 0.15, 1.8), [pu[0], 3.75, pu[2]]);
	l.add(bc, cylindre(0.3, 0.3, 0.5, 10), [pu[0], 2.6, pu[2]]);
	for (const [da, dr] of [[3.5, 2.2], [4.5, 1.6], [-3.6, 3]] as [number, number][]) {const p = polaire(ac + D(da), 42 + dr); l.box(bc, [p[0], 0.5, p[2]], [1.0, 1.0, 1.0], [0, ac + da, 0]);}
	{const p = polaire(ac + D(-4.8), 44.6); l.add(b, cylindre(0.55, 0.62, 1.4, 12), [p[0], 0.7, p[2]]);}
	return l.fusion();
};
let LOT_LIEUX: Plan["lot"] | null = null;
/** Marelle à la craie dans la cour (décalque au sol). */
const texMarelle = () => toileDP("dpv-marelle", 256, 768, (g) => {
	g.clearRect(0, 0, 256, 768); g.strokeStyle = "rgba(255,252,240,0.85)"; g.lineWidth = 7; g.fillStyle = "rgba(255,252,240,0.85)"; g.font = "bold 52px 'Marker Felt', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
	const cases: [number, number, number, number, string][] = [[78, 640, 100, 100, "1"], [78, 540, 100, 100, "2"], [28, 440, 100, 100, "3"], [128, 440, 100, 100, "4"], [78, 340, 100, 100, "5"], [28, 240, 100, 100, "6"], [128, 240, 100, 100, "7"], [78, 140, 100, 100, "8"]];
	for (const [x, y, w, h, n] of cases) {g.strokeRect(x, y, w, h); g.fillText(n, x + w / 2, y + h / 2);}
	g.beginPath(); g.arc(128, 120, 90, Math.PI, 0); g.stroke(); g.fillText("CIEL", 128, 80);
});

// ================================================================ la ville
export type VilleDPProps = {
	t: number;
	/** grande porte : 0 fermée … 1 grande ouverte (vers l'intérieur) */ porte?: number;
	/** poutre de barrage : 1 en place, 0 posée contre le mur */ poutre?: number;
	/** fenêtres allumées 0…1 (4 groupes à la suite) */ fenetres?: number;
	/** nuit : lanternes allumées, pas de passants, lune et étoiles */ nuit?: boolean;
	foule?: boolean; prairie?: boolean; dalles?: boolean; ciel?: boolean;
	/** hautes herbes autour des dalles (à couper en plongée de très haut : vues de 300, elles font une tache) */ herbe?: boolean;
	/** volets intérieurs de la chambre « vue sur mur » 0…1 */ volets?: number;
	/** feu aux ballons allumé 0…1 */ feu?: number;
	bougies?: number; lune?: V3;
	/** linge étendu (défaut) */ linge?: boolean;
	/** longue-vue de la chambre (défaut) */ lunette?: boolean;
	/** fanions, ballons du marchand, pigeons (défaut ; false = rue endormie) */ fete?: boolean;
};
/** La ville ronde complète, montée à l'origine du monde (mur, porte, maisons, place, lieux près du mur, prairie et dalles dehors). */
export const VilleDP: React.FC<VilleDPProps> = ({t, porte = 0, poutre = 1, fenetres = 0, nuit = false, foule, prairie = true, dalles = true, ciel = true, herbe = true, volets = 1, feu = 1, bougies = 1, lune = [160, 240, 760], linge: avecLinge = true, fete = true, lunette = true}) => {
	const plan = planVille(), mur = lotMur();
	LOT_LIEUX ??= lotLieux();
	reglerFenetres(fenetres, nuit);
	const pv = foule ?? !nuit;
	const fils = useMemo<FilFanions[]>(() => {
		const L: FilFanions[] = [];
		for (let z = 12.5; z < 32; z += 3.6) L.push([[-3.4, 9.2 + (z % 2), z], [3.4, 9.6, z + 1.2], 0.9]);
		for (const sg of [-1, 1]) for (const x of [7.4, 10.4]) L.push([[sg * x, 9.0, 33.2], [sg * (x - 1.2), 10.2, 45.6], 1.4]);
		for (let k = 0; k < 14; k++) {const a = D(12 + k * (336 / 13)); L.push([[0, 6.4, 0], polaire(a, 10.6, 9.8), 1.0]);}
		for (let k = 0; k < 18; k++) {const a = D(10 + k * 20); const p0 = polaire(a, 21.1, 7.8), p1 = polaire(a + D(4), 24.4, 8.2); if (!(Math.abs(p0[0]) < 10 && p0[2] > 0)) L.push([p0, p1, 0.8]);}
		for (let k = 0; k < 14; k++) {const a = D(16 + k * 25.7); const p0 = polaire(a, 36.1, 7.6), p1 = polaire(a + D(3), 38.9, 7.8); if (!(Math.abs(p0[0]) < 12 && p0[2] > 0)) L.push([p0, p1, 0.6]);}
		return L;
	}, []);
	const linge = useMemo(() => {
		const r = alea(9), L: {a: V3; b: V3; items: LingeItem[]}[] = [];
		const items = (n: number): LingeItem[] => Array.from({length: n}, (_, i) => ({k: (["drap", "chemise", "torchon", "chemise"] as const)[Math.floor(r() * 4)], at: (i + 0.5) / n, c: ["#f6f1e6", "#e8402a", "#3a74c0", "#f2c84a", "#7ac0e0", "#ff8aa8"][Math.floor(r() * 6)]}));
		L.push({a: [-3.4, 11.8, 17], b: [3.4, 11.8, 17.6], items: items(4)});
		L.push({a: [-3.4, 12.6, 27], b: [3.4, 12.4, 26.4], items: items(4)});
		L.push({a: murLocal(A_COUR, 5.0, 6.8, 2.6), b: murLocal(A_COUR, -5.0, 6.6, 2.0), items: items(5)});
		L.push({a: murLocal(A_COUR, 5.0, 8.6, 4.8), b: murLocal(A_COUR, -5.0, 8.4, 5.6), items: items(4)});
		for (const ad of [90, 180, 270]) {const p0 = polaire(D(ad) - 1.9 / 30, 30, 8.5), p1 = polaire(D(ad) + 1.9 / 30, 30, 8.6); L.push({a: p0, b: p1, items: items(2)});}
		return L;
	}, []);
	const etals = useMemo(() => ETALS_PLACE.map((ad, i) => ({p: polaire(D(ad), 7.0), ry: D(ad) + Math.PI, m: (["fruits", "legumes", "fleurs"] as Marchandise[])[i % 3], ray: ([["#d8302a", "#f6f1e6"], ["#2a7ac8", "#f6f1e6"], ["#2fa060", "#f6f1e6"], ["#f0a020", "#f6f1e6"], ["#c83a8a", "#f6f1e6"], ["#7a4ac0", "#f6f1e6"]] as [string, string][])[i]})), []);
	const placesBougies = useMemo(() => {
		const r = alea(17), L: [number, number, number][] = [];
		for (let k = 0; k < 60; k++) {const a = A_DISP + (r() - 0.5) * D(14.2), d = 45.15 + r() * 0.6; L.push(polaire(a, d, 0.6) as [number, number, number]);}
		for (let k = 0; k < 70; k++) {const a = A_DISP + (r() - 0.5) * D(15) * (0.5 + r() * 0.5), d = 43.4 + r() * 1.4; L.push(polaire(a, d, 0) as [number, number, number]);}
		L.push(DPV.disparus.bougieTimo as [number, number, number]);
		return L;
	}, []);
	const lantAllume = nuit ? 1 : 0;
	const solVille = memoG("dpv-sol-ville", () => solDisque(R_MUR + 0.2, 96));
	const solPlace = memoG("dpv-sol-place", () => solDisque(10.4, 48));
	const solPrairie = memoG("dpv-sol-prairie", () => solDisque(3200, 64, 1 / 34));
	return (
		<group>
			{/* sols */}
			<mesh geometry={solVille} material={MDP.paves()} position={[0, 0.0, 0]} receiveShadow />
			<mesh geometry={solPlace} material={MDP.dallesPlace()} position={[0, 0.02, 0]} receiveShadow />
			{prairie && <mesh geometry={solPrairie} material={matPrairie()} position={[0, -0.03, 0]} receiveShadow />}
			{prairie && herbe && <group position={[0, 0, 74]}><Herbe larg={44} prof={46} n={9000} h={0.85} t={t} graine={21} evite={evitePrairie2} /></group>}
			{prairie && <Collines centre={[0, -1.5, 0]} r0={520} r1={1700} haut={34} seed={23} couleurs={["#56645a", "#606e64", "#4c5a50", "#6a766c"]} />}
			{ciel && !nuit && <Nuages centre={[0, 190, 0]} n={10} etendue={[900, 900]} seed={8} couleur="#ffffff" ombre="#c4ccd8" taille={1.8} />}
			{ciel && nuit && <><Lune p={lune} d={70} /><CielEtoile centre={[0, 0, 0]} r={1400} n={220} seed={9} t={t} /></>}
			{/* mur, porte, maisons */}
			<Maillages lot={mur} />
			<PorteVilleDP ouvert={porte} poutre={poutre} />
			<Maillages lot={plan.lot} />
			<Maillages lot={LOT_LIEUX} />
			{[-1, 1].map((sg) => <DrapeauTour key={sg} p={[sg * 11.8, 19.5 + 0.6 + 3.6 * 1.9 + 1.9, 47.4]} c={sg < 0 ? "#e83a3a" : "#f4c82a"} t={t} g={sg} />)}
			{dalles && <DallesDP />}
			{/* place */}
			<FontaineDP t={t} />
			{etals.map((e, i) => <EtalMarche key={i} p={e.p} ry={e.ry} marchandise={e.m} rayure={e.ray} graine={i + 3} larg={3.8} />)}
			{ARBRES_PLACE.map((ad, i) => <Arbre key={ad} p={polaire(D(ad), 8.7)} s={0.36} graine={i + 11} t={t} cols={[["#5aa040", "#6ab84a", "#4a8a36"], ["#e88aa8", "#f4a8c0", "#d870a0"], ["#5aa040", "#6ab84a", "#4a8a36"], ["#e0b040", "#f0c858", "#c89430"]][i]} />)}
			{ARBRES_PLACE.map((ad, i) => <Banc key={ad} p={polaire(D(ad) + D(10), 8.4)} ry={D(ad) + D(10) + Math.PI} matiere={i % 2 ? "bois" : "pierre"} long={3.2} />)}
			{fete && <group position={DPV.place.ballons}><Ballons n={16} t={t} ficelle={3.6} rb={0.5} graine={4} /></group>}
			{!nuit && fete && DPV.place.pigeons.map((p, i) => <Pigeon key={i} p={p} ry={i * 1.3} t={t} marche={i % 2 ? 0.6 : 0} graine={i} s={1} />)}
			{fete && <GuirlandesFanions fils={fils} t={t} taille={0.75} densite={1.15} />}
			{avecLinge && linge.map((L, i) => <LingeFil key={i} a={L.a} b={L.b} items={L.items} t={t} vent={0.8} mou={0.6} />)}
			{pv && <Foule places={plan.foule} t={t} seed={5} echelle={1.18} />}
			{/* place de la porte : règlement ; deux lanternes de part et d'autre de la porte */}
			<Panneau tex={texReglement} cle="reglement" p={[DPV.porte.reglement[0], 3.4, DPV.porte.reglement[2]]} ry={Math.PI + 0.35} w={2.4} h={3.2} />
			<mesh geometry={boite(0.25, 3.8, 0.25)} material={MDP.bois()} position={[DPV.porte.reglement[0] - 0.9, 1.9, DPV.porte.reglement[2] + 0.35]} />
			<mesh geometry={boite(0.25, 3.8, 0.25)} material={MDP.bois()} position={[DPV.porte.reglement[0] + 1.3, 1.9, DPV.porte.reglement[2] - 0.45]} />
			{[-1, 1].map((sg) => <group key={sg} position={[sg * 5.6, 7.0, 45.4]}><mesh geometry={boite(0.12, 0.12, 1.0)} material={MV.fer()} position={[0, 1.2, 0.2]} /><LanterneFer s={1.5} t={t} allume={lantAllume} lumiere={nuit ? 70 : 0} /></group>)}
			{/* lanternes des façades (grand-rue, place) */}
			{plan.lanternes.map((L, i) => <group key={i} position={L.p} rotation={[0, L.ry, 0]}>
				<mesh geometry={boite(0.1, 0.1, 0.9)} material={MV.fer()} position={[0, 1.35, 0.45]} />
				<group position={[0, 0, 0.85]}><LanterneFer s={1.0} t={t + i} allume={lantAllume} lumiere={nuit && i % 4 === 0 ? 14 : 0} /></group>
			</group>)}
			{/* mur des disparus */}
			<MurNomsDP a={A_DISP} />
			{bougies > 0 && <BougiesRangees places={placesBougies} t={t} allume={bougies} r={0.12} halo={0.6} />}
			{bougies > 0 && [-4, 4].map((da) => <Point key={da} p={polaire(A_DISP + D(da), 44.2, 1.4)} c="#ffaa50" i={4 * bougies} portee={9} />)}
			{/* feu aux ballons */}
			<FeuBallonsDP p={DPV.feu.foyer} t={t} allume={feu} lumiere={nuit ? 70 : 45} />
			<Panneau tex={texFeu} cle="feu" p={[DPV.feu.panneau[0], 2.6, DPV.feu.panneau[2]]} ry={A_FEU + D(6.5) + Math.PI} w={2.4} h={1.75} />
			<mesh geometry={boite(0.2, 2.0, 0.2)} material={MDP.bois()} position={[DPV.feu.panneau[0], 1.0, DPV.feu.panneau[2]]} />
			{/* immeuble « vue sur mur » */}
			<ImmeubleVueMur t={t} volets={volets} lunette={lunette} />
			{/* cour : marelle */}
			<mesh geometry={memoG("dpv-marelle-g", () => new THREE.PlaneGeometry(1.6, 4.8).rotateX(-Math.PI / 2))} material={memoM("dpv-marelle-m", () => new THREE.MeshStandardMaterial({map: texMarelle(), transparent: true, depthWrite: false, roughness: 0.9}))} position={murLocal(A_COUR, -1.6, 0.03, 4.4)} rotation={[0, A_COUR + Math.PI + 0.3, 0]} />
		</group>
	);
};

// ================================================================ immeuble « vue sur mur »
let LOT_VUE: Plan["lot"] | null = null;
const lotVue = () => {
	if (LOT_VUE) return LOT_VUE;
	const l = new Lot(), V0 = VUE_MUR, mur = MV.mur("#f29e7c"), tr = MV.trim(), W = 2 * V0.X + 0.6, z0 = 0.6, z1 = 7.6, H = V0.plafond + HE;
	const B = (m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => l.box(m, [x, y, z], [sx, sy, sz]);
	const zc = (z0 + z1) / 2, D0 = z1 - z0, F = V0.fenetre;
	B(mur, 0, HREZ / 2, zc, W, HREZ, D0);
	B(mur, 0, V0.plafond + (H - V0.plafond) / 2, zc, W, H - V0.plafond, D0);
	for (const sg of [-1, 1]) B(mur, sg * (V0.X + 0.15), (V0.plancher + V0.plafond) / 2, zc, 0.3, V0.plafond - V0.plancher, D0);
	B(mur, 0, (V0.plancher + V0.plafond) / 2, z1 - 0.15, W, V0.plafond - V0.plancher, 0.3);
	B(mur, -(V0.X + 0.3 + F.w / 2) / 2, (V0.plancher + V0.plafond) / 2, z0 + 0.15, V0.X + 0.3 - F.w / 2, V0.plafond - V0.plancher, 0.3);
	B(mur, (V0.X + 0.3 + F.w / 2) / 2, (V0.plancher + V0.plafond) / 2, z0 + 0.15, V0.X + 0.3 - F.w / 2, V0.plafond - V0.plancher, 0.3);
	B(mur, 0, (V0.plancher + F.y0) / 2, z0 + 0.15, F.w, F.y0 - V0.plancher, 0.3); B(mur, 0, (F.y1 + V0.plafond) / 2, z0 + 0.15, F.w, V0.plafond - F.y1, 0.3);
	// toit à deux pans (faîte le long de x)
	const o = 0.4, yr = H + 2.6, tm = MV.toit("#3f6a9a");
	l.add(tm, poly([V(-W / 2 - o, H, z1 + o), V(W / 2 + o, H, z1 + o), V(W / 2 + o, yr, zc), V(-W / 2 - o, yr, zc)]));
	l.add(tm, poly([V(W / 2 + o, H, z0 - 0.2), V(-W / 2 - o, H, z0 - 0.2), V(-W / 2 - o, yr, zc), V(W / 2 + o, yr, zc)]));
	l.add(mur, poly([V(-W / 2, H, z0), V(-W / 2, H, z1), V(-W / 2, yr, zc)])); l.add(mur, poly([V(W / 2, H, z1), V(W / 2, H, z0), V(W / 2, yr, zc)]));
	// façade côté rue (z 7,6) : porte, fenêtres, enseigne ; côté mur : volets extérieurs qui ne peuvent pas s'ouvrir (coincés à 0,6 du mur)
	B(MV.porte("#2f7f7a"), -1.6, 1.55, z1 + 0.05, 1.3, 3.1, 0.1); B(tr, -1.6, 3.25, z1 + 0.1, 1.7, 0.3, 0.24);
	for (const [x, y] of [[1.6, 1.2], [-1.6, 6.6], [1.6, 6.6], [-1.6, 11.6], [1.6, 11.6]]) {B(tr, x, y + 1, z1 + 0.02, 1.45, 2.15, 0.06); B(FEN[2], x, y + 1, z1 + 0.06, 1.15, 1.85, 0.06); for (const sg of [-1, 1]) B(MV.volet("#3a74c0"), x + sg * 1.06, y + 1, z1 + 0.08, 0.62, 1.95, 0.07);}
	for (const y of [11.6]) {B(tr, 0, y + 1, z0 - 0.02, 1.45, 2.15, 0.06); B(FEN[2], 0, y + 1, z0 - 0.06, 1.15, 1.85, 0.06);}
	B(tr, 0, H - 0.15, z1 + 0.1, W + 0.2, 0.3, 0.3);
	LOT_VUE = l.fusion();
	return LOT_VUE;
};
const ImmeubleVueMur: React.FC<{t: number; volets: number; lunette: boolean}> = ({t, volets, lunette}) => (
	<group position={murLocal(A_VUE, 0, 0, 0)} rotation={[0, A_VUE + Math.PI, 0]}>
		<Maillages lot={lotVue()} />
		<ChambreVueMurDP volets={volets} t={t} lunette={lunette} />
		<Panneau tex={texAgence} cle="agence" p={[1.6, 2.4, 7.72]} w={1.5} h={2.0} cadre={false} />
		<Panneau tex={texAgence} cle="agence" p={[-0.2, 5.0, 7.75]} w={1.2} h={1.6} cadre={false} />
	</group>
);

// ================================================================ lumières (toutes sur `eclAC` : visages de face, flou du fond)
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const dirSol = (az: number, el = 40): V3 => [Math.sin(D(az)) * Math.cos(D(el)) * 40, Math.sin(D(el)) * 40, Math.cos(D(az)) * Math.cos(D(el)) * 40];
const CIEL_JOUR: [number, string][] = [[0, "#2c68d0"], [0.5, "#6ea8ee"], [0.86, "#d4e2f0"], [1, "#e4ece8"]];
/** Brume froide gris-vert : la prairie reste froide quelle que soit l'heure. */
const BRUME_FROIDE = "#a2acaa";
const jour = (az: number, o: P = {}): P => ({amb: "jour", ciel: CIEL_JOUR, brume: [BRUME_FROIDE, 260, 1500], hemi: ["#b8ccff", "#8a947c", 1.4],
	soleil: {c: "#fff0d2", i: 3.8, dir: dirSol(az, 42), ombre: 66} as P["soleil"], face: face("#ffe8d8", 3.4), ombreSoleil: true, etal: {expo: 1.12, balance: "#fffaf2"} as P["etal"], ...o});
const BASE = {
	jour: jour(-35),
	plongee: jour(-35, {brume: [BRUME_FROIDE, 430, 1500], soleil: {c: "#fff0d2", i: 4.0, dir: dirSol(-40, 64), ombre: 74} as P["soleil"], etal: {expo: 1.08, balance: "#fffaf2"} as P["etal"]}),
	porte: jour(180, {soleil: {c: "#fff0d2", i: 3.8, dir: dirSol(200, 40), ombre: 40} as P["soleil"], hemi: ["#b8ccff", "#a89a80", 1.5]}),
	dore: {amb: "crepuscule", ciel: [[0, "#3a5ab0"], [0.45, "#e8a868"], [0.8, "#ffc878"], [1, "#ffe0a8"]], brume: ["#c8b090", 200, 1200], hemi: ["#ffd4a0", "#6a5a40", 1.1],
		soleil: {c: "#ffb460", i: 3.4, dir: dirSol(160, 12), ombre: 60}, face: face("#ffd8b0", 3.0), ombreSoleil: true, etal: {expo: 1.16, balance: "#fff0dc"}} as P,
	crepuscule: {amb: "crepuscule", ciel: [[0, "#1e2a6a"], [0.45, "#7a5a9a"], [0.78, "#e88a7a"], [1, "#ffb88a"]], brume: ["#8a8aa0", 200, 1100], hemi: ["#c8a8d8", "#3a3448", 0.9],
		soleil: {c: "#ff9a6a", i: 2.2, dir: dirSol(150, 6), ombre: 60}, face: face("#ffd0c0", 2.8), etal: {expo: 1.2}} as P,
	nuit: {amb: "nuit", ciel: [[0, "#030a36"], [0.5, "#0c2078"], [0.85, "#1a34a0"], [1, "#2a3e9a"]], brume: ["#28345e", 180, 900], hemi: ["#7a88d8", "#1a2048", 0.6],
		soleil: {c: "#b8c4ff", i: 2.0, dir: [8, 22, 34], ombre: 50}, face: face("#d8dcff", 2.6), etal: {expo: 1.08}} as P,
	interieur: {amb: "salle", ciel: CIEL_JOUR, brume: [BRUME_FROIDE, 260, 1500], hemi: ["#fff0dc", "#8a7058", 1.0], soleil: {c: "#fff0d2", i: 1.2, dir: dirSol(-35, 42), ombre: 20}, face: face("#ffe8d8", 2.8), etal: {expo: 1.2, balance: "#fffaf2"}} as P,
};
export const ECL_DPV = {
	/** Ville en plein jour : soleil chaud mi-haut (azimut −35°), ciel bleu, brume froide gris-vert au loin. */
	jour: eclAC(BASE.jour),
	/** Jour, soleil à l'azimut `az` (0 = vers +z, 90 = vers +x) : le placer du côté de la caméra. */
	jourSol: (az: number, el = 42): P => eclAC(jour(az, {soleil: {c: "#fff0d2", i: 3.8, dir: dirSol(az, el), ombre: 66} as P["soleil"]})),
	/** Plongée de très haut (caméra y 150-400) : brume repoussée (la ville reste nette), ombres sur toute la ville, sans flou. */
	plongee: eclAC(BASE.plongee, {flouFond: 0}),
	/** Mur et porte vus depuis la ville (contre-plongée vers +z) : soleil derrière la caméra, face intérieure de la porte éclairée. */
	porte: eclAC(BASE.porte),
	/** Souvenir, six ans plus tôt : heure dorée, soleil bas derrière la ville (+z… vers −z), liseré orange. */
	dore: eclAC(BASE.dore, {contre: {c: "#ffb060"}}),
	/** Crépuscule (les oiseaux reviennent) : ciel lavande et rose, soleil rasant. */
	crepuscule: eclAC(BASE.crepuscule, {contre: {c: "#ffa080"}}),
	/** Nuit : lune bleue, lanternes chaudes (allumées par `nuit` de VilleDP), prairie bleu-gris. */
	nuit: eclAC(BASE.nuit, {contre: {c: "#a8c0ff"}}),
	/** Nuit vue de la ville vers la porte (+z) : lune derrière la caméra, face intérieure de la porte lisible. */
	porteNuit: eclAC({...BASE.nuit, soleil: {c: "#b8c4ff", i: 2.4, dir: [-10, 26, -30], ombre: 40}} as P, {contre: {c: "#ffc080"}}),
	/** Mur des disparus : fin d'après-midi douce + chaleur des bougies (source au pied du mur). */
	disparus: eclAC(jour(150, {soleil: {c: "#ffe0b8", i: 2.4, dir: dirSol(150, 24), ombre: 30} as P["soleil"], etal: {expo: 1.1}}), {source: {p: polaire(A_DISP, 44, 1.2), c: "#ffb060", i: 5, portee: 8}}),
	/** Feu aux ballons de jour (flammes + soleil) et de nuit. */
	feu: eclAC(jour(-150), {source: {p: polaire(A_FEU, 40.2, 2.5), c: "#ff9040", i: 20, portee: 14}}),
	feuNuit: eclAC(BASE.nuit, {contre: {c: "#ff9a50"}, source: {p: polaire(A_FEU, 40.2, 2.5), c: "#ff9040", i: 30, portee: 16}}),
	/** Chambre « vue sur mur » (dedans, fenêtre face au mur : peu de jour, plafonnier). */
	chambre: eclAC(BASE.interieur, {flouFond: 3}),
};
