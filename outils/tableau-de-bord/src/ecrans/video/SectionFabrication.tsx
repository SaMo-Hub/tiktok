import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { FicheAtelier } from "@shared/types";
import { SectionRepliable } from "./TexteReplie";
import { useAvis } from "../fabrication/Avis";
import { CorpsPlanches, grouper, SousSection } from "../fabrication/Sections";
import { ListeAudios } from "../fabrication/Audios";
import { Versions } from "../fabrication/Versions";

/** « Fabrication » en bas de la fiche d'une vidéo publiée : versions, planches, voix et sons (mêmes composants que l'atelier). */
export function SectionFabrication({ atelier, chaine, dossier }: { atelier: FicheAtelier; chaine: string; dossier: string }) {
  const { contexte, feuille } = useAvis({ atelier, chaine, episode: dossier });
  const g = grouper(atelier);
  return (
    <>
      <SectionRepliable titre="Fabrication">
        <div className="flex flex-col divide-y divide-ligne">
          {g.versions.length > 0 && (
            <SousSection titre="Versions" nombre={g.versions.length}>
              <Versions versions={g.versions} ctx={contexte} />
            </SousSection>
          )}
          {g.planches.length > 0 && (
            <SousSection titre="Planches" nombre={g.planches.length}>
              <CorpsPlanches planches={g.planches} ctx={contexte} />
            </SousSection>
          )}
          {g.audios.length > 0 && (
            <SousSection titre="Voix et sons" nombre={g.audios.length}>
              <ListeAudios audios={g.audios} ctx={contexte} />
            </SousSection>
          )}
          <Link href={`/fabrication/${atelier.episode.code}`} className="flex min-h-12 items-center justify-between gap-3 text-corps font-semibold text-accent active:opacity-70">
            Ouvrir l'atelier
            <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </SectionRepliable>
      {feuille}
    </>
  );
}
