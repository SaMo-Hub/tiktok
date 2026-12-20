// « Zone rouge » · épisode 1 — « 6 h 12 » (pilote de la série B). Script : episodes/2026-11-12-2-zone-rouge-e01/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-12-2-zone-rouge-e01/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {boucle, clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {AUBE, MARQUE, POLICE} from "../lib/theme";
import {CielAube, Entree, FacadeFenetre, ImmeublesFond, LampadaireSirene, Rue, VoitureAbandonnee} from "../decors/Ville";
import {Bouteille, Conserve, Lampe, Radio, Trousse} from "../decors/Kit";
import {BusteToi, ExpressionToi, ToiDebout} from "../persos/Toi";
import {TeteZombie, Zombie} from "../persos/Zombie";
import {Morel} from "../persos/Morel";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {entree, GrandTelephone, jaugeA, Pilule, Tampon, Zoom} from "./commun";

export const DOSSIER_ZR_E01 = "2026-11-12-2-zone-rouge-e01";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (l'image que TikTok prend comme miniature : meta.json → couverture.image_s). */
export const DUREE_ZR_E01 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_ZR_E01 / 30;
export const T_COUVERTURE_ZR_E01 = FIN - 0.4;
const GROUPES = groupesVoix(voix);

const Svg: React.FC<{children: React.ReactNode; fond?: string; opacity?: number}> = ({children, fond, opacity = 1}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, opacity}}>
    {children}
  </svg>
);

/**
 * La rue vue d'en face, ta fenêtre ouverte. `voisin` : x du zombie du 3ᵉ (null = absent), `foule` : les deux zombies
 * du fond, `onde` : phase de la sirène, `expression` de toi à la fenêtre.
 */
