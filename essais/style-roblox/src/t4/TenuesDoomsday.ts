// Tenues de « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées
// dans `MODELES_TENUE` (Tenues4) à l'import. Repères logiques : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512
// (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
//  riku (sweat à capuche bleu ciel, jogging gris, baskets), mereRiku (robe prune, tablier blanc : la jupe 3D porte le bas du tablier),
//  mereSport (survêtement bleu nuit à bandes blanches et rouges), grandPere (kimono gris-bleu, haori sombre, hakama, tabi et zori),
//  ramen (veste de cuisinier blanche, tablier bleu marine « RAMEN »), chef (haori noir à blason blanc, hakama rayé),
//  thor (armure noire aux six disques d'argent), hulk (peau verte musclée, pantalon violet déchiré), fatalis (armure d'acier sombre,
//  tunique verte, ceinture à boucle d'or), victorPhoto (sweat vert de l'enfant de la photo, seulement pour mémoire).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE, MODELES_JUPE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.07) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.55); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const piqure = (g: G, x: number, y: number, w: number, h: number, c: string, lw = 3) => {g.strokeStyle = c; g.lineWidth = lw; g.setLineDash([9, 7]); g.strokeRect(x, y, w, h); g.setLineDash([]);};
/** Basket (bas de la jambe) : tige, semelle blanche épaisse, lacets, bande de couleur. */
const basket = (g: G, c: string, bandeC: string, y0 = 404) => {
	g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0); g.fillStyle = bandeC; g.fillRect(0, y0 + 40, 256, 16);
	g.fillStyle = "#f4f2ee"; g.fillRect(0, 474, 256, 38); g.fillStyle = "#c8c4bc"; g.fillRect(0, 500, 256, 12);
	g.strokeStyle = "#f4f2ee"; g.lineWidth = 5; for (let k = 0; k < 3; k++) {g.beginPath(); g.moveTo(96, y0 + 14 + k * 9); g.lineTo(160, y0 + 14 + k * 9); g.stroke();}
};
/** Peau peinte avec muscles : lignes de creux sombres et reflets, `c` = peau. */
const muscles = (g: G, c: string, traits: [number, number, number, number, number, number][], w = 4) => {
	g.lineCap = "round";
	for (const [x0, y0, cx, cy, x1, y1] of traits) {
		g.strokeStyle = nuance(c, 0.62); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
		g.strokeStyle = nuance(c, 1.22); g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(x0 + 3, y0 - 5); g.quadraticCurveTo(cx + 3, cy - 5, x1 + 3, y1 - 5); g.stroke();
	}
};

// ---------------------------------------------------------------- Riku : sweat à capuche bleu ciel, poche kangourou, cordons blancs
const R = {sweat: "#4f9ad6", fonce: "#3576b0", cordon: "#f4f2ee", jog: "#4a4c56", jogF: "#383a42"};
MODELES_TENUE.riku = {
	torse: (g, dos) => {
		fond(g, R.sweat, 512, 512, 501, 0.06);
		if (!dos) {
			// encolure de la capuche, deux cordons qui pendent, poche kangourou, petit écusson étoile blanc sur la poitrine
			g.fillStyle = R.fonce; g.beginPath(); g.moveTo(170, 0); g.quadraticCurveTo(256, 90, 342, 0); g.closePath(); g.fill();
			for (const x of [222, 290]) {g.strokeStyle = R.cordon; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + (x < 256 ? -4 : 4), 196); g.stroke(); g.fillStyle = "#c8c4bc"; g.fillRect(x - 6, 192, 12, 18);}
			g.fillStyle = nuance(R.sweat, 0.9); g.beginPath(); g.moveTo(120, 330); g.lineTo(392, 330); g.lineTo(430, 470); g.lineTo(82, 470); g.closePath(); g.fill();
			g.strokeStyle = R.fonce; g.lineWidth = 4; g.stroke(); piqure(g, 128, 338, 256, 124, nuance(R.sweat, 1.25), 2);
		} else {
			g.fillStyle = R.fonce; g.fillRect(150, 0, 212, 24);
		}
		bande(g, 470, 42, 512, R.fonce); g.strokeStyle = nuance(R.fonce, 0.8); g.lineWidth = 2; for (let x = 4; x < 512; x += 10) {g.beginPath(); g.moveTo(x, 474); g.lineTo(x, 508); g.stroke();}
	},
	cote: (g) => {fond(g, R.sweat, 256, 512, 503, 0.06); bande(g, 470, 42, 256, R.fonce);},
	manche: (g) => {fond(g, R.sweat, 256, 396, 505, 0.06); g.fillStyle = "#f4f2ee"; g.fillRect(0, 120, 256, 10); bande(g, 340, 56, 256, R.fonce);
		g.strokeStyle = nuance(R.fonce, 0.8); g.lineWidth = 2; for (let x = 4; x < 256; x += 10) {g.beginPath(); g.moveTo(x, 344); g.lineTo(x, 392); g.stroke();}},
	jambe: (g) => {fond(g, R.jog, 256, 512, 507, 0.05); g.fillStyle = "#f4f2ee"; g.fillRect(232, 0, 12, 360); g.fillStyle = R.jogF; g.fillRect(0, 368, 256, 36); basket(g, "#e8e4dc", "#d8402e");},
};

