// Index des épisodes d'atelier (dossiers essais/.../episodes/<code>) : chaîne, sorties rattachées, étape, lien avec les épisodes publiés.
// Aucun import de sessions.ts : sessions.ts s'appuie sur ce module pour rattacher une session à un épisode.
import { open, readdir, readFile, stat } from "node:fs/promises";
import { basename, extname, join, resolve, sep } from "node:path";
import { RACINE, config } from "./config.ts";
import type { ConfigAtelier } from "./config.ts";
import { sousRacine } from "./chemins.ts";
import type { EtapeFabrication } from "../shared/types.ts";

export const RE_CODE = /^[a-z]\d+[a-z]?-[\w-]+$/;
export const RE_CODE_DANS_CHEMIN = /episodes\/([a-z]\d+[a-z]?-[\w-]+)/g;
const IGNORES_DOSSIERS = new Set(["bundle", "node_modules"]);
const EXT_IMAGE = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const EXT_AUDIO = new Set([".mp3", ".wav"]);

export interface Fich {
  abs: string;
  nom: string;
  rel: string; // relatif au dossier parcouru
  depth: number; // 1 = dans le dossier, 2 = dans un sous-dossier
  mtime: number;
  size: number;
}

/** Fichiers d'un dossier sur 2 niveaux au plus (dossiers cachés et « bundle » ignorés). */
export async function parcourir(dir: string, prof = 2, cap = 3000): Promise<Fich[]> {
  const res: Fich[] = [];
  async function lire(d: string, depth: number, prefixe: string): Promise<void> {
    let ents;
    try {
      ents = await readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of ents) {
      if (res.length >= cap) return;
      if (e.name.startsWith(".")) continue;
      const abs = join(d, e.name);
      if (e.isDirectory()) {
        if (depth < prof && !IGNORES_DOSSIERS.has(e.name)) await lire(abs, depth + 1, prefixe + e.name + "/");
      } else if (e.isFile()) {
        const st = await stat(abs).catch(() => null);
        if (st) res.push({ abs, nom: e.name, rel: prefixe + e.name, depth, mtime: st.mtimeMs, size: st.size });
      }
    }
  }
  await lire(dir, 1, "");
  return res;
}

export const estImage = (nom: string) => EXT_IMAGE.has(extname(nom).toLowerCase());
export const estAudio = (nom: string) => EXT_AUDIO.has(extname(nom).toLowerCase());
export const estVideo = (nom: string) => extname(nom).toLowerCase() === ".mp4";

export interface EntreeAtelier {
  code: string;
  slug: string;
  chaine: string;
  atelier: number;
  dossierAbs: string;
  dossier: string; // relatif à la racine
  sortiesAbs: string[];
  sorties: string[]; // relatifs à la racine
  partages: string[]; // sorties partagées avec un autre épisode (fichiers filtrés)
  titre: string;
  serie: string | null;
  etape: EtapeFabrication;
  modifie: number; // ms
  publie: { chaine: string; dossier: string; score: number; brouillon: boolean } | null;
  vignette: Fich | null;
}

interface MetaLeger {
  chaine: string;
  dossier: string;
  texte: string; // source + note
  source: string;
  brouillon: boolean; // meta pas prêt : pas de blocage, pas mis de côté, pas de publication
}

export function slugDe(code: string): string {
  return code.replace(/^[a-z]\d+[a-z]?-/, "");
}

function normaliser(nom: string): string {
  return nom.replace(/^\d{4}-\d\d-\d\d[a-z]?-/, "").replace(/-p1$/, "");
}

