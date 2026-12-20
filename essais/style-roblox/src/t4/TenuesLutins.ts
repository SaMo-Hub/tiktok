// Tenues de « Les lutins » (v03-v04, ville-absurde, 17/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées
// dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Même facture que `TenuesHiver.ts` (un aplat, une trame, un accent).
// Repères logiques : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396),
// jambe 256 × 512 (pied en bas). Jupes : toile 1024 × 512, le HAUT du canevas est l'ourlet (toile retournée par three).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import "./TenuesHiver";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.07); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const poche = (g: G, x: number, y: number, w: number, h: number, c: string) => {g.fillStyle = nuance(c, 0.86); g.fillRect(x, y, w, h); g.strokeStyle = nuance(c, 1.25); g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.setLineDash([]); g.fillStyle = nuance(c, 0.7); g.fillRect(x, y, w, 10);};
/** Côtes de tricot verticales (gilet, pull). */
const cotes = (g: G, x0: number, y0: number, w: number, h: number, c: string, pas = 14) => {for (let x = x0; x < x0 + w; x += pas) {g.fillStyle = nuance(c, 0.82); g.fillRect(x + pas - 3, y0, 3, h); g.fillStyle = nuance(c, 1.12); g.fillRect(x + 2, y0, 2, h);}};
/** Fourrure blanche (manteau du Père Noël) : touffes ovales serrées. */
const fourrure = (g: G, x0: number, y0: number, w: number, h: number, seed = 5, c = "#f4f1ea") => {
	const r = alea(seed); g.fillStyle = c; g.fillRect(x0, y0, w, h);
	for (let i = 0; i < (w * h) / 60; i++) {g.fillStyle = nuance(c, 0.86 + r() * 0.16); g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 5 + r() * 8, 3 + r() * 5, r() * 3, 0, 7); g.fill();}
	g.fillStyle = "rgba(150,140,130,0.25)"; g.fillRect(x0, y0 + h - 4, w, 4);
};
const losanges = (g: G, y: number, h: number, w: number, a: string, b: string) => {
	const n = Math.round(w / h);
	for (let i = 0; i < n; i++) {const x = i * (w / n); g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / n / 2, y + h); g.lineTo(x + w / n, y); g.closePath(); g.fill();}
};

