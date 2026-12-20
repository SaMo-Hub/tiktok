import { spawn } from "node:child_process";
import { setFlagsFromString } from "node:v8";
import { createReadStream, existsSync, mkdirSync, openSync } from "node:fs";
import { stat } from "node:fs/promises";
import { join, resolve, sep, extname } from "node:path";
import { Readable } from "node:stream";
import { Hono } from "hono";
import type { Context } from "hono";
import { compress } from "hono/compress";
import { streamSSE } from "hono/streaming";
import { serve } from "@hono/node-server";
import { DOSSIER_APPLI, JOURNAUX_PRODUCTION, RACINE, config } from "./config.ts";
import { chaineValide, dossierValide } from "./chemins.ts";
import { demarrerBuffer, invaliderBuffer } from "./buffer.ts";
import { apresAction, appelerRegie, lancerAction, oublierVerrous, tache, verrous } from "./pont.ts";
import { etatFile } from "./file.ts";
import { etatAtelier } from "./atelier.ts";
import { etatAujourdhui } from "./aujourdhui.ts";
import { etatComptes } from "./comptes.ts";
import { toutesLesIdees } from "./idees.ts";
import { ajouterRetour, ficheVideo } from "./fiche.ts";
import { evenementsDepuis, evenementsRecents, pidsDuJournal, cheminDe, sessionParId, tailleFichier, toutesLesSessions } from "./sessions.ts";
import { lancer } from "./util.ts";
import { servirAvatar, servirVideo, servirVignette } from "./medias.ts";
import { servirFichier } from "./fichiers.ts";
import { ajouterRetourFichier, ficheAtelier, listerFabrication } from "./atelier-episodes.ts";
import { resumesChaines } from "./resume-chaines.ts";
import type { Action } from "../shared/types.ts";

// Garde la mémoire du processus raisonnable (< 150 Mo) malgré la lecture de journaux de plusieurs centaines de Mo.
setFlagsFromString("--max-old-space-size=64");
setFlagsFromString("--max-semi-space-size=8");

const DEPUIS = new Date().toISOString();
const hotes = new Set<string>(config.hotes_autorises.map((h) => h.toLowerCase()));
const TAILSCALE = "/usr/local/bin/tailscale";
const app = new Hono();

// ---------- sécurité ----------

app.use("*", async (c, next) => {
  let h = (c.req.header("host") ?? "").toLowerCase();
  h = h.startsWith("[") ? h.slice(0, h.indexOf("]") + 1) : h.replace(/:\d+$/, "");
  if (!hotes.has(h)) return c.json({ erreur: "Hôte non autorisé" }, 403);
  if (!["GET", "HEAD", "OPTIONS"].includes(c.req.method) && c.req.header("x-regie") !== "1") {
    return c.json({ erreur: "En-tête X-Regie manquant" }, 403);
  }
  await next();
});

const compression = compress();
app.use("/api/*", async (c, next) => {
  if (c.req.path.endsWith("/flux")) return next();
  return compression(c, next);
});
app.use("/api/*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
});

app.onError((e, c) => {
  console.error(e);
  return c.json({ erreur: e instanceof Error ? e.message : "Erreur interne" }, 500);
});

async function corps(c: Context): Promise<Record<string, any>> {
  try {
    const b = await c.req.json();
    return b && typeof b === "object" ? b : {};
  } catch {
    return {};
  }
}
const bad = (c: Context, msg: string, code: 400 | 404 | 409 = 400) => c.json({ erreur: msg }, code);

// ---------- lectures ----------

