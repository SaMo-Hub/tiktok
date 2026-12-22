// « Dix pas » (a55) : lot A et test 27B seuls (voir index-a55-a.tsx).
import {monter, PropsRelecture} from "./DixPasCore";
import {PLANS_A1} from "./DixPasA1";
import {PLANS_A2} from "./DixPasA2";
import {PLANS_A3} from "./DixPasA3";
import {PLANS_A4} from "./DixPasA4";
import {PLAN_27B} from "./DixPasT27B";
export type {PropsRelecture};
export const {PLANS, DixPas, BrouillonDixPas, RelectureDixPas, nImages} = monter([...PLANS_A1, ...PLANS_A2, ...PLANS_A3, ...PLANS_A4, ...PLAN_27B]);
