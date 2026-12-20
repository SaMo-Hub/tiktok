// Personnages de « La boule à neige » v3 (v06, ville-absurde, 18/12/2026) : la petite fille (propriétaire de la boule) et le Père Noël.
// Personnages t4 ordinaires (Perso4 / PersoVif4), à poser à DEUX échelles :
//  - échelle de la ville (dans les `children` de LieuBoule) : tels quels (Léo = 5,2) ;
//  - échelle du salon (géants) : `<Geant>` = le même personnage agrandi de `GEANT` (1 unité de personnage = 30 cm du salon : la fille,
//    taille 0,8, fait 1,25 m ; le Père Noël, taille 1,1, 1,72 m). Posé dans le repère local de LieuBoule (hors des `children` : le
//    salon ne bouge pas avec la boule), pieds sur le plancher `BOULE.sol`. `TeteAuVerre` = tête seule géante placée contre le verre
//    (œil collé, sourire derrière la boule). Les lumières de personnage d'Eclairage4 (`sujets`) sont faites pour des têtes de 1,2 :
//    pour un géant, laisser `sujets` vide et poser `CleGeante` (projecteur à l'échelle du salon).
// Visages : têtes transparentes `tete-fille-1` (œil 34, dent de devant manquante : `VISAGE_PERSO` de VisageAnime, visible sur les
// expressions souriantes `sourire`, `joie`, `rire`, `tendre`) et `tete-perenoel-1` (œil 35, joues rouges permanentes).
// Autres : `noircir(t, k)` (le maire couvert de suie), poses (`POSE_*`, `poseClaque(u)`), `echelleRapetisse(k)`.
import React from "react";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, graine4, mat4} from "./Perso4";
import {IMAGES_VISAGE} from "./Visage4";
import {composerVisage, etatVisage, oeilDeTete} from "./VisageAnime";
import {PersoVif4, Vif} from "./PersoVif4";
import type {V3} from "./Decor4";
import {BOULE, surSphere} from "./LieuBoule";
import {Barbe} from "./AccessoiresVille";
import {BonnetPereNoel, Lunettes} from "./AccessoiresLutins";
import "./TenuesBoule";

const h = React.createElement;
const F = React.Fragment;
const rad = THREE.MathUtils.degToRad;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

// ================================================================ échelles
/** Agrandissement d'un personnage posé dans le salon : 1 unité de personnage = 30 cm (BOULE.ECH = 18 unités par cm). */
export const GEANT = 30 * BOULE.ECH;
/** Taille (Perso4 `taille`) de la fille et du Père Noël. */
export const TAILLE_FILLE = 0.8, TAILLE_PN = 1.1;
/** Échelle du Père Noël pendant qu'il rapetisse : k = 0 géant du salon → 1 petit (`fin`, 0,3 = assez petit pour la fissure), en
 *  géométrique (la vitesse apparente reste constante). */
export const echelleRapetisse = (k: number, fin = 0.3) => GEANT * Math.pow(fin / GEANT, Math.max(0, Math.min(1, k)));

// ================================================================ accessoires des deux personnages
/** Ventre rond du Père Noël (extraBuste, repère du buste : torse de y 0 à 2, face avant à z 0,5) : manteau bombé, bande de fourrure
 *  au milieu, ceinture noire qui fait le tour, boucle d'or. */
