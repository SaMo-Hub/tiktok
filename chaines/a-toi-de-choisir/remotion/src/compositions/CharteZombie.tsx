// Série B « Zone rouge » (apocalypse zombie) : planche des zombies et du kit, puis 5 maquettes 1080×1920.
import React from "react";
import {AbsoluteFill} from "remotion";
import {AUBE, MARQUE, POLICE} from "../lib/theme";
import {BusteToi, ToiDebout} from "../persos/Toi";
import {HumeurZombie, TeteZombie, VarianteZombie, Zombie} from "../persos/Zombie";
import {CielAube, Entree, FacadeFenetre, ImmeublesFond, LampadaireSirene, Rue, VoitureAbandonnee} from "../decors/Ville";
import {Bouteille, Conserve, Lampe, Radio, SacDos, Trousse} from "../decors/Kit";
import {BadgeEpisode, CarteChiffre, Chrono, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";

export const CHARTE_ZOMBIE_TAILLE = {width: 2400, height: 2200};

const Titre: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: "absolute", top: y, left: 80, fontSize: 54, fontWeight: 900, color: MARQUE.papier, letterSpacing: 2}}>{children}</div>
);
const Legende: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <div style={{position: "absolute", top: y, left: x - 170, width: 340, textAlign: "center", fontSize: 30, fontWeight: 700, color: MARQUE.gris}}>{children}</div>
);

const ZOMBIES: [VarianteZombie, HumeurZombie, string][] = [
  ["bureau", "affame", "L'employé · affamé"],
  ["bureau", "perdu", "L'employé · perdu"],
  ["jogging", "renifle", "Le joggeur · il renifle"],
  ["jogging", "affame", "Le joggeur · affamé"],
];

