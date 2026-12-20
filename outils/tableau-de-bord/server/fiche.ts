import { appendFile, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { configPublication } from "./chaines.ts";
import { dossierChaine, dossierEpisode } from "./chemins.ts";
import { construireEpisode, metaBrute } from "./episodes.ts";
import { lireJsonl, videosSuivies } from "./comptes.ts";
import { codePourPublie } from "./atelier-index.ts";
import { ficheAtelier } from "./atelier-episodes.ts";
import type { FicheVideo, Retour } from "../shared/types.ts";

const SCRIPTS = ["script.md", "script.txt", "narration.md", "texte.md"];

async function trouverScript(chaine: string, dossier: string, meta: Record<string, any>): Promise<FicheVideo["script"]> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return null;
  for (const f of SCRIPTS) {
    try {
      return { fichier: f, texte: await readFile(join(dir, f), "utf8") };
    } catch {
      /* suivant */
    }
  }
  const dc = dossierChaine(chaine);
  if (!dc) return null;
  let noms: string[] = [];
  try {
    noms = (await readdir(join(dc, "scripts"))).filter((n) => n.endsWith(".md"));
  } catch {
    return null;
  }
  const hay = `${dossier} ${meta.source ?? ""} ${meta.note ?? ""}`.toLowerCase();
  let meilleur: string | null = null;
  let score = 0;
  for (const n of noms) {
    const stem = n.slice(0, -3).replace(/^\d+[a-z]?-/, "").toLowerCase();
    if (stem.length >= 3 && hay.includes(stem) && stem.length > score) {
      meilleur = n;
      score = stem.length;
    }
  }
  if (!meilleur) return null;
  return { fichier: `scripts/${meilleur}`, texte: await readFile(join(dc, "scripts", meilleur), "utf8") };
}

export async function ficheVideo(chaine: string, dossier: string): Promise<FicheVideo | null> {
  const dir = dossierEpisode(chaine, dossier);
  if (!dir) return null;
  const pub = await configPublication();
  const episode = await construireEpisode(chaine, dossier, !!pub.chaines[chaine]?.rappel);
  if (!episode) return null;
  const meta = (await metaBrute(chaine, dossier)) ?? {};
  let plan: string | null = null;
  try {
    plan = await readFile(join(dir, "plan-fabrication.md"), "utf8");
  } catch {
    plan = null;
  }
  const stats = (await videosSuivies())
    .filter((v) => v.chaine === chaine && v.episode === dossier)
    .map((v) => ({ date: v.date, vues: v.vues, likes: v.likes, commentaires: v.commentaires, partages: v.partages, enregistrements: v.enregistrements }));
  const dc = dossierChaine(chaine)!;
  const retours = (await lireJsonl<Retour>(join(dc, "retours.jsonl"))).filter((r) => r.episode === dossier);
  const code = await codePourPublie(chaine, dossier);
  const atelier = code ? await ficheAtelier(code) : null;
  return { episode, script: await trouverScript(chaine, dossier, meta), plan, stats, retours, atelier };
}

export async function ajouterRetour(chaine: string, dossier: string, texte: string): Promise<{ ok: boolean; code: number; erreur?: string }> {
  const dir = dossierEpisode(chaine, dossier);
  const dc = dossierChaine(chaine);
  if (!dir || !dc) return { ok: false, code: 400, erreur: "Chemin invalide" };
  if (!(await metaBrute(chaine, dossier))) return { ok: false, code: 404, erreur: "Épisode introuvable" };
  // eslint-disable-next-line no-control-regex
  const propre = texte.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, 4000);
  if (!propre) return { ok: false, code: 400, erreur: "Retour vide" };
  const ligne: Retour = { date: new Date().toISOString(), episode: dossier, texte: propre };
  await appendFile(join(dc, "retours.jsonl"), JSON.stringify(ligne) + "\n", "utf8");
  return { ok: true, code: 200 };
}
