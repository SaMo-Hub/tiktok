import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => spring({ frame: f, fps: FPS, config: { damping, stiffness } });

// ——— L'or ———

// Dégradé doré (une seule définition par <svg>, à placer dans chaque Svg qui dessine de l'or).
const OrDefs: React.FC = () => (
  <defs>
    <linearGradient id="orG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF2A8" />
      <stop offset="0.35" stopColor="#F5C530" />
      <stop offset="0.7" stopColor="#D99A1E" />
      <stop offset="1" stopColor="#9A6A12" />
    </linearGradient>
  </defs>
);
const OR = { main: "url(#orG)", ombre: "#B07A16", clair: "#FFE58A", fonce: "#7E5410" };
const GLOW = "#FFC23A";

// Étincelles en étoile à quatre branches, qui scintillent autour d'un point.
const Etincelles: React.FC<{ f: number; x: number; y: number; r: number; n?: number; graine?: string; taille?: number }> = ({
  f, x, y, r, n = 7, graine = "e", taille = 22,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const a = random(`${graine}a${i}`) * Math.PI * 2;
      const dist = r * (0.35 + 0.65 * random(`${graine}d${i}`));
      const tw = Math.sin((f + random(`${graine}p${i}`) * 40) / 4);
      if (tw <= 0) return null;
      const s = taille * (0.5 + 0.5 * random(`${graine}s${i}`)) * tw;
      return (
        <path key={i} transform={`translate(${x + Math.cos(a) * dist} ${y + Math.sin(a) * dist})`}
          d={`M 0 ${-s} L ${s * 0.22} ${-s * 0.22} L ${s} 0 L ${s * 0.22} ${s * 0.22} L 0 ${s} L ${-s * 0.22} ${s * 0.22} L ${-s} 0 L ${-s * 0.22} ${-s * 0.22} Z`}
          fill="#FFF6C8" style={{ filter: `drop-shadow(0 0 6px ${GLOW})` }} />
      );
    })}
  </g>
);

// Transmutation : la version en or recouvre l'objet par un cercle qui grandit depuis le point de contact.
const Transmute: React.FC<{
  id: string; t: number; x: number; y: number; r?: number; dur?: number; avant: React.ReactNode; apres: React.ReactNode;
}> = ({ id, t, x, y, r = 420, dur = 16, avant, apres }) => {
  const k = t < 0 ? 0 : interpolate(t, [0, dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <g>
      {k < 1 && avant}
      {k > 0 && (
        <>
          <clipPath id={id}>
            <circle cx={x} cy={y} r={r * k} />
          </clipPath>
          <g clipPath={`url(#${id})`}>{apres}</g>
        </>
      )}
      {k > 0 && k < 1 && <circle cx={x} cy={y} r={r * k} fill="none" stroke="#FFF3B0" strokeWidth={12} opacity={1 - k} />}
    </g>
  );
};

// Halo doré sur les mains du héros : c'est le pouvoir.
type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const MainsOr: React.FC<{ p: Place; f: number; k?: number; seules?: ("handFront" | "handBack")[] }> = ({ p, f, k = 1, seules }) => (
  <g opacity={k}>
    {(seules ?? (["handBack", "handFront"] as const)).map((j) => {
      const h = jointWorld(p, j);
      const pulse = 0.85 + 0.15 * Math.sin(f / 5 + (j === "handBack" ? 1.5 : 0));
      return (
        <g key={j}>
          <circle cx={h.x} cy={h.y} r={40 * p.scale * pulse} fill={GLOW} opacity={0.35} style={{ filter: `blur(${10 * p.scale}px)` }} />
          <circle cx={h.x} cy={h.y} r={17 * p.scale} fill="#FFD45A" />
        </g>
      );
    })}
  </g>
);

// Bras géant qui entre dans le cadre (gros plan), doigt tendu vers (x, y).
const BrasGeant: React.FC<{ x0: number; y0: number; x: number; y: number; f: number; glow?: number }> = ({ x0, y0, x, y, f, glow = 1 }) => {
  const L = Math.hypot(x - x0, y - y0);
  const u = { x: (x - x0) / L, y: (y - y0) / L };
  const wr = { x: x - u.x * 100, y: y - u.y * 100 };
  const manche = { x: x0 + (wr.x - x0) * 0.62, y: y0 + (wr.y - y0) * 0.62 };
  const forme = (c: string, dx = 0, dy = 0, manchette?: string) => (
    <g transform={`translate(${dx} ${dy})`}>
      <line x1={x0} y1={y0} x2={wr.x} y2={wr.y} stroke={c} strokeWidth={74} strokeLinecap="round" />
      <circle cx={wr.x} cy={wr.y} r={54} fill={c} />
      <line x1={wr.x} y1={wr.y} x2={x - u.x * 12} y2={y - u.y * 12} stroke={c} strokeWidth={30} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={manche.x} y2={manche.y} stroke={manchette ?? c} strokeWidth={150} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      {forme(C.liserePeche, -12, -10)}
      {forme(C.silhouette, 0, 0, C.sweatBleu)}
      <circle cx={wr.x} cy={wr.y} r={90} fill={GLOW} opacity={0.3 * glow} style={{ filter: "blur(18px)" }} />
      <circle cx={x} cy={y} r={22} fill="#FFD45A" opacity={glow} style={{ filter: `drop-shadow(0 0 12px ${GLOW})` }} />
      <Etincelles f={f} x={wr.x} y={wr.y} r={120} n={5} graine="bras" taille={18 * glow} />
    </g>
  );
};

// ——— Poses et expressions ———

const P = {
  mains: { ...POSES.debout, head: 14, armBack: [80, 70], armFront: [80, 70] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, 10] },
  tend: { ...POSES.debout, lean: 3, head: 2, armBack: [-12, 8], armFront: [78, 6] },
  touche: { ...POSES.debout, lean: 8, head: 6, armBack: [-12, 8], armFront: [62, 10] },
  assisTable: { ...POSES.assis, lean: 4, head: 6, armBack: [40, 50], armFront: [58, 34] },
  assisBouche: { ...POSES.assis, lean: 0, head: -4, armBack: [40, 50], armFront: [24, 128] },
  recroqueville: { lean: 30, head: 22, armBack: [44, 30], armFront: [50, 30], legBack: [135, -125], legFront: [140, -128] },
  dosMains: { ...POSES.debout, lean: 2, armBack: [-42, -40], armFront: [-38, -46] },
  brasOuverts: { ...POSES.debout, lean: 10, head: -8, armBack: [-120, 20], armFront: [118, 14] },
  recule: { ...POSES.debout, lean: -16, head: -10, armBack: [-40, -100], armFront: [30, 120], legBack: [-16, 4], legFront: [18, 0] },
  approche: { ...POSES.debout, lean: 8, head: 8, armBack: [-14, 8], armFront: [70, 18] },
  pleure: { ...POSES.debout, lean: 6, head: 18, armBack: [10, 120], armFront: [14, 128] },
  mainPoitrine: { ...POSES.debout, lean: 2, head: 10, armBack: [-14, 8], armFront: [30, 110] },
  hurle: { ...POSES.debout, lean: -12, head: -14, armBack: [-40, 50], armFront: [70, 10] },
  regarde: { ...POSES.debout, lean: 4, head: 14, armBack: [-14, 8], armFront: [14, 8] },
} satisfies Record<string, Pose>;