const texVentre = (() => {
	let t: THREE.CanvasTexture | null = null;
	return () => {
		if (t) return t;
		const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
		g.fillStyle = "#b3161e"; g.fillRect(0, 0, 512, 256);
		// u = 0,25 = l'avant (+z) d'une SphereGeometry : bande de fourrure verticale
		const r = (() => {let x = 7; return () => {x = (x * 9301 + 49297) % 233280; return x / 233280;};})();
		g.fillStyle = "#f6f3ec"; g.fillRect(128 - 22, 0, 44, 256);
		for (let i = 0; i < 260; i++) {const v = Math.round(206 + r() * 44); g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.9)`; g.beginPath(); g.ellipse(106 + r() * 44, r() * 256, 4 + r() * 5, 3 + r() * 3, r() * 3, 0, 7); g.fill();}
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	};
})();
export const VentrePN: React.FC = () => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({map: texVentre(), roughness: 0.85}), []);
	const noir = mat4("#16121a", 0.55), or = mat4("#f0c445", 0.3, 0.8);
	return (<group>
		<mesh material={m} position={[0, 0.8, 0.26]} scale={[1.0, 0.82, 0.74]} castShadow receiveShadow><sphereGeometry args={[1, 32, 20]} /></mesh>
		<mesh material={noir} position={[0, 0.6, 0.24]} scale={[1.04, 1, 0.77]} castShadow><cylinderGeometry args={[1, 1, 0.26, 40, 1, true]} /></mesh>
		<group position={[0, 0.6, 1.02]}>
			<mesh material={or}><boxGeometry args={[0.36, 0.3, 0.06]} /></mesh>
			<mesh material={noir} position={[0, 0, 0.02]}><boxGeometry args={[0.22, 0.17, 0.05]} /></mesh>
		</group>
	</group>);
};
/** Col de fourrure ajusté (extraBuste) : boudin blanc autour du cou. */
export const ColPN: React.FC = () => <mesh material={mat4("#f6f3ec", 0.95)} position={[0, 2.0, 0.02]} rotation={[rad(90), 0, 0]} scale={[1.45, 0.92, 1]} castShadow receiveShadow><torusGeometry args={[0.55, 0.17, 10, 32]} /></mesh>;
/** Cheveux blancs du Père Noël (extraTete) : touffes duveteuses sur les tempes et la nuque, sous le bord du bonnet (la tête est
 *  chauve : `coiffure` « chauve »). */
export const TouffesPN: React.FC<{c?: string}> = ({c = "#f4f2ec"}) => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.95, flatShading: true}), [c]);
	const pts = React.useMemo(() => {
		const out: [V3, number][] = [];
		for (let i = 0; i < 26; i++) {
			const az = rad(62 + (i / 25) * 236), y = 0.2 - (i % 3) * 0.13 + 0.05 * Math.sin(i * 2.3), r = 0.6 + 0.03 * Math.sin(i * 1.7);
			out.push([[Math.sin(az) * r, y, Math.cos(az) * r], 0.13 + 0.04 * Math.sin(i * 3.1)]);
		}
		return out;
	}, []);
	return (<group>{pts.map(([p, k], i) => <mesh key={i} material={m} position={p} scale={[k, k * 1.15, k]} rotation={[i, i * 0.7, 0]} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>)}</group>);
};
/** Barrettes étoiles jaunes de la fille (extraTete, repère de la tête : centre de la tête, visage vers +z). */
export const BarrettesEtoiles: React.FC = () => {
	const g = React.useMemo(() => {
		const s = new THREE.Shape();
		for (let i = 0; i < 10; i++) {const b = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.07 : 0.16; const x = Math.cos(b) * rr, y = Math.sin(b) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y);}
		return new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1});
	}, []);
	const m = mat4("#f8d230", 0.35, 0.1);
	return (<group>{[-1, 1].map((k) => <mesh key={k} geometry={g} material={m} position={[k * 0.5, 0.36, 0.3]} rotation={[0, k * rad(40), k * rad(-12)]} />)}</group>);
};

// ================================================================ les personnages
/** Hauteur des lunettes du Père Noël (centre des verres, repère de la tête) : sur la ligne des yeux. */
const LUNETTES_Y = 0.02;
/** Moustache du Père Noël remontée, pointes relevées (19/12/2026) : la bouche se voit dessous (`VISAGE_PERSO.perenoel` de VisageAnime). */
const MOUSTACHE_DY = 0.05, MOUSTACHE_RELEVE = 0.05;
/** La petite fille, 8 ans (1,25 m), propriétaire de la boule : deux couettes châtain doré, barrettes étoiles, pyjama bleu ciel à étoiles
 *  jaunes (même tissu que la manche de `MainEnfant`), chaussons roses ; œil 34 (09 en œil d'enfant rond, cils) ; **une dent de devant
 *  en moins** (visible dès qu'elle sourit). Même peau que `MainEnfant` (#f5cdb2). Jamais nommée. */
export const FILLE: Tenue4 = {...tete("fille", -0.046), peau: "#f5cdb2", iris: "#4a8ae0", cheveux: "#6e3c1e", cheveux2: "#8e5228", coiffure: "couettes", taille: TAILLE_FILLE,
	habit: {type: "mesure", modele: "pyjamaFille", c1: "#a6d2f2", poignet: "#8cc0e8"}, extraTete: h(BarrettesEtoiles)};
/** Le Père Noël (1,72 m) : manteau rouge ajusté à fourrure blanche et ceinture noire, ventre rond, bonnet, barbe blanche épaisse,
 *  lunettes rondes dorées, joues rouges, bottes noires ; œil 35 (doux, coin externe tombant). */
export const PERE_NOEL: Tenue4 = {...tete("perenoel", -0.093), peau: "#f6d2bc", iris: "#5a8ad8", cheveux: "#f2f0ea", cheveux2: "#ffffff", coiffure: "chauve", taille: TAILLE_PN,
	habit: {type: "mesure", modele: "pereNoel", c1: "#b3161e", poignet: "#f6f3ec", botte: "#141216"}, jupe: "#b3161e", jupeModele: "pereNoel", jupeLong: 0.46,
	extraTete: h(F, null, h("group", {position: [0, -0.02, 0.02], scale: [1.16, 1.12, 1.22]}, h(Barbe, {c: "#fbfaf6", c2: "#d6d2cc", longueur: 1.2, moustacheDy: MOUSTACHE_DY, moustacheReleve: MOUSTACHE_RELEVE})),
		h(Lunettes, {y: LUNETTES_Y, r: 0.2, ecart: 0.27, c: "#d4aa52"}), h(TouffesPN), h(BonnetPereNoel, {c: "#b3161e", bas: 0.22})),
	extraBuste: h(F, null, h(VentrePN), h(ColPN))};
/** Le Père Noël sans bonnet (dans le salon, il l'a posé ? non : variante pour la loupe très proche) — gardé pour les gros plans du visage
 *  où le bonnet sort du cadre : rendu identique sinon. */
export const PERE_NOEL_TETE_NUE: Tenue4 = {...PERE_NOEL, extraTete: h(F, null, h("group", {position: [0, -0.02, 0.02], scale: [1.16, 1.12, 1.22]}, h(Barbe, {c: "#fbfaf6", c2: "#d6d2cc", longueur: 1.2, moustacheDy: MOUSTACHE_DY, moustacheReleve: MOUSTACHE_RELEVE})),
	h(Lunettes, {y: LUNETTES_Y, r: 0.2, ecart: 0.27, c: "#d4aa52"}), h(TouffesPN))};

/** Le maire (ou n'importe qui) couvert de suie : `k` 0…1 mélange toutes les couleurs (peau, cheveux, habit, jupe) vers un noir de
 *  charbon ; les yeux restent blancs (Visage4 éclaircit le blanc des yeux sur une peau foncée). Les accessoires 3D (`extraTete`, …)
 *  gardent leur couleur : à `k` ≥ 0,6, passer `extra: false` pour les retirer (chapeau tombé) ou les garder pour le gag. */
export const noircir = (t: Tenue4, k = 1, o: {extra?: boolean} = {}): Tenue4 => {
	const n = (c?: string) => c === undefined ? c : "#" + new THREE.Color(c).lerp(new THREE.Color("#1a1614"), Math.max(0, Math.min(1, k))).getHexString();
	const hb = {...t.habit} as Record<string, unknown>;
	for (const cle of Object.keys(hb)) if (typeof hb[cle] === "string" && /^#/.test(hb[cle] as string)) hb[cle] = n(hb[cle] as string);
	return {...t, peau: n(t.peau)!, cheveux: n(t.cheveux)!, cheveux2: n(t.cheveux2), jupe: n(t.jupe), echarpe: n(t.echarpe), habit: hb as Tenue4["habit"],
		...(o.extra === false ? {extraTete: undefined, extraBuste: undefined} : {})};
};

// ================================================================ poses
/** La fille tient une feuille à deux mains devant elle (plaquée contre la boule : la feuille se pose à part, `FeuilleFille`). */
export const POSE_FEUILLE: Angles4 = {brasD: [78, 8, 22, 10, 0], brasG: [78, 8, 22, 10, 0], cou: [6, 0, 0]};
/** La fille lève la main droite devant son œil, deux doigts pincés (la lettre minuscule) ; regarde sa main. */
export const POSE_PINCE: Angles4 = {brasD: [84, 34, 56, 0, 10], brasG: [6, 4, 10, 0, 0], cou: [-4, -26, 4], taille: [0, 0, -4]};
/** La fille penchée vers la boule, mains sur les genoux (son visage à hauteur de la boule) : poser le personnage de façon que la tête
 *  arrive devant le verre. */
export const POSE_PENCHEE: Angles4 = {taille: [24, 0, 0], brasD: [30, 6, 30, 10, 0], brasG: [30, 6, 30, 10, 0], jambeD: [-14, 18], jambeG: [-14, 18], cou: [-16, 0, 0]};
/** La fille tient le tube de colle devant la boule (main droite tendue), l'autre main sur la commode. */
export const POSE_COLLE: Angles4 = {brasD: [70, 4, 30, 14, 0], brasG: [40, 10, 40, 6, 0], cou: [12, 6, 0], taille: [8, 0, 0]};
/** Le Père Noël tient la loupe devant son œil droit (main droite) et la lettre minuscule de la gauche, plus bas. */
export const POSE_LOUPE: Angles4 = {brasD: [62, -20, 74, 34, 0], brasG: [50, 4, 50, 26, 0], cou: [16, 0, 0], taille: [22, 0, 0]};
/** Le Père Noël pose la main gauche sur la tête de la fille (placée à sa gauche, `PN_FILLE_ECART`), clin d'œil (`expr` malice). */
export const POSE_MAIN_TETE: Angles4 = {brasG: [62, 30, 28, -8, -12], brasD: [6, 4, 14, 0, 0], cou: [8, 16, 4], taille: [4, 6, 0]};
/** Position de la fille par rapport au Père Noël pour `POSE_MAIN_TETE` (repère du Père Noël, en unités de personnage). */
export const PN_FILLE_ECART: V3 = [2.75, 0, 1.6];
/** Rire du Père Noël (mains sur le ventre, tête en arrière) ; `t` en s : le ventre tressaute. */
export const poseRirePN = (t: number): Angles4 => {const s = Math.sin(t * 16) * 0.5 + 0.5; return {brasD: [34, 10, 64, 70, 0], brasG: [34, 10, 64, 70, 0], cou: [-16 - 4 * s, 0, 0], taille: [-6 - 3 * s, 0, 0], racine: [0.04 * s, 0, 0]};};
/** Soupir du Père Noël (épaules qui tombent, tête qui penche) ; `k` 0…1. */
export const poseSoupirPN = (k: number): Angles4 => ({brasD: [4, 2, 10, 0, 0], brasG: [4, 2, 10, 0, 0], cou: [18 * k, 0, 8 * k], taille: [8 * k, 0, 0], epaules: [0, -0.12 * k, 0]});
/** Claquement de doigts (main droite levée à hauteur d'épaule) : `u` = s depuis le claquement (anticipation de −0,35 à 0, impact à 0,
 *  suivi jusqu'à 0,5). Le point de l'éclair : `repereMain4(props, -1)` (main droite). */
export const poseClaque = (u: number): Angles4 => {
	const k = u < -0.35 ? 0 : u < 0 ? (u + 0.35) / 0.35 : 1, f = u < 0 ? 0 : Math.exp(-u * 8) * Math.sin(u * 40);
	return {brasD: [60 + 62 * k + 6 * f, 38, 64 - 20 * k + 10 * f, 0, 20 * k], brasG: [8, 6, 16, 0, 0], cou: [-6 * k, 14, 0], taille: [0, 0, 6 * k]};
};

// ================================================================ géants : poser un personnage dans le salon
export type PropsGeant = Perso4Props & Vif & {/** agrandissement (défaut GEANT) */ ech?: number; /** couche vivante (défaut oui) */ vivant?: boolean};
/** Un personnage à l'échelle du salon (voir l'en-tête) : `pos` dans le repère local de LieuBoule (en général `cm(x, 0, z)` = pieds sur
 *  le plancher), `lacet` en degrés (180 = tourné vers la boule depuis l'avant, +z) ; toutes les autres props de Perso4 / PersoVif4. */
export const Geant: React.FC<PropsGeant> = ({ech = GEANT, pos, lacet, vivant = true, ...p}) => (
	<group position={pos as V3} rotation={[0, rad(lacet), 0]} scale={ech}>
		{vivant ? <PersoVif4 {...p} pos={[0, 0, 0]} lacet={0} /> : <Perso4 {...p} pos={[0, 0, 0]} lacet={0} />}
	</group>
);
/** Repères du visage d'une tête (unités de tête, taille 1, centre de la tête) : œil droit (à l'écran, à gauche), œil gauche, bouche. */
export const POINTS_VISAGE = {oeilD: [-0.29, 0.08, 0.6] as V3, oeilG: [0.29, 0.08, 0.6] as V3, bouche: [0, -0.36, 0.6] as V3, visage: [0, -0.05, 0.6] as V3};
/** Où poser une tête géante contre le verre : le point `vise` du visage (POINTS_VISAGE) à `d` unités du verre (0 = collé), en face de
 *  (lat, lon) de la sphère, la tête tournée vers le centre de la boule ; `roulis` en degrés (tête penchée). Renvoie position et
 *  quaternion du centre de la tête (repère local de LieuBoule, boule non déplacée). */
export const placeTeteVerre = (lat: number, lon: number, d: number, ech: number, vise: V3 = POINTS_VISAGE.oeilD, roulis = 0) => {
	const C = new THREE.Vector3(...BOULE.C), P = new THREE.Vector3(...surSphere(lat, lon, d)), n = P.clone().sub(C).normalize();
	// repère de la tête : visage (+z) vers −n, haut proche de +y
	const z = n.clone().negate(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x).normalize();
	const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rad(roulis)));
	const centre = P.clone().sub(new THREE.Vector3(...vise).multiplyScalar(ech).applyQuaternion(q));
	return {p: centre.toArray() as V3, q};
};
export type PropsTeteVerre = Omit<Perso4Props, "pos" | "lacet"> & {lat: number; lon: number; /** distance du point visé au verre (0 = collé) */ d?: number;
	/** point du visage posé au plus près du verre (POINTS_VISAGE) */ vise?: V3; roulis?: number;
	/** agrandissement (défaut GEANT × taille × ECH_TETE_VERRE) */ ech?: number};
// ---- visage en haute définition pour les très gros plans (la texture de tête de Perso4 fait 2048 × 1024 pour tout le tour : un œil y
// tient en ~140 px, flou quand il remplit l'image). Même dessin, mêmes états (VisageAnime), mais le visage plat 1800 × 1800 est posé
// tel quel sur une coque qui épouse le devant de la tête (même profil, rayon × 1,004) : un œil y tient en ~400 px.
const GEO_VISAGE_HD = (() => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2((R - C + Math.cos(a) * C) * 1.004, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2((R - C + Math.cos(a) * C) * 1.004, H - C + Math.sin(a) * C));}
	const g = new THREE.LatheGeometry(pts, 72, -rad(86), rad(172)), p = g.getAttribute("position"), uv = g.getAttribute("uv");
	// même projection que Visage4 : x de l'image = 0,5 + 0,5 sin(θ) ; y = hauteur
	for (let i = 0; i < p.count; i++) {const th = Math.atan2(p.getX(i), p.getZ(i)); uv.setXY(i, 0.5 + 0.5 * Math.sin(th), (p.getY(i) + H) / (2 * H));}
	g.computeVertexNormals(); return g;
})();
const TEX_HD = new Map<string, THREE.CanvasTexture>();
const VisageHD: React.FC<Omit<Perso4Props, "pos" | "lacet">> = (p) => {
	const img = p.visageImage ? IMAGES_VISAGE[p.visageImage] : undefined, n = p.visageImage ? oeilDeTete(p.visageImage) : null;
	const mat = React.useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.55, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), []);
	if (!img || !n) return null;
	const oa = {image: img, nom: n, yeuxY: p.visageYeuxY ?? 0, boucheY: p.visageBoucheY ?? 0, expr: p.expr ?? "neutre", t: p.t, graine: graine4(p.nom), ouverts: p.ouverts, parle: p.parle ?? 0, regard: p.regard ?? [0, 0] as [number, number]};
	const s = etatVisage(oa), cle = `${p.visageImage}-${s.cle}`;
	let tx = TEX_HD.get(cle);
	if (!tx) {
		const c = document.createElement("canvas"); c.width = c.height = 1800; c.getContext("2d")!.drawImage(composerVisage(oa, s), 0, 0);
		tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; TEX_HD.set(cle, tx);
		if (TEX_HD.size > 24) {const k = TEX_HD.keys().next().value!; TEX_HD.get(k)!.dispose(); TEX_HD.delete(k);}
	}
	mat.map = tx; mat.needsUpdate = true;
	return <mesh geometry={GEO_VISAGE_HD} material={mat} renderOrder={2} />;
};
/** Triche d'échelle des têtes collées au verre (vues de dedans) : à l'échelle exacte, l'œil de la fille (9 cm, têtes R6) est plus large
 *  que l'image filmée de l'intérieur de la boule (22 cm de diamètre utile) ; à 0,4, l'œil fait ~4 cm et tient dans le cadre. Le
 *  raccord avec les plans de dehors (échelle exacte) ne se voit pas. `ech` explicite = GEANT × taille pour l'échelle exacte. */
export const ECH_TETE_VERRE = 0.4;
/** Tête seule géante derrière le verre (vue de dedans : l'œil collé, le sourire ; vue de dehors : de dos). Repère local de LieuBoule.
 *  `hd` (défaut oui) = visage haute définition (tête unie + `VisageHD`), indispensable quand un œil ou la bouche remplit l'image. */
export const TeteAuVerre: React.FC<PropsTeteVerre & {hd?: boolean}> = ({lat, lon, d = 0, vise, roulis = 0, ech, hd = true, ...p}) => {
	const E = ech ?? GEANT * (p.taille ?? 1) * ECH_TETE_VERRE;
	const {p: c, q} = placeTeteVerre(lat, lon, d, E, vise, roulis);
	return (<group position={c} quaternion={q} scale={E}>
		<Perso4 {...p} taille={1} pos={[0, 0, 0]} lacet={0} teteSeule ampl={0} visageNu={hd || p.visageNu} />
		{hd && <group position={[0, 0, 0]}><VisageHD {...p} /></group>}
	</group>);
};
/** Clé de lumière pour un géant (projecteur à l'échelle du salon, sans décroissance) : `sujet` (repère local), `de` = direction depuis le
 *  sujet (normalisée en interne), `d` distance, `i` intensité, `c` couleur, `angle` en degrés. À poser à côté du géant. */
export const CleGeante: React.FC<{sujet: V3; de: V3; d?: number; i?: number; c?: string; angle?: number; ombre?: boolean}> = ({sujet, de, d = 4000, i = 2, c = "#ffe6c8", angle = 22, ombre = false}) => {
	const L = React.useMemo(() => {const l = new THREE.SpotLight(); l.decay = 0; l.penumbra = 0.7; return l;}, []);
	const v = new THREE.Vector3(...de).normalize().multiplyScalar(d).add(new THREE.Vector3(...sujet));
	L.position.copy(v); L.target.position.set(...sujet); L.target.updateMatrixWorld(); L.intensity = i; L.color.set(c); L.angle = rad(angle); L.distance = d * 2.5; L.castShadow = ombre;
	return <><primitive object={L} /><primitive object={L.target} /></>;
};
