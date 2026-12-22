// « Le Roi Démon » partie 1 (a52), plan v2 (22/12/2026) : compositions et caméra par images clés. Plan : episodes/a52-roi-demon/plan-fabrication-v2.md.
// Même principe que RoiDemon.tsx (120 i/s, tout en secondes, voix/bouches de la v4 inchangées) ; ce fichier ajoute :
//  - `Cam2` = `Cam` de la v4 + `cles` (trajet par images clés, TEMPS ABSOLUS DU FILM en s), `lisse` (spline C1 au lieu d'un arrêt à chaque clé), `dep` (dépassement
//    à l'arrivée, part de la dernière course ; 0,04 = 4 %), `secousses` (impacts), `balayage` (R9 : panoramique rapide qui cache une coupe) ;
//  - les helpers `camRaccord`/`ndcDe` (R3 : raccord d'objet), `clesSuivi` (R2 : suivre un objet), `clesOrbite` (R5), `clesGrue` (R1/R8) ;
//  - `Plan2` (plan + `type`, `fin`, `trans`, `flash`, `images`) et la liste `PLANS2` = RoiDemon2S1 (S1-S8) + RoiDemon2S2 (S9-S13) ;
//  - les compositions `RoiDemon2` (film, 120 i/s) et `StoryRoiDemon2` (images clés étiquetées pour la planche de compositions).
// Rendu planche : ../../node_modules/.bin/remotion render src/index-a52.tsx StoryRoiDemon2 out/t4/roi-demon/story-v2/seq --sequence --image-format=jpeg --concurrency=1
//   puis python3 outils/planche_story_v2.py (assemble les vignettes). Essai ciblé : --props='{"liste":[["1A",0.5],["2",10]]}' (plan, temps absolu en s).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {usePret4} from "./Perso4";
import {ressortT} from "./Anim4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {caler60} from "./Fluide60";
import {FIN_RD, E, REG, S, k01, v3} from "./RoiDemon";
import {Plan2, vueDe2} from "./RoiDemon2Cam";
import {PLANS_S1} from "./RoiDemon2S1";
import {PLANS_S2} from "./RoiDemon2S2";


export * from "./RoiDemon2Cam";
// ---------------------------------------------------------------- liste des plans
const brut: Plan2[] = [...PLANS_S1, ...PLANS_S2];
export const PLANS2: Plan2[] = caler60([...brut].sort((a, b) => a.t - b.t));
const finDe = (i: number) => PLANS2[i].fin ?? (i + 1 < PLANS2.length ? PLANS2[i + 1].t : FIN_RD);
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS2.length; j++) if (t >= PLANS2[j].t) i = j; return i;};

// ---------------------------------------------------------------- scène
const Scene2: React.FC<{t: number; brouillon?: boolean}> = ({t: tv, brouillon}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_RD - 0.01), i = idx(t), p = PLANS2[i], fin = finDe(i);
	const Lx = REG[p.lieu], O = Lx.O, d = t - p.t, w = (q: V3): V3 => [q[0] + O[0], q[1] + O[1], q[2] + O[2]];
	const vue = vueDe2(p.cam, t, p.t, O);
	const sujetL = p.sujet?.(t) ?? p.cam.vers, sujet = v3(w(sujetL));
	const e0 = (typeof p.ecl === "function" ? p.ecl(t) : p.ecl) ?? E(p.lieu, p.flou), e = brouillon ? {...e0, flouFond: 0} : e0;
	const Lieu = Lx.Comp;
	return (<>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 {...e as Eclairage4Props} cible={sujet.toArray() as V3} sujets={[sujet]} rayon={p.rayon ?? 3} net={sujet} etal={e.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu?.({t, d, dur: fin - p.t, camW: vue.de.toArray() as V3})}
		</group>
	</>);
};
const Voiles2: React.FC<{t: number}> = ({t}) => {
	const f = PLANS2.find((q) => q.flash && t >= q.t && t < q.t + 1 / 30);
	return f ? <AbsoluteFill style={{backgroundColor: f.flash, opacity: 0.9}} /> : null;
};
const rendu2 = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene2 t={t} />
	</ThreeCanvas>
);
/** Brouillon : 540×960, 30 i/s, sans ombres ni flou de fond, temps du film (image f = f/30 s). Une plage se rend par --frames=a-b (a = 30 × début en s) :
 *  ../../node_modules/.bin/remotion render src/index-a52.tsx BrouillonRoiDemon2 out/x.mp4 --frames=0-1119 --concurrency=1  (S1-S8 = 0-1119, 37,32 s) */
