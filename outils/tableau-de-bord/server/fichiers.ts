// GET /media/fichier/:id : fichiers de fabrication (vidéos, audio, images en aperçu, texte).
// Seuls les dossiers d'épisodes et de sorties déclarés dans config.ateliers, et chaines/*/episodes, sont servis.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, readdir, realpath, stat, unlink, utimes } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import type { Context } from "hono";
import { CACHE_REGIE, RACINE, config } from "./config.ts";

const TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "text/plain; charset=utf-8", // seulement script.json
};
const MAX_TEXTE = 300 * 1024;
const RE_CHAINES = /^chaines\/[a-z0-9-]+\/episodes\//;

function racinesAutorisees(): string[] {
  const res: string[] = [];
  for (const a of config.ateliers ?? []) {
    res.push(a.episodes.replace(/\/+$/, "") + "/", a.sorties.replace(/\/+$/, "") + "/");
  }
  return res;
}

/** Chemin absolu réel du fichier demandé, ou null s'il sort du périmètre. */
export async function cheminAutorise(id: string): Promise<{ abs: string; rel: string } | null> {
  if (!/^[A-Za-z0-9_-]{1,2000}$/.test(id)) return null;
  const rel = Buffer.from(id, "base64url").toString("utf8");
  if (!rel || rel.includes("\0") || rel.startsWith("/") || rel.includes("\\")) return null;
  const segs = rel.split("/");
  if (segs.some((s) => s === "" || s === "." || s === ".." || s.startsWith("."))) return null;
  if (!racinesAutorisees().some((r) => rel.startsWith(r)) && !RE_CHAINES.test(rel)) return null;
  const ext = extname(rel).toLowerCase();
  if (!TYPES[ext]) return null;
  if (ext === ".json" && segs[segs.length - 1] !== "script.json") return null;
  const abs = resolve(RACINE, rel);
  if (!abs.startsWith(RACINE + sep)) return null;
  try {
    const reel = await realpath(abs);
    const racineReelle = await realpath(RACINE);
    if (!reel.startsWith(racineReelle + sep)) return null;
    // un lien symbolique ne doit pas sortir des dossiers autorisés
    const relReel = reel.slice(racineReelle.length + 1).split(sep).join("/");
    if (!racinesAutorisees().some((r) => relReel.startsWith(r)) && !RE_CHAINES.test(relReel)) return null;
    const st = await stat(reel);
    if (!st.isFile()) return null;
    return { abs: reel, rel };
  } catch {
    return null;
  }
}

function range(c: Context, taille: number, entetes: Record<string, string>): { debut: number; fin: number; statut: number } | Response {
  let debut = 0;
  let fin = taille - 1;
  let statut = 200;
  const r = c.req.header("Range");
  if (r) {
    const m = r.match(/^bytes=(\d*)-(\d*)$/);
    if (!m || (m[1] === "" && m[2] === "")) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${taille}` } });
    if (m[1] === "") debut = Math.max(0, taille - Number(m[2]));
    else {
      debut = Number(m[1]);
      if (m[2] !== "") fin = Math.min(Number(m[2]), taille - 1);
    }
    if (debut >= taille || debut > fin) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${taille}` } });
    statut = 206;
    entetes["Content-Range"] = `bytes ${debut}-${fin}/${taille}`;
  }
  entetes["Content-Length"] = String(fin - debut + 1);
  return { debut, fin, statut };
}

async function servirFlux(c: Context, abs: string, type: string): Promise<Response> {
  const st = await stat(abs);
  const entetes: Record<string, string> = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" };
  const r = range(c, st.size, entetes);
  if (r instanceof Response) return r;
  if (c.req.method === "HEAD") return new Response(null, { status: r.statut, headers: entetes });
  const flux = createReadStream(abs, { start: r.debut, end: r.fin });
  return new Response(Readable.toWeb(flux) as ReadableStream, { status: r.statut, headers: entetes });
}

// ---------- aperçus d'images ----------

const DOSSIER_APERCUS = join(CACHE_REGIE, "apercus");
let file: Promise<unknown> = Promise.resolve();
const enCreation = new Map<string, Promise<string | null>>();
let generes = 0;

