// Matières de « La maison la plus haute » (v19, 22/12/2026) : textures peintes en code, mises en cache, UV en unités du monde
// (`boite` d'Archi4 : une répétition = `tuile` unités). Aucune ombre ni saleté peinte.
import * as THREE from "three";
import {alea, nuance, toile, G} from "./Tex4";
import {bois2, jeu, matJeu, mouchete} from "./Mat4";

const MC = new Map<string, THREE.MeshStandardMaterial>();
const tex = (cle: string, w: number, h: number, dessin: (g: G, r: () => number) => void, tuile: [number, number], couleur = true) => {
	const r = alea([...cle].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 5));
	const t = toile(cle, w, h, (g) => dessin(g, r), undefined, couleur);
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tuile[0], 1 / tuile[1]); return t;
};
const mat = (cle: string, t: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => {
	let m = MC.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({map: t, roughness: 0.8, ...o}); MC.set(cle, m);}
	return m;
};
const uni = (c: string, rug = 0.7, metal = 0, emi = 0, o: THREE.MeshStandardMaterialParameters = {}) => {
	const k = `u${c}|${rug}|${metal}|${emi}|${o.transparent ? 1 : 0}${o.opacity ?? ""}`;
	let m = MC.get(k);
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emi ? c : "#000000", emissiveIntensity: emi, ...o}); MC.set(k, m);}
	return m;
};
export {uni};

// ---------------------------------------------------------------- tours riches : blanc à bandes de fenêtres bleues (comme l'original)
/** Une répétition = 3 colonnes × 4 étages de 4 × 4 unités (12 × 16). `teinte` : fenêtres bleues (défaut) ou autre. */
export const facadeFine = (variante = 0) => {
	const t = tex(`mh-fine${variante}`, 384, 512, (g, r) => {
		g.fillStyle = "#f3f5f9"; g.fillRect(0, 0, 384, 512);
		for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
			const x = i * 128, y = j * 128, k = r();
			const d = g.createLinearGradient(x, y + 20, x + 128, y + 108);
			const bleus = [["#2f78d8", "#74b6f4"], ["#3a86e2", "#8cc8fa"], ["#2c6cc8", "#68aaee"], ["#4a98ec", "#a8d8ff"]][Math.floor(k * 4) % 4];
			d.addColorStop(0, bleus[0]); d.addColorStop(1, bleus[1]);
			g.fillStyle = d; g.fillRect(x + 16, y + 16, 96, 88);
			g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.moveTo(x + 16, y + 70); g.lineTo(x + 64, y + 16); g.lineTo(x + 92, y + 16); g.lineTo(x + 16, y + 98); g.fill();
			g.fillStyle = "#e4e9f0"; g.fillRect(x + 62, y + 16, 4, 88); // meneau
			g.fillStyle = "#dfe5ee"; g.fillRect(x, y + 112, 128, 16); // allège
		}
		g.fillStyle = "#e8c860"; g.fillRect(0, 124, 384, 4); g.fillRect(0, 252, 384, 4); g.fillRect(0, 380, 384, 4); g.fillRect(0, 508, 384, 4); // filets dorés
	}, [12, 16]);
	return mat(`mh-fine${variante}`, t, {roughness: 0.5, metalness: 0.08, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.22});
};
/** Immeuble de brique : 3 colonnes × 1 étage de 5 × 6 (15 × 6 par répétition) ; fenêtres blanches à volets, briques de teintes variées. */
export const facadeBrique = (teinte = "#c9774a", variante = 0) => {
	const k = `mh-brique${teinte}${variante}`;
	const t = tex(k, 384, 192, (g, r) => {
		g.fillStyle = nuance(teinte, 0.7); g.fillRect(0, 0, 384, 192);
		for (let y = 0; y < 192; y += 8) for (let x = -(y / 8 % 2) * 12; x < 384; x += 24) {g.fillStyle = nuance(teinte, 0.88 + r() * 0.24); g.fillRect(x + 1, y + 1, 22, 6);}
		for (let i = 0; i < 3; i++) {
			const x = i * 128 + 28, y = 26;
			g.fillStyle = "#f4f1ea"; g.fillRect(x - 5, y - 5, 82, 124);
			g.fillStyle = ["#2a4a6a", "#34567a", "#243e5c"][(i + variante) % 3]; g.fillRect(x, y, 72, 108);
			g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(x + 4, y + 4, 22, 100);
			g.fillStyle = "#f4f1ea"; g.fillRect(x + 34, y, 4, 108); g.fillRect(x, y + 52, 72, 4); g.fillRect(x - 8, y + 112, 88, 8);
			if ((i + variante) % 2) {g.fillStyle = "#6a9a5a"; g.fillRect(x + 4, y + 96, 18, 12);}
		}
	}, [15, 6]);
	return mat(k, t, {roughness: 0.9});
};
export const bandeBlanche = () => uni("#f4f6fa", 0.55);
export const orPlein = () => uni("#f0c24a", 0.4, 0.25, 0.1);
export const verreBleu = (o = 0.55) => uni("#5aa8f0", 0.12, 0.1, 0.18, {transparent: true, opacity: o});

