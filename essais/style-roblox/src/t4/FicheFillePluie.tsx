// Fiche de contrôle des personnages de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026).
// Entrée réduite : src/index-v16-fiche.tsx (compositions `FicheFillePluie` 1080², `FicheFillePluieGroupe` 1920 × 1080). Une section par
// dossier, TOUJOURS avec `--frames=0-<n-1>` (voir `N_SECTIONS_FP`) :
//   ../../node_modules/.bin/remotion render src/index-v16-fiche.tsx FicheFillePluie out/t4/fillePluie/fiche/<section> \
//     --sequence --image-format=jpeg --concurrency=1 --props='{"section":"<section>"}' --frames=0-<n-1>
// puis /usr/bin/python3 outils/planche_fille_pluie.py → episodes/v16-fille-pluie/fiches/*.jpg.
// Sections : `tetes` (gros plans de chaque personnage et variante : face, 3/4 g, 3/4 d, profil), `eau` (4 états × 3 instants), `poses`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {pose} from "./Poses4";
import {CHUTE_VENTRE, FILLETTE, MALO, MALO_SANS_SAC, MAMIE, MARIE, MARIEE, NAO, PAPA, POSE_PARAPLUIE_FP, PRIER, SAUVETEUR, SORA, SORA_LAVERIE, SORA_PRAIRIE, figurantPluie, soraEau, voisin, naoBrasCroises} from "./TroupeFillePluie";
import {GouttesTombent} from "./AccessoiresFillePluie";

type V3 = [number, number, number];
type Lum = "studio" | "pluie" | "doree";
const Lumieres: React.FC<{l: Lum}> = ({l}) => l === "pluie" ? (<>
	<color attach="background" args={["#7c8794"]} />
	<hemisphereLight args={["#dfe8f2", "#56606c", 1.55]} />
	<directionalLight position={[4, 14, 18]} intensity={0.75} color="#e4ecf6" />
	<directionalLight position={[-8, 6, -14]} intensity={0.3} color="#b8c8dc" />
</>) : l === "doree" ? (<>
	<color attach="background" args={["#e9c48e"]} />
	<hemisphereLight args={["#ffe9c8", "#8a6a54", 1.15]} />
	<directionalLight position={[14, 7, 16]} intensity={1.35} color="#ffcf8a" />
	<directionalLight position={[-10, 5, -12]} intensity={0.35} color="#ffb070" />
</>) : (<>
	<color attach="background" args={["#2a2c33"]} />
	<hemisphereLight args={["#fff6f0", "#d8c8c0", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type Vue = {rendu: () => React.ReactNode};
const P: React.FC<Partial<Perso4Props> & {tn: Tenue4}> = ({tn, ...o}) => <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} {...tn} expr="neutre" {...o} />;

export const ANGLES = [0, 40, -40, 90];
const grosPlan = (tn: Tenue4, lacet: number, o: Partial<Perso4Props> = {}): Vue => {const T = tn.taille ?? 1; return {rendu: () => <><Lumieres l="studio" /><Cam4 v={{de: V(0, 4.66 * T, 40), vers: V(0, 4.66 * T, 0), fov: 3.3 * T}} k={0} t={0} /><P tn={tn} lacet={lacet} {...o} /></>};};
/** Têtes : [libellé, tenue, options] — chaque personnage et variante (Sora eau 0,6 : joue et mèches d'eau ; prairie : cheveux au vent). */
export const TETES: [string, Tenue4, Partial<Perso4Props>?][] = [
	["MALO · œil 181", MALO], ["SORA · œil 185", SORA], ["SORA eau 0,6", soraEau(0.6, 1.2)], ["SORA_PRAIRIE", SORA_PRAIRIE, {t: 2.1}], ["NAO · œil 183", NAO], ["MAMIE · œil 184", MAMIE],
	["PAPA", PAPA], ["FILLETTE", FILLETTE], ["SAUVETEUR", SAUVETEUR], ["MARIÉE", MARIEE], ["MARIÉ", MARIE], ["figurantPluie(1)", figurantPluie(1), {a: POSE_PARAPLUIE_FP}], ["voisin(2)", voisin(2)],
];
// eau : 4 états × 3 instants, Sora qui prie (mains d'eau devant la poitrine), de 3/4 face ; gouttes qui tombent des mains
export const ETATS_EAU = [0, 0.3, 0.6, 0.85], INSTANTS_EAU = [0.0, 0.37, 0.81];
const eau = (k: number, t: number): Vue => ({rendu: () => {
	const tn = soraEau(k, t), a = PRIER, props = {...tn, nom: "T", pos: [0, 0, 0] as V3, lacet: 30, t: 1.3, ampl: 0, a} as Perso4Props;
	const mains = k >= 0.2 ? (k >= 0.45 ? [-1, 1] : [-1]).map((c) => new THREE.Vector3(0, 0, 0).applyMatrix4(repereMain4(props, c as 1 | -1))) : [];
	return <><Lumieres l="pluie" /><Cam4 v={{de: V(4.2, 4.3, 15.5), vers: V(0, 3.75, 0), fov: 17}} k={0} t={0} />
		<P tn={tn} lacet={30} a={a} expr="calme" />
		{mains.map((m, i) => <GouttesTombent key={i} p={[m.x, m.y - 0.35, m.z]} t={t + i * 0.3} sol={0} />)}
	</>;
}});
const vuePose = (tn: Tenue4, a: Perso4Props["a"], de: V3, vers: V3, fov: number, lacet = 0, expr: Perso4Props["expr"] = "neutre"): Vue => ({rendu: () => <><Lumieres l="studio" /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} /><P tn={tn} lacet={lacet} a={a} expr={expr} /></>});
export const ESSAIS_PRIER: Perso4Props["a"][] = [
	{brasD: [24, 4, 82, 70, 10], brasG: [24, 4, 82, 70, 10]}, {brasD: [30, 0, 100, 75, 15], brasG: [30, 0, 100, 75, 15]},
	{brasD: [36, -6, 110, 80, 20], brasG: [36, -6, 110, 80, 20]}, {brasD: [30, -14, 105, 90, 30], brasG: [30, -14, 105, 90, 30]},
	{brasD: [30, 0, 100, 75, 15], brasG: [30, 0, 100, 75, 15], epaules: [0.5, 0.05, 0.4]}, {brasD: [40, 0, 108, 80, 20], brasG: [40, 0, 108, 80, 20], epaules: [0.6, 0.08, 0.5]},
] as Perso4Props["a"][];
const SECTIONS: Record<string, Vue[]> = {
	essaiPrier: ESSAIS_PRIER.flatMap((a) => [vuePose(SORA, {...a, cou: [10, 0, 0]} as Perso4Props["a"], [0, 4.3, 16], [0, 3.8, 0], 20, 0, "calme"), vuePose(SORA, {...a, cou: [10, 0, 0]} as Perso4Props["a"], [10, 4.3, 9], [0, 3.8, 0], 20, 0, "calme")]),
	tetes: TETES.flatMap(([, tn, o]) => ANGLES.map((l) => grosPlan(tn, l, o))),
	eau: ETATS_EAU.flatMap((k) => INSTANTS_EAU.map((t) => eau(k, t))),
	poses: [
		vuePose(SORA, PRIER, [0, 4.3, 16], [0, 3.8, 0], 20, 0, "calme"), vuePose(SORA, PRIER, [9, 4.6, 13], [0, 3.8, 0], 20, 0, "calme"),
		vuePose(NAO, naoBrasCroises(0.5), [3, 3.6, 18], [0, 3.0, 0], 22, 0, "mepris"), vuePose(NAO, pose("aGenoux", 0.5), [6, 3.4, 20], [0, 1.9, 0], 22, 0, "surpris"),
		vuePose(MALO_SANS_SAC, CHUTE_VENTRE, [0, -3.5, 16], [0, 1.6, 0], 30, 0, "surpris"), vuePose(MALO_SANS_SAC, CHUTE_VENTRE, [12, -2, 9], [0, 1.6, 0], 30, 0, "determine"),
		vuePose(SORA_LAVERIE, undefined, [5, 4.0, 18], [0, 3.6, 0], 22, 0, "sourire"), vuePose(MALO, undefined, [-8, 4.2, -16], [0, 3.4, 0], 24, 0),
	],
};
export const ORDRE_FP = ["tetes", "eau", "poses"];
const TOUTES = ORDRE_FP.flatMap((s) => SECTIONS[s]);
export const N_FICHE_FP = TOUTES.length;
export const N_SECTIONS_FP = Object.fromEntries(ORDRE_FP.map((s) => [s, SECTIONS[s].length]));
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
const Rendu: React.FC<{v: Vue; w: number; h: number}> = ({v, w, h}) => (
	<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={w} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{v.rendu()}</Prets></ThreeCanvas>
	</AbsoluteFill>
);
export const FicheFillePluie: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {section?: string};
	const liste = ip.section ? SECTIONS[ip.section] : TOUTES;
	return <Rendu v={liste[Math.min(f, liste.length - 1)]} w={1080} h={1080} />;
};

