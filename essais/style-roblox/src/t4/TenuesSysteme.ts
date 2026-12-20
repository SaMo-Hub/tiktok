// Tenues du « Système » (Anime Cube, série 4, 20/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` (Tenues4) à l'import. Repères logiques : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512
// (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
// Une académie moderne : blazer bleu marine pour tous les élèves, une couleur d'accent par personnage.
//  noa (blazer ouvert sur un sweat gris à capuche, liseré cyan), bao (blazer fermé trop serré, boutons qui tirent, cravate et brassard
//  verts de soigneur), seraphin (uniforme blanc croisé, galons et boutons d'or, épaulettes), correcteur (combinaison blanche sans
//  couture ni bouton), eleveSys0..5 (figurants : blazer marine, cravate de couleur).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.07) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.55); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const poly = (g: G, c: string, pts: number[][]) => {g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill();};
const trait = (g: G, c: string, w: number, pts: number[][]) => {g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke();};
const basket = (g: G, c: string, bandeC: string, y0 = 404) => {
	g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0); g.fillStyle = bandeC; g.fillRect(0, y0 + 40, 256, 14);
	g.fillStyle = "#f4f2ee"; g.fillRect(0, 474, 256, 38); g.fillStyle = "#c8c4bc"; g.fillRect(0, 500, 256, 12);
	g.strokeStyle = nuance(c, 0.8); g.lineWidth = 5; for (let k = 0; k < 3; k++) {g.beginPath(); g.moveTo(96, y0 + 14 + k * 9); g.lineTo(160, y0 + 14 + k * 9); g.stroke();}
};
const chaussure = (g: G, c: string, y0 = 420) => {g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0); g.fillStyle = nuance(c, 1.35); g.fillRect(0, y0, 256, 6); g.fillStyle = nuance(c, 0.6); g.fillRect(0, 492, 256, 20);};
/** Écusson de l'académie : un petit écran carré à coins arrondis (le Système), liseré de la couleur `c`, sur fond marine. */
const ecussonAcademie = (g: G, x: number, y: number, c: string, s = 1) => {
	g.save(); g.translate(x, y); g.scale(s, s);
	g.fillStyle = "#141c30"; g.beginPath(); g.moveTo(-30, -34); g.lineTo(30, -34); g.lineTo(30, 18); g.lineTo(0, 38); g.lineTo(-30, 18); g.closePath(); g.fill();
	g.strokeStyle = c; g.lineWidth = 4; g.stroke();
	g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(-17, -20, 34, 24); g.fillStyle = c; g.fillRect(-9, 10, 18, 4);
	g.restore();
};
/** Cravate peinte (nœud + pan), plis discrets. */
const cravate = (g: G, c: string, x = 256, y0 = 58, long = 230) => {
	poly(g, nuance(c, 0.85), [[x - 16, y0], [x + 16, y0], [x + 11, y0 + 26], [x - 11, y0 + 26]]);
	poly(g, c, [[x - 11, y0 + 26], [x + 11, y0 + 26], [x + 22, y0 + long - 30], [x, y0 + long], [x - 22, y0 + long - 30]]);
	g.strokeStyle = nuance(c, 1.25); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 4, y0 + 40); g.lineTo(x - 10, y0 + long - 40); g.stroke();
};
/** Col de chemise blanc en V (deux pointes), sous le blazer. */
const colChemise = (g: G, x = 256) => {
	poly(g, "#f2f2f4", [[x - 74, 0], [x + 74, 0], [x + 60, 40], [x, 100], [x - 60, 40]]);
	poly(g, "#dcdde2", [[x - 74, 0], [x - 20, 0], [x, 62], [x - 34, 70]]); poly(g, "#dcdde2", [[x + 74, 0], [x + 20, 0], [x, 62], [x + 34, 70]]);
};
const MARINE = "#1f2a46", MARINE_F = "#162036";

