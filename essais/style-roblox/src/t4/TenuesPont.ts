// Tenues de « Le pont d'une seule fois » (v08, ville-absurde, 19/12/2026), habit `{type: "mesure", modele}` : peintes ici et
// enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Même facture que `TenuesHiver.ts` / `TenuesLutins.ts`
// (un aplat, une trame, un accent). Repères logiques : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512 (main
// peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas). Jupes : toile 1024 × 512, le HAUT du canevas est l'ourlet.
// Les tenues d'été montrent la peau (manches courtes, jambes nues) : les modèles qui en ont besoin sont créés à la demande avec la
// couleur de peau dans leur nom (`modeleEte(...)`), la toile d'un modèle ne recevant pas la peau.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import "./TenuesLutins";

export const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.07); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
export const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
export const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
/** Peau nue (bras, jambes) : aplat légèrement ombré sur les bords, grain fin. */
export const peauNue = (g: G, x: number, y: number, w: number, h: number, c: string, seed: number) => {
	g.fillStyle = c; g.fillRect(x, y, w, h);
	const d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, "rgba(120,60,40,0.10)"); d.addColorStop(0.5, "rgba(255,255,255,0.04)"); d.addColorStop(1, "rgba(120,60,40,0.10)");
	g.fillStyle = d; g.fillRect(x, y, w, h); grain(g, x, y, w, h, Math.round(w * h / 90), alea(seed), 0.03, 2);
};
/** Torsades de tricot (pull, bonnet) : colonnes de « 8 » en relief clair / ombre, séparées par des côtes. */
export const torsades = (g: G, x0: number, y0: number, w: number, h: number, c: string, pas = 64) => {
	for (let x = x0; x < x0 + w; x += pas) {
		g.fillStyle = nuance(c, 0.78); g.fillRect(x, y0, 6, h); g.fillRect(x + pas - 10, y0, 4, h);
		for (let y = y0 - 20; y < y0 + h; y += 40) {
			for (const [sx, k] of [[1, 1.18], [-1, 0.8]] as [number, number][]) {
				g.strokeStyle = nuance(c, k); g.lineWidth = 9; g.lineCap = "round"; g.beginPath();
				g.moveTo(x + pas / 2 - sx * 14, y); g.bezierCurveTo(x + pas / 2 - sx * 14, y + 16, x + pas / 2 + sx * 14, y + 24, x + pas / 2 + sx * 14, y + 40); g.stroke();
			}
		}
		// petites mailles entre les torsades
		for (let y = y0; y < y0 + h; y += 12) {g.fillStyle = nuance(c, 1.1); g.fillRect(x + 8, y, 4, 6); g.fillRect(x + pas - 16, y + 6, 4, 6);}
	}
};
/** Doudoune matelassée : bandes horizontales bombées (clair au milieu, sombre aux coutures). */
export const matelasse = (g: G, w: number, h: number, c: string, pas = 64, y0 = 0) => {
	for (let y = y0; y < h; y += pas) {
		const d = g.createLinearGradient(0, y, 0, y + pas); d.addColorStop(0, nuance(c, 0.72)); d.addColorStop(0.18, nuance(c, 1.0)); d.addColorStop(0.45, nuance(c, 1.14)); d.addColorStop(0.85, nuance(c, 0.92)); d.addColorStop(1, nuance(c, 0.66));
		g.fillStyle = d; g.fillRect(0, y, w, pas);
		g.strokeStyle = nuance(c, 0.55); g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, y + 1); g.lineTo(w, y + 1); g.stroke(); g.setLineDash([]);
	}
};
/** Fourrure blanche (bottes fourrées, cols). */
export const fourrure = (g: G, x0: number, y0: number, w: number, h: number, seed = 5, c = "#f4efe6") => {
	const r = alea(seed); g.fillStyle = c; g.fillRect(x0, y0, w, h);
	for (let i = 0; i < (w * h) / 50; i++) {g.fillStyle = nuance(c, 0.84 + r() * 0.18); g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 5 + r() * 7, 3 + r() * 4, r() * 3, 0, 7); g.fill();}
};
export const fleurette = (g: G, x: number, y: number, s: number, c: string, coeur: string) => {
	g.fillStyle = c; for (let i = 0; i < 5; i++) {const a = (i / 5) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.5, s * 0.32, a, 0, 7); g.fill();}
	g.fillStyle = coeur; g.beginPath(); g.arc(x, y, s * 0.26, 0, 7); g.fill();
};
export const feuille = (g: G, x: number, y: number, s: number, a: number, c: string) => {g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s, s * 0.36, 0, 0, 7); g.fill(); g.strokeStyle = nuance(c, 0.7); g.lineWidth = 2; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore();};

