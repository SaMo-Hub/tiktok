// Personnage « tête ronde » de la chaîne « Et si tu… ». Version 3 (14/12/2026) : étalon relevé image par image sur la
// vidéo « vitesse » de la chaîne TOI (références dans references/toi/) — trait indigo fin et régulier, ombrage en deux tons
// avec reflet clair, bras et jambes articulés (coude, genou), mains gantées à doigts, sweat détaillé (capuche, cordons,
// poche surpiquée, bords-côtes). Sert de base de qualité ; le style propre de la chaîne s'en dérivera.
import React, {useEffect, useState} from "react";
import {continueRender, delayRender, staticFile} from "remotion";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {plusClair, plusFonce, toile} from "./Textures";
import {Bouche, Expression, Regard, bouche as calqueBouche, levres, yeux as calqueYeux} from "./Visages";

const rad = THREE.MathUtils.degToRad;
export const ENCRE = "#2a1487";

// ---------------------------------------------------------------- chargement (fonte)
let chargement: Promise<void> | null = null;
const charger = () => {
	if (!chargement) {
		const fonte = new FontFace("Outfit", `url(${staticFile("Outfit-Black.ttf")})`, {weight: "900"});
		chargement = fonte.load().then((f) => {document.fonts.add(f);});
	}
	return chargement;
};
/** À appeler une fois dans la scène : bloque le rendu jusqu'au chargement, puis force un redessin. */
export const usePret = () => {
	const [h] = useState(() => delayRender("fonte"));
	const [pret, setPret] = useState(false);
	const {advance} = useThree();
	useEffect(() => {charger().then(() => setPret(true));}, []);
	useEffect(() => {if (pret) {advance(performance.now()); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}}, [pret, advance, h]);
	return pret;
};

// ---------------------------------------------------------------- matières
const matieres = new Map<string, THREE.Material>();
/** Matière éclairée des décors. */
export const mat = (couleur: string, rug = 0.75, emissif = 0) => {
	const cle = `${couleur}-${rug}-${emissif}`;
	let m = matieres.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({color: couleur, roughness: rug, emissive: emissif ? couleur : "#000000", emissiveIntensity: emissif}); matieres.set(cle, m);}
	return m;
};
// Technique relevée sur TOI (14/12/2026) : les personnages ne sont PAS éclairés. Chaque pièce est une couleur plate ;
// les « reflets » sont des formes nettes dessinées par rapport à la caméra (un cœur plus clair au milieu de la manche,
// identique sur les deux bras), la tête a un liseré lilas très doux sur son pourtour, le torse un léger dégradé vertical.
const VERT = "varying vec3 vN; varying vec2 vUv; void main() { vN = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const FRAG = `uniform vec3 couleur; uniform vec3 couleur2; uniform vec3 coeur; uniform vec3 bord; uniform vec3 encre;
uniform float seuil; uniform float largeur; uniform float degr; uniform float coupe; uniform float trait1; uniform float trait2; uniform float ept; uniform float axe;
varying vec3 vN; varying vec2 vUv;
void main() {
	float nv = abs(normalize(vN).z);
	float sc = mix(vUv.x, vUv.y, axe);
	bool apres = sc > coupe;
	vec3 c = apres ? couleur2 : mix(couleur, coeur, smoothstep(seuil - 0.012, seuil + 0.012, nv));
	if (largeur > 0.0) c = mix(bord, c, smoothstep(0.0, largeur, nv));
	c *= 1.0 - degr * (1.0 - vUv.y);
	if (abs(sc - trait1) < ept || abs(sc - trait2) < ept) c = encre;
	gl_FragColor = vec4(c, 1.0);
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
/** `coupe` : au-delà de cette position le long de la pièce, la couleur devient `couleur2` (manche courte → peau).
 * `traits` : positions des traits d'encre dessinés sur la pièce (poignet, bord du sweat, ourlet). `axe` 0 = le long d'un tube, 1 = la hauteur. */
export type Teinte = {coeur?: string; seuil?: number; bord?: string; largeur?: number; degr?: number; couleur2?: string; coupe?: number; traits?: number[]; ept?: number; axe?: 0 | 1};
const aplats = new Map<string, THREE.Material>();
/** Couleur plate non éclairée, avec en option un cœur (forme nette face caméra), un liseré de pourtour et un dégradé vertical. */
export const teinte = (couleur: string, o: Teinte = {}) => {
	const cle = `${couleur}|${o.coeur}|${o.seuil}|${o.bord}|${o.largeur}|${o.degr}|${o.couleur2}|${o.coupe}|${o.traits}|${o.ept}|${o.axe}`;
	let m = aplats.get(cle);
	if (!m) {
		m = new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: {
			couleur: {value: new THREE.Color(couleur)}, coeur: {value: new THREE.Color(o.coeur ?? couleur)}, bord: {value: new THREE.Color(o.bord ?? couleur)},
			seuil: {value: o.coeur ? (o.seuil ?? 0.8) : 2}, largeur: {value: o.bord ? (o.largeur ?? 0.5) : 0}, degr: {value: o.degr ?? 0},
			couleur2: {value: new THREE.Color(o.couleur2 ?? couleur)}, coupe: {value: o.coupe ?? 2}, encre: {value: new THREE.Color(ENCRE)},
			trait1: {value: o.traits?.[0] ?? -1}, trait2: {value: o.traits?.[1] ?? -1}, ept: {value: o.ept ?? 0.012}, axe: {value: o.axe ?? 0},
		}});
		aplats.set(cle, m);
	}
	return m;
};
/** Couleur plate simple (les anciens paramètres d'ombre et de reflet sont ignorés). */
export const aplat = (couleur: string, _ombre?: string, _reflet?: string, _doux?: number) => teinte(couleur);
/** Contour d'encre : coque retournée poussée le long des normales, d'épaisseur constante. */
const EPAISSEUR = 0.02;
const MAT_ENCRE = new THREE.ShaderMaterial({
	side: THREE.BackSide,
	uniforms: {couleur: {value: new THREE.Color(ENCRE)}, ep: {value: EPAISSEUR}},
	vertexShader: "uniform float ep; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * (ep + 0.0023 * -mv.z); gl_Position = projectionMatrix * mv; }",
	fragmentShader: "uniform vec3 couleur; void main() { gl_FragColor = vec4(couleur, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
});

