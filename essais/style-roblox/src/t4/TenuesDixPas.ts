// Tenues de « Dix pas » (a55, Anime Cube, 22/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import, rien de partagé n'est modifié. Repères (comme TenuesMainVide) : torse 512 × 512
// (haut = épaules ; face avant : x petit = droite du personnage), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous
// y 396), jambe 256 × 512 (pied en bas) ; jupe 1024 × 512 (u 0,5 = devant ; y 0 du canevas = ourlet).
// Deux mondes reconnaissables d'un coup d'œil : la VILLE = couleurs vives, tissus propres, rayures ; DEHORS = tissus cousus et
// rapiécés (lin, terre, ocre, pièces de couleur, coutures visibles). Couleurs franches (le contour noir disparaît sur du noir) ;
// pas de brun chaud saturé : `eclAC` + `styleAC` le poussent vers l'orange (piège de a54).
// - `ninoDP` : Nino (12 ans et 6 ans), veste à capuche jaune soleil (capuche modélisée par la troupe), boutons de bois, poche
//   ventrale ; pantalon brun-rouge, bottes ; écharpe rouge modélisée (`echarpe`).
// - `timo13DP` : Timo à 13 ans (ville), tunique bleu roi propre à col blanc, ceinture ; `timo19DP` : Timo à 19 ans (dehors), tunique
//   faite de quatre tissus cousus (ocre, lin, bleu délavé = sa vieille tunique, rouge délavé), coutures en points, manches retroussées
//   dépareillées, pantalon terre à genouillère rapiécée.
// - `gardeDP` : les gardes de la ville, tabard rouge à bordure or et emblème de la ville (anneau d'or et sa porte), manches de maille,
//   ceinture, bottes hautes.
// - `hommeDP` : l'homme qui disparaît, tunique orange vif (se détache de l'herbe), pantalon sable.
// - `mariDP` : chemise moutarde à fleurs bleues ; `femmeDP` + jupe `peignoirDP` : robe de chambre violette à pois blancs, ceinture rose.
// - `vieilleDP` + jupe `robeVieilleDP` : la vieille dame de dehors, robe de lin couverte de pièces cousues (châle = pèlerine).
// - `mereDP` + jupe `jupeMereDP` : la mère, robe turquoise à col blanc, ceinture jaune nouée.
// - foules : `villeDP<i>-<j>` (tunique vive, unie ou à rayures, bas `BAS_VILLE_DP[j]`), `robeVilleDP<i>` + `jupeVilleDP<i>` ;
//   `dehorsDP<i>` (tunique rapiécée), `robeDehorsDP<i>` + `jupeDehorsDP<i>`.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE, ModeleTenue} from "./Tenues4";

export const C_DP = {
	jaune: "#eeb21e", jauneF: "#b87a0e", rouge: "#cc2430", rougeF: "#8a161c", brunRouge: "#74302a", bois: "#7a5236",
	bleu: "#2a62c8", bleuF: "#1c4590", blanc: "#f4f2ec", gris: "#9a9ca6",
	ocre: "#c48c34", lin: "#cdb88e", bleuDelave: "#5a7cae", rougeDelave: "#ae4a40", terre: "#6e5038", olive: "#7a8c38", fil: "#f0e4c8",
	or: "#e0aa2a", orF: "#a87814", maille: "#9aa2ae", mailleF: "#6a7280", cuir: "#4a2c1e",
	orange: "#e06a24", orangeF: "#a8460e", sable: "#c9ac78",
	moutarde: "#dca21e", fleur: "#2a5cc0", violet: "#7a44b4", violetF: "#58308a", rose: "#e86aa0",
	turquoise: "#1c9c9c", turquoiseF: "#137070",
};
const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.06) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.04, 2);};
const bottes = (g: G, c: string, y = 420) => {g.fillStyle = c; g.fillRect(0, y, 256, 512 - y); g.fillStyle = nuance(c, 1.35); g.fillRect(0, y, 256, 8); g.fillStyle = nuance(c, 0.6); g.fillRect(0, 496, 256, 16);};
const boucle = (g: G, x: number, y: number, w: number, h: number, c: string) => {g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(x - w / 2, y - h / 2, w, h); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x - w / 2, y - h / 2, w, 3);};
/** Ligne de points de couture (fil clair, tirets). */
const points = (g: G, pts: [number, number][], c: string = C_DP.fil, ep = 3) => {
	g.save(); g.strokeStyle = c; g.lineWidth = ep; g.setLineDash([9, 7]); g.lineCap = "round"; g.beginPath();
	pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
};
/** Pièce cousue : rectangle de tissu un peu tourné, bord plus sombre, points de couture tout autour, croix aux coins. */
const piece = (g: G, x: number, y: number, w: number, h: number, rot: number, c: string, seed: number) => {
	g.save(); g.translate(x, y); g.rotate(rot);
	g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); trame(g, -w / 2, -h / 2, w, h, 4, 0.08); grain(g, -w / 2, -h / 2, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);
	g.strokeStyle = nuance(c, 0.62); g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
	const m = 7; points(g, [[-w / 2 + m, -h / 2 + m], [w / 2 - m, -h / 2 + m], [w / 2 - m, h / 2 - m], [-w / 2 + m, h / 2 - m], [-w / 2 + m, -h / 2 + m]]);
	g.restore();
};
/** Rayures horizontales régulières (fond déjà peint) de y0 à y1. */
const rayures = (g: G, w: number, y0: number, y1: number, c: string, pas = 44, ep = 16) => {g.fillStyle = c; for (let y = y0 + pas / 2; y < y1; y += pas) g.fillRect(0, y, w, ep);};

