import { cx } from "../lib/cx";
import { HAUTEUR_BARRE, useEnregistrerChrome } from "./chrome";

export interface SousOnglet {
  id: string;
  libelle: string;
  compteur?: number;
  /** « erreur » : compteur rouge quand il est > 0. */
  ton?: "erreur";
}

/** Segmented control flottant au-dessus de la barre d'onglets (comme « File d'att… / Brouillons » de Buffer). */
export function SousOnglets({ onglets, actif, onChange }: { onglets: SousOnglet[]; actif: string; onChange: (id: string) => void }) {
  useEnregistrerChrome("sousOnglets");
  const index = Math.max(0, onglets.findIndex((o) => o.id === actif));
  return (
    <div
      role="tablist"
      className="fixed inset-x-3 z-30 mx-auto max-w-[45rem] rounded-controle border border-ligne bg-verre p-1 shadow-flottante backdrop-blur-xl lg:right-6 lg:bottom-6! lg:left-[calc(15rem+1.5rem)]"
      style={{ bottom: `calc(var(--bas-barre) + ${HAUTEUR_BARRE}px + 8px)` }}
    >
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${onglets.length}, minmax(0, 1fr))` }}>
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 rounded-controle bg-accent-fond transition-transform duration-(--duree-moyenne) ease-deplacement"
          style={{ width: `${100 / onglets.length}%`, transform: `translateX(${index * 100}%)` }}
        />
        {onglets.map((o) => {
          const selectionne = o.id === actif;
          return (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={selectionne}
              onClick={() => onChange(o.id)}
              className={cx(
                "relative z-10 flex min-h-11 items-center justify-center gap-0.5 rounded-controle px-0.5 font-medium whitespace-nowrap transition-[color,transform] duration-(--duree-appui) ease-sortie active:scale-[0.97]",
                onglets.length > 3 ? "text-[0.8125rem] tracking-tight" : "text-corps-2",
                selectionne ? "text-accent" : "text-texte-2",
              )}
            >
              <span className="truncate">{o.libelle}</span>
              {o.compteur !== undefined && <span className={cx("chiffres", onglets.length > 3 && "text-[0.75rem]", o.ton === "erreur" && o.compteur > 0 ? "text-erreur" : "opacity-70")}>{o.compteur}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
