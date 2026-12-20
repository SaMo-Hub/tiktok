// « La montagne de cadeaux » partie 2 — la fin (v04-montagne-p2, chaîne ville-absurde, 18/12/2026) : épisode t4 complet, 9:16, ~72 s + carton de fin.
// Plan de fabrication : episodes/v04-montagne-p2/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json).
// Même structure que Montagne.tsx (partie 1, qu'on ne modifie pas : les assistants sont recopiés) : un plan = {n, t (début, s), vue (repère
// LOCAL du lieu), lum (préréglage ECL_MONT), lieu, jeu}. Relecture : RelectureMontagneP2. Seul Léo parle (voix off).
// Nouveautés : couvercle d'or réécrit à chaque image (texte qui apparaît, clignote, se reforme, se raye), flash souvenir (papi enfant et
// Estelle), nuée de cadeaux, planchas qui s'envolent, salon, hangar enrubanné, banc, chambre.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {Angles4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MONT, LieuMontagne, MONT, Pelleteuse, PropsMontagne, hautMont} from "./LieuMontagne";
import {CHAMBRE, CUISINE, Cuisine, Kevin, Murs, Piece, TUNNEL, ptTunnel, repereTunnel} from "./MontagneDedans";
import {NOEUD, PAPIER_U, Paq, PaquetSeul, Paquets, papierAlea} from "./PaquetsCadeaux";
import {LEO_HIVER, MAIRE_HIVER, figurantHiver, papiHiver} from "./TroupeHiver";
import {Barbe, MoustacheGuidon} from "./AccessoiresVille";
import {Bonnet} from "./AccessoiresHiver";
import {Point, boite} from "./Archi4";
import {alea} from "./Tex4";
import {matLumi, matUni} from "./Mat4";
import {pose} from "./Poses4";
import mots from "../../episodes/v04-montagne-p2/mots.json";
import lignesVoix from "../../episodes/v04-montagne-p2/lignes.json";

const SLUG = "v04-montagne-p2";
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
const T_NOIR = LG[22].fin + 0.22;
const FIN = T_NOIR + 0.45;
const DUREE_CARTON = 105;
export const DUREE_MONTAGNE_P2 = Math.round((FIN + DUREE_CARTON / 30) * 30) / 30;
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
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; parle?: number};
const HumeurCtx = React.createContext<Humeur>("calme");
const humeurDe = (t: number): Humeur => t < L(8) ? "tendu" : t < L(13) ? "attentif" : t < L(16) ? "joyeux" : t < L(19) ? "calme" : "las";
/** Un personnage vivant (couche vivante partout, vif ≥ 1,3). Seul Léo parle, en voix off : aucune bouche ne bouge sauf `parle` donné. */
const Ac: React.FC<AcP> = ({vif, humeur, parties, parle, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={parle ?? 0} />;
};
const REST_B = [8, 8, 14, 0, 4];
const MAINS: Angles4 = {brasD: REST_B as Angles4["brasD"], brasG: REST_B as Angles4["brasG"]};
type Br = Angles4["brasG"];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
/** Sursaut (ressort) : buste en arrière, bras qui se lèvent, tête rejetée. */
const sursaut = (t: number, t0: number, force = 1, bras = true): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], ...(bras ? {brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)} : {})};
};
/** Tête qui se lève vers le plafond. */
const leve = (t: number, t0: number, fo = 1): Angles4 => {const e = imp(t, t0, 3.4, 0.4) * fo; return {cou: [-26 * e, 6 * e, 0], taille: [-3 * e, 0, 0]};};
/** Marche avec pose « marcher » (bras légers). */
const marche = (t: number, v = 1.1, bras: Br = REST_B as Br): Angles4 => {const a = pose("marcher", t, {vitesse: v}); return {...a, brasD: bras, brasG: bras};};
/** Bouche qui crie : ouverte par à-coups entre `t0` et `t1`. */
const cri = (t: number, t0: number, t1: number) => (t > t0 && t < t1 ? 0.62 + 0.3 * Math.abs(sin((t - t0) * 17)) : 0);

// ---------------------------------------------------------------- repères de la cavité (copie de Montagne.tsx)
const CAVL = TUNNEL.cavite, BOITE: V3 = [CAVL[0], CAVL[1] + TUNNEL.socle, CAVL[2]];
const R1 = repereTunnel(1);
const HD = new THREE.Vector3(R1.dir.x, 0, R1.dir.z).normalize(), RD = new THREE.Vector3(R1.droite.x, 0, R1.droite.z).normalize();
const LH = (Math.atan2(HD.x, HD.z) * 180) / Math.PI;
const cv = (f: number, r: number, y = 0): V3 => [BOITE[0] + HD.x * f + RD.x * r, BOITE[1] + y, BOITE[2] + HD.z * f + RD.z * r];
const solC = (f: number, r: number): V3 => cv(f, r, -TUNNEL.socle + 0.25);
const RYB = Math.atan2(R1.dir.x, R1.dir.z) + Math.PI;
/** Point du couvercle (toile 1700 × 1200) → lieu, à `h` au-dessus du couvercle. */
const couv = (cx: number, cy: number, h = 0): V3 => {
	const x = (cx / 1700 - 0.5) * 1.62, z = (cy / 1200 - 0.5) * 1.14, c = Math.cos(RYB), s = Math.sin(RYB);
	return [BOITE[0] + x * c + z * s, BOITE[1] + 0.9 + h, BOITE[2] - x * s + z * c];
};
/** Caméra au-dessus du couvercle : vise (cx, cy), recule de `dy` px côté lecteur, à `h` ; `a` = fin du travelling. */
const lid = (cx: number, cy: number, o: {dy?: number; h?: number; fov?: number; flou?: number; cx2?: number; cy2?: number; h2?: number} = {}): Vue => {
	const dy = o.dy ?? 800, h = o.h ?? 2.8, cx2 = o.cx2 ?? cx, cy2 = o.cy2 ?? cy, h2 = o.h2 ?? h;
	return {de: couv(cx, cy + dy, h), vers: couv(cx, cy, 0), a: couv(cx2, cy2 + dy, h2), aVers: couv(cx2, cy2, 0), fov: o.fov ?? 36, flou: o.flou ?? 2};
};
const PAIR = {f: 1.5, lev: 56, cou: 30, tors: 0};
const BD = (): Br => [PAIR.lev, 6, PAIR.cou, PAIR.tors, 0] as unknown as Br;
const LEO_C = (r = 0): V3 => solC(-2.2, r), MAIRE_C = (r = 0): V3 => solC(2.2, r);
const LP = solC(-2.2, 0.3), PP = solC(-2.6, -2.1);
const FACE_CAV = {c: "#ffe2b0", i: 3.2, az: 0, el: 8};
const ECL_GP: Partial<Eclairage4Props> = {face: FACE_CAV};

// ---------------------------------------------------------------- les temps forts
const T_ECRIT = M(2, "apparue");                      // la phrase dorée commence à s'écrire
const T_FAIT = M(3, "fait");
const SECOUSSES = [M(5, "secoué") + 0.08, M(5, "infinité") - 0.02, M(5, "trois") + 0.15, M(5, "Trois") - 0.02, M(5, "répondu") + 0.1];
const T_REFORME = M(6, "lettres") - 0.2, T_REFORME_FIN = M(6, "une") + 0.3;
const T_BARRE = M(12, "effacé") - 0.55;
const T_OUVRE = L(13) + 0.05;                        // la boîte s'ouvre
const T_VOL = M(13, "montagne") - 0.1;               // la montagne décolle
const T_VOLER = T_VOL + 0.3;

