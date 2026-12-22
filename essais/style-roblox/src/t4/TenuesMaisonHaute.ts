// Tenues sur mesure de « La maison la plus haute » (v19, ville-absurde, 22/12/2026), habit `{type: "mesure", modele}` : peintes ici,
// enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules, y 512 = hanches),
// côté 256 × 512, manche 256 × 396 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas), jupe 1024 × 512 (HAUT du canevas = ourlet).
// Aucune ombre ni saleté peinte ; col, cravate, écusson, galons, pièce cousue : PEINTS (jamais en 3D).
//  - `moLeo` : Léo « d'en bas » : sweat gris chiné à manches longues, pièce bleue cousue au coude, jean, baskets blanches (propres) ;
//  - `moSami(peau)` : polo bleu ciel à col blanc, short beige, baskets neuves blanc et or ;
//  - `moVigile` : costume noir, chemise blanche, cravate noire ; `moPeignoir` (+ jupe) : peignoir doré à col châle et ceinture ;
//  - `moUniforme(peau)` : blazer bleu marine à écusson doré et cravate rayée, pantalon gris ; `moUniformeF` (+ jupe plissée) pour les filles.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import {bande, bouton, fond, modeleEte, peauNue} from "./TenuesPont";

const poly = (g: G, pts: [number, number][], c: string) => {g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();};
/** Surpiqûre : petits tirets blancs le long d'un trait. */
const tirets = (g: G, x0: number, y0: number, x1: number, y1: number, c: string, pas = 14) => {
	const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / pas); g.strokeStyle = c; g.lineWidth = 3; g.lineCap = "round";
	for (let i = 0; i < n; i++) {const a = i / n, b = (i + 0.55) / n; g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); g.stroke();}
};
const cotes = (g: G, x: number, y: number, w: number, h: number, c: string, pas = 12) => {g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 0; i < w; i += pas) {g.fillStyle = nuance(c, 0.9); g.fillRect(x + i, y, pas / 3, h);}};
const PEAU_LEO = "#f2c9a4";

// ---------------------------------------------------------------- Léo d'en bas : sweat gris chiné, pièce bleue au coude, jean, baskets blanches
const L = {sweat: "#a9afb8", cote: "#8f959f", jean: "#3f5f8c", jeanC: "#4a6c9c", piece: "#2f7ad0", pieceB: "#e6eefb", basket: "#f4f4f2", semelle: "#c9ccd2", lacet: "#d6d9e0"};
const chine = (g: G, w: number, h: number, seed: number) => {fond(g, L.sweat, w, h, seed); grain(g, 0, 0, w, h, Math.round(w * h / 18), alea(seed + 5), 0.09, 2);};
MODELES_TENUE.moLeo = {
	torse: (g, dos) => {
		chine(g, 512, 512, 901);
		if (!dos) {g.fillStyle = PEAU_LEO; g.beginPath(); g.ellipse(256, 0, 104, 56, 0, 0, Math.PI); g.fill(); g.strokeStyle = L.cote; g.lineWidth = 16; g.beginPath(); g.ellipse(256, 0, 106, 58, 0, 0, Math.PI); g.stroke();}
		else {cotes(g, 130, 0, 252, 26, L.cote, 14);}
		cotes(g, 0, 462, 512, 50, L.cote, 14);
	},
	cote: (g) => {chine(g, 256, 512, 903); cotes(g, 0, 462, 256, 50, L.cote, 14);},
	manche: (g) => {
		chine(g, 256, 396, 905);
		// pièce de tissu bleue cousue au coude (nette, bords surpiqués)
		g.fillStyle = L.piece; g.fillRect(52, 150, 150, 118); g.fillStyle = nuance(L.piece, 1.1); g.fillRect(52, 150, 150, 8);
		tirets(g, 60, 158, 194, 158, L.pieceB, 13); tirets(g, 60, 260, 194, 260, L.pieceB, 13); tirets(g, 60, 158, 60, 260, L.pieceB, 13); tirets(g, 194, 158, 194, 260, L.pieceB, 13);
		cotes(g, 0, 338, 256, 58, L.cote, 14);
	},
	jambe: (g) => {
		fond(g, L.jean, 256, 512, 907); g.fillStyle = L.jeanC; for (let x = 18; x < 256; x += 34) g.fillRect(x, 0, 3, 410);
		tirets(g, 128, 0, 128, 400, nuance(L.jeanC, 1.25), 26);
		g.fillStyle = nuance(L.jean, 1.12); g.fillRect(0, 392, 256, 10);                 // ourlet remonté
		// baskets blanches : tige, bout, lacets, semelle (à plat, propres)
		g.fillStyle = L.basket; g.fillRect(0, 410, 256, 82); g.fillStyle = L.semelle; g.fillRect(0, 486, 256, 26); g.fillStyle = "#fbfbfa"; g.fillRect(0, 484, 256, 5);
		g.fillStyle = L.lacet; for (const y of [424, 442, 460]) g.fillRect(96, y, 64, 6);
		g.fillStyle = "#6a7f9a"; g.fillRect(0, 466, 256, 6);
	},
};

