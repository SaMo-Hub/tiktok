import type { ComponentType, ReactNode } from "react";
import { ChartColumn, Clapperboard, Lightbulb, Sparkles, Sun } from "lucide-react";
import { Link } from "wouter";
import { cx } from "../lib/cx";
import { useChaineCourante } from "../lib/chaines";
import { SelecteurChaine } from "./SelecteurChaine";
import { useChrome, useEnregistrerChrome } from "./chrome";

export const ONGLETS: { route: string; libelle: string; icone: ComponentType<{ size?: number; strokeWidth?: number; "aria-hidden"?: boolean }> }[] = [
  { route: "/", libelle: "Aujourd'hui", icone: Sun },
  { route: "/videos", libelle: "Vidéos", icone: Clapperboard },
  { route: "/idees", libelle: "Idées", icone: Lightbulb },
  { route: "/sessions", libelle: "Sessions", icone: Sparkles },
  { route: "/stats", libelle: "Stats", icone: ChartColumn },
];

/** Onglet actif d'une route (null pour les pages plein écran). */
export function ongletDe(chemin: string): number | null {
  if (chemin === "/") return 0;
  const i = ONGLETS.findIndex((o) => o.route !== "/" && (chemin === o.route || chemin.startsWith(o.route + "/")));
  return i >= 0 ? i : null;
}

/**
 * Barre d'onglets flottante (verre dépoli, capsule active unique qui glisse en transform).
 * Ordinateur (≥ 1024 px) : le même composant devient une colonne de navigation à gauche, avec le sélecteur de chaîne tout en haut.
 * `alerte` : pastille rouge sur Aujourd'hui ; `vivant` : point orange qui pulse sur Sessions.
 * Se raccourcit tout seul quand un BoutonFlottant est affiché. `masquee` la cache sur téléphone (pages plein écran).
 */
export function BarreOnglets({ chemin, alerte = false, vivant = false, masquee = false }: { chemin: string; alerte?: boolean; vivant?: boolean; masquee?: boolean }) {
  const { flottant } = useChrome();
  const actif = ongletDe(chemin);
  const { href } = useChaineCourante();
  return (
    <nav
      aria-label="Navigation principale"
      data-court={flottant}
      className={cx(
        "fixed z-30 border border-ligne bg-verre shadow-flottante backdrop-blur-xl",
        "bottom-(--bas-barre) left-3 h-16 rounded-controle p-1.5 transition-[right] duration-(--duree-moyenne) ease-deplacement",
        flottant ? "right-20" : "right-3",
        "lg:inset-y-0 lg:right-auto lg:bottom-0 lg:left-0 lg:h-auto lg:w-60 lg:rounded-none lg:border-0 lg:border-r lg:p-3 lg:pt-[calc(env(safe-area-inset-top)+1rem)] lg:shadow-none",
        masquee && "max-lg:hidden",
      )}
    >
      <div className="mb-3 hidden lg:block">
        <SelecteurChaine className="w-full" />
      </div>
      <div className="relative grid h-full grid-cols-5 lg:h-auto lg:grid-cols-1">
        {actif !== null && (
          <span
            aria-hidden
            style={{ "--i": actif } as React.CSSProperties}
            className="absolute inset-y-0 left-0 w-1/5 translate-x-[calc(var(--i)*100%)] rounded-controle bg-accent-fond transition-transform duration-(--duree-moyenne) ease-deplacement lg:inset-y-auto lg:top-0 lg:h-12 lg:w-full lg:translate-x-0 lg:translate-y-[calc(var(--i)*100%)] lg:rounded-xl"
          />
        )}
        {ONGLETS.map((o, i) => {
          const Icone = o.icone;
          const selectionne = actif === i;
          return (
            <Link
              key={o.route}
              href={href(o.route)}
              aria-current={selectionne ? "page" : undefined}
              onClick={() => {
                if (selectionne && chemin === o.route) window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={cx(
                "relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-controle transition-[color,transform] duration-(--duree-appui) ease-sortie active:scale-[0.94]",
                "text-xs font-medium tracking-tight lg:h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-corps lg:tracking-normal",
                selectionne ? "text-accent" : "text-texte-2",
              )}
            >
              <span className="relative">
                <Icone size={22} strokeWidth={selectionne ? 2.4 : 2} aria-hidden />
                {i === 0 && alerte && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-erreur ring-2 ring-surface" aria-label="Alerte" />}
                {i === 3 && vivant && <span className="absolute -top-0.5 -right-1 size-2.5 animate-[regie-pulse_1.6s_ease-in-out_infinite] rounded-full bg-vivant ring-2 ring-surface" aria-label="Session en cours" />}
              </span>
              {/* barre raccourcie (bouton flottant) : seul l'onglet actif garde son libellé, les autres restent des icônes */}
              <span className={cx("max-w-full truncate", flottant && !selectionne && "max-lg:sr-only")}>{o.libelle}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Bouton d'action principal de l'écran : rond, 60 px, à droite de la barre (qui se raccourcit). */
export function BoutonFlottant({ icone, libelle, onClick }: { icone: ReactNode; libelle: string; onClick: () => void }) {
  useEnregistrerChrome("flottant");
  return (
    <button
      type="button"
      aria-label={libelle}
      onClick={onClick}
      className="fixed right-3 bottom-(--bas-barre) z-30 flex size-15 items-center justify-center rounded-full bg-accent-plein text-sur-accent shadow-flottante transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.94] lg:right-8 lg:bottom-8"
    >
      {icone}
    </button>
  );
}
