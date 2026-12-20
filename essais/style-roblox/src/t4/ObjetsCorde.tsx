// Objets propres à « La corde de lettres » (v09, chaîne ville-absurde, 19/12/2026) : pile de factures, trois dessins de Céleste
// et de Léo, affiche de l'ascenseur payant, lettre d'amour de Firmin (bande pliée → feuille), facture de la mairie.
// La lettre et la facture sont écrites de la MÊME main (même police manuscrite, même penchant, même encre, même paraphe) :
// c'est l'indice de la fin. Les objets génériques (enveloppes, colis, ciseaux, pots de yaourt, chevalet, croissant, tasse, bocal,
// boîte à ruban) sont dans bibliotheque/three/objets/ (ObjetsCourrier, ObjetsTable) et réexportés ici.
// Unités du monde t4 : une feuille A4 tenue en main = 1,7 × 2,4 (`FEUILLE`).
import React, {useMemo} from "react";
import * as THREE from "three";
import {Chevalet} from "../../../../bibliotheque/three/objets/ObjetsCourrier";
import {toile, alea, G} from "./Tex4";

export {Enveloppe, Colis, PluieEnveloppes, BoiteRuban, PotYaourt, FilYaourt, SOMMET_POT, CiseauxGeants, priseCiseaux, Chevalet} from "../../../../bibliotheque/three/objets/ObjetsCourrier";
export {Croissant, TasseCafe, BocalFlaque} from "../../../../bibliotheque/three/objets/ObjetsTable";

const rad = THREE.MathUtils.degToRad;
const std = (color: string, roughness = 0.85, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o});
/** Taille d'une feuille A4 en unités du monde. */
export const FEUILLE: [number, number] = [1.7, 2.4];

// ---------------------------------------------------------------- l'écriture de Firmin
/** Police manuscrite système de macOS (présente dans le Chrome du rendu) ; repli sur une cursive générique. */
export const POLICE_FIRMIN = "'Snell Roundhand', 'Savoye LET', 'Apple Chancery', cursive";
export const ENCRE_FIRMIN = "rgb(38,58,128)";
/** Écrit un texte à la main : toujours le même penchant (italique forcé ~12°) et la même légère pente (-1,8°), quelle que soit la feuille. */
export const ecrire = (g: G, txt: string, x: number, y: number, px: number, o: {couleur?: string; align?: CanvasTextAlign; pente?: number} = {}) => {
	g.save(); g.translate(x, y); g.rotate(rad(o.pente ?? -1.8)); g.transform(1, 0, -0.1, 1, 0, 0);
	g.font = `${px}px ${POLICE_FIRMIN}`; g.fillStyle = o.couleur ?? ENCRE_FIRMIN; g.textAlign = o.align ?? "left"; g.textBaseline = "alphabetic"; g.fillText(txt, 0, 0); g.restore();
};
/** Le paraphe de Firmin : grand « F » bouclé, trait horizontal qui file à droite, boucle de retour, deux points. Identique sur la lettre et sur la facture. */
export const paraphe = (g: G, x: number, y: number, s: number) => {
	g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = ENCRE_FIRMIN; g.fillStyle = ENCRE_FIRMIN; g.lineCap = "round"; g.lineJoin = "round";
	const trait = (w: number, f: () => void) => {g.lineWidth = w; g.beginPath(); f(); g.stroke();};
	trait(7, () => {g.moveTo(-10, 60); g.bezierCurveTo(30, -60, 70, -110, 120, -70); g.bezierCurveTo(150, -40, 90, -10, 55, 20); g.bezierCurveTo(30, 40, 110, 20, 210, 10);});
	trait(5, () => {g.moveTo(-40, 74); g.bezierCurveTo(60, 50, 200, 40, 330, 60); g.bezierCurveTo(400, 70, 380, 20, 330, 28); g.bezierCurveTo(290, 35, 330, 80, 420, 52);});
	trait(4, () => {g.moveTo(90, -48); g.bezierCurveTo(130, -30, 170, -42, 210, -20);});
	g.beginPath(); g.arc(440, 56, 5, 0, 7); g.fill(); g.beginPath(); g.arc(462, 48, 4, 0, 7); g.fill(); g.restore();
};
/** Lignes d'écriture penchée non lisibles : mots de petites boucles, comme de la cursive vue de loin. */
export const gribouiller = (g: G, x: number, y: number, larg: number, r: () => number, px: number) => {
	g.save(); g.translate(x, y); g.rotate(rad(-1.8)); g.transform(1, 0, -0.1, 1, 0, 0); g.strokeStyle = ENCRE_FIRMIN; g.lineWidth = px * 0.075; g.lineCap = "round"; g.lineJoin = "round";
	let cx = 0;
	while (cx < larg) {
		const mot = 90 + r() * 170; g.beginPath(); g.moveTo(cx, 0);
		for (let u = 0; u < mot; u += px * 0.33) {const haut = r() < 0.28 ? -px * (0.7 + r() * 0.35) : -px * (0.2 + r() * 0.2), bas = r() < 0.2 ? px * 0.35 : 0; g.quadraticCurveTo(cx + u + px * 0.1, haut, cx + u + px * 0.2, bas * 0.2); g.quadraticCurveTo(cx + u + px * 0.28, 0, cx + u + px * 0.33, 0);}
		g.stroke(); cx += mot + px * 0.7;
	}
	g.restore();
};
export const papier = (g: G, w: number, h: number, base: string, bord: string, r: () => number, jauni: number) => {
	const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, base); d.addColorStop(1, bord); g.fillStyle = d; g.fillRect(0, 0, w, h);
	for (let i = 0; i < 1800; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "90,60,20" : "255,250,230"},${0.02 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);}
	for (let i = 0; i < 6 * jauni; i++) {const x = r() * w, y = r() * h, rr = 40 + r() * 120, rg = g.createRadialGradient(x, y, 0, x, y, rr); rg.addColorStop(0, `rgba(150,100,30,${0.10 * jauni})`); rg.addColorStop(1, "rgba(150,100,30,0)"); g.fillStyle = rg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);}
	const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, "rgba(120,80,20,0)"); v.addColorStop(1, `rgba(120,80,20,${0.28 * jauni})`); g.fillStyle = v; g.fillRect(0, 0, w, h);
};

