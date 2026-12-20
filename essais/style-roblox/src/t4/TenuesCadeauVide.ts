// Tenues de « Le cadeau vide » (Anime Cube, 18/12/2026 ; bible : episodes/serie-cadeau-vide.md), habit `{type: "mesure", modele}` :
// peintes ici et enregistrées dans `MODELES_TENUE` (Tenues4) à l'import. Repères logiques : torse 512 × 512 (haut = épaules),
// côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
// Sam : manteau gris usé et rapiécé ; Pia : manteau moutarde à brandebourgs de bois ; Gaspard : manteau bleu marine à double rangée de
// boutons d'or (col de fourrure en 3D : `etole`) ; la mère de Sam : veste de travail orange à bandes réfléchissantes ; Anselme : long
// manteau noir en loques (l'Homme de suie) et le même, délavé gris-brun (le vieil homme).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.07) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.55); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const piqure = (g: G, x: number, y: number, w: number, h: number, c: string, lw = 3) => {g.strokeStyle = c; g.lineWidth = lw; g.setLineDash([9, 7]); g.strokeRect(x, y, w, h); g.setLineDash([]);};
const poche = (g: G, x: number, y: number, w: number, h: number, c: string) => {g.fillStyle = nuance(c, 0.86); g.fillRect(x, y, w, h); piqure(g, x + 6, y + 6, w - 12, h - 12, nuance(c, 1.25)); g.fillStyle = nuance(c, 0.7); g.fillRect(x, y, w, 10);};
/** Pièce rapiécée : carré d'un autre tissu, bords un peu de travers, gros points de couture. */
const piece = (g: G, x: number, y: number, w: number, h: number, c: string, fil: string, rot = 0) => {
	g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
	g.fillStyle = nuance(c, 0.7); g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
	g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); trame(g, -w / 2, -h / 2, w, h, 3, 0.1);
	g.strokeStyle = fil; g.lineWidth = 4; g.setLineDash([8, 8]); g.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14); g.setLineDash([]);
	// points en croix aux coins
	for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {const cx = sx * (w / 2 - 12), cy = sy * (h / 2 - 12); g.beginPath(); g.moveTo(cx - 6, cy - 6); g.lineTo(cx + 6, cy + 6); g.moveTo(cx + 6, cy - 6); g.lineTo(cx - 6, cy + 6); g.stroke();}
	g.restore();
};
/** Bord effiloché (franges irrégulières vers le bas à partir de y). */
const effiloche = (g: G, y: number, w: number, c: string, seed: number, long = 26) => {
	const r = alea(seed); g.fillStyle = c;
	for (let x = 0; x < w; x += 5 + r() * 6) {const l = 6 + r() * long; g.fillRect(x, y, 2 + r() * 3, l);}
};
/** Usure : taches plus claires (frottements) et plus sombres (crasse). */
const usure = (g: G, w: number, h: number, c: string, seed: number, n = 14) => {
	const r = alea(seed);
	for (let i = 0; i < n; i++) {g.fillStyle = r() < 0.6 ? nuance(c, 1.12 + r() * 0.1) : nuance(c, 0.82); g.globalAlpha = 0.25 + r() * 0.25; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill();}
	g.globalAlpha = 1;
};

