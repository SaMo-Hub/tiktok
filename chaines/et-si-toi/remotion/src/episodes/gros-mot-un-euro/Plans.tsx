import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Cuisine } from "../../decor/Cuisine";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { BIPS, euros, leo, meubleN, T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const NOIR = "#15131A";
const CREME = "#F2ECDF";
const OR = "#F2C14E";
const R = BONES.headR;

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Accessoires de tête ———

const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);

const LunettesSoleil: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.38} ${-R * 0.16} L ${R * 0.12} ${-R * 0.16} Q ${R * 0.1} ${R * 0.22} ${-R * 0.14} ${R * 0.2} Q ${-R * 0.36} ${R * 0.18} ${-R * 0.38} ${-R * 0.16} Z`} fill="#1E2A3A" stroke="#E8E2D2" strokeWidth={R * 0.05} />
    <path d={`M ${R * 0.24} ${-R * 0.16} L ${R * 0.8} ${-R * 0.16} Q ${R * 0.78} ${R * 0.22} ${R * 0.52} ${R * 0.2} Q ${R * 0.26} ${R * 0.18} ${R * 0.24} ${-R * 0.16} Z`} fill="#1E2A3A" stroke="#E8E2D2" strokeWidth={R * 0.05} />
    <path d={`M ${R * 0.12} ${-R * 0.12} L ${R * 0.24} ${-R * 0.12}`} stroke="#E8E2D2" strokeWidth={R * 0.05} />
    <path d={`M ${-R * 0.3} ${-R * 0.12} L ${-R * 0.1} ${R * 0.08}`} stroke="#FFFFFF" strokeWidth={R * 0.04} opacity={0.5} />
  </g>
);

const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const MAMIE: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#CFCFD6", style: "chignon" }, tete: <Lunettes /> };
const MAMIE_PLAGE: Look = { outfit: "gilet", rims: [{ dx: -11, dy: -8, color: "#FFE2A8" }], cheveux: { couleur: "#E2E2E8", style: "chignon" }, tete: <LunettesSoleil /> };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };

const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    cheveux={look.cheveux} held={held} opacity={opacity} tete={look.tete} />
);

const P = {
  debout: POSES.debout,
  parle: { ...POSES.debout, head: 2, armFront: [56, 50] },
  parle2: { ...POSES.debout, head: -4, armBack: [-30, 40], armFront: [70, 30] },
  bras: { ...POSES.debout, lean: -4, head: -8, armBack: [-60, 40], armFront: [80, 40] },
  surpris: POSES.surpris,
  pointe: { ...POSES.debout, head: -4, armFront: [92, -6] },
  rage: { ...POSES.debout, lean: 6, head: 4, armBack: [-30, 90], armFront: [30, 90] },
  rageHaut: { ...POSES.debout, lean: 4, head: -6, armBack: [-150, 30], armFront: [150, -30] },
  pleure: { ...POSES.debout, lean: 10, head: 14, armBack: [40, 150], armFront: [46, 150] },
  poches: { ...POSES.debout, lean: 2, head: 10, armBack: [-30, 10], armFront: [30, 10] },
  pied: { lean: 10, head: 12, armBack: [40, 50], armFront: [62, 40], legBack: [-4, 0], legFront: [70, -110] },
  vis: { ...POSES.debout, lean: 6, head: 6, armBack: [-10, 30], armFront: [70, 40] },
  conduit: { lean: -4, head: 2, armBack: [62, 40], armFront: [70, 50], legBack: [85, -85], legFront: [90, -90] },
  conduitRage: { lean: 6, head: 6, armBack: [62, 40], armFront: [118, 72], legBack: [85, -85], legFront: [90, -90] },
  conduitPanique: { lean: -10, head: -6, armBack: [80, 70], armFront: [130, 90], legBack: [85, -85], legFront: [90, -90] },
  piece: { ...POSES.debout, lean: 6, head: 12, armBack: [-10, 8], armFront: [40, 40] },
  salut: { ...POSES.debout, lean: -2, head: -6, armBack: [-14, 6], armFront: [160, 20] },
  jetski: { lean: 8, head: -6, armBack: [70, 20], armFront: [170, 10], legBack: [70, -80], legFront: [76, -84] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const PARLE: Expression = { ...E.joie, mouth: "sourire" };
const MOQUE: Expression = { eyes: "demi", lid: 0.4, eyeTilt: 8, browY: -0.02, browTilt: 6, mouth: "sourire" };
const INQUIET_TEL: Expression = { ...E.inquiet, look: { x: 0.4, y: -0.6 } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "sourire" ? "cri" : "ovale" } : e;

// ——— Habillages ———

// Texte qui jaillit et monte.
const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.4;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={10}
      paintOrder="stroke fill" opacity={lin(f, dur - 12, dur, 1, 0)} transform={`translate(${x} ${yy}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};

