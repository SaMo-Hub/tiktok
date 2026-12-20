import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Cuisine } from "../../decor/Cuisine";
import { Metro } from "../../decor/Metro";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Rembobinage, Tampon } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);
const mot = (p: PlanProps, id: string, i: number) => {
  const l = p.m[id];
  if (l && l.length) return l[Math.min(i, l.length - 1)];
  return p.s[id] ?? 0;
};

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;
const SOL = 1600;
const ASSISE = SOL - 140;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Accessoires de tête (repère de la tête, visage vers +x) ———

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const Calvitie: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.1} A ${R} ${R} 0 0 1 ${-R * 0.2} ${-R * 0.98} Q ${-R * 0.5} ${-R * 0.6} ${-R * 0.98} ${-R * 0.1} Z`} fill="#6A6A72" />
);
const Bonnet: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.95} ${-R * 0.32} Q ${-R * 0.3} ${-R * 1.7} ${-R * 1.65} ${-R * 1.15} Q ${-R * 0.6} ${-R * 1.05} ${R * 0.8} ${-R * 0.6} Q ${0} ${-R * 1.05} ${-R * 0.95} ${-R * 0.32} Z`} fill="#E7A3B8" />
    <path d={`M ${-R * 0.95} ${-R * 0.32} Q ${-R * 0.1} ${-R * 0.95} ${R * 0.8} ${-R * 0.6}`} stroke="#F6E6EC" strokeWidth={R * 0.16} fill="none" strokeLinecap="round" />
    <circle cx={-R * 1.65} cy={-R * 1.15} r={R * 0.2} fill="#F6E6EC" />
  </g>
);
// Bigoudis roses sur le crâne.
const Bigoudis: React.FC = () => (
  <g>
    {[-0.7, -0.25, 0.2].map((a, i) => (
      <rect key={i} x={R * a - R * 0.16} y={-R * (1.12 - Math.abs(a) * 0.25)} width={R * 0.32} height={R * 0.22} rx={R * 0.1} fill="#F29AC0" stroke="#C86A92" strokeWidth={4} />
    ))}
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const PATRON: Look = { outfit: "costume", rims: RIM_FROID, tete: <><Calvitie /><Lunettes /></> };
const VOISIN: Look = { outfit: "pyjamaRose", rims: RIM_FROID, tete: <Bonnet /> };
const MAMIE: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#CFCFD6", style: "chignon" }, tete: <><Lunettes /><Bigoudis /></> };
const VOISINE: Look = { outfit: "pyjama", rims: RIM_FROID, cheveux: { couleur: "#3A2A22", style: "queue" } };
const COLLEGUE: Look = { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#5A3A2A", style: "carre" } };
const PASSAGER: Look = { outfit: "pull", rims: RIM_FROID };
const PASSAGERE: Look = { outfit: "sweatVert", rims: RIM_FROID, cheveux: { couleur: "#2A2026", style: "chignon" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; shadow?: boolean }> = ({ p, look, expr, blink = 0, held, shadow }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    cheveux={look.cheveux} held={held} tete={look.tete} shadow={shadow} />
);
const assis = (x: number, scale: number, facing: 1 | -1, pose: Pose, siege = ASSISE - 10): Place => ({ x, y: siege + H0 * scale, scale, facing, pose });

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  assis: POSES.assis,
  tel: { ...POSES.debout, head: 14, armBack: [-14, 8], armFront: [36, 98] },
  telHaut: { ...POSES.debout, head: 6, armBack: [-14, 8], armFront: [60, 80] },
  glisse: { ...POSES.debout, head: 10, armBack: [-14, 8], armFront: [80, 30] },
  oreilles: { ...POSES.debout, lean: 6, head: 8, armBack: [-30, -140], armFront: [30, 140] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  pleure: { ...POSES.debout, lean: 12, head: 16, armBack: [40, 150], armFront: [46, 150] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  range: { ...POSES.debout, lean: 10, head: 6, armBack: [-14, 8], armFront: [92, 10] },
  recule: { ...POSES.debout, lean: -18, head: -12, armBack: [-40, -100], armFront: [60, 100] },
  poing: { ...POSES.debout, lean: 4, head: -2, armBack: [-14, 8], armFront: [150, 20] },
  croise: { ...POSES.debout, lean: 0, head: 4, armBack: [40, 110], armFront: [40, 110] },
  tasse: { ...POSES.debout, lean: 0, head: 2, armBack: [-14, 8], armFront: [20, 90] },
  tasseRenverse: { ...POSES.debout, lean: -10, head: -6, armBack: [-30, -100], armFront: [70, 10] },
  pointe: { ...POSES.pointe },
  assisTable: { ...POSES.assis, lean: 0, head: 0, armBack: [30, 70], armFront: [40, 70] },
  assisSursaut: { ...POSES.assis, lean: -16, head: -12, armBack: [-25, -125], armFront: [25, 125] },
  assisGene: { ...POSES.assis, lean: 6, head: 10, armBack: [30, 120], armFront: [40, 130] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const SOULAGE: Expression = { eyes: "arc", browY: -0.02, browTilt: -10, mouth: "sourire", look: { x: 0.4, y: 0.3 } };
const LIT: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 0, browY: 0.02, browTilt: 0, mouth: "trait", look: { x: 0.5, y: 0.5 } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Habillages ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42, rot = 0 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.2;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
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

// Ondes sonores concentriques (f = frames depuis le début ; s = puissance).
const Ondes: React.FC<{ f: number; x: number; y: number; s?: number; color?: string; n?: number; periode?: number; ep?: number }> = ({
  f, x, y, s = 1, color = JAUNE, n = 3, periode = 18, ep = 10,
}) => {
  if (f < 0 || s <= 0.01) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f + (i * periode) / n) % periode) + periode) % periode / periode;
        return <circle key={i} cx={x} cy={y} r={(30 + t * 220) * s} fill="none" stroke={color} strokeWidth={ep * (1 - t * 0.6) * Math.max(0.6, s * 0.7)} opacity={(1 - t) * 0.9} />;
      })}
    </g>
  );
};

// Haut-parleur (icône), barré si muet.
const HautParleur: React.FC<{ x: number; y: number; s?: number; color?: string; muet?: boolean }> = ({ x, y, s = 1, color = "#FFFFFF", muet }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -40 -16 L -18 -16 L 8 -40 L 8 40 L -18 16 L -40 16 Z" fill={color} />
    {!muet && <path d="M 22 -22 Q 38 0 22 22 M 34 -36 Q 60 0 34 36" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />}
    {muet && <path d="M 22 -20 L 58 20 M 58 -20 L 22 20" stroke={ROUGE} strokeWidth={10} strokeLinecap="round" />}
  </g>
);

