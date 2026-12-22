// Tenues sur mesure de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026), habit `{type: "mesure", modele}` : peintes ici, enregistrées
// dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules, y 512 = hanches), côté 256 × 512,
// manche 256 × 396 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas), jupe 1024 × 512 (HAUT du canevas = ourlet).
// Aucune ombre ni saleté peinte (seule la lumière fait les ombres) : col, boutons, tablier, galons, revers sont peints.
//  - `jnPull` : garçon du jour, pull de laine moutarde à col roulé et poignets côtelés, pantalon brun, bottines brunes peintes (écharpe rouille : 3D) ;
//  - `jnManteau` : Lila, manteau bleu nuit à deux rangées de boutons dorés, col plus clair, bas des jambes en collants sombres, bottines ;
//  - `jnBoulanger` : vieux boulanger, chemise bleue aux manches retroussées (avant-bras nus), tablier blanc à bretelles, farine légère, pantalon brun ;
//  - `jnBoulangerJeune` : le même à 18 ans, chemise simple claire et gilet gris (servira en noir et blanc) ;
//  - `jnVieille` (+ jupe `jnVieille`) : vieille dame de la nuit, robe bleu nuit à petit col clair, jupe 3D unie à liseré d'ourlet ;
//  - `jnPyjama` : homme de la nuit, pyjama bleu gris à liseré crème (bonnet de nuit en `extraTete`).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number, a = 0.06) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, a); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string) => {g.fillStyle = c; g.fillRect(0, y, w, h);};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
/** Côtes d'un tricot : fines raies verticales plus claires et plus sombres (peint, pas d'ombre). */
const cotes = (g: G, x: number, y: number, w: number, h: number, c: string, pas = 12) => {g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 0; i < w; i += pas) {g.fillStyle = nuance(c, 0.9); g.fillRect(x + i, y, pas / 3, h);}};
/** Farine : petites taches claires et douces, semées avec parcimonie. */
const farine = (g: G, x0: number, y0: number, w: number, h: number, n: number, seed: number, c = "rgba(255,255,250,0.55)") => {
	const r = alea(seed); g.fillStyle = c; for (let i = 0; i < n; i++) {g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, 7); g.fill();}
};

// ---------------------------------------------------------------- le garçon du jour : pull de laine moutarde
const GP = {laine: "#c9962c", col: "#d3a238", cote: "#b88624", pant: "#6b4a30", botte: "#4a301e"};
MODELES_TENUE.jnPull = {
	torse: (g, dos) => {
		fond(g, GP.laine, 512, 512, 801, 0.09);
		// grosses torsades peintes (deux fines raies verticales plus claires) sur le devant
		if (!dos) {for (const x of [150, 362]) {g.fillStyle = "rgba(255,230,150,0.22)"; g.fillRect(x - 3, 80, 6, 400); g.fillRect(x + 22, 80, 6, 400);}}
		cotes(g, 0, 0, 512, 78, GP.col);                // col roulé (haut du torse, sous l'écharpe)
		cotes(g, 0, 468, 512, 44, GP.cote, 14);         // bas du pull côtelé
	},
	cote: (g) => {fond(g, GP.laine, 256, 512, 803, 0.09); cotes(g, 0, 0, 256, 70, GP.col); cotes(g, 0, 468, 256, 44, GP.cote, 14);},
	manche: (g) => {fond(g, GP.laine, 256, 396, 805, 0.09); cotes(g, 0, 330, 256, 66, GP.cote, 14);},
	jambe: (g) => {
		fond(g, GP.pant, 256, 512, 807); g.fillStyle = nuance(GP.pant, 1.06); for (let x = 20; x < 256; x += 40) g.fillRect(x, 0, 3, 400);
		// bottines peintes : cuir brun, lacets, semelle (à plat, sans ombre)
		g.fillStyle = GP.botte; g.fillRect(0, 392, 256, 120); g.fillStyle = nuance(GP.botte, 1.35); g.fillRect(0, 392, 256, 8);
		g.fillStyle = "#e8dcc0"; for (const y of [410, 432, 454]) g.fillRect(100, y, 56, 5); g.fillStyle = "#2a1a10"; g.fillRect(0, 490, 256, 22);
	},
};

