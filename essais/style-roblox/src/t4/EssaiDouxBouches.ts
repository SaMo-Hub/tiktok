// Bouches de l'essai « lumière douce » : une seule forme paramétrée (que des nombres, donc animable par `melerBouche`), au trait des yeux.
// Humeur (coins, dents, tremblement) × ouverture (fermee, entr, A, O, serre). Repère : px du canevas du visage, y vers le bas, centre (0, 0).
type G = CanvasRenderingContext2D;
type P = [number, number];
export type Bouche = {
	/** demi-largeur */ w: number; /** coins : + = relevés */ coin: number; /** milieu du bord haut et du bord bas */ haut: number; bas: number;
	/** rondeur des bords (0,3 = arc pointu aux coins, 1 = ovale) */ fh: number; fb: number;
	/** dents du haut et du bas (hauteur) ; `serre` 0-1 : mâchoires jointes, dents séparées par des traits */ dh?: number; db?: number; serre?: number;
	/** langue 0-1 */ langue?: number; /** tremblement (px) */ tremble?: number; /** un coin plus haut que l'autre (px) */ biais?: number; /** épaisseur du trait */ trait?: number; /** décalage vertical */ dy?: number;
};
export type Humeur = "neutre" | "joie" | "colere" | "triste" | "choc" | "mefiant";
export type Ouverture = "fermee" | "entr" | "A" | "O";
const L = (w: number, coin: number, mid: number, x: Partial<Bouche> = {}): Bouche => ({w, coin, haut: mid, bas: mid, fh: 0.45, fb: 0.45, ...x});
/** Ouvertures de parole par humeur : les coins et les dents ne changent pas de camp quand la bouche s'ouvre. */
export const BOUCHES: Record<Humeur, Record<Ouverture, Bouche>> = {
	neutre: {fermee: L(92, 14, 14), entr: {w: 92, coin: 8, haut: -12, bas: 38, fh: 0.5, fb: 0.8, dh: 22}, A: {w: 104, coin: 8, haut: -30, bas: 112, fh: 0.7, fb: 0.95, dh: 28, langue: 0.8}, O: {w: 62, coin: 0, haut: -48, bas: 72, fh: 1, fb: 1, langue: 0.4}},
	joie: {fermee: L(140, 42, 40), entr: {w: 142, coin: 46, haut: 2, bas: 66, fh: 0.5, fb: 0.78, dh: 44}, A: {w: 158, coin: 50, haut: -22, bas: 150, fh: 0.5, fb: 0.98, dh: 40, langue: 1, dy: -8}, O: {w: 98, coin: 34, haut: -46, bas: 122, fh: 0.85, fb: 1.05, dh: 30, langue: 0.8}},
	colere: {fermee: L(132, -36, -26, {trait: 1.25}), entr: {w: 146, coin: -26, haut: -46, bas: 34, fh: 0.8, fb: 0.62, dh: 22, db: 16}, A: {w: 150, coin: -34, haut: -74, bas: 120, fh: 0.92, fb: 0.9, dh: 40, db: 32, langue: 0.7}, O: {w: 98, coin: -26, haut: -72, bas: 86, fh: 1, fb: 0.95, dh: 32, db: 24, langue: 0.3}},
	triste: {fermee: L(118, -44, -26, {tremble: 9}), entr: {w: 120, coin: -46, haut: -34, bas: 26, fh: 0.8, fb: 0.6, dh: 18, tremble: 8}, A: {w: 132, coin: -52, haut: -62, bas: 84, fh: 0.9, fb: 0.8, dh: 26, langue: 0.9, tremble: 8}, O: {w: 78, coin: -26, haut: -56, bas: 62, fh: 1, fb: 0.9, langue: 0.5, tremble: 5}},
	choc: {fermee: L(70, -10, -8), entr: {w: 84, coin: -6, haut: -44, bas: 56, fh: 1, fb: 1, dh: 20}, A: {w: 118, coin: -10, haut: -88, bas: 146, fh: 1.05, fb: 1.12, dh: 34, langue: 0.9, dy: -6}, O: {w: 82, coin: 0, haut: -74, bas: 116, fh: 1.05, fb: 1.05, langue: 0.5}},
	mefiant: {fermee: L(104, -8, -4, {biais: 26, trait: 1.1}), entr: {w: 104, coin: -8, haut: -20, bas: 20, fh: 0.6, fb: 0.6, dh: 26, biais: 22}, A: {w: 110, coin: -10, haut: -42, bas: 84, fh: 0.8, fb: 0.85, dh: 30, langue: 0.7, biais: 18}, O: {w: 66, coin: -4, haut: -46, bas: 58, fh: 1, fb: 1, langue: 0.4, biais: 10}},
};
/** Colère, bouche au repos : mâchoires serrées, deux rangées de dents visibles. */
export const SERREE: Bouche = {w: 158, coin: -40, haut: -58, bas: 44, fh: 0.92, fb: 0.62, serre: 1};
export const melerBouche = (a: Bouche, b: Bouche, t: number): Bouche => {const r = {...a, ...b} as Record<string, number>; for (const k of Object.keys(r)) {const d = k === "trait" ? 1 : 0, x = (a as Record<string, number | undefined>)[k] ?? d, y = (b as Record<string, number | undefined>)[k] ?? d; r[k] = x + (y - x) * t;} return r as unknown as Bouche;};