// ---------------------------------------------------------------- Lou : doudoune longue bleu ciel matelassée, moufles, bottes fourrées
const LOU = {doudoune: "#8cc4ec", fonce: "#5a96c8", zip: "#e8eef4", bas: "#3a4a6a", botte: "#6a4228"};
MODELES_TENUE.louDoudoune = {
	torse: (g, dos) => {
		matelasse(g, 512, 512, LOU.doudoune, 64);
		if (!dos) {
			g.fillStyle = LOU.fonce; g.fillRect(248, 0, 16, 512); g.fillStyle = LOU.zip; for (let y = 4; y < 512; y += 10) g.fillRect(252, y, 8, 5);
			g.fillStyle = "#c8d2dc"; g.fillRect(244, 40, 24, 30); // tirette
			// poches à rabat
			for (const x of [60, 330]) {g.fillStyle = nuance(LOU.doudoune, 0.82); g.fillRect(x, 330, 120, 16); g.strokeStyle = nuance(LOU.doudoune, 0.6); g.lineWidth = 2; g.strokeRect(x, 330, 120, 16);}
		} else {g.fillStyle = nuance(LOU.doudoune, 0.9); g.beginPath(); g.moveTo(130, 0); g.quadraticCurveTo(256, 150, 382, 0); g.fill();}
	},
	cote: (g) => matelasse(g, 256, 512, LOU.doudoune, 64),
	manche: (g) => {matelasse(g, 256, 396, LOU.doudoune, 56); fourrure(g, 0, 330, 256, 66, 211);},
	jambe: (g) => {fond(g, LOU.bas, 256, 512, 207); g.fillStyle = LOU.botte; g.fillRect(0, 330, 256, 182); fourrure(g, 0, 318, 256, 56, 209); g.fillStyle = nuance(LOU.botte, 0.7); g.fillRect(0, 488, 256, 24);},
};
/** Bas de la doudoune longue (jupe 3D) : mêmes bourrelets, fente devant. */
MODELES_JUPE.louDoudoune = (g) => {
	matelasse(g, 1024, 512, LOU.doudoune, 72, 0);
	g.fillStyle = LOU.fonce; g.fillRect(506, 0, 12, 512); g.fillStyle = LOU.zip; for (let y = 0; y < 512; y += 10) g.fillRect(509, y, 6, 5);
	g.fillStyle = nuance(LOU.doudoune, 0.6); g.fillRect(0, 0, 1024, 14);
};

// ---------------------------------------------------------------- Léo en été : t-shirt jaune soleil, short en jean, tongs
export const JEAN = "#4a6a9a";
const jeanToile = (g: G, x: number, y: number, w: number, h: number, seed: number) => {
	g.fillStyle = JEAN; g.fillRect(x, y, w, h);
	g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 2;
	for (let i = -h; i < w; i += 6) {g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke();} g.restore();
	grain(g, x, y, w, h, Math.round(w * h / 40), alea(seed), 0.07, 2);
};
/** Manche courte (t-shirt, robe) : tissu jusqu'à `y1`, ourlet, peau dessous (la main est peinte par Tenues4). */
export const mancheCourte = (g: G, c: string, peau: string, y1: number, seed: number) => {peauNue(g, 0, 0, 256, 396, peau, seed); fond(g, c, 256, y1, seed + 1); bande(g, y1 - 18, 18, 256, nuance(c, 0.85));};
/** Jambe nue sous un short (jean) jusqu'à `y1`, tong ou sandale en bas. */
export const jambeShort = (g: G, peau: string, y1: number, seed: number, pied: "tong" | "sandale" | "nu" = "tong", bas = JEAN) => {
	peauNue(g, 0, 0, 256, 512, peau, seed);
	if (bas === JEAN) jeanToile(g, 0, 0, 256, y1, seed); else fond(g, bas, 256, y1, seed);
	g.fillStyle = bas === JEAN ? "#dfe6f0" : nuance(bas, 1.25); g.fillRect(0, y1 - 10, 256, 10); // ourlet
	if (pied === "tong") {g.fillStyle = "#2aa0c8"; g.fillRect(0, 492, 256, 20); g.fillStyle = "#1a6a8a"; g.fillRect(118, 440, 20, 56); g.fillRect(60, 470, 136, 10);}
	if (pied === "sandale") {g.fillStyle = "#a8743a"; g.fillRect(0, 494, 256, 18); for (const y of [450, 472]) g.fillRect(30, y, 196, 9);}
};
/** Modèle d'été créé à la demande (la peau est dans le nom) ; renvoie le nom à mettre dans `habit.modele`. */
export const modeleEte = (nom: string, peau: string, f: (peau: string) => (typeof MODELES_TENUE)[string]) => {const k = `${nom}-${peau}`; if (!MODELES_TENUE[k]) MODELES_TENUE[k] = f(peau); return k;};

