import { join } from "node:path";
import { JOURNAUX_PRODUCTION, config } from "./config.ts";
import { etatFile } from "./file.ts";
import { enCours, toutesLesSessions } from "./sessions.ts";
import { batterie, mesurerMachine } from "./machine.ts";
import { etatComptes } from "./comptes.ts";
import { abreger, ecartJours, auj, lireFin } from "./util.ts";
import type { Alerte, EtatAujourdhui } from "../shared/types.ts";

async function echecProduction(): Promise<Alerte | null> {
  try {
    const { lignes } = await lireFin(join(JOURNAUX_PRODUCTION, "production.log"), 256 * 1024);
    const limite = Date.now() - 24 * 3600_000;
    for (const l of lignes.reverse()) {
      const m = l.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d) /);
      if (!m || !l.includes("ÉCHEC") || / publication : /.test(l)) continue;
      const t = new Date(`${m[1]}T${m[2]}:00`).getTime();
      if (t < limite) return null;
      return { id: "production-echec", niveau: "grave", titre: "La production a échoué", detail: abreger(l.slice(17), 240), lien: "/atelier" };
    }
  } catch {
    /* pas de journal */
  }
  return null;
}

/** Ajoute `c=<chaîne>` au lien d'une alerte qui concerne une chaîne (filtre côté interface). */
export function lienChaine(lien: string, chaine: string | null | undefined): string {
  if (!chaine) return lien;
  return lien + (lien.includes("?") ? "&" : "?") + "c=" + encodeURIComponent(chaine);
}

export async function etatAujourdhui(): Promise<EtatAujourdhui> {
  const [file, sessions, machines, bat, comptes, echec] = await Promise.all([
    etatFile(),
    toutesLesSessions(),
    mesurerMachine(),
    batterie(),
    etatComptes(),
    echecProduction(),
  ]);
  const alertes: Alerte[] = [];
  const maintenant = Date.now();

  for (const e of file.de_cote) {
    if (e.blocage) alertes.push({ id: `blocage-${e.chaine}-${e.dossier}`, niveau: "grave", titre: `Bloqué : ${e.titre}`, detail: e.blocage, lien: lienChaine(`/video/${e.chaine}/${e.dossier}`, e.chaine) });
  }
  for (const e of file.erreurs) {
    alertes.push({ id: `erreur-${e.chaine}-${e.dossier}`, niveau: "grave", titre: `Publication en erreur : ${e.titre}`, detail: e.publication?.erreur ?? null, lien: lienChaine(`/video/${e.chaine}/${e.dossier}`, e.chaine) });
  }
  for (const j of file.jours) {
    for (const c of j.creneaux) {
      if (c.statut === "rappel_passe") {
        alertes.push({
          id: `rappel-${c.post_id ?? c.heure}`,
          niveau: "attention",
          titre: `Rappel à publier : ${c.episode?.titre ?? abreger(c.texte_post ?? "", 60)}`,
          detail: null,
          lien: lienChaine(c.episode ? `/video/${c.episode.chaine}/${c.episode.dossier}` : `/file?compte=${c.chaine}`, c.chaine),
        });
      }
    }
  }
  if (file.buffer.ok) {
    for (const c of file.chaines) {
      if (!c.buffer_channel || !c.active || c.publication.en_pause) continue;
      const aVenir = file.jours.flatMap((j) => j.creneaux).some((x) => {
        if (x.chaine !== c.nom || x.type !== "occupe" || x.statut === "publiee" || x.statut === "erreur") return false;
        const t = new Date(x.heure).getTime();
        return t <= maintenant + 24 * 3600_000;
      });
      if (!aVenir) alertes.push({ id: `file-vide-${c.nom}`, niveau: "attention", titre: `Rien de programmé dans les 24 h : ${c.libelle}`, detail: null, lien: lienChaine(`/file?compte=${c.compte_tiktok ?? c.nom}`, c.nom) });
    }
  } else {
    alertes.push({ id: "buffer", niveau: "attention", titre: "Buffer injoignable", detail: file.buffer.erreur, lien: "/file" });
  }
  if (echec) alertes.push(echec);
  const mac = machines[0];
  if (mac && mac.disque.libre_go < config.disque_alerte_go) {
    alertes.push({ id: "disque", niveau: "grave", titre: `Disque presque plein : ${String(mac.disque.libre_go).replace(".", ",")} Go libres`, detail: `Seuil d'alerte : ${config.disque_alerte_go} Go`, lien: "/atelier" });
  }
  if (bat && !bat.secteur) {
    alertes.push({ id: "batterie", niveau: "info", titre: "Le Mac est sur batterie", detail: bat.pourcent != null ? `${bat.pourcent} %` : null, lien: "/atelier" });
  }
  for (const c of comptes.comptes) {
    for (const v of c.videos) {
      // seulement une vidéo récente (7 jours) : les vieux succès ne sont plus une nouvelle
      const recente = v.publiee_le != null && Date.now() - new Date(v.publiee_le).getTime() < 7 * 86400_000;
      if (recente && v.ratio_mediane != null && v.ratio_mediane > config.mediane_percee) {
        alertes.push({ id: `perce-${v.video_id}`, niveau: "bonne", titre: `Ça perce : ${v.titre ?? "une vidéo de @" + c.pseudo}`, detail: `${v.vues.toLocaleString("fr-FR")} vues, ${String(v.ratio_mediane).replace(".", ",")} × la médiane du compte`, lien: v.chaine && v.episode ? lienChaine(`/video/${v.chaine}/${v.episode}`, v.chaine) : lienChaine(`/comptes`, v.chaine) });
      }
    }
    if (comptes.releve_disponible && c.introuvable) {
      alertes.push({ id: `introuvable-${c.pseudo}`, niveau: "attention", titre: `Compte introuvable : @${c.pseudo}`, detail: c.derniere_mesure ? `Dernier relevé : ${c.derniere_mesure.slice(0, 10)}` : null, lien: lienChaine("/comptes", c.chaine_actuelle) });
    }
  }
  const ordre = { grave: 0, attention: 1, info: 3, bonne: 2 } as const;
  alertes.sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);

  return {
    maj: new Date().toISOString(),
    alertes,
    en_cours: sessions.filter(enCours),
    publications: (file.jours.find((j) => j.date === auj())?.creneaux ?? []).filter((c) => c.type === "occupe"),
    jauges: comptes.comptes.map((c) => ({ pseudo: c.pseudo, avatar: c.avatar, abonnes: c.abonnes, objectif: comptes.objectif_abonnes })),
  };
}

export const _e = ecartJours;
