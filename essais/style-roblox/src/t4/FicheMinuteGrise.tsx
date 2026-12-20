// Fiche de contrôle des personnages, animaux et objets de « La minute grise » (v07, ville-absurde, 19/12/2026).
// Entrée réduite : src/index-v07-fiche.tsx (compositions `FicheMinuteGrise` 1080², `FicheMinuteGriseGroupe` 1920 × 1080).
// Rendu (une section par dossier) :
//   ../../node_modules/.bin/remotion render src/index-v07-fiche.tsx FicheMinuteGrise episodes/v07-minute-grise-p1/fiches/brut-<section> \
//     --sequence --image-format=jpeg --concurrency=1 --props='{"section":"<section>"}' --frames=0-<n-1>
// puis /usr/bin/python3 outils/planche_minute.py → episodes/v07-minute-grise-p1/fiches/*.png.
// Sections : gp (gros plans des têtes, 4 angles par tenue), nuit (Lune sous la lumière de nuit), bustes (papi et sa clé), animaux, objets ;
// groupe (composition large).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {ECL_REF} from "./EclRef";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LEO} from "./TroupeVille";
import {GROS_PLANS_MINUTE, LUNE, LUNE_LAMPE, MAIRE_FICHES, MAMAN_MECHE, MAMIE_FENETRE, PAPI_CLE, PAPI_CLE_MAIN, POSE_LANTERNE, POSE_MAIRE_FICHES, POSE_PAUME, lune, papiCle} from "./TroupeMinuteGrise";
import {ChapeauFeutre, ClefDansMain} from "./AccessoiresMinuteGrise";
import {BocalLucioles, BolSoupe, CadrePhoto, Chausson, ClefSoleil, CombineTelephone, FichePaie, PierreChaude, Telephone} from "../../../../bibliotheque/three/objets/ObjetsMaison";
import {Coq, Pigeon} from "../../../../bibliotheque/three/objets/Oiseaux";

const Studio: React.FC<{fond?: string}> = ({fond = "#1d1f24"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type Vue = {nom: string; rendu: () => React.ReactNode; plat?: boolean};
const P: React.FC<Partial<Perso4Props> & {tn: Tenue4}> = ({tn, ...o}) => <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} {...tn} expr="neutre" {...o} />;

// ---------------------------------------------------------------- gros plans des têtes (face, 3/4, 3/4, profil)
export const ANGLES = [0, 40, -40, 90];
const grosPlan = (tn: Tenue4, lacet: number, expr: Perso4Props["expr"] = "neutre"): Vue => {const T = tn.taille ?? 1; return {nom: "gp", plat: true, rendu: () => <><Studio /><Cam4 v={{de: V(0, 4.66 * T, 40), vers: V(0, 4.66 * T, 0), fov: 3.1 * T}} k={0} t={0} /><P tn={tn} lacet={lacet} expr={expr} /></>};};

// ---------------------------------------------------------------- Lune sous la lumière de nuit
const Sol: React.FC<{c?: string}> = ({c = "#2a3048"}) => <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>;
const nuitV = (tn: Tenue4, de: V3, vers: V3, fov: number, lacet: number, flou = 1.2): Vue => ({nom: "nuit", rendu: () => {const s = new THREE.Vector3(0, 4.7 * (tn.taille ?? 1), 0); return <>
	<Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={1.3} />
	<Eclairage4 amb="nuit" face={ECL_REF.toitNuit.face} cible={[0, 4.5, 0]} sujets={[s]} rayon={2.6} flou={flou} net={s} />
	<Sol /><Prets><P tn={tn} lacet={lacet} /></Prets>
	{/* quelques maisons sombres au fond, fenêtres allumées, pour juger la lisibilité contre un décor */}
	{[-9, -3, 4, 10].map((x, i) => <group key={i} position={[x, 0, -16 - (i % 2) * 4]}><mesh position={[0, 4, 0]}><boxGeometry args={[5, 8, 4]} /><meshStandardMaterial color="#3a3e5a" roughness={0.9} /></mesh>
		<mesh position={[0.8, 5, 2.01]}><planeGeometry args={[1, 1.3]} /><meshBasicMaterial color={new THREE.Color("#ffc870").multiplyScalar(2)} toneMapped={false} /></mesh></group>)}
</>;}});

// ---------------------------------------------------------------- papi et sa clé : bustes, penché, couché
const busteV = (tn: Tenue4, lacet: number, a?: Perso4Props["a"], pos: V3 = [0, 0, 0], de: V3 = [0, 3.5, 30], vers: V3 = [0, 3.5, 0], fov = 8.2): Vue => ({nom: "buste", plat: true,
	rendu: () => <><Studio /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} /><P tn={tn} lacet={lacet} a={a} pos={pos} /></>});

/** Gros plan de la main ouverte de papi, paume en l'air, la clé posée dessus : la clé est posée EN MONDE sur le dessus de la main
 *  (centre de `repereMain4` + 0,52 vers le haut, couchée, gravure vers le ciel), comme le fera le plan 26b. `face` = essai de
 *  `ClefDansMain` (clé portée par la main) sur une face donnée. */