// Pastille lumineuse.
const Pastille: React.FC<{ x: number; y: number; text: string; color: string; k: number; fs?: number }> = ({ x, y, text, color, k, fs = 52 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.62 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Gros mot censuré : bulle « #@!% » barrée d'un bandeau noir « BIP ». (x, y) = pointe de la bulle.
const Juron: React.FC<{ f: number; x: number; y: number; s?: number; dir?: 1 | -1; dur?: number }> = ({ f, x, y, s = 1, dir = 1, dur = 24 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 420, 11);
  const barre = interpolate(ressort(f, 500, 14), [0, 1], [1.7, 1]);
  const op = lin(f, dur - 6, dur, 1, 0);
  const tremble = (random(`j${x}${f}`) - 0.5) * 6;
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${s * k})`} opacity={op}>
      <path d={`M ${-20 * dir} -60 L 0 0 L ${30 * dir} -66 Z`} fill={CREME} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-170 + 60 * dir} y={-210} width={340} height={160} rx={70} fill={CREME} stroke={NOIR} strokeWidth={6} />
      <path d={`M ${-14 * dir} -62 L 2 -10 L ${24 * dir} -64 Z`} fill={CREME} />
      <text x={60 * dir} y={-112} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={ROUGE} letterSpacing={4}>#@!%</text>
      <g transform={`translate(${60 * dir} -98) rotate(-8) scale(${barre})`}>
        <rect x={-150} y={-27} width={300} height={54} rx={6} fill="#0B0B10" />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" letterSpacing={10}>BIP</text>
      </g>
    </g>
  );
};

// Pièce qui s'envole (« −1 € »).
const Piece: React.FC<{ f: number; x: number; y: number; vx?: number; vy?: number; s?: number; label?: boolean }> = ({ f, x, y, vx = 7, vy = -24, s = 1, label = true }) => {
  if (f < 0 || f > 40) return null;
  const px = x + vx * f;
  const py = y + vy * f + 0.75 * f * f;
  const rot = Math.cos(f * 0.5);
  return (
    <g>
      <g transform={`translate(${px} ${py}) scale(${s * Math.max(0.15, Math.abs(rot))} ${s})`}>
        <circle r={36} fill={OR} stroke="#9A6A14" strokeWidth={7} />
        <circle r={24} fill="none" stroke="#D9A23A" strokeWidth={4} />
        {Math.abs(rot) > 0.4 && <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#9A6A14">€</text>}
      </g>
      {label && <Pop f={f} x={x + 150} y={y + 10} text="−1 €" color={ROUGE} size={64} dur={32} />}
    </g>
  );
};

// Pièce simple (pile, bocal).
const Sou: React.FC<{ x: number; y: number; s?: number; a?: number }> = ({ x, y, s = 1, a = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <ellipse rx={30} ry={11} fill="#B88620" />
    <ellipse cy={-5} rx={30} ry={11} fill={OR} stroke="#9A6A14" strokeWidth={3} />
  </g>
);

// Étoile d'impact.
const Impact: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  if (f < 0 || f > 14) return null;
  const k = ressort(f, 300, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={lin(f, 8, 14, 1, 0)}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const l2 = 58 + (i % 2) * 22;
        return <line key={i} x1={Math.cos(a) * 26} y1={Math.sin(a) * 26} x2={Math.cos(a) * l2} y2={Math.sin(a) * l2} stroke="#FFF4C8" strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

// Cœur.
const Coeur: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#E8728A" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 18 C -30 -6 -26 -30 -8 -30 C 0 -30 0 -22 0 -18 C 0 -22 0 -30 8 -30 C 26 -30 30 -6 0 18 Z" fill={color} />
);

// ——— Le bocal à gros mots ———

// (x, y) = bas du bocal. plein : 0..1 (hauteur des pièces). chute : frames des pièces qui tombent dedans.
const Bocal: React.FC<{ x: number; y: number; s?: number; plein: number; chute?: number[]; f?: number; etiquette?: string; deborde?: boolean }> = ({
  x, y, s = 1, plein, chute = [], f = 0, etiquette, deborde,
}) => {
  const w = 340;
  const h = 420;
  const niveau = h * 0.86 * Math.min(1, plein);
  const rangs = Math.floor(niveau / 16);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={w * 0.6} ry={22} fill="#000" opacity={0.35} />
      {/* pièces à l'intérieur */}
      <g>
        {Array.from({ length: rangs }, (_, r) =>
          Array.from({ length: 5 }, (_, i) => (
            <Sou key={`${r}-${i}`} x={-w / 2 + 44 + i * 63 + (r % 2) * 18 - 9} y={-18 - r * 16} s={1} a={(random(`b${r}${i}`) - 0.5) * 24} />
          )),
        )}
      </g>
      {/* pièces qui tombent dedans */}
      {chute.map((t, i) => {
        const g = f - t;
        if (g < 0) return null;
        const fond = -24 - niveau;
        const yy = Math.min(fond, -h - 120 + g * g * 2.6);
        const pose = yy >= fond;
        if (pose && g > 40) return null;
        return <Sou key={i} x={-60 + ((i * 47) % 130)} y={yy} s={1} a={pose ? 8 : g * 25} />;
      })}
      {deborde &&
        Array.from({ length: 9 }, (_, i) => <Sou key={`d${i}`} x={-130 + i * 32} y={-h - 4 - ((i * 7) % 3) * 10 - (i > 2 && i < 6 ? 22 : 0)} s={1} a={(i - 4) * 9} />)}
      {/* verre */}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={56} fill="rgba(190,225,240,0.10)" stroke="#CFE6F0" strokeWidth={9} opacity={0.95} />
      <rect x={-w / 2 + 26} y={-h + 50} width={24} height={h - 120} rx={12} fill="#FFFFFF" opacity={0.28} />
      <rect x={w / 2 - 54} y={-h + 80} width={12} height={h - 200} rx={6} fill="#FFFFFF" opacity={0.18} />
      {/* col et couvercle */}
      <rect x={-w / 2 + 30} y={-h - 30} width={w - 60} height={40} rx={10} fill="rgba(190,225,240,0.15)" stroke="#CFE6F0" strokeWidth={8} />
      {!deborde && <rect x={-w / 2 + 20} y={-h - 62} width={w - 40} height={36} rx={10} fill="#C8413B" stroke={NOIR} strokeWidth={5} />}
      {!deborde && <rect x={-36} y={-h - 52} width={72} height={14} rx={7} fill={NOIR} />}
      {/* étiquette */}
      <g transform={`translate(0 ${-h * 0.5}) rotate(-3)`}>
        <rect x={-130} y={-62} width={260} height={124} rx={14} fill={CREME} stroke={NOIR} strokeWidth={5} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#C8413B" letterSpacing={1}>GROS MOTS</text>
        <text x={0} y={44} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={NOIR}>{etiquette ?? "1 €"}</text>
      </g>
    </g>
  );
};

// ——— Voitures ———

// Voiture de profil tournée vers la droite ; (0, 0) = sol sous le milieu. Fenêtre en trou (evenodd).
const CAISSE = "M -420 -70 Q -425 -205 -380 -228 L -310 -240 L -262 -405 Q -252 -440 -215 -442 L 110 -442 Q 150 -440 172 -418 L 292 -256 L 405 -236 Q 448 -226 450 -170 L 452 -70 Q 452 -40 420 -40 L -390 -40 Q -420 -40 -420 -70 Z";
const VITRE = "M -282 -250 L -240 -408 L 105 -408 Q 130 -406 145 -392 L 255 -252 Z";

const VoitureInterieur: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={VITRE} fill="#3B4560" />
    <path d="M -282 -250 L -220 -330 L -200 -250 Z" fill="#2C3348" />
    <rect x={-250} y={-380} width={60} height={130} rx={18} fill="#2A2F40" />
  </g>
);

const VoitureCaisse: React.FC<{ x: number; y: number; s?: number; couleur?: string; retro?: number; passager?: boolean; volant?: boolean }> = ({
  x, y, s = 1, couleur = "#C8473F", retro = -1, passager, volant,
}) => {
  const vol = retro >= 0;
  const rx = vol ? 250 + retro * 9 : 250;
  const ry = vol ? -278 - retro * 18 + retro * retro * 1.2 : -278;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {passager && (
        <g>
          <path d={VITRE} fill="#3B4560" />
          <circle cx={20} cy={-330} r={58} fill={C.silhouette} />
          <rect x={-30} y={-280} width={110} height={40} rx={20} fill={C.silhouette} />
        </g>
      )}
      {volant && <ellipse cx={150} cy={-275} rx={16} ry={52} transform="rotate(-24 150 -275)" fill="none" stroke={NOIR} strokeWidth={14} />}
      <path d={`${CAISSE} ${VITRE}`} fill={couleur} fillRule="evenodd" />
      <path d={VITRE} fill="#BFE0F0" opacity={0.08} />
      <path d="M -200 -405 L -150 -405 L -250 -252 L -290 -252 Z" fill="#FFFFFF" opacity={0.1} />
      <rect x={-170} y={-412} width={22} height={166} fill={couleur} />
      <path d="M -160 -240 L -160 -64" stroke="#000" strokeOpacity={0.22} strokeWidth={5} />
      <rect x={-110} y={-210} width={56} height={14} rx={7} fill="#000" opacity={0.3} />
      <rect x={-420} y={-140} width={872} height={18} fill="#000" opacity={0.12} />
      <rect x={412} y={-214} width={36} height={30} rx={8} fill="#FFE9A8" />
      <rect x={-424} y={-214} width={22} height={40} rx={6} fill="#E04040" />
      {[-262, 282].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-60} r={82} fill={NOIR} opacity={0.9} />
          <circle cx={cx} cy={-60} r={66} fill="#141218" />
          <circle cx={cx} cy={-60} r={28} fill="#6A6A74" />
        </g>
      ))}
      {/* rétroviseur */}
      <g transform={`translate(${rx} ${ry}) rotate(${vol ? retro * 28 : 0})`}>
        {!vol && <rect x={-8} y={0} width={16} height={22} fill={NOIR} />}
        <path d="M -10 -34 L 46 -34 Q 58 -34 58 -20 L 58 6 Q 58 16 46 16 L -10 16 Z" fill={couleur} stroke={NOIR} strokeWidth={5} />
        <rect x={-4} y={-26} width={52} height={34} rx={6} fill="#9FC6DE" />
      </g>
    </g>
  );
};

// Camion de livraison (arrière), (x, y) = coin bas gauche.
const Camion: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-720} width={620} height={640} rx={14} fill="#E3DED4" stroke={NOIR} strokeWidth={6} />
    <rect x={0} y={-450} width={620} height={60} fill="#D8A43A" />
    <text x={50} y={-470} fontFamily={FONT} fontWeight={900} fontSize={66} fill="#3A3A44">LIVRAISONS</text>
    <rect x={20} y={-110} width={600} height={40} fill="#5A5A64" />
    <rect x={30} y={-160} width={40} height={50} rx={6} fill="#E04040" />
    {[120, 470].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-60} r={70} fill="#141218" />
        <circle cx={cx} cy={-60} r={28} fill="#6A6A74" />
      </g>
    ))}
  </g>
);

// Scooter avec son pilote casqué, (x, y) = sol.
const Scooter: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(-30 -40)`}>
      <Stickman x={0} y={0} scale={0.62} facing={1} pose={{ lean: 14, head: -4, armBack: [80, 20], armFront: [84, 14], legBack: [70, -40], legFront: [76, -46] }}
        expr={MOQUE} blink={blinkAt(f, 5)} outfit="gilet" rims={RIM_FROID} shadow={false}
        tete={<path d={`M ${-R * 1.08} ${R * 0.1} A ${R * 1.1} ${R * 1.1} 0 0 1 ${R * 1.08} ${-R * 0.1} L ${R * 0.4} ${-R * 0.1} L ${R * 0.4} ${R * 0.3} L ${-R * 1.08} ${R * 0.3} Z`} fill="#E8D25A" />} />
    </g>
    <path d="M -170 -70 Q -180 -150 -90 -150 L 40 -150 L 70 -80 Z" fill="#3E9AC8" stroke={NOIR} strokeWidth={5} />
    <path d="M 60 -80 L 130 -260 L 150 -250 L 90 -80 Z" fill="#3E9AC8" stroke={NOIR} strokeWidth={5} />
    <rect x={110} y={-280} width={70} height={18} rx={9} fill={NOIR} />
    {[-130, 130].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-40} r={40} fill="#141218" />
        <circle cx={cx} cy={-40} r={14} fill="#6A6A74" />
      </g>
    ))}
  </g>
);

