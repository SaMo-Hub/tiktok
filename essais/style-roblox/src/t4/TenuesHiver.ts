// Tenues d'hiver de « La montagne de cadeaux » (ville-absurde, 17/12/2026), habit `{type: "mesure", modele}` : peintes ici et
// enregistrées dans `MODELES_TENUE` (Tenues4) à l'import. Manteaux de laine sobres (un aplat, une trame, un accent), comme les
// tenues du « mur d'eau ». Repères logiques : torse 512 × 512 (haut = épaules), côté 256 × 512, manche 256 × 512 (main peinte par
// Tenues4 sous y 396), jambe 256 × 512 (pied en bas).
import {G, alea, grain, nuance, trame} from "./Tex4";
import {MODELES_JUPE, MODELES_TENUE} from "./Tenues4";

const fond = (g: G, c: string, w: number, h: number, seed: number) => {g.fillStyle = c; g.fillRect(0, 0, w, h); trame(g, 0, 0, w, h, 4, 0.07); grain(g, 0, 0, w, h, Math.round(w * h / 50), alea(seed), 0.06, 2);};
const bande = (g: G, y: number, h: number, w: number, c: string, lis?: string) => {g.fillStyle = c; g.fillRect(0, y, w, h); if (lis) {g.fillStyle = lis; g.fillRect(0, y, w, 3); g.fillRect(0, y + h - 3, w, 3);}};
/** Bûchette de duffle-coat (bois clair) et sa ganse de cuir. */
const buchette = (g: G, x: number, y: number, cuir: string) => {
	g.strokeStyle = cuir; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 46, y); g.lineTo(x - 8, y); g.moveTo(x + 8, y); g.lineTo(x + 46, y); g.stroke();
	g.fillStyle = "#d8b47a"; g.beginPath(); g.ellipse(x, y, 30, 10, 0, 0, 7); g.fill(); g.fillStyle = "rgba(90,50,20,0.45)"; g.fillRect(x - 26, y + 3, 52, 4);
};
const bouton = (g: G, x: number, y: number, c: string, r = 12) => {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill();};
const poche = (g: G, x: number, y: number, w: number, h: number, c: string) => {g.fillStyle = nuance(c, 0.86); g.fillRect(x, y, w, h); g.strokeStyle = nuance(c, 1.25); g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.setLineDash([]); g.fillStyle = nuance(c, 0.7); g.fillRect(x, y, w, 10);};

// ---------------------------------------------------------------- Léo : duffle-coat bleu canard à bûchettes, capuche dans le dos
const L = {laine: "#2f5470", fonce: "#203c52", cuir: "#4a2a18", pantalon: "#6a4a30", botte: "#3a2418", neige: "#e8eef4"};
MODELES_TENUE.leoManteau = {
	torse: (g, dos) => {
		fond(g, L.laine, 512, 512, 31);
		if (!dos) {
			g.fillStyle = L.fonce; g.fillRect(250, 0, 14, 512); // patte de boutonnage
			for (const y of [120, 230, 340]) buchette(g, 256, y, L.cuir);
			poche(g, 40, 330, 150, 130, L.laine); poche(g, 322, 330, 150, 130, L.laine);
			// col rond plus foncé (l'écharpe 3D passe par-dessus)
			g.fillStyle = L.fonce; g.beginPath(); g.ellipse(256, 0, 170, 60, 0, 0, Math.PI); g.fill();
		} else {
			// capuche rabattue dans le dos
			g.fillStyle = L.fonce; g.beginPath(); g.moveTo(120, 0); g.quadraticCurveTo(256, 300, 392, 0); g.fill();
			g.strokeStyle = nuance(L.laine, 1.3); g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(136, 8); g.quadraticCurveTo(256, 270, 376, 8); g.stroke(); g.setLineDash([]);
		}
		bande(g, 484, 28, 512, L.fonce);
	},
	cote: (g) => {fond(g, L.laine, 256, 512, 33); bande(g, 484, 28, 256, L.fonce);},
	manche: (g) => {fond(g, L.laine, 256, 396, 35); bande(g, 330, 66, 256, L.fonce, nuance(L.laine, 1.25));},
	jambe: (g) => {fond(g, L.pantalon, 256, 512, 37); g.fillStyle = L.botte; g.fillRect(0, 360, 256, 152); g.fillStyle = nuance(L.botte, 1.3); g.fillRect(0, 360, 256, 14);
		// neige sur le bout des bottes
		const r = alea(5); g.fillStyle = L.neige; for (let i = 0; i < 26; i++) {g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * 256, 470 + r() * 40, 6 + r() * 12, 0, 7); g.fill();} g.globalAlpha = 1;},
};

