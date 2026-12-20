// Textures peintes en code (canvas) pour le style « cubique fait maison » (23/11/2026) : tissus tricotés, jean,
// pavés, façades, banderoles. Inspiration : vidéos cubiques faites hors Roblox de la collection « Ai Creative »
// (thedrizzleshow, goopie.yt) : vêtements détaillés en texture, couleurs saturées, décors chargés.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

/** Générateur pseudo-aléatoire déterministe (le rendu doit être identique d'une image à l'autre). */
export const rnd = (i: number, s = 0) => {
	const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const teinte = (c: string, k: number) => {
	const col = new THREE.Color(c);
	const hsl = {h: 0, s: 0, l: 0};
	col.getHSL(hsl);
	col.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l * k, 0, 1));
	return "#" + col.getHexString();
};
export const plusClair = (c: string, k = 1.18) => teinte(c, k);
export const plusFonce = (c: string, k = 0.78) => teinte(c, k);

export const toile = (cle: string, l: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
	const k = cle + (rep ? rep.join("x") : "");
	let t = cache.get(k);
	if (t) return t;
	const c = document.createElement("canvas");
	c.width = l; c.height = h;
	const g = c.getContext("2d")!;
	dessin(g);
	t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	if (rep) {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);}
	cache.set(k, t);
	return t;
};

// ---------------------------------------------------------------- tissus
/** Maille de pull : côtes verticales et petits points. */
const maille = (g: CanvasRenderingContext2D, l: number, h: number, couleur: string) => {
	g.fillStyle = couleur; g.fillRect(0, 0, l, h);
	g.fillStyle = plusFonce(couleur, 0.9);
	for (let x = 0; x < l; x += 9) g.fillRect(x, 0, 3, h);
	for (let i = 0; i < l * h / 90; i++) {
		g.fillStyle = rnd(i, 3) > 0.5 ? plusClair(couleur, 1.08) : plusFonce(couleur, 0.92);
		g.fillRect(rnd(i, 1) * l, rnd(i, 2) * h, 2, 2);
	}
};
const coton = (g: CanvasRenderingContext2D, l: number, h: number, couleur: string) => {
	g.fillStyle = couleur; g.fillRect(0, 0, l, h);
	for (let i = 0; i < l * h / 60; i++) {
		g.fillStyle = rnd(i, 7) > 0.5 ? plusClair(couleur, 1.05) : plusFonce(couleur, 0.95);
		g.fillRect(rnd(i, 5) * l, rnd(i, 6) * h, 2, 2);
	}
};
const piqure = (g: CanvasRenderingContext2D, couleur: string, larg = 3) => {
	g.strokeStyle = couleur; g.lineWidth = larg; g.setLineDash([9, 7]);
};
const sansPiqure = (g: CanvasRenderingContext2D) => g.setLineDash([]);
/** Bande côtelée (bas du pull, poignets). */
const cotes = (g: CanvasRenderingContext2D, x: number, y: number, l: number, h: number, couleur: string) => {
	g.fillStyle = plusFonce(couleur, 0.86); g.fillRect(x, y, l, h);
	g.fillStyle = plusFonce(couleur, 0.74);
	for (let i = x; i < x + l; i += 10) g.fillRect(i, y, 4, h);
};

export type Haut = {type: "sweat" | "tee" | "chemise" | "tablier" | "veste"; couleur: string; motif?: string; couleur2?: string};
export type Bas = {type: "jean" | "pantalon" | "short" | "jupe"; couleur: string};