// ---------------------------------------------------------------- en bas : planches, tôle, béton, terre
export const planches = (i: number) => {
	const T = ["#b07a45", "#8a5a35", "#c4955a", "#9c6a3e"][i % 4];
	return matJeu(`mh-pl${i % 4}`, bois2(`mhp${i % 4}`, T, 5, 512, i % 3 !== 0), 5, {rug: 0.9});
};
export const tole = (i: number) => {
	const C = ["#8fa3ad", "#b0583a", "#5f8f7a", "#a8aeb2"][i % 4];
	const k = `mh-tole${i % 4}`;
	const t = tex(k, 256, 128, (g) => {
		for (let s = 0; s < 16; s++) {
			const d = g.createLinearGradient(s * 16, 0, s * 16 + 16, 0); d.addColorStop(0, nuance(C, 0.7)); d.addColorStop(0.45, nuance(C, 1.18)); d.addColorStop(1, nuance(C, 0.78));
			g.fillStyle = d; g.fillRect(s * 16, 0, 16, 128);
		}
	}, [3, 3]);
	return mat(k, t, {roughness: 0.5, metalness: 0.35});
};
export const beton = () => {
	const t = tex("mh-beton", 512, 256, (g, r) => {
		g.fillStyle = "#b4b8ba"; g.fillRect(0, 0, 512, 256);
		for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {g.fillStyle = nuance("#b4b8ba", 0.94 + r() * 0.12); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);}
		g.fillStyle = "#8a8e90"; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {for (const [a, b] of [[28, 28], [100, 28], [28, 100], [100, 100]]) {g.beginPath(); g.arc(i * 128 + a, j * 128 + b, 3.5, 0, 7); g.fill();}}
	}, [8, 4]);
	return mat("mh-beton", t, {roughness: 0.95});
};
export const terre = (clair = false) => {
	const k = `mh-terre${clair}`;
	const t = tex(k, 256, 256, (g, r) => {
		g.fillStyle = clair ? "#b08a5c" : "#8a6644"; g.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 140; i++) {g.fillStyle = nuance(clair ? "#b08a5c" : "#8a6644", 0.82 + r() * 0.36); g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); g.fill();}
		mouchete(g, null, 0, 0, 256, 256, 600, r, 0.08, 2);
	}, [14, 14]);
	return mat(k, t, {roughness: 1});
};
export const herbe = () => {
	const t = tex("mh-herbe", 256, 256, (g, r) => {
		g.fillStyle = "#5aa83c"; g.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 160; i++) {g.fillStyle = nuance("#5aa83c", 0.82 + r() * 0.4, 0, 6, -4); g.beginPath(); g.ellipse(r() * 256, r() * 256, 5 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); g.fill();}
	}, [16, 16]);
	return mat("mh-herbe", t, {roughness: 1});
};
export const pave = () => {
	const t = tex("mh-pave", 512, 512, (g, r) => {
		g.fillStyle = "#c8ccd2"; g.fillRect(0, 0, 512, 512);
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.fillStyle = nuance("#c8ccd2", 0.95 + r() * 0.1); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);}
	}, [24, 24]);
	return mat("mh-pave", t, {roughness: 0.85});
};
export const asphalte = () => {
	const t = tex("mh-asph", 256, 256, (g, r) => {g.fillStyle = "#5c626c"; g.fillRect(0, 0, 256, 256); mouchete(g, null, 0, 0, 256, 256, 1400, r, 0.07, 2);}, [18, 18]);
	return mat("mh-asph", t, {roughness: 0.95});
};

