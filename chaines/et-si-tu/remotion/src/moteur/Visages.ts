// Visages expressifs dessinés en code (23/11/2026), pour le style Three.js : la v7 (deux ovales + un trait) était
// jugée « un peu inexpressive » par Sacha. Même taille de traits que la v7 (gros yeux, bouche proche), plus :
// sourcils épais qui bougent, reflets dans les yeux, regard qui se déplace, bouches à dents et langue, joues,
// larmes, sueur, veine de colère. Inspiration : visages de thedrizzleshow (collection « Ai Creative »).
// Deux calques par tête, comme dans Studio : yeux + sourcils + extras, et bouche (qui change seule pour parler).
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
const VERSION = "v2";
const toile = (cle: string, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cache.get(cle);
	if (t) return t;
	const c = document.createElement("canvas");
	c.width = c.height = 512;
	const g = c.getContext("2d")!;
	g.lineCap = g.lineJoin = "round";
	dessin(g);
	t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
	cache.set(cle, t);
	return t;
};

const ENCRE = "#2a1487", INTERIEUR = "#5b1c2a", LANGUE = "#ef7486", DENTS = "#ffffff";
const EX = 82, EY = 228; // demi-écart des yeux, hauteur des yeux (le visage est centré en 256)

export type Expression = "neutre" | "content" | "rire" | "surpris" | "peur" | "triste" | "pleure" | "colere" | "malin" | "gene" | "choque" | "blase" | "determine" | "amoureux";
export type Regard = "centre" | "gauche" | "droite" | "haut" | "bas";
export type Bouche = "ferme" | "sourire" | "grand_sourire" | "rire" | "o" | "grand_o" | "triste" | "colere" | "malin" | "vague" | "a" | "e" | "dents" | "ligne";

type Sourcil = [number, number, number]; // hauteur (px au-dessus de l'œil), angle intérieur (° : + = intérieur relevé), courbure
const SOURCILS: Record<Expression, Sourcil> = {
	neutre: [78, 4, 6], content: [84, 6, 10], rire: [86, 4, 12], surpris: [104, 2, 16], peur: [92, 26, 4], triste: [80, 28, 2], pleure: [82, 30, 2],
	colere: [62, -30, -2], malin: [72, -14, 4], gene: [84, 18, 6], choque: [108, 10, 18], blase: [62, -4, 0], determine: [66, -20, 0], amoureux: [86, 10, 10],
};

/** Pupille seule (yeux écarquillés, dans un blanc cerclé) : disque d'encre et son reflet. */
const iris = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
	g.fillStyle = ENCRE; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - rx * 0.3, y - ry * 0.3, rx * 0.3, 0, Math.PI * 2); g.fill();
};
/** Œil du style étalon (relevé sur TOI) : un ovale plein à l'encre indigo avec un petit reflet blanc, sans blanc de l'œil.
 * `coupe` : paupière qui tombe (l'appelant trace le trait de la paupière). */
const oeil = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, dx: number, dy: number, coupe?: (g: CanvasRenderingContext2D) => void) => {
	g.save();
	if (coupe) coupe(g);
	g.fillStyle = ENCRE; g.beginPath(); g.ellipse(x, y, rx * 1.38, ry * 1.02, 0, 0, Math.PI * 2); g.fill();
	g.fillStyle = coupe ? ENCRE : "#ffffff"; g.beginPath(); g.arc(x - rx * 0.3 + dx, y - ry * 0.05 + dy, rx * 0.2, 0, Math.PI * 2); g.fill();
	g.restore();
};
const arcFerme = (g: CanvasRenderingContext2D, x: number, y: number, l: number, haut: boolean, ep = 16) => {
	g.strokeStyle = ENCRE; g.lineWidth = ep;
	g.beginPath();
	if (haut) g.arc(x, y + l * 0.35, l * 0.62, Math.PI * 1.15, Math.PI * 1.85);
	else g.arc(x, y - l * 0.45, l * 0.62, Math.PI * 0.15, Math.PI * 0.85);
	g.stroke();
};
const sourcil = (g: CanvasRenderingContext2D, cote: -1 | 1, s: Sourcil, decal = 0) => {
	const [h, angle, courbe] = s;
	const cx = 256 + cote * EX, cy = EY - h + decal - 8, L = 52;
	const dy = L * Math.sin(THREE.MathUtils.degToRad(angle)); // > 0 : l'extrémité intérieure monte
	g.strokeStyle = ENCRE; g.lineWidth = 31;
	g.beginPath(); g.moveTo(cx - cote * L, cy - dy); g.quadraticCurveTo(cx, cy - courbe * 2.6 - 4, cx + cote * L, cy + dy); g.stroke();
};
const larme = (g: CanvasRenderingContext2D, x: number, y: number, s = 1) => {
	g.fillStyle = "#6fc8ff"; g.strokeStyle = "#2f8fd6"; g.lineWidth = 4;
	g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18 * s, y + 30 * s, x, y + 44 * s); g.quadraticCurveTo(x - 18 * s, y + 30 * s, x, y); g.fill(); g.stroke();
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - 4 * s, y + 28 * s, 4 * s, 0, 7); g.fill();
};
const joues = (g: CanvasRenderingContext2D, force = 0.5) => {
	for (const c of [-1, 1]) {
		const x = 256 + c * 128, y = 318;
		const d = g.createRadialGradient(x, y, 4, x, y, 58);
		d.addColorStop(0, `rgba(255,105,130,${force})`); d.addColorStop(1, "rgba(255,105,130,0)");
		g.fillStyle = d; g.beginPath(); g.ellipse(x, y, 60, 40, 0, 0, 7); g.fill();
	}
};

