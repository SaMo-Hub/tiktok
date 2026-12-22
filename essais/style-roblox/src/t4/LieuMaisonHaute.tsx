// « La maison la plus haute » (v19, ville-absurde, 22/12/2026) : décor de référence. Une ville VERTICALE : tout en bas, dans une fosse de béton,
// le quartier des pauvres (cabanes de planches, la caisse de Léo, la décharge, le terrain vague où tombera le manoir) ; au-dessus, la rue
// et les petites tours de brique ; puis des tours blanches très fines à fenêtres bleues qui traversent deux couches de nuages et finissent
// en villas à piscine et toboggan ; tout en haut l'espace (Terre en courbe, Lune, manoirs, piscine qui flotte). Le manoir en or tombe du
// ciel (`manoir: "chute"`) puis se pose sur le terrain vague (`"pose"`). Échelle : un personnage mesure 5 (tête à y ≈ 4,7).
// Repères `MH` en coordonnées du monde (origine `MH.O`, axe y = hauteur, la fosse est à y −9). Hall (zone "hall") et espace (zone "espace")
// sont posés loin de la ville. Les intérieurs de la caisse sont la vraie caisse (caméra dedans). Cabine d'ascenseur, écran géant, échelle
// et clé sont fournis par `ObjetsMaisonHaute.tsx` : ici seulement des emplacements (`MH.cabine*`, `MH.ecran`, `MH.echelle`).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {alea} from "./Tex4";
import {asphalte, beton, bandeBlanche, courtepointe, ecranEteint, facadeBrique, facadeFine, herbe, marbre, orLisse, orTuiles, pave, planches, plaque, terre, tole, uni, verreBleu} from "./MatMaisonHaute";
import {ESP, EspaceMH, HALL, HallOr, LuneMH, ManoirArgent, ManoirDome, ManoirDetache, ManoirOr, ManoirPalais, MANOIR, RemousChute} from "./ManoirsMaisonHaute";
import {matLumi} from "./Mat4";
import {texEcranFacade} from "./AccessoiresMaisonHaute";
import {NuagesVolume} from "../../../../bibliotheque/three/decors/NuagesVolume";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {BarriereChantier} from "../../../../bibliotheque/three/objets/ObjetsVille";
import {Mouette, Mouettes, MontagneOrdures, OndeImpact, PalmierPot, Piscine, Toboggan, Transat} from "../../../../bibliotheque/three/objets/ObjetsAltitude";

const rad = THREE.MathUtils.degToRad;
const FY = -9; // sol de la fosse

// ================================================================ repères
export type Tour = {x: number; z: number; H: number; w: number; detail: 0 | 1 | 2};
/** Tours riches (carrées, côté `w`, de y 0 à `H`). 4 = la tour de Sami (étage 200 à y 800), 1 = celle des cabines du matin (devant la fosse). */
export const TOURS: Tour[] = [
	{x: -70, z: -232, H: 420, w: 12, detail: 2}, {x: 60, z: -172, H: 380, w: 12, detail: 2}, {x: 150, z: -232, H: 470, w: 14, detail: 1}, {x: -175, z: -290, H: 360, w: 12, detail: 1},
	{x: -110, z: -420, H: 900, w: 14, detail: 2}, {x: -20, z: -345, H: 700, w: 12, detail: 1}, {x: 95, z: -390, H: 640, w: 12, detail: 1}, {x: 235, z: -350, H: 560, w: 12, detail: 1},
	{x: -265, z: -410, H: 500, w: 12, detail: 1}, {x: 10, z: -520, H: 980, w: 12, detail: 0}, {x: 165, z: -570, H: 820, w: 12, detail: 0}, {x: -205, z: -640, H: 760, w: 12, detail: 0},
	{x: -20, z: -760, H: 1100, w: 12, detail: 0}, {x: 90, z: -820, H: 900, w: 12, detail: 0}, {x: -120, z: -900, H: 1000, w: 12, detail: 0}, {x: 300, z: -700, H: 700, w: 12, detail: 0},
	{x: -330, z: -760, H: 880, w: 12, detail: 0}, {x: 220, z: -950, H: 1000, w: 12, detail: 0}, {x: -50, z: -1100, H: 1200, w: 12, detail: 0}, {x: -260, z: -1050, H: 950, w: 12, detail: 0},
	{x: 380, z: -880, H: 780, w: 12, detail: 0}, {x: -420, z: -950, H: 700, w: 12, detail: 0}, {x: 480, z: -400, H: 520, w: 12, detail: 0}, {x: -470, z: -520, H: 600, w: 12, detail: 0},
	// (22/12/2026, plan 1a) tours très hautes, très loin : villas puis manoirs minuscules dans le ciel qui fonce (indices 24 et suivants ; les 24 premiers ne bougent pas)
	{x: -60, z: -1500, H: 1900, w: 14, detail: 0}, {x: 150, z: -1350, H: 2300, w: 14, detail: 0}, {x: -290, z: -1650, H: 2700, w: 14, detail: 0}, {x: 340, z: -1650, H: 1700, w: 14, detail: 0},
	{x: -430, z: -1250, H: 2100, w: 14, detail: 0}, {x: 30, z: -2050, H: 3000, w: 14, detail: 0}, {x: 470, z: -1250, H: 1500, w: 14, detail: 0}, {x: -150, z: -1250, H: 1650, w: 14, detail: 0},
];
/** Indices des tours dont le sommet porte un manoir minuscule (1a, 6a) : [tour, type] */
const MANOIRS_HAUTS: [number, "dome" | "palais" | "argent"][] = [[24, "palais"], [25, "dome"], [26, "palais"], [28, "dome"], [29, "argent"]];
const SAMI = TOURS[4], E200_Y = 800.5;
const CAI: V3 = [-6, FY, -16];
export const MH = {
	O: [0, 0, 0] as V3,
	/** la fosse : sol y −9, murs de béton de 9 de haut sur le pourtour */
	fosse: {x0: -110, x1: 200, z0: -150, z1: 45, y: FY},
	/** où se tient Léo devant sa caisse (1a, 9a) : pieds au sol, face +z */ bas: [-5, FY, -4] as V3,
	/** caisse de Léo : centre au sol, 11 (x) × 9 (z) × 7, porte sur la face +z (z −11,5), x de la porte, largeur et hauteur */
	caisse: {c: CAI, l: 11, p: 9, h: 7, sol: -8.6, porteX: -4.2, porteL: 3.4, porteH: 5.6, toit: [-6, -1.5, -16] as V3},
	/** seuil de bois devant la porte (dessus) : la clé y est posée */ seuil: [-4.2, -8.55, -10.7] as V3,
	/** lit bas contre le mur gauche : racine d'un corps couché (sur la couette), tête vers le fond (−z) */ lit: [-9.2, -7.0, -16.6] as V3,
	/** ampoule au fil (repos) */ ampoule: [-6, -4.6, -16] as V3,
	decharge: {c: [-38, FY, -76] as V3, w: 56, d: 40, haut: 16}, mouettes: [-38, 14, -76] as V3,
	/** terrain vague (sol de terre claire, barrière de chantier à x 14) */ terrain: {x0: 18, x1: 200, z0: -150, z1: -4},
	/** mur du fond de la fosse (face intérieure z −150) : pied de l'échelle cassée (posée de biais), haut des montants, bord du trottoir */
	echelle: {pied: [-30, FY, -144.4] as V3, haut: [-30, 2.4, -149.7] as V3, bord: [-30, 0, -152] as V3},
	/** quartier des cabanes (centre) */ quartier: [-50, FY, -10] as V3,
	/** devant la gare des cabines du matin, au pied de la tour 1, sur le trottoir (enfants en uniforme) */ gare: [60, 0, -160] as V3,
	/** balcon d'immeuble de la famille (3a) : sol du balcon, face +z, ~ 4 de profondeur */ balcon: [-60, 24.6, -190.4] as V3,
	tours: TOURS,
	/** tour de Sami : étage 200 (sol y 800,5) : villa, piscine, toboggan, plaque, palier d'ascenseur, Sami au bord du balcon */
	e200: {y: E200_Y, sami: [SAMI.x + 3, E200_Y, SAMI.z + 36] as V3, plaque: [SAMI.x, E200_Y + 17.6, SAMI.z + 23.6] as V3, palier: [SAMI.x, E200_Y, SAMI.z + 7] as V3,
		cabine: [SAMI.x, E200_Y + 0.4, SAMI.z + 7.4] as V3, vigile: [SAMI.x - 8.5, E200_Y + 0.4, SAMI.z + 12] as V3, piscine: [SAMI.x + 18, E200_Y + 0.5, SAMI.z + 26] as V3, toboggan: [SAMI.x + 22, E200_Y, SAMI.z + 8] as V3},
	/** hall de la tour de Sami au sol (14a-14c) : devant la porte vitrée, cabine contre la tour (centre de la cabine), poste du vigile, sortie */
	ascenseur: {sol: [SAMI.x, 0, SAMI.z + 8] as V3, cabine: [SAMI.x, 0.4, SAMI.z + 7.4] as V3, vigile: [SAMI.x - 8.5, 0.4, SAMI.z + 12] as V3, entree: [SAMI.x, 0, SAMI.z + 29] as V3, sortie: [SAMI.x + 4, 0, SAMI.z + 36] as V3},
	/** manoir en or posé : centre au sol (devant = +z), porte au fond du portique, foule sur la terre devant */
	manoir: {c: [112, FY, -45] as V3, hautSol: FY + 0.8, marches: [112, FY + 0.5, -45 + 23.1] as V3, portes: [112, FY + 0.8, -45 + 17.6] as V3, foule: [112, FY, -4] as V3},
	piscineOr: [112, -8.5, -106] as V3,
	/** hall : origine au centre du seuil, on entre vers −z ; l'écran géant est au fond (centre, 28 × 15,75) */
	hall: {O: [1000, 0, 0] as V3, ecran: [1000 + HALL.ecran[0], HALL.ecran[1], HALL.ecran[2]] as V3, entree: [1000, 0, -3] as V3},
	/** l'espace : tour à dôme, manoirs, piscine qui flotte, Terre, Lune (origine puis positions relatives `ESP`) */
	espace: {O: [9000, 3200, 0] as V3, tourDome: ESP.tourDome, palais: ESP.palais, argent: ESP.argent, vide: ESP.vide, piscine: ESP.piscine, lune: ESP.lune.c, terre: ESP.terre.c},
	/** vitesse des cabines vitrées sur les tours (unités / s) */ vitesseCabines: 55,
};
const mondeEsp = (p: V3): V3 => [p[0] + MH.espace.O[0], p[1] + MH.espace.O[1], p[2] + MH.espace.O[2]];
export const MH_ESPACE = {tourDome: mondeEsp(ESP.tourDome), palais: mondeEsp(ESP.palais), argent: mondeEsp(ESP.argent), vide: mondeEsp(ESP.vide), piscine: mondeEsp(ESP.piscine), lune: mondeEsp(ESP.lune.c), terre: mondeEsp(ESP.terre.c)};

