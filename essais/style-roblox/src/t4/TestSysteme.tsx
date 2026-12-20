// Vues 9:16 des décors du « Système » (20/12/2026), proches des plans de la partie 1, avec quelques personnages et leurs écrans.
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx TestSysteme out/t4/systeme/decors --sequence --image-format=jpeg --concurrency=1
// Une vue seule : remotion still src/index-a37.tsx TestSysteme x.jpg --props='{"nom":"cour-ouverture"}'
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX_SYS, SYS} from "./LieuxSysteme";
import {BAO, NOA, SERAPHIN, TenueSys, correcteur, eleveSys} from "./TroupeSysteme";
import {EcranTete, EtatEcran, posEcran} from "./AccessoiresSysteme";
import {pose} from "./Poses4";
import type {Expr} from "./Visage4";

type Lieu = keyof typeof LIEUX_SYS;
type Acteur = {tenue: TenueSys; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Expr; ecran?: [string, string, EtatEcran]};
const A = (tenue: TenueSys, pos: V3, lacet: number, ecran?: [string, string, EtatEcran], expr: Expr = "neutre", a?: Perso4Props["a"]): Acteur => ({tenue, pos, lacet, ecran, expr, a});
const CLASSES: [string, string][] = [["MAGE", "NIV. 21"], ["ARCHÈRE", "NIV. 17"], ["GUERRIER", "NIV. 32"], ["SOIGNEUSE", "NIV. 12"], ["VOLEUR", "NIV. 9"], ["INVOCATEUR", "NIV. 26"], ["CHEVALIER", "NIV. 40"], ["ALCHIMISTE", "NIV. 15"]];
/** Foule d'élèves autour de (cx, cz), de dos à la caméra (+z), écrans bleus. */
const foule = (cx: number, cz: number, n: number, seed = 0): Acteur[] => Array.from({length: n}, (_, i) => {
	const a = (i / n) * Math.PI * 1.6 + 0.8 + seed, r = 4.2 + (i % 3) * 1.4, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.8 + 1.5;
	const [c1, c2] = CLASSES[(i + seed) % CLASSES.length];
	return A(eleveSys(i + seed), [x, 0, z], 180 + (Math.atan2(cx - x, cz - z) * 180) / Math.PI - 180, [c1, c2, "bleu"], i % 2 ? "moqueur" : "neutre");
});
type Vue = {nom: string; lieu: Lieu; de: V3; vers: V3; fov?: number; flou?: number; acteurs?: Acteur[]; sujet?: V3; rayon?: number; props?: Record<string, unknown>};
const C = SYS.cantine, ASSIS = pose("assis", 0.4);
export const VUES_SYS: Vue[] = [
	["cour-ouverture", "sysCour", [0.5, 6.4, 19], [0, 6.0, 5], 46, [A(NOA, [0, 0, 6], 0, ["ERREUR", "", "rouge"], "neutre"), ...foule(0, 6, 9)], [0, 4.7, 6], 4],
	["cour-large", "sysCour", [0, 15, 36], [0, 6, -12], 56, foule(0, 2, 8, 3), [0, 4.7, 2], 8],
	["cour-entree", "sysCour", [4, 3, 0], [0, 10, -27], 58, [], [0, 4.7, -20], 6],
	["cour-charrette", "sysCour", [6, 5.5, 16], [16, 3.2, 6], 46, [A(eleveSys(5), SYS.cour.boulanger, -90, ["BOULANGER", "NIV. 12", "bleu"], "sourire")], [17.9, 4.7, 6], 4],
	["cour-pigeons", "sysCour", [-3.5, 3.0, 20], [-8, 1.2, 12], 44, [A(NOA, [-6, 0, 14.5], 200, ["ERREUR", "", "rouge"], "neutre")], [-6, 4.7, 14.5], 3],
	["couloir", "sysCouloir", [1.2, 4.6, 26], [0, 4.2, 4], 50, [A(SERAPHIN, [0, 0, 8], 0, ["ÉPÉISTE · RANG S", "NIV. 99", "or"], "mepris"), A(eleveSys(1), [-2.4, 0, 12], 30, ["MAGE", "NIV. 21", "bleu"], "moqueur"), A(eleveSys(2), [2.6, 0, 13], -30, ["GUERRIER", "NIV. 32", "bleu"], "moqueur")], [0, 4.9, 8], 3],
	["couloir-fond", "sysCouloir", [-2.5, 5, -10], [2, 4, 20], 55, [], [0, 4.7, 4], 6],
	["cantine-large", "sysCantine", [13, 8, 12], [-2, 2.4, -2], 58, [A({...NOA}, C.noa, 90, undefined, "neutre", ASSIS), A(BAO, C.bao, -90, undefined, "sourire", ASSIS)], [0, 3.5, 1.5], 5],
	["cantine-table", "sysCantine", [5.4, 4.4, 8.5], [0, 3.6, 1.5], 42, [A(NOA, C.noa, 90, ["ERREUR", "", "rouge"], "neutre", ASSIS), A(BAO, C.bao, -90, ["SOIGNEUR", "NIV. 6", "bleu"], "sourire", ASSIS)], [0, 3.6, 1.5], 3],
	["cantine-comptoir", "sysCantine", [3, 4.5, 2], [0, 4, -12], 54, [], [0, 4.7, -9], 5],
	["chambre", "sysChambre", [4.6, 4.6, 4.2], [-2.6, 2.2, -2.2], 60, [], [-3.9, 2.4, -2], 4],
	["chambre-reveil", "sysChambre", [-0.6, 2.8, -1.6], [-1.4, 2.05, -3.9], 36, [], [-1.4, 2.05, -3.9], 2],
	["blanc-rangee", "sysBlanc", [0, 4.8, 30], [0, 4.6, 0], 40, [-8, -4, 0, 4, 8].map((x, i) => A(correcteur(i * 0.3), [x, 0, 0], 0, ["", "", "curseur"])), [0, 5, 0], 10],
	["blanc-masque", "sysBlanc", [1.2, 5.6, 8], [0, 5.3, 0], 30, [A(correcteur(0.2), [0, 0, 0], 0)], [0, 5.3, 0], 2],
].map(([nom, lieu, de, vers, fov, acteurs, sujet, rayon]) => ({nom, lieu, de, vers, fov, acteurs, sujet, rayon} as Vue));
export const N_TEST_SYS = VUES_SYS.length;

