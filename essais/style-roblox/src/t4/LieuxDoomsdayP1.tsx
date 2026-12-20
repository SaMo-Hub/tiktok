// Décors de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026 ; script : episodes/a50-doomsday-p1/script.md). Rien de commun avec le
// village de a49 : deux lieux neufs, posés loin des autres (origines 60000 et 61000 en x).
//  - `EspaceDD` (`ddEspace`) : l'espace des univers. Fond noir bleuté, étoiles, nébuleuses vertes et violettes, soleil lointain ; les
//    Terres alignées (`terres`, de FXDoomsday) partent de `DDP1.espace.file` vers −z. Prop `terres` (vrai), `vert` 0…1 (la nébuleuse
//    verdit : Fatalis), `t`.
//  - `VilleRuinesDD` (`ddVille`) : la ville détruite de la bataille. Avenue nord-sud (chaussée x ±9, trottoirs jusqu'à ±13), tours en
//    ruine des deux côtés (façades vitrées, sommets cassés, étages ouverts), voitures retournées, gravats, feux et fumées, débris d'univers
//    qui flottent (morceaux de prairie, d'océan, de ville, de neige, rochers), ciel vert sombre et éclairs verts au loin. Au nord, une place
//    de gravats et le TRÔNE de Fatalis sur un tas de décombres, entouré de fragments en orbite. Au sud-ouest, le TOIT de Captain America
//    (immeuble de 24 : parapet, château d'eau, antenne). Props : `eclairs` 0…1, `feux` (vrai), `debris` (vrai), `fumee` 0…1, `t`.
// Repères LOCAUX dans `DDP1`, lumières `ECL_DDP1.<cas>`, registre `LIEUX_DDP1` (même forme que `LIEUX`).
// Contrôle : composition `TestDoomsdayP1` (entrée réduite src/index-a50.tsx) → /usr/bin/python3 outils/planche_doomsday_p1.py vues.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {CielEtoile, Lot, Maillages, Nuages, Point, boite, cylindre} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {matUni} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {EclairVert} from "./ObjetsDoomsday";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {TEINTES_ORANGE} from "./FXDoomsday";
import {ADDITIF} from "./Archi4";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;

/** Origines (monde) et repères (LOCAUX). */
export const DDP1 = {
	espace: {O: [60000, 0, 0] as V3,
		/** début de la file de Terres (elle part vers −z, une Terre tous les 11, rayon 4) */ file: [0, 0, -30] as V3,
		/** les deux Terres qui se percutent (ligne 2) : la fixe et celle qui arrive de +x */ choc: [0, 0, -40] as V3},
	ville: {O: [61000, 0, 0] as V3,
		/** chaussée x ±9 de z +60 à −46 ; trottoirs ±9 → ±13 (hauts de 0,25) ; immeubles au-delà de |x| 13 : une caméra à |x| > 12,5 entre
		 *  z −46 et +60 est dans un mur */ demiRue: 9, demiTrottoir: 13,
		/** place du nord (gravats) : x ±34, z −46 → −92 ; tas de décombres centré en `trone`, sommet à 3,6 ; le trône regarde +z */
		place: [0, 0, -66] as V3, trone: [0, 3.6, -70] as V3,
		/** assise du trône (Fatalis s'y pose : pieds à y `trone[1]`, assis à +1,8 au-dessus) */ siege: [0, 3.6, -69.2] as V3,
		/** pied du tas de gravats, face au trône (là où se tient Fatalis debout pendant la bataille) */ fatalisDebout: [0, 0, -52] as V3,
		/** demi-cercle des héros (rayon 14 autour de `fatalisDebout`, côté +z) */ arc: [0, 0, -52] as V3, rayonArc: 14,
		/** toit de Captain : immeuble x −32 → −13, z 2 → 20, haut 24 (sol du toit à 24,1) ; parapet de 1,2 tout autour ; bord côté rue à
		 *  x −13,9 (s'y tenir à x ≥ −14,4 : derrière le parapet) */ toit: [-20, 24.1, 11] as V3, bordToit: [-14.4, 24.1, 11] as V3, hToit: 24,
		/** arrivée des héros dans l'avenue (portails) */ arrivee: [0, 0, -20] as V3,
		/** poubelle de Wolverine (côté est du trottoir) */ poubelle: [11.2, 0.25, -14] as V3},
};

