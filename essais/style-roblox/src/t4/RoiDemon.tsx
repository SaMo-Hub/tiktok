// « Le Roi Démon » partie 1 (a52, Anime Cube, 21/12/2026) : première vidéo au style Moussa City. Plan de fabrication :
// episodes/a52-roi-demon/plan-fabrication.md (61 plans calés sur la voix ; un plan « 27 » en deux parties = « 27a », « 27b »).
// Composition à 120 i/s (TOUT en secondes : `useVideoConfig().fps`, jamais de 30 en dur), rendu final par outils/rendu60_flou.sh
// (60 i/s + flou de mouvement), sous-titres rendus à part. Un plan = {n, t, lieu, cam, ecl, flou, sujet, jeu}. Caméra Moussa : elle avance
// dans tous les plans (`av`, 4 % de la distance par seconde) et donne un coup de zoom (ressort) sur les mots marqués ⚡ (`zooms`).
// Règle de Sacha : les yeux du personnage qui parle ou réagit sont lisibles sur toutes les images (tête haute, jamais penchée en avant).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Tenue4, repereMain4, squelette4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Partie, VIF, ressortT} from "./Anim4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose, poser} from "./Poses4";
import {eclAC} from "./StyleAC";
import {bouche60, caler60} from "./Fluide60";
import {LIEUX_RD, RD, placeClasse, placeFile, placePhoto} from "./LieuxRoiDemon";
import {AIKO, HARU, HARU_ROUGE, K_CORPS, K_TETE, MOQUEUR, PALADIN_A, PALADIN_B, PROF, TENZO, eleveRD, haruLunettes, villageoisRD} from "./TroupeRoiDemon";
import {Carre, LunettesSoleilHaru, RoiDemonGeant} from "./AccessoiresRoiDemon";
import {Bulletin, BouleRiz, EpeeSacree} from "./ObjetsRoiDemon";
import {EpeeBois} from "../../../../bibliotheque/three/armes/EpeeBois";
import {Chien} from "../../../../bibliotheque/three/objets/Chien";
import {Anneau5, Eclats5, Etincelles5, HaloFX, Poussiere5} from "./FX5";
import {R5, YEUX5} from "./Yeux5";
import {IMAGES_VISAGE} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import mots from "../../episodes/a52-roi-demon/mots.json";
import bouches from "../../episodes/a52-roi-demon/bouche.json";
import lignesVoix from "../../episodes/a52-roi-demon/lignes.json";

type P = Partial<Eclairage4Props>;
type NomLieu = keyof typeof LIEUX_RD;
const REG = LIEUX_RD as unknown as Record<NomLieu, {O: V3; Comp: React.FC<Record<string, unknown>>; ecl: P}>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rad = THREE.MathUtils.degToRad;
const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
const lis = (k: number) => k * k * (3 - 2 * k);
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));

// ---------------------------------------------------------------- horloge : la voix de a52
const LG = lignesVoix as {debut: number; fin: number}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; qui?: string};
const MOTS = (mots as {mots: Mot[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
/** Mot d'une ligne (casse et ponctuation ignorées), k = 0 début … 1 fin du mot. */
export const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MOTS.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return LG[i].debut + 0.5 * (LG[i].fin - LG[i].debut);}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_RD = (bouches as unknown as {duree: number}).duree;
const B = bouches as unknown as Record<string, string>;
const en = (qui: string, t: number) => bouche60(B[qui], t);

// ---------------------------------------------------------------- caméra Moussa
type Cam = {de: V3; vers: V3; fov?: number; /** avance (part de la distance au sujet par seconde) */ av?: number; /** coups de zoom (instants en s) */ zooms?: number[];
	/** dérive (unités / s) */ derive?: V3; penche?: number};
const v3 = (q: V3) => new THREE.Vector3(...q);
const vueDe = (c: Cam, t: number, t0: number, O: V3): Vue4 => {
	const d = Math.max(0, t - t0), de = v3(c.de).add(v3(O)), vers = v3(c.vers).add(v3(O));
	const dir = vers.clone().sub(de), av = c.av ?? 0.04;
	const pos = de.clone().addScaledVector(dir, av * d);
	if (c.derive) {pos.addScaledVector(v3(c.derive), d); vers.addScaledVector(v3(c.derive), d);}
	// coup de zoom : le champ se resserre d'un coup avec dépassement puis se pose (≈ 0,2 s) ; les coups s'ajoutent
	const zoom = (c.zooms ?? []).reduce((s, tz) => s + (t >= tz ? 0.17 * ressortT(t - tz, 4.5, 0.4) : 0), 0);
	return {de: pos, vers, fov: (c.fov ?? 40) * (1 - Math.min(0.45, zoom)), penche: c.penche, flou: 0};
};
/** Gros plan : caméra à `d` du point `c`, côté `az` (° ; 0 = côté +z ; az = lacet du personnage + 180 → de face). */
const gp = (c: V3, az: number, d: number, fov = 30, o: Partial<Cam> & {dy?: number} = {}): Cam => {
	const {dy = 0.15, ...r} = o;
	return {de: [c[0] + S(rad(az)) * d, c[1] + dy, c[2] + C(rad(az)) * d], vers: c, fov, ...r};
};
const cam = (de: V3, vers: V3, fov = 40, o: Partial<Cam> = {}): Cam => ({de, vers, fov, ...o});

// ---------------------------------------------------------------- plans
type Jeu = (c: {t: number; d: number; dur: number; camW: V3}) => React.ReactNode;
type Plan = {n: string; t: number; lieu: NomLieu; cam: Cam; ecl?: P | ((t: number) => P); flou: number; sujet?: (t: number) => V3; rayon?: number; lp?: (t: number) => Record<string, unknown>;
	/** position verticale du sous-titre (px) */ st?: number; jeu?: Jeu; ratio?: number};

const E = (lieu: NomLieu, flouFond: number, o: P & {contre?: Partial<NonNullable<P["contre"]>>} = {}): P => eclAC(REG[lieu].ecl, {...o, flouFond: lieu === "rdParvis" ? 0 : flouFond});   // parvis : net (flouFond 0) (liseré rose autour des objets clairs sur le ciel, rel7)

type Ex = React.ComponentProps<typeof PersoVif4>["expr"];
type Acteur = {nom: string; tn: Tenue4; t: number; p: V3; lacet: number; expr?: Ex; a?: Angles4; qui?: string; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[];
	ouvre?: number; /** échelle de l'ouverture de la bouche (1 = normal) */ bk?: number; objetD?: React.ReactNode; objetG?: React.ReactNode; regard?: [number, number]; ouverts?: boolean; ampl?: number; incline?: [number, number]; bouchePlate?: boolean};
const Pj: React.FC<Acteur> = ({tn, qui, t, p, lacet, ouvre = 0, bk = 1, ampl = 0.35, humeur = "attentif", vif = 1.5, parties = VIF.debout, ...r}) => {
	return (
	<PersoVif4 {...tn} {...r} t={t} pos={p} lacet={lacet} ampl={ampl} parle={Math.max(qui ? en(qui, t) : 0, ouvre) * bk} humeur={humeur} vif={vif} parties={parties} />);
};
const eleve = (k: number, genre?: "garcon" | "fille") => eleveRD(k, genre ? {genre} : {});
const ELEVES = Array.from({length: 24}, (_, i) => eleve(i, i % 3 === 1 ? "fille" : "garcon"));

// ---------------------------------------------------------------- poses
const AS = (t: number, o: Angles4 = {}): Angles4 => poser({...pose("assis", t, {sol: false}), cou: [-3, 0, 0], ...o});
const REP = (t: number, o: Angles4 = {}): Angles4 => poser({...pose("repos", t, {sol: false}), cou: [-3, 0, 0], ...o});
const jb = (x: Angles4["jambeD"]): number[] => (Array.isArray(x) ? x : [x ?? 0, 0, 0, 0]);
/** Corps bouncy d'un personnage debout qui attend : bassin qui se balance, buste qui rebondit (la couche vivante `vif` 1,5 fait le reste). */
const BOUNCE = (t: number, g = 0, k = 1): Angles4 => REP(t, {racine: [0.1 * Math.abs(S(t * 5 + g)) * k, 0, 2.5 * S(t * 2.6 + g) * k], taille: [2 * S(t * 5 + g) * k, 3 * S(t * 2.6 + g) * k, 2 * S(t * 3.1 + g)], cou: [-3, 5 * S(t * 2.2 + g), 3 * S(t * 3 + g)]});

// ================================================================ décors partagés : ombre cornue, plume, goutte, pétales
const texOmbre = (() => {
	let tx: THREE.CanvasTexture | null = null;
	return () => {
		if (tx) return tx;
		const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const g = cv.getContext("2d")!;
		g.fillStyle = "rgba(10,4,10,0.88)"; g.shadowColor = "rgba(10,4,10,0.9)"; g.shadowBlur = 14;
		// cornes
		g.beginPath(); g.moveTo(190, 150); g.quadraticCurveTo(120, 90, 130, 20); g.quadraticCurveTo(170, 80, 215, 110); g.fill();
		g.beginPath(); g.moveTo(322, 150); g.quadraticCurveTo(392, 90, 382, 20); g.quadraticCurveTo(342, 80, 297, 110); g.fill();
		// tête et cou, épaules
		g.beginPath(); g.ellipse(256, 160, 70, 80, 0, 0, 7); g.fill();
		g.beginPath(); g.moveTo(200, 210); g.lineTo(312, 210); g.lineTo(420, 290); g.lineTo(400, 512); g.lineTo(112, 512); g.lineTo(92, 290); g.closePath(); g.fill();
		// ailes en lambeaux
		for (const sg of [-1, 1]) {
			g.beginPath(); g.moveTo(256 + sg * 140, 280);
			g.lineTo(256 + sg * 250, 130); g.lineTo(256 + sg * 215, 215); g.lineTo(256 + sg * 256, 250); g.lineTo(256 + sg * 215, 300); g.lineTo(256 + sg * 250, 360); g.lineTo(256 + sg * 160, 360); g.closePath(); g.fill();
		}
		g.shadowBlur = 0; g.fillStyle = "rgba(255,60,30,0.9)";
		for (const sg of [-1, 1]) {g.beginPath(); g.ellipse(256 + sg * 30, 160, 17, 8, sg * 0.35, 0, 7); g.fill();}
		tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
	};
})();
/** Ombre portée cornue (silhouette du Roi Démon) à plat sur un mur (`mur`) ou le sol. `a` = opacité. */
const OmbreCornue: React.FC<{p: V3; ry?: number; s?: number; a?: number; sol?: boolean}> = ({p, ry = 0, s = 7, a = 1, sol}) => (
	a > 0.01 ? <mesh position={p} rotation={sol ? [-Math.PI / 2, 0, ry] : [0, ry, 0]} renderOrder={5}><planeGeometry args={[s, s]} /><meshBasicMaterial map={texOmbre()} transparent opacity={a} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh> : null
);
const matRouge = new THREE.MeshStandardMaterial({color: "#b8141c", roughness: 0.5, emissive: "#600008", emissiveIntensity: 0.4});
const matPeau = new THREE.MeshStandardMaterial({color: "#f2d4bc", roughness: 0.7});
const matManche = new THREE.MeshStandardMaterial({color: "#4a4e66", roughness: 0.8});
/** Plume rouge qui écrit, tenue par une main de professeur (bras de manche grise, main de peau). */
const PlumeMain: React.FC<{p: V3; k: number}> = ({p, k}) => (
	<group position={[p[0] + 0.5 * S(k * 14), p[1] + 0.05 * C(k * 30), p[2] + 0.12 * k]} rotation={[0, 0, -0.5]}>
		<mesh material={matRouge} position={[0, 0.9, 0]} rotation={[0, 0, 0.0]}><cylinderGeometry args={[0.03, 0.01, 1.8, 6]} /></mesh>
		<mesh material={matPeau} position={[0.12, 1.75, 0]}><boxGeometry args={[0.5, 0.42, 0.42]} /></mesh>
		<mesh material={matManche} position={[0.45, 2.2, 0]} rotation={[0, 0, 0.4]}><boxGeometry args={[0.7, 1.6, 0.6]} /></mesh>
	</group>
);
const matSueur = new THREE.MeshStandardMaterial({color: "#bfe4ff", roughness: 0.15, emissive: "#6fb0ff", emissiveIntensity: 0.4, transparent: true, opacity: 0.9});
const Goutte: React.FC<{p: V3; k: number}> = ({p, k}) => <mesh material={matSueur} position={[p[0], p[1] - 0.45 * k, p[2]]} scale={[0.07, 0.11 * (1 + 0.5 * k), 0.07]}><sphereGeometry args={[1, 10, 8]} /></mesh>;
const Petales: React.FC<{t: number; c: V3; r: number; n?: number}> = ({t, c, r, n = 44}) => (
	<group>{Array.from({length: n}).map((_, i) => {
		const a = i * 2.399, h = (t * (0.9 + (i % 5) * 0.12) + i * 0.37) % 1, x = c[0] + Math.cos(a) * r * ((i % 7) / 7 + 0.2) + 0.6 * S(t * 2 + i), y = c[1] + 9 - 9 * h, z = c[2] + S(a) * r * ((i % 5) / 5 + 0.2);
		return <mesh key={i} position={[x, y, z]} rotation={[t * 2 + i, t * 1.6, i]}><planeGeometry args={[0.28, 0.2]} /><meshBasicMaterial color={["#ffc4d4", "#fff0d0", "#ffa6bc"][i % 3]} side={THREE.DoubleSide} toneMapped={false} /></mesh>;
	})}</group>
);
const matFiss = new THREE.MeshBasicMaterial({color: "#1a0c10", toneMapped: false});
/** Dalles qui se fendent : fissures sombres qui s'ouvrent en étoile autour de `c` (k 0…1). */
const texAura = (() => {
	let tx: THREE.CanvasTexture | null = null;
	return () => {
		if (tx) return tx;
		const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const g = cv.getContext("2d")!;
		const gr = g.createRadialGradient(256, 256, 20, 256, 256, 250); gr.addColorStop(0, "rgba(110,0,10,0.9)"); gr.addColorStop(0.5, "rgba(70,0,10,0.55)"); gr.addColorStop(1, "rgba(40,0,8,0)");
		g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
		tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
	};
})();
const GEO_BOITE = new THREE.BoxGeometry(1, 1, 1);
/** Fissures plates et sombres dans les dalles (rel8) : lignes brisées qui s'effilent, boîtes de 1 mises à l'échelle (une seule géométrie). */
const Fissures: React.FC<{c: V3; k: number}> = ({c, k}) => (
	<group position={[c[0], 0.07, c[2]]}>{Array.from({length: 9}).flatMap((_, i) => {
		const a0 = i * 0.698 + 0.3, Ltot = (2.4 + (i % 3) * 1.6) * k, N = 5;
		let x = 0, z = 0, a = a0;
		return Array.from({length: N}).map((__, j) => {
			const L = Ltot / N, w = (0.13 - 0.022 * j) * (1 + 0.3 * (i % 2));
			a = a0 + 0.42 * S(i * 2.1 + j * 1.9) * (j > 0 ? 1 : 0);
			const mx = x + S(a) * L / 2, mz = z + C(a) * L / 2; x += S(a) * L; z += C(a) * L;
			return <mesh key={i + "-" + j} geometry={GEO_BOITE} material={matFiss} position={[mx, 0, mz]} rotation={[0, a, 0]} scale={[w, 0.02, L * 1.06]} />;
		});
	})}</group>
);
const EpeeVole: React.FC<{p: V3; r: V3}> = ({p, r}) => <EpeeBois cadre="objet" p={p} r={r} s={1.6} />;
const BOIS = <EpeeBois angle={18} />;

// ================================================================ classe
const CL = RD.classe, HS = CL.haru;
const DIR_FEN = (() => {const d = new THREE.Vector3(CL.montagne[0] - HS[0], 0, CL.montagne[2] - HS[2]).normalize(); return d;})();
/** Élèves assis dans la classe (tous les places sauf Haru) filtrés par `garde(col, rang)` ; ils regardent le tableau (lacet 180). */
const Classe: React.FC<{t: number; garde?: (c: number, r: number) => boolean; humeur?: Vif["humeur"]; vers?: number}> = ({t, garde = () => true, humeur = "attentif", vers = 0}) => (
	<>{[0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((r) => ({c, r}))).filter(({c, r}) => !(c === 3 && r === 3) && garde(c, r)).map(({c, r}) => {
		const k = c * 4 + r;
		return <Pj key={k} nom={"E" + k} tn={ELEVES[k]} t={t} p={placeClasse(c, r)} lacet={180} a={AS(t, {brasD: [75, 6, 40, 12, 14], brasG: [75, 6, 40, 12, 14], cou: [-3, vers * 55 * (1 - 0.15 * c), 0]})} humeur={humeur} vif={1.1} parties={vers > 0 ? VIF.souffle : VIF.assis} ampl={0.25} expr={k % 5 === 0 ? "sourire" : "neutre"} />;
	})}</>
);
const HARU_ASSIS = (t: number, o: Angles4 = {}): Angles4 => AS(t, {brasD: [48, 6, 18, 12, 14], brasG: [48, -10, 18, 12, 14], ...o});   // avant-bras posés sur le pupitre, jamais devant le menton
const jeuClasse = (o: {garde?: (c: number, r: number) => boolean; haru?: (t: number) => React.ReactNode; ombre?: (t: number) => number; sans?: boolean} = {}): Jeu => ({t}) => (
	<>
		{!o.sans && <Classe t={t} garde={o.garde} />}
		<OmbreCornue p={[8.6, 2.6, 12.1]} ry={Math.PI} s={10} a={o.ombre ? o.ombre(t) : 0} />
		{o.haru ? o.haru(t) : <Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t)} humeur="attentif" />}
	</>
);
const HHA: V3 = [7.8, 3.15, 9.45];   // centre de la tête de Haru assis

