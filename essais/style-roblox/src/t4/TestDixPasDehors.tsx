// Banc des décors « dehors » et des objets de « Dix pas » (a55, Anime Cube, 22/12/2026) : une image par vue, proche des plans du script.
// Personnages de test (héros de jour `HEROS_JOUR_MC` et figurants) pour l'échelle ; la troupe (Nino, Timo…) est faite par une autre session.
// Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-dehors.tsx TestDixPasDehors out/t4/dix-pas/vues-dehors --sequence --image-format=jpeg --concurrency=1 --timeout=180000
// puis /usr/bin/python3 outils/planche_dix_pas_dehors.py → out/t4/dix-pas/dehors.jpg (+ porte-reference.jpg) ;
// `--props='{"nom":"…"}'` (une vue, `--frames=0`) ou `{"vue":{…}}` (surcharge d'un cadrage).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {figurant} from "./Troupe4";
import {pose} from "./Poses4";
import {HEROS_JOUR_MC} from "./HerosJour";
import {DPD, ECL_DPD, EclatPorte, FlashChaud, PrairieDP, PrairieDPProps} from "./LieuxDixPasDehors";
import {BallonDP, BallonsVol, DOS_ILLISIBLE, NueeDP, OUVERT_CALE, R_BALLON, rebondsBallon} from "./ObjetsDixPas";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]};
export type VueDPD = {nom: string; de: V3; vers: V3; fov?: number; ecl?: Partial<Eclairage4Props>; props?: Partial<PrairieDPProps>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	monde?: (t: number) => React.ReactNode; t?: number; flash?: number};
const FIG = (g: number) => figurant(g, {maison: "village"});
const ENFANT: Tenue4 = {...HEROS_JOUR_MC, taille: 0.85};
const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const BRAS: Angles4 = {...pose("repos"), brasD: [6, 8], brasG: [6, 8]};
const N = DPD.nino, nx = Math.sin(DPD.ryPierre), nz = Math.cos(DPD.ryPierre);
const devantPierre = (d: number, y: number, lat = 0): V3 => [N[0] + nx * d + nz * lat, y, N[2] + nz * d - nx * lat];
const XB = 30, PRES: V3 = [XB, R_BALLON, 60]; // hors des carrés d'herbe et de fleurs (sol peint seul)
const camBallon = (d: number, y = 1.0, lat = 0.4): Pick<VueDPD, "de" | "vers" | "fov"> => ({de: [XB + lat, y, 60 + d], vers: [XB, R_BALLON + 0.02, 60], fov: 40});
const PORTE_CAM = {de: [3.2, 4.4, 75] as V3, vers: [0, 5.4, 47.5] as V3, fov: 40};
const LUNE_PORTE: V3 = [-110, 150, -430];
const MATIN = {...ECL_DPD.matin(0, 18), flouFond: 3};

