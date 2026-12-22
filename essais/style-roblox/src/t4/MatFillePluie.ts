// Matières et textures de « La fille qui arrête la pluie » (v16, 22/12/2026) : peintes en code, en cache, UV en unités du monde
// (`boite` d'Archi4 : une répétition = `tuile` unités). Affiches « DISPARUE » (fille en prière dessinée en code), façades d'une ville moderne,
// pavés mouillés, carrelage de laverie, calendrier, horloge, caleçon à cœurs. Carte d'environnement de pluie (reflets des flaques).
import * as THREE from "three";
import {alea, G, nuance, toile} from "./Tex4";

const MC = new Map<string, THREE.Material>();
const tuile = (t: THREE.Texture, rep: [number, number]) => {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / rep[0], 1 / rep[1]); return t;};
export const mat = <T extends THREE.Material>(cle: string, f: () => T) => {let m = MC.get(cle) as T | undefined; if (!m) {m = f(); MC.set(cle, m);} return m;};
export const uni = (c: string, rug = 0.7, metal = 0, emi = 0, o: THREE.MeshStandardMaterialParameters = {}) =>
	mat(`u${c}|${rug}|${metal}|${emi}|${JSON.stringify(o)}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emi ? c : "#000000", emissiveIntensity: emi, ...o}));
const graine = (cle: string) => alea([...cle].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7));

// ---------------------------------------------------------------- carte d'environnement « ville sous la pluie »
let ENV: THREE.Texture | null = null;
/** reflets d'une rue grise sous la pluie (ciel clair, enseignes de couleur à l'horizon), à mettre en `envMap` des surfaces mouillées */
export const envPluie = (gl: THREE.WebGLRenderer) => {
	if (ENV) return ENV;
	const s = new THREE.Scene();
	const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
		fragmentShader: "varying vec3 vP; void main(){ float e = normalize(vP).y; vec3 c = mix(vec3(0.42, 0.46, 0.52), vec3(0.78, 0.82, 0.88), smoothstep(-0.05, 0.5, e)); if (e < 0.0) c = vec3(0.12, 0.13, 0.15); gl_FragColor = vec4(c, 1.0); }"}));
	s.add(dome);
	const r = alea(3);
	for (let i = 0; i < 26; i++) {
		const a = r() * Math.PI * 2, c = ["#ffcf6a", "#ff5a4a", "#4ad08a", "#f0f4ff", "#ffe8c0", "#6ab0ff"][i % 6];
		const m = new THREE.Mesh(new THREE.PlaneGeometry(3 + r() * 4, 1 + r() * 1.5), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(2.2), side: THREE.DoubleSide}));
		m.position.set(Math.cos(a) * 40, 2 + r() * 10, Math.sin(a) * 40); m.lookAt(0, 4, 0); s.add(m);
	}
	const pm = new THREE.PMREMGenerator(gl); ENV = pm.fromScene(s, 0.02).texture; pm.dispose();
	return ENV;
};

// ---------------------------------------------------------------- façades
export const ENDUITS = ["#d8d2c6", "#c9c5be", "#b8c0c6", "#d4c2a6", "#c4b6a8", "#a8b2b8"];
/** Façade d'immeuble moderne : répétition 10 × 5,5 (deux fenêtres par étage). `v` variante (couleur, balconnets), `nuit` = fenêtres allumées en émissif. */
export const facade = (v = 0, nuit = false, sec = false) => mat(`fp-fac${v}${nuit}${sec}`, () => {
	const k = `fp-fac${v}${nuit}${sec}`, coul = v >= 100 ? "#9a5a44" : ENDUITS[v % ENDUITS.length], r = graine(k);
	const fen: boolean[] = [];
	const t = toile(k, 512, 282, (g) => {
		g.fillStyle = coul; g.fillRect(0, 0, 512, 282);
		if (v >= 100) for (let y = 0; y < 282; y += 9) for (let x = -(Math.floor(y / 9) % 2) * 12; x < 512; x += 24) {g.fillStyle = nuance(coul, 0.86 + r() * 0.26); g.fillRect(x + 1, y + 1, 22, 7);}
		else for (let i = 0; i < 1400; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 282, 3, 3);}
		g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 270, 512, 12); // bandeau d'étage
		for (let i = 0; i < 2; i++) {
			const x = 66 + i * 256, y = 40, w = 124, h = 190, allume = nuit && r() < 0.45; fen.push(allume);
			g.fillStyle = "#eeeae4"; g.fillRect(x - 10, y - 10, w + 20, h + 26);
			const d = g.createLinearGradient(x, y, x + w, y + h);
			if (allume) {d.addColorStop(0, "#ffd890"); d.addColorStop(1, "#e8a050");} else {d.addColorStop(0, "#5a6a80"); d.addColorStop(0.5, "#2a3444"); d.addColorStop(1, "#3c4a5e");}
			g.fillStyle = d; g.fillRect(x, y, w, h);
			if (!allume && r() < 0.4) {g.fillStyle = "rgba(230,226,214,0.55)"; g.fillRect(x + 4, y + 4, 36, h - 8); g.fillRect(x + w - 40, y + 4, 36, h - 8);}
			g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.moveTo(x, y + 90); g.lineTo(x + 70, y); g.lineTo(x + 96, y); g.lineTo(x, y + 124); g.fill();
			g.fillStyle = "#e8e4dc"; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + 62, w, 5);
			if ((v + i) % 3 !== 2) {g.fillStyle = "#24262a"; g.fillRect(x - 6, y + h - 52, w + 12, 4); g.fillRect(x - 6, y + h - 6, w + 12, 5); for (let b = 0; b < 15; b++) g.fillRect(x - 4 + b * 9, y + h - 50, 2, 46);}
			g.fillStyle = "#d8d4cc"; g.fillRect(x - 14, y + h + 6, w + 28, 8);
			if (!sec) {g.fillStyle = "rgba(40,44,56,0.16)"; g.fillRect(x - 12, y + h + 14, 6, 34); g.fillRect(x + w + 4, y + h + 14, 6, 50);}
		}
	});
	tuile(t, [10, 5.5]);
	const m = new THREE.MeshStandardMaterial({map: t, roughness: sec ? 0.85 : 0.62, metalness: 0.02});
	if (nuit) {const e = toile(k + "e", 512, 282, (g) => {g.fillStyle = "#000"; g.fillRect(0, 0, 512, 282); fen.forEach((a, i) => {if (a) {g.fillStyle = "#ffc878"; g.fillRect(66 + i * 256, 40, 124, 190);}});}); tuile(e, [10, 5.5]); m.emissiveMap = e; m.emissive.set("#ffffff"); m.emissiveIntensity = 0.9;}
	return m;
});
/** Rez-de-chaussée commerçant : vitrine, porte, store ; répétition 12 × 6 */
export const vitrine = (v = 0) => mat(`fp-vit${v}`, () => {
	const t = toile(`fp-vit${v}`, 512, 256, (g) => {
		const r = graine(`vit${v}`);
		g.fillStyle = ["#2a2e34", "#3a2a22", "#22343a", "#3a3a3e"][v % 4]; g.fillRect(0, 0, 512, 256);
		const d = g.createLinearGradient(0, 40, 0, 240); d.addColorStop(0, "#ffe2b0"); d.addColorStop(1, "#c89058"); g.fillStyle = d; g.fillRect(24, 48, 300, 190);
		for (let i = 0; i < 14; i++) {g.fillStyle = ["#c8463c", "#e8c84a", "#5a8ac8", "#f4f0e8", "#6a9a5a"][Math.floor(r() * 5)]; g.fillRect(36 + r() * 270, 120 + r() * 100, 18 + r() * 30, 16 + r() * 40);}
		g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(24, 150); g.lineTo(140, 48); g.lineTo(190, 48); g.lineTo(24, 200); g.fill();
		g.fillStyle = "#1a1c20"; g.fillRect(360, 60, 120, 196); g.fillStyle = "#4a5a6a"; g.fillRect(372, 74, 96, 120); g.fillStyle = "#c8ccd2"; g.fillRect(456, 150, 8, 24);
		g.fillStyle = "#1a1c20"; g.fillRect(0, 0, 512, 24); g.fillRect(170, 48, 8, 190);
	});
	tuile(t, [12, 6]);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.3, metalness: 0.05, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.12});
});
/** enseigne de boutique (texte peint, émissive douce) */
export const enseigne = (texte: string, fond: string, encre = "#ffffff", w = 512) => mat(`fp-ens${texte}${fond}`, () => {
	const t = toile(`fp-ens${texte}${fond}`, w, 96, (g) => {g.fillStyle = fond; g.fillRect(0, 0, w, 96); g.fillStyle = encre; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.fillText(texte, w / 2, 68); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, 84);});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.4, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35});
});
export const store = (a: string, b: string) => mat(`fp-store${a}${b}`, () => {
	const t = toile(`fp-store${a}${b}`, 256, 64, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64);} g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, 54, 256, 10);});
	tuile(t, [4, 3]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.5, side: THREE.DoubleSide});
});
export const toitGravier = () => mat("fp-gravier", () => {
	const t = toile("fp-gravier", 256, 256, (g) => {const r = graine("grav"); g.fillStyle = "#6e7074"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 3000; i++) {g.fillStyle = r() < 0.5 ? "#7e8084" : "#5a5c60"; g.fillRect(r() * 256, r() * 256, 2, 2);}});
	tuile(t, [8, 8]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.6});
});
/** dalles grises mouillées du toit (1,5 × 1,5) */
export const dallesToit = (sec = false) => mat(`fp-dalles${sec}`, () => {
	const t = toile("fp-dalles", 512, 512, (g) => {const r = graine("dal"); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {g.fillStyle = nuance("#8a8c90", 0.88 + r() * 0.2); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); for (let k = 0; k < 120; k++) {g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(i * 128 + r() * 122, j * 128 + r() * 122, 4, 4);}} g.fillStyle = "#4a4c50"; for (let i = 0; i <= 4; i++) {g.fillRect(i * 128 - 3, 0, 6, 512); g.fillRect(0, i * 128 - 3, 512, 6);}});
	tuile(t, [6, 6]); return new THREE.MeshStandardMaterial({map: t, roughness: sec ? 0.8 : 0.32, metalness: sec ? 0 : 0.1});
});
/** pavés mouillés (rue) : `env` à poser après coup */
export const paves = (sec = false) => mat(`fp-paves${sec}`, () => {
	const t = toile("fp-paves", 512, 512, (g) => {const r = graine("pav"); g.fillStyle = "#2c2e32"; g.fillRect(0, 0, 512, 512); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) {const x = i * 64 + (j % 2) * 32; g.fillStyle = nuance("#5a5e64", 0.75 + r() * 0.4); g.beginPath(); g.roundRect(x + 3, j * 32 + 3, 58, 26, 6); g.fill(); g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 8, j * 32 + 6, 30, 4);}});
	tuile(t, [4, 4]); return new THREE.MeshStandardMaterial({map: t, roughness: sec ? 0.75 : 0.22, metalness: sec ? 0 : 0.15});
});
export const trottoir = (sec = false) => mat(`fp-trot${sec}`, () => {
	const t = toile("fp-trot", 256, 256, (g) => {const r = graine("tro"); g.fillStyle = "#7a7c80"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) {g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 3, 3);} g.fillStyle = "#5a5c60"; g.fillRect(0, 126, 256, 4); g.fillRect(126, 0, 4, 256);});
	tuile(t, [3, 3]); return new THREE.MeshStandardMaterial({map: t, roughness: sec ? 0.8 : 0.35, metalness: sec ? 0 : 0.08});
});

// ---------------------------------------------------------------- affiches « DISPARUE »
export const VILLES_AFFICHES = ["LONDRES", "NEW YORK", "PARIS", "LE CAIRE", "TOKYO"] as const;
const FILLES = [
	{peau: "#f0d0b4", cheveux: "#3a2418", coupe: "long", habit: "#7a9ac8", fond: "#c8ccd0"},
	{peau: "#e8c4a0", cheveux: "#c89a50", coupe: "queue", habit: "#c86a5a", fond: "#b8c4c8"},
	{peau: "#f4d8c0", cheveux: "#1a1a22", coupe: "carre", habit: "#e8e0d0", fond: "#c4c0b8"},
	{peau: "#b07850", cheveux: "#140c08", coupe: "boucles", habit: "#5a8a6a", fond: "#d0c8b8"},
	{peau: "#f2d6bc", cheveux: "#2a1e30", coupe: "frange", habit: "#d89ab0", fond: "#bcc8d0"},
];
/** dessine une fille en prière (style tête t4 : tête cylindrique arrondie, yeux fermés en arcs, mains jointes devant la poitrine) */
const filleEnPriere = (g: G, x: number, y: number, w: number, h: number, i: number) => {
	const f = FILLES[i % FILLES.length], cx = x + w / 2;
	const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, nuance(f.fond, 1.08)); d.addColorStop(1, nuance(f.fond, 0.8)); g.fillStyle = d; g.fillRect(x, y, w, h);
	g.fillStyle = f.habit; g.beginPath(); g.roundRect(cx - w * 0.34, y + h * 0.62, w * 0.68, h * 0.5, 18); g.fill();
	if (f.coupe === "long" || f.coupe === "boucles") {g.fillStyle = f.cheveux; g.beginPath(); g.roundRect(cx - w * 0.27, y + h * 0.16, w * 0.54, h * 0.6, 30); g.fill();}
	g.fillStyle = f.peau; g.beginPath(); g.roundRect(cx - w * 0.21, y + h * 0.2, w * 0.42, h * 0.42, 26); g.fill();
	g.fillStyle = f.cheveux; g.beginPath();
	if (f.coupe === "frange" || f.coupe === "carre") {g.roundRect(cx - w * 0.23, y + h * 0.15, w * 0.46, h * 0.15, 20); g.fill(); if (f.coupe === "carre") {g.fillRect(cx - w * 0.25, y + h * 0.2, w * 0.07, h * 0.3); g.fillRect(cx + w * 0.18, y + h * 0.2, w * 0.07, h * 0.3);}}
	else if (f.coupe === "queue") {g.roundRect(cx - w * 0.22, y + h * 0.15, w * 0.44, h * 0.1, 20); g.fill(); g.beginPath(); g.ellipse(cx + w * 0.26, y + h * 0.3, w * 0.06, h * 0.12, 0.3, 0, 7); g.fill();}
	else if (f.coupe === "boucles") {for (let k = 0; k < 9; k++) {g.beginPath(); g.arc(cx - w * 0.22 + k * w * 0.055, y + h * 0.18 + Math.sin(k) * 4, w * 0.05, 0, 7); g.fill();}}
	else {g.roundRect(cx - w * 0.23, y + h * 0.15, w * 0.46, h * 0.11, 20); g.fill();}
	g.strokeStyle = "#2a2020"; g.lineWidth = 3; g.lineCap = "round";
	for (const s of [-1, 1]) {g.beginPath(); g.arc(cx + s * w * 0.08, y + h * 0.4, w * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();}
	g.beginPath(); g.arc(cx, y + h * 0.5, w * 0.03, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
	g.fillStyle = nuance(f.habit, 0.85); g.beginPath(); g.roundRect(cx - w * 0.2, y + h * 0.66, w * 0.14, h * 0.24, 8); g.roundRect(cx + w * 0.06, y + h * 0.66, w * 0.14, h * 0.24, 8); g.fill();
	g.fillStyle = f.peau; g.beginPath(); g.roundRect(cx - w * 0.07, y + h * 0.6, w * 0.065, h * 0.15, 6); g.roundRect(cx + w * 0.005, y + h * 0.6, w * 0.065, h * 0.15, 6); g.fill();
};
/** affiche « DISPARUE » de la ville `i` (0 LONDRES … 4 TOKYO), papier mouillé (taches, coulures), 2 × 2,8 */
export const affiche = (i: number) => mat(`fp-aff${i}`, () => {
	const t = toile(`fp-aff${i}`, 400, 560, (g) => {
		const r = graine(`aff${i}`);
		g.fillStyle = "#f2efe6"; g.fillRect(0, 0, 400, 560);
		g.fillStyle = "#c81e1e"; g.textAlign = "center"; {let fs = 80; g.font = `bold ${fs}px sans-serif`; while (g.measureText("DISPARUE").width > 330 && fs > 30) {fs -= 2; g.font = `bold ${fs}px sans-serif`;} g.fillText("DISPARUE", 200, 60 + fs * 0.36);}
		g.fillStyle = "#1a1a1a"; g.fillRect(48, 108, 304, 300); filleEnPriere(g, 52, 112, 296, 292, i);
		g.fillStyle = "rgba(120,120,110,0.25)"; g.fillRect(52, 112, 296, 292);
		g.fillStyle = "#1a1a1a"; g.font = "bold 46px sans-serif"; g.fillText(VILLES_AFFICHES[i % 5], 200, 462);
		g.font = "18px sans-serif"; g.fillStyle = "#4a4a4a"; g.fillText("Vue pour la dernière fois sous la pluie", 200, 494); g.fillText("Si vous l'avez vue, appelez le 17", 200, 518);
		g.strokeStyle = "#9a9a90"; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(0, 532); g.lineTo(400, 532); g.stroke(); g.setLineDash([]);
		for (let k = 0; k < 9; k++) {g.fillStyle = "#e6e2d8"; g.fillRect(6 + k * 44, 536, 38, 24);}
		for (let k = 0; k < 14; k++) {g.fillStyle = `rgba(90,96,110,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 400, r() * 560, 20 + r() * 50, 14 + r() * 40, r() * 3, 0, 7); g.fill();}
		for (let k = 0; k < 8; k++) {const x = 20 + r() * 360, y0 = 112 + r() * 240; g.fillStyle = "rgba(70,76,90,0.16)"; g.fillRect(x, y0, 2 + r() * 3, 60 + r() * 160);}
		// scotch aux coins du haut
		for (const [x, a] of [[18, -0.6], [382, 0.6]]) {g.save(); g.translate(x, 14); g.rotate(a); g.fillStyle = "rgba(236,226,180,0.75)"; g.fillRect(-34, -11, 68, 22); g.restore();}
		g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 6; g.strokeRect(3, 3, 394, 554);
	});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.55, side: THREE.DoubleSide});
});