/** Les 6 faces du torse (+x, -x, +y, -y, +z avant, -z dos). */
export const texturesTorse = (h: Haut): THREE.Texture[] => {
	const c = h.couleur, cle = `torse-${h.type}-${c}-${h.motif}-${h.couleur2}`;
	const cote = toile(cle + "-cote", 256, 256, (g) => {
		(h.type === "sweat" ? maille : coton)(g, 256, 256, c);
		if (h.type === "sweat") cotes(g, 0, 226, 256, 30, c);
		if (h.type === "veste") {g.fillStyle = plusFonce(c, 0.85); g.fillRect(0, 0, 256, 256); coton(g, 256, 256, plusFonce(c, 0.9));}
	});
	const dessus = toile(cle + "-dessus", 256, 128, (g) => (h.type === "sweat" ? maille : coton)(g, 256, 128, c));
	const avant = toile(cle + "-avant", 512, 512, (g) => {
		if (h.type === "sweat") {
			maille(g, 512, 512, c);
			cotes(g, 0, 462, 512, 50, c);
			// poche kangourou
			g.fillStyle = plusFonce(c, 0.93);
			g.beginPath(); g.moveTo(110, 300); g.lineTo(402, 300); g.lineTo(440, 458); g.lineTo(72, 458); g.closePath(); g.fill();
			g.strokeStyle = plusFonce(c, 0.7); g.lineWidth = 5; g.stroke();
			piqure(g, plusClair(c, 1.25)); g.beginPath(); g.moveTo(122, 312); g.lineTo(390, 312); g.stroke(); sansPiqure(g);
			// cordons de capuche
			for (const x of [205, 307]) {
				g.strokeStyle = "#f4f1ea"; g.lineWidth = 11; g.lineCap = "round";
				g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x + (x < 256 ? -8 : 8), 110, x + (x < 256 ? -4 : 4), 175); g.stroke();
				g.fillStyle = "#c9ccd3"; g.fillRect(x - 9 + (x < 256 ? -4 : 4), 170, 18, 26);
			}
			// encolure de capuche
			g.fillStyle = plusFonce(c, 0.72);
			g.beginPath(); g.ellipse(256, 0, 120, 46, 0, 0, Math.PI); g.fill();
			if (h.motif) {g.fillStyle = h.couleur2 ?? "#ffffff"; g.font = "900 88px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.fillText(h.motif, 256, 262);}
		} else if (h.type === "tee" || h.type === "veste") {
			coton(g, 512, 512, c);
			g.fillStyle = plusFonce(c, 0.75);
			g.beginPath(); g.ellipse(256, 0, 96, 52, 0, 0, Math.PI); g.fill();
			g.fillStyle = plusFonce(c, 0.88); g.fillRect(0, 488, 512, 24);
			if (h.type === "veste") {
				g.fillStyle = h.couleur2 ?? "#ffffff"; g.fillRect(170, 0, 172, 512);
				coton(g, 1, 1, "#fff");
				g.fillStyle = plusFonce(c, 0.7); g.fillRect(166, 0, 10, 512); g.fillRect(336, 0, 10, 512);
				for (const y of [130, 260, 390]) {g.fillStyle = "#d8b04a"; g.beginPath(); g.arc(150, y, 12, 0, 7); g.fill();}
			}
			if (h.motif === "etoile") {
				g.fillStyle = h.couleur2 ?? "#ffd23a";
				g.beginPath();
				for (let i = 0; i < 10; i++) {const r = i % 2 ? 40 : 96, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(256 + Math.cos(a) * r, 250 + Math.sin(a) * r);}
				g.closePath(); g.fill(); g.strokeStyle = plusFonce(h.couleur2 ?? "#ffd23a", 0.7); g.lineWidth = 6; g.stroke();
			} else if (h.motif === "eclair") {
				g.fillStyle = h.couleur2 ?? "#ffd23a";
				g.beginPath(); [[290, 120], [200, 270], [262, 270], [218, 400], [330, 230], [268, 230], [310, 120]].forEach(([x, y]) => g.lineTo(x, y));
				g.closePath(); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.stroke();
			} else if (h.motif === "rayures") {
				g.fillStyle = h.couleur2 ?? "#ffffff";
				for (let y = 90; y < 470; y += 76) g.fillRect(0, y, 512, 30);
			} else if (h.motif) {
				g.fillStyle = h.couleur2 ?? "#ffffff"; g.font = "900 120px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
				g.fillText(h.motif, 256, 250);
			}
		} else if (h.type === "chemise") {
			coton(g, 512, 512, c);
			g.strokeStyle = plusFonce(c, 0.9); g.lineWidth = 4;
			for (let x = 0; x < 512; x += 46) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}
			for (let y = 0; y < 512; y += 46) {g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();}
			g.fillStyle = "#ffffff";
			g.beginPath(); g.moveTo(170, 0); g.lineTo(256, 90); g.lineTo(220, 20); g.closePath(); g.fill();
			g.beginPath(); g.moveTo(342, 0); g.lineTo(256, 90); g.lineTo(292, 20); g.closePath(); g.fill();
			g.fillStyle = h.couleur2 ?? "#c0392b"; g.beginPath(); g.moveTo(244, 60); g.lineTo(268, 60); g.lineTo(282, 380); g.lineTo(256, 420); g.lineTo(230, 380); g.closePath(); g.fill();
		} else {
			// tablier de boulanger sur tee-shirt
			coton(g, 512, 512, c);
			g.fillStyle = h.couleur2 ?? "#ffffff";
			g.beginPath(); g.roundRect(118, 70, 276, 442, 30); g.fill();
			g.strokeStyle = "#d9d4c8"; g.lineWidth = 6; g.stroke();
			g.fillStyle = "#e7e1d3"; g.beginPath(); g.roundRect(176, 300, 160, 110, 14); g.fill();
			g.strokeStyle = h.couleur2 ?? "#ffffff"; g.lineWidth = 14;
			g.beginPath(); g.moveTo(150, 70); g.lineTo(140, 0); g.moveTo(362, 70); g.lineTo(372, 0); g.stroke();
			if (h.motif) {g.fillStyle = "#c8902e"; g.font = "900 56px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.fillText(h.motif, 256, 220);}
		}
	});
	const dos = toile(cle + "-dos", 512, 512, (g) => {
		(h.type === "sweat" ? maille : coton)(g, 512, 512, c);
		if (h.type === "sweat") {
			cotes(g, 0, 462, 512, 50, c);
			g.fillStyle = plusFonce(c, 0.8); g.beginPath(); g.moveTo(130, 0); g.quadraticCurveTo(256, 230, 382, 0); g.fill();
			g.strokeStyle = plusFonce(c, 0.65); g.lineWidth = 5; g.stroke();
		}
	});
	return [cote, cote, dessus, dessus, avant, dos];
};