// ================================================================ Nino (12 ans ; 6 ans : même modèle)
MODELES_TENUE.ninoDP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.jaune, 512, 512, 9101);
		g.fillStyle = C.jauneF; g.fillRect(0, 0, 512, 22); // encolure (la capuche part de là)
		if (!dos) {
			// ouverture devant, trois boutons de bois à brides, poche ventrale
			g.fillStyle = C.jauneF; g.fillRect(250, 22, 12, 448);
			for (const y of [110, 190, 270]) {g.fillStyle = C.bois; g.beginPath(); g.ellipse(256, y, 22, 9, 0, 0, 7); g.fill(); g.strokeStyle = nuance(C.bois, 0.6); g.lineWidth = 3; g.stroke(); g.strokeStyle = C.cuir; g.lineWidth = 4; g.beginPath(); g.moveTo(222, y); g.lineTo(290, y); g.stroke();}
			g.fillStyle = nuance(C.jaune, 0.9); g.beginPath(); g.moveTo(140, 330); g.lineTo(372, 330); g.lineTo(392, 440); g.lineTo(120, 440); g.closePath(); g.fill();
			g.strokeStyle = C.jauneF; g.lineWidth = 5; g.stroke(); g.fillStyle = C.jauneF; g.fillRect(250, 330, 12, 110);
		} else {
			g.strokeStyle = nuance(C.jaune, 0.82); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 22); g.lineTo(256, 470); g.stroke();
		}
		g.fillStyle = C.jauneF; g.fillRect(0, 466, 512, 46); // bord-côte du bas
		g.strokeStyle = nuance(C.jauneF, 0.8); g.lineWidth = 2; for (let x = 8; x < 512; x += 14) {g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 508); g.stroke();}
	},
	cote: (g) => {fond(g, C_DP.jaune, 256, 512, 9102); g.fillStyle = C_DP.jauneF; g.fillRect(0, 0, 256, 22); g.fillRect(0, 466, 256, 46);},
	manche: (g) => {
		fond(g, C_DP.jaune, 256, 396, 9103);
		g.strokeStyle = nuance(C_DP.jaune, 0.84); g.lineWidth = 3; g.beginPath(); g.moveTo(20, 200); g.quadraticCurveTo(128, 214, 236, 200); g.stroke();
		g.fillStyle = C_DP.jauneF; g.fillRect(0, 346, 256, 50); // poignet en bord-côte
		g.strokeStyle = nuance(C_DP.jauneF, 0.8); g.lineWidth = 2; for (let x = 8; x < 256; x += 14) {g.beginPath(); g.moveTo(x, 350); g.lineTo(x, 392); g.stroke();}
	},
	jambe: (g) => {
		fond(g, C_DP.brunRouge, 256, 512, 9104);
		g.strokeStyle = nuance(C_DP.brunRouge, 0.78); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 410); g.stroke();
		g.fillStyle = nuance(C_DP.brunRouge, 0.85); g.fillRect(0, 396, 256, 24); // revers
		bottes(g, "#3e2a20", 420);
	},
};

// ================================================================ Timo à 13 ans (ville : propre, vif)
MODELES_TENUE.timo13DP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.bleu, 512, 512, 9201);
		if (!dos) {
			g.fillStyle = C.blanc; g.beginPath(); g.moveTo(190, 0); g.lineTo(322, 0); g.lineTo(256, 96); g.closePath(); g.fill(); // col en V blanc
			g.strokeStyle = C.bleuF; g.lineWidth = 8; g.beginPath(); g.moveTo(184, -4); g.lineTo(256, 104); g.lineTo(328, -4); g.stroke();
			g.strokeStyle = C.or; g.lineWidth = 4; g.beginPath(); g.moveTo(200, -4); g.lineTo(256, 84); g.lineTo(312, -4); g.stroke();
		}
		g.fillStyle = C.bleuF; g.fillRect(0, 0, 512, 12);
		g.fillStyle = C.cuir; g.fillRect(0, 382, 512, 30); if (!dos) boucle(g, 256, 397, 34, 26, "#d8b050");
		g.fillStyle = C.bleuF; g.fillRect(0, 490, 512, 22);
	},
	cote: (g) => {fond(g, C_DP.bleu, 256, 512, 9202); g.fillStyle = C_DP.cuir; g.fillRect(0, 382, 256, 30); g.fillStyle = C_DP.bleuF; g.fillRect(0, 490, 256, 22);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, C_DP.bleu, 256, 226, 9203); g.fillStyle = C_DP.blanc; g.fillRect(0, 210, 256, 16);},
	jambe: (g) => {fond(g, C_DP.sable, 256, 512, 9204); g.strokeStyle = nuance(C_DP.sable, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 410); g.stroke(); bottes(g, "#5a3424", 420);},
};

