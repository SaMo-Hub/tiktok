// Yeux de l'essai « lumière douce » (22/12/2026) : COPIES recomposées des calques vectoriels de Sacha (yeux5.json, jamais modifiés) et yeux neufs.
import {dessinerOeilPropre} from "../../../../bibliotheque/three/yeux";
import {YEUX5, dessinerOeil5, geometrie, R5} from "./Yeux5";
import {Color} from "three";
import {OeilPropre, dessinerPropre} from "./EssaiDouxYeuxPropres";
import React, {useEffect, useRef} from "react";
import {AbsoluteFill} from "remotion";
import J1 from "./yeuxDixPas.json"; import J2 from "./yeuxFillePluie.json"; import J3 from "./yeuxMaisonHaute.json"; import J4 from "./yeuxRoiDemon.json"; import J5 from "./yeuxSysteme.json"; import J6 from "./yeuxLameRouge.json"; import J7 from "./yeuxMainVide.json"; import J8 from "./yeuxDuo.json"; import J9 from "./yeuxMinuteur.json"; import J10 from "./yeuxJourNuit.json";
type T5 = typeof YEUX5;
/** Tous les yeux de Sacha, sous un préfixe à nous (lecture seule). */
export const SOURCES: T5 = {...YEUX5, ...([J1, J2, J3, J4, J5, J6, J7, J8, J9, J10] as unknown as T5[]).reduce((a, b) => ({...a, ...b}), {})};

type G = CanvasRenderingContext2D;
const hexa = (c: Color) => "#" + c.getHexString();
const mel = (a: string, b: string, k: number) => hexa(new Color(a).lerp(new Color(b), k));
/** Teinte d'un calque remplacée (facettes de l'iris) : même clarté, teinte et saturation de `c`. */
const teinter = (f: string, c: string) => {const a = {h: 0, s: 0, l: 0}, b = {h: 0, s: 0, l: 0}; new Color(f).getHSL(a); new Color(c).getHSL(b); return hexa(new Color().setHSL(b.h, a.s < 0.12 ? a.s : Math.min(0.75, b.s * 1.15), a.l));};
/** Copie d'un œil de Sacha sous un nouveau nom, iris teinté ; `encre` remplace les noirs, `garde` ne garde qu'une partie des calques. */
const copie = (src: string, o: {iris?: string; encre?: string; garde?: "dedans" | "dessus"; peu?: boolean}) => {
	const cle = `ed:${src}:${JSON.stringify(o)}`; if (YEUX5[cle]) return cle;
	const Y = JSON.parse(JSON.stringify(SOURCES[src])) as T5[string], noir = (f: string) => {const h = {h: 0, s: 0, l: 0}; new Color(f).getHSL(h); return h.l < 0.12;};
	if (o.iris) {for (const c of Y.facettes) c.f = teinter(c.f, o.iris); if (Y.fondIris) Y.fondIris.f = noir(Y.fondIris.f) ? Y.fondIris.f : teinter(Y.fondIris.f, o.iris);}
	if (o.encre) for (const L of [Y.masse, Y.pli, Y.bas]) for (const c of L) if (noir(c.f)) c.f = o.encre;
	if (o.peu) {Y.bas = Y.bas.filter((c) => c.f === o.encre); Y.masse = Y.masse.filter((c) => c.f === o.encre);}
	if (o.garde === "dedans") {Y.masse = Y.masse.map((c) => ({...c, f: "rgba(0,0,0,0)"})); Y.pli = []; Y.bas = [];}
	if (o.garde === "dessus") {Y.fond = {...Y.fond, f: "rgba(0,0,0,0)"}; Y.ombreHaut = []; Y.ombreBas = [];}
	YEUX5[cle] = Y; return cle;
};