// ---------------------------------------------------------------- mamie : gilet prune boutonné sur un chemisier crème, col claudine
const MA = {gilet: "#6e2f58", fonce: "#521f40", chemisier: "#f4ead8", bouton: "#e8d8b8", bas: "#5a4a52", soulier: "#3a2228", jupe: "#5e6478"};
MODELES_TENUE.mamieGilet = {
	torse: (g, dos) => {
		fond(g, MA.gilet, 512, 512, 101); cotes(g, 0, 0, 512, 512, MA.gilet, 18);
		if (!dos) {
			// chemisier en V et col claudine
			g.fillStyle = MA.chemisier; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 250); g.lineTo(362, 0); g.closePath(); g.fill();
			trame(g, 150, 0, 212, 250, 5, 0.05);
			g.fillStyle = "#ffffff"; for (const k of [-1, 1]) {g.beginPath(); g.ellipse(256 + k * 52, 18, 58, 34, k * 0.35, 0, 7); g.fill();}
			g.strokeStyle = "rgba(160,140,120,0.6)"; g.lineWidth = 3; for (const k of [-1, 1]) {g.beginPath(); g.ellipse(256 + k * 52, 18, 58, 34, k * 0.35, 0, 7); g.stroke();}
			// bords du gilet (côtes plus serrées) et boutons
			g.fillStyle = MA.fonce; g.beginPath(); g.moveTo(140, 0); g.lineTo(246, 260); g.lineTo(246, 512); g.lineTo(226, 512); g.lineTo(226, 270); g.lineTo(122, 0); g.fill();
			g.beginPath(); g.moveTo(372, 0); g.lineTo(266, 260); g.lineTo(266, 512); g.lineTo(286, 512); g.lineTo(286, 270); g.lineTo(390, 0); g.fill();
			for (const y of [290, 360, 430]) bouton(g, 256, y, MA.bouton, 11);
			poche(g, 50, 350, 130, 110, MA.gilet); poche(g, 332, 350, 130, 110, MA.gilet);
			// broche en forme de flocon
			g.fillStyle = "#e2c25a"; for (let i = 0; i < 6; i++) {g.save(); g.translate(170, 150); g.rotate(i * Math.PI / 3); g.fillRect(-3, 0, 6, 22); g.restore();}
		}
		bande(g, 470, 42, 512, MA.fonce);
	},
	cote: (g) => {fond(g, MA.gilet, 256, 512, 103); cotes(g, 0, 0, 256, 512, MA.gilet, 18); bande(g, 470, 42, 256, MA.fonce);},
	manche: (g) => {fond(g, MA.gilet, 256, 396, 105); cotes(g, 0, 0, 256, 396, MA.gilet, 18); bande(g, 320, 76, 256, MA.fonce); cotes(g, 0, 320, 256, 76, MA.fonce, 10);},
	jambe: (g) => {fond(g, MA.bas, 256, 512, 107); g.fillStyle = MA.soulier; g.fillRect(0, 410, 256, 102); g.fillStyle = nuance(MA.soulier, 1.4); g.fillRect(0, 410, 256, 10); bouton(g, 128, 440, "#c8a050", 8);},
};
MODELES_JUPE.mamieJupe = (g) => {
	fond(g, MA.jupe, 1024, 512, 109);
	// tweed : chevrons fins
	g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2; for (let y = 0; y < 512; y += 12) for (let x = 0; x < 1024; x += 24) {g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 8); g.lineTo(x + 24, y); g.stroke();}
	g.fillStyle = nuance(MA.jupe, 0.7); g.fillRect(0, 0, 1024, 14);
};

// ---------------------------------------------------------------- maman de Léo : manteau camel ceinturé, écharpe ; en maison : pull vert sapin
const MN = {camel: "#b8875a", fonce: "#8e6440", ceinture: "#7a5434", boucle: "#d8b860", pantalon: "#2a2e3a", botte: "#2a1c16", pull: "#2c5a46", jean: "#3a4a6a"};
MODELES_TENUE.mamanManteau = {
	torse: (g, dos) => {
		fond(g, MN.camel, 512, 512, 121);
		if (!dos) {
			g.fillStyle = MN.fonce; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 190); g.lineTo(362, 0); g.closePath(); g.fill();
			g.fillStyle = nuance(MN.camel, 1.08); g.beginPath(); g.moveTo(130, 0); g.lineTo(230, 200); g.lineTo(200, 0); g.fill(); g.beginPath(); g.moveTo(382, 0); g.lineTo(282, 200); g.lineTo(312, 0); g.fill();
			g.strokeStyle = MN.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 190); g.lineTo(300, 512); g.stroke();
			for (const y of [230, 420]) {bouton(g, 220, y, "#3a2618", 11); bouton(g, 340, y, "#3a2618", 11);}
		} else {g.strokeStyle = MN.fonce; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 300); g.lineTo(256, 512); g.stroke();}
		// ceinture nouée
		bande(g, 330, 44, 512, MN.ceinture, nuance(MN.ceinture, 1.3));
		if (!dos) {g.fillStyle = MN.boucle; g.fillRect(228, 326, 56, 52); g.fillStyle = MN.ceinture; g.fillRect(240, 338, 32, 28);}
	},
	cote: (g) => {fond(g, MN.camel, 256, 512, 123); bande(g, 330, 44, 256, MN.ceinture);},
	manche: (g) => {fond(g, MN.camel, 256, 396, 125); bande(g, 330, 66, 256, MN.fonce); bouton(g, 128, 362, "#3a2618", 8);},
	jambe: (g) => {fond(g, MN.pantalon, 256, 512, 127); g.fillStyle = MN.botte; g.fillRect(0, 300, 256, 212); g.fillStyle = nuance(MN.botte, 1.4); g.fillRect(0, 300, 256, 8);},
};
MODELES_TENUE.mamanMaison = {
	torse: (g, dos) => {fond(g, MN.pull, 512, 512, 131); cotes(g, 0, 0, 512, 512, MN.pull, 16);
		if (!dos) {g.fillStyle = "#f2e8d6"; for (let i = 0; i < 9; i++) {const x = 40 + i * 54; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 14, 170); g.lineTo(x, 190); g.lineTo(x - 14, 170); g.fill();}
			g.fillStyle = "#c8302a"; for (let i = 0; i < 9; i++) {g.beginPath(); g.arc(67 + i * 54, 170, 6, 0, 7); g.fill();}
			g.fillStyle = nuance(MN.pull, 0.8); g.beginPath(); g.ellipse(256, 0, 120, 40, 0, 0, Math.PI); g.fill();}
		bande(g, 452, 60, 512, nuance(MN.pull, 0.82)); cotes(g, 0, 452, 512, 60, nuance(MN.pull, 0.82), 8);},
	cote: (g) => {fond(g, MN.pull, 256, 512, 133); cotes(g, 0, 0, 256, 512, MN.pull, 16); bande(g, 452, 60, 256, nuance(MN.pull, 0.82));},
	manche: (g) => {fond(g, MN.pull, 256, 396, 135); cotes(g, 0, 0, 256, 396, MN.pull, 16); bande(g, 330, 66, 256, nuance(MN.pull, 0.82));},
	jambe: (g) => {fond(g, MN.jean, 256, 512, 137); g.strokeStyle = "rgba(230,200,120,0.5)"; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 420); g.stroke(); g.setLineDash([]); g.fillStyle = "#3a2a22"; g.fillRect(0, 430, 256, 82);},
};