// ---------------------------------------------------------------- géométries
/** Tube de révolution aux bords arrondis (rayon en haut, en bas, hauteur). Les normales sont continues, donc le
 * contour d'encre ne se déchire pas aux arêtes comme sur un cylindre. */
const tube = (rh: number, rb: number, h: number, a = 0.07) => {
	const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, -h / 2)];
	for (let i = 0; i <= 6; i++) {const u = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(rb - a + Math.sin(u) * a, -h / 2 + a - Math.cos(u) * a));}
	for (let i = 0; i <= 6; i++) {const u = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(rh - a + Math.cos(u) * a, h / 2 - a + Math.sin(u) * a));}
	pts.push(new THREE.Vector2(0.0001, h / 2));
	return new THREE.LatheGeometry(pts, 28);
};
const R = 1.0; // rayon de la tête
const HANCHE = 1.72, TORSE = 1.62, EPAULE = TORSE - 0.3, DEMI_EPAULES = 0.78, LJ1 = 0.8, LJ2 = 0.78;
const GEO = {
	tete: new THREE.SphereGeometry(R, 56, 40),
	visage: new THREE.SphereGeometry(R * 1.004, 40, 28, Math.PI / 2 - 1.24, 2.48, Math.PI / 2 - 1.2, 2.48),
	torse: new RoundedBoxGeometry(1.32, TORSE, 0.92, 7, 0.4),
	col: new THREE.TorusGeometry(0.56, 0.2, 16, 40),
	bord: new RoundedBoxGeometry(1.325, 0.3, 0.925, 5, 0.13),
	ourlet: tube(0.348, 0.352, 0.2, 0.09),
	short: tube(0.74, 0.78, 0.86, 0.16),
	molletNu: tube(0.2, 0.3, 0.98, 0.1),
	couture: new THREE.BoxGeometry(0.035, 1.9, 0.02),
	brasHaut: new THREE.CapsuleGeometry(0.25, 0.48, 6, 18),
	avantBras: new THREE.CapsuleGeometry(0.25, 0.46, 6, 18),
	poignet: tube(0.253, 0.253, 0.2, 0.07),
	paume: new RoundedBoxGeometry(0.52, 0.36, 0.3, 5, 0.14),
	doigt: new THREE.CapsuleGeometry(0.075, 0.15, 5, 12),
	pouce: new THREE.CapsuleGeometry(0.08, 0.17, 5, 12),
	meche: new RoundedBoxGeometry(0.36, 0.24, 0.5, 3, 0.1),
	cuisse: tube(0.34, 0.34, 1.06, 0.1),
	mollet: tube(0.34, 0.345, 1.06, 0.1),
	rotule: new THREE.SphereGeometry(0.335, 18, 12),
	pied: new RoundedBoxGeometry(0.46, 0.3, 0.72, 5, 0.14),
	boitier: new RoundedBoxGeometry(0.46, 0.5, 0.14, 4, 0.06),
	cordon: new THREE.CapsuleGeometry(0.055, 0.46, 5, 12),
	embout: new THREE.CapsuleGeometry(0.07, 0.1, 5, 12),
	boule: new THREE.SphereGeometry(1, 24, 16),
	epaules: new THREE.CapsuleGeometry(0.285, DEMI_EPAULES * 2, 8, 20),
	plateau: new RoundedBoxGeometry(1.5, 0.62, 1.42, 4, 0.12),
};
/** Membre d'un seul tenant : un tube lisse de l'articulation haute à l'extrémité, plié en douceur au milieu (coude ou
 * genou). Une seule pièce = un seul contour, donc aucune séparation visible, comme un bras dessiné d'un trait. */
