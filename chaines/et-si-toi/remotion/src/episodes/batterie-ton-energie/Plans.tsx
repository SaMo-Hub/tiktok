import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Metro } from "../../decor/Metro";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Flash, FondNuit, Onde, Rembobinage, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";
import { couleurNiveau, energie, hhmm, SWIPES } from "./energie";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const doux = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const VERT = C.plus;
const R = BONES.headR;

// ——— Personnages ———

// Bonnet de l'inconnu (repère de la tête, visage vers +x).
const Bonnet: React.FC = () => (
  <g>
    <path d={`M ${-R * 1.02} ${-R * 0.18} A ${R * 1.03} ${R * 1.03} 0 0 1 ${R * 0.96} ${-R * 0.34} L ${R * 0.98} ${-R * 0.16} Q 0 ${-R * 0.02} ${-R * 1.02} ${-R * 0.02} Z`} fill="#2FA88E" />
    <path d={`M ${-R * 1.02} ${-R * 0.1} Q 0 ${-R * 0.1} ${R * 0.98} ${-R * 0.24}`} stroke="#23806C" strokeWidth={R * 0.16} fill="none" />
    <circle cx={-R * 0.12} cy={-R * 1.08} r={R * 0.2} fill="#E8E2D2" />
  </g>
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const INCONNU: Look = { outfit: "pull", rims: RIM_FROID, tete: <Bonnet /> };
const PASSAGER: Look = { outfit: "chemise", rims: RIM_FROID };
const PATRON: Look = { outfit: "costume", rims: RIM_FROID };
const COLLEGUE: Look = { outfit: "sweatVert", rims: RIM_FROID };

const P = {
  debout: POSES.debout,
  tel: { ...POSES.debout, lean: 2, head: 14, armBack: [-14, 8], armFront: [34, 110] },
  telOreille: { ...POSES.debout, lean: 0, head: 6, armBack: [-14, 8], armFront: [20, 150] },
  tend: { ...POSES.debout, lean: 6, head: 2, armBack: [-14, 8], armFront: [78, 12] },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  pointe: { ...POSES.pointe, head: -4 },
  croise: { ...POSES.debout, lean: -4, head: -4, armBack: [36, 104], armFront: [44, 100] },
  filme: { ...POSES.debout, lean: 2, head: 8, armBack: [-14, 8], armFront: [70, 70] },
  applaudit1: { ...POSES.debout, lean: 0, head: -6, armBack: [64, 70], armFront: [56, 64] },
  applaudit2: { ...POSES.debout, lean: 0, head: -6, armBack: [72, 50], armFront: [48, 86] },
  // tient la barre verticale derrière lui
  barre: { ...POSES.debout, lean: 2, head: 6, armBack: [-166, 4], armFront: [16, 30] },
  barreTel: { ...POSES.debout, lean: 2, head: 14, armBack: [-166, 4], armFront: [34, 110] },
  lachent: { lean: 10, head: 24, armBack: [-150, 10], armFront: [26, 40], legBack: [26, -52], legFront: [36, -64] },
  // assis par terre, le dos contre la barre, jambes tendues, téléphone sur les genoux
  sol: { lean: -18, head: 30, armBack: [-6, 14], armFront: [36, 64], legBack: [78, 6], legFront: [86, 2] },
  solTel: { lean: -14, head: 16, armBack: [-6, 14], armFront: [40, 98], legBack: [78, 6], legFront: [86, 2] },
  solEveil: { lean: -16, head: 0, armBack: [-6, 14], armFront: [40, 70], legBack: [78, 6], legFront: [86, 2] },
  // à genoux (inconnu) : un genou à terre, bras tendus vers toi
  genou: { lean: 14, head: 12, armBack: [40, 40], armFront: [62, 22], legBack: [-12, -80], legFront: [82, -82] },
  // à quatre pattes : buste à l'horizontale, tête relevée
  rampe1: { lean: 74, head: -58, armBack: [-62, -6], armFront: [-40, -14], legBack: [10, -96], legFront: [-8, -84] },
  rampe2: { lean: 74, head: -58, armBack: [-40, -14], armFront: [-62, -6], legBack: [-8, -84], legFront: [10, -96] },
  assis: POSES.assis,
  assisMains: { ...POSES.assis, lean: 0, head: 6, armBack: [50, 50], armFront: [62, 46] },
  assisBaille: { ...POSES.assis, lean: -12, head: -16, armBack: [-160, 20], armFront: [160, -20] },
  assisAffale: { ...POSES.assis, lean: 8, head: 26, armBack: [40, 30], armFront: [50, 30] },
  assisTel: { ...POSES.assis, lean: -2, head: 14, armBack: [40, 50], armFront: [30, 108] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const ECRAN: Expression = { eyes: "demi", lid: 0.4, browY: 0.02, browTilt: 0, mouth: "coin", look: { x: 0.6, y: 0.9 } };
const FATIGUE: Expression = { eyes: "demi", lid: 0.8, eyeTilt: -10, browY: 0.05, browTilt: -16, mouth: "grimace", fx: { sueur: true } };
const KO: Expression = { eyes: "demi", lid: 1, browY: 0.06, browTilt: -10, mouth: "o" };
const BAILLE: Expression = { eyes: "demi", lid: 1, browY: -0.06, browTilt: -12, mouth: "cri" };
const LOURD: Expression = { eyes: "demi", lid: 0.93, eyeTilt: -8, browY: 0.08, browTilt: -18, mouth: "grimace" };
const ENNUI: Expression = { eyes: "demi", lid: 0.6, eyeTilt: -4, browY: 0.02, browTilt: -6, mouth: "trait", look: { x: 0.5, y: 0.2 } };
const RAVI: Expression = { eyes: "arc", browY: -0.1, browTilt: -10, mouth: "ovale" };
const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth });

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};

const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;
const SIEGE = 1330;

// ——— Batterie (le gabarit de l'épisode) ———

// Pile horizontale centrée en (x, y) ; w = largeur du corps ; n = pourcentage.
const Pile: React.FC<{ x: number; y: number; n: number; w?: number; eco?: boolean; clign?: number; k?: number; label?: string }> = ({
  x, y, n, w = 200, eco, clign = 1, k = 1, label,
}) => {
  if (k <= 0.01) return null;
  const h = w * 0.46;
  const c = eco ? JAUNE : couleurNiveau(n);
  const pad = w * 0.06;
  const plein = Math.max(0.025, Math.min(1, n / 100)) * (w - 2 * pad);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2 - 18} y={-h / 2 - 18} width={w + 36} height={h + 36} rx={h * 0.45} fill={c} opacity={0.22} style={{ filter: "blur(16px)" }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.24} fill="#0D0D12" stroke="#F4F4F8" strokeWidth={w * 0.035} />
      <rect x={w / 2 + w * 0.025} y={-h * 0.2} width={w * 0.06} height={h * 0.4} rx={w * 0.02} fill="#F4F4F8" />
      <rect x={-w / 2 + pad} y={-h / 2 + pad} width={plein} height={h - 2 * pad} rx={h * 0.12} fill={c} opacity={clign} />
      <text x={0} y={h * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.56} fill="#FFFFFF"
        stroke="#0D0D12" strokeWidth={h * 0.1} paintOrder="stroke fill">{`${Math.round(n)} %`}</text>
      {label && (
        <text x={0} y={-h / 2 - 22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.max(30, h * 0.34)} fill="#F4F4F8"
          stroke="#0D0D12" strokeWidth={10} paintOrder="stroke fill" letterSpacing={3}>{label}</text>
      )}
    </g>
  );
};