function echapper(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ---------- caches ----------

const citesCache = new Map<string, { mtime: number; size: number; dirs: string[] }>();
const scriptsCache = new Map<string, { mtime: number; size: number; titre: string | null; serie: string | null }>();
const metasCache = new Map<string, { mtime: number; m: MetaLeger | null }>();

async function lireDebut(chemin: string, max: number): Promise<string> {
  const fd = await open(chemin, "r");
  try {
    const buf = Buffer.allocUnsafe(max);
    const { bytesRead } = await fd.read(buf, 0, max, 0);
    return buf.subarray(0, bytesRead).toString("utf8");
  } finally {
    await fd.close();
  }
}

async function citesDe(f: Fich, motif: RegExp): Promise<string[]> {
  const c = citesCache.get(f.abs);
  if (c && c.mtime === f.mtime && c.size === f.size) return c.dirs;
  const dirs: string[] = [];
  try {
    const t = await lireDebut(f.abs, 200 * 1024);
    for (const m of t.matchAll(motif)) if (!dirs.includes(m[1])) dirs.push(m[1]);
  } catch {
    /* illisible */
  }
  citesCache.set(f.abs, { mtime: f.mtime, size: f.size, dirs });
  return dirs;
}

async function scriptDe(f: Fich): Promise<{ titre: string | null; serie: string | null }> {
  const c = scriptsCache.get(f.abs);
  if (c && c.mtime === f.mtime && c.size === f.size) return c;
  let titre: string | null = null;
  let serie: string | null = null;
  if (f.size <= 3_000_000) {
    try {
      const o = JSON.parse(await readFile(f.abs, "utf8"));
      if (typeof o?.titre === "string") titre = o.titre;
      if (typeof o?.serie === "string") serie = o.serie;
    } catch {
      /* script illisible */
    }
  }
  scriptsCache.set(f.abs, { mtime: f.mtime, size: f.size, titre, serie });
  return { titre, serie };
}

async function metasPubliees(): Promise<MetaLeger[]> {
  const res: MetaLeger[] = [];
  let chaines: string[] = [];
  try {
    chaines = await readdir(join(RACINE, "chaines"));
  } catch {
    return res;
  }
  for (const c of chaines) {
    let eps: string[] = [];
    try {
      eps = await readdir(join(RACINE, "chaines", c, "episodes"));
    } catch {
      continue;
    }
    for (const e of eps) {
      const f = join(RACINE, "chaines", c, "episodes", e, "meta.json");
      const st = await stat(f).catch(() => null);
      if (!st) continue;
      let ent = metasCache.get(f);
      if (!ent || ent.mtime !== st.mtimeMs) {
        let m: MetaLeger | null = null;
        try {
          const o = JSON.parse(await readFile(f, "utf8"));
          const source = typeof o?.source === "string" ? o.source : "";
          const note = typeof o?.note === "string" ? o.note : "";
          const pub = o?.publication;
          const pubVide = !pub || (typeof pub === "object" && Object.keys(pub).length === 0);
          const brouillon = o?.pret_a_publier !== true && !o?.blocage && !o?.mis_de_cote_le && o?.statut !== "mis de côté" && pubVide;
          m = { chaine: c, dossier: e, source, texte: `${source} ${note}`, brouillon };
        } catch {
          m = null;
        }
        ent = { mtime: st.mtimeMs, m };
        metasCache.set(f, ent);
      }
      if (ent.m) res.push(ent.m);
    }
  }
  return res;
}

// ---------- scan ----------

export interface IndexAtelier {
  t: number;
  entrees: EntreeAtelier[];
  parCode: Map<string, EntreeAtelier>;
  parSortie: Map<string, EntreeAtelier[]>; // « essais/…/out/t4/lutins-p2 » → épisodes
}

let cache: IndexAtelier | null = null;
let enCours: Promise<IndexAtelier> | null = null;
let vide: IndexAtelier = { t: 0, entrees: [], parCode: new Map(), parSortie: new Map() };

function chaineDuCodeConf(code: string, conf: ConfigAtelier): string | null {
  for (const p of conf.prefixes) {
    try {
      if (new RegExp(p.motif).test(code)) return p.chaine;
    } catch {
      /* motif invalide */
    }
  }
  return null;
}

async function etreDossier(p: string): Promise<boolean> {
  return (await stat(p).catch(() => null))?.isDirectory() ?? false;
}

/** Marqueur de partie d'un nom de fichier : « p2 » dans « lutins-p2-v3.mp4 », sinon null. */
function partieDe(nom: string): string | null {
  return nom.match(/(?:^|[-_/])p(\d+)(?=$|[-_.])/i)?.[1] ?? null;
}

/** Garde, parmi les fichiers d'une sortie partagée, ceux qui appartiennent à cet épisode. */
export function filtrerPartage(e: { code: string; slug: string }, fichiers: Fich[]): Fich[] {
  const partie = e.slug.match(/-p(\d+)$/)?.[1] ?? "1";
  return fichiers.filter((f) => {
    const nom = f.rel.toLowerCase();
    const p = partieDe(nom);
    if (p !== null) return p === partie; // « -p2- » dans le nom : propre à la partie 2
    return partie === "1" || nom.includes(e.code.toLowerCase()); // sans marqueur : partie 1, ou nom contenant le code
  });
}

interface Brouillon {
  code: string;
  slug: string;
  chaine: string;
  atelier: number;
  conf: ConfigAtelier;
  dossierAbs: string;
  fichiersEp: Fich[];
  liens: { m: MetaLeger; score: number }[];
  fort: string[]; // sorties rattachées par le nom ou par un épisode publié
  cites: string[]; // sorties seulement citées dans les fichiers de l'épisode
  manuelles: string[] | null;
}

async function scanner(): Promise<IndexAtelier> {
  const metas = await metasPubliees();
  const entrees: EntreeAtelier[] = [];
  const confs = config.ateliers ?? [];
  for (let ia = 0; ia < confs.length; ia++) {
    const conf = confs[ia];
    const racineEp = resolve(RACINE, conf.episodes);
    const racineSo = resolve(RACINE, conf.sorties);
    if (!sousRacine(racineEp) || !sousRacine(racineSo)) continue;
    const relSo = conf.sorties.replace(/\/+$/, "");
    const reSortie = new RegExp(echapper(relSo) + "/([^/]+)");
    const reCite = /out\/t4\/([A-Za-z0-9._-]+)/g;
    let codes: string[] = [];
    try {
      codes = (await readdir(racineEp, { withFileTypes: true })).filter((e) => e.isDirectory() && RE_CODE.test(e.name) && !e.name.startsWith(".")).map((e) => e.name);
    } catch {
      continue;
    }
    let dirsSorties = new Set<string>();
    try {
      dirsSorties = new Set((await readdir(racineSo, { withFileTypes: true })).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name));
    } catch {
      /* pas de sorties */
    }

    // --- phase A : candidats de chaque épisode
    const bro: Brouillon[] = [];
    for (const code of codes.sort()) {
      const chaine = chaineDuCodeConf(code, conf);
      if (!chaine) continue;
      const slug = slugDe(code);
      const fichiersEp = await parcourir(join(racineEp, code), 2, 600);
      const reCode = new RegExp("(?<![\\w-])" + echapper(code) + "(?![\\w-])");
      const liens: Brouillon["liens"] = [];
      for (const m of metas) {
        let score = 0;
        if (reCode.test(m.texte)) score = 3;
        else if (m.chaine === chaine && normaliser(m.dossier) === normaliser(slug)) score = 2;
        if (score) liens.push({ m, score });
      }
      const fort: string[] = [];
      const cites: string[] = [];
      const ajouter = (d: string, l: string[]) => {
        if (dirsSorties.has(d) && !fort.includes(d) && !cites.includes(d)) l.push(d);
      };
      let manuelles: string[] | null = null;
      for (const d of conf.sorties_manuelles?.[code] ?? []) {
        const abs = d.includes("/") ? resolve(RACINE, d) : join(racineSo, d);
        if (sousRacine(abs) && (await etreDossier(abs)) && abs.startsWith(racineSo + sep)) {
          (manuelles ??= []).push(abs.slice(racineSo.length + 1).split(sep)[0]);
        }
      }
      if (!manuelles) {
        const m = slug.match(/-p(\d+)$/);
        ajouter(slug, fort);
        if (slug.endsWith("-p1")) ajouter(slug.slice(0, -3), fort);
        const premier = slug.split("-")[0];
        if ((!m || m[1] === "1") && premier.length >= 4) ajouter(premier, fort);
        for (const l of liens) {
          const sm = l.m.source.match(reSortie);
          if (sm) ajouter(sm[1], fort);
        }
        for (const f of fichiersEp) {
          if (f.depth !== 1) continue;
          const ext = extname(f.nom).toLowerCase();
          if (![".md", ".json", ".py"].includes(ext) || ["words.json", "mots.json", "bouche.json"].includes(f.nom)) continue;
          for (const d of await citesDe(f, reCite)) ajouter(d, cites);
        }
      }
      bro.push({ code, slug, chaine, atelier: ia, conf, dossierAbs: join(racineEp, code), fichiersEp, liens, fort, cites, manuelles });
    }

    // --- phase B : sorties retenues
    const marcheCache = new Map<string, Fich[]>();
    const marche = async (d: string) => {
      let r = marcheCache.get(d);
      if (!r) marcheCache.set(d, (r = await parcourir(join(racineSo, d), 2, 3000)));
      return r;
    };
    const parNom = new Map<string, Set<string>>();
    for (const b of bro) for (const d of b.fort) parNom.set(d, (parNom.get(d) ?? new Set()).add(b.code));
    const retenues = new Map<string, string[]>();
    for (const b of bro) {
      let sel: string[] = b.manuelles ?? [...b.fort];
      if (!b.manuelles) {
        const mots = b.slug.split("-").filter((w) => w.length >= 3);
        for (const d of b.cites) {
          const partage = d.split(/[-_.]/).some((w) => w.length >= 3 && mots.includes(w));
          const dejaAilleurs = [...(parNom.get(d) ?? [])].some((c) => c !== b.code);
          if (!partage && dejaAilleurs) continue;
          // dossier cité en passant (référence commune) : sans vidéo, il n'est pas la sortie de l'épisode
          if (!partage && !(await marche(d)).some((f) => estVideo(f.nom))) continue;
          sel.push(d);
        }
      }
      retenues.set(b.code, sel);
    }
    const compte = new Map<string, number>();
    for (const sel of retenues.values()) for (const d of sel) compte.set(d, (compte.get(d) ?? 0) + 1);

    // --- phase C : contenu, étape, lien avec l'épisode publié
    for (const b of bro) {
      const sorties = retenues.get(b.code) ?? [];
      let publie: EntreeAtelier["publie"] = null;
      for (const l of b.liens.sort((x, y) => y.score - x.score || y.m.dossier.localeCompare(x.m.dossier))) {
        publie = { chaine: l.m.chaine, dossier: l.m.dossier, score: l.score, brouillon: l.m.brouillon };
        break;
      }
      if (!publie) {
        for (const m of metas) {
          if (m.chaine !== b.chaine) continue;
          const sm = m.source.match(reSortie);
          if (sm && sorties.includes(sm[1])) {
            publie = { chaine: m.chaine, dossier: m.dossier, score: 1, brouillon: m.brouillon };
            break;
          }
        }
      }
      let modifie = 0;
      let aRendu = false;
      let aImage = false;
      let aVoix = false;
      const vig: { f: Fich | null } = { f: null };
      const vue = (f: Fich, versEpisode: boolean) => {
        if (f.mtime > modifie) modifie = f.mtime;
        if (estVideo(f.nom)) aRendu = true;
        if (estImage(f.nom)) {
          aImage = true;
          if (!vig.f || f.mtime > vig.f.mtime) vig.f = f;
        }
        if (versEpisode && f.depth === 1 && (f.nom === "voice.mp3" || f.nom === "voix.wav")) aVoix = true;
      };
      for (const f of b.fichiersEp) vue(f, true);
      const sortiesAbs: string[] = [];
      for (const d of sorties) {
        sortiesAbs.push(join(racineSo, d));
        const fs = await marche(d);
        for (const f of (compte.get(d) ?? 0) > 1 ? filtrerPartage(b, fs) : fs) vue(f, false);
      }
      const sc = b.fichiersEp.find((f) => f.depth === 1 && f.nom === "script.json");
      const meta = sc ? await scriptDe(sc) : { titre: null, serie: null };
      const lisible = b.slug.replace(/-/g, " ");
      // « finition » seulement quand le meta.json de l'épisode est prêt (brouillon = encore en fabrication : étape d'après les fichiers)
      const etape: EtapeFabrication = publie && !publie.brouillon ? "finition" : aRendu ? "rendu" : aImage ? "planches" : aVoix ? "voix" : "script";
      entrees.push({
        code: b.code,
        slug: b.slug,
        chaine: b.chaine,
        atelier: b.atelier,
        dossierAbs: b.dossierAbs,
        dossier: conf.episodes.replace(/\/+$/, "") + "/" + b.code,
        sortiesAbs,
        sorties: sorties.map((d) => relSo + "/" + d),
        partages: sorties.filter((d) => (compte.get(d) ?? 0) > 1).map((d) => relSo + "/" + d),
        titre: meta.titre ?? lisible.charAt(0).toUpperCase() + lisible.slice(1),
        serie: meta.serie ? meta.serie.replace(/\s*\([^)]*\)\s*$/, "").trim() || null : null, // « Dans cette ville… (ville-absurde) » → « Dans cette ville… »
        etape,
        modifie, // mtime des fichiers seulement (jamais des dossiers)
        publie,
        vignette: vig.f,
      });
    }
  }
  const parCode = new Map(entrees.map((e) => [e.code, e]));
  const parSortie = new Map<string, EntreeAtelier[]>();
  for (const e of entrees) for (const s of e.sorties) parSortie.set(s, [...(parSortie.get(s) ?? []), e]);
  return { t: Date.now(), entrees, parCode, parSortie };
}