// ================================================================ plan 16 / 17 : la marche de Haru, les chiens
const V_MARCHE = 1.9, PH_MARCHE = PI2 * 0.9 * V_MARCHE;   // un pas toutes les 0,3 s
/** Rebond d'un pas (0…1) : le corps monte quand les jambes se croisent et retombe, genoux pliés, quand elles s'écartent. */
const rebond = (t: number) => Math.pow(1 - Math.abs(S(PH_MARCHE * t)), 1.5);
/** Marche qui sautille : buste presque droit (≤ 5°), tête haute (inclinaison ≤ 6°, regard vers la caméra), les deux bras balancent large en
 *  opposition avec les jambes, bassin qui monte et descend à chaque pas, genoux qui plient à l'appui, dépassement du bras et de la tête. */
const marcheSaute = (t: number): Angles4 => {
	const b = rebond(t), bt = rebond(t - 0.06), bb = rebond(t - 0.035), s = S(PH_MARCHE * t), sb = S(PH_MARCHE * (t - 0.04));
	const base = pose("marcher", t, {vitesse: V_MARCHE, force: 1.3, sol: false});
	const a: Angles4 = {...base,
		brasD: [-52 * sb, 8, 12 + 14 * (1 - bb), 0, 0], brasG: [52 * sb, 8, 12 + 14 * (1 - bb), 0, 0],
		taille: [1.5 + 2 * (1 - b), 3 * s, 2 * S(PH_MARCHE * t + 1)], buste: [0, 4 * s],
		cou: [-6 - 4 * (bt - 0.5), -3 * s, 5 * C(PH_MARCHE * (t - 0.06))],
		jambeD: [jb(base.jambeD)[0], jb(base.jambeD)[1] + 8 * (1 - b), 0, 0], jambeG: [jb(base.jambeG)[0], jb(base.jambeG)[1] + 8 * (1 - b), 0, 0]};
	const g = poser(a), r = g.racine ?? [0, 0, 0];
	return {...g, racine: [r[0] + 0.4 * b - 0.1, r[1] ?? 0, 3 * s]};
};
const T16 = 25.53, Z16_0 = -1.5, VIT16 = 4.6;
const zHaru = (t: number) => Z16_0 + VIT16 * (t - T16);
const HY_DEBOUT = 3.55;   // centre de la tête de Haru debout (taille 0,9, corps ×0,82)
const MATS_CARTABLE = {cuir: new THREE.MeshStandardMaterial({color: "#7a4a2a", roughness: 0.8}), sangle: new THREE.MeshStandardMaterial({color: "#4a2c18", roughness: 0.85}), or: new THREE.MeshStandardMaterial({color: "#d8b048", roughness: 0.3, metalness: 0.7})};
const CARTABLE = <HaruCartable />;
function HaruCartable() {
	const {cuir, sangle, or} = MATS_CARTABLE;
	const A: V3 = [0.62, 2.02, 0.54], Bq: V3 = [-0.75, 0.25, 0.55], d = v3(Bq).sub(v3(A)), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return (<group>
		<group position={[-0.15, 0.95, -0.82]}>
			<mesh material={cuir}><boxGeometry args={[1.5, 1.35, 0.52]} /></mesh>
			<mesh material={sangle} position={[0, 0.32, 0.27]}><boxGeometry args={[1.56, 0.7, 0.06]} /></mesh>
			<mesh material={or} position={[0, 0.12, 0.31]}><boxGeometry args={[0.28, 0.2, 0.05]} /></mesh>
		</group>
		<mesh material={sangle} position={[(A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, (A[2] + Bq[2]) / 2]} quaternion={q}><boxGeometry args={[0.17, L, 0.05]} /></mesh>
		<mesh material={sangle} position={[0.62, 2.04, 0]}><boxGeometry args={[0.2, 0.05, 1.1]} /></mesh>
	</group>);
}
/** Haru aux yeux rouges derrière ses lunettes de soleil à verres un peu transparents (0,72) : les vrais yeux rouges se voient, aucune lueur additive (rel8). */
const L32 = {v: false}, L59 = {v: false};
const HARU_LUN_32: Tenue4 = {...HARU, extraTete: React.createElement(Carre, {k: K_TETE}, React.createElement(LunettesSoleilHaru, {opacite: 0.72, reglage: L32}))};
const HARU_LUN_59: Tenue4 = {...HARU_ROUGE, extraTete: React.createElement(Carre, {k: K_TETE}, React.createElement(LunettesSoleilHaru, {opacite: 0.72, reglage: L59}))};
const HARU_LUN_ROUGE: Tenue4 = {...HARU_ROUGE, extraTete: React.createElement(Carre, {k: K_TETE}, React.createElement(LunettesSoleilHaru, {opacite: 0.72}))};
const HARU_C: Tenue4 = {...HARU, extraBuste: CARTABLE};
/** Chiens de la rue (en cascade au plan 17) : [x, z, lacet °, robe]. */
const CHIENS16: [number, number, number, "roux" | "noir" | "blanc"][] = [[-2.7, 7.0, 70, "roux"], [2.9, 9.3, -70, "noir"], [-2.9, 12.0, 75, "blanc"], [2.8, 14.6, -80, "roux"], [-2.8, 17.0, 70, "noir"]];
const CHIENS17: [number, number, number, "roux" | "noir" | "blanc"][] = [[3.0, 7.0, -75, "roux"], [3.0, 8.6, -75, "noir"], [3.0, 10.2, -75, "blanc"], [3.0, 11.8, -75, "roux"], [3.0, 13.4, -75, "noir"]];
const jeu16: Jeu = ({t}) => {
	const z = zHaru(t), x = 0.2 + 0.1 * S((t - T16) * 3);
	return <>
		<Pj nom="Haru" tn={HARU_C} t={t} p={[x, 0, z]} lacet={4 * S((t - T16) * 2.6)} expr="neutre" a={marcheSaute(t - T16)} humeur="attentif" vif={1.4} parties={VIF.tete} />
		{CHIENS16.map(([cx, cz, ry, robe], i) => <Chien key={i} p={[cx, 0, cz]} ry={rad(ry)} robe={robe} incline={0} t={t} graine={i} s={1.1} regard={[0.3, 0]} />)}
	</>;
};
const T17 = 26.80;
const jeu17: Jeu = ({t}) => {
	const z = zHaru(t), x = 0.2 + 0.1 * S((t - T16) * 3);
	return <>
		<Pj nom="Haru" tn={HARU_C} t={t} p={[x, 0, z]} lacet={4 * S((t - T16) * 2.6)} expr="neutre" a={marcheSaute(t - T16)} humeur="attentif" vif={1.4} parties={VIF.tete} />
		{CHIENS17.map(([cx, cz, ry, robe], i) => {
			const tb = T17 + 0.08 + i * 0.2;   // Haru approche : le chien s'aplatit en ressort
			const inc = Math.max(0, ressortT(t - tb, 5, 0.42));
			return <Chien key={i} p={[cx, 0, cz]} ry={rad(ry)} robe={robe} incline={cl(inc, 0, 1)} t={t} graine={i} s={1.1} />;
		})}
	</>;
};

// ================================================================ plan 60 : le cri d'Aiko
const T60 = 94.74;
const AIKO_P: V3 = [-6.0, 0, 3.2];
const CIBLE_HARU: V3 = [0.0, 4.2, 3.4];
const A_ARC = (t: number): number => {const u = t - T60; return ressortT(u, 8, 0.38) - 0.55 * ressortT(u - 0.12, 3.6, 0.4);};
/** Sursaut modéré (tête en arrière ≤ 10°, épaules qui montent, petit saut du bassin) puis tassement (genoux pliés, buste en avant, TÊTE HAUTE) ; le bras
 *  armé est tendu dès le début du plan (seul le corps sursaute). Bras libre le long du corps. */
const criAiko = (t: number): Angles4 => {
	const u = t - T60, a = A_ARC(t), vib = Math.exp(-u * 2.4) * S(u * PI2 * 3.2), rs = ressortT(u - 0.03, 7, 0.35) - 0.5 * ressortT(u - 0.14, 3.2, 0.4);
	const g = poser({...pose("repos", t, {sol: false}),
		brasD: [66, 16, 12, 0, 0], brasG: [4, 12, 10, 0, 0],
		taille: [-5 * a + 4 * (1 - a) * (u > 0.2 ? 1 : 0), 3 * vib, 3 * vib],
		jambeD: [0, 14 * cl(1 - a) + 4, 0, 3], jambeG: [0, 10 * cl(1 - a) + 4, 0, 3],
		epaules: [0, 0.12 * a, 0], cou: [-9 * rs - 3, 3 * vib, 3 * vib]});
	const r = g.racine ?? [0, 0, 0];
	return {...g, racine: [r[0] + 0.28 * Math.max(0, a - 0.3), r[1] ?? 0, 2 * vib]};
};
// Plan 60 (rel8) : gros plan du visage d'Aiko sans épée dans le cadre (bras sous le cadre), bouche grande ouverte, sursaut puis tassement ; aucune lumière sur le visage.
// Visage d'Aiko propre au plan 60 (rel11) : alias local de `aikoac` (mêmes calques d'yeux et même tête), bouche dessinée agrandie × `kb`, et pour `cri`
// yeux grands ouverts (yeux de « surpris »), sourcils levés puis froncés vers le centre, grande bouche ouverte « a ». Aiko ne change pas ailleurs.
const SC6 = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
const aikoCri = (variante: string, kb: number): Tenue4 => {
	const [vn, bo = "a"] = variante.split(":"), base = (AIKO.visageImage ?? "").replace(/^tete-/, "").replace(/-\d+$/, ""), alias = `${base}cri${vn}${bo}${Math.round(kb * 10)}`, img = `tete-${alias}-1`;
	const Y = YEUX5 as Record<string, unknown>;
	if (!Y[alias]) {
		Y[alias] = Y[base];
		const vb = VISAGE_PERSO[base] ?? {}, ouvert = R5(vn === "cri" ? "surpris" : vn, vn === "cri" ? {ouvre: 1.1, bas_op: 0, plis: 0, tasse: 0, bas: 0} : {});
		VISAGE_PERSO[alias] = {...vb, joues: 0, bouche: (vb.bouche ?? 1) * kb, expr: {...(vb.expr ?? {}), cri: {d: ouvert, g: ouvert, bouche: bo, sourcil: SC6(-30, -52, 12, 0), sueur: 0.6, tremble: 0}} as never};
		if (!Object.getOwnPropertyDescriptor(IMAGES_VISAGE, img)) Object.defineProperty(IMAGES_VISAGE, img, {get: () => IMAGES_VISAGE[AIKO.visageImage!], enumerable: true, configurable: true});
	}
	return {...AIKO, visageImage: img};
};
/** Essais du cri (planche d'essai) : variante lue dans la liste de relecture ; sans elle, la variante retenue. */
export const ESSAI_CRI: {v: [string, number]} = {v: ["horreur:o", 3.8]};
const jeu60: Jeu = ({t}) => {
	const u = t - T60, [ex, kb] = ESSAI_CRI.v;
	return <Pj nom="Aiko" tn={aikoCri(ex, kb)} t={t} p={AIKO_P} lacet={190} qui="aiko" bk={0.7} expr={[[0, "peur"], [T60 + 1.7, "cri"]] as unknown as Ex} ampl={1.0} a={criAiko(t)} humeur="tendu" vif={u < 0.3 ? 0.6 : 1.4} parties={VIF.souffle}
		objetD={<EpeeSacree angle={90} allume={0} lumiere={0} t={t} />} />;
};

// ================================================================ parvis : constantes
const PV = RD.parvis, SOCLE_G: V3 = PV.garde;
const FILE = (k: number): V3 => placeFile(k);
const ELV = (k: number, i?: number) => <Pj key={k} nom={"F" + k} tn={ELEVES[k % 24]} t={0} p={[0, 0, 0]} lacet={0} />;
void ELV;
/** Élèves en file devant le socle (lacet 180 : ils regardent le socle) ; `sauf` = rangs exclus ; `recul` 0…1 = ils reculent d'un pas. */
const File: React.FC<{t: number; n?: number; sauf?: number[]; recul?: number; haruK?: number; regard?: V3}> = ({t, n = 9, sauf = [], recul = 0, haruK = 3}) => (
	<>{Array.from({length: n}).map((_, k) => {
		if (sauf.includes(k)) return null;
		const p = FILE(k);
		return <Pj key={k} nom={"F" + k} tn={k === haruK ? HARU : ELEVES[(k * 5 + 2) % 24]} t={t} p={[p[0] + (k % 2 ? 1 : -1) * (0.9 + 0.35 * k) * recul, p[1], p[2] + 1.6 * recul]} lacet={180} a={BOUNCE(t, k)} humeur="attentif" vif={1.2} ampl={0.25} expr={k === haruK ? "neutre" : "neutre"} />;
	})}</>
);
const jeuParvis = (o: {file?: Partial<React.ComponentProps<typeof File>>; plus?: (t: number) => React.ReactNode} = {}): Jeu => ({t}) => <>{o.file !== undefined && <File t={t} {...o.file} />}{o.plus?.(t)}</>;
const TENZO_P: V3 = [-3.4, 0, -1.2];
const AIKO_FILE: V3 = [0.0, 0, 1.7];   // Aiko devant le socle, face à −z

// ================================================================ plan 1…
const LISTE: Plan[] = [];
const add = (n: string, t: number, lieu: NomLieu, c: Cam, jeu: Jeu, o: Partial<Plan> = {}) => LISTE.push({n, t, lieu, cam: c, flou: o.flou ?? 3, jeu, ...o});

// --- 1-2 : la classe, l'ombre cornue
add("1", 0.0, "rdClasse", cam([5.2, 6.0, -5.5], [7.4, 3.3, 9.4], 50, {av: 0.05}), jeuClasse({garde: (c, r) => r >= 2 && c < 3, ombre: () => 1}), {flou: 0, sujet: () => HHA, rayon: 3});
add("2", 2.07, "rdClasse", gp([7.8, 3.15, 9.45], 165, 8.0, 30, {zooms: [M(0, "Roi")]}), jeuClasse({sans: true, ombre: () => 1, haru: (t) => <Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {cou: [-4 + 2 * S((t - 2) * 3), -8 * S((t - 2) * 2.2), 3 * S((t - 2) * 3.3)]})} humeur="attentif" />}), {flou: 5, sujet: () => HHA, rayon: 2.6});
// --- 3 : l'épée dans son socle (contre-plongée symétrique)
add("3", 3.57, "rdParvis", cam([0, 0.7, 8.0], [0, 4.6, 0], 52), () => null, {flou: 0, sujet: () => [0, 4.2, 0], lp: () => ({epee: true})});
// --- 4-5 : il y a 500 ans
const T4 = 5.36, T5 = 8.10;
add("4", T4, "rdPasse", cam([0, 16, 30], [0, 24, -115], 46), ({t}) => <RoiDemonGeant pos={[0, 0, -115]} lacet={0} taille={8} t={t} k={1} />, {flou: 0, sujet: () => [0, 24, -115], rayon: 12, lp: () => ({k: 1})});
add("5", T5, "rdPasse", cam([0, 40, -80], [0, 38, -118], 30, {av: 0.03}), ({t}) => <RoiDemonGeant pos={[0, 0, -115]} lacet={0} taille={8} t={t} k={lis(k01(t, T5 + 0.1, T5 + 0.25)) * 1.4} />, {flou: 5, sujet: () => [0, 38, -115], rayon: 6, lp: () => ({k: 1})});
// --- 6-7 : Haru, le Roi Démon, la classe
add("6", 9.21, "rdClasse", gp([7.8, 3.15, 9.45], 215, 9.0, 30, {zooms: [M(3, "Roi")]}), jeuClasse({sans: true, ombre: () => 0, haru: (t) => {
	const k = ressortT(t - 9.21, 3.6, 0.38);
	return <Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {cou: [-3, 46 * (1 - k), 4 * S(t * 3)]})} humeur="attentif" />;
}}), {flou: 5, sujet: () => HHA, rayon: 2.6});
add("7", 11.55, "rdClasse", cam([-3.2, 6.0, -9.0], [6.6, 3.6, 9.2], 52), ({t}) => {
	const k = ressortT(t - 12.0, 4, 0.4);
	return <>
		<Classe t={t} garde={(c, r) => c >= 1 || r >= 1} vers={lis(k01(t, 12.35, 12.7))} />
		<Pj nom="Prof" tn={PROF} t={t} p={[0.5, 0.4, -8.6]} lacet={150} expr="neutre" a={REP(t, {brasD: [70 + 5 * S(t * 3), 10, 40, 0, 0]})} humeur="attentif" />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {brasD: [100 * k + 30 * (1 - k), 6, 20 + 30 * (1 - k), 0, 0]})} humeur="attentif" />
	</>;
}, {flou: 0, sujet: () => HHA, rayon: 4});

