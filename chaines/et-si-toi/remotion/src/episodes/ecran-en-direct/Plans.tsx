import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Cuisine } from "../../decor/Cuisine";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const mot = (p: PlanProps, id: string, i: number) => {
  const l = p.m[id];
  if (l && l.length) return l[Math.min(i, l.length - 1)];
  return p.s[id] ?? 0;
};

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const BLEU_MSG = "#2F7BF6";
const GRIS_MSG = "#E6E8EF";
const R = BONES.headR;
const SOL = 1600;
const ASSISE = SOL - 140;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const RIM_TELE: Rim[] = [{ dx: -10, dy: -10, color: "#8FC4F5" }];

// ——— Accessoires de tête (repère de la tête, visage vers +x) ———

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const Moustache: React.FC = () => (
  <path d={`M ${R * 0.0} ${R * 0.38} Q ${R * 0.3} ${R * 0.22} ${R * 0.62} ${R * 0.36} Q ${R * 0.34} ${R * 0.44} ${R * 0.0} ${R * 0.38} Z`} fill="#4A3428" />
);
const Calvitie: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.1} A ${R} ${R} 0 0 1 ${-R * 0.2} ${-R * 0.98} Q ${-R * 0.5} ${-R * 0.6} ${-R * 0.98} ${-R * 0.1} Z`} fill="#4A3428" />
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const PAPA: Look = { outfit: "chemise", rims: RIM_FROID, tete: <><Calvitie /><Moustache /><Lunettes /></> };
const PAPA_COSTUME: Look = { ...PAPA, outfit: "costume" };
const MAMAN: Look = { outfit: "pull", rims: RIM_FROID, cheveux: { couleur: "#6A3A26", style: "carre" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; rims?: Rim[]; shadow?: boolean }> = ({
  p, look, expr, blink = 0, held, rims, shadow,
}) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    cheveux={look.cheveux} held={held} tete={look.tete} shadow={shadow} />
);
const assis = (x: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: ASSISE - 10 + H0 * scale, scale, facing, pose });
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};

// Retournement progressif d'un personnage (k : 0 = facing, 1 = -facing), en écrasant sa largeur.
const Tourne: React.FC<{ x: number; k: number; children: React.ReactNode }> = ({ x, k, children }) => {
  const sx = Math.cos(Math.min(1, Math.max(0, k)) * Math.PI);
  const s = Math.abs(sx) < 0.08 ? 0.08 * Math.sign(sx || 1) : sx;
  return <g transform={`translate(${x} 0) scale(${s} 1) translate(${-x} 0)`}>{children}</g>;
};

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  assis: POSES.assis,
  assisTv: { ...POSES.assis, lean: -6, head: -8 },
  assisPouce: { ...POSES.assis, lean: -4, head: -6, armFront: [110, 70] },
  assisClap1: { ...POSES.assis, lean: 0, head: -6, armBack: [70, 60], armFront: [74, 70] },
  assisClap2: { ...POSES.assis, lean: 0, head: -6, armBack: [60, 30], armFront: [90, 30] },
  assisPointe: { ...POSES.assis, lean: -6, head: -4, armFront: [96, -4] },
  assisRage: { ...POSES.assis, lean: 8, head: 4, armBack: [30, 100], armFront: [40, 110] },
  assisPanique: { ...POSES.assis, lean: -14, head: -8, armBack: [-30, 130], armFront: [40, 130] },
  tel: { ...POSES.debout, head: 14, armBack: [-14, 8], armFront: [36, 98] },
  telPanique: { ...POSES.debout, lean: -6, head: 6, armBack: [-40, 120], armFront: [36, 104] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  pleure: { ...POSES.debout, lean: 12, head: 16, armBack: [40, 150], armFront: [46, 150] },
  tend: { ...POSES.debout, lean: 4, head: 4, armBack: [-14, 8], armFront: [80, 6] },
  telecommande: { ...POSES.debout, lean: 2, head: 4, armBack: [-14, 8], armFront: [70, 40] },
  vise: { ...POSES.debout, lean: 6, head: 2, armBack: [-14, 8], armFront: [92, 0] },
  boule: { ...POSES.debout, lean: 4, head: 4, armBack: [-14, 8], armFront: [20, 90] },
  rire: { ...POSES.debout, lean: 12, head: 10, armBack: [20, 100], armFront: [30, 100] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  mainsHanches: { ...POSES.debout, lean: -2, head: -4, armBack: [30, -110], armFront: [30, -110] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const TAPE: Expression = { eyes: "demi", lid: 0.3, eyeTilt: 0, browY: 0, browTilt: 6, mouth: "coin", look: { x: 0.6, y: 0.5 } };
const REGARDE_TV: Expression = { eyes: "demi", lid: 0.25, eyeTilt: 0, browY: 0, browTilt: 0, mouth: "trait", look: { x: 0.5, y: -0.4 } };
const FROID: Expression = { eyes: "demi", lid: 0.5, eyeTilt: 14, browY: 0.06, browTilt: 22, mouth: "trait" };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "cri", fx: { joues: true } };
const AMOUREUX: Expression = { eyes: "arc", browY: -0.04, browTilt: -10, mouth: "sourire", look: { x: 0.6, y: 0.5 }, fx: { joues: true } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Habillages ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.2;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={10}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};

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

const Coeur: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#E8455E" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 18 C -30 -6 -26 -30 -8 -30 C 0 -30 0 -22 0 -18 C 0 -22 0 -30 8 -30 C 26 -30 30 -6 0 18 Z" fill={color} />
);

// Téléphone tenu en main (repère de la main).
const Tel: React.FC<{ s?: number; lueur?: number }> = ({ s = 1, lueur = 0.22 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={90} ry={80} fill="#8FC4F5" opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#8FC4F5" opacity={0.9} />
    <rect x={-12} y={-62} width={24} height={10} rx={3} fill="#FFFFFF" opacity={0.6} />
  </g>
);
const Telec: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`rotate(-20) scale(${s})`}>
    <rect x={-16} y={-92} width={32} height={100} rx={12} fill="#2A2E3A" stroke="#6A7184" strokeWidth={3} />
    <circle cx={0} cy={-76} r={6} fill={ROUGE} />
    {[0, 1, 2].map((i) => <rect key={i} x={-9} y={-60 + i * 16} width={18} height={9} rx={3} fill="#8A90A2" />)}
  </g>
);
const Boule: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#3B6FD8" }) => (
  <g transform={`scale(${s})`}>
    <circle cx={8} cy={-6} r={34} fill={c} />
    <circle cx={-2} cy={-20} r={5} fill={NOIR} />
    <circle cx={12} cy={-22} r={5} fill={NOIR} />
    <circle cx={4} cy={-8} r={5} fill={NOIR} />
  </g>
);

// ——— La télé du salon ———

const TV = { x: 540, y: 720, w: 880, h: 495 };

// Badge « ● EN DIRECT » (repère de l'écran).
const BadgeDirect: React.FC<{ f: number; x?: number; y?: number; s?: number; texte?: string }> = ({ f, x = 24, y = 22, s = 1, texte = "EN DIRECT" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={texte.length * 26 + 78} height={56} rx={12} fill={ROUGE} />
    <circle cx={30} cy={28} r={11} fill="#FFFFFF" opacity={Math.floor(f / 12) % 2 ? 0.35 : 1} />
    <text x={52} y={41} fontFamily={FONT} fontWeight={900} fontSize={36} fill="#FFFFFF" letterSpacing={2}>{texte}</text>
  </g>
);

// Neige d'écran (déterministe par frame).
const Neige: React.FC<{ w: number; h: number; f: number; a?: number }> = ({ w, h, f, a = 1 }) => (
  <g opacity={a}>
    <rect width={w} height={h} fill="#5A5E68" />
    {Array.from({ length: 140 }, (_, i) => (
      <rect key={i} x={random(`nx${f}-${i}`) * w} y={random(`ny${f}-${i}`) * h} width={20 + random(`nw${f}-${i}`) * 60} height={6}
        fill={random(`nc${f}-${i}`) > 0.5 ? "#E8EAF0" : "#202228"} />
    ))}
  </g>
);

// Télé murale ; le contenu est dessiné dans le repère de l'écran (0..w, 0..h).
const Tele: React.FC<{ id: string; x?: number; y?: number; w?: number; h?: number; f: number; children: React.ReactNode; badge?: string | null; lueur?: number }> = ({
  id, x = TV.x, y = TV.y, w = TV.w, h = TV.h, f, children, badge = "EN DIRECT", lueur = 1,
}) => (
  <g>
    <ellipse cx={x} cy={y} rx={w * 0.75} ry={h * 0.8} fill="#6FB4F5" opacity={0.16 * lueur} style={{ filter: "blur(40px)" }} />
    <rect x={x - w / 2 - 22} y={y - h / 2 - 22} width={w + 44} height={h + 44} rx={20} fill="#0E0F14" stroke="#3A3E4C" strokeWidth={4} />
    <clipPath id={`ecran-${id}`}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} /></clipPath>
    <g clipPath={`url(#ecran-${id})`}>
      <g transform={`translate(${x - w / 2} ${y - h / 2})`}>
        <rect width={w} height={h} fill="#F6F7FB" />
        {children}
        {badge && <BadgeDirect f={f} x={w - (badge.length * 26 + 78) - 20} y={18} texte={badge} />}
      </g>
    </g>
    <rect x={x - 60} y={y + h / 2 + 22} width={120} height={14} rx={4} fill="#0E0F14" />
  </g>
);