// ================================================================ lumières (préréglages d'Eclairage4)
export type Etat = "jour" | "matin" | "espace" | "hall" | "alerte" | "ombre" | "caisse";
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_MH: Record<Etat, P> = {
	/** midi : soleil blanc chaud, ciel bleu franc, pas d'orange */
	jour: {amb: "jour", ciel: "#8cc4f6", brume: ["#dcecfa", 500, 5200], hemi: ["#c8e0ff", "#d4c8b0", 1.5], soleil: {c: "#fff3de", i: 3.3, dir: [-30, 46, 34], ombre: 60}, face: face("#f4f6ff", 3), etal: {expo: 1.2, sat: 0.2}},
	/** 16-24 : soleil bas doré, brume légère */
	matin: {amb: "jour", ciel: "#f2d8b8", brume: ["#f0dcc4", 180, 2200], hemi: ["#b8c8f0", "#c8a888", 1.25], soleil: {c: "#ffd8a0", i: 3.0, dir: [-44, 17, 40], ombre: 60}, face: face("#ffe6c8", 3), etal: {expo: 1.14, sat: 0.2}},
	/** soleil blanc dur latéral et lumière bleue de la Terre par en dessous */
	espace: {amb: "jour", ciel: "#02040c", brume: ["#000000", 400000, 800000], hemi: ["#101a3c", "#3a78e0", 0.85], soleil: {c: "#ffffff", i: 5.4, dir: [60, 22, -18], ombre: 90}, face: face("#c8dcff", 2.4), etal: {expo: 1.1, sat: 0.3, contraste: 0.1}},
	/** hall du manoir : chaud, lustres, visages lisibles */
	hall: {amb: "salle", ciel: "#1a1008", brume: ["#3a2a14", 200, 900], hemi: ["#fff0d4", "#c8a064", 1.5], soleil: {c: "#ffe8c0", i: 0.4, dir: [-10, 30, 20], ombre: 40}, face: face("#fff0d8", 3.2), etal: {expo: 1.2, sat: 0.3}},
	/** l'écran passe au rouge : lumière rouge modérée sur les visages */
	alerte: {amb: "salle", ciel: "#1a0808", brume: ["#2a0e0e", 200, 900], hemi: ["#ffa898", "#7a3020", 1.15], soleil: {c: "#ffb4a4", i: 0.3, dir: [-10, 30, 20], ombre: 40}, face: face("#ffb0a0", 2.8), etal: {expo: 1.15, sat: 0.3}},
	/** les manoirs cachent le soleil : plus gris, plus froid, ombres douces */
	ombre: {amb: "jour", ciel: "#7e98c0", brume: ["#b4bfd2", 400, 3600], hemi: ["#b8cae6", "#a8a090", 1.5], soleil: {c: "#e4e8f4", i: 1.5, dir: [-30, 46, 34], ombre: 60}, face: face("#e6ecff", 2.6), etal: {expo: 1.1, sat: 0.12}},
	/** dedans la caisse : jour pâle par la fenêtre, l'ampoule fait le reste */
	caisse: {amb: "salle", ciel: "#3a2a18", brume: ["#4a3a28", 120, 600], hemi: ["#ffe4bc", "#6a4a2a", 0.62], soleil: {c: "#fff0d8", i: 0.5, dir: [-30, 46, 34], ombre: 30}, face: face("#ffe2b0", 3.2), etal: {expo: 1.25, sat: 0.25}},
};

