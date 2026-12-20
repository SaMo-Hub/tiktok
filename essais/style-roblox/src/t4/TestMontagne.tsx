// Contrôle du décor « La montagne de cadeaux » (ville-absurde, 07, 17/12/2026) : une image par vue, cadrages proches des plans
// du script (chaines/ville-absurde/scripts/07-montagne-cadeaux.md). Coordonnées en repère LOCAL du lieu (ajoutées à MONT.O).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestMontagne out/t4/montagne/decor --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_montagne.py → out/t4/montagne/decor-*.jpg ; `--props='{"nom":"…"}'` ou `{"vue":{…}}`.
// Fiche d'hiver : composition `FicheHiver` (même commande, sortie out/t4/montagne/troupe) → outils/planche_hiver.py.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MONT, LieuMontagne, MONT, PropsMontagne} from "./LieuMontagne";
import {CHAMBRE, CUISINE, FOUR, TUNNEL, ptTunnel, repereTunnel} from "./MontagneDedans";
import {PaquetSeul} from "./PaquetsCadeaux";
import {LEO_HIVER, MAIRE_CASQUE, MAIRE_HIVER, TROUPE_HIVER, figurantHiver, papiHiver} from "./TroupeHiver";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; regard?: [number, number]; objetD?: React.ReactNode; cou?: [number, number, number]};
export type VueMont = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsMontagne>; acteurs?: Acteur[]; sujet?: V3; rayon?: number; source?: Eclairage4Props["source"]};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, a, expr, ...extra});
const W = (o: V3): V3 => [o[0] + MONT.O[0], o[1] + MONT.O[1], o[2] + MONT.O[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const PORTE = {brasD: [62, -14, 38] as [number, number, number], brasG: [62, -14, 38] as [number, number, number]};
const tient = (g: number) => <PaquetSeul p={[0.55, -0.55, 0.35]} w={1.3} h={0.9} d={1.0} graine={g} />;
// repères dans le passage et la cavité
const CAV = TUNNEL.cavite, BOITE: V3 = [CAV[0], CAV[1] + TUNNEL.socle, CAV[2]];
const RYB = (() => {const R = repereTunnel(1); return Math.atan2(R.dir.x, R.dir.z) + Math.PI;})();
/** Point du couvercle (coordonnées de la toile 1700 × 1200) → coordonnées du lieu, à `h` au-dessus du couvercle. */
const couv = (cx: number, cy: number, h = 0): V3 => {
	const x = (cx / 1700 - 0.5) * 1.62, z = (cy / 1200 - 0.5) * 1.14, c = Math.cos(RYB), s = Math.sin(RYB);
	return [BOITE[0] + x * c + z * s, BOITE[1] + 0.9 + h, BOITE[2] - x * s + z * c];
};
const lac = (u: number, d = 0) => repereTunnel(u).lacet + d;
const PEL = MONT.pelleteuseMaire, TOIT: V3 = (() => {const a = (150 * Math.PI) / 180, x = -0.85 * 1.7, z = 0.75 * 1.7; return [PEL[0] + x * Math.cos(a) + z * Math.sin(a), 8.15, PEL[2] - x * Math.sin(a) + z * Math.cos(a)];})();
const lampe = (u: number): Eclairage4Props["source"] => ({p: W(ptTunnel(u, 0, 4.6)), c: "#ffd8a8", i: 26, portee: 14});

export const VUES_MONT: VueMont[] = [
	// 1 : la ville sous la neige, la montagne plus haute que l'église
	{nom: "1-ville", de: [-26, 70, 300], vers: [-14, 36, 0], fov: 46, ecl: ECL_MONT.jour},
	// 2 : la file des habitants emmitouflés, chacun tire son paquet
	{nom: "2-file", de: [-6, 5.0, 106], vers: [-19, 3.6, 84], fov: 42, flou: 2, ecl: ECL_MONT.jourProche, sujet: [-17, 4.6, 92], rayon: 4,
		acteurs: [0, 1, 2, 3, 4, 5].map((i) => A(figurantHiver(i * 5 + 2, {genre: i % 2 ? "fille" : "garcon"}), [-21 + (i % 2) * 2.2, 0, 72 + i * 4.3], 25 - (i % 3) * 8, PORTE, i % 3 ? "sourire" : "neutre", {objetD: tient(i + 1)}))},
	// 3a : le four en or du boulanger
	{nom: "3a-four-or", de: add(FOUR.O, [-5.5, 6.4, 12.5]), vers: add(FOUR.O, [3.0, 3.4, -1.5]), fov: 50, flou: 1, ecl: ECL_MONT.interieur, lieu: {zone: "four"}},
	// 3c : la cuisine pleine de planchas
	{nom: "3c-planchas", de: add(CUISINE.O, [1.5, 6.6, 9.2]), vers: add(CUISINE.O, [-0.5, 2.6, -2.5]), fov: 62, ecl: ECL_MONT.interieur, lieu: {zone: "cuisine"}},
	// 4 : la montagne en coupe, un point lumineux tout en bas
	{nom: "4-coupe", de: [0, 40, 172], vers: [0, 30, 0], fov: 52, ecl: ECL_MONT.jour, lieu: {coupe: true}},
	// 5 : la chambre de Léo, gommes partout, Kevin sur l'oreiller, pull XXXL
	{nom: "5-chambre", de: add(CHAMBRE.O, [3.2, 6.2, 8.8]), vers: add(CHAMBRE.O, [-2.0, 2.6, -3]), fov: 60, ecl: ECL_MONT.interieur, lieu: {zone: "chambre"}},
	{nom: "5b-kevin", de: add(CHAMBRE.O, [-5.2, 3.35, -2.4]), vers: add(CHAMBRE.O, [-6.4, 2.75, -5.0]), fov: 34, flou: 4, ecl: ECL_MONT.interieur, lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-6.5, 2.8, -5])},
	// 6a : la rue de la boulangerie avalée, l'enseigne seule dépasse
	{nom: "6a-boulangerie", de: [138, 19, 4], vers: [74, 24, -14], fov: 50, ecl: ECL_MONT.jour},
	// 6b : la maison de Léo, des paquets contre la fenêtre
	{nom: "6b-maison-leo", de: [-58, 10, 40], vers: [-90, 6, 17], fov: 46, ecl: ECL_MONT.jour},
	// 7 : le maire en casque doré sur sa pelleteuse, onze autres derrière
	{nom: "7-pelleteuses", de: [-36.5, 11.5, 79.5], vers: [-28, 11, 52], fov: 46, flou: 1.5, ecl: ECL_MONT.jourProche, sujet: add(TOIT, [0, 4.6, 0]), rayon: 3.5,
		acteurs: [A(MAIRE_CASQUE, TOIT, -18, {brasD: [150, 20, 20], brasG: [10, 10]}, "determine")]},
	// 8 : papi dans l'entrée (la cuisine de la maison), bonnet, lampe frontale, regard déterminé
	{nom: "8-papi", de: add(CUISINE.O, [2.4, 4.9, 8.6]), vers: add(CUISINE.O, [0.6, 4.6, 3.0]), fov: 34, flou: 4, ecl: ECL_MONT.interieur, lieu: {zone: "cuisine"}, sujet: add(CUISINE.O, [0.6, 4.6, 3.0]), rayon: 2.6,
		acteurs: [A(papiHiver(1, 0), add(CUISINE.O, [0.6, 0, 3.0]), 18, {brasD: [8, 6], brasG: [8, 8]}, "determine")]},
	// 9 : derrière le sapin, papi écarte trois paquets : le passage
	{nom: "9-passage", de: [-9, 6.5, 86], vers: [0.3, 3.4, 70.5], fov: 46, flou: 1.5, ecl: ECL_MONT.jourProche, lieu: {passage: 0.75}, sujet: [-1, 4.4, 74], rayon: 3.5,
		acteurs: [A(papiHiver(1, 0), [-1.6, 0, 74.2], 150, {brasD: [70, -30, 20], brasG: [20, 10]}, "determine"), A(LEO_HIVER, [2.8, 0, 76.8], 205, BRAS, "surpris")]},
	// 10 : le passage éclairé par la lampe de papi, rubans qui pendent
	{nom: "10-tunnel", de: W(ptTunnel(0.395, 0.8, 4.4)), vers: W(ptTunnel(0.3, -0.2, 3.8)), fov: 52, flou: 2, ecl: ECL_MONT.tunnel, lieu: {zone: "tunnel"}, sujet: W(ptTunnel(0.315, 0, 4.6)), rayon: 3,
		acteurs: [A(papiHiver(1, 60), W(ptTunnel(0.315, -0.5, 0.25)), lac(0.315, 15), BRAS, "determine"), A(LEO_HIVER, W(ptTunnel(0.29, 1.5, 0.25)), lac(0.29, -12), BRAS, "surpris")]},
	// 11 : les étiquettes datées (1960), papiers jaunis
	{nom: "11-etiquette-1960", de: W(ptTunnel(0.425, -0.6, 4.4)), vers: W(ptTunnel(0.45, 2.4, 4.3)), fov: 40, flou: 3, ecl: ECL_MONT.tunnel, lieu: {zone: "tunnel"}, sujet: W(ptTunnel(0.45, 2.4, 4.3)), source: lampe(0.42)},
	{nom: "11b-etiquette-1930", de: W(ptTunnel(0.625, -0.6, 4.4)), vers: W(ptTunnel(0.65, 2.4, 4.3)), fov: 40, flou: 3, ecl: ECL_MONT.tunnel, lieu: {zone: "tunnel"}, sujet: W(ptTunnel(0.65, 2.4, 4.3)), source: lampe(0.62)},
	// 12 : le plafond tremble, des paquets tombent
	{nom: "12-plafond", de: W(ptTunnel(0.735, 0.6, 3.0)), vers: W(ptTunnel(0.64, 0, 6.5)), fov: 58, ecl: ECL_MONT.tunnel, lieu: {zone: "tunnel", tremble: 1}, sujet: W(ptTunnel(0.665, 0, 4.6)), rayon: 3,
		acteurs: [A(papiHiver(1, 60), W(ptTunnel(0.665, 0.4, 0.25)), lac(0.665, 15), BRAS, "peur", {cou: [-20, 0, 0]}), A(LEO_HIVER, W(ptTunnel(0.645, -0.9, 0.25)), lac(0.645, -10), BRAS, "peur")]},
	// 13 : la petite boîte dorée, seule dans la cavité
	{nom: "13-boite", de: W(ptTunnel(0.985, 0.4, 3.6)), vers: W(add(BOITE, [0, 0.6, 0])), fov: 48, flou: 2, ecl: ECL_MONT.cavite, lieu: {zone: "tunnel"}, sujet: W(add(BOITE, [0, 0.6, 0]))},
	// 14 : le couvercle, la liste des vœux
	{nom: "14-couvercle", de: W(couv(640, 1500, 2.9)), vers: W(couv(640, 640, 0)), fov: 36, flou: 2, ecl: ECL_MONT.cavite, lieu: {zone: "tunnel"}, sujet: W(couv(850, 600))},
	{nom: "16-signature-2019", de: W(couv(1300, 1120, 1.4)), vers: W(couv(1300, 860, 0)), fov: 30, flou: 3, ecl: ECL_MONT.cavite, lieu: {zone: "tunnel"}, sujet: W(couv(1150, 864))},
	{nom: "18-voeu-1924", de: W(couv(600, 640, 2.8)), vers: W(couv(600, 250, 0)), fov: 34, flou: 3, ecl: ECL_MONT.cavite, lieu: {zone: "tunnel"}, sujet: W(couv(760, 240))},
	// 20 : le plafond s'ouvre, jour blanc, pluie de paquets, bras de pelleteuse
	{nom: "20-ouvert", de: W(add(CAV, [-5.5, 1.6, -3])), vers: W(add(CAV, [1.5, 14, 0.5])), fov: 64, ecl: ECL_MONT.ouvert, lieu: {zone: "tunnel", ouvert: 1}, sujet: W(add(CAV, [0, 4.6, 0])), rayon: 3,
		acteurs: [A(LEO_HIVER, W(add(CAV, [-1.6, 0.25, 1.4])), 130, BRAS, "choque", {cou: [-25, 0, 0]})]},
	// 23 : la nouvelle ligne dorée
	{nom: "23-phrase", de: W(couv(850, 1500, 3.5)), vers: W(couv(850, 1010, 0)), fov: 34, flou: 2, ecl: ECL_MONT.cavite, lieu: {zone: "tunnel", k: 1}, sujet: W(couv(850, 1008))},
	// 17 : la montagne qui écrase la ville, vue d'en bas
	{nom: "17-contre-plongee", de: [-26, 1.6, 116], vers: [-2, 64, 0], fov: 62, ecl: ECL_MONT.jour},
	// v4 : 3/4 de la montagne entière, contre-plongée, lueur du cadeau spécial qui perce en bas
	{nom: "v4-a", de: [34, 2.5, 126], vers: [-6, 16, 60], fov: 58, ecl: ECL_MONT.jour, lieu: {fuite: 1, sapin: false}},
	{nom: "v4-b", de: [6, 6, 130], vers: [0, 22, 56], fov: 58, ecl: ECL_MONT.jour, lieu: {fuite: 1, sapin: false}},
	{nom: "v4-c", de: [-30, 14, 130], vers: [0, 32, 52], fov: 58, ecl: ECL_MONT.jour, lieu: {fuite: 1, sapin: false}},
	// couverture : la montagne sur la ville enneigée, Léo et le maire minuscules au pied
	{nom: "couverture", de: [6, 7, 150], vers: [0, 42, 30], fov: 56, ecl: ECL_MONT.jour, sujet: [0, 4, 100], rayon: 4,
		acteurs: [A(LEO_HIVER, [-2.5, 0, 102], 0, BRAS, "determine"), A(MAIRE_HIVER, [2.5, 0, 102], 0, BRAS, "mepris")]},
];