// ---------------------------------------------------------------- le couvercle d'or, réécrit à chaque image
type EtatCouv = {uns: number; deja: number; eclat: number; gr: number; lu: number; barre: number; etoile: number};
const etatCouv = (t: number): EtatCouv => {
	const eclat = Math.min(1.4, SECOUSSES.reduce((s, c) => s + (t > c ? Math.exp(-(t - c) * 6) : 0), 0) + (t > T_FAIT ? 0.9 * Math.exp(-(t - T_FAIT) * 4) : 0) + (t > T_ECRIT + 0.5 && t < T_FAIT ? 0.2 * (1 + sin(t * 24)) : 0));
	return {
		uns: 1 - lis(k01(t, M(2, "Et") - 0.1, M(2, "Et") + 0.35)),
		deja: lis(k01(t, T_ECRIT, T_FAIT + 0.05)),
		eclat,
		gr: lis(k01(t, T_REFORME, T_REFORME_FIN)),
		lu: k01(t, L(7) + 0.05, L(7) + 2.7),
		barre: lis(k01(t, T_BARRE, T_BARRE + 2.7)) * 6,
		etoile: lis(k01(t, M(9, "étoile") - 0.2, M(9, "étoile") + 0.6)),
	};
};
const OR = "#f2c75a", ORF = "#b88a2a";
const LIGNES: [string, string, string][] = [
	["1937", "« Plus de cadeaux. »", "Lucien"], ["1951", "« Plus de cadeaux. »", "Marcelle"], ["1966", "« Plus de cadeaux. »", "Gaston"],
	["1988", "« Encore plus de cadeaux. »", "Josiane"], ["2003", "« Encore plus de cadeaux. »", "Didier"], ["2019", "« Une infinité de cadeaux. »", "Le Maire"],
];
const etoileMain = (g: CanvasRenderingContext2D, x: number, y: number, R: number) => {
	g.beginPath();
	for (let i = 0; i <= 5; i++) {const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5, j = i % 2 ? 1.06 : 0.96; i ? g.lineTo(x + Math.cos(a) * R * j, y + Math.sin(a) * R * j) : g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R);}
	g.stroke();
};
const PH1 = "« Que chacun reçoive un seul cadeau.", PH2 = "Celui dont il a vraiment besoin. »";
const Y0 = 240, PAS = 104, Y_NOUV = Y0 + 7 * PAS + 40;
/** Dessine le couvercle dans `g` (1700 × 1200) ; `encre` = carte d'émission (fond noir, seulement ce qui brille). */
const dessineCouvercle = (g: CanvasRenderingContext2D, E: EtatCouv, encre: boolean) => {
	const r = alea(1924);
	g.fillStyle = encre ? "#000000" : "#14122a"; g.fillRect(0, 0, 1700, 1200);
	if (!encre) for (let i = 0; i < 6000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "120,110,200" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 1700, r() * 1200, 2, 2);}
	g.strokeStyle = OR; g.lineWidth = 10; g.strokeRect(34, 34, 1632, 1132); g.lineWidth = 3; g.strokeRect(58, 58, 1584, 1084);
	for (const [x, y] of [[58, 58], [1642, 58], [58, 1142], [1642, 1142]]) {g.fillStyle = OR; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();}
	g.textBaseline = "middle"; g.fillStyle = OR; g.textAlign = "center";
	g.font = 'italic 64px "Snell Roundhand", "Bradley Hand", cursive'; g.fillText("Les vœux", 850, 128);
	g.strokeStyle = OR; g.lineWidth = 3; g.beginPath(); g.moveTo(560, 168); g.lineTo(1140, 168); g.stroke();
	g.textAlign = "left";
	// 1924 : la ligne grattée (hachures qui s'effacent) puis le vœu qui se reforme lettre par lettre
	g.fillStyle = OR; g.font = '700 62px "Baskerville", Georgia, serif'; g.fillText("1924", 120, Y0);
	const hach = 1 - lis(k01(E.gr, 0, 0.3));
	if (hach > 0.01) {
		g.save(); g.globalAlpha = 0.6 * hach; g.fillStyle = OR; g.font = 'italic 600 56px "Baskerville", Georgia, serif'; g.fillText("« Que personne ne soit… »", 320, Y0); g.restore();
		g.save(); g.globalAlpha = hach;
		g.strokeStyle = encre ? "#000000" : "#14122a"; g.lineWidth = 9; g.beginPath();
		for (let x = 312; x < 1010; x += 14) {g.lineTo(x, Y0 - 22 + ((x / 14) % 2) * 44 + (alea(x)() - 0.5) * 8);} g.stroke();
		g.strokeStyle = ORF; g.lineWidth = 3; g.beginPath(); for (let x = 312; x < 1010; x += 22) {g.moveTo(x, Y0 + 26); g.lineTo(x + 30, Y0 - 26);} g.stroke();
		g.restore();
	}
	const prog = k01(E.gr, 0.12, 1), n1 = PH1.length, n2 = PH2.length, nTot = n1 + n2, nVis = prog * nTot;
	if (prog > 0) {
		g.save(); g.fillStyle = "#ffe9a0"; g.shadowColor = "#ffd060"; g.shadowBlur = 16 + 18 * E.eclat; g.font = 'italic 600 42px "Baskerville", Georgia, serif';
		g.fillText(PH1.slice(0, Math.min(n1, Math.floor(nVis))), 312, Y0 - 24);
		if (nVis > n1) g.fillText(PH2.slice(0, Math.floor(nVis - n1)), 312, Y0 + 28);
		g.restore();
		if (E.lu > 0 && E.gr >= 1) { // le vœu relu : la lumière suit la voix
			g.save(); g.beginPath(); g.rect(300, Y0 - 60, 24 + 760 * E.lu, 120); g.clip(); g.fillStyle = "#fffbe0"; g.shadowColor = "#fff0a0"; g.shadowBlur = 24; g.font = 'italic 600 42px "Baskerville", Georgia, serif';
			g.fillText(PH1, 312, Y0 - 24); g.fillText(PH2, 312, Y0 + 28); g.restore();
		}
	}
	g.strokeStyle = OR; g.lineWidth = 5; etoileMain(g, 1110, Y0, 26);
	if (E.etoile > 0 && E.gr >= 1) {
		const gr = g.createRadialGradient(1110, Y0, 6, 1110, Y0, 150); gr.addColorStop(0, `rgba(255,236,150,${0.85 * E.etoile})`); gr.addColorStop(1, "rgba(255,200,80,0)");
		g.fillStyle = gr; g.fillRect(940, Y0 - 170, 340, 340); g.strokeStyle = "#fffbe0"; g.lineWidth = 7; etoileMain(g, 1110, Y0, 28);
	}
	// les autres vœux (rayés un à un)
	LIGNES.forEach(([an, voeu, sig], i) => {
		const y = Y0 + (i + 1) * PAS, maire = sig === "Le Maire", s = cl(E.barre - i, 0, 1);
		g.save(); g.globalAlpha = 1 - 0.55 * s;
		g.fillStyle = OR; g.font = '700 62px "Baskerville", Georgia, serif'; g.fillText(an, 120, y);
		g.font = 'italic 600 56px "Baskerville", Georgia, serif'; g.fillText(voeu, 320, y);
		g.font = `${maire ? 74 : 54}px "Snell Roundhand", "Bradley Hand", cursive`; g.fillText(sig, maire ? 1250 : 1330, y + 6);
		if (maire) {g.strokeStyle = OR; g.lineWidth = 4; g.beginPath(); g.moveTo(1240, y + 40); g.bezierCurveTo(1350, y + 70, 1500, y + 10, 1610, y + 44); g.stroke();}
		g.restore();
		if (s > 0) { // trait de rature, tracé de gauche à droite
			g.save(); g.strokeStyle = encre ? "#000000" : "#fff3c8"; g.lineWidth = encre ? 22 : 9; g.lineCap = "round";
			const x1 = 110 + s * 1480; g.beginPath(); g.moveTo(110, y + 4); g.lineTo(x1, y - 6 + 8 * sin(i * 3)); g.stroke();
			if (!encre) {g.strokeStyle = "#c8202a"; g.lineWidth = 5; g.beginPath(); g.moveTo(110, y + 4); g.lineTo(x1, y - 6 + 8 * sin(i * 3)); g.stroke();}
			g.restore();
		}
	});
	// la ligne de la partie 1 qui s'éteint, et la nouvelle phrase
	g.textAlign = "center";
	if (E.uns > 0.01) {
		g.save(); g.globalAlpha = E.uns * (E.uns < 0.99 ? 0.6 + 0.4 * sin(E.uns * 60) : 1); g.fillStyle = "#fff0b8"; g.shadowColor = "#ffd060"; g.shadowBlur = 30;
		g.font = 'italic 700 66px "Baskerville", Georgia, serif'; g.fillText("« Un seul vœu. Celui qui parle en premier. »", 850, Y_NOUV); g.restore();
	}
	if (E.deja > 0.01) {
		const txt = "« Ce vœu a déjà été fait. »", n = Math.floor(E.deja * txt.length + 0.999);
		g.save(); g.font = 'italic 700 92px "Baskerville", Georgia, serif'; g.fillStyle = E.eclat > 0.5 ? "#ffffff" : "#fff0b8"; g.shadowColor = "#ffd060"; g.shadowBlur = 30 + 60 * E.eclat;
		g.textAlign = "left"; const w = g.measureText(txt).width; g.fillText(txt.slice(0, n), 850 - w / 2, Y_NOUV + 6); g.restore();
	}
};
const GEO_CORPS = new RoundedBoxGeometry(1.6, 0.72, 1.1, 2, 0.06), GEO_COUV = new RoundedBoxGeometry(1.72, 0.14, 1.22, 2, 0.05);
/** La boîte dorée de la partie 2 : couvercle redessiné à l'image (`etat`), secouée (`sec` = [dx, dz, roulis]), qui s'ouvre (`ouv` 0…1). */
const BoiteP2: React.FC<{etat: EtatCouv; lueur: number; sec?: [number, number, number]; ouv?: number}> = ({etat, lueur, sec = [0, 0, 0], ouv = 0}) => {
	const cv2 = React.useMemo(() => {
		const mk = () => {const c = document.createElement("canvas"); c.width = 1700; c.height = 1200; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return {c, g: c.getContext("2d")!, tex};};
		return {base: mk(), enc: mk()};
	}, []);
	dessineCouvercle(cv2.base.g, etat, false); cv2.base.tex.needsUpdate = true;
	dessineCouvercle(cv2.enc.g, etat, true); cv2.enc.tex.needsUpdate = true;
	const flanc = React.useMemo(() => {
		const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!, r = alea(4);
		g.fillStyle = "#e2b443"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#9a6e1e"; g.lineWidth = 6; g.strokeRect(16, 16, 480, 224);
		g.lineWidth = 4; for (let x = 40; x < 480; x += 72) {g.beginPath(); g.arc(x + 36, 128, 28, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 128); g.bezierCurveTo(x + 20, 80, x + 52, 176, x + 72, 128); g.stroke();}
		for (let i = 0; i < 2000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,250,220" : "90,60,10"},0.08)`; g.fillRect(r() * 512, r() * 256, 2, 2);}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	const L2 = lueur + 1.2 * etat.eclat + 2.5 * ouv;
	const lev = rad(112) * lis(ouv);
	return (<group position={[BOITE[0] + sec[0], BOITE[1], BOITE[2] + sec[1]]} rotation={[0, RYB, sec[2]]}>
		<mesh geometry={GEO_CORPS} position={[0, 0.36, 0]} castShadow receiveShadow><meshStandardMaterial map={flanc} roughness={0.3} metalness={0.35} emissive="#ffb040" emissiveIntensity={0.08 * L2} /></mesh>
		<mesh position={[0, 0.735, 0]}><boxGeometry args={[1.62, 0.03, 1.12]} /><meshBasicMaterial color={new THREE.Color("#ffd878").multiplyScalar(1 + 1.6 * L2)} toneMapped={false} /></mesh>
		<group position={[0, 0.82, -0.61]} rotation={[-lev, 0, 0]}>
			<group position={[0, 0, 0.61]}>
				<mesh geometry={GEO_COUV} material={matUni("#e2b443", 0.3, 0.35)} castShadow />
				<mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.62, 1.14]} /><meshStandardMaterial map={cv2.base.tex} emissiveMap={cv2.enc.tex} emissive="#ffffff" emissiveIntensity={0.35 + 0.45 * L2} roughness={0.45} metalness={0} /></mesh>
				{[[-0.82, -0.57], [0.82, -0.57], [-0.82, 0.57], [0.82, 0.57]].map(([x, z], i) => <mesh key={i} material={matUni("#c8202a", 0.2, 0.2, 0.2)} position={[x, 0, z]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
			</group>
		</group>
		{ouv > 0.02 && <mesh position={[0, 4.2 * ouv + 0.8, 0]}><cylinderGeometry args={[0.5 + 1.2 * ouv, 0.3, 8.4 * ouv + 0.1, 20, 1, true]} /><meshBasicMaterial color={new THREE.Color("#fff4cc").multiplyScalar(1.6)} transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>}
		{lueur > 0 && <><Point p={[0, 3.2, 0.6]} c="#ffc860" i={14 * L2} portee={16} /><Point p={[0, 0.5, 1.6]} c="#ffb850" i={3 * L2} portee={6} /></>}
	</group>);
};

// ---------------------------------------------------------------- tenues
const PAPI_TUN = papiHiver(1, 60), PAPI_VILLE = papiHiver(1, 0);
/** Papi tête nue (le bonnet à la main) : même barbe, ni bonnet ni lampe. */
const PAPI_NU: Tenue4 = {...papiHiver(0, 0), extraTete: React.createElement(Barbe, {c: "#f4f1ea"})};
const MAIRE_PALE = (k: number): Tenue4 => ({...MAIRE_HIVER, peau: "#" + new THREE.Color("#eebc98").lerp(new THREE.Color("#f6f0ea"), k).getHexString()});
const MAMAN: Tenue4 = figurantHiver(8, {genre: "fille", bonnet: false});
/** Toque du boulanger (+ la farine sur le nez quand `farine`). */
const Toque: React.FC<{farine?: boolean}> = ({farine}) => <group>
	<group position={[0, 0.5, -0.02]}>
		<mesh material={matUni("#f6f2ea", 0.9)} position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.52, 0.5, 0.5, 18]} /></mesh>
		<mesh material={matUni("#f6f2ea", 0.9)} position={[0, 0.55, 0]} scale={[1.05, 0.7, 1.05]} castShadow><sphereGeometry args={[0.55, 16, 10]} /></mesh>
	</group>
	{farine && <>
		<mesh material={matUni("#fbfaf6", 0.95)} position={[0.06, -0.06, 0.68]} scale={[1, 0.8, 0.35]}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
		<mesh material={matUni("#fbfaf6", 0.95)} position={[-0.3, -0.12, 0.62]} scale={[1, 0.7, 0.3]}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
		<mesh material={matUni("#fbfaf6", 0.95)} position={[0.28, -0.2, 0.6]} scale={[1, 0.7, 0.3]}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
	</>}
</group>;
const BOULANGER = (farine = false): Tenue4 => ({...figurantHiver(41, {bonnet: false}), extraTete: <Toque farine={farine} />});
/** Pull XXXL de Léo (repère du buste), copie de la partie 1. */
const PullXXXL: React.FC = () => <group>
	<mesh material={matUni("#d7d2c4", 0.95)} position={[0, -0.2, 0]} castShadow><boxGeometry args={[3.5, 3.1, 2.0]} /></mesh>
	<mesh material={matUni("#8a2a3a", 0.9)} position={[0, 1.55, 0]}><boxGeometry args={[3.55, 0.28, 2.05]} /></mesh>
	{[-1, 1].map((k) => <mesh key={k} material={matUni("#d7d2c4", 0.95)} position={[k * 2.15, -0.9, 0.35]} rotation={[0, 0, k * -0.12]} castShadow><boxGeometry args={[1.0, 2.9, 1.1]} /></mesh>)}
</group>;
const LEO_PULL: Tenue4 = {...LEO_HIVER, extraBuste: <PullXXXL />};
/** Papi à huit ans : même peau, mêmes yeux (tête de papi), cheveux bruns, petit duffle rouille, bonnet rouge. */
const PAPI_ENFANT: Tenue4 = {...LEO_HIVER, visageImage: "tete-papi-1", visageYeuxY: -0.0728, peau: "#e2b48c", iris: "#a8b8e8", cheveux: "#7a5a3a", coiffure: "court", taille: 0.74,
	habit: {type: "mesure", modele: "leoManteau", c1: "#9a4a2a"}, echarpe: "#e8dcc0", extraBuste: undefined, extraTete: <Bonnet c="#b8302a" pompon="#f4efe4" r={0.74} />};
const EtoileBrodee: React.FC = () => {
	const geo = React.useMemo(() => {const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) {const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.2 : 0.46; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);} sh.closePath(); return new THREE.ShapeGeometry(sh);}, []);
	return <mesh geometry={geo} position={[-0.8, 0.9, 1.04]}><meshBasicMaterial color={new THREE.Color("#ffd24a").multiplyScalar(1.3)} toneMapped={false} /></mesh>;
};
/** Estelle : vieille dame au long manteau prune, chignon gris, une petite étoile d'or brodée sur la poitrine. */
const ESTELLE: Tenue4 = {...figurantHiver(23, {genre: "fille", bonnet: false}), coiffure: "chignon", cheveux: "#d4d6de", cheveux2: "#eceef6", peau: "#f1cfb4", taille: 0.97,
	habit: {type: "mesure", modele: "papiManteau", c1: "#6a3f6e"}, jupe: "#6a3f6e", jupeModele: "papiManteau", jupeLong: 0.9, echarpe: "#d8c8a8", extraBuste: <EtoileBrodee />};