// ——— La route (ouverture, bouchons, photo, fin) ———

const VX = 540;
const VY = 1500;
const HERO = { x: VX - 20, y: VY - 77, scale: 0.62, facing: 1 as const };
const COULEURS = ["#5E8FC8", "#E0B44A", "#7A7E96", "#3E9A5A", "#D8D2C8", "#8A4A6A"];

const Route: React.FC<{
  f: number; pose: Pose; expr: Expression; retro?: number; camion?: number; scooter?: React.ReactNode; extras?: React.ReactNode; avant?: React.ReactNode;
}> = ({ f, pose, expr, retro = -1, camion, scooter, extras, avant }) => {
  const place: Place = { ...HERO, pose };
  return (
    <AbsoluteFill>
      <Rue moment="jour" blur={12} floorY={1250} />
      <Svg>
        {/* file d'en face, floue */}
        <g style={{ filter: "blur(3px)" }}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <VoitureCaisse x={-160 + i * 470 + ((f * 0.4) % 1)} y={1330} s={0.5} couleur={COULEURS[(i + 2) % 6]} passager />
            </g>
          ))}
        </g>
        <rect x={0} y={1330} width={W} height={20} fill="#3A3640" opacity={0.6} />
        {/* voitures de devant et de derrière */}
        <VoitureCaisse x={1470} y={VY + 30} s={1} couleur={COULEURS[0]} passager />
        <VoitureCaisse x={-380} y={VY + 30} s={1} couleur={COULEURS[3]} passager />
        {camion !== undefined && <Camion x={camion} y={VY + 40} />}
        {/* la voiture du héros */}
        <VoitureInterieur x={VX} y={VY} />
        <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        <VoitureCaisse x={VX} y={VY} couleur="#C8473F" retro={retro} volant />
        {avant}
        {scooter}
        {/* chaussée au premier plan */}
        <rect x={0} y={VY + 30} width={W} height={H - VY} fill="#3A3640" />
        <rect x={0} y={VY + 30} width={W} height={10} fill="#56506A" />
        {[0, 1, 2].map((i) => <rect key={i} x={-100 + i * 420} y={VY + 200} width={220} height={18} fill="#E9E6DF" opacity={0.45} />)}
        {extras}
      </Svg>
    </AbsoluteFill>
  );
};

const teteHero = (pose: Pose) => jointWorld({ ...HERO, pose }, "head");

