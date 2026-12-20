// Contrôle des décors et objets de « Doomsday » (a49, 20/12/2026) : une image 9:16 par vue, cadrages proches des futurs plans,
// personnages de TroupeDoomsday posés pour l'échelle. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu : ../../node_modules/.bin/remotion render src/index-a49.tsx TestDoomsday out/t4/doomsday/decors --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_doomsday.py decors → out/t4/doomsday/decors-1.jpg, decors-2.jpg ;
// une vue seule : `remotion still src/index-a49.tsx TestDoomsday x.jpg --props='{"nom":"…"}'` (ou `{"vue":{…}}`).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {DD, ECL_DD, LIEUX_DD, MaisonDD, PropsMaisonDD, PropsVillageDD, VillageDD, vertDD} from "./LieuxDoomsday";
import {CHEF, CHEF_PLATRE, FATALIS, GRAND_PERE, HULK, HULK_DECHAUSSE, MERE, MERE_SPORT, RAMEN, RIKU, RIKU_BADGE, THOR, THOR_CARTE, TenueDD, bequilleChef, fatalis, loucheMere, marteauThor, villageois} from "./TroupeDoomsday";
import {NouillesVol, Smartphone} from "./ObjetsDoomsday";
import {ChaussureGeante} from "./AccessoiresDoomsday";
import {pose} from "./Poses4";
import type {Expr} from "./Visage4";

type Acteur = {tenue: TenueDD; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Expr};
export type VueDD = {nom: string; lieu: "village" | "maison"; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>;
	acteurs?: Acteur[]; sujet?: V3; rayon?: number; extra?: (t: number, main: (i: number, cote: 1 | -1) => V3) => React.ReactNode};
const A = (tenue: TenueDD, pos: V3, lacet: number, a?: Perso4Props["a"], expr: Expr = "neutre"): Acteur => ({tenue, pos, lacet, a, expr});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const Vg = DD.village, Ms = DD.maison;
const file = (n: number, z0 = 11, dx = 0): Acteur[] => Array.from({length: n}, (_, i) => A(villageois(i), [dx + (i % 2 ? 0.5 : -0.4), 0, z0 + i * 1.7], 180 + (i % 3 - 1) * 12, BRAS));