// ---------------------------------------------------------------- nuée de cadeaux
const SUD_PLACE = [[-34, 150], [-17, 152], [17, 152], [34, 150], [-40, 88], [40, 92], [-60, 150], [60, 140], [0, 175], [-25, 175], [25, 175], [45, 168], [-48, 168]] as [number, number][];
/** Une nuée : `n` paquets partis du relief de la montagne en `t0`, qui montent en spirale puis se dispersent ; `cible(i)` = où se pose le paquet i. */
type OptNuee = {depart?: (r: () => number) => V3; haut?: number; cible?: (i: number, r: () => number) => V3; duree?: number};
const nuee = (t: number, n: number, t0: number, graine: number, o: OptNuee = {}): Paq[] => {
	const r = alea(graine), out: Paq[] = [], duree = o.duree ?? 3.4;
	for (let i = 0; i < n; i++) {
		const d: V3 = o.depart ? o.depart(r) : (() => {const a = r() * 6.283, rr = 64 * Math.sqrt(r()), x = Math.sin(a) * rr, z = 12 + Math.cos(a) * rr * 0.9; return [x, hautMont(x, z) + 0.5, z] as V3;})();
		const tg: V3 = o.cible ? o.cible(i, r) : (() => {
			if (i < SUD_PLACE.length) {const h = SUD_PLACE[i]; return [h[0] + (r() - 0.5) * 4, 26 + r() * 1.5, h[1] + (r() - 0.5) * 3] as V3;}
			const a = r() * 6.283, dd = 170 + r() * 200; return [Math.sin(a) * dd, 28 + r() * 60, Math.cos(a) * dd] as V3;})();
		const dl = r() * 1.2, ap: V3 = [d[0] * 0.9 + (r() - 0.5) * 50, (o.haut ?? 60) + r() * 40, d[2] * 0.9 + (r() - 0.5) * 50], pa = papierAlea(r, 0);
		const sz = (0.9 + r() * 1.7) * (i < SUD_PLACE.length ? 1.5 : 1), s: V3 = [sz * (0.8 + r() * 0.5), sz * (0.6 + r() * 0.5), sz * (0.8 + r() * 0.5)];
		const u = (t - t0 - dl) / duree, sp = r() * 6;
		let p: V3;
		if (u < 0) p = d;
		else if (u < 0.45) {const k = lis(u / 0.45); p = [mx(d[0], ap[0], k) + 6 * Math.sin(k * 6 + sp), mx(d[1], ap[1], 1 - (1 - k) * (1 - k)), mx(d[2], ap[2], k) + 6 * Math.cos(k * 6 + sp)];}
		else {const k = lis(Math.min(1, (u - 0.45) / 0.55)); p = [mx(ap[0], tg[0], k) + 2 * Math.sin(u * 9 + sp), mx(ap[1], tg[1], k) + 1.6 * Math.sin(u * 7 + sp), mx(ap[2], tg[2], k)];}
		const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.max(0, u) * (2 + r() * 3) + sp, Math.max(0, u) * 4, sp));
		out.push({...pa, p, q, s});
	}
	return out;
};
const Nuee: React.FC<{t: number; n: number; t0: number; graine: number; o?: OptNuee}> = ({t, n, t0, graine, o}) => {
	const items = nuee(t, n, t0, graine, o);
	return <Paquets items={items} ombre={false} />;
};
/** Paquets qui décollent de la cavité par le trou du plafond (autour de la boîte). */
const PaquetsEnvol: React.FC<{t: number; t0: number}> = ({t, t0}) => {
	const items = React.useMemo(() => {const r = alea(4242); return Array.from({length: 46}, () => {const a = r() * 6.283, d = 1.8 + r() * 6.2, pa = papierAlea(r, 0.2); return {a, d, dl: r() * 0.9, v: 5 + r() * 9, pa, s: 0.8 + r() * 1.4, sp: r() * 5};});}, []);
	const arr: Paq[] = items.map((it) => {
		const u = Math.max(0, t - t0 - it.dl), y = 0.4 + it.v * u * u * 0.9 + 1.2 * u, c = Math.cos(it.a + u * 0.4), s = Math.sin(it.a + u * 0.4);
		return {...it.pa, p: [CAVL[0] + c * it.d * (1 - 0.3 * Math.min(1, u)), CAVL[1] + y, CAVL[2] + s * it.d * (1 - 0.3 * Math.min(1, u))] as V3, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(u * 2 + it.sp, u * 1.5, u)), s: [it.s, it.s * 0.7, it.s] as V3};
	});
	return <Paquets items={arr} ombre={false} />;
};

// ---------------------------------------------------------------- les planchas de maman qui s'envolent par la fenêtre (cuisine vidée)
const FEN: V3 = [2, 5.6, -6.9];
const PLANCHAS = (() => {
	const out: {p: V3; ry: number; c: string; dl: number}[] = [], r = alea(47), C = ["#1a1a1e", "#1a1a1e", "#b8242c", "#1a1a1e"];
	let k = 0;
	const pile = (x: number, y: number, z: number, n: number, ry: number) => {for (let i = 0; i < n; i++) out.push({p: [x + (r() - 0.5) * 0.2, y + i * 0.62, z + (r() - 0.5) * 0.2], ry: ry + (r() - 0.5) * 0.25, c: C[k++ % 4], dl: 0});};
	for (let x = -8; x <= 7; x += 3) pile(x, 3.5, -5.6, 3, 0);
	for (let z = -3; z <= 4; z += 2.4) pile(8.4, 3.5, z, 3, Math.PI / 2);
	for (const [x, z] of [[-6, 2], [-3.5, 4.5], [1, 5], [4.5, 3], [-8, 5.5]]) pile(x, 0.3, z, 4, r() * 3);
	pile(-1, 3.4, 0.5, 2, 0); pile(2, 3.4, 0.5, 1, 0);
	out.forEach((o, i) => {o.dl = i * 0.036;});
	return out;
})();
/** Une plancha : plaque noire rectangulaire à rebord, plaque de cuisson striée, deux poignées chromées, boutons. */
const Plancha: React.FC<{c: string}> = ({c}) => <group>
	<mesh material={matUni(c, 0.4, 0.3)} position={[0, 0.2, 0]} castShadow><boxGeometry args={[2.8, 0.4, 1.8]} /></mesh>
	<mesh material={matUni("#34343a", 0.5, 0.4)} position={[0, 0.43, 0]}><boxGeometry args={[2.4, 0.08, 1.4]} /></mesh>
	{[-0.9, -0.45, 0, 0.45, 0.9].map((x) => <mesh key={x} material={matUni("#52525a", 0.4, 0.5)} position={[x, 0.49, 0]}><boxGeometry args={[0.08, 0.04, 1.3]} /></mesh>)}
	{[-1, 1].map((k) => <mesh key={k} material={matUni("#d8dce4", 0.25, 0.8)} position={[k * 1.55, 0.28, 0]}><boxGeometry args={[0.36, 0.14, 0.7]} /></mesh>)}
	{[-0.5, 0.5].map((x) => <mesh key={x} material={matUni("#d8dce4", 0.3, 0.7)} position={[x, 0.22, 0.95]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.16, 10]} /></mesh>)}
