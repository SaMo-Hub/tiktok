// Tenues du style t4 (15/12/2026) : textures peintes très détaillées sur les blocs R6 (lacets, pièces cousues,
// brandebourgs, losanges, ceintures à boucle, bottes), comme les vêtements de la référence. Nos propres motifs.
import * as THREE from "three";
import {G, alea, grain, melange, nuance, toile, trame} from "./Tex4";

export type Habit =
	| {type: "tunique"; c1: string; chemise?: string; pantalon?: string; graine?: number}
	| {type: "uniforme"; c1: string; accent: string; clair?: string; pantalon?: string; embleme?: "etoile" | "flamme" | "goutte" | "feuille" | "eclair" | "lune"}
	| {type: "robe"; c1: string; tablier?: string; graine?: number; /** tablier sur toute la largeur des jambes (jupe lisible, 16/12/2026) */ tablierPlein?: boolean;
		/** jupe longue en 3D par-dessus les jambes (`jupe` de Tenue4, 16/12/2026) : jambes peintes en bas sombres et souliers */ jupe?: boolean}
	| {type: "mage"; c1: string; accent: string}
	| {type: "armure"; c1: string; accent: string; tabard?: string; tabardBord?: string}
	/** Tenue « signature » d'un personnage de référence, peinte à la main dans le détail. `c1` = teinte dominante. */
	| {type: "signature"; perso: "milo" | "come" | "rival" | "mage" | "paysan" | "academie"; c1: string; maison?: Maison}
	/** Tenue sur mesure (16/12/2026, « Le mur d'eau ») : peinte par un modèle enregistré dans `MODELES_TENUE` par un autre fichier ;
	 *  `poignet` / `botte` = couleurs des pièces en relief au poignet et à la cheville (absentes = aucune). */
	| {type: "mesure"; modele: string; c1: string; poignet?: string; botte?: string; /** (22/12/2026) couleur du dessous du pied (défaut brun très sombre) */ semelle?: string; /** (17/12/2026) couleur des gants : la main est peinte de cette teinte au lieu de la peau */ gant?: string};
/** Modèles de tenue sur mesure : torse (512 × 512 logiques, `dos`), côté (256 × 512), manche (256 × 512, la main est peinte
 *  ensuite sous y 396), jambe (256 × 512). Enregistrés à l'import du fichier qui les définit (ex. `TenuesVille.ts`). */
export type ModeleTenue = {torse: (g: G, dos: boolean) => void; cote: (g: G) => void; manche: (g: G, peau: string) => void; jambe: (g: G) => void};
export const MODELES_TENUE: Record<string, ModeleTenue> = {};
/** Jupes 3D peintes sur mesure (`jupeModele` de Tenue4) : toile 1024 × 512, u = tour de taille (0 = dos, 0,5 = devant),
 *  y du canevas = hauteur (vérifier l'ourlet sur une planche : la toile est retournée par three). */
export const MODELES_JUPE: Record<string, (g: G) => void> = {};
/** Maisons de l'académie : une couleur par pouvoir (même coupe d'uniforme pour tous, seules les couleurs changent). */
export type Maison = "lumiere" | "feu" | "eau" | "terre" | "foudre" | "air";
export type Faces = {devant: THREE.Texture; dos: THREE.Texture; cote: THREE.Texture; dessus: THREE.Texture};

