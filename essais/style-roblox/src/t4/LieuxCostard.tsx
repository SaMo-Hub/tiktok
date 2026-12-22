// Décors de « Costard blanc » épisode 1 (cb01, « On m'a payé un million… », 21/12/2026). Qualité visée : @Toromation (décors riches et
// lisibles, lumière vive et chaude, couleurs franches). Lycéens : fête d'anniversaire d'ado (aucun bar ni alcool), limousine avec chauffeur.
//  - `CafeCB`    : café chic de jour (mosaïque, boiseries vert sapin, banquettes de velours, tables de marbre, comptoir de zinc, percolateur,
//                  vitrine de pâtisseries, suspensions globes, baie vitrée à petits bois noirs sur une rue haussmannienne au soleil).
//                  Props : `mallette` 0…1 (ouverture de la mallette posée sur la table, -1 = pas de mallette), `tasses`.
//  - `ChambreCB` : chambre de Romy le soir (lit à tête capitonnée, couette rose, peluches, coiffeuse à miroir et ampoules, pouf, guirlandes
//                  lumineuses, polaroïds, néon cœur, fenêtre sur la ville à l'heure bleue). Props : `reflet` (miroir réel), `sac` (sac posé).
//  - `FeteCB`    : salle de fête d'anniversaire (parquet, boiseries blanches et or, hautes fenêtres de nuit, guirlandes, arches de ballons,
//                  banderole « JOYEUX ANNIVERSAIRE ROMY », petite estrade et pied de micro, table du gâteau, buffet sans alcool, boule à
//                  facettes et projecteurs colorés). Props : `micro` (dans la pince), `gateau` (bascule 0…1 ; 2 = écrasé par terre),
//                  `fete` 0…1 (projecteurs colorés ; 0 = lumières de salle seules, après la rupture).
//  - `RueCB`     : rue de nuit devant la salle (façade éclairée « LE PAVILLON », marquise, marches, réverbères, arbres, immeubles en face)
//                  avec la limousine garée le long du trottoir. Props : `porte` 0…1 (porte arrière de la limousine), `fenetres` (fête allumée).
//  - `LimoCB`    : intérieur de la limousine la nuit (banquette arrière de cuir, banquette latérale, plafond étoilé, bandeaux bleu-violet,
//                  vitres teintées sur la ville qui défile, cloison du chauffeur). Props : `t` (défilement), `ville` 0…1.
// Repères LOCAUX dans `CB`, lumières `ECL_CB`, registre `LIEUX_CB` (ajouté à `LIEUX` de Decors4) ; places des figurants `placesFete`.
// Contrôle : `TestCostard` (entrée src/index-cb01.tsx) → outils/planche_cb01.py → out/t4/cb01/references/.
import React, {useMemo} from "react";
import * as THREE from "three";
import {Reflector} from "three/examples/jsm/objects/Reflector.js";
import type {V3} from "./Decor4";
import {Faisceau, Halo, Lot, Maillages, Point, Poussiere, Rayon, boite, murPerce} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {Jeu, bois2, matJeu, matLumi, matUni, normale} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {TasseCafe, Croissant} from "../../../../bibliotheque/three/objets/ObjetsTable";
import {ArcheBallons, BanderoleTexte, BouleFacettes, GuirlandeLumineuse, Mallette, MicroPied, SacMain} from "../../../../bibliotheque/three/objets/ObjetsSoiree";
import {Ballons} from "../../../../bibliotheque/three/objets/ObjetsFete";
import {Limousine} from "../../../../bibliotheque/three/objets/Limousine";
import {GateauRomy, GateauRomyEcrase} from "./ObjetsCostard";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const POLICE = '"Outfit", "Arial Black", sans-serif';

// ================================================================ repères
/** Origines (monde) et repères (coordonnées LOCALES). Un personnage fait ~5 de haut (taille 1) ; assise = 1,05 (pose `assis`). */
export const CB = {
	cafe: {
		O: [0, 0, 9000] as V3, X: 12, Z: 8, H: 7,
		/** table de la banquette contre la baie (plateau y 2,3) ; Inès assise côté −x (regarde +x), Dorian côté +x (regarde −x) */
		table: [0, 2.3, 4.6] as V3, ines: [-2.55, 0, 4.6] as V3, dorian: [2.55, 0, 4.6] as V3, lacetInes: 90, lacetDorian: -90,
		/** mallette sur la table (rotation y +90° : charnière côté Inès, s'ouvre vers elle, Dorian voit les billets) */
		mallette: [0.15, 2.3, 4.6] as V3, malletteRy: 90,
		/** comptoir (mur x −12), vitrine, percolateur ; porte vitrée dans la baie à x 9 */
		comptoir: [-9.6, 0, -1] as V3, porte: [9, 0, 8] as V3,
	},
	chambre: {
		O: [0, 0, 9500] as V3, X: 8, Z: 6.5, H: 6.4,
		/** coiffeuse contre le mur x −8 (plateau y 2,4, miroir centré y 4,4) ; Romy assise sur le pouf face au miroir (regarde −x) */
		coiffeuse: [-7.4, 0, 0.6] as V3, miroir: [-7.85, 3.95, 0.6] as V3, romy: [-5.1, 0, 0.6] as V3, lacetRomy: -90,
		/** lit contre le mur du fond (z −6,5), tête au fond, dessus de la couette à 1,04 (= assise) ; Dorian assis au bord du lit, côté coiffeuse (regarde −x vers Romy) */
		lit: [1.6, 0, -2.6] as V3, dorian: [-0.35, 0, -1.6] as V3, lacetDorian: -70,
		/** fenêtre (mur z −6,5, x 5,4) sur la ville à l'heure bleue ; sac à main posé sur la coiffeuse */
		fenetre: [5.6, 3.6, -6.5] as V3, sac: [-7.25, 2.4, 2.3] as V3,
	},
	fete: {
		O: [0, 0, 10000] as V3, X: 17, Z: 15, H: 10,
		/** estrade (plateau y 1, x ±6, z −15…−9,5, deux marches) ; pied de micro au bord ; Dorian au micro */
		estrade: {y: 1, x: 6, z0: -15, z1: -9.5}, micro: [-1.6, 1, -10.5] as V3, dorianMicro: [0.7, 1, -11.4] as V3,
		/** table ronde du gâteau (plateau y 2,4) à droite de l'estrade, gâteau dessus ; buffet le long du mur x −17 */
		tableGateau: [7.6, 0, -6.4] as V3, gateau: [7.6, 2.45, -6.4] as V3, buffet: [-15.6, 0, 0] as V3,
		/** Romy au premier rang face à l'estrade ; Inès au premier rang, côté gauche, téléphone levé */
		romy: [2.2, 0, -5.2] as V3, ines: [-3.4, 0, -5.0] as V3,
		/** porte d'entrée (mur z 15), allée centrale libre (x −1,5…1,5) pour la sortie de Romy puis de Dorian */
		porte: [0, 0, 15] as V3,
	},
	rue: {
		O: [0, 0, 10600] as V3,
		/** façade de la salle (z −10), entrée et marquise à x 0 (marches jusqu'à z −7,6), trottoir z −10…−3, bordure z −3, chaussée z −3…10 */
		porte: [0, 0, -10] as V3, marches: [0, 0, -7.6] as V3, bordure: -3,
		/** limousine garée le long du trottoir (axe x, avant vers +x, porte arrière côté trottoir), seuil où se tient Dorian */
		limo: [2, 0, 0.1] as V3, seuil: [-3.0, 0, -4.2] as V3,
	},
	limo: {
		O: [0, 0, 11200] as V3,
		/** habitacle : x ±3 (largeur), z −6…8 (cloison du chauffeur à z 8), plancher y 0, plafond y 4,9 ; banquette arrière (assise y 1,05,
		 *  dossier à z −5,9) : places Romy (x 1,3) et Dorian (x −1,3), regard vers +z ; mallette posée entre eux */
		romy: [1.75, 0, -4.7] as V3, dorian: [-1.75, 0, -4.7] as V3, mallette: [0, 1.05, -4.85] as V3, lacet: 0,
	},
};

