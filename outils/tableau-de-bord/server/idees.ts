import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { listeChaines } from "./chaines.ts";
import { dossierChaine } from "./chemins.ts";
import { etatBuffer } from "./buffer.ts";
import { verrous } from "./pont.ts";
import { lireJson } from "./util.ts";
import type { ItemIdee, ListeIdees, Proposition } from "../shared/types.ts";

export async function lireItems(chaine: string): Promise<ItemIdee[]> {
  const dir = dossierChaine(chaine);
  if (!dir) return [];
  let texte = "";
  try {
    texte = await readFile(join(dir, "idees", "liste-videos.md"), "utf8");
  } catch {
    return [];
  }
  const items: ItemIdee[] = [];
  let section: string | null = null;
  // même découpage que str.splitlines() de Python pour les lignes courantes
  const lignes = texte.split(/\r\n|\n|\r/);
  if (lignes.length > 0 && lignes[lignes.length - 1] === "") lignes.pop();
  lignes.forEach((l, i) => {
    const h = l.match(/^##\s+(.+?)\s*$/);
    if (h) {
      section = h[1];
      return;
    }
    const m = l.match(/^- \[([ ~x])\] (.+)$/);
    if (!m) return;
    const etat = m[1] as " " | "~" | "x";
    let reste = m[2].trim().replace(/\s+—\s+en cours depuis .*$/, "");
    let titre = reste;
    let angle = "";
    const k = reste.indexOf(" — ");
    if (k >= 0) {
      titre = reste.slice(0, k).trim();
      angle = reste.slice(k + 3).trim();
    }
    let dossier: string | null = null;
    if (etat === "x") {
      const tous = [...angle.matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      const d = tous.find((x) => /^\d.*[^/]$/.test(x) && !x.includes("/") && !x.includes(" ")) ?? tous.find((x) => !x.includes("/") && !x.includes(" ")) ?? null;
      if (d) {
        dossier = d;
        if (angle === `\`${d}\``) angle = "";
      }
    }
    items.push({ ligne: i, etat, titre, angle, dossier, section });
    reste = "";
  });
  return items;
}

async function lirePropositions(chaine: string): Promise<Proposition[]> {
  const dir = dossierChaine(chaine);
  if (!dir) return [];
  const d = await lireJson<{ generees_le?: string; titres?: Partial<Proposition>[] }>(join(dir, "idees", "propositions.json"), {});
  return (d.titres ?? []).map((t, i) => ({
    id: String(t.id ?? i),
    titre: String(t.titre ?? ""),
    angle: String(t.angle ?? ""),
    generee_le: String(t.generee_le ?? d.generees_le ?? ""),
  }));
}

export async function toutesLesIdees(): Promise<ListeIdees[]> {
  const buf = await etatBuffer();
  const chaines = await listeChaines(buf);
  const v = await verrous();
  const res: ListeIdees[] = [];
  for (const c of chaines) {
    const [items, propositions] = await Promise.all([lireItems(c.nom), lirePropositions(c.nom)]);
    if (items.length === 0 && propositions.length === 0 && !c.production.configuree) continue;
    res.push({ chaine: c.nom, libelle: c.libelle, active: c.active, verrouillee: v.production, items, propositions });
  }
  return res;
}
