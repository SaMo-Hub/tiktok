// Tenues sur mesure de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026), habit `{type: "mesure", modele}` : peintes ici,
// enregistrées dans `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules, y 512 = hanches ;
// devant : x > 256 = SA GAUCHE, à droite de l'image vue de face), côté 256 × 512, manche 256 × 396 (main peinte par Tenues4 sous y 396),
// jambe 256 × 512 (pied en bas), jupe 1024 × 512 (HAUT du canevas = ourlet, u 0,5 = devant).
// Aucune ombre ni saleté peinte ; coutures, pressions, pièce cousue, bandes : PEINTES (jamais en 3D).
//  - `moMalo` : sweat gris anthracite (poche kangourou, pièce NUAGE blanche cousue sur la poitrine, aucun texte), jean, baskets blanches ;
//  - `moCire(c, o)` + jupe `moCireBas(c)` : ciré à pressions et grosses coutures, poignets et ourlet BLANCS, pantalon, bottes peintes
//    (Sora : jaune d'or, pantalon marine, bottes jaunes ; fillette : rouge) ; `ouvert` = ciré ouvert sur un pull crème (laverie) ;
//  - `moNao(peau)` : gilet vert sapin ouvert sur un t-shirt blanc, short beige, chaussettes hautes, baskets marine ;
//  - `moMamie` (+ jupe) : gilet lilas sur un chemisier crème, tablier à fleurs discrètes ; `moImper(c, o)` (+ jupe) : imperméable ceinturé
//    (papa beige, passants) ; `moSauveteur` : gilet orange à bandes réfléchissantes sur un haut marine ; `moMariee` (+ jupe), `moMarie`.
import {G, alea, grain, nuance} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import {bande, bouton, fond, modeleEte, peauNue} from "./TenuesPont";

