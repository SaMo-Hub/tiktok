// Banc d'essai de l'animation t4 (a22 v6, 16/12/2026) : les 6 lancers d'Anim4 (feu, eau, terre, foudre, lumière, air), chacun
// à gauche, à côté de l'extrait de « The Black Orb » correspondant à droite (public/anim-ref/, recalé par
// `python3 outils/anim_refs.py` pour que l'impact tombe au même instant : 1,2 s), puis la couche « vivant » sur six
// personnages (deux plans de trois). Rendu : `remotion render src/index.ts TestAnim out/t4/anim/lancers.mp4 --concurrency=1`
// (~5 min) ; planche : `python3 outils/planche_anim.py out/t4/anim/lancers.mp4 out/t4/anim/lancers-vs-ref.jpg`.
// `--props='{"seul":"feu"}'` = un seul numéro (rendre avec --frames=0-89).
import React from "react";
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {BASTIEN, COME, ELIO, MILO, NAIA, ZEPHINE, figurant} from "./Troupe4";
import {Air5, Anneau5, Eau5, Eclats5, Etincelles5, Feu5, Foudre5, Lumiere5, Poussiere5, Terre5} from "./FX5";
import {Element, Humeur, LANCERS, SECOUSSE, VIF} from "./Anim4";
import {PersoVif4, propsVif} from "./PersoVif4";

export const W_ANIM = 1440, H_ANIM = 1280, IMPACT_ANIM = 1.2;
const D_LANCER = 90, D_VIVANT = 120;
const FIG = figurant(73, {maison: "village"});
type NumLancer = {id: Element; tenue: Tenue4; nom: string; variante?: string; expr: Perso4Props["expr"]};
const LANCERS_BANC: NumLancer[] = [
	{id: "feu", tenue: COME, nom: "Côme", expr: [[0, "determine"], [IMPACT_ANIM - 0.05, "colere"]]},
	{id: "eau", tenue: NAIA, nom: "Naïa", expr: [[0, "calme"], [IMPACT_ANIM - 0.2, "determine"]]},
	{id: "terre", tenue: BASTIEN, nom: "Bastien", expr: [[0, "determine"], [IMPACT_ANIM - 0.3, "colere"]]},
	{id: "foudre", tenue: ZEPHINE, nom: "Zéphine", expr: [[0, "determine"], [IMPACT_ANIM - 0.05, "colere"]]},
	{id: "lumiere", tenue: MILO, nom: "Milo", expr: [[0, "calme"], [IMPACT_ANIM, "sourire"]]},
	{id: "air", tenue: ELIO, nom: "Élio", expr: [[0, "determine"], [IMPACT_ANIM - 0.05, "colere"]]},
];
type Pose6 = {tenue: Tenue4; nom: string; humeur: Humeur};
const VIVANTS: Pose6[][] = [
	[{tenue: COME, nom: "Côme", humeur: "fier"}, {tenue: NAIA, nom: "Naïa", humeur: "calme"}, {tenue: BASTIEN, nom: "Bastien", humeur: "las"}],
	[{tenue: ZEPHINE, nom: "Zéphine", humeur: "nerveux"}, {tenue: MILO, nom: "Milo", humeur: "attentif"}, {tenue: FIG, nom: "figurant", humeur: "joyeux"}],
];
type Seg = {type: "lancer"; n: NumLancer; d: number} | {type: "vivant"; i: number; d: number};
const SEGS: Seg[] = [...LANCERS_BANC.map((n) => ({type: "lancer" as const, n, d: D_LANCER})), {type: "vivant", i: 0, d: D_VIVANT}, {type: "vivant", i: 1, d: D_VIVANT}];
export const N_IMAGES_ANIM = SEGS.reduce((s, x) => s + x.d, 0);

const L = LIEUX.village, O = L.O;
const w = (p: V3): THREE.Vector3 => new THREE.Vector3(p[0] + O[0], p[1] + O[1], p[2] + O[2]);
const POS: V3 = [-2.0, 0, 22], LACET = 62;
const DIR: V3 = [Math.sin(THREE.MathUtils.degToRad(LACET)), 0, Math.cos(THREE.MathUtils.degToRad(LACET))];
const devant = (d: number, y = 0): V3 => [POS[0] + DIR[0] * d, y, POS[2] + DIR[2] * d];

