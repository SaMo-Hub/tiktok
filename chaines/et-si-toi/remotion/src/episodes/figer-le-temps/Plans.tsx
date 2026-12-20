import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { type Expression } from "../../rig/Face";
import { BONES, type Pose, type Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Confettis, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";
import { ageAt, vieuxAt } from "./age";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const sat = (x: number) => Math.max(0, Math.min(1, x));

export const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const GRIS = "#B9BDC6";

// ——— Le monde figé : désaturé, assombri, teinté de bleu. Le héros est dessiné par-dessus, en couleur. ———

const Monde: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <AbsoluteFill style={{ filter: k > 0.001 ? `grayscale(${k}) brightness(${1 - 0.2 * k}) contrast(${1 - 0.06 * k})` : undefined }}>
    {children}
    {k > 0.001 && <AbsoluteFill style={{ background: `rgba(70,105,170,${0.2 * k})` }} />}
  </AbsoluteFill>
);

// Poussière suspendue (immobile quand le temps est figé : t = temps « effectif »).
const Poussiere: React.FC<{ t: number; n?: number; graine: string; y0?: number; y1?: number }> = ({ t, n = 40, graine, y0 = 450, y1 = 1700 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(`${graine}x${i}`) * W + Math.sin(t / 30 + i) * 20;
      const y = y0 + ((random(`${graine}y${i}`) * (y1 - y0) - t * (0.6 + random(`${graine}v${i}`))) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
      const r = 2 + random(`${graine}r${i}`) * 5;
      return <circle key={i} cx={x} cy={y} r={r} fill="#E8EEF8" opacity={0.35 + random(`${graine}o${i}`) * 0.35} />;
    })}
  </g>
);

// Pluie : les gouttes tombent tant que t avance, restent suspendues quand t est figé.
const Pluie: React.FC<{ t: number; n?: number; graine: string; fige: number }> = ({ t, n = 70, graine, fige }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(`${graine}x${i}`) * (W + 200) - 100;
      const span = 1500;
      const y = 430 + ((random(`${graine}y${i}`) * span + t * 46) % span);
      const len = 70 - fige * 40;
      return (
        <g key={i}>
          <line x1={x} y1={y} x2={x - 10} y2={y - len} stroke="#BFD4F0" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
          {fige > 0.5 && <circle cx={x} cy={y} r={6} fill="#EAF2FF" opacity={0.8 * fige} />}
        </g>
      );
    })}
  </g>
);

// ——— Personnages ———

const FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
type Look = { outfit: Outfit; cheveux?: Cheveux; rims?: Rim[]; tete?: React.ReactNode };

const R = BONES.headR;
const FX = R * 0.2;
const GAP = R * 0.32;

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${Math.cos((a * Math.PI) / 180) * r} ${Math.sin((a * Math.PI) / 180) * r}`;
  return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
};

// Vieillissement du héros (k : 0 = 20 ans, 1 = 41 ans) : tempes grises, calotte grise, rides, barbe.
const Vieux: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.02) return null;
  const tempes = sat(k / 0.3);
  const plein = sat((k - 0.4) / 0.45);
  const rides = sat((k - 0.3) / 0.5);
  const barbe = sat((k - 0.5) / 0.4);
  return (
    <g>
      <path d={arc(R * 0.88, 140, 215)} stroke={GRIS} strokeWidth={R * 0.26} fill="none" strokeLinecap="round" opacity={tempes} />
      <path d={arc(R * 0.88, 205, 292)} stroke={GRIS} strokeWidth={R * 0.26} fill="none" strokeLinecap="round" opacity={plein} />
      <g stroke={C.visage} strokeWidth={R * 0.045} strokeLinecap="round" fill="none" opacity={0.6 * rides}>
        <path d={`M ${FX - R * 0.32} ${-R * 0.58} q ${R * 0.16} ${-R * 0.06} ${R * 0.32} 0 t ${R * 0.32} 0`} />
        <path d={`M ${FX - R * 0.24} ${-R * 0.7} q ${R * 0.12} ${-R * 0.05} ${R * 0.24} 0 t ${R * 0.24} 0`} />
      </g>
      <path d={`M ${FX - R * 0.46} ${R * 0.5} Q ${FX} ${R * 1.08} ${FX + R * 0.56} ${R * 0.46} Q ${FX + R * 0.1} ${R * 0.72} ${FX - R * 0.46} ${R * 0.5} Z`}
        fill={GRIS} opacity={barbe * 0.95} />
    </g>
  );
};

// Toque de diplômé.
const Toque: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.7} ${-R * 0.78} Q 0 ${-R * 1.02} ${R * 0.75} ${-R * 0.8} L ${R * 0.7} ${-R * 0.98} L ${-R * 0.66} ${-R * 0.98} Z`} fill="#1B2140" />
    <path d={`M ${-R * 1.25} ${-R * 1.02} L ${R * 0.1} ${-R * 1.32} L ${R * 1.35} ${-R * 1.02} L ${R * 0.05} ${-R * 0.78} Z`} fill="#232A52" stroke="#4A5590" strokeWidth={6} />
    <circle cx={R * 0.08} cy={-R * 1.05} r={8} fill={JAUNE} />
    <path d={`M ${R * 0.08} ${-R * 1.05} L ${R * 0.9} ${-R * 0.95} L ${R * 0.92} ${-R * 0.55}`} stroke={JAUNE} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#3A3A44" strokeWidth={6}>
    <circle cx={FX - GAP} cy={-2} r={R * 0.22} />
    <circle cx={FX + GAP} cy={-2} r={R * 0.22} />
    <line x1={FX - GAP + R * 0.22} y1={-6} x2={FX + GAP - R * 0.22} y2={-6} />
  </g>
);

const heros = (k: number, extra?: React.ReactNode): Look => ({
  outfit: "sweat", rims: [{ dx: -11, dy: -8, color: PECHE }], tete: <><Vieux k={k} />{extra}</>,
});
const ELLE: Look = { outfit: "gilet", cheveux: { couleur: "#5A3426", style: "queue" }, rims: FROID };
const PASSANT: Look = { outfit: "chemise", rims: FROID };
const PATRON: Look = { outfit: "costume", rims: FROID, tete: <Lunettes /> };

// ——— Poses et expressions ———

const P = {
  debout: POSES.debout,
  poing: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [60, 110] },
  pointe: { ...POSES.debout, lean: 4, head: -4, armBack: [-14, 8], armFront: [70, 20] },
  court: { lean: 16, head: -6, armBack: [40, 70], armFront: [-40, 70], legBack: [-30, 40], legFront: [40, -20] },
  monte: { ...POSES.debout, lean: 6, head: 0, armBack: [-14, 8], armFront: [60, 30], legFront: [50, -60] },
  bureau: { ...POSES.assis, lean: 10, head: 14, armBack: [70, 30], armFront: [80, 20] },
  bureauPoing: { ...POSES.assis, lean: 2, head: 0, armBack: [70, 30], armFront: [60, 110] },
  hausse: { ...POSES.debout, lean: -2, head: 8, armBack: [-44, -90], armFront: [44, 90] },
  tend: { ...POSES.debout, lean: 6, head: 4, armBack: [-14, 8], armFront: [80, 10] },
  tient: { ...POSES.debout, lean: 4, head: 16, armBack: [50, 60], armFront: [60, 50] },
  pouce: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [40, 130] },
  table: { ...POSES.assis, lean: 4, head: 2, armBack: [70, 20], armFront: [74, 16] },
  menton: { ...POSES.assis, lean: 12, head: 6, armBack: [70, 20], armFront: [34, 128] },
  tete: { ...POSES.debout, lean: 6, head: 10, armBack: [-14, 8], armFront: [150, 120] },
  serment: { ...POSES.debout, lean: 0, head: -4, armBack: [-14, 8], armFront: [100, 75] },
  renverse: { ...POSES.renverse },
  tasse: { ...POSES.debout, lean: 4, head: 0, armBack: [-14, 8], armFront: [40, 70] },
} satisfies Record<string, Pose>;

