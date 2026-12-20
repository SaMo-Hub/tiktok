// Décors de « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026 ; script : episodes/a49-doomsday/script.md).
// Un village d'anime à l'asiatique, distinct des places des autres séries (ni colombages de la flamme blanche, ni enduits roses de
// la deuxième vie, ni ville d'hiver du cadeau vide) : place dallée fermée au nord par un TEMPLE à toits courbes (deux étages de toits
// aux coins relevés), au sud par un portique rouge, échoppe de ramen à rideaux rouges, maisons de bois sombre à étage blanc et toits
// de tuiles gris-bleu, guirlandes de lanternes en papier, pins, mont enneigé au fond. Le vaisseau des Avengers se pose au milieu.
//  - `VillageDD` (`ddVillage`) : props `vaisseau` (vrai), `vaisseauY` (hauteur au-dessus de sa place, atterrissage), `rampe` 0…1,
//    `poussee` 0…1, `banderole` (vrai), `table` (table des auditions, vrai), `heure` (horloge de la place, heures décimales : 9 → 9,2),
//    `porte` 0…1 (porte coulissante de la maison du grand-père), `lanternes` 0…1 (allumées le soir), `orage` 0…1 (nuages verts et
//    éclairs verts), `apparition` 0…1 (silhouette de Fatalis dans le ciel).
//  - `MaisonDD` (`ddMaison`) : la maison de la famille (le grand-père y vit) : SALON (x < 0 : tatamis, télé sur meuble bas, photo
//    encadrée de Victor, table basse et coussins, calendrier au mur) et CUISINE (x > 0 : plan de travail, réchaud et marmite, table et
//    chaises, fenêtre) ; props `tele` 0…1, `ecran` ("info" | "fatalis"), `calendrier` 0…1 (le 18 entouré), `capeChaise` (la cape verte
//    sur le dossier d'une chaise), `ramen` (bols sur la table), `soir` (vrai : fenêtres bleu nuit ; faux : jour).
// Repères dans `DD` (coordonnées LOCALES), lumières `ECL_DD.<cas>` et `vertDD(k)` (ciel bleu → vert), registre `LIEUX_DD`.
// Contrôle : composition `TestDoomsday` (entrée réduite `src/index-a49.tsx`) → `/usr/bin/python3 outils/planche_doomsday.py decors`.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Collines, Halo, Lot, Maillages, Nuages, Point, boite, cylindre} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {bois2, dalles2, enduit, matJeu, matLumi, matUni, pierre2, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Cadran} from "./LieuxCadeauVide";
import {ApparitionFatalis, Banderole, BolRamen, Calendrier, EclairVert, PhotoVictor, Tele, Vaisseau} from "./ObjetsDoomsday";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const POLICE = '"Outfit", "Arial Black", sans-serif';

/** Origines (monde) et repères (LOCAUX) pour filmer. */
export const DD = {
	village: {O: [52000, 0, 0] as V3,
		/** place dallée : x ±22, z −26 (marches du temple) → +24 (portique) ; maisons au-delà de |x| 22 (une caméra à |x| > 21 est dans
		 *  un mur, sauf dans la ruelle est, z 4 → 12) */ demiX: 22, zTemple: -26, zPortique: 24,
		/** vaisseau posé (nez vers le temple, −z ; rampe vers le portique : son bas touche le sol vers z +9) */ vaisseau: [0, 0, -6] as V3, basRampe: [0, 0, 9] as V3,
		/** file d'audition : de la rampe vers le portique, villageois tous les 1,6 en z, face au vaisseau (lacet 180) */ file: [0, 0, 10.5] as V3,
		/** banderole tendue au-dessus de la file (mâts x ±5,6, tissu haut à 8,6) */ banderole: [0, 0, 13.5] as V3,
		/** table des auditions (à droite du bas de la rampe, elle regarde la file) */ table: [5.2, 0, 9.5] as V3,
		/** temple : plateforme (haut à 1,6) de z −44 à −30, salle x ±9 ; bord du toit avant (le chef saute de là) à y ≈ 9,6, z −28,6 */
		temple: [0, 0, -37] as V3, bordToit: [0, 9.6, -28.6] as V3, solTemple: 1.6,
		/** échoppe de ramen (comptoir face à +x, à 2,4 de haut) ; le marchand se tient derrière en `marchand` */ ramen: [-15, 0, 2] as V3, marchand: [-16.6, 0, 2] as V3, comptoir: 2.4,
		/** horloge de la place sur son poteau (cadran face +z, centre à 9,5, rayon 1,6) */ horloge: [11, 9.5, -17.4] as V3,
		/** maison du grand-père (rangée est), porte coulissante face à −x ; seuil où se tiennent les Avengers */ maison: [27, 0, -12] as V3, porte: [22.85, 0, -12] as V3, seuil: [19.2, 0, -12] as V3,
		/** ruelle est (Riku court vers la place, −x) : z 8, de x 22 à 80, 7 de large */ ruelle: {z: 8, x0: 22, x1: 80, demi: 3.5},
		/** apparition dans le ciel (au-dessus du temple, vue de la place vers −z) */ ciel: [0, 18, -200] as V3},
	maison: {O: [53000, 0, 0] as V3, X: 10, Z: 7, H: 8,
		/** salon (x < 0) : télé (meuble au sol, écran face +z, centre de l'écran à y 2,5), photo sur le meuble à droite de la télé,
		 *  table basse, coussin du grand-père (il s'assoit face à la télé, lacet 180) */ tele: [-5.5, 0, -6.1] as V3, photo: [-3.75, 1.4, -6.05] as V3,
		tableBasse: [-5.5, 0, -1.5] as V3, coussinGP: [-5.5, 0, 1.2] as V3, coussinRiku: [-8.2, 0, -0.4] as V3, calendrier: [-9.95, 6.3, -2.5] as V3,
		/** cuisine (x > 0) : table (plateau à 2,4) ; chaise de Fatalis (dos à +z : il regarde −z, on le voit de dos d'une caméra à +z),
		 *  place de la mère qui sert (côté x +), réchaud au fond */ table: [5, 0, 0] as V3, hTable: 2.4, chaiseFatalis: [5, 0, 2.3] as V3, hSiege: 1.5,
		chaiseFace: [5, 0, -2.3] as V3, mereSert: [8.0, 0, 0.6] as V3, rechaud: [6.5, 0, -6.2] as V3},
};

