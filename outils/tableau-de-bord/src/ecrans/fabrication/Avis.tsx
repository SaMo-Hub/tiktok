import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, Film, MessageSquare, Volume2 } from "lucide-react";
import type { FicheAtelier, FichierFabrication, RetourFichier } from "@shared/types";
import { Bouton } from "../../ui/Bouton";
import { Feuille } from "../../ui/Feuille";
import { cx } from "../../lib/cx";
import { envoyer, messageErreur } from "../../lib/api";
import { relatif } from "../../lib/format";
import { cles } from "../../lib/requetes";

/** Ce que les listes de fichiers ont besoin pour afficher et demander un avis. */
export interface ContexteAvis {
  retours: RetourFichier[];
  /** `null` = avis sur l'épisode entier. */
  ouvrir: (fichier: FichierFabrication | null) => void;
}

export function avisDe(ctx: ContexteAvis, f: FichierFabrication | null): RetourFichier[] {
  return ctx.retours.filter((r) => (f ? r.fichier === f.chemin : !r.fichier)).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** État + feuille « Mon avis » d'un épisode d'atelier. `episode` = dossier publié, s'il existe. */
export function useAvis({ atelier, chaine, episode }: { atelier: FicheAtelier; chaine: string; episode?: string | null }): { contexte: ContexteAvis; feuille: ReactNode } {
  const [cible, setCible] = useState<{ fichier: FichierFabrication | null } | null>(null);
  const contexte: ContexteAvis = { retours: atelier.retours, ouvrir: (fichier) => setCible({ fichier }) };
  const feuille = <FeuilleAvis cible={cible} code={atelier.episode.code} chaine={chaine} episode={episode ?? undefined} onFermer={() => setCible(null)} />;
  return { contexte, feuille };
}

function ApercuFichier({ f }: { f: FichierFabrication | null }) {
  if (!f) {
    return (
      <div className="flex items-center gap-3 rounded-vignette bg-surface-2 p-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-vignette bg-surface-3 text-texte-2">
          <MessageSquare size={22} aria-hidden />
        </span>
        <p className="text-corps font-semibold">Tout l'épisode</p>
      </div>
    );
  }
  const Icone = f.type === "audio" ? Volume2 : f.type === "video" ? Film : FileText;
  return (
    <div className="flex items-center gap-3 rounded-vignette bg-surface-2 p-3">
      {f.type === "image" ? (
        <img src={f.url} alt="" className="size-14 shrink-0 rounded-lg bg-surface-3 object-cover" />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-vignette bg-surface-3 text-texte-2">
          <Icone size={22} aria-hidden />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-corps font-semibold">{f.libelle}</p>
        <p className="truncate text-legende text-texte-2">{f.nom}</p>
      </div>
    </div>
  );
}

function FeuilleAvis({ cible, code, chaine, episode, onFermer }: { cible: { fichier: FichierFabrication | null } | null; code: string; chaine: string; episode?: string; onFermer: () => void }) {
  const client = useQueryClient();
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const fermer = () => {
    onFermer();
    setMessage(null);
  };
  const valider = async () => {
    const propre = texte.trim();
    if (!propre) {
      setMessage("Écris quelques mots avant d'envoyer.");
      return;
    }
    setMessage(null);
    setEnvoi(true);
    try {
      await envoyer("/api/retours", { chaine, code, episode, fichier: cible?.fichier?.chemin, texte: propre });
      toast.success("Avis envoyé : la session le lira avant sa prochaine étape", { duration: 5000 });
      setTexte("");
      onFermer();
      await Promise.all([client.invalidateQueries({ queryKey: cles.fabrication }), client.invalidateQueries({ queryKey: ["video"] })]);
    } catch (e) {
      toast.error(messageErreur(e), { duration: 7000 });
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Feuille
      ouverte={cible !== null}
      onFermer={fermer}
      titre="Mon avis"
      description="Écris ton avis sur ce fichier ; la session de fabrication le lira avant sa prochaine étape."
      pied={
        <Bouton pleine chargement={envoi} onClick={() => void valider()}>
          {envoi ? "Envoi…" : "Envoyer l'avis"}
        </Bouton>
      }
    >
      <div className="flex flex-col gap-3">
        {cible && <ApercuFichier f={cible.fichier} />}
        <label className="block">
          <span className="sr-only">Mon avis</span>
          <textarea
            value={texte}
            onChange={(e) => {
              setTexte(e.target.value);
              if (message) setMessage(null);
            }}
            rows={5}
            placeholder={cible?.fichier ? "Ce que j'en pense, ce qu'il faut changer…" : "Mon avis sur l'épisode…"}
            className="block min-h-32 w-full resize-y rounded-carte border border-ligne bg-surface-2 p-4 text-texte placeholder:text-texte-3"
          />
        </label>
        {message && (
          <p role="alert" className="text-corps-2 text-erreur">
            {message}
          </p>
        )}
      </div>
    </Feuille>
  );
}

/** Pilule « Mon avis (n) » : 44 px. */
export function BoutonAvis({ f, ctx, className, sombre = false }: { f: FichierFabrication | null; ctx: ContexteAvis; className?: string; sombre?: boolean }) {
  const n = avisDe(ctx, f).length;
  return (
    <button
      type="button"
      onClick={() => ctx.ouvrir(f)}
      className={cx(
        "inline-flex min-h-cible shrink-0 items-center gap-1.5 rounded-controle px-4 text-corps-2 font-semibold transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]",
        sombre ? "bg-white/15 text-white" : "bg-surface-2 text-texte",
        className,
      )}
    >
      <MessageSquare size={18} aria-hidden />
      Mon avis
      {n > 0 && <span className="chiffres opacity-70">({n})</span>}
    </button>
  );
}

/** Bulles des avis déjà donnés sur un fichier : les 2 plus récents, le reste derrière « Voir les N avis ». */
export function BullesAvis({ f, ctx, max = 2 }: { f: FichierFabrication | null; ctx: ContexteAvis; max?: number }) {
  const [tout, setTout] = useState(false);
  const liste = avisDe(ctx, f);
  if (liste.length === 0) return null;
  const visibles = tout ? liste : liste.slice(0, max);
  return (
    <div className="flex flex-col gap-2">
      {visibles.map((r, i) => (
        <div key={`${r.date}-${i}`} className="rounded-vignette bg-surface-2 px-3.5 py-2.5">
          <p className="text-legende text-texte-2">{relatif(r.date)}</p>
          <p className="text-corps-2 break-words whitespace-pre-line">{r.texte}</p>
        </div>
      ))}
      {liste.length > max && (
        <button type="button" onClick={() => setTout((t) => !t)} className="min-h-cible self-start text-corps-2 font-semibold text-accent active:opacity-70">
          {tout ? "Voir moins" : `Voir les ${liste.length} avis`}
        </button>
      )}
    </div>
  );
}