// ---------------------------------------------------------------- Sami : polo bleu ciel à col blanc, short beige, baskets blanc et or
const S = {polo: "#8dc8f0", col: "#fdfdfb", bouton: "#f6f2e6", short: "#d9c79b", basket: "#fbfbf8", or: "#e8b838"};
export const moSami = (peau: string) => modeleEte("moSami", peau, (p) => ({
	torse: (g, dos) => {
		fond(g, S.polo, 512, 512, 911);
		if (!dos) {
			g.fillStyle = p; g.beginPath(); g.moveTo(206, 0); g.lineTo(256, 92); g.lineTo(306, 0); g.closePath(); g.fill();
			poly(g, [[150, 0], [236, 0], [256, 96], [196, 76]], S.col); poly(g, [[362, 0], [276, 0], [256, 96], [316, 76]], S.col);
			g.fillStyle = nuance(S.polo, 0.93); g.fillRect(246, 96, 20, 190); for (const y of [130, 190, 250]) bouton(g, 256, y, S.bouton, 9);
			g.fillStyle = "#4a8ac8"; g.beginPath(); g.arc(380, 150, 15, 0, 7); g.fill();     // petit logo brodé
		} else poly(g, [[150, 0], [362, 0], [340, 40], [172, 40]], S.col);
		bande(g, 484, 28, 512, nuance(S.polo, 0.92));
	},
	cote: (g) => {fond(g, S.polo, 256, 512, 913); bande(g, 484, 28, 256, nuance(S.polo, 0.92));},
	manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 915); fond(g, S.polo, 256, 150, 917); bande(g, 128, 22, 256, S.col);},
	jambe: (g) => {
		peauNue(g, 0, 0, 256, 512, p, 919);
		fond(g, S.short, 256, 215, 921); g.fillStyle = nuance(S.short, 1.12); g.fillRect(0, 205, 256, 10);
		// chaussettes blanches basses et baskets neuves blanc et or
		g.fillStyle = "#ffffff"; g.fillRect(0, 410, 256, 30);
		g.fillStyle = S.basket; g.fillRect(0, 436, 256, 58); g.fillStyle = S.or; g.fillRect(0, 486, 256, 26);
		g.fillStyle = S.or; poly(g, [[40, 452], [216, 452], [216, 466], [40, 466]], S.or);
		g.fillStyle = "#d8dce4"; for (const y of [444, 458]) g.fillRect(100, y, 56, 5);
	},
}));

