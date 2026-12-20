import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type VarianteBouton = "principal" | "secondaire" | "danger" | "fantome";

const VARIANTES: Record<VarianteBouton, string> = {
  principal: "bg-accent-plein text-sur-accent",
  secondaire: "bg-surface-2 text-texte",
  danger: "bg-erreur text-sur-accent",
  fantome: "bg-transparent text-accent",
};

/** Le spinner n'apparaît qu'après 300 ms et, une fois visible, reste au moins 500 ms (pas de clignotement). */
function useSpinnerRetarde(actif: boolean): boolean {
  const [visible, setVisible] = useState(false);
  const depuis = useRef(0);
  const visibleRef = useRef(false);
  useEffect(() => {
    visibleRef.current = visible;
  });
  useEffect(() => {
    let t: number | undefined;
    if (actif) {
      t = window.setTimeout(() => {
        depuis.current = Date.now();
        setVisible(true);
      }, 300);
    } else if (visibleRef.current) {
      t = window.setTimeout(() => setVisible(false), Math.max(0, 500 - (Date.now() - depuis.current)));
    }
    return () => window.clearTimeout(t);
  }, [actif]);
  return visible;
}

function Spinner() {
  return <span aria-hidden className="inline-block size-4 shrink-0 animate-[regie-tourne_0.8s_linear_infinite] rounded-full border-2 border-current border-r-transparent" />;
}

export interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBouton;
  /** « normal » : 48 px, plein écran possible. « pilule » : 44 px, pour les en-têtes et les rangées. */
  taille?: "normal" | "pilule";
  /** Action en cours : le clic est ignoré, le spinner s'affiche (avec retard). Écrire le libellé au présent (« Programmation… »). */
  chargement?: boolean;
  icone?: ReactNode;
  pleine?: boolean;
}

export function Bouton({ variante = "principal", taille = "normal", chargement = false, icone, pleine, className, children, disabled, onClick, ...rest }: BoutonProps) {
  const spinner = useSpinnerRetarde(chargement);
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      aria-busy={chargement || undefined}
      onClick={(e) => {
        if (chargement) return;
        onClick?.(e);
      }}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-controle font-semibold",
        "transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100",
        taille === "normal" ? "min-h-12 px-6 text-corps" : "min-h-cible px-4 text-corps-2",
        VARIANTES[variante],
        pleine && "w-full",
        className,
      )}
    >
      {spinner ? <Spinner /> : icone}
      {children}
    </button>
  );
}

/** Pilule d'action d'en-tête (44 px, fond surface-2 par défaut). */
export function Pilule(props: BoutonProps) {
  return <Bouton variante="secondaire" taille="pilule" {...props} />;
}

/** Bouton rond à icône seule (⋮, retour…) : 44 px, `libelle` obligatoire pour l'accessibilité. */
export function BoutonIcone({
  icone,
  libelle,
  variante = "fantome",
  className,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { icone: ReactNode; libelle: string; variante?: "fantome" | "secondaire" }) {
  return (
    <button
      type="button"
      aria-label={libelle}
      {...rest}
      className={cx(
        "inline-flex size-cible shrink-0 items-center justify-center rounded-full text-texte-2 transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]",
        variante === "secondaire" && "bg-surface-2 text-texte",
        className,
      )}
    >
      {icone}
    </button>
  );
}
