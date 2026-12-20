import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Alerte, ResumeChaine } from "@shared/types";
import { aller, useHashChemin, useHashRecherche } from "./hash";
import { optionsChaines, useAtelier, useFile } from "./requetes";

/** Valeurs spéciales du sélecteur : toutes les chaînes, ou les sessions lancées à la racine Tiktok. */
export const TOUTES = "toutes";
export const GENERAL = "tiktok";

const CLE_STOCKAGE = "regie.chaine";

// ---------- mémoire du choix (localStorage, jamais bloquant) ----------

function lireStockage(): string | null {
  try {
    return window.localStorage.getItem(CLE_STOCKAGE);
  } catch {
    return null;
  }
}
let stocke = lireStockage();
const abonnes = new Set<() => void>();
function ecrireStockage(v: string) {
  if (v === stocke) return;
  stocke = v;
  try {
    window.localStorage.setItem(CLE_STOCKAGE, v);
  } catch {
    /* stockage indisponible : le choix reste dans l'URL */
  }
  abonnes.forEach((f) => f());
}
const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};

// ---------- liste des chaînes ----------

export interface Chaines {
  /** Chaînes actives puis archivées, sans « tiktok ». */
  chaines: ResumeChaine[];
  actives: ResumeChaine[];
  archivees: ResumeChaine[];
  general: ResumeChaine;
  /** false tant que ni le serveur ni la file n'ont répondu. */
  pret: boolean;
}

const GENERAL_PAR_DEFAUT: ResumeChaine = {
  nom: GENERAL,
  libelle: "Tiktok général",
  compte_tiktok: null,
  avatar: null,
  active: true,
  en_fabrication: 0,
  pretes: 0,
  programmees: 0,
  sessions_vivantes: 0,
  alertes: 0,
};

/**
 * Chaînes pour le sélecteur : `/api/chaines` ; si le serveur ne l'a pas encore, on les déduit de la file
 * (mêmes noms et comptes, compteurs de fabrication à zéro) pour que l'interface reste utilisable.
 */
export function useChaines(): Chaines {
  const q = useQuery(optionsChaines);
  const file = useFile().data;
  const atelier = useAtelier().data;
  return useMemo(() => {
    let liste: ResumeChaine[] = [];
    let general = GENERAL_PAR_DEFAUT;
    let pret = false;
    if (Array.isArray(q.data)) {
      pret = true;
      liste = q.data.filter((c) => c.nom !== GENERAL);
      general = q.data.find((c) => c.nom === GENERAL) ?? GENERAL_PAR_DEFAUT;
    } else if (file) {
      pret = true;
      const vivantes = new Map<string, number>();
      for (const s of atelier?.en_cours ?? []) if (s.vivante && s.chaine) vivantes.set(s.chaine, (vivantes.get(s.chaine) ?? 0) + 1);
      liste = file.chaines.map((c) => ({
        nom: c.nom,
        libelle: c.libelle,
        compte_tiktok: c.compte_tiktok,
        avatar: c.avatar,
        active: c.active,
        en_fabrication: 0,
        pretes: file.prets.filter((e) => e.chaine === c.nom).length,
        programmees: file.jours.reduce((n, j) => n + j.creneaux.filter((x) => x.chaine === c.nom && x.type === "occupe" && x.statut !== "publiee" && x.statut !== "erreur").length, 0),
        sessions_vivantes: vivantes.get(c.nom) ?? 0,
        alertes: 0,
      }));
      general = { ...GENERAL_PAR_DEFAUT, sessions_vivantes: (atelier?.en_cours ?? []).filter((s) => s.vivante && !s.chaine).length };
    }
    return { chaines: liste, actives: liste.filter((c) => c.active), archivees: liste.filter((c) => !c.active), general, pret };
  }, [q.data, file, atelier]);
}

// ---------- chaîne courante ----------

function versValeur(brut: string | null): string | null {
  if (brut === null) return null;
  return brut === "" ? TOUTES : brut;
}

export interface ChaineCourante {
  /** Nom de la chaîne, `TOUTES` ou `GENERAL`. */
  courante: string;
  toutes: boolean;
  general: boolean;
  /** La chaîne choisie (ou « Tiktok général » pour `GENERAL`), null pour « Toutes ». */
  resume: ResumeChaine | null;
  /** Nom d'une vraie chaîne, sinon null (« Toutes » et « Tiktok général »). */
  chaine: string | null;
  /** Ajoute `?c=<chaîne>` à une route de l'appli (les onglets la gardent en changeant de page). */
  href: (route: string) => string;
  choisir: (valeur: string) => void;
  chaines: Chaines;
}

/** Chaîne courante : `?c=` dans l'URL, sinon dernier choix mémorisé, sinon la première chaîne active. */
export function useChaineCourante(): ChaineCourante {
  const chaines = useChaines();
  const recherche = useHashRecherche();
  const [chemin] = useHashChemin();
  const memoire = useSyncExternalStore(abonner, () => stocke, () => null);
  const url = versValeur(new URLSearchParams(recherche).get("c"));

  const valide = (v: string | null) => v !== null && (v === TOUTES || v === GENERAL || !chaines.pret || chaines.chaines.some((c) => c.nom === v)) ? v : null;
  const courante = valide(url) ?? valide(memoire) ?? chaines.actives[0]?.nom ?? TOUTES;

  useEffect(() => {
    if (url !== null && valide(url)) ecrireStockage(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, chaines.pret]);

  const href = useCallback((route: string) => `${route}${route.includes("?") ? "&" : "?"}c=${encodeURIComponent(courante)}`, [courante]);

  const choisir = useCallback(
    (valeur: string) => {
      ecrireStockage(valeur);
      const params = new URLSearchParams(recherche);
      params.set("c", valeur);
      // une fiche de compte n'a de sens que pour sa chaîne : on revient à la racine de l'onglet
      const racine = chemin.startsWith("/stats/") ? "/stats" : chemin;
      aller(`${racine}?${params.toString()}`, { replace: true });
    },
    [chemin, recherche],
  );

  const resume = courante === TOUTES ? null : courante === GENERAL ? chaines.general : (chaines.chaines.find((c) => c.nom === courante) ?? null);
  return { courante, toutes: courante === TOUTES, general: courante === GENERAL, resume, chaine: courante === TOUTES || courante === GENERAL ? null : courante, href, choisir, chaines };
}

// ---------- alertes ----------

/** Chaîne d'une alerte : champ `chaine` si le serveur le donne, sinon lien vers une vidéo ou identifiant. Null = alerte globale (Mac, Buffer). */
export function chaineDeAlerte(a: Alerte, noms: string[]): string | null {
  const direct = (a as Alerte & { chaine?: string | null }).chaine;
  if (typeof direct === "string") return direct;
  const lien = a.lien?.match(/^\/video\/([^/]+)\//);
  if (lien) return decodeURIComponent(lien[1]);
  const compte = a.lien?.match(/[?&]compte=([^&]+)/);
  if (compte && noms.includes(decodeURIComponent(compte[1]))) return decodeURIComponent(compte[1]);
  // plus long d'abord : « ville » ne doit pas voler « ville-absurde »
  for (const n of [...noms].sort((x, y) => y.length - x.length)) if (a.id.endsWith(`-${n}`) || a.id.includes(`-${n}-`)) return n;
  return null;
}
