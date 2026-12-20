import { cx } from "../../lib/cx";

/** Interrupteur iOS : 44 px de haut touchables, libellé et description à gauche. */
export function Interrupteur({ actif, onChange, libelle, description, desactive }: { actif: boolean; onChange: (v: boolean) => void; libelle: string; description?: string; desactive?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      disabled={desactive}
      onClick={() => onChange(!actif)}
      className="flex min-h-cible w-full items-center gap-4 rounded-vignette bg-surface-2 px-4 py-3 text-left transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97] disabled:opacity-40"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-corps">{libelle}</span>
        {description && <span className="block text-legende text-texte-2">{description}</span>}
      </span>
      <span aria-hidden className={cx("relative h-8 w-13 shrink-0 rounded-full transition-colors duration-(--duree-courte)", actif ? "bg-accent-plein" : "bg-surface-3")}>
        <span className={cx("absolute top-1 left-1 size-6 rounded-full bg-white shadow-sm transition-transform duration-(--duree-courte) ease-sortie", actif && "translate-x-5")} />
      </span>
    </button>
  );
}
