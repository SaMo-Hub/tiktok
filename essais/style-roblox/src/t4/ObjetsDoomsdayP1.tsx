// Accessoires et objets de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026). Repères (comme AccessoiresDoomsday) : `extraTete` =
// centre de la tête (visage vers +z, rayon 0,6, hauteur 1,2). MESURÉ sur les gros plans de la fiche (20/12/2026, têtes `tete-*-1` à
// visageYeuxY ≈ −0,07) : centre des yeux y ≈ −0,08 à θ ≈ ±23° (x ±0,24), sourcils ≈ +0,06, bouche ≈ −0,385, bas du menton −0,6
// (la note « yeux +0,17 » du CLAUDE.md met une lueur sur les sourcils) ; `extraBuste` = haut des
// hanches (torse de y 0 à 2, devant à z +0,5) ; `extraMainD/G` et `objetD/G` = point de la paume (−y le long des doigts, +z devant
// quand le bras pend ; le bout du poing est à y −0,28) ; `extraPiedD/G` = semelle à y 0.
//
// Masques et pilosité = COQUES conformes à la tête : la même révolution que la tête de Perso4 (profil copié de `profilTete`, mêmes UV :
// u 0,5 = milieu du visage, u > 0,5 = gauche du personnage = droite de l'image ; v = hauteur), agrandie de 0,8 à 3,5 %, peinte sur une
// toile 1536 × 512 avec de la transparence (alphaTest) : rien ne flotte, rien ne traverse, tout est posé sur la peau.
//  - `MasqueSpidey {dechire}` (toile noire, grands yeux blancs cerclés ; `dechire` = trou déchiré sur l'œil gauche du personnage, qui
//    montre l'œil d'ado peint dessous), `MasquePanthere` (noir, lignes d'argent, yeux d'argent, oreilles pointues), `CasqueCap` (casque
//    bleu à « A » blanc et petites ailes), `MasqueWolverine` (capuche jaune, pointes noires, yeux blancs, favoris), `Pilosite {type}`
//    (`stark` : bouc en ancre et moustache fine ; `strange` : bouc plein, tempes grises ; `reed` : tempes grises), `TeteRoc` (la Chose :
//    arcade de roche, plaques du crâne, fentes peintes), `LueurYeux {k}` (lueur verte sur les deux yeux).
//  - `MasqueFatalisLeve {leve}` (le casque de Fatalis qui se soulève vers l'avant et le haut ; 0 = en place, 1 = dégagé du visage) et
//    `masqueFatalisMain()` (le casque tenu à la main, `objetD`).
//  - `BouclierCap {s, dos}` (bouclier rond : `cadre` "bras" = sur l'avant-bras gauche, "libre" = origine au centre, face vers +z),
//    `Griffes {sortie}` (trois lames qui sortent du poing), `Amulette` (l'Œil d'Agamotto, extraBuste), `GantsFeu`, `Embrase {k}` (rend
//    émissifs tous les matériaux d'un personnage en flammes), `Invisible {k}` (le personnage devient transparent, liseré bleuté).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {alea, nuance, toile, G} from "./Tex4";
import {MasqueFatalis} from "./AccessoiresDoomsday";
import {ADDITIF} from "./Archi4";
import {toileAraignee} from "./TenuesDoomsdayP1";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {Sprites, Spr} from "./FXDeuxiemeVie";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const uni = (c: string, rug = 0.7, metal = 0) => memoM(`ddp1-${c}-${rug}-${metal}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal}));
const POLICE = '"Outfit", "Arial Black", sans-serif';

// ================================================================ coques conformes à la tête
/** Profil de la tête de Perso4 (copie de `profilTete` : rayon 0,6, demi-hauteur 0,6, congé 0,3), mêmes UV. */
const profilTete = () => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.computeVertexNormals();
	return g;
};
const GEO_TETE = profilTete();
/** Toile d'une coque : 1536 × 512. `X(θ°)` = colonne de l'azimut (0 = milieu du visage, + = gauche du personnage = droite de l'image),
 *  `Y(y)` = ligne de la hauteur dans la tête (+0,6 en haut). */
export const CW = 1536, CH = 512;
export const X = (th: number) => CW / 2 + (th / 360) * CW;
export const Y = (y: number) => ((0.6 - y) / 1.2) * CH;
/** Coque peinte (transparence par alphaTest) : `s` = agrandissement (1,008 pour une peinture sur la peau, 1,03 pour un casque). */
const Coque: React.FC<{cle: string; peindre: (g: G) => void; s?: number; sy?: number; rug?: number; metal?: number; emissif?: number}> = ({cle, peindre, s = 1.01, sy, rug = 0.6, metal = 0, emissif = 0}) => {
	const m = memoM(`coque-${cle}-${rug}-${metal}-${emissif}`, () => {
		const map = toile(`coque-${cle}`, CW, CH, (g) => {g.clearRect(0, 0, CW, CH); peindre(g);});
		const mm = new THREE.MeshStandardMaterial({map, alphaTest: 0.5, roughness: rug, metalness: metal, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
		if (emissif) {mm.emissiveMap = map; mm.emissive.set("#ffffff"); mm.emissiveIntensity = emissif;}
		return mm;
	});
	return <mesh geometry={GEO_TETE} material={m} scale={[s, sy ?? s, s]} castShadow receiveShadow />;
};
/** Chemin fermé dans la toile (points en [θ°, y]). */
const chemin = (g: G, pts: [number, number][]) => {g.beginPath(); pts.forEach(([t, y], i) => (i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)))); g.closePath();};
/** Mèches de poils : traits fins dans la forme courante (clip), pour un bouc, une moustache, des tempes. */
const poils = (g: G, c: string, c2: string, seed: number, dir = 1.4) => {
	const r = alea(seed);
	g.save(); g.clip(); g.fillStyle = c; g.fillRect(0, 0, CW, CH);
	g.lineCap = "round";
	for (let i = 0; i < 900; i++) {const x = r() * CW, y = r() * CH, l = 6 + r() * 10; g.strokeStyle = r() < 0.5 ? c2 : nuance(c, 0.75); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y + l * dir * 0.5); g.stroke();}
	g.restore();
};

// ---------------------------------------------------------------- Spider-Man
const yeuxSpidey = (g: G, dechire: boolean) => {
	for (const s of [-1, 1] as const) {
		if (dechire && s === 1) continue;
		// goutte inclinée : pointe vers le nez en bas (θ 5°, y −0,2), bord haut qui monte droit vers le coin externe haut (θ 40°, y 0,16),
		// coin externe arrondi, bord bas presque droit qui revient à la pointe ; contour noir épais, blanc lisse
		const P = (t: number, y: number): [number, number] => [X(s * t), Y(y)];
		const trace = () => {
			g.beginPath(); g.moveTo(...P(5, -0.2));
			g.bezierCurveTo(...P(8, -0.02), ...P(22, 0.14), ...P(38, 0.17));
			g.bezierCurveTo(...P(47, 0.18), ...P(49, 0.04), ...P(43, -0.05));
			g.bezierCurveTo(...P(36, -0.15), ...P(18, -0.2), ...P(5, -0.2));
			g.closePath();
		};
		trace(); g.lineJoin = "round"; g.strokeStyle = "#0a0a0c"; g.lineWidth = 30; g.stroke();
		g.fillStyle = "#f6f8fc"; g.fill();
	}
};
/** Masque de Spider-Man (extraTete d'une tête au visage d'ado, `coiffure: "chauve"`). `dechire` : déchirure sur l'œil gauche du
 *  personnage (droite de l'image) — on voit la peau et l'œil dessous, bord effiloché. */
export const MasqueSpidey: React.FC<{dechire?: boolean}> = ({dechire = false}) => (
	<Coque cle={`spidey-${dechire}`} s={1.012} rug={0.5} peindre={(g) => {
		g.fillStyle = "#c81820"; g.fillRect(0, 0, CW, CH);
		const r = alea(31); for (let i = 0; i < 3000; i++) {g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; g.fillRect(r() * CW, r() * CH, 2, 2);}
		toileAraignee(g, X(0), Y(-0.12), 1300, 22, 16, 3.2, "#160608", 0.02);
		yeuxSpidey(g, dechire);
		if (dechire) {
			// trou déchiré autour de l'œil gauche du personnage (θ ≈ +23°, y −0,07), bord en dents
			const rr = alea(77), P: [number, number][] = [], CY = -0.06;
			for (let i = 0; i < 26; i++) {const a = (i / 26) * Math.PI * 2, k = 0.8 + rr() * 0.38; P.push([23 + Math.cos(a) * 22 * k, CY + Math.sin(a) * 0.16 * k]);}
			// liseré effiloché (rouge foncé, fils) un peu plus grand que le trou
			g.fillStyle = "#7a0a10"; chemin(g, P.map(([t, y]) => [23 + (t - 23) * 1.12, CY + (y - CY) * 1.12])); g.fill();
			g.strokeStyle = "#e8d8c8"; g.lineWidth = 2; for (let i = 0; i < 26; i += 2) {const [t, y] = P[i]; g.beginPath(); g.moveTo(X(t), Y(y)); g.lineTo(X(23 + (t - 23) * 1.2), Y(CY + (y - CY) * 1.2)); g.stroke();}
			g.globalCompositeOperation = "destination-out"; chemin(g, P); g.fill(); g.globalCompositeOperation = "source-over";
		}
	}} />
);

// ---------------------------------------------------------------- Black Panther
const OREILLE = (() => {const g = new THREE.ConeGeometry(0.16, 0.3, 4, 1); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.55); return g;})();
/** Masque de Black Panther (extraTete d'une tête `visageNu` noire) : coque noire tissée, lignes d'argent du nez au sommet, sourcils
 *  d'argent en V, yeux en amande d'argent pâle (légèrement lumineux), deux oreilles pointues. */
export const MasquePanthere: React.FC = () => (<group>
	<Coque cle="panthere" s={1.012} rug={0.42} metal={0.2} peindre={(g) => {
		g.fillStyle = "#141418"; g.fillRect(0, 0, CW, CH);
		g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2; for (let y = -CW; y < CH + CW; y += 16) {g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y + CW * 0.3); g.stroke();}
		g.strokeStyle = "#c8ccd8"; g.lineCap = "round"; g.lineJoin = "round";
		const L = (pts: [number, number][], w = 5) => {g.lineWidth = w; g.beginPath(); pts.forEach(([t, y], i) => (i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)))); g.stroke();};
		L([[0, -0.3], [0, 0.6]], 6); // arête du nez jusqu'au sommet
		for (const s of [-1, 1]) {
			L([[s * 3, 0.1], [s * 20, 0.16], [s * 46, 0.26]], 5); // sourcil
			L([[s * 6, 0.26], [s * 30, 0.5]], 4); L([[s * 4, -0.3], [s * 30, -0.34], [s * 70, -0.16]], 4); // joues
			L([[s * 50, -0.04], [s * 90, 0.2], [s * 140, 0.42]], 4);
		}
		g.strokeStyle = "#8a52e8"; L([[-14, -0.44], [0, -0.5], [14, -0.44]], 4);
		// yeux en amande d'argent pâle, coin externe relevé
		for (const s of [-1, 1]) {
			chemin(g, [[s * 8, -0.06], [s * 20, 0.04], [s * 38, 0.08], [s * 34, -0.02], [s * 18, -0.1]]);
			g.fillStyle = "#e8eef8"; g.fill(); g.strokeStyle = "#c8ccd8"; g.lineWidth = 4; g.stroke();
		}
	}} />
	{[-1, 1].map((s) => <mesh key={s} geometry={OREILLE} material={uni("#18181e", 0.45, 0.2)} position={[s * 0.36, 0.64, 0.04]} rotation={[rad(-8), 0, s * rad(-14)]} castShadow />)}
</group>);

// ---------------------------------------------------------------- Captain America : casque à « A » et ailes
const AILE = (() => {
	const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.06, 0.1); s.lineTo(-0.3, 0.2); s.lineTo(-0.24, 0.12); s.lineTo(-0.4, 0.13); s.lineTo(-0.3, 0.05); s.lineTo(-0.44, 0.04); s.lineTo(-0.26, -0.03); s.lineTo(0, -0.04); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1}); g.center(); return g;
})();
/** Bord bas du casque selon l'azimut : au-dessus des sourcils devant, descend sur les tempes et les oreilles, remonte à la nuque. */
const bordCasque = (th: number) => {const a = Math.abs(th); return a < 32 ? 0.17 : a < 60 ? 0.17 - (a - 32) / 28 * 0.47 : a < 130 ? -0.3 : -0.3 + (a - 130) / 50 * 0.12;};
export const CasqueCap: React.FC = () => (<group>
	<Coque cle="cap" s={1.035} sy={1.03} rug={0.4} metal={0.15} peindre={(g) => {
		g.beginPath(); g.moveTo(0, 0); for (let th = -180; th <= 180; th += 2) g.lineTo(X(th), Y(bordCasque(th))); g.lineTo(CW, 0); g.closePath();
		g.fillStyle = "#1f3a7a"; g.fill();
		g.save(); g.clip(); const r = alea(5); for (let i = 0; i < 2000; i++) {g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * CW, r() * CH, 3, 2);} g.restore();
		// bord bleu nuit + liseré clair
		g.strokeStyle = "#17306e"; g.lineWidth = 9; g.beginPath(); for (let th = -180; th <= 180; th += 2) (th === -180 ? g.moveTo(X(th), Y(bordCasque(th)) - 6) : g.lineTo(X(th), Y(bordCasque(th)) - 6)); g.stroke();
		// le « A » blanc au front
		g.fillStyle = "#f2f4f8"; g.font = `900 ${Math.round(0.22 / 1.2 * CH)}px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("A", X(0), Y(0.37));
		g.strokeStyle = "#0e1e48"; g.lineWidth = 3; g.strokeText("A", X(0), Y(0.37));
	}} />
	{[-1, 1].map((s) => <mesh key={s} geometry={AILE} material={uni("#f2f4f8", 0.45)} position={[s * 0.635, 0.12, -0.04]} rotation={[0, s * rad(90), 0]} scale={[s, 1, 1]} castShadow />)}