// ---------------------------------------------------------------- le boulanger : veste blanche croisée, tablier, pantalon pied-de-poule
const BO = {veste: "#f6f3ec", ombre: "#dcd6ca", bouton: "#2a2a30", tablier: "#3a4a6a", farine: "#ffffff", pdp: "#2a2a2e"};
const farine = (g: G, x0: number, y0: number, w: number, h: number, seed: number) => {const r = alea(seed); for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 4 + r() * 14, 3 + r() * 8, r() * 3, 0, 7); g.fill();}};
MODELES_TENUE.boulanger = {
	torse: (g, dos) => {
		fond(g, BO.veste, 512, 512, 141);
		if (!dos) {
			// col officier, double boutonnage, tablier noué haut
			g.fillStyle = BO.ombre; g.fillRect(150, 0, 212, 26);
			g.fillStyle = BO.ombre; g.beginPath(); g.moveTo(120, 30); g.lineTo(330, 30); g.lineTo(330, 300); g.lineTo(120, 300); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
			for (const y of [70, 150, 230]) {bouton(g, 170, y, BO.bouton, 10); bouton(g, 300, y, BO.bouton, 10);}
			g.fillStyle = "#2a5ab8"; g.fillRect(80, 40, 40, 8); g.fillStyle = "#f4f4f4"; g.fillRect(80, 48, 40, 8); g.fillStyle = "#d02a2a"; g.fillRect(80, 56, 40, 8); // petit drapeau brodé
			g.fillStyle = BO.tablier; g.fillRect(70, 300, 372, 212); trame(g, 70, 300, 372, 212, 4, 0.08);
			g.fillStyle = nuance(BO.tablier, 1.3); g.fillRect(70, 300, 372, 6);
			poche(g, 196, 360, 120, 90, BO.tablier);
			farine(g, 80, 300, 360, 200, 7);
		} else {g.fillStyle = BO.tablier; g.fillRect(236, 290, 40, 40); g.fillRect(200, 300, 112, 14);}
		g.fillStyle = BO.tablier; g.fillRect(0, 300, dos ? 512 : 70, 14); g.fillRect(442, 300, 70, 14);
	},
	cote: (g) => {fond(g, BO.veste, 256, 512, 143); g.fillStyle = BO.tablier; g.fillRect(0, 300, 256, 14);},
	manche: (g) => {fond(g, BO.veste, 256, 396, 145); g.fillStyle = BO.ombre; g.fillRect(0, 250, 256, 10); bande(g, 300, 96, 256, BO.veste); g.fillStyle = BO.ombre; g.fillRect(0, 300, 256, 6); farine(g, 0, 300, 256, 96, 9);},
	jambe: (g) => {g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 256, 512);
		g.fillStyle = BO.pdp; for (let y = 0; y < 420; y += 16) for (let x = 0; x < 256; x += 16) {g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 8, y); g.lineTo(x + 16, y); g.lineTo(x + 8, y + 8); g.lineTo(x + 8, y + 16); g.lineTo(x, y + 16); g.closePath(); g.fill();}
		g.fillStyle = "#1a1a1e"; g.fillRect(0, 420, 256, 92); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(16, 430, 224, 6);},
};

