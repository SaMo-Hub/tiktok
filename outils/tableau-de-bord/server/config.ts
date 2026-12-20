import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

export interface Prix {
  entree: number;
  sortie: number;
  cache_lecture: number;
  cache_ecriture: number;
}

export interface ConfigAtelier {
  episodes: string; // relatif à la racine Tiktok
  sorties: string;
  prefixes: { motif: string; chaine: string }[];
  sorties_manuelles: Record<string, string[]>;
}

export interface ConfigRegie {
  ateliers?: ConfigAtelier[];
  port: number;
  hote: string;
  ecouter_tailscale: boolean;
  hotes_autorises: string[];
  python: string;
  dossiers_sessions: string[];
  prefixe_projets: string;
  historique_jours: number;
  buffer_cache_s: number;
  disque_alerte_go: number;
  mediane_percee: number;
  prix_par_million: Record<string, Prix | string>;
  machines: { id: string; nom: string; local?: boolean }[];
}

export const DOSSIER_APPLI = resolve(dirname(import.meta.dirname ?? "."), ".");
export const RACINE = resolve(DOSSIER_APPLI, "..", "..");
export const DOSSIER_SERVEUR = import.meta.dirname as string;
export const MAISON = homedir();
export const JOURNAUX_PRODUCTION = join(MAISON, ".tiktok-production");
export const CACHE_REGIE = join(MAISON, "Library", "Caches", "regie");

const brut = JSON.parse(readFileSync(join(DOSSIER_APPLI, "config.json"), "utf8")) as ConfigRegie;

export const config: ConfigRegie = {
  ...brut,
  port: process.env.PORT ? Number(process.env.PORT) : brut.port,
  historique_jours: process.env.HISTORIQUE_JOURS ? Number(process.env.HISTORIQUE_JOURS) : brut.historique_jours,
};

export function prixDuModele(modele: string): Prix | null {
  const p = config.prix_par_million[modele];
  return p && typeof p === "object" ? p : null;
}
