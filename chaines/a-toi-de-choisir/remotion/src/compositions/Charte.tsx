// Planche de charte (personnage, objets, palette) + images de maquette pour valider la DA avant tout épisode.
import React from "react";
import {AbsoluteFill} from "remotion";
import {BILLET, MARQUE, NUIT, PERSO, POLICE} from "../lib/theme";
import {BusteToi, EXPRESSIONS_TOI, NOMS_EXPRESSIONS, PoseToi, TeteToi, ToiDebout} from "../persos/Toi";
import {Billet, Liasse, Sac, Telephone} from "../decors/Objets";
import {Chambre} from "../decors/Chambre";
import {BadgeEpisode, CarteChiffre, Chrono, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";

export const CHARTE_TAILLE = {width: 2400, height: 2900};

const Titre: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: "absolute", top: y, left: 80, fontSize: 54, fontWeight: 900, color: MARQUE.papier, letterSpacing: 2}}>{children}</div>
);

const Legende: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <div style={{position: "absolute", top: y, left: x - 150, width: 300, textAlign: "center", fontSize: 30, fontWeight: 700, color: MARQUE.gris}}>{children}</div>
);

const PALETTE: [string, string][] = [
  ["encre", MARQUE.encre],
  ["papier", MARQUE.papier],
  ["argent", MARQUE.argent],
  ["alerte", MARQUE.alerte],
  ["choix A", MARQUE.choixA],
  ["choix B", MARQUE.choixB],
  ["néon", MARQUE.neon],
  ["mur nuit", NUIT.mur],
  ["lampe", NUIT.lampe],
  ["bonnet", PERSO.bonnet],
  ["blouson", PERSO.blouson],
  ["50 €", BILLET.b50],
];

const POSES: [PoseToi, string, React.ComponentProps<typeof ToiDebout>["expression"]][] = [
  ["ballants", "Debout", "neutre"],
  ["sac", "Porte le sac", "mefiant"],
  ["telephone", "Téléphone", "inquiet"],
  ["mains-tete", "Mains sur la tête", "panique"],
];

