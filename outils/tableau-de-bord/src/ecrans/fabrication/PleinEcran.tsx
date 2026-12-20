import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

/** Calque plein écran noir (visionneuse de planche, lecteur de version) : fermeture, titre, pied d'actions. Sous les feuilles (z-30 < z-40). */
export function PleinEcran({ titre, droite, pied, onFermer, onPrecedent, onSuivant, children }: { titre: string; droite?: ReactNode; pied?: ReactNode; onFermer: () => void; onPrecedent?: () => void; onSuivant?: () => void; children: ReactNode }) {
  useEffect(() => {
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer();
      if (e.key === "ArrowLeft") onPrecedent?.();
      if (e.key === "ArrowRight") onSuivant?.();
    };
    window.addEventListener("keydown", touche);
    return () => {
      document.body.style.overflow = precedent;
      window.removeEventListener("keydown", touche);
    };
  }, [onFermer, onPrecedent, onSuivant]);

  return (
    <div role="dialog" aria-modal="true" aria-label={titre} className="fixed inset-0 z-30 flex flex-col bg-black text-white">
      <div className="flex shrink-0 items-center gap-2 px-2 pb-1" style={{ paddingTop: "calc(env(safe-area-inset-top) + 8px)" }}>
        <button type="button" aria-label="Fermer" onClick={onFermer} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.92]">
          <X size={22} aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate text-corps-2 font-semibold">{titre}</p>
        {droite}
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
      {pied && (
        <div className="shrink-0 bg-black px-4 pt-3" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          {pied}
        </div>
      )}
    </div>
  );
}
