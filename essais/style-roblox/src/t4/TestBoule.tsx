// Contrôle des références de « La boule à neige » (v06, ville-absurde, 18/12/2026) : une image 9:16 par vue, cadrages proches des
// plans de `episodes/v06-boule-neige-p1/plan-fabrication.md`. Coordonnées LOCALES de LieuBoule (`BOULE.O` ajouté).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestBoule episodes/v06-boule-neige-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_boule.py → episodes/v06-boule-neige-p1/fiches/references-boule.jpg ;
// `--props='{"nom":"…"}'` (une vue) ou `{"vue":{…}}` (surcharge) pour déboguer.
// Pièges : Cam4 doit recevoir `near`/`far` (salon jusqu'à ~9 000 unités : far 30 000 ; dehors near ≥ 5, dedans 0,1 ; `aNear` pour la
// traversée du verre) ; dehors, `plageNette` 160 (sinon seule une tranche de 3 unités de la boule est nette) ; dedans, le flou du
// salon vient du verre (`verre.flouSalon`), pas de la profondeur de champ.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {BOULE, ECL_BOULE, LieuBoule, PropsLieuBoule, cm, eclAllumage, surSphere} from "./LieuBoule";
import {FeuilleVivants, LeoAuVerre, MainEnfant, etatSecousse, poseEmporte} from "./AccessoiresBoule";
import {LEO_HIVER, figurantHiver} from "./TroupeHiver";

type Acteur = {tn: Tenue4; p: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; roulis?: number; incline?: [number, number]};
type Vue = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujet?: V3; rayon?: number; near?: number; penche?: number;
	t?: number; secousse?: number; lieu?: Partial<PropsLieuBoule>; acteurs?: Acteur[]; extra?: (t: number) => React.ReactNode};
const C = BOULE.C, top = BOULE.sommet;
const sec = (u: number): Partial<PropsLieuBoule> => {const s = etatSecousse(u); return {pose: s.pose, tempete: s.tempete, main: <MainEnfant {...s.main} />};};
const teteColle = surSphere(59, 2, -2);