// ================================================================ matières
const hache = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
const jeuxCB = new Map<string, Jeu>();
const jeuCB = (cle: string, W: number, H: number, dessin: (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, r: () => number) => void, force = 2.5): Jeu => {
	let j = jeuxCB.get(cle);
	if (!j) {
		const a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = b.width = W; a.height = b.height = H;
		const h = b.getContext("2d")!; h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
		dessin(a.getContext("2d")!, h, alea(hache(cle)));
		j = {couleur: a, relief: normale(b, force)}; jeuxCB.set(cle, j);
	}
	return j;
};
/** Carreaux de ciment blancs à cabochons noirs (sol de café parisien). */
const mosaique = () => jeuCB("cb-mosaique", 512, 512, (c, h, r) => {
	c.fillStyle = "#ece6da"; c.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
		const x = i * 64, y = j * 64, v = 0.96 + r() * 0.06;
		c.fillStyle = nuance("#f2ece0", v); c.fillRect(x + 1, y + 1, 62, 62);
		c.fillStyle = "#1c1c22"; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 10, y); c.lineTo(x, y + 10); c.lineTo(x - 10, y); c.fill();
		h.fillStyle = "#606060"; h.fillRect(x, y, 64, 1.5); h.fillRect(x, y, 1.5, 64);
	}
	for (let i = 0; i < 3000; i++) {c.fillStyle = `rgba(0,0,0,${r() * 0.05})`; c.fillRect(r() * 512, r() * 512, 2, 2);}
}, 1.5);
/** Peinture murale lisse (aucun manque ni tache : intérieurs soignés), grain très fin. */
const peint = (cle: string, teinte: string) => jeuCB(`cb-peint-${cle}`, 256, 256, (c, h, r) => {
	c.fillStyle = teinte; c.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 2500; i++) {const v = r(); c.fillStyle = v < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.03)"; c.fillRect(r() * 256, r() * 256, 1.5, 1.5); h.fillStyle = v < 0.5 ? "#888" : "#787878"; h.fillRect(r() * 256, r() * 256, 2, 2);}
}, 0.6);
/** Lambris à panneaux moulurés (bas des murs). */
const lambris = (cle: string, teinte: string) => jeuCB(`cb-lambris-${cle}`, 512, 512, (c, h) => {
	c.fillStyle = teinte; c.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 2; i++) {
		const x = i * 256 + 26, y = 40, w = 204, hh = 430;
		c.fillStyle = nuance(teinte, 0.82); c.fillRect(x - 6, y - 6, w + 12, hh + 12);
		c.fillStyle = nuance(teinte, 1.12); c.fillRect(x, y, w, hh);
		c.fillStyle = nuance(teinte, 1.03); c.fillRect(x + 14, y + 14, w - 28, hh - 28);
		h.fillStyle = "#505050"; h.fillRect(x - 6, y - 6, w + 12, hh + 12); h.fillStyle = "#b0b0b0"; h.fillRect(x, y, w, hh); h.fillStyle = "#9a9a9a"; h.fillRect(x + 14, y + 14, w - 28, hh - 28);
	}
	c.fillStyle = nuance(teinte, 0.7); c.fillRect(0, 0, 512, 8);
}, 2.2);
/** Velours capitonné (banquettes) : boutons et plis en losanges. */
const capitonne = (cle: string, teinte: string) => jeuCB(`cb-capit-${cle}`, 256, 256, (c, h) => {
	c.fillStyle = teinte; c.fillRect(0, 0, 256, 256);
	for (let i = -1; i < 5; i++) for (let j = -1; j < 5; j++) {
		const x = i * 64 + (j % 2) * 32, y = j * 64;
		const d = c.createRadialGradient(x + 32, y + 32, 4, x + 32, y + 32, 40); d.addColorStop(0, "rgba(255,255,255,0.16)"); d.addColorStop(1, "rgba(0,0,0,0.18)");
		c.fillStyle = d; c.fillRect(x, y, 64, 64);
		const g = h.createRadialGradient(x + 32, y + 32, 2, x + 32, y + 32, 40); g.addColorStop(0, "#d0d0d0"); g.addColorStop(1, "#505050"); h.fillStyle = g; h.fillRect(x, y, 64, 64);
		c.fillStyle = "rgba(0,0,0,0.5)"; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
	}
}, 3);
/** Marbre blanc veiné. */
const marbre = (cle: string, fond = "#f2f0ec", veine = "rgba(120,120,130,") => jeuCB(`cb-marbre-${cle}`, 512, 512, (c, _h, r) => {
	c.fillStyle = fond; c.fillRect(0, 0, 512, 512);
	for (let v = 0; v < 14; v++) {c.strokeStyle = `${veine}${0.1 + r() * 0.25})`; c.lineWidth = 0.8 + r() * 2.4; c.beginPath(); let x = r() * 512, y = 0; c.moveTo(x, y); while (y < 512) {x += (r() - 0.5) * 40; y += 20 + r() * 30; c.lineTo(x, y);} c.stroke();}
}, 0.5);
/** Parquet en chevrons (point de Hongrie simplifié). */
const chevrons = (cle: string, teinte: string) => jeuCB(`cb-chev-${cle}`, 512, 512, (c, h, r) => {
	c.fillStyle = teinte; c.fillRect(0, 0, 512, 512);
	const L = 128, l = 32;
	for (let j = -2; j < 20; j++) for (let i = -2; i < 6; i++) {
		const x = i * 2 * l * 2, y = j * l;
		for (const s of [0, 1]) {
			c.save(); c.translate(x + s * l * 2, y); c.rotate(s ? -Math.PI / 4 : Math.PI / 4);
			c.fillStyle = nuance(teinte, 0.82 + r() * 0.32); c.fillRect(0, 0, L, l - 2);
			for (let k = 0; k < 3; k++) {c.strokeStyle = `rgba(60,30,10,${0.08 + r() * 0.08})`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 6 + k * 8 + r() * 4); c.lineTo(L, 6 + k * 8 + r() * 4); c.stroke();}
			c.restore();
			h.save(); h.translate(x + s * l * 2, y); h.rotate(s ? -Math.PI / 4 : Math.PI / 4); h.fillStyle = "#b8b8b8"; h.fillRect(0, 0, L, l - 2); h.restore();
		}
	}
}, 1.6);
/** Façade haussmannienne (pierre crème, fenêtres hautes, balcons de fer forgé, commerces au rez-de-chaussée) ; `nuit` = fenêtres allumées. */
const facade = (cle: string, pierre: string, nuit: boolean, auvent: string) => jeuCB(`cb-facade-${cle}-${nuit}`, 512, 1024, (c, h, r) => {
	c.fillStyle = pierre; c.fillRect(0, 0, 512, 1024);
	for (let y = 0; y < 1024; y += 24) {c.fillStyle = "rgba(0,0,0,0.06)"; c.fillRect(0, y, 512, 2);}
	// toit de zinc
	c.fillStyle = nuit ? "#2a2e3a" : "#6a7484"; c.fillRect(0, 0, 512, 120); for (let x = 0; x < 512; x += 16) {c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x, 0, 2, 120);}
	c.fillStyle = nuance(pierre, 0.8); c.fillRect(0, 118, 512, 16);
	// étages : 4 rangs de 4 fenêtres
	for (let e = 0; e < 4; e++) for (let k = 0; k < 4; k++) {
		const x = 30 + k * 122, y = 160 + e * 170, w = 70, hh = 120;
		c.fillStyle = nuance(pierre, 0.85); c.fillRect(x - 8, y - 12, w + 16, hh + 20);
		const allume = nuit && r() < 0.55;
		const g = c.createLinearGradient(0, y, 0, y + hh);
		if (allume) {g.addColorStop(0, "#ffd890"); g.addColorStop(1, "#ff9a50");} else if (nuit) {g.addColorStop(0, "#141a30"); g.addColorStop(1, "#0a0e1c");} else {g.addColorStop(0, "#9ab8d8"); g.addColorStop(0.5, "#46607e"); g.addColorStop(1, "#2a3a50");}
		c.fillStyle = g; c.fillRect(x, y, w, hh);
		if (!nuit) {c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.moveTo(x + 10, y); c.lineTo(x + 30, y); c.lineTo(x + 6, y + 50); c.lineTo(x, y + 30); c.fill();}
		c.fillStyle = "#e8e2d4"; c.fillRect(x + w / 2 - 2, y, 4, hh); c.fillRect(x, y + hh * 0.45, w, 4);
		h.fillStyle = "#404040"; h.fillRect(x, y, w, hh);
		// balcon de fer forgé
		if (e === 0 || e === 2 || k % 2 === 0) {c.fillStyle = "#16161a"; c.fillRect(x - 14, y + hh - 26, w + 28, 4); c.fillRect(x - 14, y + hh + 6, w + 28, 4); for (let b = 0; b < 10; b++) c.fillRect(x - 12 + b * 10, y + hh - 24, 2, 30);
			h.fillStyle = "#d0d0d0"; h.fillRect(x - 14, y + hh - 26, w + 28, 36);}
	}
	// rez-de-chaussée : vitrine et auvent
	c.fillStyle = nuance(pierre, 0.75); c.fillRect(0, 860, 512, 164);
	c.fillStyle = nuit ? "#ffcf86" : "#2a3442"; c.fillRect(40, 900, 432, 124);
	if (nuit) {c.fillStyle = "rgba(120,60,20,0.4)"; for (let x = 60; x < 460; x += 50) c.fillRect(x, 940, 30, 70);}
	c.fillStyle = auvent; c.fillRect(20, 862, 472, 34); for (let x = 20; x < 492; x += 36) {c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x, 862, 18, 34);}
}, 1.5);
const MC = {
	mosaique: () => matJeu("cb-mos", mosaique(), 4, {rug: 0.5, relief: 0.8}),
	lambrisVert: () => matJeu("cb-lamb-v", lambris("vert", "#1f4a3a"), [4, 3], {rug: 0.55}),
	enduitCreme: () => matJeu("cb-peint-c", peint("creme", "#efe3cc"), 4, {rug: 0.92}),
	velours: () => matJeu("cb-velours", capitonne("vert", "#1e6a4e"), 1.6, {rug: 0.75, relief: 1.2}),
	marbre: () => matJeu("cb-marbre", marbre("cafe"), 2, {rug: 0.25}),
	bois: () => matJeu("cb-bois", bois2("cb-bois", "#5a3420", 5), 2, {rug: 0.5}),
	laiton: () => matUni("#d0a04a", 0.3, 0.75),
	noir: () => matUni("#141418", 0.4, 0.5),
};

// ================================================================ petits éléments communs
/** Plante en pot (feuilles en lames vert franc, pot de céramique). */
const Plante: React.FC<{p: V3; s?: number; pot?: string; g?: number}> = ({p, s = 1, pot = "#e8e2d8", g = 1}) => {
	const F = useMemo(() => {const r = alea(70 + g); return Array.from({length: 14}, () => ({a: r() * 6.28, e: 0.4 + r() * 0.9, l: 1.2 + r() * 1.2, w: 0.35 + r() * 0.2}));}, [g]);
	const vert = matUni("#2f8a46", 0.6, 0, 0.06, true), vert2 = matUni("#46a858", 0.6, 0, 0.06, true);
	return <group position={p} scale={s}>
		<mesh material={matUni(pot, 0.5)} position={[0, 0.55, 0]} castShadow receiveShadow><cylinderGeometry args={[0.55, 0.42, 1.1, 14]} /></mesh>
		<mesh material={matUni("#3a2a1a", 0.9)} position={[0, 1.08, 0]}><cylinderGeometry args={[0.5, 0.5, 0.04, 12]} /></mesh>
		{F.map((f, i) => <mesh key={i} material={i % 2 ? vert : vert2} position={[Math.cos(f.a) * 0.15, 1.1, Math.sin(f.a) * 0.15]} rotation={[0, -f.a, f.e]} castShadow><planeGeometry args={[f.w, f.l]} /></mesh>)}
	</group>;
};
/** Suspension globe (verre opalin émissif, monture laiton, câble) + vraie lumière chaude. */
const Globe: React.FC<{p: V3; i?: number; portee?: number; r?: number; c?: string; ombre?: boolean}> = ({p, i = 14, portee = 9, r = 0.45, c = "#ffd8a0", ombre = false}) => (<group>
	<mesh material={matUni("#1a1a1a", 0.5)} position={[p[0], p[1] + 1.2, p[2]]}><cylinderGeometry args={[0.015, 0.015, 2.4, 4]} /></mesh>
	<mesh material={MC.laiton()} position={[p[0], p[1] + r + 0.02, p[2]]}><cylinderGeometry args={[0.12, 0.16, 0.14, 10]} /></mesh>
	<mesh material={matLumi(c, 1.25)} position={p}><sphereGeometry args={[r, 18, 12]} /></mesh>
	{i > 0 && <Point p={[p[0], p[1] - 0.2, p[2]]} c={c} i={i} portee={portee} ombre={ombre} />}
</group>);
/** Ciel peint (dôme) pour les extérieurs vus par une fenêtre : dégradé vertical. */
const CielDome: React.FC<{haut: string; bas: string; r?: number}> = ({haut, bas, r = 300}) => {
	const m = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d")!;
		const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, haut); d.addColorStop(0.55, bas); d.addColorStop(1, bas); g.fillStyle = d; g.fillRect(0, 0, 4, 256);
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false});
	}, [haut, bas]);
	return <mesh material={m} renderOrder={-10}><sphereGeometry args={[r, 24, 12]} /></mesh>;
};
/** Arbre d'alignement (tronc, houppier en boules à facettes). */
const Arbre: React.FC<{p: V3; s?: number; c?: string; g?: number}> = ({p, s = 1, c = "#3f8a3a", g = 1}) => {
	const B = useMemo(() => {const r = alea(40 + g); return Array.from({length: 7}, () => [(r() - 0.5) * 3.2, 7.4 + r() * 2.4, (r() - 0.5) * 3.2, 1.4 + r() * 0.9] as const);}, [g]);
	return <group position={p} scale={s}>
		<mesh material={matUni("#4a3626", 0.9)} position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.22, 0.32, 7.2, 8]} /></mesh>
		<mesh material={matUni("#2a2a2e", 0.6, 0.4)} position={[0, 0.03, 0]}><cylinderGeometry args={[1.1, 1.1, 0.06, 12]} /></mesh>
		{B.map(([x, y, z, rr], i) => <mesh key={i} material={matUni(i % 2 ? c : nuance(c, 1.2).replace("rgb", "rgb"), 0.8)} position={[x, y, z]} castShadow><icosahedronGeometry args={[rr, 1]} /></mesh>)}
	</group>;
};
/** Réverbère parisien (fût noir, lanterne émissive) + vraie lumière. */
const Lampadaire: React.FC<{p: V3; i?: number; portee?: number; ombre?: boolean; h?: number}> = ({p, i = 60, portee = 16, ombre = false, h = 8}) => (<group position={p}>
	<mesh material={MC.noir()} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.12, 0.2, h, 10]} /></mesh>
	<mesh material={MC.noir()} position={[0, 0.4, 0]}><cylinderGeometry args={[0.32, 0.4, 0.8, 10]} /></mesh>
	<mesh material={MC.noir()} position={[0, h + 0.15, 0]}><cylinderGeometry args={[0.5, 0.3, 0.3, 8]} /></mesh>
	<mesh material={matLumi("#ffd290", 1.8)} position={[0, h + 0.75, 0]}><cylinderGeometry args={[0.42, 0.3, 0.9, 8]} /></mesh>
	<mesh material={MC.noir()} position={[0, h + 1.35, 0]}><coneGeometry args={[0.6, 0.5, 8]} /></mesh>
	<Halo p={[0, h + 0.75, 0]} c="#ffb860" s={2.4} o={0.35} />
	<Point p={[0, h + 0.5, 0]} c="#ffc880" i={i} portee={portee} ombre={ombre} />
