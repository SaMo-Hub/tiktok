import { readdir, stat, readFile } from "node:fs/promises";
import { join } from "node:path";
import { RACINE } from "./config.ts";
import { dossierChaine, dossierEpisode } from "./chemins.ts";
import { configPublication } from "./chaines.ts";
import type { Episode, PublicationEpisode } from "../shared/types.ts";

interface CacheMeta {
  mtimeMs: number;
  size: number;
  meta: Record<string, any>;
}
const metas = new Map<string, CacheMeta>();

async function lireMeta(chemin: string): Promise<{ meta: Record<string, any>; mtimeMs: number } | null> {
  try {
    const st = await stat(chemin);
    const c = metas.get(chemin);
    if (c && c.mtimeMs === st.mtimeMs && c.size === st.size) return { meta: c.meta, mtimeMs: st.mtimeMs };
    const meta = JSON.parse(await readFile(chemin, "utf8"));
    if (!meta || typeof meta !== "object") return null;
    metas.set(chemin, { mtimeMs: st.mtimeMs, size: st.size, meta });
    return { meta, mtimeMs: st.mtimeMs };
  } catch {
    return null;
  }
}

function texteDe(m: Record<string, any>): string {
  if (typeof m.texte_tiktok === "string") return m.texte_tiktok;
  const l = typeof m.legende === "string" ? m.legende : "";
  const h = Array.isArray(m.hashtags) ? m.hashtags.join(" ") : typeof m.hashtags === "string" ? m.hashtags : "";
  return [l, h].filter(Boolean).join("\n");
}

function publicationDe(m: Record<string, any>): PublicationEpisode | null {
  const p = m.publication;
  if (!p || typeof p !== "object") return null;
  const media = p.media && typeof p.media === "object" ? p.media : null;
  return {
    buffer_post: p.buffer_post ?? null,
    prevue: p.prevue ?? null,
    statut: String(p.statut ?? ""),
    lien: p.lien ?? null,
    publiee_le: p.publiee_le ?? p.date ?? null,
    erreur: p.erreur ?? null,
    origine: p.origine ?? (p.hors_buffer ? "publiée hors Buffer" : null),
    deplacable: !!(media?.url && !media.supprime),
  };
}

export async function construireEpisode(chaine: string, dossier: string, rappelChaine: boolean): Promise<Episode | null> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return null;
  const r = await lireMeta(join(dir, "meta.json"));
  if (!r) return null;
  const m = r.meta;
  let aVideo = false;
  try {
    aVideo = (await stat(join(dir, "render.mp4"))).isFile();
  } catch {
    aVideo = false;
  }
  const blocage = m.blocage ? String(m.blocage) : null;
  const misDeCote = !!m.mis_de_cote_le || m.statut === "mis de côté";
  return {
    chaine,
    dossier,
    titre: String(m.titre ?? dossier),
    serie: m.serie ?? null,
    statut: m.statut ?? null,
    pret: m.pret_a_publier === true,
    mis_de_cote: misDeCote,
    blocage,
    texte: texteDe(m),
    duree_s: typeof m.duree_s === "number" ? m.duree_s : null,
    couverture_s: typeof m.couverture?.image_s === "number" ? m.couverture.image_s : null,
    couverture_texte: m.couverture?.texte ?? m.texte_couverture ?? null,
    rappel: typeof m.rappel === "boolean" ? m.rappel : rappelChaine,
    publier_avant: m.publier_avant ?? null,
    publication: publicationDe(m),
    a_video: aVideo,
    video: `/media/video/${chaine}/${dossier}`,
    vignette: `/media/vignette/${chaine}/${dossier}.jpg`,
    modifie_le: new Date(r.mtimeMs).toISOString(),
  };
}

export async function metaBrute(chaine: string, dossier: string): Promise<Record<string, any> | null> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return null;
  return (await lireMeta(join(dir, "meta.json")))?.meta ?? null;
}

export async function listerEpisodes(chaine: string): Promise<Episode[]> {
  const dir = dossierChaine(chaine);
  if (!dir) return [];
  let noms: string[] = [];
  try {
    noms = await readdir(join(dir, "episodes"));
  } catch {
    return [];
  }
  const pub = await configPublication();
  const rappel = !!pub.chaines[chaine]?.rappel;
  const eps = await Promise.all(noms.sort().map((n) => construireEpisode(chaine, n, rappel)));
  return eps.filter((e): e is Episode => e !== null);
}

export const _racine = RACINE;
