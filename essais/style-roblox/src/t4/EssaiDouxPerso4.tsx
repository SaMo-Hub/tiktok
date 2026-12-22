// COPIE de Perso4.tsx pour l'essai « lumière douce » (22/12/2026) : seules différences = `manche` (avant-bras raccourci sous une main à doigts),
// relief de tissu sur les étoffes, peau et arêtes un peu plus douces.
// Personnage du style t4 (15/12/2026) : corps R6 à arêtes vives et textures peintes, tête cylindrique bombée,
// visage manga fin peint sur la tête, cheveux en mèches striées brillantes, accessoires en relief.
// Membres pliables au coude et au genou (Membres4.ts : un seul bloc replié en onglet, coin extérieur arrondi ; à pli nul,
// bloc d'origine). Unités : 1 = 1 stud, personnage ≈ 5,3 de haut.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {continueRender, delayRender, staticFile} from "remotion";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {Coif, coiffure, coiffureDouce, stries, striesDouces} from "./Cheveux4";
import {aiguilletteGeo, brocheGeo, capeAcademieGeo, capeGeo, fermoirGeo, capucheGeo, colAcademieGeo, colGeo, echarpeGeo, epauliereGeo, epauliereLamesGeo, etoleGeo, jupeGeo, pelerineGeo, PEL_BANDE, PEL_LONG, sacochesGeo} from "./Vetements4";
import {Habit, MODELES_JUPE, facesTorse, jambe as texJambe, manche as texManche, texJupe} from "./Tenues4";
import {Expr, FormeOeil, IMAGES_VISAGE, Motif, PisteExpr, StyleYeux, VISAGES_A_CHARGER, visage} from "./Visage4";
import {alea, grain, nuance, toile} from "./Tex4";
import {Contour4, OptsContour} from "./Contour4";
import {Efface, appliquerEfface} from "../../../../bibliotheque/three/effets/Effacement";
import {charniere, matricePli, membrePlie, piecePliee, pliBout, pliTaille, torsePlie, ZONE_JAMBE} from "./Membres4";

const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- chargement de la fonte (sous-titres)
let chargement: Promise<void> | null = null;
export const usePret4 = () => {
	const [h] = useState(() => delayRender("fonte t4"));
	const [pret, setPret] = useState(false);
	const {advance} = useThree();
	useEffect(() => {
		if (!chargement) {const f = new FontFace("Outfit", `url(${staticFile("Outfit-Black.ttf")})`, {weight: "900"}); chargement = Promise.all([f.load().then((x) => {document.fonts.add(x);}), ...VISAGES_A_CHARGER.map((n) => new Promise<void>((ok) => {const im = new Image(); im.onload = () => {IMAGES_VISAGE[n] = im; ok();}; im.onerror = () => ok(); im.src = staticFile(`visages/${n}.png`);}))]).then(() => undefined);}
		chargement.then(() => setPret(true));
	}, []);
	useEffect(() => {if (pret) {advance(performance.now()); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}}, [pret, advance, h]);
	return pret;
};

// ---------------------------------------------------------------- géométries
// Tête R6 de Roblox, aux cotes relevées sur le modèle fourni par Sacha (roblox-r6.glb, 15/12/2026) : cylindre de
// rayon 0,6 et de hauteur 1,2 ; flanc droit de y = -0,3 à +0,3 ; congé en quart de cercle de rayon 0,3 en haut et en bas ;
// dessus et dessous plats de rayon 0,3.
const profilTete = () => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 56, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.computeVertexNormals();
	return g;
};
// ---- (21/12/2026, a52 « Le Roi Démon », demande de Sacha : « rends la tête un peu plus carrée ») tête plus carrée, ADDITIF : sans
// `teteCarree`, la géométrie d'origine (`GEO.tete`) est utilisée telle quelle. `k` 0…1 : la section horizontale passe du cercle à un
// carré arrondi (superellipse d'exposant 2 + 5 k), face avant et côtés presque plats (avant à 0,6 × (1 − 0,03 k)), arêtes verticales
// marquées, coins arrondis ; les congés du dessus et du dessous passent de 0,3 à 0,3 − 0,1 k (dessus plus plat, encore bombé). Les UV du
// visage ne changent pas. Les cheveux sont déformés de la même façon (rien ne rentre ni ne flotte) ; les accessoires de tête passent
// par `carrerGeo` (même déformation, dans le repère de la tête) ou `rayonTeteCarree`.
/** Facteur radial (× rayon du cercle) de la tête carrée à l'azimut `th` (rad, 0 = devant). */
export const facteurCarre = (th: number, k: number) => {
	if (!k) return 1;
	const n = 2 + 5 * k, f = 1 - 0.03 * k;
	return f / Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), 1 / n);
};
/** Rayon de la surface de la tête (partie droite, |y| ≤ 0,3) à l'azimut `th`. */
export const rayonTeteCarree = (th: number, k: number) => 0.6 * facteurCarre(th, k);
/** Rayon du profil vertical de la tête (congé `C`) à la hauteur y (repère du centre de la tête, |y| ≤ 0,6). */
const rayonProfil = (y: number, C: number) => {const a = Math.abs(y), h = 0.6 - C; return a <= h ? 0.6 : h + Math.sqrt(Math.max(0, C * C - (a - h) ** 2));};
/** Rapport des rayons du profil carré (congé 0,3 − 0,1 k) et d'origine (0,3) à la hauteur y ; s'éteint au-dessus et au-dessous de la tête. */
const rapportProfil = (y: number, k: number) => {
	const ya = Math.min(0.599, Math.abs(y)), r = rayonProfil(ya, 0.3 - 0.1 * k) / rayonProfil(ya, 0.3);
	return Math.abs(y) <= 0.6 ? r : 1 + (r - 1) * Math.max(0, 1 - (Math.abs(y) - 0.6) / 0.3);
};
/** Copie d'une géométrie déformée comme la tête carrée (repère du centre de la tête) : x, z multipliés par le facteur de leur azimut et
 *  par le rapport des profils à leur hauteur. */