// ——— s00-s01 — ouverture : BIP dans les bouchons ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const bip = BIPS.ouverture - o;
  const bouchons = mot(p, "s01b", 4);
  const pose = poseAt(f, FPS, [[0, P.conduitRage], [bip + 16, P.conduit], [bouchons, withLean(P.conduit, -3)]], 200);
  const shake = f >= bip + 16 ? 0 : Math.sin(f * 2.2) * 14;
  const poseV: Pose = { ...pose, armFront: [pose.armFront[0], pose.armFront[1] + shake] };
  const expr = exprAt(f, [[0, E.rage], [bip + 18, E.choc], [mot(p, "s01", 3), INQUIET_TEL], [bouchons, E.gene]]);
  const tete = teteHero(poseV);
  const zoom = interpolate(f, [bip + 14, bip + 40], [1.5, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 61%">
        <Route f={f} pose={poseV} expr={expr}
          extras={<>
            <Juron f={f - bip} x={tete.x + 70} y={tete.y - 30} s={0.75} />
            <Piece f={f - bip - 6} x={tete.x + 120} y={tete.y - 40} vx={9} vy={-20} />
            {/* klaxons des autres */}
            {f >= bouchons && <Pop f={f - bouchons} x={980} y={1120} text="TUUUT !" color={CREME} size={56} />}
          </>} />
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Écran de téléphone / appli bancaire ———

const Telephone: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; titre?: string }> = ({ x, y, w, h, children, titre = "MA BANQUE" }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={70} fill={NOIR} stroke="#4A4A55" strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} rx={56} fill="#EEF1F6" />
    <clipPath id={`ecran${x}${y}`}><rect x={x} y={y} width={w} height={h} rx={56} /></clipPath>
    <g clipPath={`url(#ecran${x}${y})`}>
      <rect x={x} y={y} width={w} height={160} fill="#2E5FB8" />
      <text x={x + w / 2} y={y + 110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" letterSpacing={3}>{titre}</text>
      {children}
    </g>
  </g>
);

// Ligne de virement : −1,00 € · GROS MOT · → destinataire.
const Ligne: React.FC<{ x: number; y: number; w: number; dest: string; heure: string; k?: number; surligne?: number }> = ({ x, y, w, dest, heure, k = 1, surligne = 0 }) => (
  <g opacity={Math.min(1, k * 1.5)} transform={`translate(${(1 - k) * 80} 0)`}>
    {surligne > 0 && <rect x={x + 10} y={y - 6} width={w - 20} height={118} rx={20} fill={JAUNE} opacity={0.35 * surligne} />}
    <rect x={x + 20} y={y} width={w - 40} height={106} rx={18} fill="#FFFFFF" stroke="#D3D8E2" strokeWidth={3} />
    <circle cx={x + 74} cy={y + 53} r={30} fill="#FCE3E3" />
    <text x={x + 74} y={y + 66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={ROUGE}>!</text>
    <text x={x + 122} y={y + 46} fontFamily={FONT} fontWeight={900} fontSize={32} fill={NOIR}>GROS MOT · {heure}</text>
    <text x={x + 122} y={y + 86} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#5A6070">→ {dest}</text>
    <text x={x + w - 40} y={y + 66} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={38} fill={ROUGE}>−1,00 €</text>
  </g>
);

// ——— s02 — la règle ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tampon = mot(p, "s02", 3);
  const notif = mot(p, "s02", 9);
  const qui = mot(p, "s02b", 0);
  const mystere = mot(p, "s02b", 4);
  const PX = 420;
  const PY = 560;
  const PW = 560;
  const PH = 980;
  const kn = ressort(f - notif, 220, 14);
  const kq = ressort(f - qui, 260, 10);
  const place: Place = { x: 230, y: 1800, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [qui, P.bras], [mystere, P.surpris]]), breathe(f)) };
  const expr = exprAt(f, [[0, E.concentre], [notif + 6, E.choc], [qui, E.inquiet], [mystere, E.ebahi]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.06} origin="60% 50%">
        <Svg>
          <Telephone x={PX} y={PY} w={PW} h={PH}>
            <text x={PX + PW / 2} y={PY + 250} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#5A6070">SOLDE</text>
            <text x={PX + PW / 2} y={PY + 340} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill={NOIR}>{f >= notif ? "298,00 €" : "299,00 €"}</text>
            {/* notification */}
            <g transform={`translate(0 ${(1 - kn) * -300})`} opacity={Math.min(1, kn * 2)}>
              <rect x={PX + 24} y={PY + 410} width={PW - 48} height={300} rx={30} fill="#FFFFFF" stroke="#D3D8E2" strokeWidth={4} />
              <text x={PX + 60} y={PY + 480} fontFamily={FONT} fontWeight={900} fontSize={40} fill={ROUGE}>−1,00 €</text>
              <text x={PX + 60} y={PY + 535} fontFamily={FONT} fontWeight={900} fontSize={34} fill={NOIR}>MOTIF : GROS MOT</text>
              <text x={PX + 60} y={PY + 600} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#5A6070">DESTINATAIRE :</text>
              <g transform={`translate(${PX + PW / 2} ${PY + 668}) scale(${1 + 0.5 * kq})`}>
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={kq > 0.05 ? ROUGE : NOIR}>???</text>
              </g>
            </g>
          </Telephone>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
          {f >= mystere && (
            <text x={300} y={980} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={260 * ressort(f - mystere, 300, 9)} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill"
              transform={`rotate(${-8 + Math.sin(f / 6) * 3} 300 980)`}>?</text>
          )}
        </Svg>
      </Camera>
      <Tampon f={f - tampon} text="1 GROS MOT = 1 €" color={ROUGE} x={540} y={1545} angle={-4} size={78} />
    </AbsoluteFill>
  );
};

// ——— Cartes bocal à gros mots ———

