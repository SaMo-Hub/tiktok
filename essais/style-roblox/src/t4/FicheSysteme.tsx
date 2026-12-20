// Grande fiche du « Système » (Anime Cube, série 4, 20/12/2026) : tous les nouveaux personnages, Milo comme étalon d'échelle.
// Images (P personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 trois gros plans par personnage (expressions) ; puis les extras (`EXTRAS` : écrans au-dessus des têtes, gestes du script).
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx FicheSysteme out/t4/systeme/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_systeme.py fiche → out/t4/systeme/fiche.jpg (+ fiche-visages.jpg, extras.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {MILO} from "./Troupe4";
import {BAO, NOA, SERAPHIN, TROUPE_SYSTEME, TenueSys, baoTartine, correcteur, eleveSys, noaDeuxDoigts, noaTartine, seraphinEpee} from "./TroupeSysteme";
import {EcranTete, posEcran} from "./AccessoiresSysteme";
import type {Expr} from "./Visage4";

export const FICHE_SYS: [string, string, TenueSys][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_SYSTEME];
const P = FICHE_SYS.length, LACETS = [0, 40, 90, 180];
const EXPR3: Record<string, Expr[]> = {Milo: ["neutre", "colere", "surpris"], Noa: ["neutre", "determine", "surpris"], Bao: ["sourire", "triste", "peur"],
	"Séraphin": ["mepris", "colere", "peur"], "Élève 1": ["sourire", "moqueur", "surpris"], "Élève 2": ["neutre", "rire" as Expr, "surpris"], "Élève 3": ["moqueur", "neutre", "choque"]} as Record<string, Expr[]>;
const exprFiche = (nom: string): Expr[] => EXPR3[nom] ?? (["neutre", "neutre", "neutre"] as Expr[]);
const I_TETES = P * 4, I_EXPR = P * 8, I_EXTRA = P * 11;
const estMasque = (nom: string) => nom.startsWith("Correcteur");
const Studio: React.FC<{fond?: string}> = ({fond = "#2a2d36"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode, fond?: string) => (<><Studio fond={fond} /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
type Extra = {nom: string; f: () => React.ReactElement};
const pp = (tenue: TenueSys, o: Partial<Perso4Props> = {}): Perso4Props => ({nom: "X", pos: [0, 0, 0], lacet: 0, t: t0, ampl: 0, ouverts: true, ...tenue, ...o} as Perso4Props);
const NUIT = "#0c1220";
const EXTRAS: Extra[] = [
	// les quatre écrans au-dessus des têtes, côte à côte : élève (bleu), Séraphin (or), Noa (ERREUR rouge), Correcteur (curseur)
	{nom: "ecrans-alignes", f: () => studio({de: [0, 6.2, 46], vers: [0, 4.4, 0], fov: 24}, <>
		{([[-6.6, eleveSys(3), "ÉLÈVE", "NIV. 14", "bleu"], [-2.2, seraphinEpee(), "ÉPÉISTE · RANG S", "NIV. 99", "or"], [2.2, NOA, "ERREUR", "", "rouge"], [6.6, correcteur(t0), "", "", "curseur"]] as [number, TenueSys, string, string, "bleu"][]).map(([x, tn, l1, l2, e], i) => (
			<group key={i}><Perso4 {...pp(tn, {nom: "E" + i, pos: [x, 0, 0], expr: i === 2 ? "triste" : "neutre"})} /><EcranTete p={posEcran([x, 0, 0], tn.taille ?? 1)} l1={l1} l2={l2} etat={e} t={t0 + i * 0.37} /></group>))}
	</>, NUIT)},
	// Noa sous son écran rouge, gros plan (l'image choc de la partie 1)
	{nom: "noa-erreur-gp", f: () => studio({de: [1.5, 5.6, 17], vers: [0, 5.3, 0], fov: 24}, <><Perso4 {...pp(NOA, {expr: "neutre", lacet: 8})} /><EcranTete p={posEcran([0, 0, 0])} l1="ERREUR" etat="rouge" t={t0 + 0.2} /></>, NUIT)},
	{nom: "noa-erreur-gp2", f: () => studio({de: [1.5, 5.6, 17], vers: [0, 5.3, 0], fov: 24}, <><Perso4 {...pp(NOA, {expr: "triste", lacet: 8})} /><EcranTete p={posEcran([0, 0, 0])} l1="ERREUR" etat="rouge" t={t0 + 1.07} /></>, NUIT)},
	// Séraphin, écran doré qui clignote rouge une image (l'indice)
	{nom: "seraphin-ecran-rouge", f: () => studio({de: [-1.5, 6.0, 18], vers: [0, 5.6, 0], fov: 24}, <><Perso4 {...pp(SERAPHIN, {expr: "peur", lacet: -10})} /><EcranTete p={posEcran([0, 0, 0], 1.06)} l1="ERREUR" etat="rouge" t={t0 + 0.5} /></>, NUIT)},
	// Séraphin épée levée (ligne 31) ; Noa qui bloque la lame entre deux doigts, tartine dans l'autre main (lignes 34-36)
	{nom: "seraphin-epee-levee", f: () => studio({de: [3, 4.4, 40], vers: [0, 4.4, 0], fov: 15}, <Perso4 {...pp(seraphinEpee(80), {expr: "colere", lacet: -15, a: {brasD: [160, 12, 20], brasG: [20, 30, 40]}})} />)},
	{nom: "noa-deux-doigts", f: () => studio({de: [6, 5.0, 30], vers: [0, 4.6, 0], fov: 16}, <Perso4 {...pp(noaDeuxDoigts(2), {expr: "neutre", lacet: 20, a: {brasD: [150, -10, 20], brasG: [40, 20, 60]}})} />)},
	// Noa mange une tartine (lignes 13-19) ; Bao la bouche pleine
	{nom: "noa-tartine", f: () => studio({de: [2, 4.8, 22], vers: [0, 4.5, 0], fov: 18}, <Perso4 {...pp(noaTartine(1), {expr: "neutre", lacet: 12, a: {brasG: [100, 20, 100], brasD: [8, 8]}})} />)},
	{nom: "bao-tartine", f: () => studio({de: [-2, 4.8, 22], vers: [0, 4.5, 0], fov: 18}, <Perso4 {...pp(baoTartine(2), {expr: "sourire", lacet: -12, a: {brasD: [100, -20, 100], brasG: [8, 8]}})} />)},
	// Bao écran bleu « SOIGNEUR · NIV. 6 », Correcteur de profil (fente) et de près
	{nom: "bao-ecran", f: () => studio({de: [-1, 5.8, 18], vers: [0, 5.4, 0], fov: 24}, <><Perso4 {...pp(BAO, {expr: "sourire"})} /><EcranTete p={posEcran([0, 0, 0])} l1="SOIGNEUR" l2="NIV. 6" etat="bleu" t={t0} /></>, NUIT)},
	{nom: "correcteur-gp", f: () => studio({de: [3, 6.2, 14], vers: [0, 5.6, 0], fov: 26}, <><Perso4 {...pp(correcteur(t0), {lacet: 10})} /><EcranTete p={posEcran([0, 0, 0], 1.12)} l1="" etat="curseur" t={t0} /></>, NUIT)},
	{nom: "correcteur-fendu", f: () => studio({de: [-2, 6.2, 14], vers: [0, 5.6, 0], fov: 26}, <Perso4 {...pp(correcteur(t0, {fendu: true}), {lacet: -10})} />, NUIT)},
];
export const NOMS_EXTRAS_SYS = EXTRAS.map((e) => e.nom);
export const N_FICHE_SYS = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, i = k >> 2, [, , tenue] = FICHE_SYS[i], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = pied ? {de: [0, 2.95 * T, 70] as V3, vers: [0, 2.95 * T, 0] as V3, fov: 5.6 * T} : {de: [0, 4.42 * T, 40] as V3, vers: [0, 4.42 * T, 0] as V3, fov: 3.4 * T};
		return studio(v, <Perso4 {...pp(tenue, {nom: "T", lacet, expr: "neutre"})} />);
	}
	const j = f - I_EXPR, i = Math.floor(j / 3), [nom, , tenue] = FICHE_SYS[i], T = tenue.taille ?? 1;
	if (estMasque(nom)) {
		const e = j % 3;
		return studio({de: e === 2 ? [26, 4.42 * T, 30] : [0, 4.42 * T, 40], vers: [0, 4.42 * T, 0], fov: (e === 2 ? 5 : 3.6) * T}, <Perso4 {...pp(e === 1 ? correcteur(t0, {rouge: true}) : tenue, {nom: "E"})} />);
	}
	const e = exprFiche(nom)[j % 3];
	return studio({de: [4 * T, 4.42 * T, 39.8], vers: [0, 4.42 * T, 0], fov: 3.1 * T}, <Perso4 {...pp(tenue, {nom: "E", expr: e})} />);
};

export const FicheSysteme: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_SYS - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null;
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
		</AbsoluteFill>
	);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