</group>);

// ---------------------------------------------------------------- Wolverine
const POINTE = (() => {
	const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.05, 0.4, -0.34, 0.78); s.quadraticCurveTo(0.08, 0.5, 0.28, 0.02); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1}); g.translate(0, 0, -0.025); return g;
})();
/** Bord bas de la capuche de Wolverine : descend jusque sous les yeux devant (le bas du visage reste nu), puis sur les joues. */
const bordWolv = (th: number) => {const a = Math.abs(th); return a < 12 ? -0.2 : a < 40 ? -0.2 - (a - 12) / 28 * 0.04 : a < 120 ? -0.24 - (a - 40) / 80 * 0.1 : -0.34;};
export const MasqueWolverine: React.FC = () => (<group>
	<Coque cle="wolverine" s={1.03} sy={1.025} rug={0.5} peindre={(g) => {
		g.beginPath(); g.moveTo(0, 0); for (let th = -180; th <= 180; th += 2) g.lineTo(X(th), Y(bordWolv(th))); g.lineTo(CW, 0); g.closePath();
		g.fillStyle = "#f0c020"; g.fill();
		// masques noirs des yeux qui montent en pointe vers le sommet et l'arrière
		for (const s of [-1, 1]) {
			chemin(g, [[s * 3, -0.14], [s * 3, 0.1], [s * 24, 0.44], [s * 62, 0.64], [s * 66, 0.36], [s * 50, 0.02], [s * 40, -0.12], [s * 26, -0.16]]);
			g.fillStyle = "#121418"; g.fill();
			// œil blanc fendu, coin externe relevé (air féroce)
			chemin(g, [[s * 9, -0.1], [s * 22, -0.05], [s * 37, 0.04], [s * 31, -0.09], [s * 18, -0.13]]); g.fillStyle = "#f4f6fa"; g.fill();
		}
		// favoris bruns fins sur les côtés de la tête (sous la capuche), jamais sur les joues
		for (const s of [-1, 1]) {
			chemin(g, [[s * 60, -0.24], [s * 74, -0.28], [s * 74, -0.46], [s * 66, -0.52], [s * 60, -0.44]]);
			poils(g, "#5a3a24", "#7a5234", 70 + s);
		}
		g.strokeStyle = "#a07a10"; g.lineWidth = 8; g.beginPath(); for (let th = -180; th <= 180; th += 2) (th === -180 ? g.moveTo(X(th), Y(bordWolv(th)) - 5) : g.lineTo(X(th), Y(bordWolv(th)) - 5)); g.stroke();
	}} />
	{[-1, 1].map((s) => <mesh key={s} geometry={POINTE} material={uni("#121418", 0.5)} position={[s * 0.52, 0.16, 0.12]} rotation={[rad(-28), s * rad(80), 0]} scale={[s, 1, 1]} castShadow />)}
</group>);