// ---------------------------------------------------------------- Noa : blazer marine ouvert sur un sweat gris à capuche, liseré cyan
const N = {blazer: MARINE, fonce: MARINE_F, sweat: "#7d828c", sweatF: "#5f646e", cyan: "#3fd0e6", pantalon: "#2b2e36"};
MODELES_TENUE.noa = {
	torse: (g, dos) => {
		fond(g, N.blazer, 512, 512, 3701, 0.06);
		if (!dos) {
			// sweat gris visible entre les pans ouverts (du col jusqu'en bas), encolure de la capuche, cordons
			poly(g, N.sweat, [[150, 0], [362, 0], [330, 512], [182, 512]]); trame(g, 150, 0, 212, 512, 4, 0.05);
			g.fillStyle = N.sweatF; g.beginPath(); g.moveTo(178, 0); g.quadraticCurveTo(256, 84, 334, 0); g.closePath(); g.fill();
			for (const x of [226, 286]) {trait(g, "#e8e8ec", 6, [[x, 44], [x + (x < 256 ? -3 : 3), 176]]); g.fillStyle = "#bfc2c8"; g.fillRect(x - 5, 172, 10, 16);}
			g.fillStyle = N.sweatF; g.fillRect(190, 470, 132, 42);
			// pans du blazer et revers (cranté), liseré cyan le long du bord des revers
			poly(g, N.blazer, [[0, 0], [150, 0], [196, 250], [182, 512], [0, 512]]); poly(g, N.blazer, [[512, 0], [362, 0], [316, 250], [330, 512], [512, 512]]);
			poly(g, N.fonce, [[150, 0], [104, 0], [150, 120], [128, 150], [196, 250]]); poly(g, N.fonce, [[362, 0], [408, 0], [362, 120], [384, 150], [316, 250]]);
			trait(g, N.cyan, 4, [[150, 0], [196, 250], [182, 512]]); trait(g, N.cyan, 4, [[362, 0], [316, 250], [330, 512]]);
			// poche de poitrine (côté gauche du personnage = droite de l'image) et écusson de l'académie
			ecussonAcademie(g, 418, 232, N.cyan, 0.95);
			g.fillStyle = N.fonce; g.fillRect(56, 356, 92, 10); g.fillRect(366, 356, 92, 10);
		} else {
			g.fillStyle = N.fonce; g.fillRect(250, 120, 12, 392); // couture du dos, fente
			g.fillStyle = N.sweatF; g.fillRect(170, 0, 172, 20);
		}
	},
	cote: (g) => {fond(g, N.blazer, 256, 512, 3703, 0.06); g.fillStyle = N.fonce; g.fillRect(122, 0, 10, 512);},
	manche: (g) => {
		fond(g, N.blazer, 256, 396, 3705, 0.06);
		g.fillStyle = N.sweat; g.fillRect(0, 344, 256, 52); trame(g, 0, 344, 256, 52, 4, 0.05); // le sweat dépasse du poignet
		g.fillStyle = N.sweatF; g.fillRect(0, 384, 256, 12);
		g.fillStyle = N.cyan; g.fillRect(0, 336, 256, 5);
		for (const x of [196, 216]) bouton(g, x, 312, "#2a3550", 7);
	},
	jambe: (g) => {fond(g, N.pantalon, 256, 512, 3707, 0.05); g.fillStyle = nuance(N.pantalon, 0.8); g.fillRect(124, 0, 8, 400); basket(g, "#eceae4", N.cyan);},
};