// ---------------------------------------------------------------- lutin : tunique verte, ceinture rouge à boucle d'or, ourlet en dents, collants rayés
const LU = {vert: "#2f8a3e", fonce: "#1f6a2c", rouge: "#c8262a", or: "#f0c445", blanc: "#f6f1e6"};
MODELES_TENUE.lutin = {
	torse: (g, dos) => {
		fond(g, LU.vert, 512, 512, 151);
		if (!dos) {
			g.strokeStyle = LU.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 60); g.lineTo(256, 330); g.stroke();
			for (const y of [110, 180, 250]) bouton(g, 256, y, LU.or, 11);
		}
		// ceinture rouge, boucle d'or
		bande(g, 330, 52, 512, LU.rouge, nuance(LU.rouge, 1.3));
		if (!dos) {g.fillStyle = LU.or; g.fillRect(220, 322, 72, 68); g.fillStyle = LU.rouge; g.fillRect(234, 336, 44, 40); g.fillStyle = LU.or; g.fillRect(252, 340, 8, 32);}
		// basque en dents rouges et vertes
		g.fillStyle = LU.fonce; g.fillRect(0, 382, 512, 130); losanges(g, 382, 80, 512, LU.rouge, LU.vert);
		for (let i = 0; i < 6; i++) bouton(g, 42 + i * 85, 452, LU.or, 7);
	},
	cote: (g) => {fond(g, LU.vert, 256, 512, 153); bande(g, 330, 52, 256, LU.rouge); g.fillStyle = LU.fonce; g.fillRect(0, 382, 256, 130); losanges(g, 382, 80, 256, LU.rouge, LU.vert);},
	manche: (g) => {fond(g, LU.vert, 256, 396, 155); bande(g, 330, 66, 256, LU.rouge, LU.or); losanges(g, 330, 30, 256, LU.vert, LU.rouge);},
	jambe: (g) => {for (let y = 0; y < 512; y += 40) {g.fillStyle = (y / 40) % 2 ? LU.blanc : LU.rouge; g.fillRect(0, y, 256, 40);} trame(g, 0, 0, 256, 512, 4, 0.06); g.fillStyle = LU.fonce; g.fillRect(0, 440, 256, 72); g.fillStyle = nuance(LU.fonce, 1.4); g.fillRect(0, 440, 256, 8);},
};

