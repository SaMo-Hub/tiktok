// Tenues de « Costard blanc » épisode 1 (cb01, « On m'a payé un million… », 21/12/2026), habit `{type: "mesure", modele}` : AUCUNE pièce
// 3D, tout est peint sur le corps t4 habituel (règle de Sacha du 20/12/2026), avec l'ombrage peint propre à ce style (exception validée
// pour le costume de Dorian, `TenuesToro.ts` v2) : côtés ombrés, haut des épaules clair, plis doux, reflets de satin ou de velours.
// Repères (comme Tenues4) : torse 512 × 512 (haut = épaules ; face avant, x petit = droite du personnage), côté 256 × 512, manche 256 × 512
// (main peinte par Tenues4 sous y 396), jambe 256 × 512 (même toile sur les quatre faces, pied en bas).
// Les toiles de jambe et de torse ne reçoivent pas la peau : les modèles qui montrent la peau ailleurs qu'aux bras sont propres à une
// peau (Romy, Inès) ; les figurants ont des encolures montantes et des collants (une toile par style, quelle que soit la peau : mémoire).
//  - `romyFete`  : robe courte de satin rose poudré à larges bretelles, encolure en cœur, ceinture de ruban champagne nouée, jupe froncée
//                  au-dessus du genou doublée d'un tulle plus pâle, bras nus, ballerines champagne à bride (bracelet de perles : 3D, `BraceletPerles`).
//  - `inesChic`  : robe-blazer croisée de velours bordeaux, revers châle de satin noir, boutons dorés, ceinture fine à boucle d'or, top noir
//                  et fine chaîne d'or à médaille dans le V, bracelet d'or au poignet, collants noirs opaques, mocassins vernis à mors doré.
//  - `cbfig-<style>` : figurants lycéens en tenue de soirée simple (`STYLES_FIG_CB`), voir `TroupeCostard.ts` (`figurantFete`).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const OMBRE = "rgba(60,40,70,", LUM = "rgba(255,255,255,";
const chemin = (g: G, pts: [number, number][]) => {g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();};
const poly = (g: G, pts: [number, number][], c: string | CanvasGradient) => {g.fillStyle = c; chemin(g, pts); g.fill();};
const trait = (g: G, pts: [number, number][], c: string, ep: number, ferme = false) => {g.strokeStyle = c; g.lineWidth = ep; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (ferme) g.closePath(); g.stroke();};
/** Dégradé linéaire d'ombre ou de lumière sur un rectangle. */
const voile = (g: G, x0: number, y0: number, x1: number, y1: number, rect: [number, number, number, number], c: string, a: number) => {
	const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `${c}${a})`); d.addColorStop(1, `${c}0)`);
	g.fillStyle = d; g.fillRect(...rect);
};
/** Pli de tissu : creux ombré doux et bord clair juste au-dessus. */
const pli = (g: G, pts: [number, number][], ep = 5, a = 0.2) => {
	g.save(); g.lineCap = "round"; g.lineJoin = "round";
	g.filter = "blur(5px)"; trait(g, pts, `${OMBRE}${a})`, ep * 2.2);
	g.filter = "blur(3px)"; trait(g, pts.map(([x, y]) => [x - ep * 0.9, y] as [number, number]), `${LUM}${a * 2})`, ep * 0.8);
	g.restore();
};
/** Modelé commun d'une face de torse ou de côté : bords ombrés, haut plus clair, bas un peu plus sombre. */
const modele = (g: G, w: number, h: number, k = 1) => {
	voile(g, 0, 0, w * 0.18, 0, [0, 0, w * 0.18, h], OMBRE, 0.22 * k); voile(g, w, 0, w * 0.82, 0, [w * 0.82, 0, w * 0.18, h], OMBRE, 0.22 * k);
	voile(g, 0, 0, 0, h * 0.12, [0, 0, w, h * 0.12], LUM, 0.45 * k); voile(g, 0, h, 0, h * 0.8, [0, h * 0.8, w, h * 0.2], OMBRE, 0.1 * k);
};
/** Satin : reflets verticaux doux (bandes claires floues) et grain très fin. */
const satin = (g: G, x: number, y: number, w: number, h: number, base: string, seed: number, bandes = 3) => {
	g.fillStyle = base; g.fillRect(x, y, w, h);
	const r = alea(seed);
	g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.filter = "blur(10px)";
	for (let i = 0; i < bandes; i++) {const cx = x + (i + 0.3 + r() * 0.4) * (w / bandes); g.fillStyle = `${LUM}${0.1 + r() * 0.06})`; g.fillRect(cx - 14, y, 28, h);}
	g.restore();
	grain(g, x, y, w, h, Math.round(w * h / 90), r, 0.025, 2);
};
/** Velours : base, chatoiement en dégradé et duvet de petits points. */
const velours = (g: G, x: number, y: number, w: number, h: number, base: string, seed: number) => {
	g.fillStyle = base; g.fillRect(x, y, w, h);
	const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, "rgba(255,190,210,0.10)"); d.addColorStop(0.5, "rgba(0,0,0,0.08)"); d.addColorStop(1, "rgba(255,170,190,0.12)");
	g.fillStyle = d; g.fillRect(x, y, w, h);
	grain(g, x, y, w, h, Math.round(w * h / 30), alea(seed), 0.05, 1.5);
};
/** Bouton doré bombé (dégradé radial, reflet, cerne). */
const boutonOr = (g: G, x: number, y: number, r = 9) => {
	g.fillStyle = "rgba(30,10,10,0.4)"; g.beginPath(); g.arc(x + 1.5, y + 2.5, r + 1, 0, 7); g.fill();
	const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); d.addColorStop(0, "#fff3c2"); d.addColorStop(0.5, "#e8b84a"); d.addColorStop(1, "#7a5414");
	g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
	g.strokeStyle = "#6a4810"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.stroke();
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * 0.32, y - r * 0.36, r * 0.2, 0, 7); g.fill();
};
/** Bouton de chemise (petit disque cerné). */
const boutonChemise = (g: G, x: number, y: number, c: string, r = 6) => {g.fillStyle = nuance(c, 0.7); g.beginPath(); g.arc(x + 1, y + 1.5, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = nuance(c, 0.6); for (const [dx, dy] of [[-1.6, -1.6], [1.6, 1.6]]) {g.beginPath(); g.arc(x + dx, y + dy, 1, 0, 7); g.fill();}};
/** Chaîne d'or fine (petits maillons) le long d'une quadratique, avec une médaille ronde en bas si `medaille`. */
const chaineFine = (g: G, a: [number, number], c: [number, number], b: [number, number], medaille = false) => {
	const P = (t: number): [number, number] => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
	for (let i = 0; i <= 40; i++) {const [x, y] = P(i / 40); g.fillStyle = i % 2 ? "#f6d478" : "#b8862a"; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();}
	if (medaille) {const [x, y] = P(0.5); boutonOr(g, x, y + 9, 8);}
};
/** Escarpin ou ballerine, mocassin, bottine, basket, derby : bas d'une jambe (y0 = haut de la chaussure). */
const chaussure = (g: G, y0: number, type: "ballerine" | "mocassin" | "bottine" | "basket" | "derby" | "escarpin", c: string, accent = "#e8b84a") => {
	const d = g.createLinearGradient(0, y0, 0, 512); d.addColorStop(0, nuance(c, 1.15)); d.addColorStop(0.55, c); d.addColorStop(1, nuance(c, 0.55));
	g.fillStyle = d;
	if (type === "ballerine" || type === "escarpin") {
		// dessus échancré : le cou-de-pied reste visible au milieu (peau déjà peinte), bride à la cheville pour la ballerine
		g.beginPath(); g.moveTo(0, y0 + 26); g.quadraticCurveTo(128, y0 + (type === "escarpin" ? 50 : 40), 256, y0 + 26); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath(); g.fill();
		if (type === "ballerine") {g.fillStyle = nuance(c, 0.85); g.fillRect(0, y0 + 4, 256, 9); g.fillStyle = `${LUM}0.5)`; g.fillRect(0, y0 + 4, 256, 2);
			g.fillStyle = nuance(c, 0.8); g.beginPath(); g.ellipse(128, y0 + 52, 12, 7, 0, 0, 7); g.fill();}
		g.fillStyle = `${LUM}0.45)`; g.beginPath(); g.ellipse(96, y0 + 58, 30, 5, -0.1, 0, 7); g.fill();
	} else {
		g.fillRect(0, y0, 256, 512 - y0);
		if (type === "bottine") {g.fillStyle = nuance(c, 0.75); g.fillRect(122, y0, 12, 40); g.fillStyle = `${LUM}0.25)`; g.fillRect(0, y0 + 2, 256, 3);}
		if (type === "mocassin") {g.strokeStyle = nuance(c, 1.6); g.lineWidth = 2; g.beginPath(); g.moveTo(70, y0 + 30); g.quadraticCurveTo(128, y0 + 14, 186, y0 + 30); g.stroke();
			g.fillStyle = accent; g.fillRect(100, y0 + 24, 56, 7); g.fillStyle = "#fff3c2"; g.fillRect(100, y0 + 24, 56, 2);}
		if (type === "basket") {g.fillStyle = "#c9cbd0"; g.fillRect(0, 488, 256, 24); for (let k = 0; k < 3; k++) trait(g, [[100, y0 + 14 + k * 12], [156, y0 + 20 + k * 12]], "#d0d2d8", 3);}
		if (type === "derby") {for (let k = 0; k < 3; k++) trait(g, [[110, y0 + 14 + k * 10], [146, y0 + 14 + k * 10]], nuance(c, 1.8), 2);}
		g.fillStyle = `${LUM}0.35)`; g.beginPath(); g.ellipse(100, y0 + 36, 34, 6, -0.08, 0, 7); g.fill();
		if (type !== "basket") {g.fillStyle = nuance(c, 0.45); g.fillRect(0, 500, 256, 12);}
	}
};
/** Collants opaques (ou voilés sombres) : base, reflet clair au milieu, ombre aux bords. */
const collants = (g: G, y0: number, y1: number, c: string) => {
	g.fillStyle = c; g.fillRect(0, y0, 256, y1 - y0);
	g.save(); g.filter = "blur(8px)"; g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(96, y0, 40, y1 - y0); g.restore();
	voile(g, 0, 0, 50, 0, [0, y0, 50, y1 - y0], "rgba(0,0,0,", 0.3); voile(g, 256, 0, 206, 0, [206, y0, 50, y1 - y0], "rgba(0,0,0,", 0.3);
};
/** Peau de jambe nue (genou marqué, ombre douce sur les côtés). */
const jambeNue = (g: G, y0: number, y1: number, peau: string) => {
	g.fillStyle = peau; g.fillRect(0, y0, 256, y1 - y0);
	voile(g, 0, 0, 56, 0, [0, y0, 56, y1 - y0], "rgba(150,80,40,", 0.16); voile(g, 256, 0, 200, 0, [200, y0, 56, y1 - y0], "rgba(150,80,40,", 0.16);
	g.save(); g.filter = "blur(6px)"; g.strokeStyle = "rgba(170,90,50,0.16)"; g.lineWidth = 6; g.beginPath(); g.arc(128, 262, 22, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
};
/** Ourlet ondulé de jupe : remplit 0…y (y ± amplitude) de la couleur donnée. */
const jupeOndulee = (g: G, y: number, amp: number, n: number, c: string | CanvasGradient) => {
	g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, y);
	for (let i = n; i >= 0; i--) {const x = (i / n) * 256; g.lineTo(x, y + (i % 2 ? amp : -amp * 0.3));}
	g.closePath(); g.fill();
};

// ================================================================ Romy : robe de fête rose poudré
const RO = {peau: "#fde4b2", robe: "#f2c4cf", robeF: "#d896a6", tulle: "rgba(255,236,242,0.75)", ruban: "#f1dcb0", rubanF: "#b8955a", chaussure: "#e98aa8"}; // peau = PEAU_MIA ; ballerines rose vif (champagne se confondait avec la peau)
const corsage = (g: G, dos: boolean) => {
	// encolure : en cœur devant (deux arrondis qui plongent au milieu), droite au dos
	const yH = dos ? 128 : 116, pts: [number, number][] = [];
	if (dos) pts.push([0, yH], [512, yH]);
	else for (let i = 0; i <= 32; i++) {const x = (i / 32) * 512, u = Math.abs(x - 256) / 256; pts.push([x, yH + 26 * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (u < 0.08 ? u / 0.08 : 1) - (u < 0.08 ? 0 : 0) + (u < 0.06 ? 14 * (1 - u / 0.06) : 0)]);}
	pts.push([512, 512], [0, 512]);
	g.save(); chemin(g, pts); g.clip();
	satin(g, 0, 0, 512, 512, RO.robe, dos ? 2102 : 2101, 4);
	modele(g, 512, 512, 0.9);
	g.restore();
	// liseré de l'encolure (ombre portée sur la peau, puis bord roulé clair)
	g.save(); g.filter = "blur(4px)"; trait(g, pts.slice(0, -2).map(([x, y]) => [x, y + 4] as [number, number]), `${OMBRE}0.35)`, 6); g.restore();
	trait(g, pts.slice(0, -2), RO.robeF, 3); trait(g, pts.slice(0, -2).map(([x, y]) => [x, y + 5] as [number, number]), `${LUM}0.6)`, 2);
	// larges bretelles de l'épaule à l'encolure
	for (const x of [150, 362]) {
		const yb = dos ? yH : yH + 14;
		poly(g, [[x - 24, 0], [x + 24, 0], [x + 20, yb + 4], [x - 20, yb + 4]], RO.robe);
		voile(g, x - 24, 0, x + 24, 0, [x - 24, 0, 48, yb + 4], LUM, 0.35);
		trait(g, [[x - 24, 0], [x - 20, yb]], RO.robeF, 2.2); trait(g, [[x + 24, 0], [x + 20, yb]], RO.robeF, 2.2);
	}
	if (!dos) {
		// fronces en biais sur le corsage, coutures princesse
		for (const s of [-1, 1]) {pli(g, [[256 + s * 30, 150], [256 + s * 90, 200], [256 + s * 120, 270]], 4, 0.14); pli(g, [[256 + s * 60, 160], [256 + s * 130, 230]], 3, 0.12);}
		trait(g, [[170, 150], [178, 300]], "rgba(190,120,140,0.45)", 2); trait(g, [[342, 150], [334, 300]], "rgba(190,120,140,0.45)", 2);
	} else {
		// fermeture invisible au milieu du dos
		trait(g, [[256, yH + 4], [256, 300]], "rgba(190,120,140,0.6)", 2);
	}
};
const ceintureRuban = (g: G, w: number, noeud: number | null) => {
	g.fillStyle = "rgba(90,50,40,0.25)"; g.fillRect(0, 302, w, 30);
	const d = g.createLinearGradient(0, 296, 0, 322); d.addColorStop(0, "#fff4d8"); d.addColorStop(0.45, RO.ruban); d.addColorStop(1, RO.rubanF);
	g.fillStyle = d; g.fillRect(0, 296, w, 26);
	if (noeud !== null) {
		// nœud plat : deux boucles, deux pans qui tombent, nœud central
		const x = noeud, y = 309;
		g.save(); g.filter = "blur(3px)"; g.fillStyle = "rgba(90,50,40,0.35)"; g.beginPath(); g.ellipse(x - 28, y + 6, 30, 18, 0.25, 0, 7); g.ellipse(x + 28, y + 6, 30, 18, -0.25, 0, 7); g.fill(); g.restore();
		for (const s of [-1, 1]) {
			poly(g, [[x + s * 6, y + 6], [x + s * 22, y + 64], [x + s * 6, y + 56], [x - s * 4, y + 66]], RO.rubanF);
			const b = g.createRadialGradient(x + s * 26, y - 4, 2, x + s * 26, y, 30); b.addColorStop(0, "#fff6e0"); b.addColorStop(1, RO.rubanF);
			g.fillStyle = b; g.beginPath(); g.ellipse(x + s * 27, y, 28, 16, s * -0.25, 0, 7); g.fill();
			trait(g, [[x + s * 8, y], [x + s * 40, y - 4]], "rgba(150,110,60,0.6)", 2);
		}
		g.fillStyle = RO.ruban; g.beginPath(); g.ellipse(x, y, 10, 13, 0, 0, 7); g.fill(); trait(g, [[x - 4, y - 8], [x - 4, y + 8]], "rgba(150,110,60,0.6)", 1.5);
	}
};
const fronces = (g: G, x0: number, x1: number, y0: number, y1: number, pas = 30) => {
	// plis doux et peu nombreux (des plis serrés et contrastés se lisaient comme des rayures de pyjama)
	for (let x = x0 + pas * 0.6; x < x1; x += pas * 1.7) {pli(g, [[x, y0 + 10], [x + 6, y1]], 6, 0.08);}
};
MODELES_TENUE.romyFete = {
	torse: (g, dos) => {
		g.fillStyle = RO.peau; g.fillRect(0, 0, 512, 512);
		voile(g, 0, 0, 0, 70, [0, 0, 512, 70], "rgba(255,255,255,", 0.25);
		corsage(g, dos);
		ceintureRuban(g, 512, dos ? null : 300);
		fronces(g, 0, 512, 330, 512, 34);
	},
	cote: (g) => {
		g.fillStyle = RO.peau; g.fillRect(0, 0, 256, 512);
		g.save(); g.beginPath(); g.rect(0, 122, 256, 390); g.clip(); satin(g, 0, 0, 256, 512, RO.robe, 2103, 2); modele(g, 256, 512, 0.7); g.restore();
		trait(g, [[0, 122], [256, 122]], RO.robeF, 3);
		ceintureRuban(g, 256, null);
		fronces(g, 0, 256, 330, 512, 40);
	},
	manche: (g, peau) => {
		// bras nus : peau modelée (épaule claire, côtés ombrés)
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396);
		voile(g, 0, 0, 0, 60, [0, 0, 256, 60], "rgba(255,255,255,", 0.25);
		voile(g, 0, 0, 60, 0, [0, 0, 60, 396], "rgba(150,80,40,", 0.14); voile(g, 256, 0, 196, 0, [196, 0, 60, 396], "rgba(150,80,40,", 0.14);
	},
	jambe: (g) => {
		jambeNue(g, 0, 512, RO.peau);
		// jupe de satin froncée (au-dessus du genou), puis le tulle plus pâle qui dépasse en ourlet ondulé
		g.save(); jupeOndulee(g, 190, 10, 8, "#000"); g.clip(); satin(g, 0, 0, 256, 220, RO.robe, 2104, 2); g.restore();
		fronces(g, 0, 256, 0, 180, 32);
		voile(g, 0, 190, 0, 150, [0, 150, 256, 50], OMBRE, 0.12);
		g.save(); g.globalAlpha = 0.5; jupeOndulee(g, 212, 7, 14, RO.tulle); g.restore();
		g.save(); g.globalAlpha = 0.5; trait(g, Array.from({length: 15}, (_, i) => [(i / 14) * 256, 212 + (i % 2 ? 7 : -2)] as [number, number]), "#e8aebd", 2); g.restore();
		// ombre portée de la jupe sur la cuisse
		g.save(); g.filter = "blur(6px)"; g.fillStyle = "rgba(150,70,60,0.22)"; g.fillRect(0, 214, 256, 14); g.restore();
		chaussure(g, 440, "ballerine", RO.chaussure);
	},
};

