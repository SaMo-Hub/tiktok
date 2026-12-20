// Transformation des lignes de journaux Claude (stream-json de production ou sessions interactives) en événements lisibles.
import { homedir } from "node:os";
import { RACINE } from "./config.ts";
import { abreger } from "./util.ts";
import type { Evenement } from "../shared/types.ts";

export type Source = "production" | "interactive";

function rel(p: unknown): string {
  if (typeof p !== "string") return "";
  let s = p;
  if (s.startsWith(RACINE + "/")) s = s.slice(RACINE.length + 1);
  else if (s.startsWith(homedir() + "/")) s = "~/" + s.slice(homedir().length + 1);
  return s;
}

export interface ResumeOutil {
  type: Evenement["type"];
  texte: string;
  detail: string | null;
  court: string; // pour « dernier événement »
}

export function resumeOutil(nom: string, input: any): ResumeOutil {
  const i = input && typeof input === "object" ? input : {};
  switch (nom) {
    case "Read":
      return { type: "outil", texte: `Lit \`${rel(i.file_path)}\``, detail: rel(i.file_path), court: `Lit ${rel(i.file_path)}` };
    case "Edit":
    case "MultiEdit":
      return { type: "outil", texte: `Modifie \`${rel(i.file_path)}\``, detail: rel(i.file_path), court: `Modifie ${rel(i.file_path)}` };
    case "Write":
      return { type: "outil", texte: `Écrit \`${rel(i.file_path)}\``, detail: rel(i.file_path), court: `Écrit ${rel(i.file_path)}` };
    case "Bash": {
      const c = String(i.command ?? "");
      return { type: "outil", texte: `Lance \`${abreger(c, 90)}\``, detail: c.slice(0, 2000), court: `Bash : ${abreger(c, 90)}` };
    }
    case "Grep":
    case "Glob": {
      const q = String(i.pattern ?? "");
      return { type: "outil", texte: `Cherche \`${abreger(q, 80)}\`${i.path ? ` dans \`${rel(i.path)}\`` : ""}`, detail: null, court: `Cherche ${abreger(q, 60)}` };
    }
    case "Agent":
    case "Task": {
      const d = String(i.description ?? i.subagent_type ?? "");
      return { type: "sous_agent", texte: `Sous-agent : ${abreger(d, 120)}`, detail: i.prompt ? String(i.prompt).slice(0, 2000) : null, court: `Sous-agent : ${abreger(d, 80)}` };
    }
    default: {
      const n = nom.startsWith("mcp__") ? nom.split("__").slice(-1)[0] : nom;
      return { type: "outil", texte: n, detail: null, court: n };
    }
  }
}

function blocs(msg: any): any[] {
  const c = msg?.content;
  if (typeof c === "string") return [{ type: "text", text: c }];
  return Array.isArray(c) ? c : [];
}

function texteResultat(c: unknown): string {
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map((b: any) => (typeof b?.text === "string" ? b.text : "")).join("\n");
  return "";
}

function utilisateurLisible(t: string): boolean {
  const s = t.trimStart();
  return s.length > 0 && !s.startsWith("<system-reminder") && !s.startsWith("<local-command") && !s.startsWith("<command-") && !s.startsWith("[Request interrupted");
}

export function evenementsDe(o: any, source: Source, tDefaut?: string): Evenement[] {
  if (!o || typeof o !== "object" || o.isSidechain === true) return [];
  const t: string = typeof o.timestamp === "string" ? o.timestamp : (tDefaut ?? new Date().toISOString());
  const res: Evenement[] = [];
  if (o.type === "assistant") {
    for (const b of blocs(o.message)) {
      if (b?.type === "text" && typeof b.text === "string" && b.text.trim()) {
        res.push({ t, type: "texte", texte: b.text.trim().slice(0, 4000), detail: null });
      } else if (b?.type === "tool_use") {
        const r = resumeOutil(String(b.name ?? ""), b.input);
        res.push({ t, type: r.type, texte: r.texte, detail: r.detail });
      }
    }
  } else if (o.type === "user") {
    if (o.isMeta === true) return [];
    for (const b of blocs(o.message)) {
      if (b?.type === "tool_result") {
        if (b.is_error === true) res.push({ t, type: "erreur", texte: abreger(texteResultat(b.content), 300), detail: null });
      } else if (b?.type === "text" && source === "interactive" && typeof b.text === "string" && utilisateurLisible(b.text)) {
        res.push({ t, type: "utilisateur", texte: b.text.trim().slice(0, 1500), detail: null });
      }
    }
  } else if (o.type === "result") {
    const ok = o.subtype === "success" && o.is_error !== true;
    const txt = abreger(typeof o.result === "string" ? o.result : "", 300);
    res.push({ t, type: "resultat", texte: ok ? `Terminé : ${txt}` : `Échec : ${txt || String(o.subtype ?? "erreur")}`, detail: null });
  }
  return res;
}

/** Résumé court de la dernière action d'une ligne assistant. */
export function dernierEvenementDe(o: any): string | null {
  if (o?.type === "result") {
    const ok = o.subtype === "success" && o.is_error !== true;
    return (ok ? "Terminé : " : "Échec : ") + abreger(typeof o.result === "string" ? o.result : "", 120);
  }
  if (o?.type !== "assistant") return null;
  const bs = blocs(o.message);
  for (let k = bs.length - 1; k >= 0; k--) {
    const b = bs[k];
    if (b?.type === "tool_use") return resumeOutil(String(b.name ?? ""), b.input).court;
    if (b?.type === "text" && typeof b.text === "string" && b.text.trim()) return abreger(b.text, 140);
  }
  return null;
}
