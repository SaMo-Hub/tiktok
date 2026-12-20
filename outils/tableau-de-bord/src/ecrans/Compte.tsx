import { useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { Avatar, BarreProgression, BoutonIcone, Bouton, Carte, EnTeteSection, Page, SelecteurChaine, Squelette, Vide } from "../ui";
import { useChaineCourante } from "../lib/chaines";
import { aller } from "../lib/hash";
import { dateHeure, jourCourt, nombre, nombreCourt } from "../lib/format";
import { ErreurChargement } from "./atelier/etats";
import { aujourdhuiCle, arriveeLointaine, dateMesure, decimal, ecartJours, jourMoisAnnee, libelleSerie, plusJours, rythmeActuel, rythmeNecessaire, signe, useDonneesComptes } from "./comptes/aide";
import { BandeauIntrouvable, PhraseArrivee } from "./comptes/CarteCompte";
import { Courbe } from "./comptes/Courbe";
import { LigneVideo } from "./comptes/LigneVideo";

const enc = encodeURIComponent;
const MAX_VIDEOS = 20;

function decoder(brut: string | undefined): string {
  try {
    return decodeURIComponent(brut ?? "");
  } catch {
    return brut ?? "";
  }
}

function Tuile({ libelle, valeur, delta, sous }: { libelle: string; valeur: string; delta?: number | null; sous?: string }) {
  return (
    <Carte className="flex min-w-0 flex-col gap-1 p-4">
      <p className="truncate text-corps-2 text-texte-2">{libelle}</p>
      <p className="chiffres truncate text-grand-titre font-bold">{valeur}</p>
      <p className="chiffres flex min-h-[1.125rem] items-center gap-1.5 text-legende text-texte-2">
        {delta !== undefined && delta !== null && <span className={delta > 0 ? "font-semibold text-succes" : delta < 0 ? "font-semibold text-erreur" : ""}>{signe(delta)}</span>}
        {sous && <span className="truncate">{sous}</span>}
      </p>
    </Carte>
  );
}

/** `embarque` : affiché comme corps de l'onglet Stats d'une chaîne (pilule de chaîne en haut, pas de retour). */
export default function Compte({ params, embarque = false }: { params: Record<string, string | undefined>; embarque?: boolean }) {
  const pseudo = decoder(params.pseudo);
  const { href } = useChaineCourante();
  const { demo, q, data } = useDonneesComptes();
  const c = data?.comptes.find((x) => x.pseudo === pseudo);
  const [saut, setSaut] = useState<string | null>(null);
  const [toutes, setToutes] = useState(false);
  const [cibleChoisie, setCible] = useState<string | null>(null);

  const retour = <BoutonIcone libelle="Retour aux comptes" icone={<ChevronLeft size={26} />} onClick={() => aller(href(demo ? "/stats?demo=1" : "/stats"))} className="-ml-2" />;
  const objectif = data?.objectif_abonnes ?? 10_000;

  const variation7 = useMemo(() => {
    if (!c || c.courbe.length < 2) return null;
    const dernier = c.courbe[c.courbe.length - 1];
    const limite = plusJours(dernier.date, -7);
    const ref = [...c.courbe].reverse().find((p) => p.date <= limite) ?? c.courbe[0];
    // relevés manquants : le point de référence peut être bien plus ancien que 7 jours → on dit la vraie période
    const exacte = ref.date === limite;
    const depuis = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" }).format(new Date(ref.date + "T12:00:00"));
    return { delta: dernier.abonnes - ref.abonnes, libelle: exacte ? "sur 7 jours" : `depuis le ${depuis}` };
  }, [c]);

  const identite = (
    <>
      {c && <Avatar src={c.avatar} pseudo={c.pseudo} taille={48} tiktok />}
      <div className="min-w-0 flex-1">
        <h1 className={embarque ? "truncate text-titre font-bold" : "truncate text-titre font-bold"}>@{pseudo}</h1>
        {c && <p className="truncate text-corps-2 text-texte-2">{libelleSerie(c.chaine_actuelle)}</p>}
      </div>
    </>
  );
  const enTete = embarque ? (
    <>
      <header className="flex items-center pt-3 pb-3 lg:hidden">
        <SelecteurChaine />
      </header>
      <div className="flex items-center gap-3 pb-3 max-lg:pt-1 lg:pt-4">{identite}</div>
    </>
  ) : (
    <header className="flex items-center gap-2 pt-1 pb-3">
      {retour}
      {identite}
    </header>
  );

  if (!data) {
    return (
      <Page titre={pseudo} enTete={enTete} onRafraichir={() => q.refetch()}>
        {q.isPending && (
          <div aria-busy className="grid grid-cols-2 gap-3">
            <Squelette className="h-[116px] rounded-carte" />
            <Squelette className="h-[116px] rounded-carte" />
            <Squelette className="col-span-2 h-[210px] rounded-carte" />
          </div>
        )}
        {q.isError && <ErreurChargement erreur={q.error} onReessayer={() => q.refetch()} chargement={q.isFetching} />}
      </Page>
    );
  }

  if (!c) {
    return (
      <Page titre={pseudo} enTete={enTete} onRafraichir={() => q.refetch()}>
        <Vide titre="Compte inconnu" texte={`« ${pseudo} » n'est pas dans la liste des comptes suivis.`} action={<Bouton variante="secondaire" onClick={() => aller(href("/stats"))}>Voir les comptes</Bouton>} />
      </Page>
    );
  }

  const sansReleve = c.abonnes === null;
  const atteint = c.abonnes !== null && c.abonnes >= objectif;
  const lointaine = arriveeLointaine(c.arrivee_abonnes);
  const cible = cibleChoisie ?? plusJours(aujourdhuiCle(), lointaine ? 183 : 90);
  const parJour = c.abonnes === null ? null : rythmeNecessaire(c.abonnes, objectif, ecartJours(aujourdhuiCle(), cible));
  const actuel = rythmeActuel(c);
  const vuesAtteintes = c.vues_30j !== null && c.vues_30j >= data.objectif_vues_30j;
  const mesure = dateMesure(c.derniere_mesure);
  const sautChoisi = c.sauts.find((s) => s.date === saut) ?? null;
  const videos = toutes ? c.videos : c.videos.slice(0, MAX_VIDEOS);

  return (
    <Page titre={pseudo} enTete={enTete} onRafraichir={() => q.refetch()}>
      {demo && <p className="mb-3 rounded-vignette bg-surface-2 px-4 py-2 text-corps-2 text-texte-2">Données de démonstration : rien n'est lu ni écrit.</p>}
      {c.introuvable && <div className="mb-3"><BandeauIntrouvable /></div>}

      {sansReleve ? (
        <>
          <div className="rounded-carte border border-ligne bg-surface px-5 py-6 text-center">
            <h2 className="text-titre font-semibold">Pas encore de relevé</h2>
            <p className="mx-auto mt-2 max-w-[32ch] text-corps text-texte-2">
              Les chiffres arrivent avec le premier relevé (<code className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] break-all">outils/suivi/releve.py</code>).
            </p>
          </div>
          <EnTeteSection gras="Ce compte" petite />
          <div className="rounded-carte border border-ligne bg-surface px-4 py-3 text-corps-2">
            <p className="flex justify-between gap-3">
              <span className="text-texte-2">Publie</span>
              <span className="min-w-0 truncate text-right">{libelleSerie(c.chaine_actuelle)}</span>
            </p>
            {c.anciens.length > 0 && (
              <p className="mt-1.5 flex justify-between gap-3">
                <span className="text-texte-2">Anciens pseudos</span>
                <span className="min-w-0 truncate text-right">{c.anciens.map((a) => `@${a}`).join(", ")}</span>
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Tuile libelle="Abonnés" valeur={nombre(c.abonnes!)} delta={variation7?.delta ?? null} sous={variation7?.libelle} />
            <Tuile libelle="Vues sur 30 jours" valeur={c.vues_30j !== null ? nombreCourt(c.vues_30j) : "—"} sous={c.vues_30j !== null ? (vuesAtteintes ? `Objectif atteint (${nombreCourt(data.objectif_vues_30j)})` : `sur ${nombreCourt(data.objectif_vues_30j)}`) : undefined} />
          </div>
          {mesure && <p className="px-1 pt-2 text-legende text-texte-3">Mesuré le {dateHeure(mesure)}.</p>}

          <EnTeteSection gras="Abonnés" petite />
          <Carte className="px-3 pt-4 pb-3">
            <Courbe points={c.courbe} sauts={c.sauts} choisi={saut} onChoisir={setSaut} />
            {sautChoisi && (
              <div className="mx-1 mt-2 rounded-vignette bg-surface-2 px-3 py-2.5 text-corps-2">
                <p className="chiffres font-semibold text-succes">
                  {signe(sautChoisi.gain)} abonnés <span className="font-normal text-texte-2">le {jourCourt(sautChoisi.date)}</span>
                </p>
                {sautChoisi.video ? (
                  sautChoisi.video.chaine && sautChoisi.video.episode ? (
                    <Link href={`/video/${enc(sautChoisi.video.chaine)}/${enc(sautChoisi.video.episode)}`} className="mt-0.5 line-clamp-2 text-accent underline-offset-2 [overflow-wrap:anywhere] active:underline">
                      {sautChoisi.video.titre ?? "Voir la vidéo"}
                    </Link>
                  ) : (
                    <a href={sautChoisi.video.lien} target="_blank" rel="noreferrer" className="mt-0.5 block text-accent">
                      Voir la vidéo sur TikTok
                    </a>
                  )
                ) : (
                  <p className="text-texte-2">Aucune vidéo repérée ce jour-là.</p>
                )}
              </div>
            )}
          </Carte>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Tuile libelle="Gain moyen / jour" valeur={c.gain_jour_7 !== null ? signe(c.gain_jour_7) : "—"} sous="sur 7 jours" />
            <Tuile libelle="Gain moyen / jour" valeur={c.gain_jour_30 !== null ? signe(c.gain_jour_30) : "—"} sous="sur 30 jours" />
            <Carte className="col-span-2 flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-corps-2 text-texte-2">Abonnés pour 1 000 vues</p>
                <p className="text-legende text-texte-3">Sur 30 jours : plus c'est haut, plus les vues convertissent.</p>
              </div>
              <p className="chiffres shrink-0 text-grand-titre font-bold">{c.abonnes_par_1000_vues !== null ? decimal(c.abonnes_par_1000_vues) : "—"}</p>
            </Carte>
          </div>

          <EnTeteSection gras={`Objectif ${nombre(objectif)}`} petite />
          <Carte className="flex flex-col gap-3">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between text-corps-2">
                <span>Abonnés</span>
                <span className="chiffres text-texte-2">{nombre(c.abonnes!)} / {nombre(objectif)}</span>
              </div>
              <BarreProgression valeur={c.abonnes!} max={objectif} libelle="Abonnés vers l'objectif" />
            </div>
            <PhraseArrivee c={c} objectif={objectif} court />
            {!atteint && (
              <div className="border-t border-ligne pt-3">
                <label htmlFor="date-cible" className="block text-corps-2 text-texte-2">
                  Pour y arriver le
                </label>
                <input
                  id="date-cible"
                  type="date"
                  value={cible}
                  min={plusJours(aujourdhuiCle(), 1)}
                  onChange={(e) => e.target.value && setCible(e.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-vignette bg-surface-2 px-4 text-corps text-texte"
                />
                <p className="mt-2.5 text-corps" aria-live="polite">
                  {parJour === null ? (
                    "Choisis une date à venir."
                  ) : (
                    <>
                      il faut <span className="chiffres font-semibold">+{decimal(parJour)}</span> abonnés par jour
                      {actuel && parJour / actuel > 20 ? <>, alors que le rythme actuel est presque nul</> : actuel ? <>, soit <span className="chiffres font-semibold">×{decimal(Math.round((parJour / actuel) * 10) / 10)}</span> le rythme actuel ({signe(actuel)} / jour)</> : null}.
                    </>
                  )}
                </p>
                <p className="text-legende text-texte-3">{jourMoisAnnee(cible)}</p>
              </div>
            )}
          </Carte>

          <EnTeteSection gras="Vidéos" gris={c.videos.length > 0 ? String(c.videos.length > 999 ? "999+" : c.videos.length) : undefined} petite />
          {c.videos.length === 0 ? (
            <Vide className="py-6" texte="Aucune vidéo suivie pour ce compte pour l'instant." />
          ) : (
            <>
              <ul className="overflow-hidden rounded-carte border border-ligne bg-surface">
                {videos.map((v, i) => (
                  <LigneVideo key={v.video_id} rang={i + 1} v={v} demo={demo} />
                ))}
              </ul>
              {!toutes && c.videos.length > MAX_VIDEOS && (
                <div className="flex justify-center pt-3">
                  <Bouton variante="secondaire" taille="pilule" onClick={() => setToutes(true)}>
                    Afficher les {nombre(c.videos.length)}
                  </Bouton>
                </div>
              )}
            </>
          )}
        </>
      )}
    </Page>
  );
}