const W = 1024, H = 1448;
/** Texture de la lettre d'amour (1024 × 1448) : papier jauni, plis en accordéon, « le 12 mai 1966 », « Ma chère M., », lignes penchées, « Firmin » + paraphe. */
export const texLettre = () => toile("corde-lettre", W, H, (g) => {
	const r = alea(1966); papier(g, W, H, "#ead7a2", "#cfae6c", r, 1);
	for (let k = 1; k < 6; k++) {const x = (W / 6) * k; g.strokeStyle = "rgba(110,75,25,0.22)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.strokeStyle = "rgba(255,248,225,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, H); g.stroke();}
	g.strokeStyle = "rgba(110,75,25,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); g.stroke();
	ecrire(g, "le 12 mai 1966", W - 70, 150, 84, {align: "right"});
	ecrire(g, "Ma chère M.,", 90, 300, 96);
	for (let i = 0; i < 11; i++) gribouiller(g, 90, 410 + i * 68, i === 10 ? 330 : 770 - (i % 4 === 3 ? 90 : 0), r, 54);
	ecrire(g, "Firmin", 560, 1235, 130); paraphe(g, 500, 1355, 1.0);
});
/** Texture de la facture de la mairie (1024 × 1448) : en-tête imprimé, tableau, montant et mention écrits à la main (même main que la lettre), « Le maire » + même paraphe. */
export const texFacture = () => toile("corde-facture", W, H, (g) => {
	const r = alea(77); papier(g, W, H, "#f4f2ec", "#e4e0d4", r, 0.25);
	// en-tête imprimé
	g.fillStyle = "#26356a"; g.fillRect(0, 0, W, 190);
	g.fillStyle = "#f4f2ec"; g.beginPath(); g.arc(120, 95, 56, 0, 7); g.fill(); g.fillStyle = "#26356a"; for (const [x, y, rr] of [[96, 100, 22], [124, 86, 28], [150, 102, 20]]) {g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();}
	g.fillStyle = "#f4f2ec"; g.font = "bold 54px 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "left"; g.fillText("MAIRIE D'EN HAUT", 210, 92);
	g.font = "600 44px 'Helvetica Neue', Arial, sans-serif"; g.fillStyle = "#ffd93b"; g.fillText("FACTURE", 210, 150);
	g.fillStyle = "#555a6a"; g.font = "30px 'Helvetica Neue', Arial, sans-serif"; g.fillText("N° 000 417 — Service du courrier descendant", 70, 250); g.fillText("Destinataire : habitant d'en bas", 70, 296);
	// tableau
	g.strokeStyle = "#9aa0b0"; g.lineWidth = 3; for (const y of [370, 450, 530, 610, 690]) {g.beginPath(); g.moveTo(70, y); g.lineTo(W - 70, y); g.stroke();}
	g.beginPath(); g.moveTo(690, 370); g.lineTo(690, 690); g.stroke();
	g.fillStyle = "#3a3f52"; g.font = "bold 32px 'Helvetica Neue', Arial, sans-serif"; g.fillText("DÉSIGNATION", 90, 420); g.fillText("MONTANT", 722, 420);
	g.font = "30px 'Helvetica Neue', Arial, sans-serif"; g.fillStyle = "#6a6f80"; g.fillText("Passage du seau (mensuel)", 90, 500); g.fillText("Taxe de brouillard", 90, 580); g.fillText("Frais de corde", 90, 660);
	g.textAlign = "right"; g.fillText("8,00 €", 960, 500); g.fillText("4,50 €", 960, 580); g.fillText("2,00 €", 960, 660); g.textAlign = "left";
	// manuscrit : le montant, la mention, la signature
	ecrire(g, "Total : 14,50 €", 380, 800, 100);
	ecrire(g, "À payer avant le 30.", 120, 960, 86);
	ecrire(g, "Le maire", 590, 1150, 100); paraphe(g, 540, 1270, 1.0);
	g.strokeStyle = "#c9c4b4"; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(70, 1370); g.lineTo(W - 70, 1370); g.stroke(); g.setLineDash([]);
	g.fillStyle = "#8a8f9e"; g.font = "24px 'Helvetica Neue', Arial, sans-serif"; g.fillText("Aucune réclamation ne sera reçue. Le courrier ne remonte pas.", 70, 1410);
});

