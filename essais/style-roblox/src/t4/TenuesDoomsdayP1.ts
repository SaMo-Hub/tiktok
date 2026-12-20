// Tenues de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` (Tenues4) à l'import, sans toucher aux tenues de a49 (Thor et Fatalis viennent de `TenuesDoomsday.ts`).
// Repères : torse 512 × 512 (haut = épaules, `dos`), côté 256 × 512, manche 256 × 512 (la main est peinte par Tenues4 sous y 396 :
// couleur `gant` de l'habit, sinon la peau), jambe 256 × 512 (pied en bas).
//  cap (bleu nuit, grande étoile blanche, bandes rouges et blanches au ventre, harnais brun, gants rouges, bottes brunes),
//  strange (tunique bleu nuit croisée, ceinture-étole ocre, poignets bandés), panthere (noir intégral, lignes d'argent et liserés
//  violets, collier de griffes d'argent), wolverine (jaune et bleu à rayures noires, ceinture rouge à X), ff (combinaison bleue des
//  Quatre Fantastiques, « 4 » dans un rond blanc, flancs bleu nuit), chose (roche orange en plaques, slip bleu « 4 »), spidey (rouge
//  à toile noire, flancs bleus, araignée noire), torcheFeu / torcheVert (corps en flammes orange / vertes : à rendre émissif par
//  `Embrase` d'ObjetsDoomsdayP1).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.06) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.05, 2);};
const etoile = (g: G, x: number, y: number, R: number, c: string, rot = 0) => {
	g.fillStyle = c; g.beginPath();
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + rot, r = i % 2 ? R * 0.4 : R; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);}
	g.closePath(); g.fill();
};
const couture = (g: G, pts: [number, number][], c: string, lw = 3) => {g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();};

