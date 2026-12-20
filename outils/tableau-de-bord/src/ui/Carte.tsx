import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { cx } from "../lib/cx";

interface CarteProps {
  /** Rend la carte appuyable (bouton) : feedback d'appui, cible entière. */
  onClick?: () => void;
  pointillee?: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}

/** Carte : surface, rayon carte, bord fin. Bouton si `onClick`, sinon simple bloc. */
export function Carte({ onClick, pointillee = false, className, children, ...rest }: CarteProps) {
  const base = cx(
    "block w-full rounded-carte p-4 text-left",
    pointillee ? "border border-dashed border-ligne-forte bg-transparent" : "border border-ligne bg-surface",
    className,
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} {...rest} className={cx(base, "transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]")}>
        {children}
      </button>
    );
  }
  return (
    <div {...rest} className={base}>
      {children}
    </div>
  );
}

/** Liste groupée façon Orca : une seule carte, lignes séparées par un filet indenté. */
export function ListeGroupee({ ton = "surface", className, children, ...rest }: { ton?: "surface" | "surface-2"; className?: string; children: ReactNode; "aria-label"?: string }) {
  return (
    <div {...rest} className={cx("overflow-hidden rounded-carte", ton === "surface" ? "bg-surface" : "bg-surface-2", className)}>
      {children}
    </div>
  );
}

interface LigneBase {
  /** Icône ou arc, 24 px de large réservés ; le filet se retire d'autant. */
  gauche?: ReactNode;
  titre: ReactNode;
  /** Deuxième ligne (texte-2). */
  detail?: ReactNode;
  /** Troisième ligne (légende, texte-2). */
  pied?: ReactNode;
  droite?: ReactNode;
  chevron?: boolean;
  danger?: boolean;
  desactive?: boolean;
  className?: string;
}
type LigneListeProps = LigneBase &
  (
    | ({ href?: undefined; onClick?: () => void } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title" | "onClick">)
    | ({ href: string; onClick?: undefined } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "title">)
  );

/** Ligne d'une ListeGroupee : lien si `href`, bouton si `onClick`, sinon bloc. Cible ≥ 44 px. */
export function LigneListe(props: LigneListeProps) {
  const { gauche, titre, detail, pied, droite, chevron, danger, desactive, className, href, onClick, ...rest } = props as LigneBase & {
    href?: string;
    onClick?: () => void;
    [k: string]: unknown;
  };
  const interactif = Boolean(href || onClick) && !desactive;
  const classes = cx(
    "group/ligne relative flex min-h-cible w-full items-center gap-3 px-4 py-3 text-left",
    interactif && "active:bg-surface-3",
    desactive && "opacity-50",
    className,
  );
  const contenu = (
    <>
      {gauche && <span className="flex w-6 shrink-0 items-center justify-center self-start pt-0.5">{gauche}</span>}
      <span className="min-w-0 flex-1">
        <span className={cx("block text-corps", danger && "text-erreur")}>{titre}</span>
        {detail && <span className="block text-corps-2 text-texte-2">{detail}</span>}
        {pied && <span className="block text-legende text-texte-2">{pied}</span>}
      </span>
      {droite}
      {chevron && <ChevronRight size={18} className="shrink-0 text-texte-3" aria-hidden />}
      <span aria-hidden className="absolute right-0 bottom-0 h-px bg-ligne group-last/ligne:hidden" style={{ left: gauche ? 52 : 16 }} />
    </>
  );
  if (href && !desactive) {
    // « /file » = route de l'appli (hash), sinon lien externe
    if (href.startsWith("/")) {
      return (
        <Link href={href} className={classes}>
          {contenu}
        </Link>
      );
    }
    return (
      <a href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes}>
        {contenu}
      </a>
    );
  }
  if (onClick || desactive) {
    return (
      <button type="button" onClick={onClick} disabled={desactive} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={classes}>
        {contenu}
      </button>
    );
  }
  return <div className={classes}>{contenu}</div>;
}