/** Éclaircit sans laver : teinte gardée (tirée vers le jaune), saturation montée. */
const eclat = (c: string, dl: number, dh = 0) => {const h = {h: 0, s: 0, l: 0}; new Color(c).getHSL(h); return hexa(new Color().setHSL((h.h + dh + 1) % 1, h.s < 0.08 ? h.s : Math.min(0.85, h.s * 1.35), Math.min(0.86, h.l + dl)));};
/** Iris peint, du plus simple (`detail` 0) au plus riche (1) : anneau sombre, dégradé, facettes, croissant clair, pupille. */
const iris = (g: G, x: number, y: number, r: number, c: string, detail: number, pupille = 0.46) => {
	const rx = r * 0.94, fonce = mel(c, "#140f14", 0.72), clair = eclat(c, 0.17, -0.015), vif = eclat(c, 0.26, -0.03), el = (a: number, b: number, dy = 0) => {g.beginPath(); g.ellipse(x, y + dy, a, b, 0, 0, 7);};
	// iris-anneau, iris-fond
	el(rx, r); g.fillStyle = fonce; g.fill(); const d = g.createLinearGradient(0, y - r, 0, y + r); d.addColorStop(0, mel(c, "#140f14", 0.72)); d.addColorStop(0.3, mel(c, "#140f14", 0.35)); d.addColorStop(0.58, c); d.addColorStop(1, clair); el(rx * 0.9, r * 0.9); g.fillStyle = d; g.fill();
	g.save(); el(rx * 0.9, r * 0.9); g.clip();
	// iris-facettes : éclats taillés autour de la pupille (l'écriture des yeux de Sacha)
	if (detail > 0.2) {const N = 17; for (let i = 0; i < N; i++) {const a0 = (i / N) * Math.PI * 2 + 0.1, a1 = a0 + (Math.PI * 2 / N) * (0.55 + 0.35 * Math.abs(Math.sin(i * 7.3))), bas = 0.5 + 0.5 * Math.sin((a0 + a1) / 2), R1 = r * (0.62 + 0.3 * Math.abs(Math.sin(i * 3.1))); g.globalAlpha = detail * (0.2 + 0.72 * bas); g.fillStyle = i % 3 === 0 ? vif : i % 3 === 1 ? clair : mel(c, "#0c1a1a", 0.35); g.beginPath(); g.moveTo(x + Math.cos(a0) * r * 0.36, y + Math.sin(a0) * r * 0.36); g.lineTo(x + Math.cos(a0) * R1, y + Math.sin(a0) * R1); g.lineTo(x + Math.cos((a0 + a1) / 2) * R1 * 1.1, y + Math.sin((a0 + a1) / 2) * R1 * 1.1); g.lineTo(x + Math.cos(a1) * R1 * 0.94, y + Math.sin(a1) * R1 * 0.94); g.lineTo(x + Math.cos(a1) * r * 0.36, y + Math.sin(a1) * r * 0.36); g.closePath(); g.fill();} g.globalAlpha = 1;}
	// iris-croissant : lumière qui traverse, en bas
	const k = g.createRadialGradient(x, y + r * 0.72, 0, x, y + r * 0.72, r * 0.75); k.addColorStop(0, vif); k.addColorStop(1, "rgba(255,255,255,0)"); g.globalAlpha = 0.35 + 0.35 * detail; g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1;
	g.restore();
	// pupille
	g.fillStyle = "#1c1216"; el(r * pupille * 0.92, r * pupille); g.fill();
};
/** Reflets : la lumière vient de la gauche de l'image sur les deux yeux. */
const reflets = (g: G, x: number, y: number, r: number, n: number) => {
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.36, r * 0.27, r * 0.2, -0.5, 0, 7); g.fill();
	if (n > 1) {g.globalAlpha = 0.9; g.beginPath(); g.ellipse(x + r * 0.36, y + r * 0.42, r * 0.13, r * 0.09, -0.5, 0, 7); g.fill();}
	if (n > 2) {g.beginPath(); g.ellipse(x - r * 0.02, y - r * 0.58, r * 0.075, r * 0.055, -0.4, 0, 7); g.fill();} g.globalAlpha = 1;
};

