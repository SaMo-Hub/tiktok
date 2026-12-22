// « La fille qui arrête la pluie » (v16, chaîne ville-absurde, épisode unique, 22/12/2026). Kit t4, 9:16, 30 i/s, 129,75 s, coupe
// sèche. Plan : episodes/v16-fille-pluie/plan-fabrication.md. Une seule horloge : la voix. Assemblage des deux lots, sous-titres,
// compositions `FillePluie` et `RelectureFillePluie`. Entrée : src/index-v16.tsx.
import React from "react";
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret4} from "./Perso4";
import {loadFont} from "@remotion/fonts";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {bruit} from "./Anim4";
import {ECL_FP, LieuFillePluie} from "./LieuFillePluie";
import {L, LG, MT, Mot, Plan, SLUG, T_FIN, Vue, cl, k01, lis, vif} from "./FillePluieCommun";
import {PLANS_A} from "./FillePluieA";
import {PLANS_B} from "./FillePluieB";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
/** Passer à true quand `public/ep/fille-pluie/bruitages.mp3` existe (lot B). */
const AVEC_BRUITAGES = true;
const PLANS: Plan[] = [...PLANS_A, ...PLANS_B];
export const FIN_LOT_A = L(18) - 0.05;
export const FRAMES_LOT_A = Math.round(FIN_LOT_A * 30);
const T_FIN_PLANS = PLANS_B.length ? T_FIN : FIN_LOT_A;
export const DUREE_FILLEPLUIE = Math.round(T_FIN * 30) / 30;
const finDe = (i: number) => (i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIN_PLANS);

const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const ip = getInputProps() as {eps?: number; vueDiag?: Vue};
	const t = Math.min(tv + (Number(ip.eps) || 0.0004), T_FIN_PLANS - 0.001);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], d = t - p.t, dur = finDe(i) - p.t, k = d / dur;
	const fn = typeof p.vue === "function";
	const v0: Vue = ip.vueDiag ?? (typeof p.vue === "function" ? p.vue(t, d, dur) : p.vue);
	// caméra à la main : bruit lent, proportionnel à la distance de visée
	const dist = new THREE.Vector3(...v0.de).distanceTo(new THREE.Vector3(...v0.vers)), am = cl(0.002 * dist, 0.008, 0.4);
	const hn = (g: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1), ov = hn(5);
	const ad = (q: V3, o: V3) => new THREE.Vector3(q[0] + o[0], q[1] + o[1], q[2] + o[2]);
	let fov = v0.fov ?? 40;
	for (const [tz, f] of p.zooms ?? []) fov *= 1 - f * lis(k01(t, tz, tz + 0.17));
	const vue: Vue4 = {de: ad(v0.de, od), vers: ad(v0.vers, ov), a: v0.a ? ad(v0.a, od) : undefined, aVers: v0.aVers ? ad(v0.aVers, ov) : undefined, fov, penche: v0.penche, near: v0.near ?? 0.4, far: v0.far ?? 15000};
	const kc = fn ? 0 : (p.kf ?? vif)(Math.min(1, k));
	const s0 = typeof p.sujet === "function" ? p.sujet(t) : p.sujet ?? v0.vers;
	const sujet = new THREE.Vector3(...s0);
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu;
	const ecl = {...ECL_FP[p.lum], ...(p.ecl ?? {})};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={s0} sujets={[sujet]} rayon={p.rayon ?? 3} flou={0} net={sujet} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<LieuFillePluie {...lieu} t={t} />
		{pret && <React.Fragment key={p.n}>{p.jeu({t, d, k, dur})}</React.Fragment>}
	</>);
};

