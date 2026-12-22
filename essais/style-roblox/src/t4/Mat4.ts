// Matières des décors t4 (15/12/2026) : textures peintes en canvas AVEC relief (normal map calculée depuis une carte
// de hauteur dessinée en même temps). Les UV des décors sont en unités du monde (voir Archi4 : `boite`, murs extrudés),
// donc `tuile` = taille en unités couverte par une répétition de la texture. Tout est procédural, sans fichier externe.
import * as THREE from "three";
import {alea, nuance, melange, G} from "./Tex4";

const hache = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
const toileC = (w: number, h: number) => {const c = document.createElement("canvas"); c.width = w; c.height = h; return c;};
const rgb = (v: number) => `rgb(${v | 0},${v | 0},${v | 0})`;

/** Normal map (espace tangent) depuis une carte de hauteur en niveaux de gris ; `force` = pente. Bords bouclés. */
export const normale = (h: HTMLCanvasElement, force = 3) => {
	const W = h.width, H = h.height, d = h.getContext("2d")!.getImageData(0, 0, W, H).data;
	const c = toileC(W, H), g = c.getContext("2d")!, o = g.createImageData(W, H);
	const v = (x: number, y: number) => d[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const dx = (v(x + 1, y) - v(x - 1, y)) * force, dy = (v(x, y + 1) - v(x, y - 1)) * force;
		let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
		const i = (y * W + x) * 4; o.data[i] = (nx * 0.5 + 0.5) * 255; o.data[i + 1] = (ny * 0.5 + 0.5) * 255; o.data[i + 2] = (nz * 0.5 + 0.5) * 255; o.data[i + 3] = 255;
	}
	g.putImageData(o, 0, 0);
	return c;
};

export type Jeu = {couleur: HTMLCanvasElement; relief: HTMLCanvasElement};
const jeux = new Map<string, Jeu>();
/** Dessine la couleur et la hauteur d'une matière en même temps (`c` = couleur, `h` = hauteur, 0 creux … 255 saillant). */
export const jeu = (cle: string, W: number, H: number, dessin: (c: G, h: G, r: () => number) => void, force = 3): Jeu => {
	let j = jeux.get(cle);
	if (!j) {
		const a = toileC(W, H), b = toileC(W, H), r = alea(hache(cle));
		const h = b.getContext("2d")!; h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
		dessin(a.getContext("2d")!, h, r);
		j = {couleur: a, relief: normale(b, force)}; jeux.set(cle, j);
	}
	return j;
};
/** Petits points clairs et sombres « pierre Roblox » (sur la couleur ET la hauteur). */
export const mouchete = (c: G, h: G | null, x: number, y: number, w: number, hh: number, n: number, r: () => number, force = 0.12, taille = 3) => {
	for (let i = 0; i < n; i++) {
		const s = 1 + r() * taille, px = x + r() * w, py = y + r() * hh, clair = r() < 0.5;
		c.fillStyle = clair ? `rgba(255,255,255,${force * r()})` : `rgba(0,0,0,${force * 1.3 * r()})`; c.fillRect(px, py, s, s);
		if (h) {h.fillStyle = clair ? `rgba(255,255,255,${0.25 * r()})` : `rgba(0,0,0,${0.35 * r()})`; h.fillRect(px, py, s, s);}
	}
};
/** Bloc en relief : plateau clair, arêtes biseautées descendant vers le joint. */
const bosse = (h: G, x: number, y: number, w: number, hh: number, biseau: number, haut = 215) => {
	const n = Math.max(1, Math.round(biseau));
	for (let k = 0; k <= n; k++) {const v = 70 + (haut - 70) * Math.sqrt(k / n); h.fillStyle = rgb(v); h.fillRect(x + k, y + k, w - 2 * k, hh - 2 * k);}
};

// ---------------------------------------------------------------- pierre de taille
/** Pierre de taille à moellons : assises de hauteurs variables, blocs de largeurs et de teintes variées, mouchetures,
 * éclats, joints creux. `rangs` = assises par tuile. */
