// Fiche des nouveaux personnages de « La corde de lettres » (v09, ville-absurde, 19/12/2026) : Céleste, Mathilde, le facteur d'en haut,
// figurants d'en haut et d'en bas, en pied (face, 3/4, profil, dos), têtes en gros plan (face, 3/4, profil), expressions de Céleste,
// Mathilde dans son fauteuil, et une rangée d'échelle avec Léo et le maire. Une image par vue (1080 × 1080).
// Rendu : ../../node_modules/.bin/remotion render src/index-fiche-corde.tsx FicheCorde <dossier> --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_corde.py persos <dossier> episodes/v09-corde-p1/fiches/personnages.jpg
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {CELESTE, FACTEUR_HAUT, MATHILDE, MathildeAuFauteuil, POSE_PARAPLUIE, TAILLE_MATHILDE, figurantBas, figurantHaut} from "./TroupeCorde";
import {LEO, MAIRE} from "./TroupeVille";

type Vue = {nom: string; tn?: Tenue4; lacet?: number; expr?: Perso4Props["expr"]; cadre: "pied" | "tete" | "groupe" | "fauteuil" | "fauteuilTete"; a?: Perso4Props["a"]};
const PIED = [0, 40, 90, 180], TETE = [0, 35, 90];
const pieds = (n: string, tn: Tenue4, a?: Perso4Props["a"]): Vue[] => PIED.map((l) => ({nom: `${n} pied ${l}`, tn, lacet: l, cadre: "pied", a}));
const tetes = (n: string, tn: Tenue4, expr: Perso4Props["expr"] = "sourire"): Vue[] => TETE.map((l) => ({nom: `${n} tete ${l}`, tn, lacet: l, cadre: "tete", expr}));
export const VUES_CORDE: Vue[] = [
	...pieds("celeste", CELESTE), ...tetes("celeste", CELESTE),
	...(["joie", "surpris", "peur", "triste", "sourire"] as const).map((e): Vue => ({nom: `celeste ${e}`, tn: CELESTE, lacet: 25, cadre: "tete", expr: e})),
	{nom: "celeste tete dos", tn: CELESTE, lacet: 160, cadre: "tete"},
	...pieds("mathilde", MATHILDE), ...tetes("mathilde", MATHILDE, "neutre"),
	{nom: "mathilde fauteuil", cadre: "fauteuil", lacet: 35}, {nom: "mathilde fauteuil tete", cadre: "fauteuilTete", lacet: 30},
	...pieds("facteur", FACTEUR_HAUT), ...tetes("facteur", FACTEUR_HAUT, "joie"),
	...[1, 2, 3, 4, 5, 6, 7, 8].map((g): Vue => ({nom: `haut${g}`, tn: figurantHaut(g), lacet: 30, cadre: "pied"})),
	...[1, 2, 3, 4, 5, 6].map((g): Vue => ({nom: `bas${g}`, tn: figurantBas(g, {parapluie: g >= 5}), lacet: g >= 5 ? -30 : 30, cadre: "pied", a: g >= 5 ? POSE_PARAPLUIE : undefined})),
	{nom: "bas5 parapluie face", tn: figurantBas(5, {parapluie: true}), lacet: 0, cadre: "pied", a: POSE_PARAPLUIE},
	{nom: "bas6 parapluie tete", tn: figurantBas(6, {parapluie: true}), lacet: -25, cadre: "tete", a: POSE_PARAPLUIE},
	{nom: "echelle", cadre: "groupe"},
];
export const N_FICHE_CORDE = VUES_CORDE.length;

const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	if (v.cadre === "groupe") {
		const rang: [Tenue4, number][] = [[LEO, -6.6], [CELESTE, -2.2], [MAIRE, 2.2], [MATHILDE, 6.6]];
		return (<><Studio /><Cam4 v={{de: V(0, 3.2, 110), vers: V(0, 3.0, 0), fov: 8}} k={0} t={0} />
			{pret && rang.map(([tn, x], i) => <Perso4 key={i} nom={"G" + i} ouverts pos={[x, 0, 0]} lacet={0} t={t} ampl={0} {...tn} expr="sourire" />)}</>);
	}
	if (v.cadre === "fauteuil" || v.cadre === "fauteuilTete") {
		const T = TAILLE_MATHILDE, tete = v.cadre === "fauteuilTete";
		const l = (v.lacet ?? 0) * Math.PI / 180, d = tete ? 30 : 60, cy = tete ? 0.07 + (2 + 2 + 0.6) * T : 2.6;
		return (<><Studio /><Cam4 v={{de: V(Math.sin(l) * d, cy + (tete ? 0.4 : 1.5), Math.cos(l) * d + 1), vers: V(0, cy, tete ? 0.6 : 1), fov: tete ? 5 : 9}} k={0} t={0} />
			{pret && <MathildeAuFauteuil t={t} expr="neutre" bascule={0} />}</>);
	}
	const tn = v.tn!, T = tn.taille ?? 1;
	const haut = !!v.a && v.nom.startsWith("bas");
	const vue = v.cadre === "tete" ? {de: V(0, 4.7 * T, 40), vers: V(0, 4.55 * T + (haut ? 0.9 : 0), 0), fov: (haut ? 7.5 : 4.4) * T} : {de: V(0, haut ? 3.9 : 2.95, 70), vers: V(0, haut ? 3.9 : 2.95, 0), fov: haut ? 7.4 : 5.6};
	return (<><Studio /><Cam4 v={vue} k={0} t={0} />
		{pret && <Perso4 nom="F" ouverts pos={[0, 0, 0]} lacet={v.lacet ?? 0} t={t} ampl={0} {...tn} a={v.a} expr={v.expr ?? "neutre"} />}</>);
};
export const FicheCorde: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string};
	const v = ip.nom ? VUES_CORDE.find((x) => x.nom === ip.nom)! : VUES_CORDE[Math.min(f, N_FICHE_CORDE - 1)];
	return (<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={1080} height={1080} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Scene v={v} /></ThreeCanvas>
	</AbsoluteFill>);
};