// ---------------------------------------------------------------- pilosité peinte sur la peau
/** Pilosité posée sur la peau (coque à 1,008) : `stark` = moustache fine qui rejoint un bouc en ancre (pointe au menton, branches le
 *  long de la mâchoire), favoris courts ; `strange` = moustache et bouc pleins brun sombre veinés de gris, tempes grises ; `reed` =
 *  tempes grises seules. `c` = teinte des poils. */
export const Pilosite: React.FC<{type: "stark" | "strange" | "reed"; c?: string}> = ({type, c = "#2a1a12"}) => (
	<Coque cle={`pilo-${type}-${c}`} s={1.008} rug={0.85} peindre={(g) => {
		const gris = "#a8a8ac";
		if (type === "stark") {
			chemin(g, [[-15, -0.27], [-6, -0.255], [0, -0.262], [6, -0.255], [15, -0.27], [17, -0.315], [12, -0.3], [0, -0.305], [-12, -0.3], [-17, -0.315]]); poils(g, c, "#4a3424", 11, 0.6);
			for (const s of [-1, 1]) {chemin(g, [[s * 15.5, -0.29], [s * 17.5, -0.31], [s * 16.5, -0.45], [s * 15, -0.44]]); poils(g, c, "#4a3424", 12 + s, 1);}
			// bouc en ancre : pointe sous la lèvre, branches vers la mâchoire, petite mouche
			chemin(g, [[-17, -0.44], [-24, -0.47], [-30, -0.5], [-20, -0.52], [-8, -0.6], [0, -0.64], [8, -0.6], [20, -0.52], [30, -0.5], [24, -0.47], [17, -0.44], [8, -0.47], [0, -0.48], [-8, -0.47]]); poils(g, c, "#4a3424", 13, 1);
			chemin(g, [[-3, -0.415], [3, -0.415], [2, -0.45], [-2, -0.45]]); poils(g, c, "#4a3424", 14, 1);
			for (const s of [-1, 1]) {chemin(g, [[s * 74, 0.2], [s * 82, 0.2], [s * 80, -0.02], [s * 75, -0.04]]); poils(g, c, gris, 15 + s, 1);}
		} else if (type === "strange") {
			chemin(g, [[-17, -0.26], [0, -0.248], [17, -0.26], [20, -0.32], [14, -0.305], [0, -0.3], [-14, -0.305], [-20, -0.32]]); poils(g, c, gris, 21, 0.6);
			for (const s of [-1, 1]) {chemin(g, [[s * 16, -0.29], [s * 20, -0.31], [s * 18, -0.46], [s * 14, -0.45]]); poils(g, c, gris, 22 + s, 1);}
			chemin(g, [[-18, -0.44], [-14, -0.54], [-6, -0.62], [0, -0.66], [6, -0.62], [14, -0.54], [18, -0.44], [8, -0.47], [0, -0.48], [-8, -0.47]]); poils(g, c, gris, 23, 1);
		}
		if (type === "strange" || type === "reed") {
			for (const s of [-1, 1]) {chemin(g, [[s * 64, 0.34], [s * 86, 0.36], [s * 88, 0.0], [s * 80, -0.08], [s * 68, 0.04]]); poils(g, gris, "#d8d8dc", 30 + s, 1);}
		}
	}} />
);

