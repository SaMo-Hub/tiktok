// « La flamme blanche » partie 5 : « La finale » (a26, 18/12/2026). Même technique que a25 (Foudre.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : episodes/a26-flamme-blanche-p5/{lignes,mots,bouche}.json), Eclairage4 + ECL_REF, FX5, Anim4, visages animés.
// Règles de Sacha (retours sur a22-a25) : personne n'est rigide, un combat = UNE simulation continue en temps absolu (FinaleSim.ts : Milo, Côme, directrice, boule de feu,
// dragon, ombre géante ; les plans ne font que filmer), un plan par membre de phrase, jamais l'arrière de la tête de Milo, jamais un premier plan flou, jamais un plan délavé
// ou presque noir. Objets propres à l'épisode : ObjetsFinale.tsx (cachot, dragon, ombre géante, lame qui fond, brèche, estrade…).
import React from "react";
import {AbsoluteFill, Audio, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {VIF, ajouter, COURBES, tremble, sautille, encourager, recul, mix} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {COME, DIRECTRICE4, GARDE4_A, GARDE4_B, MERE4, MILO, ZEPHINE, figurant} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF} from "./EclRef";
import {LIEUX} from "./Decors4";
import {Anneau5, Etincelles5, Feu5, Poussiere5, Eclats5} from "./FX5";
import {FlammeCouleur} from "./FX5Extra";
import {EpeeLumiere, TraineeEpee, longueurEpee, matriceLameDansMain} from "./EpeeLumiere";
import {pose, poser} from "./Poses4";
import {Arene} from "./LieuArene";
import {TerrasseNuit} from "./LieuNuit";
import {Plan, choc, gros, vif} from "./FlammeBlanche";
import {SansOmbre, TorcheMain, MainOmbre} from "./ObjetsPrixOmbre";
import {Gong, SoleilCiel} from "./ObjetsTournoi";
import {Eclair, EclairsCorps, PetitOeil, SableTombant, TORCHES_N} from "./ObjetsFoudre";
import {OmbrePlate} from "./Ombre5";
import {Halo, ADDITIF, Point} from "./Archi4";
import {BrecheMur, Chaise, DragonFeu, Estrade, Fumee, GantOmbre, GouttesDorees, OmbreArene, OmbreGeante, LueurMur, OmbreMurCachot, OndeDouble, OrbeInsert, PoussiereCachot, TrouForme, YeuxCachot, centreGueule, dansOmbreArene, planBouche, OMBRE_LONG} from "./ObjetsFinale";
import {
	CP, DP, DP2, dirPos, dirLacet, feuEchelle, DUREE_FINALE, FIN_FINALE, GEANT_P, L, M, MP, MAIN_FEU, MERE_TR, PORTE_M, T_ARMS, T_AVALE, T_BLANC0, T_BLANC1, T_DIVE, T_DR0, T_ETEINT, T_FB, T_FBH, T_FONTE0, T_FONTE1, T_HIT, T_J2, T_L1, T_L2, T_DASH0, T_LEVE, T_LEVEE0, T_LEVEE1,
	T_MERE0, T_MUR, T_NOIR, T_R0, T_R1, T_SOURIT, T_SW, T_TOURNE0, T_W1, T_W2, T_W3, T_YEUX0, ASSIS_SOL, DEBOUT, GARDE, blanc, boulePos, cheminDragon, comeAng, comeLacet, comePos, dragonVisible, epee2Age, epeeAge,
	epeeFonte, epeeVisible, feuVivant, geantAng, geantBouche, geantLacet, geantYeux, k01, lacetVers, lis, miloAng, miloCachot, miloLacet, miloPos, mx, ombreHaute, ombrePlat, COME_BRAS_CROISES,
	T_COURSE, T_ZEPH0, T_ZEPH1, ENROULE, T_ENTRE, T_CLAC, T_CHUTE, tailleDragon, DRAGON_N, DRAGON_LAG, lagDragon, comeVisible, Z_MUR, COME_Z_MUR, ECART_CONTACT, COME_Z_COMBAT, H_ESTRADE,
} from "./FinaleSim";
import mots from "../../episodes/a26-flamme-blanche-p5/mots.json";
import bouches from "../../episodes/a26-flamme-blanche-p5/bouche.json";

const SLUG = "a26-flamme-blanche-p5";
export {DUREE_FINALE, FIN_FINALE};
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s || typeof s !== "string") return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const CA = "cachot" as const, AR = "arene" as const, TE = "terrasse" as const;
const S3 = Math.sin;
const DEG = Math.PI / 180;

// ---------------------------------------------------------------- lumières (coucher de soleil : soleil rasant orange, ombres longues)
const sol = (dir: V3, c = "#ff9a48", i = 4.6): Partial<Eclairage4Props> => ({soleil: {c, i, dir, ombre: 66}});
const SOL_P = sol([-26, 12, 22]);       // soleil du côté +z : éclaire le visage de Milo (qui regarde +z)
const SOL_M = sol([-26, 12, -22]);      // soleil du côté −z : éclaire le visage de Côme (qui regarde −z)
const SOL_G = sol([-34, 11, -2]);       // de côté, depuis −x
const SOL_D = sol([34, 11, -2]);        // de côté, depuis +x (contre-champ)
const SOL_HAUT = sol([-14, 30, -6], "#ffc890");
const NUIT_CLAIRE: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, hemi: ["#7a8cff", "#1c2454", 0.7], soleil: {c: "#c4ceff", i: 3.6, dir: [-10, 16, 12], ombre: 30}};
/** Le soleil descend pendant tout l'épisode (lignes 2 à 27) ; le blanc du dragon écrase tout (lignes 14-21) ; après l'avalement l'arène retombe dans l'orangé sombre. */
const eclArene = (t: number, base: Partial<Eclairage4Props>): Partial<Eclairage4Props> => {
	const b = blanc(t), fin = k01(t, T_AVALE, T_NOIR), s = base.soleil as {c: string; i: number; dir: V3; ombre: number} ?? {c: "#ff9a48", i: 4.6, dir: [-26, 12, 0], ombre: 66};
	const c = new THREE.Color(s.c).lerp(new THREE.Color("#ff5a28"), 0.55 * fin).lerp(new THREE.Color("#fff6e4"), b * 0.85);
		const o: Partial<Eclairage4Props> = {soleil: {c: "#" + c.getHexString(), i: s.i * (1 - 0.35 * fin) + 3.2 * b, dir: s.dir, ombre: 66}, etal: {expo: 1 - 0.14 * fin + 0.2 * b}};
	const ST = (a: [number, string][], b2: [number, string][]) => a.map(([k, ca], i) => [k, "#" + new THREE.Color(ca).lerp(new THREE.Color(b2[i][1]), fin).getHexString()] as [number, string]);
		o.ciel = ST([[0, "#2c3a86"], [0.45, "#9a5a8c"], [0.8, "#f08c5a"], [1, "#ffc888"]], [[0, "#0c1030"], [0.45, "#3a2050"], [0.8, "#7a3238"], [1, "#b8502c"]]);
	// v4 : pendant le blanc, ciel lavande / bleu ciel (les arcades ne virent plus au vert)
	if (b > 0.01) o.ciel = (o.ciel as [number, string][]).map(([k, ca], i) => [k, "#" + new THREE.Color(ca).lerp(new THREE.Color(["#7a86e8", "#a99cf0", "#c8b4f4", "#e8dcff"][i]), 0.85 * b).getHexString()] as [number, string]);
	o.brume = ["#" + new THREE.Color("#e8b890").lerp(new THREE.Color("#8a4a40"), fin).getHexString(), 160, 700];
		if (b > 0.01 || fin > 0.01) o.hemi = [b > 0.01 ? "#f4eeff" : "#e09a78", "#c8a078", 1.15 * (1 - 0.3 * fin) + 0.9 * b];
	return o;
};

// ---------------------------------------------------------------- distribution
const FOULE_F = [0, 1, 2, 3, 4, 5].map((i) => figurant(5400 + i * 13, {maison: (["feu", "eau", "terre", "foudre", "air", "feu"] as const)[i], genre: i % 3 === 2 ? "fille" : "garcon"}));
const PORTEUR_A = figurant(6101, {maison: "terre", genre: "garcon"}), PORTEUR_B = figurant(6107, {maison: "eau", genre: "garcon"});
const GARDE_A = {...GARDE4_A}, GARDE_B = {...GARDE4_B};

// ---------------------------------------------------------------- Milo
const MILO_EXPR: Ex = [[0, "triste"], [L(3) - 0.05, "peur"], [L(4) + 0.4, "surpris"], [M(5, "Elle"), "surpris"], [L(6), "determine"], [T_R0, "determine"], [M(9, "paysan"), "colere"], [T_FB, "surpris"], [T_SW + 0.2, "determine"], [T_W3, "peur"],
	[T_FONTE0, "peur"], [T_ETEINT, "horreur"], [T_ARMS + 0.4, "peur"], [M(13, "est") + 0.1, "surpris"], [L(16) + 0.3, "determine"], [L(17), "neutre"], [L(18), "determine"], [L(20), "determine"], [T_DIVE, "surpris"], [L(22) + 0.4, "determine"], [T_HIT - 0.7, "colere"], [T_MUR + 0.4, "neutre"], [T_TOURNE0, "surpris"]];
const propsMilo = (t: number): Perso4Props & Vif => ({nom: "Mi", ...MILO, pos: miloPos(t), lacet: miloLacet(t), t, ampl: 0.3, a: poser(miloAng(t)), humeur: "tendu", vif: 0.5, parties: VIF.souffle});
const repereEpee = (t: number) => repereMain4(propsVif(propsMilo(t)), -1);
const mainMilo = (t: number, cote: 1 | -1 = -1): V3 => {const v = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(propsVif(propsMilo(t)), cote)); return [v.x, v.y, v.z];};
/** Pointe de la lame (monde, repère local de l'arène) à l'instant t. */
const pointeEpee = (t: number): V3 => {const v = new THREE.Vector3(0, longueurEpee("etoile") * (1 - 0.5 * epeeFonte(t)) * 0.92, 0).applyMatrix4(matriceLameDansMain(30, 0, 0)).applyMatrix4(repereEpee(t)); return [v.x, v.y, v.z];};
const milieuLame = (t: number): V3 => {const q = pointeEpee(Math.min(t, T_ETEINT)), h = mainMilo(Math.min(t, T_ETEINT)); return [(q[0] + h[0]) / 2, (q[1] + h[1]) / 2, (q[2] + h[2]) / 2];};
const epeeMilo = (t: number): React.ReactNode => {
	if (t > T_SW - 0.46 && t < T_ETEINT + 0.05) {const a = epeeAge(t), fo = k01(t, T_FONTE0 - 0.2, T_FONTE0 + 0.1); return <EpeeLumiere age={a} variante="etoile" angle={a < 0.4 ? 0 : mx(30, ANG_FONTE, fo)} roule={a < 0.4 ? 90 : 0} tourne={a < 0.4 ? -22 : 0} lumiere={14} fonte={epeeFonte(t)} />;}
	if (t > T_J2 - 0.46 && t < T_MUR + 1.4) {const a = epee2Age(t); return <EpeeLumiere age={a} variante="etoile" angle={t < T_DASH0 ? 60 : 30} roule={0} tourne={0} lumiere={14} />;}   // v4 : naît déjà basse, jamais devant le visage
	return undefined;
};
const ANG_FONTE = 62;
const ExprMiloCtx = React.createContext<Ex | null>(null);
const MiloA: React.FC<{t: number; regard?: [number, number]}> = ({t, regard}) => {
	const force = React.useContext(ExprMiloCtx);
	if (t < T_R0 - 0.05) return null;
	const p = propsMilo(t), poing = lis(k01(t, T_J2 + 0.05, T_J2 + 0.4)) * (t < T_MUR + 1.4 ? 1 : 0);
	return <PersoVif4 {...p} expr={force ?? MILO_EXPR} regard={regard} objetD={epeeMilo(t)} objetG={poing > 0.01 ? <GantOmbre k={poing} t={t} /> : undefined} />;
};
const MiloC: React.FC<{t: number; regard?: [number, number]}> = ({t, regard}) => {
	const cour = k01(t, T_COURSE, T_COURSE + 0.9), z = -4.4 + 31 * COURBES.entree(cour), y = Math.max(0, 0.5 * (z - 16.0));
	return <PersoVif4 nom="Mi" {...MILO} pos={[0, y, z]} lacet={0} t={t} ampl={0.3} expr={MILO_EXPR} regard={regard} a={poser(miloCachot(t))} humeur="tendu" vif={0.5} parties={cour > 0 ? VIF.marche : VIF.souffle} />;
};
const palmeMilo = (t: number): V3 => [-0.25, 3.0, -3.4];

// ---------------------------------------------------------------- Côme, directrice, gardes, foule
const Come: React.FC<{t: number; expr?: Ex; regard?: [number, number]; colBas?: number}> = ({t, expr, regard, colBas}) => {
	const p = comePos(t);
	if (!comeVisible(t)) return null;
	return <PersoVif4 nom="Come" {...COME} colBas={colBas} pos={p} lacet={comeLacet(t)} t={t} ampl={0.3} expr={expr ?? COME_EXPR} parle={t > M(9, "Le") - 0.05 && t < M(9, "mère") + 0.4 ? en("come", t) : t > M(22, "C'est") - 0.05 && t < M(22, "pouvoir") + 0.6 ? en("come", t) : 0} a={poser(comeAng(t))} regard={regard} humeur="fier" vif={0.9} parties={VIF.corps} />;
};
const COME_EXPR: Ex = [[0, "mepris"], [L(8), "moqueur"], [M(9, "Le"), "mepris"], [T_FB - 0.5, "colere"], [T_W3 + 0.5, "moqueur"], [T_ARMS, "colere"], [T_DIVE, "moqueur"], [T_AVALE - 0.2, "surpris"], [T_AVALE + 0.3, "choque"], [T_HIT - 0.05, "douleur"], [T_HIT + 0.3, "choque"]];
const DIR_LEVE: [number, number, number] = [150, -30, 8];
const Dir: React.FC<{t: number; expr?: Ex; parle?: boolean; colBas?: number}> = ({t, expr = "mepris", parle, colBas}) => {
	const lev = lis(k01(t, T_LEVE - 0.4, T_LEVE + 0.05)) * (1 - lis(k01(t, T_LEVE + 0.4, T_LEVE + 0.75)));
	const a: Angles4 = poser({brasG: [10 + (DIR_LEVE[0] - 10) * lev, 8 + (DIR_LEVE[1] - 8) * lev, 20 + (DIR_LEVE[2] - 20) * lev, 0, 0], brasD: [10, 8, 20, 0, 0], cou: [-6 * lev, 0, 0], taille: [-2 * lev, 0, 0]});
	return <PersoVif4 nom="Dir" {...DIRECTRICE4} colBas={colBas} pos={dirPos(t)} lacet={dirLacet(t)} t={t} ampl={0.4} expr={t < T_LEVE + 0.45 ? [[0, "sourire"]] as Ex : expr} parle={parle ? en("directrice", t) : 0} a={a} humeur="fier" vif={0.9} parties={lev > 0.05 ? VIF.corps : VIF.debout} />;
};
/** Maillet du gong (en `objetD` : manche dans la main, tête rembourrée au bout). */
const Maillet: React.FC = () => <group position={[0, -0.3, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
	<mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.09, 0.11, 3.0, 8]} /><meshStandardMaterial color="#6a4628" roughness={0.8} /></mesh>
	<mesh position={[0, 3.0, 0]}><sphereGeometry args={[0.5, 14, 10]} /><meshStandardMaterial color="#7a2a1a" roughness={0.9} /></mesh>
	<mesh position={[0, 3.0, 0]} scale={[1.05, 0.25, 1.05]}><sphereGeometry args={[0.5, 14, 8]} /><meshStandardMaterial color="#d6a437" roughness={0.4} metalness={0.6} /></mesh>
