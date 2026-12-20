import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as EvtPointeur, type MouseEvent as EvtSouris } from "react";

export const LARGEUR_ACTION = 80; // px par action révélée
const SEUIL_OUVERTURE = 0.4; // part de la largeur des actions à dépasser pour rester ouvert
const SEUIL_PRINCIPALE = 0.7; // part de la largeur de la carte : relâcher au-delà = action principale

// une seule carte ouverte à la fois
let fermeurCourant: (() => void) | null = null;

/**
 * Balayage horizontal d'une carte qui révèle `nbActions` boutons de 80 px à droite.
 * - touch-action: pan-y : le défilement vertical reste au navigateur, le balayage ne démarre qu'après 8 px nettement horizontaux ;
 * - relâcher au-delà de 40 % de la largeur des actions : reste ouvert ; au-delà de 70 % de la carte : déclenche l'action principale (la dernière) ;
 * - retour par ressort en transform (jamais de left/width), un toucher ailleurs referme.
 * Toujours doublé d'un menu ⋮ : le balayage n'est jamais la seule voie.
 */
export function useBalayage({ nbActions, onPrincipale }: { nbActions: number; onPrincipale?: () => void }) {
  const avant = useRef<HTMLDivElement>(null);
  const bande = useRef<HTMLDivElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const ouvertRef = useRef(false);
  const rappel = useRef(onPrincipale);
  useEffect(() => {
    rappel.current = onPrincipale;
  });
  const etat = useRef({ id: -1, x0: 0, y0: 0, mode: "" as "" | "h" | "v", base: 0, x: 0, largeur: 0, bloqueJusqua: 0 });
  const masquage = useRef<number | undefined>(undefined);
  const L = nbActions * LARGEUR_ACTION;

  const poser = useCallback((x: number, anime: boolean) => {
    const el = avant.current;
    if (!el) return;
    el.style.transition = anime ? "transform var(--duree-moyenne) var(--ease-sortie)" : "none";
    el.style.transform = x === 0 ? "" : `translate3d(${x}px,0,0)`;
    const b = bande.current;
    if (!b) return;
    window.clearTimeout(masquage.current);
    if (x !== 0) b.style.visibility = "visible";
    else if (anime) masquage.current = window.setTimeout(() => (b.style.visibility = "hidden"), 280);
    else b.style.visibility = "hidden";
  }, []);

  const fermer = useCallback(() => {
    ouvertRef.current = false;
    setOuvert(false);
    poser(0, true);
    if (fermeurCourant === fermer) fermeurCourant = null;
  }, [poser]);

  const ouvrir = useCallback(() => {
    if (fermeurCourant && fermeurCourant !== fermer) fermeurCourant();
    fermeurCourant = fermer;
    ouvertRef.current = true;
    setOuvert(true);
    poser(-L, true);
  }, [fermer, poser, L]);

  useEffect(
    () => () => {
      if (fermeurCourant === fermer) fermeurCourant = null;
      window.clearTimeout(masquage.current);
    },
    [fermer],
  );

  // un toucher en dehors de la carte ouverte la referme
  useEffect(() => {
    if (!ouvert) return;
    const racine = avant.current?.parentElement;
    const dehors = (e: PointerEvent) => {
      if (racine && !racine.contains(e.target as Node)) fermer();
    };
    document.addEventListener("pointerdown", dehors, true);
    return () => document.removeEventListener("pointerdown", dehors, true);
  }, [ouvert, fermer]);

  const onPointerDown = (e: EvtPointeur<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = etat.current;
    s.id = e.pointerId;
    s.x0 = e.clientX;
    s.y0 = e.clientY;
    s.mode = "";
    s.base = ouvertRef.current ? -L : 0;
    s.largeur = e.currentTarget.offsetWidth;
  };

  const onPointerMove = (e: EvtPointeur<HTMLDivElement>) => {
    const s = etat.current;
    if (e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0;
    const dy = e.clientY - s.y0;
    if (!s.mode) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      s.mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? "h" : "v";
      if (s.mode === "h") {
        e.currentTarget.setPointerCapture(e.pointerId);
        if (!ouvertRef.current && fermeurCourant) fermeurCourant();
      }
    }
    if (s.mode !== "h") return;
    let x = Math.min(0, s.base + dx);
    if (x < -L) x = -L + (x + L) * 0.85; // un peu de résistance au-delà des actions
    x = Math.max(x, -s.largeur);
    s.x = x;
    poser(x, false);
  };

  const terminer = (annule: boolean) => {
    const s = etat.current;
    s.id = -1;
    if (s.mode !== "h") return;
    s.bloqueJusqua = performance.now() + 350; // évite le « clic » qui suit un balayage
    const pos = -s.x;
    if (!annule && onPrincipale && pos > SEUIL_PRINCIPALE * s.largeur) {
      poser(-s.largeur, true);
      window.setTimeout(() => {
        rappel.current?.();
        fermer();
      }, 160);
      return;
    }
    const resterOuvert = annule ? ouvertRef.current : ouvertRef.current ? pos > (1 - SEUIL_OUVERTURE) * L : pos > SEUIL_OUVERTURE * L;
    if (resterOuvert) ouvrir();
    else fermer();
  };

  const onClickCapture = (e: EvtSouris<HTMLDivElement>) => {
    const s = etat.current;
    if (performance.now() < s.bloqueJusqua) {
      e.preventDefault();
      e.stopPropagation();
    } else if (ouvertRef.current) {
      e.preventDefault();
      e.stopPropagation();
      fermer();
    }
  };

  const style: CSSProperties = { touchAction: "pan-y" };
  return {
    avant,
    bande,
    ouvert,
    fermer,
    largeurActions: L,
    poignees: {
      style,
      onPointerDown,
      onPointerMove,
      onPointerUp: () => terminer(false),
      onPointerCancel: () => terminer(true),
      onClickCapture,
    },
  };
}
