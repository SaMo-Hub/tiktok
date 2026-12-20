import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageSquare } from "lucide-react";
import type { FichierFabrication } from "@shared/types";
import { cx } from "../../lib/cx";
import { avisDe, BoutonAvis, BullesAvis, type ContexteAvis } from "./Avis";
import { PastilleNouveau } from "./commun";
import { PleinEcran } from "./PleinEcran";

/** Grille 2 colonnes d'aperçus ; toucher ouvre la visionneuse. */
export function Planches({ planches, ctx }: { planches: FichierFabrication[]; ctx: ContexteAvis }) {
  const [indice, setIndice] = useState<number | null>(null);
  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {planches.map((f, i) => {
          const n = avisDe(ctx, f).length;
          return (
            <li key={f.id}>
              <button type="button" onClick={() => setIndice(i)} className="block w-full text-left transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]">
                <span className="relative block aspect-square overflow-hidden rounded-vignette bg-surface-2">
                  <img src={f.url} alt={f.libelle} loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain" />
                  {f.nouveau && <PastilleNouveau className="absolute top-2 left-2 backdrop-blur-sm" />}
                  {n > 0 && (
                    <span className="chiffres absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-controle bg-voile px-2 py-0.5 text-legende text-white backdrop-blur-sm">
                      <MessageSquare size={12} aria-hidden />
                      {n}
                    </span>
                  )}
                </span>
                <span className="mt-1.5 block truncate px-0.5 text-corps-2">{f.libelle}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {indice !== null && <VisionneusePlanches planches={planches} depart={indice} ctx={ctx} onFermer={() => setIndice(null)} />}
    </>
  );
}

/** Image pleine taille, balayage gauche/droite entre planches, pincer pour zoomer (natif : touch-action pinch-zoom). */
export function VisionneusePlanches({ planches, depart, ctx, onFermer }: { planches: FichierFabrication[]; depart: number; ctx: ContexteAvis; onFermer: () => void }) {
  const [i, setI] = useState(Math.min(depart, planches.length - 1));
  const f = planches[i];
  const [chargee, setChargee] = useState<string | null>(null);
  const departX = useRef<{ x: number; y: number } | null>(null);
  const pointeurs = useRef(new Set<number>());

  const va = (pas: number) => setI((v) => Math.min(planches.length - 1, Math.max(0, v + pas)));
  if (!f) return null;
  const original = f.url_original ?? f.url;
  const derniere = avisDe(ctx, f)[0];

  return (
    <PleinEcran
      titre={f.libelle}
      droite={<span className="chiffres shrink-0 pr-3 text-corps-2 text-white/70">{i + 1} / {planches.length}</span>}
      onFermer={onFermer}
      onPrecedent={() => va(-1)}
      onSuivant={() => va(1)}
      pied={
        <div className="flex flex-col gap-2">
          {derniere && <p className="line-clamp-2 rounded-vignette bg-white/10 px-3.5 py-2 text-corps-2 break-words">{derniere.texte}</p>}
          <BoutonAvis f={f} ctx={ctx} sombre className="w-full justify-center" />
        </div>
      }
    >
      <div
        className="absolute inset-0"
        style={{ touchAction: "pinch-zoom" }}
        onPointerDown={(e) => {
          pointeurs.current.add(e.pointerId);
          departX.current = pointeurs.current.size === 1 ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerCancel={(e) => {
          pointeurs.current.delete(e.pointerId);
          departX.current = null;
        }}
        onPointerUp={(e) => {
          pointeurs.current.delete(e.pointerId);
          const d = departX.current;
          departX.current = null;
          if (!d) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) va(dx < 0 ? 1 : -1);
        }}
      >
        {/* l'aperçu réduit s'affiche tout de suite, la pleine taille le recouvre en arrivant */}
        <img src={f.url} alt="" aria-hidden draggable={false} className="absolute inset-0 size-full object-contain" />
        <img
          key={original}
          src={original}
          alt={f.libelle}
          draggable={false}
          onLoad={() => setChargee(original)}
          className={cx("absolute inset-0 size-full object-contain", chargee === original ? "opacity-100" : "opacity-0")}
        />
      </div>
      {i > 0 && (
        <button type="button" aria-label="Planche précédente" onClick={() => va(-1)} className="absolute top-1/2 left-2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 sm:flex">
          <ChevronLeft size={24} aria-hidden />
        </button>
      )}
      {i < planches.length - 1 && (
        <button type="button" aria-label="Planche suivante" onClick={() => va(1)} className="absolute top-1/2 right-2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 sm:flex">
          <ChevronRight size={24} aria-hidden />
        </button>
      )}
    </PleinEcran>
  );
}

/** Avis déjà donnés sur les planches : listés sous la grille pour ne pas surcharger les vignettes. */
export function AvisPlanches({ planches, ctx }: { planches: FichierFabrication[]; ctx: ContexteAvis }) {
  const avec = planches.filter((f) => avisDe(ctx, f).length > 0);
  if (avec.length === 0) return null;
  return (
    <div className="mt-3 flex flex-col gap-3">
      {avec.map((f) => (
        <div key={f.id}>
          <p className="px-0.5 pb-1 text-legende text-texte-2">{f.libelle}</p>
          <BullesAvis f={f} ctx={ctx} max={1} />
        </div>
      ))}
    </div>
  );
}