</group>;
const Garde: React.FC<{t: number; p: V3; lacet: number; b?: boolean; torche?: boolean; bras?: Angles4; objetD?: React.ReactNode}> = ({t, p, lacet, b, torche = true, bras, objetD}) => (
	<PersoVif4 nom={b ? "Ga2" : "Ga1"} {...(b ? GARDE_B : GARDE_A)} pos={p} lacet={lacet} t={t} ampl={0.4} expr="determine" a={poser(bras ?? (torche ? {brasD: [60, 20, 70, 0, 0], brasG: [20, 12, 40], taille: [2, 0, 0]} : {brasD: [12, 10, 20], brasG: [12, 10, 20]}))} humeur="tendu" vif={0.7} parties={VIF.corps} objetD={objetD ?? (torche ? <TorcheMain t={t} g={b ? 4 : 1} lumiere={22} /> : undefined)} />
);
const Foule6: React.FC<{t: number; p?: V3; expr?: Ex; joie?: boolean; face?: boolean; recule?: number; lacet?: number}> = ({t, p = [-7.5, 0, 12], expr = "surpris", joie, recule = 0, lacet = 180}) => <>
	{FOULE_F.map((f, i) => <PersoVif4 key={i} nom={"Fg" + i} {...f} pos={[p[0] + i * 3.0 + recule * (i - 2.5) * 0.6, p[1], p[2] + (i % 2) * 1.2 + recule * 2.2]} lacet={lacet + (i - 2.5) * 8} t={t + i * 0.7} ampl={0.4} expr={joie ? (i % 2 ? "joie" : "rire") : expr}
		a={poser(joie ? encourager(t, i * 1.7 + 0.3, 1) : ajouter(recul_(t, i, recule), sautille(t, i, 0.3), ["jambeD", "jambeG"]))} humeur="nerveux" vif={0.6} parties={VIF.haut} />)}
</>;
const recul_ = (t: number, i: number, k: number): Angles4 => recul(t - 0.1 - i * 0.06 + 0.3 * k, i);

// ---------------------------------------------------------------- Zéphine (cachot) et sa boule de foudre
const T_CL = M(0, "cachot") + 0.02;                                      // v5 : la grille claque sur le mot « cachot »
const T_0D = M(0, "Et") - 0.08;                                          // début du plan 0d (retour en arrière : la grille est ouverte, le garde est là)
const T_OP = M(5, "Zéphine") - 0.1;                                      // la grille s'ouvre
/** v5 : fermée dans le présent (plans 0a-0c, 0e), ouverte pendant le retour en arrière 0d, elle claque à T_CL. */
const porteK = (t: number) => t < T_0D ? 0 : t < T_CL ? 1 - COURBES.entree(k01(t, T_CL - 0.4, T_CL)) : t < T_OP ? 0 : COURBES.sortie(k01(t, T_OP, T_OP + 0.42));
const lueurK = (t: number) => t < L(4) ? 0 : 0.4 + 0.6 * lis(k01(t, L(4), M(4, "lueur") + 0.45));
/** v5 : remplissage de la cellule (la cellule est 40 à 50 % plus sombre jusqu'à la ligne 3, puis la lueur violette revient). */
const FILL0 = 0.6;
const fillK = (t: number) => FILL0 + (1 - FILL0) * lis(k01(t, L(4) - 0.1, L(4) + 1.0));
const ZEPH_X = (t: number) => 0.2 + 3.0 * lis(k01(t, T_ZEPH0, T_ZEPH1));
const ZEPH_P = (t: number): V3 => [ZEPH_X(t), 0, 14.4];
const ZEPH_A: Angles4 = {brasD: [74, 16, 58, 0, -10], brasG: [46, -8, 90, 14, 0], taille: [-2, 0, 0], cou: [-4, 0, 0], jambeD: [-6, 18, 0, 6], jambeG: [4, 12, 0, 6]};
const propsZ = (t: number): Perso4Props & Vif => ({nom: "Ze", ...ZEPHINE, pos: ZEPH_P(t), lacet: 180 + 25 * lis(k01(t, T_ZEPH0, T_ZEPH1)), t, ampl: 0.4, a: poser(ZEPH_A), humeur: "fier", vif: 0.8, parties: VIF.corps});
/** Point du repère de la main droite de Zéphine (repère de la clé) vers le monde. */
const ptMainZ = (t: number, x: number, y: number, z: number): V3 => {const v = new THREE.Vector3(x, y, z).applyMatrix4(repereMain4(propsVif(propsZ(t)), -1)); return [v.x, v.y, v.z];};
const mainZ = (t: number, cote: 1 | -1): V3 => {const v = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(propsVif(propsZ(t)), cote)); return [v.x, v.y, v.z];};
const CLE_CAM: V3 = [0.3, 0.4, 5.4];
const CleFer: React.FC = () => {
	const fer = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#4a4652", roughness: 0.42, metalness: 0.75}), []);
	return <group position={[0, -0.25, 0.2]} rotation={[0.3, 0, 0.1]} scale={1.15}>
		<pointLight position={[1.4, 0.6, 0.3]} color="#d8c8ff" intensity={6} distance={3.2} decay={1.6} />
		<mesh material={fer} position={[0, 0.9, 0]}><torusGeometry args={[0.3, 0.09, 8, 14]} /></mesh>
		<mesh material={fer} position={[0, 0.2, 0]}><boxGeometry args={[0.12, 1.2, 0.12]} /></mesh>
		<mesh material={fer} position={[0.2, -0.28, 0]}><boxGeometry args={[0.3, 0.14, 0.12]} /></mesh>
		<mesh material={fer} position={[0.17, -0.05, 0]}><boxGeometry args={[0.22, 0.12, 0.12]} /></mesh>
	</group>;
};
const ZephC: React.FC<{t: number; regard?: [number, number]}> = ({t, regard}) => {
	const bl: V3 = [ZEPH_X(t) - 0.1, 3.45, 13.5], parle = t > L(6) - 0.05 && t < L(6, 1) + 0.2 ? en("narr", t) : 0;
	return <>
		<PersoVif4 {...propsZ(t)} expr="moqueur" parle={parle} regard={regard} objetD={<CleFer />} />
		<mesh position={bl}><sphereGeometry args={[0.22, 14, 10]} /><meshBasicMaterial color={new THREE.Color(1.5, 1.15, 2.0)} toneMapped={false} /></mesh>
		<Halo p={bl} c="#b890ff" s={1.9} o={0.4} />
		<EclairsCorps p={bl} t={t} r={0.55} n={2} seed={7} />
		<pointLight position={[bl[0], bl[1] - 0.4, bl[2] - 1.6]} color="#a880ff" intensity={16} distance={14} decay={1.6} />
	</>;
};

// ---------------------------------------------------------------- la mère dans les tribunes
const MERE_LACET = lacetVers(MERE_TR, [0, 0, 8]);
const MERE_AV: [number, number] = [Math.sin(MERE_LACET * DEG), Math.cos(MERE_LACET * DEG)];
/** Assise, mains posées sur les accoudoirs (v4). */
const MERE_ASSISE = (t: number): Angles4 => ({...pose("assis", t, {sol: false}), brasD: [30, 16, 34, 0, 0], brasG: [30, 16, 34, 0, 0], cou: [-4, -6, 0]});
const MERE_DEBOUT: Angles4 = {brasD: [10, 8, 20], brasG: [10, 8, 20], taille: [0, 0, 0], cou: [-4, 0, 0]};
/** Elle se lève : 0 → 1 (les mains poussent sur les accoudoirs, le buste passe au-dessus des pieds, elle fait un pas hors de la chaise). */
export const mereLevee = (t: number) => lis(k01(t, T_MERE0, T_MERE0 + 1.0));
/** Avancée hors de la chaise (le long de son regard) : la planche du siège et la barre avant ne touchent jamais son corps (≥ 2,1 du centre de la chaise). */
export const mereAvance = (t: number) => 1.75 * lis(k01(t, T_MERE0 + 0.05, T_MERE0 + 0.8));
/** Assise, les cuisses posent sur le siège (dessus à 0,81) : bassin à 1,31 au-dessus du sol, donc pieds du personnage 0,69 plus bas que debout. */
const MERE_ASSISE_DY = -0.69;
export const merePos = (t: number): V3 => {const av = mereAvance(t); return [MERE_TR[0] + MERE_AV[0] * av, MERE_TR[1] + MERE_ASSISE_DY * (1 - mereLevee(t)), MERE_TR[2] + MERE_AV[1] * av];};
/** Les mains qui reviennent : elle les lève devant elle pour les regarder (« de nouveau des mains »), puis les baisse. */
const mainsLevees = (t: number) => lis(k01(t, M(26, "nouveau") - 0.45, M(26, "nouveau") - 0.05)) * (1 - lis(k01(t, M(26, "mains") + 0.2, M(26, "mains") + 0.5)));
const MERE_A = (t: number): Angles4 => {
	const lev = mereLevee(t), pousse = lis(k01(t, T_MERE0 - 0.1, T_MERE0 + 0.15)) * (1 - lis(k01(t, T_MERE0 + 0.5, T_MERE0 + 0.9))), m = mainsLevees(t);
	let a = mix(MERE_ASSISE(t), MERE_DEBOUT, lev);
	if (pousse > 0.01) a = ajouter(a, {brasD: [-14 * pousse, 6 * pousse, -20 * pousse], brasG: [-14 * pousse, 6 * pousse, -20 * pousse], taille: [16 * pousse * (1 - lev), 0, 0]});
	if (m > 0.01) a = {...a, brasD: [mx(a.brasD?.[0] ?? 10, 52, m), mx(a.brasD?.[1] ?? 8, -30, m), mx(a.brasD?.[2] ?? 20, 48, m), 0, mx(0, -40, m)], brasG: [mx(a.brasG?.[0] ?? 10, 52, m), mx(a.brasG?.[1] ?? 8, -30, m), mx(a.brasG?.[2] ?? 20, 48, m), 0, mx(0, -40, m)], cou: [mx(-4, 16, m), 0, 0]};
	return a;
};
/** Relecture : force l'expression de la mère (essais d'expressions). */
const ExprMereCtx = React.createContext<Ex | null>(null);
const propsMere = (t: number, corpsMax = 0.93): Perso4Props & Vif => {
		const corps = corpsMax * (1 - lis(k01(t, T_MERE0 - 0.2, T_MERE0 + 0.6))), k = 1 - lis(k01(t, M(26, "nouveau"), M(26, "mains") + 0.25));
	const hoche = t > M(17, "hoché") - 0.1 && t < M(17, "hoché") + 0.7 ? 14 * S3(k01(t, M(17, "hoché") - 0.1, M(17, "hoché") + 0.6) * Math.PI * 2) : 0;
	const a = MERE_A(t), lev = mereLevee(t);
	return {nom: "Mere", ...MERE4, pos: merePos(t), lacet: MERE_LACET, t, ampl: 0.5, a: {...a, cou: [(a.cou?.[0] ?? 0) + hoche, a.cou?.[1] ?? 0, 0]}, vif: 1.0, humeur: "triste", parties: lev > 0.02 && lev < 0.98 ? VIF.souffle : lev >= 0.98 ? VIF.haut : VIF.assis, fantome: corps > 0.01 ? {k, long: 2.0, corps} : undefined};
};
/** Milieu des deux mains de la mère (repère de l'arène). */
const mainsMere = (t: number): V3 => {const p = propsVif(propsMere(t)), a = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(p, 1)), b = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(p, -1)); return [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2];};
const MereT: React.FC<{t: number; expr?: Ex; regard?: [number, number]; corpsMax?: number; halo?: boolean}> = ({t, expr = "tendre", regard = [0, 0], corpsMax = 0.93, halo}) => {
	const force = React.useContext(ExprMereCtx);
	const base = propsMere(t, corpsMax), corps = base.fantome?.corps ?? 0;
	const pm: Perso4Props & Vif = {...base, expr: force ?? expr, regard};
	return <>
		{halo && <Halo p={[MERE_TR[0] + Math.sin(MERE_LACET * DEG) * -1.2, MERE_TR[1] + 3.4, MERE_TR[2] + Math.cos(MERE_LACET * DEG) * -1.2]} c="#fff0d0" s={9} o={0.35} />}
		<SansOmbre actif={corps > 0.3}><PersoVif4 {...pm} /></SansOmbre>
		<Chaise p={[MERE_TR[0], MERE_TR[1], MERE_TR[2]]} ry={MERE_LACET * DEG} accoudoirs />
	</>;
};
const Porteurs: React.FC<{t: number}> = ({t}) => {
	const c = Math.cos(MERE_LACET * DEG), s = Math.sin(MERE_LACET * DEG);
	const loc = (x: number, z: number): V3 => [MERE_TR[0] + x * c + z * s, MERE_TR[1], MERE_TR[2] - x * s + z * c];
	const a: Angles4 = {brasD: [48, 20, 20, 0, 0], brasG: [48, -20, 20, 0, 0], taille: [2, 0, 0], cou: [-2, 0, 0]};
	return <>
		<PersoVif4 nom="Po1" {...PORTEUR_A} pos={loc(-3.9, 0)} lacet={MERE_LACET} t={t} ampl={0.4} expr="neutre" a={poser(a)} humeur="calme" vif={0.6} parties={VIF.corps} />
		<PersoVif4 nom="Po2" {...PORTEUR_B} pos={loc(3.9, 0)} lacet={MERE_LACET} t={t + 1} ampl={0.4} expr="neutre" a={poser(a)} humeur="calme" vif={0.6} parties={VIF.corps} />
	</>;
};
const mainMere = (): V3 => [MERE_TR[0], MERE_TR[1] + 3.85, MERE_TR[2]];

