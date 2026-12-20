// Relecture d'un chapitre : `apercuDe(plans)` = une image aux deux tiers de chaque plan, numérotée ;
// `mouvementDe(plans)` = les plans joués à la suite, sans le son, pour contrôler l'animation (rendre une plage d'images).
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {FPS, LIGNES, ancre} from "./Scene";
import {ImageEssai} from "./Essai";
import type {PlanFilm} from "./Chapitre1";

const bornes = (plans: PlanFilm[]) => {
	const debuts = plans.map((p) => ancre(p.l, p.mot, p.occ)), fin = LIGNES[Math.max(...plans.map((p) => p.l))].fin + 0.4;
	return {debuts, fin, duree: (j: number) => (debuts[j + 1] ?? fin) - debuts[j]};
};
export const apercuDe = (plans: PlanFilm[]): React.FC => () => {
	const j = useCurrentFrame(), {duree} = bornes(plans);
	return (<AbsoluteFill><ImageEssai plan={plans[j]} t={duree(j) * 0.66} k={0.66} />
		<div style={{position: "absolute", top: 20, left: 30, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{j}</div></AbsoluteFill>);
};
/** Nombre d'images de `mouvementDe(plans)`. */
export const imagesDe = (plans: PlanFilm[]) => {const {debuts, fin} = bornes(plans); return Math.round((fin - debuts[0]) * FPS);};
export const mouvementDe = (plans: PlanFilm[]): React.FC => () => {
	const {debuts, fin} = bornes(plans), t = debuts[0] + useCurrentFrame() / FPS;
	let n = 0;
	while (n + 1 < debuts.length && debuts[n + 1] <= t) n++;
	const f = debuts[n + 1] ?? fin;
	return <ImageEssai plan={plans[n]} t={Math.max(0, t - debuts[n])} k={Math.min(1, (t - debuts[n]) / (f - debuts[n]))} />;
};
