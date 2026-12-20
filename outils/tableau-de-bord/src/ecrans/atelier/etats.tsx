import { Bouton, Squelette, Vide } from "../../ui";
import { messageErreur } from "../../lib/api";

/** Erreur de chargement : phrase claire + « Réessayer ». */
export function ErreurChargement({ erreur, onReessayer, chargement }: { erreur: unknown; onReessayer: () => void; chargement?: boolean }) {
  return (
    <Vide
      titre="Chargement impossible"
      texte={messageErreur(erreur)}
      action={
        <Bouton variante="secondaire" chargement={chargement} onClick={onReessayer}>
          Réessayer
        </Bouton>
      }
    />
  );
}

/** Squelette d'une liste groupée (premier chargement seulement). */
export function SqueletteListe({ lignes = 3, hauteur = "h-[86px]" }: { lignes?: number; hauteur?: string }) {
  return (
    <div className="flex flex-col gap-px overflow-hidden rounded-carte">
      {Array.from({ length: lignes }, (_, i) => (
        <Squelette key={i} className={`${hauteur} rounded-none`} />
      ))}
    </div>
  );
}
