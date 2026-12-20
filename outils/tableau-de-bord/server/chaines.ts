import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { RACINE, config } from "./config.ts";
import { dossierChaine } from "./chemins.ts";
import { auj, lireJson } from "./util.ts";
import type { Chaine } from "../shared/types.ts";
import type { EtatBuffer } from "./buffer.ts";

interface ConfPub {
  compte?: string;
  buffer_channel?: string;
  compte_tiktok?: string;
  rappel?: boolean;
  pause_jusqu_au?: string;
  [k: string]: unknown;
}
interface ConfProd {
  episodes_par_jour?: number;
  a_partir_du?: string;
}
export interface ConfigPublication {
  max_programmes_par_chaine?: number;
  horizon_jours?: number;
  chaines: Record<string, ConfPub>;
}

const FICHIER_PUB = join(RACINE, "outils", "publication", "config.json");
const FICHIER_PROD = join(RACINE, "outils", "production", "config.json");

export async function configPublication(): Promise<ConfigPublication> {
  return lireJson<ConfigPublication>(FICHIER_PUB, { chaines: {} });
}
export async function configProduction(): Promise<{ chaines: Record<string, ConfProd> }> {
  return lireJson(FICHIER_PROD, { chaines: {} });
}

const libelles = new Map<string, { mtime: number; libelle: string }>();

export function nettoyerTitre(h: string): string {
  let t = h.replace(/^#+\s*/, "").replace(/`/g, "");
  const q = t.match(/«\s*(.+?)\s*»/);
  if (q) return q[1].trim();
  t = t
    .replace(/\(.*?\)/g, "")
    .replace(/^CLAUDE\.md\s*—\s*/i, "")
    .replace(/^Chaîne( TikTok| YouTube)?\s*[—:-]?\s*/i, "")
    .trim();
  t = t.split(" — ")[0].trim();
  return t;
}

export function libelleParDefaut(nom: string): string {
  const t = nom.replace(/-/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

async function libelleChaine(nom: string): Promise<string> {
  const dossier = dossierChaine(nom);
  if (!dossier) return libelleParDefaut(nom);
  const f = join(dossier, "CLAUDE.md");
  try {
    const st = await stat(f);
    const c = libelles.get(nom);
    if (c && c.mtime === st.mtimeMs) return c.libelle;
    const texte = await readFile(f, "utf8");
    const h = texte.split("\n").find((l) => /^# /.test(l));
    const lib = (h ? nettoyerTitre(h) : "") || libelleParDefaut(nom);
    libelles.set(nom, { mtime: st.mtimeMs, libelle: lib });
    return lib;
  } catch {
    return libelleParDefaut(nom);
  }
}

let cacheListe: { t: number; v: { nom: string; libelle: string }[] } | null = null;
/** Chaînes connues : publication + production configurées qui ont un dossier chaines/<nom>. */
export async function nomsChaines(): Promise<{ nom: string; libelle: string }[]> {
  if (cacheListe && Date.now() - cacheListe.t < 10_000) return cacheListe.v;
  const [pub, prod] = await Promise.all([configPublication(), configProduction()]);
  const noms = new Set([...Object.keys(pub.chaines), ...Object.keys(prod.chaines)]);
  let existants: string[] = [];
  try {
    existants = await readdir(join(RACINE, "chaines"));
  } catch {
    /* rien */
  }
  const ok = [...noms].filter((n) => existants.includes(n)).sort();
  const v = await Promise.all(ok.map(async (nom) => ({ nom, libelle: await libelleChaine(nom) })));
  cacheListe = { t: Date.now(), v };
  return v;
}

export async function libelleDe(nom: string): Promise<string> {
  return (await nomsChaines()).find((c) => c.nom === nom)?.libelle ?? libelleParDefaut(nom);
}

export async function listeChaines(buf: EtatBuffer | null): Promise<Chaine[]> {
  const [pub, prod, noms] = await Promise.all([configPublication(), configProduction(), nomsChaines()]);
  const aujourdhui = auj();
  const res: Chaine[] = noms.map(({ nom, libelle }) => {
    const cp = pub.chaines[nom];
    const pr = prod.chaines[nom];
    const eb = buf?.chaines[nom];
    const channel = cp?.buffer_channel ?? null;
    const aPartirDu = pr?.a_partir_du ?? null;
    const prodActive = !!pr && (!aPartirDu || aPartirDu <= aujourdhui);
    const pause = eb?.pause_jusqu_au ?? cp?.pause_jusqu_au ?? null;
    return {
      nom,
      libelle,
      compte_tiktok: cp?.compte_tiktok ?? null,
      compte_buffer: cp?.compte ?? null,
      buffer_channel: channel,
      active: !!channel || prodActive,
      avatar: channel ? `/media/avatar/${channel}` : null,
      production: {
        configuree: !!pr,
        active: prodActive,
        a_partir_du: aPartirDu,
        episodes_par_jour: pr?.episodes_par_jour ?? null,
      },
      publication: {
        rappel: !!cp?.rappel,
        pause_jusqu_au: pause,
        en_pause: !!pause && pause >= aujourdhui,
        en_attente: eb?.en_attente ?? 0,
        limite: eb?.limite ?? pub.max_programmes_par_chaine ?? 10,
      },
    };
  });
  res.sort((a, b) => Number(b.active) - Number(a.active) || Number(!!b.buffer_channel) - Number(!!a.buffer_channel) || a.nom.localeCompare(b.nom));
  return res;
}

export const _config = config;