// ---------------------------------------------------------------- Sam : manteau de laine grise usé, rapiécé, boutons dépareillés
const S = {laine: "#6c6e74", fonce: "#4a4c52", fil: "#d8cfb8", p1: "#7a5a3e", p2: "#4a5e6e", p3: "#8a6a4a", pantalon: "#4a3a2e", botte: "#3a2a1e", semelle: "#1e1610"};
MODELES_TENUE.samManteau = {
	torse: (g, dos) => {
		fond(g, S.laine, 512, 512, 101, 0.09); usure(g, 512, 512, S.laine, 102);
		if (!dos) {
			g.strokeStyle = S.fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(262, 40); g.lineTo(256, 512); g.stroke(); // bord du croisement
			// boutons dépareillés (bois, corne, un bleu), un manquant (fils qui pendent)
			bouton(g, 292, 150, "#8a6a42", 12); bouton(g, 292, 250, "#2e2a28", 11); bouton(g, 292, 350, "#4a6a8a", 10);
			g.strokeStyle = S.fil; g.lineWidth = 2; g.beginPath(); g.moveTo(292, 446); g.lineTo(286, 462); g.moveTo(292, 446); g.lineTo(298, 466); g.stroke();
			piece(g, 70, 300, 120, 96, S.p1, S.fil, -0.06); // pièce de velours brun sur la hanche
			piece(g, 360, 120, 78, 70, S.p2, S.fil, 0.08); // pièce bleu ardoise sur la poitrine
			poche(g, 330, 380, 130, 100, S.laine);
			// col rond plus sombre (l'écharpe 3D passe par-dessus)
			g.fillStyle = S.fonce; g.beginPath(); g.ellipse(256, 0, 176, 62, 0, 0, Math.PI); g.fill();
		} else {
			piece(g, 280, 210, 140, 110, S.p3, S.fil, 0.05); // grande pièce dans le dos
			g.strokeStyle = S.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 340); g.lineTo(256, 512); g.stroke(); // fente
		}
		bande(g, 478, 34, 512, S.fonce); effiloche(g, 490, 512, S.fonce, dos ? 107 : 108, 18);
	},
	cote: (g) => {fond(g, S.laine, 256, 512, 103, 0.09); usure(g, 256, 512, S.laine, 104, 6); bande(g, 478, 34, 256, S.fonce);},
	manche: (g) => {
		fond(g, S.laine, 256, 396, 105, 0.09); usure(g, 256, 396, S.laine, 106, 6);
		piece(g, 70, 170, 110, 90, S.p1, S.fil, 0.1); // coude rapiécé
		bande(g, 336, 60, 256, S.fonce); effiloche(g, 380, 256, S.fonce, 109, 12);
	},
	jambe: (g) => {
		fond(g, S.pantalon, 256, 512, 110); // velours côtelé brun
		g.strokeStyle = nuance(S.pantalon, 0.8); g.lineWidth = 3; for (let x = 6; x < 256; x += 14) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 360); g.stroke();}
		piece(g, 70, 190, 90, 70, "#5a4a3a", S.fil, -0.08); // genou rapiécé
		g.fillStyle = S.botte; g.fillRect(0, 360, 256, 152); g.fillStyle = nuance(S.botte, 1.3); g.fillRect(0, 360, 256, 12);
		g.fillStyle = S.semelle; g.fillRect(0, 488, 256, 24);
		const r = alea(111); g.fillStyle = "#e8eef4"; for (let i = 0; i < 22; i++) {g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * 256, 470 + r() * 34, 6 + r() * 10, 0, 7); g.fill();} g.globalAlpha = 1;
	},
};

// ---------------------------------------------------------------- Pia : manteau moutarde, brandebourgs de bois, poches plaquées
const P = {laine: "#c9952c", fonce: "#9a6e1a", ganse: "#5a3a1e", bois: "#e8d2a0", collant: "#2a2230", botte: "#7a2a22", semelle: "#2a1612"};
const brandebourg = (g: G, x: number, y: number) => {
	g.strokeStyle = P.ganse; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 54, y); g.lineTo(x - 10, y); g.moveTo(x + 10, y); g.lineTo(x + 54, y); g.stroke();
	g.beginPath(); g.arc(x - 58, y, 8, 0, 7); g.arc(x + 58, y, 8, 0, 7); g.stroke();
	g.fillStyle = P.bois; g.beginPath(); g.ellipse(x, y, 30, 10, 0, 0, 7); g.fill(); g.fillStyle = "rgba(90,50,20,0.4)"; g.fillRect(x - 26, y + 3, 52, 4);
};
MODELES_TENUE.piaManteau = {
	torse: (g, dos) => {
		fond(g, P.laine, 512, 512, 121);
		if (!dos) {
			g.fillStyle = P.fonce; g.fillRect(248, 0, 16, 512);
			for (const y of [130, 230, 330]) brandebourg(g, 256, y);
			poche(g, 44, 360, 140, 110, P.laine); poche(g, 328, 360, 140, 110, P.laine);
			g.fillStyle = P.fonce; g.beginPath(); g.ellipse(256, 0, 150, 52, 0, 0, Math.PI); g.fill();
		} else {
			g.strokeStyle = P.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 300); g.lineTo(256, 512); g.stroke();
			g.fillStyle = P.fonce; g.fillRect(150, 280, 212, 26); bouton(g, 170, 293, P.bois, 9); bouton(g, 342, 293, P.bois, 9);
		}
		bande(g, 480, 32, 512, P.fonce);
	},
	cote: (g) => {fond(g, P.laine, 256, 512, 123); bande(g, 480, 32, 256, P.fonce);},
	manche: (g) => {fond(g, P.laine, 256, 396, 125); bande(g, 334, 62, 256, P.fonce, nuance(P.laine, 1.2)); bouton(g, 128, 362, P.bois, 9);},
	jambe: (g) => {fond(g, P.collant, 256, 512, 127, 0.04); g.fillStyle = P.botte; g.fillRect(0, 330, 256, 182); g.fillStyle = nuance(P.botte, 1.25); g.fillRect(0, 330, 256, 14);
		g.fillStyle = "#f0e8dc"; g.fillRect(0, 344, 256, 10); g.fillStyle = P.semelle; g.fillRect(0, 490, 256, 22);},
};

