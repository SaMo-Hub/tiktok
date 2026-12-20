import { execFile } from "node:child_process";
import { open, readFile, stat } from "node:fs/promises";

export async function lireJson<T>(chemin: string, defaut: T): Promise<T> {
  try {
    return JSON.parse(await readFile(chemin, "utf8")) as T;
  } catch {
    return defaut;
  }
}

export async function existe(chemin: string): Promise<boolean> {
  try {
    await stat(chemin);
    return true;
  } catch {
    return false;
  }
}

/** Dernières `max` octets d'un fichier, première ligne partielle retirée si on n'a pas lu depuis le début. */
export async function lireFin(chemin: string, max: number): Promise<{ lignes: string[]; complet: boolean; taille: number }> {
  const fd = await open(chemin, "r");
  try {
    const { size } = await fd.stat();
    const debut = Math.max(0, size - max);
    const buf = Buffer.allocUnsafe(size - debut);
    let lu = 0;
    while (lu < buf.length) {
      const { bytesRead } = await fd.read(buf, lu, buf.length - lu, debut + lu);
      if (bytesRead === 0) break;
      lu += bytesRead;
    }
    let lignes = buf.subarray(0, lu).toString("utf8").split("\n");
    if (debut > 0) lignes = lignes.slice(1);
    return { lignes: lignes.filter((l) => l.length > 0), complet: debut === 0, taille: size };
  } finally {
    await fd.close();
  }
}

/**
 * Lit les lignes complètes de `chemin` entre `depuis` et `jusqu`. La ligne est passée comme Buffer (valable
 * seulement pendant l'appel). Les lignes de plus de `maxLigne` octets sont ignorées. Renvoie l'offset après la
 * dernière ligne complète.
 */
const BUF_PARTAGE = Buffer.allocUnsafe(1 << 20);
let verrouLecture: Promise<unknown> = Promise.resolve();

/** Lectures sérialisées : un seul tampon de 1 Mo réutilisé, jamais deux fichiers lus en même temps. */
export function lireLignes(chemin: string, depuis: number, jusqu: number, surLigne: (ligne: Buffer) => void, maxLigne = 8_000_000): Promise<number> {
  const p = verrouLecture.then(() => lireLignesSeul(chemin, depuis, jusqu, surLigne, maxLigne));
  verrouLecture = p.catch(() => undefined);
  return p;
}

let accu = Buffer.allocUnsafe(1 << 20);

async function lireLignesSeul(
  chemin: string,
  depuis: number,
  jusqu: number,
  surLigne: (ligne: Buffer) => void,
  maxLigne: number,
): Promise<number> {
  const fd = await open(chemin, "r");
  try {
    const buf = BUF_PARTAGE;
    let pos = depuis;
    let consomme = depuis;
    let n = 0; // octets de la ligne en cours d'assemblage dans `accu`
    let saute = false;
    while (pos < jusqu) {
      const { bytesRead } = await fd.read(buf, 0, Math.min(buf.length, jusqu - pos), pos);
      if (bytesRead === 0) break;
      const morceau = buf.subarray(0, bytesRead);
      let debut = 0;
      for (;;) {
        const i = morceau.indexOf(10, debut);
        const fin = i < 0 ? morceau.length : i;
        if (!saute && n + (fin - debut) > maxLigne) {
          saute = true;
          n = 0;
        }
        if (!saute) {
          if (n === 0 && i >= 0) {
            if (i > debut) surLigne(morceau.subarray(debut, i)); // ligne entière dans le tampon : aucune copie
          } else {
            if (n + (fin - debut) > accu.length) {
              const g = Buffer.allocUnsafe(Math.min(maxLigne, Math.max(accu.length * 2, n + (fin - debut))));
              accu.copy(g, 0, 0, n);
              accu = g;
            }
            morceau.copy(accu, n, debut, fin);
            n += fin - debut;
            if (i >= 0 && n > 0) surLigne(accu.subarray(0, n));
          }
        }
        if (i < 0) break;
        saute = false;
        n = 0;
        consomme = pos + i + 1;
        debut = i + 1;
      }
      pos += bytesRead;
    }
    if (accu.length > (4 << 20)) accu = Buffer.allocUnsafe(1 << 20); // ne garde pas un gros tampon
    return consomme;
  } finally {
    await fd.close();
  }
}

export function lancer(cmd: string, args: string[], timeoutMs = 15000): Promise<string> {
  return new Promise((ok) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 8_000_000 }, (_e, stdout) => ok(String(stdout ?? "")));
  });
}

export function abreger(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

const fmtJour = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
/** AAAA-MM-JJ en heure de Paris. */
export function jourParis(d: Date | string | number): string {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return "";
  return fmtJour.format(x);
}

export function auj(): string {
  return jourParis(new Date());
}

export function ajouterJours(jour: string, n: number): string {
  const d = new Date(jour + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function ecartJours(a: string, b: string): number {
  return Math.round((new Date(b + "T12:00:00Z").getTime() - new Date(a + "T12:00:00Z").getTime()) / 86400000);
}

export function mediane(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const t = [...xs].sort((a, b) => a - b);
  const m = Math.floor(t.length / 2);
  return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2;
}

/** Garde un seul appel en vol à la fois. */
export function uneSeuleFois<T>(f: () => Promise<T>): () => Promise<T> {
  let enCours: Promise<T> | null = null;
  return () => {
    if (!enCours) enCours = f().finally(() => (enCours = null));
    return enCours;
  };
}