const membres = new Map<string, THREE.BufferGeometry>();
const membre = (l1: number, l2: number, pli: number, r: number) => {
	const a = Math.round(pli / 2) * 2, cle = `${l1}-${l2}-${a}-${r}`;
	let g = membres.get(cle);
	if (!g) {
		const A = new THREE.Vector3(0, 0, 0), E = new THREE.Vector3(0, -l1, 0);
		const B = E.clone().add(new THREE.Vector3(0, -l2, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), rad(a)));
		const C = E.clone().multiplyScalar(2).sub(A.clone().add(B).multiplyScalar(0.5));
		g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, C, B), 28, r, 18, false);
		membres.set(cle, g);
	}
	return g;
};
const BOUT = new THREE.SphereGeometry(1, 18, 12);
/** Fait passer tout un groupe DEVANT ce qui se trouve jusqu'à `d` unités derrière lui, sans le déplacer : la tête reste
 * enfoncée dans le corps mais se dessine par-dessus, contour complet, comme un calque de dessin 2D. Le décalage ne joue
 * que sur la profondeur (polygonOffset réglé à chaque tracé d'après la distance à la caméra). */
const devant = (d: number) => (g: THREE.Object3D | null) => {
	if (!g) return;
	const centre = new THREE.Vector3();
	g.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		m.onBeforeRender = (_r, _s, camera, _g, material) => {
			const z = Math.max(1, camera.position.distanceTo(m.getWorldPosition(centre)));
			const proche = (camera as THREE.PerspectiveCamera).near;
			material.polygonOffset = true; material.polygonOffsetFactor = 0;
			material.polygonOffsetUnits = -(d * proche / (z * z)) * 16777216;
		};
		m.onAfterRender = (_r, _s, _c, _g, material) => {material.polygonOffset = false; material.polygonOffsetUnits = 0;};
	});
};
/** Volume + son contour d'encre. */
const Vol: React.FC<{geo: THREE.BufferGeometry; m: THREE.Material; pos?: [number, number, number]; scale?: [number, number, number]; rot?: [number, number, number]; ombre?: boolean; trait?: boolean}> =
	({geo, m, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0], ombre = true, trait = true}) => (
	<group position={pos} rotation={rot} scale={scale}>
		<mesh geometry={geo} material={m} castShadow={ombre} />
		{trait && <mesh geometry={geo} material={MAT_ENCRE} />}
	</group>
);
/** Poche kangourou : contour d'encre et surpiqûres claires, plaquée sur le devant du sweat. */
const poche = (couleur: string) => toile(`poche-${couleur}`, 256, 180, (g) => {
	g.lineJoin = "round"; g.lineCap = "round";
	g.strokeStyle = ENCRE; g.lineWidth = 7;
	g.beginPath(); g.moveTo(62, 12); g.lineTo(194, 12); g.lineTo(244, 150); g.lineTo(12, 150); g.closePath(); g.stroke();
	g.strokeStyle = plusClair(couleur, 1.5); g.lineWidth = 7; g.setLineDash([13, 12]);
	g.beginPath(); g.moveTo(72, 34); g.lineTo(40, 124); g.stroke();
	g.beginPath(); g.moveTo(184, 34); g.lineTo(216, 124); g.stroke();
});
/** Écran de la montre. */
const ecran = () => toile("ecran-montre", 128, 128, (g) => {
	g.fillStyle = "#211a52"; g.fillRect(0, 0, 128, 128);
	g.fillStyle = "#fff6d8"; g.font = "900 50px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("500", 64, 62);
	g.fillStyle = "#ffcc33"; g.font = "900 24px Outfit, sans-serif"; g.fillText("km/h", 64, 100);
	g.fillStyle = "#ffcc33"; g.fillRect(54, 14, 20, 16);
});
/** Mèches peintes sur le dessus des cheveux en brosse. */
const meches = (couleur: string) => toile(`meches-${couleur}`, 256, 128, (g) => {
	g.fillStyle = couleur; g.fillRect(0, 0, 256, 128);
	g.strokeStyle = "#8d86b8"; g.lineCap = "round";
	for (let i = 0; i < 46; i++) {const x = (i * 37.7) % 256, y = 14 + ((i * 53.3) % 60), l = 14 + ((i * 17.1) % 34); g.lineWidth = 2 + (i % 3); g.globalAlpha = 0.5 + (i % 4) * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ((i % 5) - 2), y + l); g.stroke();}
}, [2, 1]);