const JOIE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };
const SOURNOIS: Expression = { eyes: "demi", lid: 0.5, eyeTilt: 10, browY: 0.04, browTilt: 14, mouth: "coin" };
const CHOC: Expression = { eyes: "rond", browY: -0.14, browTilt: -8, mouth: "ovale", look: { x: 0.4, y: 0 } };
const INQUIET: Expression = { eyes: "rond", browY: -0.04, browTilt: -22, mouth: "grimace", look: { x: 0.4, y: 0.1 } };
const CONCENTRE: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 6, browY: 0.05, browTilt: 20, mouth: "trait" };
const FATIGUE: Expression = { eyes: "demi", lid: 0.7, eyeTilt: -6, browY: -0.02, browTilt: -16, mouth: "grimace" };
const REVEUR: Expression = { eyes: "demi", lid: 0.35, eyeTilt: -4, browY: -0.06, browTilt: -8, mouth: "sourire", look: { x: 0.6, y: 0 } };
const TRISTE: Expression = { eyes: "demi", lid: 0.6, eyeTilt: -8, browY: -0.04, browTilt: -20, mouth: "trait" };
const NEUTRE: Expression = { eyes: "demi", lid: 0.2, eyeTilt: 0, browY: 0, browTilt: 0, mouth: "trait" };
const DETERMINE: Expression = { eyes: "demi", lid: 0.3, eyeTilt: 4, browY: 0.04, browTilt: 18, mouth: "trait" };
const DOUTE: Expression = { eyes: "rond", browY: -0.12, browTilt: -14, mouth: "ovale", look: { x: 0.7, y: -0.2 } };

const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth });

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (BONES.headR + marge) * p.scale };
};

// Pastille lumineuse au-dessus d'une tête.
const Pastille: React.FC<{ x: number; y: number; text: string; color: string; k: number; fs?: number }> = ({ x, y, text, color, k, fs = 52 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.62 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Poing serré : grosse main ronde par-dessus la main du personnage.
const Poing: React.FC<{ at: Vec; s: number; k?: number }> = ({ at, s, k = 1 }) => (
  <g transform={`translate(${at.x} ${at.y}) scale(${s * (1 + 0.25 * k)})`}>
    <circle cx={-6} cy={-5} r={30} fill={PECHE} />
    <circle cx={0} cy={0} r={30} fill={C.silhouette} />
    <path d="M -14 -14 q 8 -6 16 0 M -14 0 q 8 -6 16 0" stroke="#2C2C36" strokeWidth={4} fill="none" />
  </g>
);

// Icône pause : deux barres arrondies centrées sur (0, 0).
const IconePause: React.FC<{ h?: number; color?: string }> = ({ h = 300, color = JAUNE }) => (
  <g>
    <rect x={-h * 0.4} y={-h / 2} width={h * 0.28} height={h} rx={h * 0.08} fill={color} />
    <rect x={h * 0.12} y={-h / 2} width={h * 0.28} height={h} rx={h * 0.08} fill={color} />
  </g>
);

// ——— Objets ———

// Gobelet de café à emporter, (0, 0) au centre ; jet = liquide qui jaillit (0..1).
const Gobelet: React.FC<{ x: number; y: number; a: number; s?: number; jet?: number }> = ({ x, y, a, s = 1, jet = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    {jet > 0 && (
      <g>
        {/* coulée de café : un filet continu qui sort de l'ouverture, puis des gouttes */}
        <path d={`M 0 -70 Q ${-50 * jet} ${-70 - 100 * jet} ${-14 * jet} ${-70 - 190 * jet}`} stroke="#B07A4C" strokeWidth={60 * Math.min(1, jet * 1.5)} strokeLinecap="round" fill="none" />
        <path d={`M ${-14 * jet} ${-70 - 190 * jet} Q ${12 * jet} ${-70 - 240 * jet} ${36 * jet} ${-70 - 270 * jet}`} stroke="#B07A4C" strokeWidth={30 * Math.min(1, jet * 1.5)} strokeLinecap="round" fill="none" />
        <path d={`M -10 -90 Q ${-44 * jet} ${-70 - 100 * jet} ${-24 * jet} ${-70 - 170 * jet}`} stroke="#F0D2AE" strokeWidth={12 * jet} strokeLinecap="round" fill="none" opacity={0.8} />
        <ellipse cx={0} cy={-74} rx={38} ry={14} fill="#B07A4C" />
        {[[-80, -150, 15], [95, -120, 13], [-50, -270, 11], [120, -250, 14], [-110, -60, 10], [60, -330, 9], [-20, -360, 12], [150, -170, 8]].map(([dx, dy, r], i) => (
          <circle key={i} cx={dx * jet} cy={-40 + dy * jet} r={r * jet * 1.3} fill="#B07A4C" />
        ))}
      </g>
    )}
    <path d="M -40 -70 L 40 -70 L 31 72 L -31 72 Z" fill="#F2ECDF" />
    <path d="M -37 -22 L 37 -22 L 34 28 L -34 28 Z" fill="#8A5A3A" />
    <rect x={-46} y={-84} width={92} height={18} rx={7} fill="#3A3A44" />
  </g>
);

// Voiture de profil, tournée vers la droite ; (x, y) = bas de la roue arrière.
const Voiture: React.FC<{ x: number; y: number; phares?: boolean }> = ({ x, y, phares = true }) => (
  <g transform={`translate(${x} ${y})`}>
    {phares && <path d="M 560 -110 L 1100 -190 L 1100 -20 Z" fill="#FFE9A8" opacity={0.18} />}
    <path d="M -60 -60 Q -60 -150 20 -160 L 140 -170 Q 200 -260 300 -262 L 420 -260 Q 480 -250 520 -170 L 570 -160 Q 600 -150 600 -90 L 600 -60 Z" fill="#B8373A" />
    <path d="M 160 -175 Q 210 -240 290 -244 L 300 -175 Z" fill="#33405E" />
    <path d="M 320 -175 L 314 -244 L 410 -242 Q 460 -232 490 -175 Z" fill="#33405E" />
    <rect x={540} y={-150} width={50} height={24} rx={8} fill="#FFE9A8" />
    {[60, 450].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-40} r={58} fill="#141218" />
        <circle cx={cx} cy={-40} r={24} fill="#6A6A74" />
      </g>
    ))}
  </g>
);

// Bus de profil ; (x, y) = coin bas gauche de la caisse.
const Bus: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-480} width={760} height={440} rx={34} fill="#E3A33A" />
    <rect x={0} y={-130} width={760} height={30} fill="#C9862A" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={250 + i * 125} y={-420} width={105} height={150} rx={14} fill="#33405E" />
        <circle cx={300 + i * 125} cy={-320} r={26} fill="#1A1E2C" opacity={0.85} />
        <rect x={278 + i * 125} y={-296} width={44} height={30} rx={10} fill="#1A1E2C" opacity={0.85} />
      </g>
    ))}
    {/* porte arrière, ouverte */}
    <rect x={60} y={-430} width={150} height={390} rx={10} fill="#2A2E3C" />
    <rect x={64} y={-426} width={20} height={382} fill="#E3A33A" />
    <rect x={186} y={-426} width={20} height={382} fill="#E3A33A" />
    <rect x={40} y={-30} width={190} height={16} fill="#7A7A84" />
    {[130, 620].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-30} r={62} fill="#141218" />
        <circle cx={cx} cy={-30} r={26} fill="#6A6A74" />
        <line x1={cx} y1={-30} x2={cx + Math.cos(t / 3) * 24} y2={-30 + Math.sin(t / 3) * 24} stroke="#141218" strokeWidth={6} />
      </g>
    ))}
    <text x={520} y={-180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#5A3A10">42</text>
  </g>
);