export const VUES_DPD: VueDPD[] = [
	// ======================================================== la porte seule
	{nom: "porte-reference", ...PORTE_CAM, props: {porte: OUVERT_CALE, porteProps: {ballon: true}, lune: LUNE_PORTE}, ecl: {...ECL_DPD.porte(25), flouFond: 0}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-fermee", ...PORTE_CAM, props: {porte: 0}, ecl: {...ECL_DPD.porte(25), flouFond: 3}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-moitie", ...PORTE_CAM, props: {porte: 0.7}, ecl: {...ECL_DPD.porte(25), flouFond: 3}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-fil-ballon-ecrase", ...PORTE_CAM, props: {porte: 0.1, porteProps: {ballon: true, lumiere: 1.3}}, ecl: {...ECL_DPD.porte(25), flouFond: 3}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-grande-ouverte", ...PORTE_CAM, props: {porte: 1}, ecl: {...ECL_DPD.porte(25), flouFond: 3}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-profil", de: [17, 4.2, 53], vers: [0, 5, 47.5], fov: 44, props: {porte: OUVERT_CALE, porteProps: {ballon: true}}, ecl: {...ECL_DPD.porte(70), flouFond: 3}, sujet: [0, 5, 47.5], rayon: 6},
	{nom: "porte-fente-pres", de: [0.7, 2.4, 55.5], vers: [0, 2.2, 46], fov: 40, props: {porte: OUVERT_CALE, porteProps: {ballon: true}}, ecl: {...ECL_DPD.porte(20), flouFond: 3}, sujet: [0, 1, 45], rayon: 3},
	{nom: "porte-nino-11", de: [2.4, 4.0, 82], vers: [0, 4.6, 52], fov: 40, props: {porte: OUVERT_CALE, porteProps: {ballon: true}}, ecl: {...ECL_DPD.porte(20), flouFond: 3},
		acteurs: [A(ENFANT, DPD.onze, 180, {a: BRAS})], sujet: [0, 3.3, 73.2], rayon: 3},
	// ======================================================== le ballon
	{nom: "ballon-neuf", ...camBallon(3.2, 1.3, 0.8), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} rot={[0, 0.25, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-use-etoile", ...camBallon(3.0, 1.2), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} etat="use" rot={[0.1, 0.2, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-use-dos-texte", ...camBallon(3.3, 0.95, 0.1), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} etat="use" rot={[0.12, Math.PI, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-ecrase", ...camBallon(3.0, 1.4), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={[XB, R_BALLON * 0.9, 60]} etat="use" ecrase={0.75} rot={[0, 0.6, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-creve", ...camBallon(3.4, 2.0), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} etat="use" creve />, sujet: PRES, rayon: 1},
	{nom: "ballon-eclate-0.15s", ...camBallon(4.0, 1.6), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} etat="use" eclate={0.15} />, sujet: PRES, rayon: 1},
	{nom: "ballon-brule-vivants", ...camBallon(3.3, 1.0, 0.2), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} couleur="#2f7ef0" etoile={false} dos="ON EST VIVANTS" ecriture="dame" brule={0.55} rot={[0.1, Math.PI, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-dame-vivants", ...camBallon(3.3, 1.0, 0.2), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} couleur="#2f7ef0" etoile={false} dos="ON EST VIVANTS" ecriture="dame" rot={[0.1, Math.PI, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-dernier-illisible", ...camBallon(3.3, 1.0, 0.1), props: {moment: "matin", village: false, herbe: false}, ecl: MATIN, monde: () => <BallonDP p={PRES} dos={DOS_ILLISIBLE} rot={[0.12, Math.PI, 0]} />, sujet: PRES, rayon: 1},
	{nom: "ballon-rebonds", de: [XB + 1.5, 2.2, 70], vers: [XB + 1.5, 1.4, 60], fov: 42, props: {moment: "matin", village: false, herbe: false}, ecl: {...MATIN, flouFond: 0},
		monde: () => <>{[0.05, 0.3, 0.55, 0.8, 1.05, 1.4, 2.4].map((tt, i) => {const r = rebondsBallon(tt, {h0: 3.2}); return <BallonDP key={i} p={[XB - 2 + r.d, r.y, 60]} rot={[0, 0, -r.ang]} etat="use" />;})}</>, sujet: [XB + 1.5, 1, 60], rayon: 3},
	// ======================================================== ciel : nuée, ballons qui s'effacent
	{nom: "nuee-avant-effacement", t: 3.5, de: [10, 2.5, 96], vers: [0, 18, 71], fov: 52, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(190, 22), flouFond: 0}, monde: (t) => <NueeDP t={t} efface={4} />, sujet: [0, 18, 71], rayon: 8},
	{nom: "nuee-effacee", t: 4.05, de: [10, 2.5, 96], vers: [0, 18, 71], fov: 52, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(190, 22), flouFond: 0}, monde: (t) => <NueeDP t={t} efface={4} />, sujet: [0, 18, 71], rayon: 8},
	{nom: "nuee-revient-crepuscule", t: 9.0, de: [10, 2.5, 96], vers: [0, 18, 71], fov: 52, props: {moment: "avant"}, ecl: {...ECL_DPD.avant(190), flouFond: 0}, monde: (t) => <NueeDP t={t} efface={4} revient={8.5} c="#141018" />, sujet: [0, 18, 71], rayon: 8},
	{nom: "ballons-lances-ciel", t: 1.1, de: [6, 2.0, 95], vers: [0, 12, 60], fov: 50, props: {moment: "apres"}, ecl: {...ECL_DPD.apres(20), flouFond: 0},
		monde: (t) => <BallonsVol t={t} ballons={[0, 1, 2, 3].map((k) => ({de: [k * 2 - 3, 2.5, 82] as V3, vers: [k * 3 - 4, 6, 20] as V3, t0: k * 0.18, duree: 2.6, haut: 14, efface: 1.5 + k * 0.4, dos: k === 1 ? "ON EST VIVANTS" : ""}))} />, sujet: [0, 12, 62], rayon: 8},
	{nom: "ballons-effaces-plein-ciel", t: 2.9, de: [6, 2.0, 95], vers: [0, 12, 60], fov: 50, props: {moment: "apres"}, ecl: {...ECL_DPD.apres(190), flouFond: 0},
		monde: (t) => <BallonsVol t={t} ballons={[0, 1, 2, 3].map((k) => ({de: [k * 2 - 3, 2.5, 82] as V3, vers: [k * 3 - 4, 6, 20] as V3, t0: k * 0.18, duree: 2.6, haut: 14, efface: 1.5 + k * 0.4}))} />, sujet: [0, 12, 62], rayon: 8},
	// ======================================================== la prairie
	{nom: "prairie-apres-large", de: [9, 4.5, 104], vers: [-8, 11, 40], fov: 50, props: {moment: "apres"}, ecl: {...ECL_DPD.apres(25), flouFond: 0}, sujet: [0, 4, 70], rayon: 10},
	{nom: "prairie-apres-nino", de: [1.4, 3.4, 73], vers: [0, 3.5, 64], fov: 40, props: {moment: "apres"}, ecl: ECL_DPD.apres(20), acteurs: [A(ENFANT, [0, 0, 64], 0, {a: BRAS, expr: "surpris"})], sujet: [0, 3.3, 64], rayon: 2.5},
	{nom: "prairie-apres-sol", de: [-2, 1.7, 72], vers: [4, 3.2, 40], fov: 56, props: {moment: "apres"}, ecl: {...ECL_DPD.apres(30), flouFond: 0}, sujet: [0, 2, 60], rayon: 6},
	{nom: "prairie-matin", de: [8, 4.2, 62], vers: [-14, 4.5, 102], fov: 48, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(200, 16), flouFond: 0}, sujet: [-14, 4, 95], rayon: 8},
	{nom: "prairie-avant-grise", de: [2, 5, 84], vers: [0, 7, 40], fov: 48, props: {moment: "avant", village: false}, ecl: {...ECL_DPD.avant(20), flouFond: 0}, sujet: [0, 4, 60], rayon: 8},
	// ======================================================== le village des disparus
	{nom: "village-loin-derriere-timo", de: [1.0, 4.4, 80], vers: [0.6, 6.4, 160], fov: 40, props: {moment: "apres"}, ecl: ECL_DPD.village(180), acteurs: [A(FIG(31), [1.4, 0, 86], 180, {a: BRAS, expr: "sourire"})], sujet: [1.4, 3.9, 86], rayon: 2.5},
	{nom: "village-pres-feu", de: [5.5, 4.8, 122], vers: [0, 4.0, 138], fov: 44, props: {moment: "apres"}, ecl: ECL_DPD.village(195),
		acteurs: [A(FIG(31), DPD.village.devant[0], 200, {a: BRAS}), A(FIG(12), DPD.village.devant[1], 160, {a: BRAS, expr: "sourire"}), A(FIG(13), DPD.village.devant[3], 190, {a: BRAS})], sujet: [0, 3.9, 133], rayon: 4},
	{nom: "village-allee", de: [1.5, 6.5, 139], vers: [-3, 7, 180], fov: 52, props: {moment: "apres"}, ecl: {...ECL_DPD.village(185), flouFond: 0}, sujet: [0, 6, 160], rayon: 10},
	{nom: "village-vue-haute", de: [0, 32, 98], vers: [0, 4, 172], fov: 46, props: {moment: "apres"}, ecl: {...ECL_DPD.village(185), flouFond: 0}, sujet: [0, 4, 165], rayon: 20},
	{nom: "village-matin", de: [3, 5, 118], vers: [0, 6, 165], fov: 46, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(185, 14), flouFond: 0}, sujet: [0, 4, 160], rayon: 20},
	// ======================================================== la pierre des noms
	{nom: "pierre-large-matin", de: devantPierre(9.5, 4.6, 3), vers: [DPD.pierre[0], 3.6, DPD.pierre[2]], fov: 44, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(150, 16), flouFond: 2},
		acteurs: [A(ENFANT, devantPierre(1.6, 0, 1.5), DPD.lacetLecteur + 18, {a: BRAS})], sujet: [DPD.pierre[0], 3.4, DPD.pierre[2]], rayon: 3},
	{nom: "pierre-nino", de: devantPierre(2.9, 3.35, 0.15), vers: [N[0], 3.15, N[2]], fov: 30, props: {moment: "matin"}, ecl: {...ECL_DPD.matin(150, 16), flouFond: 4}, sujet: N, rayon: 1},
	{nom: "pierre-nuit-bougies", de: devantPierre(6.5, 3.2, -1.5), vers: [DPD.pierre[0], 2.8, DPD.pierre[2]], fov: 42, props: {moment: "apres"}, ecl: ECL_DPD.apres(160), sujet: [DPD.pierre[0], 3, DPD.pierre[2]], rayon: 3},
	// ======================================================== flash de la porte qui cède
	{nom: "flash-porte-0.3s", ...PORTE_CAM, props: {porte: 0.9}, ecl: {...ECL_DPD.porte(25), flouFond: 3}, monde: () => <EclatPorte age={0.3} />, flash: 0.3, sujet: [0, 5, 47.5], rayon: 6},
];

