// Tenues sur mesure de « La minute grise » (v07, ville-absurde, 19/12/2026), habit `{type: "mesure", modele}` : peintes ici,
// enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules, y 512 =
// hanches), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
// Jupes : toile 1024 × 512, le HAUT du canevas est l'ourlet (flipY).
//  - `pyjamaLune` : pyjama bleu nuit à étoiles et petites lunes jaunes, passepoil jaune (col, patte, poignets, chevilles), poche à
//    croissant de lune brodé ; sous les chevilles, chaussettes lavande (les chaussons 3D se posent par `extraPiedD/G`). Bleu NUIT : la
//    petite fille de « La boule à neige » porte un pyjama bleu CIEL à étoiles (`pyjamaFille`), on ne les confond pas.
//  - `mamieNuit` : longue robe bleu nuit de la vieille dame de la tour, semis de petites fleurs argentées, col de dentelle, poignets de
//    dentelle ; jupe 3D `mamieNuit` jusqu'aux chevilles (le châle est le mantelet 3D `pelerine`, voir TroupeMinuteGrise).
//  - `pyjamaRaye` : pyjama rayé vert d'eau de l'enfant au masque de nuit.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 4); g.fillRect(0, y + h - 4, w, 4);}};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const etoile = (g: G, x: number, y: number, s: number, a: number) => {g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) {const b = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr);} g.closePath(); g.fill(); g.restore();};
const croissant = (g: G, x: number, y: number, s: number, a: number, c: string, fondC: string) => {g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.fillStyle = fondC; g.beginPath(); g.arc(s * 0.42, -s * 0.18, s * 0.85, 0, 7); g.fill(); g.restore();};

// ---------------------------------------------------------------- Lune : pyjama bleu nuit à étoiles et lunes jaunes
const PL = {bleu: "#1e2756", bleuF: "#161d44", jaune: "#f6cf3a", ocre: "#c89a1e", chaussette: "#b6a8dc"};
/** Semis d'étoiles jaunes, une petite lune sur cinq motifs. */
const semis = (g: G, x0: number, y0: number, w: number, h: number, pas: number, seed: number) => {
	const r = alea(seed);
	for (let y = 0, j = 0; y < h; y += pas, j++) for (let x = (j % 2) * pas / 2; x < w; x += pas) {
		const px = x0 + x + (r() - 0.5) * pas * 0.2, py = y0 + y + pas / 2 + (r() - 0.5) * pas * 0.2, s = pas * (0.17 + r() * 0.06), a = r() * 6;
		if (r() < 0.2) {croissant(g, px + 2, py + 3, s * 0.95, a, PL.ocre, PL.bleu); croissant(g, px, py, s * 0.95, a, PL.jaune, PL.bleu);}
		else {g.fillStyle = PL.ocre; etoile(g, px + 2, py + 3, s, a); g.fillStyle = PL.jaune; etoile(g, px, py, s, a);}
	}
};
MODELES_TENUE.pyjamaLune = {
	torse: (g, dos) => {
		fond(g, PL.bleu, 512, 512, 701); semis(g, 0, 0, 512, 512, 104, dos ? 703 : 702);
		if (!dos) {
			// col à revers (bleu plus sombre, passepoil jaune) et patte de boutonnage
			for (const k of [-1, 1]) {
				g.fillStyle = PL.bleuF; g.beginPath(); g.moveTo(256 + k * 8, 0); g.lineTo(256 + k * 150, 0); g.lineTo(256 + k * 120, 70); g.lineTo(256 + k * 18, 150); g.closePath(); g.fill();
				g.strokeStyle = PL.jaune; g.lineWidth = 6; g.beginPath(); g.moveTo(256 + k * 150, 0); g.lineTo(256 + k * 120, 70); g.lineTo(256 + k * 18, 150); g.stroke();
			}
			g.fillStyle = "#f2d2bc"; g.beginPath(); g.moveTo(226, 0); g.lineTo(286, 0); g.lineTo(256, 110); g.closePath(); g.fill();
			g.fillStyle = PL.bleu; g.fillRect(244, 148, 24, 364); g.fillStyle = PL.jaune; g.fillRect(240, 148, 5, 364);
			for (const y of [200, 290, 380, 465]) bouton(g, 256, y, "#f4ecd2", 11);
			// poche de poitrine (côté gauche de l'image), croissant de lune brodé
			g.fillStyle = PL.bleuF; g.fillRect(70, 190, 120, 110); g.strokeStyle = PL.jaune; g.lineWidth = 5; g.strokeRect(70, 190, 120, 110);
			croissant(g, 130, 248, 32, -0.5, PL.jaune, PL.bleuF);
		} else {g.fillStyle = PL.bleuF; g.fillRect(110, 0, 292, 26); g.fillStyle = PL.jaune; g.fillRect(110, 24, 292, 5);}
		bande(g, 478, 34, 512, PL.bleuF, PL.jaune);
	},
	cote: (g) => {fond(g, PL.bleu, 256, 512, 705); semis(g, 0, 0, 256, 512, 104, 706); bande(g, 478, 34, 256, PL.bleuF, PL.jaune);},
	manche: (g) => {fond(g, PL.bleu, 256, 396, 707); semis(g, 0, 0, 256, 340, 100, 708); bande(g, 340, 56, 256, PL.bleuF, PL.jaune);},
	jambe: (g) => {
		fond(g, PL.bleu, 256, 512, 709); semis(g, 0, 0, 256, 380, 100, 710);
		bande(g, 362, 50, 256, PL.bleuF, PL.jaune);
		// chaussettes lavande à côtes (les chaussons 3D couvrent le pied)
		g.fillStyle = PL.chaussette; g.fillRect(0, 412, 256, 100); for (let x = 0; x < 256; x += 10) {g.fillStyle = nuance(PL.chaussette, 0.86); g.fillRect(x, 412, 3, 100);}
	},
};

