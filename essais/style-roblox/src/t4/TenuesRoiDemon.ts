// Tenues du « Roi Démon » (a52, Anime Cube, 21/12/2026), habit `{type: "mesure", modele}` : peintes ici et enregistrées dans
// `MODELES_TENUE` / `MODELES_JUPE` (Tenues4) à l'import, rien de partagé n'est modifié. Repères logiques : torse 512 × 512 (haut =
// épaules ; sur la face avant, x petit = droite du personnage), côté 256 × 512, manche 256 × 512 (main peinte par Tenues4 sous
// y 396), jambe 256 × 512 (pied en bas) ; jupe 1024 × 512 (u 0,5 = devant ; y 0 du canevas = ourlet).
// - Uniforme de l'école de la ville sainte (même coupe pour tous les élèves, couleurs franches) : veste bordeaux à col montant,
//   fermeture centrale à boutons dorés, liseré doré tout autour (col, devant, bas, poignets), écusson au soleil doré sur la poitrine
//   (côté gauche du personnage), pantalon gris anthracite et souliers noirs (`uniformeRD`) ; version fille (`uniformeRDFille`) :
//   même veste, jambes en chaussettes hautes bordeaux foncé et souliers, jupe plissée anthracite 3D (`jupePlisseeRD`).
// - `tenzo` : longue robe ivoire à col rond d'or, étole cramoisie brodée d'or qui descend du cou (deux bandes, soleils au bout),
//   manches larges à revers d'or ; jupe 3D `robeTenzo` (la robe jusqu'aux pieds, l'étole qui continue devant, ourlet d'or).
// - `profRD` : gilet gris sans manches sur chemise bleu pâle, cravate bordeaux, pantalon brun, souliers.
// - `paladinRD` : armure blanche et or (plastron bombé à arête, soleil d'or, ceinture d'or, tassettes), mailles aux flancs, brassards
//   et grèves blancs à cerclages d'or ; gantelets (`gant`) ; casque ouvert, épaulières et cape cramoisie posés par la troupe.
// - `villageoisRD` / `villageoiseRD` : habits de ville propres et vifs (tunique à col et ceinture ; robe à corsage et tablier),
//   couleur passée en `c1`, accent clair.
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE, ModeleTenue} from "./Tenues4";

export const C_RD = {bordeaux: "#6a1e40", bordeauxF: "#4e1230", or: "#e2b24a", orF: "#a87a22", anthracite: "#3a3d44", noir: "#17171b",
	chaussette: "#4a1420", ivoire: "#f1eadb", cramoisi: "#9e1a2a", blanc: "#eef0f2"};
const fond = (g: G, c: string, w: number, h: number, seed: number, t = 0.06) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, t); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.04, 2);};
const bouton = (g: G, x: number, y: number, c: string, r = 11) => {g.fillStyle = nuance(c, 0.55); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, 7); g.fill();};
/** Soleil (emblème de la ville sainte) : disque, anneau, 12 rayons en pointe alternés longs / courts. Aucun logo. */
export const soleil = (g: G, x: number, y: number, r: number, c: string, fonce: string, rayons = 12) => {
	g.save(); g.translate(x, y);
	g.fillStyle = c;
	for (let i = 0; i < rayons; i++) {
		const a = (i / rayons) * Math.PI * 2, L = i % 2 ? r * 1.55 : r * 1.9, w = 0.17;
		g.beginPath(); g.moveTo(Math.cos(a - w) * r * 1.05, Math.sin(a - w) * r * 1.05); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + w) * r * 1.05, Math.sin(a + w) * r * 1.05); g.closePath(); g.fill();
	}
	g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
	g.strokeStyle = fonce; g.lineWidth = Math.max(2, r * 0.12); g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.stroke();
	g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(-r * 0.25, -r * 0.25, r * 0.3, 0, 7); g.fill();
	g.restore();
};

