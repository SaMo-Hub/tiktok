import { Pause, WifiOff } from "lucide-react";
import type { Chaine, Creneau, Episode, EpisodeAtelier, EtatFile } from "@shared/types";
import { Bouton, Pilule } from "../ui/Bouton";
import { Carte } from "../ui/Carte";
import { EnTeteSection } from "../ui/EnTeteSection";
import { AnneauProgression } from "../ui/Indicateurs";
import { Page } from "../ui/Page";
import { SousOnglets } from "../ui/SousOnglets";
import { Squelette, Vide } from "../ui/Vide";
import { aller } from "../lib/hash";
import { useChaineCourante } from "../lib/chaines";
import { dateHeure, heure, jourCourt, jourSection, relatif } from "../lib/format";
import { idsVivants, parRecence } from "../lib/fabrication";
import { useAtelier, useFabrication, useFile } from "../lib/requetes";
import { Bandeau, EtatErreur, SqueletteCarte } from "./file/commun";
import { CarteCreneau, CarteEpisode, CarteLibre } from "./file/CartesFile";
import { FeuillesFile, useFeuilles, type Feuilles } from "./file/feuilles";
import { dansLeFutur } from "./file/horaire";
import { libelleChaine } from "./file/utils";
import { CarteFabrication } from "./videos/CarteFabrication";

type Etape = "fabrication" | "pretes" | "programmees" | "publiees";

function etapeDe(brut: string | undefined): Etape {
  return brut === "pretes" || brut === "programmees" || brut === "publiees" ? brut : "fabrication";
}

export default function Videos({ params }: { params: Record<string, string | undefined> }) {
  const etape = etapeDe(params.etape);
  const { toutes, general, chaine, href } = useChaineCourante();
  const requete = useFile();
  const fab = useFabrication();
  const atelier = useAtelier();
  const file = requete.data;
  const feuilles = useFeuilles();

  const dans = (nom: string) => toutes || nom === chaine;
  const fiche = file?.chaines.find((c) => c.nom === chaine);

  const prets = (file?.prets ?? []).filter((e) => dans(e.chaine));
  const deCote = (file?.de_cote ?? []).filter((e) => dans(e.chaine));
  const publiees = (file?.publiees ?? []).filter((e) => dans(e.chaine));
  const erreurs = (file?.erreurs ?? []).filter((e) => dans(e.chaine));
  const vivants = idsVivants(atelier.data?.en_cours ?? []);
  const fabrications = (fab.data ?? []).filter((e) => dans(e.chaine)).sort(parRecence);

  const actions =
    fiche?.compte_tiktok && etape === "programmees" ? (
      <Pilule icone={<Pause size={18} aria-hidden />} onClick={() => feuilles.ouvrir({ genre: "pause", pseudo: fiche.compte_tiktok!, chaine: fiche.nom })}>
        Pause
      </Pilule>
    ) : undefined;

  const rafraichir = () => Promise.all([requete.refetch(), fab.refetch()]);

  return (
    <Page titre="Vidéos" selecteur actions={actions} onRafraichir={rafraichir} className="lg:max-w-5xl">
      {general ? (
        <Vide
          titre="Pas de vidéos ici"
          texte="« Tiktok général » ne regroupe que des sessions, pas des vidéos. Choisis une chaîne, ou ouvre l'onglet Sessions."
          action={
            <Bouton variante="secondaire" taille="pilule" onClick={() => aller(href("/sessions"))}>
              Voir les sessions
            </Bouton>
          }
        />
      ) : etape === "fabrication" ? (
        <VueFabrication episodes={fabrications} vivants={vivants} chargement={fab.isPending} erreur={fab.isError ? fab.error : null} onReessayer={() => void fab.refetch()} toutes={toutes} file={file} />
      ) : requete.isPending ? (
        <Chargement />
      ) : !file ? (
        <EtatErreur erreur={requete.error} onReessayer={() => void requete.refetch()} titre="Impossible de charger les vidéos" />
      ) : (
        <>
          {requete.isError && (
            <div className="mb-3">
              <Bandeau icone={<WifiOff size={18} aria-hidden />}>Actualisation impossible : tu vois la dernière version reçue.</Bandeau>
            </div>
          )}
          {etape === "programmees" && !file.buffer.ok && (
            <div className="mb-3">
              <Bandeau icone={<WifiOff size={18} aria-hidden />}>
                Buffer ne répond pas : la file affichée vient des épisodes du Mac.
                {file.buffer.lu_le && <span className="block text-legende text-texte-2">Dernière lecture réussie {relatif(file.buffer.lu_le)}.</span>}
              </Bandeau>
            </div>
          )}
          {etape === "programmees" && fiche && <BandeauPlaces chaine={fiche} onReprendre={() => feuilles.ouvrir({ genre: "pause", pseudo: fiche.compte_tiktok ?? "", chaine: fiche.nom })} />}
          {etape === "programmees" && <VueProgrammees file={file} toutes={toutes} dans={dans} feuilles={feuilles} prets={prets} onToutes={() => aller(`/videos/programmees?c=toutes`, { replace: true })} />}
          {etape === "pretes" && <VuePretes file={file} toutes={toutes} prets={prets} feuilles={feuilles} />}
          {etape === "publiees" && <VuePubliees file={file} toutes={toutes} publiees={publiees} erreurs={erreurs} deCote={deCote} feuilles={feuilles} />}
        </>
      )}

      {!general && (
        <SousOnglets
          actif={etape}
          onChange={(id) => aller(href(`/videos/${id}`), { replace: true })}
          onglets={[
            { id: "fabrication", libelle: "Fabrication", compteur: fabrications.length || undefined },
            { id: "pretes", libelle: "Prêtes", compteur: prets.length || undefined },
            { id: "programmees", libelle: "Programmées" },
            { id: "publiees", libelle: "Publiées", compteur: erreurs.length || undefined, ton: "erreur" },
          ]}
        />
      )}
      <FeuillesFile feuilles={feuilles} file={file} />
    </Page>
  );
}

