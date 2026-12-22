// Distribution de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026 ; adaptation de « Sun and Night », plan : `episodes/v18-jour-nuit-p1/plan-fabrication.md`).
// Visages NOUVEAUX par la chaîne des têtes : têtes `tete-<nom>-1` = copies de tete-fig1-2, yeux 151 à 155 dérivés par oeil_doux.py
// (+ iris_teinte.py), rangés À PART dans `yeuxJourNuit.json` (outils/yeux2/exporter_jour_nuit.py) et ajoutés à `YEUX5` à l'import :
// yeux5.json ne change pas. Jamais l'œil de Léo, Nina, Lune, Lou, Céleste ni d'un héros d'Anime Cube.
//  - `GARCON` : le garçon du jour (~13 ans, narrateur) : œil 151 (17 doux, sans cils, iris noisette), `miLongs` châtain clair, pull moutarde à
//    col roulé, écharpe rouille, pantalon brun, bottines brunes ;
//  - `LILA` : œil 152 (24 ouvert, cils, iris gris argent), `carreFrange` bleu nuit, taches de rousseur, manteau bleu nuit à boutons dorés, bonnet
//    gris clair, mitaines grises ; `lilaEtoile(o)` = l'étoile en papier dans la main droite ;
//  - `BOULANGER` (~70 ans, taille 1,1, à jouer avec `POSE_VOUTE`) : œil 153 (08 sans cils, coin externe tombant : regard doux et triste), cheveux blancs
//    courts, moustache blanche, tablier blanc enfariné sur chemise bleue aux manches retroussées ; `BOULANGER_JEUNE` (18 ans) : même œil, brun, sans moustache ;
//  - `VIEILLE` (Jeanne, ~70 ans) : œil 154 (05 sans cils, iris gris bleu), chignon gris argent `chignonBas`, chapeau de paille jaune délavé, robe bleu nuit
//    à jupe 3D, châle (mantelet) bleu nuit ;
//  - `HOMME_NUIT` : œil 155 (23 mi-clos), pyjama bleu gris et bonnet de nuit à pompon ;
//  - `figurantJour(g)` (laine, manteaux ocre, rouille, crème) et `figurantNuitJN(g)` (bleus et gris), `MAIN_JOUR` / `MAIN_NUIT` (manches chaude et froide).
import React from "react";
import {Angles4, Perso4Props, Tenue4} from "./Perso4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_JN from "./yeuxJourNuit.json";
import {figurant} from "./Troupe4";
import {alea} from "./Tex4";
import {BonnetNuit, BonnetTricot, Casquette, ChapeauPaille} from "../../../../bibliotheque/three/persos/PiecesTete";
import {EcharpeFine, EtoileEnMain, MoustacheBrosse, TachesRousseur} from "./AccessoiresJourNuit";
import {FIG_JOUR, FIG_NUIT} from "./TenuesJourNuit";

const h = React.createElement;
const F = React.Fragment;
// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_JN as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
/** Tenue + objet tenu (les objets en main ne font pas partie de Tenue4). */
export type TenueJN = Tenue4 & Partial<Pick<Perso4Props, "objetD" | "objetG">>;

// ---------------------------------------------------------------- le garçon du jour
export const GARCON: Tenue4 = {...tete("jngarcon", -0.0385), peau: "#e4bb90", cheveux: "#6a5a4c", cheveux2: "#8a7866", coiffure: "animeJNGarcon", taille: 0.98,
	habit: {type: "mesure", modele: "jnPull", c1: "#c9962c"}, extraBuste: h(EcharpeFine, {c: "#a8482a"})};

// ---------------------------------------------------------------- Lila
const GRIS_BONNET = "#c8cbd2";
export const LILA: Tenue4 = {...tete("jnlila", -0.0306), peau: "#f6dfd0", cheveux: "#212c60", cheveux2: "#4a5a98", coiffure: "animeJNLila", taille: 0.95,
	habit: {type: "mesure", modele: "jnManteau", c1: "#222e5c", gant: "#c6c9d0"},
	extraTete: h(F, null, h(BonnetTricot, {c: GRIS_BONNET, revers: "#b9bdc5", r: 0.77, bas: 0.34, recul: 12}), h(TachesRousseur))};