export const pierre2 = (cle: string, teintes: string[], joint: string, rangs = 6, S = 1024) => jeu(`p2-${cle}-${rangs}-${S}`, S, S, (c, h, r) => {
	c.fillStyle = joint; c.fillRect(0, 0, S, S); h.fillStyle = rgb(40); h.fillRect(0, 0, S, S);
	mouchete(c, null, 0, 0, S, S, 4000, r, 0.2, 3);
	const Hr = S / rangs, j = Math.max(3, S / 220);
	for (let k = 0; k < rangs; k++) {
		const y = k * Hr;
		let x = -r() * Hr;
		while (x < S) {
			const w = Hr * (0.9 + r() * 1.5), base = teintes[Math.floor(r() * teintes.length)], kk = 0.82 + r() * 0.34;
			for (const xx of [x, x - S]) {
				const bx = xx + j, by = y + j, bw = w - 2 * j, bh = Hr - 2 * j;
				const d = c.createLinearGradient(bx, by, bx + bw * 0.4, by + bh);
				d.addColorStop(0, nuance(base, kk * 1.08)); d.addColorStop(1, nuance(base, kk * 0.9));
				c.fillStyle = d; c.beginPath(); c.roundRect(bx, by, bw, bh, j * 0.8); c.fill();
				bosse(h, bx, by, bw, bh, j * 2.2, 200 + r() * 40);
				// taches de teinte à l'intérieur du bloc
				for (let t = 0; t < 3; t++) {c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.07)" : "rgba(255,240,220,0.06)"; c.beginPath(); c.ellipse(bx + r() * bw, by + r() * bh, bw * (0.15 + r() * 0.25), bh * (0.15 + r() * 0.3), 0, 0, 7); c.fill();}
				mouchete(c, h, bx, by, bw, bh, (bw * bh) / 90, r, 0.16, 2.6);
				// éclats d'angle
				if (r() < 0.45) {const cx = r() < 0.5 ? bx : bx + bw, cy = r() < 0.5 ? by : by + bh, s = j * (2 + r() * 4); c.fillStyle = nuance(joint, 1.2); h.fillStyle = rgb(80); for (const g of [c, h]) {g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (cx === bx ? s : -s), cy); g.lineTo(cx, cy + (cy === by ? s : -s)); g.fill();}}
				// fissure
				if (r() < 0.18) {c.strokeStyle = "rgba(0,0,0,0.35)"; h.strokeStyle = rgb(60); c.lineWidth = h.lineWidth = 1.5; let px = bx + r() * bw, py = by; for (const g of [c, h]) {g.beginPath(); g.moveTo(px, py);} for (let s = 0; s < 4; s++) {px += (r() - 0.5) * bw * 0.3; py += bh / 4; c.lineTo(px, py); h.lineTo(px, py);} c.stroke(); h.stroke();}
				// arête haute éclairée
				c.fillStyle = "rgba(255,255,255,0.10)"; c.fillRect(bx + 2, by + 1, bw - 4, j);
				c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(bx + 2, by + bh - j, bw - 4, j);
			}
			x += w;
		}
	}
}, 3.2);