const cleDe = (h: Habit) => Object.values(h).join("-");
const couture = (g: G, x: number, y: number, w: number, h: number, c = "rgba(255,240,210,0.75)") => {
	g.save(); g.strokeStyle = c; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.strokeRect(x, y, w, h); g.restore();
};
const piece = (g: G, x: number, y: number, w: number, h: number, c: string, rot = 0) => {
	g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
	g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);
	g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h);
	trame(g, -w / 2, -h / 2, w, h, 5, 0.12);
	couture(g, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
	g.restore();
};
const plis = (g: G, w: number, h: number, r: () => number, n = 6) => {
	for (let i = 0; i < n; i++) {
		const x = r() * w; g.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.12})`; g.lineWidth = 4 + r() * 7;
		const y0 = r() * h * 0.3, cx2 = x + (r() - 0.5) * 30, x2 = x + (r() - 0.5) * 20, y2 = h * (0.7 + r() * 0.3);
		g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(cx2, h * 0.5, x2, y2); g.stroke();
		g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 7, y0); g.quadraticCurveTo(cx2 + 7, h * 0.5, x2 + 7, y2); g.stroke();
	}
};
/** Ombres peintes sur les bords des textures : désactivées (15/12/2026, Sacha : « ombres chelou ») ; la lumière de la scène fait l'ombrage. */
const ombreBords = (_g: G, _w: number, _h: number) => {return;
	// eslint-disable-next-line no-unreachable
	const g = _g, w = _w, h = _h;
	const d = g.createLinearGradient(0, 0, w, 0); d.addColorStop(0, "rgba(0,0,0,0.34)"); d.addColorStop(0.16, "rgba(0,0,0,0)"); d.addColorStop(0.84, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(0,0,0,0.34)");
	g.fillStyle = d; g.fillRect(0, 0, w, h);
	const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(255,255,255,0.14)"); v.addColorStop(0.45, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.32)");
	g.fillStyle = v; g.fillRect(0, 0, w, h);
};
const ceinture = (g: G, w: number, y: number, cuir: string, boucle: string | null) => {
	g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, y + 4, w, 44);
	g.fillStyle = cuir; g.fillRect(0, y, w, 42);
	g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, y + 2, w, 5);
	g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, y + 35, w, 7);
	for (let x = 16; x < w; x += 26) {g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x, y + 12, 3, 18);}
	if (boucle) {
		const cx = w / 2;
		g.fillStyle = boucle; g.fillRect(cx - 34, y - 6, 68, 54);
		g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(cx - 34, y - 6, 68, 8);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(cx - 34, y + 40, 68, 8);
		g.fillStyle = cuir; g.fillRect(cx - 20, y + 6, 40, 30);
		g.fillStyle = boucle; g.fillRect(cx - 4, y + 4, 8, 34);
	}
};
const lacet = (g: G, cx: number, y0: number, larg: number, haut: number, chemise: string, bord: string) => {
	g.fillStyle = bord; g.beginPath(); g.moveTo(cx - larg / 2 - 12, y0); g.lineTo(cx + larg / 2 + 12, y0); g.lineTo(cx, y0 + haut + 16); g.closePath(); g.fill();
	g.fillStyle = chemise; g.beginPath(); g.moveTo(cx - larg / 2, y0); g.lineTo(cx + larg / 2, y0); g.lineTo(cx, y0 + haut); g.closePath(); g.fill();
	g.save(); g.clip(); trame(g, cx - larg / 2, y0, larg, haut, 5, 0.1);
	g.strokeStyle = "#f6ecd6"; g.lineWidth = 5; g.lineCap = "round";
	for (let i = 0; i < 4; i++) {
		const y = y0 + 14 + i * (haut / 5.2), w = (larg / 2) * (1 - (y - y0) / haut) * 0.9, y2 = y + haut / 5.2;
		const w2 = (larg / 2) * (1 - (y2 - y0) / haut) * 0.9;
		g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w2, y2); g.moveTo(cx + w, y); g.lineTo(cx - w2, y2); g.stroke();
		g.strokeStyle = "#f6ecd6"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w2, y2); g.moveTo(cx + w, y); g.lineTo(cx - w2, y2); g.stroke();
	}
	g.restore();
};
const losanges = (g: G, w: number, h: number, c: string, pas = 44) => {
	g.strokeStyle = c; g.lineWidth = 2;
	for (let i = -1; i < w / pas + 1; i++) for (let j = -1; j < h / pas + 1; j++) {
		const x = i * pas + (j % 2 ? pas / 2 : 0), y = j * pas * 0.8;
		g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 10, y); g.lineTo(x, y + 13); g.lineTo(x - 10, y); g.closePath(); g.stroke();
	}
};
const galon = (g: G, pts: [number, number][], c: string, ep = 20) => {
	g.lineJoin = "miter"; g.lineCap = "butt";
	g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = ep + 8; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + 4) : g.moveTo(x, y + 4))); g.stroke();
	g.strokeStyle = c; g.lineWidth = ep; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
	g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 4; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - ep / 2 + 3) : g.moveTo(x, y - ep / 2 + 3))); g.stroke();
};
const embleme = (g: G, x: number, y: number, s: number, forme: string, c: string, fond: string) => {
	g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.moveTo(x - s, y - s + 4); g.lineTo(x + s, y - s + 4); g.lineTo(x + s, y + s * 0.3 + 4); g.lineTo(x, y + s * 1.25 + 4); g.lineTo(x - s, y + s * 0.3 + 4); g.closePath(); g.fill();
	g.fillStyle = fond; g.strokeStyle = c; g.lineWidth = 5;
	g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y - s); g.lineTo(x + s, y + s * 0.3); g.lineTo(x, y + s * 1.25); g.lineTo(x - s, y + s * 0.3); g.closePath(); g.fill(); g.stroke();
	g.fillStyle = c; g.beginPath();
	if (forme === "etoile") {for (let i = 0; i < 8; i++) {const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? s * 0.22 : s * 0.62; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);}}
	else if (forme === "flamme") {g.moveTo(x, y - s * 0.7); g.quadraticCurveTo(x + s * 0.7, y, x, y + s * 0.6); g.quadraticCurveTo(x - s * 0.7, y, x - s * 0.1, y - s * 0.2); g.quadraticCurveTo(x, y - s * 0.3, x, y - s * 0.7);}
	else if (forme === "goutte") {g.moveTo(x, y - s * 0.7); g.quadraticCurveTo(x + s * 0.75, y + s * 0.3, x, y + s * 0.6); g.quadraticCurveTo(x - s * 0.75, y + s * 0.3, x, y - s * 0.7);}
	else if (forme === "feuille") {g.moveTo(x - s * 0.5, y + s * 0.5); g.quadraticCurveTo(x - s * 0.5, y - s * 0.6, x + s * 0.5, y - s * 0.6); g.quadraticCurveTo(x + s * 0.5, y + s * 0.5, x - s * 0.5, y + s * 0.5);}
	else if (forme === "montagne") {g.moveTo(x - s * 0.7, y + s * 0.55); g.lineTo(x - s * 0.25, y - s * 0.2); g.lineTo(x - s * 0.08, y + s * 0.02); g.lineTo(x + s * 0.22, y - s * 0.65); g.lineTo(x + s * 0.7, y + s * 0.55);}
	else if (forme === "tourbillon") {
		g.strokeStyle = c; g.lineWidth = s * 0.16; g.lineCap = "round";
		for (let i = 0; i <= 60; i++) {const t = (i / 60) * Math.PI * 3.1, R = s * (0.08 + t * 0.065); const px = x + Math.cos(t + 1) * R, py = y + Math.sin(t + 1) * R * 0.9; if (i) g.lineTo(px, py); else g.moveTo(px, py);}
		g.stroke(); g.lineCap = "butt"; return;
	}
	else if (forme === "eclair") {g.moveTo(x + s * 0.2, y - s * 0.7); g.lineTo(x - s * 0.4, y + s * 0.1); g.lineTo(x, y + s * 0.1); g.lineTo(x - s * 0.2, y + s * 0.7); g.lineTo(x + s * 0.4, y - s * 0.1); g.lineTo(x, y - s * 0.1);}
	else {g.arc(x, y, s * 0.55, 0.6, Math.PI * 2 - 0.6); g.arc(x + s * 0.25, y, s * 0.42, Math.PI * 2 - 0.9, 0.9, true);}
	g.closePath(); g.fill();
};

// ---------------------------------------------------------------- outils de peinture « riche »
const degV = (g: G, x: number, y: number, w: number, h: number, haut: string, bas: string) => {const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, haut); d.addColorStop(1, bas); g.fillStyle = d; g.fillRect(x, y, w, h);};
const bouton = (g: G, x: number, y: number, r: number, c: string) => {
	g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.arc(x + 2, y + 3, r, 0, 7); g.fill();
	const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); d.addColorStop(0, "#fffbe0"); d.addColorStop(0.35, c); d.addColorStop(1, nuance(c, 0.5));
	g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
	g.strokeStyle = nuance(c, 0.4); g.lineWidth = 1.5; g.stroke();
};
/** Rinceau brodé : volute avec feuille et point, pour les broderies d'or. */
const rinceau = (g: G, x: number, y: number, s: number, miroir: 1 | -1, c: string) => {
	g.save(); g.translate(x, y); g.scale(miroir * s, s); g.lineCap = "round";
	for (const [col, lw, dy] of [["rgba(0,0,0,0.35)", 5, 2], [c, 3.6, 0], ["rgba(255,255,230,0.7)", 1.2, -1]] as [string, number, number][]) {
		g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
		g.moveTo(0, 30 + dy); g.bezierCurveTo(4, 6 + dy, 30, -4 + dy, 30, 16 + dy); g.bezierCurveTo(30, 28 + dy, 14, 28 + dy, 15, 17 + dy);
		g.moveTo(8, 12 + dy); g.quadraticCurveTo(-6, 0 + dy, 2, -12 + dy);
		g.stroke();
	}
	g.fillStyle = c; g.beginPath(); g.ellipse(4, -16, 5, 8, 0.5, 0, 7); g.fill(); g.beginPath(); g.arc(34, 30, 3.2, 0, 7); g.fill();
	g.restore();
};
/** Damas : motif tissé ton sur ton (fleurons en quinconce). */
const damas = (g: G, w: number, h: number, c: string, pas = 64) => {
	g.fillStyle = c;
	for (let i = -1; i < w / pas + 1; i++) for (let j = -1; j < h / pas + 1; j++) {
		const x = i * pas + (j % 2 ? pas / 2 : 0), y = j * pas * 0.86;
		g.beginPath(); g.moveTo(x, y - 20); g.bezierCurveTo(x + 16, y - 10, x + 16, y + 10, x, y + 20); g.bezierCurveTo(x - 16, y + 10, x - 16, y - 10, x, y - 20); g.fill();
		g.beginPath(); g.arc(x - 20, y, 4, 0, 7); g.arc(x + 20, y, 4, 0, 7); g.fill();
	}
};
const zigzag = (g: G, x0: number, x1: number, y: number, amp: number, pas: number, c: string, lw = 3) => {
	g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath();
	for (let x = x0, i = 0; x <= x1; x += pas, i++) (i ? g.lineTo(x, y + (i % 2 ? -amp : amp)) : g.moveTo(x, y + amp));
	g.stroke();
};
const pointCroix = (g: G, x: number, y: number, w: number, h: number, c: string) => {
	g.strokeStyle = c; g.lineWidth = 2.4; g.lineCap = "round";
	const tr = (ax: number, ay: number, bx: number, by: number, n: number) => {for (let i = 0; i < n; i++) {const px = ax + ((bx - ax) * (i + 0.5)) / n, py = ay + ((by - ay) * (i + 0.5)) / n; g.beginPath(); g.moveTo(px - 4, py - 4); g.lineTo(px + 4, py + 4); g.moveTo(px + 4, py - 4); g.lineTo(px - 4, py + 4); g.stroke();}};
	tr(x, y, x + w, y, Math.round(w / 14)); tr(x, y + h, x + w, y + h, Math.round(w / 14)); tr(x, y, x, y + h, Math.round(h / 14)); tr(x + w, y, x + w, y + h, Math.round(h / 14));
};
const rapiece = (g: G, x: number, y: number, w: number, h: number, c: string, fil: string, rot = 0) => {
	g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
	g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
	degV(g, -w / 2, -h / 2, w, h, nuance(c, 1.15), nuance(c, 0.85)); trame(g, -w / 2, -h / 2, w, h, 5, 0.1);
	pointCroix(g, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, fil);
	g.restore();
};
const usure = (g: G, w: number, h: number, r: () => number, n = 14) => {
	for (let i = 0; i < n; i++) {
		const x = r() * w, y = r() * h, R = 14 + r() * 40, d = g.createRadialGradient(x, y, 0, x, y, R);
		const c = r() < 0.5 ? "0,0,0" : "255,240,210"; d.addColorStop(0, `rgba(${c},${0.08 + r() * 0.08})`); d.addColorStop(1, `rgba(${c},0)`);
		g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2);
	}
};

// ---------------------------------------------------------------- PIÈCES DE TENUE RÉUTILISABLES (peintes, partagées entre personnages)
// Chaque tenue signature (rival = Côme, académie = Milo…) les appelle avec ses couleurs : même forme, autre teinte.
/** Cravate (forme de Côme) : nœud + pan qui descend en pointe, rayures en biais. `rayures` = null pour un pan uni. */
export const cravate = (g: G, o: {cx?: number; haut: string; bas: string; rayures?: string | null}) => {
	const dx = (o.cx ?? 256) - 256;
	g.save(); g.translate(dx, 0);
	degV(g, 232, 18, 48, 40, o.haut, o.bas);
	g.save(); g.beginPath(); g.moveTo(236, 56); g.lineTo(276, 56); g.lineTo(290, 200); g.lineTo(256, 236); g.lineTo(222, 200); g.closePath(); g.clip();
	degV(g, 220, 56, 72, 180, o.haut, o.bas);
	if (o.rayures) {g.strokeStyle = o.rayures; g.lineWidth = 7; for (let y = 60; y < 240; y += 28) {g.beginPath(); g.moveTo(216, y); g.lineTo(296, y + 26); g.stroke();}}
	g.restore(); g.restore();
};
export type MotifEcusson = "chevron" | "etoile" | "lumiere" | "flamme" | "goutte" | "montagne" | "eclair" | "tourbillon";
/** Écusson en bouclier (forme de Côme) : bordure, champ, motif « chevron » ou « etoile ». `w` = demi-largeur extérieure. */
export const ecusson = (g: G, o: {x: number; y: number; w?: number; bord: string; champ: string; motif: MotifEcusson; couleur: string; coeur?: string}) => {
	const {x: bx, y: by} = o, w = o.w ?? 40, iw = w - 10;
	g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.moveTo(bx - w, by - 34 + 4); g.lineTo(bx + w, by - 34 + 4); g.lineTo(bx + w, by + 6); g.lineTo(bx, by + 50); g.lineTo(bx - w, by + 6); g.closePath(); g.fill();
	g.fillStyle = o.bord; g.beginPath(); g.moveTo(bx - w, by - 34); g.lineTo(bx + w, by - 34); g.lineTo(bx + w, by + 2); g.lineTo(bx, by + 46); g.lineTo(bx - w, by + 2); g.closePath(); g.fill();
	g.fillStyle = o.champ; g.beginPath(); g.moveTo(bx - iw, by - 26); g.lineTo(bx + iw, by - 26); g.lineTo(bx + iw, by); g.lineTo(bx, by + 34); g.lineTo(bx - iw, by); g.closePath(); g.fill();
	g.fillStyle = o.couleur; g.beginPath();
	if (o.motif === "chevron") {g.moveTo(bx - iw, by - 12); g.lineTo(bx, by + 8); g.lineTo(bx + iw, by - 12); g.lineTo(bx + iw, by + 2); g.lineTo(bx, by + 22); g.lineTo(bx - iw, by + 2);}
	else if (o.motif === "etoile") for (let i = 0; i < 16; i++) {const a = (i / 16) * Math.PI * 2 - Math.PI / 2, R = i % 2 ? 7 : 20; g.lineTo(bx + Math.cos(a) * R, by - 2 + Math.sin(a) * R);}
	else if (o.motif === "lumiere") {
		// étoile de lumière : quatre grands rayons + quatre courts, cœur clair (lisible de loin), plus grande que l'étoile simple
		const cy = by - 2;
		for (let i = 0; i < 16; i++) {const a = (i / 16) * Math.PI * 2 - Math.PI / 2, R = i % 4 === 0 ? iw * 0.98 : i % 2 === 0 ? iw * 0.62 : iw * 0.2; g.lineTo(bx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.92);}
	} else if (o.motif === "goutte" || o.motif === "montagne" || o.motif === "eclair" || o.motif === "tourbillon") {
		// emblèmes des maisons (16/12/2026) : formes simples et pleines, lisibles de loin, même gabarit que la flamme
		const k = iw / 38, cy = by + 1;
		if (o.motif === "goutte") {g.moveTo(bx, cy - 30 * k); g.quadraticCurveTo(bx + 21 * k, cy - 3 * k, bx + 17 * k, cy + 12 * k); g.arc(bx, cy + 12 * k, 17 * k, 0, Math.PI); g.quadraticCurveTo(bx - 21 * k, cy - 3 * k, bx, cy - 30 * k);}
		else if (o.motif === "montagne") {g.moveTo(bx - 29 * k, cy + 22 * k); g.lineTo(bx - 11 * k, cy - 10 * k); g.lineTo(bx - 4 * k, cy); g.lineTo(bx + 8 * k, cy - 27 * k); g.lineTo(bx + 29 * k, cy + 22 * k);}
		else if (o.motif === "eclair") {g.moveTo(bx + 9 * k, cy - 31 * k); g.lineTo(bx - 15 * k, cy + 3 * k); g.lineTo(bx - 1 * k, cy + 3 * k); g.lineTo(bx - 9 * k, cy + 31 * k); g.lineTo(bx + 16 * k, cy - 6 * k); g.lineTo(bx + 2 * k, cy - 6 * k);}
		else {
			// tourbillon : spirale épaisse à bouts ronds
			g.strokeStyle = o.couleur; g.lineWidth = 6.5 * k; g.lineCap = "round";
			for (let i = 0; i <= 60; i++) {const t = (i / 60) * Math.PI * 3.1, R = 3 * k + t * 2.6 * k; const x = bx + Math.cos(t + 1) * R, y = cy + Math.sin(t + 1) * R * 0.9; if (i) g.lineTo(x, y); else g.moveTo(x, y);}
			g.stroke(); g.lineCap = "butt"; return;
		}
	} else {
		// flamme stylisée : une langue centrale haute et deux langues latérales, cœur plus clair
		const cy = by + 2, k = iw / 38;
		const fl = (sx: number, sy: number, cx0: number) => {
			g.moveTo(bx + cx0 * k, cy + 30 * k * sy);
			g.bezierCurveTo(bx + (cx0 - 26 * sx) * k, cy + 18 * k * sy, bx + (cx0 - 22 * sx) * k, cy - 4 * k * sy, bx + (cx0 - 6 * sx) * k, cy - 18 * k * sy);
			g.bezierCurveTo(bx + (cx0 - 8 * sx) * k, cy - 6 * k * sy, bx + (cx0 + 2 * sx) * k, cy - 4 * k * sy, bx + (cx0 + 4 * sx) * k, cy - 30 * k * sy);
			g.bezierCurveTo(bx + (cx0 + 14 * sx) * k, cy - 14 * k * sy, bx + (cx0 + 30 * sx) * k, cy + 2 * k * sy, bx + (cx0 + 22 * sx) * k, cy + 18 * k * sy);
			g.bezierCurveTo(bx + (cx0 + 18 * sx) * k, cy + 26 * k * sy, bx + (cx0 + 8 * sx) * k, cy + 30 * k * sy, bx + cx0 * k, cy + 30 * k * sy);
		};
		fl(1, 1, 0);
	}
	g.closePath(); g.fill();
	if (o.motif === "lumiere") {g.fillStyle = o.coeur ?? "#fffdf0"; g.beginPath(); g.arc(bx, by - 2, iw * 0.22, 0, 7); g.fill();}
	if (o.coeur && (o.motif === "goutte" || o.motif === "montagne")) {
		const k = iw / 38, cy = by + 1; g.fillStyle = o.coeur; g.beginPath();
		if (o.motif === "goutte") g.ellipse(bx - 6 * k, cy + 8 * k, 4 * k, 7 * k, 0.4, 0, 7);
		else {g.moveTo(bx + 8 * k, cy - 27 * k); g.lineTo(bx + 15 * k, cy - 15 * k); g.lineTo(bx + 9 * k, cy - 18 * k); g.lineTo(bx + 4 * k, cy - 13 * k); g.lineTo(bx + 2 * k, cy - 17 * k);}
		g.closePath(); g.fill();
	}
	if (o.motif === "flamme") {
		const k = iw / 38, cy = by + 2; g.fillStyle = o.coeur ?? "#ffe27a"; g.beginPath();
		g.moveTo(bx, cy + 26 * k); g.bezierCurveTo(bx - 12 * k, cy + 18 * k, bx - 10 * k, cy + 6 * k, bx - 1 * k, cy - 6 * k);
		g.bezierCurveTo(bx + 2 * k, cy + 2 * k, bx + 12 * k, cy + 8 * k, bx + 9 * k, cy + 18 * k); g.bezierCurveTo(bx + 7 * k, cy + 24 * k, bx + 3 * k, cy + 26 * k, bx, cy + 26 * k); g.fill();
	}
};
/** Brandebourgs : paires de boutons reliés par une ganse (une par ligne `ys`). `tirets` = ganse tressée sur un fond `ganseOmbre`. */
export const brandebourgs = (g: G, o: {ys: number[]; x0: number; x1: number; ganse: string; ganseOmbre?: string; tirets?: boolean; bouton: string; rayon?: number}) => {
	for (const y of o.ys) {
		if (o.ganseOmbre) {g.strokeStyle = o.ganseOmbre; g.lineWidth = 7; g.beginPath(); g.moveTo(o.x0, y); g.lineTo(o.x1, y); g.stroke();}
		g.strokeStyle = o.ganse; g.lineWidth = o.ganseOmbre ? 4 : 4; if (o.tirets) g.setLineDash([6, 4]); g.beginPath(); g.moveTo(o.x0, y); g.lineTo(o.x1, y); g.stroke(); g.setLineDash([]);
		bouton(g, o.x0 - 4, y, o.rayon ?? 9, o.bouton); bouton(g, o.x1 + 4, y, o.rayon ?? 9, o.bouton);
	}
};
/** Large ceinture : bande `fond` de `y` à `y+h`, liserés (`lisere`), cadre plus sombre (`bords`), reflet ; `boucle` = plaque claire à deux barres. */
export const ceintureLarge = (g: G, S: number, o: {y: number; h: number; fond: string; lisere?: string; bords?: string; reflet?: boolean; boucle?: {fond: string; barres: string; echelle?: number}; r?: () => number}) => {
	if (o.bords) {g.fillStyle = o.bords; g.fillRect(0, o.y - 4, S, o.h + 8);}
	g.fillStyle = o.fond; g.fillRect(0, o.y, S, o.h);
	if (o.r) grain(g, 0, o.y, S, o.h, 300, o.r, 0.06, 3);
	if (o.reflet) {g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, o.y + 4, S, 6);}
	if (o.lisere) {g.fillStyle = o.lisere; g.fillRect(0, o.y - 2, S, 4); g.fillRect(0, o.y + o.h - 2, S, 4);}
	if (o.boucle) {const e = o.boucle.echelle ?? 1, bw = 56 * e, bh = (o.h + 8) * e, cx = S / 2, cy = o.y + o.h / 2; g.fillStyle = o.boucle.fond; g.beginPath(); g.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 6 * e); g.fill(); g.fillStyle = o.boucle.barres; g.fillRect(cx - 16 * e, cy - (o.h - 12) * e / 2, 10 * e, (o.h - 12) * e); g.fillRect(cx + 6 * e, cy - (o.h - 12) * e / 2, 10 * e, (o.h - 12) * e);}
};
/** Basque (jupe de la veste sous la ceinture) avec liseré au bas. */
export const basque = (g: G, S: number, o: {y: number; fond: string; lisere?: string; ombre?: boolean}) => {
	g.fillStyle = o.fond; g.fillRect(0, o.y, S, 512 - o.y);
	if (o.ombre) {g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, o.y, S, 6);}
	if (o.lisere) {g.fillStyle = o.lisere; g.fillRect(0, 506, S, 3);}
};
/** Losange de manche : bordure `bord` puis dégradé `haut` → `bas`. `forme: "grain"` = amande debout (deux arcs qui se rejoignent en pointes fines, liseré `bord` plus clair) ;
 *  `w` et `h` sont alors les dimensions totales, liseré compris. */
export const losangeManche = (g: G, x: number, y: number, w: number, h: number, o: {bord: string; haut: string; bas: string; forme?: "losange" | "grain"}) => {
	if (o.forme === "grain") {
		const grain = (ww: number, hh: number) => {g.beginPath(); g.moveTo(x, y - hh / 2); g.quadraticCurveTo(x + ww, y, x, y + hh / 2); g.quadraticCurveTo(x - ww, y, x, y - hh / 2); g.closePath();};
		g.fillStyle = o.bord; grain(w, h); g.fill();
		g.save(); grain(w - 9, h - 14); g.clip(); degV(g, x - w / 2, y - h / 2, w, h, o.haut, o.bas); g.restore();
		return;
	}
	g.fillStyle = o.bord; g.beginPath(); g.moveTo(x, y - h / 2 - 5); g.lineTo(x + w / 2 + 5, y); g.lineTo(x, y + h / 2 + 5); g.lineTo(x - w / 2 - 5, y); g.closePath(); g.fill();
	g.save(); g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + w / 2, y); g.lineTo(x, y + h / 2); g.lineTo(x - w / 2, y); g.closePath(); g.clip();
	degV(g, x - w / 2, y - h / 2, w, h, o.haut, o.bas); g.restore();
};
/** Rangée de losanges de manche aux abscisses `xs`. */
export const losangesManche = (g: G, o: {xs: number[]; y: number; w: number; h: number; bord: string; haut: string; bas: string; forme?: "losange" | "grain"}) => {for (const x of o.xs) losangeManche(g, x, o.y, o.w, o.h, o);};
/** Bandes horizontales de manche puis manchette en dégradé (`poignet`). */
export const bandesManche = (g: G, W: number, o: {bandes: [number, number, string][]; poignet: {y: number; h: number; haut: string; bas: string}}) => {
	for (const [y, h, c] of o.bandes) {g.fillStyle = c; g.fillRect(0, y, W, h);}
	degV(g, 0, o.poignet.y, W, o.poignet.h, o.poignet.haut, o.poignet.bas);
};

// ---------------------------------------------------------------- tenues signature
/** Milo : tunique rouille rapiécée de couleurs vives, bandoulière de cuir, corde tressée, bourse, petite lune brodée. */
const miloTorse = (g: G, dos: boolean) => {
	const r = alea(dos ? 71 : 70), S = 512, C = "#a2472a";
	degV(g, 0, 0, S, S, nuance(C, 1.18), nuance(C, 0.74)); trame(g, 0, 0, S, S, 4, 0.09); grain(g, 0, 0, S, S, 5000, r, 0.1, 3); plis(g, S, S, r, 7); usure(g, S, S, r);
	// empiècement d'épaules plus sombre, bordé d'un zigzag crème
	g.fillStyle = nuance(C, 0.62); g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 84); g.quadraticCurveTo(256, 128, 0, 84); g.closePath(); g.fill();
	g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, 84); g.quadraticCurveTo(256, 128, 0, 84); g.closePath(); g.clip(); trame(g, 0, 0, S, 130, 4, 0.1); g.restore();
	for (let x = 8, i = 0; x < S; x += 22, i++) {const y = 84 + Math.sin((x / S) * Math.PI) * 22 - 8; g.fillStyle = i % 2 ? "#f0dfb8" : "#e0a52c"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11, y + 12); g.lineTo(x + 22, y); g.closePath(); g.fill();}
	if (!dos) {
		lacet(g, 256, 0, 150, 172, "#efe2c4", nuance(C, 0.5));
		rapiece(g, 318, 236, 96, 84, "#e0a52c", "#7a3a14", 0.07);
		rapiece(g, 70, 300, 78, 70, "#2a9a94", "#f4e8c8", -0.09);
		rapiece(g, 212, 330, 56, 50, "#7a3a8a", "#f0dfb8", 0.04);
		// déchirure recousue
		g.strokeStyle = nuance(C, 0.45); g.lineWidth = 4; g.beginPath(); g.moveTo(150, 190); g.lineTo(196, 262); g.stroke();
		g.strokeStyle = "#f0dfb8"; g.lineWidth = 2.6; for (let i = 0; i < 6; i++) {const t = i / 5, x = 150 + 46 * t, y = 190 + 72 * t; g.beginPath(); g.moveTo(x - 9, y + 5); g.lineTo(x + 9, y - 5); g.stroke();}
		// bandoulière de cuir en travers, avec boucle
		g.save(); g.translate(256, 256); g.rotate(-0.62);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(-380, -16, 760, 44);
		degV(g, -380, -22, 760, 40, "#7a4a26", "#4a2812");
		g.strokeStyle = "#e8cf9a"; g.lineWidth = 2; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(-380, -15); g.lineTo(380, -15); g.moveTo(-380, 11); g.lineTo(380, 11); g.stroke(); g.setLineDash([]);
		g.fillStyle = "#d9b25a"; g.fillRect(-26, -28, 52, 52); g.fillStyle = "#5a3418"; g.fillRect(-15, -17, 30, 30); g.fillStyle = "#d9b25a"; g.fillRect(-4, -26, 8, 48);
		g.restore();
		// petite lune brodée, dorée
		g.fillStyle = "#f2c84a"; g.beginPath(); g.arc(410, 150, 20, 0.5, Math.PI * 2 - 0.5); g.arc(420, 150, 15, Math.PI * 2 - 0.85, 0.85, true); g.fill();
	} else {
		rapiece(g, 140, 170, 110, 96, "#2a9a94", "#f4e8c8", 0.05); rapiece(g, 320, 290, 76, 70, "#e0a52c", "#7a3a14", -0.1);
		g.save(); g.translate(256, 256); g.rotate(0.62); degV(g, -380, -22, 760, 40, "#7a4a26", "#4a2812"); g.restore();
	}
	// ourlet brodé + corde tressée
	degV(g, 0, 380, S, 24, "#e0a52c", "#b87a16"); zigzag(g, 0, S, 392, 6, 12, "#7a3a14", 3);
	g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 424, S, 40);
	degV(g, 0, 416, S, 38, "#d8c08a", "#8a6e3a");
	g.strokeStyle = "rgba(70,44,14,0.75)"; g.lineWidth = 3; for (let x = -20; x < S + 20; x += 15) {g.beginPath(); g.moveTo(x, 452); g.quadraticCurveTo(x + 10, 436, x + 20, 418); g.stroke();}
	if (!dos) {
		// bourse de cuir à rabat et breloque
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(372, 410, 86, 92);
		degV(g, 366, 402, 86, 92, "#6a3c1c", "#3c200e"); g.fillStyle = "#8a5228"; g.beginPath(); g.moveTo(366, 402); g.lineTo(452, 402); g.lineTo(452, 440); g.quadraticCurveTo(409, 470, 366, 440); g.closePath(); g.fill();
		g.strokeStyle = "#e8cf9a"; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(370, 438); g.quadraticCurveTo(409, 464, 448, 438); g.stroke(); g.setLineDash([]);
		bouton(g, 409, 452, 8, "#e0a52c");
	}
	degV(g, 0, 462, S, 50, nuance(C, 0.7), nuance(C, 0.5));
};
const miloManche = (g: G, peau: string) => {
	const r = alea(72), W = 256, MAIN = 396, C = "#a2472a";
	degV(g, 0, 0, W, MAIN, "#f4e8cc", "#d6c49c"); trame(g, 0, 0, W, MAIN, 5, 0.1); plis(g, W, MAIN, r, 4);
	for (let y = 150; y < MAIN - 50; y += 30) {g.fillStyle = "rgba(42,120,150,0.42)"; g.fillRect(0, y, W, 6);}
	degV(g, 0, 0, W, 128, nuance(C, 1.12), nuance(C, 0.8)); trame(g, 0, 0, W, 128, 4, 0.09);
	degV(g, 0, 112, W, 20, "#e0a52c", "#b87a16"); zigzag(g, 0, W, 122, 5, 11, "#7a3a14", 2.6);
	rapiece(g, 96, 196, 86, 78, "#2a9a94", "#f4e8c8", 0.06);
	// manche retroussée + bracelet de fil rouge
	g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, MAIN - 44, W, 48);
	degV(g, 0, MAIN - 50, W, 44, "#fbf2dc", "#cdb98e"); g.strokeStyle = "rgba(90,70,40,0.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, MAIN - 30); g.lineTo(W, MAIN - 30); g.stroke();
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
	const d = g.createLinearGradient(0, MAIN, 0, MAIN + 44); d.addColorStop(0, "rgba(120,50,30,0.45)"); d.addColorStop(1, "rgba(120,50,30,0)"); g.fillStyle = d; g.fillRect(0, MAIN, W, 44);
	degV(g, 0, MAIN + 18, W, 12, "#d8362e", "#8a1a16"); g.fillStyle = "#f2c84a"; g.beginPath(); g.arc(128, MAIN + 24, 7, 0, 7); g.fill();
};
const miloJambe = (g: G) => {
	const r = alea(73), W = 256, H = 512, P = "#5a4230";
	degV(g, 0, 0, W, H, nuance(P, 1.2), nuance(P, 0.78)); trame(g, 0, 0, W, H, 4, 0.09); grain(g, 0, 0, W, H, 2500, r, 0.1, 3); plis(g, W, H, r, 5); usure(g, W, H, r, 8);
	g.strokeStyle = "rgba(240,223,184,0.6)"; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(24, 0); g.lineTo(24, 330); g.stroke(); g.setLineDash([]);
	rapiece(g, 76, 132, 104, 96, "#e0a52c", "#7a3a14", 0.05); rapiece(g, 150, 30, 60, 54, "#2a9a94", "#f4e8c8", -0.1);
	// bottes souples, lanières croisées, revers clair
	degV(g, 0, 322, W, H - 322, "#7a4a26", "#3c200e"); grain(g, 0, 322, W, H - 322, 1200, r, 0.1, 3);
	degV(g, 0, 322, W, 30, "#c89a5a", "#8a6030");
	g.strokeStyle = "#e8cf9a"; g.lineWidth = 6; g.lineCap = "round"; for (let i = 0; i < 3; i++) {const y = 372 + i * 36; g.beginPath(); g.moveTo(-10, y); g.lineTo(266, y + 30); g.moveTo(266, y); g.lineTo(-10, y + 30); g.stroke();}
	g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 490, W, 22);
};
/** Côme : manteau émeraude en damas, rinceaux d'or, double rangée de boutons, écharpe rouge à médaille, jabot et broche. */
const comeTorse = (g: G, dos: boolean) => {
	const r = alea(dos ? 81 : 80), S = 512, C = "#157a6e", OR = "#f0c44a";
	degV(g, 0, 0, S, S, nuance(C, 1.22), nuance(C, 0.66)); trame(g, 0, 0, S, S, 4, 0.06); damas(g, S, S, "rgba(160,255,230,0.13)"); grain(g, 0, 0, S, S, 3000, r, 0.07, 3); plis(g, S, S, r, 4);
	if (!dos) {
		// revers sombres ouverts en V + rinceaux d'or
		for (const c of [-1, 1]) {g.fillStyle = "#0c3f3a"; g.beginPath(); g.moveTo(256 + c * 30, 0); g.lineTo(256 + c * 256, 0); g.lineTo(256 + c * 256, 60); g.lineTo(256 + c * 60, 330); g.lineTo(256 + c * 20, 330); g.closePath(); g.fill();
			galon(g, [[256 + c * 256, 58], [256 + c * 62, 328]], OR, 9);
			for (let i = 0; i < 4; i++) rinceau(g, 256 + c * (196 - i * 36), 70 + i * 62, 0.7, c as 1 | -1, OR);}
		// plastron crème + jabot + broche rubis
		degV(g, 226, 0, 60, 334, "#fbf6ea", "#d9ceb6"); g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 2; for (let y = 20; y < 330; y += 22) {g.beginPath(); g.moveTo(230, y); g.lineTo(282, y); g.stroke();}
		g.fillStyle = "#ffffff"; for (let i = 0; i < 3; i++) {g.beginPath(); g.moveTo(214 - i * 4, 10 + i * 34); g.quadraticCurveTo(256, 40 + i * 40, 298 + i * 4, 10 + i * 34); g.lineTo(290, 56 + i * 34); g.quadraticCurveTo(256, 84 + i * 36, 222, 56 + i * 34); g.closePath(); g.fill(); g.strokeStyle = "rgba(120,100,70,0.45)"; g.lineWidth = 2; g.stroke();}
		bouton(g, 256, 30, 15, "#e02a3a"); g.strokeStyle = OR; g.lineWidth = 4; g.beginPath(); g.arc(256, 30, 17, 0, 7); g.stroke();
		// double rangée de boutons d'or
		for (let i = 0; i < 4; i++) for (const c of [-1, 1]) bouton(g, 256 + c * 92, 150 + i * 54, 13, OR);
		// écharpe rouge en travers, liserés d'or, médaille
		g.save(); g.translate(256, 250); g.rotate(0.66);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(-400, -26, 800, 70);
		degV(g, -400, -34, 800, 66, "#e63244", "#96131f"); g.fillStyle = OR; g.fillRect(-400, -34, 800, 7); g.fillRect(-400, 25, 800, 7);
		g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(-400, -22, 800, 10);
		g.restore();
		g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.arc(150, 152, 30, 0, 7); g.fill();
		g.fillStyle = OR; g.beginPath(); for (let i = 0; i < 16; i++) {const a = (i / 16) * Math.PI * 2, R = i % 2 ? 16 : 30; g.lineTo(146 + Math.cos(a) * R, 146 + Math.sin(a) * R);} g.closePath(); g.fill();
		bouton(g, 146, 146, 11, "#4fd0ff");
	} else {
		galon(g, [[-10, 60], [256, 130], [522, 60]], OR, 9);
		g.strokeStyle = "#0c3f3a"; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 130); g.lineTo(256, 512); g.stroke();
		for (const c of [-1, 1]) for (let i = 0; i < 3; i++) rinceau(g, 256 + c * 70, 190 + i * 70, 0.8, c as 1 | -1, OR);
	}
	// ceinture noire vernie, boucle ouvragée
	g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(0, 416, S, 46);
	degV(g, 0, 408, S, 44, "#2a2a34", "#08080c"); g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(0, 412, S, 6); g.fillStyle = OR; g.fillRect(0, 408, S, 4); g.fillRect(0, 448, S, 4);
	if (!dos) {g.fillStyle = OR; g.beginPath(); g.ellipse(256, 430, 44, 34, 0, 0, 7); g.fill(); g.fillStyle = "#b8860b"; g.beginPath(); g.ellipse(256, 430, 32, 23, 0, 0, 7); g.fill(); bouton(g, 256, 430, 13, "#e02a3a");}
	degV(g, 0, 452, S, 60, nuance(C, 0.78), nuance(C, 0.5)); zigzag(g, 0, S, 496, 5, 14, OR, 3);
};
const comeManche = (g: G, peau: string) => {
	const r = alea(82), W = 256, MAIN = 396, C = "#157a6e", OR = "#f0c44a";
	degV(g, 0, 0, W, MAIN, nuance(C, 1.2), nuance(C, 0.72)); trame(g, 0, 0, W, MAIN, 4, 0.06); damas(g, W, MAIN, "rgba(160,255,230,0.13)"); plis(g, W, MAIN, r, 3);
	// épaulette frangée
	degV(g, 0, 0, W, 46, OR, "#b8860b"); for (let x = 6; x < W; x += 14) {g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + 2, 46, 7, 44); degV(g, x, 44, 7, 42, OR, "#a87808");}
	// parement brodé + dentelle
	degV(g, 0, 262, W, 78, "#0c3f3a", "#072824"); g.fillStyle = OR; g.fillRect(0, 258, W, 7); g.fillRect(0, 338, W, 7);
	for (const x of [60, 196]) rinceau(g, x - 14, 286, 0.62, x < 128 ? 1 : -1, OR);
	bouton(g, 128, 302, 11, OR);
	g.fillStyle = "#fffdf4"; g.fillRect(0, 345, W, 34); for (let x = 0; x < W; x += 26) {g.beginPath(); g.arc(x + 13, 379, 13, 0, Math.PI); g.fill();}
	g.strokeStyle = "rgba(150,130,100,0.5)"; g.lineWidth = 1.6; for (let x = 0; x < W; x += 26) {g.beginPath(); g.arc(x + 13, 372, 6, 0, 7); g.stroke();}
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
	const d = g.createLinearGradient(0, MAIN - 4, 0, MAIN + 40); d.addColorStop(0, "rgba(120,60,40,0.4)"); d.addColorStop(1, "rgba(120,60,40,0)"); g.fillStyle = d; g.fillRect(0, MAIN - 4, W, 44);
	bouton(g, 128, MAIN + 70, 12, OR); bouton(g, 128, MAIN + 70, 6, "#4fd0ff");
};
const comeJambe = (g: G) => {
	const r = alea(83), W = 256, H = 512, P = "#1a2340", OR = "#f0c44a";
	degV(g, 0, 0, W, H, nuance(P, 1.4), nuance(P, 0.8)); trame(g, 0, 0, W, H, 4, 0.07); plis(g, W, H, r, 3);
	degV(g, 14, 0, 20, 330, OR, "#a87808"); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(14, 0, 5, 330);
	// bottes noires vernies, revers d'or, reflet
	degV(g, 0, 300, W, H - 300, "#30303c", "#050508");
	degV(g, 0, 300, W, 34, OR, "#a87808"); zigzag(g, 0, W, 318, 6, 13, "#7a5a08", 3);
	const d = g.createLinearGradient(60, 0, 130, 0); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(0.5, "rgba(255,255,255,0.34)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(60, 340, 70, 140);
	bouton(g, 196, 372, 9, OR); bouton(g, 196, 408, 9, OR); bouton(g, 196, 444, 9, OR);
	degV(g, 0, 480, W, 32, "#b8860b", "#6a4c04");
};


// ---------------------------------------------------------------- « rival » (Côme, d'après le rival de la référence) et « mage » (Milo)
const RIV = {fond: "#2a2440", sombre: "#17132a", rouge: "#b3202e", orange: "#e8742a", or: "#f0c44a", blanc: "#f4efe6"};
const rivalTorse = (g: G, dos: boolean) => {
	const r = alea(dos ? 91 : 90), S = 512;
	degV(g, 0, 0, S, S, nuance(RIV.fond, 1.15), nuance(RIV.fond, 0.8)); losanges(g, S, S, "rgba(150,130,200,0.2)", 46); trame(g, 0, 0, S, S, 4, 0.05);
	if (!dos) {
		// chemise blanche en V + cravate rouge rayée
		g.fillStyle = RIV.blanc; g.beginPath(); g.moveTo(176, 0); g.lineTo(336, 0); g.lineTo(256, 250); g.closePath(); g.fill();
		g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.moveTo(176, 0); g.lineTo(200, 0); g.lineTo(256, 250); g.closePath(); g.fill();
		cravate(g, {haut: "#d8303c", bas: "#9a1824", rayures: "rgba(90,10,20,0.55)"});
		// revers sombres
		for (const c of [-1, 1]) {g.fillStyle = RIV.sombre; g.beginPath(); g.moveTo(256 + c * 80, 0); g.lineTo(256 + c * 124, 0); g.lineTo(256 + c * 16, 270); g.lineTo(256 + c * 4, 262); g.closePath(); g.fill();}
		// liseré rouge sur le bord des revers + surpiqûres claires juste à côté
		for (const c of [-1, 1]) {
			g.strokeStyle = RIV.rouge; g.lineWidth = 4; g.beginPath(); g.moveTo(256 + c * 124, 0); g.lineTo(256 + c * 16, 270); g.stroke();
			g.save(); g.strokeStyle = "rgba(235,225,255,0.5)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(256 + c * 112, 0); g.lineTo(256 + c * 14, 252); g.stroke(); g.restore();
		}
		// deux petits boutons d'or sous la cravate
		bouton(g, 256, 300, 8, RIV.or); bouton(g, 256, 344, 8, RIV.or);
		// blason : écu blanc à chevron rouge, côté droit du personnage (gauche de l'image)
		// badge de pouvoir « feu » : même place que le blason du rival, flamme sur un petit écu
		ecusson(g, {x: 384, y: 262, w: 56, bord: RIV.rouge, champ: RIV.sombre, motif: "flamme", couleur: "#ff7a1c", coeur: "#ffd45a"});
	}
	// ceinture du rival : large bande de cuir noir à liserés d'or, deux brandebourgs (boutons d'or reliés par une ganse
	// rouge tressée) ; dessous, basque rouge ; boucle d'or ciselée au centre
	ceintureLarge(g, S, {y: 384, h: 64, fond: "#0f0c18", lisere: RIV.or, reflet: true});
	if (!dos) brandebourgs(g, {ys: [404, 428], x0: 206, x1: 306, ganse: RIV.rouge, ganseOmbre: "#7a0f18", tirets: true, bouton: RIV.or});
	// basque rouge
	basque(g, S, {y: 450, fond: "#a3202c", lisere: RIV.or, ombre: true});
	g.save(); g.strokeStyle = "rgba(255,210,200,0.5)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, 494); g.lineTo(S, 494); g.stroke(); g.restore();
	if (!dos) {
		// (la boucle est en 3D, voir Perso4)
	}
};
const rivalManche = (g: G, peau: string) => {
	const r = alea(92), W = 256, MAIN = 396;
	degV(g, 0, 0, W, MAIN, nuance(RIV.fond, 1.12), nuance(RIV.fond, 0.82));
	// grands lozenges rouges
	losangesManche(g, {xs: [44, 128, 212], y: 67, w: 46, h: 124, forme: "grain", bord: "#ff6a74", haut: "#e33a46", bas: "#a01a26"});
	// mêmes proportions que Milo : bande rouge / orange / rouge à 40 % (juste sous les losanges), filet à 86 %, manchette blanche
	bandesManche(g, W, {bandes: [[130, 30, RIV.rouge], [141, 8, RIV.orange], [314, 12, RIV.rouge], [326, 3, RIV.orange]], poignet: {y: 330, h: 66, haut: "#ece7dc", bas: "#d8d1c2"}});
	trame(g, 0, 330, W, 66, 3, 0.06); grain(g, 0, 330, W, 66, 300, r, 0.05, 2);
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
	const d = g.createLinearGradient(0, MAIN - 4, 0, MAIN + 40); d.addColorStop(0, "rgba(120,60,40,0.4)"); d.addColorStop(1, "rgba(120,60,40,0)"); g.fillStyle = d; g.fillRect(0, MAIN - 4, W, 44);
};
const rivalJambe = (g: G) => {
	const r = alea(93), W = 256, H = 512;
	degV(g, 0, 0, W, H, nuance(RIV.sombre, 1.4), RIV.sombre);
	g.fillStyle = RIV.rouge; g.fillRect(16, 0, 14, 320);
	degV(g, 0, 310, W, H - 310, "#2a2632", "#060508");
	const d = g.createLinearGradient(60, 0, 130, 0); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(0.5, "rgba(255,255,255,0.28)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(60, 350, 70, 130);
	g.fillStyle = RIV.rouge; g.fillRect(0, 310, W, 10);
};

const MAG = {fond: "#26304e", clair: "#3b4a74", cuir: "#6a4428", cuirS: "#3e2616", chemise: "#e6dcc4", rune: "#ffcf5a", lueur: "#8fe8ff"};
/** Rune gravée qui luit (traits courts). */
/** Sceau runique : cercle, losange inscrit et traits rayonnants (pas des lettres), qui luit doucement. */
const rune = (g: G, x: number, y: number, s: number, k: number, c: string) => {
	g.save(); g.translate(x, y); g.rotate((k % 4) * 0.4); g.strokeStyle = c; g.lineWidth = Math.max(1.6, s * 0.16); g.lineCap = "round"; g.shadowColor = c; g.shadowBlur = 6;
	g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke();
	g.beginPath(); g.moveTo(0, -s * 0.7); g.lineTo(s * 0.7, 0); g.lineTo(0, s * 0.7); g.lineTo(-s * 0.7, 0); g.closePath(); g.stroke();
	for (let i = 0; i < 4; i++) {const a = (i / 4) * Math.PI * 2 + Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(a) * s * 1.35, Math.sin(a) * s * 1.35); g.stroke();}
	g.fillStyle = c; g.beginPath(); g.arc(0, 0, s * 0.18, 0, 7); g.fill();
	g.restore();
};
const mageTorse = (g: G, dos: boolean) => {
	const r = alea(dos ? 96 : 95), S = 512;
	// manteau court bleu nuit, ouvert sur une tunique de cuir, plastron lacé
	degV(g, 0, 0, S, S, nuance(MAG.fond, 1.3), nuance(MAG.fond, 0.7)); trame(g, 0, 0, S, S, 4, 0.07); grain(g, 0, 0, S, S, 2500, r, 0.07, 3); plis(g, S, S, r, 4); usure(g, S, S, r, 8);
	if (!dos) {
		degV(g, 150, 0, 212, 400, nuance(MAG.cuir, 1.15), nuance(MAG.cuir, 0.75)); grain(g, 150, 0, 212, 400, 1500, r, 0.1, 3);
		lacet(g, 256, 0, 110, 140, MAG.chemise, nuance(MAG.cuir, 0.6));
		// bords du manteau brodés de runes
		for (const c of [-1, 1]) {const x = 256 + c * 116; g.fillStyle = nuance(MAG.fond, 0.55); g.fillRect(x - 14, 0, 28, 400); for (let i = 0; i < 6; i++) rune(g, x, 30 + i * 62, 10, i + (c > 0 ? 2 : 0), MAG.rune);}
		// baudrier de cuir en travers avec une fiole et une boucle
		g.save(); g.translate(256, 220); g.rotate(-0.7);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(-400, -14, 800, 38); degV(g, -400, -18, 800, 34, MAG.cuir, MAG.cuirS); couture(g, -400, -12, 800, 22, "rgba(240,210,160,0.5)");
		g.fillStyle = MAG.rune; g.fillRect(-20, -24, 40, 46); g.fillStyle = MAG.cuirS; g.fillRect(-10, -14, 20, 26);
		g.restore();
		// fiole lumineuse accrochée au baudrier
		g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(158, 300, 20, 26, 0, 0, 7); g.fill();
		const d = g.createRadialGradient(154, 298, 2, 156, 300, 24); d.addColorStop(0, "#ffffff"); d.addColorStop(0.4, MAG.lueur); d.addColorStop(1, "#1d6a8c");
		g.fillStyle = d; g.beginPath(); g.ellipse(156, 300, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = MAG.cuir; g.fillRect(148, 268, 16, 10);
	} else {
		// dos : grand sceau runique
		g.strokeStyle = MAG.rune; g.lineWidth = 4; g.shadowColor = MAG.rune; g.shadowBlur = 10; g.beginPath(); g.arc(256, 210, 92, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 210, 70, 0, 7); g.stroke(); g.shadowBlur = 0;
		for (let i = 0; i < 8; i++) {const a = (i / 8) * Math.PI * 2; rune(g, 256 + Math.cos(a) * 81, 210 + Math.sin(a) * 81, 7, i, MAG.rune);}
		rune(g, 256, 210, 30, 2, MAG.rune);
	}
	// grosse ceinture de cuir à sacoches peintes et boucle d'or
	ceinture(g, S, 404, MAG.cuirS, MAG.rune);
	degV(g, 0, 448, S, 64, nuance(MAG.fond, 0.9), nuance(MAG.fond, 0.55));
};
const mageManche = (g: G, peau: string) => {
	const r = alea(97), W = 256, MAIN = 396;
	degV(g, 0, 0, W, MAIN, nuance(MAG.fond, 1.25), nuance(MAG.fond, 0.72)); trame(g, 0, 0, W, MAIN, 4, 0.07); plis(g, W, MAIN, r, 3);
	// brassard de cuir lacé sur l'avant-bras, rune lumineuse
	degV(g, 0, 214, W, 170, nuance(MAG.cuir, 1.1), MAG.cuirS); grain(g, 0, 214, W, 170, 900, r, 0.1, 3);
	for (const y of [222, 376]) {g.fillStyle = MAG.cuirS; g.fillRect(0, y - 6, W, 12); g.fillStyle = "rgba(255,230,170,0.25)"; g.fillRect(0, y - 6, W, 3);}
	g.strokeStyle = "#d8c49a"; g.lineWidth = 3; for (let y = 240; y < 370; y += 26) {g.beginPath(); g.moveTo(98, y); g.lineTo(158, y + 13); g.moveTo(158, y); g.lineTo(98, y + 13); g.stroke();}
	rune(g, 52, 300, 14, 1, MAG.lueur); rune(g, 204, 300, 14, 3, MAG.lueur);
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
	// gant sans doigts
	degV(g, 0, MAIN, W, 54, MAG.cuirS, nuance(MAG.cuirS, 0.7));
};
const mageJambe = (g: G) => {
	const r = alea(98), W = 256, H = 512, P = "#2e2a30";
	degV(g, 0, 0, W, H, nuance(P, 1.4), P); trame(g, 0, 0, W, H, 4, 0.08); plis(g, W, H, r, 3);
	// sacoche de cuir sur la cuisse
	degV(g, 140, 40, 90, 110, nuance(MAG.cuir, 1.1), MAG.cuirS); couture(g, 146, 46, 78, 98, "rgba(240,210,160,0.55)"); g.fillStyle = MAG.cuirS; g.fillRect(140, 40, 90, 30); bouton(g, 185, 66, 8, MAG.rune);
	// bottes de cuir à revers, sangles
	degV(g, 0, 280, W, H - 280, nuance(MAG.cuir, 0.95), MAG.cuirS);
	degV(g, 0, 280, W, 40, nuance(MAG.cuir, 1.25), MAG.cuir);
	for (const y of [360, 420]) {g.fillStyle = MAG.cuirS; g.fillRect(0, y, W, 14); g.fillStyle = MAG.rune; g.fillRect(180, y - 2, 18, 18);}
};


/** Crasse : taches de terre irrégulières (amas de petites taches), éclaboussures et traînées, concentrées dans une zone. */
const crasse = (g: G, x: number, y: number, w: number, h: number, r: () => number, force = 1, n = 10) => {
	for (let i = 0; i < n; i++) {
		const cx = x + r() * w, cy = y + r() * h;
		for (let k = 0; k < 6; k++) {
			const px = cx + (r() - 0.5) * 40, py = cy + (r() - 0.5) * 30, R = 6 + r() * 22, d = g.createRadialGradient(px, py, 0, px, py, R);
			d.addColorStop(0, `rgba(92,62,32,${(0.12 + r() * 0.14) * force})`); d.addColorStop(1, "rgba(92,62,32,0)");
			g.fillStyle = d; g.fillRect(px - R, py - R, 2 * R, 2 * R);
		}
	}
	// éclaboussures
	for (let i = 0; i < 26 * force; i++) {g.fillStyle = `rgba(80,54,28,${(0.25 + r() * 0.3) * force})`; g.beginPath(); g.arc(x + r() * w, y + r() * h, 0.8 + r() * 2.4, 0, 7); g.fill();}
	// traînées verticales (frottements)
	for (let i = 0; i < 4 * force; i++) {const sx = x + r() * w, sy = y + r() * h * 0.6, L = 20 + r() * 50; const d = g.createLinearGradient(0, sy, 0, sy + L);
		d.addColorStop(0, "rgba(50,34,18,0)"); d.addColorStop(0.5, `rgba(50,34,18,${0.12 * force})`); d.addColorStop(1, "rgba(50,34,18,0)"); g.fillStyle = d; g.fillRect(sx, sy, 4 + r() * 6, L);}
};
/** Bord effiloché : petites dents et fils qui dépassent en bas d'un tissu. */
const effiloche = (g: G, w: number, y: number, c: string, r: () => number) => {
	g.fillStyle = c; for (let x = 0; x < w; x += 6 + r() * 8) {g.fillRect(x, y, 2 + r() * 3, 4 + r() * 9);}
};
// ---------------------------------------------------------------- « paysan » (Milo avant de devenir mage, d'après le héros de la référence)
const PAY = {tunique: "#866f4b", sombre: "#5c4e36", chemise: "#ece4d2", pantalon: "#4e3f2c", piece: "#b4532c", fil: "#f3dcb8"};
const paysanTorse = (g: G, dos: boolean) => {
	const r = alea(dos ? 101 : 100), S = 512;
	// tissu de laine usé : trame fine, grain, taches d'usure claires et sombres, plis verticaux légers
	g.fillStyle = PAY.tunique; g.fillRect(0, 0, S, S); trame(g, 0, 0, S, S, 4, 0.05);
	// taches larges et douces (aspect suédé, comme la référence)
	for (let i = 0; i < 40; i++) {const x = r() * S, y = r() * S, R = 30 + r() * 70, d = g.createRadialGradient(x, y, 0, x, y, R), c = r() < 0.55 ? "40,28,14" : "255,235,200";
		d.addColorStop(0, `rgba(${c},${0.07 + r() * 0.07})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R);}
	grain(g, 0, 0, S, S, 1500, r, 0.05, 4);
	// plis verticaux : une arête claire et un creux sombre sous la poitrine, comme une tunique qui tombe
	if (!dos) for (const x of [150, 210, 300, 360]) {const y0 = 190 + r() * 40;
		const d = g.createLinearGradient(x - 10, 0, x + 10, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.45, "rgba(30,20,8,0.22)"); d.addColorStop(0.55, "rgba(255,240,210,0.14)"); d.addColorStop(1, "rgba(0,0,0,0)");
		g.fillStyle = d; g.fillRect(x - 10, y0, 20, 408 - y0);}
	// couture verticale discrète au milieu (tunique d'une pièce)
	g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(254, dos ? 0 : 170, 4, S);
	// deux coutures de panneaux, très légères (tissu un peu usé comme la référence)
	for (const x of [118, 394]) {g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(x, 0, 3, 408); g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(x + 3, 0, 2, 408);}
	if (!dos) {
		lacet(g, 256, 0, 132, 150, PAY.chemise, nuance(PAY.tunique, 0.7));
		rapiece(g, 286, 318, 66, 60, PAY.piece, PAY.fil, 0.04);
	} else rapiece(g, 140, 160, 58, 52, nuance(PAY.tunique, 1.25), PAY.fil, -0.05);
	// crasse : bas de la tunique, flancs, quelques taches sur la poitrine ; bas effiloché
	// ceinture fine de cuir sombre, petite boucle
	g.fillStyle = "#3a2c1e"; g.fillRect(0, 408, S, 22); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, 410, S, 3);
	if (!dos) {g.fillStyle = "#8a6a3a"; g.fillRect(244, 404, 24, 30); g.fillStyle = "#3a2c1e"; g.fillRect(250, 410, 12, 18);}
};
const paysanManche = (g: G, peau: string) => {
	const r = alea(102), W = 256, MAIN = 396;
	// chemise crème (avant-bras) avec quelques plis, manche courte de la tunique par-dessus
	g.fillStyle = PAY.chemise; g.fillRect(0, 0, W, MAIN); trame(g, 0, 0, W, MAIN, 5, 0.07); grain(g, 0, 0, W, MAIN, 1200, r, 0.06, 3);
	for (const y of [220, 268, 316]) {g.fillStyle = "rgba(120,100,70,0.12)"; g.fillRect(0, y, W, 9);}
	g.fillStyle = PAY.tunique; g.fillRect(0, 0, W, 168); trame(g, 0, 0, W, 168, 4, 0.08); grain(g, 0, 0, W, 168, 900, r, 0.09, 3); usure(g, W, 168, r, 5);
	g.fillStyle = PAY.sombre; g.fillRect(0, 160, W, 10);
	g.fillStyle = "#4a3c2a"; g.fillRect(150, 70, 44, 40); couture(g, 152, 72, 40, 36, "rgba(240,220,180,0.6)");
	// manchette de chemise roulée
	g.fillStyle = nuance(PAY.chemise, 0.9); g.fillRect(0, 362, W, 34);
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
};
const paysanJambe = (g: G) => {
	const r = alea(103), W = 256, H = 512;
	g.fillStyle = PAY.pantalon; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.08); grain(g, 0, 0, W, H, 2200, r, 0.09, 3); usure(g, W, H, r, 12); plis(g, W, 400, r, 3);
	rapiece(g, 70, 150, 56, 52, nuance(PAY.pantalon, 1.35), PAY.fil, 0.06);
	rapiece(g, 150, 250, 48, 44, "#9a9284", PAY.fil, -0.08);
	// bottes basses de cuir
	g.fillStyle = "#33261a"; g.fillRect(0, 400, W, 112); g.fillStyle = "#45331f"; g.fillRect(0, 400, W, 14);
};


