// Briques communes des épisodes : ancres sur les mots de la voix, séquenceur de plans, sous-titres
// branchés sur words.json, bande-son (voix, musique, bruitages), écrasement au changement d'expression.
// Une composition d'épisode = remotion/src/episodes/<slug>.tsx qui importe son words.json et décrit
// ses plans (« ce plan commence au mot X de la ligne N »), son titre, ses bruitages et sa musique.
import React from "react";
import {Html5Audio, Sequence, staticFile} from "remotion";
import {Mot} from "../habillage/Hud";
import {ease, prog} from "./anim";
import niveauxSfx from "../../../assets/sfx/niveaux.json";

export const FPS = 30;

export type MotVoix = {text: string; start: number; end: number; ligne: number; bloc: string; fort: boolean};
export type Voix = {duration: number; voix?: string; debit?: string | null; words: MotVoix[]};

/** Durée de la composition en images : la voix + une queue (le dernier plan respire). */
export const dureeEpisode = (voix: Voix, queue = 1.4) => Math.ceil((voix.duration + queue) * FPS);

const norme = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9€]+/g, "");

/**
 * Ancres sur la voix. `mot(ligne, "berline")` = début du 1er mot « berline » de la ligne (numérotée à partir
 * de 0, lignes du bloc de code de script.md sans les titres `#`) ; `mot(ligne, "berline", 1)` = 2ᵉ occurrence ;
 * `mot(ligne, 3)` = 4ᵉ mot de la ligne. Une ancre introuvable fait échouer le rendu (pas de plan décalé en silence).
 */
export const ancres = (voix: Voix) => {
  const ligne = (n: number) => {
    const m = voix.words.filter((w) => w.ligne === n);
    if (!m.length) throw new Error(`Ancre : ligne ${n} absente de words.json`);
    return m;
  };
  return {
    mot: (n: number, mot: string | number, occurrence = 0): number => {
      const m = ligne(n);
      if (typeof mot === "number") {
        if (!m[mot]) throw new Error(`Ancre : mot n° ${mot} absent de la ligne ${n}`);
        return m[mot].start;
      }
      const trouves = m.filter((w) => norme(w.text) === norme(mot));
      if (!trouves[occurrence]) throw new Error(`Ancre : « ${mot} » absent de la ligne ${n} (« ${m.map((w) => w.text).join(" ")} »)`);
      return trouves[occurrence].start;
    },
    finMot: (n: number, mot: string, occurrence = 0): number => {
      const trouves = ligne(n).filter((w) => norme(w.text) === norme(mot));
      if (!trouves[occurrence]) throw new Error(`Ancre : « ${mot} » absent de la ligne ${n}`);
      return trouves[occurrence].end;
    },
    debut: (n: number) => ligne(n)[0].start,
    fin: (n: number) => ligne(n)[ligne(n).length - 1].end,
  };
};

/**
 * Groupes de sous-titres : un segment de phrase par écran (coupé à la ponctuation), 6 mots au plus, recoupé
 * en parts égales au-delà. Mots forts : ceux marqués *…* dans le script + tout mot qui contient un chiffre.
 * Un groupe reste affiché jusqu'au début du suivant si le trou fait moins de 0,6 s (pas de clignotement).
 */
