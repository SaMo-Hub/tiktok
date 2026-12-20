// « Le sac » · épisode 4 — « Voiture deux » (suite du vote GARDER). Script : episodes/2026-11-16-1-sac-e04/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-16-1-sac-e04/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {AUBE, BILLET, MARQUE, NUIT, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Sac} from "../decors/Objets";
import {BusteToi, TeteToi, ToiDebout} from "../persos/Toi";
import {Ferrand} from "../persos/Ferrand";
import {Vendeur} from "../persos/Vendeur";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {BulleRecue, EnteteConversation, entree, GrandTelephone, jaugeA, Pilule, Zoom} from "./commun";
import {PorteFermee} from "./SacE02";
import {led, SacBalise, Train} from "./SacE03";

export const DOSSIER_SAC_E04 = "2026-11-16-1-sac-e04";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_SAC_E04 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_SAC_E04 / 30;
export const T_COUVERTURE_SAC_E04 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;
/** Instant d'un mot relatif au début de sa ligne. */
const rel = (n: number, mot: string, depuis = n) => A.mot(n, mot) - A.debut(depuis);

export const Scene: React.FC<{children: React.ReactNode; fond?: string; style?: React.CSSProperties}> = ({children, fond = NUIT.mur, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond, ...style}}>
    {children}
  </svg>
);

/** Rangée de pilules (sous le HUD par défaut). */
export const Haut: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 470}) => (
  <div style={{position: "absolute", top, left: 40, width: 1000, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22}}>{children}</div>
);

/** Bulle de parole (HTML) d'un personnage présent, pointe vers le bas. */
export const Bulle: React.FC<{texte: React.ReactNode; t: number; t0: number; x: number; y: number; largeur?: number; taille?: number; queue?: number}> = ({
  texte,
  t,
  t0,
  x,
  y,
  largeur = 620,
  taille = 54,
  queue = 0.5,
}) => {
  if (t < t0) return null;
  const k = pop(t, t0, 0.3);
  return (
    <div
      style={{
        position: "absolute",
        left: x - largeur / 2,
        top: y,
        width: largeur,
        padding: "22px 30px",
        boxSizing: "border-box",
        borderRadius: 34,
        background: MARQUE.papier,
        border: `6px solid ${MARQUE.encre}`,
        color: MARQUE.encre,
        fontFamily: POLICE,
        fontSize: taille,
        fontWeight: 900,
        lineHeight: 1.1,
        textAlign: "center",
        transform: `scale(${0.6 + 0.4 * k})`,
        transformOrigin: `${queue * 100}% 100%`,
        opacity: Math.min(1, k * 2),
      }}
    >
      {texte}
      <div
        style={{
          position: "absolute",
          left: `calc(${queue * 100}% - 22px)`,
          bottom: -34,
          width: 0,
          height: 0,
          borderLeft: "22px solid transparent",
          borderRight: "22px solid transparent",
          borderTop: `34px solid ${MARQUE.encre}`,
        }}
      />
    </div>
  );
};

// ------------------------------------------------------------------ DÉCORS DE L'ÉPISODE
/** Le paysage qui défile derrière la vitre : ciel d'aube, collines, champs, poteaux (défilement sur `T`). */
export const Paysage: React.FC<{T: number; x: number; y: number; w: number; h: number; vitesse?: number}> = ({T, x, y, w, h, vitesse = 520}) => {
  const id = `paysage${Math.round(x)}${Math.round(y)}`;
  const decale = (base: number, v: number, periode: number) => (((base - T * v) % periode) + periode) % periode;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} rx={36} />
        </clipPath>
        <linearGradient id={`${id}ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={AUBE.cielHaut} />
          <stop offset="0.6" stopColor={AUBE.cielMilieu} />
          <stop offset="1" stopColor={AUBE.cielBas} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}ciel)`} />
        <circle cx={x + w * 0.72} cy={y + h * 0.62} r={60} fill={AUBE.soleil} opacity={0.9} />
        {/* collines lointaines, lentes */}
        {[0, 1, 2, 3].map((i) => {
          const cx = x + decale(i * 420, vitesse * 0.15, 1680) - 300;
          return <ellipse key={i} cx={cx} cy={y + h * 0.78} rx={320} ry={110} fill="#6E7A9E" />;
        })}
        {/* champs */}
        <rect x={x} y={y + h * 0.74} width={w} height={h * 0.26} fill="#7E8F5E" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={x + decale(i * 260, vitesse * 0.5, 1560) - 200} y={y + h * 0.8} width={150} height={h * 0.2} fill="#93A56C" />
        ))}
        {/* poteaux de caténaire, rapides */}
        {[0, 1, 2].map((i) => {
          const px = x + decale(i * 520, vitesse * 1.6, 1560) - 200;
          return <rect key={i} x={px} y={y - 10} width={22} height={h + 20} fill="#2B2F45" />;
        })}
      </g>
      <rect x={x} y={y} width={w} height={h} rx={36} fill="none" stroke={C} strokeWidth={TRAIT + 6} />
      <rect x={x} y={y} width={w} height={h} rx={36} fill="none" stroke="#B9BED0" strokeWidth={8} />
    </g>
  );
};

/**
 * L'intérieur de la voiture 6, vu de l'allée : grande vitre, deux sièges face à face, la tablette au premier plan.
 * `gauche` / `droite` : ce qui est assis (dessiné entre les sièges et la tablette) ; `surTable` : objets posés.
 */
