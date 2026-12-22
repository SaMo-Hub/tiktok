// « Dix pas » (a55) — LOT B (lignes 20 à 36, plans 20A → 37B). Un fichier par groupe de scènes : DixPasB1 (20A-23A), B2 (24A-26B),
// B3 (27A-30C ; 27B = celui de DixPasT27B), B4 (course 31A-33B), B5 (34A-37B) ; outils communs : DixPasB0. Voir DixPasBase.tsx pour `PlanDP`.
import type {PlanDP} from "./DixPasBase";
import {PLANS_B1} from "./DixPasB1";
import {PLANS_B2} from "./DixPasB2";
import {PLANS_B3} from "./DixPasB3";
import {PLANS_B4} from "./DixPasB4";
import {PLANS_B5} from "./DixPasB5";
export const PLANS_B: PlanDP[] = [...PLANS_B1, ...PLANS_B2, ...PLANS_B3, ...PLANS_B4, ...PLANS_B5];
