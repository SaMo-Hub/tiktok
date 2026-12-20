// « Les lutins » partie 2 (v05-lutins-p2, chaîne ville-absurde, 18/12/2026) : fin de la série, 9:16, ~85 s + carton « FIN ».
// Plan de fabrication : episodes/v05-lutins-p2/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json).
// Même structure que Lutins.tsx (partie 1, dont Ac / Pf / Scene sont recopiés : non exportés) : un plan = {n, t, lieu, vue (repère LOCAL
// du lieu), lum, lp, jeu}. Seul Léo parle (voix off) : aucune bouche ne bouge. Voix + bruitages, puis musique du catalogue mixée après.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {AtelierLutins, BureauPN, ECL_LUTINS, LUTINS, PlaceLutins, SalonLeo} from "./LieuxLutins";
import {BarbeCollee, BonnetPereNoel, ChaussureTalon, Pouf, PelucheCroissant, TALON_H, Toise, Traineau, TRAINEAU_PLACES, poufRebond, poufTenue} from "./AccessoiresLutins";
import {BOULANGER, BOULANGER_LUTIN, LEO_LUTIN, MAIRE_LUTIN, MAIRE_PN, MAMAN_LUTIN, MAMAN_MAISON, MAMIE, MAMIE_LUTIN, PAPI_LUTIN, PAPI_LUTIN_PN, figurantLutin, mereNoel, maireTalons} from "./TroupeLutins";
import {LEO_HIVER, MAIRE_HIVER, PAPI_HIVER} from "./TroupeHiver";
import {Barbe} from "./AccessoiresVille";
import {Biscotte} from "./Biscotte";
import {figurant} from "./Troupe4";
import {Paq, Paquets, matPapier, papierAlea} from "./PaquetsCadeaux";
import {alea, toile} from "./Tex4";
import {pose, poser} from "./Poses4";
import mots from "../../episodes/v05-lutins-p2/mots.json";
import lignesVoix from "../../episodes/v05-lutins-p2/lignes.json";