// ---------------------------------------------------------------- la mère : robe prune, tablier blanc à bavette et bretelles
const M = {robe: "#7a3a52", fonce: "#5a2a3c", tablier: "#f2ede2", ourlet: "#d8d0c0"};
MODELES_TENUE.mereRiku = {
	torse: (g, dos) => {
		fond(g, M.robe, 512, 512, 511, 0.06);
		if (!dos) {
			// bavette du tablier, bretelles, poche, cordon noué à la taille
			g.fillStyle = M.tablier; g.fillRect(150, 120, 212, 392); trame(g, 150, 120, 212, 392, 4, 0.05);
			g.fillRect(150, 0, 36, 130); g.fillRect(326, 0, 36, 130);
			g.strokeStyle = M.ourlet; g.lineWidth = 4; g.strokeRect(156, 126, 200, 380);
			g.fillStyle = nuance(M.tablier, 0.92); g.fillRect(200, 250, 112, 84); piqure(g, 206, 256, 100, 72, M.ourlet, 2);
			g.fillStyle = M.fonce; g.beginPath(); g.ellipse(256, 0, 120, 40, 0, 0, Math.PI); g.fill();
		} else {
			g.fillStyle = M.tablier; g.fillRect(150, 0, 36, 470); g.fillRect(326, 0, 36, 470); // bretelles croisées en X
			g.save(); g.translate(256, 300); g.rotate(0.5); g.fillRect(-20, -170, 40, 340); g.rotate(-1); g.fillRect(-20, -170, 40, 340); g.restore();
			g.fillStyle = M.tablier; g.fillRect(230, 440, 52, 40); g.fillRect(200, 470, 40, 42); g.fillRect(272, 470, 40, 42); // nœud
		}
		g.fillStyle = M.tablier; g.fillRect(0, 440, 512, 26); // cordon du tablier
	},
	cote: (g) => {fond(g, M.robe, 256, 512, 513, 0.06); g.fillStyle = M.tablier; g.fillRect(0, 440, 256, 26);},
	manche: (g) => {fond(g, M.robe, 256, 396, 515, 0.06); g.fillStyle = M.fonce; g.fillRect(0, 300, 256, 20); g.fillStyle = M.tablier; g.fillRect(0, 320, 256, 76); trame(g, 0, 320, 256, 76, 4, 0.05);},
	jambe: (g) => {fond(g, "#2a2028", 256, 512, 517, 0.04); g.fillStyle = "#3a2a22"; g.fillRect(0, 430, 256, 82); g.fillStyle = "#5a4232"; g.fillRect(0, 430, 256, 8);},
};
/** Jupe de la mère : robe prune, grand tablier blanc devant (u 0,5 = devant ; le haut du canevas est l'ourlet). */
MODELES_JUPE.mereRiku = (g) => {
	fond(g, M.robe, 1024, 512, 519, 0.06);
	g.fillStyle = M.tablier; g.fillRect(330, 40, 364, 472); trame(g, 330, 40, 364, 472, 4, 0.05);
	g.strokeStyle = M.ourlet; g.lineWidth = 5; g.strokeRect(338, 48, 348, 460);
	g.fillStyle = M.fonce; g.fillRect(0, 0, 1024, 26);
};