const SceneLancer: React.FC<{n: NumLancer; t: number}> = ({n, t}) => {
	const pret = usePret4(), u = t - IMPACT_ANIM, Lx = LANCERS[n.id];
	const a = Lx.f(u, {variante: n.variante});
	const p = propsVif({nom: "banc-" + n.id, ...n.tenue, pos: w(POS), lacet: LACET, t, ampl: 0.35, expr: n.expr, a, ouverts: false, humeur: "calme", vif: 0.5, parties: VIF.souffle});
	const main = new THREE.Vector3(0, -0.15, 0.4).applyMatrix4(repereMain4(p, -1));
	const pm: V3 = [main.x - O[0], main.y - O[1], main.z - O[2]];
	const sec = u > 0 ? SECOUSSE[n.id] * 0.35 * Math.exp(-u * 6) : 0;
	const k = t / (D_LANCER / 30);
	const vue = {de: w([-0.4, 4.6, 37]), a: w([-0.9, 4.5, 35]), vers: w([-1.0, 3.5, 22]), fov: 40, secousse: sec};
	let fx: React.ReactNode = null;
	if (n.id === "feu") fx = <>{u > -0.32 && u < 0.05 && <Feu5 p={pm} age={u + 0.32} dur={0.4} forme="colonne" s={0.09} lumiere={20} />}
		<Feu5 p={devant(3.8)} age={u} dur={1.6} forme="nappe" s={0.7} /><Etincelles5 p={devant(2.6, 3.5)} age={u} n={18} /><Anneau5 p={devant(2.2, 3.4)} age={u} rayon={3} vertical c="#ffe0a0" /></>;
	if (n.id === "eau") fx = <Eau5 p={devant(3.6)} age={u + 0.18} dur={1.8} forme="colonne" s={0.5} />;
	if (n.id === "terre") fx = <><Terre5 p={devant(3.6)} age={u + 0.04} dur={1.7} taille={1.2} n={6} /><Poussiere5 p={devant(3.6)} age={u} rayon={2.6} n={8} taille={0.6} c="#a89478" /><Eclats5 p={devant(3.4, 0.6)} age={u} n={12} vitesse={8} taille={0.3} /></>;
	if (n.id === "foudre") fx = <><Foudre5 p={[POS[0], 3.4, POS[2]]} age={u} dur={1.7} forme="sphere" r={1.8} lumiere={160} /><Foudre5 p={devant(2.4)} age={u + 0.02} dur={0.6} forme="eclair" h={10} lumiere={120} seed={3} /></>;
	if (n.id === "lumiere") fx = <Lumiere5 p={[pm[0], pm[1] + 0.35, pm[2]]} age={u} dur={1.8} forme="etoile" s={0.34} lumiere={18} />;
	if (n.id === "air") fx = <Air5 p={devant(4.2)} age={u + 0.04} dur={1.7} h={9} />;
	return <>
		<Cam4 v={vue} k={k} t={t} />
		<Eclairage4 amb="jour" {...L.ecl} cible={[POS[0] + O[0], 4.2, POS[2] + O[2]]} sujets={[w([POS[0], 4.6, POS[2]])]} rayon={3} flou={0} net={w([POS[0], 4.6, POS[2]])} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && <><PersoVif4 {...p} vif={0} /><group position={O}>{fx}</group></>}
	</>;
};
const SceneVivant: React.FC<{i: number; t: number}> = ({i, t}) => {
	const pret = usePret4(), k = t / (D_VIVANT / 30);
	const vue = {de: w([-2.2, 4.8, 40]), a: w([1.6, 4.6, 38.5]), vers: w([0, 3.9, 22]), fov: 40};
	return <>
		<Cam4 v={vue} k={k} t={t} />
		<Eclairage4 amb="jour" {...L.ecl} cible={[O[0], 4.2, 22 + O[2]]} sujets={[w([0, 4.6, 22])]} rayon={6} flou={0} net={w([0, 4.6, 22])} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && VIVANTS[i].map((q, j) => <PersoVif4 key={j} nom={"viv-" + q.nom} {...q.tenue} pos={w([(j - 1) * 3.3, 0, 22 + (j === 1 ? -0.6 : 0)])} lacet={(1 - j) * 10} t={t} ampl={0.35}
			expr={q.humeur === "fier" ? "mepris" : q.humeur === "las" ? "vide" : q.humeur === "joyeux" ? "joie" : q.humeur === "nerveux" ? "peur" : q.humeur === "attentif" ? "determine" : "calme"} humeur={q.humeur} />)}
	</>;
};
const Etiquette: React.FC<{texte: string; sous?: string; x: number}> = ({texte, sous, x}) => (
	<div style={{position: "absolute", left: x + 24, top: 22, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "7px #000", paintOrder: "stroke fill"}}>
		<div style={{fontSize: 52}}>{texte}</div>{sous && <div style={{fontSize: 34, marginTop: 4}}>{sous}</div>}
	</div>
);
const phase = (u: number, antic: number) => u < -antic ? "départ" : u < -0.09 ? "anticipation" : u < 0 ? "action" : u < 0.16 ? "IMPACT" : "suivi, tenue";
export const TestAnim: React.FC<{seul?: Element}> = ({seul}) => {
	const f = useCurrentFrame();
	const segs = seul ? SEGS.filter((s) => s.type === "lancer" && s.n.id === seul) : SEGS;
	let i = 0, f0 = 0;
	while (i < segs.length - 1 && f >= f0 + segs[i].d) {f0 += segs[i].d; i++;}
	const s = segs[i], t = (f - f0) / 30;
	const ref = s.type === "lancer" ? s.n.id : "vivant";
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<div style={{position: "absolute", left: 0, top: 0, width: 720, height: 1280}}>
				<ThreeCanvas width={720} height={1280} shadows dpr={1} gl={{antialias: false}}>
					{s.type === "lancer" ? <SceneLancer key={s.n.id} n={s.n} t={t} /> : <SceneVivant key={"v" + s.i} i={s.i} t={t} />}
				</ThreeCanvas>
			</div>
			<div style={{position: "absolute", left: 720, top: 0, width: 720, height: 1280}}>
				<Sequence from={f0} durationInFrames={s.d} layout="none"><OffthreadVideo src={staticFile(`anim-ref/${ref}.mp4`)} startFrom={s.type === "vivant" && s.i === 1 ? 0 : 0} muted style={{width: 720, height: 1280}} /></Sequence>
			</div>
			{s.type === "lancer"
				? <><Etiquette x={0} texte={`${s.n.id} — ${s.n.nom}`} sous={phase(t - IMPACT_ANIM, LANCERS[s.n.id].antic)} /><Etiquette x={720} texte="référence" sous={`impact à ${IMPACT_ANIM} s`} /></>
				: <><Etiquette x={0} texte="vivant" sous={VIVANTS[s.i].map((q) => `${q.nom} : ${q.humeur}`).join(" · ")} /><Etiquette x={720} texte="référence" sous="debout, il écoute" /></>}
			{s.type === "lancer" && Math.abs(t - IMPACT_ANIM) < 0.017 && <div style={{position: "absolute", inset: 0, border: "10px solid #ff3030"}} />}
		</AbsoluteFill>
	);
};
