// Tenues de « La main vide » (a54, Anime Cube, 22/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import, rien de partagé n'est modifié. Repères (comme TenuesRoiDemon) : torse 512 × 512
// (haut = épaules ; face avant : x petit = droite du personnage), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous
// y 396), jambe 256 × 512 (pied en bas) ; jupe 1024 × 512 (u 0,5 = devant ; y 0 du canevas = ourlet).
// Couleurs FRANCHES et différentes d'un personnage à l'autre (le contour noir disparaît sur du noir) ; teintes de base descendues
// d'un cran : `eclAC` sature (+0,3) et éclaircit (mesures dans docs/episodes/a54-main-vide.md § Personnages).
// - `eliMV` : Eli, tunique courte orange vif à col montant (capuche rabattue modélisée par la troupe), pièce recousue sur la poitrine,
//   ceinture de cuir ; manches courtes, avant-bras bandés de toile sable ; pantalon sable, bandes aux tibias, bottes basses brunes.
// - `naoMV` : Nao, longue veste crème croisée qui laisse l'épaule et le haut de la poitrine DROITS nus (le bandage et les veines s'y
//   voient), liseré bleu franc, large ceinture bleue ; manche gauche crème (la droite est couverte par la coque du bras nu / bandé) ;
//   pantalon bleu ardoise, bottes ; pans de la veste : jupe `manteauNaoMV`.
// - `gamineMV` : la gamine, robe-tablier vert pomme à col blanc, chaussettes blanches, souliers rouges ; jupe `jupeGamineMV`.
// - `costaudMV` : l'homme de la foule, tunique sans manches rouille à col en V, bras nus et brassards de cuir, ceinture large.
// - `vieilleMV` : la vieille dame, robe prune à manches longues, poignets de dentelle ; jupe longue `robeVieilleMV` (châle = pèlerine).
// - `tuniqueMV<i>` / `robeMV<i>` (+ jupe `jupeMV<i>`) : ados du tournoi et foule, 10 couleurs franches `COULEURS_MV`, col, ceinture,
//   manches mi-longues ; `jambeMV<j>` (bas neutre, `BAS_MV`) choisi par la troupe.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE, ModeleTenue} from "./Tenues4";

export const C_MV = {
	orange: "#d8581c", orangeF: "#9a3a10", sable: "#c9a874", sableF: "#9a7c50", cuir: "#5a3620", cuirC: "#a8763a",
	creme: "#e9e7e2", cremeF: "#b8bcc6", bleu: "#1f4fb8", bleuF: "#163a88", ardoise: "#4c6088",
	vert: "#6cb42a", vertF: "#4a8a1a", blanc: "#f4f2ec", rouge: "#c8242c",
	rouille: "#b0502a", rouilleF: "#7a3216", brun: "#5c4a3c",
	prune: "#5e2c5e", pruneF: "#401a42", chale: "#2a62b4",
	peauNao: "#f6dcca", nuit: "#24346e", nuitF: "#18234e",
};
const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.06) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.04, 2);};
const bottes = (g: G, c: string, y = 420) => {g.fillStyle = c; g.fillRect(0, y, 256, 512 - y); g.fillStyle = nuance(c, 1.35); g.fillRect(0, y, 256, 8); g.fillStyle = nuance(c, 0.6); g.fillRect(0, 496, 256, 16);};
/** Bandes de toile enroulées en biais (avant-bras, tibias) de y0 à y1 : bandes claires, bord plus sombre, léger chevauchement. */
const bandes = (g: G, y0: number, y1: number, c: string, seed: number) => {
	const r = alea(seed);
	g.save(); g.beginPath(); g.rect(0, y0, 256, y1 - y0); g.clip();
	g.fillStyle = nuance(c, 0.72); g.fillRect(0, y0, 256, y1 - y0);
	for (let y = y0 - 40; y < y1 + 20; y += 22) {
		const d = (r() - 0.5) * 4;
		g.fillStyle = c; g.beginPath(); g.moveTo(0, y + d); g.lineTo(256, y + 26 + d); g.lineTo(256, y + 44 + d); g.lineTo(0, y + 18 + d); g.closePath(); g.fill();
		g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(0, y + 4 + d); g.lineTo(256, y + 30 + d); g.lineTo(256, y + 34 + d); g.lineTo(0, y + 8 + d); g.closePath(); g.fill();
	}
	g.restore();
	g.fillStyle = nuance(c, 0.6); g.fillRect(0, y0, 256, 4); g.fillRect(0, y1 - 4, 256, 4);
};
const boucle = (g: G, x: number, y: number, w: number, h: number, c: string) => {g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(x - w / 2, y - h / 2, w, h); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x - w / 2, y - h / 2, w, 3);};

