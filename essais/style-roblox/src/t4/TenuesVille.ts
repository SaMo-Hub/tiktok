// Tenues sur mesure de « Le mur d'eau » (v01, 16/12/2026), habit `{type: "mesure", modele}` : peintes ici, enregistrées dans
// `MODELES_TENUE` (Tenues4) à l'import. Aplats sobres, un seul accent, un motif discret, aucune pièce rapiécée (retour du
// coordinateur : « tenue sur mesure, simple et jolie »). Repères logiques : torse 512 × 512 (haut = épaules, y 512 = hanches),
// côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.05, 2);};
/** Écailles discrètes (rangées de demi-cercles en quinconce, liseré un peu plus clair). */
const ecailles = (g: G, x0: number, y0: number, w: number, h: number, c: string, pas = 30, a = 0.22) => {
	g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = 3;
	for (let j = 0, y = y0; y < y0 + h + pas; y += pas * 0.55, j++) for (let x = x0 - pas + (j % 2) * pas / 2; x < x0 + w + pas; x += pas) {g.beginPath(); g.arc(x, y, pas / 2, 0, Math.PI); g.stroke();}
	g.restore();
};
/** Frise de vagues (volutes) sur une bande. */
const vagues = (g: G, x0: number, y: number, w: number, c: string, pas = 34, haut = 12, ep = 4) => {
	g.save(); g.strokeStyle = c; g.lineWidth = ep; g.lineCap = "round"; g.beginPath();
	for (let x = x0; x <= x0 + w; x += 4) {const u = ((x - x0) % pas) / pas; g.lineTo(x, y - Math.sin(u * Math.PI * 2) * haut * (u < 0.5 ? 1 : 0.55));}
	g.stroke(); g.restore();
};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};

// ---------------------------------------------------------------- Nina : tunique corail à col turquoise, écailles, ceinture
const N = {corail: "#e46a52", corailF: "#b8483a", turq: "#1f9a9a", turqC: "#7ae0d4", creme: "#fbecd8", leg: "#1d5e72", sandale: "#6a4228"};
MODELES_TENUE.nina = {
	torse: (g, dos) => {
		fond(g, N.corail, 512, 512, 7);
		ecailles(g, 0, 150, 512, 230, N.creme, 34, 0.16);
		if (!dos) {
			// col rond turquoise et petite ouverture en V
			g.fillStyle = N.turq; g.beginPath(); g.ellipse(256, 0, 150, 70, 0, 0, Math.PI); g.fill();
			g.fillStyle = N.turqC; g.beginPath(); g.ellipse(256, 0, 150, 70, 0, 0, Math.PI); g.lineWidth = 5; g.strokeStyle = N.turqC; g.stroke();
			g.fillStyle = N.corail; g.beginPath(); g.ellipse(256, 0, 118, 46, 0, 0, Math.PI); g.fill();
			g.fillStyle = "#f6d4bf"; g.beginPath(); g.moveTo(222, 0); g.lineTo(290, 0); g.lineTo(256, 96); g.closePath(); g.fill();
			g.strokeStyle = N.turq; g.lineWidth = 5; g.beginPath(); g.moveTo(222, 0); g.lineTo(256, 96); g.lineTo(290, 0); g.stroke();
		} else {g.fillStyle = N.turq; g.fillRect(156, 0, 200, 20); g.fillStyle = N.turqC; g.fillRect(156, 17, 200, 4);}
		// ceinture d'étoffe turquoise nouée, frise de vagues en bas
		bande(g, 392, 44, 512, N.turq, N.turqC);
		if (!dos) {g.fillStyle = N.turq; g.beginPath(); g.moveTo(300, 430); g.lineTo(336, 512); g.lineTo(308, 512); g.lineTo(290, 436); g.fill();}
		bande(g, 468, 44, 512, N.corailF); vagues(g, 0, 492, 512, N.turqC, 40, 9, 4);
	},
	cote: (g) => {fond(g, N.corail, 256, 512, 9); ecailles(g, 0, 150, 256, 230, N.creme, 34, 0.16); bande(g, 392, 44, 256, N.turq, N.turqC); bande(g, 468, 44, 256, N.corailF); vagues(g, 0, 492, 256, N.turqC, 40, 9, 4);},
	manche: (g, peau) => {
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396);
		fond(g, N.corail, 256, 150, 11); bande(g, 132, 22, 256, N.turq, N.turqC);
		// bracelet de petites perles turquoise au poignet
		for (let x = 8; x < 256; x += 22) {g.fillStyle = N.turqC; g.beginPath(); g.arc(x, 360, 8, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(x - 2, 357, 3, 0, 7); g.fill();}
	},
	jambe: (g) => {
		fond(g, N.leg, 256, 512, 13);
		bande(g, 0, 70, 256, N.corail); bande(g, 70, 18, 256, N.corailF); vagues(g, 0, 50, 256, N.turqC, 40, 8, 4);
		// sandales : peau sur le pied, lanières de cuir croisées
		g.fillStyle = "#f6d4bf"; g.fillRect(0, 420, 256, 92);
		g.strokeStyle = N.sandale; g.lineWidth = 12; for (const x of [40, 128, 216]) {g.beginPath(); g.moveTo(x - 40, 430); g.lineTo(x + 40, 500); g.moveTo(x + 40, 430); g.lineTo(x - 40, 500); g.stroke();}
		g.fillStyle = N.sandale; g.fillRect(0, 496, 256, 16);
	},
};

