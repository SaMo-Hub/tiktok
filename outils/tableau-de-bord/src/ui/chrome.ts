import { useEffect, useSyncExternalStore } from "react";

/**
 * Petit magasin partagé entre la barre d'onglets, les sous-onglets, le bouton flottant et les pages :
 * un écran qui affiche un BoutonFlottant ou des SousOnglets s'enregistre tout seul, la barre se raccourcit
 * et le bas de la page se réserve la bonne place, sans que l'écran ait à le savoir.
 */
type Cle = "flottant" | "sousOnglets";
const compte: Record<Cle, number> = { flottant: 0, sousOnglets: 0 };
let instantane = { flottant: false, sousOnglets: false };
const abonnes = new Set<() => void>();

function changer(cle: Cle, delta: number) {
  compte[cle] += delta;
  instantane = { flottant: compte.flottant > 0, sousOnglets: compte.sousOnglets > 0 };
  abonnes.forEach((f) => f());
}

export function useChrome() {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => instantane,
  );
}

export function useEnregistrerChrome(cle: Cle) {
  useEffect(() => {
    changer(cle, 1);
    return () => changer(cle, -1);
  }, [cle]);
}

/** Mesures communes (px). Le bas de la barre est posé via --bas-barre (voir main.tsx). */
export const HAUTEUR_BARRE = 64;
export const HAUTEUR_SOUS_ONGLETS = 48;
