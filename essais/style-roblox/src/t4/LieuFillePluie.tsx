// « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026) : décors de référence. Une même ville moderne (immeubles de 4 à 8
// étages enduits clairs et briques, balcons, climatiseurs, enseignes en français, câbles entre les toits, réverbères) vue sous la pluie,
// avec ses taches de couleur franche (portail rouge, bateau orange, stores). Une zone construite à la fois (prop `zone`) pour la mémoire.
// Échelle t4 : un personnage mesure 5 (tête à y ≈ 4,7 debout, ≈ 4,3 assis). Repères `FP` en coordonnées du MONDE (chaque zone a son
// origine `FP.<zone>.O`, loin des autres). La pluie, le plafond de nuages et les rayons sont posés à la racine (coordonnées monde).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {Halo, Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {matLumi} from "./Mat4";
import {affiche, murAffiches, calecon, calendrier, cadranHorloge, carrelage, carteVille, dallesToit, enseigne, envPluie, facade, mat, papierPeint, parquet, paves, store, tissu, toitGravier, trottoir, uni, vitrine} from "./MatFillePluie";
import {Reflector} from "three/examples/jsm/objects/Reflector.js";
import {CielDome, FlaqueCiel, GouttesVitre, MerNuages, PlafondNuages, PluieForte, RayonSoleil, RayonsFenetre, Vapeur, colonneRayon} from "./FXFillePluie";
import {RameTrain, RAME} from "../../../../bibliotheque/three/decors/RameTrain";
import {NuagesVolume} from "../../../../bibliotheque/three/decors/NuagesVolume";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {BateauPneumatique, Citadine, MachineLaver, PanneauRoute, Parapluie} from "../../../../bibliotheque/three/objets/ObjetsPluie";
import {Herbe, LingeFil} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Banc} from "../../../../bibliotheque/three/objets/Ecole";
import {Ballons} from "../../../../bibliotheque/three/objets/ObjetsFete";

const rad = THREE.MathUtils.degToRad;
const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const alea = (s: number) => {let a = s >>> 0; return () => {a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296;};};
const LOTS = new Map<string, {m: THREE.Material; g: THREE.BufferGeometry}[]>();
const lotCache = (cle: string, f: (L: Lot) => void) => {let l = LOTS.get(cle); if (!l) {const L = new Lot(); f(L); l = L.fusion(); LOTS.set(cle, l);} return l;};
const GEOS = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = GEOS.get(k); if (!g) {g = f(); GEOS.set(k, g);} return g;};

// ================================================================ repères
export type ZoneFP = "rue" | "laverie" | "toit" | "salon" | "train" | "inondee" | "ciel" | "mariage" | "kermesse" | "mamie" | "triptyque";
const O = {rue: [0, 0, 0] as V3, laverie: [2000, 0, 0] as V3, toit: [4000, 0, 0] as V3, salon: [6000, 11, 0] as V3, train: [8000, 0, 0] as V3, inondee: [10000, 0, 0] as V3,
	ciel: [12000, 3000, 0] as V3, mariage: [14000, 0, 0] as V3, kermesse: [15000, 0, 0] as V3, mamie: [16000, 0, 0] as V3, triptyque: [18000, 0, 0] as V3};
/** direction du soleil sur le toit (vers la source) : il vient de derrière le portail (−z) et de haut */
const SOLEIL_TOIT = new THREE.Vector3(0, 1, -0.7).normalize();
const CIEL_Y = {rue: 70, toit: 40, inondee: 75, laverie: 70, salon: 70};
/** point du plafond de nuages au-dessus de `cible` (monde) le long du soleil */
const trouAuDessus = (cible: V3, y: number, dir = SOLEIL_TOIT): V3 => {const k = (y - cible[1]) / dir.y; return [cible[0] + dir.x * k, y, cible[2] + dir.z * k];};
const T0 = O.toit, S0 = O.salon, I0 = O.inondee, C0 = O.ciel;
export const FP = {
	O,
	/** rue : chaussée x −6…6 (pavés), trottoirs x ±6…±9 (dessus y 0,25), façades à x = ±9 de z −230 à 80, rue transversale à z ≈ −70 */
	rue: {O: O.rue, affiches: [-8.85, 3.6, 0] as V3, affichesZ: [-6, -3.6, -1.2, 1.2, 3.6, 6], villesAffiches: [3, 0, 1, 2, 4, 0],
		/** Malo arrive (3a) : marche vers +z au milieu du trottoir droit puis de la chaussée */ malo: [2, 0, -24] as V3, trottoirY: 0.25, passants: [[-7.4, 0.25, -14], [7.4, 0.25, 8], [-7.4, 0.25, 22]] as V3[]},
	/** laverie : salle x −7…7, z −20…0 (vitrine à z 0, porte x 3,5…6,5), plafond 7,6 ; machines contre le mur −x (hublots vers +x) */
	laverie: {O: O.laverie, entree: add(O.laverie, [5, 0, -1.5]), comptoir: add(O.laverie, [3.5, 3.05, -17.2]), sora: add(O.laverie, [3.5, 0, -18.9]), malo: add(O.laverie, [3.5, 0, -12.8]),
		machines: [-3.4, -6.3, -9.2, -12.1, -15].map((z) => add(O.laverie, [-5.7, 0, z])), hublot: (i: number) => add(O.laverie, [-4.35, 1.55, [-3.4, -6.3, -9.2, -12.1, -15][i]]), banc: add(O.laverie, [5.8, 0, -11.5])},
	/** toit : dalles y 0 (x −16…16, z −16…12), acrotère 1,2 ; portail rouge (poteaux à x ±3,1, z −6, linteau y 8,5) ; flaque sous le portail */
	toit: {O: T0, portail: add(T0, [0, 0, -6]), flaque: add(T0, [0, 0, -4.8]), flaqueR: 2.1,
		/** Sora devant le portail, face +z (1a, 7a) */ sora: add(T0, [0, 0, -2.2]),
		/** fil à linge (bouts, y 6,4) et le caleçon (milieu du caleçon, sous le fil) */ lingeA: add(T0, [-14, 6.4, 4]), lingeB: add(T0, [-3, 6.4, 4]), calecon: add(T0, [-6.4, 4.8, 4]),
		/** porte de la cage d'escalier (seuil, face +z) et place de Nao devant */ porte: add(T0, [-10, 0, -6.95]), nao: add(T0, [-10, 0, -4.6]),
		chateau: add(T0, [11, 0, -10]), cielY: CIEL_Y.toit, soleilDir: [SOLEIL_TOIT.x, SOLEIL_TOIT.y, SOLEIL_TOIT.z] as V3, trouAuDessus: (cible: V3) => trouAuDessus(cible, CIEL_Y.toit)},
	/** salon (2e étage, sol y 11) : x −8…8, z −6…6, plafond 8 ; canapé contre le mur du fond (z −6), fenêtre sur le mur +x */
	salon: {O: S0, sieges: [add(S0, [-1.6, 0, -3.55]), add(S0, [1.6, 0, -3.55])] as V3[], assiseY: S0[1] + 1.42, derriereCanape: [add(S0, [-1.7, 0, -6.6]), add(S0, [1.7, 0, -6.6])] as V3[],
		fenetre: add(S0, [8, 4.2, 0]), devantFenetre: [add(S0, [6.4, 0, -1.3]), add(S0, [6.4, 0, 1.3])] as V3[], horloge: add(S0, [0, 6.3, -5.9]), calendrier: add(S0, [-5.6, 4.4, -5.92]),
		lampe: add(S0, [4.9, 5.5, -4.8]), balcon: add(S0, [31.7, -5, 0]), bateau: add(S0, [27.6, -6.8, 2]), eauY: S0[1] - 6.8},
	/** rame de nuit : passagers assis côté −x à x −3,5 (lacet 90, regardent +x), z ±1,2 ; plan de ligne au-dessus des portes */
	train: {O: O.train, sieges: [add(O.train, [-RAME.assisX, 0, -1.2]), add(O.train, [-RAME.assisX, 0, 1.2])] as V3[], siegesFace: [add(O.train, [RAME.assisX, 0, -1.2]), add(O.train, [RAME.assisX, 0, 1.2])] as V3[],
		assiseY: RAME.assiseY, plans: RAME.plans.map((p) => add(O.train, p)), ecran: add(O.train, RAME.ecran)},
	/** ville inondée : eau à y 4,5 ; balcon du 1er étage sur la façade x = −9 (sol y 6,4, z 6), bateau dessous, sauveteur dedans */
	inondee: {O: I0, eauY: 4.5, balcon: add(I0, [-7.6, 6.4, 6]), papa: add(I0, [-7.9, 6.4, 6]), bateau: add(I0, [-3.4, 4.5, 6.2]), sauveteur: add(I0, [-3.0, 4.8, 5.4]), fleuve: add(I0, [105, 4.5, 0])},
	/** au-dessus des nuages : îlot de prairie (dessus y 0 local), mer de nuages continue à y −11 (l'îlot y est posé), ville tout en bas (y −1100) par une trouée de rayon 20 en (26,7 ; −10,1) */
	ciel: {O: C0, ilot: C0, ilotR: 8.6, chute: add(C0, [0, 22, 9]), trouee: add(C0, [26.7, -11, -10.1])},
	mariage: {O: O.mariage, couple: add(O.mariage, [0, 0, 8]), marches: add(O.mariage, [0, 0, 3])},
	kermesse: {O: O.kermesse, stand: add(O.kermesse, [0, 0, -6]), caisse: add(O.kermesse, [2.6, 3.0, -4.2])},
	/** mamie : sol du balcon (1er étage) face +z */ mamie: {O: O.mamie, balcon: add(O.mamie, [0, 6.4, 1.2])},
	/** triptyque : trois rues ensoleillées (x local 0, 500, 1000) ; portail et flaque à z −8 dans chacune ; monument à z −260 */
	triptyque: {O: O.triptyque, rues: [0, 500, 1000].map((x) => add(O.triptyque, [x, 0, 0])), monuments: ["londres", "newyork", "paris"] as const},
};

// ================================================================ lumières
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_FP: Record<"pluie" | "laverie" | "salonNuit" | "salonGris" | "salonMatin" | "train" | "inondee" | "ciel" | "ete", P> = {
	/** ville sous la pluie : gris-bleu lumineux, jamais noir */
	pluie: {amb: "jour", ciel: "#8a94a6", brume: ["#8e98aa", 30, 420], hemi: ["#ccd6e8", "#4a505c", 1.8], soleil: {c: "#d8e0ee", i: 0.8, dir: [-20, 60, 30], ombre: 40}, face: face("#e0e6f4", 3.4), ombreSoleil: true, etal: {expo: 1.15, sat: 0.12}},
	/** laverie : néons chauds, pluie grise derrière la vitrine */
	laverie: {amb: "salle", ciel: "#4a5464", brume: ["#5a6070", 60, 300], hemi: ["#fff0d8", "#8a8070", 1.45], soleil: {c: "#d8e0ee", i: 0.3, dir: [0, 30, 40], ombre: 30}, face: face("#fff2dc", 3.2), etal: {expo: 1.2, sat: 0.2}},
	salonNuit: {amb: "salle", ciel: "#0c1424", brume: ["#141c30", 60, 400], hemi: ["#ffd8a8", "#3a2a20", 0.75], soleil: {c: "#8a9ac8", i: 0.3, dir: [30, 20, 0], ombre: 20}, face: face("#ffe2c0", 2.8), etal: {expo: 1.2, sat: 0.2}},
	salonGris: {amb: "salle", ciel: "#8a94a6", brume: ["#9aa2b0", 80, 400], hemi: ["#d8dee8", "#7a7068", 1.5], soleil: {c: "#e0e6f0", i: 0.9, dir: [40, 30, 0], ombre: 20}, face: face("#eef0f8", 3), etal: {expo: 1.15, sat: 0.12}},
	/** matin : soleil blanc chaud par la fenêtre (+x), pas d'orange */
	salonMatin: {amb: "jour", ciel: "#8cc4f6", brume: ["#dcecfa", 200, 2000], hemi: ["#fff2e2", "#c8a888", 1.25], soleil: {c: "#fff0d4", i: 2.4, dir: [40, 22, -8], ombre: 20}, face: face("#fff2e0", 2.8), etal: {expo: 1.15, sat: 0.22}},
	/** rame de nuit : intérieur chaud et clair, dehors bleu nuit */
	train: {amb: "salle", ciel: "#060a18", brume: ["#0a1020", 80, 300], hemi: ["#fff4e0", "#5a5048", 1.55], soleil: {c: "#fff4e0", i: 0.4, dir: [0, 40, 0], ombre: 20}, face: face("#fff0dc", 3.0), etal: {expo: 1.15, sat: 0.18}},
	inondee: {amb: "jour", ciel: "#8a94a6", brume: ["#8e98aa", 40, 520], hemi: ["#ccd6e8", "#5a5448", 1.8], soleil: {c: "#d8e0ee", i: 0.9, dir: [-20, 60, 30], ombre: 50}, face: face("#e0e6f4", 3.4), ombreSoleil: true, etal: {expo: 1.15, sat: 0.14}},
	/** au-dessus des nuages : bleu franc, nuages blancs, soleil haut blanc */
	ciel: {amb: "jour", ciel: "#5aa0ee", brume: ["#d6e8fa", 900, 7000], hemi: ["#d8e8ff", "#ffffff", 1.45], soleil: {c: "#fff6e8", i: 3.3, dir: [-20, 50, 30], ombre: 40}, face: face("#f4f8ff", 3), etal: {expo: 1.15, sat: 0.25}},
	/** été / ville au soleil : blanc chaud, ciel bleu */
	ete: {amb: "jour", ciel: "#8cc4f6", brume: ["#dcecfa", 300, 2400], hemi: ["#c8e0ff", "#d4c8b0", 1.5], soleil: {c: "#fff3de", i: 3.2, dir: [-30, 46, 34], ombre: 60}, face: face("#f4f6ff", 3), ombreSoleil: true, etal: {expo: 1.18, sat: 0.2}},
};