/** Œil neuf, paramétrique : repère du canevas du visage (px), centre en 0, tempe vers +x (le miroir est fait par l'appelant). */
export type OeilDoux = {
	/** demi-largeur, hauteur au-dessus et au-dessous */ w: number; h: number; b: number;
	/** 0 = ovale, 1 = amande */ amande: number; /** coin externe relevé (px) */ tilt: number; /** sommet de l'arc : −1 nez … 1 tempe */ pic?: number;
	/** épaisseur du trait de paupière, aile au coin externe */ trait: number; aile: number; /** cils séparés */ cils?: number;
	/** rayon et hauteur de l'iris, richesse 0…1 */ r: number; dy?: number; detail: number; pupille?: number; reflets?: number;
	/** paupière qui descend côté nez (regard dur) */ colere?: number; /** paupière qui tombe : 0 ouvert … 1 fermé */ lourd?: number; /** opacité du pli */ pli: number; /** trait du bas */ bas: number; encre?: string;
};
export const OEILDOUX: Record<string, OeilDoux> = {
	proche: {w: 112, h: 128, b: 122, amande: 0.06, tilt: 4, trait: 19, aile: 8, r: 80, detail: 0.75, reflets: 2, pli: 0, bas: 0.55},
	milieu: {w: 126, h: 112, b: 98, amande: 0.42, tilt: 12, pic: 0.05, trait: 23, aile: 11, r: 82, dy: 4, detail: 0.9, reflets: 3, pli: 0.55, bas: 0.7},
	notre: {w: 146, h: 96, b: 74, amande: 0.8, tilt: 20, pic: 0.02, trait: 25, aile: 20, r: 78, dy: 0, detail: 1, reflets: 3, pli: 0.8, bas: 0.9},
};
const dessinerDoux = (g: G, o: OeilDoux, s: number, c: string, reg: [number, number]) => {
	const N = 48, enc = o.encre ?? "#33191a", pic = o.pic ?? 0, xs = Array.from({length: N + 1}, (_, i) => -1 + (2 * i) / N);
	const arc = (u: number, k: number) => {const v = Math.abs(u), e = Math.sqrt(Math.max(0, 1 - v * v)), am = Math.pow(1 - Math.pow(v, 1.7), 1.08); return e + (am - e) * k;};
	const gauchi = (u: number) => u - pic * (1 - u * u) * 0.5, axe = (u: number) => -o.tilt * u * Math.abs(u);
	const Lo = xs.map((u) => axe(u) + o.b * arc(u, o.amande)), Up = xs.map((u, i) => {const y = axe(u) - o.h * arc(gauchi(u), o.amande); return y + (o.lourd ?? 0) * (Lo[i] - y) * Math.min(1, 1.15 * arc(u, 0.3)) + (o.colere ?? 0) * o.h * (0.5 - 0.5 * u) * arc(u, 0.3) * 0.8;}).map((y, i) => Math.min(y, Lo[i] - 2));
	const X = (u: number) => s * u * o.w, trace = (L: [number, number][]) => {g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();};
	const ouv: [number, number][] = [...xs.map((u, i) => [X(u), Up[i]] as [number, number]), ...xs.map((u, i) => [X(u), Lo[i]] as [number, number]).reverse()];
	// blanc
	g.save(); trace(ouv); g.fillStyle = "#fffaf3"; g.fill(); g.clip();
	// iris + reflets
	const ix = reg[0] * 34, iy = (o.dy ?? 0) - reg[1] * 30; iris(g, ix, iy, o.r, c, o.detail, o.pupille);
	// ombre portée de la paupière (suit sa courbe), sous les reflets
	for (let j = 0; j < 7; j++) {g.fillStyle = "rgba(74,40,62,0.085)"; const e = 8 + j * 7; trace([...xs.map((u) => [X(u), -400] as [number, number]), ...xs.map((u, i) => [X(u), Up[i] + e] as [number, number]).reverse()]); g.fill();}
	reflets(g, ix, iy, o.r, o.reflets ?? 2); g.restore();
	g.fillStyle = enc;
	// contour-bas : trait fin qui s'épaissit vers la tempe
	if (o.bas > 0) {const p = xs.map((u, i) => [u, i] as const).filter(([u]) => u > -0.55), ep = (u: number) => o.bas * 9 * Math.pow(Math.max(0, Math.min(1, (u + 0.55) / 1.1)), 0.8); trace([...p.map(([u, i]) => [X(u), Lo[i] - 1] as [number, number]), ...p.map(([u, i]) => [X(u), Lo[i] + ep(u)] as [number, number]).reverse()]); g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1;}
	// paupière-haut : plein au-dessus de l'iris et vers la tempe, délié côté nez, aile
	const T = (u: number) => o.trait * (0.22 + 0.78 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.06 + (u + 1) * 0.36))), 0.8)), bout: [number, number] = [s * (o.w + o.aile), Up[N] - o.aile * 0.55];
	trace([...xs.map((u, i) => [X(u) + s * T(u) * 0.35 * u, Up[i] - T(u)] as [number, number]), bout, ...xs.map((u, i) => [X(u), Up[i] + 2] as [number, number]).reverse()]); g.lineJoin = "round"; g.fill();
	// cils
	for (let j = 0; j < (o.cils ?? 0); j++) {const u = 0.9 - j * 0.27, i = Math.round(((u + 1) / 2) * N), a = 0.35 + j * 0.28, l = 38 - j * 5, x = X(u), y = Up[i] - T(u) * 0.6; g.beginPath(); g.moveTo(x - s * 9, y - 6); g.quadraticCurveTo(x + s * Math.cos(a) * l * 0.6, y - Math.sin(a) * l * 0.35, x + s * Math.cos(a) * l, y - Math.sin(a) * l - 6); g.quadraticCurveTo(x + s * Math.cos(a) * l * 0.55, y - Math.sin(a) * l * 0.1, x + s * 7, y + 7); g.closePath(); g.fill();}
	// pli de paupière
	if (o.pli > 0) {g.globalAlpha = o.pli; const p = xs.map((u, i) => [u, i] as const).filter(([u]) => u > -0.72 && u < 0.8), ec = o.trait + 17, e = (u: number) => 5.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 0.72) / 1.52))); trace([...p.map(([u, i]) => [X(u * 0.98), Up[i] - ec - e(u)] as [number, number]), ...p.map(([u, i]) => [X(u * 0.98), Up[i] - ec + e(u) * 0.4] as [number, number]).reverse()]); g.fill(); g.globalAlpha = 1;}
};

