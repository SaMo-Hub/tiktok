// Contrôle des décors et objets de « Le cadeau vide » (a34-a36, 18/12/2026) : une image par vue, cadrages proches des futurs plans,
// personnages de TroupeCadeauVide posés pour l'échelle. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestCadeauVide out/t4/cadeau-vide/decors --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_cadeau_vide.py decors → out/t4/cadeau-vide/decor-1.jpg, decor-2.jpg, objets.jpg ;
// `--props='{"nom":"…"}'` ou `{"vue":{…}}` pour une seule vue.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {CV, ECL_CV} from "./LieuxCadeauVide";
import {ANSELME_VIEUX, GASPARD, MERE_SAM, PIA, SAM, adoCeremonie, anselmeSuie, bonhommeSuie, figurantHiver, gaspardFeu, piaEtoile} from "./TroupeCadeauVide";
import {BonhommeSuie} from "./AccessoiresCadeauVide";
import {Bocal, BoiteRuban, Etiquette, FilPouvoir, Lettre, PORTE_BOITE, SuieTombe, posBoite} from "./ObjetsCadeauVide";
import {pose} from "./Poses4";

type NomCV = "cvPlace" | "cvRue" | "cvAtelier";
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; boite?: {ruban?: "vert" | "bleu" | "or" | "blanc"; ouvert?: number; fondGrave?: boolean; fondLumiere?: number; s?: number}};
export type VueCV = {nom: string; lieu: NomCV; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	/** objets en plus, en coordonnées locales du lieu ; `main(i, cote)` = paume de l'acteur i (cote −1 = droite), locale */ extra?: (t: number, main: (i: number, cote: 1 | -1) => V3) => React.ReactNode};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, a, expr, ...extra});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const H = CV.place.horloge, AT = CV.atelier;
const SUIE = anselmeSuie(1.3), SUIE_TEND = {brasD: [95, 18, 10, 0] as [number, number, number, number], brasG: [6, 8] as [number, number]};