// ---------------------------------------------------------------- feu, boule de feu, murs, dragon, ombres
const feuAge = (t: number, t0: number) => t - t0;
const DUR_FEU = 60;
const RING_R = 12, RING_C: V3 = [0, 0, 7];
/** Ombre à plat de Milo, déployée (0…1) puis repliée quand elle se lève. */
const ombreK = (t: number) => ombrePlat(t) * (1 - lis(k01(ombreHaute(t), 0.05, 0.6)));
const MURS_1: [number, number, number][] = [[-18, 17, 0], [0, 17, 0], [18, 17, 0]];
const MURS_2: [number, number, number][] = [[-18, 12.4, 0], [0, 12.4, 0], [18, 12.4, 0]];
const ANNEAU: [number, number, number][] = Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2; return [RING_C[0] + Math.sin(a) * RING_R, RING_C[2] + Math.cos(a) * RING_R, a];});
const CHAMP: [number, number, number][] = (() => {const out: [number, number, number][] = []; for (const [r, n] of [[18, 8], [24, 11], [29.5, 13]] as [number, number][]) for (let i = 0; i < n; i++) {const a = ((i + (r === 24 ? 0.5 : 0)) / n) * Math.PI * 2 + 0.2, x = Math.sin(a) * r, z = RING_C[2] + Math.cos(a) * r; if (z > 18 && z < 33 && Math.abs(x) < 8) continue; if (Math.hypot(x, z) > 31) continue; if (Math.hypot(x - DP2[0], z - DP2[2]) < 4.5) continue; out.push([x, z, r]);} return out;})();
/** v4 : une flamme posée là où l'ombre de Milo s'étend s'éteint (l'ombre « mange » la lumière) : 1 = flamme entière, 0 = éteinte. */
const horsOmbre = (t: number, x: number, z: number) => {const k = ombreK(t); if (k < 0.01) return 1; const mp = miloPos(t); return 1 - (dansOmbreArene(x, 0, z, k, mp[0], mp[2], 1.6) + dansOmbreArene(x, 0, z, k - 0.03, mp[0], mp[2], 1.6) + dansOmbreArene(x, 0, z, k - 0.06, mp[0], mp[2], 1.6)) / 3;};
/** Position locale (repère de l'arène) de la caméra du plan : les flammes qui passent trop près de l'objectif rétrécissent (jamais de rideau rouge devant le sujet). */
const CamCtx = React.createContext<V3>([0, 50, 0]);
/** Collines vues par les arcades pendant le blanc : lavande (plus de « fenêtres vertes »). */
const COLLINES_BLANC = ["#8f88d8", "#9d96e2", "#837bcc", "#aaa2ea"];
const Feux: React.FC<{t: number; sansCercle?: boolean}> = ({t, sansCercle}) => {
	const cam = React.useContext(CamCtx);
	const pres = (x: number, z: number, r = 12) => Math.min(1, Math.max(0, (Math.hypot(x - cam[0], z - cam[2]) - r) / 5));
	if (!feuVivant(t) || t < T_W1 - 0.05) return null;
	return <>
		{MURS_1.map(([x, z], i) => <Feu5 key={"a" + i} p={[x, 0, z]} age={feuAge(t, T_W1 + i * 0.07)} dur={T_W3 + 1.1 - T_W1 - i * 0.07} forme="mur" s={1.5 * feuEchelle(t) * Math.min(1, Math.max(0, (Math.hypot(Math.max(0, Math.abs(x - cam[0]) - 13), z - cam[2]) - 6) / 5))} long={18} seed={11 + i} lumiere={0} />)}
		{MURS_2.map(([x, z], i) => <Feu5 key={"b" + i} p={[x, 0, z]} age={feuAge(t, T_W2 + i * 0.07)} dur={T_W3 + 1.1 - T_W2 - i * 0.07} forme="mur" s={1.6 * feuEchelle(t) * Math.min(1, Math.max(0, (Math.hypot(Math.max(0, Math.abs(x - cam[0]) - 13), z - cam[2]) - 6) / 5))} long={18} seed={21 + i} lumiere={0} />)}
			{!sansCercle && ANNEAU.map(([x, z, a], i) => {const h = pres(x, z, 14) * horsOmbre(t, x, z); return h > 0.03 ? <Feu5 key={"c" + i} p={[x, 0, z]} ry={a} age={feuAge(t, T_W3 + i * 0.045)} dur={DUR_FEU} forme="mur" s={1.25 * h * feuEchelle(t)} long={9} seed={31 + i} lumiere={0} /> : null;})}
			{!sansCercle && CHAMP.map(([x, z, r], i) => {const h = pres(x, z, 12) * horsOmbre(t, x, z); return h > 0.03 ? <Feu5 key={"d" + i} p={[x, 0, z]} age={feuAge(t, T_W3 + 0.35 + (r - 12) * 0.045 + (i % 3) * 0.05)} dur={DUR_FEU} forme="mur" ry={i * 1.37} long={7.5} s={(1.0 + 0.1 * (i % 3)) * h * feuEchelle(t)} seed={41 + i} lumiere={0} /> : null;})}
			<pointLight position={[0, 8, 15]} color="#ff8a30" intensity={(t > T_W3 ? 70 : 40 * lis(k01(t, T_W1, T_W1 + 0.4))) * feuEchelle(t)} distance={44} decay={1.4} />
	</>;
};
const BouleFeu: React.FC<{t: number}> = ({t}) => {
	const b = boulePos(t);
	return <>
		{b && <>
			<FlammeCouleur p={b} c="#ff7a20" t={t} s={2.4} graine={3} emissif={[2.8, 1.7, 1.0]} />
			<Halo p={b} c="#ffb060" s={9} o={0.8} />
			<pointLight position={b} color="#ff9a40" intensity={160} distance={26} decay={1.5} />
		</>}
		{t >= T_FBH && t < T_FBH + 1.5 && <>
			<Anneau5 p={[MP[0] - 0.2, 0.3, MP[2] + 0.4]} age={t - T_FBH} rayon={10} dur={0.7} c="#ffb860" />
			<Etincelles5 p={[MP[0] - 0.2, 0.5, MP[2] + 0.4]} age={t - T_FBH} n={30} vitesse={9} dur={1.0} c="#ffc070" seed={3} />
			<Feu5 p={[MP[0] - 0.2, 0, MP[2] + 0.4]} age={t - T_FBH} dur={1.6} forme="mur" ry={0.5} long={6} s={1.2} seed={5} lumiere={0} />
			<Halo p={[MP[0] - 0.2, 1.5, MP[2] + 0.4]} c="#ffc880" s={10} o={0.7 * Math.exp(-(t - T_FBH) * 4)} />
		</>}
	</>;
};
/** Lèvres de la gueule de l'ombre géante (repère de l'arène) à l'instant t. */
const planGueule = (t: number) => planBouche(centreGueule(GEANT_P, geantLacet(t), GEANT_S), geantLacet(t), GEANT_S, geantBouche(t));
const GEANT_S = 6.5;
const DragonF: React.FC<{t: number}> = ({t}) => {
	if (!dragonVisible(t)) return null;
	const h = cheminDragon(t), b = blanc(t), s = tailleDragon(t);
	const pl = t > T_ENTRE - 0.6 ? {...planGueule(t), O: LIEUX.arene.O as V3} : undefined;
	return <>
		<DragonFeu t={t} t0={T_DR0 - 0.02} chemin={cheminDragon} n={DRAGON_N} lag={lagDragon(t)} s={s} plan={pl}
			bouche={0.25 + 0.65 * lis(k01(t, T_DIVE + 0.2, T_ENTRE - 0.2)) + 0.1 * S3(t * 9)} ailes={lis(k01(t, T_DR0 + 0.3, T_DR0 + 1.4))} repli={lis(k01(t, T_DIVE + 0.1, T_ENTRE - 0.1))} lumiere={(140 + 420 * b) * s} />
		<Halo p={h} c="#ffe0b0" s={(6 + 14 * b) * s * (1 - lis(k01(t, T_DIVE - 0.3, T_DIVE + 0.3)))} o={0.18 + 0.12 * b} />
	</>;
};
const CORPS_OMBRE = poser({...pose("repos", 0, {sol: false}), brasD: [20, 14, 20], brasG: [20, 14, 20]});

/** Figurants des gradins pris dans l'ombre (ils virent au noir). */
const assombrirFoule = (t: number) => {const k = ombreK(t); if (k < 0.01) return undefined; const mp = miloPos(t); return (x: number, y: number, z: number) => dansOmbreArene(x, y, z, k, mp[0], mp[2]);};
const Ombres: React.FC<{t: number; yeuxK?: number}> = ({t, yeuxK}) => {
	const k = ombreK(t), haut = ombreHaute(t), mp = miloPos(t);
	return <>
		{k > 0.01 && <OmbreArene k={k} t={t} xMilo={mp[0]} />}
		<OmbreGeante tenue={MILO} p={GEANT_P} lacet={geantLacet(t)} k={haut} t={t} s={GEANT_S} a={geantAng(t)} yeux={geantYeux(t)} sourire={lis(k01(t, T_SOURIT, T_SOURIT + 0.6))} bouche={geantBouche(t)} yeuxK={yeuxK} />
	</>;
};

/** Le combat : estrade, Milo, Côme, directrice, feux, dragon, ombres ; chaque plan choisit ce qu'il montre. */
const Monde: React.FC<{t: number; sansM?: boolean; sansC?: boolean; sansD?: boolean; sansFeu?: boolean; sansDragon?: boolean; sansOmbres?: boolean; regardM?: [number, number]; regardC?: [number, number]; sansCercle?: boolean; sansOnde?: boolean; colC?: number; colD?: number; yeuxK?: number; sansMats?: boolean}> = ({t, sansM, sansC, sansD, sansFeu, sansDragon, sansOmbres, regardM, regardC, sansCercle, sansOnde, colC, colD, yeuxK, sansMats}) => {
	const pal = k01(t, T_FONTE1, T_ETEINT), ph = mainMilo(Math.min(t, T_ETEINT));
	return <>
				<Estrade p={[0, 0, 26]} t={t} sansMats={sansMats} />
		{!sansM && <MiloA t={t} regard={regardM} />}
		{!sansC && <Come t={t} regard={regardC} colBas={colC} />}
		{!sansD && <Dir t={t} parle={t > L(20) - 0.05 && t < L(20, 1) + 0.2} expr={t > L(20) ? "choque" : "mepris"} colBas={colD} />}
		{!sansFeu && <Feux t={t} sansCercle={sansCercle} />}
		{!sansFeu && <BouleFeu t={t} />}
		{!sansDragon && <DragonF t={t} />}
				{!sansOmbres && <Ombres t={t} yeuxK={yeuxK} />}
		{t > T_FONTE1 && t < T_ETEINT + 0.05 && <><Halo p={[ph[0], ph[1] + 0.6, ph[2]]} c="#fff0c0" s={2.0 * (0.4 + 0.6 * Math.abs(S3(t * 33)))} o={0.8 * (1 - pal * 0.5)} /><pointLight position={[ph[0], ph[1] + 0.8, ph[2] + 0.5]} color="#ffe0a0" intensity={7 * Math.abs(S3(t * 29)) * (1 - pal)} distance={9} decay={1.6} /></>}
		{t > T_FONTE0 && t < T_ETEINT + 1.4 && <GouttesDorees t={t} pointe={pointeEpee} t0={T_FONTE0 + 0.15} t1={Math.min(T_ETEINT - 0.05, T_FONTE1 + 0.5)} />}
		{!sansOnde && t > T_HIT && t < T_HIT + 1.0 && <OndeDouble p={[0, 4.9, COME_Z_COMBAT - 0.8]} age={t - T_HIT} R={3.6} vertical />}
		{!sansOnde && t > T_L2 && t < T_L2 + 0.9 && <OndeDouble p={[0, 4.9, COME_Z_COMBAT - 0.6]} age={t - T_L2} R={2.8} vertical />}
		{((t > T_L1 - 0.25 && t < T_L1 + 0.35) || (t > T_HIT - 0.25 && t < T_HIT + 0.35)) && <TraineeEpee histoire={(dt) => repereEpee(t - dt)} t={t} variante="etoile" angle={30} />}
	</>;
};

// ---------------------------------------------------------------- foule : six figurants au premier rang des gradins (côté −z), qui reculent
const RANG_Z = (i: number): V3 => {const th = Math.PI + (i - 2.5) * 0.085, r = 41.4; return [Math.sin(th) * r, 7.7, Math.cos(th) * r];};
const FouleRang: React.FC<{t: number; recule?: number}> = ({t, recule = 0}) => <>
	{FOULE_F.map((f, i) => {const p = RANG_Z(i); return <PersoVif4 key={i} nom={"Fr" + i} {...f} pos={[p[0], p[1], p[2] - 0.5 * recule]} lacet={0 + (i - 2.5) * 3} t={t + i * 0.7} ampl={0.4} expr={i % 2 ? "horreur" : "peur"}
		a={poser(ajouter(recul(t - 0.05 - i * 0.05 + 0.25 * recule, i), sautille(t, i, 0.3), ["jambeD", "jambeG"]))} humeur="nerveux" vif={0.6} parties={VIF.haut} />;})}
