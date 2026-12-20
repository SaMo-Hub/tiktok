import type { Creneau } from "@shared/types";
import { Puce } from "../../ui/Puce";
import { cleJour, heure } from "../../lib/format";
import { libelleCreneau, parisVersIso } from "./horaire";

export interface Horaire {
  date: string; // AAAA-MM-JJ
  heure: string; // HH:MM
}

/** Créneaux libres en puces + date et heure libres. Tout est lu et écrit en heure de Paris. */
export function ChoixHeure({ libres, valeur, onChange }: { libres: Creneau[]; valeur: Horaire; onChange: (h: Horaire) => void }) {
  const iso = parisVersIso(valeur.date, valeur.heure);
  const champ = "mt-1 block min-h-cible w-full min-w-0 rounded-vignette bg-surface-2 px-3 text-texte";
  return (
    <div className="flex flex-col gap-5 pb-2">
      {libres.length > 0 && (
        <div>
          <p className="pb-2 text-corps-2 text-texte-2">Créneaux libres</p>
          <div className="flex flex-wrap gap-2">
            {libres.map((c) => (
              <Puce
                key={`${c.chaine}-${c.heure}`}
                actif={iso !== null && Date.parse(iso) === Date.parse(c.heure)}
                onClick={() => onChange({ date: cleJour(c.heure), heure: heure(c.heure) })}
              >
                {libelleCreneau(c.heure)}
              </Puce>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="pb-1 text-corps-2 text-texte-2">{libres.length > 0 ? "Ou une autre heure" : "Choisis une date et une heure"}</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="min-w-0 text-legende text-texte-2">
            Jour
            <input type="date" value={valeur.date} min={cleJour()} onChange={(e) => onChange({ ...valeur, date: e.target.value })} className={champ} />
          </label>
          <label className="min-w-0 text-legende text-texte-2">
            Heure
            <input type="time" value={valeur.heure} onChange={(e) => onChange({ ...valeur, heure: e.target.value })} className={champ} />
          </label>
        </div>
      </div>
    </div>
  );
}

/** Message qui explique pourquoi on ne peut pas valider, ou null si l'horaire est bon. */
export function problemeHoraire(h: Horaire, actuelle?: string | null): string | null {
  const iso = parisVersIso(h.date, h.heure);
  if (!iso) return "Choisis un jour et une heure.";
  if (Date.parse(iso) <= Date.now() + 60_000) return "Choisis une heure à venir.";
  if (actuelle && Math.abs(Date.parse(iso) - Date.parse(actuelle)) < 60_000) return "C'est déjà l'heure prévue.";
  return null;
}
