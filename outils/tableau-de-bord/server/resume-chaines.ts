// GET /api/chaines : résumé par chaîne pour le sélecteur (actives, « tiktok » général, archivées).
import { etatBuffer } from "./buffer.ts";
import { listeChaines } from "./chaines.ts";
import { etatFile } from "./file.ts";
import { etatAujourdhui } from "./aujourdhui.ts";
import { listerFabrication } from "./atelier-episodes.ts";
import { enCours, toutesLesSessions } from "./sessions.ts";
import type { ResumeChaine } from "../shared/types.ts";


export async function resumesChaines(): Promise<ResumeChaine[]> {
  const buffer = await etatBuffer();
  const [chaines, file, auj, fab, sessions] = await Promise.all([listeChaines(buffer), etatFile(), etatAujourdhui(), listerFabrication(), toutesLesSessions()]);
  const vivantes = sessions.filter(enCours);
  const alertes = new Map<string, number>();
  for (const a of auj.alertes) {
    const m = a.lien?.match(/[?&]c=([^&]+)/);
    if (m) alertes.set(decodeURIComponent(m[1]), (alertes.get(decodeURIComponent(m[1])) ?? 0) + 1);
  }
  const programmees = new Map<string, number>();
  for (const j of file.jours) {
    for (const c of j.creneaux) {
      if (c.type === "occupe" && (c.statut === "programmee" || c.statut === "rappel" || c.statut === "envoi")) programmees.set(c.chaine, (programmees.get(c.chaine) ?? 0) + 1);
    }
  }
  const res: ResumeChaine[] = chaines.map((c) => ({
    nom: c.nom,
    libelle: c.libelle,
    compte_tiktok: c.compte_tiktok,
    avatar: c.avatar,
    active: c.active,
    en_fabrication: fab.filter((e) => e.chaine === c.nom).length,
    pretes: file.prets.filter((e) => e.chaine === c.nom).length,
    programmees: programmees.get(c.nom) ?? 0,
    sessions_vivantes: vivantes.filter((s) => s.chaine === c.nom).length,
    alertes: alertes.get(c.nom) ?? 0,
  }));
  const connues = new Set(chaines.map((c) => c.nom));
  const tiktok: ResumeChaine = {
    nom: "tiktok",
    libelle: "Tiktok",
    compte_tiktok: null,
    avatar: null,
    active: true,
    en_fabrication: 0,
    pretes: 0,
    programmees: 0,
    sessions_vivantes: vivantes.filter((s) => !s.chaine || !connues.has(s.chaine)).length,
    alertes: 0,
  };
  return [...res.filter((c) => c.active), tiktok, ...res.filter((c) => !c.active)];
}