</group>);

// ================================================================ 1. café chic de jour
const RueJour: React.FC = () => {
	const fac = [{x: -34, w: 26, h: 30, p: "#e8dcc4", a: "#1e5a40"}, {x: -6, w: 28, h: 34, p: "#efe4d0", a: "#8a1e2a"}, {x: 22, w: 26, h: 31, p: "#e2d4b8", a: "#20304e"}, {x: 48, w: 24, h: 28, p: "#ece0c8", a: "#6a4a1a"}];
	return <group>
		<CielDome haut="#3a7ae0" bas="#cfe4fa" />
		{/* trottoir, chaussée, passage piéton, trottoir d'en face */}
		<mesh material={matUni("#b8b0a4", 0.9)} position={[0, -0.05, 11]} receiveShadow><boxGeometry args={[160, 0.1, 6]} /></mesh>
		<mesh material={matUni("#d2cabe", 0.9)} position={[0, 0.12, 14.1]}><boxGeometry args={[160, 0.25, 0.4]} /></mesh>
		<mesh material={matUni("#4a4a52", 0.85)} position={[0, -0.04, 21]} receiveShadow><boxGeometry args={[160, 0.08, 14]} /></mesh>
		{Array.from({length: 7}, (_, i) => <mesh key={i} material={matUni("#eeeeee", 0.8)} position={[-8 + i * 1.6, 0.01, 21]}><boxGeometry args={[0.9, 0.02, 10]} /></mesh>)}
		<mesh material={matUni("#b8b0a4", 0.9)} position={[0, 0.1, 31]} receiveShadow><boxGeometry args={[160, 0.2, 6]} /></mesh>
		{fac.map((f, i) => <mesh key={i} material={matJeu(`cb-fac-${i}`, facade(`j${i}`, f.p, false, f.a), [f.w, f.h], {rug: 0.9})} geometry={boite(f.w, f.h, f.w)} position={[f.x, f.h / 2, 34 + f.w / 2]} castShadow receiveShadow />)}
		{[-24, -4, 16, 36].map((x, i) => <Arbre key={x} p={[x, 0, 12.4]} g={i} s={1.1} />)}
		{/* terrasse du café : deux petites tables rondes et chaises bistrot */}
		{[-6, 4].map((x) => <group key={x} position={[x, 0, 10.6]}>
			<mesh material={MC.marbre()} position={[0, 2.3, 0]} castShadow><cylinderGeometry args={[0.8, 0.8, 0.08, 18]} /></mesh>
			<mesh material={MC.noir()} position={[0, 1.15, 0]}><cylinderGeometry args={[0.07, 0.07, 2.3, 8]} /></mesh>
			{[-1, 1].map((s) => <group key={s} position={[s * 1.4, 0, 0]}><mesh material={matUni("#c8a070", 0.7)} position={[0, 1.05, 0]}><boxGeometry args={[1, 0.08, 1]} /></mesh><mesh material={matUni("#c8a070", 0.7)} position={[s * 0.48, 1.8, 0]}><boxGeometry args={[0.06, 1.4, 1]} /></mesh></group>)}
		</group>)}
	</group>;
};
const Banquette: React.FC<{p: V3; ry: number; long: number; haut?: number}> = ({p, ry, long, haut = 3.6}) => (
	// assise y 1,05, profondeur 1,5 (avant à +x local), dossier capitonné haut à −x local
	<group position={p} rotation={[0, THREE.MathUtils.degToRad(ry), 0]}>
		<mesh material={MC.bois()} position={[0, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.7, long]} /></mesh>
		<mesh material={MC.velours()} position={[0.05, 0.88, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.34, long - 0.1]} /></mesh>
		<mesh material={MC.velours()} position={[-0.62, 1.05 + (haut - 1.05) / 2, 0]} rotation={[0, 0, -0.08]} castShadow receiveShadow><boxGeometry args={[0.36, haut - 1.05, long - 0.1]} /></mesh>
		<mesh material={MC.bois()} position={[-0.8, haut / 2 + 0.1, 0]} castShadow><boxGeometry args={[0.22, haut + 0.2, long]} /></mesh>
		<mesh material={MC.laiton()} position={[-0.8, haut + 0.22, 0]}><boxGeometry args={[0.26, 0.06, long + 0.02]} /></mesh>
	</group>
);
const TableCafe: React.FC<{p: V3; l?: number; w?: number}> = ({p, l = 2.6, w = 1.9}) => (<group position={p}>
	<mesh material={MC.marbre()} position={[0, 2.26, 0]} castShadow receiveShadow><boxGeometry args={[l, 0.1, w]} /></mesh>
	<mesh material={MC.laiton()} position={[0, 2.19, 0]}><boxGeometry args={[l + 0.04, 0.04, w + 0.04]} /></mesh>
	<mesh material={MC.noir()} position={[0, 1.1, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 2.2, 8]} /></mesh>
	<mesh material={MC.noir()} position={[0, 0.04, 0]}><boxGeometry args={[1.4, 0.08, 0.3]} /></mesh><mesh material={MC.noir()} position={[0, 0.04, 0]}><boxGeometry args={[0.3, 0.08, 1.4]} /></mesh>
</group>);
const Gourmandise: React.FC<{p: V3; c: string; k: number}> = ({p, c, k}) => k % 3 === 0
	? <group position={p} scale={0.55}><Croissant dore={0.6} /></group>
	: <group position={p}><mesh material={matUni(c, 0.5)} position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.28, 0.3, 0.32, 14]} /></mesh><mesh material={matUni(k % 2 ? "#ffffff" : "#d8344a", 0.4)} position={[0, 0.36, 0]}><sphereGeometry args={[0.1, 8, 6]} /></mesh></group>;