// ---------------------------------------------------------------- « académie » (uniforme d'école de magie, d'après le héros en bleu de la référence)
const ACA = {bleu: "#27247a", bleuS: "#1a1858", or: "#f5c518", orS: "#c89510", blanc: "#eeeaf4", gemme: "#4fb0ff"};
/** Couleurs d'une maison (16/12/2026) : `base` = teinte unique de la tenue (torse, manches, col, mantelet), `sombre` = pantalon,
 *  `accent` = galons, cravate, ceinture, losanges de manche ; `ecusson` = emblème de pouvoir sur la poitrine ; `dos` = motif brodé au dos.
 *  Couleurs sourdes et profondes, un seul accent, chaque maison reconnaissable de loin. `lumiere` = l'uniforme validé de Milo (ACA). */
export type PaletteMaison = {base: string; sombre: string; accent: string; accentS: string; clair: string; haut: string; blanc: string; trame: string; trameJ: string; rayures: string; bouton: string;
	ecusson: {bord: string; champ: string; motif: MotifEcusson; couleur: string; coeur?: string}; dos: string};
export const MAISONS: Record<Maison, PaletteMaison> = {
	lumiere: {base: ACA.bleu, sombre: ACA.bleuS, accent: ACA.or, accentS: ACA.orS, clair: "#ffe98a", haut: "#fbd84a", blanc: ACA.blanc, trame: "rgba(120,130,230,0.22)", trameJ: "rgba(120,130,230,0.14)", rayures: "rgba(130,85,5,0.4)", bouton: "#e8e8f4",
		ecusson: {bord: "#d6d4f4", champ: "#c9741e", motif: "lumiere", couleur: "#ffffff", coeur: "#ffffff"}, dos: "etoile"},
	feu: {base: "#3a1a2c", sombre: "#22101b", accent: "#c4262f", accentS: "#861520", clair: "#ff8a72", haut: "#e8463c", blanc: "#f2e6e2", trame: "rgba(240,110,130,0.16)", trameJ: "rgba(240,110,130,0.1)", rayures: "rgba(60,0,10,0.35)", bouton: "#f2c248",
		ecusson: {bord: "#e8b84a", champ: "#7a121c", motif: "flamme", couleur: "#ff8a2a", coeur: "#ffe27a"}, dos: "flamme"},
	eau: {base: "#1b3d6a", sombre: "#12284a", accent: "#c6d3e0", accentS: "#8494a6", clair: "#f4f9ff", haut: "#e2ecf6", blanc: "#eef4f8", trame: "rgba(110,200,245,0.2)", trameJ: "rgba(110,200,245,0.12)", rayures: "rgba(60,80,110,0.35)", bouton: "#e6eef6",
		ecusson: {bord: "#dfe8f2", champ: "#1f8cc0", motif: "goutte", couleur: "#c4f2ff", coeur: "#ffffff"}, dos: "goutte"},
	terre: {base: "#3b5229", sombre: "#26371a", accent: "#c98f2c", accentS: "#8c5f16", clair: "#f2cc78", haut: "#dfa84a", blanc: "#efe9da", trame: "rgba(190,225,120,0.15)", trameJ: "rgba(190,225,120,0.1)", rayures: "rgba(80,50,0,0.35)", bouton: "#e8dcb8",
		ecusson: {bord: "#ead8a8", champ: "#6a4a22", motif: "montagne", couleur: "#a6cc6a", coeur: "#f6f2dc"}, dos: "montagne"},
	// 16/12/2026 (retour de Sacha : trop proche de l'indigo de Milo) : améthyste chaude et saturée (teinte ≈ 290°, l'indigo est à 242°), accent jaune pâle plus franc
	foudre: {base: "#5f1f78", sombre: "#3a1150", accent: "#f4e27a", accentS: "#b8a23e", clair: "#fff6b8", haut: "#f8ea96", blanc: "#f4ecf6", trame: "rgba(240,150,255,0.2)", trameJ: "rgba(240,150,255,0.12)", rayures: "rgba(110,90,10,0.35)", bouton: "#f6eec0",
		ecusson: {bord: "#f4e27a", champ: "#8a2ab8", motif: "eclair", couleur: "#fff4a0"}, dos: "eclair"},
	air: {base: "#4a8c88", sombre: "#2f625f", accent: "#f2f5f2", accentS: "#b2c4c0", clair: "#ffffff", haut: "#f6faf8", blanc: "#ffffff", trame: "rgba(220,255,245,0.16)", trameJ: "rgba(220,255,245,0.1)", rayures: "rgba(60,110,105,0.3)", bouton: "#ffffff",
		ecusson: {bord: "#f4f8f6", champ: "#2e7c78", motif: "tourbillon", couleur: "#ffffff"}, dos: "tourbillon"},
};
const academieTorse = (g: G, dos: boolean, P: PaletteMaison = MAISONS.lumiere) => {
	const r = alea(dos ? 111 : 110), S = 512;
	g.fillStyle = P.base; g.fillRect(0, 0, S, S); losanges(g, S, S, P.trame, 40); grain(g, 0, 0, S, S, 800, r, 0.03, 3);
	if (!dos) {
		// cravate d'or (la même que Côme, recolorée) qui descend sous le mantelet, brandebourgs argentés, écusson doré à étoile
		// col de chemise blanc peint (plus de plaque 3D), puis la cravate par-dessus
		g.fillStyle = P.blanc; g.beginPath(); g.moveTo(204, 0); g.lineTo(308, 0); g.lineTo(256, 92); g.closePath(); g.fill();
		cravate(g, {haut: P.accent, bas: P.accentS, rayures: P.rayures});
		brandebourgs(g, {ys: [258, 300, 342], x0: 234, x1: 278, ganse: P.accent, bouton: P.bouton});
		// badge de pouvoir « lumière » : bouclier orangé à bord clair et étoile blanche (relevé sur les gros plans gp1/gp2)
		ecusson(g, {x: 386, y: 246, w: 62, ...P.ecusson});
	} else embleme(g, 256, 230, 60, P.dos, P.accent, P.sombre);
	// large ceinture d'or (même pièce que celle de Côme), boucle à deux barres, basque indigo
	ceintureLarge(g, S, {y: 402, h: 44, fond: P.accent, bords: P.accentS, r, boucle: dos ? undefined : {fond: P.bouton, barres: P.accentS, echelle: 1.9}});
	basque(g, S, {y: 450, fond: P.base});
};
const academieManche = (g: G, peau: string, P: PaletteMaison = MAISONS.lumiere) => {
	const r = alea(112), W = 256, MAIN = 396;
	g.fillStyle = P.base; g.fillRect(0, 0, W, MAIN); losanges(g, W, MAIN, P.trame, 40);
	// trois losanges d'or allongés en haut de la manche (même pièce que Côme)
	// proportions relevées sur gp0 (de l'épaule à la fin de la manchette = 100 %) : losanges 6-36 %, contour jaune à 40 %, bleu qui continue,
	// filet jaune à 86 %, bracelet blanc 89-100 %, puis la peau
	losangesManche(g, {xs: [44, 128, 212], y: 67, w: 46, h: 124, forme: "grain", bord: P.clair, haut: P.haut, bas: P.accent});
	bandesManche(g, W, {bandes: [[130, 30, P.accent], [314, 14, P.accent]], poignet: {y: 330, h: 66, haut: "#eceaea", bas: "#d6d4d6"}});
	trame(g, 0, 330, W, 66, 3, 0.06); grain(g, 0, 330, W, 66, 300, r, 0.05, 2);
	g.fillStyle = peau; g.fillRect(0, MAIN, W, 512 - MAIN);
	void r;
};
const academieJambe = (g: G, P: PaletteMaison = MAISONS.lumiere) => {
	const W = 256, H = 512;
	g.fillStyle = P.sombre; g.fillRect(0, 0, W, H); losanges(g, W, 330, P.trameJ, 40);
	// bottes brun sombre à boucles claires
	g.fillStyle = "#3a2618"; g.fillRect(0, 330, W, 182); g.fillStyle = "#4a3220"; g.fillRect(0, 330, W, 12);
	for (const y of [380, 450]) {g.fillStyle = "#e8e8f4"; g.fillRect(110, y, 34, 28); g.fillStyle = "#3a2618"; g.fillRect(118, y + 7, 18, 14);}
};