// Clignotement des niveaux critiques.
const clignote = (f: number, n: number) => (n <= 5 ? (Math.floor(f / 7) % 2 ? 1 : 0.35) : 1);

// Pile au-dessus de la tête d'un personnage.
const PileTete: React.FC<{ f: number; place: Place; n: number; w?: number; eco?: boolean; k?: number; marge?: number }> = ({ f, place, n, w = 160, eco, k = 1, marge = 70 }) => {
  const a = audessus(place, marge);
  return <Pile x={a.x} y={a.y} n={n} w={w} eco={eco} clign={clignote(f, n)} k={k} />;
};

// Téléphone tenu en main (repère de la main).
const Telephone: React.FC<{ s?: number; ecran?: string; lueur?: number }> = ({ s = 1, ecran = "#7FB8E8", lueur = 0.18 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={74} ry={64} fill={ecran} opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill={ecran} opacity={0.9} />
  </g>
);

// Texte qui s'envole (« −1 % »).
const Gain: React.FC<{ f: number; x: number; y: number; text?: string; color?: string; size?: number }> = ({
  f, x, y, text = "−1 %", color = ROUGE, size = 56,
}) => {
  if (f < 0 || f > 26) return null;
  return (
    <text x={x} y={y - f * 4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}
      stroke="#15131A" strokeWidth={10} paintOrder="stroke fill" opacity={interpolate(f, [0, 3, 18, 26], [0, 1, 1, 0])}>{text}</text>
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
      <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Bulle de SMS (bleue).
const Sms: React.FC<{ x: number; y: number; k: number; text: string; fs?: number }> = ({ x, y, k, text, fs = 46 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.6 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-fs * 1.05} width={w} height={fs * 2.1} rx={fs * 0.8} fill="#2F7CF6" />
      <path d={`M ${-w / 2 + 30} ${fs * 0.9} L ${-w / 2 + 10} ${fs * 1.5} L ${-w / 2 + 60} ${fs * 0.9} Z`} fill="#2F7CF6" />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill="#FFFFFF">{text}</text>
    </g>
  );
};

// Affichage numérique (minuteur d'appel).
const Ecran: React.FC<{ x: number; y: number; text: string; color?: string; s?: number; label?: string }> = ({ x, y, text, color = VERT, s = 1, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={220} ry={90} fill={color} opacity={0.14} />
    <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#16141C" stroke="#2E2A36" strokeWidth={8} />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill={color} letterSpacing={3}
      style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{text}</text>
    {label && <text x={0} y={-86} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#C9D2E6" letterSpacing={4}>{label}</text>}
  </g>
);

const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 100 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={150} fill={JAUNE} opacity={0.12} style={{ filter: "blur(30px)" }} />
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke={ROUGE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = 1560, facing = 1, c = "#3A2A30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={c} />
    </g>
  );
};

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string }> = ({ x0, x1, top, floor = 1560, c = "#6E5A4E" }) => (
  <g>
    <rect x={(x0 + x1) / 2 - 14} y={top + 20} width={28} height={floor - top - 20} fill="#3A3030" />
    <rect x={(x0 + x1) / 2 - 90} y={floor - 16} width={180} height={16} rx={6} fill="#3A3030" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Batterie externe tenue en main (repère de la main).
const Powerbank: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`rotate(-8) scale(${k})`}>
    <ellipse cx={0} cy={-36} rx={120} ry={90} fill={JAUNE} opacity={0.3} style={{ filter: "blur(14px)" }} />
    <rect x={-62} y={-86} width={124} height={96} rx={18} fill="#2A2E3A" stroke={CYAN} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-33 + i * 22} cy={-14} r={7} fill={VERT} />)}
    <path d="M 6 -76 L -16 -44 L 0 -44 L -10 -24 L 20 -54 L 4 -54 L 16 -76 Z" fill={JAUNE} />
  </g>
);

// Câble en arc entre deux points, avec des impulsions de courant qui avancent de a vers b.
const Cable: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; f: number; courant: boolean; sag?: number; color?: string }> = ({
  a, b, f, courant, sag = 160, color = "#E9ECF4",
}) => {
  const c = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + sag };
  const at = (t: number) => ({
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
    y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
  });
  return (
    <g>
      <path d={`M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`} stroke="#0B0B10" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d={`M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`} stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" />
      {courant && Array.from({ length: 5 }).map((_, i) => {
        const t = (f * 0.045 + i / 5) % 1;
        const p = at(t);
        return <circle key={i} cx={p.x} cy={p.y} r={13} fill={JAUNE} style={{ filter: `drop-shadow(0 0 10px ${JAUNE})` }} />;
      })}
    </g>
  );
};