// ---------------------------------------------------------------- sous-titres (ville-absurde : un ou deux mots, mots jaunes)
export const AFF: [string[], string][] = [[["douze", "euros"], "12 €"], [["cinq", "euros"], "5 €"]];
export const JAUNES = ["pluie", "disparu", "amoureux", "Sora", "12 €", "laverie", "Gratuitement", "portail rouge", "ciel bleu", "caleçon", "Nao", "loyer", "site", "5 €", "gelés", "onze", "à travers", "eau", "Malo", "déborde", "soleil", "disparaîtrai", "applaudissements", "trouvée", "flaque", "nuages", "ramener", "pleuvoir"];
const nu = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}€ ]/gu, "");
type M2 = Mot & {j?: boolean; fp?: boolean};
const MOTS: M2[] = (() => {
	const out: M2[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && nu(MT[i + j].mot) === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne}); i += f[0].length - 1;} else out.push({...MT[i]});
	}
	for (const j of JAUNES) {
		const ws = j === "12 €" || j === "5 €" ? [j] : j.split(" ");
		for (let i = 0; i + ws.length <= out.length; i++) if (ws.every((x, q) => nu(out[i + q].mot) === nu(x))) ws.forEach((_, q) => (out[i + q].j = true));
	}
	// fins de phrase et de membre de phrase, relevées sur le texte écrit
	LG.forEach((l, li) => {
		const mw = out.filter((m) => m.ligne === li); let k = -1;
		const texte = l.texte.replace(/douze euros/g, "12€").replace(/cinq euros/g, "5€");
		for (const t of texte.split(/\s+/)) {
			const lettre = /[\p{L}\p{N}]/u.test(t);
			if (lettre) k++;
			if (k >= 0 && mw[k] && /[.?!…:,]/.test(t)) mw[k].fp = true;
		}
	});
	return out;
})();
type Bloc = {mots: M2[]; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 11 && b.debut - a.fin < 0.25) {out.push({mots: [a, b], debut: a.debut, fin: b.fin}); i++;}
		else out.push({mots: [a], debut: a.debut, fin: a.fin});
	}
	return out;
})();
const style = (j?: boolean): React.CSSProperties => ({color: j ? "#ffd93b" : "#ffffff"});
const SousTitres: React.FC<{t: number}> = ({t}) => {
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_FIN) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIN_PLANS - 0.001) >= PLANS[q].t) pi = q;
	const s = 0.86 + 0.14 * Math.min(1, Math.max(0, (t - b.debut) * 30) / 2);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1340}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 100, lineHeight: 1.05, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>
				{b.mots.map((m, q) => <span key={q} style={style(m.j)}>{q ? " " : ""}{m.mot}</span>)}
			</div>
		</AbsoluteFill>
	);
};

const Image3D: React.FC<{t: number}> = ({t}) => (<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>);
export const Voile: React.FC<{t: number}> = ({t}) => {
	const tt = Math.min(t + 0.0004, T_FIN_PLANS - 0.001);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (tt >= PLANS[j].t) i = j;
	const p = PLANS[i];
	return <>{p.voile?.({t: tt, d: tt - p.t, k: (tt - p.t) / (finDe(i) - p.t), dur: finDe(i) - p.t})}{t >= T_FIN && <AbsoluteFill style={{backgroundColor: "#000"}} />}</>;
};
export const FillePluie: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Image3D t={t} />
			<Voile t={t} />
			{!getInputProps().sansSousTitres && <SousTitres t={t} />}
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{AVEC_BRUITAGES && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N−1 à 12 %, puis à 50 %, puis à 92 % de chaque plan ; `liste` = [[plan, instant 0…1], …] ;
 *  `pas` = une image toutes les `pas` secondes depuis `t0` ; `sansTexte`. */
export const N_RELECTURE_FILLEPLUIE = PLANS.length * 3;
export const PLANS_FILLEPLUIE = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureFillePluie: React.FC<{liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIN_PLANS - 0.001); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / (finDe(i) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = finDe(i); t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Image3D t={t} />
			<Voile t={t} />
			{!sansTexte && <><SousTitres t={t} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {t.toFixed(1)}</span></div></>}
		</AbsoluteFill>
	);
};