// Sablier : niveau = sable restant en haut (0..1), coule = filet de sable visible.
const Sablier: React.FC<{ x: number; y: number; niveau: number; coule: boolean; couleur: string; f: number; id: string; s?: number }> = ({
  x, y, niveau, coule, couleur, f, id, s = 1,
}) => {
  const w = 260;
  const h = 480;
  const verre = `M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} C ${w / 2} ${-h * 0.12}, 16 ${-h * 0.07}, 16 0 C 16 ${h * 0.07}, ${w / 2} ${h * 0.12}, ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} C ${-w / 2} ${h * 0.12}, -16 ${h * 0.07}, -16 0 C -16 ${-h * 0.07}, ${-w / 2} ${-h * 0.12}, ${-w / 2} ${-h / 2} Z`;
  const haut = -h / 2 + 20 + (1 - niveau) * (h / 2 - 30);
  const bas = h / 2 - 12 - (1 - niveau) * (h * 0.36);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={`verre${id}`}><path d={verre} /></clipPath>
      </defs>
      <path d={verre} fill="#1E2A48" opacity={0.75} />
      <g clipPath={`url(#verre${id})`}>
        <rect x={-w / 2} y={haut} width={w} height={-haut} fill={couleur} />
        <path d={`M ${-w / 2} ${h / 2} L ${-w / 2} ${bas + 40} Q 0 ${bas - 50} ${w / 2} ${bas + 40} L ${w / 2} ${h / 2} Z`} fill={couleur} />
        {coule && <line x1={0} y1={-6} x2={0} y2={bas} stroke={couleur} strokeWidth={9} strokeDasharray="18 10" strokeDashoffset={-f * 6} />}
      </g>
      <path d={verre} fill="none" stroke="#CFDDF2" strokeWidth={8} opacity={0.8} />
      <path d={`M ${-w / 2 + 34} ${-h / 2 + 30} Q ${-w / 2 + 40} ${-h * 0.2} -30 ${-h * 0.06}`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
      <rect x={-w / 2 - 40} y={-h / 2 - 40} width={w + 80} height={40} rx={14} fill="#8A6A4A" />
      <rect x={-w / 2 - 40} y={h / 2} width={w + 80} height={40} rx={14} fill="#8A6A4A" />
    </g>
  );
};

// Petit bonhomme d'infographie.
const Mini: React.FC<{ x: number; y: number; s: number; look: Look; expr: Expression; f: number; seed?: number; facing?: 1 | -1 }> = ({
  x, y, s, look, expr, f, seed = 0, facing = 1,
}) => <Stickman x={x} y={y} scale={s} facing={facing} pose={withLean(POSES.debout, breathe(f + seed * 9))} expr={expr} blink={blinkAt(f, seed)} {...look} />;

// Fil d'étiquettes « +1 MOIS » qui sortent autour d'un point.
const Etiquettes: React.FC<{ f: number; x: number; y: number; items: { at: number; text: string; dx: number; dy: number }[]; fin?: number }> = ({
  f, x, y, items, fin = Infinity,
}) => (
  <g>
    {items.map((it, i) => {
      const k = ressort(f - it.at, 260, 13) * (f >= fin ? lin(f, fin, fin + 8, 1, 0) : 1);
      if (k <= 0.01) return null;
      const tx = x + it.dx * (f >= fin ? lin(f, fin, fin + 8, 1, 0) : 1);
      const ty = y + it.dy * (f >= fin ? lin(f, fin, fin + 8, 1, 0) : 1);
      return (
        <g key={i} transform={`translate(${tx} ${ty}) scale(${k}) rotate(${(i % 2 ? 1 : -1) * 6})`}>
          <rect x={-it.text.length * 16 - 24} y={-40} width={it.text.length * 32 + 48} height={80} rx={18} fill="#0D0D12" stroke={JAUNE} strokeWidth={5} />
          <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={JAUNE}>{it.text}</text>
        </g>
      );
    })}
  </g>
);

// ——— Rue figée (ouverture, et fin en boucle) ———

const TASSE = { x: 560, y: 960, a: 160 };
const PASSANT_X = 820;

const RueFigee: React.FC<{ f: number; k: number; t: number; voiture: number; passant: Place; passantExpr: Expression; children?: React.ReactNode }> = ({
  f, k, t, voiture, passant, passantExpr, children,
}) => (
  <>
    <Monde k={k}>
      <Rue moment="soir" blur={10} />
      <Assombrir a={0.12} />
      <Svg>
        <Stickman {...passant} {...PASSANT} expr={passantExpr} blink={k > 0.5 ? 0 : blinkAt(f, 3)} />
        <Voiture x={voiture} y={1880} />
        {children}
      </Svg>
    </Monde>
    <Svg>
      <Poussiere t={t} graine="rue" />
    </Svg>
  </>
);

// ——— s01, s01b — tout le monde est figé, sauf toi ———

