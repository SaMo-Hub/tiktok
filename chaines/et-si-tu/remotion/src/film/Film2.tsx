// FILM « gravité ×100 », deuxième version (15/12/2026) : nouveau monde, bonne échelle, cadrages serrés, gestes.
// Un fichier par chapitre (Chapitre1.tsx…) exporte des `PlanFilm` ; ici l'assemblage, le calage sur la voix et le rendu.
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from "remotion";
import {FPS, LIGNES, ancre} from "./Scene";
import {ImageEssai} from "./Essai";
import {CHAPITRE1, PlanFilm} from "./Chapitre1";
import {CHAPITRE2} from "./Chapitre2";
import {CHAPITRE3} from "./Chapitre3";
import {CHAPITRE4} from "./Chapitre4";
import {CHAPITRE5} from "./Chapitre5";
import {CHAPITRE6} from "./Chapitre6";
import {CHAPITRE7} from "./Chapitre7";
import {CHAPITRE8} from "./Chapitre8";
import {CHAPITRE9} from "./Chapitre9";
import {CHAPITRE10} from "./Chapitre10";

export const PLANS2: PlanFilm[] = [...CHAPITRE1, ...CHAPITRE2, ...CHAPITRE3, ...CHAPITRE4, ...CHAPITRE5, ...CHAPITRE6, ...CHAPITRE7, ...CHAPITRE8, ...CHAPITRE9, ...CHAPITRE10];
export const DEBUTS2 = PLANS2.map((p) => ancre(p.l, p.mot, p.occ));
export const DUREE2 = LIGNES[Math.max(...PLANS2.map((p) => p.l))].fin + 0.5;
const planA = (t: number) => {
	let n = 0;
	while (n + 1 < DEBUTS2.length && DEBUTS2[n + 1] <= t) n++;
	const fin = DEBUTS2[n + 1] ?? DUREE2;
	return {n, dt: Math.max(0, t - DEBUTS2[n]), k: Math.min(1, Math.max(0, (t - DEBUTS2[n]) / (fin - DEBUTS2[n])))};
};
export const Film2: React.FC = () => {
	const {n, dt, k} = planA(useCurrentFrame() / FPS);
	return <AbsoluteFill><ImageEssai plan={PLANS2[n]} t={dt} k={k} /><Audio src={staticFile("ep/gravite/voice.mp3")} /></AbsoluteFill>;
};
/** Relecture : une image aux deux tiers de chaque plan (les gestes sont arrivés), avec son numéro. */
export const Apercu2: React.FC = () => {
	const j = useCurrentFrame(), d = (DEBUTS2[j + 1] ?? DUREE2) - DEBUTS2[j];
	return (<AbsoluteFill><ImageEssai plan={PLANS2[j]} t={d * 0.66} k={0.66} />
		<div style={{position: "absolute", top: 20, left: 30, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{j}</div></AbsoluteFill>);
};
