// Accessoires de « La lame rouge » (Anime Cube, 20/12/2026). Repères (comme AccessoiresDoomsday / ObjetsDoomsdayP1) :
//  - `extraTete` = centre de la tête (visage vers +z, rayon 0,6, hauteur 1,2 ; +x = gauche du personnage). Mesuré sur les têtes
//    `tete-*-1` : centre des yeux y ≈ −0,08 (θ ±23°), sourcils ≈ +0,06, bouche ≈ −0,385, bas du menton −0,6 ;
//  - `extraBuste` = haut des hanches (torse de y 0 à 2, devant à z +0,5 ; la tête repose sur y 2, son centre à y 2,6) ;
//  - `extraBassin` = pieds à y 0 (le buste commence à y 2) ; `extraMainD/G` et `objetD/G` = point de la paume (−y le long des doigts,
//    +z devant quand le bras pend ; le bout du poing est à y −0,28, l'avant-bras monte vers +y).
// Contenu : `RubanYuna` (ruban rouge de la queue de cheval), `Bandage` (avant-bras de Yuna), `FourreauSabre` (hanche gauche),
// `Sabre` (katana tenu en objetD), `MarteauForge`, `BandeauForgeron`, `SourcilsForgeron` (gros sourcils 3D qui portent ses
// expressions), `BarbeForgeron`, `CheveuxForgeron`, `TablierBas`, `GantsCeinture`, `TachesOrMain`, `ColDirecteur` (col montant raide,
// `ouvert`), `Hallebarde`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {mat4} from "./Perso4";
import {alea, nuance, toile, G} from "./Tex4";
import {peindreTablierBas} from "./TenuesLameRouge";

