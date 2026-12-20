import { useState } from "react";
import { BatteryCharging, BatteryMedium, Laptop } from "lucide-react";
import type { Machine } from "@shared/types";
import { Feuille, LigneListe, ListeGroupee } from "../../ui";
import { cx } from "../../lib/cx";
import { duree, nombre } from "../../lib/format";

const go = (n: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n)}`;

function resume(m: Machine): string {
  const morceaux = [`Mémoire ${go(m.memoire.utilisee_go)} / ${go(m.memoire.totale_go)} Go`, `${go(m.disque.libre_go)} Go libres`];
  morceaux.push(m.rendus.length === 0 ? "aucun rendu" : m.rendus.length === 1 ? "1 rendu" : `${m.rendus.length} rendus`);
  if (m.batterie?.pourcent != null) morceaux.push(`${m.batterie.pourcent} %`);
  return morceaux.join(" · ");
}

/** Section « Machines » : ligne point vert/gris, résumé, feuille de détail (rendus, batterie). */
export function Machines({ machines }: { machines: Machine[] }) {
  const [ouverte, setOuverte] = useState<Machine | null>(null);
  return (
    <>
      <ListeGroupee>
        {machines.map((m) => (
          <LigneListe
            key={m.id}
            gauche={<span aria-label={m.en_ligne ? "En ligne" : "Hors ligne"} className={cx("block size-2.5 rounded-full", m.en_ligne ? "bg-succes" : "bg-texte-3")} />}
            titre={<span className="block truncate font-semibold">{m.nom}</span>}
            detail={<span className="chiffres block">{resume(m)}</span>}
            onClick={() => setOuverte(m)}
            chevron
          />
        ))}
        <LigneListe gauche={<span className="block size-2.5 rounded-full bg-surface-3" />} titre={<span className="text-texte-3">PC portable</span>} detail="Bientôt" desactive />
      </ListeGroupee>
      <Feuille ouverte={ouverte !== null} onFermer={() => setOuverte(null)} titre={ouverte?.nom ?? "Machine"}>
        {ouverte && <DetailMachine m={ouverte} />}
      </Feuille>
    </>
  );
}

function DetailMachine({ m }: { m: Machine }) {
  const disqueBas = m.disque.libre_go < 15;
  return (
    <div className="flex flex-col gap-5 pb-2">
      <ListeGroupee ton="surface-2">
        <LigneListe titre="Mémoire" droite={<span className="chiffres text-corps-2 text-texte-2">{go(m.memoire.utilisee_go)} / {go(m.memoire.totale_go)} Go</span>} />
        <LigneListe titre="Disque libre" droite={<span className={cx("chiffres text-corps-2", disqueBas ? "text-attention" : "text-texte-2")}>{go(m.disque.libre_go)} Go sur {nombre(Math.round(m.disque.total_go))}</span>} />
        {m.batterie && (
          <LigneListe
            gauche={m.batterie.secteur ? <BatteryCharging size={18} aria-hidden /> : <BatteryMedium size={18} aria-hidden />}
            titre="Batterie"
            droite={
              <span className="chiffres text-corps-2 text-texte-2">
                {m.batterie.pourcent != null ? `${m.batterie.pourcent} %` : "—"} · {m.batterie.secteur ? "sur secteur" : "sur batterie"}
              </span>
            }
          />
        )}
      </ListeGroupee>
      <div>
        <h3 className="px-1 pb-2 text-corps-2 text-texte-2">Rendus en cours {m.rendus.length}</h3>
        {m.rendus.length === 0 ? (
          <p className="px-1 text-corps-2 text-texte-2">Aucun rendu ne tourne : le Mac est libre.</p>
        ) : (
          <ListeGroupee ton="surface-2">
            {m.rendus.map((r) => (
              <LigneListe
                key={r.pid}
                gauche={<Laptop size={18} className="text-texte-2" aria-hidden />}
                titre={<span className="block truncate text-corps-2 font-semibold">{r.commande}</span>}
                detail={<span className="chiffres">{duree(r.depuis_s)} · pid {r.pid}</span>}
              />
            ))}
          </ListeGroupee>
        )}
      </div>
    </div>
  );
}
