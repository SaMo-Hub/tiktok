// Tenues de « La lame rouge » (Anime Cube, 20/12/2026 ; bible : episodes/serie-lame-rouge.md), habit `{type: "mesure", modele}` :
// peintes ici et enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Repères logiques : torse 512 × 512
// (haut = épaules ; sur la face avant, x petit = droite du personnage), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4
// sous y 396), jambe 256 × 512 (pied en bas) ; jupe 1024 × 512 (u 0,5 = devant ; y 0 du canevas = ourlet).
// - Uniforme de l'école de sabre (même coupe pour tous les élèves, couleurs neutres : la couleur de la lame n'est pas connue) : veste
//   croisée gris ardoise à col croisé (façon kimono) sur une sous-veste blanc cassé, large ceinture noire nouée, écusson aux deux
//   sabres croisés ; pantalon large façon hakama = jupe 3D `hakamaEcole` (les jambes peintes dessous restent un pantalon sombre et
//   des bottes basses : sans la jupe, la tenue tient). `ecole` (élèves, Yuna), `ecoleOr` (Darius : liserés, boutons et écusson d'or).
// - `yunaNuit` (tunique de nuit beige grisé, pieds nus), `yunaEnfant` (chemise de nuit claire + jupe 3D `chemiseNuit`).
// - `forgeron` (chemise écrue aux manches retroussées, tablier de cuir roussi à bavette, ceinture) et `forgeronDore` (taches d'or).
// - `directeur` (redingote noire à reflets bordeaux, boutons d'argent, chaîne de montre ; pans = jupe 3D `redingote`),
//   `directeurOuvert` (col défait : peau et cicatrice rouge de l'épaule au cou, partie 5).
// - `gardeEcole` (brigandine sombre rivetée, mailles), le reste des gardes passe par l'habit `armure` de Tenues4.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const CREME = "#fcdfd0";
const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.07) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string, ep = 3) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, ep); g.fillRect(0, y + h - ep, w, ep);}};
const bouton = (g: G, x: number, y: number, c: string, r = 11) => {g.fillStyle = nuance(c, 0.5); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, 7); g.fill();};
/** Bande le long d'un segment (col croisé) : largeur `l`, couleur, liseré optionnel des deux côtés. */
const bandeSeg = (g: G, x0: number, y0: number, x1: number, y1: number, l: number, c: string, lis?: string) => {
	const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), nx = -dy / n * l / 2, ny = dx / n * l / 2;
	g.fillStyle = c; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0 - nx, y0 - ny); g.closePath(); g.fill();
	if (lis) {g.strokeStyle = lis; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.moveTo(x0 - nx, y0 - ny); g.lineTo(x1 - nx, y1 - ny); g.stroke();}
};
/** Écusson de l'école : petit écu sombre bordé, deux sabres croisés stylisés (lames claires, gardes rondes), sans logo. */
const ecussonSabres = (g: G, x: number, y: number, s: number, bord: string, champ: string, lame: string) => {
	g.save(); g.translate(x, y); g.scale(s, s);
	const ecu = () => {g.beginPath(); g.moveTo(-30, -34); g.lineTo(30, -34); g.lineTo(30, 6); g.quadraticCurveTo(30, 30, 0, 42); g.quadraticCurveTo(-30, 30, -30, 6); g.closePath();};
	g.fillStyle = bord; ecu(); g.fill();
	g.save(); g.scale(0.82, 0.82); g.fillStyle = champ; ecu(); g.fill(); g.restore();
	for (const sg of [-1, 1]) {
		g.save(); g.rotate(sg * 0.72);
		g.fillStyle = lame; g.beginPath(); g.moveTo(-3, 16); g.lineTo(3, 16); g.lineTo(2.4, -26); g.lineTo(0, -32); g.lineTo(-2.4, -26); g.closePath(); g.fill();
		g.fillStyle = bord; g.beginPath(); g.ellipse(0, 16, 7, 3, 0, 0, 7); g.fill(); g.fillRect(-2, 18, 4, 10);
		g.restore();
	}
	g.restore();
};