// ——— Contenus d'écran ———

type Msg = { texte: string; moi: boolean; t: number; barre?: number };
// Conversation (repère de l'écran). saisie = texte en cours de frappe dans la barre du bas.
const Chat: React.FC<{ w: number; h: number; nom: string; f: number; msgs: Msg[]; saisie?: string; fs?: number; heure?: string; couleurNom?: string }> = ({
  w, h, nom, f, msgs, saisie, fs = 44, heure, couleurNom = NOIR,
}) => {
  const vis = msgs.filter((m) => f >= m.t);
  const lh = fs * 1.9;
  const bas = h - 96;
  return (
    <g>
      <rect width={w} height={92} fill="#FFFFFF" />
      <rect y={92} width={w} height={2} fill="#D8DBE4" />
      <circle cx={70} cy={46} r={28} fill="#C7CCDA" />
      <text x={70} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">{nom[0]}</text>
      <text x={116} y={60} fontFamily={FONT} fontWeight={900} fontSize={40} fill={couleurNom}>{nom}</text>
      {heure && <text x={w / 2 + 40} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#8A90A2">{heure}</text>}
      {vis.map((m, i) => {
        const rang = vis.length - 1 - i;
        const k = ressort(f - m.t, 320, 14);
        const tw = Math.min(w - 160, m.texte.length * fs * 0.52 + 60);
        const y = bas - 20 - rang * (lh + 16) - lh;
        const x = m.moi ? w - 40 - tw : 40;
        return (
          <g key={i} transform={`translate(${x + (m.moi ? tw : 0)} ${y + lh}) scale(${0.6 + 0.4 * k}) translate(${-(x + (m.moi ? tw : 0))} ${-(y + lh)})`} opacity={Math.min(1, k * 2)}>
            <rect x={x} y={y} width={tw} height={lh} rx={lh / 2} fill={m.moi ? BLEU_MSG : GRIS_MSG} />
            <text x={x + 30} y={y + lh / 2 + fs * 0.36} fontFamily={FONT} fontWeight={800} fontSize={fs} fill={m.moi ? "#FFFFFF" : NOIR}>{m.texte}</text>
            {m.barre !== undefined && m.barre > 0 && (
              <rect x={x + 20} y={y + lh / 2 - 3} width={(tw - 40) * m.barre} height={6} fill="#FFFFFF" />
            )}
          </g>
        );
      })}
      <rect y={h - 92} width={w} height={92} fill="#FFFFFF" />
      <rect x={30} y={h - 76} width={w - 160} height={60} rx={30} fill="#EEF0F5" />
      {saisie !== undefined && (
        <text x={60} y={h - 33} fontFamily={FONT} fontWeight={800} fontSize={36} fill={NOIR}>
          {saisie}
          <tspan fill={BLEU_MSG} opacity={Math.floor(f / 8) % 2 ? 0 : 1}>|</tspan>
        </text>
      )}
      <circle cx={w - 70} cy={h - 46} r={30} fill={BLEU_MSG} />
      <path d={`M ${w - 82} ${h - 58} L ${w - 54} ${h - 46} L ${w - 82} ${h - 34} Z`} fill="#FFFFFF" />
    </g>
  );
};

// Texte tapé lettre à lettre entre a et b.
const tape = (texte: string, f: number, a: number, b: number) => texte.slice(0, Math.round(lin(f, a, b, 0, texte.length)));

const Loupe: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#7A8092" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round">
    <circle cx={-6} cy={-6} r={16} />
    <path d="M 6 6 L 20 20" />
  </g>
);

