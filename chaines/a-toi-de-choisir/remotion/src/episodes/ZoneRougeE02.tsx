// « Zone rouge » · épisode 2 — « Pas de chat ». Script : episodes/2026-11-15-2-zone-rouge-e02/script.md
// Vote reçu : OUVRIR. Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc
// de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-15-2-zone-rouge-e02/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {AUBE, MARQUE, PERSO, POLICE} from "../lib/theme";
import {Bouteille} from "../decors/Kit";
import {CielAube, ImmeublesFond, Rue} from "../decors/Ville";
import {COUPE, Evier, hautEtage, ImmeubleCoupe, PlacardPlein} from "../decors/Immeuble";
import {BusteToi, TeteToi} from "../persos/Toi";
import {TeteZombie, Zombie} from "../persos/Zombie";
import {Morel} from "../persos/Morel";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {entree, jaugeA, Pilule, Tampon, Zoom} from "./commun";

export const DOSSIER_ZR_E02 = "2026-11-15-2-zone-rouge-e02";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_ZR_E02 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_ZR_E02 / 30;
export const T_COUVERTURE_ZR_E02 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;

const Svg: React.FC<{children: React.ReactNode; fond?: string; opacity?: number}> = ({children, fond, opacity = 1}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, opacity}}>
    {children}
  </svg>
);

/** Ta porte grande ouverte sur le palier éclairé, vue de chez toi : `dans` = qui se tient sur le palier. */
const Palier: React.FC<{dans?: React.ReactNode; panneau?: boolean}> = ({dans, panneau = true}) => (
  <g>
    <rect width={1080} height={1920} fill={AUBE.murInt} />
    {Array.from({length: 10}).map((_, i) => (
      <rect key={i} x={i * 112} y={0} width={56} height={1460} fill={AUBE.murIntOmbre} opacity={0.25} />
    ))}
    {/* le palier, plus clair (minuterie allumée) */}
    <rect x={180} y={330} width={720} height={1130} fill="#A99C86" />
    <rect x={180} y={330} width={720} height={1130} fill="#FFE2A8" opacity={0.18} />
    {panneau && (
      <g>
        <rect x={250} y={530} width={130} height={56} rx={8} fill="#E9E2CF" stroke={C} strokeWidth={4} />
        <text x={315} y={570} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={30} fill="#5C3926">
          4ᵉ
        </text>
      </g>
    )}
    <rect x={180} y={1200} width={720} height={260} fill={AUBE.carrelage} />
    {dans}
    {/* chambranle + battant ouvert */}
    <rect x={170} y={320} width={740} height={1150} fill="none" stroke={C} strokeWidth={TRAIT_C + 14} />
    <rect x={170} y={320} width={740} height={1150} fill="none" stroke={AUBE.porteOmbre} strokeWidth={14} />
    <path d="M 170,330 L 40,270 L 40,1530 L 170,1460 Z" fill={AUBE.porte} stroke={C} strokeWidth={TRAIT_C} strokeLinejoin="round" />
    <path d="M 120,860 q -40,20 -70,0" fill="none" stroke="#9AA0AE" strokeWidth={8} strokeDasharray="10 6" />
    <rect x={0} y={1460} width={1080} height={460} fill={AUBE.carrelage} />
    <rect x={0} y={1452} width={1080} height={16} fill={AUBE.porteOmbre} />
  </g>
);
const TRAIT_C = 5;