// ---------------------------------------------------------------- intérieurs
export const carrelage = (a: string, b: string, n = 8, rep: [number, number] = [2, 2]) => mat(`fp-car${a}${b}${n}${rep}`, () => {
	const t = toile(`fp-car${a}${b}${n}`, 512, 512, (g) => {const r = graine(a + b); const s = 512 / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {g.fillStyle = nuance((i + j) % 2 ? a : b, 0.94 + r() * 0.1); g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);} g.fillStyle = "rgba(120,120,120,0.5)"; for (let i = 0; i <= n; i++) {g.fillRect(i * s - 1, 0, 2, 512); g.fillRect(0, i * s - 1, 512, 2);}});
	tuile(t, rep); return new THREE.MeshStandardMaterial({map: t, roughness: 0.3});
});
export const parquet = () => mat("fp-parquet", () => {
	const t = toile("fp-parquet", 512, 512, (g) => {const r = graine("parq"); for (let j = 0; j < 8; j++) {let x = -r() * 200; while (x < 512) {const l = 120 + r() * 160; g.fillStyle = nuance("#9a6a44", 0.85 + r() * 0.3); g.fillRect(x + 1, j * 64 + 1, l - 2, 62); x += l;}} g.fillStyle = "rgba(0,0,0,0.25)"; for (let j = 0; j <= 8; j++) g.fillRect(0, j * 64, 512, 2);});
	tuile(t, [6, 6]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.5});
});
export const papierPeint = (c: string) => mat(`fp-pp${c}`, () => {
	const t = toile(`fp-pp${c}`, 256, 256, (g) => {g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = nuance(c, 0.93); for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 10, 256); const r = graine(c); for (let i = 0; i < 400; i++) {g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 3, 3);}});
	tuile(t, [3, 3]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.85});
});
export const tissu = (c: string, rep = 2) => mat(`fp-tis${c}${rep}`, () => {
	const t = toile(`fp-tis${c}`, 128, 128, (g) => {const r = graine(c + "t"); g.fillStyle = c; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.06})`; g.fillRect(r() * 128, r() * 128, 2, 2);}});
	tuile(t, [rep, rep]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});
});
const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
/** calendrier mural « JUILLET » : `barres` jours barrés d'une croix rouge (à partir du 8) */
export const calendrier = (barres: number) => mat(`fp-cal${barres}`, () => {
	const t = toile(`fp-cal${barres}`, 360, 480, (g) => {
		g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 360, 480);
		g.fillStyle = "#5a8ac8"; g.fillRect(0, 0, 360, 150); g.fillStyle = "#f4d84a"; g.beginPath(); g.arc(280, 70, 40, 0, 7); g.fill(); g.fillStyle = "#3a6a2a"; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(120, 70, 360, 150); g.fill();
		g.fillStyle = "#c81e1e"; g.fillRect(0, 150, 360, 50); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("JUILLET", 180, 190);
		g.font = "bold 16px sans-serif"; g.fillStyle = "#444"; JOURS.forEach((j, i) => g.fillText(j, 30 + i * 50, 222));
		g.font = "20px sans-serif";
		for (let d = 1; d <= 31; d++) {
			const c = (d + 1) % 7, l = Math.floor((d + 1) / 7), x = 30 + c * 50, y = 254 + l * 44;
			g.fillStyle = c === 6 ? "#c81e1e" : "#222"; g.fillText(String(d), x, y);
			if (d >= 8 && d < 8 + barres) {g.strokeStyle = "#d01818"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 15, y - 22); g.lineTo(x + 15, y + 8); g.moveTo(x + 15, y - 22); g.lineTo(x - 15, y + 8); g.stroke();}
		}
	});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.8});
});
export const cadranHorloge = () => mat("fp-horloge", () => {
	const t = toile("fp-horloge", 256, 256, (g) => {g.fillStyle = "#f8f6f0"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = "#222"; for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.rotate(a); g.fillRect(-3, -12, 6, i % 3 ? 14 : 24); g.restore();}});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.5});
});
/** caleçon blanc à cœurs rouges (élastique rayé), découpé en alpha */
export const calecon = () => mat("fp-calecon", () => {
	const t = toile("fp-calecon", 256, 256, (g) => {
		g.clearRect(0, 0, 256, 256); g.fillStyle = "#fbfaf6";
		g.beginPath(); g.moveTo(16, 10); g.lineTo(240, 10); g.lineTo(250, 236); g.lineTo(150, 244); g.lineTo(128, 150); g.lineTo(106, 244); g.lineTo(6, 236); g.closePath(); g.fill();
		g.fillStyle = "#e8e6e2"; g.fillRect(16, 10, 224, 30); g.fillStyle = "#d82030"; g.fillRect(16, 16, 224, 5); g.fillRect(16, 30, 224, 5);
		const coeur = (x: number, y: number, s: number) => {g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.3, y - s, x, y - s * 0.4); g.bezierCurveTo(x + s * 0.3, y - s, x + s, y - s * 0.4, x, y + s * 0.35); g.fill();};
		g.fillStyle = "#d81e2a"; [[50, 70], [110, 64], [178, 72], [222, 110], [70, 130], [40, 196], [196, 186], [150, 112], [92, 200], [212, 222], [30, 236 - 20]].forEach(([x, y]) => coeur(x, y, 15));
		g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(126, 40, 4, 110);
	});
	return new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide});
});
/** carte vue du ciel d'une ville (sol très lointain du plan au-dessus des nuages), 2048² pour 6 000 unités : îlots aux toits
 * variés (ardoise, tuile, zinc) avec leur ombre, cours intérieures, boulevards plantés, parcs, fleuve qui serpente entre ses quais, reflets */
export const carteVille = () => mat("fp-carte2", () => {
	const t = toile("fp-carte2", 2048, 2048, (g) => {
		const r = graine("carte2"); g.fillStyle = "#83857f"; g.fillRect(0, 0, 2048, 2048);
		const toits = ["#6d737c", "#b0684e", "#9aa2a8", "#c9bfae", "#5c6066", "#a45a44", "#d2cbbd", "#7e858c"];
		// îlots : grille déformée, rues de 6 px, boulevards de 14 px tous les 5 îlots
		const xs: number[] = [0], ys: number[] = [0]; while (xs[xs.length - 1] < 2048) xs.push(xs[xs.length - 1] + 34 + r() * 26); while (ys[ys.length - 1] < 2048) ys.push(ys[ys.length - 1] + 30 + r() * 30);
		for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
			const rx = i % 5 === 0 ? 8 : 3, ry = j % 5 === 0 ? 8 : 3, x0 = xs[i] + rx, y0 = ys[j] + ry, x1 = xs[i + 1] - 3, y1 = ys[j + 1] - 3, w = x1 - x0, h = y1 - y0;
			if (w < 6 || h < 6) continue;
			if (r() < 0.07) {g.fillStyle = "#5f8a4a"; g.fillRect(x0, y0, w, h); for (let k = 0; k < (w * h) / 40; k++) {g.fillStyle = r() < 0.5 ? "#3f6a34" : "#4e7a3c"; g.beginPath(); g.arc(x0 + r() * w, y0 + r() * h, 2 + r() * 2.5, 0, 7); g.fill();} continue;}
			// immeubles en couronne autour d'une cour
			const n = 2 + Math.floor(r() * 3), e = Math.min(w, h) * 0.32;
			const bande = (bx: number, by: number, bw: number, bh: number) => {const c = toits[Math.floor(r() * toits.length)]; g.fillStyle = nuance(c, 0.88 + r() * 0.24); g.fillRect(bx, by, bw, bh); g.fillStyle = "rgba(20,24,32,0.35)"; g.fillRect(bx + bw - 2, by + 1, 2, bh); g.fillRect(bx + 1, by + bh - 2, bw, 2); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(bx, by, bw, 1.5);};
			for (let k = 0; k < n; k++) {const a = x0 + (k * w) / n; bande(a, y0, w / n, e); bande(a, y1 - e, w / n, e);}
			bande(x0, y0 + e, e, h - 2 * e); bande(x1 - e, y0 + e, e, h - 2 * e);
			g.fillStyle = "#6e7268"; g.fillRect(x0 + e, y0 + e, Math.max(0, w - 2 * e), Math.max(0, h - 2 * e));
			if (r() < 0.3) {g.fillStyle = "#4e7a3c"; g.beginPath(); g.arc(x0 + w / 2, y0 + h / 2, Math.max(1, e * 0.5), 0, 7); g.fill();}
		}
		// arbres le long des boulevards
		for (let i = 0; i < xs.length; i += 5) for (let y = 0; y < 2048; y += 9) {g.fillStyle = "#47703a"; g.beginPath(); g.arc(xs[i] + 4, y, 2.6, 0, 7); g.fill();}
		// fleuve : quais clairs, eau gris-bleu, reflets du ciel
		const lit = () => {g.beginPath(); g.moveTo(-100, 260); g.bezierCurveTo(500, 420, 620, 1150, 1040, 1120); g.bezierCurveTo(1460, 1090, 1580, 1680, 2200, 1880);};
		g.lineCap = "round"; lit(); g.strokeStyle = "#beb7a6"; g.lineWidth = 150; g.stroke();
		lit(); g.strokeStyle = "#4b6a80"; g.lineWidth = 118; g.stroke();
		lit(); g.strokeStyle = "rgba(150,185,215,0.55)"; g.lineWidth = 46; g.stroke();
		lit(); g.strokeStyle = "rgba(235,245,255,0.5)"; g.lineWidth = 8; g.setLineDash([30, 60, 10, 40]); g.stroke(); g.setLineDash([]);
		// ponts
		for (const [x, y, a] of [[300, 330, 1.1], [700, 900, 0.3], [1040, 1120, 1.6], [1400, 1140, 1.4], [1800, 1760, 1.0]] as [number, number, number][]) {g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#c8c2b4"; g.fillRect(-80, -7, 160, 14); g.restore();}
	});
	return new THREE.MeshBasicMaterial({map: t});
});
/** enduit du mur des affiches (18 × 6,8 : 1024 × 386) : enduit taché d'eau, briques à nu, restes d'affiches déchirées, coulures, bas plus sombre */
export const murAffiches = () => mat("fp-mur-aff", () => {
	const t = toile("fp-mur-aff", 1024, 386, (g) => {
		const r = graine("muraff"); g.fillStyle = "#b4ada0"; g.fillRect(0, 0, 1024, 386);
		for (let k = 0; k < 900; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "90,86,78" : "230,226,216"},${0.05 + r() * 0.08})`; g.fillRect(r() * 1024, r() * 386, 2 + r() * 6, 2 + r() * 6);}
		// briques à nu
		for (const [x, y, w, h] of [[60, 220, 130, 90], [860, 40, 120, 70], [520, 300, 160, 60], [330, 30, 90, 50]]) {
			g.save(); g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0.2, 0, 7); g.clip(); g.fillStyle = "#8a6a5c"; g.fillRect(x, y, w, h);
			for (let by = y; by < y + h; by += 12) for (let bx = x - ((by / 12) % 2) * 14; bx < x + w; bx += 28) {g.fillStyle = nuance("#a0503c", 0.8 + r() * 0.35); g.fillRect(bx + 1, by + 1, 26, 10);} g.restore();}
		// restes de vieilles affiches déchirées
		const vieilles: [number, number, string, string][] = [[150, 70, "#d8d0b4", "CONCERT"], [700, 150, "#c8d4dc", "À LOUER"], [430, 210, "#e0c8b8", "CIRQUE"], [930, 230, "#d4d8c0", "SOLDES"]];
		for (const [x, y, c, mot] of vieilles) {g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.12); g.beginPath(); g.moveTo(0, 0); for (let k = 0; k <= 10; k++) g.lineTo(k * 9 + r() * 4, -r() * 8); for (let k = 0; k <= 12; k++) g.lineTo(90 + r() * 10, k * 10); for (let k = 10; k >= 0; k--) g.lineTo(k * 9, 120 + r() * 14 - (k < 4 ? 30 * r() : 0)); g.closePath();
			g.fillStyle = c; g.fill(); g.fillStyle = "rgba(120,60,50,0.55)"; g.font = "bold 18px sans-serif"; g.fillText(mot, 6, 30); g.fillStyle = "rgba(60,60,70,0.25)"; g.fillRect(8, 44, 70, 50); g.restore();
			g.fillStyle = "rgba(236,226,180,0.6)"; g.fillRect(x - 8, y - 6, 34, 12);}
		// coulures et taches d'eau depuis le haut, bas mouillé
		for (let k = 0; k < 40; k++) {const x = r() * 1024, l = 60 + r() * 260, d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, "rgba(60,62,70,0.32)"); d.addColorStop(1, "rgba(60,62,70,0)"); g.fillStyle = d; g.fillRect(x, 0, 3 + r() * 14, l);}
		const b = g.createLinearGradient(0, 386, 0, 270); b.addColorStop(0, "rgba(50,52,58,0.55)"); b.addColorStop(1, "rgba(50,52,58,0)"); g.fillStyle = b; g.fillRect(0, 270, 1024, 116);
		g.strokeStyle = "rgba(40,40,60,0.35)"; g.lineWidth = 5; g.font = "bold 40px sans-serif"; g.strokeText("ZOK", 600, 360);
	});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.85});
});
