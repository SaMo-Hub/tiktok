// Grande fiche de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026) : tous les nouveaux héros, Thor et Fatalis (a49), Milo comme étalon.
// Images (P personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 trois gros plans par personnage (expressions ; masques : face, 3/4, profil serrés) ; puis les extras (`EXTRAS`).
// Rendu : ../../node_modules/.bin/remotion render src/index-a50.tsx FicheDoomsdayP1 out/t4/doomsday-p1/fiche --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_doomsday_p1.py fiche → out/t4/doomsday-p1/fiche.jpg (+ fiche-gros-plans.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {MILO} from "./Troupe4";
import {TenueDD, fatalis} from "./TroupeDoomsday";
import {BEN, CAP, CAP_SANS_BOUCLIER, JOHNNY, PANTHERE, REED, SPIDEY, SPIDEY_DECHIRE, STRANGE, SUE, TONY, TROUPE_DOOMSDAY_P1, WOLVERINE, bouclierMain, fatalisDemasque, torche, wolverine} from "./TroupeDoomsdayP1";
import {BouclierCap, Embrase, Invisible} from "./ObjetsDoomsdayP1";
import {BrasElastique, ChampForce, FlammesCorps, TirToile} from "./FXDoomsday";
import type {Expr} from "./Visage4";

export const FICHE_DDP1: [string, string, TenueDD][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_DOOMSDAY_P1];
const P = FICHE_DDP1.length, LACETS = [0, 40, 90, 180];
const MASQUES = new Set(["Black Panther", "Spider-Man", "Wolverine", "La Torche (feu)", "La Torche (vert)", "Fatalis"]);
const FEU = (nom: string) => nom.startsWith("La Torche (");
const P4 = (nom: string, p: Perso4Props) => FEU(nom) ? <Embrase><Perso4 {...p} /></Embrase> : <Perso4 {...p} />;
const EXPR3: Record<string, Expr[]> = {Milo: ["neutre", "colere", "surpris"], "Captain America": ["determine", "colere", "surpris"], "Doctor Strange": ["neutre", "determine", "surpris"],
	"Mr Fantastique": ["neutre", "sourire", "surpris"], "Femme invisible": ["neutre", "determine", "peur"], "La Torche": ["moqueur", "sourire", "surpris"],
	"La Chose": ["neutre", "colere", "surpris"], "Spider-Man (déchiré)": ["peur", "choque", "triste"], "Fatalis démasqué": ["neutre", "moqueur", "triste"], Thor: ["determine", "colere", "douleur"]} as Record<string, Expr[]>;