// ---------------------------------------------------------------- papi : long manteau de loden vert sombre, col de velours
const P = {loden: "#4b5a3c", fonce: "#323e28", velours: "#5a3a2a", corne: "#3a2a1e", pantalon: "#3a3634", botte: "#2a201a"};
MODELES_TENUE.papiManteau = {
	torse: (g, dos) => {
		fond(g, P.loden, 512, 512, 41);
		if (!dos) {
			// revers croisés en velours, double boutonnage de corne
			g.fillStyle = P.velours; g.beginPath(); g.moveTo(140, 0); g.lineTo(256, 210); g.lineTo(372, 0); g.closePath(); g.fill();
			g.fillStyle = P.fonce; g.beginPath(); g.moveTo(180, 0); g.lineTo(256, 150); g.lineTo(332, 0); g.closePath(); g.fill();
			g.strokeStyle = P.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 200); g.lineTo(300, 512); g.stroke();
			for (const y of [250, 340, 430]) {bouton(g, 230, y, P.corne, 13); bouton(g, 360, y, P.corne, 13);}
			poche(g, 50, 360, 120, 24, P.loden); poche(g, 360, 380, 110, 22, P.loden);
		} else {g.fillStyle = P.velours; g.fillRect(150, 0, 212, 34); g.strokeStyle = P.fonce; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 260); g.lineTo(256, 512); g.stroke(); g.fillStyle = P.fonce; g.fillRect(140, 300, 232, 30); bouton(g, 160, 315, P.corne, 9); bouton(g, 352, 315, P.corne, 9);}
	},
	cote: (g) => fond(g, P.loden, 256, 512, 43),
	manche: (g) => {fond(g, P.loden, 256, 396, 45); bande(g, 320, 76, 256, P.fonce); bouton(g, 128, 356, P.corne, 9);},
	jambe: (g) => {fond(g, P.pantalon, 256, 512, 47); g.fillStyle = P.botte; g.fillRect(0, 380, 256, 132);},
};
MODELES_JUPE.papiManteau = (g) => {fond(g, P.loden, 1024, 512, 49); g.fillStyle = P.fonce; g.fillRect(0, 0, 1024, 22); g.strokeStyle = P.fonce; g.lineWidth = 5; g.beginPath(); g.moveTo(560, 0); g.lineTo(560, 512); g.stroke();};

// ---------------------------------------------------------------- le maire : pardessus prune presque noir, col de fourrure, boutons d'or
const M = {drap: "#2c2433", fonce: "#1c1622", fourrure: "#a8988a", or: "#e2b443", pantalon: "#24202a", soulier: "#141216"};
const fourrure = (g: G, x0: number, y0: number, w: number, h: number) => {const r = alea(77); g.fillStyle = M.fourrure; g.fillRect(x0, y0, w, h); for (let i = 0; i < 520; i++) {g.fillStyle = nuance(M.fourrure, 0.85 + r() * 0.3); g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 5 + r() * 7, 3 + r() * 4, r() * 3, 0, 7); g.fill();}};
MODELES_TENUE.maireManteau = {
	torse: (g, dos) => {
		fond(g, M.drap, 512, 512, 51);
		if (!dos) {
			g.strokeStyle = M.fonce; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 90); g.lineTo(256, 512); g.stroke();
			for (const y of [180, 270, 360, 450]) bouton(g, 290, y, M.or, 11);
			fourrure(g, 60, 0, 392, 70); g.fillStyle = M.fourrure; g.beginPath(); g.moveTo(170, 40); g.lineTo(256, 160); g.lineTo(342, 40); g.closePath(); g.fill(); fourrure(g, 190, 40, 132, 90);
		} else {fourrure(g, 60, 0, 392, 60);}
	},
	cote: (g) => fond(g, M.drap, 256, 512, 53),
	manche: (g) => {fond(g, M.drap, 256, 396, 55); fourrure(g, 0, 330, 256, 66);},
	jambe: (g) => {fond(g, M.pantalon, 256, 512, 57); g.fillStyle = M.soulier; g.fillRect(0, 420, 256, 92); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(20, 430, 216, 8);},
};

// ---------------------------------------------------------------- figurants : manteaux de laine de couleurs d'hiver
export const MANTEAUX_FIG = ["#a8342e", "#2f5a3e", "#2a3a62", "#c89a3a", "#6a6a72", "#7a3a5a", "#3a6a7a", "#8a5a3a"];
MANTEAUX_FIG.forEach((c, i) => {
	const f = nuance(c, 0.72), bas = ["#3a3430", "#2a2c34", "#4a3a2c"][i % 3];
	MODELES_TENUE["manteauFig" + i] = {
		torse: (g, dos) => {
			fond(g, c, 512, 512, 60 + i);
			if (!dos) {
				if (i % 2) {g.fillStyle = f; g.fillRect(248, 0, 16, 512); for (const y of [120, 220, 320, 420]) bouton(g, 280, y, "#d8d0c0", 10);}
				else {g.strokeStyle = f; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke(); for (const y of [140, 260, 380]) buchette(g, 256, y, "#3a2418");}
				poche(g, 46, 340, 130, 110, c); poche(g, 336, 340, 130, 110, c);
			}
			bande(g, 470, 42, 512, f);
		},
		cote: (g) => {fond(g, c, 256, 512, 70 + i); bande(g, 470, 42, 256, f);},
		manche: (g) => {fond(g, c, 256, 396, 80 + i); bande(g, 340, 56, 256, f);},
		jambe: (g) => {fond(g, bas, 256, 512, 90 + i); g.fillStyle = "#2a1e16"; g.fillRect(0, 380, 256, 132);},
	};
});
