import { useState } from "react";
import { Play } from "lucide-react";
import { cx } from "../lib/cx";

/** Vignette 9:16. La largeur se donne par `className` (ex. « w-[84px] »). Chargement différé, fond surface-2 tant que l'image n'est pas là. */
export function Vignette({ src, alt = "", lecture = false, className }: { src?: string | null; alt?: string; lecture?: boolean; className?: string }) {
  const [casse, setCasse] = useState(false);
  return (
    <div className={cx("relative aspect-[9/16] shrink-0 overflow-hidden rounded-vignette bg-surface-2", className)}>
      {src && !casse && <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setCasse(true)} className="absolute inset-0 size-full object-cover" />}
      {lecture && (
        <span aria-hidden className="absolute bottom-2 left-2 flex size-9 items-center justify-center rounded-full bg-voile text-white backdrop-blur-sm">
          <Play size={16} fill="currentColor" strokeWidth={0} className="translate-x-px" />
        </span>
      )}
    </div>
  );
}