// ================================================================ Eli
MODELES_TENUE.eliMV = {
	torse: (g, dos) => {
		const C = C_MV;
		fond(g, C.orange, 512, 512, 7101);
		g.fillStyle = C.orangeF; g.fillRect(0, 0, 512, 30); // col montant (bord du haut)
		if (!dos) {
			// fermeture croisée (bord de la tunique qui part de l'épaule gauche vers la hanche droite), piqûres
			g.strokeStyle = C.orangeF; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 30); g.quadraticCurveTo(250, 200, 150, 380); g.stroke();
			g.strokeStyle = "rgba(255,235,200,0.55)"; g.lineWidth = 2; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(342, 34); g.quadraticCurveTo(262, 204, 162, 384); g.stroke(); g.setLineDash([]);
			// pièce recousue (sable) sur la poitrine, côté gauche du personnage : il n'a pas les moyens d'une tunique neuve
			g.save(); g.translate(400, 170); g.rotate(-0.12); g.fillStyle = C.sable; g.fillRect(-38, -30, 76, 60);
			g.strokeStyle = C.sableF; g.lineWidth = 3; g.setLineDash([6, 6]); g.strokeRect(-32, -24, 64, 48); g.setLineDash([]); g.restore();
		} else {
			g.strokeStyle = nuance(C.orange, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 380); g.stroke();
		}
		// ceinture de cuir à boucle, bas de la tunique plus sombre
		g.fillStyle = C.cuir; g.fillRect(0, 384, 512, 34); if (!dos) boucle(g, 256, 401, 40, 30, C.cuirC);
		g.fillStyle = C.orangeF; g.fillRect(0, 488, 512, 24);
	},
	cote: (g) => {fond(g, C_MV.orange, 256, 512, 7102); g.fillStyle = C_MV.orangeF; g.fillRect(0, 0, 256, 30); g.fillStyle = C_MV.cuir; g.fillRect(0, 384, 256, 34); g.fillStyle = C_MV.orangeF; g.fillRect(0, 488, 256, 24);},
	manche: (g, peau) => {
		// manche courte orange jusqu'au-dessus du coude, avant-bras bandé de toile sable jusqu'au poignet
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396);
		fond(g, C_MV.orange, 256, 170, 7103); g.fillStyle = C_MV.orangeF; g.fillRect(0, 158, 256, 14);
		bandes(g, 232, 394, C_MV.sable, 7104);
	},
	jambe: (g) => {
		fond(g, C_MV.sable, 256, 512, 7105);
		g.strokeStyle = C_MV.sableF; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 300); g.stroke();
		bandes(g, 300, 420, nuance(C_MV.sable, 1.12), 7106);
		bottes(g, C_MV.cuir, 420);
	},
};

