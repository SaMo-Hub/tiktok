import type { ReactNode } from "react";
import { Drawer } from "vaul";
import { cx } from "../lib/cx";
import { LigneListe, ListeGroupee } from "./Carte";

/**
 * Feuille du bas (vaul) : poignée, titre, contenu qui défile, pied d'actions collé au bas (safe-area).
 * Contrôlée : `ouverte` + `onFermer`. Le geste de fermeture (tirer vers le bas, toucher le voile) appelle `onFermer`.
 */
export function Feuille({
  ouverte,
  onFermer,
  titre,
  description,
  pied,
  children,
}: {
  ouverte: boolean;
  onFermer: () => void;
  titre?: string;
  description?: string;
  /** Pied collé au bas, hors défilement (boutons d'action). */
  pied?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Drawer.Root open={ouverte} onOpenChange={(o) => !o && onFermer()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-voile" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full max-w-[30rem] flex-col rounded-t-feuille bg-surface outline-none">
          <Drawer.Handle className="my-2.5! h-1.5! w-10! bg-texte-3! opacity-60!" />
          <Drawer.Title className={cx(titre ? "px-5 pt-1 pb-3 text-titre font-bold" : "sr-only")}>{titre ?? "Feuille"}</Drawer.Title>
          <Drawer.Description className="sr-only">{description ?? titre ?? "Options"}</Drawer.Description>
          <div className={cx("min-h-0 flex-1 overflow-y-auto overscroll-contain px-4", pied ? "pb-4" : "pb-[max(1.25rem,env(safe-area-inset-bottom))]")}>{children}</div>
          {pied && <div className="shrink-0 border-t border-ligne px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{pied}</div>}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export interface ActionFeuille {
  id: string;
  libelle: string;
  /** Une ligne qui explique ce que fait l'action. */
  description?: string;
  icone?: ReactNode;
  danger?: boolean;
  /** Texte = raison affichée à la place de la description ; l'action est grisée. */
  desactive?: string | boolean;
  onClick: () => void;
}

/** Liste d'actions façon iOS dans une feuille. L'action ferme la feuille puis s'exécute. */
export function FeuilleActions({ ouverte, onFermer, titre, actions }: { ouverte: boolean; onFermer: () => void; titre?: string; actions: ActionFeuille[] }) {
  return (
    <Feuille ouverte={ouverte} onFermer={onFermer} titre={titre}>
      <ListeGroupee ton="surface-2">
        {actions.map((a) => (
          <LigneListe
            key={a.id}
            gauche={a.icone}
            titre={a.libelle}
            detail={typeof a.desactive === "string" ? a.desactive : a.description}
            danger={a.danger}
            desactive={Boolean(a.desactive)}
            onClick={() => {
              onFermer();
              a.onClick();
            }}
          />
        ))}
      </ListeGroupee>
    </Feuille>
  );
}