// ================================================================ Captain America
const CAP = {bleu: "#1f3a7a", fonce: "#142858", blanc: "#eef0f4", rouge: "#b8202a", cuir: "#5a3a24", cuirF: "#3a2414", argent: "#c8ccd4"};
MODELES_TENUE.capDD = {
	torse: (g, dos) => {
		fond(g, CAP.bleu, 512, 512, 801, 0.05);
		// coutures de l'armure souple : plaques au thorax
		couture(g, [[60, 40], [120, 200], [180, 230]], CAP.fonce, 4); couture(g, [[452, 40], [392, 200], [332, 230]], CAP.fonce, 4);
		if (!dos) {
			// bandes rouges et blanches du ventre (sous l'étoile), resserrées vers la ceinture
			const n = 7, y0 = 250, y1 = 440;
			for (let i = 0; i < n; i++) {
				const x0a = 150 + (i * 212) / n, x1a = 150 + ((i + 1) * 212) / n, x0b = 176 + (i * 160) / n, x1b = 176 + ((i + 1) * 160) / n;
				g.fillStyle = i % 2 ? CAP.blanc : CAP.rouge; g.beginPath(); g.moveTo(x0a, y0); g.lineTo(x1a, y0); g.lineTo(x1b, y1); g.lineTo(x0b, y1); g.closePath(); g.fill();
			}
			g.strokeStyle = CAP.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(150, y0); g.lineTo(176, y1); g.moveTo(362, y0); g.lineTo(336, y1); g.stroke();
			// grande étoile blanche sur la poitrine, cerclée d'argent
			g.fillStyle = CAP.argent; g.beginPath(); g.arc(256, 150, 84, 0, 7); g.fill(); g.fillStyle = CAP.bleu; g.beginPath(); g.arc(256, 150, 76, 0, 7); g.fill();
			etoile(g, 256, 154, 74, CAP.blanc);
			// harnais : deux sangles brunes des épaules à la ceinture
			for (const s of [-1, 1]) {g.fillStyle = CAP.cuir; g.beginPath(); g.moveTo(256 + s * 150, 0); g.lineTo(256 + s * 178, 0); g.lineTo(256 + s * 120, 250); g.lineTo(256 + s * 96, 250); g.closePath(); g.fill();}
		} else {
			// dos : sangles croisées, petite étoile entre les épaules
			g.fillStyle = CAP.cuir; g.save(); g.translate(256, 250); for (const r of [0.55, -0.55]) {g.save(); g.rotate(r); g.fillRect(-14, -260, 28, 520); g.restore();} g.restore();
			etoile(g, 256, 90, 36, CAP.blanc);
		}
		// ceinture de cuir à boucle d'argent
		g.fillStyle = CAP.cuir; g.fillRect(0, 440, 512, 42); g.fillStyle = CAP.cuirF; g.fillRect(0, 440, 512, 6); g.fillRect(0, 476, 512, 6);
		if (!dos) {g.fillStyle = CAP.argent; g.fillRect(226, 442, 60, 38); g.fillStyle = "#7a7e88"; g.fillRect(236, 450, 40, 22);}
		for (const x of [60, 130, 382, 452]) {g.fillStyle = CAP.cuirF; g.fillRect(x - 18, 446, 36, 34);} // poches de ceinture
		g.fillStyle = CAP.fonce; g.fillRect(0, 482, 512, 30);
	},
	cote: (g) => {fond(g, CAP.bleu, 256, 512, 803, 0.05); g.fillStyle = CAP.blanc; g.fillRect(100, 60, 18, 380); g.fillStyle = CAP.rouge; g.fillRect(118, 60, 18, 380); g.fillStyle = CAP.cuir; g.fillRect(0, 440, 256, 42); g.fillStyle = CAP.fonce; g.fillRect(0, 482, 256, 30);},
	manche: (g) => {
		fond(g, CAP.bleu, 256, 396, 805, 0.05);
		couture(g, [[0, 120], [256, 120]], CAP.fonce, 4);
		// gants rouges à revers
		g.fillStyle = CAP.rouge; g.fillRect(0, 300, 256, 96); g.fillStyle = nuance(CAP.rouge, 0.7); g.fillRect(0, 300, 256, 8);
	},
	jambe: (g) => {fond(g, CAP.bleu, 256, 512, 807, 0.05); couture(g, [[128, 0], [128, 300]], CAP.fonce, 3);
		g.fillStyle = CAP.cuir; g.fillRect(0, 316, 256, 196); g.fillStyle = CAP.cuirF; g.fillRect(0, 316, 256, 10); g.fillRect(0, 490, 256, 22);
		for (const y of [350, 390, 430]) {g.fillStyle = CAP.cuirF; g.fillRect(40, y, 176, 6);}},
};

