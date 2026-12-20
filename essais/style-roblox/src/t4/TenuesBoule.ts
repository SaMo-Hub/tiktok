// Tenues de « La boule à neige » v3 (v06, ville-absurde, 18/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées
// dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Même facture que `TenuesLutins.ts`.
// Repères : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512
// (pied en bas). Jupes : toile 1024 × 512, le HAUT du canevas est l'ourlet.
//  - `pyjamaFille` : pyjama bleu ciel à étoiles jaunes de la petite fille (le même tissu que la manche de `MainEnfant`), col claudine
//    blanc, boutons nacrés, bords-côtes aux poignets et aux chevilles, chaussons roses ;
//  - `pereNoel` : manteau rouge ajusté du Père Noël, bande de fourrure au milieu, ceinture noire à boucle d'or, poignets de fourrure,
//    pantalon rouge, bottes noires à revers de fourrure ; jupe `pereNoel` (pans du manteau aux genoux, ourlet de fourrure).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
const etoile = (g: G, x: number, y: number, s: number, a: number) => {g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) {const b = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr);} g.closePath(); g.fill(); g.restore();};
/** Semis d'étoiles jaunes (même dessin que la manche de MainEnfant : ombre ocre décalée, point clair). */
const etoiles = (g: G, x0: number, y0: number, w: number, h: number, pas: number, seed: number) => {
	const r = alea(seed);
	for (let y = 0, j = 0; y < h; y += pas, j++) for (let x = (j % 2) * pas / 2; x < w; x += pas) {
		const px = x0 + x + (r() - 0.5) * pas * 0.18, py = y0 + y + pas / 2 + (r() - 0.5) * pas * 0.18, s = pas * (0.2 + r() * 0.07), a = r();
		g.fillStyle = "#e8b828"; etoile(g, px + 2, py + 3, s, a); g.fillStyle = "#f8d84a"; etoile(g, px, py, s, a);
	}
};
const cotes = (g: G, y: number, h: number, w: number, c: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); for (let x = 0; x < w; x += 8) {g.fillStyle = nuance(c, 0.86); g.fillRect(x, y, 3, h);}};
/** Fourrure blanche : touffes ovales serrées. */
const fourrure = (g: G, x0: number, y0: number, w: number, h: number, seed = 5, c = "#f6f3ec") => {
	const r = alea(seed); g.fillStyle = c; g.fillRect(x0, y0, w, h);
	for (let i = 0; i < (w * h) / 55; i++) {g.fillStyle = nuance(c, 0.84 + r() * 0.18); g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 5 + r() * 8, 3 + r() * 5, r() * 3, 0, 7); g.fill();}
	g.fillStyle = "rgba(150,140,130,0.22)"; g.fillRect(x0, y0 + h - 4, w, 4);
};