export const CharteZombie: React.FC = () => (
  <AbsoluteFill style={{background: MARQUE.encre, fontFamily: POLICE}}>
    <div style={{position: "absolute", top: 60, left: 80, fontSize: 96, fontWeight: 900, color: MARQUE.papier}}>
      Zone rouge <span style={{color: MARQUE.alerte, fontSize: 54}}>· série B, charte v1 (maquette)</span>
    </div>
    <Titre y={220}>01 · Les zombies (comiques, jamais gores)</Titre>
    <svg width={2400} height={900} style={{position: "absolute", top: 300}}>
      {ZOMBIES.map(([v, h], i) => (
        <g key={i} transform={`translate(${330 + i * 480},${260}) scale(0.6)`}>
          <Zombie variante={v} humeur={h} marche={i * 0.25} />
        </g>
      ))}
      <g transform="translate(2200,300) scale(0.6)">
        <ToiDebout expression="panique" pose="mains-tete" />
      </g>
    </svg>
    {ZOMBIES.map(([, , nom], i) => (
      <Legende key={i} x={330 + i * 480} y={1100}>
        {nom}
      </Legende>
    ))}
    <Legende x={2200} y={1100}>
      Toi, le premier matin
    </Legende>

    <Titre y={1200}>02 · Le kit d'urgence (objets génériques, aucune marque)</Titre>
    <svg width={2400} height={420} style={{position: "absolute", top: 1290}}>
      <Bouteille x={200} y={200} />
      <Bouteille x={300} y={210} s={0.9} angle={6} />
      <Conserve x={470} y={240} />
      <Conserve x={590} y={250} s={0.9} />
      <Radio x={850} y={230} />
      <Lampe x={1150} y={230} allumee={false} />
      <Trousse x={1480} y={240} />
      <SacDos x={1800} y={220} />
      <g transform="translate(2160,220) scale(0.5)">
        <TeteZombie variante="bureau" humeur="renifle" bouche={0.4} />
      </g>
    </svg>

    <Titre y={1760}>03 · Palette de l'aube</Titre>
    <div style={{position: "absolute", top: 1850, left: 80, display: "flex", gap: 22}}>
      {[
        ["ciel haut", AUBE.cielHaut],
        ["ciel", AUBE.cielMilieu],
        ["aube", AUBE.cielBas],
        ["fumée", AUBE.fumee],
        ["façade", AUBE.facade],
        ["volet", AUBE.volet],
        ["rue", AUBE.rue],
        ["sirène", AUBE.sirene],
        ["porte", AUBE.porte],
        ["peau zombie", "#A5BD8E"],
      ].map(([nom, c]) => (
        <div key={nom} style={{width: 180, textAlign: "center"}}>
          <div style={{height: 120, borderRadius: 18, background: c, border: `3px solid ${MARQUE.encreClaire}`}} />
          <div style={{fontSize: 26, fontWeight: 700, color: MARQUE.gris, marginTop: 8}}>{nom}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ MAQUETTES
const sousTitre = (mots: [string, boolean?][]) => [mots.map(([texte, fort]) => ({texte, debut: 0, fin: 9, fort: !!fort}))];

/** La rue au petit matin, vue d'en face : ta fenêtre ouverte, les zombies en bas. */
const ScenRue: React.FC<{expression?: React.ComponentProps<typeof BusteToi>["expression"]}> = ({expression = "choque"}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
    <CielAube h={640} />
    <ImmeublesFond ySol={600} />
    <FacadeFenetre
      y={560}
      h={580}
      dedans={
        <g transform="translate(0,30) scale(0.66)">
          <BusteToi expression={expression} regard={[0.3, 0.8]} />
        </g>
      }
    />
    <Rue y={1140} />
    <LampadaireSirene x={1040} ySol={1420} h={330} onde={0.35} />
    <g transform="translate(330,1150) scale(0.24)">
      <Zombie variante="bureau" humeur="perdu" marche={0.1} />
    </g>
    <g transform="translate(560,1140) scale(0.27)">
      <Zombie variante="jogging" humeur="renifle" marche={0.3} />
    </g>
    <g transform="translate(790,1150) scale(0.29)">
      <Zombie variante="bureau" humeur="affame" marche={0.7} penche={10} />
    </g>
    <VoitureAbandonnee x={300} y={1760} s={0.95} />
  </svg>
);

const JAUGES_DEBUT = [
  {libelle: "Vivres", valeur: "2 jours", part: 0.3, couleur: MARQUE.argent},
  {libelle: "Infection", valeur: "0 %", part: 0, couleur: MARQUE.alerte},
  {libelle: "Groupe", valeur: "1", couleur: MARQUE.choixB},
];

/** 1. L'accroche : 6 h 12, la sirène, 4 minutes pour sortir. */
export const ZMaquetteAccroche: React.FC = () => (
  <AbsoluteFill style={{background: AUBE.cielHaut}}>
    <ScenRue />
    <BadgeEpisode serie="Zone rouge" episode={1} />
    <Jauges jauges={JAUGES_DEBUT} />
    <Chrono heure="6 h 12" reste="4 MIN" legende="pour quitter l'immeuble" y={440} pulse={0.6} />
    <SousTitres groupes={sousTitre([["Les"], ["sirènes", true], ["sonnent"], ["dans"], ["toute"], ["la"], ["ville."]])} t={1} />
  </AbsoluteFill>
);

/** 2. Le vrai chiffre (en production : deux sources officielles, ici texte de démonstration). */
export const ZMaquetteChiffre: React.FC = () => (
  <CarteChiffre
    chapitre="1 · Le kit"
    grand="Tenir 72 heures seul"
    fort="72 heures"
    detail="Eau, lampe, radio, trousse : le kit que les autorités conseillent d'avoir chez soi."
    source="démonstration, à vérifier (deux sources en production)"
    illustration={
      <g>
        <Bouteille x={80} y={220} s={0.9} />
        <Conserve x={190} y={260} s={0.8} />
        <Radio x={330} y={250} s={0.8} />
        <Trousse x={480} y={270} s={0.75} />
        <Lampe x={330} y={110} s={0.7} allumee={false} />
      </g>
    }
  />
);

/** 3. La relance : on frappe à ta porte. */
export const ZMaquettePorte: React.FC = () => (
  <AbsoluteFill style={{background: AUBE.murInt, fontFamily: POLICE}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
      <Entree coup={1} />
      {/* « TOC » qui sautent de la porte */}
      {[
        [830, 720, -10],
        [860, 860, 8],
      ].map(([x, y, a], i) => (
        <text key={i} x={x} y={y} transform={`rotate(${a},${x},${y})`} fontFamily={POLICE} fontWeight={900} fontSize={84} fill={MARQUE.papier} stroke={MARQUE.encre} strokeWidth={12} paintOrder="stroke">
          TOC
        </text>
      ))}
      <g transform="translate(200,1080) scale(0.62)">
        <ToiDebout expression="inquiet" regard={[0.9, 0]} />
      </g>
    </svg>
    {/* bulle : la voix derrière la porte */}
    <div
      style={{
        position: "absolute",
        top: 470,
        left: 400,
        width: 600,
        padding: "22px 28px",
        borderRadius: 30,
        background: MARQUE.papier,
        border: `5px solid ${MARQUE.encre}`,
        fontSize: 44,
        fontWeight: 800,
        color: MARQUE.encre,
        lineHeight: 1.15,
      }}
    >
      « C'est Mme Morel, du 2ᵉ ! Ouvre-moi&nbsp;! »
    </div>
    <BadgeEpisode serie="Zone rouge" episode={1} />
    <Jauges
      jauges={[
        {libelle: "Vivres", valeur: "2 jours", part: 0.3, couleur: MARQUE.argent},
        {libelle: "Infection", valeur: "? %", part: 0.15, couleur: MARQUE.alerte, flash: 1},
        {libelle: "Groupe", valeur: "1", couleur: MARQUE.choixB},
      ]}
    />
    <SousTitres groupes={sousTitre([["Quelqu'un"], ["frappe", true], ["à"], ["ta"], ["porte.", true]])} t={1} />
  </AbsoluteFill>
);

/** 4. La fin : le vote. */
export const ZMaquetteChoix: React.FC = () => (
  <AbsoluteFill style={{background: MARQUE.encre}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.3}}>
      <Entree />
    </svg>
    <EcranChoix
      question={"Elle jure qu'elle n'est pas mordue. Tu ouvres ?"}
      a={{mot: "Ouvrir", detail: "elle entre, vous êtes deux"}}
      b={{mot: "Laisser", detail: "la porte reste fermée"}}
      t={2}
      episodeSuivant={2}
    />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
      <g transform="translate(540,1640) scale(0.62)">
        <BusteToi expression="mefiant" />
      </g>
    </svg>
  </AbsoluteFill>
);

/** 5. La couverture. */
export const ZMaquetteCouverture: React.FC = () => (
  <AbsoluteFill style={{background: AUBE.cielHaut}}>
    <ScenRue expression="panique" />
    <TitreCouverture serie="Zone rouge" episode={1} titre="6 h 12" y={150} />
  </AbsoluteFill>
);
