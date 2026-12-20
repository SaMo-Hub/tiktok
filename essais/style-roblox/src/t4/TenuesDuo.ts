// Tenues du duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules ; face avant, x petit = droite du personnage),
// côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
// - `kenzo` : blazer blanc cassé uni porté ouvert (revers soulignés d'un fin liseré noir) sur une chemise noire au col ouvert,
//   manches de la même teinte que le torse (poignet de chemise noir qui dépasse), pantalon blanc cassé, baskets blanches.
//   Style du duo de Toromation, sans son costume à rayures ni sa croix : la chaîne et sa plaque sont en 3D (AccessoiresDuo).
// - `ambre` : top blanc à fines bretelles (épaules et bras nus), bordure festonnée, jean bleu clair taille haute, baskets blanches.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const CREME = "#ffecca"; // = PEAU_DUO (TroupeDuo)
const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.05) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.04, 2);};
const poly = (g: G, pts: [number, number][], c: string) => {g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();};
const trait = (g: G, pts: [number, number][], c: string, ep: number) => {g.strokeStyle = c; g.lineWidth = ep; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();};
const bouton = (g: G, x: number, y: number, c: string, r = 9) => {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = nuance(c, 0.75); for (const [dx, dy] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) {g.beginPath(); g.arc(x + dx, y + dy, 1.4, 0, 7); g.fill();}};
/** Basket blanche peinte en bas d'une jambe : tige, semelle grise, lacets, virgule de couleur absente (aucun logo). */
const basket = (g: G, y0: number, c = "#f8f8f6", semelle = "#c9cbd0", lacet = "#e2e4e8") => {
	g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0);
	g.fillStyle = nuance(c, 0.9); g.fillRect(0, y0, 256, 8);
	g.fillStyle = semelle; g.fillRect(0, 490, 256, 22); g.fillStyle = nuance(semelle, 0.8); g.fillRect(0, 488, 256, 4);
	// lacets en croix sur le dessus du pied (face avant de la jambe = u 0,25…0,75 environ)
	for (let k = 0; k < 4; k++) {const y = y0 + 16 + k * 14; trait(g, [[96, y], [160, y + 8]], lacet, 4); trait(g, [[160, y], [96, y + 8]], lacet, 4);}
	g.strokeStyle = nuance(c, 0.82); g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0 + 50); g.quadraticCurveTo(128, y0 + 30, 256, y0 + 50); g.stroke();
};

