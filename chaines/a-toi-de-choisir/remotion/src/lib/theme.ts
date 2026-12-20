// Source de vérité codée de la palette : toute couleur d'un composant vient d'ici.
// Les valeurs sont recopiées dans STYLE.md ; on change les deux ensemble.

/** Identité de la chaîne : écrans de jeu, jauges, cartes, choix. */
export const MARQUE = {
  encre: "#13121B", // fond des cartes, contour du texte
  encreClaire: "#1F1D2B",
  papier: "#F6F1E7", // texte principal
  gris: "#9C98AE", // libellés secondaires
  argent: "#62D394", // ce que tu gagnes (jauge « en poche »)
  argentFonce: "#2F9A63",
  alerte: "#FF4D5E", // ce qui te menace (jauge « soupçon », chrono)
  alerteFonce: "#C22A3B",
  choixA: "#FFC53D", // option A du vote (jaune)
  choixB: "#4DA8FF", // option B du vote (bleu)
  fort: "#FFC53D", // mot fort des sous-titres
  neon: "#9B6BFF", // accent de la série, lueurs de nuit
} as const;

/** Intérieur de nuit (chambre, appartement) : le décor type de la série « le sac ». */
export const NUIT = {
  mur: "#2C2542",
  murClair: "#3B3259",
  murOmbre: "#221C35",
  plinthe: "#1B1629",
  sol: "#3A2B2A",
  solClair: "#4A3834",
  solOmbre: "#2A1F1F",
  fenetre: "#151A33",
  fenetreLueur: "#5C4FA8",
  store: "#7E6BC4",
  lampe: "#FFC66E",
  lampeHalo: "#FFB347",
  bois: "#6B4733",
  boisClair: "#86593F",
  boisOmbre: "#4D3324",
  drap: "#C9C3D9",
  drapOmbre: "#9C95B3",
  couverture: "#7A3E5C",
  couvertureOmbre: "#5E2E47",
  ville: "#0F1226",
  villeFenetre: "#FFD27A",
} as const;

/** Billets en euros (couleurs dominantes des vrais billets, dessin simplifié, aucune reproduction). */
export const BILLET = {
  b50: "#F0A055",
  b50Fonce: "#C7772E",
  b20: "#6FA6E0",
  b20Fonce: "#3F78B5",
  b100: "#5FBF7F",
  b100Fonce: "#368C55",
  bande: "#F6F1E7", // bande papier des liasses
  sac: "#24242C",
  sacClair: "#34353F",
  sacOmbre: "#16161C",
  zip: "#B9B6C6",
} as const;

/** Le héros, « toi » : bonnet rouge, blouson vert sapin. Jamais nommé à l'oral. */
export const PERSO = {
  contour: "#15131C",
  peau: "#F1C7A0",
  peauOmbre: "#DCA67F",
  joue: "#F29A8A",
  bonnet: "#E5533D",
  bonnetOmbre: "#B93A28",
  bonnetRevers: "#CC4532",
  pompon: "#F6F1E7",
  cheveux: "#3A2618",
  sourcil: "#2A1A10",
  blouson: "#2F6B57",
  blousonOmbre: "#224F40",
  blousonClair: "#3D8069",
  tshirt: "#F2EEE6",
  jean: "#3B4E7A",
  jeanOmbre: "#2C3B5E",
  basket: "#F6F3EC",
  basketSemelle: "#C9C4BA",
  // primitives du visage (parts.tsx)
  oeil: "#FFFFFF",
  dents: "#FFFFFF",
  bouche: "#7A2232",
  langue: "#E2667A",
  sueur: "#8FD6FF",
} as const;

export const POLICE = "Outfit";

/**
 * Zones du cadre vertical 1080×1920 (image pleine page, comme les références) :
 * - 0-170 : onglets de TikTok, rien d'important ;
 * - 170-430 : HUD (épisode, jauges, chrono) ;
 * - 1390-1500 : sous-titres (sous l'action, au-dessus de la légende TikTok) ;
 * - au-delà de 1500 : légende et boutons de TikTok, décor seulement.
 */
export const CADRE = {
  hudY: 190,
  sousTitresY: 1390,
  zoneMorteBas: 1500,
} as const;

/** Série zombie « Zone rouge » : la ville à l'aube, grise et orange, fumée au loin. */
export const AUBE = {
  cielHaut: "#5E6E9C",
  cielMilieu: "#C88A86",
  cielBas: "#F2B36B",
  soleil: "#FFD58A",
  fumee: "#6B6577",
  fumeeClair: "#8D8799",
  facade: "#D8CBB8",
  facadeOmbre: "#B7A994",
  facadeB: "#C9B8A6",
  toit: "#4C556E",
  toitOmbre: "#3A4157",
  fenetre: "#2D3550",
  fenetreLueur: "#FFC66E",
  volet: "#5B7F86",
  balcon: "#2E2A33",
  trottoir: "#9E978E",
  rue: "#5D5F6A",
  rueClair: "#6C6E79",
  ligne: "#E7E1D2",
  sirene: "#FF4D5E",
  // intérieur (palier, appartement)
  murInt: "#C9B79C",
  murIntOmbre: "#A8977E",
  porte: "#7A4E36",
  porteOmbre: "#5C3926",
  carrelage: "#8F8070",
  carrelageClair: "#A59584",
} as const;

/** Zombies : comiques, jamais gores (aucun sang, aucune plaie ouverte). */
export const ZOMBIE = {
  peau: "#A5BD8E",
  peauOmbre: "#829A70",
  cerne: "#6F7F86",
  oeil: "#F4F1D6",
  cheveux: "#4A4A3E",
  chemise: "#D9D4C4",
  chemiseOmbre: "#B6B0A0",
  cravate: "#7B3A4A",
  pantalon: "#4A4E5C",
  pantalonOmbre: "#383B47",
  jogging: "#7A6FA8",
  joggingOmbre: "#5E5487",
  basket: "#C9C4BA",
} as const;

/** Kit d'urgence (série zombie). */
export const KIT = {
  eau: "#8FD0F2",
  eauFonce: "#4E9CC8",
  bouchon: "#2F6FD6",
  conserve: "#C9CED6",
  conserveEtiquette: "#E5533D",
  radio: "#E8A33D",
  radioFonce: "#B97A1E",
  lampe: "#3B4A5C",
  sacDos: "#5B7F5E",
  sacDosOmbre: "#455F47",
  trousse: "#F2EEE6",
  croix: "#2FA36B",
} as const;
