import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Action } from "@shared/types";
import { lancerAction, messageErreur } from "../../lib/api";
import { cles } from "../../lib/requetes";

interface Options {
  /** Verbe au présent pendant l'attente : « Programmation… ». */
  enCours: string;
  /** Même verbe au passé une fois fini : « Programmé à 17:00 ». */
  fait: string;
  /** Pas de toast d'attente (le bouton de la feuille affiche déjà son spinner). */
  sansAttente?: boolean;
}

/**
 * Lance une action Buffer (ou la pause) avec les toasts du cahier des charges, puis rafraîchit la file,
 * « Aujourd'hui » et la fiche de l'épisode. Renvoie true si l'action a réussi.
 */
export function useExecuter() {
  const client = useQueryClient();
  return useCallback(
    async (action: Action, o: Options): Promise<boolean> => {
      const id = o.sansAttente ? undefined : toast.loading(o.enCours);
      try {
        await lancerAction(action);
        const invalidations = [client.invalidateQueries({ queryKey: cles.file }), client.invalidateQueries({ queryKey: cles.aujourdhui })];
        if ("dossier" in action) invalidations.push(client.invalidateQueries({ queryKey: cles.video(action.chaine, action.dossier) }));
        await Promise.allSettled(invalidations);
        toast.success(o.fait, { id });
        return true;
      } catch (e) {
        toast.error(messageErreur(e), { id, duration: 7000 });
        return false;
      }
    },
    [client],
  );
}
