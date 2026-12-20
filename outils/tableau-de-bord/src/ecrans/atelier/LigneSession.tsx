import { Asterisk, Bell, CircleCheck, CircleX, MessageSquare } from "lucide-react";
import type { Session } from "@shared/types";
import { ArcVivant, LigneListe } from "../../ui";
import { argent, duree, relatif } from "../../lib/format";
import { cx } from "../../lib/cx";
import { dureeSession, libellePhase, lieuSession, sansMarkdown } from "./aide";

/** Ligne façon Orca : état à gauche, titre + durée, dernier événement, puis astérisque + lieu + phase. */
export function LigneSessionActive({ s, maintenant }: { s: Session; maintenant: number }) {
  const attend = s.attend_reponse && !s.vivante;
  return (
    <LigneListe
      href={`/sessions/${s.id}`}
      gauche={attend ? <Bell size={18} className="text-attention" aria-label="Te attend" /> : <ArcVivant />}
      titre={
        <span className="flex items-baseline gap-3">
          <span className="min-w-0 flex-1 truncate font-semibold">{s.titre}</span>
          <span className="chiffres shrink-0 text-corps-2 font-normal text-texte-2">{duree(dureeSession(s, maintenant))}</span>
        </span>
      }
      detail={<span className="block truncate">{sansMarkdown(s.dernier_evenement) || (attend ? "Attend ta réponse" : "Démarrage…")}</span>}
      pied={
        <span className="mt-0.5 flex items-center gap-1.5">
          <Asterisk size={14} strokeWidth={2.5} className="shrink-0 text-rappel" aria-hidden />
          <span className="min-w-0 truncate">{lieuSession(s)}</span>
          <span className="shrink-0 rounded-controle bg-surface-2 px-2 text-texte-2">{libellePhase(s)}</span>
        </span>
      }
    />
  );
}

/** Ligne de l'historique : issue, titre, date relative · durée · coût, raison d'échec en rouge. */
export function LigneSessionPassee({ s, maintenant }: { s: Session; maintenant: number }) {
  const echec = s.issue === "echec";
  const icone = echec ? <CircleX size={18} className="text-erreur" aria-label="Échec" /> : s.issue === "reussie" ? <CircleCheck size={18} className="text-succes" aria-label="Réussie" /> : <MessageSquare size={18} className="text-texte-3" aria-label="Session" />;
  const morceaux = [relatif(s.maj, maintenant), duree(dureeSession(s, maintenant))];
  if (s.cout_usd != null && s.cout_usd > 0) morceaux.push(argent(s.cout_usd, s.cout_estime));
  return (
    <LigneListe
      href={`/sessions/${s.id}`}
      gauche={icone}
      titre={<span className="block truncate font-semibold">{s.titre}</span>}
      detail={<span className="chiffres block truncate">{morceaux.join(" · ")}</span>}
      pied={
        echec && s.raison ? (
          <span className={cx("block truncate text-erreur")}>{s.raison}</span>
        ) : (
          <span className="flex items-center gap-1.5">
            <Asterisk size={14} strokeWidth={2.5} className="shrink-0 text-rappel" aria-hidden />
            <span className="truncate">{lieuSession(s)}</span>
          </span>
        )
      }
    />
  );
}