function Chargement() {
  return (
    <div aria-busy className="flex flex-col gap-3 pt-2">
      <Squelette className="h-7 w-44" />
      <SqueletteCarte />
      <SqueletteCarte />
    </div>
  );
}

// ---------- En fabrication ----------

function VueFabrication({
  episodes,
  chargement,
  erreur,
  onReessayer,
  toutes,
  file,
  vivants,
}: {
  episodes: EpisodeAtelier[];
  chargement: boolean;
  erreur: unknown;
  onReessayer: () => void;
  toutes: boolean;
  file: EtatFile | undefined;
  vivants: Set<string>;
}) {
  if (chargement) return <Chargement />;
  if (erreur && episodes.length === 0) return <EtatErreur erreur={erreur} onReessayer={onReessayer} titre="Impossible de lire les fabrications" />;
  if (episodes.length === 0) {
    return <Vide titre="Rien en fabrication" texte="Quand une session travaille sur un épisode, il apparaît ici avec ses planches, ses voix et ses versions, avant même la fin du rendu." />;
  }
  return (
    <div className="flex flex-col gap-3 pt-1 lg:max-w-xl">
      {episodes.map((e) => (
        <CarteFabrication key={e.code} episode={e} vivant={e.sessions.some((id) => vivants.has(id))} pseudo={toutes ? libelleChaine(file, e.chaine) : null} />
      ))}
    </div>
  );
}

// ---------- Programmées ----------