export const CarteBocal: React.FC<PlanProps & { id: string; n: number; sujet: string; heure: string }> = (p) => {
  const { f, d, n, sujet, heure } = p;
  const titre = ressort(f - 1, 220, 13);
  const kb = ressort(f - 4, 160, 12);
  const ks = ressort(f - 10, 260, 12);
  const chute = Array.from({ length: 4 + n * 2 }, (_, i) => 14 + i * 5);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 64%, rgba(242,193,78,0.22) 0%, transparent 50%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 60%">
        <div style={{ position: "absolute", top: 470, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 108, color: "#F2ECDF",
          transform: `translateY(${(1 - titre) * -260}px)`, opacity: Math.min(1, titre * 2), letterSpacing: 2, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
          GROS MOT <span style={{ color: JAUNE }}>N°{n}</span>
        </div>
        <Svg>
          <g transform={`translate(540 668) scale(${ks}) rotate(-2)`} opacity={Math.min(1, ks * 2)}>
            <rect x={-sujet.length * 26 - 50} y={-58} width={sujet.length * 52 + 100} height={116} rx={20} fill={ROUGE} />
            <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={74} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
          </g>
          <Pastille x={540} y={800} text={heure} color={C.cyan} k={ressort(f - 14, 240, 14)} fs={42} />
          <g transform={`translate(0 ${(1 - kb) * 700})`}>
            <Bocal x={540} y={1310} s={0.86} plein={0.12 + n * 0.2} chute={chute} f={f} />
          </g>
          <Juron f={f - 18} x={360} y={1000} s={0.62} dir={-1} dur={d} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s03 — les bouchons ———

export const Bouchons: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const scoot0 = mot(p, "s03", 1);
  const choc = mot(p, "s03", 4) + 2;
  const retro = BIPS.retro - o;
  const camionT = mot(p, "s03c", 1);
  const bipsC = BIPS.camion.map((t) => t - o);
  const neuf = mot(p, "s03e", 1);
  const perdu = T.perdu[0] - o;
  const xs = interpolate(f, [scoot0, choc, choc + 20], [-320, 780, 1500], clamp);
  const camion = interpolate(f, [camionT - 4, camionT + 10], [1500, 760], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const enRage = (f >= retro && f < retro + 22) || (f >= bipsC[0] && f < bipsC[2] + 20);
  const pose = enRage ? P.conduitRage : f >= perdu ? P.conduitPanique : P.conduit;
  const shake = enRage ? Math.sin(f * 2.2) * 14 : 0;
  const poseV: Pose = withLean({ ...pose, armFront: [pose.armFront[0], pose.armFront[1] + shake] }, breathe(f));
  const expr = exprAt(f, [[0, E.neutre], [choc, E.choc], [retro, E.rage], [retro + 22, E.inquiet], [camionT + 6, E.choc], [bipsC[0], E.rage], [bipsC[2] + 20, E.inquiet], [perdu, E.panique]]);
  const tete = teteHero(poseV);
  const jurons = [retro, ...bipsC];
  const flux = f >= perdu && f < perdu + 60 ? Array.from({ length: 10 }, (_, i) => perdu + i * 6) : [];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin="50% 62%" shake={f >= choc && f < choc + 6 ? 16 : 0}>
        <Route f={f} pose={poseV} expr={expr} retro={f >= choc ? f - choc : -1} camion={f >= camionT - 4 ? camion : undefined}
          scooter={f >= scoot0 && f < choc + 22 ? <Scooter x={xs} y={VY + 140} s={0.85} f={f} /> : null}
          extras={<>
            <Impact f={f - choc} x={VX + 260} y={VY - 270} />
            {jurons.map((t, i) => <Juron key={i} f={f - t} x={tete.x + 60 + i * 14} y={tete.y - 40 - i * 40} s={0.7} />)}
            {jurons.map((t, i) => <Piece key={`p${i}`} f={f - t - 4} x={tete.x + 120} y={tete.y - 30} vx={7 + i * 2} vy={-22 + i} />)}
            {flux.map((t, i) => <Piece key={`f${i}`} f={f - t} x={tete.x + 110} y={tete.y - 20} vx={5 + (i % 3) * 3} vy={-20 - (i % 4) * 2} label={false} />)}
            <Pastille x={540} y={600} text="9 H 00" color={C.cyan} k={ressort(f - neuf, 240, 14)} fs={46} />
            {f >= perdu && (
              <text x={540} y={800} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170 * ressort(f - perdu - 8, 260, 10)} fill={ROUGE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">−47 €</text>
            )}
          </>} />
      </Camera>
      <Flash f={f - choc} dur={3} />
    </AbsoluteFill>
  );
};

// ——— Léo ———

const PastilleLeo: React.FC<{ x: number; y: number; f: number; k?: number }> = ({ x, y, f, k = 1 }) => {
  const v = leo(f);
  const color = v <= 0 ? ROUGE : v < 50 ? PECHE : JAUNE;
  return <Pastille x={x} y={y} text={`LÉO : ${euros(v)}`} color={color} k={k} fs={44} />;
};

export const LeoJure: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const jure = mot(p, "s04", 4);
  const salut = mot(p, "s04l", 0);
  const cava = mot(p, "s04m", 0);
  const b1 = BIPS.salut - o;
  const b2 = BIPS.cava - o;
  const deux = mot(p, "s04b", 0);
  const toi: Place = { x: 290, y: 1520, scale: 0.78, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [b1, P.surpris], [deux, P.debout]]), breathe(f)) };
  const leoPose = poseAt(f, FPS, [[0, P.parle], [salut, P.salut], [cava, P.parle2], [deux, P.bras]], 220);
  const lp: Place = { x: 770, y: 1520, scale: 0.78, facing: -1, pose: withLean(leoPose, breathe(f, 1.6)) };
  const leoExpr = parle(f, jure - 20, deux, exprAt(f, [[0, PARLE], [deux, E.fouRire]]));
  const toiExpr = exprAt(f, [[0, E.neutre], [jure, E.gene], [b1, E.ebahi], [deux, E.gene]]);
  const tL = jointWorld(lp, "head");
  // petits jurons silencieux pendant « jure à chaque phrase »
  const muets = [jure, jure + 9, jure + 18];
  const pieces = [b1, b2];
  return (
    <AbsoluteFill>
      <Bureau />
      <Camera f={f} d={d} from={1.0} to={1.07} origin="60% 60%">
        <Svg>
          <Perso p={toi} look={TOI} expr={toiExpr} blink={blinkAt(f, 3)} />
          <Perso p={lp} look={LEO} expr={leoExpr} blink={blinkAt(f, 4)} />
          {muets.map((t, i) => <Juron key={`m${i}`} f={f - t} x={tL.x - 40 - i * 30} y={tL.y - 60 - i * 50} s={0.5} dir={-1} dur={16} />)}
          <Juron f={f - b1} x={tL.x - 60} y={tL.y - 40} s={0.72} dir={-1} />
          <Juron f={f - b2} x={tL.x - 40} y={tL.y - 80} s={0.72} dir={-1} />
          {pieces.map((t, i) => <Piece key={i} f={f - t - 3} x={lp.x + 30} y={lp.y - 260} vx={-6 + i * 3} vy={-24} />)}
          <PastilleLeo x={770} y={760} f={o + f} k={ressort(f - 6, 220, 14)} />
          {f >= deux && <Pop f={f - deux} x={540} y={1000} text="−2 €" color={ROUGE} size={110} dur={30} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Machine à café.
const MachineCafe: React.FC<{ x: number; y: number; refuse: number }> = ({ x, y, refuse }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-700} width={260} height={700} rx={18} fill="#3A3F4C" stroke={NOIR} strokeWidth={6} />
    <rect x={24} y={-660} width={212} height={130} rx={10} fill={refuse >= 0 && Math.floor(refuse / 6) % 2 === 0 ? "#5A1E22" : "#14301E"} />
    <text x={130} y={-610} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={refuse >= 0 ? "#FF6A6A" : "#7CF0A0"}>{refuse >= 0 ? "SOLDE" : "CAFÉ"}</text>
    <text x={130} y={-562} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={refuse >= 0 ? "#FF6A6A" : "#7CF0A0"}>{refuse >= 0 ? "INSUFFISANT" : "3,50 €"}</text>
    {[0, 1, 2].map((i) => <rect key={i} x={30 + i * 72} y={-490} width={56} height={56} rx={10} fill="#C8413B" />)}
    <rect x={60} y={-330} width={140} height={160} rx={8} fill="#1E2028" />
    <path d="M 105 -250 L 155 -250 L 150 -190 L 110 -190 Z" fill="#EDE6D6" opacity={refuse >= 0 ? 0.25 : 0} />
    <text x={130} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#E8E2D2" opacity={0.8}>CAFÉ</text>
  </g>
);

export const Cafe: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const cafe = mot(p, "s05", 10);
  const midi = mot(p, "s05b", 1);
  const vide = mot(p, "s05b", 5);
  const lp: Place = { x: 520, y: 1520, scale: 0.8, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.piece], [cafe, P.pleure], [vide, P.poches]]), breathe(f, 1.4)) };
  const expr = exprAt(f, [[0, E.concentre], [cafe, E.sanglots], [vide, { ...E.sanglots, mouth: "cri" }]]);
  const refuse = f >= cafe - 4 ? f - cafe + 4 : -1;
  return (
    <AbsoluteFill>
      <Bureau />
      <Camera f={f} d={d} from={1.02} to={1.1} origin="55% 60%">
        <Svg>
          <MachineCafe x={720} y={1520} refuse={refuse} />
          <Perso p={lp} look={LEO} expr={expr} blink={blinkAt(f, 4)} />
          {f >= vide && (
            <g>
              {[-1, 1].map((sg) => (
                <path key={sg} d={`M ${lp.x + sg * 40 - 26} ${lp.y - 300} L ${lp.x + sg * 40 + 26} ${lp.y - 300} L ${lp.x + sg * 40 + 12} ${lp.y - 240} L ${lp.x + sg * 40 - 12} ${lp.y - 240} Z`} fill="#EDE6D6" />
              ))}
              {/* papillon de nuit qui s'envole de la poche */}
              <g transform={`translate(${lp.x + 40 + (f - vide) * 3} ${lp.y - 320 - (f - vide) * 5})`}>
                <path d={`M 0 0 Q -30 ${-20 + Math.sin(f) * 12} -40 10 Q -20 16 0 0 Q 30 ${-20 + Math.sin(f) * 12} 40 10 Q 20 16 0 0`} fill="#9A9488" />
              </g>
            </g>
          )}
          <PastilleLeo x={520} y={720} f={o + f} />
          <Pastille x={540} y={600} text={f >= midi ? "12 H 00" : "10 H 00"} color={C.cyan} k={1} fs={40} />
        </Svg>
      </Camera>
      {f >= vide && <Tampon f={f - vide - 4} text="0 €" color={ROUGE} x={300} y={980} angle={-8} size={120} />}
    </AbsoluteFill>
  );
};