export const Fige: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cut = p.s.s01b;
  const passant: Place = { x: PASSANT_X, y: 1560, scale: 0.95, facing: 1, pose: POSES.marche1 };
  const pings = [
    { at: mot(p, "s01", 6), x: PASSANT_X + 20, y: 1260, r: 260 },
    { at: mot(p, "s01", 8), x: 260, y: 1760, r: 300 },
    { at: mot(p, "s01", 11), x: TASSE.x, y: TASSE.y - 60, r: 220 },
  ];
  if (f < cut) {
    const zoom = interpolate(f, [0, 40], [2.0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const hx = interpolate(f, [18, cut], [-80, 300], clamp);
    const hero: Place = { x: hx, y: 1560, scale: 0.95, pose: f < cut - 4 ? walkPose(f, 0.28) : POSES.debout };
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${TASSE.x}px ${TASSE.y - 40}px` }}>
          <RueFigee f={f} k={1} t={0} voiture={-260} passant={passant} passantExpr={NEUTRE}>
            <Gobelet x={TASSE.x} y={TASSE.y} a={TASSE.a} jet={1} />
          </RueFigee>
          <Svg>
            <Stickman {...hero} {...heros(0)} expr={exprAt(f, [[0, CHOC], [pings[2].at, SOURNOIS]])} blink={blinkAt(f)} />
            {pings.map((g, i) => {
              const u = f - g.at;
              if (u < 0 || u > 16) return null;
              return <circle key={i} cx={g.x} cy={g.y} r={g.r * (0.7 + u / 40)} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={lin(u, 0, 16, 0.9, 0)} />;
            })}
          </Svg>
        </AbsoluteFill>
        {pings.map((g) => <Sfx key={g.at} at={g.at} name="bip" volume={0.25} />)}
      </AbsoluteFill>
    );
  }
  // gros plan : tu touches le café suspendu du bout du doigt
  const g = f - cut;
  const hero: Place = { x: 330, y: 2080, scale: 1.9, pose: withLean(poseAt(g, FPS, [[0, P.debout], [4, P.pointe]], 160), breathe(f, 0.5)) };
  const doigt = jointWorld(hero, "handFront");
  const touche = mot(p, "s01b", 1);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="55% 50%">
        <Monde k={1}>
          <Rue moment="soir" blur={22} />
          <Assombrir a={0.15} />
          <Svg>
            <Gobelet x={doigt.x + 75} y={doigt.y - 50} a={TASSE.a} s={1.3} jet={1} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(0)} expr={exprAt(g, [[0, SOURNOIS], [touche - cut + 2, JOIE]])} blink={blinkAt(f)} />
          <Poussiere t={0} graine="proche" n={24} />
        </Svg>
      </Camera>
      <Sfx at={touche} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s02, s02b — tu serres le poing, le temps s'arrête ———

export const PoingPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const serre = mot(p, "s02", 1);
  const poing = mot(p, "s02", 3);
  const longtemps = mot(p, "s02b", 1);
  const k = lin(f, poing, poing + 8);
  const t = Math.min(f, poing) + (f > poing ? lin(f, poing, poing + 6, 0, 3) : 0);
  const heroPose = poseAt(f, FPS, [[0, P.debout], [serre - 4, P.poing], [p.s.s02b + 4, P.hausse]], 170);
  const hero: Place = { x: 360, y: 1580, scale: 1.2, pose: withLean(heroPose, breathe(f)) };
  const main = jointWorld(hero, "handFront");
  const passant: Place = { x: 1000 - Math.min(f, poing) * 5, y: 1560, scale: 0.85, facing: -1, pose: walkPose(Math.min(f, poing), 0.3) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="40% 60%">
        <Monde k={k}>
          <Rue moment="nuit" blur={12} />
          <Svg>
            <Stickman {...passant} {...PASSANT} expr={NEUTRE} blink={k > 0.5 ? 0 : blinkAt(f, 2)} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(0)} expr={exprAt(f, [[0, CONCENTRE], [poing + 6, SOURNOIS], [p.s.s02b, JOIE]])} blink={blinkAt(f)} />
          {f >= serre - 2 && f < p.s.s02b + 6 && <Poing at={main} s={hero.scale} k={lin(f, poing - 3, poing)} />}
          <Onde f={f - poing} x={main.x} y={main.y} color={CYAN} max={520} />
          <Pluie t={t} graine="pluie" fige={k} />
        </Svg>
      </Camera>
      <Flash f={f - poing} dur={5} color="#CFE6FF" />
      <Tampon f={f - longtemps} text="SANS LIMITE" color={CYAN} x={640} y={760} angle={-7} size={96} />
      <Sfx at={poing} name="impact" volume={0.7} />
      <Sfx at={poing} name="rembobine" volume={0.35} />
      <Sfx at={longtemps} name="whoosh" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s03 — le bus ———

export const BusPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const demarre = mot(p, "s03", 2);
  const fige = mot(p, "s03", 7);
  const montes = mot(p, "s03", 11);
  const tranquille = mot(p, "s03", 12);
  const tt = Math.max(0, Math.min(f, fige) - demarre);
  const bx = 430 + 0.07 * tt * tt;
  const k = lin(f, fige, fige + 8);
  const porte = bx + 135;
  // le héros court, puis marche tranquillement jusqu'à la porte et monte
  const xCourse = interpolate(f, [0, fige], [-60, 200], clamp);
  const x = f < fige ? xCourse : interpolate(f, [fige + 10, montes], [200, porte - 10], clamp);
  const monte = lin(f, montes, montes + 10);
  const pose =
    f < fige ? withLean(walkPose(f, 0.6), 12)
    : f < fige + 10 ? P.poing
    : f < montes ? walkPose(f, 0.24)
    : poseAt(f, FPS, [[montes, P.debout], [montes, P.monte], [montes + 12, P.debout]]);
  const hero: Place = { x, y: 1560 - monte * 40, scale: 0.9, pose };
  const main = jointWorld(hero, "handFront");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 60%">
        <Monde k={k}>
          <Rue moment="jour" blur={12} />
          <Svg>
            <Bus x={bx} y={1580} t={Math.min(f, fige) - demarre} />
            {f < fige && f > demarre && (
              <g style={{ filter: "blur(6px)" }}>
                {[0, 1, 2].map((i) => {
                  const u = ((f - demarre + i * 6) % 18) / 18;
                  return <circle key={i} cx={bx - 30 - u * 120} cy={1520 - u * 40} r={20 + u * 40} fill="#9A9AA4" opacity={(1 - u) * 0.6} />;
                })}
              </g>
            )}
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(0)} expr={exprAt(f, [[0, INQUIET], [fige, SOURNOIS], [tranquille, JOIE]])} blink={blinkAt(f)} />
          {f >= fige - 2 && f < fige + 12 && <Poing at={main} s={hero.scale} />}
          <Onde f={f - fige} x={main.x} y={main.y} color={CYAN} max={480} />
        </Svg>
      </Camera>
      <Flash f={f - fige} dur={5} color="#CFE6FF" />
      <Tampon f={f - tranquille} text="TRANQUILLE" color={JAUNE} x={560} y={700} angle={-6} size={100} />
      <Sfx at={demarre} name="whoosh" volume={0.3} />
      <Sfx at={fige} name="impact" volume={0.6} />
      <Sfx at={tranquille} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s04, s04b — le piège : deux sabliers ———

export const Piege: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const piege = mot(p, "s04", 5);
  const pause = mot(p, "s04", 12);
  const toi = mot(p, "s04b", 0);
  const vieillir = mot(p, "s04b", 4);
  const seul = mot(p, "s04b", 5);
  const kG = ressort(f - 2, 200, 13);
  const kD = ressort(f - 8, 200, 13);
  const gris = lin(f, pause, pause + 8);
  const niveauG = interpolate(Math.min(f, pause), [0, 200], [0.8, 0.6], clamp);
  const niveauD = interpolate(f, [0, vieillir, vieillir + 60], [0.8, 0.55, 0.3], clamp);
  const lueur = lin(f, toi, toi + 8);
  const foule: [number, number][] = [[200, 0], [300, 1], [400, 2]];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g opacity={kG} style={{ filter: gris > 0.01 ? `grayscale(${gris})` : undefined }}>
          <text x={300} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={gris > 0.5 ? "#9AA6C0" : "#E8E8EE"} letterSpacing={3}>LE MONDE</text>
          <Sablier x={300} y={880} niveau={niveauG} coule={f < pause} couleur="#D8B070" f={f} id="g" s={0.85 * kG} />
          {gris > 0.01 && <g transform={`translate(300 880) scale(${ressort(f - pause, 260, 12) * 0.45})`} opacity={0.95}><IconePause h={200} color="#E8EEF8" /></g>}
          {foule.map(([x, i]) => (
            <Mini key={i} x={x} y={1290} s={0.36} look={{ outfit: (["sweatRouge", "pull", "sweatVert"] as Outfit[])[i], rims: FROID }} expr={NEUTRE} f={Math.min(f, pause)} seed={i + 2} />
          ))}
        </g>
        <g opacity={kD}>
          {lueur > 0 && <circle cx={780} cy={880} r={280} fill={JAUNE} opacity={0.14 * lueur} style={{ filter: "blur(40px)" }} />}
          <text x={780} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={JAUNE} letterSpacing={3}>TOI</text>
          <Sablier x={780} y={880} niveau={niveauD} coule couleur={JAUNE} f={f * (f > vieillir ? 2 : 1)} id="d" s={0.85 * kD} />
          <Mini x={780} y={1290} s={0.36} look={heros(lin(f, vieillir, vieillir + 50, 0, 0.35))} expr={exprAt(f, [[0, NEUTRE], [vieillir, INQUIET], [seul, TRISTE]])} f={f} />
        </g>
      </Svg>
      {f < pause && <Tampon f={f - piege} text="PIÈGE" color={ROUGE} x={540} y={880} angle={-6} size={100} />}
      <Tampon f={f - seul} text="TOUT SEUL" color={ROUGE} x={540} y={880} angle={5} size={100} />
      <Sfx at={piege} name="erreur" volume={0.4} />
      <Sfx at={pause} name="impact" volume={0.5} />
      <Sfx at={seul} name="impact" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— Cartes PAUSE (gabarit de l'épisode) ———

export const PauseCarte: React.FC<PlanProps & { id: string; n: number; titre: string }> = (p) => {
  const { f, id, n, titre } = p;
  const tf = mot(p, id, 3);
  const k = ressort(f, 240, 11);
  const kt = ressort(f - tf, 260, 12);
  const off = (random(`pc${Math.floor(f / 3)}`) - 0.5) * 14;
  const progression = [0.24, 0.52, 0.8][n - 1];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1C2846 0%, #10162A 60%, #080B16 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 3px, transparent 3px 9px)" }} />
      <div style={{ position: "absolute", left: 0, top: 960 + off * 6, width: W, height: 18, background: "rgba(255,255,255,0.08)" }} />
      <div style={{
        position: "absolute", left: 70, top: 470, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "white", letterSpacing: 4,
        textShadow: "3px 0 0 #ff3060, -3px 0 0 #30d0ff", opacity: f % 30 < 20 ? 1 : 0.35,
      }}>
        ❚❚ PAUSE
      </div>
      <div style={{ position: "absolute", right: 70, top: 478, fontFamily: FONT, fontWeight: 800, fontSize: 48, color: "#C9D2E6", letterSpacing: 3, fontVariantNumeric: "tabular-nums" }}>
        {["00:00:17", "00:00:29", "00:00:41"][n - 1]}
      </div>
      <Svg>
        <circle cx={540} cy={790} r={230} fill={JAUNE} opacity={0.12 * k} style={{ filter: "blur(40px)" }} />
        <g transform={`translate(540 790) scale(${interpolate(k, [0, 1], [1.8, 1])}) rotate(${(1 - k) * -12})`} opacity={Math.min(1, f / 3)}>
          <IconePause h={300} />
        </g>
        <text x={540} y={1105} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={128} fill="#F4F4F8" letterSpacing={4}
          opacity={Math.min(1, f / 4)} style={{ textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>PAUSE N°{n}</text>
        <g transform={`translate(540 1205) scale(${kt})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={titre.length > 14 ? 66 : 80} fill={JAUNE} letterSpacing={3}>{titre}</text>
        </g>
        {/* barre de lecture arrêtée */}
        <rect x={120} y={1268} width={840} height={12} rx={6} fill="#2E3650" />
        <rect x={120} y={1268} width={840 * progression * Math.min(1, k)} height={12} rx={6} fill={ROUGE} />
        <circle cx={120 + 840 * progression * Math.min(1, k)} cy={1274} r={20} fill="#FFFFFF" />
      </Svg>
      <Sfx at={0} name="bip" volume={0.45} />
      <Sfx at={tf} name="impact" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s05 — les examens : une semaine de révisions en une nuit ———

const Livres: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => {
  const c = ["#C8413B", "#306CD8", "#3E9A5A", "#D49A2E", "#7A5A9E", "#2FB3A0"];
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} transform={`translate(${x + (random(`lv${i}`) - 0.5) * 30} ${y - i * 34}) rotate(${(random(`la${i}`) - 0.5) * 8})`}>
          <rect x={-90} y={-32} width={180} height={32} rx={4} fill={c[i % c.length]} />
          <rect x={-84} y={-26} width={8} height={20} fill="#F2ECDF" opacity={0.6} />
        </g>
      ))}
    </g>
  );
};

