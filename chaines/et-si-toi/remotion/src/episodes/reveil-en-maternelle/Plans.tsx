import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Classe } from "../../decor/Classe";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import type { Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => spring({ frame: f, fps: FPS, config: { damping, stiffness } });

// ——— Poses et expressions propres à l'épisode ———

const P = {
  mains: { ...POSES.debout, head: 14, armBack: [80, 70], armFront: [80, 70] },
  leveMain: { ...POSES.debout, lean: -2, head: -6, armBack: [-12, 8], armFront: [168, 0] },
  pointeHaut: { ...POSES.debout, lean: -3, head: -10, armBack: [-10, 8], armFront: [132, 6] },
  journal: { ...POSES.assis, lean: 2, head: 12, armBack: [72, 40], armFront: [78, 34] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, 10] },
  parle: { ...POSES.debout, lean: 4, armBack: [-20, 40], armFront: [60, 70] },
  recroqueville: { lean: 30, head: 22, armBack: [44, 30], armFront: [50, 30], legBack: [135, -125], legFront: [140, -128] },
  lit: { ...POSES.assis, head: 12, armFront: [38, 42], armBack: [32, 40] },
  calin: { ...POSES.assis, lean: 10, head: 8, armBack: [108, 22], armFront: [116, 12] },
  penche: { ...POSES.debout, lean: 22, head: 10, armBack: [50, 30], armFront: [70, 30] },
  serre: { ...POSES.debout, lean: 30, head: 16, armBack: [82, 50], armFront: [96, 44] },
  poele: { ...POSES.debout, lean: 3, armBack: [-10, 8], armFront: [58, 30] },
  telephone: { ...POSES.debout, head: 6, armBack: [-10, 8], armFront: [22, 150] },
  rit: { ...POSES.debout, lean: -14, head: -16, armBack: [-30, 40], armFront: [30, 100] },
  tapote: { ...POSES.debout, lean: 16, head: 14, armBack: [-14, 10], armFront: [98, 18] },
  tire: { ...POSES.debout, lean: -6, head: -16, armBack: [-14, 8], armFront: [140, 10] },
  boite: { ...POSES.debout, head: 18, armBack: [40, 60], armFront: [46, 58] },
  epaule: { ...POSES.debout, head: -4, armBack: [-14, 8], armFront: [96, 0] },
  bras: { ...POSES.debout, lean: -4, head: -8, armBack: [-120, 20], armFront: [120, 20] },
  tasseBouche: { ...POSES.debout, lean: 2, head: -4, armBack: [-10, 8], armFront: [24, 128] },
} satisfies Record<string, Pose>;

// Assis jambes pendantes (chaise trop haute) : les pieds se balancent sans faire bouger les hanches.
// La hanche reste à H0 au-dessus de y : placer le personnage à y = siège + H0 × échelle.
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;
const balance = (f: number, amp = 16, base: Pose = POSES.assis): Pose => {
  const a = Math.sin(f / 5) * amp;
  const b = Math.sin(f / 5 + 2.2) * amp;
  const legBack: [number, number] = [85, -85 + b];
  const legFront: [number, number] = [85, -85 + a];
  const pied = ([h, k]: [number, number]) => 118 * Math.cos((h * Math.PI) / 180) + 118 * Math.cos(((h + k) * Math.PI) / 180);
  return { ...base, legBack, legFront, crouch: Math.max(pied(legBack), pied(legFront)) - H0 };
};

const CHOC_BAS: Expression = { eyes: "rond", browY: -0.12, browTilt: -6, mouth: "ovale", look: { x: 0.4, y: 1 } };
const CHOC_MAINS: Expression = { eyes: "rond", browY: -0.12, browTilt: -8, mouth: "ovale", look: { x: 0.9, y: 0.6 } };
const CRIE: Expression = { eyes: "rond", browY: -0.1, browTilt: 12, mouth: "ovale", look: { x: 0, y: 0 } };
const TRISTE: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -10, browY: 0, browTilt: -20, mouth: "grimace" };
const TENDRE: Expression = { eyes: "arc", browY: 0.02, browTilt: -16, mouth: "trait" };
const PLEURE: Expression = { eyes: "croix", browY: 0, browTilt: -18, mouth: "ovale" };
const VEXE: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 10, browY: 0.04, browTilt: 18, mouth: "grimace" };
const LIT: Expression = { eyes: "rond", browY: 0.02, browTilt: 8, mouth: "trait", look: { x: 0.7, y: 0.6 } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const SIFFLE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "o" };
const PARLE_D: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "trait" };
const ATTENDRI: Expression = { eyes: "demi", lid: 0.35, eyeTilt: -8, browY: 0, browTilt: -12, mouth: "sourire" };
const FERME: Expression = { eyes: "demi", lid: 1, eyeTilt: 0, browY: 0.02, browTilt: -8, mouth: "trait" };

// Bouche qui parle : alterne ouverte / fermée, toutes les `k` frames.
const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : "trait" });

// ——— Personnages ———

type Look = { outfit: Outfit; cheveux?: Cheveux };
const HEROS: Look = { outfit: "sweat" };
const MAITRESSE: Look = { outfit: "chemise", cheveux: { couleur: "#B5653A", style: "queue" } };
const PERE: Look = { outfit: "costume" };
const MERE: Look = { outfit: "sweatRouge", cheveux: { couleur: "#4A3226", style: "carre" } };
const MAMIE: Look = { outfit: "gilet", cheveux: { couleur: "#C9C9D2", style: "chignon" } };
const AMI: Look = { outfit: "sweatVert" };
const ENFANTS: Look[] = [
  { outfit: "sweatRouge", cheveux: { couleur: "#2E2018", style: "queue" } },
  { outfit: "pull" },
  { outfit: "gilet", cheveux: { couleur: "#C99A3A", style: "carre" } },
  { outfit: "chemise" },
];
const ENFANT = 0.6; // échelle d'un enfant (adulte ≈ 1)
const NUIT: Rim[] = [{ dx: -11, dy: -8, color: "#9DB8F2" }];
const SOIR: Rim[] = [{ dx: -11, dy: -8, color: "#F2A877" }];