// ---------------------------------------------------------------- le vigile : costume noir, chemise blanche, cravate noire
const V = {costume: "#17181d", revers: "#24262d", chemise: "#f6f6f4", cravate: "#0e0e12", chaus: "#0c0c10"};
MODELES_TENUE.moVigile = {
	torse: (g, dos) => {
		fond(g, V.costume, 512, 512, 931);
		if (!dos) {
			poly(g, [[200, 0], [312, 0], [292, 330], [256, 360], [220, 330]], V.chemise);                  // plastron de chemise
			poly(g, [[200, 0], [232, 0], [256, 62], [226, 78]], "#eceae6"); poly(g, [[312, 0], [280, 0], [256, 62], [286, 78]], "#eceae6");   // col
			poly(g, [[238, 62], [274, 62], [268, 90], [244, 90]], V.cravate); poly(g, [[244, 90], [268, 90], [284, 330], [256, 352], [228, 330]], V.cravate);   // nœud et cravate
			poly(g, [[110, 0], [200, 0], [240, 340], [170, 512], [86, 512]], V.revers); poly(g, [[402, 0], [312, 0], [272, 340], [342, 512], [426, 512]], V.revers);   // revers
			g.strokeStyle = "#3a3d46"; g.lineWidth = 4; g.beginPath(); g.moveTo(200, 0); g.lineTo(240, 340); g.moveTo(312, 0); g.lineTo(272, 340); g.stroke();
			for (const y of [400, 460]) bouton(g, 256, y, "#2a2c34", 10);
			g.fillStyle = V.chemise; g.fillRect(364, 120, 48, 8);                                       // pochette discrète
		}
		bande(g, 494, 18, 512, nuance(V.costume, 0.9));
	},
	cote: (g) => {fond(g, V.costume, 256, 512, 933);},
	manche: (g) => {fond(g, V.costume, 256, 396, 935); bande(g, 340, 56, 256, V.chemise); bande(g, 334, 6, 256, nuance(V.costume, 1.3));},
	jambe: (g) => {fond(g, V.costume, 256, 512, 937); g.fillStyle = nuance(V.costume, 1.35); g.fillRect(124, 0, 5, 420); g.fillStyle = V.chaus; g.fillRect(0, 424, 256, 88); g.fillStyle = "#2c2c34"; g.fillRect(0, 430, 256, 10);},
};

// ---------------------------------------------------------------- le milliardaire : peignoir doré
const P = {or: "#d9ae45", orC: "#ecca6c", orF: "#b88a2c", peau: "#efc9a6"};
MODELES_TENUE.moPeignoir = {
	torse: (g, dos) => {
		fond(g, P.or, 512, 512, 941); trame(g, 0, 0, 512, 512, 10, 0.06);
		if (!dos) {
			poly(g, [[190, 0], [322, 0], [256, 250]], P.peau);                                        // V de peau
			poly(g, [[130, 0], [196, 0], [262, 262], [236, 420], [196, 420]], P.orC); poly(g, [[382, 0], [316, 0], [250, 262], [276, 420], [316, 420]], P.orC);   // col châle
			g.strokeStyle = P.orF; g.lineWidth = 5; g.beginPath(); g.moveTo(196, 0); g.lineTo(262, 262); g.moveTo(316, 0); g.lineTo(250, 262); g.stroke();
		} else poly(g, [[130, 0], [382, 0], [350, 70], [162, 70]], P.orC);
		g.fillStyle = P.orF; g.fillRect(0, 392, 512, 52);                                              // ceinture
		g.fillStyle = P.orC; g.fillRect(228, 388, 56, 60); g.strokeStyle = P.orF; g.lineWidth = 4; g.strokeRect(228, 388, 56, 60);
	},
	cote: (g) => {fond(g, P.or, 256, 512, 943); g.fillStyle = P.orF; g.fillRect(0, 392, 256, 52);},
	manche: (g) => {fond(g, P.or, 256, 396, 945); bande(g, 318, 78, 256, P.orC); bande(g, 314, 6, 256, P.orF);},
	jambe: (g) => {fond(g, P.or, 256, 512, 947); g.fillStyle = P.orC; g.fillRect(0, 440, 256, 72); g.fillStyle = "#fbf8ee"; g.fillRect(0, 470, 256, 42);},
};
MODELES_JUPE.moPeignoir = (g) => {
	fond(g, P.or, 1024, 512, 949); trame(g, 0, 0, 1024, 512, 10, 0.06);
	g.fillStyle = P.orC; g.fillRect(0, 0, 1024, 56); g.fillStyle = P.orF; g.fillRect(0, 56, 1024, 6);              // ourlet en haut du canevas
	for (let i = 0; i < 12; i++) {const x = (i + 0.5) * 1024 / 12; g.fillStyle = "rgba(255,240,190,0.07)"; g.fillRect(x - 8, 62, 16, 450);}
};