// ================================================================ Doctor Strange
const ST = {bleu: "#1c2a5c", bleuC: "#2e4488", ocre: "#a87a3a", ocreF: "#6a4a20", bande: "#d8cbb0", pantalon: "#23263a", botte: "#3a2a1e"};
MODELES_TENUE.strangeDD = {
	torse: (g, dos) => {
		fond(g, ST.bleu, 512, 512, 811, 0.06);
		if (!dos) {
			// pans croisés de la tunique (bleu plus clair) avec liseré
			g.fillStyle = ST.bleuC; g.beginPath(); g.moveTo(120, 0); g.lineTo(220, 0); g.lineTo(360, 330); g.lineTo(260, 330); g.closePath(); g.fill();
			g.fillStyle = nuance(ST.bleuC, 0.86); g.beginPath(); g.moveTo(392, 0); g.lineTo(292, 0); g.lineTo(180, 260); g.lineTo(250, 330); g.closePath(); g.fill();
			couture(g, [[220, 0], [360, 330]], "#4a64b0", 4); couture(g, [[292, 0], [180, 260]], "#4a64b0", 4);
		} else {
			couture(g, [[256, 0], [256, 330]], "#141e44", 5);
		}
		// large étole-ceinture ocre, deux sangles en travers
		g.fillStyle = ST.ocre; g.fillRect(0, 330, 512, 96); trame(g, 0, 330, 512, 96, 4, 0.1);
		g.fillStyle = ST.ocreF; g.fillRect(0, 330, 512, 6); g.fillRect(0, 420, 512, 6);
		g.fillStyle = "#4a3418"; for (const y of [352, 392]) g.fillRect(0, y, 512, 10);
		if (!dos) {g.fillStyle = "#c8a050"; g.fillRect(232, 346, 48, 66); g.fillStyle = ST.ocreF; g.fillRect(242, 356, 28, 46);}
		g.fillStyle = ST.bleu; g.fillRect(0, 426, 512, 86); trame(g, 0, 426, 512, 86, 4, 0.06);
	},
	cote: (g) => {fond(g, ST.bleu, 256, 512, 813, 0.06); g.fillStyle = ST.ocre; g.fillRect(0, 330, 256, 96); g.fillStyle = "#4a3418"; for (const y of [352, 392]) g.fillRect(0, y, 256, 10);},
	manche: (g) => {
		fond(g, ST.bleu, 256, 396, 815, 0.06);
		// bandages de lin croisés aux avant-bras
		g.fillStyle = ST.bande; g.fillRect(0, 270, 256, 126);
		g.strokeStyle = "#a8987a"; g.lineWidth = 3; for (let y = 262; y < 400; y += 18) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 14); g.stroke();}
	},
	jambe: (g) => {fond(g, ST.pantalon, 256, 512, 817, 0.05); g.fillStyle = ST.botte; g.fillRect(0, 340, 256, 172);
		g.strokeStyle = "#5a4430"; g.lineWidth = 4; for (let y = 350; y < 480; y += 22) {g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 12); g.stroke();}
		g.fillStyle = "#1e140e"; g.fillRect(0, 494, 256, 18);},
};

// ================================================================ Black Panther
const BP = {noir: "#141418", noirC: "#24242c", argent: "#c8ccd8", violet: "#8a52e8"};
/** Trame en losanges très discrète (tissage en vibranium) puis lignes d'argent. */
const tissage = (g: G, w: number, h: number) => {g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2; for (let y = -w; y < h + w; y += 18) {g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.6); g.stroke(); g.beginPath(); g.moveTo(w, y); g.lineTo(0, y + w * 0.6); g.stroke();}};
MODELES_TENUE.panthereDD = {
	torse: (g, dos) => {
		g.fillStyle = BP.noir; g.fillRect(0, 0, 512, 512); tissage(g, 512, 512);
		if (!dos) {
			// collier de griffes d'argent en V sur la poitrine
			for (let i = 0; i < 13; i++) {
				const u = i / 12, x = 90 + u * 332, y = 30 + Math.sin(u * Math.PI) * 120;
				g.fillStyle = BP.argent; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.lineTo(x, y + 34 + Math.sin(u * Math.PI) * 10); g.closePath(); g.fill();
			}
			couture(g, [[90, 30], [256, 150], [422, 30]], BP.argent, 3);
			// lignes d'argent des pectoraux et des abdominaux, liserés violets
			couture(g, [[120, 230], [256, 280], [392, 230]], BP.argent, 3);
			couture(g, [[256, 280], [256, 470]], BP.argent, 3);
			for (const y of [330, 380, 430]) {couture(g, [[180, y], [240, y + 8]], BP.violet, 3); couture(g, [[332, y], [272, y + 8]], BP.violet, 3);}
			couture(g, [[60, 180], [150, 470]], BP.argent, 2); couture(g, [[452, 180], [362, 470]], BP.argent, 2);
		} else {
			couture(g, [[256, 20], [256, 470]], BP.argent, 3); couture(g, [[80, 60], [256, 200], [432, 60]], BP.argent, 3);
			for (const y of [260, 320, 380]) couture(g, [[150, y], [362, y]], BP.violet, 2);
		}
		g.fillStyle = BP.noirC; g.fillRect(0, 470, 512, 42); g.fillStyle = BP.argent; g.fillRect(0, 470, 512, 4);
	},
	cote: (g) => {g.fillStyle = BP.noir; g.fillRect(0, 0, 256, 512); tissage(g, 256, 512); couture(g, [[128, 0], [128, 512]], BP.argent, 3); couture(g, [[110, 60], [110, 460]], BP.violet, 2);},
	manche: (g) => {
		g.fillStyle = BP.noir; g.fillRect(0, 0, 256, 396); tissage(g, 256, 396);
		couture(g, [[128, 0], [128, 280]], BP.argent, 3); couture(g, [[40, 100], [128, 160], [216, 100]], BP.argent, 2);
		g.fillStyle = BP.noirC; g.fillRect(0, 280, 256, 116); couture(g, [[0, 282], [256, 282]], BP.violet, 3);
	},
	jambe: (g) => {g.fillStyle = BP.noir; g.fillRect(0, 0, 256, 512); tissage(g, 256, 512);
		couture(g, [[128, 0], [128, 340]], BP.argent, 3); couture(g, [[60, 200], [128, 260], [196, 200]], BP.violet, 2);
		g.fillStyle = BP.noirC; g.fillRect(0, 380, 256, 132); couture(g, [[0, 382], [256, 382]], BP.argent, 3);},
};