export const carrerGeo = (g: THREE.BufferGeometry, k: number, normales = true) => {
	const c = g.clone(), p = c.getAttribute("position");
	for (let i = 0; i < p.count; i++) {const x = p.getX(i), z = p.getZ(i), f = facteurCarre(Math.atan2(x, z), k) * rapportProfil(p.getY(i), k); p.setXYZ(i, x * f, p.getY(i), z * f);}
	p.needsUpdate = true; if (normales) c.computeVertexNormals(); c.computeBoundingSphere(); c.computeBoundingBox();
	return c;
};
const TETES_CARREES = new Map<number, THREE.BufferGeometry>();
/** Tête carrée (lathe plus fin : 160 côtés, pour des arêtes nettes), en cache par `k`. */
export const geoTeteCarree = (k: number) => {
	let g = TETES_CARREES.get(k);
	if (!g) {
		const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
		for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
		for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
		pts.push(new THREE.Vector2(0.001, H));
		const l = new THREE.LatheGeometry(pts, 160, Math.PI, Math.PI * 2), uv = l.getAttribute("uv"), pp = l.getAttribute("position");
		for (let i = 0; i < pp.count; i++) uv.setY(i, (pp.getY(i) + H) / (2 * H));
		g = carrerGeo(l, k); TETES_CARREES.set(k, g);
	}
	return g;
};
const VET = {col: colGeo(), colAcademie: colAcademieGeo(), echarpe: echarpeGeo(), etole: etoleGeo(), epauliere: epauliereGeo(1), cape: capeGeo(), capeAca: capeAcademieGeo(), capuche: capucheGeo(), sacoches: sacochesGeo(), pelerine: [pelerineGeo(-1), pelerineGeo(1)], aiguillette: aiguilletteGeo(-1), broche: brocheGeo(), fermoir: fermoirGeo(), jupe: jupeGeo(), epauliereD: epauliereGeo(-1)};
/** Épaulières en lames (17/12/2026), construites à la première utilisation. */
let LAMES_G_: ReturnType<typeof epauliereLamesGeo> | null = null, LAMES_D_: ReturnType<typeof epauliereLamesGeo> | null = null;
const lames = () => {if (!LAMES_G_) {LAMES_G_ = epauliereLamesGeo(1); LAMES_D_ = epauliereLamesGeo(-1);} return [LAMES_G_, LAMES_D_!] as const;};
const cacheCote = new Map<string, THREE.Material>();
const matCote = (c: string, rug: number, cote: THREE.Side) => {const k = `${c}-${rug}-${cote}`; let m = cacheCote.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, side: cote}); cacheCote.set(k, m);} return m;};
/** Mantelet d'uniforme : texture peinte (étoffe + bande d'or sur le bord inférieur), solidaire de la coque (même UV). */
/** Jupe longue (accessoire du bassin, 16/12/2026) : étoffe + tablier peints (`texJupe`), double face. */
const matJupe = (c: string, tablier?: string) => {const k = `jupe-${c}-${tablier}`; let m = mats.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: texJupe(c, tablier), roughness: 0.85, side: THREE.DoubleSide}); mats.set(k, m);} return m;};
/** Jupe sur mesure (16/12/2026) : toile peinte par `MODELES_JUPE[modele]`, et/ou ourlet qui flotte (`flotte`, temps `t`). */
const matsJupeVille = new Map<string, {m: THREE.Material; t: {value: number}}>();
const matJupeVille = (c: string, modele: string | undefined, flotte: number, t: number) => {
	const k = `jupeV-${c}-${modele}-${flotte}`;
	let e = matsJupeVille.get(k);
	if (!e) {
		const map = modele && MODELES_JUPE[modele] ? toile(`jupeM-${modele}-${c}`, 1024, 512, MODELES_JUPE[modele]) : texJupe(c);
		const m = new THREE.MeshStandardMaterial({map, roughness: 0.8, side: THREE.DoubleSide}), u = {value: 0}, A = flotte.toFixed(3);
		if (flotte) {
			m.onBeforeCompile = (sh) => {
				sh.uniforms.uJupeT = u;
				sh.vertexShader = "uniform float uJupeT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
				{float w = pow(clamp(uv.y, 0.0, 1.0), 1.6) * ${A}, a = atan(position.x, position.z);
				float g = 1.0 + w * (0.07 + 0.05 * sin(uJupeT * 1.3 + a * 3.0));
				transformed.x *= g; transformed.z *= g;
				transformed.y += w * 0.08 * sin(uJupeT * 1.1 + a * 2.0);}`);
			};
			m.customProgramCacheKey = () => "jupeFlotte" + A;
		}
		e = {m, t: u}; matsJupeVille.set(k, e);
	}
	e.t.value = t;
	return e.m;
};
const matPelerine = (couleur: string, galon: string) => {
	const cle = `pelerine-${couleur}-${galon}`;
	let m = mats.get(cle);
	if (!m) {
		const W = 128, H = 512, bande = Math.round((PEL_BANDE / PEL_LONG) * H);
		const tx = toile(cle, W, H, (g) => {
			g.fillStyle = couleur; g.fillRect(0, 0, W, H); grain(g, 0, 0, W, H, 500, alea(7), 0.04, 2);
			g.fillStyle = galon; g.fillRect(0, 0, W, bande);
			g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, W, 3);
		});
		m = new THREE.MeshStandardMaterial({map: tx, roughness: 0.6, side: THREE.DoubleSide}); mats.set(cle, m);
	}
	return m;
};
const GEO = {
	tete: profilTete(),
	torse: new RoundedBoxGeometry(2, 2, 1, 4, 0.11),
	bras: new RoundedBoxGeometry(1, 2, 1, 4, 0.11),
	jambe: new RoundedBoxGeometry(1, 2, 1, 4, 0.11),
	bloc: new RoundedBoxGeometry(1, 1, 1, 2, 0.06),
	boule: new THREE.SphereGeometry(1, 20, 14),
	touffe: new THREE.IcosahedronGeometry(1, 1),
	cone: new THREE.ConeGeometry(1, 1, 20),
	disque: new THREE.CylinderGeometry(1, 1, 1, 28),
	/** Rotule de hanche (16/12/2026) : cylindre sur l'axe de la hanche, invisible jambe droite, qui comble le coin ouvert entre le
	 *  bas du torse et le haut de la cuisse quand la jambe pivote (sinon une marche apparaît au bassin). */
	hanche: (() => {const g = new THREE.CylinderGeometry(0.49, 0.49, 0.96, 24); g.rotateZ(Math.PI / 2); return g;})(),
};
const mats = new Map<string, THREE.Material>();
/** Relief de toile (trame croisée fine), commun à toutes les étoffes de l'essai. */
export const tissuRelief = () => toile("ed-tissu-relief", 128, 128, (g) => {
	const im = g.createImageData(128, 128), r = alea(3);
	for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {const v = 128 + 50 * Math.sin((x / 128) * Math.PI * 32) * Math.cos((y / 128) * Math.PI * 32) + (r() - 0.5) * 50, i = (y * 128 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;}
	g.putImageData(im, 0, 0);
}, [7, 7], false);
/** Avant-bras raccourci (rapport `k` au-delà du coude), bras droit ou plié de `deg` : place pour une vraie main. */
const cacheCourt = new Map<string, THREE.BufferGeometry>();
const raccourcir = (g: THREE.BufferGeometry, deg: number, k: number) => {
	const cle = `${g.uuid}-${k}`; let c = cacheCourt.get(cle);
	if (!c) {
		c = g.clone(); const p = c.getAttribute("position"), th = rad(deg); let sg = 0;
		for (let i = 0; i < p.count; i++) if (-(p.getY(i) - 0.05) * Math.cos(th) > 0.55 * Math.cos(th)) sg += p.getZ(i);
		const dy = -Math.cos(th), dz = Math.sin(th) * (sg < 0 ? -1 : 1);
		for (let i = 0; i < p.count; i++) {const t = (p.getY(i) - 0.05) * dy + p.getZ(i) * dz; if (t > 0.5) {const m = (t - 0.5) * (k - 1); p.setY(i, p.getY(i) + dy * m); p.setZ(i, p.getZ(i) + dz * m);}}
		p.needsUpdate = true; c.computeBoundingSphere(); cacheCourt.set(cle, c);
		// (22/12/2026) en animation chaque angle fait une géométrie : on ne garde que les 240 dernières (rendu inchangé)
		if (cacheCourt.size > 240) {const [k0, g0] = cacheCourt.entries().next().value!; g0.dispose(); cacheCourt.delete(k0);}
	} else if (cacheCourt.size > 120) {
		cacheCourt.delete(cle); cacheCourt.set(cle, c);
	}
	return c;
};
export const mat4 = (couleur: string, rug = 0.7, metal = 0, emissif = 0) => {
	const cle = `${couleur}-${rug}-${metal}-${emissif}`;
	let m = mats.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({color: couleur, roughness: rug, metalness: metal, emissive: emissif ? couleur : "#000", emissiveIntensity: emissif}); mats.set(cle, m);}
	return m;
};
const matTex = (cle: string, map: THREE.Texture, rug = 0.82) => {
	let m = mats.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({map, roughness: 0.92, bumpMap: tissuRelief(), bumpScale: 0.6}); mats.set(cle, m);}
	return m;
};
const matsCheveux = new Map<string, THREE.Material>();
const matCheveux = (couleur: string) => {
	let m = matsCheveux.get(couleur);
	if (!m) {
		const c = new THREE.Color(couleur), hsl = {h: 0, s: 0, l: 0}; c.getHSL(hsl);
		const teinte = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s), 0.84);
		const spec = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s + 0.1), 0.55);
		m = new THREE.MeshPhysicalMaterial({vertexColors: true, color: teinte, map: stries(), flatShading: true, roughness: 0.8, metalness: 0.0, specularColor: spec, specularIntensity: 0.4, side: THREE.DoubleSide});
		matsCheveux.set(couleur, m);
	}
	return m;
};
/** Cheveux lisses (coiffure `blond`) : ombrage doux, stries peu marquées, un peu plus brillants. */
/** Cheveux lisses (anime, blond) : matériau propre à chaque teinte, pour qu'ils gardent leur couleur sous une lumière forte (15/12/2026).
 *  Base = teinte × teinte plus saturée (donc plus profonde, elle ne blanchit pas), reflet spéculaire teinté de la couleur des cheveux
 *  (MeshPhysical : `specularColor`), rugosité 0,62, jamais d'émissif. */
const matsCheveuxDoux = new Map<string, THREE.Material>();
const matCheveuxDoux = (couleur: string) => {
	let m = matsCheveuxDoux.get(couleur);
	if (!m) {
		const c = new THREE.Color(couleur), hsl = {h: 0, s: 0, l: 0}; c.getHSL(hsl);
		const blond = hsl.l > 0.6 && hsl.s > 0.3; // blond : teinte tirée vers le jaune doré (un gris argenté reste gris)
		const h = blond ? 0.112 : hsl.h;
		const teinte = new THREE.Color().setHSL(h, blond ? 1 : Math.min(1, hsl.s * 1.5), blond ? 0.78 : 0.88);
		const spec = new THREE.Color().setHSL(h, Math.min(1, hsl.s + 0.1), 0.6);
		m = new THREE.MeshPhysicalMaterial({vertexColors: true, color: teinte, map: striesDouces(), flatShading: false, roughness: 0.7, metalness: 0.0, specularColor: spec, specularIntensity: 0.3, side: THREE.DoubleSide});
		matsCheveuxDoux.set(couleur, m);
	}
	return m;
};
/** Cheveux qui flottent : copie du matériau des cheveux dont les sommets ondulent (temps `uFlotteT`), mèches basses plus mobiles. */
const matsFlotte = new Map<string, {m: THREE.Material; t: {value: number}}>();
const matFlotte = (base: THREE.Material, ampl: number, t: number) => {
	const k = `${base.uuid}-${ampl}`;
	let e = matsFlotte.get(k);
	if (!e) {
		const m = base.clone(), u = {value: 0}, A = ampl.toFixed(3);
		m.onBeforeCompile = (sh) => {
			sh.uniforms.uFlotteT = u;
			sh.vertexShader = "uniform float uFlotteT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			{float d = clamp(0.25 - transformed.y, 0.0, 3.0), w = (0.35 * d + 0.55 * d * d) * ${A}, tt = uFlotteT;
			transformed.x += w * (0.11 * sin(1.5 * tt + 2.1 * transformed.y + 1.3 * transformed.z) + 0.09 * transformed.x / (abs(transformed.x) + 0.25));
			transformed.z += w * (0.12 * sin(1.2 * tt + 2.5 * transformed.y + 1.7 * transformed.x + 1.0) - 0.04);
			transformed.y += w * 0.09 * (1.0 + 0.6 * sin(1.05 * tt + 3.0 * transformed.x + 0.7 * transformed.z));}`);
		};
		m.customProgramCacheKey = () => "flotte" + A;
		e = {m, t: u}; matsFlotte.set(k, e);
	}
	e.t.value = t;
	return e.m;
};
const NOIR = new THREE.MeshStandardMaterial({color: "#07060b", roughness: 1});
const GRIS = new THREE.MeshStandardMaterial({color: "#8c8c8c", roughness: 0.75});