// ---------------------------------------------------------------- Bao : blazer fermé trop serré, boutons qui tirent, cravate et brassard verts
const B = {blazer: MARINE, fonce: MARINE_F, vert: "#3bbf6a", vertF: "#2a8a4c", or: "#d8b04a", pantalon: "#262a34"};
MODELES_TENUE.bao = {
	torse: (g, dos) => {
		fond(g, B.blazer, 512, 512, 3711, 0.06);
		if (!dos) {
			colChemise(g); cravate(g, B.vert, 256, 50, 200);
			// le blazer se ferme sur la cravate : deux pans croisés au milieu, trois boutons qui tirent (plis en éventail)
			poly(g, B.blazer, [[0, 60], [150, 0], [262, 230], [262, 512], [0, 512]]); poly(g, nuance(B.blazer, 1.06), [[512, 60], [362, 0], [250, 230], [250, 512], [512, 512]]);
			poly(g, B.fonce, [[150, 0], [110, 0], [160, 120], [138, 146], [250, 232]]); poly(g, B.fonce, [[362, 0], [402, 0], [352, 120], [374, 146], [262, 232]]);
			for (const y of [272, 350, 428]) {
				g.strokeStyle = nuance(B.blazer, 0.72); g.lineWidth = 3;
				for (const d of [-1, 1]) for (const a of [-0.35, 0, 0.35]) {g.beginPath(); g.moveTo(256 + d * 16, y + a * 10); g.lineTo(256 + d * 70, y + a * 60); g.stroke();}
				bouton(g, 256, y, B.or, 13);
			}
			// bandoulière de la sacoche, en travers (épaule droite → hanche gauche)
			poly(g, "#6a4a2e", [[110, 0], [150, 0], [470, 470], [430, 500]]); trait(g, "#8a6640", 2, [[124, 0], [452, 482]]);
			g.fillStyle = "#c8a060"; g.fillRect(196, 102, 22, 30);
			ecussonAcademie(g, 412, 200, B.vert, 0.85);
		} else {
			g.fillStyle = B.fonce; g.fillRect(250, 120, 12, 392);
			poly(g, "#6a4a2e", [[402, 0], [362, 0], [42, 470], [82, 500]]);
		}
	},
	cote: (g) => {fond(g, B.blazer, 256, 512, 3713, 0.06); g.fillStyle = B.fonce; g.fillRect(122, 0, 10, 512);},
	manche: (g) => {
		fond(g, B.blazer, 256, 396, 3715, 0.06);
		// brassard vert de soigneur à croix blanche
		g.fillStyle = B.vert; g.fillRect(0, 96, 256, 66); g.fillStyle = B.vertF; g.fillRect(0, 96, 256, 5); g.fillRect(0, 157, 256, 5);
		g.fillStyle = "#f4f6f2"; g.fillRect(116, 108, 24, 42); g.fillRect(107, 117, 42, 24);
		g.fillStyle = "#f2f2f4"; g.fillRect(0, 372, 256, 24); // poignet de chemise
		for (const x of [196, 216]) bouton(g, x, 348, "#2a3550", 7);
	},
	jambe: (g) => {fond(g, B.pantalon, 256, 512, 3717, 0.05); g.fillStyle = nuance(B.pantalon, 0.8); g.fillRect(124, 0, 8, 410); chaussure(g, "#4a3424");},
};

// ---------------------------------------------------------------- Séraphin : uniforme blanc croisé, galons et boutons d'or, épaulettes
const S = {blanc: "#eceef3", ombre: "#d4d8e2", or: "#e2b444", orF: "#b08424", pantalon: "#e4e6ee", botte: "#2a2420"};
MODELES_TENUE.seraphin = {
	torse: (g, dos) => {
		fond(g, S.blanc, 512, 512, 3721, 0.05);
		// galon d'or tout autour (épaules, bas), col droit doré peint
		g.fillStyle = S.or; g.fillRect(0, 488, 512, 24); g.fillStyle = S.orF; g.fillRect(0, 486, 512, 3);
		if (!dos) {
			poly(g, S.or, [[170, 0], [342, 0], [326, 30], [186, 30]]);
			// plastron croisé : bord en diagonale vers la droite du personnage, galon d'or, deux rangées de boutons d'or
			poly(g, S.ombre, [[332, 30], [356, 30], [300, 512], [276, 512]]);
			trait(g, S.or, 8, [[176, 30], [300, 200], [300, 512]]);
			for (const y of [150, 250, 350, 440]) {bouton(g, 196, y, S.or, 12); bouton(g, 360, y, S.or, 12);}
			// insigne de rang : petit bouclier d'or « S » sur la poitrine gauche du personnage (droite de l'image)
			g.save(); g.translate(420, 150);
			g.fillStyle = S.orF; g.beginPath(); g.moveTo(-26, -30); g.lineTo(26, -30); g.lineTo(26, 10); g.lineTo(0, 32); g.lineTo(-26, 10); g.closePath(); g.fill();
			g.fillStyle = S.or; g.beginPath(); g.moveTo(-21, -25); g.lineTo(21, -25); g.lineTo(21, 7); g.lineTo(0, 26); g.lineTo(-21, 7); g.closePath(); g.fill();
			g.fillStyle = "#fff6dc"; g.font = "900 38px Outfit, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("S", 0, 0);
			g.restore();
			// aiguillette d'or (cordon tressé de l'épaule droite au plastron)
			g.strokeStyle = S.or; g.lineWidth = 5; for (const k of [0, 14]) {g.beginPath(); g.moveTo(40 + k, 0); g.quadraticCurveTo(60 + k, 140, 196, 150); g.stroke();}
		} else {
			poly(g, S.or, [[170, 0], [342, 0], [342, 24], [170, 24]]);
			g.fillStyle = S.ombre; g.fillRect(250, 120, 12, 366);
		}
	},
	cote: (g) => {fond(g, S.blanc, 256, 512, 3723, 0.05); g.fillStyle = S.or; g.fillRect(0, 488, 256, 24);},
	manche: (g) => {
		fond(g, S.blanc, 256, 396, 3725, 0.05);
		// épaulette d'or à franges au sommet, manchette d'or à double galon
		g.fillStyle = S.or; g.fillRect(0, 0, 256, 38); g.fillStyle = S.orF; for (let x = 6; x < 256; x += 14) g.fillRect(x, 38, 6, 26);
		g.fillStyle = S.or; g.fillRect(0, 330, 256, 46); g.fillStyle = S.blanc; g.fillRect(0, 346, 256, 8); g.fillStyle = S.orF; g.fillRect(0, 374, 256, 4);
		for (const x of [80, 128, 176]) bouton(g, x, 318, S.or, 8);
	},
	jambe: (g) => {fond(g, S.pantalon, 256, 512, 3727, 0.04); g.fillStyle = S.or; g.fillRect(118, 0, 20, 380); g.fillStyle = S.orF; g.fillRect(118, 0, 3, 380); g.fillRect(135, 0, 3, 380); chaussure(g, S.botte, 360);},
};

