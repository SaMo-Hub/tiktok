// Tenues de « Le pont d'une seule fois » partie 2 (v11, 20/12/2026), habit `{type: "mesure", modele}` : papa (été, enfant), manteaux
// d'hiver des souvenirs (maman à 12 et 18 ans, mamie). Mêmes helpers de peinture que `TenuesPont.ts` (importés, jamais modifiés).
import {G, alea, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import {bande, bouton, fond, fourrure, jambeShort, modeleEte, peauNue} from "./TenuesPont";
import "./TenuesPont";

// ---------------------------------------------------------------- papa en été : chemisette bleu ciel à cerises, bermuda beige, sandales
const CIEL = "#a8d4f0", BEIGE = "#d8c49a";
const cerise = (g: G, x: number, y: number, s: number) => {
	g.strokeStyle = "#3a7a2a"; g.lineWidth = 3 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 5 * s, y + 8 * s); g.quadraticCurveTo(x - 4 * s, y - 8 * s, x + 6 * s, y - 14 * s); g.moveTo(x + 7 * s, y + 8 * s); g.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 6 * s, y - 14 * s); g.stroke();
	g.fillStyle = "#3a8a2a"; g.beginPath(); g.ellipse(x + 12 * s, y - 14 * s, 7 * s, 3.2 * s, -0.4, 0, 7); g.fill();
	for (const dx of [-5, 7]) {g.fillStyle = "#c8182a"; g.beginPath(); g.arc(x + dx * s, y + 11 * s, 7.5 * s, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.arc(x + (dx - 2.4) * s, y + 8.6 * s, 2.2 * s, 0, 7); g.fill();}
};
const semisCerises = (g: G, w: number, h: number, seed: number, pas = 70) => {const r = alea(seed); for (let y = 20; y < h; y += pas) for (let x = ((y / pas) % 2) * pas / 2 + 18; x < w; x += pas) cerise(g, x + (r() - 0.5) * 8, y + (r() - 0.5) * 8, 0.78);};
export const tenuePapaEte = (peau: string) => modeleEte("papaEte", peau, (p) => ({
	torse: (g, dos) => {
		fond(g, CIEL, 512, 512, 401); semisCerises(g, 512, 512, 403);
		if (!dos) {
			// col ouvert (peau au cou), patte de boutonnage, poche
			g.fillStyle = p; g.beginPath(); g.moveTo(190, 0); g.lineTo(256, 96); g.lineTo(322, 0); g.closePath(); g.fill();
			g.fillStyle = nuance(CIEL, 0.86); g.beginPath(); g.moveTo(170, 0); g.lineTo(238, 100); g.lineTo(216, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(342, 0); g.lineTo(274, 100); g.lineTo(296, 0); g.closePath(); g.fill();
			g.fillStyle = nuance(CIEL, 0.9); g.fillRect(246, 96, 20, 400); for (const y of [130, 210, 290, 370]) bouton(g, 256, y, "#f4f0e8", 8);
			g.strokeStyle = nuance(CIEL, 0.7); g.lineWidth = 3; g.strokeRect(330, 150, 80, 70);
		}
		bande(g, 480, 32, 512, nuance(CIEL, 0.88));
	},
	cote: (g) => {fond(g, CIEL, 256, 512, 405); semisCerises(g, 256, 512, 407); bande(g, 480, 32, 256, nuance(CIEL, 0.88));},
	manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 409); fond(g, CIEL, 256, 140, 411); semisCerises(g, 256, 140, 413); bande(g, 124, 16, 256, nuance(CIEL, 0.85));},
	jambe: (g) => jambeShort(g, p, 250, 415, "sandale", BEIGE),
}));

