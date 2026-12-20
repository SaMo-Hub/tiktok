import { useCallback, useState, type ReactNode } from "react";
import { Check, ExternalLink, Pause, Play, RotateCcw, Send, Smartphone, Trash2, Clock, CalendarPlus } from "lucide-react";
import type { Creneau, Episode, EtatFile, StatutCarte } from "@shared/types";
import { Bouton } from "../../ui/Bouton";
import { LigneListe, ListeGroupee } from "../../ui/Carte";
import { Feuille } from "../../ui/Feuille";
import { Puce } from "../../ui/Puce";
import { Vide } from "../../ui/Vide";
import { Vignette } from "../../ui/Vignette";
import { aller } from "../../lib/hash";
import { cleJour, heure, jourCourt } from "../../lib/format";
import { cx } from "../../lib/cx";
import { ChoixHeure, problemeHoraire, type Horaire } from "./ChoixHeure";
import { useExecuter } from "./executer";
import { ajouterJours, parisVersIso, quand } from "./horaire";
import { LIEN_BUFFER, MESSAGE_A_LA_MAIN, abreger, comptesDe, creneauxLibres, estProgramme, postsAvant } from "./utils";

export type EtapeEpisode = "menu" | "heure" | "retirer" | "remettre";

/** Ce que l'écran demande d'ouvrir. */
export type Demande =
  | { genre: "episode"; episode: Episode | null; creneau: Creneau | null; statut: StatutCarte | null; etape?: EtapeEpisode }
  | { genre: "programmer-creneau"; chaine: string; heure: string; libelleChaine: string }
  | { genre: "programmer-episode"; episode: Episode }
  /** `chaine` : ne mettre en pause que cette chaîne (plusieurs chaînes peuvent publier sur le même compte). */
  | { genre: "pause"; pseudo: string; chaine?: string };

export function useFeuilles() {
  const [etat, setEtat] = useState<{ demande: Demande | null; ouverte: boolean; n: number }>({ demande: null, ouverte: false, n: 0 });
  const ouvrir = useCallback((demande: Demande) => setEtat((e) => ({ demande, ouverte: true, n: e.n + 1 })), []);
  const fermer = useCallback(() => setEtat((e) => ({ ...e, ouverte: false })), []);
  return { ...etat, ouvrir, fermer };
}
export type Feuilles = ReturnType<typeof useFeuilles>;

/** Toutes les feuilles d'actions de la file, à poser une fois dans l'écran. */
export function FeuillesFile({ feuilles, file }: { feuilles: Feuilles; file: EtatFile | undefined }) {
  const { demande, ouverte, fermer, n } = feuilles;
  if (!demande) return null;
  switch (demande.genre) {
    case "episode":
      return <FeuilleEpisode key={n} demande={demande} ouverte={ouverte} onFermer={fermer} file={file} />;
    case "programmer-episode":
      return <FeuilleChoixCreneau key={n} episode={demande.episode} ouverte={ouverte} onFermer={fermer} file={file} />;
    case "programmer-creneau":
      return <FeuilleChoixEpisode key={n} demande={demande} ouverte={ouverte} onFermer={fermer} file={file} />;
    case "pause":
      return <FeuillePause key={n} pseudo={demande.pseudo} seule={demande.chaine} ouverte={ouverte} onFermer={fermer} file={file} />;
  }
}

