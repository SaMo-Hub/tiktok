// « La boule à neige » (v06-v08, ville-absurde, 18/12/2026) : la ville miniature enfermée dans une VRAIE boule à neige (le jouet :
// sphère de verre sur un socle en bois tourné) posée sur une commode d'un salon géant de Noël. Un seul monde, à l'échelle de la ville
// (Léo = 5,2 unités) : la boule fait 110 de rayon, le salon est construit à 18 unités par centimètre (`BOULE.ECH`) autour d'elle.
// La caméra passe donc de dehors à dedans sans coupe (plan 0b). Repère local : origine `BOULE.O` (monde) = centre du sol de la ville ;
// le centre de la sphère est en `BOULE.C` ; la boule « regarde » le salon vers +z (la cheminée est en face, à z ≈ +8 000).
//  - `LieuBoule` : l'ensemble (salon + boule). La boule (socle, ville, neige, verre, main, `children` = personnages dans le repère de la
//    ville) peut être soulevée et secouée (`pose`), le salon reste en place.
//  - `VilleBoule` : petite ville d'hiver ronde (place au grand sapin, église et horloge `heure`, mairie, boulangerie, maison de Léo,
//    deux anneaux de maisons, avenue vers l'avant, congère contre le verre) — briques de « La montagne de cadeaux ».
//  - `VerreBoule` : la sphère de verre. Dehors : loupe d'eau (réfraction de la ville), reflets du salon (cube de reflets), reflet de la
//    fenêtre et de la lampe, liseré. Dedans : salon flou (`flouSalon`), deux reflets en arc qui suivent la courbure, voile aux angles
//    rasants. `fissure` 0…1 au sommet (fente « boîte aux lettres » + éclats lumineux), vue de dedans et de dehors.
//  - `NeigeBoule` : flocons en suspension, `tempete` 0…1 (tourbillon dense), flocons qui glissent sur le verre.
//  - `SalonGeant` : commode, napperon, feutre, sapin illuminé (`sapin` 0…1), guirlandes, fenêtre de nuit enneigée, cheminée en brique
//    et son feu (`feu` 0…1), chaussettes, tapis épais, lampadaire (`lampe` 0…1).
// Lumière : `ECL_BOULE.dehors | dehorsProche | dehorsNuit | dedans | dedansNuit | dedansTempete`. Pièges : voir l'en-tête de TestBoule.tsx.
import React, {useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {ADDITIF, Lot, Maillages, Point, Reverbere, boite, cylindre} from "./Archi4";
import {alea, halo, nuance, toile} from "./Tex4";
import {bois2, Jeu, matJeu, matLumi, matUni, normale} from "./Mat4";
import {Feu5} from "./FX5";
import {AMP, COURONNE, DecoH, Fleche, GrandSapin, Guirlandes, Inst, LANTERNE, MATS, MaiH, NOEUD_COUR, SAPIN_GEO, STALAC, ajouteMaisonH, matCouronne, matInst, pave} from "./LieuMontagne";

const rad = THREE.MathUtils.degToRad;
type P = Partial<Eclairage4Props>;

// ================================================================ repères
const ECH = 18, R = 110, CY = 55, COL = -11, BASE = COL - 90, SOL = BASE - 85 * ECH;
/** Point du salon donné en centimètres (x vers la droite de la commode, y depuis le plancher, z vers la cheminée), en unités locales. */
export const cm = (x: number, y: number, z: number): V3 => [x * ECH, SOL + y * ECH, z * ECH];
/** Repères (coordonnées LOCALES ; origine monde `O`). Ville : sol à y = 0, avant vers +z. Salon : voir `cm`. */
export const BOULE = {
	O: [60000, 0, 0] as V3,
	/** rayon de la sphère, centre, bas du verre (col), rayon du col, unités par centimètre du salon */
	R, C: [0, CY, 0] as V3, col: COL, rCol: Math.sqrt(R * R - (COL - CY) ** 2), ECH,
	/** dessous du socle = dessus de la commode ; plancher du salon */ base: BASE, sol: SOL,
	/** sommet intérieur du verre (fissure) */ sommet: [0, CY + R, 0] as V3,
	// ---- la ville (rayon utile ~85 ; au-delà de 92, on est dans la congère contre le verre)
	place: [0, 0, 8] as V3, sapin: [0, 0, 2] as V3, hSapin: 22,
	/** église : nef (porte vers +z) et clocher devant ; horloge sur la face avant du clocher (y 26) */
	eglise: [-26, 0, -56] as V3, clocher: [-26, 0, -37] as V3, horloge: [-26, 26, -31.85] as V3,
	mairie: [36, 0, -44] as V3, boulangerie: [-52, 0, 6] as V3, maisonLeo: [52, 0, 12] as V3,
	/** avenue de la place vers l'avant (x = 0, z 30 → 90) ; trottoirs à x ±8 */ avenue: [0, 0, 60] as V3,
	/** bancs, statue : emplacements libres de la place */ libres: [[-12, 0, 20], [12, 0, 20], [-17, 0, -6], [17, 0, -6]] as V3[],
	// ---- le salon
	commode: cm(0, 0, -14), napperon: [0, BASE, 0] as V3, feutre: cm(19, 85, 4),
	sapinSalon: cm(-128, 0, 14), fenetre: cm(130, 160, -42), lampe: cm(88, 152, -18),
	cheminee: cm(0, 0, 460), foyer: cm(0, 40, 440), tapis: cm(0, 0, 170),
	/** point du tapis juste au pied de la commode (la lettre s'y pose, plan 17b) */ piedCommode: cm(6, 2.5, 26),
};
/** Hauteur de la sphère au rayon horizontal r (haut du verre). */
export const hautVerre = (r: number) => CY + Math.sqrt(Math.max(0, R * R - r * r));
/** Point sur le verre (repère local) à la latitude `lat` (° au-dessus de l'équateur) et longitude `lon` (° depuis +z vers +x), à `d` du verre (+ = dehors). */
export const surSphere = (lat: number, lon: number, d = 0): V3 => {
	const a = rad(lat), b = rad(lon), r = R + d;
	return [Math.cos(a) * Math.sin(b) * r, CY + Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r];
};

// ================================================================ matières
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const toileC = (w: number, h: number) => {const c = document.createElement("canvas"); c.width = w; c.height = h; return c;};
const jeuC = (cle: string, W: number, H: number, dessin: (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, r: () => number) => void, force = 3): Jeu => {
	const k = "jb-" + cle; const old = JEUX.get(k); if (old) return old;
	const a = toileC(W, H), b = toileC(W, H), h = b.getContext("2d")!; h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
	dessin(a.getContext("2d")!, h, alea(cle.length * 131 + 7));
	const j = {couleur: a, relief: normale(b, force)}; JEUX.set(k, j); return j;
};
const JEUX = new Map<string, Jeu>();
/** Briques rouges usées, joints clairs creux. Tuile = 4 briques × 12 rangs. */
const jeuBrique = () => jeuC("brique", 1024, 1024, (c, h, r) => {
	c.fillStyle = "#cfc2ae"; c.fillRect(0, 0, 1024, 1024); h.fillStyle = "#303030"; h.fillRect(0, 0, 1024, 1024);
	const rangs = 12, bw = 256, bh = 1024 / rangs, j = 10;
	for (let y = 0; y < rangs; y++) for (let x = -1; x < 5; x++) {
		const ox = (y % 2) * bw / 2, px = x * bw + ox + j / 2, py = y * bh + j / 2, w = bw - j, hh = bh - j;
		const t = ["#9a3e2a", "#8a3424", "#a8492e", "#7c2e22", "#b0563a", "#94402c", "#6e2a20"][Math.floor(r() * 7)];
		c.fillStyle = t; c.fillRect(px, py, w, hh);
		for (let i = 0; i < 90; i++) {c.fillStyle = r() < 0.5 ? `rgba(255,220,190,${0.08 * r()})` : `rgba(20,5,0,${0.16 * r()})`; c.fillRect(px + r() * w, py + r() * hh, 2 + r() * 6, 2 + r() * 4);}
		if (r() < 0.25) {c.fillStyle = "rgba(20,10,5,0.25)"; c.fillRect(px, py, w, hh * 0.3 * r());}
		for (let k = 0; k <= 4; k++) {const v = 120 + 110 * Math.sqrt(k / 4); h.fillStyle = `rgb(${v},${v},${v})`; h.fillRect(px + k, py + k, w - 2 * k, hh - 2 * k);}
	}
}, 4);
/** Papier peint crème à rayures et petits brins dorés. */
const texPapier = () => toile("boule-papier", 512, 512, (g) => {
	g.fillStyle = "#2a4434"; g.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 128) {g.fillStyle = "#26402f"; g.fillRect(x + 40, 0, 48, 512); g.fillStyle = "#8a7440"; g.fillRect(x + 38, 0, 2, 512); g.fillRect(x + 87, 0, 2, 512);}
	const r = alea(77);
	for (let x = 0; x < 512; x += 128) for (let y = 0; y < 512; y += 96) {
		const cx = x + 64, cy = y + 48 + ((x / 128) % 2) * 48;
		g.fillStyle = "#b89a52"; for (let k = 0; k < 4; k++) {const a = (k / 4) * Math.PI * 2 + 0.785; g.beginPath(); g.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 5, 3, a, 0, 7); g.fill();}
		g.fillStyle = "#c83a30"; g.beginPath(); g.arc(cx, cy, 2.5, 0, 7); g.fill();
	}
	for (let i = 0; i < 3000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "80,60,30"},0.04)`; g.fillRect(r() * 512, r() * 512, 2, 2);}
}, [1, 1]);
/** Tapis épais : champ rouge profond, médaillon, bordures crème et vert sapin, fibres. */
const texTapis = () => toile("boule-tapis", 1024, 1024, (g) => {
	const r = alea(91);
	g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 1024, 1024);
	g.fillStyle = "#2a4a32"; g.fillRect(40, 40, 944, 944);
	g.fillStyle = "#e8dcc0"; g.fillRect(70, 70, 884, 884);
	g.fillStyle = "#8a1e22"; g.fillRect(100, 100, 824, 824);
	// frise de losanges dans la bordure crème
	g.fillStyle = "#8a1e22"; for (let i = 0; i < 26; i++) for (const [x, y, hz] of [[85 + i * 34, 85, 1], [85 + i * 34, 939, 1], [85, 85 + i * 34, 0], [939, 85 + i * 34, 0]] as [number, number, number][]) {g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.fill(); void hz;}
	// médaillon
	g.save(); g.translate(512, 512);
	for (const [s, c] of [[300, "#2a4a32"], [270, "#e2b45a"], [240, "#6a1418"], [150, "#e8dcc0"], [120, "#2a4a32"], [60, "#e2b45a"]] as [number, string][]) {g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) {const a = (i / 16) * Math.PI * 2, rr = i % 2 ? s * 0.78 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8);} g.fill();}
	g.restore();
	// coins
	for (const [x, y] of [[100, 100], [924, 100], [100, 924], [924, 924]]) {g.fillStyle = "#2a4a32"; g.beginPath(); g.arc(x, y, 110, 0, 7); g.fill(); g.fillStyle = "#e2b45a"; g.beginPath(); g.arc(x, y, 70, 0, 7); g.fill();}
	// fibres
	for (let i = 0; i < 26000; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,240,220,${0.05 + 0.06 * r()})` : `rgba(30,5,5,${0.08 + 0.1 * r()})`; g.fillRect(r() * 1024, r() * 1024, 2, 2 + r() * 3);}
});
/** Vue de nuit enneigée par la fenêtre (jardin, sapins, lune, flocons). */
const texNuit = () => toile("boule-nuit", 512, 640, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "#0c1640"); d.addColorStop(0.62, "#28407e"); d.addColorStop(1, "#90a6d6"); g.fillStyle = d; g.fillRect(0, 0, 512, 640);
	const r = alea(404);
	g.fillStyle = "#f6f2e0"; g.beginPath(); g.arc(150, 130, 40, 0, 7); g.fill(); g.fillStyle = "rgba(240,240,255,0.12)"; g.beginPath(); g.arc(150, 130, 92, 0, 7); g.fill();
	for (let i = 0; i < 80; i++) {g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 512, r() * 300, 2, 2);}
	g.fillStyle = "#c8d4ec"; g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 500 - Math.sin(x * 0.012 + 2) * 36); g.lineTo(512, 640); g.lineTo(0, 640); g.fill();
	for (let i = 0; i < 12; i++) {const x = r() * 512, y = 470 + r() * 80, h = 50 + r() * 80; g.fillStyle = "#1c3636"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.33, y); g.lineTo(x + h * 0.33, y); g.fill(); g.fillStyle = "#e8eef8"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.11, y - h * 0.62); g.lineTo(x + h * 0.11, y - h * 0.62); g.fill();}
	for (let i = 0; i < 300; i++) {g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(r() * 512, r() * 640, 1 + r() * 2.6, 0, 7); g.fill();}
});
/** Napperon en dentelle (alpha). */
const texNapperon = () => toile("boule-napperon", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); g.translate(256, 256);
	g.fillStyle = "#f6f0e4"; g.beginPath(); for (let i = 0; i <= 48; i++) {const a = (i / 48) * Math.PI * 2, rr = 250 - (i % 2) * 16; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);} g.fill();
	g.globalCompositeOperation = "destination-out";
	for (let k = 0; k < 3; k++) {const rr = 120 + k * 42, n = 14 + k * 8; for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2 + k * 0.2; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 9 + k * 2, 0, 7); g.fill();}}
	for (let i = 0; i < 24; i++) {const a = (i / 24) * Math.PI * 2; g.beginPath(); g.ellipse(Math.cos(a) * 225, Math.sin(a) * 225, 7, 4, a, 0, 7); g.fill();}
}, undefined);
const bois = (c: string, tuile = 60) => matJeu(`boule-bois-${c}`, bois2(`boule-bois-${c}`, c, 5, 512, false), tuile * ECH, {rug: 0.55});

