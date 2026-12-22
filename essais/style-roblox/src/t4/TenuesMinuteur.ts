// Tenues sur mesure de « Le minuteur » (v17 + v20, ville-absurde, 22/12/2026), habit `{type: "mesure", modele}`. Aucune ombre ni saleté peinte.
// Mêmes repères que TenuesMaisonHaute : torse 512², côté 256×512, manche 256×396, jambe 256×512, jupe 1024×512 (HAUT du canevas = ourlet).
import {G, alea, grain, nuance} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";
import {bande, bouton, fond, modeleEte, peauNue} from "./TenuesPont";

const poly = (g: G, pts: [number, number][], c: string) => {g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();};
const etoile = (g: G, x: number, y: number, r: number, c: string) => poly(g, Array.from({length: 10}, (_, i) => {const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k] as [number, number];}), c);
const cotes = (g: G, x: number, y: number, w: number, h: number, c: string, pas = 12) => {g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 0; i < w; i += pas) {g.fillStyle = nuance(c, 0.88); g.fillRect(x + i, y, pas / 3, h);}};

// ---------------------------------------------------------------- Hugo : sweat à capuche vert sapin, cordons blancs, jean brut, baskets blanches
const hugo = (nom: string, sweat: string, jean: string, mouille = false) => {
	const cote = nuance(sweat, 0.82);
	const reflets = (g: G, w: number, h: number, seed: number) => {if (!mouille) return; const r = alea(seed); for (let i = 0; i < 70; i++) {g.fillStyle = `rgba(190,215,255,${0.10 + r() * 0.16})`; const x = r() * w, y = r() * h; g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 5 + r() * 14, 0, 0, 7); g.fill();}};
	MODELES_TENUE[nom] = {
		torse: (g, dos) => {
			fond(g, sweat, 512, 512, 1001); grain(g, 0, 0, 512, 512, 2500, alea(1002), 0.05, 2);
			if (!dos) {
				g.fillStyle = cote; g.beginPath(); g.ellipse(256, 0, 118, 70, 0, 0, Math.PI); g.fill();
				g.fillStyle = "#e9e6de"; g.beginPath(); g.ellipse(256, 0, 84, 46, 0, 0, Math.PI); g.fill();      // col de t-shirt
				g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineCap = "round";                               // cordons
				for (const s of [-1, 1]) {g.beginPath(); g.moveTo(256 + 54 * s, 58); g.quadraticCurveTo(256 + 46 * s, 140, 256 + 52 * s, 214); g.stroke(); g.fillStyle = "#d8d8d4"; g.fillRect(256 + 52 * s - 8, 212, 16, 34);}
				g.strokeStyle = cote; g.lineWidth = 6; g.beginPath(); g.moveTo(118, 388); g.lineTo(150, 312); g.lineTo(362, 312); g.lineTo(394, 388); g.stroke();   // poche kangourou
				g.beginPath(); g.moveTo(118, 388); g.lineTo(394, 388); g.stroke();
			} else {poly(g, [[150, 0], [362, 0], [330, 150], [256, 196], [182, 150]], cote); poly(g, [[168, 0], [344, 0], [316, 130], [256, 168], [196, 130]], nuance(sweat, 1.08));}
			cotes(g, 0, 464, 512, 48, cote, 14); reflets(g, 512, 512, 1003);
		},
		cote: (g) => {fond(g, sweat, 256, 512, 1004); cotes(g, 0, 464, 256, 48, cote, 14); reflets(g, 256, 512, 1005);},
		manche: (g) => {fond(g, sweat, 256, 396, 1006); cotes(g, 0, 340, 256, 56, cote, 14); reflets(g, 256, 396, 1007);},
		jambe: (g) => {
			fond(g, jean, 256, 512, 1008); g.fillStyle = nuance(jean, 1.14); for (let x = 20; x < 256; x += 36) g.fillRect(x, 0, 2, 420);
			g.strokeStyle = "#c98d3a"; g.lineWidth = 3; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 404); g.stroke(); g.setLineDash([]);
			g.fillStyle = nuance(jean, 1.2); g.fillRect(0, 394, 256, 12);
			g.fillStyle = "#f4f4f2"; g.fillRect(0, 412, 256, 80); g.fillStyle = "#cfd2d8"; g.fillRect(0, 486, 256, 26);
			g.fillStyle = "#c4c8d0"; for (const y of [424, 442, 460]) g.fillRect(96, y, 64, 6);
			reflets(g, 256, 512, 1009);
		},
	};
};
hugo("moHugo", "#1f5a3e", "#26385e");
hugo("moHugoTrempe", "#12402c", "#182542", true);
hugo("moSweatLila", "#e6b23c", "#3a5c94");   // Lila ~17 ans : sweat jaune miel

