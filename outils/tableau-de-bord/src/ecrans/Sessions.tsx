import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { Session } from "@shared/types";
import { BoutonFlottant, Bouton, EnTeteSection, ListeGroupee, Page, Vide } from "../ui";
import { useChaineCourante } from "../lib/chaines";
import { useAtelier } from "../lib/requetes";
import { cleJour, jourSection } from "../lib/format";
import { compteur, useMaintenant } from "./atelier/aide";
import { ErreurChargement, SqueletteListe } from "./atelier/etats";
import { FeuilleFabriquer } from "./atelier/FeuilleFabriquer";
import { LigneSessionActive, LigneSessionPassee } from "./atelier/LigneSession";
import { Machines } from "./atelier/Machines";

const PAS = 40;

/** Historique groupé par jour (plus récent d'abord). */
function parJour(sessions: Session[]): { cle: string; date: string; items: Session[] }[] {
  const groupes: { cle: string; date: string; items: Session[] }[] = [];
  for (const s of sessions) {
    const cle = cleJour(s.maj);
    const dernier = groupes[groupes.length - 1];
    if (dernier?.cle === cle) dernier.items.push(s);
    else groupes.push({ cle, date: s.maj, items: [s] });
  }
  return groupes;
}

export default function Sessions() {
  const q = useAtelier();
  const maintenant = useMaintenant();
  const [fabrication, setFabrication] = useState(false);
  const [limite, setLimite] = useState(PAS);
  const d = q.data;
  const { toutes, general, chaine, resume } = useChaineCourante();
  const dans = (s: Session) => toutes || (general ? !s.chaine : s.chaine === chaine);

  const vivantes = useMemo(() => d?.en_cours.filter((s) => s.vivante && dans(s)) ?? [], [d, toutes, general, chaine]);
  const attendent = useMemo(() => d?.en_cours.filter((s) => !s.vivante && s.attend_reponse && dans(s)) ?? [], [d, toutes, general, chaine]);
  const historique = useMemo(() => (d?.historique ?? []).filter(dans), [d, toutes, general, chaine]);
  const groupes = useMemo(() => parJour(historique.slice(0, limite)), [historique, limite]);

  return (
    <Page titre="Sessions" selecteur onRafraichir={() => q.refetch()}>
      {!d && q.isPending && (
        <div aria-busy className="pt-6">
          <SqueletteListe lignes={3} />
          <div className="h-10" />
          <SqueletteListe lignes={1} hauteur="h-[72px]" />
        </div>
      )}
      {!d && q.isError && <ErreurChargement erreur={q.error} onReessayer={() => q.refetch()} chargement={q.isFetching} />}
      {d && (
        <>
          {q.isError && <p className="rounded-vignette bg-attention-fond px-4 py-2 text-corps-2 text-attention">Mise à jour impossible : je garde ce que j'avais.</p>}

          <EnTeteSection gras="En cours" gris={String(vivantes.length)} petite />
          {vivantes.length > 0 ? (
            <ListeGroupee aria-label="Sessions en cours">
              {vivantes.map((s) => (
                <LigneSessionActive key={s.id} s={s} maintenant={maintenant} />
              ))}
            </ListeGroupee>
          ) : (
            attendent.length > 0 ? (
            <p className="px-1 pb-1 text-corps-2 text-texte-2">Aucune session ne tourne.</p>
          ) : (
            <Vide className="py-6" texte="Aucune session ne tourne. Lance une fabrication avec le bouton +." />
          )
          )}

          {attendent.length > 0 && (
            <>
              <EnTeteSection gras="T'attendent" gris={String(attendent.length)} petite />
              <ListeGroupee aria-label="Sessions qui attendent ta réponse">
                {attendent.map((s) => (
                  <LigneSessionActive key={s.id} s={s} maintenant={maintenant} />
                ))}
              </ListeGroupee>
            </>
          )}

          <EnTeteSection gras="Machines" petite />
          <Machines machines={d.machines} />

          <EnTeteSection gras="Historique" gris={historique.length > 0 ? compteur(historique.length) : undefined} petite />
          {historique.length === 0 ? (
            <Vide className="py-6" texte="Rien dans l'historique des 14 derniers jours sur ce périmètre." />
          ) : (
            <>
              {groupes.map((g) => {
                const sec = jourSection(g.date);
                return (
                  <section key={g.cle} aria-label={`${sec.gras} ${sec.gris}`}>
                    <h3 className="px-1 pt-4 pb-2 text-corps-2 text-texte-2">
                      <span className="font-semibold text-texte">{sec.gras}</span> {sec.gris}
                    </h3>
                    <ListeGroupee>
                      {g.items.map((s) => (
                        <LigneSessionPassee key={s.id} s={s} maintenant={maintenant} />
                      ))}
                    </ListeGroupee>
                  </section>
                );
              })}
              {historique.length > limite && (
                <div className="flex justify-center pt-4">
                  <Bouton variante="secondaire" taille="pilule" onClick={() => setLimite((l) => l + PAS)}>
                    Afficher plus
                  </Bouton>
                </div>
              )}
            </>
          )}
        </>
      )}
      <BoutonFlottant icone={<Plus size={28} strokeWidth={2.25} />} libelle="Fabriquer une vidéo" onClick={() => setFabrication(true)} />
      <FeuilleFabriquer ouverte={fabrication} onFermer={() => setFabrication(false)} production={d?.production ?? { en_cours: false, chaines_fabricables: [] }} chaineInitiale={chaine ?? resume?.nom ?? null} />
    </Page>
  );
}