// ================================================================ uniforme de l'école
const C = C_RD;
const veste = (seed: number): Pick<ModeleTenue, "torse" | "cote" | "manche"> => ({
	torse: (g, dos) => {
		fond(g, C.bordeaux, 512, 512, seed);
		// col montant (haut de la pièce), plus sombre, liseré d'or sous le col
		g.fillStyle = C.bordeauxF; g.fillRect(0, 0, 512, 34); g.fillStyle = C.or; g.fillRect(0, 34, 512, 6);
		if (!dos) {
			// fermeture centrale : deux liserés d'or, boutons dorés (5) ; échancrure du col au milieu
			g.fillStyle = C.bordeaux; g.beginPath(); g.moveTo(236, 0); g.lineTo(276, 0); g.lineTo(262, 34); g.lineTo(250, 34); g.closePath(); g.fill();
			g.fillStyle = C.or; g.fillRect(244, 40, 4, 440); g.fillRect(264, 40, 4, 440);
			for (let i = 0; i < 5; i++) bouton(g, 256, 76 + i * 82, C.or, 12);
			// écusson au soleil sur la poitrine, côté gauche du personnage (x grand) : écu bordeaux foncé bordé d'or
			g.save(); g.translate(384, 140);
			g.fillStyle = C.or; g.beginPath(); g.moveTo(-44, -46); g.lineTo(44, -46); g.lineTo(44, 10); g.quadraticCurveTo(44, 44, 0, 58); g.quadraticCurveTo(-44, 44, -44, 10); g.closePath(); g.fill();
			g.fillStyle = C.bordeauxF; g.beginPath(); g.moveTo(-36, -38); g.lineTo(36, -38); g.lineTo(36, 8); g.quadraticCurveTo(36, 36, 0, 48); g.quadraticCurveTo(-36, 36, -36, 8); g.closePath(); g.fill();
			g.restore();
			soleil(g, 384, 142, 15, C.or, C.orF);
			// poches basses : rabats cousus (piqûre plus sombre), sans ombre peinte
			g.strokeStyle = nuance(C.bordeaux, 0.72); g.lineWidth = 4;
			for (const x of [116, 396]) {g.beginPath(); g.moveTo(x - 56, 360); g.lineTo(x + 56, 360); g.lineTo(x + 50, 384); g.lineTo(x - 50, 384); g.closePath(); g.stroke();}
		} else {
			g.strokeStyle = nuance(C.bordeaux, 0.74); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 40); g.lineTo(256, 480); g.stroke();
			soleil(g, 256, 150, 20, nuance(C.bordeaux, 0.8), nuance(C.bordeaux, 0.7));
		}
		// bas de la veste : bande liserée d'or
		g.fillStyle = C.or; g.fillRect(0, 480, 512, 6); g.fillStyle = C.bordeauxF; g.fillRect(0, 486, 512, 26);
	},
	cote: (g) => {fond(g, C.bordeaux, 256, 512, seed + 1); g.fillStyle = C.bordeauxF; g.fillRect(0, 0, 256, 34); g.fillStyle = C.or; g.fillRect(0, 34, 256, 6); g.fillRect(0, 480, 256, 6); g.fillStyle = C.bordeauxF; g.fillRect(0, 486, 256, 26);},
	manche: (g) => {
		fond(g, C.bordeaux, 256, 396, seed + 2);
		g.strokeStyle = nuance(C.bordeaux, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 20); g.lineTo(132, 310); g.stroke();
		// poignet : revers bordeaux foncé bordé d'or, deux boutons dorés
		g.fillStyle = C.or; g.fillRect(0, 318, 256, 6); g.fillStyle = C.bordeauxF; g.fillRect(0, 324, 256, 66); g.fillStyle = C.or; g.fillRect(0, 388, 256, 8);
		bouton(g, 96, 356, C.or, 8); bouton(g, 160, 356, C.or, 8);
	},
});
const souliers = (g: G) => {g.fillStyle = C.noir; g.fillRect(0, 428, 256, 84); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, 432, 256, 8); g.fillStyle = "#0a0a0c"; g.fillRect(0, 496, 256, 16);};
MODELES_TENUE.uniformeRD = {...veste(5201),
	jambe: (g) => {
		fond(g, C.anthracite, 256, 512, 5204);
		g.strokeStyle = nuance(C.anthracite, 0.78); g.lineWidth = 4; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 428); g.stroke(); // pli du pantalon
		souliers(g);
	}};