app.get("/api/sante", (c) => c.json({ ok: true, memoire_mo: Math.round(process.memoryUsage().rss / 1048576), depuis: DEPUIS }));
app.get("/api/aujourdhui", async (c) => c.json(await etatAujourdhui()));
app.get("/api/file", async (c) => c.json(await etatFile()));
app.get("/api/atelier", async (c) => c.json(await etatAtelier()));
app.get("/api/comptes", async (c) => c.json(await etatComptes()));
app.get("/api/idees", async (c) => c.json(await toutesLesIdees()));
app.get("/api/chaines", async (c) => c.json(await resumesChaines()));
app.get("/api/fabrication", async (c) => c.json(await listerFabrication(c.req.query("tous") === "1")));
app.get("/api/fabrication/:code", async (c) => {
  const code = c.req.param("code");
  if (!/^[a-z]\d+[a-z]?-[\w-]+$/.test(code)) return bad(c, "Code invalide");
  const f = await ficheAtelier(code);
  return f ? c.json(f) : bad(c, "Épisode d'atelier introuvable", 404);
});

app.post("/api/retours", async (c) => {
  const b = await corps(c);
  const str = (x: unknown) => (typeof x === "string" ? x : undefined);
  const chaine = str(b.chaine);
  if (!chaine || !chaineValide(chaine)) return bad(c, "Chaîne invalide");
  const r = await ajouterRetourFichier({ chaine, episode: str(b.episode), code: str(b.code), fichier: str(b.fichier), texte: str(b.texte) ?? "" });
  if (!r.ok) return c.json({ erreur: r.erreur }, r.code as 400 | 404);
  return c.json({ ok: true });
});

app.get("/api/episodes/:chaine/:dossier", async (c) => {
  const { chaine, dossier } = c.req.param();
  if (!chaineValide(chaine) || !dossierValide(dossier)) return bad(c, "Paramètres invalides");
  const f = await ficheVideo(chaine, dossier);
  return f ? c.json(f) : bad(c, "Épisode introuvable", 404);
});

app.post("/api/episodes/:chaine/:dossier/retour", async (c) => {
  const { chaine, dossier } = c.req.param();
  if (!chaineValide(chaine) || !dossierValide(dossier)) return bad(c, "Paramètres invalides");
  const b = await corps(c);
  const r = await ajouterRetour(chaine, dossier, typeof b.texte === "string" ? b.texte : "");
  if (!r.ok) return c.json({ erreur: r.erreur }, r.code as 400 | 404);
  return c.json({ ok: true });
});

// ---------- sessions ----------

app.get("/api/sessions/:id", async (c) => {
  const id = c.req.param("id");
  if (!/^[pi]:[A-Za-z0-9._-]+$/.test(id)) return bad(c, "Identifiant invalide");
  const s = await sessionParId(id);
  if (!s) return bad(c, "Session introuvable", 404);
  return c.json({ session: s, evenements: await evenementsRecents(id, 400) });
});

app.get("/api/sessions/:id/flux", async (c) => {
  const id = c.req.param("id");
  if (!/^[pi]:[A-Za-z0-9._-]+$/.test(id)) return bad(c, "Identifiant invalide");
  const s0 = await sessionParId(id);
  if (!s0) return bad(c, "Session introuvable", 404);
  return streamSSE(c, async (stream) => {
    let fini = false;
    stream.onAbort(() => {
      fini = true;
    });
    let offset = await tailleFichier(id);
    let derniere = JSON.stringify({ ...s0, maj: "" });
    let dernierPing = Date.now();
    await stream.write(": ok\n\n");
    while (!fini) {
      await stream.sleep(1000);
      if (fini) break;
      const taille = await tailleFichier(id);
      if (taille < offset) offset = 0;
      if (taille > offset) {
        const { evts, offset: o } = await evenementsDepuis(id, offset, taille);
        offset = o;
        for (const e of evts) await stream.writeSSE({ event: "evenement", data: JSON.stringify(e) });
        const s = await sessionParId(id);
        if (s) {
          const sig = JSON.stringify({ ...s, maj: "" });
          if (sig !== derniere) {
            derniere = sig;
            await stream.writeSSE({ event: "session", data: JSON.stringify(s) });
          }
        }
        dernierPing = Date.now();
      } else if (Date.now() - dernierPing > 25_000) {
        await stream.write(": ping\n\n");
        dernierPing = Date.now();
      }
    }
  });
});