// ================================================================ Kenzo
const KZ = {blazer: "#f8f6f1", ombre: "#ddd8ce", liser: "#17171b", chemise: "#141418", chemiseR: "#2a2a32", bouton: "#ece8e0", pantalon: "#f5f2ec"};
MODELES_TENUE.kenzo = {
	torse: (g, dos) => {
		fond(g, KZ.blazer, 512, 512, 1301, 0.04);
		if (!dos) {
			// chemise noire dans l'ouverture du blazer, col ouvert (peau en V), pans du col en pointe sur les revers
			poly(g, [[150, 0], [362, 0], [256, 372]], KZ.chemise);
			trame(g, 150, 0, 212, 372, 4, 0.05);
			poly(g, [[206, 0], [306, 0], [256, 112]], CREME);
			poly(g, [[256, 112], [276, 82], [268, 128]], KZ.chemiseR);
			for (const s of [-1, 1]) {
				// pointe du col de chemise rabattue sur le revers
				poly(g, [[256 + s * 52, -2], [256 + s * 108, 0], [256 + s * 98, 74], [256 + s * 40, 30]], KZ.chemise);
				trait(g, [[256 + s * 52, -2], [256 + s * 40, 30], [256 + s * 98, 74]], KZ.chemiseR, 3);
				// revers du blazer : bande le long de l'ouverture, cran à y 150, liseré noir sur les deux bords
				const ext: [number, number][] = [[256 + s * 140, 0], [256 + s * 150, 150], [256 + s * 128, 160], [256 + s * 70, 300], [256 + s * 24, 372]];
				const int: [number, number][] = [[256 + s * 24, 372], [256 + s * 106, 0]];
				poly(g, [...ext, ...int], nuance(KZ.blazer, 1.02));
				trait(g, ext, KZ.liser, 4); trait(g, int, KZ.liser, 4);
				// ombre fine sous le revers
				trait(g, [[256 + s * 154, 152], [256 + s * 132, 166], [256 + s * 74, 306], [256 + s * 30, 380]], "rgba(120,110,95,0.35)", 5);
				// poche passepoilée basse
				poly(g, [[256 + s * 96, 420], [256 + s * 196, 414], [256 + s * 196, 426], [256 + s * 96, 432]], KZ.ombre);
			}
			// le blazer se ferme d'un bouton sous l'ouverture, puis les deux pans s'écartent en V renversé
			trait(g, [[256, 372], [256, 448]], KZ.ombre, 3);
			poly(g, [[256, 448], [214, 512], [298, 512]], KZ.chemise);
			trait(g, [[256, 448], [214, 512]], KZ.liser, 3); trait(g, [[256, 448], [298, 512]], KZ.liser, 3);
			bouton(g, 256, 398, KZ.bouton, 10);
		} else {
			// dos : couture au milieu, fente basse, empiècement des épaules à peine marqué
			trait(g, [[256, 20], [256, 440]], KZ.ombre, 3);
			trait(g, [[256, 440], [256, 512]], nuance(KZ.ombre, 0.85), 4);
			trait(g, [[0, 40], [512, 40]], "rgba(150,140,120,0.25)", 2);
		}
	},
	cote: (g) => {fond(g, KZ.blazer, 256, 512, 1302, 0.04); trait(g, [[128, 30], [128, 512]], "rgba(150,140,120,0.3)", 2);},
	manche: (g) => {
		fond(g, KZ.blazer, 256, 396, 1303, 0.04);
		trait(g, [[30, 40], [36, 340]], "rgba(150,140,120,0.22)", 2);
		// trois petits boutons au poignet, puis le poignet de la chemise noire qui dépasse
		for (const x of [150, 176, 202]) bouton(g, x, 340, KZ.bouton, 6);
		g.fillStyle = KZ.chemise; g.fillRect(0, 368, 256, 28); g.fillStyle = KZ.chemiseR; g.fillRect(0, 368, 256, 4);
	},
	jambe: (g) => {
		fond(g, KZ.pantalon, 256, 512, 1304, 0.04);
		trait(g, [[128, 0], [124, 430]], "rgba(150,140,120,0.35)", 3); // pli marqué devant
		g.fillStyle = nuance(KZ.pantalon, 0.88); g.fillRect(0, 424, 256, 8);
		basket(g, 432);
	},
};

