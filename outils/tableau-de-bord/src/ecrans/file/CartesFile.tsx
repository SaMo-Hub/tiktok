import type { ReactNode } from "react";
import { EllipsisVertical, Pencil, Pin, Trash2 } from "lucide-react";
import { Link } from "wouter";
import type { Chaine, Creneau, Episode, StatutCarte } from "@shared/types";
import { Avatar } from "../../ui/Avatar";
import { Balayable } from "../../ui/Balayable";
import { Bouton, BoutonIcone } from "../../ui/Bouton";
import { PastilleStatut } from "../../ui/Indicateurs";
import { Vignette } from "../../ui/Vignette";
import { dateHeure, heure } from "../../lib/format";
import { abreger, estProgramme } from "./utils";

const PIED_STATUT: Record<StatutCarte, string> = {
  programmee: "Publication automatique",
  rappel: "Rappel : tu publies à la main",
  envoi: "Envoi en cours…",
  publiee: "Publiée",
  erreur: "Erreur de publication",
  rappel_passe: "À publier maintenant",
};

function Titre({ titre, serie }: { titre: string; serie: string | null }) {
  return (
    <>
      <p className="line-clamp-2 text-corps font-bold break-words">{titre}</p>
      {serie && <p className="mt-0.5 truncate text-legende text-texte-2">{serie}</p>}
    </>
  );
}

/** Corps cliquable d'une carte : lien vers la fiche vidéo quand l'épisode est connu. */
function Corps({ episode, children }: { episode: Episode | null; children: ReactNode }) {
  const classes = "flex gap-3 p-4 pb-3 text-left";
  if (!episode) return <div className={classes}>{children}</div>;
  return (
    <Link href={`/video/${episode.chaine}/${episode.dossier}`} className={`${classes} transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.99]`}>
      {children}
    </Link>
  );
}

export interface PropsCarteCreneau {
  creneau: Creneau;
  chaine: Chaine | undefined;
  /** « Tous » : on montre l'avatar et le pseudo de chaque carte. */
  tous: boolean;
  avatar: string | null;
  onMenu: () => void;
  onHeure: () => void;
  onRetirer: () => void;
}

/** Carte d'un créneau occupé, sur le modèle de Buffer : heure, pastille d'état, titre, vignette 9:16 à droite, pied avec ⋮. */
export function CarteCreneau({ creneau, chaine, tous, avatar, onMenu, onHeure, onRetirer }: PropsCarteCreneau) {
  const e = creneau.episode;
  const statut = creneau.statut;
  const pseudo = chaine?.compte_tiktok ?? creneau.chaine;
  const titre = e?.titre ?? abreger(creneau.texte_post ?? "Post Buffer", 140);
  const pied =
    statut === "publiee" && e?.publication?.publiee_le
      ? `Publiée · ${dateHeure(e.publication.publiee_le)}`
      : statut === "erreur" && e?.publication?.erreur
        ? abreger(e.publication.erreur, 90)
        : statut
          ? PIED_STATUT[statut]
          : "";

  const carte = (
    <div className="rounded-carte border border-ligne bg-surface">
      <Corps episode={e}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            {tous && <Avatar src={avatar} pseudo={pseudo} taille={40} tiktok />}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Pin size={16} className="shrink-0 text-texte-2" aria-hidden />
                <span className="chiffres text-corps font-bold">{heure(creneau.heure)}</span>
                {statut && statut !== "programmee" && <PastilleStatut statut={statut} />}
              </div>
              {tous && <p className="truncate text-corps-2 text-texte-2">{pseudo}</p>}
            </div>
          </div>
          <div className="mt-3">
            <Titre titre={titre} serie={e?.serie ?? null} />
          </div>
        </div>
        <Vignette src={e?.a_video ? e.vignette : null} lecture={Boolean(e?.a_video)} className="w-[84px]" />
      </Corps>
      <div className="flex min-h-11 items-center justify-between gap-2 border-t border-ligne pl-4">
        <span className={`min-w-0 truncate text-legende ${statut === "erreur" ? "text-erreur" : statut === "rappel_passe" ? "text-attention" : "text-texte-2"}`}>{pied}</span>
        <BoutonIcone libelle="Plus d'actions" icone={<EllipsisVertical size={20} />} onClick={onMenu} className="-mr-0.5" />
      </div>
    </div>
  );

  if (!e || !estProgramme(statut)) return carte;
  return (
    <Balayable
      actions={[
        { id: "heure", libelle: "Heure", icone: <Pencil size={20} />, onClick: onHeure },
        { id: "retirer", libelle: "Retirer", icone: <Trash2 size={20} />, ton: "danger", onClick: onRetirer },
      ]}
    >
      {carte}
    </Balayable>
  );
}

