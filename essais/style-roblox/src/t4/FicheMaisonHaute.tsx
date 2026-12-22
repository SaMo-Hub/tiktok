// Fiche de contrôle des personnages et des objets de « La maison la plus haute » (v19, ville-absurde, 22/12/2026).
// Entrée réduite : src/index-v19-fiche.tsx (compositions `FicheMaisonHaute` 1080², `FicheMaisonHauteGroupe` 1920 × 1080). Une section par dossier,
// TOUJOURS avec `--frames=0-<n-1>` (voir `N_SECTIONS_MH`) :
//   ../../node_modules/.bin/remotion render src/index-v19-fiche.tsx FicheMaisonHaute episodes/v19-maison-haute-p1/fiches/brut-<section> \
//     --sequence --image-format=jpeg --concurrency=1 --props='{"section":"<section>"}' --frames=0-<n-1>
// puis /usr/bin/python3 outils/planche_maison_haute.py → episodes/v19-maison-haute-p1/fiches/*.jpg.
// Sections : leo, sami, vigile, milliardaire (angles + expressions), figurants (4 enfants + 4 habitants), corps (bustes), objets.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {BALAYEUSE, ENFANTS_RICHES, ENFANT_BALCON, HABITANTS_BAS, LEO_BAS, MERE_BALCON, MILLIARDAIRE, MILLIARDAIRE_COUPE, PERSOS_MH, SAMI, VIEUX_BIDON, VIGILE, poseCoucou} from "./TroupeMaisonHaute";
import {visage} from "./Visage4";
import {LEO} from "./TroupeVille";
import {CleOr, EcranGeant, EtatEcran} from "./AccessoiresMaisonHaute";
import {CabineAscenseur, EchelleCassee} from "../../../../bibliotheque/three/objets/ObjetsHauteur";
import {Dinosaure} from "../../../../bibliotheque/three/objets/Dinosaure";

const Studio: React.FC<{fond?: string}> = ({fond = "#2a2c33"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8c8c0", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type Vue = {nom: string; rendu: () => React.ReactNode};
const P: React.FC<Partial<Perso4Props> & {tn: Tenue4}> = ({tn, ...o}) => <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} {...tn} expr="neutre" {...o} />;

export const ANGLES = [0, 40, -40, 90];
export const ANGLES_SAMI = [0, 40, -40, 90, 180, 140];
const grosPlan = (tn: Tenue4, lacet: number, expr: Perso4Props["expr"] = "neutre", a?: Perso4Props["a"], fov = 3.1): Vue => {const T = tn.taille ?? 1; return {nom: "gp", rendu: () => <><Studio /><Cam4 v={{de: V(0, 4.66 * T, 40), vers: V(0, 4.66 * T, 0), fov: fov * T}} k={0} t={0} /><P tn={tn} lacet={lacet} expr={expr} a={a} /></>};};
const buste = (tn: Tenue4, lacet: number): Vue => {const T = tn.taille ?? 1; return {nom: "bu", rendu: () => <><Studio /><Cam4 v={{de: V(0, 3.4 * T, 30), vers: V(0, 3.3 * T, 0), fov: 12 * T}} k={0} t={0} /><P tn={tn} lacet={lacet} /></>};};
const objet = (el: React.ReactNode, de: V3, vers: V3, fov = 30, fond?: string): Vue => ({nom: "objet", rendu: () => <><Studio fond={fond} /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} />{el}</>});
const main = (): Vue => ({nom: "main", rendu: () => {
	const tn = {...LEO_BAS, objetD: <CleOr cadre="main" />}, a = {brasD: [22, 8, 52, 10]} as Perso4Props["a"];
	const props = {...tn, nom: "T", pos: [0, 0, 0] as V3, lacet: 25, t: 1.3, a} as Perso4Props;
	const c = new THREE.Vector3(0, 0, 0).applyMatrix4(repereMain4(props, -1));
	return <><Studio /><Cam4 v={{de: V(c.x + 2.2, c.y + 1.6, c.z + 9), vers: V(c.x, c.y - 0.2, c.z), fov: 28}} k={0} t={0} /><P tn={tn} lacet={25} a={a} expr="surpris" /></>;}});