const SLUG = "v05-lutins-p2";
const h = React.createElement;
type Ex = Perso4Props["expr"];
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
/** `fp` = dernier mot d'une phrase (. ? ! … :) d'après le texte de la ligne : un groupe de sous-titre ne le dépasse jamais. */
(() => {
	(lignesVoix as unknown as {texte: string}[]).forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NL = LG.length;
const TAIL = 1.9;
const T_NOIR = LG[NL - 1].fin + 0.22 + TAIL;
const FIN = T_NOIR + 0.45;
export const DUREE_CARTON_P2 = 96;
export const DUREE_LUTINS_P2 = Math.round((FIN + DUREE_CARTON_P2 / 30) * 30) / 30;
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);

// ---------------------------------------------------------------- acteurs
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; parle?: number};
const HumeurCtx = React.createContext<Humeur>("attentif");
/** Un personnage vivant (couche vivante partout, vif ≥ 1,3). Seul Léo parle, en voix off : aucune bouche ne bouge. */
const Ac: React.FC<AcP> = ({vif, humeur, parties, parle, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={parle ?? 0} />;
};
const REST_B = [8, 8, 14, 0, 4];
const MAINS: Angles4 = {brasD: REST_B as Angles4["brasD"], brasG: REST_B as Angles4["brasG"]};
type Br = Angles4["brasG"];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const marche = (t: number, v = 1.1, bras: Br = REST_B as Br): Angles4 => {const a = pose("marcher", t, {vitesse: v}); return {...a, brasD: bras, brasG: bras};};
/** Tenue qui change dans le nuage d'un pouf commencé à `t0` ; la taille rebondit autour de la bascule. */
const Pf: React.FC<Omit<AcP, keyof Tenue4> & {avant: Tenue4; apres: Tenue4; t0: number; h?: number; lumiere?: number}> = ({avant, apres, t0, h = 5.2, lumiere = 14, ...p}) => {
	const age = p.t - t0, tn = poufTenue(avant, apres, age), pos = p.pos as V3;
	return <>
		<Ac {...p} {...tn} taille={(tn.taille ?? 1) * poufRebond(age)} />
		<Pouf p={[pos[0], pos[1], pos[2]]} age={age} s={(avant.taille ?? 1)} h={h} lumiere={lumiere} />
	</>;
};
const ASSIS: Angles4 = {jambeD: [-88, 88], jambeG: [-88, 88], brasD: [30, 6, 50], brasG: [30, 6, 50]};

// ---------------------------------------------------------------- objets propres à la partie 2
/** Le manteau rouge du Père Noël plié (rouge, large bande de fourrure blanche) : objet tenu à deux bras (`objetD`) ou posé. */
const ManteauPlie: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => {
	const rouge = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#b81c22", roughness: 0.9}), []);
	const blanc = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#f4f1ea", roughness: 1}), []);
	return (<group position={p} rotation={r} scale={s}>
		<mesh material={rouge} castShadow><boxGeometry args={[1.5, 0.55, 1.1]} /></mesh>
		<mesh material={blanc} position={[0, 0.02, 0.57]} castShadow><boxGeometry args={[1.56, 0.6, 0.14]} /></mesh>
		<mesh material={blanc} position={[0, 0.3, 0]}><boxGeometry args={[1.0, 0.1, 1.12]} /></mesh>
		<mesh material={new THREE.MeshStandardMaterial({color: "#e2b443", roughness: 0.3, metalness: 0.7})} position={[0.5, 0.31, 0.2]}><boxGeometry args={[0.16, 0.05, 0.16]} /></mesh>
	</group>);
};
/** Étiquette « Offert par le maire » (planche de carton, face vers +z). */
const texEtiquette = () => toile("etiquette-maire", 512, 256, (g) => {
	g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#8a1c22"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 240);
	g.fillStyle = "#8a1c22"; g.font = '900 64px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.fillText("OFFERT PAR", 256, 108);
	g.font = '900 88px Outfit, "Arial Black", sans-serif'; g.fillText("LE MAIRE", 256, 206);
});
const Etiquette: React.FC<{p: V3; r?: V3; w?: number}> = ({p, r = [0, 0, 0], w = 1.2}) => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({map: texEtiquette(), roughness: 0.8}), []);
	return <mesh material={m} position={p} rotation={r}><planeGeometry args={[w, w / 2]} /></mesh>;
};
/** Tas de paquets en pyramide (atelier) : `n` étages, chacun avec ses étiquettes tournées vers +z. */
const PYRA = (() => {
	const r = alea(333), items: Paq[] = [], eti: {p: V3; r: V3; w: number}[] = [];
	for (let e = 0; e < 7; e++) {
		const nx = 9 - e, nz = 4 - Math.floor(e / 2), y0 = e * 1.5;
		for (let i = 0; i < nx; i++) for (let j = 0; j < Math.max(2, nz); j++) {
			const w = 1.7 + r() * 0.5, hh = 1.2 + r() * 0.3, d = 1.5 + r() * 0.4;
			const x = (i - (nx - 1) / 2) * 2.1 + (r() - 0.5) * 0.15, z = (j - (Math.max(2, nz) - 1) / 2) * 2.0, ry = (r() - 0.5) * 0.25;
			items.push({...papierAlea(r, 0), p: [x, y0 + hh / 2, z] as V3, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), s: [w, hh, d] as V3});
			if (j === Math.max(2, nz) - 1 && (i + e) % 2 === 0) eti.push({p: [x, y0 + hh * 0.5, z + d / 2 + 0.02], r: [0, ry, 0], w: 1.05});
		}
	}
	return {items, eti};
})();
const MontagnePaquets: React.FC<{p: V3}> = ({p}) => {
	const mat = React.useMemo(() => matPapier("lutins-p2"), []);
	return (<group position={p}>
		<Paquets items={PYRA.items} mat={mat} />
		{PYRA.eti.map((e, i) => <Etiquette key={i} p={e.p} r={e.r} w={e.w} />)}
	</group>);
};
/** Vieux Père Noël voûté (flash sépia) : barbe longue, bonnet rouge fatigué, robe de chambre ; le manteau est dans ses bras. */
const VIEUX_PN: Tenue4 = {...figurant(4242, {maison: "village", genre: "garcon"}), peau: "#e0b08c", cheveux: "#e8e4dc", coiffure: "chauve", taille: 1.0,
	habit: {type: "mesure", modele: "lutin", c1: "#6a5a4a", poignet: "#d8d0c0"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined,
	extraTete: h(React.Fragment, null, h(Barbe, {c: "#f4f1ea", longueur: 1.5}), h(BonnetPereNoel, {c: "#9a2a2a"})), extraBuste: undefined} as unknown as Tenue4;
/** Toit enneigé de la boulangerie avec sa cheminée et une trappe ouverte ; le toit est à `y` = 0 (repère local). */
const matBrique = () => new THREE.MeshStandardMaterial({color: "#8a3a2a", roughness: 0.95});
const ToitBoulangerie: React.FC<{p: V3; t: number; gigote?: number}> = ({p, t, gigote = 1}) => {
	const toit = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#4a3a34", roughness: 0.9}), []);
	const neige = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#eef2fa", roughness: 0.95}), []);
	const brique = React.useMemo(matBrique, []);
	const bois = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#6a4226", roughness: 0.8}), []);
	const pantalon = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#3c3c58", roughness: 0.8}), []);
	const manteau = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#b81c22", roughness: 0.9}), []);
	const fourrure = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#f4f1ea", roughness: 1}), []);
	const botte = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#08080a", roughness: 0.15, metalness: 0.3}), []);
	const enseigne = React.useMemo(() => new THREE.MeshBasicMaterial({map: toile("enseigne-boulangerie", 512, 128, (g) => {g.fillStyle = "#e8b04a"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#4a2a14"; g.font = '900 78px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.fillText("BOULANGERIE", 256, 96);}), toneMapped: false}), []);
	const g1 = gigote * 16 * sin(t * 9), g2 = gigote * 16 * sin(t * 9 + 2.2);
	return (<group position={p}>
		{/* maison : corps, pans de toit, neige */}
		<mesh material={matBrique()} position={[0, -6, 0]} castShadow receiveShadow><boxGeometry args={[16, 12, 12]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={toit} position={[0, 1.7, k * 3.4]} rotation={[k * rad(-30), 0, 0]} castShadow receiveShadow><boxGeometry args={[17, 0.5, 7.4]} /></mesh>)}
		{[-1, 1].map((k) => <mesh key={`n${k}`} material={neige} position={[0, 2.05, k * 3.4]} rotation={[k * rad(-30), 0, 0]} receiveShadow><boxGeometry args={[17.2, 0.4, 7.6]} /></mesh>)}
		<mesh material={enseigne} position={[0, -2.2, 6.06]}><planeGeometry args={[8, 2]} /></mesh>
		{/* cheminée */}
		<group position={[-4, 4.2, 0]}>
			<mesh material={brique} castShadow><boxGeometry args={[2.6, 5, 2.6]} /></mesh>
			<mesh material={neige} position={[0, 2.62, 0]}><boxGeometry args={[2.9, 0.3, 2.9]} /></mesh>
			<mesh material={matUniNoir()} position={[0, 2.5, 0]}><boxGeometry args={[1.7, 0.1, 1.7]} /></mesh>
			{/* les jambes qui dépassent : bas du manteau de Père Noël (rouge, fourrure blanche), pantalon et bottes noires qui gigotent */}
			<group position={[0, 2.5, 0]}>
				<mesh material={manteau} position={[0, 0.55, 0]} castShadow><boxGeometry args={[2.0, 1.1, 2.0]} /></mesh>
				<mesh material={fourrure} position={[0, 1.15, 0]}><boxGeometry args={[2.25, 0.32, 2.25]} /></mesh>
			</group>
			{[-1, 1].map((k, i) => <group key={k} position={[k * 0.5, 3.6, 0]} rotation={[rad(k * 4 + (i ? g2 : g1)) * 0.6, 0, rad(k * 14 + (i ? g2 : g1))]}>
				<mesh material={pantalon} position={[0, 1.0, 0]} castShadow><boxGeometry args={[0.8, 2.1, 0.8]} /></mesh>
				<mesh material={botte} position={[0, 2.3, 0.3]} castShadow><boxGeometry args={[0.95, 1.0, 1.6]} /></mesh>
			</group>)}
		</group>
		{/* trappe ouverte à droite de la cheminée */}
		<group position={[2.6, 3.2, 1.2]}>
			<mesh material={matUniNoir()} position={[0, 0, 0]}><boxGeometry args={[2.4, 0.06, 2.4]} /></mesh>
			<mesh material={bois} position={[0, 0.9, -1.3]} rotation={[rad(-62), 0, 0]} castShadow><boxGeometry args={[2.5, 0.15, 2.3]} /></mesh>
		</group>
	</group>);
};
const matUniNoir = () => new THREE.MeshBasicMaterial({color: "#030202"});
/** Terminal de paiement (objet tenu) : boîtier gris, écran vert, touches. */
const Terminal: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => {
	const ecran = React.useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(0.4, 1.6, 0.6), toneMapped: false}), []);
	const corps = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#2a2c34", roughness: 0.4}), []);
	return (<group position={p} rotation={r} scale={s}>
		<mesh material={corps} castShadow><boxGeometry args={[0.7, 1.1, 0.16]} /></mesh>
		<mesh material={ecran} position={[0, 0.3, 0.09]}><boxGeometry args={[0.52, 0.3, 0.02]} /></mesh>
		{[-1, 0, 1].map((x) => [0, 1, 2].map((y) => <mesh key={`${x}${y}`} material={new THREE.MeshStandardMaterial({color: "#8a8c94"})} position={[x * 0.18, -0.02 - y * 0.2, 0.09]}><boxGeometry args={[0.13, 0.13, 0.03]} /></mesh>))}
	</group>);
};

// ---------------------------------------------------------------- repères
const Pl = LUTINS.place, D = Pl.dessous, At = LUTINS.atelier, Bu = LUTINS.bureau, Sa = LUTINS.salon;
const S_SIEGE = Bu.siege;
/** Occupant du grand fauteuil (repère du siège) : mamie en Père Noël, minuscule, jambes pendantes, barbe qui se décolle. */
const occupant = (t: number, decolle: number, travers: number, expr: Ex, tete: [number, number] = [0, 0]) => <Ac nom="mn" t={t} {...mereNoel(decolle, travers)} pos={[0, -0.05, -0.2]} lacet={0}
	a={poser({...ASSIS, cou: [tete[0], tete[1], 0]})} expr={expr} parties={VIF.tete} humeur="calme" />;
/** Scène du bureau : le devant (stage) où se tiennent les acteurs. */
const BUR_Y = 0;
const CAM_COIN: Vue = {de: [6.5, 5.0, 5.8], vers: [-0.2, 3.7, 1.6], a: [6.4, 4.9, 5.7], aVers: [-0.2, 3.7, 1.7], fov: 60, flou: 2};
/** Étreinte : mamie (gauche) et Léo (droite) de profil pour la caméra du coin. */
const G_MAMIE: V3 = [-0.4, 0, 2.44], G_LEO: V3 = [0.4, 0, 1.16];
const ROOF: V3 = [-20, 6.5, 120];
const MAMAN_FIN: V3 = [-1.1, 0, -2.4];
const T_PAPI: V3 = [-2.5, 0, -3.0], T_PAPI_D: V3 = [-3.4, 0, -5.2], T_MAMIE: V3 = [-1.1, 0, -3.9], T_MAMIE_E: V3 = [-0.9, 0, -2.2], T_LEO: V3 = [1.0, 0, -1.9], T_BISC: V3 = [2.2, 0, -0.8];
/** Caméra de droite pour la fin (maman de face / de profil), à ~10 unités de maman. */
const C_FIN: Vue = {de: [8.6, 5.4, -1.6], vers: [-1.1, 4.0, -3.1], a: [8.2, 5.3, -1.6], aVers: [-1.1, 4.0, -3.1], fov: 34, flou: 2};
const T_TURN = M(23, "mars") + 0.7;

// ---------------------------------------------------------------- repères temporels
const T_POUF15 = M(15, "Pouf") - 0.03, T_POUF22 = M(22, "Pouf") - 0.03;
const T_JUMP = L(3) + 0.1, D_JUMP = 0.62;
const TR0 = L(18) + 0.1;
const kTr = (t: number) => cl(0.06 + 0.9 * Math.pow(k01(t, TR0, TR0 + 3.2), 2), 0, 0.92);
/** Léo au toit : trSeat repris de la partie 1 (siège i du traîneau, repère de la place). */
const trSeat = (k: number, i: number, rz = 0): V3 => {
	const x = k * 34, y = Math.pow(k, 1.6) * 22, P = Pl.traineau, s = TRAINEAU_PLACES[i];
	const o = new THREE.Vector3(...s).applyEuler(new THREE.Euler(rad(-Math.min(18, k * 30)), rad(90), rad(rz), "XYZ"));
	return [P[0] + x + o.x, P[1] + y + o.y, P[2] + o.z];
};
const rzTr = (t: number) => (14 + 14 * sin((t - TR0) * 2.6)) * Math.min(1, (t - TR0) * 2);

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; lieu: "place" | "atelier" | "bureau" | "salon"; vue: Vue; lum: keyof typeof ECL_LUTINS; lp?: (c: Ctx) => Record<string, unknown>;
	cam?: (t: number) => Vue; sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode; kf?: (k: number) => number; st?: number; souv?: boolean; dx?: number;
};
const MAIRE_T = maireTalons("deux", MAIRE_HIVER);
const MAIRE_Y = TALON_H * 1.05;
// scène de l'atelier : devant (z ≈ 11), la caméra regarde vers −z depuis l'entrée
const ATC = (x: number, y: number, z: number): V3 => [x, y, z];
const TOISE_P: V3 = [-10.2, 0, 8.7];
const SOUS_TOISE: V3 = [-9.6, 0, 7.6];
const ANS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const T_MONTAGE0 = M(5, "Chaque"), T_MONTAGE1 = M(5, "Juste") - 0.05;
const DT_AN = (T_MONTAGE1 - T_MONTAGE0) / ANS.length;
const CAMS_AN: Vue[] = [
	{de: [15.5, 2.6, 122.5], vers: [6.2, 2.8, 116.8], a: [14.5, 2.7, 123.5], aVers: [6.0, 3.0, 116.8], fov: 40, flou: 3},
	{de: [10.5, 4.6, 128], vers: [5.9, 4.0, 116.5], a: [9.5, 4.5, 125], aVers: [5.9, 4.0, 116.5], fov: 36, flou: 3},
	{de: [9.8, 3.4, 127], vers: [5.9, 3.5, 116.5], a: [9.2, 3.4, 125], aVers: [5.9, 3.5, 116.5], fov: 36, flou: 3},
	{de: [12, 6.5, 124], vers: [5.9, 3.6, 116.5], a: [11, 6.2, 122], aVers: [5.9, 3.6, 116.5], fov: 38, flou: 3},
	{de: [9.6, 2.4, 123], vers: [5.9, 3.4, 116.5], a: [9, 2.6, 121.5], aVers: [5.9, 3.4, 116.5], fov: 34, flou: 3},
];
const LUM_AN: (keyof typeof ECL_LUTINS)[] = ["placeProche", "place", "placeProche", "placeNuit", "place", "placeProche", "place", "placeProche", "placeNuit", "placeProche"];
const papiMesure = (t: number, a0: number): Angles4 => {
	const f = lis(k01(t, a0, a0 + DT_AN * 0.5));
	return poser({brasD: [8, 8, 14, 0, 4], brasG: [8, 8, 14, 0, 4], jambeD: [-48 * f, 92 * f], jambeG: [-48 * f, 92 * f], taille: [14 * f, 0, 0]});
};
const PLANS_AN: Plan[] = ANS.map((an, i) => ({
	n: `5a${i}`, t: T_MONTAGE0 + i * DT_AN, lieu: "place" as const, lum: LUM_AN[i], vue: CAMS_AN[i % CAMS_AN.length], sujet: [D[0], 3.0, 117.2] as V3, rayon: 6,
	ecl: {face: {c: "#fff0e0", i: 5.5, az: 20, el: 5}},
	lp: () => ({neige: i % 3 !== 1}),
	jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_HIVER} pos={[D[0], 0, 117.2]} lacet={i % 2 ? 24 : 14} a={papiMesure(t, T_MONTAGE0 + i * DT_AN)} expr="joie" parties={VIF.haut} />,
	st: an ? 1520 : 1520,
}));

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : le fauteuil a fini de tourner (reprise de l'image figée de la partie 1)
	{n: "1a", t: 0, lieu: "bureau", lum: "bureau", vue: {de: [4.7, 4.45, 4.0], vers: [-0.6, 4.4, -4.4], a: [3.2, 4.8, 5.4], aVers: [0, 4.6, -3.6], fov: 50, flou: 1}, sujet: [0, 4.6, -3.6], rayon: 5, kf: lineaire,
		lp: ({t}) => ({pivot: 54 + 126 * (1 - Math.pow(1 - k01(t, 0, 1.35), 2)), occupant: occupant(t, 0.35, 0, "neutre")}), jeu: () => null},
	// ======================================== ligne 1 : c'était mamie, la barbe collée
	{n: "2a", t: L(1), lieu: "bureau", lum: "bureau", vue: {de: [2.3, 4.9, 4.2], vers: [0, 4.9, -3.4], a: [1.2, 5.0, 3.6], aVers: [0, 5.0, -3.4], fov: 34, flou: 2}, sujet: [0, 4.9, -3.4], rayon: 4,
		ecl: {face: {c: "#fff0dc", i: 3.4, az: 14, el: 10}},
		lp: ({t}) => ({pivot: 180, occupant: occupant(t, 0.35 + 0.5 * lis(k01(t, L(1) + 0.9, L(1, 1))), 10 * lis(k01(t, L(1) + 0.9, L(1, 1))), t < L(1) + 0.9 ? "sourire" : "malice", [0, -6])}), jeu: () => null},
	{n: "2b", t: M(1, "Avec"), lieu: "bureau", lum: "bureau", vue: {de: [-2.4, 4.8, -0.8], vers: [2.8, 4.6, 1.6], a: [-2.2, 4.8, -0.6], aVers: [2.8, 4.6, 1.6], fov: 36, flou: 2}, sujet: [2.8, 4.6, 1.6], rayon: 4,
		lp: () => ({pivot: 180, occupant: occupant(0, 0.5, 6, "malice")}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[2.8, 0, 1.6]} lacet={-150} a={{...MAINS, cou: [-3, 0, 0]}} expr="choque" regard={[-0.2, 0.1]} />},
	// ======================================== ligne 2 : mamie, c'était le Père Noël
	{n: "3a", t: L(2), lieu: "bureau", lum: "bureau", vue: {de: [1.6, 5.0, 3.6], vers: [0, 5.0, -3.4], a: [0.8, 5.0, 2.6], aVers: [0, 5.0, -3.4], fov: 30, flou: 2}, sujet: [0, 4.9, -3.4], rayon: 4,
		ecl: {face: {c: "#fff0dc", i: 3.4, az: 14, el: 10}},
		lp: ({t}) => ({pivot: 180, occupant: occupant(t, 0.85, 10, "sourire", [-4 * sin(t * 2), 6 * sin(t * 1.4)])}), jeu: () => null},
	// ======================================== ligne 3 : l'étreinte (−1 cm)
	{n: "3c", t: L(3), lieu: "bureau", lum: "bureau", vue: {de: [6.5, 5.0, 5.8], vers: [0, 4.8, -1.0], a: [6.5, 5.0, 5.8], aVers: [-0.2, 3.9, 1.6], fov: 64, flou: 2}, sujet: [0, 3.6, 0.8], rayon: 6,
		lp: ({t}) => ({pivot: 180, occupant: t < T_JUMP ? occupant(t, 0.85, 10, "sourire") : null}),
		jeu: ({t}) => {
			const k = k01(t, T_JUMP, T_JUMP + D_JUMP), vol = t >= T_JUMP && t < T_JUMP + D_JUMP, apres = t >= T_JUMP + D_JUMP, e = lis(k01(t, T_JUMP + D_JUMP, T_JUMP + D_JUMP + 0.4));
			const mz = mx(-3.5, G_MAMIE[2], k), mxx = mx(0, G_MAMIE[0], k), my = (1 - k) * 1.9 + 4.4 * sin(Math.PI * k);
			return <>
				{(vol || apres) && <Ac nom="mn" t={t} {...mereNoel(0.85, 10)} pos={[apres ? G_MAMIE[0] : mxx, apres ? 0 : my, apres ? G_MAMIE[2] : mz]} lacet={mx(0, 148, lis(k))}
					a={vol ? {brasD: [120, 30, 20, 0, 0], brasG: [120, 30, 20, 0, 0], jambeD: [-34, 50], jambeG: [-34, 50], taille: [-4, 0, 0]} : {brasD: mixA([120, 30, 20, 0, 0], [40, -34, 15, 0, 0], e), brasG: mixA([120, 30, 20, 0, 0], [40, -34, 15, 0, 0], e)}}
					expr="joie" parties={VIF.souffle} />}
				<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={G_LEO} lacet={-32} a={{brasD: mixA(REST_B, [44, -14, 80, 0, 0], e), brasG: mixA(REST_B, [44, -14, 80, 0, 0], e), cou: [-4 * e, 0, 0], taille: [-6 * e, 0, 0]}} expr={e > 0.3 ? "malheureux" : "surpris"} regard={[0.1, 0.2]} />
			</>;
		}},
	// ======================================== ligne 4 : « l'ancien était fatigué » (flash sépia)
	{n: "4a", t: L(4), lieu: "bureau", lum: "bureau", vue: {...CAM_COIN, a: [6.3, 4.9, 5.6], aVers: [-0.2, 3.7, 1.7]}, sujet: [0, 3.4, 1.8], rayon: 5,
		lp: () => ({pivot: 180}),
		jeu: ({t}) => <>
			<Ac nom="mn" t={t} {...mereNoel(0.85, 10)} pos={G_MAMIE} lacet={103} a={{brasD: [40, -34, 15, 0, 0], brasG: [40, -34, 15, 0, 0]}} expr="sourire" />
			<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={G_LEO} lacet={13} a={{brasD: [44, -14, 80, 0, 0], brasG: [44, -14, 80, 0, 0]}} expr="malheureux" regard={[0.1, 0.2]} />
		</>},
	{n: "4b", t: M(4, "L'ancien") - 0.12, lieu: "bureau", lum: "bureau", souv: true, vue: {...CAM_COIN, a: [6.3, 4.9, 5.6], aVers: [0, 3.6, 1.8]}, sujet: [0, 3.4, 1.8], rayon: 5,
		lp: () => ({pivot: 180}),
		jeu: ({t}) => {
			const g = lis(k01(t, M(4, "L'ancien") + 0.4, M(4, "L'ancien") + 1.3));
			return <>
				<Ac nom="Vieux" t={t} {...VIEUX_PN} pos={[0.7, 0, 0.85]} lacet={-5} a={{taille: [18, 0, 0], cou: [10, 0, 0], brasD: mixA(REST_B, [66, 10, 40, 0, 0], g), brasG: mixA(REST_B, [66, -10, 40, 0, 0], g)}} expr="triste" objetD={<ManteauPlie p={[0.1, -0.2, 0.5]} r={[0, 0, 0.1]} s={1.1} />} />
				<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[-0.7, 0, 2.75]} lacet={105} a={{brasD: mixA(REST_B, [60, -8, 60, 0, 0], g), brasG: mixA(REST_B, [60, 8, 60, 0, 0], g)}} expr="calme" />
			</>;
		}},
	{n: "4c", t: M(4, "Et"), lieu: "bureau", lum: "bureau", vue: {de: [5.6, 4.8, 5.2], vers: [0, 3.9, 1.8], a: [4.8, 4.7, 4.6], aVers: [0, 4.0, 1.8], fov: 36, flou: 2}, sujet: [0, 4.0, 1.8], rayon: 4,
		lp: () => ({pivot: 180}),
		jeu: ({t}) => <Ac nom="mn" t={t} {...mereNoel(0.85, 10)} pos={[0, 0, 1.8]} lacet={58} a={{brasD: [30, -10, 90, 0, 0], brasG: [30, 10, 90, 0, 0], cou: [6, 0, 0]}} expr="triste" />},
	// ======================================== ligne 5 : papi savait, dix mesures, juste pour la voir
	{n: "5z", dx: 6, t: L(5), lieu: "atelier", lum: "atelier", vue: {de: [-3, 4.6, 18.4], vers: [1.2, 4.0, 7.5], a: [-2.2, 4.6, 17.2], aVers: [1.2, 4.1, 7.5], fov: 40, flou: 3}, sujet: [1.2, 4.2, 7.5], rayon: 4,
		lp: () => ({toise: false, foule: false}),
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_LUTIN} pos={[1.4, 0, 7.5]} lacet={-20} a={{...MAINS, cou: [-3, 0, 0]}} expr="triste" />},
	...PLANS_AN,
	{n: "5b", t: T_MONTAGE1, lieu: "place", lum: "placeProche", vue: {de: [9.4, 4.2, 125], vers: [5.9, 4.0, 116.8], a: [8.6, 4.3, 123.6], aVers: [5.9, 4.1, 116.8], fov: 30, flou: 3}, sujet: [D[0], 3.6, 117.2], rayon: 4,
		ecl: {face: {c: "#fff0e0", i: 5.5, az: 20, el: 5}},
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_HIVER} pos={[D[0], 0, 117.2]} lacet={22} a={papiMesure(t, T_MONTAGE1 - 5)} expr="sourire" regard={[0.4, 0.3]} parties={VIF.haut} />},
	// ======================================== ligne 6 : dix ans de mal au dos
	{n: "6a", dx: 6, t: L(6), lieu: "atelier", lum: "atelier", vue: {de: [0.4, 4.6, 19.4], vers: [0, 3.9, 7.5], a: [0.2, 4.6, 18], aVers: [0, 4.0, 7.5], fov: 50, flou: 3}, sujet: [0, 4.0, 7.5], rayon: 5,
		lp: () => ({toise: false, foule: false}),
		jeu: ({t}) => <>
			<Ac nom="Papi" t={t} {...PAPI_LUTIN} pos={[1.5, 0, 7.5]} lacet={-35} a={{brasD: [-30, 8, 100, 0, 0], brasG: REST_B as Br, taille: [16, 0, 0], jambeD: [-8, 14], jambeG: [-8, 14], cou: [8, 0, 0]}} expr="douleur" />
			<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[-1.6, 0, 7.5]} lacet={35} a={MAINS} expr="sourire" />
		</>},
	// ======================================== ligne 7 : il voulait garder le manteau
	{n: "7a", dx: 6, t: L(7), lieu: "atelier", lum: "atelier", vue: {de: [-1.6, 4.6, 19.2], vers: [0, 4.0, 7.5], a: [-1, 4.6, 18], aVers: [0, 4.0, 7.5], fov: 50, flou: 3}, sujet: [0, 4.0, 7.5], rayon: 5,
		lp: () => ({toise: false, foule: false}),
		jeu: ({t}) => <>
			<Ac nom="PapiN" t={t} {...PAPI_LUTIN_PN} pos={[1.7, 0, 7.5]} lacet={-32} a={{brasD: [40, -22, 110, 0, 0], brasG: [40, 22, 110, 0, 0], cou: [6, 0, 0]}} expr="determine" />
			<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[-1.6, 0, 7.8]} lacet={34} a={{...MAINS, cou: [0, 24 * sin((t - L(7)) * 6), 0]}} expr="triste" />
		</>},
	// ======================================== ligne 8 : la dispute tendre, Léo entre les deux
	{n: "8a", dx: 6, t: L(8), lieu: "atelier", lum: "atelier", vue: {de: [0, 4.8, 19.4], vers: [0, 4.2, 7.5], a: [0.2, 4.8, 18.2], aVers: [0, 4.2, 7.8], fov: 58, flou: 3}, sujet: [0, 4.2, 7.8], rayon: 6,
		lp: () => ({toise: false, foule: false}),
		jeu: ({t}) => {
			const tt = t - L(8), pap = tt < 1.2 ? 0 : 1, nn = sin(tt * 5);
			const cible = Math.floor((t - L(8)) * 1.4) % 2 ? 1 : -1;
			return <>
				<Ac nom="PapiN" t={t} {...PAPI_LUTIN_PN} pos={[2.9, 0, 7.5]} lacet={-50} a={{brasD: [pap ? 120 + 10 * nn : 40, -10, 60, 0, 0], brasG: [40, 22, 100, 0, 0]}} expr="colere" />
				<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[-2.9, 0, 7.5]} lacet={50} a={{brasD: [110 - 10 * nn, 12, 40, 0, 0], brasG: REST_B as Br}} expr="determine" />
				<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[0, 0, 9.0]} lacet={5} a={{...MAINS, cou: [0, 28 * cible, 0]}} expr="surpris" regard={[0.4 * cible, 0.1]} />
			</>;
		}},
	// ======================================== ligne 9 : Léo, yeux brillants
	{n: "9a", dx: 6, t: L(9), lieu: "atelier", lum: "atelier", vue: {de: [2.4, 4.8, 16.8], vers: [0, 4.4, 7.5], a: [1.6, 4.8, 15.4], aVers: [0, 4.5, 7.5], fov: 34, flou: 3}, sujet: [0, 4.5, 7.5], rayon: 4,
		lp: () => ({toise: false, foule: false}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[0, 0, 7.5]} lacet={0} a={{...MAINS, cou: [3, 0, 0]}} expr="triste" regard={[0.1, -0.1]} />},
	// ======================================== ligne 10 : la montagne de paquets, « Offert par le maire »
	{n: "10a", t: L(10), lieu: "atelier", lum: "atelier", vue: {de: [-16, 7, 17], vers: [0, 7.5, -20], a: [-8, 8.5, 14], aVers: [0, 8, -20], fov: 50, flou: 2}, sujet: null, rayon: 8,
		lp: () => ({foule: false, toise: false}),
		jeu: () => <MontagnePaquets p={[0, 0, -20]} />},
	{n: "10b", t: M(10, "Tous"), lieu: "atelier", lum: "atelier", vue: {de: [-4.5, 5.6, -9.4], vers: [-3, 5.6, -20], a: [-4, 5.6, -10.4], aVers: [-3, 5.6, -20], fov: 34, flou: 2}, sujet: null, rayon: 8,
		lp: () => ({foule: false, toise: false}),
		jeu: () => <MontagnePaquets p={[0, 0, -20]} />},
	// ======================================== ligne 11 : une idée
	{n: "11a", dx: 6, t: L(11), lieu: "atelier", lum: "atelier", vue: {de: [2.8, 4.6, 18], vers: [-0.8, 4.0, 7.5], a: [2, 4.6, 16.8], aVers: [-0.8, 4.0, 7.5], fov: 46, flou: 3}, sujet: [-0.6, 4.2, 7.6], rayon: 5,
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => <>
			<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[0.4, 0, 7.5]} lacet={8} a={{...MAINS, cou: [0, 0, 6 * lis(k01(t, L(11) + 0.3, L(11) + 0.7))]}} expr={t < L(11) + 0.45 ? "calme" : "malice"} />
			<Biscotte p={[-2.0, 0, 8.4]} ry={30} t={t} pose="assis" expr="content" oreilles={lis(k01(t, L(11) + 0.5, L(11) + 0.8))} queue={0.8} />
		</>},
	// ======================================== ligne 12 : le maire sur ses talonnettes traverse l'atelier
	{n: "12a", t: L(12), lieu: "atelier", lum: "atelier", vue: {de: [-18, 4.6, 11], vers: [2, 4.2, 11], fov: 38, flou: 2}, sujet: null, rayon: 7,
		cam: (t) => {const x = mx(2, -8, k01(t, L(12), L(12) + 3.2)); return {de: [-18, 4.6, 11.4], vers: [x, 4.0, 11], fov: 38, flou: 2};},
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => {const k = k01(t, L(12), L(12) + 3.2);
			return <>
				<Toise p={TOISE_P} geante={false} ry={90} />
				<Ac nom="Maire" t={t} {...MAIRE_T} pos={[mx(2, -8, k), MAIRE_Y, 11]} lacet={-80} a={marche(t, 0.8, [14, 8, 14, 0, 4] as Br)} parties={VIF.marche} expr="determine" />
			</>;}},
	// ======================================== ligne 13 : Biscotte vole une chaussure
	{n: "13a", t: L(13), lieu: "atelier", lum: "atelier", vue: {de: [-0.5, 4.6, 11.2], vers: [-6.5, 3.6, 8.6], a: [-1.5, 4.6, 11], aVers: [-6.5, 3.6, 8.6], fov: 50, flou: 2}, sujet: [-8.5, 3.6, 8.0], rayon: 6,
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => {
			const u = k01(t, L(13) + 0.35, L(13) + 1.2), eq = lis(k01(t, L(13) + 0.5, L(13) + 0.9)), bisc = t < L(13) + 0.45;
			return <>
				<Toise p={TOISE_P} geante={false} ry={90} />
				<Ac nom="Maire" t={t} {...maireTalons("gauche", MAIRE_HIVER)} pos={[SOUS_TOISE[0], MAIRE_Y, SOUS_TOISE[2]]} lacet={70} a={{brasD: [60 + 30 * sin(t * 12) * eq, 50, 20, 0, 0], brasG: [60 - 30 * sin(t * 12) * eq, 50, 20, 0, 0], jambeD: [-50 * eq, 70 * eq], jambeG: 0, racine: [0, 0, 6 * eq]}} expr={eq > 0.2 ? "surpris" : "determine"} />
				<Biscotte p={[mx(-8.2, -3, lis(u)), 0, mx(8.6, 9.8, u)]} ry={90} t={t} pose="debout" marche={u > 0 ? 1 : 0} expr="content" oreilles={0.3}
					gueule={bisc ? undefined : <group scale={0.6}><ChaussureTalon p={[0, 0.2, 0.2]} /></group>} queue={1} />
			</>;
		}},
	// ======================================== ligne 14 : un mètre quarante-neuf
	{n: "14a", t: L(14), lieu: "atelier", lum: "atelier", vue: {de: [3, 5.0, 7.6], vers: [-9.6, 4.8, 7.6], a: [2, 5.0, 7.6], aVers: [-9.6, 4.8, 7.6], fov: 30, flou: 2}, sujet: [-9.4, 4.8, 7.6], rayon: 4,
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => <>
			<Toise p={TOISE_P} geante={false} ry={90} lueur={lis(k01(t, L(14) + 0.5, L(14) + 1.2)) * 0.8} />
			<Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={SOUS_TOISE} lacet={90} a={{brasD: [30, 6, 50, 0, 0], brasG: [30, 6, 50, 0, 0]}} expr="surpris" />
		</>},
	// ======================================== ligne 15 : pouf, le maire lutin
	{n: "15a", t: L(15), lieu: "atelier", lum: "atelier", vue: {de: [7.5, 4.8, 9.2], vers: [-9.6, 4.4, 7.6], a: [6.5, 4.8, 9.0], aVers: [-9.6, 4.4, 7.6], fov: 28, flou: 2}, sujet: [-9.4, 4.4, 7.6], rayon: 4,
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => <>
			<Toise p={TOISE_P} geante={false} ry={90} lueur={0.9} />
			<Pf nom="Maire" t={t} t0={T_POUF15} avant={MAIRE_HIVER} apres={MAIRE_LUTIN} pos={SOUS_TOISE} lacet={90} a={{brasD: [30, 6, 50, 0, 0], brasG: [30, 6, 50, 0, 0]}}
				expr={t < T_POUF15 + 0.14 ? "surpris" : "colere"} />
		</>},
	// ======================================== ligne 16 : « je suis le maire ! » ; mamie tend le manteau
	{n: "16a", t: L(16), lieu: "atelier", lum: "atelier", vue: {de: [-8, 4.8, 18.5], vers: [-8, 4.2, 8], a: [-8.4, 4.8, 17.5], aVers: [-8, 4.2, 8], fov: 46, flou: 2}, sujet: [-8, 4.2, 8], rayon: 5,
		lp: () => ({foule: false, toise: false}),
		jeu: ({t}) => {
			const tape = sin((t - L(16)) * 13) ** 2, tm = M(16, "Mamie") - 0.1, k = lis(k01(t, tm, tm + 0.5)), arr = t > M(16, "tendu") + 0.45;
			return <>
				<Toise p={TOISE_P} geante={false} ry={90} />
				<Ac nom="Maire" t={t} {...MAIRE_LUTIN} pos={[-9.4, 0, 8.0]} lacet={60} a={{brasD: arr ? [60, -10, 100, 0, 0] : [10, 20, 80, 0, 0], brasG: arr ? [60, 10, 100, 0, 0] : [10, 20, 80, 0, 0], jambeD: [-10 * tape, 14 * tape], jambeG: 0, taille: [6 * tape, 0, 0]}} expr={arr ? "joie" : "colere"}
					objetD={arr ? <ManteauPlie p={[0, -0.1, 0.5]} s={1.1} /> : undefined} />
				<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[-6.5, 0, 8.0]} lacet={-60} a={{brasD: mixA(REST_B, [75, -14, 70, 0, 0], k), brasG: mixA(REST_B, [75, 14, 70, 0, 0], k)}} expr="sourire"
					objetD={!arr ? <ManteauPlie p={[0.1, -0.2, 0.6]} s={1.1} /> : undefined} />
			</>;
		}},
	// ======================================== ligne 17 : il l'a mis, il rentre le premier janvier
	{n: "17a", t: L(17), lieu: "bureau", lum: "bureau", vue: {de: [2.2, 4.8, 4.4], vers: [0, 4.8, -3.4], a: [1.3, 4.9, 3.8], aVers: [0, 4.9, -3.4], fov: 36, flou: 2}, sujet: [0, 4.8, -3.4], rayon: 4,
		ecl: {face: {c: "#fff0dc", i: 3.4, az: 14, el: 10}},
		lp: ({t}) => ({pivot: 180, occupant: <Ac nom="maire" t={t} {...MAIRE_PN} pos={[0, -0.05, -0.2]} lacet={0} a={poser({...ASSIS, cou: [0, 0, 0]})} expr={t < M(17, "merci") ? "joie" : "sourire"} parties={VIF.tete} humeur="calme" />}), jeu: () => null},
	{n: "17b", t: M(17, "Personne"), lieu: "bureau", lum: "bureau", vue: {de: [6.6, 5.0, 5.8], vers: [-0.1, 3.8, 2.4], a: [6.4, 4.9, 5.7], aVers: [-0.1, 3.8, 2.4], fov: 66, flou: 2}, sujet: [0, 3.8, 2.4], rayon: 6,
		lp: () => ({pivot: 180}),
		jeu: ({t}) => <>
			<Ac nom="PapiN" t={t} {...PAPI_LUTIN} pos={[-0.9, 0, 4.0]} lacet={48} a={{...MAINS, cou: [0, -18, 0]}} expr="malice" regard={[-0.3, 0.1]} />
			<Ac nom="MamieL" t={t} {...MAMIE_LUTIN} pos={[0, 0, 2.5]} lacet={58} a={MAINS} expr="sourire" regard={[-0.3, 0.1]} />
			<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[0.9, 0, 1.0]} lacet={66} a={MAINS} expr="malice" regard={[-0.3, 0.1]} />
		</>},
	// ======================================== ligne 18 : le traîneau croule sous les paquets, décolle de travers
	{n: "18a", t: L(18), lieu: "place", lum: "placeNuit", vue: {de: [-6, 10, 128], vers: [-10, 6, 112], fov: 34, flou: 2}, st: 1560,
		cam: (t) => {const q = trSeat(kTr(t), 4, rzTr(t)); return {de: [q[0] + 12, q[1] + 4.2, q[2] + 12], vers: [q[0], q[1] + 3.6, q[2]], fov: 38, flou: 2};}, sujet: [-8, 5.2, 112], rayon: 9,
		lp: () => ({nuit: true}),
		jeu: ({t}) => {
			const k = kTr(t), P = Pl.traineau, rz = rzTr(t), gt = new THREE.Euler(rad(-Math.min(18, k * 30)), rad(90), rad(rz), "XYZ");
			const q = trSeat(k, 4, rz);
			return <>
				<group position={[P[0] + k * 34, P[1] + Math.pow(k, 1.6) * 22, P[2]]} rotation={gt}>
					<Traineau t={t} trainee={Math.min(1, k * 3)} />
					<MontagneTraineau />
				</group>
				<Ac nom="Maire" t={t} {...MAIRE_PN} pos={q} lacet={90} a={{brasD: [22, 22, 30, 0, 0], brasG: [22, -22, 30, 0, 0]}} expr="surpris" parties={VIF.souffle} />
			</>;
		}},
	{n: "18c", t: M(19, "Il"), lieu: "place", lum: "placeNuit", vue: {de: [-27, 17.5, 130], vers: [-24, 14.6, 120], a: [-26.4, 17.2, 128.6], aVers: [-24, 14.8, 120], fov: 38, flou: 2}, sujet: [-24, 14.6, 120.4], rayon: 8, st: 1560,
		lp: () => ({nuit: true}),
		jeu: ({t}) => <ToitBoulangerie p={ROOF} t={t} />},
	{n: "18d", t: M(19, "Le"), lieu: "place", lum: "placeNuit", vue: {de: [-13, 11.6, 133], vers: [-17.4, 10.3, 121.2], a: [-14, 11.5, 131], aVers: [-17.4, 10.3, 121.2], fov: 26, flou: 2}, sujet: [-17.4, 10.3, 121.2], rayon: 6, st: 1560,
		lp: () => ({nuit: true}),
		jeu: ({t}) => {
			const k = lis(k01(t, M(19, "Le"), M(19, "Le") + 0.5));
			return <>
				<ToitBoulangerie p={ROOF} t={t} gigote={0.4} />
				<Ac nom="Boul" t={t} {...BOULANGER_LUTIN} pos={[ROOF[0] + 2.6, ROOF[1] + 0.5 + 0.5 * k, ROOF[2] + 1.2]} lacet={10} a={{brasD: [50 + 14 * sin(t * 6), -6, 80, 0, 0], brasG: [58, 6, 80, 0, 0]}} expr="malice" parties={VIF.haut}
					objetD={<PelucheCroissant p={[0.3, -0.2, 0.7]} r={[0, 1.2, 0]} s={2.0} />} objetG={<Terminal p={[-0.2, -0.3, 0.7]} r={[rad(-40), Math.PI - 0.25, 0]} s={2.2} />} />
			</>;
		}},
	// ======================================== ligne 19 : le réveillon, tout le monde à table (plan d'ensemble : Léo, papi, mamie, Biscotte)
	{n: "19a", t: L(20), lieu: "salon", lum: "salon", vue: {de: [-0.3, 6.6, 7.7], vers: [-0.2, 3.8, -1.4], a: [-0.3, 6.4, 7.3], aVers: [-0.2, 3.8, -1.4], fov: 74, flou: 2}, sujet: [-0.2, 3.8, -1.4], rayon: 8,
		jeu: ({t}) => <>
			<Ac nom="Papi" t={t} {...PAPI_HIVER} pos={T_PAPI} lacet={15} a={MAINS} expr="sourire" regard={[0.3, 0.1]} />
			<Ac nom="Mamie" t={t} {...MAMIE} pos={T_MAMIE_E} lacet={0} a={MAINS} expr="sourire" regard={[-0.2, 0.1]} />
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={T_LEO} lacet={-8} a={MAINS} expr="joie" />
			<Biscotte p={T_BISC} ry={-70} t={t} pose="assis" expr="content" queue={1} />
		</>},
	// ======================================== ligne 20 : maman arrive et se penche (caméra à droite : on la voit de profil)
	{n: "20a", t: L(21), lieu: "salon", lum: "salon", vue: {...C_FIN, fov: 36}, sujet: [-1.1, 4.0, -3.1], rayon: 6,
		jeu: ({t}) => {
			const w = lis(k01(t, L(21), L(21) + 1.0)), b = lis(k01(t, L(21) + 1.1, M(21, "bras") + 0.2)), e = lis(k01(t, L(21) + 1.3, L(21) + 2.0));
			return <>
				<Ac nom="Papi" t={t} {...PAPI_HIVER} pos={T_PAPI_D} lacet={90} a={MAINS} expr="sourire" />
				<Ac nom="Mamie" t={t} {...MAMIE} pos={T_MAMIE} lacet={0} a={{brasD: mixA(REST_B, [40, 20, 60, 0, 0], e), brasG: mixA(REST_B, [40, -20, 60, 0, 0], e)}} expr="sourire" />
				<Ac nom="Maman" t={t} {...MAMAN_MAISON} pos={[mx(-4.6, MAMAN_FIN[0], w), 0, mx(-1.2, MAMAN_FIN[2], w)]} lacet={mx(109, 180, lis(k01(t, L(21) + 0.8, L(21) + 1.3)))}
					a={{...(w < 1 ? marche(t, 1.0) : {}), taille: [mx(0, 26, b), 0, 0], brasD: mixA(REST_B, [75, -30, 20, 0, 0], b), brasG: mixA(REST_B, [75, 30, 20, 0, 0], b)}} expr={b > 0.4 ? "pleure" : "sourire"} parties={w < 1 ? VIF.marche : VIF.haut} />
			</>;
		}},
	// ======================================== ligne 21 : pouf, le nuage sur maman (plan rapproché) ; elle sort de face, lutin
	{n: "21a", t: T_POUF22 - 0.3, lieu: "salon", lum: "salon", vue: {...C_FIN, de: [8.0, 5.0, -1.8], a: [7.8, 5.0, -1.8], vers: [-1.1, 4.0, -2.6], aVers: [-1.1, 3.9, -2.6], fov: 30}, sujet: [-1.1, 3.9, -2.6], rayon: 6,
		jeu: ({t}) => {
			const apres = t - T_POUF22 >= 0.14;
			return <>
				<Ac nom="Papi" t={t} {...PAPI_HIVER} pos={T_PAPI_D} lacet={90} a={MAINS} expr="choque" parties={VIF.tete} />
				<Ac nom="Mamie" t={t} {...MAMIE} pos={T_MAMIE} lacet={0} a={{brasD: [40, 20, 60, 0, 0], brasG: [40, -20, 60, 0, 0]}} expr="choque" parties={VIF.tete} />
				<Pf nom="Maman" t={t} t0={T_POUF22} avant={MAMAN_MAISON} apres={MAMAN_LUTIN} pos={MAMAN_FIN} lacet={apres ? 90 : 180}
					a={apres ? {brasD: REST_B as Br, brasG: REST_B as Br, cou: [4, 0, 0]} : {taille: [26, 0, 0], brasD: [75, -30, 20, 0, 0], brasG: [75, 30, 20, 0, 0]}} expr={apres ? "choque" : "pleure"} parties={VIF.tete} />
			</>;
		}},
	// ======================================== ligne 22 : elle rentre en mars (de face, lutin, dépitée ; haussement d'épaules) puis elle se retourne et serre mamie
	{n: "22a", t: L(23) - 0.05, lieu: "salon", lum: "salon", vue: {...C_FIN, de: [8.0, 4.8, -1.8], a: [7.4, 4.7, -1.8], vers: [-1.1, 3.7, -2.4], aVers: [-1.1, 3.7, -2.4], fov: 24}, sujet: [-1.1, 3.6, -2.4], rayon: 5,
		jeu: ({t}) => {
			const sh = lis(k01(t, L(23) + 0.15, L(23) + 0.6)), ret = lis(k01(t, T_TURN, T_TURN + 0.45));
			return <>
				<Ac nom="Mamie" t={t} {...MAMIE} pos={T_MAMIE} lacet={0} a={{brasD: REST_B as Br, brasG: REST_B as Br}} expr="sourire" />
				<Ac nom="Maman" t={t} {...MAMAN_LUTIN} pos={MAMAN_FIN} lacet={mx(90, 180, ret)}
					a={{brasD: mixA(REST_B, [10, 38, 96, 0, 0], sh * (1 - ret)), brasG: mixA(REST_B, [10, 38, 96, 0, 0], sh * (1 - ret)), epaules: [0.3 * sh, 0.9 * sh * (1 - ret), 0], cou: [8 * sh, 0, 10 * sin(t * 6) * sh]}} expr={ret > 0.2 ? "sourire" : "malheureux"} />
			</>;
		}},
	{n: "22b", t: T_TURN - 0.05, lieu: "salon", lum: "salon", vue: {...C_FIN, de: [8.2, 5.0, -2.0], a: [7.8, 4.9, -2.0], vers: [-1.1, 3.8, -3.1], aVers: [-1.1, 3.7, -3.1], fov: 32}, sujet: [-1.1, 3.7, -3.1], rayon: 6,
		jeu: ({t}) => {
			const ret = lis(k01(t, T_TURN, T_TURN + 0.45)), h = lis(k01(t, T_TURN + 0.5, T_TURN + 1.1));
			return <>
				<Ac nom="Papi" t={t} {...PAPI_HIVER} pos={T_PAPI_D} lacet={90} a={MAINS} expr="surpris" parties={VIF.tete} />
				<Ac nom="Mamie" t={t} {...MAMIE} pos={T_MAMIE} lacet={0} a={{brasD: mixA(REST_B, [60, -34, 100, 0, 0], h), brasG: mixA(REST_B, [60, 34, 100, 0, 0], h)}} expr="sourire" />
				<Ac nom="Maman" t={t} {...MAMAN_LUTIN} pos={[MAMAN_FIN[0], 0, MAMAN_FIN[2] - 0.15 * h]} lacet={mx(90, 180, ret)}
					a={{brasD: mixA([10, 38, 96, 0, 0], [70, -30, 80, 0, 0], h), brasG: mixA([10, 38, 96, 0, 0], [70, 30, 80, 0, 0], h)}} expr="sourire" />
			</>;
		}},
];
/** Paquets entassés dans le traîneau (repère du traîneau). */
const TR_ITEMS = (() => {
	const r = alea(909), items: Paq[] = [];
	for (let i = 0; i < 46; i++) {
		const z = -5.8 + r() * 10.6, x = (r() - 0.5) * 6.4, y0 = 1.45 + Math.floor(r() * 3) * 1.1 + (z < -1 ? 0.9 : 0), w = 1.3 + r() * 0.8, hh = 1.0 + r() * 0.6, d = 1.2 + r() * 0.7;
		items.push({...papierAlea(r, 0), p: [x, y0 + hh / 2, z] as V3, q: new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.2, r() * 3, (r() - 0.5) * 0.2)), s: [w, hh, d] as V3});
	}
	return items;
})();
function MontagneTraineau() {
	const mat = React.useMemo(() => matPapier("lutins-tr"), []);
	return <Paquets items={TR_ITEMS} mat={mat} />;
}

