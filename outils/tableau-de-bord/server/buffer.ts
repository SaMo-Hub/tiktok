import { appelerRegie } from "./pont.ts";
import { config } from "./config.ts";

export interface PostBuffer {
  id: string;
  statut: string | null; // scheduled / sending / sent / error…
  mode: "rappel" | "automatique" | null;
  rappel_statut?: string | null;
  prevue: string | null;
  envoye_le: string | null;
  lien: string | null;
  texte: string | null;
  erreur: string | null;
  episode: string | null;
}

export interface ChaineBuffer {
  compte?: string;
  compte_tiktok?: string | null;
  erreur?: string;
  channel?: { id: string; nom: string | null; avatar: string | null; service: string | null };
  posts?: PostBuffer[];
  creneaux_libres?: string[];
  en_attente?: number;
  places?: number;
  limite?: number;
  pause_jusqu_au?: string | null;
  rappel?: boolean;
}

export interface EtatBuffer {
  ok: boolean;
  erreur: string | null;
  lu_le: string | null;
  chaines: Record<string, ChaineBuffer>;
  erreurs: Record<string, string>;
}

let cache: EtatBuffer | null = null;
let luLe = 0;
let enCours: Promise<void> | null = null;
let derniereErreur: string | null = null;
let perime = false;

function rafraichir(): Promise<void> {
  if (enCours) return enCours;
  enCours = (async () => {
    const r = await appelerRegie("etat", [], 120_000);
    if (r.ok) {
      cache = {
        ok: true,
        erreur: null,
        lu_le: typeof r.lu_le === "string" ? r.lu_le : new Date().toISOString(),
        chaines: (r.chaines ?? {}) as Record<string, ChaineBuffer>,
        erreurs: (r.erreurs ?? {}) as Record<string, string>,
      };
      derniereErreur = null;
      luLe = Date.now();
      perime = false;
    } else {
      derniereErreur = r.erreur ?? "Buffer injoignable";
      luLe = Date.now() - (config.buffer_cache_s - 15) * 1000; // on réessaiera dans 15 s
    }
  })().finally(() => {
    enCours = null;
  });
  return enCours;
}

/** Stale-while-revalidate : renvoie l'ancien état et relance en fond. Au tout premier appel, attend (25 s au plus). */
export async function etatBuffer(): Promise<EtatBuffer> {
  const age = Date.now() - luLe;
  if (!cache) {
    const p = rafraichir();
    await Promise.race([p, new Promise((r) => setTimeout(r, 25_000))]);
  } else if (age > config.buffer_cache_s * 1000) {
    void rafraichir();
  }
  if (cache && perime && enCours) await Promise.race([enCours, new Promise((r) => setTimeout(r, 25_000))]);
  if (cache) {
    if (derniereErreur) return { ...cache, ok: false, erreur: derniereErreur };
    return cache;
  }
  return { ok: false, erreur: derniereErreur ?? "Buffer : lecture en cours…", lu_le: null, chaines: {}, erreurs: {} };
}

export function invaliderBuffer(): void {
  luLe = 0;
  perime = true;
  void rafraichir();
}

export function demarrerBuffer(): void {
  void rafraichir();
}
