// Tenues de « La corde de lettres » (v09, ville-absurde, 19/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées
// dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Même facture que `TenuesBoule.ts` (aplats sobres, un accent).
// Repères : torse 512 × 512 (haut = épaules, y 512 = hanches), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396),
// jambe 256 × 512 (pied en bas). Jupes : toile 1024 × 512, le HAUT du canevas est l'ourlet, u 0,5 = devant.
//  - `celesteRobe` : robe bleu ciel à col claudine blanc sous un gilet jaune beurre ouvert, collants blancs, souliers vernis blancs ;
//  - `mathildeRobe` : robe noire à petit col de dentelle, mitaines tricotées gris-mauve, pantoufles de feutre bordeaux ;
//  - `facteurHaut` : uniforme bleu marine à liserés jaunes (veste, pantalon à bande), chaussures noires ;
//  - `modeleHaut(c, robe, graine)` / `modeleImper(c, graine)` : tenues des figurants (gens d'en haut en pastel, gens d'en bas en
//    imperméable), enregistrées à la demande sous un nom par couleur (le nom est renvoyé).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
/** Tricot : côtes verticales fines (gilet, mitaines). */
const tricot = (g: G, x0: number, y0: number, w: number, h: number, c: string, pas = 10) => {
	g.fillStyle = c; g.fillRect(x0, y0, w, h);
	for (let x = x0; x < x0 + w; x += pas) {g.fillStyle = nuance(c, 0.9); g.fillRect(x, y0, 3, h); g.fillStyle = nuance(c, 1.06); g.fillRect(x + 5, y0, 2, h);}
};
const bouton = (g: G, x: number, y: number, r: number, c: string) => {g.fillStyle = nuance(c, 0.75); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); g.fill();};
/** Soulier fermé en bas d'une jambe (y0 → 512), reflet verni optionnel, bride. */
const soulier = (g: G, y0: number, c: string, verni = false, bride = false) => {
	g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0); trame(g, 0, y0, 256, 512 - y0, 4, 0.05);
	g.fillStyle = nuance(c, 0.82); g.fillRect(0, 500, 256, 12);
	if (verni) {g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(36, y0 + 18, 26, 512 - y0 - 34); g.fillRect(150, y0 + 22, 14, 512 - y0 - 40);}
	if (bride) {g.fillStyle = nuance(c, 0.86); g.fillRect(0, y0 + 10, 256, 14); g.fillStyle = "#d8d0c4"; g.beginPath(); g.arc(200, y0 + 17, 6, 0, 7); g.fill();}
};

// ================================================================ Céleste
const CE = {bleu: "#8fc6ee", bleuF: "#6aa8d8", col: "#fbf9f4", gilet: "#f6d97e", giletF: "#e2bf5c", collant: "#f2f0ec", soulier: "#f8f8f6"};
MODELES_TENUE.celesteRobe = {
	torse: (g, dos) => {
		if (dos) {fond(g, CE.bleu, 512, 512, 401); tricot(g, 0, 0, 512, 430, CE.gilet); g.fillStyle = CE.giletF; g.fillRect(0, 410, 512, 20); return;}
		// robe au milieu (entre les pans du gilet), col claudine, petits boutons nacrés
		fond(g, CE.bleu, 512, 512, 402);
		tricot(g, 0, 0, 178, 430, CE.gilet); tricot(g, 334, 0, 178, 430, CE.gilet);
		// bords-côtes du gilet (pans ouverts) et bas du gilet
		g.fillStyle = CE.giletF; g.fillRect(166, 0, 14, 430); g.fillRect(332, 0, 14, 430); g.fillRect(0, 410, 180, 20); g.fillRect(332, 410, 180, 20);
		for (const y of [120, 210, 300, 390]) bouton(g, 150, y, 11, "#fbf3dc");
		// col claudine : deux pétales arrondis blancs bordés d'un fil bleu
		for (const k of [-1, 1]) {g.fillStyle = CE.col; g.beginPath(); g.ellipse(256 + k * 58, 24, 66, 44, k * 0.28, 0, 7); g.fill(); g.strokeStyle = CE.bleuF; g.lineWidth = 3; g.stroke();}
		for (const y of [110, 180, 250]) bouton(g, 256, y, 8, "#ffffff");
		// ceinture fine nouée de la robe
		g.fillStyle = CE.bleuF; g.fillRect(180, 440, 152, 16);
	},
	cote: (g) => {tricot(g, 0, 0, 256, 430, CE.gilet); g.fillStyle = CE.giletF; g.fillRect(0, 410, 256, 20); g.fillStyle = CE.bleu; g.fillRect(0, 430, 256, 82);},
	manche: (g) => {tricot(g, 0, 0, 256, 396, CE.gilet); g.fillStyle = CE.giletF; g.fillRect(0, 340, 256, 56); for (let x = 0; x < 256; x += 10) {g.fillStyle = nuance(CE.giletF, 0.9); g.fillRect(x, 340, 3, 56);}},
	jambe: (g) => {fond(g, CE.collant, 256, 512, 404); soulier(g, 430, CE.soulier, true, true);},
};
MODELES_JUPE.celesteRobe = (g) => {
	fond(g, CE.bleu, 1024, 512, 405);
	// plis doux
	const r = alea(406); for (let i = 0; i < 14; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 24, 0, x + 24, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(30,70,120,0.16)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 24, 0, 48, 512);}
	// ourlet : bande blanche à petits festons
	g.fillStyle = CE.col; g.fillRect(0, 0, 1024, 30);
	for (let x = 0; x < 1024; x += 24) {g.beginPath(); g.arc(x + 12, 30, 12, 0, Math.PI); g.fill();}
	g.fillStyle = CE.bleuF; g.fillRect(0, 50, 1024, 5);
};