// ================================================================ Nao
MODELES_TENUE.naoMV = {
	torse: (g, dos) => {
		const C = C_MV;
		fond(g, C.creme, 512, 512, 7201, 0.05);
		if (!dos) {
			// (22/12/2026) sous la veste qui croise depuis l'épaule gauche : haut intérieur bleu nuit, sans manche à droite ; seule l'épaule
			// droite reste nue (x petit = droite du personnage), du cou au bras : les veines y montent vers la clavicule et le cou
			g.fillStyle = C.nuit; g.beginPath(); g.moveTo(0, 0); g.lineTo(328, 0); g.lineTo(252, 262); g.lineTo(0, 196); g.closePath(); g.fill();
			g.fillStyle = C.peauNao; g.beginPath(); g.moveTo(0, 0); g.lineTo(200, 0); g.lineTo(110, 40); g.lineTo(0, 90); g.closePath(); g.fill();
			g.strokeStyle = C.nuitF; g.lineWidth = 7; g.beginPath(); g.moveTo(202, -4); g.lineTo(110, 40); g.lineTo(-4, 92); g.stroke();
			g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(212, 4); g.lineTo(118, 48); g.lineTo(-4, 102); g.stroke();
			// liseré bleu franc tout le long du bord de la veste (encolure croisée)
			g.strokeStyle = C.bleu; g.lineWidth = 16; g.lineJoin = "round"; g.beginPath(); g.moveTo(336, -4); g.lineTo(256, 270); g.lineTo(-4, 204); g.stroke();
			g.strokeStyle = nuance(C.bleu, 1.5); g.lineWidth = 3; g.beginPath(); g.moveTo(345, -4); g.lineTo(266, 276); g.stroke();
			// pli du croisé
			g.strokeStyle = C.cremeF; g.lineWidth = 3; g.beginPath(); g.moveTo(270, 300); g.lineTo(200, 380); g.stroke();
		} else {
			// dos : l'épaule droite (x grand de dos) nue, liseré
			g.fillStyle = C.peauNao; g.beginPath(); g.moveTo(312, 0); g.lineTo(512, 0); g.lineTo(512, 150); g.closePath(); g.fill();
			g.strokeStyle = C.bleu; g.lineWidth = 16; g.beginPath(); g.moveTo(304, -4); g.lineTo(516, 158); g.stroke();
			g.strokeStyle = C.cremeF; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 120); g.lineTo(256, 380); g.stroke();
		}
		// large ceinture bleue nouée (nœud et pans sur le côté gauche du personnage, devant)
		g.fillStyle = C.bleu; g.fillRect(0, 378, 512, 46); g.fillStyle = C.bleuF; g.fillRect(0, 378, 512, 5); g.fillRect(0, 419, 512, 5);
		if (!dos) {g.fillStyle = C.bleuF; g.beginPath(); g.ellipse(372, 401, 22, 18, 0, 0, 7); g.fill(); g.fillStyle = C.bleu; g.fillRect(352, 410, 18, 80); g.fillRect(376, 410, 16, 66);}
		g.fillStyle = C.cremeF; g.fillRect(0, 500, 512, 12);
	},
	cote: (g) => {fond(g, C_MV.creme, 256, 512, 7202, 0.05); g.fillStyle = C_MV.bleu; g.fillRect(0, 378, 256, 46); g.fillStyle = C_MV.bleuF; g.fillRect(0, 378, 256, 5); g.fillRect(0, 419, 256, 5);},
	manche: (g) => {
		// manche gauche crème jusqu'au poignet, revers bleu (la droite est cachée par la coque du bras nu / bandé)
		fond(g, C_MV.creme, 256, 396, 7203, 0.05);
		g.strokeStyle = C_MV.cremeF; g.lineWidth = 3; for (const y of [150, 250]) {g.beginPath(); g.moveTo(20, y); g.quadraticCurveTo(128, y + 14, 236, y); g.stroke();}
		g.fillStyle = C_MV.bleu; g.fillRect(0, 344, 256, 52); g.fillStyle = nuance(C_MV.bleu, 1.5); g.fillRect(0, 344, 256, 4);
	},
	jambe: (g) => {fond(g, C_MV.ardoise, 256, 512, 7204); g.strokeStyle = nuance(C_MV.ardoise, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 400); g.stroke(); bottes(g, "#4a3020", 400);},
};
/** Pans de la longue veste de Nao (sous la ceinture jusqu'aux genoux) : crème, ouverte devant (liseré bleu des deux côtés de la fente). */
MODELES_JUPE.manteauNaoMV = (g) => {
	const W = 1024, H = 512;
	fond(g, C_MV.creme, W, H, 7205, 0.05);
	g.fillStyle = C_MV.bleu; g.fillRect(0, 0, W, 22); // ourlet
	// fermeture devant : deux bords à liseré bleu qui se recouvrent
	g.fillStyle = C_MV.bleu; g.fillRect(0.5 * W - 8, 0, 14, H); g.fillStyle = C_MV.cremeF; g.fillRect(0.5 * W + 6, 0, 3, H);
	g.strokeStyle = C_MV.cremeF; g.lineWidth = 3; for (const u of [0.2, 0.33, 0.67, 0.8]) {g.beginPath(); g.moveTo(u * W, 0); g.lineTo(u * W + 6, H); g.stroke();}
};

