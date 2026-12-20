// « Le sac » · épisode 3 — « La balise » (suite du vote FUIR). Script : episodes/2026-11-15-1-sac-e03/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-15-1-sac-e03/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {BILLET, MARQUE, NUIT, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Billet, Liasse, Sac} from "../decors/Objets";
import {BusteToi, TeteToi, ToiDebout} from "../persos/Toi";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {EnteteConversation, entree, GrandTelephone, jaugeA, Pilule, Zoom} from "./commun";
import {Berline} from "./SacE02";

export const DOSSIER_SAC_E03 = "2026-11-15-1-sac-e03";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_SAC_E03 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_SAC_E03 / 30;
export const T_COUVERTURE_SAC_E03 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;

/** Clignotement de la balise (2,5 Hz). */
export const led = (T: number) => (Math.floor(T * 2.5) % 2 === 0 ? 1 : 0.25);

const Scene: React.FC<{children: React.ReactNode; fond?: string; style?: React.CSSProperties}> = ({children, fond = NUIT.mur, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, ...style}}>
    {children}
  </svg>
);

/** Rangée de pilules en haut de l'image (sous le HUD). */
const Haut: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 470}) => (
  <div style={{position: "absolute", top, left: 40, width: 1000, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22}}>{children}</div>
);

// ------------------------------------------------------------------ DÉCORS DE L'ÉPISODE
/** Le sac, avec la balise : une petite lumière rouge qui clignote sur le flanc. Mêmes paramètres que `Sac`. */
export const SacBalise: React.FC<{x?: number; y?: number; s?: number; T: number; ouvert?: boolean; plein?: number; halo?: number}> = ({
  x = 0,
  y = 0,
  s = 1,
  T,
  ouvert = false,
  plein = 1,
  halo = 1,
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Sac ouvert={ouvert} plein={plein} />
    <circle cx={150} cy={70} r={70} fill={MARQUE.alerte} opacity={0.25 * led(T) * halo} />
    <circle cx={150} cy={70} r={20} fill={MARQUE.alerte} opacity={led(T)} stroke={C} strokeWidth={4} />
  </g>
);

/** L'arrière de ton immeuble, de nuit : mur, petite fenêtre des toilettes, cour, poubelles. Sol à y 1330. */
const CourArriere: React.FC<{fenetre?: React.ReactNode; devant?: React.ReactNode}> = ({fenetre, devant}) => (
  <g>
    <rect width={1080} height={1330} fill="#3A3352" />
    {Array.from({length: 22}).map((_, r) => (
      <line key={r} x1={0} x2={1080} y1={60 * r + 30} y2={60 * r + 30} stroke="#2F2944" strokeWidth={4} />
    ))}
    {Array.from({length: 22}).map((_, r) =>
      Array.from({length: 7}).map((__, c) => (
        <line key={`${r}-${c}`} x1={c * 170 + (r % 2) * 85} x2={c * 170 + (r % 2) * 85} y1={60 * r + 30} y2={60 * r + 90} stroke="#2F2944" strokeWidth={4} />
      )),
    )}
    {/* lampe de cour + halo */}
    <path d="M 900,300 L 700,1330 L 1080,1330 L 1080,300 Z" fill="#FFD27A" opacity={0.07} />
    <rect x={870} y={280} width={60} height={34} rx={8} fill="#2A2840" stroke={C} strokeWidth={4} />
    <ellipse cx={900} cy={318} rx={26} ry={8} fill="#FFE9A8" />
    {/* gouttière */}
    <rect x={130} y={0} width={30} height={1330} fill="#4E4868" stroke={C} strokeWidth={4} />
    {/* fenêtre des toilettes (verre dépoli) */}
    <rect x={390} y={640} width={300} height={250} fill="#1E1A2E" stroke={C} strokeWidth={TRAIT + 4} />
    {fenetre}
    <rect x={370} y={890} width={340} height={26} fill="#6B6488" stroke={C} strokeWidth={TRAIT} />
    {/* cour */}
    <rect x={0} y={1330} width={1080} height={590} fill="#2A2838" />
    {Array.from({length: 7}).map((_, i) => (
      <line key={i} x1={0} x2={1080} y1={1400 + i * 80} y2={1400 + i * 80} stroke="#232130" strokeWidth={4} />
    ))}
    {/* poubelles */}
    {[230, 860].map((x, i) => (
      <g key={x} transform={`translate(${x},1330)`}>
        <rect x={-110} y={-230} width={220} height={230} rx={14} fill={i ? "#3E6B57" : "#5B5F73"} stroke={C} strokeWidth={TRAIT} />
        <rect x={-122} y={-260} width={244} height={40} rx={10} fill={i ? "#335A49" : "#4B4F62"} stroke={C} strokeWidth={TRAIT} />
        <line x1={-60} x2={-60} y1={-200} y2={-30} stroke={C} strokeWidth={4} opacity={0.4} />
        <line x1={60} x2={60} y1={-200} y2={-30} stroke={C} strokeWidth={4} opacity={0.4} />
      </g>
    ))}
    {devant}
  </g>
);

/** La façade de ton immeuble, côté rue, de nuit : ta fenêtre allumée (3ᵉ étage), vide, rideau qui bouge. */
const FacadeRue: React.FC<{T: number; regard?: number}> = ({T, regard = 0}) => (
  <g>
    <rect width={1080} height={1920} fill={NUIT.ville} />
    <rect x={40} y={180} width={1000} height={1060} fill="#2B2746" stroke={C} strokeWidth={TRAIT} />
    {Array.from({length: 4}).map((_, r) =>
      Array.from({length: 4}).map((__, c) => {
        const toi = r === 1 && c === 2;
        return (
          <g key={`${r}-${c}`}>
            <rect x={110 + c * 240} y={240 + r * 240} width={160} height={190} fill={toi ? NUIT.villeFenetre : r * 3 + c === 4 ? "#5C4FA8" : "#141834"} stroke={C} strokeWidth={5} />
            {toi && (
              <g>
                {/* intérieur vide : lampe, mur, rideau qui ondule */}
                <rect x={110 + c * 240} y={240 + r * 240} width={160} height={190} fill="#FFE2A0" opacity={0.6} />
                <path
                  d={`M ${110 + c * 240},${240 + r * 240} L ${170 + c * 240 + ondule(T, 10, 1.8)},${240 + r * 240} C ${150 + c * 240},${330 + r * 240} ${180 + c * 240 + ondule(T, 14, 1.6)},${380 + r * 240} ${150 + c * 240},${430 + r * 240} L ${110 + c * 240},${430 + r * 240} Z`}
                  fill={NUIT.couverture}
                  opacity={0.85}
                />
              </g>
            )}
            <line x1={190 + c * 240} x2={190 + c * 240} y1={240 + r * 240} y2={430 + r * 240} stroke={C} strokeWidth={4} />
          </g>
        );
      }),
    )}
    {/* trottoir, chaussée */}
    <rect x={0} y={1240} width={1080} height={60} fill="#4B4A5C" stroke={C} strokeWidth={TRAIT} />
    <rect x={0} y={1300} width={1080} height={620} fill="#25242F" />
    {/* le regard du conducteur vers ta fenêtre */}
    {regard > 0 && (
      <line x1={500} y1={1170} x2={500 + (690 - 500) * regard} y2={1170 - (1170 - 575) * regard} stroke={MARQUE.choixA} strokeWidth={8} strokeDasharray="18 16" opacity={0.85} />
    )}
    <Berline x={560} y={1390} s={1.15} yeux={0.75 + 0.25 * Math.abs(Math.sin(T * 2))} />
  </g>
);

/** Hall de gare au petit matin : grandes verrières en arc, sol à y 1250. */
const Hall: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#2B2846" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path d={`M ${60 + i * 340},1000 L ${60 + i * 340},460 A 140 140 0 0 1 ${340 + i * 340},460 L ${340 + i * 340},1000 Z`} fill="#3C4A7A" stroke={C} strokeWidth={TRAIT} />
        {[1, 2, 3].map((k) => (
          <line key={k} x1={60 + i * 340 + k * 70} x2={60 + i * 340 + k * 70} y1={330} y2={1000} stroke="#2B2846" strokeWidth={6} />
        ))}
        <line x1={60 + i * 340} x2={340 + i * 340} y1={700} y2={700} stroke="#2B2846" strokeWidth={6} />
      </g>
    ))}
    <rect x={0} y={1000} width={1080} height={250} fill="#34304F" />
    <rect x={0} y={1250} width={1080} height={670} fill="#3A3A4C" />
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={i * 150} x2={i * 150 - 200} y1={1250} y2={1920} stroke="#323244" strokeWidth={5} />
    ))}
  </g>
);

