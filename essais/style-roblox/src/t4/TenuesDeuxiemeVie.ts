// Tenues sur mesure de « La deuxième vie » (Anime Cube, 17/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées
// dans `MODELES_TENUE` (Tenues4) à l'import. Règles t4 : une teinte de base par vêtement, un seul accent, liserés peints qui font le
// tour de la pièce, aucune ombre ni crasse peinte (la lumière fait les ombres), pièces réutilisables de Tenues4 (ceinture, écusson,
// brandebourgs). Repères logiques : torse 512 × 512 (haut = épaules, y 512 = hanches), côté 256 × 512, manche 256 × 512 (la main est
// peinte par Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE, ceintureLarge, ecusson} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.06); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.05, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string) => {g.fillStyle = c; g.fillRect(0, y, w, h);};
/** Botte peinte (tige sombre, revers, semelle) à partir de `y`. */
const botte = (g: G, y: number, c: string, revers?: string) => {
	g.fillStyle = c; g.fillRect(0, y, 256, 512 - y); trame(g, 0, y, 256, 512 - y, 5, 0.05);
	if (revers) {g.fillStyle = revers; g.fillRect(0, y, 256, 26);}
	g.fillStyle = nuance(c, 0.6); g.fillRect(0, 494, 256, 18);
};
/** Ouverture en V du col sur une chemise, bordée d'un liseré. */
const colV = (g: G, chemise: string, lis: string, prof = 120, larg = 70) => {
	g.fillStyle = chemise; g.beginPath(); g.moveTo(256 - larg, 0); g.lineTo(256 + larg, 0); g.lineTo(256, prof); g.closePath(); g.fill();
	g.strokeStyle = lis; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath(); g.moveTo(256 - larg - 4, 0); g.lineTo(256, prof + 6); g.lineTo(256 + larg + 4, 0); g.stroke();
};

// ---------------------------------------------------------------- Kael, village : tunique bleu ardoise, liseré rouille, chemise crème
const K = {tunique: "#3f4f66", lis: "#c4642e", chemise: "#efe4cc", cuir: "#5a3a24", laiton: "#d8b060", pantalon: "#3b2f29", botte: "#2a2220"};
MODELES_TENUE.kael = {
	torse: (g, dos) => {
		fond(g, K.tunique, 512, 512, 101);
		if (!dos) {
			colV(g, K.chemise, K.lis, 130, 66);
			// trois croisillons de lacet de cuir dans l'ouverture
			g.strokeStyle = K.cuir; g.lineWidth = 5; g.lineCap = "round";
			for (const y of [36, 70, 100]) {const w = 66 * (1 - y / 130) - 4; g.beginPath(); g.moveTo(256 - w, y); g.lineTo(256 + w, y + 16); g.moveTo(256 + w, y); g.lineTo(256 - w, y + 16); g.stroke();}
		} else {g.fillStyle = K.lis; g.fillRect(150, 0, 212, 8);}
		// l'accent : ceinture d'étoffe rouille nouée sur la hanche (deux pans), lisible de loin
		g.fillStyle = K.lis; g.fillRect(0, 384, 512, 44); trame(g, 0, 384, 512, 44, 4, 0.08);
		g.fillStyle = nuance(K.lis, 0.8); g.fillRect(0, 384, 512, 4); g.fillRect(0, 424, 512, 4);
		if (!dos) {
			g.fillStyle = nuance(K.lis, 1.08); g.beginPath(); g.ellipse(388, 406, 22, 17, 0, 0, 7); g.fill();
			g.fillStyle = K.lis; g.beginPath(); g.moveTo(376, 418); g.lineTo(356, 512); g.lineTo(380, 512); g.lineTo(392, 420); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(396, 418); g.lineTo(412, 506); g.lineTo(432, 500); g.lineTo(404, 416); g.closePath(); g.fill();
		}
	},
	cote: (g) => {fond(g, K.tunique, 256, 512, 103); g.fillStyle = K.lis; g.fillRect(0, 384, 256, 44); g.fillStyle = nuance(K.lis, 0.8); g.fillRect(0, 384, 256, 4); g.fillRect(0, 424, 256, 4);},
	manche: (g) => {
		// manche longue de la tunique, revers retroussé un ton plus clair, liseré rouille au poignet
		fond(g, K.tunique, 256, 396, 105);
		g.fillStyle = nuance(K.tunique, 1.18); g.fillRect(0, 318, 256, 58); trame(g, 0, 318, 256, 58, 4, 0.07);
		bande(g, 376, 12, 256, K.lis);
	},
	jambe: (g) => {fond(g, K.pantalon, 256, 512, 107); botte(g, 360, K.botte, nuance(K.botte, 1.4));},
};

