// Contrat entre le serveur (server/) et l'interface (src/). Une seule source : ne pas dupliquer ces types.
// Dates : chaînes ISO 8601 avec fuseau (Europe/Paris côté données). Montants en dollars US.

// ---------- chaînes et comptes ----------

export interface Chaine {
  nom: string; // dossier chaines/<nom>
  libelle: string; // « Ville absurde » (déduit du nom si rien de mieux)
  compte_tiktok: string | null; // pseudo sans @
  compte_buffer: string | null; // « principal », « second »
  buffer_channel: string | null;
  active: boolean; // buffer_channel présent ou production non suspendue
  avatar: string | null; // URL locale /media/avatar/<buffer_channel>, sinon null (initiale côté interface)
  production: {
    configuree: boolean; // présente dans outils/production/config.json
    active: boolean; // a_partir_du absent ou passé
    a_partir_du: string | null;
    episodes_par_jour: number | null;
  };
  publication: {
    rappel: boolean; // config de la chaîne
    pause_jusqu_au: string | null;
    en_pause: boolean;
    en_attente: number; // posts scheduled/sending dans Buffer
    limite: number; // max_programmes_par_chaine (10)
  };
}

// ---------- épisodes et file ----------

export type StatutCarte = "programmee" | "rappel" | "envoi" | "publiee" | "erreur" | "rappel_passe";

export interface PublicationEpisode {
  buffer_post: string | null;
  prevue: string | null;
  statut: string; // valeur brute du meta.json
  lien: string | null;
  publiee_le: string | null;
  erreur: string | null;
  origine: string | null; // « programmée à la main »
  deplacable: boolean; // media.url présent et non supprimé
}

export interface Episode {
  chaine: string;
  dossier: string;
  titre: string;
  serie: string | null;
  statut: string | null; // meta.statut brut
  pret: boolean; // pret_a_publier
  mis_de_cote: boolean;
  blocage: string | null;
  texte: string; // texte_tiktok ou legende + hashtags
  duree_s: number | null;
  couverture_s: number | null;
  couverture_texte: string | null; // texte à ajouter dans l'appli, s'il y en a un
  rappel: boolean; // meta.rappel, sinon config de la chaîne
  publier_avant: string | null;
  publication: PublicationEpisode | null;
  a_video: boolean;
  video: string; // /media/video/<chaine>/<dossier>
  vignette: string; // /media/vignette/<chaine>/<dossier>.jpg
  modifie_le: string; // mtime du meta.json
}

export interface Creneau {
  chaine: string;
  heure: string; // ISO
  type: "occupe" | "libre";
  statut: StatutCarte | null; // si occupé
  episode: Episode | null; // si occupé et rattaché
  post_id: string | null;
  texte_post: string | null; // post Buffer sans épisode connu
}

export interface JourFile {
  date: string; // AAAA-MM-JJ
  creneaux: Creneau[];
}

export interface EtatFile {
  maj: string;
  buffer: { ok: boolean; erreur: string | null; lu_le: string | null };
  chaines: Chaine[]; // actives d'abord, puis archivées (active=false)
  jours: JourFile[]; // aujourd'hui → horizon, créneaux triés par heure
  prets: Episode[]; // pret_a_publier, pas de publication
  de_cote: Episode[]; // mis de côté ou bloqués (blocage), non publiés
  publiees: Episode[]; // 30 derniers jours, plus récent d'abord
  erreurs: Episode[];
}

// ---------- atelier ----------

export type Phase = "ecriture" | "fabrication" | "relecture" | "titres" | "episode";

export interface Tokens {
  entree: number;
  sortie: number;
  cache_lecture: number;
  cache_ecriture: number;
}

