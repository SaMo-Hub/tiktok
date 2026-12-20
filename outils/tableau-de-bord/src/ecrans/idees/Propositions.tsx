import { Check } from "lucide-react";
import type { Proposition } from "@shared/types";
import { Bouton } from "../../ui";
import { cx } from "../../lib/cx";
import { sansMarkdown } from "../atelier/aide";

export const CIBLE_CHOIX = 5;

export function CartesPropositions({ propositions, choisis, onBascule, desactive }: { propositions: Proposition[]; choisis: Set<string>; onBascule: (id: string) => void; desactive?: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {propositions.map((p) => {
        const actif = choisis.has(p.id);
        return (
          <li key={p.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={actif}
              disabled={desactive}
              onClick={() => onBascule(p.id)}
              className={cx(
                "flex w-full items-start gap-3 rounded-carte border p-4 text-left transition-[transform,background-color,border-color] duration-(--duree-appui) ease-sortie active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100",
                actif ? "border-accent bg-accent-fond" : "border-ligne bg-surface",
              )}
            >
              <span aria-hidden className={cx("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border", actif ? "border-transparent bg-accent-plein text-sur-accent" : "border-ligne-forte")}>
                {actif && <Check size={16} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-3 text-corps font-semibold [overflow-wrap:anywhere]">{p.titre}</span>
                {p.angle && <span className="mt-0.5 line-clamp-3 text-corps-2 text-texte-2 [overflow-wrap:anywhere]">{sansMarkdown(p.angle)}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Barre collante : « 3 / 5 choisis », « Ajouter 3 titres », « Écarter les autres ». */
export function BarreChoix({ choisis, total, onAjouter, onEcarter, desactive, envoi }: { choisis: number; total: number; onAjouter: () => void; onEcarter: () => void; desactive?: boolean; envoi?: boolean }) {
  const autres = total - choisis;
  return (
    <div
      className="sticky z-20 mt-3 flex flex-col gap-2 rounded-carte border border-ligne bg-verre p-3 shadow-flottante backdrop-blur-xl"
      style={{ bottom: "calc(var(--bas-barre) + 64px + 12px)" }}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="chiffres text-corps font-semibold" aria-live="polite">
          {choisis} / {CIBLE_CHOIX} choisis
        </p>
        <button type="button" disabled={desactive || autres <= 0} onClick={onEcarter} className="min-h-cible rounded-controle px-3 text-corps-2 font-medium text-texte-2 transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97] disabled:opacity-40">
          Écarter les autres
        </button>
      </div>
      <Bouton pleine disabled={desactive || choisis === 0} chargement={envoi} onClick={onAjouter}>
        {choisis === 0 ? "Choisis des titres" : `Ajouter ${choisis} ${choisis > 1 ? "titres" : "titre"}`}
      </Bouton>
    </div>
  );
}
