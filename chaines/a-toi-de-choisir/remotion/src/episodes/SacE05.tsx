// « Le sac » · épisode 5 — « Le contrôle » (suite du vote REFUSER). Script : episodes/2026-11-18-1-sac-e05/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-18-1-sac-e05/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {MARQUE, NUIT, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Sac} from "../decors/Objets";
import {BusteToi, TeteToi} from "../persos/Toi";
import {Ferrand, FerrandDos} from "../persos/Ferrand";
import {Vendeur} from "../persos/Vendeur";
import {Policier} from "../persos/Policier";
import {BadgeEpisode, CarteChiffre, Chrono, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {BulleRecue, EnteteConversation, entree, GrandTelephone, jaugeA, Pilule, Zoom} from "./commun";
import {Bulle, Compartiment, Couloir, FerrandAssise, Haut, Scene, ToiAssis} from "./SacE04";

export const DOSSIER_SAC_E05 = "2026-11-18-1-sac-e05";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_SAC_E05 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_SAC_E05 / 30;
export const T_COUVERTURE_SAC_E05 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;
/** Instant d'un mot relatif au début d'une ligne. */
const rel = (n: number, mot: string, depuis = n) => A.mot(n, mot) - A.debut(depuis);

// ------------------------------------------------------------------ DÉCORS ET FIGURANTS DE L'ÉPISODE
/** J. assis (buste dans le compartiment), même cadrage que `ToiAssis`. */
const JAssis: React.FC<{sourire?: number; x?: number}> = ({sourire = 0, x = 280}) => (
  <g transform={`translate(${x},905) scale(0.62)`}>
    <Vendeur sourire={sourire} yeux={0.9} />
  </g>
);

/** Un voyageur qui dort, tête contre la vitre (l'« inconnu » du vote CACHER). Origine au centre du visage, échelle buste. */
const Dormeur: React.FC<{T: number}> = ({T}) => {
  const z = (T * 0.8) % 1;
  return (
    <g>
      <path d="M -250,560 C -256,350 -190,224 -70,198 L 70,198 C 190,224 256,350 250,560 Z" fill="#7A6E8E" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M -150,230 C -170,120 -120,40 -40,30 L 60,40 C 120,60 150,140 140,230 Z" fill="#8A7E9E" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <g transform="rotate(-16)">
        <path d="M -110,-30 C -114,-120 -56,-150 0,-150 C 56,-150 114,-120 110,-30 C 108,70 66,134 0,136 C -66,134 -108,70 -110,-30 Z" fill="#D9A98A" stroke={C} strokeWidth={TRAIT} />
        <path d="M -120,-30 C -130,-150 -50,-180 10,-176 C 80,-172 128,-130 116,-40 C 90,-100 40,-120 -10,-118 C -60,-110 -96,-80 -120,-30 Z" fill="#5B4636" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 44 - 22},6 Q ${s * 44},20 ${s * 44 + 22},6`} fill="none" stroke={C} strokeWidth={8} strokeLinecap="round" />
        ))}
        <ellipse cx={0} cy={84} rx={16} ry={10 + 4 * Math.sin(T * 3)} fill="#5A1F2A" stroke={C} strokeWidth={5} />
      </g>
      <text x={120 + 40 * z} y={-180 - 80 * z} fontFamily={POLICE} fontWeight={900} fontSize={70} fill={MARQUE.papier} opacity={1 - z}>
        z
      </text>
    </g>
  );
};

/** Haut-parleur au plafond du train (grille ronde), ondes quand `k` > 0. */
const HautParleur: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-90} y={-30} width={180} height={70} rx={24} fill="#8C93AA" stroke={C} strokeWidth={TRAIT} />
    {[-50, -25, 0, 25, 50].map((dx) => (
      <line key={dx} x1={dx} x2={dx} y1={-14} y2={24} stroke="#4B5068" strokeWidth={8} strokeLinecap="round" />
    ))}
    {k > 0 &&
      [0, 1, 2].map((i) => {
        const u = (t * 1.6 + i / 3) % 1;
        return (
          <g key={i} opacity={k * (1 - u)}>
            <path d={`M ${-110 - 70 * u},${-10} q ${-30 - 20 * u},40 0,${80 + 30 * u}`} fill="none" stroke={MARQUE.choixA} strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${110 + 70 * u},${-10} q ${30 + 20 * u},40 0,${80 + 30 * u}`} fill="none" stroke={MARQUE.choixA} strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
  </g>
);