// ================================================================ Timo à 19 ans (dehors : tissus cousus et rapiécés)
MODELES_TENUE.timo19DP = {
	torse: (g, dos) => {
		const C = C_DP;
		// quatre tissus cousus : ocre (haut droit), lin (haut gauche), bleu délavé (bas : le reste de sa tunique de la ville), rouge délavé
		fond(g, C.ocre, 512, 512, 9301);
		g.fillStyle = C.lin; g.beginPath(); g.moveTo(256, 0); g.lineTo(512, 0); g.lineTo(512, 250); g.lineTo(270, 214); g.closePath(); g.fill();
		g.fillStyle = C.bleuDelave; g.beginPath(); g.moveTo(0, 236); g.lineTo(270, 214); g.lineTo(512, 250); g.lineTo(512, 512); g.lineTo(0, 512); g.closePath(); g.fill();
		trame(g, 0, 0, 512, 512, 4, 0.07);
		g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 0); g.lineTo(270, 214); g.moveTo(0, 236); g.lineTo(270, 214); g.lineTo(512, 250); g.stroke();
		points(g, [[264, 0], [278, 210]]); points(g, [[0, 246], [272, 224], [512, 260]]);
		if (!dos) {
			// encolure lacée, pièce rouge délavée sur la poitrine (côté gauche) et petite pièce lin sur le ventre
			g.fillStyle = nuance(C.ocre, 0.7); g.beginPath(); g.moveTo(214, 0); g.lineTo(298, 0); g.lineTo(256, 84); g.closePath(); g.fill();
			g.strokeStyle = C.fil; g.lineWidth = 3; for (const y of [18, 40, 62]) {g.beginPath(); g.moveTo(232 + y * 0.3, y); g.lineTo(280 - y * 0.3, y + 10); g.stroke();}
			piece(g, 390, 130, 92, 74, 0.1, C.rougeDelave, 9302);
			piece(g, 150, 330, 74, 60, -0.14, C.lin, 9303);
		} else {
			piece(g, 160, 120, 96, 80, -0.08, C.rougeDelave, 9304);
			piece(g, 370, 360, 84, 66, 0.12, C.ocre, 9305);
		}
		// ceinture de corde nouée
		g.fillStyle = "#b8a070"; g.fillRect(0, 380, 512, 20); g.strokeStyle = "#8a7448"; g.lineWidth = 2; for (let x = 0; x < 512; x += 12) {g.beginPath(); g.moveTo(x, 380); g.lineTo(x + 10, 400); g.stroke();}
		if (!dos) {g.fillStyle = "#b8a070"; g.fillRect(150, 396, 12, 70); g.fillRect(170, 396, 12, 56);}
		g.fillStyle = nuance(C.bleuDelave, 0.75); g.fillRect(0, 494, 512, 18); points(g, [[0, 488], [512, 488]]);
	},
	cote: (g) => {fond(g, C_DP.ocre, 256, 512, 9306); g.fillStyle = C_DP.bleuDelave; g.fillRect(0, 240, 256, 272); points(g, [[0, 250], [256, 250]]); g.fillStyle = "#b8a070"; g.fillRect(0, 380, 256, 20);},
	manche: (g, peau) => {
		// manche retroussée au-dessus du coude (bourrelet), avant-bras nus ; pièce à l'épaule
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396);
		fond(g, C_DP.lin, 256, 196, 9307);
		piece(g, 128, 70, 120, 64, 0.06, C_DP.bleuDelave, 9308);
		g.fillStyle = nuance(C_DP.lin, 0.82); g.fillRect(0, 180, 256, 30); g.fillStyle = nuance(C_DP.lin, 1.1); g.fillRect(0, 184, 256, 6); points(g, [[0, 198], [256, 198]]);
		// lanière de cuir au poignet
		g.fillStyle = C_DP.cuir; g.fillRect(0, 340, 256, 22);
	},
	jambe: (g) => {
		fond(g, C_DP.terre, 256, 512, 9309);
		piece(g, 128, 250, 120, 90, 0.08, C_DP.olive, 9310); // genouillère rapiécée
		g.strokeStyle = nuance(C_DP.terre, 0.78); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 196); g.stroke();
		// bandes de toile autour des chevilles, bottes usées
		g.fillStyle = C_DP.lin; g.fillRect(0, 380, 256, 44); g.strokeStyle = nuance(C_DP.lin, 0.7); g.lineWidth = 3; for (const y of [392, 408]) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 8); g.stroke();}
		bottes(g, "#4a3424", 424);
	},
};