// ================================================================ la gamine
MODELES_TENUE.gamineMV = {
	torse: (g, dos) => {
		fond(g, C_MV.vert, 512, 512, 7301);
		if (!dos) {
			// col claudine blanc, boutons, bretelles du tablier
			g.fillStyle = C_MV.blanc; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 4); g.quadraticCurveTo(256 + s * 120, 0, 256 + s * 150, 30); g.quadraticCurveTo(256 + s * 110, 100, 256, 60); g.closePath(); g.fill();}
			g.strokeStyle = C_MV.vertF; g.lineWidth = 3; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256, 4); g.quadraticCurveTo(256 + s * 120, 0, 256 + s * 150, 30); g.quadraticCurveTo(256 + s * 110, 100, 256, 60); g.stroke();}
			for (const y of [130, 200, 270]) {g.fillStyle = C_MV.blanc; g.beginPath(); g.arc(256, y, 11, 0, 7); g.fill();}
		}
		g.fillStyle = C_MV.vertF; g.fillRect(0, 380, 512, 30); // taille
	},
	cote: (g) => {fond(g, C_MV.vert, 256, 512, 7302); g.fillStyle = C_MV.vertF; g.fillRect(0, 380, 256, 30);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, C_MV.vert, 256, 150, 7303); g.fillStyle = C_MV.blanc; g.fillRect(0, 136, 256, 18);},
	jambe: (g) => {
		g.fillStyle = "#f6d8c6"; g.fillRect(0, 0, 256, 512);
		g.fillStyle = C_MV.blanc; g.fillRect(0, 250, 256, 190); g.fillStyle = "#d8d4ca"; g.fillRect(0, 250, 256, 10);
		g.fillStyle = C_MV.rouge; g.fillRect(0, 440, 256, 72); g.fillStyle = nuance(C_MV.rouge, 0.6); g.fillRect(0, 496, 256, 16);
	},
};
MODELES_JUPE.jupeGamineMV = (g) => {fond(g, C_MV.vert, 1024, 512, 7304); g.fillStyle = C_MV.blanc; g.fillRect(0, 10, 1024, 12); g.strokeStyle = C_MV.vertF; g.lineWidth = 4; for (let k = 0; k < 16; k++) {const x = (k + 0.5) / 16 * 1024; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}};

// ================================================================ l'homme costaud de la foule
MODELES_TENUE.costaudMV = {
	torse: (g, dos) => {
		fond(g, C_MV.rouille, 512, 512, 7401);
		if (!dos) {
			g.fillStyle = "#e8b896"; g.beginPath(); g.moveTo(186, 0); g.lineTo(326, 0); g.lineTo(256, 150); g.closePath(); g.fill(); // col en V
			g.strokeStyle = C_MV.rouilleF; g.lineWidth = 10; g.beginPath(); g.moveTo(180, -4); g.lineTo(256, 158); g.lineTo(332, -4); g.stroke();
			g.strokeStyle = "#a06040"; g.lineWidth = 2; for (let i = 0; i < 14; i++) {const x = 230 + (i % 5) * 12, y = 60 + Math.floor(i / 5) * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 8); g.stroke();} // poils
		}
		g.fillStyle = C_MV.rouilleF; g.fillRect(0, 0, 512, 10);
		g.fillStyle = C_MV.cuir; g.fillRect(0, 360, 512, 60); if (!dos) boucle(g, 256, 390, 56, 44, "#c8a050");
		g.fillStyle = C_MV.rouilleF; g.fillRect(0, 490, 512, 22);
	},
	cote: (g) => {fond(g, C_MV.rouille, 256, 512, 7402); g.fillStyle = C_MV.cuir; g.fillRect(0, 360, 256, 60);},
	manche: (g, peau) => {
		// bras nus : une couture d'emmanchure en haut, brassard de cuir au poignet
		g.fillStyle = peau; g.fillRect(0, 0, 256, 396); g.fillStyle = C_MV.rouille; g.fillRect(0, 0, 256, 26); g.fillStyle = C_MV.rouilleF; g.fillRect(0, 22, 256, 6);
		g.fillStyle = C_MV.cuir; g.fillRect(0, 300, 256, 80); g.fillStyle = C_MV.cuirC; g.fillRect(0, 310, 256, 5); g.fillRect(0, 364, 256, 5);
	},
	jambe: (g) => {fond(g, C_MV.brun, 256, 512, 7403); g.strokeStyle = nuance(C_MV.brun, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 400); g.stroke(); bottes(g, "#3a2618", 410);},
};

