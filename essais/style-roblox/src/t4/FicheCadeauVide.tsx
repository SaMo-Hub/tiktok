// Grande fiche de « Le cadeau vide » (Anime Cube, 18/12/2026) : tous les nouveaux personnages, Milo comme étalon d'échelle.
// Images (P = 7 personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 trois gros plans par personnage (expressions ; pour l'Homme de suie : visage, contre-plongée, poignet au ruban) ;
// 11P → 12P-1 un plan par personnage sur la place la nuit du 24 (lumière de scène) ; puis les extras (`EXTRAS`).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheCadeauVide out/t4/cadeau-vide/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_cadeau_vide.py fiche → out/t4/cadeau-vide/fiche.jpg (+ fiche-visages.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {MILO} from "./Troupe4";
import {ECL_CV} from "./LieuxCadeauVide";
import {TROUPE_CADEAU_VIDE, adoCeremonie, anselmeSuie, bonhommeSuie, figurantHiver, gaspardFeu, gaspardGlace, piaEtoile, SAM, ANSELME_VIEUX} from "./TroupeCadeauVide";
import {BonhommeSuie} from "./AccessoiresCadeauVide";
import {BoiteRuban, PORTE_BOITE, posBoite} from "./ObjetsCadeauVide";
import type {Expr} from "./Visage4";

export const FICHE_CV: [string, string, Tenue4][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_CADEAU_VIDE];
const P = FICHE_CV.length, LACETS = [0, 40, 90, 180];
const SUIE = 5; // index de l'Homme de suie dans FICHE_CV
const EXPR3: Record<string, Expr[]> = {Milo: ["neutre", "colere", "surpris"], Sam: ["neutre", "triste", "determine"], Pia: ["neutre", "sourire", "surpris"], Gaspard: ["neutre", "moqueur", "colere"],
	"Mère de Sam": ["neutre", "sourire", "triste"], "Anselme vieux": ["neutre", "triste", "surpris"]} as Record<string, Expr[]>;
