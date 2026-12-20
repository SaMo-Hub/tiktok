import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { EtatAtelier } from "@shared/types";
import { Bouton, Feuille } from "../../ui";
import { cles } from "../../lib/requetes";
import { envoyer, messageErreur } from "../../lib/api";
import { cx } from "../../lib/cx";
import { Interrupteur } from "./Interrupteur";

/** Feuille « Fabriquer une vidéo » : chaîne, titre optionnel, publication, lancement. */
export function FeuilleFabriquer({ ouverte, onFermer, production, chaineInitiale = null }: { ouverte: boolean; onFermer: () => void; production: EtatAtelier["production"]; chaineInitiale?: string | null }) {
  const client = useQueryClient();
  const chaines = production.chaines_fabricables;
  const [choix, setChoix] = useState<string | null>(null);
  const [rappel, setRappel] = useState(false);
  const liste = useRef<HTMLDivElement>(null);
  const [titre, setTitre] = useState("");
  const [publier, setPublier] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const chaine = choix;
  // chaîne choisie dans le sélecteur : préremplie à l'ouverture si elle est fabricable
  useEffect(() => {
    if (ouverte) setChoix(chaineInitiale && chaines.some((c) => c.nom === chaineInitiale) ? chaineInitiale : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouverte]);
  const bloque = production.en_cours;

  async function lancer() {
    if (bloque) return;
    if (!chaine) {
      setRappel(true);
      liste.current?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }], { duration: 320, easing: "ease-out" });
      return;
    }
    setEnvoi(true);
    try {
      await envoyer("/api/production/lancer", { chaine, ...(titre.trim() ? { titre: titre.trim() } : {}), publier });
      toast.success("Fabrication lancée");
      void client.invalidateQueries({ queryKey: cles.atelier });
      void client.invalidateQueries({ queryKey: cles.idees });
      setTitre("");
      onFermer();
    } catch (e) {
      toast.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre="Fabriquer une vidéo"
      pied={
        <div className="flex flex-col gap-2">
          <Bouton pleine chargement={envoi} disabled={bloque} onClick={lancer}>
            {envoi ? "Lancement…" : chaine ? "Lancer la fabrication" : "Choisis une chaîne"}
          </Bouton>
          {bloque && <p className="text-center text-legende text-texte-2">Une production tourne déjà.</p>}
        </div>
      }
    >
      <div className="flex flex-col gap-5 pb-2">
        <section>
          <h3 className="px-1 pb-2 text-corps-2 text-texte-2">Chaîne</h3>
          {chaines.length === 0 ? (
            <p className="px-1 text-corps-2 text-texte-2">Aucune chaîne n'est branchée à la production automatique.</p>
          ) : (
            <div ref={liste} role="radiogroup" aria-label="Chaîne" className="overflow-hidden rounded-vignette bg-surface-2">
              {chaines.map((c) => {
                const actif = c.nom === chaine;
                return (
                  <button
                    key={c.nom}
                    type="button"
                    role="radio"
                    aria-checked={actif}
                    onClick={() => {
                      setChoix(c.nom);
                      setRappel(false);
                    }}
                    className="relative flex min-h-cible w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-surface-3 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-ligne"
                  >
                    <span className="min-w-0 flex-1 truncate text-corps">{c.libelle}</span>
                    {c.en_pause && <span className="shrink-0 rounded-controle bg-surface-3 px-2.5 py-0.5 text-legende text-texte-2">en pause</span>}
                    <span aria-hidden className={cx("flex size-6 shrink-0 items-center justify-center rounded-full border", actif ? "border-transparent bg-accent-plein text-sur-accent" : "border-ligne-forte")}>
                      {actif && <Check size={16} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {rappel && !chaine && <p role="alert" className="px-1 pt-2 text-corps-2 text-erreur">Choisis d'abord la chaîne à fabriquer.</p>}
          <p className="px-1 pt-2 text-legende text-texte-2">Les séries Roblox (ville absurde, anime cube…) se fabriquent en session : elles ne sont pas encore automatisées.</p>
        </section>
        <section>
          <label htmlFor="fab-titre" className="block px-1 pb-2 text-corps-2 text-texte-2">
            Titre (facultatif)
          </label>
          <input
            id="fab-titre"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            maxLength={300}
            placeholder="Sinon : premier titre de la liste"
            autoComplete="off"
            className="min-h-12 w-full rounded-vignette bg-surface-2 px-4 text-corps text-texte placeholder:text-texte-3"
          />
        </section>
        <Interrupteur actif={publier} onChange={setPublier} libelle="Publier dans Buffer" description={publier ? "La vidéo part dans la file dès qu'elle est prête." : "La vidéo reste prête, sans être programmée."} />
      </div>
    </Feuille>
  );
}