MODELES_TENUE.uniformeRDFille = {...veste(5211),
	jambe: (g) => {
		// sous la jupe : peau en haut (cuisse, cachée), chaussettes hautes bordeaux foncé à deux rayures d'or sous le genou, souliers
		fond(g, C.chaussette, 256, 512, 5214);
		g.fillStyle = "#f6d8c6"; g.fillRect(0, 0, 256, 190);
		g.fillStyle = C.or; g.fillRect(0, 206, 256, 6); g.fillRect(0, 218, 256, 4);
		souliers(g);
	}};
/** Jupe plissée anthracite (au-dessus du genou) : plis creux réguliers, ourlet à fine rayure bordeaux. */
MODELES_JUPE.jupePlisseeRD = (g) => {
	const W = 1024, H = 512;
	g.fillStyle = C.anthracite; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.05);
	for (let k = 0; k < 28; k++) {const x = (k + 0.5) / 28 * W; g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x - 3, 0, 6, H); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x + 3, 0, 5, H);}
	g.fillStyle = C.bordeaux; g.fillRect(0, 18, W, 8);
	g.fillStyle = nuance(C.anthracite, 0.8); g.fillRect(0, H - 30, W, 30);
};

// ================================================================ le Grand Prêtre Tenzo
/** Étole cramoisie brodée d'or : bande verticale de largeur `l` de (x, y0) à (x, y1), bords d'or, rinceaux en points, soleil au bout. */
const etole = (g: G, x: number, y0: number, y1: number, l: number, bout: boolean) => {
	g.fillStyle = C.cramoisi; g.fillRect(x - l / 2, y0, l, y1 - y0);
	g.fillStyle = C.or; g.fillRect(x - l / 2, y0, 5, y1 - y0); g.fillRect(x + l / 2 - 5, y0, 5, y1 - y0);
	g.fillStyle = "#f2cc6a";
	for (let y = y0 + 22; y < y1 - (bout ? 70 : 10); y += 34) {g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.beginPath(); g.arc(x - 10, y + 17, 2.5, 0, 7); g.arc(x + 10, y + 17, 2.5, 0, 7); g.fill();}
	if (bout) {
		soleil(g, x, y1 - 40, l * 0.2, C.or, C.orF, 10);
		g.fillStyle = C.or; g.fillRect(x - l / 2, y1 - 8, l, 8);
		for (let i = 0; i < 7; i++) {g.fillStyle = i % 2 ? "#f2cc6a" : C.or; g.fillRect(x - l / 2 + 2 + i * (l - 4) / 7, y1, (l - 4) / 7 - 2, 16);}
	}
};
MODELES_TENUE.tenzo = {
	torse: (g, dos) => {
		fond(g, C.ivoire, 512, 512, 5301, 0.05);
		// plis droits de la robe (traits fins, pas d'ombre)
		g.strokeStyle = nuance(C.ivoire, 0.9); g.lineWidth = 3; for (const x of [70, 150, 362, 442]) {g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 4, 512); g.stroke();}
		// col rond d'or (encolure)
		g.fillStyle = C.or; g.fillRect(0, 0, 512, 22); g.fillStyle = "#f2cc6a"; g.fillRect(0, 22, 512, 4);
		if (!dos) {
			// l'étole : deux bandes qui tombent du cou de part et d'autre du milieu (elles continuent sur la jupe)
			etole(g, 196, 0, 512, 64, false); etole(g, 316, 0, 512, 64, false);
			// petite croix de rubans ? non : une agrafe d'or ronde qui réunit l'étole sur la poitrine
			soleil(g, 256, 116, 18, C.or, C.orF);
		} else {
			// l'étole passe derrière le cou en une seule bande large qui s'arrête aux omoplates
			g.fillStyle = C.cramoisi; g.beginPath(); g.moveTo(120, 0); g.lineTo(392, 0); g.lineTo(330, 120); g.lineTo(182, 120); g.closePath(); g.fill();
			g.strokeStyle = C.or; g.lineWidth = 5; g.stroke();
			soleil(g, 256, 54, 16, C.or, C.orF);
		}
		// ceinture de cordon d'or à la taille
		g.fillStyle = C.or; g.fillRect(0, 440, 512, 12); g.fillStyle = "#f2cc6a"; g.fillRect(0, 442, 512, 3);
	},
	cote: (g) => {fond(g, C.ivoire, 256, 512, 5302, 0.05); g.fillStyle = C.or; g.fillRect(0, 0, 256, 22); g.fillRect(0, 440, 256, 12);},
	manche: (g) => {
		fond(g, C.ivoire, 256, 396, 5303, 0.05);
		g.strokeStyle = nuance(C.ivoire, 0.9); g.lineWidth = 3; for (const x of [64, 192]) {g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 300); g.stroke();}
		// revers large d'or à bande cramoisie
		g.fillStyle = C.or; g.fillRect(0, 300, 256, 96); g.fillStyle = C.cramoisi; g.fillRect(0, 326, 256, 40);
		g.fillStyle = "#f2cc6a"; for (let x = 16; x < 256; x += 32) {g.beginPath(); g.arc(x, 346, 4, 0, 7); g.fill();}
	},
	jambe: (g) => {fond(g, C.ivoire, 256, 512, 5304, 0.05); g.fillStyle = C.or; g.fillRect(0, 440, 256, 72); g.fillStyle = C.orF; g.fillRect(0, 496, 256, 16);}, // babouches d'or sous la robe
};
/** La robe de Tenzo jusqu'aux pieds : ivoire, plis, l'étole qui continue devant et finit en soleils frangés vers le genou, ourlet d'or. */
MODELES_JUPE.robeTenzo = (g) => {
	const W = 1024, H = 512;
	fond(g, C.ivoire, W, H, 5305, 0.05);
	for (let k = 0; k < 16; k++) {const x = (k + 0.5) / 16 * W; g.fillStyle = "rgba(120,100,70,0.1)"; g.fillRect(x - 2, 0, 4, H);}
	g.fillStyle = C.or; g.fillRect(0, 0, W, 28); g.fillStyle = C.cramoisi; g.fillRect(0, 34, W, 10); g.fillStyle = C.or; g.fillRect(0, 44, W, 4);
	// l'étole : bandes descendantes (y 512 = taille ; finit vers y 190), retournée par three : on la peint « à l'envers »
	g.save(); g.translate(0, H); g.scale(1, -1);
	for (const u of [0.5 - 0.06, 0.5 + 0.06]) etole(g, u * W, 0, 320, 64, true);
	g.restore();
};

