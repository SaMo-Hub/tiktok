// MOTEUR DU FILM (14/12/2026) — décor en 3D (Three.js), personnages en 2D dessinés par-dessus (plat/Heros.tsx),
// placés par projection de la caméra du plan : un personnage a une position dans le monde 3D, comme avant.
// Un plan = une ancre sur la voix (ligne + mot), une caméra, des acteurs, des objets 3D et un insert éventuel.
import React from "react";
import * as THREE from "three";
import {Heros, Pose, Tete, Tenue, Yeux, Bouche} from "../plat/Heros";
import lignes from "./lignes.json";
import mots from "./mots.json";

export type V3 = [number, number, number];
export type Cam = {pos: V3; vise: V3; fov: number; /** flou du décor en px (gros plans) */ flou?: number; /** avance de la caméra pendant le plan (défaut 0,05) */ avance?: number};
export const FPS = 30;
/** Pixels du dessin pour une unité de scène : le héros (≈ 520 px) mesure ≈ 5,6 unités, comme l'ancien personnage 3D. */
export const PX = 92;

type Ligne = {i: number; texte: string; chapitre: string; debut: number; fin: number};
type Mot = {mot: string; debut: number; fin: number; ligne: number};
export const LIGNES = lignes as Ligne[];
const MOTS = mots as Mot[];
const net = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
/** Instant d'une ancre : début de la ligne `l`, ou du premier mot de cette ligne qui commence par `mot` (n-ième occurrence). */
export const ancre = (l: number, mot?: string, occurrence = 1) => {
	if (!mot) return LIGNES[l].debut;
	let vu = 0;
	for (const m of MOTS) if (m.ligne === l && net(m.mot).startsWith(net(mot)) && ++vu === occurrence) return m.debut;
	throw new Error(`ancre introuvable : ligne ${l} (« ${LIGNES[l].texte} »), mot « ${mot} »`);
};
/** Ouverture de la bouche (0 fermée … 1 grande) d'après les mots de la voix à l'instant t. */
export const voix = (t: number) => {
	let avant = Infinity, apres = Infinity;
	for (const m of MOTS) {
		if (t >= m.debut && t < m.fin) {
			// ouverture qui monte et redescend dans le mot (pas de saut à ses bords)
			const u = (t - m.debut) / Math.max(0.06, m.fin - m.debut), bords = Math.min(1, u / 0.25, (1 - u) / 0.25);
			return 0.16 + (0.3 + 0.54 * Math.abs(Math.sin((t - m.debut) * 13))) * bords;
		}
		if (m.fin <= t) avant = Math.min(avant, t - m.fin);
		else apres = Math.min(apres, m.debut - t);
	}
	// entre deux mots rapprochés, la bouche reste entrouverte au lieu de se refermer d'un coup (sinon elle clignote)
	return avant < 0.28 && apres < 0.28 ? 0.16 : 0;
};

const camera = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();
/** Caméra du plan à l'avancement k (elle avance un peu vers sa cible). */
export const camA = (c: Cam, k: number, dx = 0): Cam => {
	const a = (c.avance ?? 0.05) * k;
	return {...c, pos: c.pos.map((p, i) => p + (c.vise[i] - p) * a + (i === 0 ? dx : 0)) as V3, vise: [c.vise[0] + dx, c.vise[1], c.vise[2]]};
};
/** Projection d'un point du monde à l'écran (1920 × 1080) : x, y en px, `u` = px par unité de scène à cette profondeur, `z` = distance. */
export const projeter = (c: Cam, p: V3) => {
	camera.fov = c.fov; camera.aspect = 16 / 9; camera.near = 0.5; camera.far = 600;
	camera.position.set(...c.pos); camera.lookAt(...c.vise); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
	const z = v.set(...p).distanceTo(camera.position);
	v.set(...p).project(camera);
	const x = (v.x + 1) * 960, y = (1 - v.y) * 540;
	v.set(p[0], p[1] + 1, p[2]).project(camera);
	return {x, y, u: Math.abs(y - (1 - v.y) * 540), z};
};

export type Acteur = Tenue & {
	nom: string; pos: V3; s: number; /** 0 face, 0,5 trois-quarts, 1 profil */ tour?: number; /** regarde vers la gauche de l'image */ gauche?: boolean;
	yeux?: Yeux; bouche?: Bouche; pose?: Pose; /** il parle : la bouche suit la voix */ parle?: boolean; /** marche : vitesse du cycle */ marche?: number;
	regard?: [number, number]; formeYeux?: number; calme?: boolean; ouvre?: number;
	/** tête seule, sans corps (passager derrière une vitre) ; `rot` l'incline en degrés */ teteSeule?: boolean; rot?: number;
	/** personnage entier basculé autour de ses pieds, en degrés : −90 = allongé sur le dos (tête vers la gauche de l'image), 90 = allongé tête à droite. Pour un personnage aplati au sol, donner à `pos` la hauteur du sol + 0,35. */ couche?: number};
