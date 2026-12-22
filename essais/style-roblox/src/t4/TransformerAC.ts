// Jeu de la version « contour » appliqué à chaque acteur (MODE_AC.transformer) et tables fusionnées (base + lots A et B).
// Sans React ni Remotion : utilisable par le contrôle chiffré (outils/controle_fille_pluie_ac.ts).
import {Acteur, Plan, T_FIN} from "./FillePluieCommun";
import {PLANS_A} from "./FillePluieA";
import {PLANS_B} from "./FillePluieB";
import {caler60} from "./Fluide60";
import {MODE_AC, PLAN_EN_COURS} from "./ModeAC";
import {persoAC} from "./PersosFillePluieAC";
import {D3, JEU_AC as JEU_BASE} from "./JeuFillePluieAC";
import {JEU_A, PLAN_A} from "./FillePluieACA";
import {JEU_B, PLAN_B} from "./FillePluieACB";
import {PLAN_AC as PLAN_BASE, PlanAC} from "./PlanFillePluieAC";

export const PLANS_AC: Plan[] = caler60([...PLANS_A, ...PLANS_B]);
export const indice = (t: number) => {let i = 0; for (let j = 0; j < PLANS_AC.length; j++) if (t >= PLANS_AC[j].t) i = j; return i;};
export const finDe = (i: number) => (i + 1 < PLANS_AC.length ? PLANS_AC[i + 1].t : T_FIN);
const DEFAUT: PlanAC = {flou: 3};
// les lots A et B complètent la base plan par plan
export const JEU_AC = {...JEU_BASE, ...JEU_A, ...JEU_B};
export const PLAN_AC: Record<string, PlanAC> = Object.fromEntries(Object.entries(PLAN_BASE).map(([n, v]) => [n, {...v, ...PLAN_A[n], ...PLAN_B[n]}]));
export const planAC = (p: Plan) => PLAN_AC[p.n] ?? DEFAUT;
/** dessine `f` en sachant dans quel plan on est (et à quel instant, pour le jeu) */
export const dansPlan = <T,>(n: string, t: number | null, f: () => T): T => {
	const av = {...PLAN_EN_COURS};
	PLAN_EN_COURS.n = n; PLAN_EN_COURS.t = t;
	try {return f();} finally {Object.assign(PLAN_EN_COURS, av);}
};

// ---------------------------------------------------------------- acteurs : style, puis jeu
const BASE_REPOS = {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]} as NonNullable<Acteur["a"]>;
export const transformerAC = (f: Acteur): Acteur => {
	const p = (PLAN_EN_COURS.n !== null && PLANS_AC.find((q) => q.n === PLAN_EN_COURS.n)) || PLANS_AC[indice(f.t)];
	let r = persoAC(f, planAC(p).contour);
	const j = JEU_AC[p.n]?.[f.nom];
	if (!j) return r;
	r = {...r};
	const t = PLAN_EN_COURS.t ?? f.t;
	if (j.expr) r.expr = j.expr;
	if (j.regard) r.regard = j.regard(t);
	if (j.ouverts !== undefined) r.ouverts = j.ouverts;
	if (j.gain !== undefined) r.gain = typeof j.gain === "function" ? j.gain(t) : j.gain;
	if (j.cou || j.taille || j.racine || j.epaules || j.brasD || j.brasG) {
		const a = {...(r.a ?? BASE_REPOS)} as Record<string, number[]>;
		for (const k of ["cou", "taille", "racine", "epaules", "brasD", "brasG"] as const) {
			const d: D3 | undefined = j[k]?.(t);
			if (d) a[k] = [...[0, 1, 2].map((i) => (a[k]?.[i] ?? 0) + d[i]), ...(a[k]?.slice(3) ?? [])];
		}
		r.a = a as Acteur["a"];
	}
	return r;
};
MODE_AC.transformer = transformerAC;