// ================================================================ le professeur
MODELES_TENUE.profRD = {
	torse: (g, dos) => {
		const chemise = "#dce8f2", gilet = "#6f737c";
		fond(g, gilet, 512, 512, 5401);
		if (!dos) {
			// chemise dans le V du gilet, col pointu, cravate bordeaux
			g.fillStyle = chemise; g.beginPath(); g.moveTo(150, 0); g.lineTo(362, 0); g.lineTo(256, 250); g.closePath(); g.fill();
			g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(180, 0); g.lineTo(252, 0); g.lineTo(232, 52); g.closePath(); g.fill(); g.beginPath(); g.moveTo(260, 0); g.lineTo(332, 0); g.lineTo(280, 52); g.closePath(); g.fill();
			g.fillStyle = C.bordeaux; g.beginPath(); g.moveTo(244, 8); g.lineTo(268, 8); g.lineTo(272, 34); g.lineTo(240, 34); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(242, 34); g.lineTo(270, 34); g.lineTo(280, 214); g.lineTo(256, 240); g.lineTo(232, 214); g.closePath(); g.fill();
			g.strokeStyle = nuance(C.bordeaux, 0.75); g.lineWidth = 3; for (const y of [80, 130, 180]) {g.beginPath(); g.moveTo(238, y); g.lineTo(274, y - 14); g.stroke();}
			// bords du gilet (piqûre) et boutons
			g.strokeStyle = nuance(gilet, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 250); g.lineTo(256, 470); g.moveTo(362, 0); g.lineTo(256, 250); g.stroke();
			for (const y of [290, 350, 410]) bouton(g, 272, y, "#3a3d44", 9);
			g.strokeStyle = nuance(gilet, 0.75); g.lineWidth = 3; for (const x of [130, 382]) {g.beginPath(); g.moveTo(x - 40, 330); g.lineTo(x + 40, 330); g.stroke();}
		} else {g.fillStyle = nuance(gilet, 0.85); g.fillRect(156, 100, 200, 300); g.fillStyle = "#4a4d55"; g.fillRect(156, 300, 200, 16);}
		g.fillStyle = chemise; g.fillRect(0, 470, 512, 42); // chemise qui dépasse sous le gilet
		g.fillStyle = "#3a2a20"; g.fillRect(0, 486, 512, 26); g.fillStyle = "#b8a070"; g.fillRect(236, 488, 40, 22); // ceinture et boucle
	},
	cote: (g) => {fond(g, "#6f737c", 256, 512, 5402); g.fillStyle = "#dce8f2"; g.fillRect(0, 0, 256, 60); g.fillRect(0, 470, 256, 42); g.fillStyle = "#3a2a20"; g.fillRect(0, 486, 256, 26);},
	manche: (g) => {fond(g, "#dce8f2", 256, 396, 5403, 0.04); g.strokeStyle = "#c4d2de"; g.lineWidth = 3; for (const y of [120, 220]) {g.beginPath(); g.moveTo(30, y); g.quadraticCurveTo(128, y + 16, 226, y); g.stroke();} g.fillStyle = "#ffffff"; g.fillRect(0, 340, 256, 56); bouton(g, 128, 368, "#c8ccd4", 7);},
	jambe: (g) => {fond(g, "#4e4036", 256, 512, 5404); g.strokeStyle = "#3e322a"; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 430); g.stroke(); g.fillStyle = "#2a1c16"; g.fillRect(0, 430, 256, 82); g.fillStyle = "#4a3428"; g.fillRect(0, 434, 256, 6);},
};