</group>;
const PlanchasEnvol: React.FC<{t: number; t0: number}> = ({t, t0}) => <group position={CUISINE.O}>{PLANCHAS.map((o, i) => {
	const u = t - t0 - o.dl;
	let p: V3 = o.p, rx = 0, rz = 0, ry = o.ry, s = 1;
	if (u > 0) {
		const k1 = lis(k01(u, 0, 0.5)), h = (a: V3, b: V3, k: number): V3 => [mx(a[0], b[0], k), mx(a[1], b[1], k), mx(a[2], b[2], k)];
		const hover: V3 = [o.p[0] + 0.4 * Math.sin(i), o.p[1] + 1.1 + (i % 3) * 0.3, o.p[2] + 0.3 * Math.cos(i)];
		const base = h(o.p, hover, k1), kf = k01(u, 0.35, 1.5), e = kf * kf;
		p = h(base, [FEN[0], FEN[1], FEN[2] + 0.2], e);
		ry = mx(o.ry, 0, e) + 0.3 * Math.sin(u * 4 + i) * (1 - e); rx = 0.25 * Math.sin(u * 3 + i) * (1 - e); rz = 0.3 * Math.sin(u * 2.4 + i * 2) * (1 - e);
		s = 1 - 0.55 * e;
		if (kf >= 1) s = Math.max(0.001, 0.45 - (u - 1.5) * 1.2);
	}
	return <group key={i} position={p} rotation={[rx, ry, rz]} scale={s}><Plancha c={o.c} /></group>;
})}</group>;

// ---------------------------------------------------------------- salon (maman), hors du lieu : à côté de la chambre, de la cuisine et du four
const SALON: Piece = {O: [600, -400, 0], W: 20, D: 14, H: 9.5};
const SALON_MUR = () => matUni("#d9c8b2", 0.9), SALON_SOL = () => matUni("#8a6a4a", 0.7);
/** Salon : canapé le long du mur du fond (assise à 1,6 de haut), table basse, lampe, tapis. `paquet` = ouverture du paquet vide sur la table (0…1). */
const Salon: React.FC<{paquet: number; lueur: number}> = ({paquet, lueur}) => {
	const P = SALON;
	return (<group position={P.O}>
		<Murs P={P} mur={SALON_MUR()} sol={SALON_SOL()} fenetre={[5.2, 5.6]} />
		<mesh material={matUni("#a8503a", 0.95)} position={[-1, 0.04, 2.4]} receiveShadow><boxGeometry args={[11, 0.08, 7]} /></mesh>
		<group position={[-2.6, 0, -4.6]}>
			<mesh material={matUni("#4a6a8a", 0.9)} position={[0, 0.9, 0]} castShadow receiveShadow><boxGeometry args={[8, 1.6, 3.2]} /></mesh>
			<mesh material={matUni("#4a6a8a", 0.9)} position={[0, 2.4, -1.35]} castShadow><boxGeometry args={[8, 2.6, 0.7]} /></mesh>
			{[-4.2, 4.2].map((x) => <mesh key={x} material={matUni("#3e5a78", 0.9)} position={[x, 1.5, 0]} castShadow><boxGeometry args={[0.7, 2.6, 3.2]} /></mesh>)}
			<mesh material={matUni("#e8c86a", 0.95)} position={[2.8, 2.0, 0.2]} rotation={[0.2, 0.3, 0.1]}><boxGeometry args={[1.4, 1.4, 0.5]} /></mesh>
			<mesh material={matUni("#c8d4e0", 0.95)} position={[-3.4, 1.85, 0.6]} rotation={[0, 0.5, 0.2]} scale={[1.3, 0.35, 1.0]}><boxGeometry args={[1.8, 1, 1.6]} /></mesh>
		</group>
		<group position={[-2.6, 0, 1.2]}>
			<mesh material={matUni("#8a5a34", 0.6)} position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[5, 0.3, 2.6]} /></mesh>
			{[[-2.2, -1], [2.2, -1], [-2.2, 1], [2.2, 1]].map(([x, z], i) => <mesh key={i} material={matUni("#6a4224", 0.6)} position={[x, 0.6, z]} castShadow><boxGeometry args={[0.3, 1.2, 0.3]} /></mesh>)}
			{/* le paquet : base, couvercle qui se lève, lumière dedans */}
			<mesh material={matUni("#c8202a", 0.5)} position={[1.4, 1.8, 0]} castShadow><boxGeometry args={[1.8, 0.9, 1.8]} /></mesh>
			<mesh material={matLumi("#fff0c0", 1 + 2.2 * paquet * lueur)} position={[1.4, 2.26, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 1.6]} /></mesh>
			<group position={[1.4, 2.25, -0.9]} rotation={[-rad(120) * lis(paquet), 0, 0]}><mesh material={matUni("#c8202a", 0.5)} position={[0, 0.1, 0.9]} castShadow><boxGeometry args={[1.96, 0.24, 1.96]} /></mesh>
				<mesh material={matUni("#e8b83a", 0.4)} position={[0, 0.24, 0.9]}><boxGeometry args={[0.3, 0.06, 1.98]} /></mesh></group>
			{paquet > 0.05 && <Point p={[1.4, 3.4, 0]} c="#fff0c0" i={16 * paquet * lueur} portee={14} />}
		</group>
		<group position={[6.4, 0, -4.4]}>
			<mesh material={matUni("#3a3a40", 0.5, 0.4)} position={[0, 3.2, 0]}><cylinderGeometry args={[0.08, 0.08, 6.4, 8]} /></mesh>
			<mesh material={matUni("#f0d8a8", 0.8)} position={[0, 6.4, 0]}><coneGeometry args={[1.1, 1.2, 16, 1, true]} /></mesh>
			<mesh material={matLumi("#fff0c8", 1.6)} position={[0, 6.1, 0]}><sphereGeometry args={[0.28, 10, 8]} /></mesh>
			<Point p={[0, 5.9, 0.6]} c="#ffe0b0" i={10} portee={16} />
		</group>
		<Point p={[0, P.H - 1, 1]} c="#ffe2b8" i={55} portee={26} ombre />
	</group>);
};

// ---------------------------------------------------------------- le hangar des pelleteuses, enrubanné (au centre, là où était la montagne)
const HANGAR: V3 = [0, 0, 22], HW = 44, HD2 = 26, HH = 15, PORTE_H = 11.6;
const dalle = (r: () => number, p: V3, s: V3, c1: string, c3: string, rubMode = 2, rub = 0.1): Paq => ({typ: 0, c1, c2: "#f4efe6", c3, rub, mode: rubMode, age: 0, p, q: new THREE.Quaternion(), s});
const Hangar: React.FC<{t: number}> = ({t}) => {
	const kPorte = lis(k01(t, M(18, "Fermé") - 0.1, M(18, "clé") + 0.15));
	const murs = React.useMemo(() => {
		const r = alea(18), E = 1.2;
		const items: Paq[] = [
			dalle(r, [HANGAR[0], HH / 2, HANGAR[2] - HD2 / 2], [HW, HH, E], "#1f7a3a", "#e8b83a"),
			dalle(r, [HANGAR[0] - HW / 2, HH / 2, HANGAR[2]], [E, HH, HD2], "#c8202a", "#f4efe6"),
			dalle(r, [HANGAR[0] + HW / 2, HH / 2, HANGAR[2]], [E, HH, HD2], "#c8202a", "#f4efe6"),
			dalle(r, [HANGAR[0], HH + 0.6, HANGAR[2]], [HW + 1.6, 1.4, HD2 + 1.6], "#2a5ab8", "#e8b83a"),
			dalle(r, [HANGAR[0], (HH + PORTE_H) / 2 + 0.5, HANGAR[2] + HD2 / 2], [HW, HH - PORTE_H + 0.9, E], "#1f7a3a", "#e8b83a"),
		];
		return items;
	}, []);
	const hP = Math.max(0.01, PORTE_H * kPorte);
	const porteItems = [dalle(alea(5), [HANGAR[0], PORTE_H - hP / 2 + 0.2, HANGAR[2] + HD2 / 2 + 0.2], [HW - 2.4, hP, 0.8], "#e8b83a", "#c8202a", 2, 0.12)];
	return (<group>
		<Paquets items={murs} />
		{kPorte > 0.02 && <Paquets items={porteItems} />}
		{/* sol du hangar et lumière chaude à l'intérieur */}
		<mesh material={matUni("#8a8a90", 0.8)} position={[HANGAR[0], 0.08, HANGAR[2]]} receiveShadow><boxGeometry args={[HW - 1, 0.1, HD2 - 1]} /></mesh>
		<Point p={[HANGAR[0], 10, HANGAR[2]]} c="#ffe8c0" i={90 * (1 - kPorte) + 6} portee={50} />
		{/* douze pelleteuses rangées en deux rangs */}
		{Array.from({length: 12}, (_, i) => <Pelleteuse key={i} n={i + 1} p={[HANGAR[0] - 18 + (i % 6) * 7.2, 0.1, HANGAR[2] + (i < 6 ? -5 : 5.4)]} ry={i < 6 ? 180 : 0} s={1.2} bras={20} balancier={70} godet={50} />)}
		{/* gros ruban en croix autour du toit, nœud géant et cadenas */}
		<mesh geometry={NOEUD} material={matUni("#c8202a", 0.35)} position={[HANGAR[0], HH + 1.3, HANGAR[2]]} scale={9} castShadow />
		<group position={[HANGAR[0], PORTE_H * 0.5 + 0.2, HANGAR[2] + HD2 / 2 + 0.9]} visible={kPorte > 0.85}>
			<mesh material={matUni("#e8c050", 0.25, 0.7)} position={[0, 0, 0]} castShadow><boxGeometry args={[3.6, 3.0, 1.2]} /></mesh>
			<mesh material={matUni("#e8c050", 0.25, 0.7)} position={[0, 2.3, 0]}><torusGeometry args={[1.2, 0.34, 8, 18, Math.PI]} /></mesh>
			<mesh material={matUni("#1a1418", 0.5)} position={[0, 0.2, 0.62]}><boxGeometry args={[0.5, 1.0, 0.1]} /></mesh>
		</group>
	</group>);
};