export const VUES_DD: VueDD[] = [
	// ---- 1. la place, le vaisseau, la file (ligne 1)
	{nom: "place-large", lieu: "village", de: [14, 13, 28], vers: [-1, 5, -6], fov: 48, acteurs: [...file(8), A({...THOR}, [5.2, 0, 7.2], -100, BRAS)], sujet: [0, 4.7, 12], rayon: 6},
	{nom: "atterrissage", lieu: "village", de: [9, 2.2, 22], vers: [0, 12, -6], fov: 50, props: {vaisseauY: 9, poussee: 1, rampe: 0, banderole: false, table: false}, sujet: [0, 10, -6], rayon: 8},
	{nom: "banderole-file", lieu: "village", de: [-3, 4.2, 30], vers: [0, 6.5, 12], fov: 44, acteurs: file(6, 12), sujet: [0, 4.7, 14], rayon: 5},
	// ---- 2. le calendrier, le ciel qui se fend (ligne 2)
	{nom: "calendrier", lieu: "maison", de: [-6.2, 5.6, -2.5], vers: [-9.95, 5.4, -2.5], fov: 34, flou: 3, props: {calendrier: 1}, sujet: [-9.9, 5.4, -2.5], rayon: 2},
	{nom: "ciel-apparition", lieu: "village", de: [2, 2.6, 22], vers: [0, 40, -60], fov: 66, ecl: vertDD(1), props: {orage: 1, apparition: 1, vaisseau: false, banderole: false, table: false}, acteurs: [A(villageois(9), [-4.2, 0, 15.5], 170, {cou: [-30, 0, 0], ...BRAS}, "peur"), A(villageois(10), [4.6, 0, 15], 200, {cou: [-30, 0, 0], ...BRAS}, "peur")], sujet: [-2.6, 4.7, 13], rayon: 3},
	// ---- 3. l'échoppe de ramen : les nouilles s'enroulent autour du marteau (ligne 3)
	{nom: "ramen-nouilles", lieu: "village", de: [-10.5, 5.4, 16], vers: [-12, 4.2, 3], fov: 46, acteurs: [A(RAMEN, Vg.marchand, 90, {brasD: [100, 10, 10], brasG: [30, 20, 40]}, "sourire"), A({...THOR, objetD: marteauThor(0)}, [-8.4, 0, 5], -100, {brasD: [80, 10, 20], brasG: [8, 10]}, "surpris")],
		sujet: [-12, 4.7, 3], rayon: 6, extra: (t, main) => <NouillesVol de={main(0, -1)} vers={(() => {const m = main(1, -1); return [m[0] + 0.3, m[1] + 0.2, m[2] - 0.2] as V3;})()} k={1} enroule={1} axe={[0, 0, 1]} t={t} />},
	// ---- 4. le chef saute du toit du temple (ligne 4)
	{nom: "temple-saut", lieu: "village", de: [10, 3, -10], vers: [0, 10, -29], fov: 50, acteurs: [A(CHEF, [0, 9.0, -27.8], 160, {brasD: [160, 30, 10], brasG: [160, 30, 10], jambeD: [-50, 70], jambeG: [10, 20]}, "determine")], sujet: [0, 13.4, -27.8], rayon: 3},
	{nom: "chef-platre", lieu: "village", de: [-5, 4.8, 23], vers: [-8, 3.6, 12], fov: 40, flou: 1, acteurs: [A({...CHEF_PLATRE, objetG: bequilleChef()}, [-8, 0, 12], 20, {brasD: [18, -12, 80, 80], brasG: [8, 18]}, "douleur")], sujet: [-8, 4.7, 12], rayon: 3},
	// ---- 5. la mère gronde Hulk sur le seuil, Hulk retire ses chaussures (ligne 5)
	{nom: "seuil-hulk", lieu: "village", de: [9.5, 6.4, 0.5], vers: [20, 5.0, -12.5], fov: 46, props: {porte: 1},
		acteurs: [A({...MERE, objetD: loucheMere(-20)}, [22.0, 0, -12.0], -90, {brasD: [30, 40, 120, 90], brasG: [30, 40, 120, 90]}, "colere"), A(HULK_DECHAUSSE, [17.6, 0, -12.8], 80, {brasG: [50, 10, 60], brasD: [10, 10], cou: [14, 0, 0]}, "triste")],
		sujet: [22.0, 4.7, -12.0], rayon: 5, extra: () => <group position={[19.6, 0, -10.2]} scale={1.75} rotation={[0, 1.4, 0]}><ChaussureSol /></group>},
	// ---- 6. Riku et son badge ; la mère à l'entraînement entre Thor et Hulk (lignes 6-7)
	{nom: "riku-badge", lieu: "village", de: [-1.5, 4.3, 22], vers: [-4, 3.9, 12], fov: 30, flou: 3, acteurs: [A(RIKU_BADGE, [-4, 0, 12.5], 20, BRAS, "triste")], sujet: [-4, 4.3, 12.5], rayon: 2.5},
	{nom: "entrainement", lieu: "village", de: [2, 6, 34], vers: [0, 5.2, 10], fov: 40, acteurs: [A({...MERE_SPORT, objetD: loucheMere(-60)}, [0, 0, 12], 0, {brasD: [150, 15, 20], brasG: [10, 10]}, "determine"), A({...THOR, objetD: marteauThor()}, [-4.2, 0, 11], 15, BRAS, "sourire"), A(HULK, [4.6, 0, 10.5], -15, BRAS, "sourire")],
		sujet: [0, 4.7, 12], rayon: 6},
	// ---- 7. le salon le soir : le grand-père devant la télé, la photo, Riku au téléphone (ligne 8)
	{nom: "salon-gp", lieu: "maison", de: [-2.4, 3.3, -4.6], vers: [-5.5, 2.3, 1.2], fov: 46, props: {tele: 1},
		acteurs: [A(GRAND_PERE, [Ms.coussinGP[0], 0.42, Ms.coussinGP[2]], 180, pose("aGenoux", 0.5), "sourire"), A({...RIKU, objetD: <Smartphone lumiere={1.2} />}, [Ms.coussinRiku[0], 0.42, Ms.coussinRiku[2]], 150, {...pose("aGenoux", 1.2), brasD: [40, -10, 100, 60], cou: [24, 0, 0]}, "neutre")],
		sujet: [Ms.coussinGP[0], 3.6, Ms.coussinGP[2]], rayon: 3},
	{nom: "photo-gp", lieu: "maison", de: [-3.2, 2.5, -3.9], vers: [-3.75, 1.85, -6.05], fov: 30, flou: 5, props: {tele: 1}, sujet: [-3.75, 1.9, -6.05], rayon: 2},
	{nom: "tele-ecran", lieu: "maison", de: [-5.2, 2.9, -1.6], vers: [-5.5, 2.5, -5.5], fov: 34, flou: 3, props: {tele: 1}, sujet: [-5.5, 2.5, -5.5], rayon: 2},
	// ---- 8. le ciel devient vert (ligne 9), Fatalis attrape le marteau (ligne 10)
	{nom: "ciel-vert", lieu: "village", de: [-14, 16, 34], vers: [0, 10, -20], fov: 54, ecl: vertDD(1), props: {orage: 1, banderole: false, table: false}, acteurs: file(5, 10), sujet: [0, 4.7, 10], rayon: 6},
	{nom: "fatalis-marteau", lieu: "village", de: [9, 4.6, 9], vers: [0, 5.4, 14], fov: 46, ecl: vertDD(1), props: {orage: 0.6, banderole: false, table: false, rampe: 0},
		acteurs: [A({...fatalis(1.3, {yeux: 1}), objetD: marteauThor(0)}, [-2, 0, 13], 70, {brasD: [95, 20, 20], brasG: [10, 10]}), A(THOR, [5, 0, 19], -120, {brasD: [60, 30, 10], brasG: [20, 20]}, "choque")], sujet: [-2, 5.6, 13], rayon: 4},
	{nom: "louche-recul", lieu: "village", de: [12, 5.0, 26], vers: [0, 4.6, 16], fov: 46, ecl: vertDD(1), props: {orage: 0.4, banderole: false, table: false, rampe: 0},
		acteurs: [A({...MERE_SPORT, objetD: loucheMere(-70)}, [1, 0, 19], 200, {brasD: [160, 12, 20], brasG: [20, 30, 40]}, "colere"), A(FATALIS, [-1, 0, 11], 20, BRAS), A({...THOR}, [-5, 0, 16], 30, {jambeD: [-20, 20], jambeG: [10, 5], ...BRAS}, "peur"), A(HULK, [5.5, 0, 15], -20, BRAS, "peur")],
		sujet: [1, 4.7, 19], rayon: 6},
	// ---- 9. Riku court dans la ruelle (ligne 12)
	{nom: "ruelle-course", lieu: "village", de: [36, 4.4, 9], vers: [52, 4.4, 8], fov: 48, flou: 1, ecl: vertDD(1), props: {orage: 0.5}, acteurs: [A(RIKU_BADGE, [44, 0, 8], -90, pose("courir", 0.3), "peur")], sujet: [44, 4.7, 8], rayon: 3},
	// ---- 10. le grand-père face à Fatalis (lignes 13-16, couverture)
	{nom: "gp-face-fatalis", lieu: "village", de: [5.5, 2.0, 25], vers: [0.5, 5.5, 14], fov: 46, ecl: vertDD(1), props: {orage: 0.3, banderole: false, table: false, rampe: 0},
		acteurs: [A(GRAND_PERE, [1.5, 0, 19], 190, BRAS, "neutre"), A(fatalis(1.3, {yeux: 1}), [-0.5, 0, 13], 15, BRAS)], sujet: [1.5, 3.8, 19], rayon: 5},
	{nom: "gp-gronde", lieu: "village", de: [-1.4, 3.5, 12.5], vers: [1.5, 3.3, 19], fov: 34, flou: 2, ecl: vertDD(1), props: {orage: 0.2, banderole: false, table: false},
		acteurs: [A(GRAND_PERE, [1.5, 0, 19], 190, {brasG: [100, -10, 40, 0, -20], brasD: [10, 6]}, "determine")], sujet: [1.5, 3.8, 19], rayon: 3},
	{nom: "horloge", lieu: "village", de: [9.6, 8.8, -9.0], vers: [11, 9.5, -17.4], fov: 32, flou: 3, ecl: vertDD(0.5), props: {heure: 9.2}, sujet: [11, 9.5, -17.4], rayon: 2},
	// ---- 11. le soir devant la maison du grand-père (ligne 18) ; la cuisine (ligne 19)
	{nom: "seuil-soir", lieu: "village", de: [13, 5.0, -2.5], vers: [20.5, 4.2, -12.5], fov: 48, ecl: ECL_DD.soir, props: {lanternes: 1, porte: 0.6, vaisseau: true},
		acteurs: [A(THOR_CARTE, [18.8, 0, -12.6], 85, {brasD: [80, 8, 10], brasG: [8, 8]}, "sourire"), A(HULK, [15.8, 0, -18.0], 60, BRAS, "sourire"), A(MERE_SPORT, [17.4, 0, -15.6], 80, BRAS, "sourire"), A(GRAND_PERE, [22.2, 0, -12.0], -90, BRAS, "neutre")],
		sujet: [22.2, 3.8, -12.2], rayon: 6},
	{nom: "cuisine-fatalis", lieu: "maison", de: [1.6, 6.6, 6.6], vers: [5.6, 3.0, -0.6], fov: 62, props: {capeChaise: true, ramen: true},
		acteurs: [A(fatalis(1.3, {cape: false, capuche: false, yeux: 0.4}), [Ms.chaiseFatalis[0], 0, Ms.chaiseFatalis[2] - 0.1], 180, {...pose("assis", 0.4), brasD: [40, 6, 50, 12], brasG: [40, 6, 50, 12]}),
			A(MERE, Ms.mereSert, -80, {brasD: [70, 10, 30], brasG: [10, 10]}, "sourire")], sujet: [8, 4.7, 0.6], rayon: 4},
];
const ChaussureSol: React.FC = () => <ChaussureGeante cote={-1} />;
export const N_TEST_DD = VUES_DD.length;