// ---------------------------------------------------------------- Lila : manteau bleu nuit à boutons dorés
const LI = {manteau: "#222e5c", col: "#34447c", or: "#e0b84a", collant: "#1a2040", botte: "#2c2434", gant: "#c6c9d0"};
MODELES_TENUE.jnManteau = {
	torse: (g, dos) => {
		fond(g, LI.manteau, 512, 512, 811);
		if (!dos) {
			// deux rangées de trois boutons dorés, patte de boutonnage, col
			g.fillStyle = nuance(LI.manteau, 1.18); g.fillRect(150, 20, 212, 492);
			for (const y of [130, 250, 370]) {bouton(g, 206, y, LI.or, 15); bouton(g, 306, y, LI.or, 15);}
			g.fillStyle = LI.col; g.beginPath(); g.moveTo(256 - 170, 0); g.lineTo(256 + 170, 0); g.lineTo(256 + 70, 96); g.lineTo(256, 40); g.lineTo(256 - 70, 96); g.closePath(); g.fill();
			g.fillStyle = "#f2d9ca"; g.beginPath(); g.moveTo(236, 0); g.lineTo(276, 0); g.lineTo(256, 40); g.closePath(); g.fill();
			// poches
			g.fillStyle = nuance(LI.manteau, 0.9); g.fillRect(40, 380, 80, 12); g.fillRect(392, 380, 80, 12);
		} else {g.fillStyle = LI.col; g.fillRect(100, 0, 312, 34); g.fillStyle = nuance(LI.manteau, 1.18); g.fillRect(252, 40, 8, 472);}
		bande(g, 488, 24, 512, LI.or);
	},
	cote: (g) => {fond(g, LI.manteau, 256, 512, 813); bande(g, 488, 24, 256, LI.or);},
	manche: (g) => {fond(g, LI.manteau, 256, 396, 815); cotes(g, 0, 340, 256, 56, LI.col, 14); bande(g, 336, 6, 256, LI.or);},
	jambe: (g) => {
		fond(g, LI.manteau, 256, 512, 817); bande(g, 222, 8, 256, LI.or);             // bas du manteau, liseré doré
		g.fillStyle = LI.collant; g.fillRect(0, 230, 256, 170);
		g.fillStyle = LI.botte; g.fillRect(0, 400, 256, 112); g.fillStyle = nuance(LI.botte, 1.4); g.fillRect(0, 400, 256, 8);
		for (const y of [420, 444, 468]) {g.fillStyle = LI.or; g.fillRect(104, y, 48, 5);} g.fillStyle = "#16121c"; g.fillRect(0, 492, 256, 20);
	},
};

