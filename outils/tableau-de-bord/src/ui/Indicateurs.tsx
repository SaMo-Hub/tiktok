import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Clock, Bell, Smartphone } from "lucide-react";
import type { StatutCarte } from "@shared/types";
import { cx } from "../lib/cx";

/** Arc vivant (référence Orca) : cercle au bord vivant dont un quart est transparent, rotation linéaire continue. */
export function ArcVivant({ taille = 16, className }: { taille?: number; className?: string }) {
  return (
    <span
      role="status"
      aria-label="En cours"
      className={cx("inline-block shrink-0 animate-[regie-tourne_1s_linear_infinite] rounded-full border-[2.5px] border-vivant border-r-transparent", className)}
      style={{ width: taille, height: taille }}
    />
  );
}

/** Barre fine : abonnés / objectif, etc. Libellé accessible via `libelle`. */
export function BarreProgression({ valeur, max, libelle, className }: { valeur: number; max: number; libelle?: string; className?: string }) {
  const part = max > 0 ? Math.min(1, Math.max(0, valeur / max)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(valeur, max)}
      className={cx("h-1.5 w-full overflow-hidden rounded-controle bg-surface-2", className)}
    >
      <div className="h-full rounded-controle bg-accent-plein transition-[width] duration-(--duree-moyenne) ease-sortie" style={{ width: `${part * 100}%` }} />
    </div>
  );
}

/** Anneau de progression (« 8 places sur 10 »), contenu optionnel au centre. */
export function AnneauProgression({
  valeur,
  max,
  taille = 40,
  epaisseur = 4,
  libelle,
  children,
}: {
  valeur: number;
  max: number;
  taille?: number;
  epaisseur?: number;
  libelle?: string;
  children?: ReactNode;
}) {
  const r = (taille - epaisseur) / 2;
  const c = 2 * Math.PI * r;
  const part = max > 0 ? Math.min(1, Math.max(0, valeur / max)) : 0;
  return (
    <span role="img" aria-label={libelle} className="relative inline-flex shrink-0 items-center justify-center" style={{ width: taille, height: taille }}>
      <svg width={taille} height={taille} className="-rotate-90" aria-hidden>
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" strokeWidth={epaisseur} className="stroke-surface-3" />
        <circle
          cx={taille / 2}
          cy={taille / 2}
          r={r}
          fill="none"
          strokeWidth={epaisseur}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - part)}
          className="stroke-accent-plein transition-[stroke-dashoffset] duration-(--duree-moyenne) ease-sortie"
        />
      </svg>
      {children && <span className="chiffres absolute text-legende font-semibold">{children}</span>}
    </span>
  );
}

export const LIBELLES_STATUT: Record<StatutCarte, string> = {
  programmee: "Programmée",
  rappel: "Rappel",
  envoi: "Envoi en cours",
  publiee: "Publiée",
  erreur: "Erreur",
  rappel_passe: "Rappel à publier",
};

/** Statut d'une carte de la file : icône + couleur + libellé accessible (visible avec `libelle`). */
export function PastilleStatut({ statut, libelle = false, className }: { statut: StatutCarte; libelle?: boolean; className?: string }) {
  const texte = LIBELLES_STATUT[statut];
  let icone: ReactNode;
  let ton = "text-texte-2";
  switch (statut) {
    case "rappel":
      // comme Buffer : carré arrondi orange avec un téléphone
      icone = (
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-rappel-fond text-texte">
          <Smartphone size={16} strokeWidth={2.25} aria-hidden />
        </span>
      );
      break;
    case "envoi":
      icone = <ArcVivant />;
      break;
    case "publiee":
      icone = <CircleCheck size={20} aria-hidden />;
      ton = "text-succes";
      break;
    case "erreur":
      icone = <CircleAlert size={20} aria-hidden />;
      ton = "text-erreur";
      break;
    case "rappel_passe":
      icone = <Bell size={20} aria-hidden />;
      ton = "text-attention";
      break;
    default:
      icone = <Clock size={20} aria-hidden />;
  }
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-corps-2", ton, className)} title={texte}>
      {icone}
      {libelle ? <span>{texte}</span> : <span className="sr-only">{texte}</span>}
    </span>
  );
}