const marcheAvec = (f: number, haut: Pose, speed = 0.32): Pose => {
  const w = walkPose(f, speed);
  return { ...w, lean: haut.lean, head: haut.head, armBack: haut.armBack, armFront: haut.armFront };
};

const CHOC_MAINS: Expression = { eyes: "rond", browY: -0.12, browTilt: -8, mouth: "ovale", look: { x: 0.9, y: 0.6 } };
const EMERVEILLE: Expression = { eyes: "rond", browY: -0.12, browTilt: -6, mouth: "sourire", look: { x: 0.9, y: 0.6 } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const TRISTE: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -10, browY: 0, browTilt: -20, mouth: "grimace" };
const PLEURE: Expression = { eyes: "croix", browY: 0, browTilt: -18, mouth: "ovale" };
const CRIE: Expression = { eyes: "rond", browY: -0.1, browTilt: 12, mouth: "ovale", look: { x: 0, y: 0 } };
const AFFAME: Expression = { eyes: "demi", lid: 0.55, eyeTilt: -8, browY: 0.02, browTilt: -16, mouth: "grimace" };
const PARLE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "trait" };
const DEMANDE: Expression = { eyes: "rond", browY: -0.06, browTilt: -22, mouth: "trait", look: { x: 0.6, y: -0.6 } };
const REGARDE_BAS: Expression = { eyes: "rond", browY: -0.04, browTilt: -10, mouth: "trait", look: { x: 0.7, y: 0.8 } };

// Bouche qui parle : alterne ouverte / fermée, toutes les `k` frames.
const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : "trait" });

// ——— Personnages ———

type Look = { outfit: Outfit; cheveux?: Cheveux; barrette?: boolean };
const HEROS: Look = { outfit: "sweat" };
const BANQUIER: Look = { outfit: "costume" };
const PROPRIO: Look = { outfit: "gilet" };
const SOEUR: Look = { outfit: "pull", cheveux: { couleur: "#3A2418", style: "queue" }, barrette: true };
const PASSANTS: Look[] = [{ outfit: "chemise" }, { outfit: "sweatRouge", cheveux: { couleur: "#2E2018", style: "carre" } }, { outfit: "sweatVert" }];
const SOIR: Rim[] = [{ dx: -11, dy: -8, color: "#F2A877" }];
const DORE: Rim[] = [{ dx: -11, dy: -8, color: "#FFD27A" }];

// ——— Objets (or = version dorée) ———

const Pomme: React.FC<{ or?: boolean }> = ({ or }) => (
  <g>
    <rect x={-8} y={-170} width={16} height={56} rx={6} fill={or ? OR.ombre : "#5A3A22"} transform="rotate(8)" />
    <path d="M 10 -150 C 50 -200 110 -190 120 -160 C 80 -140 40 -140 10 -150 Z" fill={or ? OR.clair : "#4FA35A"} />
    <path d="M 0 -118 C 60 -170 172 -132 166 -10 C 160 112 82 172 0 142 C -82 172 -160 112 -166 -10 C -172 -132 -60 -170 0 -118 Z"
      fill={or ? OR.main : "#D8343A"} />
    <path d="M 40 -110 C 140 -120 170 -20 150 50 C 130 120 70 150 20 140 C 110 90 130 -20 40 -110 Z" fill={or ? OR.fonce : "#A0232A"} opacity={0.55} />
    <ellipse cx={-80} cy={-60} rx={26} ry={46} fill="#FFFFFF" opacity={or ? 0.75 : 0.35} transform="rotate(25 -80 -60)" />
  </g>
);

const Tasse: React.FC<{ or?: boolean }> = ({ or }) => (
  <g>
    <path d="M 46 -40 C 86 -40 86 4 46 4" stroke={or ? OR.ombre : "#C9C2B4"} strokeWidth={12} fill="none" />
    <path d="M -50 -60 L 50 -60 L 42 20 Q 0 32 -42 20 Z" fill={or ? OR.main : C.visage} />
    <ellipse cx={0} cy={-60} rx={50} ry={10} fill={or ? OR.fonce : "#6A3A1C"} />
    <rect x={-50} y={-30} width={100} height={14} fill={or ? OR.clair : "#306CD8"} opacity={or ? 0.6 : 1} />
  </g>
);

// Chaise vue de profil : siège à `seat`, dossier du côté opposé au regard.
const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; or?: boolean; c?: string }> = ({
  x, seat, floor = 1560, facing = 1, or, c = "#8E5A3E",
}) => {
  const dos = x - facing * 64;
  const fill = or ? OR.main : c;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={fill} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={fill} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={fill} />
      {or && <rect x={x - 70} y={seat} width={140} height={6} rx={3} fill={OR.clair} opacity={0.7} />}
    </g>
  );
};

const Porte: React.FC<{ or?: boolean }> = ({ or }) => (
  <g>
    <rect x={-210} y={-560} width={420} height={1120} rx={10} fill={or ? OR.main : "#6E4A34"} />
    <rect x={-160} y={-500} width={320} height={420} rx={8} fill="none" stroke={or ? OR.fonce : "#5A3A28"} strokeWidth={16} />
    <rect x={-160} y={-20} width={320} height={480} rx={8} fill="none" stroke={or ? OR.fonce : "#5A3A28"} strokeWidth={16} />
    <rect x={110} y={-30} width={46} height={110} rx={12} fill={or ? OR.ombre : "#8A8A96"} />
    <circle cx={133} cy={10} r={36} fill={or ? OR.clair : "#B8B8C4"} />
  </g>
);

