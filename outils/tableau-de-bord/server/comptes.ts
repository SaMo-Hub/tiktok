import { join } from "node:path";
import { RACINE, config } from "./config.ts";
import { listeChaines } from "./chaines.ts";
import { etatBuffer } from "./buffer.ts";
import { construireEpisode } from "./episodes.ts";
import { dossierEpisode } from "./chemins.ts";
import { existe, lireJson, lireLignes, ajouterJours, auj, ecartJours, mediane } from "./util.ts";
import { stat } from "node:fs/promises";
import type { EtatComptes, FicheCompte, VideoCompte } from "../shared/types.ts";

// comptes.json (réglages) est dans outils/suivi/ ; les relevés de releve.py sont dans suivi/ à la racine
const SUIVI = join(RACINE, "outils", "suivi");
const RELEVES = join(RACINE, "suivi");

interface ReleveCompte {
  date: string;
  heure?: string;
  pseudo: string;
  abonnes: number | null;
  likes?: number | null;
  videos?: number | null;
}
export interface ReleveVideo {
  date: string;
  video_id: string;
  pseudo: string;
  chaine?: string | null;
  episode?: string | null;
  vues: number;
  likes: number;
  commentaires: number;
  partages: number;
  enregistrements: number;
  lien?: string;
  publiee_le?: string;
  publiee?: string; // nom du champ écrit par outils/suivi/releve.py
}

const cacheJsonl = new Map<string, { size: number; mtime: number; offset: number; lignes: any[] }>();
/** Lecture incrémentale d'un petit jsonl de suivi. */
export async function lireJsonl<T>(chemin: string): Promise<T[]> {
  let st;
  try {
    st = await stat(chemin);
  } catch {
    return [];
  }
  let c = cacheJsonl.get(chemin);
  if (c && st.size < c.offset) c = undefined;
  if (!c) c = { size: 0, mtime: 0, offset: 0, lignes: [] };
  if (st.size > c.offset) {
    const cc = c;
    cc.offset = await lireLignes(chemin, cc.offset, st.size, (l) => {
      try {
        cc.lignes.push(JSON.parse(l.toString("utf8")));
      } catch {
        /* ligne invalide */
      }
    });
  }
  c.size = st.size;
  cacheJsonl.set(chemin, c);
  return c.lignes as T[];
}

export async function videosSuivies(): Promise<ReleveVideo[]> {
  return lireJsonl<ReleveVideo>(join(RELEVES, "videos.jsonl"));
}

interface ConfSuivi {
  objectif_abonnes?: number;
  objectif_vues_30j?: number;
  comptes?: { pseudo: string; publie?: string; anciens?: string[] }[];
}

function chaineDePublie(publie: string | undefined): string | null {
  const m = publie?.match(/^[a-z0-9-]+/);
  return m ? m[0] : null;
}

function dernierParJour<T extends { date: string }>(xs: T[]): Map<string, T> {
  const m = new Map<string, T>();
  for (const x of xs) m.set(x.date, x); // l'ordre du fichier = ordre chronologique
  return m;
}