export interface Session {
  id: string; // « p:<nom du journal sans .jsonl> » ou « i:<uuid> »
  source: "production" | "interactive";
  titre: string;
  chaine: string | null;
  dossier_travail: string | null; // chemin relatif à la racine Tiktok
  phase: Phase | null;
  modele: string | null; // « opus », « sonnet »… (nom court)
  debut: string;
  maj: string; // dernier événement
  vivante: boolean; // écrit dans les 2 dernières minutes et pas terminée
  attend_reponse: boolean; // interactive : tour terminé, attend Sacha
  dernier_evenement: string; // une ligne lisible
  tokens: Tokens;
  cout_usd: number | null;
  cout_estime: boolean;
  issue: "reussie" | "echec" | null; // production terminée
  raison: string | null;
  arretable: boolean;
  episode_atelier: string | null; // code d'épisode d'atelier touché par la session (v2)
}

export interface Evenement {
  t: string;
  type: "texte" | "outil" | "erreur" | "resultat" | "utilisateur" | "sous_agent";
  texte: string; // lisible, une ou plusieurs lignes
  detail: string | null; // ex. commande complète, chemin
}

export interface Machine {
  id: string; // « mac »
  nom: string;
  en_ligne: boolean;
  memoire: { utilisee_go: number; totale_go: number };
  disque: { libre_go: number; total_go: number };
  batterie: { pourcent: number | null; secteur: boolean } | null;
  rendus: { pid: number; commande: string; depuis_s: number }[];
}

export interface EtatAtelier {
  maj: string;
  en_cours: Session[];
  historique: Session[]; // 14 derniers jours, plus récent d'abord
  machines: Machine[];
  production: { en_cours: boolean; chaines_fabricables: { nom: string; libelle: string; en_pause: boolean }[] };
}

// ---------- idées ----------

export interface ItemIdee {
  ligne: number; // index de ligne dans liste-videos.md (contrôle de fraîcheur)
  etat: " " | "~" | "x";
  titre: string;
  angle: string;
  dossier: string | null; // pour « fait »
  section: string | null; // titre ## qui précède
}

export interface Proposition {
  id: string;
  titre: string;
  angle: string;
  generee_le: string;
}

export interface ListeIdees {
  chaine: string;
  libelle: string;
  active: boolean;
  verrouillee: boolean; // production en cours : aucune modification
  items: ItemIdee[];
  propositions: Proposition[];
}

// ---------- comptes ----------

export interface VideoCompte {
  video_id: string;
  chaine: string | null;
  episode: string | null;
  titre: string | null;
  vignette: string | null;
  lien: string;
  publiee_le: string | null;
  vues: number;
  likes: number;
  commentaires: number;
  partages: number;
  enregistrements: number;
  ratio_mediane: number | null;
}

export interface FicheCompte {
  pseudo: string;
  chaine_actuelle: string | null; // série publiée en ce moment
  anciens: string[];
  avatar: string | null;
  introuvable: boolean;
  derniere_mesure: string | null;
  abonnes: number | null;
  vues_30j: number | null;
  abonnes_par_1000_vues: number | null;
  gain_jour_7: number | null;
  gain_jour_30: number | null;
  arrivee_abonnes: { tot: string | null; tard: string | null } | null; // fourchette des deux rythmes
  courbe: { date: string; abonnes: number }[];
  sauts: { date: string; gain: number; video: VideoCompte | null }[];
  videos: VideoCompte[]; // classées par vues
}

export interface EtatComptes {
  releve_disponible: boolean;
  objectif_abonnes: number;
  objectif_vues_30j: number;
  comptes: FicheCompte[];
}

// ---------- aujourd'hui ----------

export interface Alerte {
  id: string;
  niveau: "grave" | "attention" | "info" | "bonne";
  titre: string;
  detail: string | null;
  lien: string | null; // route de l'interface, ex. « /file?compte=flagrantdelire »
}

export interface EtatAujourdhui {
  maj: string;
  alertes: Alerte[];
  en_cours: Session[];
  publications: Creneau[]; // du jour, toutes chaînes, triées par heure
  jauges: { pseudo: string; avatar: string | null; abonnes: number | null; objectif: number }[];
}

// ---------- fiche vidéo ----------

export interface Retour {
  date: string;
  episode: string;
  texte: string;
}

export interface FicheVideo {
  episode: Episode;
  script: { fichier: string; texte: string } | null;
  plan: string | null;
  stats: { date: string; vues: number; likes: number; commentaires: number; partages: number; enregistrements: number }[];
  retours: Retour[];
  atelier: FicheAtelier | null; // versions et fichiers de fabrication (v2)
}