export const Compartiment: React.FC<{T: number; gauche?: React.ReactNode; droite?: React.ReactNode; surTable?: React.ReactNode; reflet?: React.ReactNode}> = ({
  T,
  gauche,
  droite,
  surTable,
  reflet,
}) => (
  <g>
    <rect width={1080} height={1920} fill="#3F4870" />
    {/* porte-bagages */}
    <rect x={0} y={300} width={1080} height={26} fill="#8C93AA" stroke={C} strokeWidth={TRAIT} />
    {Array.from({length: 18}).map((_, i) => (
      <line key={i} x1={i * 64} x2={i * 64} y1={326} y2={380} stroke="#8C93AA" strokeWidth={6} />
    ))}
    <rect x={0} y={376} width={1080} height={12} fill="#8C93AA" />
    <Paysage T={T} x={110} y={470} w={860} h={430} />
    {reflet && <g opacity={0.35}>{reflet}</g>}
    {/* sièges */}
    {[
      [80, "#2E7A86"],
      [620, "#2E7A86"],
    ].map(([x, c]) => (
      <g key={x as number}>
        <rect x={x as number} y={660} width={380} height={640} rx={60} fill={c as string} stroke={C} strokeWidth={TRAIT} />
        <rect x={(x as number) + 30} y={680} width={320} height={90} rx={30} fill="#E9E6F0" stroke={C} strokeWidth={TRAIT - 1} />
        <rect x={(x as number) + 40} y={800} width={300} height={480} rx={40} fill="#276A75" />
      </g>
    ))}
    {gauche}
    {droite}
    {/* tablette */}
    <path d="M 40,1170 L 1040,1170 L 1080,1260 L 0,1260 Z" fill="#9A9DB0" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={0} y={1260} width={1080} height={30} fill="#6E7186" stroke={C} strokeWidth={TRAIT} />
    <rect x={0} y={1290} width={1080} height={630} fill="#2A2840" />
    {surTable}
  </g>
);

/** Les toilettes du train : inox, miroir, petite vitre dépolie qui ne s'ouvre pas, trappe de poubelle. */
const Toilettes: React.FC<{T: number; devant?: React.ReactNode; bloquee?: number}> = ({devant, bloquee = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#9AA1B5" />
    {Array.from({length: 6}).map((_, i) => (
      <line key={i} x1={i * 200 + 60} x2={i * 200 + 60} y1={0} y2={1300} stroke="#868DA2" strokeWidth={6} />
    ))}
    {/* vitre dépolie, en haut à droite, avec son autocollant */}
    <rect x={640} y={500} width={320} height={230} rx={24} fill="#D9E3EE" stroke={C} strokeWidth={TRAIT + 2} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={680 + i * 90} x2={720 + i * 90} y1={530} y2={700} stroke="#FFFFFF" strokeWidth={10} opacity={0.6} />
    ))}
    <g transform="translate(900,540)">
      <circle r={30} fill="#FFFFFF" stroke={MARQUE.alerte} strokeWidth={8} />
      <line x1={-20} y1={20} x2={20} y2={-20} stroke={MARQUE.alerte} strokeWidth={8} />
    </g>
    {bloquee > 0 && (
      <g opacity={bloquee}>
        <rect x={640} y={500} width={320} height={230} rx={24} fill="none" stroke={MARQUE.alerte} strokeWidth={10} />
      </g>
    )}
    {/* miroir */}
    <rect x={110} y={500} width={420} height={360} rx={20} fill="#BFD7E8" stroke={C} strokeWidth={TRAIT + 2} />
    <line x1={170} x2={290} y1={820} y2={540} stroke="#FFFFFF" strokeWidth={14} opacity={0.5} />
    {/* lavabo */}
    <path d="M 100,920 L 540,920 C 520,1020 440,1050 320,1050 C 200,1050 120,1020 100,920 Z" fill="#D6DAE4" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={300} y={880} width={40} height={50} rx={8} fill="#6E7186" stroke={C} strokeWidth={4} />
    {/* trappe de poubelle */}
    <rect x={660} y={900} width={280} height={300} rx={16} fill="#7C8398" stroke={C} strokeWidth={TRAIT} />
    <rect x={690} y={930} width={220} height={60} rx={10} fill="#5E6478" stroke={C} strokeWidth={4} />
    <path d="M 770,1060 L 830,1060 L 822,1140 L 778,1140 Z M 760,1050 L 840,1050" fill="none" stroke="#DDE1EA" strokeWidth={8} strokeLinejoin="round" />
    {/* sol */}
    <rect x={0} y={1300} width={1080} height={620} fill="#5E6478" />
    {Array.from({length: 10}).map((_, i) => (
      <circle key={i} cx={60 + i * 110} cy={1360 + (i % 3) * 60} r={10} fill="#535970" />
    ))}
    {devant}
  </g>
);