app.post("/api/sessions/:id/arreter", async (c) => {
  const id = c.req.param("id");
  if (!/^p:[A-Za-z0-9._-]+$/.test(id)) return bad(c, "Seules les sessions de production s'arrêtent", 409);
  const s = await sessionParId(id);
  const chemin = cheminDe(id);
  if (!s || !chemin) return bad(c, "Session introuvable", 404);
  if (!s.vivante) return bad(c, "Cette session n'est pas en cours", 409);
  const pids = await pidsDuJournal(chemin);
  if (pids.length === 0) return bad(c, "Processus introuvable", 409);
  for (const p of pids) {
    try {
      process.kill(p, "SIGTERM");
    } catch {
      /* déjà parti */
    }
  }
  return c.json({ ok: true, pids });
});

// ---------- flux de l'atelier (un seul calcul partagé) ----------

const abonnes = new Set<(chaine: string) => void>();
let minuteurAtelier: NodeJS.Timeout | null = null;
let dernierAtelier = "";
async function tickAtelier(): Promise<void> {
  try {
    const e = await etatAtelier();
    const sig = JSON.stringify({ ...e, maj: "" });
    if (sig === dernierAtelier) return;
    dernierAtelier = sig;
    const msg = JSON.stringify(e);
    for (const a of abonnes) a(msg);
  } catch (err) {
    console.error("atelier :", err);
  }
}
app.get("/api/atelier/flux", (c) =>
  streamSSE(c, async (stream) => {
    let fini = false;
    const envoyer = (msg: string) => {
      void stream.writeSSE({ event: "atelier", data: msg }).catch(() => (fini = true));
    };
    abonnes.add(envoyer);
    stream.onAbort(() => {
      fini = true;
    });
    if (!minuteurAtelier) minuteurAtelier = setInterval(() => void tickAtelier(), 3000);
    try {
      const e = await etatAtelier();
      dernierAtelier = JSON.stringify({ ...e, maj: "" });
      await stream.writeSSE({ event: "atelier", data: JSON.stringify(e) });
      while (!fini) {
        await stream.sleep(25_000);
        if (!fini) await stream.write(": ping\n\n");
      }
    } finally {
      abonnes.delete(envoyer);
      if (abonnes.size === 0 && minuteurAtelier) {
        clearInterval(minuteurAtelier);
        minuteurAtelier = null;
      }
    }
  }),
);

// ---------- production et idées ----------

function lancerEnFond(args: string[], prefixe: string): void {
  mkdirSync(JOURNAUX_PRODUCTION, { recursive: true });
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const nom = `regie-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${prefixe}.log`;
  const fd = openSync(join(JOURNAUX_PRODUCTION, nom), "a");
  const enfant = spawn(config.python, [join(RACINE, "outils", "production", "production_quotidienne.py"), ...args], {
    cwd: RACINE,
    detached: true,
    stdio: ["ignore", fd, fd],
  });
  enfant.unref();
}

app.post("/api/production/lancer", async (c) => {
  const b = await corps(c);
  if (typeof b.chaine !== "string" || !chaineValide(b.chaine)) return bad(c, "Chaîne invalide");
  const v = await verrous();
  if (v.production) return bad(c, "Une production est déjà en cours.", 409);
  const titre = typeof b.titre === "string" ? b.titre.replace(/\s+/g, " ").trim().slice(0, 300) : "";
  if (titre) {
    const r = await appelerRegie("idees-ajouter", ["--chaine", b.chaine, "--titre", titre, "--tete"], 30_000);
    if (!r.ok) return bad(c, r.erreur ?? "Ajout du titre impossible");
  }
  lancerEnFond(["--chaine", b.chaine, "--nombre", "1", ...(b.publier === false ? ["--sans-publication"] : [])], "");
  oublierVerrous();
  return c.json({ ok: true });
});

app.post("/api/idees/:chaine/generer", async (c) => {
  const chaine = c.req.param("chaine");
  if (!chaineValide(chaine)) return bad(c, "Chaîne invalide");
  if ((await verrous()).production) return bad(c, "Une production est en cours.", 409);
  lancerEnFond(["--chaine", chaine, "--titres-seulement", "--forcer-titres"], "-titres");
  oublierVerrous();
  return c.json({ ok: true });
});