// ---------------------------------------------------------------- la Chose : tête de roche
const ROC_GEO = new THREE.DodecahedronGeometry(1, 0);
/** Tête de roche de la Chose (extraTete, peau `ROC_CHOSE`) : fentes sombres peintes sur la peau (jamais sur les yeux ni la bouche),
 *  arcade sourcilière de roche au-dessus des yeux, plaques sur le crâne et la nuque. */
export const TeteRoc: React.FC<{c?: string}> = ({c = "#d27632"}) => {
	const r = useMemo(() => {const a = alea(91); return Array.from({length: 40}, () => a());}, []);
	return (<group>
		<Coque cle={`roc-${c}`} s={1.008} rug={0.9} peindre={(g) => {
			// fentes entre plaques sur tout le crâne, sauf la zone des yeux (θ ±46°, y −0,2 → 0,14) et de la bouche (θ ±24°, y −0,52 → −0,3)
			g.strokeStyle = "#5a2a10"; g.lineWidth = 5; g.lineCap = "round";
			const rr = alea(93);
			for (let i = 0; i < 70; i++) {
				const t = -180 + rr() * 360, y = -0.55 + rr() * 1.1;
				if ((Math.abs(t) < 50 && y > -0.24 && y < 0.16) || (Math.abs(t) < 28 && y > -0.56 && y < -0.26)) continue;
				g.beginPath(); g.moveTo(X(t), Y(y)); g.lineTo(X(t + (rr() - 0.5) * 18), Y(y + (rr() - 0.5) * 0.16)); g.lineTo(X(t + (rr() - 0.5) * 26), Y(y + (rr() - 0.5) * 0.22)); g.stroke();
			}
		}} />
		{/* arcade sourcilière (au-dessus des yeux : bas à y ≈ 0,12, au-dessus des sourcils) */}
		<mesh geometry={ROC_GEO} material={uni(nuance(c, 0.92), 0.9)} position={[0, 0.2, 0.47]} scale={[0.4, 0.09, 0.15]} rotation={[0, 0, rad(2)]} castShadow />
		{Array.from({length: 7}, (_, i) => {const a = rad(-150 + i * 50 + r[i] * 20), y = 0.5 + r[i + 10] * 0.12; return <mesh key={i} geometry={ROC_GEO} material={uni(nuance(c, 0.85 + r[i + 20] * 0.2), 0.9)} position={[Math.sin(a) * 0.42, y, Math.cos(a) * 0.42]} scale={[0.22 + r[i + 30] * 0.08, 0.12, 0.2]} rotation={[r[i] * 2, r[i + 5] * 3, r[i + 7]]} castShadow />;})}
	</group>);
};