const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const metal = (c: string, rug = 0.32, met = 0.75) => memoM(`lr-metal-${c}-${rug}-${met}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: met}));
const plat = (k: string) => memoM(`lr-plat-${k}`, () => new THREE.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: 0.85}));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================ outils : surface de la tête, touffes à facettes, coque
/** Point de la surface de la tête R6 (rayon 0,6, congé 0,3 en bas) à l'azimut `az` (rad, 0 = devant, + = gauche du personnage). */
const surfTete = (az: number, y: number, off = 0) => {
	const rr = y < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y + 0.3) ** 2)) : y > 0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y - 0.3) ** 2)) : 0.6;
	return V(Math.sin(az) * (rr + off), y, Math.cos(az) * (rr + off));
};
/** Normale (approchée) de la tête au même point. */
const normTete = (az: number, y: number) => {
	const ny = y < -0.3 ? (y + 0.3) / 0.3 : y > 0.3 ? (y - 0.3) / 0.3 : 0, k = Math.sqrt(Math.max(0, 1 - ny * ny));
	return V(Math.sin(az) * k, ny, Math.cos(az) * k).normalize();
};
/** Une touffe à facettes : pyramide à 4 pans aplatie, de `base` vers `base + dir × long`, teintée (racine sombre, pointe claire). */
const touffe = (base: THREE.Vector3, dir: THREE.Vector3, long: number, larg: number, ep: number, c0: THREE.Color, c1: THREE.Color, tourne = 0) => {
	const g = new THREE.ConeGeometry(1, 1, 4, 1).toNonIndexed();
	g.translate(0, 0.5, 0); g.rotateY(Math.PI / 4 + tourne); g.scale(larg, long, ep);
	const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
	g.applyQuaternion(q); g.translate(base.x, base.y, base.z);
	const p = g.getAttribute("position"), col = new Float32Array(p.count * 3);
	for (let i = 0; i < p.count; i++) {
		const u = Math.min(1, V(p.getX(i), p.getY(i), p.getZ(i)).sub(base).length() / long), c = c0.clone().lerp(c1, u);
		col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
	}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	g.deleteAttribute("uv"); g.computeVertexNormals();
	return g;
};
/** Profil de la tête de Perso4 (rayon 0,6, demi-hauteur 0,6, congé 0,3), mêmes UV (u 0,5 = milieu du visage) : coques peintes. */
const GEO_TETE = (() => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.computeVertexNormals();
	return g;
})();
const CW = 1536, CH = 512;
const X = (th: number) => CW / 2 + (th / 360) * CW, Y = (y: number) => ((0.6 - y) / 1.2) * CH;
const Coque: React.FC<{cle: string; peindre: (g: G) => void; s?: number; rug?: number}> = ({cle, peindre, s = 1.008, rug = 0.9}) => {
	const m = memoM(`lr-coque-${cle}`, () => new THREE.MeshStandardMaterial({map: toile(`lr-coque-${cle}`, CW, CH, (g) => {g.clearRect(0, 0, CW, CH); peindre(g);}), alphaTest: 0.5, roughness: rug, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
	return <mesh geometry={GEO_TETE} material={m} scale={[s, s, s]} castShadow receiveShadow />;
};
/** Poils courts peints dans la forme courante (clip). */
const poils = (g: G, c: string, c2: string, seed: number, n = 1400, dir = 1) => {
	const r = alea(seed);
	g.save(); g.clip(); g.fillStyle = c; g.fillRect(0, 0, CW, CH); g.lineCap = "round";
	for (let i = 0; i < n; i++) {const x = r() * CW, y = r() * CH, l = 5 + r() * 9; g.strokeStyle = r() < 0.5 ? c2 : nuance(c, 0.72); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + l * dir); g.stroke();}
	g.restore();
};
const chemin = (g: G, pts: [number, number][]) => {g.beginPath(); pts.forEach(([t, y], i) => (i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)))); g.closePath();};

// ================================================================ Yuna
/** Ruban rouge de la mère, noué sur la queue de cheval haute (`animeYuna`, nœud de la queue en (0 ; 0,40 ; −0,74)) : bande qui
 *  serre la queue, nœud à deux boucles, deux pans qui tombent sur la queue (lisibles de dos et de trois quarts). */
export const RubanYuna: React.FC<{c?: string}> = ({c = "#c8142a"}) => {
	const geo = useMemo(() => {
		// la queue part de (0 ; 0,38 ; −0,7), monte en arc jusqu'à (0 ; 0,5 ; −0,92) puis tombe le long du dos (z ≈ −0,93) :
		// le lien serre la queue au sommet de l'arc, le nœud est posé derrière, les pans tombent par-dessus la queue
		const K = V(0, 0.49, -0.95), gs: THREE.BufferGeometry[] = [];
		const lien = new THREE.TorusGeometry(0.13, 0.055, 6, 18); lien.rotateX(rad(18)); lien.translate(K.x, K.y, K.z + 0.04); gs.push(lien.toNonIndexed());
		const ruban = (pts: THREE.Vector3[], larg: number, ep = 0.03) => {
			const cv = new THREE.CatmullRomCurve3(pts), S = 14, pos: number[] = [], idx: number[] = [];
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = cv.getPoint(u), tg = cv.getTangent(u), n = V(0, 0, -1).cross(tg).normalize(), b = tg.clone().cross(n).normalize();
				const w = larg * (0.85 + 0.15 * Math.sin(u * Math.PI));
				for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {const q = p.clone().addScaledVector(n, a * w / 2).addScaledVector(b, e * ep / 2); pos.push(q.x, q.y, q.z);}
				if (j < S) for (let k = 0; k < 4; k++) {const a0 = j * 4 + k, a1 = j * 4 + ((k + 1) % 4); idx.push(a0, a0 + 4, a1, a1, a0 + 4, a1 + 4);}
			}
			const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g.toNonIndexed();
		};
		const o = K.clone().add(V(0, 0, -0.1));
		for (const s of [-1, 1]) {
			// boucle du nœud (vers le côté et le haut), bien hors des cheveux
			gs.push(ruban([o, o.clone().add(V(s * 0.12, 0.12, -0.03)), o.clone().add(V(s * 0.27, 0.08, -0.04)), o.clone().add(V(s * 0.24, -0.06, -0.03)), o.clone().add(V(s * 0.04, -0.02, 0))], 0.13));
			// pans qui tombent sur la queue (z −1,05 : à l'extérieur des mèches), un peu écartés, de longueurs inégales
			const L = s > 0 ? 0.95 : 0.78;
			gs.push(ruban([o.clone().add(V(s * 0.04, -0.03, 0)), o.clone().add(V(s * 0.1, -0.16, -0.02)), o.clone().add(V(s * 0.12, -L * 0.5, 0.0)), o.clone().add(V(s * 0.1, -L * 0.8, 0.02)), o.clone().add(V(s * 0.15, -L, 0.03))], 0.11));
		}
		const nd = new THREE.SphereGeometry(0.075, 8, 6); nd.scale(1.15, 0.95, 0.7); nd.translate(o.x, o.y, o.z - 0.02); gs.push(nd.toNonIndexed());
		const m = mergeGeometries(gs.map((g) => {g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g;}))!; m.computeVertexNormals(); return m;
	}, []);
	return <mesh geometry={geo} material={mat4(c, 0.55)} castShadow receiveShadow />;
};
/** Bandage de tissu écru enroulé sur l'avant-bras (extraMainD : la forge), bandes en biais et un bout qui pend. */
export const Bandage: React.FC<{c?: string}> = ({c = "#e6dccb"}) => {
	const m = memoM(`lr-bandage-${c}`, () => new THREE.MeshStandardMaterial({roughness: 0.95, map: toile(`lr-bandage-${c}`, 256, 256, (g) => {
		g.fillStyle = c; g.fillRect(0, 0, 256, 256);
		g.strokeStyle = nuance(c, 0.78); g.lineWidth = 4; for (let k = -6; k < 10; k++) {g.beginPath(); g.moveTo(-20, k * 34); g.lineTo(276, k * 34 + 60); g.stroke();}
		g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; for (let k = -6; k < 10; k++) {g.beginPath(); g.moveTo(-20, k * 34 + 6); g.lineTo(276, k * 34 + 66); g.stroke();}
		const r = alea(801); for (let i = 0; i < 10; i++) {g.fillStyle = "rgba(60,40,30,0.18)"; g.beginPath(); g.arc(r() * 256, r() * 256, 6 + r() * 12, 0, 7); g.fill();}
	})}));
	return (<group>
		<mesh material={m} position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.045, 0.5, 1.045]} /></mesh>
		<mesh material={m} position={[0, 0.58, 0]} rotation={[0, 0, rad(4)]} castShadow><boxGeometry args={[1.06, 0.12, 1.06]} /></mesh>
		<mesh material={m} position={[0.53, 0.18, 0.2]} rotation={[0, 0, rad(-8)]} castShadow><boxGeometry args={[0.02, 0.26, 0.1]} /></mesh>
	</group>);
};

// ================================================================ sabre et fourreau
export type CouleurLame = "acier" | "bleu" | "or" | "rouge";
export const LAMES: Record<CouleurLame, string> = {acier: "#d8dce2", bleu: "#3a8cff", or: "#ffc83a", rouge: "#ff2436"};
/** Garnitures d'un sabre : `fer` (tsuba, bagues), `poignee` (tressage), `fourreau` (laque), `cordon`. */
export type Garniture = {fer: string; ferMetal?: number; poignee: string; tresse: string; fourreau: string; laque?: number; cordon: string};
export const GARNITURES: Record<"eleve" | "yuna" | "darius", Garniture> = {
	eleve: {fer: "#5a5c62", poignee: "#1c1e26", tresse: "#3a3e4a", fourreau: "#1e1e22", cordon: "#4a4e5a"},
	yuna: {fer: "#4a4642", poignee: "#24222a", tresse: "#5a5250", fourreau: "#2a201c", cordon: "#5a5a62"},
	darius: {fer: "#e0b040", ferMetal: 0.8, poignee: "#ece6d8", tresse: "#c89a30", fourreau: "#0c0c10", laque: 0.12, cordon: "#d8a838"},
};
const texTresse = (fond: string, tresse: string) => toile(`lr-tresse-${fond}-${tresse}`, 128, 256, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, 128, 256);
	g.fillStyle = tresse; for (let y = -32; y < 288; y += 32) {g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 16); g.lineTo(128, y); g.lineTo(128, y + 10); g.lineTo(64, y + 26); g.lineTo(0, y + 10); g.closePath(); g.fill();}
	g.fillStyle = "rgba(0,0,0,0.35)"; for (let y = -16; y < 288; y += 32) {g.beginPath(); g.arc(64, y + 8, 7, 0, 7); g.fill();}
});
/** Lame de katana (forme en long dans le plan y-z, épaisseur en x) : de z 0 à `L`, courbure vers +y (le dos), pointe en biais. */
const geoLame = (L: number) => {
	const s = new THREE.Shape(), N = 16, w = 0.2, cb = (u: number) => 0.1 * u * u;
	s.moveTo(0, -w / 2);
	for (let i = 1; i <= N; i++) {const u = i / N * 0.9; s.lineTo(u * L, -w / 2 + cb(u) - u * 0.012);}
	s.lineTo(L, cb(1) + 0.02); // pointe (kissaki) : le tranchant remonte vers le dos
	for (let i = N; i >= 0; i--) {const u = i / N * 0.93; s.lineTo(u * L, w / 2 + cb(u) - u * 0.02);}
	s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 1});
	g.translate(0, 0, -0.02); g.rotateY(-Math.PI / 2); g.computeVertexNormals();
	return g;
};
const LAME_GEO = geoLame(2.3);
/** Garde (tsuba) + bague + poignée tressée + pommeau, le long de +z : poignée de z −0,6 à +0,5 (le poing R6, large de 1, en serre
 *  le milieu : le pommeau dépasse derrière), garde à +0,55, juste devant le poing, bague à +0,61. */
const Monture: React.FC<{G: Garniture}> = ({G: gn}) => {
	const fer = metal(gn.fer, 0.35, gn.ferMetal ?? 0.55);
	const tsuka = memoM(`lr-tsuka-${gn.poignee}-${gn.tresse}`, () => new THREE.MeshStandardMaterial({map: texTresse(gn.poignee, gn.tresse), roughness: 0.8}));
	return (<group>
		<mesh material={tsuka} position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[0.8, 1, 1]} castShadow><cylinderGeometry args={[0.1, 0.11, 1.1, 8]} /></mesh>
		<mesh material={fer} position={[0, 0, -0.63]} rotation={[Math.PI / 2, 0, 0]} scale={[0.8, 1, 1]} castShadow><cylinderGeometry args={[0.112, 0.112, 0.07, 8]} /></mesh>
		<mesh material={fer} position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 1, 1]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.05, 14]} /></mesh>
		<mesh material={fer} position={[0, 0, 0.61]} rotation={[Math.PI / 2, 0, 0]} scale={[0.8, 1, 1]}><cylinderGeometry args={[0.09, 0.1, 0.08, 8]} /></mesh>
	</group>);
};
/** Katana tenu en `objetD` (ou `objetG`). La main serre la poignée ; la lame part vers +z du repère de la main (devant quand le bras
 *  pend) : `angle` en degrés autour de x (+ = la lame monte ; avec le bras levé devant `brasD: [70…90, …]` et `angle` 0, la lame est
 *  dressée vers le ciel), `roule` = rotation autour de la lame (tranchant). `lame` = couleur de l'âme (« acier » avant minuit),
 *  `lueur` 0…1 = éclat émissif (la couleur qui s'allume), `garniture` : eleve | yuna | darius. */
export const Sabre: React.FC<{lame?: CouleurLame; lueur?: number; angle?: number; roule?: number; garniture?: keyof typeof GARNITURES}> = ({lame = "acier", lueur = 0, angle = 0, roule = 0, garniture = "yuna"}) => {
	const c = LAMES[lame];
	const mL = memoM(`lr-lame-${lame}-${Math.round(lueur * 20)}`, () => lame === "acier" && lueur < 0.02
		? new THREE.MeshStandardMaterial({color: c, roughness: 0.22, metalness: 0.85})
		: new THREE.MeshStandardMaterial({color: lame === "acier" ? c : new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.25), roughness: 0.3, metalness: 0.3, emissive: c, emissiveIntensity: 0.25 + 2.6 * lueur}));
	return (<group rotation={[rad(-angle), 0, 0]}><group rotation={[0, 0, rad(roule)]}>
		<Monture G={GARNITURES[garniture]} />
		<mesh geometry={LAME_GEO} material={mL} position={[0, 0, 0.62]} castShadow />
	</group></group>);
};
/** Fourreau de katana à la hanche gauche (extraBassin) : passé dans la ceinture, poignée en avant et vers le haut, fourreau courbe
 *  vers l'arrière et le bas. `vide` = le sabre est tiré (fourreau seul). */
export const FourreauSabre: React.FC<{garniture?: keyof typeof GARNITURES; vide?: boolean}> = ({garniture = "eleve", vide = false}) => {
	const gn = GARNITURES[garniture];
	const geo = useMemo(() => {
		const cv = new THREE.CatmullRomCurve3([V(0, 0, 0.05), V(0, 0, -0.8), V(0, 0.06, -1.6), V(0, 0.17, -2.32)]);
		const g = new THREE.TubeGeometry(cv, 16, 0.075, 6, false); g.scale(0.7, 1, 1); return g;
	}, []);
	const laque = memoM(`lr-saya-${gn.fourreau}-${gn.laque ?? 0.5}`, () => new THREE.MeshStandardMaterial({color: gn.fourreau, roughness: gn.laque ?? 0.5, metalness: gn.laque !== undefined ? 0.2 : 0}));
	const fer = metal(gn.fer, 0.35, gn.ferMetal ?? 0.55);
	return (<group position={[1.2, 1.86, 0.3]} rotation={[rad(-24), rad(4), rad(2)]}>
		<mesh geometry={geo} material={laque} castShadow receiveShadow />
		<mesh material={fer} position={[0, 0.17, -2.32]} rotation={[Math.PI / 2 - 0.16, 0, 0]} scale={[0.7, 1, 1]}><cylinderGeometry args={[0.08, 0.06, 0.1, 6]} /></mesh>
		<mesh material={fer} position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[0.72, 1, 1]}><cylinderGeometry args={[0.085, 0.085, 0.06, 6]} /></mesh>
		{/* cordon (sageo) noué à la ceinture */}
		<mesh material={mat4(gn.cordon, 0.8)} position={[-0.03, 0.08, -0.2]} rotation={[rad(-20), 0, rad(90)]}><torusGeometry args={[0.1, 0.018, 4, 12]} /></mesh>
		{/* sabre au fourreau : la garde au ras de l'embouchure, la poignée vers l'avant (la monture est retournée : la lame entre dans le fourreau) */}
		{!vide && <group position={[0, 0, 0.6]} rotation={[0, Math.PI, 0]}><Monture G={gn} /></group>}
	</group>);
};

// ================================================================ le forgeron
/** Marteau de forge en `objetD` : manche de bois le long de +z (le poing en serre le bas, le bout dépasse derrière), grosse tête
 *  d'acier à z 1,7, panne vers le haut (+y) et table de frappe vers le bas (−y) quand le bras pend ; `angle` comme `Sabre`
 *  (bras levé au-dessus de la tête `brasD: [100, 10, 40]` + `angle` −50 = marteau dressé). */
export const MarteauForge: React.FC<{angle?: number; roule?: number}> = ({angle = 0, roule = 0}) => (
	<group rotation={[rad(-angle), 0, 0]}><group rotation={[0, 0, rad(roule)]}>
		<mesh material={mat4("#7a5434", 0.85)} position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.09, 0.11, 2.3, 7]} /></mesh>
		<mesh material={metal("#5c5e64", 0.5, 0.6)} position={[0, -0.1, 1.7]} castShadow><boxGeometry args={[0.44, 0.62, 0.46]} /></mesh>
		<mesh material={metal("#8a8c92", 0.35, 0.7)} position={[0, -0.46, 1.7]} castShadow><boxGeometry args={[0.5, 0.14, 0.52]} /></mesh>
		<mesh material={metal("#5c5e64", 0.5, 0.6)} position={[0, 0.36, 1.7]} scale={[1, 1, 0.45]} castShadow><coneGeometry args={[0.3, 0.42, 4]} /></mesh>
	</group></group>
);
/** Bandeau de tissu bleu-gris délavé sur les yeux, qui fait tout le tour de la tête (de y −0,25 à +0,03, au-dessus de la peau et
 *  des cheveux courts), nœud et deux pans à l'arrière. */
export const BandeauForgeron: React.FC<{c?: string}> = ({c = "#6c7a88"}) => {
	const m = memoM(`lr-bandeau-${c}`, () => new THREE.MeshStandardMaterial({roughness: 0.95, side: THREE.DoubleSide, map: toile(`lr-bandeau-${c}`, 1024, 128, (g) => {
		g.fillStyle = c; g.fillRect(0, 0, 1024, 128);
		const r = alea(811);
		for (let i = 0; i < 26; i++) {const y = 10 + r() * 108; g.strokeStyle = `rgba(30,36,48,${0.15 + r() * 0.2})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(r() * 1024, y); g.lineTo(r() * 1024, y + (r() - 0.5) * 30); g.stroke();}
		for (let i = 0; i < 18; i++) {g.fillStyle = "rgba(230,236,244,0.08)"; g.beginPath(); g.ellipse(r() * 1024, r() * 128, 60 + r() * 60, 8 + r() * 10, 0, 0, 7); g.fill();}
		g.fillStyle = nuance(c, 0.7); g.fillRect(0, 0, 1024, 7); g.fillRect(0, 121, 1024, 7);
		g.strokeStyle = nuance(c, 1.25); g.lineWidth = 1.5; for (let x = 0; x < 1024; x += 6) {g.beginPath(); g.moveTo(x, 121); g.lineTo(x + 1, 128); g.stroke();}
	})}));
	const geo = useMemo(() => {
		// anneau légèrement bombé, un peu plus large derrière (il passe sur les cheveux)
		const nx = 72, ny = 4, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const v = j / ny, az = (i / nx) * Math.PI * 2, y = -0.25 + 0.28 * v + 0.012 * Math.sin(az * 2);
			const r = 0.633 + 0.014 * Math.sin(Math.PI * v) + 0.03 * Math.max(0, -Math.cos(az)) ** 2;
			pos.push(Math.sin(az) * r, y, Math.cos(az) * r); uv.push(i / nx, v);
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const A = j * (nx + 1) + i, B = A + 1, C = A + nx + 1, D = C + 1; idx.push(A, B, C, B, D, C);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, []);
	const pan = (s: number, L: number) => {
		const pts = [V(s * 0.06, -0.1, -0.68), V(s * 0.1, -0.3, -0.71), V(s * 0.13, -0.5, -0.69), V(s * 0.15, -0.1 - L, -0.72)];
		const cv = new THREE.CatmullRomCurve3(pts), S = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let k = 0; k <= S; k++) {const u = k / S, p = cv.getPoint(u), w = 0.07 * (1 - u * 0.25); pos.push(p.x - w, p.y, p.z, p.x + w, p.y, p.z); uv.push(0, u, 1, u); if (k < S) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	};
	const pans = useMemo(() => [pan(-1, 0.48), pan(1, 0.4)], []);
	return (<group>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		{[-0.25, 0.03].map((y) => <mesh key={y} material={mat4(nuance(c, 0.8), 0.95)} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.636, 0.012, 4, 72]} /></mesh>)}
		<mesh material={m} position={[0, -0.1, -0.69]} scale={[1.3, 0.85, 0.7]} castShadow><sphereGeometry args={[0.085, 8, 6]} /></mesh>
		{pans.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
	</group>);
};
/** Pose des sourcils 3D : `dy` (tout le sourcil), `int` / `ext` (bout côté nez / côté tempe ; + = plus haut), en unités de la tête. */
type PoseSourcil = {dy: number; int: number; ext: number};
const P_SOURCILS: Record<string, PoseSourcil> = {
	neutre: {dy: 0, int: -0.005, ext: 0.005}, colere: {dy: -0.008, int: -0.05, ext: 0.022}, determine: {dy: -0.004, int: -0.03, ext: 0.012},
	surpris: {dy: 0.06, int: 0.03, ext: 0}, choque: {dy: 0.075, int: 0.04, ext: 0}, peur: {dy: 0.04, int: 0.05, ext: -0.02}, horreur: {dy: 0.06, int: 0.06, ext: -0.02},
	triste: {dy: 0.01, int: 0.05, ext: -0.025}, malheureux: {dy: 0.01, int: 0.055, ext: -0.03}, pleure: {dy: 0.01, int: 0.06, ext: -0.03}, douleur: {dy: -0.005, int: 0.04, ext: -0.03},
	sourire: {dy: 0.015, int: 0.01, ext: 0}, joie: {dy: 0.025, int: 0.015, ext: 0}, rire: {dy: 0.03, int: 0.02, ext: 0}, tendre: {dy: 0.02, int: 0.03, ext: -0.01},
	mepris: {dy: 0, int: -0.02, ext: 0.01}, moqueur: {dy: 0.01, int: -0.01, ext: 0.01},
};
/** Nom d'expression (`ExprAnim`) → pose des sourcils ; `mepris` / `moqueur` / `malice` lèvent le sourcil gauche de l'image. */
export const poseSourcils = (expr: string): [PoseSourcil, PoseSourcil] => {
	const p = P_SOURCILS[expr] ?? P_SOURCILS.neutre;
	if (expr === "mepris" || expr === "moqueur" || expr === "malice") return [p, {dy: 0.05, int: 0.02, ext: 0.01}];
	return [p, p];
};
/** Gros sourcils gris broussailleux du forgeron, en touffes à facettes au-dessus du bandeau : ils portent ses expressions (son
 *  visage n'a pas de sourcils peints). `expr` = nom d'une expression (`ExprAnim` : passer `exprA(piste, t)` pour suivre une piste) ;
 *  `dore` = peinture d'or brillante (gag de la partie 1). */