// ---------------------------------------------------------------- manteau du Père Noël (porté trop grand) : rouge, bande de fourrure, ceinture noire
const PN = {rouge: "#b81c22", fonce: "#8a1218", ceinture: "#141214", or: "#f0c445"};
MODELES_TENUE.manteauPN = {
	torse: (g, dos) => {
		fond(g, PN.rouge, 512, 512, 161);
		// plis lâches (trop grand)
		const r = alea(3); for (let i = 0; i < 9; i++) {const x = 30 + r() * 450; const d = g.createLinearGradient(x - 26, 0, x + 26, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(60,0,0,0.22)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 26, 80 + r() * 100, 52, 300);}
		if (!dos) fourrure(g, 214, 0, 84, 512, 11);
		// ceinture large qui tombe trop bas
		bande(g, 392, 64, 512, PN.ceinture, "#2a2628");
		if (!dos) {g.fillStyle = PN.or; g.fillRect(200, 382, 112, 84); g.fillStyle = PN.ceinture; g.fillRect(218, 398, 76, 52); g.fillStyle = PN.or; g.fillRect(250, 402, 10, 44);}
	},
	cote: (g) => {fond(g, PN.rouge, 256, 512, 163); bande(g, 392, 64, 256, PN.ceinture);},
	// manches trop longues : la fourrure du poignet couvre le haut de la main
	manche: (g) => {fond(g, PN.rouge, 256, 420, 165); fourrure(g, 0, 330, 256, 96, 13);},
	jambe: (g) => {fond(g, PN.rouge, 256, 512, 167); g.fillStyle = "#141214"; g.fillRect(0, 330, 256, 182); g.fillStyle = "#2a2628"; g.fillRect(0, 330, 256, 10); fourrure(g, 0, 312, 256, 30, 15);},
};
MODELES_JUPE.manteauPN = (g) => {
	fond(g, PN.rouge, 1024, 512, 169);
	const r = alea(19); for (let i = 0; i < 16; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 30, 0, x + 30, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(60,0,0,0.25)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 30, 0, 60, 512);}
	// bande de fourrure devant (u = 0,5) et à l'ourlet (haut du canevas)
	fourrure(g, 470, 0, 84, 512, 21);
	fourrure(g, 0, 0, 1024, 90, 23);
};

// ---------------------------------------------------------------- pyjama rayé du maire (au lit)
const PY = {a: "#2a3a6a", b: "#e8e4dc"};
const rayures = (g: G, w: number, h: number) => {for (let x = 0; x < w; x += 36) {g.fillStyle = (x / 36) % 2 ? PY.b : PY.a; g.fillRect(x, 0, 36, h);} trame(g, 0, 0, w, h, 4, 0.06);};
MODELES_TENUE.pyjamaMaire = {
	torse: (g, dos) => {rayures(g, 512, 512); if (!dos) {g.fillStyle = PY.a; g.beginPath(); g.moveTo(170, 0); g.lineTo(256, 150); g.lineTo(342, 0); g.fill(); g.fillStyle = PY.b; g.beginPath(); g.moveTo(196, 0); g.lineTo(256, 112); g.lineTo(316, 0); g.fill(); for (const y of [190, 280, 370, 460]) bouton(g, 256, y, "#e2b443", 10); g.fillStyle = "#e2b443"; g.font = "bold 46px Georgia, serif"; g.fillText("M", 80, 250);}},
	cote: (g) => rayures(g, 256, 512),
	manche: (g) => {rayures(g, 256, 396); bande(g, 350, 46, 256, PY.a);},
	jambe: (g) => {rayures(g, 256, 512); bande(g, 440, 72, 256, PY.a);},
};

// ---------------------------------------------------------------- Léo en chaussettes (14a) : le duffle-coat, sans les bottes
MODELES_TENUE.leoChaussettes = {
	...MODELES_TENUE.leoManteau,
	jambe: (g) => {fond(g, "#6a4a30", 256, 512, 171); g.fillStyle = "#e8e2d4"; g.fillRect(0, 380, 256, 132); g.fillStyle = "#c8302a"; for (let y = 392; y < 470; y += 26) g.fillRect(0, y, 256, 10); g.fillStyle = "#d8d0c0"; g.fillRect(0, 490, 256, 22);},
};