// ---------------------------------------------------------------- la Torche : tête de feu
/** Tête embrasée de la Torche (extraTete d'une tête `visageNu`) : flammes peintes (cœur clair en bas, bord rouge en haut, langues qui
 *  montent), deux fentes d'yeux blanches ; `vert` = palette verte. À envelopper avec le corps dans `Embrase`. */
export const TeteFeu: React.FC<{vert?: boolean}> = ({vert = false}) => (
	<Coque cle={`feu-${vert}`} s={1.01} rug={0.8} peindre={(g) => {
		const P = vert ? ["#f2ffe0", "#8af858", "#2ab83a"] : ["#fff8d0", "#ffc040", "#ff6a14"];
		g.fillStyle = P[2]; g.fillRect(0, 0, CW, CH);
		const d = g.createRadialGradient(X(0), Y(-0.1), 10, X(0), Y(-0.1), 560); d.addColorStop(0, P[0]); d.addColorStop(0.45, P[1]); d.addColorStop(1, P[2]); g.fillStyle = d; g.fillRect(0, 0, CW, CH);
		const r = alea(vert ? 47 : 45); g.globalAlpha = 0.6;
		for (let i = 0; i < 60; i++) {const x = r() * CW, y = CH * (0.4 + r() * 0.7), lw = 18 + r() * 30, hh = 60 + r() * 160; g.fillStyle = r() < 0.5 ? P[0] : P[1]; g.beginPath(); g.moveTo(x - lw, y); g.quadraticCurveTo(x - lw * 0.4, y - hh * 0.5, x + (r() - 0.5) * 20, y - hh); g.quadraticCurveTo(x + lw * 0.4, y - hh * 0.5, x + lw, y); g.closePath(); g.fill();}
		g.globalAlpha = 1;
		for (const s of [-1, 1]) {chemin(g, [[s * 9, -0.09], [s * 22, -0.04], [s * 36, 0.02], [s * 31, -0.08], [s * 18, -0.12]]); g.fillStyle = "#ffffff"; g.fill();}
	}} />
);

// ---------------------------------------------------------------- yeux qui virent au vert
/** Lueur verte sur les deux yeux (extraTete) : deux taches additives au ras des yeux (θ ±23°, y −0,08) ; `k` 0…1. */
export const LueurYeux: React.FC<{k: number; c?: string; y?: number}> = ({k, c = "#5aff6a", y = -0.08}) => k < 0.01 ? null : (<group>
	{[-1, 1].map((s) => <mesh key={s} position={[Math.sin(rad(s * 23)) * 0.63, y, Math.cos(rad(23)) * 0.63]} rotation={[0, rad(s * 23), 0]} renderOrder={9}>
		<circleGeometry args={[0.13, 20]} /><meshBasicMaterial map={halo()} color={new THREE.Color(c).multiplyScalar(1.6 * k)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} />
	</mesh>)}
</group>);
const halo = () => toile("ddp1-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.35, "rgba(255,255,255,0.5)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});

// ---------------------------------------------------------------- le casque de Fatalis qui se lève
/** Le casque de Fatalis (`MasqueFatalis` de a49) qui se soulève (extraTete) : `leve` 0 = en place, 1 = dégagé (monté de 1,35, avancé
 *  de 0,85, basculé de 32° vers l'arrière), au rythme de la main qui le soulève. */
export const MasqueFatalisLeve: React.FC<{leve: number; yeux?: number; t?: number}> = ({leve, yeux = 0.6, t = 0}) => {
	const k = cl(leve);
	return <group position={[0, k * 1.35, k * 0.85]} rotation={[rad(-32 * k), 0, 0]}><MasqueFatalis yeux={yeux * (1 - k * 0.7)} t={t} /></group>;
};
/** Le casque tenu à la main (`objetD`) : face vers l'avant du personnage, tenu par le bas. */
export const masqueFatalisMain = (yeux = 0.15, t = 0) => <group position={[0, -0.1, 0.25]} rotation={[rad(-90), 0, 0]} scale={0.95}><group position={[0, 0.6, 0]}><MasqueFatalis yeux={yeux} t={t} /></group></group>;