export const VUES_BOULE: Vue[] = [
	// 0a : la boule sur la commode, le sapin du salon flou derrière
	{nom: "0a-large", de: cm(110, 104, 45), vers: cm(-26, 99, 4), fov: 30, flou: 8, near: 20, ecl: ECL_BOULE.dehors, sujet: C},
	{nom: "0a-proche", de: cm(24, 100, 36), vers: [0, 60, 0], fov: 38, flou: 8, near: 10, ecl: ECL_BOULE.dehors, sujet: C},
	// 13a : vue basse de 3/4, le socle en bois et le col de laiton
	{nom: "13a-socle", de: cm(36, 90, 40), vers: [0, 20, 0], fov: 40, flou: 2, near: 10, ecl: ECL_BOULE.dehors, sujet: C},
	// 0b : la caméra entre dans la boule
	{nom: "0b-entree-1", de: [0, 150, 175], vers: [0, 40, -10], fov: 46, near: 2, ecl: {...ECL_BOULE.dehorsProche, plageNette: 400}, sujet: [0, 40, 0]},
	{nom: "0b-entree-2", de: [0, 122, 80], vers: [0, 6, -12], fov: 50, near: 0.5, ecl: ECL_BOULE.dedans, sujet: [0, 8, 0]},
	{nom: "0b-entree-3", de: [0, 58, 62], vers: [0, 8, 2], fov: 50, near: 0.3, ecl: ECL_BOULE.dedans, sujet: [0, 8, 2]},
	// la ville avec le verre au-dessus
	{nom: "4a-sapin-verre", de: [18, 4.5, 50], vers: [-2, 46, -14], fov: 52, ecl: ECL_BOULE.dedans, sujet: [0, 12, 0]},
	{nom: "1a-rue", de: [3, 5.5, 86], vers: [0, 14, 10], fov: 46, ecl: ECL_BOULE.dedans, sujet: [0, 8, 40],
		acteurs: [{tn: figurantHiver(3), p: [-4, 0, 66], lacet: 150}, {tn: figurantHiver(8), p: [5, 0, 58], lacet: -160}]},
	// 9 : le salon vu de dedans, à travers le verre (flou, puis mise au point)
	{nom: "9a-salon-flou", de: surSphere(30, -10, -8), vers: cm(-128, 130, 30), fov: 40, ecl: ECL_BOULE.dedans, sujet: [0, 60, 0], lieu: {verre: {flouSalon: 0.9}}},
	{nom: "9a-sapin-net", de: surSphere(30, -10, -8), vers: cm(-128, 130, 30), fov: 44, ecl: ECL_BOULE.dedans, sujet: [0, 60, 0], lieu: {verre: {flouSalon: 0.08}}},
	{nom: "9c-cheminee", de: surSphere(22, 4, -7), vers: cm(0, 60, 460), fov: 36, ecl: ECL_BOULE.dedans, sujet: [0, 60, 0], lieu: {verre: {flouSalon: 0.25}}},
	// 2b : la main d'enfant (pyjama à étoiles) qui saisit et secoue
	{nom: "2b-main-arrive", de: cm(24, 112, 118), vers: [-60, 140, 0], fov: 42, flou: 2, near: 20, ecl: ECL_BOULE.dehors, sujet: C, t: 0.38, lieu: sec(0.38)},
	{nom: "2b-main-saisit", de: cm(24, 112, 118), vers: [-20, 120, 0], fov: 42, flou: 2, near: 20, ecl: ECL_BOULE.dehors, sujet: C, t: 0.62, lieu: sec(0.62)},
	{nom: "2b-main-secoue", de: cm(24, 112, 118), vers: [0, 220, 0], fov: 44, flou: 2, near: 20, ecl: ECL_BOULE.dehors, sujet: C, t: 1.06, lieu: sec(1.06)},
	{nom: "2b-main-gp", de: cm(16, 106, 30), vers: [30, 150, 0], fov: 40, flou: 2, near: 10, ecl: ECL_BOULE.dehorsProche, sujet: [30, 150, 0], t: 0.7, lieu: sec(0.7)},
	// 2c : dedans pendant la secousse : tempête, la ville penche
	{nom: "2c-tempete", de: [22, 10, 56], vers: [0, 22, 0], fov: 50, penche: 24, secousse: 0.4, ecl: ECL_BOULE.dedansTempete, sujet: [0, 10, 10], t: 1.4, lieu: {tempete: 1}},
	// 8a : Léo emporté avec les flocons
	{nom: "8a-emporte", de: [16, 64, 40], vers: [5, 62, 18], fov: 40, flou: 1.5, ecl: ECL_BOULE.dedansProche, sujet: [5, 64.6, 18], rayon: 3, t: 1.7, lieu: {tempete: 0.75},
		acteurs: [{tn: LEO_HIVER, p: [5, 60, 18], lacet: 30, a: poseEmporte(1.7), expr: "choque", roulis: 25}]},
	// 8b : Léo collé en haut du verre, vu de dehors à travers lui
	{nom: "8b-leo-colle", de: [40, 170, 60], vers: surSphere(59, 2, -2), fov: 30, near: 1, ecl: {...ECL_BOULE.dehorsProche, plageNette: 40}, sujet: teteColle, rayon: 3,
		lieu: {verre: {loupe: 0.2, reflet: 1.6}}, extra: (t) => <LeoAuVerre tenue={LEO_HIVER} lat={58} lon={0} t={t} expr="douleur" buee={0.7} />},
	// 14b : la fissure au sommet, de dedans puis de dehors
	{nom: "14b-fissure-dedans", de: [5, 150, 9], vers: [0, 165, 0], fov: 40, ecl: ECL_BOULE.dedans, sujet: top, lieu: {verre: {fissure: 1, flouSalon: 0.7}, rai: 1}},
	{nom: "14a-monte-fissure", de: [10, 96, 34], vers: [0, 165, 0], fov: 48, ecl: ECL_BOULE.dedans, sujet: top, lieu: {verre: {fissure: 1}, rai: 1}},
	{nom: "fissure-dehors", de: [8, 208, 12], vers: [0, 165, 0], fov: 36, near: 1, ecl: {...ECL_BOULE.dehorsProche, plageNette: 40}, sujet: top, lieu: {verre: {fissure: 1}}},
	// 22a / 24a : la feuille plaquée contre le verre, à l'envers de dedans, à l'endroit de dehors
	{nom: "22a-feuille-dedans", de: [0, 46, -84], vers: [0, 80, 112], fov: 64, ecl: ECL_BOULE.dedansNuit, sujet: [0, 40, 60], lieu: {verre: {flouSalon: 0}, lampe: 1, dehors: <FeuilleVivants retro={1} />, reverberes: 1}},
	{nom: "24a-feuille-dehors", de: cm(0, 96, 70), vers: [0, 72, 125], fov: 30, near: 10, ecl: {...eclAllumage(1), plageNette: 200}, sujet: [0, 72, 125], lieu: {dehors: <FeuilleVivants />}},
	// 21a : minuit, lampe éteinte
	{nom: "21a-nuit", de: cm(40, 110, 80), vers: [0, 60, 0], fov: 40, flou: 2, near: 20, ecl: ECL_BOULE.dehorsNuit, sujet: C, lieu: {lampe: 0, sapinSalon: 0, feu: 0.15, guirlandes: 0}},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? 1.3, O = BOULE.O;
	const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40, near: v.near ?? 0.1, far: 30000, penche: v.penche, secousse: v.secousse}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.acteurs?.length || v.extra ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			<LieuBoule t={t} {...v.lieu}>
				{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={a.p} lacet={a.lacet} t={t} ampl={0} {...a.tn} expr={a.expr ?? "neutre"} a={a.a} roulis={a.roulis} incline={a.incline} />)}
				{v.extra?.(t)}
			</LieuBoule>
		</group>
	</>);
};
export const N_TEST_BOULE = VUES_BOULE.length;
export const TestBoule: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string};
	const base = ip.nom ? VUES_BOULE.find((v) => v.nom === ip.nom)! : VUES_BOULE[Math.min(f, VUES_BOULE.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