// ---------------------------------------------------------------- dalles irrégulières
/** Dallage irrégulier : grille aux coins décalés (périodique), dalles de teintes variées, fissures, joints creux. */
export const dalles2 = (cle: string, teintes: string[], joint: string, N = 5, S = 1024, fissures = 0.35, decoupe = 0.3) => jeu(`d2-${cle}-${N}-${decoupe}`, S, S, (c, h, r) => {
	c.fillStyle = joint; c.fillRect(0, 0, S, S); h.fillStyle = rgb(35); h.fillRect(0, 0, S, S);
	mouchete(c, null, 0, 0, S, S, 3000, r, 0.25, 3);
	const C = S / N, P: [number, number][][] = [];
	for (let i = 0; i < N; i++) {P.push([]); for (let k = 0; k < N; k++) P[i].push([i * C + (r() - 0.5) * C * 0.42, k * C + (r() - 0.5) * C * 0.42]);}
	const pt = (i: number, k: number): [number, number] => {const a = P[((i % N) + N) % N][((k % N) + N) % N]; return [a[0] + Math.floor(i / N) * S, a[1] + Math.floor(k / N) * S];};
	const j = S / 170;
	for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
		// une dalle sur 4 est coupée en deux (formes variées)
		const coins = [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)];
		const morceaux = r() < decoupe ? [[coins[0], coins[1], coins[2]], [coins[0], coins[2], coins[3]]] : [coins];
		for (const m of morceaux) {
			const base = teintes[Math.floor(r() * teintes.length)], kk = 0.85 + r() * 0.3;
			const cx = m.reduce((s, p) => s + p[0], 0) / m.length, cy = m.reduce((s, p) => s + p[1], 0) / m.length;
			const ins = m.map(([x, y]) => {const dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy); return [x + (dx / l) * j * 1.5, y + (dy / l) * j * 1.5] as [number, number];});
			for (const [ox, oy] of [[0, 0], [-S, 0], [S, 0], [0, -S], [0, S], [-S, -S], [S, S], [-S, S], [S, -S]]) {
				const poly = (g: G, retrait: number) => {g.beginPath(); ins.forEach(([x, y], q) => {const dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy) || 1; const X = x + ox + (dx / l) * retrait, Y = y + oy + (dy / l) * retrait; if (q) g.lineTo(X, Y); else g.moveTo(X, Y);}); g.closePath();};
				const d = c.createLinearGradient(cx + ox - C / 2, cy + oy - C / 2, cx + ox + C / 2, cy + oy + C / 2);
				d.addColorStop(0, nuance(base, kk * 1.07)); d.addColorStop(1, nuance(base, kk * 0.88));
				c.fillStyle = d; poly(c, 0); c.fill();
				for (let b = 0; b < 6; b++) {h.fillStyle = rgb(80 + b * 24); poly(h, b * 1.6); h.fill();}
			}
			mouchete(c, h, cx - C / 2, cy - C / 2, C, C, 500, r, 0.14, 3);
			if (r() < fissures) {
				c.strokeStyle = "rgba(20,15,10,0.45)"; h.strokeStyle = rgb(50); c.lineWidth = h.lineWidth = 2;
				let px = cx + (r() - 0.5) * C * 0.5, py = cy + (r() - 0.5) * C * 0.5; const ang = r() * 6.28;
				c.beginPath(); h.beginPath(); c.moveTo(px, py); h.moveTo(px, py);
				for (let s = 0; s < 5; s++) {px += Math.cos(ang + (r() - 0.5)) * C * 0.1; py += Math.sin(ang + (r() - 0.5)) * C * 0.1; c.lineTo(px, py); h.lineTo(px, py);}
				c.stroke(); h.stroke();
			}
		}
	}
}, 3);

/** Dallage en rangées (piste de l'arène, cours) : rangées de dalles de longueurs variées, coins légèrement irréguliers,
 * fissures et épaufrures, joints creux. `rangs` rangées par tuile. */
export const dalles3 = (cle: string, teintes: string[], joint: string, rangs = 5, S = 1024) => jeu(`d3-${cle}-${rangs}`, S, S, (c, h, r) => {
	c.fillStyle = joint; c.fillRect(0, 0, S, S); h.fillStyle = rgb(35); h.fillRect(0, 0, S, S);
	mouchete(c, null, 0, 0, S, S, 3000, r, 0.25, 3);
	const Hr = S / rangs, j = S / 200;
	for (let k = 0; k < rangs; k++) {
		let x = -r() * Hr;
		while (x < S) {
			const w = Hr * (0.8 + r() * 1.4), base = teintes[Math.floor(r() * teintes.length)], kk = 0.84 + r() * 0.32;
			const q = () => (r() - 0.5) * j * 3;
			const pts: [number, number][] = [[x + j + q(), k * Hr + j + q()], [x + w - j + q(), k * Hr + j + q()], [x + w - j + q(), (k + 1) * Hr - j + q()], [x + j + q(), (k + 1) * Hr - j + q()]];
			for (const ox of [0, -S]) {
				const poly = (g: G, d: number) => {g.beginPath(); pts.forEach(([px, py], i) => {const cx = x + w / 2, cy = (k + 0.5) * Hr; const X = px + ox + Math.sign(cx - px) * d, Y = py + Math.sign(cy - py) * d; if (i) g.lineTo(X, Y); else g.moveTo(X, Y);}); g.closePath();};
				const d = c.createLinearGradient(x + ox, k * Hr, x + ox + w, (k + 1) * Hr); d.addColorStop(0, nuance(base, kk * 1.07)); d.addColorStop(1, nuance(base, kk * 0.9));
				c.fillStyle = d; poly(c, 0); c.fill();
				for (let b = 0; b < 6; b++) {h.fillStyle = rgb(90 + b * 22); poly(h, b * 1.8); h.fill();}
				mouchete(c, h, x + ox, k * Hr, w, Hr, (w * Hr) / 120, r, 0.13, 3);
				if (r() < 0.3) {c.strokeStyle = "rgba(20,15,10,0.4)"; h.strokeStyle = rgb(50); c.lineWidth = h.lineWidth = 2; let px = x + ox + w * (0.2 + r() * 0.6), py = k * Hr + j * 2; c.beginPath(); h.beginPath(); c.moveTo(px, py); h.moveTo(px, py); for (let s = 0; s < 5; s++) {px += (r() - 0.5) * Hr * 0.3; py += Hr / 5.5; c.lineTo(px, py); h.lineTo(px, py);} c.stroke(); h.stroke();}
				c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(x + ox + j * 2, k * Hr + j * 1.5, w - j * 4, j);
			}
			x += w;
		}
	}
}, 3);