// ================================================================ bouclier de Captain America
const texBouclier = () => toile("ddp1-bouclier", 1024, 1024, (g) => {
	const c = 512, R = 512;
	const anneau = (r: number, col: string) => {g.fillStyle = col; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill();};
	anneau(R, "#b8202a"); anneau(R * 0.8, "#eef0f4"); anneau(R * 0.6, "#b8202a"); anneau(R * 0.41, "#1f3a9a");
	g.fillStyle = "#eef0f4"; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.15 : R * 0.38; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);} g.closePath(); g.fill();
	const r = alea(41); for (let i = 0; i < 3000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},0.04)`; g.fillRect(r() * 1024, r() * 1024, 4, 1);}
	for (let i = 0; i < 6; i++) {g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; g.beginPath(); const a = r() * 6; g.arc(c, c, R * (0.2 + r() * 0.7), a, a + 0.3); g.stroke();} // éraflures
	for (const k of [1, 0.8, 0.6, 0.41]) {g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 4; g.beginPath(); g.arc(c, c, R * k - 2, 0, 7); g.stroke();}
});
const GEO_BOUCLIER = (() => {
	const g = new THREE.CircleGeometry(1, 72, 0, Math.PI * 2);
	// bombé : z = 0,16 (1 − r²) (CircleGeometry a ses UV à plat)
	const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) {const r2 = p.getX(i) ** 2 + p.getY(i) ** 2; p.setZ(i, 0.16 * (1 - r2));}
	g.computeVertexNormals(); return g;
})();
const GEO_BOUCLIER_FIN = (() => {const g = new THREE.CircleGeometry(1, 72, 0, Math.PI * 2); const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) {const r2 = p.getX(i) ** 2 + p.getY(i) ** 2; p.setZ(i, 0.16 * (1 - r2) - 0.06);} g.rotateY(Math.PI); g.computeVertexNormals(); return g;})();
/** Bouclier de Captain America, rayon `s` (0,95 par défaut). `cadre` : "libre" = centre à l'origine, face bombée vers +z ; "bras" = porté
 *  sur l'avant-bras gauche (objetG), face vers l'extérieur (+x). `eclat` 0…1 = reflet blanc qui passe (impact). */
export const BouclierCap: React.FC<{cadre?: "libre" | "bras"; s?: number; eclat?: number}> = ({cadre = "libre", s = 0.95, eclat = 0}) => {
	const face = memoM("ddp1-bouclier", () => new THREE.MeshStandardMaterial({map: texBouclier(), roughness: 0.32, metalness: 0.25}));
	const dos = uni("#7a7e88", 0.5, 0.35), cuir = uni("#4a3018", 0.85);
	const corps = (<group scale={s}>
		<mesh geometry={GEO_BOUCLIER} material={face} castShadow receiveShadow />
		<mesh geometry={GEO_BOUCLIER_FIN} material={dos} castShadow />
		<mesh material={uni("#9a9ea8", 0.35, 0.5)} position={[0, 0, -0.03]}><torusGeometry args={[1, 0.035, 6, 64]} /></mesh>
		{[-0.25, 0.25].map((y) => <mesh key={y} material={cuir} position={[0, y, -0.12]}><boxGeometry args={[0.9, 0.1, 0.04]} /></mesh>)}
		{eclat > 0.01 && <mesh position={[0, 0, 0.2]} renderOrder={9}><planeGeometry args={[2.4, 2.4]} /><meshBasicMaterial map={halo()} color={new THREE.Color("#ffffff").multiplyScalar(1.5 * eclat)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>}
	</group>);
	if (cadre === "libre") return corps;
	// sur l'avant-bras gauche : centre à mi-avant-bras (0,55 au-dessus de la paume), face vers +x (dehors)
	return <group position={[0.62, 0.55, 0]} rotation={[0, rad(90), 0]}>{corps}</group>;
};

// ================================================================ Wolverine : griffes
const LAME = (() => {const s = new THREE.Shape(); s.moveTo(-0.07, 0); s.lineTo(0.07, 0); s.lineTo(0.05, 0.82); s.lineTo(0, 1); s.lineTo(-0.04, 0.84); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1}); g.translate(0, 0, -0.015); return g;})();
/** Trois griffes d'adamantium qui sortent du poing (extraMainD/G) le long de −y ; `sortie` 0…1 (longueur 1,25 à 1), `eclat` = reflet. */
export const Griffes: React.FC<{sortie?: number; eclat?: number}> = ({sortie = 1, eclat = 0}) => {
	const k = cl(sortie); if (k < 0.01) return null;
	const m = uni("#d8dce4", 0.22, 0.55);
	return (<group position={[0, -0.24, 0.18]}>{[-0.26, 0, 0.26].map((x) => <mesh key={x} geometry={LAME} material={m} position={[x, 0, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1.25 * k, 1]} castShadow />)}
		{eclat > 0.01 && <mesh position={[0, -0.9 * k, 0.12]} renderOrder={9}><planeGeometry args={[1.2, 1.2]} /><meshBasicMaterial map={halo()} color={new THREE.Color("#ffffff").multiplyScalar(eclat)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>}
	</group>);
};

// ================================================================ Doctor Strange : l'Œil d'Agamotto
const texAgamotto = () => toile("ddp1-agamotto", 256, 256, (g) => {
	g.fillStyle = "#c8a040"; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
	g.strokeStyle = "#7a5a18"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
	g.fillStyle = "#7a5a18"; g.beginPath(); g.moveTo(30, 128); g.quadraticCurveTo(128, 50, 226, 128); g.quadraticCurveTo(128, 206, 30, 128); g.fill();
	g.fillStyle = "#e8d080"; g.beginPath(); g.moveTo(44, 128); g.quadraticCurveTo(128, 66, 212, 128); g.quadraticCurveTo(128, 190, 44, 128); g.fill();
	g.fillStyle = "#3a8a4a"; g.beginPath(); g.arc(128, 128, 34, 0, 7); g.fill();
});
/** L'Œil d'Agamotto sur la poitrine (extraBuste) : médaillon d'or à paupière, pierre verte ; `lueur` 0…1. */
export const Amulette: React.FC<{lueur?: number}> = ({lueur = 0}) => {
	const m = memoM("ddp1-agamotto", () => new THREE.MeshStandardMaterial({map: texAgamotto(), roughness: 0.35, metalness: 0.45}));
	return (<group position={[0, 1.5, 0.54]}>
		<mesh material={m} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.05, 28]} /></mesh>
		<mesh material={m} position={[0, 0, 0.028]}><circleGeometry args={[0.2, 28]} /></mesh>
		<mesh material={uni("#8a6a20", 0.4, 0.5)} position={[0, 0.24, -0.01]}><torusGeometry args={[0.05, 0.015, 6, 12]} /></mesh>
		{lueur > 0.01 && <mesh position={[0, 0, 0.05]} renderOrder={9}><planeGeometry args={[0.8, 0.8]} /><meshBasicMaterial map={halo()} color={new THREE.Color("#6aff7a").multiplyScalar(1.4 * lueur)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>}
	</group>);
};

// ================================================================ personnage en flammes, personnage invisible
/** Rend émissifs (lumière propre) tous les matériaux des enfants : la Torche en feu (ses matériaux ne servent qu'à lui : peau de
 *  flammes, tête unie orange). `k` 0…1 = force de l'embrasement. */
export const Embrase: React.FC<{k?: number; children: React.ReactNode}> = ({k = 1, children}) => {
	const ref = useRef<THREE.Group>(null);
	useLayoutEffect(() => {
		ref.current?.traverse((o) => {
			const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
			if (!m || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
			if (m.map) {m.emissiveMap = m.map; m.emissive.set("#ffffff");} else m.emissive.copy(m.color);
			m.emissiveIntensity = 0.95 * k; m.needsUpdate = true;
		});
	});
	return <group ref={ref}>{children}</group>;
};
const CLONES = new Map<string, THREE.Material>(), EST_CLONE = new WeakSet<THREE.Material>();
/** Rend les enfants transparents (la Femme invisible) : `k` 0 = visible, 1 = presque invisible (liseré bleuté qui ondule). Les matériaux
 *  sont CLONÉS (jamais modifiés) et remis à chaque rendu. */
export const Invisible: React.FC<{k: number; t?: number; children: React.ReactNode}> = ({k, t = 0, children}) => {
	const ref = useRef<THREE.Group>(null);
	const q = Math.round(cl(k) * 20) / 20;
	useLayoutEffect(() => {
		if (q < 0.01) {ref.current?.traverse((o) => {const mesh = o as THREE.Mesh; const m0 = mesh.material as THREE.Material | undefined; if (m0 && !Array.isArray(m0) && EST_CLONE.has(m0)) mesh.material = m0.userData.base;}); return;}
		ref.current?.traverse((o) => {
			const mesh = o as THREE.Mesh; const m0 = mesh.material as THREE.Material | undefined;
			if (!m0 || Array.isArray(m0)) return;
			const base = EST_CLONE.has(m0) ? (m0.userData.base as THREE.Material) : m0;
			const cle = `${base.uuid}|${q}`;
			let c = CLONES.get(cle);
			if (!c) {
				c = base.clone(); c.userData.base = base; EST_CLONE.add(c);
				c.transparent = true; c.depthWrite = q < 0.5; c.opacity = Math.max(0.04, 1 - q * 0.96);
				const u = {k: {value: q}};
				c.onBeforeCompile = (sh) => {
					sh.uniforms.uInv = u.k;
					sh.fragmentShader = "uniform float uInv;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `
						float fr = pow(1.0 - clamp(abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 2.2);
						gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.6, 0.8, 1.0), uInv * 0.5);
						gl_FragColor.rgb += vec3(0.5, 0.75, 1.0) * fr * uInv * 0.8;
						gl_FragColor.a = max(gl_FragColor.a, fr * uInv * 0.55);
						#include <dithering_fragment>`);
				};
				c.customProgramCacheKey = () => "invisibleDD" + q;
				CLONES.set(cle, c);
			}
			if (mesh.material !== c) mesh.material = c;
		});
	});
	void t;
	return <group ref={ref}>{children}</group>;
};