const matPapier = (map: THREE.Texture | null, c = "#f1e6c8", face = true) => new THREE.MeshStandardMaterial({map: face ? map : null, color: face ? "#ffffff" : c, roughness: 0.92, side: face ? THREE.FrontSide : THREE.BackSide});

// ---------------------------------------------------------------- facture et pile de factures
/** Facture de la mairie : feuille à plat (1,7 × 2,4, épaisseur 0,012), face +z, texture `texFacture` ; `s` = échelle. */
export const FactureMairie: React.FC<{s?: number}> = ({s = 1}) => {
	const m = useMemo(() => [std("#e8e4d8"), std("#e8e4d8"), std("#e8e4d8"), std("#e8e4d8"), new THREE.MeshStandardMaterial({map: texFacture(), roughness: 0.9}), std("#f2efe6")], []);
	return <mesh material={m} scale={s} castShadow receiveShadow><boxGeometry args={[FEUILLE[0], FEUILLE[1], 0.012]} /></mesh>;
};
/** Pile de factures : `n` feuilles légèrement désaxées (hauteur n × 0,05), la dernière montre l'en-tête de la mairie ; posée sur y = 0, `s` = échelle. */
export const PileFactures: React.FC<{n?: number; s?: number; graine?: number}> = ({n = 12, s = 1, graine = 5}) => {
	const f = useMemo(() => {const r = alea(graine); return Array.from({length: n}, () => ({x: (r() - 0.5) * 0.12, z: (r() - 0.5) * 0.12, a: (r() - 0.5) * 0.09}));}, [n, graine]);
	const m = useMemo(() => [std("#e8e4d8"), std("#e8e4d8"), std("#e8e4d8"), std("#e8e4d8"), new THREE.MeshStandardMaterial({map: texFacture(), roughness: 0.9}), std("#e8e4d8")], []);
	const bord = useMemo(() => std("#f1eee4"), []);
	return <group scale={s}>{f.map((q, i) => <mesh key={i} material={i === n - 1 ? m : bord} position={[q.x, 0.025 + i * 0.05, q.z]} rotation={[rad(-90), 0, q.a]} castShadow receiveShadow><boxGeometry args={[FEUILLE[0], FEUILLE[1], i === n - 1 ? 0.012 : 0.04]} /></mesh>)}</group>;
};