// ================================================================ Wolverine (tenue jaune et bleue classique)
const WO = {jaune: "#f0c020", jauneF: "#c89a10", bleu: "#1e4a9e", bleuF: "#14306a", noir: "#121418", rouge: "#c41e24"};
/** Rayures noires en pointes (tigre) sur une zone bleue. */
const rayures = (g: G, x0: number, y0: number, h: number, sens: 1 | -1, n = 4) => {
	g.fillStyle = WO.noir;
	for (let i = 0; i < n; i++) {const y = y0 + i * (h / n); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0, y + 26); g.lineTo(x0 + sens * 90, y + 6); g.closePath(); g.fill();}
};
MODELES_TENUE.wolverineDD = {
	torse: (g, dos) => {
		fond(g, WO.jaune, 512, 512, 821, 0.05);
		// flancs bleus en V jusqu'à la ceinture, épaules bleues
		g.fillStyle = WO.bleu;
		g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(200, 440); g.lineTo(0, 440); g.closePath(); g.fill();
		g.beginPath(); g.moveTo(512, 0); g.lineTo(362, 0); g.lineTo(312, 440); g.lineTo(512, 440); g.closePath(); g.fill();
		rayures(g, 0, 150, 260, 1); rayures(g, 512, 150, 260, -1);
		g.strokeStyle = WO.bleuF; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 0); g.lineTo(200, 440); g.moveTo(362, 0); g.lineTo(312, 440); g.stroke();
		if (!dos) {couture(g, [[200, 180], [312, 180]], WO.jauneF, 3); couture(g, [[256, 180], [256, 430]], WO.jauneF, 3);}
		// ceinture rouge à boucle ronde noire marquée d'un X jaune
		g.fillStyle = WO.rouge; g.fillRect(0, 440, 512, 44); g.fillStyle = nuance(WO.rouge, 0.7); g.fillRect(0, 440, 512, 5);
		if (!dos) {g.fillStyle = WO.noir; g.beginPath(); g.arc(256, 462, 30, 0, 7); g.fill(); g.strokeStyle = WO.jaune; g.lineWidth = 9; g.beginPath(); g.moveTo(240, 446); g.lineTo(272, 478); g.moveTo(272, 446); g.lineTo(240, 478); g.stroke();}
		g.fillStyle = WO.bleu; g.fillRect(0, 484, 512, 28);
	},
	cote: (g) => {fond(g, WO.bleu, 256, 512, 823, 0.05); rayures(g, 0, 120, 280, 1); g.fillStyle = WO.rouge; g.fillRect(0, 440, 256, 44); g.fillStyle = WO.bleu; g.fillRect(0, 484, 256, 28);},
	manche: (g) => {
		fond(g, WO.jaune, 256, 396, 825, 0.05);
		g.fillStyle = WO.bleu; g.fillRect(0, 0, 256, 150); rayures(g, 0, 20, 120, 1, 3);
		g.fillStyle = WO.bleuF; g.fillRect(0, 146, 256, 6);
		// gants bleus à revers noirs
		g.fillStyle = WO.noir; g.fillRect(0, 300, 256, 30); g.fillStyle = WO.bleu; g.fillRect(0, 330, 256, 66);
	},
	jambe: (g) => {fond(g, WO.jaune, 256, 512, 827, 0.05); g.fillStyle = WO.bleu; g.fillRect(0, 0, 70, 300); g.fillRect(186, 0, 70, 300);
		g.fillStyle = WO.noir; g.beginPath(); g.moveTo(0, 290); g.lineTo(128, 250); g.lineTo(256, 290); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath(); g.fill();
		g.fillStyle = WO.bleu; g.beginPath(); g.moveTo(0, 306); g.lineTo(128, 270); g.lineTo(256, 306); g.lineTo(256, 496); g.lineTo(0, 496); g.closePath(); g.fill();},
};