/** Index mis en cache 10 s (un seul scan à la fois). */
export async function indexAtelier(): Promise<IndexAtelier> {
  if (cache && Date.now() - cache.t < 10_000) return cache;
  if (!enCours) {
    enCours = scanner()
      .then((i) => {
        cache = i;
        vide = i;
        return i;
      })
      .catch((e) => {
        console.error("atelier :", e);
        return cache ?? vide;
      })
      .finally(() => {
        enCours = null;
      });
  }
  return enCours;
}

/** Accès synchrone au dernier index calculé (sessions.ts). */
export function indexCourant(): IndexAtelier {
  return cache ?? vide;
}

export function chaineDuCode(code: string): string | null {
  return indexCourant().parCode.get(code)?.chaine ?? null;
}

/** Épisode d'atelier pour un dossier de sortie (nom court sous out/t4) : celui dont le slug le désigne, sinon le premier. */
export function codeDeSortie(nom: string): string | null {
  const idx = indexCourant();
  for (const [rel, es] of idx.parSortie) {
    if (basename(rel) !== nom) continue;
    return (es.find((e) => e.slug === nom || e.slug.replace(/-p1$/, "") === nom) ?? es[0])?.code ?? null;
  }
  return null;
}

export async function codePourPublie(chaine: string, dossier: string): Promise<string | null> {
  const idx = await indexAtelier();
  let meilleur: EntreeAtelier | null = null;
  for (const e of idx.entrees) {
    if (e.publie?.chaine === chaine && e.publie.dossier === dossier && (!meilleur || e.publie.score > (meilleur.publie?.score ?? 0))) meilleur = e;
  }
  return meilleur?.code ?? null;
}
