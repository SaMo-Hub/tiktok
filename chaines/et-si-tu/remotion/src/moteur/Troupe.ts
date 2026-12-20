// Troupe récurrente de la chaîne « Et si tu… » : les mêmes personnages d'une vidéo à l'autre.
import {Tenue} from "./Perso";

const TETE = "#ffffff";
/** Toi : le héros, toujours en sweat orange. */
export const TOI: Tenue = {tete: TETE, haut: "#ff6a00", hautType: "sweat", bas: "#1f3fb0", chaussures: "#ff2d2d", cheveux: "#231a3d", coiffure: "epi"};
/** Lina, ta petite sœur de 7 ans : couettes, carnet d'expériences. */
export const LINA: Tenue = {tete: TETE, haut: "#00c46a", hautType: "tee", bas: "#ffcc00", chaussures: "#7a2cff", cheveux: "#b5521a", coiffure: "couettes", taille: 0.66, joues: true};
/** Enzo, le costaud du collège, qui t'appelle « la crevette ». */
export const ENZO: Tenue = {tete: TETE, haut: "#7a2cff", hautType: "tee", bas: "#30323a", chaussures: "#ffffff", cheveux: "#ffd000", coiffure: "brosse", taille: 1.12, carrure: 1.22, bande: "#ffffff"};
/** Papy René : il a toujours froid. */
export const PAPY: Tenue = {tete: TETE, haut: "#0f9d58", hautType: "gilet", bas: "#a8703a", chaussures: "#5a3a26", cheveux: "#c9ccd6", coiffure: "couronne", taille: 0.95, lunettes: true, moustache: "#c9ccd6"};
export const MAMAN: Tenue = {tete: TETE, haut: "#ff2f6d", hautType: "chemise", bas: "#2a45d0", chaussures: "#2b2b33", cheveux: "#5a2e1a", coiffure: "chignon", taille: 1.02};
export const PAPA: Tenue = {tete: TETE, haut: "#1e90ff", hautType: "chemise", bas: "#4a4038", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "meche", taille: 1.06, moustache: "#3a2a1e"};