/** Le train (générique, aux couleurs de la chaîne), nez à gauche en `x`, haut de caisse à y 760. */
export const Train: React.FC<{x: number; portes?: number}> = ({x, portes = 0}) => (
  <g transform={`translate(${x},0)`}>
    <path d="M 0,1180 L 0,900 C 0,820 60,770 180,760 L 2600,760 L 2600,1180 Z" fill="#D8DCE6" stroke={C} strokeWidth={TRAIT + 2} strokeLinejoin="round" />
    <path d="M 30,1080 L 2600,1080 L 2600,1120 L 18,1120 Z" fill={MARQUE.neon} />
    <path d="M 20,880 C 30,820 80,790 170,786 L 200,786 L 200,900 L 20,900 Z" fill="#1C2340" stroke={C} strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={280 + i * 250} y={810} width={170} height={110} rx={18} fill="#1C2340" stroke={C} strokeWidth={5} />
    ))}
    {[560, 1310].map((px) => (
      <g key={px}>
        <rect x={px - 8 * portes * 6} y={830} width={90} height={330} fill="#C3C8D6" stroke={C} strokeWidth={5} />
        <rect x={px + 90 + 8 * portes * 6} y={830} width={90} height={330} fill="#C3C8D6" stroke={C} strokeWidth={5} />
      </g>
    ))}
    <circle cx={44} cy={1010} r={16} fill="#FFE9A8" stroke={C} strokeWidth={4} />
  </g>
);