const montre = (): Vue => ({nom: "montre", rendu: () => {
	const a = {brasG: [60, 10, 90, 0]} as Perso4Props["a"], props = {...SAMI, nom: "T", pos: [0, 0, 0] as V3, lacet: -25, t: 1.3, a} as Perso4Props;
	const c = new THREE.Vector3(0, 0, 0).applyMatrix4(repereMain4(props, 1));
	return <><Studio /><Cam4 v={{de: V(c.x + 11, c.y + 2, c.z + 6.5), vers: V(c.x, c.y, c.z), fov: 24}} k={0} t={0} /><P tn={SAMI} lacet={-25} a={a} expr="sourire" /></>;}});
const coupe = (): Vue => ({nom: "coupe", rendu: () => {
	const tn = MILLIARDAIRE_COUPE(0.8), a = {brasD: [26, 14, 62, 10]} as Perso4Props["a"];
	return <><Studio /><Cam4 v={{de: V(3, 4.3, 14), vers: V(0, 3.2, 0), fov: 22}} k={0} t={0} /><P tn={tn} lacet={25} a={a} expr="sourire" /></>;}});

const PRIS = PERSOS_MH.map(([, tn, ex]) => [tn, ex] as const);
const sectionPerso = (i: number, angles: number[]): Vue[] => {const [tn, ex] = PRIS[i]; return [...angles.map((l) => grosPlan(tn, l)),
	...ex.map(([, e]) => grosPlan(tn, 0, e as Perso4Props["expr"], e === "joie" && i === 1 ? poseCoucou(0.2) : undefined, e === "joie" && i === 1 ? 9 : 3.1))];};
const SECTIONS: Record<string, Vue[]> = {
	leo: sectionPerso(0, ANGLES), sami: sectionPerso(1, ANGLES_SAMI), vigile: sectionPerso(2, ANGLES), milliardaire: sectionPerso(3, ANGLES),
	figurants: [...ENFANTS_RICHES.map((t) => grosPlan(t, 40)), ...HABITANTS_BAS.slice(0, 4).map((t) => grosPlan(t, 40))],
	corps: [buste(LEO_BAS, 40), buste(SAMI, 40), buste(VIGILE, 40), buste(MILLIARDAIRE, 40), buste(ENFANTS_RICHES[0], 40), buste(ENFANTS_RICHES[1], 40), buste(HABITANTS_BAS[1], 40), buste(SAMI, 150)],
	test: [objet(<EcranGeant etat="visage" />, [0, 4.2, 30], [0, 4.1, 0], 28, "#14161c")],
	testh: [{h: "boucles", s: SAMI}, {h: "fonduTexture", s: SAMI}, {h: "courtNet", s: SAMI}, {h: "raieMilieu", s: MILLIARDAIRE}, {h: "courtNet", s: MILLIARDAIRE}, {h: "fonduTexture", s: MILLIARDAIRE}].map(({h, s}) => grosPlan({...s, coiffure: h as Tenue4["coiffure"]}, 40)),
	objets: [main(), montre(), coupe(),
		objet(<group rotation={[0, 0.5, 0]}><CleOr cadre="objet" /></group>, [0, 0.2, 6.5], [0, 0.2, 0], 40),
		objet(<group rotation={[0, 0.5, 0]}><CleOr cadre="sol" p={[0, 0, 0]} /></group>, [0, 3.6, 3.2], [0, 0, -0.2], 44),
		objet(<Dinosaure t={0.3} />, [0, 2.6, 16], [0, 1.5, 0], 30), objet(<Dinosaure t={0.35} course={1} ry={0.5} />, [-5, 3.2, 15], [0, 1.4, 0], 32), objet(<Dinosaure t={0.55} course={1} ry={Math.PI * 0.5} />, [10, 2.5, 7], [0, 1.4, 0], 36),
		objet(<EchelleCassee h={7} incline={0} />, [3, 3.6, 17], [0, 3.4, 0], 30),
		objet(<><CabineAscenseur ouvert={0} /><P tn={VIGILE} pos={[0, 0.3, 9]} /><P tn={LEO_BAS} pos={[-4, 0.3, 9]} /></>, [8, 4.5, 34], [0, 3.6, 0], 24),
		objet(<><CabineAscenseur ouvert={1} /><P tn={VIGILE} pos={[0, 0.3, 9]} /></>, [6, 4.5, 34], [0, 3.6, 0], 24),
		...(["eteint", "allume", "visage", "alerte"] as EtatEcran[]).map((e) => objet(<EcranGeant etat={e} t={0.1} />, [0, 4.2, 30], [0, 4.1, 0], 28, "#14161c"))],
};
export const ORDRE = ["leo", "sami", "vigile", "milliardaire", "figurants", "corps", "objets", "test", "testh"];
const TOUTES = ORDRE.flatMap((s) => SECTIONS[s]);
export const N_FICHE_MH = TOUTES.length;
export const N_SECTIONS_MH = Object.fromEntries(ORDRE.map((s) => [s, SECTIONS[s].length]));
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
const Rendu: React.FC<{v: Vue; w: number; h: number}> = ({v, w, h}) => (
	<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={w} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{v.rendu()}</Prets></ThreeCanvas>
	</AbsoluteFill>
);
export const FicheMaisonHaute: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {section?: string};
	const liste = ip.section ? SECTIONS[ip.section] : TOUTES;
	return <Rendu v={liste[Math.min(f, liste.length - 1)]} w={1080} h={1080} />;
};