// ================================================================ matières de ville
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const repete = (t: THREE.Texture, tw: number, th: number) => {const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(1 / tw, 1 / th); c.needsUpdate = true; return c;};
/** Façade : `style` 0 béton beige, 1 tour vitrée bleu-gris, 2 brique ; une toile = 9 × 9 unités (3 étages, 4 fenêtres) ; fenêtres éteintes,
 *  quelques-unes allumées (chaudes, émissives), d'autres brisées. */
const facade = (style: number) => memoM(`ddp1-facade-${style}`, () => {
	const S = 512, r = alea(300 + style);
	const coul = ["#9a8e7a", "#4a5868", "#7a3a2c"][style], vitre = ["#1a2230", "#16283a", "#1c1e26"][style];
	const lit: [number, number, number, number][] = [];
	const map = toile(`ddp1-fac-${style}`, S, S, (g) => {
		g.fillStyle = coul; g.fillRect(0, 0, S, S);
		for (let i = 0; i < 2500; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.06})`; g.fillRect(r() * S, r() * S, 3, 3);}
		const et = S / 3, fw = S / 4;
		for (let j = 0; j < 3; j++) {
			g.fillStyle = nuance(coul, 0.72); g.fillRect(0, j * et + et - 14, S, 14);
			for (let i = 0; i < 4; i++) {
				const x = i * fw + (style === 1 ? 6 : 22), y = j * et + (style === 1 ? 10 : 30), w = fw - (style === 1 ? 12 : 44), h = et - (style === 1 ? 30 : 64), q = r();
				g.fillStyle = nuance(coul, 0.6); g.fillRect(x - 5, y - 5, w + 10, h + 10);
				const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, nuance(vitre, 1.6)); d.addColorStop(0.5, vitre); d.addColorStop(1, nuance(vitre, 1.25));
				g.fillStyle = d; g.fillRect(x, y, w, h);
				if (q < 0.16) {g.fillStyle = "#ffcf7a"; g.fillRect(x, y, w, h); lit.push([x, y, w, h]);}
				else if (q < 0.42) {g.fillStyle = "#06080a"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * (0.3 + r() * 0.5), y + h * (0.4 + r() * 0.5)); g.lineTo(x + w * 0.2, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();}
				g.fillStyle = nuance(coul, 0.5); g.fillRect(x + w / 2 - 3, y, 6, h);
			}
		}
		for (let i = 0; i < 10; i++) {g.fillStyle = "rgba(20,16,12,0.35)"; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 60, 10 + r() * 40, r() * 3, 0, 7); g.fill();} // suie
	});
	const em = toile(`ddp1-fac-em-${style}`, S, S, (g) => {g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.fillStyle = "#ffb060"; for (const [x, y, w, h] of lit) g.fillRect(x, y, w, h);});
	const m = new THREE.MeshStandardMaterial({map: repete(map, 9, 9), emissiveMap: repete(em, 9, 9), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.9, roughness: 0.82});
	return m;
});
const beton = (c = "#8a8478") => memoM(`ddp1-beton-${c}`, () => {
	const t = toile(`ddp1-beton-${c}`, 256, 256, (g) => {g.fillStyle = c; g.fillRect(0, 0, 256, 256); const r = alea(7); for (let i = 0; i < 1600; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 3, 3);} for (let i = 0; i < 6; i++) {g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke();}});
	return new THREE.MeshStandardMaterial({map: repete(t, 4, 4), roughness: 0.92});
});
const asphalte = () => memoM("ddp1-asphalte", () => {
	const t = toile("ddp1-asphalte", 512, 512, (g) => {
		g.fillStyle = "#2c2e32"; g.fillRect(0, 0, 512, 512); const r = alea(11);
		for (let i = 0; i < 9000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2, 2);}
		g.strokeStyle = "#141518"; g.lineWidth = 3; for (let i = 0; i < 14; i++) {let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) {x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y);} g.stroke();}
		for (let i = 0; i < 5; i++) {g.fillStyle = "rgba(60,62,66,0.6)"; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 30 + r() * 60);}
	});
	return new THREE.MeshStandardMaterial({map: repete(t, 10, 10), roughness: 0.95});
});

// ================================================================ immeubles
type Imm = {x: number; z: number; w: number; d: number; h: number; style: number; casse: number; seed: number};
/** Immeubles de part et d'autre de l'avenue (déterministes). */
const IMMEUBLES: Imm[] = (() => {
	const r = alea(77), out: Imm[] = [];
	const rangee = (cote: number, z0: number, z1: number) => {
		let z = z0;
		while (z > z1 + 0.5) {
			const w = Math.min(13 + r() * 8, z - z1), h = 18 + r() * 36;
			out.push({x: cote * 22.5, z: z - w / 2, w: 19, d: w - 0.6, h, style: Math.floor(r() * 3), casse: r(), seed: Math.floor(r() * 1000)});
			z -= w;
		}
	};
	rangee(1, 58, -46); rangee(-1, 58, 20); rangee(-1, 2, -46);
	// l'immeuble du toit de Captain : x −32 → −13, z 2 → 20, haut 24, intact
	out.push({x: -22.5, z: 11, w: 19, d: 17.6, h: 24, style: 0, casse: 0, seed: 501});
	// fond de la place : barre d'immeubles éventrés au nord, et deux tours à l'horizon
	for (let i = 0; i < 5; i++) out.push({x: -40 + i * 20, z: -100, w: 18, d: 14, h: 26 + r() * 30, style: i % 3, casse: 0.6 + r() * 0.4, seed: 900 + i});
	for (const x of [-46, 46]) out.push({x, z: -70, w: 16, d: 30, h: 30 + r() * 20, style: 1, casse: 0.7, seed: 950 + x});
	return out;
})();
/** Pièces d'un immeuble (dans un Lot) : corps à façade, sommet cassé (blocs à hauteurs irrégulières), dalles d'étage qui dépassent, toit. */
const poserImmeuble = (L: Lot, b: Imm) => {
	const r = alea(b.seed), m = facade(b.style), bm = beton(["#8a8478", "#6a7078", "#6a3a2e"][b.style]);
	const hCasse = b.casse > 0.35 ? b.h * (0.55 + r() * 0.2) : b.h;
	L.box(m, [b.x, hCasse / 2, b.z], [b.w, hCasse, b.d]);
	if (b.casse > 0.35) {
		// sommet en ruine : 5 à 8 morceaux de façade de hauteurs inégales, posés sur le bord
		const n = 5 + Math.floor(r() * 4);
		for (let i = 0; i < n; i++) {
			const fx = (r() - 0.5) * b.w * 0.9, fz = (r() - 0.5) * b.d * 0.9, hh = (b.h - hCasse) * (0.2 + r() * 0.9), ww = 2 + r() * 5;
			L.box(m, [b.x + fx, hCasse + hh / 2, b.z + fz], [ww, hh, 2 + r() * 4], [0, 0, (r() - 0.5) * 0.2]);
		}
		// dalles d'étage qui dépassent, ferraillage
		for (let i = 0; i < 3; i++) L.box(bm, [b.x + (r() - 0.5) * b.w * 0.5, hCasse - 3 * i, b.z + (r() - 0.5) * b.d * 0.4], [b.w * 0.7, 0.5, b.d * 0.6], [(r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25]);
	} else {
		L.box(bm, [b.x, b.h + 0.4, b.z], [b.w + 0.4, 0.8, b.d + 0.4]); // corniche
	}
	// trou noir dans la façade côté rue (impact)
	if (b.casse > 0.5) {const cx = Math.sign(-b.x) * (b.w / 2 + 0.05); L.box(matUni("#0a0a0c", 1), [b.x + cx, hCasse * (0.3 + r() * 0.4), b.z + (r() - 0.5) * b.d * 0.4], [0.2, 4 + r() * 5, 3 + r() * 5]);}
};

// ================================================================ objets de rue
/** Voiture (axe long = z), `k` = retournée (0 debout, 1 sur le toit) ; couleur `c`. */
const Voiture: React.FC<{p: V3; ry?: number; c?: string; retourne?: number; brule?: boolean}> = ({p, ry = 0, c = "#8a2a24", retourne = 0, brule = false}) => {
	const carro = matUni(brule ? "#2a2420" : c, 0.45, 0.3), noir = matUni("#121214", 0.8), vitre = matUni("#1a2a3a", 0.2, 0.4);
	return (<group position={p} rotation={[0, ry, rad(180 * retourne)]}>
		<group position={[0, retourne ? -1.6 : 0, 0]}>
			<mesh geometry={boite(2.2, 0.9, 4.8)} material={carro} position={[0, 0.85, 0]} castShadow receiveShadow />
			<mesh geometry={boite(1.9, 0.75, 2.6)} material={carro} position={[0, 1.65, -0.2]} castShadow />
			<mesh geometry={boite(1.95, 0.55, 2.4)} material={vitre} position={[0, 1.68, -0.2]} />
			{[[-1, 1.6], [1, 1.6], [-1, -1.6], [1, -1.6]].map(([x, z], i) => <mesh key={i} geometry={cylindre(0.45, 0.45, 0.4, 12)} material={noir} position={[x * 1.05, 0.45, z]} rotation={[0, 0, Math.PI / 2]} castShadow />)}
		</group>
	</group>);
};
/** Débris d'univers qui flotte : socle de roche en pointe vers le bas, dessus d'un autre monde (`type` 0 prairie et arbre, 1 océan,
 *  2 mini-ville, 3 neige et sapin, 4 rocher nu) ; `s` taille. */
export const Fragment: React.FC<{p: V3; type: number; s?: number; rot?: V3}> = ({p, type, s = 1, rot = [0, 0, 0]}) => {
	const roc = matUni("#5a4a3a", 0.95), terre = matUni("#6a4a30", 0.95);
	const dessus = [matUni("#4a8a3a", 0.9), matUni("#2a6ab0", 0.25, 0.1, 0.25), beton("#9a9690"), matUni("#eef2f6", 0.8), roc][type];
	return (<group position={p} rotation={rot} scale={s}>
		<mesh material={roc} position={[0, -1.4, 0]} rotation={[Math.PI, 0, 0]} scale={[1.6, 2.6, 1.6]} castShadow><coneGeometry args={[1, 1, 6]} /></mesh>
		<mesh material={terre} position={[0, -0.3, 0]} scale={[1.62, 0.5, 1.62]}><cylinderGeometry args={[1, 0.92, 1, 6]} /></mesh>
		<mesh material={dessus} position={[0, 0.02, 0]} scale={[1.6, 0.12, 1.6]}><cylinderGeometry args={[1, 1, 1, 6]} /></mesh>
		{type === 0 && <><mesh material={matUni("#5a3a22")} position={[0.3, 0.6, 0]}><cylinderGeometry args={[0.1, 0.14, 1.1, 6]} /></mesh><mesh material={matUni("#3a7a2a", 0.9)} position={[0.3, 1.4, 0]}><icosahedronGeometry args={[0.65, 0]} /></mesh></>}
		{type === 2 && [[-0.6, 0.9, 0.3], [0.5, 1.4, -0.3], [0.1, 0.7, 0.8]].map(([x, h, z], i) => <mesh key={i} geometry={boite(0.6, h, 0.6)} material={facade(i % 3)} position={[x, h / 2, z]} />)}
		{type === 3 && <mesh material={matUni("#1e4a2e", 0.9)} position={[-0.2, 0.9, 0.1]}><coneGeometry args={[0.55, 1.6, 7]} /></mesh>}
		{type === 4 && <mesh material={roc} position={[0, 0.5, 0]} scale={[0.8, 0.7, 0.9]}><dodecahedronGeometry args={[1, 0]} /></mesh>}
	</group>);
};
/** Les fragments qui flottent au-dessus de la ville (positions LOCALES, tournent lentement). */
const FRAGMENTS = (() => {const r = alea(55); return Array.from({length: 46}, (_, i) => ({p: [(r() - 0.5) * 90, 14 + r() * 50, 50 - r() * 160] as V3, type: i % 5, s: 1 + r() * 2.4, g: r() * 6, v: 0.1 + r() * 0.2}));})();

// ================================================================ le trône de Fatalis
const texAcier = () => toile("ddp1-acier", 256, 256, (g) => {
	g.fillStyle = "#4a5058"; g.fillRect(0, 0, 256, 256); const r = alea(3);
	for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.fillRect(r() * 256, r() * 256, 5, 1);}
	g.strokeStyle = "#22262c"; g.lineWidth = 4; g.strokeRect(6, 6, 244, 244); g.fillStyle = "#9aa0a8"; for (const [x, y] of [[18, 18], [238, 18], [18, 238], [238, 238]]) {g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();}
});
const acier = () => memoM("ddp1-acier", () => new THREE.MeshStandardMaterial({map: repete(texAcier(), 2.5, 2.5), roughness: 0.45, metalness: 0.4}));
const velours = () => memoM("ddp1-velours", () => new THREE.MeshStandardMaterial({color: "#1e5a2a", roughness: 0.95}));
/** Le trône (origine = sol sous le siège, face +z) : socle de trois marches d'acier, assise à 1,8, haut dossier de 8 à ailes en pointe,
 *  panneaux de velours vert, accoudoirs, deux lanternes vertes. `lueur` 0…1. */
export const Trone: React.FC<{lueur?: number; t?: number}> = ({lueur = 1, t = 0}) => {
	const a = acier(), v = velours(), vert = matUni("#3aff5a", 0.4, 0, 2.2 * lueur);
	return (<group>
		{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(7 - i * 1.2, 0.4, 6 - i * 1.2)} material={a} position={[0, 0.2 + i * 0.4, -0.4 + i * 0.1]} castShadow receiveShadow />)}
		<mesh geometry={boite(3.6, 0.6, 3)} material={a} position={[0, 1.5, -0.2]} castShadow receiveShadow />
		<mesh geometry={boite(3.2, 0.2, 2.6)} material={v} position={[0, 1.85, -0.1]} />
		<mesh geometry={boite(4.4, 8, 0.8)} material={a} position={[0, 5.0, -1.7]} castShadow receiveShadow />
		<mesh geometry={boite(3.2, 6.2, 0.2)} material={v} position={[0, 5.0, -1.25]} />
		{[-1, 1].map((s) => <group key={s}>
			<mesh geometry={boite(0.6, 1.2, 2.8)} material={a} position={[s * 2.0, 2.2, -0.1]} castShadow />
			<mesh material={a} position={[s * 2.0, 9.6, -1.7]} rotation={[0, 0, s * rad(-12)]} castShadow><coneGeometry args={[0.6, 2.4, 4]} /></mesh>
			<mesh material={vert} position={[s * 2.6, 3.0, 0.6]}><octahedronGeometry args={[0.3, 0]} /></mesh>
		</group>)}
		<mesh material={vert} position={[0, 8.2, -1.25]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.7, 0.7, 0.1]} /></mesh>
		<Point p={[0, 6, 1.5]} c="#5aff6a" i={30 * lueur * (0.9 + 0.1 * Math.sin(t * 3))} portee={14} />
		{[-1, 1].map((s) => <Point key={s} p={[s * 7, 4, 3]} c="#6aff7a" i={45 * lueur} portee={18} />)}
	</group>);
};

// ================================================================ la ville détruite
export type PropsVilleDD = {t: number; eclairs?: number; feux?: boolean; debris?: boolean; fumee?: number; trone?: boolean};
export const VilleRuinesDD: React.FC<PropsVilleDD> = ({t, eclairs = 1, feux = true, debris = true, fumee = 1, trone = true}) => {
	const V = DDP1.ville;
	const lot = useMemo(() => {
		const L = new Lot(), r = alea(21), bt = beton("#7a766e"), tr = beton("#8e8a80");
		// sol : chaussée, trottoirs, place
		L.box(asphalte(), [0, -0.05, 7], [18, 0.1, 106]);
		for (const s of [-1, 1]) {L.box(tr, [s * 11, 0.12, 7], [4, 0.25, 106]); L.box(bt, [s * 9.05, 0.15, 7], [0.25, 0.3, 106]);}
		L.box(tr, [0, -0.05, -70], [80, 0.1, 50]);
		L.box(asphalte(), [0, -0.06, 90], [200, 0.1, 60]); L.box(tr, [0, -0.07, -130], [240, 0.1, 80]);
		// marquage : tirets jaunes au milieu (certains manquent : chaussée défoncée), lignes blanches
		const jaune = matUni("#d8b030", 0.6), blanc = matUni("#d8d8d0", 0.6);
		for (let z = 56; z > -44; z -= 6) if (r() > 0.25) L.box(jaune, [0, 0.005, z], [0.3, 0.02, 3]);
		for (const s of [-1, 1]) L.box(blanc, [s * 8.3, 0.005, 7], [0.2, 0.02, 104]);
		// immeubles
		for (const b of IMMEUBLES) poserImmeuble(L, b);
		// le toit de Captain : parapet, château d'eau, blocs de clim, antenne
		const Tc = V.toit, h = V.hToit;
		for (const [x, z, w, d] of [[-13.4, 11, 0.4, 17.6], [-31.6, 11, 0.4, 17.6], [-22.5, 2.4, 18.6, 0.4], [-22.5, 19.6, 18.6, 0.4]] as [number, number, number, number][]) L.box(bt, [x, h + 0.6, z], [w, 1.2, d]);
		L.box(bt, [-22.5, h + 0.05, 11], [18, 0.1, 17.2]);
		for (const [x, z] of [[-27, 6], [-29, 15], [-21, 16.5]]) L.box(matUni("#9a9ea4", 0.5, 0.4), [x, h + 0.9, z], [2.4, 1.8, 2]);
		// château d'eau sur pieds et antenne
		L.add(beton("#6a5a48"), cylindre(1.6, 1.6, 3.2, 14), [-28, h + 4.4, 10]); L.add(beton("#4a3a2a"), new THREE.ConeGeometry(1.8, 1, 14), [-28, h + 6.5, 10]);
		for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.add(matUni("#3a3c40", 0.6, 0.4), cylindre(0.1, 0.1, 2.8, 6), [-28 + dx, h + 1.4, 10 + dz]);
		L.add(matUni("#3a3c40", 0.5, 0.5), cylindre(0.08, 0.08, 9, 6), [-30, h + 4.5, 4]);
		void Tc;
		// gravats le long des façades et dans la rue ; tas de décombres du trône
		for (let i = 0; i < 160; i++) {const s = r() < 0.5 ? -1 : 1, z = 56 - r() * 104, x = s * (8 + r() * 5) * (r() < 0.2 ? 0.4 : 1), k = 0.4 + r() * 1.4; L.add(r() < 0.5 ? bt : tr, new THREE.DodecahedronGeometry(k, 0), [x, k * 0.4, z], [r() * 3, r() * 3, r() * 3], [1, 0.6 + r() * 0.5, 1]);}
		for (let i = 0; i < 120; i++) {const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 13, hh = Math.max(0, 3.6 * (1 - d / 13) * 1.15), k = 0.8 + r() * 1.6;
			L.add(r() < 0.6 ? bt : facade(i % 3), r() < 0.5 ? new THREE.DodecahedronGeometry(k, 0) : boite(k * 1.6, k, k * 1.2), [V.trone[0] + Math.cos(a) * d, hh - k * 0.3, V.trone[2] + Math.sin(a) * d], [r() * 3, r() * 3, r() * 3]);}
		for (let i = 0; i < 40; i++) {const a = r() * Math.PI * 2, d = 6 + r() * 26; L.add(bt, new THREE.DodecahedronGeometry(0.4 + r() * 1.2, 0), [Math.cos(a) * d, 0.3, -66 + Math.sin(a) * d * 0.7], [r() * 3, r() * 3, 0]);}
		return L.fusion();
	}, []);
	const voitures: [V3, number, string, number, boolean][] = [[[-5, 0, 34], 0.4, "#8a2a24", 0, false], [[4, 0, 18], -0.8, "#2a4a8a", 1, false], [[-6.5, 0, 2], 1.4, "#d8d4c8", 0, true], [[6, 0, -12], 2.6, "#3a3a3e", 0, false], [[-3, 0, -30], -0.3, "#c8a030", 1, true], [[7, 0, -38], 1.2, "#8a2a24", 0, true]];
	const fx: Spr[] = [], fum: Spr[] = [];
	const FOYERS: V3[] = [[-6.5, 1.2, 2], [-3, 0.6, -30], [7, 1.2, -38], [-12, 0.4, 24], [12, 0.4, -24], [-20, 0, -58], [18, 0, -62]];
	if (feux) FOYERS.forEach((p, i) => {for (let j = 0; j < 5; j++) {const hh = 1.6 + Math.sin(t * (8 + j) + i * 3 + j) * 0.3 + (j === 0 ? 1 : 0); fx.push({p: [p[0] + (j - 2) * 0.45, p[1], p[2] + Math.sin(j * 2.1) * 0.4], w: hh, h: hh * 0.7, dir: [0, 1, 0], ancre: 1, g: i * 7 + j, q: 0.1, a: 1});}});
	if (fumee > 0) FOYERS.forEach((p, i) => {for (let j = 0; j < 7; j++) {const L = 7, ph = ((t * 0.6 + j / 7 + i * 0.13) % 1), s = 2.5 + ph * 6; fum.push({p: [p[0] + ph * 3 + Math.sin(j) * 0.8, p[1] + 2 + ph * 18, p[2] - ph * 2], w: s, h: s * 0.8, c: [0.12, 0.14, 0.12], a: fumee * (1 - ph) * 0.85, g: i * 5 + j, q: 0.04}); void L;}});
	const R = alea(91);
	const ECL = useMemo(() => Array.from({length: 6}, () => ({x: (R() - 0.5) * 300, z: -120 - R() * 160, per: 2.4 + R() * 2.5, ph: R() * 3})), []);
	return (<group>
		<Maillages lot={lot} />
		{voitures.map(([p, ry, c, k, b], i) => <Voiture key={i} p={p} ry={ry} c={c} retourne={k} brule={b} />)}
		{/* lampadaires tordus */}
		{[[-10, 40, 0.1], [10, 24, -0.3], [-10, -6, 0.5], [10, -30, 0.2]].map(([x, z, pk], i) => <group key={i} position={[x, 0.25, z]} rotation={[0, 0, pk * Math.sign(-x)]}>
			<mesh geometry={cylindre(0.12, 0.16, 8, 8)} material={matUni("#3a3c40", 0.5, 0.5)} position={[0, 4, 0]} castShadow />
			<mesh geometry={boite(2.2, 0.25, 0.4)} material={matUni("#3a3c40", 0.5, 0.5)} position={[-Math.sign(x) * 1, 8, 0]} />
		</group>)}
		{/* poubelle de Wolverine */}
		<group position={V.poubelle}><mesh geometry={cylindre(0.75, 0.65, 1.9, 14)} material={matUni("#3a5a3a", 0.6, 0.3)} position={[0, 0.95, 0]} castShadow receiveShadow /><mesh geometry={cylindre(0.8, 0.8, 0.15, 14)} material={matUni("#2a4a2a", 0.6, 0.3)} position={[0.9, 0.2, 0.6]} rotation={[0, 0, 1.4]} /></group>
		{trone && <group position={V.trone}><Trone t={t} /></group>}
		{debris && FRAGMENTS.map((f, i) => <Fragment key={i} p={[f.p[0], f.p[1] + Math.sin(t * 0.5 + f.g) * 0.8, f.p[2]]} type={f.type} s={f.s} rot={[Math.sin(t * f.v + f.g) * 0.3, t * f.v + f.g, Math.cos(t * f.v + f.g) * 0.2]} />)}
		{/* fragments en orbite autour du trône */}
		{trone && Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2 + t * 0.12, d = 9 + (i % 3) * 3; return <Fragment key={"o" + i} p={[V.trone[0] + Math.cos(a) * d, 6 + (i % 4) * 3 + Math.sin(t + i) * 0.5, V.trone[2] + Math.sin(a) * d]} type={(i + 1) % 5} s={0.7 + (i % 3) * 0.3} rot={[0.2, a * 2, 0.1]} />;})}
		{feux && <Sprites forme="langue" items={fx} t={t} teintes={TEINTES_ORANGE} />}
		{fumee > 0 && <Sprites forme="fumee" melange="alpha" items={fum} t={t} teintes={["#ffffff", "#c8d8c0", "#3a4a3a", "#1a221a", "#0a100a"]} alpha={0.85} ordre={2} />}
		{feux && FOYERS.slice(0, 5).map((p, i) => <Point key={i} p={[p[0], p[1] + 1.5, p[2]]} c="#ff8a3a" i={24} portee={12} />)}
		{/* ciel : nuages verts bas, éclairs verts au loin */}
		<Nuages centre={[0, 70, -150]} n={16} etendue={[420, 160]} seed={8} couleur="#1a3a22" ombre="#0a1a0e" taille={1.6} />
		{eclairs > 0 && ECL.map((e, i) => {const a = (t + e.ph) % e.per; return <EclairVert key={i} de={[e.x, 140, e.z]} vers={[e.x + 20, 20, e.z + 10]} age={a} dur={0.35} seed={i + Math.floor((t + e.ph) / e.per)} w={0.9} lumiere={i < 2 ? 90 * eclairs : 0} />;})}
	</group>);
};

// ================================================================ l'espace des univers
const texNebuleuse = () => toile("ddp1-nebuleuse", 256, 256, (g) => {
	const r = alea(5); g.clearRect(0, 0, 256, 256);
	for (let i = 0; i < 40; i++) {const x = 128 + (r() - 0.5) * 140, y = 128 + (r() - 0.5) * 140, R = 30 + r() * 70; const d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, "rgba(255,255,255,0.18)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);}
});
/** L'espace : étoiles, nébuleuses (bleu, violet ; `vert` les fait virer au vert), soleil lointain. Les Terres sont ajoutées par le plan. */
export const EspaceDD: React.FC<{t: number; vert?: number}> = ({t, vert = 0}) => {
	const neb = useMemo(() => {const r = alea(19); return Array.from({length: 9}, (_, i) => ({p: [(r() - 0.5) * 600, (r() - 0.5) * 300, -300 - r() * 300] as V3, s: 150 + r() * 220, c: ["#3a4aa8", "#7a3aa8", "#2a6a9a"][i % 3], rot: r() * 6}));}, []);
	return (<group>
		<CielEtoile centre={[0, -200, 0]} r={700} n={500} seed={9} t={t} />
		<CielEtoile centre={[0, 200, 0]} r={700} n={300} seed={10} t={t} />
		{neb.map((n, i) => <sprite key={i} position={n.p} scale={[n.s, n.s, 1]}><spriteMaterial map={texNebuleuse()} rotation={n.rot} color={new THREE.Color(n.c).lerp(new THREE.Color("#2aa04a"), vert).multiplyScalar(0.32)} transparent depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>)}
		<sprite position={[420, 160, -500]} scale={[80, 80, 1]}><spriteMaterial map={texNebuleuse()} color={new THREE.Color("#fff2d8").multiplyScalar(2.4)} transparent depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
	</group>);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const CIEL_VERT_DDP1: [number, string][] = [[0, "#010603"], [0.5, "#06240e"], [0.85, "#1e6a2c"], [1, "#6ae07a"]];
export const ECL_DDP1 = {
	/** Espace : noir, soleil blanc chaud de côté (+x), remplissage bleu faible ; visages lisibles par le débouchage frontal. */
	espace: {amb: "nuit", ciel: "#01020a", brume: ["#01020a", 900, 2400], hemi: ["#3a4a8a", "#0a0a14", 0.4], soleil: {c: "#fff2dc", i: 3.4, dir: [60, 10, 20], ombre: 60},
		face: face("#c8d4ff", 1.5), etal: {expo: 1.1}} as P,
	/** Ville détruite sous le ciel vert : lumière verte pâle venue du sud-est (dans le dos des caméras qui regardent le trône), remplissage
	 *  vert sombre, feux orange ponctuels ; débouchage frontal pâle pour les visages. */
	ville: {amb: "nuit", ciel: CIEL_VERT_DDP1, brume: ["#0e2a14", 80, 400], hemi: ["#8ae09a", "#26302a", 1.55], soleil: {c: "#d8ffdc", i: 3.2, dir: [30, 34, 40], ombre: 60},
		face: face("#e0ffe4", 3.6), ombreSoleil: true, etal: {expo: 1.25, ombres: ["#06240e", 0.05], lumieres: ["#e8ffe0", 0.03]}} as P,
	/** Le trône : contre-jour vert (le ciel derrière Fatalis), clé froide de face, plus sombre. */
	trone: {amb: "nuit", ciel: CIEL_VERT_DDP1, brume: ["#0a2410", 70, 340], hemi: ["#6ad07a", "#1a221a", 1.2], soleil: {c: "#a8ffb4", i: 2.4, dir: [10, 30, -40], ombre: 60},
		cleAuto: false, cle: {c: "#e0ffe6", i: 3.0, az: 30, el: 14}, contre: {c: "#5aff6a", i: 2.8, az: 180, el: 20}, face: face("#d8ffe0", 2.6), etal: {expo: 1.2}} as P,
};
/** Registre (même forme que `LIEUX` de Decors4, sans le toucher) : `LIEUX_DDP1.ddEspace`, `LIEUX_DDP1.ddVille`. */
export const LIEUX_DDP1 = {
	ddEspace: {O: DDP1.espace.O, Comp: EspaceDD as React.FC<{t: number}>, ecl: ECL_DDP1.espace},
	ddVille: {O: DDP1.ville.O, Comp: VilleRuinesDD as React.FC<{t: number}>, ecl: ECL_DDP1.ville},
};
