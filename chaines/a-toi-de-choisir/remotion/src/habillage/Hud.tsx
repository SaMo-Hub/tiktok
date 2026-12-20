// Habillage « jeu » de la chaîne : badge d'épisode, jauges, chrono, carte « vrai chiffre »,
// écran de vote final, sous-titres mot à mot, couverture d'épisode.
// Tout est en HTML par-dessus l'image (1080×1920), dans les zones de CADRE.
import React from "react";
import {AbsoluteFill} from "remotion";
import {ease, pop, prog} from "../lib/anim";
import {CADRE, MARQUE, POLICE} from "../lib/theme";

const carte: React.CSSProperties = {
  background: "rgba(19,18,27,0.94)",
  border: `3px solid ${MARQUE.encreClaire}`,
  borderRadius: 26,
  boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
  fontFamily: POLICE,
};

// ------------------------------------------------------------------ BADGE D'ÉPISODE
/** « LE SAC · ÉPISODE 1 » : petit, en haut, présent tout l'épisode (on sait qu'il y a une suite). */
export const BadgeEpisode: React.FC<{serie: string; episode: number; y?: number}> = ({serie, episode, y = CADRE.hudY}) => (
  <div style={{position: "absolute", top: y, left: 0, width: 1080, display: "flex", justifyContent: "center"}}>
    <div
      style={{
        ...carte,
        padding: "10px 26px",
        borderRadius: 999,
        fontSize: 30,
        fontWeight: 800,
        letterSpacing: 3,
        color: MARQUE.gris,
        textTransform: "uppercase",
      }}
    >
      <span style={{color: MARQUE.neon}}>{serie}</span> · épisode {episode}
    </div>
  </div>
);

// ------------------------------------------------------------------ JAUGES
export type Jauge = {
  libelle: string; // « EN POCHE », « SOUPÇON »
  valeur: string; // texte affiché : « 2 000 000 € », « 35 % »
  part?: number; // 0..1 : remplissage de la barre (absent = compteur sans barre)
  couleur: string;
  flash?: number; // 0..1 : la jauge vient de bouger (léger zoom + bordure colorée)
};

const UneJauge: React.FC<{j: Jauge}> = ({j}) => {
  const f = j.flash ?? 0;
  return (
    <div
      style={{
        ...carte,
        flex: 1,
        padding: "16px 22px 18px",
        transform: `scale(${1 + 0.06 * f})`,
        borderColor: f > 0.05 ? j.couleur : MARQUE.encreClaire,
      }}
    >
      <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 3, color: MARQUE.gris, textTransform: "uppercase"}}>{j.libelle}</div>
      <div style={{fontSize: 52, fontWeight: 900, color: j.couleur, lineHeight: 1.05, fontVariantNumeric: "tabular-nums"}}>{j.valeur}</div>
      {j.part !== undefined && (
        <div style={{marginTop: 10, height: 14, borderRadius: 7, background: MARQUE.encreClaire, overflow: "hidden"}}>
          <div style={{width: `${Math.round(Math.min(1, Math.max(0, j.part)) * 100)}%`, height: "100%", background: j.couleur, borderRadius: 7}} />
        </div>
      )}
    </div>
  );
};

/** Rangée de 1 à 3 jauges sous le badge. */
export const Jauges: React.FC<{jauges: Jauge[]; y?: number}> = ({jauges, y = CADRE.hudY + 76}) => (
  <div style={{position: "absolute", top: y, left: 50, width: 980, display: "flex", gap: 22}}>
    {jauges.map((j, i) => (
      <UneJauge key={i} j={j} />
    ))}
  </div>
);