export const SourcilsForgeron: React.FC<{expr?: string; dore?: boolean; c?: string}> = ({expr = "neutre", dore = false, c = "#a29e98"}) => {
	const [pD, pG] = poseSourcils(expr);
	const cle = `${expr}-${dore}`;
	const geo = useMemo(() => {
		const r = alea(821), gs: THREE.BufferGeometry[] = [];
		const c0 = new THREE.Color(dore ? "#e0a020" : nuance(c, 0.62)), c1 = new THREE.Color(dore ? "#fff0a8" : nuance(c, 1.28));
		for (const s of [-1, 1] as const) {
			const P = s < 0 ? pD : pG, N = 9;
			for (let k = 0; k < N; k++) for (const rang of [0, 1]) {
				const u = (k + rang * 0.5) / N, az = s * rad(7 + 36 * u), y = 0.07 + P.dy + P.int + (P.ext - P.int) * u + rang * 0.022 + (r() - 0.5) * 0.012;
				const base = surfTete(az, y, 0.004), n = normTete(az, y);
				const tangente = V(Math.cos(az) * s, 0, -Math.sin(az) * s); // vers la tempe
				const dir = n.clone().multiplyScalar(0.55).add(tangente.multiplyScalar(0.75 + 0.3 * u)).add(V(0, rang ? 0.35 : 0.1 + (r() - 0.5) * 0.3, 0)).normalize();
				gs.push(touffe(base, dir, 0.1 + r() * 0.05 + (u < 0.2 ? 0.02 : 0), 0.042 + r() * 0.012, 0.026, c0, c1, r() * 0.6));
			}
		}
		return mergeGeometries(gs)!;
	}, [cle]);
	const m = dore ? memoM("lr-sourcil-or", () => new THREE.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: 0.3, metalness: 0.3, emissive: "#b88410", emissiveIntensity: 0.55})) : plat("sourcils");
	return <mesh geometry={geo} material={m} castShadow />;
};
/** Barbe grise courte et drue du forgeron : fond de poils peint sur la peau (coque) et touffes à facettes sur les joues, la mâchoire
 *  et le menton, moustache courte au-dessus de la bouche ; la bouche (y −0,33 à −0,45 au milieu) reste dégagée. */