// ================================================================ les gardes
MODELES_TENUE.gardeDP = {
	torse: (g, dos) => {
		const C = C_DP;
		// maille grise aux épaules (sous le tabard), tabard rouge bordé d'or
		fond(g, C.maille, 512, 512, 9401);
		g.strokeStyle = C.mailleF; g.lineWidth = 2; for (let y = 0; y < 90; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < 512; x += 12) {g.beginPath(); g.arc(x, y, 5, 0, Math.PI); g.stroke();}
		g.fillStyle = C.rouge; g.fillRect(70, 0, 372, 512); g.fillStyle = C.or; g.fillRect(70, 0, 14, 512); g.fillRect(428, 0, 14, 512); g.fillRect(70, 496, 372, 16);
		g.fillStyle = C.rouge; g.beginPath(); g.ellipse(256, 0, 90, 50, 0, 0, Math.PI); g.fill(); g.strokeStyle = C.or; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 0, 90, 50, 0, 0, Math.PI); g.stroke();
		trame(g, 70, 0, 372, 512, 4, 0.05);
		if (!dos) {
			// emblème de la ville : un anneau d'or (le mur) et sa porte
			g.strokeStyle = C.or; g.lineWidth = 14; g.beginPath(); g.arc(256, 196, 58, 0, 7); g.stroke();
			g.fillStyle = C.or; g.beginPath(); g.moveTo(236, 254); g.lineTo(236, 226); g.arc(256, 226, 20, Math.PI, 0); g.lineTo(276, 254); g.closePath(); g.fill();
			g.strokeStyle = C.orF; g.lineWidth = 3; g.beginPath(); g.arc(256, 196, 50, 0, 7); g.stroke();
		}
		g.fillStyle = C.cuir; g.fillRect(0, 372, 512, 34); if (!dos) {g.fillStyle = C.or; g.fillRect(234, 368, 44, 42); g.fillStyle = C.orF; g.fillRect(244, 378, 24, 22);}
	},
	cote: (g) => {fond(g, C_DP.maille, 256, 512, 9402); g.strokeStyle = C_DP.mailleF; g.lineWidth = 2; for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < 256; x += 12) {g.beginPath(); g.arc(x, y, 5, 0, Math.PI); g.stroke();} g.fillStyle = C_DP.cuir; g.fillRect(0, 372, 256, 34);},
	manche: (g) => {
		fond(g, C_DP.maille, 256, 396, 9403);
		g.strokeStyle = C_DP.mailleF; g.lineWidth = 2; for (let y = 0; y < 330; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < 256; x += 12) {g.beginPath(); g.arc(x, y, 5, 0, Math.PI); g.stroke();}
		g.fillStyle = C_DP.rouge; g.fillRect(0, 0, 256, 60); g.fillStyle = C_DP.or; g.fillRect(0, 52, 256, 10); // épaulette rouge bordée d'or
		g.fillStyle = C_DP.cuir; g.fillRect(0, 316, 256, 80); g.fillStyle = C_DP.or; g.fillRect(0, 316, 256, 6); // gants à crispin
	},
	jambe: (g) => {fond(g, "#4a5a8a", 256, 512, 9404); g.strokeStyle = "#36446c"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 330); g.stroke(); bottes(g, "#2e2420", 330);},
};

// ================================================================ l'homme qui disparaît
MODELES_TENUE.hommeDP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.orange, 512, 512, 9501);
		if (!dos) {g.fillStyle = C.blanc; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(256, 80); g.closePath(); g.fill(); g.strokeStyle = C.orangeF; g.lineWidth = 7; g.beginPath(); g.moveTo(200, -4); g.lineTo(256, 88); g.lineTo(312, -4); g.stroke();}
		g.fillStyle = C.orangeF; g.fillRect(0, 0, 512, 14);
		g.fillStyle = C.bleuF; g.fillRect(0, 380, 512, 26); g.fillStyle = C.orangeF; g.fillRect(0, 492, 512, 20);
	},
	cote: (g) => {fond(g, C_DP.orange, 256, 512, 9502); g.fillStyle = C_DP.bleuF; g.fillRect(0, 380, 256, 26);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, C_DP.orange, 256, 300, 9503); g.fillStyle = C_DP.orangeF; g.fillRect(0, 286, 256, 14);},
	jambe: (g) => {fond(g, C_DP.sable, 256, 512, 9504); g.strokeStyle = nuance(C_DP.sable, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 410); g.stroke(); bottes(g, "#5a3a2a", 424);},
};