// ------------------------------------------------------------------ CHRONO
/** Compte à rebours : heure + temps restant, en rouge alerte. `pulse` 0..1 fait battre la carte. */
export const Chrono: React.FC<{heure: string; reste: string; legende?: string; pulse?: number; y?: number}> = ({
  heure,
  reste,
  legende = "pour décider",
  pulse = 0,
  y = 560,
}) => (
  <div style={{position: "absolute", top: y, left: 0, width: 1080, display: "flex", justifyContent: "center"}}>
    <div style={{...carte, padding: "18px 40px", textAlign: "center", borderColor: MARQUE.alerte, transform: `scale(${1 + 0.04 * pulse})`}}>
      <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 3, color: MARQUE.gris}}>{heure.toUpperCase()}</div>
      <div style={{fontSize: 84, fontWeight: 900, color: MARQUE.alerte, lineHeight: 1}}>{reste}</div>
      <div style={{fontSize: 28, fontWeight: 700, color: MARQUE.papier, opacity: 0.85}}>{legende}</div>
    </div>
  </div>
);

// ------------------------------------------------------------------ CARTE « VRAI CHIFFRE »
/**
 * Mise en page laissant le HUD (190-430) et les sous-titres (1390-1500) visibles : chapitre 470, illustration 530-890,
 * texte à partir de 910, source à 1322 (juste au-dessus des sous-titres).
 * Carte plein écran, fond papier : le fait réel qui rend la fiction crédible (et qu'on enregistre).
 * `illustration` = SVG 600×360 facultatif. `t`/`t0` : apparition en pop.
 */
