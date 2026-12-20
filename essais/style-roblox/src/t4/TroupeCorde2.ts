// Variantes de personnages de « La corde de lettres » partie 2 (v12, ville-absurde, 20/12/2026). Aucune ne modifie les tenues de la partie 1.
//  - `MAIRE_JEUNE` (18 ans, 1966, sépia seulement) : même visage et mêmes yeux que `MAIRE`, SANS moustache ni chapeau melon, cheveux épais
//    châtain foncé à raie sur le côté et un épi, chemise blanche manches retroussées, bretelles, pantalon à pinces (`TenuesCorde2.ts`) ;
//  - `MATHILDE_JEUNE` (18 ans, 1966, sépia seulement) : même visage que `MATHILDE` (`tete-corde7-1`), SANS lunettes, cheveux châtain foncé
//    en chignon bas (`chignonTire`), robe grise à col blanc sous un gilet de laine, sans rides ; taille 0,95 ;
//  - `PAPI_ECRIT` : papi concentré, un bout de langue rose au coin de la bouche (à jouer avec `expr: "determine"`) ;
//  - `maireQuiPleure(t, k)` : le maire en larmes (à jouer avec `expr: "triste"`), moustache trempée qui goutte, filets sur les joues ; `melon` = garde le chapeau.
import React from "react";
import type {Tenue4} from "./Perso4";
import {MAIRE, PAPI} from "./TroupeVille";
import {MATHILDE, TAILLE_MATHILDE} from "./TroupeCorde";
import {ChapeauMelon, MoustacheGuidon} from "./AccessoiresVille";
import {Epi, GouttesMoustache, Langue, LarmesJoues} from "./AccessoiresCorde2";
import "./TenuesCorde2";

const h = React.createElement;
const F = React.Fragment;

export const CHEVEUX_MAIRE_JEUNE = "#241610";
export const MAIRE_JEUNE: Tenue4 = {...MAIRE, cheveux: CHEVEUX_MAIRE_JEUNE, coiffure: "raieCote", taille: 1.02,
	habit: {type: "mesure", modele: "maireJeune", c1: "#f4f1ea"}, echarpe: undefined, extraBuste: undefined,
	extraTete: h(F, null, h(Epi, {c: CHEVEUX_MAIRE_JEUNE}))};

export const MATHILDE_JEUNE: Tenue4 = {...MATHILDE, cheveux: "#2e1e16", cheveux2: "#4a3022", taille: 0.95, pelerine: undefined, galon: undefined,
	habit: {type: "mesure", modele: "mathildeJeune", c1: "#8d929b"}, jupe: "#8d929b", jupeModele: "mathildeJeune", jupeLong: 0.8,
	extraTete: undefined};

export const PAPI_ECRIT: Tenue4 = {...PAPI, extraTete: h(F, null, PAPI.extraTete, h(Langue, {cote: 1}))};

export const maireQuiPleure = (t = 0, k = 1, melon = true, kg?: number): Tenue4 => ({...MAIRE,
	extraTete: h(F, null, melon ? h(ChapeauMelon, {c: "#26222c"}) : null, h(MoustacheGuidon, {c: "#3e2c22"}), h(GouttesMoustache, {t, k: kg ?? k}), h(LarmesJoues, {t, k})) as never});