const Recherche: React.FC<{ w: number; h: number; f: number; texte: string; sugg: number }> = ({ w, h, f, texte, sugg }) => {
  const S = ["comment cacher un 4 en maths à ses parents", "comment imiter la signature de son père", "bulletin perdu c'est grave ?"];
  return (
    <g>
      <rect width={w} height={h} fill="#FFFFFF" />
      <text x={w / 2} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#3A6FE0">Cherche</text>
      <rect x={60} y={150} width={w - 120} height={84} rx={42} fill="#FFFFFF" stroke="#C9CEDA" strokeWidth={4} />
      <Loupe x={112} y={194} />
      <text x={150} y={206} fontFamily={FONT} fontWeight={800} fontSize={36} fill={NOIR}>
        {texte}
        <tspan fill={BLEU_MSG} opacity={Math.floor(f / 8) % 2 ? 0 : 1}>|</tspan>
      </text>
      {S.map((s2, i) => {
        const k = ressort(sugg - i * 5, 300, 14);
        if (k <= 0.01) return null;
        return (
          <g key={i} opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - k) * 20})`}>
            <Loupe x={112} y={290 + i * 66} s={0.7} c="#A4A8B6" />
            <text x={150} y={302 + i * 66} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#4A4E5C">{s2}</text>
          </g>
        );
      })}
    </g>
  );
};

// Plan de quartier avec épingles (repère de l'écran).
const Carte: React.FC<{ w: number; h: number; f: number; pins: { x: number; y: number; t: number; label: string; c: string }[]; lieu?: string; kLieu?: number }> = ({ w, h, f, pins, lieu, kLieu = 1 }) => (
  <g>
    <rect width={w} height={h} fill="#E9EEE3" />
    <rect x={560} y={260} width={200} height={140} fill="#CFE3C4" />
    {[120, 300, 470].map((y, i) => <rect key={`h${i}`} x={0} y={y} width={w} height={34} fill="#FFFFFF" />)}
    {[150, 420, 700].map((x, i) => <rect key={`v${i}`} x={x} y={0} width={34} height={h} fill="#FFFFFF" />)}
    <path d={`M 0 ${h - 40} Q ${w / 2} ${h - 140} ${w} ${h - 60}`} stroke="#F5D06A" strokeWidth={26} fill="none" />
    {lieu && (
      <g opacity={kLieu}>
        <rect x={230} y={250} width={250} height={120} rx={10} fill="#D9C7F0" />
        <text x={355} y={350} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#5A3A8A">{lieu}</text>
      </g>
    )}
    {pins.map((p, i) => {
      const k = ressort(f - p.t, 280, 10);
      if (k <= 0.01) return null;
      const yy = p.y - (1 - k) * 160;
      return (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y + 6} rx={26 * k} ry={8 * k} fill="#000" opacity={0.25} />
          <path transform={`translate(${p.x} ${yy})`} d="M 0 0 C -30 -40 -40 -60 -40 -80 A 40 40 0 0 1 40 -80 C 40 -60 30 -40 0 0 Z" fill={p.c} stroke="#FFFFFF" strokeWidth={5} />
          <circle cx={p.x} cy={yy - 80} r={14} fill="#FFFFFF" />
          <g transform={`translate(${p.x} ${yy - 150}) scale(${k})`}>
            <rect x={-p.label.length * 13 - 22} y={-30} width={p.label.length * 26 + 44} height={52} rx={14} fill={NOIR} />
            <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={p.c}>{p.label}</text>
          </g>
        </g>
      );
    })}
  </g>
);

// ——— Canapé (vu de face, cadré bas) ———

const Canape: React.FC<{ x0?: number; x1?: number; avant?: boolean }> = ({ x0 = 130, x1 = 700, avant }) =>
  avant ? (
    <g>
      <rect x={x0 - 30} y={ASSISE - 6} width={x1 - x0 + 60} height={110} rx={26} fill="#4E4670" />
      <rect x={x0 - 60} y={ASSISE - 120} width={90} height={240} rx={30} fill="#5A5180" />
      <rect x={x1 - 30} y={ASSISE - 120} width={90} height={240} rx={30} fill="#5A5180" />
      <rect x={x0} y={ASSISE + 100} width={18} height={SOL - ASSISE - 100} fill="#2A2232" />
      <rect x={x1 - 18} y={ASSISE + 100} width={18} height={SOL - ASSISE - 100} fill="#2A2232" />
    </g>
  ) : (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={SOL + 6} rx={(x1 - x0) / 2 + 80} ry={26} fill="#000" opacity={0.35} />
      <rect x={x0 - 20} y={ASSISE - 300} width={x1 - x0 + 40} height={320} rx={40} fill="#3E3760" />
      <rect x={x0 + 20} y={ASSISE - 270} width={(x1 - x0) / 2 - 30} height={250} rx={30} fill="#463F6A" />
      <rect x={(x0 + x1) / 2 + 10} y={ASSISE - 270} width={(x1 - x0) / 2 - 30} height={250} rx={30} fill="#463F6A" />
    </g>
  );

// Positions du salon (ouverture, recherche, crush, fin).
const X_MAMAN = 270;
const X_PAPA = 520;
const X_TOI = 880;
const SC_P = 0.82;

// ——— s01 — ouverture : ton message sur la télé du salon ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const msgA = mot(p, "s01b", 3);
  const relous = mot(p, "s01b", 6);
  const envoi = msgA;
  const tourne = relous;
  const texte = "Mes parents sont relous";
  const saisie = f < envoi ? tape(texte, f, -24, envoi - 3) : "";
  const msgs: Msg[] = [
    { texte: "t'es où ?", moi: false, t: -100 },
    { texte: "chez moi, devant la télé", moi: true, t: -100 },
    { texte: texte, moi: true, t: envoi },
  ];
  const kT = lin(f, tourne, tourne + 8);
  const zoom = interpolate(f, [0, msgA - 4, msgA + 14], [1.2, 1.2, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const poseToi = withLean(poseAt(f, FPS, [[0, P.tel], [tourne + 4, P.telPanique]], 220), breathe(f));
  const exprToi = exprAt(f, [[0, TAPE], [tourne + 4, E.panique]]);
  const exprP = exprAt(f, [[0, REGARDE_TV], [tourne + 6, FROID]]);
  const exprM = exprAt(f, [[0, REGARDE_TV], [tourne + 6, { ...E.choc, look: { x: 0.4, y: 0 } }]]);
  const papa = assis(X_PAPA, SC_P, -1, withLean(P.assisTv, breathe(f + 5, 0.6)));
  const maman = assis(X_MAMAN, SC_P, -1, withLean(P.assisTv, breathe(f + 11, 0.6)));
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 26%" shake={f >= tourne && f < tourne + 8 ? 10 : 0}>
        <Svg>
          <Tele id="ouv" f={f}>
            <Chat w={TV.w} h={TV.h} nom="Léo" f={f} msgs={msgs} saisie={saisie} fs={40} />
          </Tele>
          <Canape />
          <Tourne x={X_MAMAN} k={kT}><Perso p={maman} look={MAMAN} expr={exprM} blink={blinkAt(f, 1)} rims={RIM_TELE} shadow={false} /></Tourne>
          <Tourne x={X_PAPA} k={lin(f, tourne + 3, tourne + 11)}><Perso p={papa} look={PAPA} expr={exprP} blink={blinkAt(f, 2)} rims={RIM_TELE} shadow={false} /></Tourne>
          <Canape avant />
          <Perso p={{ x: X_TOI, y: SOL, scale: 0.95, facing: -1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Tel s={1.1} />} />
          <Pop f={f - tourne - 4} x={X_PAPA - 20} y={1040} text="!!" color={ROUGE} size={90} dur={30} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle ———

const Fleche: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string }> = ({ x1, y1, x2, y2, k, color = JAUNE }) => {
  if (k <= 0.01) return null;
  const xe = x1 + (x2 - x1) * k;
  const ye = y1 + (y2 - y1) * k;
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={color} strokeWidth={16} strokeLinecap="round" strokeDasharray="2 34" />
      <path transform={`translate(${xe} ${ye}) rotate(${a})`} d="M 0 0 L -40 -26 L -40 26 Z" fill={color} />
    </g>
  );
};

// Grand téléphone (infographie) ; contenu dans le repère de l'écran (w × h).
const GrandTel: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; k?: number; children: React.ReactNode; id: string }> = ({ x, y, w, h, rot = 0, k = 1, children, id }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-w / 2 - 22 + 12} y={-h / 2 - 40 + 18} width={w + 44} height={h + 80} rx={56} fill="#000" opacity={0.35} />
      <rect x={-w / 2 - 22} y={-h / 2 - 40} width={w + 44} height={h + 80} rx={56} fill="#1E2230" stroke="#9BA3B5" strokeWidth={6} />
      <clipPath id={`gt-${id}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} /></clipPath>
      <g clipPath={`url(#gt-${id})`}><g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g></g>
      <rect x={-50} y={-h / 2 - 26} width={100} height={12} rx={6} fill="#0E0F14" />
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const telephone = mot(p, "s02", 9);
  const tele = mot(p, "s02", 13);
  const lab = [mot(p, "s02b", 0), mot(p, "s02b", 1), mot(p, "s02b", 2)];
  const impossible = mot(p, "s02b", 3);
  const kTel = ressort(f - 2, 220, 12);
  const kTv = ressort(f - telephone, 220, 12);
  const kF = lin(f, telephone + 4, tele + 4);
  const place: Place = { x: 860, y: 1820, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [tele, P.surpris], [impossible, P.telPanique]]), breathe(f)) };
  const expr = exprAt(f, [[0, E.inquiet], [tele + 2, E.choc], [impossible + 4, E.panique]]);
  const LABELS: [string, string][] = [["MESSAGES", "#7FE3F0"], ["RECHERCHES", JAUNE], ["PHOTOS", "#F08AB0"]];
  const ecran = (
    <g>
      <rect width={1000} height={1000} fill="#F6F7FB" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i % 2 ? 140 : 30} y={60 + i * 90} width={180} height={64} rx={32} fill={i % 2 ? BLEU_MSG : GRIS_MSG} />
      ))}
    </g>
  );
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <GrandTel id="regle" x={250} y={1180} w={250} h={460} rot={-8} k={kTel}>
            {ecran}
          </GrandTel>
          <Fleche x1={340} y1={1020} x2={560} y2={870} k={kF} />
          {kTv > 0.01 && (
            <g transform={`translate(700 700) scale(${kTv}) translate(-700 -700)`}>
              <Tele id="regle" x={700} y={700} w={560} h={315} f={f}>
                <g transform="scale(1.4)">{ecran}</g>
              </Tele>
            </g>
          )}
          {LABELS.map(([t, c], i) => {
            const k = ressort(f - lab[i], 300, 12);
            if (k <= 0.01) return null;
            return <Pastille key={t} x={560} y={1000 + i * 108} text={t} color={c} k={k} fs={44} />;
          })}
          {/* bouton d'alimentation cadenassé */}
          {f >= impossible - 2 && (
            <g transform={`translate(930 900) scale(${ressort(f - impossible + 2, 280, 12)})`}>
              <circle r={52} fill="#2A2E3A" stroke={ROUGE} strokeWidth={6} />
              <path d="M -20 -18 A 28 28 0 1 0 20 -18" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" />
              <line x1={0} y1={-32} x2={0} y2={4} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
              <g transform="translate(40 34)">
                <rect x={-20} y={-12} width={40} height={32} rx={6} fill={JAUNE} />
                <path d="M -12 -12 L -12 -24 Q 0 -40 12 -24 L 12 -12" stroke={JAUNE} strokeWidth={7} fill="none" />
              </g>
            </g>
          )}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={<Tel s={1.0} />} shadow={false} />
        </Svg>
      </Camera>
      <Tampon f={f - impossible} text="IMPOSSIBLE DE COUPER" color={ROUGE} x={540} y={1565} angle={-6} size={64} />
    </AbsoluteFill>
  );
};