// Rayons dorés derrière un héros.
const Rayons: React.FC<{ x: number; y: number; f: number; k: number }> = ({ x, y, f, k }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${f * 0.8}) scale(${k})`} opacity={0.5 * Math.min(1, k)}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d="M 0 0 L -40 -520 L 40 -520 Z" fill={JAUNE} opacity={0.35} transform={`rotate(${i * 30})`} />
      ))}
      <circle r={180} fill={JAUNE} opacity={0.3} style={{ filter: "blur(40px)" }} />
    </g>
  );
};

// Voile rouge qui pulse sur les bords (batterie critique).
const VoileCritique: React.FC<{ f: number; a?: number }> = ({ f, a = 0.5 }) => (
  <AbsoluteFill style={{
    background: "radial-gradient(ellipse at 50% 55%, rgba(216,52,58,0) 48%, rgba(216,52,58,1) 100%)",
    opacity: a * (0.55 + 0.45 * Math.sin(f / 5)), pointerEvents: "none",
  }} />
);

// ——— Le métro : ouverture, glissade, héros, fin (même décor, même cadre au début et à la fin) ———

const SOL = 1560;
const HX = 440;
const HS = 1.2;
const BARRE_X = HX - 100 * HS;

const BarreVerticale: React.FC = () => (
  <g>
    <rect x={BARRE_X - 15} y={480} width={30} height={SOL - 480} rx={15} fill="#B8C2D4" />
    <rect x={BARRE_X - 7} y={480} width={8} height={SOL - 480} rx={4} fill="#EEF2FA" opacity={0.8} />
    <ellipse cx={BARRE_X} cy={SOL} rx={44} ry={10} fill="#000" opacity={0.3} />
  </g>
);

const placeToi = (pose: Pose): Place => ({ x: HX, y: SOL, scale: HS, pose });

// Passagers de l'arrière-plan : l'un à gauche, l'inconnu à droite.
const Passagers: React.FC<{ f: number; poseG?: Pose; exprG?: Expression; inconnu?: { pose: Pose; expr: Expression; x?: number; held?: React.ReactNode } | null; telG?: boolean }> = ({
  f, poseG = P.debout, exprG = E.inquiet, inconnu, telG,
}) => (
  <>
    <Stickman x={130} y={SOL - 30} scale={0.82} pose={withLean(poseG, breathe(f))} {...PASSAGER} expr={exprG} blink={blinkAt(f, 5)} opacity={0.92}
      held={telG ? <Telephone s={1.1} ecran="#FFFFFF" lueur={0.3} /> : undefined} />
    {inconnu && (
      <Stickman x={inconnu.x ?? 870} y={SOL} scale={1.02} facing={-1} pose={withLean(inconnu.pose, breathe(f, 0.8))} {...INCONNU} expr={inconnu.expr}
        blink={blinkAt(f, 7)} held={inconnu.held} />
    )}
  </>
);

// Pile du téléphone, en haut de l'image.
const PileTelephone: React.FC<{ f: number; n: number; k?: number }> = ({ f, n, k = 1 }) => (
  <Pile x={540} y={610} n={n} w={300} clign={clignote(f, n)} k={k} label="TON TÉLÉPHONE" />
);

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const un = mot(p, "s01", 4);
  const toi = mot(p, "s01b", 1);
  const n = energie(o + f);
  const toiP = placeToi(withLean(P.sol, breathe(f, 0.6)));
  const tel = jointWorld(toiP, "handFront");
  const kTete = 1 + 0.35 * Math.max(0, Math.sin(Math.min(Math.PI, ((f - toi) / 10) * Math.PI))) * (f >= toi ? 1 : 0);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 62%">
        <Metro defile={(o + f) * 18} />
        <Svg>
          <Passagers f={f} exprG={E.inquiet} inconnu={{ pose: P.croise, expr: E.inquiet }} />
          <BarreVerticale />
          <Stickman {...toiP} {...TOI} expr={f >= toi ? { ...FATIGUE, eyes: "demi", lid: 0.7 } : FATIGUE} blink={0} held={<Telephone s={1.1} ecran={ROUGE} lueur={0.3} />} />
          <circle cx={tel.x} cy={tel.y - 40} r={60} fill={ROUGE} opacity={0.2 + 0.15 * Math.sin(f / 3)} style={{ filter: "blur(20px)" }} />
          <PileTete f={f} place={toiP} n={n} k={kTete} />
        </Svg>
      </Camera>
      <VoileCritique f={f} a={0.35} />
      <Svg>
        <PileTelephone f={f} n={n} k={f >= un ? 1 + 0.25 * Math.max(0, Math.sin(Math.min(Math.PI, ((f - un) / 10) * Math.PI))) : 1} />
      </Svg>
      {f >= toi && <Svg><Onde f={f - toi} x={audessus(toiP, 70).x} y={audessus(toiP, 70).y} color={ROUGE} /></Svg>}
      <Sfx at={un} name="erreur" volume={0.35} />
      <Sfx at={toi} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const releve = mot(p, "s08", 0);
  const merci = mot(p, "s08", 4);
  const tiktok = mot(p, "s08", 7);
  const glisse = d - 24;
  const n = energie(o + f);
  const debout = withLean(poseAt(f, FPS, [[0, P.solEveil], [releve, P.barre], [merci, P.joie], [tiktok, P.barreTel]], 150), breathe(f, 0.6));
  const pose = f >= glisse ? mixPose(debout, P.sol, doux(f, glisse, d - 3)) : debout;
  const toiP = placeToi(pose);
  const swipes = Array.from({ length: 8 }, (_, i) => tiktok + 4 + i * 13).filter((t) => t < d - 8);
  const expr = exprAt(f, [[0, E.joie], [merci, RAVI], [tiktok, ECRAN], [tiktok + 14, E.fouRire], [glisse, FATIGUE]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="45% 62%">
        <Metro defile={(o + f) * 18} />
        <Svg>
          <Passagers f={f} exprG={f >= glisse ? E.inquiet : E.joie} inconnu={{ pose: f >= merci ? P.croise : P.debout, expr: f >= glisse ? E.inquiet : f >= merci ? E.fier : E.joie }} />
          <BarreVerticale />
          <Stickman {...toiP} {...TOI} expr={expr} blink={f >= tiktok ? 0 : blinkAt(f)}
            held={<Telephone s={1.1} ecran={f >= tiktok ? "#FF5A7A" : "#7FB8E8"} lueur={f >= tiktok ? 0.35 : 0.15} />} />
          <PileTete f={f} place={toiP} n={n} />
          {swipes.map((t, i) => <Gain key={i} f={f - t} x={audessus(toiP, 70).x + 150} y={audessus(toiP, 70).y + 20} size={50} />)}
        </Svg>
      </Camera>
      {f >= tiktok && <VoileCritique f={f} a={lin(f, tiktok, d, 0, 0.35)} />}
      <Svg>
        <PileTelephone f={f} n={n} k={ressort(f - tiktok, 240, 13)} />
      </Svg>
      {f < tiktok && <Parole f={f - merci} x={HX + 260} y={850} text="MERCI !" />}
      <Sfx at={merci} name="ding" volume={0.3} />
      {swipes.filter((_, i) => i % 2 === 0).map((t) => <Sfx key={t} at={t} name="whoosh" volume={0.12} />)}
    </AbsoluteFill>
  );
};

// ——— s02, s02b — la règle : ta batterie = ton énergie ———

const GrandTelephone: React.FC<{ x: number; y: number; n: number; f: number; heure: string }> = ({ x, y, n, f, heure }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-160} y={-290} width={320} height={580} rx={50} fill="#1A1D28" stroke="#9BA3B5" strokeWidth={10} />
    <rect x={-138} y={-262} width={276} height={524} rx={30} fill="#22304E" />
    <rect x={-40} y={-250} width={80} height={18} rx={9} fill="#0D0D12" />
    <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#F4F4F8">{heure}</text>
    <Pile x={-6} y={20} n={n} w={190} clign={clignote(f, n)} />
  </g>
);

export const Regle: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const batterie = mot(p, "s02", 4);
  const energieW = mot(p, "s02", 7);
  const vide = mot(p, "s02b", 3);
  const toiW = mot(p, "s02b", 4);
  const niveau = Math.round(interpolate(f, [vide - 4, toiW + 30], [100, 22], clamp));
  const affaisse = doux(f, vide, toiW + 20);
  const pose = withLean(mixPose(P.joie, { ...P.debout, lean: 22, head: 34, armBack: [-4, 4], armFront: [6, 6], legBack: [-2, 6], legFront: [14, -18] }, affaisse), breathe(f));
  const homme: Place = { x: 780, y: 1300, scale: 0.85, pose };
  const tete = audessus(homme, 70);
  const kLien = ressort(f - batterie, 200, 14);
  const expr = exprAt(f, [[0, E.fier], [vide, E.inquiet], [toiW + 4, E.panique]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <GrandTelephone x={290} y={940} n={niveau} f={f} heure="07:00" />
        {kLien > 0.02 && (
          <g opacity={Math.min(1, kLien)}>
            <path d={`M 400 940 Q 560 760 ${tete.x - 110} ${tete.y}`} stroke={JAUNE} strokeWidth={10} strokeDasharray="22 18" strokeDashoffset={-f * 3} fill="none" />
            <g transform={`translate(560 840) scale(${kLien * 1.3})`}>
              <circle r={70} fill={JAUNE} opacity={0.25} style={{ filter: "blur(16px)" }} />
              <path d="M 10 -60 L -30 6 L -2 6 L -14 60 L 32 -12 L 4 -12 Z" fill={JAUNE} stroke="#0D0D12" strokeWidth={6} />
            </g>
          </g>
        )}
        <Stickman {...homme} {...TOI} expr={expr} blink={blinkAt(f)} />
        <Pile x={tete.x} y={tete.y} n={niveau} w={170} clign={clignote(f, niveau)} />
        {f >= vide && Array.from({ length: 5 }, (_, i) => vide + i * 8).map((t) => <Gain key={t} f={f - t} x={tete.x + 120} y={tete.y} size={48} text="−" />)}
      </Svg>
      <Tampon f={f - energieW} text="BATTERIE = ÉNERGIE" color={JAUNE} x={540} y={590} angle={-4} size={74} />
      <Rembobinage f={f} dur={16} label="CE MATIN" />
      <Sfx at={0} name="rembobine" volume={0.3} />
      <Sfx at={energieW} name="impact" volume={0.42} />
      <Sfx at={vide} name="erreur" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s03 — à 100 % : une fusée ———

const MARCHE_W = 130;
const MARCHE_H = 66;
const ESC_X0 = 40;
const ESC_Y0 = 1780;
const hauteurMarche = (x: number) => ESC_Y0 - (Math.min(6, Math.max(0, Math.floor((x - ESC_X0) / MARCHE_W))) + 1) * MARCHE_H;

const Escalier: React.FC = () => (
  <g>
    {Array.from({ length: 7 }).map((_, i) => {
      const x = ESC_X0 + i * MARCHE_W;
      const y = ESC_Y0 - (i + 1) * MARCHE_H;
      return (
        <g key={i}>
          <rect x={x} y={y} width={1080 - x} height={MARCHE_H + 4} fill={i % 2 ? "#5A5560" : "#625C68"} />
          <rect x={x} y={y} width={1080 - x} height={10} fill="#8A8494" />
        </g>
      );
    })}
    <rect x={ESC_X0} y={ESC_Y0} width={1080} height={200} fill="#4A4550" />
    <path d={`M ${ESC_X0 + 30} ${ESC_Y0 - 170} L ${ESC_X0 + 7 * MARCHE_W - 30} ${ESC_Y0 - 170 - 7 * MARCHE_H + 40}`} stroke="#B8C2D4" strokeWidth={12} strokeLinecap="round" />
  </g>
);

export const Matin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const fusee = mot(p, "s03", 7);
  const cut = mot(p, "s03", 8) - 2;
  const messages = mot(p, "s03", 14);
  const n = energie(o + f);
  if (f < cut) {
    const toi: Place = { x: 560, y: 1560, scale: 1.0, pose: withLean(walkPose(f, 0.95), 18) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.05} origin="50% 60%">
          <Rue moment="jour" blur={12} decalage={(o + f) * 46} />
          <Svg>
            {Array.from({ length: 7 }).map((_, i) => {
              const y = 980 + i * 70;
              const x = 300 - ((f * 60 + i * 137) % 400);
              return <rect key={i} x={x} y={y} width={180} height={10} rx={5} fill="#FFFFFF" opacity={0.5} />;
            })}
            <Stickman {...toi} {...TOI} expr={f >= fusee ? E.fier : E.joie} blink={0} />
            <PileTete f={f} place={toi} n={n} w={170} />
          </Svg>
        </Camera>
        <Tampon f={f - fusee} text="100 % = FUSÉE" color={VERT} x={540} y={600} angle={-6} size={96} />
        <Sfx at={4} name="whoosh" volume={0.35} />
        <Sfx at={fusee} name="impact" volume={0.4} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const u = doux(f, cut, messages - 4);
  const x = 110 + u * 720;
  const monte = f < messages - 4;
  const toi: Place = { x, y: hauteurMarche(x), scale: 0.9, pose: monte ? withLean(walkPose(f, 1.1), 22) : withLean(poseAt(f - messages + 4, FPS, [[0, P.tel]]), breathe(f)) };
  const textes = ["OK !", "J'ARRIVE !", "OUI !", "TOP !", "GO !"];
  const pos = [[290, 640], [560, 560], [250, 820], [600, 760], [380, 980]];
  const nMsg = textes.length;
  const sms = Array.from({ length: nMsg }, (_, i) => messages + i * 6);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.04} origin="60% 60%">
        <Bureau blur={20} />
        <Assombrir a={0.15} />
        <Svg>
          <Escalier />
          <Stickman {...toi} {...TOI} expr={monte ? E.fier : RAVI} blink={0} held={monte ? undefined : <Telephone s={1.0} />} />
          <PileTete f={f} place={toi} n={n} w={150} />
          {sms.map((t, i) => <Sms key={i} x={pos[i][0]} y={pos[i][1]} k={ressort(f - t, 260, 12)} text={textes[i]} />)}
        </Svg>
      </Camera>
      <Sfx at={cut + 1} name="whoosh" volume={0.3} />
      {sms.map((t) => <Sfx key={t} at={t} name="bip" volume={0.22} />)}
    </AbsoluteFill>
  );
};

// ——— s03b, s03c — chaque vidéo coûte 1 % ———

const Canape: React.FC = () => (
  <g>
    <rect x={80} y={1060} width={620} height={260} rx={50} fill="#5A3E66" />
    <rect x={60} y={1290} width={680} height={120} rx={40} fill="#6A4A76" />
    <rect x={40} y={1180} width={90} height={260} rx={36} fill="#4E3658" />
    <rect x={680} y={1180} width={90} height={260} rx={36} fill="#4E3658" />
    <rect x={110} y={1410} width={26} height={150} fill="#2A1E2E" />
    <rect x={660} y={1410} width={26} height={150} fill="#2A1E2E" />
  </g>
);

// L'écran du téléphone en grand : une vidéo verticale… celle-ci.
const EcranVideo: React.FC<{ f: number; k: number; n: number }> = ({ f, k, n }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(540 860) scale(${k}) rotate(${(1 - k) * -8})`}>
      <rect x={-270} y={-450} width={540} height={900} rx={64} fill="#1A1D28" stroke="#9BA3B5" strokeWidth={12} />
      <rect x={-244} y={-424} width={488} height={848} rx={42} fill="#24345A" />
      <rect x={-244} y={-424} width={488} height={120} rx={42} fill="#0D0D12" />
      <text x={0} y={-345} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={JAUNE}>{`TON ÉNERGIE ${n} %`}</text>
      <Stickman x={-30} y={330} scale={0.5} pose={withLean(P.debout, breathe(f))} {...TOI} expr={E.ebahi} blink={0} />
      <Pile x={-30} y={-10} n={n} w={110} />
      {[-120, 0, 120].map((dy, i) => <circle key={i} cx={200} cy={dy + 120} r={30} fill="#F4F4F8" opacity={0.85} />)}
      <rect x={-200} y={380} width={300} height={14} rx={7} fill="#F4F4F8" opacity={0.6} />
    </g>
  );
};