// ---------------------------------------------------------------- Gaspard : manteau bleu marine, double rangée de boutons d'or
const Gp = {drap: "#1e2a4e", fonce: "#141c36", or: "#e8b84a", pantalon: "#2a2a34", botte: "#121218"};
MODELES_TENUE.gaspardManteau = {
	torse: (g, dos) => {
		fond(g, Gp.drap, 512, 512, 131, 0.05);
		if (!dos) {
			// plastron croisé : revers en pointe, deux rangées de boutons d'or, fine ganse dorée au bord
			g.fillStyle = Gp.fonce; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 190); g.lineTo(362, 0); g.closePath(); g.fill();
			g.strokeStyle = Gp.or; g.lineWidth = 3; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 190); g.lineTo(362, 0); g.stroke();
			g.strokeStyle = Gp.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(330, 190); g.lineTo(330, 512); g.stroke();
			for (const y of [230, 310, 390, 460]) {bouton(g, 200, y, Gp.or, 12); bouton(g, 312, y, Gp.or, 12);}
			g.fillStyle = Gp.fonce; g.fillRect(40, 380, 110, 16); g.fillRect(362, 380, 110, 16); // poches à rabat
			g.fillStyle = Gp.or; g.fillRect(40, 396, 110, 3); g.fillRect(362, 396, 110, 3);
		} else {
			g.strokeStyle = Gp.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 320); g.lineTo(256, 512); g.stroke();
			g.fillStyle = Gp.fonce; g.fillRect(150, 300, 212, 28); bouton(g, 168, 314, Gp.or, 9); bouton(g, 344, 314, Gp.or, 9);
		}
		bande(g, 482, 30, 512, Gp.fonce, Gp.or);
	},
	cote: (g) => {fond(g, Gp.drap, 256, 512, 133, 0.05); bande(g, 482, 30, 256, Gp.fonce, Gp.or);},
	manche: (g) => {fond(g, Gp.drap, 256, 396, 135, 0.05); bande(g, 322, 74, 256, Gp.fonce, Gp.or); bouton(g, 90, 360, Gp.or, 8); bouton(g, 166, 360, Gp.or, 8);},
	jambe: (g) => {fond(g, Gp.pantalon, 256, 512, 137, 0.04); g.fillStyle = Gp.botte; g.fillRect(0, 370, 256, 142); g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(24, 382, 208, 8);},
};

// ---------------------------------------------------------------- la mère de Sam : veste de travail orange, bandes réfléchissantes
const Mr = {veste: "#d8661c", fonce: "#a84a12", bande: "#c8ccd0", lis: "#f4f4f0", pantalon: "#2a3448", genou: "#3a465c", botte: "#1e1a16"};
const reflet = (g: G, y: number, w: number) => {g.fillStyle = Mr.bande; g.fillRect(0, y, w, 30); g.fillStyle = Mr.lis; g.fillRect(0, y + 10, w, 10); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y + 28, w, 2);};
MODELES_TENUE.mereSamVeste = {
	torse: (g, dos) => {
		fond(g, Mr.veste, 512, 512, 141, 0.06); usure(g, 512, 512, Mr.veste, 142, 10);
		reflet(g, 300, 512); reflet(g, 380, 512);
		if (!dos) {
			// fermeture éclair, col montant sombre, poche de poitrine, tache de cambouis
			g.fillStyle = "#3a3a40"; g.fillRect(250, 30, 12, 482); g.fillStyle = "#9a9aa4"; for (let y = 34; y < 512; y += 10) g.fillRect(252, y, 8, 4);
			g.fillStyle = Mr.fonce; g.fillRect(150, 0, 212, 34);
			poche(g, 320, 110, 110, 100, Mr.veste); g.fillStyle = "#3a3a40"; g.fillRect(372, 102, 6, 40); // stylo
			g.fillStyle = "rgba(40,30,20,0.35)"; g.beginPath(); g.ellipse(120, 200, 40, 24, 0.4, 0, 7); g.fill();
		} else {
			g.fillStyle = Mr.fonce; g.fillRect(150, 0, 212, 30);
			g.fillStyle = "#2a2018"; g.font = '900 56px "Outfit", sans-serif'; g.textAlign = "center"; g.fillText("VOIRIE", 256, 210);
		}
		bande(g, 486, 26, 512, Mr.fonce);
	},
	cote: (g) => {fond(g, Mr.veste, 256, 512, 143, 0.06); reflet(g, 300, 256); reflet(g, 380, 256); bande(g, 486, 26, 256, Mr.fonce);},
	manche: (g) => {fond(g, Mr.veste, 256, 396, 145, 0.06); reflet(g, 120, 256); reflet(g, 250, 256); bande(g, 350, 46, 256, Mr.fonce);},
	jambe: (g) => {fond(g, Mr.pantalon, 256, 512, 147); g.fillStyle = Mr.genou; g.fillRect(40, 170, 176, 90); piqure(g, 46, 176, 164, 78, nuance(Mr.genou, 1.4));
		g.fillStyle = Mr.botte; g.fillRect(0, 340, 256, 172); g.fillStyle = "#3a3026"; g.fillRect(0, 340, 256, 14); g.fillStyle = "#c8a020"; g.fillRect(0, 470, 256, 6);},
};