// ================================================================ uniforme de l'école de sabre
type CouleursEcole = {veste: string; col: string; dessous: string; ceinture: string; lis?: string; or?: string; pantalon: string; botte: string; ecuBord: string; ecuChamp: string; ecuLame: string};
const ECOLE: CouleursEcole = {veste: "#4b5563", col: "#353c48", dessous: "#ece6da", ceinture: "#16161b", pantalon: "#262a36", botte: "#221a16", ecuBord: "#c9ccd2", ecuChamp: "#2a2f3a", ecuLame: "#e6e8ec"};
const ECOLE_OR: CouleursEcole = {...ECOLE, lis: "#e2b648", or: "#e8bc4c", ecuBord: "#e8bc4c", ecuChamp: "#1e2230", ecuLame: "#fbf1cf"};
const uniformeEcole = (C: CouleursEcole, seed: number) => ({
	torse: (g: G, dos: boolean) => {
		fond(g, C.veste, 512, 512, seed, 0.07);
		if (!dos) {
			// sous-veste blanc cassé dans l'ouverture en V, puis les deux bandes du col croisé (celle de dessus descend jusqu'à la ceinture)
			g.fillStyle = C.dessous; g.beginPath(); g.moveTo(188, 0); g.lineTo(330, 0); g.lineTo(256, 176); g.closePath(); g.fill(); trame(g, 188, 0, 142, 176, 4, 0.05);
			bandeSeg(g, 196, -6, 262, 168, 30, C.col, C.lis);
			// pli de la veste du dessous qui passe sous le pan de dessus
			g.strokeStyle = nuance(C.veste, 0.72); g.lineWidth = 3; g.beginPath(); g.moveTo(262, 168); g.lineTo(300, 392); g.stroke();
			bandeSeg(g, 322, -6, 168, 400, 32, C.col, C.lis);
			// ombre portée du pan de dessus
			g.fillStyle = "rgba(0,0,0,0.16)"; g.beginPath(); g.moveTo(306, 10); g.lineTo(150, 400); g.lineTo(140, 400); g.lineTo(296, 10); g.closePath(); g.fill();
			ecussonSabres(g, 392, 150, 1.0, C.ecuBord, C.ecuChamp, C.ecuLame);
			if (C.or) for (const y of [228, 300]) bouton(g, 196 + (y - 228) * -0.15, y, C.or, 9); // boutons d'or du pan (Darius)
		} else {
			bande(g, 0, 26, 512, C.col, C.lis);
			g.strokeStyle = nuance(C.veste, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 26); g.lineTo(256, 392); g.stroke();
		}
		// large ceinture noire nouée (nœud plat sur le devant, côté droit du personnage, deux pans qui tombent sur la hanche)
		bande(g, 392, 72, 512, C.ceinture, C.lis ?? nuance(C.ceinture, 1.9), 4);
		g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2; for (let y = 402; y < 460; y += 9) {g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();}
		if (!dos) {
			g.fillStyle = nuance(C.ceinture, 1.5); g.beginPath(); g.moveTo(112, 404); g.lineTo(160, 412); g.lineTo(166, 450); g.lineTo(118, 456); g.closePath(); g.fill();
			g.fillStyle = C.ceinture; g.beginPath(); g.moveTo(122, 452); g.lineTo(146, 452); g.lineTo(138, 512); g.lineTo(108, 512); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(150, 452); g.lineTo(170, 450); g.lineTo(186, 512); g.lineTo(158, 512); g.closePath(); g.fill();
			if (C.lis) {g.strokeStyle = C.lis; g.lineWidth = 3; g.strokeRect(112, 404, 54, 50);}
		}
		g.fillStyle = nuance(C.veste, 0.8); g.fillRect(0, 464, 512, 48); trame(g, 0, 464, 512, 48, 4, 0.06);
	},
	cote: (g: G) => {fond(g, C.veste, 256, 512, seed + 1, 0.07); bande(g, 392, 72, 256, C.ceinture, C.lis ?? nuance(C.ceinture, 1.9), 4); g.fillStyle = nuance(C.veste, 0.8); g.fillRect(0, 464, 256, 48);},
	manche: (g: G) => {
		fond(g, C.veste, 256, 396, seed + 2, 0.07);
		g.strokeStyle = nuance(C.veste, 0.78); g.lineWidth = 3; for (const x of [60, 150, 210]) {g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 8, 300); g.stroke();}
		// revers de manche plus sombre, liseré (or pour Darius) ; la manche s'arrête au poignet
		bande(g, 312, 84, 256, C.col, C.lis ?? nuance(C.col, 1.35));
		if (C.or) {bouton(g, 92, 354, C.or, 8); bouton(g, 164, 354, C.or, 8);}
	},
	jambe: (g: G) => {
		fond(g, C.pantalon, 256, 512, seed + 3, 0.06);
		g.strokeStyle = nuance(C.pantalon, 0.7); g.lineWidth = 4; for (const x of [40, 128, 210]) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 6, 380); g.stroke();}
		// bottes basses de cuir, revers et semelle
		g.fillStyle = C.botte; g.fillRect(0, 392, 256, 120); g.fillStyle = nuance(C.botte, 1.5); g.fillRect(0, 392, 256, 12);
		g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, 490, 256, 22);
	},
});
MODELES_TENUE.ecole = uniformeEcole(ECOLE, 701);
MODELES_TENUE.ecoleOr = uniformeEcole(ECOLE_OR, 711);
/** Pantalon large façon hakama (jupe 3D) : plis profonds devant et derrière, ourlet un peu plus sombre ; `lis` = liseré d'or (Darius). */
const hakama = (c: string, lis?: string) => (g: G) => {
	const W = 1024, H = 512;
	g.fillStyle = c; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.06); grain(g, 0, 0, W, H, 4000, alea(721), 0.05, 2);
	for (let k = 0; k < 14; k++) {
		const u = (k + 0.5) / 14, x = u * W, prof = Math.abs(u - 0.5) < 0.2 || Math.abs(u) < 0.12 || u > 0.88 ? 0.36 : 0.2;
		g.fillStyle = `rgba(0,0,0,${prof})`; g.fillRect(x - 4, 0, 8, H); g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x + 4, 0, 5, H);
	}
	// fente du côté (entre deux jambes du hakama) : ligne sombre à u 0,25 et 0,75
	for (const u of [0.25, 0.75]) {g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(u * W - 3, 0, 6, H * 0.55);}
	g.fillStyle = nuance(c, 0.78); g.fillRect(0, 0, W, 26);
	if (lis) {g.fillStyle = lis; g.fillRect(0, 26, W, 5); g.fillRect(0, H - 12, W, 5);}
};
MODELES_JUPE.hakamaEcole = hakama(ECOLE.pantalon);
MODELES_JUPE.hakamaOr = hakama(ECOLE.pantalon, ECOLE_OR.lis);