// ---------------------------------------------------------------- armure sobre et jupe (16/12/2026)
/** Cotte de mailles unie : rangées d'anneaux très fins, lisibles de près, aplat gris de loin. */
const maille = (g: G, x: number, y: number, w: number, h: number, c: string) => {
	g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = 1.6;
	for (let j = 0, yy = y; yy < y + h + 8; j++, yy += 7) for (let xx = x - (j % 2) * 4; xx < x + w + 8; xx += 8) {
		g.strokeStyle = nuance(c, 1.22); g.beginPath(); g.arc(xx, yy, 3.6, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
		g.strokeStyle = nuance(c, 0.7); g.beginPath(); g.arc(xx, yy + 1, 3.6, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
	}
	g.restore();
};
/** Plaque d'acier simple (brassard, genouillère) : reflet en haut, ombre en bas, deux rivets. */
const plaque = (g: G, x: number, y: number, w: number, h: number, c: string) => {
	const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, nuance(c, 1.3)); d.addColorStop(0.35, nuance(c, 1.08)); d.addColorStop(1, nuance(c, 0.72));
	g.fillStyle = d; g.fillRect(x, y, w, h);
	g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(x, y, w, 5); g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(x, y + h - 6, w, 6);
	for (const px of [x + w * 0.25, x + w * 0.75]) {g.fillStyle = nuance(c, 0.6); g.beginPath(); g.arc(px + 1, y + h / 2 + 1, 6, 0, 7); g.fill(); g.fillStyle = nuance(c, 1.45); g.beginPath(); g.arc(px, y + h / 2, 5, 0, 7); g.fill();}
};
/** Texture de la jupe longue (`jupeGeo`) : u = tour de taille (0,5 = devant), v = 0 à la taille → 1 à l'ourlet. Étoffe unie, tablier
 *  plein par-devant (bord cousu), ourlet plus sombre. */
export const texJupe = (c: string, tablier?: string) => toile(`jupe-${c}-${tablier}`, 1024, 512, (g) => {
	const W = 1024, H = 512, r = alea(77);
	g.fillStyle = c; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.08); grain(g, 0, 0, W, H, 3000, r, 0.07, 3);
	for (let i = 0; i < 14; i++) {const x = (i + 0.5) * W / 14 + (r() - 0.5) * 20; const d = g.createLinearGradient(x - 18, 0, x + 18, 0); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(0,0,0,0.12)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x - 18, H * 0.25, 36, H * 0.75);}
	g.fillStyle = nuance(c, 0.7); g.fillRect(0, H - 26, W, 26);
	if (tablier) {
		const x0 = W * 0.355, x1 = W * 0.645, y1 = H * 0.8;
		g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(x0 + 4, 0, x1 - x0, y1 + 5);
		g.fillStyle = tablier; g.fillRect(x0, 0, x1 - x0, y1); trame(g, x0, 0, x1 - x0, y1, 5, 0.1);
		g.save(); g.strokeStyle = nuance(tablier, 0.7); g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(x0 + 10, -10, x1 - x0 - 20, y1 - 2); g.restore();
		g.fillStyle = nuance(tablier, 0.8); g.fillRect(x0, y1 - 10, x1 - x0, 10);
		piece(g, x0 + (x1 - x0) * 0.58, H * 0.42, 62, 56, melange(tablier, "#c9884a", 0.45), 0.06);
	}
});