// ---------------------------------------------------------------- Correcteur : combinaison blanche sans couture ni bouton, presque lisse
const C = {blanc: "#f5f6f8", trait: "#e2e5ea"};
const lisse = (g: G, w: number, h: number) => {g.fillStyle = C.blanc; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 6, 0.015);};
MODELES_TENUE.correcteur = {
	torse: (g, dos) => {
		lisse(g, 512, 512);
		// deux fines lignes verticales (comme les arêtes d'une pièce moulée) et un col montant à peine marqué
		g.fillStyle = C.trait; g.fillRect(168, 0, 3, 512); g.fillRect(341, 0, 3, 512);
		if (!dos) {g.fillStyle = C.trait; g.fillRect(186, 0, 140, 4); g.fillRect(186, 24, 140, 2);}
	},
	cote: (g) => {lisse(g, 256, 512); g.fillStyle = C.trait; g.fillRect(126, 0, 3, 512);},
	manche: (g) => {lisse(g, 256, 396); g.fillStyle = C.trait; g.fillRect(126, 0, 3, 396);},
	jambe: (g) => {lisse(g, 256, 512); g.fillStyle = C.trait; g.fillRect(126, 0, 3, 470); g.fillStyle = "#e8eaee"; g.fillRect(0, 470, 256, 42);},
};

// ---------------------------------------------------------------- élèves (figurants) : blazer marine, chemise, cravate de couleur
export const CRAVATES_ELEVES = ["#c43a3a", "#e0a63a", "#3a7ad0", "#8a4ac0", "#3a9a8a", "#c8c8d0"];
CRAVATES_ELEVES.forEach((cr, i) => {
	MODELES_TENUE[`eleveSys${i}`] = {
		torse: (g, dos) => {
			fond(g, MARINE, 512, 512, 3730 + i, 0.06);
			if (!dos) {
				colChemise(g); cravate(g, cr, 256, 50, 210);
				poly(g, MARINE, [[0, 60], [150, 0], [214, 260], [196, 512], [0, 512]]); poly(g, MARINE, [[512, 60], [362, 0], [298, 260], [316, 512], [512, 512]]);
				poly(g, MARINE_F, [[150, 0], [110, 0], [158, 120], [136, 146], [214, 260]]); poly(g, MARINE_F, [[362, 0], [402, 0], [354, 120], [376, 146], [298, 260]]);
				poly(g, "#f2f2f4", [[214, 260], [298, 260], [316, 512], [196, 512]]);
				bouton(g, 290, 330, "#2a3550", 9); bouton(g, 290, 420, "#2a3550", 9);
				ecussonAcademie(g, 412, 200, cr, 0.8);
			} else {g.fillStyle = MARINE_F; g.fillRect(250, 120, 12, 392);}
		},
		cote: (g) => {fond(g, MARINE, 256, 512, 3740 + i, 0.06);},
		manche: (g) => {fond(g, MARINE, 256, 396, 3750 + i, 0.06); g.fillStyle = "#f2f2f4"; g.fillRect(0, 374, 256, 22);},
		jambe: (g) => {fond(g, i % 2 ? "#2a2e3a" : "#3a3e4a", 256, 512, 3760 + i, 0.05); chaussure(g, i % 3 ? "#1e1a18" : "#3a2a20");},
	};
});