// ---------------------------------------------------------------- Kael roi (flash-back du couronnement), version « premium » (17/12/2026)
// pourpoint ivoire brodé de rinceaux d'or (bordures doubles, boutons d'or), écharpe royale bleu roi en bandoulière à médaillon,
// ceinture d'or ouvragée, épaulettes à franges peintes au haut des manches, manchettes brodées, gants blancs (habit `gant`),
// culotte bleu nuit et bottes hautes à revers. Le manteau d'hermine et son fermoir sont en 3D (`ManteauRoyal`).
const KR = {ivoire: "#ece5d2", ivoireF: "#d8ceb4", or: "#d8a838", orC: "#f2cf6a", orF: "#9a7424", bleu: "#2546a8", bleuF: "#17307a", nuit: "#1a2250", botte: "#241a1a", revers: "#5a3a24"};
/** Rinceau d'or : volute en S (deux spirales opposées) centrée en (x, y), taille s. */
const rinceau = (g: G, x: number, y: number, s: number, c: string, sens = 1) => {
	g.save(); g.strokeStyle = c; g.lineWidth = Math.max(2, s * 0.09); g.lineCap = "round";
	const spirale = (cx: number, cy: number, r0: number, a0: number, dir: number) => {g.beginPath(); for (let k = 0; k <= 40; k++) {const a = a0 + dir * k * 0.16, r = r0 * (1 - k / 48); const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; k ? g.lineTo(px, py) : g.moveTo(px, py);} g.stroke();};
	g.beginPath(); g.moveTo(x - s, y + s * 0.3 * sens); g.bezierCurveTo(x - s * 0.3, y - s * 0.6 * sens, x + s * 0.3, y + s * 0.6 * sens, x + s, y - s * 0.3 * sens); g.stroke();
	spirale(x - s, y + s * 0.3 * sens - s * 0.32, s * 0.32, Math.PI / 2, sens); spirale(x + s, y - s * 0.3 * sens + s * 0.32, s * 0.32, -Math.PI / 2, sens);
	g.fillStyle = c; for (const [px, py] of [[x - s * 0.35, y - s * 0.32 * sens], [x + s * 0.35, y + s * 0.32 * sens]]) {g.beginPath(); g.ellipse(px, py, s * 0.16, s * 0.08, sens * 0.6, 0, 7); g.fill();}
	g.restore();
};
const doubleBord = (g: G, pts: [number, number][], ecart = 10) => {
	for (const [lw, c] of [[5, KR.or], [2.5, KR.orC]] as [number, string][]) {g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();}
	g.strokeStyle = KR.or; g.lineWidth = 2.5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + ecart, y + ecart * 0.3) : g.moveTo(x + ecart, y + ecart * 0.3))); g.stroke();
};
const ceintureOr = (g: G, W: number, face: boolean) => {
	ceintureLarge(g, W, {y: 392, h: 46, fond: KR.or, bords: KR.orF, reflet: true});
	g.strokeStyle = KR.orF; g.lineWidth = 3; for (let x = 12; x < W; x += 34) {g.beginPath(); g.moveTo(x, 396); g.lineTo(x + 17, 415); g.lineTo(x, 434); g.lineTo(x - 17, 415); g.closePath(); g.stroke();}
	if (face) {g.fillStyle = KR.orC; g.beginPath(); g.roundRect(W / 2 - 42, 386, 84, 58, 10); g.fill(); g.fillStyle = KR.bleu; g.beginPath(); g.ellipse(W / 2, 415, 16, 18, 0, 0, 7); g.fill(); g.strokeStyle = KR.orF; g.lineWidth = 3; g.beginPath(); g.roundRect(W / 2 - 42, 386, 84, 58, 10); g.stroke();}
};
MODELES_TENUE.kaelRoi = {
	torse: (g, dos) => {
		fond(g, KR.ivoire, 512, 512, 111);
		if (!dos) {
			// encolure ronde et ouverture centrale à double bordure, boutons d'or
			doubleBord(g, [[146, 0], [180, 40], [256, 58], [332, 40], [366, 0]]);
			doubleBord(g, [[256, 58], [256, 384]], 0);
			for (const y of [100, 160, 220, 280, 340]) {g.fillStyle = KR.orF; g.beginPath(); g.arc(274, y + 2, 9, 0, 7); g.fill(); g.fillStyle = KR.orC; g.beginPath(); g.arc(272, y, 8, 0, 7); g.fill();}
			// rinceaux brodés sur les deux pans
			for (const [x, y, s, d] of [[150, 120, 34, 1], [362, 120, 34, -1], [140, 230, 30, -1], [372, 230, 30, 1], [160, 330, 26, 1], [352, 330, 26, -1]] as [number, number, number, number][]) rinceau(g, x, y, s, KR.or, d);
			// écharpe royale bleu roi en bandoulière (épaule droite → hanche gauche) bordée d'or, médaillon
			g.save(); g.translate(256, 230); g.rotate(-0.72);
			g.fillStyle = KR.bleu; g.fillRect(-420, -38, 840, 76); g.fillStyle = KR.bleuF; g.fillRect(-420, 26, 840, 12);
			g.fillStyle = KR.or; g.fillRect(-420, -38, 840, 5); g.fillRect(-420, 33, 840, 5);
			g.restore();
			g.fillStyle = KR.orF; g.beginPath(); g.arc(300, 262, 34, 0, 7); g.fill(); g.fillStyle = KR.orC; g.beginPath(); g.arc(298, 259, 30, 0, 7); g.fill();
			g.fillStyle = KR.bleu; g.beginPath(); for (let k = 0; k < 16; k++) {const a = (k / 16) * Math.PI * 2 - Math.PI / 2, R = k % 2 ? 7 : 19; g.lineTo(298 + Math.cos(a) * R, 259 + Math.sin(a) * R);} g.fill();
		} else {
			doubleBord(g, [[140, 6], [372, 6]], 0);
			for (const [x, y, s, d] of [[170, 150, 36, 1], [342, 150, 36, -1], [256, 270, 40, 1]] as [number, number, number, number][]) rinceau(g, x, y, s, KR.or, d);
			g.save(); g.translate(256, 230); g.rotate(0.72); g.fillStyle = KR.bleu; g.fillRect(-420, -38, 840, 76); g.fillStyle = KR.or; g.fillRect(-420, -38, 840, 5); g.fillRect(-420, 33, 840, 5); g.restore();
		}
		ceintureOr(g, 512, !dos);
		g.fillStyle = KR.ivoireF; g.fillRect(0, 440, 512, 72); doubleBord(g, [[0, 492], [512, 492]], 0);
		for (let x = 40; x < 512; x += 90) rinceau(g, x, 466, 16, KR.or, 1);
	},
	cote: (g) => {fond(g, KR.ivoire, 256, 512, 113); rinceau(g, 128, 200, 34, KR.or, 1); ceintureOr(g, 256, false); g.fillStyle = KR.ivoireF; g.fillRect(0, 440, 256, 72); doubleBord(g, [[0, 492], [256, 492]], 0);},
	manche: (g) => {
		fond(g, KR.ivoire, 256, 396, 115);
		// épaulette à franges d'or peinte au haut de la manche
		const d = g.createLinearGradient(0, 0, 0, 46); d.addColorStop(0, KR.orC); d.addColorStop(1, KR.or); g.fillStyle = d; g.fillRect(0, 0, 256, 46);
		g.fillStyle = KR.orF; g.fillRect(0, 44, 256, 4);
		for (let x = 4; x < 256; x += 9) {g.strokeStyle = x % 18 < 9 ? KR.orC : KR.or; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 1, 96); g.stroke();}
		rinceau(g, 128, 190, 40, KR.or, 1);
		// manchette brodée à double bordure
		g.fillStyle = KR.ivoireF; g.fillRect(0, 300, 256, 96); doubleBord(g, [[0, 304], [256, 304]], 0); doubleBord(g, [[0, 388], [256, 388]], 0);
		for (const x of [50, 128, 206]) rinceau(g, x, 346, 18, KR.or, x === 128 ? -1 : 1);
	},
	jambe: (g) => {
		fond(g, KR.nuit, 256, 512, 117);
		// bottes hautes à revers (revers de cuir clair bordé d'or), sans bandes
		g.fillStyle = KR.botte; g.fillRect(0, 250, 256, 262); trame(g, 0, 250, 256, 262, 5, 0.05);
		g.fillStyle = KR.revers; g.fillRect(0, 236, 256, 56); g.fillStyle = KR.or; g.fillRect(0, 236, 256, 5); g.fillRect(0, 287, 256, 5);
		g.fillStyle = nuance(KR.botte, 0.6); g.fillRect(0, 494, 256, 18);
	},
};