/** Calque des yeux, sourcils et extras. `ferme` : clignement. */
export const yeux = (e: Expression, regard: Regard = "centre", ferme = false, joue = false) => toile(`y-${e}-${regard}-${ferme}-${joue}`, (g) => {
	const s = SOURCILS[e];
	const dx = regard === "gauche" ? -14 : regard === "droite" ? 14 : 0, dy = regard === "haut" ? -14 : regard === "bas" ? 12 : 0;
	if (joue || e === "gene" || e === "amoureux" || e === "rire") joues(g, e === "gene" ? 0.75 : 0.45);
	for (const c of [-1, 1] as const) {
		const x = 256 + c * EX + dx * 0.6, y = EY + dy * 0.6;
		if (ferme || e === "content" || e === "rire") {
			arcFerme(g, x, y, 66, true, 23);
		} else if (e === "pleure") {
			arcFerme(g, x, y + 6, 62, false, 23);
		} else if (e === "amoureux") {
			g.fillStyle = "#ff3d63"; g.beginPath();
			g.moveTo(x, y + 30); g.bezierCurveTo(x - 60, y - 8, x - 30, y - 52, x, y - 22); g.bezierCurveTo(x + 30, y - 52, x + 60, y - 8, x, y + 30); g.fill();
		} else if (e === "blase") {
			oeil(g, x, y, 32, 46, dx * 0.3, dy * 0.3, (gg) => {gg.beginPath(); gg.rect(0, y - 6, 512, 200); gg.clip();});
			g.strokeStyle = ENCRE; g.lineWidth = 19; g.beginPath(); g.moveTo(x - 56, y - 6); g.lineTo(x + 56, y - 6); g.stroke();
		} else if (e === "colere" || e === "determine") {
			oeil(g, x, y + 4, 33, 48, dx * 0.3, dy * 0.3, (gg) => {
				gg.beginPath(); gg.moveTo(x - c * 60, y - 30); gg.lineTo(x + c * 60, y + (e === "colere" ? -2 : -14)); gg.lineTo(x + c * 60, y + 100); gg.lineTo(x - c * 60, y + 100); gg.closePath(); gg.clip();
			});
			g.strokeStyle = ENCRE; g.lineWidth = 19; g.beginPath(); g.moveTo(x - c * 46, y - 26); g.lineTo(x + c * 46, y + (e === "colere" ? -5 : -15)); g.stroke();
		} else if (e === "malin") {
			oeil(g, x, y + 4, 33, 46, dx * 0.3, dy * 0.3, (gg) => {gg.beginPath(); gg.rect(0, y - (c === 1 ? 4 : 22), 512, 200); gg.clip();});
			g.strokeStyle = ENCRE; g.lineWidth = 19; g.beginPath(); g.moveTo(x - 44, y - (c === 1 ? 4 : 22)); g.lineTo(x + 44, y - (c === 1 ? 4 : 22)); g.stroke();
		} else if (e === "surpris" || e === "choque") {
			g.fillStyle = "#ffffff"; g.strokeStyle = ENCRE; g.lineWidth = 9;
			g.beginPath(); g.ellipse(x, y - 4, 42, 56, 0, 0, 7); g.fill(); g.stroke();
			iris(g, x + dx * 0.5, y - 2 + dy * 0.5, e === "choque" ? 15 : 23, e === "choque" ? 19 : 30);
		} else if (e === "peur") {
			g.fillStyle = "#ffffff"; g.strokeStyle = ENCRE; g.lineWidth = 9;
			g.beginPath(); g.ellipse(x, y, 36, 46, 0, 0, 7); g.fill(); g.stroke();
			iris(g, x + dx * 0.4, y + 4 + dy * 0.4, 18, 23);
		} else {
			oeil(g, x, y + (e === "triste" ? 8 : 0), 32, e === "triste" ? 42 : 48, dx * 0.35, dy * 0.35);
		}
		sourcil(g, c, s, e === "triste" || e === "pleure" ? 6 : 0);
	}
	if (e === "triste") larme(g, 256 + EX + 30, EY + 42, 0.8);
	if (e === "pleure") {
		for (const c of [-1, 1]) {
			g.fillStyle = "rgba(111,200,255,0.85)";
			g.beginPath(); g.roundRect(256 + c * EX - 14, EY + 16, 28, 200, 14); g.fill();
		}
	}
	if (e === "peur" || e === "gene") {
		g.fillStyle = "#8fd8ff"; g.strokeStyle = "#2f8fd6"; g.lineWidth = 5;
		const x = 256 + EX + 96, y = EY - 90;
		g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y + 40, x, y + 58); g.quadraticCurveTo(x - 24, y + 40, x, y); g.fill(); g.stroke();
	}
	if (e === "colere") {
		g.strokeStyle = "#e0303a"; g.lineWidth = 9; const x = 256 + EX + 70, y = EY - 120;
		for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {g.beginPath(); g.moveTo(x + a * 8, y + b * 8); g.quadraticCurveTo(x + a * 14, y + b * 14, x + a * 28, y + b * 6); g.stroke();}
	}
});

