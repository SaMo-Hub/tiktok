// « Zone rouge » · épisode 3 — « Biscotte ». Script : episodes/2026-11-19-2-zone-rouge-e03/script.md
// Vote reçu : DESCENDRE. Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc
// de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-19-2-zone-rouge-e03/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {AUBE, MARQUE, PERSO, POLICE} from "../lib/theme";
import {Bouteille, Conserve, Radio, SacDos} from "../decors/Kit";
import {COUPE, hautEtage, ImmeubleCoupe, PlacardPlein} from "../decors/Immeuble";
import {BusteToi, TeteToi} from "../persos/Toi";
import {Zombie} from "../persos/Zombie";
import {Morel} from "../persos/Morel";
import {Carlin, Gamelle} from "../persos/Carlin";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {entree, jaugeA, Pilule, Tampon, Zoom} from "./commun";

export const DOSSIER_ZR_E03 = "2026-11-19-2-zone-rouge-e03";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_ZR_E03 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_ZR_E03 / 30;
export const T_COUVERTURE_ZR_E03 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;
const NOIR = "#0B0B12";
const OEIL_NOIR = "#E8E2A0";
const SNIF_VERT = "#B9D49A";

const Svg: React.FC<{children: React.ReactNode; fond?: string; opacity?: number}> = ({children, fond, opacity = 1}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, opacity}}>
    {children}
  </svg>
);

/** Petite clé dorée. */
export const Cle: React.FC<{x: number; y: number; s?: number; angle?: number}> = ({x, y, s = 1, angle = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
    <circle r={22} fill="#C9B26A" stroke={C} strokeWidth={5} />
    <circle r={8} fill={AUBE.murInt} stroke={C} strokeWidth={3} />
    <rect x={18} y={-7} width={62} height={14} rx={3} fill="#C9B26A" stroke={C} strokeWidth={4} />
    <rect x={56} y={4} width={9} height={16} fill="#C9B26A" stroke={C} strokeWidth={3} />
    <rect x={70} y={4} width={9} height={12} fill="#C9B26A" stroke={C} strokeWidth={3} />
  </g>
);

/** Onomatopée qui monte et s'efface (SNIF, OUAF, BLAM…). */
export const Onomato: React.FC<{t: number; t0: number; x: number; y: number; texte: string; angle?: number; taille?: number; couleur?: string; duree?: number}> = ({
  t,
  t0,
  x,
  y,
  texte,
  angle = -8,
  taille = 84,
  couleur = SNIF_VERT,
  duree = 1.4,
}) =>
  t < t0 || t > t0 + duree ? null : (
    <text
      x={x}
      y={y - 40 * prog(t, t0, t0 + duree, ease.lineaire)}
      transform={`rotate(${angle},${x},${y})`}
      textAnchor="middle"
      fontFamily={POLICE}
      fontWeight={900}
      fontSize={taille * pop(t, t0, 0.25)}
      fill={couleur}
      stroke={MARQUE.encre}
      strokeWidth={12}
      paintOrder="stroke"
      opacity={1 - prog(t, t0 + duree - 0.4, t0 + duree)}
    >
      {texte}
    </text>
  );

/** Haut de page : une pilule centrée à `top`. */
export const PiluleHaut: React.FC<{texte: string; t: number; t0: number; top?: number; couleur?: string; taille?: number; tBarre?: number}> = ({top = 480, ...p}) => (
  <div style={{position: "absolute", top, width: 1080, display: "flex", justifyContent: "center"}}>
    <Pilule {...p} />
  </div>
);

/** L'appartement du 3ᵉ, éclairé par la porte restée ouverte : mur, plinthe, parquet. */
export const Chez3: React.FC<{sombre?: number}> = ({sombre = 0.35}) => (
  <g>
    <rect width={1080} height={1920} fill={AUBE.murInt} />
    {Array.from({length: 10}).map((_, i) => (
      <rect key={i} x={i * 112} y={0} width={56} height={1240} fill={AUBE.murIntOmbre} opacity={0.22} />
    ))}
    <rect x={0} y={1240} width={1080} height={680} fill="#8A6A4A" />
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={i * 130} x2={i * 130 - 80} y1={1240} y2={1920} stroke="#6B4E36" strokeWidth={6} />
    ))}
    <rect x={0} y={1222} width={1080} height={22} fill={AUBE.porteOmbre} />
    {/* la lumière du palier, en biais */}
    <path d="M 0,0 L 1080,0 L 1080,1920 L 0,1920 Z" fill={NOIR} opacity={sombre} />
    <path d="M 0,700 L 620,1240 L 1080,1920 L 0,1920 Z" fill="#FFE2A8" opacity={0.16} />
  </g>
);