// ---------------------------------------------------------------- Aurel, village : tunique longue ardoise-vert, écharpe d'étoffe vert d'eau en travers
const A = {base: "#2d3b3b", vert: "#8fd2bf", vertF: "#5fa898", pantalon: "#252a2e", botte: "#1c1c20", cuir: "#3a2c26"};
MODELES_TENUE.aurel = {
	torse: (g, dos) => {
		fond(g, A.base, 512, 512, 121);
		// col rond montant peint, liseré vert d'eau
		g.strokeStyle = A.vert; g.lineWidth = 7;
		if (!dos) {g.beginPath(); g.ellipse(256, 0, 100, 42, 0, 0, Math.PI); g.stroke();} else {g.beginPath(); g.moveTo(160, 5); g.lineTo(352, 5); g.stroke();}
		// étoffe vert d'eau en bandoulière (épaule droite → hanche gauche), nouée sur la hanche
		g.save(); g.translate(256, 256); g.rotate(dos ? 0.62 : -0.62);
		g.fillStyle = A.vert; g.fillRect(-420, -30, 840, 60); g.fillStyle = A.vertF; g.fillRect(-420, 24, 840, 6); g.fillRect(-420, -30, 840, 4);
		g.restore();
		ceintureLarge(g, 512, {y: 400, h: 30, fond: A.cuir});
		bande(g, 496, 8, 512, A.vertF);
	},
	cote: (g) => {fond(g, A.base, 256, 512, 123); ceintureLarge(g, 256, {y: 400, h: 30, fond: A.cuir}); bande(g, 496, 8, 256, A.vertF);},
	manche: (g) => {
		// manche longue sombre, deux filets vert d'eau au poignet
		fond(g, A.base, 256, 396, 125);
		bande(g, 340, 8, 256, A.vert); bande(g, 370, 26, 256, A.vertF);
	},
	jambe: (g) => {fond(g, A.pantalon, 256, 512, 127); botte(g, 350, A.botte, nuance(A.botte, 1.5));},
};

