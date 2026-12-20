// Contrôle des effets et des décors de « Doomsday » partie 1 (a50, 20/12/2026) : une image 9:16 par vue, cadrages proches des futurs
// plans, personnages de TroupeDoomsdayP1 posés pour l'échelle. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu : ../../node_modules/.bin/remotion render src/index-a50.tsx TestDoomsdayP1 out/t4/doomsday-p1/vues --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_doomsday_p1.py vues → out/t4/doomsday-p1/effets-decors.jpg ;
// une vue seule : `remotion still src/index-a50.tsx TestDoomsdayP1 x.jpg --props='{"nom":"…"}'` (ou `{"vue":{…}}` sans `extra`).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {DDP1, ECL_DDP1, LIEUX_DDP1, PropsVilleDD, VilleRuinesDD, EspaceDD} from "./LieuxDoomsdayP1";
import {THOR, TenueDD, fatalis, marteauThor} from "./TroupeDoomsday";
import {BEN, CAP, CAP_SANS_BOUCLIER, JOHNNY, PANTHERE, REED, SPIDEY, SPIDEY_DECHIRE, STRANGE, SUE, WOLVERINE, fatalisDemasque, torche} from "./TroupeDoomsdayP1";
import {BouclierCap, Embrase} from "./ObjetsDoomsdayP1";
import {ArcsArmure, ChampForce, EclairDD, FlammesCorps, FumeeVerte, JetFlammes, PortailStrange, SignalCiel, Terre, TerreCubes, TerresAlignees, TirToile} from "./FXDoomsday";
import {Anneau5, HaloFX} from "./FX5";
import {pose} from "./Poses4";
import type {Expr} from "./Visage4";

type Acteur = {tenue: TenueDD; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Expr; embrase?: boolean};
type Main = (i: number, cote: 1 | -1, d?: number) => V3;
export type VueDDP1 = {nom: string; lieu: "espace" | "ville"; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>;
	acteurs?: Acteur[]; sujet?: V3; rayon?: number; t?: number; extra?: (t: number, main: Main) => React.ReactNode};
const A = (tenue: TenueDD, pos: V3, lacet: number, a?: Perso4Props["a"], expr: Expr = "neutre", embrase = false): Acteur => ({tenue, pos, lacet, a, expr, embrase});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const Vl = DDP1.ville, Es = DDP1.espace, F = Vl.fatalisDebout;
const COUCHE = (t: number) => pose("chuteArriere", t);
/** Les héros en demi-cercle (rayon 14) face à Fatalis debout en `fatalisDebout` (lacet vers −z = 180). */
const arc = (i: number, n: number): V3 => {const a = (-60 + (120 * i) / (n - 1)) * Math.PI / 180; return [F[0] + Math.sin(a) * Vl.rayonArc, 0, F[2] + Math.cos(a) * Vl.rayonArc];};
const versF = (p: V3) => (Math.atan2(F[0] - p[0], F[2] - p[2]) * 180) / Math.PI;
const HEROS: TenueDD[] = [CAP, STRANGE, {...THOR, objetD: marteauThor()}, PANTHERE, WOLVERINE, REED, SUE, JOHNNY, BEN, SPIDEY];

