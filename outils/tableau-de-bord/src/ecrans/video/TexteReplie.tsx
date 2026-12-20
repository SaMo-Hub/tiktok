import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../lib/cx";

/** Texte replié à quelques lignes avec « Voir plus » (n'apparaît que s'il y a vraiment plus à voir). */
export function TexteReplie({ texte, lignes = 4, className }: { texte: string; lignes?: 4 | 6; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const [deborde, setDeborde] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !ouvert) setDeborde(el.scrollHeight > el.clientHeight + 1);
  }, [texte, ouvert]);
  return (
    <div>
      <p ref={ref} className={cx("text-corps break-words whitespace-pre-line", !ouvert && (lignes === 4 ? "line-clamp-4" : "line-clamp-6"), className)}>
        {texte}
      </p>
      {(deborde || ouvert) && (
        <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} className="min-h-cible text-corps-2 font-semibold text-accent active:opacity-70">
          {ouvert ? "Voir moins" : "Voir plus"}
        </button>
      )}
    </div>
  );
}

/** Section repliable (script) : l'en-tête est un bouton, le contenu s'affiche en police normale. */
export function SectionRepliable({ titre, children }: { titre: string; children: React.ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div className="rounded-carte border border-ligne bg-surface">
      <button type="button" aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left active:bg-surface-3 rounded-carte">
        <span className="text-corps font-semibold">{titre}</span>
        <ChevronDown size={20} aria-hidden className={cx("shrink-0 text-texte-2 transition-transform duration-(--duree-courte) ease-sortie", ouvert && "rotate-180")} />
      </button>
      {ouvert && <div className="border-t border-ligne px-4 py-3">{children}</div>}
    </div>
  );
}