// ================================================================ la ville miniature
/** Cadran de l'horloge du clocher (aiguilles à part). */
const texCadran = () => toile("boule-cadran", 512, 512, (g) => {
	g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = "#2a1e14"; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
	g.fillStyle = "#2a1e14"; g.font = '700 58px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	const rom = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.fillText(rom[i], 256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180);}
	for (let i = 0; i < 60; i++) {const a = (i / 60) * Math.PI * 2; g.fillRect(256 + Math.sin(a) * 226 - 2, 256 - Math.cos(a) * 226 - 2, 4, 4);}
});
/** Horloge : cadran + aiguilles. `heure` décimale (18 + 1/60 = 18 h 01). Repère : face vers +z. */
export const HorlogeBoule: React.FC<{p: V3; ry?: number; r?: number; heure: number}> = ({p, ry = 0, r = 3, heure}) => {
	const h = ((heure % 12) / 12) * Math.PI * 2, m = (heure % 1) * Math.PI * 2, noir = matUni("#1e1610", 0.5, 0.3);
	return (<group position={p} rotation={[0, ry, 0]}>
		<mesh material={matUni("#8a6a2a", 0.4, 0.5)} position={[0, 0, -0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 1.1, r * 1.1, 0.24, 40]} /></mesh>
		<mesh position={[0, 0, 0.02]}><circleGeometry args={[r, 48]} /><meshStandardMaterial map={texCadran()} roughness={0.6} /></mesh>
		<group rotation={[0, 0, -h]} position={[0, 0, 0.08]}><mesh material={noir} position={[0, r * 0.25, 0]}><boxGeometry args={[r * 0.09, r * 0.58, 0.06]} /></mesh></group>
		<group rotation={[0, 0, -m]} position={[0, 0, 0.14]}><mesh material={noir} position={[0, r * 0.36, 0]}><boxGeometry args={[r * 0.055, r * 0.82, 0.06]} /></mesh></group>
		<mesh material={matUni("#e2b443", 0.35, 0.5)} position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 0.07, r * 0.07, 0.08, 12]} /></mesh>
	</group>);
};
const texEnseigne = () => toile("boule-enseigne", 1024, 256, (g) => {
	g.fillStyle = "#6e1620"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#e2b443"; g.lineWidth = 12; g.strokeRect(12, 12, 1000, 232);
	g.fillStyle = "#f2c64a"; g.font = '900 130px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BOULANGERIE", 512, 136);
});
const texMairie = () => toile("boule-mairie", 1024, 256, (g) => {g.fillStyle = "#efe6d2"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#2a2a3a"; g.font = '700 150px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAIRIE", 512, 136);});
/** Point d'une façade de maison (même repère que `ajouteMaisonH` : x le long de la façade, z vers l'avant). */
const surMaison = (m: {x: number; z: number; ry: number}, x: number, y: number, z: number): V3 => {const c = Math.cos(m.ry), s = Math.sin(m.ry); return [m.x + x * c + z * s, y, m.z - x * s + z * c];};
const MAIRIE = {x: BOULE.mairie[0], z: BOULE.mairie[2], ry: -0.6}, BOUL = {x: BOULE.boulangerie[0], z: BOULE.boulangerie[2], ry: Math.PI / 2};

type VilleB = {lots: {m: THREE.Material; g: THREE.BufferGeometry}[]; D: DecoH; foret: {p: V3; s: number; ry: number}[]; guirl: {pts: V3[]; c: string[]}[]; sol: THREE.BufferGeometry};
const construireVilleBoule = (M: Record<string, THREE.Material>): VilleB => {
	const l = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []}, r = alea(4404);
	const pris: [number, number, number][] = [];
	const pose = (m: MaiH, ray: number) => {ajouteMaisonH(l, m, M, D); pris.push([m.x, m.z, ray]);};
	const libre = (x: number, z: number, ray: number) => pris.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + ray);
	// église : nef (porte vers +z), clocher devant
	{
		const [ex, , ez] = BOULE.eglise, [cx, , cz] = BOULE.clocher;
		ajouteMaisonH(l, {x: ex, z: ez, ry: 0, w: 16, d: 28, et: 3, seed: 77, pierre: true, guirlande: false, cheminee: false, allume: 0.3, couronne: false}, M, D);
		pris.push([ex, ez, 16]);
		l.add(M.pierreC, boite(10, 38, 10), [cx, 19, cz]); l.add(M.soubas, boite(10.6, 1.2, 10.6), [cx, 0.6, cz]);
		for (const [dx, dz, ry] of [[5.05, 0, 1], [-5.05, 0, 1], [0, 5.05, 0], [0, -5.05, 0]] as [number, number, number][]) {
			l.add(M.vitre, boite(ry ? 0.2 : 2.6, 5, ry ? 2.6 : 0.2), [cx + dx, 32, cz + dz]);
			l.add(M.neigeToit, pave(ry ? 0.8 : 3.4, 0.4, ry ? 3.4 : 0.8, 0.15), [cx + dx * 1.04, 29.4, cz + dz * 1.04]);
		}
		l.add(M.cadreB, boite(4.4, 7.5, 0.4), [cx, 3.75, cz + 5.1]);
		l.add(M.neigeToit, pave(10.8, 0.6, 10.8, 0.25), [cx, 38.2, cz]);
		pris.push([cx, cz, 7]);
	}
	pose({x: MAIRIE.x, z: MAIRIE.z, ry: MAIRIE.ry, w: 22, d: 12, et: 3, seed: 1789, pierre: true, porte: "porteB", volet: "voletB", guirlande: true, couronne: true, allume: 0.4, cheminee: true}, 13);
	pose({x: BOUL.x, z: BOUL.z, ry: BOUL.ry, w: 14, d: 10, et: 2, seed: 515, mur: 6, porte: "porteR", guirlande: true, allume: 0.8, cheminee: true}, 9);
	pose({x: BOULE.maisonLeo[0], z: BOULE.maisonLeo[2], ry: -Math.PI / 2, w: 13, d: 10, et: 2, seed: 4012, colomb: true, mur: 1, porte: "porteV", volet: "voletV", couronne: true, guirlande: true, allume: 0.7, cheminee: true}, 9);
	// deux anneaux de maisons tournées vers la place ; l'avant (±32° autour de +z) reste ouvert (avenue, vue depuis le salon)
	for (const [rr, et] of [[60, 3], [79, 2]] as [number, number][]) {
		const n = Math.floor((2 * Math.PI * rr) / 15.5);
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2 + (rr === 79 ? 0.12 : 0), x = Math.sin(a) * rr, z = Math.cos(a) * rr;
			const av = Math.abs(Math.atan2(x, z));
			if (av < rad(rr === 79 ? 24 : 34)) continue;
			const w = 11 + Math.floor(r() * 3) * 1.2, d = 9;
			if (!libre(x, z, 8.5)) continue;
			pose({x, z, ry: Math.atan2(-x, -z) + (r() - 0.5) * 0.1, w, d, et: rr === 79 ? 2 : 2 + (r() < 0.4 ? 1 : 0), seed: Math.floor(r() * 99999), colomb: r() < 0.6, pierre: r() < 0.2, guirlande: r() < 0.6, allume: 0.5}, 8.5);
		}
	}
	// rues de neige tassée : avenue vers l'avant, anneau autour de la place, place pavée
	const ruban = (x0: number, z0: number, x1: number, z1: number, w: number) => {const L = Math.hypot(x1 - x0, z1 - z0); l.add(M.rue, boite(w, 0.06, L), [(x0 + x1) / 2, 0.03, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0]);};
	ruban(0, 32, 0, 93, 14);
	{const n = 40, R0 = 37; for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; ruban(Math.sin(a) * R0, Math.cos(a) * R0, Math.sin(b) * R0, Math.cos(b) * R0, 9);}}
	l.add(M.place, cylindre(31, 31, 0.1, 48), [BOULE.place[0], 0.05, BOULE.place[2] - 4]);
	// petits sapins : au bord du verre et le long de l'avenue
	const foret: {p: V3; s: number; ry: number}[] = [];
	for (let i = 0; i < 260 && foret.length < 70; i++) {
		const a = r() * Math.PI * 2, d = 66 + r() * 25, x = Math.sin(a) * d, z = Math.cos(a) * d;
		if (Math.abs(x) < 10 && z > 0) continue;
		if (!libre(x, z, 2.5) || foret.some((f) => Math.hypot(f.p[0] - x, f.p[2] - z) < 4.5)) continue;
		foret.push({p: [x, 0, z], s: 2.8 + r() * 3.2, ry: r() * 6});
	}
	// guirlandes en travers de l'avenue et autour de la place
	const guirl: {pts: V3[]; c: string[]}[] = [];
	const chaine = (a: V3, b: V3, sag: number) => {const pts: V3[] = [], c: string[] = []; const N = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.8); for (let i = 0; i <= N; i++) {const u = i / N; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u]); c.push(AMP[Math.floor(r() * AMP.length)]);} guirl.push({pts, c});};
	for (const z of [46, 60, 74]) chaine([-8, 10, z], [8, 10, z], 1.4);
	const RV = BOULE_REV;
	for (let i = 0; i < RV.length; i++) {const a = RV[i], b = RV[(i + 1) % RV.length]; chaine([a[0], 7.6, a[2]], [b[0], 7.6, b[2]], 2.2);}
	// sol : disque plan (UV monde) + jupe qui suit le verre jusqu'au col
	const sol = new THREE.CircleGeometry(Math.sqrt(R * R - CY * CY) - 0.4, 96); sol.rotateX(-Math.PI / 2);
	{const uv = sol.getAttribute("uv") as THREE.BufferAttribute, p = sol.getAttribute("position"); for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));}
	return {lots: l.fusion(), D, foret, guirl, sol};
};
const BOULE_REV: V3[] = [[-20, 0, 22], [20, 0, 22], [24, 0, -14], [-24, 0, -14]];