// ---------------------------------------------------------------- uniformes d'école chic : bleu marine, écusson doré, cravate rayée
const U = {blazer: "#1c2a58", blazerC: "#26376f", or: "#e8be4a", chemise: "#fafaf8", pant: "#6e737c", chaus: "#14141a", jupe: "#1f2d5e"};
const ecussonU = (g: G, x: number, y: number) => {
	g.fillStyle = U.or; g.beginPath(); g.moveTo(x - 26, y - 30); g.lineTo(x + 26, y - 30); g.lineTo(x + 26, y + 6); g.quadraticCurveTo(x + 24, y + 30, x, y + 40); g.quadraticCurveTo(x - 24, y + 30, x - 26, y + 6); g.closePath(); g.fill();
	g.fillStyle = U.blazer; g.beginPath(); g.moveTo(x - 19, y - 23); g.lineTo(x + 19, y - 23); g.lineTo(x + 19, y + 4); g.quadraticCurveTo(x + 17, y + 24, x, y + 31); g.quadraticCurveTo(x - 17, y + 24, x - 19, y + 4); g.closePath(); g.fill();
	g.fillStyle = U.or; poly(g, [[x - 11, y + 6], [x - 11, y - 12], [x - 5, y - 4], [x, y - 14], [x + 5, y - 4], [x + 11, y - 12], [x + 11, y + 6]], U.or);   // petite couronne
};
const torseUniforme = (g: G, dos: boolean, seed: number) => {
	fond(g, U.blazer, 512, 512, seed);
	if (!dos) {
		poly(g, [[196, 0], [316, 0], [290, 300], [256, 330], [222, 300]], U.chemise);
		poly(g, [[196, 0], [232, 0], [256, 58], [224, 74]], "#e9e8e4"); poly(g, [[316, 0], [280, 0], [256, 58], [288, 74]], "#e9e8e4");
		poly(g, [[240, 58], [272, 58], [266, 84], [246, 84]], "#26376f"); poly(g, [[246, 84], [266, 84], [280, 300], [256, 322], [232, 300]], "#26376f");
		g.save(); g.beginPath(); g.moveTo(246, 84); g.lineTo(266, 84); g.lineTo(280, 300); g.lineTo(256, 322); g.lineTo(232, 300); g.closePath(); g.clip(); g.fillStyle = U.or; for (let y = 96; y < 330; y += 36) g.fillRect(220, y, 70, 10); g.restore();   // rayures dorées
		poly(g, [[110, 0], [196, 0], [236, 330], [168, 512], [92, 512]], U.blazerC); poly(g, [[402, 0], [316, 0], [276, 330], [344, 512], [420, 512]], U.blazerC);
		g.strokeStyle = U.or; g.lineWidth = 5; g.beginPath(); g.moveTo(196, 0); g.lineTo(236, 330); g.lineTo(168, 512); g.moveTo(316, 0); g.lineTo(276, 330); g.lineTo(344, 512); g.stroke();   // liseré doré
		ecussonU(g, 142, 166);
		for (const y of [380, 450]) bouton(g, 256, y, U.or, 11);
	}
	bande(g, 494, 18, 512, U.or);
};
const habitUniforme = (peau: string, nom: string, fille: boolean) => modeleEte(nom, peau, (p) => ({
	torse: (g, dos) => torseUniforme(g, dos, 951),
	cote: (g) => {fond(g, U.blazer, 256, 512, 953); bande(g, 494, 18, 256, U.or);},
	manche: (g) => {fond(g, U.blazer, 256, 396, 955); bande(g, 340, 56, 256, U.chemise); bande(g, 330, 8, 256, U.or);},
	jambe: (g) => {
		if (!fille) {fond(g, U.pant, 256, 512, 957); g.fillStyle = nuance(U.pant, 1.25); g.fillRect(124, 0, 5, 420); }
		else {peauNue(g, 0, 0, 256, 512, p, 959); g.fillStyle = "#ffffff"; g.fillRect(0, 280, 256, 156); g.fillStyle = "#cfd3dc"; g.fillRect(0, 280, 256, 8); g.fillRect(0, 296, 256, 4);}
		g.fillStyle = U.chaus; g.fillRect(0, 436, 256, 76); g.fillStyle = "#2c2c36"; g.fillRect(0, 442, 256, 8);
	},
}));
export const moUniforme = (peau: string) => habitUniforme(peau, "moUniforme", false);
export const moUniformeF = (peau: string) => habitUniforme(peau, "moUniformeF", true);
MODELES_JUPE.moJupeEcole = (g) => {
	fond(g, U.jupe, 1024, 512, 961);
	for (let i = 0; i < 24; i++) {const x = (i + 0.5) * 1024 / 24; g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x - 5, 0, 10, 512);}
	g.fillStyle = U.or; g.fillRect(0, 0, 1024, 14);                                                    // ourlet doré en haut du canevas
};