// ---------------------------------------------------------------- coiffures
export type Coiffure = "epi" | "brosse" | "plateau" | "carre" | "couettes" | "couronne" | "chignon" | "boucles" | "meche" | "chauve";
type Touffe = [number, number, number, number, number, number]; // x y z, sx sy sz
const COIFFURES: Record<Coiffure, Touffe[]> = {
	epi: [[0.05, 0.98, 0.1, 0.2, 0.34, 0.2], [-0.2, 0.93, 0.0, 0.17, 0.26, 0.17], [0.28, 0.9, 0.02, 0.16, 0.24, 0.16]],
	brosse: [[0, 0.78, -0.05, 0.86, 0.42, 0.84], [0, 0.5, -0.5, 0.9, 0.6, 0.6]],
	plateau: [],
	carre: [[0, 0.5, -0.12, 1.08, 0.74, 1.02], [-0.86, -0.1, -0.05, 0.34, 0.7, 0.62], [0.86, -0.1, -0.05, 0.34, 0.7, 0.62], [0, 0.72, 0.62, 0.74, 0.26, 0.4]],
	couettes: [[0, 0.56, -0.14, 1.04, 0.66, 0.98], [0, 0.74, 0.6, 0.7, 0.24, 0.4], [-1.18, 0.3, -0.1, 0.36, 0.5, 0.36], [1.18, 0.3, -0.1, 0.36, 0.5, 0.36]],
	couronne: [[-0.92, 0.1, -0.2, 0.26, 0.4, 0.56], [0.92, 0.1, -0.2, 0.26, 0.4, 0.56], [0, 0.12, -0.9, 0.8, 0.4, 0.26]],
	chignon: [[0, 0.52, -0.14, 1.06, 0.7, 1.0], [0, 1.2, -0.3, 0.4, 0.36, 0.4], [0, 0.72, 0.6, 0.76, 0.26, 0.4]],
	boucles: [[0, 0.7, -0.1, 0.95, 0.55, 0.9], [-0.6, 0.85, 0.3, 0.4, 0.38, 0.4], [0.6, 0.85, 0.3, 0.4, 0.38, 0.4], [0, 1.02, 0.2, 0.44, 0.36, 0.44],
		[-0.9, 0.4, -0.1, 0.4, 0.44, 0.44], [0.9, 0.4, -0.1, 0.4, 0.44, 0.44], [-0.4, 0.5, -0.8, 0.46, 0.46, 0.4], [0.4, 0.5, -0.8, 0.46, 0.46, 0.4]],
	meche: [[0, 0.6, -0.14, 1.03, 0.6, 0.98], [0.3, 0.74, 0.62, 0.62, 0.24, 0.38], [-0.5, 0.8, 0.5, 0.36, 0.2, 0.34]],
	chauve: [],
};