export const tenueLeoEte = (peau: string) => modeleEte("leoEte", peau, (p) => ({
	torse: (g, dos) => {
		fond(g, "#f2c636", 512, 512, 301);
		if (!dos) {
			// encolure ronde et petit soleil imprimé (rayons orange)
			g.fillStyle = nuance("#f2c636", 0.82); g.beginPath(); g.ellipse(256, 0, 120, 44, 0, 0, Math.PI); g.fill();
			g.fillStyle = "#e8742a"; g.beginPath(); g.arc(256, 230, 46, 0, 7); g.fill();
			g.strokeStyle = "#e8742a"; g.lineWidth = 10; g.lineCap = "round"; for (let i = 0; i < 10; i++) {const a = (i / 10) * Math.PI * 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * 64, 230 + Math.sin(a) * 64); g.lineTo(256 + Math.cos(a) * 92, 230 + Math.sin(a) * 92); g.stroke();}
		}
		bande(g, 470, 42, 512, nuance("#f2c636", 0.88));
	},
	cote: (g) => {fond(g, "#f2c636", 256, 512, 303); bande(g, 470, 42, 256, nuance("#f2c636", 0.88));},
	manche: (g, pe) => mancheCourte(g, "#f2c636", pe, 150, 305),
	jambe: (g) => jambeShort(g, p, 230, 307, "tong"),
}));

// ---------------------------------------------------------------- Léo en pull (plans 18-19) : gros pull vert sapin à torsades, pantalon, baskets
const PULL = "#2f5a3a";
MODELES_TENUE.leoPull = {
	torse: (g, dos) => {fond(g, PULL, 512, 512, 311); torsades(g, 0, 0, 512, 512, PULL, 64); bande(g, 452, 60, 512, nuance(PULL, 0.85)); for (let x = 0; x < 512; x += 12) {g.fillStyle = nuance(PULL, 0.7); g.fillRect(x, 452, 4, 60);} if (dos) {/* rien */}},
	cote: (g) => {fond(g, PULL, 256, 512, 313); torsades(g, 0, 0, 256, 512, PULL, 64); bande(g, 452, 60, 256, nuance(PULL, 0.85));},
	manche: (g) => {fond(g, PULL, 256, 396, 315); torsades(g, 0, 0, 256, 330, PULL, 64); bande(g, 330, 66, 256, nuance(PULL, 0.85)); for (let x = 0; x < 256; x += 12) {g.fillStyle = nuance(PULL, 0.7); g.fillRect(x, 330, 4, 66);}},
	jambe: (g) => {fond(g, "#5a4a3a", 256, 512, 317); g.fillStyle = "#f2f0ea"; g.fillRect(0, 432, 256, 80); g.fillStyle = "#c8302a"; g.fillRect(0, 470, 256, 10); g.fillStyle = "#8a8a8a"; g.fillRect(0, 500, 256, 12);},
};

