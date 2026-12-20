import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { basename, join } from "node:path";
import { JOURNAUX_PRODUCTION, MAISON, RACINE, config, prixDuModele } from "./config.ts";
import { dernierEvenementDe, evenementsDe } from "./evenements.ts";
import type { Source } from "./evenements.ts";
import { libelleDe, libelleParDefaut, nomsChaines } from "./chaines.ts";
import { abreger, lancer, lireFin, lireLignes, uneSeuleFois } from "./util.ts";
import { relatifRacine } from "./chemins.ts";
import { RE_CODE_DANS_CHEMIN, chaineDuCode, codeDeSortie, indexAtelier, indexCourant } from "./atelier-index.ts";
import type { Evenement, Phase, Session, Tokens } from "../shared/types.ts";

interface Fichier {
  id: string;
  chemin: string;
  source: Source;
  mtimeMs: number;
  size: number;
  birthMs: number;
}

interface Agg {
  taille: number;
  offset: number;
  debut: string | null;
  fin: string | null;
  cwd: string | null;
  titreIA: string | null;
  premierUser: string | null;
  modeleInit: string | null;
  modeleDernier: string | null;
  tokens: Map<string, Tokens>;
  idEnAttente: string | null;
  modeleEnAttente: string;
  usageEnAttente: Tokens | null;
  derniersIds: string[];
  dernierRole: "user" | "assistant" | null;
  dernierStop: string | null;
  dernierEvt: string;
  result: { cout: number; erreur: boolean; subtype: string; texte: string } | null;
  touches: string[]; // « c:<code> » ou « s:<dossier de sortie> », la plus récente en dernier
}

const aggs = new Map<string, Agg>();
const fichiers = new Map<string, Fichier>();
const libelles = new Map<string, string>();
const pids = new Map<string, { t: number; pids: number[] }>();

const MARQUEURS = ['"type":"assistant"', '"type": "assistant"', '"type":"user"', '"type": "user"', '"type":"ai-title"', '"type":"result"', '"type": "result"', '"type": "system"'].map((s) => Buffer.from(s));
const MARQUEUR_ASSISTANT = Buffer.from('"type":"assistant"');
const MARQUEUR_ASSISTANT2 = Buffer.from('"type": "assistant"');
const MARQUEUR_RESULT = Buffer.from('"type":"result"');
const DEBUTS_IGNORES = [Buffer.from('{"type":"api-request'), Buffer.from('{"type": "api-request')];

export function modeleCourt(m: string | null | undefined): string | null {
  if (!m) return null;
  const s = m.toLowerCase();
  for (const n of ["opus", "sonnet", "haiku", "fable"]) if (s.includes(n)) return n;
  return m;
}

function vide(): Agg {
  return {
    taille: 0, offset: 0, debut: null, fin: null, cwd: null, titreIA: null, premierUser: null, modeleInit: null, modeleDernier: null,
    tokens: new Map(), idEnAttente: null, modeleEnAttente: "", usageEnAttente: null, derniersIds: [], dernierRole: null, dernierStop: null,
    dernierEvt: "", result: null, touches: [],
  };
}

function ajouter(t: Tokens, u: Tokens): void {
  t.entree += u.entree;
  t.sortie += u.sortie;
  t.cache_lecture += u.cache_lecture;
  t.cache_ecriture += u.cache_ecriture;
}

function engager(a: Agg): void {
  if (a.idEnAttente && a.usageEnAttente) {
    const k = a.modeleEnAttente || "inconnu";
    let t = a.tokens.get(k);
    if (!t) a.tokens.set(k, (t = { entree: 0, sortie: 0, cache_lecture: 0, cache_ecriture: 0 }));
    ajouter(t, a.usageEnAttente);
    a.derniersIds.push(a.idEnAttente);
    if (a.derniersIds.length > 60) a.derniersIds.shift();
  }
  a.idEnAttente = null;
  a.usageEnAttente = null;
}