// ---------------------------------------------------------------- torse
const devant = (h: Habit, dos: boolean) => (g: G) => {
	if (h.type === "mesure") {MODELES_TENUE[h.modele]?.torse(g, dos); return;}
	const r = alea(11 + (("graine" in h && h.graine) || 0) * 31 + (dos ? 5 : 0)), S = 512;
	if (h.type === "signature" && h.perso === "academie" && h.maison) {academieTorse(g, dos, MAISONS[h.maison]); return;}
	if (h.type === "signature") {({milo: miloTorse, come: comeTorse, rival: rivalTorse, mage: mageTorse, paysan: paysanTorse, academie: academieTorse})[h.perso](g, dos); ombreBords(g, S, S); return;}
	if (h.type === "tunique") {
		const chem = h.chemise ?? "#e9dcc0";
		g.fillStyle = h.c1; g.fillRect(0, 0, S, S); trame(g, 0, 0, S, S, 4, 0.09); grain(g, 0, 0, S, S, 5000, r, 0.1, 3); plis(g, S, S, r);
		if (!dos) {lacet(g, 256, 0, 150, 168, chem, nuance(h.c1, 0.62)); piece(g, 320, 250, 78, 70, melange(h.c1, "#d9743a", 0.75), 0.06); piece(g, 96, 330, 62, 56, nuance(h.c1, 1.35), -0.08);}
		else {piece(g, 150, 150, 90, 80, nuance(h.c1, 1.3), 0.05); piece(g, 330, 300, 60, 60, melange(h.c1, "#d9743a", 0.6), -0.1);}
		ceinture(g, S, 416, "#4a2f1c", dos ? null : "#b08a4a");
		g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 462, S, 50);
	} else if (h.type === "uniforme") {
		const clair = h.clair ?? "#f2f2f6";
		g.fillStyle = h.c1; g.fillRect(0, 0, S, S); trame(g, 0, 0, S, S, 4, 0.06); losanges(g, S, S, nuance(h.c1, 1.45)); grain(g, 0, 0, S, S, 3500, r, 0.07, 3);
		if (!dos) {
			g.fillStyle = nuance(h.c1, 0.72); g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(512, 70); g.lineTo(256, 196); g.lineTo(0, 70); g.closePath(); g.fill();
			galon(g, [[-10, 62], [256, 192], [522, 62]], h.accent, 22);
			// jabot / plastron
			g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(290, 96); g.lineTo(256, 150); g.lineTo(222, 96); g.closePath(); g.fill();
			g.fillStyle = h.accent; g.beginPath(); g.moveTo(212, 0); g.lineTo(300, 0); g.lineTo(286, 92); g.lineTo(256, 140); g.lineTo(226, 92); g.closePath(); g.fill();
			g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(232, 0); g.lineTo(256, 0); g.lineTo(250, 110); g.closePath(); g.fill();
			embleme(g, 392, 232, 34, h.embleme ?? "etoile", h.accent, nuance(h.c1, 0.6));
			// brandebourgs
			for (let i = 0; i < 3; i++) {
				const y = 256 + i * 46;
				g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 10; g.beginPath(); g.moveTo(206, y + 3); g.lineTo(306, y + 3); g.stroke();
				g.strokeStyle = clair; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(206, y); g.lineTo(306, y); g.stroke();
				g.fillStyle = clair; for (const x of [206, 306]) {g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();}
				g.fillStyle = h.accent; g.beginPath(); g.arc(256, y, 8, 0, 7); g.fill();
			}
		} else {
			galon(g, [[-10, 62], [256, 150], [522, 62]], h.accent, 18);
			g.strokeStyle = nuance(h.c1, 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(256, 150); g.lineTo(256, 420); g.stroke();
		}
		ceinture(g, S, 410, h.accent, dos ? null : nuance(h.c1, 0.85));
		g.fillStyle = nuance(h.c1, 0.7); g.fillRect(0, 456, S, 56); losanges(g, S, S, "rgba(255,255,255,0.05)");
	} else if (h.type === "robe") {
		const tab = h.tablier ?? "#e6dcc6";
		g.fillStyle = h.c1; g.fillRect(0, 0, S, S); trame(g, 0, 0, S, S, 4, 0.08); grain(g, 0, 0, S, S, 4000, r, 0.09, 3); plis(g, S, S, r, 5);
		if (!dos) {
			lacet(g, 256, 0, 140, 150, "#f1e6cf", nuance(h.c1, 0.6));
			g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(96, 236, 328, 280);
			g.fillStyle = tab; g.fillRect(92, 228, 328, 290); trame(g, 92, 228, 328, 290, 5, 0.1);
			g.strokeStyle = nuance(tab, 0.7); g.lineWidth = 4; g.strokeRect(100, 236, 312, 280);
			piece(g, 300, 340, 70, 64, melange(tab, "#c9884a", 0.5), 0.08);
			g.fillStyle = nuance(tab, 0.85); g.fillRect(0, 218, S, 22);
		} else {g.fillStyle = "#e6dcc6"; g.fillRect(0, 218, S, 22); g.fillStyle = "#e6dcc6"; g.beginPath(); g.moveTo(226, 240); g.lineTo(286, 240); g.lineTo(300, 330); g.lineTo(256, 300); g.lineTo(212, 330); g.closePath(); g.fill();}
	} else if (h.type === "mage") {
		g.fillStyle = h.c1; g.fillRect(0, 0, S, S); trame(g, 0, 0, S, S, 4, 0.07); grain(g, 0, 0, S, S, 3500, r, 0.08, 3); plis(g, S, S, r, 7);
		g.fillStyle = nuance(h.c1, 0.6); g.fillRect(216, 0, 80, S);
		galon(g, [[206, -10], [206, 522]], h.accent, 12); galon(g, [[306, -10], [306, 522]], h.accent, 12);
		g.fillStyle = h.accent; for (let i = 0; i < 6; i++) {g.beginPath(); g.arc(256, 40 + i * 62, 10, 0, 7); g.fill();}
		g.strokeStyle = nuance(h.c1, 1.7); g.lineWidth = 4; g.lineCap = "round";
		for (const x of [110, 402]) for (let i = 0; i < 5; i++) {
			const y = 60 + i * 84; g.beginPath();
			if (i % 3 === 0) {g.moveTo(x - 14, y - 18); g.lineTo(x + 14, y); g.lineTo(x - 14, y + 18);}
			else if (i % 3 === 1) {g.moveTo(x, y - 20); g.lineTo(x, y + 20); g.moveTo(x - 14, y - 6); g.lineTo(x + 14, y + 6);}
			else {g.moveTo(x - 14, y + 18); g.lineTo(x, y - 18); g.lineTo(x + 14, y + 18);}
			g.stroke();
		}
		if (!dos) ceinture(g, S, 410, "#5a3a20", h.accent);
	} else {
		// armure : plaques de métal rivetées ; avec tabard (gardes t4), cotte de mailles unie sous le tabard
		g.fillStyle = h.c1; g.fillRect(0, 0, S, S);
		if (h.tabard) maille(g, 0, 0, S, S, h.c1);
		else for (let j = 0; j < 4; j++) {
			const y = j * 128; const d = g.createLinearGradient(0, y, 0, y + 128); d.addColorStop(0, nuance(h.c1, 1.35)); d.addColorStop(0.5, h.c1); d.addColorStop(1, nuance(h.c1, 0.6));
			g.fillStyle = d; g.fillRect(0, y, S, 124);
			g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, y + 122, S, 6);
			for (let x = 24; x < S; x += 58) {g.fillStyle = nuance(h.c1, 1.6); g.beginPath(); g.arc(x, y + 104, 6, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.arc(x + 2, y + 106, 6, 0, 7); g.fill(); g.fillStyle = nuance(h.c1, 1.5); g.beginPath(); g.arc(x, y + 104, 4.5, 0, 7); g.fill();}
		}
		if (!h.tabard) for (let i = 0; i < 400; i++) {g.strokeStyle = `rgba(255,255,255,${0.04 * r()})`; g.lineWidth = 1; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y); g.stroke();}
		if (!dos && !h.tabard) {g.fillStyle = h.accent; g.beginPath(); g.arc(256, 190, 62, 0, 7); g.fill(); g.fillStyle = h.c1; g.beginPath(); g.arc(256, 190, 40, 0, 7); g.fill(); g.fillStyle = h.accent; g.fillRect(246, 220, 20, 120);}
		if (h.tabard) {
			// tabard aux couleurs de l'académie (16/12/2026, gardes) : panneau d'étoffe sur la cotte, galon qui fait tout le tour, étoile brodée
			const bord = h.tabardBord ?? h.accent, X0 = 150, X1 = 362;
			g.fillStyle = bord; g.fillRect(X0 - 8, 0, X1 - X0 + 16, S);
			g.fillStyle = h.tabard; g.fillRect(X0, 0, X1 - X0, S);
			g.fillStyle = bord; g.fillRect(X0, 392, X1 - X0, 12);
			embleme(g, 256, 196, 46, "etoile", bord, h.tabard);
			// ceinture de cuir qui fait le tour, par-dessus le tabard
			g.fillStyle = "#3a2a1e"; g.fillRect(0, 404, S, 24); g.fillStyle = "#56402c"; g.fillRect(0, 404, S, 4);
		}
	}
	ombreBords(g, S, S);
};
const cote = (h: Habit) => (g: G) => {
	if (h.type === "mesure") {MODELES_TENUE[h.modele]?.cote(g); return;}
	const r = alea(3), W = 256, H = 512;
	if (h.type === "signature") {
		if (h.perso === "milo") {
			degV(g, 0, 0, W, H, "#bf5431", "#783420"); trame(g, 0, 0, W, H, 4, 0.09); grain(g, 0, 0, W, H, 2200, r, 0.1, 3); plis(g, W, H, r, 3);
			degV(g, 0, 380, W, 24, "#e0a52c", "#b87a16"); zigzag(g, 0, W, 392, 6, 12, "#7a3a14", 3); degV(g, 0, 416, W, 38, "#d8c08a", "#8a6e3a");
			g.strokeStyle = "rgba(70,44,14,0.75)"; g.lineWidth = 3; for (let x = -20; x < W + 20; x += 15) {g.beginPath(); g.moveTo(x, 452); g.quadraticCurveTo(x + 10, 436, x + 20, 418); g.stroke();}
			degV(g, 0, 462, W, 50, "#71321d", "#512415");
		} else if (h.perso === "rival") {
			degV(g, 0, 0, W, H, nuance(RIV.fond, 1.12), nuance(RIV.fond, 0.8)); losanges(g, W, H, "rgba(150,130,200,0.2)", 46);
			g.fillStyle = "#0f0c18"; g.fillRect(0, 384, W, 64); g.fillStyle = RIV.or; g.fillRect(0, 382, W, 4); g.fillRect(0, 446, W, 4);
			g.fillStyle = "#a3202c"; g.fillRect(0, 450, W, 62); g.fillStyle = RIV.or; g.fillRect(0, 506, W, 3);
		} else if (h.perso === "academie") {
			const P = MAISONS[h.maison ?? "lumiere"];
			g.fillStyle = P.base; g.fillRect(0, 0, W, H); losanges(g, W, H, P.trame, 40);
			ceintureLarge(g, W, {y: 402, h: 44, fond: P.accent, bords: P.accentS});
		} else if (h.perso === "paysan") {
			g.fillStyle = PAY.tunique; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.08); grain(g, 0, 0, W, H, 2000, r, 0.09, 3); usure(g, W, H, r, 10);
			g.fillStyle = "#3a2c1e"; g.fillRect(0, 408, W, 22);
		} else if (h.perso === "mage") {
			degV(g, 0, 0, W, H, nuance(MAG.fond, 1.25), nuance(MAG.fond, 0.7)); trame(g, 0, 0, W, H, 4, 0.07); grain(g, 0, 0, W, H, 1500, r, 0.07, 3);
			ceinture(g, W, 404, MAG.cuirS, null); degV(g, 30, 420, 90, 70, nuance(MAG.cuir, 1.1), MAG.cuirS); couture(g, 36, 426, 78, 58, "rgba(240,210,160,0.55)");
			degV(g, 0, 448, W, 64, nuance(MAG.fond, 0.9), nuance(MAG.fond, 0.55));
		} else {
			degV(g, 0, 0, W, H, "#1a9586", "#0e5049"); trame(g, 0, 0, W, H, 4, 0.06); damas(g, W, H, "rgba(160,255,230,0.13)");
			degV(g, 0, 408, W, 44, "#2a2a34", "#08080c"); g.fillStyle = "#f0c44a"; g.fillRect(0, 408, W, 4); g.fillRect(0, 448, W, 4); zigzag(g, 0, W, 496, 5, 14, "#f0c44a", 3);
		}
		ombreBords(g, W, H); return;
	}
	g.fillStyle = h.c1; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.08); grain(g, 0, 0, W, H, 2200, r, 0.09, 3);
	if (h.type === "uniforme") {losanges(g, W, H, nuance(h.c1, 1.45)); ceinture(g, W, 410, h.accent, null); g.fillStyle = nuance(h.c1, 0.7); g.fillRect(0, 456, W, 56);}
	else if (h.type === "tunique") {ceinture(g, W, 416, "#4a2f1c", null); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 462, W, 50);}
	else if (h.type === "robe") {g.fillStyle = "#e6dcc6"; g.fillRect(0, 218, W, 22);}
	ombreBords(g, W, H);
};
export const facesTorse = (h: Habit): Faces => {
	const c = cleDe(h);
	return {
		devant: toile(`t-dev-${c}`, 1024, 1024, (g) => {g.scale(2, 2); devant(h, false)(g);}), dos: toile(`t-dos-${c}`, 1024, 1024, (g) => {g.scale(2, 2); devant(h, true)(g);}),
		cote: toile(`t-cote-${c}`, 512, 1024, (g) => {g.scale(2, 2); cote(h)(g);}),
		dessus: toile(`t-dessus-${c}`, 64, 64, (g) => {g.fillStyle = nuance(h.c1, 0.8); g.fillRect(0, 0, 64, 64);}),
	};
};

