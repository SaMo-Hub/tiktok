// « Le jour et la nuit » partie 1 (v18-jour-nuit-p1, chaîne ville-absurde, 22/12/2026) : composition, sous-titres, relecture.
// Plan de fabrication : episodes/v18-jour-nuit-p1/plan-fabrication.md. Une seule horloge : la voix.
// Code : `JourNuitCommun.tsx` (horloge, acteurs, IK, caméras, type `Plan`), `JourNuitPlans1.tsx` (lignes 1-21),
// `JourNuitPlans2.tsx` (suite), `JourNuitVignettes.tsx` (incrustations). Entrée de rendu réduite : src/index-v18.tsx.
// Sans musique : voix + bruitages (`bruitages.mp3` joué seulement s'il existe).
import React from "react";
import {AbsoluteFill, Audio, getStaticFiles, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret4} from "./Perso4";
import {Cam4, V, V3, Vue4} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {JN, LieuJourNuit} from "./LieuJourNuit";
import {Ac, DUREE_JOUR_NUIT, FIN, FIN_VOIX, MT, Plan, SLUG, SOIR, invLis, k01, sujetsDe} from "./JourNuitCommun";
import {PLANS_1} from "./JourNuitPlans1";
import {PLANS_2} from "./JourNuitPlans2";
import {loadFont} from "@remotion/fonts";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

export {DUREE_JOUR_NUIT};
export const PLANS: Plan[] = [...PLANS_1, ...PLANS_2];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});
export const PLANS_JN = PLANS.map((p) => ({n: p.n, t: p.t}));
const finDe = (i: number) => Math.min(PLANS[i].fin ?? 1e9, i + 1 < PLANS.length ? PLANS[i + 1].t : FIN);
const planA = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const W = (q: V3): THREE.Vector3 => V(q[0] + JN.O[0], q[1] + JN.O[1], q[2] + JN.O[2]);

// ---------------------------------------------------------------- scène
const ctxDe = (i: number, t: number) => {const p = PLANS[i], dur = finDe(i) - p.t, d = t - p.t; return {t, d, k: k01(d, 0, dur), dur};};
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret4();
	const i = planA(t), p = PLANS[i], c = ctxDe(i, t);
	const v0 = typeof p.vue === "function" ? p.vue(t) : p.vue;
	const vue: Vue4 = {de: W(v0.de), vers: W(v0.vers), a: v0.a ? W(v0.a) : undefined, aVers: v0.aVers ? W(v0.aVers) : undefined, fov: v0.fov, flou: v0.flou, penche: v0.penche, near: v0.near, far: v0.far ?? 2600};
	const kc = invLis(c.k);                                             // Cam4 lisse k : vitesse rendue constante
	const acteurs = p.acteurs ? p.acteurs(c) : [];
	const sujets = sujetsDe(p, acteurs).map(W);
	const cible = sujets[0] ?? (vue.a ? vue.vers.clone().lerp(vue.aVers ?? vue.vers, c.k) : vue.vers);
	const ecl = typeof p.ecl === "function" ? p.ecl(t) : p.ecl;
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={[cible.x, cible.y, cible.z]} sujets={sujets} rayon={p.rayon ?? 3} flou={v0.flou ?? 0} net={cible.clone()} />
		<group position={JN.O}>
			<LieuJourNuit t={t + 1.3} {...lieu} />
			{pret && acteurs.map((a) => <Ac key={p.n + a.nom} a={a} />)}
			{pret && p.deco ? p.deco(c, acteurs) : null}
		</group>
		{p.monde ? p.monde(c) : null}
	</>);
};

// ---------------------------------------------------------------- sous-titres
/** Mots en jaune : des expressions entières (le mot seul seulement pour Lila, échangé, matin…). */
const JAUNES = ["le jour", "la nuit", "du jour", "de la nuit", "qu'une seule minute", "une seule minute", "seule minute", "lâche la main", "lila", "échangé", "mon jour", "ta nuit", "ma nuit", "ton jour"];
const norm = (s: string) => s.toLowerCase().replace(/[.,;:!?…«»"”]/g, "");
const EST_JAUNE: boolean[] = (() => {
	const r = MT.map(() => false);
	for (const exp of JAUNES) {
		const m = exp.split(" ");
		for (let i = 0; i + m.length <= MT.length; i++) if (m.every((x, k) => norm(MT[i + k].mot) === x)) m.forEach((x, k) => {if (!(k === 0 && m.length > 1 && /^(le|la|de|du|une)$/.test(x))) r[i + k] = true;});
	}
	return r;
})();
type Bloc = {mots: {m: string; j: boolean}[]; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MT.length; i++) {
		const a = MT[i], b = MT[i + 1], mot = (k: number) => ({m: MT[k].mot, j: EST_JAUNE[k]});
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 11 && b.debut - a.fin < 0.25) {out.push({mots: [mot(i), mot(i + 1)], debut: a.debut, fin: b.fin}); i++;}
		else out.push({mots: [mot(i)], debut: a.debut, fin: a.fin});
	}
	return out;
})();
const SousTitres: React.FC<{t: number}> = ({t}) => {
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > FIN_VOIX + 0.3) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[planA(t)].st ?? 1340}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 100, lineHeight: 1, color: "#fff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>
				{b.mots.map((m, i) => <span key={i} style={{color: m.j ? "#ffd93b" : "#fff"}}>{i ? " " : ""}{m.m}</span>)}
			</div>
		</AbsoluteFill>
	);
};

const Image: React.FC<{t: number; texte: boolean}> = ({t, texte}) => {
	const p = PLANS[planA(t)];
	return (<>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
			<Scene t={t} />
		</ThreeCanvas>
		{p.surimp ? p.surimp(ctxDe(planA(t), t)) : null}
		{texte && <SousTitres t={t} />}
	</>);
};
export const JourNuit: React.FC<{soir?: number; sansTexte?: boolean}> = ({soir, sansTexte}) => {
	const f = useCurrentFrame(), t = f / 30;
	SOIR.force = soir;
	const bruit = getStaticFiles().some((x) => x.name === `ep/${SLUG}/bruitages.mp3`);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Image t={t} texte={!sansTexte} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{bruit && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- relecture
/** Sans props : images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[nom du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes (à partir de `t0`) ; `sansTexte` (ni sous-titres ni étiquette). */
export const N_RELECTURE_JN = PLANS.length * 3;
const POS3 = [0.12, 0.5, 0.92];
export const RelectureJourNuit: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = PLANS[i].t + (finDe(i) - PLANS[i].t) * u;
	if (pas) {t = Math.min(t0 + f * pas, FIN - 0.01); i = planA(t); u = (t - PLANS[i].t) / (finDe(i) - PLANS[i].t);}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Image t={t} texte={!sansTexte} />
			{!sansTexte && <div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>}
		</AbsoluteFill>
	);
};