export const VUES_DDP1: VueDDP1[] = [
	// ---- 1-2. l'espace des univers : la file de Terres, de près puis de côté (pages)
	{nom: "terres-file", lieu: "espace", de: [9, 3.5, -16], vers: [-2, 0, -120], fov: 46, extra: (t) => <TerresAlignees o={Es.file} t={t} />},
	{nom: "terres-pages", lieu: "espace", de: [70, 26, -40], vers: [0, 0, -140], fov: 40, extra: (t) => <TerresAlignees o={Es.file} t={t} />},
	// ---- 3-4. deux Terres se percutent ; l'une se défait en cubes
	{nom: "choc-terres", lieu: "espace", de: [3, 4, -16], vers: [2, 0, -40], fov: 46, extra: (t) => <><TerreCubes p={Es.choc} k={0.3} choc={[1, 0, 0]} t={t} /><Terre p={[Es.choc[0] + 8.6, 0.4, Es.choc[2]]} seed={14} /><HaloFX p={[Es.choc[0] + 4, 0.2, Es.choc[2]]} c="#ffd0a0" s={14} o={0.3} /></>},
	{nom: "terre-cubes", lieu: "espace", de: [-6, 6, -14], vers: [0, 0, -40], fov: 50, extra: (t) => <TerreCubes p={Es.choc} k={0.75} choc={[1, 0, 0]} t={t} />},
	// ---- 5-6. Fatalis sur son trône, puis le masque de près (yeux verts)
	{nom: "trone-large", lieu: "ville", de: [6, 4.5, -36], vers: [0, 8, -70], fov: 44, ecl: ECL_DDP1.trone, acteurs: [A(fatalis(1.3, {yeux: 1}), Vl.siege, 0, {...pose("assis", 0.4), brasD: [30, 10, 30], brasG: [30, 10, 30]})], sujet: [0, 9.5, -69], rayon: 4},
	{nom: "trone-masque-gp", lieu: "ville", de: [2.2, 10.4, -57.5], vers: [0, 9.8, -69], fov: 32, flou: 3, ecl: ECL_DDP1.trone, acteurs: [A(fatalis(1.3, {yeux: 1}), Vl.siege, 0, {...pose("assis", 0.4), brasD: [30, 10, 30], brasG: [30, 10, 30]})], sujet: [0, 9.8, -69], rayon: 2.5},
	// ---- 7-8. Captain sur le toit, bouclier levé ; le signal dans le ciel
	{nom: "toit-cap", lieu: "ville", de: [-6, 27.5, 25], vers: [-15, 28.5, 11], fov: 40, acteurs: [A(CAP, [Vl.bordToit[0] - 0.6, Vl.toit[1], 11], 160, {brasG: [170, 10, 10], brasD: [10, 10]}, "determine")], sujet: [-15, 29, 11], rayon: 3,
		extra: (t, main) => <SignalCiel de={main(0, 1, -0.4)} haut={70} age={1.4} t={t} />},
	{nom: "signal-ciel", lieu: "ville", de: [2, 2.5, 30], vers: [-12, 60, -10], fov: 60, acteurs: [A(SPIDEY, [-2, 0, 22], 200, {cou: [-30, 0, 0], ...BRAS}, "surpris")], sujet: [-2, 5, 22], rayon: 3,
		extra: (t) => <SignalCiel de={[-15, 31, 11]} haut={50} age={1.6} t={t} />},
	// ---- 9. Strange ouvre les portails ; 10. Thor arrive par la foudre, Black Panther saute d'un portail, Wolverine dans la poubelle
	{nom: "portails", lieu: "ville", de: [3, 4, 26], vers: [0, 9, -10], fov: 52, acteurs: [A(STRANGE, [0, 0, 6], 180, {brasD: [120, 40, 20], brasG: [120, 40, 20]}, "determine")], sujet: [0, 4.7, 6], rayon: 3,
		extra: (t) => <>{([[-6, 10, -14, 3.5], [7, 13, -24, 4], [0, 18, -34, 5], [-10, 6, -30, 3], [11, 6, -6, 3]] as number[][]).map(([x, y, z, r], i) => <PortailStrange key={i} p={[x, y, z]} r={r} t={t + i} />)}</>},
	{nom: "arrivees", lieu: "ville", de: [-7, 4, 8], vers: [4, 4, -18], fov: 50, acteurs: [A({...THOR, objetD: marteauThor(60)}, [-3, 0, -16], 30, {...pose("unGenou", 0.4), brasD: [120, 20, 10]}, "determine"), A(PANTHERE, [5, 3.5, -20], -20, {brasD: [60, 30, 60, 50], brasG: [60, 30, 60, 50], jambeD: [-60, 80], jambeG: [-20, 40]}),
		A(WOLVERINE, [Vl.poubelle[0], 0.9, Vl.poubelle[2]], -60, {brasD: [150, 30, 10], brasG: [150, 30, 10]}, "colere")], sujet: [-3, 4, -16], rayon: 5,
		extra: (t) => <><EclairDD de={[-3, 60, -16]} vers={[-3, 0.2, -16]} age={0.1} c="#7ab8ff" w={0.3} seed={4} /><Anneau5 p={[-3, 0, -16]} age={0.2} rayon={6} c="#bcd8ff" /><PortailStrange p={[7, 5.5, -22]} r={3} t={t} ry={-0.4} /></>},
	// ---- 11. les Quatre Fantastiques sortent d'un portail bleu ; 12. Spider-Man en toile s'écrase sur la Chose
	{nom: "ff-portail", lieu: "ville", de: [2, 4.6, 6], vers: [0, 5, -18], fov: 48, acteurs: [A(REED, [-4.5, 0, -14], 10, BRAS, "determine"), A(SUE, [-1.5, 0, -13], 0, BRAS, "determine"), A(JOHNNY, [1.5, 0, -13], -5, BRAS, "moqueur"), A(BEN, [5, 0, -14.5], -15, BRAS)], sujet: [0, 5, -13], rayon: 6,
		extra: (t) => <PortailStrange p={[0, 6.5, -17]} r={6} t={t} couleur="bleu" />},
	{nom: "spidey-ben", lieu: "ville", de: [6, 6, 2], vers: [0, 6, -12], fov: 44, acteurs: [A(BEN, [0, 0, -12], 30, {brasD: [40, 20, 30], brasG: [40, 20, 30]}, "surpris"), A(SPIDEY, [-1.2, 6.2, -10.5], 120, {brasD: [150, 20, 10], brasG: [80, 40, 20], jambeD: [-40, 60], jambeG: [10, 30]})], sujet: [0, 6.6, -12], rayon: 4,
		extra: (t, main) => <TirToile de={main(1, -1, 0.3)} vers={[-14, 22, -6]} k={1} t={t} />},
	// ---- 13. cent contre un : le demi-cercle face à Fatalis immobile
	{nom: "demi-cercle", lieu: "ville", de: [0, 14, 2], vers: [0, 3, -48], fov: 48, ecl: ECL_DDP1.ville, acteurs: [A(fatalis(1.3, {yeux: 1}), F, 0, BRAS), ...HEROS.map((h, i) => A(h, arc(i, HEROS.length), versF(arc(i, HEROS.length)), BRAS, "determine"))], sujet: [0, 5, -45], rayon: 10},
	// ---- 14. la foudre de Thor entre dans l'armure ; 15. les flammes virent au vert ; 16. le bouclier sur un doigt
	{nom: "eclair-armure", lieu: "ville", de: [10, 5, -38], vers: [0, 5.5, -48], fov: 50, ecl: ECL_DDP1.ville, acteurs: [A(fatalis(1.3, {yeux: 1}), F, 0, {brasD: [80, 20, 10], brasG: [10, 10]}), A({...THOR, objetD: marteauThor(90, 1, 1.3)}, [0, 0, -40], 180, {brasD: [160, 10, 10], brasG: [10, 10]}, "colere")], sujet: [0, 5.5, -46], rayon: 6,
		extra: (t) => <><EclairDD de={[0.4, 9.5, -40.5]} vers={[0, 5.5, -51.5]} age={0.1} c="#7ab8ff" w={0.22} /><ArcsArmure centre={F} h={6.4} age={0.3} c="#7ab8ff" /></>},
	{nom: "flammes-vertes", lieu: "ville", de: [11, 5, -42], vers: [0, 5, -48], fov: 50, ecl: ECL_DDP1.ville, acteurs: [A(fatalis(1.3, {yeux: 1}), F, 20, {brasD: [90, 0, 0], brasG: [10, 10]}), A(torche(), [-2, 0, -38], 160, {brasD: [90, 0, 0], brasG: [10, 10]}, "neutre", true)], sujet: [-1, 5, -45], rayon: 6,
		extra: (t, main) => <><JetFlammes de={main(1, -1, 0.4)} vers={[F[0] + 0.3, 5.5, F[2] + 1.2]} age={1} vert={0.6} t={t} /><FlammesCorps centre={[-2, 0, -38]} t={t} /></>},
	{nom: "bouclier-doigt", lieu: "ville", de: [3.5, 8.4, -43.5], vers: [0, 7.6, -51], fov: 34, flou: 2, ecl: ECL_DDP1.ville, acteurs: [A(fatalis(1.3, {yeux: 1}), F, 15, {brasD: [168, 6, 0], brasG: [8, 8]})], sujet: [0, 7.4, -51.5], rayon: 3,
		extra: (t, main) => {const b = main(0, -1, 0.32); return <group position={[b[0], b[1] + 0.03, b[2]]} rotation={[-Math.PI / 2, 0, t * 6]}><BouclierCap /></group>;}},
	// ---- 17. la moitié à terre dans la fumée verte ; 18. Spider-Man seul face à Fatalis
	{nom: "heros-a-terre", lieu: "ville", de: [8, 6, -22], vers: [0, 1.5, -40], fov: 50, ecl: ECL_DDP1.ville, acteurs: [A(CAP_SANS_BOUCLIER, [-4, 0, -36], 30, COUCHE(1.6)), A({...THOR}, [3, 0, -38], -40, COUCHE(1.6)), A(JOHNNY, [-1, 0, -42], 90, COUCHE(1.6)), A(PANTHERE, [5, 0, -33], 150, COUCHE(1.6))], sujet: [0, 1.5, -38], rayon: 8,
		extra: (t) => <FumeeVerte centre={[0, 0, -38]} t={t} />},
	{nom: "spidey-seul", lieu: "ville", de: [-2, 2.2, -22], vers: [0, 5.6, -50], fov: 44, ecl: ECL_DDP1.trone, acteurs: [A(SPIDEY_DECHIRE, [0, 0, -30], 180, BRAS, "peur"), A(fatalis(1.3, {yeux: 1}), F, 0, BRAS), A(CAP_SANS_BOUCLIER, [-4, 0, -36], 30, COUCHE(1.6)), A(REED, [4, 0, -34], -50, COUCHE(1.6))], sujet: [0, 4.5, -30], rayon: 4,
		extra: (t) => <FumeeVerte centre={[0, 0, -38]} t={t} k={0.8} />},
	// ---- 19. le casque se lève, contre-jour vert ; Spider-Man qui recule
	{nom: "demasque", lieu: "ville", de: [1.5, 6.6, -40.5], vers: [0, 6.6, -52], fov: 32, flou: 2, ecl: ECL_DDP1.trone, acteurs: [A(fatalisDemasque(1.3, {leve: 0.55}), F, 0, {brasD: [150, 30, 70, 10], brasG: [8, 8]})], sujet: [0, 6.6, -52], rayon: 3},
	{nom: "spidey-gp-dechire", lieu: "ville", de: [1, 4.8, -24.5], vers: [0, 4.4, -30], fov: 34, flou: 3, ecl: ECL_DDP1.ville, acteurs: [A(SPIDEY_DECHIRE, [0, 0, -30], 10, BRAS, "peur")], sujet: [0, 4.4, -30], rayon: 2.5},
	{nom: "tony-ombre", lieu: "ville", de: [0.8, 6.3, -43], vers: [0, 6.2, -52], fov: 30, flou: 3, ecl: ECL_DDP1.trone, acteurs: [A(fatalisDemasque(1.3, {leve: null, vert: 1}), F, 0, BRAS, "moqueur")], sujet: [0, 6.3, -52], rayon: 2.5},
	// ---- 20-21. l'avenue vers le trône, et vers le sud (contrechamp)
	{nom: "avenue-nord", lieu: "ville", de: [2, 9, 40], vers: [0, 6, -60], fov: 56, sujet: [0, 5, 0], rayon: 4},
	{nom: "avenue-sud", lieu: "ville", de: [-3, 6, -40], vers: [0, 10, 40], fov: 56, sujet: [0, 5, -20], rayon: 4},
	{nom: "sue-champ", lieu: "ville", de: [4, 5, -28], vers: [0, 4.5, -38], fov: 46, ecl: ECL_DDP1.ville, acteurs: [A(SUE, [0, 0, -38], 160, {brasD: [95, 30, 10], brasG: [95, 30, 10]}, "determine")], sujet: [0, 4.6, -38], rayon: 3,
		extra: (t) => <ChampForce p={[0, 4.4, -38]} r={5} t={t} />},
	// ---- retours de Sacha du 20/12 : la Torche embrasée (flammes portées par la tenue), trois angles, orange puis verte
	...([false, true] as const).flatMap((vert) => [0, 35, 75].map((l) => ({nom: `torche-${vert ? "vert" : "feu"}-${l}`, lieu: "ville" as const, de: [Math.sin(l * Math.PI / 180) * 17, 4.6, -38 + Math.cos(l * Math.PI / 180) * 17] as V3, vers: [0, 3.9, -38] as V3, fov: 34, flou: 1.5,
		ecl: ECL_DDP1.ville, acteurs: [A(torche(vert), [0, 0, -38], 0, {brasD: [40, 25, 30], brasG: [20, 15, 20]}, "neutre", true)], sujet: [0, 4.6, -38], rayon: 3}))),
];
export const N_TEST_DDP1 = VUES_DDP1.length;