// Cloche barrée (sourdine).
const Cloche: React.FC<{ x: number; y: number; s?: number; barre?: boolean; color?: string }> = ({ x, y, s = 1, barre, color = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -26 14 Q -26 -30 0 -32 Q 26 -30 26 14 L 34 22 L -34 22 Z" fill={color} />
    <circle cx={0} cy={30} r={8} fill={color} />
    {barre && <line x1={-34} y1={-34} x2={34} y2={34} stroke={ROUGE} strokeWidth={9} strokeLinecap="round" />}
  </g>
);

// ——— Le téléphone ———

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

// Petit téléphone tenu en main (repère de la main avant).
const Telephone: React.FC<{ s?: number; ecran?: string; lueur?: number }> = ({ s = 1, ecran = "#7FB8E8", lueur = 0.18 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={74} ry={64} fill={ecran} opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill={ecran} opacity={0.9} />
  </g>
);

// Bannière de notification (coordonnées locales, largeur w).
const Bulle: React.FC<{ w: number; app: string; titre: string; texte: string; c: string; lettre: string; fs?: number }> = ({ w, app, titre, texte, c, lettre, fs = 30 }) => {
  const h = fs * 4.2;
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} rx={fs * 0.9} fill="#F6F7FB" opacity={0.96} />
      <rect x={fs * 0.6} y={fs * 0.6} width={fs * 1.6} height={fs * 1.6} rx={fs * 0.4} fill={c} />
      <text x={fs * 1.4} y={fs * 1.78} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs * 1.05} fill="#FFFFFF">{lettre}</text>
      <text x={fs * 2.6} y={fs * 1.25} fontFamily={FONT} fontWeight={800} fontSize={fs * 0.72} fill="#7A7E8C" letterSpacing={1}>{app}</text>
      <text x={fs * 2.6} y={fs * 2.15} fontFamily={FONT} fontWeight={900} fontSize={fs * 0.95} fill={NOIR}>{titre}</text>
      <text x={fs * 0.7} y={fs * 3.4} fontFamily={FONT} fontWeight={700} fontSize={fs * 0.9} fill="#3A3E4C">{texte}</text>
    </g>
  );
};

// Avatar de Tata Josiane (carré roux).
const AvatarTata: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#F0B478" />
    <path d={`M ${-r * 0.75} ${r * 0.35} Q ${-r * 0.9} ${-r * 0.75} 0 ${-r * 0.8} Q ${r * 0.9} ${-r * 0.75} ${r * 0.75} ${r * 0.35} L ${r * 0.5} ${r * 0.35} Q ${r * 0.5} ${-r * 0.3} 0 ${-r * 0.35} Q ${-r * 0.5} ${-r * 0.3} ${-r * 0.5} ${r * 0.35} Z`} fill="#C8562E" />
    <circle cx={0} cy={-r * 0.02} r={r * 0.42} fill="#0B0B10" />
    <path d={`M ${-r * 0.55} ${r} Q 0 ${r * 0.45} ${r * 0.55} ${r}`} fill="#C04A7A" />
  </g>
);

// Contenus des messages de la conversation.
const Rose: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 10 Q -6 60 4 110" stroke="#3E9A5A" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M 2 60 Q 30 40 40 60 Q 22 74 2 66 Z" fill="#3E9A5A" />
    <circle cx={0} cy={0} r={30} fill="#D8344A" />
    <path d="M -18 -6 Q 0 -30 18 -6 Q 0 10 -18 -6 Z" fill="#F0607A" />
    <path d="M -10 6 Q 0 -10 10 6" stroke="#9E1F33" strokeWidth={4} fill="none" />
  </g>
);
const Chat: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -46 -20 L -40 -62 L -14 -36 Z M 46 -20 L 40 -62 L 14 -36 Z" fill="#E89A4A" />
    <ellipse cx={0} cy={0} rx={52} ry={44} fill="#E89A4A" />
    <circle cx={-18} cy={-6} r={8} fill={NOIR} />
    <circle cx={18} cy={-6} r={8} fill={NOIR} />
    <path d="M -6 10 L 6 10 L 0 16 Z" fill="#C8562E" />
    <path d="M -30 14 L -64 8 M -30 20 L -62 24 M 30 14 L 64 8 M 30 20 L 62 24" stroke="#5A3A2A" strokeWidth={3} />
  </g>
);

type Msg = { t: number; kind: "rose" | "chat" | "texte" | "chaine"; texte?: string; heure?: string };
const MSG_H = (m: Msg) => (m.kind === "texte" ? 120 : m.kind === "chaine" ? 150 : 200);

// Conversation « FAMILLE » : messages de Tata, qui apparaissent à leur instant t ; scroll = défilement.
const ConvFamille: React.FC<{ w: number; h: number; f: number; msgs: Msg[]; muet?: number; scroll?: number; membres?: string }> = ({ w, h, f, msgs, muet, scroll = 0, membres = "47 MEMBRES" }) => {
  const visibles = msgs.filter((m) => f >= m.t);
  let y = h - 30;
  const placees = [...visibles].reverse().map((m) => {
    const hh = MSG_H(m);
    y -= hh + 22;
    return { m, y };
  });
  return (
    <g>
      <rect width={w} height={h} fill="#E9E4DA" />
      <g transform={`translate(0 ${scroll})`}>
        {placees.map(({ m, y: yy }, i) => {
          const k = ressort(f - m.t, 300, 14);
          const hh = MSG_H(m);
          const bw = m.kind === "texte" ? Math.min(w - 150, (m.texte?.length ?? 10) * 26 + 60) : m.kind === "chaine" ? w - 140 : 230;
          return (
            <g key={i} transform={`translate(110 ${yy}) scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 2)}>
              <AvatarTata x={-50} y={hh - 34} r={34} />
              <rect x={0} y={0} width={bw} height={hh} rx={26} fill="#FFFFFF" />
              <text x={22} y={30} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#C8562E">TATA JOSIANE</text>
              {m.kind === "texte" && <text x={22} y={86} fontFamily={FONT} fontWeight={800} fontSize={40} fill={NOIR}>{m.texte}</text>}
              {m.kind === "rose" && <g transform="translate(115 70)"><Rose s={0.95} /></g>}
              {m.kind === "chat" && <g transform="translate(115 125)"><Chat s={1.2} /></g>}
              {m.kind === "chaine" && (
                <g>
                  <text x={22} y={78} fontFamily={FONT} fontWeight={900} fontSize={30} fill={ROUGE}>À ENVOYER À 10 PERSONNES</text>
                  <text x={22} y={122} fontFamily={FONT} fontWeight={700} fontSize={28} fill="#3A3E4C">sinon 7 ans de malheur !!!</text>
                </g>
              )}
              {m.heure && <text x={bw - 20} y={hh - 16} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#8A8E9A">{m.heure}</text>}
            </g>
          );
        })}
      </g>
      <rect width={w} height={120} fill="#2A3A5E" />
      <circle cx={70} cy={62} r={38} fill="#F4ECDB" />
      <path d="M 70 80 C 40 60 46 38 60 40 C 66 40 70 46 70 50 C 70 46 74 40 80 40 C 94 38 100 60 70 80 Z" fill={ROUGE} />
      <text x={128} y={58} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">FAMILLE</text>
      <text x={128} y={96} fontFamily={FONT} fontWeight={700} fontSize={24} fill="#B9C4DC">{membres}</text>
      {muet !== undefined && <Cloche x={w - 60} y={56} s={0.9 * (0.6 + 0.4 * ressort(f - muet, 300, 10))} barre />}
    </g>
  );
};

// ——— L'immeuble la nuit (ouverture et fin, même cadrage) ———

const COLS = [150, 415, 680];
const LIGNES = [560, 820, 1080];
const FW = 250;
const FH = 210;
const MA_FENETRE = { c: 1, r: 1 };
const fenetreCentre = () => ({ x: COLS[MA_FENETRE.c] + FW / 2, y: LIGNES[MA_FENETRE.r] + FH / 2 });

const Voisin: React.FC<{ f: number; i: number; mode: "oreilles" | "poing" | "dort" }> = ({ f, i, mode }) => {
  const sy = mode === "dort" ? 0 : (random(`vs${i}${Math.floor(f / 2)}`) - 0.5) * 8;
  const up = mode === "oreilles";
  return (
    <g transform={`translate(0 ${sy})`}>
      <circle cx={0} cy={-120} r={34} fill="#1A1420" />
      <path d="M 0 -86 L 0 0" stroke="#1A1420" strokeWidth={14} strokeLinecap="round" />
      {up && <path d="M 0 -64 L -46 -96 L -34 -126 M 0 -64 L 46 -96 L 34 -126" stroke="#1A1420" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      {mode === "poing" && (
        <path d={`M 0 -64 L -40 -40 L -50 0 M 0 -64 L 44 ${-100 + Math.sin(f / 3 + i) * 10} L 50 ${-150 + Math.sin(f / 3 + i) * 14}`} stroke="#1A1420" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      {mode === "dort" && <path d="M 0 -64 L -30 -10 M 0 -64 L 30 -10" stroke="#1A1420" strokeWidth={12} strokeLinecap="round" fill="none" />}
    </g>
  );
};

const Immeuble: React.FC<{ f: number; ondes: number; mode: "oreilles" | "poing"; expr: Expression; pose: Pose }> = ({ f, ondes, mode, expr, pose }) => {
  const c = fenetreCentre();
  const toi: Place = { x: c.x - 30, y: LIGNES[MA_FENETRE.r] + FH + 215, scale: 0.68, facing: 1, pose };
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0E1430 0%, #232B4E 70%, #2E2A48 100%)" }} />
      <Svg>
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={random(`et${i}`) * 1080} cy={random(`ey${i}`) * 520} r={1.5 + random(`er${i}`) * 2.5} fill="#E8EEFF" opacity={0.3 + 0.4 * random(`eo${i}`)} />
        ))}
        <circle cx={900} cy={250} r={70} fill="#F4ECDB" opacity={0.9} />
        <circle cx={930} cy={235} r={62} fill="#0E1430" />
        <rect x={100} y={480} width={880} height={1300} fill="#3A3150" />
        <rect x={80} y={455} width={920} height={40} fill="#2A2438" />
        {/* rez-de-chaussée : porte d'entrée */}
        <rect x={430} y={1360} width={220} height={240} rx={10} fill="#22203A" />
        <rect x={420} y={1340} width={240} height={26} fill="#2A2438" />
        <rect x={0} y={1600} width={1080} height={320} fill="#1C1A28" />
        {COLS.map((x, ci) =>
          LIGNES.map((y, ri) => {
            const mienne = ci === MA_FENETRE.c && ri === MA_FENETRE.r;
            const id = ri * 3 + ci;
            return (
              <g key={`${ci}-${ri}`}>
                <rect x={x} y={y} width={FW} height={FH} rx={8} fill={mienne ? "#8FC4F5" : "#F6C76A"} />
                <clipPath id={`fen-${id}`}><rect x={x} y={y} width={FW} height={FH} rx={8} /></clipPath>
                <g clipPath={`url(#fen-${id})`}>
                  {!mienne && <g transform={`translate(${x + FW / 2 + (id % 2 ? 30 : -30)} ${y + FH + 30})`}><Voisin f={f} i={id} mode={mode} /></g>}
                  {mienne && <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 2)} held={<Telephone s={1.2} ecran="#FFFFFF" lueur={0.4} />} shadow={false} />}
                </g>
                <rect x={x} y={y} width={FW} height={FH} rx={8} fill="none" stroke="#2A2436" strokeWidth={10} />
                <line x1={x + FW / 2} y1={y} x2={x + FW / 2} y2={y + FH} stroke="#2A2436" strokeWidth={6} opacity={mienne ? 0 : 1} />
                <rect x={x - 12} y={y + FH} width={FW + 24} height={14} fill="#2A2438" />
              </g>
            );
          }),
        )}
        <Ondes f={f} x={c.x} y={c.y} s={ondes * 2.4} color={JAUNE} n={4} periode={20} ep={12} />
      </Svg>
    </>
  );
};

