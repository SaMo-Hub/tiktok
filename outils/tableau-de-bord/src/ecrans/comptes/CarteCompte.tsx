import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { FicheCompte } from "@shared/types";
import { Avatar, BarreProgression } from "../../ui";
import { nombre } from "../../lib/format";
import { aujourdhuiCle, arriveeLointaine, decimal, fourchette, libelleSerie, plusJours, rythmeActuel, rythmeNecessaire, ecartJours, jourMoisAnnee } from "./aide";

export function Jauge({ libelle, valeur, max }: { libelle: string; valeur: number | null; max: number }) {
  const atteint = valeur !== null && valeur >= max;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-corps-2">
        <span>{libelle}</span>
        <span className={atteint ? "chiffres font-semibold text-succes" : "chiffres text-texte-2"}>
          {valeur === null ? "—" : nombre(valeur)} / {nombre(max)}
        </span>
      </div>
      {atteint ? <><div role="progressbar" aria-label={libelle} aria-valuemin={0} aria-valuemax={max} aria-valuenow={max} className="h-1.5 w-full rounded-controle bg-succes" /><p className="mt-1 text-legende font-medium text-succes">Objectif atteint</p></> : <BarreProgression valeur={valeur ?? 0} max={max} libelle={libelle} />}
    </div>
  );
}

/** Phrase d'arrivée : fourchette de dates, ou « plus de 3 ans » avec le rythme qu'il faudrait pour 6 mois. */
export function PhraseArrivee({ c, objectif, court = false }: { c: FicheCompte; objectif: number; court?: boolean }) {
  const atteint = c.abonnes !== null && c.abonnes >= objectif;
  if (atteint || !arriveeLointaine(c.arrivee_abonnes)) {
    return (
      <p className="text-corps-2 text-texte-2">
        Arrivée estimée : <span className="text-texte">{fourchette(c.arrivee_abonnes, atteint)}</span>
      </p>
    );
  }
  const cible = plusJours(aujourdhuiCle(), 183);
  const besoin = c.abonnes === null ? null : rythmeNecessaire(c.abonnes, objectif, ecartJours(aujourdhuiCle(), cible));
  const actuel = rythmeActuel(c);
  return (
    <div className="text-corps-2 text-texte-2">
      <p>Au rythme actuel : plus de 3 ans</p>
      {besoin !== null && !court && (
        <p className="mt-1 text-texte">
          Pour {nombre(objectif)} abonnés d'ici le {jourMoisAnnee(cible)} : <span className="chiffres font-semibold">+{decimal(besoin)}</span> par jour{actuel && besoin / actuel > 20 ? <>, alors que le rythme actuel est presque nul</> : actuel ? <>, soit <span className="chiffres font-semibold">×{decimal(Math.round((besoin / actuel) * 10) / 10)}</span> le rythme actuel</> : null}.
        </p>
      )}
    </div>
  );
}

export function BandeauIntrouvable() {
  return (
    <p role="status" className="rounded-vignette bg-attention-fond px-3 py-2 text-corps-2 text-attention">
      Introuvable — renommé ?
    </p>
  );
}

/** Carte d'un compte : avatar, pseudo, série, deux jauges, arrivée estimée. */
export function CarteCompte({ c, href, objectifAbonnes, objectifVues }: { c: FicheCompte; href: string; objectifAbonnes: number; objectifVues: number }) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-4 rounded-carte border border-ligne bg-surface p-4 transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]"
    >
      <div className="flex items-center gap-3">
        <Avatar src={c.avatar} pseudo={c.pseudo} taille={48} tiktok />
        <div className="min-w-0 flex-1">
          <p className="truncate text-corps font-semibold">@{c.pseudo}</p>
          <p className="truncate text-corps-2 text-texte-2">{libelleSerie(c.chaine_actuelle)}</p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-texte-3" aria-hidden />
      </div>
      {c.introuvable && <BandeauIntrouvable />}
      {c.abonnes !== null ? (
        <>
          <Jauge libelle="Abonnés" valeur={c.abonnes} max={objectifAbonnes} />
          <Jauge libelle="Vues sur 30 jours" valeur={c.vues_30j} max={objectifVues} />
          <PhraseArrivee c={c} objectif={objectifAbonnes} />
        </>
      ) : (
        <p className="text-corps-2 text-texte-2">Pas encore de relevé pour ce compte.</p>
      )}
    </Link>
  );
}