const poly = (g: G, pts: [number, number][], c: string) => {g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();};
/** Surpiqûre : petits tirets le long d'un trait. */
const tirets = (g: G, x0: number, y0: number, x1: number, y1: number, c: string, pas = 14, ep = 3) => {
	const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / pas); g.strokeStyle = c; g.lineWidth = ep; g.lineCap = "round";
	for (let i = 0; i < n; i++) {const a = i / n, b = (i + 0.55) / n; g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); g.stroke();}
};
/** Côtes de tricot (bord-côte) : bandes verticales fines. */
const cotes = (g: G, x: number, y: number, w: number, h: number, c: string, pas = 12) => {g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 0; i < w; i += pas) {g.fillStyle = nuance(c, 0.88); g.fillRect(x + i, y, pas / 3, h);}};
/** Couture épaisse (ciré) : un trait plus foncé et une surpiqûre claire à côté. */
const couture = (g: G, x0: number, y0: number, x1: number, y1: number, c: string) => {
	g.strokeStyle = nuance(c, 0.82); g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
	const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ox = -dy / L * 8, oy = dx / L * 8;
	tirets(g, x0 + ox, y0 + oy, x1 + ox, y1 + oy, nuance(c, 1.12), 16, 3);
};
/** Pression (bouton-pression métal) : disque gris clair à anneau. */
const pression = (g: G, x: number, y: number, r = 9) => {g.fillStyle = "#c9ccd2"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#e9ebee"; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill(); g.strokeStyle = "#9da2aa"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();};
/** Basket peinte : tige, bout, lacets, semelle (propre). */
const basket = (g: G, y: number, c: string, semelle: string, lacet: string, bandeC?: string) => {
	g.fillStyle = c; g.fillRect(0, y, 256, 512 - y - 26); g.fillStyle = semelle; g.fillRect(0, 486, 256, 26); g.fillStyle = nuance(semelle, 1.06); g.fillRect(0, 484, 256, 5);
	g.fillStyle = lacet; for (let yy = y + 14; yy < 470; yy += 18) g.fillRect(96, yy, 64, 6);
	if (bandeC) {g.fillStyle = bandeC; g.fillRect(0, 466, 256, 6);}
};

// ---------------------------------------------------------------- Malo : sweat gris anthracite, pièce nuage, jean, baskets blanches
export const MALO_C = {sweat: "#3b3f47", cote: "#33363d", nuage: "#f6f6f2", nuageB: "#b8bcc4", jean: "#2f4a72", jeanC: "#3a5682", basket: "#f4f4f2", semelle: "#d2d4d8", lacet: "#dcdfe4"};
const M = MALO_C;
/** Pièce cousue en forme de nuage (blanc, bord surpiqué gris clair). */
const nuage = (g: G, cx: number, cy: number, s: number) => {
	const bosses: [number, number, number][] = [[-30, 6, 22], [-8, -10, 28], [20, -4, 24], [36, 10, 17], [0, 12, 24]];
	g.fillStyle = M.nuage; g.beginPath(); for (const [x, y, r] of bosses) {g.moveTo(cx + x * s + r * s, cy + y * s); g.arc(cx + x * s, cy + y * s, r * s, 0, 7);} g.fill();
	g.fillRect(cx - 34 * s, cy + 6 * s, 72 * s, 22 * s);
	g.strokeStyle = M.nuageB; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.beginPath();
	g.moveTo(cx - 44 * s, cy + 24 * s); g.lineTo(cx + 46 * s, cy + 24 * s); g.stroke(); g.setLineDash([]);
};
const sweat = (g: G, w: number, h: number, seed: number) => {fond(g, M.sweat, w, h, seed); grain(g, 0, 0, w, h, Math.round(w * h / 30), alea(seed + 3), 0.05, 2);};
MODELES_TENUE.moMalo = {
	torse: (g, dos) => {
		sweat(g, 512, 512, 1601);
		if (!dos) {
			// bas de la capuche relevée qui se croise sur le haut de la poitrine (deux pans, couture), sans cou visible
			poly(g, [[150, 0], [256, 0], [272, 70], [256, 96], [196, 52]], nuance(M.sweat, 0.9)); poly(g, [[362, 0], [256, 0], [240, 70], [256, 96], [316, 52]], nuance(M.sweat, 0.95));
			g.strokeStyle = nuance(M.sweat, 0.78); g.lineWidth = 4; g.beginPath(); g.moveTo(150, 0); g.lineTo(196, 52); g.lineTo(256, 96); g.lineTo(316, 52); g.lineTo(362, 0); g.stroke();
			nuage(g, 340, 170, 1.05);
			// poche kangourou : trapèze, ouvertures en biais, surpiqûres
			poly(g, [[136, 318], [376, 318], [404, 452], [108, 452]], nuance(M.sweat, 1.06));
			g.strokeStyle = nuance(M.sweat, 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(136, 318); g.lineTo(376, 318); g.moveTo(136, 318); g.lineTo(108, 452); g.moveTo(376, 318); g.lineTo(404, 452); g.stroke();
			tirets(g, 146, 330, 366, 330, nuance(M.sweat, 1.25), 14, 2.5);
		} else {g.strokeStyle = nuance(M.sweat, 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(140, 0); g.quadraticCurveTo(256, 60, 372, 0); g.stroke();}
		cotes(g, 0, 458, 512, 54, M.cote, 14);
	},
	cote: (g) => {sweat(g, 256, 512, 1603); cotes(g, 0, 458, 256, 54, M.cote, 14);},
	manche: (g) => {sweat(g, 256, 396, 1605); g.fillStyle = nuance(M.sweat, 0.86); g.fillRect(126, 0, 4, 330); cotes(g, 0, 332, 256, 64, M.cote, 14);},
	jambe: (g) => {
		fond(g, M.jean, 256, 512, 1607); g.fillStyle = M.jeanC; for (let x = 18; x < 256; x += 34) g.fillRect(x, 0, 3, 400);
		tirets(g, 128, 0, 128, 392, nuance(M.jeanC, 1.25), 26);
		g.fillStyle = nuance(M.jean, 1.12); g.fillRect(0, 392, 256, 10);
		basket(g, 404, M.basket, M.semelle, M.lacet, "#2a3a5a");
	},
};

// ---------------------------------------------------------------- ciré à pressions (Sora jaune d'or, fillette rouge)
export type OptsCire = {pantalon?: string; botte?: string; ouvert?: boolean; pull?: string};
const BLANC = "#f6f4ec";
/** Ciré : torse (patte de boutonnage à pressions, deux poches à rabat, coutures épaisses), manches à poignets blancs, pantalon et
 *  bottes de pluie peintes. Nom du modèle renvoyé (une entrée par couleur / option). */
export const moCire = (c: string, o: OptsCire = {}) => {
	const pant = o.pantalon ?? "#1f2a4a", botte = o.botte ?? c, nom = `moCire-${c}-${pant}-${botte}-${o.ouvert ? 1 : 0}-${o.pull ?? ""}`;
	if (MODELES_TENUE[nom]) return nom;
	const pull = o.pull ?? "#efe6d2";
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 1611);
			if (!dos) {
				if (o.ouvert) {
					// ouvert : pull crème à côtes au milieu, bords du ciré à pressions de chaque côté
					g.fillStyle = pull; g.fillRect(186, 0, 140, 512); for (let x = 190; x < 326; x += 14) {g.fillStyle = nuance(pull, 0.93); g.fillRect(x, 0, 4, 512);}
					cotes(g, 186, 0, 140, 34, nuance(pull, 0.96), 10);
					for (const x of [186, 326]) {g.fillStyle = nuance(c, 0.9); g.fillRect(x - 8, 0, 16, 512);}
					for (const y of [70, 170, 270, 370]) pression(g, 168, y);
				} else {
					// col montant fermé, patte de boutonnage centrale à pressions
					g.fillStyle = nuance(c, 0.93); g.fillRect(236, 0, 40, 512);
					couture(g, 236, 0, 236, 512, c); couture(g, 276, 0, 276, 512, c);
					for (const y of [52, 150, 248, 346, 444]) pression(g, 256, y);
					g.fillStyle = nuance(c, 0.9); g.fillRect(150, 0, 212, 26);
				}
				// poches à rabat (bas des côtés)
				for (const x0 of [64, 336]) {
					g.fillStyle = nuance(c, 0.95); g.fillRect(x0, 330, 112, 112);
					g.fillStyle = nuance(c, 0.88); g.fillRect(x0 - 4, 322, 120, 34); couture(g, x0 - 4, 356, x0 + 116, 356, c);
					pression(g, x0 + 56, 340, 7);
				}
				// empiècement d'épaules (couture horizontale)
				couture(g, 0, 92, o.ouvert ? 178 : 236, 92, c); couture(g, o.ouvert ? 334 : 276, 92, 512, 92, c);
			} else {
				couture(g, 0, 110, 512, 110, c); couture(g, 256, 110, 256, 512, c);
			}
			// bas du torse continu avec la jupe du ciré (pas d'ourlet ici : l'ourlet blanc est en bas de la jupe)
		},
		cote: (g) => {fond(g, c, 256, 512, 1613); couture(g, 128, 0, 128, 512, c);},
		manche: (g) => {fond(g, c, 256, 396, 1615); couture(g, 128, 0, 128, 320, c); bande(g, 322, 74, 256, BLANC); g.fillStyle = nuance(BLANC, 0.9); g.fillRect(0, 322, 256, 5);},
		jambe: (g) => {
			fond(g, pant, 256, 512, 1617); tirets(g, 128, 0, 128, 330, nuance(pant, 1.35), 24);
			// botte de pluie : tige lisse, revers plus foncé, semelle crantée claire
			g.fillStyle = botte; g.fillRect(0, 312, 256, 200); g.fillStyle = nuance(botte, 0.86); g.fillRect(0, 312, 256, 22);
			g.fillStyle = nuance(botte, 1.08); g.fillRect(36, 350, 14, 120);
			g.fillStyle = BLANC; g.fillRect(0, 482, 256, 30); g.fillStyle = "#d8d6cc"; for (let x = 8; x < 256; x += 24) g.fillRect(x, 500, 12, 12);
		},
	};
	MODELES_JUPE[nom] = (g) => {
		fond(g, c, 1024, 512, 1619);
		g.fillStyle = BLANC; g.fillRect(0, 0, 1024, 46); g.fillStyle = nuance(BLANC, 0.9); g.fillRect(0, 46, 1024, 5);   // ourlet blanc (haut du canevas)
		// patte de devant (u 0,5) et coutures de côté
		if (!o.ouvert) {g.fillStyle = nuance(c, 0.93); g.fillRect(492, 51, 40, 461); couture(g, 492, 51, 492, 512, c); couture(g, 532, 51, 532, 512, c); pression(g, 512, 150);}
		else for (const x of [492, 532]) {g.fillStyle = nuance(c, 0.88); g.fillRect(x - 6, 51, 12, 461);}
		for (const x of [256, 768, 0, 1024]) couture(g, x, 51, x, 512, c);
	};
	return nom;
};