// ================================================================ immeubles
type Bat = {x: number; z: number; w: number; d: number; h: number; v: number; y0?: number};
const ETAGE = 5.5;
/** quartier en grille : îlots de `pas` (rues de 14), 2 × 2 immeubles par îlot, sauf où `exclu(x, z)` */
const grille = (graine: number, R: number, y0: number, exclu: (x: number, z: number) => boolean, pas = 46, etages: [number, number] = [4, 8]): Bat[] => {
	const r = alea(graine), out: Bat[] = [], s = pas - 14;
	for (let bx = -R; bx <= R; bx += pas) for (let bz = -R; bz <= R; bz += pas) {
		for (const [ix, iz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
			const x = bx + (ix * s) / 4, z = bz + (iz * s) / 4; if (exclu(x, z)) continue;
			const n = etages[0] + Math.floor(r() * (etages[1] - etages[0] + 1));
			out.push({x, z, w: s / 2 - 0.4, d: s / 2 - 0.4, h: n * ETAGE + 1, v: r() < 0.22 ? 100 : Math.floor(r() * 6), y0});
		}
	}
	return out;
};
/** rangée de façades le long de z (côté `cote` −1 = x < 0), façade à |x| = `x0`, profondeur 14 */
const rangee = (graine: number, cote: number, x0: number, z0: number, z1: number, y0 = 0, etages: [number, number] = [4, 7], trous: [number, number][] = []): Bat[] => {
	const r = alea(graine), out: Bat[] = []; let z = z0;
	while (z < z1) {const w = 9 + Math.floor(r() * 3) * 3; const zc = z + w / 2; if (!trous.some(([a, b]) => zc > a && zc < b)) {const n = etages[0] + Math.floor(r() * (etages[1] - etages[0] + 1)); out.push({x: cote * (x0 + 7), z: zc, w: 14, d: w - 0.06, h: n * ETAGE + 1, v: r() < 0.25 ? 100 : Math.floor(r() * 6), y0});} z += w;}
	return out;
};
const Immeubles: React.FC<{cle: string; bats: Bat[]; nuit?: boolean; sec?: boolean; details?: number}> = ({cle, bats, nuit = false, sec = false, details = 0}) => {
	const lot = useMemo(() => lotCache(`imm-${cle}-${nuit}-${sec}`, (L) => {
		const r = alea(cle.length * 31 + bats.length), gris = uni("#8a8c90", 0.8), clim = uni("#d8dadc", 0.5, 0.2), noir = uni("#2a2c30", 0.5, 0.4), rouille = uni("#8a6a52", 0.8);
		for (const b of bats) {
			const y0 = b.y0 ?? 0, F = facade(b.v, nuit, sec);
			L.box(F, [b.x, y0 + b.h / 2, b.z], [b.w, b.h, b.d]);
			L.box(toitGravier(), [b.x, y0 + b.h + 0.15, b.z], [b.w, 0.3, b.d]);
			for (const [dx, dz, w, d] of [[0, b.d / 2 - 0.2, b.w, 0.4], [0, -b.d / 2 + 0.2, b.w, 0.4], [b.w / 2 - 0.2, 0, 0.4, b.d], [-b.w / 2 + 0.2, 0, 0.4, b.d]] as [number, number, number, number][]) L.box(gris, [b.x + dx, y0 + b.h + 0.6, b.z + dz], [w, 1.2, d]);
			L.box(uni("#e8e4dc", 0.7), [b.x, y0 + 2 * ETAGE + 0.5, b.z], [b.w + 0.3, 0.35, b.d + 0.3]);
			const nd = details > 0 ? 2 + Math.floor(r() * 3) : 1;
			for (let k = 0; k < nd; k++) L.box(clim, [b.x + (r() - 0.5) * (b.w - 3), y0 + b.h + 1.0, b.z + (r() - 0.5) * (b.d - 3)], [1.6 + r(), 1.2, 1.2]);
			if (r() < 0.4) {const x = b.x + (r() - 0.5) * (b.w - 4), z = b.z + (r() - 0.5) * (b.d - 4); L.add(noir, cylindre(0.08, 0.08, 6, 6), [x, y0 + b.h + 3, z]); L.box(noir, [x, y0 + b.h + 5, z], [2.2, 0.08, 0.08]); L.box(noir, [x, y0 + b.h + 4.2, z], [1.4, 0.08, 0.08]);}
			if (r() < 0.18) {const x = b.x + (r() - 0.5) * (b.w - 6), z = b.z + (r() - 0.5) * (b.d - 6); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.box(rouille, [x + a * 1.4, y0 + b.h + 1.8, z + c * 1.4], [0.25, 3.6, 0.25]); L.add(rouille, cylindre(2.1, 2.1, 3.2, 14), [x, y0 + b.h + 5.2, z]); L.add(rouille, cylindre(0.3, 2.3, 1.2, 14), [x, y0 + b.h + 7.4, z]);}
			// climatiseurs et balcons sur les façades proches
			if (details > 0) for (let k = 0; k < 4; k++) {
				const et = 1 + Math.floor(r() * Math.max(1, b.h / ETAGE - 2)), cote = r() < 0.5 ? 1 : -1, le = r() < 0.5;
				const px = le ? b.x + cote * (b.w / 2 + 0.5) : b.x + (r() - 0.5) * (b.w - 4), pz = le ? b.z + (r() - 0.5) * (b.d - 4) : b.z + cote * (b.d / 2 + 0.5);
				L.box(clim, [px, y0 + et * ETAGE + 1.2, pz], le ? [1.0, 1.1, 1.6] : [1.6, 1.1, 1.0]);
			}
		}
	}), [cle, nuit, sec]);
	return <Maillages lot={lot} ombre={false} />;
};
/** câbles électriques entre points (tubes en chaînette) */
const Cables: React.FC<{cle: string; paires: [V3, V3][]}> = ({cle, paires}) => {
	const g = useMemo(() => geo(`cables-${cle}`, () => {
		const gs = paires.map(([a, b]) => {const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts: THREE.Vector3[] = []; for (let i = 0; i <= 14; i++) {const u = i / 14, p = A.clone().lerp(B, u); p.y -= A.distanceTo(B) * 0.06 * 4 * u * (1 - u); pts.push(p);} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.05, 4);});
		const L = new Lot(); gs.forEach((x) => L.add(uni("#1a1c20", 0.6), x)); return L.fusion()[0].g;
	}), [cle]);
	return <mesh geometry={g} material={uni("#1a1c20", 0.6)} />;
};
/** réverbère moderne (mât gris, crosse, tête plate émissive) ; `lumiere` = intensité d'un vrai Point (0 = aucun) */
const Reverbere: React.FC<{p: V3; ry?: number; lumiere?: number}> = ({p, ry = 0, lumiere = 0}) => <group position={p} rotation={[0, ry, 0]}>
	<mesh geometry={cylindre(0.14, 0.18, 9, 8)} material={uni("#4a4e56", 0.45, 0.6)} position={[0, 4.5, 0]} />
	<mesh geometry={boite(0.18, 0.18, 2.2)} material={uni("#4a4e56", 0.45, 0.6)} position={[0, 8.9, 1.0]} />
	<mesh geometry={boite(0.7, 0.22, 1.2)} material={uni("#3a3e46", 0.4, 0.6)} position={[0, 8.8, 2.0]} />
	<mesh geometry={boite(0.5, 0.04, 0.9)} material={matLumi("#ffe6b8", 1.6)} position={[0, 8.67, 2.0]} />
	{lumiere > 0 && <Point p={[0, 8.2, 2.0]} c="#ffdcaa" i={lumiere} portee={20} />}
</group>;
/** flaques sombres et brillantes au sol (reflets par la carte d'environnement) */
const Flaques: React.FC<{cle: string; n: number; x: [number, number]; z: [number, number]; y: number}> = ({cle, n, x, z, y}) => {
	const {gl} = useThree();
	const m = useMemo(() => mat("fp-flaque", () => new THREE.MeshStandardMaterial({color: "#2a3040", roughness: 0.04, metalness: 0.75, envMapIntensity: 1.3})) as THREE.MeshStandardMaterial, []);
	if (!m.envMap) m.envMap = envPluie(gl);
	const g = useMemo(() => geo(`flaques-${cle}`, () => {
		const r = alea(cle.length * 7 + n), L = new Lot();
		for (let i = 0; i < n; i++) {const s = new THREE.Shape(); const R = 0.8 + r() * 2.2, k = 0.5 + r() * 0.5; for (let a = 0; a <= 24; a++) {const t = (a / 24) * Math.PI * 2, rr = R * (1 + 0.18 * Math.sin(t * 3 + i) + 0.1 * Math.sin(t * 5 + i * 2)); const px = Math.cos(t) * rr, pz = Math.sin(t) * rr * k; if (a === 0) s.moveTo(px, pz); else s.lineTo(px, pz);} L.add(m, new THREE.ShapeGeometry(s).rotateX(Math.PI / 2), [x[0] + r() * (x[1] - x[0]), y, z[0] + r() * (z[1] - z[0])], [0, r() * 6, 0]);}
		return L.fusion()[0].g;
	}), [cle]);
	return <mesh geometry={g} material={m} renderOrder={1} />;
};

// ================================================================ rue
const FILET_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FILET_F = /* glsl */ `uniform float uT; varying vec2 vUv;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){ float x = abs(vUv.x - 0.5) * 2.0; float lar = 0.55 + 0.45 * vUv.y; float bord = smoothstep(lar, lar * 0.5, x);
	float n = vn(vec2(vUv.x * 9.0, vUv.y * 14.0 + uT * 9.0)) * 0.6 + vn(vec2(vUv.x * 23.0, vUv.y * 30.0 + uT * 14.0)) * 0.4;
	float a = bord * (0.25 + 0.55 * smoothstep(0.35, 0.8, n)); vec3 c = mix(vec3(0.62, 0.68, 0.76), vec3(0.92, 0.95, 1.0), smoothstep(0.5, 0.9, n));
	gl_FragColor = vec4(clamp(c, 0.0, 1.0), clamp(a, 0.0, 1.0)); }`;