// ================================================================ toits courbes
/** Toit en croupe à pans concaves et coins relevés (temple, maisons) : base w × d posée à y 0, faîtage à `h`, `releve` = levée des
 *  coins (les quatre angles remontent comme les toits d'Asie), `bord` = débord vers le bas au bout des pans. UV = (x, z) monde. */
const toitCourbe = (w: number, d: number, h: number, releve = 0.8, n = 26) => {
	const pos: number[] = [], uv: number[] = [], idx: number[] = [];
	const r = Math.max(0, (w - d) / 2), dz = d / 2;
	for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
		const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, x = u * w / 2, z = v * d / 2;
		const m = Math.max(Math.max(Math.abs(x) - r, 0), Math.abs(z)) / dz;
		const y = h * Math.pow(1 - cl(m), 1.6) + releve * Math.pow(Math.abs(u) * Math.abs(v), 4) * 1.6 + releve * 0.25 * Math.pow(cl(m), 6);
		pos.push(x, y, z); uv.push(x * 0.5, z * 0.5 + y * 0.5);
	}
	for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1; idx.push(a, c, b, b, c, e);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return g;
};

// ================================================================ matières
const mats = () => ({
	dalle: matJeu("dd-dalle", dalles2("dd-dalle", ["#b8ac98", "#c4b8a2", "#a89c88", "#cfc3ad"], "#6a604e", 5), 6),
	terre: matJeu("dd-terre", dalles2("dd-terre", ["#9a8a72", "#a89880", "#8c7c66"], "#5a4c3a", 3, 512, 0.1, 0.6), 10, {rug: 1}),
	pierre: matJeu("dd-pierre", pierre2("dd-pierre", ["#9a968c", "#a8a498", "#8a867c", "#b4b0a4"], "#4a463e", 5), 3),
	tuile: matJeu("dd-tuile", tuiles("dd-tuile", "#4a5a6e", 8), 3, {double: true, rug: 0.7}),
	tuileT: matJeu("dd-tuileT", tuiles("dd-tuileT", "#2e3a4a", 8), 3, {double: true, rug: 0.6}),
	boisF: matJeu("dd-boisF", bois2("dd-boisF", "#4a2e1c", 6), 2, {rug: 0.8}),
	boisC: matJeu("dd-boisC", bois2("dd-boisC", "#8a5a34", 5), 2, {rug: 0.75}),
	blanc: matJeu("dd-blanc", enduit("dd-blanc", "#efe8da"), 4),
	rouge: matUni("#b8261e", 0.55), rougeF: matUni("#7a1a14", 0.6), noir: matUni("#1e1a18", 0.6), or: matUni("#d8a83a", 0.35, 0.6),
	papier: matUni("#f4ecd8", 0.9), treillis: matUni("#3a2414", 0.8), vitreJ: matLumi("#ffcf8a", 1.15), vitre: matUni("#46586a", 0.3, 0.2),
});
type Mats = ReturnType<typeof mats>;

/** Façade à treillis de bois (rez des maisons) : lattes verticales serrées devant un fond sombre. */
const treillis = (l: Lot, M: Mats, p: V3, ry: number, w: number, h: number) => {
	const c = Math.cos(ry), s = Math.sin(ry), at = (x: number, y: number, z: number): V3 => [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c];
	l.add(M.noir, boite(w, h, 0.1), at(0, h / 2, 0), [0, ry, 0]);
	for (let x = -w / 2 + 0.15; x < w / 2; x += 0.32) l.add(M.treillis, boite(0.12, h, 0.14), at(x, h / 2, 0.08), [0, ry, 0]);
	l.add(M.treillis, boite(w, 0.16, 0.2), at(0, h - 0.08, 0.1), [0, ry, 0]);
};
type Maison = {x: number; z: number; ry: number; w: number; d: number; h1: number; h2: number; seed: number; vitre?: boolean};
/** Maison de bois : rez à treillis et porte, auvent de tuiles, étage blanc à poutres sombres et fenêtres, toit courbe. Façade = +z local. */
const ajouteMaison = (l: Lot, M: Mats, m: Maison) => {
	const c = Math.cos(m.ry), s = Math.sin(m.ry), at = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R: V3 = [0, m.ry, 0], {w, d, h1, h2} = m, r = alea(m.seed);
	l.add(M.boisF, boite(w, h1, d), at(0, h1 / 2, 0), R);
	treillis(l, M, at(-w * 0.18, 0, d / 2 + 0.02), m.ry, w * 0.55, h1 * 0.8);
	l.add(M.papier, boite(w * 0.24, h1 * 0.78, 0.1), at(w * 0.3, h1 * 0.39, d / 2 + 0.03), R); // porte de papier
	l.add(M.treillis, boite(0.12, h1 * 0.78, 0.16), at(w * 0.3, h1 * 0.39, d / 2 + 0.08), R);
	l.add(M.blanc, boite(w, h2, d), at(0, h1 + h2 / 2, 0), R);
	for (const x of [-w / 2 + 0.15, w / 2 - 0.15]) l.add(M.boisF, boite(0.3, h2, 0.3), at(x, h1 + h2 / 2, d / 2 + 0.02), R);
	l.add(M.boisF, boite(w + 0.2, 0.3, 0.3), at(0, h1 + 0.15, d / 2 + 0.05), R); l.add(M.boisF, boite(w + 0.2, 0.3, 0.3), at(0, h1 + h2 - 0.15, d / 2 + 0.05), R);
	const nf = Math.max(1, Math.floor(w / 3.2));
	for (let i = 0; i < nf; i++) {const x = -w / 2 + ((i + 0.5) * w) / nf; l.add(r() < 0.4 || m.vitre ? M.vitreJ : M.papier, boite(1.5, 1.1, 0.08), at(x, h1 + h2 * 0.55, d / 2 + 0.03), R);
		for (const dx of [-0.38, 0, 0.38]) l.add(M.treillis, boite(0.07, 1.1, 0.1), at(x + dx, h1 + h2 * 0.55, d / 2 + 0.06), R);}
	// auvent entre les étages (pan de tuiles incliné) et toit courbe
	l.add(M.tuile, boite(w + 0.8, 0.18, 1.6), at(0, h1 + 0.25, d / 2 + 0.6), [rad(22), m.ry, 0]);
	l.add(M.tuile, toitCourbe(w + 2.0, d + 2.0, 2.6 + d * 0.12, 0.7, 16), at(0, h1 + h2, 0), R);
};