// --- 8-9 : les paladins dans la rue
const T8 = 13.57, T9 = 14.97;
const PAL = [PALADIN_A, PALADIN_B, PALADIN_A, PALADIN_B, PALADIN_A, PALADIN_B];
add("8", T8, "rdRue", cam([2.2, 1.6, 12], [0, 4.2, -2], 48), ({t}) => <>{PAL.map((tn, i) => {
	const x = [-4, -1.4, 1.4, 4, -2.7, 2.7][i], z0 = [-6, -6, -6, -6, -12, -12][i], z = z0 + 3.6 * (t - T8);
	return <Pj key={i} nom={"Pal" + i} tn={tn} t={t} p={[x, 0, z]} lacet={0} a={poser({...pose("marcher", t - T8, {vitesse: 1.3, force: 1.1, sol: false}), cou: [-3, 0, 0]})} humeur="attentif" vif={0.8} parties={VIF.tete} />;
})}</>, {flou: 3, sujet: () => [0, 4.2, 0], rayon: 6});
add("9", T9, "rdRue", gp([0.0, HY_DEBOUT, 4.0], 170, 7.5, 30, {av: 0.04}), ({t}) => <>
	<Pj nom="Haru" tn={HARU} t={t} p={[0, 0, 4.0]} lacet={170} expr={[[0, "neutre"], [T9 + 0.45, "peur"]] as unknown as Ex} a={BOUNCE(t, 1)} humeur="attentif" regard={[-0.5 * lis(k01(t, T9 + 0.6, T9 + 0.9)), 0]} />
	{PAL.slice(0, 4).map((tn, i) => <Pj key={i} nom={"Pal" + i} tn={tn} t={t} p={[[-3.4, 3.2, -1.4, 1.4][i], 0, -4 - i * 0.2]} lacet={i % 2 ? 175 : 185} a={REP(t, {cou: [-3, 70 * (1 - ressortT(t - (T9 + 0.05), 5, 0.4)), 0]})} humeur="attentif" />)}
</>, {flou: 5, sujet: () => [0, HY_DEBOUT, 4.0], rayon: 2.6});