</>;
const FouleDos: React.FC<{t: number; recule: number}> = ({t, recule}) => <>
	{Array.from({length: 14}, (_, i) => {const f = FOULE_F[i % 6], x = -14 + (i % 7) * 4.9 + (i > 6 ? 2.4 : 0), z = 12.5 + (i > 6 ? 3.2 : 0) + recule * 2.0;
		return <PersoVif4 key={i} nom={"Fd" + i} {...f} pos={[x, 0, z]} lacet={180 + (x - 3) * 1.2} t={t + i * 0.37} ampl={0.4} expr="horreur"
			a={poser(ajouter(recul(t - 0.05 - (i % 5) * 0.05 + 0.25 * recule, i), {brasD: [150 + 8 * S3(t * 9 + i), 20, 20], brasG: [150 + 8 * S3(t * 8 + i * 2), -20, 20]}))} humeur="nerveux" vif={0.6} parties={VIF.corps} />;})}
</>;
const TROU_A: Angles4 = poser({brasD: [100, 70, 20], brasG: [100, 70, 20], racine: [0, -4, 0], jambeD: [-6, 30, 0, 8], jambeG: [-6, 26, 0, 8]});
const corpsOmbre = (t: number): Angles4 => ({...CORPS_OMBRE, taille: [3 * S3(t * 5), 0, 4 * S3(t * 3.1)], cou: [0, 0, 8 * S3(t * 4.3)], brasD: [20 + 6 * S3(t * 6), 14, 20], brasG: [20 + 6 * S3(t * 5.3), 14, 20]});

// ---------------------------------------------------------------- repères de caméra
const DEG_ = DEG;
void DEG_;
/** Tête de Milo (arène) : baissée quand il est à genoux. */
const HM = (t: number): V3 => {const p = miloPos(t); return [p[0], p[1] + (t > T_ETEINT + 0.55 && t < L(16) + 1.9 ? 3.1 : 4.65), p[2]];};
const HC = (t: number): V3 => {const p = comePos(t); return [p[0], p[1] + 4.75, p[2]];};
const HD: V3 = [DP2[0], 5.0, DP2[2]];
const GT = (): V3 => [GEANT_P[0], 6.5 * 4.95, GEANT_P[2]];
const cachotMilo = (t: number): Perso4Props & Vif => ({nom: "Mi", ...MILO, pos: [0, 0, -4.4], lacet: 0, t, ampl: 0.3, a: poser(miloCachot(t)), humeur: "tendu", vif: 0.5, parties: VIF.souffle});
const mainC = (t: number, cote: 1 | -1 = -1): V3 => {const v = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(propsVif(cachotMilo(t)), cote)); return [v.x, v.y, v.z];};
/** v5 : UNE seule petite étincelle naît dans la paume (≈ 0,15 s) et s'éteint aussitôt (≈ 0,2 s) ; la main reste sombre (halo minuscule, lumière très faible). */
const TC_SPARK = M(1, "s'allumait") + 0.02;
const etincelleK = (t: number) => {const e = t - TC_SPARK; return e < 0 ? 0 : e < 0.15 ? lis(e / 0.15) : Math.max(0, 1 - (e - 0.15) / 0.2);};
const SparksPaume: React.FC<{t: number}> = ({t}) => {
	const h = mainC(t), k = etincelleK(t);
	if (k < 0.01) return null;
	return <>
		<Etincelles5 p={h} age={t - TC_SPARK} n={5} vitesse={1.5} dur={0.35} c="#ffe8b0" seed={2} />
		<Halo p={[h[0], h[1] + 0.12, h[2] + 0.12]} c="#ffd890" s={0.85 * k} o={0.9 * k} />
		<pointLight position={[h[0], h[1] + 0.3, h[2] + 0.4]} color="#ffd890" intensity={5 * k} distance={4} decay={1.7} />
	</>;
};
/** v5 : liseré froid (contre-jour bleuté sur les contours, lumière d'appoint sur le visage) : la cellule est sombre mais Milo reste lisible. */
const Lisere: React.FC<{k?: number}> = ({k = 1}) => <>
	<pointLight position={[-1.9, 4.2, -5.2]} color="#7a9cff" intensity={6 * k} distance={4.6} decay={1.6} />
	<pointLight position={[1.8, 3.2, -2.4]} color="#8aa8ff" intensity={3 * k} distance={4.2} decay={1.6} />
</>;
const ECL_C = (o: Partial<Eclairage4Props> = {}): Partial<Eclairage4Props> => ({forcePerso: 2.4, force: 1.4, ...o});