/** Le couloir de la voiture, en perspective, jusqu'à la porte de la voiture suivante ; `dans` = qui est derrière la vitre. */
export const Couloir: React.FC<{dans?: React.ReactNode}> = ({dans}) => {
  const fuite = {x: 540, y: 820};
  const rangs = [0.28, 0.4, 0.55, 0.75, 1.0, 1.32];
  return (
    <g>
      <rect width={1080} height={1920} fill="#3F4870" />
      {/* plafond, lumières */}
      <path d={`M 0,0 L 1080,0 L ${fuite.x + 90},${fuite.y - 190} L ${fuite.x - 90},${fuite.y - 190} Z`} fill="#4E5A86" />
      {rangs.map((d) => (
        <rect key={d} x={fuite.x - 60 * d} y={fuite.y - 190 - 340 * (d - 0.2)} width={120 * d} height={14 * d} rx={6 * d} fill="#E9F2FF" opacity={0.85} />
      ))}
      {/* sol de l'allée */}
      <path d={`M 230,1920 L 850,1920 L ${fuite.x + 70},${fuite.y + 90} L ${fuite.x - 70},${fuite.y + 90} Z`} fill="#5A4A5E" />
      {/* porte du fond : voiture 2 */}
      <rect x={fuite.x - 110} y={fuite.y - 190} width={220} height={280} fill="#8C93AA" stroke={C} strokeWidth={TRAIT} />
      <rect x={fuite.x - 80} y={fuite.y - 160} width={160} height={150} rx={10} fill="#C9D4E2" stroke={C} strokeWidth={4} />
      <svg x={fuite.x - 80} y={fuite.y - 160} width={160} height={150} viewBox={`${fuite.x - 80} ${fuite.y - 160} 160 150`} overflow="hidden">
        <rect x={fuite.x - 80} y={fuite.y - 160} width={160} height={150} fill="#AEB9CC" />
        {dans}
      </svg>
      <rect x={fuite.x - 80} y={fuite.y - 160} width={160} height={150} rx={10} fill="none" stroke={C} strokeWidth={4} />
      {/* dossiers des sièges, de loin à près */}
      {rangs.map((d) =>
        [-1, 1].map((s) => {
          const w = 300 * d;
          const h = 420 * d;
          const cx = fuite.x + s * (90 + 300 * d);
          const top = fuite.y - 120 * d;
          return (
            <g key={`${d}${s}`}>
              <rect x={cx - w / 2} y={top} width={w} height={h} rx={40 * d} fill="#2E7A86" stroke={C} strokeWidth={TRAIT * Math.min(1, d + 0.3)} />
              <rect x={cx - w / 2 + 16 * d} y={top + 14 * d} width={w - 32 * d} height={70 * d} rx={22 * d} fill="#E9E6F0" />
            </g>
          );
        }),
      )}
    </g>
  );
};