// ---------------------------------------------------------------- la mère à l'entraînement : survêtement bleu nuit, bandes
const S = {veste: "#1f2e5a", fonce: "#141e3e", blanc: "#f4f2ee", rouge: "#d03a2e"};
MODELES_TENUE.mereSport = {
	torse: (g, dos) => {
		fond(g, S.veste, 512, 512, 521, 0.05);
		if (!dos) {
			g.fillStyle = "#c8ccd4"; g.fillRect(250, 30, 12, 482); g.fillStyle = "#8a8e98"; for (let y = 34; y < 512; y += 10) g.fillRect(252, y, 8, 4);
			g.fillStyle = S.blanc; g.fillRect(0, 150, 512, 14); g.fillStyle = S.rouge; g.fillRect(0, 164, 512, 14); // bande de poitrine
			// étoile blanche sur le cœur (« recrue »)
			g.fillStyle = S.blanc; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 14 : 34; g.lineTo(380 + Math.cos(a) * r, 250 + Math.sin(a) * r);} g.fill();
			g.fillStyle = S.fonce; g.fillRect(170, 0, 172, 36);
		} else {
			g.fillStyle = S.blanc; g.fillRect(0, 150, 512, 14); g.fillStyle = S.rouge; g.fillRect(0, 164, 512, 14);
			g.fillStyle = S.blanc; g.font = '900 62px "Outfit", sans-serif'; g.textAlign = "center"; g.fillText("RECRUE", 256, 300);
		}
		bande(g, 474, 38, 512, S.fonce);
	},
	cote: (g) => {fond(g, S.veste, 256, 512, 523, 0.05); g.fillStyle = S.blanc; g.fillRect(0, 150, 256, 14); g.fillStyle = S.rouge; g.fillRect(0, 164, 256, 14); bande(g, 474, 38, 256, S.fonce);},
	manche: (g) => {fond(g, S.veste, 256, 396, 525, 0.05); g.fillStyle = S.blanc; g.fillRect(40, 0, 14, 340); g.fillRect(70, 0, 14, 340); g.fillStyle = S.rouge; g.fillRect(55, 0, 14, 340); bande(g, 340, 56, 256, S.fonce);},
	jambe: (g) => {fond(g, S.veste, 256, 512, 527, 0.05); g.fillStyle = S.blanc; g.fillRect(226, 0, 10, 400); g.fillStyle = S.rouge; g.fillRect(238, 0, 10, 400); basket(g, "#f2f0ea", "#1f2e5a");},
};