function traiter(a: Agg, ligne: Buffer, source: Source): void {
  for (const d of DEBUTS_IGNORES) if (ligne.length >= d.length && ligne.subarray(0, d.length).equals(d)) return;
  if (!MARQUEURS.some((m) => ligne.includes(m))) return;
  if (ligne.length > 30_000 && !ligne.includes(MARQUEUR_ASSISTANT) && !ligne.includes(MARQUEUR_ASSISTANT2) && !ligne.includes(MARQUEUR_RESULT)) {
    a.dernierRole = "user"; // gros résultat d'outil : inutile à décoder
    return;
  }
  let o: any;
  try {
    o = JSON.parse(ligne.toString("utf8"));
  } catch {
    return;
  }
  const type = o?.type;
  if (type === "ai-title") {
    if (typeof o.aiTitle === "string" && o.aiTitle) a.titreIA = o.aiTitle;
    return;
  }
  if (type === "system") {
    if (o.subtype === "init") {
      a.modeleInit = modeleCourt(o.model) ?? a.modeleInit;
      if (typeof o.cwd === "string") a.cwd = o.cwd;
    }
    return;
  }
  if (type === "result") {
    a.result = {
      cout: typeof o.total_cost_usd === "number" ? o.total_cost_usd : (a.result?.cout ?? 0),
      erreur: o.is_error === true || (typeof o.subtype === "string" && o.subtype !== "success"),
      subtype: String(o.subtype ?? ""),
      texte: typeof o.result === "string" ? o.result : "",
    };
    a.dernierEvt = dernierEvenementDe(o) ?? a.dernierEvt;
    return;
  }
  if (type !== "assistant" && type !== "user") return;
  if (o.isSidechain === true || o.parent_tool_use_id) return;
  if (typeof o.timestamp === "string") {
    if (!a.debut) a.debut = o.timestamp;
    a.fin = o.timestamp;
  }
  if (!a.cwd && typeof o.cwd === "string") a.cwd = o.cwd;
  a.dernierRole = type;
  if (type === "user") {
    if (!a.premierUser && source === "interactive" && o.isMeta !== true) {
      const ev = evenementsDe(o, source).find((e) => e.type === "utilisateur");
      if (ev) a.premierUser = ev.texte;
    }
    return;
  }
  const msg = o.message ?? {};
  a.dernierStop = msg.stop_reason ?? null;
  if (typeof msg.model === "string" && msg.model !== "<synthetic>") a.modeleDernier = modeleCourt(msg.model);
  const u = msg.usage;
  const id = typeof msg.id === "string" ? msg.id : null;
  if (u && id && !a.derniersIds.includes(id)) {
    if (a.idEnAttente !== id) engager(a);
    a.idEnAttente = id;
    a.modeleEnAttente = modeleCourt(msg.model) ?? "inconnu";
    a.usageEnAttente = {
      entree: u.input_tokens ?? 0,
      sortie: u.output_tokens ?? 0,
      cache_lecture: u.cache_read_input_tokens ?? 0,
      cache_ecriture: u.cache_creation_input_tokens ?? 0,
    };
  }
  if (Array.isArray(msg.content)) {
    for (const b of msg.content) if (b?.type === "tool_use" && b.input && typeof b.input === "object") relever(a, b.input);
  }
  const e = dernierEvenementDe(o);
  if (e) a.dernierEvt = e;
}

const CLES_CHEMINS = ["file_path", "command", "path", "pattern"];
const RE_SORTIE = /out\/t4\/([A-Za-z0-9._-]+)/g;
function noter(a: Agg, cle: string): void {
  const i = a.touches.indexOf(cle);
  if (i >= 0) a.touches.splice(i, 1);
  a.touches.push(cle);
  if (a.touches.length > 60) a.touches.shift();
}
/** Repère les épisodes d'atelier et dossiers de sortie cités dans les chemins d'un appel d'outil. */
function relever(a: Agg, input: Record<string, unknown>): void {
  for (const k of CLES_CHEMINS) {
    const v = input[k];
    if (typeof v !== "string" || !v) continue;
    const t = v.length > 6000 ? v.slice(0, 6000) : v;
    if (t.includes("episodes/")) for (const m of t.matchAll(RE_CODE_DANS_CHEMIN)) noter(a, "c:" + m[1]);
    if (t.includes("out/t4/")) for (const m of t.matchAll(RE_SORTIE)) noter(a, "s:" + m[1]);
  }
}