/** Le quai, voie 3 : fond de hall, voie, bord jaune ; `train` = position du nez (null = pas de train). */
const Quai: React.FC<{train?: number | null; portes?: number}> = ({train = null, portes = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#2B2846" />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${-100 + i * 320},740 L ${-100 + i * 320},380 A 160 160 0 0 1 ${220 + i * 320},380 L ${220 + i * 320},740 Z`} fill="#34406C" stroke={C} strokeWidth={TRAIT} />
    ))}
    <rect x={0} y={740} width={1080} height={460} fill="#1E1C2C" />
    {train !== null && <Train x={train} portes={portes} />}
    <rect x={0} y={1180} width={1080} height={30} fill="#15141E" />
    {/* panneau de voie */}
    <g transform="translate(935,560)">
      <line x1={0} x2={0} y1={-200} y2={-40} stroke="#6B6780" strokeWidth={6} />
      <rect x={-90} y={-50} width={180} height={110} rx={14} fill="#22408A" stroke={C} strokeWidth={TRAIT} />
      <text x={0} y={-5} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={30} fill={MARQUE.papier}>
        VOIE
      </text>
      <text x={0} y={48} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={56} fill={MARQUE.papier}>
        3
      </text>
    </g>
    {/* quai */}
    <rect x={0} y={1210} width={1080} height={710} fill="#4B4A5C" />
    <rect x={0} y={1210} width={1080} height={22} fill={MARQUE.choixA} />
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={i * 140} x2={i * 140 - 160} y1={1232} y2={1920} stroke="#434254" strokeWidth={5} />
    ))}
  </g>
);

/** Tableau des départs (HTML) : la ligne Bruxelles s'allume à `tBx`. */
const TableauDeparts: React.FC<{t: number; tBx: number}> = ({t, tBx}) => {
  const lignes: [string, string, string][] = [
    ["7 H 58", "LILLE-FLANDRES", "5"],
    ["8 H 12", "BRUXELLES", "3"],
    ["8 H 25", "AMIENS", "9"],
    ["8 H 40", "BEAUVAIS", "12"],
  ];
  const k = pop(t, 0, 0.35);
  const allume = t >= tBx ? (Math.floor((t - tBx) * 3) % 2 === 0 ? 1 : 0.6) : 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 470,
        left: 70,
        width: 940,
        background: "#0B0D1A",
        border: `8px solid ${MARQUE.encre}`,
        borderRadius: 26,
        boxShadow: "0 18px 0 rgba(0,0,0,0.35)",
        padding: "22px 30px 26px",
        boxSizing: "border-box",
        fontFamily: POLICE,
        transform: `scale(${0.85 + 0.15 * k})`,
        opacity: Math.min(1, k * 2),
      }}
    >
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", color: "#FFD27A", fontSize: 46, fontWeight: 900, letterSpacing: 4}}>
        <span>DÉPARTS</span>
        <span style={{color: MARQUE.papier}}>7 H 52</span>
      </div>
      <div style={{height: 4, background: "#2A2E48", margin: "14px 0 6px"}} />
      {lignes.map(([h, dest, voie]) => {
        const bx = dest === "BRUXELLES";
        return (
          <div
            key={dest}
            style={{
              display: "flex",
              alignItems: "center",
              height: 96,
              borderRadius: 14,
              padding: "0 16px",
              marginTop: 6,
              background: bx && allume ? `rgba(255,197,61,${0.25 * allume})` : "transparent",
              border: bx && allume ? `4px solid ${MARQUE.choixA}` : "4px solid transparent",
              color: bx && allume ? MARQUE.choixA : "#FFD27A",
              fontSize: 50,
              fontWeight: 800,
            }}
          >
            <span style={{width: 210}}>{h}</span>
            <span style={{flex: 1, fontWeight: 900}}>{dest}</span>
            <span style={{width: 90, textAlign: "right", color: MARQUE.papier}}>{voie}</span>
          </div>
        );
      })}
    </div>
  );
};