/**
 * La porte vitrée entre deux voitures, vue de face, plein cadre : derrière la vitre (`dans`, dessiné dans le repère
 * d'un `Compartiment` 1080×1920), ce qui se passe dans l'autre voiture. `numero` : l'autocollant de la voiture.
 */
const PorteVitree: React.FC<{dans: React.ReactNode; numero: string; buee?: number; devant?: React.ReactNode}> = ({dans, numero, buee = 0, devant}) => {
  const v = {x: 170, y: 560, w: 740, h: 760};
  return (
    <g>
      <rect width={1080} height={1920} fill="#3F4870" />
      {/* encadrement de la porte */}
      <rect x={90} y={300} width={900} height={1500} rx={40} fill="#8C93AA" stroke={C} strokeWidth={TRAIT + 2} />
      <rect x={120} y={330} width={840} height={1440} rx={30} fill="#A3A9BD" />
      {/* vitre : la voiture d'à côté */}
      <svg x={v.x} y={v.y} width={v.w} height={v.h} viewBox="90 360 900 996" preserveAspectRatio="xMidYMid slice" overflow="hidden">
        {dans}
        <rect x={0} y={0} width={1080} height={1920} fill="#BFD7E8" opacity={0.16 + 0.5 * buee} />
        <line x1={160} x2={420} y1={1300} y2={380} stroke="#FFFFFF" strokeWidth={36} opacity={0.18} />
        <line x1={300} x2={520} y1={1300} y2={520} stroke="#FFFFFF" strokeWidth={14} opacity={0.16} />
      </svg>
      <rect x={v.x} y={v.y} width={v.w} height={v.h} rx={26} fill="none" stroke={C} strokeWidth={TRAIT + 4} />
      <rect x={v.x - 10} y={v.y - 10} width={v.w + 20} height={v.h + 20} rx={34} fill="none" stroke="#6E7186" strokeWidth={10} />
      {/* numéro de voiture */}
      {numero !== "" && <g transform={`translate(540,${v.y - 62})`}>
        <circle r={52} fill={MARQUE.papier} stroke={C} strokeWidth={TRAIT} />
        <text y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={64} fill={MARQUE.encre}>
          {numero}
        </text>
      </g>}
      {/* poignée et bas de porte */}
      <rect x={480} y={1360} width={120} height={36} rx={18} fill="#6E7186" stroke={C} strokeWidth={TRAIT} />
      {devant}
    </g>
  );
};