/** Codes d'atelier touchés par une session (connus de l'index), le plus récent en dernier. */
function codesDe(a: Agg): string[] {
  const idx = indexCourant();
  const res: string[] = [];
  for (const t of a.touches) {
    const code = t.startsWith("c:") ? (idx.parCode.has(t.slice(2)) ? t.slice(2) : null) : codeDeSortie(t.slice(2));
    if (!code) continue;
    const i = res.indexOf(code);
    if (i >= 0) res.splice(i, 1);
    res.push(code);
  }
  return res;
}

/** Codes touchés par chaque session (rempli par toutesLesSessions), le plus récent en dernier. */
export const touchesParSession = new Map<string, string[]>();

async function indexer(f: Fichier): Promise<void> {
  let a = aggs.get(f.chemin);
  if (a && f.size < a.offset) a = undefined; // fichier réécrit
  if (!a) {
    a = vide();
    aggs.set(f.chemin, a);
  }
  if (a.offset >= f.size) {
    a.taille = f.size;
    return;
  }
  const agg = a;
  agg.offset = await lireLignes(f.chemin, agg.offset, f.size, (l) => traiter(agg, l, f.source), 1_500_000);
  agg.taille = f.size;
}

// ---------- découverte des fichiers ----------

function developper(motif: string): string {
  return motif.startsWith("~") ? MAISON + motif.slice(1) : motif;
}