// ——— s01 — ouverture : trois heures du matin ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cause = mot(p, "s01b", 0);
  const tel = mot(p, "s01b", 4);
  const expr = exprAt(f, [[0, E.panique], [tel, { ...E.gene, look: { x: 0.4, y: 0.3 } }]]);
  const pose = withLean(poseAt(f, FPS, [[0, P.telHaut]], 200), Math.sin(f * 1.7) * 2);
  const c = fenetreCentre();
  const kF = lin(f, cause - 2, cause + 10);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.1} origin={`${(c.x / 1080) * 100}% ${(c.y / 1920) * 100}%`} shake={9}>
        <Immeuble f={f} ondes={1} mode="oreilles" expr={expr} pose={pose} />
        <Svg>
          {[0, 14, 30, 44].map((t, i) => (
            <Pop key={i} f={f - t} x={[230, 850, 300, 820][i]} y={[1330, 1300, 520, 540][i]} text="DRIIING" color={i % 2 ? JAUNE : "#FFFFFF"} size={70} dur={30} rot={i % 2 ? 8 : -8} />
          ))}
          <Fleche x1={c.x + 280} y1={c.y + 340} x2={c.x + 90} y2={c.y + 120} k={kF} color={ROUGE} />
        </Svg>
      </Camera>
      <Tampon f={f - tel} text="TON TÉLÉPHONE" color={ROUGE} x={700} y={1250} angle={-7} size={74} />
    </AbsoluteFill>
  );
};

// ——— La règle ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const s2 = p.s.s02b ?? d;
  const ignores = mot(p, "s02", 6);
  const deux = mot(p, "s02", 8);
  const prec = mot(p, "s02", 14);
  const solution = mot(p, "s02b", 6);
  const lire = mot(p, "s02b", 8);
  const pas = Math.max(5, (prec - ignores) / 4);
  const kOut = lin(f, s2 - 4, s2 + 8);
  const kBig = ressort(f - s2 - 4, 200, 13);
  const lu = f >= lire + 2;
  const toi: Place = { x: 900, y: 1720, scale: 0.85, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [deux, P.surpris], [lire + 2, P.fier]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, E.choc], [deux, E.ebahi], [lire + 2, E.fier]]);
  const doigt = lin(f, lire - 10, lire, 0, 1);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 45%">
        <Svg>
          {kOut < 1 && (
            <g opacity={1 - kOut}>
              {[0, 1, 2, 3, 4].map((i) => {
                const t = ignores + i * pas;
                const k = ressort(f - t, 280, 12);
                if (k <= 0.01) return null;
                const sc = 0.55 + i * 0.16;
                const x = 140 + i * 190;
                const y = 1180 - i * 140;
                return (
                  <g key={i}>
                    <Ondes f={f - t} x={x} y={y} s={(0.25 + i * 0.22) * k} color={i >= 3 ? ROUGE : JAUNE} periode={16} />
                    <g transform={`translate(${x} ${y}) scale(${sc * k})`}>
                      <circle r={84} fill="#F6F7FB" />
                      <Cloche x={0} y={-6} s={1.4} color={i >= 3 ? ROUGE : "#2A3A5E"} />
                    </g>
                    <text x={x} y={y + 130 * sc + 50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54 + i * 10} fill={i >= 3 ? ROUGE : JAUNE} stroke={NOIR} strokeWidth={10}
                      paintOrder="stroke fill" opacity={Math.min(1, k * 2)}>×{Math.pow(2, i)}</text>
                  </g>
                );
              })}
            </g>
          )}
          {kBig > 0.01 && (
            <g>
              {!lu && <Ondes f={f} x={540} y={880} s={1.5 * kBig} color={ROUGE} periode={14} />}
              <g transform={`translate(540 880) scale(${kBig})`}>
                <circle r={170} fill={lu ? VERT : "#F6F7FB"} />
                {!lu && <Cloche x={0} y={-10} s={3} color={ROUGE} />}
                {lu && <path d="M -70 0 L -20 50 L 80 -60" stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
              </g>
              {doigt > 0 && !lu && (
                <g transform={`translate(${760 - 200 * doigt} ${1150 - 230 * doigt})`}>
                  <circle r={46} fill="#0B0B10" stroke={PECHE} strokeWidth={6} />
                </g>
              )}
              {lu && <Impact f={f - lire - 2} x={540} y={880} s={1.8} />}
              {lu && <HautParleur x={540} y={1150} s={1.3 * ressort(f - lire - 6, 260, 12)} muet />}
              <Pastille x={540} y={600} text={lu ? "LUE = SILENCE" : "UNE SEULE SOLUTION"} color={lu ? VERT : JAUNE} k={ressort(f - solution + 4, 260, 12)} fs={50} />
            </g>
          )}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
      <Rembobinage f={f} dur={18} label="NOTIFICATION N°1" />
    </AbsoluteFill>
  );
};