const Horloge: React.FC<{ x: number; y: number; r: number; h: number; m: number }> = ({ x, y, r, h, m }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#E8E2D4" stroke="#2A2630" strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r + 10} x2={0} y2={-r + 22} stroke="#2A2630" strokeWidth={5} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#2A2630" strokeWidth={9} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#2A2630" strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
  </g>
);

export const Revise: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const fige = mot(p, "s05", 6);
  const revises = mot(p, "s05", 10);
  const entiere = mot(p, "s05", 13);
  const vingt = mot(p, "s05", 14);
  const k = lin(f, fige, fige + 8);
  const hero: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.bureau], [fige - 6, P.bureauPoing], [fige + 10, P.bureau], [vingt, { ...P.bureau, lean: -6, head: -6, armFront: [150, 60] }]]), breathe(f, 0.6)) };
  const main = jointWorld(hero, "handFront");
  const livres = Math.round(interpolate(f, [revises, entiere + 10], [2, 8], clamp));
  const jour = Math.max(1, Math.min(7, Math.floor(interpolate(f, [revises, vingt - 4], [1, 7.99], clamp))));
  const kJ = f >= revises - 2 && f < vingt ? ressort(f - revises + 2, 240, 12) : 0;
  const minute = 59 + (f < fige ? f / 40 : fige / 40);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 60%">
        <Monde k={k}>
          <Chambre />
          <Svg>
            <Horloge x={830} y={640} r={95} h={23} m={minute} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(0)} expr={exprAt(f, [[0, INQUIET], [fige, CONCENTRE], [entiere, FATIGUE], [vingt, JOIE]])} blink={blinkAt(f)} />
          {f >= fige - 6 && f < fige + 10 && <Poing at={main} s={hero.scale} />}
          <Onde f={f - fige} x={main.x} y={main.y} color={CYAN} max={480} />
        </Svg>
        <Monde k={k}>
          <Svg>
            {/* bureau et lampe, devant le héros */}
            <rect x={380} y={1310} width={600} height={30} rx={8} fill="#6A4A36" />
            <rect x={420} y={1340} width={24} height={220} fill="#4A3426" />
            <rect x={920} y={1340} width={24} height={220} fill="#4A3426" />
            <path d="M 900 1310 L 900 1130 L 820 1060" stroke="#3A3A44" strokeWidth={12} fill="none" />
            <path d="M 760 1040 L 860 1020 L 850 1100 Z" fill="#E8C060" />
            <path d="M 780 1080 L 860 1070 L 760 1310 L 560 1310 Z" fill="#FFE9A8" opacity={0.12} />
            <Livres x={700} y={1310} n={livres} />
            <rect x={470} y={1290} width={160} height={20} fill="#F2ECDF" transform="rotate(-4 550 1300)" />
          </Svg>
        </Monde>
        <Svg>
          <Pastille {...audessus(hero, 60)} text={`JOUR ${jour}`} color={JAUNE} k={kJ} fs={48} />
        </Svg>
      </Camera>
      <Flash f={f - fige} dur={5} color="#CFE6FF" />
      {f >= vingt && <Confettis f={f - vingt} n={40} burst={{ x: 540, y: 820 }} />}
      <Tampon f={f - vingt} text="20/20" color={C.plus} x={620} y={780} angle={-8} size={150} />
      <Sfx at={fige} name="impact" volume={0.6} />
      <Sfx at={vingt} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s06 — le diplôme : un an de plus que tes amis ———

