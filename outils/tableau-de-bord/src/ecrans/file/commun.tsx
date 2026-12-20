import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Bouton } from "../../ui/Bouton";
import { Carte } from "../../ui/Carte";
import { Squelette } from "../../ui/Vide";
import { messageErreur } from "../../lib/api";

/** Erreur réseau ou serveur : une carte qui dit quoi faire, avec « Réessayer ». */
export function EtatErreur({ erreur, onReessayer, titre = "Impossible de charger" }: { erreur: unknown; onReessayer: () => void; titre?: string }) {
  return (
    <Carte className="mt-4 flex flex-col items-start gap-3">
      <div className="flex items-start gap-3">
        <CircleAlert size={22} className="mt-0.5 shrink-0 text-erreur" aria-hidden />
        <div className="min-w-0">
          <p className="text-corps font-semibold">{titre}</p>
          <p className="text-corps-2 text-texte-2">{messageErreur(erreur)}</p>
        </div>
      </div>
      <Bouton variante="secondaire" taille="pilule" onClick={onReessayer}>
        Réessayer
      </Bouton>
    </Carte>
  );
}

/** Bandeau discret (Buffer injoignable, etc.). */
export function Bandeau({ ton = "attention", icone, children }: { ton?: "attention" | "info"; icone?: ReactNode; children: ReactNode }) {
  return (
    <div role="status" className={`flex items-start gap-3 rounded-vignette px-4 py-3 text-corps-2 ${ton === "attention" ? "bg-attention-fond" : "bg-surface-2 text-texte-2"}`}>
      {icone && <span className="mt-0.5 shrink-0">{icone}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Squelette d'une carte de la file, aux dimensions de la vraie (vignette 84 × 150). */
export function SqueletteCarte() {
  return (
    <div className="flex h-[216px] gap-3 rounded-carte border border-ligne bg-surface p-4" aria-hidden>
      <div className="flex flex-1 flex-col gap-3">
        <Squelette className="h-6 w-1/2" />
        <Squelette className="mt-3 h-5 w-full" />
        <Squelette className="h-5 w-2/3" />
      </div>
      <Squelette className="h-[150px] w-[84px]" />
    </div>
  );
}
