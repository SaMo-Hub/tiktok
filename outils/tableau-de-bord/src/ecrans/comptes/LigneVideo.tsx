import { useState } from "react";
import { CornerDownRight, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import type { VideoCompte } from "@shared/types";
import { Bouton, Vignette } from "../../ui";
import { envoyer, messageErreur } from "../../lib/api";
import { aller } from "../../lib/hash";
import { cles } from "../../lib/requetes";
import { cx } from "../../lib/cx";
import { nombreCourt } from "../../lib/format";
import { nettoyerTitre } from "../idees/actions";
import { decimal } from "./aide";

const enc = encodeURIComponent;
export const SEUIL_PERCE = 5;

/** « Titre » → « Titre, partie 2 » ; « Titre, partie 2 » → « Titre, partie 3 » (le tiret long est interdit dans un titre). */
export function titreSuite(titre: string): string {
  const base = nettoyerTitre(titre);
  const m = base.match(/^(.*), partie (\d+)$/i);
  return m ? `${m[1]}, partie ${Number(m[2]) + 1}` : `${base}, partie 2`;
}

export function LigneVideo({ rang, v, demo }: { rang: number; v: VideoCompte; demo: boolean }) {
  const client = useQueryClient();
  const [envoi, setEnvoi] = useState(false);
  const perce = v.ratio_mediane !== null && v.ratio_mediane >= SEUIL_PERCE;
  const peutSuivre = perce && Boolean(v.titre && v.chaine);
  const interne = v.chaine && v.episode ? `/video/${enc(v.chaine)}/${enc(v.episode)}` : null;
  const titre = v.titre ?? `Vidéo ${v.video_id.slice(-6)}`;

  const contenu = (
    <>
      <span className="chiffres w-5 shrink-0 text-center text-corps-2 text-texte-3">{rang}</span>
      <Vignette src={v.vignette} className="w-10" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-corps-2 font-semibold [overflow-wrap:anywhere]">{titre}</span>
        <span className="chiffres block text-legende text-texte-2">
          {nombreCourt(v.vues)} {v.vues > 1 ? "vues" : "vue"} · {nombreCourt(v.likes)} j'aime
        </span>
      </span>
      {v.ratio_mediane !== null && (
        <span className={cx("chiffres shrink-0 rounded-controle px-2.5 py-1 text-corps-2 font-semibold", perce ? "bg-succes-fond text-succes" : "text-texte-2")} title="Vues par rapport à la médiane du compte">
          ×{decimal(v.ratio_mediane)}
        </span>
      )}
    </>
  );
  const classes = "flex min-h-[4.5rem] items-center gap-3 px-4 py-3 active:bg-surface-3";

  async function suite() {
    const t = titreSuite(v.titre!);
    if (demo) {
      toast("Démo : rien n'est écrit", { description: t });
      return;
    }
    setEnvoi(true);
    try {
      await envoyer(`/api/idees/${enc(v.chaine!)}/ajouter`, { titre: t, tete: true });
      void client.invalidateQueries({ queryKey: cles.idees });
      toast.success("Ajouté en tête des idées", { description: t, action: { label: "Voir", onClick: () => aller(`/idees?c=${enc(v.chaine!)}`) } });
    } catch (e) {
      toast.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <li className="group/ligne relative">
      {interne ? (
        <Link href={interne} className={classes}>
          {contenu}
        </Link>
      ) : (
        <a href={v.lien} target="_blank" rel="noreferrer" className={classes} aria-label={`${titre} (ouvre TikTok)`}>
          {contenu}
          <ExternalLink size={14} className="shrink-0 text-texte-3" aria-hidden />
        </a>
      )}
      {peutSuivre && (
        <div className="px-4 pb-3 pl-[4.75rem]">
          <Bouton variante="secondaire" taille="pilule" icone={<CornerDownRight size={16} aria-hidden />} chargement={envoi} onClick={suite}>
            {envoi ? "Ajout…" : "Faire la suite"}
          </Bouton>
        </div>
      )}
      <span aria-hidden className="absolute right-0 bottom-0 left-4 h-px bg-ligne group-last/ligne:hidden" />
    </li>
  );
}
