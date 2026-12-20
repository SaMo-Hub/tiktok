// Fiches de « La corde de lettres » partie 2 (v12, 20/12/2026) : `FichePersosCorde2` (nouvelles variantes + rangée d'échelle, une vue 1080 × 1080 par image)
// et `FicheObjetsCorde2` (objets nouveaux, une vue par image). Rendu : remotion render src/index-fiche-corde2.tsx <Composition> <dossier> --sequence --image-format=jpeg
// (`--props='{"nom":"..."}'` = une seule vue) puis outils/planche_corde.py grille. Aucune vue de la partie 1 n'est touchée.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {CELESTE, MATHILDE} from "./TroupeCorde";
import {BOULANGER, MAMAN} from "./TroupeLutins";
import {LEO, MAIRE} from "./TroupeVille";
import {MAIRE_JEUNE, MATHILDE_JEUNE, PAPI_ECRIT, maireQuiPleure} from "./TroupeCorde2";
import {CordeNeuve, PremiereLettre, LettrePliee, Lettre601, FeuilleEnfin, FeuilleHabitant, Ballons, MetreRuban, Baguette, Crayon, Stylo, Encrier, Tampon, BureauMaire, CorbeilleFactures, PileLettres} from "./ObjetsCorde2";
import {Enveloppe} from "./ObjetsCorde";
import {matCorde, geoCorde} from "./LieuCorde";

// ================================================================ personnages
type Vue = {nom: string; tn?: Tenue4; lacet?: number; expr?: Perso4Props["expr"]; cadre: "pied" | "tete" | "groupe"; a?: Perso4Props["a"]; groupe?: [Tenue4, number][]};
const PIED = [0, 40, 90], TETE = [0, 35, 90];
const pieds = (n: string, tn: Tenue4, expr?: Perso4Props["expr"]): Vue[] => PIED.map((l) => ({nom: `${n} pied ${l}`, tn, lacet: l, cadre: "pied", expr}));
const tetes = (n: string, tn: Tenue4, expr: Perso4Props["expr"] = "sourire"): Vue[] => TETE.map((l) => ({nom: `${n} tete ${l}`, tn, lacet: l, cadre: "tete", expr}));
export const VUES_PERSOS2: Vue[] = [
	...tetes("maire-18", MAIRE_JEUNE, "tendre"), ...pieds("maire-18", MAIRE_JEUNE, "tendre"),
	...tetes("mathilde-18", MATHILDE_JEUNE, "tendre"), ...pieds("mathilde-18", MATHILDE_JEUNE, "tendre"),
	...tetes("papi-ecrit", PAPI_ECRIT, "determine"), ...pieds("papi-ecrit", PAPI_ECRIT, "determine"),
	...tetes("maire-pleure", maireQuiPleure(1.3), "triste"), ...pieds("maire-pleure", maireQuiPleure(1.3), "triste"),
	...tetes("maman", MAMAN, "sourire"), ...pieds("maman", MAMAN, "sourire"),
	...tetes("boulanger", BOULANGER, "tendre"), ...pieds("boulanger", BOULANGER, "tendre"),
	...tetes("leo", LEO, "sourire"), ...pieds("leo", LEO, "sourire"),
	{nom: "maire-18 vs maire", cadre: "tete", lacet: 25, groupe: [[MAIRE_JEUNE, -0.7], [MAIRE, 0.7]]},
	{nom: "mathilde-18 vs mathilde", cadre: "tete", lacet: 25, groupe: [[MATHILDE_JEUNE, -0.7], [MATHILDE, 0.7]]},
	{nom: "echelle", cadre: "groupe", groupe: [[LEO, -10.2], [CELESTE, -7.9], [MAIRE, -5.4], [MATHILDE, -2.9], [MAIRE_JEUNE, -0.3], [MATHILDE_JEUNE, 2.2], [MAMAN, 4.5], [BOULANGER, 7.0], [PAPI_ECRIT, 9.4]]},
];
export const N_PERSOS_CORDE2 = VUES_PERSOS2.length;
const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const ScenePerso: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	if (v.groupe && v.cadre === "groupe") {
		return (<><Studio /><Cam4 v={{de: V(0, 3.4, 140), vers: V(0, 3.0, 0), fov: 9.6}} k={0} t={0} />
			{pret && v.groupe.map(([tn, x], i) => <Perso4 key={i} nom={"G" + i} ouverts pos={[x, 0, 0]} lacet={0} t={t} ampl={0} {...tn} expr="sourire" />)}</>);
	}
	if (v.groupe) {   // deux têtes côte à côte (même cadrage), pour comparer les âges
		return (<><Studio /><Cam4 v={{de: V(0, 4.7, 40), vers: V(0, 4.45, 0), fov: 7.6}} k={0} t={0} />
			{pret && v.groupe.map(([tn, x], i) => <Perso4 key={i} nom={"G" + i} ouverts pos={[x * 1.9, 0, 0]} lacet={(v.lacet ?? 0)} t={t} ampl={0} {...tn} expr="sourire" />)}</>);
	}
	const tn = v.tn!, T = tn.taille ?? 1;
	const vue = v.cadre === "tete" ? {de: V(0, 4.7 * T, 40), vers: V(0, 4.55 * T, 0), fov: 4.4 * T} : {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6};
	return (<><Studio /><Cam4 v={vue} k={0} t={0} />
		{pret && <Perso4 nom="F" ouverts pos={[0, 0, 0]} lacet={v.lacet ?? 0} t={t} ampl={0} {...tn} a={v.a} expr={v.expr ?? "neutre"} />}</>);
};
export const FichePersosCorde2: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string};
	const v = ip.nom ? VUES_PERSOS2.find((x) => x.nom === ip.nom)! : VUES_PERSOS2[Math.min(f, N_PERSOS_CORDE2 - 1)];
	return (<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={1080} height={1080} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><ScenePerso v={v} /></ThreeCanvas>
	</AbsoluteFill>);
};