/** Lila, l'étoile en papier dans la main droite (`objetD`) ; `lumiere` = lueur douce de l'étoile. */
export const lilaEtoile = (o: {s?: number; lumiere?: number} = {}): TenueJN => ({...LILA, objetD: h(EtoileEnMain, {s: o.s ?? 3, lumiere: o.lumiere ?? 0, decale: [0, 0.2, 1.0], rot: [90, 0, 0]})});
/** Bras droit de Lila levé devant elle, l'étoile tenue sous le menton (jamais devant la bouche) : bras du côté opposé à la caméra pour un 3/4 gauche. */
export const POSE_ETOILE: Angles4 = {brasD: [24, 10, 78, 10]};

// ---------------------------------------------------------------- les boulangers
const MOUSTACHE_BLANCHE = h(MoustacheBrosse, {c: "#e6e8ec"});
export const BOULANGER: Tenue4 = {...tete("jnboulanger", -0.0759), peau: "#e8c09c", cheveux: "#b4bdc9", cheveux2: "#cfd6df", coiffure: "courtNet", taille: 1.1,
	habit: {type: "mesure", modele: "jnBoulanger", c1: "#5b82ae"}, extraTete: MOUSTACHE_BLANCHE};
/** Un peu voûté (racine et taille penchées, cou en avant). */
export const POSE_VOUTE: Angles4 = {racine: [0, 5, 0], taille: [10, 0, 0], cou: [8, 0, 0]};
export const BOULANGER_JEUNE: Tenue4 = {...tete("jnboulangerjeune", -0.0759), peau: "#ebc8a6", cheveux: "#3e2a1c", cheveux2: "#5a4030", coiffure: "raieCote", taille: 1.04,
	habit: {type: "mesure", modele: "jnBoulangerJeune", c1: "#c9d2dc"}};

// ---------------------------------------------------------------- la vieille dame de la nuit
export const VIEILLE: Tenue4 = {...tete("jnmamie", -0.0814), peau: "#f1d5c3", cheveux: "#8a8e99", cheveux2: "#9a9ea9", coiffure: "chignonBas", taille: 0.98,
	habit: {type: "mesure", modele: "jnVieille", c1: "#26325e"}, jupe: "#26325e", jupeModele: "jnVieille", jupeLong: 1.0, pelerine: "#33437a", galon: "#aab6d6",
	extraTete: h(ChapeauPaille, {})};

// ---------------------------------------------------------------- l'homme de la nuit au bonnet de nuit
export const HOMME_NUIT: Tenue4 = {...tete("jnhomme", -0.0592), peau: "#e1b995", cheveux: "#4c3b30", cheveux2: "#6a5244", coiffure: "chauve", taille: 1.05,
	habit: {type: "mesure", modele: "jnPyjama", c1: "#4a5b82"}, extraTete: h(BonnetNuit, {bas: 0.22, cote: 1})};