const I_TETES = P * 4, I_EXPR = P * 8, I_EXTRA = P * 11;
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
const pp = (tenue: TenueDD, o: Partial<Perso4Props> = {}): Perso4Props => ({nom: "X", pos: [0, 0, 0], lacet: 0, t: t0, ampl: 0, ouverts: true, ...tenue, ...o} as Perso4Props);
const tip = (p: Perso4Props, cote: 1 | -1, d = 0.3): V3 => {const v = new THREE.Vector3(0, -d, 0).applyMatrix4(repereMain4(p, cote)); return [v.x, v.y, v.z];};
type Extra = {nom: string; f: () => React.ReactElement};
/** Gros plan de tête : `lacet` du personnage, caméra de face à 10 unités, fov 30. */
const gp = (tenue: TenueDD, lacet: number, expr: Expr = "neutre", o: Partial<Perso4Props> = {}) => {const T = tenue.taille ?? 1; return studio({de: [0, 4.7 * T, 10], vers: [0, 4.7 * T - 0.05, 0], fov: 22}, <Perso4 {...pp(tenue, {lacet, expr, ...o})} />);};
const EXTRAS: Extra[] = [
	// pilosité et masques en très gros plan : face, 3/4, profil
	...([["tony", TONY], ["strange", STRANGE], ["reed", REED], ["cap", CAP], ["wolverine", WOLVERINE], ["spidey-dechire", SPIDEY_DECHIRE], ["panthere", PANTHERE], ["ben", BEN]] as [string, TenueDD][])
		.flatMap(([n, t]) => [0, 35, 75].map((l) => ({nom: `gp-${n}-${l}`, f: () => gp(t, l, n === "spidey-dechire" ? "peur" : "neutre")}))),
	{nom: "gp-tony-parle", f: () => gp(TONY, 15, "moqueur", {parle: 0.6})},
	{nom: "gp-tony-vert", f: () => gp(fatalisDemasque(t0, {leve: null, vert: 1}), 10, "moqueur")},
	{nom: "gp-strange-parle", f: () => gp(STRANGE, 15, "determine", {parle: 0.7})},
	// le casque de Fatalis qui se lève (0 / 0,35 / 0,7 / 1), de 3/4 face
	...[0, 0.35, 0.7, 1].map((k) => ({nom: `fatalis-leve-${k}`, f: () => studio({de: [2.5, 6.4, 13], vers: [0, 6.1, 0], fov: 30}, <Perso4 {...pp(fatalisDemasque(t0, {leve: k}), {lacet: 12, expr: "neutre", a: {brasD: [150 * Math.min(1, k * 2 + 0.3), 10, 60 * (1 - k), 0]}})} />)})),
	// Captain : lancer du bouclier (main droite), bouclier sur le doigt de Fatalis
	{nom: "cap-lance", f: () => studio({de: [4, 4.5, 30], vers: [0, 3.6, 0], fov: 22}, <Perso4 {...pp({...CAP_SANS_BOUCLIER, objetD: bouclierMain()}, {lacet: -30, expr: "colere", a: {brasD: [70, 60, 90, 80], brasG: [60, -10, 30], taille: [8, 0, 18]}})} />)},
	{nom: "bouclier-doigt", f: () => {const p = pp(fatalis(t0, {yeux: 1}), {lacet: 20, a: {brasD: [168, 6, 0], brasG: [8, 8]}}); const b = tip(p, -1, 0.32);
		return studio({de: [3, 7, 26], vers: [0, 6.5, 0], fov: 30}, <><Perso4 {...p} /><group position={[b[0], b[1] + 0.03, b[2]]} rotation={[-Math.PI / 2, 0, 0.5]}><BouclierCap /></group></>);}},
	// Wolverine griffes sorties (gros plan du poing), Black Panther en garde
	{nom: "wolverine-griffes", f: () => studio({de: [3, 4.2, 16], vers: [0, 3.4, 0], fov: 26}, <Perso4 {...pp(wolverine(1, 0.6), {lacet: 10, expr: "colere", a: {brasD: [80, 30, 70, 60], brasG: [80, 30, 70, 60]}})} />)},
	{nom: "panthere-garde", f: () => studio({de: [2, 4, 30], vers: [0, 3.4, 0], fov: 22}, <Perso4 {...pp(PANTHERE, {lacet: -15, a: {brasD: [70, 40, 80, 70], brasG: [70, 40, 80, 70], jambeD: [-20, 30], jambeG: [20, 10], racine: [-0.3, 10, 0]}})} />)},
	// Mr Fantastique : bras qui s'étire ; la Femme invisible qui disparaît, champ de force
	{nom: "reed-bras", f: () => {const p = pp(REED, {lacet: 60, expr: "determine", a: {brasD: [90, 0, 0], brasG: [8, 8]}}); const m = tip(p, -1, 0.0);
		return studio({de: [6, 4.5, 34], vers: [-6, 4.4, 0], fov: 32}, <><Perso4 {...p} /><BrasElastique de={m} vers={[m[0] - 12, m[1] + 0.6, m[2] + 1]} t={t0} /></>);}},
	{nom: "sue-invisible", f: () => studio({de: [0, 4.2, 30], vers: [0, 3.8, 0], fov: 22}, <><Invisible k={0.8} t={t0}><Perso4 {...pp(SUE, {nom: "S", lacet: 10, expr: "determine"})} /></Invisible><group position={[-3.4, 0, 0]}><Perso4 {...pp(SUE, {nom: "S2", lacet: 10, expr: "determine"})} /></group></>)},
	{nom: "sue-champ", f: () => studio({de: [0, 4.6, 36], vers: [0, 4.0, 0], fov: 24}, <><Perso4 {...pp(SUE, {lacet: 0, expr: "determine", a: {brasD: [95, 30, 10], brasG: [95, 30, 10]}})} /><ChampForce p={[0, 4, 0.5]} r={4.2} k={1} t={t0} /></>)},
	// la Torche embrasée, orange puis verte
	{nom: "torche-feu", f: () => studio({de: [0, 4.6, 30], vers: [0, 4.0, 0], fov: 24}, <><Embrase><Perso4 {...pp(torche(), {lacet: 10, a: {brasD: [70, 20, 10], brasG: [20, 10]}})} /></Embrase><FlammesCorps centre={[0, 0, 0]} t={t0} /></>)},
	{nom: "torche-vert", f: () => studio({de: [0, 4.6, 30], vers: [0, 4.0, 0], fov: 24}, <><Embrase><Perso4 {...pp(torche(true), {lacet: 10, a: {brasD: [20, 20, 10], brasG: [20, 10]}})} /></Embrase><FlammesCorps centre={[0, 0, 0]} t={t0} vert={1} /></>)},
	// Spider-Man : tir de toile ; échelle contre la Chose
	{nom: "spidey-toile", f: () => {const p = pp(SPIDEY, {lacet: 70, a: {brasD: [100, 0, 0, 0, -40], brasG: [8, 8]}}); const m = tip(p, -1, 0.3);
		return studio({de: [4, 4.6, 34], vers: [-6, 5, 0], fov: 30}, <><Perso4 {...p} /><TirToile de={m} vers={[m[0] - 14, m[1] + 4, m[2] - 1]} k={1} t={t0} /></>);}},
	{nom: "echelle", f: () => studio({de: [0, 4.6, 64], vers: [0, 4.2, 0], fov: 22}, <>
		{([[CAP, -12], [STRANGE, -9], [PANTHERE, -6], [WOLVERINE, -3.3], [REED, -0.8], [SUE, 1.6], [JOHNNY, 4], [BEN, 7], [SPIDEY, 10.4], [fatalis(t0), 13.4]] as [TenueDD, number][]).map(([t, x], i) =>
			<Perso4 key={i} {...pp(t, {nom: "E" + i, pos: [x, 0, 0], lacet: 0})} />)}</>)},
];
export const NOMS_EXTRAS_DDP1 = EXTRAS.map((e) => e.nom);
export const N_FICHE_DDP1 = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, i = k >> 2, [nom, , tenue] = FICHE_DDP1[i], lacet = LACETS[k % 4], T = tenue.taille ?? 1, F = FEU(nom) ? 1.35 : 1;
		const v = pied ? {de: [0, 2.95 * T * F, 70] as V3, vers: [0, 2.95 * T * F, 0] as V3, fov: 5.8 * T * F} : {de: [0, 4.5 * T + (F - 1) * 1.6, 40] as V3, vers: [0, 4.5 * T + (F - 1) * 1.6, 0] as V3, fov: 3.6 * T * (F > 1 ? 1.6 : 1)};
		return studio(v, P4(nom, pp(tenue, {nom: "T", lacet, expr: "neutre"})));
	}
	const j = f - I_EXPR, i = Math.floor(j / 3), [nom, , tenue] = FICHE_DDP1[i], T = tenue.taille ?? 1;
	if (MASQUES.has(nom)) return studio({de: [0, 4.6 * T, 40], vers: [0, 4.6 * T, 0], fov: 3.2 * T * (FEU(nom) ? 1.5 : 1)}, P4(nom, pp(tenue, {nom: "E", lacet: [0, 30, 60][j % 3]})));
	const e = (EXPR3[nom] ?? ["neutre", "neutre", "neutre"])[j % 3];
	return studio({de: [4 * T, 4.5 * T, 39.8], vers: [0, 4.5 * T, 0], fov: 3.1 * T}, <Perso4 {...pp(tenue, {nom: "E", expr: e})} />);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
export const FicheDoomsdayP1: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_DDP1 - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null;
	return (<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
		<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
	</AbsoluteFill>);
};
void JOHNNY; void SPIDEY;