// ---------------------------------------------------------------- la lettre d'amour
const N_PLIS = 6;
/** Lettre d'amour de Firmin, de la bande pliée en accordéon (`deplie` = 0, ~0,3 de large) à la feuille ouverte (`deplie` = 1, 1,7 × 2,4, face +z) ; plis visibles sur la texture. `s` = échelle. */
export const LettreAmour: React.FC<{deplie?: number; s?: number}> = ({deplie = 1, s = 1}) => {
	const tex = useMemo(() => texLettre(), []);
	const geos = useMemo(() => Array.from({length: N_PLIS}, (_, i) => {const g = new THREE.PlaneGeometry(FEUILLE[0] / N_PLIS, FEUILLE[1]); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / N_PLIS); return g;}), []);
	const front = useMemo(() => new THREE.MeshStandardMaterial({map: tex, roughness: 0.95, side: THREE.FrontSide}), [tex]);
	const back = useMemo(() => new THREE.MeshStandardMaterial({color: "#d9c088", roughness: 0.95, side: THREE.BackSide}), []);
	// accordéon : segments d'angle alternés ±a ; le tout recentré
	const a = rad(84 * (1 - Math.min(1, Math.max(0, deplie))) ** 1.2), sw = FEUILLE[0] / N_PLIS;
	const seg = useMemo(() => {
		let x = 0, z = 0; const out: {c: [number, number, number]; th: number}[] = [];
		for (let i = 0; i < N_PLIS; i++) {const th = (i % 2 === 0 ? 1 : -1) * a; out.push({c: [x + Math.cos(th) * sw / 2, 0, z - Math.sin(th) * sw / 2], th}); x += Math.cos(th) * sw; z -= Math.sin(th) * sw;}
		const mx = x / 2, mz = z / 2; return out.map((q) => ({th: q.th, c: [q.c[0] - mx, 0, q.c[2] - mz] as [number, number, number]}));
	}, [a, sw]);
	return <group scale={s}>{seg.map((q, i) => <group key={i} position={q.c} rotation={[0, q.th, 0]}>
		<mesh geometry={geos[i]} material={front} castShadow receiveShadow /><mesh geometry={geos[i]} material={back} />
	</group>)}</group>;
};