// ================================================================ Mathilde
const MA = {noir: "#221d26", noirC: "#36303c", dentelle: "#ece6dc", mitaine: "#8e7e94", pantoufle: "#6e2a3c"};
MODELES_TENUE.mathildeRobe = {
	torse: (g, dos) => {
		fond(g, MA.noir, 512, 512, 411);
		if (!dos) {
			// petit col de dentelle blanc et rangée de boutons de jais
			for (const k of [-1, 1]) {g.fillStyle = MA.dentelle; g.beginPath(); g.ellipse(256 + k * 40, 14, 48, 26, k * 0.3, 0, 7); g.fill();
				for (let a = 0; a < 7; a++) {g.fillStyle = "rgba(120,110,100,0.5)"; g.beginPath(); g.arc(256 + k * (16 + a * 11), 34 - Math.abs(a - 3) * 2, 3, 0, 7); g.fill();}}
			for (const y of [90, 150, 210, 270, 330]) bouton(g, 256, y, 7, "#4a4450");
		}
		g.fillStyle = MA.noirC; g.fillRect(0, 440, 512, 14);
	},
	cote: (g) => {fond(g, MA.noir, 256, 512, 412); g.fillStyle = MA.noirC; g.fillRect(0, 440, 256, 14);},
	// manche noire, mitaine tricotée sur le poignet (la main reste nue : doigts libres)
	manche: (g) => {fond(g, MA.noir, 256, 396, 413); tricot(g, 0, 322, 256, 74, MA.mitaine, 8); g.fillStyle = nuance(MA.mitaine, 0.85); g.fillRect(0, 322, 256, 6);},
	jambe: (g) => {fond(g, "#3a3440", 256, 512, 414); soulier(g, 440, MA.pantoufle); g.fillStyle = "#c8a8b0"; g.fillRect(0, 440, 256, 10);},
};
MODELES_JUPE.mathildeRobe = (g) => {
	fond(g, MA.noir, 1024, 512, 415);
	const r = alea(416); for (let i = 0; i < 16; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 22, 0, x + 22, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(80,70,90,0.22)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 22, 0, 44, 512);}
	g.fillStyle = MA.noirC; g.fillRect(0, 0, 1024, 18);
};

// ================================================================ le facteur d'en haut
const FA = {bleu: "#1e2a4e", bleuC: "#2a3a64", jaune: "#f2c230", cuir: "#1a1416"};
MODELES_TENUE.facteurHaut = {
	torse: (g, dos) => {
		fond(g, FA.bleu, 512, 512, 421);
		if (!dos) {
			// veste croisée : revers à liseré jaune, deux rangées de boutons dorés, poches
			g.fillStyle = FA.bleuC; g.beginPath(); g.moveTo(200, 0); g.lineTo(256, 150); g.lineTo(312, 0); g.fill();
			g.strokeStyle = FA.jaune; g.lineWidth = 6; g.beginPath(); g.moveTo(196, 0); g.lineTo(256, 160); g.lineTo(316, 0); g.stroke();
			g.fillStyle = "#e8e0d0"; g.beginPath(); g.moveTo(226, 0); g.lineTo(256, 80); g.lineTo(286, 0); g.fill();
			for (const y of [200, 280, 360]) {bouton(g, 216, y, 9, "#e8b830"); bouton(g, 296, y, 9, "#e8b830");}
			for (const x of [70, 362]) {g.strokeStyle = FA.jaune; g.lineWidth = 4; g.strokeRect(x, 300, 80, 60);}
		}
		g.fillStyle = FA.jaune; g.fillRect(0, 456, 512, 8);
	},
	cote: (g) => {fond(g, FA.bleu, 256, 512, 422); g.fillStyle = FA.jaune; g.fillRect(0, 456, 256, 8);},
	manche: (g) => {fond(g, FA.bleu, 256, 396, 423); g.fillStyle = FA.jaune; g.fillRect(0, 352, 256, 8); g.fillRect(0, 372, 256, 4);},
	jambe: (g) => {fond(g, FA.bleu, 256, 512, 424); g.fillStyle = FA.jaune; g.fillRect(118, 0, 20, 440); soulier(g, 440, FA.cuir, true);},
};