function Pied({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2">{children}</div>;
}

function Explication({ children }: { children: ReactNode }) {
  return <p className="pb-4 text-corps text-texte-2">{children}</p>;
}

// ---------- actions d'un épisode ----------

function FeuilleEpisode({ demande, ouverte, onFermer, file }: { demande: Extract<Demande, { genre: "episode" }>; ouverte: boolean; onFermer: () => void; file: EtatFile | undefined }) {
  const { episode: e, creneau, statut } = demande;
  const executer = useExecuter();
  const [etape, setEtape] = useState<EtapeEpisode>(demande.etape ?? "menu");
  const [occupe, setOccupe] = useState(false);
  const [horaire, setHoraire] = useState<Horaire>(() => {
    const base = e?.publication?.prevue ?? creneau?.heure ?? null;
    return base ? { date: cleJour(base), heure: heure(base) } : { date: ajouterJours(cleJour(), 1), heure: "17:00" };
  });

  const aLaMain = Boolean(e?.publication && !e.publication.deplacable);
  const lancer = async (faire: () => Promise<boolean>) => {
    setOccupe(true);
    const ok = await faire();
    setOccupe(false);
    if (ok) onFermer();
  };

  if (!e) {
    return (
      <Feuille ouverte={ouverte} onFermer={onFermer} titre="Post Buffer">
        <Explication>Ce post n'a pas d'épisode connu de la Régie : il se modifie directement dans Buffer.</Explication>
        <Bouton variante="secondaire" pleine onClick={() => window.open(LIEN_BUFFER, "_blank", "noopener")} icone={<ExternalLink size={18} />}>
          Voir dans Buffer
        </Bouton>
      </Feuille>
    );
  }

  const cible = { chaine: e.chaine, dossier: e.dossier };
  const titre = abreger(e.titre, 72);
  const retour = (
    <Bouton variante="secondaire" pleine onClick={() => setEtape("menu")} disabled={occupe}>
      Retour
    </Bouton>
  );

  if (etape === "retirer") {
    return (
      <Feuille
        ouverte={ouverte}
        onFermer={onFermer}
        titre="Retirer de la file ?"
        pied={
          <Pied>
            <Bouton
              variante="danger"
              pleine
              chargement={occupe}
              onClick={() => lancer(() => executer({ type: "retirer", ...cible }, { enCours: "Retrait de la file…", fait: "Mis de côté, il ne repartira pas tout seul" }))}
            >
              {occupe ? "Retrait…" : "Retirer de la file"}
            </Bouton>
            {retour}
          </Pied>
        }
      >
        <Explication>
          « {titre} » est mis de côté : l'épisode ne repartira pas tout seul. Tu pourras le remettre en file depuis l'onglet Prêts.
        </Explication>
      </Feuille>
    );
  }

  if (etape === "remettre") {
    return (
      <Feuille
        ouverte={ouverte}
        onFermer={onFermer}
        titre="Remettre en file ?"
        pied={
          <Pied>
            <Bouton
              pleine
              chargement={occupe}
              onClick={() =>
                lancer(() => executer({ type: "remettre", ...cible, ignorer_blocage: Boolean(e.blocage) }, { enCours: "Remise en file…", fait: "Remis en file : il sera programmé au prochain passage" }))
              }
            >
              {occupe ? "Remise en file…" : "Remettre en file"}
            </Bouton>
            {retour}
          </Pied>
        }
      >
        <Explication>
          {e.blocage ? `Cet épisode est bloqué : « ${abreger(e.blocage, 160)} ». Le remettre en file ignore ce blocage.` : "L'épisode repart dans la file et sera programmé au prochain passage."}
        </Explication>
      </Feuille>
    );
  }

  if (etape === "heure") {
    const libres = creneauxLibres(file, e.chaine);
    const pb = problemeHoraire(horaire, e.publication?.prevue ?? creneau?.heure);
    const iso = parisVersIso(horaire.date, horaire.heure);
    return (
      <Feuille
        ouverte={ouverte}
        onFermer={onFermer}
        titre="Changer l'heure"
        pied={
          <Pied>
            {pb && <p className="text-center text-corps-2 text-texte-2">{pb}</p>}
            <Bouton
              pleine
              disabled={Boolean(pb) || !iso}
              chargement={occupe}
              onClick={() => iso && lancer(() => executer({ type: "deplacer", ...cible, heure: iso }, { enCours: "Changement d'heure…", fait: `Déplacé ${quand(iso)}` }))}
            >
              {occupe ? "Changement d'heure…" : "Changer l'heure"}
            </Bouton>
            {retour}
          </Pied>
        }
      >
        <ChoixHeure libres={libres} valeur={horaire} onChange={setHoraire} />
      </Feuille>
    );
  }

  // menu
  const vers = (id: string, libelle: string, icone: ReactNode, o: { description?: string; desactive?: string; danger?: boolean; onClick: () => void }) => (
    <LigneListe
      key={id}
      gauche={icone}
      titre={libelle}
      detail={o.desactive ?? o.description}
      danger={o.danger}
      desactive={Boolean(o.desactive)}
      onClick={o.onClick}
    />
  );
  const lignes: ReactNode[] = [];
  lignes.push(
    vers("voir", "Voir la vidéo", <Play size={20} aria-hidden />, {
      onClick: () => {
        onFermer();
        aller(`/video/${e.chaine}/${e.dossier}`);
      },
    }),
  );
  if (estProgramme(statut)) {
    const rappel = statut === "rappel" || statut === "rappel_passe";
    lignes.push(
      vers("heure", "Changer l'heure", <Clock size={20} aria-hidden />, {
        description: "Choisis un créneau libre ou une autre heure.",
        desactive: aLaMain ? MESSAGE_A_LA_MAIN : undefined,
        onClick: () => setEtape("heure"),
      }),
      vers("mode", rappel ? "Passer en automatique" : "Passer en rappel", rappel ? <Send size={20} aria-hidden /> : <Smartphone size={20} aria-hidden />, {
        description: rappel ? "Buffer publiera tout seul, sans que tu aies à ajouter le son." : "Buffer te notifie, tu ajoutes le son et tu publies à la main.",
        desactive: aLaMain ? MESSAGE_A_LA_MAIN : undefined,
        onClick: () => {
          onFermer();
          void executer(
            { type: "rappel", ...cible, mode: rappel ? "automatique" : "rappel" },
            rappel ? { enCours: "Passage en automatique…", fait: "Passé en automatique" } : { enCours: "Passage en rappel…", fait: "Passé en rappel" },
          );
        },
      }),
      vers("retirer", "Retirer de la file", <Trash2 size={20} aria-hidden />, {
        description: "L'épisode est mis de côté, il ne repartira pas tout seul.",
        danger: true,
        onClick: () => setEtape("retirer"),
      }),
    );
  }
  if (statut === "envoi") {
    lignes.push(vers("envoi", "Modifier", <Clock size={20} aria-hidden />, { desactive: "Envoi en cours : attends la fin avant de modifier.", onClick: () => undefined }));
  }
  if (statut === "publiee" && e.publication?.lien) {
    lignes.push(
      <LigneListe key="tiktok" gauche={<ExternalLink size={20} aria-hidden />} titre="Ouvrir dans TikTok" href={e.publication.lien} target="_blank" rel="noopener noreferrer" />,
    );
  }
  if (statut === "erreur") {
    lignes.push(
      vers("remettre", "Remettre en file", <RotateCcw size={20} aria-hidden />, { description: "L'épisode sera programmé de nouveau.", onClick: () => setEtape("remettre") }),
      <LigneListe key="buffer" gauche={<ExternalLink size={20} aria-hidden />} titre="Voir dans Buffer" href={LIEN_BUFFER} target="_blank" rel="noopener noreferrer" />,
    );
  }
  return (
    <Feuille ouverte={ouverte} onFermer={onFermer} titre={titre}>
      {statut === "erreur" && e.publication?.erreur && <p className="pb-3 text-corps-2 text-erreur">{abreger(e.publication.erreur, 220)}</p>}
      <ListeGroupee ton="surface-2">{lignes}</ListeGroupee>
    </Feuille>
  );
}

// ---------- programmer un épisode prêt ----------

function horaireParDefaut(libres: Creneau[]): Horaire {
  const premier = libres[0];
  return premier ? { date: cleJour(premier.heure), heure: heure(premier.heure) } : { date: ajouterJours(cleJour(), 1), heure: "17:00" };
}

function FeuilleChoixCreneau({ episode, ouverte, onFermer, file }: { episode: Episode; ouverte: boolean; onFermer: () => void; file: EtatFile | undefined }) {
  const executer = useExecuter();
  const libres = creneauxLibres(file, episode.chaine);
  const [horaire, setHoraire] = useState<Horaire>(() => horaireParDefaut(libres));
  const [occupe, setOccupe] = useState(false);
  const pb = problemeHoraire(horaire);
  const iso = parisVersIso(horaire.date, horaire.heure);
  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre="Programmer"
      description={episode.titre}
      pied={
        <Pied>
          {pb && <p className="text-center text-corps-2 text-texte-2">{pb}</p>}
          <Bouton
            pleine
            disabled={Boolean(pb) || !iso}
            chargement={occupe}
            icone={<CalendarPlus size={18} />}
            onClick={async () => {
              if (!iso) return;
              setOccupe(true);
              const ok = await executer({ type: "programmer", chaine: episode.chaine, dossier: episode.dossier, heure: iso }, { enCours: "Programmation…", fait: `Programmé ${quand(iso)}` });
              setOccupe(false);
              if (ok) onFermer();
            }}
          >
            {occupe ? "Programmation…" : "Programmer"}
          </Bouton>
        </Pied>
      }
    >
      <p className="pb-4 text-corps font-semibold break-words">{abreger(episode.titre, 90)}</p>
      <ChoixHeure libres={libres} valeur={horaire} onChange={setHoraire} />
    </Feuille>
  );
}