// ---------------------------------------------------------------- Varen : pourpoint noir et gilet cramoisi, or, emblème du feu
const VR = {noir: "#1d1719", rouge: "#9c1c24", rougeC: "#c8323a", or: "#d9a83c", orC: "#f2cc66", botte: "#141012"};
MODELES_TENUE.varen = {
	torse: (g, dos) => {
		fond(g, VR.noir, 512, 512, 131);
		if (!dos) {
			// gilet cramoisi dans une ouverture en V large, boutons d'or, liseré d'or tout autour de l'ouverture
			g.fillStyle = VR.rouge; g.beginPath(); g.moveTo(150, 0); g.lineTo(362, 0); g.lineTo(300, 512); g.lineTo(212, 512); g.closePath(); g.fill();
			trame(g, 150, 0, 212, 512, 6, 0.08);
			g.strokeStyle = VR.or; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 0); g.lineTo(212, 512); g.moveTo(362, 0); g.lineTo(300, 512); g.stroke();
			for (const y of [70, 140, 210, 280, 350]) {g.fillStyle = VR.orC; g.beginPath(); g.arc(256, y, 9, 0, 7); g.fill(); g.fillStyle = VR.or; g.beginPath(); g.arc(258, y + 2, 5, 0, 7); g.fill();}
			ecusson(g, {x: 92, y: 140, w: 32, bord: VR.or, champ: VR.noir, motif: "flamme", couleur: VR.rougeC});
		} else {g.fillStyle = VR.rouge; g.fillRect(0, 0, 512, 14); g.fillStyle = VR.or; g.fillRect(0, 14, 512, 4);}
		ceintureLarge(g, 512, {y: 404, h: 34, fond: VR.noir, lisere: VR.or, boucle: dos ? undefined : {fond: VR.orC, barres: VR.rouge, echelle: 1}});
		bande(g, 498, 8, 512, VR.or);
	},
	cote: (g) => {fond(g, VR.noir, 256, 512, 133); ceintureLarge(g, 256, {y: 404, h: 34, fond: VR.noir, lisere: VR.or}); bande(g, 498, 8, 256, VR.or);},
	manche: (g) => {
		fond(g, VR.noir, 256, 396, 135);
		// revers de manche cramoisi bordé d'or
		g.fillStyle = VR.rouge; g.fillRect(0, 300, 256, 96); bande(g, 300, 7, 256, VR.or); bande(g, 389, 7, 256, VR.or);
	},
	jambe: (g) => {fond(g, VR.noir, 256, 512, 137); botte(g, 300, VR.botte, VR.rouge);},
};