// ——— « Et toi, combien de notifications t'attendent ? » ———

const APPS: [string, string, number][] = [
  ["#25D366", "M", 312], ["#E1306C", "I", 47], ["#2A6FDB", "€", 3], ["#F5A623", "M", 12],
  ["#000000", "T", 99], ["#D8343A", "Y", 21], ["#6A4AE0", "J", 8], ["#2FB357", "S", 64],
  ["#E85D2A", "L", 140], ["#1DA1F2", "X", 27], ["#9B59B6", "D", 5], ["#34495E", "@", 1203],
];

const GrilleApps: React.FC<{ w: number; h: number; f: number; t0: number; mult: number }> = ({ w, h, f, t0, mult }) => (
  <g>
    <rect width={w} height={h} fill="#3A2E68" />
    <rect width={w} height={h} fill="url(#fondApps)" />
    <defs>
      <linearGradient id="fondApps" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2B3A6E" />
        <stop offset="1" stopColor="#7A3E7A" />
      </linearGradient>
    </defs>
    {APPS.map(([c, l, n], i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 40 + col * ((w - 80) / 3) + (w - 80) / 6;
      const y = 90 + row * 140;
      const k = ressort(f - t0 - i * 2, 300, 12);
      const val = Math.round(n * Math.max(0.05, mult));
      const txt = val > 99 ? "99+" : String(val);
      return (
        <g key={i}>
          <rect x={x - 46} y={y - 46} width={92} height={92} rx={24} fill={c} />
          <text x={x} y={y + 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#FFFFFF">{l}</text>
          {k > 0.01 && (
            <g transform={`translate(${x + 44} ${y - 44}) scale(${k})`}>
              <rect x={-(txt.length * 13 + 16)} y={-24} width={txt.length * 26 + 32} height={48} rx={24} fill={ROUGE} stroke="#FFFFFF" strokeWidth={3} />
              <text x={0} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">{txt}</text>
            </g>
          )}
        </g>
      );
    })}
  </g>
);

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const combien = mot(p, "s02c", 2);
  const suite = mot(p, "s02c", 9);
  const mult = lin(f, combien, d - 8, 0.15, 1);
  const place: Place = { x: 840, y: 1800, scale: 1.25, facing: -1, pose: withLean({ ...P.gene, head: 4 }, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: 0.2, y: -0.2 } }], [suite, { ...E.panique, look: { x: 0.2, y: -0.2 } }]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.06} to={1} origin="45% 50%">
        <Svg>
          <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120 * ressort(f - 2, 260, 10)} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">ET TOI ?</text>
          <GrandTel id="apps" x={390} y={990} w={460} h={640} rot={-5} k={ressort(f - 4, 200, 13)}>
            <GrilleApps w={460} h={640} f={f} t0={combien - 6} mult={mult} />
          </GrandTel>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes ampli « NIVEAU N° » ———