// ================================================================ Yuna la nuit (chambre, forge) et à 8 ans
const NUIT = {toile: "#bdb3a2", fonce: "#968b7a", cordon: "#6a5e50"};
MODELES_TENUE.yunaNuit = {
	torse: (g, dos) => {
		fond(g, NUIT.toile, 512, 512, 731, 0.09);
		if (!dos) {
			// encolure croisée simple (pas de col), cordon noué à la taille
			g.strokeStyle = NUIT.fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(206, 0); g.lineTo(262, 150); g.moveTo(318, 0); g.lineTo(196, 330); g.stroke();
			g.fillStyle = CREME; g.beginPath(); g.moveTo(212, 0); g.lineTo(312, 0); g.lineTo(260, 136); g.closePath(); g.fill();
		}
		bande(g, 404, 18, 512, NUIT.cordon);
		if (!dos) {g.strokeStyle = NUIT.cordon; g.lineWidth = 7; g.beginPath(); g.moveTo(170, 414); g.lineTo(160, 500); g.moveTo(178, 414); g.lineTo(196, 494); g.stroke();}
	},
	cote: (g) => {fond(g, NUIT.toile, 256, 512, 732, 0.09); bande(g, 404, 18, 256, NUIT.cordon);},
	manche: (g) => {fond(g, NUIT.toile, 256, 396, 733, 0.09); bande(g, 360, 36, 256, NUIT.fonce);},
	jambe: (g) => {fond(g, NUIT.toile, 256, 512, 734, 0.09); bande(g, 410, 14, 256, NUIT.fonce); g.fillStyle = CREME; g.fillRect(0, 424, 256, 88); g.fillStyle = nuance(CREME, 0.9); g.fillRect(0, 496, 256, 16);},
};
const ENF = {toile: "#e8e2d6", fonce: "#c8beae", ruban: "#9aa6c4"};
MODELES_TENUE.yunaEnfant = {
	torse: (g, dos) => {
		fond(g, ENF.toile, 512, 512, 741, 0.08);
		if (!dos) {
			g.fillStyle = ENF.fonce; g.beginPath(); g.ellipse(256, 0, 120, 56, 0, 0, Math.PI); g.fill(); // encolure ronde
			g.fillStyle = CREME; g.beginPath(); g.ellipse(256, 0, 104, 44, 0, 0, Math.PI); g.fill();
			for (const y of [90, 170, 250]) bouton(g, 256, y, "#f4f0e8", 9);
		}
		bande(g, 330, 14, 512, ENF.ruban);
	},
	cote: (g) => {fond(g, ENF.toile, 256, 512, 742, 0.08); bande(g, 330, 14, 256, ENF.ruban);},
	manche: (g) => {fond(g, ENF.toile, 256, 396, 743, 0.08); bande(g, 350, 46, 256, ENF.fonce);},
	jambe: (g) => {g.fillStyle = CREME; g.fillRect(0, 0, 256, 512); g.fillStyle = nuance(CREME, 0.9); g.fillRect(0, 496, 256, 16);},
};
MODELES_JUPE.chemiseNuit = (g) => {const W = 1024, H = 512; fond(g, ENF.toile, W, H, 744, 0.08); for (let k = 0; k < 12; k++) {g.fillStyle = "rgba(90,80,60,0.12)"; g.fillRect((k + 0.5) * W / 12 - 3, 0, 6, H);} g.fillStyle = ENF.fonce; g.fillRect(0, 0, W, 20);};

