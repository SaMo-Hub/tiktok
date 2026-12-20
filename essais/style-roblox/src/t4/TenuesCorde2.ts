// Tenues de « La corde de lettres » partie 2 (v12, ville-absurde, 20/12/2026), habit `{type: "mesure", modele}` : les deux jeunes de 1966,
// vus en sépia seulement. Enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import, comme `TenuesCorde.ts` (jamais modifié).
//  - `maireJeune` : chemise blanche aux manches retroussées (avant-bras nus), bretelles brun foncé, pantalon à pinces gris-brun, souliers cuir ;
//  - `mathildeJeune` : robe grise simple à col blanc sous un gilet de laine (côtes), jupe grise, bas clairs et souliers plats noirs.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const tricot = (g: G, x0: number, y0: number, w: number, h: number, c: string, pas = 10) => {
	g.fillStyle = c; g.fillRect(x0, y0, w, h);
	for (let x = x0; x < x0 + w; x += pas) {g.fillStyle = nuance(c, 0.9); g.fillRect(x, y0, 3, h); g.fillStyle = nuance(c, 1.06); g.fillRect(x + 5, y0, 2, h);}
};
const bouton = (g: G, x: number, y: number, r: number, c: string) => {g.fillStyle = nuance(c, 0.75); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();};
const soulier = (g: G, y0: number, c: string) => {g.fillStyle = c; g.fillRect(0, y0, 256, 512 - y0); trame(g, 0, y0, 256, 512 - y0, 4, 0.05); g.fillStyle = nuance(c, 0.8); g.fillRect(0, 500, 256, 12);};

// ================================================================ le maire à 18 ans
const MJ = {chemise: "#f4f1ea", chemiseO: "#d8d3c6", bretelle: "#5a3a26", pantalon: "#7a7264", soulier: "#3a2418"};
MODELES_TENUE.maireJeune = {
	torse: (g, dos) => {
		fond(g, MJ.chemise, 512, 512, 501);
		// bretelles : deux bandes brun foncé qui descendent des épaules (dos : elles se croisent), pattes de boutonnage au bas
		const bande = (x: number) => {g.fillStyle = MJ.bretelle; g.fillRect(x - 24, 0, 48, 470); g.fillStyle = nuance(MJ.bretelle, 1.2); g.fillRect(x - 20, 0, 5, 470);};
		if (!dos) {
			g.fillStyle = MJ.chemiseO; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 70); g.stroke();
			// col ouvert (deux pointes) et patte de boutonnage
			for (const k of [-1, 1]) {g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(256, 80); g.lineTo(256 + k * 78, 0); g.lineTo(256 + k * 18, 0); g.fill(); g.strokeStyle = MJ.chemiseO; g.lineWidth = 3; g.stroke();}
			g.strokeStyle = MJ.chemiseO; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 80); g.lineTo(256, 470); g.stroke();
			for (const y of [130, 220, 310, 400]) bouton(g, 256, y, 7, "#d8d0bc");
			bande(150); bande(362);
			for (const x of [150, 362]) {bouton(g, x, 462, 9, "#c8b890");}
		} else {bande(190); bande(322);}
		g.fillStyle = MJ.pantalon; g.fillRect(0, 478, 512, 34);
		g.fillStyle = nuance(MJ.pantalon, 0.78); g.fillRect(0, 478, 512, 5);
	},
	cote: (g) => {fond(g, MJ.chemise, 256, 512, 502); g.fillStyle = MJ.bretelle; g.fillRect(100, 0, 40, 470); g.fillStyle = MJ.pantalon; g.fillRect(0, 478, 256, 34);},
	// manches retroussées : tissu blanc jusqu'au coude (≈ 170), revers épais plié, avant-bras nus
	manche: (g, peau) => {
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, MJ.chemise, 256, 150, 503);
		g.fillStyle = MJ.chemiseO; g.fillRect(0, 128, 256, 46); g.fillStyle = "#fbf9f4"; g.fillRect(0, 128, 256, 7); g.fillStyle = nuance(MJ.chemiseO, 0.82); g.fillRect(0, 170, 256, 5);
		bouton(g, 128, 150, 6, "#d8d0bc");
	},
	jambe: (g) => {
		fond(g, MJ.pantalon, 256, 512, 504);
		g.fillStyle = nuance(MJ.pantalon, 0.82); g.fillRect(124, 0, 8, 440);   // pli de pantalon
		g.fillStyle = nuance(MJ.pantalon, 0.7); g.fillRect(0, 60, 256, 4);   // pince
		soulier(g, 440, MJ.soulier); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(40, 458, 24, 30);
	},
};

// ================================================================ Mathilde à 18 ans
const AJ = {robe: "#8d929b", robeF: "#757a84", col: "#f6f3ec", gilet: "#8a5a46", giletF: "#6e4636", bas: "#e6ddd2", soulier: "#241c20"};
MODELES_TENUE.mathildeJeune = {
	torse: (g, dos) => {
		fond(g, AJ.robe, 512, 512, 511);
		if (dos) {tricot(g, 0, 0, 512, 440, AJ.gilet); g.fillStyle = AJ.giletF; g.fillRect(0, 420, 512, 24); return;}
		// gilet de laine ouvert sur la robe grise : deux pans à côtes, bordure, petits boutons
		tricot(g, 0, 0, 170, 440, AJ.gilet); tricot(g, 342, 0, 170, 440, AJ.gilet);
		g.fillStyle = AJ.giletF; g.fillRect(160, 0, 14, 440); g.fillRect(338, 0, 14, 440); g.fillRect(0, 420, 172, 24); g.fillRect(340, 420, 172, 24);
		for (const y of [110, 200, 290, 380]) bouton(g, 150, y, 10, "#e8d8b8");
		// col blanc rond (Claudine) sur la robe
		g.fillStyle = AJ.col; g.beginPath(); g.ellipse(256, 20, 92, 60, 0, 0, Math.PI); g.fill(); g.strokeStyle = nuance(AJ.col, 0.85); g.lineWidth = 3; g.stroke();
		for (const y of [120, 190, 260]) bouton(g, 256, y, 7, "#f6f3ec");
		g.fillStyle = AJ.robeF; g.fillRect(172, 444, 168, 16);
	},
	cote: (g) => {tricot(g, 0, 0, 256, 440, AJ.gilet); g.fillStyle = AJ.giletF; g.fillRect(0, 420, 256, 24); g.fillStyle = AJ.robe; g.fillRect(0, 444, 256, 68);},
	manche: (g) => {tricot(g, 0, 0, 256, 396, AJ.gilet); g.fillStyle = AJ.giletF; g.fillRect(0, 346, 256, 50); for (let x = 0; x < 256; x += 10) {g.fillStyle = nuance(AJ.giletF, 0.88); g.fillRect(x, 346, 3, 50);}},
	jambe: (g) => {fond(g, AJ.bas, 256, 512, 512); soulier(g, 450, AJ.soulier); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(40, 462, 22, 26);},
};
MODELES_JUPE.mathildeJeune = (g) => {
	fond(g, AJ.robe, 1024, 512, 513);
	const r = alea(514); for (let i = 0; i < 14; i++) {const x = r() * 1024; const d = g.createLinearGradient(x - 22, 0, x + 22, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(40,40,56,0.18)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 22, 0, 44, 512);}
	g.fillStyle = AJ.robeF; g.fillRect(0, 0, 1024, 16);
};