function FeuilleChoixEpisode({ demande, ouverte, onFermer, file }: { demande: Extract<Demande, { genre: "programmer-creneau" }>; ouverte: boolean; onFermer: () => void; file: EtatFile | undefined }) {
  const executer = useExecuter();
  const prets = (file?.prets ?? []).filter((p) => p.chaine === demande.chaine);
  const [choix, setChoix] = useState<string | null>(prets.length === 1 ? prets[0].dossier : null);
  const [occupe, setOccupe] = useState(false);
  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre={`Programmer à ${heure(demande.heure)}`}
      description={`Choisis un épisode prêt pour ${demande.libelleChaine}`}
      pied={
        prets.length > 0 ? (
          <Bouton
            pleine
            disabled={!choix}
            chargement={occupe}
            icone={<CalendarPlus size={18} />}
            onClick={async () => {
              if (!choix) return;
              setOccupe(true);
              const ok = await executer({ type: "programmer", chaine: demande.chaine, dossier: choix, heure: demande.heure }, { enCours: "Programmation…", fait: `Programmé ${quand(demande.heure)}` });
              setOccupe(false);
              if (ok) onFermer();
            }}
          >
            {occupe ? "Programmation…" : choix ? "Programmer" : "Choisis un épisode"}
          </Bouton>
        ) : undefined
      }
    >
      <p className="pb-3 text-corps-2 text-texte-2">
        {demande.libelleChaine} · {heure(demande.heure)}
      </p>
      {prets.length === 0 ? (
        <Vide titre="Aucun épisode prêt" texte="Rien n'attend pour cette chaîne. Fabrique une vidéo depuis l'Atelier." />
      ) : (
        <ListeGroupee ton="surface-2">
          {prets.map((p) => (
            <LigneListe
              key={p.dossier}
              gauche={<Vignette src={p.a_video ? p.vignette : null} className="w-6 rounded-md!" />}
              titre={<span className="line-clamp-2 break-words">{p.titre}</span>}
              detail={p.serie ? <span className="block truncate">{p.serie}</span> : undefined}
              droite={
                <span className={cx("flex size-6 shrink-0 items-center justify-center rounded-full border-2", choix === p.dossier ? "border-transparent bg-accent-plein text-sur-accent" : "border-ligne-forte")}>
                  {choix === p.dossier && <Check size={14} strokeWidth={3} aria-hidden />}
                </span>
              }
              onClick={() => setChoix(p.dossier)}
              aria-pressed={choix === p.dossier}
            />
          ))}
        </ListeGroupee>
      )}
    </Feuille>
  );
}