export const BrouillonRoiDemon2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return <AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={540} height={960} dpr={1} gl={{antialias: false}}><Scene2 t={t} brouillon /></ThreeCanvas><Voiles2 t={t} />
	</AbsoluteFill>;
};
/** Film complet à 120 i/s (muet ; sous-titres rendus à part). */
export const RoiDemon2: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu2(t)}<Voiles2 t={t} /></AbsoluteFill>;
};

// ---------------------------------------------------------------- planche de compositions
export type ImageCle = {n: string; t: number; tag: string; type: string};
/** Images à montrer : début / milieu / fin de chaque trajet de caméra (2 pour un plan sans trajet), 2 images de part et d'autre de chaque transition ⟶. */
export const imagesCles = (): ImageCle[] => {
	const L: ImageCle[] = [];
	PLANS2.forEach((p, i) => {
		const t0 = p.t, t1 = finDe(i), K = p.cam.cles, bornes = (x: number) => Math.min(t1 - 0.03, Math.max(t0 + (p.flash ? 0.1 : 0.03), x));
		const ts: [number, string][] = [];
		if (K && K.length >= 2) {const a = K[0].t, b = K[K.length - 1].t; ts.push([bornes(a), "début"], [bornes((a + b) / 2), "milieu"], [bornes(b), "fin"]);}
		else ts.push([t0 + (p.flash ? 0.1 : 0.05), "début"], [t1 - 0.05, "fin"]);
		(p.images ?? []).forEach((x) => ts.push([bornes(x), "+"]));
		if (p.trans) ts.push([t1 - 0.22, "avant ⟶"], [t1 - 0.04, "avant ⟶"]);
		if (i > 0 && PLANS2[i - 1].trans) ts.push([t0 + 0.04, "après ⟶"], [t0 + 0.22, "après ⟶"]);
		ts.sort((a, b) => a[0] - b[0]);
		let last = -9;
		for (const [t, tag] of ts) {if (t - last < 0.1) continue; last = t; L.push({n: p.n, t, tag, type: p.type});}
	});
	return L;
};
const IMAGES_TOUTES = imagesCles();
/** Images de la planche entre `de` et `jusqu'à` (s, exclu) : permet à chaque fabricant de ne rendre que ses scènes (--props='{"de":0,"jusqu":37.32}'). */
export const imagesEntre = (de = 0, jusqu = 1e9) => IMAGES_TOUTES.filter((q) => q.t >= de && q.t < jusqu);
export const N_STORY2 = IMAGES_TOUTES.length;
export const PLANS2_INFO = PLANS2.map((p, i) => ({n: p.n, t: p.t, fin: finDe(i), type: p.type, trans: !!p.trans}));
/** Une image par instant clé, étiquetée (« 1A 0,0s début grue ») ; `liste` = [[plan, temps absolu s], …] pour un essai ciblé. */
export const StoryRoiDemon2: React.FC<{liste?: [string, number][]; sans?: boolean; de?: number; jusqu?: number}> = ({liste, sans, de, jusqu}) => {
	const f = useCurrentFrame(), IMAGES = imagesEntre(de, jusqu);
	let im: ImageCle = IMAGES[Math.min(f, IMAGES.length - 1)] ?? {n: "?", t: 0, tag: "", type: ""};
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; im = {n: e[0], t: e[1], tag: "essai", type: PLANS2.find((q) => q.n === e[0])?.type ?? ""};}
	const ip = getInputProps() as {sans?: boolean};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu2(im.t)}<Voiles2 t={im.t} />
			{!(sans ?? ip.sans) && <div style={{position: "absolute", left: 0, top: 0, right: 0, padding: "10px 16px", background: "rgba(0,0,0,0.72)", color: "#ffe9a0", fontFamily: "Outfit, sans-serif", fontSize: 58, fontWeight: 900, lineHeight: 1.05}}>
				{im.n} {im.t.toFixed(1).replace(".", ",")}s {im.tag} {im.type}
			</div>}
		</AbsoluteFill>
	);
};
void [S, k01, ressortT];