// Le futur : silhouette fantôme cyan, comme un souvenir qui n'a pas encore eu lieu.
const Fantome: React.FC<StickmanProps> = (p) => (
  <g style={{ filter: `drop-shadow(0 0 6px ${C.cyan}) drop-shadow(0 0 16px ${C.cyan})` }}>
    <Stickman {...p} opacity={0.5} shadow={false} rims={[{ dx: -11, dy: -8, color: C.cyan }, { dx: 11, dy: -8, color: C.cyan }]} />
  </g>
);

// ——— Mobilier et objets ———

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string }> = ({ x0, x1, top, floor = 1560, c = "#C98A4A" }) => (
  <g>
    <rect x={x0 + 20} y={top + 20} width={20} height={floor - top - 20} fill="#5A3E2C" />
    <rect x={x1 - 40} y={top + 20} width={20} height={floor - top - 20} fill="#5A3E2C" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Chaise vue de profil : siège à `seat`, dossier du côté opposé au regard.
const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = 1560, facing = 1, c = "#D4553F" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 9} y={seat - 190} width={18} height={floor - seat + 190} rx={6} fill={c} />
      <rect x={x - 66} y={seat} width={132} height={18} rx={6} fill={c} />
      <rect x={x + facing * 50 - 8} y={seat} width={16} height={floor - seat} fill={c} />
    </g>
  );
};

// Pâte à modeler : boudins et boules de couleur.
const Pate: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-14} rx={46} ry={16} fill="#E2574C" />
    <circle cx={80} cy={-20} r={20} fill="#F2C94C" />
    <rect x={120} y={-24} width={110} height={22} rx={11} fill="#4FA3E0" />
    <circle cx={200} cy={-42} r={14} fill="#5CC27A" />
  </g>
);

const Tasse: React.FC = () => (
  <g>
    <path d="M -20 -48 L 20 -48 L 16 0 L -16 0 Z" fill={C.visage} />
    <rect x={-21} y={-34} width={42} height={12} fill="#A0522D" />
  </g>
);

const Tel: React.FC = () => (
  <g transform="translate(6 -30) rotate(-12)">
    <rect x={-18} y={-34} width={36} height={68} rx={8} fill="#1A1D28" />
    <rect x={-13} y={-28} width={26} height={54} rx={4} fill="#8FD0FF" opacity={0.9} />
  </g>
);

// Poêle tenue par le manche (repère de la main).
const Poele: React.FC = () => (
  <g>
    <rect x={-6} y={-10} width={70} height={16} rx={7} fill="#2A2026" />
    <ellipse cx={130} cy={-6} rx={76} ry={18} fill="#15131A" />
    <ellipse cx={130} cy={-12} rx={66} ry={10} fill="#3A3440" />
  </g>
);

const Crepe: React.FC<{ x: number; y: number; a?: number; s?: number }> = ({ x, y, a = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <ellipse rx={60} ry={14} fill="#E8B86A" />
    <ellipse rx={44} ry={8} fill="#D79A4A" opacity={0.6} />
  </g>
);

// ——— Le futur : vision encadrée (cadre cyan, étiquette « DANS 20 ANS ») ———

const VISION = { x: 120, y: 470, w: 840, h: 440 };

const Vision: React.FC<{ f: number; label: string; color?: string; children: React.ReactNode }> = ({ f, label, color = C.cyan, children }) => {
  if (f < 0) return null;
  const s = ressort(f, 220, 13);
  return (
    <div style={{
      position: "absolute", left: VISION.x, top: VISION.y, width: VISION.w, height: VISION.h, borderRadius: 30, overflow: "hidden",
      border: `6px solid ${color}`, background: "rgba(10,18,40,0.86)", boxShadow: `0 0 50px ${color}66, 0 20px 40px rgba(0,0,0,0.5)`,
      transform: `scale(${s})`, opacity: Math.min(1, f / 4),
    }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "repeating-linear-gradient(0deg, rgba(127,227,240,0.06) 0 3px, transparent 3px 10px)",
        transform: `translateY(${(f * 0.6) % 10}px)`,
      }} />
      <svg width={VISION.w - 12} height={VISION.h - 12} viewBox={`0 0 ${VISION.w - 12} ${VISION.h - 12}`} style={{ position: "absolute" }}>
        {children}
      </svg>
      <div style={{
        position: "absolute", left: 22, top: 18, fontFamily: FONT, fontWeight: 900, fontSize: 40, color, letterSpacing: 3,
        textShadow: `0 0 16px ${color}`,
      }}>{label}</div>
    </div>
  );
};

// ——— s01 — tu ouvres les yeux, tes pieds ne touchent plus le sol ———

const SIEGE = 1430;
const HEROS_CLASSE = { x: 380, y: SIEGE + H0 * ENFANT, scale: ENFANT, facing: 1 as const };

