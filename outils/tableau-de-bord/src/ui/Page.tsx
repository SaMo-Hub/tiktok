import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { HAUTEUR_BARRE, HAUTEUR_SOUS_ONGLETS, useChrome } from "./chrome";
import { SelecteurChaine } from "./SelecteurChaine";
import { useTirerPourRafraichir } from "./useTirerPourRafraichir";

/**
 * Page : grand titre en haut à gauche, sous-titre gris, pilules d'action à droite, tirer pour rafraîchir,
 * padding haut sous l'encoche, padding bas selon la barre d'onglets et les sous-onglets.
 * Ordinateur (≥ 1024 px) : décalée de la colonne de navigation, contenu de 720 px au plus.
 */
export function Page({
  titre,
  sousTitre,
  actions,
  onRafraichir,
  sansBarre = false,
  selecteur = false,
  enTete,
  className,
  children,
}: {
  titre: string;
  sousTitre?: string;
  /** Une ou deux pilules (composant Pilule). */
  actions?: ReactNode;
  /** Active le tirer-pour-rafraîchir ; peut renvoyer une promesse (ex. `() => refetch()`). */
  onRafraichir?: () => unknown;
  /** Page plein écran sans barre d'onglets (fiche vidéo, session). */
  sansBarre?: boolean;
  /** Onglet filtré par chaîne : la pilule de choix remplace le grand titre sur téléphone (le titre reste lu par les lecteurs d'écran ; sur ordinateur le sélecteur est dans la navigation). */
  selecteur?: boolean;
  /** Remplace l'en-tête standard (rare). */
  enTete?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const { sousOnglets } = useChrome();
  const { contenu, arc, enCours, actif } = useTirerPourRafraichir(onRafraichir);
  const bas = sansBarre
    ? "calc(env(safe-area-inset-bottom) + 24px)"
    : `calc(var(--bas-barre) + ${HAUTEUR_BARRE}px + 24px${sousOnglets ? ` + ${HAUTEUR_SOUS_ONGLETS + 12}px` : ""})`;
  return (
    <div className="lg:ml-60">
      <div
        ref={contenu}
        className={cx("relative mx-auto min-h-dvh max-w-[45rem] px-4 pb-(--pb) lg:px-6 lg:pb-12", className)}
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)", "--pb": bas } as React.CSSProperties}
      >
        {actif && (
          <div ref={arc} aria-hidden className="pointer-events-none absolute inset-x-0 -top-9 flex h-9 items-center justify-center opacity-0">
            <svg width="24" height="24" viewBox="0 0 24 24" className={cx("text-texte-2", enCours && "animate-[regie-tourne_0.9s_linear_infinite]")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 3a9 9 0 1 1-9 9" />
            </svg>
          </div>
        )}
        {enTete ?? (
          <header className={cx("flex justify-between gap-3 pt-3 pb-3", selecteur ? "items-center lg:items-end" : "items-end")}>
            {selecteur && <SelecteurChaine className="lg:hidden" />}
            <div className={cx("min-w-0", selecteur && "max-lg:sr-only")}>
              <h1 className="text-grand-titre font-bold">{titre}</h1>
              {sousTitre && <p className="text-corps-2 text-texte-2 first-letter:uppercase">{sousTitre}</p>}
            </div>
            {actions && <div className={cx("flex shrink-0 items-center gap-2", selecteur ? "ml-auto" : "pb-1")}>{actions}</div>}
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