// ================================================================ figurants
/** Gens d'en haut : chemisette pastel (col, boutons) et pantalon clair, ou robe d'été pastel (jupe 3D du même nom). Renvoie le nom. */
export const modeleHaut = (c: string, robe: boolean, graine: number) => {
	const nom = `hautCorde-${robe ? "robe" : "chemise"}-${c}`;
	if (MODELES_TENUE[nom]) return nom;
	const clair = nuance(c, 1.12), r = alea(430 + graine);
	const pois = r() < 0.5, bas = ["#f4ecd8", "#e8e0cc", "#dfe6ee"][Math.floor(r() * 3)];
	const motif = (g: G, w: number, h: number) => {if (pois) for (let y = 12; y < h; y += 34) for (let x = (y / 34) % 2 ? 17 : 0; x < w; x += 34) {g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();}
		else for (let x = 0; x < w; x += 40) {g.fillStyle = clair; g.fillRect(x, 0, 12, h);}};
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 431 + graine); motif(g, 512, 512);
			if (!dos && !robe) {g.fillStyle = "#fbf8f2"; for (const k of [-1, 1]) {g.beginPath(); g.moveTo(256, 60); g.lineTo(256 + k * 90, 0); g.lineTo(256 + k * 30, 0); g.fill();} for (const y of [110, 200, 290, 380]) bouton(g, 256, y, 8, "#fbf8f2");}
			if (!dos && robe) {g.fillStyle = nuance(c, 0.85); g.beginPath(); g.ellipse(256, 0, 90, 50, 0, 0, Math.PI); g.fill(); g.fillStyle = "#fbf8f2"; g.fillRect(150, 432, 212, 14);}
		},
		cote: (g) => {fond(g, c, 256, 512, 432 + graine); motif(g, 256, 512);},
		// manches courtes : le bras nu sous le coude (la peau est peinte par Tenues4 sur la main seulement : on peint l'avant-bras)
		manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, c, 256, 150, 433 + graine); motif(g, 256, 150); g.fillStyle = nuance(c, 0.85); g.fillRect(0, 140, 256, 10);},
		jambe: (g) => {if (robe) {g.fillStyle = "#e8c8a8"; g.fillRect(0, 0, 256, 512);} else fond(g, bas, 256, 512, 434 + graine); soulier(g, 450, robe ? "#f2e0c8" : "#c8a070");},
	};
	if (robe) MODELES_JUPE[nom] = (g) => {fond(g, c, 1024, 512, 435 + graine); motif(g, 1024, 512); g.fillStyle = "#fbf8f2"; g.fillRect(0, 0, 1024, 16);};
	return nom;
};
/** Gens d'en bas : imperméable (gris, mastic, gris-bleu) ceinturé, double boutonnage, col ; pantalon sombre, souliers mouillés. */
export const modeleImper = (c: string, graine: number) => {
	const nom = `imperCorde-${c}`;
	if (MODELES_TENUE[nom]) return nom;
	const f = nuance(c, 0.78);
	const ceinture = (g: G, w: number) => {g.fillStyle = f; g.fillRect(0, 400, w, 30); g.fillStyle = nuance(c, 1.08); g.fillRect(0, 400, w, 3);};
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 441 + graine);
			if (!dos) {
				g.fillStyle = f; g.beginPath(); g.moveTo(180, 0); g.lineTo(256, 190); g.lineTo(332, 0); g.fill();
				g.fillStyle = "#3a3c44"; g.beginPath(); g.moveTo(220, 0); g.lineTo(256, 90); g.lineTo(292, 0); g.fill();
				g.strokeStyle = nuance(c, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(290, 190); g.lineTo(290, 512); g.stroke();
				for (const y of [240, 320]) {bouton(g, 230, y, 9, nuance(c, 0.6)); bouton(g, 330, y, 9, nuance(c, 0.6));}
				g.fillStyle = nuance(c, 0.88); g.fillRect(40, 0, 120, 70); g.fillRect(352, 0, 120, 70);
			} else {g.fillStyle = nuance(c, 0.88); g.fillRect(60, 0, 392, 110);}
			ceinture(g, 512); if (!dos) {g.fillStyle = "#8a8070"; g.fillRect(242, 398, 30, 34); g.fillStyle = f; g.fillRect(250, 406, 14, 18);}
		},
		cote: (g) => {fond(g, c, 256, 512, 442 + graine); ceinture(g, 256);},
		manche: (g) => {fond(g, c, 256, 396, 443 + graine); g.fillStyle = f; g.fillRect(0, 336, 256, 18); bouton(g, 128, 345, 7, nuance(c, 0.6));},
		jambe: (g) => {fond(g, "#34363e", 256, 512, 444 + graine); soulier(g, 450, "#1c1a1e", true);},
	};
	MODELES_JUPE[nom] = (g) => {
		fond(g, c, 1024, 512, 445 + graine);
		const r = alea(446 + graine); for (let i = 0; i < 12; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 20, 0, x + 20, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(40,40,50,0.2)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 20, 0, 40, 512);}
		// fente et boutonnage devant (u 0,5), ourlet
		g.strokeStyle = f; g.lineWidth = 4; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 512); g.stroke();
		g.fillStyle = f; g.fillRect(0, 0, 1024, 12);
	};
	return nom;
};