// ================================================================ la Torche : flammes en volume portées par le corps
// Langues de flammes (Sprites `langue`, toujours dressées vers le haut du MONDE) posées sur la tête (cheveux de feu), le buste, les deux
// bras et les deux jambes : elles suivent la pose. Braises qui s'échappent, halo de chaleur. Le temps vient de Remotion (image / fps),
// rien à passer. Palette orange ou verte.
const T_ORANGE = ["#fffbe0", "#ffd23a", "#ff7414", "#e0300c", "#a8180a"], T_VERT = ["#f4ffe8", "#c8ff70", "#5ae83a", "#1aa02a", "#0a5a18"];
const useTemps = () => {const f = useCurrentFrame(), {fps} = useVideoConfig(); return f / fps;};
type Foyer = [number, number, number, number]; // x, y, z, longueur
/** Langues hautes et fines, dressées vers le haut du monde, qui ondulent ; posées sur les CONTOURS du corps (dos, flancs, épaules,
 *  extérieur des membres, crâne) pour que la silhouette embrasée reste lisible au cœur (référence : la Torche qui vole, corps jaune-orange,
 *  flammes qui filent en arrière). */
const langues = (pts: Foyer[], t: number, graine: number, k = 1): Spr[] => {
	const r = alea(graine), out: Spr[] = [];
	pts.forEach(([x, y, z, L], i) => {
		const g = r(), f = 1 + 0.28 * Math.sin(t * (6 + g * 5) + i * 1.7) + 0.12 * Math.sin(t * 15 + i * 2.3);
		const hh = L * f * k;
		out.push({p: [x, y, z], w: hh, h: hh * (0.36 + r() * 0.12), dir: [Math.sin(t * 1.9 + i) * 0.18 + (r() - 0.5) * 0.2, 1, -0.15], ancre: 1, g: g * 9, q: 0.05, a: 0.92});
	});
	return out;
};
const braises = (base: [number, number, number], ext: [number, number, number], t: number, graine: number, n = 14, haut = 3.5): Spr[] => {
	const r = alea(graine), out: Spr[] = [];
	for (let i = 0; i < n; i++) {const L = 0.9 + r() * 0.7, ph = ((t + r() * L) % L) / L, ox = (r() - 0.5) * ext[0], oz = (r() - 0.5) * ext[2], oy = r() * ext[1];
		out.push({p: [base[0] + ox + Math.sin(t * 3 + i) * 0.25 * ph, base[1] + oy + ph * haut, base[2] + oz - ph * 0.4], w: 0.18, h: 0.09, dir: [0, 1, 0], a: 1 - ph, g: r()});}
	return out;
};
const FeuLot: React.FC<{items: Spr[]; braisesItems?: Spr[]; halos?: [number, number, number, number, number][]; t: number; vert?: boolean}> = ({items, braisesItems, halos, t, vert}) => {
	const T = vert ? T_VERT : T_ORANGE;
	return (<>
		<Sprites forme="langue" items={items} t={t} teintes={T} />
		{braisesItems && <Sprites forme="braise" melange="additif" items={braisesItems} t={t} teintes={T} />}
		{halos && <Sprites forme="doux" melange="additif" items={halos.map(([x, y, z, w, a]) => ({p: [x, y, z] as [number, number, number], w, h: w, c: vert ? "#6aff5a" : "#ff8a2a", a}))} t={t} />}
	</>);
};
/** Cheveux de feu (extraTete) : couronne de langues fines sur le crâne, plus hautes au sommet et à l'arrière ; halo de la tête. */
export const FlammesTete: React.FC<{vert?: boolean}> = ({vert}) => {
	const t = useTemps(), pts: Foyer[] = [];
	for (let i = 0; i < 7; i++) {const a = Math.PI * (0.35 + (i / 6) * 1.3); pts.push([Math.cos(a) * 0.42, 0.52, -Math.abs(Math.sin(a)) * 0.3, 1.3 + Math.abs(Math.sin(a)) * 0.6]);}
	pts.push([0, 0.6, 0.05, 2.0], [0.2, 0.58, -0.2, 1.8], [-0.22, 0.58, -0.18, 1.7]);
	for (const s of [-1, 1]) pts.push([s * 0.6, 0.2, -0.25, 1.0]);
	return <FeuLot items={langues(pts, t, 501)} braisesItems={braises([0, 0.7, -0.1], [0.8, 0.3, 0.6], t, 502, 7, 2.5)} halos={[[0, 0.1, 0, 3.2, 0.3]]} t={t} vert={vert} />;
};
/** Flammes du buste (extraBuste : torse de y 0 à 2) : dos, flancs, épaules (rien devant : le torse embrasé reste lisible), braises,
 *  grand halo de chaleur. */