// ================================================================ la vieille dame
MODELES_TENUE.vieilleMV = {
	torse: (g, dos) => {
		fond(g, C_MV.prune, 512, 512, 7501);
		if (!dos) {g.fillStyle = C_MV.blanc; g.beginPath(); g.ellipse(256, 0, 70, 40, 0, 0, Math.PI); g.fill(); for (const y of [110, 170, 230, 290]) {g.fillStyle = "#e8d8b0"; g.beginPath(); g.arc(256, y, 9, 0, 7); g.fill();}}
		g.fillStyle = C_MV.pruneF; g.fillRect(0, 370, 512, 20);
	},
	cote: (g) => {fond(g, C_MV.prune, 256, 512, 7502); g.fillStyle = C_MV.pruneF; g.fillRect(0, 370, 256, 20);},
	manche: (g) => {fond(g, C_MV.prune, 256, 396, 7503); g.fillStyle = C_MV.blanc; g.fillRect(0, 352, 256, 44); g.fillStyle = "#d8d0c4"; for (let x = 8; x < 256; x += 20) {g.beginPath(); g.arc(x, 396, 8, Math.PI, 0); g.fill();}},
	jambe: (g) => {g.fillStyle = "#3a2a2a"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#24161a"; g.fillRect(0, 430, 256, 82);},
};
MODELES_JUPE.robeVieilleMV = (g) => {fond(g, C_MV.prune, 1024, 512, 7504); g.fillStyle = C_MV.pruneF; g.fillRect(0, 0, 1024, 26); g.strokeStyle = nuance(C_MV.prune, 0.82); g.lineWidth = 3; for (let k = 0; k < 10; k++) {const x = (k + 0.5) / 10 * 1024; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}};

// ================================================================ ados du tournoi et foule
/** Couleurs franches des habits (ni noir ni sombre : le contour doit se voir). */
export const COULEURS_MV = ["#2a64c8", "#d0402a", "#2f9a4a", "#e0a020", "#7a44b0", "#1f9a9a", "#d86a2a", "#c83a7a", "#4a8ad8", "#8aa82a"];
/** Bas neutres (pantalons) : sable, gris, brun, ardoise. */
export const BAS_MV = ["#b89a6a", "#7a7a82", "#6a4e3a", "#4c6088"];
const tunique = (c1: string, seed: number, bas: string): ModeleTenue => {
	const col = nuance(c1, 0.7), clair = "#f0e8d8";
	return {
		torse: (g, dos) => {
			fond(g, c1, 512, 512, seed);
			g.fillStyle = col; g.fillRect(0, 0, 512, 22);
			if (!dos) {g.fillStyle = clair; g.beginPath(); g.moveTo(216, 0); g.lineTo(296, 0); g.lineTo(256, 70); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(212, 0); g.lineTo(256, 76); g.lineTo(300, 0); g.stroke();}
			g.fillStyle = "#4a3020"; g.fillRect(0, 380, 512, 28); if (!dos) boucle(g, 256, 394, 30, 22, "#c8a050");
			g.fillStyle = col; g.fillRect(0, 492, 512, 20);
		},
		cote: (g) => {fond(g, c1, 256, 512, seed + 1); g.fillStyle = col; g.fillRect(0, 0, 256, 22); g.fillStyle = "#4a3020"; g.fillRect(0, 380, 256, 28);},
		manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, c1, 256, 220, seed + 2); g.fillStyle = col; g.fillRect(0, 206, 256, 14);},
		jambe: (g) => {fond(g, bas, 256, 512, seed + 3); g.strokeStyle = nuance(bas, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 410); g.stroke(); bottes(g, "#3e2a1c", 420);},
	};
};
const robe = (c1: string, seed: number): ModeleTenue => ({
	torse: (g, dos) => {
		fond(g, c1, 512, 512, seed);
		if (!dos) {g.fillStyle = "#f0e8d8"; g.beginPath(); g.ellipse(256, 0, 84, 46, 0, 0, Math.PI); g.fill();}
		g.fillStyle = nuance(c1, 0.7); g.fillRect(0, 360, 512, 22);
	},
	cote: (g) => {fond(g, c1, 256, 512, seed + 1); g.fillStyle = nuance(c1, 0.7); g.fillRect(0, 360, 256, 22);},
	manche: (g, peau) => {g.fillStyle = peau; g.fillRect(0, 0, 256, 396); fond(g, c1, 256, 200, seed + 2); g.fillStyle = "#f0e8d8"; g.fillRect(0, 186, 256, 14);},
	jambe: (g) => {g.fillStyle = "#e8d8c0"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#5a3a26"; g.fillRect(0, 430, 256, 82);},
});
COULEURS_MV.forEach((c, i) => {
	BAS_MV.forEach((b, j) => {MODELES_TENUE[`tuniqueMV${i}-${j}`] = tunique(c, 7601 + i * 13 + j * 3, b);});
	MODELES_TENUE[`robeMV${i}`] = robe(c, 7801 + i * 11);
	MODELES_JUPE[`jupeMV${i}`] = (g) => {fond(g, c, 1024, 512, 7901 + i); g.fillStyle = nuance(c, 0.7); g.fillRect(0, 0, 1024, 18); g.fillStyle = "#f0e8d8"; g.fillRect(0, 22, 1024, 6);};
});
