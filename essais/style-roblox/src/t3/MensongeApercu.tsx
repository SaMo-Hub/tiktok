// « Dans ce monde, chaque mensonge te fait perdre un centimètre » — images clés pour juger la qualité (01/12/2026).
// Une vue par image (--sequence --image-format=jpeg). Rien n'est animé : on juge le décor, les personnages, la lumière.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Bloom, DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Ciel, Lumieres, Place, rbox} from "./Ville";
import {CHAMBRE, CLASSE, Chambre, Classe, Plaque, affiche} from "./Lieux";
import {toile} from "./Textures";
import {CLEMENCE, LUCAS} from "./FicheT3";
import {A, C, Cam, Camera, KIDS, MENTEUR, PRINCIPAL, PROF, DAME, face, razActeurs} from "./CouleurP1";
import {ASSIS, Bulle, MAMAN, PAPA, SA, SALON, Salon} from "./OmbreP1";
import {Ambiance, HabillageChambre, HabillageClasse, HabillageSalon, Lumiere} from "./Habillage";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const MAIRE: Tenue = {...PRINCIPAL, haut: {type: "veste", couleur: "#2f3a5a", couleur2: "#ffffff"}, taille: 0.3};
const PETITE: Tenue = {...CLEMENCE, taille: 0.6};

