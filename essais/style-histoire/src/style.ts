import {loadFont} from "@remotion/fonts";
import {continueRender, delayRender, Easing, interpolate, spring, staticFile} from "remotion";

// ── Palette relevée sur la vidéo de référence ─────────────────────────────
export const ENCRE = "#231b18"; // contour brun-noir
export const PEAU = "#f6f4f1"; // blanc des personnages
export const PEAU_OMBRE = "#c7c3c4"; // aplat d'ombre (gris froid)
export const PEAU_OMBRE2 = "#a9a3a6"; // ombre portée sous la tête
export const BOUCHE = "#5e2a25";
export const LANGUE = "#d9726b";
export const DENTS = "#fbf8f2";

export const TISSUS = {
	rouge: ["#cf3a2f", "#9e2620", "#e8634f"],
	creme: ["#efe3c8", "#cdbb98", "#fbf3df"],
	olive: ["#8f8a4a", "#6c6835", "#b0aa66"],
	bleu: ["#3f6fa6", "#2c4e7a", "#5f8fc4"],
	vert: ["#4f7a4a", "#375833", "#6f9b67"],
	orange: ["#c8642f", "#984a22", "#e0844f"],
	brun: ["#7a5638", "#573c26", "#9a7552"],
	violet: ["#6c4b8a", "#4d3466", "#8c6aab"],
	or: ["#e2b53b", "#b48a24", "#f6d773"],
	gris: ["#8d8f95", "#666970", "#b1b3b8"],
} as const;
export type Tissu = keyof typeof TISSUS;

export const CHEVEUX = {
	brun: ["#5a3d2c", "#3d2a1f", "#7d5a43"],
	noir: ["#2e2724", "#1d1815", "#4a403b"],
	blond: ["#e9c75a", "#c49f38", "#f7e08f"],
	roux: ["#b45a2b", "#86401d", "#d77d48"],
	gris: ["#b9b4b1", "#8f8986", "#d8d4d0"],
	chatain: ["#8a6142", "#664630", "#a98060"],
} as const;
export type Cheveux = keyof typeof CHEVEUX;

// ── Polices (fichiers OFL dans public/fonts) ──────────────────────────────
export const POLICE_TITRE = "Montserrat";
export const POLICE_BD = "Bangers";
export const POLICE_MAIN = "Gochi Hand";

const attente = delayRender("polices");
Promise.all([
	loadFont({family: "Montserrat", url: staticFile("fonts/Montserrat[wght].ttf"), weight: "100 900"}),
	loadFont({family: "Montserrat", url: staticFile("fonts/Montserrat-Italic[wght].ttf"), weight: "100 900", style: "italic"}),
	loadFont({family: "Bangers", url: staticFile("fonts/Bangers-Regular.ttf")}),
	loadFont({family: "Gochi Hand", url: staticFile("fonts/GochiHand-Regular.ttf")}),
])
	.then(() => continueRender(attente))
	.catch((e) => {
		console.error(e);
		continueRender(attente);
	});

// ── Outils d'animation ────────────────────────────────────────────────────
export const FPS = 30;

/** Apparition « pop » : 0 → léger dépassement → 1 (rebond net, comme la référence). */
export const pop = (frame: number, debut: number, fps = FPS, raideur = 260) =>
	spring({frame: frame - debut, fps, config: {damping: 11, stiffness: raideur, mass: 0.6}});

/** Rampe lissée 0 → 1 entre deux images. */
export const rampe = (frame: number, a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
	interpolate(frame, [a, b], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing});

/** Bruit pseudo-aléatoire stable (pour tremblements et respirations). */
export const hasard = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/** Tremblement d'image (caméra) : décalage en px qui change toutes les `pas` images. */
export const tremble = (frame: number, force: number, pas = 2) => {
	const k = Math.floor(frame / pas);
	return {x: (hasard(k) - 0.5) * 2 * force, y: (hasard(k + 99) - 0.5) * 2 * force};
};