export const Scroll: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const celle = mot(p, "s03c", 1);
  const n = energie(o + f);
  const swipes = SWIPES.map((t) => t - o);
  const toi: Place = { x: 380, y: SIEGE + H0 * 1.05 - 20, scale: 1.05, pose: withLean(P.assisTel, breathe(f)) };
  const tel = jointWorld(toi, "handFront");
  const kEcran = ressort(f - p.s.s03c + 2, 200, 15);
  const couleurs = ["#7FB8E8", "#FF7A9A", "#9AE87F", "#F5C530", "#C08AF0", "#7FE3F0", "#FF9A5A"];
  const iv = swipes.filter((t) => f >= t).length;
  const expr = exprAt(f, [[0, ECRAN], [swipes[1], E.fouRire], [swipes[3], ECRAN], [swipes[4], E.fouRire], [p.s.s03c - 2, E.ebahi]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="40% 60%">
        <Salon blur={18} />
        <Assombrir a={0.12} />
        <Svg>
          <Canape />
          <Stickman {...toi} {...TOI} expr={expr} blink={0} held={<Telephone s={1.15} ecran={couleurs[iv % couleurs.length]} lueur={0.3} />} />
          <PileTete f={f} place={toi} n={n} w={160} />
          {swipes.slice(0, 6).map((t, i) => <Gain key={i} f={f - t} x={audessus(toi, 70).x + 160} y={audessus(toi, 70).y} />)}
          {swipes.slice(0, 6).map((t, i) => f >= t && f < t + 6 && (
            <path key={`s${i}`} d={`M ${tel.x + 10} ${tel.y - 20} l 0 -${(f - t) * 14}`} stroke="#FFFFFF" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
          ))}
        </Svg>
      </Camera>
      {kEcran > 0.01 && <AbsoluteFill style={{ background: `rgba(8,8,16,${0.55 * Math.min(1, kEcran)})` }} />}
      <Svg>
        <EcranVideo f={f} k={kEcran} n={n} />
      </Svg>
      <Tampon f={f - celle} text="−1 %" color={ROUGE} x={760} y={620} angle={-8} size={130} />
      {swipes.slice(0, 6).map((t) => <Sfx key={t} at={t} name="whoosh" volume={0.15} />)}
      <Sfx at={p.s.s03c - 2} name="whoosh" volume={0.35} />
      <Sfx at={celle} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— Cartes d'alerte « Batterie faible » (gabarit de l'épisode) ———

export const CarteAlerte: React.FC<PlanProps & { id: string; n: number; titre: string; bouton: string; critique?: boolean }> = (p) => {
  const { f, o, id, n, titre, bouton, critique } = p;
  const pct = mot(p, id, 2);
  const niveau = energie(o + f);
  const kD = ressort(f - mot(p, id, 1) + 2, 220, 14);
  const kN = ressort(f - pct, 260, 11);
  const fond = critique
    ? "radial-gradient(ellipse at 50% 42%, #4A1A22 0%, #22101A 60%, #0C060A 100%)"
    : "radial-gradient(ellipse at 50% 42%, #2A2E44 0%, #151826 60%, #0A0B12 100%)";
  return (
    <AbsoluteFill style={{ background: fond }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 8px)" }} />
      <Svg>
        <text x={540} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill="#F4F4F8" letterSpacing={4}
          opacity={Math.min(1, f / 4)}>{`ALERTE N°${n}`}</text>
        <g transform={`translate(0 0)`}>
          <Pile x={540} y={800} n={niveau} w={520} clign={clignote(f, niveau)} k={1 + 0.12 * kN * Math.max(0, 1 - (f - pct) / 12)} />
        </g>
        {kD > 0.01 && (
          <g transform={`translate(540 1110) scale(${kD})`} opacity={Math.min(1, kD * 1.5)}>
            <rect x={-390} y={-160} width={780} height={320} rx={44} fill="#2B2D38" stroke="#4A4D5E" strokeWidth={4}
              style={{ filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.6))" }} />
            <text x={0} y={-84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={critique ? "#FF6A70" : "#F4F4F8"}>{titre}</text>
            <text x={0} y={-16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={42} fill="#C9CEDC">{`Il te reste ${Math.max(niveau, 1)} % d'énergie.`}</text>
            <line x1={-390} y1={44} x2={390} y2={44} stroke="#4A4D5E" strokeWidth={4} />
            <line x1={-120} y1={44} x2={-120} y2={160} stroke="#4A4D5E" strokeWidth={4} />
            <text x={-255} y={118} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={42} fill="#6FB2FF">Fermer</text>
            <text x={135} y={118} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#6FB2FF">{bouton}</text>
          </g>
        )}
      </Svg>
      {critique && <VoileCritique f={f} a={0.4} />}
      {critique && <Flash f={f - pct} dur={5} color="#FF3040" />}
      <Sfx at={1} name="whoosh" volume={0.3} />
      <Sfx at={mot(p, id, 1)} name="bip" volume={0.32} />
      <Sfx at={mot(p, id, 1) + 6} name="bip" volume={0.32} />
      <Sfx at={pct} name={critique ? "erreur" : "impact"} volume={0.42} />
    </AbsoluteFill>
  );
};

// ——— s04, s04b, s04c — la réunion à 20 % : bâillement, mode économie, réponse 3 minutes plus tard ———

const PoidsTonne: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y})`} opacity={k}>
    <path d="M -80 0 L 80 0 L 60 -120 L -60 -120 Z" fill="#3A3E4A" stroke="#0B0B10" strokeWidth={8} />
    <rect x={-26} y={-150} width={52} height={34} rx={10} fill="none" stroke="#3A3E4A" strokeWidth={12} />
    <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#F4F4F8">1 T</text>
  </g>
);

export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const baille = mot(p, "s04", 4);
  const paupieres = mot(p, "s04", 6);
  const tonne = mot(p, "s04", 9);
  const eco = mot(p, "s04b", 4);
  const visage = mot(p, "s04b", 7);
  const patronW = mot(p, "s04c", 1);
  const reponds = mot(p, "s04c", 7);
  const trois = mot(p, "s04c", 8);
  const tard = mot(p, "s04c", 10);
  const n = energie(o + f);
  const gris = lin(f, visage, visage + 14);
  const avecPoids = f >= paupieres && f < eco;
  const poseToi = poseAt(f, FPS, [[0, P.assisMains], [baille - 3, P.assisBaille], [baille + 26, P.assisAffale], [eco, P.assisMains], [tard, P.assisAffale]]);
  const toi: Place = { x: 300, y: SIEGE + H0 * 1.05, scale: 1.05, pose: withLean({ ...poseToi, head: poseToi.head + (avecPoids ? 18 : 0) }, breathe(f)) };
  const exprToi = exprAt(f, [[0, ENNUI], [baille - 3, BAILLE], [baille + 26, LOURD], [eco, ENNUI], [reponds, { ...ENNUI, lid: 0.8 }], [tard, E.gene]]);
  const patron: Place = { x: 830, y: 1560, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.croise], [patronW, P.pointe], [reponds + 6, P.croise]]), breathe(f)) };
  const exprPatron = exprAt(f, [[0, E.neutre], [patronW, parle(f, E.neutre)], [reponds + 6, E.inquiet], [trois, E.choc], [tard + 4, E.ebahi]]);
  const tete = audessus(toi, 70);
  const chute = ressort(f - tonne + 6, 260, 14);
  const minutes = interpolate(f, [reponds + 2, tard], [0, 3], clamp);
  const kH = ressort(f - reponds, 220, 13) * (f < d - 4 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%">
        <Bureau blur={16} />
        <Assombrir a={0.15} />
        <Svg>
          <Chaise x={toi.x - 10} seat={SIEGE + 8} facing={1} />
          <Stickman {...patron} {...PATRON} expr={f >= patronW && f < patronW + 30 ? parle(f, E.neutre) : exprPatron} blink={blinkAt(f, 3)} />
          <Table x0={450} x1={760} top={1300} />
          <rect x={490} y={1270} width={110} height={30} rx={6} fill="#C9D2E6" />
          <rect x={630} y={1284} width={90} height={16} rx={6} fill="#EDE6D6" />
        </Svg>
        <AbsoluteFill style={{ filter: gris > 0 ? `grayscale(${gris}) brightness(${1 - 0.22 * gris})` : undefined }}>
          <Svg>
            <Stickman {...toi} {...TOI} expr={exprToi} blink={avecPoids ? 0 : blinkAt(f)} />
          </Svg>
        </AbsoluteFill>
        <Svg>
          <Pile x={tete.x} y={tete.y} n={n} w={160} eco={f >= eco} />
          {avecPoids && <PoidsTonne x={jointWorld(toi, "head").x} y={jointWorld(toi, "head").y - R * 1.05 * toi.scale - (1 - chute) * 500} k={Math.min(1, chute * 2)} />}
          {f >= baille && f < baille + 30 && [0, 1, 2].map((i) => {
            const t = (f - baille + i * 9) % 27;
            return <text key={i} x={tete.x + 120 + t * 3} y={tete.y + 60 - t * 4} fontFamily={FONT} fontWeight={900} fontSize={40 + i * 8} fill="#C9D2E6" opacity={interpolate(t, [0, 6, 20, 27], [0, 1, 1, 0])}>Z</text>;
          })}
          <Pastille x={tete.x} y={tete.y - 120} text="MODE ÉCO" color={JAUNE} k={ressort(f - eco, 240, 12)} fs={44} />
          {kH > 0.01 && (
            <g transform={`translate(300 585) scale(${kH})`}>
              <Horloge x={0} y={0} h={11 + 40 / 60 + minutes / 60} r={92} />
            </g>
          )}
        </Svg>
      </Camera>
      <Parole f={f - patronW} x={760} y={980} text="TON AVIS ?" />
      {f >= tard && <Parole f={f - tard} x={330} y={1010} text="… OUI." size={60} />}
      <Tampon f={f - trois} text="+3 MIN" color={ROUGE} x={760} y={600} angle={8} size={92} />
      <Sfx at={tonne - 2} name="impact" volume={0.45} />
      <Sfx at={eco} name="bip" volume={0.3} />
      <Sfx at={patronW} name="bip" volume={0.2} />
      <Sfx at={reponds + 2} name="rembobine" volume={0.22} />
      <Sfx at={trois} name="erreur" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s04d — ta mère t'appelle : 45 minutes ———

export const Maman: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const appelle = mot(p, "s04d", 3);
  const quarante = mot(p, "s04d", 4);
  const endors = mot(p, "s04d", 7);
  const n = energie(o + f);
  const oreille = f >= quarante - 2;
  const toi: Place = { x: 470, y: 2050, scale: 1.75, pose: withLean(poseAt(f, FPS, [[0, P.tel], [quarante - 2, P.telOreille]]), f >= endors ? 4 + breathe(f, 0.5) : breathe(f, 0.6)) };
  const posee = { ...toi, pose: { ...toi.pose, head: toi.pose.head + (f >= endors ? 20 * doux(f, endors, endors + 10) : 0) } };
  const tete = audessus(posee, 60);
  const tel = jointWorld(posee, "handFront");
  const vibre = !oreille && f % 4 < 2 ? 6 : 0;
  const secondes = interpolate(f, [quarante, mot(p, "s04d", 6) + 15], [0, 45 * 60], clamp) + Math.max(0, f - mot(p, "s04d", 6) - 15) * 4;
  const chrono = `${String(Math.floor(secondes / 60)).padStart(2, "0")}:${String(Math.floor(secondes % 60)).padStart(2, "0")}`;
  const blabla = ["BLA BLA BLA", "ET TA COUSINE…", "TU MANGES BIEN ?", "BLA BLA", "ET LE VOISIN…"];
  const pos = [[760, 860], [700, 1010], [780, 720], [640, 900], [740, 1080]];
  const expr = exprAt(f, [[0, ECRAN], [appelle - 4, E.joie], [quarante, ENNUI], [quarante + 20, FATIGUE], [endors, KO]]);
  const exprF = f >= quarante + 20 && f < endors ? { ...FATIGUE, mouth: "trait" as const } : expr;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="45% 50%">
        <Bureau blur={24} />
        <Assombrir a={0.2} />
        <Svg>
          <g transform={`translate(${vibre} 0)`}>
            <Stickman {...posee} {...TOI} expr={exprF} blink={f >= endors ? 0 : blinkAt(f)} held={<Telephone s={1.2} ecran={oreille ? "#7FB8E8" : VERT} lueur={0.3} />} />
          </g>
          <Pile x={tete.x - 190} y={tete.y + 30} n={n} w={180} clign={clignote(f, n)} />
          {oreille && Array.from({ length: 8 }, (_, i) => quarante + i * 15).map((t, i) => <Gain key={i} f={f - t} x={tete.x - 190} y={tete.y - 50} size={46} />)}
          {oreille && blabla.map((b, i) => {
            const t0 = quarante + 4 + i * 11;
            const k = ressort(f - t0, 240, 13);
            return k > 0.01 ? (
              <g key={i} transform={`translate(${pos[i][0]} ${pos[i][1] - Math.max(0, f - t0) * 1.2}) scale(${k * 0.9})`} opacity={interpolate(f - t0, [0, 40, 60], [1, 1, 0], clamp)}>
                <rect x={-b.length * 15 - 30} y={-42} width={b.length * 30 + 60} height={84} rx={42} fill="#F2ECDF" />
                <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#5A2A4A">{b}</text>
              </g>
            ) : null;
          })}
          {f >= endors && [0, 1, 2].map((i) => {
            const t = (f - endors + i * 12) % 36;
            return <text key={i} x={tete.x - 330 - t * 3} y={tete.y + 200 - t * 5} fontFamily={FONT} fontWeight={900} fontSize={46 + i * 10} fill="#C9D2E6" opacity={interpolate(t, [0, 8, 28, 36], [0, 1, 1, 0])}>Z</text>;
          })}
        </Svg>
      </Camera>
      {!oreille && (
        <div style={{
          position: "absolute", left: 60, top: 470, width: W - 120, height: 150, borderRadius: 36, background: "rgba(242,236,223,0.96)",
          transform: `translateY(${(1 - ressort(f - 2, 180, 15)) * -260}px) translateX(${vibre}px)`, display: "flex", alignItems: "center", gap: 28, padding: "0 36px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.45)", fontFamily: FONT, boxSizing: "border-box",
        }}>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: VERT, color: "white", fontWeight: 900, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>✆</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 34, color: "#5C6478" }}>appel entrant</div>
            <div style={{ fontWeight: 900, fontSize: 58, color: "#1F2A44" }}>MAMAN ♥</div>
          </div>
        </div>
      )}
      {oreille && (
        <Svg>
          <Ecran x={300} y={600} text={chrono} color={secondes >= 2700 ? ROUGE : VERT} s={0.85} label="EN APPEL" />
        </Svg>
      )}
      {!oreille && [4, 16, 28].map((t) => <Sfx key={t} at={t} name="bip" volume={0.28} />)}
      <Sfx at={mot(p, "s04d", 6)} name="erreur" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s05 — tu rampes jusqu'à la prise ; ton collègue te prête son chargeur ———

const Prise: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={150} fill={JAUNE} opacity={0.16 + 0.08 * Math.sin(f / 4)} style={{ filter: "blur(30px)" }} />
    <rect x={-70} y={-70} width={140} height={140} rx={24} fill="#EDE6D6" stroke="#9A9488" strokeWidth={6} />
    <circle r={44} fill="#D9D2C4" />
    <circle cx={-16} cy={0} r={8} fill="#2A2630" />
    <circle cx={16} cy={0} r={8} fill="#2A2630" />
  </g>
);

const Chargeur: React.FC = () => (
  <g transform="rotate(-10)">
    <path d="M 0 0 C 30 80 -60 110 -20 170" stroke="#F4F4F8" strokeWidth={9} fill="none" strokeLinecap="round" />
    <rect x={-30} y={-60} width={60} height={70} rx={10} fill="#F4F4F8" stroke="#B4AC9C" strokeWidth={4} />
    <rect x={-14} y={-80} width={8} height={22} fill="#B4AC9C" />
    <rect x={6} y={-80} width={8} height={22} fill="#B4AC9C" />
  </g>
);

export const PrisePlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const rampes = mot(p, "s05", 1);
  const priseW = mot(p, "s05", 5);
  const collegue = mot(p, "s05", 8);
  const chargeur = mot(p, "s05", 13);
  const n = energie(o + f);
  const fin = collegue - 4;
  const u = doux(f, 0, fin);
  const rampe = f < fin;
  const pose = rampe ? mixPose(P.rampe1, P.rampe2, (Math.sin(f / 4) + 1) / 2) : P.rampe1;
  const toi: Place = { x: 215 + u * 255, y: 1560, scale: 1.0, pose };
  const tete = audessus(toi, 60);
  const col: Place = { x: 975, y: 1560, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [collegue, P.tend]]), breathe(f)) };
  const kCol = lin(f, collegue - 10, collegue);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 70%">
        <Bureau blur={16} />
        <Assombrir a={0.2} />
        <Svg>
          <Prise x={800} y={1220} f={f} />
          {kCol > 0 && (
            <g opacity={kCol}>
              <Stickman {...col} {...COLLEGUE} expr={f >= chargeur ? E.joie : E.inquiet} blink={blinkAt(f, 2)} held={f >= collegue ? <Chargeur /> : undefined} />
            </g>
          )}
          <Stickman {...toi} {...TOI} expr={f >= collegue + 4 ? E.ebahi : E.panique} blink={0} />
          <Pile x={tete.x + 30} y={tete.y - 30} n={n} w={150} clign={clignote(f, n)} />
        </Svg>
      </Camera>
      <VoileCritique f={f} a={0.3} />
      <Tampon f={f - priseW} text="LA SEULE PRISE" color={JAUNE} x={620} y={640} angle={-6} size={76} />
      <Sfx at={rampes} name="whoosh" volume={0.25} />
      <Sfx at={priseW} name="ding" volume={0.3} />
      <Sfx at={chargeur} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s05b — mauvais câble ———

export const CablePlan: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const mauvais = mot(p, "s05b", 0);
  const choc = mauvais + 8;
  const avance = f < choc ? interpolate(f, [0, choc], [480, 0], { ...clamp, easing: Easing.in(Easing.quad) }) : Math.max(0, 70 * Math.sin((f - choc) / 3) * Math.exp(-(f - choc) / 10));
  const toi: Place = { x: 540, y: 1960, scale: 1.6, pose: withLean({ ...P.debout, head: -6, armBack: [10, 30], armFront: [20, 40] }, Math.sin(f / 2) * 1.5) };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {/* le téléphone en paysage, port sur la tranche droite */}
        <rect x={50} y={480} width={560} height={320} rx={60} fill="#1A1D28" stroke="#9BA3B5" strokeWidth={10} />
        <rect x={84} y={512} width={470} height={256} rx={30} fill="#3A1A22" />
        <Pile x={316} y={640} n={2} w={240} clign={clignote(f, 2)} />
        <rect x={600} y={612} width={18} height={56} rx={8} fill="#08080C" />
        {/* la prise du câble : bien trop grosse pour le port */}
        <g transform={`translate(${622 + avance} 640)`}>
          <rect x={0} y={-56} width={56} height={112} rx={10} fill="#C9CED8" stroke="#8A92A4" strokeWidth={4} />
          <rect x={56} y={-50} width={170} height={100} rx={20} fill="#F4F4F8" />
          <rect x={226} y={-12} width={400} height={24} fill="#F4F4F8" />
        </g>
        {f >= choc && (
          <g transform={`translate(612 640) scale(${ressort(f - choc, 300, 12)})`}>
            <circle r={90} fill={ROUGE} opacity={0.25} style={{ filter: "blur(20px)" }} />
            <path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke={ROUGE} strokeWidth={30} strokeLinecap="round" />
          </g>
        )}
        <Stickman {...toi} {...TOI} expr={f >= choc ? E.sanglots : E.ebahi} blink={0} />
      </Svg>
      <Tampon f={f - choc} text="MAUVAIS CÂBLE" color={ROUGE} x={540} y={900} angle={-5} size={88} />
      <Sfx at={choc} name="erreur" volume={0.45} />
      <Sfx at={choc} name="claque" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s06 — dans le métro, tes jambes lâchent ———

export const MetroPlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const lachent = mot(p, "s06", 4);
  const glisse = mot(p, "s06", 6);
  const wagon = mot(p, "s06", 13);
  const n = energie(o + f);
  const debout = withLean(f < lachent ? P.barre : mixPose(P.barre, P.lachent, doux(f, lachent, lachent + 8)), f < glisse ? Math.sin(f / 3) * 3 : 0);
  const pose = f < glisse ? debout : mixPose(P.lachent, P.sol, doux(f, glisse, glisse + 34));
  const toiP = placeToi(pose);
  const expr = exprAt(f, [[0, FATIGUE], [lachent, E.panique], [glisse + 34, FATIGUE], [wagon, E.gene]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 62%" shake={f >= lachent && f < lachent + 10 ? 8 : 0}>
        <Metro defile={(o + f) * 18} />
        <Svg>
          <Passagers f={f} poseG={f >= wagon ? P.filme : P.debout} exprG={f >= wagon ? E.ebahi : E.neutre} telG={f >= wagon}
            inconnu={{ pose: f >= wagon ? P.filme : P.debout, expr: f >= wagon ? E.ebahi : E.neutre, held: f >= wagon ? <Telephone s={1.1} ecran="#FFFFFF" lueur={0.3} /> : undefined }} />
          <BarreVerticale />
          <Stickman {...toiP} {...TOI} expr={expr} blink={0} held={<Telephone s={1.1} ecran={ROUGE} lueur={0.25} />} />
          <PileTete f={f} place={toiP} n={n} />
          {f >= wagon && [0, 1].map((i) => (
            <circle key={i} cx={i ? 790 : 190} cy={i ? 1020 : 1080} r={10} fill={ROUGE} opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
          ))}
        </Svg>
      </Camera>
      <VoileCritique f={f} a={0.45} />
      <Sfx at={lachent} name="impact" volume={0.35} />
      <Sfx at={glisse} name="whoosh" volume={0.35} />
      <Sfx at={wagon} name="bip" volume={0.22} />
    </AbsoluteFill>
  );
};

// ——— s07, s07b — un inconnu, une batterie externe, le bon câble : ton héros ———

export const Heros: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const agen = mot(p, "s07", 4);
  const sort = mot(p, "s07", 6);
  const avec = mot(p, "s07", 10);
  const bon = mot(p, "s07", 12);
  const applaudit = mot(p, "s07", 14);
  const deux = mot(p, "s07b", 0);
  const rouvres = mot(p, "s07b", 4);
  const dix = mot(p, "s07b", 7);
  const ami = mot(p, "s07b", 15);
  const n = energie(o + f);
  const toiP: Place = { x: 330, y: SOL, scale: 1.25, pose: withLean(poseAt(f, FPS, [[0, P.sol], [rouvres, P.solEveil], [ami - 6, { ...P.solEveil, armBack: [-6, 14], armFront: [70, 40] }]]), breathe(f, 0.5)) };
  const inc: Place = { x: 800, y: SOL, scale: 1.15, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [agen - 4, P.genou]]), breathe(f, 0.6)) };
  const main = jointWorld(inc, "handFront");
  const telToi = jointWorld(toiP, "handFront");
  const branche = f >= avec + 4;
  const exprToi = exprAt(f, [[0, KO], [sort + 4, { ...KO, lid: 0.7, mouth: "ovale" as const }], [deux, KO], [rouvres, E.ebahi], [dix, E.joie], [ami - 6, { ...E.fier, mouth: "ovale" as const }]]);
  const exprInc = exprAt(f, [[0, E.inquiet], [sort, E.joie], [bon, E.fier], [ami, E.gene]]);
  const kHeros = ressort(f - bon, 240, 12);
  const clap = f >= applaudit;
  const clapPose = Math.floor(f / 4) % 2 ? P.applaudit1 : P.applaudit2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 62%">
        <Metro defile={(o + f) * 18} blur={14} />
        <Svg>
          <Rayons x={inc.x} y={jointWorld(inc, "head").y} f={f} k={kHeros} />
          <Stickman x={965} y={SOL - 40} scale={0.78} facing={-1} pose={clap ? clapPose : P.debout} outfit="gilet" rims={RIM_FROID} expr={clap ? E.joie : E.ebahi} blink={0} opacity={0.9}
            cheveux={{ couleur: "#3A2A24", style: "carre" }} />
          <Stickman {...inc} {...INCONNU} expr={exprInc} blink={blinkAt(f, 3)} held={f >= sort ? <Powerbank k={ressort(f - sort, 260, 12)} /> : undefined} />
          {branche && <Cable a={{ x: main.x, y: main.y + 10 }} b={{ x: telToi.x + 10, y: telToi.y + 10 }} f={f} courant sag={120} />}
          <Stickman {...toiP} {...TOI} expr={exprToi} blink={0} held={<Telephone s={1.15} ecran={branche ? VERT : ROUGE} lueur={0.3} />} />
          <PileTete f={f} place={toiP} n={n} w={150} />
          {f >= deux && <Gain f={f - deux} x={audessus(toiP, 70).x + 140} y={audessus(toiP, 70).y} text="+1 %" color={VERT} />}
          {f >= dix && <Gain f={f - dix} x={audessus(toiP, 70).x + 140} y={audessus(toiP, 70).y} text="+8 %" color={VERT} />}
          <Pastille {...audessus(inc, 80)} text="HÉROS" color={JAUNE} k={kHeros} fs={54} />
        </Svg>
      </Camera>
      {!branche && <VoileCritique f={f} a={0.35} />}
      <Parole f={f - ami + 4} x={420} y={830} text="MEILLEUR AMI ?" size={56} />
      <Sfx at={sort} name="whoosh" volume={0.3} />
      <Sfx at={avec + 4} name="ding" volume={0.4} />
      <Sfx at={bon} name="impact" volume={0.35} />
      {clap && Array.from({ length: 8 }, (_, i) => applaudit + i * 4).filter((t) => t < deux - 4).map((t) => <Sfx key={t} at={t} name="claque" volume={0.18} />)}
      <Sfx at={deux} name="bip" volume={0.3} />
      <Sfx at={dix} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};