export const BarbeForgeron: React.FC<{c?: string; c2?: string}> = ({c = "#8c8984", c2 = "#c8c4bc"}) => {
	const geo = useMemo(() => {
		const r = alea(831), gs: THREE.BufferGeometry[] = [], C0 = new THREE.Color(nuance(c, 0.6)), C1 = new THREE.Color(c2);
		const pose = (azD: number, y: number, long: number, bas = 0.9, avant = 0.5) => {
			const az = rad(azD), base = surfTete(az, y, -0.004), n = normTete(az, y);
			const dir = n.clone().multiplyScalar(avant).add(V(0, -bas, 0)).normalize();
			gs.push(touffe(base, dir, long, 0.05 + r() * 0.015, 0.03, C0.clone().lerp(C1, r() * 0.25), C1, r() * 0.8));
		};
		for (const s of [-1, 1]) {
			for (let k = 0; k < 5; k++) pose(s * (66 + k * 4 + r() * 3), -0.27 - k * 0.04, 0.09 + r() * 0.03, 0.9, 0.35); // favoris sous le bandeau
			for (let k = 0; k < 7; k++) {const a = 30 + k * 7 + r() * 4; pose(s * a, -0.34 - r() * 0.06 - (a < 40 ? 0.06 : 0), 0.1 + r() * 0.04, 0.8, 0.55);} // joues
			for (let k = 0; k < 8; k++) {const a = 18 + k * 8 + r() * 4; pose(s * a, -0.47 - r() * 0.05, 0.1 + r() * 0.03, 1.0, 0.45);} // mâchoire
			for (let k = 0; k < 3; k++) pose(s * (4 + k * 6), -0.27 - r() * 0.012, 0.075, 1.0, 0.35); // moustache (pointes vers le bas)
		}
		for (let k = 0; k < 7; k++) {const a = (k - 3) * 6 + (r() - 0.5) * 3; pose(a, -0.5 - r() * 0.05, 0.1 + r() * 0.04, 1.0, 0.6);} // menton
		return mergeGeometries(gs)!;
	}, [c, c2]);
	return (<group>
		<Coque cle={`barbe-${c}`} peindre={(g) => {
			for (const s of [-1, 1]) {chemin(g, [[s * 62, -0.24], [s * 84, -0.24], [s * 82, -0.4], [s * 60, -0.56], [s * 30, -0.62], [s * 14, -0.46], [s * 22, -0.34], [s * 50, -0.3]]); poils(g, nuance(c, 0.8), c2, 832 + s);}
			chemin(g, [[-16, -0.45], [16, -0.45], [22, -0.62], [-22, -0.62]]); poils(g, nuance(c, 0.8), c2, 834);
			chemin(g, [[-17, -0.255], [17, -0.255], [19, -0.31], [0, -0.3], [-19, -0.31]]); poils(g, nuance(c, 0.8), c2, 835);
		}} />
		<mesh geometry={geo} material={plat("barbe")} castShadow />
	</group>);
};
/** Cheveux du forgeron : crâne dégarni, couronne de cheveux gris drus sur les côtés et l'arrière (sous et au-dessus du bandeau),
 *  rejetés en arrière, en touffes à facettes sur un fond de poils peint. */