// ---------------------------------------------------------------- maman en été : robe de lin jaune pâle à manches courtes, sandales
export const LIN = "#f2e2a2";
const lin = (g: G, w: number, h: number, seed: number) => {fond(g, LIN, w, h, seed); g.strokeStyle = "rgba(160,130,60,0.10)"; g.lineWidth = 1; const r = alea(seed + 3); for (let i = 0; i < 90; i++) {const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 4); g.stroke();}};
export const tenueMamanEte = (peau: string) => modeleEte("mamanEte", peau, (p) => ({
	torse: (g, dos) => {
		lin(g, 512, 512, 321);
		if (!dos) {
			// encolure en V bordée, boutons de nacre, ceinture nouée
			g.fillStyle = p; g.beginPath(); g.moveTo(180, 0); g.lineTo(256, 120); g.lineTo(332, 0); g.closePath(); g.fill();
			g.strokeStyle = nuance(LIN, 0.78); g.lineWidth = 8; g.beginPath(); g.moveTo(176, 0); g.lineTo(256, 126); g.lineTo(336, 0); g.stroke();
			for (const y of [170, 240, 310]) bouton(g, 256, y, "#f4f0e8", 9);
		}
		bande(g, 380, 40, 512, "#d8b85a", nuance("#d8b85a", 1.2));
		if (!dos) {g.fillStyle = "#d8b85a"; g.beginPath(); g.ellipse(300, 400, 30, 18, 0.4, 0, 7); g.fill(); g.fillRect(296, 410, 12, 60);}
		g.fillStyle = LIN; g.fillRect(0, 420, 512, 92); trame(g, 0, 420, 512, 92, 4, 0.06);
	},
	cote: (g) => {lin(g, 256, 512, 323); bande(g, 380, 40, 256, "#d8b85a");},
	manche: (g, pe) => mancheCourte(g, LIN, pe, 120, 325),
	jambe: (g) => jambeShort(g, p, 6, 327, "sandale", LIN),
}));
MODELES_JUPE.mamanEte = (g) => {
	lin(g, 1024, 512, 329);
	// plis verticaux doux et ourlet brodé de petites fleurs blanches
	for (let x = 0; x < 1024; x += 48) {const d = g.createLinearGradient(x, 0, x + 48, 0); d.addColorStop(0, "rgba(150,120,40,0.10)"); d.addColorStop(0.5, "rgba(255,255,255,0.06)"); d.addColorStop(1, "rgba(150,120,40,0.10)"); g.fillStyle = d; g.fillRect(x, 0, 48, 512);}
	g.fillStyle = nuance(LIN, 0.86); g.fillRect(0, 0, 1024, 22);
	for (let x = 20; x < 1024; x += 56) fleurette(g, x, 46, 14, "#fbfaf4", "#e8b83a");
};

// ---------------------------------------------------------------- le maire en combinaison de ski années 90
const SKI = {violet: "#6a3a9a", turq: "#2ad0c8", rose: "#ff3aa0", noir: "#1c1a24", botte: "#e8e2f0"};
const zigzag = (g: G, y: number, w: number, c: string, h = 26) => {g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) {g.lineTo(x + 16, y - h / 2); g.lineTo(x + 32, y);} g.lineTo(w, y + h / 2); for (let x = w; x >= 0; x -= 32) {g.lineTo(x - 16, y + h); g.lineTo(x - 32, y + h / 2);} g.closePath(); g.fill();};
MODELES_TENUE.maireSki = {
	torse: (g, dos) => {
		fond(g, SKI.violet, 512, 512, 331);
		// grande bande diagonale turquoise et rose (le style 90)
		g.save(); g.translate(256, 256); g.rotate(-0.5); g.fillStyle = SKI.turq; g.fillRect(-400, -60, 800, 70); g.fillStyle = SKI.rose; g.fillRect(-400, 18, 800, 34); g.fillStyle = SKI.noir; g.fillRect(-400, 58, 800, 10); g.restore();
		if (!dos) {
			g.fillStyle = SKI.noir; g.fillRect(250, 0, 12, 512); g.fillStyle = "#c8c8d0"; for (let y = 4; y < 512; y += 10) g.fillRect(253, y, 6, 5);
			g.fillStyle = SKI.rose; g.fillRect(70, 110, 90, 60); g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.fillText("SKI", 88, 152);
			// col montant
			g.fillStyle = SKI.turq; g.beginPath(); g.ellipse(256, 0, 150, 46, 0, 0, Math.PI); g.fill();
		}
		bande(g, 440, 30, 512, SKI.noir);
	},
	cote: (g) => {fond(g, SKI.violet, 256, 512, 333); g.fillStyle = SKI.turq; g.fillRect(100, 0, 56, 512); g.fillStyle = SKI.rose; g.fillRect(156, 0, 14, 512);},
	manche: (g) => {fond(g, SKI.violet, 256, 396, 335); zigzag(g, 120, 256, SKI.turq, 30); g.fillStyle = SKI.rose; g.fillRect(0, 168, 256, 14); bande(g, 334, 62, 256, SKI.noir);},
	jambe: (g) => {fond(g, SKI.violet, 256, 512, 337); g.fillStyle = SKI.turq; g.fillRect(96, 0, 64, 300); g.fillStyle = SKI.rose; g.fillRect(160, 0, 12, 300);
		// chaussures de ski blanches à boucles
		g.fillStyle = SKI.botte; g.fillRect(0, 300, 256, 212); g.fillStyle = "#a8a2b8"; for (const y of [340, 392, 444]) g.fillRect(20, y, 216, 12); g.fillStyle = SKI.noir; g.fillRect(0, 492, 256, 20);},
};