// ================================================================ le couple « vue sur mur »
MODELES_TENUE.mariDP = {
	torse: (g, dos) => {
		const C = C_DP, r = alea(9601);
		fond(g, C.moutarde, 512, 512, 9602);
		// fleurs bleues à cinq pétales semées en quinconce
		for (let y = 30; y < 500; y += 62) for (let x = (y / 62) % 2 ? 20 : 52; x < 512; x += 64) {
			const cx = x + (r() - 0.5) * 8, cy = y + (r() - 0.5) * 8;
			g.fillStyle = C.fleur; for (let k = 0; k < 5; k++) {const a = k * 1.2566; g.beginPath(); g.arc(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 7, 0, 7); g.fill();}
			g.fillStyle = C.blanc; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
		}
		if (!dos) {
			// col ouvert, boutonnage
			g.fillStyle = nuance(C.moutarde, 0.85); for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 70); g.lineTo(256 + s * 96, 0); g.lineTo(256 + s * 120, 0); g.lineTo(256 + s * 70, 56); g.closePath(); g.fill();}
			g.fillStyle = "#f2d0b4"; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(256, 70); g.closePath(); g.fill();
			g.strokeStyle = nuance(C.moutarde, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(256, 70); g.lineTo(256, 512); g.stroke();
			for (const y of [130, 210, 290, 370, 450]) {g.fillStyle = C.blanc; g.beginPath(); g.arc(268, y, 7, 0, 7); g.fill();}
		}
	},
	cote: (g) => {fond(g, C_DP.moutarde, 256, 512, 9603); g.fillStyle = C_DP.fleur; for (let y = 40; y < 512; y += 62) for (let x = 30; x < 256; x += 64) {g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();}},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, C_DP.moutarde, 256, 190, 9604); g.fillStyle = C_DP.fleur; for (let y = 30; y < 170; y += 62) for (let x = 30; x < 256; x += 64) {g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();} g.fillStyle = nuance(C_DP.moutarde, 0.75); g.fillRect(0, 176, 256, 14);},
	jambe: (g) => {fond(g, "#6a7a9e", 256, 512, 9605); g.strokeStyle = "#56648a"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 440); g.stroke(); g.fillStyle = C_DP.rouge; g.fillRect(0, 452, 256, 60); g.fillStyle = C_DP.rougeF; g.fillRect(0, 496, 256, 16);}, // chaussons rouges
};
const pois = (g: G, w: number, h: number, c: string, pas = 46, r = 7) => {g.fillStyle = c; for (let y = 16; y < h; y += pas) for (let x = (y / pas) % 2 < 1 ? 14 : 14 + pas / 2; x < w; x += pas) {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();}};
MODELES_TENUE.femmeDP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.violet, 512, 512, 9701); pois(g, 512, 512, C.blanc);
		if (!dos) {
			// revers croisés (châle de la robe de chambre) bordés de rose
			g.fillStyle = C.violetF; g.beginPath(); g.moveTo(150, 0); g.lineTo(220, 0); g.lineTo(300, 330); g.lineTo(250, 360); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(362, 0); g.lineTo(292, 0); g.lineTo(256, 200); g.lineTo(300, 330); g.closePath(); g.fill();
			g.fillStyle = "#f6dccb"; g.beginPath(); g.moveTo(220, 0); g.lineTo(292, 0); g.lineTo(256, 150); g.closePath(); g.fill();
			g.strokeStyle = C.rose; g.lineWidth = 8; g.beginPath(); g.moveTo(150, 0); g.lineTo(250, 360); g.moveTo(362, 0); g.lineTo(300, 330); g.stroke();
		}
		// ceinture rose nouée
		g.fillStyle = C.rose; g.fillRect(0, 372, 512, 30); if (!dos) {g.beginPath(); g.ellipse(330, 387, 22, 16, 0, 0, 7); g.fill(); g.fillRect(318, 396, 14, 90); g.fillRect(338, 396, 12, 70);}
	},
	cote: (g) => {fond(g, C_DP.violet, 256, 512, 9702); pois(g, 256, 512, C_DP.blanc); g.fillStyle = C_DP.rose; g.fillRect(0, 372, 256, 30);},
	manche: (g) => {fond(g, C_DP.violet, 256, 396, 9703); pois(g, 256, 340, C_DP.blanc); g.fillStyle = C_DP.violetF; g.fillRect(0, 330, 256, 66); g.fillStyle = C_DP.rose; g.fillRect(0, 330, 256, 8);},
	jambe: (g) => {g.fillStyle = "#f6dccb"; g.fillRect(0, 0, 256, 512); g.fillStyle = C_DP.rose; g.fillRect(0, 448, 256, 64); g.fillStyle = nuance(C_DP.rose, 0.7); g.fillRect(0, 496, 256, 16);},
};
MODELES_JUPE.peignoirDP = (g) => {
	const W = 1024, H = 512;
	fond(g, C_DP.violet, W, H, 9704); pois(g, W, H, C_DP.blanc);
	g.fillStyle = C_DP.violetF; g.fillRect(0, 0, W, 26); g.fillStyle = C_DP.rose; g.fillRect(0, 22, W, 6);
	g.fillStyle = C_DP.violetF; g.fillRect(0.5 * W - 30, 0, 40, H); g.fillStyle = C_DP.rose; g.fillRect(0.5 * W + 8, 0, 8, H);
};