export const exprFicheCV = (nom: string): Expr[] => EXPR3[nom] ?? (["neutre", "neutre", "neutre"] as Expr[]);
const I_TETES = P * 4, I_EXPR = P * 8, I_SCENE = P * 11, I_EXTRA = P * 12;
/** Extras (après les plans de scène) : [nom, rendu]. */
type Extra = {nom: string; scene?: boolean; f: () => React.ReactElement};
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
/** Hauteur de cadrage : la taille, plus le haut-de-forme de l'Homme de suie. */
const cadre = (i: number) => (FICHE_CV[i][2].taille ?? 1) * (i === SUIE ? 1.22 : 1);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
const BRAS_RUBAN = {brasG: [62, -6, 40, 20] as [number, number, number, number], brasD: [6, 8] as [number, number]};
/** Caméra de gros plan sur le ruban du poignet gauche (calculée sur la main réelle) : `pos`, `lacet` du personnage. */
const camPoignet = (pos: V3, lacet: number, tenue: Tenue4, dist = 9) => {
	const pp: Perso4Props = {nom: "S", pos, lacet, t: t0, ampl: 0, ...tenue, a: BRAS_RUBAN};
	const r = new THREE.Vector3(0, 0.4, 0).applyMatrix4(repereMain4(pp, 1));
	const L = THREE.MathUtils.degToRad(lacet + 75), d = new THREE.Vector3(Math.sin(L), 0.35, Math.cos(L)).normalize().multiplyScalar(dist);
	return {de: [r.x + d.x, r.y + d.y, r.z + d.z] as V3, vers: [r.x, r.y, r.z] as V3, fov: 30};
};
const EXTRAS: Extra[] = [
	// 0-1 : l'Homme de suie, manteau ouvert (lumières des pouvoirs) ; puis à moitié éteintes
	{nom: "suie-ouvert", f: () => studio({de: [0, 6.2, 60], vers: [0, 6.2, 0], fov: 11.5}, <Perso4 nom="S" ouverts pos={[0, 0, 0]} lacet={0} t={t0} ampl={0} {...anselmeSuie(t0, {ouvert: 1, eteintes: 0})} a={{brasD: [30, 60, 20], brasG: [30, 60, 20]}} />)},
	{nom: "suie-ouvert-scene", scene: true, f: () => <Scene tenue={anselmeSuie(t0, {ouvert: 1, eteintes: 0.55})} T={1.6 * 1.22} a={{brasD: [30, 60, 20], brasG: [30, 60, 20]}} />},
	// 2-3 : poignet d'Anselme au ruban, gros plan (studio puis nuit)
	{nom: "poignet", f: () => studio(camPoignet([0, 0, 0], 0, anselmeSuie(t0)), <Perso4 nom="S" ouverts pos={[0, 0, 0]} lacet={0} t={t0} ampl={0} {...anselmeSuie(t0)} a={BRAS_RUBAN} />)},
	{nom: "poignet-scene", scene: true, f: () => <Scene tenue={anselmeSuie(t0)} T={1.6} a={BRAS_RUBAN} poignet />},
	// 4 : Sam tient la boîte ouverte (ruban blanc), 5 : Pia et son étoile, 6 : Gaspard bonnet en feu, 7 : Gaspard et sa glace
	{nom: "sam-boite", f: () => {const pp = {nom: "S", pos: [0, 0, 0] as V3, lacet: 0, t: t0, ampl: 0, ...SAM, a: PORTE_BOITE}; const b = posBoite(pp, 0.8); return studio({de: [0, 7.2, 30], vers: [0, 3.9, 0], fov: 14}, <><Perso4 {...pp} ouverts expr="choque" /><BoiteRuban p={b.p} ry={b.ry} s={0.8} ouvert={1} ruban="blanc" fondGrave t={t0} /></>);}},
	{nom: "pia-etoile", f: () => studio({de: [0, 5.0, 34], vers: [0, 4.4, 0], fov: 12}, <Perso4 nom="P" ouverts pos={[0, 0, 0]} lacet={-15} t={t0} ampl={0} {...piaEtoile(t0, 1)} expr="sourire" />)},
	{nom: "gaspard-feu", f: () => studio({de: [0, 5.4, 34], vers: [0, 5.0, 0], fov: 12}, <Perso4 nom="G" ouverts pos={[0, 0, 0]} lacet={10} t={t0} ampl={0} {...gaspardFeu(0.8)} expr="choque" a={{brasD: [150, 20, 30], brasG: [150, 20, 30]}} />)},
	{nom: "gaspard-glace", f: () => studio({de: [0, 4.6, 34], vers: [-0.6, 4.0, 0], fov: 12}, <Perso4 nom="G" ouverts pos={[0, 0, 0]} lacet={20} t={t0} ampl={0} {...gaspardGlace(t0, 1)} expr="moqueur" a={{brasD: [75, 20, 50, 30], brasG: [6, 8]}} />)},
	// 8 : trois bonshommes de suie, 9 : ados de cérémonie et figurants d'hiver
	{nom: "bonshommes", scene: true, f: () => <Scene bonshommes cam={{de: [0, 5.5, 29], vers: [0, 3.4, 13], fov: 40}} />},
	{nom: "figurants", f: () => studio({de: [0, 2.95, 90], vers: [0, 2.95, 0], fov: 13}, <>{[0, 1, 2, 3].map((i) => <Perso4 key={i} nom={"C" + i} ouverts pos={[(i - 3.5) * 2.6, 0, 0]} lacet={[0, 15, -10, 20][i]} t={t0} ampl={0} {...adoCeremonie(i)} expr="neutre" />)}{[0, 1, 2, 3].map((i) => <Perso4 key={"h" + i} nom={"H" + i} ouverts pos={[(i + 0.5) * 2.6, 0, 0]} lacet={[0, -15, 10, -20][i]} t={t0} ampl={0} {...figurantHiver(40 + i * 3)} expr="neutre" />)}</>)},
	{nom: "vieux-genou", scene: true, f: () => <Scene tenue={ANSELME_VIEUX} T={0.97} a={{jambeD: [-80, 90], jambeG: [10, 90], racine: [-1.3, 0, 0], brasD: [10, 10], brasG: [20, 10, 30]}} cam={{de: [2.5, 3.8, 23], vers: [-2, 2.8, 14], fov: 26}} />},
];
export const N_FICHE_CV = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), t = t0;
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, i = k >> 2, [, , tenue] = FICHE_CV[i], lacet = LACETS[k % 4], C = cadre(i), T = tenue.taille ?? 1;
		const v = pied ? {de: [0, 2.95 * C, 70] as V3, vers: [0, 2.95 * C, 0] as V3, fov: 5.6 * C} : {de: [0, 4.42 * T + (i === SUIE ? 0.9 : 0), 40] as V3, vers: [0, 4.42 * T + (i === SUIE ? 0.9 : 0), 0] as V3, fov: 3.4 * T * (i === SUIE ? 1.5 : 1)};
		return studio(v, <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" />);
	}
	const j = f - I_EXPR, i = Math.floor(j / 3), [nom, , tenue] = FICHE_CV[i], T = tenue.taille ?? 1;
	if (i === SUIE) {
		const e = j % 3;
		if (e === 0) return studio({de: [0, 4.42 * T + 0.5, 40], vers: [0, 4.42 * T + 0.5, 0], fov: 3.6 * T}, <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...tenue} />);
		if (e === 1) return studio({de: [3, 2.0, 22], vers: [0, 7.4, 0], fov: 24}, <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={8} t={t} ampl={0} {...tenue} a={{brasD: [70, 30, 30], brasG: [6, 8]}} />);
		return studio(camPoignet([0, 0, 0], 0, tenue), <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...tenue} a={BRAS_RUBAN} />);
	}
	const e = exprFicheCV(nom)[j % 3];
	return studio({de: [4 * T, 4.42 * T, 39.8], vers: [0, 4.42 * T, 0], fov: 3.1 * T}, <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...tenue} expr={e} />);
};