const Scene: React.FC<{v: VueDD}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = v.lieu === "village" ? LIEUX_DD.ddVillage : LIEUX_DD.ddMaison, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const props = (i: number) => {const c = v.acteurs![i]; return {nom: "A" + i, pos: w(c.pos), lacet: c.lacet, t, ampl: 0, ouverts: true, ...c.tenue, a: c.a, expr: c.expr} as Perso4Props;};
	const main = (i: number, cote: 1 | -1): V3 => {const m = new THREE.Vector3().applyMatrix4(repereMain4(props(i), cote)); return [m.x - O[0], m.y - O[1], m.z - O[2]];};
	const sujet = v.sujet ?? v.vers, ecl = {...L.ecl, ...v.ecl};
	return (<>
		<Cam4 v={{de: V(...w(v.de)), vers: V(...w(v.vers)), fov: v.fov ?? 40}} k={0} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={v.rayon ?? 3} flou={v.flou ?? 0.8} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}>{v.lieu === "village" ? <VillageDD t={t} {...(v.props as Partial<PropsVillageDD>)} /> : <MaisonDD t={t} {...(v.props as Partial<PropsMaisonDD>)} />}
			{pret && v.extra?.(t, main)}</group>
		{pret && v.acteurs?.map((_, i) => <Perso4 key={i} {...props(i)} />)}
	</>);
};
export const TestDoomsday: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string; vue?: VueDD};
	const v = ip.vue ?? (ip.nom ? VUES_DD.find((x) => x.nom === ip.nom)! : VUES_DD[Math.min(f, N_TEST_DD - 1)]);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={v} /></ThreeCanvas>
	</AbsoluteFill>);
};
void CHEF; void FATALIS; void RIKU;
