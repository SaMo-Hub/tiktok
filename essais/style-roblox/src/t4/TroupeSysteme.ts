// Distribution du « Système » (Anime Cube, série 4, 20/12/2026 ; bible : episodes/serie-systeme.md).
// Rien n'est partagé avec une autre série (ni Milo, Côme, Kael, Sam, Riku, Yuna…). Têtes transparentes `tete-<nom>-1` (copies de
// tete-fig1-2) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans `yeuxSysteme.json`
// (outils/yeux2/exporter_systeme.py) et ajoutés ici à `YEUX5` à l'import : yeux5.json et Visage4.ts ne changent pas.
// Noa 121, Bao 122, Séraphin 123. Les Correcteurs n'ont pas de visage (masque).
import React from "react";
import {Perso4Props, Tenue4} from "./Perso4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_SYS from "./yeuxSysteme.json";
import "./TenuesSysteme";
import {CRAVATES_ELEVES} from "./TenuesSysteme";
import {DeuxDoigts, EpeeEntrainement, MasqueCorrecteur, Tartine} from "./AccessoiresSysteme";
import {Fourreau} from "./AccessoiresDeuxiemeVie";
import {figurant} from "./Troupe4";

/** Tenue + objet tenu (les objets en main ne font pas partie de Tenue4). */
export type TenueSys = Tenue4 & Partial<Pick<Perso4Props, "objetD" | "objetG">>;

for (const [nom, y] of Object.entries(YEUX_SYS as Record<string, unknown>)) {
	if (!(YEUX5 as Record<string, unknown>)[nom]) (YEUX5 as Record<string, unknown>)[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const h = React.createElement;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";

/** Noa, 17 ans, narrateur, écran « ERREUR ». Noir d'encre décoiffé (`animeNoa`), blazer marine ouvert sur un sweat gris (capuche
 *  baissée), liseré cyan ; œil 121 (cyan, un peu fermé : pince-sans-rire). */
export const NOA: Tenue4 = {...tete("noa", -0.0785), peau: CREME, iris: "#3fb8c8", cheveux: "#14161c", cheveux2: "#26303e", coiffure: "animeNoa",
	habit: {type: "mesure", modele: "noa", c1: "#1f2a46"}};
/** Noa, une tartine à la main gauche (`mordue` 0…3). */
export const noaTartine = (mordue = 1): TenueSys => ({...NOA, objetG: h(Tartine, {cadre: "main", mordue})});

/** Noa main droite levée, index et majeur tendus (la lame bloquée entre les deux : lignes 32-35) ; tartine dans la main gauche. */
export const noaDeuxDoigts = (mordue = 2): TenueSys => ({...noaTartine(mordue), extraMainD: h(DeuxDoigts, {peau: CREME})});

/** Bao, 17 ans, soigneur niveau 6, gourmand et loyal. Coupe ronde brun-noir (`animeBao`), blazer marine fermé qui tire sur les boutons,
 *  cravate et brassard verts, bandoulière de cuir et sacoches à la ceinture ; œil 122 (brun chaud, rond). Taille 1, plus large (rondeur
 *  par la coupe et les plis : le corps R6 ne change pas). */
export const BAO: Tenue4 = {...tete("bao", -0.0522), peau: "#f6d2b8", iris: "#9a6038", cheveux: "#2a1f1a", cheveux2: "#3e2e24", coiffure: "animeBao", joues: true,
	habit: {type: "mesure", modele: "bao", c1: "#1f2a46"}, sacoches: "#6a4a2e"};
export const baoTartine = (mordue = 0): TenueSys => ({...BAO, objetD: h(Tartine, {cadre: "main", mordue})});

/** Séraphin, 18 ans, épéiste niveau 99, rang S, écran doré. Blanc argenté mi-longs (`animeSeraphin`), uniforme blanc croisé à galons et
 *  boutons d'or, épaulettes, insigne « S », cape courte blanche doublée d'or, épée au fourreau ; œil 123 (or, mi-clos, dur). Taille 1,06. */
export const SERAPHIN: Tenue4 = {...tete("seraphin", -0.0841), peau: "#fbe2d6", iris: "#e2b444", cheveux: "#c4ccdc", cheveux2: "#eef2fa", coiffure: "animeSeraphin", taille: 1.06,
	habit: {type: "mesure", modele: "seraphin", c1: "#eceef3"}, cape: "#f0f1f5", capeDoublure: "#d8a838",
	extraBassin: h(Fourreau, {cuir: "#e8e8ee", or: "#e2b444"})};
/** Séraphin, épée d'entraînement à la main droite (`angle` comme EpeeFermier : 25 = devant, −60 = levée au-dessus si le bras est levé). */
export const seraphinEpee = (angle = 25, lueur = 0): TenueSys => ({...SERAPHIN, objetD: h(EpeeEntrainement, {angle, lueur})});

/** Correcteur : grand (1,12), combinaison blanche sans couture, gants blancs, masque blanc lisse à fente-curseur (aucun visage). */
export const correcteur = (t = 0, o: {fendu?: boolean; rouge?: boolean; allume?: number} = {}): Tenue4 => ({peau: "#f2f3f6", cheveux: "#000000", coiffure: "chauve", visageNu: true, taille: 1.12,
	habit: {type: "mesure", modele: "correcteur", c1: "#f5f6f8", gant: "#f2f3f6"}, extraTete: h(MasqueCorrecteur, {t, ...o})});
export const CORRECTEUR = correcteur(0);

/** Élève de l'académie (figurant) : tête, peau et coupe tirées par `figurant`, blazer marine à cravate de couleur. */
export const eleveSys = (g: number): Tenue4 => {
	const f = figurant(1200 + g * 11, {maison: "village"});
	return {...f, jupe: undefined, jupeModele: undefined, jupeTablier: undefined, habit: {type: "mesure", modele: `eleveSys${g % CRAVATES_ELEVES.length}`, c1: "#1f2a46"}};
};

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_SYSTEME: [string, string, TenueSys][] = [
	["Noa", "narrateur · œil 121", noaTartine(1)], ["Bao", "soigneur · œil 122", baoTartine(0)], ["Séraphin", "rang S · œil 123", SERAPHIN],
	["Correcteur", "masque · curseur", CORRECTEUR], ["Élève 1", "figurant", eleveSys(0)], ["Élève 2", "figurant", eleveSys(1)], ["Élève 3", "figurant", eleveSys(2)],
];