/** Calque de la bouche. */
export const bouche = (b: Bouche) => toile(`b-${b}`, (g) => {
	const x = 256, y = 330;
	g.strokeStyle = ENCRE; g.lineWidth = 17;
	const ouverte = (l: number, h: number, dents = true, langue = true, forme: "D" | "O" = "D") => {
		g.save();
		g.beginPath();
		if (forme === "D") {g.moveTo(x - l, y - h * 0.25); g.quadraticCurveTo(x, y - h * 0.4, x + l, y - h * 0.25); g.quadraticCurveTo(x + l * 0.9, y + h, x, y + h); g.quadraticCurveTo(x - l * 0.9, y + h, x - l, y - h * 0.25);}
		else g.ellipse(x, y + h * 0.3, l, h * 0.65, 0, 0, Math.PI * 2);
		g.closePath();
		g.fillStyle = INTERIEUR; g.fill();
		g.clip();
		if (dents) {g.fillStyle = DENTS; g.fillRect(x - l, y - h, l * 2, h * 0.75);}
		if (langue) {g.fillStyle = LANGUE; g.beginPath(); g.ellipse(x, y + h * 1.0, l * 0.62, h * 0.48, 0, 0, Math.PI * 2); g.fill();}
		g.restore();
		g.lineWidth = 17; g.stroke();
	};
	switch (b) {
		case "ferme": g.beginPath(); g.moveTo(x - 30, y); g.quadraticCurveTo(x, y + 18, x + 30, y); g.stroke(); break;
		case "ligne": g.beginPath(); g.moveTo(x - 34, y + 4); g.lineTo(x + 34, y + 4); g.stroke(); break;
		case "sourire": g.beginPath(); g.moveTo(x - 56, y - 8); g.quadraticCurveTo(x, y + 44, x + 56, y - 8); g.stroke(); break;
		case "grand_sourire": ouverte(66, 54, true, false); break;
		case "rire": ouverte(70, 70, true, true); break;
		case "o": ouverte(22, 40, false, true, "O"); break;
		case "grand_o": ouverte(40, 74, false, true, "O"); break;
		case "a": ouverte(42, 46, true, true); break;
		case "e": ouverte(50, 26, true, false); break;
		case "triste": g.beginPath(); g.moveTo(x - 46, y + 24); g.quadraticCurveTo(x, y - 18, x + 46, y + 24); g.stroke(); break;
		case "malin": g.beginPath(); g.moveTo(x - 44, y + 6); g.quadraticCurveTo(x + 6, y + 22, x + 52, y - 18); g.stroke(); break;
		case "vague": g.beginPath(); g.moveTo(x - 50, y + 6); for (let i = 1; i <= 6; i++) g.quadraticCurveTo(x - 50 + (i - 0.5) * 16.6, y + (i % 2 ? -10 : 22), x - 50 + i * 16.6, y + 6); g.stroke(); break;
		case "colere":
		case "dents": {
			const l = b === "colere" ? 62 : 56, h = 40;
			g.fillStyle = DENTS; g.beginPath(); g.roundRect(x - l, y - h / 2, l * 2, h, 14); g.fill();
			g.lineWidth = 6; g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); for (let i = -2; i <= 2; i++) {g.moveTo(x + i * l / 3, y - h / 2); g.lineTo(x + i * l / 3, y + h / 2);} g.stroke();
			g.lineWidth = 15; g.beginPath(); g.roundRect(x - l, y - h / 2, l * 2, h, 14); g.stroke();
			break;
		}
	}
});

/** Bouche qui parle, d'après l'énergie de la voix (0-1) : fermée, e, a, o. */
export const levres = (t: number, e: number, repos: Bouche): Bouche => {
	// 01/12/2026 : la forme suit l'énergie de la voix (plus d'alternance a/o à l'horloge, qui ne collait pas aux mots).
	// Pendant la parole, une bouche « au repos » expressive (dents, colère) est remplacée par une bouche fermée neutre.
	if (e < 0.14) return repos === "dents" || repos === "colere" || repos === "grand_o" || repos === "o" ? "ferme" : repos;
	if (e < 0.4) return "e";
	if (e < 0.72) return "a";
	return "o";
};