// ---------------------------------------------------------------- banc enneigé (place) et lettre à l'étoile
const BANC: V3 = [-19, 0, 124];
const Banc: React.FC = () => <group position={BANC} rotation={[0, rad(90), 0]}>
	<mesh material={matUni("#6a4a2e", 0.8)} position={[0, 2.0, 0]} castShadow receiveShadow><boxGeometry args={[7.2, 0.35, 2.2]} /></mesh>
	<mesh material={matUni("#6a4a2e", 0.8)} position={[0, 3.6, -1.0]} castShadow><boxGeometry args={[7.2, 1.6, 0.3]} /></mesh>
	{[-3.2, 3.2].map((x) => <mesh key={x} material={matUni("#2a2a30", 0.5, 0.5)} position={[x, 1.0, 0]} castShadow><boxGeometry args={[0.3, 2.0, 2.0]} /></mesh>)}
	<mesh material={matUni("#f6f9fc", 0.95)} position={[0, 4.5, -1.0]} scale={[1, 0.12, 0.2]}><sphereGeometry args={[3.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
</group>;
/** Vieille lettre (papier jauni, bords brûlés, une petite étoile d'or au dos) : on n'en lit jamais le texte. Repère de la main. */
const Lettre: React.FC<{lisible?: boolean}> = ({lisible}) => {
	const etoile = React.useMemo(() => {const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) {const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.12 : 0.3; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);} sh.closePath(); return new THREE.ShapeGeometry(sh);}, []);
	return <group position={[0, -0.5, 0.45]} rotation={[-0.9, 0, 0.1]}>
		<mesh material={matUni("#e8d6a4", 0.9, 0, 0, true)} castShadow><boxGeometry args={[1.5, 1.9, 0.04]} /></mesh>
		{[0.6, 0.35, 0.1, -0.15, -0.4, -0.65].map((y) => <mesh key={y} material={matUni("#8a6a3a", 0.9)} position={[0, y, 0.03]}><boxGeometry args={[1.0 + (y < 0 ? 0.0 : 0.2), 0.04, 0.01]} /></mesh>)}
		<mesh geometry={etoile} position={[0.45, 0.78, 0.04]}><meshBasicMaterial color={new THREE.Color("#ffd24a").multiplyScalar(1.4)} toneMapped={false} /></mesh>
		<mesh geometry={etoile} position={[0.45, 0.78, -0.04]} rotation={[0, Math.PI, 0]}><meshBasicMaterial color={new THREE.Color("#ffd24a").multiplyScalar(1.4)} toneMapped={false} /></mesh>
	</group>;
};
/** Caillou-frère de Kevin : plus sombre, sans nom, mêmes yeux écartés. */
const Frere: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 0.5}) => (
	<group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh material={matUni("#6a6a72", 0.85)} position={[0, 0.5, 0]} scale={[1.1, 0.8, 0.95]} castShadow receiveShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
		{[-0.3, 0.34].map((x) => (<group key={x} position={[x, 0.78, 0.82]}>
			<mesh material={matUni("#ffffff", 0.3)} scale={[1, 1, 0.5]}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
			<mesh material={matUni("#111111", 0.3)} position={[-0.03, -0.04, 0.09]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
		</group>))}
	</group>
);

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MONT; lieu?: Partial<PropsMontagne> | ((c: Ctx) => Partial<PropsMontagne>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; souvenir?: boolean;
	/** pièce hors du lieu (salon, cuisine vidée) rendue à la place du lieu */ piece?: "salon" | "cuisine";
};
const ouvAt = (t: number) => (t < T_OUVRE ? 0 : lis(k01(t, T_OUVRE, T_OUVRE + 0.75)));
/** secousses de la boîte : décalage (x, z) et roulis, calés sur la voix */
const secBoite = (t: number): [number, number, number] => {
	let dx = 0, dz = 0, ro = 0;
	for (const c of SECOUSSES) if (t > c && t < c + 0.7) {const u = t - c, a = Math.exp(-u * 7) * Math.sin(u * 38); dx += 0.09 * a; dz += 0.06 * Math.cos(u * 31) * Math.exp(-u * 7); ro += 0.07 * a;}
	return [dx, dz, ro];
};
const secVal = (t: number) => {let v = 0; for (const c of SECOUSSES) if (t > c && t < c + 0.8) v += Math.exp(-(t - c) * 6) * Math.sin((t - c) * 34); return v;};
const lueurDe = (t: number) => {
	let b = 0.95 + 0.12 * Math.sin(t * 5);
	if (t > M(2, "clignoté") - 0.05 && t < M(2, "clignoté") + 0.9) b += 0.9 * Math.max(0, Math.sin((t - M(2, "clignoté")) * 17)) + 0.4;
	return b;
};
// -------- acteurs de la cavité (disposition de l'image figée de la partie 1 : f = ±1,5)
const MAI = (t: number, o: {a?: Angles4; expr?: Ex; parle?: number; tenue?: Tenue4; regard?: [number, number]; lacet?: number; f?: number} = {}) =>
	<Ac nom="Maire" t={t} {...(o.tenue ?? MAIRE_HIVER)} pos={solC(o.f ?? PAIR.f, 0)} lacet={o.lacet ?? LH + 230} a={o.a ?? {brasG: [10, 8, 14], brasD: BD(), taille: [8, 0, 0]}} expr={o.expr ?? "determine"} parle={o.parle ?? 0} regard={o.regard} />;
const LEOA = (t: number, o: {a?: Angles4; expr?: Ex; parle?: number; regard?: [number, number]; lacet?: number} = {}) =>
	<Ac nom="Leo" t={t} {...LEO_HIVER} pos={solC(-PAIR.f, 0)} lacet={o.lacet ?? LH - 50} a={o.a ?? {brasD: [10, 8, 14], brasG: BD(), taille: [6, 0, 0]}} expr={o.expr ?? "determine"} parle={o.parle ?? 0} regard={o.regard} />;
const VUE_MAIRE = (dx = 3.4, h = 5.2): Vue => ({de: cv(-dx, h, 2.8), vers: add(cv(1.6, 0, 0), [0, 2.55, 0]), a: cv(-dx + 0.8, h - 0.4, 2.8), aVers: add(cv(1.6, 0, 0), [0, 2.55, 0]), fov: 34, flou: 3});
const VUE_SHAKE: Vue = {de: cv(-1.0, 6.4, 4.6), vers: cv(0.9, -0.2, 1.9), a: cv(-0.4, 6.0, 4.3), aVers: cv(0.9, -0.2, 1.9), fov: 56, flou: 2};
const VUE_LEO = (dx = 3.4, h = 5.2): Vue => ({de: cv(dx, h, 2.8), vers: add(cv(-1.6, 0, 0), [0, 2.5, 0]), a: cv(dx - 0.8, h - 0.4, 2.8), aVers: add(cv(-1.6, 0, 0), [0, 2.5, 0]), fov: 34, flou: 3});
const TOP24: Vue = {de: cv(0.1, 7.2 - 0.7 * 0.727, 3.3), vers: cv(0, 0, 2.7), a: cv(0.1, 5.7, 3.3), aVers: cv(0, 0, 2.7), fov: 64, flou: 1};
const TOP3: Vue = {de: cv(0.2, 6.3, 3.2), vers: cv(0, 0, 2.9), a: cv(0.2, 5.5, 3.2), aVers: cv(0, 0, 2.9), fov: 68, flou: 2};
const ST_LID = 1640;
const Doigt: React.FC<{t: number}> = ({t}) => { // la manche et la main du maire entrent de côté et le doigt touche l'étoile (repère du couvercle : x vers la droite, z vers le lecteur)
	const k = lis(k01(t, M(9, "touché") - 0.35, M(9, "touché") + 0.15)), x = 0.25, z = -0.31, e = 1 - k;
	const peau = matUni("#eebc98", 0.7), manche = matUni("#2c2433", 0.9);
	return <group position={BOITE} rotation={[0, RYB, 0]}>
		<group position={[x + 1.0 * e, 0.3 * e, 0.12 * e]}>
			<mesh material={peau} position={[0, 1.13, z]} castShadow><capsuleGeometry args={[0.04, 0.34, 4, 10]} /></mesh>
			<mesh material={peau} position={[0.2, 1.38, z + 0.01]} castShadow><boxGeometry args={[0.28, 0.13, 0.24]} /></mesh>
			<mesh material={peau} position={[0.36, 1.33, z + 0.17]} rotation={[0, 0.4, 0]} castShadow><boxGeometry args={[0.22, 0.09, 0.1]} /></mesh>
			<mesh material={manche} position={[1.05, 1.46, z + 0.02]} rotation={[0, 0, 0.08]} castShadow><boxGeometry args={[1.5, 0.34, 0.4]} /></mesh>
			<mesh material={matUni("#f4efe6", 0.8)} position={[0.4, 1.41, z + 0.02]}><boxGeometry args={[0.07, 0.3, 0.38]} /></mesh>
		</group>
	</group>;
};

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [];
const TUN: Partial<PropsMontagne> = {zone: "tunnel"};
// ======================================== ligne 0 : l'image figée de la partie 1 reprend vie
PLANS.push(
	{n: "1a", t: 0, vue: TOP24, lum: "cavite", lieu: TUN, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5, kf: (k) => k,
		jeu: ({t}) => {const o = 0.9 * (1 - lis(k01(t, 0.55, 1.35))); return <>{MAI(t, {parle: o})}{LEOA(t, {parle: o})}</>;}},
	// ======================================== ligne 1 : les deux crient en même temps
	{n: "2a", t: L(1) - 0.05, vue: VUE_MAIRE(), lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(MAIRE_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => MAI(t, {expr: "colere", parle: cri(t, M(1, "Une") - 0.05, M(1, "Moi") - 0.12), a: {brasG: [10, 8, 14], brasD: BD(), taille: [8 + 6 * Math.max(0, sin(t * 9)) * (t > M(1, "Une") ? 1 : 0), 0, 0]}})},
	{n: "2b", t: M(1, "Moi") - 0.1, vue: VUE_LEO(), lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => LEOA(t, {expr: "determine", parle: cri(t, M(1, "Un") - 0.05, M(1, "Pile") - 0.2), a: {brasD: [10, 8, 14], brasG: BD(), taille: [6 + 6 * Math.max(0, sin(t * 9)) * (t > M(1, "Un") ? 1 : 0), 0, 0]}})},
	{n: "2c", t: M(1, "Pile") - 0.12, vue: {...TOP24, de: cv(0.1, 6.4, 3.3), a: cv(0.1, 5.7, 3.3)}, lum: "cavite", lieu: TUN, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5, kf: lineaire,
		jeu: ({t}) => <>{MAI(t, {expr: "colere", parle: cri(t, M(1, "Pile"), M(1, "moment") + 0.3)})}{LEOA(t, {expr: "determine", parle: cri(t, M(1, "Pile") + 0.05, M(1, "moment") + 0.3)})}</>},
	// ======================================== ligne 2 : la boîte clignote, une phrase apparaît
	{n: "3a", t: L(2) - 0.05, vue: TOP3, lum: "cavite", lieu: TUN, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5, st: ST_LID,
		jeu: ({t}) => <>{MAI(t, {expr: "surpris", a: {brasD: BD(), brasG: BD(), taille: [8, 0, 0]}})}{LEOA(t, {expr: "surpris", a: {brasD: BD(), brasG: BD(), taille: [6, 0, 0]}})}</>},
	{n: "3b", t: M(2, "Et") - 0.05, vue: lid(850, 900, {dy: 440, h: 4.9, cy2: 960, h2: 4.5, fov: 38}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 980), jeu: () => null},
	// ======================================== ligne 3 : « Ce vœu a déjà été fait. »
	{n: "4a", t: L(3) - 0.05, vue: lid(850, 1000, {dy: 420, h: 4.5, h2: 4.1, fov: 38}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 1000), jeu: () => null},
	// ======================================== ligne 4 : Pas le sien. Le mien.
	{n: "5a", t: L(4) - 0.38, vue: VUE_LEO(3.6, 5.0), lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => LEOA(t, {expr: [[0, "surpris"], [L(4) - 0.1, "gene"]], regard: [-0.3, 0.2], a: {brasD: [10, 8, 14], brasG: BD(), taille: [6, 0, 0], cou: [0, 8 * sin(t * 2), 0]}})},
	{n: "5b", t: M(4, "mien") - 0.05, vue: VUE_MAIRE(3.6, 5.0), lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(MAIRE_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => MAI(t, {expr: "mepris", a: {brasG: [10, 8, 14], brasD: BD(), taille: [8, 0, 0], cou: [2 * sin(t * 40), 0, 0]}})},
	// ======================================== ligne 5 : le maire secoue la boîte comme un distributeur en panne
	{n: "5c", t: L(5) - 0.05, vue: VUE_SHAKE, lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: cv(0.9, -0.2, 2.2), rayon: 5, st: ST_LID,
		jeu: ({t}) => {const s = secVal(t); return MAI(t, {expr: "colere", parle: cri(t, M(5, "infinité") - 0.12, M(5, "infinité") + 0.5), a: {brasG: [PAIR.lev + 4 * s, 6, 30], brasD: [PAIR.lev + 8 * s, 6, 30 - 10 * s], taille: [10 + 9 * s, 0, 3 * s], cou: [-7 * s, 0, 0]}});}},
	{n: "5d", t: M(5, "infinité") - 0.28, vue: lid(850, 1000, {dy: 420, h: 4.5, h2: 4.2, fov: 38}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 1000), jeu: () => null},
	{n: "5e", t: M(5, "Trois") - 0.12, vue: {...VUE_SHAKE, de: cv(-1.6, 6.8, 4.0), a: cv(-0.8, 6.2, 3.7)}, lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: cv(0.9, -0.2, 2.2), rayon: 5, st: ST_LID,
		jeu: ({t}) => {const s = secVal(t); return MAI(t, {expr: "colere", parle: cri(t, M(5, "Trois") - 0.05, M(5, "Trois") + 0.3), a: {brasG: [PAIR.lev + 4 * s, 6, 30], brasD: [PAIR.lev + 8 * s, 6, 30 - 10 * s], taille: [10 + 9 * s, 0, 3 * s], cou: [-7 * s, 0, 0]}});}},
	{n: "5f", t: M(5, "Déjà") - 0.1, vue: lid(850, 1000, {dy: 400, h: 4.3, h2: 3.95, fov: 38}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 1000), jeu: () => null},
	// ======================================== ligne 6 : la ligne grattée de 1924 se reforme, lettre après lettre
	{n: "6a", t: L(6) - 0.07, vue: lid(640, 240, {dy: 340, h: 3.5, cx2: 700, h2: 3.2, fov: 36}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(640, 240), jeu: () => null},
	{n: "6b", t: T_REFORME - 0.05, vue: lid(720, 240, {dy: 330, h: 3.1, cx2: 760, h2: 2.95, fov: 34}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(720, 240), jeu: () => null},
	// ======================================== ligne 7 : la phrase entière, l'étoile au bout
	{n: "7a", t: L(7) - 0.07, vue: lid(640, 240, {dy: 330, h: 3.3, cx2: 700, h2: 3.1, fov: 36}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(660, 240), jeu: () => null},
	{n: "7b", t: M(7, "Celui") - 0.12, vue: lid(760, 240, {dy: 340, h: 3.3, cx2: 900, h2: 3.0, fov: 36}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(820, 240), jeu: () => null},
	// ======================================== ligne 8 : Léo, bouche bée, lumière dorée sur le visage
	{n: "8a", t: L(8) - 0.12, vue: VUE_LEO(3.6, 5.0), lum: "cavite", lieu: TUN, ecl: {face: {c: "#ffd890", i: 4.2, az: 0, el: 12}}, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => LEOA(t, {expr: "surpris", parle: 0.38 * lis(k01(t, L(8), L(8) + 0.4)), regard: [0, 0.1], a: {brasD: [10, 8, 14], brasG: BD(), taille: [4 * sin(t * 2), 0, 0], cou: [-6 * lis(k01(t, L(8), L(8) + 0.5)), 0, 0]}})},
	// ======================================== ligne 9 : le maire blanchit, touche l'étoile
	{n: "9a", t: L(9) - 0.15, vue: VUE_MAIRE(3.4, 5.0), lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(MAIRE_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => MAI(t, {tenue: MAIRE_PALE(lis(k01(t, M(9, "tout"), M(9, "blanc") + 0.2))), expr: [[0, "determine"], [M(9, "devenu"), "peur"]], a: {brasG: [10, 8, 14], brasD: BD(), taille: [8, 0, 0], cou: [1.5 * sin(t * 45) * lis(k01(t, M(9, "blanc"), M(9, "blanc") + 0.3)), 0, 0]}})},
	{n: "9b", t: M(9, "Il") - 0.05, vue: lid(1230, 300, {dy: 620, h: 2.4, cx2: 1200, cy2: 290, h2: 2.2, fov: 40}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(1150, 250), jeu: ({t}) => <Doigt t={t} />},
	// ======================================== ligne 10 : C'est ma grand-mère. Estelle.
	{n: "10a", t: L(10) - 0.08, vue: VUE_MAIRE(3.4, 5.0), lum: "cavite", lieu: TUN, ecl: {face: {c: "#ffe0b0", i: 3.8, az: 0, el: 10}}, sujet: add(MAIRE_C(0), [0, 4.6, 0]), rayon: 2.8, st: ST_LID,
		jeu: ({t}) => MAI(t, {tenue: MAIRE_PALE(0.5), expr: [[0, "triste"], [M(10, "Estelle"), "malheureux"]], regard: [0, -0.2], a: {brasG: [10, 8, 14], brasD: [78, 6, 10, 0, 0], taille: [8, 0, 0]}})},
	{n: "10b", t: M(10, "Elle") - 0.1, vue: lid(1110, 260, {dy: 320, h: 2.5, cx2: 1100, cy2: 250, h2: 2.2, fov: 34}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(1110, 250), jeu: () => null},
	// ======================================== ligne 11 : papi, huit ans, Estelle (flash souvenir)
	{n: "11a", t: L(11) - 0.08, vue: {de: cv(4.8, -1.4, 2.4), vers: add(PP, [0, 4.6, 0]), a: cv(4.0, -1.3, 2.4), aVers: add(PP, [0, 4.6, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(PP, [0, 4.6, 0]), rayon: 2.6, st: ST_LID,
		jeu: ({t}) => {const tb = M(11, "enlevé") + 0.1, e = lis(k01(t, tb - 0.2, tb + 0.5)), nu = t > tb;
			return <Ac nom="Papi" t={t} {...(nu ? PAPI_NU : PAPI_TUN)} pos={PP} lacet={LH} a={{brasD: mixA(REST_B, [60, 10, 100, 0, 0], e * (1 - lis(k01(t, tb + 0.6, tb + 1.0)))), brasG: REST_B as Br, cou: [3, 0, 0]}} expr="sourire" regard={[0, -0.3]}
				objetD={nu ? <group position={[0.1, -0.7, 0.2]} rotation={[0.3, 0.5, 0]} scale={0.55}><Bonnet c="#5a6a82" pompon={null} r={0.74} /></group> : undefined} />;}},
);
const VILLE: Partial<PropsMontagne> = {montagne: false, pelleteuses: false};
const SOUV_E: Partial<Eclairage4Props> = {face: {c: "#ffe2c0", i: 3.0, az: 20, el: 10}};
const ENF: V3 = [-1.0, 0, 73.2], EST: V3 = [-3.4, 0, 73.4];
PLANS.push(
	{n: "11b", t: M(11, "J'avais") - 0.1, souvenir: true, vue: {de: [4.6, 4.4, 86], vers: [-2.2, 3.8, 72.8], a: [3.4, 4.3, 82], aVers: [-2.2, 3.8, 72.8], fov: 40, flou: 2}, lum: "jourProche", lieu: {passage: 1}, ecl: SOUV_E, sujet: [-2.2, 3.8, 73.3], rayon: 6, st: ST_LID,
		jeu: ({t}) => <>
			<Ac nom="Enfant" t={t} {...PAPI_ENFANT} pos={ENF} lacet={12} a={{...MAINS, brasG: [20, 10, 20, 0, 0]}} expr="surpris" regard={[0.4, 0.1]} vif={1.5} />
			<Ac nom="Estelle" t={t} {...ESTELLE} pos={EST} lacet={30} a={{brasD: [40, -20, 20, 0, 0], brasG: [12, 8, 20, 0, 0]}} expr="sourire" regard={[0.3, 0.1]} />
		</>},
	{n: "11c", t: M(11, "Une") - 0.12, souvenir: true, vue: {de: [1.0, 4.4, 82.5], vers: [-2.2, 4.0, 73.3], a: [0.2, 4.3, 80.5], aVers: [-2.2, 4.0, 73.3], fov: 28, flou: 3}, lum: "jourProche", lieu: {passage: 1}, ecl: SOUV_E, sujet: [-2.2, 4.0, 73.3], rayon: 5, st: ST_LID,
		jeu: ({t}) => <>
			<Ac nom="Enfant" t={t} {...PAPI_ENFANT} pos={ENF} lacet={15} a={{...MAINS, brasG: [20, 10, 20, 0, 0]}} expr="joie" regard={[0.5, 0.2]} vif={1.5} />
			<Ac nom="Estelle" t={t} {...ESTELLE} pos={EST} lacet={32} a={{brasD: [40 + 4 * sin(t * 3), -20, 12, 0, 0], brasG: [12, 8, 20, 0, 0]}} expr="sourire" regard={[0.3, 0.1]} />
		</>},
	{n: "11d", t: M(11, "Elle") - 0.1, vue: {de: cv(4.8, -1.4, 2.4), vers: add(PP, [0, 4.6, 0]), a: cv(3.8, -1.3, 2.4), aVers: add(PP, [0, 4.6, 0]), fov: 30, flou: 3}, lum: "cavite", lieu: TUN, ecl: ECL_GP, sujet: add(PP, [0, 4.6, 0]), rayon: 2.6, st: ST_LID,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_NU} pos={PP} lacet={LH} a={{brasD: [40, 10, 70, 0, 0], brasG: REST_B as Br, cou: [4, 0, 0]}} expr={[[0, "sourire"], [M(11, "vœu"), "joie"]]} regard={[0, -0.2]}
			objetD={<group position={[0.1, -0.7, 0.2]} rotation={[0.3, 0.5, 0]} scale={0.55}><Bonnet c="#5a6a82" pompon={null} r={0.74} /></group>} />},
	// ======================================== ligne 12 : les vœux « plus de cadeaux » rayés un à un
	{n: "12a", t: L(12) - 0.08, vue: lid(850, 640, {dy: 540, h: 5.1, cy2: 700, h2: 4.7, fov: 38}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 680), jeu: () => null},
	{n: "12b", t: M(12, "Pour") - 0.12, vue: lid(850, 760, {dy: 420, h: 3.9, cy2: 800, h2: 3.6, fov: 36}), lum: "cavite", lieu: TUN, st: ST_LID, sujet: couv(850, 780), jeu: () => null},
	// ======================================== ligne 13 : la boîte s'ouvre, la montagne s'envole
	{n: "13a", t: L(13) - 0.08, vue: {...TOP3, de: cv(0.2, 6.0, 3.2), a: cv(0.2, 5.0, 3.0)}, lum: "ouvert", lieu: ({t}) => ({zone: "tunnel", ouvert: lis(k01(t, T_OUVRE + 0.2, T_OUVRE + 1.0))}), ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5, st: ST_LID,
		jeu: ({t}) => <>{MAI(t, {expr: "surpris", a: {brasD: BD(), brasG: BD(), taille: [8, 0, 0], cou: [-8 * lis(k01(t, T_OUVRE, T_OUVRE + 0.5)), 0, 0]}})}{LEOA(t, {expr: "surpris", a: {brasD: BD(), brasG: BD(), taille: [6, 0, 0], cou: [-8 * lis(k01(t, T_OUVRE, T_OUVRE + 0.5)), 0, 0]}})}<PaquetsEnvol t={t} t0={T_OUVRE + 0.5} /></>},
	{n: "13b", t: M(13, "Et") - 0.08, vue: {de: add(CAVL, [-5.2, 2.0, -2.4]), vers: add(CAVL, [1.0, 16, 0.5]), a: add(CAVL, [-4.2, 2.0, -2.0]), aVers: add(CAVL, [0.8, 20, 0.5]), fov: 62}, lum: "ouvert", lieu: {zone: "tunnel", ouvert: 1}, sujet: null, jeu: ({t}) => <PaquetsEnvol t={t} t0={T_OUVRE + 0.5} />},
	// ======================================== ligne 14 : des milliers de paquets au-dessus des toits, un seul par maison
	{n: "14a", t: L(14) - 0.06, vue: {de: [-6, 2.6, 168], vers: [2, 44, 20], a: [-3, 3.4, 160], aVers: [4, 52, 10], fov: 60, flou: 1}, lum: "jour", lieu: VILLE, sujet: null,
		jeu: ({t}) => <Nuee t={t} n={820} t0={T_VOL} graine={77} />},
	{n: "14b", t: M(14, "Un") - 0.1, vue: {de: [0, 19, 116], vers: [0, 24, 152], a: [-2, 20, 124], aVers: [0, 25, 152], fov: 62, flou: 1}, lum: "jour", lieu: VILLE, sujet: null,
		jeu: ({t}) => <Nuee t={t} n={820} t0={T_VOL} graine={77} />},
	// ======================================== ligne 15 : les quarante-sept planchas de maman par la fenêtre de la cuisine
	{n: "15a", t: L(15) - 0.06, piece: "cuisine", vue: {de: add(CUISINE.O, [2.0, 5.4, 9.5]), vers: add(CUISINE.O, [2.0, 5.2, -6.9]), a: add(CUISINE.O, [2.0, 5.5, 6.0]), aVers: add(CUISINE.O, [2.0, 5.5, -6.9]), fov: 50}, lum: "interieur", sujet: null,
		jeu: ({t}) => <PlanchasEnvol t={t} t0={L(15) + 0.12} />},
);
const SO = SALON.O;
const MAMAN_PAQ = (t: number) => lis(k01(t, L(16) + 0.55, L(16) + 1.7));
PLANS.push(
	// ======================================== ligne 16 : maman reçoit une journée
	{n: "16a", t: L(16) - 0.06, piece: "salon", vue: {de: add(SO, [-5.8, 6.0, 6.0]), vers: add(SO, [-0.4, 3.8, 1.2]), a: add(SO, [-5.0, 5.6, 5.0]), aVers: add(SO, [-0.4, 3.9, 1.2]), fov: 52, flou: 1}, lum: "interieur", sujet: add(SO, [0.9, 4.7, 1.2]), rayon: 4,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={add(SO, [0.9, 0, 1.2])} lacet={-90} a={{brasD: mixA(REST_B, [58, 4, 50, 0, 0], MAMAN_PAQ(t)), brasG: mixA(REST_B, [58, -4, 50, 0, 0], MAMAN_PAQ(t)), cou: [10 * MAMAN_PAQ(t), 0, 0]}} expr={[[0, "sourire"], [L(16) + 1.5, "surpris"]]} regard={[-0.4, -0.3]} />},
	{n: "16b", t: M(16, "Elle") - 0.1, piece: "salon", vue: {de: add(SO, [-5.2, 5.4, 3.6]), vers: add(SO, [0.9, 4.5, 1.2]), a: add(SO, [-4.4, 5.2, 3.0]), aVers: add(SO, [0.9, 4.5, 1.2]), fov: 30, flou: 3}, lum: "interieur", ecl: {face: {c: "#fff0d0", i: 3.2, az: -60, el: 10}}, sujet: add(SO, [0.9, 4.7, 1.2]), rayon: 2.8,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={add(SO, [0.9, 0, 1.2])} lacet={-90} a={{brasD: [58, 4, 50, 0, 0], brasG: [58, -4, 50, 0, 0], cou: [10, 0, 0]}} expr={[[0, "triste"], [M(16, "pleuré"), "pleure"]]} regard={[-0.2, -0.3]} />},
	{n: "16c", t: M(16, "Puis") - 0.1, piece: "salon", vue: {de: add(SO, [-6.5, 6.6, -0.2]), vers: add(SO, [-3.2, 2.8, -4.5]), a: add(SO, [-5.6, 6.0, -1.0]), aVers: add(SO, [-3.2, 2.8, -4.5]), fov: 44, flou: 2}, lum: "interieur", ecl: {face: {c: "#ffe8c8", i: 2.4, az: 0, el: 30}}, sujet: add(SO, [-3.2, 2.8, -4.5]), rayon: 4,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={add(SO, [0.6, 2.05, -4.5])} lacet={90} incline={[-88, 0]} a={{}} expr={[[0, "triste"], [M(16, "dormi") - 0.15, "endormi"]]} parties={VIF.tete} />},
	// ======================================== ligne 17 : la rue de la boulangerie est réapparue, avec le boulanger dedans
	{n: "17a", t: L(17) - 0.06, vue: {de: [152, 6.5, 3.5], vers: [78, 9, -9], a: [122, 6, 2.5], aVers: [76, 10, -11], fov: 52, flou: 1}, lum: "jour", lieu: VILLE, sujet: null,
		jeu: ({t}) => <Nuee t={t} n={90} t0={L(17) - 0.5} graine={9} o={{depart: (r) => [60 + r() * 70, 0.6 + r() * 3, -9 + r() * 18], haut: 34, duree: 3.2, cible: (_i, r) => [Math.sin(r() * 6.283) * 220, 30 + r() * 50, Math.cos(r() * 6.283) * 220]}} />},
	{n: "17b", t: M(17, "Avec") - 0.1, vue: gros([76, 4.8, -8.4], 8, 11.5, {fov: 36, flou: 3, dy: -0.2, pas: 1.4, tourne: -6}), lum: "jourProche", lieu: {...VILLE, autres: false}, sujet: [76, 4.8, -8.4], rayon: 3.2,
		jeu: ({t}) => {const u = k01(t, M(17, "Avec"), M(17, "Il") + 0.1), tM = M(17, "remarqué");
			return <Ac nom="Boul" t={t} {...BOULANGER(true)} pos={[76, 0, -11.6 + 3.4 * lis(u)]} lacet={8} a={u < 1 ? marche(t, 0.9, REST_B as Br) : {...MAINS, ...(t > tM - 0.2 ? sursaut(t, tM - 0.15, 0.5, false) : {})}} parties={u < 1 ? VIF.marche : VIF.debout} expr={[[0, "neutre"], [M(17, "Il"), "surpris"]]} regard={[0.2, 0.2]} />;}},
	// ======================================== ligne 18 : les douze pelleteuses ont un garage enrubanné, fermé à clé
	{n: "18a", t: L(18) - 0.06, vue: {de: [-34, 7, 120], vers: [0, 7, 34], a: [-24, 6, 100], aVers: [0, 7, 34], fov: 52, flou: 1}, lum: "jour", lieu: VILLE, sujet: null, jeu: ({t}) => <Hangar t={t} />},
	{n: "18b", t: M(18, "Un") - 0.1, vue: {de: [-22, 7, 74], vers: [0, 7, 35], a: [-12, 6.4, 62], aVers: [0, 7, 35], fov: 50, flou: 1}, lum: "jour", lieu: VILLE, sujet: null, jeu: ({t}) => <Hangar t={t} />},
	// ======================================== ligne 19 : le maire, la lettre à l'étoile, sur un banc (le texte n'est jamais lu)
	{n: "19a", t: L(19) - 0.06, vue: {de: [-44, 11, 142], vers: [-19, 4.6, 124], a: [-34, 9.5, 134], aVers: [-19, 4.8, 124], fov: 46, flou: 1}, lum: "jourProche", lieu: VILLE, sujet: [-19.6, 3.6, 124], rayon: 5,
		jeu: ({t}) => <><Banc /><Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[BANC[0] - 0.5, 1.6, BANC[2]]} lacet={90} a={{...pose("assis", t), brasD: [70, 4, 60, 0, 0], brasG: [70, -4, 60, 0, 0], cou: [18, 0, 0]}} parties={VIF.assis} expr="triste" objetD={<Lettre />} regard={[0, -0.5]} /></>},
	{n: "19b", t: M(19, "Il", 0, 0) - 0.15, vue: {de: [-28, 10, 129], vers: [-19.3, 5.2, 124.4], a: [-25.5, 9.2, 127.5], aVers: [-19.3, 5.0, 124.4], fov: 34, flou: 3}, lum: "jourProche", lieu: VILLE, sujet: [-19.4, 5.2, 124.4], rayon: 3.4,
		jeu: ({t}) => <><Banc /><Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[BANC[0] - 0.5, 1.6, BANC[2]]} lacet={90} a={{...pose("assis", t), brasD: [70, 4, 60, 0, 0], brasG: [70, -4, 60, 0, 0], cou: [18, 0, 0]}} parties={VIF.assis} expr="malheureux" objetD={<Lettre />} regard={[0, -0.5]} /></>},
	// ======================================== lignes 20-22 : le tout petit paquet, le caillou, son frère
	{n: "20a", t: L(20) - 0.1, vue: gros(add(CHAMBRE.O, [-2, 4.4, 3]), 10, 13.5, {fov: 40, flou: 3, dy: 0.0, pas: 1.4, tourne: -8}), lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-2, 4.6, 3]), rayon: 3.4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_PULL} pos={add(CHAMBRE.O, [-2, 1.4, 3])} lacet={10} a={{brasD: mixA(REST_B, [44, -8, 84, 0, 0], lis(k01(t, L(20), L(20) + 0.5))), brasG: [8, 8, 14], taille: [0, 0, 3 * sin(t * 2)]}} expr={[[0, "sourire"], [M(20, "petit"), "gene"]]}
			objetD={<PaquetSeul p={[0.15, -0.75, 0.3]} w={0.4} h={0.3} d={0.4} graine={31} />} />},
	{n: "21a", t: L(21) - 0.06, vue: gros(add(CHAMBRE.O, [-1.5, 5.2, 2.2]), 10, 10, {fov: 34, flou: 3, dy: 0.2, pas: 1.0, tourne: -6}), lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-1.5, 5.4, 2.2]), rayon: 3.2,
		jeu: ({t}) => {const e = lis(k01(t, L(21) - 0.1, L(21) + 0.4)), c = add(CHAMBRE.O, [-1.5, 5.2, 2.2]), dir: V3 = [Math.sin(rad(10)), 0, Math.cos(rad(10))], P: V3 = [c[0] + dir[0] * 4.2, c[1] - 1.0 - 0.9 * (1 - e), c[2] + dir[2] * 4.2];
			return <><Ac nom="Leo" t={t} {...LEO_HIVER} pos={add(CHAMBRE.O, [-1.5, 1.4, 2.2])} lacet={10} a={{brasG: [8, 8, 14], brasD: [8, 8, 14], taille: [0, 0, 3 * sin(t * 2)]}} expr={[[0, "gene"], [M(21, "caillou"), "neutre"]]} />
				<group position={P} rotation={[0, rad(10), 0]}>
					<mesh material={matUni("#eec09a", 0.7)} castShadow><boxGeometry args={[1.1, 0.16, 1.1]} /></mesh>
					{[-0.55, -0.18, 0.18, 0.55].map((x) => <mesh key={x} material={matUni("#eec09a", 0.7)} position={[x, 0.1, 0.9]} rotation={[-0.3, 0, 0]}><boxGeometry args={[0.28, 0.14, 0.6]} /></mesh>)}
					<mesh material={matUni("#eec09a", 0.7)} position={[0.9, 0.08, 0.2]} rotation={[0, 0.5, 0.2]}><boxGeometry args={[0.6, 0.16, 0.3]} /></mesh>
					<mesh material={matUni("#27455e", 0.9)} position={[0, -0.1, -1.3]}><boxGeometry args={[1.8, 0.5, 2.2]} /></mesh>
					<Kevin p={[0, 0.12, 0.05]} s={0.3} ry={0} />
				</group></>;}},
	{n: "22a", t: L(22) - 0.08, vue: {de: add(CHAMBRE.O, [-2.2, 4.8, -0.2]), vers: add(CHAMBRE.O, [-6.1, 2.9, -5.0]), a: add(CHAMBRE.O, [-3.4, 4.3, -1.8]), aVers: add(CHAMBRE.O, [-6.1, 2.8, -5.0]), fov: 36, flou: 2}, lum: "interieur", lieu: {zone: "chambre"}, sujet: null, kf: lineaire,
		jeu: () => <group position={CHAMBRE.O}><Frere p={[-5.5, 2.42, -5.0]} ry={0.35} s={0.5} /></group>},
);
// vérification de l'ordre des plans
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MONT.O[0], q[1] + MONT.O[1], q[2] + MONT.O[2]);
const planDe = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret4();
	const i = planDe(t), p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_NOIR, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	if (p.n === "13a" || p.n === "13b") vue.secousse = 0.05 + 0.04 * Math.exp(-Math.abs(t - T_OUVRE));
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_MONT[p.lum ?? "jour"];
	const ecl = {...base, ...(p.ecl ?? {}), etal: {...(base.etal ?? {}), ...(p.ecl?.etal ?? {})}};
	const ctx = {t, d, k, dur: fin - p.t};
	const lieu = typeof p.lieu === "function" ? p.lieu(ctx) : p.lieu;
	const tunnel = !p.piece && (lieu?.zone === "tunnel");
	PAPIER_U.uT.value = t; PAPIER_U.uTr.value = 0;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MONT.O}>
			{p.piece === "salon" ? <Salon paquet={MAMAN_PAQ(t)} lueur={1} />
				: p.piece === "cuisine" ? <group><Cuisine t={t} vide /><group position={CUISINE.O}><mesh position={[2, 5.6, -6.93]}><planeGeometry args={[3.5, 3.9]} /><meshBasicMaterial color="#cfe6ff" toneMapped={false} /></mesh>{[-1, 1].map((k) => <mesh key={k} material={matUni("#f4f0e8", 0.6)} position={[2 + k * 2.1, 5.6, -6.2]} rotation={[0, k * 1.25, 0]}><boxGeometry args={[1.7, 3.8, 0.12]} /></mesh>)}</group></group>
				: <LieuMontagne t={t} {...(lieu ?? {})} {...(tunnel ? {boite: false} : {})} />}
			{tunnel && <BoiteP2 etat={etatCouv(t)} lueur={lueurDe(t)} sec={secBoite(t)} ouv={ouvAt(t)} />}
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu(ctx)}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["quarante-sept"], "47"], [["douze", "pelleteuses"], "12 pelleteuses"]];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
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
const COUL: [RegExp, string][] = [[/déjà|fait|Estelle|étoile|seul|Kevin|^47|^12 /i, "#ffd93b"], [/maire/i, "#ff9a8a"], [/papi/i, "#9ad0ff"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[planDe(t)].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Noir sec après la dernière phrase. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
const bosse = (t: number, c: number, l: number) => Math.exp(-(((t - c) / l) ** 2));
/** Lumière blanche : la boîte s'ouvre, la montagne décolle. */
const Eclats: React.FC<{t: number}> = ({t}) => {
	const o = Math.min(0.92, 0.9 * bosse(t, T_OUVRE + 0.35, 0.3) + 0.55 * bosse(t, T_VOL, 0.18));
	return o > 0.01 ? <AbsoluteFill style={{backgroundColor: "#fff8e4", opacity: o}} /> : null;
};
/** Flash souvenir : teinte chaude délavée, vignettage. */
const Souvenir: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 46%, rgba(255,226,180,0) 38%, rgba(70,40,10,0.62) 100%)", mixBlendMode: "multiply"}} />;

const rendu = (t: number) => {
	const sv = !!PLANS[planDe(t)].souvenir;
	return (<>
		<div style={{position: "absolute", inset: 0, filter: sv ? "sepia(0.62) saturate(0.7) contrast(0.92) brightness(1.06)" : undefined}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene t={t} />
			</ThreeCanvas>
		</div>
		{sv && <Souvenir />}
	</>);
};
const CartonP2: React.FC<{fond: string}> = ({fond}) => {
	const f = useCurrentFrame();
	const pop = (d: number) => spring({frame: f - d, fps: 30, config: {damping: 11, stiffness: 240, mass: 0.6}});
	const a = pop(3), b = pop(14);
	const trait = {fontFamily: "Outfit", fontWeight: 900, lineHeight: 1.04, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center"} as const;
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<div style={{position: "absolute", inset: 0, backgroundImage: `url(${staticFile(fond)})`, backgroundSize: "cover", backgroundPosition: "center", transform: `scale(${interpolate(f, [0, DUREE_CARTON], [1, 1.06])})`, filter: "brightness(0.74)"}} />
		<AbsoluteFill style={{background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 60%)"}} />
		<AbsoluteFill style={{alignItems: "center", justifyContent: "flex-start", paddingTop: 200, gap: 30}}>
			<div style={{...trait, fontSize: 110, color: "#ffffff", opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})`}}>FIN</div>
			<div style={{...trait, fontSize: 96, color: "#ffd93b", maxWidth: 960, opacity: Math.min(1, b * 1.5), transform: `translateY(${interpolate(b, [0, 1], [40, 0])}px)`}}>Et toi, ton seul cadeau, ce serait quoi ?</div>
		</AbsoluteFill>
		<AbsoluteFill style={{backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], {extrapolateRight: "clamp"})}} />
	</AbsoluteFill>);
};
export const MontagneP2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Eclats t={t} />
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON}>
				<CartonP2 fond={`ep/${SLUG}/fond-carton.jpg`} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, 3 instants par plan ; `liste` = [[n° du plan, instant 0…1], …] ; `sansTexte` (image sans sous-titres, fond du carton). */
export const N_RELECTURE_MONTAGNE_P2 = PLANS.length * 3;
export const PLANS_MONTAGNE_P2 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMontagneP2: React.FC<{pos?: number; liste?: [string, number][]; sansTexte?: boolean}> = ({pos, liste, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_NOIR, t = a + (b - a) * u;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Eclats t={t} />
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