/** Toise graduée (texture dessinée) : traits tous les 10 cm, repères écrits. */
const toise = (reperes: [number, string, string][]) => toile(`toise-${reperes.map((r) => r.join(",")).join("|")}`, 256, 1024, (g) => {
	g.fillStyle = "#fff8e8"; g.fillRect(0, 0, 256, 1024);
	g.fillStyle = "#2a2a2a";
	for (let i = 0; i <= 200; i += 2) {const y = 1024 - i * 5.12; g.fillRect(0, y - 1, i % 10 ? 40 : 90, i % 10 ? 2 : 4);}
	g.font = "900 44px Outfit"; g.textBaseline = "middle";
	for (const [cm, texte, c] of reperes) {const y = 1024 - cm * 5.12; g.fillStyle = c; g.fillRect(96, y - 3, 160, 6); g.fillText(texte, 100, y - 30);}
});
const Toise: React.FC<{pos: [number, number, number]; reperes: [number, string, string][]; rot?: number}> = ({pos, reperes, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<Plaque pos={[0, 5.2, 0]} l={1.6} h={10.4} tex={toise(reperes)} cle={`toise-${reperes.length}`} ep={0.12} />
	</group>
);
const Estrade: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos}>
		<mesh geometry={rbox(3.4, 3.2, 2.4, 0.1)} material={mat("#c0453a", 0.7)} position={[0, 1.6, 0]} castShadow receiveShadow />
		<Plaque pos={[0, 1.7, 1.22]} l={2.6} h={1.2} tex={affiche(["MAIRIE"], "#ffffff", "#c0453a", 400, 180, false)} cle="estrade" ep={0.02} />
		<mesh material={mat("#2a2a2a", 0.4)} position={[0.5, 3.9, 0.3]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /></mesh>
		<mesh material={mat("#2a2a2a", 0.4)} position={[0.5, 4.65, 0.3]}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
	</group>
);
const Panneau: React.FC<{pos: [number, number, number]; lignes: string[]; fond?: string; encre?: string; l?: number; h?: number; rot?: number}> = ({pos, lignes, fond = "#ffd23a", encre = "#c0392b", l = 5, h = 3, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<mesh material={mat("#5a3a22", 0.7)} position={[0, 2.6, -0.1]}><cylinderGeometry args={[0.12, 0.12, 5.2, 8]} /></mesh>
		<Plaque pos={[0, 5.6, 0]} l={l} h={h} tex={affiche(lignes, fond, encre, 600, Math.round(600 * h / l))} cle={`pan-${lignes.join("|")}`} ep={0.1} />
	</group>
);

type Vue = {nom: string; lieu: "place" | "chambre" | "classe" | "salon"; cam: Cam; jeu: (t: number) => React.ReactNode; ambiance?: Ambiance; soigne?: boolean; raclette?: boolean};
const P_MAIRE = V(0, 3.2, -19);
const CH = (x: number, z: number) => V(CHAMBRE[0] + x, 0, z);
const CL = (x: number, z: number) => V(CLASSE[0] + x, 0, z);

const VUES: Vue[] = [
	// 0 — accroche : le maire mesure 40 cm, il fait ses discours debout sur l'estrade
	{nom: "maire", lieu: "place", cam: C(V(1.8, 3.9, -12.2), V(0.6, 4.3, -19), 42, 2), jeu: (t) => (<>
		<Estrade pos={V(0, 0, -19)} />
		{A(t, MAIRE, {nom: "maire", pos: P_MAIRE, lacet: 0, yeux: "determine", bouche: "a", energie: 0.6, a: {brasD: [120, 20]}})}
		<Panneau pos={[-2.6, 0, -20.5]} lignes={["−1 CM", "PAR MENSONGE"]} l={3.2} h={2.0} rot={0.25} />
		{[[-3.4, -15.2, 170], [-1.6, -14.6, 175]].map(([x, z, l], i) => A(t, KIDS[i], {nom: `f${i}`, pos: V(x, 0, z), lacet: l, yeux: "content"}))}
	</>)},
	// 1 — papa adore la raclette de maman : −3
	{nom: "raclette", lieu: "salon", cam: C(SA(5.2, 9).setY(5.2), SA(8, -1.5).setY(4.2), 42, 2), jeu: (t) => (<>
		{A(t, PAPA, {nom: "papa", pos: SA(7, -0.4), lacet: -10, yeux: "content", bouche: "grand_sourire", a: {brasD: [70, 10]}})}
		{A(t, MAMAN, {nom: "maman", pos: SA(9.8, -3.4), lacet: -40, yeux: "content", bouche: "sourire"})}
		<Bulle pos={SA(7.8, -0.4).setY(6.5)} t={t} t0={-1} texte="J'ADORE TA RACLETTE !" />
		<Plaque pos={[SALON[0] + 8.9, 6.0, -0.4]} l={1.8} h={1.1} tex={affiche(["−3"], "#ff3030", "#ffffff", 300, 180, false)} cle="moins3" ep={0.05} emis={0.4} />
	</>)},
	// 2 — au collège, on nous mesure tous les lundis
	{nom: "toise-classe", lieu: "classe", cam: C(CL(0.6, 3).setY(5.0), CL(-1.0, -7).setY(4.6), 42, 2), jeu: (t) => (<>
		<Toise pos={[CLASSE[0] - 2, 0, -6.9]} reperes={[[148, "THÉO", "#d8344a"]]} />
		{A(t, KIDS[0], {nom: "mesure", pos: CL(-2, -6.2), lacet: 0, yeux: "gene", bouche: "ligne"})}
		{A(t, PROF, {nom: "prof", pos: CL(3.6, -5.4), lacet: -70, yeux: "blase", bouche: "ligne", a: {brasD: [90, -20]}})}
		
	</>)},
	// 3 — Lucas, 1,52 m ; Clémence, 1,20 m, sur la pointe des pieds
	{nom: "chambre", lieu: "chambre", cam: C(CH(3.2, 3.6).setY(4.6), CH(3.2, -6).setY(3.9), 48, 2), jeu: (t) => (<>
		<Toise pos={[CHAMBRE[0] + 3.2, 0, -8.85]} reperes={[[152, "LUCAS", "#7b61e8"], [120, "CLÉMENCE", "#ff5d8f"]]} />
		{A(t, LUCAS, {nom: "lucas", pos: CH(1.5, -5.4), lacet: 15, yeux: "content", bouche: "sourire"})}
		{A(t, CLEMENCE, {nom: "clem", pos: CH(4.9, -5.4), lacet: -15, yeux: "content", bouche: "grand_sourire"})}
	</>)},
	// 4 — « C'est le chat. » — Clémence a rapetissé
	{nom: "chat", lieu: "salon", cam: C(SA(0.8, 11).setY(5.0), SA(0.6, -2.6).setY(3.4), 48, 2), jeu: (t) => (<>
		{A(t, MAMAN, {nom: "maman", pos: SA(-2.6, -3), lacet: 40, yeux: "colere", bouche: "colere", a: {brasD: [20, -60], brasG: [20, -60]}})}
		{A(t, PETITE, {nom: "clem", pos: SA(0.8, -1.4), lacet: -50, yeux: "gene", bouche: "o", regard: "haut"})}
		{A(t, LUCAS, {nom: "lucas", pos: SA(4.2, -5), lacet: -30, yeux: "choque", bouche: "grand_o", ouverts: true})}
		<Bulle pos={SA(1.6, -1.4).setY(4.4)} t={t} t0={-1} texte="C'EST LE CHAT." />
		<mesh geometry={rbox(2.2, 2.6, 2.2, 0.15)} material={mat("#7fd0ff", 0.4)} position={[SALON[0] - 6.5, 1.3, -1]} castShadow />
		<mesh material={mat("#e0b27c", 0.6)} position={[SALON[0] - 6.5, 3.4, -1]} castShadow><cylinderGeometry args={[0.9, 0.6, 1.6, 16]} /></mesh>
	</>)},
	// 5 — maintenant, je la porte. Partout.
	{nom: "porte", lieu: "place", cam: C(V(-0.4, 3.8, -7.4), V(0.5, 3.9, -15), 44, 2), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: V(0, 0, -15), lacet: 0, yeux: "content", bouche: "sourire", a: {brasD: [-25, 15], brasG: [-25, -15]}})}
		{A(t, PETITE, {nom: "clem", pos: V(1.35, 1.95, -15.95), lacet: 0, yeux: "rire", bouche: "grand_sourire", a: {...ASSIS, brasD: [95, 30], brasG: [95, 10]}})}
		{A(t, DAME, {nom: "dame", pos: V(-6, 0, -19), lacet: 40, yeux: "content"})}
		{A(t, MENTEUR, {nom: "vendeur", pos: V(6.5, 0, -20), lacet: -40, yeux: "malin"})}
	</>)},
];
// ---------------------------------------------------------------- version « soignée » : mêmes moments, décors pleins, ambiance, plans plus larges
const VUES_S: Vue[] = [
	{nom: "maire+", lieu: "place", ambiance: "doree", soigne: true, cam: C(V(-1.6, 1.4, -13.6), V(0.2, 4.7, -19), 50, 1.6), jeu: (t) => (<>
		<Estrade pos={V(0, 0, -19)} />
		{A(t, MAIRE, {nom: "maire", pos: P_MAIRE, lacet: 0, yeux: "determine", bouche: "grand_o", ouverts: true, a: {brasD: [160, 25], brasG: [40, -10], cou: [-10, 0, 0]}})}
		<Panneau pos={[-2.6, 0, -20.5]} lignes={["−1 CM", "PAR MENSONGE"]} l={3.2} h={2.0} rot={0.25} />
		{[[-5.2, -17.0, 150, 0], [3.8, -16.4, 210, 1], [5.6, -18.4, 230, 2]].map(([x, z, l, i]) => A(t, KIDS[i], {nom: `f${i}`, pos: V(x, 0, z), lacet: l, a: i === 1 ? {brasD: [170, 0]} : {}}))}
	</>)},
	{nom: "raclette+", lieu: "salon", ambiance: "soir", soigne: true, raclette: true, cam: C(SA(5.2, 9.5).setY(5.4), SA(7.2, -2.8).setY(3.8), 44, 1.5), jeu: (t) => (<>
		{A(t, PAPA, {nom: "papa", pos: SA(7, -4.5), lacet: -10, yeux: "rire", bouche: "grand_sourire", a: {brasD: [155, 10], brasG: [60, -10], cou: [-8, 0, 6]}})}
		{A(t, MAMAN, {nom: "maman", pos: SA(9.9, -4.2), lacet: -40, yeux: "content", bouche: "sourire", a: {brasG: [40, -20]}})}
		{A(t, CLEMENCE, {nom: "clem", pos: SA(4.2, -1.0), lacet: 50, yeux: "blase", bouche: "ligne", regard: "droite"})}
		<Bulle pos={SA(6.6, -4.5).setY(7.6)} t={t} t0={-1} texte="J'ADORE TA RACLETTE !" />
		<Plaque pos={[SALON[0] + 9.0, 6.6, -4.4]} l={1.6} h={1.0} tex={affiche(["−3"], "#ff3030", "#ffffff", 300, 180, false)} cle="moins3" ep={0.05} emis={0.4} />
	</>)},
	{nom: "toise-classe+", lieu: "classe", ambiance: "doree", soigne: true, cam: C(CL(4.6, 6.2).setY(6.0), CL(-1.6, -6.4).setY(4.0), 44, 1.5), jeu: (t) => (<>
		<Toise pos={[CLASSE[0] - 2, 0, -6.9]} reperes={[[148, "THÉO", "#d8344a"]]} />
		{A(t, KIDS[0], {nom: "mesure", pos: CL(-2, -6.2), lacet: 10, yeux: "gene", bouche: "ligne", a: {cou: [8, 0, 0]}})}
		{A(t, PROF, {nom: "prof", pos: CL(2.4, -6.4), lacet: -80, yeux: "blase", bouche: "ligne", a: {brasD: [95, -15], brasG: [70, 10]}})}
		{A(t, KIDS[1], {nom: "k1", pos: CL(4.4, -2.6), lacet: -130, a: {brasD: [120, 0]}})}
		{A(t, KIDS[2], {nom: "k2", pos: CL(-5.2, -3.0), lacet: 140})}
		{A(t, KIDS[4], {nom: "k4", pos: CL(-6.8, -4.6), lacet: 120, yeux: "rire"})}
	</>)},
	{nom: "chambre+", lieu: "chambre", ambiance: "doree", soigne: true, cam: C(CH(0.75, 6.6).setY(3.6), CH(0.75, -6).setY(4.5), 46, 1.5), jeu: (t) => (<>
		<Toise pos={[CHAMBRE[0] + 0.8, 0, -8.85]} reperes={[[152, "LUCAS", "#7b61e8"], [120, "CLÉMENCE", "#ff5d8f"]]} />
		{A(t, LUCAS, {nom: "lucas", pos: CH(-0.9, -5.6), lacet: 15, yeux: "content", bouche: "sourire", a: {brasG: [-20, -20], cou: [0, 0, -6]}})}
		{A(t, CLEMENCE, {nom: "clem", pos: CH(2.4, -5.6).setY(0.3), lacet: -15, yeux: "determine", bouche: "grand_sourire", a: {brasD: [-15, 12], brasG: [-15, -12], cou: [-10, 0, 0]}})}
	</>)},
	{nom: "chat+", lieu: "salon", ambiance: "soir", soigne: true, cam: C(SA(0.6, 10.5).setY(4.6), SA(0.6, -2.6).setY(3.6), 48, 1.8), jeu: (t) => (<>
		{A(t, MAMAN, {nom: "maman", pos: SA(-2.6, -3), lacet: 40, yeux: "colere", bouche: "colere", a: {brasD: [85, 5], buste: [6, 0], cou: [6, 0, 0]}})}
		{A(t, PETITE, {nom: "clem", pos: SA(0.8, -1.4), lacet: -50, yeux: "gene", bouche: "o", regard: "haut", a: {brasD: [20, 25], brasG: [20, -25]}})}
		{A(t, LUCAS, {nom: "lucas", pos: SA(4.2, -5), lacet: -30, yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [175, 25], brasG: [175, -25]}})}
		<Bulle pos={SA(1.6, -1.4).setY(4.4)} t={t} t0={-1} texte="C'EST LE CHAT." />
	</>)},
	{nom: "porte+", lieu: "place", ambiance: "doree", soigne: true, cam: C(V(-1.0, 2.4, -6.0), V(0.5, 4.1, -15), 46, 1.5), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: V(0, 0, -15), lacet: 8, yeux: "content", bouche: "sourire", a: {brasD: [-25, 15], brasG: [-25, -15], buste: [6, 0]}})}
		{A(t, PETITE, {nom: "clem", pos: V(1.55, 1.95, -15.95), lacet: 8, yeux: "rire", bouche: "grand_sourire", a: {...ASSIS, brasD: [160, 30], brasG: [95, 10]}})}
		{A(t, DAME, {nom: "dame", pos: V(-6, 0, -19), lacet: 40, yeux: "content", bouche: "sourire"})}
		{A(t, MENTEUR, {nom: "vendeur", pos: V(6.5, 0, -20), lacet: -40, yeux: "malin"})}
		{A(t, KIDS[3], {nom: "k3", pos: V(-3.6, 0, -22), lacet: 20, a: {brasD: [165, 10]}})}
	</>)},
];
const TOUTES = [...VUES, ...VUES_S];
export const N_VUES_MENSONGE = TOUTES.length;