// ---------------------------------------------------------------- types
export type Tenue4 = {
	styleYeux?: StyleYeux; motif?: Motif; formeOeil?: FormeOeil; visageImage?: string; visageYeuxY?: number; visageBoucheY?: number;
	peau: string; iris?: string; cheveux: string; cheveux2?: string; coiffure: Coif; habit: Habit; taille?: number; joues?: boolean; barbe?: string;
	/** Essai doux : décalage [rentrer, monter] du pivot de l'épaule gauche / droite, pour un bras tendu qui reste collé au torse. */ epauleG?: [number, number]; epauleD?: [number, number];
	/** Essai doux : tibia raccourci (rapport au-delà de t = 0,5 sous le genou) : le bas du pantalon et la chaussure sont des pièces à part. */ jambeK?: number;
	/** Essai doux : rapport de longueur du bout de l'avant-bras (1 = d'origine). */ manche?: number;
	/** Accessoires en relief. */
	colDoublure?: string; colLisere?: string; galon?: string; pelerine?: string; aiguillette?: string; broche?: string; fermoir?: string; fermoirChaine?: string; fermoirOr?: boolean; chaine?: string; plaques?: string; capuche?: string; sacoches?: string; epauliere?: string; capeCourte?: string; capeDoublure?: string;
	col?: string; etole?: string; boules?: string; echarpe?: string; cape?: string; chapeau?: string; casque?: string; plumet?: string;
	/** Couronne (v9, le roi de « La flamme blanche ») : bandeau à fleurons posé sur les cheveux. */ couronne?: string;
	/** Casque ouvert (gardes t4, 16/12/2026) : bombe qui s'arrête au-dessus des sourcils, bord, couvre-nuque ; le visage reste visible. */
	casqueOuvert?: boolean;
	/** (17/12/2026) Épaulières à coiffe et lames étagées d'or (`epauliereLamesGeo`) sur les deux bras, couleur du métal ; `epauliereLis` = liseré ; absent = rien. */
	epauliereLames?: string; epauliereLis?: string;
	/** Jupe longue montée sur le bassin (suit les hanches, pas le buste ; `jupeGeo`) et son tablier peint ; `epaulieres` : épaulière sur les deux bras. */
	jupe?: string; jupeTablier?: string; epaulieres?: boolean;
	/** Cheveux qui flottent (« Le mur d'eau », 16/12/2026) : amplitude 0…1+ ; ondulation lente, mèches basses soulevées et écartées,
	 *  comme des algues (Nina 1, figurants de l'eau 0,4). Absent = matériau d'origine (rendu inchangé). */
	flotte?: number;
	/** Accessoires libres (16/12/2026) : rendus dans le repère de la tête (centre de la tête), du buste (haut des hanches, torse de y 0
	 *  à 2, suit la taille) ou du bassin (pieds à y 0). Jamais pour une silhouette ni un corps nu. */
	extraTete?: React.ReactNode; extraBuste?: React.ReactNode; extraBassin?: React.ReactNode;
	/** Jupe sur mesure (16/12/2026) : toile `MODELES_JUPE[jupeModele]`, ourlet qui flotte (`jupeFlotte`), longueur relative (`jupeLong`, 1 = cheville). */
	jupeModele?: string; jupeFlotte?: number; jupeLong?: number;
	/** « Le tournoi » (a24, 17/12/2026) : les bouts des bras s'effacent (mains transparentes, bleutées, liseré clair). `k` 0…1 = degré
	 *  d'effacement, `long` = longueur (en studs) à partir du bout des doigts (0,5 = les doigts, 1,1 = jusqu'au coude), `cotes` = bras
	 *  concernés (1 = gauche du perso, -1 = droit ; défaut les deux). Absent = rendu d'origine. */
	fantome?: {k: number; long?: number; cotes?: (1 | -1)[]; net?: boolean;
		/** (22/12/2026, v16 « La fille qui arrête la pluie ») temps en s : la partie effacée devient de l'EAU animée (bleu transparent,
		 *  caustiques qui bougent, liseré clair de Fresnel) au lieu du fantôme bleuté ; absent = fantôme d'origine (rendu inchangé). */
		eau?: number;
		/** a25 (La foudre) : 0…1 = TOUT le corps (torse, bras, jambes, jupe) devient translucide et bleuté, la tête reste nette (la mère « presque plus que son visage »). */ corps?: number};
	/** « Les lutins » (v03, 17/12/2026) : chaussure ou objet posé sous le pied droit / gauche (repère du bas de la jambe, semelle à
	 *  y 0, pointe vers +z), qui suit hanche, genou et cheville. Absent = rendu d'origine. */
	extraPiedD?: React.ReactNode; extraPiedG?: React.ReactNode;
	/** « Le cadeau vide » (18/12/2026) : objet porté à la main droite / gauche dans le repère de `objetD`/`objetG` (moufle, ruban au
	 *  poignet, longs doigts), en plus de l'objet tenu ; `visageNu` = tête unie de la couleur `peau`, sans visage peint (créature :
	 *  yeux posés en `extraTete`). Absents = rendu d'origine. */
	extraMainD?: React.ReactNode; extraMainG?: React.ReactNode; visageNu?: boolean;
	/** (22/12/2026, « La main vide » a54) pièce qui épouse le bras droit / gauche (bandage, manche nue) : fonction appelée avec la
	 *  géométrie du bras de l'image (droite ou pliée au coude, `membrePlie`), rendue dans le repère du maillage du bras (même position,
	 *  suit l'épaule, la torsion et le coude). Absents = rendu d'origine. */
	extraBrasD?: (geo: THREE.BufferGeometry) => React.ReactNode; extraBrasG?: (geo: THREE.BufferGeometry) => React.ReactNode;
	/** « La finale » (a26 v4, 18/12/2026) : col montant abaissé (0 = d'origine, 1 = moitié de sa hauteur, base fixe) pour dégager la bouche
	 *  dans un gros plan qui parle. Absent = rendu d'origine. */
	colBas?: number;
	/** a26 v4 : silhouette sans ses deux yeux blancs (l'ombre géante a ses six yeux à elle). */
	silhouetteSansYeux?: boolean;
	/** a27 v3 : visage posé sur la tête d'une silhouette (repère du centre de la tête, +z = nez) ; absent = rendu d'origine. */
	extraTeteSil?: React.ReactNode;
	/** a27 v3 : cheveux de silhouette reculés (la coque du visage de l'ombre géante les traverse). */
	cheveuxReculs?: number;
	/** (21/12/2026, a52) tête plus carrée, 0…1 (`facteurCarre`) : cheveux déformés pareil ; absent = tête d'origine (rendu inchangé). */
	teteCarree?: number;
	/** (21/12/2026, a52, « réduis un peu la taille des corps ») corps (torse, bras, jambes et tout ce qui s'y accroche) mis à l'échelle
	 *  `corpsK` sous une tête de taille inchangée (pieds au sol, cou à 4 × corpsK) ; `squelette4` / `repereMain4` suivent. Absent = 1. */
	corpsK?: number;
	/** (21/12/2026, essai Moussa City) contour noir « dessin animé » autour de tout le personnage et de ce qu'il tient (`Contour4.tsx`) :
	 *  épaisseur en pixels (4 conseillé), ou {px, c}. Absent = rendu d'origine. */
	contour?: number | OptsContour;
	/** (22/12/2026, « Le jour et la nuit ») fondu de tout le corps du bas vers le haut (`sens` "part") ou du haut vers le bas ("vient"), `k` 0…1, `y0`/`h` = pieds et hauteur en monde (voir `Effacement` de la bibliothèque) ; absent = rendu inchangé. */
	efface?: Efface;
};
// ---- matière « fantôme » des bras (additive : n'existe que si la prop `fantome` est donnée)
const FIN_BRAS = new WeakMap<THREE.BufferGeometry, THREE.Vector3>();
const finBras = (g: THREE.BufferGeometry) => {
	let v = FIN_BRAS.get(g);
	if (!v) {
		const pos = g.getAttribute("position"), ep = new THREE.Vector3(0, 0.9, 0), d: [number, number][] = [];
		// (22/12/2026) plis indexés de Membres4 (`parCoin`) : un point par coin de triangle, comme l'ancien maillage sans index
		const ix = g.userData.parCoin && g.index ? g.index : null, nc = ix ? ix.count : pos.count;
		for (let j = 0; j < nc; j++) {const i = ix ? ix.getX(j) : j; d.push([new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).distanceTo(ep), i]);}
		d.sort((a, b) => b[0] - a[0]);
		const n = Math.max(4, Math.floor(d.length * 0.06)); v = new THREE.Vector3();
		for (let j = 0; j < n; j++) v.add(new THREE.Vector3(pos.getX(d[j][1]), pos.getY(d[j][1]), pos.getZ(d[j][1])));
		v.multiplyScalar(1 / n); FIN_BRAS.set(g, v);
	}
	return v;
};
const MATS_FANTOME = new Map<string, THREE.Material>();
const matFantome = (base: THREE.Material | THREE.Material[], g: THREE.BufferGeometry, f: {k: number; long?: number; net?: boolean; eau?: number}, cote: number): THREE.Material | THREE.Material[] => {
	if (f.eau !== undefined) return matEauBras(base, g, f, cote);
	const un = (m: THREE.Material, i: number) => {
		const cle = `${m.uuid}|${cote}|${i}`;
		let c = MATS_FANTOME.get(cle) as THREE.Material & {userData: {u?: {fin: {value: THREE.Vector3}; lg: {value: THREE.Vector3}}}};
		if (!c) {
			c = m.clone() as typeof c; c.transparent = true; c.userData.u = {fin: {value: new THREE.Vector3()}, lg: {value: new THREE.Vector3(0.5, 0, 0.55)}};
			const u = c.userData.u;
			c.onBeforeCompile = (sh) => {
				sh.uniforms.uFin = u.fin; sh.uniforms.uLg = u.lg;
				sh.vertexShader = "varying vec3 vFPos;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvFPos = position;");
				sh.fragmentShader = "uniform vec3 uFin; uniform vec3 uLg; varying vec3 vFPos;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `
					float dF = length(vFPos - uFin);
					float fF = 1.0 - smoothstep(uLg.x * uLg.z, uLg.x, dF);
					float eF = smoothstep(0.0, 0.5, fF) * (1.0 - smoothstep(0.5, 1.0, fF));
					gl_FragColor.a *= mix(1.0, mix(1.0, 0.07, uLg.y), fF);
					gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.55, 0.75, 1.0) * (0.55 + 0.5 * gl_FragColor.rgb), fF * uLg.y * 0.6);
					gl_FragColor.rgb += vec3(0.7, 0.9, 1.0) * eF * uLg.y * 0.9;
					gl_FragColor.a = max(gl_FragColor.a, eF * uLg.y * 0.5);
					#include <dithering_fragment>`);
			};
			c.customProgramCacheKey = () => "fantome4";
			MATS_FANTOME.set(cle, c);
		}
		c.userData.u!.fin.value.copy(finBras(g)); c.userData.u!.lg.value.set(f.long ?? 0.5, f.k, f.net ? 0.94 : 0.55);
		return c;
	};
	return Array.isArray(base) ? base.map(un) : un(base, 0);
};
// (22/12/2026, v16) variante « eau » du fantôme : clones à part (clé propre à k et long arrondis : deux personnages à des états d'eau
// différents dans la même image gardent chacun le leur), shader à part ("eau4") : rien ne change pour `fantome` sans `eau`.
const MATS_EAU = new Map<string, THREE.Material>();
const matEauBras = (base: THREE.Material | THREE.Material[], _g: THREE.BufferGeometry, f: {k: number; long?: number; net?: boolean; eau?: number}, cote: number): THREE.Material | THREE.Material[] => {
	// distance au bout des doigts lue dans les UV du bras (v = 0 au bout de la main, 1 à l'épaule ; bras de 2 studs) : juste quelle
	// que soit la pliure du coude (la distance géométrique de `finBras` se trompe quand l'avant-bras remonte vers l'épaule)
	const kq = Math.round(f.k * 20) / 20, lq = Math.round((f.long ?? 0.5) * 20) / 20;
	const un = (m: THREE.Material, i: number) => {
		const mode = i === 3 ? 1 : i === 2 ? 2 : 0;   // 3 = bout (doigts) : toujours d'eau ; 2 = dessus de l'épaule : seulement bras entier
		const cle = `${m.uuid}|${cote}|${i}|${kq}|${lq}`;
		let c = MATS_EAU.get(cle) as THREE.Material & {userData: {u?: {lg: {value: THREE.Vector3}; t: {value: number}}}};
		if (!c) {
			c = m.clone() as typeof c; c.transparent = true;
			c.userData.u = {lg: {value: new THREE.Vector3(lq, kq, mode)}, t: {value: 0}};
			const u = c.userData.u;
			c.onBeforeCompile = (sh) => {
				sh.uniforms.uLg = u.lg; sh.uniforms.uTe = u.t;
				sh.vertexShader = "varying vec3 vFPos; varying vec2 vFUv;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvFPos = position; vFUv = uv;");
				sh.fragmentShader = "uniform vec3 uLg; uniform float uTe; varying vec3 vFPos; varying vec2 vFUv;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `
					float al = vFUv.y * 2.0;
					float zone = uLg.z > 1.5 ? step(1.95, uLg.x) : uLg.z > 0.5 ? step(0.05, uLg.x) : 1.0 - smoothstep(uLg.x - 0.14, uLg.x + 0.02, al);
					float fF = zone * uLg.y;
					float eF = uLg.z < 0.5 ? smoothstep(uLg.x - 0.2, uLg.x - 0.06, al) * (1.0 - smoothstep(uLg.x - 0.06, uLg.x + 0.04, al)) * uLg.y : 0.0;
					vec3 q = vFPos * 6.5;
					float w1 = sin(q.x * 1.3 + uTe * 2.3 + 1.7 * sin(q.y * 1.1 - uTe * 1.4));
					float w2 = sin(q.y * 1.2 - uTe * 1.9 + 1.5 * sin(q.z * 1.6 + uTe * 1.2));
					float w3 = sin(q.z * 1.5 + uTe * 1.6 + 1.6 * sin(q.x * 1.4 - uTe * 1.0));
					float ca = pow(clamp(1.0 - abs(w1 + w2 + w3) / 3.0, 0.0, 1.0), 9.0);
					float bordU = uLg.z < 0.5 ? smoothstep(0.8, 0.98, abs(vFUv.x * 2.0 - 1.0)) : 0.0;
					float fr = max(pow(clamp(1.0 - abs(normalize(normal).z), 0.0, 1.0), 2.0), bordU);
					vec3 eau = mix(vec3(0.12, 0.4, 0.78), vec3(0.36, 0.72, 0.98), 0.5 + 0.5 * w2);
					eau += vec3(0.82, 0.96, 1.0) * (ca * 0.85 + fr * 0.6);
					gl_FragColor.rgb = mix(gl_FragColor.rgb, eau, fF);
					gl_FragColor.rgb += vec3(0.75, 0.94, 1.0) * eF * 0.7;
					gl_FragColor.a *= mix(1.0, clamp(0.2 + 0.55 * fr + 0.5 * ca, 0.0, 0.92), fF);
					#include <dithering_fragment>`);
			};
			c.customProgramCacheKey = () => "eau4b";
			MATS_EAU.set(cle, c);
		}
		c.userData.u!.lg.value.set(lq, kq, mode); c.userData.u!.t.value = f.eau ?? 0;
		return c;
	};
	return Array.isArray(base) ? base.map(un) : un(base, 0);
};
const MATS_CORPS = new Map<string, THREE.Material>();
/** a25 : matière translucide bleutée du corps entier (`fantome.corps`), opacité 1 → 0,14 selon `k`. */
const matCorps = (base: THREE.Material | THREE.Material[], k: number): THREE.Material | THREE.Material[] => {
	const un = (m: THREE.Material, i: number) => {
		const cle = `${m.uuid}|corps|${i}`;
		let c = MATS_CORPS.get(cle) as THREE.Material & {userData: {uc?: {k: {value: number}}}};
		if (!c) {
			c = m.clone() as typeof c; c.transparent = true; c.depthWrite = false; const u = {k: {value: 0}}; c.userData.uc = u;
			c.onBeforeCompile = (sh) => {
				sh.uniforms.uKc = u.k;
				sh.fragmentShader = "uniform float uKc;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.55, 0.75, 1.0) * (0.5 + 0.6 * gl_FragColor.rgb), uKc * 0.55);\n#include <dithering_fragment>");
			};
			c.customProgramCacheKey = () => "corps4"; MATS_CORPS.set(cle, c);
		}
		c.userData.uc!.k.value = k; c.opacity = 1 - 0.86 * k;
		return c;
	};
	return Array.isArray(base) ? base.map(un) : un(base, 0);
};
/** Bras : [lever vers l'avant, écarter sur le côté, coude (plie l'avant-bras vers l'avant), torsion (rotation du bras sur
 *  lui-même, + = vers le ventre : oriente le pli vers l'intérieur pour croiser les bras ou poser la main sur la hanche)].
 *  5e et 6e valeurs (16/12/2026) : poignet [flexion (+ = main vers l'avant, même sens que le coude), latéral (+ = vers le corps)].
 *  Jambe : angle de hanche (négatif = cuisse vers l'avant) ou [hanche, genou] (genou + = tibia vers l'arrière), puis cheville
 *  (+ = pied vers l'avant) et écart (+ = jambe vers l'extérieur). Degrés. */