const Ampli: React.FC<{ f: number; n: number; cran: number; niveau: number }> = ({ f, n, cran, niveau }) => {
  const X = 150;
  const Y = 480;
  const Wd = 780;
  const Hd = 760;
  const knobA = -135 + (cran / 11) * 270;
  const vu = -50 + niveau * 100 + (niveau > 0.05 ? Math.sin(f * 1.3) * 6 * niveau : 0);
  const pulse = niveau * (0.5 + 0.5 * Math.sin(f * 1.6)) * 0.06;
  const cx = 540;
  const cy = 960;
  return (
    <g>
      <rect x={X + 16} y={Y + 24} width={Wd} height={Hd} rx={34} fill="#000" opacity={0.4} />
      <rect x={X} y={Y} width={Wd} height={Hd} rx={34} fill="#1E1C22" stroke="#3A3640" strokeWidth={8} />
      {/* panneau de commande */}
      <rect x={X + 24} y={Y + 22} width={Wd - 48} height={170} rx={16} fill="#2E2A34" />
      <line x1={X + 24} y1={Y + 196} x2={X + Wd - 24} y2={Y + 196} stroke="#C9A24A" strokeWidth={6} />
      <text x={X + 60} y={Y + 92} fontFamily={FONT} fontWeight={900} fontSize={38} fill="#C9A24A" letterSpacing={4}>VOLUME</text>
      <text x={X + 60} y={Y + 150} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#8A8494" letterSpacing={2}>NOTIFICATIONS</text>
      {/* vu-mètre */}
      <g transform={`translate(${X + 440} ${Y + 170})`}>
        <rect x={-120} y={-140} width={240} height={150} rx={12} fill={CREME} />
        <path d="M -95 -40 A 110 110 0 0 1 95 -40" fill="none" stroke="#5A5048" strokeWidth={5} />
        <path d="M 50 -98 A 110 110 0 0 1 95 -40" fill="none" stroke={ROUGE} strokeWidth={12} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = ((-50 + i * 12.5) * Math.PI) / 180;
          return <line key={i} x1={Math.sin(a) * 100} y1={-Math.cos(a) * 100 + 30} x2={Math.sin(a) * 116} y2={-Math.cos(a) * 116 + 30} stroke="#5A5048" strokeWidth={4} />;
        })}
        <line x1={0} y1={0} x2={Math.sin((vu * Math.PI) / 180) * 120} y2={-Math.cos((vu * Math.PI) / 180) * 120} stroke={NOIR} strokeWidth={6} strokeLinecap="round" />
        <circle r={12} fill={NOIR} />
      </g>
      {/* bouton de volume */}
      <g transform={`translate(${X + Wd - 110} ${Y + 106})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = ((-135 + (i / 11) * 270) * Math.PI) / 180;
          return (
            <text key={i} x={Math.sin(a) * 84} y={-Math.cos(a) * 84 + 8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i === 11 ? 26 : 18}
              fill={i <= cran ? (i >= 9 ? ROUGE : JAUNE) : "#6A6474"}>{i}</text>
          );
        })}
        <circle r={58} fill="#0E0D12" stroke="#C9A24A" strokeWidth={5} />
        <circle r={44} fill="#26232C" />
        <line x1={0} y1={0} x2={Math.sin((knobA * Math.PI) / 180) * 50} y2={-Math.cos((knobA * Math.PI) / 180) * 50} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
      </g>
      {/* grille et haut-parleur */}
      <clipPath id="grille"><rect x={X + 30} y={Y + 216} width={Wd - 60} height={Hd - 246} rx={16} /></clipPath>
      <g clipPath="url(#grille)">
        <rect x={X + 30} y={Y + 216} width={Wd - 60} height={Hd - 246} fill="#2A2830" />
        {Array.from({ length: 40 }, (_, i) => (
          <line key={i} x1={X + 30 + i * 30 - 300} y1={Y + 216} x2={X + 30 + i * 30 + 300} y2={Y + Hd} stroke="#34313C" strokeWidth={5} />
        ))}
        <g transform={`translate(${cx} ${cy}) scale(${1 + pulse})`}>
          <circle r={230} fill="#17151B" />
          <circle r={200} fill="#201D25" stroke="#3A3640" strokeWidth={6} />
          <circle r={130} fill="#17151B" stroke="#3A3640" strokeWidth={4} />
        </g>
      </g>
      {/* plaque */}
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse rx={190} ry={122} fill={CREME} stroke="#C9A24A" strokeWidth={6} />
        <text x={0} y={-34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#8A7F70" letterSpacing={8}>NIVEAU</text>
        <text x={0} y={76} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={136} fill={NOIR}>N°{n}</text>
      </g>
      <rect x={X + 60} y={Y + Hd} width={70} height={26} rx={6} fill="#0E0D12" />
      <rect x={X + Wd - 130} y={Y + Hd} width={70} height={26} rx={6} fill="#0E0D12" />
    </g>
  );
};

export const CarteNiveau: React.FC<PlanProps & { n: number; sujet: string; cran: number }> = ({ f, d, n, sujet, cran }) => {
  const kM = ressort(f, 150, 11);
  const kN = sortie(lin(f, 10, 28));
  const c = cran * kN;
  const niveau = Math.min(1, c / 10);
  const fort = f >= 28 && cran >= 10;
  const kS = ressort(f - 20, 260, 12);
  const fs = 60;
  const w = sujet.length * fs * 0.66 + 92;
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(245,197,48,0.16) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%" shake={fort ? 10 : cran >= 7 && f >= 28 ? 4 : 0}>
        <Svg>
          <Ondes f={f - 16} x={540} y={960} s={niveau * 2.6} color={cran >= 10 ? ROUGE : JAUNE} n={3} periode={16 - Math.min(6, cran / 2)} ep={12} />
          <g transform={`translate(0 ${(1 - kM) * -1300})`}>
            <Ampli f={f} n={n} cran={c} niveau={niveau} />
          </g>
          {kS > 0.01 && (
            <g transform={`translate(540 1250) scale(${kS}) rotate(-2)`} opacity={Math.min(1, kS * 2)}>
              <rect x={-w / 2} y={-52} width={w} height={104} rx={18} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={NOIR} letterSpacing={2}>{sujet}</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Niveau 1 : le groupe famille ———

export const Groupe: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const deuxCents = mot(p, "s03", 0);
  const sourdine = mot(p, "s03", 9);
  const rose = mot(p, "s03b", 4);
  const chat = mot(p, "s03b", 7);
  const bonjour = mot(p, "s03b", 9);
  const msgs: Msg[] = [
    { t: -40, kind: "texte", texte: "Coucou !!", heure: "07:02" },
    { t: rose, kind: "rose", heure: "07:03" },
    { t: chat, kind: "chat", heure: "07:03" },
    { t: bonjour, kind: "texte", texte: "Bonjour à tous", heure: "07:04" },
  ];
  const toi: Place = { x: 930, y: 1730, scale: 0.9, facing: -1, pose: withLean(P.tel, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.sournois, look: { x: 0.4, y: 0.4 } }], [bonjour + 4, { ...E.sournois, lid: 0.7, look: { x: 0.4, y: 0.4 } }]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 50%">
        <Svg>
          <GrandTel id="famille" x={460} y={935} w={540} h={690} rot={-3}>
            <ConvFamille w={540} h={690} f={f} msgs={msgs} muet={sourdine} membres="47 MEMBRES · EN SOURDINE" />
          </GrandTel>
          <Pastille x={540} y={488} text="200 MESSAGES / JOUR" color={JAUNE} k={ressort(f - deuxCents, 260, 12)} fs={46} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Tu ignores. Dix fois. » : les notifications tombent, tu les balaies, les DING enflent.
export const Ignore: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ign = mot(p, "s03c", 1);
  const dix = mot(p, "s03c", 2);
  const t0 = Math.max(0, ign - 4);
  const pas = Math.max(3, (d - 6 - t0) / 10);
  const toi: Place = { x: 380, y: 1680, scale: 1.0, facing: 1, pose: withLean(f % 8 < 4 ? P.glisse : P.telHaut, breathe(f)) };
  const k10 = lin(f, t0, d - 4);
  const exprToi = exprAt(f, [[0, { ...E.sournois, look: { x: 0.5, y: -0.3 } }], [dix + 4, { ...E.inquiet, look: { x: 0.6, y: -0.6 } }]]);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 50%" shake={k10 * 6}>
        <Svg>
          {Array.from({ length: 10 }, (_, i) => {
            const t = t0 + i * pas;
            const g = f - t;
            if (g < 0 || g > 16) return null;
            const kx = sortie(lin(g, 6, 14));
            return (
              <g key={i} transform={`translate(${120 + kx * 900} ${560 + (i % 3) * 40}) rotate(${kx * 20})`} opacity={1 - kx}>
                <Bulle w={760} app="FAMILLE" titre="Tata Josiane" texte={["Coucou !!", "Bisous", "Vous avez vu ?", "Il fait beau ici"][i % 4]} c="#25D366" lettre="F" fs={26} />
              </g>
            );
          })}
          {Array.from({ length: 10 }, (_, i) => (
            <Pop key={`d${i}`} f={f - t0 - i * pas} x={[700, 820, 640, 860, 720, 800, 660, 840, 740, 760][i]} y={[1000, 900, 1100, 950, 1150, 880, 1050, 1000, 1150, 960][i]}
              text="DING" color={i >= 7 ? ROUGE : JAUNE} size={40 + i * 9} dur={14} rot={i % 2 ? 10 : -10} />
          ))}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} held={<Telephone s={1.2} />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La réunion : la poche hurle, le patron renverse son café ———

const Tasse: React.FC<{ tilt?: number }> = ({ tilt = 0 }) => (
  <g transform={`rotate(${tilt})`}>
    <path d="M -24 -50 L 24 -50 L 20 0 L -20 0 Z" fill="#F4F4F8" />
    <path d="M 24 -40 Q 44 -34 22 -14" stroke="#F4F4F8" strokeWidth={7} fill="none" />
    <ellipse cx={0} cy={-50} rx={24} ry={6} fill="#6A3E22" />
  </g>
);

export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sonne = mot(p, "s04", 3);
  const mille = mot(p, "s04", 4);
  const s2 = p.s.s04b ?? d;
  const renverse = mot(p, "s04b", 2);
  const blanche = mot(p, "s04b", 8);
  const SIEGE = 1330;
  const toi = assis(300, 0.95, 1, withLean(poseAt(f, FPS, [[0, P.assisTable], [sonne, P.assisSursaut], [s2 + 6, P.assisGene]], 220), breathe(f, 0.6)), SIEGE);
  const exprToi = exprAt(f, [[0, { ...E.concentre, look: { x: 0.7, y: -0.3 } }], [sonne + 1, E.panique], [s2 + 6, E.gene]]);
  const patron: Place = { x: 860, y: 1580, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tasse], [renverse, P.tasseRenverse], [blanche, P.croise]], 220), breathe(f, 0.8)) };
  const exprP = exprAt(f, [[0, { ...E.concentre, look: { x: 0.3, y: 0 } }], [sonne + 3, E.choc], [renverse + 4, E.douleur], [blanche, E.rage]]);
  const poche = jointWorld(toi, "hip");
  const tilt = f >= renverse ? Math.min(120, (f - renverse) * 18) : 0;
  const tache = ressort(f - renverse - 4, 260, 12);
  const torse = jointWorld(patron, "shoulder");
  const hanche = jointWorld(patron, "hip");
  const ondes = f >= sonne ? 1 : 0;
  return (
    <AbsoluteFill>
      <Bureau floorY={1580} blur={14} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 55%" shake={f >= sonne && f < s2 ? 16 : f >= renverse && f < renverse + 8 ? 8 : 0}>
        <Svg>
          {/* tableau de réunion */}
          <rect x={560} y={560} width={420} height={300} rx={12} fill="#F4F4F8" stroke="#9BA3B5" strokeWidth={8} />
          <polyline points="600,800 680,760 760,780 840,690 930,640" stroke={VERT} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={770} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={NOIR}>OBJECTIFS 2027</text>
          <Ondes f={f - sonne} x={poche.x + 40} y={poche.y - 40} s={ondes * 2.2} color={ROUGE} n={4} periode={14} ep={14} />
          <g>
            <rect x={toi.x - 120} y={SIEGE + 8} width={150} height={20} rx={8} fill="#2A2E3A" />
            <rect x={toi.x - 130} y={SIEGE - 190} width={22} height={210} rx={10} fill="#2A2E3A" />
            <rect x={toi.x - 60} y={SIEGE + 28} width={16} height={1580 - SIEGE - 28} fill="#22252F" />
          </g>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <rect x={150} y={1350} width={420} height={26} rx={6} fill="#6A5040" />
          <rect x={170} y={1376} width={22} height={204} fill="#4A3426" />
          <rect x={528} y={1376} width={22} height={204} fill="#4A3426" />
          <Perso p={patron} look={PATRON} expr={exprP} blink={blinkAt(f, 4)} held={tilt < 100 ? <Tasse tilt={-tilt} /> : undefined} />
          {tache > 0.01 && (
            <g transform={`translate(${(torse.x + hanche.x) / 2} ${(torse.y * 0.6 + hanche.y * 0.4)}) scale(${tache})`}>
              <path d="M -50 -20 Q -30 -60 10 -46 Q 60 -40 50 0 Q 60 40 10 50 Q -30 60 -40 30 Q -70 10 -50 -20 Z" fill="#6A3E22" />
              <circle cx={56} cy={-46} r={10} fill="#6A3E22" />
              <circle cx={-60} cy={44} r={8} fill="#6A3E22" />
            </g>
          )}
          <Pop f={f - mille} x={330} y={760} text="×1 024" color={ROUGE} size={110} dur={50} rot={-6} />
          <Pop f={f - sonne} x={160} y={1030} text="DRIIING" color={JAUNE} size={60} dur={30} rot={-12} />
          <Pop f={f - renverse - 4} x={760} y={1040} text="SPLASH" color="#C98A5A" size={70} dur={34} rot={8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Niveau 2 : les applis ———

const NOTIFS: { app: string; titre: string; texte: string; c: string; l: string }[] = [
  { app: "BANQUE", titre: "Nouveau relevé", texte: "Ton solde a changé.", c: "#2A6FDB", l: "€" },
  { app: "MÉTÉO", titre: "Pluie à 15 h", texte: "Prends un parapluie !", c: "#F5A623", l: "M" },
  { app: "PROMO", titre: "−20 % sur les chaussettes", texte: "Aujourd'hui seulement !!", c: "#E85D2A", l: "%" },
];

export const Applis: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const times = [mot(p, "s05", 1), mot(p, "s05", 3), mot(p, "s05", 4)];
  const s2 = p.s.s05b ?? d;
  const tout = mot(p, "s05b", 2);
  const toi: Place = { x: 920, y: 1730, scale: 0.9, facing: -1, pose: withLean(f >= s2 && f % 8 < 4 ? P.glisse : P.telHaut, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.neutre, look: { x: 0.6, y: -0.3 } }], [times[2], { ...E.sournois, look: { x: 0.6, y: -0.3 } }], [tout + 6, E.fier]]);
  const kSw = (i: number) => sortie(lin(f, s2 + 2 + i * 4, s2 + 12 + i * 4));
  const pluie = Array.from({ length: 8 }, (_, i) => s2 + 14 + i * Math.max(2, (d - s2 - 20) / 8));
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 50%">
        <Svg>
          <GrandTel id="applis" x={440} y={900} w={560} h={760} rot={-3}>
            <defs>
              <linearGradient id="fondVerrou" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2B3A6E" />
                <stop offset="1" stopColor="#5A3E7A" />
              </linearGradient>
            </defs>
            <rect width={560} height={760} fill="url(#fondVerrou)" />
            <text x={280} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130} fill="#FFFFFF">14:07</text>
            {NOTIFS.map((n, i) => {
              const k = ressort(f - times[i], 300, 14);
              if (k <= 0.01) return null;
              const sw = kSw(2 - i);
              return (
                <g key={i} transform={`translate(${30 + sw * 620} ${230 + i * 150 + (1 - k) * -80})`} opacity={Math.min(1, k * 2) * (1 - sw)}>
                  <Bulle w={500} app={n.app} titre={n.titre} texte={n.texte} c={n.c} lettre={n.l} fs={28} />
                </g>
              );
            })}
            {pluie.map((t, i) => {
              const g = f - t;
              if (g < 0 || g > 12) return null;
              const kx = sortie(lin(g, 4, 11));
              return (
                <g key={`p${i}`} transform={`translate(${30 + kx * 620} ${260 + (i % 4) * 110})`} opacity={1 - kx}>
                  <Bulle w={500} app={["SPORT", "LIVRAISON", "JEU", "BANQUE"][i % 4]} titre={["Tu n'as pas bougé !", "Ton colis arrive", "Tes vies sont pleines", "Alerte solde"][i % 4]}
                    texte="Touche pour voir." c={["#2FB357", "#8E44AD", "#E1306C", "#2A6FDB"][i % 4]} lettre={["S", "L", "J", "€"][i % 4]} fs={28} />
                </g>
              );
            })}
          </GrandTel>
          <Pastille x={460} y={1360} text="IGNORÉE" color={ROUGE} k={f >= s2 ? ressort(f - s2 - 4, 260, 12) : 0} fs={46} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le métro : un million de fois plus fort ———

const Fissures: React.FC<{ k: number; x: number; y: number; seed: string }> = ({ k, x, y, seed }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y})`} stroke="#E8F4FF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + random(`${seed}a${i}`);
        const l = (120 + random(`${seed}l${i}`) * 160) * k;
        const mx = Math.cos(a + 0.3) * l * 0.5;
        const my = Math.sin(a + 0.3) * l * 0.5;
        return <path key={i} d={`M 0 0 L ${mx} ${my} L ${Math.cos(a) * l} ${Math.sin(a) * l}`} />;
      })}
    </g>
  );
};

