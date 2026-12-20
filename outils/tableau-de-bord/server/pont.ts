// Pont vers regie.py : aucun secret côté Node. Tout ce qui touche Buffer, Cloudinary, le Trousseau et les
// listes d'idées passe par ce script, qui imprime un seul objet JSON sur stdout.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { config, DOSSIER_SERVEUR, RACINE } from "./config.ts";
import type { Action, Tache } from "../shared/types.ts";

const REGIE = join(DOSSIER_SERVEUR, "regie.py");

export interface ReponseRegie {
  ok: boolean;
  erreur?: string;
  [cle: string]: unknown;
}

export function appelerRegie(commande: string, args: string[] = [], timeoutMs = 150_000): Promise<ReponseRegie> {
  return new Promise((resoudre) => {
    if (!existsSync(REGIE)) {
      resoudre({ ok: false, erreur: "server/regie.py est introuvable (le pont Buffer n'est pas encore installé)." });
      return;
    }
    let sortie = "";
    const journal: string[] = [];
    let fini = false;
    const fin = (r: ReponseRegie) => {
      if (fini) return;
      fini = true;
      clearTimeout(minuteur);
      resoudre(r);
    };
    const enfant = spawn(config.python, [REGIE, commande, ...args], { cwd: RACINE, stdio: ["ignore", "pipe", "pipe"] });
    const minuteur = setTimeout(() => {
      enfant.kill("SIGKILL");
      fin({ ok: false, erreur: `regie.py ${commande} : délai dépassé (${Math.round(timeoutMs / 1000)} s).` });
    }, timeoutMs);
    enfant.stdout.on("data", (d: Buffer) => {
      if (sortie.length < 20_000_000) sortie += d.toString("utf8");
    });
    enfant.stderr.on("data", (d: Buffer) => {
      for (const l of d.toString("utf8").split("\n")) if (l.trim()) journal.push(l);
      if (journal.length > 20) journal.splice(0, journal.length - 20);
    });
    enfant.on("error", (e) => fin({ ok: false, erreur: `Impossible de lancer Python : ${e.message}` }));
    enfant.on("close", (code) => {
      const t = sortie.trim();
      let obj: unknown = null;
      try {
        obj = JSON.parse(t);
      } catch {
        const ligne = t.split("\n").reverse().find((l) => l.startsWith("{"));
        if (ligne) {
          try {
            obj = JSON.parse(ligne);
          } catch {
            obj = null;
          }
        }
      }
      if (obj && typeof obj === "object") {
        fin(obj as ReponseRegie);
        return;
      }
      fin({ ok: false, erreur: `regie.py ${commande} a échoué (code ${code}) : ${journal.slice(-5).join(" | ") || "aucune sortie"}` });
    });
  });
}

// ---------- verrous (cache 5 s) ----------

let verrousCache: { t: number; v: { production: boolean; publication: boolean } } | null = null;
export async function verrous(): Promise<{ production: boolean; publication: boolean }> {
  if (verrousCache && Date.now() - verrousCache.t < 5000) return verrousCache.v;
  const r = await appelerRegie("verrous", [], 20_000);
  const v = { production: r.ok ? r.production === true : false, publication: r.ok ? r.publication === true : false };
  verrousCache = { t: Date.now(), v };
  return v;
}
export function oublierVerrous(): void {
  verrousCache = null;
}

// ---------- actions Buffer : une à la fois, en fond ----------

const taches = new Map<string, Tache>();
let file: Promise<void> = Promise.resolve();
let surSucces: (() => void) | null = null;
export function apresAction(f: () => void): void {
  surSucces = f;
}

function argsAction(a: Action): string[] {
  switch (a.type) {
    case "retirer":
      return ["--chaine", a.chaine, "--dossier", a.dossier];
    case "remettre":
      return ["--chaine", a.chaine, "--dossier", a.dossier, ...(a.ignorer_blocage ? ["--ignorer-blocage"] : [])];
    case "deplacer":
    case "programmer":
      return ["--chaine", a.chaine, "--dossier", a.dossier, "--heure", a.heure];
    case "rappel":
      return ["--chaine", a.chaine, "--dossier", a.dossier, "--mode", a.mode];
    case "pause":
      return ["--chaine", a.chaine, "--jusqu-au", a.jusqu_au ?? "aucune", ...(a.retirer_avant ? ["--retirer-avant"] : [])];
  }
}

export function lancerAction(a: Action): string {
  const id = Math.random().toString(36).slice(2, 10);
  const t: Tache = { id, etat: "en_cours", message: null, debut: new Date().toISOString(), fin: null };
  taches.set(id, t);
  file = file.then(async () => {
    const r = await appelerRegie(a.type, argsAction(a));
    t.fin = new Date().toISOString();
    if (r.ok) {
      t.etat = "ok";
      t.message = typeof r.message === "string" ? r.message : null;
      oublierVerrous();
      try {
        surSucces?.();
      } catch {
        /* sans importance */
      }
    } else {
      t.etat = "erreur";
      t.message = r.erreur ?? "Échec";
    }
  });
  return id;
}

export function tache(id: string): Tache | null {
  return taches.get(id) ?? null;
}

setInterval(() => {
  const limite = Date.now() - 30 * 60_000;
  for (const [id, t] of taches) if (t.fin && new Date(t.fin).getTime() < limite) taches.delete(id);
}, 60_000).unref();
