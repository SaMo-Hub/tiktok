// « Zone rouge » · épisode 4 — « Dix centimètres ». Script : episodes/2026-11-20-2-zone-rouge-e04/script.md
// Vote reçu : CACHER. Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc
// de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-20-2-zone-rouge-e04/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {AUBE, MARQUE, PERSO, POLICE, ZOMBIE} from "../lib/theme";
import {Radio} from "../decors/Kit";
import {COUPE, hautEtage, ImmeubleCoupe} from "../decors/Immeuble";
import {ExpressionToi, BusteToi, TeteToi} from "../persos/Toi";
import {Zombie} from "../persos/Zombie";
import {Morel} from "../persos/Morel";
import {Carlin} from "../persos/Carlin";
import {TRAIT} from "../persos/parts";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {BulleRecue, entree, GrandTelephone, jaugeA, Tampon, Zoom} from "./commun";
import {Chez3, Cle, Onomato, PiluleHaut} from "./ZoneRougeE03";

export const DOSSIER_ZR_E04 = "2026-11-20-2-zone-rouge-e04";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_ZR_E04 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_ZR_E04 / 30;
export const T_COUVERTURE_ZR_E04 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;
const NOIR = "#0B0B12";
const LUMIERE = "#FFE2A8";
const ECRAN = "#8FD0F2";

const Svg: React.FC<{children: React.ReactNode; fond?: string; opacity?: number}> = ({children, fond, opacity = 1}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, opacity}}>
    {children}
  </svg>
);

/** Temps relatif au début d'un plan : `r(D, ligne, mot)`. */
const r = (D: number, n: number, mot: string | number, occ = 0) => A.mot(n, mot, occ) - D;

// ------------------------------------------------------------------ DÉCORS ET OBJETS DE L'ÉPISODE
/** Vue de l'intérieur du placard : la scène derrière, puis les lattes de la porte (persienne) devant. */
export const VueLattes: React.FC<{children: React.ReactNode; T: number; secousse?: number}> = ({children, T, secousse: f = 0}) => {
  const s = secousse(T, f, 45);
  return (
    <g>
      {children}
      <g transform={`translate(${s.x},${s.y})`}>
        {Array.from({length: 17}).map((_, i) => (
          <g key={i}>
            <rect x={-20} y={i * 120 - 30} width={1120} height={74} fill="#16110E" />
            <rect x={-20} y={i * 120 + 38} width={1120} height={6} fill="#3A2A22" />
          </g>
        ))}
        {/* montants de la porte */}
        <rect x={-20} y={0} width={70} height={1920} fill="#100C0A" />
        <rect x={1030} y={0} width={70} height={1920} fill="#100C0A" />
      </g>
    </g>
  );
};

/** Toi recroquevillé dans le noir du placard, des rais de lumière entre les lattes ; `ecran` 0..1 : le téléphone allumé. */
const DansPlacard: React.FC<{T: number; expression: ExpressionToi; regard?: [number, number]; carlin?: boolean; ecran?: number; s?: number}> = ({
  T,
  expression,
  regard = [0.6, 0],
  carlin = true,
  ecran = 0,
  s = 1,
}) => (
  <g>
    <rect width={1080} height={1920} fill={NOIR} />
    <g transform={`translate(540,960) scale(${s}) translate(-540,-960)`}>
      <g transform={`translate(540,${980 + ondule(T, 4, 3)}) scale(1.1)`}>
        <BusteToi expression={expression} regard={regard} ouverture={clignement(T, 3.1)} />
      </g>
      {carlin && (
        <g transform="translate(560,1330) scale(0.85)">
          <Carlin regard={[0.5, -0.6]} oreilles={0.7} ouverture={clignement(T, 2.3)} />
        </g>
      )}
      {ecran > 0 && (
        <g>
          <g transform="translate(330,1250) rotate(-12)">
            <rect x={-70} y={-130} width={140} height={260} rx={22} fill={MARQUE.encre} stroke={C} strokeWidth={TRAIT} />
            <rect x={-58} y={-116} width={116} height={232} rx={14} fill={ECRAN} opacity={0.3 + 0.7 * ecran} />
          </g>
        </g>
      )}
    </g>
    {/* l'obscurité, plus légère sur les rais de lumière */}
    <rect width={1080} height={1920} fill={NOIR} opacity={0.5} />
    {Array.from({length: 6}).map((_, i) => (
      <rect key={i} x={0} y={600 + i * 130} width={1080} height={48} fill={LUMIERE} opacity={0.13} />
    ))}
    {ecran > 0 && <ellipse cx={360} cy={1150} rx={420} ry={480} fill={ECRAN} opacity={0.22 * ecran} />}
  </g>
);

