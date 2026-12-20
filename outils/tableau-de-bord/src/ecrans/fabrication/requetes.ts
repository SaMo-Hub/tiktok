import { queryOptions, useQuery } from "@tanstack/react-query";
import type { FicheAtelier } from "@shared/types";
import { obtenir } from "../../lib/api";
import { cles } from "../../lib/requetes";

/** Fiche d'un épisode d'atelier. Se met à jour toutes les 20 s tant que l'écran est visible (pas en arrière-plan). */
export const optionsFicheAtelier = (code: string) =>
  queryOptions({
    queryKey: [...cles.fabrication, "fiche", code] as const,
    queryFn: ({ signal }) => obtenir<FicheAtelier>(`/api/fabrication/${encodeURIComponent(code)}`, signal),
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
    enabled: Boolean(code),
  });

export const useFicheAtelier = (code: string) => useQuery(optionsFicheAtelier(code));

/** Texte d'un document de fabrication, lu à l'ouverture seulement. */
export const useTexteFichier = (url: string, modifie: string, actif: boolean) =>
  useQuery({
    queryKey: [...cles.fabrication, "texte", url, modifie] as const,
    queryFn: async ({ signal }) => {
      const r = await fetch(url, { signal });
      if (!r.ok) throw new Error("Impossible de lire ce document.");
      return r.text();
    },
    enabled: actif,
    staleTime: 60_000,
  });
