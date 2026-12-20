// Épisodes d'atelier : liste, fiche (versions et fichiers de fabrication), avis de Sacha.
import { appendFile, readFile, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { RACINE } from "./config.ts";
import { dossierChaine, dossierValide, sousRacine } from "./chemins.ts";
import { chaineDuCode, RE_CODE, estAudio, estImage, estVideo, filtrerPartage, indexAtelier, parcourir } from "./atelier-index.ts";
import type { EntreeAtelier, Fich } from "./atelier-index.ts";
import { enCours, toutesLesSessions, touchesParSession } from "./sessions.ts";
import { lireJsonl } from "./comptes.ts";
import { metaBrute } from "./episodes.ts";
import type { EpisodeAtelier, FichierFabrication, FicheAtelier, RetourFichier } from "../shared/types.ts";

const DEUX_HEURES = 2 * 3600_000;
const JOURS_LISTE = 60;
const MAX_FICHIERS = 200;

export function idFichier(rel: string): string {
  return Buffer.from(rel, "utf8").toString("base64url");
}

function relRacine(abs: string): string {
  return relative(RACINE, abs).split(sep).join("/");
}

function joli(nom: string): string {
  const t = nom.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function libelleVersion(nom: string): string {
  const base = nom.replace(/\.[a-z0-9]+$/i, "");
  if (/(^|[-_])(render|final|finale)([-_]|$)/i.test(base)) return "Rendu final";
  const m = base.match(/(?:^|[-_])v(\d+[a-z]?)(?=$|[-_])/i);
  if (m) return `Version ${m[1]}${/muet/i.test(base) ? " (muette)" : ""}`;
  return joli(nom);
}

function fichierDe(f: Fich, type: FichierFabrication["type"], categorie: FichierFabrication["categorie"], libelle: string): FichierFabrication {
  const rel = relRacine(f.abs);
  const id = idFichier(rel);
  return {
    id,
    nom: f.nom,
    chemin: rel,
    type,
    categorie,
    libelle,
    taille_o: f.size,
    modifie_le: new Date(f.mtime).toISOString(),
    url: `/media/fichier/${id}`,
    url_original: type === "image" ? `/media/fichier/${id}?original=1` : null,
    nouveau: Date.now() - f.mtime < DEUX_HEURES,
  };
}

async function retoursDe(chaine: string): Promise<RetourFichier[]> {
  const dc = dossierChaine(chaine);
  if (!dc) return [];
  return lireJsonl<RetourFichier>(join(dc, "retours.jsonl"));
}

function versEpisode(e: EntreeAtelier, sessions: string[], nbRetours: number): EpisodeAtelier {
  return {
    code: e.code,
    chaine: e.chaine,
    titre: e.titre,
    serie: e.serie,
    dossier: e.dossier,
    sorties: e.sorties,
    etape: e.etape,
    modifie_le: new Date(e.modifie).toISOString(),
    episode_publie: e.publie ? { chaine: e.publie.chaine, dossier: e.publie.dossier } : null,
    sessions,
    vignette: e.vignette ? `/media/fichier/${idFichier(relRacine(e.vignette.abs))}` : null,
    nb_retours: nbRetours,
  };
}

async function sessionsParCode(): Promise<Map<string, string[]>> {
  const sessions = await toutesLesSessions(); // plus récentes d'abord
  const res = new Map<string, string[]>();
  for (const s of sessions) {
    // une session de la racine (ou d'une autre chaîne) qui a seulement lu les fichiers ne « travaille » pas sur l'épisode
    const deFabrication = s.source === "production" || (s.dossier_travail ?? "").startsWith("essais/") || (s.dossier_travail ?? "").startsWith("chaines/");
    if (!deFabrication) continue;
    for (const code of touchesParSession.get(s.id) ?? []) {
      if (s.chaine && chaineDuCode(code) && s.chaine !== chaineDuCode(code)) continue;
      res.set(code, [...(res.get(code) ?? []), s.id]);
    }
  }
  return res;
}

const JOURS_EN_FABRICATION = 3;

/**
 * Épisodes d'atelier, plus récent d'abord. Par défaut : « en fabrication » seulement, c'est-à-dire sans meta rattaché (ou meta encore brouillon : ni prêt, ni bloqué, ni de côté, ni publié)
 * et (un fichier modifié depuis 3 jours ou une session vivante qui y travaille). `tous` : historique des 60 jours.
 */
export async function listerFabrication(tous = false): Promise<EpisodeAtelier[]> {
  const [idx, parCode, sessions] = await Promise.all([indexAtelier(), sessionsParCode(), toutesLesSessions()]);
  const vivantes = new Set(sessions.filter(enCours).map((s) => s.id));
  const limite = Date.now() - JOURS_LISTE * 86400_000;
  const recent = Date.now() - JOURS_EN_FABRICATION * 86400_000;
  const chaines = [...new Set(idx.entrees.map((e) => e.chaine))];
  const retours = new Map<string, RetourFichier[]>();
  for (const c of chaines) retours.set(c, await retoursDe(c));
  return idx.entrees
    .filter((e) => {
      if (tous) return e.modifie >= limite;
      return (!e.publie || e.publie.brouillon) && (e.modifie >= recent || (parCode.get(e.code) ?? []).some((id) => vivantes.has(id)));
    })
    .sort((a, b) => b.modifie - a.modifie)
    .map((e) => versEpisode(e, parCode.get(e.code) ?? [], (retours.get(e.chaine) ?? []).filter((r) => r.code === e.code).length));
}

const DOCS_RE = /^(plan.*\.md|REPRISE\.md|script\.json)$/;

export async function ficheAtelier(code: string): Promise<FicheAtelier | null> {
  if (!RE_CODE.test(code)) return null;
  const idx = await indexAtelier();
  const e = idx.parCode.get(code);
  if (!e) return null;
  const [parCode, retoursChaine] = await Promise.all([sessionsParCode(), retoursDe(e.chaine)]);
  const retours = retoursChaine.filter((r) => r.code === code);

  const dansEpisode = await parcourir(e.dossierAbs, 2, 600);
  const dansSorties: Fich[] = [];
  for (const s of e.sortiesAbs) {
    const fs = await parcourir(s, 2, 3000);
    dansSorties.push(...(e.partages.includes(relRacine(s)) ? filtrerPartage(e, fs) : fs));
  }

  const versions: FichierFabrication[] = [];
  const fichiers: FichierFabrication[] = [];
  const aVoice = dansEpisode.some((f) => f.depth === 1 && f.nom === "voice.mp3");
  for (const f of [...dansEpisode, ...dansSorties]) {
    if (estVideo(f.nom)) {
      versions.push(fichierDe(f, "video", "version", libelleVersion(f.nom)));
    } else if (estImage(f.nom)) {
      const sous = f.depth === 2 ? f.rel.split("/")[0] : null;
      fichiers.push(fichierDe(f, "image", "planche", (sous ? joli(sous) + " · " : "") + joli(f.nom)));
    }
  }
  for (const f of dansEpisode) {
    if (f.depth !== 1) continue;
    if (f.nom === "voice.mp3") fichiers.push(fichierDe(f, "audio", "voix", "Voix complète"));
    else if (f.nom === "voix.wav") {
      if (!aVoice) fichiers.push(fichierDe(f, "audio", "voix", "Voix"));
    } else if (f.nom === "musique.mp3") fichiers.push(fichierDe(f, "audio", "son", "Musique"));
    else if (f.nom === "bruitages.mp3") fichiers.push(fichierDe(f, "audio", "son", "Bruitages"));
    else if (DOCS_RE.test(f.nom)) {
      const lib = f.nom === "script.json" ? "Script" : f.nom === "REPRISE.md" ? "Reprise" : /^plan-fabrication\.md$/.test(f.nom) ? "Plan de fabrication" : joli(f.nom);
      fichiers.push(fichierDe(f, "texte", "document", lib));
    }
  }
  for (const f of dansSorties) {
    if (estAudio(f.nom)) fichiers.push(fichierDe(f, "audio", "son", joli(f.nom)));
  }
  versions.sort((a, b) => b.modifie_le.localeCompare(a.modifie_le));
  fichiers.sort((a, b) => b.modifie_le.localeCompare(a.modifie_le));
  return {
    episode: versEpisode(e, parCode.get(code) ?? [], retours.length),
    versions: versions.slice(0, MAX_FICHIERS),
    fichiers: fichiers.slice(0, MAX_FICHIERS),
    retours,
  };
}

// ---------- avis de Sacha ----------

const fmtDate = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export interface EntreeRetour {
  chaine: string;
  episode?: string;
  code?: string;
  fichier?: string;
  texte: string;
}

export async function ajouterRetourFichier(r: EntreeRetour): Promise<{ ok: boolean; code: number; erreur?: string }> {
  const dc = dossierChaine(r.chaine);
  if (!dc || !existsSync(dc)) return { ok: false, code: 404, erreur: "Chaîne introuvable" };
  // eslint-disable-next-line no-control-regex
  const texte = r.texte.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, 4000);
  if (!texte) return { ok: false, code: 400, erreur: "Retour vide" };
  let episode: string | null = null;
  if (r.episode !== undefined && r.episode !== null && r.episode !== "") {
    if (!dossierValide(r.episode)) return { ok: false, code: 400, erreur: "Épisode invalide" };
    if (!(await metaBrute(r.chaine, r.episode))) return { ok: false, code: 404, erreur: "Épisode introuvable" };
    episode = r.episode;
  }
  let entree: EntreeAtelier | null = null;
  if (r.code !== undefined && r.code !== null && r.code !== "") {
    if (!RE_CODE.test(r.code)) return { ok: false, code: 400, erreur: "Code invalide" };
    entree = (await indexAtelier()).parCode.get(r.code) ?? null;
    if (!entree) return { ok: false, code: 404, erreur: "Épisode d'atelier introuvable" };
  }
  let fichier: string | null = null;
  if (r.fichier) {
    const f = String(r.fichier);
    if (f.length > 400 || f.includes("\0") || f.startsWith("/") || f.split("/").some((s) => s === ".." || s === "")) return { ok: false, code: 400, erreur: "Fichier invalide" };
    fichier = f;
  }
  const ligne: RetourFichier = { date: new Date().toISOString(), chaine: r.chaine, episode, code: entree?.code ?? null, fichier, texte };
  await appendFile(join(dc, "retours.jsonl"), JSON.stringify(ligne) + "\n", "utf8");
  if (entree) {
    const f = join(entree.dossierAbs, "RETOURS.md");
    if (!sousRacine(f)) return { ok: false, code: 400, erreur: "Chemin invalide" };
    let existe = true;
    try {
      await stat(f);
    } catch {
      existe = false;
    }
    if (!existe) {
      await writeFile(f, "# Retours de Sacha (envoyés depuis la Régie)\n\nÀ lire avant chaque étape de fabrication et avant tout rendu.\n\n", { encoding: "utf8", flag: "wx" }).catch(() => undefined);
    }
    const quand = fmtDate.format(new Date()).replace(",", " à");
    await appendFile(f, `## ${quand} — ${fichier ?? "épisode"}\n${texte}\n\n`, "utf8");
  }
  return { ok: true, code: 200 };
}

export const _u = { readFile, extname };
