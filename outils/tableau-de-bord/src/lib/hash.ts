import { useSyncExternalStore } from "react";

/**
 * Routage par hash (#/file?compte=x). Le `useHashLocation` de wouter garde la requête dans le chemin,
 * ce qui casserait les routes : on sépare ici le chemin (`useChemin`) et la requête (`useRecherche`).
 */
function lire(): { chemin: string; recherche: string } {
  const h = window.location.hash.replace(/^#/, "") || "/";
  const i = h.indexOf("?");
  const chemin = (i < 0 ? h : h.slice(0, i)) || "/";
  return { chemin: chemin.startsWith("/") ? chemin : `/${chemin}`, recherche: i < 0 ? "" : h.slice(i + 1) };
}

function abonner(f: () => void) {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
}

export function aller(vers: string, options?: { replace?: boolean }) {
  const cible = vers.startsWith("/") ? vers : `/${vers}`;
  if (options?.replace) window.location.replace(`#${cible}`);
  else window.location.hash = cible;
}

function useChemin(): [string, typeof aller] {
  const chemin = useSyncExternalStore(abonner, () => lire().chemin, () => "/");
  return [chemin, aller];
}
useChemin.hrefs = (x: string) => `#${x}`;
export const useHashChemin = useChemin;

export function useHashRecherche(): string {
  return useSyncExternalStore(abonner, () => lire().recherche, () => "");
}
