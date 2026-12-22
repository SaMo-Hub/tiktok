// Fiche de contrôle des personnages, de l'effet d'effacement et des objets de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026).
// Entrée réduite : src/index-v18-fiche.tsx (compositions `FicheJourNuit` 1080², `FicheJourNuitGroupe` 1920 × 1080). Une section par dossier,
// TOUJOURS avec `--frames=0-<n-1>` (voir `N_SECTIONS_JN`) :
//   ../../node_modules/.bin/remotion render src/index-v18-fiche.tsx FicheJourNuit episodes/v18-jour-nuit-p1/fiches/brut-<section> \
//     --sequence --image-format=jpeg --concurrency=1 --props='{"section":"<section>"}' --frames=0-<n-1>
// puis /usr/bin/python3 outils/planche_jour_nuit.py → episodes/v18-jour-nuit-p1/fiches/*.jpg.
// Sections : gp (6 têtes × 4 angles), expr (garçon 7 + Lila 5), effacement (5 « part » + 5 « vient »), objets (étoile en main et seule, miche × 3, caillou).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {BOULANGER, BOULANGER_JEUNE, EXPR_GARCON, EXPR_LILA, GARCON, GROS_PLANS_JN, HOMME_NUIT, LILA, POSE_ETOILE, POSE_VOUTE, VIEILLE, figurantJour, figurantNuitJN, lilaEtoile} from "./TroupeJourNuit";
import {EtoilePapier, Miche, Caillou} from "../../../../bibliotheque/three/objets/ObjetsBoulangerie";
import {EFFACE_DUREE, EFFACE_VIE, Effacement, effaceK} from "../../../../bibliotheque/three/effets/Effacement";

const Studio: React.FC<{fond?: string}> = ({fond = "#2a2c33"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8c8c0", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type Vue = {nom: string; rendu: () => React.ReactNode};
const P: React.FC<Partial<Perso4Props> & {tn: Tenue4}> = ({tn, ...o}) => <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} {...tn} expr="neutre" {...o} />;

export const ANGLES = [0, 40, -40, 90];
const grosPlan = (tn: Tenue4, lacet: number, expr: Perso4Props["expr"] = "neutre", a?: Perso4Props["a"]): Vue => {const T = tn.taille ?? 1; return {nom: "gp", rendu: () => <><Studio /><Cam4 v={{de: V(0, 4.66 * T, 40), vers: V(0, 4.66 * T, 0), fov: 3.1 * T}} k={0} t={0} /><P tn={tn} lacet={lacet} expr={expr} a={a} /></>};};
const POSE_GP = (_tn: Tenue4) => undefined;   // gros plans : debout (la voûte décentre la tête)

const effV = (tn: Tenue4, sens: "part" | "vient", age: number, c: string): Vue => {const T = tn.taille ?? 1, h = 5.3 * T, tot = EFFACE_DUREE + EFFACE_VIE;
	const k = sens === "part" ? effaceK(age) : effaceK(age - EFFACE_VIE);
	return {nom: "eff", rendu: () => <><Studio fond="#171a26" /><Cam4 v={{de: V(0, 3.0, 24), vers: V(0, 2.75, 0), fov: 19}} k={0} t={0} />
		<P tn={tn} lacet={20} efface={{k, sens, y0: 0, h}} /><Effacement age={Math.min(age, tot)} sens={sens} c={c} h={h} n={18} graine={3} /></>};};
const objet = (el: React.ReactNode, de: V3, vers: V3, fov = 30): Vue => ({nom: "objet", rendu: () => <><Studio /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} />{el}</>});
const main = (): Vue => ({nom: "main", rendu: () => {
	const tn = lilaEtoile({s: 2}), props = {...tn, nom: "T", pos: [0, 0, 0] as V3, lacet: 25, t: 1.3, a: POSE_ETOILE} as Perso4Props;
	const c = new THREE.Vector3(0, 0, 0).applyMatrix4(repereMain4(props, -1));
	return <><Studio /><Cam4 v={{de: V(c.x + 1.5, c.y + 1.2, c.z + 9), vers: V(c.x, c.y + 0.6, c.z), fov: 26}} k={0} t={0} /><P tn={tn} lacet={25} a={POSE_ETOILE} expr="malice" /></>;}});