export const Charte: React.FC = () => (
  <AbsoluteFill style={{background: MARQUE.encre, fontFamily: POLICE}}>
    <div style={{position: "absolute", top: 60, left: 80, fontSize: 96, fontWeight: 900, color: MARQUE.papier}}>
      À toi de choisir <span style={{color: MARQUE.neon, fontSize: 54}}>· charte v1 (maquette)</span>
    </div>

    <Titre y={220}>01 · Toi (le héros = le spectateur)</Titre>
    <svg width={2400} height={720} style={{position: "absolute", top: 300, left: 0}}>
      {EXPRESSIONS_TOI.map((e, i) => (
        <g key={e} transform={`translate(${170 + (i % 5) * 460},${i < 5 ? 190 : 540}) scale(0.62)`}>
          <TeteToi expression={e} />
        </g>
      ))}
    </svg>
    {EXPRESSIONS_TOI.map((e, i) => (
      <Legende key={e} x={170 + (i % 5) * 460} y={300 + (i < 5 ? 300 : 650)}>
        {NOMS_EXPRESSIONS[e]}
      </Legende>
    ))}

    <Titre y={1060}>02 · En pied</Titre>
    <svg width={2400} height={800} style={{position: "absolute", top: 1130, left: 0}}>
      {POSES.map(([p, , ex], i) => (
        <g key={p} transform={`translate(${300 + i * 460},${240}) scale(0.62)`}>
          <ToiDebout expression={ex} pose={p} regard={p === "telephone" ? [0, 0.7] : undefined} objet={p === "telephone" ? <Telephone s={0.5} angle={-10} notif="On sait où tu es." /> : undefined} />
        </g>
      ))}
      <g transform="translate(2140,520) scale(0.8)">
        <BusteToi expression="malin" />
      </g>
    </svg>
    {POSES.map(([p, nom], i) => (
      <Legende key={p} x={300 + i * 460} y={1880}>
        {nom}
      </Legende>
    ))}

    <Titre y={1990}>03 · Objets (billets simplifiés, jamais reproduits)</Titre>
    <svg width={2400} height={420} style={{position: "absolute", top: 2070, left: 0}}>
      <Billet coupure={20} x={200} y={130} angle={-6} />
      <Billet coupure={50} x={330} y={200} angle={4} />
      <Billet coupure={100} x={460} y={130} angle={-2} />
      <Liasse x={760} y={230} s={1.1} h={40} />
      <Liasse x={800} y={170} s={1.1} h={40} angle={-4} />
      <Sac x={1260} y={180} s={0.75} />
      <Sac x={1820} y={180} s={0.75} ouvert={false} />
      <Telephone x={2230} y={200} s={0.95} notif="Tu as quelque chose à nous." />
    </svg>

    <Titre y={2500}>04 · Palette</Titre>
    <div style={{position: "absolute", top: 2590, left: 80, display: "flex", gap: 22}}>
      {PALETTE.map(([nom, c]) => (
        <div key={nom} style={{width: 160, textAlign: "center"}}>
          <div style={{height: 120, borderRadius: 18, background: c, border: `3px solid ${MARQUE.encreClaire}`}} />
          <div style={{fontSize: 26, fontWeight: 700, color: MARQUE.gris, marginTop: 8}}>{nom}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ MAQUETTES (1080×1920, une image chacune)
const sousTitre = (mots: [string, boolean?][]) => [mots.map(([texte, fort], i) => ({texte, debut: 0, fin: 9, fort: !!fort}))];

/** 1. L'accroche : la chambre, le sac ouvert, toi sidéré. */
export const MaquetteAccroche: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Chambre />
      <Sac x={660} y={1170} s={1.0} />
      <g transform="translate(250,770) scale(0.72)">
        <ToiDebout expression="sidere" regard={[0.6, 0.5]} />
      </g>
    </svg>
    <BadgeEpisode serie="Le sac" episode={1} />
    <Jauges
      jauges={[
        {libelle: "En poche", valeur: "2 000 000 €", couleur: MARQUE.argent},
        {libelle: "Soupçon", valeur: "0 %", part: 0, couleur: MARQUE.alerte},
      ]}
    />
    <SousTitres groupes={sousTitre([["Tu"], ["viens"], ["de"], ["trouver"], ["deux", true], ["millions.", true]])} t={1} />
  </AbsoluteFill>
);

/** 2. Le vrai chiffre (arithmétique pure ici ; en production, chaque chiffre a deux sources). */
export const MaquetteChiffre: React.FC = () => (
  <CarteChiffre
    chapitre="1 · Le volume"
    grand="2 millions = 40 000 billets"
    fort="40 000 billets"
    detail="en billets de 50 €. Ça ne rentre pas dans une poche."
    source="calcul : 2 000 000 ÷ 50"
    illustration={
      <g>
        {Array.from({length: 5}).map((_, c) =>
          Array.from({length: 6}).map((__, r) => <Liasse key={`${c}-${r}`} x={80 + c * 110} y={340 - r * 34 - (c % 2) * 10} s={0.48} h={40} angle={(r % 2 ? 2 : -2)} />),
        )}
      </g>
    }
  />
);

/** 3. La relance : le téléphone vibre, le chrono démarre, le soupçon monte. */
export const MaquetteTelephone: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(-300,-560) scale(1.55)">
        <Chambre lampe={0.8} />
      </g>
      <g transform="translate(540,960) scale(1.0)">
        <ToiDebout expression="inquiet" pose="telephone" regard={[0.2, 0.8]} objet={<Telephone s={0.55} angle={-10} notif="On sait que tu l'as." />} />
      </g>
    </svg>
    <BadgeEpisode serie="Le sac" episode={1} />
    <Jauges
      jauges={[
        {libelle: "En poche", valeur: "2 000 000 €", couleur: MARQUE.argent},
        {libelle: "Soupçon", valeur: "35 %", part: 0.35, couleur: MARQUE.alerte, flash: 1},
      ]}
    />
    <Chrono heure="23 h 47" reste="13 MIN" y={450} pulse={0.5} />
    <SousTitres groupes={sousTitre([["Numéro"], ["inconnu.", true], ["Ils"], ["savent.", true]])} t={1} />
  </AbsoluteFill>
);

/** 4. La fin : le vote. */
export const MaquetteChoix: React.FC = () => (
  <AbsoluteFill style={{background: MARQUE.encre}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.35}}>
      <Chambre lampe={0.5} />
    </svg>
    <EcranChoix
      question={"Tu as 13 minutes. Tu fais quoi\u00A0?"}
      a={{mot: "Rendre", detail: "tu poses le sac à l'adresse"}}
      b={{mot: "Garder", detail: "tu pars avec, cette nuit"}}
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

/** 5. La couverture (grille du profil) : numéro énorme + titre du chapitre. */
export const MaquetteCouverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Chambre />
      <Sac x={640} y={1180} s={1.05} />
      <g transform="translate(250,780) scale(0.72)">
        <ToiDebout expression="choque" regard={[0.6, 0.5]} />
      </g>
    </svg>
    <TitreCouverture serie="À toi de choisir" episode={1} titre="Le sac" y={330} />
  </AbsoluteFill>
);
