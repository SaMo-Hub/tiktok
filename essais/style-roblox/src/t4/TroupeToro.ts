// Troupe « style Toro » (nouvelle chaîne inspirée de @Toromation, 20/12/2026) : Toro, Mia et Jade sur le corps t4 HABITUEL (Perso4,
// cotes R6, même taille que Milo) ; seules les textures changent. Visages dessinés dans `essais/style-toro/` (SVG vectoriels → PNG
// transparents 1024 × 1024, gabarit : centres des yeux en (312, 440) et (712, 440)), copiés dans `public/visages-toro/<perso>/<expr>.png`.
// Une expression = une image (pas d'yeux animés `yeux5` à cette étape).
//
// Projection : le mécanisme d'image de visage de Perso4 (`visageImage` → `projeterVisage` de Visage4) attend un dessin de la tête vue
// de face, bord à bord (largeur = les 1,2 du cylindre, hauteur = les 1,2 de la tête). Les PNG de style-toro sont dessinés sur leur
// propre tête en aplat (bord gauche x0, bord droit x1, menton yb dans le gabarit 1024) : on les recompose ici dans une toile carrée où
// cette tête occupe toute la largeur (aucun étirement : même échelle en x et en y), avec un réglage fin `e` (échelle) et `dy` (décalage
// vertical, fraction de la hauteur de tête, + = vers le bas) calé sur les références recadrées (`ref/visages/*.png`).
// Les toiles sont rangées dans `IMAGES_VISAGE` sous `vtoro-<perso>-<expr>` : aucun nom `tete-*`, donc jamais pris pour une tête animée.
import React, {useEffect, useMemo, useState} from "react";
import * as THREE from "three";
import {continueRender, delayRender, staticFile} from "remotion";
import {useThree} from "@react-three/fiber";
import {Tenue4} from "./Perso4";
import {IMAGES_VISAGE} from "./Visage4";
import "./TenuesToro";
import "./TenuesDuo"; // modèle `ambre` (tenue provisoire de Mia)
import "./TenuesDoomsday"; // modèle `mereSport` (tenue provisoire de Jade)
import {CheveuxToro} from "./AccessoiresToro";

const h = React.createElement;

export type PersoToro = "toro" | "mia" | "jade";
export const EXPR_TORO: Record<PersoToro, string[]> = {
	toro: ["neutre", "sourire", "sourire_leger", "sourire_coin", "moue", "agace", "cri", "clin"],
	mia: ["neutre", "sourire", "clin", "choc", "colere", "triste", "pleurs", "fermes"],
	jade: ["sourire", "rire", "moue", "suppliant"],
};
/** Tête de la référence dans le gabarit 1024 (bords x0..x1, menton yb ; tête carrée comme la tête R6), MESURÉE sur les références
 *  recadrées (`ref/visages/*.png` : largeur de la peau sous les yeux, menton sur les colonnes sans bouche) : la tête en aplat de
 *  style-toro (`tete(c, 72, 952, 905)`…) était trop large, les yeux sortaient trop petits et trop serrés pour la tête. Toro :
 *  ≈ 770 de large (clin 747, cri 775, sourire 760, neutre ~805), menton ≈ 880 ; Mia : ≈ 825 (colère 830, sourire 845, neutre 813,
 *  triste 814), menton ≈ 935 ; Jade (côtés cachés par le carré) : même rapport que les deux autres. `e` (échelle) et `dy` (fraction
 *  de la hauteur de tête, + = vers le bas) : réglage fin restant. `outils/planche_toro.py` relit ce tableau. */