export const Orteil: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const cogne = mot(p, "s05c", 2) + 2;
  const bip = BIPS.orteil - o;
  const decouvert = mot(p, "s05d", 0);
  const marche = f < cogne;
  const x = marche ? interpolate(f, [0, cogne], [260, 600], clamp) : 600 + Math.sin((f - cogne) / 4) * 18;
  const saut = marche ? 0 : Math.abs(Math.sin((f - cogne) / 4)) * 46;
  const pose = marche ? walkPose(f, 0.5) : P.pied;
  const lp: Place = { x, y: 1520 - saut, scale: 0.8, facing: 1, pose };
  const expr = exprAt(f, [[0, E.neutre], [cogne, E.douleur], [bip, { ...E.douleur, mouth: "cri", fx: { sueur: true, eclat: true } }], [decouvert, E.sanglots]]);
  const tL = jointWorld(lp, "head");
  return (
    <AbsoluteFill>
      <Bureau />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="60% 70%" shake={f >= cogne && f < cogne + 7 ? 18 : 0}>
        <Svg>
          {/* pied de bureau */}
          <rect x={760} y={1100} width={300} height={36} fill="#7A5A3E" />
          <rect x={770} y={1136} width={40} height={384} fill="#5E4430" />
          <Perso p={lp} look={LEO} expr={expr} blink={blinkAt(f, 4)} />
          <Impact f={f - cogne} x={790} y={1490} s={1.1} />
          {f >= cogne && f < cogne + 40 && <Pop f={f - cogne} x={800} y={1400} text="AÏE" color={CREME} size={70} />}
          <Juron f={f - bip} x={tL.x + 50} y={tL.y - 40} s={0.75} />
          <Piece f={f - bip - 3} x={lp.x} y={lp.y - 240} vx={-5} vy={-24} />
          <PastilleLeo x={540} y={680} f={o + f} />
        </Svg>
      </Camera>
      <Tampon f={f - decouvert} text="À DÉCOUVERT" color={ROUGE} x={540} y={900} angle={-6} size={96} />
    </AbsoluteFill>
  );
};

// ——— s06 — le meuble en kit ———

export const Meuble: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const vis = mot(p, "s06", 6);
  const rafale = BIPS.rafale.map((t) => t - o);
  const fin = rafale[rafale.length - 1];
  const cent = mot(p, "s06b", 0);
  const enRafale = f >= rafale[0] && f < fin + 14;
  const pose = poseAt(f, FPS, [[0, P.vis], [vis, P.surpris], [rafale[0], P.rageHaut], [cent, P.pleure]], 240);
  const hp: Place = { x: 300, y: 1560, scale: 0.8, facing: 1, pose: withLean(pose, enRafale ? Math.sin(f * 1.7) * 4 : breathe(f)) };
  const expr = exprAt(f, [[0, E.concentre], [vis, E.choc], [vis + 18, E.inquiet], [rafale[0], E.rage], [cent, E.sanglots]]);
  const tete = jointWorld(hp, "head");
  const tombe = f >= fin + 4 ? Math.min(1, (f - fin - 4) / 12) : 0;
  const n = meubleN(o + f);
  const POS = [[-150, -60], [140, -120], [-60, -230], [200, 10], [-220, 110], [70, -330], [230, -280]];
  const tournevis = (
    <g transform="rotate(-30)">
      <rect x={-8} y={-10} width={16} height={60} rx={6} fill="#C8413B" />
      <rect x={-3} y={-60} width={6} height={52} fill="#B8BCC6" />
    </g>
  );
  return (
    <AbsoluteFill>
      <Salon nuit />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 60%" shake={enRafale ? 12 : 0}>
        <Svg>
          {/* armoire à moitié montée */}
          <g>
            <rect x={600} y={760} width={34} height={800} fill="#C79A62" stroke="#7A5A3E" strokeWidth={5} />
            <g transform={`rotate(${tombe * 72} 1000 1560)`}>
              <rect x={966} y={760} width={34} height={800} fill="#C79A62" stroke="#7A5A3E" strokeWidth={5} />
            </g>
            <g transform={`rotate(${4 + tombe * 10} 600 760)`}>
              <rect x={600} y={740} width={400} height={30} fill="#D4A86E" stroke="#7A5A3E" strokeWidth={5} />
            </g>
            <rect x={640} y={1180} width={320} height={26} fill="#D4A86E" stroke="#7A5A3E" strokeWidth={4} />
            {/* trou sans vis */}
            <circle cx={617} cy={1000} r={9} fill="#3A2A1C" />
            {f >= vis + 4 && (
              <g transform={`translate(617 1000) scale(${ressort(f - vis - 4, 260, 10)})`}>
                <circle r={54} fill="none" stroke={ROUGE} strokeWidth={8} strokeDasharray="16 10" />
                <text x={78} y={20} fontFamily={FONT} fontWeight={900} fontSize={80} fill={ROUGE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">?</text>
              </g>
            )}
            {/* planches et notice au sol */}
            <rect x={420} y={1530} width={420} height={26} fill="#C79A62" stroke="#7A5A3E" strokeWidth={4} transform="rotate(-2 630 1543)" />
            <g transform="translate(150 1560) rotate(-6)">
              <rect x={0} y={-60} width={170} height={60} fill="#F2ECDF" stroke={NOIR} strokeWidth={3} />
              <path d="M 20 -40 L 60 -40 M 20 -22 L 120 -22 M 80 -48 L 140 -10" stroke="#5A6070" strokeWidth={4} />
            </g>
          </g>
          <Impact f={f - fin - 16} x={1000} y={1540} s={1.2} />
          <Perso p={hp} look={TOI} expr={expr} blink={blinkAt(f, 1)} held={f < rafale[0] ? tournevis : undefined} />
          {rafale.map((t, i) => <Juron key={i} f={f - t} x={tete.x + POS[i][0]} y={tete.y + POS[i][1]} s={0.6} dir={POS[i][0] < 0 ? -1 : 1} dur={20} />)}
          {rafale.map((t, i) => <Piece key={`p${i}`} f={f - t - 2} x={tete.x} y={tete.y} vx={((i % 4) - 1.5) * 6} vy={-26 + (i % 3) * 2} label={false} />)}
          {n > 0 && f < cent + 10 && (
            <text x={760} y={700} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill"
              transform={`rotate(-6 760 700)`}>×{n}</text>
          )}
          {f >= cent && (
            <text x={680} y={720} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190 * ressort(f - cent, 260, 10)} fill={ROUGE} stroke={NOIR} strokeWidth={16} paintOrder="stroke fill">−112 €</text>
          )}
        </Svg>
      </Camera>
      {f >= vis + 4 && f < rafale[0] && <Tampon f={f - vis - 4} text="1 VIS MANQUANTE" color={JAUNE} x={560} y={650} angle={-4} size={64} />}
    </AbsoluteFill>
  );
};

// ——— s07 — l'appli : destinataire, le bocal ———