// ---------------------------------------------------------------- habitants d'en bas (figurants aux tenues simples et propres) : haut, bas
export const HAUTS_BAS = ["#d9573a", "#3f8f5a", "#e0a82e", "#4a7fc4", "#8e5ab5", "#cf6f93", "#2a9aa0", "#c97a2e"];
export const BAS_BAS = ["#3b4660", "#5a4a3a", "#2f5a4a", "#5a3a4a"];

// ---------------------------------------------------------------- habitants d'en bas : tenue simple, unie et PROPRE (aucune pièce cousue : la pauvreté se dit par l'histoire)
/** T-shirt uni à col rond et petite bande, manches courtes (bras nus), pantalon uni, chaussures sombres. Nom du modèle enregistré (un par couleurs et peau). */
export const moHabitant = (haut: string, bas: string, peau: string, rayure = false) => modeleEte(`moHab-${haut}-${bas}-${rayure ? "r" : "u"}`, peau, (p) => ({
	torse: (g, dos) => {
		fond(g, haut, 512, 512, 971);
		if (!dos) {g.fillStyle = p; g.beginPath(); g.ellipse(256, 0, 70, 52, 0, 0, Math.PI); g.fill(); g.strokeStyle = nuance(haut, 0.85); g.lineWidth = 10; g.beginPath(); g.ellipse(256, 0, 76, 58, 0, 0.05, Math.PI - 0.05); g.stroke();}
		if (rayure) {g.fillStyle = nuance(haut, 1.18); for (const y of [200, 290, 380]) g.fillRect(0, y, 512, 26);}
		bande(g, 488, 24, 512, nuance(haut, 0.9));
	},
	cote: (g) => {fond(g, haut, 256, 512, 973); bande(g, 488, 24, 256, nuance(haut, 0.9));},
	manche: (g) => {peauNue(g, 0, 0, 256, 396, p, 975); fond(g, haut, 256, 130, 977); bande(g, 118, 14, 256, nuance(haut, 0.9));},
	jambe: (g) => {fond(g, bas, 256, 512, 979); g.fillStyle = "#23232b"; g.fillRect(0, 440, 256, 72); g.fillStyle = "#3a3a44"; g.fillRect(0, 446, 256, 8);},
}));
