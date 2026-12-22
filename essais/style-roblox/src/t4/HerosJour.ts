// Essai « style Moussa City », 2ᵉ banc (21/12/2026) : un héros de test SANS série, en tenue claire et vive, de jour (cour de « La lame
// rouge »), pour juger le contour, les yeux agrandis, la lumière de face et le flou du fond hors de la nuit (banc `TestHerosJour`).
// Corps t4 habituel, coiffure validée `animeVaren` en brun, œil 20 (celui d'Aurel) recoloré ambre par l'ALIAS `herojour` ; le style
// Anime Cube vient de `styleAC` (alias `herojourac` / `herojouracs`). Tenue peinte `heroJour` : blouson court vermillon ouvert sur un
// t-shirt blanc, col montant et poignets bleu franc, bande blanche le long des manches, pantalon sable, baskets blanches à semelle
// bleue (autre forme que le sweat à capuche et les épaulettes du héros de Moussa ; aucune ombre peinte, aucun logo).
import {Tenue4} from "./Perso4";
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_TENUE} from "./Tenues4";
import {aliasVisage} from "./VisagesPont";
import type {Eclairage4Props} from "./Eclairage4";
import {ECL_LR} from "./LieuxLameRouge";
import {eclAC, styleAC} from "./StyleAC";

const C = {blouson: "#e2482a", blanc: "#f6f3ec", bleu: "#2a64d6", sable: "#e6d6b2", semelle: "#2a64d6"};
const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.05); grain(g, 0, 0, w, h, Math.round(w * h / 60), alea(seed), 0.04, 2);};
MODELES_TENUE.heroJour = {
	torse: (g, dos) => {
		fond(g, C.blouson, 512, 512, 301);
		if (!dos) {
			// t-shirt blanc dans l'ouverture du blouson (plus large en bas), fermeture éclair des deux pans en liseré bleu
			g.fillStyle = C.blanc; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(334, 512); g.lineTo(178, 512); g.closePath(); g.fill();
			g.strokeStyle = C.bleu; g.lineWidth = 10;
			for (const [a, b] of [[206, 178], [306, 334]]) {g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 512); g.stroke();}
			// encolure ronde du t-shirt
			g.strokeStyle = nuance(C.blanc, 0.86); g.lineWidth = 6; g.beginPath(); g.arc(256, -10, 52, 0.15, Math.PI - 0.15); g.stroke();
			// poches de poitrine : rabats cousus
			g.strokeStyle = nuance(C.blouson, 0.78); g.lineWidth = 5;
			for (const x of [92, 420]) {g.beginPath(); g.roundRect(x - 50, 150, 100, 70, 8); g.stroke();}
		}
		// col montant bleu (peint en haut de la pièce) et bas du blouson côtelé bleu
		g.fillStyle = C.bleu; g.fillRect(0, 0, 512, 30); if (!dos) {g.fillStyle = C.blanc; g.fillRect(206, 0, 100, 30);}
		g.fillStyle = C.bleu; g.fillRect(0, 456, 512, 56); if (!dos) {g.fillStyle = C.blanc; g.beginPath(); g.moveTo(178 + 3, 456); g.lineTo(334 - 3, 456); g.lineTo(334, 512); g.lineTo(178, 512); g.closePath(); g.fill();}
		g.strokeStyle = nuance(C.bleu, 0.8); g.lineWidth = 3; for (let x = 8; x < 512; x += 16) {g.beginPath(); g.moveTo(x, 462); g.lineTo(x, 508); g.stroke();}
		if (dos) {g.fillStyle = C.blanc; g.fillRect(0, 70, 512, 16);}
	},
	cote: (g) => {fond(g, C.blouson, 256, 512, 303); g.fillStyle = C.bleu; g.fillRect(0, 0, 256, 30); g.fillRect(0, 456, 256, 56);},
	manche: (g) => {
		// manche longue vermillon, bande blanche sur le dessus, poignet côtelé bleu
		fond(g, C.blouson, 256, 396, 305);
		g.fillStyle = C.blanc; g.fillRect(108, 0, 40, 330);
		g.fillStyle = C.bleu; g.fillRect(0, 330, 256, 66);
		g.strokeStyle = nuance(C.bleu, 0.8); g.lineWidth = 3; for (let x = 8; x < 256; x += 16) {g.beginPath(); g.moveTo(x, 336); g.lineTo(x, 390); g.stroke();}
	},
	jambe: (g) => {
		fond(g, C.sable, 256, 512, 307);
		g.strokeStyle = nuance(C.sable, 0.85); g.lineWidth = 4; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 420); g.stroke();
		// basket blanche à semelle bleue
		g.fillStyle = C.blanc; g.fillRect(0, 420, 256, 92);
		g.fillStyle = C.semelle; g.fillRect(0, 488, 256, 24);
		g.strokeStyle = nuance(C.blanc, 0.8); g.lineWidth = 4; for (const y of [440, 458]) {g.beginPath(); g.moveTo(80, y); g.lineTo(176, y); g.stroke();}
	},
};

aliasVisage("aurel", "herojour", {teinte: 34, sat: 1.0});

const BASE: Tenue4 = {visageImage: "tete-herojour-1", visageYeuxY: -0.0758, visageBoucheY: -0.05, peau: "#fcdfd0", iris: "#e0a040",
	cheveux: "#22140e", cheveux2: "#5a3420", coiffure: "animeVaren", habit: {type: "mesure", modele: "heroJour", c1: C.blouson}};
/** Héros sans les options. */
export const HEROS_JOUR: Tenue4 = BASE;
/** Héros style Anime Cube (`StyleAC`) : yeux détaillés agrandis, et avec l'œil simplifié. */
export const HEROS_JOUR_MC: Tenue4 = styleAC(BASE);
export const HEROS_JOUR_SIMPLE: Tenue4 = styleAC(BASE, {simple: true});

type P = Partial<Eclairage4Props>;
/** Lumière de l'essai, de jour : `eclAC` sur la cour (liseré crème par défaut). */
export const eclJourMC = (o: P = {}): P => eclAC(ECL_LR.cour, o);