const Tartine: React.FC<{ or?: boolean }> = ({ or }) => (
  <g transform="rotate(-20)">
    <rect x={-10} y={-34} width={110} height={70} rx={14} fill={or ? OR.ombre : "#B9783A"} />
    <rect x={-2} y={-26} width={94} height={54} rx={10} fill={or ? OR.main : "#E8B86A"} />
    {!or && <path d="M 6 -14 Q 40 -24 84 -10 L 80 10 Q 40 0 8 12 Z" fill="#C8413B" opacity={0.85} />}
  </g>
);

const Bol: React.FC<{ or?: boolean }> = ({ or }) => (
  <g>
    {/* cuillère plantée */}
    <rect x={40} y={-260} width={22} height={230} rx={10} fill={or ? OR.ombre : "#B8B8C4"} transform="rotate(18 50 -40)" />
    <path d="M -200 -40 L 200 -40 Q 190 110 0 130 Q -190 110 -200 -40 Z" fill={or ? OR.main : "#EDE6D6"} />
    <ellipse cx={0} cy={-40} rx={200} ry={44} fill={or ? OR.fonce : "#C9C2B4"} />
    <ellipse cx={0} cy={-36} rx={180} ry={34} fill={or ? OR.clair : "#E07A3A"} opacity={or ? 0.8 : 1} />
    {!or && <ellipse cx={-50} cy={-40} rx={34} ry={9} fill="#F2A35E" />}
  </g>
);

const Verre: React.FC<{ or?: boolean }> = ({ or }) => (
  <g>
    <path d="M -30 -100 L 30 -100 L 24 0 L -24 0 Z" fill={or ? OR.main : "rgba(200,225,255,0.35)"} stroke={or ? OR.ombre : "#CFE3F6"} strokeWidth={5} />
    {!or && <path d="M -27 -66 L 27 -66 L 24 -4 L -24 -4 Z" fill="#7FC3F0" opacity={0.7} />}
  </g>
);

const Fourchette: React.FC = () => (
  <g transform="rotate(-70)" fill={OR.clair}>
    <rect x={-6} y={-10} width={12} height={110} rx={6} />
    <rect x={-16} y={-34} width={32} height={30} rx={6} />
    {[-14, -5, 4, 13].map((x) => <rect key={x} x={x - 2} y={-74} width={5} height={44} rx={2} />)}
  </g>
);

const Lingot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -80 0 L 80 0 L 60 -50 L -60 -50 Z" fill={OR.main} />
    <path d="M -60 -50 L 60 -50 L 50 -42 L -50 -42 Z" fill={OR.clair} opacity={0.8} />
  </g>
);