// ================================================================ le forgeron : chemise écrue retroussée, tablier de cuir roussi
const FG = {chemise: "#cbbd9c", chemiseF: "#a8987a", cuir: "#6b4026", cuirF: "#4a2a18", cuirC: "#8a5634", sangle: "#3a2214", boucle: "#8a8478", pantalon: "#3a3430", botte: "#2a1c12", or: "#f0c040"};
/** Brûlures et roussi du cuir : taches sombres aux bords irréguliers, petits trous d'étincelles, zones lustrées. */
const roussi = (g: G, x: number, y: number, w: number, h: number, seed: number, n = 9) => {
	const r = alea(seed);
	for (let i = 0; i < n; i++) {
		const cx = x + r() * w, cy = y + r() * h, R = 8 + r() * 22;
		const d = g.createRadialGradient(cx, cy, 1, cx, cy, R); d.addColorStop(0, "rgba(20,10,6,0.85)"); d.addColorStop(0.5, "rgba(40,18,8,0.5)"); d.addColorStop(1, "rgba(60,30,10,0)");
		g.fillStyle = d; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
	}
	for (let i = 0; i < n * 3; i++) {g.fillStyle = "rgba(14,8,4,0.9)"; g.beginPath(); g.arc(x + r() * w, y + r() * h, 1.5 + r() * 2.5, 0, 7); g.fill();}
	for (let i = 0; i < 6; i++) {g.fillStyle = "rgba(255,220,180,0.08)"; g.beginPath(); g.ellipse(x + r() * w, y + r() * h, 30 + r() * 30, 10 + r() * 10, r() * 3, 0, 7); g.fill();}
};
/** Taches de peinture d'or (gag) : éclaboussures pleines et gouttes. */
const tachesOr = (g: G, x: number, y: number, w: number, h: number, seed: number, n = 10) => {
	const r = alea(seed);
	for (let i = 0; i < n; i++) {
		const cx = x + r() * w, cy = y + r() * h, R = 6 + r() * 16;
		g.fillStyle = FG.or; g.beginPath(); for (let k = 0; k < 9; k++) {const a = (k / 9) * Math.PI * 2, rr = R * (0.6 + r() * 0.6); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);} g.closePath(); g.fill();
		g.fillStyle = "rgba(255,250,210,0.7)"; g.beginPath(); g.arc(cx - R * 0.25, cy - R * 0.25, R * 0.28, 0, 7); g.fill();
		if (r() < 0.6) {g.fillStyle = FG.or; g.fillRect(cx - 2, cy, 4, R * (1 + r() * 2));}
	}
};
const forgeron = (dore: boolean) => ({
	torse: (g: G, dos: boolean) => {
		fond(g, FG.chemise, 512, 512, 751, 0.1);
		if (!dos) {
			// col de chemise ouvert (peau), lacet
			g.fillStyle = "#e2b89c"; g.beginPath(); g.moveTo(210, 0); g.lineTo(302, 0); g.lineTo(256, 90); g.closePath(); g.fill();
			g.strokeStyle = FG.chemiseF; g.lineWidth = 5; g.beginPath(); g.moveTo(206, 0); g.lineTo(256, 96); g.lineTo(306, 0); g.stroke();
			// bavette du tablier : cuir épais, bords cousus, poche, roussi
			g.fillStyle = FG.cuir; g.beginPath(); g.moveTo(150, 110); g.lineTo(362, 110); g.lineTo(380, 512); g.lineTo(132, 512); g.closePath(); g.fill();
			grain(g, 132, 110, 248, 402, 3000, alea(752), 0.1, 3);
			g.strokeStyle = FG.cuirC; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(160, 120); g.lineTo(352, 120); g.lineTo(368, 512); g.moveTo(144, 512); g.lineTo(160, 120); g.stroke(); g.setLineDash([]);
			g.fillStyle = FG.cuirF; g.fillRect(200, 250, 112, 80); g.strokeStyle = FG.cuirC; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(206, 256, 100, 68); g.setLineDash([]);
			roussi(g, 140, 120, 230, 380, 753, 10);
			// sangles sur les épaules, anneaux de fer
			for (const x of [150, 362]) {g.fillStyle = FG.sangle; g.fillRect(x - 16, 0, 32, 116); g.strokeStyle = FG.boucle; g.lineWidth = 5; g.beginPath(); g.arc(x, 112, 12, 0, 7); g.stroke();}
			if (dore) tachesOr(g, 150, 140, 210, 360, 754, 12);
		} else {
			// sangles croisées dans le dos
			g.strokeStyle = FG.sangle; g.lineWidth = 32; g.beginPath(); g.moveTo(150, 0); g.lineTo(380, 420); g.moveTo(362, 0); g.lineTo(132, 420); g.stroke();
			g.fillStyle = FG.boucle; g.beginPath(); g.arc(256, 214, 14, 0, 7); g.fill();
		}
		// ceinture de cuir à boucle de fer
		bande(g, 420, 40, 512, FG.sangle, FG.cuirC);
		if (!dos) {g.strokeStyle = FG.boucle; g.lineWidth = 6; g.strokeRect(236, 424, 40, 32);}
	},
	cote: (g: G) => {fond(g, FG.chemise, 256, 512, 755, 0.1); g.fillStyle = FG.cuir; g.fillRect(0, 300, 40, 212); g.fillRect(216, 300, 40, 212); bande(g, 420, 40, 256, FG.sangle, FG.cuirC);},
	manche: (g: G, peau: string) => {
		// manche retroussée au-dessus du coude : chemise, rouleau épais, puis l'avant-bras nu (puissant, veiné, poils gris)
		fond(g, FG.chemise, 256, 168, 756, 0.1);
		g.strokeStyle = FG.chemiseF; g.lineWidth = 3; for (const x of [50, 130, 200]) {g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 10, 150); g.stroke();}
		g.fillStyle = FG.chemiseF; g.fillRect(0, 150, 256, 52); g.fillStyle = nuance(FG.chemise, 1.08); g.fillRect(0, 156, 256, 18); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 196, 256, 8);
		g.fillStyle = peau; g.fillRect(0, 204, 256, 192);
		g.strokeStyle = nuance(peau, 0.86); g.lineWidth = 4; g.beginPath(); g.moveTo(80, 220); g.quadraticCurveTo(96, 300, 84, 380); g.moveTo(170, 230); g.quadraticCurveTo(160, 300, 176, 386); g.stroke();
		const r = alea(757); g.strokeStyle = "rgba(120,110,100,0.5)"; g.lineWidth = 1.5; for (let i = 0; i < 120; i++) {const x = r() * 256, y = 210 + r() * 170; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 6); g.stroke();}
		if (dore) tachesOr(g, 10, 240, 236, 150, 758, 5);
	},
	jambe: (g: G) => {
		fond(g, FG.pantalon, 256, 512, 759, 0.07);
		g.fillStyle = FG.botte; g.fillRect(0, 340, 256, 172); g.fillStyle = nuance(FG.botte, 1.6); g.fillRect(0, 340, 256, 14);
		g.strokeStyle = FG.boucle; g.lineWidth = 4; g.strokeRect(100, 380, 50, 26);
		g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 486, 256, 26);
	},
});
MODELES_TENUE.forgeron = forgeron(false);
MODELES_TENUE.forgeronDore = forgeron(true);
/** Toile du bas du tablier (pièce 3D `TablierBas`) : même cuir, roussi, couture du bord ; `dore` = taches d'or. */
export const peindreTablierBas = (g: G, W: number, H: number, dore: boolean) => {
	g.fillStyle = FG.cuir; g.fillRect(0, 0, W, H); grain(g, 0, 0, W, H, 2400, alea(760), 0.1, 3);
	g.strokeStyle = FG.cuirC; g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeRect(10, -10, W - 20, H - 4); g.setLineDash([]);
	roussi(g, 0, 0, W, H, 761, 9);
	if (dore) tachesOr(g, 10, 10, W - 20, H - 20, 762, 8);
};