async function racinesProjets(): Promise<string[]> {
  const res: string[] = [];
  for (const motif of config.dossiers_sessions) {
    const segs = developper(motif).split("/").filter((s) => s.length > 0);
    let bases = ["/"];
    for (const s of segs) {
      const suivantes: string[] = [];
      for (const b of bases) {
        if (s.includes("*")) {
          const re = new RegExp("^" + s.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
          try {
            for (const n of await readdir(b)) if (re.test(n)) suivantes.push(join(b, n));
          } catch {
            /* absent */
          }
        } else suivantes.push(join(b, s));
      }
      bases = suivantes;
    }
    res.push(...bases);
  }
  const vus = new Set<string>();
  const uniques: string[] = [];
  for (const r of res) {
    try {
      const rp = await realpath(r);
      if (!vus.has(rp)) {
        vus.add(rp);
        uniques.push(rp);
      }
    } catch {
      /* absent */
    }
  }
  return uniques;
}

let cacheScan: { t: number; v: Fichier[] } | null = null;
async function scanner(): Promise<Fichier[]> {
  if (cacheScan && Date.now() - cacheScan.t < 2000) return cacheScan.v;
  const limite = Date.now() - config.historique_jours * 86400_000;
  const res = new Map<string, Fichier>();
  try {
    for (const n of await readdir(JOURNAUX_PRODUCTION)) {
      if (!n.endsWith(".jsonl")) continue;
      const chemin = join(JOURNAUX_PRODUCTION, n);
      const st = await stat(chemin).catch(() => null);
      if (!st || st.mtimeMs < limite) continue;
      res.set("p:" + n.slice(0, -6), { id: "p:" + n.slice(0, -6), chemin, source: "production", mtimeMs: st.mtimeMs, size: st.size, birthMs: st.birthtimeMs });
    }
  } catch {
    /* pas de production */
  }
  const prefixe = config.prefixe_projets.toLowerCase();
  for (const racine of await racinesProjets()) {
    let projets: string[] = [];
    try {
      projets = await readdir(racine);
    } catch {
      continue;
    }
    for (const p of projets) {
      if (!p.toLowerCase().startsWith(prefixe)) continue;
      let noms: string[] = [];
      try {
        noms = await readdir(join(racine, p));
      } catch {
        continue;
      }
      for (const n of noms) {
        if (!n.endsWith(".jsonl")) continue;
        const chemin = join(racine, p, n);
        const st = await stat(chemin).catch(() => null);
        if (!st || st.mtimeMs < limite) continue;
        const id = "i:" + basename(n, ".jsonl");
        const ex = res.get(id);
        if (!ex || ex.size < st.size) res.set(id, { id, chemin, source: "interactive", mtimeMs: st.mtimeMs, size: st.size, birthMs: st.birthtimeMs });
      }
    }
  }
  const v = [...res.values()];
  fichiers.clear();
  for (const f of v) fichiers.set(f.id, f);
  cacheScan = { t: Date.now(), v };
  return v;
}

const rafraichirTout = uneSeuleFois(async () => {
  await indexAtelier();
  const liste = await scanner();
  for (const n of await nomsChaines()) libelles.set(n.nom, n.libelle);
  await titresProduction();
  for (const f of liste) await indexer(f);
  // processus des journaux de production non terminés
  for (const f of liste) {
    if (f.source !== "production") continue;
    const a = aggs.get(f.chemin);
    if (a?.result || Date.now() - f.mtimeMs > 3 * 3600_000) continue;
    await pidsDuJournal(f.chemin);
  }
});

export async function pidsDuJournal(chemin: string): Promise<number[]> {
  const c = pids.get(chemin);
  if (c && Date.now() - c.t < 5000) return c.pids;
  const sortie = await lancer("lsof", ["-t", chemin], 8000);
  const trouves: number[] = [];
  for (const l of sortie.split("\n")) {
    const pid = Number(l.trim());
    if (!pid) continue;
    const cmd = await lancer("ps", ["-o", "command=", "-p", String(pid)], 4000);
    if (/claude/.test(cmd)) trouves.push(pid);
  }
  pids.set(chemin, { t: Date.now(), pids: trouves });
  return trouves;
}

// ---------- titres de production (production.log) ----------

let titresLog: { mtime: number; map: Map<string, string> } | null = null;
async function titresProduction(): Promise<Map<string, string>> {
  const f = join(JOURNAUX_PRODUCTION, "production.log");
  try {
    const st = await stat(f);
    if (titresLog && titresLog.mtime === st.mtimeMs) return titresLog.map;
    const map = new Map<string, string>();
    for (const l of (await readFile(f, "utf8")).split("\n")) {
      const m = l.match(/^(\d{4}-\d\d-\d\d) \d\d:\d\d (\S+) #(\d+) : « (.+) » en cours/);
      if (m) map.set(`${m[1]}|${m[2]}|${m[3]}`, m[4]);
    }
    titresLog = { mtime: st.mtimeMs, map };
    return map;
  } catch {
    return new Map();
  }
}

// ---------- construction des sessions ----------

function coutEstime(a: Agg): number {
  let total = 0;
  for (const [m, t] of a.tokens) {
    const p = prixDuModele(m);
    if (!p) continue;
    total += (t.entree * p.entree + t.sortie * p.sortie + t.cache_lecture * p.cache_lecture + t.cache_ecriture * p.cache_ecriture) / 1e6;
  }
  return total;
}

function totalTokens(a: Agg): Tokens {
  const r: Tokens = { entree: 0, sortie: 0, cache_lecture: 0, cache_ecriture: 0 };
  for (const t of a.tokens.values()) ajouter(r, t);
  if (a.usageEnAttente) ajouter(r, a.usageEnAttente);
  return r;
}

function chaineDuCwd(cwd: string | null): { chaine: string | null; dossier: string | null } {
  if (!cwd) return { chaine: null, dossier: null };
  const r = relatifRacine(cwd);
  if (r === "" || r === ".") return { chaine: null, dossier: "." };
  const m = r.match(/^chaines\/([^/]+)/);
  if (m) return { chaine: m[1], dossier: r };
  return { chaine: null, dossier: r };
}

function sessionDe(f: Fichier, a: Agg, titres: Map<string, string>): Session | null {
  const maintenant = Date.now();
  const age = maintenant - f.mtimeMs;
  const tokens = totalTokens(a);
  if (f.source === "production") {
    const nom = basename(f.chemin, ".jsonl");
    const m = nom.match(/^(\d{4}-\d\d-\d\d)-(\d{4})-(.+?)-(\d+|titres)(?:-(ecriture|fabrication|relecture))?$/);
    const chaine = m?.[3] ?? null;
    const n = m?.[4] ?? "";
    const phase: Phase = n === "titres" ? "titres" : ((m?.[5] as Phase | undefined) ?? "episode");
    const lib = chaine ? (libelles.get(chaine) ?? libelleParDefaut(chaine)) : nom;
    const titreLog = m && n !== "titres" ? titres.get(`${m[1]}|${chaine}|${n}`) : undefined;
    const base = titreLog ?? (n === "titres" ? `${lib} · nouveaux titres` : `${lib} · épisode ${n}`);
    const suffixe = phase === "ecriture" ? " (écriture)" : phase === "fabrication" ? " (fabrication)" : phase === "relecture" ? " (relecture)" : "";
    const pidsEnCours = pids.get(f.chemin)?.pids ?? [];
    const termine = !!a.result;
    const vivante = !termine && (age < 120_000 || pidsEnCours.length > 0);
    let issue: Session["issue"] = null;
    let raison: string | null = null;
    if (a.result) {
      issue = a.result.erreur ? "echec" : "reussie";
      if (a.result.erreur) raison = abreger(a.result.texte || a.result.subtype || "Échec", 300);
    } else if (!vivante && age > 10 * 60_000) {
      issue = "echec";
      raison = f.size === 0 ? "Session lancée sans sortie." : "Session interrompue avant la fin.";
    }
    const debut = a.debut ?? new Date(f.birthMs || f.mtimeMs).toISOString();
    return {
      id: f.id,
      source: "production",
      titre: base + suffixe,
      chaine,
      dossier_travail: a.cwd ? relatifRacine(a.cwd) : chaine ? `chaines/${chaine}` : null,
      phase,
      modele: a.modeleInit ?? a.modeleDernier,
      debut,
      maj: new Date(f.mtimeMs).toISOString(),
      vivante,
      attend_reponse: false,
      dernier_evenement: a.dernierEvt || (f.size === 0 ? "Aucune sortie" : ""),
      tokens,
      cout_usd: a.result ? a.result.cout : tokens.sortie + tokens.entree > 0 ? coutEstime(a) : null,
      cout_estime: !a.result,
      issue,
      raison,
      arretable: vivante && pidsEnCours.length > 0,
      episode_atelier: codesDe(a).at(-1) ?? null,
    };
  }
  if (!a.debut && !a.premierUser && !a.titreIA && tokens.sortie === 0) return null;
  if (a.premierUser?.startsWith("Name this chat") && !a.titreIA) return null; // sessions d'aide au nommage
  const { chaine: chaineCwd, dossier } = chaineDuCwd(a.cwd);
  const episodeAtelier = codesDe(a).at(-1) ?? null;
  // une session lancée à la racine reste « Tiktok général » même si elle a lu des épisodes ; seules celles de l'atelier
  // (essais/…) sont rattachées à la chaîne de l'épisode qu'elles fabriquent
  const dansAtelier = !!dossier && dossier.startsWith("essais/");
  const chaine = chaineCwd ?? (episodeAtelier && dansAtelier ? chaineDuCode(episodeAtelier) : null);
  const finTour = a.dernierRole === "assistant" && a.dernierStop === "end_turn";
  const titre = a.titreIA ?? (a.premierUser ? abreger(a.premierUser, 80) : "Session sans titre");
  return {
    id: f.id,
    source: "interactive",
    titre,
    chaine,
    dossier_travail: dossier,
    phase: null,
    modele: a.modeleDernier,
    debut: a.debut ?? new Date(f.birthMs || f.mtimeMs).toISOString(),
    maj: new Date(f.mtimeMs).toISOString(),
    vivante: age < 120_000 && !finTour,
    attend_reponse: finTour && age < 3 * 3600_000,
    dernier_evenement: a.dernierEvt,
    tokens,
    cout_usd: coutEstime(a),
    cout_estime: true,
    issue: null,
    raison: null,
    arretable: false,
    episode_atelier: episodeAtelier,
  };
}

export async function toutesLesSessions(): Promise<Session[]> {
  await rafraichirTout();
  const titres = await titresProduction();
  const res: Session[] = [];
  for (const f of fichiers.values()) {
    const a = aggs.get(f.chemin);
    if (!a) continue;
    const s = sessionDe(f, a, titres);
    if (s) {
      res.push(s);
      touchesParSession.set(s.id, codesDe(a));
    }
  }
  return res.sort((x, y) => y.maj.localeCompare(x.maj));
}

export function enCours(s: Session): boolean {
  return s.vivante || s.attend_reponse;
}

export async function sessionParId(id: string): Promise<Session | null> {
  await rafraichirTout();
  const f = fichiers.get(id);
  if (!f) return null;
  // mise à jour immédiate de ce fichier
  const st = await stat(f.chemin).catch(() => null);
  if (st) {
    f.size = st.size;
    f.mtimeMs = st.mtimeMs;
    await indexer(f);
  }
  const a = aggs.get(f.chemin);
  return a ? sessionDe(f, a, await titresProduction()) : null;
}

export function cheminDe(id: string): string | null {
  return fichiers.get(id)?.chemin ?? null;
}
export function sourceDe(id: string): Source {
  return id.startsWith("p:") ? "production" : "interactive";
}

/** Les 400 derniers événements lisibles. */
export async function evenementsRecents(id: string, max = 400): Promise<Evenement[]> {
  const chemin = cheminDe(id);
  if (!chemin) return [];
  const source = sourceDe(id);
  for (let octets = 1 << 20; ; octets *= 4) {
    const { lignes, complet } = await lireFin(chemin, octets);
    const evts: Evenement[] = [];
    let tPrec: string | undefined;
    for (const l of lignes) {
      if (l.length > 6_000_000 || !MARQUEURS.some((m) => l.includes(m.toString()))) continue;
      try {
        const o = JSON.parse(l);
        evts.push(...evenementsDe(o, source, tPrec));
        if (typeof o.timestamp === "string") tPrec = o.timestamp;
      } catch {
        /* ligne partielle */
      }
    }
    if (evts.length >= max || complet || octets >= 32 << 20) return evts.slice(-max);
  }
}

export async function evenementsDepuis(id: string, depuis: number, jusqu: number): Promise<{ evts: Evenement[]; offset: number }> {
  const chemin = cheminDe(id);
  if (!chemin) return { evts: [], offset: depuis };
  const source = sourceDe(id);
  const evts: Evenement[] = [];
  let tPrec: string | undefined;
  const offset = await lireLignes(chemin, depuis, jusqu, (l) => {
    if (!MARQUEURS.some((m) => l.includes(m))) return;
    try {
      const o = JSON.parse(l.toString("utf8"));
      evts.push(...evenementsDe(o, source, tPrec));
      if (typeof o.timestamp === "string") tPrec = o.timestamp;
    } catch {
      /* ignorer */
    }
  });
  return { evts, offset };
}

export async function tailleFichier(id: string): Promise<number> {
  const chemin = cheminDe(id);
  if (!chemin) return 0;
  return (await stat(chemin).catch(() => null))?.size ?? 0;
}

export const _utilises = { RACINE, libelleDe };