// ================================================================ Inès : robe-blazer de velours bordeaux
const IN = {peau: "#765a46", velours: "#5a1424", veloursF: "#2e0810", satin: "#16101a", top: "#120e14", or: "#e8b84a", collant: "#18141a", soulier: "#120e12"}; // peau = PEAU_JADE
const VX = 224, VY = 236; // pointe du V (le pan gauche du personnage croise devant : pointe décalée vers sa droite)
MODELES_TENUE.inesChic = {
	torse: (g, dos) => {
		velours(g, 0, 0, 512, 512, IN.velours, dos ? 2202 : 2201);
		modele(g, 512, 512, 1.1);
		if (dos) {
			g.fillStyle = IN.satin; g.beginPath(); g.moveTo(170, 0); g.quadraticCurveTo(256, 34, 342, 0); g.fill(); // col châle au dos
			pli(g, [[256, 40], [256, 512]], 3, 0.18);
			g.fillStyle = "#0e0a0e"; g.fillRect(0, 336, 512, 20); g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(0, 337, 512, 3);
			return;
		}
		// V : peau en haut, top noir dessous, fine chaîne d'or à médaille
		poly(g, [[176, 0], [336, 0], [VX, VY]], IN.top);
		poly(g, [[214, 0], [298, 0], [256, 96]], IN.peau);
		voile(g, 0, 0, 0, 40, [214, 0, 84, 40], "rgba(30,15,10,", 0.35);
		g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(214, 2); g.lineTo(256, 92); g.lineTo(298, 2); g.stroke(); // bord du top
		chaineFine(g, [218, 4], [256, 106], [294, 4], true);
		// revers châle en satin noir (reflet), ombre portée sur le velours
		for (const s of [-1, 1]) {
			const pts: [number, number][] = s < 0 ? [[176, 0], [VX, VY], [VX - 30, VY - 10], [132, 60], [128, 0]] : [[336, 0], [VX, VY], [VX + 34, VY - 14], [384, 70], [388, 0]];
			g.save(); g.filter = "blur(6px)"; poly(g, pts.map(([x, y]) => [x + s * 6, y + 7] as [number, number]), "rgba(0,0,0,0.45)"); g.restore();
			const d = g.createLinearGradient(pts[0][0], 0, pts[3][0], 80); d.addColorStop(0, "#3a3040"); d.addColorStop(0.4, IN.satin); d.addColorStop(1, "#08060a");
			poly(g, pts, d);
			g.save(); g.filter = "blur(2px)"; trait(g, [[pts[0][0] + s * 10, 6], [VX + s * 14, VY - 26]], "rgba(255,255,255,0.32)", 3); g.restore();
		}
		// bord du pan croisé, boutons dorés 2 × 2, ceinture fine à boucle d'or, rabats de poches
		g.save(); g.filter = "blur(4px)"; trait(g, [[VX + 5, VY + 4], [VX + 2, 512]], "rgba(0,0,0,0.5)", 7); g.restore();
		trait(g, [[VX, VY], [VX - 3, 512]], "#2a0610", 2.6);
		for (const y of [270, 410]) for (const x of [252, 330]) boutonOr(g, x, y, 10);
		g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(0, 340, 512, 26);
		const c = g.createLinearGradient(0, 334, 0, 356); c.addColorStop(0, "#2a2428"); c.addColorStop(1, "#060406"); g.fillStyle = c; g.fillRect(0, 334, 512, 22);
		g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, 335, 512, 2);
		g.strokeStyle = IN.or; g.lineWidth = 4; g.strokeRect(278, 330, 34, 30); g.fillStyle = "#fff3c2"; g.fillRect(279, 331, 32, 2); trait(g, [[295, 334], [295, 356]], IN.or, 3);
		for (const s of [-1, 1]) {const x0 = 256 + s * 100, x1 = 256 + s * 196, pts: [number, number][] = [[x0, 436], [x1, 432], [x1, 456], [x0, 460]];
			g.save(); g.filter = "blur(4px)"; poly(g, pts.map(([x, y]) => [x, y + 6] as [number, number]), "rgba(0,0,0,0.4)"); g.restore();
			velours(g, Math.min(x0, x1), 432, Math.abs(x1 - x0), 28, IN.velours, 2209); trait(g, pts, IN.veloursF, 2.4, true);}
		pli(g, [[VX + 30, 290], [VX + 80, 310]], 4, 0.18); pli(g, [[VX + 20, 380], [VX + 70, 392]], 4, 0.18);
	},
	cote: (g) => {
		velours(g, 0, 0, 256, 512, IN.velours, 2203); modele(g, 256, 512, 1.1);
		g.fillStyle = "#0e0a0e"; g.fillRect(0, 336, 256, 20); g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(0, 337, 256, 3);
		pli(g, [[128, 20], [128, 512]], 3, 0.15);
	},
	manche: (g, peau) => {
		velours(g, 0, 0, 256, 360, IN.velours, 2204);
		voile(g, 0, 0, 0, 70, [0, 0, 256, 70], LUM, 0.22);
		voile(g, 0, 0, 60, 0, [0, 0, 60, 360], "rgba(0,0,0,", 0.25); voile(g, 256, 0, 196, 0, [196, 0, 60, 360], "rgba(0,0,0,", 0.25);
		pli(g, [[30, 178], [90, 196], [150, 190]], 6, 0.22); pli(g, [[110, 214], [170, 226], [230, 214]], 5, 0.2);
		// revers de manche en satin noir, deux boutons dorés, puis le poignet nu et son fin bracelet d'or
		g.fillStyle = IN.satin; g.fillRect(0, 322, 256, 38); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 324, 256, 3);
		boutonOr(g, 110, 341, 7); boutonOr(g, 146, 341, 7);
		g.fillStyle = peau; g.fillRect(0, 360, 256, 36);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 360, 256, 6);
		for (let x = 0; x < 256; x += 7) {g.fillStyle = (x / 7) % 2 ? "#f6d478" : "#b8862a"; g.beginPath(); g.arc(x + 3, 378, 3.4, 0, 7); g.fill();}
	},
	jambe: (g) => {
		collants(g, 0, 512, IN.collant);
		// bas de la robe-blazer (mi-cuisse), ombre portée sur la jambe
		g.save(); g.filter = "blur(6px)"; g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, 140, 256, 16); g.restore();
		velours(g, 0, 0, 256, 146, IN.velours, 2205); voile(g, 0, 0, 0, 146, [0, 0, 256, 146], "rgba(0,0,0,", 0.0);
		voile(g, 0, 0, 56, 0, [0, 0, 56, 146], "rgba(0,0,0,", 0.25); voile(g, 256, 0, 200, 0, [200, 0, 56, 146], "rgba(0,0,0,", 0.25);
		trait(g, [[0, 144], [256, 144]], IN.veloursF, 3);
		chaussure(g, 448, "mocassin", IN.soulier, IN.or);
	},
};