export type AnglesBras = [number, number] | [number, number, number] | [number, number, number, number] | [number, number, number, number, number] | [number, number, number, number, number, number];
export type AnglesJambe = number | [number, number] | [number, number, number] | [number, number, number, number];
/** `buste` : [avant, lacet] = tout le torse pivote en bloc aux hanches. `taille` (16/12/2026) : [avant, côté, torsion] = le haut
 *  du torse plie à la taille (Membres4 `pliTaille` : avant + = penché en avant, côté + = vers sa droite, torsion + = épaule droite
 *  vers l'avant) ; tête, bras et pièces du buste suivent. `racine` : [dy, avant, côté] = tout le corps tourne autour du bassin
 *  (y = 2) et descend de -dy (à genoux, assis, couché ; Poses4 `auSol` calcule dy). */
export type Angles4 = {cou?: [number, number, number]; brasD?: AnglesBras; brasG?: AnglesBras; jambeD?: AnglesJambe; jambeG?: AnglesJambe; buste?: [number, number]; taille?: [number, number, number]; racine?: [number, number, number];
	/** Triche de pose (16/12/2026) : [rentrer, monter, avancer] = pivots des épaules rapprochés du centre, remontés, avancés (bras croisés, penseur). */
	epaules?: [number, number] | [number, number, number]};
/** Point de la main (bas du bras, dans la paume) dans le repère du bras tendu : origine des objets tenus (`objetD`/`objetG`). */
export const MAIN_Y = -1.72;
export type Perso4Props = Tenue4 & {
	nom: string; pos: THREE.Vector3 | [number, number, number]; lacet: number; t: number;
	/** Expression, ou suite d'expressions [[début s, expr], …] (visages-images : transition en 3 images ; `VisageAnime.ts`). */
	expr?: Expr | PisteExpr; regard?: [number, number]; ouverts?: boolean; bouchePlate?: boolean; parle?: number; lueur?: boolean;
	a?: Angles4; ampl?: number; incline?: [number, number]; roulis?: number;
	/** Silhouette noire mate (ombre vivante) : yeux blancs lumineux. */
	silhouette?: boolean;
	/** Corps nu, sans vêtements, cheveux ni accessoires (comparaison de forme avec le modèle R6). */
	nu?: boolean;
	/** Tête seule (planche d'expressions) : le centre de la tête est posé en `pos`. */
	teteSeule?: boolean;
	/** Objet tenu dans la main droite / gauche : posé au point de la main (repère du bras : -y le long des doigts, +z devant
	 *  quand le bras pend), suit l'épaule, le coude et la torsion. */
	objetD?: React.ReactNode; objetG?: React.ReactNode;
};
/** Cape longue (`cape`) en grille fine, dans le repère du buste : seulement quand la taille plie (sinon le bloc d'origine). */
const CAPE_LONGUE = (() => {const g = new THREE.BoxGeometry(1, 1, 1, 2, 28, 1); g.scale(2.3, 3.4, 0.1); g.rotateX(rad(-7)); g.translate(0, 0.35, -0.62); return g;})();
const CASQUE_OUVERT = {bombe: new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), bord: new THREE.CylinderGeometry(1, 1, 1, 28), nuque: new THREE.CylinderGeometry(0.66, 0.71, 0.46, 20, 1, true, rad(112), rad(136))};
export const graine4 = (nom: string) => [...nom].reduce((s, c) => s + c.charCodeAt(0), 0) % 23;
const cligne = (t: number, g: number) => ((t + g * 0.77) % (2.4 + (g % 5) * 0.4)) < 0.1;