// ================================================================ le directeur : redingote noire à reflets bordeaux
const DR = {drap: "#17121a", bord: "#3e1420", reflet: "rgba(120,30,50,0.16)", argent: "#c8ccd4", gilet: "#26181e", pantalon: "#24222a", botte: "#0e0c10", peau: "#f2d8c8", cicatrice: "#c41c2a"};
const reflets = (g: G, w: number, h: number) => {for (let x = -h; x < w; x += 46) {g.fillStyle = DR.reflet; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 18 + h * 0.4, h); g.lineTo(x + h * 0.4, h); g.closePath(); g.fill();}};
const directeur = (ouvert: boolean) => ({
	torse: (g: G, dos: boolean) => {
		fond(g, DR.drap, 512, 512, 771, 0.05); reflets(g, 512, 512);
		if (!dos) {
			// fermeture droite jusqu'au col, une rangée de boutons d'argent, passepoil bordeaux
			g.fillStyle = DR.bord; g.fillRect(250, 0, 4, 512);
			for (let k = 0; k < 7; k++) bouton(g, 274, 40 + k * 64, DR.argent, 9);
			// chaîne de montre d'argent en arc jusqu'à la poche
			g.strokeStyle = DR.argent; g.lineWidth = 3; g.beginPath(); g.moveTo(274, 296); g.quadraticCurveTo(330, 350, 392, 312); g.stroke();
			g.fillStyle = nuance(DR.drap, 1.4); g.fillRect(372, 300, 70, 8);
			if (ouvert) {
				// col défait : peau en V et la cicatrice rouge qui part de l'épaule gauche du personnage (droite de l'image) vers le cou
				g.fillStyle = DR.peau; g.beginPath(); g.moveTo(170, 0); g.lineTo(380, 0); g.lineTo(270, 150); g.closePath(); g.fill();
				g.strokeStyle = DR.cicatrice; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(372, 4); g.quadraticCurveTo(320, 50, 256, 30); g.stroke();
				g.strokeStyle = "#ff6a6a"; g.lineWidth = 4; g.beginPath(); g.moveTo(370, 4); g.quadraticCurveTo(320, 46, 258, 28); g.stroke();
				for (let k = 0; k < 6; k++) {const x = 360 - k * 20, y = 12 + Math.sin(k) * 6 + k * 3; g.strokeStyle = DR.cicatrice; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 4, y - 10); g.lineTo(x + 4, y + 12); g.stroke();}
				g.lineCap = "butt";
			}
		} else {
			g.fillStyle = DR.bord; g.fillRect(254, 300, 4, 212);
			bouton(g, 210, 330, DR.argent, 8); bouton(g, 302, 330, DR.argent, 8);
		}
		bande(g, 488, 24, 512, nuance(DR.drap, 0.8), DR.bord, 2);
	},
	cote: (g: G) => {fond(g, DR.drap, 256, 512, 772, 0.05); reflets(g, 256, 512);},
	manche: (g: G) => {fond(g, DR.drap, 256, 396, 773, 0.05); reflets(g, 256, 396); bande(g, 318, 78, 256, DR.bord, nuance(DR.bord, 1.5), 2); bouton(g, 96, 356, DR.argent, 7); bouton(g, 160, 356, DR.argent, 7);},
	jambe: (g: G) => {
		fond(g, DR.pantalon, 256, 512, 774, 0.04);
		g.strokeStyle = "rgba(255,255,255,0.06)"; g.lineWidth = 2; for (let x = 12; x < 256; x += 22) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 380); g.stroke();}
		g.fillStyle = DR.botte; g.fillRect(0, 380, 256, 132); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(30, 392, 60, 8);
	},
});
MODELES_TENUE.directeur = directeur(false);
MODELES_TENUE.directeurOuvert = directeur(true);
/** Pans de la redingote (jupe 3D jusqu'aux genoux) : drap noir à reflets bordeaux, devant ouvert (pantalon sombre et doublure
 *  bordeaux), ourlet. */
