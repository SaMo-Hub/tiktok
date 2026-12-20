import { useState } from "react";
import { Bot, ChevronDown, CircleAlert, CircleCheck, CircleX, FileText, Pencil, Search, Terminal, Wrench } from "lucide-react";
import type { Evenement, Session } from "@shared/types";
import { cx } from "../../lib/cx";
import { argent, duree } from "../../lib/format";
import { Inline, Markdown } from "./Markdown";

function iconeOutil(e: Evenement) {
  const t = e.texte;
  if (e.type === "sous_agent") return Bot;
  if (/^Lit\b/.test(t)) return FileText;
  if (/^(Modifie|Écrit)\b/.test(t)) return Pencil;
  if (/^Lance\b/.test(t)) return Terminal;
  if (/^Cherche\b/.test(t)) return Search;
  return Wrench;
}

type Element = { genre: "un"; e: Evenement; cle: number } | { genre: "groupe"; es: Evenement[]; cle: number };

const estAction = (e: Evenement) => e.type === "outil" || e.type === "sous_agent";

/** Les actions consécutives (outils, sous-agents, et les erreurs qui les entrecoupent) se regroupent. */
export function regrouper(evts: Evenement[]): Element[] {
  const res: Element[] = [];
  let i = 0;
  while (i < evts.length) {
    if (estAction(evts[i])) {
      const debut = i;
      let j = i;
      let derniereAction = i;
      while (j < evts.length && (estAction(evts[j]) || evts[j].type === "erreur")) {
        if (estAction(evts[j])) derniereAction = j;
        j++;
      }
      const fin = derniereAction + 1; // une erreur finale reste hors groupe
      const bloc = evts.slice(debut, fin);
      if (bloc.length >= 2) res.push({ genre: "groupe", es: bloc, cle: debut });
      else res.push({ genre: "un", e: bloc[0], cle: debut });
      i = fin;
    } else {
      res.push({ genre: "un", e: evts[i], cle: i });
      i++;
    }
  }
  return res;
}

function LigneOutil({ e }: { e: Evenement }) {
  const [ouvert, setOuvert] = useState(false);
  const Icone = e.type === "erreur" ? CircleAlert : iconeOutil(e);
  const erreur = e.type === "erreur";
  const plus = Boolean(e.detail && e.detail.length > 0);
  return (
    <div className={cx("rounded-vignette", erreur ? "bg-erreur-fond text-erreur" : "text-texte-2")}>
      <button
        type="button"
        disabled={!plus}
        aria-expanded={plus ? ouvert : undefined}
        onClick={() => setOuvert((o) => !o)}
        className="flex min-h-9 w-full items-start gap-2.5 px-2 py-1.5 text-left text-corps-2 disabled:cursor-default"
      >
        <Icone size={16} className="mt-0.5 shrink-0" aria-hidden />
        <span className={cx("min-w-0 flex-1 [overflow-wrap:anywhere]", !ouvert && "line-clamp-2")}>
          <Inline texte={e.texte} />
        </span>
      </button>
      {ouvert && plus && <pre className="mx-2 mb-2 overflow-x-auto rounded-vignette bg-surface-2 p-2.5 font-mono text-legende whitespace-pre-wrap text-texte-2 [overflow-wrap:anywhere]">{e.detail}</pre>}
    </div>
  );
}

function Groupe({ es }: { es: Evenement[] }) {
  const [ouvert, setOuvert] = useState(false);
  const nbErreurs = es.filter((e) => e.type === "erreur").length;
  const nb = es.length - nbErreurs;
  return (
    <div>
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex min-h-cible w-full items-center gap-2 rounded-vignette px-2 text-left text-corps-2 text-texte-2 active:bg-surface-2"
      >
        <ChevronDown size={16} aria-hidden className={cx("shrink-0 transition-transform duration-(--duree-courte) ease-sortie", !ouvert && "-rotate-90")} />
        <span className="chiffres">{nb} actions</span>
        {nbErreurs > 0 && <span className="chiffres text-erreur">· {nbErreurs} {nbErreurs > 1 ? "erreurs" : "erreur"}</span>}
        {!ouvert && <span className="min-w-0 flex-1 truncate text-texte-3">{es[es.length - 1].texte.replace(/`/g, "")}</span>}
      </button>
      {ouvert && (
        <div className="flex flex-col pl-3">
          {es.map((e, i) => (
            <LigneOutil key={i} e={e} />
          ))}
        </div>
      )}
    </div>
  );
}

function Resultat({ e, s }: { e: Evenement; s: Session }) {
  const echec = /^Échec/.test(e.texte) || s.issue === "echec";
  const corps = e.texte.replace(/^(Terminé|Échec)\s*:\s*/, "");
  return (
    <div className={cx("rounded-carte p-4", echec ? "bg-erreur-fond" : "bg-succes-fond")}>
      <p className={cx("flex items-center gap-2 text-corps font-semibold", echec ? "text-erreur" : "text-succes")}>
        {echec ? <CircleX size={20} aria-hidden /> : <CircleCheck size={20} aria-hidden />}
        {echec ? "Échec" : "Terminé"}
      </p>
      {corps && (
        <div className="mt-2 text-texte">
          <Markdown texte={corps} className="text-corps-2" />
        </div>
      )}
      <p className="chiffres mt-2 text-legende text-texte-2">
        {duree((new Date(s.maj).getTime() - new Date(s.debut).getTime()) / 1000)}
        {s.cout_usd != null ? ` · ${argent(s.cout_usd, s.cout_estime)}` : ""}
      </p>
    </div>
  );
}

/** Fil lisible d'une session : texte de Claude, bulles de Sacha, actions regroupées, erreurs, résultat. */
export function FilSession({ evenements, session }: { evenements: Evenement[]; session: Session }) {
  const elements = regrouper(evenements);
  if (elements.length === 0) return <p className="py-10 text-center text-corps-2 text-texte-2">Aucun événement pour l'instant.</p>;
  return (
    <div className="flex flex-col gap-3 pt-2">
      {elements.map((el) => {
        if (el.genre === "groupe") return <Groupe key={el.cle} es={el.es} />;
        const e = el.e;
        switch (e.type) {
          case "texte":
            return <Markdown key={el.cle} texte={e.texte} />;
          case "utilisateur":
            return (
              <div key={el.cle} className="flex justify-end pl-10">
                <div className="max-w-full rounded-carte rounded-br-md bg-surface-2 px-4 py-2.5">
                  <Markdown texte={e.texte} className="text-corps-2" />
                </div>
              </div>
            );
          case "resultat":
            return <Resultat key={el.cle} e={e} s={session} />;
          default:
            return <LigneOutil key={el.cle} e={e} />;
        }
      })}
    </div>
  );
}