const Scene: React.FC<{v: VueDPD; t: number}> = ({v, t}) => {
	const pret = usePret4();
	const P: Perso4Props[] = (v.acteurs ?? []).map((a, i) => ({nom: "A" + i, ouverts: true, pos: a.pos, lacet: a.lacet, t, ampl: 0, ...a.tenue, expr: a.expr ?? "neutre", a: a.a}));
	const vue: Vue4 = {de: new THREE.Vector3(...v.de), vers: new THREE.Vector3(...v.vers), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 {...(v.ecl ?? ECL_DPD.apres(25)) as Eclairage4Props} cible={v.sujet ?? v.vers} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<PrairieDP t={t} {...v.props} />
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} {...P[i]} />)}
			{v.monde?.(t)}
		</>
	);
};
export const N_TEST_DPD = VUES_DPD.length;
export const TestDixPasDehors: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDPD>; nom?: string};
	const base = ip.nom ? VUES_DPD.find((v) => v.nom === ip.nom)! : VUES_DPD[Math.min(f, VUES_DPD.length - 1)];
	const v = {...base, ...(ip.vue ?? {})};
	const t = v.t ?? 1.3;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={v} t={t} />
			</ThreeCanvas>
			{v.flash !== undefined && <FlashChaud age={v.flash} />}
		</AbsoluteFill>
	);
};
