// Registre des décors t4 (15/12/2026) : chaque lieu = composant (posé à son origine `O`) + réglage de lumière à étaler
// dans <Eclairage4 {...ecl} …/>. Les lieux embarquent leurs propres sources (bougies, torches, vitraux, lune…).
import React from "react";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {ECL_SALLE, GrandeSalle, SALLE2} from "./LieuSalle";
import {ARENE, Arene, ECL_ARENE} from "./LieuArene";
import {CHAUMIERE2, ChaumiereNuit, ECL_CHAUMIERE} from "./LieuChaumiere";
import {ECL_VILLAGE, VILLAGE, Village} from "./LieuVillage";
import {VIDE0, Vide} from "./Lieux4";
import {ECL_MUR, LieuMurEau, MUR} from "./LieuMurEau";
import {ECL_MONT, LieuMontagne, MONT} from "./LieuMontagne";
import {LIEUX_DV} from "./LieuxDeuxiemeVie";
import {LIEUX_DV2} from "./LieuxDV2";
import {LIEUX_LUTINS} from "./LieuxLutins";
import {LIEUX_CV} from "./LieuxCadeauVide";
import {LIEUX_BOULE} from "./LieuBoule";
import {LIEUX_PONT} from "./LieuPont";
import {LIEUX_CORDE} from "./LieuCorde";
import {LIEUX_LR} from "./LieuxLameRouge";
import {LIEUX_CB} from "./LieuxCostard";
import {COULOIR, Couloir, ECL_COULOIR} from "./ObjetsFoudre";
import {CACHOT, CachotF, ECL_CACHOT} from "./ObjetsFinale";
import {COUR, CourAcademie, ECL_COUR, ECL_TERRASSE, TERRASSE, TerrasseNuit} from "./LieuNuit";

export type PropsLieu = {t: number; exalte?: number};
/** Le vide de Lieux4 (déjà posé à VIDE0) ramené au repère local. */
const VideLieu: React.FC<PropsLieu> = ({t}) => <group position={[-VIDE0[0], -VIDE0[1], -VIDE0[2]]}><Vide t={t} /></group>;
const ECL_VIDE: Partial<Eclairage4Props> = {amb: "vide", soleil: {i: 0.8, ombre: 20}};
export type Lieu = {O: V3; Comp: React.FC<PropsLieu>; ecl: Partial<Eclairage4Props>};
export const LIEUX = {
	salle: {O: SALLE2.O, Comp: GrandeSalle, ecl: ECL_SALLE},
	arene: {O: ARENE.O, Comp: Arene, ecl: ECL_ARENE},
	chaumiere: {O: CHAUMIERE2.O, Comp: ChaumiereNuit, ecl: ECL_CHAUMIERE},
	terrasse: {O: TERRASSE.O, Comp: TerrasseNuit, ecl: ECL_TERRASSE},
	cour: {O: COUR.O, Comp: CourAcademie, ecl: ECL_COUR},
	village: {O: VILLAGE.O, Comp: Village, ecl: ECL_VILLAGE},
	vide: {O: VIDE0, Comp: VideLieu, ecl: ECL_VIDE},
	/** « Le mur d'eau » (v01, ville-absurde) : ville coupée en deux, côté sable / côté eau ; props en plus : nuit, heure, barrieres, lanterne */
	murEau: {O: MUR.O, Comp: LieuMurEau as React.FC<PropsLieu>, ecl: ECL_MUR.sable},
	/** « La montagne de cadeaux » (07, ville-absurde) : ville d'hiver et montagne de paquets ; props : zone (ville | tunnel | chambre | cuisine | four), coupe, passage, tremble, ouvert, k */
	montagne: {O: MONT.O, Comp: LieuMontagne as React.FC<PropsLieu>, ecl: ECL_MONT.jour},
	/** « La foudre » (a25, Anime Cube) : couloir de pierre sous l'arène (ObjetsFoudre.tsx) */
	couloir: {O: COULOIR.O, Comp: Couloir as React.FC<PropsLieu>, ecl: ECL_COULOIR},
	/** « La finale » (a26, Anime Cube) : cachot noir, porte de fer et escalier (ObjetsFinale.tsx) ; props `porte`, `lueur` */
	cachot: {O: CACHOT.O, Comp: CachotF as React.FC<PropsLieu>, ecl: ECL_CACHOT},
	/** « La deuxième vie » (a28, Anime Cube) : dvTrone, dvChambre, dvPlace (props couleur, k), dvMine, dvCaserne, dvEscalier (LieuxDeuxiemeVie.tsx) */
	...(LIEUX_DV as Record<keyof typeof LIEUX_DV, Lieu>),
	/** « La deuxième vie » partie 2 (a29) : dvMarais, dvCuisine, dvForet (LieuxDV2.tsx) */
	...(LIEUX_DV2 as Record<keyof typeof LIEUX_DV2, Lieu>),
	/** « Les lutins » (v03-v04, ville-absurde) : lutPlace (place sans la montagne, toise), lutAtelier, lutBureau, lutSalon (LieuxLutins.tsx) */
	...(LIEUX_LUTINS as Record<keyof typeof LIEUX_LUTINS, Lieu>),
	/** « Le cadeau vide » (a34-a36, Anime Cube) : cvPlace (props heure, suie, foule, porteLueur), cvRue (heure, suie), cvAtelier (porteOuverte, suiePorte, lettre) (LieuxCadeauVide.tsx) */
	...(LIEUX_CV as Record<keyof typeof LIEUX_CV, Lieu>),
	/** « La boule à neige » (v06-v08, ville-absurde) : boule (ville dans la boule à neige + salon géant ; props : voir LieuBoule.tsx) */
	...(LIEUX_BOULE as Record<keyof typeof LIEUX_BOULE, Lieu>),
	/** « Le pont d'une seule fois » (v08, ville-absurde) : pont (rivière hiver / été, l'étroit ; props : voir LieuPont.tsx) */
	...(LIEUX_PONT as Record<keyof typeof LIEUX_PONT, Lieu>),
	/** « La corde de lettres » (v09, ville-absurde) : corde (ville d'en haut sur les nuages, brouillard, ville d'en bas ; props : voir LieuCorde.tsx) */
	...(LIEUX_CORDE as Record<keyof typeof LIEUX_CORDE, Lieu>),
	/** « La lame rouge » (a43-a48, Anime Cube) : lrCour (props nuit, rouge, rougeP, grille), lrForge (dore, porte, trappe, aube, bougie, rouge…), lrChambre (rouge, lune), lrMaison (souvenir : rouge, lame, ouvert) (LieuxLameRouge.tsx) */
	...(LIEUX_LR as Record<keyof typeof LIEUX_LR, Lieu>),
	/** « Costard blanc » cb01 : cbCafe (props mallette, tasses), cbChambre (reflet, sac), cbFete (micro, gateau, fete), cbRue (porte, fenetres), cbLimo (ville) (LieuxCostard.tsx) */
	...(LIEUX_CB as Record<keyof typeof LIEUX_CB, Lieu>),
} satisfies Record<string, Lieu>;
export type NomLieu = keyof typeof LIEUX;