// ================================================================ Ambre
const AM = {top: "#ffffff", topO: "#e6e2dc", jean: "#8fb4dc", jeanF: "#7aa0c8", jeanC: "#b4cfec", couture: "#e3b36a", rivet: "#c9ccd4"};
/** Bordure festonnée en haut du top (petites dents rondes). */
const feston = (g: G, x0: number, x1: number, y: number) => {g.fillStyle = AM.top; for (let x = x0; x < x1; x += 16) {g.beginPath(); g.arc(x + 8, y, 8, Math.PI, 0); g.fill();} g.fillStyle = AM.topO; for (let x = x0; x < x1; x += 16) {g.beginPath(); g.arc(x + 8, y + 2, 2.2, 0, 7); g.fill();}};
const jeanHaut = (g: G, w: number, seed: number, avant: boolean) => {
	// jean taille haute : ceinture du jean à y 392, coutures dorées, bouton et passants
	g.fillStyle = AM.jean; g.fillRect(0, 392, w, 120); trame(g, 0, 392, w, 120, 3, 0.07); grain(g, 0, 392, w, 120, 900, alea(seed), 0.06, 2);
	g.fillStyle = AM.jeanF; g.fillRect(0, 392, w, 30);
	trait(g, [[0, 396], [w, 396]], AM.couture, 2); trait(g, [[0, 418], [w, 418]], AM.couture, 2);
	for (const x of avant ? [70, 170, 342, 442] : [60, 200]) {g.fillStyle = AM.jeanF; g.fillRect(x, 388, 12, 36); trait(g, [[x + 2, 390], [x + 2, 422]], AM.couture, 1.5);}
	if (avant) {
		const bx = 256; g.fillStyle = AM.rivet; g.beginPath(); g.arc(bx, 407, 9, 0, 7); g.fill(); g.fillStyle = nuance(AM.rivet, 0.7); g.beginPath(); g.arc(bx, 407, 4, 0, 7); g.fill();
		trait(g, [[bx + 26, 422], [bx + 26, 512]], AM.couture, 2); trait(g, [[bx, 422], [bx, 512]], nuance(AM.jean, 0.8), 2);
		for (const s of [-1, 1]) trait(g, [[256 + s * 200, 422], [256 + s * 120, 470], [256 + s * 112, 512]], AM.couture, 2); // poches avant
	}
};
MODELES_TENUE.ambre = {
	torse: (g, dos) => {
		g.fillStyle = CREME; g.fillRect(0, 0, 512, 512);
		const yHaut = dos ? 96 : 128;
		// top blanc : bord supérieur légèrement en cœur devant, droit derrière
		g.fillStyle = AM.top; g.beginPath(); g.moveTo(0, yHaut + (dos ? 0 : -10));
		if (!dos) {g.quadraticCurveTo(128, yHaut + 22, 252, yHaut + 14); g.lineTo(260, yHaut + 14); g.quadraticCurveTo(384, yHaut + 22, 512, yHaut - 10);}
		else g.lineTo(512, yHaut);
		g.lineTo(512, 400); g.lineTo(0, 400); g.closePath(); g.fill();
		trame(g, 0, yHaut, 512, 290, 3, 0.02);
		feston(g, 0, 512, yHaut + (dos ? 0 : 6));
		g.fillStyle = "rgba(150,140,130,0.25)"; g.fillRect(0, yHaut + (dos ? 8 : 14), 512, 4);
		g.fillStyle = "#cfc6ba"; g.fillRect(0, yHaut - (dos ? 9 : 3), 512, 3); // ourlet cerné : le bord se lit sur la peau, même de dos
		// fines bretelles de l'épaule au bord du top
		for (const x of [164, 348]) {g.fillStyle = "#c9c0b4"; g.fillRect(x - 13, 0, 26, yHaut + 10); g.fillStyle = AM.top; g.fillRect(x - 10, 0, 20, yHaut + 10);}
		if (!dos) {
			// petit nœud au milieu du décolleté, fronces légères sous la poitrine
			g.fillStyle = AM.topO; g.beginPath(); g.ellipse(246, yHaut + 22, 9, 6, -0.4, 0, 7); g.ellipse(266, yHaut + 22, 9, 6, 0.4, 0, 7); g.fill();
			g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, yHaut + 22, 4, 0, 7); g.fill();
			for (const x of [150, 210, 300, 360]) trait(g, [[x, yHaut + 60], [x + 4, yHaut + 130]], "rgba(170,160,150,0.35)", 2);
		}
		jeanHaut(g, 512, dos ? 1312 : 1311, !dos);
	},
	cote: (g) => {
		g.fillStyle = CREME; g.fillRect(0, 0, 256, 512);
		g.fillStyle = AM.top; g.fillRect(0, 112, 256, 288); trame(g, 0, 112, 256, 288, 3, 0.02); feston(g, 0, 256, 118); g.fillStyle = "#cfc6ba"; g.fillRect(0, 104, 256, 3);
		jeanHaut(g, 256, 1313, false);
	},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396);},
	jambe: (g) => {
		g.fillStyle = AM.jean; g.fillRect(0, 0, 256, 512); trame(g, 0, 0, 256, 512, 3, 0.07); grain(g, 0, 0, 256, 512, 2400, alea(1314), 0.06, 2);
		// délavé clair sur le devant de la cuisse et au genou, coutures dorées sur les côtés
		const d = g.createLinearGradient(60, 0, 196, 0); d.addColorStop(0, "rgba(180,207,236,0)"); d.addColorStop(0.5, "rgba(190,214,240,0.55)"); d.addColorStop(1, "rgba(180,207,236,0)");
		g.fillStyle = d; g.fillRect(60, 20, 136, 380);
		trait(g, [[6, 0], [6, 440]], AM.couture, 2); trait(g, [[250, 0], [250, 440]], AM.couture, 2);
		g.fillStyle = AM.jeanF; g.fillRect(0, 428, 256, 12); trait(g, [[0, 432], [256, 432]], AM.couture, 1.5);
		basket(g, 440);
	},
};