/** Plan sur la place la nuit du 24 (préréglage `placeProche`), personnage à (−2, 0, 10), sapin derrière. */
const Scene: React.FC<{tenue?: Tenue4; T?: number; a?: React.ComponentProps<typeof Perso4>["a"]; cam?: {de: V3; vers: V3; fov: number}; bonshommes?: boolean; poignet?: boolean}> = ({tenue, T = 1, a, cam, bonshommes, poignet}) => {
	const pret = usePret4(), t = t0, L = LIEUX.cvPlace, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Pp: V3 = [-2, 0, 14], sujet: V3 = bonshommes ? [0, 3.4, 13] : [Pp[0], 4.7 * T, Pp[2]];
	const c = poignet && tenue ? (() => {const k = camPoignet(w(Pp), 12, tenue); return {de: k.de.map((v, i) => v - O[i]) as V3, vers: k.vers.map((v, i) => v - O[i]) as V3, fov: k.fov};})() : cam ?? {de: [-0.4, 5.0 * T + 0.3, 14 + 11.5 * T], vers: [Pp[0], 3.0 * T + 0.4, Pp[2]], fov: 30};
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={{de: V(...w(c.de)), vers: V(...w(c.vers)), fov: c.fov}} k={0} t={t} />
		<Eclairage4 amb="nuit" {...ECL_CV.placeProche} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.6 * T} flou={poignet ? 0 : 1.2} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><Lieu t={t} heure={22} suie={bonshommes ? 1 : 0} /></group>
		{pret && tenue && <Perso4 nom="S" ouverts pos={w(Pp)} lacet={12} t={t} ampl={0} {...tenue} expr="neutre" a={a} />}
		{bonshommes && [[-4, 0, 13], [0.5, 0, 11.5], [4.6, 0, 13.5]].map((p, i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 1)} p={w(p as V3)} ry={[0.4, 0, -0.4][i]} t={t + i} bras={i === 1 ? 0.6 : 0.2} />)}
	</>);
};
const SceneI: React.FC<{i: number}> = ({i}) => {const [, , tenue] = FICHE_CV[i]; return <Scene tenue={tenue} T={cadre(i)} />;};

export const FicheCadeauVide: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_CV - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null, scene = (f >= I_SCENE && f < I_EXTRA) || (ex && ex.scene);
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}>{ex ? ex.f() : <SceneI i={f - I_SCENE} />}</ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
export const NOMS_EXTRAS_CV = EXTRAS.map((e) => e.nom);