// ---------------------------------------------------------------- Lila : gilet jaune pâle sur robe bleu ciel, collants blancs, chaussures rouges
const L = {gilet: "#f7e28a", bord: "#e8cc5a", robe: "#8ecbf2", rouge: "#d8342c", collant: "#fbfbf9"};
const giletTorse = (g: G, dos: boolean) => {
	fond(g, L.gilet, 512, 512, 1011);
	if (!dos) {
		poly(g, [[170, 0], [342, 0], [310, 512], [202, 512]], L.robe);
		g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(214, 16, 52, 36, 0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(298, 16, 52, 36, -0.25, 0, 7); g.fill();   // col claudine
		g.strokeStyle = L.bord; g.lineWidth = 18; g.beginPath(); g.moveTo(170, 0); g.lineTo(202, 512); g.moveTo(342, 0); g.lineTo(310, 512); g.stroke();
		for (const y of [160, 250, 340]) bouton(g, 160, y, "#ffffff", 12);
		etoile(g, 394, 150, 26, "#f2b21c");
	}
	cotes(g, 0, 470, dos ? 512 : 190, 42, L.bord, 14); if (!dos) cotes(g, 322, 470, 190, 42, L.bord, 14);
};
MODELES_TENUE.moLila = {
	torse: giletTorse,
	cote: (g) => {fond(g, L.gilet, 256, 512, 1012); cotes(g, 0, 470, 256, 42, L.bord, 14);},
	manche: (g) => {fond(g, L.gilet, 256, 396, 1013); cotes(g, 0, 348, 256, 48, L.bord, 14);},
	jambe: (g) => {fond(g, L.collant, 256, 512, 1014); g.fillStyle = L.rouge; g.fillRect(0, 436, 256, 76); g.fillStyle = "#ffffff"; g.fillRect(0, 494, 256, 18); g.fillStyle = L.rouge; g.fillRect(0, 414, 256, 14); bouton(g, 128, 421, "#f4d060", 8);},
};
MODELES_JUPE.moLila = (g) => {fond(g, L.robe, 1024, 512, 1015); g.fillStyle = "#ffffff"; g.fillRect(0, 14, 1024, 20); g.fillStyle = nuance(L.robe, 0.9); g.fillRect(0, 34, 1024, 8); const r = alea(1016); for (let i = 0; i < 60; i++) {g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.arc(r() * 1024, 80 + r() * 420, 6, 0, 7); g.fill();}};

// ---------------------------------------------------------------- Lila en pyjama bleu nuit à étoiles jaunes, chaussons
const nuitEtoilee = (g: G, w: number, h: number, seed: number) => {fond(g, "#20306a", w, h, seed); const r = alea(seed + 3); for (let i = 0; i < Math.round(w * h / 4200); i++) etoile(g, r() * w, r() * h, 9 + r() * 7, "#ffd84a");};
MODELES_TENUE.moPyjama = {
	torse: (g, dos) => {nuitEtoilee(g, 512, 512, 1021); if (!dos) {poly(g, [[196, 0], [256, 90], [316, 0]], "#f2caa8"); poly(g, [[150, 0], [214, 0], [256, 96], [200, 80]], "#3c52a0"); poly(g, [[362, 0], [298, 0], [256, 96], [312, 80]], "#3c52a0"); for (const y of [160, 250, 340]) bouton(g, 256, y, "#ffffff", 10);} bande(g, 488, 24, 512, "#3c52a0");},
	cote: (g) => {nuitEtoilee(g, 256, 512, 1022);},
	manche: (g) => {nuitEtoilee(g, 256, 396, 1023); bande(g, 364, 32, 256, "#3c52a0");},
	jambe: (g) => {nuitEtoilee(g, 256, 512, 1024); bande(g, 404, 26, 256, "#3c52a0"); g.fillStyle = "#f2caa8"; g.fillRect(0, 430, 256, 14); g.fillStyle = "#f0a0b4"; g.fillRect(0, 444, 256, 68);},
};

// ---------------------------------------------------------------- blouse d'hôpital blanche à pois bleus, pieds nus
const pois = (g: G, w: number, h: number, seed: number) => {fond(g, "#f6f8fc", w, h, seed); g.fillStyle = "#5a93d8"; for (let y = 22, j = 0; y < h; y += 46, j++) for (let x = (j % 2 ? 46 : 14); x < w; x += 64) {g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();}};
export const moBlouse = (peau: string) => {
	MODELES_JUPE.moBlouse = (g) => {pois(g, 1024, 512, 1031); g.fillStyle = "#7fb0e6"; g.fillRect(0, 0, 1024, 20);};
	return modeleEte("moBlouse", peau, (p) => ({
		torse: (g, dos) => {pois(g, 512, 512, 1032); if (!dos) {g.fillStyle = p; g.beginPath(); g.ellipse(256, 0, 92, 58, 0, 0, Math.PI); g.fill(); g.strokeStyle = "#7fb0e6"; g.lineWidth = 12; g.beginPath(); g.ellipse(256, 0, 96, 62, 0, 0.04, Math.PI - 0.04); g.stroke();}},
		cote: (g) => {pois(g, 256, 512, 1033);},
		manche: (g, pe) => {peauNue(g, 0, 0, 256, 396, pe, 1034); pois(g, 256, 170, 1035); bande(g, 160, 16, 256, "#7fb0e6");},
		jambe: (g) => {peauNue(g, 0, 0, 256, 512, p, 1036); pois(g, 256, 120, 1037);},
	}));
};

// ---------------------------------------------------------------- maman : pull mauve, pantalon gris
MODELES_TENUE.moMaman = {
	torse: (g, dos) => {fond(g, "#9a6a8c", 512, 512, 1041); grain(g, 0, 0, 512, 512, 2000, alea(1042), 0.06, 2); if (!dos) {g.fillStyle = "#eec2a0"; g.beginPath(); g.ellipse(256, 0, 100, 62, 0, 0, Math.PI); g.fill(); g.strokeStyle = "#7e5272"; g.lineWidth = 16; g.beginPath(); g.ellipse(256, 0, 106, 68, 0, 0.04, Math.PI - 0.04); g.stroke();} cotes(g, 0, 458, 512, 54, "#825676", 16);},
	cote: (g) => {fond(g, "#9a6a8c", 256, 512, 1043); cotes(g, 0, 458, 256, 54, "#825676", 16);},
	manche: (g) => {fond(g, "#9a6a8c", 256, 396, 1044); cotes(g, 0, 344, 256, 52, "#825676", 16);},
	jambe: (g) => {fond(g, "#6c7078", 256, 512, 1045); g.fillStyle = "#7c8088"; g.fillRect(126, 0, 4, 420); g.fillStyle = "#3a2e38"; g.fillRect(0, 440, 256, 72);},
};

// ---------------------------------------------------------------- médecin : blouse blanche sur chemise bleue, cravate
MODELES_TENUE.moMedecin = {
	torse: (g, dos) => {fond(g, "#f7f7f5", 512, 512, 1051); if (!dos) {poly(g, [[190, 0], [322, 0], [256, 250]], "#9ec4e6"); poly(g, [[238, 30], [274, 30], [284, 210], [256, 242], [228, 210]], "#2a4a78"); poly(g, [[120, 0], [200, 0], [256, 270], [170, 120]], "#e8e8e4"); poly(g, [[392, 0], [312, 0], [256, 270], [342, 120]], "#e8e8e4"); g.strokeStyle = "#c9c9c4"; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 270); g.lineTo(256, 512); g.stroke(); for (const y of [330, 400, 470]) bouton(g, 276, y, "#cfd3da", 9); g.strokeRect(330, 160, 90, 70); g.fillStyle = "#2a62c0"; g.fillRect(346, 138, 10, 50); g.fillStyle = "#c8262e"; g.fillRect(364, 142, 10, 46);}},
	cote: (g) => {fond(g, "#f7f7f5", 256, 512, 1052);},
	manche: (g) => {fond(g, "#f7f7f5", 256, 396, 1053); bande(g, 364, 10, 256, "#c9c9c4");},
	jambe: (g) => {fond(g, "#41454f", 256, 512, 1054); g.fillStyle = "#f7f7f5"; g.fillRect(0, 0, 256, 90); g.fillStyle = "#c9c9c4"; g.fillRect(0, 86, 256, 6); g.fillStyle = "#1a1a1e"; g.fillRect(0, 440, 256, 72);},
};