// La troisième pastille « PHOTOS » est posée sous les deux autres.
// (positions ajustées dans Regle : MESSAGES à gauche, RECHERCHES à droite, PHOTOS au centre plus bas)

// ——— « Et toi, qu'est-ce qu'ils verraient en premier ? » ———

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const premier = mot(p, "s02c", 7);
  const place: Place = { x: 540, y: 1990, scale: 1.6, facing: 1, pose: withLean({ ...P.gene, head: 4 }, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: 0, y: 0 } }], [premier, { ...E.panique, look: { x: 0, y: 0 } }]]);
  const kT = ressort(f - 2, 220, 12);
  const LIGNES = ["recherches", "messages", "photos", "notes", "vocaux"];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.06} to={1} origin="50% 50%">
        <Svg>
          {kT > 0.01 && (
            <g transform={`translate(540 640) scale(${kT}) translate(-540 -640)`}>
              <Tele id="toi" x={540} y={640} w={640} h={360} f={f}>
                <rect width={640} height={360} fill="#FFFFFF" />
                <text x={40} y={70} fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>Historique</text>
                {LIGNES.map((l, i) => (
                  <g key={l} style={{ filter: "blur(7px)" }}>
                    <rect x={40} y={100 + i * 58} width={120 + ((i * 97) % 380)} height={34} rx={10} fill={i % 2 ? "#C7CCDA" : "#9EA6BA"} />
                  </g>
                ))}
                <text x={500} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200 + Math.sin(f / 5) * 14} fill={ROUGE}>?</text>
              </Tele>
            </g>
          )}
          <text x={540} y={990} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150 * ressort(f - 4, 260, 10)} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">ET TOI ?</text>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} held={<Tel s={1.0} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes télé « EN DIRECT » ———

const Antennes: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g stroke="#9EA4B0" strokeWidth={8} strokeLinecap="round">
    <line x1={x} y1={y} x2={x - 150} y2={y - 190 + Math.sin(f / 6) * 6} />
    <line x1={x} y1={y} x2={x + 130} y2={y - 210} />
    <circle cx={x - 150} cy={y - 190 + Math.sin(f / 6) * 6} r={10} fill="#9EA4B0" />
    <circle cx={x + 130} cy={y - 210} r={10} fill="#9EA4B0" />
    <ellipse cx={x} cy={y + 6} rx={46} ry={20} fill="#3A2E28" stroke="none" />
  </g>
);

const Icone: React.FC<{ n: number; s: number }> = ({ n, s }) => (
  <g transform={`scale(${s})`}>
    {n === 1 && <Loupe x={0} y={0} s={4} c={NOIR} />}
    {n === 2 && <Coeur x={0} y={10} s={3.4} />}
    {n === 3 && (
      <g>
        <path d="M 0 60 C -50 0 -64 -30 -64 -56 A 64 64 0 0 1 64 -56 C 64 -30 50 0 0 60 Z" fill={ROUGE} />
        <circle cx={0} cy={-56} r={24} fill="#FFFFFF" />
      </g>
    )}
  </g>
);

export const CarteDirect: React.FC<PlanProps & { n: number; sujet: string }> = ({ f, d, n, sujet }) => {
  const kM = ressort(f, 150, 11);
  const swing = Math.sin(f * 0.3) * 4 * Math.exp(-f / 16);
  const allume = 10;
  const kS = ressort(f - allume - 4, 260, 12);
  const kI = ressort(f - allume - 10, 280, 10);
  const X = 540;
  const Y = 900;
  const W2 = 820;
  const H2 = 620;
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(120,180,255,0.22) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1300}) rotate(${swing} ${X} ${Y})`}>
            <Antennes x={X} y={Y - H2 / 2 - 6} f={f} />
            <rect x={X - W2 / 2 + 14} y={Y - H2 / 2 + 20} width={W2} height={H2} rx={60} fill="#000" opacity={0.4} />
            <rect x={X - W2 / 2} y={Y - H2 / 2} width={W2} height={H2} rx={60} fill="#7A5A44" />
            <rect x={X - W2 / 2 + 16} y={Y - H2 / 2 + 16} width={W2 - 32} height={H2 - 32} rx={48} fill="#8E6A50" />
            <clipPath id={`crt${n}`}><rect x={X - 340} y={Y - 250} width={560} height={460} rx={50} /></clipPath>
            <rect x={X - 352} y={Y - 262} width={584} height={484} rx={56} fill="#1A1A20" />
            <g clipPath={`url(#crt${n})`}>
              <g transform={`translate(${X - 340} ${Y - 250})`}>
                {f < allume + 4 ? (
                  <Neige w={560} h={460} f={f} />
                ) : (
                  <g>
                    <rect width={560} height={460} fill="#1E2A4A" />
                    <BadgeDirect f={f} x={24} y={24} texte="DIRECT" />
                    <text x={280} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#FFFFFF">DIRECT N°{n}</text>
                    <g transform={`translate(280 300) scale(${kI})`}>
                      <circle r={92} fill="#FFFFFF" opacity={0.95} />
                      <Icone n={n} s={0.95} />
                    </g>
                  </g>
                )}
                {Array.from({ length: 23 }, (_, i) => <rect key={i} x={0} y={i * 20} width={560} height={4} fill="#000" opacity={0.12} />)}
              </g>
            </g>
            {/* boutons de la vieille télé */}
            <circle cx={X + 300} cy={Y - 170} r={30} fill="#3A2E28" />
            <circle cx={X + 300} cy={Y - 70} r={30} fill="#3A2E28" />
            <line x1={X + 300} y1={Y - 170} x2={X + 300 + 18 * Math.cos(f / 10)} y2={Y - 170 + 18 * Math.sin(f / 10)} stroke="#CFC2B0" strokeWidth={6} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={X + 270} y={Y + 20 + i * 36} width={60} height={14} rx={7} fill="#3A2E28" />)}
            <rect x={X - 300} y={Y + H2 / 2} width={60} height={60} fill="#3A2E28" />
            <rect x={X + 240} y={Y + H2 / 2} width={60} height={60} fill="#3A2E28" />
            <g transform={`translate(${X - 50} ${Y + 225}) scale(${kS}) rotate(-2)`} opacity={Math.min(1, kS * 2)}>
              <rect x={-sujet.length * 22 - 50} y={-50} width={sujet.length * 44 + 100} height={100} rx={14} fill={JAUNE} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={NOIR} letterSpacing={2}>{sujet}</text>
            </g>
          </g>
        </Svg>
      </Camera>
      <Flash f={f - allume - 4} dur={5} />
    </AbsoluteFill>
  );
};