export const CafeCB: React.FC<{t: number; mallette?: number; tasses?: boolean}> = ({t, mallette = 1, tasses = true}) => {
	const C = CB.cafe, {X, Z, H} = C;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		const ec = MC.enduitCreme(), lv = MC.lambrisVert(), bois = MC.bois();
		// murs : baie vitrée côté +z (grande ouverture), lambris vert en bas, enduit crème au-dessus
		env.add(ec, murPerce(2 * X, H, 0.4, [{x: 0, y: 0.6, w: 2 * X - 1.4, h: 5.6, carre: true}]), [0, 0, Z + 0.2]);
		env.add(ec, murPerce(2 * X, H, 0.4), [0, 0, -Z - 0.2]);
		env.add(ec, murPerce(2 * Z, H, 0.4), [-X - 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(ec, murPerce(2 * Z, H, 0.4), [X + 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(MC.mosaique(), boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(matJeu("cb-plafond", peint("plafond", "#f6efe4"), 4), boite(2 * X, 0.2, 2 * Z), [0, H + 0.1, 0]);
		for (const z of [-Z + 0.05]) l.box(lv, [0, 1.5, z], [2 * X, 3, 0.1]);
		for (const s of [-1, 1]) l.box(lv, [s * (X - 0.05), 1.5, 0], [0.1, 3, 2 * Z]);
		l.box(bois, [0, 3.05, -Z + 0.12], [2 * X, 0.12, 0.25]); for (const s of [-1, 1]) l.box(bois, [s * (X - 0.12), 3.05, 0], [0.25, 0.12, 2 * Z]);
		// corniche moulurée et poutres du plafond
		for (const z of [-Z + 0.2, Z - 0.2]) l.box(matUni("#efe6d6", 0.8), [0, H - 0.2, z], [2 * X, 0.4, 0.4]);
		for (const x of [-6, 0, 6]) l.box(matUni("#f2eadc", 0.8), [x, H - 0.15, 0], [0.5, 0.3, 2 * Z]);
		// baie : allège, petits bois noirs (montants tous les ~2,6, traverse à y 5), porte vitrée à x 9
		l.box(lv, [0, 0.3, Z - 0.05], [2 * X, 0.6, 0.3]);
		for (let x = -X + 0.7; x <= X - 0.6; x += 2.62) l.box(MC.noir(), [x, 3.4, Z], [0.14, 5.6, 0.2]);
		l.box(MC.noir(), [0, 5.0, Z], [2 * X - 1.4, 0.12, 0.2]); l.box(MC.noir(), [0, 6.2, Z], [2 * X - 1.4, 0.16, 0.22]);
		// comptoir de zinc (le long du mur x −12) : façade en bois à panneaux, dessus de zinc, rail de laiton
		const [cx, , cz] = C.comptoir;
		l.box(bois, [cx, 1.2, cz], [1.6, 2.4, 9]); l.box(matUni("#b8bcc4", 0.3, 0.8), [cx, 2.46, cz], [1.9, 0.12, 9.3]);
		l.box(MC.laiton(), [cx + 0.85, 0.3, cz], [0.06, 0.06, 9]);
		// étagères derrière le comptoir (bois et miroir), ardoise du menu
		for (const y of [3.4, 4.4, 5.4]) l.box(bois, [-X + 0.35, y, cz], [0.5, 0.08, 8]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const verre = useMemo(() => new THREE.MeshPhysicalMaterial({color: "#dff0ff", roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false}), []);
	const ardoise = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 512; c.height = 384; const g = c.getContext("2d")!;
		g.fillStyle = "#1e2420"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#c8a060"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 368);
		g.fillStyle = "#f4f0e6"; g.font = `900 58px ${POLICE}`; g.textAlign = "center"; g.fillText("CAFÉ · THÉ", 256, 96); g.font = `700 34px ${POLICE}`;
		[["Expresso", "2,50"], ["Chocolat chaud", "4,00"], ["Pâtisserie", "5,50"], ["Jus pressé", "4,50"]].forEach(([a, b], i) => {g.textAlign = "left"; g.fillText(a, 50, 170 + i * 52); g.textAlign = "right"; g.fillText(b, 462, 170 + i * 52);});
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.9});
	}, []);
	const [cx, , cz] = C.comptoir, [tx, ty, tz] = C.table;
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			<mesh material={verre} position={[0, 3.4, Z + 0.02]}><planeGeometry args={[2 * X - 1.4, 5.6]} /></mesh>
			<RueJour />
			{/* banquettes et table de la scène (contre la baie) */}
			<Banquette p={[-2.95, 0, tz]} ry={0} long={3.4} />
			<Banquette p={[2.95, 0, tz]} ry={180} long={3.4} />
			<TableCafe p={[tx, 0, tz]} />
			{mallette >= 0 && <group position={C.mallette} rotation={[0, THREE.MathUtils.degToRad(C.malletteRy), 0]}><Mallette ouvert={mallette} lueur={mallette > 0.5 ? 1.2 : 0} /></group>}
			{tasses && <>
				<group position={[tx + 0.95, ty + 0.02, tz + 0.55]} scale={0.42}><TasseCafe c="#1e6a4e" cafe={0.7} /></group>
				<group position={[tx - 0.95, ty + 0.02, tz - 0.5]} scale={0.42}><TasseCafe c="#1e6a4e" cafe={0.3} /></group>
			</>}
			{/* autres banquettes le long du mur du fond, tables, chaises bistrot */}
			{[-6, 0, 6].map((x) => <group key={x}><Banquette p={[x, 0, -Z + 0.95]} ry={-90} long={4.6} /><TableCafe p={[x, 0, -Z + 3.1]} l={2.2} w={1.4} />
				<group position={[x + 0.5, 2.33, -Z + 3.0]} scale={0.38}><TasseCafe c="#1e6a4e" cafe={0.5} /></group></group>)}
			{[7, 9.6].map((x, i) => <TableCafe key={x} p={[x, 0, i ? -1 : 2.6]} l={1.6} w={1.6} />)}
			{/* miroirs biseautés au-dessus des banquettes du fond, appliques */}
			{[-6, 0, 6].map((x) => <group key={x}>
				<mesh material={matUni("#9aa8b4", 0.08, 0.9)} position={[x, 4.6, -Z + 0.12]}><boxGeometry args={[4, 2.2, 0.05]} /></mesh>
				<mesh material={MC.laiton()} position={[x, 4.6, -Z + 0.1]}><boxGeometry args={[4.2, 2.4, 0.03]} /></mesh>
				<mesh material={matLumi("#ffd8a0", 1.2)} position={[x + 2.6, 4.4, -Z + 0.35]}><sphereGeometry args={[0.22, 10, 8]} /></mesh>
			</group>)}
			{/* comptoir : percolateur chromé, tasses empilées, vitrine de pâtisseries réfrigérée, tabourets */}
			<group position={[cx + 0.1, 2.52, cz - 2.2]}>
				<mesh material={matUni("#d8dce4", 0.15, 0.9)} position={[0, 0.7, 0]} castShadow><boxGeometry args={[1.2, 1.4, 2.0]} /></mesh>
				{/* façade : bandeau laiton, manomètre, deux groupes avec porte-filtres noirs, buse vapeur, grille d'égouttage, tasses chauffées dessus */}
				<mesh material={MC.laiton()} position={[0.61, 1.12, 0]}><boxGeometry args={[0.03, 0.16, 1.9]} /></mesh>
				<mesh material={matUni("#f4f0e6", 0.3)} position={[0.62, 0.86, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.03, 16]} /></mesh>
				{[-0.55, 0.55].map((z) => <group key={z} position={[0.62, 0.55, z]}>
					<mesh material={matUni("#c8ccd4", 0.15, 0.9)} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.14, 14]} /></mesh>
					<mesh material={MC.noir()} position={[0.28, -0.05, 0]} rotation={[0, 0, Math.PI / 2 - 0.15]}><cylinderGeometry args={[0.05, 0.05, 0.55, 8]} /></mesh>
					<group position={[0.16, -0.42, 0]} scale={0.32}><TasseCafe c="#1e6a4e" cafe={0.8} /></group>
				</group>)}
				<mesh material={matUni("#c8ccd4", 0.15, 0.9)} position={[0.66, 0.5, 0.95]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.03, 0.03, 0.7, 6]} /></mesh>
				<mesh material={MC.noir()} position={[0.8, 0.03, 0]}><boxGeometry args={[0.5, 0.06, 1.8]} /></mesh>
				<mesh material={MC.laiton()} position={[0, 1.42, 0]}><boxGeometry args={[1.22, 0.04, 2.02]} /></mesh>
				{[-0.6, -0.2, 0.2, 0.6].map((z) => <group key={z} position={[0, 1.44, z]} scale={0.3}><TasseCafe c="#f4f0ea" cafe={0} /></group>)}
			</group>
			<group position={[cx + 0.1, 2.52, cz + 1.8]}>
				<mesh material={matUni("#e8eef4", 0.05, 0, 0, false)} position={[0, 0.7, 0]}><boxGeometry args={[1.4, 1.4, 3.6]} /></mesh>
				{[0, 1, 2, 3, 4, 5].map((k) => <Gourmandise key={k} p={[0, k < 3 ? 0.08 : 0.68, -1.2 + (k % 3) * 1.2]} c={["#f2c0d0", "#8a4a2a", "#f6e0a0"][k % 3]} k={k} />)}
				<mesh material={verre} position={[0, 0.7, 0]}><boxGeometry args={[1.45, 1.45, 3.65]} /></mesh>
			</group>
			{[-1, 1, 3].map((z) => <group key={z} position={[cx + 1.7, 0, cz + z]}><mesh material={MC.noir()} position={[0, 0.8, 0]}><cylinderGeometry args={[0.06, 0.12, 1.6, 8]} /></mesh><mesh material={MC.velours()} position={[0, 1.65, 0]}><cylinderGeometry args={[0.45, 0.4, 0.2, 14]} /></mesh></group>)}
			{[3.6, 4.6, 5.6].flatMap((y, j) => [-3, -1.8, -0.6, 0.6, 1.8, 3].map((z, i) => <mesh key={`${y}${z}`} material={matUni(["#f4f0ea", "#1e6a4e", "#c8a060", "#f4f0ea"][(i + j) % 4], 0.4)} position={[-X + 0.4, y + 0.22, cz + z]}><cylinderGeometry args={[0.18, 0.15, 0.36, 10]} /></mesh>))}
			<mesh material={ardoise} position={[-X + 0.12, 4.6, cz + 4.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.8]} /></mesh>
			{/* plantes, porte-manteau, cadres */}
			<Plante p={[-X + 1.2, 0, Z - 1.4]} s={1.6} g={1} /><Plante p={[X - 1.2, 0, -Z + 1.2]} s={1.8} g={2} /><Plante p={[X - 1.3, 0, 4.2]} s={1.4} g={3} pot="#1e6a4e" />
			{[-3, 3].map((z, i) => <group key={z} position={[X - 0.1, 4.6, z]} rotation={[0, -Math.PI / 2, 0]}>
				<mesh material={MC.laiton()}><boxGeometry args={[2.2, 2.8, 0.06]} /></mesh>
				<mesh material={matUni(i ? "#d87a5a" : "#5a8ad8", 0.8)} position={[0, 0, 0.04]}><planeGeometry args={[1.8, 2.4]} /></mesh>
				<mesh material={matUni(i ? "#f2d27a" : "#f4f0e6", 0.8)} position={[0.2, 0.3, 0.05]}><circleGeometry args={[0.55, 20]} /></mesh>
			</group>)}
			{/* suspensions globes au-dessus des tables, une au-dessus de la table de la scène */}
			<Globe p={[tx, 5.2, tz]} i={10} portee={7} />
			{[-6, 0, 6].map((x) => <Globe key={x} p={[x, 5.4, -Z + 3]} i={8} />)}
			<Globe p={[cx + 0.4, 5.6, cz]} i={8} />
			<Globe p={[8, 5.4, 1]} i={6} />
			{/* soleil par la baie : taches de lumière des petits bois sur le sol, rayon visible, poussière */}
			<Faisceau de={[6, 16, Z + 16]} vers={[0, 0, 2]} c="#fff0d0" i={900} angle={26} portee={45} penombre={0.3} ombre />
			<Rayon de={[3, 7, Z + 2]} vers={[-1, 0.5, 2]} c="#fff2d8" r0={2.2} r1={3.4} o={0.08} />
			<Poussiere centre={[0, 3, 4]} etendue={[8, 4, 3]} n={80} t={t} c="#fff4dc" taille={0.035} o={0.4} />
			<Point p={[0, H - 0.6, -2]} c="#fff0e0" i={30} portee={22} />
		</group>
	);
};

