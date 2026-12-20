// Tenue de Toro (« style Toro », nouvelle chaîne inspirée de @Toromation, 20/12/2026), habit `{type: "mesure", modele: "toro"}` :
// AUCUNE pièce 3D, tout est peint sur le corps t4 habituel (torse, côtés, manches, jambes) et enregistré dans `MODELES_TENUE`
// (Tenues4) à l'import. Repères : torse 512 × 512 (haut = épaules ; face avant, x petit = droite du personnage), côté 256 × 512,
// manche 256 × 512 (main peinte par Tenues4 sous y 396), jambe 256 × 512 (même toile sur les quatre faces, pied en bas). Les toiles
// sont à ×2 (1024 px), le contexte est mis à l'échelle par Tenues4.
// Allure relevée sur `essais/style-toro/ref/costume/` : veste de costume blanche croisée, larges revers à pointe, V profond sur chemise
// noire au col pointu ouvert, 4 boutons (2 × 2), rabats de poches, chaîne d'or à grosses perles SANS pendentif, pin's étoile doré sur le
// revers gauche du personnage, poignets de chemise noirs, pantalon blanc à pli, souliers noirs vernis ; dos : couture centrale.
// v2 (20/12/2026, retour de Sacha « c'est pas de la même qualité ») : peint comme un vrai habit Roblox de qualité. **Exception à la règle
// t4 « pas d'ombre peinte » pour ce style** : ombrage doux peint (sous les revers et le col, côtés du torse, plis aux coudes et aux
// genoux, haut des épaules plus clair), sergé à chevrons blanc sur blanc visible de près, revers en relief peint, chaîne d'or brillante.
// Une seule teinte de blanc. Exclus (signature de Toromation) : croix, rayures, pochette.
import {G, alea, grain} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const T = {blanc: "#f8f9fb", trait: "#aeb3bd", chemise: "#121216", chemiseR: "#2e2e38", boutonT: "#a9aeb8",
	or: "#e8b84a", orF: "#7a5414", orC: "#fff3c2", cuir: "#111114", cuirR: "#6a6e7a", peau: "#ffe9bc"}; // peau = PEAU_TORO
const OMBRE = "rgba(70,74,96,", LUM = "rgba(255,255,255,";

