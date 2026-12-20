import { useState, type ReactNode } from "react";
import { Archive, Check, ChevronDown, LayoutGrid, Terminal } from "lucide-react";
import type { ResumeChaine } from "@shared/types";
import { cx } from "../lib/cx";
import { GENERAL, TOUTES, useChaineCourante } from "../lib/chaines";
import { Avatar } from "./Avatar";
import { Feuille } from "./Feuille";
import { ArcVivant } from "./Indicateurs";

function RondGris({ taille, children }: { taille: number; children: ReactNode }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-surface-3 text-texte-2" style={{ width: taille, height: taille }}>
      {children}
    </span>
  );
}

function AvatarChaine({ c, taille }: { c: ResumeChaine; taille: number }) {
  return <Avatar src={c.avatar} pseudo={c.libelle} taille={taille} />;
}

/** « 2 en fabrication · 1 prête · 3 programmées », les zéros sont omis. */
function compteurs(c: ResumeChaine): string {
  const m: string[] = [];
  if (c.en_fabrication) m.push(`${c.en_fabrication} en fabrication`);
  if (c.pretes) m.push(`${c.pretes} prête${c.pretes > 1 ? "s" : ""}`);
  if (c.programmees) m.push(`${c.programmees} programmée${c.programmees > 1 ? "s" : ""}`);
  return m.join(" · ");
}

/**
 * Pilule de choix de chaîne, en haut de chaque onglet : avatar + libellé + ⌄.
 * Ouvre une feuille du bas : chaînes actives (compteurs, point vivant), « Toutes les chaînes », « Tiktok général »,
 * puis « Archivées » repliées. Le choix vit dans `?c=` et dans le localStorage (voir `useChaineCourante`).
 */
export function SelecteurChaine({ className }: { className?: string }) {
  const { courante, resume, toutes, general, choisir, chaines } = useChaineCourante();
  const [ouverte, setOuverte] = useState(false);
  const [archives, setArchives] = useState(false);
  const libelle = toutes ? "Toutes les chaînes" : general ? "Tiktok général" : (resume?.libelle ?? courante);
  const choix = (v: string) => {
    setOuverte(false);
    choisir(v);
  };
  const total = chaines.actives.reduce((n, c) => n + c.en_fabrication, 0);
  const vivantesTotal = chaines.chaines.reduce((n, c) => n + c.sessions_vivantes, 0) + chaines.general.sessions_vivantes;

  const Ligne = ({ valeur, gauche, titre, detail, pied, vivant }: { valeur: string; gauche: ReactNode; titre: string; detail?: string; pied?: string; vivant?: boolean }) => {
    const actif = courante === valeur;
    return (
      <button
        type="button"
        role="option"
        aria-selected={actif}
        onClick={() => choix(valeur)}
        className={cx("group/ligne relative flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-surface-3", actif && "bg-surface-3")}
      >
        {gauche}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-corps font-semibold">{titre}</span>
          {detail && <span className="block truncate text-corps-2 text-texte-2">{detail}</span>}
          {pied && <span className="block truncate text-legende text-texte-2">{pied}</span>}
        </span>
        {vivant && <ArcVivant taille={14} />}
        {actif ? <Check size={20} className="shrink-0 text-accent" aria-label="Choisie" /> : <span className="w-5 shrink-0" aria-hidden />}
        <span aria-hidden className="absolute right-0 bottom-0 left-[68px] h-px bg-ligne group-last/ligne:hidden" />
      </button>
    );
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouverte}
        onClick={() => setOuverte(true)}
        className={cx(
          "inline-flex h-11 min-w-0 max-w-full items-center gap-2 rounded-full bg-surface-2 pr-3 pl-1.5 text-titre font-bold tracking-tight transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]",
          className,
        )}
      >
        {toutes ? (
          <RondGris taille={30}>
            <LayoutGrid size={16} aria-hidden />
          </RondGris>
        ) : general ? (
          <RondGris taille={30}>
            <Terminal size={16} aria-hidden />
          </RondGris>
        ) : resume ? (
          <AvatarChaine c={resume} taille={30} />
        ) : (
          <RondGris taille={30}>
            <LayoutGrid size={16} aria-hidden />
          </RondGris>
        )}
        <span className="min-w-0 truncate">{libelle}</span>
        <ChevronDown size={18} className="shrink-0 text-texte-2" aria-hidden />
      </button>

      <Feuille ouverte={ouverte} onFermer={() => setOuverte(false)} titre="Chaîne" description="Choisis la chaîne que montrent les cinq onglets.">
        <div role="listbox" aria-label="Chaîne" className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-carte bg-surface-2">
            {chaines.actives.map((c) => (
              <Ligne
                key={c.nom}
                valeur={c.nom}
                gauche={<AvatarChaine c={c} taille={40} />}
                titre={c.libelle}
                detail={c.compte_tiktok ? `@${c.compte_tiktok}` : undefined}
                pied={compteurs(c) || "Rien en cours"}
                vivant={c.sessions_vivantes > 0}
              />
            ))}
            {!chaines.pret && <p className="px-4 py-4 text-corps-2 text-texte-2">Chargement des chaînes…</p>}
          </div>
          <div className="overflow-hidden rounded-carte bg-surface-2">
            <Ligne
              valeur={TOUTES}
              gauche={<RondGris taille={40}><LayoutGrid size={20} aria-hidden /></RondGris>}
              titre="Toutes les chaînes"
              pied={total > 0 ? `${total} en fabrication` : "Vue d'ensemble"}
              vivant={vivantesTotal > 0}
            />
            <Ligne
              valeur={GENERAL}
              gauche={<RondGris taille={40}><Terminal size={20} aria-hidden /></RondGris>}
              titre="Tiktok général"
              detail="Sessions lancées à la racine"
              pied="Sessions seulement"
              vivant={chaines.general.sessions_vivantes > 0}
            />
          </div>
          {chaines.archivees.length > 0 && (
            <div className="overflow-hidden rounded-carte bg-surface-2">
              <button
                type="button"
                aria-expanded={archives}
                onClick={() => setArchives((a) => !a)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-surface-3"
              >
                <RondGris taille={40}>
                  <Archive size={20} aria-hidden />
                </RondGris>
                <span className="min-w-0 flex-1 text-corps font-semibold">Archivées</span>
                <span className="chiffres text-corps-2 text-texte-2">{chaines.archivees.length}</span>
                <ChevronDown size={18} className={cx("shrink-0 text-texte-3 transition-transform duration-(--duree-courte) ease-sortie", archives && "rotate-180")} aria-hidden />
              </button>
              {archives &&
                chaines.archivees.map((c) => (
                  <Ligne key={c.nom} valeur={c.nom} gauche={<AvatarChaine c={c} taille={40} />} titre={c.libelle} detail={c.compte_tiktok ? `@${c.compte_tiktok}` : "Arrêtée"} pied={compteurs(c) || undefined} />
                ))}
            </div>
          )}
        </div>
      </Feuille>
    </>
  );
}