// ================================================================ figurants lycéens (tenues de soirée simples)
export type StyleFig = {nom: string; genre: "garcon" | "fille"; haut: "chemise" | "pull" | "blazer" | "robe" | "robeBretelles" | "topJupe" | "chemiseMotif";
	c1: string; c2?: string; bas: string; chaussure: "basket" | "mocassin" | "derby" | "bottine" | "escarpin"; cChaussure: string; longues?: boolean};
/** Styles de figurants (une toile par style, quelle que soit la peau). Garçons : chemise, pull sur chemise, blazer ouvert sur t-shirt ;
 *  filles : robes unies (manches longues ou bretelles, collants), top pailleté et jupe plissée. Couleurs franches mais pas criardes. */
export const STYLES_FIG_CB: StyleFig[] = [
	{nom: "g-chemise-blanche", genre: "garcon", haut: "chemise", c1: "#f4f4f6", bas: "#1c1d24", chaussure: "basket", cChaussure: "#f6f6f4"},
	{nom: "g-chemise-noire", genre: "garcon", haut: "chemise", c1: "#1a1a20", bas: "#c8b490", chaussure: "mocassin", cChaussure: "#3a2216"},
	{nom: "g-pull-marine", genre: "garcon", haut: "pull", c1: "#22305a", c2: "#f2f2f4", bas: "#8a8a8e", chaussure: "derby", cChaussure: "#2a1810"},
	{nom: "g-blazer-nuit", genre: "garcon", haut: "blazer", c1: "#1e2a48", c2: "#f6f6f6", bas: "#2c3448", chaussure: "basket", cChaussure: "#f6f6f4"},
	{nom: "g-chemise-ciel", genre: "garcon", haut: "chemise", c1: "#a8c8ec", bas: "#202a44", chaussure: "derby", cChaussure: "#1a1410"},
	{nom: "g-chemise-verte", genre: "garcon", haut: "chemiseMotif", c1: "#1f5a44", c2: "#e8dcb8", bas: "#16161c", chaussure: "mocassin", cChaussure: "#1a1012"},
	{nom: "g-blazer-bordeaux", genre: "garcon", haut: "blazer", c1: "#5a1e2a", c2: "#141418", bas: "#16161c", chaussure: "derby", cChaussure: "#121014"},
	{nom: "f-robe-noire", genre: "fille", haut: "robe", c1: "#18161c", bas: "#16141a", chaussure: "bottine", cChaussure: "#101012", longues: true},
	{nom: "f-robe-rouge", genre: "fille", haut: "robeBretelles", c1: "#a82a3c", bas: "#1e1a20", chaussure: "escarpin", cChaussure: "#1a1416"},
	{nom: "f-robe-emeraude", genre: "fille", haut: "robe", c1: "#0f6a52", bas: "#18161a", chaussure: "bottine", cChaussure: "#141012", longues: true},
	{nom: "f-top-argent", genre: "fille", haut: "topJupe", c1: "#c8ccd8", c2: "#18161c", bas: "#18161a", chaussure: "bottine", cChaussure: "#121012"},
	{nom: "f-robe-nuit", genre: "fille", haut: "robeBretelles", c1: "#24306e", bas: "#1a1820", chaussure: "escarpin", cChaussure: "#c8c0d8"},
	{nom: "f-robe-lilas", genre: "fille", haut: "robe", c1: "#a48ad8", bas: "#221e2a", chaussure: "escarpin", cChaussure: "#f2eef6", longues: false},
	{nom: "f-top-or", genre: "fille", haut: "topJupe", c1: "#e2c070", c2: "#2a1a28", bas: "#1a1418", chaussure: "escarpin", cChaussure: "#1a1416"},
];
const paillettes = (g: G, x: number, y: number, w: number, h: number, c: string, seed: number) => {
	g.fillStyle = c; g.fillRect(x, y, w, h);
	const r = alea(seed);
	for (let i = 0; i < w * h / 70; i++) {const px = x + r() * w, py = y + r() * h, k = r(); g.fillStyle = k > 0.85 ? "rgba(255,255,255,0.9)" : k > 0.5 ? `${LUM}0.35)` : "rgba(0,0,0,0.22)"; g.beginPath(); g.arc(px, py, 2.2 + r() * 1.6, 0, 7); g.fill();}
};
const tissu = (g: G, x: number, y: number, w: number, h: number, s: StyleFig, seed: number) => {
	if (s.haut === "topJupe") paillettes(g, x, y, w, h, s.c1, seed);
	else if (s.haut === "robeBretelles" || s.haut === "robe") satin(g, x, y, w, h, s.c1, seed, 3);
	else {g.fillStyle = s.c1; g.fillRect(x, y, w, h); trame(g, x, y, w, h, 4, 0.03); grain(g, x, y, w, h, Math.round(w * h / 80), alea(seed), 0.03, 2);}
	if (s.haut === "chemiseMotif") {const r = alea(seed + 1); g.fillStyle = s.c2 ?? "#ffffff"; for (let i = 0; i < w * h / 900; i++) {const px = x + r() * w, py = y + r() * h; g.beginPath(); g.ellipse(px, py, 5, 3, r() * 3, 0, 7); g.fill();}}
};
/** Ceinture de pantalon au bas du torse (garçons) et pantalon peint sous elle. */
const tailleGarcon = (g: G, w: number, s: StyleFig) => {
	g.fillStyle = s.bas; g.fillRect(0, 452, w, 60); trame(g, 0, 452, w, 60, 4, 0.04);
	g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 446, w, 8);
	g.fillStyle = "#1a1410"; g.fillRect(0, 452, w, 16); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, 453, w, 2);
	if (w === 512) {g.fillStyle = "#b8b4a8"; g.fillRect(244, 450, 26, 20); g.fillStyle = "#1a1410"; g.fillRect(250, 455, 14, 10);}
};
const enregistrerFig = (s: StyleFig) => {
	const fille = s.genre === "fille", jupeY = s.haut === "topJupe" ? 300 : 316;
	MODELES_TENUE[`cbfig-${s.nom}`] = {
		torse: (g, dos) => {
			const seed = 2300 + s.nom.length * 7 + (dos ? 1 : 0);
			tissu(g, 0, 0, 512, 512, s, seed);
			if (s.haut === "blazer") {
				// t-shirt clair au milieu, pans du blazer ouverts, revers, un bouton
				if (!dos) {
					g.fillStyle = s.c2 ?? "#f6f6f6"; g.fillRect(186, 0, 140, 452); trame(g, 186, 0, 140, 452, 4, 0.02);
					g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(256, 0, 46, 22, 0, 0, Math.PI); g.fill(); // encolure du t-shirt
					for (const sg of [-1, 1]) {const x0 = 256 + sg * 70;
						g.save(); g.filter = "blur(5px)"; poly(g, [[x0, 0], [x0 - sg * 4, 452], [x0 + sg * 14, 452], [x0 + sg * 18, 0]], "rgba(0,0,0,0.4)"); g.restore();
						poly(g, [[x0, 0], [256 + sg * 66, 250], [256 + sg * 100, 110], [256 + sg * 120, 0]], nuance(s.c1, 0.8));
						trait(g, [[x0, 0], [256 + sg * 66, 250]], nuance(s.c1, 0.55), 2.4);
						trait(g, [[256 + sg * 66, 250], [256 + sg * 68, 452]], nuance(s.c1, 0.55), 2.4);}
					boutonChemise(g, 330, 320, nuance(s.c1, 0.6), 8);
					for (const sg of [-1, 1]) trait(g, [[256 + sg * 100, 400], [256 + sg * 180, 398]], nuance(s.c1, 0.6), 2.4);
				}
			} else if (s.haut === "pull") {
				// col de chemise qui dépasse de l'encolure ronde, côtes au bas
				if (!dos) {
					g.fillStyle = nuance(s.c1, 0.75); g.beginPath(); g.ellipse(256, 0, 70, 34, 0, 0, Math.PI); g.fill();
					g.fillStyle = s.c2 ?? "#f2f2f4"; g.beginPath(); g.ellipse(256, 0, 58, 26, 0, 0, Math.PI); g.fill();
					for (const sg of [-1, 1]) poly(g, [[256, 18], [256 + sg * 52, 4], [256 + sg * 40, 46]], s.c2 ?? "#f2f2f4");
					trait(g, [[256, 18], [256, 30]], "#b8b8c0", 2);
				}
				for (let x = 0; x < 512; x += 8) {g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(x, 412, 3, 40);}
				g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, 410, 512, 4);
			} else if (s.haut === "chemise" || s.haut === "chemiseMotif") {
				if (!dos) {
					for (const sg of [-1, 1]) {const pts: [number, number][] = [[256, 30], [256 + sg * 62, 0], [256 + sg * 84, 8], [256 + sg * 48, 62]];
						g.save(); g.filter = "blur(4px)"; poly(g, pts.map(([x, y]) => [x + sg * 3, y + 5] as [number, number]), "rgba(0,0,0,0.3)"); g.restore();
						poly(g, pts, s.c1); trait(g, pts, nuance(s.c1, 0.7), 2, true);}
					trait(g, [[256, 30], [256, 452]], nuance(s.c1, 0.75), 2.2); trait(g, [[270, 30], [270, 452]], nuance(s.c1, 0.85), 1.4);
					for (let y = 80; y < 450; y += 64) boutonChemise(g, 263, y, nuance(s.c1, 1.05));
					trait(g, [[310, 140], [380, 140], [380, 210], [310, 210]], nuance(s.c1, 0.78), 2, true);
				} else trait(g, [[120, 60], [392, 60]], nuance(s.c1, 0.8), 2);
				for (const x of [180, 340]) pli(g, [[x, 300], [x + 20, 440]], 4, 0.12);
			} else {
				// robes et top : encolure ronde montante cernée ; bretelles = bretelles plus foncées et bras nus
				if (!dos) {g.strokeStyle = nuance(s.c1, 0.65); g.lineWidth = 3; g.beginPath(); g.ellipse(256, 0, 74, 34, 0, 0, Math.PI); g.stroke();}
				if (s.haut === "robeBretelles") for (const x of [150, 362]) {g.fillStyle = nuance(s.c1, 0.75); g.fillRect(x - 10, 0, 20, 40);}
				// taille marquée, jupe froncée
				g.fillStyle = nuance(s.haut === "topJupe" ? (s.c2 ?? "#18161c") : s.c1, 0.7); g.fillRect(0, jupeY - 6, 512, 12);
				if (s.haut === "topJupe") {g.fillStyle = s.c2 ?? "#18161c"; g.fillRect(0, jupeY + 6, 512, 512 - jupeY - 6); for (let x = 10; x < 512; x += 26) trait(g, [[x, jupeY + 10], [x + 4, 512]], "rgba(255,255,255,0.12)", 3);}
				else fronces(g, 0, 512, jupeY + 8, 512, 40);
			}
			modele(g, 512, 512, 1);
			if (!fille) tailleGarcon(g, 512, s);
		},
		cote: (g) => {
			tissu(g, 0, 0, 256, 512, s, 2350 + s.nom.length);
			if (s.haut === "blazer") {g.fillStyle = nuance(s.c1, 0.8); g.fillRect(0, 0, 256, 452);}
			if (fille) {g.fillStyle = nuance(s.haut === "topJupe" ? (s.c2 ?? "#18161c") : s.c1, 0.7); g.fillRect(0, jupeY - 6, 256, 12); if (s.haut === "topJupe") {g.fillStyle = s.c2 ?? "#18161c"; g.fillRect(0, jupeY + 6, 256, 512);}}
			modele(g, 256, 512, 0.8);
			if (!fille) tailleGarcon(g, 256, s);
		},
		manche: (g, peau) => {
			const nue = s.haut === "robeBretelles" || (s.haut === "robe" && s.longues === false) || s.haut === "topJupe" && false;
			if (nue) {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); voile(g, 0, 0, 60, 0, [0, 0, 60, 396], "rgba(120,60,30,", 0.14); voile(g, 256, 0, 196, 0, [196, 0, 60, 396], "rgba(120,60,30,", 0.14); return;}
			const c = s.haut === "blazer" ? nuance(s.c1, 0.8) : s.c1;
			tissu(g, 0, 0, 256, 396, {...s, c1: c}, 2380 + s.nom.length);
			voile(g, 0, 0, 0, 60, [0, 0, 256, 60], LUM, 0.3); voile(g, 0, 0, 56, 0, [0, 0, 56, 396], OMBRE, 0.2); voile(g, 256, 0, 200, 0, [200, 0, 56, 396], OMBRE, 0.2);
			pli(g, [[40, 190], [120, 204], [200, 194]], 5, 0.18);
			if (s.haut === "pull") {for (let x = 0; x < 256; x += 8) {g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(x, 356, 3, 40);}}
			if (s.haut === "blazer") {g.fillStyle = s.c2 ?? "#f6f6f6"; g.fillRect(0, 378, 256, 18);}
			if (s.haut === "chemise" || s.haut === "chemiseMotif") {trait(g, [[0, 356], [256, 356]], nuance(s.c1, 0.7), 2); boutonChemise(g, 128, 374, nuance(s.c1, 1.05), 5);}
		},
		jambe: (g) => {
			if (fille) {
				collants(g, 0, 512, s.bas);
				const c = s.haut === "topJupe" ? (s.c2 ?? "#18161c") : s.c1;
				g.save(); g.filter = "blur(6px)"; g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(0, 170, 256, 16); g.restore();
				g.save(); jupeOndulee(g, 176, 4, 10, "#000"); g.clip();
				if (s.haut === "topJupe") {g.fillStyle = c; g.fillRect(0, 0, 256, 190); for (let x = 6; x < 256; x += 22) trait(g, [[x, 0], [x + 3, 180]], "rgba(255,255,255,0.12)", 3);}
				else {satin(g, 0, 0, 256, 190, c, 2390 + s.nom.length, 2); fronces(g, 0, 256, 0, 170, 36);}
				g.restore();
				chaussure(g, 446, s.chaussure, s.cChaussure);
			} else {
				g.fillStyle = s.bas; g.fillRect(0, 0, 256, 512); trame(g, 0, 0, 256, 512, 4, 0.04); grain(g, 0, 0, 256, 512, 1400, alea(2400 + s.nom.length), 0.04, 2);
				voile(g, 0, 0, 56, 0, [0, 0, 56, 512], OMBRE, 0.2); voile(g, 256, 0, 200, 0, [200, 0, 56, 512], OMBRE, 0.2);
				pli(g, [[128, 20], [126, 430]], 3, 0.12); pli(g, [[50, 240], [128, 252], [206, 242]], 5, 0.16); pli(g, [[40, 424], [128, 432], [216, 424]], 4, 0.16);
				chaussure(g, 444, s.chaussure, s.cChaussure);
			}
		},
	};
};
for (const s of STYLES_FIG_CB) enregistrerFig(s);
