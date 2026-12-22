// « La fille qui arrête la pluie » (v16), version « contour » (style Anime Cube, plan : episodes/v16-fille-pluie/plan-ac.md).
// Couche posée par-dessus les plans d'origine (FillePluieA / B, inchangés) : transformer d'acteurs (ModeAC), lumière, flou du fond,
// caméra, sous-titres partagés. Composition à 120 i/s (puis flou de mouvement : outils/rendu60_flou.sh) ; tout est en secondes.
import React from "react";
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {loadFont} from "@remotion/fonts";
import {usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {bruit} from "./Anim4";
import {LieuFillePluie} from "./LieuFillePluie";
import {LG, MT, Plan, SLUG, T_FIN, Vue, cl, k01, lis, vif} from "./FillePluieCommun";
import {AFF, Voile} from "./FillePluie";
import {PLANS_AC, dansPlan, finDe, indice, planAC} from "./TransformerAC";
import {eclPlanAC, moussa, tempsMoussa} from "./PlanFillePluieAC";
import * as LotA from "./FillePluieACA";
import * as LotB from "./FillePluieACB";
import type {Raccord} from "./RaccordsAC";
import {LigneAC, MotAC, SousTitresAC} from "./SousTitresAC";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

export {PLANS_AC};
export const DUREE_AC = Math.round(T_FIN * 30) / 30;
/** raccords des deux lots : calques et filtres qui débordent sur le plan voisin */
const RACCORDS: Raccord[] = [...((LotA as {RACCORDS_A?: Raccord[]}).RACCORDS_A ?? []), ...((LotB as {RACCORDS_B?: Raccord[]}).RACCORDS_B ?? [])]
	// l'instant d'un raccord est celui de la coupe réelle (les coupes sont calées à 1/60 s par `caler60`)
	.map((r) => {const c = PLANS_AC.find((p) => Math.abs(p.t - r.t) < 0.05); return c ? {...r, t: c.t} : r;});
const raccordsA = (t: number) => RACCORDS.filter((r) => t >= r.t - r.avant && t < r.t + r.apres).map((r) => ({r, d: t - r.t}));

// ---------------------------------------------------------------- image 3D
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIN - 0.001);
	const i = indice(t), p = PLANS_AC[i], o = planAC(p), d = t - p.t, dur = finDe(i) - p.t, k = d / dur;
	const source = o.vue ?? p.vue, fn = typeof source === "function";
	const v0: Vue = typeof source === "function" ? dansPlan(p.n, null, () => source(t, o.moussa ? tempsMoussa(d, dur) : d, dur)) : source;
	const dist = new THREE.Vector3(...v0.de).distanceTo(new THREE.Vector3(...v0.vers)), am = cl(0.002 * dist, 0.008, 0.4);
	const hn = (g: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1), ov = hn(5);
	const ad = (q: V3, x: V3) => new THREE.Vector3(q[0] + x[0], q[1] + x[1], q[2] + x[2]);
	let fov = v0.fov ?? 40;
	for (const [tz, force] of o.zooms ?? p.zooms ?? []) fov *= 1 - force * lis(k01(t, tz, tz + 0.17));
	const vue: Vue4 = {de: ad(v0.de, od), vers: ad(v0.vers, ov), a: v0.a ? ad(v0.a, od) : undefined, aVers: v0.aVers ? ad(v0.aVers, ov) : undefined, fov, penche: v0.penche, near: v0.near ?? 0.4, far: v0.far ?? 15000};
	const kc = fn ? 0 : o.moussa ? moussa(d, dur) : (p.kf ?? vif)(Math.min(1, k));
	const s0 = typeof p.sujet === "function" ? dansPlan(p.n, null, () => (p.sujet as (t: number) => V3)(t)) : p.sujet ?? v0.vers;
	const sujet = new THREE.Vector3(...s0);
	const net = o.net ? new THREE.Vector3(...o.net) : sujet;
	const lieu = {...(typeof p.lieu === "function" ? p.lieu(t) : p.lieu), ...(o.lieu ?? {})};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...eclPlanAC(p, o)} cible={s0} sujets={[sujet]} rayon={p.rayon ?? 3} flou={0} net={net} />
		<LieuFillePluie {...lieu} t={t} />
		{pret && <React.Fragment key={p.n}>{dansPlan(p.n, t, () => p.jeu({t, d, k, dur}))}{o.decor?.({t, d, k, dur}, v0.de)}</React.Fragment>}
	</>);
};
const Image3D: React.FC<{t: number}> = ({t}) => {
	const i = indice(Math.min(t, T_FIN - 0.001)), p = PLANS_AC[i], f = planAC(p).filtre?.({t, d: t - p.t, k: (t - p.t) / (finDe(i) - p.t), dur: finDe(i) - p.t});
	const rs = raccordsA(t), filtre = [f, ...rs.map(({r, d}) => r.filtre?.(d, t))].filter(Boolean).join(" "), tr = rs.map(({r, d}) => r.transforme?.(d, t)).filter(Boolean).join(" ");
	return <AbsoluteFill style={filtre || tr ? {filter: filtre || undefined, transform: tr || undefined} : undefined}><ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas></AbsoluteFill>;
};
const Surcouche: React.FC<{t: number}> = ({t}) => {
	const i = indice(Math.min(t, T_FIN - 0.001)), p = PLANS_AC[i];
	return <>{planAC(p).surcouche?.({t, d: t - p.t, k: (t - p.t) / (finDe(i) - p.t), dur: finDe(i) - p.t})}
		{raccordsA(t).map(({r, d}) => <React.Fragment key={r.t}>{r.rendu?.(d, t)}</React.Fragment>)}</>;
};

