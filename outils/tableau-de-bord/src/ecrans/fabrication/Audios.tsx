import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { FichierFabrication } from "@shared/types";
import { relatif } from "../../lib/format";
import { BoutonAvis, BullesAvis, avisDe, type ContexteAvis } from "./Avis";
import { PastilleNouveau } from "./commun";

/** Un seul audio joue à la fois : le nouveau coupe l'ancien. */
let courant: HTMLAudioElement | null = null;

function temps(s: number): string {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const t = Math.floor(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

/** Lecteur compact : bouton lecture 44 px, barre de progression touchable (zone de 44 px), temps. */
export function LecteurAudio({ f }: { f: FichierFabrication }) {
  const ref = useRef<HTMLAudioElement>(null);
  const barre = useRef<HTMLDivElement>(null);
  const glisse = useRef(false);
  const [lecture, setLecture] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el && courant === el) courant = null;
    };
  }, []);

  const basculer = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      if (courant && courant !== el) courant.pause();
      courant = el;
      void el.play().catch(() => setLecture(false));
    } else el.pause();
  };
  const chercher = (clientX: number) => {
    const el = ref.current;
    const b = barre.current;
    if (!el || !b || !(d > 0)) return;
    const r = b.getBoundingClientRect();
    const part = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    el.currentTime = part * d;
    setT(part * d);
  };
  const part = d > 0 ? Math.min(1, t / d) : 0;

  return (
    <div className="flex items-center gap-2">
      <audio
        ref={ref}
        src={f.url}
        preload="metadata"
        onLoadedMetadata={(e) => setD(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onDurationChange={(e) => setD(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onTimeUpdate={(e) => !glisse.current && setT(e.currentTarget.currentTime)}
        onPlay={() => setLecture(true)}
        onPause={() => setLecture(false)}
        onEnded={() => {
          setLecture(false);
          setT(0);
        }}
      />
      <button
        type="button"
        aria-label={lecture ? `Mettre en pause ${f.libelle}` : `Écouter ${f.libelle}`}
        onClick={basculer}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-plein text-sur-accent transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]"
      >
        {lecture ? <Pause size={20} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={20} fill="currentColor" strokeWidth={0} className="translate-x-px" aria-hidden />}
      </button>
      <div
        ref={barre}
        role="slider"
        tabIndex={0}
        aria-label="Position de lecture"
        aria-valuemin={0}
        aria-valuemax={Math.round(d)}
        aria-valuenow={Math.round(t)}
        aria-valuetext={`${temps(t)} sur ${temps(d)}`}
        className="relative flex h-11 min-w-0 flex-1 cursor-pointer items-center"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => {
          glisse.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          chercher(e.clientX);
        }}
        onPointerMove={(e) => glisse.current && chercher(e.clientX)}
        onPointerUp={() => (glisse.current = false)}
        onPointerCancel={() => (glisse.current = false)}
        onKeyDown={(e) => {
          const el = ref.current;
          if (!el) return;
          if (e.key === "ArrowRight") el.currentTime = Math.min(d, el.currentTime + 5);
          if (e.key === "ArrowLeft") el.currentTime = Math.max(0, el.currentTime - 5);
        }}
      >
        <div className="h-1.5 w-full overflow-hidden rounded-controle bg-surface-3">
          <div className="h-full rounded-controle bg-accent-plein" style={{ width: `${part * 100}%` }} />
        </div>
        <span aria-hidden className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-plein shadow-flottante" style={{ left: `${part * 100}%` }} />
      </div>
      <span className="chiffres w-[5.5rem] shrink-0 text-right text-legende text-texte-2">
        {temps(t)} / {temps(d)}
      </span>
    </div>
  );
}

/** Une ligne par audio : libellé, lecteur compact, avis. */
export function ListeAudios({ audios, ctx }: { audios: FichierFabrication[]; ctx: ContexteAvis }) {
  return (
    <ul className="divide-y divide-ligne overflow-hidden rounded-carte border border-ligne bg-surface">
      {audios.map((f) => (
        <li key={f.id} className="flex flex-col gap-2 p-4">
          <div className="flex items-center gap-2">
            <p className="min-w-0 truncate text-corps font-semibold">{f.libelle}</p>
            {f.nouveau && <PastilleNouveau />}
            <span className="ml-auto shrink-0 text-legende text-texte-2">{relatif(f.modifie_le)}</span>
          </div>
          <LecteurAudio f={f} />
          <div className="flex items-start gap-2">
            <BoutonAvis f={f} ctx={ctx} />
          </div>
          {avisDe(ctx, f).length > 0 && <BullesAvis f={f} ctx={ctx} />}
        </li>
      ))}
    </ul>
  );
}