/** filet d'eau qui tombe (gouttière qui déborde) : plan `w` × `h`, face +z, plus large en haut */
const FiletEau: React.FC<{t: number; w?: number; h?: number}> = ({t, w = 0.4, h = 6.6}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: FILET_V, fragmentShader: FILET_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {uT: {value: 0}}}), []);
	m.uniforms.uT.value = t;
	return <mesh geometry={geo(`filet${w}-${h}`, () => new THREE.PlaneGeometry(w, h))} material={m} renderOrder={4} />;
};
const RueFP: React.FC<{t: number; sec?: boolean}> = ({t, sec = false}) => {
	const {gl} = useThree();
	const lot = useMemo(() => lotCache(`rue-${sec}`, (L) => {
		const PV = paves(sec), TR = trottoir(sec), bord = uni("#9a9ca0", 0.6);
		L.box(PV, [0, -0.1, -80], [12, 0.2, 340]); L.box(PV, [0, -0.1, -70], [400, 0.2, 14]);
		for (const s of [-1, 1]) {L.box(TR, [s * 7.5, 0.125, -80], [3, 0.25, 340]); L.box(bord, [s * 6.05, 0.13, -80], [0.12, 0.26, 340]);}
		// boutiques : vitrine, enseigne, store
		const shops: [number, number, string, string, string][] = [[-1, 18, "BOULANGERIE", "#a8742a", "#c8463c"], [-1, -20, "PHARMACIE", "#2a8a4a", "#2a8a4a"], [1, 20, "CAFÉ DES AMIS", "#7a2a2a", "#d8a830"], [1, -2, "TABAC", "#c81e1e", "#c81e1e"], [1, -26, "PRESSING", "#2a5a9a", "#2a5a9a"], [-1, 40, "FLEURISTE", "#5a8a3a", "#e86a8a"], [1, -48, "LAVERIE", "#3a8a8a", "#3a9aa0"]];
		shops.forEach(([s, z, nom, fond, sto], i) => {
			L.add(vitrine(i), boite(0.3, 6, 11.4), [s * 9.1, 3.25, z]);
			L.add(enseigne(nom, fond), new THREE.PlaneGeometry(9, 1.3), [s * 8.88, 7.0, z], [0, -s * Math.PI / 2, 0]); L.box(uni("#2a2c30", 0.5), [s * 8.97, 7.0, z], [0.14, 1.45, 9.2]);
			L.add(store(sto, "#f4f0e8"), boite(3.0, 0.08, 10.6), [s * 7.75, 5.9, z], [0, 0, s * rad(16)]);
		});
		// mur aveugle des affiches
		L.box(uni("#a8a6a0", 0.8), [-9.1, 3.4, 0], [0.24, 6.8, 18]);
		L.box(uni("#6a6c70", 0.7), [-9.0, 0.4, 0], [0.3, 0.8, 18]);
		L.add(murAffiches(), new THREE.PlaneGeometry(18, 6.8), [-8.975, 3.4, 0], [0, Math.PI / 2, 0]);
		// tuyau de descente (z −8,3) et gouttière en haut du mur
		const zinc = uni("#7a8088", 0.35, 0.6), zincF = uni("#5a6068", 0.4, 0.6);
		L.add(zinc, cylindre(0.17, 0.17, 6.5, 12), [-8.72, 3.55, -8.3]); L.add(zinc, cylindre(0.17, 0.17, 0.7, 12), [-8.5, 0.35, -8.3], [0, 0, rad(50)]);
		for (const y of [1.6, 3.6, 5.6]) L.box(zincF, [-8.85, y, -8.3], [0.3, 0.12, 0.46]);
		L.box(zinc, [-8.6, 6.98, 0], [0.5, 0.32, 18.2]); L.box(zincF, [-8.38, 7.12, 0], [0.06, 0.12, 18.2]);
		// mobilier : bornes, poubelle, arceaux vélos, abri
		for (let z = -60; z < 60; z += 6) if (Math.abs(z) > 10) L.add(uni("#3a3e46", 0.5, 0.5), cylindre(0.15, 0.18, 1.2, 8), [6.6, 0.85, z]);
		L.add(uni("#2a5a3a", 0.6), cylindre(0.5, 0.45, 1.6, 10), [7.8, 1.05, 12]);
		for (const z of [28, 30, 32]) L.add(uni("#5a5e66", 0.4, 0.6), new THREE.TorusGeometry(0.8, 0.06, 6, 14, Math.PI), [-7.6, 0.25, z], [0, Math.PI / 2, 0]);
	}), [sec]);
	const [pv, tr] = [paves(sec), trottoir(sec)];
	if (!sec && !pv.envMap) {const e = envPluie(gl); pv.envMap = e; pv.envMapIntensity = 0.9; tr.envMap = e; tr.envMapIntensity = 0.6; pv.needsUpdate = tr.needsUpdate = true;}
	const bats = useMemo(() => [...rangee(11, -1, 9, -236, 84, 0, [4, 7], [[-78, -62]]), ...rangee(12, 1, 9, -236, 84, 0, [4, 7], [[-78, -62]]), {x: 0, z: -252, w: 40, d: 14, h: 6 * ETAGE + 1, v: 2},
		...grille(13, 240, 0, (x, z) => Math.abs(x) < 34 || (Math.abs(z + 70) < 14 && Math.abs(x) < 200), 46, [5, 8])], []);
	const caniveau = useMemo(() => mat("fp-caniveau", () => {const t = new THREE.CanvasTexture((() => {const c = document.createElement("canvas"); c.width = 32; c.height = 128; const g = c.getContext("2d")!; g.fillStyle = "#3a4250"; g.fillRect(0, 0, 32, 128); for (let i = 0; i < 18; i++) {g.fillStyle = "rgba(200,215,235,0.5)"; g.fillRect(Math.random() * 28, Math.random() * 128, 3, 10 + Math.random() * 14);} return c;})()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 60); return new THREE.MeshStandardMaterial({map: t, roughness: 0.1, metalness: 0.3, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.15});}) as THREE.MeshStandardMaterial, []);
	if (caniveau.map) caniveau.map.offset.y = -t * 0.9;
	const R = FP.rue;
	return <>
		<Immeubles cle="rue" bats={bats} details={1} sec={sec} />
		<Maillages lot={lot} ombre />
		{!sec && [-1, 1].map((s) => <mesh key={s} geometry={boite(0.4, 0.02, 340)} material={caniveau} position={[s * 5.8, 0.012, -80]} />)}
		{R.affichesZ.map((z, i) => <group key={i} position={[R.affiches[0], R.affiches[1], z]} rotation={[0, Math.PI / 2, (i % 2 ? 1 : -1) * rad(1.5)]}>
			<mesh geometry={geo("affiche", () => new THREE.PlaneGeometry(2, 2.8))} material={affiche(R.villesAffiches[i])} />
			{i % 2 === 0 && <mesh geometry={geo("coin", () => {const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([1, 1.4, 0, 0.55, 1.4, 0, 1, 0.95, 0], 3)); g.computeVertexNormals(); return g;})} material={uni("#e4e0d4", 0.8, 0, 0, {side: THREE.DoubleSide})} position={[-0.02, -0.02, 0.12]} rotation={[0.25, -0.4, 0]} />}
		</group>)}
		{!sec && <group position={[-8.78, 3.6, 0]} rotation={[0, Math.PI / 2, 0]}><GouttesVitre w={16} h={4.6} t={t} densite={0.2} vitesse={0.6} c="#d8dce6" o={0.5} /></group>}
		{!sec && <group position={[-8.5, 3.75, -7.6]} rotation={[0, Math.PI / 2, 0]}><FiletEau t={t} /></group>}
		{!sec && <Flaques cle="rue" n={22} x={[-5, 5]} z={[-60, 40]} y={0.015} />}
		{!sec && <Flaques cle="rue-tr" n={8} x={[6.5, 8.5]} z={[-40, 40]} y={0.265} />}
		{[-36, -12, 12, 36].map((z, i) => <Reverbere key={i} p={[i % 2 ? 7.6 : -7.6, 0.25, z]} ry={i % 2 ? -Math.PI / 2 : Math.PI / 2} lumiere={sec ? 0 : i < 3 ? 26 : 0} />)}
		{[[-4.4, -42, "#6a7a8a"], [-4.4, -24, "#c8402e"], [4.4, 26, "#e8e4dc"], [4.4, 44, "#3a4a5a"], [-4.4, 32, "#d8b040"], [4.4, -36, "#5a5e66"]].map(([x, z, c], i) =>
			<group key={i} position={[x as number, 0, z as number]} rotation={[0, (x as number) < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} scale={0.9}><Citadine c={c as string} mouillee={sec ? 0 : 0.8} /></group>)}
		<Cables cle="rue" paires={[[[-9, 30, -30], [9, 27, -18]], [[-9, 26, 10], [9, 29, 26]], [[-9, 22, 50], [9, 24, 40]], [[-9, 31, -60], [9, 28, -50]]]} />
		<group position={[7.8, 0.25, -6]}><PanneauRoute type="sens" /></group>
	</>;
};