// ——— Direct n°1 : la recherche ———

export const RecherchePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tapeA = mot(p, "s03", 2);
  const tapeB = (p.s.s03b ?? d) - 2;
  const retourne = mot(p, "s03b", 3);
  const lent = mot(p, "s03b", 6);
  const quel = p.s.s03c ?? d;
  const texte = "comment cacher un 4 en maths";
  const saisie = tape(texte, f, tapeA, tapeB);
  // caméra : d'abord la télé, puis recul sur le salon
  const zoom = interpolate(f, [0, retourne - 6, retourne + 10], [1.2, 1.2, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const push = lin(f, retourne + 10, quel, 0, 0.18);
  const kTour = Math.pow(lin(f, retourne + 2, lent + 14), 3);
  const poseP = poseAt(f, FPS, [[0, P.assisTv], [quel, P.assisPointe]], 220);
  const exprP = exprAt(f, [[0, REGARDE_TV], [retourne, FROID], [quel, E.rage]]);
  const exprToi = exprAt(f, [[0, TAPE], [retourne + 4, E.inquiet], [quel + 4, E.panique]]);
  const poseToi = withLean(poseAt(f, FPS, [[0, P.tel], [quel + 2, P.telPanique]], 220), breathe(f));
  const maman = assis(X_MAMAN, SC_P, -1, withLean(P.assisTv, breathe(f + 11, 0.6)));
  const papa = assis(X_PAPA, SC_P, -1, poseP);
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={zoom + push} to={zoom + push} origin={f < retourne + 10 ? "50% 26%" : "62% 62%"}>
        <Svg>
          <Tele id="rech" f={f}>
            <Recherche w={TV.w} h={TV.h} f={f} texte={saisie} sugg={f - tapeB} />
          </Tele>
          <Canape />
          <Perso p={maman} look={MAMAN} expr={exprAt(f, [[0, REGARDE_TV], [quel, E.choc]])} blink={blinkAt(f, 1)} rims={RIM_TELE} shadow={false} />
          <Tourne x={X_PAPA} k={kTour}><Perso p={papa} look={PAPA} expr={parle(f, quel, quel + 24, exprP)} blink={blinkAt(f, 2)} rims={RIM_TELE} shadow={false} /></Tourne>
          <Canape avant />
          <Perso p={{ x: X_TOI, y: SOL, scale: 0.95, facing: -1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Tel s={1.1} />} />
          <Pop f={f - quel - 2} x={X_PAPA} y={1020} text="« 4 » ?!" color={ROUGE} size={76} dur={34} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Direct n°2 : le crush ———

export const Crush: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tapeA = mot(p, "s04", 4);
  const envoi = (p.s.s04b ?? d) - 4;
  const efface = mot(p, "s04b", 1);
  const trop = mot(p, "s04b", 2);
  const applaudit = mot(p, "s04c", 2);
  const pouce = mot(p, "s04c", 5);
  const msg = "T'es trop belle";
  const msgs: Msg[] = [
    { texte: "tu fais quoi ce soir ?", moi: false, t: -100 },
    { texte: msg, moi: true, t: envoi, barre: lin(f, efface, efface + 10) },
  ];
  const saisie = f < envoi ? tape(msg, f, tapeA, envoi - 2) : "";
  const salon = p.s.s04c ?? d;
  const zoom = interpolate(f, [0, salon - 4, salon + 10], [1.2, 1.2, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const clap = f >= applaudit && Math.floor((f - applaudit) / 4) % 2 === 0;
  const poseM = f >= applaudit ? (clap ? P.assisClap1 : P.assisClap2) : P.assisTv;
  const poseP = poseAt(f, FPS, [[0, P.assisTv], [pouce, P.assisPouce]], 240);
  const exprToi = exprAt(f, [[0, AMOUREUX], [efface, E.panique], [salon, E.gene]]);
  const poseToi = withLean(poseAt(f, FPS, [[0, P.tel], [efface, P.telPanique], [salon, P.gene]], 220), breathe(f));
  const maman = assis(X_MAMAN, SC_P, 1, poseM);
  const papa = assis(X_PAPA, SC_P, 1, poseP);
  const pouceMain = jointWorld(papa, "handFront");
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 26%">
        <Svg>
          <Tele id="crush" f={f}>
            <Chat w={TV.w} h={TV.h} nom="Inès" f={f} msgs={msgs} saisie={saisie} fs={46} couleurNom="#C2366A" />
            {f >= trop && (
              <g transform={`translate(${TV.w / 2} ${TV.h / 2 + 30}) rotate(-8) scale(${ressort(f - trop, 300, 10)})`}>
                <rect x={-270} y={-56} width={540} height={112} rx={16} fill="none" stroke={ROUGE} strokeWidth={10} />
                <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={ROUGE}>DÉJÀ VU : 2</text>
              </g>
            )}
          </Tele>
          <Canape />
          <Perso p={maman} look={MAMAN} expr={f >= applaudit ? RAVI : REGARDE_TV} blink={blinkAt(f, 1)} rims={RIM_TELE} shadow={false} />
          <Perso p={papa} look={PAPA} expr={f >= pouce ? E.fier : REGARDE_TV} blink={blinkAt(f, 2)} rims={RIM_TELE} shadow={false}
            held={f >= pouce ? <g><rect x={-14} y={-16} width={30} height={30} rx={10} fill={C.visage} /><rect x={-6} y={-46} width={14} height={34} rx={7} fill={C.visage} /></g> : undefined} />
          <Canape avant />
          <Perso p={{ x: X_TOI, y: SOL, scale: 0.95, facing: -1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={f < salon ? <Tel s={1.1} /> : undefined} />
          {f >= applaudit && <Pop f={f - applaudit} x={X_MAMAN} y={1060} text="CLAP CLAP" color={CREME} size={50} dur={40} />}
          {f >= pouce && <Pop f={f - pouce} x={pouceMain.x + 60} y={pouceMain.y - 80} text="BRAVO FISTON" color={CYAN} size={44} dur={40} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le groupe « Famille » ———

const Avatar: React.FC<{ x: number; y: number; r: number; c: string; lettre: string }> = ({ x, y, r, c, lettre }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} />
    <text x={x} y={y + r * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r} fill="#FFFFFF">{lettre}</text>
  </g>
);

export const Famille: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const capture = mot(p, "s04d", 2);
  const mamie = p.s.s04e ?? d;
  const coeurs = mot(p, "s04e", 4);
  const kT = ressort(f - 1, 200, 13);
  const W2 = 560;
  const H2 = 960;
  const kC = ressort(f - capture, 260, 12);
  const kM = ressort(f - mamie - 4, 260, 12);
  const place: Place = { x: 900, y: 1960, scale: 1.25, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.gene], [coeurs, P.pleure]]), breathe(f)) };
  const expr = exprAt(f, [[0, E.gene], [coeurs, E.sanglots]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 50%">
        <Svg>
          <GrandTel id="fam" x={430} y={1020} w={W2} h={H2} rot={-3} k={kT}>
            <rect width={W2} height={H2} fill="#F3F4F8" />
            <rect width={W2} height={110} fill="#2E9E62" />
            <text x={40} y={72} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF">Famille</text>
            <text x={W2 - 30} y={70} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#DFF5E8">23 membres</text>
            {/* message de maman avec la capture */}
            <g opacity={Math.min(1, kC * 2)} transform={`translate(0 ${(1 - kC) * 40})`}>
              <Avatar x={60} y={190} r={34} c="#B05A8A" lettre="M" />
              <text x={110} y={176} fontFamily={FONT} fontWeight={900} fontSize={28} fill="#B05A8A">Maman</text>
              <rect x={110} y={192} width={400} height={330} rx={22} fill="#FFFFFF" stroke="#D8DBE4" strokeWidth={3} />
              <rect x={130} y={212} width={360} height={220} rx={12} fill="#F6F7FB" stroke="#C9CEDA" strokeWidth={3} />
              <rect x={240} y={290} width={230} height={64} rx={32} fill={BLEU_MSG} />
              <text x={258} y={332} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#FFFFFF">T'es trop belle</text>
              <text x={130} y={480} fontFamily={FONT} fontWeight={800} fontSize={30} fill={NOIR}>Notre bébé est amoureux</text>
            </g>
            {/* réponse de Mamie */}
            <g opacity={Math.min(1, kM * 2)} transform={`translate(0 ${(1 - kM) * 40})`}>
              <Avatar x={60} y={600} r={34} c="#8A7A5A" lettre="M" />
              <text x={110} y={588} fontFamily={FONT} fontWeight={900} fontSize={28} fill="#8A7A5A">Mamie</text>
              <rect x={110} y={604} width={260} height={120} rx={22} fill="#FFFFFF" stroke="#D8DBE4" strokeWidth={3} />
              {[0, 1, 2].map((i) => {
                const k = ressort(f - coeurs - i * 4, 320, 9);
                return k > 0.01 ? <Coeur key={i} x={170 + i * 72} y={672} s={1.25 * k} /> : null;
              })}
            </g>
            <text x={W2 / 2} y={H2 - 40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#8A90A2">Vu par 23</text>
          </GrandTel>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Direct n°3 : le mensonge ———

// Vignette ronde (le héros au bowling pendant que maman regarde la télé).
const Vignette: React.FC<{ x: number; y: number; r: number; k: number; id: string; children: React.ReactNode }> = ({ x, y, r, k, id, children }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <circle cx={x} cy={y} r={r + 12} fill={JAUNE} />
      <clipPath id={`vig-${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#vig-${id})`}>
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill="#2A1E40" />
        {children}
      </g>
    </g>
  );
};

// Fond de bowling (néon, pistes) dans un rectangle donné.
const FondBowling: React.FC<{ x0: number; y0: number; w: number; h: number; sol: number; neon?: number; haut?: number }> = ({ x0, y0, w, h, sol, neon = 90, haut = 190 }) => (
  <g>
    <rect x={x0} y={y0} width={w} height={h} fill="#22183A" />
    <text x={x0 + w / 2} y={y0 + haut} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={neon} fill="#FF5FA8" style={{ filter: "drop-shadow(0 0 14px #FF5FA8)" }}>BOWLING</text>
    <rect x={x0} y={sol} width={w} height={y0 + h - sol} fill="#C99A62" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={x0 + i * (w / 8)} y={sol} width={6} height={y0 + h - sol} fill="#A47A48" />)}
  </g>
);

export const Mensonge: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tapeA = mot(p, "s05", 2);
  const envoi = (p.s.s05b ?? d) - 4;
  const position = mot(p, "s05b", 4);
  const bowling = mot(p, "s05b", 6);
  const msg = "Je suis à la bibliothèque";
  const msgs: Msg[] = [
    { texte: "Tu es où ?", moi: false, t: -100 },
    { texte: msg, moi: true, t: envoi },
  ];
  const saisie = f < envoi ? tape(msg, f, tapeA, envoi - 2) : "";
  const carte = f >= position - 2;
  const poseM = poseAt(f, FPS, [[0, P.assisTv], [bowling + 2, P.assisRage]], 220);
  const exprM = exprAt(f, [[0, REGARDE_TV], [position, FROID], [bowling + 2, E.rage]]);
  const maman = assis(560, 0.95, -1, withLean(poseM, breathe(f, 0.6)));
  const kV = ressort(f - bowling - 4, 240, 12);
  const exprToi = exprAt(f, [[0, E.sournois], [bowling + 8, E.panique]]);
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="50% 40%" shake={f >= bowling && f < bowling + 8 ? 10 : 0}>
        <Svg>
          <Tele id="mens" f={f}>
            {!carte ? (
              <Chat w={TV.w} h={TV.h} nom="Maman" f={f} msgs={msgs} saisie={saisie} fs={46} />
            ) : (
              <Carte w={TV.w} h={TV.h} f={f} lieu="BOWLING" kLieu={lin(f, bowling - 4, bowling + 4)}
                pins={[{ x: 355, y: 300, t: position + 2, label: "TOI", c: BLEU_MSG }]} />
            )}
          </Tele>
          <Canape x0={330} x1={790} />
          <Perso p={maman} look={MAMAN} expr={exprM} blink={blinkAt(f, 1)} rims={RIM_TELE} shadow={false} />
          <Canape x0={330} x1={790} avant />
          <Pop f={f - bowling - 2} x={420} y={1080} text="AU BOWLING ?!" color={ROUGE} size={64} dur={40} />
          <Vignette id="mens" x={830} y={1110} r={160} k={kV}>
            <FondBowling x0={670} y0={950} w={320} h={320} sol={1190} neon={54} haut={70} />
            <Perso p={{ x: 830, y: 1310, scale: 0.5, facing: -1, pose: f >= bowling + 8 ? P.telPanique : P.boule }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)}
              held={f >= bowling + 8 ? <Tel s={1.2} /> : <Boule s={1.4} />} shadow={false} />
          </Vignette>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le tiroir de la cuisine ———

export const Tiroir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tiroir = mot(p, "s05c", 5);
  const semaine = mot(p, "s05c", 11);
  const chute = tiroir + 2;
  const ferme = tiroir + 18;
  const ouv = 1 - lin(f, ferme, ferme + 6);
  const telY = interpolate(f, [chute, chute + 10], [1020, 1290], { ...clamp, easing: (x) => x * x });
  const telVis = f < chute + 10;
  const kE = ressort(f - semaine, 280, 11);
  const poseM = poseAt(f, FPS, [[0, P.tend], [chute + 4, P.mainsHanches]], 220);
  const poseToi = withLean(poseAt(f, FPS, [[0, P.tend], [ferme, P.pleure]], 220), breathe(f));
  const exprToi = exprAt(f, [[0, E.inquiet], [chute, E.choc], [ferme, E.sanglots]]);
  return (
    <AbsoluteFill>
      <Cuisine blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%">
        <Svg>
          {/* meuble à tiroir */}
          <rect x={360} y={1200} width={380} height={400} rx={10} fill="#5A6A7A" />
          <rect x={340} y={1180} width={420} height={36} rx={8} fill="#D8D2C4" />
          <g transform={`translate(${-ouv * 0} ${ouv * 70})`}>
            <rect x={380} y={1240} width={340} height={120} rx={8} fill="#6E7E8E" stroke="#4A5866" strokeWidth={4} />
            <rect x={510} y={1290} width={80} height={14} rx={7} fill="#C9CED8" />
          </g>
          {telVis && (
            <g transform={`translate(560 ${telY}) rotate(${(f - chute) * 14})`}>
              <rect x={-30} y={-54} width={60} height={108} rx={12} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
              <rect x={-22} y={-44} width={44} height={86} rx={6} fill="#8FC4F5" />
            </g>
          )}
          {f >= ferme && (
            <g transform={`translate(640 1330) scale(${ressort(f - ferme, 300, 10)})`}>
              <rect x={-30} y={-18} width={60} height={46} rx={8} fill={JAUNE} />
              <path d="M -18 -18 L -18 -34 Q 0 -58 18 -34 L 18 -18" stroke={JAUNE} strokeWidth={9} fill="none" />
            </g>
          )}
          <Impact f={f - ferme} x={560} y={1300} s={1.4} />
          <Perso p={{ x: 860, y: SOL, scale: 0.95, facing: -1, pose: poseM }} look={MAMAN} expr={E.rage} blink={blinkAt(f, 1)} />
          <Perso p={{ x: 210, y: SOL, scale: 0.95, facing: 1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
      <Tampon f={f - semaine} text="7 JOURS" color={ROUGE} x={560} y={1020} angle={-8} size={110 * Math.max(0.6, kE)} />
    </AbsoluteFill>
  );
};

// ——— La télécommande ———

export const Source: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const telec = mot(p, "s06", 4);
  const bouton = p.s.s06b ?? d;
  const source = mot(p, "s06b", 5);
  const appuie = mot(p, "s06c", 1);
  const kR = ressort(f - telec + 4, 200, 13);
  const zoom = interpolate(f, [bouton - 4, source + 4], [1.0, 1.45], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const enfonce = f >= appuie && f < appuie + 8 ? 10 : 0;
  const lueur = f >= source ? 0.5 + 0.5 * Math.sin(f / 3) : 0;
  const X = 600;
  const Y = 900;
  const poseToi = withLean(poseAt(f, FPS, [[0, P.debout], [telec, P.telecommande], [appuie, P.vise]], 220), breathe(f));
  const exprToi = exprAt(f, [[0, E.sanglots], [telec + 6, E.concentre], [source, E.sournois]]);
  return (
    <AbsoluteFill>
      <Salon nuit blur={18} />
      <Camera f={f} d={d} from={zoom} to={zoom} origin="56% 62%">
        <Svg>
          {kR > 0.01 && (
            <g transform={`translate(${X} ${Y}) scale(${kR}) rotate(${(1 - kR) * 20 - 6})`}>
              <rect x={-150 + 14} y={-430 + 20} width={300} height={860} rx={110} fill="#000" opacity={0.4} />
              <rect x={-150} y={-430} width={300} height={860} rx={110} fill="#2A2E3A" stroke="#5A6072" strokeWidth={6} />
              <circle cx={0} cy={-340} r={40} fill={ROUGE} />
              <path d="M -14 -352 A 18 18 0 1 0 14 -352" stroke="#FFFFFF" strokeWidth={6} fill="none" />
              {Array.from({ length: 9 }, (_, i) => (
                <g key={i}>
                  <rect x={-110 + (i % 3) * 80} y={-250 + Math.floor(i / 3) * 80} width={60} height={56} rx={14} fill="#4A5062" />
                  <text x={-80 + (i % 3) * 80} y={-210 + Math.floor(i / 3) * 80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#C9CED8">{i + 1}</text>
                </g>
              ))}
              <circle cx={0} cy={100} r={74} fill="#3A4050" />
              <circle cx={0} cy={100} r={30} fill="#4A5062" />
              {/* bouton SOURCE, poussiéreux */}
              <g transform={`translate(0 ${300 + enfonce})`}>
                <rect x={-104} y={-44} width={208} height={88} rx={22} fill={JAUNE} opacity={0.25 + 0.75 * lueur} style={{ filter: "blur(18px)" }} />
                <rect x={-96} y={-40} width={192} height={80} rx={20} fill={f >= source ? "#F5C530" : "#5A6072"} />
                <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={f >= source ? NOIR : "#9EA4B0"}>SOURCE</text>
                {f < source + 6 && (
                  <g opacity={1 - lin(f, source, source + 6)} stroke="#C9CED8" strokeWidth={2} fill="none">
                    <path d="M 60 -40 L 110 -80 M 60 -40 Q 90 -48 100 -70 M 75 -52 Q 92 -56 98 -68" />
                    <path d="M -96 30 L -130 60 M -96 30 Q -112 40 -116 52" />
                  </g>
                )}
              </g>
            </g>
          )}
          <Impact f={f - appuie} x={X} y={Y + 300} s={1.6} />
          <Perso p={{ x: 220, y: 1800, scale: 1.05, facing: 1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} shadow={false} />
        </Svg>
      </Camera>
      <Flash f={f - appuie - 2} dur={6} />
    </AbsoluteFill>
  );
};

// ——— L'écran de ton père ———

export const Papa: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pere = mot(p, "s07", 3);
  const sens = p.s.s07b ?? d;
  const msgT = p.s.s07c ?? d;
  const grosse = mot(p, "s07c", 9);
  const kTv = ressort(f, 220, 13);
  const X = 540;
  const Y = 820;
  const W2 = 900;
  const H2 = 506;
  const ecranPapa = f >= pere - 6;
  const kFl = ressort(f - sens, 260, 12) * (1 - lin(f, msgT, msgT + 8));
  const msgs: Msg[] = [
    { texte: "Tu rentres à quelle heure ?", moi: false, t: -100 },
    { texte: "Grosse réunion, je rentre tard.", moi: true, t: grosse - 4 },
  ];
  const poseToi = withLean(poseAt(f, FPS, [[0, P.telecommande], [pere, P.surpris], [grosse + 6, P.telecommande]], 220), breathe(f));
  const exprToi = exprAt(f, [[0, E.concentre], [pere, E.ebahi], [grosse + 6, E.sournois]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <g transform={`translate(${X} ${Y}) scale(${0.85 + 0.15 * kTv}) translate(${-X} ${-Y})`}>
            <Tele id="papa" x={X} y={Y} w={W2} h={H2} f={f} badge={ecranPapa ? "ÉCRAN DE PAPA" : "EN DIRECT"}>
              {!ecranPapa ? (
                <Neige w={W2} h={H2} f={f} />
              ) : f < msgT ? (
                <g>
                  <rect width={W2} height={H2} fill="#20304A" />
                  <text x={W2 / 2} y={210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#FFFFFF">21:04</text>
                  <text x={W2 / 2} y={270} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#C9D6EE">samedi</text>
                  <rect x={120} y={330} width={W2 - 240} height={110} rx={24} fill="#FFFFFF" opacity={0.9} />
                  <text x={160} y={398} fontFamily={FONT} fontWeight={800} fontSize={34} fill={NOIR}>Chérie : Tu rentres à quelle heure ?</text>
                </g>
              ) : (
                <Chat w={W2} h={H2} nom="Chérie" f={f} msgs={msgs} fs={44} heure="SAMEDI 21:04" couleurNom="#C2366A" />
              )}
            </Tele>
          </g>
          {/* ⇄ ça marche dans les deux sens */}
          {kFl > 0.01 && (
            <g transform={`translate(540 1250) scale(${kFl})`}>
              <path d="M -260 -40 L 200 -40 L 200 -80 L 280 -20 L 200 40 L 200 0 L -260 0 Z" fill={JAUNE} />
              <path d="M 260 60 L -200 60 L -200 20 L -280 80 L -200 140 L -200 100 L 260 100 Z" fill={CYAN} />
            </g>
          )}
          {f >= grosse + 4 && <Pastille x={540} y={1160} text="SAMEDI = LE SOIR DU BOWLING" color={ROUGE} k={ressort(f - grosse - 4, 260, 12)} fs={40} />}
          <Perso p={{ x: 880, y: 1820, scale: 1.0, facing: -1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Telec s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
      <Flash f={f - pere + 6} dur={6} />
    </AbsoluteFill>
  );
};

// ——— Le même bowling, la piste d'à côté ———

const Quille: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -60 Q 12 -60 12 -46 Q 12 -34 8 -28 Q 20 -10 16 0 L -16 0 Q -20 -10 -8 -28 Q -12 -34 -12 -46 Q -12 -60 0 -60 Z" fill="#F4F4F8" />
    <rect x={-10} y={-40} width={20} height={5} fill={ROUGE} />
  </g>
);

export const Bowling: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const meme = mot(p, "s07d", 3);
  const piste = p.s.s07e ?? d;
  const cote = mot(p, "s07e", 3);
  const carte = f < piste;
  const poseToi = withLean(poseAt(f, FPS, [[0, P.boule], [cote, P.surpris], [cote + 20, P.rire]], 220), breathe(f));
  const poseP = withLean(poseAt(f, FPS, [[0, P.boule], [cote, P.surpris]], 220), breathe(f + 6));
  const exprToi = exprAt(f, [[0, E.joie], [cote, E.ebahi], [cote + 20, E.fouRire]]);
  const exprP = exprAt(f, [[0, E.joie], [cote, E.panique]]);
  const tourne = lin(f, cote - 4, cote + 4);
  return (
    <AbsoluteFill>
      {carte ? (
        <>
          <FondNuit />
          <Camera f={f} d={piste} from={1} to={1.1} origin="53% 40%">
            <Svg>
              <Tele id="bowl" f={f} badge="ÉCRAN DE PAPA" x={540} y={820} w={900} h={506}>
                <Carte w={900} h={506} f={f} lieu="BOWLING"
                  pins={[{ x: 355, y: 300, t: 4, label: "PAPA", c: ROUGE }]} />
              </Tele>
              <Pastille x={540} y={1150} text="LE MÊME BOWLING" color={JAUNE} k={ressort(f - meme, 260, 12)} fs={54} />
              <Perso p={{ x: 880, y: 1820, scale: 1.0, facing: -1, pose: withLean(P.telecommande, breathe(f)) }} look={TOI} expr={exprAt(f, [[0, E.ebahi], [meme + 4, E.sournois]])}
                blink={blinkAt(f, 3)} held={<Telec s={1.2} />} shadow={false} />
            </Svg>
          </Camera>
        </>
      ) : (
        <>
          <AbsoluteFill style={{ background: "#22183A" }} />
          <Camera f={f - piste} d={Math.max(1, d - piste)} from={1.0} to={1.08} origin="50% 60%">
            <Svg>
              <FondBowling x0={0} y0={430} w={1080} h={1490} sol={1180} />
              {/* deux pistes en perspective */}
              <path d="M 80 1640 L 420 1200 L 520 1200 L 520 1640 Z" fill="#E2B880" />
              <path d="M 560 1640 L 560 1200 L 660 1200 L 1000 1640 Z" fill="#E2B880" />
              {[0, 1, 2].map((i) => <Quille key={`a${i}`} x={440 + i * 28} y={1205} s={0.7} />)}
              {[0, 1, 2].map((i) => <Quille key={`b${i}`} x={590 + i * 28} y={1205} s={0.7} />)}
              <g>
                <rect x={300} y={660} width={150} height={110} rx={14} fill="#0E0F14" stroke="#FF5FA8" strokeWidth={5} />
                <text x={375} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#FFFFFF">7</text>
                <rect x={630} y={660} width={150} height={110} rx={14} fill="#0E0F14" stroke="#7FE3F0" strokeWidth={5} />
                <text x={705} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#FFFFFF">8</text>
              </g>
              <Tourne x={300} k={0}>
                <Perso p={{ x: 300, y: 1610, scale: 1.0, facing: tourne > 0.5 ? 1 : -1, pose: poseToi }} look={TOI} expr={exprToi} blink={blinkAt(f, 3)}
                  held={f < cote ? <Boule s={1.3} /> : undefined} />
              </Tourne>
              <Perso p={{ x: 790, y: 1610, scale: 1.0, facing: tourne > 0.5 ? -1 : 1, pose: poseP }} look={PAPA_COSTUME} expr={exprP} blink={blinkAt(f, 1)}
                held={f < cote ? <Boule s={1.3} c="#C8413B" /> : undefined} />
              <Pastille x={300} y={850} text="TOI" color={BLEU_MSG} k={ressort(f - piste - 2, 260, 12) * (1 - lin(f, cote - 2, cote + 4))} fs={46} />
              <Pastille x={790} y={850} text="PAPA" color={ROUGE} k={ressort(f - piste - 6, 260, 12) * (1 - lin(f, cote - 2, cote + 4))} fs={46} />
              {f >= cote && <Pop f={f - cote} x={545} y={960} text="« RÉUNION » ?" color={JAUNE} size={66} dur={44} />}
            </Svg>
          </Camera>
          <AbsoluteFill style={{ background: "rgba(160,110,60,0.12)", mixBlendMode: "multiply" }} />
          <Flash f={f - piste} dur={5} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ——— Fin : ta mère se tourne vers lui (boucle sur la télé) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tourne = mot(p, "s08", 3);
  const soir = p.s.s08b ?? d;
  const ecran = mot(p, "s08b", 4);
  const msgs: Msg[] = [
    { texte: "Tu rentres à quelle heure ?", moi: false, t: -100 },
    { texte: "Grosse réunion, je rentre tard.", moi: true, t: -100 },
  ];
  // la caméra replonge dans la télé, comme à l'ouverture
  const zoom = interpolate(f, [ecran, d - 4], [1.0, 1.2], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const kT = lin(f, tourne, tourne + 8);
  const exprM = exprAt(f, [[0, REGARDE_TV], [tourne + 4, E.rage]]);
  const exprP = exprAt(f, [[0, REGARDE_TV], [tourne + 6, E.panique]]);
  const poseP = poseAt(f, FPS, [[0, P.assisTv], [tourne + 6, P.assisPanique]], 220);
  const poseM = poseAt(f, FPS, [[0, P.assisTv], [tourne + 4, P.assisRage]], 220);
  const maman = assis(X_MAMAN, SC_P, -1, withLean(poseM, breathe(f + 11, 0.6)));
  const papa = assis(X_PAPA, SC_P, -1, withLean(poseP, breathe(f + 5, 0.6)));
  const poseToi = withLean(poseAt(f, FPS, [[0, P.telecommande], [soir, P.fier]], 220), breathe(f));
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 26%">
        <Svg>
          <Tele id="fin" f={f}>
            <Chat w={TV.w} h={TV.h} nom="Chérie" f={f} msgs={msgs} fs={40} couleurNom="#C2366A" />
          </Tele>
          <Canape />
          <Tourne x={X_MAMAN} k={kT}><Perso p={maman} look={MAMAN} expr={exprM} blink={blinkAt(f, 1)} rims={RIM_TELE} shadow={false} /></Tourne>
          <Perso p={papa} look={PAPA} expr={exprP} blink={blinkAt(f, 2)} rims={RIM_TELE} shadow={false} />
          <Canape avant />
          <Perso p={{ x: X_TOI, y: SOL, scale: 0.95, facing: -1, pose: poseToi }} look={TOI} expr={exprAt(f, [[0, E.sournois], [soir, E.fier]])} blink={blinkAt(f, 3)} held={<Telec s={1.1} />} />
          {f >= tourne + 4 && <Pop f={f - tourne - 4} x={X_MAMAN + 40} y={1050} text="RÉUNION ?" color={ROUGE} size={60} dur={40} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
