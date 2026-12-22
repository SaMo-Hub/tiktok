// « Dix pas » (a55) : moteur de l'assemblage, `monter(plans)` (DixPas.tsx = tout le film ; index-a55-a.tsx = lot A seul). Plan : episodes/a55-dix-pas/plan-fabrication.md.
// Composition à 120 i/s (TOUT en secondes), sortie 60 i/s + flou (outils/rendu60_flou.sh), muette ; sous-titres à part (index-a55-st).
// Socle : DixPasBase ; plans : DixPasA1…A4 (lot A, lignes 0-19), DixPasB (lot B, lignes 20-36), DixPasT27B (test).
import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {cale60} from "./Fluide60";
import {DUREE_DP, PlanDP, vueDP} from "./DixPasBase";
export type PropsRelecture = {
	/** [[plan, 0…1 dans le plan], …] */ liste?: [string, number][];
	/** instants absolus (s) */ temps?: number[];
	/** ids (ou "A" = tout ce qui est avant 66,7 s) : début, milieu, fin de chaque plan + chaque clé de caméra intérieure */ cles?: string[] | boolean;
	/** une image tous les `pas` s à partir de `debut` (ou du début du plan `plan`) */ pas?: number; plan?: string; debut?: number;
	brouillon?: boolean; sansTexte?: boolean; repere?: boolean;
};
export const monter = (tous: PlanDP[]) => {
	/** coupes au 1/60 s : une coupe tombe entre deux paires de sous-images ; chaque plan dure jusqu'au suivant */
	const PLANS: PlanDP[] = [...tous].sort((a, b) => a.debut - b.debut).map((p) => ({...p, debut: cale60(p.debut)}));
	const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].debut) i = j; return i;};
	const planA = (t: number) => PLANS[idx(t)];
	/** position verticale du sous-titre à l'instant t */
	const stA = (t: number) => {const s = planA(t)?.st ?? 1300; return typeof s === "function" ? s(t) : s;};

	const Scene: React.FC<{t: number; brouillon?: boolean; repere?: boolean}> = ({t, brouillon, repere}) => {
		const pret = usePret4();
		const p = planA(t), vue = vueDP(p, t);
		const sl = p.sujet?.(t) ?? (vue.vers.toArray() as V3), sujet = new THREE.Vector3(...sl);
		const e = (typeof p.ecl === "function" ? p.ecl(t) : p.ecl) as Eclairage4Props;
		const Decor = p.Decor, Jeu = p.Scene;
		return (<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 {...e} flouFond={brouillon ? undefined : p.flouFond} cible={sl} sujets={[sujet]} rayon={p.rayon ?? 3} net={sujet} />
			{repere ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.5, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
			{Decor ? <Decor t={t} {...(p.dp?.(t) ?? {})} /> : null}
			{pret && Jeu ? <Jeu t={t} /> : null}
		</>);
	};
	const Image: React.FC<{t: number; w?: number; h?: number; brouillon?: boolean; repere?: boolean}> = ({t, w = 1080, h = 1920, brouillon, repere}) => {
		const p = planA(t), Dessus = p?.Dessus;
		return (
			<AbsoluteFill style={{backgroundColor: "#000"}}>
				<ThreeCanvas width={w} height={h} shadows={!brouillon} dpr={1} gl={{antialias: false}}>
					<Scene t={t} brouillon={brouillon} repere={repere} />
				</ThreeCanvas>
				{Dessus ? <Dessus t={t} /> : null}
			</AbsoluteFill>
		);
	};
	/** Film complet à 120 i/s (muet). */
	const DixPas: React.FC = () => {
		const f = useCurrentFrame(), {fps} = useVideoConfig();
		return <Image t={f / fps} />;
	};
	/** Brouillon 540 × 960 à 30 i/s : mêmes plans, sans ombres ni flou du fond. */
	const BrouillonDixPas: React.FC = () => {
		const f = useCurrentFrame(), {fps, width, height} = useVideoConfig();
		return <Image t={f / fps} w={width} h={height} brouillon />;
	};

	const finDe = (i: number) => (i + 1 < PLANS.length ? Math.min(PLANS[i + 1].debut, PLANS[i].fin) : PLANS[i].fin);
	const trouve = (n: string) => Math.max(0, PLANS.findIndex((q) => q.id === n));
	/** liste des instants à montrer (vide = mode `pas`) */
	const instants = (o: PropsRelecture): number[] => {
		if (o.temps) return o.temps;
		if (o.liste) return o.liste.map(([n, u]) => {const i = trouve(n); return PLANS[i].debut + (finDe(i) - PLANS[i].debut) * u;});
		if (o.pas) return [];
		const L: number[] = [];
		PLANS.forEach((p, i) => {
			if (Array.isArray(o.cles) && !o.cles.includes(p.id) && !(o.cles.includes("A") && p.debut < 66.7)) return;
			const a = p.debut + 0.04, b = finDe(i) - 0.04, T = [a, (a + b) / 2, b];
			if (o.cles) for (const k of p.cles) if (k.t > a + 0.25 && k.t < b - 0.25 && T.every((x) => Math.abs(x - k.t) > 0.25)) T.push(k.t);
			L.push(...T.sort((x, y) => x - y));
		});
		return L;
	};
	const nImages = (o: PropsRelecture) => {const L = instants(o); return Math.max(1, L.length || Math.ceil((DUREE_DP - (o.debut ?? 0)) / (o.pas ?? 1)));};
	const RelectureDixPas: React.FC<PropsRelecture> = (o) => {
		const f = useCurrentFrame(), {width, height} = useVideoConfig();
		const L = instants(o);
		const t = L.length ? L[Math.min(f, L.length - 1)] : (o.plan ? PLANS[trouve(o.plan)].debut : (o.debut ?? 0)) + f * (o.pas ?? 1);
		const p = planA(t);
		return (
			<AbsoluteFill>
				<Image t={t} w={width} h={height} brouillon={o.brouillon ?? true} repere={o.repere} />
				{o.sansTexte ? null : <div style={{position: "absolute", left: 0, top: 0, padding: "4px 10px", background: "#000c", color: "#fff", font: `900 ${Math.round(width / 18)}px Outfit, sans-serif`}}>{p.id} {t.toFixed(2)}</div>}
			</AbsoluteFill>
		);
	};
	return {PLANS, planA, stA, DixPas, BrouillonDixPas, RelectureDixPas, instants, nImages};
};