// ================================================================ laverie
const PASSANTS: {x: number; z: number; v: number; c: string; p: string}[] = [{x: -20, z: 8.5, v: 2.2, c: "#2a3040", p: "#c8402e"}, {x: 6, z: 11, v: -1.8, c: "#4a3a2e", p: "#1e2a40"}, {x: 22, z: 9.5, v: 1.6, c: "#3a4a3e", p: "#e8c84a"}, {x: -4, z: 13, v: -2.4, c: "#5a5e66", p: "#2a2a2e"}];
/** passants sous la pluie derrière la vitrine : silhouettes en manteau sous parapluie, qui marchent le long de la rue (x bouclé sur ±34) */
const PassantsPluie: React.FC<{t: number}> = ({t}) => <>{PASSANTS.map((q, i) => {
	const x = ((((q.x + q.v * t) + 34) % 68) + 68) % 68 - 34, ph = t * Math.abs(q.v) * 1.4 + i, dir = q.v > 0 ? Math.PI / 2 : -Math.PI / 2;
	return <group key={i} position={[x, 0, q.z]} rotation={[0, dir, 0]}>
		{[-1, 1].map((s) => <mesh key={s} geometry={boite(0.6, 1.9, 0.6)} material={uni("#2a2c32", 0.7)} position={[s * 0.36, 0.95, Math.sin(ph + (s > 0 ? Math.PI : 0)) * 0.35]} />)}
		<mesh geometry={boite(1.7, 2.4, 1.0)} material={uni(q.c, 0.75)} position={[0, 3.0, 0]} />
		<mesh geometry={boite(1.05, 1.05, 1.05)} material={uni("#c89a7a", 0.6)} position={[0, 4.75, 0]} />
		<group position={[0.7, 2.9, 0.4]}><Parapluie c={q.p} mouille={1} /></group>
	</group>;
})}</>;
const LaverieFP: React.FC<{t: number}> = ({t}) => {
	const lot = useMemo(() => lotCache("laverie", (L) => {
		const mur = papierPeint("#efe6d4"), carM = carrelage("#a8d4c8", "#f2f4f0", 8, [2.4, 2.4]), sol = carrelage("#f2f4f0", "#8ac4b4", 8, [4, 4]), plaf = uni("#f4f2ec", 0.9), bois = uni("#a8743e", 0.55), boisF = uni("#7a5230", 0.6), alu = uni("#b8bcc2", 0.3, 0.8);
		L.box(sol, [0, -0.1, -10], [14, 0.2, 20]); L.box(plaf, [0, 7.7, -10], [14, 0.2, 20]);
		for (const s of [-1, 1]) {L.box(carM, [s * 7.1, 1.6, -10], [0.2, 3.2, 20]); L.box(mur, [s * 7.1, 5.45, -10], [0.2, 4.5, 20]);}
		L.box(carM, [0, 1.6, -20.1], [14, 3.2, 0.2]); L.box(mur, [0, 5.45, -20.1], [14, 4.5, 0.2]);
		// vitrine (montants) z = 0
		for (const x of [-7, -3.5, 0, 3.4, 6.6]) L.box(alu, [x, 3.8, 0], [0.22, 7.6, 0.25]);
		L.box(alu, [0, 7.4, 0], [14.2, 0.5, 0.3]); L.box(alu, [0, 0.4, 0], [14.2, 0.8, 0.3]); L.box(alu, [0, 6.6, 0], [14.2, 0.15, 0.25]);
		// comptoir
		L.box(bois, [3.5, 3.0, -17.2], [7.2, 0.18, 1.6]); L.box(boisF, [3.5, 1.45, -16.55], [7.0, 2.9, 0.18]); L.box(boisF, [-0.05, 1.45, -17.2], [0.18, 2.9, 1.4]);
		// étagères derrière le comptoir, lessives
		for (const y of [3.6, 5.0, 6.4]) L.box(bois, [4, y, -19.7], [6, 0.12, 0.7]);
		const r = alea(5); for (const y of [3.6, 5.0, 6.4]) for (let k = 0; k < 7; k++) L.box(uni(["#e8c84a", "#5a8ac8", "#e86a4a", "#f4f0e8", "#6ab08a"][Math.floor(r() * 5)], 0.5), [1.4 + k * 0.82, y + 0.45, -19.6], [0.55, 0.78, 0.45]);
		L.box(uni("#2a2c30", 0.4), [5.6, 3.4, -17.3], [1.2, 0.6, 0.8]);
		// table à plier le linge
		L.box(uni("#f4f2ec", 0.5), [-5.5, 2.6, -18.2], [2.6, 0.14, 2.4]); L.box(alu, [-5.5, 1.3, -18.2], [2.2, 2.6, 0.12]);
		// tableau des prix
		L.add(enseigne("LAVAGE 6 €  ·  SÉCHAGE 2 €", "#2a6a6a", "#ffffff", 1024), new THREE.PlaneGeometry(7, 1.0), [6.95, 6.2, -10], [0, -Math.PI / 2, 0]);
		// néons (tubes)
		for (const x of [-2.5, 3]) L.add(matLumi("#fff1d8", 1.8), boite(0.22, 0.12, 16), [x, 7.55, -10]);
	}), []);
	const glace = useMemo(() => mat("fp-vitrine-verre", () => new THREE.MeshStandardMaterial({color: "#c8d4dc", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false})), []);
	const buee = useMemo(() => mat("fp-buee", () => {const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d")!; const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "rgba(255,255,255,0.0)"); d.addColorStop(0.6, "rgba(240,244,248,0.06)"); d.addColorStop(1, "rgba(240,244,248,0.22)"); g.fillStyle = d; g.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false});}), []);
	const dehors = useMemo(() => [...rangee(21, 1, 0, -40, 60, 0, [4, 6]).map((b) => ({...b, x: b.z, z: 27, w: b.d, d: 14})), ...grille(22, 200, 0, (x, z) => z < 36 && z > -30, 46, [4, 7])], []);
	const lin = [["#5a5e66", "#d8dde4", "#3a5a9a"], ["#c8463c", "#e8c84a"], [], ["#7a9a5a", "#d8dde4", "#5a5e66", "#e86a8a"], ["#3a5a9a"]];
	return <>
		<Maillages lot={lot} ombre={false} />
		<Immeubles cle="laverie-dehors" bats={dehors} />
		<mesh geometry={boite(400, 0.2, 40)} material={paves()} position={[0, -0.15, 20]} />
		<mesh geometry={boite(400, 0.25, 4)} material={trottoir()} position={[0, 0.0, 2.2]} />
		<mesh geometry={geo("lav-verre", () => new THREE.PlaneGeometry(14, 6.0))} material={glace} position={[0, 3.6, 0.02]} />
		<mesh geometry={geo("lav-buee", () => new THREE.PlaneGeometry(14, 6.0))} material={buee} position={[0, 3.6, -0.05]} rotation={[0, Math.PI, 0]} />
		<group position={[0, 3.6, 0.12]}><GouttesVitre w={14} h={6} t={t} densite={0.35} c="#b8c4d4" o={0.85} /></group>
		<PassantsPluie t={t} />
		<mesh geometry={geo("lav-ens", () => new THREE.PlaneGeometry(9, 0.9))} material={enseigne("LAVERIE", "#2a6a6a")} position={[-1.8, 6.95, 0.2]} />
		{FP.laverie.machines.map((p, i) => <group key={i} position={[p[0] - O.laverie[0], 0, p[2]]} rotation={[0, Math.PI / 2, 0]}><MachineLaver t={t + i * 0.37} tourne={lin[i].length ? 0.55 + 0.1 * i : 0} linge={lin[i]} porte={i === 2 ? 0.55 : 0} /></group>)}
		{[[-4, 0], [-4, 3.35], [-7, 0], [-7, 3.35]].map(([z, y], i) => <group key={"s" + i} position={[5.7, y, z]} rotation={[0, -Math.PI / 2, 0]}><MachineLaver t={t} seche tourne={i < 2 ? 0.4 : 0} linge={i < 2 ? ["#d8dde4", "#c8463c", "#e8c84a"] : []} /></group>)}
		<Banc p={[5.6, 0, -11.6]} ry={-Math.PI / 2} long={4.8} />
		{[[-2.5, -5], [-2.5, -15], [3, -9]].map(([x, z], i) => <Point key={i} p={[x, 7.1, z]} c="#ffe6c0" i={34} portee={17} />)}
	</>;
};

// ================================================================ toit
const MATS_PORTAIL = () => ({rouge: uni("#e2401c", 0.32, 0.05), noir: uni("#1c1c20", 0.5, 0.2), corde: uni("#d8c08a", 0.9)});
/** petit portail rouge (deux poteaux, linteau galbé à chapeau noir, traverse, corde tressée et papiers) ; origine au sol au centre, face +z ; ~8,6 de haut */
export const PortailRouge: React.FC<{s?: number}> = ({s = 1}) => {
	const lot = useMemo(() => lotCache("portail", (L) => {
		const {rouge, noir, corde} = MATS_PORTAIL();
		for (const x of [-3.1, 3.1]) {L.add(rouge, cylindre(0.3, 0.36, 8.0, 16), [x, 4.0, 0]); L.add(noir, cylindre(0.46, 0.5, 0.7, 16), [x, 0.35, 0]);}
		L.box(rouge, [0, 6.5, 0], [7.6, 0.42, 0.36]); L.box(rouge, [0, 7.25, 0], [0.42, 1.1, 0.3]);
		L.box(rouge, [0, 7.95, 0], [8.4, 0.5, 0.6]);
		const k = new THREE.BoxGeometry(1, 0.5, 0.64);
		L.add(rouge, k, [4.6, 8.12, 0], [0, 0, rad(14)], [1.1, 1, 1]); L.add(rouge, k, [-4.6, 8.12, 0], [0, 0, rad(-14)], [1.1, 1, 1]);
		L.box(noir, [0, 8.34, 0], [8.6, 0.24, 0.78]); L.add(noir, k, [4.75, 8.52, 0], [0, 0, rad(16)], [1.2, 0.48, 1.22]); L.add(noir, k, [-4.75, 8.52, 0], [0, 0, rad(-16)], [1.2, 0.48, 1.22]);
		const pts: THREE.Vector3[] = []; for (let i = 0; i <= 20; i++) {const u = i / 20; pts.push(new THREE.Vector3(-2.8 + u * 5.6, 6.05 - 0.35 * 4 * u * (1 - u), 0.25));}
		L.add(corde, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.13, 6), [0, 0, 0]);
		for (const x of [-1.4, 0, 1.4]) {const u = (x + 2.8) / 5.6, y = 6.05 - 0.35 * 4 * u * (1 - u); for (let k2 = 0; k2 < 3; k2++) L.box(uni("#f8f6f0", 0.8), [x + (k2 % 2 ? 0.08 : -0.08), y - 0.3 - k2 * 0.24, 0.3], [0.22, 0.22, 0.02]);}
	}), []);
	return <group scale={s}><Maillages lot={lot} ombre /></group>;
};
/** pots de fleurs (géraniums, hortensias) en couronne autour de (0, 0) à `r` ; angles évitant `trous` (radians) */
const PotsFleurs: React.FC<{r: number; n?: number; eviter?: number[]}> = ({r, n = 9, eviter = []}) => {
	const lot = useMemo(() => lotCache(`pots-${r}-${n}`, (L) => {
		const rr = alea(9), terre = uni("#b8643a", 0.8), terreF = uni("#8a4a2a", 0.85), feuille = uni("#3e7a34", 0.85), feuille2 = uni("#2e6028", 0.85);
		const fleurs = [uni("#e8283a", 0.6, 0, 0.12), uni("#f070a0", 0.6, 0, 0.1), uni("#7a8ae8", 0.6, 0, 0.1), uni("#b07ad8", 0.6, 0, 0.1), uni("#f8f4ee", 0.6, 0, 0.08)];
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2 + 0.3; if (eviter.some((e) => Math.abs(Math.atan2(Math.sin(a - e), Math.cos(a - e))) < 0.45)) continue;
			const R = r + rr() * 0.5, x = Math.cos(a) * R, z = Math.sin(a) * R, s = 0.8 + rr() * 0.5, f = fleurs[i % fleurs.length];
			L.add(terre, cylindre(0.62 * s, 0.45 * s, 1.0 * s, 12), [x, 0.5 * s, z]); L.add(terreF, cylindre(0.66 * s, 0.66 * s, 0.14 * s, 12), [x, 1.0 * s, z]);
			for (let k = 0; k < 6; k++) {const b = rr() * 6.28, d = rr() * 0.4 * s; L.add(k % 2 ? feuille : feuille2, new THREE.IcosahedronGeometry(0.34 * s, 0), [x + Math.cos(b) * d, 1.25 * s + rr() * 0.3, z + Math.sin(b) * d], [rr(), rr(), rr()]);}
			for (let k = 0; k < 7; k++) {const b = rr() * 6.28, d = rr() * 0.45 * s; L.add(f, new THREE.IcosahedronGeometry(0.17 * s, 0), [x + Math.cos(b) * d, 1.5 * s + rr() * 0.35, z + Math.sin(b) * d]);}
		}
	}), [r, n, eviter.join()]);
	return <Maillages lot={lot} ombre={false} />;
};
/** caleçon qui bat au vent (vertex shader partagé), pendu par deux pinces ; origine = milieu du haut */
const UT_CAL = {value: 0};
const matCalecon = () => mat("fp-calecon-vent", () => {
	const m = (calecon() as THREE.MeshStandardMaterial).clone();
	m.onBeforeCompile = (sh) => {sh.uniforms.uTC = UT_CAL; sh.vertexShader = "uniform float uTC;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
		{float k = clamp(-position.y / 1.5, 0.0, 1.0); transformed.z += (sin(uTC * 2.6 + position.x * 2.1) * 0.22 + sin(uTC * 4.3 + position.x * 3.7) * 0.07) * k; transformed.x += sin(uTC * 1.9) * 0.08 * k;}`);};
	m.customProgramCacheKey = () => "fp-calecon-vent"; return m;
});
const Calecon: React.FC<{t: number; soleil?: number}> = ({t, soleil = 0}) => {UT_CAL.value = t; const m = matCalecon() as THREE.MeshStandardMaterial; m.emissive.set("#ffcf80"); m.emissiveIntensity = 0.5 * soleil; return <group>
	<mesh geometry={geo("calecon", () => new THREE.PlaneGeometry(1.6, 1.6, 8, 8).translate(0, -0.8, 0))} material={m} castShadow />
	{soleil > 0 && <><Point p={[0, -0.7, 1.2]} c="#ffd890" i={5 * soleil} portee={3.2} /><group position={[0, -1.2, 0]}><Vapeur t={t} k={soleil} s={[1.4, 2.6, 0.5]} /></group></>}
	{[-0.62, 0.62].map((x) => <mesh key={x} geometry={boite(0.12, 0.4, 0.16)} material={uni("#c8a070", 0.7)} position={[x, 0.05, 0]} />)}
</group>;};
const ToitFP: React.FC<{t: number; sec?: boolean; linge?: boolean; flaque?: React.ReactNode; flaquePrairie?: boolean; flaqueVue?: {de: V3; vers: V3; fov?: number}; flaqueEclat?: number; porte?: number; caleconSoleil?: number}> = ({t, sec = false, linge = true, caleconSoleil = 0, flaque, flaquePrairie = false, flaqueVue, flaqueEclat = 1, porte = 0}) => {
	const lot = useMemo(() => lotCache(`toit-${sec}`, (L) => {
		const D = dallesToit(sec), acro = uni("#9a9c9e", 0.75), metal = uni("#6a7078", 0.4, 0.6), enduitC = uni("#cfcac0", 0.8), porteM = uni("#5a6a72", 0.45, 0.5), rouille = uni("#7a6250", 0.75);
		L.box(D, [0, -0.1, -2], [32, 0.2, 28]);
		L.box(facade(1, false, sec), [0, -13.2, -2], [32.2, 26, 28.2]);
		for (const [x, z, w, d] of [[0, 12, 32.6, 0.5], [0, -16, 32.6, 0.5], [16.05, -2, 0.5, 28.4], [-16.05, -2, 0.5, 28.4]] as [number, number, number, number][]) L.box(acro, [x, 0.6, z], [w, 1.2, d]);
		for (let x = -15.5; x <= 15.6; x += 2.2) L.box(metal, [x, 1.75, 11.9], [0.1, 1.1, 0.1]); L.box(metal, [0, 2.3, 11.9], [32, 0.1, 0.12]); L.box(metal, [0, 1.75, 11.9], [32, 0.06, 0.06]);
		for (let z = -15.5; z <= 11.6; z += 2.2) L.box(metal, [15.95, 1.75, z], [0.1, 1.1, 0.1]); L.box(metal, [15.95, 2.3, -2], [0.12, 0.1, 28]);
		// cage d'escalier (porte à x −10 sur la face z = −7)
		L.box(enduitC, [-10, 3.8, -11.5], [7, 7.6, 9]); L.box(acro, [-10, 7.8, -11.5], [7.4, 0.4, 9.4]);
		L.box(uni("#3a3e44", 0.6), [-10, 3.25, -6.98], [3.8, 6.6, 0.06]);
		L.box(acro, [-10, 7.0, -6.4], [4.6, 0.18, 1.4]);
		L.box(matLumi("#fff2d0", 1.4), [-10, 6.75, -6.9], [0.8, 0.25, 0.2]);
		// château d'eau
		const C = FP.toit.chateau, cx = C[0] - T0[0], cz = C[2] - T0[2];
		for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) L.box(rouille, [cx + a, 2.6, cz + b], [0.3, 5.2, 0.3]);
		L.box(rouille, [cx, 2.4, cz], [3.9, 0.18, 0.18]); L.box(rouille, [cx, 2.4, cz], [0.18, 0.18, 3.9]);
		L.add(uni("#9a7a5a", 0.7), cylindre(2.7, 2.7, 4.4, 20), [cx, 7.4, cz]); L.add(uni("#5a4a3a", 0.7), cylindre(0.3, 2.95, 1.6, 20), [cx, 10.4, cz]);
		for (let k = 0; k < 4; k++) L.add(uni("#4a3a2c", 0.6, 0.3), cylindre(2.74, 2.74, 0.14, 20), [cx, 5.6 + k * 1.2, cz]);
		for (let y = 0.5; y < 9.4; y += 0.6) L.box(metal, [cx - 2.9, y, cz + 0.4], [0.06, 0.06, 0.8]); L.box(metal, [cx - 2.9, 4.8, cz], [0.08, 9.6, 0.08]); L.box(metal, [cx - 2.9, 4.8, cz + 0.8], [0.08, 9.6, 0.08]);
		// climatiseurs, antennes, poteaux du fil à linge
		for (const [x, z] of [[8, 6], [11, 6], [13, -3]]) {L.box(uni("#d8dadc", 0.5, 0.2), [x, 0.75, z], [2.2, 1.5, 1.4]); L.add(uni("#3a3e44", 0.5), cylindre(0.5, 0.5, 0.06, 16), [x, 0.75, z + 0.72], [Math.PI / 2, 0, 0]);}
		for (const [x, z] of [[14, -14], [-14.5, -15]]) {L.add(metal, cylindre(0.08, 0.1, 7, 6), [x, 3.5, z]); for (let k = 0; k < 4; k++) L.box(metal, [x, 4.8 + k * 0.6, z], [2.4 - k * 0.4, 0.06, 0.06]);}
		const A = FP.toit.lingeA, B = FP.toit.lingeB; for (const p of [A, B]) {L.box(metal, [p[0] - T0[0], 3.3, p[2] - T0[2]], [0.14, 6.6, 0.14]); L.box(metal, [p[0] - T0[0], 6.5, p[2] - T0[2]], [0.12, 0.12, 1.6]);}
		L.box(uni("#c8a070", 0.8), [-8, 0.5, 6.5], [1.6, 1.0, 1.1]);
		// voisins collés au toit (plus haut et plus bas)
		L.box(facade(100, false, sec), [-23.2, -9, -2], [14, 34, 28]); L.box(toitGravier(), [-23.2, 8.15, -2], [14, 0.3, 28]); L.box(acro, [-23.2, 8.8, 11.8], [14, 1.2, 0.5]);
		L.box(facade(3, false, sec), [22.4, -16, -6], [12, 20, 20]); L.box(toitGravier(), [22.4, -5.85, -6], [12, 0.3, 20]);
	}), [sec]);
	const bats = useMemo(() => grille(41, 280, -26, (x, z) => Math.abs(x) < 32 && z > -24 && z < 20, 46, [3, 8]), []);
	const flq = FP.toit.flaque;
	return <>
		<Maillages lot={lot} ombre />
		<group position={[-10 - 1.85, 0, -6.95]} rotation={[0, -porte * 1.7, 0]}><mesh geometry={boite(3.6, 6.4, 0.16)} material={uni("#5a7a84", 0.45, 0.4)} position={[1.8, 3.2, 0.1]} castShadow /><mesh geometry={boite(0.5, 0.12, 0.2)} material={uni("#c8ccd2", 0.3, 0.8)} position={[3.1, 3.1, 0.25]} /></group>
		<Immeubles cle="toit" bats={bats} details={1} sec={sec} />
		<group position={[0, 0, FP.toit.portail[2] - T0[2]]}><PortailRouge /></group>
		<group position={[flq[0] - T0[0], 0, flq[2] - T0[2]]}>
			<FlaqueCiel t={t} r={FP.toit.flaqueR} pluie={sec ? 0 : 0.6} prairie={flaquePrairie} vue={flaqueVue} eclat={flaqueEclat}>{flaque}</FlaqueCiel>
			<PotsFleurs r={3.6} n={11} eviter={[0, Math.PI, Math.PI / 2]} />
		</group>
		{linge && <>
			<LingeFil a={[FP.toit.lingeA[0] - T0[0], 6.4, FP.toit.lingeA[2] - T0[2]]} b={[FP.toit.lingeB[0] - T0[0], 6.4, FP.toit.lingeB[2] - T0[2]]} mou={0.9} t={t} vent={sec ? 0.6 : 1.0} ech={1.15}
				items={[{k: "chemise", at: 0.14, c: "#6a6e76"}, {k: "chemise", at: 0.3, c: "#f2f0ea"}, {k: "chemise", at: 0.45, c: "#3a5a9a"}, {k: "torchon", at: 0.8, c: "#e8e4dc"}, {k: "torchon", at: 0.9, c: "#2a3446"}]} />
			<group position={[FP.toit.calecon[0] - T0[0], 6.4 - 0.9 * 4 * 0.69 * 0.31 - 0.05, FP.toit.calecon[2] - T0[2]]}><Calecon t={t} soleil={caleconSoleil} /></group>
		</>}
		<Cables cle="toit" paires={[[[14, 9, -14], [60, 14, -40]], [[-14.5, 7, -15], [-60, 10, -50]], [[14, 9, -14], [40, 6, 30]], [[-16, 9, 10], [-50, 4, 40]]]} />
	</>;
};

// ================================================================ salon
export type MomentSalon = "nuit" | "gris" | "inondation" | "matin";
const Horloge: React.FC<{heure: number}> = ({heure}) => {
	const h = ((heure % 12) / 12) * Math.PI * 2, m = (heure % 1) * Math.PI * 2;
	return <group>
		<mesh geometry={geo("horl-cadre", () => new THREE.CylinderGeometry(0.82, 0.82, 0.14, 32).rotateX(Math.PI / 2))} material={uni("#2a2420", 0.5)} />
		<mesh geometry={geo("horl-cadran", () => new THREE.CircleGeometry(0.72, 32))} material={cadranHorloge()} position={[0, 0, 0.075]} />
		<mesh geometry={boite(0.07, 0.42, 0.02)} material={uni("#1a1a1a", 0.5)} position={[Math.sin(h) * 0.19, Math.cos(h) * 0.19, 0.09]} rotation={[0, 0, -h]} />
		<mesh geometry={boite(0.05, 0.6, 0.02)} material={uni("#1a1a1a", 0.5)} position={[Math.sin(m) * 0.28, Math.cos(m) * 0.28, 0.1]} rotation={[0, 0, -m]} />
	</group>;
};
const VITRES_SALON: [number, number, number, number][] = [[-4.47, -1.58, 1.62, 4.12], [-1.42, 1.42, 1.62, 4.12], [1.58, 4.47, 1.62, 4.12], [-4.47, -1.58, 4.28, 6.77], [-1.42, 1.42, 4.28, 6.77], [1.58, 4.47, 4.28, 6.77]];
const SalonFP: React.FC<{t: number; moment: MomentSalon; barres: number; heure: number; lampe?: number}> = ({t, moment, barres, heure, lampe}) => {
	const lot = useMemo(() => lotCache("salon", (L) => {
		const mur = papierPeint("#c9d6cc"), plaf = uni("#f2f0ea", 0.9), plinthe = uni("#f4f2ec", 0.6), bois = uni("#8a5a36", 0.55), blanc = uni("#f4f2ec", 0.5);
		const canape = tissu("#3e7a78", 2), coussinJ = tissu("#e0a83a", 1), coussinR = tissu("#d8707a", 1), plaid = tissu("#c8583a", 1), tapis = tissu("#d8c4a8", 3);
		L.box(parquet(), [0, -0.1, 0], [16, 0.2, 12]); L.box(plaf, [0, 8.1, 0], [16, 0.2, 12]);
		L.box(mur, [0, 4, -6.1], [16, 8, 0.2]); L.box(mur, [0, 4, 6.1], [16, 8, 0.2]); L.box(mur, [-8.1, 4, 0], [0.2, 8, 12]);
		// mur de la fenêtre (x = 8) : ouverture z −4,5…4,5, y 1,6…6,8
		L.box(mur, [8.1, 0.8, 0], [0.2, 1.6, 12]); L.box(mur, [8.1, 7.4, 0], [0.2, 1.2, 12]); L.box(mur, [8.1, 4, -5.25], [0.2, 8, 1.5]); L.box(mur, [8.1, 4, 5.25], [0.2, 8, 1.5]);
		L.box(blanc, [8.05, 4.2, 0], [0.3, 0.16, 9.2]); for (const z of [-4.55, -1.5, 1.5, 4.55]) L.box(blanc, [8.05, 4.2, z], [0.3, 5.4, 0.16]); L.box(blanc, [8.05, 1.55, 0], [0.5, 0.14, 9.4]); L.box(blanc, [8.05, 6.85, 0], [0.3, 0.16, 9.4]);
		for (const [x, z, w, d] of [[0, -5.97, 16, 0.06], [0, 5.97, 16, 0.06], [-7.97, 0, 0.06, 12]] as [number, number, number, number][]) L.box(plinthe, [x, 0.3, z], [w, 0.6, d]);
		// rideaux
		for (const z of [-5.3, 5.3]) for (let k = 0; k < 4; k++) L.box(tissu("#e8dcc4", 1), [7.6, 3.9, z + (k - 1.5) * 0.32], [0.18, 7.6, 0.3], [0, k * 0.4, 0]);
		L.box(uni("#3a3430", 0.5, 0.4), [7.6, 7.8, 0], [0.12, 0.12, 12]);
		// canapé (assise à 1,42, z −5,2…−2,6)
		L.box(uni("#2a2420", 0.6), [0, 0.3, -3.9], [6.4, 0.6, 2.4]); L.box(canape, [0, 0.85, -3.9], [6.6, 0.5, 2.6]);
		for (const x of [-1.6, 1.6]) L.box(canape, [x, 1.26, -3.75], [3.1, 0.32, 2.3]);
		L.box(canape, [0, 2.3, -5.0], [6.6, 2.4, 0.6]); for (const x of [-1.6, 1.6]) L.box(canape, [x, 2.6, -4.5], [3.0, 1.6, 0.5], [rad(-8), 0, 0]);
		for (const s of [-1, 1]) L.box(canape, [s * 3.6, 1.55, -3.9], [0.7, 1.9, 2.7]);
		L.box(coussinJ, [-2.8, 2.25, -4.2], [0.9, 1.0, 0.35], [rad(-12), rad(20), rad(8)]); L.box(coussinR, [2.85, 2.2, -4.2], [0.9, 1.0, 0.35], [rad(-12), rad(-18), rad(-6)]);
		L.box(plaid, [-3.65, 2.1, -3.7], [0.8, 0.1, 2.4]); L.box(plaid, [-3.95, 1.4, -3.7], [0.1, 1.4, 2.4]);
		// tapis, table basse, tasse et livres
		L.box(tapis, [0, 0.02, -0.6], [9, 0.04, 6]);
		L.box(bois, [0, 1.25, 0.2], [4.2, 0.16, 2.0]); for (const [a, b] of [[-1.9, -0.8], [1.9, -0.8], [-1.9, 1.2], [1.9, 1.2]]) L.box(bois, [a, 0.6, b], [0.18, 1.2, 0.18]);
		L.box(uni("#c8463c", 0.6), [-1.0, 1.43, 0.3], [1.2, 0.2, 0.9]); L.box(uni("#3a5a9a", 0.6), [-1.0, 1.6, 0.3], [1.0, 0.14, 0.8]); L.add(uni("#f4f2ec", 0.4), cylindre(0.22, 0.2, 0.42, 12), [0.9, 1.54, 0.4]);
		// étagère à livres et vases (mur du fond, à droite)
		for (const y of [1.0, 2.6, 4.2, 5.8]) L.box(bois, [5.6, y, -5.6], [3.6, 0.14, 0.8]); for (const x of [3.8, 7.4]) L.box(bois, [x, 3.4, -5.6], [0.14, 6.8, 0.8]);
		const r = alea(13); for (const y of [1.0, 2.6, 4.2]) {let x = 4.0; while (x < 6.6) {const w = 0.16 + r() * 0.14, h = 0.9 + r() * 0.5; L.box(uni(["#8a2a2a", "#2a4a7a", "#c8a03a", "#3a6a4a", "#e8e0d0", "#5a3a6a"][Math.floor(r() * 6)], 0.7), [x, y + 0.07 + h / 2, -5.55], [w, h, 0.6], [0, 0, (r() - 0.5) * 0.1]); x += w + 0.03;}}
		for (const [x, y, c] of [[6.9, 1.0, "#5a8ab8"], [6.8, 4.2, "#e8d8c0"], [5.2, 5.8, "#c86a4a"]] as [number, number, string][]) {L.add(uni(c, 0.25, 0.1), cylindre(0.22, 0.3, 0.9, 12), [x, y + 0.52, -5.5]); L.add(uni(c, 0.25, 0.1), cylindre(0.12, 0.22, 0.3, 12), [x, y + 1.1, -5.5]);}
		// lampe sur pied
		const lp = FP.salon.lampe; L.add(uni("#2a2420", 0.4, 0.5), cylindre(0.5, 0.5, 0.1, 16), [lp[0] - S0[0], 0.05, lp[2] - S0[2]]); L.add(uni("#2a2420", 0.4, 0.5), cylindre(0.05, 0.05, 5.4, 8), [lp[0] - S0[0], 2.75, lp[2] - S0[2]]);
		// cadres, plante, porte (mur −x)
		for (const [z, y, c] of [[-2.5, 4.6, "#6a8aa8"], [-0.6, 5.0, "#c8a070"], [1.3, 4.4, "#8aa06a"]] as [number, number, string][]) {L.box(uni("#2a2420", 0.5), [-7.95, y, z], [0.1, 1.5, 1.2]); L.box(uni(c, 0.7), [-7.9, y, z], [0.06, 1.2, 0.9]);}
		L.box(uni("#e8e4dc", 0.5), [-7.95, 3.2, 4.0], [0.12, 6.4, 3.0]); L.box(uni("#c8a070", 0.5, 0.6), [-7.85, 3.2, 3.0], [0.1, 0.12, 0.4]);
		L.add(uni("#e8e4dc", 0.6), cylindre(0.6, 0.45, 1.2, 12), [-5.0, 0.6, 5.0]); for (let k = 0; k < 7; k++) L.add(uni("#3e7a34", 0.85), new THREE.IcosahedronGeometry(0.6, 0), [-5.0 + Math.cos(k) * 0.4, 1.8 + k * 0.32, 5.0 + Math.sin(k * 2) * 0.4], [k, k * 2, 0]);
	}), []);
	const nuit = moment === "nuit", matin = moment === "matin", inond = moment === "inondation";
	const dehors = useMemo(() => [...rangee(31, 1, 33, -90, 90, -11, [5, 7]).map((b) => ({...b})), ...grille(32, 220, -11, (x, z) => x < 60 && x > -40, 46, [4, 8])], []);
	const lampeI = lampe ?? (nuit ? 9 : 0);
	const lp = FP.salon.lampe;
	return <>
		<Maillages lot={lot} ombre={false} />
		<group position={[FP.salon.horloge[0] - S0[0], FP.salon.horloge[1] - S0[1], FP.salon.horloge[2] - S0[2]]}><Horloge heure={heure} /></group>
		<mesh geometry={geo("calendrier", () => new THREE.PlaneGeometry(1.6, 2.13))} material={calendrier(Math.max(0, Math.min(14, Math.round(barres))))} position={[FP.salon.calendrier[0] - S0[0], FP.salon.calendrier[1] - S0[1], FP.salon.calendrier[2] - S0[2]]} />
		<group position={[lp[0] - S0[0], lp[1] - S0[1], lp[2] - S0[2]]}>
			<mesh geometry={geo("abat-jour", () => new THREE.CylinderGeometry(0.55, 0.85, 1.0, 20, 1, true))} material={uni("#f2e2c4", 0.8, 0, lampeI > 0 ? 0.9 : 0, {side: THREE.DoubleSide})} />
			{lampeI > 0 && <><Point p={[0, -0.1, 0.2]} c="#ffcf96" i={lampeI} portee={14} /><Halo p={[0, 0, 0]} c="#ffd8a0" s={2.6} o={0.35} /></>}
		</group>
		{/* dehors : rue, façade d'en face, balcon du 1er étage */}
		<Immeubles cle="salon-dehors" bats={dehors} nuit={nuit} sec={matin} details={1} />
		<mesh geometry={boite(30, 0.2, 400)} material={paves(matin)} position={[23, -11.1, 0]} />
		<group position={[FP.salon.balcon[0] - S0[0], FP.salon.balcon[1] - S0[1], 0]}>
			<mesh geometry={boite(2.6, 0.3, 7)} material={uni("#d8d4cc", 0.7)} position={[0, -0.15, 0]} />
			{[-3.4, 3.4].map((z) => <mesh key={z} geometry={boite(2.6, 3, 0.1)} material={uni("#2a2c30", 0.5, 0.4)} position={[0, 1.5, z]} />)}
			<mesh geometry={boite(0.1, 0.12, 7)} material={uni("#2a2c30", 0.5, 0.4)} position={[-1.25, 3.0, 0]} />
			{Array.from({length: 18}, (_, i) => <mesh key={i} geometry={boite(0.06, 3, 0.06)} material={uni("#2a2c30", 0.5, 0.4)} position={[-1.25, 1.5, -3.3 + i * 0.39]} />)}
			<mesh geometry={boite(0.1, 6.2, 3.4)} material={uni("#3a4450", 0.3, 0.2)} position={[1.25, 3.1, 0]} />
		</group>
		{inond && <><EauInondation t={t} y={FP.salon.eauY - S0[1]} centre={[25, 0]} taille={400} />
			<group position={[FP.salon.bateau[0] - S0[0], FP.salon.bateau[1] - S0[1], FP.salon.bateau[2]]} rotation={[0, 0.3, 0]}><BateauPneumatique t={t} /></group></>}
		{matin && <RayonsFenetre x={8.0} vitres={VITRES_SALON} dir={[-40, -22, 8]} t={t} o={0.16} tache={0.4} />}
		{!matin && <group position={[8.35, 4.2, 0]} rotation={[0, -Math.PI / 2, 0]}><GouttesVitre w={9.2} h={5.3} t={t} densite={0.55} vitesse={0.9} c={nuit ? "#7a8aa8" : "#c4ccd8"} o={0.9} /></group>}
		<mesh geometry={geo("salon-vitre", () => new THREE.PlaneGeometry(9.1, 5.2).rotateY(-Math.PI / 2))} material={mat("fp-salon-verre", () => new THREE.MeshStandardMaterial({color: "#c8d8e8", roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false}))} position={[8.1, 4.2, 0]} />
	</>;
};

// ================================================================ eau de l'inondation
const EAU_V = /* glsl */ `uniform mat4 textureMatrix; varying vec4 vP; varying vec3 vW; varying vec3 vO;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vO = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vP = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }`;
const EAU_F = /* glsl */ `uniform float uT; uniform sampler2D tDiffuse; uniform vec3 color; uniform vec3 uCiel; varying vec4 vP; varying vec3 vW; varying vec3 vO;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
float haut(vec2 p){ return vn(vec2(p.x * 0.55, p.y * 0.32 - uT * 0.9)) * 0.65 + vn(p * 1.25 + vec2(uT * 0.4, -uT * 1.3)) * 0.35; }
void main(){
	vec2 p = vW.xz - vO.xz;
	// ronds de pluie fins (et leur pente, qui tord le reflet)
	float rond = 0.0; vec2 pente = vec2(0.0);
	for (int k = 0; k < 2; k++) {
		vec2 g = p / 1.5 + float(k) * 0.53; vec2 id = floor(g) + float(k) * 37.0; vec2 f = fract(g) - 0.5; float h = h1(id); float age = fract(uT / (0.8 + 0.6 * h) + h * 3.1);
		vec2 q = f - (vec2(h1(id + 1.3), h1(id + 2.7)) - 0.5) * 0.45; float d = length(q);
		float a = smoothstep(0.035, 0.0, abs(d - age * 0.4)) * (1.0 - age) * step(0.35, h);
		rond += a; pente += q / max(d, 0.001) * a;
	}
	float loin = 1.0 - smoothstep(0.15, 0.7, fwidth(p.y * 0.4));
	float e = 0.3, n0 = haut(p);
	vec2 n = vec2(n0 - haut(p + vec2(e, 0.0)), n0 - haut(p + vec2(0.0, e))) * 0.55 * (0.35 + 0.65 * loin) + pente * 0.25;
	// reflet flouté, étiré à la verticale
	vec2 uv = vP.xy / vP.w + n * vec2(0.045, 0.085);
	vec3 refl = vec3(0.0); float poids = 0.0;
	for (int i = -4; i <= 4; i++) { float w = 1.0 - abs(float(i)) / 5.5; refl += texture2D(tDiffuse, uv + vec2(float(i) * 0.0006, float(i) * 0.0034)).rgb * w; poids += w; }
	refl /= poids;
	vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vec3(n.x, 1.0, n.y));
	float fres = 0.42 + 0.55 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
	float courant = vn(vec2(p.x * 0.18, p.y * 0.05 - uT * 0.35));
	vec3 fond = color * (0.75 + 0.5 * courant);
	vec3 c = mix(fond, refl * vec3(0.82, 0.9, 0.93), clamp(fres, 0.0, 0.96));
	// éclats spéculaires du ciel
	vec3 R = reflect(-V, N); float spec = pow(max(dot(R, normalize(vec3(-0.2, 0.75, 0.62))), 0.0), 60.0);
	c += uCiel * (spec * 0.55 + rond * 0.22);
	// liseré net au pied des façades
	if (abs(p.x) < 9.05) c = mix(c, vec3(0.86, 0.9, 0.92), smoothstep(0.3, 0.05, 9.0 - abs(p.x)) * (0.6 + 0.4 * vn(vec2(p.y * 1.3 - uT * 1.5, p.x))));
	gl_FragColor = vec4(c, 1.0);
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
const EauInondation: React.FC<{t: number; y: number; centre?: [number, number]; taille?: number}> = ({t, y, centre = [0, 0], taille = 2000}) => {
	const m = useMemo(() => {
		const miroir = new Reflector(geo(`eauR${taille}`, () => new THREE.PlaneGeometry(taille, taille)), {textureWidth: 720, textureHeight: 1280, clipBias: 0.02, multisample: 0, color: new THREE.Color("#1d2b2b"),
			shader: {name: "EauInondee", uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, uT: {value: 0}, uCiel: {value: new THREE.Color("#cfd8e6")}}, vertexShader: EAU_V, fragmentShader: EAU_F}});
		miroir.rotation.x = -Math.PI / 2; miroir.renderOrder = 2; miroir.frustumCulled = false;
		return miroir;
	}, [taille]);
	(m.material as THREE.ShaderMaterial).uniforms.uT.value = t;
	return <primitive object={m} position={[centre[0], y, centre[1]]} />;
};
/** débris qui flottent et dérivent (planches, bouteilles, cartons) ; positions bouclées le long de z */
const Debris: React.FC<{t: number; y: number; n?: number; zone: [number, number, number, number]}> = ({t, y, n = 60, zone}) => {
	const im = useMemo(() => {
		const r = alea(77), m = new THREE.InstancedMesh(boite(1, 1, 1), new THREE.MeshStandardMaterial({roughness: 0.8}), n), c = new THREE.Color();
		const d = Array.from({length: n}, () => ({x: zone[0] + r() * (zone[1] - zone[0]), z: r(), s: [0.4 + r() * 1.8, 0.15 + r() * 0.3, 0.3 + r() * 0.6] as V3, a: r() * 6, v: 0.6 + r() * 0.8}));
		d.forEach((q, i) => m.setColorAt(i, c.set(["#8a6a4a", "#c8b89a", "#4a6a8a", "#c8463c", "#e8e4dc", "#5a5e66"][i % 6])));
		m.userData.d = d; m.frustumCulled = false; return m;
	}, [n]);
	const o3 = useMemo(() => new THREE.Object3D(), []);
	(im.userData.d as {x: number; z: number; s: V3; a: number; v: number}[]).forEach((q, i) => {
		const L = zone[3] - zone[2], z = zone[2] + (((q.z * L + t * q.v * 2.2) % L) + L) % L;
		o3.position.set(q.x + Math.sin(t * 0.5 + q.a) * 0.4, y + 0.05 + Math.sin(t * 1.6 + q.a) * 0.06, z); o3.rotation.set(Math.sin(t + q.a) * 0.08, q.a + t * 0.1, 0); o3.scale.set(...q.s); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);
	});
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
const InondeeFP: React.FC<{t: number}> = ({t}) => {
	const Y = FP.inondee.eauY;
	const bats = useMemo(() => [...rangee(51, -1, 9, -200, 120, 0, [4, 7], [[-48, -34], [52, 66]]), ...rangee(52, 1, 9, -200, 120, 0, [4, 7], [[-48, -34], [52, 66]]),
		...grille(53, 320, 0, (x, z) => Math.abs(x) < 26 || (x > 66 && x < 146) || Math.abs(z + 41) < 12 || Math.abs(z - 59) < 12, 46, [4, 8])], []);
	const lot = useMemo(() => lotCache("inondee", (L) => {
		const pierre = uni("#8a8478", 0.8), metal = uni("#2a2c30", 0.5, 0.4);
		// quais du fleuve (parapets qui affleurent) et pont
		for (const x of [70, 142]) L.box(pierre, [x, Y - 0.3, 0], [2, 1.2, 640]);
		L.box(pierre, [106, Y + 1.4, 0], [74, 1.4, 12]); L.box(pierre, [106, Y + 2.6, 5.6], [74, 1.0, 0.6]); L.box(pierre, [106, Y + 2.6, -5.6], [74, 1.0, 0.6]);
		for (const x of [84, 106, 128]) L.box(pierre, [x, Y - 1, 0], [4, 4.6, 12]);
		// balcon du 1er étage (façade x = −9)
		const B = FP.inondee.balcon, bz = B[2] - I0[2];
		L.box(uni("#d8d4cc", 0.7), [-7.8, 6.25, bz], [2.6, 0.3, 6]);
		for (let k = 0; k < 16; k++) L.box(metal, [-6.55, 7.7, bz - 2.9 + k * 0.39], [0.06, 2.9, 0.06]); L.box(metal, [-6.55, 9.15, bz], [0.12, 0.12, 6]);
		for (const s of [-1, 1]) L.box(metal, [-7.8, 7.7, bz + s * 2.95], [2.5, 2.9, 0.08]);
		L.box(uni("#3a4450", 0.3, 0.2), [-9.02, 9.4, bz], [0.1, 6.0, 3.2]);
		// ligne d'eau : bande mouillée sombre au pied des façades noyées
		for (const x of [-8.96, 8.96]) L.box(uni("#2c2a26", 0.25, 0.1), [x, Y + 0.22, -40], [0.08, 0.44, 320]);
		// lampadaires et feux qui dépassent
		for (const z of [-30, 0, 30]) {L.add(metal, cylindre(0.14, 0.18, 9, 8), [7.6, 4.5, z]); L.box(matLumi("#ffe6b8", 1.4), [7.6, 8.8, z - 1.2], [0.5, 0.2, 1.0]);}
	}), []);
	return <>
		<Immeubles cle="inondee" bats={bats} details={1} />
		<Maillages lot={lot} ombre={false} />
		<EauInondation t={t} y={Y} taille={2400} />
		<Debris t={t} y={Y} zone={[-7, 7, -120, 80]} />
		<Debris t={t * 1.4} y={Y} n={40} zone={[74, 138, -200, 200]} />
		{[[3.6, -20, "#5a6a8a"], [-3.8, 30, "#c8402e"], [4.0, 46, "#e8e4dc"], [-4, -52, "#3a3e46"]].map(([x, z, c], i) => <group key={i} position={[x as number, Y - 3.4 - 0.15 * (i % 2) + 0.05 * Math.sin(t * 1.3 + i), z as number]} rotation={[0.03 * Math.sin(i * 2.1), Math.PI / 2 + i * 0.2, 0.04 * Math.cos(i)]}><Citadine c={c as string} mouillee={1} /></group>)}
		<group position={[7.6, 0, -8]} rotation={[0, -0.15, 0]}><PanneauRoute type="sens" h={7.4} /></group>
		<group position={[-7.6, 0, 18]} rotation={[0, 0.1, 0]}><PanneauRoute type="parking" h={7.2} /></group>
		<Arbre p={[7.4, 0, 22]} s={0.75} t={t} graine={3} />
		<Arbre p={[-7.2, 0, -26]} s={0.7} t={t} graine={5} />
		<group position={[FP.inondee.bateau[0] - I0[0], Y, FP.inondee.bateau[2]]} rotation={[0, Math.PI / 2 + 0.25, 0]}><BateauPneumatique t={t} /></group>
	</>;
};

// ================================================================ au-dessus des nuages
const IlotFP: React.FC<{t: number}> = ({t}) => {
	const lot = useMemo(() => lotCache("ilot", (L) => {
		const terre = uni("#6a4a32", 0.95), terreC = uni("#8a6444", 0.9), mousse = uni("#4a7a30", 0.9), pierre = uni("#9a9890", 0.8);
		L.add(mousse, cylindre(9, 8.4, 0.9, 28), [0, -0.45, 0]);
		const cone = new THREE.ConeGeometry(8.4, 10, 14, 4).rotateX(Math.PI); const p = cone.getAttribute("position") as THREE.BufferAttribute; const r = alea(4);
		for (let i = 0; i < p.count; i++) {const k = 1 + (r() - 0.5) * 0.3; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);} cone.computeVertexNormals();
		L.add(terre, cone, [0, -5.9, 0]); L.add(terreC, new THREE.ConeGeometry(6, 6, 10).rotateX(Math.PI), [1.2, -4.4, 0.8], [0, 0.4, 0]);
		for (let k = 0; k < 7; k++) L.add(pierre, new THREE.DodecahedronGeometry(0.5 + r() * 0.8, 0), [Math.cos(k * 2) * (8 + r()), -0.6 - r() * 2, Math.sin(k * 2) * (8 + r())]);
		for (let k = 0; k < 9; k++) {const a = r() * 6.28, d = 2 + r() * 4, pts = [new THREE.Vector3(Math.cos(a) * d, -9, Math.sin(a) * d)]; for (let j = 1; j < 5; j++) pts.push(new THREE.Vector3(Math.cos(a) * d + (r() - 0.5) * 1.5, -9 - j * 1.4, Math.sin(a) * d + (r() - 0.5) * 1.5)); L.add(terreC, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.12, 4), [0, 0, 0]);}
		for (let k = 0; k < 90; k++) {const a = r() * 6.28, d = Math.sqrt(r()) * 8.2; L.add(uni("#ffffff", 0.7, 0, 0.12), new THREE.IcosahedronGeometry(0.14, 0), [Math.cos(a) * d, 0.75 + r() * 0.45, Math.sin(a) * d]);}
	}), []);
	return <>
		<Maillages lot={lot} ombre />
		<Herbe larg={18} prof={18} n={2600} h={1.0} t={t} graine={21} evite={(x, z) => Math.hypot(x, z) > 8.6} />
	</>;
};
const CielFP: React.FC<{t: number}> = ({t}) => {
	const sol = useMemo(() => carteVille(), []);
	const tr = FP.ciel.trouee;
	return <>
		<IlotFP t={t} />
		<MerNuages y={-11} centre={[0, 0]} t={t} trous={[[tr[0], tr[2], 20]]} ilot={[C0[0], C0[2]]} sol={[-0.35, 0.8, -0.5]} />
		<NuagesVolume centre={[0, -6, 0]} etendue={[420, 420]} epaisseur={8} n={22} taille={0.3} t={t} vitesse={0.8} seed={8} trous={[[0, 0, 16], [tr[0] - C0[0], tr[2] - C0[2], 34]]} ombre="#c4d2e6" lueur="#f4f8ff" />
		<NuagesVolume centre={[0, 140, -600]} etendue={[2400, 800]} epaisseur={30} n={16} taille={1.2} t={t} vitesse={1} seed={12} />
		<mesh geometry={geo("ciel-sol2", () => new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2))} material={sol} position={[tr[0] - C0[0], -1100, tr[2] - C0[2]]} />
		<mesh geometry={geo("soleil", () => new THREE.SphereGeometry(60, 20, 12))} material={matLumi("#fffbea", 3)} position={[-1000, 2600, -1500]} />
		<Halo p={[-1000, 2600, -1500]} c="#fff6d8" s={900} o={0.5} />
	</>;
};