/** Créneau libre : carte pointillée, « Programmer » en texte accent. */
export function CarteLibre({ creneau, libelleChaine, tous, onProgrammer }: { creneau: Creneau; libelleChaine: string; tous: boolean; onProgrammer: () => void }) {
  return (
    <button
      type="button"
      onClick={onProgrammer}
      className="flex min-h-16 w-full items-center justify-between gap-3 rounded-carte border border-dashed border-ligne-forte px-4 py-2 text-left transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]"
    >
      <span className="min-w-0">
        <span className="chiffres block text-corps-2">Créneau libre · {heure(creneau.heure)}</span>
        {tous && <span className="block truncate text-legende text-texte-2">{libelleChaine}</span>}
      </span>
      <span className="shrink-0 text-corps-2 font-semibold text-accent">Programmer</span>
    </button>
  );
}

export interface PropsCarteEpisode {
  episode: Episode;
  /** Pseudo du compte, affiché sous le titre quand on regarde « Tous ». */
  pseudo: string | null;
  /** Ligne d'information (date de publication, blocage…). */
  info?: ReactNode;
  ton?: "normal" | "erreur" | "attention";
  /** Action principale du pied (« Programmer », « Remettre en file »…). */
  action?: { libelle: string; onClick: () => void };
  /** Lien externe du pied (« Ouvrir dans TikTok », « Voir dans Buffer »). */
  lien?: { libelle: string; href: string };
  secondaire?: { libelle: string; onClick: () => void };
}

/** Carte d'un épisode hors créneau (prêt, mis de côté, publié, en erreur) : même gabarit, vignette un peu plus petite. */
export function CarteEpisode({ episode: e, pseudo, info, ton = "normal", action, lien, secondaire }: PropsCarteEpisode) {
  return (
    <div className="rounded-carte border border-ligne bg-surface">
      <Corps episode={e}>
        <div className="min-w-0 flex-1">
          {pseudo && <p className="mb-1 truncate text-legende text-texte-2">{pseudo}</p>}
          <Titre titre={e.titre} serie={e.serie} />
          {info && (
            <p className={`mt-2 text-corps-2 break-words ${ton === "erreur" ? "text-erreur" : ton === "attention" ? "text-attention" : "text-texte-2"}`}>{info}</p>
          )}
        </div>
        <Vignette src={e.a_video ? e.vignette : null} lecture={e.a_video} className="w-[72px] self-start" />
      </Corps>
      {(action || lien || secondaire) && (
        <div className="flex min-h-11 flex-wrap items-center justify-end gap-x-2 border-t border-ligne px-2">
          {secondaire && (
            <Bouton variante="fantome" taille="pilule" onClick={secondaire.onClick}>
              {secondaire.libelle}
            </Bouton>
          )}
          {lien && (
            <a href={lien.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-cible items-center px-3 text-corps-2 font-semibold text-accent active:opacity-70">
              {lien.libelle}
            </a>
          )}
          {action && (
            <Bouton variante="fantome" taille="pilule" onClick={action.onClick}>
              {action.libelle}
            </Bouton>
          )}
        </div>
      )}
    </div>
  );
}