// ---------------------------------------------------------------- scène
const Lieu: React.FC<{p: Plan; t: number; props: Record<string, unknown>}> = ({p, t, props}) => {
	if (p.lieu === "place") return <PlaceLutins t={t} {...(props as object)} />;
	if (p.lieu === "atelier") return <AtelierLutins t={t} {...(props as object)} />;
	if (p.lieu === "bureau") return <BureauPN t={t} {...(props as object)} />;
	return <SalonLeo t={t} {...(props as object)} />;
};
const planDe = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_NOIR);
	const i = planDe(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_NOIR + 0.5, d = t - p.t, k = d / (fin - p.t);
	const O = LUTINS[p.lieu].O, w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const dx = p.dx ?? 0, pv0 = p.cam ? p.cam(t) : p.vue, sh = (q?: V3): V3 | undefined => q ? [q[0] + dx, q[1], q[2]] : undefined;
	const pv: Vue = {...pv0, de: sh(pv0.de)!, vers: sh(pv0.vers)!, a: sh(pv0.a), aVers: sh(pv0.aVers)};
	const vue: Vue4 = {de: w(ad(pv.de, od)), vers: w(ad(pv.vers, ov)), a: pv.a ? w(ad(pv.a, od)) : undefined, aVers: pv.aVers ? w(ad(pv.aVers, ov)) : undefined, fov: pv.fov, flou: pv.flou, penche: pv.penche};
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(sh(p.sujet)!) : cam;
	const ecl = {...ECL_LUTINS[p.lum], ...(p.ecl ?? {})};
	const ctx = {t, d, k, dur: fin - p.t};
	const props = p.lp ? p.lp(ctx) : {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={pv.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			<Lieu p={p} t={t} props={props} />
			{pret && <group position={[dx, 0, 0]}><HumeurCtx.Provider value="attentif">{p.jeu(ctx)}</HumeurCtx.Provider></group>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [
	[["un", "mètre", "quarante-neuf"], "1,49 m"], [["Huit", "euros"], "8 €"], [["dix", "ans"], "10 ans"], [["Un", "million"], "1 000 000"], [["vingt-quatre"], "24"],
];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot.toLowerCase() === x.toLowerCase()));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/\d|€/, "#ffd93b"], [/mamie|Noël|genoux|million|Pouf|mars|quarante/i, "#ffd93b"], [/maire/i, "#ff9a8a"], [/papi/i, "#9ad0ff"], [/Biscotte/i, "#e8b878"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const pi = planDe(t);
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
// ---------------------------------------------------------------- cartons jaunes (haut de l'image)
type Carton = {t0: number; t1: number; l: string[]; y: number; fs: number; c?: string};
const CARTONS: Carton[] = [
	{t0: M(2, "Mamie") + 0.05, t1: L(3) - 0.05, l: ["LE PÈRE NOËL", "= MAMIE"], y: 250, fs: 112},
	{t0: M(3, "centimètre") - 0.5, t1: L(4) - 0.05, l: ["−1 CM"], y: 250, fs: 190},
	...ANS.map((an, i): Carton => ({t0: T_MONTAGE0 + i * DT_AN, t1: T_MONTAGE0 + (i + 1) * DT_AN + (i === ANS.length - 1 ? 0.15 : 0), l: [String(an)], y: 300, fs: 250})),
	{t0: M(10, "million") - 0.05, t1: L(11) - 0.05, l: ["1 000 000"], y: 250, fs: 150},
	{t0: L(14) + 0.35, t1: T_POUF15, l: ["1,49"], y: 330, fs: 250},
	{t0: M(19, "Huit") - 0.05, t1: L(20) - 0.05, l: ["8 €"], y: 250, fs: 250},
];
const Cartons: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	return <>{CARTONS.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => {
		const s = interpolate(spring({frame: Math.round((t - c.t0) * 30), fps: 30, config: {damping: 10, stiffness: 240, mass: 0.6}}), [0, 1], [0.55, 1]);
		return <AbsoluteFill key={i} style={{justifyContent: "flex-start", alignItems: "center", paddingTop: c.y}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: c.fs, lineHeight: 1.02, color: c.c ?? "#ffd93b", WebkitTextStroke: `${Math.round(c.fs / 6.5)}px #0d0d10`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1020, whiteSpace: "nowrap"}}>
				{c.l.map((x, j) => <div key={j}>{x}</div>)}
			</div>
		</AbsoluteFill>;
	})}</>;
};
/** Noir sec après la dernière phrase. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
/** Flash de souvenir : vignette brune + éclair blanc au début. */
const Souvenir: React.FC<{t: number}> = ({t}) => {
	const i = planDe(t), p = PLANS[i];
	if (!p.souv) return null;
	const f = Math.max(0, 1 - (t - p.t) / 0.22);
	return <>
		<AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 46%, rgba(255,226,180,0) 38%, rgba(70,40,10,0.62) 100%)", mixBlendMode: "multiply"}} />
		<AbsoluteFill style={{backgroundColor: "#fff", opacity: 0.85 * f}} />
	</>;
};
const rendu = (t: number) => {
	const sv = !!PLANS[planDe(Math.min(t, T_NOIR))].souv;
	return (<>
		<div style={{position: "absolute", inset: 0, filter: sv ? "sepia(0.7) saturate(0.7) contrast(0.92) brightness(1.04)" : undefined}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene t={t} />
			</ThreeCanvas>
		</div>
		<Souvenir t={t} />
	</>);
};
const CartonFinP2: React.FC<{fond: string}> = ({fond}) => {
	const f = useCurrentFrame();
	const pop = (d: number) => spring({frame: f - d, fps: 30, config: {damping: 11, stiffness: 240, mass: 0.6}});
	const a = pop(3), b = pop(14);
	const trait = {fontFamily: "Outfit", fontWeight: 900, lineHeight: 1.04, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center"} as const;
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<div style={{position: "absolute", inset: 0, backgroundImage: `url(${staticFile(fond)})`, backgroundSize: "cover", backgroundPosition: "center", transform: `scale(${interpolate(f, [0, DUREE_CARTON_P2], [1, 1.06])})`, filter: "brightness(0.74)"}} />
		<AbsoluteFill style={{background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 60%)"}} />
		<AbsoluteFill style={{alignItems: "center", justifyContent: "flex-start", paddingTop: 200, gap: 30}}>
			<div style={{...trait, fontSize: 110, color: "#ffffff", opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})`}}>FIN</div>
			<div style={{...trait, fontSize: 84, color: "#ffd93b", maxWidth: 1040, whiteSpace: "nowrap", opacity: Math.min(1, b * 1.5), transform: `translateY(${interpolate(b, [0, 1], [40, 0])}px)`}}>Et toi, tu fais combien ?<br />Tu serais lutin ?</div>
		</AbsoluteFill>
		<AbsoluteFill style={{backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], {extrapolateRight: "clamp"})}} />
	</AbsoluteFill>);
};
export const LutinsP2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Cartons f={f} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_P2}>
				<CartonFinP2 fond={`ep/${SLUG}/fond-carton.jpg`} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` s ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_LUTINS_P2 = PLANS.length * 3;
export const PLANS_LUTINS_P2 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureLutinsP2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean}> = ({pos, liste, pas, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, T_NOIR); i = planDe(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_NOIR + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_NOIR + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><Cartons f={Math.round(t * 30)} /><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
void Sa; void BUR_Y; void ATC; void BarbeCollee; void lineaire; void PAPI_LUTIN_PN; void BOULANGER; void figurantLutin; void MAMIE_LUTIN; void MAIRE_PN;