// ---------------------------------------------------------------- bois
/** Planches de bois : veines, nœuds, joints creux. `vertical` = lames debout. */
export const bois2 = (cle: string, teinte: string, planches = 6, S = 512, vertical = true) => jeu(`b2-${cle}-${planches}-${vertical}`, S, S, (c, h, r) => {
	if (!vertical) for (const g of [c, h]) {g.translate(S / 2, S / 2); g.rotate(Math.PI / 2); g.translate(-S / 2, -S / 2);}
	const W = S / planches;
	for (let i = 0; i < planches; i++) {
		const k = 0.78 + r() * 0.4, x = i * W;
		c.fillStyle = nuance(teinte, k); c.fillRect(x, 0, W, S);
		h.fillStyle = rgb(190 + r() * 30); h.fillRect(x, 0, W, S);
		const coupe = r() * S; // bout de planche
		for (let v = 0; v < 16; v++) {
			c.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; c.lineWidth = 1 + r() * 1.8;
			const x0 = x + r() * W; c.beginPath(); c.moveTo(x0, 0);
			for (let y = 0; y <= S; y += 32) c.lineTo(x0 + Math.sin(y * 0.02 + v) * 2 + (r() - 0.5) * 3, y);
			c.stroke();
		}
		if (r() < 0.5) {const ny = r() * S, nx = x + W * (0.3 + r() * 0.4); c.fillStyle = "rgba(40,20,8,0.45)"; c.beginPath(); c.ellipse(nx, ny, W * 0.12, W * 0.2, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(40,20,8,0.25)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(nx, ny, W * 0.2, W * 0.34, 0, 0, 7); c.stroke();}
		c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(x, 0, 3, S); c.fillRect(x, coupe, W, 3);
		c.fillStyle = "rgba(255,230,190,0.10)"; c.fillRect(x + 3, 0, 2, S);
		h.fillStyle = rgb(40); h.fillRect(x, 0, 3, S); h.fillRect(x, coupe, W, 3);
		// clous
		for (const yy of [coupe + 10, coupe - 10]) for (const xx of [x + 8, x + W - 8]) {c.fillStyle = "rgba(30,25,25,0.8)"; c.fillRect(xx - 2, ((yy % S) + S) % S - 2, 4, 4);}
	}
	mouchete(c, null, 0, 0, S, S, 2500, r, 0.08, 2);
}, 2.5);

// ---------------------------------------------------------------- enduit
/** Enduit (crépi) : taches, griffures, grain fin, petits manques qui laissent voir la pierre. */
export const enduit = (cle: string, teinte: string, S = 512) => jeu(`e2-${cle}`, S, S, (c, h, r) => {
	c.fillStyle = teinte; c.fillRect(0, 0, S, S); h.fillStyle = rgb(150); h.fillRect(0, 0, S, S);
	for (let i = 0; i < 90; i++) {
		const x = r() * S, y = r() * S, rx = 20 + r() * 80, ry = 10 + r() * 50, a = r() * 3, clair = r() < 0.5;
		c.fillStyle = clair ? `rgba(255,245,220,${0.03 + r() * 0.05})` : `rgba(60,30,10,${0.03 + r() * 0.06})`;
		h.fillStyle = clair ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
		for (const g of [c, h]) {g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill();}
	}
	for (let i = 0; i < 6; i++) {const x = r() * S, y = r() * S, w = 20 + r() * 40, hh = 10 + r() * 22; c.fillStyle = nuance(teinte, 0.7); c.fillRect(x, y, w, hh); h.fillStyle = rgb(90); h.fillRect(x, y, w, hh); for (let b = 0; b < 3; b++) {c.fillStyle = nuance("#8a7a6a", 0.9 + r() * 0.3); c.fillRect(x + b * w / 3 + 1, y + 1, w / 3 - 2, hh / 2 - 1);}}
	mouchete(c, h, 0, 0, S, S, 9000, r, 0.1, 2);
}, 2);

// ---------------------------------------------------------------- toiture
/** Ardoises (toits coniques des tours) : rangées décalées d'écailles, teintes ardoise variées, chaque rang recouvre le suivant. */
export const ardoises = (cle: string, teintes: string[], rangs = 10, S = 512) => jeu(`a2-${cle}`, S, S, (c, h, r) => {
	const Hr = S / rangs, W = Hr * 0.9;
	c.fillStyle = "#15161c"; c.fillRect(0, 0, S, S);
	for (let k = rangs - 1; k >= 0; k--) {
		const y = k * Hr, dec = (k % 2) * W / 2;
		for (let x = -W; x < S + W; x += W) {
			const base = teintes[Math.floor(r() * teintes.length)], kk = 0.85 + r() * 0.3, X = x + dec;
			const d = c.createLinearGradient(0, y, 0, y + Hr * 1.25); d.addColorStop(0, nuance(base, kk * 0.75)); d.addColorStop(1, nuance(base, kk * 1.1));
			c.fillStyle = d; c.beginPath(); c.roundRect(X + 2, y, W - 4, Hr * 1.25, [0, 0, W * 0.45, W * 0.45]); c.fill();
			const e = h.createLinearGradient(0, y, 0, y + Hr * 1.25); e.addColorStop(0, rgb(60)); e.addColorStop(1, rgb(230));
			h.fillStyle = e; h.beginPath(); h.roundRect(X + 2, y, W - 4, Hr * 1.25, [0, 0, W * 0.45, W * 0.45]); h.fill();
			mouchete(c, null, X, y, W, Hr, 30, r, 0.12, 2);
		}
	}
}, 3);
/** Tuiles canal (toits du village) : bandes ondulées. */
export const tuiles = (cle: string, teinte: string, rangs = 8, S = 512) => jeu(`t2-${cle}`, S, S, (c, h, r) => {
	const Hr = S / rangs, W = S / 10;
	for (let k = 0; k < rangs; k++) for (let i = 0; i < 10; i++) {
		const x = i * W, y = k * Hr, kk = 0.8 + r() * 0.35;
		const d = c.createLinearGradient(x, 0, x + W, 0); d.addColorStop(0, nuance(teinte, kk * 0.7)); d.addColorStop(0.5, nuance(teinte, kk * 1.15)); d.addColorStop(1, nuance(teinte, kk * 0.7));
		c.fillStyle = d; c.fillRect(x, y, W, Hr);
		const e = h.createLinearGradient(x, 0, x + W, 0); e.addColorStop(0, rgb(60)); e.addColorStop(0.5, rgb(230)); e.addColorStop(1, rgb(60));
		h.fillStyle = e; h.fillRect(x, y, W, Hr);
		c.fillStyle = "rgba(0,0,0,0.4)"; c.fillRect(x, y + Hr - 4, W, 4); h.fillStyle = rgb(30); h.fillRect(x, y + Hr - 4, W, 4);
	}
	mouchete(c, null, 0, 0, S, S, 3000, r, 0.1, 2);
}, 2.5);

// ---------------------------------------------------------------- marbre
/** Damier de marbre veiné (2 × 2 cases par tuile), joints creux. */
export const damier2 = (cle: string, a: string, b: string, S = 1024) => jeu(`m2-${cle}`, S, S, (c, h, r) => {
	const C = S / 2;
	for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) {
		const fonce = (i + k) % 2 === 1, col = fonce ? a : b, x = i * C, y = k * C;
		const d = c.createLinearGradient(x, y, x + C, y + C); d.addColorStop(0, nuance(col, 1.06)); d.addColorStop(1, nuance(col, 0.9));
		c.fillStyle = d; c.fillRect(x, y, C, C);
		c.save(); c.beginPath(); c.rect(x, y, C, C); c.clip();
		for (let v = 0; v < 10; v++) {
			c.strokeStyle = fonce ? `rgba(160,180,255,${0.08 + r() * 0.16})` : `rgba(90,100,140,${0.06 + r() * 0.14})`; c.lineWidth = 0.8 + r() * 2.5;
			let px = x + r() * C, py = y + r() * C; c.beginPath(); c.moveTo(px, py);
			for (let s = 0; s < 9; s++) {px += (r() - 0.5) * C * 0.3; py += (r() - 0.5) * C * 0.3; c.lineTo(px, py);}
			c.stroke();
		}
		for (let n = 0; n < 6; n++) {c.fillStyle = fonce ? "rgba(255,255,255,0.04)" : "rgba(0,0,40,0.04)"; c.beginPath(); c.ellipse(x + r() * C, y + r() * C, C * 0.3, C * 0.12, r() * 3, 0, 7); c.fill();}
		c.restore();
		bosse(h, x, y, C, C, 6, 220);
		c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(x, y, C, 3); c.fillRect(x, y, 3, C);
	}
	mouchete(c, null, 0, 0, S, S, 1500, r, 0.05, 2);
}, 2.2);