// ---------- pause d'un compte ----------

function FeuillePause({ pseudo, seule, ouverte, onFermer, file }: { pseudo: string; seule?: string; ouverte: boolean; onFermer: () => void; file: EtatFile | undefined }) {
  const executer = useExecuter();
  const compte = comptesDe(file?.chaines ?? []).find((c) => c.pseudo === pseudo);
  const chaines = (compte?.chaines ?? []).filter((c) => c.active && c.buffer_channel && (!seule || c.nom === seule));
  const enPause = chaines.some((c) => c.publication.en_pause);
  const aujourdhui = cleJour();
  const [jusquAu, setJusquAu] = useState(ajouterJours(aujourdhui, 3));
  const [retirer, setRetirer] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const puces = [
    { id: "demain", libelle: "Demain", date: ajouterJours(aujourdhui, 1) },
    { id: "3j", libelle: "3 jours", date: ajouterJours(aujourdhui, 3) },
    { id: "1s", libelle: "1 semaine", date: ajouterJours(aujourdhui, 7) },
  ];
  const nb = postsAvant(file, chaines.map((c) => c.nom), jusquAu);
  const valide = /^\d{4}-\d{2}-\d{2}$/.test(jusquAu) && jusquAu >= aujourdhui;

  const pause = async (date: string | null) => {
    setOccupe(true);
    let ok = true;
    for (const c of chaines) {
      ok = (await executer({ type: "pause", chaine: c.nom, jusqu_au: date, retirer_avant: date ? retirer : false }, date ? { enCours: "Mise en pause…", fait: `En pause jusqu'au ${jourCourt(date)}` } : { enCours: "Reprise…", fait: "Publication reprise" })) && ok;
      if (!ok) break;
    }
    setOccupe(false);
    if (ok) onFermer();
  };

  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre="Mettre en pause"
      description={`Pause de la publication sur ${pseudo}`}
      pied={
        <Pied>
          <Bouton pleine disabled={!valide || chaines.length === 0} chargement={occupe} icone={<Pause size={18} />} onClick={() => pause(jusquAu)}>
            {occupe ? "Mise en pause…" : "Mettre en pause"}
          </Bouton>
          {enPause && (
            <Bouton variante="secondaire" pleine disabled={occupe} onClick={() => pause(null)}>
              Reprendre maintenant
            </Bouton>
          )}
        </Pied>
      }
    >
      <p className="pb-4 text-corps text-texte-2">
        Rien ne sera programmé sur <span className="font-semibold text-texte">{pseudo}</span>
        {chaines.length > 0 && ` (${chaines.map((c) => c.libelle).join(", ")})`} jusqu'à la date choisie incluse. Les épisodes attendent dans la file.
      </p>
      <div className="flex flex-wrap gap-2 pb-4">
        {puces.map((p) => (
          <Puce key={p.id} actif={jusquAu === p.date} onClick={() => setJusquAu(p.date)}>
            {p.libelle}
          </Puce>
        ))}
      </div>
      <label className="block text-legende text-texte-2">
        Jusqu'au (inclus)
        <input
          type="date"
          min={aujourdhui}
          value={jusquAu}
          onChange={(ev) => setJusquAu(ev.target.value)}
          className="mt-1 block min-h-cible w-full min-w-0 rounded-vignette bg-surface-2 px-3 text-texte"
        />
      </label>
      {nb === 0 ? (
        <p className="mt-4 text-corps-2 text-texte-2">Aucun post programmé avant cette date : rien à retirer.</p>
      ) : (
      <button
        type="button"
        role="checkbox"
        aria-checked={retirer}
        onClick={() => setRetirer((r) => !r)}
        className="mt-4 flex min-h-cible w-full items-start gap-3 rounded-vignette py-2 text-left"
      >
        <span className={cx("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2", retirer ? "border-transparent bg-accent-plein text-sur-accent" : "border-ligne-forte")}>
          {retirer && <Check size={16} strokeWidth={3} aria-hidden />}
        </span>
        <span className="text-corps">
          Retirer aussi les {nb} post{nb > 1 ? "s" : ""} déjà programmé{nb > 1 ? "s" : ""} avant cette date
          <span className="block text-corps-2 text-texte-2">Ils repassent « prêts » et repartent après la pause.</span>
        </span>
      </button>
      )}
    </Feuille>
  );
}
