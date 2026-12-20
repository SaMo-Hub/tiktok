import { useEffect, useState } from "react";
import type { Session } from "@shared/types";

/** Horloge qui avance toute seule (durées « 12 min » des sessions vivantes). */
export function useMaintenant(pasMs = 15_000): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setT(Date.now()), pasMs);
    return () => window.clearInterval(id);
  }, [pasMs]);
  return t;
}

const PHASES: Record<string, string> = {
  ecriture: "Écriture",
  fabrication: "Fabrication",
  relecture: "Relecture",
  titres: "Titres",
  episode: "Épisode",
};

function nomModele(m: string | null): string {
  if (!m) return "";
  return m.charAt(0).toUpperCase() + m.slice(1);
}

/** « Écriture · Opus » pour la production, « Session » pour une session interactive. */
export function libellePhase(s: Session): string {
  if (s.source === "interactive") return "Session";
  const p = s.phase ? PHASES[s.phase] : "Production";
  const m = nomModele(s.modele);
  return m ? `${p} · ${m}` : p;
}

/** Chaîne ou dossier de travail, sans chemin long. */
export function lieuSession(s: Session): string {
  if (s.chaine) return s.chaine;
  const d = s.dossier_travail?.replace(/\/+$/, "");
  if (!d || d === ".") return "Racine Tiktok";
  return d.split("/").slice(-1)[0] || "Tiktok";
}

/** Durée d'une session : depuis le début si elle tourne ou attend, sinon début → dernier événement. */
export function dureeSession(s: Session, maintenant: number): number {
  const debut = new Date(s.debut).getTime();
  const fin = s.vivante || s.attend_reponse ? maintenant : new Date(s.maj).getTime();
  return Math.max(0, (fin - debut) / 1000);
}

/** « 999+ » au-delà de 999. */
export function compteur(n: number): string {
  return n > 999 ? "999+" : String(n);
}

/** Aperçu d'une ligne : retire le balisage markdown (gras, code) pour l'afficher en texte simple. */
export function sansMarkdown(t: string): string {
  return t.replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
}