const CENTRE: Record<Vue["lieu"], [number, number, number]> = {place: [0, 0, -4], chambre: CHAMBRE, classe: CLASSE, salon: SALON};
const Decor: React.FC<{v: Vue}> = ({v}) => {
	if (v.lieu === "place") return <Place />;
	if (v.lieu === "chambre") return <><Chambre />{v.soigne && <HabillageChambre />}</>;
	if (v.lieu === "classe") return <><Classe tableau={["LUNDI : ON MESURE", "1 MENSONGE = 1 CM"]} />{v.soigne && <HabillageClasse />}</>;
	return <><Salon nuit={v.ambiance === "soir"} heure={v.ambiance === "soir" ? "19:40" : "16:30"} />{v.soigne && <HabillageSalon x0={SALON[0]} raclette={v.raclette} />}</>;
};

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret();
	razActeurs();
	const t = 1.3;
	return (<>
		{v.soigne ? <Lumiere ambiance={v.ambiance} cible={CENTRE[v.lieu]} /> : <><Ciel /><Lumieres cible={CENTRE[v.lieu]} /></>}
		<Camera c={v.cam} />
		<Decor v={v} />
		{pret && v.jeu(t)}
		<EffectComposer multisampling={0}>
			<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
			<DepthOfField target={v.cam.cible} focalLength={0.05} bokehScale={v.cam.flou ?? 0} />
			{v.soigne ? <Bloom intensity={0.45} luminanceThreshold={0.82} mipmapBlur /> : <></>}
			<SMAA />
			<Vignette offset={0.35} darkness={v.soigne ? 0.45 : 0.35} />
		</EffectComposer>
	</>);
};

export const MensongeApercu: React.FC = () => {
	const f = useCurrentFrame();
	const v = TOUTES[Math.min(f, TOUTES.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene v={v} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
