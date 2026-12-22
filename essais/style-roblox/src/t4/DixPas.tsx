// « Dix pas » (a55, Anime Cube, épisode unique, 22/12/2026) : assemblage. Plan : episodes/a55-dix-pas/plan-fabrication.md.
// Composition à 120 i/s (TOUT en secondes), sortie 60 i/s + flou (outils/rendu60_flou.sh), muette ; sous-titres à part (index-a55-st).
// Socle : DixPasBase, moteur : DixPasCore ; plans : DixPasA1…A4 (lot A, lignes 0-19), DixPasB (lot B, lignes 20-36), DixPasT27B (test).
import {monter, PropsRelecture} from "./DixPasCore";
import {PLANS_A1} from "./DixPasA1";
import {PLANS_A2} from "./DixPasA2";
import {PLANS_A3} from "./DixPasA3";
import {PLANS_A4} from "./DixPasA4";
import {PLANS_B} from "./DixPasB";
import {PLAN_27B} from "./DixPasT27B";
export type {PropsRelecture};
export const {PLANS, planA, stA, DixPas, BrouillonDixPas, RelectureDixPas, nImages} = monter([...PLANS_A1, ...PLANS_A2, ...PLANS_A3, ...PLANS_A4, ...PLANS_B, ...PLAN_27B.filter((p) => !PLANS_B.some((q) => q.id === p.id))]);