// ---------------------------------------------------------------- papa à 12 ans (souvenir) : marinière bleu et blanc, short, pieds nus
const MARIN = "#2a5a9a";
export const tenuePapa12 = (peau: string) => modeleEte("papa12", peau, (p) => ({
	torse: (g, dos) => {
		fond(g, "#f4f2ea", 512, 512, 421); g.fillStyle = MARIN; for (let y = 20; y < 512; y += 70) g.fillRect(0, y, 512, 34);
		if (!dos) {g.fillStyle = p; g.beginPath(); g.ellipse(256, 0, 100, 52, 0, 0, Math.PI); g.fill();}
		bande(g, 490, 22, 512, nuance("#f4f2ea", 0.88));
	},
	cote: (g) => {fond(g, "#f4f2ea", 256, 512, 423); g.fillStyle = MARIN; for (let y = 20; y < 512; y += 70) g.fillRect(0, y, 256, 34);},
	manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 425); fond(g, "#f4f2ea", 256, 130, 427); g.fillStyle = MARIN; for (let y = 10; y < 120; y += 70) g.fillRect(0, y, 256, 34);},
	jambe: (g) => jambeShort(g, p, 200, 429, "nu", "#8a6a44"),
}));

// ---------------------------------------------------------------- manteaux d'hiver (souvenirs et mamie) : jambes sombres, bottes, jupe de manteau
const manteau = (nom: string, c: string, o: {boutons?: string; col?: string; botte?: string; pantalon?: string; fourrureBotte?: boolean; ceinture?: string; seed: number}) => {
	const bout = o.botte ?? "#3a2418", pan = o.pantalon ?? nuance(c, 0.55);
	const corps = (g: G, w: number, h: number, s: number) => {fond(g, c, w, h, s); trame(g, 0, 0, w, h, 6, 0.05); for (let x = 0; x < w; x += 40) {g.fillStyle = "rgba(0,0,0,0.04)"; g.fillRect(x, 0, 18, h);}};
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			corps(g, 512, 512, o.seed);
			if (!dos) {
				g.fillStyle = nuance(c, 0.72); g.fillRect(250, 0, 12, 512);
				if (o.boutons) for (const y of [120, 210, 300, 390]) {bouton(g, 232, y, o.boutons, 11); bouton(g, 280, y, o.boutons, 11);}
				g.fillStyle = o.col ?? nuance(c, 1.12); g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 130); g.lineTo(362, 0); g.closePath(); g.fill();
				g.strokeStyle = nuance(c, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 130); g.lineTo(362, 0); g.stroke();
				for (const x of [70, 340]) {g.strokeStyle = nuance(c, 0.6); g.lineWidth = 3; g.strokeRect(x, 330, 100, 20);}
			}
			if (o.ceinture) {g.fillStyle = o.ceinture; g.fillRect(0, 392, 512, 22); g.fillStyle = "#d8b85a"; g.fillRect(236, 389, 40, 28);}
		},
		cote: (g) => corps(g, 256, 512, o.seed + 2),
		manche: (g) => {corps(g, 256, 396, o.seed + 4); g.fillStyle = nuance(c, 0.8); g.fillRect(0, 330, 256, 66);},
		jambe: (g) => {fond(g, pan, 256, 512, o.seed + 6); g.fillStyle = bout; g.fillRect(0, 330, 256, 182); if (o.fourrureBotte) fourrure(g, 0, 318, 256, 56, o.seed + 8); g.fillStyle = nuance(bout, 0.7); g.fillRect(0, 488, 256, 24);},
	};
	MODELES_JUPE[nom] = (g) => {corps(g, 1024, 512, o.seed + 10); g.fillStyle = nuance(c, 0.72); g.fillRect(506, 0, 12, 512); g.fillStyle = nuance(c, 0.62); g.fillRect(0, 0, 1024, 14);};
};
manteau("manteauBrique", "#a8442e", {boutons: "#e8d8b0", col: "#8a3622", seed: 431});            // maman à 12 ans
manteau("manteauSapin", "#2c5a3c", {boutons: "#d8b85a", col: "#244a32", ceinture: "#3a2a1c", seed: 441});   // maman à 18 ans (long)
manteau("manteauPrune", "#6e2f58", {boutons: "#e8dcc0", col: "#5a2548", fourrureBotte: true, botte: "#4a3a30", pantalon: "#3a2a38", seed: 451}); // mamie