export const Diplome: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const an = mot(p, "s06", 13);
  const amis = mot(p, "s06", 18);
  const k = vieuxAt(o + f);
  const ami1: Place = { x: 200, y: 1580, scale: 0.85, facing: 1, pose: withLean(POSES.debout, breathe(f + 20)) };
  const ami2: Place = { x: 880, y: 1580, scale: 0.85, facing: -1, pose: withLean(POSES.debout, breathe(f + 40)) };
  const hero: Place = { x: 540, y: 1600, scale: 0.95, pose: withLean(poseAt(f, FPS, [[0, P.hausse], [an - 4, P.debout]]), breathe(f)) };
  const items = [
    { at: mot(p, "s06", 1), text: "+1 SEMAINE", dx: -250, dy: -120 },
    { at: mot(p, "s06", 4), text: "+1 MOIS", dx: 250, dy: -60 },
    { at: mot(p, "s06", 6), text: "+2 SEMAINES", dx: -230, dy: 90 },
    { at: mot(p, "s06", 7), text: "+1 MOIS", dx: 240, dy: 150 },
    { at: mot(p, "s06", 8), text: "+3 SEMAINES", dx: 0, dy: -250 },
    { at: mot(p, "s06", 9) + 3, text: "+2 MOIS", dx: -200, dy: 260 },
  ];
  const tete = jointWorld(hero, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 60%">
        <Rue moment="jour" blur={20} />
        <Assombrir a={0.1} />
        <Svg>
          {/* banderole */}
          <path d="M 60 520 Q 540 600 1020 520 L 1020 640 Q 540 720 60 640 Z" fill="#2A3A70" />
          <text x={540} y={640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={JAUNE} letterSpacing={6}>DIPLÔMÉS</text>
          <Stickman {...ami1} outfit="sweatRouge" rims={FROID} tete={<Toque />} expr={exprAt(f, [[0, JOIE], [an, NEUTRE]])} blink={blinkAt(f, 1)} />
          <Stickman {...ami2} outfit="sweatVert" rims={FROID} tete={<Toque />} cheveux={{ couleur: "#2A1E18", style: "carre" }} expr={exprAt(f, [[0, JOIE], [an, NEUTRE]])} blink={blinkAt(f, 2)} />
          <Stickman {...hero} {...heros(k, <Toque />)} expr={exprAt(f, [[0, JOIE], [mot(p, "s06", 4), NEUTRE], [an, INQUIET]])} blink={blinkAt(f)} />
          <Etiquettes f={f} x={tete.x} y={tete.y - 80} items={items} fin={an - 6} />
          <Pastille {...audessus(ami1, 90)} text="20 ANS" color={CYAN} k={ressort(f - amis, 240, 12)} fs={42} />
          <Pastille {...audessus(ami2, 90)} text="20 ANS" color={CYAN} k={ressort(f - amis - 3, 240, 12)} fs={42} />
          <Pastille {...audessus(hero, 150)} text="21 ANS" color={ROUGE} k={ressort(f - an, 240, 12)} fs={52} />
        </Svg>
      </Camera>
      {items.map((it) => <Sfx key={it.at} at={it.at} name="piece" volume={0.3} />)}
      <Sfx at={an} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s07 — le dossier pour demain ———

const Dossier: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -10 -70 L 40 -70 L 52 -58 L 120 -58 L 120 60 L -10 60 Z" fill="#E0A030" />
    <rect x={-10} y={-50} width={130} height={110} rx={6} fill="#F0B848" />
    <rect x={8} y={-12} width={94} height={34} rx={6} fill={ROUGE} />
    <text x={55} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#FFFFFF">URGENT</text>
  </g>
);

const Pile: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <rect key={i} x={x - 100 + (random(`pl${i}`) - 0.5) * 24} y={y - (i + 1) * 16} width={200} height={14} rx={2}
        fill={i % 5 === 4 ? "#F0B848" : "#F2ECDF"} stroke="#B8B0A0" strokeWidth={2} />
    ))}
  </g>
);

export const BureauPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dossier = mot(p, "s07", 4);
  const fige = mot(p, "s07", 8);
  const passes = mot(p, "s07", 13);
  const k = lin(f, fige, fige + 8);
  const donne = dossier + 6;
  const patronPose = poseAt(f, FPS, [[0, P.debout], [dossier - 8, P.tend]]);
  const patron: Place = { x: 790, y: 1560, scale: 1.0, facing: -1, pose: withLean(patronPose, f < fige ? breathe(f + 9) : 0) };
  const heroPose = poseAt(f, FPS, [[0, P.debout], [dossier - 2, P.tend], [donne + 4, P.tient], [fige - 6, P.poing], [fige + 10, P.tient]]);
  const hero: Place = { x: 330, y: 1560, scale: 1.0, pose: withLean(heroPose, breathe(f)) };
  const main = jointWorld(hero, "handFront");
  const n = Math.round(interpolate(f, [passes - 10, d - 6], [0, 46], clamp));
  const semaine = Math.max(1, Math.min(3, 1 + Math.floor(interpolate(f, [passes - 4, d - 10], [0, 2.99], clamp))));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="40% 60%">
        <Monde k={k}>
          <Bureau />
          <Assombrir a={0.12} />
          <Svg>
            <Stickman {...patron} {...PATRON} expr={exprAt(f, [[0, CONCENTRE], [dossier, SOURNOIS]])} blink={k > 0.5 ? 0 : blinkAt(f, 4)}
              held={f < donne ? <g transform="translate(0 -10)"><Dossier s={0.8} /></g> : undefined} />
            <Pile x={140} y={1560} n={n} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(0)} expr={exprAt(f, [[0, NEUTRE], [dossier, CHOC], [fige, DETERMINE], [passes, CONCENTRE], [passes + 30, FATIGUE]])}
            blink={blinkAt(f)} held={f >= donne && (f < fige - 6 || f >= fige + 10) ? <g transform="rotate(-20) translate(-20 -10)"><Dossier s={0.8} /></g> : undefined} />
          {f >= fige - 6 && f < fige + 10 && <Poing at={main} s={hero.scale} />}
          <Onde f={f - fige} x={main.x} y={main.y} color={CYAN} max={480} />
          <Pastille {...audessus(hero, 60)} text={`SEMAINE ${semaine}`} color={JAUNE} k={ressort(f - passes + 6, 240, 12)} fs={46} />
        </Svg>
      </Camera>
      <Flash f={f - fige} dur={5} color="#CFE6FF" />
      <Tampon f={f - dossier - 2} text="POUR DEMAIN" color={ROUGE} x={600} y={700} angle={-6} size={84} />
      <Sfx at={dossier} name="whoosh" volume={0.3} />
      <Sfx at={fige} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s08, s08b — le plus rapide de la boîte, mais chaque dossier te vole un bout de vie ———

const SEGS = 20;