// ================================================================ paladins
const plaque = (g: G, x: number, y: number, w: number, h: number, c: string, bord: string) => {g.fillStyle = bord; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + 6, y + 6, w - 12, h - 12); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 6, y + 6, w - 12, 5);};
MODELES_TENUE.paladinRD = {
	torse: (g, dos) => {
		// mailles d'acier aux flancs, plastron blanc bombé (arête centrale), cerclé d'or
		g.fillStyle = "#9ea4ae"; g.fillRect(0, 0, 512, 512);
		g.strokeStyle = "#7c828c"; g.lineWidth = 2; for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < 512; x += 12) {g.beginPath(); g.arc(x, y, 5, 0, Math.PI); g.stroke();}
		g.fillStyle = C.or; g.beginPath(); g.moveTo(40, 0); g.lineTo(472, 0); g.lineTo(456, 400); g.quadraticCurveTo(256, 450, 56, 400); g.closePath(); g.fill();
		g.fillStyle = C.blanc; g.beginPath(); g.moveTo(52, 0); g.lineTo(460, 0); g.lineTo(446, 390); g.quadraticCurveTo(256, 436, 66, 390); g.closePath(); g.fill();
		if (!dos) {
			g.strokeStyle = "#d4d8de"; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 420); g.stroke();
			g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(250, 30, 4, 380);
			// soleil d'or sur la poitrine, rivets d'or au bord
			soleil(g, 256, 170, 40, C.or, C.orF);
			g.fillStyle = C.or; for (const [x, y] of [[80, 40], [432, 40], [86, 340], [426, 340]]) {g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();}
		} else {g.strokeStyle = "#d4d8de"; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 400); g.stroke();}
		// ceinture d'or et tassettes blanches cerclées d'or
		g.fillStyle = C.orF; g.fillRect(0, 410, 512, 30); g.fillStyle = C.or; g.fillRect(0, 412, 512, 24);
		if (!dos) {g.fillStyle = "#fff3c8"; g.fillRect(234, 410, 44, 30); g.fillStyle = C.orF; g.fillRect(244, 418, 24, 14);}
		for (let i = 0; i < 4; i++) plaque(g, 8 + i * 126, 444, 118, 68, C.blanc, C.or);
	},
	cote: (g) => {g.fillStyle = "#9ea4ae"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "#7c828c"; g.lineWidth = 2; for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < 256; x += 12) {g.beginPath(); g.arc(x, y, 5, 0, Math.PI); g.stroke();} g.fillStyle = C.or; g.fillRect(0, 412, 256, 24); plaque(g, 8, 444, 240, 68, C.blanc, C.or);},
	manche: (g) => {
		g.fillStyle = "#9ea4ae"; g.fillRect(0, 0, 256, 396);
		plaque(g, 0, 0, 256, 120, C.blanc, C.or); plaque(g, 0, 124, 256, 80, C.blanc, C.or);
		plaque(g, 0, 236, 256, 160, C.blanc, C.or); // brassard
		g.fillStyle = C.or; g.beginPath(); g.arc(128, 316, 16, 0, 7); g.fill();
	},
	jambe: (g) => {
		g.fillStyle = "#e6e8ec"; g.fillRect(0, 0, 256, 512);
		plaque(g, 0, 0, 256, 120, C.blanc, C.or); // cuissard
		g.fillStyle = C.or; g.beginPath(); g.ellipse(128, 168, 60, 40, 0, 0, 7); g.fill(); g.fillStyle = C.blanc; g.beginPath(); g.ellipse(128, 168, 46, 28, 0, 0, 7); g.fill(); // genouillère
		plaque(g, 0, 210, 256, 220, C.blanc, C.or); // grève
		g.fillStyle = "#8a8f98"; g.fillRect(0, 430, 256, 82); g.fillStyle = C.or; g.fillRect(0, 430, 256, 10); g.fillStyle = "#5a5e66"; g.fillRect(0, 496, 256, 16); // soleret
	},
};

