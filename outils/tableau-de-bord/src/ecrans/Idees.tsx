import { useMemo, useState } from "react";
import { ChevronDown, Lock, Plus, Sparkles, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type Modifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { ItemIdee, ListeIdees } from "@shared/types";
import { ArcVivant, Bouton, BoutonFlottant, EnTeteSection, Feuille, FeuilleActions, LigneListe, ListeGroupee, Page, Pilule, Squelette, Vide } from "../ui";
import { useChaineCourante } from "../lib/chaines";
import { useFile, useIdees } from "../lib/requetes";
import { cx } from "../lib/cx";
import { compteur } from "./atelier/aide";
import { ErreurChargement } from "./atelier/etats";
import { useActionsIdees } from "./idees/actions";
import { FeuilleAjout } from "./idees/FeuilleAjout";
import { LigneAFaire, LigneFixe } from "./idees/LigneAFaire";
import { BarreChoix, CartesPropositions } from "./idees/Propositions";

const enc = encodeURIComponent;
const verticalSeulement: Modifier = ({ transform }) => ({ ...transform, x: 0 });
const MAX_FAITS = 25;

export default function Idees() {
  const q = useIdees();
  const { toutes, general, chaine, choisir } = useChaineCourante();
  const listes = q.data ?? [];
  const liste = chaine ? listes.find((l) => l.chaine === chaine) : undefined;

  return (
    <Page titre="Idées" selecteur onRafraichir={() => q.refetch()} actions={liste ? <BoutonGenerer liste={liste} /> : undefined}>
      {!q.data && q.isPending && (
        <div aria-busy className="flex flex-col gap-3 pt-2">
          <Squelette className="h-20 rounded-carte" />
          <Squelette className="h-20 rounded-carte" />
          <Squelette className="h-20 rounded-carte" />
        </div>
      )}
      {!q.data && q.isError && <ErreurChargement erreur={q.error} onReessayer={() => q.refetch()} chargement={q.isFetching} />}
      {q.data && (
        <>
          {general && <Vide titre="Pas d'idées ici" texte="« Tiktok général » n'a pas de liste de titres. Choisis une chaîne." />}
          {toutes && (
            <>
              <EnTeteSection gras="Titres à faire" petite className="pt-2" />
              <ListeGroupee>
                {listes
                  .filter((l) => l.active)
                  .map((l) => (
                    <LigneListe
                      key={l.chaine}
                      titre={<span className="block truncate font-semibold">{l.libelle}</span>}
                      detail={`${l.items.filter((i) => i.etat === " ").length} titres à faire${l.propositions.length > 0 ? ` · ${l.propositions.length} propositions` : ""}`}
                      chevron
                      onClick={() => choisir(l.chaine)}
                    />
                  ))}
              </ListeGroupee>
            </>
          )}
          {chaine &&
            (liste ? (
              <ContenuListe key={liste.chaine} liste={liste} />
            ) : (
              <Vide titre="Pas de liste" texte="Cette chaîne n'a pas encore de liste d'idées." />
            ))}
        </>
      )}
    </Page>
  );
}

function BoutonGenerer({ liste }: { liste: ListeIdees }) {
  const { generer } = useActionsIdees(liste.chaine);
  const [envoi, setEnvoi] = useState(false);
  return (
    <Pilule
      icone={<Sparkles size={18} aria-hidden />}
      disabled={liste.verrouillee}
      chargement={envoi}
      onClick={async () => {
        setEnvoi(true);
        await generer();
        setEnvoi(false);
      }}
    >
      Générer
    </Pilule>
  );
}

function ContenuListe({ liste }: { liste: ListeIdees }) {
  const actions = useActionsIdees(liste.chaine);
  const file = useFile();
  const [choisis, setChoisis] = useState<Set<string>>(new Set());
  const [ajout, setAjout] = useState(false);
  const [confirmeEcart, setConfirmeEcart] = useState(false);
  const [envoiChoix, setEnvoiChoix] = useState(false);
  const [ligneOuverte, setLigneOuverte] = useState<ItemIdee | null>(null);
  const [faitsOuverts, setFaitsOuverts] = useState(false);
  const [tousFaits, setTousFaits] = useState(false);
  const verrou = liste.verrouillee;

  const aFaire = useMemo(() => liste.items.filter((i) => i.etat === " "), [liste.items]);
  const enCours = liste.items.filter((i) => i.etat === "~");
  const faits = useMemo(() => liste.items.filter((i) => i.etat === "x").reverse(), [liste.items]);
  const idsValides = useMemo(() => new Set(liste.propositions.map((p) => p.id)), [liste.propositions]);
  const selection = useMemo(() => new Set([...choisis].filter((id) => idsValides.has(id))), [choisis, idsValides]);

  // épisodes connus de la file : un « fait » ne devient un lien que si sa fiche existe
  const episodes = useMemo(() => {
    const s = new Set<string>();
    const f = file.data;
    if (!f) return s;
    const lot = [...f.prets, ...f.de_cote, ...f.publiees, ...f.erreurs, ...f.jours.flatMap((j) => j.creneaux.map((c) => c.episode).filter((e) => e !== null))];
    for (const e of lot) s.add(`${e.chaine}/${e.dossier}`);
    return s;
  }, [file.data]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function finGlisser(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const titres = aFaire.map((i) => i.titre);
    const de = titres.indexOf(String(active.id));
    const vers = titres.indexOf(String(over.id));
    if (de < 0 || vers < 0) return;
    void actions.reordonner(arrayMove(titres, de, vers), titres);
  }

  function deplacer(item: ItemIdee, versLaTete: boolean) {
    const titres = aFaire.map((i) => i.titre);
    const sans = titres.filter((t) => t !== item.titre);
    void actions.reordonner(versLaTete ? [item.titre, ...sans] : [...sans, item.titre], titres);
  }

  function bascule(id: string) {
    setChoisis((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function ajouterChoix() {
    const ids = [...selection];
    setEnvoiChoix(true);
    setChoisis(new Set());
    await actions.choisir(ids);
    setEnvoiChoix(false);
  }
  async function ecarterAutres() {
    setConfirmeEcart(false);
    const ids = liste.propositions.filter((p) => !selection.has(p.id)).map((p) => p.id);
    if (ids.length) await actions.ecarter(ids);
  }

  const visibles = tousFaits ? faits : faits.slice(0, MAX_FAITS);

  return (
    <>
      {verrou && (
        <div role="status" className="mt-3 flex items-center gap-3 rounded-carte bg-attention-fond px-4 py-3 text-corps-2 text-attention">
          <Lock size={18} className="shrink-0" aria-hidden />
          <p>La production tourne : la liste est verrouillée.</p>
        </div>
      )}

      {liste.propositions.length > 0 && (
        <section aria-label="À choisir">
          <EnTeteSection gras="À choisir" gris={`(${compteur(liste.propositions.length)})`} petite />
          <CartesPropositions propositions={liste.propositions} choisis={selection} onBascule={bascule} desactive={verrou} />
          <BarreChoix choisis={selection.size} total={liste.propositions.length} desactive={verrou} envoi={envoiChoix} onAjouter={ajouterChoix} onEcarter={() => setConfirmeEcart(true)} />
        </section>
      )}

      <section aria-label="À faire">
        <EnTeteSection gras="À faire" gris={`(${compteur(aFaire.length)})`} petite />
        {aFaire.length === 0 ? (
          <Vide className="py-8" texte={liste.propositions.length > 0 ? "Plus rien à faire : choisis des titres ci-dessus." : "Aucun titre en attente. Ajoute-en un avec le bouton +, ou génère des propositions."} />
        ) : verrou ? (
          <div className="flex flex-col gap-2">
            {aFaire.map((i, k) => (
              <div key={`${i.ligne}-${k}`}>
                <LigneSection section={i.section} precedente={k === 0 ? undefined : aFaire[k - 1].section} />
                <LigneFixe item={i} />
              </div>
            ))}
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[verticalSeulement]} onDragEnd={finGlisser}>
            <SortableContext items={aFaire.map((i) => i.titre)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2">
                {aFaire.map((i, k) => {
                  return (
                    <div key={i.titre}>
                      <LigneSection section={i.section} precedente={k === 0 ? undefined : aFaire[k - 1].section} />
                      <LigneAFaire item={i} onOuvrir={() => setLigneOuverte(i)} onSupprimer={() => actions.supprimer(i)} />
                    </div>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </section>

      {enCours.length > 0 && (
        <section aria-label="En cours">
          <EnTeteSection gras="En cours" gris={`(${compteur(enCours.length)})`} petite />
          <ListeGroupee>
            {enCours.map((i, k) => (
              <LigneListe key={`${i.ligne}-${k}`} gauche={<ArcVivant />} titre={<span className="line-clamp-2 font-semibold [overflow-wrap:anywhere]">{i.titre}</span>} detail={i.angle ? <span className="line-clamp-2">{i.angle}</span> : undefined} />
            ))}
          </ListeGroupee>
        </section>
      )}

      {faits.length > 0 && (
        <section aria-label="Faits">
          <button
            type="button"
            aria-expanded={faitsOuverts}
            onClick={() => setFaitsOuverts((o) => !o)}
            className="flex min-h-cible w-full items-center justify-between gap-3 px-1 pt-6 pb-1 text-left text-corps-2 text-texte-2"
          >
            <span>
              Faits <span className="chiffres">({compteur(faits.length)})</span>
            </span>
            <ChevronDown size={18} aria-hidden className={cx("transition-transform duration-(--duree-courte) ease-sortie", faitsOuverts && "rotate-180")} />
          </button>
          {faitsOuverts && (
            <>
              <ListeGroupee>
                {visibles.map((i, k) => {
                  const lien = i.dossier && episodes.has(`${liste.chaine}/${i.dossier}`) ? `/video/${enc(liste.chaine)}/${enc(i.dossier)}` : undefined;
                  const contenu = { titre: <span className="line-clamp-2 [overflow-wrap:anywhere]">{i.titre}</span>, detail: i.dossier ? <span className="block truncate font-mono text-legende">{i.dossier}</span> : undefined };
                  return lien ? <LigneListe key={`${i.ligne}-${k}`} href={lien} chevron {...contenu} /> : <LigneListe key={`${i.ligne}-${k}`} {...contenu} />;
                })}
              </ListeGroupee>
              {!tousFaits && faits.length > MAX_FAITS && (
                <div className="flex justify-center pt-3">
                  <Bouton variante="secondaire" taille="pilule" onClick={() => setTousFaits(true)}>
                    Afficher les {compteur(faits.length)}
                  </Bouton>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {!verrou && <BoutonFlottant icone={<Plus size={28} strokeWidth={2.25} />} libelle="Ajouter un titre" onClick={() => setAjout(true)} />}
      <FeuilleAjout ouverte={ajout} onFermer={() => setAjout(false)} libelle={liste.libelle} onAjouter={actions.ajouter} />

      <FeuilleActions
        ouverte={ligneOuverte !== null}
        onFermer={() => setLigneOuverte(null)}
        titre={ligneOuverte?.titre.length && ligneOuverte.titre.length > 60 ? `${ligneOuverte.titre.slice(0, 58)}…` : (ligneOuverte?.titre ?? "Titre")}
        actions={
          ligneOuverte
            ? [
                { id: "tete", libelle: "Mettre en tête de liste", description: "Il sera produit en premier.", icone: <ArrowUp size={18} aria-hidden />, desactive: aFaire[0]?.titre === ligneOuverte.titre ? "Il est déjà en tête." : false, onClick: () => deplacer(ligneOuverte, true) },
                { id: "fin", libelle: "Mettre à la fin de la liste", icone: <ArrowDown size={18} aria-hidden />, desactive: aFaire[aFaire.length - 1]?.titre === ligneOuverte.titre ? "Il est déjà à la fin." : false, onClick: () => deplacer(ligneOuverte, false) },
                { id: "supprimer", libelle: "Supprimer", description: "Tu as 5 secondes pour annuler.", icone: <Trash2 size={18} aria-hidden />, danger: true, onClick: () => actions.supprimer(ligneOuverte) },
              ]
            : []
        }
      />

      <Feuille
        ouverte={confirmeEcart}
        onFermer={() => setConfirmeEcart(false)}
        titre={`Écarter ${liste.propositions.length - selection.size} proposition${liste.propositions.length - selection.size > 1 ? "s" : ""} ?`}
        pied={
          <div className="flex flex-col gap-2">
            <Bouton variante="danger" pleine onClick={ecarterAutres}>
              Écarter
            </Bouton>
            <Bouton variante="secondaire" pleine onClick={() => setConfirmeEcart(false)}>
              Garder
            </Bouton>
          </div>
        }
      >
        <p className="px-1 pb-2 text-corps text-texte-2">
          {selection.size > 0 ? "Les titres que tu n'as pas cochés" : "Toutes les propositions"} ne reviendront pas dans les prochaines générations.
        </p>
      </Feuille>
    </>
  );
}

function LigneSection({ section, precedente }: { section: string | null; precedente: string | null | undefined }) {
  if (!section || section === precedente) return null;
  return <p title={section} className="truncate px-1 pt-2 pb-1.5 text-legende text-texte-3">{section}</p>;
}