const SECTIONS: Record<string, Vue[]> = {
	gp: GROS_PLANS_JN.flatMap(([, tn, ex]) => ANGLES.map((l) => grosPlan(tn, l, ex as Perso4Props["expr"], POSE_GP(tn)))),
	expr: [...EXPR_GARCON.map(([, e]) => grosPlan(GARCON, 0, e as Perso4Props["expr"])), ...EXPR_LILA.map(([, e]) => grosPlan(LILA, 0, e as Perso4Props["expr"]))],
	effacement: [...[0, 0.25, 0.5, 0.75, 1].map((f) => effV(GARCON, "part", f * EFFACE_DUREE, "#ffd878")),
		...[0, 0.25, 0.5, 0.75, 1].map((f) => effV(HOMME_NUIT, "vient", EFFACE_VIE + f * EFFACE_DUREE, "#a8c4ff"))],
	objets: [main(),
		objet(<group rotation={[0, 0.5, 0]}><EtoilePapier s={3} /></group>, [0, 0.6, 6], [0, 0, 0], 28),
		objet(<group rotation={[0.9, 0.3, 0]}><EtoilePapier s={3} /></group>, [0, 0.6, 6], [0, 0, 0], 28),
		objet(<Miche s={1.6} />, [0, 6.2, 7], [0, 0.55, 0], 28),
		objet(<Miche s={1.6} entame={0.5} />, [1.8, 5.8, 7.2], [0.1, 0.5, 0.3], 30),
		objet(<Miche s={1.6} entame={1} />, [3.0, 6.0, 7], [0.2, 0.4, 0.5], 32),
		objet(<Caillou s={3} />, [0, 1.2, 4], [0, 0.4, 0], 30)],
};
export const ORDRE = ["gp", "expr", "effacement", "objets"];
const TOUTES = ORDRE.flatMap((s) => SECTIONS[s]);
export const N_FICHE_JN = TOUTES.length;
export const N_SECTIONS_JN = Object.fromEntries(ORDRE.map((s) => [s, SECTIONS[s].length]));
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
const Rendu: React.FC<{v: Vue; w: number; h: number}> = ({v, w, h}) => (
	<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={w} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{v.rendu()}</Prets></ThreeCanvas>
	</AbsoluteFill>
);
export const FicheJourNuit: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {section?: string};
	const liste = ip.section ? SECTIONS[ip.section] : TOUTES;
	return <Rendu v={liste[Math.min(f, liste.length - 1)]} w={1080} h={1080} />;
};

// ---------------------------------------------------------------- groupe en pied, même échelle
const PRINC: Tenue4[] = [GARCON, LILA, BOULANGER, BOULANGER_JEUNE, VIEILLE, HOMME_NUIT];
const IDS = [1, 2, 3, 4, 5, 6, 7, 8], FIG_J = IDS.map((i) => figurantJour(i)), FIG_N = IDS.map((i) => figurantNuitJN(i));
const groupe = (liste: [Tenue4, Perso4Props["a"]?][], dist: number, esp: number): Vue => ({nom: "groupe", rendu: () => <><Studio /><Cam4 v={{de: V(0, 3.2, dist), vers: V(0, 2.9, 0), fov: 14}} k={0} t={0} />
	{liste.map(([tn, a], i) => <P key={i} tn={tn} lacet={0} pos={[(i - (liste.length - 1) / 2) * esp, 0, 0]} a={a} expr="sourire" />)}</>});
const VUES_GROUPE = [groupe(PRINC.map((t) => [t, t === BOULANGER ? POSE_VOUTE : undefined] as [Tenue4, Perso4Props["a"]?]), 62, 3.6),
	groupe([...FIG_J, ...FIG_N].map((t) => [t, undefined] as [Tenue4, Perso4Props["a"]?]), 118, 2.75)];
export const N_GROUPE_JN = VUES_GROUPE.length;
export const FicheJourNuitGroupe: React.FC = () => {const f = useCurrentFrame(); return <Rendu v={VUES_GROUPE[Math.min(f, VUES_GROUPE.length - 1)]} w={1920} h={1080} />;};
