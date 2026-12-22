// « Dix pas » (a55), lot B : outils communs (ville vue par la fente, ballon calé côté ville, mains, petits effets).
import React from "react";
import * as THREE from "three";
import {LanterneFer} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {VilleDP} from "./LieuxDixPasVille";
import {repereMain4} from "./Perso4";
import {propsVif} from "./PersoVif4";
import {Tenue4} from "./Perso4";
import {YEUX5} from "./Yeux5";
import {IMAGES_VISAGE} from "./Visage4";
import {VISAGE_PERSO, oeilDeTete, type VisagePerso} from "./VisageAnime";
import {Acteur, V3, cl, propsDe, rad, S} from "./DixPasBase";

/** La ville vue à travers la fente (portail) : légère (ni foule, ni prairie, ni dalles), son ciel chaud est celui de `PorteSeule`. */
export const dedansVille = (t: number, jour = false) => (
	<VilleDP t={t} porte={1} poutre={0} nuit={!jour} fenetres={jour ? 0 : 1} foule={false} prairie={false} dalles={false} herbe={false} ciel={false} feu={0} bougies={0} />
);
/** Props de porte pour PrairieDP : ville dedans + ballon (objet ou rien). */
export const propsPorte = (t: number, ballon: object | boolean = true, o: {jour?: boolean; lumiere?: number} = {}) => ({dedans: dedansVille(t, o.jour), ballon, t, lumiere: o.lumiere ?? 1});
/** Grande porte côté ville (`porte` 0…1 de VilleDP, 1 = 92°) : bord libre des battants (x = ±demi, z). */
export const bordVille = (porte: number) => {const a = rad(92 * porte); return {demi: 4 * (1 - Math.cos(a)), z: 46.35 - 4 * Math.sin(a)};};
/** Main d'un personnage (monde) : cote -1 = droite, 1 = gauche. */
export const main = (c: Acteur, cote: 1 | -1, dy = 0): V3 => {
	const v = new THREE.Vector3().setFromMatrixPosition(repereMain4(propsDe(c), cote));
	return [v.x, v.y + dy, v.z];
};
/** Lanterne tenue par l'anneau : pend sous la main, reste verticale. */
export const LanterneMain: React.FC<{c: Acteur; cote: 1 | -1; s?: number; lumiere?: number; bal?: number}> = ({c, cote, s = 0.6, lumiere = 12, bal = 0}) => {
	const m = main(c, cote);
	return (<group position={m} rotation={[0, 0, bal]}><group position={[0, -1.55 * s, 0]}><LanterneFer t={c.t} s={s} lumiere={lumiere} /></group></group>);
};

// ---------------------------------------------------------------- souffle (buée) et poussière
const GEO_B = new THREE.SphereGeometry(1, 10, 8);
const MATS_B = Array.from({length: 12}, (_, i) => new THREE.MeshBasicMaterial({color: "#dfe8ff", transparent: true, opacity: 0.34 * (1 - i / 12), depthWrite: false, toneMapped: false}));
/** Bouffées de buée qui partent de la bouche à chaque instant de `T` (monde ; `dir` = vers l'avant). */
export const Buee: React.FC<{t: number; T: number[]; p: V3; dir?: V3; s?: number}> = ({t, T, p, dir = [0, 0, 1], s = 1}) => (<>
	{T.map((t0, k) => {
		const u = (t - t0) / 0.55; if (u < 0 || u >= 1) return null;
		const m = MATS_B[Math.floor(u * 12)];
		return [0, 1, 2].map((j) => <mesh key={k * 3 + j} geometry={GEO_B} material={m} scale={(0.07 + 0.2 * u + j * 0.02) * s}
			position={[p[0] + dir[0] * (0.2 + u * 0.8 + j * 0.13) + S(j * 4 + k) * 0.1 * u, p[1] - 0.12 * u + S(j * 2.7) * 0.08, p[2] + dir[2] * (0.2 + u * 0.8 + j * 0.13)]} />);
	})}
</>);
/** interpolation par table [[instant, valeur]] */
export const table = (t: number, L: [number, number][]) => {
	if (t <= L[0][0]) return L[0][1];
	for (let i = 1; i < L.length; i++) if (t < L[i][0]) {const a = L[i - 1], b = L[i]; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0]));}
	return L[L.length - 1][1];
};
/** z de la face DEHORS d'un battant de la porte seule à l'abscisse `x` (bandes de fer comprises). */
export const faceBattant = (x: number, ouvert: number) => {
	const a = rad(90 * ouvert), s = cl((4 - 0.5 * Math.sin(a) - Math.abs(x)) / Math.cos(a), 0, 3.98);
	return 47.25 + 0.5 * Math.cos(a) - s * Math.sin(a) + 0.1;
};
/** Décalage en z qui pose la main la plus avancée SUR la face du battant (jamais dedans) : à ajouter à la position du personnage. */
export const posePorte = (c: Acteur, ouvert: number, marge = 0.16, face = faceBattant) => {
	const q = propsVif({...propsDe(c), humeur: c.humeur ?? "attentif", vif: c.vif ?? 1.6, parties: c.parties});
	return Math.max(...([1, -1] as const).map((cote) => {const v = new THREE.Vector3().setFromMatrixPosition(repereMain4(q, cote)); return face(v.x, ouvert) + marge - v.z;}));
};
/** Même personnage, bouches dessinées agrandies `k` fois (répliques à l'écran) : alias local du visage, l'original ne change pas. */
export const grandeBouche = (tn: Tenue4, k: number, dy = 0, expr?: VisagePerso["expr"]): Tenue4 => {
	const img = tn.visageImage!, nom = oeilDeTete(img)!, alias = `${nom}gb${Math.round(k * 10)}${expr ? "x" + Object.keys(expr).join("") : ""}`, ia = `tete-${alias}-1`;
	const Y = YEUX5 as Record<string, unknown>;
	if (!Y[alias]) {
		Y[alias] = Y[nom]; VISAGE_PERSO[alias] = {...VISAGE_PERSO[nom], bouche: k, boucheDy: dy, ...(expr ? {expr: {...VISAGE_PERSO[nom]?.expr, ...expr}} : {})};
		if (!Object.getOwnPropertyDescriptor(IMAGES_VISAGE, ia)) Object.defineProperty(IMAGES_VISAGE, ia, {get: () => IMAGES_VISAGE[img], enumerable: true, configurable: true});
	}
	return {...tn, visageImage: ia};
};
/** vrai si t tombe dans une des fenêtres [début, fin[ (bouches calées sur les mots) */
export const dansMots = (t: number, w: [number, number][]) => w.some(([a, b]) => t >= a - 0.001 && t < b);