export const CarteChiffre: React.FC<{
  chapitre: string; // « 1 · LE POIDS »
  grand: string; // « 1 billet ≈ 1 gramme »
  fort?: string; // partie de `grand` en couleur
  detail?: string;
  source?: string;
  illustration?: React.ReactNode;
  t?: number;
  t0?: number;
}> = ({chapitre, grand, fort, detail, source, illustration, t = 1, t0 = 0}) => {
  const k = pop(t, t0, 0.4);
  const morceaux = fort ? grand.split(fort) : [grand];
  return (
    <AbsoluteFill style={{background: MARQUE.papier, fontFamily: POLICE, alignItems: "center", justifyContent: "center"}}>
      <div style={{position: "absolute", top: 470, fontSize: 32, fontWeight: 800, letterSpacing: 6, color: MARQUE.gris}}>{chapitre.toUpperCase()}</div>
      {illustration && (
        <svg width={600} height={360} viewBox="0 0 600 360" style={{position: "absolute", top: 530, transform: `scale(${0.9 + 0.1 * k})`}}>
          {illustration}
        </svg>
      )}
      <div style={{position: "absolute", top: 910, width: 920, textAlign: "center", transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.5)}}>
        <div style={{fontSize: 96, fontWeight: 900, color: MARQUE.encre, lineHeight: 1.02, letterSpacing: -2}}>
          {morceaux[0]}
          {fort && <span style={{color: MARQUE.alerte}}>{fort}</span>}
          {morceaux[1]}
        </div>
        {detail && <div style={{marginTop: 26, fontSize: 44, fontWeight: 600, color: "#4A4659", lineHeight: 1.2}}>{detail}</div>}
      </div>
      {source && <div style={{position: "absolute", top: 1322, fontSize: 26, fontWeight: 600, color: MARQUE.gris}}>source : {source}</div>}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ ÉCRAN DE VOTE
export type Option = {mot: string; detail: string};

/**
 * La fin de chaque épisode : la question, les deux options avec le MOT à commenter, et la règle du vote.
 * Les deux boutons arrivent l'un après l'autre (`tA`, `tB`).
 */
export const EcranChoix: React.FC<{question: string; a: Option; b: Option; t: number; tA?: number; tB?: number; episodeSuivant: number}> = ({
  question,
  a,
  b,
  t,
  tA = 0,
  tB = 0.3,
  episodeSuivant,
}) => {
  const bouton = (o: Option, c: string, t0: number) => {
    const k = pop(t, t0, 0.35);
    return (
      <div
        style={{
          width: 900,
          padding: "26px 0 24px",
          borderRadius: 30,
          background: MARQUE.encre,
          border: `6px solid ${c}`,
          textAlign: "center",
          transform: `scale(${0.6 + 0.4 * k})`,
          opacity: Math.min(1, k * 2),
          boxShadow: `0 12px 0 ${c}55`,
        }}
      >
        <div style={{fontSize: 104, fontWeight: 900, color: c, lineHeight: 1, letterSpacing: 2}}>{o.mot.toUpperCase()}</div>
        <div style={{fontSize: 38, fontWeight: 700, color: MARQUE.papier, marginTop: 8}}>{o.detail}</div>
      </div>
    );
  };
  return (
    <div style={{position: "absolute", left: 0, top: 0, width: 1080, height: 1920, fontFamily: POLICE}}>
      <div style={{position: "absolute", top: 300, left: 60, width: 960, textAlign: "center"}}>
        <div style={{fontSize: 34, fontWeight: 800, letterSpacing: 4, color: MARQUE.gris}}>COMMENTE UN MOT</div>
        <div style={{fontSize: 70, fontWeight: 900, color: MARQUE.papier, lineHeight: 1.05, marginTop: 10}}>{question}</div>
      </div>
      <div style={{position: "absolute", top: 640, left: 90, display: "flex", flexDirection: "column", gap: 40, alignItems: "center"}}>
        {bouton(a, MARQUE.choixA, tA)}
        <div style={{fontSize: 40, fontWeight: 900, color: MARQUE.gris}}>OU</div>
        {bouton(b, MARQUE.choixB, tB)}
      </div>
      <div style={{position: "absolute", top: 1290, left: 0, width: 1080, textAlign: "center", fontSize: 40, fontWeight: 800, color: MARQUE.papier}}>
        La majorité écrit <span style={{color: MARQUE.neon}}>l'épisode {episodeSuivant}</span>.
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ SOUS-TITRES
export type Mot = {texte: string; debut: number; fin: number; fort?: boolean};

/** Sous-titres mot à mot (groupe courant de 2 à 5 mots), mot dit qui saute, mots forts en jaune. */
export const SousTitres: React.FC<{groupes: Mot[][]; t: number; taille?: number; y?: number}> = ({groupes, t, taille = 76, y = CADRE.sousTitresY}) => {
  const g = groupes.find((gr) => t >= gr[0].debut && t < gr[gr.length - 1].fin + 0.15) ?? null;
  if (!g) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 60,
        width: 960,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 24px",
        fontFamily: POLICE,
        fontWeight: 900,
        fontSize: taille,
        lineHeight: 1.08,
        textAlign: "center",
      }}
    >
      {g.map((m, i) => {
        const enCours = t >= m.debut && t < m.fin;
        const k = enCours ? 1 - prog(t, m.debut, m.debut + 0.18, ease.sortie) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `translateY(${-6 * k}px) scale(${1 + 0.05 * k})`,
              color: m.fort ? MARQUE.fort : MARQUE.papier,
              WebkitTextStroke: `12px ${MARQUE.encre}`,
              paintOrder: "stroke fill",
            }}
          >
            {m.texte}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ COUVERTURE
/** Image de couverture (première image ou image choisie) : numéro d'épisode énorme + titre du chapitre. */
export const TitreCouverture: React.FC<{serie: string; episode: number; titre: string; y?: number}> = ({serie, episode, titre, y = 250}) => (
  <div style={{position: "absolute", top: y, left: 0, width: 1080, textAlign: "center", fontFamily: POLICE}}>
    <div style={{fontSize: 34, fontWeight: 800, letterSpacing: 6, color: MARQUE.papier, opacity: 0.85}}>{serie.toUpperCase()}</div>
    <div style={{display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 18, marginTop: 6}}>
      <span style={{fontSize: 92, fontWeight: 900, color: MARQUE.papier, WebkitTextStroke: `12px ${MARQUE.encre}`, paintOrder: "stroke fill"}}>ÉPISODE</span>
      <span style={{fontSize: 210, fontWeight: 900, color: MARQUE.choixA, lineHeight: 0.82, WebkitTextStroke: `14px ${MARQUE.encre}`, paintOrder: "stroke fill"}}>
        {episode}
      </span>
    </div>
    <div
      style={{
        fontSize: 100,
        fontWeight: 900,
        color: MARQUE.papier,
        lineHeight: 1,
        marginTop: 10,
        WebkitTextStroke: `14px ${MARQUE.encre}`,
        paintOrder: "stroke fill",
        textTransform: "uppercase",
      }}
    >
      {titre}
    </div>
  </div>
);
