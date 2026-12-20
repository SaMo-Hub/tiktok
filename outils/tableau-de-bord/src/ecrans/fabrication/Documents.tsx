import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import type { FichierFabrication } from "@shared/types";
import { cx } from "../../lib/cx";
import { relatif } from "../../lib/format";
import { Markdown } from "../atelier/Markdown";
import { avisDe, BoutonAvis, BullesAvis, type ContexteAvis } from "./Avis";
import { PastilleNouveau } from "./commun";
import { useTexteFichier } from "./requetes";

/** script.json → « Narrateur : phrase », lisible ; tout autre contenu est rendu tel quel. */
function scriptLisible(brut: string): string[] | null {
  try {
    const j = JSON.parse(brut) as { lignes?: unknown };
    if (!Array.isArray(j.lignes)) return null;
    return j.lignes.map((l) => (Array.isArray(l) ? `${l[0] === "narr" ? "" : `**${String(l[0])}** : `}${String(l[1] ?? "")}` : String(l))).filter(Boolean);
  } catch {
    return null;
  }
}

function Contenu({ f }: { f: FichierFabrication }) {
  const q = useTexteFichier(f.url, f.modifie_le, true);
  if (q.isPending) return <div aria-busy className="h-24 animate-[regie-pulse_1.6s_ease-in-out_infinite] rounded-vignette bg-surface-2" />;
  if (q.isError) return <p className="text-corps-2 text-erreur">{q.error.message}</p>;
  if (f.nom.endsWith(".json")) {
    const lignes = scriptLisible(q.data);
    if (lignes) {
      return (
        <div className="flex flex-col gap-2.5">
          {lignes.map((l, i) => (
            <Markdown key={i} texte={l} />
          ))}
        </div>
      );
    }
  }
  return <Markdown texte={q.data} />;
}

/** Documents repliés (plan de fabrication, script, reprise) : texte en police normale. */
export function Documents({ documents, ctx }: { documents: FichierFabrication[]; ctx: ContexteAvis }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-ligne overflow-hidden rounded-carte border border-ligne bg-surface">
      {documents.map((f) => {
        const o = ouvert === f.id;
        return (
          <li key={f.id}>
            <button type="button" aria-expanded={o} onClick={() => setOuvert(o ? null : f.id)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left active:bg-surface-3">
              <FileText size={20} className="shrink-0 text-texte-2" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-corps font-semibold">{f.libelle}</span>
                  {f.nouveau && <PastilleNouveau />}
                </span>
                <span className="block text-legende text-texte-2">{relatif(f.modifie_le)}{avisDe(ctx, f).length > 0 && ` · ${avisDe(ctx, f).length} avis`}</span>
              </span>
              <ChevronDown size={20} aria-hidden className={cx("shrink-0 text-texte-2 transition-transform duration-(--duree-courte) ease-sortie", o && "rotate-180")} />
            </button>
            {o && (
              <div className="flex flex-col gap-3 border-t border-ligne px-4 py-3">
                <Contenu f={f} />
                <div className="flex items-start">
                  <BoutonAvis f={f} ctx={ctx} />
                </div>
                <BullesAvis f={f} ctx={ctx} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