export const MetroPlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const million = mot(p, "s05c", 6);
  const metroW = mot(p, "s05c", 13);
  const s2 = p.s.s05d ?? d;
  const vitres = mot(p, "s05d", 1);
  const oreilles = mot(p, "s05d", 7);
  const sonne = mot(p, "s05c", 4);
  const toi: Place = { x: 540, y: 1600, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [sonne, P.surpris], [s2 + 6, P.oreilles]], 220), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.neutre, look: { x: 0.4, y: 0.2 } }], [sonne + 1, E.ebahi], [million + 4, E.panique]]);
  const gauche: Place = { x: 170, y: 1590, scale: 0.92, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.croise], [oreilles - 4, P.oreilles]], 200), breathe(f)) };
  const droite: Place = { x: 900, y: 1600, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [oreilles, P.oreilles]], 200), breathe(f)) };
  const exprV = exprAt(f, [[0, E.neutre], [sonne + 3, E.choc], [oreilles, E.douleur]]);
  const poche = jointWorld(toi, "hip");
  const fort = f >= sonne;
  return (
    <AbsoluteFill>
      <Metro defile={(o + f) * 18} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 55%" shake={fort ? (f >= million ? 18 : 8) : 0}>
        <Svg>
          <Fissures k={sortie(lin(f, vitres, vitres + 8))} x={250} y={800} seed="v1" />
          <Fissures k={sortie(lin(f, vitres + 4, vitres + 12))} x={820} y={760} seed="v2" />
          <Perso p={gauche} look={PASSAGERE} expr={exprV} blink={blinkAt(f, 5)} />
          <Perso p={droite} look={PASSAGER} expr={exprV} blink={blinkAt(f, 7)} held={f < oreilles ? <Telephone s={1.1} /> : undefined} />
          <Ondes f={f - sonne} x={poche.x + 30} y={poche.y - 20} s={fort ? (f >= million ? 3.2 : 1.6) : 0} color={ROUGE} n={4} periode={12} ep={16} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <rect x={360} y={480} width={30} height={1120} rx={15} fill="#B8C2D4" />
          <rect x={368} y={480} width={8} height={1120} rx={4} fill="#EEF2FA" opacity={0.8} />
          <Pop f={f - million} x={540} y={700} text="×1 048 576" color={ROUGE} size={110} dur={60} rot={-4} />
          <Pop f={f - metroW} x={300} y={1130} text="DRIIING" color={JAUNE} size={64} dur={26} rot={-10} />
        </Svg>
      </Camera>
      {f >= vitres && f < vitres + 3 && <Flash f={f - vitres} dur={3} />}
    </AbsoluteFill>
  );
};

