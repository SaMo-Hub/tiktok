import { useEffect, useRef, useState } from "react";

const SEUIL = 70; // px de tirage affiché avant de déclencher
const MAX = 110;
const REPOS = 72; // position tenue pendant le rafraîchissement
const DUREE_MIN_MS = 600; // évite le clignotement quand la réponse est instantanée

/**
 * Tirer pour rafraîchir. À brancher sur le conteneur de la page (`contenu`) et sur le petit arc (`arc`).
 * Écrit directement dans le style (aucun rendu React pendant le geste). Actif seulement quand la page est tout en haut.
 * Rien ne vibre : navigator.vibrate n'existe pas sur iOS.
 */
export function useTirerPourRafraichir(onRafraichir?: () => unknown) {
  const contenu = useRef<HTMLDivElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const [enCours, setEnCours] = useState(false);
  const rappel = useRef(onRafraichir);
  useEffect(() => {
    rappel.current = onRafraichir;
  });
  const actif = Boolean(onRafraichir);

  useEffect(() => {
    const el = contenu.current;
    if (!el || !actif) return;
    let y0 = 0;
    let arme = false;
    let tire = false;
    let tirage = 0;
    let occupe = false;

    const poser = (px: number, anime: boolean) => {
      el.style.transition = anime ? "transform var(--duree-moyenne) var(--ease-sortie)" : "none";
      el.style.transform = px === 0 ? "" : `translate3d(0,${px}px,0)`;
      const a = arc.current;
      if (a) {
        const part = Math.min(1, px / SEUIL);
        a.style.opacity = String(Math.min(1, part * 1.4));
        if (!occupe) a.style.transform = `rotate(${part * 270}deg) scale(${0.6 + 0.4 * part})`;
      }
    };

    const debut = (e: TouchEvent) => {
      if (occupe || e.touches.length !== 1 || window.scrollY > 0) return;
      y0 = e.touches[0].clientY;
      arme = true;
      tire = false;
    };
    const mouvement = (e: TouchEvent) => {
      if (!arme || occupe) return;
      const dy = e.touches[0].clientY - y0;
      if (window.scrollY > 0 || dy <= 0) {
        if (tire) {
          tirage = 0;
          poser(0, false);
        }
        if (window.scrollY > 0) arme = false;
        return;
      }
      tire = true;
      const brut = dy * 0.5;
      tirage = Math.min(MAX, brut <= SEUIL ? brut : SEUIL + (brut - SEUIL) * 0.4);
      poser(tirage, false);
    };
    const fin = () => {
      if (!arme) return;
      arme = false;
      if (!tire) return;
      tire = false;
      if (tirage < SEUIL) {
        poser(0, true);
        return;
      }
      occupe = true;
      setEnCours(true);
      poser(REPOS, true);
      const pause = new Promise((ok) => setTimeout(ok, DUREE_MIN_MS));
      Promise.allSettled([Promise.resolve(rappel.current?.()), pause]).then(() => {
        occupe = false;
        setEnCours(false);
        poser(0, true);
      });
    };

    el.addEventListener("touchstart", debut, { passive: true });
    el.addEventListener("touchmove", mouvement, { passive: true });
    el.addEventListener("touchend", fin);
    el.addEventListener("touchcancel", fin);
    return () => {
      el.removeEventListener("touchstart", debut);
      el.removeEventListener("touchmove", mouvement);
      el.removeEventListener("touchend", fin);
      el.removeEventListener("touchcancel", fin);
    };
  }, [actif]);

  return { contenu, arc, enCours, actif };
}