const IDEES = new Set(["ajouter", "supprimer", "ordre", "choisir", "ecarter"]);
app.post("/api/idees/:chaine/:op", async (c) => {
  const { chaine, op } = c.req.param();
  if (!chaineValide(chaine) || !IDEES.has(op)) return bad(c, "Requête invalide");
  const b = await corps(c);
  const str = (x: unknown) => (typeof x === "string" ? x : "");
  const liste = (x: unknown) => (Array.isArray(x) && x.every((y) => typeof y === "string") ? (x as string[]) : null);
  let args: string[];
  if (op === "ajouter") {
    if (!str(b.titre).trim()) return bad(c, "Titre vide");
    args = ["--chaine", chaine, "--titre", str(b.titre).trim().slice(0, 300), ...(str(b.angle) ? ["--angle", str(b.angle).slice(0, 600)] : []), ...(b.tete ? ["--tete"] : [])];
  } else if (op === "supprimer") {
    if (!Number.isInteger(b.ligne) || b.ligne < 0 || !str(b.titre)) return bad(c, "Ligne ou titre invalide");
    args = ["--chaine", chaine, "--ligne", String(b.ligne), "--titre", str(b.titre)];
  } else if (op === "ordre") {
    const t = liste(b.titres);
    if (!t) return bad(c, "Liste de titres invalide");
    args = ["--chaine", chaine, "--titres-json", JSON.stringify(t)];
  } else {
    const ids = liste(b.ids);
    if (!ids || ids.length === 0) return bad(c, "Liste d'identifiants invalide");
    args = ["--chaine", chaine, "--ids-json", JSON.stringify(ids)];
  }
  const r = await appelerRegie(`idees-${op}`, args, 60_000);
  if (!r.ok) return c.json({ erreur: r.erreur ?? "Échec" }, 409);
  return c.json(r);
});

// ---------- actions Buffer ----------

apresAction(() => invaliderBuffer());

app.post("/api/actions", async (c) => {
  const b = await corps(c);
  const ch = typeof b.chaine === "string" && chaineValide(b.chaine);
  const dos = typeof b.dossier === "string" && dossierValide(b.dossier);
  const heure = typeof b.heure === "string" && !Number.isNaN(Date.parse(b.heure));
  let a: Action | null = null;
  switch (b.type) {
    case "retirer":
      if (ch && dos) a = { type: "retirer", chaine: b.chaine, dossier: b.dossier };
      break;
    case "remettre":
      if (ch && dos) a = { type: "remettre", chaine: b.chaine, dossier: b.dossier, ignorer_blocage: b.ignorer_blocage === true };
      break;
    case "deplacer":
    case "programmer":
      if (ch && dos && heure) a = { type: b.type, chaine: b.chaine, dossier: b.dossier, heure: b.heure };
      break;
    case "rappel":
      if (ch && dos && (b.mode === "rappel" || b.mode === "automatique")) a = { type: "rappel", chaine: b.chaine, dossier: b.dossier, mode: b.mode };
      break;
    case "pause":
      if (ch && (b.jusqu_au === null || (typeof b.jusqu_au === "string" && /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(b.jusqu_au)))) {
        a = { type: "pause", chaine: b.chaine, jusqu_au: b.jusqu_au, retirer_avant: b.retirer_avant === true };
      }
      break;
  }
  if (!a) return bad(c, "Action invalide");
  return c.json({ tache: lancerAction(a) });
});

app.get("/api/taches/:id", (c) => {
  const t = tache(c.req.param("id"));
  return t ? c.json(t) : bad(c, "Tâche inconnue", 404);
});

// ---------- médias ----------

