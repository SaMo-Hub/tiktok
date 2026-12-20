import { Asterisk, Bell } from "lucide-react";
import { Link } from "wouter";
import type { Phase, Session } from "@shared/types";
import { ArcVivant } from "../../ui/Indicateurs";
import { duree, relatif } from "../../lib/format";

const LIBELLE_PHASE: Record<Phase, string> = {
  ecriture: "Écriture",
  fabrication: "Fabrication",
  relecture: "Relecture",
  titres: "Titres",
  episode: "Épisode",
};

function modele(m: string | null): string {
  return m ? m.charAt(0).toUpperCase() + m.slice(1) : "";
}

/** Étiquette de phase : « Fabrication · Sonnet » pour la production, « Session » pour une session interactive. */
export function etiquetteSession(s: Session): string {
  if (s.source === "interactive") return "Session";
  const phase = s.phase ? LIBELLE_PHASE[s.phase] : "Production";
  return s.modele ? `${phase} · ${modele(s.modele)}` : phase;
}

/**
 * Ligne de session façon Orca (liste « En cours ») : arc vivant ou cloche, titre, durée, dernier événement, chaîne + phase.
 * À placer dans une ListeGroupee. Version simple, partagée avec l'Atelier tant qu'il n'a pas la sienne.
 */
export function LigneSessionMini({ session: s }: { session: Session }) {
  const dossier = s.dossier_travail?.split("/").filter((x) => x && x !== ".").pop() ?? null;
  const lieu = s.chaine ?? dossier ?? "Racine Tiktok";
  const temps = s.vivante ? duree((Date.now() - Date.parse(s.debut)) / 1000) : relatif(s.maj);
  return (
    <Link href={`/sessions/${s.id}`} className="group/ligne relative flex w-full items-start gap-3 px-4 py-3 text-left active:bg-surface-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center">
        {s.attend_reponse ? (
          <Bell size={18} className="text-attention" aria-label="Attend ta réponse" />
        ) : s.vivante ? (
          <ArcVivant />
        ) : (
          <span aria-hidden className="size-4 rounded-full border-[2.5px] border-texte-3" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-corps font-semibold">{s.titre}</span>
          <span className="chiffres shrink-0 text-corps-2 text-texte-2">{temps}</span>
        </span>
        <span className="block truncate text-corps-2 text-texte-2">{s.dernier_evenement}</span>
        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-legende text-texte-2">
          <Asterisk size={14} strokeWidth={3} className="shrink-0 text-rappel" aria-hidden />
          <span className="truncate">{lieu}</span>
          <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5">{etiquetteSession(s)}</span>
        </span>
      </span>
      <span aria-hidden className="absolute right-0 bottom-0 left-[52px] h-px bg-ligne group-last/ligne:hidden" />
    </Link>
  );
}
