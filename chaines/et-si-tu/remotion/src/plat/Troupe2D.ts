// Troupe récurrente dans le style retenu (plat/Heros.tsx : gros yeux à pupille noire, trait noir de 5, ombre dure).
// `s` = taille relative au héros. Réglages communs à passer à chaque personnage : {...STYLE}.
// Refaite le 15/12/2026 : chacun a sa silhouette (carrure, coiffure, coupe du haut, accessoire), plus de sweat pour tout le monde.
import {Tenue} from "./Heros";

export const PEAU = "#ffe0c2";
export const STYLE = {formeYeux: 1, joues: "", ombreDure: true, peau: PEAU} as const;
export type Membre2D = Tenue & {s: number};
/** Toi : 15 ans, sweat orange à capuche, épi. */
export const TOI2: Membre2D = {s: 1, haut: "#ff8a1f", bas: "#31406e", chaussures: "#f4f1ea", cheveux: "#8a4f2a", coiffure: "epi", capuche: true, cordons: "#fff3d6"};
/** Lina : 9 ans, couettes, tee-shirt turquoise à pastille, « manageuse ». */
export const LINA2: Membre2D = {s: 0.74, haut: "#2fb7a6", hautType: "tee", logo: "#ffd84a", bas: "#6a4aa8", chaussures: "#ffd84a", cheveux: "#2a2238", coiffure: "couettes", peau: PEAU};
/** Enzo : le costaud, crâne rasé, tee-shirt rouge à bande. */
export const ENZO2: Membre2D = {s: 1.16, carrure: 1.26, haut: "#e8343a", hautType: "tee", bande: "#ffffff", bas: "#23262e", chaussures: "#f4f1ea", cheveux: "#1d1a22", coiffure: "brosse", capuche: false};
/** Papy René : couronne de cheveux blancs, lunettes rondes, moustache, gilet vert (il a toujours froid). */
export const PAPY2: Membre2D = {s: 0.94, haut: "#4f8f4a", hautType: "gilet", dessous: "#f2e6c8", bas: "#7a6248", chaussures: "#5a3a26", cheveux: "#eceef4", coiffure: "couronne", lunettes: "#3a3d48", moustache: "#eceef4", peau: "#f6d6bc", capuche: false};
/** Maman : cheveux longs châtains, chemisier rose. */
export const MAMAN2: Membre2D = {s: 1.04, haut: "#e2568f", hautType: "chemise", bas: "#2f3a5e", chaussures: "#f4f1ea", cheveux: "#7a4426", coiffure: "long", capuche: false};
/** Papa : mèche brune, moustache, chemise bleue. */
export const PAPA2: Membre2D = {s: 1.1, carrure: 1.08, haut: "#3f7fe0", hautType: "chemise", bas: "#4a4038", chaussures: "#2a2a30", cheveux: "#3a2a1e", coiffure: "meche", moustache: "#3a2a1e", capuche: false};
/** Le chauffeur du car : casquette, moustache, chemise bleu ciel. */
export const CHAUFFEUR2: Membre2D = {s: 1.08, carrure: 1.14, haut: "#8fc4f2", hautType: "chemise", bas: "#30323a", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "ras", moustache: "#3a2a1e", casquette: "#1f3fb0", capuche: false};
/** L'agent immobilier : costume sombre, cravate rouge, brosse blonde. */
export const AGENT2: Membre2D = {s: 1.06, haut: "#2f3a5e", hautType: "veste", cravate: "#e8343a", bas: "#2f3a5e", chaussures: "#1d1a22", cheveux: "#e8b84a", coiffure: "brosse", capuche: false};
/** Madame Pichon : chignon gris, lunettes, gilet mauve. */
export const PICHON2: Membre2D = {s: 0.9, haut: "#a06cc8", hautType: "gilet", dessous: "#fbf7ee", bas: "#5a5a6e", chaussures: "#6b4a32", cheveux: "#c9ccd6", coiffure: "chignon", lunettes: "#b8443a", peau: "#f6d6bc", capuche: false};
/** Le forain : costaud, veste rayée de fête, moustache. */
export const FORAIN2: Membre2D = {s: 1.14, carrure: 1.22, haut: "#e8343a", hautType: "veste", dessous: "#ffd84a", bas: "#23262e", chaussures: "#2b2b33", cheveux: "#1d1a22", coiffure: "meche", moustache: "#1d1a22", capuche: false};
/** Le maire : costume gris, cravate bleue, couronne de cheveux. */
export const MAIRE2: Membre2D = {s: 1.02, carrure: 1.12, haut: "#6b7280", hautType: "veste", cravate: "#3f6fd0", bas: "#6b7280", chaussures: "#1d1a22", cheveux: "#8a8f9a", coiffure: "couronne", lunettes: "#1d1a22", capuche: false};
/** La prof : carré roux, chemisier vert. */
export const PROF2: Membre2D = {s: 1.02, haut: "#3f9f6a", hautType: "chemise", bas: "#3a3d48", chaussures: "#2b2b33", cheveux: "#c8553d", coiffure: "carre", lunettes: "#1d1a22", capuche: false};
/** Le moniteur de ski : bonnet (casquette rouge), doudoune bleue. */
export const MONITEUR2: Membre2D = {s: 1.1, carrure: 1.16, haut: "#22b0e0", bas: "#23262e", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "ras", casquette: "#e8343a", capuche: true, cordons: "#ffffff"};