// ================================================================ Quatre Fantastiques : combinaison bleue « 4 »
const FF = {bleu: "#3a74c8", bleuF: "#1a2c50", blanc: "#f2f4f8", noir: "#16181e"};
const logo4 = (g: G, x: number, y: number, r: number) => {
	g.fillStyle = FF.blanc; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = FF.bleuF; g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.fill();
	g.fillStyle = FF.blanc; g.beginPath(); g.arc(x, y, r * 0.78, 0, 7); g.fill();
	g.fillStyle = FF.bleu; g.font = `900 ${Math.round(r * 1.5)}px "Outfit", "Arial Black", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("4", x + r * 0.03, y + r * 0.08);
};
MODELES_TENUE.ffDD = {
	torse: (g, dos) => {
		fond(g, FF.bleu, 512, 512, 831, 0.05);
		// flancs bleu nuit, liseré blanc, col montant blanc
		g.fillStyle = FF.bleuF; g.beginPath(); g.moveTo(0, 0); g.lineTo(70, 0); g.lineTo(120, 470); g.lineTo(0, 470); g.closePath(); g.fill();
		g.beginPath(); g.moveTo(512, 0); g.lineTo(442, 0); g.lineTo(392, 470); g.lineTo(512, 470); g.closePath(); g.fill();
		couture(g, [[70, 0], [120, 470]], FF.blanc, 4); couture(g, [[442, 0], [392, 470]], FF.blanc, 4);
		g.fillStyle = FF.blanc; g.beginPath(); g.ellipse(256, 0, 110, 30, 0, 0, Math.PI); g.fill();
		if (!dos) logo4(g, 256, 160, 62);
		else logo4(g, 256, 150, 44);
		g.fillStyle = FF.noir; g.fillRect(0, 470, 512, 42); g.fillStyle = "#8a8e98"; g.fillRect(0, 470, 512, 4);
	},
	cote: (g) => {fond(g, FF.bleuF, 256, 512, 833, 0.05); couture(g, [[128, 0], [128, 470]], FF.blanc, 3); g.fillStyle = FF.noir; g.fillRect(0, 470, 256, 42);},
	manche: (g) => {fond(g, FF.bleu, 256, 396, 835, 0.05); g.fillStyle = FF.bleuF; g.fillRect(0, 0, 256, 40); couture(g, [[0, 40], [256, 40]], FF.blanc, 4);
		g.fillStyle = FF.bleuF; g.fillRect(0, 318, 256, 78); couture(g, [[0, 318], [256, 318]], FF.blanc, 4);},
	jambe: (g) => {fond(g, FF.bleu, 256, 512, 837, 0.05); couture(g, [[200, 0], [200, 330]], FF.blanc, 3);
		g.fillStyle = FF.bleuF; g.fillRect(0, 330, 256, 182); couture(g, [[0, 330], [256, 330]], FF.blanc, 4); g.fillStyle = FF.noir; g.fillRect(0, 494, 256, 18);},
};

// ================================================================ la Chose : plaques de roche orange, slip bleu
const CH = {roc: "#d27632", rocC: "#e8954e", rocF: "#8a3e14", fente: "#4a1e08", bleu: "#2a52a8", bleuF: "#1a3470"};
/** Plaques de roche : cellules polygonales (grille déformée), fentes sombres, arête claire en haut et ombre en bas de chaque plaque. */
export const roche = (g: G, x0: number, y0: number, w: number, h: number, seed: number, pas = 64) => {
	const r = alea(seed), nx = Math.ceil(w / pas) + 1, ny = Math.ceil(h / pas) + 1;
	const P: [number, number][][] = [];
	for (let j = 0; j <= ny; j++) {P.push([]); for (let i = 0; i <= nx; i++) P[j].push([x0 + i * pas + (r() - 0.5) * pas * 0.7 - (j % 2) * pas * 0.5, y0 + j * pas + (r() - 0.5) * pas * 0.6]);}
	g.fillStyle = CH.fente; g.fillRect(x0, y0, w, h);
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
		const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], k = 0.86 + r() * 0.26;
		const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
		const s = (p: [number, number], f: number): [number, number] => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f];
		g.fillStyle = nuance(CH.roc, k); g.beginPath(); q.map((p) => s(p, 0.9)).forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
		// arête claire (haut-gauche) et ombre (bas-droite)
		g.strokeStyle = nuance(CH.rocC, k); g.lineWidth = 4; g.beginPath(); const a = s(q[3], 0.84), b = s(q[0], 0.84), c = s(q[1], 0.84); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke();
		g.strokeStyle = nuance(CH.rocF, k); g.lineWidth = 4; g.beginPath(); const d = s(q[1], 0.84), e = s(q[2], 0.84), f = s(q[3], 0.84); g.moveTo(d[0], d[1]); g.lineTo(e[0], e[1]); g.lineTo(f[0], f[1]); g.stroke();
	}
};
MODELES_TENUE.choseDD = {
	torse: (g, dos) => {
		roche(g, 0, 0, 512, 512, dos ? 843 : 841, 70);
		g.fillStyle = CH.bleu; g.fillRect(0, 456, 512, 56); g.fillStyle = CH.bleuF; g.fillRect(0, 456, 512, 6);
		if (!dos) {g.fillStyle = "#f2f4f8"; g.beginPath(); g.arc(256, 484, 22, 0, 7); g.fill(); g.fillStyle = CH.bleu; g.font = '900 32px "Outfit", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("4", 257, 486);}
	},
	cote: (g) => {roche(g, 0, 0, 256, 512, 845, 64); g.fillStyle = CH.bleu; g.fillRect(0, 456, 256, 56);},
	manche: (g) => {roche(g, 0, 0, 256, 396, 847, 58);},
	jambe: (g) => {roche(g, 0, 0, 256, 512, 849, 58); g.fillStyle = CH.bleu; g.fillRect(0, 0, 256, 120); g.fillStyle = CH.bleuF; g.fillRect(0, 114, 256, 6);},
};
export const ROC_CHOSE = CH.roc;

// ================================================================ Spider-Man
const SP = {rouge: "#c81820", rougeF: "#8a0c12", bleu: "#1c3a9a", bleuF: "#10245e", toile: "#14080a"};
/** Toile d'araignée : rayons depuis (cx, cy) et arcs festonnés entre les rayons. */
export const toileAraignee = (g: G, cx: number, cy: number, R: number, nRay = 14, nArc = 9, lw = 2.2, c = SP.toile, a0 = 0) => {
	g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round";
	const ang = Array.from({length: nRay}, (_, i) => a0 + (i / nRay) * Math.PI * 2);
	for (const a of ang) {g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();}
	for (let k = 1; k <= nArc; k++) {
		const r = (k / nArc) * R;
		g.beginPath();
		for (let i = 0; i < nRay; i++) {
			const a = ang[i], b = ang[(i + 1) % nRay] + (i === nRay - 1 ? Math.PI * 2 : 0), m = (a + b) / 2;
			const p0 = [cx + Math.cos(a) * r, cy + Math.sin(a) * r], p1 = [cx + Math.cos(b) * r, cy + Math.sin(b) * r], pm = [cx + Math.cos(m) * r * 0.86, cy + Math.sin(m) * r * 0.86];
			if (i === 0) g.moveTo(p0[0], p0[1]);
			g.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]);
		}
		g.stroke();
	}
};
const araignee = (g: G, x: number, y: number, s: number, c = SP.toile) => {
	g.fillStyle = c; g.strokeStyle = c; g.lineCap = "round";
	g.beginPath(); g.ellipse(x, y - s * 0.32, s * 0.2, s * 0.26, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + s * 0.22, s * 0.16, s * 0.34, 0, 0, 7); g.fill();
	g.lineWidth = s * 0.07;
	for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
		const y0 = y - s * 0.42 + i * s * 0.12, kx = sx * s * (0.5 + i * 0.05);
		g.beginPath(); g.moveTo(x + sx * s * 0.1, y0); g.lineTo(x + kx, y0 + (i < 2 ? -s * 0.3 : s * 0.2)); g.lineTo(x + kx * 1.2, y0 + (i < 2 ? -s * 0.05 : s * 0.55)); g.stroke();
	}
};
MODELES_TENUE.spideyDD = {
	torse: (g, dos) => {
		g.fillStyle = SP.rouge; g.fillRect(0, 0, 512, 512); grain(g, 0, 0, 512, 512, 4000, alea(851), 0.04, 2);
		// flancs bleus qui descendent en pointe vers la taille
		g.fillStyle = SP.bleu; g.beginPath(); g.moveTo(0, 120); g.lineTo(110, 200); g.lineTo(150, 512); g.lineTo(0, 512); g.closePath(); g.fill();
		g.beginPath(); g.moveTo(512, 120); g.lineTo(402, 200); g.lineTo(362, 512); g.lineTo(512, 512); g.closePath(); g.fill();
		g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(512, 120); g.lineTo(402, 200); g.lineTo(362, 512); g.lineTo(150, 512); g.lineTo(110, 200); g.lineTo(0, 120); g.closePath(); g.clip();
		toileAraignee(g, 256, dos ? 200 : 150, 520, 18, 12, 2.4);
		g.restore();
		g.strokeStyle = SP.toile; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 120); g.lineTo(110, 200); g.lineTo(150, 512); g.moveTo(512, 120); g.lineTo(402, 200); g.lineTo(362, 512); g.stroke();
		if (!dos) araignee(g, 256, 170, 92); else {araignee(g, 256, 230, 170, "#c81820"); g.save(); g.globalAlpha = 1; araignee(g, 256, 230, 150, SP.rougeF); g.restore();}
	},
	cote: (g) => {g.fillStyle = SP.bleu; g.fillRect(0, 0, 256, 512); g.fillStyle = SP.rouge; g.fillRect(0, 0, 256, 130); g.save(); g.beginPath(); g.rect(0, 0, 256, 130); g.clip(); toileAraignee(g, 128, -40, 300, 10, 6, 2.2); g.restore();},
	manche: (g) => {
		g.fillStyle = SP.rouge; g.fillRect(0, 0, 256, 396);
		// bande bleue sur l'extérieur du bras (milieu de la toile), le reste rouge à toile
		g.fillStyle = SP.bleu; g.fillRect(0, 130, 256, 150);
		g.save(); g.beginPath(); g.rect(0, 0, 256, 130); g.rect(0, 280, 256, 116); g.clip(); toileAraignee(g, 128, 60, 520, 12, 14, 2.2); g.restore();
		g.strokeStyle = SP.toile; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 130); g.lineTo(256, 130); g.moveTo(0, 280); g.lineTo(256, 280); g.stroke();
	},
	jambe: (g) => {
		g.fillStyle = SP.bleu; g.fillRect(0, 0, 256, 512);
		g.fillStyle = SP.rouge; g.beginPath(); g.moveTo(0, 300); g.lineTo(128, 250); g.lineTo(256, 300); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath(); g.fill();
		g.save(); g.beginPath(); g.moveTo(0, 300); g.lineTo(128, 250); g.lineTo(256, 300); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath(); g.clip(); toileAraignee(g, 128, 520, 300, 10, 8, 2.2); g.restore();
		g.strokeStyle = SP.toile; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 300); g.lineTo(128, 250); g.lineTo(256, 300); g.stroke();
	},
};
export const ROUGE_SPIDEY = SP.rouge;

// ================================================================ la Torche en feu (orange) et la variante verte
/** Peau de flammes : dégradé vertical (cœur clair → bords foncés) et langues qui montent. `pal` = [cœur, milieu, bord, fond]. */
const flammes = (g: G, w: number, h: number, seed: number, pal: string[]) => {
	// (20/12, retour de Sacha « plate ») cœur jaune-blanc au centre de chaque pièce, orange puis rouge vers les bords : la silhouette se lit
	// par ses bords plus sombres ; langues claires qui montent ; rendu émissif par `Embrase`.
	g.fillStyle = pal[2]; g.fillRect(0, 0, w, h);
	const d = g.createRadialGradient(w / 2, h * 0.58, 4, w / 2, h * 0.58, Math.max(w, h) * 0.62);
	d.addColorStop(0, pal[0]); d.addColorStop(0.42, pal[1]); d.addColorStop(0.8, pal[2]); d.addColorStop(1, pal[3]);
	g.fillStyle = d; g.fillRect(0, 0, w, h);
	const r = alea(seed);
	g.globalAlpha = 0.35;
	for (let i = 0; i < 16; i++) {
		const x = w * (0.15 + r() * 0.7), y = h * (0.5 + r() * 0.6), lw = 10 + r() * 18, hh = 80 + r() * 160;
		g.fillStyle = pal[0]; g.beginPath(); g.moveTo(x - lw, y); g.quadraticCurveTo(x - lw * 0.3, y - hh * 0.5, x + (r() - 0.5) * 16, y - hh); g.quadraticCurveTo(x + lw * 0.3, y - hh * 0.5, x + lw, y); g.closePath(); g.fill();
	}
	g.globalAlpha = 1;
};
const PAL_ORANGE = ["#fffbe0", "#ffc83a", "#ff6a14", "#b8240a"], PAL_VERT = ["#f6ffe8", "#b8ff60", "#3ac83a", "#127a24"];
for (const [nom, pal, s] of [["torcheFeuDD", PAL_ORANGE, 861], ["torcheVertDD", PAL_VERT, 871]] as const) {
	MODELES_TENUE[nom] = {
		torse: (g, dos) => flammes(g, 512, 512, s + (dos ? 1 : 0), [...pal]),
		cote: (g) => flammes(g, 256, 512, s + 2, [...pal]),
		manche: (g) => flammes(g, 256, 396, s + 3, [...pal]),
		jambe: (g) => flammes(g, 256, 512, s + 4, [...pal]),
	};
}
export const FEU_TORCHE = {orange: PAL_ORANGE, vert: PAL_VERT};