// ---------------------------------------------------------------- sous-titres partagés (SousTitresAC)
// Les mots de la voix n'ont pas de ponctuation : chaque membre de phrase devient sa propre « ligne » (les blocs ne la traversent
// pas). Toutes les lignes sont « narr » : seuls les deux cris désignés passent en rouge.
const nu = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}€ ]/gu, "");
/** mot seul = mot entier (sinon « eau » colorerait « beau ») ; suites de mots = texte */
const entier = (w: string) => new RegExp(`(^|[^a-z0-9])${w.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()}($|[^a-z0-9])`);
export const CLES_AC: (string | RegExp)[] = ["pluie", "disparu", "amoureux", "Sora", "12", "laverie", "Gratuitement", "ciel bleu", "caleçon", "Nao", "loyer", "site", "gelés", "onze", "eau", "Malo", "déborde", "soleil", "disparaîtrai", "applaudissements", "trouvée", "flaque", "nuages", "ramener", "pleuvoir"]
	.map((w) => (w.includes(" ") ? w : entier(w))).concat(["portail rouge", "à travers", "5 €"]);
/** [ligne du plan de fabrication (1-36), mot, texte affiché] */
const CRIS: [number, string, string][] = [[9, "gratuitement", "gratuitement ?"], [29, "Malo", "Malo !"]];
export const {MOTS_AC, LIGNES_AC, CRIS_AC} = (() => {
	const mots: (MotAC & {orig: number; fp?: boolean})[] = [];
	for (let i = 0; i < MT.length; i++) {
		const a = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && nu(MT[i + j].mot) === x));
		if (a) {mots.push({mot: a[1], debut: MT[i].debut, fin: MT[i + a[0].length - 1].fin, ligne: 0, orig: MT[i].ligne}); i += a[0].length - 1;} else mots.push({...MT[i], orig: MT[i].ligne});
	}
	LG.forEach((l, li) => {
		const mw = mots.filter((m) => m.orig === li); let k = -1;
		for (const t of l.texte.replace(/douze euros/g, "12€").replace(/cinq euros/g, "5€").split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) k++;
			if (k >= 0 && mw[k] && /[.?!…:,]/.test(t)) mw[k].fp = true;
		}
	});
	const lignes: LigneAC[] = [], cris: number[] = [];
	let n = -1, coupe = true, avant = -1;
	for (const m of mots) {
		const c = CRIS.find(([l, w]) => l - 1 === m.orig && nu(m.mot) === nu(w));
		if (c) m.mot = c[2];
		if (coupe || m.orig !== avant || c) {lignes.push({ligne: ++n, qui: "narr", texte: ""}); if (c) cris.push(n);}
		m.ligne = n; lignes[n].texte += `${m.mot} `;
		coupe = !!m.fp || !!c; avant = m.orig;
	}
	return {MOTS_AC: mots as MotAC[], LIGNES_AC: lignes, CRIS_AC: cris};
})();
const hauteurST = (t: number) => PLANS_AC[indice(Math.min(t, T_FIN - 0.001))].st ?? 1340;
export const SousTitresFPAC: React.FC = () => <SousTitresAC mots={MOTS_AC} lignes={LIGNES_AC} cris={CRIS_AC} motsCles={CLES_AC} st={hauteurST} tFin={T_FIN} />;

// ---------------------------------------------------------------- compositions
const Image: React.FC<{t: number; sansTexte?: boolean}> = ({t, sansTexte}) => (
	<AbsoluteFill style={{backgroundColor: "#000"}}>
		<Image3D t={t} />
		<Voile t={t} />
		<Surcouche t={t} />
		{!sansTexte && <SousTitresFPAC />}
	</AbsoluteFill>
);
/** Film : lit la cadence de la composition (30 i/s = brouillon, 120 i/s = final avant flou). `sansSousTitres`, `muet`. */
export const FillePluieAC: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), ip = getInputProps() as {sansSousTitres?: boolean; muet?: boolean};
	return (<>
		<Image t={f / fps} sansTexte={ip.sansSousTitres} />
		{!ip.muet && <><Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} /><Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} /></>}
	</>);
};
/** Instant absolu, ou « plan:part » (ex. « 9b:0.6 » = à 60 % du plan 9b). */
export const instant = (x: number | string) => {
	if (typeof x === "number") return x;
	const [n, u] = x.split(":"), i = Math.max(0, PLANS_AC.findIndex((q) => q.n === n));
	return PLANS_AC[i].t + (finDe(i) - PLANS_AC[i].t) * Number(u);
};
/** Images fixes : `temps` = instants (s) ou « plan:part » ; sous-titres à l'instant demandé. */
export const ImagesFPAC: React.FC<{temps?: (number | string)[]; sansTexte?: boolean}> = ({temps = [0], sansTexte}) => {
	const f = useCurrentFrame(), t = instant(temps[Math.min(f, temps.length - 1)]), {fps} = useVideoConfig();
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<Image3D t={t} />
		<Voile t={t} />
		<Surcouche t={t} />
		{!sansTexte && <SousTitresAC f={t * fps} mots={MOTS_AC} lignes={LIGNES_AC} cris={CRIS_AC} motsCles={CLES_AC} st={hauteurST} tFin={T_FIN} />}
	</AbsoluteFill>);
};
