import { useState } from "react";
import { Play } from "lucide-react";
import type { FichierFabrication } from "@shared/types";
import { relatif } from "../../lib/format";
import { BoutonAvis, BullesAvis, type ContexteAvis } from "./Avis";
import { octets, PastilleNouveau } from "./commun";
import { PleinEcran } from "./PleinEcran";

/** Versions de la vidéo, plus récente d'abord : 3 visibles, « Voir les N autres » ; toucher = lecteur plein écran. */
export function Versions({ versions, ctx, visibles = 3 }: { versions: FichierFabrication[]; ctx: ContexteAvis; visibles?: number }) {
  const [tout, setTout] = useState(false);
  const [lue, setLue] = useState<FichierFabrication | null>(null);
  const liste = tout ? versions : versions.slice(0, visibles);
  return (
    <>
      <ul className="flex flex-col gap-3">
        {liste.map((f, i) => (
          <li key={f.id} className="flex flex-col gap-2 rounded-carte border border-ligne bg-surface p-3">
            <div className="flex items-center gap-3">
              <button type="button" aria-label={`Lire ${f.libelle}`} onClick={() => setLue(f)} className="relative block aspect-[9/16] w-[60px] shrink-0 overflow-hidden rounded-lg bg-surface-2 active:opacity-80">
                <video src={`${f.url}#t=0.2`} preload="metadata" muted playsInline tabIndex={-1} className="pointer-events-none absolute inset-0 size-full object-cover" />
                <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-8 items-center justify-center rounded-full bg-voile text-white backdrop-blur-sm">
                    <Play size={14} fill="currentColor" strokeWidth={0} className="translate-x-px" />
                  </span>
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="truncate text-corps font-semibold">{f.libelle}</span>
                  {f.nouveau && <PastilleNouveau />}
                </p>
                <p className="truncate text-corps-2 text-texte-2">
                  {i === 0 && !tout ? "Dernière · " : ""}
                  {relatif(f.modifie_le)} · <span className="chiffres">{octets(f.taille_o)}</span>
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <BoutonAvis f={f} ctx={ctx} />
            </div>
            <BullesAvis f={f} ctx={ctx} />
          </li>
        ))}
      </ul>
      {versions.length > visibles && (
        <button type="button" onClick={() => setTout((t) => !t)} aria-expanded={tout} className="mt-1 min-h-cible text-corps-2 font-semibold text-accent active:opacity-70">
          {tout ? "Voir moins" : `Voir les ${versions.length - visibles} autres`}
        </button>
      )}
      {lue && <LecteurVersion f={lue} ctx={ctx} onFermer={() => setLue(null)} />}
    </>
  );
}

/** Lecteur plein écran d'une version (iOS : `playsInline`, pas de bascule en plein écran natif forcée). */
export function LecteurVersion({ f, ctx, onFermer }: { f: FichierFabrication; ctx: ContexteAvis; onFermer: () => void }) {
  return (
    <PleinEcran titre={f.libelle} onFermer={onFermer} pied={<BoutonAvis f={f} ctx={ctx} sombre className="w-full justify-center" />}>
      <video key={f.url} src={f.url} controls autoPlay playsInline className="absolute inset-0 size-full bg-black object-contain" />
    </PleinEcran>
  );
}