// ---------------------------------------------------------------- grand-père : cardigan marron sur chemise crème
const cardigan = (id: string, c: string, bord: string, jambe: string) => {MODELES_TENUE[id] = {
	torse: (g, dos) => {fond(g, c, 512, 512, 1061); for (let x = 12; x < 512; x += 28) {g.fillStyle = "rgba(255,220,180,0.09)"; g.fillRect(x, 0, 6, 512);} if (!dos) {poly(g, [[176, 0], [336, 0], [256, 250]], "#f0e6d0"); poly(g, [[222, 0], [256, 46], [206, 66]], "#e4d8be"); poly(g, [[290, 0], [256, 46], [306, 66]], "#e4d8be"); g.strokeStyle = bord; g.lineWidth = 16; g.beginPath(); g.moveTo(176, 0); g.lineTo(256, 250); g.lineTo(336, 0); g.moveTo(256, 250); g.lineTo(256, 512); g.stroke(); for (const y of [300, 370, 440]) bouton(g, 282, y, "#c8a070", 12);} cotes(g, 0, 470, 512, 42, bord, 14);},
	cote: (g) => {fond(g, c, 256, 512, 1062); cotes(g, 0, 470, 256, 42, bord, 14);},
	manche: (g) => {fond(g, c, 256, 396, 1063); cotes(g, 0, 350, 256, 46, bord, 14);},
	jambe: (g) => {fond(g, jambe, 256, 512, 1064); g.fillStyle = "#4a2e1e"; g.fillRect(0, 440, 256, 72);},
};};
cardigan("moGrandpere", "#7a4e30", "#5e3a22", "#8a806a");
// Lila ~80 ans : cardigan prune, collants clairs
cardigan("moCardiganLila", "#a8567a", "#86405e", "#d8ccc4");
// vieille dame (~80 ans, P2) : grande jupe droite en lainage bleu ardoise, ourlet sombre, fines rayures
MODELES_JUPE.moJupeVieille = (g) => {fond(g, "#4a5272", 1024, 512, 1067); for (let x = 0; x < 1024; x += 46) {g.fillStyle = "rgba(220,225,245,0.13)"; g.fillRect(x, 0, 6, 512); g.fillStyle = "rgba(20,20,40,0.22)"; g.fillRect(x + 22, 0, 4, 512);} g.fillStyle = "#333a56"; g.fillRect(0, 12, 1024, 34);};

// ---------------------------------------------------------------- Lila aux autres âges : le gilet jaune reste
/** Ado : gilet jaune sur robe bleue, jean ; vieille dame : mêmes couleurs, bas longs. */
MODELES_TENUE.moLilaAdo = {
	torse: giletTorse, cote: MODELES_TENUE.moLila.cote, manche: MODELES_TENUE.moLila.manche,
	jambe: (g) => {fond(g, "#4a6ca4", 256, 512, 1071); g.fillStyle = "#5c80b8"; g.fillRect(126, 0, 4, 420); g.fillStyle = L.rouge; g.fillRect(0, 436, 256, 76); g.fillStyle = "#ffffff"; g.fillRect(0, 494, 256, 18);},
};