type Pl = Plan & {suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; eclF?: (t: number) => Partial<Eclairage4Props>; vague?: number; exalte?: number; sansTorches?: boolean};
const VUE0 = {de: [0, 5, 0] as V3, vers: [0, 5, -1] as V3, fov: 40, flou: 0};
const CaF: React.FC<{t: number; regard?: [number, number]; lisere?: number}> = ({t, regard, lisere = 1}) => <><MiloC t={t} regard={regard} /><SparksPaume t={t} /><Lisere k={lisere} /></>;
const mere = (az: number, d: number, o: {y?: number; dy?: number; fov?: number; pas?: number} = {}) => gros([MERE_TR[0], o.y ?? 11.2, MERE_TR[2]], az, d, {flou: 5, pas: o.pas ?? 1.0, fov: o.fov ?? 34, dy: o.dy ?? -0.8});
const milo = (az: number, d: number, o: {dy?: number; fov?: number; pas?: number; y?: number; z?: number; x?: number} = {}) => gros([o.x ?? 0, o.y ?? 4.65, o.z ?? MP[2]], az, d, {flou: 5, pas: o.pas ?? 1.2, fov: o.fov ?? 34, dy: o.dy ?? -0.2});
const ECL_S = (o: Partial<Eclairage4Props> = {}): Partial<Eclairage4Props> => ({forcePerso: 1.7, force: 0.8, etal: {expo: 0.66} as Partial<Eclairage4Props>["etal"], ...o});
/** Orbe de l'insert 0c : posée hors de la cellule (fond noir). */
const OB: V3 = [30, 0, -22];
// ---- v5 : le garde du couloir (torche), vu dans le présent (0a-0b2 : il arrive, lève sa torche qui s'embrase) et dans le retour en arrière (0d : il s'éloigne, la grille claque)
const GARDE_BRAS: Angles4 = {brasD: [60, 20, 70, 0, 0], brasG: [20, 12, 40], taille: [2, 0, 0]};
const marcheGarde = (t: number): Angles4 => ({...pose("marcher", t * 1.5, {sol: false}), brasD: [60, 20, 70, 0, 0], brasG: [20, 12, 40]});
const stairY = (z: number) => {const u = (z - 16.6) / 2; if (u < 0) return 0.5 * lis(k01(z, 16.0, 16.6)) * 2; const n = Math.floor(u); return n + 1 + lis(k01(u - n, 0.7, 1.0));};
/** Garde du présent : arrive de la gauche, s'arrête devant la grille, lève sa torche. */
const gardePresent = (t: number): {p: V3; a: Angles4} => {const k = lis(k01(t, 0.4, 1.4)); return {p: [mx(-4.4, -0.9, k), 0, 14.4], a: {...GARDE_BRAS, brasD: [mx(60, 82, lis(k01(t, 1.0, 2.0))), 14, mx(70, 84, k), 0, 0]}};};
const gardeProps = (t: number, p: V3, lacet: number, a: Angles4): Perso4Props & Vif => ({nom: "Ga1", ...GARDE_A, pos: p, lacet, t, ampl: 0.4, expr: "determine", a: poser(a), humeur: "tendu", vif: 0.7, parties: VIF.corps});
/** Flamme de la torche tenue dans la main droite du garde (repère de la cellule). */
const flammeGarde = (t: number, p: V3, lacet: number, a: Angles4): V3 => {const v = new THREE.Vector3(0, 1.555, -0.709).applyMatrix4(repereMain4(propsVif(gardeProps(t, p, lacet, a)), -1)); return [v.x, v.y, v.z];};
const Torche0: React.FC<{t: number}> = ({t}) => {
	const g = gardePresent(t), f = flammeGarde(t, g.p, 180, g.a), flare = lis(k01(t, 1.0, 2.2)), arrive = lis(k01(t, 0.0, 0.9));
	const i = (12 + 40 * arrive + 270 * flare) * (1 + 0.05 * S3(t * 23));
	return <>
		<PersoVif4 {...gardeProps(t, g.p, 180, g.a)} objetD={<TorcheMain t={t} g={1} lumiere={3} />} />
		<Halo p={f} c="#ffb060" s={1.6 + 3.2 * flare} o={0.35 + 0.5 * flare} />
		<Point p={f} c="#ff9440" i={i} portee={60} ombre taille={1024} />
		{flare > 0.02 && t < M(0, "La") + 0.3 && <LueurMur c="#ff9448" o={0.5 * flare} x={0.2} barreaux />}
		{flare > 0.02 && t < M(0, "La") + 0.3 && <OmbreMurCachot tenue={{...MILO, silhouetteSansYeux: true} as typeof MILO} a={poser(miloCachot(t))} t={t} x={0.1} sx={1.15 + 1.35 * lis(k01(t, 1.85, 2.8))} sy={1.15 + 1.6 * lis(k01(t, 1.85, 2.8))} ondule={0.6} />}
	</>;
};
/** Garde du retour en arrière : il s'éloigne dans l'escalier avec sa torche pendant que la grille se referme. */
const Garde0d: React.FC<{t: number}> = ({t}) => {
	const u = k01(t, T_0D + 0.1, T_CL + 0.55), z = mx(13.6, 21.4, u), p: V3 = [mx(-1.0, 0.4, u), stairY(z), z], a = marcheGarde(t - T_0D);
	const f = flammeGarde(t, p, 0, a);
	return <>
		<PersoVif4 {...gardeProps(t, p, 0, a)} objetD={<TorcheMain t={t} g={1} lumiere={3} />} />
		<Halo p={f} c="#ffb060" s={2.6} o={0.6} />
		<Point p={f} c="#ff9440" i={170} portee={50} ombre taille={1024} />
	</>;
};
const PLANS: Pl[] = [
	// ======================================== ligne 0 (v5) : la règle du monde, l'orbe, la grille qui claque (clair pour qui n'a pas vu les épisodes d'avant)
	{n: "0a", t: 0, lieu: CA, vue: {de: [0, 2.8, 17.6], vers: [0, 2.9, -4.4], a: [0, 2.7, 15.2], aVers: [0, 2.9, -4.4], fov: 34, flou: 0}, sujet: [0, 3.0, -4.4], rayon: 4, ecl: ECL_S({forcePerso: 1.8}), jeu: ({t}) => <><CaF t={t} /><Torche0 t={t} /></>},
	{n: "0b", t: M(0, "plus") - 0.04, lieu: CA, vue: {de: [-3.6, 4.0, 20.8], vers: [1.4, 4.8, 12.4], a: [-2.8, 4.1, 19.4], aVers: [1.2, 4.9, 12.4], fov: 58, flou: 0}, sujet: [0, 3.2, -4.4], rayon: 5, ecl: ECL_S({forcePerso: 1.6}), jeu: ({t}) => <><CaF t={t} /><Torche0 t={t} /></>},
	{n: "0b2", t: M(0, "plus", 0, 1) - 0.1, lieu: CA, vue: {de: [5.6, 3.0, 7.6], vers: [-0.4, 4.8, -5.0], a: [5.2, 3.2, 6.4], aVers: [-0.2, 5.0, -5.0], fov: 56, flou: 0}, sujet: [0, 3.2, -4.4], rayon: 4, ecl: ECL_S({forcePerso: 1.6}), jeu: ({t}) => <><CaF t={t} /><Torche0 t={t} /></>},
	{n: "0c", t: M(0, "La") - 0.05, lieu: CA, vue: {de: [OB[0] + 0.9, 4.4, OB[2] + 11.6], vers: [OB[0], 4.1, OB[2]], a: [OB[0] + 0.4, 4.3, OB[2] + 9.6], aVers: [OB[0], 4.1, OB[2]], fov: 30, flou: 0}, sujet: [OB[0], 4.1, OB[2]], rayon: 3, ecl: ECL_S({forcePerso: 1.0, force: 1.2, etal: {expo: 1.0} as Partial<Eclairage4Props>["etal"]}), jeu: ({t}) => <><mesh position={[OB[0], -0.05, OB[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[14, 40]} /><meshStandardMaterial color="#0c0a12" roughness={0.9} /></mesh><OrbeInsert p={OB} t={t} yeux={k01(t, M(0, "orbe") - 0.25, M(0, "orbe") + 0.3)} /></>},
	{n: "0d", t: T_0D, lieu: CA, vue: {de: [-0.9, 3.4, 2.6], vers: [0.2, 3.6, 13.4], a: [-0.5, 3.3, 4.8], aVers: [0.2, 3.6, 13.4], fov: 54, flou: 0}, sujet: [0, 3.2, 13.5], rayon: 6, ecl: ECL_S({force: 1.1, etal: {expo: 0.95} as Partial<Eclairage4Props>["etal"]}), chocs: [T_CL], jeu: ({t}) => <><Garde0d t={t} /><PoussiereCachot t={t} x0={-2.2} x1={2.2} z0={10.8} z1={12.0} y={8} n={26} o={lis(k01(t, T_CL, T_CL + 0.05)) * (1 - lis(k01(t, T_CL + 0.2, T_CL + 0.7)))} /></>},
	{n: "0e", t: M(0, "avec") - 0.1, lieu: CA, vue: gros([0, 2.7, -4.4], -34, 9.6, {flou: 3, pas: 0.6, fov: 34, dy: 0.5}), sujetF: () => [0, 2.7, -4.4], rayon: 2.6, ecl: ECL_S({forcePerso: 1.9}), jeu: ({t}) => <><CaF t={t} lisere={1.3} /><OmbreMurCachot tenue={{...MILO, silhouetteSansYeux: true} as typeof MILO} a={poser(miloCachot(t))} t={t} x={0.2} sx={1.5} sy={1.5} ondule={1} /><LueurMur c="#5a6cff" o={0.3} x={0.2} /><Point p={[0.8, 6.2, 14.5]} c="#7a90ff" i={50} portee={40} ombre /></>},
	// ======================================== ligne 1 : pas une bougie, pas une fenêtre, ma lumière ne s'allumait plus
	{n: "1a", t: L(1) - 0.03, lieu: CA, vue: {de: [0.6, 3.8, 5.4], vers: [-6.6, 5.0, -2.2], a: [0.6, 3.8, 4.6], aVers: [-6.6, 5.2, -2.2], fov: 52, flou: 0}, sujet: null, ecl: ECL_S({force: 2.0, etal: {expo: 0.9} as Partial<Eclairage4Props>["etal"]}), jeu: ({t}) => <></>},
	{n: "1b", t: M(1, "Pas", 0, 1) - 0.06, lieu: CA, vue: {de: [-3.4, 3.6, 5.6], vers: [6.2, 4.6, 2.2], a: [-3.0, 3.4, 5.0], aVers: [0.0, 3.0, -4.4], fov: 50, flou: 0}, sujetF: (t) => [mx(5.0, 0, lis(k01(t, M(1, "Pas", 0, 1) + 0.3, M(1, "Ma") - 0.2))), 3.4, mx(1.5, -4.4, lis(k01(t, M(1, "Pas", 0, 1) + 0.3, M(1, "Ma") - 0.2)))], rayon: 3, ecl: ECL_S({force: 1.5, etal: {expo: 0.9} as Partial<Eclairage4Props>["etal"]}), jeu: ({t}) => <CaF t={t} />},
	{n: "1c", t: M(1, "Ma") - 0.12, lieu: CA, vue: gros([0, 3.8, -4.4], 34, 10.6, {flou: 3, pas: 1.4, fov: 34, dy: -0.2}), sujetF: () => [0, 3.4, -4.4], rayon: 2.8, ecl: ECL_S({forcePerso: 1.0, etal: {expo: 0.5} as Partial<Eclairage4Props>["etal"]}), jeu: ({t}) => <CaF t={t} regard={[0.2, -1]} />},
	{n: "1d", t: M(1, "s'allumait") - 0.2, lieu: CA, vue: VUE0, suivi: (t) => {const h = mainC(t); return {de: [h[0] + 4.6, h[1] + 1.6, h[2] + 6.4], vers: [h[0] - 0.1, h[1] + 0.9, h[2] - 0.3], fov: 34, flou: 0};}, sujetF: (t) => mainC(t), rayon: 2.8, ecl: ECL_S({forcePerso: 0.9, etal: {expo: 0.6} as Partial<Eclairage4Props>["etal"]}), jeu: ({t}) => <CaF t={t} regard={[0.2, -1]} />},
	// ======================================== ligne 2 : j'entendais l'arène, le soleil se couchait
	{n: "2a", t: L(2) - 0.03, lieu: CA, vue: gros([0, 4.0, -4.4], 30, 10.4, {flou: 3, pas: 1.0, fov: 34, dy: -0.4}), sujetF: () => [0, 3.7, -4.4], rayon: 2.8, ecl: ECL_S({forcePerso: 0.9, etal: {expo: 0.42} as Partial<Eclairage4Props>["etal"]}), chocs: [L(2) + 0.1, L(2) + 0.65],
		jeu: ({t}) => <><CaF t={t} regard={[0, 1]} /><PoussiereCachot t={t} x0={-3.4} x1={2.8} z0={-6.4} z1={-1.8} y={9.2} n={54} /><pointLight position={[-3.0, 8.4, -3.6]} color="#ffbc70" intensity={3 * lis(k01(t, L(2) - 0.05, L(2) + 0.3))} distance={9} decay={1.6} /></>},
	{n: "2b", t: M(2, "Le") - 0.1, lieu: AR, vue: {de: [14, 3.6, 8], vers: [-30, 13, 8], a: [13, 3.6, 8], aVers: [-30, 11, 8], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, vague: 0.9, exalte: 0.9, jeu: ({t}) => <SoleilCiel dir={[-30, 9, -2]} o={1} />},
	// ======================================== ligne 3 : « Laisse-moi ouvrir. » les six yeux dans le noir
	{n: "3a", t: L(3) - 0.04, lieu: CA, vue: {de: [-5.2, 3.6, 8.6], vers: [0, 4.4, -5], a: [-4.6, 3.6, 8.0], aVers: [0, 4.4, -5], fov: 50, flou: 0}, sujet: [0, 3.4, -4.4], rayon: 4, ecl: ECL_S({forcePerso: 2.2, etal: {expo: 0.58} as Partial<Eclairage4Props>["etal"]}),
		jeu: ({t}) => <><CaF t={t} /><YeuxCachot t0={L(3) + 0.1} t={t} k={k01(t, L(3) + 0.3, L(3, 1))} /></>},
	{n: "3b", st: 480, t: M(3, "c'est") - 0.1, lieu: CA, vue: gros([0, 3.9, -4.4], 30, 10.8, {flou: 5, pas: 1.0, fov: 34, dy: 0.2}), sujetF: () => [0, 3.5, -4.4], rayon: 2.6, ecl: ECL_S({forcePerso: 1.6, etal: {expo: 0.47} as Partial<Eclairage4Props>["etal"]}),
		jeu: ({t}) => <><CaF t={t} /><YeuxCachot t0={L(3) + 0.1} t={t} k={k01(t, L(3) + 0.3, L(3, 1))} /></>},
	{n: "3c", st: 480, t: M(3, "plus") - 0.1, lieu: CA, vue: {de: [0.8, 4.8, 3.6], vers: [0, 4.5, -6.6], a: [0.6, 4.8, 3.2], aVers: [0, 4.5, -6.6], fov: 52, flou: 0}, sujet: null, ecl: ECL_S({force: 1.2}),
		jeu: ({t}) => <><CaF t={t} /><YeuxCachot t0={L(3) + 0.1} t={t} k={k01(t, L(3) + 0.3, L(3, 1))} /></>},
	{n: "3d", st: 480, t: M(3, "Laisse-moi") - 0.12, lieu: CA, vue: {de: [3.4, 3.6, 4.2], vers: [-0.6, 4.2, -5.2], a: [3.0, 3.6, 3.8], aVers: [-0.6, 4.2, -5.2], fov: 46, flou: 0}, sujet: [0, 3.4, -4.4], rayon: 4, ecl: ECL_S({forcePerso: 1.5, etal: {expo: 0.43} as Partial<Eclairage4Props>["etal"]}),
		jeu: ({t}) => <><CaF t={t} /><YeuxCachot t0={L(3) + 0.1} t={t} k={k01(t, L(3) + 0.3, L(3, 1))} /></>},
	// ======================================== ligne 4 : une petite lueur violette passe sous la porte
	{n: "4a", t: L(4) - 0.04, lieu: CA, vue: {de: [-4.6, 5.2, -6.2], vers: [0.6, 1.4, 9.5], a: [-4.2, 4.8, -5.6], aVers: [0.3, 1.2, 10.5], fov: 64, flou: 0}, sujet: [0, 1.5, 6], rayon: 5, ecl: ECL_C({force: 1.9, forcePerso: 2.6}), jeu: ({t}) => <CaF t={t} />},
	{n: "4b", t: M(4, "violette") - 0.1, lieu: CA, vue: {de: [1.3, 0.9, 3.6], vers: [0, 0.2, 10.0], a: [1.1, 0.8, 4.8], aVers: [0, 0.2, 11.0], fov: 38, flou: 0}, sujet: null, ecl: ECL_C({force: 1.0, etal: {expo: 0.78}}), jeu: ({t}) => <></>},
	{n: "4c", t: M(4, "passée") - 0.06, lieu: CA, vue: gros([0, 3.8, -4.4], 26, 10.4, {flou: 3, pas: 0.9, fov: 34, dy: -0.2}), sujetF: () => [0, 3.4, -4.4], rayon: 2.6, ecl: ECL_C({forcePerso: 2.4, etal: {expo: 0.85}}), jeu: ({t}) => <CaF t={t} />},
	{n: "4d", t: M(4, "sous") - 0.12, lieu: CA, vue: {de: [3.4, 0.45, 10.4], vers: [0, 0.25, 12.4], a: [3.0, 0.5, 10.9], aVers: [0, 0.25, 12.4], fov: 30, flou: 0}, sujet: null, ecl: ECL_C({force: 1.0, etal: {expo: 0.78}}),
		jeu: ({t}) => <>{[0, 1, 2, 3, 4].map((i) => <Eclair key={i} de={[-2 + i * 0.9, 0.3, 12.0]} vers={[-1.4 + i * 0.9, 0.35, 11.5]} age={0.01} dur={0.4} seed={i + 2} w={0.06} branches={1} n={5} amp={0.1} halo={0.3} fige={false} />)}</>},
	// ======================================== ligne 5 : Zéphine, elle avait volé la clé
	{n: "5a", t: L(5) - 0.04, lieu: CA, vue: {de: [-4.6, 3.9, 4.0], vers: [0.2, 4.6, 12.8], a: [-4.0, 4.0, 5.0], aVers: [0.2, 4.6, 12.8], fov: 46, flou: 0}, sujet: [0.2, 4.7, 14.4], rayon: 3, ecl: ECL_C({forcePerso: 2.2}), jeu: ({t}) => <ZephC t={t} />},
	{n: "5b", t: M(5, "Elle") - 0.08, lieu: CA, vue: gros([0.2, 4.8, 14.4], 163, 11.4, {flou: 5, pas: 1.0, fov: 34, dy: -0.2}), sujet: [0.2, 4.7, 14.4], rayon: 2.4, ecl: ECL_C({forcePerso: 2.0}), jeu: ({t}) => <ZephC t={t} />},
	{n: "5c", t: M(5, "volé") - 0.1, lieu: CA, vue: VUE0, suivi: (t) => ({de: ptMainZ(t, CLE_CAM[0], CLE_CAM[1], CLE_CAM[2]), vers: ptMainZ(t, 0.1, -0.2, 0.2), fov: 34, flou: 0}), sujetF: (t) => { const h = mainZ(t, -1); return [h[0], h[1] + 0.7, h[2]]; }, rayon: 2.4, ecl: ECL_C({forcePerso: 2.6}), jeu: ({t}) => <ZephC t={t} />},
	// ======================================== ligne 6 : « Cours. Ta mère est dans les tribunes. »
	{n: "6a", t: L(6) - 0.04, lieu: CA, vue: gros([0.2, 4.8, 14.4], 165, 11.0, {flou: 5, pas: 1.0, fov: 32, dy: -0.2}), sujet: [0.2, 4.7, 14.4], rayon: 2.4, ecl: ECL_C({forcePerso: 2.0}), jeu: ({t}) => <ZephC t={t} />},
	{n: "6b", t: M(6, "Ta") - 0.1, lieu: CA, vue: gros([0, 4.5, -4.4], -30, 10.2, {flou: 5, pas: 0.9, fov: 34, dy: -0.1}), sujetF: () => [0, 4.5, -4.4], rayon: 2.6, ecl: ECL_C({forcePerso: 2.6}), jeu: ({t}) => <><MiloC t={t} /><ZephC t={t} /></>},
	{n: "6c", t: M(6, "mère") - 0.12, lieu: CA, vue: {de: [-2.7, 6.0, 25.5], vers: [-0.4, 4.2, 8], a: [-2.5, 5.8, 24.0], aVers: [-0.4, 4.2, 8], fov: 46, flou: 0}, sujetF: (t) => [0, 4.6, -4.4 + 31 * COURBES.entree(k01(t, T_COURSE, T_COURSE + 0.9))], rayon: 3.6, ecl: ECL_C({forcePerso: 2.0}), jeu: ({t}) => <><MiloC t={t} /><ZephC t={t} /></>},
	// ======================================== ligne 7 : la mère sur une chaise portée, on ne voyait plus que son sourire
	{n: "7a", t: L(7) - 0.04, lieu: AR, vue: {de: [-17.5, 9.0, 18.5], vers: [MERE_TR[0], 10.6, MERE_TR[2]], a: [-17.0, 9.2, 19.2], aVers: [MERE_TR[0], 10.8, MERE_TR[2]], fov: 34, flou: 0}, sujet: [MERE_TR[0], 10.6, MERE_TR[2]], rayon: 6, ecl: {...SOL_P, forcePerso: 2.0}, vague: 0.4, exalte: 0.4,
		jeu: ({t}) => <><MereT t={t} corpsMax={0.5} halo /><Porteurs t={t} /></>},
	{n: "7b", t: L(7) + 0.5, lieu: AR, vue: mere(146, 9.0, {pas: 0.7}), sujet: mainMere(), rayon: 2.4, ecl: {...SOL_P, forcePerso: 2.4}, vague: 0.4, exalte: 0.4, jeu: ({t}) => <MereT t={t} corpsMax={0.85} halo />},
	// ======================================== ligne 8 : j'entre dans l'arène, la directrice lève la main de Côme
	{n: "8a", t: L(8) - 0.04, lieu: AR, vue: {de: [-1.5, 3.6, -6.0], vers: [-2.4, 4.0, -36.2], a: [-1.5, 3.6, -8.0], aVers: [-2.4, 4.2, -36.2], fov: 38, flou: 0}, sujetF: (t) => {const p = miloPos(t); return [p[0], 4.2, p[2]];}, rayon: 4, ecl: {...SOL_G, forcePerso: 1.8}, vague: 0.9, exalte: 0.9,
		jeu: ({t}) => <Monde t={t} sansC sansD sansFeu sansDragon sansOmbres />},
	{n: "8b", t: L(8) + 0.5, lieu: AR, vue: VUE0, suivi: (t) => {const p = miloPos(t); return {de: [p[0] + 4.8, 3.6, p[2] + 11.5], vers: [p[0], 3.8, p[2]], fov: 44, flou: 0};}, sujetF: (t) => {const p = miloPos(t); return [p[0], 4.0, p[2]];}, rayon: 4, ecl: {...SOL_G, forcePerso: 1.7}, vague: 0.9, exalte: 0.9, sansTorches: true,
		jeu: ({t}) => <Monde t={t} sansC sansD sansFeu sansDragon sansOmbres />},
	{n: "8c", t: M(8, "directrice") - 0.22, lieu: AR, vue: {de: [2.6, 4.2, 13.6], vers: [1.3, 6.6, 26], a: [2.2, 4.4, 14.6], aVers: [1.3, 7.0, 26], fov: 40, flou: 0}, sujet: [1.3, 6.4, 26], rayon: 4.5, ecl: {...SOL_M, forcePerso: 1.7}, vague: 0.9, exalte: 0.9,
		jeu: ({t}) => <Monde t={t} sansM sansFeu sansDragon sansOmbres />},
	{n: "8e", t: M(8, "main") - 0.05, lieu: AR, vue: milo(26, 9.8, {pas: 1.3}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.7, exalte: 0.7,
		jeu: ({t}) => <Monde t={t} sansC sansD sansFeu sansDragon sansOmbres />},
	// ======================================== ligne 9 : « Le paysan veut perdre devant sa mère ? »
	{n: "9a", t: L(9) - 0.04, lieu: AR, vue: gros([0.2, 6.4, 26], 196, 9.8, {flou: 5, pas: 1.2, fov: 32, dy: -0.8}), sujetF: (t) => HC(t), rayon: 2.4, ecl: {...SOL_M, forcePerso: 1.8}, vague: 0.6, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansM sansFeu sansDragon sansOmbres colC={1} />},
	{n: "9b", t: M(9, "devant") - 0.1, lieu: AR, vue: mere(142, 9.6, {pas: 0.9}), sujet: mainMere(), rayon: 2.4, ecl: {...SOL_P, forcePerso: 2.2}, vague: 0.5, exalte: 0.5, jeu: ({t}) => <MereT t={t} />},
	// ======================================== ligne 10 : il n'a pas attendu le gong
	{n: "10a", t: L(10) - 0.16, lieu: AR, vue: {de: [12.5, 5.0, 21.5], vers: [0, 5.6, 26], a: [11.5, 5.2, 21.8], aVers: [0, 5.6, 26], fov: 42, flou: 0}, sujetF: (t) => HC(t), rayon: 3.4, ecl: {...SOL_D, forcePerso: 1.7}, vague: 0.6, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansFeu sansDragon sansOmbres sansM />},
	{n: "10g", t: T_FB - 0.17, lieu: AR, vue: {de: [-9.8, 4.8, -0.8], vers: [-6.6, 5.4, -11.2], a: [-9.6, 4.8, -1.4], aVers: [-6.4, 5.6, -11.2], fov: 52, flou: 0}, sujet: [-4.6, 4.7, -10.2], rayon: 3.2, ecl: {...SOL_P, forcePerso: 1.6}, vague: 0.6,
		jeu: ({t}) => <><Gong p={[-8.6, 0, -12]} ry={0} age={-1} /><pointLight position={[-4.8, 7.0, -9.4]} color="#ffc070" intensity={40} distance={9} decay={1.6} /><Garde t={t} p={[-4.6, 0, -10.2]} lacet={258} b torche={false} bras={{brasD: [152 + 4 * S3(t * 5), 26, 34, 0, 0], brasG: [24, 10, 30], taille: [-6, 0, 0], cou: [-4, 0, 0]}} objetD={<Maillet />} /></>},
	{n: "10b", t: T_FB + 0.12, lieu: AR, vue: {de: [29, 5.0, 16], vers: [0, 4.0, 15.5], a: [28, 5.0, 16], aVers: [0, 4.0, 15.5], fov: 64, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05}, vague: 0.7, exalte: 0.7, chocs: [T_FBH],
		jeu: ({t}) => <Monde t={t} sansFeu={false} sansDragon sansOmbres />},
	{n: "10c", t: T_FBH - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const p = miloPos(t); return {de: [p[0] - 5.5, 4.2, p[2] + 9.6], vers: [p[0], 3.6, p[2] + 0.3], fov: 40, flou: 0};}, sujetF: (t) => HM(t), rayon: 3.2, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.6, exalte: 0.6, chocs: [T_FBH],
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	// ======================================== ligne 11 : un mur de feu, un deuxième, toute l'arène en flammes
	{n: "11a", t: L(11) - 0.04, lieu: AR, vue: {de: [-26, 5.6, 8.5], vers: [0, 3.6, 15.5], a: [-25, 5.6, 9.5], aVers: [0, 3.8, 15.5], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, vague: 0.8, exalte: 0.9,
		jeu: ({t}) => <Monde t={t} sansDragon sansOmbres />},
	{n: "11b", t: M(11, "Puis") - 0.06, lieu: AR, vue: {de: [11.5, 3.0, 8.6], vers: [-1.5, 4.2, 11.4], a: [11.0, 3.2, 8.8], aVers: [-1.5, 4.4, 11.4], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05}, vague: 0.8, exalte: 0.9,
		jeu: ({t}) => <Monde t={t} sansDragon sansOmbres />},
	{n: "11c", t: M(11, "Puis", 0, 1) - 0.1, lieu: AR, vue: {de: [-11.5, 4.2, 21.5], vers: [0, 6.6, 26], a: [-10.5, 4.4, 21.8], aVers: [0, 6.8, 26], fov: 40, flou: 0}, sujetF: (t) => HC(t), rayon: 3.4, ecl: {...SOL_M, forcePerso: 1.7}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansM sansDragon sansOmbres />},
	{n: "11d", t: T_W3 - 0.02, lieu: AR, vue: milo(45, 12.0, {pas: 1.0, fov: 36, z: 7, dy: -0.3}), sujetF: (t) => HM(t), rayon: 3.0, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "11e", t: M(11, "l'arène") - 0.02, lieu: AR, vue: {de: [0, 66, -3], vers: [0, 0, 12], a: [0, 62, 0], aVers: [0, 0, 12], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansDragon sansOmbres />},
	// ======================================== ligne 12 : ma lame a fondu, ma lumière a tremblé, puis elle s'est éteinte
	{n: "12a", t: L(12) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const h = HM(t); return {de: [h[0] + 3.6, 4.8, h[2] + 11.5], vers: [h[0] - 1.9, 3.4, h[2] + 0.4], fov: 46, flou: 0};}, sujetF: (t) => HM(t), rayon: 3.6, ecl: {...SOL_P, forcePerso: 1.6}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "12b", t: M(12, "Ma", 0, 1) - 0.06, lieu: AR, vue: milo(24, 9.6, {pas: 1.0, z: 7}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "12c", t: M(12, "tremblé") - 0.06, lieu: AR, vue: VUE0, suivi: (t) => {const q = pointeEpee(Math.min(t, T_ETEINT)); return {de: [q[0] - 1.6, q[1] + 0.2, q[2] + 6.6], vers: [q[0] + 0.3, q[1] - 0.7, q[2]], fov: 34, flou: 0};}, sujetF: (t) => pointeEpee(Math.min(t, T_ETEINT)), rayon: 2.6, ecl: {...SOL_P, forcePerso: 1.5}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "12d", t: M(12, "Puis") - 0.04, lieu: AR, vue: milo(-22, 9.4, {pas: 1.2, z: 7}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	// ======================================== ligne 13 : Côme lève les bras, un dragon de feu monte au-dessus des tours
	{n: "13a", st: 300, t: L(13) - 0.04, lieu: AR, vue: {de: [-6.0, 2.4, 16.5], vers: [0, 6.0, 26], a: [-5.4, 2.6, 17.4], aVers: [0, 6.4, 26], fov: 40, flou: 0}, sujetF: (t) => HC(t), rayon: 3.4, ecl: {...SOL_M, forcePerso: 1.8}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansM sansOmbres sansDragon />},
	{n: "13b", st: 300, t: T_DR0 - 0.03, lieu: AR, vue: VUE0, suivi: (t) => {const k = lis(k01(t, T_DR0, T_DR0 + 0.65)); return {de: [6.8, 3.4, 14.6], vers: [0.6, mx(7.4, 10.2, k), 24.6], fov: 48, flou: 0};}, sujetF: (t) => HC(t), rayon: 3.4, ecl: {...SOL_M, forcePerso: 1.8}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansM sansOmbres />},
	{n: "13c", t: M(13, "dragon") - 0.06, lieu: AR, vue: VUE0, suivi: (t) => {const d = cheminDragon(t); return {de: [-4, 4.5, -28.5], vers: [mx(0, d[0], 0.5), mx(16, d[1], 0.6), mx(18, d[2], 0.5)], fov: 62, flou: 0};}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansOmbres />},
	{n: "13d", t: M(13, "au-dessus") - 0.1, lieu: AR, vue: milo(16, 9.6, {pas: 1.2, z: 7, y: 3.1}), sujetF: (t) => HM(t), rayon: 2.6, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansOmbres regardM={[0.1, 0.7]} />},
	// ======================================== ligne 14 : il brillait si fort que toute l'arène est devenue blanche
	{n: "14a", t: L(14) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const d = cheminDragon(t); return {de: [-14, 3.5, -22], vers: [mx(0, d[0], 0.6), mx(20, d[1], 0.7), mx(10, d[2], 0.6)], fov: 64, flou: 0};}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.9, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansOmbres />},
	{n: "14b", t: M(14, "fort") - 0.1, lieu: AR, vue: milo(15, 9.6, {pas: 1.0, z: 7, y: 3.1}), sujetF: (t) => HM(t), rayon: 2.6, ecl: {...SOL_P, forcePerso: 1.5}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansOmbres regardM={[0.1, 0.6]} />},
	{n: "14c", t: M(14, "l'arène") - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const d = cheminDragon(t); return {de: [10, 3.0, -22], vers: [mx(0, d[0], 0.6), mx(22, d[1], 0.7), mx(10, d[2], 0.6)], fov: 64, flou: 0};}, sujet: null, ecl: {...SOL_M, force: 1.05}, vague: 1.0, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansM sansOmbres />},
	{n: "14d", t: M(14, "devenue") - 0.04, lieu: AR, vue: {de: [0, 30, -27], vers: [0, 0, 14], a: [0, 28, -24], aVers: [0, 0, 14], fov: 62, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 1.0, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansOmbres />},
	// ======================================== ligne 15 : mon ombre faisait la taille de l'arène
	{n: "15a", t: L(15) - 0.04, lieu: AR, vue: milo(30, 9.8, {pas: 1.0, z: 7, y: 3.1}), sujetF: (t) => HM(t), rayon: 2.6, ecl: {...SOL_P, forcePerso: 1.7}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon />},

	{n: "15b", t: M(15, "mon") - 0.1, lieu: AR, vue: {de: [0, 104, 5.4], vers: [0, 0, 6.4], a: [0, 94, 5.5], aVers: [0, 0, 6.4], fov: 64, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.5, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansD />},
	{n: "15c", t: M(15, "taille") - 0.06, lieu: AR, vue: {de: [26, 25, -48], vers: [0, 3, 8], a: [24.8, 23.5, -46], aVers: [0, 3.5, 8], fov: 58, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.4, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansD />},
	// ======================================== ligne 16 : plus la lumière est forte, plus l'ombre est grande ; c'est Côme qui me l'a donnée
	{n: "16a", t: L(16) - 0.04, lieu: AR, vue: milo(-24, 9.4, {pas: 1.1, z: 7, y: 3.1}), sujetF: (t) => HM(t), rayon: 2.6, ecl: {...SOL_P, forcePerso: 1.7}, vague: 0.8, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon regardM={[-0.1, 0.5]} />},
	{n: "16b", t: M(16, "l'ombre") - 0.1, lieu: AR, vue: {de: [-8, 26, 52], vers: [0, 8, -10], a: [-7.5, 25, 50], aVers: [0, 9, -10], fov: 66, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.6, exalte: 0.8,
		jeu: ({t}) => <Monde t={t} sansD />},
	// ======================================== ligne 17 : j'ai regardé ma mère, elle a hoché la tête
	{n: "17a", t: L(17) - 0.04, lieu: AR, vue: milo(-30, 9.6, {pas: 1.0, z: 7, x: 0}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.6, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres regardM={[0.0, 0.0]} />},
	{n: "17b", t: M(17, "Elle") - 0.06, lieu: AR, vue: mere(144, 7.6, {pas: 0.6, fov: 30}), sujet: mainMere(), rayon: 2.2, ecl: {...SOL_P, forcePerso: 2.2}, vague: 0.5, exalte: 0.5, jeu: ({t}) => <MereT t={t} expr={[[0, "tendre"], [M(17, "hoché") - 0.05, "emu"]]} />},
	{n: "17c", t: M(17, "tête") - 0.1, lieu: AR, vue: milo(10, 9.6, {pas: 0.8, z: 7, dy: -0.9}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.6, exalte: 0.6,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	// ======================================== ligne 18 : pour la première fois, je l'ai laissée sortir
	{n: "18a", t: L(18) - 0.04, lieu: AR, vue: milo(-34, 9.6, {pas: 1.1, z: 7}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.7, exalte: 0.7,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "18b", t: M(18, "je") - 0.06, lieu: AR, vue: milo(-42, 11.4, {pas: 1.0, z: 7, fov: 42, dy: -0.5}), sujetF: (t) => HM(t), rayon: 3.2, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.7,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon sansOmbres />},
	{n: "18c", t: M(18, "laissée") - 0.12, lieu: AR, vue: {de: [-17, 2.6, 27], vers: [3.0, 14, -3.5], a: [-16, 2.8, 26], aVers: [3.0, 17, -3.5], fov: 56, flou: 0}, sujetF: (t) => HM(t), rayon: 3.4, ecl: {...SOL_P, forcePerso: 1.8}, vague: 0.9, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansC sansD sansDragon />},
	// ======================================== ligne 19 : six yeux se sont ouverts au-dessus des gradins
	{n: "19a", t: L(19) - 0.04, lieu: AR, vue: {de: [10, 9.0, 33], vers: [3, 31, -4], a: [9.6, 9.4, 32.4], aVers: [3, 32, -4], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 1.0, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} sansD sansDragon yeuxK={4} />},
	{n: "19b", t: M(19, "au-dessus") - 0.08, lieu: AR, vue: {de: [-14, 3.4, 29], vers: [3, 16, 5], a: [-13.5, 3.6, 28], aVers: [3, 18, 5], fov: 72, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 1.0, exalte: 1.0,
		jeu: ({t}) => <><Monde t={t} sansC sansD sansM yeuxK={4} /><FouleDos t={t} recule={k01(t, M(19, "au-dessus") - 0.2, L(19, 1))} /></>},
	// ======================================== ligne 20 : « L'ombre… Elle est revenue. »
	{n: "20a", st: 260, t: L(20) - 0.04, lieu: AR, vue: gros([DP2[0], 5.0, DP2[2]], 232, 10.0, {flou: 5, pas: 1.0, fov: 34, dy: -1.4, vy: 0.5}), sujet: HD, rayon: 2.4, ecl: {...SOL_M, forcePerso: 1.9}, vague: 0.7, exalte: 0.7,
		jeu: ({t}) => <Monde t={t} sansM sansC sansDragon sansOmbres colD={1} />},
	{n: "20b", st: 260, t: M(20, "Elle") - 0.06, lieu: AR, vue: gros([DP2[0], 5.0, DP2[2]], 176, 9.4, {flou: 5, pas: 1.2, fov: 32, dy: -1.3, vy: 0.5}), sujet: HD, rayon: 2.4, ecl: {...SOL_M, forcePerso: 1.9}, vague: 0.7, exalte: 0.7,
		jeu: ({t}) => <Monde t={t} sansM sansC sansDragon sansOmbres colD={1} />},
	// ======================================== ligne 21 : le dragon plonge, l'ombre l'avale d'une bouchée
	{n: "21a", t: L(21) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const d = cheminDragon(t); return {de: [-18.5, 5.0, -18], vers: [mx(0, d[0], 0.6), mx(30, d[1], 0.7), mx(10, d[2], 0.6)], fov: 64, flou: 0};}, sujet: null, ecl: {...SOL_HAUT, force: 1.05}, vague: 0.9, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} />},
	{n: "21b", t: M(21, "plongé") - 0.2, lieu: AR, vue: {de: [50, 34, 16], vers: [3, 36, 9], a: [48.5, 33, 15.5], aVers: [3, 34, 8], fov: 72, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 1.0, exalte: 1.0,
		jeu: ({t}) => <Monde t={t} />},
	{n: "21c", t: M(21, "Mon") - 0.02, lieu: AR, vue: {de: [10, 22, 22], vers: [3, 29.2, 1.8], a: [8.6, 23, 18], aVers: [3, 29.2, 1.8], fov: 44, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 1.0, exalte: 1.0, chocs: [T_AVALE],
		jeu: ({t}) => <Monde t={t} />},
	{n: "21d", t: M(21, "l'a") + 0.0, lieu: AR, vue: {de: [21, 22, 25], vers: [2, 27, 4], a: [20, 22.5, 23.5], aVers: [2, 27.5, 4], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 0.9, exalte: 1.0, chocs: [T_CLAC],
		jeu: ({t}) => <Monde t={t} />},
	{n: "21e", t: T_CLAC - 0.0, lieu: AR, vue: {de: [-18, 34, 47], vers: [0, 2, 4], a: [-17, 33, 45.5], aVers: [0, 2, 4], fov: 60, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} />},
	// ======================================== ligne 22 : « C'est impossible… Tu n'as aucun pouvoir ! »
	{n: "22a", t: L(22) - 0.04, lieu: AR, vue: gros([0.2, 6.4, COME_Z_COMBAT], 172, 9.8, {flou: 5, pas: 1.2, fov: 32, dy: -0.8}), sujetF: (t) => HC(t), rayon: 2.4, ecl: {...SOL_M, forcePerso: 1.9}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansM colC={1} />},
	{n: "22b", t: M(22, "Tu") - 0.05, lieu: AR, vue: {de: [6.6, 4.4, 17.8], vers: [0, 6.5, COME_Z_COMBAT], a: [6.2, 4.6, 18.6], aVers: [0, 6.6, COME_Z_COMBAT], fov: 44, flou: 0}, sujetF: (t) => HC(t), rayon: 3.4, ecl: {...SOL_M, forcePerso: 1.8}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansM colC={1} />},
	{n: "22c", t: M(22, "aucun") - 0.1, lieu: AR, vue: milo(28, 9.8, {pas: 1.3}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	// ======================================== ligne 23 : « J'en ai deux. »
	{n: "23a", st: 250, t: L(23) - 0.03, lieu: AR, vue: gros([0.7, 3.4, 6.6], -34, 15.2, {flou: 3, pas: 0.7, fov: 40, dy: -0.2}), sujetF: (t) => HM(t), rayon: 3.0, ecl: {...SOL_P, forcePerso: 2.0}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	// ======================================== ligne 24 : un coup de lumière, un coup d'ombre, en même temps
	{n: "24b", t: T_DASH0, lieu: AR, vue: {de: [-8.6, 4.8, 30.4], vers: [0, 4.6, 21.5], a: [-8.4, 4.9, 30.2], aVers: [0.2, 5.0, 24.5], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05, forcePerso: 1.6}, vague: 0.3, exalte: 0.3, chocs: [T_L1],
		jeu: ({t}) => <Monde t={t} sansD sansMats />},
	{n: "24c", t: T_L2 - 0.2, lieu: AR, vue: {de: [-7.6, 6.4, 30.4], vers: [0.2, 5.4, 25.0], a: [-7.3, 6.4, 30.2], aVers: [0.2, 5.4, 25.0], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05, forcePerso: 1.6}, vague: 0.3, exalte: 0.3, chocs: [T_L2],
		jeu: ({t}) => <Monde t={t} sansD sansMats />},
	{n: "24d", t: T_HIT - 0.14, lieu: AR, vue: {de: [-8.0, 7.6, 31.0], vers: [0.2, 5.5, 25.2], a: [-7.7, 7.6, 30.8], aVers: [0.2, 5.5, 25.2], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05, forcePerso: 1.6}, vague: 0.3, exalte: 0.3, chocs: [T_HIT],
		jeu: ({t}) => <Monde t={t} sansD sansMats />},
	// ======================================== ligne 25 : Côme a traversé le mur de l'arène
	{n: "25a", t: T_HIT + 0.1, lieu: AR, vue: {de: [-10, 4.6, 26], vers: [-2.9, 4.6, 37.5], a: [-9.5, 4.6, 27], aVers: [-2.9, 4.6, 37.8], fov: 50, flou: 0}, sujet: [-2.7, 4.6, 36], rayon: 4, ecl: {...SOL_G, forcePerso: 1.7}, vague: 0.3, exalte: 0.6, chocs: [T_MUR],
		jeu: ({t}) => <><Monde t={t} sansM sansOnde /><TrouForme tenue={COME} p={[-2.9, 2.0, 37.86]} lacet={180} a={TROU_A} k={lis(k01(t, T_MUR - 0.03, T_MUR + 0.07))} t={t} /><BrecheMur p={[-2.9, 4.4, 37.92]} age={t - T_MUR} /></>},
	{n: "25b", t: T_MUR + 0.1, lieu: AR, vue: {de: [-8.5, 4.4, 30], vers: [-2.9, 4.4, 38], a: [-8, 4.4, 31], aVers: [-2.9, 4.4, 38], fov: 44, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, vague: 0.3, exalte: 0.6,
		jeu: ({t}) => <><Monde t={t} sansM sansOnde /><TrouForme tenue={COME} p={[-2.9, 2.0, 37.86]} lacet={180} a={TROU_A} k={lis(k01(t, T_MUR - 0.03, T_MUR + 0.07))} t={t} /><Fumee p={[-2.9, 1.2, 35.2]} age={t - T_MUR} n={9} R={3.4} dur={2.8} o={0.2} haut={0.5} seed={5} /><BrecheMur p={[-2.9, 4.4, 37.92]} age={t - T_MUR} /></>},
	// ======================================== ligne 26 : ma mère s'est levée de sa chaise, elle avait de nouveau des mains, et une ombre
	{n: "26a", t: L(26) - 0.04, lieu: AR, vue: mere(162, 13.0, {pas: 0.4, y: 11.2, dy: -0.6, fov: 40}), sujet: [MERE_TR[0], 11.4, MERE_TR[2]], rayon: 3.2, ecl: {...SOL_P, forcePerso: 2.2}, vague: 0.4, exalte: 0.8, jeu: ({t}) => <MereT t={t} />},
	{n: "26b", t: M(26, "nouveau") - 0.12, lieu: AR, vue: VUE0, suivi: (t) => {const c = mainsMere(t), a = (MERE_LACET + 40) * DEG; return {de: [c[0] + Math.sin(a) * 5.6, c[1] - 0.6, c[2] + Math.cos(a) * 5.6], vers: [c[0], c[1] + 0.1, c[2]], fov: 34, flou: 0};}, sujetF: (t) => mainsMere(t), rayon: 2.6, ecl: {...SOL_P, forcePerso: 2.4}, vague: 0.4, exalte: 0.8, jeu: ({t}) => <MereT t={t} />},
	{n: "26c", st: 250, t: M(26, "Et") - 0.12, lieu: AR, vue: VUE0, suivi: (t) => {const p = merePos(t), o = OMBRE_MERE_DIR * DEG, f2 = MERE_LACET * DEG; return {de: [p[0] + Math.sin(f2) * 4.4 + Math.sin(o) * 0.8, p[1] + 7.4, p[2] + Math.cos(f2) * 4.4 + Math.cos(o) * 0.8], vers: [p[0] + Math.sin(o) * 1.7, p[1] + 0.4, p[2] + Math.cos(o) * 1.7], fov: 42, flou: 0};}, sujet: null, ecl: {...SOL_P, forcePerso: 2.0}, vague: 0.4, exalte: 0.8,
		jeu: ({t}) => {const p = merePos(t); return <><MereT t={t} />{t > M(26, "ombre") - 0.3 && <OmbrePlate tenue={{...MERE4, silhouetteSansYeux: true} as typeof MERE4} p={[p[0], p[1] + 0.05, p[2]]} dir={OMBRE_MERE_DIR} long={0.05 + 1.15 * lis(k01(t, M(26, "ombre") - 0.3, M(26, "ombre") + 0.1))} large={1.1} a={CORPS_MERE} t={t} nom="OmbreM" />}</>;}},
	// ======================================== ligne 27 : mon ombre s'est retournée vers moi, et elle a souri
	{n: "27a", st: 1640, t: L(27) - 0.04, lieu: AR, vue: gros([0, 4.5, 7.6], -36, 11.2, {flou: 5, pas: 1.0, fov: 44, dy: -2.4, vy: 1.6}), sujetF: (t) => HM(t), rayon: 3.4, ecl: {...SOL_P, forcePerso: 1.9}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	{n: "27b", t: M(27, "retournée") - 0.14, lieu: AR, vue: {de: [-17, 9, 19], vers: [3, 27, -2.5], a: [-16.4, 9.6, 18.4], aVers: [3, 28, -2.5], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	{n: "27c", t: M(27, "Et") - 0.04, lieu: AR, vue: {de: [-24, 24, 12], vers: [3, 31, -2.5], a: [-22.5, 24.5, 11], aVers: [3, 31.5, -2.5], fov: 40, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	// ======================================== ligne 28 : l'Orbe, « Merci, Milo. Maintenant, c'est mon tour. »
	{n: "28a", t: L(28) - 0.04, lieu: AR, vue: {de: [-21, 31, 4.0], vers: [3, 33, -3], a: [-19.5, 31.5, 3.4], aVers: [3, 33.2, -3], fov: 42, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
	{n: "28b", t: M(28, "Maintenant") - 0.1, lieu: AR, vue: {de: [-17, 33, 1.0], vers: [3, 34, -3], a: [-15.5, 33.4, 0.4], aVers: [3, 34.2, -3], fov: 38, flou: 0}, sujet: null, ecl: {...SOL_P, force: 1.05}, vague: 0.2, exalte: 0.2,
		jeu: ({t}) => <Monde t={t} sansC sansD />},
		// ======================================== ligne 29 : toutes les lumières de la ville s'éteignent
	{n: "29a", t: L(29) - 0.04, lieu: TE, vue: {de: [0, 26, -2], vers: [0, -34, -80], a: [0, 25, -8], aVers: [0, 14, -120], fov: 66, flou: 0}, sujet: null, ecl: NUIT_CLAIRE, eclF: (t) => {const k = k01(t, T_V0, T_V1); return {soleil: {c: "#c4ceff", i: 3.6 - 3.3 * k, dir: [-10, 16, 12], ombre: 30}, hemi: ["#7a8cff", "#1c2454", 0.7 - 0.6 * k]};}, jeu: ({t}) => <><LumieresVille t={t} /><YeuxCiel t={t} /></>},
];
/** Ombre de la mère : le long de la corniche (sinon elle tomberait dans le vide devant elle). */
const OMBRE_MERE_DIR = 41;
const CORPS_MERE: Angles4 = poser({...pose("repos", 0, {sol: false}), brasD: [10, 8, 20], brasG: [10, 8, 20]});

// ---------------------------------------------------------------- ville éteinte (ligne 29)
const T_V0 = L(29) + 0.4, T_V1 = M(29, "éteintes") + 0.1;
const lumVille = (t: number) => (x: number, z: number) => {
	const f = Math.min(1, Math.max(0, (-z - 20) / 170)), rue = Math.floor(f * 8) / 8, p = -0.02 + 1.04 * k01(t, T_V0, T_V1);
	return Math.min(1, Math.max(0, ((1 - rue) - p) / 0.035 + 0.5));
};
/** Six yeux dans le ciel noir au-dessus de la ville (repère du lieu `terrasse`). */
/** Lanternes alignées le long de huit rues (une rangée par rue) : elles s'éteignent rue par rue, de la plus lointaine vers la caméra. */
const LANTERNES: V3[] = (() => {let a = 7; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; const out: V3[] = []; for (let k = 0; k < 8; k++) {const z = -20 - (k + 0.5) * 170 / 8, n = 16 + k * 3; for (let i = 0; i < n; i++) out.push([(i / (n - 1) - 0.5) * (120 + k * 22) + (r() - 0.5) * 4, -12 + r() * 3, z + (r() - 0.5) * 5]);} return out;})();
const LumieresVille: React.FC<{t: number}> = ({t}) => {const lum = lumVille(t); return <>{LANTERNES.map((q, i) => {const k = lum(q[0], q[2]); return k > 0.03 ? <Halo key={i} p={q} c={i % 3 ? "#ffb050" : "#ffd890"} s={7.5 * (0.5 + 0.5 * k)} o={0.9 * k} /> : null;})}</>;};
const YC: V3 = [17, 24, -150];
const YeuxCiel: React.FC<{t: number}> = ({t}) => {
	const place: [number, number, number][] = [[-30, 6, 1.0], [0, 12, 1.15], [30, 6, 1.0], [-17, -8, 0.9], [17, -8, 0.9], [0, -2, 0.7]];
		// v4 : à droite de la lune, à mi-hauteur de l'image (le carton « À SUIVRE » du haut ne les couvre pas) ; ils s'ouvrent quand la dernière rue s'éteint
	return <>{place.map(([x, y, sc], i) => <PetitOeil key={i} p={[x * 0.85 + YC[0], YC[1] + y * 0.9, YC[2]]} lacet={0} w={24 * sc} o={lis(k01(t, T_V1 - 0.1 + i * 0.07, T_V1 + 0.2 + i * 0.07))} />)}</>;
};


// ---------------------------------------------------------------- scène
/** Relecture : caméra libre (repère du lieu) à la place de celle du plan. */
const CamLibre = React.createContext<{de: V3; vers: V3; fov?: number} | null>(null);
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4(), libre = React.useContext(CamLibre);
	const t = Math.min(tv, FIN_FINALE - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_FINALE, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
		const sv = libre ? {de: libre.de, vers: libre.vers, fov: libre.fov ?? 40, flou: 0} : p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const uu = kc * kc * (3 - 2 * kc), cp = vue.a ? vue.de.clone().lerp(vue.a, uu) : vue.de.clone(), camL: V3 = [cp.x - O[0], cp.y - O[1], cp.z - O[2]];
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode = null;
	if (p.lieu === "arene") decor = <Arene t={t} exalte={p.exalte ?? 0.35} vague={p.vague ?? 0} torches={feuVivant(t) && !p.sansTorches ? TORCHES_N : 0} torchesEchelle={t > T_W3 ? feuEchelle(t) : 1} assombrir={assombrirFoule(t)} torchesExactes couleursCollines={blanc(t) > 0.3 ? COLLINES_BLANC : undefined} />;
	else if (p.lieu === "cachot") decor = <LIEUX.cachot.Comp t={t} {...({porte: porteK(t), lueur: lueurK(t), glisse: lis(k01(t, L(4), M(4, "violette"))), grille: true, fill: fillK(t)} as object)} />;
	else if (p.lieu === "terrasse") decor = <TerrasseNuit t={t} ville lum={lumVille(t)} />;
	else decor = <Lx.Comp t={t} />;
	const ef = p.eclF ? p.eclF(t) : p.lieu === "arene" ? eclArene(t, p.ecl ?? {}) : {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...p.ecl} {...ef} etal={{...(p.ecl?.etal ?? {}), ...(ef.etal ?? {})}} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} />
		<group position={O}>
			{decor}
			<CamCtx.Provider value={camL}>{pret && p.jeu({t, d, k, dur: fin - p.t})}</CamCtx.Provider>
		</group>
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, compositions
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/flamme|feu|dragon/i, "#ff6a4a"], [/ombre|noir|yeux|Six|éteintes/i, "#9b8cff"], [/lumière|lame|épée|violette|clé|Zéphine|soleil/i, "#fff4c8"], [/gong|arène|deux|blanche|Côme|mère/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	if (t > FIN_FINALE - 0.16) return null;   // v4 : rien sur le noir final (le carton suit)
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** v5 : texte de la règle du monde (même style que les textes de règle de la partie 6), en haut au milieu, de la 1re image jusqu'à « La mienne ». */
const TXT_STYLE: React.CSSProperties = {fontFamily: "Outfit", fontWeight: 900, color: "#ffd93b", WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", lineHeight: 1.04};
const Regle: React.FC<{t: number}> = ({t}) => t < M(0, "La") - 0.02 ? (
	<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 205}}>
		<div style={{...TXT_STYLE, fontSize: 84, transform: `scale(${interpolate(spring({frame: Math.round(t * 30), fps: 30, config: {damping: 12, stiffness: 240, mass: 0.5}}), [0, 1], [0.9, 1])})`}}>PLUS DE LUMIÈRE<br />= PLUS D'OMBRE</div>
	</AbsoluteFill>
) : null;
/** v5 : assombrissement de la cellule (lignes 1 à 3), réglé plan par plan pour tomber à 55-60 % de la luminance moyenne de la v4 (mesurée sur la vidéo). */
const NOIR_CELLULE: Record<string, number> = {"1a": 0.08, "1b": 0.08, "1c": 0.19, "2a": 0.2, "3a": 0.15, "3b": 0.15, "3c": 0.1, "3d": 0.15};
const Voiles: React.FC<{t: number}> = ({t}) => {
	let pn = ""; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pn = PLANS[q].n;
	const cellule = NOIR_CELLULE[pn] ?? 0;
	const fl = (t0: number, f = 0.55, d = 0.1) => t >= t0 && t < t0 + d ? f * (1 - (t - t0) / d) : 0;
	const flash = fl(T_FBH, 0.12, 0.07) + fl(T_W1, 0.12, 0.1) + fl(T_W3, 0.25, 0.1) + fl(T_AVALE, 0.35, 0.1) + fl(T_HIT, 0.6, 0.1) + fl(T_MUR, 0.4, 0.1) + fl(T_SW, 0.12, 0.1) + fl(T_J2, 0.12, 0.1) + fl(T_CL, 0.25, 0.1);
	const noir = t >= FIN_FINALE - 0.02 ? 1 : t > FIN_FINALE - 0.26 ? (t - (FIN_FINALE - 0.26)) / 0.26 : 0;
	const pic = lis(k01(t, T_BLANC1 - 0.25, T_BLANC1 - 0.15)) * (1 - lis(k01(t, T_BLANC1 - 0.1, T_BLANC1 + 0.0)));
		return <>{cellule > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: cellule}} />}{pic > 0.01 && <AbsoluteFill style={{backgroundColor: "#fff8ea", opacity: 0.32 * pic}} />}{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fff4e0", opacity: Math.min(0.8, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: Math.min(1, noir)}} />}</>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const Finale: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Regle t={t} />
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
// ---------------------------------------------------------------- contrôle des distances sur TOUT l'épisode (outils/controle_distance_finale.sh)
/** Personnages présents à l'instant t (centres, repère du lieu), d'après le plan qui filme. Seuils : 2,6 entre centres (bras compris),
 *  3,2 entre Milo et Côme au contact des coups ; Côme à 1,2 au moins du mur (tête penchée comprise) ; la mère hors de la chaise quand elle est debout. */
export const controleFinale = (dt = 1 / 30) => {
	const bad: string[] = []; let min = 1e9, quand = "";
	const contact = (t: number) => [[T_L1 - 0.15, T_L1 + 0.15], [T_L2 - 0.15, T_L2 + 0.15], [T_HIT - 0.15, T_HIT + 0.4]].some(([a, b]) => t >= a && t <= b);
	for (let t = 0; t < FIN_FINALE; t += dt) {
		let pi = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) pi = j;
		const p = PLANS[pi], A: {n: string; p: V3}[] = [];
		if (p.lieu === "cachot") {
			const cour = k01(t, T_COURSE, T_COURSE + 0.9), z = -4.4 + 31 * COURBES.entree(cour);
			A.push({n: "Milo", p: [0, 0, z]});
			if (t >= L(5) - 0.1) A.push({n: "Zephine", p: ZEPH_P(t)});
		} else if (p.lieu === "arene") {
			if (t >= T_R0 - 0.05) A.push({n: "Milo", p: miloPos(t)});
			if (comeVisible(t)) A.push({n: "Come", p: comePos(t)});
			A.push({n: "Directrice", p: dirPos(t)});
			if (p.n === "10g") A.push({n: "Garde", p: [-4.6, 0, -10.2]}, {n: "Gong", p: [-8.6, 0, -12]});
			if (p.n === "19b") for (let i = 0; i < 14; i++) {const x = -14 + (i % 7) * 4.9 + (i > 6 ? 2.4 : 0), z = 12.5 + (i > 6 ? 3.2 : 0) + k01(t, M(19, "au-dessus") - 0.2, L(19, 1)) * 2.0; A.push({n: "Figurant" + i, p: [x, 0, z]});}
			if (["7a", "7b", "9b", "17b", "26a", "26b", "26c"].includes(p.n)) A.push({n: "Mere", p: merePos(t)});
			if (p.n === "7a") {const c = Math.cos(MERE_LACET * DEG), s = Math.sin(MERE_LACET * DEG); for (const x of [-3.9, 3.9]) A.push({n: "Porteur" + x, p: [MERE_TR[0] + x * c, MERE_TR[1], MERE_TR[2] - x * s]});}
		}
		for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
			const a = A[i], b = A[j], d = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
			const mc = (a.n === "Milo" && b.n === "Come") || (a.n === "Come" && b.n === "Milo"), seuil = mc && contact(t) ? ECART_CONTACT : 2.6;
			if (Math.abs(a.p[1] - b.p[1]) > 6) continue;
			if (d - seuil < min) {min = d - seuil; quand = `${t.toFixed(2)} ${p.n} ${a.n}/${b.n} ${d.toFixed(2)} (seuil ${seuil})`;}
			if (d < seuil - 1e-6) bad.push(`${t.toFixed(2)} s, plan ${p.n} : ${a.n} / ${b.n} = ${d.toFixed(2)} < ${seuil}`);
		}
		// Côme et le mur du podium : centre + tête penchée (4,75 × sin 5°) à 1,2 au moins du plan du mur
		if (comeVisible(t) && p.lieu === "arene") {const c = comePos(t), tete = c[2] + 4.75 * Math.sin(5 * DEG); if (Z_MUR - Math.max(c[2], tete) < 1.2) bad.push(`${t.toFixed(2)} s : Côme à ${(Z_MUR - Math.max(c[2], tete)).toFixed(2)} du mur`);}
		// la mère et sa chaise : debout, elle est sortie de la chaise (siège jusqu'à 1,1 devant le centre, corps 0,5)
		{const lev = mereLevee(t), av = mereAvance(t); if (lev > 0.85 && av < 1.6) bad.push(`${t.toFixed(2)} s : la mère debout dans la chaise (avancée ${av.toFixed(2)})`);}
	}
	return {bad, min, quand};
};
/** Planche du dragon seul : caméra à `d` du milieu du corps, sous l'angle `az` (degrés autour de l'axe y) et `el` (élévation), à l'instant `tD`. */
const SceneDragon: React.FC<{tD: number; az: number; el: number; d: number}> = ({tD, az, el, d}) => {
	const pret = usePret4(), O = LIEUX.arene.O;
	const h = cheminDragon(tD), m = cheminDragon(tD - DRAGON_N * DRAGON_LAG * 0.4), c: V3 = [(h[0] + m[0]) / 2, (h[1] + m[1]) / 2, (h[2] + m[2]) / 2];
	const de: V3 = [c[0] + Math.sin(az * DEG) * Math.cos(el * DEG) * d, c[1] + Math.sin(el * DEG) * d, c[2] + Math.cos(az * DEG) * Math.cos(el * DEG) * d];
	const vue: Vue4 = {de: V(de[0] + O[0], de[1] + O[1], de[2] + O[2]), vers: V(c[0] + O[0], c[1] + O[1], c[2] + O[2]), fov: 50, flou: 0};
	return <>
		<Cam4 v={vue} k={0} t={tD} />
		<Eclairage4 amb="salle" {...LIEUX.arene.ecl} {...SOL_HAUT} {...eclArene(tD, SOL_HAUT)} etal={{...(eclArene(tD, SOL_HAUT).etal ?? {})}} cible={[c[0] + O[0], c[1] + O[1], c[2] + O[2]]} sujets={[]} rayon={3} flou={0} net={V(c[0] + O[0], c[1] + O[1], c[2] + O[2])} />
		<group position={O}><Arene t={tD} exalte={0.5} />{pret && <DragonF t={tD} />}</group>
	</>;
};
/** Position de la caméra (repère du lieu) à l'instant t, comme dans Scene : pour les contrôles de distance au dragon. */
export const cameraFinale = (t: number): {n: string; de: V3} => {
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_FINALE, k = (t - p.t) / (fin - p.t), sv = p.suivi?.(t);
	if (sv) return {n: p.n, de: sv.de};
	const kc = (p.kf ?? vif)(k), uu = kc * kc * (3 - 2 * kc), a = p.vue.a ?? p.vue.de;
	return {n: p.n, de: [mx(p.vue.de[0], a[0], uu), mx(p.vue.de[1], a[1], uu), mx(p.vue.de[2], a[2], uu)]};
};
export {cheminDragon, dragonVisible, tailleDragon, DRAGON_N, DRAGON_LAG, lagDragon, T_DR0, T_ENTRE};
export const N_RELECTURE_FINALE = PLANS.length * 3;
export const PLANS_FINALE = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureFinale: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean; temps?: number[]; exprMere?: string[]; exprMilo?: string[]; dragon?: [number, number, number, number][]; libre?: [number, V3, V3, number][]}> = ({pos, liste, pas, repere, sansTexte, temps, exprMere, exprMilo, dragon, libre}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
			if (libre) {const e = libre[Math.min(f, libre.length - 1)]; return <AbsoluteFill style={{backgroundColor: "#000"}}><CamLibre.Provider value={{de: e[1], vers: e[2], fov: e[3]}}>{rendu(e[0])}</CamLibre.Provider></AbsoluteFill>;}
	if (dragon) {const e = dragon[Math.min(f, dragon.length - 1)]; return <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><SceneDragon tD={e[0]} az={e[1]} el={e[2]} d={e[3]} /></ThreeCanvas></AbsoluteFill>;}
	if (exprMilo) {const e = exprMilo[Math.min(f, exprMilo.length - 1)]; return <AbsoluteFill style={{backgroundColor: "#000"}}><ExprMiloCtx.Provider value={e as Ex}>{rendu(29.2)}</ExprMiloCtx.Provider></AbsoluteFill>;}
	if (exprMere) {const e = exprMere[Math.min(f, exprMere.length - 1)]; return <AbsoluteFill style={{backgroundColor: "#000"}}><ExprMereCtx.Provider value={e as Ex}>{rendu(M(17, "hoché"))}</ExprMereCtx.Provider><div style={{position: "absolute", top: 40, left: 40, fontSize: 80, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{e}</div></AbsoluteFill>;}
	if (temps) {t = Math.min(temps[Math.min(f, temps.length - 1)], FIN_FINALE - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_FINALE) - PLANS[i].t);}
	else if (pas) {t = Math.min(f * pas, FIN_FINALE - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_FINALE) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_FINALE; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Regle t={t} />
			<SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [Anneau5, Etincelles5, FlammeCouleur, DEG, COME_BRAS_CROISES, GARDE, DEBOUT, ASSIS_SOL, CP, PORTE_M, MAIN_FEU, T_R1, T_ARMS, T_BLANC0, T_BLANC1, T_DR0, T_LEVEE0, T_LEVEE1, T_YEUX0, T_NOIR, L, lacetVers, mx, geantYeux, GARDE_A, GARDE_B, ASSIS_SOL, repereMain4, tremble, Foule6, TorcheMain, ADDITIF, ECL_REF];
