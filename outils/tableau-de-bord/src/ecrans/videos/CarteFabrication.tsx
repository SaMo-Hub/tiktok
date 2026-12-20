import { Link } from "wouter";
import type { EpisodeAtelier, EtapeFabrication } from "@shared/types";
import { ArcVivant } from "../../ui/Indicateurs";
import { Vignette } from "../../ui/Vignette";
import { relatif } from "../../lib/format";

const LIBELLE_ETAPE: Record<EtapeFabrication, string> = {
  script: "Script",
  voix: "Voix",
  planches: "Planches",
  rendu: "Rendu",
  finition: "Finition",
};

const DEUX_HEURES_MS = 2 * 3600_000;

/** Épisode d'atelier en cours de fabrication : vignette 9:16, titre, série, étape, ancienneté, point vivant, pastille « nouveau ». */
export function CarteFabrication({ episode: e, vivant, pseudo, className }: { episode: EpisodeAtelier; vivant: boolean; pseudo?: string | null; className?: string }) {
  const nouveau = Date.now() - Date.parse(e.modifie_le) < DEUX_HEURES_MS;
  return (
    <Link
      href={`/fabrication/${encodeURIComponent(e.code)}`}
      className={`flex gap-3 rounded-carte border border-ligne bg-surface p-4 text-left transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.99] ${className ?? ""}`}
    >
      <div className="min-w-0 flex-1">
        {pseudo && <p className="mb-1 truncate text-legende text-texte-2">{pseudo}</p>}
        <p className="line-clamp-2 text-corps font-bold break-words">{e.titre}</p>
        {e.serie && <p className="mt-0.5 truncate text-legende text-texte-2">{e.serie}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-attention-fond px-2.5 py-0.5 text-legende font-semibold text-attention">{LIBELLE_ETAPE[e.etape]}</span>
          {nouveau && <span className="rounded-full bg-accent-fond px-2.5 py-0.5 text-legende font-semibold text-accent">nouveau</span>}
        </div>
        <p className="mt-2 flex items-center gap-2 text-corps-2 text-texte-2">
          {vivant && <ArcVivant taille={14} className="shrink-0" />}
          <span className="chiffres truncate">modifié {relatif(e.modifie_le)}</span>
        </p>
      </div>
      <Vignette src={e.vignette} className="w-[72px] self-start" />
    </Link>
  );
}
