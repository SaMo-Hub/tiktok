import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronLeft } from "lucide-react";
import type { FicheAtelier, Session } from "@shared/types";
import { ArcVivant } from "../ui/Indicateurs";
import { LigneListe, ListeGroupee } from "../ui/Carte";
import { Page } from "../ui/Page";
import { Squelette } from "../ui/Vide";
import { aller } from "../lib/hash";
import { relatif } from "../lib/format";
import { optionsChaines, useAtelier } from "../lib/requetes";
import { EtatErreur } from "./file/commun";
import { useAvis } from "./fabrication/Avis";
import { FriseEtapes } from "./fabrication/commun";
import { VisionneusePlanches } from "./fabrication/Planches";
import { useFicheAtelier } from "./fabrication/requetes";
import { grouper, SectionsAtelier } from "./fabrication/Sections";

function retour() {
  if (window.history.length > 1) window.history.back();
  else aller("/videos", { replace: true });
}

function BoutonRetour({ flottant }: { flottant: boolean }) {
  return (
    <button
      type="button"
      aria-label="Retour"
      onClick={retour}
      className={
        flottant
          ? "absolute top-2 left-2 z-10 flex size-11 items-center justify-center rounded-full bg-voile text-white backdrop-blur-md transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]"
          : "mb-3 flex size-11 items-center justify-center rounded-full bg-surface-2 transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]"
      }
    >
      <ChevronLeft size={26} aria-hidden />
    </button>
  );
}

const HAUTEUR_LECTEUR = { height: "min(62dvh, calc((100vw - 2rem) * 16 / 9))", maxHeight: "62dvh" } as const;

/** En haut : la dernière version en lecteur 9:16, sinon la dernière planche en grand, sinon rien. */
function Haut({ fiche, ouvrirPlanches }: { fiche: FicheAtelier; ouvrirPlanches: () => void }) {
  const version = fiche.versions[0];
  const planche = fiche.fichiers.find((f) => f.categorie === "planche");
  if (version) {
    return (
      <div className="relative mx-auto w-fit max-w-full">
        <div className="relative mx-auto aspect-[9/16] max-w-full overflow-hidden rounded-carte bg-black" style={HAUTEUR_LECTEUR}>
          <video key={version.id} src={`${version.url}#t=0.1`} controls playsInline preload="metadata" className="size-full bg-black object-contain" />
        </div>
        <BoutonRetour flottant />
      </div>
    );
  }
  if (planche) {
    return (
      <div className="relative">
        <button type="button" onClick={ouvrirPlanches} className="block w-full overflow-hidden rounded-carte bg-surface-2" aria-label={`Agrandir ${planche.libelle}`}>
          <img src={planche.url} alt={planche.libelle} className="mx-auto block max-h-[62dvh] w-full object-contain" />
        </button>
        <BoutonRetour flottant />
      </div>
    );
  }
  return <BoutonRetour flottant={false} />;
}

function SessionsAuTravail({ ids }: { ids: string[] }) {
  const atelier = useAtelier().data;
  if (!atelier) return null;
  const toutes = new Map<string, Session>();
  for (const s of [...atelier.historique, ...atelier.en_cours]) toutes.set(s.id, s);
  const actives = ids.map((id) => toutes.get(id)).filter((s): s is Session => Boolean(s && (s.vivante || s.attend_reponse)));
  if (actives.length === 0) return null;
  return (
    <ListeGroupee>
      {actives.map((s) => (
        <LigneListe
          key={s.id}
          href={`/sessions/${s.id}`}
          gauche={s.attend_reponse && !s.vivante ? <Bell size={18} className="text-attention" aria-label="Te attend" /> : <ArcVivant />}
          titre={<span className="block truncate font-semibold">{s.titre}</span>}
          detail={<span className="block truncate">{s.dernier_evenement || "Démarrage…"}</span>}
          chevron
        />
      ))}
    </ListeGroupee>
  );
}

function Chargement() {
  return (
    <div aria-busy className="flex flex-col gap-3">
      <Squelette className="mx-auto aspect-[9/16] max-w-full rounded-carte" />
      <Squelette className="h-7 w-3/4" />
      <Squelette className="h-10 w-full" />
      <Squelette className="h-40 w-full" />
    </div>
  );
}

function Contenu({ fiche }: { fiche: FicheAtelier }) {
  const chaines = useQuery(optionsChaines).data;
  const [haut, setHaut] = useState(false);
  const e = fiche.episode;
  const publie = e.episode_publie;
  const { contexte, feuille } = useAvis({ atelier: fiche, chaine: e.chaine, episode: publie?.chaine === e.chaine ? publie.dossier : null });
  const groupes = grouper(fiche);
  const libelleChaine = chaines?.find((c) => c.nom === e.chaine)?.libelle ?? e.chaine;

  return (
    <div className="flex flex-col gap-4">
      <Haut fiche={fiche} ouvrirPlanches={() => setHaut(true)} />

      <header className="pt-1">
        <h1 className="text-titre font-bold break-words">{e.titre}</h1>
        <p className="mt-1 truncate text-corps-2 text-texte-2">{[e.serie, libelleChaine].filter(Boolean).join(" · ")}</p>
        <p className="mt-1 text-corps-2 text-texte-2">Modifié {relatif(e.modifie_le)}</p>
      </header>

      <FriseEtapes etape={e.etape} />

      <SessionsAuTravail ids={e.sessions} />

      {publie && (
        <ListeGroupee>
          <LigneListe href={`/video/${publie.chaine}/${publie.dossier}`} titre={<span className="font-semibold text-accent">Voir la vidéo publiée</span>} chevron />
        </ListeGroupee>
      )}

      <SectionsAtelier groupes={groupes} ctx={contexte} />
      {groupes.planches.length + groupes.audios.length + groupes.versions.length + groupes.documents.length === 0 && (
        <p className="py-6 text-center text-corps text-texte-2">Aucun fichier pour l'instant : ils apparaissent ici dès que la session les produit.</p>
      )}

      {haut && groupes.planches.length > 0 && <VisionneusePlanches planches={groupes.planches} depart={0} ctx={contexte} onFermer={() => setHaut(false)} />}
      {feuille}
    </div>
  );
}

export default function Fabrication({ params }: { params: Record<string, string | undefined> }) {
  const code = params.code ?? "";
  const requete = useFicheAtelier(code);
  const fiche = requete.data;
  return (
    <Page titre={fiche?.episode.titre ?? "Fabrication"} sansBarre onRafraichir={() => requete.refetch()} enTete={<div aria-hidden className="h-0" />}>
      {requete.isPending ? (
        <>
          <BoutonRetour flottant={false} />
          <Chargement />
        </>
      ) : !fiche ? (
        <>
          <BoutonRetour flottant={false} />
          <EtatErreur erreur={requete.error} onReessayer={() => void requete.refetch()} titre="Impossible de charger l'atelier" />
        </>
      ) : (
        <Contenu fiche={fiche} />
      )}
    </Page>
  );
}
