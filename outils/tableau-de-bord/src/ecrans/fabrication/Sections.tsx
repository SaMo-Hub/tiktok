import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { FicheAtelier, FichierFabrication } from "@shared/types";
import { EnTeteSection } from "../../ui/EnTeteSection";
import { cx } from "../../lib/cx";
import { AvisPlanches, Planches } from "./Planches";
import { ListeAudios } from "./Audios";
import { Versions } from "./Versions";
import { Documents } from "./Documents";
import { BoutonAvis, BullesAvis, type ContexteAvis } from "./Avis";
import { estAudio, estDocument, estPlanche } from "./commun";

export interface GroupesFabrication {
  planches: FichierFabrication[];
  audios: FichierFabrication[];
  documents: FichierFabrication[];
  versions: FichierFabrication[];
}

export function grouper(fiche: FicheAtelier): GroupesFabrication {
  return {
    planches: fiche.fichiers.filter(estPlanche),
    audios: fiche.fichiers.filter(estAudio),
    documents: fiche.fichiers.filter(estDocument),
    versions: fiche.versions,
  };
}

export const CorpsPlanches = ({ planches, ctx }: { planches: FichierFabrication[]; ctx: ContexteAvis }) => (
  <>
    <Planches planches={planches} ctx={ctx} />
    <AvisPlanches planches={planches} ctx={ctx} />
  </>
);

/** Écran d'atelier : quatre sections ouvertes (planches, voix et sons, versions, documents), puis l'avis sur l'épisode entier. */
export function SectionsAtelier({ groupes, ctx }: { groupes: GroupesFabrication; ctx: ContexteAvis }) {
  const { planches, audios, documents, versions } = groupes;
  return (
    <>
      {planches.length > 0 && (
        <section>
          <EnTeteSection gras="Planches" gris={String(planches.length)} petite />
          <CorpsPlanches planches={planches} ctx={ctx} />
        </section>
      )}
      {audios.length > 0 && (
        <section>
          <EnTeteSection gras="Voix et sons" gris={String(audios.length)} petite />
          <ListeAudios audios={audios} ctx={ctx} />
        </section>
      )}
      {versions.length > 0 && (
        <section>
          <EnTeteSection gras="Versions" gris={String(versions.length)} petite />
          <Versions versions={versions} ctx={ctx} />
        </section>
      )}
      {documents.length > 0 && (
        <section>
          <EnTeteSection gras="Documents" gris={String(documents.length)} petite />
          <Documents documents={documents} ctx={ctx} />
        </section>
      )}
      <section>
        <EnTeteSection gras="Sur l'épisode entier" petite />
        <div className="flex flex-col gap-3">
          <BullesAvis f={null} ctx={ctx} />
          <div className="flex items-start">
            <BoutonAvis f={null} ctx={ctx} />
          </div>
        </div>
      </section>
    </>
  );
}

/** Repli de la fiche vidéo : titre + compteur, contenu rendu à l'ouverture seulement. */
export function SousSection({ titre, nombre, children }: { titre: string; nombre: number; children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div>
      <button type="button" aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)} className="flex min-h-12 w-full items-center justify-between gap-3 text-left active:opacity-70">
        <span className="text-corps font-semibold">
          {titre} <span className="chiffres font-normal text-texte-2">({nombre})</span>
        </span>
        <ChevronDown size={20} aria-hidden className={cx("shrink-0 text-texte-2 transition-transform duration-(--duree-courte) ease-sortie", ouvert && "rotate-180")} />
      </button>
      {ouvert && <div className="pb-3">{children}</div>}
    </div>
  );
}