const Piece: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.cos(a) * s} ${s})`}>
    <circle r={34} fill={OR.ombre} />
    <circle r={28} fill={OR.clair} />
    <circle r={20} fill="none" stroke={OR.ombre} strokeWidth={4} />
  </g>
);

// Pluie de pièces (déterministe).
const PluiePieces: React.FC<{ f: number; n?: number; debut?: number }> = ({ f, n = 26, debut = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const t = f - debut - random(`pd${i}`) * 30;
      if (t < 0) return null;
      const x = 60 + random(`px${i}`) * 960;
      const y = 380 + t * (14 + random(`pv${i}`) * 10);
      if (y > 1700) return null;
      return <Piece key={i} x={x} y={y} a={t * 0.25 + i} s={0.9 + random(`ps${i}`) * 0.5} />;
    })}
  </g>
);

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; or?: boolean }> = ({ x0, x1, top, floor = 1560, or }) => (
  <g>
    <rect x={x0 + 20} y={top + 20} width={20} height={floor - top - 20} fill={or ? OR.ombre : "#5A3E2C"} />
    <rect x={x1 - 40} y={top + 20} width={20} height={floor - top - 20} fill={or ? OR.ombre : "#5A3E2C"} />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={or ? OR.main : "#8E6A4E"} />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Pièce où tout est en or : le décor du salon viré au doré.
const PieceEnOr: React.FC<{ blur?: number; a?: number }> = ({ blur = 16, a = 0.8 }) => (
  <AbsoluteFill>
    <Salon blur={blur} nuit />
    <AbsoluteFill style={{ background: "#E0A82E", mixBlendMode: "color", opacity: a }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,210,120,0.28) 0%, transparent 60%)" }} />
  </AbsoluteFill>
);

// ——— s01 + s01b (et la fin) — la pomme ———

const POMME = { x: 520, y: 1040, s: 1.25 };
const CONTACT = { x: POMME.x + 150, y: POMME.y - 60 };
const DEPART_BRAS = { x: 1260, y: 640 };

// Gros plan de la pomme ; k = avancée du bras (0 hors champ, 1 au contact), touche = frame du contact (ou null).
const ScenePomme: React.FC<{ f: number; k: number; touche: number | null; prix: string; prixOr: boolean; fondOr?: boolean }> = ({
  f, k, touche, prix, prixOr, fondOr,
}) => {
  const tip = {
    x: interpolate(k, [0, 1], [DEPART_BRAS.x + 60, CONTACT.x + 6]),
    y: interpolate(k, [0, 1], [DEPART_BRAS.y + 40, CONTACT.y - 4]),
  };
  const t = touche === null ? -1 : f - touche;
  return (
    <>
      {fondOr ? <PieceEnOr blur={26} a={0.85} /> : <Salon blur={26} />}
      <Svg>
        <OrDefs />
        <rect x={0} y={1300} width={W} height={700} fill={fondOr ? OR.main : "#6E4E38"} />
        <rect x={0} y={1300} width={W} height={18} fill={fondOr ? OR.clair : "#8E6A4E"} />
        <ellipse cx={POMME.x} cy={1300} rx={210} ry={26} fill="#000" opacity={0.3} />
        <g transform={`translate(${POMME.x} ${POMME.y + 60}) scale(${POMME.s})`}>
          <Transmute id="pomme" t={t} x={(CONTACT.x - POMME.x) / POMME.s} y={(CONTACT.y - POMME.y - 60) / POMME.s} r={420} dur={18}
            avant={<Pomme />} apres={<Pomme or />} />
        </g>
        {/* étiquette de prix, accrochée par une ficelle */}
        <path d={`M ${POMME.x + 10} ${POMME.y - 140} Q ${POMME.x - 120} ${POMME.y - 200} ${POMME.x - 200} ${POMME.y - 150}`} stroke="#EDE6D6" strokeWidth={4} fill="none" />
        <g transform={`translate(${POMME.x - 250} ${POMME.y - 150}) rotate(-10)`}>
          <rect x={-150} y={-46} width={300} height={92} rx={14} fill={prixOr ? "#FFE58A" : "#F2ECDF"} stroke={prixOr ? OR.ombre : "#C9C2B4"} strokeWidth={5} />
          <circle cx={128} cy={0} r={9} fill="#6E4E38" />
          <text x={-6} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={prix.length > 7 ? 54 : 62} fill="#15131A">{prix}</text>
        </g>
        {t >= 0 && <Etincelles f={f} x={POMME.x} y={POMME.y} r={260} n={9} graine="pomme" taille={30} />}
        {k > 0 && <BrasGeant x0={DEPART_BRAS.x} y0={DEPART_BRAS.y} x={tip.x} y={tip.y} f={f} />}
        <Onde f={t} x={CONTACT.x} y={CONTACT.y} color={C.jaune} max={260} />
      </Svg>
    </>
  );
};

export const PommePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const touche = mot(p, "s01b", 2) + 2;
  const appart = mot(p, "s01b", 9);
  const k = f < touche ? interpolate(f, [0, touche], [0.45, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    : interpolate(f, [touche + 6, touche + 26], [1, 0.82], clamp);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 55%">
        <ScenePomme f={f} k={k} touche={touche} prix={f < touche + 12 ? "0,50 €" : "400 000 €"} prixOr={f >= touche + 12} />
      </Camera>
      <Tampon f={f - appart} text="= 1 APPARTEMENT" color={C.jaune} size={78} y={560} angle={-5} />
      <Sfx at={touche} name="ding" volume={0.55} />
      <Sfx at={touche + 12} name="piece" volume={0.5} />
      <Sfx at={appart} name="claque" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s02 — tout ce que tu touches se change en or ———

export const Mains: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tout = mot(p, "s02", 3);
  const or = mot(p, "s02", 11);
  const heros: Place = { x: 380, y: 2300, scale: 2.6, pose: withLean(P.mains, breathe(f, 0.5)) };
  const glow = interpolate(f, [0, tout, or], [0.25, 0.6, 1], clamp);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 55%">
        <Salon blur={28} />
        <Svg>
          <OrDefs />
          <Stickman {...heros} {...HEROS} shadow={false} rims={DORE}
            expr={exprAt(f, [[0, CHOC_MAINS], [or, EMERVEILLE]])} blink={blinkAt(f, 3)} />
          <MainsOr p={heros} f={f} k={glow} />
          {[jointWorld(heros, "handFront"), jointWorld(heros, "handBack")].map((h, i) => (
            <Etincelles key={i} f={f} x={h.x} y={h.y} r={170 * glow} n={6} graine={`m${i}`} taille={26} />
          ))}
          <Onde f={f - or} x={jointWorld(heros, "handFront").x} y={jointWorld(heros, "handFront").y} color={C.jaune} max={300} />
        </Svg>
      </Camera>
      <Sfx at={or} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s03 — ta tasse, ta chaise, la poignée de la porte ———

export const Touche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tasse = mot(p, "s03", 1);
  const coupe2 = mot(p, "s03", 2);
  const chaise = mot(p, "s03", 3);
  const coupe3 = mot(p, "s03", 4);
  const poignee = mot(p, "s03", 5);
  if (f < coupe2) {
    // gros plan : la main se pose sur la tasse
    const k = ease(f, 0, tasse, 0.4, 1);
    const cible = { x: 600, y: 1010 };
    return (
      <AbsoluteFill>
        <Camera f={f} d={coupe2} from={1.04} to={1.1} origin="50% 55%">
          <Salon blur={26} />
          <Svg>
            <OrDefs />
            <rect x={0} y={1300} width={W} height={700} fill="#6E4E38" />
            <g transform="translate(540 1300) scale(3)">
              <Transmute id="tasse" t={f - tasse} x={20} y={-95} r={160} dur={14} avant={<Tasse />} apres={<Tasse or />} />
            </g>
            <BrasGeant x0={1250} y0={600} x={interpolate(k, [0.4, 1], [1050, cible.x])} y={interpolate(k, [0.4, 1], [800, cible.y])} f={f} />
            {f >= tasse && <Etincelles f={f} x={540} y={1150} r={220} n={7} graine="tasse" />}
          </Svg>
        </Camera>
        <Sfx at={tasse} name="piece" volume={0.5} />
      </AbsoluteFill>
    );
  }
  if (f < coupe3) {
    // plan moyen : le héros pose la main sur le dossier de la chaise
    const g = f - coupe2;
    const t = f - chaise;
    const heros: Place = { x: 330, y: 1560, scale: 1, pose: withLean(poseAt(g, FPS, [[0, POSES.debout], [chaise - coupe2 - 6, P.touche]]), breathe(f)) };
    const main = jointWorld({ ...heros, pose: P.touche }, "handFront");
    return (
      <AbsoluteFill>
        <Camera f={g} d={coupe3 - coupe2} from={1} to={1.05} origin="50% 65%">
          <Salon blur={16} />
          <Svg>
            <OrDefs />
            <Transmute id="chaise" t={t} x={main.x} y={main.y} r={900} dur={16}
              avant={<Chaise x={main.x + 64} seat={1290} facing={1} />} apres={<Chaise x={main.x + 64} seat={1290} facing={1} or />} />
            <Stickman {...heros} {...HEROS} blink={blinkAt(f, 2)} expr={exprAt(g, [[0, "neutre"], [chaise - coupe2 + 4, RAVI]])} />
            <MainsOr p={heros} f={f} />
            {t >= 0 && <Etincelles f={f} x={main.x + 64} y={1350} r={250} n={7} graine="chaise" />}
            <Onde f={t} x={main.x} y={main.y} color={C.jaune} max={200} />
          </Svg>
        </Camera>
        <Sfx at={chaise} name="piece" volume={0.5} />
      </AbsoluteFill>
    );
  }
  // gros plan : la main saisit la poignée, toute la porte passe à l'or
  const g = f - coupe3;
  const t = f - poignee - 4;
  const bouton = { x: 540 + 133 * 1.2 - 130, y: 1040 + 10 * 1.2 };
  const k = ease(g, 0, poignee - coupe3 + 4, 0.3, 1);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - coupe3} from={1} to={1.06} origin="50% 55%">
        <Salon blur={26} />
        <Svg>
          <OrDefs />
          <g transform="translate(410 1040) scale(1.2)">
            <Transmute id="porte" t={t} x={133} y={10} r={1300} dur={22} avant={<Porte />} apres={<Porte or />} />
          </g>
          <BrasGeant x0={1250} y0={1500} x={interpolate(k, [0.3, 1], [1150, bouton.x + 30])} y={interpolate(k, [0.3, 1], [1250, bouton.y + 20])} f={f} />
          {t >= 0 && <Etincelles f={f} x={410} y={900} r={420} n={10} graine="porte" taille={30} />}
        </Svg>
      </Camera>
      <Sfx at={poignee + 4} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s04 — multimillionnaire ———

export const Riche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const multi = mot(p, "s04", 5);
  const heros: Place = { x: 540, y: 1560, scale: 1.05, pose: withLean(poseAt(f, FPS, [[0, POSES.debout], [multi - 6, P.fier]]), breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%">
        <PieceEnOr blur={18} a={0.55} />
        <Svg>
          <OrDefs />
          {/* ce qu'il a touché, empilé autour de lui */}
          <Chaise x={180} seat={1320} facing={1} or />
          <g transform="translate(860 1560) scale(0.55)"><Porte or /></g>
          {[0, 1, 2].map((i) => <Lingot key={i} x={300 + i * 30} y={1560 - i * 50} s={0.9} />)}
          {[0, 1].map((i) => <Lingot key={i} x={760 - i * 20} y={1560 - i * 50} s={0.8} />)}
          <g transform="translate(230 1300) scale(1.1)"><Tasse or /></g>
          <Stickman {...heros} {...HEROS} rims={DORE} blink={blinkAt(f, 1)} expr={exprAt(f, [[0, EMERVEILLE], [multi, "joie"]])} />
          <MainsOr p={heros} f={f} />
          <PluiePieces f={f} debut={multi - 20} />
        </Svg>
      </Camera>
      <Tampon f={f - multi} text="MULTIMILLIONNAIRE" color={C.jaune} size={62} y={600} angle={-6} />
      <Sfx at={multi} name="claque" volume={0.35} />
      <Sfx at={multi + 4} name="piece" volume={0.5} />
      <Sfx at={multi + 14} name="piece" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s04b — tu paies ton loyer avec une fourchette ———

export const Loyer: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const fourchette = mot(p, "s04b", 6);
  const proprio = mot(p, "s04b", 7);
  const pleure = mot(p, "s04b", 10);
  const heros: Place = { x: 330, y: 1560, scale: 1, pose: withLean(poseAt(f, FPS, [[0, POSES.debout], [fourchette - 8, P.tend]]), breathe(f)) };
  const prop = { x: 790, y: 1560, scale: 1, facing: -1 as const };
  const poseProp = poseAt(f, FPS, [[0, POSES.debout], [fourchette + 2, POSES.surpris], [pleure - 4, P.fier]]);
  const tete = jointWorld({ ...prop, pose: poseProp }, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 62%">
        <Rue moment="jour" />
        <Svg>
          <OrDefs />
          <Stickman {...heros} {...HEROS} blink={blinkAt(f, 2)} held={f >= fourchette - 8 ? <Fourchette /> : undefined}
            expr={exprAt(f, [[0, "neutre"], [fourchette, "sournois"]])} />
          <MainsOr p={heros} f={f} />
          <Stickman {...prop} {...PROPRIO} pose={withLean(poseProp, f >= pleure ? Math.sin(f / 2) * 2 : breathe(f))} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, "neutre"], [fourchette + 2, "choc"], [pleure - 4, { ...RAVI, mouth: "ovale" }]])} />
          {f >= pleure &&
            [0, 1, 2, 3].map((i) => {
              const t = (f - pleure + i * 7) % 26;
              const cote = i % 2 ? 1 : -1;
              return <ellipse key={i} cx={tete.x + cote * (60 + t * 3)} cy={tete.y + t * 5} rx={9} ry={13} fill={C.cyan}
                opacity={interpolate(t, [0, 20, 26], [0.95, 0.95, 0])} />;
            })}
          {f >= fourchette && <Etincelles f={f} x={jointWorld(heros, "handFront").x + 40} y={jointWorld(heros, "handFront").y - 40} r={90} n={5} graine="fourch" />}
        </Svg>
      </Camera>
      <Tampon f={f - pleure} text="LOYER PAYÉ" color="#178A3E" size={96} y={640} angle={-7} />
      <Sfx at={fourchette} name="piece" volume={0.5} />
      <Sfx at={pleure} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— Panneaux d'interdiction ———

const IconeInterdit: React.FC<{ type: "manger" | "main" | "calin" }> = ({ type }) => {
  const ink = C.silhouette;
  if (type === "manger")
    return (
      <g fill={ink}>
        <rect x={-92} y={-40} width={26} height={170} rx={12} />
        <rect x={-110} y={-80} width={62} height={60} rx={14} />
        {[-108, -88, -68, -48].map((x) => <rect key={x} x={x - 1} y={-150} width={12} height={84} rx={6} />)}
        <path d="M 64 130 L 90 130 L 90 -150 C 40 -120 40 -40 64 -10 Z" />
      </g>
    );
  if (type === "main")
    return (
      <g fill={ink}>
        <rect x={-210} y={-6} width={190} height={58} rx={26} transform="rotate(-12 -20 20)" />
        <rect x={20} y={-6} width={190} height={58} rx={26} transform="rotate(12 20 20)" />
        <rect x={-82} y={-46} width={164} height={98} rx={44} />
        {[-42, 0, 42].map((x) => <line key={x} x1={x} y1={-30} x2={x} y2={30} stroke="#F2ECDF" strokeWidth={8} strokeLinecap="round" />)}
        <path d="M -70 -46 Q -40 -90 0 -60" stroke={ink} strokeWidth={30} fill="none" strokeLinecap="round" />
      </g>
    );
  // câlin : un cœur
  return <path d="M 0 150 C -120 60 -190 -10 -150 -95 C -110 -170 -30 -150 0 -85 C 30 -150 110 -170 150 -95 C 190 -10 120 60 0 150 Z" fill={ink} />;
};

export const Interdit: React.FC<PlanProps & { id: string; n: number; motIdx: number; icone: "manger" | "main" | "calin" }> = (p) => {
  const { f, id, n, motIdx, icone } = p;
  const barre = mot(p, id, motIdx);
  const s = ressort(f, 190, 13);
  const b = interpolate(f, [barre - 3, barre + 3], [0, 1], clamp);
  const R = 250;
  const cx = 540;
  const cy = 930;
  const off = R * 0.707;
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{
        position: "absolute", left: 0, width: W, top: 480, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 76,
        color: C.moins, letterSpacing: 6, opacity: Math.min(1, f / 4), transform: `translateY(${(1 - s) * -30}px)`,
      }}>INTERDIT N°{n}</div>
      <Svg>
        <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={R + 30} fill={C.moins} opacity={0.18} style={{ filter: "blur(30px)" }} />
          <circle cx={cx} cy={cy} r={R} fill="#F2ECDF" />
          <g transform={`translate(${cx} ${cy})`}>
            <IconeInterdit type={icone} />
          </g>
          <circle cx={cx} cy={cy} r={R - 22} fill="none" stroke={C.moins} strokeWidth={46} />
          {b > 0 && (
            <line x1={cx - off + 16} y1={cy - off + 16} x2={cx - off + 16 + (2 * off - 32) * b} y2={cy - off + 16 + (2 * off - 32) * b}
              stroke={C.moins} strokeWidth={46} strokeLinecap="butt" />
          )}
        </g>
      </Svg>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={barre} name="erreur" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s05 — la tartine se change en or avant d'arriver à ta bouche ———

const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

export const TartinePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tartine = mot(p, "s05", 1);
  const change = mot(p, "s05", 3);
  const bouche = mot(p, "s05", 10);
  const heros: Place = {
    x: 400, y: SIEGE + H0 * 1.3, scale: 1.3,
    pose: poseAt(f, FPS, [[0, P.assisTable], [tartine + 4, mixPose(P.assisTable, P.assisBouche, 0.5)], [bouche - 8, P.assisBouche]], 120),
  };
  const choc = bouche + 2;
  const tete = jointWorld(heros, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1.12} origin="40% 55%" shake={f >= choc && f < choc + 8 ? 14 : 0}>
        <Salon blur={20} />
        <Svg>
          <OrDefs />
          <Chaise x={heros.x - 10} seat={SIEGE + 8} />
          <Stickman {...heros} {...HEROS} blink={blinkAt(f, 2)}
            held={<g transform="translate(10 -10)"><Transmute id="tartine" t={f - change} x={0} y={0} r={140} dur={14} avant={<Tartine />} apres={<Tartine or />} /></g>}
            expr={exprAt(f, [[0, RAVI], [change + 4, CHOC_MAINS], [choc, "douleur"]])} />
          <MainsOr p={heros} f={f} seules={["handBack"]} />
          <Table x0={520} x1={1080} top={1330} />
          <ellipse cx={760} cy={1322} rx={110} ry={16} fill="#EDE6D6" />
          <Onde f={f - choc} x={tete.x + 70} y={tete.y + 40} color={C.jaune} max={200} />
        </Svg>
      </Camera>
      {f >= choc && (
        <div style={{
          position: "absolute", left: 600, top: 640, transform: `translate(-50%,-50%) rotate(8deg) scale(${ressort(f - choc, 280)})`,
          fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.jaune, WebkitTextStroke: "10px #15131A", paintOrder: "stroke fill", whiteSpace: "nowrap",
        }}>CLONK !</div>
      )}
      <Sfx at={change} name="piece" volume={0.5} />
      <Sfx at={choc} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s06 — ta soupe, un bloc de métal ; l'eau se fige sur tes lèvres ———

export const Soupe: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const soupe = mot(p, "s06", 1);
  const bloc = mot(p, "s06", 3);
  const meme = mot(p, "s06", 6);
  const fige = mot(p, "s06", 9);
  if (f < meme) {
    const k = ease(f, 0, soupe + 2, 0.3, 1);
    const cible = { x: 590, y: 820 };
    return (
      <AbsoluteFill>
        <Camera f={f} d={meme} from={1.02} to={1.08} origin="50% 55%" shake={f >= bloc && f < bloc + 6 ? 10 : 0}>
          <Salon blur={26} />
          <Svg>
            <OrDefs />
            <rect x={0} y={1300} width={W} height={700} fill="#6E4E38" />
            <g transform="translate(540 1200) scale(1.6)">
              <Transmute id="soupe" t={f - soupe - 2} x={35} y={-240} r={420} dur={20} avant={<Bol />} apres={<Bol or />} />
            </g>
            <BrasGeant x0={1250} y0={420} x={interpolate(k, [0.3, 1], [1150, cible.x])} y={interpolate(k, [0.3, 1], [560, cible.y])} f={f} />
            {f >= soupe && <Etincelles f={f} x={540} y={1150} r={300} n={8} graine="soupe" />}
          </Svg>
        </Camera>
        <Tampon f={f - bloc} text="BLOC DE MÉTAL" color={C.jaune} size={76} x={470} y={580} angle={-6} />
        <Sfx at={soupe + 2} name="piece" volume={0.5} />
        <Sfx at={bloc} name="impact" volume={0.35} />
      </AbsoluteFill>
    );
  }
  // gros plan visage : le verre d'eau se fige sur les lèvres
  const g = f - meme;
  const heros: Place = { x: 400, y: 2380, scale: 2.6, pose: withLean({ ...POSES.debout, head: -6, armFront: [20, 132] }, breathe(f, 0.4)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - meme} from={1} to={1.06} origin="45% 45%">
        <Salon blur={30} />
        <Svg>
          <OrDefs />
          <Stickman {...heros} {...HEROS} shadow={false} blink={0}
            held={<g transform="translate(30 -40) rotate(-20) scale(1.3)"><Transmute id="verre" t={f - fige} x={0} y={-100} r={160} dur={12} avant={<Verre />} apres={<Verre or />} /></g>}
            expr={exprAt(f, [[0, { eyes: "demi", lid: 0.6, browY: 0, browTilt: 0, mouth: "o" }], [fige + 2, "choc"]])} />
          {f >= fige && <Etincelles f={f} x={jointWorld(heros, "handFront").x + 60} y={jointWorld(heros, "handFront").y - 120} r={180} n={7} graine="verre" />}
        </Svg>
      </Camera>
      <Sfx at={fige} name="piece" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s07 — trois jours plus tard, des millions et tu meurs de faim ———

export const Faim: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const millions = mot(p, "s07", 7);
  const faim = mot(p, "s07", 12);
  const heros = { x: 540, y: 1330, scale: 0.9, facing: 1 as const };
  const tas = [[-260, 0], [-90, 0], [80, 0], [250, 0], [-180, -50], [0, -50], [170, -50], [-90, -100], [90, -100], [0, -150]];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.12} to={1} origin="50% 60%">
        <PieceEnOr blur={16} a={0.7} />
        <Svg>
          <OrDefs />
          <Chaise x={150} seat={1320} facing={1} or />
          <g transform="translate(920 1560) scale(0.55)"><Porte or /></g>
          {tas.map(([x, y], i) => <Lingot key={i} x={540 + x} y={1560 + y * 1.1 - 10} s={1.1} />)}
          <rect x={430} y={1330} width={220} height={60} fill={OR.main} />
          <Stickman {...heros} {...HEROS} rims={DORE} pose={withLean(P.recroqueville, Math.sin(f / 3) * 1.2)}
            expr={exprAt(f, [[0, TRISTE], [faim, AFFAME]])} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
      <div style={{
        position: "absolute", left: 0, width: W, top: 480, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56,
        color: "#F2ECDF", letterSpacing: 4, opacity: interpolate(f, [0, 6, millions - 6, millions], [0, 1, 1, 0], clamp),
      }}>3 JOURS PLUS TARD</div>
      <Assombrir a={ease(f, faim - 10, faim + 10, 0, 0.3)} />
      <Tampon f={f - faim} text="AFFAMÉ" color={C.moins} size={110} y={700} angle={-8} />
      {f >= millions && f < faim &&
        [0, 1].map((i) => (
          <div key={i} style={{
            position: "absolute", left: 300 + i * 420, top: 900 + i * 40, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#F2ECDF",
            opacity: 0.85, transform: `rotate(${i ? 8 : -8}deg) scale(${ressort(f - millions - i * 8, 260)})`,
            WebkitTextStroke: "8px #15131A", paintOrder: "stroke fill",
          }}>GRRR…</div>
        ))}
      <Sfx at={millions} name="erreur" volume={0.25} />
      <Sfx at={faim} name="claque" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s08 + s09 — la poignée de main au banquier ———

export const Banquier: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tend = mot(p, "s08", 3);
  const serres = mot(p, "s08", 10);
  const devient = p.s.s09 ?? d;
  const poignet = mot(p, "s09", 6);
  const hurle = mot(p, "s09", 8);
  const heros = { x: 300, y: 1520, scale: 1, facing: 1 as const };
  const off = jointWorld({ x: 0, y: 0, scale: 1, pose: P.tend }, "handFront").x;
  const banquier = { x: heros.x + 2 * off, y: 1520, scale: 1, facing: -1 as const };
  const lache = devient + 10;
  const poseB = poseAt(f, FPS, [[0, POSES.debout], [tend - 4, P.tend], [hurle - 2, P.hurle]]);
  const poseH = poseAt(f, FPS, [[0, POSES.debout], [serres - 8, P.tend], [lache, P.recule]], 220);
  const mainB = jointWorld({ ...banquier, pose: poseB }, "handFront");
  const coude = jointWorld({ ...banquier, pose: poseB }, "elbowFront");
  const contact = f >= serres - 2;
  const gel = ease(f, devient, poignet + 6, 0, 1);
  const secoue = f >= hurle ? Math.sin(f * 1.3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 60%" shake={f >= hurle && f < hurle + 12 ? 10 : 0}>
        <Bureau />
        <Svg>
          <OrDefs />
          <Stickman {...banquier} {...BANQUIER} pose={withLean(poseB, f >= hurle ? secoue * 0.4 : breathe(f))} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, PARLE], [tend, RAVI], [devient + 4, "choc"], [hurle, CRIE]])} />
          {/* la main du banquier devient de l'or, jusqu'au poignet */}
          {gel > 0 && (
            <g>
              <circle cx={mainB.x} cy={mainB.y} r={40 * gel} fill={GLOW} opacity={0.35} style={{ filter: "blur(10px)" }} />
              <line x1={mainB.x} y1={mainB.y} x2={mainB.x + (coude.x - mainB.x) * 0.3 * gel} y2={mainB.y + (coude.y - mainB.y) * 0.3 * gel}
                stroke="#E8B030" strokeWidth={26} strokeLinecap="round" />
              <circle cx={mainB.x} cy={mainB.y} r={30 * Math.min(1, gel * 1.5)} fill="url(#orG)" stroke={OR.ombre} strokeWidth={3} />
              <Etincelles f={f} x={mainB.x} y={mainB.y} r={90} n={5} graine="banq" taille={18} />
            </g>
          )}
          <Stickman {...heros} {...HEROS} pose={withLean(poseH, breathe(f))} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, "neutre"], [serres, RAVI], [devient + 4, "choc"], [hurle, "inquiet"]])} />
          <MainsOr p={{ ...heros, pose: poseH }} f={f} k={contact ? 1 : 0.7} />
          <Onde f={f - serres} x={mainB.x} y={mainB.y} color={C.jaune} max={160} />
        </Svg>
      </Camera>
      {f >= hurle && (
        <div style={{
          position: "absolute", left: 620, top: 600, transform: `translate(-50%,-50%) rotate(-6deg) scale(${ressort(f - hurle, 280)})`,
          fontFamily: FONT, fontWeight: 900, fontSize: 110, color: "#F2ECDF", WebkitTextStroke: "10px #15131A", paintOrder: "stroke fill", whiteSpace: "nowrap",
        }}>AAAAH !</div>
      )}
      <Sfx at={serres} name="claque" volume={0.3} />
      <Sfx at={devient + 2} name="ding" volume={0.45} />
      <Sfx at={hurle} name="impact" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s10 + s10b — les mains derrière le dos ———

const FINIS = ["BISES", "TAPES DANS LE DOS", "POIGNÉES DE MAIN"];

export const Dos: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dos = mot(p, "s10", 7);
  const plus = [mot(p, "s10b", 0), mot(p, "s10b", 3), mot(p, "s10b", 9)];
  const heros = { x: 470, y: 1560, scale: 1, facing: 1 as const };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 60%">
        <Rue moment="jour" decalage={f * 7} />
        <Svg>
          {/* passants qui croisent le héros */}
          {PASSANTS.map((look, i) => {
            const x = 1250 - ((f * 9 + i * 600) % 1800);
            return <Stickman key={i} x={x} y={1480} scale={0.78} opacity={0.8} facing={-1} {...look} pose={walkPose(f + i * 9, 0.34)}
              expr={i === 1 ? RAVI : EXPRESSIONS.neutre} blink={blinkAt(f, i)} />;
          })}
          <Stickman {...heros} {...HEROS} pose={marcheAvec(f, P.dosMains)} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, "neutre"], [dos, REGARDE_BAS], [plus[0], TRISTE]])} />
        </Svg>
      </Camera>
      {plus.map((at, i) => {
        if (f < at) return null;
        const s = ressort(f - at, 240, 13);
        const barre = interpolate(f, [at + 8, at + 16], [0, 1], clamp);
        return (
          <div key={i} style={{
            position: "absolute", left: W / 2, top: 520 + i * 135, transform: `translate(-50%, 0) scale(${s})`,
            background: "rgba(13,13,18,0.82)", borderRadius: 22, padding: "10px 34px", fontFamily: FONT, fontWeight: 900, fontSize: 64,
            color: "#F2ECDF", whiteSpace: "nowrap", letterSpacing: 2,
          }}>
            {FINIS[i]}
            <div style={{ position: "absolute", left: 20, top: "50%", height: 12, width: `calc(${barre} * (100% - 40px))`, background: C.moins, borderRadius: 6 }} />
          </div>
        );
      })}
      {plus.map((at, i) => <Sfx key={i} at={at + 10} name="erreur" volume={0.25} />)}
    </AbsoluteFill>
  );
};

// ——— s11 → s12c — ta petite sœur ———

export const Soeur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const court = mot(p, "s11", 3);
  const recules = p.s.s12 !== undefined ? mot(p, "s12", 1) : d;
  const arrete = mot(p, "s12", 5);
  const larmes = mot(p, "s12", 7);
  const replique = p.s.s12b ?? d;
  const voudrais = p.s.s12c ?? d;
  const serrer = mot(p, "s12c", 3);
  const essuyer = mot(p, "s12c", 11);
  const arrivee = arrete;
  const xs = interpolate(f, [0, arrivee], [-120, 470], { ...clamp, easing: Easing.out(Easing.quad) });
  const enCourse = f < arrivee;
  const soeur = { x: xs, y: 1560, scale: 0.62, facing: 1 as const };
  const poseS = enCourse ? marcheAvec(f, P.brasOuverts, 0.55) : poseAt(f - arrivee, FPS, [[0, P.brasOuverts], [larmes - arrivee, P.pleure]]);
  const xh = interpolate(f, [recules, recules + 10], [740, 850], clamp);
  const heros = { x: xh, y: 1560, scale: 1, facing: -1 as const };
  const poseH = poseAt(f, FPS, [[0, POSES.debout], [recules, P.recule], [voudrais + 4, P.approche], [essuyer + 14, P.mainPoitrine]], 140);
  const tremble = f >= serrer && f < essuyer + 14 ? Math.sin(f * 1.6) * 1.5 : 0;
  const teteS = jointWorld({ ...soeur, pose: poseS }, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.1} origin="55% 62%">
        <Salon blur={16} />
        <Svg>
          <Stickman {...soeur} {...SOEUR} rims={SOIR} pose={poseS} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, RAVI], [arrete, DEMANDE], [larmes, PLEURE], [replique, parle(f, { ...DEMANDE, eyes: "rond" }, 5)], [replique + 34, PLEURE]])} />
          {f >= larmes &&
            [0, 1].map((i) => {
              const t = (f - larmes + i * 11) % 24;
              return <ellipse key={i} cx={teteS.x + 20 + i * 30} cy={teteS.y + 20 + t * 3.5} rx={7} ry={10} fill={C.cyan} opacity={interpolate(t, [0, 18, 24], [0.9, 0.9, 0])} />;
            })}
          <Stickman {...heros} {...HEROS} rims={SOIR} pose={withLean(poseH, tremble)} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, RAVI], [recules, "choc"], [arrete + 6, "inquiet"], [voudrais, TRISTE]])} />
          <MainsOr p={{ ...heros, pose: poseH }} f={f} />
        </Svg>
      </Camera>
      <Assombrir a={ease(f, voudrais, essuyer + 20, 0, 0.3)} />
      <Sfx at={recules} name="whoosh" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s13 — tout l'or du monde, personne à serrer dans tes bras ———

export const Seul: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const personne = mot(p, "s13", 7);
  const tas: [number, number][] = [];
  [7, 6, 5, 4, 3, 2].forEach((n, r) => { for (let i = 0; i < n; i++) tas.push([(i - (n - 1) / 2) * 120, -r * 46]); });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.2} to={1} origin="50% 70%">
        <PieceEnOr blur={14} a={0.85} />
        <Svg>
          <OrDefs />
          <Chaise x={140} seat={1340} facing={1} or />
          <Chaise x={940} seat={1340} facing={-1} or />
          <g transform="translate(230 1560) scale(0.5)"><Porte or /></g>
          {tas.map(([x, y], i) => <Lingot key={i} x={540 + x} y={1560 + y} s={0.75} />)}
          <Stickman x={540} y={1300} scale={0.75} {...HEROS} rims={DORE} pose={withLean(P.recroqueville, Math.sin(f / 4) * 1)}
            expr={TRISTE} blink={blinkAt(f, 3)} />
          <Etincelles f={f} x={540} y={1300} r={500} n={12} graine="seul" taille={18} />
        </Svg>
      </Camera>
      <Assombrir a={ease(f, personne - 6, personne + 20, 0.1, 0.5)} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 72%, transparent 0%, transparent 22%, rgba(5,5,12,0.75) 70%)", opacity: ease(f, personne - 6, personne + 20, 0, 1) }} />
      <Sfx at={personne} name="nappe" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s14 + s15 — la cuisine en or, une pomme, tu tends la main (boucle vers s01) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const chose = mot(p, "s14", 9);
  const pomme = p.s.s15 ?? d;
  const tends = mot(p, "s15", 6);
  if (f < pomme) {
    const heros = { x: 260, y: 1560, scale: 1, facing: 1 as const };
    const pose = withLean(P.regarde, breathe(f));
    return (
      <AbsoluteFill>
        <Camera f={f} d={pomme} from={1} to={1.12} origin="66% 66%">
          <PieceEnOr blur={14} a={0.85} />
          <Svg>
            <OrDefs />
            <Table x0={480} x1={1000} top={1300} or />
            <Chaise x={1000} seat={1330} facing={-1} or />
            <g transform="translate(740 1312) scale(0.3)"><Tasse or /></g>
            {/* la seule chose restée normale */}
            <ellipse cx={640} cy={1300} rx={130} ry={60} fill="#FFF2C8" opacity={0.25 * ease(f, chose - 10, chose + 10, 0, 1)} style={{ filter: "blur(20px)" }} />
            <g transform="translate(640 1262) scale(0.25)"><Pomme /></g>
            <Stickman {...heros} {...HEROS} rims={DORE} pose={pose} blink={blinkAt(f, 3)} expr={exprAt(f, [[0, TRISTE], [chose, REGARDE_BAS]])} />
            <MainsOr p={{ ...heros, pose }} f={f} />
          </Svg>
        </Camera>
        <Sfx at={chose} name="ding" volume={0.3} />
      </AbsoluteFill>
    );
  }
  // même gros plan que l'ouverture : le bras revient vers la pomme
  const g = f - pomme;
  const k = interpolate(f, [tends, d], [0, 0.45], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - pomme} from={1.08} to={1} origin="50% 55%">
        <ScenePomme f={f} k={k} touche={null} prix="0,50 €" prixOr={false} fondOr />
      </Camera>
    </AbsoluteFill>
  );
};
