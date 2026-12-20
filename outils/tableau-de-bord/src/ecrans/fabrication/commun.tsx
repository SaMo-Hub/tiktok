import type { EtapeFabrication, FichierFabrication } from "@shared/types";
import { cx } from "../../lib/cx";

export const ETAPES: { id: EtapeFabrication; libelle: string }[] = [
  { id: "script", libelle: "Script" },
  { id: "voix", libelle: "Voix" },
  { id: "planches", libelle: "Planches" },
  { id: "rendu", libelle: "Rendu" },
  { id: "finition", libelle: "Finition" },
];

/** Étape en cours dans une frise de 5 points : faites = pleines, en cours = cerclée, à venir = grises. */
export function FriseEtapes({ etape }: { etape: EtapeFabrication }) {
  const courante = Math.max(0, ETAPES.findIndex((e) => e.id === etape));
  return (
    <ol aria-label={`Étape : ${ETAPES[courante].libelle}`} className="flex items-start">
      {ETAPES.map((e, i) => (
        <li key={e.id} aria-current={i === courante ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-1.5">
          {i > 0 && <span aria-hidden className={cx("absolute top-[7px] right-1/2 h-0.5 w-full", i <= courante ? "bg-accent-plein" : "bg-surface-3")} />}
          <span
            aria-hidden
            className={cx(
              "relative size-4 rounded-full border-2",
              i < courante && "border-accent-plein bg-accent-plein",
              i === courante && "border-accent-plein bg-fond ring-4 ring-accent-fond",
              i > courante && "border-surface-3 bg-fond",
            )}
          />
          <span className={cx("text-legende", i === courante ? "font-semibold text-texte" : "text-texte-2")}>{e.libelle}</span>
        </li>
      ))}
    </ol>
  );
}

/** Pastille « nouveau » : fichier modifié dans les 2 dernières heures. */
export function PastilleNouveau({ className }: { className?: string }) {
  return <span className={cx("inline-flex items-center rounded-controle bg-accent-fond px-2 text-legende font-semibold text-accent", className)}>nouveau</span>;
}

/** « 3,4 Mo ». */
export function octets(n: number): string {
  if (n < 1024) return `${n} o`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} Ko`;
  return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export const estPlanche = (f: FichierFabrication) => f.categorie === "planche";
export const estAudio = (f: FichierFabrication) => f.categorie === "voix" || f.categorie === "son";
export const estDocument = (f: FichierFabrication) => f.categorie === "document";