// ================================================================ temple
const Temple: React.FC<{M: Mats}> = ({M}) => {
	const lots = useMemo(() => {
		const l = new Lot(), [tx, , tz] = DD.village.temple;
		// plateforme de pierre et marches devant (vers +z)
		l.add(M.pierre, boite(24, 1.6, 15), [tx, 0.8, tz]);
		for (let k = 0; k < 4; k++) l.add(M.pierre, boite(8, 0.4, 0.9), [tx, 0.2 + k * 0.4 - 0.4 + 0.4, tz + 7.5 + (3 - k) * 0.9 - 0.45]);
		// salle : murs blancs, piliers rouges, poutres rouges, portes à treillis
		const y0 = 1.6;
		l.add(M.blanc, boite(18, 6.6, 10), [tx, y0 + 3.3, tz]);
		for (const x of [-8.6, -5.2, -1.8, 1.8, 5.2, 8.6]) l.add(M.rouge, cylindre(0.38, 0.42, 6.8, 12), [tx + x, y0 + 3.4, tz + 5.4]);
		for (const x of [-8.6, 8.6]) for (const z of [-4.6, 0]) l.add(M.rouge, cylindre(0.38, 0.42, 6.8, 12), [tx + x, y0 + 3.4, tz + z]);
		l.add(M.rouge, boite(19, 0.6, 0.6), [tx, y0 + 6.5, tz + 5.4]); l.add(M.rougeF, boite(19, 0.35, 0.5), [tx, y0 + 5.5, tz + 5.4]);
		l.add(M.boisF, boite(19.6, 0.5, 11.6), [tx, y0 + 7.0, tz]);
		for (const x of [-3.5, 0, 3.5]) treillis(l, M, [tx + x, y0, tz + 5.02], 0, 3.2, 5.4);
		l.add(M.or, boite(2.4, 1.0, 0.12), [tx, y0 + 6.0, tz + 5.75]); // plaque du temple
		// toit bas (grand), étage, toit haut ; faîtages d'or
		l.add(M.tuileT, toitCourbe(25, 17, 5.2, 1.3, 30), [tx, y0 + 7.2, tz]);
		l.add(M.blanc, boite(9, 3.0, 5.5), [tx, y0 + 11.6, tz]);
		for (const x of [-4.3, 4.3]) l.add(M.rouge, boite(0.5, 3.0, 0.5), [tx + x, y0 + 11.6, tz + 2.8]);
		l.add(M.tuileT, toitCourbe(13.5, 9.5, 4.2, 1.0, 24), [tx, y0 + 13.1, tz]);
		l.add(M.or, boite(4.2, 0.35, 0.35), [tx, y0 + 17.3, tz]);
		for (const k of [-1, 1]) l.add(M.or, cylindre(0.1, 0.32, 1.2, 8), [tx + k * 2.2, y0 + 17.8, tz]);
		return l.fusion();
	}, [M]);
	const [tx, , tz] = DD.village.temple;
	return (<group>
		<Maillages lot={lots} />
		{/* lanternes de pierre devant les marches */}
		{[-6.5, 6.5].map((x) => <LanternePierre key={x} p={[tx + x, 0, tz + 10.5]} />)}
		{/* gong-cloche suspendue sous l'auvent */}
		<mesh material={M.or} position={[tx, 1.6 + 5.0, tz + 5.9]}><sphereGeometry args={[0.38, 12, 8]} /></mesh>
	</group>);
};
const LanternePierre: React.FC<{p: V3; allume?: number}> = ({p, allume = 0.6}) => {
	const pierre = matUni("#9a968c", 0.9);
	return (<group position={p}>
		<mesh geometry={boite(1.3, 0.4, 1.3)} material={pierre} position={[0, 0.2, 0]} castShadow />
		<mesh geometry={cylindre(0.25, 0.3, 2.0, 8)} material={pierre} position={[0, 1.4, 0]} castShadow />
		<mesh geometry={boite(1.1, 0.25, 1.1)} material={pierre} position={[0, 2.5, 0]} />
		<mesh geometry={boite(0.8, 0.8, 0.8)} material={matLumi("#ffcf8a", 0.7 + allume)} position={[0, 3.0, 0]} />
		<mesh material={pierre} position={[0, 3.75, 0]} castShadow><coneGeometry args={[1.05, 0.9, 4]} /></mesh>
		<mesh material={pierre} position={[0, 4.35, 0]}><sphereGeometry args={[0.2, 8, 6]} /></mesh>
	</group>);
};