// ---------------------------------------------------------------- la petite fille : pyjama bleu ciel à étoiles jaunes
const PY = {bleu: "#a6d2f2", cote: "#8cc0e8", col: "#fbf8f0", bouton: "#f4ecf4", chausson: "#f4a8b8"};
MODELES_TENUE.pyjamaFille = {
	torse: (g, dos) => {
		fond(g, PY.bleu, 512, 512, 301); etoiles(g, 0, 0, 512, 512, 128, dos ? 303 : 302);
		if (!dos) {
			// col claudine blanc, patte de boutonnage, trois boutons nacrés
			g.fillStyle = nuance(PY.bleu, 0.9); g.fillRect(244, 40, 24, 472);
			for (const k of [-1, 1]) {g.fillStyle = PY.col; g.beginPath(); g.ellipse(256 + k * 64, 22, 74, 44, k * 0.3, 0, 7); g.fill(); g.strokeStyle = "rgba(120,150,190,0.7)"; g.lineWidth = 3; g.stroke();}
			for (const y of [150, 270, 390]) {g.fillStyle = nuance(PY.bouton, 0.8); g.beginPath(); g.arc(256, y + 2, 13, 0, 7); g.fill(); g.fillStyle = PY.bouton; g.beginPath(); g.arc(256, y, 13, 0, 7); g.fill(); g.fillStyle = "rgba(160,150,180,0.8)"; g.fillRect(251, y - 4, 3, 3); g.fillRect(258, y + 1, 3, 3);}
		}
		cotes(g, 486, 26, 512, PY.cote);
	},
	cote: (g) => {fond(g, PY.bleu, 256, 512, 305); etoiles(g, 0, 0, 256, 512, 128, 306); cotes(g, 486, 26, 256, PY.cote);},
	manche: (g) => {fond(g, PY.bleu, 256, 396, 307); etoiles(g, 0, 0, 256, 360, 120, 308); cotes(g, 350, 46, 256, PY.cote);},
	jambe: (g) => {
		fond(g, PY.bleu, 256, 512, 309); etoiles(g, 0, 0, 256, 400, 120, 310);
		cotes(g, 380, 40, 256, PY.cote);
		// chaussons roses à pompon (le pompon est peint : bout du pied)
		g.fillStyle = PY.chausson; g.fillRect(0, 420, 256, 92); trame(g, 0, 420, 256, 92, 4, 0.08);
		g.fillStyle = nuance(PY.chausson, 1.12); g.fillRect(0, 420, 256, 14);
	},
};

// ---------------------------------------------------------------- le Père Noël : manteau rouge ajusté, fourrure, ceinture noire
const PN = {rouge: "#b3161e", fonce: "#86101a", ceinture: "#16121a", or: "#f0c445", botte: "#141216"};
MODELES_TENUE.pereNoel = {
	torse: (g, dos) => {
		fond(g, PN.rouge, 512, 512, 321);
		// col de fourrure en haut (le col 3D passe par-dessus), bande de fourrure au milieu devant
		fourrure(g, 0, 0, 512, 34, 322);
		if (!dos) fourrure(g, 206, 0, 100, 512, 323);
		// ceinture noire large, boucle d'or carrée
		bande(g, 360, 70, 512, PN.ceinture, "#2c2630");
		if (!dos) {g.fillStyle = PN.or; g.fillRect(196, 346, 120, 98); g.fillStyle = PN.ceinture; g.fillRect(216, 364, 80, 62); g.fillStyle = PN.or; g.fillRect(252, 368, 10, 54); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(200, 350, 112, 6);}
		fourrure(g, 0, 478, 512, 34, 324);
	},
	cote: (g) => {fond(g, PN.rouge, 256, 512, 325); fourrure(g, 0, 0, 256, 34, 326); bande(g, 360, 70, 256, PN.ceinture, "#2c2630"); fourrure(g, 0, 478, 256, 34, 327);},
	manche: (g) => {fond(g, PN.rouge, 256, 396, 328); fourrure(g, 0, 318, 256, 78, 329);},
	jambe: (g) => {
		fond(g, PN.rouge, 256, 512, 330);
		// bottes noires hautes à revers de fourrure
		g.fillStyle = PN.botte; g.fillRect(0, 300, 256, 212); g.fillStyle = "#2a2630"; g.fillRect(0, 300, 256, 8);
		g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(30, 330, 30, 160);
		fourrure(g, 0, 270, 256, 42, 331);
		g.fillStyle = "#0a080c"; g.fillRect(0, 488, 256, 24);
	},
};
MODELES_JUPE.pereNoel = (g) => {
	fond(g, PN.rouge, 1024, 512, 332);
	const r = alea(333); for (let i = 0; i < 12; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 26, 0, x + 26, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(70,0,0,0.2)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 26, 0, 52, 512);}
	// bande de fourrure devant (u = 0,5) et ourlet de fourrure (haut du canevas)
	fourrure(g, 462, 0, 100, 512, 334);
	fourrure(g, 0, 0, 1024, 110, 335);
};