export const ClassePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const yeux = mot(p, "s01", 3);
  const pieds = mot(p, "s01", 5);
  const large = p.s.s01b ?? d + 1;
  const crient = mot(p, "s01b", 11);
  const phaseB = f >= large;
  const ouverts = f >= yeux;
  const expr = phaseB
    ? exprAt(f, [[0, "inquiet"], [crient, CHOC_BAS]])
    : exprAt(f, [[0, FERME], [yeux, "choc"], [pieds, CHOC_BAS]]);
  const fb = f - large;
  return (
    <AbsoluteFill>
      <Camera f={phaseB ? fb : f} d={phaseB ? d - large : large} from={phaseB ? 1 : 1.32} to={phaseB ? 1.05 : 1.4} origin={phaseB ? "50% 60%" : "36% 74%"}>
        <Classe />
        <Svg>
          {/* enfants qui courent et crient, au fond */}
          {phaseB && (
            <g>
              <Stickman x={interpolate(fb, [0, 120], [1140, 640])} y={1530} scale={0.54} facing={-1} {...ENFANTS[0]} pose={walkPose(fb, 0.45)}
                expr={CRIE} blink={0} />
              <Stickman x={900} y={1530 - Math.abs(Math.sin(fb / 6)) * 50} scale={0.52} facing={-1} {...ENFANTS[1]} pose={POSES.surpris}
                expr={CRIE} blink={0} />
              <Stickman x={interpolate(fb, [0, 120], [-60, 200])} y={1530} scale={0.5} {...ENFANTS[2]} pose={walkPose(fb + 7, 0.45)}
                expr={RAVI} blink={0} />
            </g>
          )}
          <Chaise x={HEROS_CLASSE.x - 10} seat={SIEGE + 8} />
          <Stickman {...HEROS_CLASSE} {...HEROS} pose={withLean(balance(f, ouverts ? 22 : 6, { ...POSES.assis, armFront: [70, 30], armBack: [60, 30],
            head: f >= pieds && !phaseB ? 22 : 4 }), breathe(f, 0.6))}
            expr={expr} blink={ouverts && expr.eyes !== "arc" ? blinkAt(f, 2) : 0} />
          <Table x0={470} x1={900} top={1372} />
          <Pate x={540} y={1372} />
        </Svg>
      </Camera>
      {phaseB && f >= crient - 4 && (
        <div style={{
          position: "absolute", left: 830, top: 980, transform: `translate(-50%,-50%) rotate(8deg) scale(${ressort(f - crient + 4, 260)})`,
          fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#F2ECDF", WebkitTextStroke: "10px #15131A", paintOrder: "stroke fill",
        }}>AAAAH !</div>
      )}
      <Sfx at={yeux} name="whoosh" volume={0.35} />
      <Sfx at={large} name="impact" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s02 — tes mains sont minuscules ———

export const Mains: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const minus = mot(p, "s02", 6);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 55%">
        <Classe blur={28} />
        <Svg>
          <Stickman x={380} y={2300} scale={2.6} {...HEROS} shadow={false} pose={withLean(P.mains, breathe(f, 0.5))}
            expr={exprAt(f, [[0, CHOC_MAINS], [minus, { ...CHOC_MAINS, mouth: "grimace" }]])} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
      <Tampon f={f - minus} text="MINUSCULES." color={C.jaune} size={100} x={540} y={620} angle={-6} />
      <Sfx at={minus} name="claque" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s02b + s03 — cinq ans dehors, trente dans la tête ———

const Icone: React.FC<{ k: number }> = ({ k }) => {
  switch (k % 6) {
    case 0: // cœur
      return <path d="M 0 22 C -40 -6 -26 -36 0 -16 C 26 -36 40 -6 0 22 Z" fill="#E2574C" />;
    case 1: // voiture
      return (
        <g>
          <path d="M -36 6 L -30 -10 L -14 -20 L 14 -20 L 28 -8 L 38 -4 L 38 8 L -36 8 Z" fill="#4FA3E0" />
          <circle cx={-20} cy={10} r={9} fill="#15131A" />
          <circle cx={22} cy={10} r={9} fill="#15131A" />
        </g>
      );
    case 2: // diplôme
      return (
        <g>
          <path d="M -36 -6 L 0 -22 L 36 -6 L 0 10 Z" fill="#2A2630" />
          <rect x={-18} y={0} width={36} height={16} fill="#2A2630" />
          <line x1={30} y1={-6} x2={30} y2={18} stroke={C.jaune} strokeWidth={5} />
        </g>
      );
    case 3: // clé
      return (
        <g fill="none" stroke={C.jaune} strokeWidth={8} strokeLinecap="round">
          <circle cx={-18} cy={0} r={13} />
          <path d="M -5 0 L 34 0 M 22 0 L 22 12 M 32 0 L 32 10" />
        </g>
      );
    case 4: // maison
      return (
        <g>
          <path d="M -30 -2 L 0 -28 L 30 -2 Z" fill="#E2574C" />
          <rect x={-22} y={-2} width={44} height={30} fill="#F2ECDF" />
          <rect x={-6} y={10} width={12} height={18} fill="#8A6E58" />
        </g>
      );
    default: // avion
      return <path d="M -38 4 L 38 -6 L 42 0 L 6 6 L -4 26 L -12 26 L -6 8 L -30 12 L -36 22 L -42 22 Z" fill="#CFDDF2" />;
  }
};

const Souvenir: React.FC<{ x: number; y: number; s: number; k: number; a: number }> = ({ x, y, s, k, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-62} y={-62} width={124} height={140} rx={8} fill="#F2ECDF" />
    <rect x={-52} y={-52} width={104} height={96} fill="#2A3558" />
    <g transform="translate(0 -4)">
      <Icone k={k} />
    </g>
  </g>
);

export const Tete: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tete = mot(p, "s02b", 5);
  const trente = mot(p, "s02b", 11);
  const reveil = p.s.s03 ?? d;
  const fin = mot(p, "s03", 8);
  const enfant = { x: 540, y: 1560, scale: 0.72, facing: 1 as const };
  const h = jointWorld({ ...enfant, pose: POSES.debout }, "head");
  const grand = ease(f, tete, trente + 6, 0, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.1} origin="50% 60%">
        <Classe blur={18} />
        <Svg>
          {grand > 0 && (
            <g opacity={grand}>
              <Fantome x={540} y={1560} scale={0.72 + 0.5 * grand} {...HEROS} outfit="costume" pose={withLean(POSES.debout, breathe(f))}
                expr={f >= reveil ? EXPRESSIONS.sournois : EXPRESSIONS.neutre} blink={blinkAt(f, 5)} />
            </g>
          )}
          <Stickman {...enfant} {...HEROS} pose={withLean(f >= reveil ? P.bras : POSES.debout, breathe(f))} blink={blinkAt(f, 1)}
            expr={exprAt(f, [[0, "inquiet"], [trente, "choc"], [reveil + 10, "sournois"]])} />
          {Array.from({ length: 6 }, (_, i) => {
            const at = reveil + i * 4;
            if (f < at) return null;
            const a0 = (i / 6) * Math.PI * 2 + f * 0.03;
            const rentre = Math.max(at + 15, fin - 4);
            const r = interpolate(f, [at, at + 14, rentre, rentre + 14], [700, 360, 360, 0], clamp);
            const sc = interpolate(f, [rentre, rentre + 14], [1, 0.1], clamp);
            return <Souvenir key={i} k={i} x={h.x + Math.cos(a0) * r} y={h.y - 80 + Math.sin(a0) * r * 0.8} s={sc} a={Math.sin(f / 9 + i) * 8} />;
          })}
          <Onde f={f - fin - 8} x={h.x} y={h.y} color={C.jaune} max={260} />
        </Svg>
      </Camera>
      <Sfx at={trente} name="ding" volume={0.45} />
      <Sfx at={reveil} name="whoosh" volume={0.4} />
      <Sfx at={fin + 8} name="impact" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— Cartes de leçon : page de cahier d'écolier ———

export const Lecon: React.FC<PlanProps & { id: "c1" | "c2" | "c3"; n: number; titre: [string, string] }> = (p) => {
  const { f, id, n, titre } = p;
  const ecrit = mot(p, id, 3);
  const rouge = id === "c3";
  const s = ressort(f, 190, 13);
  const l1 = interpolate(f, [ecrit, ecrit + 14], [100, 0], clamp);
  const l2 = interpolate(f, [ecrit + 12, ecrit + 26], [100, 0], clamp);
  const trait = interpolate(f, [ecrit + 26, ecrit + 34], [0, 1], clamp);
  const encre = rouge ? "#C8413B" : "#1F3A78";
  return (
    <AbsoluteFill>
      <FondNuit />
      {rouge && <Assombrir a={0.3} />}
      <div style={{
        position: "absolute", left: 110, top: 560, width: 860, height: 720, borderRadius: 10,
        transform: `rotate(${-2 + (1 - s) * -10}deg) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, f / 3),
        background: "#F4EFE4", boxShadow: "0 30px 60px rgba(0,0,0,0.55)",
        backgroundImage: "repeating-linear-gradient(0deg, transparent 0 31px, rgba(110,150,215,0.45) 31px 33px)",
        backgroundPosition: "0 40px",
      }}>
        <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 4, background: "rgba(220,90,90,0.75)" }} />
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 70 + i * 120, top: -20, width: 30, height: 56, borderRadius: 15,
            border: "7px solid #9AA2B4", background: "transparent" }} />
        ))}
        <div style={{ position: "absolute", left: 160, top: 90, fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#C8413B", letterSpacing: 4 }}>
          LEÇON {n}
        </div>
        {titre.map((t, i) => (
          <div key={t} style={{
            position: "absolute", left: 160, top: 260 + i * 140, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1,
            color: encre, whiteSpace: "nowrap", clipPath: `inset(-20px ${i ? l2 : l1}% -20px -20px)`,
          }}>{t}</div>
        ))}
        <div style={{ position: "absolute", left: 160, top: 560, height: 12, width: 600 * trait, borderRadius: 6, background: encre, opacity: 0.85 }} />
      </div>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={ecrit + 26} name={rouge ? "erreur" : "ding"} volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s04 — deux plus deux ? La racine carrée de seize ———

export const Tableau: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const repond = mot(p, "s04", 9);
  const racine = mot(p, "s04", 11);
  const seize = mot(p, "s04", 14);
  const s2 = ressort(f - racine, 260, 11);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Classe blur={16} />
        <Svg>
          <rect x={120} y={500} width={840} height={420} rx={14} fill="#6E4E38" />
          <rect x={140} y={520} width={800} height={380} fill="#2E4A3E" />
          <rect x={140} y={880} width={800} height={20} fill="#5A3E2C" />
          <text x={610} y={760} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={130} fill="#EDE6D6" opacity={0.92} letterSpacing={6}>
            2 + 2 =
          </text>
          {f < racine && (
            <text x={650} y={760} fontFamily={FONT} fontWeight={800} fontSize={130} fill="#EDE6D6" opacity={0.92}>?</text>
          )}
          {f >= racine && (
            <text x={780} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={128} fill={C.jaune}
              transform={`translate(780 710) scale(${s2}) translate(-780 -710)`} style={{ filter: `drop-shadow(0 0 12px ${C.jaune})` }}>√16</text>
          )}
          <Stickman x={250} y={1560} scale={1} {...MAITRESSE} pose={withLean(poseAt(f, FPS, [[0, P.pointeHaut], [repond, POSES.debout]]), breathe(f))}
            blink={blinkAt(f, 2)} expr={exprAt(f, [[0, parle(f, PARLE_D, 5)], [repond, "neutre"], [seize, "choc"]])} />
          <Stickman x={800} y={1560} scale={ENFANT} facing={-1} {...HEROS} pose={withLean(poseAt(f, FPS, [[0, POSES.debout], [repond - 4, P.leveMain]]), breathe(f))}
            blink={blinkAt(f, 4)} expr={exprAt(f, [[0, "neutre"], [repond, "sournois"]])} />
          {/* têtes d'élèves au premier plan, floues */}
          <g style={{ filter: "blur(10px)" }}>
            <circle cx={70} cy={1760} r={130} fill="#0B0B10" />
            <circle cx={1010} cy={1790} r={120} fill="#0B0B10" />
          </g>
        </Svg>
      </Camera>
      <Sfx at={racine} name="ding" volume={0.5} />
      <Sfx at={seize} name="claque" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s05 — tu lis le journal, ton père recrache son café ———

export const Journal: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lis = mot(p, "s05", 3);
  const crache = mot(p, "s05", 9);
  const enfant = { x: 300, y: 1290 + H0 * ENFANT, scale: ENFANT, facing: 1 as const };
  const pere = { x: 820, y: 1560, scale: 1, facing: -1 as const };
  const poseP = crache > f ? P.tasseBouche : poseAt(f, FPS, [[0, P.tasseBouche], [crache, { ...P.rit, lean: -8 }]], 300);
  const bouche = jointWorld({ ...pere, pose: P.tasseBouche }, "head");
  const t = f - crache;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 60%" shake={t >= 0 && t < 8 ? 12 : 0}>
        <Salon blur={16} />
        <Svg>
          <Chaise x={enfant.x - 10} seat={1298} c="#8E5A3E" />
          <Stickman {...enfant} {...HEROS} pose={balance(f, 10, P.journal)} expr={exprAt(f, [[0, LIT], [crache + 6, "sournois"]])} blink={blinkAt(f, 1)} />
          <Stickman {...pere} {...PERE} pose={withLean(poseP, breathe(f))} held={f < crache ? <Tasse /> : undefined}
            expr={exprAt(f, [[0, "neutre"], [lis + 10, { ...EXPR_REGARDE }], [crache, "choc"]])} blink={blinkAt(f, 3)} />
          <Table x0={250} x1={960} top={1300} c="#8E6A4E" />
          {/* journal grand ouvert */}
          <g transform={`translate(330 1160) rotate(-4) scale(${interpolate(f, [lis - 6, lis + 6], [0.6, 1], clamp)})`}>
            <rect x={0} y={0} width={290} height={190} fill="#EDE8DC" />
            <line x1={145} y1={0} x2={145} y2={190} stroke="#C8C0AE" strokeWidth={4} />
            <text x={20} y={46} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#15131A">BOURSE</text>
            <text x={162} y={46} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#C8413B">+2,3 %</text>
            {[70, 92, 114, 136, 158].map((y) => (
              <g key={y}>
                <rect x={20} y={y} width={110} height={9} fill="#9A9284" />
                <rect x={162} y={y} width={110} height={9} fill="#9A9284" />
              </g>
            ))}
          </g>
          {/* café recraché */}
          {t >= 0 && t < 30 &&
            Array.from({ length: 14 }, (_, i) => {
              const v = 14 + (i % 5) * 4;
              const a = -0.6 + (i / 14) * 0.9;
              const x = bouche.x - 40 - Math.cos(a) * v * t;
              const y = bouche.y + 50 + Math.sin(a) * v * t + 0.9 * t * t;
              return <circle key={i} cx={x} cy={y} r={8 + (i % 3) * 4} fill="#6A3A1C" opacity={interpolate(t, [18, 30], [1, 0], clamp)} />;
            })}
        </Svg>
      </Camera>
      <Sfx at={crache} name="impact" volume={0.35} />
    </AbsoluteFill>
  );
};

const EXPR_REGARDE: Expression = { eyes: "rond", browY: -0.04, browTilt: -6, mouth: "trait", look: { x: 0.8, y: 0.4 } };

// ——— s06 — sauter trois classes ———

const NIVEAUX = ["MS", "GS", "CP", "CE1", "CE2"];

export const Classes: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const saute = mot(p, "s06", 7);
  const classes = mot(p, "s06", 9);
  const k = ease(f, saute, saute + 18, 0, 1);
  const xs = NIVEAUX.map((_, i) => 150 + i * 195);
  const jx = interpolate(k, [0, 1], [xs[0], xs[4]]);
  const jy = 600 - Math.sin(k * Math.PI) * 190;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 65%">
        <Salon blur={16} />
        <Svg>
          <Stickman x={230} y={1560} scale={1} {...PERE} pose={withLean(P.parle, breathe(f))} blink={blinkAt(f, 1)} expr={parle(f, RAVI, 5)} />
          <Stickman x={860} y={1560} scale={1} facing={-1} {...MERE} pose={withLean({ ...P.parle, armFront: [70, 60] }, breathe(f, 1.4))}
            blink={blinkAt(f, 3)} expr={parle(f + 2, RAVI, 6)} />
          <Stickman x={545} y={1560} scale={ENFANT} {...HEROS} pose={withLean(f >= saute ? P.fier : POSES.debout, breathe(f))}
            blink={blinkAt(f, 2)} expr={exprAt(f, [[0, "neutre"], [saute, RAVI]])} />
          {NIVEAUX.map((n, i) => {
            const skip = i > 0 && i < 4;
            const barre = skip ? ease(f, saute + 6 + i * 3, saute + 12 + i * 3, 0, 1) : 0;
            const actif = (i === 0 && k < 0.5) || (i === 4 && k >= 0.95);
            return (
              <g key={n} opacity={ease(f, i * 3, i * 3 + 8, 0, 1)}>
                <rect x={xs[i] - 80} y={640} width={160} height={96} rx={18} fill={actif ? C.jaune : "#1F2A44"} stroke="#F2ECDF" strokeWidth={4} />
                <text x={xs[i]} y={706} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={actif ? "#15131A" : "#F2ECDF"}>{n}</text>
                {barre > 0 && (
                  <line x1={xs[i] - 70} y1={650} x2={xs[i] - 70 + 140 * barre} y2={650 + 76 * barre} stroke={C.moins} strokeWidth={14} strokeLinecap="round" />
                )}
              </g>
            );
          })}
          {/* le héros saute d'un niveau à l'autre */}
          <g transform={`translate(${jx} ${jy})`}>
            <circle r={34} fill={C.silhouette} stroke={C.liserePeche} strokeWidth={6} />
            <circle cx={-10} cy={-4} r={6} fill={C.visage} />
            <circle cx={10} cy={-4} r={6} fill={C.visage} />
          </g>
        </Svg>
      </Camera>
      <Tampon f={f - classes} text="+3 CLASSES" color={C.jaune} size={104} y={900} angle={-6} />
      <Sfx at={saute} name="whoosh" volume={0.45} />
      <Sfx at={classes} name="claque" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s07 — le petit qui pleure sera ton meilleur ami ———

export const Pleure: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vingt = mot(p, "s07", 7);
  const ami = mot(p, "s07", 13);
  const petit = { x: 770, y: 1452, scale: 0.7, facing: -1 as const };
  const tete = jointWorld({ ...petit, pose: P.recroqueville }, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="60% 70%">
        <Classe blur={18} />
        <Svg>
          {/* coffre à jouets sur lequel il s'est réfugié */}
          <rect x={600} y={1452} width={330} height={108} rx={10} fill="#D49A2E" />
          <rect x={600} y={1452} width={330} height={18} fill="#B07E22" />
          <Stickman {...petit} {...AMI} shadow={false} pose={withLean(P.recroqueville, Math.sin(f / 3) * 1.5)} expr={PLEURE} blink={0} />
          {[0, 1].map((i) => {
            const t = (f + i * 11) % 22;
            return <ellipse key={i} cx={tete.x - 30 - i * 26} cy={tete.y + 10 + t * 4} rx={7} ry={10} fill={C.cyan} opacity={interpolate(t, [0, 18, 22], [0.9, 0.9, 0])} />;
          })}
          <Stickman x={330} y={1560} scale={ENFANT} {...HEROS} pose={withLean(POSES.debout, breathe(f))} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, { ...EXPR_REGARDE, look: { x: 0.9, y: 0.6 } }], [vingt, ATTENDRI]])} />
        </Svg>
      </Camera>
      <Vision f={f - vingt} label="DANS 20 ANS">
        <Fantome x={170} y={410} scale={0.52} {...HEROS} pose={withLean(P.epaule, breathe(f))} expr={RAVI} />
        <Fantome x={350} y={410} scale={0.52} facing={-1} {...AMI} pose={withLean(P.epaule, breathe(f + 9))} expr={RAVI} />
        {f >= ami && (
          <g transform={`translate(600 240) scale(${ressort(f - ami, 260)})`}>
            <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.jaune}>MEILLEUR</text>
            <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.jaune}>AMI</text>
          </g>
        )}
      </Vision>
      <Sfx at={vingt} name="whoosh" volume={0.45} />
      <Sfx at={ami} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s08 — ton père rentre en sifflant ; dans trois ans, son entreprise fermera ———

export const Pere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const siffle = mot(p, "s08", 6);
  const toi = mot(p, "s08", 7);
  const trois = mot(p, "s08", 11);
  const ferme = mot(p, "s08", 16);
  const arrive = siffle + 6;
  const x = interpolate(f, [0, arrive], [-80, 470], clamp);
  const marche = f < arrive;
  const pere = { x, y: 1560, scale: 1, facing: 1 as const };
  const h = jointWorld({ ...pere, pose: POSES.debout }, "head");
  const s3 = ressort(f - ferme, 300, 10);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 65%">
        <Rue moment="soir" />
        <Svg>
          <Stickman {...pere} {...PERE} rims={SOIR} pose={marche ? walkPose(f) : withLean(POSES.debout, breathe(f))} blink={0}
            expr={exprAt(f, [[0, SIFFLE], [arrive + 20, RAVI]])} />
          {f < toi + 10 &&
            [0, 1, 2].map((i) => {
              const t = (f + i * 14) % 42;
              return (
                <text key={i} x={h.x + 90 + t * 2} y={h.y - 40 - t * 4} fontFamily={FONT} fontWeight={900} fontSize={64} fill="#F2ECDF"
                  opacity={interpolate(t, [0, 6, 34, 42], [0, 1, 1, 0])}>♪</text>
              );
            })}
          <Stickman x={850} y={1560} scale={ENFANT} facing={-1} {...HEROS} rims={SOIR} pose={withLean(POSES.debout, breathe(f))} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, RAVI], [toi, "inquiet"], [ferme, TRISTE]])} />
        </Svg>
      </Camera>
      <Vision f={f - trois} label="DANS 3 ANS">
        <rect x={430} y={110} width={300} height={320} fill="#2A3558" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={460 + (i % 3) * 90} y={140 + Math.floor(i / 3) * 80} width={60} height={50} fill="#14203A" />
        ))}
        <text x={580} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#CFDDF2">ENTREPRISE</text>
        {f >= ferme && (
          <g transform={`translate(580 280) rotate(-12) scale(${interpolate(s3, [0, 1], [2.2, 1])})`}>
            <rect x={-170} y={-50} width={340} height={100} rx={10} fill={C.moins} />
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="white">FERMÉ</text>
          </g>
        )}
        <Fantome x={230} y={420} scale={0.5} {...PERE} pose={P.boite} expr={TRISTE}
          held={<rect x={-30} y={-70} width={110} height={80} rx={4} fill="#C9A06A" />} />
      </Vision>
      <Sfx at={trois} name="whoosh" volume={0.45} />
      <Sfx at={ferme} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s09 — les crêpes de mamie ; combien de mercredis il lui reste ———

export const Mamie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sais = mot(p, "s09", 11);
  const mercredis = mot(p, "s09", 15);
  const mamie = { x: 170, y: 1560, scale: 1, facing: 1 as const };
  const main = jointWorld({ ...mamie, pose: P.poele }, "handFront");
  const cycle = f % 40;
  const saut = f < sais ? Math.sin((cycle / 40) * Math.PI) * 260 : 0;
  const n = Math.round(interpolate(f, [mercredis, mercredis + 18], [520, 208], clamp));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 65%">
        <Salon blur={16} />
        <Svg>
          <Stickman {...mamie} {...MAMIE} pose={withLean(P.poele, breathe(f))} held={<Poele />} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, RAVI], [sais, ATTENDRI]])} />
          <Crepe x={main.x + 130} y={main.y - 16 - saut} a={f < sais ? (cycle / 40) * 360 : 0} />
          <Chaise x={880} seat={1298} facing={-1} c="#8E5A3E" />
          <Stickman x={890} y={1290 + H0 * ENFANT} scale={ENFANT} facing={-1} {...HEROS} pose={balance(f, 12, { ...POSES.assis, armFront: [70, 30] })}
            blink={blinkAt(f, 1)} expr={exprAt(f, [[0, RAVI], [sais, TRISTE]])} />
          <Table x0={600} x1={1080} top={1300} c="#8E6A4E" />
          {[0, 1, 2, 3].map((i) => <Crepe key={i} x={760} y={1290 - i * 12} s={0.8} />)}
        </Svg>
      </Camera>
      <Assombrir a={ease(f, sais, sais + 20, 0, 0.45)} />
      <Vision f={f - sais - 6} label="IL LUI RESTE" color={C.moins}>
        <text x={414} y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190} fill={f >= mercredis ? "#F2ECDF" : "#56607E"}
          style={{ fontVariantNumeric: "tabular-nums" }}>{f >= mercredis ? n : "…"}</text>
        <text x={414} y={350} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.moins} letterSpacing={4}>MERCREDIS</text>
      </Vision>
      <Sfx at={sais} name="whoosh" volume={0.35} />
      <Sfx at={mercredis + 18} name="bip" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s10 — tu préviens ton père, il éclate de rire ———

export const Previens: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const rire = mot(p, "s10", 5);
  const replique = p.s.s10b ?? d;
  const pere = { x: 360, y: 1560, scale: 1, facing: 1 as const };
  const poseP = poseAt(f, FPS, [[0, POSES.debout], [rire, P.rit], [replique + 4, P.tapote]], 220);
  const secoue = f >= rire && f < replique ? Math.sin(f / 2) * 3 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%">
        <Salon blur={16} />
        <Svg>
          <Stickman {...pere} {...PERE} pose={withLean(poseP, secoue)} blink={0}
            expr={f >= replique ? parle(f, RAVI, 5) : exprAt(f, [[0, EXPR_REGARDE_BAS], [rire, "joie"]])} />
          <Stickman x={730} y={1560} scale={ENFANT} facing={-1} {...HEROS} pose={withLean(poseAt(f, FPS, [[0, P.tire], [rire + 6, POSES.debout]]), breathe(f))}
            blink={blinkAt(f, 2)} expr={exprAt(f, [[0, { ...CHOC_MAINS, mouth: "o", look: { x: 0.6, y: -0.8 } }], [rire + 6, VEXE]])} />
        </Svg>
      </Camera>
      {f >= rire && f < replique + 10 && (
        <div style={{
          position: "absolute", left: 440, top: 600, transform: `translate(-50%, 0) rotate(-8deg) scale(${ressort(f - rire, 260)})`,
          fontFamily: FONT, fontWeight: 900, fontSize: 104, color: "#F2ECDF", WebkitTextStroke: "10px #15131A", paintOrder: "stroke fill",
        }}>HA HA HA</div>
      )}
      <Sfx at={rire} name="claque" volume={0.3} />
    </AbsoluteFill>
  );
};

const EXPR_REGARDE_BAS: Expression = { eyes: "rond", browY: -0.04, browTilt: -4, mouth: "trait", look: { x: 0.7, y: 0.8 } };

// ——— s11 — tu dessines l'avenir, la maîtresse convoque tes parents ———

export const Convoque: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const maitresse = mot(p, "s11", 5);
  const convoque = mot(p, "s11", 7);
  const k = ease(f, 0, 16, 0, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Classe blur={18} />
        <Svg>
          {/* le dessin, punaisé */}
          <g transform={`translate(540 690) rotate(-3) scale(${0.7 + 0.3 * k})`} opacity={k}>
            <rect x={-330} y={-200} width={660} height={400} fill="#F4EFE4" />
            <circle cx={0} cy={-190} r={12} fill={C.moins} />
            {/* immeuble barré */}
            <rect x={-280} y={-110} width={150} height={230} fill="none" stroke="#306CD8" strokeWidth={9} />
            {[0, 1, 2].map((i) => <rect key={i} x={-255 + (i % 2) * 60} y={-80 + i * 60} width={36} height={30} fill="none" stroke="#306CD8" strokeWidth={6} />)}
            <path d="M -300 -130 L -110 140 M -110 -130 L -300 140" stroke={C.moins} strokeWidth={14} strokeLinecap="round" />
            {/* papa et son carton */}
            <circle cx={30} cy={-60} r={34} fill="none" stroke="#15131A" strokeWidth={8} />
            <path d="M 30 -26 L 30 60 M 30 60 L 0 130 M 30 60 L 60 130 M 30 0 L 0 40 M 30 0 L 60 40" stroke="#15131A" strokeWidth={8} strokeLinecap="round" />
            <rect x={-6} y={26} width={72} height={46} fill="#C9A06A" />
            <path d="M 18 -62 q 6 6 0 14 M 42 -62 q -6 6 0 14" stroke="#4FA3E0" strokeWidth={5} fill="none" />
            {/* l'année */}
            <text x={210} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#E2574C">2029</text>
            <text x={210} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#15131A">!</text>
          </g>
          <Stickman x={260} y={1560} scale={1} {...MAITRESSE} pose={withLean(poseAt(f, FPS, [[0, POSES.debout], [convoque - 6, P.telephone]]), breathe(f))}
            held={f >= convoque - 6 ? <Tel /> : undefined} blink={blinkAt(f, 2)}
            expr={exprAt(f, [[0, { ...EXPR_REGARDE, look: { x: 0.6, y: -0.8 } }], [maitresse, "inquiet"], [convoque, parle(f, { ...PARLE_D, eyes: "rond", browTilt: 10 }, 5)]])} />
          <Stickman x={800} y={1560} scale={ENFANT} facing={-1} {...HEROS} pose={withLean(POSES.debout, breathe(f))} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, "neutre"], [convoque, "inquiet"]])} />
        </Svg>
      </Camera>
      <Tampon f={f - convoque} text="CONVOQUÉS" color={C.moins} size={110} y={720} angle={-9} />
      <Sfx at={convoque} name="claque" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s12 — trente ans de secrets, personne pour les entendre ———

export const Silence: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const trente = mot(p, "s12", 4);
  const personne = mot(p, "s12", 9);
  const enfant = { x: 520, y: 1380 + H0 * ENFANT, scale: ENFANT, facing: 1 as const };
  const pose = balance(f, 4, { ...POSES.assis, head: 26, lean: 6, armFront: [30, 20], armBack: [26, 20] });
  const h = jointWorld({ ...enfant, pose }, "head");
  const n = Math.min(6, Math.max(0, Math.floor((f - trente + 6) / 4)));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.14} to={1} origin="48% 62%">
        <Chambre />
        <Svg>
          <rect x={60} y={1080} width={36} height={480} rx={10} fill="#3A2A30" />
          <rect x={80} y={1380} width={760} height={100} rx={22} fill="#5A3E3A" />
          <path d="M 96 1380 Q 300 1340 820 1370 L 820 1400 L 96 1400 Z" fill="#4F6AA8" />
          <rect x={100} y={1480} width={26} height={80} fill="#3A2A30" />
          <rect x={790} y={1480} width={26} height={80} fill="#3A2A30" />
          <Stickman {...enfant} {...HEROS} rims={NUIT} pose={pose} expr={TRISTE} blink={blinkAt(f, 3)} />
          {Array.from({ length: n }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + f * 0.02;
            const r = 230 + (i % 2) * 40;
            return (
              <g key={i} opacity={0.85} style={{ filter: `drop-shadow(0 0 10px ${C.cyan})` }}>
                <circle cx={h.x + Math.cos(a) * r} cy={h.y - 40 + Math.sin(a) * r * 0.6} r={58} fill="rgba(20,40,70,0.85)" stroke={C.cyan} strokeWidth={5} />
                <g transform={`translate(${h.x + Math.cos(a) * r} ${h.y - 40 + Math.sin(a) * r * 0.6}) scale(0.9)`}>
                  <Icone k={i} />
                </g>
              </g>
            );
          })}
        </Svg>
      </Camera>
      <Assombrir a={ease(f, personne, personne + 24, 0, 0.4)} />
      <Tampon f={f - trente} text="30 ANS DE SECRETS" color={C.moins} size={74} y={600} angle={-5} />
      <Sfx at={trente} name="impact" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s13 — ta mamie te borde, tu la serres plus fort ———

export const Borde: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const serres = mot(p, "s13", 8);
  const fort = mot(p, "s13", 12);
  const hug = ease(f, serres - 4, serres + 12, 0, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.12} origin="45% 62%">
        <Chambre />
        <Svg>
          <rect x={60} y={1000} width={36} height={560} rx={10} fill="#3A2A30" />
          <rect x={90} y={1300} width={720} height={110} rx={24} fill="#5A3E3A" />
          <rect x={110} y={1410} width={26} height={150} fill="#3A2A30" />
          <ellipse cx={180} cy={1190} rx={70} ry={100} fill="#C9CFE0" />
          <Stickman x={370} y={1300 + H0 * 0.66} scale={0.66} {...HEROS} rims={NUIT} shadow={false}
            pose={poseAt(f, FPS, [[0, P.lit], [serres - 4, P.calin]])} blink={hug > 0.5 ? 0 : blinkAt(f, 2)}
            expr={exprAt(f, [[0, ATTENDRI], [serres, TENDRE]])} />
          <path d="M 300 1290 Q 480 1250 700 1280 L 790 1300 L 790 1400 L 300 1400 Z" fill="#4F6AA8" />
          <Stickman x={interpolate(hug, [0, 1], [800, 720])} y={1560} scale={1} facing={-1} {...MAMIE} rims={NUIT}
            pose={withLean(poseAt(f, FPS, [[0, P.penche], [serres - 4, P.serre]]), breathe(f, 0.6))} blink={hug > 0.5 ? 0 : blinkAt(f, 5)}
            expr={exprAt(f, [[0, RAVI], [serres, TENDRE]])} />
        </Svg>
      </Camera>
      {/* lumière chaude du câlin */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at 50% 55%, rgba(255,190,120,0.35) 0%, transparent 55%)",
        mixBlendMode: "screen", opacity: hug,
      }} />
      <Sfx at={fort} name="nappe" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s14 — tu fermes les yeux… et quand tu les rouvres (boucle vers s01) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const fermes = mot(p, "s14", 2);
  const yeux = mot(p, "s14", 4);
  const quand = mot(p, "s14", 6);
  // Ouverture des paupières (1 = grand ouvert) : elles se ferment, puis se rouvrent sur la classe du début.
  const ferme = ease(f, fermes, yeux + 8, 0, 1);
  const rouvre = ease(f, quand + 4, d, 0, 0.62);
  const fente = (f < quand ? 1 - ferme : rouvre) * 960;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < quand ? (
        <Camera f={f} d={d} from={1} to={1.08} origin="45% 50%">
          <Chambre blur={26} />
          <Svg>
            <Stickman x={400} y={2380} scale={2.6} {...HEROS} rims={NUIT} shadow={false} pose={withLean({ ...POSES.debout, head: 8 }, breathe(f, 0.4))}
              expr={exprAt(f, [[0, TENDRE], [fermes, FERME]])} blink={0} />
          </Svg>
        </Camera>
      ) : (
        <AbsoluteFill style={{ filter: `blur(${interpolate(rouvre, [0, 0.62], [18, 4])}px)` }}>
          <ClassePlan f={0} d={80} s={{ s01: 0, s01b: 200 }} m={{ s01: [0, 20, 40, 60, 70, 80] }} />
        </AbsoluteFill>
      )}
      {/* paupières */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 960 - fente, background: "#000", borderRadius: "0 0 50% 50% / 0 0 60px 60px" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: W, height: 960 - fente, background: "#000", borderRadius: "50% 50% 0 0 / 60px 60px 0 0" }} />
      <Sfx at={quand} name="rembobine" volume={0.3} />
    </AbsoluteFill>
  );
};