// ================================================================ ciel : dégradé qui fonce avec l'altitude de la caméra, étoiles en haut
const CIEL_V = `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const CIEL_F = `uniform vec3 uHor; uniform vec3 uMid; uniform vec3 uZen; uniform vec3 uNH; uniform vec3 uNZ; uniform float uAlt; uniform float uGrad; varying vec3 vD;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main(){
	vec3 d = normalize(vD); float e = d.y;
	vec3 jour = e > 0.0 ? mix(uHor, mix(uMid, uZen, smoothstep(0.2, 0.95, e)), smoothstep(0.0, 0.4, e)) : uHor * 0.96;
	vec3 nuit = e > 0.0 ? mix(uNH, uNZ, smoothstep(0.0, 0.7, e)) : uNH * 0.8;
	float al = clamp(uAlt + uGrad * smoothstep(0.12, 0.72, e), 0.0, 1.0);
	vec3 c = mix(jour, nuit, al);
	vec3 p = d * 70.0; vec3 id = floor(p); vec3 f = fract(p) - 0.5; float h = h3(id);
	float s = step(0.98, h) * smoothstep(0.24, 0.0, length(f - (vec3(h3(id + 1.3), h3(id + 2.9), h3(id + 4.1)) - 0.5) * 0.5));
	c += vec3(0.85, 0.92, 1.0) * s * (0.5 + h) * smoothstep(0.35, 0.9, al) * 2.4;
	gl_FragColor = vec4(c, 1.0);
}`;
const CIELS: Record<Etat, [string, string, string]> = {
	jour: ["#e6f3ff", "#8cc6f8", "#2a66d6"], matin: ["#ffe6c0", "#aebff0", "#4a78d0"], ombre: ["#c0cadc", "#84a0c4", "#38589e"],
	espace: ["#02040c", "#02040c", "#02040c"], hall: ["#1a1008", "#1a1008", "#1a1008"], alerte: ["#1a0808", "#1a0808", "#1a0808"], caisse: ["#3a2a18", "#3a2a18", "#3a2a18"],
};
const CielMH: React.FC<{etat: Etat; haut?: number}> = ({etat, haut = 0}) => {
	const {camera} = useThree();
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
		uniforms: {uHor: {value: new THREE.Color()}, uMid: {value: new THREE.Color()}, uZen: {value: new THREE.Color()}, uNH: {value: new THREE.Color("#25388e")}, uNZ: {value: new THREE.Color("#02051e")}, uAlt: {value: 0}, uGrad: {value: 0}}}), []);
	const mesh = useMemo(() => {const o = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 32), m); o.renderOrder = -100; o.frustumCulled = false; return o;}, [m]);
	const poser = () => {
		const [a, b, c] = CIELS[etat]; m.uniforms.uHor.value.set(a); m.uniforms.uMid.value.set(b); m.uniforms.uZen.value.set(c);
		const sp = THREE.MathUtils.smoothstep(camera.position.y, 300, 2000);
		const noir = etat === "espace" || etat === "hall" || etat === "alerte" || etat === "caisse"; m.uniforms.uAlt.value = noir ? 1 : sp;
		m.uniforms.uNH.value.set(noir ? "#01030a" : "#25388e");
		m.uniforms.uGrad.value = noir ? 0 : haut;
		mesh.position.copy(camera.position);
	};
	poser(); useFrame(poser);
	return <primitive object={mesh} />;
};

// ================================================================ la fosse, la rue, la pelouse
const Terrain: React.FC = () => {
	const lot = useMemo(() => {
		const F = MH.fosse, L = new Lot(), W = F.x1 - F.x0, D = F.z1 - F.z0, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2, B = beton(), TT = terre(), TC = terre(true), PV = pave();
		L.box(TT, [cx, FY - 0.25, cz], [W, 0.5, D]);
		// chemins de terre claire (dessus à −8,94 : 0,06 au-dessus du sol)
		L.box(TC, [-4.2, FY + 0.03, 14], [5, 0.06, 50]); L.box(TC, [-45, FY + 0.03, 6], [70, 0.06, 5]); L.box(TC, [-45, FY + 0.03, -33], [70, 0.06, 5]); L.box(TC, [-45, FY + 0.03, 28], [60, 0.06, 4]);
		L.box(TC, [-30, FY + 0.03, -110], [4, 0.06, 70]);
		// murs de soutènement de 9 + lèvre
		L.box(B, [cx, FY / 2, F.z0 - 1.5], [W + 6, 9, 3]); L.box(B, [cx, FY / 2, F.z1 + 1.5], [W + 6, 9, 3]);
		L.box(B, [F.x0 - 1.5, FY / 2, cz], [3, 9, D]); L.box(B, [F.x1 + 1.5, FY / 2, cz], [3, 9, D]);
		L.box(uni("#d8dadc", 0.8), [cx, 0.2, F.z0 - 1.5], [W + 7.6, 0.4, 3.6]); L.box(uni("#d8dadc", 0.8), [cx, 0.2, F.z1 + 1.5], [W + 7.6, 0.4, 3.6]);
		L.box(uni("#d8dadc", 0.8), [F.x0 - 1.5, 0.2, cz], [3.6, 0.4, D]); L.box(uni("#d8dadc", 0.8), [F.x1 + 1.5, 0.2, cz], [3.6, 0.4, D]);
		// la rue (dessus y 0) tout autour
		const R = 6000;
		L.box(PV, [0, -1, (F.z0 - 3 - R) / 2 + 0], [2 * R, 2, R + F.z0 - 3]); L.box(PV, [0, -1, (F.z1 + 3 + R) / 2], [2 * R, 2, R - F.z1 - 3]);
		L.box(PV, [(F.x0 - 3 - R) / 2, -1, cz], [R + F.x0 - 3, 2, D + 6]); L.box(PV, [(F.x1 + 3 + R) / 2, -1, cz], [R - F.x1 - 3, 2, D + 6]);
		// avenue le long du trottoir, pelouses plus loin
		L.box(asphalte(), [0, 0.02, -166], [4000, 0.04, 16]);
		L.box(herbe(), [0, 0.03, -900], [3000, 0.06, 1260]);
		return L.fusion();
	}, []);
	return <Maillages lot={lot} ombre={false} />;
};

// ================================================================ les cabanes
export type Cab = {x: number; z: number; w: number; d: number; h: number; ry: number; i: number};
export const CAB: Cab[] = (() => {
	const r = alea(23), a: Cab[] = [], P: [number, number][] = [[-22, -42], [-34, -44], [-46, -40], [-58, -43], [-70, -40], [-82, -44], [-30, -28], [-44, -26], [-57, -29], [-70, -25], [-83, -27],
		[-34, -9], [-47, -12], [-60, -8], [-73, -11], [-86, -9], [-20, 6], [-33, 8], [-46, 5], [-59, 9], [-72, 6], [-85, 8], [-26, 23], [-40, 25], [-54, 21], [-68, 24]];
	P.forEach(([x, z], i) => a.push({x, z, w: 6.2 + r() * 2.6, d: 5.4 + r() * 2.2, h: 5.4 + r() * 1.4, ry: (r() - 0.5) * 0.45 + (i % 7 === 3 ? 1.5 : 0), i}));
	return a;
})();
const construire = (liste: Cab[], seed: number) => {
	const L = new Lot(), r = alea(seed), FER = uni("#6a6e74", 0.5, 0.4), VITRE = uni("#3a6a9a", 0.2, 0.1, 0.12), CADRE = uni("#f2ead8", 0.7), BID = ["#2e66b4", "#b43a2a", "#3a8a4a", "#d8a82a"];
	for (const c of liste) {
		const co = Math.cos(c.ry), si = Math.sin(c.ry);
		const P = (lx: number, ly: number, lz: number): V3 => [c.x + co * lx + si * lz, FY + ly, c.z - si * lx + co * lz];
		const box = (m: THREE.Material, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, rx = 0, rz = 0) => L.add(m, boite(sx, sy, sz), P(lx, ly, lz), [rx, c.ry, rz]);
		box(planches(c.i), 0, c.h / 2, 0, c.w, c.h, c.d);
		box(tole(c.i + 1), 0, c.h + 0.35, 0, c.w + 1.2, 0.3, c.d + 1.5, 0.1);
		box(planches(c.i + 2), c.w * 0.22, 1.85, c.d / 2 + 0.08, 1.6, 3.7, 0.16);
		box(CADRE, -c.w * 0.22, 3.5, c.d / 2 + 0.08, 1.9, 1.7, 0.14); box(VITRE, -c.w * 0.22, 3.5, c.d / 2 + 0.17, 1.5, 1.3, 0.1);
		box(CADRE, c.w / 2 + 0.08, 3.4, 0, 0.14, 1.5, 1.7); box(VITRE, c.w / 2 + 0.17, 3.4, 0, 0.1, 1.1, 1.3);
		if (c.i % 3 === 0) {box(planches(c.i + 1), c.w * 0.75, c.h * 0.36, 0.5, c.w * 0.5, c.h * 0.72, c.d * 0.8); box(tole(c.i + 2), c.w * 0.75, c.h * 0.72 + 0.3, 0.5, c.w * 0.5 + 0.9, 0.26, c.d * 0.8 + 1.1, 0.08);}
		L.add(FER, cylindre(0.32, 0.32, 2.4, 8), P(c.w * 0.3, c.h + 1.5, -c.d * 0.25)); L.add(FER, cylindre(0.5, 0.36, 0.3, 8), P(c.w * 0.3, c.h + 2.8, -c.d * 0.25));
		const nb = 1 + (c.i % 2);
		for (let k = 0; k < nb; k++) L.add(uni(BID[(c.i + k) % 4], 0.45, 0.25), cylindre(0.62, 0.62, 1.5, 10), P(-c.w / 2 - 1.2 - k * 1.3, 0.75, c.d / 2 - 0.6 + k * 0.4));
		if (c.i % 4 === 1) {box(planches(c.i), -c.w / 2 - 1.4, 0.55, c.d / 2 - 2.4, 1.8, 1.1, 1.8); box(planches(c.i + 1), -c.w / 2 - 1.4, 1.4, c.d / 2 - 2.4, 1.5, 0.7, 1.5, 0, 0.1);}
	}
	// linge tendu entre cabanes voisines (cordes + draps nets de couleurs franches)
	const lines = liste.filter((_, i) => i % 3 === 0), COL = ["#e84a4a", "#4a8ae8", "#f2d24a", "#f4f4f4", "#4ac88a", "#e88ac8"];
	lines.forEach((c, i) => {
		const d = liste.find((o) => o !== c && Math.abs(o.z - c.z) < 4 && o.x > c.x && o.x - c.x < 16); if (!d) return;
		const x0 = c.x + c.w / 2, x1 = d.x - d.w / 2, z = c.z + c.d / 2 - 0.6, y = FY + 5.2, len = x1 - x0;
		if (len < 2) return;
		L.add(uni("#d8d0b8", 0.9), boite(len, 0.08, 0.08), [(x0 + x1) / 2, y, z]);
		for (let k = 0; k < Math.floor(len / 1.7); k++) L.add(uni(COL[(i * 3 + k) % 6], 0.9), boite(1.1, 1.5 + (k % 2) * 0.4, 0.05), [x0 + 1.1 + k * 1.7, y - 0.8 - (k % 2) * 0.2, z]);
	});
	return L.fusion();
};
const GROUPES_CAB = [CAB.filter((_, i) => i < 11), CAB.filter((_, i) => i >= 11 && i < 16), CAB.filter((_, i) => i >= 16)];
const Cabanes: React.FC<{t: number; seisme: number}> = ({t, seisme}) => {
	const lots = useMemo(() => GROUPES_CAB.map((g, i) => construire(g, 100 + i)), []);
	const lampes = useMemo(() => [[-18, 14], [-40, -18], [-64, 2], [-76, -34], [-52, 32], [14, 30]] as [number, number][], []);
	const lot2 = useMemo(() => {
		const L = new Lot(), FER = uni("#5a5e64", 0.5, 0.4), r = alea(5);
		lampes.forEach(([x, z], i) => {const tilt = (r() - 0.5) * 0.2; L.add(FER, cylindre(0.16, 0.2, 9, 8), [x, FY + 4.5, z], [0, 0, tilt]); L.add(FER, boite(1.8, 0.16, 0.16), [x + 0.8 + Math.sin(tilt) * 9, FY + 9 - 0.1, z]); L.add(matLumi("#fff0c0", 1.5) as unknown as THREE.Material, boite(0.7, 0.5, 0.7), [x + 1.6 + Math.sin(tilt) * 9, FY + 8.7, z]);});
		return L.fusion();
	}, [lampes]);
	return <group>
		{lots.map((l, i) => {
			const a = seisme * (0.28 * Math.sin(t * 43 + i * 2) + 0.18 * Math.sin(t * 57 + i * 1.3 + 1)), b = seisme * 0.012 * Math.sin(t * 47 + i * 3);
			return <group key={i} position={[a, Math.abs(a) * 0.1, a * 0.5]} rotation={[0, 0, b]}><Maillages lot={l} /></group>;
		})}
		<Maillages lot={lot2} />
	</group>;
};

// ================================================================ la caisse de Léo (creuse : on peut y entrer, la caméra aussi)
const Caisse: React.FC<{t: number; porte: number; secousse: number; seisme: number; plie?: number; dec?: V3; ampI?: number}> = ({t, porte, secousse, seisme, plie = 0, dec = [0, 0, 0], ampI = 110}) => {
	const toitSepare = plie > 0;
	const C = MH.caisse, [cx, , cz] = C.c, hx = C.l / 2, hz = C.p / 2;
	const lot = useMemo(() => {
		const L = new Lot(), e = 0.5, y0 = FY, sol = C.sol, ph = C.h;
		const W = (i: number, x: number, z: number, sx: number, sz: number) => L.box(planches(i), [x, y0 + ph / 2, z], [sx, ph, sz]);
		W(0, cx, cz - hz + e / 2, C.l, e); W(1, cx - hx + e / 2, cz, e, C.p - 2 * e); W(2, cx + hx - e / 2, cz, e, C.p - 2 * e);
		// face avant : deux pans, linteau, croix de planches clouées sur le pan gauche
		const zf = cz + hz - e / 2, d0 = C.porteX - C.porteL / 2, d1 = C.porteX + C.porteL / 2, lg = d0 - (cx - hx), rg = (cx + hx) - d1;
		L.box(planches(0), [(cx - hx + d0) / 2, y0 + ph / 2, zf], [lg, ph, e]); L.box(planches(1), [(d1 + cx + hx) / 2, y0 + ph / 2, zf], [rg, ph, e]);
		const hl = ph - (sol - y0) - C.porteH; L.box(planches(2), [C.porteX, sol + C.porteH + hl / 2, zf], [C.porteL, hl, e]);
		for (const s of [-1, 1]) L.box(planches(3), [(cx - hx + d0) / 2, y0 + 3.4, cz + hz + 0.1], [0.55, 7.2, 0.2], [0, 0, s * 0.72]);
		L.box(planches(3), [(cx - hx + d0) / 2, y0 + 6.3, cz + hz + 0.1], [lg, 0.5, 0.2]); L.box(planches(3), [(cx - hx + d0) / 2, y0 + 0.7, cz + hz + 0.1], [lg, 0.5, 0.2]);
		L.box(planches(2), [cx, y0 + (sol - y0) / 2, cz], [C.l - 0.2, sol - y0, C.p - 0.2]); // plancher (dessus à sol)
		// toit de tôle penché vers l'avant, deux chevrons, rebord
		if (!toitSepare) L.add(tole(1), boite(C.l + 1.6, 0.34, C.p + 1.8), [cx, y0 + ph + 0.12, cz], [0.04, 0, 0.01]);
		for (const x of [-3.5, 3.5]) L.box(planches(1), [cx + x, y0 + ph - 0.25, cz], [0.5, 0.5, C.p]);
		L.box(planches(2), [C.porteX, FY + 0.225, cz + hz + 0.8], [4.6, 0.45, 1.6]); // seuil
		// lit bas (cadre, matelas, courtepointe rapiécée, oreiller) contre le mur gauche, tête au fond
		const bx = cx - hx + e + 1.7, bz = cz - hz + e + 3.1;
		L.box(planches(3), [bx, sol + 0.45, bz], [3.4, 0.9, 6.2]); L.box(uni("#efe6d2", 0.95), [bx, sol + 1.2, bz], [3.2, 0.6, 5.9]);
		L.box(courtepointe(), [bx, sol + 1.55, bz + 0.9], [3.3, 0.14, 4.0]); L.box(uni("#fbf7ee", 0.9), [bx, sol + 1.65, bz - 2.1], [2.3, 0.4, 1.3]);
		// étagère de planches avec livres et tasse, caisse-table, quelques planches de rangement
		L.box(planches(1), [cx + 1, sol + 4.2, cz - hz + e + 0.45], [4.6, 0.3, 0.9]);
		["#c84a3a", "#3a7ac8", "#d8b43a", "#4aa86a"].forEach((c, i) => L.box(uni(c, 0.85), [cx - 0.8 + i * 0.5, sol + 4.2 + 0.75, cz - hz + e + 0.45], [0.42, 1.2 - (i % 2) * 0.2, 0.7]));
		L.box(uni("#f4f0e6", 0.6), [cx + 3, sol + 4.2 + 0.4, cz - hz + e + 0.45], [0.55, 0.55, 0.55]);
		L.box(planches(0), [cx + hx - e - 1.3, sol + 1.1, cz - hz + e + 1.4], [2.2, 2.2, 2.2]);
		// fenêtre sur le mur droit (cadre dedans et dehors, vitre claire)
		L.box(uni("#f2ead8", 0.7), [cx + hx - e - 0.05, sol + 3.8, cz + 0.2], [0.12, 2.2, 2.6]);
		L.box(matLumi("#cfe8ff", 1.15) as unknown as THREE.Material, [cx + hx - e - 0.18, sol + 3.8, cz + 0.2], [0.08, 1.8, 2.2]);
		for (const dz of [-1.2, 1.2]) L.box(uni("#f2ead8", 0.7), [cx + hx + 0.1, sol + 3.8, cz + 0.2 + dz], [0.16, 2.4, 0.4]); for (const dy of [-1.0, 1.0]) L.box(uni("#f2ead8", 0.7), [cx + hx + 0.1, sol + 3.8 + dy, cz + 0.2], [0.16, 0.4, 2.0]);
		L.box(uni("#4a7ab0", 0.15, 0.1, 0.1), [cx + hx + 0.05, sol + 3.8, cz + 0.2], [0.1, 1.7, 2.0]);
		return L.fusion();
	}, [toitSepare]);
	const ang = secousse * 0.55 * Math.sin(t * 5.2) + secousse * 0.2 * Math.sin(t * 8.1 + 1), pivot = [cx + dec[0], FY + C.h - 0.2 - 0.1, cz + dec[2]] as V3, L = 2.4;
	const bulbe: V3 = [pivot[0] + Math.sin(ang) * L, pivot[1] - Math.cos(ang) * L, pivot[2]];
	const sx = seisme * (0.18 * Math.sin(t * 43) + 0.12 * Math.sin(t * 61 + 1));
	return <group position={[sx, 0, sx * 0.4]}>
		<Maillages lot={lot} />
		{/* (10b) toit de tôle en deux pans articulés sur les rebords : le milieu ploie sous la mouette (`plie` 0…1) */}
		{toitSepare && [-1, 1].map((sg) => {const demi = (C.l + 1.6) / 2, th = Math.asin(Math.min(0.95, 0.95 * plie / demi)); return <group key={sg} position={[cx + sg * demi, FY + C.h + 0.12, cz]} rotation={[0.04, 0, sg * th]}>
			<mesh material={tole(1)} position={[-sg * (demi / 2 - 0.15), 0, 0]} castShadow><boxGeometry args={[demi + 0.3, 0.34, C.p + 1.8]} /></mesh></group>;})}
		{/* battant de la porte, un peu de travers, ouvert vers l'extérieur autour de son gond gauche */}
		<group position={[C.porteX - C.porteL / 2, C.sol, cz + hz - 0.25]} rotation={[0, -rad(115) * porte, 0.035 * (1 - porte)]}>
			<mesh material={planches(2)} position={[C.porteL / 2 - 0.05, C.porteH / 2, 0]} castShadow><boxGeometry args={[C.porteL - 0.1, C.porteH - 0.05, 0.3]} /></mesh>
			<mesh material={uni("#4a4a52", 0.5, 0.4)} position={[C.porteL - 0.5, C.porteH / 2, 0.2]}><boxGeometry args={[0.18, 0.5, 0.12]} /></mesh>
		</group>
		{/* ampoule au fil (se balance quand `secousse` > 0) */}
		<mesh material={uni("#1a1a1a", 0.9)} position={[(pivot[0] + bulbe[0]) / 2, (pivot[1] + bulbe[1]) / 2, pivot[2]]} rotation={[0, 0, -ang]}><boxGeometry args={[0.07, L, 0.07]} /></mesh>
		<mesh material={matLumi("#fff0c8", 1.5) as THREE.Material} position={bulbe}><sphereGeometry args={[0.38, 12, 10]} /></mesh>
		<Point p={[bulbe[0], bulbe[1] - 0.3, bulbe[2]]} c="#ffe0a0" i={ampI} portee={22} />
	</group>;
};

// ================================================================ terrain vague, barrière, cratère
const TerrainVague: React.FC<{pose: boolean; herbes?: boolean}> = ({pose, herbes = true}) => {
	const T = MH.terrain;
	const lot = useMemo(() => {
		const L = new Lot(), W = T.x1 - T.x0, D = T.z1 - T.z0;
		L.box(terre(true), [(T.x0 + T.x1) / 2, FY + 0.03, (T.z0 + T.z1) / 2], [W, 0.06, D]);
		return L.fusion();
	}, []);
	const im = useMemo(() => {
		const r = alea(77), g = new THREE.IcosahedronGeometry(0.7, 0), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.9, flatShading: true}), 220), o = new THREE.Object3D(), c = new THREE.Color();
		for (let i = 0; i < 220; i++) {
			const x = T.x0 + 3 + r() * (T.x1 - T.x0 - 6), z = T.z0 + 3 + r() * (T.z1 - T.z0 - 6), s = 0.7 + r() * 1.1;
			o.position.set(x, FY + 0.16 * s, z); o.scale.set(s * 1.5, s * 0.3, s * 1.5); o.rotation.set(0, r() * 6, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
			c.set(["#6a9a3a", "#8aa84a", "#a8a850", "#5a8a3a"][i % 4]); m.setColorAt(i, c);
		}
		m.frustumCulled = false; m.castShadow = false; return m;
	}, []);
	const roches = useMemo(() => {
		const r = alea(31), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color: "#9a9890", roughness: 0.95, flatShading: true}), 26), o = new THREE.Object3D();
		for (let i = 0; i < 26; i++) {const s = 0.8 + r() * 2.2; o.position.set(T.x0 + 4 + r() * (T.x1 - T.x0 - 8), FY + s * 0.4, T.z0 + 4 + r() * (T.z1 - T.z0 - 8)); o.scale.set(s, s * 0.7, s * 0.9); o.rotation.set(r(), r() * 6, r()); o.updateMatrix(); m.setMatrixAt(i, o.matrix);}
		m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; return m;
	}, []);
	// cratère autour du manoir posé : couronne de mottes de terre et débris d'or
	const crat = useMemo(() => {
		const r = alea(9), mm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1, flatShading: true}), 90), o = new THREE.Object3D(), c = new THREE.Color(), mc = MH.manoir.c;
		for (let i = 0; i < 90; i++) {
			const a = (i / 90) * 6.283 + r() * 0.2, rx = 54 + r() * 22, rz = 34 + r() * 16, s = 0.9 + r() * 1.8, gold = i % 7 === 0;
			if (Math.abs(Math.sin(a) - 1) < 0.2 && Math.abs(Math.cos(a)) < 0.7) {o.scale.set(0, 0, 0); o.position.set(0, -99, 0); o.updateMatrix(); mm.setMatrixAt(i, o.matrix); mm.setColorAt(i, c.set("#000000")); continue;}
			o.position.set(mc[0] + Math.cos(a) * rx, FY + s * 0.45, mc[2] + Math.sin(a) * rz); o.scale.set(s * (gold ? 0.5 : 1.3), s * (gold ? 0.5 : 0.8), s * (gold ? 0.5 : 1.1)); o.rotation.set(r(), r() * 6, r()); o.updateMatrix(); mm.setMatrixAt(i, o.matrix);
			c.set(gold ? "#f0c030" : ["#8a6a48", "#9a7a54", "#74583a"][i % 3]); mm.setColorAt(i, c);
		}
		mm.frustumCulled = false; mm.castShadow = true; mm.receiveShadow = true; return mm;
	}, []);
	return <group>
		<Maillages lot={lot} ombre={false} />
		{herbes && <primitive object={im} />}<primitive object={roches} />
		{pose && <primitive object={crat} />}
		{[-26, -14, -2, 10, 22].map((z, i) => <group key={i} position={[T.x0 - 4, FY, z]}><BarriereChantier ry={Math.PI / 2 + (i % 2 ? 0.05 : -0.04)} /></group>)}
	</group>;
};

// ================================================================ immeubles de brique (petites tours) et écrans de façade
type Imm = {x: number; z: number; w: number; d: number; H: number; c: string; v: number; balcons: boolean};
const chevauche = (x: number, z: number, w: number, d: number) => TOURS.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 3 && Math.abs(t.z - z) < (t.w + d) / 2 + 3);
const IMMEUBLES: Imm[] = (() => {
	const r = alea(41), a: Imm[] = [], C = ["#c9774a", "#b8654a", "#d8a070", "#a8583e", "#c88a5a"];
	for (let x = -240; x <= 270; x += 36) {const H = 36 + Math.floor(r() * 5) * 6, w = 30; if (!chevauche(x, -205, w, 26) && !(x > 40 && x < 80 && 0)) a.push({x, z: -205, w, d: 26, H, c: C[a.length % 5], v: a.length, balcons: true});}
	for (let x = -250; x <= 290; x += 40) {const H = 78 + Math.floor(r() * 5) * 14, w = 30; if (!chevauche(x, -262, w, 26)) a.push({x, z: -262, w, d: 26, H, c: C[(a.length + 2) % 5], v: a.length, balcons: false});}
	return a;
})();
/** Écrans de façade : sur les immeubles hauts et trois tours (en dehors du cadre de base ils restent éteints). */
type Ecr = {p: V3; w: number; h: number};
const ECRANS: Ecr[] = (() => {
	const a: Ecr[] = [];
	IMMEUBLES.filter((b) => b.z === -205 && b.H >= 42).slice(0, 4).forEach((b) => a.push({p: [b.x, b.H * 0.5, b.z + b.d / 2 + 2.8], w: 24, h: 13.5}));
	IMMEUBLES.filter((b) => b.H >= 100 && b.z === -262).slice(0, 6).forEach((b) => a.push({p: [b.x, b.H * 0.6, b.z + b.d / 2 + 0.4], w: 20, h: 11.25}));
	for (const i of [0, 2, 3]) a.push({p: [TOURS[i].x, 150 + i * 14, TOURS[i].z + TOURS[i].w / 2 + 0.4], w: 20, h: 11.25});
	return a;
})();
export const N_ECRANS = ECRANS.length;
export const ECRANS_MH = ECRANS;
const Immeubles: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), GR = uni("#8a8e94", 0.6, 0.3), BL = bandeBlanche(), VERT = uni("#4a9a4a", 0.9), TERRA = uni("#c8683a", 0.85), r = alea(6);
		for (const b of IMMEUBLES) {
			L.add(facadeBrique(b.c, b.v % 3), boite(b.w, b.H, b.d), [b.x, b.H / 2, b.z]);
			L.box(BL, [b.x, b.H + 0.4, b.z], [b.w + 0.8, 0.8, b.d + 0.8]); L.box(GR, [b.x - b.w * 0.2, b.H + 2.2, b.z - 3], [4, 2.8, 3]); L.add(GR, cylindre(2.2, 2.2, 3.4, 12), [b.x + b.w * 0.25, b.H + 2.5, b.z + 2]); L.add(GR, cylindre(0.1, 2.2, 1.6, 12), [b.x + b.w * 0.25, b.H + 5, b.z + 2]);
			if (b.x === -60 && b.z === -205) {L.box(BL, [-60, 24.4, -190], [12, 0.4, 4.2]); L.box(GR, [-60, 25.2, -188.0], [12, 0.12, 0.12]); for (const s of [-5.8, -2.9, 0, 2.9, 5.8]) L.box(GR, [-60 + s, 24.9, -188.0], [0.12, 1.0, 0.12]);}
			if (!b.balcons) continue;
			const nf = Math.floor(b.H / 6);
			for (let f = 1; f < nf; f++) for (let c = 0; c < 6; c++) {
				if ((f + c + b.v) % 3 === 0) continue;
				if (b.x === -60 && f === 4) continue;
				const x = b.x - b.w / 2 + 2.5 + c * 5, y = f * 6 + 1.2, z = b.z + b.d / 2 + 1.2;
				L.box(BL, [x, y, z], [4.2, 0.3, 2.4]); L.box(GR, [x, y + 0.75, z + 1.1], [4.2, 0.12, 0.12]); for (const s of [-1, 0, 1]) L.box(GR, [x + s * 1.9, y + 0.5, z + 1.1], [0.1, 0.9, 0.1]);
				if (r() < 0.5) L.box(TERRA, [x - 1.2, y + 0.5, z + 0.5], [0.9, 0.7, 0.9]), L.box(VERT, [x - 1.2, y + 1.2, z + 0.5], [1.1, 0.9, 1.1]);
				if (r() < 0.3) L.box(uni("#e8eaee", 0.6), [x + 1.2, y + 0.45, z - 0.3], [1.3, 0.8, 0.6]);
			}
		}
		return L.fusion();
	}, []);
	return <Maillages lot={lot} ombre={false} />;
};
const texTete = (() => {
	let t: THREE.CanvasTexture | null = null;
	return () => {
		if (t) return t;
		const c = document.createElement("canvas"); c.width = 512; c.height = 288; const g = c.getContext("2d")!;
		const d = g.createLinearGradient(0, 0, 0, 288); d.addColorStop(0, "#9ad0ff"); d.addColorStop(1, "#e8f4ff"); g.fillStyle = d; g.fillRect(0, 0, 512, 288);
		g.fillStyle = "#e8c4a0"; g.beginPath(); g.arc(256, 150, 100, 0, 7); g.fill(); g.fillStyle = "#6a4a2a"; g.beginPath(); g.arc(256, 112, 100, Math.PI, 0); g.fill();
		g.fillStyle = "#222"; g.beginPath(); g.arc(222, 152, 9, 0, 7); g.arc(290, 152, 9, 0, 7); g.fill(); g.fillRect(236, 196, 40, 6);
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	};
})();
const MATE = new Map<string, THREE.MeshBasicMaterial>();
const Ecrans: React.FC<{allumes: number; texture?: THREE.Texture | null}> = ({allumes, texture}) => {
	const tex = texture ?? texEcranFacade();
	const on = useMemo(() => {const k = "on" + tex.uuid; let m = MATE.get(k); if (!m) {m = new THREE.MeshBasicMaterial({map: tex, toneMapped: false}); m.color.setScalar(1.15); MATE.set(k, m);} return m;}, [tex]);
	return <group>{ECRANS.map((e, i) => <group key={i} position={e.p}>
		<mesh material={uni("#161c28", 0.4, 0.4)}><boxGeometry args={[e.w + 1.4, e.h + 1.4, 0.7]} /></mesh>
		<mesh material={i < allumes ? on : ecranEteint()} position={[0, 0, 0.4]}><planeGeometry args={[e.w, e.h]} /></mesh>
	</group>)}</group>;
};

// ================================================================ tours riches
const triangle = (H: number, t: number, ph: number, vit: number) => {
	const haut = H - 14, T = haut / vit, per = 2 * (T + 3.5); let u = (((t + ph) % per) + per) % per;
	if (u < 3.5) return 1; u -= 3.5; if (u < T) return 1 + vit * u; u -= T; if (u < 3.5) return 1 + haut; u -= 3.5; return 1 + haut - vit * u;
};
/** hauteur (pied de la cabine) de la `k`-ième cabine générique de la tour `i` à l'instant `t`. */
export const yCabine = (i: number, k: number, t: number) => triangle(TOURS[i].H, t, k * 41 + i * 13, MH.vitesseCabines);
const CAB_SIZE: V3 = [5.6, 7.4, 4.6];
const CabinesTour: React.FC<{i: number; t: number}> = ({i, t}) => {
	const T = TOURS[i], nb = T.detail >= 2 ? 3 : 2;
	return <group>{Array.from({length: nb}, (_, k) => {
		const x = T.x + (k % 2 ? 3 : -3), y = yCabine(i, k, t), z = T.z + T.w / 2 + CAB_SIZE[2] / 2 + 0.4;
		return <group key={k} position={[x, y, z]}>
			<mesh material={verreBleu(0.5)} position={[0, CAB_SIZE[1] / 2, 0]}><boxGeometry args={[CAB_SIZE[0], CAB_SIZE[1], CAB_SIZE[2]]} /></mesh>
			<mesh material={orLisse()} position={[0, 0.2, 0]}><boxGeometry args={[CAB_SIZE[0] + 0.3, 0.4, CAB_SIZE[2] + 0.3]} /></mesh>
			<mesh material={orLisse()} position={[0, CAB_SIZE[1], 0]}><boxGeometry args={[CAB_SIZE[0] + 0.3, 0.5, CAB_SIZE[2] + 0.3]} /></mesh>
			{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], j) => <mesh key={j} material={orLisse()} position={[a * CAB_SIZE[0] / 2, CAB_SIZE[1] / 2, b * CAB_SIZE[2] / 2]}><boxGeometry args={[0.3, CAB_SIZE[1], 0.3]} /></mesh>)}
			<mesh material={uni("#e8eaee", 0.5)} position={[0, CAB_SIZE[1] / 2, -CAB_SIZE[2] / 2 + 0.3]}><boxGeometry args={[CAB_SIZE[0] - 0.4, CAB_SIZE[1] - 1, 0.2]} /></mesh>
		</group>;
	})}</group>;
};
const TourRiche: React.FC<{i: number; t: number; cabines: boolean}> = ({i, t, cabines}) => {
	const T = TOURS[i], {x, z, H, w} = T;
	const lot = useMemo(() => {
		const L = new Lot(), BL = bandeBlanche(), OR = orLisse(), GL = verreBleu(0.4);
		if (T.detail >= 1) {
			for (let y = 40; y < H - 10; y += 40) {L.box(BL, [x, y, z], [w + 4, 0.7, w + 4]); L.box(OR, [x, y + 0.45, z], [w + 4.1, 0.18, w + 4.1]);}
			for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.box(BL, [x + a * (w / 2 + 0.3), H / 2, z + b * (w / 2 + 0.3)], [0.9, H, 0.9]);
			for (const dx of [-3, 3]) L.box(OR, [x + dx, H / 2, z + w / 2 + 0.2], [0.4, H, 0.4]);
		}
		// sommet : dalle, villa blanche à baie vitrée, toit débordant, murets
		const top = H, px = 46;
		L.box(BL, [x, top + 0.6, z + 6], [px, 1.2, px]);
		L.box(BL, [x - 10, top + 5, z - 4], [22, 8, 14]); L.box(GL, [x - 10, top + 4.6, z + 3.06], [18, 5.6, 0.12]); L.box(BL, [x - 10, top + 9.3, z - 3], [24, 0.8, 17]);
		L.box(uni("#dfe6ee", 0.6), [x + 14, top + 2.2, z - 10], [10, 2.4, 8]);
		for (const s of [-1, 1]) L.box(BL, [x + s * (px / 2 - 0.2), top + 2.2, z + 6], [0.4, 2, px]); L.box(verreBleu(0.3), [x, top + 2.4, z + 6 + px / 2 - 0.2], [px, 2.2, 0.15]);
		return L.fusion();
	}, [i]);
	const top = H;
	return <group>
		<mesh material={facadeFine(i % 3)} geometry={boite(w, H, w)} position={[x, H / 2, z]} castShadow receiveShadow />
		<Maillages lot={lot} ombre={T.detail >= 1} />
		{T.detail >= 1 && <>
			<group position={[x + 8, top + 1.7, z + 12]}><Piscine w={26} d={12} t={t} debordement="+z" /></group>
			{[[-14, 18], [-16, 12], [14, 4]].map(([dx, dz], k) => <group key={k} position={[x + dx + 8, top + 1.2, z + dz + 12]} rotation={[0, k * 0.4 + 0.2, 0]}><Transat couleur={k % 2 ? "#ffd84a" : "#1ec4d8"} /></group>)}
			{[[-20, 22], [19, 22], [16, -4]].map(([dx, dz], k) => <group key={k} position={[x + dx, top + 1.2, z + dz]}><PalmierPot t={t} graine={k} s={1.1} /></group>)}
			{T.detail >= 2 && <group position={[x, top - 52, z]}><Toboggan R={w / 2 + 11} haut={54} tours={2.2} couleur={i % 2 ? "#ff9a1f" : "#e84a8a"} /></group>}
		</>}
		{cabines && T.detail >= 1 && <CabinesTour i={i} t={t} />}
	</group>;
};

// ================================================================ palier d'ascenseur (hall au pied de la tour de Sami, et étage 200)
/** Palier : sol de marbre, toit débordant, murs vitrés, poste du vigile, cabine à l'emplacement `cabine` (fournie ailleurs). Origine au sol au centre du fond (contre la tour), on regarde vers +z. */
const Palier: React.FC<{w?: number; d?: number; nom: string; vitres?: boolean}> = ({w = 28, d = 20, nom, vitres = true}) => {
	const lot = useMemo(() => {
		const L = new Lot(), MA = marbre(), BL = bandeBlanche(), OR = orLisse(), GL = verreBleu(0.28), DK = uni("#2a2c34", 0.5, 0.2);
		L.box(MA, [0, 0.2, d / 2], [w, 0.4, d]); L.box(BL, [0, 15.4, d / 2], [w + 2, 0.8, d + 2]); L.box(OR, [0, 14.9, d / 2], [w + 2.2, 0.3, d + 2.2]);
		for (const s of [-1, 1]) {if (vitres) L.box(GL, [s * (w / 2 - 0.1), 7.6, d / 2], [0.14, 14.4, d]); L.box(OR, [s * (w / 2), 7.6, d - 0.2], [0.5, 14.4, 0.5]);}
		L.box(BL, [-9, 7.6, d - 0.1], [10, 14.4, 0.4]); L.box(BL, [9, 7.6, d - 0.1], [10, 14.4, 0.4]); L.box(OR, [0, 14.2, d - 0.1], [8.4, 0.6, 0.5]);
		L.box(uni("#cfd5dc", 0.4, 0.4), [0, 7.3, 0.16], [10.4, 13.2, 0.1]); L.box(uni("#8a929c", 0.4, 0.4), [0, 7.3, 0.23], [0.15, 13.2, 0.06]);
		for (const [bx, by, bw, bh] of [[-5.5, 7.4, 0.8, 13.8], [5.5, 7.4, 0.8, 13.8], [0, 14.3, 11.8, 0.8], [0, 0.7, 11.8, 0.8]]) L.box(OR, [bx, by, 0.3], [bw, bh, 0.4]); // cadre doré (la cabine s'y loge)
		L.box(DK, [-8.5, 1.6, 5.2], [6.2, 2.4, 2.4]); L.box(uni("#8a6a44", 0.6), [-8.5, 2.9, 5.2], [6.4, 0.3, 2.7]); L.box(uni("#c8ccd2", 0.4, 0.4), [-8.5, 3.3, 5.0], [1.6, 0.5, 0.2]);
		for (const x of [-4.4, 4.4]) L.box(uni("#c8ccd2", 0.4, 0.5), [x, 1.5, 11], [0.3, 2.2, 0.3]);
		L.box(uni("#b02a3a", 0.9), [0, 0.45, d / 2 + 2], [4.4, 0.06, d - 4]);
		return L.fusion();
	}, [w, d, vitres]);
	return <group><Maillages lot={lot} /><group name={`MH-cabine-${nom}`} position={[0, 0.4, 0.4]} /></group>;
};

// ================================================================ étage 200 : villa de Sami
const Etage200: React.FC<{t: number; pelouse?: boolean}> = ({t, pelouse = true}) => {
	const sx = SAMI.x, sz = SAMI.z, y = E200_Y - 0.5;
	const lot = useMemo(() => {
		const L = new Lot(), BL = bandeBlanche(), OR = orLisse(), GL = verreBleu(0.35), GR = uni("#4aa84a", 0.9), WD = uni("#a47a4a", 0.7), MA = marbre();
		L.box(BL, [sx, y, sz + 22], [64, 1, 50]);
		L.box(BL, [sx - 24, y + 6, sz + 14], [20, 11, 14]); L.box(GL, [sx - 24, y + 5, sz + 21.06], [16, 8, 0.12]); L.box(BL, [sx - 24, y + 11.8, sz + 15], [23, 0.9, 17]);
		L.box(uni("#e4eaf2", 0.6), [sx - 24, y + 12.6, sz + 13], [10, 1, 8]);
		for (const s of [-1, 1]) L.box(BL, [sx + s * 31.6, y + 2.2, sz + 22], [0.6, 2.8, 50]); L.box(verreBleu(0.3), [sx, y + 2.2, sz + 47.4], [64, 3.4, 0.2]);
		if (pelouse) L.box(GR, [sx + 22, y + 0.9, sz + 38], [10, 0.5, 6]);
		// plaque dorée sur deux poteaux, à côté de la cabine (la plaque est un panneau à texte)
		L.box(WD, [sx + 10, y + 1.6, sz + 40], [6, 0.5, 2.2]);
		return L.fusion();
	}, [pelouse]);
	return <group>
		<Maillages lot={lot} />
		<mesh position={MH.e200.plaque} material={plaque("ÉTAGE 200")}><boxGeometry args={[14, 3.4, 0.5]} /></mesh>
		<group position={MH.e200.piscine}><Piscine w={22} d={14} t={t} debordement="+z" terrasse={3} /></group>
		<group position={[MH.e200.toboggan[0], E200_Y + 0.5, MH.e200.toboggan[2]]}><Toboggan R={6} haut={20} tours={2.2} larg={3} couleur="#e84a8a" /></group>
		{[[8, 24], [14, 36], [-3, 40]].map(([dx, dz], k) => <group key={k} position={[sx + dx, E200_Y, sz + dz]} rotation={[0, k, 0]}><Transat couleur={k % 2 ? "#ffd84a" : "#1ec4d8"} /></group>)}
		{[[-30, 30], [28, 44], [-8, 46]].map(([dx, dz], k) => <group key={k} position={[sx + dx, E200_Y, sz + dz]}><PalmierPot t={t} graine={k} s={1.1} /></group>)}
		<group position={[sx, E200_Y, sz + 6.9]}><Palier w={22} d={16} nom="e200" /></group>
	</group>;
};

// ================================================================ manoirs qui descendent (30a)
const DESC: {de: V3; a: V3; s: number; k: "argent" | "dome" | "palais" | "villa"; yaw: number; pitch: number; retard: number}[] = [
	{de: [120, 900, -900], a: [78, 150, -118], s: 2.1, k: "argent", yaw: -0.75, pitch: 1.0, retard: 0},
	{de: [-120, 1100, -1100], a: [-82, 235, -215], s: 1.9, k: "dome", yaw: 0.3, pitch: 0.95, retard: 0.04},
	{de: [330, 1000, -1250], a: [230, 300, -300], s: 2.0, k: "villa", yaw: -0.5, pitch: 1.0, retard: 0.07},
	{de: [-340, 1100, -1500], a: [-250, 340, -330], s: 2.0, k: "palais", yaw: 0.5, pitch: 0.95, retard: 0.1},
];
const ombreTex = (() => {let t: THREE.CanvasTexture | null = null; return () => {if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, d = g.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, "rgba(6,10,34,0.75)"); d.addColorStop(0.6, "rgba(6,10,34,0.55)"); d.addColorStop(1, "rgba(6,10,34,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t;};})();
const ManoirsDescendent: React.FC<{k: number}> = ({k}) => {
	const u = THREE.MathUtils.smoothstep(k, 0, 1), mat = useMemo(() => new THREE.MeshBasicMaterial({map: ombreTex(), transparent: true, depthWrite: false, toneMapped: false, fog: false}), []);
	return <group>{DESC.map((m, i) => {
		const kk = THREE.MathUtils.clamp((u - m.retard) / (1 - m.retard), 0, 1), e = kk * kk * (3 - 2 * kk), p: V3 = [m.de[0] + (m.a[0] - m.de[0]) * e, m.de[1] + (m.a[1] - m.de[1]) * e, m.de[2] + (m.a[2] - m.de[2]) * e];
		const sh: V3 = [p[0] + 0.4 * p[1] * 0.3, FY + 0.12, p[2] + 0.2 * p[1]];
		return <group key={i}>
			<group position={p} rotation={[m.pitch * (1 - 0.3 * e), m.yaw + 0.12 * Math.sin(i + e * 3), 0.05 * Math.cos(i * 2 + e * 2), "YXZ"]} scale={m.s}><ManoirDetache k={m.k} /></group>
			<mesh material={mat} position={sh} rotation={[-Math.PI / 2, 0, 0]} scale={[110 * m.s * (0.4 + 0.6 * e), 80 * m.s * (0.4 + 0.6 * e), 1]}><planeGeometry args={[1, 1]} /></mesh>
		</group>;
	})}</group>;
};

// ================================================================ socles des villas et manoirs vus d'en dessous (option `villasDessous`)
/** Socle étagé sous la dalle de chaque sommet (inversé : il rétrécit vers la tour), anneaux d'or, liseré turquoise (bord de piscine) autour de la dalle, éclairage dessous : une villa lue en volume depuis le sol. */
const SousVillas: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), BL = bandeBlanche(), OR = orLisse(), TQ = matLumi("#5ee8f0", 1.0) as unknown as THREE.Material, CL = matLumi("#fff2c8", 1.4) as unknown as THREE.Material, GL = verreBleu(0.4);
		TOURS.forEach((T, i) => {
			const manoir = MANOIRS_HAUTS.some(([k]) => k === i), px = manoir ? 130 : 46, pz = manoir ? 100 : 46, cz = T.z + 6, top = T.H, k = px / 46;
			L.box(BL, [T.x, top - 2.5 * k, cz], [px * 0.86, 5 * k, pz * 0.86]); L.box(OR, [T.x, top - 5.4 * k, cz], [px * 0.87, 0.7 * k, pz * 0.87]);
			L.box(BL, [T.x, top - 9 * k, cz], [px * 0.58, 7 * k, pz * 0.58]); L.box(OR, [T.x, top - 12.8 * k, cz], [px * 0.6, 0.6 * k, pz * 0.6]);
			L.box(BL, [T.x, top - 17 * k, cz], [px * 0.34, 8 * k, pz * 0.34]);
			L.box(OR, [T.x, top + 0.2, cz + pz / 2 + 0.2], [px + 0.8, 1.6, 0.5]); L.box(TQ, [T.x, top + 0.9, cz + pz / 2 + 0.3], [px + 0.6, 0.7, 0.4]);
			for (const s of [-1, 1]) {L.box(OR, [T.x + s * (px / 2 + 0.2), top + 0.2, cz], [0.5, 1.6, pz + 0.8]); L.box(TQ, [T.x + s * (px / 2 + 0.3), top + 0.9, cz], [0.4, 0.7, pz + 0.6]);}
			// baies vitrées en frise sous le rebord et lumières dessous
			L.box(GL, [T.x, top - 0.6, cz + pz / 2 - 0.1], [px * 0.96, 1.0, 0.2]);
			for (let n = -2; n <= 2; n++) for (let m = -1; m <= 1; m++) L.box(CL, [T.x + n * px * 0.17, top - 0.28, cz + m * pz * 0.28], [px * 0.06, 0.12, pz * 0.06]);
		});
		return L.fusion();
	}, []);
	return <Maillages lot={lot} ombre={false} />;
};

// ================================================================ la ville entière
export type Zone = "ville" | "hall" | "espace";
export type PropsMaisonHaute = {
	t: number; etat?: Etat; zones?: Zone[];
	/** `"absent"` (rien), `"chute"` (dans le ciel, `chuteK` 0…1 : de y ≈ 1500 au sol), `"pose"` (sur le terrain vague, dans son cratère) */
	manoir?: "absent" | "chute" | "pose"; chuteK?: number;
	/** portes du manoir 0…1 (battants vers l'intérieur, lumière dorée qui sort) */ portes?: number;
	/** âge (s) depuis l'impact, onde de poussière et débris (undefined = aucune) */ impact?: number; /** rayon final de l'anneau de poussière (défaut 150) */ impactR?: number;
	/** secousse du séisme 0…1 (cabanes qui tremblent, `t` fait la phase) et balancement de l'ampoule 0…1 */ seisme?: number; secousse?: number;
	/** porte de la caisse 0 (fermée) … 1 (ouverte) */ caissePorte?: number;
	/** nombre d'écrans de façade allumés (jusqu'à `N_ECRANS`) et leur image (portrait de Léo rendu ailleurs) */ ecrans?: number; ecranTexture?: THREE.Texture | null;
	/** manoirs de l'espace qui descendent vers la ville 0…1 (30a) */ descente?: number;
	nuages?: boolean; mouettes?: boolean; cabines?: boolean; foule?: boolean;
	/** (22/12/2026, plan 1a) deux bandes de nuages denses (y 270 et y 590) que les tours percent, à la place des cumulus épars ; `villasDessous` : socles étagés (anneaux d'or, liseré turquoise de piscine, éclairage dessous) sous les villas et manoirs du sommet, pour les lire en volume vus d'en bas */
	nuagesCouches?: boolean; villasDessous?: boolean; /** échelle des manoirs du sommet des très hautes tours (défaut 1) */ manoirsEchelle?: number; /** zones [x, z, rayon] sans nuage en plus, couche y 270 (`trousA`) et y 590 (`trousB`) */ trousA?: V3[]; trousB?: V3[]; /** pas de touffes d'herbe plates sur le terrain vague / pas de pelouse à l'étage 200 */ sansHerbes?: boolean; sansPelouse?: boolean;
	/** (10b) la tôle du toit de la caisse ploie au milieu, 0…1 */ toitPlie?: number;
	/** (17a, v2) décalage de l'ampoule au fil (fil rigide, le bulbe seul est déplacé) et intensité de sa lumière (défaut 110) */ ampouleDec?: V3; ampouleI?: number;
	/** (14c) enlève les vitres latérales du hall au pied de la tour de Sami (caméra qui filme à travers le mur de gauche) */ palierOuvert?: boolean;
	/** 0…1 : le ciel fonce vers le bleu nuit avec l'élévation du regard, même depuis le sol (1a) ; `lune` : la Lune dans ce ciel (1a) */ cielHaut?: number; lune?: boolean;
};
export const LieuMaisonHaute: React.FC<PropsMaisonHaute> = ({t, ampouleDec, ampouleI, etat = "jour", zones = ["ville"], manoir = "absent", chuteK = 0, portes = 0, impact, seisme = 0, secousse = 0, impactR = 150, caissePorte = 0, ecrans = 0, ecranTexture = null, descente = 0, nuages = true, mouettes = true, cabines = true, cielHaut = 0, lune = false, nuagesCouches = false, villasDessous = false, manoirsEchelle = 1, trousA = [], trousB = [], sansHerbes = false, sansPelouse = false, toitPlie = 0, palierOuvert = false}) => {
	const ville = zones.includes("ville"), hall = zones.includes("hall"), esp = zones.includes("espace");
	const ym = FY - 0.4 + (1 - THREE.MathUtils.clamp(chuteK, 0, 1)) ** 2 * 1500;
	return <group>
		<CielMH etat={etat} haut={cielHaut} />
		{ville && <>
			<Terrain /><Cabanes t={t} seisme={seisme} /><Caisse t={t} porte={caissePorte} secousse={secousse} seisme={seisme} plie={toitPlie} dec={ampouleDec} ampI={ampouleI} /><TerrainVague pose={manoir === "pose"} herbes={!sansHerbes} />
			<group position={MH.decharge.c}><MontagneOrdures w={MH.decharge.w} d={MH.decharge.d} haut={MH.decharge.haut} /></group>
			{mouettes && <Mouettes p={MH.mouettes} rayon={26} n={7} s={2.2} t={t} />}
			<Immeubles /><Ecrans allumes={ecrans} texture={ecranTexture} />
			{TOURS.map((T, i) => <TourRiche key={i} i={i} t={t} cabines={cabines} />)}
			{MANOIRS_HAUTS.map(([i, k]) => <group key={"mh" + i} position={[TOURS[i].x, TOURS[i].H + 1.2, TOURS[i].z + 6]}>
				<mesh material={uni("#f4f6fa", 0.55)} position={[0, 0.6, 0]}><boxGeometry args={[130, 2.4, 100]} /></mesh>
				<group position={[0, 1.8, 0]} scale={2.6 * manoirsEchelle}>{k === "dome" ? <ManoirDome /> : k === "argent" ? <ManoirArgent /> : <ManoirPalais />}</group>
			</group>)}
			{lune && <LuneMH p={[-330, 2750, -3300]} R={380} sansBrume />}
			<Etage200 t={t} pelouse={!sansPelouse} />
			<group position={[SAMI.x, 0, SAMI.z + 7.4 - 0.4]}><Palier nom="sol" vitres={!palierOuvert} /></group>
			{villasDessous && <SousVillas />}
			{nuages && nuagesCouches && <>
				<NuagesVolume centre={[0, 270, -800]} etendue={[3200, 3000]} epaisseur={26} n={190} seed={7} t={t} vitesse={1.4} taille={1.2} trous={[[-33, 482, 300], [-20, 700, 160], ...trousA]} />
				<NuagesVolume centre={[0, 590, -900]} etendue={[3400, 3200]} epaisseur={26} n={170} seed={19} t={t} vitesse={-1.1} taille={1.3} trous={[[-71, 210, 330], ...trousB]} />
			</>}
			{nuages && !nuagesCouches && <>
				<NuagesVolume centre={[0, 270, -800]} etendue={[2600, 2200]} epaisseur={70} n={80} seed={7} t={t} vitesse={1.4} />
				<NuagesVolume centre={[0, 590, -900]} etendue={[2800, 2400]} epaisseur={80} n={70} seed={19} t={t} vitesse={-1.1} taille={1.15} />
			</>}
			{[[-30, -155.5], [20, -155.5], [90, -155.5], [-120, -155.5], [160, -155.5], [210, -155.5], [-180, -155.5]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} s={0.62} graine={i + 2} t={t} />)}
			{manoir !== "absent" && <group position={manoir === "pose" ? [MH.manoir.c[0], FY - 0.4, MH.manoir.c[2]] : [MH.manoir.c[0] - 30 * (1 - chuteK), ym, MH.manoir.c[2] - 60 * (1 - chuteK)]} rotation={manoir === "chute" ? [1.6 * (1 - chuteK) ** 0.5, 0.25 * (1 - chuteK), 0.06 * (1 - chuteK), "YXZ"] : [0, 0, 0]}>
				<ManoirOr portes={manoir === "pose" ? portes : 0} t={t} dessous={manoir === "chute"} />
				{manoir === "chute" && chuteK < 0.8 && <RemousChute k={chuteK} />}
			</group>}
			{manoir === "pose" && <group position={MH.piscineOr}><Piscine w={120} d={62} t={t} terrasse={5} carrelage="#f6f0dc" /></group>}
			{impact !== undefined && <OndeImpact p={[MH.manoir.c[0], FY, MH.manoir.c[2] + 10]} age={impact} r={impactR} haut={16} sol={FY} />}
			{descente > 0 && <ManoirsDescendent k={descente} />}
		</>}
		{hall && <group position={MH.hall.O}><HallOr t={t} /></group>}
		{esp && <group><EspaceMH O={MH.espace.O} t={t} /></group>}
	</group>;
};
export {HALL, MANOIR, ESP};