const paumeV = (face?: "+z" | "-z" | "+x" | "-x"): Vue => ({nom: "paume", plat: true, rendu: () => {
	const tn = face ? {...PAPI_CLE_MAIN, extraMainD: <ClefDansMain face={face} />} : {...PAPI_CLE_MAIN, extraMainD: undefined};
	const props = {...tn, nom: "T", pos: [0, 0, 0] as V3, lacet: 30, t: 1.3, a: POSE_PAUME} as Perso4Props;
	const m = repereMain4(props, -1), c = new THREE.Vector3(0, 0, 0).applyMatrix4(m), bout = new THREE.Vector3(0, -0.4, 0).applyMatrix4(m), dir = bout.clone().sub(c).setY(0).normalize();
	const k = c.clone().addScaledVector(dir, -0.3).add(new THREE.Vector3(0, 0.53, 0)), lac = Math.atan2(dir.x, dir.z);
	return <><Studio /><Cam4 v={{de: V(c.x - 1.6, c.y + 4.2, c.z + 2.4), vers: V(c.x, c.y + 0.4, c.z), fov: 22}} k={0} t={0} /><P tn={tn} lacet={30} a={POSE_PAUME} />
		{!face && <group position={k.toArray()} rotation={[0, lac, 0]}><group rotation={[-Math.PI / 2, 0, 0]}><ClefSoleil s={0.62} eclat={0.6} t={0.4} /></group></group>}</>;
}});

