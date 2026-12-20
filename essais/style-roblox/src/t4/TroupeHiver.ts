// Troupe en tenue d'hiver pour « La montagne de cadeaux » (ville-absurde, 17/12/2026) : VARIANTES des personnages validés de
// `TroupeVille.ts` (Léo, papi, le maire), qui restent intacts. Même tête, mêmes yeux, mêmes moustaches et barbe ; seuls l'habit et
// les couvre-chefs changent. Figurants d'hiver : `figurantHiver(graine)` (manteau de couleur, bonnet ou non, écharpe).
import React from "react";
import {Tenue4} from "./Perso4";
import {figurant} from "./Troupe4";
import {alea} from "./Tex4";
import {LEO, MAIRE, PAPI} from "./TroupeVille";
import {Barbe, Cartable, EcharpeMaire, MoustacheGuidon} from "./AccessoiresVille";
import {Bonnet, CasqueDore, LampeFrontale} from "./AccessoiresHiver";
import {MANTEAUX_FIG} from "./TenuesHiver";

const h = React.createElement;

/** Léo en hiver (coupe courte sous le bonnet : ses mèches hautes le traversaient) : duffle-coat bleu canard à bûchettes, son écharpe rouge, bonnet moutarde à pompon, bottes. */
export const LEO_HIVER: Tenue4 = {...LEO, coiffure: "court", habit: {type: "mesure", modele: "leoManteau", c1: "#2f5470"}, echarpe: "#c4302a",
	extraTete: h(Bonnet, {c: "#d9a032", pompon: "#f4efe4", r: 0.74}), extraBuste: h(Cartable, {c: "#7a4826"})};
/** Papi en hiver : long manteau de loden (jupe 3D jusqu'aux mollets), bonnet gris-bleu sans pompon et lampe frontale ;
 *  `lampe` 0…1 = allumée, `lumiere` = intensité du projecteur (tunnel : ~60). */
export const papiHiver = (lampe = 0, lumiere = 0): Tenue4 => ({...PAPI, habit: {type: "mesure", modele: "papiManteau", c1: "#4b5a3c"}, jupe: "#4b5a3c", jupeModele: "papiManteau", jupeLong: 0.82,
	extraTete: h(React.Fragment, null, h(Bonnet, {c: "#5a6a82", pompon: null}), h(LampeFrontale, {on: lampe, lumiere}), h(Barbe, {c: "#f4f1ea"}))});
export const PAPI_HIVER = papiHiver();
/** Le maire en hiver : pardessus prune à col de fourrure, écharpe tricolore, melon et moustache. */
export const MAIRE_HIVER: Tenue4 = {...MAIRE, habit: {type: "mesure", modele: "maireManteau", c1: "#2c2433"}, extraBuste: h(EcharpeMaire)};
/** Le maire sur sa pelleteuse : casque de chantier doré à la place du melon. */
export const MAIRE_CASQUE: Tenue4 = {...MAIRE_HIVER, extraTete: h(React.Fragment, null, h(CasqueDore), h(MoustacheGuidon, {c: "#3e2c22"}))};
export const MAIRE_MELON = MAIRE_HIVER; // (alias lisible dans les plans du tunnel)

const BONNETS = ["#c8302a", "#f0ece2", "#2a4a7a", "#d9a032", "#3a6a4a", "#8a3a6a", "#e86a3a"];
const ECHARPES = ["#c8302a", "#f0ece2", "#2a4a7a", "#d9a032", "#3a6a4a", "#5a5a64"];
/** Figurant d'hiver (habitants de la ville) : manteau de laine d'une des 8 couleurs, écharpe, bonnet 2 fois sur 3. Même graine = même personnage. */
export const figurantHiver = (graine: number, o: {genre?: "garcon" | "fille"; bonnet?: boolean} = {}): Tenue4 => {
	const base = figurant(graine + 900, {maison: "village", genre: o.genre});
	const r = alea(4241 + graine * 53), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const k = Math.floor(r() * MANTEAUX_FIG.length), bonnet = o.bonnet ?? r() < 0.67;
	return {...base, habit: {type: "mesure", modele: "manteauFig" + k, c1: MANTEAUX_FIG[k]}, echarpe: r() < 0.75 ? tire(ECHARPES) : undefined,
		...(bonnet ? {extraTete: h(Bonnet, {c: tire(BONNETS), r: 0.76, pompon: r() < 0.6 ? tire(["#f4efe4", "#c8302a", "#2a4a7a"]) : null})} : {})} as Tenue4;
};

/** Fiche d'hiver : dans l'ordre de la planche. */
export const TROUPE_HIVER: [string, string, Tenue4][] = [
	["Léo", "duffle-coat, bonnet", LEO_HIVER], ["Papi", "loden, bonnet, lampe", papiHiver(1, 0)], ["Le maire", "pardessus, melon", MAIRE_HIVER],
	["Le maire", "casque doré", MAIRE_CASQUE], ["Habitant", "figurantHiver(3)", figurantHiver(3)], ["Habitante", "figurantHiver(8)", figurantHiver(8, {genre: "fille"})],
];