const GABARIT: Record<PersoToro, {x0: number; x1: number; yb: number; e: number; dy: number}> = {
	toro: {x0: 127, x1: 897, yb: 880, e: 1, dy: 0},
	mia: {x0: 100, x1: 924, yb: 935, e: 1, dy: 0},
	jade: {x0: 114, x1: 910, yb: 915, e: 1, dy: 0},
};
const C = 1024;
/** Hauteurs du visage sur la tête (v2, retour de Sacha « les yeux sont trop haut ») : centre des yeux à 48,5 % de la hauteur de la tête
 *  (du haut au menton), bouche à 73,5 % (v1 : yeux à ~43 %, bouche à ~82 %, trop près du menton). Le dessin est coupé en deux bandes :
 *  la bouche (rectangle `bouche` du gabarit, sous `y0`) et tout le reste (sourcils, yeux, joues, larmes), chacune décalée verticalement
 *  pour tomber sur sa cible ; aucune échelle ne change (pas de déformation). `oeil` / `boucheY` = centres dans le gabarit (yeux : milieu
 *  de la bande des yeux, Mia sur l'iris ; bouche : celle de l'expression de base, neutre ou sourire pour Jade) : les autres expressions
 *  gardent leur écart à ce repère. Les yeux restent sur le flanc droit du cylindre (25-75 % de la hauteur) : pas de glissement sur l'arrondi. */
export const CIBLE_YEUX = 0.485, CIBLE_BOUCHE = 0.735;
const BANDES: Record<PersoToro, {oeil: number; boucheY: number; bouche: [number, number, number]}> = {
	toro: {oeil: 440, boucheY: 737, bouche: [380, 800, 560]},
	mia: {oeil: 435, boucheY: 765, bouche: [328, 540, 680]},
	jade: {oeil: 445, boucheY: 676, bouche: [340, 640, 580]},
};
const composer = (p: PersoToro, im: HTMLImageElement): HTMLCanvasElement => {
	const G = GABARIT[p], B = BANDES[p], L = G.x1 - G.x0, s = (C / L) * G.e, cx = (G.x0 + G.x1) / 2, cy = G.yb - L / 2;
	const c = document.createElement("canvas"); c.width = C; c.height = C;
	const g = c.getContext("2d")!; g.imageSmoothingQuality = "high";
	// point (gx, gy) du gabarit → (C/2 + (gx − cx)·s, C/2 + dy·C + (gy − cy)·s + décalage de sa bande)
	const Y = (gy: number) => C / 2 + G.dy * C + (gy - cy) * s, X = (gx: number) => C / 2 + (gx - cx) * s;
	const dYeux = CIBLE_YEUX * C - Y(B.oeil), dBouche = CIBLE_BOUCHE * C - Y(B.boucheY);
	const [bx0, bx1, by0] = B.bouche;
	const rect = (d: number) => [X(bx0), Y(by0) + d, X(bx1) - X(bx0), C * 2] as const;
	const poser = (d: number) => g.drawImage(im, C / 2 - cx * s, Y(0) + d, im.width * s, im.height * s);
	// tout sauf la bouche, décalé vers les yeux
	g.save(); g.beginPath(); g.rect(0, -C, C, C * 3); g.rect(...rect(dYeux)); g.clip("evenodd"); poser(dYeux); g.restore();
	// la bouche seule, décalée vers sa cible
	g.save(); g.beginPath(); g.rect(...rect(dBouche)); g.clip(); poser(dBouche); g.restore();
	return c;
};
export const cleVisage = (p: PersoToro, e: string) => `vtoro-${p}-${e}`;
/** Dossier des PNG dans `public/visages-toro/` : v1 = première version chaîne ; v3 = yeux agrandis, iris de Toro très sombre, œil de
 *  Jade plus grand et plus ouvert ; v4 = blanc des yeux pur, iris de Toro gris-bleu clair à pupille noire, yeux de Toro ×1,1,
 *  bouches de Toro dessinées pour la chaîne (persos_chaine.py, 20/12/2026). Un nouveau dossier par version : Remotion garde en cache
 *  une image du même nom. */
export const VERSION_VISAGES = "v4";

