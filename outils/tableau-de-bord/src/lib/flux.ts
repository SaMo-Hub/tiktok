import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { EtatAtelier } from "@shared/types";
import { cles } from "./requetes";

type Gestionnaires = Record<string, (donnees: unknown) => void>;

const DELAI_MIN_MS = 1000;
const DELAI_MAX_MS = 30_000;

/**
 * Flux SSE avec reconnexion à délai croissant (1 s, 2 s, 4 s… 30 s).
 * Coupé quand l'onglet est caché (économie de batterie et de connexions), repris au retour.
 * Les gestionnaires reçoivent le JSON déjà décodé (ou le texte brut s'il n'est pas du JSON).
 */
export function useFlux(url: string | null, gestionnaires: Gestionnaires): void {
  const derniers = useRef(gestionnaires);
  useEffect(() => {
    derniers.current = gestionnaires;
  });

  useEffect(() => {
    if (!url) return;
    let source: EventSource | null = null;
    let minuteur: number | undefined;
    let tentative = 0;
    let arrete = false;

    const fermer = () => {
      window.clearTimeout(minuteur);
      source?.close();
      source = null;
    };

    const ouvrir = () => {
      if (arrete || document.hidden || source) return;
      const es = new EventSource(url);
      source = es;
      es.onopen = () => {
        tentative = 0;
      };
      es.onerror = () => {
        // EventSource se reconnecte seul, mais sans délai croissant : on reprend la main.
        fermer();
        if (arrete || document.hidden) return;
        const delai = Math.min(DELAI_MAX_MS, DELAI_MIN_MS * 2 ** tentative);
        tentative += 1;
        minuteur = window.setTimeout(ouvrir, delai);
      };
      for (const nom of Object.keys(derniers.current)) {
        es.addEventListener(nom, (e) => {
          const brut = (e as MessageEvent<string>).data;
          let valeur: unknown = brut;
          try {
            valeur = JSON.parse(brut);
          } catch {
            /* texte brut */
          }
          derniers.current[nom]?.(valeur);
        });
      }
    };

    const visibilite = () => {
      if (document.hidden) fermer();
      else {
        tentative = 0;
        ouvrir();
      }
    };

    document.addEventListener("visibilitychange", visibilite);
    ouvrir();
    return () => {
      arrete = true;
      document.removeEventListener("visibilitychange", visibilite);
      fermer();
    };
  }, [url]);
}

/** Pousse chaque `event: atelier` du flux dans le cache de /api/atelier. */
export function useFluxAtelier(): void {
  const client = useQueryClient();
  useFlux("/api/atelier/flux", {
    atelier: (donnees) => client.setQueryData<EtatAtelier>(cles.atelier, donnees as EtatAtelier),
  });
}