// ================================================================ été : mariage, kermesse, mamie
const Ville_Soleil: React.FC<{cle: string; exclu: (x: number, z: number) => boolean}> = ({cle, exclu}) => {
	const bats = useMemo(() => grille(cle.length * 13 + 7, 260, 0, exclu, 46, [4, 7]), [cle]);
	return <><Immeubles cle={`soleil-${cle}`} bats={bats} sec details={1} /><mesh geometry={boite(800, 0.2, 800)} material={paves(true)} position={[0, -0.1, 0]} /></>;
};
const Petales: React.FC<{t: number; centre: V3; n?: number}> = ({t, centre, n = 220}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(geo("petale", () => new THREE.PlaneGeometry(0.22, 0.16)), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.7, emissive: "#ffffff", emissiveIntensity: 0.1}), n), c = new THREE.Color(), r = alea(3);
		m.userData.d = Array.from({length: n}, (_, i) => {m.setColorAt(i, c.set(["#f8f0f4", "#f4b8c8", "#ffffff", "#f8d8e0"][i % 4])); return [r(), r(), r(), r()];}); m.frustumCulled = false; return m;}, [n]);
	const o3 = useMemo(() => new THREE.Object3D(), []);
	(im.userData.d as number[][]).forEach((q, i) => {const H = 12, y = H - ((q[1] * H + t * (0.9 + q[3] * 0.6)) % H); o3.position.set(centre[0] + (q[0] - 0.5) * 10 + Math.sin(t * 1.3 + q[2] * 9) * 0.6, centre[1] + y, centre[2] + (q[2] - 0.5) * 8); o3.rotation.set(t * 2 + q[0] * 9, t * 1.5 + q[3] * 7, q[1] * 6); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);});
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
const MariageFP: React.FC<{t: number}> = ({t}) => {
	const lot = useMemo(() => lotCache("mariage", (L) => {
		const pierre = uni("#e6ddca", 0.8), pierreF = uni("#cfc4ae", 0.8), ardoise = uni("#4a5462", 0.6);
		L.box(facade(3, false, true), [0, 11, -12], [44, 22, 16]); L.box(pierre, [0, 9, -3.8], [16, 18, 0.6]);
		for (const x of [-6, -2, 2, 6]) L.add(pierre, cylindre(0.7, 0.8, 12, 16), [x, 7.6, -2.6]);
		L.box(pierreF, [0, 14.2, -2.6], [16, 1.4, 2.4]);
		const sh = new THREE.Shape([new THREE.Vector2(-8.5, 0), new THREE.Vector2(8.5, 0), new THREE.Vector2(0, 3.6)]); L.add(pierre, new THREE.ExtrudeGeometry(sh, {depth: 2.4, bevelEnabled: false}), [0, 14.9, -3.8]);
		for (let k = 0; k < 5; k++) L.box(pierreF, [0, 0.3 + k * 0.6, -0.4 - k * 0.0 + (4 - k) * 1.0 - 4], [18 - k, 0.6, 4.6 - k * 0.9]);
		L.box(ardoise, [0, 23.5, -12], [46, 3, 17]);
		L.add(enseigne("MAIRIE", "#1e2a52", "#f4d84a"), new THREE.PlaneGeometry(7, 1.1), [0, 15.75, -1.37]);
		L.add(enseigne("LIBERTÉ · ÉGALITÉ · FRATERNITÉ", "#e6ddca", "#2a2a2a", 1024), new THREE.PlaneGeometry(14, 0.8), [0, 13.3, -1.3]);
		L.add(uni("#2a2420", 0.5), cylindre(1.4, 1.4, 0.3, 24), [0, 20.4, -3.2], [Math.PI / 2, 0, 0]); L.add(cadranHorloge(), new THREE.CircleGeometry(1.2, 24), [0, 20.4, -3.0]);
		for (const x of [-9.5, 9.5]) {L.add(uni("#c8ccd2", 0.3, 0.8), cylindre(0.08, 0.08, 7, 6), [x, 16, -1.6], [rad(-30), 0, 0]); L.box(uni("#1e3a9a", 0.7), [x - 0.75, 18.6, 0.0], [0.8, 1.6, 0.04]); L.box(uni("#f4f2ec", 0.7), [x, 18.6, 0.0], [0.8, 1.6, 0.04]); L.box(uni("#d81e2a", 0.7), [x + 0.75, 18.6, 0.0], [0.8, 1.6, 0.04]);}
	}), []);
	return <>
		<Ville_Soleil cle="mariage" exclu={(x, z) => Math.abs(x) < 40 && z > -40 && z < 40} />
		<Maillages lot={lot} ombre />
		<Petales t={t} centre={[0, 0, 7]} />
		{[[-8, 12], [8, 13]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} s={0.7} t={t} graine={i + 2} />)}
	</>;
};
const KermesseFP: React.FC<{t: number}> = ({t}) => {
	const lot = useMemo(() => lotCache("kermesse", (L) => {
		const bois = uni("#c8a070", 0.6), nappe = tissu("#f4f2ec", 1);
		L.box(uni("#7a7c80", 0.8), [0, -0.05, 0], [80, 0.1, 60]);
		L.box(facade(2, false, true), [0, 9, -24], [60, 18, 10]); L.add(enseigne("ÉCOLE JEAN-MOULIN", "#2a5a9a", "#ffffff", 1024), new THREE.PlaneGeometry(16, 1.4), [0, 13, -18.94]);
		L.add(enseigne("KERMESSE", "#e8c84a", "#c81e1e"), new THREE.PlaneGeometry(10, 1.6), [0, 9.5, -10]); for (const x of [-5.1, 5.1]) L.box(uni("#c8a070", 0.6), [x, 5, -10.05], [0.2, 10, 0.2]);
		for (const [x, a, b] of [[-9, "#c81e1e", "#f4f0e8"], [0, "#2a5a9a", "#f4f0e8"], [9, "#2a8a4a", "#f4f0e8"]] as [number, string, string][]) {
			L.box(nappe, [x, 2.6, -6], [6, 0.14, 2.4]); for (const s of [-1, 1]) {L.box(bois, [x + s * 2.8, 1.3, -6], [0.16, 2.6, 2.2]); L.box(bois, [x + s * 2.9, 4.0, -7.1], [0.14, 8, 0.14]);}
			L.add(store(a, b), boite(6.6, 0.08, 2.8), [x, 7.6, -5.9], [rad(-14), 0, 0]);
		}
		const r = alea(2); for (let k = 0; k < 10; k++) L.add(uni(["#c8463c", "#e8c84a", "#5a8ac8"][k % 3], 0.4, 0.5), cylindre(0.2, 0.2, 0.5, 10), [-9 + (k % 4) * 0.45 - 0.7 + (k > 3 ? 0.22 : 0) + (k > 6 ? 0.22 : 0), 2.95 + (k > 3 ? 0.5 : 0) + (k > 6 ? 0.5 : 0), -6]);
		L.box(uni("#3a5a9a", 0.5, 0.3), [2.6, 2.9, -5.6], [1.0, 0.5, 0.7]);
		for (let k = 0; k < 8; k++) L.box(uni("#f4f2ec", 0.9), [-6 + k * 1.8, 0.02, 6], [1.6, 0.02, 0.12]); r();
	}), []);
	return <>
		<Ville_Soleil cle="kermesse" exclu={(x, z) => Math.abs(x) < 46 && z > -40 && z < 34} />
		<Maillages lot={lot} ombre />
		{[-12, -10.5, -9].map((z, i) => <LingeFil key={i} a={[-26, 8.6, z + 4]} b={[26, 8.6, z + 4]} mou={1.4} t={t} vent={0.6} items={Array.from({length: 22}, (_, k) => ({k: "fanion" as const, at: (k + 0.5) / 22, c: ["#c81e1e", "#e8c84a", "#2a5a9a", "#2a8a4a", "#f070a0"][(k + i) % 5]}))} />)}
		<group position={[9, 2.7, -6]}><Ballons n={12} t={t} ficelle={3.4} rb={0.5} taille={1} /></group>
		{[[-20, 6], [20, 6]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} s={0.8} t={t} graine={7 + i} />)}
	</>;
};
const MamieFP: React.FC<{t: number}> = ({t}) => {
	const lot = useMemo(() => lotCache("mamie", (L) => {
		const metal = uni("#2a2c30", 0.5, 0.4);
		L.box(facade(3, false, true), [0, 13, -7], [24, 26, 14]);
		L.box(uni("#d8d4cc", 0.7), [0, 6.25, 1.1], [9, 0.3, 2.6]);
		for (let k = 0; k < 23; k++) L.box(metal, [-4.4 + k * 0.4, 7.7, 2.35], [0.06, 2.9, 0.06]); L.box(metal, [0, 9.15, 2.35], [9, 0.12, 0.12]);
		for (const s of [-1, 1]) L.box(metal, [s * 4.45, 7.7, 1.1], [0.08, 2.9, 2.5]);
		L.box(uni("#3a4450", 0.3, 0.2), [0, 9.3, 0.0], [3.4, 6.0, 0.1]);
		for (const x of [-3, 3]) {L.box(uni("#b8643a", 0.8), [x, 9.5, 2.55], [2.4, 0.6, 0.6]); for (let k = 0; k < 8; k++) L.add(uni(k % 2 ? "#e8283a" : "#3e7a34", 0.6, 0, k % 2 ? 0.12 : 0), new THREE.IcosahedronGeometry(0.28, 0), [x - 1 + k * 0.28, 10.0, 2.55]);}
	}), []);
	return <>
		<Ville_Soleil cle="mamie" exclu={(x, z) => Math.abs(x) < 30 && z > -30 && z < 30} />
		<Maillages lot={lot} ombre />
		<LingeFil a={[-4.2, 11.2, 1.6]} b={[4.2, 11.2, 1.6]} mou={0.4} t={t} vent={0.5} items={[{k: "drap", at: 0.2, c: "#f8f6f0"}, {k: "drap", at: 0.5, c: "#f4d8e0"}, {k: "chemise", at: 0.75, c: "#8ab0d8"}, {k: "torchon", at: 0.9, c: "#e8c84a"}]} />
	</>;
};