/** La porte du 3ᵉ, vue du palier : `ouvert` 0..1 la rabat vers la gauche sur le noir. */
const Porte3: React.FC<{ouvert?: number; T: number}> = ({ouvert = 0, T}) => {
  const w = 480 * (1 - 0.82 * ouvert);
  return (
    <g>
      <rect width={1080} height={1920} fill="#5E5547" />
      <rect x={0} y={1380} width={1080} height={540} fill={AUBE.carrelage} />
      <rect x={290} y={470} width={500} height={900} fill={C} />
      <rect x={300} y={480} width={480} height={880} fill={NOIR} />
      {/* battant en perspective, charnière à gauche */}
      <path d={`M 300,480 L ${300 + w},${480 + 40 * ouvert} L ${300 + w},${1360 - 40 * ouvert} L 300,1360 Z`} fill="#3A2A22" stroke="#000" strokeWidth={8} strokeLinejoin="round" />
      {ouvert < 0.5 && (
        <g opacity={1 - ouvert * 2}>
          <rect x={470} y={600} width={140} height={60} rx={8} fill="#C9B26A" stroke="#000" strokeWidth={5} />
          <text x={540} y={644} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={34} fill="#3A2A22">
            3ᵉ
          </text>
          <rect x={680} y={940} width={44} height={70} rx={10} fill="#C9B26A" stroke="#000" strokeWidth={5} />
          <Cle x={702} y={975} s={0.9} angle={90 * Math.min(1, ouvert * 4 + 0.0)} />
        </g>
      )}
      <rect x={300} y={1356} width={480} height={8} fill="#8FD0F2" opacity={0.15 + 0.15 * Math.abs(Math.sin(T * 2))} />
    </g>
  );
};

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Tu descends. Seul, avec la clé du troisième. »
    debut: 0,
    nom: "descente",
    rendu: ({t, T}) => {
      const tSeul = A.mot(0, "Seul,");
      const tCle = A.mot(0, "clé");
      const fin = A.debut(1);
      const xEsc = COUPE.x0 + COUPE.w - 75;
      const y = entre(t, 0.1, fin - 0.2, hautEtage(4) + 96, hautEtage(3) + 96, ease.douce);
      return (
        <>
          <Svg fond={AUBE.cielHaut}>
            <Zoom s={1.5} cx={790} cy={hautEtage(3) + 20}>
              <ImmeubleCoupe
                noir={{3: 1}}
                contenu={{
                  4: (
                    <g transform="translate(330,118) scale(0.3)">
                      <Morel souffle={Math.abs(Math.sin(T * 4))} main="cles" pansement balance={ondule(T, 10, 0.8)} ouverture={clignement(T, 2.8)} regard={[0.8, 0.3]} />
                    </g>
                  ),
                }}
              />
              <g transform={`translate(${xEsc + secousse(T, 1.5, 20).x},${y}) scale(0.22)`}>
                <BusteToi expression={t < tSeul ? "decide" : "inquiet"} regard={[-0.4, 0.8]} ouverture={clignement(T, 3)} />
              </g>
              {t >= tCle && <Cle x={xEsc - 70} y={y + 40} s={0.55 * pop(t, tCle, 0.3)} angle={-30 + ondule(T, 10, 0.4)} />}
            </Zoom>
          </Svg>
          <PiluleHaut texte="SEUL · AU 3ᵉ" t={t} t0={tSeul} taille={70} top={1180} />
        </>
      );
    },
  },
  {
    // 1 · « La porte s'ouvre sur le noir. »
    debut: A.debut(1),
    nom: "porte",
    rendu: ({t, T}) => {
      const tOuvre = A.mot(1, "s'ouvre") - A.debut(1);
      return (
        <Svg>
          <Zoom s={entree(t) * entre(t, 0, 1.8, 1, 1.12)} cx={540} cy={900}>
            <Porte3 ouvert={prog(t, tOuvre, tOuvre + 0.9, ease.sortie)} T={T} />
          </Zoom>
        </Svg>
      );
    },
  },
  {
    // 2 · « Et ce qui reniflait fonce sur toi. »
    debut: A.debut(2),
    nom: "fonce",
    rendu: ({t, T}) => {
      const tRen = A.mot(2, "reniflait") - A.debut(2);
      const tFonce = A.mot(2, "fonce") - A.debut(2);
      const s = t < tFonce ? 0.5 : entre(t, tFonce, tFonce + 1.0, 0.5, 3.4, ease.entree);
      const sec = secousse(T, t >= tFonce ? 10 : 0, 40);
      return (
        <Svg fond={NOIR}>
          <g transform={`translate(${540 + sec.x},${860 + sec.y}) scale(${s})`}>
            <ellipse cx={-34} cy={0} rx={20} ry={18 * clignement(T, 1.7)} fill={OEIL_NOIR} />
            <ellipse cx={34} cy={4} rx={15} ry={13 * clignement(T, 1.7)} fill={OEIL_NOIR} />
          </g>
          <Onomato t={t} t0={tRen} x={250} y={840} texte="SNIF" />
          <Onomato t={t} t0={tRen + 0.5} x={830} y={720} texte="SNIF" angle={8} />
          <Onomato t={t} t0={tFonce + 0.2} x={560} y={570} texte="SNIF SNIF" angle={-4} taille={96} />
          <g transform={`translate(${230 + sec.x * 0.4},1200) scale(0.55)`}>
            <BusteToi expression={t < tFonce ? "inquiet" : "panique"} regard={[0.7, -0.4]} ouverture={1} />
          </g>
        </Svg>
      );
    },
  },
  {
    // 3 · « Deux petits yeux. Quatre petites pattes. » : la lumière du palier le révèle par morceaux
    debut: A.debut(3),
    nom: "spot",
    rendu: ({t, T}) => {
      const tPattes = A.mot(3, "Quatre") - A.debut(3);
      const k = prog(t, tPattes - 0.1, tPattes + 0.35);
      const cy = entre(t, tPattes - 0.1, tPattes + 0.35, 840, 1330);
      const r = entre(t, 0, 0.3, 120, 230);
      return (
        <Svg fond={NOIR}>
          <defs>
            <mask id="spotZR3">
              <rect width={1080} height={1920} fill="white" />
              <ellipse cx={540} cy={cy} rx={r * (1 + 0.35 * k)} ry={r * (1 - 0.25 * k)} fill="black" />
            </mask>
          </defs>
          <Chez3 sombre={0.5} />
          <g transform={`translate(540,${860}) scale(1.4)`}>
            <Carlin regard={[0, 0.4]} ouverture={clignement(T, 1.7)} oreilles={0.6} queue={ondule(T, 10, 0.4)} />
          </g>
          <rect width={1080} height={1920} fill={NOIR} mask="url(#spotZR3)" />
        </Svg>
      );
    },
  },
  {
    // 4 · « C'est un carlin. En pull. Il s'appelle Biscotte, c'est écrit sur sa gamelle. »
    debut: A.debut(4),
    nom: "carlin",
    rendu: ({t, T}) => {
      const tPull = A.mot(4, "pull.") - A.debut(4);
      const tBisc = A.mot(4, "Biscotte,") - A.debut(4);
      const z = t < tBisc ? entree(t) : entre(t, tBisc, tBisc + 0.5, 1, 1.9);
      return (
        <>
          <Svg>
            <Zoom s={z} cx={t < tBisc ? 540 : 800} cy={t < tBisc ? 960 : 1250}>
              <Chez3 />
              <g transform={`translate(400,${860 + ondule(T, 4, 0.5)}) scale(1.4)`}>
                <Carlin langue={0.8} regard={[0.3, -0.2]} ouverture={clignement(T, 2.2)} queue={ondule(T, 22, 0.3)} />
              </g>
              <g transform="translate(800,1290)">
                <Gamelle />
              </g>
            </Zoom>
          </Svg>
          <PiluleHaut texte={t < tPull ? "UN CARLIN" : "UN CARLIN · EN PULL"} t={t} t0={0.25} taille={76} couleur={MARQUE.choixA} />
        </>
      );
    },
  },
  {
    // 5 · « Il n'a rien d'un zombie. Il a juste faim. Comme toi. »
    debut: A.debut(5),
    nom: "faim",
    rendu: ({t, T}) => {
      const tZombie = A.mot(5, "zombie.") - A.debut(5);
      const tFaim = A.mot(5, "faim.") - A.debut(5);
      const tToi = A.mot(5, "Comme") - A.debut(5);
      if (t < tFaim - 0.35)
        return (
          <>
            <Svg fond={AUBE.murInt}>
              <Chez3 sombre={0.2} />
              <g transform={`translate(540,${900}) scale(${2.1 * entree(t)})`}>
                <Carlin regard={[0, 0]} ouverture={clignement(T, 2)} oreilles={0.3} />
              </g>
            </Svg>
            <PiluleHaut texte="ZOMBIE ?" t={t} t0={0.1} tBarre={tZombie + 0.15} taille={80} />
          </>
        );
      const grou = (x: number, y: number, t0: number) => <Onomato t={t} t0={t0} x={x} y={y} texte="GROUUU" taille={64} couleur={MARQUE.choixA} duree={1.6} />;
      return (
        <Svg>
          <Chez3 sombre={0.2} />
          <g transform={`translate(300,${900}) scale(0.8)`}>
            <BusteToi expression={t < tToi ? "neutre" : "malin"} regard={[0.7, 0.6]} ouverture={clignement(T, 3)} />
          </g>
          <g transform={`translate(790,${1000}) scale(1.15)`}>
            <Carlin regard={[-0.8, -0.4]} langue={1} ouverture={clignement(T, 2.4)} queue={ondule(T, 18, 0.4)} />
          </g>
          {grou(790, 1240, tFaim - 0.3)}
          {grou(300, 1290, tToi + 0.1)}
        </Svg>
      );
    },
  },
  {
    // 6-7 · « Le placard est là. Plein. Des packs d'eau, des conserves. Et tout au fond, une radio à manivelle. »
    debut: A.debut(6),
    nom: "placard",
    rendu: ({t, T}) => {
      const tPlein = A.mot(6, "Plein.") - A.debut(6);
      const tRadio = A.mot(7, "radio") - A.debut(6);
      const zoomR = entre(t, tRadio, tRadio + 0.6, 1, 1.35);
      return (
        <>
          <Svg fond="#2A2433">
            <rect width={1080} height={1920} fill="#3A3346" />
            <Zoom s={zoomR} cx={540} cy={1230}>
              <g transform={`translate(540,960) scale(${entree(t) * 1.25})`}>
                <PlacardPlein k={prog(t, tPlein - 0.3, tPlein + 0.3)} lueur={prog(t, tPlein - 0.3, tPlein + 0.3)} />
              </g>
              {t >= tRadio && (
                <g transform={`translate(540,1240) scale(${0.95 * pop(t, tRadio, 0.35)})`}>
                  <circle r={190} fill="#FFE9A8" opacity={0.25 + 0.1 * Math.abs(Math.sin(T * 3))} />
                  <Radio />
                </g>
              )}
            </Zoom>
          </Svg>
          {t < tRadio ? (
            <PiluleHaut texte="PLEIN" t={t} t0={tPlein} taille={80} couleur={MARQUE.argent} />
          ) : (
            <PiluleHaut texte="+ UNE RADIO" t={t} t0={tRadio} taille={70} couleur={MARQUE.choixA} />
          )}
        </>
      );
    },
  },
  {
    // 8 · « Tu remplis ton sac. Vous avez de quoi tenir 5 jours. »
    debut: A.debut(8),
    nom: "sac",
    rendu: ({t, T}) => {
      const t5 = A.mot(8, 9) - A.debut(8);
      const objets = [0, 1, 2, 3, 4, 5];
      return (
        <>
          <Svg fond="#3A3346">
            <g transform={`translate(540,1060) scale(${2.1 * entree(t)})`}>
              <SacDos />
            </g>
            {objets.map((i) => {
              const t0 = 0.15 + i * 0.22;
              const k = prog(t, t0, t0 + 0.45, ease.entree);
              if (t < t0 || k >= 1) return null;
              const gauche = i % 2 === 0;
              const x = entre(t, t0, t0 + 0.45, gauche ? 120 : 960, 540, ease.sortie);
              const y = 700 - 260 * Math.sin(Math.PI * k) + 120 * k;
              return (
                <g key={i} transform={`translate(${x},${y}) rotate(${(gauche ? -1 : 1) * 200 * k})`}>
                  {i % 3 === 2 ? <Conserve s={0.9} /> : <Bouteille s={0.85} />}
                </g>
              );
            })}
            <g transform={`translate(${880 + ondule(T, 3, 1)},1180) scale(0.7)`}>
              <Carlin regard={[-0.8, -0.6]} langue={0.6} queue={ondule(T, 22, 0.3)} ouverture={clignement(T, 2.1)} />
            </g>
          </Svg>
          <Tampon texte="5 JOURS" t={t} t0={t5} x={540} y={560} angle={-8} taille={110} couleur={MARQUE.argentFonce} />
        </>
      );
    },
  },
  {
    // 9 · « Et cette radio, c'est le vrai trésor. »
    debut: A.debut(9),
    nom: "tresor",
    rendu: ({t, T}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <Svg>
          <g transform={`translate(540,880) rotate(${T * 12})`} opacity={0.5 * prog(t, 0.1, 0.5)}>
            {Array.from({length: 12}).map((_, i) => (
              <path key={i} d="M -40,-80 L 40,-80 L 120,-760 L -120,-760 Z" fill={MARQUE.choixA} opacity={0.35} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <g transform={`translate(540,880) scale(${2.8 * pop(t, 0, 0.45)}) rotate(${ondule(T, 3, 1.4)})`}>
            <Radio />
          </g>
        </Svg>
        <PiluleHaut texte="LE VRAI TRÉSOR" t={t} t0={A.mot(9, "trésor.") - A.debut(9) - 0.2} top={1170} couleur={MARQUE.choixA} taille={70} />
      </AbsoluteFill>
    ),
  },
  {
    // 10-11 · le fait : pendant une alerte, l'État parle à la radio (ici, France Info) ; un poste à piles ou à manivelle
    debut: A.debut(10),
    nom: "carte-radio",
    rendu: ({t}) => {
      const tSur = A.mot(10, "Sur") - A.debut(10);
      const t11 = A.debut(11) - A.debut(10);
      const tPiles = A.mot(11, "piles") - A.debut(10);
      const tMani = A.mot(11, "manivelle.") - A.debut(10);
      const source = "décret n° 2005-1269 · préfecture de la Nièvre · SGDSN";
      const ondes = (k: number) => (
        <g>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${400 + i * 44},${110 - i * 30} q ${40 + i * 16},${70 + i * 30} 0,${140 + i * 60}`} fill="none" stroke={MARQUE.alerte} strokeWidth={10} strokeLinecap="round" opacity={k * (0.4 + 0.2 * i)} />
          ))}
        </g>
      );
      if (t < t11)
        return (
          <CarteChiffre
            t={t}
            chapitre="1 · La radio"
            grand="En alerte, l'État parle à la radio"
            fort="à la radio"
            detail={t >= tSur ? "sur ici (ex-France Bleu) et sur France Info." : undefined}
            source={source}
            illustration={
              <g>
                <g transform="translate(260,200) scale(1.2)">
                  <Radio />
                </g>
                {ondes(prog(t, 0.6, 1.2))}
              </g>
            }
          />
        );
      return (
        <CarteChiffre
          t={t - t11}
          chapitre="1 · La radio"
          grand="Plus de courant ? Un poste à piles"
          fort="à piles"
          detail={t >= tMani ? "… ou à manivelle. Il marche sans prise ni réseau." : undefined}
          source={source}
          illustration={
            <g>
              <g transform="translate(200,200) scale(1.1)">
                <Radio />
              </g>
              {/* deux piles */}
              {[0, 1].map((i) => (
                <g key={i} transform={`translate(${410 + i * 90},${200 - 30 * (1 - prog(t, tPiles - 0.1 + i * 0.12, tPiles + 0.25 + i * 0.12, ease.rebond))})`} opacity={prog(t, tPiles - 0.1 + i * 0.12, tPiles + 0.1 + i * 0.12)}>
                  <rect x={-30} y={-80} width={60} height={160} rx={10} fill="#2F2F3A" stroke={C} strokeWidth={6} />
                  <rect x={-30} y={-80} width={60} height={56} rx={10} fill={MARQUE.choixA} stroke={C} strokeWidth={6} />
                  <rect x={-12} y={-96} width={24} height={16} rx={4} fill="#B9BEC9" stroke={C} strokeWidth={4} />
                </g>
              ))}
            </g>
          }
        />
      );
    },
  },
  {
    // 12-13 · « Tu tournes la manivelle. Une voix grésille. Personnes griffées : fièvre en 24 heures. Isolez-les. »
    debut: A.debut(12),
    nom: "message",
    rendu: ({t, T}) => {
      const D = A.debut(12);
      const tTourne = A.mot(12, "tournes") - D;
      const tGres = A.mot(12, "grésille.") - D;
      const t13 = A.debut(13) - D;
      const lignes: [string, number][] = [
        ["PERSONNES GRIFFÉES :", A.mot(13, "Personnes") - D],
        ["FIÈVRE EN 24 H.", A.mot(13, "fièvre") - D],
        ["ISOLEZ-LES.", A.mot(13, "Isolez-les.") - D],
      ];
      const tourne = t >= tTourne ? (t - tTourne) * 9 : 0;
      const gres = t >= tGres ? 1 : 0;
      return (
        <>
          <Svg fond="#2A2433">
            <rect width={1080} height={1920} fill="#2A2433" />
            <ellipse cx={600} cy={1160} rx={520} ry={360} fill="#FFE2A8" opacity={0.08} />
            <g transform={`translate(${270 + secousse(T, gres * 1.5, 30).x},1050) scale(0.72)`}>
              <BusteToi expression={t < tGres ? "mefiant" : t < t13 + 1.6 ? "inquiet" : "choque"} regard={[0.8, 0.3]} ouverture={clignement(T, 3.1)} />
            </g>
            <g transform={`translate(${700 + secousse(T, gres * 3, 50).x},1110) scale(1.6)`}>
              <Radio />
              {/* la manivelle qui tourne */}
              <g transform={`translate(115,30) rotate(${(tourne * 180) / Math.PI})`}>
                <line x1={0} y1={0} x2={0} y2={-46} stroke={C} strokeWidth={9} strokeLinecap="round" />
                <circle cx={0} cy={-46} r={10} fill={KIT_RADIO_FONCE} stroke={C} strokeWidth={4} />
              </g>
            </g>
            {t >= tGres &&
              [0, 1, 2].map((i) => (
                <path
                  key={i}
                  d={`M ${870 + i * 40},${990 - i * 30} q ${40 + i * 16},${70 + i * 30} 0,${140 + i * 60}`}
                  fill="none"
                  stroke={MARQUE.papier}
                  strokeWidth={9}
                  strokeLinecap="round"
                  opacity={0.3 + 0.5 * Math.abs(Math.sin(T * 9 + i))}
                />
              ))}
            <Onomato t={t} t0={tGres - 0.1} x={760} y={830} texte="KRRZZT" taille={76} couleur={MARQUE.papier} duree={1.2} />
          </Svg>
          {t >= t13 - 0.1 && (
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 90,
                width: 900,
                padding: "26px 30px",
                borderRadius: 22,
                background: "#1E2B1E",
                border: `6px solid ${MARQUE.encre}`,
                boxShadow: "0 0 0 4px #4F6B4F inset",
                fontFamily: POLICE,
                color: "#9BF29B",
                textAlign: "center",
                transform: `translateX(${secousse(T, 3, 60).x}px) scale(${0.85 + 0.15 * pop(t, t13 - 0.1, 0.3)})`,
              }}
            >
              <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 5, color: "#6FB46F", marginBottom: 8}}>• MESSAGE EN BOUCLE •</div>
              {lignes.map(([txt, t0], i) => (
                <div
                  key={i}
                  style={{
                    fontSize: i === 1 ? 82 : 58,
                    fontWeight: 900,
                    lineHeight: 1.12,
                    color: i === 1 ? MARQUE.choixA : "#9BF29B",
                    opacity: t < t0 ? 0 : 0.75 + 0.25 * Math.abs(Math.sin(T * 23 + i)),
                  }}
                >
                  {txt}
                </div>
              ))}
            </div>
          )}
        </>
      );
    },
  },
  {
    // 14 · « Griffées. Comme le poignet de Madame Morel. Qui t'attend chez toi. »
    debut: A.debut(14),
    nom: "morel",
    rendu: ({t, T}) => {
      const tPoignet = A.mot(14, "poignet") - A.debut(14);
      const tQui = A.mot(14, "Qui") - A.debut(14);
      if (t < tQui - 0.1) {
        const z = entre(t, 0, tPoignet + 0.4, 1.3, 2.1);
        return (
          <>
            <Svg fond={AUBE.murInt}>
              <Zoom s={z} cx={760} cy={960}>
                <rect width={1080} height={1920} fill={AUBE.murInt} />
                {Array.from({length: 10}).map((_, i) => (
                  <rect key={i} x={i * 112} y={0} width={56} height={1920} fill={AUBE.murIntOmbre} opacity={0.22} />
                ))}
                <g transform={`translate(540,${830 + ondule(T, 5, 1.1)})`}>
                  <Morel souffle={Math.abs(Math.sin(T * 3))} main="cles" pansement balance={ondule(T, 8, 0.9)} ouverture={clignement(T, 2.6)} regard={[0.5, 0.3]} bouche="souffle" sueur />
                </g>
                <ellipse cx={808} cy={1003} rx={58} ry={46} fill="none" stroke={MARQUE.alerte} strokeWidth={6} strokeDasharray="14 8" opacity={prog(t, tPoignet, tPoignet + 0.2)} />
              </Zoom>
            </Svg>
            <Tampon texte="GRIFFÉE" t={t} t0={0.05} x={540} y={560} angle={-8} taille={100} />
          </>
        );
      }
      return (
        <>
          <Svg fond={AUBE.cielHaut}>
            <Zoom s={1.55} cx={540} cy={hautEtage(3) + 10}>
              <ImmeubleCoupe
                surligne={4}
                surligneK={0.5 + 0.5 * Math.abs(Math.sin(T * 4))}
                contenu={{
                  4: (
                    <g transform="translate(330,118) scale(0.3)">
                      <Morel souffle={Math.abs(Math.sin(T * 4))} main="cles" pansement balance={ondule(T, 10, 0.8)} ouverture={clignement(T, 2.8)} regard={[0, 0.6]} bouche="gene" />
                    </g>
                  ),
                  3: (
                    <g>
                      <g transform="translate(380,118) scale(0.3)">
                        <BusteToi expression="inquiet" regard={[0, -1]} ouverture={clignement(T, 3)} />
                      </g>
                      <g transform="translate(520,148) scale(0.18)">
                        <Carlin regard={[-0.4, -1]} oreilles={0.5} ouverture={clignement(T, 2.3)} />
                      </g>
                    </g>
                  ),
                }}
              />
            </Zoom>
          </Svg>
          <Tampon texte="CHEZ TOI" t={t} t0={A.mot(14, "chez") - A.debut(14)} x={540} y={1250} angle={-6} taille={96} />
        </>
      );
    },
  },
  {
    // 15 · « Biscotte aboie. Une fois. Très fort. »
    debut: A.debut(15),
    nom: "ouaf",
    rendu: ({t, T}) => {
      const tAboie = A.mot(15, "aboie.") - A.debut(15);
      const tFort = A.mot(15, "fort.") - A.debut(15);
      const ouaf = t >= tAboie && t < tAboie + 0.7 ? 1 - prog(t, tAboie + 0.35, tAboie + 0.7) : 0;
      const sec = secousse(T, ouaf * 12, 45);
      const s = t < tFort ? 1.7 : entre(t, tFort, tFort + 0.3, 1.7, 2.1, ease.rebond);
      return (
        <Svg>
          <g transform={`translate(${sec.x},${sec.y})`}>
            <Chez3 sombre={0.25} />
            <g transform={`translate(540,${860}) scale(${s * entree(t)})`}>
              <Carlin aboie={ouaf} oreilles={1} regard={[0, -0.3]} ouverture={1} queue={ondule(T, 8, 0.5)} />
            </g>
            {t >= tAboie && t < tAboie + 0.8 &&
              [0, 1, 2].map((i) => (
                <circle key={i} cx={540} cy={920} r={180 + 160 * prog(t, tAboie + i * 0.12, tAboie + 0.7 + i * 0.12)} fill="none" stroke={MARQUE.papier} strokeWidth={10} opacity={0.6 * (1 - prog(t, tAboie + i * 0.12, tAboie + 0.7 + i * 0.12))} />
              ))}
          </g>
          {t >= tAboie && (
            <text
              x={540}
              y={600}
              textAnchor="middle"
              fontFamily={POLICE}
              fontWeight={900}
              fontSize={t < tFort ? 150 * pop(t, tAboie, 0.25) : 150 + 60 * prog(t, tFort, tFort + 0.3, ease.rebond)}
              fill={MARQUE.choixA}
              stroke={MARQUE.encre}
              strokeWidth={16}
              paintOrder="stroke"
              transform={`rotate(-6,540,600)`}
            >
              OUAF !
            </text>
          )}
          <g transform={`translate(${180 + sec.x * 0.4},1260) scale(0.45)`}>
            <TeteToi expression={t < tAboie ? "neutre" : "panique"} regard={[0.8, -0.3]} ouverture={1} />
          </g>
        </Svg>
      );
    },
  },
  {
    // 16-17 · « En bas, la porte de l'immeuble claque. Des pas montent l'escalier. Et un snif. »
    debut: A.debut(16),
    nom: "escalier",
    rendu: ({t, T}) => {
      const D = A.debut(16);
      const tClaque = A.mot(16, "claque.") - D;
      const t17 = A.debut(17) - D;
      const tSnif = A.mot(17, "snif.") - D;
      const fin = A.debut(18) - D;
      const xEsc = COUPE.x0 + COUPE.w - 75;
      const y = entre(t, t17 - 0.2, fin + 0.2, hautEtage(0) + 40, hautEtage(2) + 40, ease.lineaire);
      const sec = secousse(T, t >= tClaque && t < tClaque + 0.4 ? 8 : 0, 50);
      return (
        <>
          <Svg fond={AUBE.cielHaut}>
            <g transform={`translate(${sec.x},${sec.y})`}>
              <Zoom s={entree(t)} cx={540} cy={1000}>
                <ImmeubleCoupe
                  surligne={3}
                  surligneK={0.6}
                  contenu={{
                    4: (
                      <g transform="translate(330,118) scale(0.3)">
                        <Morel main="cles" pansement balance={ondule(T, 10, 0.8)} ouverture={clignement(T, 2.8)} regard={[0, 0.6]} bouche="souffle" souffle={Math.abs(Math.sin(T * 4))} />
                      </g>
                    ),
                    3: (
                      <g>
                        <g transform="translate(380,118) scale(0.3)">
                          <BusteToi expression={t < tClaque ? "inquiet" : "panique"} regard={[1, 0.6]} ouverture={clignement(T, 3)} />
                        </g>
                        <g transform="translate(520,148) scale(0.18)">
                          <Carlin oreilles={1} regard={[1, 0.5]} ouverture={1} />
                        </g>
                      </g>
                    ),
                  }}
                />
                {t >= t17 - 0.2 && (
                  <g transform={`translate(${xEsc},${y}) scale(0.2)`}>
                    <Zombie variante="jogging" humeur="renifle" marche={T * 1.2} bouche={0.5 + 0.4 * Math.abs(Math.sin(T * 3))} />
                  </g>
                )}
                {t >= tClaque && t < tClaque + 1.3 && (
                  <text x={xEsc - 40} y={hautEtage(0) + 120} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={90 * pop(t, tClaque, 0.2)} fill={MARQUE.alerte} stroke={MARQUE.encre} strokeWidth={12} paintOrder="stroke" transform={`rotate(-10,${xEsc - 40},${hautEtage(0) + 120})`}>
                    BLAM
                  </text>
                )}
                <Onomato t={t} t0={tSnif} x={xEsc - 160} y={y + 40} texte="SNIF" taille={70} />
              </Zoom>
            </g>
          </Svg>
          {t >= t17 && <PiluleHaut texte="ÇA MONTE" t={t} t0={t17} taille={64} couleur={MARQUE.alerte} top={1250} />}
        </>
      );
    },
  },
  {
    // 18 · « C'est le voisin du troisième. Il revient de son jogging, comme tous les matins. »
    debut: A.debut(18),
    nom: "jogging",
    rendu: ({t, T}) => {
      const tJog = A.mot(18, "jogging,") - A.debut(18);
      const tMatins = A.mot(18, "comme") - A.debut(18);
      return (
        <>
          <Svg fond="#5E5547">
            <rect width={1080} height={1920} fill="#5E5547" />
            {/* rampe et marches de l'escalier, vues de profil */}
            {Array.from({length: 9}).map((_, i) => (
              <rect key={i} x={-60 + i * 140} y={1480 - i * 70} width={260} height={500} fill={i % 2 ? "#776B5A" : "#6E6252"} stroke={C} strokeWidth={5} />
            ))}
            <path d="M -40,1180 L 1120,600" stroke="#3A2A22" strokeWidth={22} strokeLinecap="round" />
            <path d="M -40,1180 L 1120,600" stroke="#6B4733" strokeWidth={12} strokeLinecap="round" />
            <g transform={`translate(${entre(t, 0, 5, 420, 600, ease.lineaire)},${entre(t, 0, 5, 760, 680, ease.lineaire)}) scale(0.82)`}>
              <Zombie variante="jogging" humeur={t < tJog ? "renifle" : "perdu"} marche={T * 0.9} penche={-4} bouche={0.5 + 0.4 * Math.abs(Math.sin(T * 3))} />
              {/* bandeau de sport */}
              <path d="M -124,-90 C -60,-120 60,-120 124,-90 L 124,-60 C 60,-90 -60,-90 -124,-60 Z" fill={MARQUE.choixB} stroke={C} strokeWidth={5} transform="rotate(-8)" />
            </g>
          </Svg>
          <PiluleHaut texte={t < tMatins ? "RETOUR DE JOGGING" : "COMME TOUS LES MATINS"} t={t} t0={t < tMatins ? tJog - 0.2 : tMatins} taille={58} couleur={MARQUE.choixB} />
        </>
      );
    },
  },
  {
    // 19 · « Il rentre chez lui. » : vu de l'intérieur du 3ᵉ, la poignée s'abaisse
    debut: A.debut(19),
    nom: "chez-lui",
    rendu: ({t, T}) => {
      const tChez = A.mot(19, "chez") - A.debut(19);
      const poignee = prog(t, tChez, tChez + 0.3, ease.sortie);
      return (
        <>
          <Svg fond={NOIR}>
            <rect width={1080} height={1920} fill="#1A1622" />
            <rect x={250} y={420} width={580} height={1000} fill="#2A1C16" stroke="#000" strokeWidth={10} />
            <rect x={300} y={480} width={480} height={360} fill="none" stroke="#1C120E" strokeWidth={10} />
            <rect x={300} y={890} width={480} height={460} fill="none" stroke="#1C120E" strokeWidth={10} />
            {/* filet de lumière sous la porte, avec l'ombre de deux pieds */}
            <rect x={260} y={1414} width={560} height={12} fill="#FFE2A8" opacity={0.7} />
            <rect x={430} y={1414} width={70} height={12} fill="#000" opacity={0.9 * prog(t, 0, 0.4)} />
            <rect x={560} y={1414} width={70} height={12} fill="#000" opacity={0.9 * prog(t, 0, 0.4)} />
            {/* poignée */}
            <g transform={`translate(740,930) rotate(${35 * poignee})`}>
              <circle r={20} fill="#C9B26A" stroke="#000" strokeWidth={5} />
              <rect x={-70} y={-12} width={74} height={24} rx={10} fill="#C9B26A" stroke="#000" strokeWidth={5} />
            </g>
            <g transform="translate(200,1130) scale(0.5)">
              <TeteToi expression="panique" regard={[1, -0.4]} ouverture={clignement(T, 3)} />
            </g>
            <g transform="translate(900,1080) scale(0.6)">
              <Carlin oreilles={1} regard={[-1, -0.6]} ouverture={1} />
            </g>
          </Svg>
          <Tampon texte="IL RENTRE CHEZ LUI" t={t} t0={tChez - 0.15} x={540} y={560} angle={-6} taille={68} />
        </>
      );
    },
  },
  {
    // 20-23 · le vote
    debut: A.debut(20),
    nom: "vote",
    rendu: ({t, T}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <Svg opacity={0.1}>
          <ImmeubleCoupe />
        </Svg>
        <EcranChoix
          question={"Il rentre chez lui. Tu as 10 secondes."}
          a={{mot: "Monter", detail: "tu cours au 4ᵉ… il suit ton odeur"}}
          b={{mot: "Cacher", detail: "tu restes dans le noir, chez lui"}}
          t={t}
          tA={A.mot(21, "Monter,") - A.debut(20)}
          tB={A.mot(22, "Cacher,") - A.debut(20)}
          episodeSuivant={4}
        />
        <Svg>
          <g transform="translate(330,1720) scale(0.55)">
            <BusteToi expression="inquiet" regard={[0.8, -0.2]} ouverture={clignement(T, 3)} />
          </g>
          <g transform="translate(760,1720) scale(0.7)">
            <Carlin regard={[-0.8, -0.3]} langue={0.7} ouverture={clignement(T, 2.4)} queue={ondule(T, 18, 0.4)} />
          </g>
        </Svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <ZoneRougeE03Couverture />,
  },
];
const KIT_RADIO_FONCE = "#B97A1E";

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(20)) return <BadgeEpisode serie="Zone rouge" episode={3} />;
  const vivres = jaugeA(T, "Vivres", MARQUE.argent, [
    [0, "½ jour", 0.15],
    [A.mot(8, 9), "5 jours", 0.85],
  ]);
  const infection = jaugeA(T, "Infection", MARQUE.alerte, [
    [0, "50 %", 0.5],
    [A.mot(13, 5), "75 %", 0.75],
  ]);
  const groupe = jaugeA(T, "Groupe", MARQUE.choixB, [
    [0, "2"],
    [A.mot(4, "carlin."), "3"],
  ]);
  return (
    <>
      <BadgeEpisode serie="Zone rouge" episode={3} />
      <Jauges jauges={[vivres, infection, groupe]} />
    </>
  );
};

export const ZoneRougeE03: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: AUBE.murInt, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_ZR_E03} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : Biscotte dans le rai de lumière de la porte du 3ᵉ, Toi derrière, sidéré. */
export const ZoneRougeE03Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NOIR}}>
    <Svg>
      <Chez3 sombre={0.6} />
      <path d="M 300,0 L 780,0 L 1080,1920 L 0,1920 Z" fill="#FFE2A8" opacity={0.18} />
      <g transform="translate(260,1150) scale(0.7)">
        <BusteToi expression="sidere" regard={[0.6, 0.6]} />
      </g>
      <g transform="translate(620,1000) scale(1.55)">
        <Carlin regard={[0, 0]} langue={0.9} oreilles={0.4} />
      </g>
      <text x={860} y={760} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={96} fill={SNIF_VERT} stroke={MARQUE.encre} strokeWidth={14} paintOrder="stroke" transform="rotate(10,860,760)">
        SNIF
      </text>
    </Svg>
    <TitreCouverture serie="Zone rouge" episode={3} titre="Biscotte" y={150} />
  </AbsoluteFill>
);
