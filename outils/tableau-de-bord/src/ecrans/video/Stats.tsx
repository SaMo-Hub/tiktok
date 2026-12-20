import { useId } from "react";
import type { FicheVideo } from "@shared/types";
import { dateHeure, jourCourt, nombre, nombreCourt } from "../../lib/format";

type Mesure = FicheVideo["stats"][number];

const TUILES: { cle: keyof Omit<Mesure, "date">; libelle: string }[] = [
  { cle: "vues", libelle: "Vues" },
  { cle: "likes", libelle: "J'aime" },
  { cle: "commentaires", libelle: "Commentaires" },
  { cle: "partages", libelle: "Partages" },
  { cle: "enregistrements", libelle: "Enregistrements" },
];

function Tuile({ libelle, valeur, variation }: { libelle: string; valeur: number; variation: number | null }) {
  return (
    <div className="rounded-carte border border-ligne bg-surface p-4">
      <p className="truncate text-corps-2 text-texte-2">{libelle}</p>
      <p className="chiffres text-titre font-bold">{nombre(valeur)}</p>
      {variation !== null && (
        <p className={`chiffres text-legende ${variation > 0 ? "text-succes" : "text-texte-2"}`}>
          {variation > 0 ? "+" : ""}
          {nombre(variation)}
        </p>
      )}
    </div>
  );
}

/** Courbe des vues : aire légère + trait accent, points ronds, axe minimal (première et dernière date). */
function CourbeVues({ points }: { points: Mesure[] }) {
  const id = useId();
  const L = 320;
  const H = 96;
  const m = 8;
  const t0 = Date.parse(points[0].date);
  const t1 = Date.parse(points[points.length - 1].date);
  const max = Math.max(1, ...points.map((p) => p.vues));
  const xy = points.map((p, i) => {
    const x = t1 === t0 ? (i === 0 ? m : L - m) : m + ((Date.parse(p.date) - t0) / (t1 - t0)) * (L - 2 * m);
    const y = H - m - (p.vues / max) * (H - 2 * m);
    return [x, y] as const;
  });
  const trait = xy.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const aire = `${trait} L${xy[xy.length - 1][0].toFixed(1)} ${H - m} L${xy[0][0].toFixed(1)} ${H - m} Z`;
  return (
    <div className="rounded-carte border border-ligne bg-surface p-4">
      <p className="text-corps-2 text-texte-2">Vues dans le temps</p>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-labelledby={id} className="mt-2 h-24 w-full overflow-visible">
        <title id={id}>{`Courbe des vues, de ${nombre(points[0].vues)} à ${nombre(points[points.length - 1].vues)}`}</title>
        <path d={aire} className="fill-accent-fond" />
        <path d={trait} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-accent" />
        {xy.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 4 : 2.5} className="fill-accent" />
        ))}
      </svg>
      <div className="chiffres mt-1 flex justify-between text-legende text-texte-2">
        <span>{jourCourt(points[0].date)}</span>
        <span>{jourCourt(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
}

/** Statistiques de la vidéo : tuiles 2 colonnes façon Buffer Insights + courbe des vues, ou un état vide. */
export function Stats({ stats }: { stats: FicheVideo["stats"] }) {
  const tri = [...stats].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  if (tri.length === 0) {
    return <p className="rounded-carte bg-surface-2 px-4 py-4 text-corps-2 text-texte-2">Les statistiques arrivent avec le premier relevé.</p>;
  }
  const dernier = tri[tri.length - 1];
  const avant = tri.length > 1 ? tri[tri.length - 2] : null;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-legende text-texte-2">Relevé du {dateHeure(dernier.date)}{avant ? ` · variation depuis le ${jourCourt(avant.date)}` : ""}</p>
      <div className="grid grid-cols-2 gap-3">
        {TUILES.map((t) => (
          <Tuile key={t.cle} libelle={t.libelle} valeur={dernier[t.cle]} variation={avant ? dernier[t.cle] - avant[t.cle] : null} />
        ))}
      </div>
      {tri.length > 1 ? <CourbeVues points={tri} /> : <p className="text-legende text-texte-2">La courbe apparaît au deuxième relevé ({nombreCourt(dernier.vues)} vues aujourd'hui).</p>}
    </div>
  );
}
