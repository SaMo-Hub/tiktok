import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";

/** Puce de filtre / de choix : 44 px, sélection = fond accent. */
export function Puce({
  actif = false,
  compteur,
  icone,
  className,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { actif?: boolean; compteur?: number | string; icone?: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      {...rest}
      className={cx(
        "inline-flex min-h-cible shrink-0 items-center gap-1.5 rounded-controle border px-4 text-corps-2 font-medium whitespace-nowrap",
        "transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]",
        actif ? "border-transparent bg-accent-fond text-accent" : "border-ligne bg-surface-2 text-texte-2",
        className,
      )}
    >
      {icone}
      {children}
      {compteur !== undefined && <span className="chiffres opacity-70">{compteur}</span>}
    </button>
  );
}