// ---------------------------------------------------------------- groupes en pied, même échelle
// groupe 1 : Léo, Sami + son dinosaure, le vigile devant la cabine, le milliardaire, quatre enfants riches
const REPOS = {brasD: [0, 0], brasG: [0, 0]} as Perso4Props["a"];
const ESP1 = 5.4, X1 = (i: number, n: number) => (i - (n - 1) / 2) * ESP1;
const G1: [Tenue4, Perso4Props["a"]?][] = [[LEO_BAS], [SAMI, poseCoucou(0.2)], [VIGILE], [MILLIARDAIRE_COUPE(0.8) as Tenue4, {brasD: [26, 14, 62, 10]} as Perso4Props["a"]], ...ENFANTS_RICHES.map((e) => [e] as [Tenue4])];
const G1N = G1.length + 1;   // + le dinosaure (inséré après Sami)
const VUE_G1: Vue = {nom: "groupe", rendu: () => {
	const xs = G1.map((_, i) => X1(i + (i >= 2 ? 1 : 0), G1N));
	return <><Studio /><Cam4 v={{de: V(0, 3.4, 146), vers: V(0, 3.0, 0), fov: 14}} k={0} t={0} />
		{G1.map(([tn, a], i) => <P key={i} tn={tn} lacet={0} pos={[xs[i], 0, i === 2 ? 4 : 0]} a={a ?? REPOS} expr="sourire" />)}
		<Dinosaure p={[X1(2, G1N), 0, 0]} t={0.4} ry={-0.2} />
		<CabineAscenseur ouvert={0.8} p={[xs[2], 0, -6]} />
	</>;}};
const FIG_N = [BALAYEUSE, VIEUX_BIDON, MERE_BALCON, ENFANT_BALCON];
const LISTE_G2 = [...HABITANTS_BAS, ...FIG_N];
const VUE_G2: Vue = {nom: "groupe", rendu: () => <><Studio /><Cam4 v={{de: V(0, 3.4, 152), vers: V(0, 3.0, 0), fov: 14}} k={0} t={0} />
	{LISTE_G2.map((tn, i) => <P key={i} tn={tn} lacet={0} pos={[(i - (LISTE_G2.length - 1) / 2) * 4.9, 0, 0]} a={REPOS} expr="sourire" />)}</>};
const VUES_GROUPE = [VUE_G1, VUE_G2];
export const N_GROUPE_MH = VUES_GROUPE.length;
export const FicheMaisonHauteGroupe: React.FC = () => {const f = useCurrentFrame(); return <Rendu v={VUES_GROUPE[Math.min(f, VUES_GROUPE.length - 1)]} w={1920} h={1080} />;};