export const groupesVoix = (voix: Voix, parGroupe = 6): Mot[][] => {
  const groupes: Mot[][] = [];
  const lignes = [...new Set(voix.words.map((w) => w.ligne))];
  for (const n of lignes) {
    const mots = voix.words.filter((w) => w.ligne === n);
    let seg: MotVoix[] = [];
    const segments: MotVoix[][] = [];
    mots.forEach((w, i) => {
      seg.push(w);
      if (/[.,;:!?…]["»”)]?$/.test(w.text) || i === mots.length - 1) {
        segments.push(seg);
        seg = [];
      }
    });
    // fusionne un segment d'un seul mot avec le suivant s'ils tiennent ensemble (« Toi, tu passes. »)
    const fusion: MotVoix[][] = [];
    for (const s of segments) {
      const prec = fusion[fusion.length - 1];
      if (prec && prec.length === 1 && prec.length + s.length <= parGroupe) fusion[fusion.length - 1] = [...prec, ...s];
      else fusion.push(s);
    }
    for (const s of fusion) {
      const k = Math.ceil(s.length / parGroupe);
      const taille = Math.ceil(s.length / k);
      for (let i = 0; i < s.length; i += taille) {
        groupes.push(
          s.slice(i, i + taille).map((w) => ({texte: w.text, debut: w.start, fin: w.end, fort: w.fort || /\d/.test(w.text)})),
        );
      }
    }
  }
  for (let i = 0; i < groupes.length - 1; i++) {
    const g = groupes[i];
    const dernier = g[g.length - 1];
    const suivant = groupes[i + 1][0].debut;
    if (suivant - dernier.fin < 0.6) g[g.length - 1] = {...dernier, fin: Math.max(dernier.fin, suivant - 0.15)};
  }
  return groupes;
};

// ------------------------------------------------------------------ PLANS
export type RenduPlan = (p: {t: number; T: number; d: number}) => React.ReactNode;
export type Plan = {debut: number; nom: string; rendu: RenduPlan};

/** Le plan courant au temps T (secondes) ; t = temps depuis le début du plan, d = durée du plan. */
export const planA = (plans: Plan[], T: number, fin: number) => {
  let i = 0;
  for (let k = 0; k < plans.length; k++) if (plans[k].debut <= T) i = k;
  const p = plans[i];
  const d = (i + 1 < plans.length ? plans[i + 1].debut : fin) - p.debut;
  return {plan: p, index: i, t: T - p.debut, d};
};

export const Plans: React.FC<{plans: Plan[]; T: number; fin: number}> = ({plans, T, fin}) => {
  const {plan, t, d} = planA(plans, T, fin);
  return <>{plan.rendu({t, T, d})}</>;
};

/** Écrasement « pose à pose » au changement d'expression : échelle Y 0,96 → 1 en 0,1 s à partir de t0. */
export const ecrase = (t: number, t0 = 0) => (t < t0 ? 1 : 0.96 + 0.04 * prog(t, t0, t0 + 0.1, ease.sortie));

// ------------------------------------------------------------------ SON
export type Bruit = {son: keyof typeof niveauxSfx; a: number; volume?: number; duree?: number; boucle?: boolean};
export type Musique = {fichier: string; debut: number; fin: number; volume: (T: number) => number; depuis?: number};

/** Musique 30 % plus forte que la règle commune (demandes de Sacha du 02/11/2026 : +15 %, puis encore un peu plus). */
export const MUSIQUE_PLUS = 1.3;
/** Gain linéaire d'une musique du catalogue pour la placer `ecart` dB sous la voix (CLAUDE.md racine), × `MUSIQUE_PLUS`. */
export const gainMusique = (lufsMusique: number, lufsVoix = -23, ecart = 20) => MUSIQUE_PLUS * Math.pow(10, (lufsVoix - ecart - lufsMusique) / 20);

/** Facteur commun des bruitages : voix dominante, bruitages ×0,45 (STYLE.md § 14). */
export const MIX_SFX = 0.45;

export const BandeSon: React.FC<{voix: string; bruits: Bruit[]; musiques: Musique[]}> = ({voix, bruits, musiques}) => (
  <>
    <Html5Audio src={staticFile(voix)} />
    {musiques.map((m, i) => (
      <Sequence key={`m${i}`} from={Math.round(m.debut * FPS)} durationInFrames={Math.max(1, Math.round((m.fin - m.debut) * FPS))} layout="none">
        <Html5Audio
          src={staticFile(`musique/${m.fichier}`)}
          trimBefore={Math.round((m.depuis ?? 0) * FPS)}
          volume={(f) => Math.max(0, Math.min(1, m.volume(m.debut + f / FPS)))}
        />
      </Sequence>
    ))}
    {bruits.map((b, i) => (
      <Sequence key={`b${i}`} from={Math.round(b.a * FPS)} durationInFrames={b.duree ? Math.round(b.duree * FPS) : undefined} layout="none">
        <Html5Audio src={staticFile(`sfx/${b.son}.wav`)} loop={b.boucle} volume={Math.min(1, niveauxSfx[b.son] * MIX_SFX * (b.volume ?? 1))} />
      </Sequence>
    ))}
  </>
);

/**
 * Bande-son d'un épisode à musique ORIGINALE (pipeline/musique/compose.py) : la voix, la musique et les bruitages sont
 * trois pistes déjà mixées entre elles (musique baissée sous la voix mot par mot, bruitages calés), à volume 1.
 * Aucun gain, aucune courbe de volume ici : tout se règle dans `episodes/<dossier>/musique.json`.
 */
export const BandeSonCompose: React.FC<{dossier: string}> = ({dossier}) => (
  <>
    <Html5Audio src={staticFile(`episodes/${dossier}/voice.mp3`)} />
    <Html5Audio src={staticFile(`episodes/${dossier}/musique.mp3`)} />
    <Html5Audio src={staticFile(`episodes/${dossier}/bruitages.mp3`)} />
  </>
);