/** Petite clé dorée (étiquette d'étage). */
const Cle: React.FC<{x: number; y: number; s?: number; angle?: number}> = ({x, y, s = 1, angle = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
    <circle r={22} fill="#C9B26A" stroke={C} strokeWidth={5} />
    <circle r={8} fill={AUBE.murInt} stroke={C} strokeWidth={3} />
    <rect x={18} y={-7} width={62} height={14} rx={3} fill="#C9B26A" stroke={C} strokeWidth={4} />
    <rect x={56} y={4} width={9} height={16} fill="#C9B26A" stroke={C} strokeWidth={3} />
    <rect x={70} y={4} width={9} height={12} fill="#C9B26A" stroke={C} strokeWidth={3} />
  </g>
);

/** « SNIF » qui monte à travers le plancher. */
const Snif: React.FC<{t: number; t0: number; x: number; y: number; angle?: number}> = ({t, t0, x, y, angle = -8}) =>
  t < t0 || t > t0 + 1.4 ? null : (
    <text
      x={x}
      y={y - 40 * prog(t, t0, t0 + 1.4, ease.lineaire)}
      transform={`rotate(${angle},${x},${y})`}
      textAnchor="middle"
      fontFamily={POLICE}
      fontWeight={900}
      fontSize={84 * pop(t, t0, 0.25)}
      fill={ZOMBIE_SNIF}
      stroke={MARQUE.encre}
      strokeWidth={12}
      paintOrder="stroke"
      opacity={1 - prog(t, t0 + 1, t0 + 1.4)}
    >
      SNIF
    </text>
  );
const ZOMBIE_SNIF = "#B9D49A";

/** Bulle de dialogue (HTML) en haut du cadre, sous le HUD. */
const Bulle: React.FC<{t: number; t0: number; children: React.ReactNode; left?: number; width?: number; top?: number}> = ({
  t,
  t0,
  children,
  left = 300,
  width = 700,
  top = 470,
}) =>
  t < t0 ? null : (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width,
        padding: "22px 28px",
        borderRadius: 30,
        background: MARQUE.papier,
        border: `5px solid ${MARQUE.encre}`,
        fontFamily: POLICE,
        fontSize: 48,
        fontWeight: 800,
        color: MARQUE.encre,
        lineHeight: 1.15,
        textAlign: "center",
        transform: `scale(${0.7 + 0.3 * pop(t, t0, 0.3)})`,
      }}
    >
      {children}
    </div>
  );

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0-1 · « Tu ouvres. Et sa main sort de sa poche… Pas une morsure. Un trousseau de 40 clés. »
    debut: 0,
    nom: "accroche",
    rendu: ({t, T}) => {
      const tMain = A.mot(0, "main") - A.debut(0);
      const tMorsure = A.mot(1, "morsure.") - A.debut(0);
      const tCles = A.mot(1, "trousseau") - A.debut(0);
      const t40 = A.mot(1, "40") - A.debut(0);
      const sortie = t >= tCles;
      // zoom lent sur la poche, puis on recule pour voir le trousseau
      const s = sortie ? entre(t, tCles, tCles + 0.4, 1.7, 1.15) : entre(t, 0, tCles, 1.0, 1.7, ease.lineaire);
      const cy = sortie ? 820 : entre(t, 0, tCles, 900, 1150);
      const cx = sortie ? 700 : entre(t, 0, tCles, 540, 700);
      return (
        <>
          <Svg fond={AUBE.murInt}>
            <Zoom s={s} cx={cx} cy={cy}>
              <Palier
                dans={
                  <g transform={`translate(540,${830 + ondule(T, 6, 0.9)})`}>
                    <Morel
                      souffle={Math.abs(Math.sin(T * 5))}
                      main={sortie ? "cles" : "poche"}
                      balance={sortie ? ondule(T, 14, 0.7) : 0}
                      ouverture={clignement(T, 2.4)}
                      regard={[0.6, 0.4]}
                    />
                  </g>
                }
              />
              {!sortie && t >= tMain && (
                <circle cx={540 + 165} cy={830 + 475} r={95} fill="none" stroke={MARQUE.alerte} strokeWidth={9} strokeDasharray="20 12" opacity={prog(t, tMain, tMain + 0.2)} />
              )}
              {!sortie && t >= tMain && (
                <g transform={`translate(${secousse(t, 3, 50).x},0)`}>
                  <path d="M 680,1240 l -20,-30 M 740,1235 l 20,-30" stroke={MARQUE.encre} strokeWidth={8} strokeLinecap="round" opacity={prog(t, tMain + 0.2, tMain + 0.4)} />
                </g>
              )}
            </Zoom>
          </Svg>
          <div style={{position: "absolute", top: 1170, width: 1080, display: "flex", justifyContent: "center"}}>
            {t >= tMorsure && !sortie && <Pilule texte="UNE MORSURE ?" t={t} t0={tMorsure - 0.2} tBarre={tMorsure + 0.25} taille={64} />}
          </div>
          {t >= t40 && (
            <div style={{position: "absolute", top: 480, left: 60, fontFamily: POLICE, transform: `rotate(-6deg) scale(${pop(t, t40, 0.35)})`, transformOrigin: "left center"}}>
              <span
                style={{
                  display: "inline-block",
                  padding: "6px 34px",
                  borderRadius: 30,
                  background: MARQUE.encre,
                  border: `6px solid ${MARQUE.choixA}`,
                  color: MARQUE.choixA,
                  fontSize: 104,
                  fontWeight: 900,
                }}
              >
                40 CLÉS
              </span>
            </div>
          )}
        </>
      );
    },
  },
  {
    // 2-3 · les doubles de tout l'immeuble… même ceux du voisin du 3ᵉ
    debut: A.debut(2),
    nom: "doubles",
    rendu: ({t, T}) => {
      const tTous = A.mot(2, "tout", 1) - A.debut(2);
      const t3 = A.debut(3) - A.debut(2);
      const tGrogne = A.mot(3, "grogne") - A.debut(2);
      return (
        <Svg fond={AUBE.cielHaut}>
          <Zoom s={entree(t) * entre(t, t3, t3 + 0.6, 1, 1.12)} cx={540} cy={entre(t, t3, t3 + 0.6, 960, hautEtage(3) + 105)}>
            <ImmeubleCoupe
              surligne={t >= t3 ? 3 : undefined}
              surligneK={prog(t, t3, t3 + 0.3)}
              contenu={{
                2: (
                  <g transform="translate(330,120) scale(0.34)">
                    <Morel souffle={Math.abs(Math.sin(T * 4))} main="cles" balance={ondule(T, 12, 0.8)} ouverture={clignement(T, 2.8)} />
                  </g>
                ),
                4: (
                  <g transform="translate(520,120) scale(0.3)">
                    <BusteToi expression={t >= t3 ? "inquiet" : "malin"} regard={[-0.6, 0.4]} ouverture={clignement(T, 3)} />
                  </g>
                ),
              }}
            />
            {[0, 1, 2, 3, 4].map((n) => {
              const t0 = tTous + n * 0.12;
              return t >= t0 ? (
                <g key={n} transform={`translate(${COUPE.x0 + 70},${hautEtage(n) + 70 - 24 * (1 - prog(t, t0, t0 + 0.25, ease.rebond))})`} opacity={prog(t, t0, t0 + 0.15)}>
                  <Cle x={0} y={0} s={1.1} angle={-20} />
                </g>
              ) : null;
            })}
            {t >= tGrogne && (
              <g transform={`translate(${COUPE.x0 + 360},${hautEtage(3) + 100}) scale(${0.42 * pop(t, tGrogne, 0.3)})`}>
                <circle r={150} fill={MARQUE.papier} stroke={C} strokeWidth={10} />
                <g transform="translate(0,10) scale(0.8)">
                  <TeteZombie variante="jogging" humeur="affame" bouche={0.6 + 0.4 * Math.abs(Math.sin(T * 8))} />
                </g>
              </g>
            )}
          </Zoom>
        </Svg>
      );
    },
  },
  {
    // 4 · « Chez lui, il y a un placard plein. Des packs d'eau, des conserves. »
    debut: A.debut(4),
    nom: "placard",
    rendu: ({t}) => {
      const tPlein = A.mot(4, "plein.") - A.debut(4);
      return (
        <>
          <Svg fond="#2A2433">
            <rect x={0} y={0} width={1080} height={1920} fill="#3A3346" />
            <g transform={`translate(540,${960}) scale(${entree(t) * 1.25})`}>
              <PlacardPlein k={prog(t, tPlein - 0.2, tPlein + 0.4)} lueur={prog(t, tPlein - 0.2, tPlein + 0.4)} />
            </g>
          </Svg>
          <Bulle t={t} t0={0.05} left={170} width={740} top={455}>
            « Chez lui, un placard <span style={{color: MARQUE.alerte}}>plein</span>. »
          </Bulle>
        </>
      );
    },
  },
  {
    // 5-8 · l'eau : 6 litres par personne pour 3 jours ; à deux, 12 litres, 8 bouteilles
    debut: A.debut(5),
    nom: "carte-eau",
    rendu: ({t}) => {
      const t6 = A.debut(6) - A.debut(5);
      const t7 = A.debut(7) - A.debut(5);
      const tHuit = A.mot(7, "Huit") - A.debut(5);
      const deux = t >= t7;
      if (t < t6)
        return (
          <AbsoluteFill style={{background: MARQUE.encre}}>
            <Svg>
              <g transform={`translate(540,880) scale(${2.4 * entree(t)})`}>
                <Bouteille />
              </g>
            </Svg>
            <div style={{position: "absolute", top: 1180, width: 1080, display: "flex", justifyContent: "center"}}>
              <Pilule texte="LE VRAI PROBLÈME" t={t} t0={0.15} couleur={MARQUE.alerte} taille={66} />
            </div>
          </AbsoluteFill>
        );
      const t8 = A.debut(8) - A.debut(5);
      if (t >= t8)
        return (
          <>
            <CarteChiffre
              t={1}
              chapitre="1 · L'eau"
              grand="À deux : 12 litres"
              fort="12 litres"
              detail="soit 8 bouteilles de 1,5 litre (calcul : 6 L × 2)."
              source="guide « Tous responsables » (SGDSN, 2025) · selectra.info, rci.fm"
              illustration={
                <g opacity={0.25}>
                  {Array.from({length: 8}).map((_, i) => (
                    <g key={i} transform={`translate(${75 + i * 64},200)`}>
                      <Bouteille s={0.62} />
                    </g>
                  ))}
                </g>
              }
            />
            <Tampon texte="TOI : 0 BOUTEILLE" t={t} t0={A.mot(8, "aucune.") - A.debut(5)} x={540} y={710} angle={-8} taille={78} />
          </>
        );
      const n = deux ? 8 : 4;
      const t0b = deux ? tHuit : t6 + 0.4;
      return (
        <CarteChiffre
          t={deux ? t - t7 : t - t6}
          chapitre="1 · L'eau"
          grand={deux ? "À deux : 12 litres" : "6 litres par personne"}
          fort={deux ? "12 litres" : "6 litres"}
          detail={deux ? "soit 8 bouteilles de 1,5 litre (calcul : 6 L × 2)." : "pour tenir 3 jours chez soi : le kit conseillé par l'État."}
          source="guide « Tous responsables » (SGDSN, 2025) · selectra.info, rci.fm"
          illustration={
            <g>
              {Array.from({length: n}).map((_, i) => {
                const ti = t0b + (deux && i < 4 ? -10 : (i % 4) * 0.1);
                const k = prog(t, ti, ti + 0.25, ease.rebond);
                return (
                  <g key={i} opacity={Math.min(1, k * 2)} transform={`translate(${75 + i * (deux ? 64 : 128) + (deux ? 0 : 0)},${200 - 30 * (1 - k)})`}>
                    <Bouteille s={deux ? 0.62 : 0.95} />
                  </g>
                );
              })}
            </g>
          }
        />
      );
    },
  },
  {
    // 8-10 · « Tu as le robinet. Tu l'ouvres. Il tousse. Une goutte. Et puis plus rien. Il vous reste une demi-journée. »
    debut: A.mot(8, 5),
    nom: "robinet",
    rendu: ({t, T}) => {
      const D = A.mot(8, 5);
      const tOuvre = A.mot(9, "l'ouvres.") - D;
      const tTousse = A.mot(9, "tousse.") - D;
      const tGoutte = A.mot(9, "goutte.") - D;
      const tRien = A.mot(10, "rien.") - D;
      const tousse = t >= tTousse && t < tTousse + 0.6 ? 1 - (t - tTousse) / 0.6 : 0;
      const yGoutte = entre(t, tGoutte, tGoutte + 0.7, 0, 520, ease.entree);
      return (
        <>
          <Svg fond="#DCE3E6">
            <Zoom s={entree(t) * entre(t, tRien, tRien + 1.2, 1, 1.08)} cx={540} cy={820}>
              <g transform="translate(600,820)">
                <Evier ouvert={prog(t, tOuvre, tOuvre + 0.3)} tousse={tousse} />
                {t >= tGoutte && t < tGoutte + 0.75 && <path d={`M -160,${-140 + yGoutte} q -16,26 0,34 q 16,-8 0,-34 Z`} fill="#8FD0F2" stroke={C} strokeWidth={4} />}
                {t >= tTousse && t < tTousse + 0.7 && (
                  <text x={-260} y={-260} fontFamily={POLICE} fontWeight={900} fontSize={70 * pop(t, tTousse, 0.2)} fill={MARQUE.papier} stroke={MARQUE.encre} strokeWidth={10} paintOrder="stroke">
                    KOF KOF
                  </text>
                )}
              </g>
              <g transform={`translate(${200 + secousse(T, tousse * 3, 40).x},1240) scale(0.62)`}>
                <BusteToi expression={t < tTousse ? "neutre" : t < tRien ? "inquiet" : "sidere"} regard={[0.7, -0.6]} ouverture={clignement(T, 2.9)} />
              </g>
            </Zoom>
          </Svg>
          <Tampon texte="EAU COUPÉE" t={t} t0={tRien} x={600} y={560} angle={-8} taille={84} />
        </>
      );
    },
  },
  {
    // 11 · « Le troisième, c'est juste en dessous. »
    debut: A.debut(11),
    nom: "juste-dessous",
    rendu: ({t, T}) => (
      <Svg fond={AUBE.cielHaut}>
        <Zoom s={entre(t, 0, 0.8, 1.05, 1.5)} cx={540} cy={hautEtage(3)}>
          <ImmeubleCoupe
            surligne={3}
            surligneK={0.5 + 0.5 * Math.abs(Math.sin(T * 4))}
            noir={{3: 1}}
            contenu={{
              4: (
                <g transform="translate(420,120) scale(0.3)">
                  <BusteToi expression="inquiet" regard={[0, 1]} ouverture={clignement(T, 3)} />
                </g>
              ),
            }}
          />
          <path d={`M 560,${hautEtage(4) + 175} L 560,${hautEtage(3) + 90}`} stroke={MARQUE.alerte} strokeWidth={12} strokeLinecap="round" opacity={prog(t, 0.3, 0.6)} />
          <path d={`M 535,${hautEtage(3) + 65} L 560,${hautEtage(3) + 95} L 585,${hautEtage(3) + 65}`} fill="none" stroke={MARQUE.alerte} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={prog(t, 0.3, 0.6)} />
        </Zoom>
      </Svg>
    ),
  },
  {
    // 12-13 · « Tu colles l'oreille au plancher. Et sous tes pieds, quelque chose renifle. »
    debut: A.debut(12),
    nom: "plancher",
    rendu: ({t, T}) => {
      const t13 = A.debut(13) - A.debut(12);
      const tRen = A.mot(13, "renifle.") - A.debut(12);
      const sniffs = [tRen, tRen + 0.55, tRen + 1.1];
      const yParquet = 1080;
      return (
        <Svg fond={AUBE.murInt}>
          {/* ta pièce */}
          {Array.from({length: 10}).map((_, i) => (
            <rect key={i} x={i * 112} y={0} width={56} height={yParquet} fill={AUBE.murIntOmbre} opacity={0.22} />
          ))}
          {/* toi allongé, l'oreille contre le parquet */}
          <g transform={`translate(${540 + secousse(T, t >= tRen ? 2 : 0, 30).x},${yParquet - 120}) rotate(-90) scale(0.8)`}>
            <TeteToi expression={t < t13 ? "mefiant" : t < tRen ? "inquiet" : "panique"} regard={[0, 1]} ouverture={clignement(T, 3.3)} />
          </g>
          <g transform={`translate(540,${yParquet - 40})`}>
            <path d="M 0,0 C -80,-30 -200,-40 -330,-10" stroke={C} strokeWidth={66} strokeLinecap="round" fill="none" />
            <path d="M 0,0 C -80,-30 -200,-40 -330,-10" stroke={PERSO.blouson} strokeWidth={56} strokeLinecap="round" fill="none" />
          </g>
          {/* parquet en coupe */}
          <rect x={0} y={yParquet} width={1080} height={46} fill="#8A6A4A" stroke={C} strokeWidth={6} />
          {Array.from({length: 9}).map((_, i) => (
            <line key={i} x1={i * 130 + 40} x2={i * 130 + 40} y1={yParquet} y2={yParquet + 46} stroke={C} strokeWidth={4} />
          ))}
          {/* le 3ᵉ, dans le noir */}
          <rect x={0} y={yParquet + 46} width={1080} height={1920 - yParquet - 46} fill="#0B0B12" />
          <text x={60} y={yParquet + 110} fontFamily={POLICE} fontWeight={900} fontSize={34} fill={MARQUE.gris} opacity={0.8}>
            3ᵉ
          </text>
          {t >= t13 && (
            <g opacity={prog(t, t13, t13 + 0.6)}>
              {/* deux petits yeux dans le noir, qui clignent */}
              <g transform={`translate(${700 + ondule(T, 20, 1.6)},1250)`}>
                <ellipse cx={-26} cy={0} rx={14} ry={10 * clignement(T, 1.7)} fill="#E8E2A0" />
                <ellipse cx={26} cy={4} rx={10} ry={8 * clignement(T, 1.7)} fill="#E8E2A0" />
              </g>
            </g>
          )}
          {sniffs.map((s, i) => (
            <Snif key={i} t={t} t0={s} x={[620, 820, 420][i]} y={[1230, 1300, 1300][i]} angle={[-8, 6, -4][i]} />
          ))}
        </Svg>
      );
    },
  },
  {
    // 14 · « Sauf que le voisin du troisième est dehors, dans la rue. Alors qui est chez lui ? »
    debut: A.debut(14),
    nom: "qui",
    rendu: ({t, T}) => {
      const tAlors = A.mot(14, "Alors") - A.debut(14);
      const tQui = A.mot(14, "qui", 0) - A.debut(14);
      if (t < tAlors)
        return (
          <>
            <Svg fond={AUBE.cielHaut}>
              <Zoom s={entree(t)} cx={540} cy={1000}>
                <CielAube h={1100} t={T} />
                <ImmeublesFond ySol={1050} />
                <Rue y={1040} />
                <g transform={`translate(${entre(t, 0, tAlors, 380, 640, ease.lineaire)},1140) scale(0.5)`}>
                  <Zombie variante="jogging" humeur="perdu" marche={T * 0.8} bouche={0.6 + 0.4 * Math.abs(Math.sin(T * 3))} />
                </g>
              </Zoom>
            </Svg>
            <div style={{position: "absolute", top: 480, width: 1080, display: "flex", justifyContent: "center"}}>
              <Pilule texte="LE VOISIN DU 3ᵉ : DEHORS" t={t} t0={A.mot(14, "dehors,") - A.debut(14)} taille={58} />
            </div>
          </>
        );
      return (
        <AbsoluteFill style={{background: "#0B0B12", fontFamily: POLICE}}>
          <Svg>
            {/* la porte du 3ᵉ, fermée, un filet de lumière dessous */}
            <g transform={`translate(0,0) scale(1)`}>
              <rect x={300} y={480} width={480} height={880} fill="#3A2A22" stroke="#000" strokeWidth={10} />
              <rect x={346} y={530} width={388} height={330} fill="none" stroke="#2A1C16" strokeWidth={10} />
              <rect x={346} y={910} width={388} height={400} fill="none" stroke="#2A1C16" strokeWidth={10} />
              <rect x={470} y={600} width={140} height={60} rx={8} fill="#C9B26A" stroke="#000" strokeWidth={5} />
              <text x={540} y={644} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={34} fill="#3A2A22">
                3ᵉ
              </text>
              <rect x={680} y={940} width={44} height={70} rx={10} fill="#C9B26A" stroke="#000" strokeWidth={5} />
              <circle cx={702} cy={965} r={9} fill="#000" />
              <rect x={310} y={1356} width={460} height={8} fill="#8FD0F2" opacity={0.15 + 0.15 * Math.abs(Math.sin(T * 2))} />
            </g>
          </Svg>
          <div
            style={{
              position: "absolute",
              top: 640,
              width: 1080,
              textAlign: "center",
              fontSize: 380,
              fontWeight: 900,
              color: MARQUE.alerte,
              WebkitTextStroke: `16px ${MARQUE.encre}`,
              paintOrder: "stroke fill",
              transform: `scale(${pop(t, tQui, 0.35)}) rotate(${ondule(T, 4, 1.2)}deg)`,
              opacity: t >= tQui ? 1 : 0,
            }}
          >
            ?
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    // 15-18 · la clé, la manche, le pansement, « C'est le chat. »… elle n'a pas de chat
    debut: A.debut(15),
    nom: "poignet",
    rendu: ({t, T}) => {
      const tManche = A.mot(15, "manche") - A.debut(15);
      const t15 = A.debut(16) - A.debut(15);
      const t16 = A.debut(17) - A.debut(15);
      const t17 = A.debut(18) - A.debut(15);
      const tChat = A.mot(18, "chat.") - A.debut(15);
      const pansement = t >= tManche;
      const morel = (
        <g transform={`translate(540,${830 + ondule(T, 5, 1.1)})`}>
          <Morel
            souffle={Math.abs(Math.sin(T * 3))}
            main="cles"
            pansement={pansement}
            balance={ondule(T, 8, 0.9)}
            ouverture={clignement(T, 2.6)}
            regard={t >= t16 ? [-0.7, 0.5] : [0, 0.2]}
            bouche={t >= t16 ? "gene" : "souffle"}
            sueur={t >= t16}
          />
        </g>
      );
      if (t >= t17)
        // le carton « pas de chat » : la fiche de Mme Morel
        return (
          <AbsoluteFill style={{background: MARQUE.encre, fontFamily: POLICE}}>
            <Svg>
              <g transform={`translate(540,860) scale(${0.9 * entree(t - t17)})`}>
                {/* silhouette de chat */}
                <g fill="#3B3550" stroke={MARQUE.papier} strokeWidth={8} strokeLinejoin="round">
                  <path d="M -120,180 C -150,60 -110,-30 -60,-60 L -90,-170 L -20,-100 L 40,-100 L 100,-170 L 80,-60 C 140,-20 150,80 120,180 Z" />
                  <path d="M 120,160 C 210,150 230,60 190,20" fill="none" strokeWidth={22} stroke="#3B3550" />
                  <path d="M 120,160 C 210,150 230,60 190,20" fill="none" strokeWidth={8} />
                </g>
                <line x1={-230} y1={-230} x2={230} y2={250} stroke={MARQUE.alerte} strokeWidth={30} strokeLinecap="round" opacity={prog(t, tChat, tChat + 0.2)} />
                <line x1={230} y1={-230} x2={-230} y2={250} stroke={MARQUE.alerte} strokeWidth={30} strokeLinecap="round" opacity={prog(t, tChat + 0.1, tChat + 0.3)} />
              </g>
            </Svg>
            <div style={{position: "absolute", top: 470, width: 1080, textAlign: "center", fontSize: 32, fontWeight: 800, letterSpacing: 6, color: MARQUE.gris}}>
              MME MOREL · 2ᵉ ÉTAGE
            </div>
            <div style={{position: "absolute", top: 1180, width: 1080, display: "flex", justifyContent: "center"}}>
              <Pilule texte="ANIMAUX : AUCUN" t={t} t0={tChat - 0.1} couleur={MARQUE.alerte} taille={66} />
            </div>
          </AbsoluteFill>
        );
      // zoom progressif sur le poignet (pansement vers x 808, y 1003)
      const z = t < t15 ? entre(t, 0, tManche + 0.6, 1.0, 1.25) : entre(t, t15, t15 + 0.5, 1.25, 2.3);
      return (
        <>
          <Svg fond={AUBE.murInt}>
            <Zoom s={z} cx={t < t15 ? 640 : 800} cy={t < t15 ? 960 : 1000}>
              <Palier dans={morel} />
              {t >= t15 && (
                <ellipse cx={808} cy={1003} rx={58} ry={46} fill="none" stroke={MARQUE.alerte} strokeWidth={6} strokeDasharray="14 8" opacity={prog(t, t15 + 0.3, t15 + 0.5)} />
              )}
            </Zoom>
          </Svg>
          {t >= t16 && (
            <Bulle t={t} t0={t16} left={260} width={560} top={1170}>
              « C'est le <span style={{color: MARQUE.choixA}}>chat</span>. »
            </Bulle>
          )}
        </>
      );
    },
  },
  {
    // 19-22 · le vote
    debut: A.debut(19),
    nom: "vote",
    rendu: ({t, T}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <Svg opacity={0.1}>
          <ImmeubleCoupe />
        </Svg>
        <EcranChoix
          question={"Quelqu'un doit descendre au 3ᵉ. Toi, ou elle ?"}
          a={{mot: "Descendre", detail: "tu y vas toi-même"}}
          b={{mot: "Envoyer", detail: "Mme Morel y va, avec les clés"}}
          t={t}
          tA={A.mot(20, "Descendre,") - A.debut(19)}
          tB={A.mot(21, "Envoyer,") - A.debut(19)}
          episodeSuivant={3}
        />
        <Svg>
          <g transform="translate(300,1730) scale(0.55)">
            <BusteToi expression="mefiant" regard={[0.8, -0.2]} ouverture={clignement(T, 3)} />
          </g>
          <g transform="translate(800,1710) scale(0.5)">
            <Morel main="cles" pansement balance={ondule(T, 8, 0.9)} bouche="gene" regard={[-0.7, 0]} ouverture={clignement(T, 2.5)} sueur={false} />
          </g>
        </Svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <ZoneRougeE02Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(19)) return <BadgeEpisode serie="Zone rouge" episode={2} />;
  const vivres = jaugeA(T, "Vivres", MARQUE.argent, [
    [0, "1 jour"],
    [A.mot(10, "demi-journée."), "½ jour", 0.15],
  ]);
  const infection = jaugeA(T, "Infection", MARQUE.alerte, [
    [0, "? %", 0.3],
    [A.mot(1, "morsure."), "0 %", 0],
    [A.mot(18, "chat."), "50 %", 0.5],
  ]);
  const groupe = jaugeA(T, "Groupe", MARQUE.choixB, [
    [0, "1"],
    [A.mot(0, "ouvres.") + 0.2, "2"],
  ]);
  return (
    <>
      <BadgeEpisode serie="Zone rouge" episode={2} />
      <Jauges jauges={[vivres, infection, groupe]} />
    </>
  );
};

export const ZoneRougeE02: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: AUBE.murInt, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_ZR_E02} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : Mme Morel, le trousseau levé, le pansement au poignet. */
export const ZoneRougeE02Couverture: React.FC = () => (
  <AbsoluteFill style={{background: AUBE.murInt}}>
    <Svg>
      <Zoom s={1.15} cx={600} cy={1000}>
        <Palier
          panneau={false}
          dans={
            <g transform="translate(540,830)">
              <Morel main="cles" pansement balance={-8} bouche="gene" regard={[-0.7, 0.5]} />
            </g>
          }
        />
        <ellipse cx={808} cy={1003} rx={62} ry={50} fill="none" stroke={MARQUE.alerte} strokeWidth={8} strokeDasharray="16 9" />
      </Zoom>
    </Svg>
    <TitreCouverture serie="Zone rouge" episode={2} titre="Pas de chat" y={150} />
  </AbsoluteFill>
);