/** Les acteurs d'un plan, triés du plus loin au plus près, animés (respiration, marche, bouche). */
/** Battement de paupières : un clignement bref toutes les 2,5 à 4,5 s, décalé par personnage (0 ouvert … 1 fermé). */
export const clignement = (t: number, ph: number) => {const per = 2.6 + (ph * 0.37) % 1.9, u = ((t + ph * 1.3) % per) / per * per; return u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0;};
export const Acteurs: React.FC<{cam: Cam; acteurs: Acteur[]; t: number; px?: number}> = ({cam, acteurs, t, px = PX}) => {
	const places = acteurs.map((a, i) => ({a, i, p: projeter(cam, a.pos)})).sort((m, n) => n.p.z - m.p.z);
	// `translateZ(0)` : calque à part, sinon Chrome ne repeint pas ce dessin par-dessus le canevas 3D d'une image à la suivante (personnage qui disparaît dans les rendus en suite)
	return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, transform: "translateZ(0)", willChange: "transform"}}>
		{places.map(({a, i, p}) => {
			const ph = i * 1.7, souffle = a.calme ? 0 : Math.sin(t * 2.4 + ph), o = a.parle ? voix(t) : 0;
			const pas = a.marche ? Math.sin(t * a.marche + ph) : 0, libre = a.marche && !a.pose?.brasDevant;
			const pose: Pose = {...a.pose, buste: (a.pose?.buste ?? 0) + souffle * 0.7, tete: (a.pose?.tete ?? 0) + (o ? Math.sin(t * 7 + ph) * 2.2 : souffle * 0.8),
				saut: (a.pose?.saut ?? 0) + (a.marche ? Math.abs(pas) * 7 : 0) + (o ? o * 3 : 0),
				...(libre ? {brasDevant: [-pas * 30, -pas * 30 + 22] as [number, number], brasFond: [pas * 30, pas * 30 + 22] as [number, number]} : {}),
				...(a.marche ? {jambeDevant: [pas * 26, pas * 26 - Math.max(0, -pas) * 34] as [number, number], jambeFond: [-pas * 26, -pas * 26 - Math.max(0, pas) * 34] as [number, number]} : {})};
			if (a.teteSeule) return (<g key={a.nom} transform={`translate(${p.x} ${p.y}) scale(${(a.gauche ? -1 : 1) * (p.u / px) * a.s} ${(p.u / px) * a.s}) rotate(${(a.rot ?? 0) + souffle * 1.2})`}>
				<Tete {...a} joues="" tour={a.tour ?? 0.3} formeYeux={a.formeYeux ?? 1} cligne={clignement(t + 1, ph)} /></g>);
			return <Heros key={a.nom} rotation={a.couche} {...a} joues="" ombreDure ombre x={p.x} y={p.y} s={(p.u / px) * a.s} cligne={clignement(t + 1, ph)} tour={a.tour ?? 0.5} miroir={a.gauche} pose={pose}
				formeYeux={a.formeYeux ?? 1} bouche={o > 0 ? "parle" : a.bouche} ouvre={o} />;
		})}
	</svg>);
};

const eul = new THREE.Euler(), vv = new THREE.Vector3();
/** Les passagers d'un bus (film/Monde.tsx `Bus`), dessinés comme les autres personnages : une tête par vitre du côté `cote` (1 = +z local, −1 = −z local).
 *  Passer au `Bus` la même position, la même rotation (degrés) et `passagers={false}`. `tenue(i)` donne la tête du passager i. */
export const passagersBus = (p: V3, rot: V3, cote: 1 | -1, tenue: (i: number) => Tenue, extra?: (i: number) => Partial<Acteur>, echelle = 1): Acteur[] =>
	Array.from({length: cote === 1 ? 6 : 7}, (_, i) => {
		eul.set(THREE.MathUtils.degToRad(rot[0]), THREE.MathUtils.degToRad(rot[1]), THREE.MathUtils.degToRad(rot[2]));
		vv.set((-8.3 + i * 2.5) * echelle, 4.3 * echelle, cote * 2.75 * echelle).applyEuler(eul);
		return {nom: `passager${cote}${i}`, ...tenue(i), s: 1.2 * echelle, pos: [p[0] + vv.x, p[1] + vv.y, p[2] + vv.z] as V3, teteSeule: true, tour: 0.3, gauche: i % 2 === 0,
			yeux: (["ouvert", "blase", "surpris", "ouvert", "triste", "content", "ouvert"] as const)[i], bouche: (["sourire", "ligne", "o", "sourire", "triste", "sourire", "ligne"] as const)[i], ...extra?.(i)};
	});