// ---------------------------------------------------------------- la vieille dame de la tour : longue robe bleu nuit, dentelle
const MN = {bleu: "#1c2646", bleuF: "#141b34", argent: "#b8c4dc", dentelle: "#f2ede2", bas: "#2a2630", soulier: "#3a2228"};
const fleurettes = (g: G, x0: number, y0: number, w: number, h: number, pas: number, seed: number, a = 0.5) => {
	const r = alea(seed); g.save(); g.globalAlpha = a;
	for (let y = 0, j = 0; y < h; y += pas, j++) for (let x = (j % 2) * pas / 2; x < w; x += pas) {
		const px = x0 + x + (r() - 0.5) * pas * 0.3, py = y0 + y + (r() - 0.5) * pas * 0.3, s = pas * 0.09;
		g.fillStyle = MN.argent; for (let i = 0; i < 5; i++) {const b = (i / 5) * Math.PI * 2; g.beginPath(); g.arc(px + Math.cos(b) * s, py + Math.sin(b) * s, s * 0.7, 0, 7); g.fill();}
		g.fillStyle = "#e8d890"; g.beginPath(); g.arc(px, py, s * 0.5, 0, 7); g.fill();
	}
	g.restore();
};
/** Bord de dentelle festonné (arcs) le long d'une ligne horizontale, festons vers le bas (`sens` 1) ou le haut (-1). */
const dentelle = (g: G, x0: number, y: number, w: number, sens = 1, h = 22) => {
	g.fillStyle = MN.dentelle; g.fillRect(x0, sens > 0 ? y - h * 0.5 : y - h * 0.1, w, h * 0.6);
	for (let x = x0; x < x0 + w; x += h) {g.beginPath(); g.arc(x + h / 2, y + sens * h * 0.1, h / 2, 0, 7); g.fill(); g.fillStyle = "rgba(120,110,100,0.5)"; g.beginPath(); g.arc(x + h / 2, y + sens * h * 0.15, h * 0.14, 0, 7); g.fill(); g.fillStyle = MN.dentelle;}
};
MODELES_TENUE.mamieNuit = {
	torse: (g, dos) => {
		fond(g, MN.bleu, 512, 512, 721); fleurettes(g, 0, 0, 512, 512, 64, dos ? 723 : 722);
		if (!dos) {
			// encolure ronde à col de dentelle, rangée de petits boutons nacrés
			g.fillStyle = "#f2d6c8"; g.beginPath(); g.ellipse(256, 0, 104, 46, 0, 0, Math.PI); g.fill();
			for (const k of [-1, 1]) {g.fillStyle = MN.dentelle; g.beginPath(); g.ellipse(256 + k * 66, 30, 76, 40, k * 0.3, 0, 7); g.fill(); g.strokeStyle = "rgba(130,120,110,0.6)"; g.lineWidth = 2; for (let i = 0; i < 7; i++) {g.beginPath(); g.arc(256 + k * (24 + i * 18), 50 + Math.abs(i - 3) * 3, 6, 0, 7); g.stroke();}}
			for (const y of [120, 175, 230, 285]) bouton(g, 256, y, "#e8e4ee", 8);
		}
		// taille marquée d'un ruban de velours plus sombre
		bande(g, 396, 30, 512, MN.bleuF, nuance(MN.argent, 0.8));
	},
	cote: (g) => {fond(g, MN.bleu, 256, 512, 725); fleurettes(g, 0, 0, 256, 512, 64, 726); bande(g, 396, 30, 256, MN.bleuF, nuance(MN.argent, 0.8));},
	manche: (g) => {fond(g, MN.bleu, 256, 396, 727); fleurettes(g, 0, 0, 256, 340, 64, 728); dentelle(g, 0, 352, 256, 1, 26);},
	jambe: (g) => {fond(g, MN.bas, 256, 512, 729); g.fillStyle = MN.soulier; g.fillRect(0, 420, 256, 92); g.fillStyle = nuance(MN.soulier, 1.5); g.fillRect(0, 420, 256, 8); bouton(g, 128, 450, "#c8a050", 8);},
};
MODELES_JUPE.mamieNuit = (g) => {
	fond(g, MN.bleu, 1024, 512, 731); fleurettes(g, 0, 0, 1024, 512, 64, 732);
	// plis : bandes d'ombre douces
	for (let i = 0; i < 16; i++) {const x = (i + 0.5) * 1024 / 16; const p = g.createLinearGradient(x - 26, 0, x + 26, 0); p.addColorStop(0, "rgba(0,0,0,0)"); p.addColorStop(0.5, "rgba(0,0,20,0.16)"); p.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = p; g.fillRect(x - 26, 0, 52, 512);}
	// ourlet (en haut du canevas) : bande plus sombre et dentelle
	g.fillStyle = MN.bleuF; g.fillRect(0, 0, 1024, 46); dentelle(g, 0, 50, 1024, -1, 24);
};