export const Appli: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ouvre = mot(p, "s07b", 0);
  const dest = mot(p, "s07b", 4);
  const bocal = mot(p, "s07b", 6);
  const PX = 230;
  const PY = 650;
  const PW = 620;
  const PH = 1060;
  const defile = f < dest ? f * 26 : dest * 26 + (1 - Math.exp(-(f - dest) / 5)) * 60;
  const heures = ["21:04", "21:04", "21:04", "21:03", "15:12", "12:01", "9:58", "8:47", "8:12", "8:11", "8:11", "8:05"];
  const lignes = Array.from({ length: 40 }, (_, i) => i);
  const kz = ressort(f - dest, 200, 12);
  const kp = ressort(f - 2, 200, 14);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <g transform={`translate(540 1110) scale(${0.6 + 0.4 * kp}) translate(-540 -1110)`} opacity={Math.min(1, kp * 2)}>
            <Telephone x={PX} y={PY} w={PW} h={PH} titre="MES VIREMENTS">
              <g transform={`translate(0 ${-((defile % (125 * 12)) )})`}>
                {lignes.map((i) => (
                  <Ligne key={i} x={PX} y={PY + 190 + i * 125} w={PW} dest={f >= bocal ? "LE BOCAL" : "???"} heure={heures[i % heures.length]} />
                ))}
              </g>
            </Telephone>
          </g>
          {f >= ouvre && (
            <g transform={`translate(540 1060) scale(${kz})`} opacity={Math.min(1, kz * 2)}>
              <rect x={-420} y={-110} width={840} height={220} rx={40} fill={NOIR} stroke={JAUNE} strokeWidth={8} />
              <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#E8E2D2" letterSpacing={3}>DESTINATAIRE</text>
              <text x={0} y={64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96 * (f >= bocal ? 1 + 0.25 * (1 - ressort(f - bocal, 300, 10)) : 1)} fill={f >= bocal ? JAUNE : ROUGE}>{f >= bocal ? "LE BOCAL" : "???"}</text>
            </g>
          )}
          {f >= bocal + 4 && (
            <g transform={`translate(870 930) scale(${ressort(f - bocal - 4, 240, 12) * 0.55}) rotate(8)`}>
              <Bocal x={0} y={0} plein={0.75} />
            </g>
          )}
        </Svg>
      </Camera>
      {f < ouvre && f >= 0 && (
        <AbsoluteFill>
          <Svg>
            <text x={540} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92 * ressort(f, 260, 12)} fill={JAUNE} stroke={NOIR} strokeWidth={12} paintOrder="stroke fill">QUI ENCAISSE ?</text>
          </Svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ——— s08 — le bocal de Mamie ———

export const BocalMamie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const gm = mot(p, "s08", 3);
  const mp: Place = { x: 830, y: 1560, scale: 0.8, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [gm, P.pointe]]), breathe(f)) };
  const chute = Array.from({ length: 12 }, (_, i) => i * 4);
  return (
    <AbsoluteFill>
      <Cuisine />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 38% 62%, rgba(255,214,120,0.35) 0%, transparent 45%)" }} />
      <Camera f={f} d={d} from={1.12} to={1.0} origin="40% 62%">
        <Svg>
          <rect x={60} y={1380} width={700} height={40} rx={8} fill="#8A6A48" />
          <rect x={80} y={1420} width={660} height={140} fill="#6A503A" />
          <Bocal x={400} y={1380} s={1.1} plein={1} deborde chute={chute} f={f} />
          <g transform={`translate(560 1020) rotate(12)`}>
            <line x1={-40} y1={-40} x2={0} y2={0} stroke="#C8B48A" strokeWidth={4} />
            <rect x={-10} y={-10} width={170} height={80} rx={10} fill="#F2E2B8" stroke={NOIR} strokeWidth={4} />
            <text x={75} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={NOIR}>MAMIE</text>
          </g>
          <Perso p={mp} look={MAMIE} expr={exprAt(f, [[0, E.sournois], [gm, E.fier]])} blink={blinkAt(f, 6)} />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (f * 0.05 + i) % 1;
            return <circle key={i} cx={260 + i * 60} cy={900 - a * 200} r={6} fill="#FFF4C8" opacity={1 - a} />;
          })}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s08b-d — le souvenir : chez Mamie, il y a 20 ans ———

