// Style « t4 » (15/12/2026) : textures peintes en canvas pour atteindre la richesse de la référence
// (docs/veille/2026-12-15-black-orb-analyse.md) : aucune surface en aplat. Tout est procédural et mis en cache.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
export type G = CanvasRenderingContext2D;
export const toile = (cle: string, w: number, h: number, dessin: (g: G) => void, rep?: [number, number], couleur = true) => {
	let t = cache.get(cle);
	if (!t) {
		const c = document.createElement("canvas"); c.width = w; c.height = h;
		const g = c.getContext("2d")!; dessin(g);
		t = new THREE.CanvasTexture(c);
		if (couleur) t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		if (rep) {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);}
		cache.set(cle, t);
	}
	return t;
};
/** Générateur pseudo-aléatoire à graine (mulberry32). */
export const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const hex = (c: string) => {const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];};
export const nuance = (c: string, k: number, dr = 0, dg = 0, db = 0) => {
	const [r, g, b] = hex(c);
	const f = (v: number, d: number) => Math.max(0, Math.min(255, Math.round(v * k + d)));
	return `rgb(${f(r, dr)},${f(g, dg)},${f(b, db)})`;
};
export const melange = (a: string, b: string, k: number) => {
	const A = hex(a), B = hex(b);
	return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};
