// Essai « style Moussa City » sur Kael (21/12/2026, Anime Cube ; banc `TestKaelMoussa`). Réglages communs : `StyleAC.ts`.
// Le Kael des épisodes publiés ne change pas : `styleAC` crée un alias de son visage (`kaelac`, `kaelacs` pour l'œil simplifié).
import React from "react";
import {Tenue4} from "./Perso4";
import {KAEL} from "./TroupeDeuxiemeVie";
import {Charbon} from "./ObjetsDV1";
import type {Eclairage4Props} from "./Eclairage4";
import {ECL_DV3} from "./LieuxDV3";
import {eclAC, styleAC} from "./StyleAC";

/** Kael tel qu'aujourd'hui dans a30 (même couronne que `KC` de DeuxiemeVieP3). */
export const KAEL_A30: Tenue4 = {...KAEL, extraTete: React.createElement(Charbon, {forme: "couronne"})};
/** Sa couronne au charbon sous l'œil, un peu descendue (l'œil est plus grand). */
const COURONNE_MC = React.createElement(Charbon, {forme: "couronne", y: -0.31, az: 0.72});
/** Kael style Anime Cube (yeux détaillés agrandis) et la même avec l'œil simplifié. */
export const KAEL_MC: Tenue4 = {...styleAC(KAEL), extraTete: COURONNE_MC};
export const KAEL_MC_SIMPLE: Tenue4 = {...styleAC(KAEL, {simple: true}), extraTete: COURONNE_MC};

type P = Partial<Eclairage4Props>;
/** Lumière de l'essai sur la rue en feu de a30 : `eclAC` avec un liseré orange (le feu derrière). */
export const eclKaelMC = (o: P = {}): P => eclAC(ECL_DV3.rue, {contre: {c: "#ff8a3c"}, ...o});