// ---------------------------------------------------------------- groupe en pied, même échelle, deux lumières (image 0 pluie, 1 dorée)
const REPOS = {brasD: [0, 0], brasG: [0, 0]} as Perso4Props["a"];
export const GROUPE: [string, Tenue4, Perso4Props["a"]?, Perso4Props["expr"]?][] = [
	["Malo", MALO], ["Malo sans sac", MALO_SANS_SAC], ["Sora", SORA, PRIER, "calme"], ["Sora eau 0,6", soraEau(0.6, 0.8), PRIER, "triste"], ["Sora laverie", SORA_LAVERIE], ["Nao", NAO, naoBrasCroises(0.5), "mepris"],
	["Mamie", MAMIE], ["Papa", PAPA], ["Fillette", FILLETTE], ["Sauveteur", SAUVETEUR], ["Passant", figurantPluie(1), POSE_PARAPLUIE_FP], ["Mariée", MARIEE], ["Marié", MARIE],
];
const ESP = 4.6;
/** Une moitié du groupe (`moitie` 0 = les 7 premiers, 1 = les 6 suivants), même échelle. */
const vueGroupe = (l: Lum, moitie: 0 | 1): Vue => ({rendu: () => {const liste = moitie ? GROUPE.slice(7) : GROUPE.slice(0, 7); return <><Lumieres l={l} /><Cam4 v={{de: V(0, 3.2, 76), vers: V(0, 2.9, 0), fov: 15}} k={0} t={0} />
	{liste.map(([, tn, a, e], i) => <P key={i} tn={tn} lacet={l === "doree" ? 20 : 0} pos={[(i - 3) * ESP, 0, 0]} a={a ?? REPOS} expr={e ?? "sourire"} />)}
</>;}});
const VUES_GROUPE = [vueGroupe("pluie", 0), vueGroupe("pluie", 1), vueGroupe("doree", 0), vueGroupe("doree", 1)];
export const N_GROUPE_FP = VUES_GROUPE.length;
export const FicheFillePluieGroupe: React.FC = () => {const f = useCurrentFrame(); return <Rendu v={VUES_GROUPE[Math.min(f, VUES_GROUPE.length - 1)]} w={1920} h={1080} />;};