/** Le placard du 3ᵉ, vide, porte ouverte : Toi coincé dedans, Biscotte sur les genoux. Centré, ≈ 520 × 760. */
const PlacardCache: React.FC<{T: number; expression: ExpressionToi}> = ({T, expression}) => (
  <g>
    <rect x={-270} y={-380} width={540} height={760} fill="#E9DFCC" stroke={C} strokeWidth={TRAIT + 2} />
    <rect x={-250} y={-360} width={500} height={720} fill="#3E3529" />
    <rect x={-250} y={-250} width={500} height={16} fill="#B9A98E" stroke={C} strokeWidth={4} />
    <g transform={`translate(0,${40 + ondule(T, 3, 2.6)}) scale(0.62)`}>
      <BusteToi expression={expression} regard={[0.8, 0.2]} ouverture={clignement(T, 3)} inclinaison={-6} />
    </g>
    <g transform="translate(10,250) scale(0.5)">
      <Carlin regard={[0.6, -0.4]} langue={0.5} ouverture={clignement(T, 2.2)} queue={ondule(T, 14, 0.5)} />
    </g>
    {/* porte persienne ouverte */}
    <path d="M 270,-380 L 390,-340 L 390,350 L 270,380 Z" fill="#7A4E36" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    {Array.from({length: 10}).map((_, i) => (
      <line key={i} x1={280} x2={380} y1={-330 + i * 68} y2={-310 + i * 66} stroke="#4E3324" strokeWidth={8} />
    ))}
  </g>
);

/** Porte persienne fermée (vue de la pièce), `entrouvert` 0..1 ; des yeux dans la fente. Centre en haut à gauche. */
const PortePlacard: React.FC<{entrouvert?: number; yeux?: number; T: number}> = ({entrouvert = 0, yeux = 0, T}) => (
  <g>
    <rect x={0} y={0} width={380} height={860} fill="#2A201A" stroke={C} strokeWidth={TRAIT + 2} />
    {yeux > 0 && (
      <g opacity={yeux}>
        <ellipse cx={360} cy={330} rx={16} ry={20 * clignement(T, 3)} fill="#F4F1D6" />
        <ellipse cx={360} cy={330} rx={6} ry={7 * clignement(T, 3)} fill={C} />
      </g>
    )}
    <g transform={`translate(${-60 * entrouvert},0)`}>
      <rect x={0} y={0} width={380 - 40 * entrouvert} height={860} fill="#7A4E36" stroke={C} strokeWidth={TRAIT} />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={30} x2={350 - 40 * entrouvert} y1={60 + i * 62} y2={74 + i * 62} stroke="#4E3324" strokeWidth={10} />
      ))}
      <circle cx={340 - 40 * entrouvert} cy={440} r={14} fill="#C9B26A" stroke={C} strokeWidth={4} />
    </g>
  </g>
);

