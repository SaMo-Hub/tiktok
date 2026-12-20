import type { ReactNode } from "react";
import { cx } from "../lib/cx";

/**
 * Titre de section.
 * - par défaut, façon Buffer : « Aujourd'hui, » en gras + « 18 déc. » en gris ;
 * - `petite` : façon Orca (« En cours 5 », gris 15 px), avec `droite` pour un lien « Tout voir ».
 */
export function EnTeteSection({ gras, gris, droite, petite = false, className }: { gras: string; gris?: string; droite?: ReactNode; petite?: boolean; className?: string }) {
  return (
    <div className={cx("flex items-center justify-between gap-3 px-1 pb-2 pt-6", className)}>
      <h2 className={cx(petite ? "text-corps-2 text-texte-2" : "text-titre font-semibold")}>
        <span>{gras}</span>
        {gris && <span className={cx(petite ? "" : "text-texte-2")}> {gris}</span>}
      </h2>
      {droite}
    </div>
  );
}