export async function etatComptes(): Promise<EtatComptes> {
  const conf = await lireJson<ConfSuivi>(join(SUIVI, "comptes.json"), {});
  const objAbonnes = conf.objectif_abonnes ?? 10000;
  const objVues = conf.objectif_vues_30j ?? 100000;
  const dispo = await existe(join(RELEVES, "comptes.jsonl"));
  const relevesC = await lireJsonl<ReleveCompte>(join(RELEVES, "comptes.jsonl"));
  const relevesV = await videosSuivies();
  const buf = await etatBuffer();
  const chaines = await listeChaines(buf);
  const aujourdhui = auj();

  const derniersReleves = relevesC.length ? relevesC.reduce((m, r) => (r.date > m ? r.date : m), "") : "";
  const fiches: FicheCompte[] = [];

  for (const c of conf.comptes ?? []) {
    const chaineActuelle = chaineDePublie(c.publie);
    const chaineInfo = chaines.find((x) => x.compte_tiktok === c.pseudo || (chaineActuelle && x.nom === chaineActuelle && x.compte_tiktok));
    const avatar = chaines.find((x) => x.compte_tiktok === c.pseudo && x.avatar)?.avatar ?? chaineInfo?.avatar ?? null;
    const pseudos = new Set([c.pseudo, ...(c.anciens ?? [])]);
    const mine = relevesC.filter((r) => pseudos.has(r.pseudo));
    const parJour = dernierParJour(mine);
    const jours = [...parJour.keys()].sort();
    const courbe = jours.map((d) => ({ date: d, abonnes: parJour.get(d)!.abonnes ?? 0 })).filter((p) => parJour.get(p.date)!.abonnes != null);
    const dernier = jours.length ? parJour.get(jours[jours.length - 1])! : null;
    const abonnes = dernier?.abonnes ?? null;
    // releve.py écrit `heure` en horodatage complet ; les vieux relevés importés peuvent n'avoir qu'une heure seule
    const derniereMesure = dernier ? (dernier.heure?.includes("T") ? dernier.heure : `${dernier.date}${dernier.heure ? "T" + dernier.heure : ""}`) : null;
    const introuvable = dispo && (abonnes == null || (!!derniersReleves && !!dernier && ecartJours(dernier.date, derniersReleves) > 3) || (!dernier && relevesC.length > 0));

    // vidéos du compte
    const vidsC = relevesV.filter((v) => pseudos.has(v.pseudo));
    const parVideo = new Map<string, ReleveVideo[]>();
    for (const v of vidsC) {
      const l = parVideo.get(v.video_id) ?? [];
      l.push(v);
      parVideo.set(v.video_id, l);
    }
    const dernieres = [...parVideo.values()].map((l) => l[l.length - 1]);
    const med = mediane(dernieres.map((v) => v.vues));
    const videos: VideoCompte[] = [];
    const parId = new Map<string, VideoCompte>();
    for (const v of dernieres) {
      let titre: string | null = null;
      let vignette: string | null = null;
      if (v.chaine && v.episode && dossierEpisode(v.chaine, v.episode)) {
        const ep = await construireEpisode(v.chaine, v.episode, false);
        if (ep) {
          titre = ep.titre;
          vignette = ep.a_video ? ep.vignette : null;
        }
      }
      const vc: VideoCompte = {
        video_id: v.video_id,
        chaine: v.chaine ?? null,
        episode: v.episode ?? null,
        titre,
        vignette,
        lien: v.lien ?? `https://www.tiktok.com/@${v.pseudo}/video/${v.video_id}`,
        publiee_le: v.publiee_le ?? v.publiee ?? null,
        vues: v.vues,
        likes: v.likes,
        commentaires: v.commentaires,
        partages: v.partages,
        enregistrements: v.enregistrements,
        ratio_mediane: med && med > 0 ? Math.round((v.vues / med) * 100) / 100 : null,
      };
      videos.push(vc);
      parId.set(v.video_id, vc);
    }
    videos.sort((a, b) => b.vues - a.vues);

    // vues sur 30 jours
    let vues30: number | null = null;
    if (vidsC.length) {
      const seuil = ajouterJours(aujourdhui, -30);
      let somme = 0;
      for (const l of parVideo.values()) {
        const fin = l[l.length - 1].vues;
        const avant = [...l].reverse().find((x) => x.date <= seuil);
        somme += fin - (avant?.vues ?? 0);
      }
      vues30 = Math.max(0, somme);
    }

    // gains
    const ab = (nbJ: number): number | null => {
      if (!dernier || courbe.length < 2) return null;
      const cible = ajouterJours(dernier.date, -nbJ);
      const ref = [...courbe].reverse().find((p) => p.date <= cible) ?? courbe[0];
      const jr = ecartJours(ref.date, dernier.date);
      if (jr <= 0) return null;
      return Math.round(((abonnes! - ref.abonnes) / jr) * 100) / 100;
    };
    const g7 = ab(7);
    const g30 = ab(30);
    let arrivee: FicheCompte["arrivee_abonnes"] = null;
    if (abonnes != null) {
      const dates = [g7, g30].map((g) => {
        if (g == null || g <= 0) return null;
        if (abonnes >= objAbonnes) return aujourdhui;
        return ajouterJours(aujourdhui, Math.ceil((objAbonnes - abonnes) / g));
      });
      const ok = dates.filter((d): d is string => !!d).sort();
      arrivee = { tot: ok[0] ?? null, tard: ok.length ? ok[ok.length - 1] : null };
    }
    const gain30 = courbe.length >= 2 && g30 != null ? g30 * Math.min(30, ecartJours(courbe[0].date, courbe[courbe.length - 1].date)) : null;
    const par1000 = gain30 != null && vues30 ? Math.round((gain30 / vues30) * 1000 * 100) / 100 : null;

    // sauts
    const sauts: FicheCompte["sauts"] = [];
    const gains: { date: string; gain: number }[] = [];
    for (let i = 1; i < courbe.length; i++) gains.push({ date: courbe[i].date, gain: courbe[i].abonnes - courbe[i - 1].abonnes });
    const mg = mediane(gains.map((g) => g.gain));
    if (mg != null) {
      for (const g of gains) {
        if (g.gain >= 20 && g.gain > 3 * Math.max(mg, 0)) {
          let meilleure: VideoCompte | null = null;
          let best = -1;
          for (const [id, l] of parVideo) {
            const jour = l.find((x) => x.date === g.date);
            const veille = [...l].reverse().find((x) => x.date < g.date);
            if (!jour) continue;
            const delta = jour.vues - (veille?.vues ?? 0);
            if (delta > best) {
              best = delta;
              meilleure = parId.get(id) ?? null;
            }
          }
          sauts.push({ date: g.date, gain: g.gain, video: meilleure });
        }
      }
    }

    fiches.push({
      pseudo: c.pseudo,
      chaine_actuelle: chaineActuelle,
      anciens: c.anciens ?? [],
      avatar,
      introuvable: !!introuvable,
      derniere_mesure: derniereMesure,
      abonnes,
      vues_30j: vues30,
      abonnes_par_1000_vues: par1000,
      gain_jour_7: g7,
      gain_jour_30: g30,
      arrivee_abonnes: arrivee,
      courbe,
      sauts,
      videos,
    });
  }
  return { releve_disponible: dispo && relevesC.length > 0, objectif_abonnes: objAbonnes, objectif_vues_30j: objVues, comptes: fiches };
}

export const _c = config;
