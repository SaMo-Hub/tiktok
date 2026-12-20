import type { EtatComptes, FicheCompte, VideoCompte } from "@shared/types";

/**
 * Données d'exemple pour `#/stats?demo=1` : fabriquées en mémoire à chaque appel, jamais écrites.
 * Servent à contrôler l'allure de la fiche compte tant que `outils/suivi/releve.py` n'existe pas.
 */
function jourIso(decalage: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + decalage);
  return d.toISOString().slice(0, 10);
}

function ecart(a: string, b: string): number {
  return Math.round((new Date(`${b}T12:00:00Z`).getTime() - new Date(`${a}T12:00:00Z`).getTime()) / 86_400_000);
}

function video(i: number, vues: number, mediane: number, jour: number, chaine: string | null, titre: string | null): VideoCompte {
  return {
    video_id: `7${String(i).padStart(18, "4")}`,
    chaine,
    episode: chaine ? `${String(i).padStart(2, "0")}-episode-${i}` : null,
    titre,
    vignette: null,
    lien: `https://www.tiktok.com/@demo/video/7${String(i).padStart(18, "4")}`,
    publiee_le: `${jourIso(jour)}T17:00:00+01:00`,
    vues,
    likes: Math.round(vues * 0.07),
    commentaires: Math.round(vues * 0.004),
    partages: Math.round(vues * 0.011),
    enregistrements: Math.round(vues * 0.015),
    ratio_mediane: Math.round((vues / mediane) * 10) / 10,
  };
}

function fiche(pseudo: string, serie: string, chaine: string | null, depart: number, pente: number, sauts: [number, number][], nbJours: number, introuvable = false): FicheCompte {
  const courbe: FicheCompte["courbe"] = [];
  let v = depart;
  for (let i = 0; i < nbJours; i++) {
    const saut = sauts.find(([j]) => j === i);
    v += Math.round(pente + ((i * 7) % 5)) + (saut ? saut[1] : 0);
    courbe.push({ date: jourIso(i - nbJours), abonnes: v });
  }
  const dernier = courbe[courbe.length - 1];
  const gain = (nb: number) => {
    const ref = courbe[Math.max(0, courbe.length - 1 - nb)];
    return Math.round(((dernier.abonnes - ref.abonnes) / Math.max(1, ecart(ref.date, dernier.date))) * 100) / 100;
  };
  const g7 = gain(7);
  const g30 = gain(30);
  const dateArrivee = (g: number) => jourIso(Math.ceil((10_000 - dernier.abonnes) / g));
  const noms = [
    "Le mur d'eau, partie 3 : ce qu'il y avait derrière",
    "Dans cette ville, il est interdit de dire bonjour avant midi",
    "Papi découvre le self-checkout",
    "La règle de Biscotte",
    "Le maire a perdu les clés de la ville",
    "Maman contre le GPS",
    "Un titre extrêmement long pour vérifier que la ligne se coupe proprement sans casser la mise en page de la liste des vidéos",
    null,
  ];
  const vues = [412_000, 96_000, 41_000, 18_500, 7_200, 1_300, 480, 0];
  const videos = vues.map((n, i) => video(i + 1, n, 7_200, -(5 + i * 6), chaine, noms[i]));
  const sautsFiche: FicheCompte["sauts"] = sauts.map(([j, gainJ]) => ({ date: jourIso(j - nbJours), gain: gainJ, video: videos[j % 3] }));
  return {
    pseudo,
    chaine_actuelle: serie,
    anciens: [],
    avatar: null,
    introuvable,
    derniere_mesure: `${dernier.date}T08:00`,
    abonnes: dernier.abonnes,
    vues_30j: 184_300,
    abonnes_par_1000_vues: 1.9,
    gain_jour_7: g7,
    gain_jour_30: g30,
    arrivee_abonnes: { tot: dateArrivee(Math.max(g7, g30)), tard: dateArrivee(Math.min(g7, g30)) },
    courbe,
    sauts: sautsFiche,
    videos,
  };
}

export function donneesDemo(): EtatComptes {
  return {
    releve_disponible: true,
    objectif_abonnes: 10_000,
    objectif_vues_30j: 100_000,
    comptes: [
      fiche("flagrantdelire", "ville-absurde", "ville-absurde", 410, 6, [[30, 327], [48, 96]], 60),
      fiche("foumaisvrai1", "anime-cube", "anime-cube", 2_150, 11, [[20, 140]], 35),
      { ...fiche("histoirefolle37", "dans-cette-ville (en pause)", null, 0, 0, [], 2), abonnes: null, derniere_mesure: null, vues_30j: null, abonnes_par_1000_vues: null, gain_jour_7: null, gain_jour_30: null, arrivee_abonnes: null, courbe: [], sauts: [], videos: [] },
      { ...fiche("onenconnaittousun", "rien (on-en-connait-tous-un arrêtée)", null, 3, 0, [], 20), introuvable: true, abonnes: 3, vues_30j: 0, gain_jour_7: 0, gain_jour_30: 0, abonnes_par_1000_vues: null, arrivee_abonnes: { tot: null, tard: null }, videos: [], sauts: [] },
    ],
  };
}