// ================================================================ triptyque : trois rues au soleil et leur monument
const Monument: React.FC<{type: "londres" | "newyork" | "paris"}> = ({type}) => {
	const lot = useMemo(() => lotCache(`monument-${type}`, (L) => {
		const pierre = uni("#d8c8a0", 0.8), ardoise = uni("#3a4a52", 0.6), or = uni("#e8c050", 0.4, 0.5), verre = uni("#7aa8d8", 0.15, 0.4), fer = uni("#7a6a5a", 0.5, 0.5);
		if (type === "londres") {L.box(pierre, [0, 50, 0], [14, 100, 14]); L.box(pierre, [0, 104, 0], [16, 8, 16]); for (const [x, z, ry] of [[0, 8.05, 0], [8.05, 0, Math.PI / 2]] as [number, number, number][]) L.add(cadranHorloge(), new THREE.CircleGeometry(5, 32), [x, 104, z], [0, ry, 0]); L.add(ardoise, new THREE.ConeGeometry(10, 26, 4), [0, 121, 0], [0, Math.PI / 4, 0]); L.add(or, cylindre(0.3, 0.1, 8, 6), [0, 138, 0]);}
		else if (type === "newyork") {const r = alea(4); for (let k = 0; k < 9; k++) {const h = 90 + r() * 170, w = 14 + r() * 14; L.add(facade(2, false, true), boite(w, h, w), [(k - 4) * 26 + (r() - 0.5) * 8, h / 2, -r() * 60]);} L.box(verre, [0, 150, 10], [22, 300, 22]); L.add(uni("#c8ccd2", 0.3, 0.7), new THREE.ConeGeometry(9, 40, 4), [0, 320, 10], [0, Math.PI / 4, 0]); L.add(uni("#c8ccd2", 0.3, 0.7), cylindre(0.4, 0.1, 30, 6), [0, 355, 10]);}
		else {const H = 190; for (let k = 0; k < 4; k++) {const a = (k / 4) * Math.PI * 2 + Math.PI / 4; for (let j = 0; j < 12; j++) {const y0 = (j / 12) * H, y1 = ((j + 1) / 12) * H, w0 = 30 * Math.pow(1 - y0 / H, 1.8) + 2, w1 = 30 * Math.pow(1 - y1 / H, 1.8) + 2; const p0 = new THREE.Vector3(Math.cos(a) * w0, y0, Math.sin(a) * w0), p1 = new THREE.Vector3(Math.cos(a) * w1, y1, Math.sin(a) * w1), d = p1.clone().sub(p0); const g = new THREE.CylinderGeometry(0.9, 0.9, d.length(), 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); L.add(fer, g, p0.clone().add(d.multiplyScalar(0.5)).toArray() as V3);}}
			for (const [y, w] of [[50, 22], [100, 12], [150, 6]]) L.box(fer, [0, y, 0], [w * 1.8, 2, w * 1.8]); for (let j = 1; j < 12; j++) {const y = (j / 12) * H, w = 30 * Math.pow(1 - y / H, 1.8) + 2; for (const s of [-1, 1]) {L.box(fer, [0, y, s * w * 0.7], [w * 1.4, 0.5, 0.5]); L.box(fer, [s * w * 0.7, y, 0], [0.5, 0.5, w * 1.4]);}} L.add(fer, cylindre(0.6, 0.3, 14, 6), [0, H + 7, 0]);}
	}), [type]);
	return <Maillages lot={lot} ombre={false} />;
};
const TriptyqueFP: React.FC<{t: number}> = ({t}) => <>
	{(["londres", "newyork", "paris"] as const).map((m, i) => <group key={m} position={[i * 500, 0, 0]}>
		<Immeubles cle={`trip-${m}`} bats={[...rangee(61 + i, -1, 9, -200, 60, 0, [4, 6]), ...rangee(71 + i, 1, 9, -200, 60, 0, [4, 6])]} sec details={1} />
		<mesh geometry={boite(18, 0.2, 600)} material={paves(true)} position={[0, -0.1, -100]} />
		<group position={[0, 0, m === "newyork" ? -320 : -270]}><Monument type={m} /></group>
		<group position={[0, 0, -8]}><PortailRouge /><FlaqueCiel t={t} r={2.1} pluie={0} graine={i + 3} /><PotsFleurs r={3.6} n={9} eviter={[0, Math.PI, Math.PI / 2]} /></group>
		{[-30, 0, 30].map((z, k) => <Arbre key={k} p={[k % 2 ? 6.8 : -6.8, 0, z]} s={0.55} t={t} graine={k + i} />)}
	</group>)}