// ---------------------------------------------------------------- le grand-père : kimono gris-bleu, haori sombre, obi, hakama, tabi et zori
const GP = {kimono: "#6c7a88", haori: "#2e3440", haoriF: "#222630", obi: "#8a6a3a", hakama: "#4a4652", tabi: "#f0ece4", zori: "#c8a878", lanière: "#a8302a"};
MODELES_TENUE.grandPere = {
	torse: (g, dos) => {
		fond(g, GP.haori, 512, 512, 531, 0.06);
		if (!dos) {
			// kimono croisé visible entre les pans du haori (col blanc dessous), cordon du haori noué
			g.fillStyle = GP.kimono; g.beginPath(); g.moveTo(150, 0); g.lineTo(362, 0); g.lineTo(330, 512); g.lineTo(182, 512); g.closePath(); g.fill(); trame(g, 150, 0, 212, 512, 4, 0.06);
			g.strokeStyle = "#f0ece4"; g.lineWidth = 14; g.beginPath(); g.moveTo(172, 0); g.lineTo(272, 170); g.stroke(); g.beginPath(); g.moveTo(340, 0); g.lineTo(240, 170); g.stroke();
			g.strokeStyle = nuance(GP.kimono, 0.7); g.lineWidth = 5; g.beginPath(); g.moveTo(182, 0); g.lineTo(290, 230); g.stroke();
			g.strokeStyle = GP.haoriF; g.lineWidth = 10; g.beginPath(); g.moveTo(150, 0); g.lineTo(150, 512); g.moveTo(362, 0); g.lineTo(362, 512); g.stroke();
			g.fillStyle = "#e8e2d4"; g.beginPath(); g.arc(256, 250, 12, 0, 7); g.fill(); g.strokeStyle = "#e8e2d4"; g.lineWidth = 5; g.beginPath(); g.moveTo(170, 250); g.lineTo(342, 250); g.stroke();
			for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 254); g.lineTo(256 + s * 16, 300); g.stroke();}
			g.fillStyle = GP.obi; g.fillRect(182, 400, 148, 56); // obi entre les pans
		} else {
			// petit blason rond au dos (trois feuilles), pli central
			g.fillStyle = "#e8e2d4"; g.beginPath(); g.arc(256, 90, 34, 0, 7); g.fill(); g.fillStyle = GP.haori; g.beginPath(); g.arc(256, 90, 27, 0, 7); g.fill();
			g.fillStyle = "#e8e2d4"; for (let k = 0; k < 3; k++) {const a = k * 2.094 - Math.PI / 2; g.beginPath(); g.ellipse(256 + Math.cos(a) * 11, 90 + Math.sin(a) * 11, 10, 6, a, 0, 7); g.fill();}
			g.strokeStyle = GP.haoriF; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 140); g.lineTo(256, 512); g.stroke();
		}
		bande(g, 488, 24, 512, GP.haoriF);
	},
	cote: (g) => {fond(g, GP.haori, 256, 512, 533, 0.06); bande(g, 488, 24, 256, GP.haoriF);},
	manche: (g) => {fond(g, GP.haori, 256, 396, 535, 0.06); g.fillStyle = GP.kimono; g.fillRect(0, 344, 256, 52); g.fillStyle = "#f0ece4"; g.fillRect(0, 386, 256, 10);},
	jambe: (g) => {
		fond(g, GP.hakama, 256, 512, 537, 0.05);
		g.strokeStyle = nuance(GP.hakama, 0.7); g.lineWidth = 4; for (const x of [50, 110, 170, 220]) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, 420); g.stroke();} // plis
		g.fillStyle = GP.tabi; g.fillRect(0, 420, 256, 72); // chaussettes tabi blanches
		g.fillStyle = nuance(GP.tabi, 0.8); g.fillRect(124, 440, 8, 52);
		g.fillStyle = GP.lanière; g.beginPath(); g.moveTo(128, 462); g.lineTo(40, 492); g.lineTo(52, 498); g.lineTo(128, 474); g.lineTo(204, 498); g.lineTo(216, 492); g.closePath(); g.fill(); // lanière du zori en V
		g.fillStyle = GP.zori; g.fillRect(0, 492, 256, 20); g.fillStyle = nuance(GP.zori, 0.7); g.fillRect(0, 506, 256, 6); // semelle de paille
	},
};

// ---------------------------------------------------------------- le marchand de ramen : veste de cuisinier blanche, tablier « RAMEN »
const RA = {veste: "#f0ece2", fonce: "#d4cebe", tablier: "#1e2c52", lis: "#e8b84a", pantalon: "#2a2a30"};
MODELES_TENUE.ramen = {
	torse: (g, dos) => {
		fond(g, RA.veste, 512, 512, 541, 0.05);
		if (!dos) {
			g.strokeStyle = RA.fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(160, 0); g.lineTo(300, 200); g.stroke(); // veste croisée
			g.fillStyle = RA.tablier; g.fillRect(96, 250, 320, 262); g.fillStyle = RA.lis; g.fillRect(96, 250, 320, 8);
			g.fillStyle = "#f4f0e6"; g.font = '900 66px "Outfit", sans-serif'; g.textAlign = "center"; g.fillText("RAMEN", 256, 350);
			// bol fumant dessiné sous le mot
			g.strokeStyle = "#f4f0e6"; g.lineWidth = 7; g.beginPath(); g.arc(256, 400, 40, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(206, 400); g.lineTo(306, 400); g.stroke();
			for (const x of [236, 256, 276]) {g.lineWidth = 4; g.beginPath(); g.moveTo(x, 390); g.quadraticCurveTo(x + 10, 376, x, 362); g.stroke();}
		} else {
			g.strokeStyle = RA.tablier; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 470); g.lineTo(512, 470); g.stroke();
			g.fillStyle = RA.tablier; g.fillRect(232, 456, 48, 40);
		}
		bande(g, 494, 18, 512, RA.fonce);
	},
	cote: (g) => {fond(g, RA.veste, 256, 512, 543, 0.05); g.fillStyle = RA.tablier; g.fillRect(0, 462, 256, 16);},
	manche: (g) => {fond(g, RA.veste, 256, 396, 545, 0.05); g.fillStyle = RA.fonce; g.fillRect(0, 230, 256, 14); /* manches retroussées */ },
	jambe: (g) => {fond(g, RA.tablier, 256, 512, 547, 0.04); g.fillStyle = RA.pantalon; g.fillRect(0, 300, 256, 140); g.fillStyle = "#6a4a2a"; g.fillRect(0, 440, 256, 72); g.fillStyle = "#3a2616"; g.fillRect(0, 498, 256, 14);},
};