// ---------------------------------------------------------------- le vieux boulanger : chemise bleue, tablier blanc
const BO = {chemise: "#5b82ae", chemiseC: "#7898c0", tablier: "#f3f0e8", bretelle: "#e4e0d4", pant: "#51402f", chaus: "#3a2a1e"};
MODELES_TENUE.jnBoulanger = {
	torse: (g, dos) => {
		fond(g, BO.chemise, 512, 512, 821);
		if (!dos) {
			// tablier : plastron et jupe blancs, bretelles qui montent aux épaules, ficelle à la taille
			g.fillStyle = BO.tablier; g.fillRect(96, 70, 320, 442); trame(g, 96, 70, 320, 442, 4, 0.05);
			g.fillStyle = BO.bretelle; g.fillRect(96, 0, 56, 90); g.fillRect(360, 0, 56, 90);
			g.fillStyle = nuance(BO.tablier, 0.93); g.fillRect(96, 345, 320, 6);
			g.fillStyle = BO.chemiseC; g.beginPath(); g.moveTo(256 - 120, 0); g.lineTo(256 - 24, 0); g.lineTo(256, 56); g.lineTo(256 - 60, 70); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(256 + 120, 0); g.lineTo(256 + 24, 0); g.lineTo(256, 56); g.lineTo(256 + 60, 70); g.closePath(); g.fill();
			g.fillStyle = "#f2d6c4"; g.beginPath(); g.moveTo(232, 0); g.lineTo(280, 0); g.lineTo(256, 52); g.closePath(); g.fill();
			// poche du tablier
			g.strokeStyle = nuance(BO.tablier, 0.82); g.lineWidth = 4; g.strokeRect(190, 300, 132, 90);
		} else {g.fillStyle = BO.bretelle; g.fillRect(96, 0, 56, 80); g.fillRect(360, 0, 56, 80); g.fillRect(244, 345, 24, 160); g.fillStyle = BO.tablier; g.fillRect(100, 345, 312, 167);}
	},
	cote: (g) => {fond(g, BO.chemise, 256, 512, 825); g.fillStyle = BO.tablier; g.fillRect(0, 70, 256, 442);},
	manche: (g, peau) => {
		// manche retroussée : tissu jusqu'au coude, revers plié, puis avant-bras nu (la main est peinte par Tenues4)
		fond(g, BO.chemise, 256, 396, 827); bande(g, 170, 36, 256, BO.chemiseC); g.fillStyle = nuance(BO.chemiseC, 0.92); g.fillRect(0, 204, 256, 4);
		g.fillStyle = peau; g.fillRect(0, 208, 256, 188);
	},
	jambe: (g) => {fond(g, BO.pant, 256, 512, 831); g.fillStyle = BO.chaus; g.fillRect(0, 420, 256, 92); g.fillStyle = "#24180e"; g.fillRect(0, 492, 256, 20);},
};
const BJ = {chemise: "#c9d2dc", gilet: "#6a7078", pant: "#3b3a40", chaus: "#2c241e"};
MODELES_TENUE.jnBoulangerJeune = {
	torse: (g, dos) => {
		fond(g, BJ.chemise, 512, 512, 841);
		if (!dos) {
			g.fillStyle = BJ.gilet; g.fillRect(70, 60, 130, 452); g.fillRect(312, 60, 130, 452);   // gilet ouvert sur la chemise
			g.fillStyle = "#f0f2f5"; g.beginPath(); g.moveTo(256 - 130, 0); g.lineTo(256 - 24, 0); g.lineTo(256, 70); g.lineTo(256 - 50, 90); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(256 + 130, 0); g.lineTo(256 + 24, 0); g.lineTo(256, 70); g.lineTo(256 + 50, 90); g.closePath(); g.fill();
			g.fillStyle = "#f2d6c4"; g.beginPath(); g.moveTo(232, 0); g.lineTo(280, 0); g.lineTo(256, 66); g.closePath(); g.fill();
			for (const y of [150, 250, 350, 450]) bouton(g, 256, y, "#e8e4d8", 8);
		} else {g.fillStyle = BJ.gilet; g.fillRect(70, 0, 372, 512);}
	},
	cote: (g) => {fond(g, BJ.gilet, 256, 512, 843);},
	manche: (g) => {fond(g, BJ.chemise, 256, 396, 845); bande(g, 350, 46, 256, nuance(BJ.chemise, 0.92));},
	jambe: (g) => {fond(g, BJ.pant, 256, 512, 847); g.fillStyle = BJ.chaus; g.fillRect(0, 420, 256, 92); g.fillStyle = "#17120e"; g.fillRect(0, 492, 256, 20);},
};