function ffmpeg(args: string[]): Promise<boolean> {
  return new Promise((ok) => {
    const p = spawn("nice", ["-n", "10", "ffmpeg", "-y", "-loglevel", "error", ...args], { stdio: "ignore" });
    p.on("error", () => ok(false));
    p.on("close", (code) => ok(code === 0));
  });
}

async function purger(): Promise<void> {
  try {
    const noms = await readdir(DOSSIER_APERCUS);
    if (noms.length <= 800) return;
    const infos = await Promise.all(noms.map(async (n) => ({ n, t: (await stat(join(DOSSIER_APERCUS, n)).catch(() => null))?.mtimeMs ?? 0 })));
    infos.sort((a, b) => a.t - b.t);
    for (const i of infos.slice(0, noms.length - 500)) await unlink(join(DOSSIER_APERCUS, i.n)).catch(() => undefined);
  } catch {
    /* rien */
  }
}

async function apercu(abs: string): Promise<string | null> {
  const st = await stat(abs);
  const cle = createHash("sha1").update(`${abs}|${st.mtimeMs}|${st.size}`).digest("hex").slice(0, 24);
  const dest = join(DOSSIER_APERCUS, cle + ".jpg");
  try {
    await stat(dest);
    return dest;
  } catch {
    /* à créer */
  }
  const ex = enCreation.get(cle);
  if (ex) return ex;
  const p = (async () => {
    await mkdir(DOSSIER_APERCUS, { recursive: true });
    const tmp = join(DOSSIER_APERCUS, cle + ".tmp.jpg");
    let ok = false;
    const attente = file.then(async () => {
      ok = await ffmpeg(["-i", abs, "-frames:v", "1", "-vf", "scale='min(1080,iw)':-2", "-q:v", "6", tmp]);
    });
    file = attente.catch(() => undefined);
    await attente;
    if (!ok) return null;
    const { rename } = await import("node:fs/promises");
    await rename(tmp, dest);
    await utimes(dest, new Date(), new Date()).catch(() => undefined);
    if (++generes % 100 === 1) void purger();
    return dest;
  })().finally(() => enCreation.delete(cle));
  enCreation.set(cle, p);
  return p;
}

// ---------- script.json lisible ----------

function scriptLisible(brut: string): string {
  try {
    const o = JSON.parse(brut);
    const lignes: unknown[] = Array.isArray(o?.lignes) ? o.lignes : [];
    const sortie: string[] = [];
    if (typeof o?.titre === "string") sortie.push(o.titre, "");
    for (const l of lignes) {
      if (Array.isArray(l) && typeof l[1] === "string") sortie.push(`${String(l[0] ?? "")} : ${l[1]}`);
      else if (typeof l === "string") sortie.push(l);
      else if (l && typeof l === "object" && typeof (l as any).texte === "string") sortie.push(`${String((l as any).perso ?? (l as any).voix ?? "")} : ${(l as any).texte}`.replace(/^ : /, ""));
    }
    return sortie.join("\n") || brut;
  } catch {
    return brut;
  }
}

export async function servirFichier(c: Context, id: string): Promise<Response> {
  const f = await cheminAutorise(id);
  if (!f) return c.json({ erreur: "Fichier non autorisé" }, 403);
  const ext = extname(f.abs).toLowerCase();
  const type = TYPES[ext];
  if (type.startsWith("video/") || type.startsWith("audio/")) return servirFlux(c, f.abs, type);
  if (type.startsWith("image/")) {
    if (c.req.query("original") === "1") return servirFlux(c, f.abs, type);
    const a = await apercu(f.abs);
    if (!a) return servirFlux(c, f.abs, type);
    return servirFlux(c, a, "image/jpeg");
  }
  const st = await stat(f.abs);
  if (st.size > MAX_TEXTE && !f.abs.endsWith("script.json")) return c.json({ erreur: "Fichier trop gros" }, 413);
  if (st.size > 3_000_000) return c.json({ erreur: "Fichier trop gros" }, 413);
  let texte = await readFile(f.abs, "utf8");
  if (f.abs.endsWith("script.json")) texte = scriptLisible(texte);
  if (Buffer.byteLength(texte) > MAX_TEXTE) texte = texte.slice(0, MAX_TEXTE);
  return new Response(texte, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, max-age=30", "X-Content-Type-Options": "nosniff" } });
}