// ——— Niveau 3 : la nuit, le congélateur ———

export const Congel: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const caches = mot(p, "s06", 1);
  const congel = mot(p, "s06", 5);
  const s2 = p.s.s06b ?? d;
  const explose = mot(p, "s06b", 6);
  const ouvert = f >= caches && f < congel + 10;
  const vib = f >= s2 ? lin(f, s2, explose, 1, 8) : 0;
  const dx = f < explose && vib > 0 ? (random(`cg${f}`) - 0.5) * vib * 2 : 0;
  const boom = f - explose;
  const toi: Place = {
    x: boom >= 0 ? 700 + Math.min(80, boom * 10) : 640, y: 1600, scale: 1.0, facing: -1,
    pose: withLean(poseAt(f, FPS, [[0, P.tel], [caches, P.range], [congel + 10, P.fier], [s2 + 4, { ...P.debout, head: 8 }], [explose, P.recule]], 220), breathe(f)),
  };
  const exprToi = exprAt(f, [[0, E.sournois], [congel + 10, E.fier], [s2 + 4, { ...E.inquiet, look: { x: -0.7, y: 0 } }], [explose, E.panique]]);
  const kHeure = ressort(f - s2, 260, 12);
  return (
    <AbsoluteFill>
      <Cuisine blur={16} />
      <AbsoluteFill style={{ background: "rgba(10,14,40,0.35)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="35% 50%" shake={boom >= 0 && boom < 14 ? 22 : 0}>
        <Svg>
          <ellipse cx={330} cy={1000} rx={330} ry={500} fill="#DDEBFF" opacity={0.12} style={{ filter: "blur(30px)" }} />
          <g transform={`translate(${dx} 0)`}>
            <rect x={140} y={560} width={380} height={1020} rx={24} fill="#C9D1DC" />
            <rect x={160} y={880} width={340} height={680} rx={14} fill="#E6ECF4" />
            <rect x={470} y={1000} width={14} height={180} rx={7} fill="#8A93A0" />
            {/* intérieur du congélateur */}
            <rect x={160} y={580} width={340} height={280} rx={14} fill="#BFE0F5" />
            {f >= congel && boom < 0 && <g transform="translate(330 760) rotate(90)"><rect x={-24} y={-43} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} /></g>}
            {f >= congel && boom < 0 && <Ondes f={f - s2} x={330} y={720} s={vib / 8} color={ROUGE} n={3} periode={12} />}
          </g>
          {/* porte du congélateur */}
          {boom < 0 && !ouvert && (
            <g transform={`translate(${dx} 0)`}>
              <rect x={160} y={580} width={340} height={280} rx={14} fill="#DDE4EE" />
              <rect x={470} y={660} width={14} height={120} rx={7} fill="#8A93A0" />
              <text x={330} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#7A8494">−18 °C</text>
            </g>
          )}
          {ouvert && <path d="M 160 580 L 60 610 L 60 830 L 160 860 Z" fill="#B4BDC8" />}
          {boom >= 0 && boom < 40 && (
            <g transform={`translate(${330 + boom * 22} ${720 - boom * 26 + boom * boom * 0.9}) rotate(${boom * 24})`}>
              <rect x={-170} y={-140} width={340} height={280} rx={14} fill="#DDE4EE" />
            </g>
          )}
          {boom >= 0 && Array.from({ length: 14 }, (_, i) => {
            const a = -Math.PI * 0.9 + random(`gl${i}`) * Math.PI * 1.2;
            const v = 22 + random(`gv${i}`) * 26;
            const x = 330 + Math.cos(a) * v * boom;
            const y = 720 + Math.sin(a) * v * boom + boom * boom * 1.2;
            if (y > 1900) return null;
            return <rect key={i} x={x - 22} y={y - 22} width={44} height={44} rx={8} fill="#DFF4FF" stroke="#8FC4F5" strokeWidth={4} transform={`rotate(${boom * 20 + i * 30} ${x} ${y})`} />;
          })}
          {boom >= 0 && <Ondes f={boom} x={330} y={720} s={3.2} color={ROUGE} n={4} periode={12} ep={16} />}
          <Perso p={toi} look={TOI_PYJ} expr={exprToi} blink={blinkAt(f, 3)} held={f < congel ? <Telephone s={1.2} /> : undefined} />
          <Impact f={boom} x={330} y={720} s={2.4} />
          <Pastille x={800} y={600} text="3:00" color={CYAN} k={f >= s2 ? kHeure : 0} fs={64} />
          <Pop f={boom} x={560} y={560} text="BOUM" color={ROUGE} size={120} dur={40} rot={-6} />
        </Svg>
      </Camera>
      {boom >= 0 && boom < 4 && <Flash f={boom} dur={4} />}
    </AbsoluteFill>
  );
};

// ——— La rue : toutes les alarmes ———

const Voiture: React.FC<{ x: number; y: number; c: string; f: number; on: boolean; phase: number }> = ({ x, y, c, f, on, phase }) => {
  const cl = on && Math.floor((f + phase) / 5) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={170} ry={16} fill="#000" opacity={0.4} />
      <path d="M -160 -20 L -150 -70 Q -140 -84 -110 -86 L -70 -86 L -40 -140 Q -30 -150 0 -150 L 70 -150 Q 96 -150 110 -130 L 130 -88 Q 160 -84 166 -60 L 166 -20 Z" fill={c} />
      <path d="M -30 -132 L 2 -132 L 2 -92 L -60 -92 Z M 18 -132 L 70 -132 Q 86 -130 94 -116 L 106 -92 L 18 -92 Z" fill="#9EC4E8" opacity={0.7} />
      <circle cx={-100} cy={-14} r={34} fill="#14121A" />
      <circle cx={100} cy={-14} r={34} fill="#14121A" />
      <circle cx={-100} cy={-14} r={14} fill="#6A6E7A" />
      <circle cx={100} cy={-14} r={14} fill="#6A6E7A" />
      <rect x={150} y={-74} width={18} height={20} rx={4} fill={cl ? "#FFB020" : "#7A5A20"} />
      <rect x={-166} y={-70} width={16} height={18} rx={4} fill={cl ? "#FFB020" : "#7A5A20"} />
      {cl && <circle cx={160} cy={-64} r={60} fill="#FFB020" opacity={0.35} style={{ filter: "blur(10px)" }} />}
      {cl && <circle cx={-158} cy={-60} r={60} fill="#FFB020" opacity={0.35} style={{ filter: "blur(10px)" }} />}
    </g>
  );
};