export type PropsVilleBoule = {t: number; heure?: number;
	/** sans le grand sapin (gros plans de la place) */ sapin?: boolean;
	/** lumières des réverbères (0 = éteints, nuit noire) */ reverberes?: number};
/** La ville miniature (repère : sol à y = 0, centre de la place à `BOULE.place`). */
export const VilleBoule: React.FC<PropsVilleBoule> = ({t, heure = 17.9, sapin = true, reverberes = 1}) => {
	const M = useMemo(MATS, []);
	const V = useMemo(() => construireVilleBoule(M), [M]);
	const jupe = useMemo(() => {
		// de r = 95 (sol) jusqu'au col (r 88, y −11), en suivant la sphère d'un peu plus près
		const pts: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) {const y = -i * (Math.abs(COL) / 12); pts.push(new THREE.Vector2(Math.sqrt(R * R - (y - CY) ** 2) - 0.5, y));}
		return new THREE.LatheGeometry(pts, 96);
	}, []);
	return (<group>
		<mesh geometry={V.sol} material={M.neige} receiveShadow />
		<mesh geometry={jupe} material={matUni("#dfe6ee", 0.95, 0, 0, true)} />
		{/* congère tout autour, contre le verre : le bord du monde */}
		<mesh material={M.neigeToit} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]} receiveShadow><torusGeometry args={[93.2, 3.4, 12, 120]} /></mesh>
		<Maillages lot={V.lots} />
		{sapin && <GrandSapin p={BOULE.sapin} h={BOULE.hSapin} t={t} />}
		<Inst geo={COURONNE} mat={matCouronne()} items={useMemo(() => V.D.couronnes.map(([p, ry]) => ({p, s: 1, ry})), [V])} />
		<Inst geo={NOEUD_COUR} mat={matUni("#c8202a", 0.5)} items={useMemo(() => V.D.couronnes.map(([p, ry]) => ({p: [p[0], p[1] + 0.62, p[2]] as V3, s: 1, ry})), [V])} />
		<Inst geo={STALAC} mat={M.glace} items={useMemo(() => V.D.stalactites.map(([p, l]) => ({p, s: [1, l, 1] as V3})), [V])} ombre={false} />
		<Inst geo={LANTERNE} mat={matLumi("#ffd890", 1.4)} items={useMemo(() => V.D.lanternes.map((p) => ({p, s: 1})), [V])} ombre={false} />
		<Guirlandes g={V.guirl} amp={V.D.ampoules} />
		<Inst geo={SAPIN_GEO} mat={matInst("foret", () => new THREE.MeshStandardMaterial({color: "#2a4a3a", roughness: 0.95}))} items={V.foret} />
		<Inst geo={SAPIN_GEO} mat={matInst("foret-neige", () => new THREE.MeshStandardMaterial({color: "#eef3f8", roughness: 0.9}))} items={useMemo(() => V.foret.map((f) => ({p: [f.p[0], f.p[1] + 0.25 * f.s, f.p[2]] as V3, s: [f.s * 0.78, f.s * 0.62, f.s * 0.78] as V3, ry: f.ry})), [V])} />
		{/* clocher : flèche, horloge ; mairie : plaque ; boulangerie : enseigne */}
		<Fleche p={[BOULE.clocher[0], 38.4, BOULE.clocher[2]]} />
		<HorlogeBoule p={BOULE.horloge} heure={heure} r={3} />
		<mesh position={surMaison(MAIRIE, 0, 6.8, 6.12)} rotation={[0, MAIRIE.ry, 0]}><planeGeometry args={[7, 1.75]} /><meshStandardMaterial map={texMairie()} roughness={0.6} /></mesh>
		<group position={surMaison(BOUL, 0, 6.85, 5.4)} rotation={[0, BOUL.ry, 0]}>
			<mesh castShadow><boxGeometry args={[9, 2.2, 0.3]} /><meshStandardMaterial attach="material-0" color="#4a0e14" /><meshStandardMaterial attach="material-1" color="#4a0e14" /><meshStandardMaterial attach="material-2" color="#f2f4f8" /><meshStandardMaterial attach="material-3" color="#4a0e14" /><meshStandardMaterial attach="material-4" map={texEnseigne()} roughness={0.55} /><meshStandardMaterial attach="material-5" map={texEnseigne()} roughness={0.55} /></mesh>
			<mesh geometry={pave(9.1, 0.4, 0.5, 0.18)} material={matUni("#eef3f8", 0.9)} position={[0, 1.25, 0]} />
		</group>
		{/* réverbères de la place (lumière) et de l'avenue (sans) */}
		{BOULE_REV.map((q, i) => <Reverbere key={i} p={q} t={t} i={14 * reverberes} portee={16} />)}
		{[[-8.5, 0, 52], [8.5, 0, 52], [-8.5, 0, 76], [8.5, 0, 76]].map((q, i) => <Reverbere key={`a${i}`} p={q as V3} t={t} i={6 * reverberes} portee={10} />)}
	</group>);
};

