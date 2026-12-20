import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { LARGEUR_ACTION, useBalayage } from "./useBalayage";

export interface ActionBalayage {
  id: string;
  libelle: string;
  icone: ReactNode;
  ton?: "neutre" | "danger";
  onClick: () => void;
}

/**
 * Enveloppe une carte (opaque) : le balayage vers la gauche révèle les actions, la dernière est l'action principale
 * (déclenchée par un balayage jusqu'au bout). Les boutons sont aussi appuyables une fois la carte ouverte.
 */
export function Balayable({ actions, className, children }: { actions: ActionBalayage[]; className?: string; children: ReactNode }) {
  const principale = actions[actions.length - 1];
  const { avant, bande, ouvert, fermer, poignees } = useBalayage({ nbActions: actions.length, onPrincipale: principale?.onClick });
  return (
    <div className={cx("relative overflow-hidden rounded-carte", className)}>
      <div ref={bande} inert={!ouvert} className="invisible absolute inset-y-0 right-0 flex" style={{ width: actions.length * LARGEUR_ACTION }}>
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              fermer();
              a.onClick();
            }}
            className={cx(
              "flex flex-col items-center justify-center gap-1 text-legende font-medium transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]",
              a.ton === "danger" ? "bg-erreur text-sur-accent" : "bg-surface-3 text-texte",
            )}
            style={{ width: LARGEUR_ACTION }}
          >
            {a.icone}
            {a.libelle}
          </button>
        ))}
      </div>
      <div ref={avant} className="relative z-10 rounded-carte" {...poignees}>
        {children}
      </div>
    </div>
  );
}
