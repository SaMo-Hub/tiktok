// « La main vide » (a54, Anime Cube, épisode unique, 22/12/2026). Plan : episodes/a54-main-vide/plan-fabrication.md. Composition à
// 120 i/s (TOUT en secondes), sortie 60 i/s + flou (outils/rendu60_flou.sh), muette : voix et musique mixées à la fin par ffmpeg,
// sous-titres rendus à part. Socle : MainVideBase ; un fichier par bloc de plans.
import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {caler60} from "./Fluide60";
import {LIEUX_MV} from "./LieuxMainVide";
import {FIN_MV, Plan, v3, vueDe} from "./MainVideBase";
import {PLANS_DEBUT} from "./MainVideDebut";
import {PLANS_TIRAGE} from "./MainVideTirage";
import {PLANS_COMBAT} from "./MainVideBCombat";
import {PLANS_FIN} from "./MainVideBFin";

const PLANS: Plan[] = caler60([...PLANS_COMBAT, ...PLANS_FIN, ...PLANS_DEBUT, ...PLANS_TIRAGE].sort((a, b) => a.t - b.t));
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
/** fin d'un plan : début du suivant du plan de fabrication (tant que tous les blocs ne sont pas faits) */
const FINS: Record<string, number> = {"13": 23.77};
const finDe = (i: number) => FINS[PLANS[i].n] ?? (i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_MV);

const Scene: React.FC<{t: number; repere?: boolean}> = ({t, repere}) => {
	const pret = usePret4();
	const p = PLANS[idx(t)], Lx = LIEUX_MV[p.lieu], O = Lx.O, d = t - p.t;
	const vue = vueDe(p.cam, t, p.t, O);
	const sl = p.sujet?.(t) ?? p.cam.vers, sujet = v3([sl[0] + O[0], sl[1] + O[1], sl[2] + O[2]] as V3);
	const e = p.ecl;
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 {...e as Eclairage4Props} cible={sujet.toArray() as V3} sujets={[sujet]} rayon={p.rayon ?? 3} net={sujet} etal={e.etal as Eclairage4Props["etal"]} />
		{repere ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.6, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu?.({t, d, dur: finDe(idx(t)) - p.t})}
		</group>
	</>);
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
/** Film complet à 120 i/s (muet). */
export const MainVide: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig();
	return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(f / fps)}</AbsoluteFill>;
};
export const DUREE_MV_IMAGES = Math.round(FIN_MV * 120 / 2) * 2;
export const N_RELECTURE_MV = PLANS.length * 3;
const POS3 = [0.12, 0.5, 0.92];
/** Relecture : sans props = 3 instants par plan ; `liste` = [[plan, 0…1], …] ; `pas` = une image tous les `pas` s depuis `debut` ;
 *  `plan` + `pas` = depuis le début de ce plan ; `sansTexte` sans effet (les sous-titres sont toujours à part). */
export const RelectureMainVide: React.FC<{liste?: [string, number][]; pas?: number; plan?: string; debut?: number; repere?: boolean; sansTexte?: boolean}> = ({liste, pas, plan, debut = 0, repere}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	const trouve = (n: string) => Math.max(0, PLANS.findIndex((q) => q.n === n));
	let t: number;
	if (pas && plan) {const i = trouve(plan); t = Math.min(PLANS[i].t + f * pas, finDe(i) - 0.005);}
	else if (pas) t = Math.min(debut + f * pas, FIN_MV - 0.01);
	else {
		const e = liste?.[Math.min(f, liste.length - 1)], i = e ? trouve(e[0]) : f % N, u = e ? e[1] : POS3[Math.floor(f / N) % 3];
		t = PLANS[i].t + (finDe(i) - PLANS[i].t) * u;
	}
	return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, repere)}</AbsoluteFill>;
};