export const CheveuxForgeron: React.FC<{c?: string; c2?: string}> = ({c = "#9a968f", c2 = "#cfcbc3"}) => {
	const geo = useMemo(() => {
		const r = alea(841), gs: THREE.BufferGeometry[] = [], C0 = new THREE.Color(nuance(c, 0.55)), C1 = new THREE.Color(c2);
		for (let k = 0; k < 46; k++) {
			const az = rad((70 + r() * 220) * (r() < 0.5 ? 1 : -1)), haut = r() < 0.62, y = haut ? 0.06 + r() * 0.26 : -0.28 - r() * 0.16;
			if (!haut && Math.abs(az) < rad(95)) continue;
			const n = normTete(az, y), arriere = V(-Math.sin(az) * 0.2, 0, -Math.cos(az)).normalize().multiplyScalar(0.0);
			const versDos = V(0, 0, -1), dir = n.clone().multiplyScalar(0.45).add(versDos.multiplyScalar(0.7)).add(V(0, haut ? -0.35 : -0.9, 0)).add(arriere).normalize();
			gs.push(touffe(surfTete(az, y, -0.005), dir, 0.13 + r() * 0.08, 0.07 + r() * 0.02, 0.035, C0, C1, r()));
		}
		return mergeGeometries(gs)!;
	}, [c, c2]);
	return (<group>
		<Coque cle={`cheveux-forgeron-${c}`} peindre={(g) => {
			for (const s of [-1, 1]) {chemin(g, [[s * 64, 0.34], [s * 120, 0.42], [s * 180, 0.4], [s * 180, -0.44], [s * 120, -0.42], [s * 86, -0.26], [s * 70, -0.02]]); poils(g, nuance(c, 0.85), c2, 842 + s, 2200, -1);}
		}} />
		<mesh geometry={geo} material={plat("cheveux-forgeron")} castShadow />
	</group>);
};
/** Bas du tablier de cuir (extraBassin) : pièce épaisse devant les jambes, de la ceinture aux genoux, un peu évasée. Les jambes la
 *  traversent si elles avancent beaucoup (marche ample) : en marche, `TablierBas` peut s'incliner avec `avance` (degrés). */