// --- 10-12 : le pouvoir à un pour cent
const MAIN_HARU = (t: number, t0: number): Angles4 => HARU_ASSIS(t, {brasD: [58, 14, 84 - 14 * lis(k01(t, t0, t0 + 0.6)), 20, 0]});
const M10 = (t: number) => mainDe(HARU, HS, 180, MAIN_HARU(t, 17.0));
add("10", 16.51, "rdClasse", cam([9.4, 6.6, 9.0], [8.9, 2.4, 8.5], 34, {av: 0.03}), ({t}) => {
	const h = M10(t), q: V3 = [h[0], h[1] + 0.55, h[2]];
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={MAIN_HARU(t, 17.0)} humeur="attentif" />
		<Etincelles5 p={q} age={(t - 16.7) % 1.0} n={6} vitesse={0.9} dur={0.9} c="#ff2a1a" seed={5} haut={0.6} />
		<HaloFX p={q} c="#ff3018" s={0.5} o={0.5 * (1 - k01(t, 17.5, 17.9))} />
	</>;
}, {flou: 5, sujet: () => M10(17.2), rayon: 2.2});
add("11", 18.42, "rdClasse", gp([7.8, 3.15, 9.45], 235, 8.5, 32, {dy: 1.0, av: 0.03}), ({t}) => {
	const k = k01(t, 19.0, 19.15);
	return <>
		<Classe t={t} garde={() => false} />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {brasD: [30 + 45 * k - 5 * (1 - k), 8, 60, 12, 14], cou: [-4, -6 * S(t * 4), 3]})} humeur="attentif" />
	</>;
}, {flou: 5, sujet: () => HHA, rayon: 2.6});
add("12", 20.74, "rdClasse", gp([7.8, 3.15, 9.45], 190, 6.5, 30, {dy: 0.9}), jeuClasse({sans: true, haru: (t) => {
	const k = lis(k01(t, 20.74, 21.7));
	return <Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {cou: [-14 * k, 0, 0], taille: [-6 * k, 0, 0], epaules: [0, 0.1 * k, 0]})} humeur="attentif" />;
}}), {flou: 5, sujet: () => HHA, rayon: 2.6});
/** Onde d'éternuement (rel11) : cône translucide qui part de la bouche et s'élargit vers `vers` (jamais autour de la tête). Trois coques décalées. */
const OndeBouche: React.FC<{p: V3; vers: V3; age: number; dur?: number; vitesse?: number}> = ({p, vers, age, dur = 0.6, vitesse = 17}) => {
	if (age < 0 || age > dur) return null;
	const d = new THREE.Vector3(vers[0] - p[0], vers[1] - p[1], vers[2] - p[2]).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
	return <group position={p} quaternion={q} renderOrder={6}>{[0, 1, 2].map((i) => {
		const a = age - i * 0.07; if (a < 0) return null;
		const L = Math.max(0.05, vitesse * a * (1 - 0.25 * i)), o = 0.3 * k01(a, 0.03, 0.12) * (1 - k01(a, 0.15, dur)) * (1 - 0.3 * i);
		return <mesh key={i} position={[0, L / 2, 0]}><cylinderGeometry args={[0.3 * L + 0.08, 0.04, L, 40, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={o} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>;
	})}</group>;
};
// 13 : l'éternuement
const T13 = 21.82;
add("13", T13, "rdClasse", cam([2.4, 5.6, 3.4], [8.4, 3.3, 10.0], 44, {zooms: [M(8, "maths")], av: 0.05}), ({t}) => {
	const u = t - T13, s = ressortT(u - 0.12, 6, 0.4);
	return <>
		<Classe t={t} garde={(c, r) => c >= 2 || r >= 2} humeur="nerveux" />
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={[[0, "douleur"], [T13 + 0.2, "surpris"]] as unknown as Ex} a={HARU_ASSIS(t, {taille: [20 * s - 5, 0, 0], cou: [-8 - 16 * s, 0, 0], epaules: [0, 0.08 * s, 0]})} humeur="attentif" />
		<OndeBouche p={[7.62, 2.5, 8.3]} vers={[12.0, 4.2, 10.4]} age={u - 0.16} />
		{u > 0.15 && <Eclats5 p={[11.6, 4.9, 10.6]} age={u - 0.15} n={34} vitesse={9} dur={1.0} taille={0.22} seed={11} />}
	</>;
}, {flou: 0, sujet: () => HHA, rayon: 3, lp: (t) => ({sommet: 0, dehors: true, brise: t > T13 + 0.15})});
// 14-15 : la montagne perd son sommet
const MONT_VERS: V3 = [HS[0] + DIR_FEN.x * 600, 210, HS[2] + DIR_FEN.z * 600];
const sommetDe = (t: number) => t < 24.45 ? 0.04 + 0.56 * lis(k01(t, 22.93, 24.45)) : 0.6 + 0.4 * lis(k01(t, 24.45, 25.0));
add("14", 22.93, "rdClasse", cam([12.9, 5.2, 10.6], MONT_VERS, 26, {av: 0.0}), () => null, {flou: 0, sujet: () => [12.9, 5.2, 10.6], rayon: 1, lp: (t) => ({sommet: sommetDe(t)})});
add("15a", 24.45, "rdClasse", cam([12.9, 4.4, 10.6], [MONT_VERS[0], 130, MONT_VERS[2]], 64, {av: 0.0, zooms: [M(9, "sommet")]}), () => null, {flou: 0, sujet: () => [12.9, 5.2, 10.6], rayon: 1, lp: (t) => ({sommet: sommetDe(t)})});
add("15b", 25.03, "rdClasse", cam([11.7, 4.9, 5.0], [5.2, 3.3, 6.2], 48, {av: 0.05}), ({t}) => <>
	{[2.2, 4.2, 6.2, 8.2, 10.2].map((z, i) => <Pj key={i} nom={"Fe" + i} tn={ELEVES[(i * 3 + 1) % 24]} t={t} p={[5.2, 0, z]} lacet={90} expr="choque" a={REP(t, {brasD: [50, 4, 40, 0, 0], brasG: [50, 4, 40, 0, 0], racine: [0.1 * Math.abs(S(t * 6 + i)), 0, 0]})} humeur="nerveux" vif={1.2} />)}
	<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr="neutre" a={HARU_ASSIS(t, {cou: [-24, 0, 0]})} humeur="attentif" vif={0.6} />
</>, {flou: 0, sujet: () => [5.2, 3.6, 6.2], rayon: 5, lp: () => ({sommet: 1})});

// --- 16-17 : la rue, les chiens
add("16", T16, "rdRue", cam([0.8, 2.3, 15.0], [0.2, 3.3, 2.5], 40, {av: 0.035, derive: [0, 0, 0.0]}), jeu16, {flou: 3, rayon: 2.8, sujet: (t) => [0.2, HY_DEBOUT, zHaru(t)], lp: () => ({chiens: false})});
add("17", T17, "rdRue", cam([-9.0, 2.8, 5.6], [0.0, 2.8, 5.6], 58, {av: 0.0, derive: [0, 0, VIT16]}), jeu17, {flou: 3, rayon: 3, sujet: (t) => [0.2, 2.8, zHaru(t) + 1.2], lp: () => ({chiens: false})});

// --- 18-23 : cour d'escrime
const DUEL: [V3, V3] = [[-2.4, 0, 1], [2.4, 0, 1]];
const T18 = 28.05, T19 = 29.28;
// Plan 18 (rel8) : les deux épées de bois se croisent à hauteur de la taille (choc de lames, pointes loin des têtes ; distance contrôlée par `outils/mesure_a52.sh duel`).
const P18_H: V3 = [-2.4, 0, 1.2], P18_M: V3 = [2.4, 0, 1.2], LAC18_H = 75, LAC18_M = -75, S18 = 1.6;
const choc18 = (t: number) => {const u = t - (T18 + 0.5); return u < 0 ? 0 : 0.35 * ressortT(u, 9, 0.35) * Math.exp(-u * 2);};   // recul de la frappe
/** [angles du corps, angle de l'épée dans la main] de Haru (h) ou du moqueur (m) au plan 18. */
export const duel18 = (qui: "h" | "m", t: number): [Angles4, number] => {
	const u = t - T18, k = qui === "h" ? lis(k01(u, 0.2, 0.55)) : lis(k01(u, 0.1, 0.42)), r = choc18(t);
	if (qui === "h") return [REP(t, {brasD: [24 + 26 * k - 4 * r, -8 - 32 * k, 30, 0, 0], taille: [2 * k, -6 * k, 0], jambeD: [-12 * k, 14, 0, 4], cou: [-4, 0, 0]}), 75 + 15 * k];
	return [REP(t, {brasD: [14 + 16 * k - 4 * r, -20 * k, 30, 0, 0], taille: [3 * k, 8 * k, 0], jambeD: [-14 * k, 10, 0, 0], cou: [-5, 0, 0]}), 40 + 10 * k];
};
export const lames18 = (t: number): {h: [V3, V3]; m: [V3, V3]} => ({
	h: lameMain(HARU, P18_H, LAC18_H, duel18("h", t)[0], t, duel18("h", t)[1], S18),
	m: lameMain(MOQUEUR, P18_M, LAC18_M, duel18("m", t)[0], t, duel18("m", t)[1], S18)});
add("18", T18, "rdEscrime", cam([0.0, 4.2, 14.5], [0, 3.2, 1.2], 46), ({t}) => <>
	<Pj nom="Moqueur" tn={MOQUEUR} t={t} p={P18_M} lacet={LAC18_M} expr="moqueur" a={duel18("m", t)[0]} objetD={<EpeeBois angle={duel18("m", t)[1]} s={S18} />} humeur="attentif" vif={1.2} />
	<Pj nom="Haru" tn={HARU} t={t} p={P18_H} lacet={LAC18_H} expr="neutre" a={duel18("h", t)[0]} objetD={<EpeeBois angle={duel18("h", t)[1]} s={S18} />} humeur="las" vif={1.3} />
	{t > T18 + 0.5 && t < T18 + 1.0 && <><Etincelles5 p={[0, 2.4, 1.25]} age={t - T18 - 0.5} n={16} vitesse={5} dur={0.5} c="#ffe49a" seed={4} /><Anneau5 p={[0, 2.4, 1.25]} age={t - T18 - 0.5} rayon={2.2} dur={0.3} c="#fff3d0" /></>}
</>, {flou: 3, sujet: () => [0, 3.2, 1.2], rayon: 5, lp: () => ({})});
const chute = (t: number) => pose("chuteArriere", t - T19 - 0.12, {sol: true});
add("19", T19, "rdEscrime", cam([3.0, 3.8, 6.5], [-2.9, 2.2, 1.0], 42, {av: 0.04}), ({t}) => {
	const u = t - T19, vol = Math.max(0, u);   // rel9 : l'épée de bois lui échappe dès le début et tourne en l'air, loin de sa tête, côté opposé à la caméra
	return <>
		<Pj nom="Moqueur" tn={MOQUEUR} t={t} p={DUEL[1]} lacet={-95} expr="moqueur" a={REP(t, {brasD: [90, 6, 10, 0, 0]})} objetD={BOIS} humeur="attentif" />
		<Pj nom="Haru" tn={HARU} t={t} p={[DUEL[0][0] - 0.8 * lis(k01(u, 0.1, 0.6)), 0, DUEL[0][2]]} lacet={90} expr={[[0, "neutre"], [T19 + 0.2, "surpris"]] as unknown as Ex} a={u < 0.12 ? REP(t, {brasD: [50, 10, 60, 0, 0]}) : chute(t)} ampl={0.1} humeur="attentif" vif={0.3} />
		<EpeeVole p={[DUEL[0][0] - 1.2 * vol, 2.0 + 5 * vol - 9 * vol * vol, DUEL[0][2] - 1.0 - 4 * vol]} r={[vol * 14, vol * 5, vol * 9]} />
	</>;
}, {flou: 0, sujet: () => [-2.9, 2.8, 1], rayon: 4});
add("20", 30.12, "rdEscrime", gp([-1.0, 2.0, 1.0], 20, 10.0, 42, {dy: 1.0, av: 0.05}), ({t}) => {
	const u = t - 30.12, TH = 0.17, ur = Math.max(0, u - TH), ey = u < TH ? 3.7 + 3.8 * (1 - u / TH) ** 2 : 3.7 + 4.2 * ur - 15 * ur * ur, ex = -1.0 + (u < TH ? 0 : 3.4 * ur);
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[-1.0, 0, 1.0]} lacet={10} expr="surpris" a={poser({jambeD: [-88, 6, 0, 4], jambeG: [-88, -6, 0, 4], taille: [-2, 0, 0], brasD: [-18, 24, 20, 0, 0], brasG: [-18, 24, 20, 0, 0], cou: [-4 - 5 * Math.exp(-ur * 10), 0, 0]})} humeur="attentif" vif={1.0} />
		<EpeeVole p={[ex, ey, 1.2]} r={[0.2 + ur * 4, 0, 0.3]} />
	</>;
}, {flou: 3, sujet: () => [-1.0, 2.8, 1], rayon: 3});
add("21", 30.60, "rdEscrime", gp([0.4, 0.8, 1.0], 60, 9.5, 40, {dy: 2.4}), ({t}) => <Pj nom="Haru" tn={HARU} t={t} p={[0.4, 0, 1.0]} lacet={20} expr="douleur" a={pose("chuteArriere", 1.0, {sol: true})} ampl={0.1} humeur="attentif" vif={0.2} />, {flou: 3, sujet: () => [0.4, 1.0, 1], rayon: 4});
// Plan 22 (traversées, 22/12) : Haru est suspendu par les DEUX MAINS à la barre dorée du râtelier (y 3,65, face +z ; bras vers le haut et en arrière, 40° de la verticale), jambes relevées devant
// (pieds à ~0,25 du sol), corps à 0,9 devant le râtelier : rien ne flotte, rien ne traverse le bois.
add("22", 31.00, "rdEscrime", cam([-6.0, 2.4, -6.0], [-12, 2.4, -14.0], 44), ({t}) => <Pj nom="Haru" tn={HARU} t={t} p={[-12.0, -0.5, -13.6]} lacet={0} expr="peur" a={{brasD: [168, 4, 0, 0, 0], brasG: [168, 4, 0, 0, 0], jambeD: [-80, 4, 0, 0], jambeG: [-80, -4, 0, 0], cou: [6, 0, 0], racine: [0, 0, 2.5 * S(t * 11)]}} ampl={0.1} humeur="attentif" vif={0.3} />, {flou: 3, sujet: () => [-12, 2.4, -14], rayon: 3});
const GAR_M: V3 = [0.6, 3.65, 1.2];
// Plan 23 (rel8) : gros plan du moqueur seul, de 3/4 face, il rit la tête en arrière (ressort) ; fond flou.
add("23", 31.42, "rdEscrime", gp(GAR_M, 235, 7.0, 30, {zooms: [], dy: 0.4}), ({t}) => {
	const r = ressortT(t - 31.6, 5, 0.4), tr = S((t - 31.42) * 17);
	return <Pj nom="Moqueur" tn={MOQUEUR} t={t} p={[0.6, 0, 1.2]} lacet={200} qui="come" expr={[[0, "rire"], [32.36, "moqueur"]] as unknown as Ex} a={REP(t, {brasD: [8, 6, 10, 0, 0], brasG: [8, 6, 10, 0, 0], cou: [-4 - 14 * r, 6 * S(t * 3.1), 3 * tr], taille: [-6 * r + 2.6 * S(t * 22), 0, 2 * S(t * 22 + 1)], racine: [0.07 * Math.abs(S(t * 22)), 0, 0]})} humeur="joyeux" vif={1.6} ampl={0.45} />;
}, {flou: 5, sujet: () => GAR_M, rayon: 2.0});

// --- 24-25 : le bulletin
const BUL_P: V3 = [7.8, 4.0, 5.8];
add("24", 32.98, "rdClasse", cam([7.8, 4.3, 3.0], [7.8, 4.0, 5.8], 32, {av: 0.04}), ({t}) => <>
	<Bulletin p={BUL_P} r={[0, Math.PI, 0]} s={1.6} />
	<PlumeMain p={[BUL_P[0] + 0.2, BUL_P[1] - 0.5, BUL_P[2] - 0.05]} k={t - 32.98} />
</>, {flou: 3, sujet: () => BUL_P, rayon: 2});
const T25 = 34.82;
add("25", T25, "rdClasse", cam([HS[0] + 0.4, 3.5, 4.4], [HS[0] + 0.1, 3.2, 9.3], 32, {av: 0.04, zooms: [M(13, "Aucun")]}), ({t}) => {
	const k = lis(k01(t, 36.1, 36.9));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HS} lacet={180} expr={[[0, "neutre"], [36.3, "moqueur"]] as unknown as Ex} ouverts={true} a={HARU_ASSIS(t, {cou: [-2, 0, 0]})} humeur="attentif" />
		<Bulletin p={[HS[0] + 0.1, 3.4 - 3.8 * k, 8.1]} r={[0, Math.PI, 0]} s={1.5} />
	</>;
}, {flou: 3, sujet: () => HHA, rayon: 2.4});