// ---------------------------------------------------------------- les trois dessins
type TypeDessin = "ciel" | "brouillard" | "etoiles";
const hachures = (g: G, x: number, y: number, w: number, h: number, couleur: string, r: () => number, dens = 1, angle = 0.9) => {
	g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = couleur; g.lineCap = "round";
	for (let i = 0; i < 520 * dens * (w * h) / (900 * 700); i++) {const px = x + r() * w, py = y + r() * h, L = 60 + r() * 90; g.lineWidth = 3 + r() * 5; g.globalAlpha = 0.35 + r() * 0.4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(angle + (r() - 0.5) * 0.4) * L, py + Math.sin(angle + (r() - 0.5) * 0.4) * L); g.stroke();}
	g.restore();
};
const etoile = (g: G, x: number, y: number, R: number, rot: number) => {g.beginPath(); for (let k = 0; k < 10; k++) {const rr = k % 2 ? R * 0.42 : R, a = rot + (k * Math.PI) / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);} g.closePath();};
const texDessin = (type: TypeDessin) => toile(`corde-dessin-${type}`, 1024, 768, (g) => {
	const r = alea(type === "ciel" ? 11 : type === "etoiles" ? 23 : 5); papier(g, 1024, 768, "#f6f1e4", "#e6dcc4", r, 0.2);
	const marge = 50, w = 1024 - 2 * marge, h = 768 - 2 * marge; g.lineJoin = "round";
	if (type === "ciel") {
		hachures(g, marge, marge, w, h, "#3f93e3", r, 1.5); hachures(g, marge, marge, w, h, "#6bb3f0", r, 0.7, 0.5);
		g.fillStyle = "#ffd62e"; g.beginPath(); g.arc(700, 230, 118, 0, 7); g.fill(); hachures(g, 570, 100, 260, 260, "#ffb800", r, 1.2, 2.2);
		g.strokeStyle = "#ffcc1f"; g.lineWidth = 12; g.lineCap = "round"; for (let k = 0; k < 12; k++) {const a = (k * Math.PI) / 6; g.beginPath(); g.moveTo(700 + Math.cos(a) * 150, 230 + Math.sin(a) * 150); g.lineTo(700 + Math.cos(a) * 205, 230 + Math.sin(a) * 205); g.stroke();}
		g.strokeStyle = "#ffffff"; g.lineWidth = 9; for (const [x, y] of [[230, 250], [380, 470]]) {g.beginPath(); g.arc(x, y, 50, Math.PI, 0); g.arc(x + 70, y + 8, 42, Math.PI * 1.1, 0.1 * Math.PI); g.arc(x - 70, y + 10, 38, Math.PI, 0); g.stroke();}
		g.strokeStyle = "#2f7f3d"; g.lineWidth = 10; g.beginPath(); g.moveTo(marge, 640); for (let x = marge; x < 1024 - marge; x += 70) g.quadraticCurveTo(x + 35, 590, x + 70, 640); g.stroke(); hachures(g, marge, 640, w, 78, "#4caf50", r, 1.4, 0.2);
		g.save(); g.translate(930, 705); g.rotate(rad(-3)); g.font = "bold 62px 'Noteworthy', 'Bradley Hand', 'Marker Felt', cursive"; g.fillStyle = "#3b3a63"; g.textAlign = "right"; g.fillText("Céleste", 0, 0); g.restore();
	} else if (type === "brouillard") {
		hachures(g, marge, marge, w, h, "#8c9097", r, 2.1); hachures(g, marge, marge, w, h, "#b4b8be", r, 1.2, 0.35); hachures(g, marge, marge, w, h, "#6c7077", r, 0.5, 1.4);
		g.strokeStyle = "rgba(235,238,242,0.8)"; g.lineWidth = 10; g.lineCap = "round"; for (let k = 0; k < 5; k++) {const y = 160 + k * 110; g.beginPath(); g.moveTo(120, y); for (let x = 120; x < 900; x += 90) g.quadraticCurveTo(x + 45, y + (k % 2 ? -26 : 26), x + 90, y); g.stroke();}
	} else {
		hachures(g, marge, marge, w, h, "#1c2766", r, 2.2); hachures(g, marge, marge, w, h, "#2c3a8c", r, 1.0, 0.4);
		for (const [x, y, R] of [[220, 210, 62], [520, 150, 44], [640, 420, 78], [330, 540, 50], [830, 210, 52], [150, 450, 36], [880, 560, 40]]) {g.fillStyle = "#ffd62e"; etoile(g, x, y, R, r() - 0.5); g.fill(); g.strokeStyle = "#ffb100"; g.lineWidth = 6; g.stroke();}
		g.fillStyle = "#f7f2d8"; g.beginPath(); g.arc(460, 330, 50, 0.4, Math.PI * 2 - 0.4); g.arc(485, 330, 38, Math.PI * 2 - 0.9, 0.9, true); g.fill();
		g.save(); g.translate(930, 705); g.rotate(rad(-3)); g.font = "bold 62px 'Noteworthy', 'Bradley Hand', 'Marker Felt', cursive"; g.fillStyle = "#eee8d0"; g.textAlign = "right"; g.fillText("Céleste", 0, 0); g.restore();
	}
	g.strokeStyle = "rgba(60,50,40,0.5)"; g.lineWidth = 5; g.strokeRect(marge, marge, w, h);
});
/** Dessin d'enfant au crayon sur une feuille (1,9 × 1,43, face +z) : `type` « ciel » (bleu, rond jaune, nuages, signature « Céleste »), « brouillard » (tout gris, volutes) ou « etoiles » (nuit bleue, étoiles jaunes, lune, « Céleste »). `s` = échelle. */
export const Dessin: React.FC<{type: TypeDessin; s?: number}> = ({type, s = 1}) => {
	const m = useMemo(() => [std("#eee6d2"), std("#eee6d2"), std("#eee6d2"), std("#eee6d2"), new THREE.MeshStandardMaterial({map: texDessin(type), roughness: 0.9}), std("#f2ecda")], [type]);
	return <mesh material={m} scale={s} castShadow receiveShadow><boxGeometry args={[1.9, 1.425, 0.012]} /></mesh>;
};