app.get("/media/video/:chaine/:dossier", async (c) => {
  const { chaine, dossier } = c.req.param();
  if (!chaineValide(chaine) || !dossierValide(dossier)) return bad(c, "Paramètres invalides");
  return servirVideo(c, chaine, dossier);
});
app.get("/media/vignette/:chaine/:fichier", async (c) => {
  const { chaine, fichier } = c.req.param();
  const dossier = fichier.replace(/\.jpg$/, "");
  if (!chaineValide(chaine) || !dossierValide(dossier)) return bad(c, "Paramètres invalides");
  return servirVignette(c, chaine, dossier);
});
app.on(["GET", "HEAD"], "/media/fichier/:id", async (c) => servirFichier(c, c.req.param("id")));
app.get("/media/avatar/:channel", (c) => servirAvatar(c, c.req.param("channel")));

// ---------- fichiers statiques ----------

const DIST = join(DOSSIER_APPLI, "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".map": "application/json",
};
async function fichierStatique(c: Context, chemin: string): Promise<Response | null> {
  try {
    const st = await stat(chemin);
    if (!st.isFile()) return null;
    const ext = extname(chemin).toLowerCase();
    const h: Record<string, string> = { "Content-Type": TYPES[ext] ?? "application/octet-stream", "Content-Length": String(st.size) };
    if (chemin.endsWith(`${sep}index.html`)) h["Cache-Control"] = "no-cache";
    else if (chemin.startsWith(join(DIST, "assets") + sep)) h["Cache-Control"] = "public, max-age=31536000, immutable";
    else h["Cache-Control"] = "no-cache";
    if (c.req.method === "HEAD") return new Response(null, { headers: h });
    return new Response(Readable.toWeb(createReadStream(chemin)) as ReadableStream, { headers: h });
  } catch {
    return null;
  }
}
app.all("*", async (c) => {
  const p = c.req.path;
  if (p.startsWith("/api/") || p.startsWith("/media/")) return c.json({ erreur: "Introuvable" }, 404);
  if (!existsSync(join(DIST, "index.html"))) return c.text("Régie : l'interface n'est pas construite. Lance « npm run build » dans outils/tableau-de-bord.", 503);
  let rel = "";
  try {
    rel = decodeURIComponent(p);
  } catch {
    return c.text("Requête invalide", 400);
  }
  const cible = resolve(DIST, "." + rel);
  if (cible.startsWith(DIST + sep) && rel !== "/") {
    const r = await fichierStatique(c, cible);
    if (r) return r;
    if (rel.startsWith("/assets/")) return c.text("Introuvable", 404);
  }
  return (await fichierStatique(c, join(DIST, "index.html"))) ?? c.text("Introuvable", 404);
});

// ---------- écoute ----------

const ecoutes = new Set<string>();
function ecouter(hote: string): void {
  if (ecoutes.has(hote)) return;
  try {
    const srv = serve({ fetch: app.fetch, port: config.port, hostname: hote });
    srv.on("error", (e: Error) => {
      console.error(`écoute ${hote} :`, e.message);
      ecoutes.delete(hote);
    });
    ecoutes.add(hote);
    console.log(`Régie à l'écoute sur http://${hote}:${config.port}`);
  } catch (e) {
    console.error(`écoute ${hote} impossible :`, e);
  }
}

async function configurerTailscale(): Promise<boolean> {
  const ip = (await lancer(TAILSCALE, ["ip", "-4"], 5000)).trim().split("\n")[0];
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return false;
  hotes.add(ip);
  try {
    const st = JSON.parse(await lancer(TAILSCALE, ["status", "--json"], 8000));
    const nom = String(st?.Self?.DNSName ?? "").replace(/\.$/, "").toLowerCase();
    if (nom) hotes.add(nom);
  } catch {
    /* pas de MagicDNS */
  }
  if (config.ecouter_tailscale) ecouter(ip);
  return true;
}

ecouter(config.hote);
demarrerBuffer();
void toutesLesSessions().catch(() => undefined);
if (config.ecouter_tailscale || existsSync(TAILSCALE)) {
  void (async () => {
    while (!(await configurerTailscale())) await new Promise((r) => setTimeout(r, 30_000));
  })();
}
