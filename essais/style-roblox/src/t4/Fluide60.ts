// Utilitaires « 60 i/s + flou de mouvement » (Anime Cube, 21/12/2026). Ajout seul : rien d'existant ne l'importe.
// Rendu à 120 i/s puis flou (outils/rendu60_flou.sh) : tout ce qui dépend du temps se calcule en secondes, jamais en images.

/** Énergie de la bouche (0…1) à un temps t quelconque. `s` = chaîne de `bouche.json` d'un locuteur (un chiffre 0-9 par 1/30 s,
 *  écrite par voix_episode.py). Même lissage que `en()` de DeuxiemeVieP3 aux instants k/30 (rendu 30 i/s identique), interpolé entre. */
export const bouche60 = (s: string | undefined, t: number, hz = 30): number => {
	if (!s) return 0;
	const brut = (j: number) => (j >= 0 && j < s.length ? (s.charCodeAt(j) - 48) / 9 : 0);
	const m = (j: number) => Math.max(brut(j - 2), brut(j - 1), brut(j), brut(j + 1), brut(j + 2));
	const lisse = (i: number) => (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
	const x = t * hz, i = Math.floor(x + 1e-9), u = Math.min(1, Math.max(0, x - i));
	return u < 1e-6 ? lisse(i) : lisse(i) * (1 - u) + lisse(i + 1) * u;
};

/** Début de plan arrondi au 1/60 s : une coupe tombe toujours entre deux paires de sous-images à 120 i/s. La légère marge (1 µs)
 *  garantit que `t >= début` est vrai sur la sous-image paire exacte malgré l'arrondi flottant de `f / 120`. */
export const cale60 = (t: number): number => Math.round(t * 60) / 60 - 1e-6;

/** Applique `cale60` au champ `t` (ou `cle`) d'une liste de plans, sans muter la liste d'origine. */
export const caler60 = <P extends {t: number}>(plans: readonly P[]): P[] => plans.map((p) => ({...p, t: cale60(p.t)}));