const Scene: React.FC<{v: Vue; t: number}> = ({v, t}) => {
	const pret = usePret4(), L = LIEUX_SYS[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const sujet = v.sujet ?? v.vers;
	return (<>
		<Cam4 v={{de: V(...w(v.de)), vers: V(...w(v.vers)), fov: v.fov ?? 45}} k={0} t={t} />
		<Eclairage4 amb="jour" {...L.ecl} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={v.rayon ?? 3} flou={v.flou ?? 1} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><L.Comp t={t} {...(v.props ?? {})} /></group>
		{pret && (v.acteurs ?? []).map((a, i) => (<group key={i}>
			<Perso4 nom={"A" + i} {...(a.tenue as Perso4Props)} pos={w(a.pos)} lacet={a.lacet} t={t + i * 0.37} ampl={0} expr={a.expr} a={a.a} />
			{a.ecran && <EcranTete p={w(posEcran(a.pos, a.tenue.taille ?? 1))} l1={a.ecran[0]} l2={a.ecran[1]} etat={a.ecran[2]} t={t + i * 0.41} />}
		</group>))}
	</>);
};
export const TestSysteme: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string};
	const v = ip.nom ? VUES_SYS.find((q) => q.nom === ip.nom) ?? VUES_SYS[0] : VUES_SYS[Math.min(f, VUES_SYS.length - 1)];
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={v} t={1.3} /></ThreeCanvas>
	</AbsoluteFill>);
};