// ---- blanc des yeux toujours blanc (v4, retour de Sacha « le fond n'est pas 100 % blanc »)
// Le décalque est éclairé avec la peau : son blanc sortait gris-beige (~190, 170, 160). Masque du blanc (pixels presque blancs du visage
// recomposé : sclère, reflets, dents) projeté comme le visage, posé sur une coque de la tête à peine plus grande (`BlancYeux`, en
// `extraTete`) dans un matériau non éclairé : blanc exact en studio ; en scène, `BLANC_YEUX.k` le pousse au-dessus du plafond de
// l'étalonnage d'Eclairage4 (seules les matières vues au-dessus de ~2,1 après exposition vont au blanc). Rien ne change pour les autres.
export const BLANC_YEUX = {k: 1};
const BLANCS: Record<string, THREE.CanvasTexture> = {};
const masqueBlanc = (src: HTMLCanvasElement): HTMLCanvasElement => {
	const m = document.createElement("canvas"); m.width = src.width; m.height = src.height;
	const gm = m.getContext("2d")!, d = src.getContext("2d")!.getImageData(0, 0, src.width, src.height), px = d.data;
	for (let i = 0; i < px.length; i += 4) {
		const mn = Math.min(px[i], px[i + 1], px[i + 2]);
		px[i + 3] = px[i + 3] < 200 ? 0 : Math.round(255 * Math.min(1, Math.max(0, (mn - 214) / 22)));
	}
	gm.putImageData(d, 0, 0);
	return m;
};
/** Même projection que `projeterVisage` (Visage4) : dessin de face → toile cylindrique 2048 × 1024 (demi-tour avant). */
const projeter = (src: HTMLCanvasElement): HTMLCanvasElement => {
	const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
	const g = c.getContext("2d")!;
	for (let px = 0; px < 2048; px++) {
		const th = ((px + 0.5) / 2048 - 0.5) * Math.PI * 2;
		if (Math.abs(th) >= Math.PI / 2) continue;
		const xs = (0.5 + 0.5 * Math.sin(th)) * src.width, dx = Math.max(0.6, 0.5 * Math.cos(th) * ((Math.PI * 2) / 2048) * src.width);
		g.drawImage(src, Math.max(0, Math.min(src.width - dx, xs - dx / 2)), 0, dx, src.height, px, 0, 1.2, 1024);
	}
	return c;
};
/** Coque de la tête R6 (copie du profil de `profilTete` de Perso4 : rayon 0,6, demi-hauteur 0,6, congé 0,3, mêmes UV), ×1,004. */
let COQUE: THREE.BufferGeometry | null = null;
const coque = () => {
	if (COQUE) return COQUE;
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 56, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.scale(1.004, 1.004, 1.004);
	return (COQUE = g);
};
/** Blanc des yeux non éclairé, posé en `extraTete` (même repère que la tête). */
export const BlancYeux: React.FC<{cle: string}> = ({cle}) => {
	const tx = BLANCS[cle], k = BLANC_YEUX.k;
	const m = useMemo(() => tx ? new THREE.MeshBasicMaterial({map: tx, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(k, k, k),
		polygonOffset: true, polygonOffsetFactor: -2}) : null, [tx, k]);
	return m ? React.createElement("mesh", {geometry: coque(), material: m, renderOrder: 2}) : null;
};
let chargement: Promise<void> | null = null;
const charger = () => {
	if (!chargement) chargement = Promise.all((Object.keys(EXPR_TORO) as PersoToro[]).flatMap((p) => EXPR_TORO[p].map((e) => new Promise<void>((ok) => {
		const im = new Image();
		im.onload = () => {
			const c = composer(p, im); (IMAGES_VISAGE as Record<string, unknown>)[cleVisage(p, e)] = c;
			const t = new THREE.CanvasTexture(projeter(masqueBlanc(c))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; BLANCS[cleVisage(p, e)] = t;
			ok();
		};
		im.onerror = () => ok();
		im.src = staticFile(`visages-toro/${VERSION_VISAGES}/${p}/${e}.png`);
	})))).then(() => undefined);
	return chargement;
};
/** Visages de la troupe chargés et recomposés (à combiner avec `usePret4` : ne poser les Perso4 que quand les deux sont prêts). */
export const usePretToro = () => {
	const [hd] = useState(() => delayRender("visages toro"));
	const [pret, setPret] = useState(false);
	const {advance} = useThree();
	useEffect(() => {charger().then(() => setPret(true));}, []);
	useEffect(() => {if (pret) {advance(performance.now()); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(hd)));}}, [pret, advance, hd]);
	return pret;
};