export const RuePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const alarmes = mot(p, "s07", 9);
  const kV = ressort(f - 2, 220, 12);
  return (
    <AbsoluteFill>
      <Rue moment="nuit" blur={10} />
      <Camera f={f} d={d} from={1.04} to={1.0} origin="50% 60%" shake={12}>
        <Svg>
          <Ondes f={f} x={540} y={300} s={4.5} color={ROUGE} n={4} periode={14} ep={16} />
          {[[200, "#C8413B", 0], [560, "#306CD8", 3], [920, "#E8E2D2", 6], [380, "#3E9A5A", 2], [760, "#D49A2E", 5]].map(([x, c, ph], i) => (
            <g key={i} transform={i >= 3 ? "translate(0 260) scale(1)" : ""}>
              <Voiture x={x as number} y={1500} c={c as string} f={f} on={f >= alarmes - 6 + i * 2} phase={ph as number} />
            </g>
          ))}
          {kV > 0.01 && (
            <g transform={`translate(540 760) scale(${kV}) rotate(-4)`}>
              <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill={ROUGE} stroke={NOIR} strokeWidth={16} paintOrder="stroke fill">×137</text>
              <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={ROUGE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">MILLIARDS</text>
            </g>
          )}
          {Array.from({ length: 5 }, (_, i) => (
            <Pop key={i} f={f - alarmes - i * 5} x={[180, 880, 330, 760, 540][i]} y={[1240, 1220, 1080, 1060, 1180][i]} text="WIOU WIOU" color={i % 2 ? "#FFB020" : JAUNE} size={50} dur={26} rot={i % 2 ? 8 : -8} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le palier : les voisins en pyjama ———

export const Palier: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sonnent = mot(p, "s07b", 2);
  const tous = mot(p, "s07b", 6);
  const pyj = mot(p, "s07b", 8);
  const toi: Place = { x: 230, y: 1620, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.gene], [pyj, P.pleure]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, E.gene], [pyj, E.sanglots]]);
  const voisins: { look: Look; x: number; sc: number; t: number }[] = [
    { look: VOISIN, x: 520, sc: 0.95, t: 0 },
    { look: MAMIE, x: 710, sc: 0.85, t: tous - 6 },
    { look: VOISINE, x: 880, sc: 0.9, t: tous },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A3150 0%, #4A3E5E 70%, #2A2232 100%)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="40% 55%">
        <Svg>
          <rect x={0} y={1620} width={1080} height={300} fill="#2A2232" />
          <rect x={0} y={1590} width={1080} height={30} fill="#3A2E42" />
          <rect x={620} y={560} width={300} height={70} rx={8} fill="#F6C76A" opacity={0.5} />
          <ellipse cx={770} cy={600} rx={260} ry={120} fill="#F6C76A" opacity={0.12} style={{ filter: "blur(30px)" }} />
          {/* porte ouverte */}
          <rect x={40} y={760} width={380} height={860} fill="#1A1622" />
          <rect x={20} y={740} width={420} height={30} fill="#5E4A3E" />
          <rect x={20} y={740} width={24} height={880} fill="#5E4A3E" />
          <rect x={416} y={740} width={24} height={880} fill="#5E4A3E" />
          <path d="M 440 770 L 520 800 L 520 1590 L 440 1620 Z" fill="#7A5E4A" />
          <circle cx={505} cy={1180} r={10} fill="#C9A24A" />
          {/* sonnette */}
          <rect x={470} y={1100} width={36} height={50} rx={8} fill="#C9CEDC" />
          <Pop f={f - sonnent} x={560} y={1060} text="DRING" color={JAUNE} size={60} dur={24} rot={-8} />
          <Pop f={f - sonnent - 8} x={600} y={980} text="DRING" color={JAUNE} size={70} dur={24} rot={8} />
          <Perso p={toi} look={TOI_PYJ} expr={exprToi} blink={blinkAt(f, 2)} />
          {voisins.map((v, i) => {
            const k = ressort(f - v.t, 220, 13);
            if (k <= 0.01) return null;
            const pl: Place = { x: v.x + (1 - k) * 300, y: 1620, scale: v.sc, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.croise], [v.t + 14 + i * 4, P.poing]], 200), breathe(f + i * 9)) };
            return <Perso key={i} p={pl} look={v.look} expr={i === 1 ? E.rage : { ...E.rage, look: { x: 0.2, y: 0.1 } }} blink={blinkAt(f, 6 + i)} />;
          })}
        </Svg>
      </Camera>
      <Tampon f={f - pyj} text="TOUS EN PYJAMA" color={ROUGE} x={700} y={640} angle={-6} size={70} />
    </AbsoluteFill>
  );
};

// ——— La lecture : la conversation défile, et le dernier message ———

export const Lecture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ouvres = mot(p, "s08", 4);
  const s2 = p.s.s08b ?? d;
  const dernier = mot(p, "s08b", 7);
  const s3 = p.s.s08c ?? d;
  const kTel = ressort(f - ouvres + 6, 200, 13);
  const kinds: Msg["kind"][] = ["rose", "chat", "chaine", "texte", "rose", "chat", "texte", "chaine", "rose", "chat"];
  const debut = ouvres + 4;
  const finDefile = Math.max(debut + 20, dernier - 4);
  const pas = (finDefile - debut) / kinds.length;
  const msgs: Msg[] = kinds.map((k, i) => ({ t: debut + i * pas, kind: k, texte: ["Bisous !!", "Il fait froid", "Vous avez vu ?"][i % 3], heure: `0${Math.min(2, Math.floor(i / 4))}:${String(10 + i * 4).padStart(2, "0")}` }));
  msgs.push({ t: s3 - 2, kind: "texte", texte: "Vous dormez ?", heure: "03:00" });
  const toi: Place = { x: 940, y: 1730, scale: 0.9, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [s3 + 4, P.recule]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.gene, look: { x: 0.4, y: 0.4 } }], [ouvres + 6, LIT], [s2, { ...SOULAGE }], [s3 + 2, E.ebahi], [s3 + 22, E.rage]]);
  const ondes = 1 - lin(f, ouvres, finDefile);
  const kZ = ressort(f - s3, 260, 11);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.08} origin="45% 45%">
        <Svg>
          <Ondes f={f} x={460} y={900} s={ondes * 3} color={ROUGE} n={4} periode={14} ep={14} />
          <GrandTel id="lecture" x={440} y={940} w={540} h={700} rot={-2} k={kTel}>
            <ConvFamille w={540} h={700} f={f} msgs={msgs} membres="47 MEMBRES" />
          </GrandTel>
          {f >= s2 && f < s3 && <Pastille x={460} y={490} text="SILENCE" color={VERT} k={ressort(f - s2, 260, 12)} fs={50} />}
          {kZ > 0.01 && (
            <g transform={`translate(450 1160) scale(${kZ}) rotate(-3)`}>
              <rect x={-330} y={-80} width={660} height={160} rx={40} fill="#FFFFFF" stroke={CYAN} strokeWidth={8} />
              <AvatarTata x={-380} y={30} r={52} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={NOIR}>Vous dormez ?</text>
              <text x={300} y={66} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#8A8E9A">03:00</text>
            </g>
          )}
          <Perso p={toi} look={TOI_PYJ} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} ecran="#FFFFFF" lueur={0.35} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : « Non, Tata. Tout l'immeuble est debout. » (même cadrage que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const non = mot(p, "s09", 0);
  const expr = parle(f, non, mot(p, "s09", 6) + 8, exprAt(f, [[0, E.rage]]));
  const pose = withLean(poseAt(f, FPS, [[0, P.telHaut], [non, P.poing]], 200), breathe(f));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin={`${(fenetreCentre().x / 1080) * 100}% ${(fenetreCentre().y / 1920) * 100}%`}>
        <Immeuble f={f} ondes={0} mode="poing" expr={expr} pose={pose} />
      </Camera>
    </AbsoluteFill>
  );
};