// ---------------------------------------------------------------- Nao : gilet vert sapin ouvert, t-shirt blanc, short beige, chaussettes hautes
const N = {gilet: "#1f5a44", cote: "#184a38", tee: "#f8f8f4", short: "#d6c39a", chaus: "#f4f4f0", rayure: "#1f2a4a", basket: "#2a3a66", semelle: "#eceae4"};
export const moNao = (peau: string) => modeleEte("moNao", peau, (p) => ({
	torse: (g, dos) => {
		fond(g, N.gilet, 512, 512, 1621);
		if (!dos) {
			// t-shirt blanc au milieu, encolure ronde (peau), pans du gilet à bord-côte et boutons
			g.fillStyle = N.tee; g.fillRect(168, 0, 176, 512);
			g.fillStyle = p; g.beginPath(); g.ellipse(256, 0, 70, 44, 0, 0, Math.PI); g.fill(); g.strokeStyle = nuance(N.tee, 0.88); g.lineWidth = 10; g.beginPath(); g.ellipse(256, 0, 72, 46, 0, 0, Math.PI); g.stroke();
			for (const x of [152, 344]) cotes(g, x - 16, 0, 32, 512, N.cote, 10);
			for (const y of [120, 220, 320, 420]) bouton(g, 128, y, "#d8c9a4", 10);
		}
		cotes(g, 0, 470, 512, 42, N.cote, 12);
		if (!dos) g.fillStyle = N.tee, g.fillRect(170, 470, 140, 42);
	},
	cote: (g) => {fond(g, N.gilet, 256, 512, 1623); cotes(g, 0, 470, 256, 42, N.cote, 12);},
	manche: (g) => {fond(g, N.gilet, 256, 396, 1625); cotes(g, 0, 338, 256, 58, N.cote, 10);},
	jambe: (g) => {
		peauNue(g, 0, 0, 256, 512, p, 1627);
		fond(g, N.short, 256, 196, 1629); g.fillStyle = nuance(N.short, 1.1); g.fillRect(0, 186, 256, 10); tirets(g, 128, 0, 128, 180, nuance(N.short, 0.82), 20);
		// chaussettes hautes blanches à deux rayures marine (du dessous du genou à la chaussure)
		g.fillStyle = N.chaus; g.fillRect(0, 286, 256, 150); for (let x = 0; x < 256; x += 12) {g.fillStyle = nuance(N.chaus, 0.94); g.fillRect(x, 286, 4, 150);}
		g.fillStyle = N.rayure; g.fillRect(0, 300, 256, 10); g.fillRect(0, 318, 256, 10);
		basket(g, 436, N.basket, N.semelle, "#e8e8ec");
	},
}));