// ---------------------------------------------------------------- manche (bras d'un bloc, main peinte en bas)
export const manche = (h: Habit, peau: string) => toile(`manche-${cleDe(h)}-${peau}`, 512, 1024, (g) => {
	g.scale(2, 2);
	const r = alea(23), W = 256, H = 512, MAIN = 396;
	if (h.type === "signature" && h.perso === "academie" && h.maison) {academieManche(g, peau, MAISONS[h.maison]); return;}
	if (h.type === "signature") {({milo: miloManche, come: comeManche, rival: rivalManche, mage: mageManche, paysan: paysanManche, academie: academieManche})[h.perso](g, peau); ombreBords(g, W, MAIN); return;}
	if (h.type === "tunique") {
		const chem = h.chemise ?? "#e9dcc0";
		g.fillStyle = chem; g.fillRect(0, 0, W, MAIN); trame(g, 0, 0, W, MAIN, 5, 0.1);
		for (let y = 150; y < MAIN - 20; y += 34) {g.fillStyle = "rgba(120,100,70,0.16)"; g.fillRect(0, y, W, 12);}
		g.fillStyle = h.c1; g.fillRect(0, 0, W, 132); trame(g, 0, 0, W, 132, 4, 0.09);
		g.fillStyle = nuance(h.c1, 0.6); g.fillRect(0, 122, W, 12);
		piece(g, 130, 210, 72, 66, melange(chem, "#b8a888", 0.7), 0.07);
		g.fillStyle = nuance(chem, 0.72); g.fillRect(0, MAIN - 22, W, 22);
	} else if (h.type === "uniforme") {
		const clair = h.clair ?? "#f2f2f6";
		g.fillStyle = h.c1; g.fillRect(0, 0, W, MAIN); trame(g, 0, 0, W, MAIN, 4, 0.06); losanges(g, W, MAIN, nuance(h.c1, 1.4), 40);
		for (let i = 0; i < 4; i++) {
			const x = 40 + i * 59;
			g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 20, 104); g.lineTo(x, 176); g.lineTo(x - 16, 104); g.closePath(); g.fill();
			g.fillStyle = h.accent; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 18, 100); g.lineTo(x, 170); g.lineTo(x - 18, 100); g.closePath(); g.fill();
			g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 5, 100); g.lineTo(x, 170); g.lineTo(x - 18, 100); g.closePath(); g.fill();
		}
		g.fillStyle = h.accent; g.fillRect(0, 258, W, 22); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 258, W, 5);
		g.fillStyle = nuance(h.c1, 0.72); g.fillRect(0, 280, W, 46);
		g.fillStyle = clair; g.fillRect(0, 326, W, 44); trame(g, 0, 326, W, 44, 5, 0.08);
		g.fillStyle = h.accent; g.fillRect(0, 370, W, 26);
	} else if (h.type === "robe") {
		g.fillStyle = "#efe4cc"; g.fillRect(0, 0, W, MAIN); trame(g, 0, 0, W, MAIN, 5, 0.1); plis(g, W, MAIN, r, 4);
		g.fillStyle = h.c1; g.fillRect(0, 0, W, 110); g.fillStyle = nuance(h.c1, 0.6); g.fillRect(0, 102, W, 10);
		g.fillStyle = nuance("#efe4cc", 0.75); g.fillRect(0, MAIN - 20, W, 20);
	} else if (h.type === "mesure") {
		MODELES_TENUE[h.modele]?.manche(g, peau);
	} else if (h.type === "mage") {
		g.fillStyle = h.c1; g.fillRect(0, 0, W, MAIN); trame(g, 0, 0, W, MAIN, 4, 0.07); plis(g, W, MAIN, r, 4);
		g.fillStyle = h.accent; g.fillRect(0, MAIN - 34, W, 34); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(0, MAIN - 34, W, 6);
	} else if (h.type === "armure" && h.tabard) {
		// gardes t4 (16/12/2026, retour de Sacha : anneaux trop chargés) : manche de mailles unie, un seul brassard d'acier sur l'avant-bras
		g.fillStyle = h.c1; g.fillRect(0, 0, W, MAIN); maille(g, 0, 0, W, MAIN, h.c1);
		plaque(g, 0, 262, W, 104, h.c1);
		g.fillStyle = "#4a3424"; g.fillRect(0, 366, W, MAIN - 366); g.fillStyle = "#5e4430"; g.fillRect(0, 366, W, 5);
	} else {
		for (let j = 0; j < 4; j++) {const y = j * 99; const d = g.createLinearGradient(0, y, 0, y + 99); d.addColorStop(0, nuance(h.c1, 1.35)); d.addColorStop(1, nuance(h.c1, 0.6)); g.fillStyle = d; g.fillRect(0, y, W, 95); g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, y + 94, W, 5);}
	}
	// main : peau, avec l'ombre de la manche
	g.fillStyle = h.type === "armure" ? (h.tabard ? "#4a3424" : nuance(h.c1, 0.8)) : h.type === "mesure" && h.gant ? h.gant : peau; g.fillRect(0, MAIN, W, H - MAIN);
	const d = g.createLinearGradient(0, MAIN, 0, MAIN + 40); d.addColorStop(0, "rgba(90,40,20,0.4)"); d.addColorStop(1, "rgba(90,40,20,0)");
	g.fillStyle = d; g.fillRect(0, MAIN, W, 40);
	ombreBords(g, W, H);
});