/** La nuque du voisin, vue de dos (capuche rabattue, bandeau de sport) ; `bras` 0..1 : il lève les bras (étirements). */
const NuqueZombie: React.FC<{bras?: number}> = ({bras = 0}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M ${s * 250},330 L ${s * (300 - 60 * bras)},${330 - 520 * bras}`} stroke={C} strokeWidth={104} strokeLinecap="round" />
        <path d={`M ${s * 250},330 L ${s * (300 - 60 * bras)},${330 - 520 * bras}`} stroke={ZOMBIE.jogging} strokeWidth={88} strokeLinecap="round" />
        {bras > 0.2 && <circle cx={s * (300 - 60 * bras)} cy={330 - 520 * bras - 40} r={42} fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT} />}
      </g>
    ))}
    <path d="M -340,760 C -350,360 -220,230 -90,205 L 90,205 C 220,230 350,360 340,760 Z" fill={ZOMBIE.jogging} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -170,190 C -190,300 -110,380 0,380 C 110,380 190,300 170,190 Z" fill={ZOMBIE.joggingOmbre} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={-52} y={100} width={104} height={110} fill={ZOMBIE.peauOmbre} stroke={C} strokeWidth={TRAIT} />
    {[-1, 1].map((s) => (
      <ellipse key={s} cx={s * 126} cy={10} rx={20} ry={30} fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT} />
    ))}
    <ellipse cx={0} cy={0} rx={130} ry={150} fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT} />
    <path d="M -122,-50 C -112,-170 112,-170 122,-50 C 80,-96 40,-70 0,-100 C -40,-70 -80,-96 -122,-50 Z" fill={ZOMBIE.cheveux} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <path d="M -130,-30 C -60,-54 60,-54 130,-30 L 130,8 C 60,-16 -60,-16 -130,8 Z" fill={MARQUE.choixB} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <path d="M 40,-12 L 70,60 L 90,52 Z M 40,-12 L 100,40 L 112,24 Z" fill={MARQUE.choixB} stroke={C} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** Frigo ouvert : `ouvert` 0..1 rabat la porte et allume l'intérieur. Repère : coin haut gauche, 380 × 820. */
const Frigo: React.FC<{ouvert?: number}> = ({ouvert = 0}) => (
  <g>
    <rect x={0} y={0} width={380} height={820} rx={24} fill="#E8ECEF" stroke={C} strokeWidth={TRAIT + 1} />
    <rect x={20} y={20} width={340} height={780} rx={14} fill="#FFF8DC" opacity={ouvert} />
    {ouvert > 0 &&
      [220, 420, 620].map((y) => <rect key={y} x={20} y={y} width={340} height={10} fill="#C9CED6" opacity={ouvert} />)}
    {ouvert > 0 && (
      <g opacity={ouvert}>
        <rect x={60} y={150} width={80} height={70} rx={8} fill="#E2667A" stroke={C} strokeWidth={4} />
        <rect x={210} y={350} width={110} height={70} rx={10} fill="#F2C14E" stroke={C} strokeWidth={4} />
        <circle cx={100} cy={580} r={36} fill="#7FBF6A" stroke={C} strokeWidth={4} />
      </g>
    )}
    {/* la porte qui pivote vers la gauche */}
    <path
      d={`M 0,0 L ${-260 * ouvert + 380 * (1 - ouvert)},${30 * ouvert} L ${-260 * ouvert + 380 * (1 - ouvert)},${820 - 30 * ouvert} L 0,820 Z`}
      fill="#D5DADF"
      stroke={C}
      strokeWidth={TRAIT}
      strokeLinejoin="round"
    />
    {ouvert > 0.4 && <ellipse cx={190} cy={420} rx={300} ry={460} fill="#FFF3C4" opacity={0.18 * ouvert} />}
  </g>
);

/** Bouteille de lait (centre). */
const Lait: React.FC<{s?: number; angle?: number}> = ({s = 1, angle = 0}) => (
  <g transform={`rotate(${angle}) scale(${s})`}>
    <path d="M -40,-60 L -26,-110 L 26,-110 L 40,-60 L 40,120 C 40,134 30,140 20,140 L -20,140 C -30,140 -40,134 -40,120 Z" fill="#F8F8F2" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={-28} y={-134} width={56} height={28} rx={6} fill={MARQUE.choixB} stroke={C} strokeWidth={5} />
    <rect x={-40} y={0} width={80} height={60} fill={MARQUE.choixB} stroke={C} strokeWidth={4} />
    <text x={0} y={42} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={30} fill={MARQUE.papier}>
      LAIT
    </text>
  </g>
);

/** Liste « routine » cochée au fil de la voix (haut de l'écran). */
const Routine: React.FC<{t: number; items: [string, number][]}> = ({t, items}) => (
  <div style={{position: "absolute", top: 470, width: 1080, display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap", fontFamily: POLICE}}>
    {items.map(([txt, t0]) =>
      t < t0 ? null : (
        <div
          key={txt}
          style={{
            padding: "12px 26px",
            borderRadius: 999,
            background: MARQUE.encre,
            border: `5px solid ${MARQUE.argent}`,
            color: MARQUE.papier,
            fontSize: 50,
            fontWeight: 900,
            transform: `scale(${0.5 + 0.5 * pop(t, t0, 0.3)})`,
          }}
        >
          {txt} <span style={{color: MARQUE.argent}}>✓</span>
        </div>
      ),
    )}
  </div>
);

/** Bulle envoyée (à droite), le texte tapé mot à mot. */
const BulleEnvoyee: React.FC<{mots: [string, number][]; t: number}> = ({mots, t}) => {
  const vus = mots.filter(([, t0]) => t >= t0);
  if (!vus.length) return null;
  return (
    <div
      style={{
        alignSelf: "flex-end",
        maxWidth: 470,
        padding: "20px 26px",
        borderRadius: "30px 30px 8px 30px",
        background: MARQUE.choixB,
        color: MARQUE.encre,
        fontSize: 44,
        fontWeight: 900,
        lineHeight: 1.15,
      }}
    >
      {vus.map(([m]) => m).join(" ")}
      {vus.length < mots.length && <span style={{opacity: Math.abs(Math.sin(t * 8))}}>|</span>}
    </div>
  );
};

/** En-tête de conversation avec une pastille de couleur et une initiale. */
const Entete: React.FC<{nom: string; sous: string; initiale: string; couleur: string}> = ({nom, sous, initiale, couleur}) => (
  <div style={{position: "absolute", top: 60, left: 0, right: 0, display: "flex", alignItems: "center", gap: 18, padding: "0 30px"}}>
    <div style={{width: 74, height: 74, borderRadius: 37, background: couleur, color: MARQUE.papier, fontSize: 36, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center"}}>
      {initiale}
    </div>
    <div>
      <div style={{fontSize: 38, fontWeight: 900, color: MARQUE.papier}}>{nom}</div>
      <div style={{fontSize: 24, fontWeight: 600, color: MARQUE.gris}}>{sous}</div>
    </div>
  </div>
);

/** Thermomètre qui monte (`k` 0..1). Centre = bulbe. */
const Thermometre: React.FC<{k: number}> = ({k}) => (
  <g>
    <rect x={-26} y={-330} width={52} height={330} rx={26} fill={MARQUE.papier} stroke={C} strokeWidth={TRAIT} />
    <rect x={-12} y={-20 - 290 * k} width={24} height={20 + 290 * k} rx={12} fill={MARQUE.alerte} />
    <circle r={50} fill={MARQUE.alerte} stroke={C} strokeWidth={TRAIT} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={26} x2={50} y1={-80 - i * 55} y2={-80 - i * 55} stroke={C} strokeWidth={5} />
    ))}
  </g>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Clic. Une clé tourne. Et toi, tu es caché dans son placard. »
    debut: 0,
    nom: "clic",
    rendu: ({t, T}) => {
      const tTourne = A.mot(0, "tourne.");
      const tEt = A.mot(0, "Et");
      if (t < tEt - 0.1) {
        const rot = prog(t, tTourne - 0.1, tTourne + 0.5, ease.sortie);
        return (
          <Svg fond={NOIR}>
            <Zoom s={entre(t, 0, 2, 1.25, 1.4)} cx={540} cy={900}>
              <rect width={1080} height={1920} fill="#1A1622" />
              <rect x={150} y={250} width={780} height={1400} fill="#2A1C16" stroke="#000" strokeWidth={10} />
              <rect x={150} y={1640} width={780} height={14} fill={LUMIERE} opacity={0.7} />
              {/* serrure + clé qui tourne, vue de l'intérieur */}
              <rect x={470} y={780} width={140} height={240} rx={18} fill="#C9B26A" stroke="#000" strokeWidth={6} />
              <g transform={`translate(540,900) rotate(${-90 * rot})`}>
                <rect x={-14} y={-60} width={28} height={120} rx={10} fill="#8E7B44" stroke="#000" strokeWidth={5} />
              </g>
            </Zoom>
            <Onomato t={t} t0={0.05} x={780} y={620} texte="CLIC" couleur={MARQUE.choixA} taille={110} />
            <Onomato t={t} t0={tTourne} x={300} y={700} texte="CLAC" couleur={MARQUE.choixA} taille={90} angle={8} />
          </Svg>
        );
      }
      return (
        <>
          <Svg>
            <DansPlacard T={T} expression={t < A.mot(0, "caché") ? "inquiet" : "panique"} s={entree(t - tEt)} />
          </Svg>
          <PiluleHaut texte="CACHÉ · DANS SON PLACARD" t={t} t0={A.mot(0, "caché")} taille={58} couleur={MARQUE.choixB} />
        </>
      );
    },
  },
  {
    // 1 · « Celui que tu viens de vider. Avec Biscotte sur les genoux. »
    debut: A.debut(1),
    nom: "placard-vide",
    rendu: ({t, T}) => {
      const D = A.debut(1);
      const tBisc = r(D, 1, "Biscotte");
      return (
        <>
          <Svg>
            <Chez3 sombre={0.45} />
            <g transform={`translate(520,${1000}) scale(${1.05 * entree(t)})`}>
              <PlacardCache T={T} expression="inquiet" />
            </g>
          </Svg>
          <PiluleHaut texte={t < tBisc ? "LE PLACARD VIDÉ" : "+ BISCOTTE"} t={t} t0={t < tBisc ? 0.1 : tBisc} taille={66} couleur={t < tBisc ? MARQUE.papier : MARQUE.choixA} />
        </>
      );
    },
  },
  {
    // 2-3 · « Le voisin entre. Il accroche ses clés. Il enlève ses baskets. Il refait exactement sa routine de vivant. »
    debut: A.debut(2),
    nom: "routine",
    rendu: ({t, T}) => {
      const D = A.debut(2);
      const tCles = r(D, 2, "accroche");
      const tBask = r(D, 2, "enlève");
      const t3 = A.debut(3) - D;
      const x = entre(t, 0, 1.6, 1000, 600, ease.sortie);
      return (
        <>
          <Svg>
            <VueLattes T={T}>
              <Chez3 sombre={0.05} />
              {/* patère avec les clés */}
              <rect x={170} y={720} width={150} height={24} rx={6} fill="#6B4733" stroke={C} strokeWidth={5} />
              {t >= tCles && <Cle x={230} y={800} s={0.9 * pop(t, tCles, 0.3)} angle={80 + ondule(T, 8, 0.8)} />}
              <g transform={`translate(${x},${700}) scale(0.8)`}>
                <Zombie variante="jogging" humeur={t < t3 ? "perdu" : "affame"} marche={t < 1.6 ? T * 1.1 : 0} penche={-4 + ondule(T, 3, 2)} bouche={0.5 + 0.3 * Math.abs(Math.sin(T * 2))} />
              </g>
              {t >= tBask && (
                <g opacity={prog(t, tBask, tBask + 0.2)}>
                  {[0, 1].map((i) => (
                    <path
                      key={i}
                      transform={`translate(${790 + i * 120},${entre(t, tBask, tBask + 0.5, 1150, 1330, ease.rebond)}) rotate(${i ? 18 : -14})`}
                      d="M -58,26 C -62,-6 -36,-26 -4,-26 C 28,-26 56,-6 62,16 L 62,26 Z"
                      fill={ZOMBIE.basket}
                      stroke={C}
                      strokeWidth={TRAIT}
                    />
                  ))}
                </g>
              )}
            </VueLattes>
          </Svg>
          <Routine
            t={t}
            items={[
              ["CLÉS", tCles + 0.3],
              ["BASKETS", tBask + 0.3],
            ]}
          />
          <Tampon texte="ROUTINE DE VIVANT" t={t} t0={r(D, 3, "routine")} x={540} y={1180} angle={-7} taille={74} couleur={MARQUE.choixB} />
        </>
      );
    },
  },
  {
    // 4 · « Il ouvre le frigo. Il boit le lait à la bouteille. »
    debut: A.debut(4),
    nom: "frigo",
    rendu: ({t, T}) => {
      const D = A.debut(4);
      const tOuvre = r(D, 4, "ouvre");
      const tBoit = r(D, 4, "boit");
      const k = prog(t, tBoit - 0.1, tBoit + 0.4);
      // main gauche du zombie (échelle 0,85) → bouche
      const bx = entre(t, tBoit - 0.1, tBoit + 0.4, 360 - 262 * 0.85, 360 + 20, ease.douce);
      const by = entre(t, tBoit - 0.1, tBoit + 0.4, 760 + 190 * 0.85, 760 + 40, ease.douce);
      return (
        <>
          <Svg>
            <Chez3 sombre={0.15} />
            <g transform="translate(620,520)">
              <Frigo ouvert={prog(t, tOuvre, tOuvre + 0.5, ease.sortie)} />
            </g>
            <g transform="translate(360,760) scale(0.85)">
              <Zombie variante="jogging" humeur="affame" penche={-14 * k} bouche={0.2 + 0.6 * k} />
            </g>
            <g transform={`translate(${bx},${by})`}>
              <Lait s={0.85} angle={entre(t, tBoit - 0.1, tBoit + 0.4, 0, -150)} />
            </g>
            <Onomato t={t} t0={tBoit + 0.35} x={620} y={560} texte="GLOU GLOU" couleur={MARQUE.papier} taille={78} duree={1.6} />
          </Svg>
          <Routine
            t={t}
            items={[
              ["FRIGO", tOuvre + 0.2],
              ["LAIT AU GOULOT", tBoit + 0.5],
            ]}
          />
        </>
      );
    },
  },
  {
    // 5-7 · « Et là, Biscotte se faufile hors du placard. Il trottine vers lui. Le voisin se penche… Et lui gratte la tête. Par habitude. »
    debut: A.debut(5),
    nom: "biscotte",
    rendu: ({t, T}) => {
      const D = A.debut(5);
      const t6 = A.debut(6) - D;
      const tPenche = r(D, 6, "penche…");
      const tGratte = r(D, 7, "gratte");
      const tHab = r(D, 7, "habitude.");
      const xc = entre(t, 0.3, t6 + 1.2, 300, 470, ease.douce);
      const penche = prog(t, tPenche - 0.2, tPenche + 0.5);
      const gratte = t >= tGratte ? ondule(T, 14, 0.35) : 0;
      return (
        <>
          <Svg>
            <Chez3 sombre={0.15} />
            <g transform="translate(-200,520)">
              <PortePlacard entrouvert={prog(t, 0.1, 0.5) * (1 - prog(t, t6, t6 + 0.4))} yeux={1} T={T} />
            </g>
            {t >= t6 - 0.3 && (
              <g transform={`translate(${entre(t, t6 - 0.3, t6 + 0.9, 1150, 720, ease.sortie) + gratte * 0.4},${760 + 70 * penche}) scale(0.9)`}>
                <Zombie variante="jogging" humeur={t < tGratte ? "renifle" : "perdu"} marche={t < t6 + 0.9 ? T * 1.1 : 0} penche={-6 - 16 * penche} bouche={0.4} />
              </g>
            )}
            <g transform={`translate(${xc + ondule(T, 6, 0.3) * (t < t6 + 1.2 ? 1 : 0)},${1010 + Math.abs(ondule(T, 10, 0.3)) * (t < t6 + 1.2 ? 1 : 0)}) scale(0.95)`}>
              <Carlin regard={[0.8, -0.5]} langue={t >= tGratte ? 1 : 0.4} oreilles={t >= tGratte ? 0 : 0.5} ouverture={t >= tGratte ? 0.45 : clignement(T, 2.2)} queue={ondule(T, t >= tGratte ? 30 : 16, 0.25)} />
            </g>
            {t >= tGratte && <Onomato t={t} t0={tGratte + 0.2} x={470} y={780} texte="GRATT GRATT" couleur={MARQUE.choixA} taille={64} duree={2} />}
          </Svg>
          <PiluleHaut texte="BISCOTTE · TRAÎTRE ?" t={t} t0={tGratte} taille={60} couleur={MARQUE.choixA} />
          <Tampon texte="PAR HABITUDE" t={t} t0={tHab - 0.1} x={600} y={1270} angle={-6} taille={80} couleur={MARQUE.choixB} />
        </>
      );
    },
  },
  {
    // 8 · « Toi, impossible d'appeler. Il entendrait tout. »
    debut: A.debut(8),
    nom: "appel",
    rendu: ({t, T}) => {
      const D = A.debut(8);
      const tImp = r(D, 8, "impossible");
      return (
        <>
          <Svg>
            <DansPlacard T={T} expression={t < tImp ? "inquiet" : "panique"} carlin={false} ecran={1} regard={[-0.6, 0.6]} s={entree(t)} />
          </Svg>
          <PiluleHaut texte="APPELER" t={t} t0={0.1} tBarre={tImp + 0.3} taille={74} />
        </>
      );
    },
  },
  {
    // 9-10 · le fait : en danger, sans pouvoir parler → SMS au 114 ; gratuit, 24 h/24 ; au départ pour les personnes sourdes
    debut: A.debut(9),
    nom: "carte-114",
    rendu: ({t}) => {
      const D = A.debut(9);
      const tSms = r(D, 9, "SMS.");
      const t10 = A.debut(10) - D;
      const tDep = r(D, 10, "départ,");
      const source = "service-public.gouv.fr · info.gouv.fr";
      const tel = (k: number) => (
        <g>
          <g transform="translate(200,185)">
            <rect x={-80} y={-165} width={160} height={330} rx={26} fill={MARQUE.encre} stroke={C} strokeWidth={TRAIT} />
            <rect x={-66} y={-150} width={132} height={300} rx={16} fill="#1C2340" />
            <text x={0} y={-50} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={62} fill={MARQUE.papier}>
              114
            </text>
            <rect x={-54} y={0} width={108} height={46} rx={14} fill={MARQUE.choixB} opacity={k} />
            <rect x={-54} y={62} width={84} height={46} rx={14} fill="#E9E6F0" opacity={k} />
          </g>
          <g transform={`translate(420,150) scale(${pop(k, 0, 0.5)})`}>
            <path d="M -110,-60 L 110,-60 C 126,-60 136,-50 136,-34 L 136,34 C 136,50 126,60 110,60 L -40,60 L -80,96 L -76,60 L -110,60 C -126,60 -136,50 -136,34 L -136,-34 C -136,-50 -126,-60 -110,-60 Z" fill={MARQUE.choixB} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
            <text x={0} y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={64} fill={MARQUE.encre}>
              SMS
            </text>
          </g>
        </g>
      );
      if (t < t10)
        return (
          <CarteChiffre
            t={t}
            chapitre="1 · Le 114"
            grand="Impossible de parler ? Un SMS au 114"
            fort="114"
            detail={t >= tSms ? "En danger, on alerte les secours par écrit." : undefined}
            source={source}
            illustration={tel(prog(t, 0.8, 1.3))}
          />
        );
      return (
        <CarteChiffre
          t={t - t10}
          chapitre="1 · Le 114"
          grand="Gratuit, jour et nuit"
          fort="jour et nuit"
          detail={t >= tDep ? "Au départ, le numéro d'urgence des personnes sourdes et malentendantes." : undefined}
          source={source}
          illustration={tel(1)}
        />
      );
    },
  },
  {
    // 11-12 · « Tu tapes : zombie, troisième étage, placard. Réponse : restez caché. Aucun bruit. »
    debut: A.debut(11),
    nom: "sms",
    rendu: ({t, T}) => {
      const D = A.debut(11);
      const mots: [string, number][] = [
        ["Zombie.", r(D, 11, "zombie,")],
        ["3ᵉ étage.", r(D, 11, "troisième")],
        ["Placard.", r(D, 11, "placard.")],
      ];
      const tRep = r(D, 12, "Réponse");
      return (
        <>
          <Svg fond={NOIR}>
            <rect width={1080} height={1920} fill={NOIR} />
            <ellipse cx={540} cy={900} rx={560} ry={700} fill={ECRAN} opacity={0.12} />
          </Svg>
          <GrandTelephone y={440} secousse={secousse(T, 1.2, 30).x}>
            <Entete nom="114" sous="Urgence par SMS" initiale="114" couleur={MARQUE.alerteFonce} />
            <div style={{position: "absolute", top: 180, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <BulleEnvoyee mots={mots} t={t} />
              <BulleRecue texte="Restez caché." t={t} t0={tRep + 0.4} />
              <BulleRecue texte="Aucun bruit." t={t} t0={r(D, 12, "Aucun")} fort />
            </div>
          </GrandTelephone>
        </>
      );
    },
  },
  {
    // 13-14 · « Le voisin revient. Il s'assoit par terre. Dos contre ton placard. Il fait ses étirements. »
    debut: A.debut(13),
    nom: "dos",
    rendu: ({t, T}) => {
      const D = A.debut(13);
      const tAssoit = r(D, 13, "s'assoit");
      const tDos = r(D, 14, "Dos");
      const tEtire = r(D, 14, "étirements.");
      const y = t < tAssoit ? entre(t, 0, tAssoit, 700, 760) : entre(t, tAssoit, tDos + 0.15, 760, 1000, ease.entree);
      const s = entre(t, tAssoit, tDos + 0.15, 1.2, 2.0, ease.entree);
      const bras = t >= tEtire - 0.2 ? 0.5 + 0.5 * Math.sin((t - tEtire) * 3) : 0;
      const choc = t >= tDos && t < tDos + 0.4 ? 10 : 0;
      return (
        <>
          <Svg>
            <VueLattes T={T} secousse={choc}>
              <Chez3 sombre={0.05} />
              <g transform={`translate(540,${y}) scale(${s})`}>
                <NuqueZombie bras={Math.max(0, bras)} />
              </g>
            </VueLattes>
            <Onomato t={t} t0={tDos} x={540} y={820} texte="BOUM" couleur={MARQUE.alerte} taille={120} duree={1} angle={-4} />
          </Svg>
          <PiluleHaut texte={t < tEtire - 0.2 ? "DOS CONTRE TON PLACARD" : "ÉTIREMENTS"} t={t} t0={t < tEtire - 0.2 ? tDos : tEtire - 0.2} taille={56} couleur={MARQUE.choixB} />
        </>
      );
    },
  },
  {
    // 15 · « Tu entends son souffle, à dix centimètres. »
    debut: A.debut(15),
    nom: "souffle",
    rendu: ({t, T}) => {
      const D = A.debut(15);
      const tDix = r(D, 15, "dix");
      return (
        <>
          <Svg>
            <DansPlacard T={T} expression="panique" carlin={false} regard={[0, 0.2]} s={entre(t, 0, 2.4, 1.05, 1.25)} />
            {[0, 1, 2].map((i) => (
              <Onomato key={i} t={t} t0={0.1 + i * 0.8} x={i % 2 ? 860 : 220} y={760 + i * 40} texte="HHHH" couleur={ZOMBIE.peau} taille={70} duree={1.2} angle={i % 2 ? 8 : -8} />
            ))}
          </Svg>
          <Tampon texte="10 CM" t={t} t0={tDix} x={540} y={600} angle={-8} taille={120} />
        </>
      );
    },
  },
  {
    // 16 · « Ton écran s'allume. Tu le caches sous ta main. »
    debut: A.debut(16),
    nom: "ecran",
    rendu: ({t, T}) => {
      const D = A.debut(16);
      const tAllume = r(D, 16, "s'allume.");
      const tCache = r(D, 16, "caches");
      const ecran = t < tAllume ? 0 : t < tCache ? 1 : 1 - 0.75 * prog(t, tCache, tCache + 0.3);
      return (
        <Svg>
          <DansPlacard T={T} expression={t < tAllume ? "inquiet" : "panique"} carlin={false} ecran={Math.max(0.01, ecran)} regard={[-0.6, 0.6]} />
          {t >= tCache && (
            <g transform="translate(330,1250) rotate(-12)">
              <path d="M -90,-40 C -90,-110 90,-110 90,-40 L 90,60 C 90,90 -90,90 -90,60 Z" fill={PERSO.peau} stroke={C} strokeWidth={TRAIT} opacity={prog(t, tCache, tCache + 0.2)} />
            </g>
          )}
          <Onomato t={t} t0={tAllume} x={760} y={1230} texte="BZZ" couleur={ECRAN} taille={80} duree={1} />
        </Svg>
      );
    },
  },
  {
    // 17 · « Madame Morel : j'ai chaud. Tu es où ? Je descends. »
    debut: A.debut(17),
    nom: "morel-sms",
    rendu: ({t, T}) => {
      const D = A.debut(17);
      return (
        <>
          <Svg fond={NOIR}>
            <rect width={1080} height={1920} fill={NOIR} />
            <ellipse cx={540} cy={900} rx={560} ry={700} fill={ECRAN} opacity={0.12} />
          </Svg>
          <GrandTelephone y={440} secousse={secousse(T, 1, 30).x}>
            <Entete nom="Mme Morel" sous="4ᵉ étage" initiale="M" couleur="#8A5BA8" />
            <div style={{position: "absolute", top: 180, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <BulleRecue texte="J'ai chaud." t={t} t0={r(D, 17, "j'ai") - 0.1} />
              <BulleRecue texte="Tu es où ?" t={t} t0={r(D, 17, "Tu") - 0.1} />
              <BulleRecue texte="Je descends." t={t} t0={r(D, 17, "Je") - 0.1} fort />
            </div>
          </GrandTelephone>
        </>
      );
    },
  },
  {
    // 18 · « J'ai chaud. Comme l'avait dit la radio. »
    debut: A.debut(18),
    nom: "fievre",
    rendu: ({t, T}) => {
      const D = A.debut(18);
      const tRadio = r(D, 18, "radio.");
      return (
        <>
          <Svg fond={AUBE.murInt}>
            <rect width={1080} height={1920} fill={AUBE.murInt} />
            <ellipse cx={540} cy={900} rx={520} ry={600} fill={MARQUE.alerte} opacity={0.12 + 0.08 * Math.abs(Math.sin(T * 3))} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${400 + i * 140},${560} q 20,-30 0,-60 q -20,-30 0,-60`} fill="none" stroke={MARQUE.alerte} strokeWidth={9} strokeLinecap="round" opacity={0.3 + 0.5 * Math.abs(Math.sin(T * 4 + i))} transform={`translate(0,${-20 * ((T * 1.5 + i * 0.3) % 1)})`} />
            ))}
            <g transform={`translate(500,${840 + ondule(T, 6, 1)}) scale(${1.05 * entree(t)})`}>
              <Morel souffle={Math.abs(Math.sin(T * 4))} main="poche" pansement sueur bouche="souffle" ouverture={clignement(T, 2.4)} regard={[0.3, 0.2]} />
            </g>
            <g transform="translate(900,1180) scale(0.9)">
              <Thermometre k={entre(t, 0, 1, 0.45, 0.9)} />
            </g>
            {t >= tRadio - 0.15 && (
              <g transform={`translate(200,1150) scale(${0.8 * pop(t, tRadio - 0.15, 0.3)})`}>
                <Radio />
              </g>
            )}
          </Svg>
          <Tampon texte="FIÈVRE" t={t} t0={0.1} x={540} y={540} angle={-8} taille={110} />
          {t >= tRadio - 0.15 && <PiluleHaut texte="« FIÈVRE EN 24 H »" t={t} t0={tRadio - 0.15} top={1240} taille={50} couleur="#9BF29B" />}
        </>
      );
    },
  },
  {
    // 19-20 · « En haut, la porte du quatrième s'ouvre. Le voisin lève le nez. Elle descend. Droit sur lui. »
    debut: A.debut(19),
    nom: "coupe",
    rendu: ({t, T}) => {
      const D = A.debut(19);
      const tOuvre = r(D, 19, "s'ouvre.");
      const tNez = r(D, 19, "lève");
      const t20 = A.debut(20) - D;
      const tDroit = r(D, 20, "Droit");
      const xEsc = COUPE.x0 + COUPE.w - 75;
      const yMorel = entre(t, t20 - 0.2, t20 + 2.2, hautEtage(4) + 96, hautEtage(3) + 60, ease.douce);
      const xMorel = t < t20 - 0.2 ? entre(t, tOuvre, tOuvre + 1, 600, xEsc) : xEsc;
      return (
        <>
          <Svg fond={AUBE.cielHaut}>
            <Zoom s={1.2 * entree(t)} cx={620} cy={hautEtage(3) - 10}>
              <ImmeubleCoupe
                surligne={t >= t20 ? 3 : undefined}
                surligneK={0.5 + 0.5 * Math.abs(Math.sin(T * 5))}
                contenu={{
                  3: (
                    <g>
                      {/* le placard, avec tes yeux dans la fente */}
                      <rect x={120} y={30} width={120} height={180} fill="#7A4E36" stroke={C} strokeWidth={5} />
                      {[0, 1, 2, 3, 4].map((i) => (
                        <line key={i} x1={130} x2={230} y1={50 + i * 30} y2={56 + i * 30} stroke="#4E3324" strokeWidth={5} />
                      ))}
                      <ellipse cx={180} cy={92} rx={7} ry={9 * clignement(T, 3)} fill="#F4F1D6" />
                      <ellipse cx={196} cy={92} rx={7} ry={9 * clignement(T, 3)} fill="#F4F1D6" />
                      <g transform={`translate(${340},${t >= tNez ? 50 : 70}) scale(0.22)`}>
                        <Zombie variante="jogging" humeur={t >= tNez ? "renifle" : "perdu"} penche={t >= tNez ? 14 : -6} bouche={0.5} />
                      </g>
                      <g transform="translate(500,160) scale(0.2)">
                        <Carlin regard={[0.6, -1]} oreilles={1} ouverture={1} />
                      </g>
                    </g>
                  ),
                }}
              />
              {t >= tOuvre - 0.2 && (
                <g transform={`translate(${xMorel},${yMorel}) scale(0.26)`}>
                  <Morel souffle={Math.abs(Math.sin(T * 4))} main="poche" pansement sueur balance={ondule(T, 10, 0.8)} ouverture={clignement(T, 2.8)} regard={[0.4, 0.8]} bouche="souffle" />
                </g>
              )}
              <Onomato t={t} t0={tNez} x={420} y={hautEtage(3) + 20} texte="SNIF" taille={60} />
            </Zoom>
          </Svg>
          {t >= tDroit - 0.1 && <Tampon texte="DROIT SUR LUI" t={t} t0={tDroit - 0.1} x={540} y={1250} angle={-6} taille={84} />}
        </>
      );
    },
  },
  {
    // 21-23 · le vote
    debut: A.debut(21),
    nom: "vote",
    rendu: ({t, T}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <Svg opacity={0.1}>
          <ImmeubleCoupe />
        </Svg>
        <EcranChoix
          question={"Elle descend. Droit sur lui."}
          a={{mot: "Prévenir", detail: "tu lui écris… ton écran brille à 10 cm"}}
          b={{mot: "Silence", detail: "tu la laisses venir… et tu files"}}
          t={t}
          tA={A.mot(21, "Prévenir,") - A.debut(21)}
          tB={A.mot(22, "Silence,") - A.debut(21)}
          episodeSuivant={5}
        />
        <Svg>
          <g transform="translate(320,1720) scale(0.55)">
            <BusteToi expression="inquiet" regard={[0.8, -0.2]} ouverture={clignement(T, 3)} />
          </g>
          <g transform={`translate(780,${1700 + ondule(T, 5, 1)}) scale(0.5)`}>
            <Morel souffle={Math.abs(Math.sin(T * 4))} main="poche" pansement sueur ouverture={clignement(T, 2.6)} regard={[-0.8, 0.2]} bouche="souffle" />
          </g>
        </Svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <ZoneRougeE04Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(21)) return <BadgeEpisode serie="Zone rouge" episode={4} />;
  const vivres = jaugeA(T, "Vivres", MARQUE.argent, [[0, "5 jours", 0.85]]);
  const infection = jaugeA(T, "Infection", MARQUE.alerte, [
    [0, "75 %", 0.75],
    [A.mot(18, "chaud."), "90 %", 0.9],
  ]);
  const groupe = jaugeA(T, "Groupe", MARQUE.choixB, [
    [0, "3"],
    [A.mot(7, "gratte"), "2 ?"],
  ]);
  return (
    <>
      <BadgeEpisode serie="Zone rouge" episode={4} />
      <Jauges jauges={[vivres, infection, groupe]} />
    </>
  );
};

export const ZoneRougeE04: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NOIR, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_ZR_E04} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : de l'intérieur du placard, la nuque du voisin entre les lattes ; tes yeux dans le noir. */
export const ZoneRougeE04Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NOIR}}>
    <Svg>
      <VueLattes T={0}>
        <Chez3 sombre={0.05} />
        <g transform="translate(540,1080) scale(1.9)">
          <NuqueZombie />
        </g>
      </VueLattes>
      <rect width={1080} height={1920} fill={NOIR} opacity={0.25} />
      <g transform="translate(200,1480) scale(0.75)">
        <TeteToi expression="panique" regard={[0.8, -0.6]} />
      </g>
      <text x={820} y={1560} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={120} fill={MARQUE.alerte} stroke={MARQUE.encre} strokeWidth={16} paintOrder="stroke" transform="rotate(-8,820,1560)">
        10 CM
      </text>
    </Svg>
    <TitreCouverture serie="Zone rouge" episode={4} titre="Dix centimètres" y={150} />
  </AbsoluteFill>
);