export const FlammesBuste: React.FC<{vert?: boolean}> = ({vert}) => {
	const t = useTemps(), pts: Foyer[] = [];
	for (const x of [-0.65, 0, 0.65]) pts.push([x, 1.1, -0.55, 1.5], [x, 1.8, -0.55, 1.9]);
	for (const s of [-1, 1]) pts.push([s * 1.02, 0.5, -0.1, 1.1], [s * 1.02, 1.3, -0.1, 1.3], [s * 0.75, 2.0, -0.15, 1.6]);
	return <FeuLot items={langues(pts, t, 511)} braisesItems={braises([0, 1.6, -0.2], [2.4, 0.6, 1.0], t, 512, 16, 4)} halos={[[0, 1.1, -0.2, 7.5, 0.26], [0, 1.0, 0.2, 3.6, 0.22]]} t={t} vert={vert} />;
};
/** Flammes d'un bras (extraMainD/G : paume à l'origine, l'épaule vers +y ≈ 1,7) ou d'une jambe (extraPiedD/G, `jambe`) : langues sur la
 *  face extérieure (`cote` : −1 = membre droit, 1 = gauche) et à l'arrière, à deux hauteurs. */
export const FlammesMembre: React.FC<{vert?: boolean; jambe?: boolean; graine?: number; cote?: 1 | -1}> = ({vert, jambe, graine = 521, cote = 1}) => {
	const t = useTemps(), pts: Foyer[] = [], ys = jambe ? [0.5, 1.4] : [0.1, 0.95];
	ys.forEach((y, j) => {pts.push([cote * 0.55, y, -0.1, (jambe ? 1.15 : 1.3) + j * 0.2], [0, y + 0.2, -0.55, (jambe ? 1.0 : 1.15) + j * 0.2], [cote * 0.3, y + 0.5, 0.5, 0.7]);});
	return <FeuLot items={langues(pts, t, graine)} braisesItems={braises([0, ys[1], 0], [1, 1.2, 1], t, graine + 1, 4, 2.2)} halos={[[0, ys[0] + 0.4, 0, 2.6, 0.2]]} t={t} vert={vert} />;
};

export {RoundedBoxGeometry};