export const Souvenir: React.FC<PlanProps> = (p) => {
  const { f, d, s } = p;
  const piece = mot(p, "s08b", 10);
  const compter = s["s08c"];
  const leoT = s["s08d"];
  const mercredi = mot(p, "s08d", 4);
  const mp: Place = { x: 820, y: 1560, scale: 0.8, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.pointe], [compter, P.debout], [leoT + 8, P.pointe]]), breathe(f)) };
  const kid: Place = { x: 360, y: 1560, scale: 0.46, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [piece - 10, P.piece], [piece + 14, P.debout]]), breathe(f)) };
  const lx = interpolate(f, [leoT, leoT + 24], [-120, 200], clamp);
  const leoKid: Place = { x: lx, y: 1560, scale: 0.44, facing: 1, pose: f < leoT + 24 ? walkPose(f, 0.5) : poseAt(f - leoT - 24, FPS, [[0, P.debout], [6, P.parle]]) };
  const traits = Math.floor(interpolate(f, [0, compter, d], [3, 9, 60], clamp));
  const mExpr = exprAt(f, [[0, E.sournois], [compter, E.concentre], [leoT + 26, E.fier]]);
  const kExpr = exprAt(f, [[0, E.gene], [piece + 14, E.inquiet]]);
  const cTete = jointWorld(leoKid, "head");
  return (
    <AbsoluteFill style={{ filter: "sepia(0.7) saturate(0.85) contrast(1.05)" }}>
      <Cuisine />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 65%">
        <Svg>
          {/* feuille des gros mots sur le frigo */}
          <g transform="translate(620 640) rotate(3)">
            <rect x={0} y={0} width={340} height={330} rx={8} fill="#F2ECDF" stroke={NOIR} strokeWidth={4} />
            <text x={170} y={56} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#C8413B">GROS MOTS</text>
            {Array.from({ length: traits }, (_, i) => {
              const g = Math.floor(i / 5);
              const k = i % 5;
              const gx = 24 + (g % 5) * 62;
              const gy = 86 + Math.floor(g / 5) * 64;
              return k < 4
                ? <line key={i} x1={gx + k * 11} y1={gy} x2={gx + k * 11} y2={gy + 44} stroke={NOIR} strokeWidth={5} strokeLinecap="round" />
                : <line key={i} x1={gx - 6} y1={gy + 36} x2={gx + 42} y2={gy + 6} stroke="#C8413B" strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>
          {/* table */}
          <rect x={150} y={1330} width={480} height={30} rx={6} fill="#8A6A48" />
          <rect x={170} y={1360} width={24} height={200} fill="#6A503A" />
          <rect x={590} y={1360} width={24} height={200} fill="#6A503A" />
          <Bocal x={470} y={1330} s={0.55} plein={0.25 + traits / 120} chute={[piece, mercredi + 6, mercredi + 14]} f={f} />
          <Perso p={kid} look={TOI} expr={kExpr} blink={blinkAt(f, 1)} />
          <Perso p={leoKid} look={LEO} expr={f >= leoT + 30 ? MOQUE : PARLE} blink={blinkAt(f, 4)} />
          <Juron f={f - (leoT + 30)} x={cTete.x + 40} y={cTete.y - 30} s={0.5} dur={20} />
          <Perso p={mp} look={MAMIE} expr={mExpr} blink={blinkAt(f, 6)} />
          {f >= mercredi && <Pastille x={300} y={900} text="MERCREDI" color={C.cyan} k={ressort(f - mercredi, 240, 14)} fs={44} />}
        </Svg>
      </Camera>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(40,24,10,0.55) 100%)" }} />
      <Svg>
        <Pastille x={540} y={560} text="IL Y A 20 ANS" color="#F2D27A" k={ressort(f - 2, 240, 14)} fs={44} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s09 — le lendemain, dans les bouchons : la photo ———

const Notif: React.FC<{ x: number; y: number; k: number; texte: string; photo?: boolean; coeur?: boolean }> = ({ x, y, k, texte, photo, coeur }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
      <rect x={-420} y={-90} width={840} height={180} rx={36} fill="#F4F5F8" stroke="#C9CFDA" strokeWidth={4} />
      <circle cx={-330} cy={0} r={52} fill="#7A5A9E" />
      <circle cx={-330} cy={-14} r={22} fill="#CFCFD6" />
      <text x={-250} y={-18} fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>MAMIE</text>
      <text x={-250} y={38} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#5A6070">{texte}</text>
      {coeur && <Coeur x={-250 + texte.length * 19 + 30} y={28} s={1.2} />}
      {photo && (
        <g>
          <rect x={250} y={-66} width={140} height={132} rx={14} fill="#5EB8E8" />
          <rect x={250} y={10} width={140} height={56} rx={0} fill="#2E7FB8" />
          <circle cx={350} cy={-30} r={16} fill="#FFE27A" />
          <path d="M 280 30 L 340 30 L 330 48 L 290 48 Z" fill="#FFFFFF" />
        </g>
      )}
    </g>
  );
};

export const Photo: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lendemain = mot(p, "s09", 1);
  const photo = mot(p, "s09", 8);
  const pose = withLean(P.conduit, breathe(f));
  const expr = exprAt(f, [[0, { ...E.neutre, eyes: "demi", lid: 0.6, mouth: "trait" }], [photo, E.choc], [photo + 14, INQUIET_TEL]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 60%">
        <Route f={f} pose={pose} expr={expr}
          extras={<>
            <Pastille x={540} y={600} text="LE LENDEMAIN · 8 H 05" color={C.cyan} k={ressort(f - lendemain, 240, 14)} fs={40} />
            <Notif x={540} y={830} k={ressort(f - photo + 4, 260, 13)} texte="vous a envoyé une photo" photo />
          </>} />
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s09b — la photo : Mamie sur son jet-ski ———

export const JetSki: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const merci = p.s["s09m"];
  const bob = Math.sin(f / 5) * 10;
  const mp: Place = { x: 470, y: 1250 + bob, scale: 0.7, facing: 1, pose: { ...P.jetski, armBack: [-165 + Math.sin(f / 3) * 18, -15], armFront: [72, 20] } };
  const kf = ressort(f, 260, 14);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform={`translate(540 1060) rotate(${-3 + (1 - kf) * 8}) scale(${0.7 + 0.3 * kf}) translate(-540 -1060)`}>
          <rect x={70} y={470} width={940} height={1180} rx={30} fill="#FFFFFF" />
          <clipPath id="photoJet"><rect x={100} y={500} width={880} height={1040} rx={14} /></clipPath>
          <g clipPath="url(#photoJet)">
            <rect x={100} y={500} width={880} height={1040} fill="#7CC8F0" />
            <rect x={100} y={500} width={880} height={300} fill="#A8DDF8" />
            <circle cx={820} cy={650} r={80} fill="#FFE27A" />
            <circle cx={820} cy={650} r={120} fill="#FFE27A" opacity={0.25} />
            <rect x={100} y={1000} width={880} height={540} fill="#2E8FC8" />
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={`M ${100 + ((i * 160 + f * 3) % 960) - 80} ${1060 + (i % 3) * 110} q 30 -18 60 0 q 30 18 60 0`} stroke="#BFE8FA" strokeWidth={6} fill="none" />
            ))}
            {/* gerbe d'eau */}
            {Array.from({ length: 12 }, (_, i) => {
              const a = ((f * 2 + i * 11) % 30) / 30;
              return <circle key={i} cx={260 - a * 160 - (i % 3) * 20} cy={1280 + bob - Math.sin(a * Math.PI) * 120 - (i % 4) * 10} r={10 + (i % 3) * 4} fill="#FFFFFF" opacity={1 - a} />;
            })}
            {/* jet-ski */}
            <g transform={`translate(0 ${bob})`}>
              <path d="M 250 1280 L 760 1280 Q 820 1280 840 1230 L 700 1200 L 560 1150 L 380 1180 L 260 1210 Q 230 1240 250 1280 Z" fill="#F4F2EC" stroke={NOIR} strokeWidth={6} />
              <path d="M 260 1250 L 820 1250" stroke="#E0B44A" strokeWidth={18} />
              <path d="M 600 1150 L 640 1070 L 670 1080 L 640 1160 Z" fill="#3A3F4C" />
              <rect x={620} y={1060} width={90} height={18} rx={9} fill={NOIR} />
              <text x={560} y={1238} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#C8413B">GROS MOTS</text>
            </g>
            <Perso p={mp} look={MAMIE_PLAGE} expr={exprAt(f, [[0, E.joie], [merci, PARLE]])} blink={blinkAt(f, 6)} />
          </g>
          <text x={540} y={1612} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#5A6070">mamie_jetski.jpg</text>
        </g>
        {f >= merci && (
          <g transform={`translate(540 760) scale(${ressort(f - merci, 280, 12)})`}>
            <rect x={-370} y={-70} width={740} height={140} rx={60} fill="#2F7BF0" />
            <text x={-40} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#FFFFFF">MERCI MON CHÉRI !</text>
            <Coeur x={300} y={12} s={1.6} color="#FF8FA8" />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s10 — fin : BIP. Un euro. Pour Mamie. (même cadre que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const bip = BIPS.fin - o;
  const mamie = mot(p, "s10", 3);
  const pose = poseAt(f, FPS, [[0, P.conduitRage], [bip + 20, P.conduit]], 200);
  const shake = f < bip + 20 ? Math.sin(f * 2.2) * 14 : 0;
  const poseV: Pose = { ...pose, armFront: [pose.armFront[0], pose.armFront[1] + shake] };
  const expr = exprAt(f, [[0, E.rage], [bip + 20, E.choc], [mamie, E.sanglots]]);
  const tete = teteHero(poseV);
  // retour au cadrage de la première image (zoom 1,5 sur le héros) pour boucler
  const zoom = interpolate(f, [d - 26, d - 2], [1.0, 1.5], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 61%">
        <Route f={f} pose={poseV} expr={expr}
          extras={<>
            {f < bip + 24 && <Notif x={540} y={830} k={1} texte="Merci mon chéri !" coeur />}
            <Juron f={f - bip} x={tete.x + 70} y={tete.y - 30} s={0.75} />
            <Piece f={f - bip - 6} x={tete.x + 120} y={tete.y - 40} vx={9} vy={-20} />
            {f >= mamie - 6 && f < d - 16 && <Pastille x={760} y={760} text="→ MAMIE" color={C.cyan} k={ressort(f - mamie + 6, 240, 13) * (1 - lin(f, d - 24, d - 16))} fs={50} />}
          </>} />
      </Camera>
    </AbsoluteFill>
  );
};