// ---------------------------------------------------------------- le Gardien du cristal : longue robe gris ardoise, plastron violet, losange de cristal
const GC = {gris: "#4c4a58", violet: "#6c4aa8", violetC: "#b89aec", argent: "#c8c4d4"};
MODELES_TENUE.cristal = {
	torse: (g, dos) => {
		fond(g, GC.gris, 512, 512, 141);
		if (!dos) {
			// plastron violet en bande verticale, bordé d'argent, cristal en losange sur la poitrine
			g.fillStyle = GC.violet; g.fillRect(200, 0, 112, 512); g.fillStyle = GC.argent; g.fillRect(196, 0, 6, 512); g.fillRect(310, 0, 6, 512);
			g.fillStyle = GC.argent; g.beginPath(); g.moveTo(256, 96); g.lineTo(290, 150); g.lineTo(256, 204); g.lineTo(222, 150); g.closePath(); g.fill();
			g.fillStyle = GC.violetC; g.beginPath(); g.moveTo(256, 108); g.lineTo(280, 150); g.lineTo(256, 192); g.lineTo(232, 150); g.closePath(); g.fill();
			g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(256, 112); g.lineTo(266, 140); g.lineTo(248, 134); g.closePath(); g.fill();
		}
		ceintureLarge(g, 512, {y: 408, h: 22, fond: GC.violet, lisere: GC.argent});
	},
	cote: (g) => {fond(g, GC.gris, 256, 512, 143); ceintureLarge(g, 256, {y: 408, h: 22, fond: GC.violet, lisere: GC.argent});},
	manche: (g) => {
		// longues manches qui couvrent le poignet, revers violet
		fond(g, GC.gris, 256, 396, 145);
		g.fillStyle = GC.violet; g.fillRect(0, 330, 256, 66); bande(g, 330, 6, 256, GC.argent);
	},
	jambe: (g) => {fond(g, GC.gris, 256, 512, 147); g.fillStyle = "#26242c"; g.fillRect(0, 440, 256, 72);},
};

// ---------------------------------------------------------------- figurants de rang de l'ouverture : mineur (gris)
const MN = {gris: "#6a6a70", grisF: "#4a4a50", corde: "#a08a60", pantalon: "#3e3e44", botte: "#2a2828"};
MODELES_TENUE.mineur = {
	torse: (g, dos) => {
		fond(g, MN.gris, 512, 512, dos ? 151 : 152);
		if (!dos) colV(g, "#9a9aa0", MN.grisF, 90, 50);
		// ceinture de corde, poussière grise légère (pas de crasse brune)
		g.fillStyle = MN.corde; g.fillRect(0, 404, 512, 18); g.strokeStyle = nuance(MN.corde, 0.7); g.lineWidth = 3;
		for (let x = 0; x < 512; x += 14) {g.beginPath(); g.moveTo(x, 404); g.lineTo(x + 10, 422); g.stroke();}
	},
	cote: (g) => {fond(g, MN.gris, 256, 512, 153); g.fillStyle = MN.corde; g.fillRect(0, 404, 256, 18);},
	manche: (g) => {fond(g, MN.gris, 256, 396, 155); g.fillStyle = MN.grisF; g.fillRect(0, 350, 256, 46);},
	jambe: (g) => {fond(g, MN.pantalon, 256, 512, 157); botte(g, 380, MN.botte);},
};