// ---------------------------------------------------------------- le chef du village : haori noir à blason blanc, hakama rayé
const CH = {haori: "#1c1a20", fonce: "#121116", kimono: "#e8e2d4", blason: "#f2ece0", hakama: "#5a5a66", raie: "#3a3a44"};
const blason = (g: G, x: number, y: number, r: number) => {
	g.fillStyle = CH.blason; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = CH.haori; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.fill();
	g.fillStyle = CH.blason; for (let k = 0; k < 5; k++) {const a = (k / 5) * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.38, y + Math.sin(a) * r * 0.38, r * 0.3, r * 0.17, a, 0, 7); g.fill();}
	g.beginPath(); g.arc(x, y, r * 0.14, 0, 7); g.fill();
};
MODELES_TENUE.chef = {
	torse: (g, dos) => {
		fond(g, CH.haori, 512, 512, 551, 0.04);
		if (!dos) {
			g.fillStyle = CH.kimono; g.beginPath(); g.moveTo(170, 0); g.lineTo(342, 0); g.lineTo(300, 512); g.lineTo(212, 512); g.closePath(); g.fill();
			g.strokeStyle = "#9a9488"; g.lineWidth = 6; g.beginPath(); g.moveTo(178, 0); g.lineTo(290, 220); g.stroke();
			blason(g, 96, 110, 36); blason(g, 416, 110, 36);
			g.fillStyle = "#f2ece0"; g.beginPath(); g.arc(256, 260, 16, 0, 7); g.fill(); // gland du cordon
			g.strokeStyle = "#f2ece0"; g.lineWidth = 6; g.beginPath(); g.moveTo(180, 260); g.lineTo(332, 260); g.stroke();
		} else {
			blason(g, 256, 100, 46);
		}
		bande(g, 490, 22, 512, CH.fonce);
	},
	cote: (g) => {fond(g, CH.haori, 256, 512, 553, 0.04); blason(g, 128, 110, 30);},
	manche: (g) => {fond(g, CH.haori, 256, 396, 555, 0.04); blason(g, 128, 100, 30); g.fillStyle = CH.kimono; g.fillRect(0, 370, 256, 26);},
	jambe: (g) => {fond(g, CH.hakama, 256, 512, 557, 0.04); for (let x = 8; x < 256; x += 22) {g.fillStyle = CH.raie; g.fillRect(x, 0, 7, 430);}
		g.fillStyle = "#f0ece4"; g.fillRect(0, 430, 256, 62); g.fillStyle = "#3a2a1e"; g.fillRect(0, 492, 256, 20);},
};