// Peaux calées sur les références (moyenne de la peau entre les yeux et la bouche sur toutes les références recadrées : Toro
// (243, 207, 143), Mia (239, 191, 122), Jade (109, 80, 64)) divisée par ce que la lumière de la fiche rend d'un albedo
// (≈ 0,96 / 0,91 / 0,90) : crème chaud jaune pour Toro et Mia (jamais rosé), brun moyen pour Jade. #ffe7bd sortait pâle et grisé.
export const PEAU_TORO = "#ffe9bc", PEAU_MIA = "#fde4b2", PEAU_JADE = "#765a46";


// Cheveux (v2, 20/12/2026, « c'est la moitié du personnage ») : coupes neuves `animeToro`, `animeMia` (Cheveux4) et `carreFrange`
// posées par `CheveuxToro` (matériau propre : blanc lumineux, blond très pâle, brun foncé à reflets bordeaux).
const CHEVEUX: Record<PersoToro, React.ReactNode> = {
	toro: h(CheveuxToro, {style: "animeToro", c: "#eef2f8", emissif: 0.2, sheen: 0.3, reflet: "#ffffff"}),
	mia: h(CheveuxToro, {style: "animeMia", c: "#f6ecd0", emissif: 0.24, sheen: 0.25, reflet: "#fff6e0"}),
	jade: h(CheveuxToro, {style: "carreFrange", c: "#1e1515", emissif: 0.02, sheen: 0.6, reflet: "#8a2234", rugosite: 0.5, echelle: [1.1, 1.06, 1.1]}),
};
/** `extraTete` : cheveux (sauf chauve) + blanc des yeux de l'expression. */
const teteExtra = (p: PersoToro, e: string, cheveux: boolean) => h(React.Fragment, null, cheveux ? CHEVEUX[p] : null, h(BlancYeux, {cle: cleVisage(p, e)}));
const avec = (p: PersoToro, e: string, cheveux = true) => ({visageImage: cleVisage(p, e), visageYeuxY: 0, visageBoucheY: 0, extraTete: teteExtra(p, e, cheveux)});
const CHAUVES = new WeakSet<Tenue4>();
const qui = (t: Tenue4): [PersoToro, string] => {const m = /^vtoro-(\w+?)-(.+)$/.exec(t.visageImage ?? "")!; return [m[1] as PersoToro, m[2]];};

/** Toro, le héros : costume blanc croisé sur chemise noire (`toro`, TenuesToro), cheveux blancs `animeToro`. */
export const TORO: Tenue4 = {peau: PEAU_TORO, cheveux: "#eef2f8", coiffure: "chauve", habit: {type: "mesure", modele: "toro", c1: "#f8f9fb"}, ...avec("toro", "neutre")};
/** Mia (tenue provisoire : modèle `ambre` existant, camisole blanche et jean clair), chignon haut `animeMia`. */
export const MIA: Tenue4 = {peau: PEAU_MIA, cheveux: "#f6ecd0", coiffure: "chauve", taille: 0.96, habit: {type: "mesure", modele: "ambre", c1: "#ffffff"}, ...avec("mia", "neutre")};
/** Jade (tenue provisoire : modèle `mereSport` existant, survêtement bleu nuit), carré à frange. */
export const JADE: Tenue4 = {peau: PEAU_JADE, cheveux: "#1e1515", coiffure: "chauve", taille: 0.96, habit: {type: "mesure", modele: "mereSport", c1: "#1f2e5a"}, ...avec("jade", "sourire")};
/** Le même, chauve (contrôle du visage et du costume). */
export const sansCheveux = (t: Tenue4): Tenue4 => {const [p, e] = qui(t), r = {...t, ...avec(p, e, false)}; CHAUVES.add(r); return r;};
/** Même personnage avec une autre expression (une image par expression). */
export const exprToro = (t: Tenue4, p: PersoToro, e: string): Tenue4 => {const ch = CHAUVES.has(t), r = {...t, ...avec(p, e, !ch)}; if (ch) CHAUVES.add(r); return r;};
export const TROUPE_TORO: [string, PersoToro, Tenue4][] = [["Toro", "toro", TORO], ["Mia", "mia", MIA], ["Jade", "jade", JADE]];