/** Grain : petits points clairs et sombres, pour qu'aucune surface ne soit unie. */
export const grain = (g: G, x: number, y: number, w: number, h: number, n: number, r: () => number, force = 0.08, taille = 3) => {
	for (let i = 0; i < n; i++) {
		g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${force * r()})` : `rgba(255,255,255,${force * r()})`;
		const s = 1 + r() * taille;
		g.fillRect(x + r() * w, y + r() * h, s, s);
	}
};
/** Trame de tissu : fines lignes croisées. */
export const trame = (g: G, x: number, y: number, w: number, h: number, pas = 4, force0 = 0.07) => {
	const force = force0 * 1.7;
	g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
	g.lineWidth = 1;
	for (let i = 0; i < w; i += pas) {g.strokeStyle = `rgba(0,0,0,${force})`; g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke();}
	for (let j = 0; j < h; j += pas) {g.strokeStyle = `rgba(255,255,255,${force * 0.8})`; g.beginPath(); g.moveTo(x, y + j); g.lineTo(x + w, y + j); g.stroke();}
	g.restore();
};

// ---------------------------------------------------------------- matériaux de décor
/** Pierre de taille : moellons de teintes variées, joints sombres, arête claire en haut, ombre en bas. */
export const pierre = (cle: string, teintes: string[], joint: string, rep: [number, number], rangs = 8) => {
	const dessin = (bosse: boolean) => (g: G) => {
		const r = alea(7 + cle.length * 13), S = 1024, H = S / rangs;
		g.fillStyle = bosse ? "#000" : joint; g.fillRect(0, 0, S, S);
		for (let j = 0; j < rangs; j++) {
			let x = -r() * 120;
			const y = j * H;
			while (x < S) {
				const w = 90 + r() * 110, c = teintes[Math.floor(r() * teintes.length)], k = 0.86 + r() * 0.28, v = 190 + r() * 65;
				for (const xx of [x, x - S]) {
					if (bosse) {g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(xx + 5, y + 5, w - 10, H - 10); continue;}
					g.fillStyle = nuance(c, k); g.fillRect(xx + 3, y + 3, w - 6, H - 6);
					g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(xx + 3, y + 3, w - 6, 5);
					g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(xx + 3, y + H - 9, w - 6, 6);
				}
				x += w;
			}
		}
		grain(g, 0, 0, S, S, bosse ? 4000 : 9000, r, bosse ? 0.2 : 0.10, bosse ? 5 : 4);
	};
	return {map: toile(`pierre-${cle}`, 1024, 1024, dessin(false), rep), bumpMap: toile(`pierre-b-${cle}`, 1024, 1024, dessin(true), rep, false)};
};
/** Bois : planches, veines, nœuds. `vertical` = lames debout. */
export const bois = (cle: string, teinte: string, rep: [number, number], planches = 6, vertical = true) => toile(`bois-${cle}`, 512, 512, (g) => {
	const r = alea(31 + cle.length * 7), W = 512 / planches;
	if (!vertical) {g.translate(256, 256); g.rotate(Math.PI / 2); g.translate(-256, -256);}
	for (let i = 0; i < planches; i++) {
		const k = 0.82 + r() * 0.34;
		g.fillStyle = nuance(teinte, k); g.fillRect(i * W, 0, W, 512);
		for (let v = 0; v < 14; v++) {
			g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 1.5;
			const x0 = i * W + r() * W; g.beginPath(); g.moveTo(x0, 0);
			for (let y = 0; y <= 512; y += 64) g.lineTo(x0 + (r() - 0.5) * 7, y);
			g.stroke();
		}
		g.fillStyle = "rgba(0,0,0,0.38)"; g.fillRect(i * W, 0, 3, 512);
		g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(i * W + 3, 0, 2, 512);
	}
	grain(g, 0, 0, 512, 512, 2500, r, 0.07, 3);
}, rep);
/** Crépi : enduit ocre à taches et griffures. */
export const crepi = (cle: string, teinte: string, rep: [number, number]) => toile(`crepi-${cle}`, 512, 512, (g) => {
	const r = alea(91 + cle.length);
	g.fillStyle = teinte; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 60; i++) {
		g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${0.03 + r() * 0.04})` : `rgba(255,255,255,${0.03 + r() * 0.04})`;
		g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 70, 10 + r() * 40, r() * 3, 0, 7); g.fill();
	}
	grain(g, 0, 0, 512, 512, 7000, r, 0.09, 3);
}, rep);
/** Damier de marbre veiné (2 × 2 cases par tuile). */
export const damier = (cle: string, a: string, b: string, rep: [number, number]) => toile(`damier-${cle}`, 512, 512, (g) => {
	const r = alea(5 + cle.length);
	for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
		const c = (i + j) % 2 ? a : b, x = i * 256, y = j * 256;
		g.fillStyle = c; g.fillRect(x, y, 256, 256);
		g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip();
		for (let v = 0; v < 7; v++) {
			g.strokeStyle = (i + j) % 2 ? `rgba(40,50,90,${0.10 + r() * 0.14})` : `rgba(255,255,255,${0.10 + r() * 0.16})`; g.lineWidth = 1 + r() * 2;
			let px = x + r() * 256, py = y + r() * 256; g.beginPath(); g.moveTo(px, py);
			for (let s = 0; s < 6; s++) {px += (r() - 0.5) * 110; py += (r() - 0.5) * 110; g.lineTo(px, py);}
			g.stroke();
		}
		g.restore();
		g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, 253, 253);
	}
	grain(g, 0, 0, 512, 512, 2500, r, 0.05, 3);
}, rep);
/** Dallage de pierre irrégulier (arène, cour). */
export const dalles = (cle: string, teintes: string[], joint: string, rep: [number, number]) => toile(`dalles-${cle}`, 1024, 1024, (g) => {
	const r = alea(77 + cle.length);
	g.fillStyle = joint; g.fillRect(0, 0, 1024, 1024);
	const N = 5, C = 1024 / N;
	for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
		const k = 0.85 + r() * 0.3, c = teintes[Math.floor(r() * teintes.length)];
		g.fillStyle = nuance(c, k);
		const d = 5;
		g.beginPath(); g.moveTo(i * C + d + r() * 6, j * C + d + r() * 6); g.lineTo((i + 1) * C - d - r() * 6, j * C + d + r() * 6);
		g.lineTo((i + 1) * C - d - r() * 6, (j + 1) * C - d - r() * 6); g.lineTo(i * C + d + r() * 6, (j + 1) * C - d - r() * 6); g.closePath(); g.fill();
		if (r() < 0.45) {g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.beginPath(); let x = i * C + r() * C, y = j * C + 10; g.moveTo(x, y);
			for (let s = 0; s < 5; s++) {x += (r() - 0.5) * 60; y += C / 6; g.lineTo(x, y);} g.stroke();}
	}
	grain(g, 0, 0, 1024, 1024, 9000, r, 0.09, 4);
}, rep);
/** Vitrail en grille : carreaux de couleurs vives, un losange au centre de chacun, plombs sombres. Émissif. */
export const vitrail = (cle: string, cols: number, rangs: number, palette: string[]) => toile(`vitrail-${cle}`, cols * 96, rangs * 96, (g) => {
	const r = alea(17 + cle.length * 3);
	g.fillStyle = "#1a1430"; g.fillRect(0, 0, cols * 96, rangs * 96);
	for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) {
		const c = palette[Math.floor(r() * palette.length)]; let c2 = palette[Math.floor(r() * palette.length)]; if (c2 === c) c2 = "#fff3b0";
		const x = i * 96, y = j * 96;
		const d = g.createLinearGradient(x, y, x + 96, y + 96); d.addColorStop(0, nuance(c, 1.15)); d.addColorStop(1, nuance(c, 0.85));
		g.fillStyle = d; g.fillRect(x + 5, y + 5, 86, 86);
		g.fillStyle = c2; g.beginPath(); g.moveTo(x + 48, y + 26); g.lineTo(x + 70, y + 48); g.lineTo(x + 48, y + 70); g.lineTo(x + 26, y + 48); g.closePath(); g.fill();
	}
});
/** Rosace : anneaux de quartiers colorés autour d'un cœur doré. */
export const rosace = (palette: string[]) => toile("rosace", 768, 768, (g) => {
	const r = alea(3), C = 384;
	g.clearRect(0, 0, 768, 768);
	g.fillStyle = "#1a1430"; g.beginPath(); g.arc(C, C, 380, 0, 7); g.fill();
	const anneaux: [number, number, number][] = [[370, 270, 16], [262, 150, 12], [144, 60, 8]];
	anneaux.forEach(([R1, R0, n]) => {
		for (let i = 0; i < n; i++) {
			const a0 = (i / n) * Math.PI * 2 + 0.03, a1 = ((i + 1) / n) * Math.PI * 2 - 0.03;
			g.fillStyle = palette[Math.floor(r() * palette.length)];
			g.beginPath(); g.arc(C, C, R1, a0, a1); g.arc(C, C, R0, a1, a0, true); g.closePath(); g.fill();
		}
	});
	g.fillStyle = "#ffd94a"; g.beginPath(); g.arc(C, C, 52, 0, 7); g.fill();
});
/** Dégradé vertical (ciel). */
export const degrade = (cle: string, arrets: [number, string][]) => toile(`deg-${cle}`, 16, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512); arrets.forEach(([p, c]) => d.addColorStop(p, c));
	g.fillStyle = d; g.fillRect(0, 0, 16, 512);
});
/** Halo rond doux (flammes, étoiles, lune) : blanc au centre, transparent au bord. */
export const halo = () => toile("halo", 256, 256, (g) => {
	const d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
	d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.55)"); d.addColorStop(0.6, "rgba(255,255,255,0.12)"); d.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
});