// ================================================================ villageois de la ville sainte
const tunique = (seed: number) => (c1: string): ModeleTenue => ({
	torse: (g, dos) => {
		fond(g, c1, 512, 512, seed);
		g.fillStyle = "#efe6d2"; if (!dos) {g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(256, 96); g.closePath(); g.fill(); g.strokeStyle = nuance(c1, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(206, 0); g.lineTo(256, 96); g.lineTo(306, 0); g.stroke();}
		g.fillStyle = nuance(c1, 1.35); g.fillRect(0, 0, 512, 12);
		g.fillStyle = "#5a3e26"; g.fillRect(0, 392, 512, 30); g.fillStyle = "#c8a050"; g.fillRect(244, 394, 26, 26);
		g.fillStyle = nuance(c1, 0.82); g.fillRect(0, 488, 512, 24);
	},
	cote: (g) => {fond(g, c1, 256, 512, seed + 1); g.fillStyle = "#5a3e26"; g.fillRect(0, 392, 256, 30);},
	manche: (g) => {fond(g, c1, 256, 396, seed + 2); g.fillStyle = nuance(c1, 1.3); g.fillRect(0, 352, 256, 44);},
	jambe: (g) => {fond(g, "#5e5048", 256, 512, seed + 3); g.fillStyle = "#3a2618"; g.fillRect(0, 380, 256, 132); g.fillStyle = "#56402c"; g.fillRect(0, 380, 256, 10);},
});
const robe = (seed: number) => (c1: string): ModeleTenue => ({
	torse: (g, dos) => {
		fond(g, c1, 512, 512, seed);
		if (!dos) {g.fillStyle = "#f4eee2"; g.beginPath(); g.ellipse(256, 0, 90, 50, 0, 0, Math.PI); g.fill(); g.fillStyle = "#f4eee2"; g.fillRect(150, 300, 212, 212); g.strokeStyle = nuance(c1, 0.75); g.lineWidth = 4; g.strokeRect(150, 300, 212, 212);}
		g.fillStyle = nuance(c1, 0.75); g.fillRect(0, 288, 512, 14);
	},
	cote: (g) => {fond(g, c1, 256, 512, seed + 1); g.fillStyle = nuance(c1, 0.75); g.fillRect(0, 288, 256, 14);},
	manche: (g) => {fond(g, c1, 256, 396, seed + 2); g.fillStyle = "#f4eee2"; g.fillRect(0, 350, 256, 46);},
	jambe: (g) => {g.fillStyle = "#3a302c"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#2a1c14"; g.fillRect(0, 400, 256, 112);},
});
/** Couleurs franches des habits de ville (la ville sainte est claire et vive). */
export const COULEURS_VILLE = ["#2f6fb0", "#c8902a", "#3f8a5a", "#b8442e", "#6a4aa0", "#2a8a8a", "#d0703a", "#4a5ab0"];
COULEURS_VILLE.forEach((c, i) => {
	MODELES_TENUE[`villageoisRD${i}`] = tunique(5501 + i * 7)(c);
	MODELES_TENUE[`villageoiseRD${i}`] = robe(5601 + i * 7)(c);
	MODELES_JUPE[`jupeVilleRD${i}`] = (g) => {fond(g, c, 1024, 512, 5701 + i); g.fillStyle = "#f4eee2"; g.fillRect(384, 0, 256, 512); g.fillStyle = nuance(c, 0.75); g.fillRect(0, 0, 1024, 18);};
});

// ================================================================ v2 (21/12/2026, demande de Sacha : inspirés de la vidéo d'origine)
// Gakuran bleu marine de l'original : veste à col montant, liseré BLANC au milieu du devant, aux poignets et au bas de la veste (le col
// blanc bordé est le mantelet 3D `pelerine` + `galon` blanc posé par la troupe), deux rangées de boutons carrés de métal de part et
// d'autre du liseré, petite plaque carrée sur la poitrine (côté gauche du personnage), ceinture noire à boucle carrée ; pantalon noir,
// souliers noirs. `metal` = argent (Haru) ou or (élèves, Aiko). Le marine est assez clair pour rester bleu sous `eclAC`.
export const C_RD2 = {marine: "#2a3560", marineF: "#1e2748", blanc: "#f2f2ee", noir: "#16161c", argent: "#b8bec8", or: "#e2b24a",
	blancTenzo: "#f6f4ee", rouge: "#b01826"};
const carre = (g: G, x: number, y: number, s: number, c: string) => {g.fillStyle = nuance(c, 0.55); g.fillRect(x - s / 2, y - s / 2 + 2, s, s); g.fillStyle = c; g.fillRect(x - s / 2, y - s / 2, s, s); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(x - s / 2 + 2, y - s / 2 + 2, s * 0.4, s * 0.3);};
const gakuran = (metal: string, seed: number): ModeleTenue => ({
	torse: (g, dos) => {
		const M = C_RD2;
		fond(g, M.marine, 512, 512, seed, 0.05);
		g.fillStyle = M.marineF; g.fillRect(0, 0, 512, 30); // col montant
		if (!dos) {
			// liseré blanc du milieu (double), deux rangées de boutons carrés, plaque de poitrine
			g.fillStyle = M.blanc; g.fillRect(249, 30, 14, 360);
			g.fillStyle = M.marine; g.fillRect(254, 30, 4, 360);
			for (let i = 0; i < 4; i++) {carre(g, 222, 80 + i * 80, 20, metal); carre(g, 290, 80 + i * 80, 20, metal);}
			carre(g, 384, 128, 52, nuance(metal, 0.92));
			g.strokeStyle = nuance(metal, 0.7); g.lineWidth = 3; g.strokeRect(362, 106, 44, 44);
		} else {g.strokeStyle = nuance(M.marine, 0.75); g.lineWidth = 3; g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 390); g.stroke();}
		// ceinture noire, boucle carrée de métal
		g.fillStyle = M.noir; g.fillRect(0, 392, 512, 34);
		if (!dos) {g.fillStyle = metal; g.fillRect(234, 390, 44, 38); g.fillStyle = M.noir; g.fillRect(244, 400, 24, 18);}
		// bas de la veste : liseré blanc
		g.fillStyle = M.marine; g.fillRect(0, 426, 512, 60); g.fillStyle = M.blanc; g.fillRect(0, 486, 512, 12); g.fillStyle = M.marineF; g.fillRect(0, 498, 512, 14);
		if (!dos) {g.fillStyle = M.blanc; g.fillRect(249, 426, 14, 60);}
	},
	cote: (g) => {const M = C_RD2; fond(g, M.marine, 256, 512, seed + 1, 0.05); g.fillStyle = M.marineF; g.fillRect(0, 0, 256, 30); g.fillStyle = M.noir; g.fillRect(0, 392, 256, 34); g.fillStyle = M.blanc; g.fillRect(0, 486, 256, 12);},
	manche: (g) => {
		const M = C_RD2;
		fond(g, M.marine, 256, 396, seed + 2, 0.05);
		g.strokeStyle = nuance(M.marine, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(128, 20); g.lineTo(132, 300); g.stroke();
		// poignet : liseré blanc large, revers marine foncé, deux boutons
		g.fillStyle = M.blanc; g.fillRect(0, 312, 256, 14); g.fillStyle = M.marineF; g.fillRect(0, 326, 256, 70);
		carre(g, 100, 360, 14, metal); carre(g, 156, 360, 14, metal);
	},
	jambe: (g) => {
		const M = C_RD2;
		fond(g, M.noir, 256, 512, seed + 3, 0.05);
		g.strokeStyle = "#26262e"; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 430); g.stroke();
		g.fillStyle = "#0c0c10"; g.fillRect(0, 430, 256, 82); g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(0, 434, 256, 6);
	},
});
MODELES_TENUE.gakuranArgent = gakuran(C_RD2.argent, 6101);
MODELES_TENUE.gakuranOr = gakuran(C_RD2.or, 6111);
/** Basque de la veste des filles (jupe 3D courte qui s'évase sur le pantalon, comme Leah dans l'original) : marine, liseré blanc à l'ourlet. */
MODELES_JUPE.basqueRD = (g) => {
	const W = 1024, H = 512;
	fond(g, C_RD2.marine, W, H, 6121, 0.05);
	for (let k = 0; k < 12; k++) {const x = (k + 0.5) / 12 * W; g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x - 2, 0, 4, H);}
	g.fillStyle = C_RD2.blanc; g.fillRect(0, 10, W, 26); g.fillStyle = C_RD2.marineF; g.fillRect(0, 0, W, 10);
	g.fillStyle = C_RD2.blanc; g.fillRect(W / 2 - 7, 0, 14, H); // liseré du milieu qui continue
};