// ================================================================ échoppe de ramen
const texNoren = () => toile("dd-noren", 1024, 256, (g) => {
	g.fillStyle = "#b8201c"; g.fillRect(0, 0, 1024, 256);
	g.fillStyle = "#f4ecd8"; g.font = `900 150px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RAMEN", 512, 136);
	g.fillStyle = "rgba(0,0,0,0.25)"; for (const x of [205, 410, 614, 819]) g.fillRect(x - 3, 0, 6, 256); // fentes des pans
});
const texLampion = () => toile("dd-lampion", 256, 256, (g) => {
	g.fillStyle = "#e83a22"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#1a1210"; g.fillRect(0, 0, 256, 26); g.fillRect(0, 230, 256, 26);
	g.fillStyle = "#1a1210"; g.font = `900 64px ${POLICE}`; g.textAlign = "center"; g.fillText("麺", 128, 150);
	g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; for (let y = 40; y < 230; y += 18) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();}
});
/** Échoppe de ramen (comptoir face à +x local ; origine = milieu du comptoir au sol) : comptoir, auvent sur poteaux, rideau rouge
 *  « RAMEN » à pans, lampion rouge allumé, grande marmite fumante, tabourets. */
const Echoppe: React.FC<{p: V3; t: number; M: Mats; lumiere?: number}> = ({p, t, M, lumiere = 1}) => {
	const noren = useMemo(() => new THREE.MeshStandardMaterial({map: texNoren(), roughness: 0.9, side: THREE.DoubleSide}), []);
	const lampion = useMemo(() => new THREE.MeshStandardMaterial({map: texLampion(), roughness: 0.8, emissive: "#ff6a3a", emissiveIntensity: 0.6 * lumiere}), [lumiere]);
	const lots = useMemo(() => {
		const l = new Lot();
		l.box(M.boisC, [0, 1.2, 0], [1.4, 2.4, 6.4]); l.box(M.boisF, [0.15, 2.5, 0], [1.9, 0.2, 6.8]); // comptoir
		for (const z of [-3.2, 3.2]) for (const x of [-2.6, 0.9]) l.box(M.boisF, [x, 3.1, z], [0.25, 6.2, 0.25]);
		l.add(M.tuile, toitCourbe(5.4, 8.2, 1.4, 0.4, 12), [-0.9, 6.2, 0]);
		l.box(M.boisC, [-2.6, 1.6, 0], [0.8, 3.2, 6.2]); // étagère du fond
		for (let k = 0; k < 6; k++) l.box(matUni(["#f4f0e6", "#c8a060", "#e8d8b8"][k % 3], 0.5), [-2.5, 3.4 + (k % 2) * 0.6, -2.4 + k * 0.95], [0.5, 0.45, 0.5]);
		for (const z of [-2, 0, 2]) {l.add(M.boisF, cylindre(0.55, 0.55, 0.2, 12), [1.6, 1.6, z]); l.add(M.noir, cylindre(0.09, 0.09, 1.5, 6), [1.6, 0.75, z]);}
		return l.fusion();
	}, [M]);
	const vap = Array.from({length: 4}, (_, k) => {const u = ((t * 0.3 + k / 4) % 1); return {y: 3.4 + u * 2.6, o: 0.3 * Math.sin(u * Math.PI), x: Math.sin(t + k) * 0.2};});
	return (<group position={p}>
		<Maillages lot={lots} />
		<mesh material={noren} position={[1.05, 5.45, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6.8, 1.6]} /></mesh>
		<mesh material={lampion} position={[1.1, 4.7, -3.0]} scale={[0.55, 0.75, 0.55]}><sphereGeometry args={[1, 16, 12]} /></mesh>
		{/* marmite fumante derrière le comptoir */}
		<mesh geometry={cylindre(0.9, 0.85, 1.1, 16)} material={matUni("#8a8e94", 0.35, 0.7)} position={[-1.1, 3.05, 1.6]} castShadow />
		{vap.map((v, i) => <mesh key={i} position={[-1.1 + v.x, v.y, 1.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.9, 1.4]} /><meshBasicMaterial color="#ffffff" transparent opacity={v.o} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
		<BolRamen s={0.55} vapeur={t} baguettes />
		<group position={[0.3, 2.6, -1.4]}><BolRamen s={0.5} baguettes={false} /></group>
		<Point p={[1.4, 4.4, -3.0]} c="#ff8a4a" i={14 * lumiere} portee={9} />
	</group>);
};

// ================================================================ portique, lanternes, pins, horloge
const Portique: React.FC<{p: V3; M: Mats}> = ({p, M}) => (<group position={p}>
	{[-5, 5].map((x) => <mesh key={x} geometry={cylindre(0.45, 0.55, 9.6, 12)} material={M.rouge} position={[x, 4.8, 0]} castShadow />)}
	<mesh geometry={boite(12.4, 0.6, 0.7)} material={M.rouge} position={[0, 7.6, 0]} castShadow />
	<mesh geometry={toitCourbe(14.6, 1.4, 0.2, 0.9, 12)} material={M.noir} position={[0, 9.6, 0]} castShadow />
	<mesh geometry={boite(14, 0.5, 1.1)} material={M.noir} position={[0, 9.55, 0]} />
	<mesh geometry={boite(1.6, 1.8, 0.3)} material={M.noir} position={[0, 8.6, 0]} />
	<mesh geometry={boite(1.3, 1.5, 0.32)} material={M.or} position={[0, 8.6, 0]} />
</group>);
/** Guirlande de lanternes en papier entre deux points (hauteur des attaches ~7), creux au milieu ; `allume` 0…1. */
const Guirlande: React.FC<{a: V3; b: V3; n?: number; allume: number; seed?: number}> = ({a, b, n = 9, allume, seed = 1}) => {
	const pts = useMemo(() => Array.from({length: n}, (_, i) => {const u = (i + 0.5) / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.2 - 0.45, a[2] + (b[2] - a[2]) * u] as V3;}), [a.join(), b.join(), n]);
	const fil = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 13}, (_, i) => {const u = i / 12; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.2, a[2] + (b[2] - a[2]) * u);})), 24, 0.03, 4), [a.join(), b.join()]);
	const r = alea(seed);
	return (<group>
		<mesh geometry={fil} material={matUni("#1a1210", 0.8)} />
		{pts.map((p, i) => {const c = r() < 0.5 ? "#e83a22" : "#f4e8cc"; return <mesh key={i} position={p} scale={[0.36, 0.48, 0.36]} material={allume > 0.05 ? matLumi(c, 0.5 + 0.9 * allume) : matUni(c, 0.8)}><sphereGeometry args={[1, 10, 8]} /></mesh>;})}
	</group>);
};
const Pin: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	<mesh geometry={cylindre(0.35, 0.5, 4, 7)} material={matUni("#4a3020", 0.9)} position={[0, 2, 0]} castShadow />
	{[0, 1, 2].map((k) => <mesh key={k} position={[0, 4 + k * 2.1, 0]} castShadow><coneGeometry args={[3.2 - k * 0.8, 3.2, 7]} /><meshStandardMaterial color={["#2a4a2a", "#335a32", "#3d6a3a"][k]} roughness={1} flatShading /></mesh>)}
</group>);
/** Horloge de la place sur son poteau (`Cadran` de LieuxCadeauVide, plus petit), `heure` en heures décimales. */
const HorlogePlace: React.FC<{heure: number}> = ({heure}) => {
	const [x, y, z] = DD.village.horloge;
	return (<group>
		<mesh geometry={cylindre(0.22, 0.28, y + 0.4, 10)} material={matUni("#2a2a2e", 0.4, 0.6)} position={[x, (y + 0.4) / 2, z - 0.6]} castShadow />
		<group position={[x, y, z]}><Cadran heure={heure} r={1.6} lum={0.9} lumiere={0} /></group>
	</group>);
};

// ================================================================ le village
export type PropsVillageDD = {t: number; vaisseau?: boolean; vaisseauY?: number; rampe?: number; poussee?: number; banderole?: boolean; table?: boolean; heure?: number;
	porte?: number; lanternes?: number; orage?: number; apparition?: number};
export const VillageDD: React.FC<PropsVillageDD> = ({t, vaisseau = true, vaisseauY = 0, rampe = 1, poussee = 0, banderole = true, table = true, heure = 8.7, porte = 0, lanternes = 0, orage = 0, apparition = 0}) => {
	const M = useMemo(mats, []);
	const V = DD.village;
	const lots = useMemo(() => {
		const l = new Lot(), r = alea(52);
		// rangées de maisons : ouest (façade +x), est (façade −x, la ruelle z 4 → 12 reste libre), fond derrière le temple
		const ouest: Maison[] = [], est: Maison[] = [];
		for (let z = -22; z <= 22; z += 8.8) ouest.push({x: -27, z, ry: Math.PI / 2, w: 8.4, d: 8, h1: 4.4, h2: 3.6 + r() * 0.8, seed: 10 + z});
		for (const z of [-21, -12, -3, 17, 25]) est.push({x: 27, z, ry: -Math.PI / 2, w: z === -12 ? 8.6 : 8.4, d: 8, h1: 4.4, h2: 3.6 + r() * 0.8, seed: 40 + z, vitre: z === -12});
		for (const m of [...ouest, ...est]) ajouteMaison(l, M, m);
		// ruelle est : maisons des deux côtés (façades vers la ruelle)
		for (let x = 36; x < 82; x += 9.2) {ajouteMaison(l, M, {x, z: 8 - 3.5 - 4.2, ry: 0, w: 8.6, d: 8, h1: 4.2, h2: 3.4 + r(), seed: 90 + x}); ajouteMaison(l, M, {x: x + 3, z: 8 + 3.5 + 4.2, ry: Math.PI, w: 8.6, d: 8, h1: 4.2, h2: 3.4 + r(), seed: 120 + x});}
		// au-delà du portique : rue qui part vers le sud, maisons
		for (let z = 34; z < 90; z += 9) {ajouteMaison(l, M, {x: -10, z, ry: Math.PI / 2, w: 8.4, d: 8, h1: 4.2, h2: 3.6, seed: 200 + z}); ajouteMaison(l, M, {x: 10, z, ry: -Math.PI / 2, w: 8.4, d: 8, h1: 4.2, h2: 3.6, seed: 230 + z});}
		// côtés du temple : murets de pierre et toits
		for (const x of [-17, 17]) {l.add(M.pierre, boite(10, 2.4, 1.2), [x, 1.2, -29]); l.add(M.tuile, boite(10.6, 0.3, 1.8), [x, 2.55, -29], [0, 0, 0]);}
		// maisons derrière (bord du monde caché) et colline boisée
		for (let x = -60; x <= 60; x += 10) ajouteMaison(l, M, {x, z: -62 - r() * 6, ry: 0, w: 9, d: 8, h1: 4.4, h2: 3.6, seed: 300 + x});
		// sols : place dallée, rues en terre battue
		l.add(M.dalle, boite(2 * V.demiX + 2, 0.2, 52), [0, -0.1, -1]);
		l.add(M.terre, boite(260, 0.18, 260), [0, -0.12, 0]);
		return l.fusion();
	}, [M]);
	// maison du grand-père : porte coulissante (vers −z), plaque, rideau vert court, bonsaï
	const P = V.porte, ouv = cl(porte) * 2.6;
	const pins = useMemo(() => {const r = alea(7); return Array.from({length: 22}, (_, i) => ({p: [-70 + i * 6.8 + r() * 3, 0, -48 - r() * 10] as V3, s: 1.1 + r() * 0.7}));}, []);
	const nOrage = cl(orage);
	return (
		<group>
			<Maillages lot={lots} />
			<Temple M={M} />
			<Portique p={[0, 0, V.zPortique]} M={M} />
			<Echoppe p={V.ramen} t={t} M={M} lumiere={0.6 + lanternes} />
			<HorlogePlace heure={heure} />
			{/* porte de la maison du grand-père (façade x = 22,9 vers −x) */}
			<group position={[P[0], 0, P[2]]}>
				<mesh geometry={boite(0.12, 3.6, 2.6)} material={M.papier} position={[-0.05, 1.8, -ouv]} castShadow />
				{[-0.9, 0, 0.9].map((dz) => <mesh key={dz} geometry={boite(0.16, 3.6, 0.1)} material={M.treillis} position={[-0.12, 1.8, -ouv + dz]} />)}
				<mesh geometry={boite(0.02, 3.5, 2.5)} material={matLumi("#ffcf8a", 0.9 * cl(porte * 3))} position={[0.08, 1.8, 0]} />
				<mesh material={matUni("#2f7a3a", 0.85, 0, 0, true)} position={[-0.25, 4.0, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.0, 0.9]} /></mesh>
				<mesh geometry={boite(0.1, 0.9, 0.5)} material={M.boisC} position={[-0.1, 2.6, 1.8]} />
				<group position={[-0.9, 0, 2.2]}><mesh geometry={cylindre(0.4, 0.3, 0.6, 10)} material={matUni("#6a4a3a", 0.7)} position={[0, 0.3, 0]} /><mesh position={[0, 1.0, 0]} scale={[0.7, 0.4, 0.7]}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#2f5a2a" flatShading /></mesh></group>
			</group>
			{/* guirlandes de lanternes au-dessus de la place */}
			<Guirlande a={[-22.5, 7.6, -18]} b={[22.5, 7.6, -16]} allume={lanternes} seed={1} n={12} />
			<Guirlande a={[-22.5, 9.4, 21]} b={[22.5, 9.4, 22]} allume={lanternes} seed={2} n={12} />
			<Guirlande a={[22.5, 7.4, 4]} b={[22.5, 7.4, 12]} allume={lanternes} seed={3} n={4} />
			{Array.from({length: 6}, (_, i) => <Guirlande key={i} a={[24 + i * 9, 7.2, 4.6]} b={[28 + i * 9, 7.2, 11.4]} allume={lanternes} seed={10 + i} n={4} />)}
			{pins.map((q, i) => <Pin key={i} p={q.p} s={q.s} />)}
			{[[-20, -26], [20, -26], [-19, 22.5], [19, 22.5]].map(([x, z], i) => <Pin key={"p" + i} p={[x, 0, z]} s={0.75} />)}
			{/* vaisseau des Avengers (nez vers le temple), banderole au-dessus de la file, table des auditions */}
			{vaisseau && <group position={[V.vaisseau[0], vaisseauY, V.vaisseau[2]]} rotation={[0, Math.PI, 0]}><Vaisseau t={t} rampe={rampe} poussee={poussee} trains={vaisseauY > 3 ? 0.4 : 1} /></group>}
			{banderole && <group position={V.banderole}><Banderole t={t} larg={11} /></group>}
			{table && <TableAudition p={V.table} />}
			{/* lointain : mont enneigé, collines, nuages (verts et sombres sous l'orage) */}
			<mesh position={[30, -6, -430]} castShadow={false}><coneGeometry args={[190, 170, 9]} /><meshStandardMaterial color={nOrage > 0.5 ? "#2a4a3a" : "#5a6a8a"} roughness={1} flatShading /></mesh>
			<mesh position={[30, 113, -430]}><coneGeometry args={[66, 59, 9]} /><meshStandardMaterial color="#f2f4f8" roughness={1} flatShading /></mesh>
			<Collines centre={[0, -1, 0]} r0={120} r1={600} haut={40} seed={11} couleurs={["#3a6a3a", "#4a7a42", "#2f5a32", "#5a8a4a"]} />
			<Nuages centre={[0, 90, -180]} n={9} etendue={[420, 140]} seed={31} taille={1.6} couleur={nOrage > 0.3 ? "#3a5a40" : "#ffffff"} ombre={nOrage > 0.3 ? "#0a2a10" : "#c8d4f0"} />
			{nOrage > 0.05 && <Nuages centre={[0, 70, -90]} n={12} etendue={[300, 120]} seed={33} taille={1.9} couleur="#2a4a30" ombre="#0e3a16" />}
			{nOrage > 0.05 && [0, 1, 2, 3].map((i) => {const per = 1.1 + i * 0.37, age = ((t + i * 0.53) % per); const x = [-70, 40, -20, 90][i], z = [-150, -170, -120, -200][i];
				return <EclairVert key={i} de={[x, 110, z]} vers={[x + 12, 8, z + 10]} age={age} seed={i * 7 + Math.floor((t + i * 0.53) / per)} w={0.9} lumiere={260 * nOrage} />;})}
			{apparition > 0.01 && <group position={V.ciel}><ApparitionFatalis k={apparition} taille={150} /></group>}
			{lanternes > 0.05 && <Point p={[0, 6, 0]} c="#ffb070" i={40 * lanternes} portee={30} />}
		</group>
	);
};
/** Table des auditions : table pliante, nappe bleue, pancarte « AUDITIONS », feuilles et stylo. Origine au sol, la table regarde −x. */
const texPancarte = () => toile("dd-pancarte", 512, 160, (g) => {g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#c81e24"; g.fillRect(0, 0, 512, 22); g.fillStyle = "#1c2a5c"; g.font = `900 78px ${POLICE}`; g.textAlign = "center"; g.fillText("AUDITIONS", 256, 118);});
const TableAudition: React.FC<{p: V3}> = ({p}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texPancarte(), roughness: 0.7, side: THREE.DoubleSide}), []);
	return (<group position={p} rotation={[0, -Math.PI / 2, 0]}>
		<mesh geometry={boite(4.4, 0.14, 1.8)} material={matUni("#1c2a5c", 0.8)} position={[0, 2.3, 0]} castShadow receiveShadow />
		<mesh geometry={boite(4.4, 1.6, 0.04)} material={matUni("#1c2a5c", 0.8)} position={[0, 1.5, 0.9]} />
		{[[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]].map(([x, z], i) => <mesh key={i} geometry={boite(0.1, 2.3, 0.1)} material={matUni("#8a8e94", 0.4, 0.6)} position={[x, 1.15, z]} />)}
		<mesh material={m} position={[0, 3.15, 0.6]} rotation={[rad(-10), 0, 0]}><planeGeometry args={[2.4, 0.75]} /></mesh>
		{[-1.2, -0.4, 1.3].map((x, i) => <mesh key={i} geometry={boite(0.6, 0.02, 0.8)} material={matUni("#f8f6f0", 0.9)} position={[x, 2.38, -0.1]} rotation={[0, i * 0.2, 0]} />)}
	</group>);
};

// ================================================================ la maison (salon + cuisine)
const texTatami = () => toile("dd-tatami", 512, 512, (g) => {
	g.fillStyle = "#c8c088"; g.fillRect(0, 0, 512, 512);
	g.strokeStyle = "rgba(90,80,40,0.25)"; g.lineWidth = 2; for (let y = 0; y < 512; y += 6) {g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();}
	g.fillStyle = "#2a3a2a"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 249, 512, 14); g.fillRect(0, 0, 14, 512); // bords noirs des tatamis
}, [1 / 4, 1 / 4]);
const texShoji = (soir: boolean) => toile(`dd-shoji-${soir}`, 256, 256, (g) => {
	g.fillStyle = soir ? "#4a5a8a" : "#f4f0e4"; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "#3a2414"; g.lineWidth = 7; for (let x = 0; x <= 256; x += 64) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();} for (let y = 0; y <= 256; y += 85) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();}
});
const Chaise: React.FC<{p: V3; ry: number; cape?: boolean; M: Mats}> = ({p, ry, cape, M}) => (<group position={p} rotation={[0, ry, 0]}>
	<mesh geometry={boite(1.7, 0.18, 1.6)} material={M.boisC} position={[0, 1.42, 0]} castShadow receiveShadow />
	{[[-0.72, -0.68], [0.72, -0.68], [-0.72, 0.68], [0.72, 0.68]].map(([x, z], i) => <mesh key={i} geometry={boite(0.16, 1.42, 0.16)} material={M.boisF} position={[x, 0.71, z]} castShadow />)}
	{/* dossier à l'arrière (+z local : la personne assise regarde −z) */}
	{[-0.72, 0.72].map((x) => <mesh key={x} geometry={boite(0.16, 2.2, 0.16)} material={M.boisF} position={[x, 2.5, 0.72]} castShadow />)}
	<mesh geometry={boite(1.6, 0.7, 0.12)} material={M.boisC} position={[0, 3.2, 0.72]} castShadow />
	{cape && <CapeSurChaise />}
</group>);
/** La cape verte de Fatalis posée sur le dossier d'une chaise (repère de la chaise : dossier à z +0,72, haut à 3,55) : tissu plié par-
 *  dessus le dossier, qui retombe derrière jusqu'au sol et un peu devant, capuche qui pend. */
const CapeSurChaise: React.FC = () => {
	const geo = useMemo(() => {
		const nx = 18, ny = 30, pos: number[] = [], idx: number[] = [];
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const u = (i / nx) * 2 - 1, s = j / ny; // s : 0 = devant (bout qui pend devant), 1 = bas derrière
			const L = 5.4, d = s * L, avant = 0.7;
			let y: number, z: number;
			if (d < avant) {y = 3.55 - (avant - d) * 1.2; z = 0.58;} else if (d < avant + 0.45) {const a = (d - avant) / 0.45 * Math.PI; y = 3.55 + Math.sin(a) * 0.12; z = 0.6 + (1 - Math.cos(a)) * 0.14;} else {y = 3.55 - (d - avant - 0.45); z = 0.9 + (d - avant - 0.45) * 0.12;}
			const x = u * (0.95 + 0.25 * cl((3.55 - y) / 3.5)) + Math.sin(u * 6 + s * 3) * 0.03;
			pos.push(x, Math.max(0.02, y), z + Math.sin(u * 7) * 0.05 * cl(s * 2));
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, []);
	return <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#245030" roughness={0.9} side={THREE.DoubleSide} /></mesh>;
};
export type PropsMaisonDD = {t: number; tele?: number; ecran?: "info" | "fatalis"; calendrier?: number; capeChaise?: boolean; ramen?: boolean; soir?: boolean};
export const MaisonDD: React.FC<PropsMaisonDD> = ({t, tele = 1, ecran = "info", calendrier = 1, capeChaise = false, ramen = false, soir = true}) => {
	const M = useMemo(mats, []);
	const S = DD.maison, {X, Z, H} = S;
	const tatami = useMemo(() => new THREE.MeshStandardMaterial({map: texTatami(), roughness: 0.95}), []);
	const shoji = useMemo(() => new THREE.MeshBasicMaterial({map: texShoji(soir), toneMapped: false, color: soir ? "#9aa8d8" : "#ffffff"}), [soir]);
	const lots = useMemo(() => {
		const l = new Lot(), env = new Lot();
		const mur = matJeu("dd-mur-in", enduit("dd-mur-in", "#e8dcc4"), 4), plancher = matJeu("dd-plancher", bois2("dd-plancher", "#8a6440", 8, 512, false), 3, {rug: 0.6});
		env.add(mur, boite(2 * X, H, 0.4), [0, H / 2, -Z - 0.2]); env.add(mur, boite(2 * X, H, 0.4), [0, H / 2, Z + 0.2]);
		env.add(mur, boite(0.4, H, 2 * Z), [-X - 0.2, H / 2, 0]); env.add(mur, boite(0.4, H, 2 * Z), [X + 0.2, H / 2, 0]);
		env.add(M.boisC, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		env.add(plancher, boite(X, 0.2, 2 * Z), [X / 2, -0.1, 0]);
		for (let x = -X + 2; x < X; x += 4) env.box(M.boisF, [x, H - 0.3, 0], [0.4, 0.6, 2 * Z]);
		for (const x of [-X + 0.2, 0, X - 0.2]) for (const z of [-Z + 0.2, Z - 0.2]) env.box(M.boisF, [x, H / 2, z], [0.4, H, 0.4]);
		env.box(M.boisF, [0, 0.4, -Z + 0.05], [2 * X, 0.8, 0.12]); env.box(M.boisF, [0, 6.4, -Z + 0.05], [2 * X, 0.3, 0.12]);
		// marche entre salon (tatamis surélevés de 0,15) et cuisine ; cloison basse à demi
		env.box(M.boisF, [0, 0.08, 0], [0.3, 0.16, 2 * Z]);
		l.box(M.boisF, [0, 5.6, -4.5], [0.3, 4.8, 5]);
		// salon : table basse, coussins, meuble à tiroirs bas sous le calendrier
		const [tbx, , tbz] = S.tableBasse;
		l.add(M.boisC, cylindre(1.6, 1.6, 0.18, 20), [tbx, 1.0, tbz]); for (let k = 0; k < 4; k++) {const a = k * Math.PI / 2 + 0.6; l.box(M.boisF, [tbx + Math.cos(a) * 1.1, 0.5, tbz + Math.sin(a) * 1.1], [0.18, 1.0, 0.18]);}
		for (const p of [S.coussinGP, S.coussinRiku]) l.box(matUni("#8a2a3a", 0.9), [p[0], 0.28, p[2]], [1.6, 0.26, 1.6]);
		l.box(M.boisF, [-X + 0.7, 1.2, 3.5], [1.2, 2.4, 4]);
		// cuisine : plan de travail, réchaud, étagères, table, buffet
		l.box(M.boisC, [5.5, 1.3, -Z + 0.8], [8.5, 2.6, 1.5]); l.box(matUni("#d8d4cc", 0.4), [5.5, 2.65, -Z + 0.8], [8.6, 0.1, 1.6]);
		l.box(matUni("#2a2a2e", 0.4, 0.5), [S.rechaud[0], 2.75, S.rechaud[2]], [1.8, 0.2, 1.2]);
		for (const y of [5.0, 6.2]) l.box(M.boisC, [5.5, y, -Z + 0.4], [7.5, 0.14, 0.7]);
		for (let k = 0; k < 9; k++) l.box(matUni(["#f4f0e6", "#c84a3a", "#e8c870", "#4a6a8a"][k % 4], 0.5), [2.4 + k * 0.8, 5.35 + (k % 2) * 1.2, -Z + 0.45], [0.5, 0.55, 0.45]);
		const [tx, , tz] = S.table;
		l.box(M.boisC, [tx, S.hTable, tz], [4.2, 0.18, 3.2]); for (const [a, b] of [[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]]) l.box(M.boisF, [tx + a, S.hTable / 2, tz + b], [0.2, S.hTable, 0.2]);
		return {obj: l.fusion(), env: env.fusion()};
	}, [M]);
	const [tx, , tz] = S.table;
	return (<group>
		<Maillages lot={lots.env} ombre={false} />
		<Maillages lot={lots.obj} />
		<mesh material={tatami} position={[-X / 2, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[X, 2 * Z]} /></mesh>
		{/* fenêtres à shoji : salon (fond) et cuisine (fond), avec la lumière du dehors */}
		{[-6.5, 5.5].map((x) => <mesh key={x} material={shoji} position={[x, 4.4, -Z + 0.02]}><planeGeometry args={[3.4, 2.6]} /></mesh>)}
		<mesh material={shoji} position={[X - 0.02, 4.0, 2.5]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.0, 3.0]} /></mesh>
		{/* télé, photo de Victor sur le meuble (à droite de la télé), calendrier au mur */}
		<group position={S.tele}><Tele t={t} allumee={tele} ecran={ecran} lumiere={7} /></group>
		<group position={[S.photo[0], S.photo[1], S.photo[2]]}><PhotoVictor s={0.62} /></group>
		<mesh geometry={boite(1.2, 1.4, 1.3)} material={M.boisC} position={[-3.75, 0.7, -6.1]} castShadow />
		<group position={S.calendrier} rotation={[0, Math.PI / 2, 0]}><Calendrier k={calendrier} s={1.5} /></group>
		{/* chaises de la cuisine ; la cape de Fatalis sur la chaise côté +z */}
		<Chaise p={S.chaiseFatalis} ry={0} cape={capeChaise} M={M} />
		<Chaise p={S.chaiseFace} ry={Math.PI} M={M} />
		{ramen && <><group position={[tx, S.hTable + 0.09, tz + 0.9]}><BolRamen s={0.55} vapeur={t} /></group><group position={[tx + 1.4, S.hTable + 0.09, tz - 0.5]}><BolRamen s={0.5} vapeur={t + 1} baguettes={false} /></group></>}
		{/* marmite sur le réchaud */}
		<mesh geometry={cylindre(0.7, 0.65, 0.9, 14)} material={matUni("#8a8e94", 0.35, 0.7)} position={[S.rechaud[0], 3.3, S.rechaud[2]]} castShadow />
		{/* lampes de papier suspendues */}
		{[[-5, 6.4, -1], [5, 6.4, 0]].map(([x, y, z], i) => <group key={i}><mesh position={[x, y, z]} scale={[0.8, 0.6, 0.8]} material={matLumi("#ffe0a8", 1.3)}><sphereGeometry args={[1, 14, 10]} /></mesh>
			<mesh geometry={cylindre(0.02, 0.02, H - y, 4)} material={matUni("#1a1210")} position={[x, (H + y) / 2, z]} />
			<Point p={[x, y - 0.8, z]} c="#ffc888" i={soir ? 26 : 10} portee={15} ombre={i === 1} /></group>)}
		<Halo p={[-5, 6.4, -1]} c="#ffc888" s={3} o={0.2} />
		{!soir && <Point p={[0, 5, -Z + 2]} c="#dce8ff" i={30} portee={20} />}
	</group>);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const CIEL_BLEU: [number, string][] = [[0, "#2a6ad8"], [0.55, "#6aaef4"], [0.9, "#dce6f2"], [1, "#f4e4c8"]];
const CIEL_VERT: [number, string][] = [[0, "#03200a"], [0.55, "#14702a"], [0.9, "#6ae070"], [1, "#d0ffb0"]];
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export const ECL_DD = {
	/** Village de jour, ciel bleu, soleil doré du sud-ouest (vers la place), ombres bleutées claires ; débouchage frontal (visages lisibles). */
	jour: {amb: "jour", ciel: CIEL_BLEU, brume: ["#e0e4ea", 140, 640], hemi: ["#9ab8ff", "#b89068", 1.6], soleil: {c: "#ffd8a0", i: 4.0, dir: [-20, 22, 26], ombre: 45},
		face: face("#d4dcff", 4), ombreSoleil: true, etal: {expo: 1.2}} as P,
	/** Le soir devant la maison du grand-père (ligne 18) : heure dorée, lanternes allumées (prop `lanternes` 1). */
	soir: {amb: "crepuscule", ciel: [[0, "#1a2a6a"], [0.5, "#5a6ab0"], [0.85, "#e8a07a"], [1, "#ffcf8a"]], brume: ["#c89a8a", 120, 520], hemi: ["#8a96e0", "#7a5a48", 1.3],
		soleil: {c: "#ff9a52", i: 2.8, dir: [-30, 8, 14], ombre: 45}, cleAuto: false, cle: {c: "#ffcf9a", i: 3.2, az: 28, el: 16}, face: face("#dcd4ff", 4), ombreSoleil: true, etal: {expo: 1.18}} as P,
	/** Salon / cuisine le soir : lampes de papier chaudes, lueur verte de la télé (posée par le décor), pas de soleil. */
	maison: {amb: "bougies", ciel: "#140c08", brume: ["#2a1a10", 40, 140], hemi: ["#ffc888", "#3a2418", 0.6], soleil: {i: 0}, face: face("#ffc888", 0.6),
		etal: {expo: 1.3, sat: 0.02, ombres: ["#3a2418", 0.04], lumieres: ["#ffd8a0", 0.04], balance: "#fff2e4"}} as P,
};
/** Ciel bleu → vert (k = 0…1, quantifié au vingtième) : le matin du 18 (ligne 9) et le retour au bleu (ligne 17). Hémisphère et
 *  soleil verdissent, visages lisibles (débouchage frontal vert pâle). */
export const vertDD = (k0: number): P => {
	const k = Math.round(cl(k0) * 20) / 20;
	return {amb: "jour", ciel: CIEL_BLEU.map(([s, c], i) => [s, mixC(c, CIEL_VERT[i][1], k)] as [number, string]),
		brume: [mixC("#e0e4ea", "#4a8a52", k), 140 - 40 * k, 640 - 200 * k], hemi: [mixC("#9ab8ff", "#8ae89a", k), mixC("#b89068", "#2a4a2a", k), 1.6 - 0.2 * k],
		soleil: {c: mixC("#ffd8a0", "#c8ffb8", k), i: 4.0 - 1.4 * k, dir: [-20, 22, 26], ombre: 45},
		face: face(mixC("#d4dcff", "#d8ffd8", k), 4), ombreSoleil: true, etal: {expo: 1.2, ombres: ["#0a3a14", 0.06 * k], lumieres: ["#c8ffb0", 0.05 * k], sat: 0.08 * k}};
};

/** Registre (même forme que `LIEUX` de Decors4, sans le toucher) : `LIEUX_DD.ddVillage`, `LIEUX_DD.ddMaison`. */
export const LIEUX_DD = {
	ddVillage: {O: DD.village.O, Comp: VillageDD as React.FC<{t: number}>, ecl: ECL_DD.jour},
	ddMaison: {O: DD.maison.O, Comp: MaisonDD as React.FC<{t: number}>, ecl: ECL_DD.maison},
};
void nuance;