/** Mouvements de base (respiration, balancement) communs au rendu et à `repereMain4`. */
const posture4 = (p: Perso4Props) => {
	const g = graine4(p.nom), am = p.ampl ?? 1, t = p.t, e = p.parle ?? 0, a = p.a ?? {};
	const cou = [(a.cou?.[0] ?? 0) + Math.sin(t * 2.4 + g * 3) * 2.2 * am + e * 4, (a.cou?.[1] ?? 0) + Math.sin(t * 1.1 + g) * 4 * am, (a.cou?.[2] ?? 0) + Math.sin(t * 1.7 + g * 1.5) * 2.2 * am];
	const buste = [(a.buste?.[0] ?? 0) + Math.sin(t * 2.0 + g) * 1.3 * am, (a.buste?.[1] ?? 0) + Math.sin(t * 0.9 + g * 2) * 2.4 * am];
	const balance = Math.sin(t * 2.0 + g) * 2.4 * am;
	const souffle = 1 + Math.sin(t * 2.2 + g) * 0.012 * am;
	// cou plié (pose) : la tête pivote au bas de son congé et se soulève juste assez pour ne pas entrer dans le haut du torse
	const ap = Math.min(Math.PI / 2, rad(Math.hypot(a.cou?.[0] ?? 0, a.cou?.[2] ?? 0)));
	const leveTete = ap ? 0.3 * (1 + Math.sin(ap) - Math.cos(ap)) * 0.85 : 0;
	return {g, t, e, a, cou, buste, balance, souffle, leveTete};
};
/** Repère monde de la main (cote 1 = main gauche du personnage, -1 = droite) : tient compte du buste, de l'épaule, de la
 *  torsion et du coude. Origine au point `MAIN_Y` de la paume ; -y le long des doigts, +z devant quand le bras pend.
 *  Pour poser un objet hors du personnage (ex. objet qui reste en place quand on le lâche). Sinon : `objetD`/`objetG`. */
export const repereMain4 = (p: Perso4Props, cote: 1 | -1): THREE.Matrix4 => {
	const {a, buste, balance} = posture4(p), ang = (cote < 0 ? a.brasD : a.brasG) ?? [0, 0], coude = ang[2] ?? 0, torsion = ang[3] ?? 0;
	const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos.clone();
	const M = (x: number, y: number, z: number, e?: THREE.Euler) => {const m = new THREE.Matrix4(); if (e) m.makeRotationFromEuler(e); m.setPosition(x, y, z); return m;};
	const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(p.incline?.[0] ?? 0), rad(p.lacet), rad(p.incline?.[1] ?? 0), "YXZ")), new THREE.Vector3().setScalar((p.taille ?? 1) * (p.corpsK ?? 1)));
	m.multiply(M(0, 0, 0, new THREE.Euler(0, 0, rad(p.roulis ?? 0))));
	if (a.racine) {m.multiply(M(0, 2 + a.racine[0], 0, new THREE.Euler(rad(a.racine[1]), 0, rad(a.racine[2])))); m.multiply(M(0, -2, 0));}
	m.multiply(M(0, 2, 0, new THREE.Euler(rad(buste[0]), rad(buste[1]), 0)));
	const pT = pliTaille(a.taille);
	if (pT) m.multiply(matricePli(pT));
	m.multiply(M((1.5 - (a.epaules?.[0] ?? 0)) * cote, 1.9 + (a.epaules?.[1] ?? 0), a.epaules?.[2] ?? 0, new THREE.Euler(rad(-ang[0] + balance * cote), 0, rad((ang[1] + 1.5) * cote))));
	m.multiply(M(0, 0, 0, new THREE.Euler(0, rad(-cote * torsion), 0)));
	if (coude) {const c = charniere(coude, 1), y = c.centre[1] - 0.9; m.multiply(M(0, y, c.centre[2], new THREE.Euler(c.rotX, 0, 0))); m.multiply(M(0, -y, -c.centre[2]));}
	const pb = pliBout(ang[4] ?? 0, -cote * (ang[5] ?? 0));
	if (pb) m.multiply(matricePli(pb, -0.9));
	return m.multiply(M(0, MAIN_Y, 0));
};
/** Contrôle chiffré (20/12/2026, v11-pont-p2 v3 ; sans effet sur le rendu) : points du squelette dans le repère monde, mêmes
 *  matrices que le rendu et `repereMain4`. `tete` = centre de la tête (matrice complète : +z = nez) ; `torse` = repère du bas du
 *  torse (boîte x ±1, y 0…2, z ±0,5) ; `haut` = même repère plié à la taille (épaules, tête) ; `bras[c]` = épaule, coude, paume
 *  (c 0 = gauche, 1 = droite) ; `jambes[c]` = hanche, pied. Taille comprise. */
export const squelette4 = (p: Perso4Props) => {
	const {a, buste, cou, leveTete} = posture4(p);
	const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos.clone();
	const M = (x: number, y: number, z: number, e?: THREE.Euler) => {const m = new THREE.Matrix4(); if (e) m.makeRotationFromEuler(e); m.setPosition(x, y, z); return m;};
	const r = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(p.incline?.[0] ?? 0), rad(p.lacet), rad(p.incline?.[1] ?? 0), "YXZ")), new THREE.Vector3().setScalar((p.taille ?? 1) * (p.corpsK ?? 1)));
	r.multiply(M(0, 0, 0, new THREE.Euler(0, 0, rad(p.roulis ?? 0))));
	if (a.racine) {r.multiply(M(0, 2 + a.racine[0], 0, new THREE.Euler(rad(a.racine[1]), 0, rad(a.racine[2])))); r.multiply(M(0, -2, 0));}
	const torse = r.clone().multiply(M(0, 2, 0, new THREE.Euler(rad(buste[0]), rad(buste[1]), 0)));
	const pT = pliTaille(a.taille), haut = pT ? torse.clone().multiply(matricePli(pT)) : torse.clone();
	const tete = haut.clone().multiply(M(0, 2 + leveTete, 0, new THREE.Euler(rad(cou[0]), rad(cou[1]), rad(cou[2]))));
	if (p.corpsK) tete.multiply(new THREE.Matrix4().makeScale(1 / p.corpsK, 1 / p.corpsK, 1 / p.corpsK));
	tete.multiply(M(0, 0.6, 0));
	const P = (m: THREE.Matrix4, x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(m);
	const bras = ([1, -1] as const).map((cote) => {
		const ang = (cote < 0 ? a.brasD : a.brasG) ?? [0, 0], epaule = haut.clone().multiply(M((1.5 - (a.epaules?.[0] ?? 0)) * cote, 1.9 + (a.epaules?.[1] ?? 0), a.epaules?.[2] ?? 0));
		void ang;
		const main = repereMain4(p, cote);
		const ep = P(epaule), pa = P(main);
		// coude : charnière du bras (même repère que `repereMain4`, avant la flexion)
		const e2 = haut.clone().multiply(M((1.5 - (a.epaules?.[0] ?? 0)) * cote, 1.9 + (a.epaules?.[1] ?? 0), a.epaules?.[2] ?? 0, new THREE.Euler(rad(-ang[0] + posture4(p).balance * cote), 0, rad((ang[1] + 1.5) * cote))));
		e2.multiply(M(0, 0, 0, new THREE.Euler(0, rad(-cote * (ang[3] ?? 0)), 0)));
		const ch = charniere(ang[2] ?? 0, 1);
		return {epaule: ep, coude: P(e2, 0, ch.centre[1] - 0.9, ch.centre[2]), main: pa, repere: e2};
	});
	const jambes = ([1, -1] as const).map((cote) => {
		const ang = (cote < 0 ? a.jambeD : a.jambeG) ?? 0, [hanche, , , ecart = 0] = Array.isArray(ang) ? ang : [ang, 0, 0, 0];
		const m = r.clone().multiply(M(0.5 * cote, 2, 0, new THREE.Euler(rad(hanche), 0, rad((ecart ?? 0) * cote))));
		return {hanche: P(m), pied: P(m, 0, -1.8, 0)};
	});
	return {tete, torse, haut, bras, jambes, taille: p.taille ?? 1};
};

