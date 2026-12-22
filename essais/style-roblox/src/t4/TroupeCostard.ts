// Distribution de « Costard blanc » épisode 1 (cb01, 21/12/2026) : Dorian (costume blanc validé), Romy en robe de fête, Inès chic et
// snob, figurants lycéens de fête. Même corps Perso4, mêmes visages-images (`TroupeToro.ts` : « toro » = Dorian, « mia » = Romy,
// « jade » = Inès dans le code ; ces noms ne s'affichent jamais) ; seules les tenues changent (`TenuesCostard.ts`, tout peint).
// Lycéens (~16 ans) : tailles 0,92-1 ; figurants aux peaux variées (règle des figurants), têtes t4 de figurants.
import React from "react";
import {Tenue4} from "./Perso4";
import {JADE, MIA, PersoToro, TORO, exprToro} from "./TroupeToro";
import {PEAUX_FIGURANTS, TETES_FIGURANTS, figurant} from "./Troupe4";
import {STYLES_FIG_CB} from "./TenuesCostard";
import {BraceletPerles} from "./AccessoiresDuo";
import {alea} from "./Tex4";

/** Dorian : le costume blanc croisé validé (`toro`), inchangé. */
export const DORIAN: Tenue4 = TORO;
/** Romy en robe de fête rose poudré (`romyFete`), bracelet de perles roses et blanches au poignet gauche (3D, au-dessus de la main). */
export const ROMY: Tenue4 = {...MIA, habit: {type: "mesure", modele: "romyFete", c1: "#f2c4cf"}, extraMainG: React.createElement(BraceletPerles, {y: 0.42})};
/** Inès en robe-blazer de velours bordeaux (`inesChic`), bijoux dorés peints (chaîne à médaille, boutons, bracelet, boucle). */
export const INES: Tenue4 = {...JADE, habit: {type: "mesure", modele: "inesChic", c1: "#5a1424"}};

export type QuiCB = "dorian" | "romy" | "ines";
const CODE: Record<QuiCB, PersoToro> = {dorian: "toro", romy: "mia", ines: "jade"};
const BASE: Record<QuiCB, Tenue4> = {dorian: DORIAN, romy: ROMY, ines: INES};
/** Expressions disponibles (une image par expression) : Dorian neutre, sourire, sourire_leger, sourire_coin, moue, agace, cri, clin ;
 *  Romy neutre, sourire, clin, choc, colere, triste, pleurs, fermes ; Inès sourire, rire, moue, suppliant. */
export const cb = (qui: QuiCB, expr?: string): Tenue4 => expr ? exprToro(BASE[qui], CODE[qui], expr) : BASE[qui];

/** Figurant lycéen de fête, reproductible par sa graine : tête, peau et coupe tirées comme `figurant()` (village), tenue de soirée
 *  simple tirée dans `STYLES_FIG_CB` selon le genre, taille 0,92-1,0. `genre` force le genre, `style` le style (nom de `STYLES_FIG_CB`).
 *  Expression conseillée à la fête : `sourire` (le neutre des têtes de figurants a les paupières mi-closes, l’air hostile). */
const TETES_OK = TETES_FIGURANTS.filter(([n]) => !/tete-fig[124]-/.test(n));
export const figurantFete = (graine: number, o: {genre?: "garcon" | "fille"; style?: string} = {}): Tenue4 => {
	const r = alea(5101 + graine * 7919);
	const genre = o.genre ?? STYLES_FIG_CB.find((q) => q.nom === o.style)?.genre ?? (r() < 0.5 ? "fille" : "garcon");
	const base = figurant(graine + 300, {maison: "village", genre});
	const styles = STYLES_FIG_CB.filter((s) => s.genre === genre), tire = styles[Math.floor(r() * styles.length) % styles.length], s = STYLES_FIG_CB.find((q) => q.nom === o.style) ?? tire;
	// peaux : la suite du figurant de village est gardée, mais on assure toute la gamme (une sur trois retirée à part)
	const peau = r() < 0.34 ? PEAUX_FIGURANTS[Math.floor(r() * PEAUX_FIGURANTS.length)] : base.peau;
	// têtes aux iris rouges ou rose vif (fig1, fig2, fig4 : « démon ») remplacées par une tête aux yeux bruns, gris ou lavande
	const [img, dy] = TETES_OK[Math.floor(r() * TETES_OK.length)];
	const tete = /tete-fig[124]-/.test(base.visageImage ?? "") ? {visageImage: img, visageYeuxY: dy} : {};
	return {...base, ...tete, peau, habit: {type: "mesure", modele: `cbfig-${s.nom}`, c1: s.c1}, taille: 0.92 + r() * 0.08};
};
