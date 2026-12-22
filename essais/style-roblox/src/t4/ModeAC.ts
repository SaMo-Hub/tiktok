// Interrupteur de la version « contour » (style Anime Cube) de « La fille qui arrête la pluie ». Éteint par défaut : seule l'entrée
// src/index-v16-ac.tsx l'allume (AllumerAC.ts). `transformer` est posé par FillePluieAC.tsx. Aucun import lourd ici.
import type {Acteur} from "./FillePluieCommun";

export const MODE_AC: {actif: boolean; transformer: null | ((a: Acteur) => Acteur)} = {actif: false, transformer: null};
// plan en cours de dessin (`n`) et instant du plan (`t`, pendant `jeu` seulement) : les figurants reçoivent `t + i` et ne doivent
// pas être rattachés à un autre plan ; les appels à instant fixe (cadrage) gardent leur propre `t`.
export const PLAN_EN_COURS: {n: string | null; t: number | null} = {n: null, t: null};