// Tenzo v2 (Malvar de l'original) : robe blanche, grands parements d'or le long du devant (deux larges bandes de l'encolure à l'ourlet),
// gros bouton rond d'or au soleil sur la poitrine, ceinture d'or ; manches blanches à revers d'or. Épaulières / col d'or = mantelet 3D
// (`pelerine` or) et cape rouge (`capeCourte`, doublure or) posés par la troupe.
const parement = (g: G, x: number, y0: number, y1: number, l: number) => {g.fillStyle = C_RD.orF; g.fillRect(x - l / 2, y0, l, y1 - y0); g.fillStyle = C_RD.or; g.fillRect(x - l / 2 + 4, y0, l - 8, y1 - y0); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x - l / 2 + 6, y0, 5, y1 - y0);};
MODELES_TENUE.tenzo2 = {
	torse: (g, dos) => {
		const B = C_RD2.blancTenzo;
		fond(g, B, 512, 512, 6201, 0.04);
		g.strokeStyle = nuance(B, 0.92); g.lineWidth = 3; for (const x of [70, 442]) {g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 3, 512); g.stroke();}
		if (!dos) {
			parement(g, 168, 0, 512, 46); parement(g, 344, 0, 512, 46);
			g.fillStyle = C_RD.or; g.beginPath(); g.arc(256, 150, 30, 0, 7); g.fill(); g.fillStyle = C_RD.orF; g.beginPath(); g.arc(256, 152, 22, 0, 7); g.fill();
			soleil(g, 256, 150, 13, "#f4d27a", C_RD.orF, 10);
		}
		g.fillStyle = C_RD.or; g.fillRect(0, 430, 512, 16);
	},
	cote: (g) => {fond(g, C_RD2.blancTenzo, 256, 512, 6202, 0.04); g.fillStyle = C_RD.or; g.fillRect(0, 430, 256, 16);},
	manche: (g) => {const B = C_RD2.blancTenzo; fond(g, B, 256, 396, 6203, 0.04); g.fillStyle = C_RD.or; g.fillRect(0, 300, 256, 96); g.fillStyle = C_RD.orF; g.fillRect(0, 300, 256, 6);},
	jambe: (g) => {fond(g, C_RD2.blancTenzo, 256, 512, 6204, 0.04); g.fillStyle = "#16161c"; g.fillRect(0, 440, 256, 72);},
};
/** Bas de la robe de Tenzo v2 : blanc jusqu'aux pieds, les deux parements d'or qui continuent devant, ourlet d'or. */
MODELES_JUPE.robeTenzo2 = (g) => {
	const W = 1024, H = 512;
	fond(g, C_RD2.blancTenzo, W, H, 6205, 0.04);
	for (let k = 0; k < 16; k++) {const x = (k + 0.5) / 16 * W; g.fillStyle = "rgba(120,110,90,0.08)"; g.fillRect(x - 2, 0, 4, H);}
	for (const u of [0.5 - 0.075, 0.5 + 0.075]) parement(g, u * W, 0, H, 46);
	g.fillStyle = C_RD.or; g.fillRect(0, 0, W, 24);
};