const Scene: React.FC<{v: VueDDP1}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? 1.3, L = v.lieu === "espace" ? LIEUX_DDP1.ddEspace : LIEUX_DDP1.ddVille, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const props = (i: number) => {const c = v.acteurs![i]; return {nom: "A" + i, pos: w(c.pos), lacet: c.lacet, t, ampl: 0, ouverts: true, ...c.tenue, a: c.a, expr: c.expr} as Perso4Props;};
	const main: Main = (i, cote, d = 0) => {const m = new THREE.Vector3(0, -d, 0).applyMatrix4(repereMain4(props(i), cote)); return [m.x - O[0], m.y - O[1], m.z - O[2]];};
	const sujet = v.sujet ?? v.vers, ecl = {...L.ecl, ...v.ecl};
	return (<>
		<Cam4 v={{de: V(...w(v.de)), vers: V(...w(v.vers)), fov: v.fov ?? 40, far: 1600}} k={0} t={t} />
		<Eclairage4 amb="nuit" {...ecl} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={v.rayon ?? 3} flou={v.flou ?? 0.6} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}>{v.lieu === "espace" ? <EspaceDD t={t} /> : <VilleRuinesDD t={t} {...(v.props as Partial<PropsVilleDD>)} />}
			{pret && v.extra?.(t, main)}</group>
		{pret && v.acteurs?.map((c, i) => c.embrase ? <Embrase key={i}><Perso4 {...props(i)} /></Embrase> : <Perso4 key={i} {...props(i)} />)}
	</>);
};
export const TestDoomsdayP1: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string; vue?: VueDDP1};
	const v = ip.vue ?? (ip.nom ? VUES_DDP1.find((x) => x.nom === ip.nom)! : VUES_DDP1[Math.min(f, N_TEST_DDP1 - 1)]);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={v} /></ThreeCanvas>
	</AbsoluteFill>);
};
void CAP_SANS_BOUCLIER; void SPIDEY; void FumeeVerte;