// ---------------------------------------------------------------- tissus et emblèmes
export type Symbole = "etoile" | "flocon" | "eclair" | "montagne" | "goutte" | "oeil" | "feuille" | "flamme" | "cle" | "lune" | "couronne";
/** Symbole blanc des bannières (centré en (x, y), taille s). */
export const symbole = (g: G, sym: Symbole, x: number, y: number, s: number, couleur = "#ffffff") => {
	g.save(); g.translate(x, y); g.fillStyle = couleur; g.strokeStyle = couleur; g.lineCap = "round"; g.lineJoin = "round";
	const P = (pts: number[][]) => {g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a * s, b * s) : g.moveTo(a * s, b * s))); g.closePath(); g.fill();};
	switch (sym) {
		case "etoile": P([[0, -1], [0.22, -0.22], [1, 0], [0.22, 0.22], [0, 1], [-0.22, 0.22], [-1, 0], [-0.22, -0.22]]); break;
		case "eclair": P([[0.25, -1], [-0.45, 0.1], [0, 0.1], [-0.25, 1], [0.45, -0.15], [0, -0.15]]); break;
		case "montagne": P([[-1, 0.7], [-0.3, -0.5], [0.05, 0.05], [0.4, -0.75], [1, 0.7]]); break;
		case "goutte": g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, 0, s * 0.7, s, 0, s); g.bezierCurveTo(-s * 0.7, s, -s * 0.9, 0, 0, -s); g.fill(); break;
		case "oeil": g.beginPath(); g.arc(0, 0, s * 0.8, 0, 7); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, s * 0.45, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; g.beginPath(); g.arc(0, 0, s * 0.2, 0, 7); g.fill(); break;
		case "feuille": g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.9, 0, 0, s); g.quadraticCurveTo(-s * 0.9, 0, 0, -s); g.fill(); break;
		case "flamme": g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.4, -s * 0.3, s * 0.9, 0, s * 0.6, s * 0.6); g.quadraticCurveTo(0, s * 1.05, -s * 0.6, s * 0.6); g.bezierCurveTo(-s * 0.9, 0, -s * 0.2, -s * 0.2, 0, -s); g.fill(); break;
		case "flocon": g.lineWidth = s * 0.16; for (let k = 0; k < 6; k++) {g.save(); g.rotate((k * Math.PI) / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); g.moveTo(0, -s * 0.55); g.lineTo(s * 0.25, -s * 0.8); g.moveTo(0, -s * 0.55); g.lineTo(-s * 0.25, -s * 0.8); g.stroke(); g.restore();} break;
		case "cle": g.lineWidth = s * 0.2; g.beginPath(); g.arc(0, -s * 0.55, s * 0.35, 0, 7); g.stroke(); g.fillRect(-s * 0.1, -s * 0.2, s * 0.2, s * 1.15); g.fillRect(0, s * 0.55, s * 0.4, s * 0.15); g.fillRect(0, s * 0.8, s * 0.3, s * 0.15); break;
		case "lune": g.beginPath(); g.arc(0, 0, s * 0.8, 0, 7); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(s * 0.38, -s * 0.2, s * 0.68, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; break;
		case "couronne": P([[-1, 0.6], [-1, -0.5], [-0.5, 0.05], [0, -0.8], [0.5, 0.05], [1, -0.5], [1, 0.6]]); break;
	}
	g.restore();
};
/** Bannière : champ de couleur tissé, bordure d'or, symbole blanc. Toile 256 × 512 (haut = haut de la bannière). */
export const banniere2 = (couleur: string, sym: Symbole | null, bord = "#f0c030", S = 256) => jeu(`ban-${couleur}-${sym}-${bord}`, S, S * 2, (c, h) => {
	const W = S, H = S * 2, r = alea(3);
	const d = c.createLinearGradient(0, 0, W, 0); d.addColorStop(0, nuance(couleur, 0.85)); d.addColorStop(0.5, nuance(couleur, 1.08)); d.addColorStop(1, nuance(couleur, 0.85));
	c.fillStyle = bord; c.fillRect(0, 0, W, H); c.fillStyle = d; c.fillRect(W * 0.07, 0, W * 0.86, H * 0.93);
	c.fillStyle = nuance(couleur, 0.7); c.fillRect(0, H * 0.04, W, H * 0.02);
	if (sym) symbole(c, sym, W / 2, H * 0.42, W * 0.27, "#fbf6ea");
	c.globalAlpha = 0.6; for (let y = 0; y < H; y += 3) {c.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.04})`; c.fillRect(0, y, W, 1);} for (let x = 0; x < W; x += 3) {c.fillStyle = "rgba(255,255,255,0.04)"; c.fillRect(x, 0, 1, H);} c.globalAlpha = 1;
	h.fillStyle = rgb(128); h.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 3) {h.fillStyle = rgb(110); h.fillRect(0, y, W, 1);}
}, 1.2);
/** Toile rayée (dais de la loge, auvents) : bandes de deux couleurs, ourlet. */
export const rayure = (a: string, b: string, n = 8, S = 256) => jeu(`ray-${a}-${b}-${n}`, S, S, (c, h, r) => {
	const W = S / n;
	for (let i = 0; i < n; i++) {c.fillStyle = i % 2 ? b : a; c.fillRect(i * W, 0, W, S); const d = c.createLinearGradient(i * W, 0, i * W + W, 0); d.addColorStop(0, "rgba(0,0,0,0.18)"); d.addColorStop(0.5, "rgba(255,255,255,0.08)"); d.addColorStop(1, "rgba(0,0,0,0.18)"); c.fillStyle = d; c.fillRect(i * W, 0, W, S);}
	h.fillStyle = rgb(128); h.fillRect(0, 0, S, S); mouchete(c, null, 0, 0, S, S, 800, r, 0.06, 2);
}, 1);
/** Tapis rond à anneaux (chaumière). */
export const tapisRond = () => jeu("tapis-rond2", 512, 512, (c, h, r) => {
	const cols = ["#9a2a22", "#e0a83a", "#2a4a8a", "#e8d8b0", "#9a2a22", "#e0a83a", "#2a4a8a", "#9a2a22"];
	c.fillStyle = "#3a1a10"; c.fillRect(0, 0, 512, 512); h.fillStyle = rgb(128); h.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 12; i++) {c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(256, 256, 252 - i * 21, 0, 7); c.fill(); h.fillStyle = rgb(i % 2 ? 150 : 110); h.beginPath(); h.arc(256, 256, 252 - i * 21, 0, 7); h.fill();}
	for (let a = 0; a < 360; a += 3) {c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 1; c.beginPath(); c.moveTo(256, 256); c.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); c.stroke();}
	mouchete(c, h, 0, 0, 512, 512, 5000, r, 0.12, 2);
}, 1.5);
/** Courtepointe rapiécée (lit). */
export const courtepointe = () => jeu("courtepointe", 512, 512, (c, h, r) => {
	const cols = ["#8a3a2a", "#3a5a8a", "#c8a050", "#5a7a3a", "#a06a8a", "#e0d0b0"];
	h.fillStyle = rgb(128); h.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) {
		c.fillStyle = nuance(cols[Math.floor(r() * 6)], 0.85 + r() * 0.3); c.fillRect(i * 85, k * 85, 85, 85);
		c.strokeStyle = "rgba(255,240,200,0.5)"; c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeRect(i * 85 + 6, k * 85 + 6, 73, 73); c.setLineDash([]);
		bosse(h, i * 85, k * 85, 85, 85, 12, 190);
	}
	mouchete(c, null, 0, 0, 512, 512, 4000, r, 0.1, 2);
}, 2);

// ---------------------------------------------------------------- matériaux
const cacheM = new Map<string, THREE.Material>();
const tex = (cv: HTMLCanvasElement, tuile: [number, number], couleur: boolean) => {
	const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tuile[0], 1 / tuile[1]);
	t.anisotropy = 8; if (couleur) t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** Matériau de décor à UV en unités du monde : `tuile` = taille (largeur, hauteur) en unités d'une répétition. */
export const matJeu = (cle: string, j: Jeu, tuile: number | [number, number], o: {rug?: number; metal?: number; relief?: number; teinte?: string; emissif?: number; double?: boolean} = {}) => {
	const T: [number, number] = typeof tuile === "number" ? [tuile, tuile] : tuile;
	const k = `${cle}-${T.join("x")}-${JSON.stringify(o)}`;
	let m = cacheM.get(k);
	if (!m) {
		const map = tex(j.couleur, T, true);
		const s = new THREE.MeshStandardMaterial({map, normalMap: tex(j.relief, T, false), roughness: o.rug ?? 0.88, metalness: o.metal ?? 0, color: o.teinte ?? "#ffffff", side: o.double ? THREE.DoubleSide : THREE.FrontSide});
		s.normalScale.set(o.relief ?? 1, o.relief ?? 1);
		if (o.emissif) {s.emissive.set("#ffffff"); s.emissiveMap = map; s.emissiveIntensity = o.emissif;}
		m = s; cacheM.set(k, m);
	}
	return m as THREE.MeshStandardMaterial;
};
/** Couleur unie mate (fer, or, cire) mise en cache. */
export const matUni = (c: string, rug = 0.7, metal = 0, emissif = 0, double = false) => {
	const k = `uni-${c}-${rug}-${metal}-${emissif}-${double}`;
	let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emissif ? c : "#000000", emissiveIntensity: emissif, side: double ? THREE.DoubleSide : THREE.FrontSide}); cacheM.set(k, m);}
	return m as THREE.MeshStandardMaterial;
};
/** Matière émissive « plus que blanche » (halo), sans éclairage. */
export const matLumi = (c: string, force = 2, transparent = false) => {
	const k = `lumi-${c}-${force}-${transparent}`;
	let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(force), toneMapped: false, transparent, fog: false}); cacheM.set(k, m);}
	return m;
};

// ---------------------------------------------------------------- palettes (relevées sur la référence)
export const PAL = {
	/** pierre brune chaude de la grande salle */
	salle: ["#6e6258", "#7c6e62", "#625850", "#8a7c6e", "#6a5e54", "#948678", "#5a524c"],
	/** pierre gris-beige de l'arène (ocre au soleil) */
	arene: ["#8e8478", "#9e9486", "#7e766c", "#a89c8a", "#857a6e", "#b0a490"],
	/** dalles du sol de l'arène */
	sol: ["#a49886", "#b2a690", "#958a7a", "#bcae96", "#8c8272"],
	/** pierre gris-bleu des extérieurs de nuit (façade, rempart) */
	bleue: ["#6a6e82", "#7a7e92", "#5e6276", "#868aa0", "#70748a", "#8e90a4"],
	/** piliers ocre */
	ocre: ["#b49a6c", "#c2a878", "#a68c5e", "#cdb487"],
	ardoise: ["#3e4a6a", "#4a5678", "#36405e", "#56618a", "#2e3854"],
	ardoiseNuit: ["#2a3460", "#343e70", "#222a50", "#3c4880"],
	maisons: ["#8a5a3a", "#c97a4a", "#3a4a6a", "#5a3a2a"],
};
export {melange};