// ---------------------------------------------------------------- le boulanger en été : marcel blanc côtelé, tablier bleu, bras nus
export const tenueBoulangerEte = (peau: string) => modeleEte("boulangerEte", peau, (p) => ({
	torse: (g, dos) => {
		g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, 512, 512);
		for (let x = 0; x < 512; x += 10) {g.fillStyle = "rgba(160,150,130,0.18)"; g.fillRect(x, 0, 3, 512);}
		// emmanchures larges : la peau des épaules
		g.fillStyle = p; for (const s of [-1, 1]) {g.beginPath(); g.ellipse(256 + s * 256, 0, 120, 150, 0, 0, 7); g.fill();}
		g.beginPath(); g.ellipse(256, 0, 90, 60, 0, 0, 7); g.fill();
		if (!dos) {
			// tablier bleu enfariné à bavette
			g.fillStyle = "#2a4a7a"; g.fillRect(140, 150, 232, 362); g.strokeStyle = "#2a4a7a"; g.lineWidth = 12; g.beginPath(); g.moveTo(150, 150); g.lineTo(190, 0); g.moveTo(362, 150); g.lineTo(322, 0); g.stroke();
			trame(g, 140, 150, 232, 362, 5, 0.06); const r = alea(341); for (let i = 0; i < 60; i++) {g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`; g.beginPath(); g.arc(150 + r() * 210, 180 + r() * 320, 4 + r() * 12, 0, 7); g.fill();}
			g.fillStyle = "#f6f3ec"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("❄", 256, 250);
		}
	},
	cote: (g) => {g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, 256, 512); g.fillStyle = p; g.beginPath(); g.ellipse(128, 0, 140, 120, 0, 0, 7); g.fill(); g.fillStyle = "#2a4a7a"; g.fillRect(0, 300, 256, 14);},
	manche: (g, pe) => peauNue(g, 0, 0, 256, 396, pe, 345),
	jambe: (g) => {fond(g, "#e8e0cc", 256, 512, 347); g.fillStyle = "#3a2a20"; g.fillRect(0, 440, 256, 72);},
}));

// ---------------------------------------------------------------- figurants de plage : chemises à fleurs, marinières, robes d'été
const CHEMISES = [["#e8582a", "#ffe08a", "#2a8a5a"], ["#2a8ac8", "#ffffff", "#f2c636"], ["#f2c636", "#e8423a", "#2a7a4a"], ["#3ab8a0", "#ff8ab8", "#fff4c8"], ["#c83a6a", "#ffe0a0", "#3a9a5a"], ["#f4ead2", "#e8582a", "#2a8a5a"]];
const SHORTS = ["#f4ead2", "#2a6a9a", "#e8a03a", "#3a7a5a", "#c8423a", JEAN];
/** Chemise hawaïenne (k = palette) + short de couleur, jambes nues, tongs. */
export const tenuePlageChemise = (k: number, peau: string) => modeleEte(`plageChemise${k}`, peau, (p) => {
	const [c, f, v] = CHEMISES[k % CHEMISES.length], sh = SHORTS[k % SHORTS.length];
	const motif = (g: G, w: number, h: number, seed: number) => {fond(g, c, w, h, seed); const r = alea(seed + 9); for (let i = 0; i < (w * h) / 5000; i++) {const x = r() * w, y = r() * h; feuille(g, x + 18, y + 8, 18, r() * 6, v); fleurette(g, x, y, 22, f, nuance(c, 0.6));}};
	return {
		torse: (g, dos) => {motif(g, 512, 512, 351 + k); if (!dos) {g.fillStyle = p; g.beginPath(); g.moveTo(196, 0); g.lineTo(256, 110); g.lineTo(316, 0); g.fill(); g.fillStyle = nuance(c, 0.75); g.fillRect(252, 110, 8, 402); for (const y of [170, 260, 350, 440]) bouton(g, 268, y, "#f4f0e8", 8);}},
		cote: (g) => motif(g, 256, 512, 361 + k),
		manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 371 + k); motif(g, 256, 150, 381 + k); bande(g, 136, 14, 256, nuance(c, 0.8));},
		jambe: (g) => jambeShort(g, p, 220, 391 + k, k % 2 ? "tong" : "sandale", sh),
	};
});
/** Marinière (rayures bleu marine) + short, ou maillot une pièce sous une robe paréo (fille). */
export const tenuePlageMariniere = (k: number, peau: string) => modeleEte(`plageMariniere${k}`, peau, (p) => {
	const ray = ["#1f3a6a", "#c8302a", "#2a7a8a"][k % 3], sh = SHORTS[(k + 2) % SHORTS.length];
	const rayures = (g: G, w: number, h: number) => {g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h); g.fillStyle = ray; for (let y = 10; y < h; y += 36) g.fillRect(0, y, w, 14); trame(g, 0, 0, w, h, 4, 0.05);};
	return {
		torse: (g, dos) => {rayures(g, 512, 512); if (!dos) {g.fillStyle = "#f6f3ec"; g.beginPath(); g.ellipse(256, 0, 150, 40, 0, 0, Math.PI); g.fill();}},
		cote: (g) => rayures(g, 256, 512),
		manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 401 + k); rayures(g, 256, 130);},
		jambe: (g) => jambeShort(g, p, 210, 411 + k, "tong", sh),
	};
});
const ROBES = ["#ff8a7a", "#7ad0e8", "#f2d24a", "#b8e08a", "#e8a0d8"];
export const tenuePlageRobe = (k: number, peau: string) => {
	const c = ROBES[k % ROBES.length];
	const nom = modeleEte(`plageRobe${k}`, peau, (p) => ({
		torse: (g, dos) => {fond(g, c, 512, 512, 421 + k); const r = alea(431 + k); for (let i = 0; i < 26; i++) fleurette(g, r() * 512, r() * 512, 16, "#fffaf0", "#f2c636"); g.fillStyle = p; for (const s of [-1, 1]) {g.beginPath(); g.ellipse(256 + s * 230, 0, 110, 120, 0, 0, 7); g.fill();} if (!dos) {g.beginPath(); g.ellipse(256, 0, 120, 70, 0, 0, Math.PI); g.fill();}},
		cote: (g) => {fond(g, c, 256, 512, 441 + k); g.fillStyle = p; g.beginPath(); g.ellipse(128, 0, 140, 110, 0, 0, 7); g.fill();},
		manche: (g, pe) => peauNue(g, 0, 0, 256, 396, pe, 451 + k),
		jambe: (g) => jambeShort(g, p, 4, 461 + k, "sandale", c),
	}));
	const jupe = `plageRobe${k}`;
	if (!MODELES_JUPE[jupe]) MODELES_JUPE[jupe] = (g) => {fond(g, c, 1024, 512, 471 + k); const r = alea(481 + k); for (let i = 0; i < 70; i++) fleurette(g, r() * 1024, r() * 512, 16, "#fffaf0", "#f2c636"); g.fillStyle = nuance(c, 0.8); g.fillRect(0, 0, 1024, 16);};
	return {modele: nom, jupe: c, jupeModele: jupe};
};