// ---------------------------------------------------------------- figurants
const CHAUDS = ["#c8883a", "#b5532f", "#e4d4ae", "#8c5a38", "#d6a040", "#a8622e", "#c47a4a"];
const CHAUDS_BAS = ["#6a4a30", "#4a3a2c", "#7a5a38", "#5a4030"];
const FROIDS = ["#3d5a8a", "#5a6a86", "#2f4a6a", "#6a7a96", "#4a5878", "#7a8aa0", "#34506e"];
const FROIDS_BAS = ["#2a2f45", "#252c3c", "#323a50"];
const ECHARPES_JOUR = ["#a8482a", "#d6b060", "#7a3a2a"];
const ECHARPES_NUIT = ["#8a9ab8", "#5a6a8a", "#b8c2d4"];
const ECH_JOUR = ["#a8482a", "#d6b060", "#7a3a2a", "#c47a4a", "#8a5a38"];
const ECH_NUIT = ["#8a9ab8", "#5a6a8a", "#b8c2d4", "#7a7aa8", "#4a7a86", "#9a8ab8", "#c4ccdc"];
const CASQ_JOUR = ["#8c5a38", "#5a4a3a", "#a8622e", "#6a5a3a"], CASQ_NUIT = ["#3d4a6a", "#4a5878", "#2f3a58", "#5a6a86"];
const BONN_JOUR = [["#d6b060", "#c09a48"], ["#a8482a", "#8c3a20"], ["#e4d4ae", "#cdbf98"]], BONN_NUIT = [["#8a9ab8", "#72829f"], ["#7a7aa8", "#666696"], ["#c4ccdc", "#aab4c8"]];
const FIG = (graine: number, genre: "garcon" | "fille", modeles: [string, unknown][], ech: string[], casq: string[], bonn: string[][], s0: number): Tenue4 => {
	const b = figurant(graine, {maison: "village", genre}), r = alea(s0 + graine * 53), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const [id] = tire(modeles), x = r(), y = r();
	const extra: Partial<Tenue4> = {};
	if (x < 0.3) {extra.coiffure = "chauve"; extra.extraTete = h(Casquette, {c: tire(casq)});}
	else if (x < 0.5) {const [c1, c2] = tire(bonn); extra.coiffure = "chauve"; extra.extraTete = h(BonnetTricot, {c: c1, revers: c2, bas: 0.3, r: 0.68});}
	if (y < 0.55) extra.extraBuste = h(EcharpeFine, {c: tire(ech), cote: r() < 0.5 ? 1 : -1});
	return {...b, habit: {type: "mesure", modele: id, c1: "#888888"}, ...extra} as Tenue4;
};
/** Habitant du côté jour : manteaux, gilets, pulls et robes ocre, rouille, crème, vert olive ; casquette, bonnet ou nu-tête, écharpe fine ou non. Aucune pièce rapiécée. Même graine = même personnage. */
export const figurantJour = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => FIG(graine, o.genre ?? (graine % 2 ? "fille" : "garcon"), FIG_JOUR, ECH_JOUR, CASQ_JOUR, BONN_JOUR, 7001);
/** Habitant du côté nuit : mêmes coupes en bleus, gris, lavande, vert-de-gris ; écharpes variées. */
export const figurantNuitJN = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => FIG(graine, o.genre ?? (graine % 2 ? "garcon" : "fille"), FIG_NUIT, ECH_NUIT, CASQ_NUIT, BONN_NUIT, 7101);
/** Les deux mains adultes du gros plan 8a : un adulte du jour (manche chaude) et un adulte de la nuit (manche froide), bras tendus l'un vers l'autre. */
export const MAIN_JOUR: Tenue4 = {...figurantJour(4, {genre: "garcon"}), habit: {type: "mesure", modele: "jnFJ2", c1: "#b5532f"}};
export const MAIN_NUIT: Tenue4 = {...figurantNuitJN(6, {genre: "garcon"}), habit: {type: "mesure", modele: "jnFN2", c1: "#7a7aa8"}};

/** Fiche : personnages et variantes, dans l'ordre des gros plans (nom, tenue, expression). */
export const GROS_PLANS_JN: [string, Tenue4, string][] = [
	["GARCON · œil 151", GARCON, "neutre"], ["LILA · œil 152", LILA, "neutre"], ["BOULANGER · œil 153", BOULANGER, "triste"], ["BOULANGER_JEUNE · œil 153", BOULANGER_JEUNE, "neutre"],
	["VIEILLE · œil 154", VIEILLE, "neutre"], ["HOMME_NUIT · œil 155", HOMME_NUIT, "neutre"],
];
/** Expressions du garçon et de Lila (nom du plan → `Expr` t4). */
export const EXPR_GARCON: [string, string][] = [["pensif", "neutre"], ["surpris", "surpris"], ["sourire", "sourire"], ["rire", "rire"], ["émerveillé", "tendre"], ["triste", "triste"], ["choqué", "choque"]];
export const EXPR_LILA: [string, string][] = [["malice", "malice"], ["curieuse", "surpris"], ["émerveillée", "tendre"], ["déterminée", "determine"], ["yeux fermés", "fermes"]];