export const VUES_CV: VueCV[] = [
	// ---- 1. la place, nuit du 24
	{nom: "place-large", lieu: "cvPlace", de: [2, 10, 52], vers: [6, 13, -20], fov: 52, props: {heure: 21, foule: 60}, acteurs: [A(SAM, [1.5, 0, 12], 0, BRAS), A(PIA, [-1.2, 0, 12.4], 5, BRAS), A(GASPARD, [3.8, 0, 11.6], -10, BRAS)], sujet: [1.5, 4.7, 12], rayon: 4},
	{nom: "place-horloge", lieu: "cvPlace", de: [14, 17, -10], vers: [H[0], H[1], H[2]], fov: 28, props: {heure: 23.833}, ecl: ECL_CV.placeProche, sujet: [H[0], H[1], H[2]], rayon: 3},
	{nom: "place-horloge-minuit", lieu: "cvPlace", de: [24, 5, -2], vers: [H[0], H[1] - 3, H[2]], fov: 40, props: {heure: 24}, ecl: ECL_CV.minuit, sujet: [H[0], H[1], H[2]], rayon: 3},
	{nom: "place-cheminees-suie", lieu: "cvPlace", de: [-26, 34, 52], vers: [12, 8, -12], fov: 52, props: {heure: 22, suie: 1, foule: 30}, sujet: [0, 5, 0], rayon: 6},
	{nom: "place-cheminees-blanches", lieu: "cvPlace", de: [-26, 34, 52], vers: [12, 8, -12], fov: 52, props: {heure: 21, suie: 0}, sujet: [0, 5, 0], rayon: 6},
	{nom: "place-pied-sapin", lieu: "cvPlace", de: [1.4, 5.6, 22], vers: [0, 5.6, 8], fov: 42, flou: 1.5, props: {heure: 21, foule: 60}, ecl: ECL_CV.placeProche,
		acteurs: [A(SAM, [0.2, 0, 11.8], 4, PORTE_BOITE, "choque", {boite: {ruban: "blanc", ouvert: 1, s: 0.8}}), A(PIA, [-3.0, 0, 12.4], 20, BRAS, "triste"), A(GASPARD, [3.4, 0, 11.6], -25, BRAS, "moqueur")], sujet: [0.2, 4.7, 11.8], rayon: 3.5},
	{nom: "place-porte-atelier", lieu: "cvPlace", de: [27, 4.6, -26.5], vers: [17.5, 3.2, -33.5], fov: 46, props: {heure: 23, porteLueur: 1}, ecl: ECL_CV.placeProche, acteurs: [A(SAM, [21.0, 0, -30.0], 235, BRAS, "surpris")], sujet: [21.0, 4.7, -30.0], rayon: 3},
	{nom: "place-suie", lieu: "cvPlace", de: [10, 5.5, 34], vers: [-1, 7, 12], fov: 48, props: {heure: 22, suie: 1, foule: 30}, acteurs: [A(SUIE, [0, 0, 12], 12, SUIE_TEND), A(GASPARD, [-2.4, 0, 20], 160, {brasD: [40, 30, 30], brasG: [40, 30, 30]}, "peur")],
		sujet: [0, 7.5, 12], rayon: 5, extra: (t, main) => <>{[[-6.5, 0, 9], [5.5, 0, 10]].map((p, i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 4)} p={p as V3} ry={[0.6, -0.5][i]} t={t + i} bras={0.5} />)}
			<FilPouvoir de={[-2.4, 4.0, 19.6]} vers={main(0, -1)} k={1} t={t} couleur="bleu" /></>},
	// ---- 2. la rue étroite (poursuite) : on court vers la tour (−z), la caméra devant
	{nom: "rue-poursuite", lieu: "cvRue", de: [0.6, 4.4, -2], vers: [0, 4.8, 16], fov: 46, flou: 1, props: {heure: 23, suie: 1}, acteurs: [A(SAM, [0.4, 0, 8], 180, pose("courir", 0.3), "peur")], sujet: [0.4, 4.7, 8], rayon: 3,
		extra: (t) => <>{[[-2.4, 0, 15], [2.6, 0, 18.5]].map((p, i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 7)} p={p as V3} ry={Math.PI} t={t + i} bras={0.7} penche={10} />)}</>},
	{nom: "rue-tour", lieu: "cvRue", de: [-1.2, 3.4, 31], vers: [0, 12, -96], fov: 40, props: {heure: 23}, acteurs: [A(GASPARD, [0.5, 0, 19], 10, pose("courir", 0.8), "peur")], sujet: [0.5, 4.7, 19], rayon: 3},
	{nom: "rue-plongee", lieu: "cvRue", de: [0, 26, 22], vers: [0, 0, 6], fov: 44, props: {heure: 23, suie: 0.6}, acteurs: [A(SAM, [-0.6, 0, 8], 180, pose("courir", 0.1))], sujet: [-0.6, 4.7, 8], rayon: 3},
	// ---- 3. l'atelier sous le cadran
	{nom: "atelier-large", lieu: "cvAtelier", de: [5.4, 7.6, 8.2], vers: [-2.2, 5.0, -5.5], fov: 62, acteurs: [A(SAM, [-0.6, 0, 5.4], 125, BRAS, "surpris")], sujet: [-0.6, 4.7, 5.4], rayon: 3},
	{nom: "atelier-entree", lieu: "cvAtelier", de: [-1.5, 5.4, -2.5], vers: [3.4, 4.2, 7.5], fov: 50, props: {porteOuverte: 1}, acteurs: [A(SAM, [3.4, 0, 7.0], 200, BRAS, "surpris")], sujet: [3.4, 4.7, 7.0], rayon: 3},
	{nom: "atelier-etabli", lieu: "cvAtelier", de: [2.6, 5.8, 7.0], vers: [0.4, 3.9, 0.4], fov: 42, flou: 2, acteurs: [A(SAM, [0.6, 0, -0.5], 10, {brasD: [40, 10, 40], brasG: [40, 10, 40]}, "triste")], sujet: [0.6, 4.7, -0.5], rayon: 3},
	{nom: "atelier-porte-suie", lieu: "cvAtelier", de: [0.6, 2.4, 3.6], vers: [3.4, 1.0, 8.9], fov: 52, props: {porteOuverte: 0, suiePorte: 1}, sujet: [3.4, 1, 8.5], rayon: 3},
	{nom: "atelier-rouages", lieu: "cvAtelier", de: [1.4, 3.6, 5.5], vers: [-0.5, 10.5, -4.5], fov: 62, sujet: [0, 9, -4], rayon: 3},
	// ---- 4. objets en gros plan
	{nom: "boite-vide-gp", lieu: "cvPlace", de: [0.4, 8.2, 16.6], vers: [0.2, 3.0, 12.4], fov: 32, flou: 4, props: {heure: 21}, ecl: ECL_CV.placeProche, acteurs: [A(SAM, [0.2, 0, 12], 0, PORTE_BOITE, "choque", {boite: {ruban: "blanc", ouvert: 1, fondGrave: true, s: 0.8}})], sujet: [0.2, 4.7, 12], rayon: 3},
	{nom: "boite-fond-grave", lieu: "cvAtelier", de: [-2.5, 2.9, 7.0], vers: [-2.5, 0.1, 6.0], fov: 34, flou: 6, extra: (t) => <BoiteRuban p={[-2.5, 0, 6.0]} s={0.9} ouvert={1} ruban="blanc" fondGrave t={t} />, sujet: [-2.5, 0.3, 6.0], rayon: 2},
	{nom: "boite-fond-lumiere", lieu: "cvAtelier", de: [-2.5, 3.1, 7.3], vers: [-2.5, 0.1, 6.0], fov: 36, flou: 5, extra: (t) => <BoiteRuban p={[-2.5, 0, 6.0]} s={0.9} ouvert={1} ruban="blanc" fondGrave fondLumiere={1} t={t} />, sujet: [-2.5, 0.5, 6.0], rayon: 2},
	{nom: "boites-rubans", lieu: "cvPlace", de: [0, 5.8, 22.6], vers: [0, 0.6, 13.6], fov: 34, flou: 3, props: {heure: 21, cadeaux: false}, ecl: ECL_CV.placeProche,
		extra: (t) => <>{(["vert", "bleu", "or", "blanc"] as const).map((r, i) => <BoiteRuban key={r} p={[-0.9 + (i % 2) * 1.8, 0, 12.6 + Math.floor(i / 2) * 1.9]} ry={(i - 1.5) * 8} s={0.8} ruban={r} t={t} />)}</>, sujet: [0, 0.8, 13.2], rayon: 2},
	{nom: "lettre-gp", lieu: "cvAtelier", de: [0.7, 5.5, 2.7], vers: [0.7, 2.79, 1.5], fov: 44, flou: 6, sujet: [0.7, 2.8, 1.5], rayon: 2},
	{nom: "etiquette-gp", lieu: "cvAtelier", de: [-2.5, 1.5, 8.6], vers: [-2.5, 0.42, 6.4], fov: 40, flou: 6, extra: (t) => <><BoiteRuban p={[-2.5, 0, 6.0]} s={0.6} ruban="blanc" t={t} /><Etiquette p={[-2.5, 0.36, 6.42]} rx={-12} s={0.9} /></>, sujet: [-2.5, 0.4, 6.4], rayon: 2},
	{nom: "bocal", lieu: "cvPlace", de: [1.3, 5.2, 18.8], vers: [0.7, 4.0, 14.6], fov: 30, flou: 4, props: {heure: 23}, ecl: ECL_CV.placeProche, extra: (t) => <Bocal p={[0.7, 3.3, 14.6]} t={t} s={1.1} />, sujet: [0.7, 3.9, 14.6], rayon: 2},
	{nom: "fils-pouvoirs", lieu: "cvPlace", de: [0.5, 7.4, 28.5], vers: [0, 6.2, 13], fov: 50, props: {heure: 22, suie: 1}, acteurs: [A(SUIE, [0, 0, 11], 10, SUIE_TEND), A(adoCeremonie(0), [-5, 0, 17.5], 160, {brasD: [30, 30, 20], brasG: [30, 30, 20]}, "peur"), A(adoCeremonie(2), [-1.6, 0, 19.5], 175, BRAS, "horreur"), A(GASPARD, [2.6, 0, 18], 200, BRAS, "peur")],
		sujet: [-1, 5, 15], rayon: 6, extra: (t, main) => <>
			<FilPouvoir de={[-5, 3.9, 17.1]} vers={main(0, -1)} k={1} t={t} couleur="vert" graine={1} />
			<FilPouvoir de={[-1.6, 3.9, 19.1]} vers={main(0, -1)} k={0.7} t={t} couleur="or" graine={2} arc={2.2} />
			<FilPouvoir de={[2.6, 4.0, 17.6]} vers={main(0, -1)} k={1} fin={0.3} t={t} couleur="bleu" graine={3} arc={0.8} /></>},
	{nom: "suie-tombe", lieu: "cvAtelier", de: [3.0, 6.0, 8.2], vers: [-0.6, 6.0, -1], fov: 54, acteurs: [A(anselmeSuie(1.3, {fumee: 0.4}), [-0.6, 0, -1.5], 20, {brasD: [10, 20], brasG: [10, 20]})], sujet: [-0.6, 7, -1.5], rayon: 4,
		extra: (t) => <SuieTombe p={[-0.6, 0, -1.5]} t={t} r={3.2} h={9} n={700} />},
	{nom: "anselme-vieux", lieu: "cvAtelier", de: [2.6, 4.6, 6.4], vers: [-0.3, 4.2, -0.5], fov: 34, flou: 3, acteurs: [A(ANSELME_VIEUX, [-0.4, 0, -0.6], 25, {brasD: [10, 10], brasG: [40, 10, 30]}, "triste")], sujet: [-0.4, 4.6, -0.6], rayon: 3},
	{nom: "mere-pelle", lieu: "cvPlace", de: [-3, 4.8, 26], vers: [-1.4, 3.4, 14], fov: 38, flou: 2, props: {heure: 24}, ecl: ECL_CV.minuit, acteurs: [A(MERE_SAM, [-2, 0, 14], 20, {brasD: [14, 10, 10], brasG: [6, 8]}, "surpris")],
		extra: (t) => <BoiteRuban p={[0.4, 0, 15.4]} ry={-20} s={0.8} ruban="or" t={t} />, sujet: [-2, 4.7, 14], rayon: 3},
	{nom: "bonnet-feu", lieu: "cvPlace", de: [-0.9, 6.0, 25], vers: [-0.9, 5.4, 13], fov: 38, flou: 3, props: {heure: 21}, ecl: ECL_CV.placeProche, acteurs: [A(gaspardFeu(0.9), [1.2, 0, 12.5], -15, {brasG: [110, 40, 60], brasD: [6, 8]}, "choque"), A(piaEtoile(1.3), [-2.6, 0, 13.6], 25, BRAS, "surpris")], sujet: [1.0, 4.9, 12.5], rayon: 3},
];