// ================================================================ la vieille dame aux ballons (dehors)
MODELES_TENUE.vieilleDP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.lin, 512, 512, 9801);
		piece(g, dos ? 140 : 380, 150, 90, 80, 0.12, C.bleuDelave, 9802);
		piece(g, dos ? 360 : 140, 290, 80, 70, -0.1, C.rougeDelave, 9803);
		piece(g, 260, dos ? 420 : 60, 70, 52, 0.05, C.olive, 9804);
		points(g, [[0, 220], [512, 232]]);
		g.fillStyle = C.terre; g.fillRect(0, 370, 512, 22);
	},
	cote: (g) => {fond(g, C_DP.lin, 256, 512, 9805); piece(g, 128, 200, 90, 70, 0.1, C_DP.ocre, 9806); g.fillStyle = C_DP.terre; g.fillRect(0, 370, 256, 22);},
	manche: (g) => {fond(g, C_DP.lin, 256, 396, 9807); piece(g, 128, 230, 110, 70, -0.08, C_DP.ocre, 9808); g.fillStyle = nuance(C_DP.lin, 0.8); g.fillRect(0, 356, 256, 40); points(g, [[0, 352], [256, 352]]);},
	jambe: (g) => {g.fillStyle = "#5a4a3c"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#3a2c22"; g.fillRect(0, 430, 256, 82);},
};
MODELES_JUPE.robeVieilleDP = (g) => {
	const C = C_DP;
	fond(g, C.lin, 1024, 512, 9809);
	const r = alea(9810), cols = [C.bleuDelave, C.rougeDelave, C.ocre, C.olive, "#8a6a9a"];
	for (let i = 0; i < 9; i++) piece(g, 60 + i * 112 + (r() - 0.5) * 30, 120 + r() * 300, 70 + r() * 40, 60 + r() * 40, (r() - 0.5) * 0.3, cols[i % cols.length], 9811 + i);
	g.fillStyle = C.terre; g.fillRect(0, 0, 1024, 22); points(g, [[0, 30], [1024, 30]]);
};

// ================================================================ la mère (ville)
MODELES_TENUE.mereDP = {
	torse: (g, dos) => {
		const C = C_DP;
		fond(g, C.turquoise, 512, 512, 9901);
		if (!dos) {
			g.fillStyle = C.blanc; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 4); g.quadraticCurveTo(256 + s * 120, 0, 256 + s * 150, 30); g.quadraticCurveTo(256 + s * 110, 100, 256, 60); g.closePath(); g.fill();}
			g.strokeStyle = C.turquoiseF; g.lineWidth = 3; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 4); g.quadraticCurveTo(256 + s * 120, 0, 256 + s * 150, 30); g.quadraticCurveTo(256 + s * 110, 100, 256, 60); g.stroke();}
			for (const y of [130, 200, 270]) {g.fillStyle = C.blanc; g.beginPath(); g.arc(256, y, 10, 0, 7); g.fill();}
		}
		g.fillStyle = C.jaune; g.fillRect(0, 368, 512, 32); if (!dos) {g.beginPath(); g.ellipse(360, 384, 22, 16, 0, 0, 7); g.fill(); g.fillRect(348, 392, 14, 84); g.fillRect(368, 392, 12, 64);}
	},
	cote: (g) => {fond(g, C_DP.turquoise, 256, 512, 9902); g.fillStyle = C_DP.jaune; g.fillRect(0, 368, 256, 32);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, C_DP.turquoise, 256, 286, 9903); g.fillStyle = C_DP.blanc; g.fillRect(0, 270, 256, 16);},
	jambe: (g) => {g.fillStyle = "#f6dccb"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#6a3a2a"; g.fillRect(0, 440, 256, 72);},
};
MODELES_JUPE.jupeMereDP = (g) => {fond(g, C_DP.turquoise, 1024, 512, 9904); g.fillStyle = C_DP.blanc; g.fillRect(0, 12, 1024, 14); g.strokeStyle = C_DP.turquoiseF; g.lineWidth = 3; for (let k = 0; k < 12; k++) {const x = (k + 0.5) / 12 * 1024; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}};