// ---------------------------------------------------------------- Anselme : long manteau noir en loques (et sa version délavée)
const anselme = (drap: string, fonce: string, bouton1: string, seed: number) => ({
	torse: (g: G, dos: boolean) => {
		fond(g, drap, 512, 512, seed, 0.05); usure(g, 512, 512, drap, seed + 1, 18);
		if (!dos) {
			// revers en pointe déchirés, boutons ternis (un pendu à son fil), accrocs
			g.fillStyle = fonce; g.beginPath(); g.moveTo(130, 0); g.lineTo(250, 250); g.lineTo(272, 250); g.lineTo(382, 0); g.closePath(); g.fill();
			g.strokeStyle = nuance(drap, 1.35); g.lineWidth = 2; g.beginPath(); g.moveTo(130, 0); g.lineTo(250, 250); g.moveTo(382, 0); g.lineTo(272, 250); g.stroke();
			for (const y of [290, 370, 450]) bouton(g, 300, y, bouton1, 11);
			g.strokeStyle = nuance(drap, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(80, 150); g.lineTo(120, 190); g.lineTo(96, 230); g.stroke(); // accroc recousu
			g.strokeStyle = nuance(drap, 1.5); g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(84, 152); g.lineTo(124, 192); g.lineTo(100, 232); g.stroke(); g.setLineDash([]);
		} else {
			g.strokeStyle = fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 260); g.lineTo(256, 512); g.stroke();
			g.fillStyle = fonce; g.fillRect(150, 250, 212, 24);
		}
		effiloche(g, 470, 512, fonce, seed + 2, 40);
	},
	cote: (g: G) => {fond(g, drap, 256, 512, seed + 3, 0.05); usure(g, 256, 512, drap, seed + 4, 6); effiloche(g, 470, 256, fonce, seed + 5, 40);},
	manche: (g: G) => {fond(g, drap, 256, 396, seed + 6, 0.05); usure(g, 256, 396, drap, seed + 7, 6); bande(g, 300, 96, 256, fonce); effiloche(g, 360, 256, nuance(fonce, 0.8), seed + 8, 30);},
	jambe: (g: G) => {fond(g, fonce, 256, 512, seed + 9, 0.04); g.fillStyle = nuance(fonce, 0.7); g.fillRect(0, 400, 256, 112);},
});
MODELES_TENUE.anselmeSuie = anselme("#16141a", "#0c0a0e", "#3a3430", 151);
MODELES_TENUE.anselmeVieux = anselme("#4a4440", "#34302c", "#6a5e50", 161);

// ---------------------------------------------------------------- ados de cérémonie : manteaux du dimanche (une teinte franche, galon)
export const MANTEAUX_CEREMONIE = ["#7a1e2a", "#1e4a3a", "#2a3a6e", "#5a3a6a"];
MANTEAUX_CEREMONIE.forEach((c, i) => {
	const f = nuance(c, 0.7), gal = ["#e8c46a", "#efe6d0", "#e8c46a", "#efe6d0"][i];
	MODELES_TENUE["ceremonie" + i] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 170 + i, 0.05);
			if (!dos) {g.fillStyle = f; g.fillRect(250, 0, 12, 512); for (const y of [150, 250, 350, 450]) bouton(g, 282, y, gal, 10);
				g.fillStyle = gal; g.fillRect(40, 380, 110, 4); g.fillRect(362, 380, 110, 4);}
			bande(g, 476, 36, 512, f, gal);
		},
		cote: (g) => {fond(g, c, 256, 512, 180 + i, 0.05); bande(g, 476, 36, 256, f, gal);},
		manche: (g) => {fond(g, c, 256, 396, 190 + i, 0.05); bande(g, 340, 56, 256, f, gal);},
		jambe: (g) => {fond(g, "#26242c", 256, 512, 200 + i, 0.04); g.fillStyle = "#141218"; g.fillRect(0, 400, 256, 112); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(24, 412, 208, 6);},
	};
});