// --- 26-34 : la cantine
const CT = RD.cantine, HARU_C_P = CT.haru, AIKO_C_P = CT.aiko;
const HC: V3 = [HARU_C_P[0], 3.1, HARU_C_P[2]], AC: V3 = [AIKO_C_P[0], 3.05, AIKO_C_P[2]];
// Avant-bras posés sur la table (plateau ≈ 1,75, au ventre) : épaule 75°, coude 40° → le coude passe au-dessus du plateau (avec 40°/70° il traversait le plateau).
const AS_B = (t: number, o: Angles4 = {}): Angles4 => AS(t, {brasD: [24, 8, 22, 10, 10], brasG: [24, -8, 22, 10, 10], ...o});   // mains basses, jamais devant le visage
const AS_T = (t: number, o: Angles4 = {}): Angles4 => AS(t, {brasD: [75, 6, 40, 12, 14], brasG: [75, -6, 40, 12, 14], ...o});
const TABLE_Z: V3 = [-3, 2.4, 1];
add("26", 37.32, "rdCantine", cam([-3, 5.8, -9.4], [-3, 3.6, 2.9], 46, {av: 0.05}), ({t}) => {
	const u = t - 37.32, w = k01(u, 0.2, 1.4), z = 7.2 - 4.3 * w, sit = lis(k01(u, 1.4, 1.8));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr="neutre" a={AS_B(t)} humeur="attentif" />
		<Pj nom="Aiko" tn={AIKO} t={t} p={[AIKO_C_P[0], (u > 1.4 ? 0.1 * Math.max(0, S((u - 1.4) * 8)) * Math.exp(-(u - 1.4) * 6) : 0), z]} lacet={180} expr="sourire"
			a={sit > 0.01 ? AS_B(t) : poser({...pose("marcher", t, {vitesse: 1.5, force: 0.8, sol: true}), cou: [-4, 0, 0]})} humeur="joyeux" vif={sit > 0.01 ? 1.2 : 0} />
	</>;
}, {flou: 3, sujet: () => [-3, 3.1, 2.9], rayon: 4});
const BOULE_P: V3 = [-1.7, 2.8, 1.1];
const AIKO_H: V3 = [AIKO_C_P[0], 0, AIKO_C_P[2]];   // (ex-rehaussée : la table, désormais au ventre, ne lui cache plus la poitrine)
const BRAS_RIZ = (q: number): Angles4 => ({brasD: [60 + 8 * q, -32, 45, 0, 0], brasG: [60 + 8 * q, -32, 45, 0, 0]});
const MAINS_RIZ = (t: number, q: number): V3 => {const a = AS_T(t, BRAS_RIZ(q)), d = mainDe(AIKO, AIKO_H, 180, a, true), g = mainDe(AIKO, AIKO_H, 180, a, false); return [(d[0] + g[0]) / 2, (d[1] + g[1]) / 2, (d[2] + g[2]) / 2];};
// Plan 27a (rel8) : insert sans mains, la boule de riz posée sur la table se casse en deux, une moitié glisse vers la droite du cadre.
add("27a", 39.77, "rdCantine", cam([-1.2, 4.34, -4.57], [-1.2, 1.91, 1.1], 26, {av: 0.03}), ({t}) => {
	const c = lis(k01(t, 40.0, 40.5)), g = 0.95 * lis(k01(t, 40.45, 41.05));
	return <BouleRiz p={[-1.2, 1.73, 1.1]} r={[0, 0, 0]} s={1.4} casse={c} glisse={g} />;
}, {flou: 3, sujet: () => [-1.2, 2.0, 1.1], rayon: 1.5});
add("27b", 41.1, "rdCantine", gp(HC, 225, 7.6, 30, {av: 0.04}), ({t}) => <>
	<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "neutre"], [41.5, "sourire"]] as unknown as Ex} a={AS_B(t)} humeur="attentif" />
	<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={180} expr="sourire" a={AS_B(t)} humeur="joyeux" vif={1.0} />
</>, {flou: 5, sujet: () => HC, rayon: 2.6});
add("28", 42.41, "rdCantine", gp([AC[0], 2.85, AC[2]], 175, 8.5, 30, {zooms: [], dy: 1.7}), ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={180} expr={[[0, "sourire"], [43.2, "neutre"], [43.6, "triste"]] as unknown as Ex} a={AS_B(t, {cou: [-3, 0, 0]})} humeur="attentif" vif={1.0} />, {flou: 5, sujet: () => AC, rayon: 2.6});
add("29", 43.81, "rdCantine", cam([-1.4, 5.8, -1.2], [-1.2, 2.9, 3.0], 32, {av: 0.03}), ({t}) => {
	const k = lis(k01(t, 43.9, 44.4));
	return <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_H} lacet={180} expr="triste" a={AS_T(t, {brasD: [30 + 2 * k, -40 * k, 62 * k, 80 * k, 30 * k], cou: [-3, 0, 0]})} humeur="attentif" vif={1.0} />;
}, {flou: 3, sujet: () => [-1.2, 2.7, 3.0], rayon: 2.0});
add("30", 45.81, "rdCantine", cam([-7.9, 3.5, -6.9], [-2.4, 4.6, 2.9], 42, {av: 0.05}), ({t}) => {
	const u = t - 45.81, h = 1.2 * Math.max(0, S(lis(k01(u, 0.1, 0.5)) * Math.PI)) + 1.18 * lis(k01(u, 0.1, 0.5)), k = ressortT(u - 0.3, 6, 0.38);   // 1,18 = dessus du banc réduit (assise 1,16)
	return <>
		<Pj nom="Aiko" tn={AIKO} t={t} p={[AIKO_C_P[0], h, AIKO_C_P[2]]} lacet={180} expr="determine" ouverts a={u < 0.12 ? AS_T(t) : poser({...pose("poingLeve", t, {sol: false}), brasD: [158 + 12 * k, 38, 0, 0, 0], brasG: [4, 12, 8, 0, 0], jambeD: [-6, 8, 0, 3], jambeG: [-6, 8, 0, 3], cou: [-6, 0, 0]})} humeur="fier" vif={1.2} />
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr="choque" ouverts a={AS_T(t, {taille: [8 * S(t * 18), 0, 0]})} humeur="nerveux" vif={1.2} />
	</>;
}, {flou: 3, sujet: () => [-2.5, 4.4, 2.9], rayon: 4});
const T31 = 48.35;
add("31", T31, "rdCantine", gp(HC, 180, 5.2, 20, {zooms: [M(18, "yeux")], av: 0.03}), ({t}) => <>
	<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "neutre"], [T31 + 0.5, "surpris"], [T31 + 1.0, "peur"]] as unknown as Ex} a={AS_T(t, {cou: [-3, 0, 0]})} humeur="attentif" />
	<Goutte p={[HC[0] + 0.35, HC[1] + 0.75, HC[2] - 0.55]} k={k01(t, T31 + 0.8, T31 + 1.9)} />