// ---------------------------------------------------------------- la vieille dame de la nuit : robe bleu nuit, col clair
const VI = {robe: "#26325e", col: "#e6e1d6", liseré: "#8e9cc0", soulier: "#2e2630"};
MODELES_TENUE.jnVieille = {
	torse: (g, dos) => {
		fond(g, VI.robe, 512, 512, 851);
		if (!dos) {
			g.fillStyle = "#f0d4c2"; g.beginPath(); g.ellipse(256, 0, 84, 44, 0, 0, Math.PI); g.fill();
			g.fillStyle = VI.col; for (const k of [-1, 1]) {g.beginPath(); g.moveTo(256 + k * 6, 40); g.lineTo(256 + k * 120, 0); g.lineTo(256 + k * 96, 76); g.closePath(); g.fill();}
			for (const y of [120, 190, 260, 330]) bouton(g, 256, y, "#cfc8b8", 8);
			bande(g, 400, 26, 512, nuance(VI.robe, 0.82));
		} else {g.fillStyle = VI.col; g.fillRect(150, 0, 212, 30);}
	},
	cote: (g) => {fond(g, VI.robe, 256, 512, 853); bande(g, 400, 26, 256, nuance(VI.robe, 0.82));},
	manche: (g) => {fond(g, VI.robe, 256, 396, 855); bande(g, 350, 14, 256, VI.col); bande(g, 364, 32, 256, nuance(VI.robe, 0.9));},
	jambe: (g) => {fond(g, "#2e2a36", 256, 512, 857); g.fillStyle = VI.soulier; g.fillRect(0, 420, 256, 92);},
};
MODELES_JUPE.jnVieille = (g) => {
	fond(g, VI.robe, 1024, 512, 859);
	for (let i = 0; i < 14; i++) {const x = (i + 0.5) * 1024 / 14; g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x - 5, 0, 10, 512);}
	g.fillStyle = nuance(VI.robe, 0.78); g.fillRect(0, 0, 1024, 40); g.fillStyle = VI.liseré; g.fillRect(0, 40, 1024, 6);   // ourlet en haut du canevas
};

// ---------------------------------------------------------------- homme de la nuit : pyjama bleu gris
const PY = {c: "#4a5b82", lis: "#e8e0cc", pied: "#e6e0d4"};
MODELES_TENUE.jnPyjama = {
	torse: (g, dos) => {
		fond(g, PY.c, 512, 512, 861);
		if (!dos) {
			g.fillStyle = nuance(PY.c, 0.82); for (const k of [-1, 1]) {g.beginPath(); g.moveTo(256 + k * 8, 0); g.lineTo(256 + k * 140, 0); g.lineTo(256 + k * 110, 66); g.lineTo(256 + k * 16, 140); g.closePath(); g.fill();}
			g.fillStyle = "#f0d4c2"; g.beginPath(); g.moveTo(228, 0); g.lineTo(284, 0); g.lineTo(256, 104); g.closePath(); g.fill();
			g.fillStyle = PY.lis; g.fillRect(250, 140, 12, 372); for (const y of [190, 280, 370, 450]) bouton(g, 256, y, "#f4efe0", 10);
		}
		bande(g, 480, 32, 512, PY.lis);
	},
	cote: (g) => {fond(g, PY.c, 256, 512, 863); bande(g, 480, 32, 256, PY.lis);},
	manche: (g) => {fond(g, PY.c, 256, 396, 865); bande(g, 346, 50, 256, PY.lis);},
	jambe: (g) => {fond(g, PY.c, 256, 512, 867); bande(g, 392, 30, 256, PY.lis); g.fillStyle = PY.pied; g.fillRect(0, 430, 256, 82);},
};