// ---------------------------------------------------------------- l'affiche de l'ascenseur
const texAffiche = () => toile("corde-affiche", 768, 1024, (g) => {
	const r = alea(3); papier(g, 768, 1024, "#f7efd8", "#e4d4a8", r, 0.4);
	g.strokeStyle = "#c22d2d"; g.lineWidth = 16; g.strokeRect(26, 26, 716, 972);
	g.textAlign = "center"; g.fillStyle = "#1c1c24"; g.font = "900 100px 'Helvetica Neue', 'Arial Black', Arial, sans-serif"; g.fillText("ASCENSEUR", 384, 170);
	// cabine : cadre, portes coulissantes, câble qui monte, flèche
	g.strokeStyle = "#444a58"; g.lineWidth = 10; g.beginPath(); g.moveTo(384, 215); g.lineTo(384, 330); g.stroke(); g.fillStyle = "#444a58"; g.beginPath(); g.arc(384, 215, 14, 0, 7); g.fill();
	g.fillStyle = "#9db8d0"; g.fillRect(224, 330, 320, 380); g.strokeStyle = "#2a3040"; g.lineWidth = 12; g.strokeRect(224, 330, 320, 380);
	g.fillStyle = "#c9d6e2"; g.fillRect(236, 342, 144, 356); g.fillRect(388, 342, 144, 356); g.strokeStyle = "#3a4258"; g.lineWidth = 6; g.strokeRect(236, 342, 144, 356); g.strokeRect(388, 342, 144, 356);
	g.fillStyle = "#ffd93b"; g.fillRect(334, 296, 100, 22); g.fillStyle = "#1c1c24"; g.font = "bold 20px Arial"; g.fillText("▲  ▼", 384, 313);
	g.fillStyle = "#c22d2d"; g.beginPath(); g.moveTo(610, 560); g.lineTo(610, 380); g.lineTo(580, 410); g.moveTo(610, 380); g.lineTo(640, 410); g.lineWidth = 14; g.strokeStyle = "#c22d2d"; g.stroke();
	g.fillStyle = "#1c1c24"; g.font = "bold 62px 'Helvetica Neue', Arial, sans-serif"; g.fillText("Fini la corde !", 384, 790);
	g.fillStyle = "#c22d2d"; g.fillRect(96, 830, 576, 118); g.fillStyle = "#fff8e0"; g.font = "900 66px 'Helvetica Neue', 'Arial Black', Arial, sans-serif"; g.fillText("10 € LE VOYAGE", 384, 918);
});
/** Affiche « ASCENSEUR — 10 € LE VOYAGE » (cabine dessinée, flèche) sur son chevalet de bois : ~3,0 de large, 5,5 de haut, pied en y = 0, face +z ; panneau 2,2 × 2,9. */
export const AfficheAscenseur: React.FC<{}> = () => {
	const m = useMemo(() => [std("#d8c9a0"), std("#d8c9a0"), std("#d8c9a0"), std("#d8c9a0"), new THREE.MeshStandardMaterial({map: texAffiche(), roughness: 0.85}), std("#cdbd92")], []);
	return <Chevalet h={5.3} larg={2.8}><mesh material={m} castShadow><boxGeometry args={[2.2, 2.93, 0.05]} /></mesh></Chevalet>;
};