// ---------------------------------------------------------------- or, marbre, tapis
/** Tuiles d'or : 4 × 4 carreaux de 2 unités (8 × 8 par répétition), joints clairs, reflets doux. */
export const orTuiles = () => {
	const t = tex("mh-ortuiles", 512, 512, (g, r) => {
		g.fillStyle = "#ffe9a0"; g.fillRect(0, 0, 512, 512);
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
			const x = i * 128 + 4, y = j * 128 + 4, d = g.createLinearGradient(x, y, x + 120, y + 120), k = 0.94 + r() * 0.12;
			d.addColorStop(0, nuance("#f8cc48", k * 1.06)); d.addColorStop(1, nuance("#e0a820", k)); g.fillStyle = d; g.fillRect(x, y, 120, 120);
			g.fillStyle = "rgba(255,246,200,0.55)"; g.fillRect(x, y, 120, 5); g.fillRect(x, y, 5, 120);
			g.fillStyle = "rgba(160,100,10,0.28)"; g.fillRect(x, y + 115, 120, 5); g.fillRect(x + 115, y, 5, 120);
		}
	}, [8, 8]);
	return mat("mh-ortuiles", t, {roughness: 0.38, metalness: 0.25, emissive: "#6a4208", emissiveIntensity: 0.2});
};
/** Tuiles d'argent (manoir du maire) : mêmes carreaux que l'or, acier clair et joints blancs. */
export const argentTuiles = () => {
	const t = tex("mh-argent", 512, 512, (g, r) => {
		g.fillStyle = "#f4f8fc"; g.fillRect(0, 0, 512, 512);
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
			const x = i * 128 + 4, y = j * 128 + 4, d = g.createLinearGradient(x, y, x + 120, y + 120), k = 0.95 + r() * 0.1;
			d.addColorStop(0, nuance("#e6ecf2", k * 1.04)); d.addColorStop(1, nuance("#aeb8c4", k)); g.fillStyle = d; g.fillRect(x, y, 120, 120);
			g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(x, y, 120, 5); g.fillRect(x, y, 5, 120);
		}
	}, [8, 8]);
	return mat("mh-argent", t, {roughness: 0.22, metalness: 0.45, emissive: "#8c98aa", emissiveIntensity: 0.3});
};
export const orLisse = () => uni("#f2bf3a", 0.35, 0.3, 0.12);
export const marbre = () => {
	const t = tex("mh-marbre", 512, 512, (g, r) => {
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.fillStyle = (i + j) % 2 ? "#e8e4dc" : "#f6f3ec"; g.fillRect(i * 128, j * 128, 128, 128);}
		g.lineWidth = 1.2;
		for (let i = 0; i < 26; i++) {g.strokeStyle = `rgba(150,150,160,${0.12 + r() * 0.18})`; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 4; k++) {x += (r() - 0.3) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y);} g.stroke();}
		g.strokeStyle = "rgba(190,170,120,0.5)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) {g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();}
	}, [16, 16]);
	return mat("mh-marbre", t, {roughness: 0.18, metalness: 0.02});
};
export const tapisRouge = () => {
	const t = tex("mh-tapis", 256, 512, (g, r) => {
		g.fillStyle = "#c01830"; g.fillRect(0, 0, 256, 512);
		for (let i = 0; i < 700; i++) {g.fillStyle = `rgba(255,120,120,${0.05 + r() * 0.08})`; g.fillRect(r() * 256, r() * 512, 2, 8);}
		g.strokeStyle = "#f0c24a"; g.lineWidth = 10; g.strokeRect(14, -5, 228, 522); g.lineWidth = 3; g.strokeRect(34, -5, 188, 522);
		for (let j = 0; j < 2; j++) {const y = 64 + j * 256; g.fillStyle = "#f0c24a"; g.beginPath(); g.moveTo(128, y - 40); g.lineTo(160, y); g.lineTo(128, y + 40); g.lineTo(96, y); g.fill(); g.fillStyle = "#c01830"; g.beginPath(); g.moveTo(128, y - 20); g.lineTo(144, y); g.lineTo(128, y + 20); g.lineTo(112, y); g.fill();}
	}, [8, 16]);
	return mat("mh-tapis", t, {roughness: 0.95});
};
export const plafondCaissons = () => {
	const t = tex("mh-plafond", 256, 256, (g) => {g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#d8c88a"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250); g.strokeStyle = "#e6e2d6"; g.lineWidth = 3; g.strokeRect(30, 30, 196, 196);}, [8, 8]);
	return mat("mh-plafond", t, {roughness: 0.8});
};
/** Fenêtre en losange de diamant : carré facetté (à tourner de 45° pour faire le losange), cristal blanc-bleu. */
export const losange = () => {
	const t = tex("mh-losange", 256, 256, (g) => {
		const d = g.createLinearGradient(0, 0, 256, 256); d.addColorStop(0, "#ffffff"); d.addColorStop(0.5, "#cfeeff"); d.addColorStop(1, "#9ad4f4"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
		g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3;
		g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
		g.fillStyle = "rgba(120,190,235,0.35)"; g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 128); g.lineTo(128, 128); g.fill();
		g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(0, 128); g.lineTo(128, 0); g.lineTo(128, 128); g.fill();
		g.strokeStyle = "#e8c050"; g.lineWidth = 14; g.strokeRect(0, 0, 256, 256);
	}, [1, 1]);
	t.repeat.set(1, 1);
	return mat("mh-losange", t, {roughness: 0.1, emissive: "#bfe6ff", emissiveIntensity: 0.65, emissiveMap: t});
};
/** Plaque dorée à texte (« ÉTAGE 200 ») : fond or, lettres brun foncé en relief peint. */
export const plaque = (texte: string) => {
	const k = `mh-plaque-${texte}`;
	const t = toile(k, 1024, 256, (g) => {
		const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#fbe08a"); d.addColorStop(0.5, "#e8b830"); d.addColorStop(1, "#d8a424"); g.fillStyle = d; g.fillRect(0, 0, 1024, 256);
		g.strokeStyle = "#fff0b0"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 228);
		g.font = "900 150px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
		g.fillStyle = "#fff0b0"; g.fillText(texte, 516, 134); g.fillStyle = "#4a3208"; g.fillText(texte, 512, 130);
	});
	return mat(k, t, {roughness: 0.35, metalness: 0.2});
};
/** Écran de ville éteint (noir bleuté, vitre luisante) ou allumé sans image (blanc bleuté). */
export const ecranEteint = () => uni("#3a5a8c", 0.12, 0.3, 0.2);
/** Courtepointe rapiécée : carrés de tissus nets, pièces carrées cousues avec leur fil (aucune saleté). */
export const courtepointe = () => {
	const t = tex("mh-courtepointe", 256, 256, (g, r) => {
		const cols = ["#6a86b8", "#7a96c4", "#5a76a8", "#8aa4cc"];
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.fillStyle = cols[(i * 2 + j) % 4]; g.fillRect(i * 64, j * 64, 64, 64);}
		const P = [[20, 30, 70, "#c8a24a"], [140, 110, 60, "#9a4a4a"], [190, 20, 50, "#6aa070"], [60, 160, 64, "#d8d0b8"]] as [number, number, number, string][];
		for (const [x, y, s, c] of P) {g.fillStyle = c; g.fillRect(x, y, s, s); g.strokeStyle = "#f4ecd8"; g.setLineDash([6, 5]); g.lineWidth = 2.5; g.strokeRect(x + 4, y + 4, s - 8, s - 8); g.setLineDash([]);}
		g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 2; for (let i = 1; i < 4; i++) {g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();}
	}, [6, 6]);
	return mat("mh-courtepointe", t, {roughness: 0.95});
};
export {bois2, matJeu, jeu};