</>, {flou: 5, sujet: () => HC, rayon: 2.0});
const T32 = 50.32;
add("32", T32, "rdCantine", gp([HARU_C_P[0] + 0.3, 2.7, HARU_C_P[2]], 205, 6.2, 40, {dy: 0.5}), ({t}) => {
	const kk = lis(k01(t, T32 + 0.05, T32 + 0.4)) * (1 - lis(k01(t, T32 + 0.45, T32 + 0.8))), lun = t > T32 + 0.38;
	L32.v = lun;
	return <Pj nom="Haru" tn={HARU_LUN_32} t={t} p={HARU_C_P} lacet={180} expr="neutre" a={AS_B(t, {brasD: [24 + 120 * kk, 8 + 55 * kk, 22 + 60 * kk, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" />;
}, {flou: 5, sujet: () => HC, rayon: 2.6});
// 33 : la photo de classe (flash)
const T33 = 51.48;
add("33", T33, "rdPhoto", cam([0, 4.6, 13.0], [0, 3.6, -3], 38, {av: 0.04}), ({t}) => <>
	{[0, 1, 2].flatMap((r) => [2, 3, 4, 5, 6].map((i) => ({r, i}))).map(({r, i}) => {
		const k = r * 9 + i, haru = r === 1 && i === 4, aiko = r === 1 && i === 5;
		return <Pj key={k} nom={"P" + k} tn={haru ? haruLunettes(0) : aiko ? AIKO : ELEVES[k % 24]} t={t} p={((q: V3): V3 => [q[0] * 1.2, q[1], q[2]])(placePhoto(r, i))} lacet={0} expr="sourire"
			a={aiko ? REP(t, {brasD: [160, 14, 30, 0, 0]}) : BOUNCE(t, k)} humeur="joyeux" vif={1.0} ampl={0.25} />;
	})}
</>, {flou: 0, sujet: () => [0, 4.4, -3.4], rayon: 5, lp: () => ({appareil: false})});
add("34", 53.64, "rdCantine", gp([-3.6, 2.0, HARU_C_P[2]], 150, 8.6, 40, {av: 0.025, dy: 3.2}), ({t}) => {
	const sh = k01(t, 54.3, 54.9) * (1 - k01(t, 56.5, 56.95));
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_C_P} lacet={180} expr={[[0, "sourire"], [55.0, "neutre"], [55.6, "triste"]] as unknown as Ex} a={AS_B(t, {cou: [-3, 0, 0]})} humeur="attentif" />
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_C_P} lacet={200} expr="rire" a={AS_B(t, {taille: [-4 + 3 * S(t * 14), 0, 0]})} humeur="joyeux" vif={1.4} />
		<OmbreCornue p={[HARU_C_P[0] + 0.2, 3.3, 5.6]} ry={Math.PI} s={7} a={sh * 0.9} />
	</>;
}, {flou: 5, sujet: () => HC, rayon: 3});

// --- 35-42 : Tenzo à l'école
const TE_Z = (t: number, t0: number) => -16 + 3.2 * (t - t0);   // 22/12 : le groupe finit à z −5,6 (derrière le socle, base r 2,9) au lieu de traverser le socle
add("35", 57.21, "rdParvis", cam([0.0, 2.1, 26], [0, 5.0, -8], 44, {av: 0.05}), ({t}) => <>
	<Pj nom="Tenzo" tn={TENZO} t={t} p={[-0.1, 0, TE_Z(t, 57.21) + 3]} lacet={0} expr="neutre" a={poser({...pose("marcher", t, {vitesse: 1.0, force: 1.0, sol: false}), cou: [-3, 0, 0]})} humeur="fier" vif={0.8} parties={VIF.tete} />
	{[[-2.7, 1], [2.7, 1], [-5.2, 4], [5.2, 4]].map(([x, d], i) => <Pj key={i} nom={"Pal" + i} tn={i % 2 ? PALADIN_B : PALADIN_A} t={t} p={[x, 0, TE_Z(t, 57.21) + d - 1]} lacet={0} a={poser({...pose("marcher", t - 0.1 * i, {vitesse: 1.0, force: 1.0, sol: false}), cou: [-3, 0, 0]})} humeur="fier" vif={0.8} parties={VIF.tete} />)}
	{[-1, 1].flatMap((sg) => [8, 11, 14, 17].map((z, j) => ({sg, z, j}))).map(({sg, z, j}) => <Pj key={sg + "" + z} nom={"El" + sg + z} tn={ELEVES[(j * 3 + (sg > 0 ? 1 : 0)) % 24]} t={t} p={[sg * 3.9, 0, z]} lacet={sg > 0 ? -90 : 90} a={REP(t, {cou: [-3, 60 * lis(k01(t, 57.5 + j * 0.12, 57.9 + j * 0.12)) * -sg, 0]})} humeur="attentif" vif={1.0} />)}
</>, {flou: 0, sujet: () => [0, 4.5, 5], rayon: 7, lp: () => ({epee: true})});
const T36 = 59.52, T_PLANTE = T36 + 0.55;
const EPEE_Y = (t: number) => SOCLE_G[1] + 4.6 * (1 - lis(k01(t, T36 + 0.1, T_PLANTE))) ** 1.5;
add("36", T36, "rdParvis", cam([4.2, 5.6, 7.0], [-0.4, 4.0, 0.0], 44, {av: 0.03}), ({t}) => <>
	<Pj nom="Tenzo" tn={TENZO} t={t} p={[-1.1, 0.9, 0.9]} lacet={-55} expr="determine" a={REP(t, {brasD: [150 - 30 * lis(k01(t, T36 + 0.1, T_PLANTE)), -6, 18, 0, 0], brasG: [140 - 30 * lis(k01(t, T36 + 0.1, T_PLANTE)), 10, 20, 0, 0], cou: [-5, 0, 0]})} humeur="fier" vif={0.8} />
	<group position={[0, EPEE_Y(t), 0]} rotation={[Math.PI, 0, 0]}><EpeeSacree cadre="lame" s={2} t={t} allume={0} /></group>
	{t > T_PLANTE && <>
		<Etincelles5 p={[0, 2.5, 0]} age={t - T_PLANTE} n={40} vitesse={9} dur={0.9} c="#ffe49a" />
		<Poussiere5 p={[0, 0.4, 0]} age={t - T_PLANTE} n={10} rayon={7} dur={1.4} taille={1.6} />
		<Anneau5 p={[0, 0.3, 0]} age={t - T_PLANTE} rayon={12} dur={0.6} c="#fff3d0" />
	</>}
</>, {flou: 0, sujet: () => [-0.4, 4.2, 0.4], rayon: 4, lp: () => ({epee: false}), ecl: () => E("rdParvis", 0)});
add("37", 60.83, "rdStatue", cam([-7.5, 7.0, 19.0], [-0.5, 15.5, 0], 46, {av: 0.04}), () => null, {flou: 2, sujet: () => [0, 17, 0], rayon: 8});
add("38", 62.70, "rdStatue", cam([0.0, 3.4, 27], [0, 4.2, 10], 42, {av: 0.04}), ({t}) => <>
	<Pj nom="Tenzo" tn={TENZO} t={t} p={[0, 0, 11]} lacet={0} expr="sourire" a={REP(t, {brasD: [100 + 18 * S(t * 8), 20, 40, 0, 0], cou: [-4, 0, 0]})} humeur="fier" vif={1.0} />
	{[-1, 1].flatMap((sg) => [0, 1, 2, 3, 4].map((j) => ({sg, j}))).map(({sg, j}) => <Pj key={sg + "" + j} nom={"V" + sg + j} tn={villageoisRD(j * 2 + (sg > 0 ? 1 : 0))} t={t} p={[sg * (3.0 + (j % 2) * 1.1), 0, 14 + j * 2.4]} lacet={sg > 0 ? -150 : 150} expr="joie"
		a={REP(t, {brasD: [150 + 20 * S(t * 7 + j), 10, 10, 0, 0], brasG: [150 + 20 * S(t * 7 + j + 1), 10, 10, 0, 0], racine: [0.15 * Math.abs(S(t * 6 + j)), 0, 0]})} humeur="joyeux" vif={1.2} />)}
	<Petales t={t} c={[0, 0, 16]} r={7} />
</>, {flou: 2, sujet: () => [0, 4.0, 11], rayon: 5});
const T39 = 64.20;
const TH: V3 = [TENZO_P[0], 4.3, TENZO_P[2]];
add("39", T39, "rdParvis", gp(TH, 25, 8.5, 30, {zooms: [M(22, "école")], av: 0.04}), ({t}) => <Pj nom="Tenzo" tn={TENZO} t={t} p={TENZO_P} lacet={25} expr={[[0, "sourire"], [T39 + 0.9, "neutre"], [T39 + 1.5, "determine"]] as unknown as Ex} qui="tenzo" a={REP(t, {cou: [-4, 0, 0]})} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => TH, rayon: 2.8, lp: () => ({epee: true})});
add("40a", 66.40, "rdParvis", cam([3.8, 5.2, -3.0], [0, 3.6, 8.0], 44, {av: 0.04}), ({t}) => <>
	{[-4.4, -2.2, 0, 2.2, 4.4].map((x, i) => <Pj key={i} nom={"R" + i} tn={ELEVES[i === 2 ? 20 : (i * 4 + 1) % 24]} t={t} p={[x, 0, 6 + (i % 2) * 2.0 + 0.5 * lis(k01(t, 66.6, 67.3))]} lacet={180} ouverts expr={i === 2 || i % 2 ? "peur" : "choque"} a={{...BOUNCE(t, i, 1.2), epaules: [0.15 * lis(k01(t, 66.5, 66.9)), 0.15 * lis(k01(t, 66.5, 66.9))], racine: [0.1 * Math.abs(S(t * 6 + i)), 0, 2.5 * S(t * 31 + i)]}} humeur="nerveux" vif={1.5} />)}
	<Pj nom="Haru" tn={HARU} t={t} p={[0.9, 0, 9.0 + 0.5 * lis(k01(t, 66.6, 67.3))]} lacet={180} ouverts expr="choque" a={BOUNCE(t, 8)} humeur="nerveux" vif={1.5} />
</>, {flou: 3, sujet: () => [0, 4.0, 7], rayon: 6});
add("40b", 67.45, "rdParvis", gp(TH, 335, 6.6, 28, {av: 0.05}), ({t}) => <Pj nom="Tenzo" tn={TENZO} t={t} p={TENZO_P} lacet={-25} expr="determine" qui="tenzo" bk={1.5} a={REP(t, {cou: [-3, 0, 0]})} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => TH, rayon: 2.8, lp: () => ({epee: true})});
const T41 = 68.58, T41B = M(23, "caché");
add("41a", T41, "rdParvis", gp(TH, 15, 4.4, 20, {av: 0.03}), ({t}) => <Pj nom="Tenzo" tn={TENZO} t={t} p={TENZO_P} lacet={15} expr="determine" qui="tenzo" bk={1.5} a={REP(t, {cou: [-3, 0, 0]})} humeur="tendu" vif={1.0} />, {flou: 5, sujet: () => TH, rayon: 2.0, lp: () => ({epee: true})});
const AIKO_R: V3 = [FILE(5)[0], 0, FILE(5)[2]], AIKO_RH: V3 = [AIKO_R[0], 3.6, AIKO_R[2]];
add("41b", T41B - 0.02, "rdParvis", gp(AIKO_RH, 192, 7.5, 28, {av: 0.04}), ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_R} lacet={180} expr="peur" a={REP(t, {brasD: [10, -70, 30, 0, 0], cou: [-4, 0, 0]})} humeur="nerveux" vif={1.3} />, {flou: 5, sujet: () => AIKO_RH, rayon: 2.6});
const HARU_RP = FILE(3), HARU_RH: V3 = [HARU_RP[0], 3.6, HARU_RP[2]];
add("42", 70.40, "rdParvis", gp([HARU_RP[0], 3.0, HARU_RP[2]], 200, 7.4, 34, {av: 0.03}), ({t}) => {
	const k = lis(k01(t, 70.7, 71.2)), c = lis(k01(t, 71.4, 71.8)), m: V3 = [HARU_RP[0] + 0.55, 2.35, HARU_RP[2] - 0.95];
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={HARU_RP} lacet={180} expr={[[0, "neutre"], [70.9, "surpris"], [71.4, "neutre"]] as unknown as Ex} a={REP(t, {brasD: [22 + 6 * k - 14 * c, -26 * k, 86 * k - 40 * c, 0, 0], cou: [-4, 0, 0]})} regard={[0.15, -0.55 * k * (1 - c)]} humeur="attentif" />
		{t > 70.9 && t < 71.5 && <><Etincelles5 p={m} age={t - 70.9} n={9} vitesse={1.6} dur={0.6} c="#ff2a1a" seed={3} haut={0.6} /><HaloFX p={m} c="#ff3018" s={0.4} o={0.45 * (1 - c)} /></>}
	</>;
}, {flou: 5, sujet: () => [HARU_RP[0], 3.0, HARU_RP[2]], rayon: 2.8, lp: () => ({epee: true})});

/** Le point d'attache d'un objet tenu est au BOUT de l'avant-bras ; le centre du poing est ~0,55 plus haut (unités de la main) : on y recule l'épée pour que la poignée traverse le centre du poing, pas son bout. */
const MAINC = 0.55;
/** Position de `tn` pour que la paume (cote droit/gauche) soit en `cible` dans la pose `a` à l'instant t (translation pure : une seule itération). */
const posPourMain = (tn: Tenue4, lacet: number, a: Angles4, t: number, cible: V3, droite = true): V3 => {
	const M = repereMain4({...tn, nom: "m", pos: [0, 0, 0], lacet, t, a, ampl: 0.35} as unknown as Parameters<typeof repereMain4>[0], droite ? -1 : 1), o = new THREE.Vector3().applyMatrix4(M);
	return [cible[0] - o.x, cible[1] - o.y, cible[2] - o.z];
};
/** Poignée de l'épée plantée : centre du poing d'une main qui la tient AU-DESSUS de la garde (le disque de la garde, rayon 0,6 à y 4,2, reste sous le poing qui couvre ±0,45) :
 *  position de la paume (repère `repereMain4`) = [0 ; 5,18 ; 0] pour un bras tendu à l'horizontale vers −z. L'élève est donc rehaussé (≈ 2,0 : hors cadre, la poignée dépasse sa portée au sol). */