// ---------------------------------------------------------------- jambe (botte peinte en bas)
export const jambe = (h: Habit) => toile(`jambe-${cleDe(h)}`, 512, 1024, (g) => {
	g.scale(2, 2);
	const r = alea(41 + (("graine" in h && h.graine) || 0)), W = 256, H = 512;
	if (h.type === "mesure") {MODELES_TENUE[h.modele]?.jambe(g); return;}
	if (h.type === "signature" && h.perso === "academie" && h.maison) {academieJambe(g, MAISONS[h.maison]); return;}
	if (h.type === "signature") {({milo: miloJambe, come: comeJambe, rival: rivalJambe, mage: mageJambe, paysan: paysanJambe, academie: academieJambe})[h.perso](g); ombreBords(g, W, H); return;}
	const pant = h.type === "tunique" ? h.pantalon ?? "#5a4632" : h.type === "uniforme" ? h.pantalon ?? nuance(h.c1, 0.55) : h.type === "armure" ? (h.tabard ? "#34374a" : h.c1) : nuance(h.c1, 0.85);
	g.fillStyle = pant; g.fillRect(0, 0, W, H); trame(g, 0, 0, W, H, 4, 0.08); grain(g, 0, 0, W, H, 2500, r, 0.09, 3); plis(g, W, H, r, 4);
	if (h.type === "tunique") {piece(g, 70, 150, 74, 70, nuance(pant, 1.4), 0.08); piece(g, 150, 60, 50, 46, melange(pant, "#b8743a", 0.55), -0.1);}
	if (h.type === "robe" && h.jupe) {
		// sous la jupe 3D : bas sombres, souliers de cuir (seul le bas de la jambe dépasse)
		g.fillStyle = "#3a302c"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a1c14"; g.fillRect(0, 400, W, 112); g.fillStyle = "#4a3222"; g.fillRect(0, 400, W, 10);
	} else if (h.type === "robe" && h.tablierPlein) {g.fillStyle = h.tablier ?? "#e6dcc6"; g.fillRect(0, 0, W, 250); trame(g, 0, 0, W, 250, 5, 0.1); g.fillStyle = nuance(h.tablier ?? "#e6dcc6", 0.8); g.fillRect(0, 244, W, 6);}
	else if (h.type === "robe") {g.fillStyle = h.tablier ?? "#e6dcc6"; g.fillRect(40, 0, 176, 170); trame(g, 40, 0, 176, 170, 5, 0.1); g.fillStyle = nuance(h.c1, 0.7); g.fillRect(0, 360, W, 14);}
	if (h.type === "mage") {g.fillStyle = h.accent; g.fillRect(0, 420, W, 18);}
	if (h.type === "armure" && h.tabard) plaque(g, 0, 128, W, 92, "#9aa2b4"); // genouillère d'acier
	else if (h.type === "armure") {for (let j = 0; j < 4; j++) {const y = j * 100; const d = g.createLinearGradient(0, y, 0, y + 100); d.addColorStop(0, nuance(h.c1, 1.35)); d.addColorStop(1, nuance(h.c1, 0.6)); g.fillStyle = d; g.fillRect(0, y, W, 96); g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, y + 95, W, 5);}}
	if (h.type !== "robe" && h.type !== "mage") {
		// bottes : cuir sombre, revers, sangle et boucle
		const cuir = h.type === "armure" ? nuance(h.c1, 0.5) : "#3a2618", Y = 330;
		g.fillStyle = cuir; g.fillRect(0, Y, W, H - Y); grain(g, 0, Y, W, H - Y, 900, r, 0.1, 3);
		g.fillStyle = nuance(cuir, 1.5); g.fillRect(0, Y, W, 24); g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(0, Y + 24, W, 6);
		g.fillStyle = nuance(cuir, 0.6); g.fillRect(0, 410, W, 22);
		g.fillStyle = h.type === "uniforme" ? h.accent : "#b08a4a"; g.fillRect(104, 404, 48, 34); g.fillStyle = cuir; g.fillRect(116, 414, 24, 14);
		g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, 488, W, 24);
	}
	ombreBords(g, W, H);
});