// ================================================================ 2. chambre de Romy (soir)
const VilleSoir: React.FC = () => {
	// ville à l'heure bleue vue par la fenêtre : silhouettes d'immeubles et fenêtres allumées, ciel bleu profond qui rosit en bas
	const tex = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
		const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#1a2a78"); d.addColorStop(0.5, "#4a5ab8"); d.addColorStop(0.8, "#d88aa8"); d.addColorStop(1, "#ffb890"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
		const r = alea(12);
		for (let k = 0; k < 2; k++) for (let x = 0; x < 1024;) {const w = 40 + r() * 80, h = 120 + r() * 200 + k * 60; g.fillStyle = k ? "#1a1a38" : "#2a2a58"; g.fillRect(x, 512 - h, w, h);
			for (let y = 512 - h + 12; y < 500; y += 18) for (let xx = x + 6; xx < x + w - 8; xx += 14) if (r() < 0.35) {g.fillStyle = r() < 0.7 ? "#ffd890" : "#ffb0d0"; g.fillRect(xx, y, 7, 9);}
			x += w + (k ? 2 : 14);}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	return <mesh position={[0, 4, -40]}><planeGeometry args={[80, 40]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(0.85, 0.85, 0.9)} fog={false} /></mesh>;
};
/** Glace sans reflet réel : dégradé argenté rosé et deux reflets obliques (lisible comme un miroir, sans coût ni teintes fausses). */
let GLACE: THREE.Material | null = null;
const glace = () => {
	if (GLACE) return GLACE;
	const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#dfe6f2"); d.addColorStop(0.55, "#c8c4d8"); d.addColorStop(1, "#e8c8d8"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	g.fillStyle = "rgba(255,255,255,0.55)"; for (const [x, w] of [[40, 34], [96, 12], [170, 22]]) {g.beginPath(); g.moveTo(x, 256); g.lineTo(x + w, 256); g.lineTo(x + w + 90, 0); g.lineTo(x + 90, 0); g.fill();}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
	return (GLACE = new THREE.MeshStandardMaterial({map: t, roughness: 0.1, metalness: 0.3, emissive: new THREE.Color("#ffffff"), emissiveMap: t, emissiveIntensity: 0.35}));
};
const Miroir: React.FC<{p: V3; w: number; h: number; reflet: boolean; ry?: number}> = ({p, w, h, reflet, ry = 0}) => {
	const ref = useMemo(() => reflet ? new Reflector(new THREE.PlaneGeometry(w, h), {textureWidth: 1024, textureHeight: Math.round(1024 * h / w), color: new THREE.Color("#d8dce4"), clipBias: 0.003}) : null, [reflet, w, h]);
	return <group position={p} rotation={[0, ry, 0]}>
		{ref ? <primitive object={ref} /> : <mesh material={glace()}><planeGeometry args={[w, h]} /></mesh>}
	</group>;
};
export const ChambreCB: React.FC<{t: number; reflet?: boolean; sac?: boolean}> = ({t, reflet = false, sac = true}) => {
	const C = CB.chambre, {X, Z, H} = C;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		const mur = matJeu("cb-ch-mur", peint("chambre", "#ecd2e2"), 4, {rug: 0.92}), murB = matJeu("cb-ch-murb", lambris("rose", "#f4e4ec"), [3, 2.4], {rug: 0.7});
		const FX = C.fenetre[0];
		env.add(mur, murPerce(2 * X, H, 0.4, [{x: FX, y: 1.6, w: 3.6, h: 3.8, carre: true}]), [0, 0, -Z - 0.2]);
		env.add(mur, murPerce(2 * X, H, 0.4), [0, 0, Z + 0.2]);
		env.add(mur, murPerce(2 * Z, H, 0.4), [-X - 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(mur, murPerce(2 * Z, H, 0.4, [{x: 3.6, y: 0, w: 2.4, h: 4.6, carre: true}]), [X + 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(matJeu("cb-ch-sol", chevrons("chambre", "#c89a6a"), 3, {rug: 0.45}), boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(matUni("#f8f2f4", 0.9), boite(2 * X, 0.2, 2 * Z), [0, H + 0.1, 0]);
		l.box(murB, [0, 1.2, -Z + 0.06], [2 * X, 2.4, 0.12]); l.box(murB, [-X + 0.06, 1.2, 0], [0.12, 2.4, 2 * Z]);
		for (const [p, s] of [[[0, 0.12, -Z + 0.1], [2 * X, 0.24, 0.12]], [[-X + 0.1, 0.12, 0], [0.12, 0.24, 2 * Z]], [[X - 0.1, 0.12, 0], [0.12, 0.24, 2 * Z]]] as [V3, V3][]) l.box(matUni("#ffffff", 0.6), p, s);
		// encadrement de fenêtre blanc, appui
		l.box(matUni("#ffffff", 0.5), [FX, 1.5, -Z + 0.15], [4.2, 0.2, 0.5]); l.box(matUni("#ffffff", 0.5), [FX, 5.45, -Z + 0.05], [4.0, 0.15, 0.3]);
		for (const s of [-1, 1]) l.box(matUni("#ffffff", 0.5), [FX + s * 1.85, 3.5, -Z + 0.05], [0.14, 3.9, 0.3]);
		l.box(matUni("#ffffff", 0.5), [FX, 3.5, -Z], [0.08, 3.8, 0.1]); l.box(matUni("#ffffff", 0.5), [FX, 3.6, -Z], [3.6, 0.08, 0.1]);
		// lit : sommier, tête capitonnée, tables de chevet
		const [lx, , lz] = C.lit;
		l.box(matUni("#f4eee8", 0.6), [lx, 0.3, lz], [4.6, 0.6, 6.0]);
		l.box(matJeu("cb-ch-tete", capitonne("blanc", "#f2e6ea"), 1.2, {rug: 0.8}), [lx, 2.4, -Z + 0.35], [5.0, 3.4, 0.4]);
		for (const s of [-1, 1]) {l.box(matUni("#ffffff", 0.55), [lx + s * 3.3, 0.8, -Z + 1.0], [1.4, 1.6, 1.4]); l.box(matUni("#e6d6c4", 0.5), [lx + s * 3.3, 1.08, -Z + 1.71], [0.3, 0.06, 0.04]);}
		// coiffeuse : plateau, tiroirs, pieds dorés
		const [vx, , vz] = C.coiffeuse;
		l.box(matUni("#ffffff", 0.5), [vx, 2.35, vz], [1.6, 0.12, 4.0]); l.box(matUni("#fbf6f8", 0.55), [vx, 1.95, vz], [1.5, 0.7, 3.9]);
		for (const z of [-1.3, 0, 1.3]) l.box(matUni("#d8b060", 0.3, 0.7), [vx + 0.77, 1.95, vz + z], [0.04, 0.06, 0.5]);
		for (const z of [-1.8, 1.8]) for (const x of [-0.6, 0.6]) l.box(matUni("#d8b060", 0.3, 0.7), [vx + x, 0.8, vz + z], [0.12, 1.6, 0.12]);
		// étagères, armoire, bureau
		l.box(matUni("#ffffff", 0.55), [X - 0.9, 3.3, -3.6], [1.6, 6.6, 3.6]);
		for (const y of [3.6, 4.6]) l.box(matUni("#ffffff", 0.55), [-2.6, y, Z - 0.3], [3.2, 0.1, 0.6]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const [lx, , lz] = C.lit, [vx, , vz] = C.coiffeuse, FX = C.fenetre[0];
	const couette = matJeu("cb-couette", jeuCB("cb-couette", 256, 256, (c, h, r) => {
		c.fillStyle = "#f7b8cc"; c.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {c.fillStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.arc(i * 32 + (j % 2) * 16, j * 32, 4, 0, 7); c.fill();}
		for (let i = 0; i < 1600; i++) {c.fillStyle = `rgba(0,0,0,${r() * 0.04})`; c.fillRect(r() * 256, r() * 256, 2, 2);} void h;
	}, 0.5), 1.8, {rug: 0.9});
	const ampoules = Array.from({length: 7}, (_, i) => i);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			<VilleSoir />
			<mesh material={useMemo(() => new THREE.MeshPhysicalMaterial({color: "#dfe8ff", roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false}), [])} position={[FX, 3.5, -Z + 0.02]}><planeGeometry args={[3.6, 3.8]} /></mesh>
			{/* rideaux de voilage rose pâle de part et d'autre */}
			{[-1, 1].map((s) => <mesh key={s} material={matUni("#fbe4ee", 0.9, 0, 0.05, true)} position={[FX + s * 2.4, 3.3, -Z + 0.35]}><boxGeometry args={[1.2, 5.8, 0.12]} /></mesh>)}
			{/* lit : couette, oreillers, plaid, peluche */}
			<mesh material={couette} position={[lx, 0.82, lz + 0.6]} castShadow receiveShadow><boxGeometry args={[4.5, 0.44, 4.8]} /></mesh>
			{[-1, 1].map((s) => <mesh key={s} material={matUni("#ffffff", 0.9)} position={[lx + s * 1.1, 1.35, -Z + 1.2]} rotation={[-0.35, 0, 0]} scale={[1, 0.45, 0.6]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>)}
			<mesh material={matUni("#c8a2e8", 0.9)} position={[lx, 1.1, lz + 2.4]} castShadow><boxGeometry args={[4.6, 0.12, 1.2]} /></mesh>
			<group position={[lx + 1.3, 1.04, -Z + 2.3]}>
				<mesh material={matUni("#d8b08a", 0.9)} position={[0, 0.5, 0]} castShadow><sphereGeometry args={[0.55, 12, 10]} /></mesh>
				<mesh material={matUni("#d8b08a", 0.9)} position={[0, 1.25, 0.05]} castShadow><sphereGeometry args={[0.42, 12, 10]} /></mesh>
				{[-1, 1].map((s) => <mesh key={s} material={matUni("#d8b08a", 0.9)} position={[s * 0.3, 1.6, 0.05]}><sphereGeometry args={[0.15, 8, 6]} /></mesh>)}
				<mesh material={matUni("#f08ab0", 0.6)} position={[0, 0.95, 0.35]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.12, 0.05, 6, 10]} /></mesh>
			</group>
			{/* lampes de chevet allumées */}
			{[-1, 1].map((s) => <group key={s} position={[lx + s * 3.3, 1.6, -Z + 1.0]}>
				<mesh material={matUni("#d8b060", 0.3, 0.7)} position={[0, 0.4, 0]}><cylinderGeometry args={[0.08, 0.2, 0.8, 10]} /></mesh>
				<mesh material={matLumi("#ffd6a8", 1.15)} position={[0, 1.1, 0]}><cylinderGeometry args={[0.35, 0.48, 0.6, 14, 1, true]} /></mesh>
				<Point p={[0, 1.0, 0.3]} c="#ffc890" i={9} portee={7} />
			</group>)}
			{/* coiffeuse : miroir à ampoules, flacons, pinceaux, boîte à bijoux */}
			<mesh material={matUni("#ffffff", 0.5)} position={[C.miroir[0] + 0.05, C.miroir[1], C.miroir[2]]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[3.2, 3.0, 0.1]} /></mesh>
			<Miroir p={[C.miroir[0] + 0.12, C.miroir[1], C.miroir[2]]} w={2.7} h={2.5} reflet={reflet} ry={Math.PI / 2} />
			{ampoules.map((i) => {const a = i / 6; return <group key={i}>
				<mesh material={matLumi("#fff0d8", 1.4)} position={[C.miroir[0] + 0.2, C.miroir[1] - 1.1 + a * 2.2, C.miroir[2] - 1.5]}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
				<mesh material={matLumi("#fff0d8", 1.4)} position={[C.miroir[0] + 0.2, C.miroir[1] - 1.1 + a * 2.2, C.miroir[2] + 1.5]}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
			</group>;})}
			<Point p={[vx + 1.2, C.miroir[1], vz]} c="#fff0dc" i={10} portee={6} />
			{[[0, 0.3, "#f8b0c8"], [0.1, -0.4, "#e8d0ff"], [-0.2, 1.1, "#ffd8a0"], [0.25, -1.2, "#ffffff"]].map(([x, z, c], i) => <mesh key={i} material={matUni(c as string, 0.15, 0.1)} position={[vx + (x as number), 2.55 + (i % 2) * 0.05, vz + (z as number)]} castShadow><cylinderGeometry args={[0.09, 0.11, 0.3 + (i % 2) * 0.12, 10]} /></mesh>)}
			<mesh material={matUni("#f0a0c0", 0.5)} position={[vx + 0.2, 2.55, vz - 1.5]}><boxGeometry args={[0.6, 0.25, 0.5]} /></mesh>
			{sac && <group position={C.sac} rotation={[0, -Math.PI / 2 + 0.3, 0]} scale={0.8}><SacMain anse={0.5} /></group>}
			{/* pouf de velours rose devant la coiffeuse */}
			<mesh material={matJeu("cb-pouf", capitonne("pouf", "#e88aaa"), 0.8, {rug: 0.7})} position={[C.romy[0], 0.52, C.romy[2]]} castShadow receiveShadow><cylinderGeometry args={[0.75, 0.7, 1.05, 18]} /></mesh>
			{/* tapis rond moelleux */}
			<mesh material={matUni("#fff4f8", 1)} position={[-2.6, 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[2.8, 32]} /></mesh>
			{/* guirlandes lumineuses au-dessus du lit et autour de la fenêtre, fil de polaroïds */}
			<GuirlandeLumineuse a={[lx - 3.4, 5.6, -Z + 0.2]} b={[lx + 3.4, 5.6, -Z + 0.2]} mou={0.7} n={26} t={t} eclat={1.9} />
			<GuirlandeLumineuse a={[FX - 2.2, 5.7, -Z + 0.3]} b={[X - 0.3, 5.9, -Z + 0.3]} mou={0.4} n={12} t={t} eclat={1.9} graine={2} />
			<GuirlandeLumineuse a={[-X + 0.2, 5.8, -3]} b={[-X + 0.2, 5.8, 4.2]} mou={0.6} n={20} t={t} eclat={1.9} graine={3} />
			{[-3.4, -2.2, -1, 0.2, 1.4, 2.6].map((z, i) => <group key={z} position={[-X + 0.15, 5.0 - 0.45 * Math.sin(((z + 3.4) / 6) * Math.PI), z]} rotation={[0, Math.PI / 2, (i % 2 ? 0.08 : -0.08)]}>
				<mesh material={matUni("#ffffff", 0.8)}><planeGeometry args={[0.7, 0.85]} /></mesh>
				<mesh material={matUni(["#f2a0b8", "#8ab8e8", "#f2d27a", "#a8d8a0"][i % 4], 0.8)} position={[0, 0.06, 0.01]}><planeGeometry args={[0.6, 0.6]} /></mesh>
			</group>)}
			{/* néon cœur rose au-dessus du bureau */}
			<group position={[-2.6, 5.2, Z - 0.12]} rotation={[0, Math.PI, 0]}>
				{Array.from({length: 24}, (_, i) => {const a = (i / 24) * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return <mesh key={i} material={matLumi("#ff5aa8", 1.8)} position={[x * 0.035, y * 0.035, 0]}><sphereGeometry args={[0.06, 6, 5]} /></mesh>;})}
				<Point p={[0, 0, 0.6]} c="#ff6ab0" i={4} portee={5} />
			</group>
			{/* livres et plante sur les étagères */}
			{[3.6, 4.6].flatMap((y) => Array.from({length: 8}, (_, i) => <mesh key={`${y}${i}`} material={matUni(["#e87aa0", "#7a9ae8", "#f2d27a", "#ffffff", "#a87ad8"][i % 5], 0.7)} position={[-3.9 + i * 0.32, y + 0.4, Z - 0.35]}><boxGeometry args={[0.24, 0.7 + (i % 3) * 0.1, 0.5]} /></mesh>))}
			<Plante p={[X - 1.2, 0, 3.6]} s={1.3} g={5} pot="#f4d8e4" />
			{/* lumière du soir par la fenêtre (bleutée) et ambiance chaude du plafonnier éteint */}
			<Faisceau de={[FX, 9, -Z - 10]} vers={[FX - 2, 0, 0]} c="#8a9cff" i={140} angle={20} portee={30} penombre={0.5} />
			<Point p={[0, H - 0.8, 0]} c="#ffd8c0" i={12} portee={14} />
		</group>
	);
};

// ================================================================ 3. salle de fête
/** Places des figurants de la fête (repère local de la salle) : groupes debout autour de la piste, tournés vers l'estrade ; l'allée
 *  centrale (|x| < 1,6), l'estrade, la table du gâteau et les places de Romy et d'Inès restent libres. `n` ≤ 60. */
export const placesFete = (n = 40, graine = 7): {x: number; z: number; lacet: number}[] => {
	const r = alea(graine), P: {x: number; z: number; lacet: number}[] = [];
	const libre = (x: number, z: number) => Math.abs(x) > 1.7 && !(Math.hypot(x - CB.fete.tableGateau[0], z - CB.fete.tableGateau[2]) < 3.4) && !(Math.hypot(x - CB.fete.romy[0], z - CB.fete.romy[2]) < 1.8) && !(Math.hypot(x - CB.fete.ines[0], z - CB.fete.ines[2]) < 1.8) && Math.abs(x) < 14.5 && z > -7.2 && z < 12 && !(x < -13 && Math.abs(z) < 4.5) && P.every((q) => Math.hypot(q.x - x, q.z - z) > 1.75);
	let essais = 0;
	while (P.length < n && essais < 6000) {
		essais++;
		const rang = Math.floor(r() * 6), z = -6.4 + rang * 2.6 + (r() - 0.5) * 1.2, x = (r() - 0.5) * 28;
		if (!libre(x, z)) continue;
		const vise = Math.atan2(0 - x, -12 - z) * 180 / Math.PI + (r() - 0.5) * 40;
		P.push({x, z, lacet: vise});
	}
	return P;
};
const FenetreNuit: React.FC<{p: V3; ry: number}> = ({p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
	<mesh material={matUni("#0c1238", 0.1, 0.2, 0.15)}><planeGeometry args={[2.6, 5.4]} /></mesh>
	{[[0, 0, 2.6, 0.12], [0, 1.35, 2.6, 0.08], [0, -1.35, 2.6, 0.08], [0, 0, 0.1, 5.4]].map(([x, y, w, h], i) => <mesh key={i} material={matUni("#ffffff", 0.5)} position={[x, y, 0.03]}><boxGeometry args={[w, h, 0.06]} /></mesh>)}
	<mesh material={matUni("#ffffff", 0.5)} position={[0, 0, -0.02]}><boxGeometry args={[3.0, 5.8, 0.06]} /></mesh>
	{[-1, 1].map((s) => <mesh key={s} material={matUni("#c8283e", 0.8, 0, 0.08)} position={[s * 1.75, -0.2, 0.25]}><boxGeometry args={[0.7, 6.4, 0.2]} /></mesh>)}
</group>);
export const FeteCB: React.FC<{t: number; micro?: boolean; gateau?: number; fete?: number}> = ({t, micro = true, gateau = 0, fete = 1}) => {
	const C = CB.fete, {X, Z, H} = C, E = C.estrade;
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		const mur = matJeu("cb-fe-mur", peint("fete", "#f6eee6"), 5, {rug: 0.9}), lam = matJeu("cb-fe-lam", lambris("blanc", "#f6f0ea"), [3.4, 3], {rug: 0.6});
		const or = matUni("#d8aa50", 0.3, 0.75, 0.05);
		env.add(mur, murPerce(2 * X, H, 0.4, [{x: 0, y: 0, w: 4.4, h: 6, carre: true}]), [0, 0, Z + 0.2]);
		env.add(mur, murPerce(2 * X, H, 0.4), [0, 0, -Z - 0.2]);
		env.add(mur, murPerce(2 * Z, H, 0.4), [-X - 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(mur, murPerce(2 * Z, H, 0.4), [X + 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(matJeu("cb-fe-sol", chevrons("fete", "#b07a4a"), 3.5, {rug: 0.3}), boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(matUni("#2a1e2e", 0.9), boite(2 * X, 0.2, 2 * Z), [0, H + 0.1, 0]);
		for (const z of [-Z + 0.06, Z - 0.06]) l.box(lam, [0, 1.5, z], [2 * X, 3, 0.12]);
		for (const s of [-1, 1]) l.box(lam, [s * (X - 0.06), 1.5, 0], [0.12, 3, 2 * Z]);
		for (const z of [-Z + 0.15, Z - 0.15]) {l.box(or, [0, 3.05, z], [2 * X, 0.1, 0.2]); l.box(matUni("#fffaf4", 0.6), [0, H - 0.3, z], [2 * X, 0.6, 0.5]);}
		for (const s of [-1, 1]) {l.box(or, [s * (X - 0.15), 3.05, 0], [0.2, 0.1, 2 * Z]); l.box(matUni("#fffaf4", 0.6), [s * (X - 0.3), H - 0.3, 0], [0.5, 0.6, 2 * Z]);}
		// pilastres blancs et or le long des murs
		for (let z = -10; z <= 10; z += 5) for (const s of [-1, 1]) {l.box(matUni("#ffffff", 0.6), [s * (X - 0.3), H / 2, z], [0.6, H, 0.9]); l.box(or, [s * (X - 0.32), H - 1, z], [0.64, 0.3, 0.96]);}
		// estrade : plateau, nez doré, deux marches, rideau de fond
		l.box(matJeu("cb-fe-estr", bois2("cb-fe-estr", "#4a2a1c", 8, 512, false), 2), [0, E.y / 2, (E.z0 + E.z1) / 2], [2 * E.x, E.y, E.z1 - E.z0]);
		l.box(or, [0, E.y - 0.05, E.z1 + 0.02], [2 * E.x, 0.1, 0.06]);
		for (let k = 0; k < 2; k++) {const hm = (E.y / 2) * (k + 1); l.box(matUni("#3a2016", 0.7), [0, hm / 2, E.z1 + 0.25 + (1 - k) * 0.5], [4, hm, 0.5]);}
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const rideau = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 512; c.height = 64; const g = c.getContext("2d")!;
		for (let x = 0; x < 512; x++) {const v = 0.55 + 0.45 * Math.cos(x / 512 * Math.PI * 24); g.fillStyle = `rgb(${Math.round(255 * (0.55 + 0.4 * v))},${Math.round(150 * (0.5 + 0.5 * v))},${Math.round(200 * (0.55 + 0.45 * v))})`; g.fillRect(x, 0, 1, 64);}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.6, emissive: new THREE.Color("#ffffff"), emissiveMap: t, emissiveIntensity: 0.18});
	}, []);
	const tg = C.tableGateau, fk = cl(fete);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* rideau de fond d'estrade (satin rose plissé), banderole, arches de ballons, grappes */}
			<mesh material={rideau} position={[0, 4.6, -Z + 0.35]}><planeGeometry args={[2 * E.x + 1, 8.6]} /></mesh>
			<group position={[0, 7.6, -Z + 0.6]}><BanderoleTexte texte="JOYEUX ANNIVERSAIRE ROMY" larg={11} fond="#ff6aa2" encre="#f6c850" t={t} /></group>
			<group position={[0, E.y, E.z1 - 0.3]}><ArcheBallons larg={2 * E.x + 1.2} haut={7.2} t={t} /></group>
			{[-1, 1].map((s) => <group key={s} position={[s * (X - 1.2), 0, -Z + 1.2]}><Ballons n={22} t={t} ficelle={3.6} rb={0.48} graine={s > 0 ? 3 : 8} eclat={0.15} /></group>)}
			{[[-9, 9], [10, 10]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Ballons n={14} t={t} ficelle={5.5} rb={0.45} graine={20 + i} eclat={0.15} /></group>)}
			{/* pied de micro au bord de l'estrade */}
			<group position={C.micro}><MicroPied micro={micro} /></group>
			{/* table ronde du gâteau : nappe blanche à volant rose, gâteau ; écrasé par terre si gateau ≥ 2 */}
			<group position={tg}>
				<mesh material={matUni("#ffffff", 0.85)} position={[0, 1.2, 0]} castShadow receiveShadow><cylinderGeometry args={[2.0, 2.1, 2.4, 32]} /></mesh>
				<mesh material={matUni("#ff9ac0", 0.8)} position={[0, 2.1, 0]}><cylinderGeometry args={[2.16, 2.16, 0.4, 32, 1, true]} /></mesh>
				{gateau < 2 && <group position={[0, 2.45, 0]}><GateauRomy bascule={gateau} /></group>}
			</group>
			{gateau >= 2 && <group position={[tg[0] - 0.4, 0, tg[2] + 1.2]} rotation={[0, -0.4, 0]}><GateauRomyEcrase /></group>}
			{/* buffet sans alcool le long du mur −x : nappe, cupcakes, bols, carafes de jus et de citronnade, gobelets */}
			<group position={C.buffet}>
				<mesh material={matUni("#ffffff", 0.85)} position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 2.4, 8]} /></mesh>
				<mesh material={matUni("#ffd2e2", 0.8)} position={[1.12, 2.0, 0]}><boxGeometry args={[0.04, 0.6, 8]} /></mesh>
				{Array.from({length: 10}, (_, i) => <group key={i} position={[(i % 2 ? 0.4 : -0.3), 2.4, -3.4 + i * 0.75]}>
					{i % 3 === 0 ? <><mesh material={matUni(["#ff9a3a", "#f2e050", "#ff5a7a"][i % 3], 0.2, 0, 0.1)} position={[0, 0.45, 0]}><cylinderGeometry args={[0.22, 0.2, 0.9, 12]} /></mesh><mesh material={matUni("#ffffff", 0.3)} position={[0, 0.95, 0]}><cylinderGeometry args={[0.08, 0.12, 0.14, 8]} /></mesh></>
						: i % 3 === 1 ? <><mesh material={matUni("#c87a4a", 0.7)} position={[0, 0.12, 0]}><cylinderGeometry args={[0.2, 0.16, 0.24, 10]} /></mesh><mesh material={matUni(["#ffb0d0", "#ffffff", "#c8a0ff"][i % 3], 0.5)} position={[0, 0.3, 0]}><sphereGeometry args={[0.2, 10, 8]} /></mesh></>
						: <mesh material={matUni("#f4f0ea", 0.4)} position={[0, 0.15, 0]}><cylinderGeometry args={[0.36, 0.24, 0.3, 14]} /></mesh>}
				</group>)}
			</group>
			{/* hautes fenêtres de nuit à rideaux rouges, porte d'entrée */}
			{[-10, -5, 5, 10].map((z) => <FenetreNuit key={z} p={[X - 0.08, 4.8, z]} ry={-Math.PI / 2} />)}
			{[-10, -5, 0, 5, 10].map((z) => <FenetreNuit key={z} p={[-X + 0.08, 4.8, z]} ry={Math.PI / 2} />)}
			<mesh material={matUni("#3a2016", 0.6)} position={[0, 3, Z + 0.02]} rotation={[0, Math.PI, 0]}><planeGeometry args={[4.4, 6]} /></mesh>
			{/* guirlandes lumineuses en éventail sous le plafond, boule à facettes au centre */}
			{[-12, -6, 0, 6, 12].map((x, i) => <GuirlandeLumineuse key={x} a={[x * 0.2, H - 0.4, -Z + 1]} b={[x, H - 0.4, Z - 1]} mou={1.3} n={30} t={t} eclat={1.9} graine={i} />)}
			{[-1, 1].map((s) => <GuirlandeLumineuse key={s} a={[s * (X - 0.5), H - 1, -Z + 0.5]} b={[s * (X - 0.5), H - 1, Z - 0.5]} mou={0.8} n={34} t={t} couleurs={["#ffd9a0", "#ff9ac8", "#b8a0ff"]} eclat={1.8} graine={9} />)}
			<group position={[0, H - 2.2, -1]}><BouleFacettes r={0.9} t={t} eclat={0.9} /></group>
			{/* lumières : guirlandes et plafond chauds, projecteurs colorés de fête (roses, violets, cyan) qui balaient, faisceaux visibles */}
			<Point p={[0, H - 1.2, 0]} c="#ffd8b8" i={70} portee={30} />
			<Point p={[-8, H - 1.5, -6]} c="#ffd0b0" i={30} portee={16} />
			<Point p={[8, H - 1.5, 6]} c="#ffd0b0" i={30} portee={16} />
			<Point p={[0, 6, -12.5]} c="#ffb8d8" i={40} portee={12} />
			{fk > 0.01 && [{c: "#ff4aa8", x: -12, ph: 0}, {c: "#8a5aff", x: 12, ph: 2}, {c: "#3ad8ff", x: -6, ph: 4}, {c: "#ff7ad0", x: 6, ph: 1}].map((f, i) => {
				const vx = Math.sin(t * 0.7 + f.ph) * 6, vz = -4 + Math.cos(t * 0.55 + f.ph) * 4;
				return <group key={i}>
					<Faisceau de={[f.x, H - 0.5, Z - 3]} vers={[vx, 0, vz]} c={f.c} i={260 * fk} angle={11} portee={36} penombre={0.5} />
					<Rayon de={[f.x, H - 0.5, Z - 3]} vers={[vx, 0.5, vz]} c={f.c} r0={0.2} r1={1.6} o={0.12 * fk} />
					<mesh material={matLumi(f.c, 1.6)} position={[f.x, H - 0.5, Z - 3]}><sphereGeometry args={[0.25, 8, 6]} /></mesh>
				</group>;
			})}
			<Faisceau de={[0, H - 0.4, -2]} vers={[0, E.y, -11]} c="#fff0e0" i={240} angle={16} portee={24} penombre={0.4} ombre />
		</group>
	);
};

// ================================================================ 4. rue de nuit devant la salle
const texEnseigne = () => {
	const c = document.createElement("canvas"); c.width = 1024; c.height = 192; const g = c.getContext("2d")!;
	g.fillStyle = "#1a1418"; g.fillRect(0, 0, 1024, 192); g.strokeStyle = "#d8aa50"; g.lineWidth = 8; g.strokeRect(10, 10, 1004, 172);
	g.font = `900 116px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffe8b0"; g.shadowColor = "#ffb860"; g.shadowBlur = 24; g.fillText("LE PAVILLON", 512, 100);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const RueCB: React.FC<{t: number; porte?: number; fenetres?: number}> = ({t, porte = 0, fenetres = 1}) => {
	const R = CB.rue;
	const ens = useMemo(() => new THREE.MeshBasicMaterial({map: texEnseigne(), toneMapped: false, color: new THREE.Color(1.15, 1.15, 1.15)}), []);
	const fac = matJeu("cb-rue-salle", jeuCB("cb-rue-salle", 512, 512, (c, h, r) => {
		// pierre blonde à refends (bossages) de nuit
		c.fillStyle = "#b8a890"; c.fillRect(0, 0, 512, 512);
		for (let y = 0; y < 512; y += 64) {c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, y, 512, 5); h.fillStyle = "#404040"; h.fillRect(0, y, 512, 5); for (let x = (y / 64) % 2 * 64; x < 512; x += 128) {c.fillRect(x, y, 4, 64); h.fillRect(x, y, 4, 64);}}
		for (let i = 0; i < 4000; i++) {c.fillStyle = `rgba(0,0,0,${r() * 0.06})`; c.fillRect(r() * 512, r() * 512, 2, 2);}
	}), 4, {rug: 0.85});
	const fk = cl(fenetres);
	return (
		<group>
			<CielDome haut="#04081e" bas="#1a2458" r={400} />
			{/* chaussée mouillée (reflets), trottoirs, bordures, caniveau, passage piéton */}
			<mesh material={matUni("#1c1c24", 0.28, 0.25)} position={[0, -0.05, 3.5]} receiveShadow><boxGeometry args={[200, 0.1, 13]} /></mesh>
			<mesh material={matJeu("cb-trottoir", jeuCB("cb-trottoir", 256, 256, (c, h, r) => {c.fillStyle = "#6a6670"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {c.fillStyle = nuance("#6a6670", 0.9 + r() * 0.2); c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); h.fillStyle = "#b0b0b0"; h.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);}}), 3, {rug: 0.6})} geometry={boite(200, 0.2, 7)} position={[0, 0.1, -6.5]} receiveShadow />
			<mesh material={matUni("#8a8690", 0.7)} position={[0, 0.12, R.bordure]}><boxGeometry args={[200, 0.26, 0.35]} /></mesh>
			<mesh material={matUni("#6a6670", 0.7)} position={[0, 0.1, 13]} receiveShadow><boxGeometry args={[200, 0.2, 6]} /></mesh>
			{Array.from({length: 7}, (_, i) => <mesh key={i} material={matUni("#c8c8cc", 0.6)} position={[-26 + i * 1.6, 0.01, 3.5]}><boxGeometry args={[0.9, 0.02, 12]} /></mesh>)}
			{/* façade de la salle : pierre blonde, hautes fenêtres où la fête rougeoie (rose, violet), entrée à marquise */}
			<mesh material={fac} geometry={boite(44, 18, 10)} position={[0, 9, -15]} castShadow receiveShadow />
			<mesh material={matUni("#3a3e4c", 0.6, 0.4)} position={[0, 19.2, -15]}><boxGeometry args={[45, 2.4, 10.5]} /></mesh>
			{[-16, -11, -6, 6, 11, 16].map((x, i) => <group key={x}>
				<mesh material={matLumi(["#ff8ac0", "#b08aff", "#ffc8a0"][i % 3], 0.35 + 0.95 * fk * (0.85 + 0.15 * Math.sin(t * 3 + i)))} position={[x, 5.5, -9.98]}><planeGeometry args={[2.6, 6]} /></mesh>
				<mesh material={matUni("#f4ece0", 0.6)} position={[x, 5.5, -9.9]}><boxGeometry args={[3.1, 6.5, 0.1]} /></mesh>
				<mesh material={matUni("#f4ece0", 0.6)} position={[x, 5.5, -9.85]}><boxGeometry args={[0.1, 6, 0.12]} /></mesh>
				<mesh material={matUni("#16161a", 0.5, 0.5)} position={[x, 2.6, -9.75]}><boxGeometry args={[3.2, 0.1, 0.5]} /></mesh>
				{fk > 0.05 && <Point p={[x, 4.5, -8.6]} c={["#ff7ab8", "#a07aff", "#ffb890"][i % 3]} i={18 * fk} portee={7} />}
			</group>)}
			{[-16, -11, -6, 0, 6, 11, 16].map((x) => <mesh key={x} material={matLumi("#ffd890", 0.9)} position={[x, 13.5, -9.98]}><planeGeometry args={[2.2, 3.6]} /></mesh>)}
			{/* entrée : double porte vitrée dorée, marches, marquise de verre et fer, enseigne, tapis rouge, potelets */}
			<mesh material={matLumi("#ffd8a8", 1.05)} position={[0, 3, -9.98]}><planeGeometry args={[4, 6]} /></mesh>
			<mesh material={matUni("#d8aa50", 0.3, 0.75)} position={[0, 3, -9.9]}><boxGeometry args={[4.4, 6.4, 0.1]} /></mesh>
			<mesh material={matUni("#d8aa50", 0.3, 0.75)} position={[0, 3, -9.85]}><boxGeometry args={[0.12, 6, 0.12]} /></mesh>
			{[0, 1, 2].map((k) => <mesh key={k} material={matUni("#c8beb0", 0.7)} position={[0, 0.25 + k * 0.25, -9.4 + k * 0.6]} receiveShadow castShadow><boxGeometry args={[7, 0.5 + k * 0, 1.2]} /></mesh>).reverse()}
			<mesh material={matUni("#b0182a", 0.9)} position={[0, 0.22, -6.5]} receiveShadow><boxGeometry args={[2.6, 0.04, 5.4]} /></mesh>
			<mesh material={matUni("#16161a", 0.4, 0.6)} position={[0, 7.2, -7.6]} castShadow><boxGeometry args={[8, 0.2, 5]} /></mesh>
			{[-3.8, 3.8].map((x) => <mesh key={x} material={matUni("#16161a", 0.4, 0.6)} position={[x, 3.6, -5.3]}><cylinderGeometry args={[0.08, 0.08, 7.2, 8]} /></mesh>)}
			{[-3, -1, 1, 3].map((x) => <mesh key={x} material={matLumi("#fff0d0", 1.6)} position={[x, 7.05, -6.2]}><sphereGeometry args={[0.14, 8, 6]} /></mesh>)}
			<mesh material={ens} position={[0, 7.85, -5.08]}><planeGeometry args={[6.4, 1.2]} /></mesh>
			<Point p={[0, 6.6, -6.4]} c="#ffd8a0" i={60} portee={12} ombre />
			{[-1.8, 1.8].flatMap((x) => [-8, -4.4].map((z) => <group key={`${x}${z}`} position={[x, 0.2, z]}><mesh material={matUni("#d8aa50", 0.3, 0.75)} position={[0, 0.7, 0]}><cylinderGeometry args={[0.07, 0.1, 1.4, 8]} /></mesh><mesh material={matUni("#d8aa50", 0.3, 0.75)} position={[0, 1.45, 0]}><sphereGeometry args={[0.12, 8, 6]} /></mesh></group>))}
			{[-1.8, 1.8].map((x) => <mesh key={x} material={matUni("#8a1020", 0.7)} position={[x, 1.25, -6.2]}><boxGeometry args={[0.06, 0.06, 3.6]} /></mesh>)}
			<Plante p={[-4.8, 0.2, -9.2]} s={1.5} g={8} pot="#2a2a30" /><Plante p={[4.8, 0.2, -9.2]} s={1.5} g={9} pot="#2a2a30" />
			{/* immeubles voisins et d'en face (fenêtres allumées), arbres, réverbères */}
			{[-34, 34].map((x, i) => <mesh key={x} material={matJeu(`cb-fac-n${i}`, facade(`n${i}`, "#8a8070", true, "#3a1a2a"), [24, 30], {rug: 0.9})} geometry={boite(24, 30, 12)} position={[x, 15, -16]} castShadow receiveShadow />)}
			{[-36, -12, 12, 36].map((x, i) => <mesh key={x} material={matJeu(`cb-fac-f${i}`, facade(`f${i}`, ["#8a8070", "#7a7266", "#8e8474", "#807868"][i], true, ["#1e3a2a", "#3a1a2a", "#1a2a3e", "#4a2a14"][i]), [24, 30], {rug: 0.9})} geometry={boite(24, 30, 12)} position={[x, 15, 28]} castShadow receiveShadow />)}
			{[-22, 16, 30].map((x, i) => <Arbre key={x} p={[x, 0.2, -5.4]} g={10 + i} c="#2a5a2a" />)}
			{[-9, 14].map((x) => <Lampadaire key={x} p={[x, 0.2, -3.7]} i={150} portee={20} ombre={x < 0} />)}
			{/* reflets des lumières sur la chaussée mouillée (traînées verticales) */}
			{[[-9, "#ffc880", 1.0], [14, "#ffc880", 1.0], [-16, "#ff8ac0", 0.6], [-6, "#b08aff", 0.6], [6, "#ff8ac0", 0.6], [16, "#ffc8a0", 0.6], [0, "#ffd8a0", 0.8]].map(([x, c, k], i) => <mesh key={i} position={[x as number, 0.012, 1.0 + (i % 2) * 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 7]} /><meshBasicMaterial color={new THREE.Color(c as string).multiplyScalar(0.5 * (k as number))} toneMapped={false} transparent opacity={0.55} depthWrite={false} /></mesh>)}
			<Point p={[-3, 3.2, -6.5]} c="#ffd8b0" i={14} portee={8} />
			{[-26, 0, 26].map((x) => <Lampadaire key={x} p={[x, 0.2, 10.6]} i={110} portee={20} />)}
			{/* la limousine garée le long du trottoir, porte arrière côté trottoir */}
			<group position={R.limo}><Limousine porte={porte} cote={-1} phares={0.7} feux={0.9} interieur={1} /></group>
			<Poussiere centre={[0, 5, -4]} etendue={[16, 5, 6]} n={60} t={t} c="#ffe8c8" taille={0.03} o={0.3} />
		</group>
	);
};

// ================================================================ 5. intérieur de la limousine (nuit)
const VilleDefile: React.FC<{t: number; cote: 1 | -1; k?: number}> = ({t, cote, k = 1}) => {
	// taches de lumières de la ville floues qui défilent derrière les vitres teintées (bokeh), vers −z (la voiture avance vers +z)
	const B = useMemo(() => {const r = alea(cote > 0 ? 3 : 4); return Array.from({length: 40}, () => ({z: r() * 60, y: 1.5 + r() * 6, d: 6 + r() * 14, s: 0.3 + r() * 0.8, c: ["#ffd890", "#ff8ac0", "#8ab8ff", "#ffb060", "#ffffff"][Math.floor(r() * 5)]}));}, [cote]);
	return <group>{B.map((b, i) => {const z = ((b.z - t * 9) % 60 + 60) % 60 - 30; return <mesh key={i} position={[cote * (3.6 + b.d), b.y, z]} rotation={[0, -cote * Math.PI / 2, 0]}><circleGeometry args={[b.s, 12]} /><meshBasicMaterial color={new THREE.Color(b.c).multiplyScalar(1.3 * k)} toneMapped={false} transparent opacity={0.8} fog={false} /></mesh>;})}</group>;
};
export const LimoCB: React.FC<{t: number; ville?: number}> = ({t, ville = 1}) => {
	const W = 3, Z0 = -6, Z1 = 8, H = 4.9;
	const cuir = matJeu("cb-limo-cuir", capitonne("cuir", "#2a1e24"), 0.9, {rug: 0.45, relief: 1.4});
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		const tissu = matUni("#16121c", 0.9), noyer = matJeu("cb-limo-bois", bois2("cb-limo-bois", "#4a2412", 4), 1.6, {rug: 0.25});
		env.add(matUni("#100e14", 0.95), boite(2 * W, 0.2, Z1 - Z0), [0, -0.1, (Z0 + Z1) / 2]);
		env.add(tissu, boite(2 * W, 0.2, Z1 - Z0), [0, H + 0.1, (Z0 + Z1) / 2]);
		// flancs : bas de porte en cuir et noyer, vitres teintées au-dessus (ouvertures), montants
		for (const s of [-1, 1]) {
			env.add(matUni("#1a141c", 0.6), boite(0.2, 2.6, Z1 - Z0), [s * (W + 0.1), 1.3, (Z0 + Z1) / 2]);
			l.box(noyer, [s * (W - 0.05), 2.62, (Z0 + Z1) / 2], [0.12, 0.14, Z1 - Z0]);
			env.add(tissu, boite(0.2, 0.7, Z1 - Z0), [s * (W + 0.1), H - 0.35, (Z0 + Z1) / 2]);
			for (const z of [Z0 + 0.1, -1.5, 3.5, Z1 - 0.1]) l.box(tissu, [s * (W + 0.05), 3.4, z], [0.3, 1.6, 0.3]);
		}
		// arrière (lunette) et cloison du chauffeur (vitre fumée dans un cadre de noyer)
		env.add(matUni("#1a141c", 0.6), boite(2 * W, H, 0.2), [0, H / 2, Z0 - 0.1]);
		l.box(noyer, [0, 1.6, Z1 - 0.1], [2 * W, 3.2, 0.2]); l.box(noyer, [0, H - 0.4, Z1 - 0.1], [2 * W, 0.8, 0.2]);
		// banquette arrière (assise 1,05) et banquette latérale (côté +x), console de noyer côté −x avec rangement
		l.box(cuir, [0, 0.55, Z0 + 1.0], [2 * W - 0.1, 1.0, 2.0]); l.box(cuir, [0, 2.4, Z0 + 0.25], [2 * W - 0.1, 2.8, 0.5]);
		l.box(cuir, [W - 0.85, 0.55, 2.5], [1.6, 1.0, 9]); l.box(cuir, [W - 0.2, 2.2, 2.5], [0.4, 2.4, 9]);
		l.box(noyer, [-W + 0.6, 1.0, 2.5], [1.0, 2.0, 7.5]); l.box(matUni("#d8b060", 0.3, 0.8), [-W + 0.6, 2.02, 2.5], [1.04, 0.05, 7.54]);
		return {obj: l.fusion(), env: env.fusion()};
	}, [cuir]);
	const vitre = useMemo(() => new THREE.MeshPhysicalMaterial({color: "#0a0814", roughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false}), []);
	const etoiles = useMemo(() => {const r = alea(5); return Array.from({length: 70}, () => [(r() - 0.5) * 5.4, H - 0.01, Z0 + 0.4 + r() * (Z1 - Z0 - 0.8)] as V3);}, []);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{[-1, 1].map((s) => <mesh key={s} material={vitre} position={[s * (W + 0.02), 3.4, (Z0 + Z1) / 2]} rotation={[0, s * -Math.PI / 2, 0]}><planeGeometry args={[Z1 - Z0, 1.6]} /></mesh>)}
			<mesh material={vitre} position={[0, 3.6, Z1 - 0.22]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2 * W - 0.4, 1.0]} /></mesh>
			<VilleDefile t={t} cote={1} k={ville} /><VilleDefile t={t + 3} cote={-1} k={ville} />
			<mesh position={[0, 3, 40]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color="#05040c" fog={false} /></mesh>
			{/* plafond étoilé (fibres) et bandeaux bleu-violet le long du plafond et sous les banquettes */}
			{etoiles.map((p, i) => <mesh key={i} position={p} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.025 + (i % 3) * 0.012, 6]} /><meshBasicMaterial color={new THREE.Color(i % 5 ? "#e8e4ff" : "#c8a8ff").multiplyScalar(2)} toneMapped={false} /></mesh>)}
			{[-1, 1].map((s) => <mesh key={s} material={matLumi("#8a5aff", 1.7)} position={[s * (W - 0.25), H - 0.06, (Z0 + Z1) / 2]}><boxGeometry args={[0.06, 0.06, Z1 - Z0 - 0.4]} /></mesh>)}
			<mesh material={matLumi("#5a7aff", 1.6)} position={[0, 0.08, Z0 + 2.02]}><boxGeometry args={[2 * W - 0.3, 0.05, 0.05]} /></mesh>
			<mesh material={matLumi("#5a7aff", 1.6)} position={[W - 1.66, 0.08, 2.5]}><boxGeometry args={[0.05, 0.05, 9]} /></mesh>
			{/* bouteilles d'eau et verres dans la console (pas d'alcool) */}
			{[0.4, 1.0, 1.6].map((z, i) => <mesh key={z} material={matUni(i === 1 ? "#a8d8ff" : "#d8f0ff", 0.05, 0.1)} position={[-W + 0.6, 2.4, 3.4 + z]}><cylinderGeometry args={[0.1, 0.12, 0.7, 10]} /></mesh>)}
			<Point p={[0, H - 0.5, -3.2]} c="#8a6aff" i={8} portee={8} />
			<Point p={[0, H - 0.5, 3]} c="#6a7aff" i={6} portee={8} />
			<Point p={[1.8, 2.2, -1.6]} c="#ffd8c0" i={2.5} portee={5} />
		</group>
	);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_CB = {
	/** Café de jour : grande lumière blanche chaude de la baie, ombres douces, couleurs franches. */
	cafe: {amb: "salle", ciel: [[0, "#3a7ae0"], [0.6, "#a8ccf4"], [1, "#e8f2ff"]], brume: ["#e8f0f8", 120, 500], hemi: ["#fff6ec", "#b8a088", 1.35],
		soleil: {c: "#fff2dc", i: 2.6, dir: [10, 18, 22], ombre: 18}, face: face("#fff2e6", 2.6), ombreSoleil: false,
		etal: {expo: 1.18, sat: 0.32, balance: "#f6f6ff", pastel: 0.06, ombres: ["#3a3048", 0.03], lumieres: ["#fff4e0", 0.03], blanc: 0.86}} as P,
	/** Chambre de Romy le soir : lampes, guirlandes et ampoules chaudes, fenêtre bleue (heure bleue). */
	chambre: {amb: "salle", ciel: "#1a2468", brume: ["#2a2050", 60, 200], hemi: ["#ffe0d8", "#4a3050", 0.85], soleil: {c: "#a8b4ff", i: 0.5, dir: [6, 10, -16], ombre: 12},
		face: face("#ffe6dc", 2.2), etal: {expo: 1.22, sat: 0.34, balance: "#fff6f4", ombres: ["#3a2050", 0.04], lumieres: ["#ffe0c8", 0.04], blanc: 0.86}} as P,
	/** Salle de fête : lumières chaudes de salle + projecteurs colorés ; visages lisibles (face rosée). */
	fete: {amb: "salle", ciel: "#140a18", brume: ["#2a1428", 60, 160], hemi: ["#ffd8e8", "#4a2a3a", 0.8], soleil: {i: 0},
		face: face("#ffe8ee", 2.4), etal: {expo: 1.2, sat: 0.36, balance: "#fff8f6", ombres: ["#3a1a48", 0.05], lumieres: ["#ffe0d0", 0.04], blanc: 0.86}} as P,
	/** Salle après « Je te quitte » (props `fete: 0`) : projecteurs coupés, salle un peu plus froide. */
	feteSilence: {amb: "salle", ciel: "#0e0812", brume: ["#1a1020", 60, 160], hemi: ["#e8e0f4", "#3a2a3a", 0.75], soleil: {i: 0},
		face: face("#f0ecff", 2.3), etal: {expo: 1.16, sat: 0.24, balance: "#f6f8ff", ombres: ["#2a2040", 0.05], lumieres: ["#f0ecf8", 0.03], blanc: 0.86}} as P,
	/** Rue de nuit : ciel bleu nuit, réverbères et marquise chauds, fenêtres de la fête roses et violettes. */
	rue: {amb: "nuit", ciel: [[0, "#04081e"], [0.6, "#101a48"], [1, "#2a3070"]], brume: ["#141a40", 70, 260], hemi: ["#7a84d8", "#2a1a2a", 0.7],
		soleil: {c: "#a8b8ff", i: 1.4, dir: [-10, 20, 14], ombre: 30}, face: face("#ffe4d8", 2.2), etal: {expo: 1.12, sat: 0.36, ombres: ["#1a1a4a", 0.05], lumieres: ["#ffd8b0", 0.05], blanc: 0.86}} as P,
	/** Intérieur de la limousine : bleu-violet des bandeaux, reflets de la ville, visages lisibles (face lavande chaude). */
	limo: {amb: "nuit", ciel: "#05040c", brume: ["#0a0814", 40, 120], hemi: ["#8a7ad8", "#140a20", 0.6], soleil: {i: 0},
		face: face("#ffe0ec", 2.4), etal: {expo: 1.2, sat: 0.38, balance: "#fff4fa", ombres: ["#1a0a3a", 0.05], lumieres: ["#f0d8ff", 0.04], blanc: 0.86}} as P,
};
/** Registre (ajouté à `LIEUX` de Decors4). */
export const LIEUX_CB = {
	cbCafe: {O: CB.cafe.O, Comp: CafeCB, ecl: ECL_CB.cafe},
	cbChambre: {O: CB.chambre.O, Comp: ChambreCB, ecl: ECL_CB.chambre},
	cbFete: {O: CB.fete.O, Comp: FeteCB, ecl: ECL_CB.fete},
	cbRue: {O: CB.rue.O, Comp: RueCB, ecl: ECL_CB.rue},
	cbLimo: {O: CB.limo.O, Comp: LimoCB, ecl: ECL_CB.limo},
};