// ---------------------------------------------------------------- l'enfant au masque de nuit : pyjama rayé vert d'eau
const PR = {fond: "#cfe6de", raie: "#6aa89a", col: "#f4f1ea"};
const raies = (g: G, w: number, h: number) => {for (let x = 0; x < w; x += 36) {g.fillStyle = PR.raie; g.fillRect(x, 0, 10, h);}};
MODELES_TENUE.pyjamaRaye = {
	torse: (g, dos) => {fond(g, PR.fond, 512, 512, 741); raies(g, 512, 512);
		if (!dos) {g.fillStyle = PR.col; g.beginPath(); g.ellipse(256, 0, 118, 52, 0, 0, Math.PI); g.fill(); g.fillStyle = nuance(PR.raie, 0.8); g.beginPath(); g.ellipse(256, 0, 86, 30, 0, 0, Math.PI); g.fill(); for (const y of [150, 260, 370]) bouton(g, 256, y, "#ffffff", 10);}
		bande(g, 482, 30, 512, nuance(PR.raie, 0.9));},
	cote: (g) => {fond(g, PR.fond, 256, 512, 743); raies(g, 256, 512); bande(g, 482, 30, 256, nuance(PR.raie, 0.9));},
	manche: (g) => {fond(g, PR.fond, 256, 396, 745); raies(g, 256, 360); bande(g, 350, 46, 256, nuance(PR.raie, 0.9));},
	jambe: (g) => {fond(g, PR.fond, 256, 512, 747); raies(g, 256, 420); bande(g, 400, 30, 256, nuance(PR.raie, 0.9)); g.fillStyle = "#ece8e0"; g.fillRect(0, 430, 256, 82);},
};
