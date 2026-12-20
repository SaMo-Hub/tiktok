import { etatBuffer } from "./buffer.ts";
import type { PostBuffer } from "./buffer.ts";
import { configPublication, listeChaines } from "./chaines.ts";
import { listerEpisodes } from "./episodes.ts";
import { ajouterJours, auj, jourParis } from "./util.ts";
import type { Creneau, Episode, EtatFile, JourFile, StatutCarte } from "../shared/types.ts";

export function statutDuPost(p: PostBuffer, maintenant = Date.now()): StatutCarte | null {
  const rappel = p.mode === "rappel";
  const publie = p.statut === "sent" || (rappel && p.rappel_statut === "markedAsPublished");
  if (publie) return "publiee";
  if (p.statut === "error") return "erreur";
  if (p.statut === "sending") return "envoi";
  if (p.statut === "scheduled") {
    if (rappel) return p.prevue && new Date(p.prevue).getTime() < maintenant ? "rappel_passe" : "rappel";
    return "programmee";
  }
  return null; // draft, needs_approval…
}

export interface DonneesFile {
  chaines: Awaited<ReturnType<typeof listeChaines>>;
  episodes: Map<string, Episode[]>;
  buffer: Awaited<ReturnType<typeof etatBuffer>>;
}

export async function charger(): Promise<DonneesFile> {
  const buffer = await etatBuffer();
  const chaines = await listeChaines(buffer);
  const episodes = new Map<string, Episode[]>();
  await Promise.all(chaines.map(async (c) => episodes.set(c.nom, await listerEpisodes(c.nom))));
  return { chaines, episodes, buffer };
}

function publieeLe(e: Episode): string | null {
  return e.publication?.publiee_le ?? null;
}

export async function etatFile(): Promise<EtatFile> {
  const d = await charger();
  const pub = await configPublication();
  const horizon = pub.horizon_jours ?? 5;
  const aujourdhui = auj();
  const dernierJour = ajouterJours(aujourdhui, horizon);
  const maintenant = Date.now();
  const limite30 = maintenant - 30 * 86400_000;

  const parJour = new Map<string, Creneau[]>();
  for (let i = 0; i <= horizon; i++) parJour.set(ajouterJours(aujourdhui, i), []);
  const dejaVus = new Set<string>(); // chaine/dossier présents dans les créneaux

  const publieesPosts: Episode[] = [];
  const erreursPosts: Episode[] = [];

  for (const c of d.chaines) {
    const eps = d.episodes.get(c.nom) ?? [];
    const eb = d.buffer.chaines[c.nom];
    const parDossier = new Map(eps.map((e) => [e.dossier, e]));
    const parPost = new Map(eps.filter((e) => e.publication?.buffer_post).map((e) => [e.publication!.buffer_post!, e]));
    const posts = eb?.posts ?? [];

    for (const p of posts) {
      const statut = statutDuPost(p, maintenant);
      if (!statut) continue;
      const ep = (p.episode && parDossier.get(p.episode)) || parPost.get(p.id) || null;
      const heure = (statut === "publiee" ? p.envoye_le ?? p.prevue : p.prevue) ?? null;
      if (!heure) continue;
      if (statut === "publiee") {
        if (ep && new Date(heure).getTime() >= limite30) publieesPosts.push(ep);
      }
      if (statut === "erreur" && ep) erreursPosts.push(ep);
      let jour = jourParis(heure);
      if (statut === "publiee" && jour !== aujourdhui) continue;
      if (jour < aujourdhui) jour = aujourdhui; // en retard : on le montre aujourd'hui
      if (jour > dernierJour) continue;
      if (ep) dejaVus.add(`${c.nom}/${ep.dossier}`);
      parJour.get(jour)?.push({
        chaine: c.nom,
        heure,
        type: "occupe",
        statut,
        episode: ep,
        post_id: p.id,
        texte_post: ep ? null : p.texte,
      });
    }
    for (const h of eb?.creneaux_libres ?? []) {
      const jour = jourParis(h);
      if (jour < aujourdhui || jour > dernierJour) continue;
      parJour.get(jour)?.push({ chaine: c.nom, heure: h, type: "libre", statut: null, episode: null, post_id: null, texte_post: null });
    }
    // Repli sans Buffer : on s'appuie sur les meta.json des épisodes programmés.
    if (!eb || eb.erreur) {
      for (const e of eps) {
        const pu = e.publication;
        if (!pu?.prevue || dejaVus.has(`${c.nom}/${e.dossier}`)) continue;
        if (!/programm/i.test(pu.statut)) continue;
        const jour = jourParis(pu.prevue);
        if (jour < aujourdhui || jour > dernierJour) continue;
        parJour.get(jour)?.push({
          chaine: c.nom,
          heure: pu.prevue,
          type: "occupe",
          statut: e.rappel ? "rappel" : "programmee",
          episode: e,
          post_id: pu.buffer_post,
          texte_post: null,
        });
      }
    }
  }

  const jours: JourFile[] = [...parJour.entries()].map(([date, creneaux]) => ({
    date,
    creneaux: creneaux.sort((a, b) => new Date(a.heure).getTime() - new Date(b.heure).getTime() || a.chaine.localeCompare(b.chaine)),
  }));

  const actives = new Set(d.chaines.filter((c) => c.active).map((c) => c.nom));
  const tous = [...d.episodes.values()].flat();
  const nonPublie = (e: Episode) => !e.publication || !/publi/i.test(e.publication.statut);
  const prets = tous.filter(
    (e) =>
      actives.has(e.chaine) &&
      e.pret &&
      !e.publication &&
      !e.mis_de_cote &&
      !e.blocage &&
      (!e.publier_avant || e.publier_avant >= aujourdhui),
  );
  const deCote = tous.filter((e) => actives.has(e.chaine) && nonPublie(e) && (e.mis_de_cote || e.blocage));

  const pubMeta = tous.filter((e) => {
    const p = e.publication;
    if (!p || !/^publi/i.test(p.statut)) return false;
    const t = p.publiee_le ? new Date(p.publiee_le).getTime() : new Date(e.modifie_le).getTime();
    return t >= limite30;
  });
  const publieesMap = new Map<string, Episode>();
  for (const e of [...pubMeta, ...publieesPosts]) publieesMap.set(`${e.chaine}/${e.dossier}`, e);
  const publiees = [...publieesMap.values()].sort(
    (a, b) => new Date(publieeLe(b) ?? b.modifie_le).getTime() - new Date(publieeLe(a) ?? a.modifie_le).getTime(),
  );

  const erreursMap = new Map<string, Episode>();
  for (const e of [...tous.filter((x) => x.publication && /erreur/i.test(x.publication.statut)), ...erreursPosts]) {
    erreursMap.set(`${e.chaine}/${e.dossier}`, e);
  }

  return {
    maj: new Date().toISOString(),
    buffer: { ok: d.buffer.ok, erreur: d.buffer.erreur, lu_le: d.buffer.lu_le },
    chaines: d.chaines,
    jours,
    prets,
    de_cote: deCote,
    publiees,
    erreurs: [...erreursMap.values()],
  };
}