// ================================================================ foules
/** Ville : 10 couleurs vives et propres (ni noir ni sombre : le contour doit se voir). */
export const COULEURS_VILLE_DP = ["#2a64c8", "#d0302a", "#e0a020", "#7a44b0", "#1f9a9a", "#e06a24", "#c83a7a", "#4a9ae0", "#8ab42a", "#e8c838"];
/** Bas de la ville : blanc cassé, gris clair, bleu marine moyen, sable. */
export const BAS_VILLE_DP = ["#e8e2d4", "#9a9aa6", "#3e5288", "#c9ac78"];
/** Dehors : tons de base (lin, ocre, terre, grège, terre cuite douce, olive pâle) et pièces de couleur. */
export const TONS_DEHORS_DP = ["#cdb88e", "#c48c34", "#7a5a40", "#a89a7a", "#b8805a", "#9a9a62"];
export const PIECES_DEHORS_DP = ["#5a7cae", "#ae4a40", "#7a8c38", "#c48c34", "#8a6a9a", "#e0d0a8", "#3a8a8a"];
const tuniqueVille = (c1: string, seed: number, bas: string, raye: boolean): ModeleTenue => {
	const col = nuance(c1, 0.7), clair = "#f4efe4";
	return {
		torse: (g, dos) => {
			fond(g, c1, 512, 512, seed);
			if (raye) rayures(g, 512, 30, 370, clair, 48, 14);
			g.fillStyle = col; g.fillRect(0, 0, 512, 22);
			if (!dos) {g.fillStyle = clair; g.beginPath(); g.moveTo(216, 0); g.lineTo(296, 0); g.lineTo(256, 70); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(212, 0); g.lineTo(256, 76); g.lineTo(300, 0); g.stroke();}
			g.fillStyle = "#3e2a20"; g.fillRect(0, 380, 512, 26); if (!dos) boucle(g, 256, 393, 30, 22, "#d8b050");
			g.fillStyle = col; g.fillRect(0, 492, 512, 20);
		},
		cote: (g) => {fond(g, c1, 256, 512, seed + 1); if (raye) rayures(g, 256, 30, 370, clair, 48, 14); g.fillStyle = col; g.fillRect(0, 0, 256, 22); g.fillStyle = "#3e2a20"; g.fillRect(0, 380, 256, 26);},
		manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, c1, 256, 230, seed + 2); if (raye) rayures(g, 256, 0, 210, clair, 48, 14); g.fillStyle = col; g.fillRect(0, 216, 256, 14);},
		jambe: (g) => {fond(g, bas, 256, 512, seed + 3); g.strokeStyle = nuance(bas, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 410); g.stroke(); bottes(g, "#3e2a1c", 424);},
	};
};
const robeVille = (c1: string, seed: number): ModeleTenue => ({
	torse: (g, dos) => {fond(g, c1, 512, 512, seed); if (!dos) {g.fillStyle = "#f4efe4"; g.beginPath(); g.ellipse(256, 0, 84, 46, 0, 0, Math.PI); g.fill();} g.fillStyle = nuance(c1, 0.7); g.fillRect(0, 360, 512, 22);},
	cote: (g) => {fond(g, c1, 256, 512, seed + 1); g.fillStyle = nuance(c1, 0.7); g.fillRect(0, 360, 256, 22);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, c1, 256, 200, seed + 2); g.fillStyle = "#f4efe4"; g.fillRect(0, 186, 256, 14);},
	jambe: (g) => {g.fillStyle = "#ecdcc4"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#5a3a26"; g.fillRect(0, 430, 256, 82);},
});
COULEURS_VILLE_DP.forEach((c, i) => {
	BAS_VILLE_DP.forEach((b, j) => {MODELES_TENUE[`villeDP${i}-${j}`] = tuniqueVille(c, 10101 + i * 13 + j * 3, b, (i + j) % 3 === 0);});
	MODELES_TENUE[`robeVilleDP${i}`] = robeVille(c, 10301 + i * 11);
	MODELES_JUPE[`jupeVilleDP${i}`] = (g) => {fond(g, c, 1024, 512, 10401 + i); if (i % 2) rayures(g, 1024, 40, 512, "#f4efe4", 56, 14); g.fillStyle = nuance(c, 0.7); g.fillRect(0, 0, 1024, 18); g.fillStyle = "#f4efe4"; g.fillRect(0, 22, 1024, 6);};
});
/** Tunique de dehors n° i : ton de base, deux ou trois pièces de couleur cousues, coutures en points, ceinture de corde. */
const tuniqueDehors = (i: number): ModeleTenue => {
	const base = TONS_DEHORS_DP[i % TONS_DEHORS_DP.length], s = 10501 + i * 17;
	const P = (k: number) => PIECES_DEHORS_DP[(i * 3 + k) % PIECES_DEHORS_DP.length];
	return {
		torse: (g, dos) => {
			const r = alea(s);
			fond(g, base, 512, 512, s, 0.08);
			// une bande d'un autre tissu cousue en travers (une sur deux), puis des pièces
			if (i % 2) {g.fillStyle = nuance(P(2), 1.05); g.fillRect(0, 250, 512, 90); trame(g, 0, 250, 512, 90, 4, 0.08); points(g, [[0, 256], [512, 256]]); points(g, [[0, 334], [512, 334]]);}
			piece(g, dos ? 150 + r() * 40 : 360 + r() * 40, 120 + r() * 50, 80 + r() * 30, 64 + r() * 20, (r() - 0.5) * 0.3, P(0), s + 1);
			piece(g, dos ? 360 : 150 + r() * 30, 300 + r() * 50, 70 + r() * 20, 56 + r() * 20, (r() - 0.5) * 0.3, P(1), s + 2);
			if (!dos) {g.fillStyle = nuance(base, 0.7); g.beginPath(); g.moveTo(216, 0); g.lineTo(296, 0); g.lineTo(256, 64); g.closePath(); g.fill(); points(g, [[208, 0], [256, 74], [304, 0]]);}
			g.fillStyle = "#b8a070"; g.fillRect(0, 382, 512, 18); g.strokeStyle = "#8a7448"; g.lineWidth = 2; for (let x = 0; x < 512; x += 12) {g.beginPath(); g.moveTo(x, 382); g.lineTo(x + 10, 400); g.stroke();}
			g.fillStyle = nuance(base, 0.78); g.fillRect(0, 494, 512, 18); points(g, [[0, 488], [512, 488]]);
		},
		cote: (g) => {fond(g, base, 256, 512, s + 3, 0.08); points(g, [[128, 0], [128, 512]]); g.fillStyle = "#b8a070"; g.fillRect(0, 382, 256, 18);},
		manche: (g, peau) => {
			g.fillStyle = peau; g.fillRect(0, 0, 256, 396);
			const long = i % 3 !== 0, bas = long ? 396 : 210;
			fond(g, i % 4 === 1 ? P(1) : base, 256, bas, s + 4, 0.08);
			if (long) {piece(g, 128, 250, 100, 60, 0.1, P(0), s + 5); g.fillStyle = nuance(base, 0.75); g.fillRect(0, 352, 256, 44);}
			else {g.fillStyle = nuance(base, 0.8); g.fillRect(0, 190, 256, 22);}
			points(g, [[0, 12], [256, 12]]);
		},
		jambe: (g) => {
			const b = ["#6e5038", "#8a7a5a", "#5a5040", "#a08a62"][i % 4];
			fond(g, b, 256, 512, s + 6, 0.08);
			if (i % 2 === 0) piece(g, 128, 250, 110, 80, (i % 3 - 1) * 0.1, P(2), s + 7);
			g.fillStyle = "#d8c8a0"; g.fillRect(0, 392, 256, 34); g.strokeStyle = "#a8986e"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 404); g.lineTo(256, 412); g.stroke();
			bottes(g, "#4a3424", 426);
		},
	};
};
const robeDehors = (i: number): ModeleTenue => {
	const base = TONS_DEHORS_DP[(i + 2) % TONS_DEHORS_DP.length], s = 10701 + i * 19, P = (k: number) => PIECES_DEHORS_DP[(i * 2 + k) % PIECES_DEHORS_DP.length];
	return {
		torse: (g, dos) => {fond(g, base, 512, 512, s, 0.08); piece(g, dos ? 160 : 360, 160, 84, 70, 0.1, P(0), s + 1); if (!dos) {g.fillStyle = "#e8dcc0"; g.beginPath(); g.ellipse(256, 0, 80, 44, 0, 0, Math.PI); g.fill(); points(g, [[176, 4], [256, 50], [336, 4]]);} g.fillStyle = nuance(base, 0.7); g.fillRect(0, 360, 512, 22);},
		cote: (g) => {fond(g, base, 256, 512, s + 2, 0.08); g.fillStyle = nuance(base, 0.7); g.fillRect(0, 360, 256, 22);},
		manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, base, 256, 330, s + 3, 0.08); piece(g, 128, 160, 90, 56, -0.1, P(1), s + 4); g.fillStyle = nuance(base, 0.75); g.fillRect(0, 312, 256, 18);},
		jambe: (g) => {g.fillStyle = "#6a5a48"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#3e3024"; g.fillRect(0, 430, 256, 82);},
	};
};
for (let i = 0; i < 12; i++) {
	MODELES_TENUE[`dehorsDP${i}`] = tuniqueDehors(i);
	MODELES_TENUE[`robeDehorsDP${i}`] = robeDehors(i);
	MODELES_JUPE[`jupeDehorsDP${i}`] = (g) => {
		const base = TONS_DEHORS_DP[(i + 2) % TONS_DEHORS_DP.length], r = alea(10901 + i);
		fond(g, base, 1024, 512, 10901 + i, 0.08);
		for (let k = 0; k < 6; k++) piece(g, 80 + k * 170 + (r() - 0.5) * 40, 140 + r() * 260, 70 + r() * 40, 56 + r() * 40, (r() - 0.5) * 0.3, PIECES_DEHORS_DP[(i + k) % PIECES_DEHORS_DP.length], 10921 + i * 7 + k);
		g.fillStyle = nuance(base, 0.72); g.fillRect(0, 0, 1024, 20); points(g, [[0, 28], [1024, 28]]);
	};
}