/** Manche : la même maille, avec poignet côtelé en bas. */
export const textureManche = (h: Haut) => toile(`manche-${h.type}-${h.couleur}`, 128, 256, (g) => {
	(h.type === "sweat" ? maille : coton)(g, 128, 256, h.type === "veste" ? plusFonce(h.couleur, 0.95) : h.couleur);
	if (h.type === "sweat") cotes(g, 0, 214, 128, 42, h.couleur);
	else {g.fillStyle = plusFonce(h.couleur, 0.85); g.fillRect(0, 236, 128, 20);}
});

/** Jambe : jean (sergé, coutures orange), pantalon, short. Faces : côté, côté, dessus, dessous, avant, arrière. */
export const texturesJambe = (b: Bas): THREE.Texture[] => {
	const c = b.couleur, cle = `jambe-${b.type}-${c}`;
	const fond = (g: CanvasRenderingContext2D, l: number, h: number) => {
		g.fillStyle = c; g.fillRect(0, 0, l, h);
		if (b.type === "jean") {
			g.strokeStyle = plusClair(c, 1.12); g.lineWidth = 2;
			for (let i = -h; i < l; i += 7) {g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();}
		}
		for (let i = 0; i < l * h / 70; i++) {
			g.fillStyle = rnd(i, 9) > 0.5 ? plusClair(c, 1.07) : plusFonce(c, 0.93);
			g.fillRect(rnd(i, 10) * l, rnd(i, 11) * h, 2, 2);
		}
	};
	const avant = toile(cle + "-avant", 256, 512, (g) => {
		fond(g, 256, 512);
		if (b.type === "jean") {
			// usure claire au genou, couture et poche
			const d = g.createRadialGradient(128, 300, 10, 128, 300, 110);
			d.addColorStop(0, "rgba(255,255,255,0.22)"); d.addColorStop(1, "rgba(255,255,255,0)");
			g.fillStyle = d; g.fillRect(0, 150, 256, 300);
			piqure(g, "#e39a3b", 4);
			g.beginPath(); g.moveTo(28, 0); g.quadraticCurveTo(40, 70, 0, 110); g.stroke();
			g.beginPath(); g.moveTo(230, 0); g.lineTo(230, 512); g.stroke();
			sansPiqure(g);
			g.fillStyle = plusFonce(c, 0.8); g.fillRect(0, 488, 256, 24);
		} else if (b.type === "short") {
			g.fillStyle = "#00000000";
		}
		g.strokeStyle = plusFonce(c, 0.8); g.lineWidth = 3;
		g.beginPath(); g.moveTo(0, 6); g.lineTo(256, 6); g.stroke();
	});
	const cote = toile(cle + "-cote", 256, 512, (g) => {
		fond(g, 256, 512);
		if (b.type === "jean") {piqure(g, "#e39a3b", 4); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke(); sansPiqure(g);}
	});
	const arriere = toile(cle + "-arriere", 256, 512, (g) => {
		fond(g, 256, 512);
		if (b.type === "jean") {
			piqure(g, "#e39a3b", 4);
			g.beginPath(); g.moveTo(50, 40); g.lineTo(200, 40); g.lineTo(196, 160); g.lineTo(125, 190); g.lineTo(54, 160); g.closePath(); g.stroke();
			sansPiqure(g);
		}
	});
	const plein = toile(cle + "-plein", 128, 128, (g) => fond(g, 128, 128));
	return [cote, cote, plein, plein, avant, arriere];
};