</>;

// ================================================================ assemblage
export type PropsFillePluie = {
	zone: ZoneFP; t: number;
	/** pluie 0…1,5 (défaut 1 dehors sous la pluie, 0 pour ciel/été/triptyque et `sec`) */ pluie?: number;
	/** ville séchée au soleil (toit et rue de l'été, 29-30) : ciel bleu, pas de pluie ni de plafond */ sec?: boolean;
	/** colonne de soleil : `cible` (monde) = où elle tombe, trou de ciel au-dessus le long de `FP.toit.soleilDir`, `r`, `k` 0…1 ouverture, `i` lumière */
	soleil?: {cible: V3; r?: number; k?: number; i?: number; o?: number};
	/** gouttes sur l'objectif (gros plans sous l'averse) 0…1 */ objectif?: number;
	/** salon */ moment?: MomentSalon; barres?: number; heure?: number; lampe?: number;
	/** train */ station?: number; quai?: number; vitesse?: number;
	/** toit : flaque en mode prairie (scène secondaire : `flaqueScene` posée dedans, vue `flaqueVue`), linge, porte de la cage 0…1 */
	flaquePrairie?: boolean; flaqueScene?: React.ReactNode; flaqueVue?: {de: V3; vers: V3; fov?: number}; flaqueEclat?: number; linge?: boolean; porte?: number;
	/** lueur d'éclair dans les nuages 0…1 */ eclair?: number;
};
const PLUVIEUX: Partial<Record<ZoneFP, true>> = {rue: true, laverie: true, toit: true, salon: true, inondee: true};
export const LieuFillePluie: React.FC<PropsFillePluie> = (p) => {
	const {zone, t} = p, sec = !!p.sec || (zone === "salon" && p.moment === "matin");
	const pluie = sec ? 0 : p.pluie ?? (PLUVIEUX[zone] ? (zone === "laverie" ? 0.5 : 1) : 0);
	const o = O[zone];
	const cy = zone === "toit" ? CIEL_Y.toit : zone === "inondee" ? CIEL_Y.inondee : CIEL_Y.rue;
	const sol = p.soleil, solK = sol ? Math.max(0, Math.min(1, sol.k ?? 1)) : 0;
	const de = sol ? trouAuDessus(sol.cible, cy) : null;
	const colonnes = sol && de && solK > 0 ? [colonneRayon(de, sol.cible, (sol.r ?? 2.8) * solK)] : [];
	const dedans: [number, number, number, number, number, number] | undefined = zone === "laverie" ? [o[0] - 7.3, -1, o[2] - 20.4, o[0] + 7.3, 8, o[2] - 0.1] : zone === "salon" ? [o[0] - 8.3, o[1] - 0.5, o[2] - 6.3, o[0] + 8.2, o[1] + 8.5, o[2] + 6.3] : undefined;
	const solY = zone === "toit" ? -26 : zone === "salon" ? 0 : zone === "inondee" ? FP.inondee.eauY : 0;
	return <>
		<group position={o}>
			{zone === "rue" && <RueFP t={t} sec={sec} />}
			{zone === "laverie" && <LaverieFP t={t} />}
			{zone === "toit" && <ToitFP t={t} sec={sec} linge={p.linge ?? true} flaque={p.flaqueScene} flaquePrairie={p.flaquePrairie} flaqueVue={p.flaqueVue} flaqueEclat={p.flaqueEclat} porte={p.porte} caleconSoleil={sol && Math.hypot(sol.cible[0] - FP.toit.calecon[0], sol.cible[2] - FP.toit.calecon[2]) < 2.5 ? solK : 0} />}
			{zone === "salon" && <SalonFP t={t} moment={p.moment ?? "nuit"} barres={p.barres ?? 0} heure={p.heure ?? 22.3} lampe={p.lampe} />}
			{zone === "train" && <><RameTrain t={t} station={p.station ?? 0} quai={p.quai ?? 0} vitesse={p.vitesse ?? 26} />{[-15, -5, 5, 15].map((z) => <Point key={z} p={[0, 6.9, z]} c="#fff2dc" i={22} portee={14} />)}</>}
			{zone === "inondee" && <InondeeFP t={t} />}
			{zone === "ciel" && <CielFP t={t} />}
			{zone === "mariage" && <MariageFP t={t} />}
			{zone === "kermesse" && <KermesseFP t={t} />}
			{zone === "mamie" && <MamieFP t={t} />}
			{zone === "triptyque" && <TriptyqueFP t={t} />}
		</group>
		{/* ciel */}
		{(zone === "ciel") && <CielDome hor="#d6ecff" zen="#2a68d8" bas="#eef6ff" />}
		{(sec || zone === "mariage" || zone === "kermesse" || zone === "mamie" || zone === "triptyque") && zone !== "ciel" && <CielDome hor="#e6f3ff" zen="#3a7ae0" />}
		{!sec && PLUVIEUX[zone] && <>
			<CielDome hor="#8e98aa" zen="#5a6478" bas="#6a7280" />
			<PlafondNuages y={o[1] + cy - (zone === "salon" ? 11 : 0)} t={t} eclair={p.eclair ?? 0} trou={de && solK > 0 ? {x: de[0], z: de[2], r: (sol!.r ?? 2.8) * 3.2, k: solK} : undefined} />
		</>}
		{zone === "train" && <CielDome hor="#0a1430" zen="#02040e" />}
		{(sec || zone === "mariage" || zone === "kermesse" || zone === "mamie" || zone === "triptyque") && zone !== "ciel" && zone !== "salon" && zone !== "laverie" && <>
			<NuagesVolume centre={[o[0] + 120, 190, o[2] - 520]} etendue={[2600, 900]} epaisseur={50} n={22} taille={1.3} t={t} vitesse={7} seed={31} />
			<NuagesVolume centre={[o[0] - 300, 260, o[2] - 260]} etendue={[1400, 1600]} epaisseur={40} n={10} taille={1.0} t={t} vitesse={5} seed={47} />
		</>}
		{pluie > 0 && <PluieForte t={t} force={pluie} sol={o[1] + solY - (zone === "salon" ? 11 : 0)} colonnes={colonnes} dedans={dedans} objectif={p.objectif ?? 0} rideaux={zone !== "laverie"}
			eclabousses={zone === "rue" ? {centre: [o[0], 0, o[2] - 10], etendue: [16, 60]} : zone === "toit" ? {centre: [o[0], 0, o[2] - 2], etendue: [30, 26]} : undefined} />}
		{sol && de && solK > 0 && <RayonSoleil de={de} vers={sol.cible} r={sol.r ?? 2.8} k={solK} i={sol.i ?? 5} o={sol.o ?? 0.5} t={t} />}
	</>;
};
export const LIEUX_FP = Object.fromEntries((Object.keys(O) as ZoneFP[]).map((z) => [z, {O: O[z], ecl: z === "laverie" ? ECL_FP.laverie : z === "train" ? ECL_FP.train : z === "salon" ? ECL_FP.salonNuit : z === "inondee" ? ECL_FP.inondee : z === "ciel" ? ECL_FP.ciel : PLUVIEUX[z] ? ECL_FP.pluie : ECL_FP.ete}])) as Record<ZoneFP, {O: V3; ecl: P}>;
export {Parapluie};