// ---------------------------------------------------------------- garde royale (rang S), version « premium » (17/12/2026)
// Cuirasse d'or PEINTE (bombé en dégradé, arête, pectoraux, gravures en rinceaux, lames du bas, rivets, liseré `lis`) sur tenue bleu nuit,
// cotte de mailles visible aux flancs et sous la cuirasse, ceinture de cuir à boucle d'or, brassard d'or ciselé à l'avant-bras,
// gantelet de cuir, pantalon bleu nuit et bottes sans bandes. Pièces en 3D à part : épaulières en lames (`epauliereLames` de Perso4),
// gorgerin, fermoir de cape, fourreau (`AccessoiresDeuxiemeVie.tsx`), jupe d'armes (`MODELES_JUPE`). `riche` : gravures et pierre.
const GR = {nuit: "#1c2442", or: "#d6aa3e", orC: "#f2d27a", orF: "#9a7424", cuir: "#4a3020", botte: "#221a18", ivoire: "#efe6d0", maille: "#8f96a8"};
const maille = (g: G, x0: number, y0: number, w: number, h: number) => {
	g.fillStyle = "#5c6274"; g.fillRect(x0, y0, w, h);
	g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.strokeStyle = GR.maille; g.lineWidth = 2.2;
	for (let j = 0, y = y0; y < y0 + h + 8; y += 7, j++) for (let x = x0 + (j % 2) * 4; x < x0 + w + 8; x += 8) {g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.stroke();}
	g.restore();
};
const plastron = (g: G, lis: string, dos: boolean, riche: boolean) => {
	const forme = () => {g.beginPath(); g.moveTo(40, 0); g.lineTo(472, 0); g.quadraticCurveTo(494, 200, 442, 386); g.lineTo(70, 386); g.quadraticCurveTo(18, 200, 40, 0); g.closePath();};
	g.save(); forme(); g.clip();
	const d = g.createLinearGradient(40, 0, 472, 0); d.addColorStop(0, GR.orF); d.addColorStop(0.26, GR.or); d.addColorStop(0.5, GR.orC); d.addColorStop(0.74, GR.or); d.addColorStop(1, GR.orF);
	g.fillStyle = d; g.fillRect(0, 0, 512, 400);
	const v = g.createLinearGradient(0, 0, 0, 386); v.addColorStop(0, "rgba(255,250,230,0.18)"); v.addColorStop(0.6, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(60,40,10,0.18)"); g.fillStyle = v; g.fillRect(0, 0, 512, 400);
	g.strokeStyle = "rgba(255,248,220,0.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 300); g.stroke();
	g.strokeStyle = GR.orF; g.lineWidth = 2; g.beginPath(); g.moveTo(262, 20); g.lineTo(262, 300); g.stroke();
	if (!dos) {
		g.strokeStyle = GR.orF; g.lineWidth = 4; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 150); g.quadraticCurveTo(256 + s * 110, 210, 256 + s * 180, 116); g.stroke();}
		if (riche) {
			// gravures : rinceaux en creux sur les pectoraux et le ventre, filet gravé qui suit le bord
			for (const [x, y, s, dd] of [[150, 130, 30, 1], [362, 130, 30, -1], [180, 250, 28, -1], [332, 250, 28, 1]] as [number, number, number, number][]) rinceau(g, x, y, s, "rgba(120,86,24,0.85)", dd);
		}
		ecusson(g, {x: 256, y: 150, w: riche ? 34 : 30, bord: GR.orC, champ: GR.nuit, motif: "etoile", couleur: lis === GR.ivoire ? GR.orC : lis});
	} else if (riche) {for (const [x, y, s, dd] of [[170, 140, 34, 1], [342, 140, 34, -1]] as [number, number, number, number][]) rinceau(g, x, y, s, "rgba(120,86,24,0.85)", dd);}
	g.strokeStyle = "rgba(120,86,24,0.7)"; g.lineWidth = 2; g.save(); g.translate(256, 193); g.scale(0.93, 0.95); g.translate(-256, -193); forme(); g.stroke(); g.restore();
	for (const yy of [316, 350]) {g.fillStyle = GR.orF; g.fillRect(0, yy, 512, 4); g.fillStyle = "rgba(255,240,200,0.35)"; g.fillRect(0, yy + 4, 512, 3);}
	for (let x = 96; x < 440; x += 49) {g.fillStyle = GR.orF; g.beginPath(); g.arc(x + 1, 335, 6, 0, 7); g.fill(); g.fillStyle = GR.orC; g.beginPath(); g.arc(x, 334, 5, 0, 7); g.fill();}
	g.restore();
	g.strokeStyle = lis; g.lineWidth = 8; forme(); g.stroke();
};
const gardeModele = (lis: string, seed: number, riche: boolean) => ({
	torse: (g: G, dos: boolean) => {
		fond(g, GR.nuit, 512, 512, seed);
		maille(g, 0, 0, 512, 400);
		plastron(g, lis, dos, riche);
		ceintureLarge(g, 512, {y: 392, h: 36, fond: GR.cuir, lisere: GR.orF, boucle: dos ? undefined : {fond: GR.orC, barres: GR.orF, echelle: 1}});
		maille(g, 0, 428, 512, 84); bande(g, 500, 12, 512, lis);
	},
	cote: (g: G) => {fond(g, GR.nuit, 256, 512, seed + 1); maille(g, 0, 0, 256, 400); ceintureLarge(g, 256, {y: 392, h: 36, fond: GR.cuir, lisere: GR.orF}); maille(g, 0, 428, 256, 84); bande(g, 500, 12, 256, lis);},
	manche: (g: G) => {
		// manche bleu nuit unie (le haut est sous les lames d'épaule), brassard d'or ciselé, gantelet de cuir
		fond(g, GR.nuit, 256, 256, seed + 2); g.fillStyle = GR.nuit; g.fillRect(0, 0, 256, 260); trame(g, 0, 0, 256, 260, 4, 0.06);
		const d = g.createLinearGradient(0, 0, 256, 0); d.addColorStop(0, GR.orF); d.addColorStop(0.5, GR.orC); d.addColorStop(1, GR.orF);
		g.fillStyle = d; g.fillRect(0, 252, 256, 100);
		g.strokeStyle = lis; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 254); g.lineTo(256, 254); g.moveTo(0, 350); g.lineTo(256, 350); g.stroke();
		if (riche) rinceau(g, 128, 302, 30, "rgba(120,86,24,0.85)", 1); else {g.strokeStyle = GR.orF; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 302); g.lineTo(256, 302); g.stroke();}
		g.fillStyle = GR.cuir; g.fillRect(0, 352, 256, 44);
	},
	jambe: (g: G) => {fond(g, GR.nuit, 256, 512, seed + 3); botte(g, 300, GR.botte, nuance(GR.botte, 1.5));},
});
MODELES_TENUE.gardeRoyale = gardeModele(GR.ivoire, 161, false);
MODELES_TENUE.gardeAurel = gardeModele("#8fd2bf", 171, true);
/** Jupe d'armes d'Aurel (haut du canevas = ourlet) : vert d'eau sourd, panneaux séparés par des fentes, double galon d'or à l'ourlet,
 *  étoile brodée au centre devant. */
MODELES_JUPE.jupeArmesAurel = (g) => {
	const W = 1024, H = 512;
	g.fillStyle = "#3f7a70"; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.06);
	for (let k = 0; k < 8; k++) {const x = (k + 0.5) * W / 8; g.fillStyle = "rgba(10,30,30,0.35)"; g.fillRect(x - 3, 0, 6, H * 0.7);}
	g.fillStyle = GR.or; g.fillRect(0, 10, W, 10); g.fillRect(0, 34, W, 5); g.fillStyle = GR.orC; g.fillRect(0, 12, W, 3);
	g.fillStyle = GR.or; g.fillRect(0, H - 22, W, 22);
	const cx = W / 2, cy = 170; g.fillStyle = GR.orC; g.beginPath(); for (let k = 0; k < 16; k++) {const a = (k / 16) * Math.PI * 2 - Math.PI / 2, R = k % 2 ? 12 : 34; g.lineTo(cx + Math.cos(a) * R, cy - Math.sin(a) * R);} g.fill();
};

export const MODELES_DEUXIEME_VIE = ["kael", "kaelRoi", "aurel", "varen", "cristal", "mineur", "gardeRoyale", "gardeAurel"] as const;