// ================================================================ objets
const Cam: React.FC<{fov: number; pos: [number, number, number]}> = ({fov, pos}) => {const {camera} = useThree(); const c = camera as THREE.PerspectiveCamera; c.position.set(...pos); c.fov = fov; c.near = 0.05; c.far = 400; c.lookAt(0, 0, 0); c.updateProjectionMatrix(); return null;};
type VueO = {nom: string; cam: [number, number, number]; vise: [number, number, number]; fov?: number; fond?: string; contenu: React.ReactNode};
const tube = (a: [number, number, number], b: [number, number, number]) => [new THREE.Vector3(...a), new THREE.Vector3(...b)];
const vuesObjets = (): VueO[] => [
	{nom: "premiere-lettre", cam: [0, 0, 5.2], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <PremiereLettre deplie={1} />},
	{nom: "ligne-mathilde", cam: [0.1, -0.85, 2.6], vise: [0, -0.85, 0], fov: 36, fond: "#6f7d8d", contenu: <PremiereLettre deplie={1} />},
	{nom: "lettre-pliee", cam: [1.6, 0.8, 5.4], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <><group position={[-0.9, 0, 0]} rotation={[0, 0.3, 0]} scale={1.5}><LettrePliee /></group><group position={[1.4, 0, 0]} rotation={[0.1, -0.35, 0]} scale={0.8}><PremiereLettre deplie={0.5} /></group></>},
	{nom: "lettre-601", cam: [0, 0, 7.5], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <><group position={[-0.95, 0, 0]} scale={0.85}><Lettre601 /></group><group position={[1.1, -0.6, 0.2]} rotation={[-0.5, 0, 0.1]} scale={2.3}><Enveloppe c="#f3ead2" /></group></>},
	{nom: "enfin", cam: [0, 0, 5.4], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <><FeuilleEnfin /><group position={[1.4, -1.0, 0.3]} rotation={[0, 0, rad(-60)]} scale={1.1}><Stylo /></group></>},
	{nom: "ballons", cam: [0, 8, 21], vise: [0, 8, 0], fov: 40, fond: "#a7b8cc", contenu: <Ballons n={100} t={1.3} />},
	{nom: "metre-ruban", cam: [1.5, 2.8, 9], vise: [1.5, 2.6, 0], fov: 38, fond: "#c9d3da", contenu: <><MetreRuban long={5.5} dir={82} mou={0.35} /><group position={[-2.6, 0, 0]}><MetreRuban long={0} /></group></>},
	{nom: "baguette", cam: [0, 2.2, 7.5], vise: [0, 0.1, 0], fov: 38, fond: "#c9d3da", contenu: <><group rotation={[0, 0.3, 0]} position={[0, 0.3, 0]}><Baguette /></group><group position={[0.3, -0.4, 1.4]} rotation={[0, -0.5, 0]} scale={0.9}><Baguette dore={0.4} long={3} /></group></>},
	{nom: "feuilles-habitants", cam: [0, 0, 21], vise: [0, 0, 0], fov: 38, fond: "#8d98a4", contenu: <>
		<group position={[-4.4, 1.5, 0]} rotation={[0, 0.1, 0.05]}><FeuilleHabitant type="maman" /></group><group position={[-1.5, 1.4, 0]} rotation={[0, 0, -0.04]}><FeuilleHabitant type="papi" /></group>
		<group position={[1.4, 1.5, 0]}><FeuilleHabitant type="cahier" /></group><group position={[4.4, 1.5, 0]} rotation={[0, 0, 0.05]}><FeuilleHabitant type="rose" /></group>
		<group position={[-4.4, -1.8, 0]}><FeuilleHabitant type="bleu" /></group><group position={[-1.5, -1.8, 0]}><FeuilleHabitant type="emballage" /></group><group position={[1.4, -1.8, 0]}><FeuilleHabitant type="dessin" /></group>
		<group position={[4.2, -1.8, 0.2]} rotation={[0, 0, rad(40)]}><Crayon casse={1} s={1.5} /></group></>},
	{nom: "papi-feuille", cam: [0, 0, 5.2], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <><FeuilleHabitant type="papi" /><group position={[1.3, -0.8, 0.2]} rotation={[0, 0, rad(65)]} scale={1.4}><Crayon casse={1} /></group></>},
	{nom: "maman-feuille", cam: [0, 0, 5.2], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <FeuilleHabitant type="maman" />},
	{nom: "bureau", cam: [3.0, 4.6, 10], vise: [0.9, 2.0, 0], fov: 44, fond: "#c9d3da", contenu: <><BureauMaire /><group position={[3.9, 0, 1]}><CorbeilleFactures n={14} s={1.2} /></group></>},
	{nom: "corbeille", cam: [1.8, 2.4, 5.4], vise: [0, 0.9, 0], fov: 44, fond: "#c9d3da", contenu: <><CorbeilleFactures n={16} /><group position={[2.1, 0, 0.6]} rotation={[0, 0.6, 0]}><Tampon s={1.2} couche /></group><group position={[-1.9, 0, 0.4]}><Encrier s={1.4} /></group></>},
	{nom: "pile-et-stylo", cam: [0.2, 1.5, 6.0], vise: [0, 0.3, 0], fov: 40, fond: "#c9d3da", contenu: <><PileLettres n={10} s={1.4} /><group position={[1.4, 0.1, 0.5]} rotation={[Math.PI / 2, 0, 1]}><Stylo /></group><group position={[-1.3, 0, 0.6]}><Encrier s={1.2} /></group></>},
	{nom: "cordes", cam: [0, 4.0, 12], vise: [0, 4.0, 0], fov: 40, fond: "#7a8696", contenu: <>
		<mesh geometry={geoCorde(tube([-3.4, -2, 0], [-3.4, 10, 0]), 0.4)} material={matCorde()} />
		<CordeNeuve pts={tube([0, -2, 0], [0, 10, 0])} rayon={0.4} /><CordeNeuve pts={tube([3.4, -2, 0], [3.4, 10, 0])} rayon={0.4} argent /></>},
];
const rad = THREE.MathUtils.degToRad;
export const N_OBJETS_CORDE2 = 15;
export const FicheObjetsCorde2: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {nom?: string}; const L = vuesObjets();
	const v = ip.nom ? L.find((x) => x.nom === ip.nom)! : L[Math.min(f, L.length - 1)];
	const pos: [number, number, number] = [v.cam[0] - v.vise[0], v.cam[1] - v.vise[1], v.cam[2] - v.vise[2]];
	return (
		<AbsoluteFill style={{background: v.fond}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} camera={{position: pos, fov: v.fov ?? 40}} gl={{antialias: true}}>
				<Cam fov={v.fov ?? 40} pos={pos} />
				<ambientLight intensity={0.85} /><directionalLight position={[-6, 9, 8]} intensity={2.0} /><directionalLight position={[6, 3, 4]} intensity={0.6} color="#ffe6c0" />
				<group position={[-v.vise[0], -v.vise[1], -v.vise[2]]}>{v.contenu}</group>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