const UD_PERSO4 = {perso4: true};
/** Espion de contrôle (outils de mesure seulement, 20/12/2026) : quand `ESPION4.f` est posé, `Perso4` lui remet ses props et ne dessine rien. Jamais posé dans un rendu. */
export const ESPION4: {f: null | ((p: Perso4Props) => void)} = {f: null};
// (21/12/2026) Ces trois pièces étaient définies dans le corps de `Perso4` : un nouveau type de composant à chaque image, donc tout leur contenu démonté puis remonté à chaque image.
const RacinePli: React.FC<{r?: [number, number, number]; children: React.ReactNode}> = ({r, children}) => r && (r[0] || r[1] || r[2]) ? <group position={[0, 2 + r[0], 0]} rotation={[rad(r[1]), 0, rad(r[2])]}><group position={[0, -2, 0]}>{children}</group></group> : <>{children}</>;
/** Partie basse d'un membre plié (avant-bras, tibia) : tourne autour de la charnière ; à pli nul, simple groupe. */
const BasPli: React.FC<{deg: number; signe: 1 | -1; dy: number; children: React.ReactNode}> = ({deg, signe, dy, children}) => {
	if (!deg) return <>{children}</>;
	const c = charniere(deg, signe), P: [number, number, number] = [c.centre[0], c.centre[1] + dy, c.centre[2]];
	return <group position={P} rotation={[c.rotX, 0, 0]}><group position={[-P[0], -P[1], -P[2]]}>{children}</group></group>;
};
/** Haut du torse plié à la taille. (21/12/2026) Défini ICI, hors de `Perso4` : défini dans le corps du rendu il changeait de type à chaque image, et tout ce qu'il contient
 *  (bras, tête, cheveux, accessoires) était démonté puis remonté à chaque image (géométries recréées, mémoire qui montait de ~100 Mo par image). */