/** Plan du train vu du dessus : 6 voitures ; `police` = position (1..6, fractionnaire) du contrôle. */
const PlanTrain: React.FC<{police: number; T: number; alerte: number}> = ({police, T, alerte}) => {
  const x0 = 60;
  const w = 150;
  const g = 10;
  const y = 860;
  const cx = (n: number) => x0 + (n - 1) * (w + g) + w / 2;
  return (
    <g>
      <rect width={1080} height={1920} fill="#1E1B30" />
      {/* rails */}
      <rect x={0} y={y + 140} width={1080} height={10} fill="#4B4766" />
      <rect x={0} y={y - 150} width={1080} height={10} fill="#4B4766" />
      {Array.from({length: 6}).map((_, i) => {
        const n = i + 1;
        const fouillee = n < police;
        const ici = n === Math.round(police);
        const toi = n === 6;
        return (
          <g key={n}>
            <rect
              x={cx(n) - w / 2}
              y={y - 110}
              width={w}
              height={220}
              rx={n === 1 ? 60 : 22}
              fill={toi ? `rgba(255,77,94,${0.25 + 0.35 * alerte * (0.5 + 0.5 * Math.sin(T * 9))})` : fouillee ? "#2F3A6E" : "#3B3259"}
              stroke={ici ? MARQUE.choixB : C}
              strokeWidth={ici ? 10 : TRAIT + 1}
            />
            <text x={cx(n)} y={y - 135} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={48} fill={toi ? MARQUE.alerte : MARQUE.papier}>
              {n}
            </text>
            {fouillee && (
              <path d={`M ${cx(n) - 30},${y + 70} l 20,20 l 40,-44`} fill="none" stroke={MARQUE.argent} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
      {/* J. et la capitaine, voiture 2 */}
      <g transform={`translate(${cx(2) - 30},${y - 20}) scale(0.11)`}>
        <Vendeur sourire={1} yeux={1} />
      </g>
      <g transform={`translate(${cx(2) + 34},${y - 20}) scale(0.11)`}>
        <Ferrand regard={[-1, 0]} bouche="coin" />
      </g>
      {/* toi, voiture 6, avec le sac */}
      <g transform={`translate(${cx(6)},${y - 20}) scale(0.17)`}>
        <TeteToi expression="panique" />
      </g>
      <Sac x={cx(6)} y={y + 70} s={0.13} ouvert={false} />
      {/* le contrôle : deux casquettes */}
      <g transform={`translate(${x0 + (police - 1) * (w + g) + w / 2},${y + 250})`}>
        <path d="M 0,-110 L -26,-150 L 26,-150 Z" fill={MARQUE.choixB} />
        {[-36, 36].map((dx) => (
          <g key={dx} transform={`translate(${dx},0) scale(0.2)`}>
            <Policier variante={dx < 0 ? "a" : "b"} bouche="serre" />
          </g>
        ))}
      </g>
    </g>
  );
};

/** Les policiers dans l'allée de la voiture 2 (dessinés par-dessus un `Compartiment`, dans la vitre). */
const PoliciersAllee: React.FC<{t: number; entree: number; salut?: number; regardJ?: number}> = ({t, entree: k, salut = 0, regardJ = 0}) => (
  <g>
    <g transform={`translate(${entre(k, 0, 1, 1250, 640, ease.sortie)},1130) scale(0.72)`}>
      <Policier variante="b" regard={[0.8, 0.2]} salut={salut} bouche={salut > 0.5 ? "plat" : "serre"} />
    </g>
    <g transform={`translate(${entre(k, 0, 1, 1450, 930, ease.sortie)},1170) scale(0.66)`}>
      <Policier variante="a" regard={[-0.9 + 0.2 * regardJ, ondule(t, 0.1, 2)]} lampe />
    </g>
  </g>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Elle range sa carte. » — la capitaine rempoche sa carte et se lève
    debut: 0,
    nom: "accroche",
    rendu: ({t, T}) => {
      const tRange = Math.max(0.05, rel(0, "range") - 0.05);
      const leve = prog(t, rel(0, "carte.") + 0.1, rel(0, "carte.") + 0.6, ease.douce);
      return (
        <>
          <Scene>
            <Zoom s={1.3 - 0.1 * prog(t, 0, 1.5, ease.sortie)} cx={700} cy={1000}>
              <Compartiment
                T={T}
                gauche={<ToiAssis t={t} expression="mefiant" regard={[0.8, -0.2 - 0.5 * leve]} />}
                droite={
                  <g transform={`translate(0,${-160 * leve})`}>
                    <FerrandAssise t={t} regard={[-0.9, 0]} bouche="plat" main={t < tRange + 0.25 ? "carte" : "aucune"} />
                  </g>
                }
                surTable={<Sac x={430} y={1130} s={0.36} ouvert={false} />}
              />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="SA CARTE : RANGÉE" t={t} t0={tRange} couleur={MARQUE.papier} taille={52} />
          </Haut>
        </>
      );
    },
  },
  {
    // 0 (fin) + 1 · « Et elle part le rejoindre. » « Tu as refusé… Alors elle remonte le train. Voiture deux. » — de dos, dans l'allée
    debut: A.mot(0, "Et"),
    nom: "couloir",
    rendu: ({t}) => {
      const t0 = A.mot(0, "Et");
      const tFin = A.fin(1) - t0;
      const d = entre(t, 0, tFin, 1.25, 0.34, ease.lineaire);
      const pieds = 862 + 330 * d;
      const tRef = A.debut(1) - t0;
      const tV2 = A.mot(1, "Voiture") - t0;
      return (
        <>
          <Scene>
            <Couloir
              dans={
                <g transform="translate(540,690) scale(0.2)">
                  <Vendeur sourire={prog(t, tV2, tV2 + 0.4)} yeux={0.9} />
                </g>
              }
            />
            <g transform={`translate(540,${pieds - 780 * 0.56 * d}) scale(${0.56 * d})`}>
              <FerrandDos marche={(t * 1.1) % 1} />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="VOUS AVEZ CHOISI : REFUSER" t={t} t0={Math.max(0.05, tRef)} couleur={MARQUE.choixB} taille={46} />
            <Pilule texte="→ VOITURE 2" t={t} t0={tV2} couleur={MARQUE.alerte} taille={46} />
          </Haut>
        </>
      );
    },
  },
  {
    // 2-3 · « Par la vitre de la porte, tu la vois s'asseoir en face de lui. » « Elle ne l'arrête pas. Elle lui parle. »
    debut: A.debut(2),
    nom: "vitre",
    rendu: ({t, T}) => {
      const tAss = rel(2, "s'asseoir");
      const assise = prog(t, tAss - 0.2, tAss + 0.5, ease.sortie);
      const tArr = rel(3, "l'arrête", 2);
      const tParle = rel(3, "parle.", 2);
      const parle = t > rel(3, "Elle", 2) + 1.2;
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={900}>
              <PorteVitree
                numero="2"
                dans={
                  <Compartiment
                    T={T}
                    gauche={<JAssis sourire={t > tParle ? 0.8 : 0.3} />}
                    droite={
                      <g transform={`translate(0,${-200 * (1 - assise)})`}>
                        <FerrandAssise t={t} regard={[-0.9, 0]} bouche={parle ? "parle" : "plat"} />
                      </g>
                    }
                  />
                }
              />
            </Zoom>
          </Scene>
          <Haut top={1190}>
            <Pilule texte="MENOTTES ?" t={t} t0={tArr - 0.1} tBarre={tArr + 0.4} couleur={MARQUE.papier} taille={50} />
            <Pilule texte="ELLE LUI PARLE" t={t} t0={tParle} couleur={MARQUE.alerte} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 4-5 · « Ton téléphone vibre. C'est lui. » « Tu as dit non ? Bonne réponse. »
    debut: A.debut(4),
    nom: "message",
    rendu: ({t}) => {
      const t5 = A.debut(5) - A.debut(4);
      const tBonne = rel(5, "Bonne", 4);
      const s = t < 0.8 ? secousse(t, 10, 50).x : 0;
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={420} secousse={s}>
            <EnteteConversation nom="Numéro inconnu" sous="maintenant" />
            <div style={{position: "absolute", top: 190, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <div style={{opacity: 0.4, display: "flex", flexDirection: "column", gap: 22}}>
                <BulleRecue t={1} t0={0} texte="Bravo." />
                <BulleRecue t={1} t0={0} texte="Trop tard." />
              </div>
              <BulleRecue t={t} t0={t5} texte="Tu as dit non ?" />
              <BulleRecue t={t} t0={tBonne} texte="Bonne réponse." fort />
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 6 · « Ce « non », tu ne l'as dit qu'à une seule personne. Elle. »
    debut: A.debut(6),
    nom: "une-seule",
    rendu: ({t}) => {
      const tSeule = rel(6, "seule");
      const tElle = rel(6, "Elle.");
      const k = pop(t, tElle - 0.05, 0.35);
      return (
        <>
          <Scene fond="#2A2840">
            <rect width={1080} height={1920} fill="#2A2840" />
            <circle cx={540} cy={1000} r={520} fill="#3F4870" />
            <g transform={`translate(${t < tElle ? 540 : entre(t, tElle, tElle + 0.3, 540, 330, ease.sortie)},1010) scale(${1.15 * entree(t)})`}>
              <BusteToi expression={t < tElle ? "mefiant" : "choque"} regard={[0.9, 0]} ouverture={clignement(t, 2.4)} />
            </g>
            {t >= tElle - 0.05 && (
              <g transform={`translate(800,1000) scale(${0.85 * k})`}>
                <circle cx={0} cy={60} r={330} fill={MARQUE.alerte} opacity={0.35} />
                <g transform="scale(0.9)">
                  <Ferrand regard={[-0.8, 0]} bouche="coin" sourcil={1} />
                </g>
              </g>
            )}
          </Scene>
          <Haut>
            <Pilule texte="« NON » : DIT À 1 PERSONNE" t={t} t0={tSeule} couleur={MARQUE.choixA} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 7 · « Le haut-parleur grésille. « Contrôle de police. Restez à vos places. » »
    debut: A.debut(7),
    nom: "haut-parleur",
    rendu: ({t, T}) => {
      const tCtrl = rel(7, "Contrôle");
      const tRest = rel(7, "Restez");
      const parle = t > tCtrl - 0.1 ? 1 : 0.4;
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <Compartiment
                T={T}
                gauche={<ToiAssis t={t} expression={t < tCtrl ? "inquiet" : "panique"} regard={[0.2, -0.9]} />}
                surTable={<Sac x={430} y={1130} s={0.36} ouvert={false} />}
              />
              <HautParleur x={540} y={420} k={parle} t={t} />
            </Zoom>
          </Scene>
          <Bulle texte="Contrôle de police." t={t} t0={tCtrl} x={540} y={520} largeur={640} taille={60} />
          <Bulle texte="Restez à vos places." t={t} t0={tRest} x={540} y={700} largeur={640} taille={54} />
        </>
      );
    },
  },
  {
    // 8-11 · la carte « garde à vue »
    debut: A.debut(8),
    nom: "carte-garde-a-vue",
    rendu: ({T}) => {
      const etapes = [
        {
          t0: A.debut(8),
          grand: "Pas de justificatif ? Garde à vue",
          fort: "Garde à vue",
          detail: "Deux millions en liquide, aucune preuve d'où ils viennent.",
          source: "service-public.gouv.fr · justice.fr",
          jours: 0,
        },
        {
          t0: A.debut(9),
          grand: "24 h, puis 48 h",
          fort: "48 h",
          detail: "Prolongeable une fois, si le délit est puni d'au moins un an de prison.",
          source: "service-public.gouv.fr (F14837) · justice.fr (C. proc. pén., art. 63)",
          jours: 2,
        },
        {
          t0: A.debut(10),
          grand: "Trafic de drogue : jusqu'à 96 h",
          fort: "96 h",
          detail: "La durée prévue pour les trafiquants.",
          source: "service-public.gouv.fr · justice.fr (C. proc. pén., art. 706-88)",
          jours: 4,
        },
        {t0: A.debut(11), grand: "4 jours pour un sac à 15 €", fort: "4 jours", detail: "96 h ÷ 24 = 4 jours (calcul).", source: "calcul · le sac de l'épisode 1", jours: 4},
      ];
      let i = 0;
      etapes.forEach((e, k) => {
        if (T >= e.t0) i = k;
      });
      const e = etapes[i];
      const t = T - e.t0;
      // jours remplis : 1 dès « 24 heures », 2 à « 48 heures »
      const jours = i === 1 ? (T >= A.mot(9, "Renouvelable") ? 2 : 1) : e.jours;
      return (
        <CarteChiffre
          t={t}
          chapitre="4 · La garde à vue"
          grand={e.grand}
          fort={e.fort}
          detail={e.detail}
          source={e.source}
          illustration={
            i === 0 ? (
              <g>
                {/* toi derrière les barreaux */}
                <rect x={150} y={20} width={300} height={320} rx={18} fill="#5A5C6E" stroke={C} strokeWidth={5} />
                <g transform="translate(300,200) scale(0.42)">
                  <TeteToi expression="sidere" />
                </g>
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <rect key={k} x={170 + k * 52} y={20} width={14} height={320} fill="#2B2D3A" stroke={C} strokeWidth={3} />
                ))}
                <rect x={150} y={150} width={300} height={16} fill="#2B2D3A" stroke={C} strokeWidth={3} />
              </g>
            ) : (
              <g>
                {/* quatre cases « jour », remplies une à une ; une horloge qui tourne */}
                <g transform="translate(120,110)">
                  <circle r={84} fill={MARQUE.papier} stroke={C} strokeWidth={6} />
                  {Array.from({length: 12}).map((_, k) => {
                    const a = (k / 12) * Math.PI * 2;
                    return <line key={k} x1={Math.cos(a) * 66} y1={Math.sin(a) * 66} x2={Math.cos(a) * 76} y2={Math.sin(a) * 76} stroke={C} strokeWidth={5} />;
                  })}
                  <line x1={0} y1={0} x2={Math.cos(T * 6) * 60} y2={Math.sin(T * 6) * 60} stroke={MARQUE.alerte} strokeWidth={8} strokeLinecap="round" />
                  <line x1={0} y1={0} x2={Math.cos(T * 0.5) * 40} y2={Math.sin(T * 0.5) * 40} stroke={C} strokeWidth={10} strokeLinecap="round" />
                </g>
                {[0, 1, 2, 3].map((k) => {
                  const plein = k < jours;
                  return (
                    <g key={k} transform={`translate(${250 + k * 86},50)`}>
                      <rect width={74} height={120} rx={12} fill={plein ? MARQUE.alerte : "#E3E0EA"} stroke={C} strokeWidth={5} />
                      <text x={37} y={78} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={44} fill={plein ? MARQUE.papier : "#9C98AE"}>
                        J{k + 1}
                      </text>
                    </g>
                  );
                })}
                {i === 3 && (
                  <g>
                    <Sac x={330} y={280} s={0.3} ouvert={false} />
                    <g transform="translate(470,270) rotate(8)">
                      <rect x={-60} y={-34} width={120} height={68} rx={12} fill={MARQUE.choixA} stroke={C} strokeWidth={5} />
                      <text y={18} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={44} fill={MARQUE.encre}>
                        15 €
                      </text>
                    </g>
                  </g>
                )}
                {i !== 3 && (
                  <text x={420} y={290} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={96} fill={MARQUE.alerte}>
                    {jours * 24} H
                  </text>
                )}
              </g>
            )
          }
        />
      );
    },
  },
  {
    // 12 · « Les policiers entrent dans la voiture deux. Ils ouvrent les sacs. »
    debut: A.debut(12),
    nom: "policiers",
    rendu: ({t, T}) => {
      const k = prog(t, 0.1, 1.4, ease.sortie);
      const tOuv = rel(12, "ouvrent");
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={900}>
              <PorteVitree
                numero="2"
                dans={
                  <>
                    <Compartiment T={T} gauche={<JAssis sourire={0.4} />} droite={<FerrandAssise t={t} regard={[0.6, 0]} />} />
                    <PoliciersAllee t={t} entree={k} />
                  </>
                }
              />
            </Zoom>
          </Scene>
          <Haut top={1190}>
            <Pilule texte="CONTRÔLE" t={t} t0={0.3} couleur={MARQUE.choixB} taille={50} />
            <Pilule texte="FOUILLE DES SACS" t={t} t0={tOuv} couleur={MARQUE.alerte} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 13-14 · « La capitaine leur montre sa carte. Ils la saluent. » « Et lui ? Personne ne lui demande rien. »
    debut: A.debut(13),
    nom: "salut",
    rendu: ({t, T}) => {
      const tMontre = rel(13, "montre");
      const tSalue = rel(13, "saluent.");
      const tLui = rel(14, "lui", 13);
      const tRien = rel(14, "rien.", 13);
      const salut = prog(t, tSalue - 0.1, tSalue + 0.3, ease.sortie) * (1 - prog(t, tLui - 0.2, tLui + 0.2));
      const surJ = prog(t, tLui - 0.1, tLui + 0.5, ease.douce);
      return (
        <>
          <Scene>
            <Zoom s={1 + 0.35 * surJ} cx={entre(surJ, 0, 1, 540, 380)} cy={900}>
              <PorteVitree
                numero={surJ > 0.02 ? "" : "2"}
                dans={
                  <>
                    <Compartiment
                      T={T}
                      gauche={<JAssis sourire={t > tRien ? 1 : 0.4} />}
                      droite={<FerrandAssise t={t} regard={[-0.4, 0.2]} bouche="coin" main={t > tMontre - 0.1 && t < tLui ? "carte" : "aucune"} />}
                    />
                    <PoliciersAllee t={t} entree={1} salut={salut} />
                  </>
                }
              />
            </Zoom>
          </Scene>
          <Haut top={1190}>
            {t < tLui ? (
              <Pilule texte="ILS LA SALUENT" t={t} t0={tSalue} couleur={MARQUE.choixB} taille={50} />
            ) : (
              <>
                <Pilule texte="LUI ?" t={t} t0={tLui} couleur={MARQUE.papier} taille={50} />
                <Pilule texte="RIEN." t={t} t0={tRien} couleur={MARQUE.alerte} taille={50} />
              </>
            )}
          </Haut>
        </>
      );
    },
  },
  {
    // 15 + début 16 · « Voiture trois. Voiture quatre. Ils fouillent tout. » « Voiture cinq. » — le plan du train
    debut: A.debut(15),
    nom: "plan-train",
    rendu: ({t, T}) => {
      const t0 = A.debut(15);
      const pos = (Tm: number) => {
        const etapes: [number, number][] = [
          [A.mot(15, "trois.") - 0.2, 3],
          [A.mot(15, "quatre.") - 0.2, 4],
          [A.mot(16, "cinq.") - 0.2, 5],
        ];
        let p = 2;
        let tp = -1;
        for (const [te, v] of etapes) if (Tm >= te) {
          p = v;
          tp = te;
        }
        const prec = p === 3 ? 2 : p - 1;
        return tp < 0 ? 2 : entre(Tm, tp, tp + 0.35, prec, p, ease.sortie);
      };
      return (
        <>
          <Scene fond="#1E1B30">
            <Zoom s={entree(t)} cx={540} cy={860}>
              <PlanTrain police={pos(t + t0)} T={T} alerte={prog(t + t0, A.mot(16, "cinq.") - 0.2, A.mot(16, "cinq.") + 0.3)} />
            </Zoom>
          </Scene>
          <Haut top={1150}>
            <Pilule texte="ILS FOUILLENT TOUT" t={t} t0={rel(15, "fouillent")} couleur={MARQUE.alerte} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 16 (fin) · « Plus qu'une porte entre eux et toi. » — ta porte, les casquettes derrière la vitre, toi devant
    debut: A.mot(16, "Plus"),
    nom: "une-porte",
    rendu: ({t, T}) => {
      const approche = prog(t, 0, 1.6, ease.douce);
      return (
        <>
          <Scene>
            <PorteVitree
              numero=""
              buee={0.25}
              dans={
                <g>
                  <rect x={0} y={0} width={1080} height={1920} fill="#46507A" />
                  <g transform={`translate(${430},${1000 - 60 * approche}) scale(${0.8 + 0.25 * approche})`}>
                    <Policier variante="b" bouche="serre" />
                  </g>
                  <g transform={`translate(${720},${1060 - 60 * approche}) scale(${0.72 + 0.25 * approche})`}>
                    <Policier variante="a" lampe regard={[-0.4, 0.3]} />
                  </g>
                </g>
              }
              devant={
                <g transform={`translate(540,${1130 + secousse(t, 4, 30).y}) scale(0.8)`}>
                  <BusteToi expression="panique" regard={[0, -0.6]} ouverture={1} />
                  <Sac x={0} y={420} s={0.55} ouvert={false} />
                </g>
              }
            />
          </Scene>
          <Haut>
            <Pilule texte="1 PORTE" t={t} t0={rel(16, "porte")} couleur={MARQUE.alerte} taille={60} />
          </Haut>
        </>
      );
    },
  },
  {
    // 17 · « Trente secondes. » — le chrono, l'inconnu qui dort, le porte-bagages au-dessus de lui
    debut: A.debut(17),
    nom: "trente-secondes",
    rendu: ({t, T}) => {
      const reste = Math.max(0, 30 - Math.floor(t * 2));
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <Compartiment
                T={T}
                gauche={<ToiAssis t={t} expression="panique" regard={[0.9, -0.6]} />}
                droite={
                  <g transform="translate(810,930) scale(0.62)">
                    <Dormeur T={T} />
                  </g>
                }
                surTable={<Sac x={430} y={1130} s={0.36} ouvert={false} />}
              />
              {/* le porte-bagages au-dessus de l'inconnu, surligné */}
              <rect x={600} y={290} width={440} height={110} rx={16} fill="none" stroke={MARQUE.choixA} strokeWidth={10} opacity={0.6 + 0.4 * Math.sin(T * 8)} />
            </Zoom>
          </Scene>
          <Chrono heure="Contrôle" reste={`0:${reste.toString().padStart(2, "0")}`} legende="avant la porte" pulse={Math.abs(Math.sin(t * 6))} y={470} />
        </>
      );
    },
  },
  {
    // 18-20 · le vote
    debut: A.debut(18),
    nom: "vote",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.22}}>
          <PorteVitree numero="6" dans={<rect width={1080} height={1920} fill="#46507A" />} />
        </svg>
        <EcranChoix
          question={"Le contrôle est à une porte. Le sac ?"}
          a={{mot: "Cacher", detail: "au-dessus d'un inconnu qui dort"}}
          b={{mot: "Ouvrir", detail: "tu leur dis tout, elle comprise"}}
          t={t}
          tA={A.mot(18, "Cacher,") - A.debut(18)}
          tB={A.mot(19, "Ouvrir,") - A.debut(18)}
          episodeSuivant={6}
        />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
          <g transform={`translate(540,${1660 + ondule(t, 6, 0.4)}) scale(0.6)`}>
            <BusteToi expression="panique" regard={[0, -0.7]} ouverture={clignement(t, 2.2)} />
          </g>
          <Sac x={760} y={1760} s={0.3} ouvert={false} />
        </svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <SacE05Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(18)) return <BadgeEpisode serie="Le sac" episode={5} />;
  const enPoche = jaugeA(T, "En poche", MARQUE.argent, [[0, "2 000 000 €"]]);
  const soupcon = jaugeA(T, "Soupçon", MARQUE.alerte, [
    [0, "100 %", 1],
    [A.debut(1), "80 %", 0.8],
    [A.mot(5, "Bonne"), "90 %", 0.9],
    [A.mot(7, "Contrôle"), "100 %", 1],
  ]);
  return (
    <>
      <BadgeEpisode serie="Le sac" episode={5} />
      <Jauges jauges={[enPoche, soupcon]} />
    </>
  );
};

export const SacE05: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NUIT.mur, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_SAC_E05} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : toi qui serres le sac devant ta porte ; derrière la vitre, deux casquettes et la capuche qui sourit. */
export const SacE05Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <PorteVitree
        numero=""
        dans={
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill="#46507A" />
            <g transform="translate(540,800) scale(0.6)">
              <Vendeur sourire={1} yeux={1} />
            </g>
            <g transform="translate(300,1060) scale(0.95)">
              <Policier variante="b" bouche="serre" regard={[0.4, 0.4]} />
            </g>
            <g transform="translate(790,1080) scale(0.9)">
              <Policier variante="a" lampe regard={[-0.4, 0.4]} />
            </g>
          </g>
        }
        devant={
          <g transform="translate(540,1400) scale(0.8)">
            <BusteToi expression="panique" regard={[0, -0.6]} ouverture={1} />
            <Sac x={0} y={420} s={0.55} ouvert={false} />
          </g>
        }
      />
    </svg>
    <TitreCouverture serie="Le sac" episode={5} titre="Le contrôle" y={240} />
  </AbsoluteFill>
);