const MAIN_POIGNEE: V3 = [0, 5.18, 0];
// --- 43-47 : l'épée choisit
add("43", 72.15, "rdParvis", cam([0, 0.7, 8.0], [0, 4.6, 0], 52), () => null, {flou: 0, sujet: () => [0, 4.2, 0], lp: () => ({epee: true})});
// Plan 44 (traversées, 22/12) : le reflet de Haru tient ENTIÈREMENT dans la lame (largeur ≈ 0,23 pour 0,5 de lame, décalé à droite pour compenser la parallaxe de la caméra
// à droite, nettement devant la face de la lame : aucune moitié enfouie) ; la teinte du métal est un plan plus étroit que la lame.
add("44", 73.67, "rdParvis", cam([1.6, 3.6, 2.6], [0, 3.7, 0], 28, {av: 0.0}), ({t}) => <>
	<group position={[0.06, 3.2, 0.2]} rotation={[0, 0.25, 0]} scale={[0.12, 0.12, 0.012]}>
		<Pj nom="Haru" tn={HARU} t={t} p={[0, 0, 0]} lacet={0} expr="neutre" a={BOUNCE(t, 2, 0.4)} humeur="attentif" />
	</group>
	<mesh position={[0, 3.45, 0.14]} renderOrder={7}><planeGeometry args={[0.4, 0.95]} /><meshBasicMaterial color="#9fb0c4" transparent opacity={0.28} depthWrite={false} toneMapped={false} /></mesh>
</>, {flou: 4, sujet: () => [0, 3.7, 0], rayon: 2.0, lp: () => ({epee: true})});
// Plans 45-47a (traversées, 22/12) : 45 = F0 s'avance à la distance de bras de l'épée et lève la main SANS l'atteindre (≥ 1,2 de la lame) ; 46 et 47a = gros plans où la main d'un élève
// (rehaussé : hors cadre) TIENT la poignée au-dessus de la garde (`MAIN_POIGNEE`), corps à 0,5 de la garde, jamais la garde dans la poitrine ni la main dans la garde.
const A_POIGNEE = (k: number, droite: boolean): Angles4 => REP(0, droite ? {brasD: [90, 52 * (1 - k), 0, 0, 0], brasG: [4, 10, 8, 0, 0]} : {brasG: [90, 52 * (1 - k), 0, 0, 0], brasD: [4, 10, 8, 0, 0]});
const TOUCHE = (t: number, t0: number): Angles4 => REP(t, {brasD: [20 + 55 * lis(k01(t, t0, t0 + 0.35)), 4, 6 + 20 * lis(k01(t, t0, t0 + 0.35)), 0, 0]});
add("45", 75.43, "rdParvis", cam([6.0, 14.0, 14.0], [0, 1.0, 5.0], 40, {av: 0.04}), ({t}) => <>
	<File t={t} n={9} sauf={[0]} />
	<Pj nom="F0" tn={ELEVES[5]} t={t} p={[0, 0, 2.8]} lacet={180} expr="neutre" a={TOUCHE(t, 76.2)} humeur="attentif" vif={1.0} />
</>, {flou: 0, sujet: () => [0, 2.5, 5], rayon: 8, lp: () => ({epee: true})});
/** Élève qui tient la poignée (droite = main droite ; instant `t`, approche de côté de la main entre `t0` et `t0 + 0,4`) : position déduite de la main (une seule itération, translation pure). */
const ElevePoignee: React.FC<{nom: string; tn: Tenue4; t: number; t0: number; droite: boolean; expr?: Ex; moq?: boolean}> = ({nom, tn, t, t0, droite, expr = "neutre"}) => {
	const k = lis(k01(t, t0, t0 + 0.4)), a = A_POIGNEE(k, droite);
	const cible: V3 = droite ? MAIN_POIGNEE : [MAIN_POIGNEE[0], MAIN_POIGNEE[1], MAIN_POIGNEE[2]];
	const p = posPourMain(tn, 180, A_POIGNEE(1, droite), t0 + 0.4, cible, droite);
	return <Pj nom={nom} tn={tn} t={t} p={p} lacet={180} expr={expr} a={{...a, cou: [-4, 0, 0]}} humeur="attentif" vif={0.6} />;
};
add("46", 78.01, "rdParvis", cam([5.6, 5.7, -3.4], [0, 5.2, 1.0], 34, {av: 0.0}), ({t}) => <ElevePoignee nom="F1" tn={ELEVES[2]} t={t} t0={78.1} droite={false} />, {flou: 3, sujet: () => [0, 5.2, 0.6], rayon: 2.4, lp: () => ({epee: true})});
add("47a", 78.65, "rdParvis", cam([-5.6, 5.5, -3.4], [0, 5.0, 1.0], 34, {av: 0.0}), ({t}) => <ElevePoignee nom="F2" tn={ELEVES[9]} t={t} t0={78.7} droite={true} />, {flou: 3, sujet: () => [0, 5.1, 0.6], rayon: 2.4, lp: () => ({epee: true})});
// Plan 47b (rel8) : gros plan du visage du moqueur seul (dents serrées), petit secouement de tête, aucune main dans le cadre.
add("47b", 79.15, "rdParvis", gp([0, 3.55, 1.7], 125, 5.8, 28, {av: 0.0}), ({t}) => <Pj nom="Moq" tn={MOQUEUR} t={t} p={[0, 0, 1.7]} lacet={180} expr="rage" a={REP(t, {brasD: [6, 6, 10, 0, 0], brasG: [6, 6, 10, 0, 0], cou: [-4, 9 * S((t - 79.15) * 19) * Math.exp(-(t - 79.15) * 1.2), 2 * S((t - 79.15) * 23)]})} humeur="tendu" vif={1.4} />, {flou: 3, sujet: () => [0, 3.65, 1.7], rayon: 2.0, lp: () => ({epee: true})});
// 48 : Aiko s'avance
add("48", 79.63, "rdParvis", cam([-10.0, 6.5, -6.0], [-0.2, 3.5, 6.4], 58, {av: 0.03}), ({t}) => {
	const z = 6.0 - 3.9 * lis(k01(t, 79.7, 81.2));
	return <>
		<File t={t} n={9} sauf={[0, 1, 3]} />
		<Pj nom="Haru" tn={HARU} t={t} p={[FILE(3)[0] - 1.4, 0, FILE(3)[2] - 0.5]} lacet={215} expr="peur" a={BOUNCE(t, 3)} humeur="nerveux" vif={1.5} />
		<Pj nom="Aiko" tn={AIKO} t={t} p={[0.0, 0, z]} lacet={180} expr="determine" a={poser({...pose("marcher", t, {vitesse: 1.0, force: 1.0, sol: false}), cou: [-3, 0, 0]})} humeur="fier" vif={0.8} parties={VIF.tete} />
	</>;
}, {flou: 2, sujet: () => [0, 3.8, 3], rayon: 6, lp: () => ({epee: true})});
const T49 = 81.39, T50 = 82.99;
const ANG49 = 180, ROU49 = 0, DEC49 = 0.8, DEC53 = 0.65;   // 180 : lame vers le bas (épée plantée). DEC = décalage de la garde le long de la poignée (unités de la main, ×0,82 dans le monde) : le disque de la garde reste au-dessus du poing (qui couvre ±0,45)
// Plan 49 (traversées, 22/12) : Aiko est posée de façon que la PAUME de sa main droite (bras tendu à l'horizontale vers −z) tombe exactement sur le centre de la poignée plantée
// (0 ; 4,75 ; 0) ; au moment où la main arrive, l'épée du socle est remplacée par la même épée tenue dans le poing (cadre main : poignée au centre du poing, axe perpendiculaire à
// l'avant-bras, pommeau au-dessus, garde en dessous), donc rien ne traverse l'avant-bras. (Aiko rehaussée de ~1,6 : hors cadre, la poignée est plus haute que sa portée au sol.)
// le bras est déjà à l'horizontale (hauteur du poing = hauteur de la poignée) ; il vient de côté (lacet de l'épaule) : la main ne passe jamais à travers la garde ni la lame
const K49 = (t: number) => lis(k01(t, T49 + 0.1, T49 + 0.85));
const T49C = T49 + 0.9;   // la main est sur la poignée
const BR49 = (t: number): Angles4 => REP(t, {brasD: [90, 52 * (1 - K49(t)), 0, 0, 0], brasG: [4, 10, 8, 0, 0], cou: [-4, 0, 0]});
const AIKO_49: V3 = posPourMain(AIKO, 180, BR49(T49C), T49C, [0, 4.2 + K_CORPS * (0.55 + DEC49) - 0.13, -K_CORPS * MAINC]);   // −0,26 : écart mesuré entre la paume de repereMain4 et le point où l'objet tenu est posé
add("49", T49, "rdParvis", gp([-0.5, 4.9, 0.1], 200, 6.5, 34, {av: 0.0, dy: 0.2}), ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_49} lacet={180} expr="determine" a={BR49(t)} humeur="attentif" vif={0.6}
	objetD={t >= T49C ? <group position={[0, MAINC, 0]}><EpeeSacree angle={ANG49} roule={ROU49} decale={DEC49} s={2 / K_CORPS} allume={0} lumiere={0} t={t} /></group> : undefined} />, {flou: 0, sujet: () => [-0.5, 4.7, 0.1], rayon: 2.2, lp: (t) => ({epee: t < T49C})});
const T_ALL = M(28, "soleil") - 0.3;
add("50", T50, "rdParvis", cam([-1.6, 2.4, -8.0], [0, 4.6, 1.2], 46, {av: 0.03, zooms: [M(28, "soleil")]}), ({t}) => {
	const k = lis(k01(t, T50, T_ALL + 0.5)), lev = lis(k01(t, T50, T50 + 0.35));
	return <>
		<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_FILE} lacet={180} expr={[[0, "determine"], [T50 + 0.3, "surpris"]] as unknown as Ex} ouverts ouvre={0.15 * k01(t, T50 + 0.3, T50 + 0.6)} a={REP(t, {brasD: [98 + 72 * lev, 2, 6, 0, 0]})} humeur="attentif" vif={1.0} objetD={<EpeeSacree angle={90} allume={k} lumiere={6} t={t} />} />
		<Etincelles5 p={[0, 6, 0]} age={t - T_ALL} n={22} vitesse={6} dur={1.2} c="#ffe49a" seed={7} />
	</>;
}, {flou: 3, sujet: () => [0, 4.8, 1.2], rayon: 3, lp: (t) => ({epee: false, allume: k01(t, T50, T_ALL + 0.4)}), ecl: (t) => E("rdParvis", 2, {source: {p: [PV.O[0], 6, PV.O[2] + 0.5], c: "#ffd884", i: 16 * k01(t, T50, T_ALL + 0.6), portee: 20}})});
const ECL_OR = (k: number, fl = 3): P => E("rdParvis", fl, {source: {p: [PV.O[0], 6, PV.O[2] + 0.5], c: "#ffd884", i: 16 * k, portee: 20}});
/** Élèves en demi-cercle à 3,6-4,1 du socle (côté +z, face au socle) ; `recul` = pas en arrière (ressort, vers l'extérieur) ; Haru en fait partie (`haru`). */
const DemiCercle: React.FC<{t: number; recul?: number; haru?: boolean}> = ({t, recul = 0, haru}) => (
	<>{[-75, -45, -15, 15, 45, 75].map((a, i) => {   // 22/12 : 6 élèves à 30° sur un rayon de 5,2 (entraxe ≥ 2,7 > largeur d'épaules 2,46) au lieu de 8 à 20° sur 3,7
		const th = rad(a), R = 5.2 + (i % 2) * 0.5 + recul, ex = ["peur", "choque", "surpris", "peur", "choque", "surpris"][i];
		const gH = haru && i === 3;
		return <Pj key={i} nom={"D" + i} tn={gH ? HARU : ELEVES[(i * 5 + 2) % 24]} t={t} p={[R * S(th), 0, R * C(th)]} lacet={180 + a} ouverts expr={(gH ? "peur" : ex) as Ex} a={BOUNCE(t, i)} humeur="nerveux" vif={1.4} ampl={0.25} />;
	})}</>
);
add("51", 84.28, "rdParvis", cam([-0.6, 7.5, -15], [-0.6, 3.4, 3], 54, {av: 0.04}), ({t}) => <>
	<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} renderOrder={2}><circleGeometry args={[7.5, 48]} /><meshBasicMaterial color="#ffd884" transparent opacity={0.2} depthWrite={false} toneMapped={false} /></mesh>
	<DemiCercle t={t} recul={1.5 * ressortT(t - 84.4, 6, 0.4)} haru />
	<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_FILE} lacet={180} expr="surpris" a={REP(t, {brasD: [172, -12, 6, 0, 0]})} humeur="attentif" objetD={<EpeeSacree angle={90} allume={0.9} lumiere={10} t={t} />} />
	<Pj nom="Tenzo" tn={TENZO} t={t} p={TENZO_P} lacet={158} expr="sourire" a={REP(t)} humeur="fier" />
</>, {flou: 0, sujet: () => [0, 3.8, 3], rayon: 7, lp: () => ({epee: false}), ecl: (t) => E("rdParvis", 0, {source: {p: [PV.O[0], 3.2, PV.O[2] + 1.7], c: "#ffd884", i: 18 + 10 * ressortT(t - 84.3, 5, 0.4), portee: 22}})});
const HRH = (t: number): V3 => [FILE(3)[0], 3.6, FILE(3)[2]];
add("52", 85.20, "rdParvis", gp(HRH(0), 215, 6.6, 28, {av: 0.03}), ({t}) => <>
	<Pj nom="Haru" tn={HARU} t={t} p={FILE(3)} lacet={180} expr="neutre" a={REP(t, {brasG: [105, -4, 112, 0, 0], cou: [-5, 0, 0]})} humeur="attentif" />
	<Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_FILE} lacet={180} expr="surpris" a={REP(t, {brasD: [138, 2, 46, 0, 0]})} humeur="attentif" objetD={<EpeeSacree angle={25} allume={1} lumiere={6} t={t} />} />
</>, {flou: 5, sujet: () => HRH(0), rayon: 2.6, lp: () => ({epee: false}), ecl: () => ECL_OR(0.8, 5)});
// Plan 53 (rel8, traversées 22/12) : plan taille d'Aiko de face, caméra assez loin pour que toute l'épée soit dans le cadre ; l'épée tourne de 90° AUTOUR DE L'AXE DE LA POIGNÉE (`roule`),
// le poing fixe sur la poignée et la garde toujours au-dessus du poing (l'ancienne rotation `tourne` autour de l'avant-bras balayait la garde à travers le poing).
add("53", 86.15, "rdParvis", gp([AIKO_FILE[0] + 1.1, 3.2, AIKO_FILE[2]], 190, 12.5, 30, {av: 0.0, dy: 0.1}), ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_FILE} lacet={180} expr={[[0, "surpris"], [87.5, "peur"]] as unknown as Ex} a={REP(t, {brasD: [72, 16, 34, 0, 0], taille: [2 * S(t * 8), 0, 0], cou: [-4, 0, 0]})} humeur="nerveux" vif={1.2}
	objetD={<group position={[0, MAINC, 0]}><EpeeSacree angle={10} roule={-90 * lis(k01(t, 86.3, 88.3))} decale={DEC53} allume={1} lumiere={0} t={t} /></group>} />, {flou: 5, sujet: () => [AIKO_FILE[0], 3.6, AIKO_FILE[2]], rayon: 3.0, lp: () => ({epee: false}), ecl: () => ECL_OR(0.7, 5)});
