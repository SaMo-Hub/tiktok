import type { ReactNode } from "react";
import { cx } from "../lib/cx";

/** État vide aimable : une phrase qui dit pourquoi c'est vide et quoi faire, une action si elle existe. Pas d'illustration. */
export function Vide({ titre, texte, action, className }: { titre?: string; texte: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      {titre && <h2 className="text-titre font-semibold">{titre}</h2>}
      <p className="max-w-[28ch] text-corps text-texte-2">{texte}</p>
      {action}
    </div>
  );
}

/** Squelette aux dimensions exactes du contenu attendu (premier chargement seulement). */
export function Squelette({ className }: { className?: string }) {
  return <div aria-hidden className={cx("animate-[regie-pulse_1.6s_ease-in-out_infinite] rounded-vignette bg-surface-2", className)} />;
}