/** La balise, en gros plan : boîtier noir, lumière rouge, « GPS ». Centre (0,0), 400×240 à l'échelle 1. */
const Balise: React.FC<{T: number; s?: number}> = ({T, s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle r={230} fill={MARQUE.alerte} opacity={0.1 + 0.18 * led(T)} />
    <rect x={-200} y={-120} width={400} height={240} rx={40} fill="#3A3D4E" stroke={C} strokeWidth={TRAIT + 3} />
    <rect x={-160} y={-80} width={140} height={22} rx={11} fill="#5A5C6E" />
    <circle cx={110} cy={0} r={34} fill={MARQUE.alerte} opacity={led(T)} stroke={C} strokeWidth={5} />
    <text x={-90} y={60} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={44} fill="#9A9CB0">
      GPS
    </text>
  </g>
);

/** La carte de police (HTML), recto : bandeau bleu, nom ; `surligne` 0..1 souligne le nom. */
export const CartePolice: React.FC<{k: number; surligne?: number; style?: React.CSSProperties}> = ({k, surligne = 0, style}) => (
  <div
    style={{
      position: "absolute",
      width: 800,
      height: 480,
      borderRadius: 28,
      background: MARQUE.papier,
      border: `8px solid ${MARQUE.encre}`,
      boxShadow: "0 24px 0 rgba(0,0,0,0.35)",
      overflow: "hidden",
      fontFamily: POLICE,
      opacity: Math.min(1, k * 2),
      ...style,
    }}
  >
    <div style={{height: 130, background: "#22408A", color: MARQUE.papier, fontSize: 64, fontWeight: 900, letterSpacing: 4, display: "flex", alignItems: "center", justifyContent: "center"}}>
      POLICE JUDICIAIRE
    </div>
    <div style={{padding: "40px 50px", color: MARQUE.encre}}>
      <div style={{fontSize: 56, fontWeight: 900, position: "relative", display: "inline-block"}}>
        Capitaine A. Ferrand
        <div style={{position: "absolute", left: 0, bottom: -4, height: 10, borderRadius: 5, background: MARQUE.alerte, width: `${100 * surligne}%`}} />
      </div>
      <div style={{fontSize: 36, fontWeight: 700, color: "#6B6780", marginTop: 14}}>Brigade financière</div>
      <div style={{fontSize: 36, fontWeight: 700, color: "#6B6780", marginTop: 8}}>Tél. 06 •• •• •• ••</div>
    </div>
  </div>
);

/** Toi assis à gauche (buste), Ferrand assise à droite. */
export const ToiAssis: React.FC<{t: number; expression: Parameters<typeof BusteToi>[0]["expression"]; regard?: [number, number]; x?: number}> = ({t, expression, regard = [0.8, 0], x = 280}) => (
  <g transform={`translate(${x},905) scale(0.62)`}>
    <BusteToi expression={expression} regard={regard} ouverture={clignement(t, 2.9)} />
  </g>
);
export const FerrandAssise: React.FC<{t: number; regard?: [number, number]; bouche?: "plat" | "parle" | "coin"; sourcil?: number; main?: "aucune" | "carte"; x?: number}> = ({
  t,
  regard = [-0.8, 0.2],
  bouche = "plat",
  sourcil = 0,
  main = "aucune",
  x = 810,
}) => (
  <g transform={`translate(${x},${930}) scale(0.62)`}>
    <Ferrand regard={regard} ouverture={clignement(t, 4.1, 1.3)} bouche={bouche} parle={0.3 + 0.7 * Math.abs(Math.sin(t * 11))} sourcil={sourcil} main={main} />
  </g>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Votre sac clignote. » — la dame d'en face, la lumière rouge sur la tablette
    debut: 0,
    nom: "accroche",
    rendu: ({t, T}) => (
      <>
        <Scene>
          <Zoom s={1.35 - 0.12 * prog(t, 0, 1.7, ease.sortie)} cx={600} cy={1050}>
            <Compartiment
              T={T}
              gauche={<ToiAssis t={t} expression="choque" regard={[0.6, 0.6]} />}
              droite={<FerrandAssise t={t} regard={[-0.9, 0.9]} bouche={t < 1.5 ? "parle" : "plat"} />}
              surTable={<SacBalise T={T} x={420} y={1130} s={0.36} halo={1.8} ouvert={false} />}
            />
          </Zoom>
        </Scene>
        <Bulle texte="Votre sac clignote." t={t} t0={0.05} x={760} y={560} largeur={560} taille={60} queue={0.6} />
      </>
    ),
  },
  {
    // 1 · « La dame en face de toi fixe ton sac. Train pour Bruxelles, voiture six. »
    debut: A.debut(1),
    nom: "voiture-six",
    rendu: ({t, T}) => (
      <>
        <Scene>
          <Zoom s={entree(t)} cx={540} cy={960}>
            <Compartiment
              T={T}
              gauche={<ToiAssis t={t} expression={t < rel(1, "Train") ? "inquiet" : "mefiant"} regard={[0.9, 0.3]} />}
              droite={<FerrandAssise t={t} regard={[-0.9, 0.9]} />}
              surTable={<SacBalise T={T} x={420} y={1130} s={0.36} halo={1.2} ouvert={false} />}
            />
          </Zoom>
        </Scene>
        <Haut>
          <Pilule texte="VOUS AVEZ CHOISI : GARDER" t={t} t0={0.05} couleur={MARQUE.choixB} taille={46} />
          <Pilule texte="→ BRUXELLES" t={t} t0={rel(1, "Bruxelles,")} couleur={MARQUE.choixA} taille={46} />
          <Pilule texte="VOITURE 6" t={t} t0={rel(1, "voiture")} couleur={MARQUE.papier} taille={46} />
        </Haut>
      </>
    ),
  },
  {
    // 2 · « Tu as gardé les deux millions. Et la balise avec. » — gros plan sur le sac, la lumière rouge
    debut: A.debut(2),
    nom: "gros-plan-sac",
    rendu: ({t, T}) => {
      const tBal = rel(2, "balise");
      const z = 1 + 0.25 * prog(t, tBal - 0.2, tBal + 0.6, ease.sortie);
      return (
        <>
          <Scene fond="#2A2840">
            <Zoom s={z} cx={690} cy={930}>
              <rect width={1080} height={1920} fill="#3F4870" />
              <rect x={0} y={1060} width={1080} height={860} fill="#9A9DB0" stroke={C} strokeWidth={TRAIT} />
              <SacBalise T={T} x={540} y={940} s={1.15} halo={1.4} ouvert plein={1} />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="2 000 000 €" t={t} t0={rel(2, "deux")} couleur={MARQUE.argent} taille={58} />
            <Pilule texte="+ 1 BALISE" t={t} t0={tBal} couleur={MARQUE.alerte} taille={58} />
          </Haut>
        </>
      );
    },
  },
  {
    // 3 · « Tu t'enfermes dans les toilettes. Tu déchires la doublure. »
    debut: A.debut(3),
    nom: "toilettes",
    rendu: ({t, T}) => {
      const tDech = rel(3, "déchires");
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <Toilettes
                T={T}
                devant={
                  <g transform={`translate(${380 + (t > tDech ? secousse(t, 6, 40).x : 0)},960) scale(0.56)`}>
                    <ToiDebout expression={t < tDech ? "mefiant" : "decide"} pose="sac" regard={[0.6, 0.8]} ouverture={clignement(t, 2.6)} objet={<SacBalise T={T} s={0.5} y={90} halo={0.6} />} />
                  </g>
                }
              />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="OCCUPÉ" t={t} t0={rel(3, "toilettes.") + 0.2} couleur={MARQUE.alerte} taille={52} />
            <Pilule texte="CRAAAC" t={t} t0={tDech + 0.2} couleur={MARQUE.choixA} taille={52} />
          </Haut>
        </>
      );
    },
  },
  {
    // 4 · « Une petite boîte noire, une lumière rouge. Tu tires. Les fils cèdent. »
    debut: A.debut(4),
    nom: "arrache",
    rendu: ({t, T}) => {
      const tTire = rel(4, "tires.");
      const tCede = rel(4, "cèdent.");
      const monte = prog(t, tTire, tCede + 0.3, ease.douce);
      const casse = t >= tCede;
      const by = 1060 - 260 * monte + (casse ? -60 * prog(t, tCede, tCede + 0.25, ease.sortie) : 0);
      return (
        <>
          <Scene fond={BILLET.sac}>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <rect width={1080} height={1920} fill={BILLET.sac} />
              {Array.from({length: 40}).map((_, i) => (
                <line key={i} x1={i * 60 - 600} x2={i * 60 + 400} y1={0} y2={1920} stroke={BILLET.sacClair} strokeWidth={6} opacity={0.5} />
              ))}
              {/* doublure déchirée */}
              <path d="M 160,1180 L 260,1150 L 330,1200 L 430,1140 L 540,1210 L 650,1140 L 760,1200 L 850,1150 L 940,1190 L 940,1500 L 160,1500 Z" fill="#14141A" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
              {/* fils : tendus, puis cassés */}
              <g stroke={BILLET.zip} strokeWidth={8} strokeLinecap="round">
                {[-150, -60, 60, 150].map((dx, i) =>
                  casse ? (
                    <path key={i} d={`M ${540 + dx},1190 q ${10 * (i - 1.5)},-40 ${-6 * (i - 1.5)},-70`} fill="none" />
                  ) : (
                    <line key={i} x1={540 + dx} y1={1190} x2={540 + dx * 0.7} y2={by + 100} />
                  ),
                )}
              </g>
              <g transform={`translate(540,${by}) rotate(${casse ? -6 : ondule(t, 3, 0.3)})`}>
                <Balise T={T} s={0.95} />
              </g>
              {/* la main qui tire */}
              <path d={`M 1100,${by - 400} Q 900,${by - 300} ${700},${by - 90}`} stroke={C} strokeWidth={96} strokeLinecap="round" fill="none" />
              <path d={`M 1100,${by - 400} Q 900,${by - 300} ${700},${by - 90}`} stroke={PERSO.blouson} strokeWidth={84} strokeLinecap="round" fill="none" />
              <circle cx={680} cy={by - 80} r={52} fill={PERSO.peau} stroke={C} strokeWidth={TRAIT} />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="LA BALISE" t={t} t0={0.1} couleur={MARQUE.alerte} taille={58} />
          </Haut>
        </>
      );
    },
  },
  {
    // 5 · « La fenêtre ne s'ouvre pas. Alors, poubelle. »
    debut: A.debut(5),
    nom: "poubelle",
    rendu: ({t, T}) => {
      const tPas = rel(5, "pas.");
      const tPoub = rel(5, "poubelle.");
      if (t < tPoub - 0.15) {
        // toi qui pousses la vitre, en vain
        const pousse = ondule(t, 8, 0.25);
        return (
          <>
            <Scene>
              <Zoom s={1.25} cx={700} cy={800}>
                <Toilettes
                  T={T}
                  bloquee={prog(t, tPas, tPas + 0.2)}
                  devant={
                    <g transform={`translate(${640 + pousse},1000) scale(0.56)`}>
                      <ToiDebout expression={t < tPas ? "decide" : "panique"} pose="telephone" regard={[0.8, -0.8]} ouverture={1} objet={<Balise T={T} s={0.22} />} />
                    </g>
                  }
                />
              </Zoom>
            </Scene>
            <Haut>
              <Pilule texte="BLOQUÉE" t={t} t0={tPas} couleur={MARQUE.alerte} taille={58} />
            </Haut>
          </>
        );
      }
      // la trappe de la poubelle : la balise tombe dedans, la lumière rouge passe encore par la fente
      const u = t - (tPoub - 0.15);
      const chute = prog(u, 0, 0.35, ease.entree);
      const trappe = Math.sin(Math.min(1, u / 0.6) * Math.PI) * 30;
      return (
        <>
          <Scene>
            <Zoom s={2.2} cx={800} cy={1000}>
              <Toilettes T={T} />
              {chute < 1 && (
                <g transform={`translate(800,${900 + 140 * chute}) rotate(${40 * chute})`}>
                  <Balise T={T} s={0.18} />
                </g>
              )}
              <g transform={`rotate(${trappe},800,930)`}>
                <rect x={690} y={930} width={220} height={60} rx={10} fill="#5E6478" stroke={C} strokeWidth={4} />
              </g>
              {chute >= 1 && <rect x={700} y={985} width={200} height={8} rx={4} fill={MARQUE.alerte} opacity={0.3 + 0.6 * led(T)} />}
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="POUBELLE" t={t} t0={tPoub} couleur={MARQUE.argent} taille={60} />
          </Haut>
        </>
      );
    },
  },
  {
    // 6-8 · « Ton téléphone vibre. C'est lui. » « Tu l'as trouvée ? Bravo. » « Trop tard. »
    debut: A.debut(6),
    nom: "messages",
    rendu: ({t}) => {
      const t7 = A.debut(7) - A.debut(6);
      const tBravo = rel(7, "Bravo.", 6);
      const t8 = A.debut(8) - A.debut(6);
      const s = t < 0.8 ? secousse(t, 10, 50).x : 0;
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={420} secousse={s}>
            <EnteteConversation nom="Numéro inconnu" sous="maintenant" />
            <div style={{position: "absolute", top: 190, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <div style={{opacity: 0.4, display: "flex", flexDirection: "column", gap: 22}}>
                <BulleRecue t={1} t0={0} texte="Les numéros se suivent." />
              </div>
              <BulleRecue t={t} t0={t7} texte="Tu l'as trouvée ?" />
              <BulleRecue t={t} t0={tBravo} texte="Bravo." />
              <BulleRecue t={t} t0={t8} texte="Trop tard." fort />
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 9 · « Et ce train va passer la frontière. » — dehors, le train file vers le panneau BELGIQUE
    debut: A.debut(9),
    nom: "frontiere",
    rendu: ({t, T}) => {
      const nez = entre(t, 0, A.debut(10) - A.debut(9), 1100, -700, ease.lineaire);
      return (
        <>
          <Scene fond={AUBE.cielHaut}>
            <Paysage T={T} x={-40} y={-40} w={1160} h={1360} vitesse={120} />
            <rect x={0} y={1180} width={1080} height={740} fill="#6E7A50" />
            <rect x={0} y={1170} width={1080} height={22} fill="#4A4A55" />
            {/* panneau de frontière */}
            <g transform="translate(260,860)">
              <rect x={-8} y={0} width={16} height={330} fill="#6B6780" />
              <rect x={-190} y={-170} width={380} height={190} rx={16} fill="#22408A" stroke={C} strokeWidth={TRAIT} />
              {Array.from({length: 12}).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <circle key={i} cx={-120 + Math.cos(a) * 44} cy={-75 + Math.sin(a) * 44} r={8} fill="#FFD84A" />;
              })}
              <text x={60} y={-80} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={42} fill={MARQUE.papier}>
                BELGIQUE
              </text>
              <text x={60} y={-28} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={34} fill={MARQUE.papier}>
                BELGIË
              </text>
            </g>
            <g transform="translate(0,420) scale(0.7)">
              <Train x={nez / 0.7} />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="LA FRONTIÈRE" t={t} t0={rel(9, "frontière.")} couleur={MARQUE.choixA} taille={58} />
          </Haut>
        </>
      );
    },
  },
  {
    // 10-12 · la carte « contrôle »
    debut: A.debut(10),
    nom: "carte-controle",
    rendu: ({T}) => {
      const etapes = [
        {
          t0: A.debut(10),
          grand: "Train international : tes papiers",
          fort: "tes papiers",
          detail: "Près de la frontière, la police peut contrôler ton identité. Même sans soupçon.",
          source: "justice.fr · service-public.gouv.fr (C. proc. pén., art. 78-2)",
        },
        {
          t0: A.debut(11),
          grand: "La douane fouille, à toute heure",
          fort: "à toute heure",
          detail: "Bagages et voyageurs, entre la frontière et le premier arrêt.",
          source: "senat.fr · justice.gouv.fr (C. douanes, art. 60-1)",
        },
        {t0: A.debut(12), grand: "Ton justificatif : 15 €", fort: "15 €", detail: "L'annonce du sac de sport. Effacée par le vendeur.", source: "rappel de l'épisode 1"},
      ];
      let i = 0;
      etapes.forEach((e, k) => {
        if (T >= e.t0) i = k;
      });
      const e = etapes[i];
      const t = T - e.t0;
      const tEff = A.mot(12, "Effacée.") - e.t0;
      return (
        <>
          <CarteChiffre
            t={t}
            chapitre="3 · Le contrôle"
            grand={e.grand}
            fort={e.fort}
            detail={e.detail}
            source={e.source}
            illustration={
              i === 0 ? (
                <g>
                  {/* ta carte d'identité, et la casquette de police */}
                  <g transform="rotate(-5,230,190)">
                    <rect x={70} y={80} width={320} height={210} rx={18} fill="#DCE6F2" stroke={C} strokeWidth={5} />
                    <rect x={70} y={80} width={320} height={44} rx={16} fill="#22408A" />
                    <rect x={92} y={140} width={110} height={130} rx={8} fill="#F6F1E7" stroke={C} strokeWidth={3} />
                    <g transform="translate(147,215) scale(0.28)">
                      <TeteToi expression="inquiet" />
                    </g>
                    {[150, 180, 210, 240].map((y) => (
                      <rect key={y} x={222} y={y} width={y === 240 ? 90 : 140} height={12} rx={6} fill="#9AA6BC" />
                    ))}
                  </g>
                  <g transform={`translate(480,150) scale(${0.9 + 0.1 * pop(t, 0.2, 0.4)})`}>
                    <path d="M -90,30 C -90,-50 90,-50 90,30 Z" fill="#1F2F66" stroke={C} strokeWidth={5} />
                    <path d="M -110,30 L 110,30 L 90,60 L -90,60 Z" fill="#141E44" stroke={C} strokeWidth={5} strokeLinejoin="round" />
                    <circle cx={0} cy={-2} r={18} fill="#E8C766" stroke={C} strokeWidth={4} />
                    <text x={0} y={120} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={40} fill="#22408A">
                      POLICE
                    </text>
                  </g>
                </g>
              ) : i === 1 ? (
                <g>
                  {/* le sac ouvert, la lampe torche de la douane */}
                  <path d={`M 560,40 L ${300 + ondule(t, 30, 1.4)},230 L ${420 + ondule(t, 30, 1.4)},300 Z`} fill="#FFE9A8" opacity={0.5} />
                  <rect x={520} y={20} width={70} height={40} rx={10} fill="#3A3D4E" stroke={C} strokeWidth={4} transform="rotate(30,555,40)" />
                  <Sac x={300} y={250} s={0.42} ouvert plein={1} />
                  <rect x={30} y={30} width={240} height={70} rx={12} fill="#22408A" stroke={C} strokeWidth={4} />
                  <text x={150} y={80} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={44} fill={MARQUE.papier}>
                    DOUANE
                  </text>
                </g>
              ) : (
                <g>
                  {/* l'annonce : un sac de sport à 15 € */}
                  <g transform="rotate(-3,300,180)">
                    <rect x={130} y={20} width={340} height={320} rx={22} fill="#FFFFFF" stroke={C} strokeWidth={5} />
                    <rect x={150} y={40} width={300} height={170} rx={12} fill="#E3E0EA" />
                    <Sac x={300} y={130} s={0.36} ouvert={false} />
                    <text x={160} y={258} fontFamily={POLICE} fontWeight={800} fontSize={30} fill={MARQUE.encre}>
                      Sac de sport, usé
                    </text>
                    <text x={160} y={310} fontFamily={POLICE} fontWeight={900} fontSize={44} fill={MARQUE.argentFonce}>
                      15 €
                    </text>
                  </g>
                  {t >= tEff && (
                    <g transform={`translate(300,180) rotate(-14) scale(${1.6 - 0.6 * prog(t, tEff, tEff + 0.18, ease.sortie)})`} opacity={prog(t, tEff, tEff + 0.18)}>
                      <rect x={-200} y={-50} width={400} height={100} rx={14} fill="rgba(246,241,231,0.9)" stroke={MARQUE.alerte} strokeWidth={10} />
                      <text x={0} y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={62} fill={MARQUE.alerte} letterSpacing={4}>
                        EFFACÉE
                      </text>
                    </g>
                  )}
                </g>
              )
            }
          />
        </>
      );
    },
  },
  {
    // 13 · « Tu reviens à ta place. La dame est toujours là. »
    debut: A.debut(13),
    nom: "retour",
    rendu: ({t, T}) => {
      const tDame = rel(13, "dame");
      return (
        <>
          <Scene>
            <Zoom s={entree(t)} cx={540} cy={960}>
              <Compartiment
                T={T}
                gauche={<ToiAssis t={t} expression={t < tDame ? "soulage" : "mefiant"} regard={[0.9, 0.1]} x={entre(t, 0, 0.5, 120, 280, ease.sortie)} />}
                droite={<FerrandAssise t={t} regard={[-0.9, 0]} bouche="coin" />}
                surTable={<Sac x={430} y={1130} s={0.36} ouvert={false} />}
              />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="SANS BALISE" t={t} t0={0.1} couleur={MARQUE.argent} taille={50} />
            <Pilule texte="ELLE, TOUJOURS LÀ" t={t} t0={tDame} couleur={MARQUE.choixA} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 14-15 · « Elle pose une carte sur la tablette. Police judiciaire. » « Capitaine Ferrand. Celle de la carte glissée sous ta porte. »
    debut: A.debut(14),
    nom: "carte-police",
    rendu: ({t}) => {
      const tCarte = rel(14, "carte");
      const tPJ = rel(14, "Police");
      const tNom = rel(15, "Ferrand.", 14);
      const tCelle = rel(15, "Celle", 14);
      const glisse = prog(t, tCarte - 0.1, tCarte + 0.5, ease.sortie);
      const k = pop(t, tPJ - 0.2, 0.4);
      return (
        <AbsoluteFill style={{background: "#9A9DB0"}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
            <rect width={1080} height={1920} fill="#9A9DB0" />
            {Array.from({length: 12}).map((_, i) => (
              <line key={i} x1={0} x2={1080} y1={480 + i * 90} y2={480 + i * 90} stroke="#8E91A4" strokeWidth={4} />
            ))}
            {/* la main de Ferrand qui pousse la carte */}
            <path d={`M 1200,${560 - 20 * glisse} Q 1000,${640} ${960 - 140 * glisse},${760}`} stroke={C} strokeWidth={96} strokeLinecap="round" fill="none" />
            <path d={`M 1200,${560 - 20 * glisse} Q 1000,${640} ${960 - 140 * glisse},${760}`} stroke="#C9A66B" strokeWidth={84} strokeLinecap="round" fill="none" />
            <circle cx={940 - 140 * glisse} cy={770} r={46} fill="#E2B08C" stroke={C} strokeWidth={TRAIT} />
          </svg>
          {t < tPJ - 0.2 ? (
            <div style={{position: "absolute", left: 540 - 400 + 300 * (1 - glisse), top: 620, transform: "scale(0.6) rotate(-6deg)", opacity: glisse}}>
              <div style={{width: 800, height: 480, borderRadius: 28, background: "#22408A", border: `8px solid ${MARQUE.encre}`}} />
            </div>
          ) : (
            <CartePolice k={k} surligne={prog(t, tNom, tNom + 0.5, ease.sortie)} style={{left: 140, top: 620, transform: `rotate(${-6 + 4 * k}deg) scale(${0.7 + 0.3 * k})`}} />
          )}
          {t >= tCelle && (
            <div
              style={{
                position: "absolute",
                left: 640,
                top: 1060,
                width: 340,
                height: 300,
                borderRadius: 24,
                border: `8px solid ${MARQUE.encre}`,
                overflow: "hidden",
                transform: `rotate(5deg) scale(${pop(t, tCelle, 0.35)})`,
                background: NUIT.mur,
              }}
            >
              <svg width={340} height={300} viewBox="240 640 600 530">
                <PorteFermee carte={1} />
              </svg>
              <div style={{position: "absolute", top: 10, left: 0, right: 0, textAlign: "center", fontFamily: POLICE, fontSize: 30, fontWeight: 900, color: MARQUE.choixA}}>ÉPISODE 2</div>
            </div>
          )}
          <Haut top={470}>
            <Pilule texte="ELLE." t={t} t0={tNom} couleur={MARQUE.alerte} taille={56} />
          </Haut>
        </AbsoluteFill>
      );
    },
  },
  {
    // 16 · « Vous ne m'avez pas appelée. Alors je suis montée. »
    debut: A.debut(16),
    nom: "montee",
    rendu: ({t, T}) => {
      const tAlors = rel(16, "Alors");
      return (
        <>
          <Scene>
            <Zoom s={1.45} cx={760} cy={1000}>
              <Compartiment
                T={T}
                gauche={<ToiAssis t={t} expression="choque" regard={[0.9, 0]} />}
                droite={<FerrandAssise t={t} regard={[-0.9, 0]} bouche={t < 2.4 ? "parle" : "coin"} sourcil={prog(t, tAlors, tAlors + 0.3)} />}
                surTable={<Sac x={430} y={1130} s={0.36} ouvert={false} />}
              />
            </Zoom>
          </Scene>
          <Bulle texte="Vous ne m'avez pas appelée." t={t} t0={0.05} x={560} y={470} largeur={700} taille={54} queue={0.75} />
          <Bulle texte="Alors je suis montée." t={t} t0={tAlors} x={560} y={650} largeur={620} taille={54} queue={0.75} />
        </>
      );
    },
  },
  {
    // 17 · « Sauf que ce train, tu ne l'as dit à personne. »
    debut: A.debut(17),
    nom: "personne",
    rendu: ({t}) => {
      const tPers = rel(17, "personne.");
      return (
        <>
          <Scene fond="#2A2840">
            <rect width={1080} height={1920} fill="#2A2840" />
            <circle cx={540} cy={960} r={520} fill="#3F4870" />
            <g transform={`translate(540,${1000}) scale(${1.25 * entree(t)})`}>
              <BusteToi expression="mefiant" regard={[0.9, 0]} ouverture={clignement(t, 2.4)} />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="TON TRAIN ?" t={t} t0={0.15} couleur={MARQUE.choixA} taille={56} />
            <Pilule texte="DIT À PERSONNE" t={t} t0={tPers} couleur={MARQUE.alerte} taille={56} />
          </Haut>
        </>
      );
    },
  },
  {
    // 18 · « Elle se penche. « Il est dans ce train. Voiture deux. » »
    debut: A.debut(18),
    nom: "elle-se-penche",
    rendu: ({t, T}) => {
      const tIl = rel(18, "Il");
      const tV = rel(18, "Voiture");
      const penche = prog(t, 0, 0.8, ease.douce);
      return (
        <>
          <Scene>
            <rect width={1080} height={1920} fill="#3F4870" />
            <Paysage T={T} x={60} y={470} w={960} h={520} />
            <g transform={`translate(${560 - 40 * penche},${1010 + 30 * penche}) scale(${1.05 + 0.15 * penche}) rotate(${-8 * penche})`}>
              <Ferrand regard={[0, 0.2]} ouverture={clignement(t, 4.3)} bouche={t > tIl && t < tV + 0.8 ? "parle" : "plat"} parle={0.3 + 0.6 * Math.abs(Math.sin(t * 11))} sourcil={t > tV ? 1 : 0} />
            </g>
          </Scene>
          <Bulle texte="Il est dans ce train." t={t} t0={tIl} x={540} y={470} largeur={680} taille={58} />
          <Haut top={640}>
            <Pilule texte="VOITURE 2" t={t} t0={tV} couleur={MARQUE.alerte} taille={70} />
          </Haut>
        </>
      );
    },
  },
  {
    // 19 · « Au bout du couloir, une capuche. Et un sourire. »
    debut: A.debut(19),
    nom: "couloir",
    rendu: ({t}) => {
      const tCap = rel(19, "capuche.");
      const tSour = rel(19, "sourire.");
      const z = 1 + 2.2 * prog(t, 0, tSour + 0.5, ease.douce);
      return (
        <>
          <Scene>
            <Zoom s={z} cx={540} cy={700}>
              <Couloir
                dans={
                  t >= tCap - 0.3 ? (
                    <g transform={`translate(540,${700 + 30 * (1 - prog(t, tCap - 0.3, tCap + 0.2, ease.sortie))}) scale(0.2)`}>
                      <Vendeur sourire={prog(t, tSour, tSour + 0.4, ease.sortie)} yeux={0.9} />
                    </g>
                  ) : null
                }
              />
            </Zoom>
          </Scene>
          <Haut>
            <Pilule texte="VOITURE 2" t={t} t0={0.1} couleur={MARQUE.alerte} taille={50} />
          </Haut>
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
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.25}}>
          <Compartiment T={T} />
        </svg>
        <EcranChoix
          question={"Elle veut le sac. Tu lui donnes ?"}
          a={{mot: "Donner", detail: "tu le confies à la capitaine"}}
          b={{mot: "Refuser", detail: "tu gardes le sac (et lui à bord)"}}
          t={t}
          tA={A.mot(21, "Donner,") - A.debut(20)}
          tB={A.mot(22, "Refuser,") - A.debut(20)}
          episodeSuivant={5}
        />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
          <g transform="translate(540,1660) scale(0.6)">
            <Ferrand regard={[0, 0.3]} ouverture={clignement(t, 4)} bouche={t < A.fin(20) - A.debut(20) ? "parle" : "coin"} parle={0.3 + 0.6 * Math.abs(Math.sin(t * 11))} main="carte" />
          </g>
        </svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <SacE04Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(20)) return <BadgeEpisode serie="Le sac" episode={4} />;
  const enPoche = jaugeA(T, "En poche", MARQUE.argent, [[0, "2 000 000 €"]]);
  const soupcon = jaugeA(T, "Soupçon", MARQUE.alerte, [
    [0, "100 %", 1],
    [A.mot(5, "poubelle."), "60 %", 0.6],
    [A.debut(8), "85 %", 0.85],
    [A.debut(11), "95 %", 0.95],
    [A.mot(15, "Ferrand."), "100 %", 1],
  ]);
  return (
    <>
      <BadgeEpisode serie="Le sac" episode={4} />
      <Jauges jauges={[enPoche, soupcon]} />
    </>
  );
};

export const SacE04: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NUIT.mur, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_SAC_E04} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : toi et le sac, la capitaine en face qui tend sa carte, et dans la vitre le reflet de la capuche qui sourit. */
export const SacE04Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Zoom s={1.08} cx={540} cy={1100}>
        <Compartiment
          T={1.3}
          reflet={
            <g transform="translate(560,700) scale(0.32)">
              <Vendeur sourire={1} yeux={1} />
            </g>
          }
          gauche={<ToiAssis t={0} expression="choque" regard={[0.9, -0.3]} />}
          droite={<FerrandAssise t={0} regard={[-0.9, 0]} bouche="coin" main="carte" sourcil={1} />}
          surTable={<SacBalise T={0} x={420} y={1130} s={0.36} halo={1.8} ouvert={false} />}
        />
      </Zoom>
    </svg>
    <TitreCouverture serie="Le sac" episode={4} titre="Voiture deux" y={240} />
  </AbsoluteFill>
);