MODELES_JUPE.redingote = (g) => {
	const W = 1024, H = 512;
	fond(g, DR.drap, W, H, 775, 0.05); reflets(g, W, H);
	// fente devant (u 0,5) : pantalon + doublure bordeaux de chaque côté ; fente du dos (u 0 / 1)
	g.fillStyle = DR.bord; g.fillRect(W * 0.5 - 46, 0, 92, H); g.fillStyle = DR.pantalon; g.fillRect(W * 0.5 - 30, 0, 60, H);
	g.fillStyle = DR.bord; g.fillRect(0, 0, 10, H * 0.7); g.fillRect(W - 10, 0, 10, H * 0.7);
	g.fillStyle = nuance(DR.drap, 0.75); g.fillRect(0, 0, W, 16);
};

// ================================================================ gardes de l'école : brigandine sombre rivetée
const GE = {cuir: "#2c2626", rivet: "#9a9ca4", mailles: "#6e727c", pantalon: "#2a2a30", botte: "#1c1612"};
const rivets = (g: G, w: number, h: number, y0 = 0) => {for (let y = y0 + 20; y < h; y += 44) for (let x = 22; x < w; x += 44) {g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.arc(x + 1, y + 2, 5, 0, 7); g.fill(); g.fillStyle = GE.rivet; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();}};
const mailles = (g: G, x: number, y: number, w: number, h: number) => {g.fillStyle = GE.mailles; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(20,20,26,0.55)"; g.lineWidth = 2; for (let j = y; j < y + h; j += 8) for (let i = x + ((j / 8) % 2) * 5; i < x + w; i += 10) {g.beginPath(); g.arc(i, j, 4, 0, Math.PI); g.stroke();}};
MODELES_TENUE.gardeEcole = {
	torse: (g, dos) => {
		mailles(g, 0, 0, 512, 512);
		g.fillStyle = GE.cuir; g.fillRect(40, 30, 432, 420); grain(g, 40, 30, 432, 420, 2600, alea(781), 0.09, 3); rivets(g, 470, 440, 30);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(250, 30, 12, 420);
		if (!dos) ecussonSabres(g, 256, 150, 1.1, "#9a9ca4", "#1c1e24", "#d8dade");
		bande(g, 410, 40, 512, "#16120e", "#6a5a44");
	},
	cote: (g) => {mailles(g, 0, 0, 256, 512); bande(g, 410, 40, 256, "#16120e");},
	manche: (g) => {mailles(g, 0, 0, 256, 396); g.fillStyle = GE.cuir; g.fillRect(0, 250, 256, 120); rivets(g, 256, 370, 250);},
	jambe: (g) => {fond(g, GE.pantalon, 256, 512, 782, 0.05); g.fillStyle = GE.botte; g.fillRect(0, 330, 256, 182); g.fillStyle = nuance(GE.botte, 1.6); g.fillRect(0, 330, 256, 12);},
};