const T54 = 88.73;
// Plan 54 (rel11, imposé) : Haru seul, plan poitrine de face ; la POINTE de l'épée sacrée entre par le bord gauche du cadre et s'arrête devant sa poitrine
// (≥ 0,5 du corps, sous les épaules, jamais devant le visage) ; Haru passe de « surpris » à « peur » (regard sur la pointe), recule d'un pas ; coup de zoom sur « moi ».
// Caméra de face (az 180) : gauche de l'écran = +x.
const T54F = T54 + 0.12;
const DIR54: V3 = (() => {const d = new THREE.Vector3(1, 0.1, -0.08).normalize(); return [d.x, d.y, d.z] as V3;})();
const HP54 = FILE(3);
const POINTE54: V3 = [HP54[0] + 0.3, 2.75, HP54[2] - 0.6];
const epee54 = (t: number) => {
	const u = t - T54F, k = lis(k01(u, 0, 0.3)), d = 3.0 * (1 - k) + 0.07 * (ressortT(u - 0.3, 7, 0.35) - 1) * (u > 0.3 ? 1 : 0);
	const q = new THREE.Vector3(...POINTE54).addScaledVector(new THREE.Vector3(...DIR54), 3.0 + d);
	const qr = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-DIR54[0], -DIR54[1], -DIR54[2]));
	return t < T54F ? null : <group position={q.toArray() as V3} quaternion={qr}><EpeeSacree cadre="lame" s={2} allume={1} dore={0.95} lumiere={0} t={t} /></group>;
};
add("54", T54, "rdParvis", gp([HP54[0], 3.15, HP54[2]], 180, 7.0, 34, {av: 0.0, dy: 0.0, zooms: [M(30, "moi")]}), ({t}) => {
	const rec = lis(k01(t, T54F + 0.05, T54F + 0.5)), r2 = ressortT(t - (T54F + 0.28), 6, 0.4);
	// « choque » tenu du début à la fin (yeux écarquillés, blanc autour, sueur), regard droit (pas de `regard`), tête et buste qui reculent à l'arrêt de la pointe
	return <>
		<Pj nom="Haru" tn={HARU} t={t} p={[HP54[0], 0, HP54[2] + 0.55 * rec]} lacet={180} expr="choque" ouverts a={REP(t, {taille: [-5 * r2, 0, 0], cou: [-3 + 6 * r2, 0, 0], racine: [0, 0, 1.5 * S(t * 30) * rec]})} humeur="attentif" vif={0.9} />
		{epee54(t)}
	</>;
}, {flou: 0, sujet: () => [HP54[0], 3.2, HP54[2]], rayon: 2.4, lp: () => ({epee: false}), ecl: () => ECL_OR(0.45, 0)});
// 55-58 : champ-contrechamp de plus en plus serré
add("55", 89.65, "rdParvis", gp(HRH(0), 160, 8.0, 30), ({t}) => <Pj nom="Haru" tn={HARU} t={t} p={FILE(3)} lacet={180} expr="peur" a={BOUNCE(t, 3)} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => HRH(0), rayon: 2.6, lp: () => ({epee: false}), ecl: () => ECL_OR(0.6, 5)});
add("56", 90.40, "rdParvis", gp([AIKO_FILE[0], 3.7, AIKO_FILE[2]], 200, 6.8, 28), ({t}) => <Pj nom="Aiko" tn={AIKO} t={t} p={AIKO_FILE} lacet={180} expr="surpris" a={BOUNCE(t, 4, 0.6)} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => [AIKO_FILE[0], 3.7, AIKO_FILE[2]], rayon: 2.6, lp: () => ({epee: false}), ecl: () => ECL_OR(0.6, 5)});
add("57", 91.05, "rdParvis", gp([TENZO_P[0], 4.3, TENZO_P[2]], 330, 5.6, 24), ({t}) => <Pj nom="Tenzo" tn={TENZO} t={t} p={TENZO_P} lacet={-30} expr={[[0, "neutre"], [91.25, "determine"]] as unknown as Ex} a={BOUNCE(t, 5, 0.5)} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => [TENZO_P[0], 4.3, TENZO_P[2]], rayon: 2.4, lp: () => ({epee: false}), ecl: () => ECL_OR(0.6, 5)});
const T58 = 91.55, T_BLINK = T58 + 0.3;
add("58", T58, "rdParvis", gp([FILE(3)[0], 3.78, FILE(3)[2]], 175, 3.4, 22, {dy: 0}), ({t}) => <Pj nom="Haru" tn={t >= T_BLINK + 0.015 ? HARU_ROUGE : HARU} t={t} p={FILE(3)} lacet={180} expr={[[0, "peur"], [T58 + 0.12, "surpris"], [T_BLINK - 0.01, "fermes"], [T_BLINK + 0.045, "surpris"]] as unknown as Ex} a={REP(t, {cou: [-4, 0, 0]})} humeur="attentif" vif={1.2} parties={VIF.souffle} />, {flou: 5, sujet: () => HRH(0), rayon: 2.0, lp: () => ({epee: false}), ecl: () => ECL_OR(0.6, 5)});
// 59 : dix pour cent
const T59 = 92.07, T_LUN = M(31, "cent") + 0.1;
add("59", T59, "rdParvis", gp([FILE(3)[0], 2.9, FILE(3)[2]], 175, 10.5, 40, {zooms: [M(31, "dix")], dy: 0.3}), ({t}) => {
	const k = lis(k01(t, T59 + 0.1, T59 + 0.7)), u = t - T59, lun = t > T_LUN; L59.v = lun; const g = lis(k01(t, T_LUN - 0.25, T_LUN)) * (1 - lis(k01(t, T_LUN, T_LUN + 0.35)));
	const FP = FILE(3);
	return <>
		<Pj nom="Haru" tn={HARU_LUN_59} t={t} p={FP} lacet={180} expr="determine" a={REP(t, {brasD: [10 + 85 * g, -6 * g, 20 + 95 * g, 0, 0], brasG: [10, 18, 20, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" vif={1.4} parties={VIF.souffle} />
		<Fissures c={FP} k={lis(k01(t, T59 + 0.08, T59 + 0.6))} />
			<mesh position={[FP[0], 3.3, FP[2] + 1.4]} scale={0.5 + 0.5 * k} renderOrder={3}><planeGeometry args={[8, 8]} /><meshBasicMaterial map={texAura()} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
		<Anneau5 p={[FP[0], 0.15, FP[2]]} age={u - 0.1} rayon={9} dur={0.7} c="#ff5a40" />
		<Anneau5 p={[FP[0], 0.15, FP[2]]} age={u - 0.3} rayon={13} dur={0.8} c="#ff2a20" />
		<pointLight position={[FP[0], 2.2, FP[2] + 1.6]} color="#ff2a18" intensity={5 * k} distance={9} decay={1.8} />
	</>;
}, {flou: 2, sujet: () => [FILE(3)[0], 3.4, FILE(3)[2]], rayon: 3.2, lp: () => ({epee: false}), ecl: () => ECL_OR(0.4, 2)});
// 60 : le cri d'Aiko (fabriqué à fond)
add("60", T60, "rdParvis", gp([AIKO_P[0], 3.55, AIKO_P[2]], 190, 6.4, 26, {av: 0.02, dy: 0.05}), jeu60, {flou: 5, sujet: () => [AIKO_P[0], 3.55, AIKO_P[2]], rayon: 2.0, lp: () => ({epee: false})});
// 61 : insert de fin
add("61", 96.40, "rdParvis", gp([FILE(3)[0], 3.7, FILE(3)[2]], 170, 6.4, 26, {av: 0.03}), ({t}) => <>
	<Pj nom="Haru" tn={HARU_LUN_ROUGE} t={t} p={FILE(3)} lacet={180} expr="determine" a={REP(t, {cou: [-3, 0, 0]})} humeur="tendu" vif={1.3} />
	<Goutte p={[FILE(3)[0] + 0.55, 4.0, FILE(3)[2] - 0.45]} k={k01(t, 96.7, 97.4)} />
</>, {flou: 5, sujet: () => [FILE(3)[0], 3.7, FILE(3)[2]], rayon: 2.4, lp: () => ({epee: false}), ecl: () => ECL_OR(0.5, 5)});

// Les plans sont ajoutés dans l'ordre du plan de fabrication ; le tri garantit l'ordre chronologique.
/** Contrôle des traversées : caméra imposée (props `cam` de la relecture : {de, vers, fov} en repère du lieu), sans effet sur le film. */
export const ESSAI_CAM: {c: Cam | null} = {c: null};
const PLANS: Plan[] = caler60([...LISTE].sort((a, b) => a.t - b.t));
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
void [placeClasse, getInputProps];

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_RD - 0.01), i = idx(t), p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_RD;
	const Lx = REG[p.lieu], O = Lx.O, d = t - p.t;
	const w = (q: V3): V3 => [q[0] + O[0], q[1] + O[1], q[2] + O[2]];
	const vue = vueDe(ESSAI_CAM.c ?? p.cam, t, p.t, O);
	const sujetL = p.sujet?.(t) ?? p.cam.vers, sujet = v3(w(sujetL));
	const e = (typeof p.ecl === "function" ? p.ecl(t) : p.ecl) ?? E(p.lieu, p.flou);
	const Lieu = Lx.Comp;
	return (<>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 {...e as Eclairage4Props} cible={sujet.toArray() as V3} sujets={[sujet]} rayon={p.rayon ?? 3} net={sujet} etal={e.etal as Eclairage4Props["etal"]} />
		{repere ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.6, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu?.({t, d, dur: fin - p.t, camW: vue.de.toArray() as V3})}
		</group>
	</>);
};

// ---------------------------------------------------------------- voiles (flashs blancs) et compositions
const planT = (n: string) => PLANS.find((q) => q.n === n)!.t;
const T_FLASH = [planT("5") + 0.05, planT("33"), planT("41a"), planT("49"), planT("50")];
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = T_FLASH.reduce((s, t0) => s + (t >= t0 && t < t0 + 1 / 30 ? 0.9 : 0), 0);   // 2 images à 60 i/s
	return fl > 0 ? <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, fl)}} /> : null;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
/** Film complet à 120 i/s (rendu muet : le son se pose ensuite ; sous-titres rendus à part). */
export const RoiDemon: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
};
export const DUREE_RD_IMAGES = Math.round(FIN_RD * 120 / 2) * 2;
export const N_RELECTURE_RD = PLANS.length * 3;
export const PLANS_RD = PLANS.map((q) => ({n: q.n, t: q.t, lieu: q.lieu, st: q.st, fov: q.cam.fov ?? 40}));
export const PLANS_TEMPS = (): Record<string, number> => Object.fromEntries(PLANS.map((q) => [q.n, q.t]));
const POS3 = [0.12, 0.5, 0.92];
/** Relecture : sans props = 3 instants par plan ; `liste` = [[plan, 0…1], …] ; `pas` = une image tous les `pas` s depuis le début du film ;
 *  `plan` + `pas` = une image tous les `pas` s depuis le début de ce plan (essais d'animation) ; `debut`/`fin` = film du `debut` s. */
export const RelectureRoiDemon: React.FC<{cam?: {de: V3; vers: V3; fov?: number}; pos?: number; liste?: [string, number, [string, number]?][]; pas?: number; plan?: string; debut?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, plan, debut = 0, repere, cam: camEssai}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	ESSAI_CAM.c = camEssai ? {...camEssai, av: 0} : null;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3], t = 0;
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; if (e[2]) ESSAI_CRI.v = e[2]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	if (pas && plan) {i = Math.max(0, PLANS.findIndex((q) => q.n === plan)); t = Math.min(PLANS[i].t + f * pas, FIN_RD - 0.01);}
	else if (pas) {t = Math.min(debut + f * pas, FIN_RD - 0.01);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_RD; t = a + (b - a) * u;}
	const ip = getInputProps() as {repere?: boolean};
	return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, repere ?? ip.repere)}<Voiles t={t} /></AbsoluteFill>;
};

/** Lame d'une épée de bois tenue en main (`EpeeBois` cadre « main ») : [base, pointe] en repère du lieu ; sert aux contrôles chiffrés. */
export function lameMain(tn: Tenue4, p: V3, lacet: number, a: Angles4, t: number, angle: number, s = 2, droite = true, ampl = 0.35): [V3, V3] {
	const M = repereMain4({...tn, nom: "m", pos: p, lacet, t, a, ampl} as unknown as Parameters<typeof repereMain4>[0], droite ? -1 : 1);
	const q = (y: number) => {const v = 0.55 + s * y, r = rad(90 + angle), w = new THREE.Vector3(0, v * Math.cos(r), v * Math.sin(r)).applyMatrix4(M); return [w.x, w.y, w.z] as V3;};
	return [q(0.04), q(1.74)];
}
/** Position monde (repère du lieu) de la paume du personnage (cote 1 = droite, 0 = gauche) : sert à poser une étincelle, un objet. */
function mainDe(tn: Tenue4, p: V3, lacet: number, a: Angles4, droite = true): V3 {
	const sq = squelette4({...tn, nom: "m", pos: p, lacet, t: 0, a} as unknown as Parameters<typeof squelette4>[0]), m = sq.bras[droite ? 1 : 0].main;
	return [m.x, m.y, m.z];
}

// ---------------------------------------------------------------- exports pour RoiDemon2 (22/12/2026, plan v2) : aucun changement de comportement de la v4
export {REG, cl, rad, S, C, PI2, lis, k01, v3, en, vueDe, gp, cam, E, Pj, ELEVES, eleve, AS, REP, BOUNCE, jb, HARU_ASSIS, Classe, jeuClasse, OmbreCornue, PlumeMain, Goutte, Petales,
	CL, HS, HHA, DIR_FEN, marcheSaute, rebond, V_MARCHE, CHIENS16, CHIENS17, HARU_C, HARU_LUN_32, HARU_LUN_59, HARU_LUN_ROUGE, L32, L59, FILE, File, DemiCercle, TENZO_P, AIKO_FILE,
	EpeeVole, BOIS, OndeBouche, mainDe, posPourMain, MAINC, matRouge, matPeau, matManche, Fissures, texAura, texOmbre, PV, SOCLE_G, PAL, zHaru, T16, HY_DEBOUT, MONT_VERS, sommetDe,
	CT, HC, AC, HARU_C_P, AIKO_C_P, AS_B, AS_T, BRAS_RIZ, MAINS_RIZ, DUEL, P18_H, P18_M, LAC18_H, LAC18_M, S18, choc18, GAR_M, BUL_P, TE_Z, MAIN_HARU, M10, AIKO_P, CIBLE_HARU, TENZO_P as TENZO_PLACE};
export type {Cam, Plan, Jeu, P, NomLieu, Ex, Acteur};
