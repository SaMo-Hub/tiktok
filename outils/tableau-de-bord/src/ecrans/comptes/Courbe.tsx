import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { FicheCompte } from "@shared/types";
import { jourCourt, nombre } from "../../lib/format";
import { cx } from "../../lib/cx";

const H = 188;
const MARGE = { haut: 14, bas: 28, gauche: 6, droite: 10 };

/**
 * Courbe des abonnés en SVG : aire légère + trait accent, axe minimal (premier et dernier jour, min et max),
 * points ronds sur les sauts. Toucher un point le sélectionne (`onChoisir`), cible de 44 px.
 */
export function Courbe({ points, sauts, choisi, onChoisir }: { points: FicheCompte["courbe"]; sauts: FicheCompte["sauts"]; choisi: string | null; onChoisir: (date: string | null) => void }) {
  const conteneur = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(342);

  useEffect(() => {
    const el = conteneur.current;
    if (!el) return;
    setLargeur(el.clientWidth || 342);
    const ro = new ResizeObserver(() => setLargeur(el.clientWidth || 342));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const calc = useMemo(() => {
    if (points.length === 0) return null;
    const t = points.map((p) => new Date(`${p.date}T12:00:00Z`).getTime());
    const v = points.map((p) => p.abonnes);
    const [t0, t1] = [t[0], t[t.length - 1]];
    let [mn, mx] = [Math.min(...v), Math.max(...v)];
    if (mn === mx) {
      mn -= 1;
      mx += 1;
    }
    const marge = (mx - mn) * 0.08;
    mn -= marge;
    mx += marge;
    const w = largeur - MARGE.gauche - MARGE.droite;
    const h = H - MARGE.haut - MARGE.bas;
    const x = (ms: number) => MARGE.gauche + (t1 === t0 ? w / 2 : ((ms - t0) / (t1 - t0)) * w);
    const y = (val: number) => MARGE.haut + (1 - (val - mn) / (mx - mn)) * h;
    const xy = points.map((_, i) => [x(t[i]), y(v[i])] as const);
    const ligne = xy.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
    const aire = `${ligne} L${xy[xy.length - 1][0].toFixed(1)} ${H - MARGE.bas} L${xy[0][0].toFixed(1)} ${H - MARGE.bas} Z`;
    const parDate = new Map(points.map((p, i) => [p.date, xy[i]]));
    return { ligne, aire, parDate, min: Math.min(...v), max: Math.max(...v), xy };
  }, [points, largeur]);

  if (!calc || points.length < 2) {
    return <p className="py-10 text-center text-corps-2 text-texte-2">Pas assez de points pour tracer une courbe : il en faut au moins deux jours de relevé.</p>;
  }

  const clavier = (e: KeyboardEvent, date: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChoisir(choisi === date ? null : date);
    }
  };

  const dernier = calc.xy[calc.xy.length - 1];
  return (
    <div ref={conteneur} className="w-full">
      <svg width={largeur} height={H} viewBox={`0 0 ${largeur} ${H}`} role="img" aria-label={`Abonnés du ${jourCourt(points[0].date)} au ${jourCourt(points[points.length - 1].date)} : de ${nombre(points[0].abonnes)} à ${nombre(points[points.length - 1].abonnes)}`} className="block overflow-visible">
        <line x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={H - MARGE.bas} y2={H - MARGE.bas} className="stroke-ligne-forte" strokeWidth={1} />
        <path d={calc.aire} className="fill-accent-fond" opacity={0.75} />
        <path d={calc.ligne} fill="none" className="stroke-accent" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={dernier[0]} cy={dernier[1]} r={4} className="fill-accent stroke-surface" strokeWidth={2} />
        <text x={MARGE.gauche} y={H - 8} className="fill-texte-3 text-legende">
          {jourCourt(points[0].date)}
        </text>
        <text x={largeur - MARGE.droite} y={H - 8} textAnchor="end" className="fill-texte-3 text-legende">
          {jourCourt(points[points.length - 1].date)}
        </text>
        <text x={MARGE.gauche + 2} y={MARGE.haut - 2} className="chiffres fill-texte-3 text-legende">
          {nombre(calc.max)}
        </text>
        {sauts.map((s) => {
          const p = calc.parDate.get(s.date);
          if (!p) return null;
          const actif = choisi === s.date;
          return (
            <g
              key={s.date}
              role="button"
              tabIndex={0}
              aria-label={`Saut de ${s.gain} abonnés le ${jourCourt(s.date)}`}
              aria-pressed={actif}
              onClick={() => onChoisir(actif ? null : s.date)}
              onKeyDown={(e) => clavier(e, s.date)}
              className="cursor-pointer outline-none focus-visible:[&>circle:last-child]:stroke-accent"
            >
              <circle cx={p[0]} cy={p[1]} r={22} fill="transparent" />
              <circle cx={p[0]} cy={p[1]} r={actif ? 8 : 5.5} className={cx("stroke-surface", actif ? "fill-accent-plein" : "fill-accent")} strokeWidth={2.5} style={{ transition: "r var(--duree-appui) var(--ease-sortie)" }} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
