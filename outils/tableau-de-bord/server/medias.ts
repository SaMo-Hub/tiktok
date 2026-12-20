import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import type { Context } from "hono";
import { CACHE_REGIE } from "./config.ts";
import { etatBuffer } from "./buffer.ts";
import { dossierEpisode } from "./chemins.ts";
import { metaBrute } from "./episodes.ts";
import { uneSeuleFois } from "./util.ts";

const SVG_GRIS = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#2a2d2b"/><path d="M150 280l70 40-70 40z" fill="#4a4f4c"/></svg>`;

export function reponseSvg(c: Context): Response {
  return c.body(SVG_GRIS, 200, { "Content-Type": "image/svg+xml", "Cache-Control": "private, max-age=60" });
}

export async function servirVideo(c: Context, chaine: string, dossier: string): Promise<Response> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return c.json({ erreur: "Chemin invalide" }, 400);
  const fichier = join(dir, "render.mp4");
  let st;
  try {
    st = await stat(fichier);
  } catch {
    return c.json({ erreur: "Pas de vidéo" }, 404);
  }
  const taille = st.size;
  const entetes: Record<string, string> = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  const range = c.req.header("Range");
  let debut = 0;
  let fin = taille - 1;
  let statut = 200;
  if (range) {
    const m = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!m || (m[1] === "" && m[2] === "")) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${taille}` } });
    if (m[1] === "") {
      debut = Math.max(0, taille - Number(m[2]));
    } else {
      debut = Number(m[1]);
      if (m[2] !== "") fin = Math.min(Number(m[2]), taille - 1);
    }
    if (debut >= taille || debut > fin) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${taille}` } });
    statut = 206;
    entetes["Content-Range"] = `bytes ${debut}-${fin}/${taille}`;
  }
  entetes["Content-Length"] = String(fin - debut + 1);
  const flux = createReadStream(fichier, { start: debut, end: fin });
  return new Response(Readable.toWeb(flux) as ReadableStream, { status: statut, headers: entetes });
}

// ---------- vignettes ----------

const file = { en: Promise.resolve() as Promise<unknown> };
function ffmpeg(args: string[]): Promise<boolean> {
  return new Promise((ok) => {
    const p = spawn("nice", ["-n", "10", "ffmpeg", "-y", "-loglevel", "error", ...args], { stdio: "ignore" });
    p.on("error", () => ok(false));
    p.on("close", (code) => ok(code === 0));
  });
}

const enCreation = new Map<string, Promise<string | null>>();

async function genererVignette(chaine: string, dossier: string): Promise<string | null> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return null;
  const video = join(dir, "render.mp4");
  let st;
  try {
    st = await stat(video);
  } catch {
    return null;
  }
  const dest = join(CACHE_REGIE, "vignettes", `${chaine}-${dossier}-${Math.round(st.mtimeMs)}.jpg`);
  try {
    await stat(dest);
    return dest;
  } catch {
    /* à créer */
  }
  const cle = dest;
  const exist = enCreation.get(cle);
  if (exist) return exist;
  const meta = await metaBrute(chaine, dossier);
  const t = typeof meta?.couverture?.image_s === "number" ? meta.couverture.image_s : 1;
  const p = (async () => {
    await mkdir(join(CACHE_REGIE, "vignettes"), { recursive: true });
    const tmp = dest + ".tmp.jpg";
    const run = async () => ffmpeg(["-ss", String(t), "-i", video, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "5", tmp]);
    let ok = false;
    // une génération à la fois
    const attente = file.en.then(async () => {
      ok = await run();
      if (!ok) ok = await ffmpeg(["-ss", "0", "-i", video, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "5", tmp]);
    });
    file.en = attente.catch(() => undefined);
    await attente;
    if (!ok) return null;
    await rename(tmp, dest);
    // ménage : anciennes versions du même épisode
    try {
      for (const n of await readdir(join(CACHE_REGIE, "vignettes"))) {
        if (n.startsWith(`${chaine}-${dossier}-`) && join(CACHE_REGIE, "vignettes", n) !== dest) await unlink(join(CACHE_REGIE, "vignettes", n)).catch(() => {});
      }
    } catch {
      /* sans importance */
    }
    return dest;
  })().finally(() => enCreation.delete(cle));
  enCreation.set(cle, p);
  return p;
}

export async function servirVignette(c: Context, chaine: string, dossier: string): Promise<Response> {
  const f = await genererVignette(chaine, dossier);
  if (!f) return reponseSvg(c);
  const buf = await readFile(f);
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=86400" } });
}

// ---------- avatars ----------

const reAvatar = /^[A-Za-z0-9_-]+$/;
const avatarsEnCours = new Map<string, Promise<{ buf: Buffer; type: string } | null>>();

async function recupererAvatar(channel: string): Promise<{ buf: Buffer; type: string } | null> {
  const dossier = join(CACHE_REGIE, "avatars");
  try {
    const noms = await readdir(dossier);
    const n = noms.find((x) => x.startsWith(channel + "."));
    if (n) {
      const ext = n.split(".").pop();
      return { buf: await readFile(join(dossier, n)), type: ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "gif" ? "image/gif" : ext === "svg" ? "image/svg+xml" : "image/jpeg" };
    }
  } catch {
    /* pas encore de cache */
  }
  const etat = await etatBuffer();
  let url: string | null = null;
  for (const ch of Object.values(etat.chaines)) if (ch.channel?.id === channel && ch.channel.avatar) url = ch.channel.avatar;
  if (!url || !url.startsWith("https://")) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: "follow" });
    const type = (r.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!r.ok || !type.startsWith("image/")) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 2_000_000) return null;
    await mkdir(dossier, { recursive: true });
    const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : type === "image/gif" ? "gif" : type === "image/svg+xml" ? "svg" : "jpg";
    await writeFile(join(dossier, `${channel}.${ext}`), buf);
    return { buf, type };
  } catch {
    return null;
  }
}

export async function servirAvatar(c: Context, channel: string): Promise<Response> {
  if (!reAvatar.test(channel)) return c.json({ erreur: "Identifiant invalide" }, 400);
  let p = avatarsEnCours.get(channel);
  if (!p) {
    p = recupererAvatar(channel).finally(() => avatarsEnCours.delete(channel));
    avatarsEnCours.set(channel, p);
  }
  const r = await p;
  if (!r) return c.json({ erreur: "Pas d'avatar" }, 404);
  return new Response(new Uint8Array(r.buf), {
    headers: {
      "Content-Type": r.type,
      "Cache-Control": "private, max-age=86400",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export const _u = uneSeuleFois;