// ---------------------------------------------------------------- décor
export const pavés = () => toile("paves", 1024, 1024, (g) => {
	g.fillStyle = "#c9bfae"; g.fillRect(0, 0, 1024, 1024);
	const ph = 64, pl = 128;
	for (let r = 0; r < 1024 / ph; r++) {
		for (let k = -1; k < 1024 / pl + 1; k++) {
			const x = k * pl + (r % 2 ? pl / 2 : 0), y = r * ph;
			const i = r * 31 + k;
			const base = ["#f1ebe0", "#e9e1d3", "#f4efe6", "#e4dccd", "#ece5d9"][Math.floor(rnd(i, 2) * 5)];
			g.fillStyle = base;
			g.beginPath(); g.roundRect(x + 5, y + 5, pl - 10, ph - 10, 14); g.fill();
			g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.roundRect(x + 10, y + 8, pl - 30, 10, 5); g.fill();
			g.fillStyle = "rgba(120,100,80,0.10)"; g.beginPath(); g.roundRect(x + 8, y + ph - 18, pl - 16, 9, 5); g.fill();
		}
	}
}, [14, 14]);

export const asphalte = () => toile("asphalte", 512, 512, (g) => {
	g.fillStyle = "#5d6470"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 9000; i++) {g.fillStyle = rnd(i, 4) > 0.5 ? "#6a7280" : "#535a65"; g.fillRect(rnd(i, 5) * 512, rnd(i, 6) * 512, 2, 2);}
}, [6, 6]);

export const herbe = () => toile("herbe", 512, 512, (g) => {
	g.fillStyle = "#7ccb5a"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 5000; i++) {g.fillStyle = rnd(i, 8) > 0.5 ? "#8bd86a" : "#6cbb4c"; g.fillRect(rnd(i, 1) * 512, rnd(i, 3) * 512, 3, 5);}
}, [10, 10]);

/** Façade crépie, ou en briques. */
export const facade = (couleur: string, briques = false) => toile(`facade-${couleur}-${briques}`, 512, 512, (g) => {
	g.fillStyle = couleur; g.fillRect(0, 0, 512, 512);
	if (briques) {
		for (let r = 0; r < 512 / 32; r++) for (let k = -1; k < 512 / 64 + 1; k++) {
			const x = k * 64 + (r % 2 ? 32 : 0), y = r * 32, i = r * 17 + k;
			g.fillStyle = rnd(i, 3) > 0.6 ? plusFonce(couleur, 0.9) : rnd(i, 4) > 0.5 ? plusClair(couleur, 1.06) : couleur;
			g.fillRect(x + 2, y + 2, 60, 28);
		}
		g.fillStyle = "rgba(255,255,255,0.18)";
		for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 512, 2);
	} else {
		for (let i = 0; i < 7000; i++) {g.fillStyle = rnd(i, 12) > 0.5 ? plusClair(couleur, 1.04) : plusFonce(couleur, 0.96); g.fillRect(rnd(i, 13) * 512, rnd(i, 14) * 512, 3, 3);}
	}
}, [1, 1]);

export const rayuresStore = (a: string, b: string) => toile(`store-${a}-${b}`, 256, 64, (g) => {
	for (let x = 0; x < 256; x += 32) {g.fillStyle = (x / 32) % 2 ? b : a; g.fillRect(x, 0, 32, 64);}
	g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 54, 256, 10);
}, [3, 1]);

/** Enseigne peinte (texte Outfit, contour). */
export const enseigne = (texte: string, fond: string, encre: string, l = 1024, h = 256) => toile(`ens-${texte}-${fond}-${encre}-${l}x${h}`, l, h, (g) => {
	g.fillStyle = fond; g.beginPath(); g.roundRect(4, 4, l - 8, h - 8, h * 0.18); g.fill();
	g.lineWidth = h * 0.05; g.strokeStyle = plusFonce(fond, 0.6); g.stroke();
	g.fillStyle = encre; g.textAlign = "center"; g.textBaseline = "middle";
	g.font = `900 ${Math.round(h * 0.56)}px Outfit, Arial Black, sans-serif`;
	g.fillText(texte, l / 2, h / 2 + h * 0.04, l - h * 0.3);
});

export const ciel = () => toile("ciel", 4, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512);
	d.addColorStop(0, "#3d9bf0"); d.addColorStop(0.55, "#8fd0fb"); d.addColorStop(1, "#e6f6ff");
	g.fillStyle = d; g.fillRect(0, 0, 4, 512);
});

/** Joues roses (calque optionnel du visage). */
export const joues = () => toile("joues", 512, 512, (g) => {
	for (const x of [132, 380]) {
		const d = g.createRadialGradient(x, 330, 4, x, 330, 62);
		d.addColorStop(0, "rgba(255,120,140,0.55)"); d.addColorStop(1, "rgba(255,120,140,0)");
		g.fillStyle = d; g.beginPath(); g.ellipse(x, 330, 66, 44, 0, 0, 7); g.fill();
	}
});