// ---------- actions ----------

export type Action =
  | { type: "retirer"; chaine: string; dossier: string }
  | { type: "remettre"; chaine: string; dossier: string; ignorer_blocage?: boolean }
  | { type: "deplacer"; chaine: string; dossier: string; heure: string }
  | { type: "programmer"; chaine: string; dossier: string; heure: string }
  | { type: "rappel"; chaine: string; dossier: string; mode: "rappel" | "automatique" }
  | { type: "pause"; chaine: string; jusqu_au: string | null; retirer_avant?: boolean };

export interface Tache {
  id: string;
  etat: "en_cours" | "ok" | "erreur";
  message: string | null;
  debut: string;
  fin: string | null;
}

export interface Erreur {
  erreur: string;
}

// ---------- structure par chaîne (v2, 18/12/2026) ----------
// La chaîne est l'objet central : un sélecteur en haut filtre Aujourd'hui · Vidéos · Idées · Sessions · Stats.
// « tiktok » = pseudo-chaîne des sessions lancées à la racine ou non rattachées (sessions seulement).

export type EtapeFabrication = "script" | "voix" | "planches" | "rendu" | "finition";

/** Un fichier produit pendant la fabrication d'un épisode (voix, planche, version de rendu, document). */
export interface FichierFabrication {
  id: string; // chemin relatif à la racine Tiktok, encodé pour l'URL (identifiant stable)
  nom: string; // nom du fichier
  chemin: string; // relatif à la racine Tiktok, ex. « essais/style-roblox/out/t4/lutins-p2/planche-finale.jpg »
  type: "video" | "image" | "audio" | "texte";
  categorie: "version" | "planche" | "voix" | "son" | "document";
  libelle: string; // lisible : « Version 3 (muette) », « Voix complète », « Planche finale », « Plan de fabrication »
  taille_o: number;
  modifie_le: string;
  url: string; // /media/fichier/<id> (Range pour audio/vidéo) ; image : aperçu réduit
  url_original: string | null; // image pleine taille
  nouveau: boolean; // modifié dans les 2 dernières heures
}

/** Un épisode en cours de fabrication (dossier d'atelier, pas encore ou pas seulement publié). */
export interface EpisodeAtelier {
  code: string; // « v05-lutins-p2 »
  chaine: string; // déduite du préfixe (config)
  titre: string; // script.json → titre, sinon le slug lisible
  serie: string | null;
  dossier: string; // « essais/style-roblox/episodes/v05-lutins-p2 »
  sorties: string[]; // dossiers de rendus/planches rattachés (« essais/style-roblox/out/t4/lutins-p2 »)
  etape: EtapeFabrication; // déduite des fichiers présents
  modifie_le: string; // dernier fichier modifié (dossier + sorties)
  episode_publie: { chaine: string; dossier: string } | null; // si un chaines/<c>/episodes/<d> en est issu
  sessions: string[]; // ids des sessions qui y ont travaillé récemment (plus récente d'abord)
  vignette: string | null; // dernière planche ou image de version, sinon null
  nb_retours: number;
}

export interface FicheAtelier {
  episode: EpisodeAtelier;
  versions: FichierFabrication[]; // vidéos, plus récente d'abord
  fichiers: FichierFabrication[]; // le reste, plus récent d'abord
  retours: RetourFichier[];
}

export interface RetourFichier {
  date: string;
  chaine: string;
  episode: string | null; // dossier publié
  code: string | null; // dossier d'atelier
  fichier: string | null; // chemin du fichier commenté
  texte: string;
}

/** Résumé par chaîne pour le sélecteur (avatar + compteurs). */
export interface ResumeChaine {
  nom: string; // nom du dossier, ou « tiktok »
  libelle: string;
  compte_tiktok: string | null;
  avatar: string | null;
  active: boolean;
  en_fabrication: number;
  pretes: number;
  programmees: number;
  sessions_vivantes: number;
  alertes: number;
}