// ---------------------------------------------------------------- mamie au linge : gilet lilas, chemisier, tablier, jupe
const MA = {gilet: "#b6a2cc", cote: "#a491bb", chem: "#f4eee2", tablier: "#e8eef4", fleur: "#c87a98", fleur2: "#7aa0c8", jupe: "#5a6a8a", chaus: "#4a3a34"};
const fleurettes = (g: G, x0: number, y0: number, w: number, h: number, seed: number) => {const r = alea(seed); for (let i = 0; i < w * h / 2600; i++) {const x = x0 + r() * w, y = y0 + r() * h; g.fillStyle = r() < 0.5 ? MA.fleur : MA.fleur2; for (let k = 0; k < 5; k++) {const a = k * 1.256; g.beginPath(); g.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.6, 0, 7); g.fill();} g.fillStyle = "#f2d468"; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();}};
MODELES_TENUE.moMamie = {
	torse: (g, dos) => {
		fond(g, MA.gilet, 512, 512, 1631);
		if (!dos) {
			poly(g, [[190, 0], [322, 0], [300, 160], [212, 160]], MA.chem);
			poly(g, [[190, 0], [236, 0], [256, 40], [226, 58]], nuance(MA.chem, 0.95)); poly(g, [[322, 0], [276, 0], [256, 40], [286, 58]], nuance(MA.chem, 0.95));
			for (const x of [196, 316]) cotes(g, x - 14, 0, 28, 512, MA.cote, 9);
			// bavette du tablier
			poly(g, [[176, 170], [336, 170], [350, 512], [162, 512]], MA.tablier); fleurettes(g, 170, 176, 176, 330, 1633);
			g.strokeStyle = nuance(MA.tablier, 0.85); g.lineWidth = 4; g.strokeRect(176, 170, 160, 342);
			g.fillStyle = MA.tablier; g.fillRect(0, 430, 512, 26);   // cordon du tablier à la taille
		} else {g.fillStyle = MA.tablier; g.fillRect(0, 430, 512, 26); poly(g, [[236, 430], [276, 430], [300, 500], [212, 500]], MA.tablier);}
	},
	cote: (g) => {fond(g, MA.gilet, 256, 512, 1635); g.fillStyle = MA.tablier; g.fillRect(0, 430, 256, 26);},
	manche: (g) => {fond(g, MA.gilet, 256, 396, 1637); cotes(g, 0, 330, 256, 66, MA.cote, 9);},
	jambe: (g) => {peauNue(g, 0, 0, 256, 512, "#e8c4a8", 1639); g.fillStyle = "#d4c2b4"; g.fillRect(0, 0, 256, 440); g.fillStyle = MA.chaus; g.fillRect(0, 440, 256, 72); g.fillStyle = nuance(MA.chaus, 1.3); g.fillRect(0, 444, 256, 6);},
};
MODELES_JUPE.moMamie = (g) => {
	fond(g, MA.jupe, 1024, 512, 1641); g.fillStyle = nuance(MA.jupe, 0.9); g.fillRect(0, 0, 1024, 20);
	// tablier devant (u 0,35-0,65) jusqu'à 70 px de l'ourlet
	g.fillStyle = MA.tablier; g.fillRect(360, 70, 304, 442); fleurettes(g, 360, 70, 304, 442, 1643); g.strokeStyle = nuance(MA.tablier, 0.85); g.lineWidth = 4; g.strokeRect(360, 70, 304, 442);
};