// ---------------------------------------------------------------- Nina v2 (retour de Sacha : « pas assez féminine ») : robe
// corail et nacre, corsage ajusté à fines écailles, col rond nacré bordé de turquoise, taille marquée (ceinture turquoise nouée),
// manches fines nacrées, jupe 3D évasée (`jupeModele: "ninaRobe"`) ; pas de pantalon.
const R = {corail: "#ec7a62", corailF: "#c95a46", nacre: "#fbeee6", nacreF: "#e8d6d0", turq: "#1fa8a4", turqC: "#8ae8dc", peau: "#f2c4a6"};
MODELES_TENUE.ninaRobe = {
	torse: (g, dos) => {
		fond(g, R.corail, 512, 512, 31);
		ecailles(g, 0, 90, 512, 300, R.nacre, 22, 0.2);
		// pinces du corsage (lumière), qui affinent la taille
		for (const x of [150, 362]) {const d = g.createLinearGradient(x - 20, 0, x + 20, 0); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(0.5, "rgba(255,240,230,0.18)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(x - 20, 120, 40, 290);}
		if (!dos) {
			g.fillStyle = R.nacre; g.beginPath(); g.ellipse(256, 0, 160, 84, 0, 0, Math.PI); g.fill();
			g.strokeStyle = R.turq; g.lineWidth = 7; g.beginPath(); g.ellipse(256, 0, 160, 84, 0, 0, Math.PI); g.stroke();
			g.fillStyle = R.peau; g.beginPath(); g.ellipse(256, 0, 112, 50, 0, 0, Math.PI); g.fill();
			g.strokeStyle = R.nacreF; g.lineWidth = 3; g.beginPath(); g.ellipse(256, 0, 112, 50, 0, 0, Math.PI); g.stroke();
		} else {g.fillStyle = R.nacre; g.fillRect(140, 0, 232, 26); g.fillStyle = R.turq; g.fillRect(140, 24, 232, 5);}
		// taille marquée : ceinture d'étoffe turquoise, nœud et pans
		bande(g, 410, 46, 512, R.turq, R.turqC);
		if (!dos) {g.fillStyle = R.turq; g.beginPath(); g.ellipse(356, 433, 30, 22, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(398, 433, 30, 22, 0.4, 0, 7); g.fill();
			g.fillStyle = R.turqC; g.beginPath(); g.arc(377, 433, 12, 0, 7); g.fill();}
		fond(g, R.corail, 0, 0, 1); g.fillStyle = R.corail; g.fillRect(0, 456, 512, 56); ecailles(g, 0, 456, 512, 56, R.nacre, 22, 0.2);
	},
	cote: (g) => {fond(g, R.corail, 256, 512, 33); ecailles(g, 0, 90, 256, 300, R.nacre, 22, 0.2); bande(g, 410, 46, 256, R.turq, R.turqC); g.fillStyle = R.corail; g.fillRect(0, 456, 256, 56);},
	manche: (g) => {
		// manche fine nacrée, petite épaule corail froncée, poignet turquoise et bracelet de perles
		fond(g, R.nacre, 256, 396, 35); ecailles(g, 0, 120, 256, 230, R.nacreF, 20, 0.25);
		fond(g, R.corail, 256, 96, 36); for (let x = 8; x < 256; x += 24) {g.strokeStyle = "rgba(150,50,40,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 10); g.quadraticCurveTo(x + 6, 50, x, 92); g.stroke();}
		bande(g, 92, 14, 256, R.turq, R.turqC);
		bande(g, 350, 26, 256, R.turq, R.turqC);
		for (let x = 10; x < 256; x += 24) {g.fillStyle = "#fff8f4"; g.beginPath(); g.arc(x, 386, 7, 0, 7); g.fill();}
	},
	jambe: (g) => {
		// sous la jupe : jambes nues, sandales à lanières turquoise
		g.fillStyle = R.peau; g.fillRect(0, 0, 256, 512);
		g.strokeStyle = R.turq; g.lineWidth = 11; for (const x of [40, 128, 216]) {g.beginPath(); g.moveTo(x - 40, 440); g.lineTo(x + 40, 500); g.moveTo(x + 40, 440); g.lineTo(x - 40, 500); g.stroke();}
		g.fillStyle = "#8a5a3a"; g.fillRect(0, 498, 256, 14);
	},
};
/** Jupe évasée de Nina (haut du canevas = ourlet) : corail, fines écailles nacrées, plus claire vers l'ourlet, ourlet nacré à liseré turquoise et frise de vagues. */
MODELES_JUPE.ninaRobe = (g) => {
	const W = 1024, H = 512;
	const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, "#f29a7e"); d.addColorStop(1, R.corail); g.fillStyle = d; g.fillRect(0, 0, W, H);
	trame(g, 0, 0, W, H, 4, 0.06);
	for (let i = 0; i < 18; i++) {const x = (i + 0.5) * W / 18; const p = g.createLinearGradient(x - 22, 0, x + 22, 0); p.addColorStop(0, "rgba(0,0,0,0)"); p.addColorStop(0.5, "rgba(120,30,20,0.12)"); p.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = p; g.fillRect(x - 22, 0, 44, H);}
	ecailles(g, 0, 0, W, H, R.nacre, 26, 0.16);
	// la toile est retournée par three (flipY) : le HAUT du canevas est l'ourlet, le bas est la taille
	bande(g, 0, 64, W, R.nacre); g.fillStyle = R.turq; g.fillRect(0, 60, W, 7); vagues(g, 0, 30, W, R.turq, 46, 9, 4);
};

// ---------------------------------------------------------------- mère de Nina : robe bleu nuit à écailles argentées, écharpe d'étoffe
const M = {bleu: "#1f3a5c", bleuF: "#142844", argent: "#a8c8d0", teal: "#2a7a84"};
MODELES_TENUE.mereNina = {
	torse: (g, dos) => {
		fond(g, M.bleu, 512, 512, 17); ecailles(g, 0, 0, 512, 512, M.argent, 30, 0.12);
		if (!dos) {
			g.fillStyle = M.bleuF; g.beginPath(); g.ellipse(256, 0, 140, 64, 0, 0, Math.PI); g.fill();
			g.strokeStyle = M.argent; g.lineWidth = 5; g.beginPath(); g.ellipse(256, 0, 140, 64, 0, 0, Math.PI); g.stroke();
			// étole teal en travers, nouée à la taille
			g.fillStyle = M.teal; g.beginPath(); g.moveTo(80, 0); g.lineTo(170, 0); g.lineTo(380, 380); g.lineTo(300, 400); g.closePath(); g.fill();
		}
		bande(g, 380, 40, 512, M.teal, M.argent);
	},
	cote: (g) => {fond(g, M.bleu, 256, 512, 19); ecailles(g, 0, 0, 256, 512, M.argent, 30, 0.12); bande(g, 380, 40, 256, M.teal, M.argent);},
	manche: (g) => {fond(g, M.bleu, 256, 396, 21); ecailles(g, 0, 0, 256, 300, M.argent, 30, 0.1); bande(g, 330, 40, 256, M.bleuF, M.argent); vagues(g, 0, 352, 256, M.argent, 36, 7, 3);},
	jambe: (g) => {g.fillStyle = "#2a2630"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#1a1418"; g.fillRect(0, 410, 256, 102); g.fillStyle = "#3a3038"; g.fillRect(0, 410, 256, 8);},
};

// ---------------------------------------------------------------- pompier sous-marin : veste de cuir brun, bandes réfléchissantes
const P = {cuir: "#6e3a22", cuirF: "#4a2414", jaune: "#f2d43a", argent: "#d8dee6", noir: "#1c1a1e"};
const bandeRefl = (g: G, y: number, w: number) => {bande(g, y, 34, w, P.jaune); g.fillStyle = P.argent; g.fillRect(0, y + 11, w, 12); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(0, y + 13, w, 3);};
MODELES_TENUE.pompier = {
	torse: (g, dos) => {
		fond(g, P.cuir, 512, 512, 23);
		if (!dos) {
			g.fillStyle = P.cuirF; g.fillRect(246, 0, 20, 512); for (let y = 40; y < 500; y += 48) {g.fillStyle = P.noir; g.fillRect(238, y, 36, 14); g.fillStyle = "#a8a8b0"; g.fillRect(250, y + 3, 12, 8);}
			g.fillStyle = P.cuirF; g.fillRect(60, 300, 110, 70); g.fillRect(342, 300, 110, 70);
		} else {
			g.fillStyle = P.jaune; g.font = '900 64px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("POMPIER", 256, 120);
		}
		bandeRefl(g, 210, 512); bandeRefl(g, 420, 512);
		g.fillStyle = P.cuirF; g.fillRect(0, 0, 512, 14);
	},
	cote: (g) => {fond(g, P.cuir, 256, 512, 25); bandeRefl(g, 210, 256); bandeRefl(g, 420, 256);},
	manche: (g) => {fond(g, P.cuir, 256, 396, 27); bandeRefl(g, 120, 256); bandeRefl(g, 300, 256); g.fillStyle = P.noir; g.fillRect(0, 350, 256, 46);},
	jambe: (g) => {fond(g, nuance(P.cuir, 0.9), 256, 512, 29); bandeRefl(g, 260, 256); g.fillStyle = P.noir; g.fillRect(0, 380, 256, 132); g.fillStyle = "#2c2a30"; g.fillRect(0, 380, 256, 12);},
};

export const MODELES_VILLE = ["nina", "mereNina", "pompier"] as const;