const Rue612: React.FC<{T: number; voisin?: number | null; foule?: number; expression?: ExpressionToi; regard?: [number, number]; humeur?: "affame" | "perdu" | "renifle"}> = ({
  T,
  voisin = null,
  foule = 0,
  expression = "choque",
  regard = [0.3, 0.8],
  humeur = "perdu",
}) => (
  <>
    <CielAube h={640} t={T} />
    <ImmeublesFond ySol={600} />
    <FacadeFenetre
      y={560}
      h={580}
      dedans={
        <g transform="translate(0,30) scale(0.66)">
          <BusteToi expression={expression} regard={regard} ouverture={clignement(T, 3.1)} />
        </g>
      }
    />
    <Rue y={1140} />
    <LampadaireSirene x={1040} ySol={1420} h={330} onde={boucle(T, 0.9)} />
    {foule > 0 && (
      <g opacity={foule}>
        <g transform={`translate(${150 + T * 6},1150) scale(0.2)`}>
          <Zombie variante="bureau" humeur="perdu" marche={T * 0.7} />
        </g>
        <g transform={`translate(${900 - T * 5},1150) scale(0.22)`}>
          <Zombie variante="bureau" humeur="affame" marche={T * 0.6 + 0.4} penche={10} />
        </g>
      </g>
    )}
    {voisin !== null && (
      <g transform={`translate(${voisin},1190) scale(0.36)`}>
        <Zombie variante="jogging" humeur={humeur} marche={T * 0.8} bouche={0.6 + 0.4 * Math.abs(Math.sin(T * 3))} />
      </g>
    )}
    <VoitureAbandonnee x={300} y={1760} s={0.95} clignote={boucle(T, 1) < 0.5 ? 1 : 0} />
  </>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « 6 h 12. Les sirènes sonnent dans toute la ville. »
    debut: 0,
    nom: "accroche",
    rendu: ({t, T}) => (
      <>
        <Svg fond={AUBE.cielHaut}>
          <Zoom s={1 + 0.05 * prog(t, 0, 4, ease.lineaire)} cy={900}>
            <Rue612 T={T} expression="choque" regard={[0.6, -0.2]} />
          </Zoom>
        </Svg>
        <div style={{position: "absolute", top: 480, width: 1080, textAlign: "center", fontFamily: POLICE}}>
          <span
            style={{
              display: "inline-block",
              padding: "6px 40px",
              borderRadius: 30,
              background: MARQUE.encre,
              border: `6px solid ${MARQUE.alerte}`,
              color: MARQUE.alerte,
              fontSize: 120,
              fontWeight: 900,
              transform: `scale(${pop(t, 0.05, 0.35)})`,
            }}
          >
            6 H 12
          </span>
        </div>
      </>
    ),
  },
  {
    // 1 · « Et on n'est pas mercredi midi. » — l'horloge à 6 h 12, « mercredi midi » barré
    debut: A.debut(1),
    nom: "pas-mercredi",
    rendu: ({t}) => {
      const tBarre = A.mot(1, "midi.") - A.debut(1);
      return (
        <AbsoluteFill style={{background: MARQUE.encre}}>
          <Svg>
            <g transform={`translate(540,880) scale(${entree(t)})`}>
              <circle r={260} fill={MARQUE.papier} stroke="#15131C" strokeWidth={14} />
              {Array.from({length: 12}).map((_, i) => (
                <line key={i} x1={0} x2={0} y1={-230} y2={-200} stroke="#15131C" strokeWidth={10} transform={`rotate(${i * 30})`} />
              ))}
              {/* 6 h 12 : petite aiguille un peu après le 6, grande sur le 12 min */}
              <line x1={0} y1={0} x2={0} y2={-130} stroke="#15131C" strokeWidth={22} strokeLinecap="round" transform={`rotate(${186})`} />
              <line x1={0} y1={0} x2={0} y2={-200} stroke={MARQUE.alerte} strokeWidth={12} strokeLinecap="round" transform={`rotate(${72})`} />
              <circle r={18} fill="#15131C" />
            </g>
          </Svg>
          <div style={{position: "absolute", top: 1180, width: 1080, display: "flex", justifyContent: "center"}}>
            <Pilule texte="ESSAI : MERCREDI MIDI" t={t} t0={0.1} tBarre={tBarre} taille={60} />
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    // 2 · « Avant la fin de cette vidéo, tu vas devoir prendre une décision. »
    debut: A.debut(2),
    nom: "promesse",
    rendu: ({t, T}) => (
      <>
        <Svg fond={AUBE.cielHaut}>
          <Zoom s={2.1 * entree(t)} cx={540} cy={870}>
            <Rue612 T={T} expression="inquiet" regard={[0, 0]} />
          </Zoom>
        </Svg>
        <div style={{position: "absolute", top: 1180, width: 1080, display: "flex", justifyContent: "center"}}>
          <Pilule texte="1 DÉCISION À PRENDRE" t={t} t0={A.mot(2, "décision.") - A.debut(2)} couleur={MARQUE.choixA} taille={62} />
        </div>
      </>
    ),
  },
  {
    // 3-5 · l'essai (un cycle) contre la vraie alerte (trois cycles)
    debut: A.debut(3),
    nom: "carte-signal",
    rendu: ({t}) => {
      const t4 = A.debut(4) - A.debut(3);
      const cycles = [A.mot(4, "1 min 41"), A.mot(4, "repart."), A.debut(5)].map((x) => x - A.debut(3));
      const vraie = t >= t4;
      return (
        <>
          <CarteChiffre
            t={vraie ? t - t4 : t}
            chapitre="1 · Le signal"
            grand={vraie ? "Vraie alerte : 3 × 1 min 41" : "Essai : 1 seule fois"}
            fort={vraie ? "3 ×" : "1 seule fois"}
            detail={vraie ? "trois cycles, séparés de 5 secondes de silence." : "le premier mercredi du mois, à midi."}
            source="arrêté du 23 mars 2007 · interieur.gouv.fr"
            illustration={
              <g>
                {[0, 1, 2].map((i) => {
                  const actif = vraie ? t >= cycles[i] : i === 0;
                  const k = vraie ? prog(t, cycles[i], cycles[i] + 0.4) : 1;
                  return (
                    <g key={i} transform={`translate(${40 + i * 190},180)`} opacity={actif ? 1 : 0.18}>
                      <path
                        d={`M 0,0 ${Array.from({length: 16})
                          .map((_, j) => `L ${j * 10 + 5},${(j % 2 ? -1 : 1) * 70 * Math.sin((j / 15) * Math.PI) * (actif ? k : 1)}`)
                          .join(" ")} L 160,0`}
                        fill="none"
                        stroke={MARQUE.alerte}
                        strokeWidth={10}
                        strokeLinejoin="round"
                      />
                      <text x={80} y={140} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={34} fill="#15131C">
                        1:41
                      </text>
                    </g>
                  );
                })}
              </g>
            }
          />
          <Tampon texte="PAS UN EXERCICE" t={t} t0={A.mot(5, "vraie") - A.debut(3)} x={540} y={1290} angle={-6} taille={72} />
        </>
      );
    },
  },
  {
    // 6-7 · « Ton téléphone hurle, même en silencieux. FR-Alert : « Restez chez vous. » »
    debut: A.debut(6),
    nom: "fr-alert",
    rendu: ({t}) => {
      const t7 = A.debut(7) - A.debut(6);
      const s = secousse(t, 9, 55).x;
      return (
        <AbsoluteFill style={{background: "#2A1220"}}>
          <GrandTelephone y={440} secousse={s} fond="#B3202E">
            <div style={{position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", fontFamily: POLICE, color: MARQUE.papier}}>
              <div style={{fontSize: 140, lineHeight: 1}}>⚠</div>
              <div style={{fontSize: 46, fontWeight: 900, letterSpacing: 3, marginTop: 10}}>ALERTE EXTRÊME</div>
              <div style={{fontSize: 34, fontWeight: 700, opacity: 0.85}}>mode silencieux ignoré</div>
              {t >= t7 && (
                <div style={{margin: "50px 36px 0", padding: "30px 20px", borderRadius: 26, background: MARQUE.papier, color: MARQUE.encre, transform: `scale(${0.7 + 0.3 * pop(t, t7, 0.3)})`}}>
                  <div style={{fontSize: 34, fontWeight: 900, color: MARQUE.alerteFonce}}>FR-ALERT</div>
                  <div style={{fontSize: 58, fontWeight: 900, lineHeight: 1.05, marginTop: 8}}>Restez chez vous.</div>
                </div>
              )}
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 8-9 · « Tu regardes dehors. Le voisin du troisième marche au milieu de la rue. »
    debut: A.debut(8),
    nom: "dehors",
    rendu: ({t, T}) => (
      <Svg fond={AUBE.cielHaut}>
        <Zoom s={entre(t, 0, 3, 1.0, 1.12)} cy={1200}>
          <Rue612 T={T} voisin={entre(t, A.debut(9) - A.debut(8), A.debut(10) - A.debut(8) + 1, 120, 470, ease.lineaire)} foule={prog(t, 0.2, 1)} expression="mefiant" regard={[0.2, 0.9]} />
        </Zoom>
      </Svg>
    ),
  },
  {
    // 10-11 · « Tous les matins, il te dit bonjour. Ce matin, il grogne. Les bras tendus devant lui. »
    debut: A.debut(10),
    nom: "grogne",
    rendu: ({t, T}) => {
      const tGrogne = A.mot(10, "grogne.") - A.debut(10);
      const t11 = A.debut(11) - A.debut(10);
      return (
        <>
          <Svg fond={AUBE.cielMilieu}>
            <CielAube t={T} />
            <g transform={`translate(${540 + ondule(T, 10, 2.4)},${t < t11 ? 760 : 700}) scale(${t < t11 ? 1.5 : 0.95}) rotate(${ondule(T, 3, 2.4)})`}>
              {t < t11 ? (
                <TeteZombie variante="jogging" humeur={t < tGrogne ? "perdu" : "affame"} bouche={t < tGrogne ? 0.3 : 0.7 + 0.3 * Math.abs(Math.sin(T * 9))} />
              ) : (
                <Zombie variante="jogging" humeur="affame" marche={T * 0.8} />
              )}
            </g>
          </Svg>
          <div style={{position: "absolute", top: 1180, width: 1080, display: "flex", justifyContent: "center"}}>
            {t < t11 && <Pilule texte="« BONJOUR ! »" t={t} t0={0.15} tBarre={tGrogne} couleur={MARQUE.argent} taille={64} />}
          </div>
          {t >= tGrogne && t < t11 && (
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 600,
                fontFamily: POLICE,
                fontSize: 130,
                fontWeight: 900,
                color: MARQUE.papier,
                WebkitTextStroke: `14px ${MARQUE.encre}`,
                paintOrder: "stroke fill",
                transform: `rotate(-10deg) scale(${pop(t, tGrogne, 0.3)})`,
              }}
            >
              GRRR
            </div>
          )}
        </>
      );
    },
  },
  {
    // 12 · « Il renifle l'air. Et il se tourne vers ton immeuble. »
    debut: A.debut(12),
    nom: "renifle",
    rendu: ({t, T}) => {
      const tImm = A.mot(12, "immeuble.") - A.debut(12);
      const tTourne = A.mot(12, "tourne") - A.debut(12);
      if (t < tImm)
        return (
          <Svg fond={AUBE.cielMilieu}>
            <CielAube t={T} />
            <g transform={`translate(540,${820 - 40 * prog(t, tTourne, tTourne + 0.5)}) scale(${1.7 + 0.3 * prog(t, 0, tImm, ease.lineaire)})`}>
              <TeteZombie variante="jogging" humeur="renifle" bouche={0.3} />
            </g>
          </Svg>
        );
      return (
        <Svg fond={AUBE.cielHaut}>
          <Zoom s={1.9 * entree(t - tImm)} cx={540} cy={880}>
            <Rue612 T={T} voisin={470} humeur="renifle" foule={1} expression="panique" regard={[0, 0.6]} />
          </Zoom>
        </Svg>
      );
    },
  },
  {
    // 13-14 · « L'État conseille… 72 heures. De l'eau, des conserves, une radio, une lampe, une trousse de secours. »
    debut: A.debut(13),
    nom: "carte-kit",
    rendu: ({t}) => {
      const at = (m: string) => A.mot(14, m) - A.debut(13);
      const objets: [number, React.ReactNode][] = [
        [at("l'eau,"), <Bouteille key="e" x={80} y={230} s={0.9} />],
        [at("conserves,"), <Conserve key="c" x={190} y={270} s={0.8} />],
        [at("radio,"), <Radio key="r" x={330} y={260} s={0.8} />],
        [at("lampe,"), <Lampe key="l" x={330} y={110} s={0.7} allumee />],
        [at("trousse"), <Trousse key="t" x={490} y={280} s={0.75} />],
      ];
      return (
        <CarteChiffre
          t={t}
          chapitre="2 · Le kit"
          grand="Tenir 72 heures"
          fort="72 heures"
          detail="chez soi, sans aide : c'est ce que conseille l'État."
          source="guide « Tous responsables » · europe1.fr, journaldugeek.com"
          illustration={
            <g>
              {objets.map(([t0, o], i) =>
                t >= t0 ? (
                  <g key={i} transform={`translate(0,${-30 * (1 - prog(t, t0, t0 + 0.25, ease.rebond))})`} opacity={prog(t, t0, t0 + 0.15)}>
                    {o}
                  </g>
                ) : null,
              )}
            </g>
          }
        />
      );
    },
  },
  {
    // 15 · « Toi, tu as deux paquets de pâtes. Et un fond de pâte à tartiner. »
    debut: A.debut(15),
    nom: "placard",
    rendu: ({t}) => {
      const tPot = A.mot(15, "fond") - A.debut(15);
      return (
        <Svg fond={AUBE.murInt}>
          {/* placard ouvert, presque vide */}
          <rect x={160} y={480} width={760} height={760} fill="#E9DFCC" stroke="#15131C" strokeWidth={8} />
          {[720, 980].map((y) => (
            <rect key={y} x={170} y={y} width={740} height={18} fill="#B9A98E" stroke="#15131C" strokeWidth={5} />
          ))}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${330 + i * 170},${720 - 120 * pop(t, 0.1 + i * 0.15, 0.3)}) rotate(${i ? 4 : -3})`}>
              <rect x={-60} y={-110 + 120} width={120} height={0} />
              <path d="M -55,0 L -60,-150 L 60,-150 L 55,0 Z" fill="#F2D27A" stroke="#15131C" strokeWidth={6} strokeLinejoin="round" transform="translate(0,120)" />
              <rect x={-45} y={30} width={90} height={50} rx={8} fill="#2F6FD6" stroke="#15131C" strokeWidth={4} />
              <text x={0} y={64} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={22} fill="#F6F1E7">
                PÂTES
              </text>
            </g>
          ))}
          {t >= tPot && (
            <g transform={`translate(720,${980 - 80 * pop(t, tPot, 0.3)})`}>
              <rect x={-40} y={-90} width={80} height={90} rx={12} fill="#F6F1E7" opacity={0.75} stroke="#15131C" strokeWidth={6} />
              <rect x={-40} y={-30} width={80} height={30} rx={6} fill="#6B3F22" />
              <rect x={-44} y={-110} width={88} height={26} rx={6} fill="#E5533D" stroke="#15131C" strokeWidth={5} />
            </g>
          )}
          <g transform={`translate(540,1640) scale(0.9)`}>
            <BusteToi expression={t < tPot ? "sidere" : "inquiet"} regard={[0, -0.8]} />
          </g>
        </Svg>
      );
    },
  },
  {
    // 16 · « La consigne officielle : tu fermes tout, tu écoutes la radio, tu ne sors pas. »
    debut: A.debut(16),
    nom: "consigne",
    rendu: ({t}) => {
      const at = (m: string, o = 0) => A.mot(16, m, o) - A.debut(16);
      return (
        <AbsoluteFill style={{background: MARQUE.encre, fontFamily: POLICE}}>
          <div style={{position: "absolute", top: 470, width: 1080, textAlign: "center", fontSize: 32, fontWeight: 800, letterSpacing: 6, color: MARQUE.gris}}>
            3 · LA CONSIGNE OFFICIELLE
          </div>
          <div style={{position: "absolute", top: 560, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 40}}>
            <Pilule texte="1 · TU FERMES TOUT" t={t} t0={at("fermes")} taille={66} />
            <Pilule texte="2 · TU ÉCOUTES LA RADIO" t={t} t0={at("écoutes")} taille={66} />
            <Pilule texte="3 · TU NE SORS PAS" t={t} t0={at("sors")} couleur={MARQUE.alerte} taille={66} />
          </div>
          <Svg>
            <g transform={`translate(540,1170) scale(0.9)`} opacity={prog(t, at("radio,"), at("radio,") + 0.2)}>
              <Radio />
            </g>
          </Svg>
          <div style={{position: "absolute", top: 1322, width: 1080, textAlign: "center", fontSize: 26, fontWeight: 600, color: MARQUE.gris}}>
            source : interieur.gouv.fr · signal national d'alerte
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    // 17-20 · on frappe : Mme Morel
    debut: A.debut(17),
    nom: "porte",
    rendu: ({t, T}) => {
      const tToc = A.mot(17, "frappe") - A.debut(17);
      const t18 = A.debut(18) - A.debut(17);
      const t19 = A.debut(19) - A.debut(17);
      const tPoche = A.mot(19, "poche.") - A.debut(17);
      const t20 = A.debut(20) - A.debut(17);
      const coups = [tToc, tToc + 0.28, tToc + 0.56, t18 + 0.1, t20 + 0.05, t20 + 0.3];
      const coup = Math.max(0, ...coups.map((c) => (t >= c && t < c + 0.18 ? 1 - (t - c) / 0.18 : 0)));
      const judas = t >= t19 && t < t20;
      if (judas)
        // le judas : vue déformée sur le palier, elle garde une main dans la poche
        return (
          <AbsoluteFill style={{background: "#0B0B10"}}>
            <Svg>
              <defs>
                <clipPath id="judas">
                  <circle cx={540} cy={900} r={430} />
                </clipPath>
                <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0.7" stopColor="#000" stopOpacity={0} />
                  <stop offset="1" stopColor="#000" stopOpacity={0.85} />
                </radialGradient>
              </defs>
              <g clipPath="url(#judas)">
                <rect x={100} y={460} width={880} height={880} fill="#8C8270" />
                <g transform={`translate(540,${880 + ondule(T, 8, 0.8)}) scale(${0.95 + 0.2 * prog(t, t19, tPoche + 0.4)})`}>
                  <Morel souffle={Math.abs(Math.sin(T * 5))} main="poche" ouverture={clignement(T, 2.2)} />
                </g>
                <circle cx={540} cy={900} r={430} fill="url(#vignette)" />
              </g>
              <circle cx={540} cy={900} r={430} fill="none" stroke="#15131C" strokeWidth={24} />
              {t >= tPoche && (
                <circle cx={540 + 165 * 0.95} cy={900 + 475 * 0.95} r={100} fill="none" stroke={MARQUE.alerte} strokeWidth={10} strokeDasharray="20 12" opacity={prog(t, tPoche, tPoche + 0.2)} />
              )}
            </Svg>
          </AbsoluteFill>
        );
      return (
        <AbsoluteFill style={{background: AUBE.murInt, fontFamily: POLICE}}>
          <Svg>
            <Entree coup={coup} />
            {coups.map((c, i) =>
              t >= c && t < c + 0.7 ? (
                <text
                  key={i}
                  x={760 + (i % 2) * 70}
                  y={700 + (i % 3) * 140}
                  transform={`rotate(${i % 2 ? 8 : -10},${800},${760})`}
                  fontFamily={POLICE}
                  fontWeight={900}
                  fontSize={90 * pop(t, c, 0.2)}
                  fill={MARQUE.papier}
                  stroke={MARQUE.encre}
                  strokeWidth={12}
                  paintOrder="stroke"
                >
                  TOC
                </text>
              ) : null,
            )}
            <g transform={`translate(${200 + secousse(T, coup * 4, 40).x},1080) scale(0.62)`}>
              <ToiDebout expression={t < t20 ? "inquiet" : "mefiant"} regard={[0.9, 0]} ouverture={clignement(T, 2.6)} />
            </g>
          </Svg>
          {t >= t18 && (
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 380,
                width: 640,
                padding: "22px 28px",
                borderRadius: 30,
                background: MARQUE.papier,
                border: `5px solid ${MARQUE.encre}`,
                fontSize: 46,
                fontWeight: 800,
                color: MARQUE.encre,
                lineHeight: 1.15,
                transform: `scale(${0.7 + 0.3 * pop(t, t < t20 ? t18 : t20, 0.3)})`,
                transformOrigin: "right bottom",
              }}
            >
              {t < t20 ? (
                <>
                  « C'est Mme Morel, du 2ᵉ&nbsp;! Ouvre-moi&nbsp;! »
                </>
              ) : (
                <>
                  « Je te jure, je ne suis <span style={{color: MARQUE.alerte}}>pas mordue</span>&nbsp;! »
                </>
              )}
            </div>
          )}
        </AbsoluteFill>
      );
    },
  },
  {
    // 21-24 · le vote
    debut: A.debut(21),
    nom: "vote",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <Svg opacity={0.3}>
          <Entree />
        </Svg>
        <EcranChoix
          question={"Elle jure qu'elle n'est pas mordue. Tu ouvres ?"}
          a={{mot: "Ouvrir", detail: "elle entre, vous êtes deux"}}
          b={{mot: "Laisser", detail: "la porte reste fermée"}}
          t={t}
          tA={A.mot(22, "Ouvrir,") - A.debut(21)}
          tB={A.mot(23, "Laisser…") - A.debut(21)}
          episodeSuivant={2}
        />
        <Svg>
          <g transform="translate(540,1660) scale(0.62)">
            <BusteToi expression="mefiant" ouverture={clignement(t, 3)} />
          </g>
        </Svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <ZoneRougeE01Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(21)) return <BadgeEpisode serie="Zone rouge" episode={1} />;
  const vivres = jaugeA(T, "Vivres", MARQUE.argent, [
    [0, "?"],
    [A.mot(15, "pâtes."), "1 jour", 0.15],
  ]);
  const infection = jaugeA(T, "Infection", MARQUE.alerte, [
    [0, "0 %", 0],
    [A.mot(20, "mordue"), "? %", 0.3],
  ]);
  const groupe = jaugeA(T, "Groupe", MARQUE.choixB, [[0, "1"]]);
  return (
    <>
      <BadgeEpisode serie="Zone rouge" episode={1} />
      <Jauges jauges={[vivres, infection, groupe]} />
    </>
  );
};

export const ZoneRougeE01: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: AUBE.cielHaut, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_ZR_E01} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe). */
export const ZoneRougeE01Couverture: React.FC = () => (
  <AbsoluteFill style={{background: AUBE.cielHaut}}>
    <Svg>
      <Rue612 T={0.4} voisin={470} foule={1} humeur="renifle" expression="panique" regard={[0, 0.6]} />
    </Svg>
    <TitreCouverture serie="Zone rouge" episode={1} titre="6 h 12" y={150} />
  </AbsoluteFill>
);