// ---------------------------------------------------------------- imperméable ceinturé (papa beige, passants à parapluie)
export const moImper = (c: string, o: {bas?: string; chaus?: string} = {}) => {
	const bas = o.bas ?? "#2a2e38", ch = o.chaus ?? "#2a221e", nom = `moImperFP-${c}-${bas}-${ch}`;
	if (MODELES_TENUE[nom]) return nom;
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 1651);
			if (!dos) {
				poly(g, [[200, 0], [312, 0], [256, 120]], "#ece8de");                                      // col de chemise
				poly(g, [[120, 0], [200, 0], [256, 120], [246, 220], [186, 150]], nuance(c, 1.07)); poly(g, [[392, 0], [312, 0], [256, 120], [266, 220], [326, 150]], nuance(c, 1.07));   // revers
				g.strokeStyle = nuance(c, 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(256, 120); g.lineTo(300, 512); g.stroke();
				for (const y of [250, 330]) {bouton(g, 216, y, nuance(c, 0.55), 9); bouton(g, 330, y, nuance(c, 0.55), 9);}
			}
			g.fillStyle = nuance(c, 0.86); g.fillRect(0, 404, 512, 36); g.fillStyle = "#3a2c22"; g.fillRect(236, 400, 40, 44); g.fillStyle = nuance(c, 0.86); g.fillRect(246, 410, 20, 24);
		},
		cote: (g) => {fond(g, c, 256, 512, 1653); g.fillStyle = nuance(c, 0.86); g.fillRect(0, 404, 256, 36);},
		manche: (g) => {fond(g, c, 256, 396, 1655); g.fillStyle = nuance(c, 0.86); g.fillRect(0, 330, 256, 22);},
		jambe: (g) => {fond(g, bas, 256, 512, 1657); g.fillStyle = ch; g.fillRect(0, 440, 256, 72); g.fillStyle = nuance(ch, 1.4); g.fillRect(0, 446, 256, 5);},
	};
	MODELES_JUPE[nom] = (g) => {fond(g, c, 1024, 512, 1659); g.fillStyle = nuance(c, 0.9); g.fillRect(0, 0, 1024, 16); g.strokeStyle = nuance(c, 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(560, 16); g.lineTo(560, 512); g.stroke();};
	return nom;
};