export const TablierBas: React.FC<{dore?: boolean; avance?: number}> = ({dore = false, avance = 0}) => {
	const m = memoM(`lr-tablier-${dore}`, () => new THREE.MeshStandardMaterial({roughness: 0.75, map: toile(`lr-tablier-${dore}`, 512, 512, (g) => peindreTablierBas(g, 512, 512, dore))}));
	const geo = useMemo(() => {
		const nx = 8, ny = 6, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const u = i / nx, v = j / ny, w = 1.0 + 0.12 * v, x = (u - 0.5) * 2 * w;
			pos.push(x, 2.06 - 1.22 * v, 0.56 + 0.1 * v + 0.05 * Math.cos((u - 0.5) * Math.PI)); uv.push(u, 1 - v);
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const A = j * (nx + 1) + i, B = A + 1, C = A + nx + 1, D = C + 1; idx.push(A, C, B, B, C, D);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, []);
	return (<group position={[0, 2.06, 0.56]} rotation={[rad(-avance), 0, 0]}><group position={[0, -2.06, -0.56]}>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		<mesh geometry={geo} material={memoM("lr-tablier-dos", () => new THREE.MeshStandardMaterial({color: "#3a2214", side: THREE.BackSide, roughness: 0.9}))} />
	</group></group>);
};
/** Deux gants de cuir glissés dans la ceinture, à droite du ventre (extraBassin). */
export const GantsCeinture: React.FC = () => (<group position={[-0.62, 2.36, 0.6]}>
	{[0, 1].map((i) => <group key={i} position={[i * 0.16, -0.02 * i, 0.03 * i]} rotation={[rad(-8), 0, rad(-8 + i * 14)]}>
		<mesh material={mat4(i ? "#8a5a34" : "#7a4c2a", 0.8)} position={[0, -0.24, 0]} castShadow><boxGeometry args={[0.24, 0.42, 0.07]} /></mesh>
		<mesh material={mat4("#5a3a20", 0.8)} position={[0, -0.02, 0]} castShadow><boxGeometry args={[0.28, 0.12, 0.09]} /></mesh>
		{[-0.075, 0, 0.075].map((x) => <mesh key={x} material={mat4(i ? "#8a5a34" : "#7a4c2a", 0.8)} position={[x, -0.5, 0]} castShadow><boxGeometry args={[0.06, 0.14, 0.06]} /></mesh>)}
	</group>)}
</group>);
/** Taches de peinture d'or sur une main (extraMainD/G) : éclaboussures plates posées sur les faces du poing. */
export const TachesOrMain: React.FC<{graine?: number}> = ({graine = 1}) => {
	const r = alea(851 + graine), t = Array.from({length: 7}, () => [r(), r(), r(), r()]);
	const m = memoM("lr-taches-or", () => new THREE.MeshStandardMaterial({color: "#ffd24a", roughness: 0.3, metalness: 0.3, emissive: "#b88410", emissiveIntensity: 0.5, side: THREE.DoubleSide}));
	return (<group>{t.map(([a, b, c, d], i) => {
		const face = i % 4, x = (a - 0.5) * 0.8, y = -0.25 + b * 0.5, s = 0.08 + c * 0.1;
		const p: [number, number, number] = face === 0 ? [x, y, 0.505] : face === 1 ? [x, y, -0.505] : face === 2 ? [0.505, y, x] : [-0.505, y, x];
		const rot: [number, number, number] = face < 2 ? [0, 0, d * 3] : [0, Math.PI / 2, d * 3];
		return <mesh key={i} material={m} position={p} rotation={rot}><circleGeometry args={[s, 7]} /></mesh>;
	})}</group>);
};

// ================================================================ le directeur
/** Col montant raide de la redingote (extraBuste) : il entoure le bas de la tête sans la toucher (rayon 0,63 à 0,72), boutonné devant,
 *  plus bas devant (y 2,10, sous le menton : la bouche reste visible) que derrière (y 2,22) ; doublure bordeaux, deux boutons
 *  d'argent. `ouvert` 0…1 = col défait (les deux pans s'écartent et se rabattent : la cicatrice de la partie 5). */
export const ColDirecteur: React.FC<{ouvert?: number; c?: string; doublure?: string}> = ({ouvert = 0, c = "#17121a", doublure = "#3e1420"}) => {
	const geo = useMemo(() => {
		const nx = 64, ny = 5, pos: number[] = [], idx: number[] = [], gap = rad(3 + 38 * ouvert);
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const v = j / ny, az = gap + (i / nx) * (Math.PI * 2 - 2 * gap), fr = Math.max(0, Math.cos(az)); // 1 devant, 0 sur les côtés et derrière
			const haut = 2.1 + 0.12 * (1 - Math.cos(az)) / 2 - 0.08 * ouvert * fr;
			// pied elliptique posé sur le haut du torse (2 × 1 : il ne déborde pas devant la poitrine), haut rond autour de la tête
			const k = Math.min(1, v * 1.6), y = 2.0 + (haut - 2.0) * v, ev = ouvert * fr * 0.3 * v * v;
			pos.push(Math.sin(az) * (0.72 + (0.635 - 0.72) * k + ev), y, Math.cos(az) * (0.52 + (0.635 - 0.52) * k + ev));
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const A = j * (nx + 1) + i, B = A + 1, C = A + nx + 1, D = C + 1; idx.push(A, B, C, B, D, C);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, [ouvert]);
	const ext = memoM(`lr-col-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.55, side: THREE.FrontSide}));
	const int = memoM(`lr-colint-${doublure}`, () => new THREE.MeshStandardMaterial({color: doublure, roughness: 0.7, side: THREE.BackSide}));
	const argent = metal("#c8ccd4", 0.25, 0.85);
	return (<group>
		<mesh geometry={geo} material={ext} castShadow receiveShadow />
		<mesh geometry={geo} material={int} />
		{ouvert < 0.1 && [2.02, 2.08].map((y) => <mesh key={y} material={argent} position={[0.05, y, 0.655]}><sphereGeometry args={[0.03, 8, 6]} /></mesh>)}
	</group>);
};

// ================================================================ gardes
/** Hallebarde des gardes de l'école (objetD, tenue debout : hampe verticale qui touche le sol, fer en haut). */
export const Hallebarde: React.FC = () => (
	<group position={[0, 0, 0.15]}>
		<mesh material={mat4("#4a3220", 0.8)} position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 6.2, 8]} /></mesh>
		<mesh material={metal("#b8bcc4", 0.3, 0.7)} position={[0, 4.5, 0]} castShadow><coneGeometry args={[0.1, 0.9, 4]} /></mesh>
		<mesh material={metal("#a8acb4", 0.32, 0.7)} position={[0, 3.85, 0.32]} castShadow><boxGeometry args={[0.04, 0.62, 0.5]} /></mesh>
		<mesh material={metal("#8a8e96", 0.35, 0.7)} position={[0, 3.85, -0.2]} rotation={[rad(-30), 0, 0]} castShadow><coneGeometry args={[0.06, 0.4, 4]} /></mesh>
		<mesh material={metal("#6a6e76", 0.4, 0.6)} position={[0, 3.45, 0]}><cylinderGeometry args={[0.08, 0.08, 0.16, 8]} /></mesh>
	</group>
);