// ---------------------------------------------------------------- animaux et objets
const objet = (el: React.ReactNode, de: V3, vers: V3, fov = 30, fond = "#2a2c33"): Vue => ({nom: "objet", plat: true, rendu: () => <><Studio fond={fond} /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} />{el}</>});
const VUES_ANIMAUX: Vue[] = [
	objet(<Pigeon ry={35} t={0.4} />, [0, 1.6, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={90} t={0.15} marche={1} />, [0, 1.2, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={90} t={0.32} marche={1} />, [0, 1.2, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={60} t={1} chute={0.2} />, [0, 1.4, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={60} t={1} chute={0.5} />, [0, 1.4, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={60} t={1} chute={0.75} />, [0, 1.4, 7], [0, 0.6, 0], 22),
	objet(<Pigeon ry={60} t={1} chute={1.6} />, [0, 1.4, 7], [0, 0.6, 0], 22),
	objet(<Coq ry={30} t={0.5} paupiere={0.15} />, [0, 2.2, 11], [0, 1.2, 0], 24),
	objet(<Coq ry={70} t={0.5} gonfle={1} bec={1} paupiere={0} />, [0, 2.3, 13], [0, 1.3, 0], 24),
	objet(<Coq ry={80} t={0.5} gonfle={1} bec={1} paupiere={0} />, [0, 2.2, 5.5], [0, 1.95, 0.5], 18),
	objet(<Coq ry={90} t={0.5} toile={1} paupiere={0.5} />, [0, 2.2, 6], [0, 1.95, 0.4], 20),
	objet(<Coq ry={35} t={0.5} toile={1} paupiere={1} />, [0, 2.2, 6], [0, 1.95, 0.4], 20),
	objet(<Coq ry={0} t={0.5} toile={1} paupiere={0.5} bec={0.3} />, [0, 2.2, 6], [0, 1.9, 0.3], 20),
];
const VUES_OBJETS: Vue[] = [
	objet(<><group position={[-0.45, 0.9, 0]}><ClefSoleil eclat={1} t={0.3} /></group><group position={[0.45, 0.9, 0]} rotation={[0, 0.7, 0]}><ClefSoleil /></group></>, [0, 0.4, 3.2], [0, 0.4, 0], 30),
	objet(<><PierreChaude t={0.4} lumiere={3} /><group position={[1.2, 0, 0]}><PierreChaude t={0.4} chaleur={0.25} ondule={false} /></group></>, [0.6, 1.5, 5], [0.6, 0.5, 0], 32),
	objet(<BocalLucioles t={2.1} lumiere={4} />, [0, 1.1, 3.6], [0, 0.55, 0], 30, "#0c0d14"),
	objet(<><group position={[-0.75, 0, 0]} rotation={[0, 0.5, 0]}><Chausson mouille={1} goutte={0.3} t={0.5} /></group><group position={[0.75, 0, 0]} rotation={[0, -0.4, 0]}><Chausson c="#9a8ccc" motif="uni" col="#f4f0fa" pompon="#f6cf3a" /></group></>, [0, 2.2, 5.6], [0, 0.3, 0], 36),
	objet(<><group position={[-0.42, 1.1, 0]}><FichePaie cote="jour" /></group><group position={[0.42, 1.1, 0]}><FichePaie cote="nuit" /></group></>, [0, 0.6, 3.2], [0, 0.6, 0], 30),
	objet(<BolSoupe t={0.8} remous={0.6} />, [0, 1.6, 2.6], [0, 0.25, 0], 30),
	objet(<><CadrePhoto /><group position={[1.4, 0, 0]}><CadrePhoto couche /></group></>, [0.7, 1.6, -4.6], [0.7, 0.45, 0], 34),
	objet(<CadrePhoto />, [1.2, 0.9, 2.8], [0, 0.5, 0], 30),
	objet(<><Telephone /><group position={[1.1, 0.8, 0]} rotation={[0, 0, 0.3]}><CombineTelephone /></group></>, [0.5, 1.4, 3.4], [0.5, 0.4, 0], 32),
	objet(<><group rotation={[0, 0.6, 0]}><ChapeauFeutre /></group><group position={[2.2, 0.95, 0]} rotation={[0, 0, Math.PI / 2]}><ChapeauFeutre /></group></>, [1.1, 2.2, 9], [1.1, 0.5, 0], 34),
];

// ---------------------------------------------------------------- groupe (même échelle)
const GROUPE: [Tenue4, number, Perso4Props["a"]?][] = [[LEO, -12], [LUNE, -7.4], [PAPI_CLE, -2.8], [MAMAN_MECHE, 1.8], [MAMIE_FENETRE, 7, POSE_LANTERNE], [MAIRE_FICHES, 12.4, POSE_MAIRE_FICHES]];
const groupeV = (lacet: number, lampe = false): Vue => ({nom: "groupe", plat: true, rendu: () => <><Studio /><Cam4 v={{de: V(0, 3.2, 80), vers: V(0, 2.9, 0), fov: 14}} k={0} t={0} />
	{GROUPE.map(([tn, x, a], i) => <P key={i} tn={i === 1 && lampe ? LUNE_LAMPE : tn} lacet={lacet} pos={[x, 0, 0]} a={a} />)}</>});

const SECTIONS: Record<string, Vue[]> = {
	gp: GROS_PLANS_MINUTE.flatMap(([n, tn]) => ANGLES.map((l) => grosPlan(tn, l, n.startsWith("figurant") || n.startsWith("MONSIEUR") ? "sourire" : "neutre"))),
	nuit: [
		nuitV(LUNE, [0, 4.7, 12], [0, 4.6, 0], 30, 0, 3),
		nuitV(lune({lampe: 1, faisceau: 0.3, lumiere: 30, lacet: -30}), [0, 4.7, 12], [0, 4.6, 0], 30, 35, 3),
		nuitV(lune({lampe: 1, faisceau: 0.35, lumiere: 30}), [6, 4.4, 20], [0, 3.6, 0], 30, 40, 1.5),
		nuitV(lune({lampe: 1, faisceau: 0.3, lumiere: 30, lacet: 25}), [0, 3.2, 30], [0, 2.7, 0], 30, -20, 0.8),
	],
	bustes: [...ANGLES.map((l) => busteV(PAPI_CLE, l)),
		busteV(papiCle({eclat: 1, t: 0.4}), 30, {taille: [30, 0, 0]}),
		busteV(PAPI_CLE, 0, {racine: [0, -90, 0]}, [0, 0.62, 0], [9, 8, -1.5], [0, 0.8, -2.2], 32),
		...(getInputProps() as {faces?: boolean}).faces ? (["+z", "+x", "-z", "-x"] as const).map((f) => paumeV(f)) : [paumeV()],
		busteV(PAPI_CLE, 25, undefined, [0, 0, 0], [0.4, 1.0, 6], [0, 0.35, 0.5], 22),
		busteV(MAIRE_FICHES, 0, POSE_MAIRE_FICHES, [0, 0, 0], [0, 3.4, 40], [0, 2.9, 0], 12),
		busteV(MAIRE_FICHES, 20, POSE_MAIRE_FICHES, [0, 0, 0], [0, 3.6, 18], [0, 3.0, 1.5], 22)],
	animaux: VUES_ANIMAUX, objets: VUES_OBJETS,
};
export const ORDRE = ["gp", "nuit", "bustes", "animaux", "objets"];
const TOUTES = ORDRE.flatMap((s) => SECTIONS[s]);
export const N_FICHE_MINUTE = TOUTES.length;
export const N_SECTIONS_MINUTE = Object.fromEntries(ORDRE.map((s) => [s, SECTIONS[s].length]));
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
const Rendu: React.FC<{v: Vue; w: number; h: number}> = ({v, w, h}) => (
	<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		{v.plat ? <ThreeCanvas width={w} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{v.rendu()}</Prets></ThreeCanvas>
			: <ThreeCanvas width={w} height={h} shadows dpr={1} gl={{antialias: false}}>{v.rendu()}</ThreeCanvas>}
	</AbsoluteFill>
);
export const FicheMinuteGrise: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {section?: string};
	const liste = ip.section ? SECTIONS[ip.section] : TOUTES;
	return <Rendu v={liste[Math.min(f, liste.length - 1)]} w={1080} h={1080} />;
};
const VUES_GROUPE = [groupeV(0), groupeV(30), groupeV(-30, true)];
export const N_GROUPE_MINUTE = VUES_GROUPE.length;
export const FicheMinuteGriseGroupe: React.FC = () => {const f = useCurrentFrame(); return <Rendu v={VUES_GROUPE[Math.min(f, VUES_GROUPE.length - 1)]} w={1920} h={1080} />;};