// ---------------------------------------------------------------- le personnage
export type Tenue = {tete: string; haut: string; hautType?: "sweat" | "tee" | "chemise" | "gilet"; bas: string; basType?: "pantalon" | "short"; chaussures: string; cheveux: string; coiffure: Coiffure;
	taille?: number; carrure?: number; joues?: boolean; lunettes?: boolean; moustache?: string; casquette?: string; bande?: string; cordons?: string; montre?: string; bonnet?: [string, string]};
/** Angles en degrés. Bras : [vers l'avant, écart du corps, pli du coude]. Jambe : angle, ou [angle, pli du genou]. */
export type Angles = {cou?: [number, number, number]; brasD?: [number, number, number?]; brasG?: [number, number, number?]; jambeD?: number | [number, number]; jambeG?: number | [number, number]; buste?: [number, number]; poings?: boolean};
export type PersoProps = Tenue & {
	nom: string; pos: THREE.Vector3 | [number, number, number]; lacet: number; t: number;
	yeux?: Expression; bouche?: Bouche; regard?: Regard; ouverts?: boolean; energie?: number; a?: Angles; ampl?: number; couche?: boolean; dort?: boolean; assis?: boolean;
};
export const graine = (nom: string) => [...nom].reduce((s, c) => s + c.charCodeAt(0), 0) % 23;
const cligne = (t: number, g: number) => ((t + g * 0.77) % (2.6 + (g % 5) * 0.35)) < 0.12;
export const Perso: React.FC<PersoProps> = (p) => {
	const g = graine(p.nom);
	const am = p.ampl ?? 1, t = p.t, e = p.energie ?? 0;
	const a = p.a ?? {};
	const cou = [(a.cou?.[0] ?? 0) + Math.sin(t * 2.7 + g * 3) * 2.5 * am + e * 5, (a.cou?.[1] ?? 0) + Math.sin(t * 1.1 + g) * 5 * am + Math.sin(t * 2.6 + g) * 5 * e,
		(a.cou?.[2] ?? 0) + Math.sin(t * 1.9 + g * 1.5) * 3 * am];
	const buste = [(a.buste?.[0] ?? 0) + Math.sin(t * 2.1 + g) * 1.4 * am, (a.buste?.[1] ?? 0) + Math.sin(t * 0.9 + g * 2) * 2.5 * am];
	const balance = Math.sin(t * 2.1 + g) * 3 * am;
	const souffle = 1 + Math.sin(t * 2.2 + g) * 0.012 * am;
	const ferme = !!p.dort || (!p.ouverts && cligne(t, g));
	const texYeux = calqueYeux(p.yeux ?? "neutre", p.regard ?? "centre", ferme, !!p.joues);
	const texBouche = calqueBouche(e > 0 ? levres(t, e, p.bouche ?? "ferme") : (p.bouche ?? "ferme"));
	const type = p.hautType ?? "sweat", nu = type === "tee", short = p.basType === "short";
	const peau = teinte(p.tete, {bord: "#e4e0f6", largeur: 0.32});
	const haut = teinte(p.haut, type === "sweat" ? {axe: 1, traits: [0.11], ept: 0.008} : {});
	const manche = nu ? teinte(p.haut, {couleur2: p.tete, coupe: 0.44, traits: [0.44], ept: 0.011, coeur: plusFonce(p.haut, 0.88), seuil: 0.9})
		: teinte(p.haut, {traits: [0.9], ept: 0.009, coeur: plusFonce(p.haut, 0.9), seuil: 0.93});
	const jambeM = short ? peau : teinte(p.bas, {traits: [0.93], ept: 0.008});
	const bas = aplat(p.bas);
	const k = p.carrure ?? 1, kz = k * 0.9 + 0.1;
	/** Main gantée : paume, quatre gros doigts repliés bien séparés, pouce écarté. Origine au poignet, doigts vers le bas. */
	const Main: React.FC = () => (<group position={[0, -0.06, 0]}>
		<Vol geo={GEO.boule} m={peau} scale={[0.27, 0.25, 0.17]} />
		{[-0.21, -0.07, 0.07, 0.21].map((x, i) => a.poings
			? <Vol key={i} geo={GEO.doigt} m={peau} pos={[x * 0.86, -0.13, 0.17]} rot={[1.5, 0, 0]} ombre={false} />
			: <Vol key={i} geo={GEO.doigt} m={peau} pos={[x * 0.98, -0.27 + Math.abs(x) * 0.2, 0.04]} rot={[0.3, 0, x * 0.45]} ombre={false} />)}
		<Vol geo={GEO.pouce} m={peau} pos={a.poings ? [0.2, 0.02, 0.2] : [0.3, -0.02, 0.06]} rot={a.poings ? [1.3, 0, 1.2] : [0.2, 0, 1.0]} ombre={false} />
	</group>);
	const RB = 0.25, L1 = 0.72, L2 = 0.8;
	const Bras: React.FC<{cote: 1 | -1; ang: [number, number, number?]}> = ({cote, ang}) => {
		const pli = -(ang[2] ?? 0);
		return (<group position={[DEMI_EPAULES * k * cote, EPAULE, 0]} rotation={[rad(-ang[0] + balance * cote), 0, rad((ang[1] + 4) * cote)]}>
			<Vol geo={membre(L1, L2, pli, RB)} m={manche} />
			<Vol geo={BOUT} m={aplat(p.haut)} scale={[0.285, 0.285, 0.285]} />
			<group position={[0, -L1, 0]} rotation={[rad(pli), 0, 0]}>
				<Vol geo={BOUT} m={nu ? peau : aplat(p.haut)} pos={[0, -L2, 0]} scale={[RB, RB, RB]} />
				<group position={[0, -L2 - 0.1, 0]} scale={cote === 1 ? [-0.8, 0.8, 0.8] : [0.8, 0.8, 0.8]} ref={devant(1.6)}><Main /></group>
				{p.montre && cote === 1 && (<group position={[0.0, -L2 + 0.2, 0.25]} scale={0.68}>
					<Vol geo={GEO.boitier} m={aplat(p.montre)} ombre={false} />
					<mesh position={[0, 0, 0.075]}><planeGeometry args={[0.34, 0.38]} /><meshBasicMaterial map={ecran()} toneMapped={false} /></mesh>
				</group>)}
			</group>
		</group>);
	};
	const RJ = short ? 0.2 : 0.34;
	const Jambe: React.FC<{cote: 1 | -1; ang: number | [number, number]}> = ({cote, ang}) => {
		const [hanche, genou] = Array.isArray(ang) ? ang : [ang, 0];
		const pli = p.assis ? 84 : genou;
		return (<group position={[0.35 * cote, HANCHE, 0]} rotation={[rad(p.assis ? -86 : hanche), 0, 0]}>
			<Vol geo={membre(LJ1, LJ2, pli, RJ)} m={jambeM} />
			<Vol geo={BOUT} m={short ? peau : aplat(p.bas)} scale={[RJ, RJ, RJ]} trait={false} />
			<group position={[0, -LJ1, 0]} rotation={[rad(pli), 0, 0]}>
				<Vol geo={GEO.pied} m={aplat(p.chaussures)} pos={[0, -LJ2 + 0.02, 0.26]} />
				<mesh position={[0, -LJ2 + 0.02, 0.665]}><planeGeometry args={[0.26, 0.06]} /><meshBasicMaterial color="#2f6fe0" /></mesh>
			</group>
		</group>);
	};
	const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos;
	const cordon = p.cordons ?? plusClair(p.haut, 1.7);
	return (
		<group position={pos} rotation={[p.couche ? -Math.PI / 2 : 0, rad(p.lacet), 0]} rotation-order="YXZ" scale={p.taille ?? 1}>
			<group position={[0, p.assis ? -(HANCHE - 0.36) : 0, 0]}>
				<Jambe cote={-1} ang={a.jambeD ?? 0} />
				<Jambe cote={1} ang={a.jambeG ?? 0} />
				{short && <Vol geo={GEO.short} m={bas} pos={[0, HANCHE - 0.36, 0]} scale={[k, 1, 0.62]} />}
				{!short && <Vol geo={GEO.short} m={bas} pos={[0, HANCHE - 0.2, 0]} scale={[0.9, 0.5, 0.48]} trait={false} />}
				<group position={[0, HANCHE - 0.12, 0]} rotation={[rad(buste[0]), rad(buste[1]), 0]}>
					<Vol geo={GEO.torse} m={haut} pos={[0, TORSE / 2, 0]} scale={[k, souffle, kz]} />
					{type === "sweat" && <Vol geo={GEO.bord} m={aplat(p.haut)} pos={[0, 0.15, 0]} scale={[k * 1.01, 1, kz * 1.01]} />}
					<group position={[0, EPAULE, 0]} scale={[k, 1, 1]}><Vol geo={GEO.epaules} m={aplat(p.haut)} rot={[0, 0, Math.PI / 2]} /></group>
					{type === "sweat" && (<>
						{[-1, 1].map((c) => (<group key={c} position={[c * 0.21, TORSE - 0.66, 0.5 * kz + 0.11]} rotation={[0.08, 0, c * 0.1]}>
							<Vol geo={GEO.cordon} m={aplat(cordon)} ombre={false} />
							<Vol geo={GEO.embout} m={aplat(plusClair(cordon, 1.3))} pos={[0, -0.34, 0]} ombre={false} />
						</group>))}
						<mesh position={[0, 0.52, 0.466 * kz]}><planeGeometry args={[1.12, 0.66]} /><meshBasicMaterial map={poche(p.haut)} transparent depthWrite={false} toneMapped={false} /></mesh>
					</>)}
					{type === "chemise" && [0.5, 0.95, 1.4].map((y) => <mesh key={y} material={aplat("#ffffff")} position={[0, y, 0.47 * kz]}><sphereGeometry args={[0.05, 10, 8]} /></mesh>)}
					{type === "gilet" && <mesh material={aplat(plusClair(p.haut, 1.3))} position={[0, TORSE / 2, 0.462 * kz]}><planeGeometry args={[0.36, TORSE - 0.5]} /></mesh>}
					{p.bande && <mesh position={[0, TORSE * 0.58, 0]} scale={[k * 1.005, 1, kz * 1.005]} material={aplat(p.bande)}><boxGeometry args={[1.32, 0.36, 0.92]} /></mesh>}
					{type === "sweat" && (<>
						<Vol geo={GEO.col} m={aplat(p.haut)} pos={[0, TORSE + 0.02, -0.04]} rot={[Math.PI / 2 + 0.24, 0, 0]} scale={[1.0, 0.92, 0.8]} />
						<Vol geo={GEO.boule} m={aplat(p.haut)} pos={[0, TORSE - 0.16, -0.4]} scale={[0.56, 0.34, 0.24]} />
					</>)}
					<Bras cote={-1} ang={a.brasD ?? [0, 0]} />
					<Bras cote={1} ang={a.brasG ?? [0, 0]} />
					{/* tête */}
					<group position={[0, TORSE - 0.08, 0]} rotation={[rad(cou[0]), rad(cou[1]), rad(cou[2])]}>
						<group position={[0, R * 1.2, 0]} scale={1.13} ref={devant(1.6)}>
							<Vol geo={GEO.tete} m={peau} />
							{[texYeux, texBouche].map((m, i) => <mesh key={i} geometry={GEO.visage} scale={1 + i * 0.002}>
								<meshBasicMaterial map={m} transparent depthWrite={false} toneMapped={false} /></mesh>)}
							{p.lunettes && (<group position={[0, 0.12, R * 0.97]}>
								{[-0.36, 0.36].map((x) => <mesh key={x} position={[x, 0, -0.03]} rotation={[0, x * 0.5, 0]}><torusGeometry args={[0.27, 0.04, 8, 28]} /><meshBasicMaterial color={ENCRE} /></mesh>)}
								<mesh position={[0, 0.02, 0.02]}><boxGeometry args={[0.2, 0.05, 0.05]} /><meshBasicMaterial color={ENCRE} /></mesh>
							</group>)}
							{p.moustache && <Vol geo={GEO.boule} m={aplat(p.moustache)} pos={[0, -0.3, R * 0.955]} scale={[0.36, 0.075, 0.09]} />}
							{p.coiffure === "plateau" && (<>
								{/* côtés rasés : deux bandes grises peintes sur le crâne, puis le dessus en brosse haute */}
								<mesh scale={1.006} rotation={[-0.5, 0, 0]}><sphereGeometry args={[R, 40, 14, Math.PI / 2 + 1.35, Math.PI * 2 - 2.7, 0.7, 0.62]} /><meshBasicMaterial color="#9c97b8" /></mesh>
								<mesh scale={1.008} rotation={[-0.5, 0, 0]}><sphereGeometry args={[R, 40, 14, Math.PI / 2 + 1.25, Math.PI * 2 - 2.5, 0.1, 0.62]} /><meshBasicMaterial color="#4a4466" /></mesh>
								<group position={[0, R * 0.92, -0.06]}>
									<mesh geometry={GEO.plateau} castShadow><meshBasicMaterial map={meches(p.cheveux)} /></mesh>
									<mesh geometry={GEO.plateau} material={MAT_ENCRE} />
									{Array.from({length: 15}, (_, i) => {
										const cx = (i % 5) - 2, cz = Math.floor(i / 5) - 1, h = ((i * 7) % 5) * 0.022;
										return (<group key={i} position={[cx * 0.275 + ((i * 3) % 4 - 1.5) * 0.02, 0.24 + h, cz * 0.43]}>
											<mesh geometry={GEO.meche}><meshBasicMaterial map={meches(p.cheveux)} /></mesh>
											<mesh geometry={GEO.meche} material={MAT_ENCRE} />
										</group>);
									})}
								</group>
							</>)}
							{COIFFURES[p.coiffure].map(([x, y, z, sx, sy, sz], i) =>
								<Vol key={i} geo={GEO.boule} m={aplat(p.cheveux)} pos={[x * R, y * R, z * R]} scale={[sx * R, sy * R, sz * R]} />)}
							{p.bonnet && (<group>
								<mesh scale={1.03}><sphereGeometry args={[R, 36, 14, 0, Math.PI * 2, 0, 1.2]} /><meshBasicMaterial color={p.bonnet[0]} /></mesh>
								<mesh scale={1.06}><sphereGeometry args={[R, 36, 6, 0, Math.PI * 2, 0.95, 0.36]} /><meshBasicMaterial color={p.bonnet[1]} /></mesh>
								<mesh scale={1.06} geometry={GEO.tete} material={MAT_ENCRE} visible={false} />
							</group>)}
							{p.casquette && (<group position={[0, R * 0.62, 0]}>
								<Vol geo={GEO.boule} m={aplat(p.casquette)} scale={[R * 0.92, R * 0.52, R * 0.92]} />
								<Vol geo={GEO.bord} m={aplat(plusFonce(p.casquette, 0.85))} pos={[0, -0.1, R * 0.92]} scale={[0.7, 0.4, 0.9]} />
							</group>)}
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};