/** Sergé à chevrons blanc sur blanc : bandes verticales de 14 px aux diagonales alternées, fines et serrées. */
const chevrons = (g: G, w: number, h: number, a = 0.17) => {
	g.save(); g.lineWidth = 1.1;
	for (let x = 0, k = 0; x < w; x += 14, k++) {
		g.strokeStyle = `${OMBRE}${a})`; g.beginPath();
		for (let y = -14; y < h + 14; y += 5) {const s = k % 2 ? 1 : -1; g.moveTo(x, y); g.lineTo(x + 14, y + s * 7);}
		g.stroke();
		g.strokeStyle = `${OMBRE}${a * 0.6})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
	}
	g.restore();
};
const fond = (g: G, w: number, h: number, seed: number) => {
	g.fillStyle = T.blanc; g.fillRect(0, 0, w, h); chevrons(g, w, h);
	grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.03, 2);
};
/** Dégradé linéaire d'ombre ou de lumière sur un rectangle. */
const voile = (g: G, x0: number, y0: number, x1: number, y1: number, rect: [number, number, number, number], c: string, a: number) => {
	const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `${c}${a})`); d.addColorStop(1, `${c}0)`);
	g.fillStyle = d; g.fillRect(...rect);
};
const chemin = (g: G, pts: [number, number][]) => {g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();};
const poly = (g: G, pts: [number, number][], c: string | CanvasGradient) => {g.fillStyle = c; chemin(g, pts); g.fill();};
const trait = (g: G, pts: [number, number][], c: string, ep: number, ferme = false) => {g.strokeStyle = c; g.lineWidth = ep; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (ferme) g.closePath(); g.stroke();};
/** Bouton blanc bombé : ombre portée, dégradé, cerne gris, quatre trous. */
const bouton = (g: G, x: number, y: number, r = 10) => {
	g.fillStyle = `${OMBRE}0.28)`; g.beginPath(); g.arc(x + 1.5, y + 2.5, r + 1, 0, 7); g.fill();
	const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); d.addColorStop(0, "#ffffff"); d.addColorStop(1, "#dfe2e8");
	g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
	g.strokeStyle = T.boutonT; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
	g.fillStyle = "#8d929c"; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {g.beginPath(); g.arc(x + dx * r * 0.28, y + dy * r * 0.28, r * 0.13, 0, 7); g.fill();}
};
/** Étoile dorée à 5 branches (pin's) en relief : facettes claires et sombres, cerne, éclat. */
const etoile = (g: G, x: number, y: number, r: number) => {
	const pts: [number, number][] = [];
	for (let k = 0; k < 10; k++) {const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);}
	g.fillStyle = `${OMBRE}0.35)`; chemin(g, pts.map(([a, b]) => [a + 2, b + 3] as [number, number])); g.fill();
	poly(g, pts, T.or);
	for (let k = 0; k < 10; k += 2) {const a = pts[k], b = pts[(k + 1) % 10], c = pts[(k + 9) % 10]; poly(g, [[x, y], a, b], "#f7d27a"); poly(g, [[x, y], c, a], "#b98a2a");}
	trait(g, pts, T.orF, 1.8, true);
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * 0.2, y - r * 0.3, r * 0.14, 0, 7); g.fill();
};
/** Chaîne d'or à grosses perles brillantes (dégradé radial, reflet blanc, petite ombre) le long d'une quadratique. */
const chaine = (g: G, a: [number, number], c: [number, number], b: [number, number], r = 5.2) => {
	const P = (t: number): [number, number] => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
	let L = 0, q = P(0); for (let i = 1; i <= 200; i++) {const p = P(i / 200); L += Math.hypot(p[0] - q[0], p[1] - q[1]); q = p;}
	const n = Math.round(L / (r * 2.05));
	for (let i = 0; i <= n; i++) {const [x, y] = P(i / n); g.fillStyle = "rgba(40,28,8,0.45)"; g.beginPath(); g.arc(x + 1, y + 2, r, 0, 7); g.fill();}
	for (let i = 0; i <= n; i++) {
		const [x, y] = P(i / n), d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
		d.addColorStop(0, T.orC); d.addColorStop(0.45, T.or); d.addColorStop(1, T.orF);
		g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
		g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, 7); g.fill();
	}
};
/** Pli de tissu : un creux ombré doux et un bord clair juste au-dessus. */
const pli = (g: G, pts: [number, number][], ep = 5) => {
	g.save(); g.lineCap = "round"; g.lineJoin = "round";
	g.filter = "blur(5px)"; trait(g, pts, `${OMBRE}0.2)`, ep * 2.2);
	g.filter = "blur(3px)"; trait(g, pts.map(([x, y]) => [x, y - ep * 1.1] as [number, number]), `${LUM}0.55)`, ep * 0.9);
	g.restore();
};

// V de la veste (croisée : le pan gauche du personnage passe devant, la pointe du V est décalée vers sa droite)
const VX = 200, VY = 238;
const revers = (s: number) => {
	const P0: [number, number] = [256 + s * 70, 0], P2: [number, number] = [256 + s * 152, 134], P3: [number, number] = [256 + s * 188, 78],
		P4: [number, number] = [256 + s * 146, 102], P5: [number, number] = [256 + s * 136, 0];
	return {P0, P2, P3, P4, P5, pts: [P0, [VX, VY], P2, P3, P4, P5] as [number, number][]};
};
MODELES_TENUE.toro = {
	torse: (g, dos) => {
		fond(g, 512, 512, dos ? 1402 : 1401);
		// modelé du torse : côtés plus sombres, haut des épaules plus clair, bas un peu plus sombre
		voile(g, 0, 0, 90, 0, [0, 0, 90, 512], OMBRE, 0.2); voile(g, 512, 0, 422, 0, [422, 0, 90, 512], OMBRE, 0.2);
		voile(g, 0, 0, 0, 60, [0, 0, 512, 60], LUM, 0.7); voile(g, 0, 512, 0, 420, [0, 420, 512, 92], OMBRE, 0.1);
		if (dos) {
			// col de la veste derrière la nuque (ombre sous le col), col de chemise, couture centrale, omoplates à peine marquées
			voile(g, 0, 0, 0, 40, [140, 0, 232, 40], OMBRE, 0.25);
			poly(g, [[200, 0], [312, 0], [304, 14], [208, 14]], T.chemise);
			trait(g, [[168, 26], [256, 34], [344, 26]], T.trait, 3);
			pli(g, [[256, 40], [256, 512]], 4);
			pli(g, [[120, 120], [170, 150], [190, 220]], 6); pli(g, [[392, 120], [342, 150], [322, 220]], 6);
			return;
		}
		// chemise noire dans le V, col ouvert (petit V de peau), reflet satiné sur la chemise
		poly(g, [[186, 0], [326, 0], [VX, VY]], T.chemise);
		voile(g, 256, 0, 230, 160, [186, 0, 140, 240], "rgba(90,90,110,", 0.35);
		poly(g, [[232, 0], [280, 0], [256, 44]], T.peau);
		voile(g, 0, 0, 0, 40, [232, 0, 48, 44], "rgba(150,90,40,", 0.35);
		// revers : ombre portée douce sur la veste, puis le revers en relief (plus clair au bord roulé, ombré vers l'extérieur)
		for (const s of [-1, 1]) {
			const R = revers(s);
			g.save(); g.filter = "blur(7px)"; poly(g, R.pts.map(([x, y]) => [x + s * 6, y + 8] as [number, number]), `${OMBRE}0.35)`); g.restore();
			const d = g.createLinearGradient(R.P0[0], 60, R.P3[0], 90); d.addColorStop(0, "#ffffff"); d.addColorStop(0.55, "#f4f5f8"); d.addColorStop(1, "#e2e4ea");
			poly(g, R.pts, d);
			g.save(); chemin(g, R.pts); g.clip(); chevrons(g, 512, 512, 0.1);
			// bord roulé du revers : liseré clair, creux sombre le long de l'ouverture
			g.filter = "blur(3px)"; trait(g, [R.P0, [VX, VY]], `${OMBRE}0.3)`, 10); g.restore();
			trait(g, [[VX, VY], R.P2, R.P3, R.P4, R.P5], T.trait, 3);
			trait(g, [R.P4, [256 + s * 106, 80]], T.trait, 2.6);
			trait(g, [R.P0, [VX, VY]], T.trait, 2.6);
			trait(g, [[R.P2[0] - s * 4, R.P2[1] - 4], [R.P3[0] - s * 4, R.P3[1] + 2]], `${LUM}0.9)`, 2);
		}
		// pointes du col de chemise rabattues sur les revers, avec leur ombre
		for (const s of [-1, 1]) {
			const pts: [number, number][] = [[256 + s * 26, 0], [256 + s * 98, 0], [256 + s * 116, 76], [256 + s * 54, 40]];
			g.save(); g.filter = "blur(5px)"; poly(g, pts.map(([x, y]) => [x + s * 3, y + 6] as [number, number]), `${OMBRE}0.45)`); g.restore();
			poly(g, pts, T.chemise); trait(g, pts, T.chemiseR, 2, true);
			trait(g, [[256 + s * 40, 6], [256 + s * 100, 60]], "rgba(120,120,140,0.5)", 2);
		}
		// ombre de la tête et du cou en haut du V
		voile(g, 0, 0, 0, 30, [150, 0, 212, 30], OMBRE, 0.3);
		// chaîne d'or à grosses perles, sans pendentif
		chaine(g, [256 - 50, 2], [VX + 22, 236], [256 + 50, 2]);
		etoile(g, 338, 152, 16);
		// bord du pan croisé (ombre sous le pan), 4 boutons, poche de poitrine, rabats des poches basses (ombre sous le rabat)
		g.save(); g.filter = "blur(4px)"; trait(g, [[VX + 5, VY + 4], [VX + 2, 512]], `${OMBRE}0.3)`, 7); g.restore();
		trait(g, [[VX, VY], [VX - 3, 380], [VX - 4, 512]], T.trait, 2.6);
		for (const y of [292, 372]) for (const x of [228, 302]) bouton(g, x, y);
		g.save(); g.filter = "blur(2px)"; trait(g, [[302, 209], [392, 203]], `${OMBRE}0.35)`, 5); g.restore(); trait(g, [[302, 206], [392, 200]], T.trait, 2.6);
		for (const s of [-1, 1]) {
			const x0 = 256 + s * 96, x1 = 256 + s * 198, pts: [number, number][] = [[x0, 414], [x1, 410], [x1, 436], [x0, 440]];
			g.save(); g.filter = "blur(4px)"; poly(g, pts.map(([x, y]) => [x, y + 6] as [number, number]), `${OMBRE}0.35)`); g.restore();
			poly(g, pts, T.blanc); trait(g, pts, T.trait, 2.6, true);
			trait(g, [[x0, 416], [x1, 412]], `${LUM}0.9)`, 2);
		}
		// plis de tension aux boutons (le croisé tire vers sa gauche)
		pli(g, [[250, 300], [290, 320], [330, 330]], 4); pli(g, [[244, 380], [280, 392], [312, 396]], 4);
	},
	cote: (g) => {
		fond(g, 256, 512, 1403);
		voile(g, 0, 0, 0, 50, [0, 0, 256, 50], LUM, 0.6); voile(g, 0, 0, 70, 0, [0, 0, 70, 512], OMBRE, 0.16); voile(g, 256, 0, 186, 0, [186, 0, 70, 512], OMBRE, 0.16);
		pli(g, [[128, 20], [128, 512]], 4);
	},
	manche: (g) => {
		fond(g, 256, 396, 1404);
		// épaule plus claire, côtés ombrés, plis au coude (milieu de la manche), couture
		voile(g, 0, 0, 0, 70, [0, 0, 256, 70], LUM, 0.75);
		voile(g, 0, 0, 60, 0, [0, 0, 60, 396], OMBRE, 0.18); voile(g, 256, 0, 196, 0, [196, 0, 60, 396], OMBRE, 0.18);
		pli(g, [[30, 178], [90, 196], [150, 190]], 6); pli(g, [[110, 214], [170, 226], [230, 214]], 5); pli(g, [[40, 230], [80, 238]], 4);
		pli(g, [[34, 30], [38, 160]], 3); pli(g, [[40, 250], [42, 350]], 3);
		// trois petits boutons au poignet, puis le poignet de la chemise noire qui dépasse (ombre de la manche dessus)
		for (const x of [102, 128, 154]) bouton(g, x, 338, 7);
		trait(g, [[0, 356], [256, 356]], T.trait, 2.4);
		g.fillStyle = T.chemise; g.fillRect(0, 362, 256, 34); voile(g, 0, 362, 0, 376, [0, 362, 256, 14], "rgba(0,0,0,", 0.5);
		g.fillStyle = T.chemiseR; g.fillRect(0, 386, 256, 2);
	},
	jambe: (g) => {
		fond(g, 256, 512, 1405);
		voile(g, 0, 0, 56, 0, [0, 0, 56, 512], OMBRE, 0.16); voile(g, 256, 0, 200, 0, [200, 0, 56, 512], OMBRE, 0.16);
		// bas de la veste (plus longue que le torse) : ombre portée sur le pantalon
		g.save(); g.filter = "blur(5px)"; g.fillStyle = `${OMBRE}0.3)`; g.fillRect(0, 84, 256, 10); g.restore();
		trait(g, [[0, 84], [256, 84]], T.trait, 3);
		// pli du pantalon (arête claire et creux), plis au genou, cassure au-dessus de la chaussure
		trait(g, [[129, 96], [127, 432]], `${LUM}0.95)`, 3); pli(g, [[124, 96], [122, 432]], 3);
		pli(g, [[40, 236], [90, 250], [120, 244]], 6); pli(g, [[140, 250], [190, 260], [226, 248]], 5); pli(g, [[60, 276], [110, 282]], 4);
		pli(g, [[30, 418], [128, 428], [226, 418]], 5);
		trait(g, [[0, 438], [256, 438]], T.trait, 2.4);
		// souliers noirs vernis : dégradé, reflet clair en arc, semelle
		const d = g.createLinearGradient(0, 444, 0, 512); d.addColorStop(0, "#2a2b31"); d.addColorStop(0.5, T.cuir); d.addColorStop(1, "#050506");
		g.fillStyle = d; g.fillRect(0, 444, 256, 68);
		g.save(); g.filter = "blur(1.5px)";
		g.strokeStyle = T.cuirR; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(64, 472); g.quadraticCurveTo(128, 456, 192, 472); g.stroke();
		g.strokeStyle = "#d8dce6"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(98, 465); g.quadraticCurveTo(128, 459, 158, 465); g.stroke();
		g.restore();
		g.fillStyle = "#26262c"; g.fillRect(0, 500, 256, 12);
	},
};
