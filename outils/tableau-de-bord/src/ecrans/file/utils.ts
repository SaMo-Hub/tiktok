import type { Chaine, Creneau, EtatFile, Episode, StatutCarte } from "@shared/types";
import { cleJour } from "../../lib/format";
import { dansLeFutur } from "./horaire";

/** Un compte TikTok = une ou plusieurs chaînes (séries) qui publient dessus. */
export interface CompteFile {
  pseudo: string;
  avatar: string | null;
  actif: boolean;
  enAttente: number;
  limite: number;
  chaines: Chaine[];
  enPause: boolean;
  pauseJusquAu: string | null;
}

export function comptesDe(chaines: Chaine[]): CompteFile[] {
  const par = new Map<string, CompteFile>();
  for (const c of chaines) {
    if (!c.compte_tiktok) continue;
    const ex = par.get(c.compte_tiktok);
    if (!ex) {
      par.set(c.compte_tiktok, {
        pseudo: c.compte_tiktok,
        avatar: c.avatar,
        actif: c.active,
        enAttente: c.publication.en_attente,
        limite: c.publication.limite,
        chaines: [c],
        enPause: c.active && c.publication.en_pause,
        pauseJusquAu: c.active ? c.publication.pause_jusqu_au : null,
      });
      continue;
    }
    ex.chaines.push(c);
    ex.avatar ??= c.avatar;
    ex.actif ||= c.active;
    ex.enAttente += c.publication.en_attente;
    ex.limite = Math.max(ex.limite, c.publication.limite);
    if (c.active && c.publication.en_pause) {
      ex.enPause = true;
      ex.pauseJusquAu ??= c.publication.pause_jusqu_au;
    }
  }
  return [...par.values()];
}

export function compteDeChaine(file: EtatFile | undefined, nom: string): string | null {
  return file?.chaines.find((c) => c.nom === nom)?.compte_tiktok ?? null;
}

export function libelleChaine(file: EtatFile | undefined, nom: string): string {
  return file?.chaines.find((c) => c.nom === nom)?.libelle ?? nom;
}

/** Statut d'un épisode, quand on n'a pas le créneau sous la main. */
export function statutEpisode(e: Episode): StatutCarte | null {
  const p = e.publication;
  if (!p) return null;
  const s = p.statut.toLowerCase();
  if (s.includes("publi")) return "publiee";
  if (s.includes("erreur") || p.erreur) return "erreur";
  if (s.includes("envoi")) return "envoi";
  if (s.includes("programm")) return e.rappel ? "rappel" : "programmee";
  return null;
}

export function toutesLesCreneaux(file: EtatFile | undefined): Creneau[] {
  return file?.jours.flatMap((j) => j.creneaux) ?? [];
}

export function creneauDeEpisode(file: EtatFile | undefined, e: Episode): Creneau | null {
  return toutesLesCreneaux(file).find((c) => c.episode?.chaine === e.chaine && c.episode.dossier === e.dossier) ?? null;
}

/** Créneaux libres à venir d'une chaîne. */
export function creneauxLibres(file: EtatFile | undefined, chaine: string): Creneau[] {
  return toutesLesCreneaux(file).filter((c) => c.type === "libre" && c.chaine === chaine && dansLeFutur(c.heure));
}

/** Statuts sur lesquels les actions Buffer (heure, mode, retrait) ont un sens. */
export function estProgramme(s: StatutCarte | null): boolean {
  return s === "programmee" || s === "rappel" || s === "rappel_passe";
}

export const MESSAGE_A_LA_MAIN = "Programmé à la main dans Buffer : l'heure et le mode se changent là-bas.";

export function abreger(texte: string, max: number): string {
  const t = texte.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Nombre de posts programmés (pas encore publiés) des chaînes données, jusqu'à un jour inclus. */
export function postsAvant(file: EtatFile | undefined, chaines: string[], jusquAu: string): number {
  return toutesLesCreneaux(file).filter(
    (c) => c.type === "occupe" && chaines.includes(c.chaine) && estProgramme(c.statut) && cleJour(c.heure) <= jusquAu,
  ).length;
}

export const LIEN_BUFFER = "https://publish.buffer.com/";