function BandeauPlaces({ chaine, onReprendre }: { chaine: Chaine; onReprendre: () => void }) {
  const { en_attente: attente, limite, en_pause: enPause, pause_jusqu_au: jusquAu } = chaine.publication;
  const libres = Math.max(0, limite - attente);
  return (
    <div className="mb-1 flex flex-col gap-3">
      <Carte className="flex items-center gap-3 py-3">
        <AnneauProgression valeur={attente} max={limite} taille={40} libelle={`${attente} sur ${limite} places utilisées`} />
        <p className="min-w-0 flex-1 text-corps-2">
          <span className="chiffres font-semibold">
            {libres} place{libres > 1 ? "s" : ""} sur {limite}
          </span>{" "}
          dans Buffer
        </p>
      </Carte>
      {enPause && (
        <Carte className="flex items-center justify-between gap-3 py-2 pr-2">
          <p className="min-w-0 flex-1 text-corps-2">
            <span className="font-semibold">En pause</span>
            {jusquAu ? ` jusqu'au ${jourCourt(jusquAu.slice(0, 10))}` : ""}
          </p>
          <Bouton variante="fantome" taille="pilule" onClick={onReprendre}>
            Reprendre
          </Bouton>
        </Carte>
      )}
    </div>
  );
}

function VueProgrammees({
  file,
  toutes,
  dans,
  feuilles,
  prets,
  onToutes,
}: {
  file: EtatFile;
  toutes: boolean;
  dans: (chaine: string) => boolean;
  feuilles: Feuilles;
  prets: Episode[];
  onToutes: () => void;
}) {
  const avatarDe = (nom: string) => file.chaines.find((c) => c.nom === nom)?.avatar ?? null;

  const jours = file.jours
    .map((j) => ({ ...j, creneaux: j.creneaux.filter((c) => dans(c.chaine) && (c.type === "occupe" || dansLeFutur(c.heure))) }))
    .filter((j) => j.creneaux.length > 0);

  const carte = (c: Creneau) => {
    const chaine = file.chaines.find((x) => x.nom === c.chaine);
    const cle = `${c.chaine}-${c.heure}-${c.post_id ?? c.type}`;
    if (c.type === "libre") {
      return (
        <CarteLibre
          key={cle}
          creneau={c}
          tous={toutes}
          libelleChaine={libelleChaine(file, c.chaine)}
          onProgrammer={() => feuilles.ouvrir({ genre: "programmer-creneau", chaine: c.chaine, heure: c.heure, libelleChaine: libelleChaine(file, c.chaine) })}
        />
      );
    }
    const demande = (etape?: "menu" | "heure" | "retirer") => feuilles.ouvrir({ genre: "episode", episode: c.episode, creneau: c, statut: c.statut, etape });
    return <CarteCreneau key={cle} creneau={c} chaine={chaine} tous={toutes} avatar={avatarDe(c.chaine)} onMenu={() => demande()} onHeure={() => demande("heure")} onRetirer={() => demande("retirer")} />;
  };

  const colonneJours =
    jours.length === 0 ? (
      <Vide
        titre="Rien de programmé"
        texte={toutes ? "Aucun post n'est programmé. Programme un épisode depuis l'onglet Prêtes." : "Aucun post n'est programmé sur cette chaîne."}
        action={
          !toutes ? (
            <Bouton variante="secondaire" taille="pilule" onClick={onToutes}>
              Voir toutes les chaînes
            </Bouton>
          ) : undefined
        }
      />
    ) : (
      jours.map((j) => {
        const s = jourSection(j.date);
        return (
          <section key={j.date}>
            <EnTeteSection gras={s.gras} gris={s.gris} />
            <div className="flex flex-col gap-3">{j.creneaux.map(carte)}</div>
          </section>
        );
      })
    );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-8">
      <div>{colonneJours}</div>
      <aside className="hidden lg:block" aria-label="Épisodes prêts">
        <EnTeteSection gras="Prêtes" gris={String(prets.length)} />
        <div className="flex flex-col gap-3">
          {prets.length === 0 ? (
            <p className="px-1 text-corps-2 text-texte-2">Aucun épisode prêt.</p>
          ) : (
            prets.map((e) => (
              <CarteEpisode key={`${e.chaine}-${e.dossier}`} episode={e} pseudo={toutes ? libelleChaine(file, e.chaine) : null} action={{ libelle: "Programmer", onClick: () => feuilles.ouvrir({ genre: "programmer-episode", episode: e }) }} />
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

// ---------- Prêtes ----------

function VuePretes({ file, toutes, prets, feuilles }: { file: EtatFile; toutes: boolean; prets: Episode[]; feuilles: Feuilles }) {
  const nom = (e: Episode) => (toutes ? libelleChaine(file, e.chaine) : null);
  if (prets.length === 0) return <Vide titre="Aucune vidéo prête" texte="Quand une vidéo est fabriquée, elle arrive ici avant d'être programmée." />;
  return (
    <div className="lg:max-w-xl">
      <EnTeteSection gras="Prêtes à programmer" gris={String(prets.length)} petite />
      <div className="flex flex-col gap-3">
        {prets.map((e) => (
          <CarteEpisode key={`${e.chaine}-${e.dossier}`} episode={e} pseudo={nom(e)} info={e.publier_avant ? `À publier avant le ${jourCourt(e.publier_avant)}` : undefined} action={{ libelle: "Programmer", onClick: () => feuilles.ouvrir({ genre: "programmer-episode", episode: e }) }} />
        ))}
      </div>
    </div>
  );
}

// ---------- Publiées (+ erreurs et mises de côté) ----------

function VuePubliees({ file, toutes, publiees, erreurs, deCote, feuilles }: { file: EtatFile; toutes: boolean; publiees: Episode[]; erreurs: Episode[]; deCote: Episode[]; feuilles: Feuilles }) {
  const nom = (e: Episode) => (toutes ? libelleChaine(file, e.chaine) : null);
  if (publiees.length + erreurs.length + deCote.length === 0) return <Vide titre="Rien de publié" texte="Aucune vidéo publiée ces 30 derniers jours sur ce périmètre." />;
  return (
    <div className="lg:max-w-xl">
      {erreurs.length > 0 && (
        <>
          <EnTeteSection gras="Erreurs de publication" gris={String(erreurs.length)} petite className="pt-2" />
          <div className="flex flex-col gap-3">
            {erreurs.map((e) => (
              <CarteEpisode
                key={`${e.chaine}-${e.dossier}`}
                episode={e}
                pseudo={nom(e)}
                info={e.publication?.erreur ?? `Erreur de publication${e.publication?.prevue ? ` (prévue ${heure(e.publication.prevue)})` : ""}`}
                ton="erreur"
                lien={{ libelle: "Voir dans Buffer", href: "https://publish.buffer.com/" }}
                action={{ libelle: "Remettre en file", onClick: () => feuilles.ouvrir({ genre: "episode", episode: e, creneau: null, statut: "erreur", etape: "remettre" }) }}
              />
            ))}
          </div>
        </>
      )}
      {deCote.length > 0 && (
        <>
          <EnTeteSection gras="Mises de côté et bloquées" gris={String(deCote.length)} petite className={erreurs.length === 0 ? "pt-2" : undefined} />
          <div className="flex flex-col gap-3">
            {deCote.map((e) => (
              <CarteEpisode
                key={`${e.chaine}-${e.dossier}`}
                episode={e}
                pseudo={nom(e)}
                info={e.blocage ? `Bloquée : ${e.blocage}` : "Mise de côté : elle ne repartira pas toute seule."}
                ton={e.blocage ? "attention" : "normal"}
                action={{ libelle: "Remettre en file", onClick: () => feuilles.ouvrir({ genre: "episode", episode: e, creneau: null, statut: null, etape: "remettre" }) }}
              />
            ))}
          </div>
        </>
      )}
      {publiees.length > 0 && (
        <>
          <EnTeteSection gras="Publiées" gris={String(publiees.length)} petite className={erreurs.length + deCote.length === 0 ? "pt-2" : undefined} />
          <div className="flex flex-col gap-3">
            {publiees.map((e) => {
              const quand = e.publication?.publiee_le ?? e.publication?.prevue;
              return (
                <CarteEpisode
                  key={`${e.chaine}-${e.dossier}`}
                  episode={e}
                  pseudo={nom(e)}
                  info={quand ? `Publiée ${dateHeure(quand)}${e.publication?.origine ? ` · ${e.publication.origine}` : ""}` : "Publiée"}
                  lien={e.publication?.lien ? { libelle: "Ouvrir dans TikTok", href: e.publication.lien } : undefined}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
