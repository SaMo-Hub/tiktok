// « La main vide » (a54) : socle commun des blocs de plans (types, horloge de la voix, caméra Moussa, personnage bouncy).
// Un plan = {n, t, lieu, cam, ecl, sujet, jeu}. TOUT en secondes (composition à 120 i/s). Les blocs : MainVideDebut (9-16),
// MainVideTirage (41-47), etc. ; l'assemblage et les compositions sont dans MainVide.tsx.
import React from "react";
import * as THREE from "three";
import {Angles4, Tenue4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Partie, VIF, ressortT} from "./Anim4";
import {V3, Vue4} from "./Decor4";
import {Eclairage4Props} from "./Eclairage4";
import {bouche60} from "./Fluide60";
import {LIEUX_MV} from "./LieuxMainVide";
import bouches from "../../episodes/a54-main-vide/bouche.json";

export type P = Partial<Eclairage4Props>;
export type NomLieu = keyof typeof LIEUX_MV;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rad = THREE.MathUtils.degToRad;
export const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
export const lis = (k: number) => k * k * (3 - 2 * k);
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));

export const FIN_MV = (bouches as unknown as {duree: number}).duree;
const B = bouches as unknown as Record<string, string>;
export const en = (qui: string, t: number) => bouche60(B[qui], t);

// ---------------------------------------------------------------- caméra Moussa : elle avance toujours, coup de zoom sur les ⚡
export type Cam = {de: V3; vers: V3; fov?: number; /** avance (part de la distance au sujet par seconde) */ av?: number; /** coups de zoom (s) */ zooms?: number[];
	/** décalage de la cible et de la caméra (suivi d'un sujet qui bouge) */ suit?: (t: number) => V3; /** secousses d'impact (s) */ chocs?: number[]; penche?: number; /** visée presque verticale qui tourne autour de `de` : élévation (°), azimut de départ (rad), vitesse (rad/s) */ orbite?: {el: number; az0: number; w: number}};
export const v3 = (q: V3) => new THREE.Vector3(...q);
export const vueDe = (c: Cam, t: number, t0: number, O: V3): Vue4 => {
	const d = Math.max(0, t - t0), de = v3(c.de).add(v3(O)), vers = v3(c.vers).add(v3(O));
	const pos = de.clone().addScaledVector(vers.clone().sub(de), (c.av ?? 0.04) * d);
	if (c.orbite) {const {el, az0, w} = c.orbite, a = az0 + w * d; vers.set(de.x + 10 * Math.cos(rad(el)) * Math.sin(a), de.y + 10 * Math.sin(rad(el)), de.z + 10 * Math.cos(rad(el)) * Math.cos(a));}
	if (c.suit) {const s = v3(c.suit(t)); pos.add(s); vers.add(s);}
	for (const tc of c.chocs ?? []) if (t > tc) {const a = 0.16 * Math.exp(-(t - tc) * 11); vers.y += a * S((t - tc) * 80); vers.x += a * 0.5 * S((t - tc) * 57);}
	const zoom = (c.zooms ?? []).reduce((s, tz) => s + (t >= tz ? 0.12 * ressortT(t - tz, 4.5, 0.4) : 0), 0);
	return {de: pos, vers, fov: (c.fov ?? 40) * (1 - Math.min(0.45, zoom)), penche: c.penche, flou: 0};
};

export type Jeu = (c: {t: number; d: number; dur: number}) => React.ReactNode;
export type Plan = {n: string; t: number; lieu: NomLieu; cam: Cam; ecl: P; sujet?: (t: number) => V3; rayon?: number; lp?: (t: number) => Record<string, unknown>; jeu?: Jeu};

// ---------------------------------------------------------------- personnage bouncy
export type Ex = React.ComponentProps<typeof PersoVif4>["expr"];
type Acteur = {nom: string; tn: Tenue4; t: number; p: V3; lacet: number; expr?: Ex; a?: Angles4; qui?: string; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[];
	/** bouche forcée (rire) */ ouvre?: number; /** bouche imposée (remplace la voix ; 0 = celle de l'expression) */ parle?: number; regard?: [number, number]; ouverts?: boolean; ampl?: number;
	/** écrasement / étirement autour des pieds (1 = normal) ; la largeur compense */ sq?: number};
/** Personnage posé par ses pieds, avec écrasement-étirement (`sq`) et couche vivante forte (`vif` 1,6). */
export const Pj: React.FC<Acteur> = ({tn, qui, t, p, lacet, ouvre = 0, ampl = 0.4, humeur = "attentif", vif = 1.6, parties = VIF.debout, sq = 1, parle, ...r}) => {
	const l = 1 / Math.sqrt(sq);
	return (
		<group position={p} scale={[l, sq, l]}>
			<PersoVif4 {...tn} {...r} t={t} pos={[0, 0, 0]} lacet={lacet} ampl={ampl} parle={parle ?? Math.max(qui ? en(qui, t) : 0, ouvre)} humeur={humeur} vif={vif} parties={parties} />
		</group>
	);
};
/** Écrasement-étirement amorti : `k` > 0 étire d'abord, < 0 écrase d'abord, puis oscille et se pose. */
export const rebondSq = (t: number, t0: number, k: number, f = 4, amort = 7) => (t < t0 ? 0 : k * Math.exp(-(t - t0) * amort) * C((t - t0) * PI2 * f) * cl((t - t0) / 0.035));