const HautPli: React.FC<{Mh: THREE.Matrix4 | null; children: React.ReactNode}> = ({Mh, children}) => Mh ? <group matrixAutoUpdate={false} matrix={Mh}>{children}</group> : <>{children}</>;
export const Perso4: React.FC<Perso4Props> = (p) => {
	if (ESPION4.f) {ESPION4.f(p); return null;}
	if (p.contour) return <Contour4 {...(typeof p.contour === "number" ? {px: p.contour} : p.contour)}><Perso4 {...p} contour={undefined} /></Contour4>;
	const {g, t, e, a, cou, buste, balance, souffle, leveTete} = posture4(p);
	// taille : matrice du haut du torse (tête, bras, pièces du buste au-dessus de la zone)
	const pT = pliTaille(a.taille), Mh = pT ? matricePli(pT) : null;
	const r = a.racine;
	const ferme = !p.ouverts && cligne(t, g);
	const S = p.silhouette ? NOIR : p.nu ? GRIS : null;
	const fCorps = !S && p.fantome?.corps ? p.fantome.corps : 0;
	const refEf = useRef<THREE.Group>(null);
	useLayoutEffect(() => {
		// (22/12/2026) la hauteur du fondu s'arrête au centre de la tête : tout ce qui est au-dessus (haut du crâne, cheveux, bonnets) part en même temps qu'elle, jamais après
		const e = p.efface;
		appliquerEfface(refEf.current, e ? {...e, h: Math.max(0.5, Math.min(e.h, new THREE.Vector3().setFromMatrixPosition(squelette4({...p, efface: undefined}).tete).y - e.y0))} : null);
	});
	const h = p.habit;
	const m = useMemo(() => {
		const f = facesTorse(h), k = Object.values(h).join("-");
		const tm = (n: string, tx: THREE.Texture) => matTex(`${n}-${k}-${p.peau}`, tx);
		const peau = mat4(p.peau, 0.6), dessus = tm("dessus", f.dessus);
		const mManche = tm("manche", texManche(h, p.peau)), mJambe = tm("jambe", texJambe(h));
		const bout = h.type === "armure" ? mat4(nuance(h.c1, 0.8), 0.5, 0.3) : peau;
		void 0;
		const semelle = mat4(h.type === "mesure" && h.semelle ? h.semelle : "#1c120c", 0.9);
		return {
			peau,
			torse: [tm("cote", f.cote), tm("cote", f.cote), dessus, dessus, tm("devant", f.devant), tm("dos", f.dos)],
			bras: [mManche, mManche, dessus, bout, mManche, mManche],
			jambe: [mJambe, mJambe, dessus, h.type === "robe" || h.type === "mage" ? dessus : semelle, mJambe, mJambe],
		};
	}, [h, p.peau]);
	const v = visage({peau: p.peau, expr: p.expr ?? "neutre", t, graine: g, ouverts: p.ouverts, iris: p.iris, ferme, plat: p.bouchePlate, parle: e, regard: p.regard, joues: p.joues, lueur: p.lueur, barbe: p.barbe, sourcil: p.cheveux, styleYeux: p.styleYeux, motif: p.motif, formeOeil: p.formeOeil, image: p.visageImage, yeuxY: p.visageYeuxY, boucheY: p.visageBoucheY});
	const mTete = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.55}), []);
	mTete.map = v.map; mTete.emissiveMap = v.emissif; mTete.emissive.set("#ffffff"); mTete.emissiveIntensity = p.lueur ? 3.2 : 1.5; mTete.needsUpdate = true;
	const geoCheveux = useMemo(() => {const c = coiffure(p.coiffure, p.cheveux, p.cheveux2); return c && p.teteCarree ? carrerGeo(c, p.teteCarree, false) : c;}, [p.coiffure, p.cheveux, p.cheveux2, p.teteCarree]);
	const geoTete = p.teteCarree ? geoTeteCarree(p.teteCarree) : GEO.tete;

	const REL = h.type === "tunique" ? {ceinture: "#4a2f1c", boucle: "#b08a4a", poignet: nuance(h.chemise ?? "#e9dcc0", 0.78), botte: "#5a3c24"}
		: h.type === "uniforme" ? {ceinture: h.accent, boucle: nuance(h.c1, 0.8), poignet: h.accent, botte: "#5a3c24"}
		: h.type === "robe" ? {ceinture: nuance(h.tablier ?? "#e6dcc6", 0.85), boucle: null, poignet: "#c9bda2", botte: null}
		: h.type === "mage" ? {ceinture: "#5a3a20", boucle: h.accent, poignet: h.accent, botte: null}
		: h.type === "mesure" ? {ceinture: null, boucle: null, poignet: h.poignet ?? null, botte: h.botte ?? null}
		: h.type === "signature" ? (h.perso === "milo" ? {ceinture: "#b89a5e", boucle: null, poignet: "#efe4c8", botte: "#b48a50"}
			: h.perso === "rival" ? {ceinture: null, boucle: null, poignet: "#e2dccf", botte: "#1a1620"}
			: h.perso === "mage" ? {ceinture: "#3e2616", boucle: "#ffcf5a", poignet: "#3e2616", botte: "#6a4428"}
			: h.perso === "paysan" ? {ceinture: null, boucle: null, poignet: "#d8cfba", botte: "#33261a"}
			: h.perso === "academie" ? {ceinture: null, boucle: null, poignet: "#e1dfe0", botte: "#3a2618"}
			: {ceinture: "#18181f", boucle: "#f0c44a", poignet: "#fffdf4", botte: "#e0b23a"})
		: {ceinture: h.accent, boucle: null, poignet: h.c1, botte: nuance(h.c1, 0.7)};
	const Bras = ({cote, ang, objet}: {cote: 1 | -1; ang: AnglesBras; objet?: React.ReactNode}) => {
		const coude = ang[2] ?? 0, torsion = ang[3] ?? 0, bout: [number, number] = [ang[4] ?? 0, -cote * (ang[5] ?? 0)], pb = pliBout(bout[0], bout[1]);
		return (
		<group position={[(1.5 - (a.epaules?.[0] ?? 0) - ((cote > 0 ? p.epauleG : p.epauleD)?.[0] ?? 0)) * cote, 1.9 + (a.epaules?.[1] ?? 0) + ((cote > 0 ? p.epauleG : p.epauleD)?.[1] ?? 0), a.epaules?.[2] ?? 0]} rotation={[rad(-ang[0] + balance * cote), 0, rad((ang[1] + 1.5) * cote)]}>
			<group rotation={[0, rad(-cote * torsion), 0]}>
				{(() => {
					const geoB0 = coude || pb ? membrePlie(coude, 1, undefined, pb ? bout : undefined) : GEO.bras, geoB = p.manche ? raccourcir(geoB0, coude, p.manche) : geoB0;
					const fa = p.fantome && !S && p.fantome.k > 0 && (p.fantome.cotes ?? [-1, 1]).includes(cote) ? p.fantome : null;
					const mb = <mesh geometry={geoB} material={fCorps ? matCorps(m.bras, fCorps) : fa ? matFantome(m.bras, geoB, fa, cote) : S ?? m.bras} position={[0, -0.9, 0]} castShadow={!fa && !fCorps} receiveShadow />;
					const exB = !p.nu && !S ? (cote < 0 ? p.extraBrasD : p.extraBrasG) : undefined;
					return exB ? <>{mb}<group position={[0, -0.9, 0]}>{exB(geoB)}</group></> : mb;
				})()}
				<BasPli deg={coude} signe={1} dy={-0.9}>
					{h.type !== "armure" && !p.nu && REL.poignet && !(p.fantome && p.fantome.k > 0.05 && (p.fantome.long ?? 0.5) > 0.3 && (p.fantome.cotes ?? [-1, 1]).includes(cote)) && <mesh geometry={GEO.bloc} material={S ?? mat4(REL.poignet, 0.8)} position={[0, -1.4, 0]} scale={[1.06, 0.15, 1.06]} castShadow />}
					{objet && (pb ? <group matrixAutoUpdate={false} matrix={matricePli(pb, -0.9)}><group position={[0, MAIN_Y, 0]}>{objet}</group></group> : <group position={[0, MAIN_Y, 0]}>{objet}</group>)}
					{!p.nu && !p.silhouette && (cote < 0 ? p.extraMainD : p.extraMainG) ? (pb ? <group matrixAutoUpdate={false} matrix={matricePli(pb, -0.9)}><group position={[0, MAIN_Y, 0]}>{cote < 0 ? p.extraMainD : p.extraMainG}</group></group> : <group position={[0, MAIN_Y, 0]}>{cote < 0 ? p.extraMainD : p.extraMainG}</group>) : null}
				</BasPli>
			</group>
			{/* épaulière (épaule gauche du perso) : modélisée dans le repère du buste, ramenée sur le pivot du bras pour suivre ses mouvements */}
			{p.epauliereLames && !p.nu && (<group position={[-1.5 * cote, -1.9, 0]}>
				<mesh geometry={lames()[cote === 1 ? 0 : 1].or} material={S ?? mat4(p.epauliereLames, 0.32, 0.55)} castShadow receiveShadow />
				<mesh geometry={lames()[cote === 1 ? 0 : 1].lis} material={S ?? mat4(p.epauliereLis ?? p.epauliereLames, 0.5)} />
			</group>)}
			{(cote === 1 || p.epaulieres) && p.epauliere && !p.nu && <mesh geometry={cote === 1 ? VET.epauliere : VET.epauliereD} material={S ?? mat4(p.epauliere, p.epaulieres ? 0.45 : 0.6, p.epaulieres ? 0.35 : 0)} position={[-1.5 * cote, -1.9, 0]} castShadow receiveShadow />}
		</group>
		);
	};
	const Jambe = ({cote, ang}: {cote: 1 | -1; ang: AnglesJambe}) => {
		const [hanche, genou = 0, cheville = 0, ecart = 0] = Array.isArray(ang) ? ang : [ang];
		return (
		<group position={[0.5 * cote, 2, 0]} rotation={[rad(hanche), 0, rad(ecart * cote)]}>
			<mesh geometry={((gj) => p.jambeK ? raccourcir(gj, genou, p.jambeK) : gj)(genou || cheville ? membrePlie(genou, -1, ZONE_JAMBE, cheville ? [cheville, 0] : undefined) : GEO.jambe)} material={fCorps ? matCorps(m.jambe, fCorps) : S ?? m.jambe} position={[0, -1, 0]} castShadow={!fCorps} receiveShadow />
			{(hanche || ecart || buste[0]) && !p.jupe ? <mesh geometry={GEO.hanche} material={fCorps ? matCorps(m.jambe, fCorps) : S ?? m.jambe} receiveShadow /> : null}
			<BasPli deg={genou} signe={-1} dy={-1}>
				{REL.botte && !p.nu && <mesh geometry={GEO.bloc} material={S ?? mat4(REL.botte, 0.75)} position={[0, -1.33, 0]} scale={[1.07, 0.16, 1.07]} castShadow />}
				{!p.nu && !p.silhouette && (cote < 0 ? p.extraPiedD : p.extraPiedG) ? <group position={[0, -2, 0]}>{cote < 0 ? p.extraPiedD : p.extraPiedG}</group> : null}
			</BasPli>
		</group>
		);
	};
	const COL = h.type === "signature" && h.perso === "academie" ? VET.colAcademie : VET.col;
		const acc = (c: string, rug = 0.75, metal = 0) => S ?? mat4(c, rug, metal);
	const accD = (c: string, rug: number, cote: THREE.Side) => S ?? matCote(c, rug, cote);
	const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos;
	const tete = (
					<group position={[0, 2 + leveTete, 0]} rotation={[rad(cou[0]), rad(cou[1]), rad(cou[2])]} {...(p.corpsK ? {scale: 1 / p.corpsK} : {})}>
						<group position={[0, 0.6, 0]}>
							{p.silhouette ? (<>
								<mesh geometry={geoTete} material={NOIR} castShadow />
								{geoCheveux && <mesh geometry={geoCheveux} material={NOIR} castShadow {...(p.cheveuxReculs ? {scale: [0.96, 0.98, p.cheveuxReculs] as [number, number, number], position: [0, 0, -(1 - p.cheveuxReculs) * 0.67] as [number, number, number]} : {})} />}
								{p.extraTeteSil}
								{!p.silhouetteSansYeux && [-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.02, 0.6]} scale={[0.1, ferme ? 0.015 : 0.14, 1]}><circleGeometry args={[1, 20]} /><meshBasicMaterial color={[4, 4, 4]} toneMapped={false} /></mesh>)}
							</>) : (<>
								<mesh geometry={geoTete} material={p.visageNu ? mat4(p.peau, 0.62) : mTete} castShadow receiveShadow />
								{geoCheveux && !p.casque && !p.nu && <mesh geometry={geoCheveux} material={p.flotte ? matFlotte(coiffureDouce(p.coiffure) ? matCheveuxDoux(p.cheveux) : matCheveux(p.cheveux), p.flotte, t) : coiffureDouce(p.coiffure) ? matCheveuxDoux(p.cheveux) : matCheveux(p.cheveux)} scale={[0.99, 1.0, 0.99]} position={[0, 0.03, 0]} castShadow receiveShadow />}
								{p.extraTete && !p.nu && p.extraTete}
							</>)}
							{p.chapeau && (<group position={[0, 0.5, -0.02]} rotation={[rad(-6), 0, rad(3)]}>
								<mesh geometry={GEO.disque} material={acc(p.chapeau, 0.85)} scale={[1.25, 0.07, 1.25]} castShadow />
								<mesh geometry={GEO.cone} material={acc(p.chapeau, 0.85)} position={[0, 0.72, 0]} scale={[0.68, 1.45, 0.68]} castShadow />
								<mesh geometry={GEO.disque} material={acc("#e0b33c", 0.35, 0.6)} position={[0, 0.11, 0]} scale={[0.69, 0.13, 0.69]} />
							</group>)}
							{p.couronne && (<group position={[0, 0.5, -0.03]} rotation={[rad(-5), 0, 0]}>
								<mesh material={acc(p.couronne, 0.3, 0.8)} castShadow><cylinderGeometry args={[0.7, 0.66, 0.26, 10, 1, true]} /></mesh>
								{Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2; return <mesh key={i} material={acc(p.couronne!, 0.3, 0.8)} position={[Math.sin(a) * 0.68, 0.27, Math.cos(a) * 0.68]} rotation={[0, a, 0]} castShadow><coneGeometry args={[0.11, 0.3, 4]} /></mesh>;})}
								{[0, 1, 2].map((i) => {const a = (i - 1) * 0.9; return <mesh key={`j${i}`} material={acc(i === 1 ? "#c8202a" : "#2a6ad8", 0.25, 0.2)} position={[Math.sin(a) * 0.71, 0.02, Math.cos(a) * 0.71]}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;})}
							</group>)}
							{p.casque && p.casqueOuvert && (<group rotation={[rad(-9), 0, 0]}>
								<mesh geometry={CASQUE_OUVERT.bombe} material={acc(p.casque, 0.32, 0.45)} position={[0, 0.12, 0]} scale={[0.7, 0.67, 0.73]} castShadow />
								<mesh geometry={CASQUE_OUVERT.bord} material={acc(nuance(p.casque, 0.85), 0.35, 0.45)} position={[0, 0.13, 0]} scale={[0.73, 0.09, 0.76]} castShadow />
								<mesh geometry={CASQUE_OUVERT.nuque} material={acc(p.casque, 0.32, 0.45)} position={[0, -0.08, 0]} castShadow />
								<mesh geometry={GEO.bloc} material={acc(nuance(p.casque, 0.85), 0.35, 0.45)} position={[0, 0.5, 0]} scale={[0.1, 0.36, 1.2]} castShadow />
								{p.plumet && <mesh geometry={GEO.bloc} material={acc(p.plumet, 0.8)} position={[0, 0.92, -0.14]} rotation={[rad(-18), 0, 0]} scale={[0.14, 0.42, 0.8]} castShadow />}
							</group>)}
							{p.casque && !p.casqueOuvert && (<group>
								<mesh geometry={GEO.boule} material={acc(p.casque, 0.35, 0.75)} position={[0, 0.18, 0]} scale={[0.69, 0.6, 0.69]} castShadow />
								<mesh geometry={GEO.disque} material={acc(nuance(p.casque, 0.8), 0.35, 0.75)} position={[0, 0.08, 0]} scale={[0.71, 0.14, 0.71]} />
								<mesh geometry={GEO.bloc} material={acc(p.casque, 0.35, 0.75)} position={[0, -0.14, 0.62]} scale={[0.14, 0.5, 0.08]} />
								{p.plumet && <mesh geometry={GEO.bloc} material={acc(p.plumet, 0.8)} position={[0, 0.86, -0.12]} rotation={[rad(-18), 0, 0]} scale={[0.16, 0.5, 0.86]} castShadow />}
							</group>)}
							{p.barbe && <mesh geometry={GEO.cone} material={acc(p.barbe, 0.9)} position={[0, -0.72, 0.42]} rotation={[rad(168), 0, 0]} scale={[0.4, 0.9, 0.24]} castShadow />}
						</group>
					</group>
	);
	// (19/12/2026, « La minute grise ») `userData.perso4` : repère les matières de personnage pour les patchs globaux de lumière (aucun effet sur le rendu)
	if (p.teteSeule) return <group position={pos} rotation={[0, rad(p.lacet), 0]} userData={UD_PERSO4}><group position={[0, -2.6, 0]}>{tete}</group></group>;
	return (
		<group position={pos} rotation={[rad(p.incline?.[0] ?? 0), rad(p.lacet), rad(p.incline?.[1] ?? 0)]} rotation-order="YXZ" scale={(p.taille ?? 1) * (p.corpsK ?? 1)} userData={UD_PERSO4} ref={refEf}>
			<group rotation={[0, 0, rad(p.roulis ?? 0)]}>
				<RacinePli r={r}>
				{Jambe({cote: -1, ang: a.jambeD ?? 0})}
				{Jambe({cote: 1, ang: a.jambeG ?? 0})}
				{p.extraBassin && !p.nu && !p.silhouette && p.extraBassin}
				{p.jupe && !p.nu && <mesh geometry={VET.jupe} material={((mj) => fCorps ? matCorps(mj, fCorps) : mj)(S ?? (p.jupeModele || p.jupeFlotte ? matJupeVille(p.jupe, p.jupeModele, p.jupeFlotte ?? 0, t) : matJupe(p.jupe, p.jupeTablier)))} castShadow={!fCorps} receiveShadow
					{...(p.jupeLong ? {scale: [1, p.jupeLong, 1] as [number, number, number], position: [0, 2.24 * (1 - p.jupeLong), 0] as [number, number, number]} : {})} />}
				<group position={[0, 2, 0]} rotation={[rad(buste[0]), rad(buste[1]), 0]}>
					<mesh geometry={pT ? torsePlie(a.taille!) : GEO.torse} material={fCorps ? matCorps(m.torse, fCorps) : S ?? m.torse} position={[0, 1, 0]} scale={[1, souffle, 1]} castShadow={!fCorps} receiveShadow />
					{!p.nu && REL.ceinture && h.type !== "robe" && <mesh geometry={GEO.bloc} material={S ?? mat4(REL.ceinture, 0.6)} position={[0, 0.31, 0]} scale={[2.07, 0.2, 1.07]} castShadow />}
					{h.type === "signature" && h.perso === "rival" && !p.nu && (<group position={[0, 0.1, 0.52]}>
						{/* vraie boucle d'or en relief sur la basque rouge : cadre épais, barre centrale, ardillon */}
						{[[0, 0.15, 0.5, 0.07], [0, -0.15, 0.5, 0.07], [-0.215, 0, 0.07, 0.37], [0.215, 0, 0.07, 0.37]].map(([x, y, w, hh], k) => <mesh key={k} geometry={GEO.bloc} material={acc("#f4c84e", 0.35, 0.35)} position={[x, y, 0.03]} scale={[w, hh, 0.07]} castShadow />)}
						<mesh geometry={GEO.bloc} material={acc("#f4c84e", 0.35, 0.35)} position={[0, 0, 0.03]} scale={[0.05, 0.3, 0.05]} />
						<mesh geometry={GEO.bloc} material={acc("#d8a830", 0.4, 0.35)} position={[0.1, 0, 0.055]} scale={[0.2, 0.04, 0.04]} />
						<mesh geometry={GEO.bloc} material={acc("#6a1018", 0.8)} position={[0, 0, 0.0]} scale={[0.4, 0.26, 0.03]} />
					</group>)}
					{REL.boucle && !p.nu && <mesh geometry={GEO.bloc} material={S ?? mat4(REL.boucle, 0.3, 0.7)} position={[0, 0.31, 0.53]} scale={[0.32, 0.27, 0.07]} />}
					{p.sacoches && !p.nu && <mesh geometry={VET.sacoches} material={acc(p.sacoches, 0.7)} castShadow receiveShadow />}
					{/* pièces qui traversent la taille : pliées comme le torse (repère du buste) */}
					{pT && p.cape && <mesh geometry={piecePliee("capeLongue", CAPE_LONGUE, a.taille!)} material={acc(p.cape, 0.85)} castShadow receiveShadow />}
					{pT && p.capeCourte && h.type === "signature" && h.perso === "academie" && (<group>
						<mesh geometry={piecePliee("capeAcaDessus", VET.capeAca.dessus, a.taille!)} material={accD(p.capeCourte, 0.85, THREE.DoubleSide)} castShadow receiveShadow />
						<mesh geometry={piecePliee("capeAcaDoublure", VET.capeAca.doublure, a.taille!)} material={accD(p.capeDoublure ?? nuance(p.capeCourte, 0.6), 0.85, THREE.DoubleSide)} receiveShadow />
					</group>)}
					{pT && p.capeCourte && !(h.type === "signature" && h.perso === "academie") && (<group>
						<mesh geometry={piecePliee("cape", VET.cape, a.taille!)} material={accD(p.capeCourte, 0.85, THREE.BackSide)} castShadow receiveShadow />
						<mesh geometry={piecePliee("cape", VET.cape, a.taille!)} material={accD(p.capeDoublure ?? nuance(p.capeCourte, 0.6), 0.85, THREE.FrontSide)} />
					</group>)}
					{/* haut du torse : bras, tête et pièces du buste suivent le pli de la taille */}
					<HautPli Mh={Mh}>
					{Bras({cote: -1, ang: a.brasD ?? [0, 0], objet: p.objetD})}
					{Bras({cote: 1, ang: a.brasG ?? [0, 0], objet: p.objetG})}
					{!p.nu && REL.ceinture && h.type === "robe" && <mesh geometry={GEO.bloc} material={S ?? mat4(REL.ceinture, 0.6)} position={[0, 1.1, 0]} scale={[2.07, 0.2, 1.07]} castShadow />}
					{!pT && p.cape && <mesh geometry={GEO.bloc} material={acc(p.cape, 0.85)} position={[0, 0.35, -0.62]} rotation={[rad(-7), 0, 0]} scale={[2.3, 3.4, 0.1]} castShadow receiveShadow />}
					{p.col && (<group {...(p.colBas ? {position: [0, 1.94 * 0.55 * p.colBas, 0] as [number, number, number], scale: [1, 1 - 0.55 * p.colBas, 1] as [number, number, number]} : {})}>
						{/* col montant courbe : entoure la nuque et les côtés du cou, ouvert devant, doublure plus sombre */}
						<mesh geometry={COL.exterieur} material={accD(p.col, 0.7, THREE.FrontSide)} castShadow />
						<mesh geometry={COL.doublure} material={accD(p.colDoublure ?? nuance(p.col, 0.55), 0.8, THREE.BackSide)} />
						{(p.colLisere ?? p.colDoublure) && <mesh geometry={COL.lisere} material={acc((p.colLisere ?? p.colDoublure)!, 0.5, p.colLisere ? 0.3 : 0)} />}
					</group>)}
					{p.pelerine && VET.pelerine.map((g, k) => <group key={k}>
						<mesh geometry={g.piece} material={S ?? matPelerine(p.pelerine!, p.galon ?? p.pelerine!)} castShadow receiveShadow />
					</group>)}
					{p.fermoir && (<group>
						<mesh geometry={VET.fermoir.perles} material={acc(p.fermoir, p.fermoirOr ? 0.3 : 0.25, p.fermoirOr ? 0.55 : 0.1)} castShadow />
						{p.fermoirChaine && <mesh geometry={VET.fermoir.chaine} material={acc(p.fermoirChaine, 0.3, p.fermoirOr ? 0.55 : 0.7)} />}
					</group>)}
					{p.aiguillette && <mesh geometry={VET.aiguillette} material={acc(p.aiguillette, 0.3, 0.55)} castShadow />}
					{p.broche && (<group>
						<mesh geometry={VET.broche.pierre} material={acc(p.broche, 0.15, 0.2)} />
						<mesh geometry={VET.broche.anneau} material={acc(p.galon ?? "#f2c23a", 0.3, 0.55)} />
					</group>)}
					{p.plaques && [-1, 1].map((c) => (
						// pièce d'épaule épaisse, bord inférieur incliné vers le centre (pointe en V), galon d'or le long de ce bord
						<group key={c} position={[0.52 * c, 1.62, 0.55]} rotation={[rad(-4), 0, rad(13 * c)]}>
							<mesh geometry={GEO.bloc} material={acc(p.plaques!, 0.75)} scale={[0.92, 0.78, 0.16]} castShadow receiveShadow />
							{p.galon && <mesh geometry={GEO.bloc} material={acc(p.galon, 0.35, 0.4)} position={[0, -0.39, 0.03]} scale={[0.94, 0.1, 0.17]} />}
						</group>))}
					{p.etole && <mesh geometry={VET.etole.fourrure} material={acc(p.etole, 0.95)} castShadow receiveShadow />}
					{p.boules && VET.etole.attaches.map((b, k) => <mesh key={k} geometry={GEO.boule} material={acc(p.boules!, 0.25, 0.7)} position={[b.x, b.y, b.z]} scale={0.15} castShadow />)}
					{p.chaine && Array.from({length: 9}, (_, k) => {const [A, B] = VET.etole.attaches, t = k / 8, x = A.x + (B.x - A.x) * t, y = A.y - 0.06 - Math.sin(t * Math.PI) * 0.16, z = A.z + 0.02;
						return <mesh key={k} geometry={GEO.bloc} material={acc(p.chaine!, 0.3, 0.7)} position={[x, y, z]} rotation={[0, 0, rad(45)]} scale={k % 2 ? 0.05 : 0.07} />;})}
					{p.capuche && (<group>
						<mesh geometry={VET.capuche.tissu} material={accD(p.capuche, 0.85, THREE.DoubleSide)} castShadow receiveShadow />
						<mesh geometry={VET.capuche.bord} material={acc(p.capeDoublure ?? nuance(p.capuche, 0.6), 0.8)} />
					</group>)}
					{!pT && p.capeCourte && h.type === "signature" && h.perso === "academie" && (<group>
						<mesh geometry={VET.capeAca.dessus} material={accD(p.capeCourte, 0.85, THREE.DoubleSide)} castShadow receiveShadow />
						<mesh geometry={VET.capeAca.doublure} material={accD(p.capeDoublure ?? nuance(p.capeCourte, 0.6), 0.85, THREE.DoubleSide)} receiveShadow />
					</group>)}
					{!pT && p.capeCourte && !(h.type === "signature" && h.perso === "academie") && (<group>
						<mesh geometry={VET.cape} material={accD(p.capeCourte, 0.85, THREE.BackSide)} castShadow receiveShadow />
						<mesh geometry={VET.cape} material={accD(p.capeDoublure ?? nuance(p.capeCourte, 0.6), 0.85, THREE.FrontSide)} />
					</group>)}
					{p.echarpe && (<group>
						{/* écharpe : deux tours qui serrent le cou, nœud et pan qui tombe sur la poitrine, franges */}
						<mesh geometry={VET.echarpe.laine} material={acc(p.echarpe, 0.92)} castShadow receiveShadow />
						<mesh geometry={VET.echarpe.franges} material={acc("#e9dcc0", 0.9)} castShadow />
					</group>)}
					{p.extraBuste && !p.nu && !p.silhouette && p.extraBuste}
					{tete}
					</HautPli>
				</group>
				</RacinePli>
			</group>
		</group>
	);
};