// ---------------------------------------------------------------- Thor : armure noire aux six disques d'argent, brassards
const T = {cuir: "#2a2a30", fonce: "#18181c", argent: "#c8ccd4", argentF: "#7a7e88", rouge: "#9a1a1e"};
const disque = (g: G, x: number, y: number, r: number) => {
	const d = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); d.addColorStop(0, "#f2f4f8"); d.addColorStop(0.6, T.argent); d.addColorStop(1, T.argentF);
	g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "#4a4c54"; g.lineWidth = 3; g.stroke();
	g.strokeStyle = "rgba(60,60,70,0.6)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.stroke();
};
MODELES_TENUE.thor = {
	torse: (g, dos) => {
		fond(g, T.cuir, 512, 512, 561, 0.05);
		// plaques d'écailles fines en losanges
		g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2; for (let y = 0; y < 512; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < 512; x += 22) {g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11, y + 11); g.lineTo(x, y + 22); g.lineTo(x - 11, y + 11); g.closePath(); g.stroke();}
		if (!dos) {
			g.fillStyle = T.fonce; g.fillRect(244, 0, 24, 420); // fente centrale
			for (const [x, y] of [[150, 120], [362, 120], [150, 230], [362, 230], [150, 340], [362, 340]]) disque(g, x, y, 42);
		} else {
			g.fillStyle = T.fonce; for (let k = 0; k < 4; k++) g.fillRect(120, 80 + k * 90, 272, 10);
		}
		g.fillStyle = "#3a3026"; g.fillRect(0, 420, 512, 50); g.fillStyle = T.argent; g.fillRect(226, 424, 60, 42); g.fillStyle = T.argentF; g.fillRect(236, 434, 40, 22); // ceinture
		bande(g, 470, 42, 512, T.fonce);
	},
	cote: (g) => {fond(g, T.cuir, 256, 512, 563, 0.05); g.fillStyle = "#3a3026"; g.fillRect(0, 420, 256, 50); bande(g, 470, 42, 256, T.fonce);},
	manche: (g, peau) => {
		// bras nus jusqu'au coude, brassard d'argent ciselé sur l'avant-bras
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396); g.fillStyle = T.cuir; g.fillRect(0, 0, 256, 70); g.fillStyle = T.fonce; g.fillRect(0, 66, 256, 8);
		muscles(g, peau, [[40, 120, 128, 150, 216, 120], [60, 200, 128, 220, 196, 200]], 3);
		const d = g.createLinearGradient(0, 250, 0, 396); d.addColorStop(0, T.argent); d.addColorStop(1, T.argentF); g.fillStyle = d; g.fillRect(0, 250, 256, 146);
		g.strokeStyle = "#4a4c54"; g.lineWidth = 4; g.strokeRect(6, 256, 244, 134); for (const y of [290, 324, 358]) {g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke();}
	},
	jambe: (g) => {fond(g, T.cuir, 256, 512, 567, 0.05); g.fillStyle = T.fonce; g.fillRect(0, 330, 256, 182); g.fillStyle = T.argent; g.fillRect(0, 330, 256, 10); g.fillStyle = "#121214"; g.fillRect(0, 494, 256, 18);},
};

// ---------------------------------------------------------------- Hulk : peau verte musclée, pantalon violet déchiré
export const VERT_HULK = "#6fa040";
const H = {peau: VERT_HULK, violet: "#5a3478", violetF: "#3e2256"};
MODELES_TENUE.hulk = {
	torse: (g, dos) => {
		fond(g, H.peau, 512, 512, 571, 0.03);
		if (!dos) {
			// pectoraux, abdominaux en 3 × 2, ligne du sternum, ombre sous les pectoraux
			g.fillStyle = nuance(H.peau, 0.82); g.beginPath(); g.ellipse(160, 175, 110, 34, 0.1, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(352, 175, 110, 34, -0.1, 0, Math.PI); g.fill();
			muscles(g, H.peau, [[60, 90, 150, 200, 250, 170], [452, 90, 362, 200, 262, 170], [256, 40, 256, 250, 256, 470]], 6);
			for (const y of [250, 320, 390]) {muscles(g, H.peau, [[180, y, 214, y + 10, 246, y], [266, y, 298, y + 10, 332, y]], 5);}
			muscles(g, H.peau, [[150, 220, 160, 360, 210, 470], [362, 220, 352, 360, 302, 470]], 5);
		} else {
			muscles(g, H.peau, [[256, 20, 256, 260, 256, 470], [80, 60, 160, 200, 230, 120], [432, 60, 352, 200, 282, 120], [120, 260, 180, 380, 240, 440], [392, 260, 332, 380, 272, 440]], 6);
		}
		// ceinture du pantalon déchiré en haut des hanches
		g.fillStyle = H.violet; g.fillRect(0, 470, 512, 42); g.fillStyle = H.violetF; g.fillRect(0, 470, 512, 8);
	},
	cote: (g) => {fond(g, H.peau, 256, 512, 573, 0.03); muscles(g, H.peau, [[128, 60, 110, 260, 128, 460]], 5); g.fillStyle = H.violet; g.fillRect(0, 470, 256, 42);},
	manche: (g, peau) => {fond(g, peau, 256, 396, 575, 0.03); muscles(g, peau, [[30, 60, 128, 120, 226, 60], [40, 150, 128, 200, 216, 150], [128, 210, 100, 300, 128, 380], [60, 250, 128, 290, 196, 250]], 6);},
	jambe: (g) => {
		fond(g, H.violet, 256, 512, 577, 0.06);
		g.strokeStyle = H.violetF; g.lineWidth = 4; for (const x of [60, 140, 200]) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, 300); g.stroke();}
		// bas déchiré en dents irrégulières, puis jambe et pied verts nus
		const r = alea(579); g.fillStyle = H.peau; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 330);
		for (let x = 0; x <= 256; x += 16) g.lineTo(x, 310 + r() * 60);
		g.lineTo(256, 512); g.closePath(); g.fill();
		muscles(g, H.peau, [[80, 380, 128, 420, 176, 380]], 5);
		g.fillStyle = nuance(H.peau, 0.75); g.fillRect(0, 500, 256, 12); // plante des pieds
	},
};