// ================================================================ le socle en bois tourné
const texBoisTourne = () => {
	const t = new THREE.CanvasTexture(bois2("boule-socle", "#4a2614", 7, 512, true).couleur); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/** Socle : bois sombre verni tourné (gorge, bourrelet, pied évasé), bague de laiton au col, petite plaque de laiton devant. */
export const SocleBoule: React.FC = () => {
	const geo = useMemo(() => {
		const P: [number, number][] = [[0, BASE], [104, BASE], [106.5, BASE + 2], [106.5, BASE + 8], [103, BASE + 11], [99, BASE + 14], [98, BASE + 19], [101, BASE + 26],
			[103.5, BASE + 36], [102, BASE + 48], [97, BASE + 57], [94, BASE + 61], [95.5, BASE + 66], [95.5, BASE + 72], [93, BASE + 76], [91.5, BASE + 82], [91.5, COL + 1.5], [89.5, COL + 2.6], [86.5, COL + 2.6]];
		return new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 128);
	}, []);
	const mat = useMemo(() => new THREE.MeshPhysicalMaterial({map: texBoisTourne(), color: "#a87858", roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.18}), []);
	const laiton = matUni("#d2a548", 0.28, 0.85);
	return (<group>
		<mesh geometry={geo} material={mat} castShadow receiveShadow />
		<mesh material={laiton} position={[0, COL + 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[89.6, 1.3, 10, 128]} /></mesh>
		<mesh material={laiton} position={[0, BASE + 30, 102.4]} rotation={[rad(-8), 0, 0]} castShadow><boxGeometry args={[34, 12, 0.8]} /></mesh>
		<mesh material={matUni("#8a6a2a", 0.4, 0.6)} position={[0, BASE + 30, 102.85]} rotation={[rad(-8), 0, 0]}><boxGeometry args={[30, 8, 0.2]} /></mesh>
		{/* feutrine sous le socle */}
		<mesh material={matUni("#2a3a2a", 1)} position={[0, BASE + 0.2, 0]}><cylinderGeometry args={[103, 103, 0.4, 64]} /></mesh>
	</group>);
};

// ================================================================ la neige en suspension
const texFloconB = () => toile("boule-flocon", 64, 64, (g) => {const d = g.createRadialGradient(32, 32, 0, 32, 32, 30); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.6, "rgba(255,255,255,0.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);});
export type PropsNeigeBoule = {t: number; tempete?: number; n?: number; nTempete?: number; taille?: number; glisse?: number;
	/** distance minimale à l'objectif (aucun flocon flou devant un visage) */ vide?: number};
/** Flocons dans la boule (repère de la ville). Calme : chute lente et dérive ; `tempete` 0…1 : tourbillon dense qui monte et
 *  descend ; `glisse` flocons qui glissent sur la face intérieure du verre. Taille agrandie automatiquement quand la caméra est
 *  dehors (sinon invisibles de loin). */
export const NeigeBoule: React.FC<PropsNeigeBoule> = ({t, tempete = 0, n = 700, nTempete = 9000, taille = 0.42, glisse = 260, vide = 4}) => {
	const ref = useRef<THREE.Points>(null);
	const base = useMemo(() => {const r = alea(8181); return Array.from({length: n + nTempete + glisse}, () => [r(), r(), r(), 0.5 + r(), r() * 6.283]);}, [n, nTempete, glisse]);
	const geo = useMemo(() => {const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(base.length * 3), 3)); return g;}, [base]);
	const mat = useMemo(() => new THREE.PointsMaterial({map: texFloconB(), size: taille, sizeAttenuation: true, alphaTest: 0.35, color: "#ffffff", fog: false}), []);
	const cam = useThree().camera;
	const loc = new THREE.Vector3(), inv = new THREE.Matrix4();
	const maj = () => {
		const me = ref.current; if (!me) return;
		me.updateWorldMatrix(true, false); inv.copy(me.matrixWorld).invert(); loc.copy(cam.position).applyMatrix4(inv);
		const dc = Math.hypot(loc.x, loc.y - CY, loc.z), dehors = dc > R;
		mat.size = dehors ? Math.max(taille, dc * 0.0013) : taille * (1 + 0.5 * Math.min(1, tempete));
		const k = Math.max(0, Math.min(1, tempete)), pos = geo.getAttribute("position") as THREE.BufferAttribute, a = pos.array as Float32Array;
		const Ymax = CY + R * 0.93, H = Ymax - 0.6;
		let j = 0;
		const met = (x: number, y: number, z: number) => {if (!dehors && Math.hypot(x - loc.x, y - loc.y, z - loc.z) < vide) return; a[j++] = x; a[j++] = y; a[j++] = z;};
		const rh = (y: number) => Math.sqrt(Math.max(0, R * R - (y - CY) ** 2)) - 1.5;
		const tempeteP = (u1: number, u2: number, u3: number, v: number, ph: number): [number, number, number] => {
			const rf = 0.25 + 0.72 * Math.sqrt(u1), w = (0.9 + 1.6 * (1 - rf)) * (u3 < 0.85 ? 1 : -0.6);
			const y = Math.max(1, Math.min(Ymax, 4 + u2 * (H - 4) + Math.sin(t * (1.3 + v) + ph) * 22 + Math.sin(t * 3.1 + ph * 2) * 6));
			const ang = ph + t * w * 1.6, rr = rf * rh(y);
			return [Math.sin(ang) * rr, y, Math.cos(ang) * rr];
		};
		for (let i = 0; i < n; i++) {
			const [u1, u2, u3, v, ph] = base[i];
			let y = Ymax - (((t * 2.6 * v + u2 * H) % H) + H) % H;
			const ang = u3 * 6.283 + Math.sin(t * 0.3 + ph) * 0.08, rr = Math.sqrt(u1) * rh(y);
			let x = Math.sin(ang) * rr + Math.sin(t * 0.7 + ph) * 1.2, z = Math.cos(ang) * rr + Math.cos(t * 0.5 + ph) * 1.2;
			if (k > 0) {const q = tempeteP(u1, u2, u3, v, ph); x += (q[0] - x) * k; y += (q[1] - y) * k; z += (q[2] - z) * k;}
			met(x, y, z);
		}
		const nt = Math.round(nTempete * k);
		for (let i = 0; i < nt; i++) {const b = base[n + i]; const q = tempeteP(b[0], b[1], b[2], b[3], b[4]); met(q[0], q[1], q[2]);}
		// flocons qui glissent le long de la face intérieure du verre (tombent lentement en suivant la courbure)
		for (let i = 0; i < glisse; i++) {
			const [u1, u2, , v, ph] = base[n + nTempete + i];
			const lat = 82 - (((t * (1.2 + 2.2 * v) + u1 * 90) % 90) + 90) % 90, lon = u2 * 360 + Math.sin(t * 0.4 + ph) * 2;
			if (lat < -18) continue;
			const q = surSphere(lat, lon, -0.35 - k * 6); met(q[0], q[1], q[2]);
		}
		geo.setDrawRange(0, j / 3); pos.needsUpdate = true;
	};
	maj();
	useFrame(maj);
	return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
};

// ================================================================ le verre
/** Fissure (canvas 2048² couvrant 22 × 22 unités autour du sommet) : R = fente, G = éclats. */
const FIS_S = 22;
const texFissure = () => toile("boule-fissure", 2048, 2048, (g) => {
	g.fillStyle = "#000"; g.fillRect(0, 0, 2048, 2048);
	const u = 2048 / FIS_S, cx = 1024, cy = 1024, r = alea(1312);
	const L = 1.45 * u, W = 0.26 * u, n = 22;
	const fente = () => {g.beginPath(); for (let i = 0; i <= n; i++) {const x = -L + (2 * L * i) / n; g.lineTo(cx + x, cy - W * Math.sqrt(1 - (x / L) ** 2) - (i % 3 === 1 ? 3 : 0));} for (let i = n; i >= 0; i--) {const x = -L + (2 * L * i) / n; g.lineTo(cx + x, cy + W * Math.sqrt(1 - (x / L) ** 2) + (i % 4 === 2 ? 3 : 0));} g.closePath();};
	g.globalCompositeOperation = "lighter";
	// bord sombre (épaisseur du verre cassé) puis l'ouverture
	g.strokeStyle = "#0000ff"; g.lineWidth = 14; g.lineJoin = "round"; fente(); g.stroke();
	g.fillStyle = "#ff0000"; fente(); g.fill();
	// éclats : segments droits qui cassent à angle vif, quelques branches ; anneaux brisés près de la fente (toile d'araignée)
	g.lineCap = "round";
	const trait = (x: number, y: number, a: number, long: number, larg: number, prof: number) => {
		let px = x, py = y, s = 0;
		while (s < long) {
			const seg = (0.25 + r() * 0.5) * u; a += (r() - 0.5) * 0.55;
			const nx = px + Math.cos(a) * seg, ny = py + Math.sin(a) * seg, k = 1 - s / long;
			g.strokeStyle = `rgb(0,${Math.round(110 + 145 * k)},0)`; g.lineWidth = Math.max(1.2, larg * (0.4 + 0.6 * k));
			g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
			if (prof < 1 && r() < 0.18) trait(nx, ny, a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.5), (long - s) * (0.25 + r() * 0.3), larg * 0.65, prof + 1);
			px = nx; py = ny; s += seg;
		}
	};
	for (let i = 0; i < 8; i++) {const a = (i / 8) * Math.PI * 2 + (r() - 0.5) * 0.5, ex = Math.cos(a) * L * 0.98, ey = Math.sin(a) * W * 1.3; trait(cx + ex, cy + ey, a, (0.8 + r() * (i % 3 === 0 ? 3.4 : 1.6)) * u, 3.2, 0);}
	for (const k of [1.7]) for (let i = 0; i < 9; i++) if (r() < 0.45) {
		const a0 = (i / 11) * Math.PI * 2 + 0.2, a1 = a0 + (0.3 + r() * 0.3), rr = k * u * (0.9 + r() * 0.2);
		g.strokeStyle = "rgb(0,150,0)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a0) * rr * 1.25, cy + Math.sin(a0) * rr * 0.75); g.lineTo(cx + Math.cos(a1) * rr * 1.25, cy + Math.sin(a1) * rr * 0.75); g.stroke();
	}
}, undefined, false);
/** Empreinte de doigt d'enfant (crêtes en boucle, bords fondus) : traces grasses sur le verre. */
const texEmpreinte = () => toile("boule-empreinte", 512, 512, (g) => {
	g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
	const r = alea(606); g.lineWidth = 5;
	for (let i = 0; i < 30; i++) {
		const rr = 14 + i * 7.6, cx = 256 + Math.min(i, 8) * 2.5, cy = 236 + i * 1.8;
		g.beginPath();
		for (let k = 0; k <= 90; k++) {const a = (k / 90) * Math.PI * 2, w = 1 + 0.03 * Math.sin(a * 7 + i) + 0.02 * Math.sin(a * 13 + i * 3), x = cx + Math.cos(a) * rr * 0.78 * w, y = cy + Math.sin(a) * rr * w * (a > 0 && a < Math.PI ? 1.05 : 0.95);
			if (r() < 0.04) {g.stroke(); g.beginPath(); g.moveTo(x, y);} else g.lineTo(x, y);}
		const al = Math.max(0, 1 - i / 30); g.strokeStyle = `rgba(255,255,255,${0.35 + 0.65 * al})`; g.stroke();
	}
	g.globalCompositeOperation = "destination-in"; const d = g.createRadialGradient(256, 256, 60, 256, 256, 250); d.addColorStop(0, "rgba(0,0,0,1)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, 512, 512);
	g.globalCompositeOperation = "destination-over"; g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
}, undefined, false);
/** Empreintes de Lou sur le verre : direction locale (normalisée dans le shader) et taille (rad). */
const EMPREINTES: [number, number, number, number][] = [[0.34, 0.69, 0.64, 0.24], [-0.55, 0.62, 0.55, 0.24], [0.72, 0.5, -0.3, 0.27], [-0.25, 0.9, -0.35, 0.25], [0.04, 0.5, 0.86, 0.24], [-0.8, 0.1, 0.45, 0.26]];
const VERRE_V = `varying vec3 vW; varying vec3 vL; void main() {vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const VERRE_F = `varying vec3 vW; varying vec3 vL;
uniform sampler2D uFond; uniform sampler2D uProf; uniform vec2 uRes; uniform samplerCube uEnv; uniform float uEnvOk;
uniform vec3 uC; uniform float uR; uniform mat4 uVP; uniform float uDedans; uniform float uFlou; uniform float uLoupe; uniform float uReflet;
uniform vec3 uFen; uniform vec3 uLampe; uniform float uLampeK; uniform vec3 uArc1; uniform vec3 uArc2; uniform float uArcK; uniform vec3 uTeinte;
uniform sampler2D uFis; uniform float uFisK; uniform mat3 uRotL; uniform sampler2D uEmp; uniform vec4 uEmpD[6]; uniform float uEmpK; uniform float uGivre; uniform float uSombre;
float empreintes(vec3 nl) {
	float s = 0.0;
	for (int i = 0; i < 6; i++) {
		vec3 d = normalize(uEmpD[i].xyz); if (dot(nl, d) < 0.85) continue;
		vec3 t1 = normalize(cross(d, vec3(0.0, 1.0, 0.0) + vec3(0.001, 0.0, 0.001))), t2 = cross(d, t1);
		vec2 q = vec2(dot(nl, t1), dot(nl, t2)) / uEmpD[i].w + 0.5;
		if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) s += texture2D(uEmp, q).r;
	}
	return s * uEmpK;
}
float bruit3(vec3 p) {return 0.5 + 0.25 * sin(p.x * 1.7 + sin(p.y * 2.3)) * sin(p.z * 1.9 + sin(p.x * 1.1)) + 0.25 * sin(p.x * 5.1 + p.y * 4.3) * sin(p.z * 4.7 - p.y * 3.9);}
float fen(vec3 R, vec3 d, vec2 demi) {
	vec3 t1 = normalize(cross(d, vec3(0.0, 1.0, 0.0))), t2 = cross(t1, d); float k = dot(R, d); if (k <= 0.05) return 0.0;
	vec2 q = vec2(dot(R, t1), dot(R, t2)) / k;
	float m = smoothstep(demi.x, demi.x * 0.8, abs(q.x)) * smoothstep(demi.y, demi.y * 0.8, abs(q.y));
	float barres = 1.0 - (1.0 - smoothstep(0.0, demi.x * 0.06, abs(q.x))) - (1.0 - smoothstep(0.0, demi.y * 0.05, abs(q.y - demi.y * 0.15)));
	return m * clamp(barres, 0.0, 1.0);
}
vec3 fond(vec2 uv, float f) {
	vec3 c0 = texture2D(uFond, clamp(uv, 0.001, 0.999)).rgb;
	if (f < 0.01) return c0;
	vec3 s = vec3(0.0); float w = 0.0, rr = f * 0.045, z = gl_FragCoord.z, rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
	for (int i = 0; i < 32; i++) {
		float a = float(i) * 2.39996 + rot, d = sqrt((float(i) + 0.5) / 32.0);
		vec2 q = clamp(uv + vec2(cos(a), sin(a) * uRes.x / uRes.y) * d * rr, 0.001, 0.999);
		float k = step(z, texture2D(uProf, q).r);
		s += textureLod(uFond, q, 1.0 + f * 4.0).rgb * k; w += k;
	}
	return w > 0.5 ? s / w : c0;
}
void main() {
	vec3 Cm = cameraPosition; float dc = length(Cm - uC);
	bool camDedans = dc < uR;
	if (uDedans < 0.5 && camDedans) discard;
	if (uDedans > 0.5 && !camDedans) discard;
	vec3 N = normalize(vW - uC), V = normalize(vW - Cm), nl = normalize(vL);
	vec2 uv = gl_FragCoord.xy / uRes;
	vec3 col;
	// fissure (coordonnées du sommet, repère de la boule)
	vec2 fq = nl.xz * uR / ${FIS_S.toFixed(1)} + 0.5;
	vec4 fis = (nl.y > 0.9 && uFisK > 0.0) ? texture2D(uFis, fq) : vec4(0.0);
	if (uDedans < 0.5) {
		float cosi = clamp(dot(-V, N), 0.0, 1.0);
		// loupe d'eau : on relit l'image de la scène là où va le rayon réfracté
		vec3 Rf = refract(V, N, 1.0 / 1.33);
		float L = max(2.0 * uR * cosi * 0.45, uR * 0.35);
		vec4 c0 = uVP * vec4(vW + V * L, 1.0), c1 = uVP * vec4(vW + Rf * L, 1.0);
		vec2 d = (c1.xy / c1.w - c0.xy / c0.w) * 0.5;
		// on raccourcit le décalage s'il sortirait de l'image (sinon traînées étirées au bord de l'écran)
		vec2 dd = d * uLoupe, lim = mix(0.998 - uv, uv - 0.002, step(dd, vec2(0.0)));
		float kk = min(min(abs(dd.x) > 1e-5 ? lim.x / abs(dd.x) : 1.0, abs(dd.y) > 1e-5 ? lim.y / abs(dd.y) : 1.0), 1.0);
		vec3 refr = texture2D(uFond, clamp(uv + dd * max(kk, 0.0), 0.001, 0.999)).rgb * uTeinte;
		float F = 0.05 + 0.95 * pow(1.0 - cosi, 5.0);
		vec3 R = reflect(V, N);
		vec3 env = uEnvOk > 0.5 ? textureLod(uEnv, R, 1.6).rgb : vec3(0.25, 0.2, 0.15);
		float e = empreintes(nl);
		col = mix(refr, env, clamp(F * uReflet * (1.0 + e * 2.0), 0.0, 0.92)) + env * 0.06 * uReflet + (vec3(1.0, 0.95, 0.88) * 0.06 + env * 0.25) * e;
		// reflets nets : la fenêtre (avec ses croisillons) et la lampe
		col += vec3(0.75, 0.85, 1.0) * fen(R, uFen, vec2(0.16, 0.22)) * 1.1 * uReflet;
		float lp = max(dot(R, uLampe), 0.0);
		col += vec3(1.0, 0.86, 0.62) * (pow(lp, 900.0) * 6.0 + pow(lp, 60.0) * 0.15) * uLampeK * uReflet;
		// épaisseur du verre au bord de la silhouette
		col = mix(col, vec3(0.86, 0.92, 1.0), smoothstep(0.22, 0.02, cosi) * 0.62);
		col += vec3(1.0, 0.95, 0.88) * smoothstep(0.09, 0.03, cosi) * 0.35;
		col = mix(col, vec3(0.08, 0.07, 0.08), fis.b * uFisK * 0.6);
		col += fis.g * vec3(2.0, 2.1, 2.2) * uFisK + fis.r * vec3(2.8, 2.2, 1.5) * uFisK;
	} else {
		vec3 Ni = -N; float cosi = clamp(dot(-V, Ni), 0.0, 1.0);
		vec3 nv = (viewMatrix * vec4(N, 0.0)).xyz;
		vec3 bg = fond(uv + nv.xy * 0.03 * (1.0 - cosi), uFlou) * uTeinte * uSombre;
		float F = 0.03 + 0.97 * pow(1.0 - cosi, 5.0);
		col = mix(bg, vec3(0.86, 0.9, 0.98) * 0.55, clamp(F * 0.9, 0.0, 0.8));
		// reflet d'une fenêtre (croisillons) sur la paroi, empreintes de doigts, givre au ras de la neige
		vec3 hf = normalize(uRotL * vec3(0.62, 0.52, -0.58));
		col += vec3(1.0, 0.97, 0.92) * fen(N, hf, vec2(0.2, 0.26)) * 0.22;
		float e = empreintes(nl);
		col += (vec3(1.0, 0.96, 0.9) * 0.1 + bg * 0.35) * e;
		float gv = smoothstep(-0.12, -0.42, nl.y + 0.05 * sin(nl.x * 23.0 + nl.z * 17.0)) * (0.55 + 0.45 * bruit3(nl * 40.0));
		col = mix(col, vec3(0.86, 0.91, 0.98), gv * uGivre * 0.75);
		// deux reflets en arc qui suivent la courbure (fixés à la boule), doux aux extrémités
		vec3 a1 = normalize(uRotL * uArc1), a2 = normalize(uRotL * uArc2);
		float d1 = abs(dot(N, a1)), d2 = abs(dot(N, a2));
		float arc = (exp(-pow(d1 / 0.006, 2.0)) * 0.85 + exp(-pow(d1 / 0.04, 2.0)) * 0.16) * smoothstep(-0.25, 0.45, nl.y)
			+ (exp(-pow(d2 / 0.0045, 2.0)) * 0.65 + exp(-pow(d2 / 0.03, 2.0)) * 0.11) * smoothstep(-0.1, 0.6, nl.y) * smoothstep(-0.6, 0.1, nl.z);
		col += vec3(1.0, 0.96, 0.9) * arc * uArcK;
		// voile clair aux angles rasants (le bord du monde est du verre)
		col += vec3(0.75, 0.85, 1.0) * pow(1.0 - cosi, 3.0) * 0.12;
		// fissure : éclats blancs, fente qui laisse passer la lumière chaude du salon
		col = mix(col, vec3(0.05, 0.04, 0.05), fis.b * uFisK * 0.8);
		col += fis.g * vec3(1.3, 1.4, 1.5) * uFisK + fis.r * vec3(3.4, 2.6, 1.6) * uFisK;
	}
	gl_FragColor = vec4(col, 1.0);
}`;
export type PropsVerre = {
	/** 0…1 : flou du salon vu de dedans (0 = net : mise au point sur le sapin ; défaut 0,55) */ flouSalon?: number;
	/** force de la loupe d'eau vue de dehors (défaut 0,55) */ loupe?: number; /** force des reflets (défaut 1) */ reflet?: number;
	/** reflets en arc vus de dedans (défaut 1) */ arcs?: number; /** 0…1 fissure au sommet */ fissure?: number;
	/** lampe allumée (reflet) */ lampe?: number;
	/** empreintes de doigts sur le verre (défaut 1), givre au ras de la neige vu de dedans (défaut 1), salon vu de dedans assombri (défaut 0,85) */
	empreintes?: number; givre?: number; sombre?: number};
/** La sphère de verre (repère : centre de la sphère). Relit l'image de la scène rendue sans elle (comme `ParoiEau`) et un cube de
 *  reflets du salon. Deux maillages : face extérieure (caméra dehors) et face intérieure (caméra dedans). */
export const VerreBoule: React.FC<PropsVerre & {env: THREE.CubeTexture | null; majEnv?: () => void}> = ({flouSalon = 0.55, loupe = 0.55, reflet = 1, arcs = 1, fissure = 0, lampe = 1, empreintes = 1, givre = 1, sombre = 0.85, env, majEnv}) => {
	const {gl, scene, camera, size} = useThree();
	const ext = useRef<THREE.Mesh>(null), int = useRef<THREE.Mesh>(null);
	const W = Math.round(size.width * gl.getPixelRatio()), H = Math.round(size.height * gl.getPixelRatio());
	const fbo = useMemo(() => {
		const f = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
		f.depthTexture = new THREE.DepthTexture(W, H); return f;
	}, [W, H]);
	const geo = useMemo(() => new THREE.SphereGeometry(R, 160, 120, 0, Math.PI * 2, 0, Math.acos((COL - CY) / R)), []);
	const mats = useMemo(() => [0, 1].map((d) => new THREE.ShaderMaterial({vertexShader: VERRE_V, fragmentShader: VERRE_F, side: d ? THREE.BackSide : THREE.FrontSide, transparent: true, depthWrite: false, fog: false,
		uniforms: {uFond: {value: null}, uProf: {value: null}, uRes: {value: new THREE.Vector2()}, uEnv: {value: null}, uEnvOk: {value: 0}, uC: {value: new THREE.Vector3()}, uR: {value: R},
			uVP: {value: new THREE.Matrix4()}, uDedans: {value: d}, uFlou: {value: 0.55}, uLoupe: {value: 0.55}, uReflet: {value: 1}, uFen: {value: new THREE.Vector3()}, uLampe: {value: new THREE.Vector3()},
			uLampeK: {value: 1}, uArc1: {value: new THREE.Vector3(0.93, 0.25, -0.27)}, uArc2: {value: new THREE.Vector3(-0.42, 0.3, 0.86)}, uArcK: {value: 1}, uTeinte: {value: new THREE.Color(0.955, 0.985, 1.0)},
			uFis: {value: texFissure()}, uFisK: {value: 0}, uRotL: {value: new THREE.Matrix3()}, uEmp: {value: texEmpreinte()},
			uEmpD: {value: EMPREINTES.map(([x, y, z, w]) => new THREE.Vector4(x, y, z, w))}, uEmpK: {value: 1}, uGivre: {value: 1}, uSombre: {value: 0.85}}})), []);
	const tmp = new THREE.Vector3(), q = new THREE.Quaternion();
	const regler = () => {
		const e = ext.current; if (!e) return;
		e.updateWorldMatrix(true, false); e.getWorldPosition(tmp); e.getWorldQuaternion(q);
		const fenW = new THREE.Vector3(...BOULE.fenetre).sub(new THREE.Vector3(...BOULE.C)).normalize(), lampW = new THREE.Vector3(...BOULE.lampe).sub(new THREE.Vector3(...BOULE.C)).normalize();
		for (const m of mats) {
			const u = m.uniforms;
			u.uFond.value = fbo.texture; u.uProf.value = fbo.depthTexture; u.uRes.value.set(W, H); u.uC.value.copy(tmp);
			u.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
			u.uEnv.value = env; u.uEnvOk.value = env ? 1 : 0; u.uFlou.value = flouSalon; u.uLoupe.value = loupe; u.uReflet.value = reflet; u.uArcK.value = arcs;
			u.uFen.value.copy(fenW); u.uLampe.value.copy(lampW); u.uLampeK.value = lampe; u.uFisK.value = fissure; u.uEmpK.value = empreintes; u.uGivre.value = givre; u.uSombre.value = sombre;
			u.uRotL.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));
		}
	};
	regler();
	useFrame(() => {
		majEnv?.(); regler();
		const e = ext.current, i = int.current; if (!e || !i) return;
		e.visible = false; i.visible = false; const avant = gl.getRenderTarget();
		gl.setRenderTarget(fbo); gl.clear(); gl.render(scene, camera); gl.setRenderTarget(avant);
		e.visible = true; i.visible = true;
	});
	return (<group>
		<mesh ref={ext} geometry={geo} material={mats[0]} renderOrder={9} />
		<mesh ref={int} geometry={geo} material={mats[1]} renderOrder={9} />
	</group>);
};
/** Rai de lumière qui tombe de la fissure dans la boule (plan 14). */
export const RaiFissure: React.FC<{k: number}> = ({k}) => {
	const tex = useMemo(() => toile("boule-rai", 64, 256, (g) => {const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "rgba(255,230,190,1)"); d.addColorStop(0.5, "rgba(255,220,170,0.35)"); d.addColorStop(1, "rgba(255,220,170,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 256);}, undefined), []);
	return k > 0 ? (<mesh position={[0, CY + R - 42, 0]} renderOrder={10}>
		<cylinderGeometry args={[1.3, 7, 84, 32, 1, true]} />
		<meshBasicMaterial map={tex} color={new THREE.Color(1.2, 1.0, 0.75)} transparent opacity={0.035 * k} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} fog={false} {...ADDITIF} />
	</mesh>) : null;
};

// ================================================================ le salon géant
const AMP_SALON = ["#ffd98a", "#ffd98a", "#ff6a52", "#6ae07a", "#6ab0ff", "#ffcf4a", "#ff8ad0"];
/** Guirlande lumineuse : ampoules sur un fil en chaînette entre a et b (unités locales). */
const GuirlandeSalon: React.FC<{a: V3; b: V3; sag: number; n: number; allume: number; graine: number; r?: number}> = ({a, b, sag, n, allume, graine, r = 1.1 * ECH}) => {
	const pts = useMemo(() => Array.from({length: n + 1}, (_, i) => {const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u] as V3;}), [a, b, sag, n]);
	const items = useMemo(() => {const rr = alea(graine); return pts.map((p) => ({p, s: r, c: AMP_SALON[Math.floor(rr() * AMP_SALON.length)]}));}, [pts, graine, r]);
	const fil = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n * 2, 0.18 * ECH, 5), [pts, n]);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	mat.color.setScalar(0.25 + 2.1 * allume);
	return (<group>
		<mesh geometry={fil} material={matUni("#1e2a1e", 0.8)} />
		<Inst geo={SPH1} mat={mat} items={items} ombre={false} />
	</group>);
};
const SPH1 = new THREE.SphereGeometry(1, 10, 8);
/** Sapin du salon (~2 m) : étages d'aiguilles, boules, guirlande en hélice (`allume`), étoile, cadeaux au pied. */
const texAiguillesS = () => toile("boule-aiguilles", 256, 256, (g) => {const r = alea(5); g.fillStyle = "#1c4a2a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) {const x = r() * 256, y = r() * 256; g.strokeStyle = nuance(["#2a6a3a", "#1a5a30", "#3a7a44", "#14402a"][Math.floor(r() * 4)], 0.9 + r() * 0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + 8 + r() * 8); g.stroke();}}, [6, 3]);
const SapinSalon: React.FC<{p: V3; h: number; allume: number; t: number}> = ({p, h, allume, t}) => {
	const {boules, lum} = useMemo(() => {
		const r = alea(31), boules: {p: V3; s: number; c: string}[] = [], lum: {p: V3; s: number; c: string}[] = [];
		const rayon = (y: number) => (1 - y / h) * h * 0.27 + 0.02 * h;
		for (let i = 0; i < 90; i++) {const y = 0.12 * h + r() * 0.74 * h, rr = rayon(y) * 0.98, a = r() * 6.283; boules.push({p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s: (2.6 + r() * 1.6) * ECH, c: ["#c8202a", "#e8b83a", "#2a5ab8", "#f4efe6", "#c8202a", "#8a2ab0"][Math.floor(r() * 6)]});}
		for (let i = 0; i < 260; i++) {const u = i / 260, y = 0.1 * h + u * 0.8 * h, rr = rayon(y) * 1.01, a = u * 6.283 * 9; lum.push({p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s: 0.9 * ECH, c: AMP_SALON[i % AMP_SALON.length]});}
		return {boules, lum};
	}, [h]);
	const tex = useMemo(texAiguillesS, []);
	const mLum = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	mLum.color.setScalar(0.2 + 2.2 * allume * (1 + 0.04 * Math.sin(t * 3)));
	const etages = 8;
	return (<group position={p}>
		<mesh material={matUni("#8a2a1e", 0.6)} position={[0, 14 * ECH, 0]} castShadow><cylinderGeometry args={[24 * ECH, 20 * ECH, 28 * ECH, 24]} /></mesh>
		<mesh material={matUni("#4a3020", 0.9)} position={[0, 30 * ECH, 0]}><cylinderGeometry args={[4 * ECH, 5 * ECH, 20 * ECH, 10]} /></mesh>
		{Array.from({length: etages}, (_, i) => {
			const y0 = 0.14 * h + (i * 0.8 * h) / etages, rr = (1 - (y0 - 0.06 * h) / h) * h * 0.295, hh = (0.86 * h / etages) * 1.9;
			return <mesh key={i} position={[0, y0 + hh / 2, 0]} castShadow receiveShadow><coneGeometry args={[rr, hh, 22, 1, true]} /><meshStandardMaterial map={tex} roughness={0.95} side={THREE.DoubleSide} /></mesh>;
		})}
		<Inst geo={SPH1} mat={matInst("boule-salon", () => new THREE.MeshStandardMaterial({roughness: 0.2, metalness: 0.45}))} items={boules} />
		<Inst geo={SPH1} mat={mLum} items={lum} ombre={false} />
		<mesh material={matLumi("#ffd860", 0.6 + 1.6 * allume)} position={[0, h + 6 * ECH, 0]} rotation={[0, 0, 0]}><octahedronGeometry args={[9 * ECH, 0]} /></mesh>
		{([[38, 9, 30, "#c8262a"], [-34, 7, 36, "#2a5ab8"], [6, 11, 48, "#e2b443"], [-50, 8, -10, "#2f8a3e"], [52, 6, -18, "#f4f1ea"]] as [number, number, number, string][]).map(([x, s, z, c], i) => (<group key={i} position={[x * ECH, s * ECH, z * ECH]} rotation={[0, i * 0.5, 0]}>
			<mesh material={matUni(c, 0.55)} castShadow receiveShadow><boxGeometry args={[s * 2.4 * ECH, s * 2 * ECH, s * 2.2 * ECH]} /></mesh>
			<mesh material={matUni(c === "#e2b443" ? "#c8262a" : "#f0d080", 0.4)}><boxGeometry args={[s * 2.45 * ECH, s * 2.05 * ECH, 1.6 * ECH]} /></mesh>
			<mesh material={matUni(c === "#e2b443" ? "#c8262a" : "#f0d080", 0.4)}><boxGeometry args={[1.6 * ECH, s * 2.05 * ECH, s * 2.25 * ECH]} /></mesh>
		</group>))}
	</group>);
};
/** Flammes de la cheminée : bûches, langues émissives qui dansent, braises, halo. */
const FeuCheminee: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => (<group position={p}>
	{[[-14, 0.3], [12, -0.4], [0, 0.1]].map(([x, a], i) => <mesh key={i} material={matUni("#3a2414", 0.9)} position={[x * ECH, (5 + (i === 2 ? 7 : 0)) * ECH, (i === 2 ? -4 : 0) * ECH]} rotation={[0, a, Math.PI / 2]} castShadow><cylinderGeometry args={[5 * ECH, 5.5 * ECH, 46 * ECH, 10]} /></mesh>)}
	<mesh material={matLumi("#ff5a1a", 1.4 * k + 0.2)} position={[0, 2 * ECH, 0]}><boxGeometry args={[52 * ECH, 3 * ECH, 18 * ECH]} /></mesh>
	{k > 0.05 && [[-14, 1, 1], [10, 0.9, 2], [-2, 1.15, 3]].map(([x, s, g]) => <Feu5 key={g} p={[x * ECH, 6 * ECH, (g - 2) * 3 * ECH]} age={t + 2 + g} dur={1e6} forme="nappe" s={ECH * 7.5 * s * (0.4 + 0.6 * k)} seed={g} lumiere={0} />)}
	{k > 0.05 && <sprite position={[0, 22 * ECH, 6 * ECH]} scale={[110 * ECH * k, 80 * ECH * k, 1]}><spriteMaterial map={halo()} color="#ff9a40" transparent opacity={0.5} depthWrite={false} toneMapped={false} fog={false} {...ADDITIF} /></sprite>}
</group>);
/** Mur plan avec papier peint (w, h en cm ; une répétition = 64 cm). */
const Mur: React.FC<{c: V3; w: number; h: number; ry: number}> = ({c, w, h, ry}) => {
	const g = useMemo(() => {const p = new THREE.PlaneGeometry(w * ECH, h * ECH); const uv = p.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 64, uv.getY(i) * h / 64); return p;}, [w, h]);
	const papier = memoM("boule-mur", () => new THREE.MeshStandardMaterial({map: texPapier(), roughness: 0.9}));
	return <mesh geometry={g} material={papier} position={c} rotation={[0, ry, 0]} receiveShadow />;
};
export type PropsSalon = {t: number; lampe?: number; sapin?: number; feu?: number; guirlandes?: number};
/** Le salon géant autour de la commode (voir l'en-tête et `cm`). */
export const SalonGeant: React.FC<PropsSalon> = ({t, lampe = 1, sapin = 1, feu = 1, guirlandes = 1}) => {
	const X0 = -320, X1 = 320, Z0 = -42, Z1 = 460, HP = 260;
	const brique = matJeu("boule-brique", jeuBrique(), [92 * ECH, 90 * ECH], {rug: 0.9, relief: 1.2});
	const lamb = matUni("#e4dccb", 0.6), plinthe = matUni("#f2ece0", 0.55);
	const parquet = matJeu("boule-parquet", bois2("boule-parquet", "#8a5a34", 8, 512, false), 96 * ECH, {rug: 0.5});
	const meuble = bois("#5a3420", 50), dessus = bois("#4a2a18", 40);
	const tapisM = useMemo(() => {const t = texTapis(); return new THREE.MeshStandardMaterial({map: t, roughness: 1});}, []);
	const lampeK = Math.max(0, Math.min(1, lampe));
	return (<group>
		{/* plancher, plafond */}
		<mesh geometry={boite((X1 - X0) * ECH, 2 * ECH, (Z1 - Z0) * ECH)} material={parquet} position={cm((X0 + X1) / 2, -1, (Z0 + Z1) / 2)} receiveShadow />
		<mesh material={matUni("#f2eee6", 0.95)} position={cm(0, HP, (Z0 + Z1) / 2)} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[(X1 - X0) * ECH, (Z1 - Z0) * ECH]} /></mesh>
		{/* murs : fond (percé d'une fenêtre x 80…180, y 95…225), côtés, mur de la cheminée */}
		<Mur c={cm(-120, HP / 2, Z0)} w={400} h={HP} ry={0} />
		<Mur c={cm(250, HP / 2, Z0)} w={140} h={HP} ry={0} />
		<Mur c={cm(130, 47.5, Z0)} w={100} h={95} ry={0} />
		<Mur c={cm(130, 242.5, Z0)} w={100} h={35} ry={0} />
		<Mur c={cm(X0, HP / 2, (Z0 + Z1) / 2)} w={Z1 - Z0} h={HP} ry={Math.PI / 2} />
		<Mur c={cm(X1, HP / 2, (Z0 + Z1) / 2)} w={Z1 - Z0} h={HP} ry={-Math.PI / 2} />
		<Mur c={cm(0, HP / 2, Z1)} w={X1 - X0} h={HP} ry={Math.PI} />
		{/* soubassement lambrissé + cimaise + plinthes sur les trois murs visibles */}
		{([[0, Z0 + 0.8, 0, X1 - X0], [X0 + 0.8, (Z0 + Z1) / 2, Math.PI / 2, Z1 - Z0], [X1 - 0.8, (Z0 + Z1) / 2, -Math.PI / 2, Z1 - Z0]] as [number, number, number, number][]).map(([x, z, ry, w], i) => (<group key={i} position={cm(x, 0, z)} rotation={[0, ry, 0]}>
			<mesh material={lamb} position={[0, 45 * ECH, 0]} receiveShadow><boxGeometry args={[w * ECH, 90 * ECH, 1.2 * ECH]} /></mesh>
			<mesh material={plinthe} position={[0, 91 * ECH, 0.8 * ECH]}><boxGeometry args={[w * ECH, 3 * ECH, 2.5 * ECH]} /></mesh>
			<mesh material={plinthe} position={[0, 5 * ECH, 0.8 * ECH]}><boxGeometry args={[w * ECH, 10 * ECH, 2.5 * ECH]} /></mesh>
			{Array.from({length: Math.floor(w / 40)}, (_, j) => <mesh key={j} material={matUni("#d8cfbc", 0.6)} position={[(-w / 2 + 20 + j * 40) * ECH, 48 * ECH, 0.7 * ECH]}><boxGeometry args={[32 * ECH, 60 * ECH, 0.6 * ECH]} /></mesh>)}
		</group>))}
		{/* fenêtre : nuit enneigée, croisillons, rideaux, guirlande autour */}
		<group position={cm(130, 160, Z0 + 0.5)}>
			<mesh position={[0, 0, -2 * ECH]}><planeGeometry args={[100 * ECH, 130 * ECH]} /><meshBasicMaterial map={texNuit()} color={new THREE.Color(1.15, 1.15, 1.2)} toneMapped={false} fog={false} /></mesh>
			{[[0, 0, 4, 130], [0, 20, 100, 4], [-50, 0, 7, 138], [50, 0, 7, 138], [0, 67, 108, 7], [0, -67, 112, 8]].map(([x, y, w, h], j) => <mesh key={j} material={matUni("#f4f0e8", 0.5)} position={[x * ECH, y * ECH, 1 * ECH]} castShadow><boxGeometry args={[w * ECH, h * ECH, 4 * ECH]} /></mesh>)}
			{[-1, 1].map((k) => <mesh key={k} material={memoM("boule-rideau", () => new THREE.MeshStandardMaterial({color: "#7a1e26", roughness: 0.9}))} position={[k * 66 * ECH, -8 * ECH, 6 * ECH]} castShadow><boxGeometry args={[28 * ECH, 160 * ECH, 6 * ECH]} /></mesh>)}
		</group>
		<GuirlandeSalon a={cm(72, 232, Z0 + 4)} b={cm(188, 232, Z0 + 4)} sag={14 * ECH} n={28} allume={guirlandes} graine={3} />
		{/* guirlande en chaînette au-dessus de la commode (bokeh derrière la boule) */}
		<GuirlandeSalon a={cm(-80, 150, Z0 + 3)} b={cm(70, 156, Z0 + 3)} sag={26 * ECH} n={40} allume={guirlandes} graine={7} />
		<GuirlandeSalon a={cm(-80, 150, Z0 + 3)} b={cm(-150, 210, Z0 + 3)} sag={8 * ECH} n={16} allume={guirlandes} graine={11} />
		{/* la commode : corps, trois tiroirs, boutons de laiton, plateau débordant, pieds */}
		<group position={BOULE.commode}>
			<mesh geometry={boite(110 * ECH, 76 * ECH, 50 * ECH)} material={meuble} position={[0, 45 * ECH, -2 * ECH]} castShadow receiveShadow />
			<mesh geometry={boite(118 * ECH, 3.5 * ECH, 56 * ECH)} material={dessus} position={[0, 83.25 * ECH, 0]} castShadow receiveShadow />
			{[0, 1, 2].map((i) => (<group key={i}>
				<mesh geometry={boite(100 * ECH, 21 * ECH, 2 * ECH)} material={meuble} position={[0, (18 + i * 24.5) * ECH, 23.5 * ECH]} castShadow receiveShadow />
				{[-25, 25].map((x) => <mesh key={x} material={matUni("#d2a548", 0.3, 0.8)} position={[x * ECH, (18 + i * 24.5) * ECH, 25.5 * ECH]}><sphereGeometry args={[1.8 * ECH, 14, 10]} /></mesh>)}
			</group>))}
			{[[-50, -20], [50, -20], [-50, 18], [50, 18]].map(([x, z], i) => <mesh key={i} material={dessus} position={[x * ECH, 3.5 * ECH, z * ECH]} castShadow><cylinderGeometry args={[3 * ECH, 2.2 * ECH, 7 * ECH, 12]} /></mesh>)}
		</group>
		{/* napperon sous la boule, feutre bleu posé à côté, deux livres et une bougie au fond */}
		<mesh position={[0, BASE + 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[11 * ECH, 64]} /><meshStandardMaterial map={texNapperon()} transparent alphaTest={0.4} roughness={0.9} /></mesh>
		<group position={BOULE.feutre} rotation={[0, rad(-30), 0]}><group position={[0, 0.9 * ECH, 0]} rotation={[0, 0, Math.PI / 2]}>
			<mesh material={matUni("#f2f2f4", 0.5)} castShadow><cylinderGeometry args={[0.85 * ECH, 0.85 * ECH, 10 * ECH, 16]} /></mesh>
			<mesh material={matUni("#1e3aa8", 0.4)} position={[0, 6.5 * ECH, 0]} castShadow><cylinderGeometry args={[0.95 * ECH, 0.95 * ECH, 4 * ECH, 16]} /></mesh>
			<mesh material={matUni("#1e3aa8", 0.4)} position={[0, -5.3 * ECH, 0]}><cylinderGeometry args={[0.6 * ECH, 0.6 * ECH, 0.8 * ECH, 12]} /></mesh>
		</group></group>
		{[[-40, 0, "#2a4a8a"], [-40, 1, "#8a2a2a"]].map(([x, k, c], i) => <mesh key={i} material={matUni(c as string, 0.7)} position={cm(x as number, 85 + 1.6 + (k as number) * 3.2, -26)} rotation={[0, rad(8 - (k as number) * 14), 0]} castShadow receiveShadow><boxGeometry args={[22 * ECH, 3.2 * ECH, 15 * ECH]} /></mesh>)}
		<group position={cm(42, 85, -28)}>
			<mesh material={matUni("#d2a548", 0.3, 0.8)} position={[0, 1.5 * ECH, 0]}><cylinderGeometry args={[3 * ECH, 4 * ECH, 3 * ECH, 16]} /></mesh>
			<mesh material={matUni("#f2ecd8", 0.7)} position={[0, 9 * ECH, 0]}><cylinderGeometry args={[1.8 * ECH, 1.8 * ECH, 12 * ECH, 14]} /></mesh>
		</group>
		{/* le sapin du salon */}
		<SapinSalon p={BOULE.sapinSalon} h={205 * ECH} allume={sapin} t={t} />
		{/* tapis épais et ses franges */}
		<group position={BOULE.tapis}>
			<mesh geometry={useMemo(() => new RoundedBoxGeometry(300 * ECH, 2.5 * ECH, 300 * ECH, 2, 1 * ECH), [])} material={tapisM} position={[0, 1.25 * ECH, 0]} receiveShadow castShadow />
			<Inst geo={boite(1, 1, 1)} mat={matUni("#e8dcc0", 0.95)} items={useMemo(() => [-1, 1].flatMap((k) => Array.from({length: 70}, (_, i) => ({p: [(-147 + i * 4.26) * ECH, 0.5 * ECH, k * 154 * ECH] as V3, s: [1.2 * ECH, 0.8 * ECH, 9 * ECH] as V3}))), [])} ombre={false} />
		</group>
		{/* lampadaire à droite de la commode */}
		<group position={cm(88, 0, -18)}>
			<mesh material={matUni("#2a2420", 0.4, 0.6)} position={[0, 1.5 * ECH, 0]} castShadow><cylinderGeometry args={[16 * ECH, 18 * ECH, 3 * ECH, 24]} /></mesh>
			<mesh material={matUni("#c8a050", 0.3, 0.8)} position={[0, 76 * ECH, 0]} castShadow><cylinderGeometry args={[1.2 * ECH, 1.2 * ECH, 148 * ECH, 10]} /></mesh>
			<mesh position={[0, 152 * ECH, 0]}><cylinderGeometry args={[16 * ECH, 24 * ECH, 26 * ECH, 32, 1, true]} /><meshStandardMaterial color="#f2e2c0" roughness={0.8} side={THREE.DoubleSide} emissive="#ffcf80" emissiveIntensity={0.05 + 1.1 * lampeK} /></mesh>
			{lampeK > 0.02 && <mesh material={matLumi("#ffe2b0", 2.2 * lampeK)} position={[0, 146 * ECH, 0]}><sphereGeometry args={[5 * ECH, 16, 12]} /></mesh>}
		</group>
		<Point p={BOULE.lampe} c="#ffd9a0" i={5.0e6 * lampeK} portee={60000} />
		{/* cheminée en brique (mur d'en face, repère : pied du mur, z vers le mur) : piédroits, linteau, conduit, foyer creux et son
		    feu, âtre, manteau, chaussettes, guirlande, pendule */}
		<group position={BOULE.cheminee}>
			{([[-66.5, 64, 37, 128], [66.5, 64, 37, 128], [0, 106, 96, 44]] as [number, number, number, number][]).map(([x, y, w, h], i) => <mesh key={i} geometry={boite(w * ECH, h * ECH, 34 * ECH)} material={brique} position={[x * ECH, y * ECH, -17 * ECH]} castShadow receiveShadow />)}
			<mesh geometry={boite(140 * ECH, (HP - 128) * ECH, 30 * ECH)} material={brique} position={[0, ((HP + 128) / 2) * ECH, -15 * ECH]} receiveShadow />
			{/* foyer : fond et côtés de suie, sole */}
			<mesh material={matUni("#1a120e", 1)} position={[0, 44 * ECH, -3 * ECH]}><boxGeometry args={[96 * ECH, 84 * ECH, 2 * ECH]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={matUni("#24180f", 1)} position={[k * 47 * ECH, 44 * ECH, -18 * ECH]}><boxGeometry args={[2 * ECH, 84 * ECH, 30 * ECH]} /></mesh>)}
			<mesh material={matUni("#2a1e16", 1)} position={[0, 2 * ECH, -17 * ECH]}><boxGeometry args={[96 * ECH, 4 * ECH, 32 * ECH]} /></mesh>
			<FeuCheminee p={[0, 4 * ECH, -16 * ECH]} t={t} k={feu} />
			<mesh geometry={boite(150 * ECH, 4 * ECH, 30 * ECH)} material={matUni("#6a625a", 0.85)} position={[0, 2 * ECH, -49 * ECH]} receiveShadow />
			<mesh geometry={boite(190 * ECH, 8 * ECH, 44 * ECH)} material={bois("#4a2a18", 50)} position={[0, 132 * ECH, -22 * ECH]} castShadow receiveShadow />
			{[-55, 0, 55].map((x, i) => <group key={i} position={[x * ECH, 128 * ECH, -46 * ECH]}>
				<mesh material={matUni(["#b81c22", "#2a6a3a", "#b81c22"][i], 0.85)} position={[0, -15 * ECH, 0]} castShadow><boxGeometry args={[12 * ECH, 28 * ECH, 4 * ECH]} /></mesh>
				<mesh material={matUni(["#b81c22", "#2a6a3a", "#b81c22"][i], 0.85)} position={[-5 * ECH, -28 * ECH, 0]} castShadow><boxGeometry args={[20 * ECH, 9 * ECH, 4.2 * ECH]} /></mesh>
				<mesh material={matUni("#f4f0e8", 0.95)} position={[0, -2 * ECH, 0]}><boxGeometry args={[14 * ECH, 6 * ECH, 4.6 * ECH]} /></mesh>
			</group>)}
			<GuirlandeSalon a={[-92 * ECH, 133 * ECH, -45 * ECH]} b={[92 * ECH, 133 * ECH, -45 * ECH]} sag={8 * ECH} n={30} allume={guirlandes} graine={21} />
			{/* pendule sur le manteau (cadran vers la pièce) */}
			<group position={[0, 136 * ECH, -26 * ECH]} rotation={[0, Math.PI, 0]}>
				<mesh material={bois("#3a2014", 30)} position={[0, 14 * ECH, 0]} castShadow><boxGeometry args={[22 * ECH, 28 * ECH, 10 * ECH]} /></mesh>
				<HorlogeBoule p={[0, 17 * ECH, 5.2 * ECH]} r={7 * ECH} heure={18 + ((t / 60) % 1) / 60} />
			</group>
		</group>
		<Point p={BOULE.foyer} c="#ff9a48" i={(2.4e6 + 0.3e6 * Math.sin(t * 11) + 0.2e6 * Math.sin(t * 17 + 1)) * feu} portee={60000} />
		<Point p={cm(-128, 120, 90)} c="#ffcf8a" i={1.1e6 * sapin} portee={60000} />
		<Point p={cm(130, 160, 20)} c="#8aa8ff" i={0.5e6} portee={60000} />
	</group>);
};

// ================================================================ l'ensemble
/** Couche des objets vus par le cube de reflets (le salon seulement). */
const COUCHE_SALON = 5;
const useCubeSalon = (salon: React.RefObject<THREE.Group | null>, centre: React.RefObject<THREE.Object3D | null>, actif: boolean) => {
	const {gl, scene} = useThree();
	const {cam, rt} = useMemo(() => {
		const rt = new THREE.WebGLCubeRenderTarget(512, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
		const cam = new THREE.CubeCamera(30, 60000, rt); cam.children.forEach((c) => c.layers.set(COUCHE_SALON)); cam.layers.set(COUCHE_SALON);
		return {cam, rt};
	}, []);
	const hemi = useMemo(() => {const h = new THREE.HemisphereLight("#ffe8d0", "#4a3020", 0.9); h.layers.set(COUCHE_SALON); return h;}, []);
	const v = new THREE.Vector3();
	const maj = () => {
		if (!actif || !salon.current || !centre.current) return;
		salon.current.traverse((o) => o.layers.enable(COUCHE_SALON));
		centre.current.getWorldPosition(v); cam.position.copy(v); cam.updateMatrixWorld(true);
		cam.update(gl, scene);
	};
	return {env: actif ? rt.texture : null, hemi, maj};
};
export type PoseBoule = {p?: V3; r?: V3};
export type PropsLieuBoule = {t: number; exalte?: number;
	/** déplacement de la boule entière (socle, ville, neige, verre, main, enfants) : p en unités, r en degrés autour du centre de la sphère */
	pose?: PoseBoule;
	/** main d'enfant (AccessoiresBoule `MainEnfant`) déjà posée dans le repère de la boule (`etatSecousse(u).main`) */ main?: React.ReactNode;
	/** tempête de neige 0…1 */ tempete?: number; /** heure de l'horloge du clocher */ heure?: number;
	/** salon (défaut oui) ; ville (défaut oui) ; neige (défaut oui) */ salon?: boolean; ville?: boolean; neige?: boolean;
	/** salon : lampe, sapin, feu, guirlandes 0…1 */ lampe?: number; sapinSalon?: number; feu?: number; guirlandes?: number;
	/** ville : grand sapin, réverbères 0…1 */ sapinVille?: boolean; reverberes?: number;
	/** verre */ verre?: PropsVerre; /** rai de lumière sous la fissure 0…1 */ rai?: number;
	/** objets hors de la boule mais qui la suivent (feuille plaquée) : dans le repère de la boule */ dehors?: React.ReactNode;
	/** personnages et accessoires dans le repère de la ville (suivent la boule) */ children?: React.ReactNode};
/** La boule à neige sur sa commode, dans le salon géant (repère local : voir l'en-tête). */
export const LieuBoule: React.FC<PropsLieuBoule> = ({t, pose, main, tempete = 0, heure, salon = true, ville = true, neige = true, lampe = 1, sapinSalon = 1, feu = 1, guirlandes = 1,
	sapinVille = true, reverberes = 1, verre, rai = 0, dehors, children}) => {
	const refSalon = useRef<THREE.Group>(null), refCentre = useRef<THREE.Group>(null);
	const {env, hemi, maj} = useCubeSalon(refSalon, refCentre, salon);
	const P = pose?.p ?? [0, 0, 0], Rr = pose?.r ?? [0, 0, 0];
	return (<group>
		<primitive object={hemi} />
		{salon && <group ref={refSalon}><SalonGeant t={t} lampe={lampe} sapin={sapinSalon} feu={feu} guirlandes={guirlandes} /></group>}
		{/* la boule : pivote autour du centre de la sphère */}
		<group position={[P[0], P[1] + CY, P[2]]} rotation={[rad(Rr[0]), rad(Rr[1]), rad(Rr[2])]}>
			<group ref={refCentre} />
			<group position={[0, -CY, 0]}>
				<SocleBoule />
				{ville && <VilleBoule t={t} heure={heure} sapin={sapinVille} reverberes={reverberes} />}
				{neige && <NeigeBoule t={t} tempete={tempete} />}
				{children}
				<RaiFissure k={rai} />
				{dehors}
				{main}
			</group>
			<VerreBoule {...verre} lampe={verre?.lampe ?? lampe} env={env} majEnv={maj} />
		</group>
	</group>);
};

// ================================================================ lumières et registre
/** Direction de la lampe vue de la boule (soleil d'ombre portée). */
const DIR_LAMPE: V3 = [BOULE.lampe[0] - 0, BOULE.lampe[1] - CY, BOULE.lampe[2]].map((v) => v / 40) as V3;
export const ECL_BOULE = {
	/** salon le soir, vu de dehors : lampe, sapin et feu ; plage nette réglée pour une boule entière nette (salon flou si `flou`) */
	dehors: {amb: "salle", ciel: "#140c08", brume: ["#2a1a10", 40000, 90000], hemi: ["#ffe2c4", "#4a3022", 0.6], soleil: {c: "#ffd9a8", i: 1.5, dir: DIR_LAMPE, ombre: 700},
		etal: {expo: 1.2, sat: 0.2, balance: "#fff2e2", vignette: 0.35, ao: 0.6}, plageNette: 520, cleAuto: false} as P,
	/** gros plan de dehors (main, Léo collé au verre) : ombres serrées */
	dehorsProche: {amb: "salle", ciel: "#140c08", brume: ["#2a1a10", 40000, 90000], hemi: ["#ffe2c4", "#4a3022", 0.7], soleil: {c: "#ffd9a8", i: 1.5, dir: DIR_LAMPE, ombre: 260},
		face: {c: "#fff0e0", i: 2.2, az: 0, el: 8}, etal: {expo: 1.2, sat: 0.2, balance: "#fff2e2", vignette: 0.3}, plageNette: 120, cleAuto: false} as P,
	/** minuit, lampe éteinte (21a avant l'allumage) : lune bleue par la fenêtre */
	dehorsNuit: {amb: "nuit", ciel: "#04060e", brume: ["#0a0e1c", 40000, 90000], hemi: ["#5a6aa8", "#14141e", 0.35], soleil: {c: "#9ab0ff", i: 0.8, dir: [130 * ECH / 40, 120 * ECH / 40, -60 * ECH / 40], ombre: 700},
		etal: {expo: 1.25, sat: 0.12, vignette: 0.45}, plageNette: 520, cleAuto: false} as P,
	/** dans la ville : lumière de la lampe du salon (chaude, de côté-haut), ciel de verre crème ; visages débouchés de face */
	dedans: {amb: "jour", ciel: "#3a2a1e", brume: ["#d8b890", 3000, 60000], hemi: ["#fff0dc", "#c4ccd8", 1.35], soleil: {c: "#ffe2b8", i: 2.3, dir: DIR_LAMPE, ombre: 70},
		face: {c: "#f0eaff", i: 3.2, az: 0, el: 8}, ombreSoleil: true, etal: {expo: 1.1, sat: 0.14, pastel: 0.15, balance: "#fbf6ff"}} as P,
	/** dans la ville, gros plans */
	dedansProche: {amb: "jour", ciel: "#3a2a1e", brume: ["#d8b890", 3000, 60000], hemi: ["#fff0dc", "#c4ccd8", 1.35], soleil: {c: "#ffe2b8", i: 2.3, dir: DIR_LAMPE, ombre: 25},
		face: {c: "#f0eaff", i: 3.2, az: 0, el: 8}, ombreSoleil: true, etal: {expo: 1.1, sat: 0.14, pastel: 0.15, balance: "#fbf6ff"}} as P,
	/** dans la ville la nuit (20-22) : bleu, réverbères chauds */
	dedansNuit: {amb: "nuit", ciel: "#060a1a", brume: ["#141c36", 3000, 60000], hemi: ["#7a8ad8", "#2a3050", 0.9], soleil: {c: "#b8c8ff", i: 1.2, dir: [130 * ECH / 40, 120 * ECH / 40, -60 * ECH / 40], ombre: 70},
		face: {c: "#c8d0ff", i: 1.8, az: 0, el: 8}, etal: {expo: 1.2, sat: 0.1}} as P,
	/** dans la ville pendant la secousse : plus sombre, ombres qui bougent */
	dedansTempete: {amb: "jour", ciel: "#2a2018", brume: ["#a89888", 150, 4000], hemi: ["#f0e8e0", "#a8b0c0", 1.1], soleil: {c: "#ffe2b8", i: 1.6, dir: DIR_LAMPE, ombre: 60},
		face: {c: "#f0eaff", i: 3.0, az: 0, el: 8}, etal: {expo: 1.1, sat: 0.1, pastel: 0.15}} as P,
};
/** Éclairage de la nuit qui s'allume (21a) : k = 0 lampe éteinte → 1 allumée. */
export const eclAllumage = (k: number): P => {
	const a = ECL_BOULE.dehorsNuit, b = ECL_BOULE.dehors, m = (x: number, y: number) => x + (y - x) * k;
	return {...(k < 0.5 ? a : b), hemi: [k < 0.5 ? "#5a6aa8" : "#ffe2c4", k < 0.5 ? "#14141e" : "#4a3022", m(0.35, 0.6)], soleil: {...(k < 0.5 ? a.soleil : b.soleil), i: m(0.8, 1.5)}};
};
const LieuB: React.FC<{t: number}> = ({t}) => <LieuBoule t={t} />;
export const LIEUX_BOULE = {
	boule: {O: BOULE.O, Comp: LieuB, ecl: ECL_BOULE.dedans},
};