const Scene: React.FC<{v: VueMont}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	const vue: Vue4 = {de: new THREE.Vector3(...W(v.de)), vers: new THREE.Vector3(...W(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} source={v.source} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={MONT.O}><LieuMontagne t={t} {...v.lieu} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={W(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={{...a.a, ...(a.cou ? {cou: a.cou} : {})}} regard={a.regard} objetD={a.objetD ?? (a.tenue as Perso4Props).objetD} />)}
		</>
	);
};
// les vues du tunnel sont données en coordonnées MONDE par W() ci-dessus : on les ramène au repère local
for (const v of VUES_MONT) if (v.lieu?.zone === "tunnel") {
	const L = (p: V3): V3 => [p[0] - MONT.O[0], p[1] - MONT.O[1], p[2] - MONT.O[2]];
	v.de = L(v.de); v.vers = L(v.vers); if (v.sujet) v.sujet = L(v.sujet); if (v.source) v.source = {...v.source, p: v.source.p};
	v.acteurs?.forEach((a) => {a.pos = L(a.pos);});
}
export const N_TEST_MONT = VUES_MONT.length;
export const TestMontagne: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueMont>; nom?: string};
	const base = ip.nom ? VUES_MONT.find((v) => v.nom === ip.nom)! : VUES_MONT[Math.min(f, VUES_MONT.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

// ================================================================ fiche de la troupe en hiver
const NP = TROUPE_HIVER.length, LACETS = [0, 40, 90, 180], I_TETES = NP * 4, I_SCENE = NP * 8;
export const N_FICHE_HIVER = I_SCENE + NP;
const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), pied = f < I_TETES, k = f % I_TETES, [, , tenue] = TROUPE_HIVER[k >> 2], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
	const v = pied ? {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6} : {de: V(0, 4.55 * T, 40), vers: V(0, 4.55 * T, 0), fov: 3.6 * T};
	return (<><Studio /><Cam4 v={v} k={0} t={0} />{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={1.3} ampl={0} {...tenue} expr="neutre" />}</>);
};
const SceneHiver: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), t = 1.3, [, , tenue] = TROUPE_HIVER[i], T = tenue.taille ?? 1, x = -12 + i * 4.8, P: V3 = [x, 0, 112], sujet = W([x, 4.7 * T, 112]);
	return (<>
		<Cam4 v={{de: V(...W([x + 2.2, 5.2, 122])), vers: V(...W([x, 4.1 * T, 112])), fov: 30}} k={0} t={t} />
		<Eclairage4 amb="jour" {...ECL_MONT.jourProche} cible={sujet} sujets={[new THREE.Vector3(...sujet)]} rayon={2.6} flou={1.5} net={new THREE.Vector3(...sujet)} />
		<group position={MONT.O}><LieuMontagne t={t} /></group>
		{pret && <Perso4 nom="S" ouverts pos={W(P)} lacet={12} t={t} ampl={0} {...tenue} expr="neutre" />}
	</>);
};
export const FicheHiver: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_HIVER - 1);
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			{f >= I_SCENE ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}><SceneHiver i={f - I_SCENE} /></ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Neutre f={f} /></ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