export const Vole: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const rapide = mot(p, "s08", 4);
  const mais = mot(p, "s08", 8);
  const six = mot(p, "s08b", 1);
  const personne = mot(p, "s08b", 4);
  const kV = vieuxAt(o + f);
  // dossiers qui tombent sur la jauge : chacun retire un segment
  const chutes = [mot(p, "s08", 10), mot(p, "s08", 13), mot(p, "s08", 16), ...Array.from({ length: 8 }, (_, i) => p.s.s08b + i * 7)];
  const perdus = chutes.filter((c) => f >= c + 10).length;
  const restants = SEGS - Math.min(SEGS - 6, perdus);
  const kBar = ressort(f - mais + 4, 220, 13);
  const kPoster = f < mais ? ressort(f - mot(p, "s08", 1), 220, 12) : lin(f, mais, mais + 8, 1, 0);
  const hero: Place = { x: 380, y: 1580, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.hausse], [mais, P.debout]]), breathe(f) + kV * 6) };
  const patron: Place = { x: 820, y: 1580, scale: 1.0, facing: -1, pose: withLean(P.pouce, breathe(f + 9)) };
  const tete = jointWorld(hero, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%">
        <Bureau />
        <Assombrir a={0.1} />
        <Svg>
          {/* affiche « employé du mois » */}
          {kPoster > 0.01 && (
            <g transform={`translate(540 760) scale(${kPoster}) rotate(-3)`}>
              <rect x={-230} y={-200} width={460} height={330} rx={16} fill="#F2ECDF" stroke="#C9A040" strokeWidth={12} />
              <text x={0} y={-140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#3A2A20">EMPLOYÉ DU MOIS</text>
              <circle cx={0} cy={-20} r={70} fill={C.silhouette} />
              <circle cx={-6} cy={-26} r={70} fill="none" stroke={PECHE} strokeWidth={6} />
              <path d="M -110 130 Q -100 50 0 50 Q 100 50 110 130 Z" fill={C.sweatBleu} />
              <circle cx={180} cy={-170} r={40} fill={JAUNE} />
              <text x={180} y={-156} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#3A2A20">N°1</text>
            </g>
          )}
          {/* jauge de vie */}
          {kBar > 0.01 && (
            <g transform={`translate(540 600) scale(${kBar})`}>
              <text x={-430} y={-40} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#F4F4F8" letterSpacing={3}>TA VIE</text>
              <rect x={-436} y={-16} width={872} height={92} rx={18} fill="#0D0D12" stroke="#3A3A48" strokeWidth={6} />
              {Array.from({ length: SEGS }).map((_, i) => {
                const vivant = i < restants;
                const tombe = !vivant ? lin(f, chutes[Math.min(SEGS - 1 - i, chutes.length - 1)] + 10, chutes[Math.min(SEGS - 1 - i, chutes.length - 1)] + 24) : 0;
                return (
                  <rect key={i} x={-424 + i * 42.5} y={-4 + tombe * 120} width={36} height={68} rx={6}
                    fill={vivant ? (restants > 12 ? C.plus : JAUNE) : ROUGE} opacity={vivant ? 1 : 1 - tombe} />
                );
              })}
            </g>
          )}
          {chutes.map((c, i) => {
            const u = f - c;
            if (u < 0 || u > 12) return null;
            const x = 540 - 424 + (SEGS - 1 - i) * 42.5 + 18;
            return <g key={i} transform={`translate(${x - 55} ${interpolate(u, [0, 10], [420, 560], clamp)}) rotate(${u * 4})`} opacity={lin(u, 8, 12, 1, 0)}><Dossier s={0.7} /></g>;
          })}
          <Stickman {...patron} {...PATRON} expr={exprAt(f, [[0, JOIE], [personne, { ...JOIE, mouth: "sourire" }]])} blink={blinkAt(f, 4)} />
          <Stickman {...hero} {...heros(kV)} expr={exprAt(f, [[0, JOIE], [mais, INQUIET], [six, FATIGUE]])} blink={blinkAt(f)} />
          <Pastille x={tete.x} y={tete.y - 190} text="LE PLUS RAPIDE" color={JAUNE} k={f < mais ? ressort(f - rapide, 240, 12) : 0} fs={44} />
        </Svg>
      </Camera>
      <Tampon f={f - six} text="+6 ANS" color={ROUGE} x={620} y={860} angle={-7} size={130} />
      {chutes.slice(0, 3).map((c) => <Sfx key={c} at={c + 10} name="erreur" volume={0.3} />)}
      <Sfx at={rapide} name="ding" volume={0.4} />
      <Sfx at={six} name="impact" volume={0.65} />
    </AbsoluteFill>
  );
};

// ——— s09, s09b — le plus beau moment, figé pendant des années ———

const Bougie: React.FC<{ x: number; y: number; f: number; fige: boolean }> = ({ x, y, f, fige }) => {
  const fl = fige ? 0 : Math.sin(f * 0.9) * 0.12 + Math.sin(f * 2.3) * 0.06;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={-150} r={110} fill="#FFD9A0" opacity={0.18} style={{ filter: "blur(20px)" }} />
      <rect x={-18} y={-110} width={36} height={110} rx={6} fill="#F2ECDF" />
      <path d={`M 0 ${-178} Q ${16 + fl * 40} -140 0 -116 Q ${-16 + fl * 40} -140 0 -178 Z`} fill="#FFC85A" transform={`scale(1 ${1 + fl})`} style={{ transformOrigin: "0px -116px" }} />
      <path d="M 0 -160 Q 7 -136 0 -122 Q -7 -136 0 -160 Z" fill="#FFF4D0" />
    </g>
  );
};

const Table: React.FC<{ poussiere?: number }> = ({ poussiere = 0 }) => (
  <g>
    <rect x={150} y={1330} width={780} height={34} rx={10} fill="#E8DCC8" />
    <path d="M 150 1364 L 930 1364 L 910 1460 L 170 1460 Z" fill="#D6C8B0" />
    <rect x={500} y={1460} width={80} height={110} fill="#3A2229" />
    {poussiere > 0 && Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={170 + random(`pt${i}`) * 740} cy={1332 + random(`pu${i}`) * 26} r={3 + random(`pr${i}`) * 4} fill="#8A8478" opacity={poussiere * 0.8} />
    ))}
  </g>
);

const ToileAraignee: React.FC<{ k: number; x: number; y: number; s?: number }> = ({ k, x, y, s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#E8EEF8" strokeWidth={3} fill="none" opacity={0.55 * k}>
      {[0, 25, 50, 75, 90].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 220} y2={Math.sin((a * Math.PI) / 180) * 220} />)}
      {[60, 110, 160, 210].map((r) => (
        <path key={r} d={`M ${r} 0 ${[25, 50, 75, 90].map((a) => `L ${Math.cos((a * Math.PI) / 180) * r} ${Math.sin((a * Math.PI) / 180) * r}`).join(" ")}`} />
      ))}
    </g>
  );
};

export const Soir: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const dit = mot(p, "s09", 4);
  const toujours = mot(p, "s09", 13);
  const fige = mot(p, "s09b", 2);
  const annees = mot(p, "s09b", 9);
  const k = lin(f, fige, fige + 8);
  const kV = vieuxAt(o + f);
  const hero: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.table], [fige - 6, P.bureauPoing], [fige + 10, P.table], [annees - 10, P.menton]], 120), (f < fige ? breathe(f) : breathe(f, 0.6)) + kV * 4) };
  const elle: Place = { x: 780, y: 1560, scale: 0.98, facing: -1, pose: withLean(P.table, f < fige ? breathe(f + 13) : 0) };
  const main = jointWorld(hero, "handFront");
  const ans = Math.max(0, Math.round(ageAt(o + f) - 27));
  const poussiere = lin(f, annees - 10, d, 0, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.1} origin="35% 60%">
        <Monde k={k}>
          <Restaurant blur={18} />
          <Assombrir a={0.18} />
          <Svg>
            <Stickman {...elle} {...ELLE} expr={exprAt(f, [[0, JOIE], [dit, parle(f, JOIE)], [mot(p, "s09", 7), JOIE]])} blink={k > 0.5 ? 0 : blinkAt(f, 5)} />
            <ToileAraignee k={poussiere} x={0} y={440} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(kV)} expr={exprAt(f, [[0, NEUTRE], [dit + 6, JOIE], [toujours - 6, REVEUR], [fige - 6, DETERMINE], [fige + 10, REVEUR], [annees, { ...REVEUR, lid: 0.5 }]])}
            blink={blinkAt(f)} />
          {f >= fige - 6 && f < fige + 10 && <Poing at={main} s={hero.scale} />}
          <Onde f={f - fige} x={main.x} y={main.y} color={CYAN} max={480} />
        </Svg>
        <Monde k={k}>
          <Svg>
            <Table poussiere={poussiere} />
            <Bougie x={540} y={1330} f={Math.min(f, fige)} fige={f >= fige} />
            <rect x={300} y={1300} width={30} height={34} rx={6} fill="#F2ECDF" opacity={0.8} />
            <rect x={740} y={1300} width={30} height={34} rx={6} fill="#F2ECDF" opacity={0.8} />
          </Svg>
        </Monde>
        <Svg>
          {/* cœurs au « je t'aime » */}
          {[0, 1, 2].map((i) => {
            const u = f - dit - i * 6;
            if (u < 0 || u > 40 || f >= fige) return null;
            return <text key={i} x={700 + i * 50} y={900 - u * 5} fontSize={60} opacity={lin(u, 26, 40, 1, 0)} fill={ROUGE} fontFamily={FONT} fontWeight={900}>♥</text>;
          })}
          <Pastille x={540} y={560} text={`+${ans} ${ans > 1 ? "ANS" : "AN"}`} color={ROUGE} k={f >= annees - 4 ? ressort(f - annees + 4, 240, 12) : 0} fs={58} />
        </Svg>
      </Camera>
      <Flash f={f - fige} dur={5} color="#CFE6FF" />
      {f >= dit && f < fige && <Parole f={f - dit} x={780 + 30} y={1000} text="Je t'aime" color={ROUGE} size={54} />}
      <Sfx at={dit} name="ding" volume={0.3} />
      <Sfx at={fige} name="impact" volume={0.6} />
      <Sfx at={fige} name="rembobine" volume={0.25} />
    </AbsoluteFill>
  );
};

