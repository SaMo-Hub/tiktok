import { useState } from "react";
import { cx } from "../lib/cx";

function teinte(texte: string): number {
  let h = 0;
  for (let i = 0; i < texte.length; i++) h = (h * 31 + texte.charCodeAt(i)) % 360;
  return h;
}

/** Note TikTok simplifiée (pas de pictogramme de marque dans lucide). */
function NoteTikTok({ taille }: { taille: number }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} fill="currentColor" aria-hidden>
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

/** Avatar de compte : image si elle charge, sinon initiale sur une couleur dérivée du pseudo. `tiktok` ajoute la pastille noire en bas à droite. */
export function Avatar({ src, pseudo, taille = 40, tiktok = false, className }: { src?: string | null; pseudo: string; taille?: number; tiktok?: boolean; className?: string }) {
  const [casse, setCasse] = useState(false);
  const nom = pseudo.replace(/^@/, "");
  const h = teinte(nom);
  const pastille = Math.round(taille * 0.42);
  return (
    <span className={cx("relative inline-flex shrink-0", className)} style={{ width: taille, height: taille }}>
      <span
        className="flex size-full items-center justify-center overflow-hidden rounded-full font-semibold"
        style={{ background: `oklch(0.5 0.1 ${h})`, color: "oklch(0.98 0 0)", fontSize: taille * 0.42 }}
        aria-hidden={!src}
      >
        {src && !casse ? (
          <img src={src} alt={nom} loading="lazy" decoding="async" onError={() => setCasse(true)} className="size-full object-cover" />
        ) : (
          (nom[0] ?? "?").toUpperCase()
        )}
      </span>
      {tiktok && (
        <span
          className="absolute -right-0.5 -bottom-0.5 flex items-center justify-center rounded-full border-2 border-surface bg-black text-white"
          style={{ width: pastille + 4, height: pastille + 4 }}
        >
          <NoteTikTok taille={pastille * 0.6} />
        </span>
      )}
    </span>
  );
}
