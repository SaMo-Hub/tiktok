import { useEffect, useRef, type PointerEvent as EvtPointeur } from "react";
import { ChevronLeft } from "lucide-react";
import { BoutonIcone, Pilule } from "../../ui";
import { cx } from "../../lib/cx";

const SEUIL_PX = 56;

/**
 * En-tête collant d'une session : retour, titre balayable (gauche/droite = session voisine), « Arrêter ».
 * Dessous : « 2 / 5 » et des puces numérotées pour sauter directement. Flèches du clavier aussi.
 */
export function EnTeteSession({
  titre,
  ids,
  courant,
  onAller,
  onRetour,
  onArreter,
}: {
  titre: string;
  ids: string[];
  courant: number;
  onAller: (id: string) => void;
  onRetour: () => void;
  onArreter?: () => void;
}) {
  const zone = useRef<HTMLDivElement>(null);
  const geste = useRef({ id: -1, x0: 0, y0: 0, mode: "" as "" | "h" | "v", dx: 0 });
  const total = ids.length;
  const precedent = courant > 0 ? ids[courant - 1] : null;
  const suivant = courant >= 0 && courant < total - 1 ? ids[courant + 1] : null;

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null;
      if (cible && /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName)) return;
      if (e.key === "ArrowLeft" && precedent) onAller(precedent);
      if (e.key === "ArrowRight" && suivant) onAller(suivant);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [precedent, suivant, onAller]);

  const poser = (dx: number, anime: boolean) => {
    const el = zone.current;
    if (!el) return;
    el.style.transition = anime ? "transform var(--duree-moyenne) var(--ease-sortie), opacity var(--duree-moyenne) var(--ease-sortie)" : "none";
    el.style.transform = dx ? `translate3d(${dx}px,0,0)` : "";
    el.style.opacity = dx ? String(1 - Math.min(0.5, Math.abs(dx) / 160)) : "";
  };

  const bas = (e: EvtPointeur<HTMLDivElement>) => {
    geste.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mode: "", dx: 0 };
  };
  const bouge = (e: EvtPointeur<HTMLDivElement>) => {
    const g = geste.current;
    if (e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (!g.mode && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      g.mode = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      if (g.mode === "h") e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (g.mode !== "h") return;
    const permis = (dx < 0 && suivant) || (dx > 0 && precedent);
    g.dx = dx;
    poser(permis ? dx * 0.6 : dx * 0.15, false);
  };
  const fin = (e: EvtPointeur<HTMLDivElement>) => {
    const g = geste.current;
    if (e.pointerId !== g.id) return;
    geste.current.id = -1;
    if (g.mode !== "h") return;
    poser(0, true);
    if (g.dx <= -SEUIL_PX && suivant) onAller(suivant);
    else if (g.dx >= SEUIL_PX && precedent) onAller(precedent);
  };

  // fenêtre de puces autour de la session courante (jusqu'à 8)
  const taille = 9;
  const debut = Math.max(0, Math.min(courant - 3, total - taille));
  const fenetre = ids.slice(debut, debut + taille).map((id, k) => ({ id, n: debut + k + 1 }));

  return (
    <header className="sticky top-0 z-20 -mx-4 -mt-[calc(env(safe-area-inset-top)+12px)] border-b border-ligne bg-verre px-4 pt-[calc(env(safe-area-inset-top)+8px)] pb-1 backdrop-blur-xl lg:-mx-6 lg:px-6">
      <div className="flex items-center gap-1">
        <BoutonIcone libelle="Retour à l'atelier" icone={<ChevronLeft size={26} />} onClick={onRetour} className="-ml-2" />
        <div
          ref={zone}
          onPointerDown={bas}
          onPointerMove={bouge}
          onPointerUp={fin}
          onPointerCancel={fin}
          className="min-w-0 flex-1 touch-pan-y px-1 text-center select-none"
          aria-roledescription="Balayer pour changer de session"
        >
          <h1 className="truncate text-corps font-semibold">{titre}</h1>
          {total > 1 && courant >= 0 && <p className="chiffres text-legende text-texte-2">{courant + 1} / {total}</p>}
        </div>
        <div className="flex min-w-11 shrink-0 justify-end">
          {onArreter ? (
            <Pilule variante="secondaire" className="text-erreur" onClick={onArreter}>
              Arrêter
            </Pilule>
          ) : (
            <span className="block size-11" aria-hidden />
          )}
        </div>
      </div>
      {fenetre.length > 1 && (
        <nav aria-label="Sessions" className="mx-auto flex w-max max-w-full">
          {fenetre.map((p) => {
            const actif = p.id === ids[courant];
            return (
              <button
                key={p.id}
                type="button"
                aria-label={`Session ${p.n}`}
                aria-current={actif ? "true" : undefined}
                onClick={() => !actif && onAller(p.id)}
                className="flex size-11 shrink-0 items-center justify-center"
              >
                <span className={cx("chiffres flex size-7 items-center justify-center rounded-full text-legende font-semibold transition-colors duration-(--duree-appui)", actif ? "bg-accent-plein text-sur-accent" : "bg-surface-2 text-texte-2")}>{p.n}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