/** Un œil d'un visage : `sacha` = calques d'origine (iris teinté seulement), `embelli` = les mêmes, iris et ombre refaits, `doux` = œil neuf. */
/** (24/12/2026) yeux anime détaillés de l'ancien style (Kael, Milo, Côme…), version propre de `bibliotheque/three/yeux`. Mêmes réglages chiffrés que
 *  les yeux « propres » (ferme, ouvre, colere, triste, bas, r, k, rit), donc animables pareil ; `iris` du visage = teinte. */
export type OeilBiblio = {nom: string; ferme?: number; ouvre?: number; colere?: number; triste?: number; bas?: number; rit?: number; r?: number; k?: number; /** étirement vertical (œil plus rond) */ haut?: number; pente?: number; cils?: number; cilsPlus?: number; traits?: number; pli?: number; dessinIris?: string};
const dessinerBiblio = (g: G, o: OeilBiblio, s: 1 | -1, c: string, reg: [number, number]) => {
	const K = 0.7465 * (o.k ?? 1); g.save(); g.translate(s * 190 * ((o.k ?? 1) - 0.98), 0); g.scale(s * K, K * (o.haut ?? 1)); g.rotate((-(o.pente ?? 0) * Math.PI) / 180); g.translate(-264, -228);
	dessinerOeilPropre(g, o.nom, {teinte: c, cote: s, regard: reg, etat: {ferme: o.rit ? 1 : o.ferme ?? 0, arc: o.rit ? 1 : 0, ouvre: o.ouvre ?? 0, colere: o.colere ?? 0, triste: o.triste ?? 0, bas: o.bas ?? 0}, tailleIris: o.r, cils: o.cils, cilsPlus: o.cilsPlus, traits: o.traits, pli: o.pli ?? 0.7, iris: o.dessinIris});
	g.restore();
};
export type Yeux = ({genre: "biblio"} & OeilBiblio) | {genre: "sacha" | "embelli"; source: string; ouvre?: number; ferme?: number; k?: number; encre?: string} | ({genre: "doux"} & OeilDoux) | ({genre: "propre"} & OeilPropre);
/** `g` centré sur l'œil, px du canevas du visage ; `s` = côté de l'image (−1 gauche, 1 droite). */
export const dessinerYeux = (g: G, y: Yeux, s: 1 | -1, c: string, reg: [number, number]) => {
	if (y.genre === "biblio") return dessinerBiblio(g, y, s, c, reg);
	if (y.genre === "doux") return dessinerDoux(g, y, s, c, reg);
	if (y.genre === "propre") return dessinerPropre(g, y, s, c, reg, (q, r) => {iris(q, 0, 0, r, c, 1, 0.42); reflets(q, 0, 0, r, 3);});
	const Y = SOURCES[y.source], K = 0.7465 * (y.k ?? 1), st = R5("neutre", {ouvre: y.ouvre ?? 0, ferme: y.ferme ?? 0}), cx = (Y.xs[0] + Y.xs[Y.xs.length - 1]) / 2, cy = (Math.min(...Y.U) + Math.max(...Y.L)) / 2;
	g.save(); g.scale(s * K, K); g.translate(-cx, -cy);
	if (y.genre === "sacha") {dessinerOeil5(g, copie(y.source, {iris: c}), st, s, reg); g.restore(); return;}
	const enc = y.encre ?? "#33191a"; dessinerOeil5(g, copie(y.source, {garde: "dedans"}), {...st, iris: 0}, s, reg);
	const Ge = geometrie(Y, st), n = Y.xs.length; g.save(); g.beginPath(); Y.xs.forEach((x, i) => (i ? g.lineTo(x, Ge.Up[i]) : g.moveTo(x, Ge.Up[i]))); for (let i = n - 1; i >= 0; i--) g.lineTo(Y.xs[i], Ge.Lp[i]); g.closePath(); g.clip();
	const r = Y.iris[2] * 0.9, ix = Y.iris[0] + reg[0] * s * r * 0.4, iy = Y.iris[1] + 6 - reg[1] * r * 0.3; g.save(); g.translate(ix, iy); g.scale(s, 1); iris(g, 0, 0, r, c, 1, 0.42);
	g.restore(); for (let j = 0; j < 8; j++) {g.fillStyle = "rgba(60,30,66,0.09)"; g.beginPath(); g.moveTo(0, -100); g.lineTo(576, -100); for (let i = n - 1; i >= 0; i--) g.lineTo(Y.xs[i], Ge.Up[i] + 10 + j * 8); g.lineTo(0, 100); g.closePath(); g.fill();}
	g.save(); g.translate(ix, iy); g.scale(s, 1); reflets(g, 0, 0, r, 3); g.restore(); g.restore();
	dessinerOeil5(g, copie(y.source, {garde: "dessus", encre: enc, peu: true}), {...st, iris: 0}, s, reg); g.restore();
};
/** Sourcil d'un trait effilé, à l'encre des yeux. `y0` = hauteur au-dessus de l'œil (px, négatif), `ep` = épaisseur. */
export const sourcilTrait = (g: G, s: 1 | -1, y0: number, inc: number, ep: number, c: string, arc = 26, l = 118) => {
	const N = 24, P: [number, number][] = [], Q: [number, number][] = []; for (let i = 0; i <= N; i++) {const u = i / N, x = s * (-l * 0.8 + u * l * 1.85), y = y0 + inc * (1 - u) - arc * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.12)) + 10 * u, e = ep * Math.pow(1 - Math.pow(u, 1.6), 0.75) * Math.min(1, 0.55 + u * 4); P.push([x, y - e / 2]); Q.push([x, y + e / 2]);}
	g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); Q.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
};
export const VERT = "#3a9184";
const S_ = "fpnao";
/** Les six essais de la planche (1 = yeux de A, sans calque ici). */
export const ESSAIS_YEUX: (Yeux | undefined)[] = [undefined, {genre: "sacha", source: S_, ouvre: 0.62}, {genre: "embelli", source: S_, ouvre: 1.05, ferme: -0.12}, {genre: "doux", ...OEILDOUX.proche}, {genre: "doux", ...OEILDOUX.milieu}, {genre: "doux", ...OEILDOUX.notre}];
export const EssaiDouxYeuxPlat: React.FC = () => {
	const r = useRef<HTMLCanvasElement>(null);
	useEffect(() => {const g = r.current!.getContext("2d")!; g.fillStyle = "#f0c8a4"; g.fillRect(0, 0, 1080, 1920); g.font = "18px Helvetica";
		Object.keys(SOURCES).forEach((n, i) => {const k = "zz" + n; YEUX5[k] = SOURCES[n]; g.save(); g.translate((i % 6) * 180, Math.floor(i / 6) * 135); g.fillStyle = "#000"; g.fillText(n, 8, 20); g.translate(0, 18); g.scale(0.31, 0.31); dessinerOeil5(g, k, R5("neutre", {ouvre: 0.4}), 1, [0, 0]); g.restore();});
	}, []);
	return <AbsoluteFill><canvas ref={r} width={1080} height={1920} /></AbsoluteFill>;
};
/** Yeux 2 et 3 au propre. */
export const DEUX_B: Yeux = {genre: "propre", forme: 2}, TROIS_B: Yeux = {genre: "propre", forme: 3};
/** Regards durs du Dresseur : 2b, 3b, et la forme 3b avec l'iris 2b. Un de la Brute, plus lourd. */
export const HOSTILES = {
	deux: {genre: "propre", forme: 2, colere: 0.34, ferme: 0.1, bas: 0.16, r: 0.84, pente: 8, epais: 1.1} as Yeux,
	trois: {genre: "propre", forme: 3, colere: 0.5, ferme: 0.22, bas: 0.22, r: 0.7, pente: 8, epais: 1.1, encre: "#1d1214"} as Yeux,
	melange: {genre: "propre", forme: 3, iris: 2, colere: 0.42, ferme: 0.16, bas: 0.16, r: 0.8, pente: 8, epais: 1.1, encre: "#1d1214"} as Yeux,
	brute: {genre: "propre", forme: 2, colere: 0.52, ferme: 0.06, bas: 0.2, r: 0.74, pente: 2, epais: 1.45, large: 1.02} as Yeux,
};
/** Relevé : les yeux 2 et 3 d'aujourd'hui en très grand, avec le repère des calques (576 × 384). */
export const EssaiDouxReleve: React.FC = () => {
	const r = useRef<HTMLCanvasElement>(null);
	useEffect(() => {const g = r.current!.getContext("2d")!; g.fillStyle = "#e0a985"; g.fillRect(0, 0, 1080, 1920); const k = 2.4;
		([DEUX_B, TROIS_B] as Yeux[]).forEach((y, i) => {const Y = SOURCES[S_], cx = (Y.xs[0] + Y.xs[Y.xs.length - 1]) / 2, cy = (Math.min(...Y.U) + Math.max(...Y.L)) / 2; g.save(); g.translate(540, 400 + i * 800); g.save(); g.scale(k / 0.7465, k / 0.7465); dessinerYeux(g, y, 1, VERT, [0, 0]); g.restore();
			g.font = "16px Helvetica"; g.strokeStyle = "rgba(0,0,255,0.28)"; g.fillStyle = "#00f"; g.lineWidth = 1; for (let x = 50; x <= 500; x += 25) {const X = (x - cx) * k; g.beginPath(); g.moveTo(X, -360); g.lineTo(X, 360); g.stroke(); if (x % 50 === 0) g.fillText(String(x), X + 2, -345);} for (let q = 100; q <= 400; q += 25) {const Q = (q - cy) * k; g.beginPath(); g.moveTo(-540, Q); g.lineTo(540, Q); g.stroke(); if (q % 50 === 0) g.fillText(String(q), -538, Q - 3);} g.restore();});
	}, []);
	return <AbsoluteFill><canvas ref={r} width={1080} height={1920} /></AbsoluteFill>;
};