// ---------------------------------------------------------------- figurants : tenues soignées (aucune pièce rapiécée, aucune usure), 8 du jour et 8 de la nuit
type FigO = {type: "manteau" | "gilet" | "pull" | "robe"; haut: string; chemise?: string; bas: string; col?: string; bouton?: string};
const figModele = (id: string, o: FigO, sd: number) => {
	const clair = o.chemise ?? "#efe6d2", col = o.col ?? nuance(o.haut, 1.18), bou = o.bouton ?? "#d8c9a4", long = o.type === "manteau" || o.type === "robe";
	MODELES_TENUE[id] = {
		torse: (g, dos) => {
			fond(g, o.haut, 512, 512, sd, 0.05);
			if (!dos) {
				if (o.type === "manteau") {g.fillStyle = nuance(o.haut, 1.12); g.fillRect(170, 20, 172, 492); for (const y of [120, 240, 360]) bouton(g, 230, y, bou, 12); g.fillStyle = col; g.beginPath(); g.moveTo(90, 0); g.lineTo(422, 0); g.lineTo(330, 84); g.lineTo(256, 36); g.lineTo(182, 84); g.closePath(); g.fill();}
				else if (o.type === "gilet") {g.fillStyle = clair; g.fillRect(150, 0, 212, 512); g.fillStyle = o.haut; g.fillRect(60, 0, 100, 512); g.fillRect(352, 0, 100, 512); for (const y of [150, 260, 370, 460]) bouton(g, 256, y, bou, 9); g.fillStyle = col; g.fillRect(170, 0, 172, 34);}
				else if (o.type === "pull") {cotes(g, 0, 0, 512, 70, col); cotes(g, 0, 468, 512, 44, nuance(o.haut, 0.88), 14); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(150, 90, 6, 360); g.fillRect(356, 90, 6, 360);}
				else {g.fillStyle = col; g.beginPath(); g.moveTo(256 - 150, 0); g.lineTo(256 + 150, 0); g.lineTo(256, 110); g.closePath(); g.fill(); bande(g, 380, 22, 512, nuance(o.haut, 0.8)); for (const y of [150, 220, 290]) bouton(g, 256, y, bou, 8);}
			} else if (o.type === "gilet") {bande(g, 0, 512, 512, o.haut);} else if (o.type === "manteau") {g.fillStyle = col; g.fillRect(110, 0, 292, 34);}
		},
		cote: (g) => {fond(g, o.type === "gilet" ? o.haut : o.haut, 256, 512, sd + 1, 0.05);},
		manche: (g) => {fond(g, o.type === "gilet" ? clair : o.haut, 256, 396, sd + 2, 0.05); bande(g, 340, 56, 256, o.type === "pull" ? nuance(o.haut, 0.88) : nuance(o.type === "gilet" ? clair : o.haut, 0.9));},
		jambe: (g) => {
			if (long) {fond(g, o.haut, 256, 512, sd + 3, 0.05); bande(g, 218, 8, 256, nuance(o.haut, 0.8)); g.fillStyle = o.bas; g.fillRect(0, 226, 256, 174);}
			else fond(g, o.bas, 256, 512, sd + 3, 0.05);
			g.fillStyle = "#3a2a22"; g.fillRect(0, 400, 256, 112); g.fillStyle = nuance("#3a2a22", 1.4); g.fillRect(0, 400, 256, 8); g.fillStyle = "#1c1410"; g.fillRect(0, 492, 256, 20);
		},
	};
};
export const FIG_JOUR: [string, FigO][] = [
	["jnFJ0", {type: "manteau", haut: "#c8883a", bas: "#6a4a30", col: "#e4d4ae"}], ["jnFJ1", {type: "gilet", haut: "#8c5a38", chemise: "#efe2c4", bas: "#4a3a2c"}],
	["jnFJ2", {type: "pull", haut: "#b5532f", bas: "#5a4030"}], ["jnFJ3", {type: "robe", haut: "#d6a040", bas: "#7a5a38", col: "#f2e6c8"}],
	["jnFJ4", {type: "manteau", haut: "#a8622e", bas: "#4a3a2c", col: "#7a4a24"}], ["jnFJ5", {type: "pull", haut: "#e4d4ae", bas: "#7a5a38"}],
	["jnFJ6", {type: "gilet", haut: "#8a8a3a", chemise: "#f4ead6", bas: "#5a4030"}], ["jnFJ7", {type: "robe", haut: "#c98a7a", bas: "#6a4a30", col: "#f4ead6"}],
];
export const FIG_NUIT: [string, FigO][] = [
	["jnFN0", {type: "manteau", haut: "#3d5a8a", bas: "#2a2f45", col: "#8aa0c4"}], ["jnFN1", {type: "gilet", haut: "#5a6a86", chemise: "#d4dcea", bas: "#252c3c"}],
	["jnFN2", {type: "pull", haut: "#7a7aa8", bas: "#323a50"}], ["jnFN3", {type: "robe", haut: "#2f4a6a", bas: "#252c3c", col: "#c4ccdc"}],
	["jnFN4", {type: "manteau", haut: "#4a7a86", bas: "#2a2f45", col: "#9cc0c8"}], ["jnFN5", {type: "pull", haut: "#6a5a86", bas: "#323a50"}],
	["jnFN6", {type: "gilet", haut: "#34506e", chemise: "#dcd8e4", bas: "#2a2f45"}], ["jnFN7", {type: "robe", haut: "#7a8aa0", bas: "#252c3c", col: "#e4e8f0"}],
];
[...FIG_JOUR, ...FIG_NUIT].forEach(([id, o], i) => figModele(id, o, 900 + i * 7));