// ---------------------------------------------------------------- sauveteur : gilet orange à bandes, haut et pantalon marine, bottes noires
const SV = {gilet: "#f06a1a", bande: "#e8eef2", bandeB: "#aab4bc", haut: "#1e2a44", bottes: "#18181c"};
const bandesRefl = (g: G, w: number, ys: number[]) => {for (const y of ys) {g.fillStyle = SV.bande; g.fillRect(0, y, w, 26); g.fillStyle = SV.bandeB; g.fillRect(0, y + 11, w, 4);}};
MODELES_TENUE.moSauveteur = {
	torse: (g, dos) => {
		fond(g, SV.gilet, 512, 512, 1661);
		if (!dos) {
			g.fillStyle = SV.haut; g.beginPath(); g.moveTo(196, 0); g.lineTo(316, 0); g.lineTo(256, 110); g.closePath(); g.fill();   // col en V du gilet sur le haut marine
			g.fillStyle = nuance(SV.gilet, 0.86); g.fillRect(250, 100, 12, 412);
			for (const y of [150, 230, 310, 390]) {g.fillStyle = "#2a2a30"; g.fillRect(232, y, 48, 14);}   // boucles
		}
		bandesRefl(g, 512, [270, 430]);
	},
	cote: (g) => {fond(g, SV.gilet, 256, 512, 1663); bandesRefl(g, 256, [270, 430]);},
	manche: (g) => {fond(g, SV.haut, 256, 396, 1665); bande(g, 340, 56, 256, nuance(SV.haut, 0.85));},
	jambe: (g) => {fond(g, SV.haut, 256, 512, 1667); bandesRefl(g, 256, [300]); g.fillStyle = SV.bottes; g.fillRect(0, 380, 256, 132); g.fillStyle = "#34343c"; g.fillRect(0, 384, 256, 10);},
};

// ---------------------------------------------------------------- les mariés
MODELES_TENUE.moMariee = {
	torse: (g, dos) => {
		fond(g, "#fbfaf6", 512, 512, 1671);
		if (!dos) {g.fillStyle = "#f0d6c0"; g.beginPath(); g.ellipse(256, 0, 150, 70, 0, 0, Math.PI); g.fill();}
		const r = alea(1673); for (let i = 0; i < 120; i++) {g.fillStyle = "rgba(220,214,200,0.55)"; g.beginPath(); g.arc(r() * 512, 80 + r() * 380, 3 + r() * 3, 0, 7); g.fill();}   // dentelle
		g.fillStyle = "#efe8da"; g.fillRect(0, 440, 512, 30);   // ceinture satin
	},
	cote: (g) => {fond(g, "#fbfaf6", 256, 512, 1675); g.fillStyle = "#efe8da"; g.fillRect(0, 440, 256, 30);},
	manche: (g) => {peauNue(g, 0, 0, 256, 396, "#f0d6c0", 1677); fond(g, "#fbfaf6", 256, 70, 1679);},
	jambe: (g) => {fond(g, "#fbfaf6", 256, 512, 1681); g.fillStyle = "#f2efe6"; g.fillRect(0, 460, 256, 52);},
};
MODELES_JUPE.moMariee = (g) => {fond(g, "#fbfaf6", 1024, 512, 1683); g.fillStyle = "#efe9dc"; g.fillRect(0, 0, 1024, 24); const r = alea(1685); for (let i = 0; i < 200; i++) {g.fillStyle = "rgba(220,214,200,0.45)"; g.beginPath(); g.arc(r() * 1024, 40 + r() * 460, 3 + r() * 4, 0, 7); g.fill();}};
const BL = {costume: "#24417a", revers: "#2c4c8a", chemise: "#f6f6f4", noeud: "#14182a"};
MODELES_TENUE.moMarie = {
	torse: (g, dos) => {
		fond(g, BL.costume, 512, 512, 1691);
		if (!dos) {
			poly(g, [[200, 0], [312, 0], [292, 330], [256, 360], [220, 330]], BL.chemise);
			poly(g, [[228, 40], [256, 52], [284, 40], [284, 72], [256, 60], [228, 72]], BL.noeud);   // nœud papillon
			poly(g, [[110, 0], [200, 0], [240, 340], [170, 512], [86, 512]], BL.revers); poly(g, [[402, 0], [312, 0], [272, 340], [342, 512], [426, 512]], BL.revers);
			for (const y of [400, 460]) bouton(g, 256, y, "#1a2c54", 10);
			g.fillStyle = "#f4f2ea"; g.beginPath(); g.arc(380, 120, 14, 0, 7); g.fill(); g.fillStyle = "#e8b0c0"; g.beginPath(); g.arc(380, 120, 7, 0, 7); g.fill();   // boutonnière
		}
	},
	cote: (g) => {fond(g, BL.costume, 256, 512, 1693);},
	manche: (g) => {fond(g, BL.costume, 256, 396, 1695); bande(g, 346, 50, 256, BL.chemise);},
	jambe: (g) => {fond(g, BL.costume, 256, 512, 1697); g.fillStyle = "#121216"; g.fillRect(0, 430, 256, 82); g.fillStyle = "#2c2c34"; g.fillRect(0, 436, 256, 8);},
};