/** La carte (plan de quartier) dans le téléphone : la gare, ses voies, et le point bleu sur la voie 3. */
const CartePosition: React.FC<{t: number; tPoint: number; tVoie: number; tToi: number}> = ({t, tPoint, tVoie, tToi}) => {
  const z = 1 + 1.4 * prog(t, tToi - 0.1, tToi + 0.5, ease.sortie);
  const kp = pop(t, tPoint, 0.35);
  const pulse = (t * 1.2) % 1;
  const toi = prog(t, tToi, tToi + 0.3, ease.sortie);
  return (
    <svg width={596} height={916} viewBox="0 0 596 916" style={{position: "absolute", left: 0, top: 0}}>
      <Zoom s={z} cx={330} cy={560}>
        <rect width={596} height={916} fill="#E8E4DA" />
        {/* fleuve */}
        <path d="M -20,180 C 160,230 300,120 620,200 L 620,250 C 300,170 160,280 -20,230 Z" fill="#9CC3E6" />
        {/* rues */}
        {[90, 330, 760].map((y) => (
          <rect key={y} x={-20} y={y} width={640} height={26} fill="#FFFFFF" stroke="#CFC9BC" strokeWidth={3} />
        ))}
        {[70, 250, 470].map((x) => (
          <rect key={x} x={x} y={-20} width={26} height={960} fill="#FFFFFF" stroke="#CFC9BC" strokeWidth={3} />
        ))}
        {/* îlots */}
        <rect x={110} y={370} width={120} height={120} fill="#D9D3C5" />
        <rect x={110} y={800} width={120} height={100} fill="#D9D3C5" />
        {/* la gare et ses voies */}
        <rect x={290} y={380} width={160} height={360} rx={8} fill="#C9C2E6" stroke="#8B82B8" strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={312 + i * 29} x2={312 + i * 29} y1={410} y2={720} stroke="#8B82B8" strokeWidth={4} strokeDasharray="10 6" />
        ))}
        <text x={370} y={372} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={30} fill="#4A4466">
          GARE
        </text>
        {/* le point bleu, voie 3 */}
        {t >= tPoint && (
          <g transform={`translate(370,${560}) scale(${kp})`}>
            <circle r={34 + 60 * pulse} fill="#2F7BFF" opacity={0.35 * (1 - pulse)} />
            <circle r={26} fill="#2F7BFF" stroke="#FFFFFF" strokeWidth={8} opacity={1 - toi} />
            {toi > 0 && (
              <g opacity={toi}>
                <circle r={44} fill="#2F7BFF" stroke="#FFFFFF" strokeWidth={6} />
                <g transform="translate(0,6) scale(0.16)">
                  <TeteToi expression="panique" />
                </g>
              </g>
            )}
          </g>
        )}
      </Zoom>
      {t >= tVoie && (
        <g transform={`translate(298,236) scale(${pop(t, tVoie, 0.3)})`}>
          <rect x={-130} y={-44} width={260} height={88} rx={44} fill={MARQUE.encre} />
          <text x={0} y={18} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={50} fill={MARQUE.papier}>
            VOIE 3
          </text>
        </g>
      )}
    </svg>
  );
};