// ——— s10, s11 — tu relâches le poing : elle a 20 ans, toi 41 ———

export const Relache: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const relache = mot(p, "s10", 2);
  const vingt = mot(p, "s10", 8);
  const quarante = mot(p, "s10", 14);
  const question = p.s.s11;
  const k = lin(f, relache, relache + 10, 1, 0);
  const hero: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.menton], [relache - 4, P.table], [question + 4, { ...P.menton, armFront: [100, 150] as [number, number] }]], 140), 4 + breathe(f, 0.6)) };
  const elle: Place = { x: 780, y: 1560, scale: 0.98, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.table], [question - 4, { ...P.table, lean: -8, head: -6 }]]), f > relache ? breathe(f + 13) : 0) };
  const main = jointWorld(hero, "handFront");
  const g = f - question;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.16} origin="50% 62%">
        <Monde k={k}>
          <Restaurant blur={18} />
          <Assombrir a={0.18} />
          <Svg>
            <Stickman {...elle} {...ELLE} expr={f < question ? exprAt(f, [[0, JOIE], [relache + 14, { ...JOIE, mouth: "trait" }], [quarante, DOUTE]]) : parle(g, DOUTE)}
              blink={k > 0.5 ? 0 : blinkAt(f, 5)} />
          </Svg>
        </Monde>
        <Svg>
          <Stickman {...hero} {...heros(1)} expr={exprAt(f, [[0, { ...REVEUR, lid: 0.5 }], [relache + 6, TRISTE], [question, FATIGUE]])} blink={blinkAt(f)} />
          <Onde f={f - relache} x={main.x} y={main.y} color={PECHE} max={420} />
        </Svg>
        <Monde k={k}>
          <Svg>
            <Table poussiere={k} />
            <Bougie x={540} y={1330} f={f} fige={k > 0.5} />
          </Svg>
        </Monde>
        <Svg>
          <Pastille {...audessus(elle, 70)} text="20 ANS" color={CYAN} k={ressort(f - vingt, 240, 12)} fs={50} />
          <Pastille {...audessus(hero, 70)} text="41 ANS" color={ROUGE} k={ressort(f - quarante, 240, 12)} fs={50} />
        </Svg>
      </Camera>
      <Sfx at={relache} name="whoosh" volume={0.4} />
      <Sfx at={vingt} name="ding" volume={0.3} />
      <Sfx at={quarante} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s12 — plus jamais de pause ———

export const Jure: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const jures = mot(p, "s12", 3);
  const jamais = mot(p, "s12", 5);
  const hero: Place = { x: 660, y: 1580, scale: 1.1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [jures - 6, P.serment]]), 3 + breathe(f)) };
  const kI = ressort(f - 2, 220, 12);
  const barre = lin(f, jamais, jamais + 6);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 55%">
        <Salon nuit blur={20} />
        <Assombrir a={0.25} />
        <Svg>
          <g transform={`translate(290 880) scale(${kI})`}>
            <circle r={210} fill="#0D0D12" opacity={0.7} />
            <circle r={210} fill="none" stroke={JAUNE} strokeWidth={14} opacity={0.9} />
            <IconePause h={220} />
            {barre > 0 && (
              <g stroke={ROUGE} strokeWidth={34} strokeLinecap="round">
                <line x1={-150} y1={-150} x2={-150 + 300 * barre} y2={-150 + 300 * barre} />
                {barre > 0.5 && <line x1={150} y1={-150} x2={150 - 300 * (barre - 0.5) * 2} y2={-150 + 300 * (barre - 0.5) * 2} />}
              </g>
            )}
          </g>
          <Stickman {...hero} {...heros(1)} expr={exprAt(f, [[0, TRISTE], [jures - 4, DETERMINE]])} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      <Tampon f={f - jamais - 4} text="PLUS JAMAIS" color={ROUGE} x={560} y={560} angle={-6} size={104} />
      <Sfx at={jamais} name="erreur" volume={0.4} />
      <Sfx at={jamais + 4} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s13, s13b — on te bouscule, ton café tombe… et tu serres le poing (retour au plan d'ouverture) ———

export const Bouscule: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const bouscule = mot(p, "s13", 5);
  const reflexe = mot(p, "s13b", 2);
  const poing = mot(p, "s13b", 6);
  const fige = poing;
  const k = lin(f, fige, fige + 8);
  const tf = Math.min(f, fige);
  // le héros (vieux) marche avec son café, le passant arrive par derrière, plus vite
  const hx = interpolate(tf, [0, bouscule], [120, 300], clamp) + (tf > bouscule ? lin(tf, bouscule, bouscule + 10, 0, 30) : 0);
  const heroPose =
    f < bouscule ? withLean(walkPose(f, 0.26), 4)
    : poseAt(f, FPS, [[bouscule, P.tasse], [bouscule, P.renverse], [reflexe - 2, { ...P.poing, lean: 4 }]], 180);
  const hero: Place = { x: hx, y: 1560, scale: 0.95, pose: heroPose };
  const passantX = interpolate(tf, [0, bouscule, fige], [-200, hx - 20, PASSANT_X], clamp);
  const passant: Place = { x: passantX, y: 1560, scale: 0.95, facing: 1, pose: f >= fige ? POSES.marche1 : walkPose(tf, 0.42) };
  const voiture = interpolate(tf, [0, fige], [-900, -260], clamp);
  const main = jointWorld(hero, "handFront");
  // trajectoire du gobelet : de la main jusqu'à sa place d'ouverture
  const depart = jointWorld({ ...hero, pose: P.tasse }, "handFront");
  const u = lin(tf, bouscule, fige);
  const cx = depart.x + (TASSE.x - depart.x) * Easing.out(Easing.quad)(u);
  const cy = depart.y + (TASSE.y - depart.y) * u - Math.sin(u * Math.PI) * 220;
  const tient = f < bouscule;
  // zoom final sur le café suspendu, comme la première image
  const zoom = interpolate(f, [fige + 6, d], [1, 2.0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${TASSE.x}px ${TASSE.y - 40}px` }}>
        <RueFigee f={f} k={k} t={tf - fige} voiture={voiture} passant={passant} passantExpr={NEUTRE}>
          {!tient && <Gobelet x={cx} y={cy} a={TASSE.a * u + (1 - u) * 0} jet={u} />}
        </RueFigee>
        <Svg>
          <Stickman {...hero} {...heros(1)} expr={exprAt(f, [[0, NEUTRE], [bouscule, CHOC], [reflexe, DETERMINE]])} blink={blinkAt(f)}
            held={tient ? <g transform="translate(10 -40) scale(0.55)"><Gobelet x={0} y={0} a={0} /></g> : undefined} />
          {f >= reflexe - 2 && f < fige + 14 && <Poing at={main} s={hero.scale} k={lin(f, fige - 3, fige)} />}
          <Onde f={f - fige} x={main.x} y={main.y} color={CYAN} max={520} />
        </Svg>
      </AbsoluteFill>
      <Flash f={f - fige} dur={5} color="#CFE6FF" />
      <Sfx at={bouscule} name="impact" volume={0.5} />
      <Sfx at={bouscule + 2} name="whoosh" volume={0.3} />
      <Sfx at={fige} name="impact" volume={0.7} />
      <Sfx at={fige} name="rembobine" volume={0.3} />
    </AbsoluteFill>
  );
};
