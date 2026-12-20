import { CalendarPlus, ChevronLeft, Clock, ExternalLink, RotateCcw, Send, Smartphone, Trash2 } from "lucide-react";
import type { Episode, StatutCarte } from "@shared/types";
import { Bouton } from "../ui/Bouton";
import { LIBELLES_STATUT, PastilleStatut } from "../ui/Indicateurs";
import { Page } from "../ui/Page";
import { Squelette } from "../ui/Vide";
import { aller } from "../lib/hash";
import { dateHeure } from "../lib/format";
import { useFicheVideo, useFile } from "../lib/requetes";
import { Bandeau, EtatErreur } from "./file/commun";
import { useExecuter } from "./file/executer";
import { FeuillesFile, useFeuilles } from "./file/feuilles";
import { MESSAGE_A_LA_MAIN, creneauDeEpisode, estProgramme, libelleChaine, statutEpisode, compteDeChaine } from "./file/utils";
import { MonRetour } from "./video/MonRetour";
import { SectionFabrication } from "./video/SectionFabrication";
import { Stats } from "./video/Stats";
import { SectionRepliable, TexteReplie } from "./video/TexteReplie";

function Titre({ children }: { children: string }) {
  return <h2 className="pb-2 text-corps-2 text-texte-2">{children}</h2>;
}

function retour() {
  if (window.history.length > 1) window.history.back();
  else aller("/file", { replace: true });
}

/** Lecteur 9:16 plein écran de téléphone (jusqu'à 62 % de la hauteur), bouton retour flottant dessus. */
function Lecteur({ episode }: { episode: Episode }) {
  return (
    <div className="relative mx-auto w-fit max-w-full">
      <div
        className="relative mx-auto aspect-[9/16] max-w-full overflow-hidden rounded-carte bg-black"
        style={{ height: "min(62dvh, calc((100vw - 2rem) * 16 / 9))", maxHeight: "62dvh" }}
      >
        {episode.a_video ? (
          <video key={episode.video} src={episode.video} poster={episode.vignette} controls playsInline preload="metadata" className="size-full bg-black object-contain" />
        ) : (
          <div className="flex size-full items-center justify-center px-6 text-center text-corps-2 text-white/70">Pas de vidéo rendue pour cet épisode.</div>
        )}
      </div>
      <button
        type="button"
        aria-label="Retour"
        onClick={retour}
        className="absolute top-2 left-2 z-10 flex size-11 items-center justify-center rounded-full bg-voile text-white backdrop-blur-md transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]"
      >
        <ChevronLeft size={26} aria-hidden />
      </button>
    </div>
  );
}

function Chargement() {
  return (
    <div aria-busy className="flex flex-col gap-3">
      <Squelette className="mx-auto aspect-[9/16] max-w-full rounded-carte" />
      <Squelette className="h-7 w-3/4" />
      <Squelette className="h-5 w-1/2" />
      <Squelette className="h-24 w-full" />
    </div>
  );
}

function resumeStatut(e: Episode, statut: StatutCarte | null): string {
  if (statut) {
    const quand = statut === "publiee" ? (e.publication?.publiee_le ?? e.publication?.prevue) : e.publication?.prevue;
    return `${LIBELLES_STATUT[statut]}${quand ? ` · ${dateHeure(quand)}` : ""}`;
  }
  if (e.blocage) return "Bloqué";
  if (e.mis_de_cote) return "Mis de côté";
  if (e.pret) return "Prêt à programmer";
  return e.statut ?? "En préparation";
}