const N = 40;
const bord = (b: Bouche, m: number, f: number, ph: number): P[] => Array.from({length: N + 1}, (_, i) => {
	const t = i / N, u = 1 - t, c = (m + b.coin * 0.25) / 0.75, x = b.w * (-u * u * u - 3 * u * u * t * f + 3 * u * t * t * f + t * t * t), y = (u * u * u + t * t * t) * -b.coin + 3 * u * t * c;
	return [x, y - ((b.biais ?? 0) * x) / b.w * 0.6 + (b.tremble ?? 0) * Math.sin(t * Math.PI * 5 + ph) * Math.sin(Math.PI * t)];
});
/** Ruban d'encre : épaisseur variable le long de la ligne, bouts effilés. */
const ruban = (g: G, l: P[], e: (t: number) => number) => {
	const A: P[] = [], B: P[] = [], n = l.length - 1;
	l.forEach((p, i) => {const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = e(i / n) / 2, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; A.push([p[0] + nx * h, p[1] + ny * h]); B.push([p[0] - nx * h, p[1] - ny * h]);});
	g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); B.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill();
};
export const dessinerBouche = (g: G, b: Bouche, encre: string) => {
	const H = bord(b, b.haut, b.fh, 0), B = bord(b, b.bas, b.fb, 0.5), T = b.trait ?? 1, sin = (t: number) => Math.sin(Math.PI * t);
	g.save(); g.translate(0, b.dy ?? 0);
	if (b.bas - b.haut < 6) {
		// fermée : un trait plein au milieu, coins marqués par une petite reprise
		g.fillStyle = encre; ruban(g, H, (t) => T * (6 + 11 * Math.pow(sin(t), 0.6)));
		const c = Math.sign(b.coin) || 1; for (const s of [-1, 1]) {if (b.biais && s < 0) continue; const [x, y] = s < 0 ? H[0] : H[N]; ruban(g, [[x - s * 7, y - 15 * c], [x + s * 5, y - 5 * c], [x + s * 7, y + 5 * c], [x + s * 2, y + 14 * c]], (t) => T * (2 + 8 * sin(t)));}
		g.restore(); return;
	}
	const q = new Path2D(); H.forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); [...B].reverse().forEach((p) => q.lineTo(...p)); q.closePath();
	g.save(); g.clip(q);
	const f = g.createLinearGradient(0, b.haut, 0, b.bas); f.addColorStop(0, "#2c0b14"); f.addColorStop(1, "#5c1620"); g.fillStyle = f; g.fillRect(-300, -300, 600, 700);
	if (b.langue) {const h = (b.bas - b.haut) * 0.36 * b.langue, y = b.bas + h * 0.12; g.fillStyle = "#d2524f"; g.beginPath(); g.ellipse(0, y, b.w * 0.62, h, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,170,150,0.45)"; g.beginPath(); g.ellipse(-b.w * 0.12, y - h * 0.55, b.w * 0.26, h * 0.16, -0.08, 0, 7); g.fill();}
	const rang = (l: P[], h: number, s: 1 | -1) => {if (h < 1) return; g.fillStyle = "#fbf9fd"; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); [...l].reverse().forEach(([x, y], i) => g.lineTo(x, y + s * h * Math.pow(sin(i / N), 0.35))); g.closePath(); g.fill();};
	rang(H, (b.dh ?? 0) + 6, 1); rang(B, b.db ?? 0, -1);
	const se = b.serre ?? 0;
	if (se > 0.02) {
		// dents jointes : ligne de morsure et séparations, plus serrées vers les coins
		g.globalAlpha = Math.min(1, se * 1.5); g.fillStyle = "#fbf9fd"; g.fill(q); g.fillStyle = "rgba(120,96,140,0.28)"; ruban(g, H.map(([x, y]) => [x, y + 9] as P), () => 18); g.fillStyle = encre;
		const M = H.map((p, i) => [p[0] * 0.5 + B[i][0] * 0.5, p[1] * 0.46 + B[i][1] * 0.54] as P); ruban(g, M, (t) => 4 + 4 * sin(t));
		for (const u of [-0.8, -0.56, -0.29, 0, 0.29, 0.56, 0.8]) {const at = (l: P[]) => {const x = u * b.w; let j = 0; while (j < N - 1 && l[j + 1][0] < x) j++; const a = l[j], c = l[j + 1], k = (x - a[0]) / (c[0] - a[0] || 1); return [x, a[1] + (c[1] - a[1]) * k] as P;}, h = at(H), c = at(B); ruban(g, [h, [(h[0] + c[0]) / 2, (h[1] + c[1]) / 2], c], () => 4.5);}
		g.globalAlpha = 1;
	}
	g.restore();
	// contour : haut plus appuyé que le bas, comme la paupière
	g.fillStyle = encre; ruban(g, H, (t) => T * (9 + 8 * sin(t))); ruban(g, B, (t) => T * (9 + 3 * sin(t))); for (const p of [H[0], H[N]]) {g.beginPath(); g.arc(p[0], p[1], 5.5 * T, 0, 7); g.fill();}
	g.restore();
};
