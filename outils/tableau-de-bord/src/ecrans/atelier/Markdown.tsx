import type { ReactNode } from "react";
import { cx } from "../../lib/cx";

/** Markdown léger maison, sans dépendance : gras, `code`, *italique*, titres (en gras), listes, blocs de code. */

const JETONS = /(\*\*[^*]+?\*\*|`[^`\n]+`|\*[^*\s][^*\n]*?\*)/g;

export function Inline({ texte }: { texte: string }): ReactNode {
  const parties = texte.split(JETONS);
  return parties.map((p, i) => {
    if (!p) return null;
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i} className="font-semibold"><Inline texte={p.slice(2, -2)} /></strong>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2) return <code key={i} className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] break-words">{p.slice(1, -1)}</code>;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <span key={i}>{p}</span>;
  });
}

type Bloc = { t: "p"; l: string[] } | { t: "ul" | "ol"; l: string[] } | { t: "code"; l: string[] } | { t: "h"; l: string[] };

function decouper(texte: string): Bloc[] {
  const blocs: Bloc[] = [];
  const lignes = texte.replace(/\r/g, "").split("\n");
  let i = 0;
  while (i < lignes.length) {
    const l = lignes[i];
    if (l.trim().startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lignes.length && !lignes[i].trim().startsWith("```")) code.push(lignes[i++]);
      i++;
      blocs.push({ t: "code", l: code });
    } else if (/^\s*[-*•]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lignes.length && /^\s*[-*•]\s+/.test(lignes[i])) items.push(lignes[i++].replace(/^\s*[-*•]\s+/, ""));
      blocs.push({ t: "ul", l: items });
    } else if (/^\s*\d+[.)]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lignes.length && /^\s*\d+[.)]\s+/.test(lignes[i])) items.push(lignes[i++].replace(/^\s*\d+[.)]\s+/, ""));
      blocs.push({ t: "ol", l: items });
    } else if (/^#{1,6}\s+/.test(l)) {
      blocs.push({ t: "h", l: [l.replace(/^#{1,6}\s+/, "")] });
      i++;
    } else if (l.trim() === "") {
      i++;
    } else {
      const para: string[] = [];
      while (i < lignes.length && lignes[i].trim() !== "" && !/^\s*([-*•]|\d+[.)])\s+/.test(lignes[i]) && !lignes[i].trim().startsWith("```") && !/^#{1,6}\s+/.test(lignes[i])) para.push(lignes[i++]);
      blocs.push({ t: "p", l: para });
    }
  }
  return blocs;
}

export function Markdown({ texte, className }: { texte: string; className?: string }) {
  return (
    <div className={cx("flex flex-col gap-3 text-corps break-words [overflow-wrap:anywhere]", className)}>
      {decouper(texte).map((b, i) => {
        switch (b.t) {
          case "code":
            return (
              <pre key={i} className="overflow-x-auto rounded-vignette bg-surface-2 p-3 font-mono text-legende whitespace-pre-wrap">
                {b.l.join("\n")}
              </pre>
            );
          case "ul":
          case "ol": {
            const Balise = b.t;
            return (
              <Balise key={i} className={cx("flex flex-col gap-1.5 pl-6", b.t === "ul" ? "list-disc" : "list-decimal")}>
                {b.l.map((x, k) => (
                  <li key={k}>
                    <Inline texte={x} />
                  </li>
                ))}
              </Balise>
            );
          }
          case "h":
            return (
              <p key={i} className="font-semibold">
                <Inline texte={b.l[0]} />
              </p>
            );
          default:
            return (
              <p key={i}>
                {b.l.map((x, k) => (
                  <span key={k}>
                    {k > 0 && <br />}
                    <Inline texte={x} />
                  </span>
                ))}
              </p>
            );
        }
      })}
    </div>
  );
}