export default function Video({ params }: { params: Record<string, string | undefined> }) {
  const chaine = params.chaine ?? "";
  const dossier = params.dossier ?? "";
  const requete = useFicheVideo(chaine, dossier);
  const file = useFile().data;
  const feuilles = useFeuilles();
  const fiche = requete.data;
  const e = fiche?.episode;

  const creneau = e ? creneauDeEpisode(file, e) : null;
  const statut = e ? (creneau?.statut ?? statutEpisode(e)) : null;

  return (
    <Page
      titre={e?.titre ?? "Vidéo"}
      sansBarre
      onRafraichir={() => requete.refetch()}
      enTete={<div aria-hidden className="h-0" />}
    >
      {requete.isPending ? (
        <>
          <button type="button" aria-label="Retour" onClick={retour} className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface-2">
            <ChevronLeft size={26} aria-hidden />
          </button>
          <Chargement />
        </>
      ) : !fiche || !e ? (
        <>
          <button type="button" aria-label="Retour" onClick={retour} className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface-2">
            <ChevronLeft size={26} aria-hidden />
          </button>
          <EtatErreur erreur={requete.error} onReessayer={() => void requete.refetch()} titre="Impossible de charger la vidéo" />
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <Lecteur episode={e} />

          <header className="pt-1">
            <h1 className="text-titre font-bold break-words">{e.titre}</h1>
            <p className="mt-1 truncate text-corps-2 text-texte-2">
              {[e.serie ?? libelleChaine(file, e.chaine), compteDeChaine(file, e.chaine) && `@${compteDeChaine(file, e.chaine)}`].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-2 flex items-center gap-2 text-corps-2">
              {statut && <PastilleStatut statut={statut} />}
              <span className="chiffres">{resumeStatut(e, statut)}</span>
            </p>
          </header>

          {e.blocage && <Bandeau icone={<Clock size={18} aria-hidden />}>Bloqué : {e.blocage}</Bandeau>}
          {statut === "erreur" && e.publication?.erreur && <p className="rounded-vignette bg-erreur-fond px-4 py-3 text-corps-2 break-words text-erreur">{e.publication.erreur}</p>}

          <Actions episode={e} statut={statut} feuilles={feuilles} creneau={creneau} />

          <section>
            <Titre>Légende</Titre>
            {e.texte ? <TexteReplie texte={e.texte} /> : <p className="text-corps-2 text-texte-2">Pas de légende.</p>}
            {e.couverture_texte && (
              <div className="mt-3 rounded-carte bg-attention-fond px-4 py-3">
                <p className="text-legende text-texte-2">Texte de couverture à ajouter</p>
                <p className="text-corps font-bold break-words">{e.couverture_texte}</p>
                {e.couverture_s !== null && <p className="chiffres text-legende text-texte-2">Image choisie à {String(e.couverture_s).replace(".", ",")} s</p>}
              </div>
            )}
          </section>

          <section>
            <Titre>Statistiques</Titre>
            <Stats stats={fiche.stats} />
          </section>

          {fiche.script && (
            <SectionRepliable titre="Script">
              <p className="text-corps break-words whitespace-pre-line">{fiche.script.texte}</p>
            </SectionRepliable>
          )}

          <section>
            <Titre>Mon retour</Titre>
            <MonRetour chaine={e.chaine} dossier={e.dossier} retours={fiche.retours} />
          </section>

          {fiche.atelier && <SectionFabrication atelier={fiche.atelier} chaine={e.chaine} dossier={e.dossier} />}
        </div>
      )}
      <FeuillesFile feuilles={feuilles} file={file} />
    </Page>
  );
}

/** Rangée d'actions en pilules : mêmes actions que la feuille de la File, selon l'état de l'épisode. */
function Actions({ episode: e, statut, feuilles, creneau }: { episode: Episode; statut: StatutCarte | null; feuilles: ReturnType<typeof useFeuilles>; creneau: ReturnType<typeof creneauDeEpisode> }) {
  const executer = useExecuter();
  const ouvrirEpisode = (etape: "heure" | "retirer" | "remettre") => feuilles.ouvrir({ genre: "episode", episode: e, creneau, statut, etape });
  const aLaMain = Boolean(e.publication && !e.publication.deplacable);
  const lien = e.publication?.lien;
  const pilules: React.ReactNode[] = [];

  if (statut === "publiee" && lien) {
    pilules.push(
      <a
        key="tiktok"
        href={lien}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-cible shrink-0 items-center justify-center gap-2 rounded-controle bg-accent-plein px-4 text-corps-2 font-semibold text-sur-accent transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]"
      >
        <ExternalLink size={18} aria-hidden />
        Ouvrir dans TikTok
      </a>,
    );
  }
  if (estProgramme(statut)) {
    const rappel = statut === "rappel" || statut === "rappel_passe";
    pilules.push(
      <Bouton key="heure" variante="secondaire" taille="pilule" icone={<Clock size={18} />} disabled={aLaMain} onClick={() => ouvrirEpisode("heure")}>
        Changer l'heure
      </Bouton>,
      <Bouton
        key="mode"
        variante="secondaire"
        taille="pilule"
        icone={rappel ? <Send size={18} /> : <Smartphone size={18} />}
        disabled={aLaMain}
        onClick={() =>
          void executer(
            { type: "rappel", chaine: e.chaine, dossier: e.dossier, mode: rappel ? "automatique" : "rappel" },
            rappel ? { enCours: "Passage en automatique…", fait: "Passé en automatique" } : { enCours: "Passage en rappel…", fait: "Passé en rappel" },
          )
        }
      >
        {rappel ? "Passer en automatique" : "Passer en rappel"}
      </Bouton>,
      <Bouton key="retirer" variante="secondaire" taille="pilule" icone={<Trash2 size={18} className="text-erreur" />} onClick={() => ouvrirEpisode("retirer")}>
        Retirer
      </Bouton>,
    );
  }
  if (statut === "erreur" || e.mis_de_cote || e.blocage) {
    pilules.push(
      <Bouton key="remettre" variante="secondaire" taille="pilule" icone={<RotateCcw size={18} />} onClick={() => ouvrirEpisode("remettre")}>
        Remettre en file
      </Bouton>,
    );
  }
  if (!statut && e.pret && !e.mis_de_cote && !e.blocage) {
    pilules.push(
      <Bouton key="programmer" taille="pilule" icone={<CalendarPlus size={18} />} onClick={() => feuilles.ouvrir({ genre: "programmer-episode", episode: e })}>
        Programmer
      </Bouton>,
    );
  }
  if (pilules.length === 0) return null;
  return (
    <div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{pilules}</div>
      {aLaMain && estProgramme(statut) && <p className="mt-2 text-legende text-texte-2">{MESSAGE_A_LA_MAIN}</p>}
    </div>
  );
}