// ---------------------------------------------------------------- Docteur Fatalis : armure d'acier sombre, tunique verte, boucle d'or
const F = {acier: "#5a6068", acierC: "#8a929c", acierF: "#30343a", vert: "#2a5a32", vertF: "#1a3a20", or: "#c8a040"};
const plaqueA = (g: G, x: number, y: number, w: number, h: number) => {
	const d = g.createLinearGradient(x, y, x, y + h); d.addColorStop(0, F.acierC); d.addColorStop(1, F.acierF); g.fillStyle = d; g.fillRect(x, y, w, h);
	g.strokeStyle = "#1e2024"; g.lineWidth = 3; g.strokeRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = "#c8ccd4"; for (const [rx, ry] of [[x + 10, y + 10], [x + w - 10, y + 10]]) {g.beginPath(); g.arc(rx, ry, 4, 0, 7); g.fill();}
};
MODELES_TENUE.fatalis = {
	torse: (g, dos) => {
		fond(g, F.vert, 512, 512, 581, 0.06);
		// plastron d'acier en haut (épaules et poitrine), tunique verte dessous
		plaqueA(g, 0, 0, 512, 210);
		if (!dos) {
			g.strokeStyle = "#1e2024"; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 210); g.stroke();
			g.fillStyle = F.acierF; g.beginPath(); g.moveTo(150, 0); g.quadraticCurveTo(256, 60, 362, 0); g.fill(); // gorgerin
			g.strokeStyle = F.vertF; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 210); g.lineTo(256, 512); g.stroke();
		}
		g.fillStyle = "#2a2018"; g.fillRect(0, 380, 512, 46); // ceinture de cuir
		if (!dos) {g.fillStyle = F.or; g.fillRect(212, 372, 88, 62); g.fillStyle = "#8a6a20"; g.fillRect(226, 386, 60, 34); g.fillStyle = F.or; g.beginPath(); g.arc(256, 403, 12, 0, 7); g.fill();}
		bande(g, 494, 18, 512, F.vertF);
	},
	cote: (g) => {fond(g, F.vert, 256, 512, 583, 0.06); plaqueA(g, 0, 0, 256, 210); g.fillStyle = "#2a2018"; g.fillRect(0, 380, 256, 46);},
	manche: (g) => {
		fond(g, F.acierF, 256, 396, 585, 0.04);
		for (let k = 0; k < 3; k++) plaqueA(g, 0, k * 70, 256, 68); // spalière en lames
		plaqueA(g, 0, 250, 256, 146); // gantelet
		g.strokeStyle = "#1e2024"; g.lineWidth = 3; for (const y of [290, 330, 370]) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();}
	},
	jambe: (g) => {
		fond(g, F.vert, 256, 512, 587, 0.06); g.fillStyle = F.vertF; g.fillRect(0, 150, 256, 12); // bas de la tunique
		g.fillStyle = "#1e2024"; g.fillRect(0, 162, 256, 120);
		plaqueA(g, 0, 282, 256, 230); g.strokeStyle = "#1e2024"; g.lineWidth = 3; for (const y of [340, 400, 460]) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();}
	},
};