/** Fenêtre des toilettes, vue de la cour : toi coincé dedans en buste, le sac au bout du bras. */
const ToiCoince: React.FC<{t: number; T: number; sac: number; gigote: number; expression: "decide" | "panique" | "choque"}> = ({t, T, sac, gigote, expression}) => {
  const sx = secousse(t, 8 * gigote, 30).x;
  return (
    <g>
      <defs>
        <clipPath id="sousAppui">
          <rect x={0} y={0} width={1080} height={900} />
        </clipPath>
      </defs>
      <g clipPath="url(#sousAppui)">
        <g transform={`translate(${540 + sx},770) scale(0.55) rotate(${sx * 0.4})`}>
          <BusteToi expression={expression} regard={[0.2, 0.8]} ouverture={clignement(t, 2.6)} />
        </g>
      </g>
      {/* bras qui tient le sac, par-dessus l'appui */}
      {sac < 1 && (
        <g>
          <path d={`M 610,880 Q 660,960 ${700},1010`} stroke={C} strokeWidth={46} strokeLinecap="round" fill="none" />
          <path d={`M 610,880 Q 660,960 ${700},1010`} stroke={PERSO.blouson} strokeWidth={36} strokeLinecap="round" fill="none" />
          <circle cx={700} cy={1014} r={22} fill={PERSO.peau} stroke={C} strokeWidth={TRAIT} />
        </g>
      )}
      {/* le sac : pendu au bras, puis il tombe dans la cour (sac 0..1) */}
      <g transform={`translate(${700 - 160 * sac},${1080 + 220 * sac * sac}) rotate(${10 * Math.sin(T * 3) * (1 - sac) + 25 * sac})`}>
        <Sac s={0.34} y={-5} ouvert={false} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Fuir, donc. Par la fenêtre des toilettes. »
    debut: 0,
    nom: "accroche",
    rendu: ({t, T}) => {
      const tFen = A.mot(0, "fenêtre") ;
      return (
        <>
          <Scene>
            <Zoom s={1.25 - 0.1 * prog(t, 0, 2.4, ease.sortie)} cx={540} cy={860}>
              <CourArriere fenetre={<ToiCoince t={t} T={T} sac={0} gigote={t > tFen ? 1 : 0.4} expression="decide" />} />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="VOUS AVEZ CHOISI : FUIR" t={t} t0={0.05} couleur={MARQUE.choixB} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 1 · « Le sac passe. Toi… presque. » — le sac tombe, toi tu restes coincé
    debut: A.debut(1),
    nom: "coince",
    rendu: ({t, T}) => {
      const tPasse = A.mot(1, "passe.") - A.debut(1);
      const tToi = A.mot(1, "Toi…") - A.debut(1);
      const chute = prog(t, tPasse - 0.1, tPasse + 0.45, ease.entree);
      return (
        <>
          <Scene>
            <Zoom s={1.15} cx={540} cy={980}>
              <CourArriere fenetre={<ToiCoince t={t} T={T} sac={chute} gigote={t > tToi ? 2.2 : 0.3} expression={t > tToi ? "panique" : "choque"} />} />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="LE SAC : OK" t={t} t0={tPasse + 0.3} couleur={MARQUE.argent} taille={52} />
            <Pilule texte="TOI : COINCÉ" t={t} t0={tToi + 0.2} couleur={MARQUE.alerte} taille={52} />
          </Haut>
        </>
      );
    },
  },
  {
    // 2 · « Tu atterris dans la cour. Deux millions sur le dos, direction la frontière. »
    debut: A.debut(2),
    nom: "atterrit",
    rendu: ({t, T}) => {
      const y = entre(t, 0, 0.35, -300, 862, ease.entree);
      const ecrase = t < 0.35 ? 1 : 1 - 0.14 * Math.sin(Math.min(1, (t - 0.35) / 0.3) * Math.PI);
      const tDeux = A.mot(2, "Deux") - A.debut(2);
      const tFr = A.mot(2, "frontière.") - A.debut(2);
      return (
        <>
          <Scene>
            <g transform={`translate(${secousse(t - 0.35, t > 0.35 && t < 0.6 ? 10 : 0).x},0)`}>
              <CourArriere
                fenetre={<rect x={400} y={650} width={280} height={230} fill="#8FA3C9" opacity={0.5} />}
                devant={
                  <g transform={`translate(540,${y}) translate(0,468) scale(0.6,${0.6 * ecrase}) translate(0,-780)`}>
                    <ToiDebout
                      expression={t < 0.7 ? "choque" : "decide"}
                      pose="sac"
                      regard={[1, 0]}
                      ouverture={clignement(t, 2.8)}
                      objet={<SacBalise T={T} s={0.34} y={60} halo={0} />}
                    />
                  </g>
                }
              />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="2 000 000 €" t={t} t0={tDeux} couleur={MARQUE.argent} taille={56} />
            <Pilule texte="→ LA FRONTIÈRE" t={t} t0={tFr} couleur={MARQUE.choixA} taille={56} />
          </Haut>
        </>
      );
    },
  },
  {
    // 3 · « Devant l'immeuble, la berline n'a pas bougé. Il fixe toujours ta fenêtre. »
    debut: A.debut(3),
    nom: "berline",
    rendu: ({t, T}) => {
      const tFixe = A.mot(3, "fixe") - A.debut(3);
      return (
        <Scene fond={NUIT.ville}>
          <Zoom s={entree(t)} cx={540} cy={1100}>
            <FacadeRue T={T} regard={prog(t, tFixe - 0.1, tFixe + 0.6, ease.sortie)} />
          </Zoom>
        </Scene>
      );
    },
  },
  {
    // 4 · « Ta fenêtre vide. »
    debut: A.debut(4),
    nom: "fenetre-vide",
    rendu: ({t, T}) => (
      <>
        <Scene fond={NUIT.ville}>
          <Zoom s={1 + 1.6 * prog(t, 0, 0.9, ease.douce)} cx={670} cy={560}>
            <FacadeRue T={T} regard={1} />
          </Zoom>
        </Scene>
        <Haut top={1180}>
          <Pilule texte="PERSONNE" t={t} t0={A.mot(4, "vide.") - A.debut(4)} couleur={MARQUE.choixA} taille={60} />
        </Haut>
      </>
    ),
  },
  {
    // 5 · « À la gare, prochain train pour Bruxelles : dans vingt minutes. »
    debut: A.debut(5),
    nom: "departs",
    rendu: ({t, T}) => {
      const tBx = A.mot(5, "Bruxelles") - A.debut(5);
      const tVingt = A.mot(5, "vingt") - A.debut(5);
      return (
        <>
          <Scene>
            <Hall />
            <g transform="translate(540,1290) scale(0.55)">
              <BusteToi expression={t < tBx ? "mefiant" : "decide"} regard={[0, -1]} ouverture={clignement(t, 2.7)} />
            </g>
            <g transform="translate(800,1330)">
              <SacBalise T={T} s={0.36} halo={0} />
            </g>
          </Scene>
          <TableauDeparts t={t} tBx={tBx} />
          <Haut top={1045}>
            <Pilule texte="DANS 20 MIN" t={t} t0={tVingt} couleur={MARQUE.choixA} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 6 · « Un autre pays. Une nouvelle vie. » — le rêve, billets qui volent
    debut: A.debut(6),
    nom: "nouvelle-vie",
    rendu: ({t}) => (
      <>
        <Scene fond="#F2B85B">
          <defs>
            <radialGradient id="soleilE03" cx="0.5" cy="0.42" r="0.7">
              <stop offset="0" stopColor="#FFE6A6" />
              <stop offset="1" stopColor="#E48A4A" />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#soleilE03)" />
          {Array.from({length: 14}).map((_, i) => {
            const x = (i * 173) % 1080;
            const y = ((i * 251 + t * 260) % 1500) + 380;
            return <Billet key={i} x={x} y={y} s={0.55} angle={(i * 37 + t * 60 * (i % 2 ? 1 : -1)) % 360} />;
          })}
          <g transform={`translate(540,${960 + ondule(t, 10, 2)}) scale(${1.2 * entree(t)})`}>
            <BusteToi expression="emerveille" regard={[0, -0.6]} />
          </g>
        </Scene>
        <Haut>
          <Pilule texte="NOUVELLE VIE" t={t} t0={A.mot(6, "nouvelle") - A.debut(6)} couleur={MARQUE.choixA} taille={60} />
        </Haut>
      </>
    ),
  },
  {
    // 7-11 · la carte « frontière »
    debut: A.debut(7),
    nom: "carte-frontiere",
    rendu: ({T}) => {
      const etapes = [
        {t0: A.debut(7), grand: "Dès 10 000 € : on déclare", fort: "10 000 €", detail: "En liquide, même vers la Belgique : à la douane, à l'aller comme au retour.", source: "douane.gouv.fr · selectra.info (CMF, art. L152-1)"},
        {t0: A.debut(8), grand: "Toi : 200 fois plus", fort: "200 fois", detail: "2 000 000 € en billets de 50, dans un sac de sport.", source: "calcul : 2 000 000 € ÷ 10 000 €"},
        {t0: A.debut(9), grand: "50 000 € : prouve l'origine", fort: "prouve", detail: "Ticket de retrait, facture… Toi : un sac de sport.", source: "service-public.gouv.fr · selectra.info"},
        {t0: A.debut(10), grand: "Sinon : jusqu'à la moitié", fort: "la moitié", detail: "de la somme en amende, et l'argent est retenu.", source: "Code monétaire et financier, art. L152-4"},
        {t0: A.debut(11), grand: "2 000 000 € d'amendes", fort: "2 000 000 €", detail: "possibles au maximum, recel compris. Pile le contenu du sac.", source: "calcul : 1 000 000 € (recel, ép. 2) + 1 000 000 € (douane)"},
      ];
      let i = 0;
      etapes.forEach((e, k) => {
        if (T >= e.t0) i = k;
      });
      const e = etapes[i];
      const t = T - e.t0;
      const tEncore = A.mot(10, "Encore.") - e.t0;
      return (
        <>
          <CarteChiffre
            t={t}
            chapitre="2 · La frontière"
            grand={e.grand}
            fort={e.fort}
            detail={e.detail}
            source={e.source}
            illustration={
              i < 2 ? (
                <g>
                  {/* poste de douane : barrière, panneau, et le sac */}
                  <rect x={40} y={170} width={30} height={170} fill="#6B6780" stroke={C} strokeWidth={4} />
                  <g transform={`rotate(${-6 * Math.sin(t * 2)}, 55, 190)`}>
                    {Array.from({length: 6}).map((_, k) => (
                      <rect key={k} x={55 + k * 55} y={176} width={55} height={28} fill={k % 2 ? "#F6F1E7" : MARQUE.alerte} stroke={C} strokeWidth={3} />
                    ))}
                  </g>
                  <rect x={140} y={30} width={320} height={90} rx={14} fill="#22408A" stroke={C} strokeWidth={4} />
                  <text x={300} y={92} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={54} fill={MARQUE.papier}>
                    DOUANE
                  </text>
                  <Sac x={470} y={260} s={0.3} ouvert={false} />
                  {i === 1 && (
                    <text x={470} y={196} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={70} fill={MARQUE.alerte} opacity={prog(t, 0.1, 0.4)}>
                      × 200
                    </text>
                  )}
                </g>
              ) : i === 2 ? (
                <g>
                  {/* un ticket de retrait… contre un sac de sport */}
                  <g transform="rotate(-6, 160, 180)">
                    <path d="M 80,40 L 240,40 L 240,310 L 220,296 L 200,310 L 180,296 L 160,310 L 140,296 L 120,310 L 100,296 L 80,310 Z" fill="#FFFFFF" stroke={C} strokeWidth={4} strokeLinejoin="round" />
                    <text x={160} y={90} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={26} fill={MARQUE.encre}>
                      RETRAIT
                    </text>
                    {[120, 150, 180, 210].map((y) => (
                      <rect key={y} x={100} y={y} width={y === 210 ? 80 : 120} height={10} rx={5} fill="#B9B4C6" />
                    ))}
                    <text x={160} y={268} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={34} fill={MARQUE.argentFonce}>
                      ✓
                    </text>
                  </g>
                  <Sac x={440} y={220} s={0.3} ouvert={false} />
                  <text x={440} y={140} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={90} fill={MARQUE.alerte} opacity={prog(t, 0.3, 0.6)}>
                    ?
                  </text>
                </g>
              ) : (
                <g>
                  {/* deux piles : la moitié part en amende… deux fois */}
                  {[0, 1].map((p) =>
                    Array.from({length: 6}).map((_, r) => <Liasse key={`${p}-${r}`} x={180 + p * 240} y={300 - r * 34} s={0.6} h={30} angle={r % 2 ? 2 : -2} />),
                  )}
                  {i >= 3 && <path d="M 330,110 L 510,330 M 510,110 L 330,330" stroke={MARQUE.alerte} strokeWidth={22} strokeLinecap="round" opacity={i === 3 ? prog(t, 0.2, 0.5) : 1} />}
                  {i === 4 && <path d="M 90,110 L 270,330 M 270,110 L 90,330" stroke={MARQUE.alerte} strokeWidth={22} strokeLinecap="round" opacity={prog(t, 0.2, 0.5)} />}
                  <line x1={300} x2={300} y1={40} y2={340} stroke={MARQUE.gris} strokeWidth={6} strokeDasharray="16 12" />
                </g>
              )
            }
          />
          {i === 3 && t >= tEncore && (
            <div style={{position: "absolute", top: 640, left: 690, transform: `rotate(10deg) scale(${pop(t, tEncore, 0.3)})`, fontFamily: POLICE}}>
              <div style={{padding: "10px 28px", borderRadius: 18, background: MARQUE.alerte, color: MARQUE.papier, fontSize: 56, fontWeight: 900, border: `5px solid ${MARQUE.encre}`}}>ENCORE.</div>
            </div>
          )}
        </>
      );
    },
  },
  {
    // 12-14 · « Ton téléphone vibre. Pas un message : une carte. » / « Un point bleu clignote dessus. Voie trois. » / « C'est toi. »
    debut: A.debut(12),
    nom: "point-bleu",
    rendu: ({t}) => {
      const tCarte = A.mot(12, "carte.") - A.debut(12);
      const tPoint = A.debut(13) - A.debut(12);
      const tVoie = A.mot(13, "Voie") - A.debut(12);
      const tToi = A.debut(14) - A.debut(12);
      const s = t < 0.8 ? secousse(t, 10, 50).x : 0;
      const k = prog(t, tCarte - 0.2, tCarte + 0.3, ease.sortie);
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={420} secousse={s} fond="#1C2340">
            <div style={{position: "absolute", inset: 0, opacity: k}}>
              <CartePosition t={t} tPoint={tPoint} tVoie={tVoie} tToi={tToi} />
            </div>
            <div style={{position: "absolute", top: 0, left: 0, right: 0, height: 150, background: "rgba(19,18,27,0.88)"}}>
              <EnteteConversation nom="Numéro inconnu" sous={k > 0 ? "position partagée · en direct" : "maintenant"} />
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 15 · « Il y a une heure, sur ton palier, il a passé la main dans la doublure. » / 16 · « Il ne cherchait rien. Il posait quelque chose. »
    debut: A.debut(15),
    nom: "doublure",
    rendu: ({t, T}) => {
      const tPose = A.mot(16, "posait") - A.debut(15);
      const sort = prog(t, tPose, tPose + 0.6, ease.douce);
      const fouille = ondule(t, 60 * (1 - sort), 0.9);
      const mx = 560 + fouille + 440 * sort;
      const my = 930 + ondule(t, 12, 0.6) - 370 * sort;
      const zoom = 1 + 0.9 * prog(t, tPose + 0.5, tPose + 1.6, ease.douce);
      return (
        <>
          <Scene fond="#4A4466" style={{filter: "sepia(0.4)"}}>
            <Zoom s={entree(t) * zoom} cx={560} cy={960}>
              <rect width={1080} height={1920} fill="#4A4466" />
              <path d="M 300,0 L 780,0 L 1080,1920 L 0,1920 Z" fill="#E9F2FF" opacity={0.06} />
              <Sac x={540} y={1060} s={1.45} plein={0} />
              {/* la balise laissée dans l'ouverture */}
              {sort > 0 && (
                <g transform="translate(560,950)">
                  <rect x={-50} y={-30} width={100} height={60} rx={14} fill="#15161D" stroke={C} strokeWidth={5} />
                  <circle cx={26} cy={0} r={10} fill={MARQUE.alerte} opacity={led(T)} />
                </g>
              )}
              <path d={`M 1000,560 Q 820,700 ${mx},${my}`} stroke={C} strokeWidth={96} strokeLinecap="round" fill="none" />
              <path d={`M 1000,560 Q 820,700 ${mx},${my}`} stroke="#232331" strokeWidth={84} strokeLinecap="round" fill="none" />
              <circle cx={mx} cy={my} r={46} fill="#121219" stroke={C} strokeWidth={TRAIT} />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="7 H 00 · IL Y A UNE HEURE" t={t} t0={0.1} couleur={MARQUE.gris} taille={46} />
          </Haut>
        </>
      );
    },
  },
  {
    // 17 · « Une balise, cousue dans le sac. »
    debut: A.debut(17),
    nom: "balise",
    rendu: ({t, T}) => {
      const tCousue = A.mot(17, "cousue") - A.debut(17);
      const points = prog(t, tCousue - 0.1, tCousue + 0.5, ease.lineaire);
      return (
        <>
          <Scene fond={BILLET.sac}>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <rect width={1080} height={1920} fill={BILLET.sac} />
              {Array.from({length: 40}).map((_, i) => (
                <line key={i} x1={i * 60 - 600} x2={i * 60 + 400} y1={0} y2={1920} stroke={BILLET.sacClair} strokeWidth={6} opacity={0.5} />
              ))}
              {/* couture de la doublure */}
              <line x1={0} x2={1080} y1={1180} y2={1180} stroke={BILLET.zip} strokeWidth={8} strokeDasharray="22 16" />
              {/* la balise */}
              <ellipse cx={540} cy={900} rx={420} ry={320} fill="#5A5C78" opacity={0.55} />
              <circle cx={540} cy={900} r={260} fill={MARQUE.alerte} opacity={0.12 + 0.2 * led(T)} />
              <rect x={340} y={780} width={400} height={240} rx={40} fill="#3A3D4E" stroke={C} strokeWidth={TRAIT + 3} />
              <rect x={380} y={820} width={140} height={22} rx={11} fill="#5A5C6E" />
              <circle cx={650} cy={900} r={34} fill={MARQUE.alerte} opacity={led(T)} stroke={C} strokeWidth={5} />
              <text x={450} y={960} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={44} fill="#9A9CB0">
                GPS
              </text>
              {/* les points de couture qui l'attachent */}
              <g stroke={BILLET.zip} strokeWidth={9} strokeLinecap="round">
                {Array.from({length: 12}).map((_, k) => {
                  const a = (k / 12) * Math.PI * 2;
                  if (k / 12 > points) return null;
                  const x = 540 + Math.cos(a) * 240;
                  const y = 900 + Math.sin(a) * 150;
                  return <line key={k} x1={x - 14} y1={y - 14} x2={x + 14} y2={y + 14} />;
                })}
              </g>
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="UNE BALISE" t={t} t0={0.05} couleur={MARQUE.alerte} taille={60} />
          </Haut>
        </>
      );
    },
  },
  {
    // 18 · « Il savait que tu remettrais les billets dedans. »
    debut: A.debut(18),
    nom: "il-savait",
    rendu: ({t, T}) => (
      <>
        <Scene>
          <Hall />
          <g transform={`translate(380,${880}) scale(${0.72 * entree(t)})`}>
            <ToiDebout expression="sidere" pose="sac" regard={[0.9, 0.7]} ouverture={clignement(t, 2.4)} objet={<SacBalise T={T} s={0.5} y={90} ouvert plein={1} />} />
          </g>
        </Scene>
        <Haut>
          <Pilule texte="40 000 BILLETS + 1 BALISE" t={t} t0={A.mot(18, "billets") - A.debut(18)} couleur={MARQUE.choixA} taille={50} />
        </Haut>
      </>
    ),
  },
  {
    // 19 · « Le train entre en gare. Dix secondes pour choisir. »
    debut: A.debut(19),
    nom: "train",
    rendu: ({t, T}) => {
      const tDix = A.mot(19, "Dix") - A.debut(19);
      const nez = entre(t, 0, 2.2, 1250, 60, ease.sortie);
      return (
        <>
          <Scene>
            <Quai train={nez} />
            <g transform={`translate(${250 + secousse(t, t < 1.5 ? 3 : 0, 30).x},1080) scale(0.6)`}>
              <ToiDebout expression={t < tDix ? "choque" : "panique"} pose="sac" regard={[1, 0]} ouverture={clignement(t, 2.4)} objet={<SacBalise T={T} s={0.5} y={90} />} />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="10 SECONDES" t={t} t0={tDix} couleur={MARQUE.alerte} taille={64} />
          </Haut>
        </>
      );
    },
  },
  {
    // 20-23 · le vote
    debut: A.debut(20),
    nom: "vote",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.28}}>
          <Quai train={60} portes={1} />
        </svg>
        <EcranChoix
          question={"Le train arrive. Le sac, ou toi\u00A0?"}
          a={{mot: "Lâcher", detail: "tu laisses le sac sur le quai"}}
          b={{mot: "Garder", detail: "tu montes avec (et la balise)"}}
          t={t}
          tA={A.mot(21, "Lâcher,") - A.debut(20)}
          tB={A.mot(22, "Garder,") - A.debut(20)}
          episodeSuivant={4}
        />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
          <g transform="translate(540,1660) scale(0.62)">
            <BusteToi expression="inquiet" ouverture={clignement(t, 3)} />
          </g>
        </svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <SacE03Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(20)) return <BadgeEpisode serie="Le sac" episode={3} />;
  const enPoche = jaugeA(T, "En poche", MARQUE.argent, [
    [0, "2 000 000 €"],
    [A.mot(11, "Pile"), "0 € net"],
    [A.debut(12), "2 000 000 €"],
  ]);
  const soupcon = jaugeA(T, "Soupçon", MARQUE.alerte, [
    [0, "99 %", 0.99],
    [A.mot(4, "vide."), "70 %", 0.7],
    [A.debut(5), "55 %", 0.55],
    [A.debut(14), "100 %", 1],
  ]);
  return (
    <>
      <BadgeEpisode serie="Le sac" episode={3} />
      <Jauges jauges={[enPoche, soupcon]} />
    </>
  );
};

export const SacE03: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NUIT.mur, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_SAC_E03} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : toi sur le quai, le sac à la main, la balise rouge qui brille ; le train derrière. */
export const SacE03Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Quai train={-200} />
      <g transform="translate(470,1060) scale(0.72)">
        <ToiDebout expression="choque" pose="sac" regard={[0.9, 0.8]} objet={<SacBalise T={0} s={0.55} y={90} halo={1.6} />} />
      </g>
    </svg>
    <TitreCouverture serie="Le sac" episode={3} titre="La balise" y={240} />
  </AbsoluteFill>
);