const Scene: React.FC<{v: VueCV}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = LIEUX[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="nuit" {...(v.ecl ?? L.ecl)} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{v.extra && <group position={O}>{v.extra(t, (i, cote) => {const a = v.acteurs![i], m = new THREE.Vector3().setFromMatrixPosition(repereMain4({nom: "A" + i, pos: w(a.pos), lacet: a.lacet, t, ampl: 0, ...a.tenue, a: a.a}, cote)); return [m.x - O[0], m.y - O[1], m.z - O[2]];})}</group>}
			{pret && v.acteurs?.map((a, i) => {
				const pp = {nom: "A" + i, pos: w(a.pos), lacet: a.lacet, t, ampl: 0, ...a.tenue, a: a.a};
				const b = a.boite ? posBoite(pp, a.boite.s ?? 0.9) : null;
				return (<React.Fragment key={i}>
					<Perso4 {...pp} ouverts expr={a.expr ?? "neutre"} />
					{b && <BoiteRuban p={b.p} ry={b.ry} s={a.boite!.s ?? 0.9} ouvert={a.boite!.ouvert ?? 0} ruban={a.boite!.ruban ?? "blanc"} fondGrave={a.boite!.fondGrave} fondLumiere={a.boite!.fondLumiere} t={t} />}
				</React.Fragment>);
			})}
		</>
	);
};
export const N_TEST_CV = VUES_CV.length;
export const NOMS_VUES_CV = VUES_CV.map((v) => v.nom);
export const TestCadeauVide: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueCV>; nom?: string};
	const base = ip.nom ? VUES_CV.find((v) => v.nom === ip.nom)! : VUES_CV[Math.min(f, VUES_CV.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
void figurantHiver;
