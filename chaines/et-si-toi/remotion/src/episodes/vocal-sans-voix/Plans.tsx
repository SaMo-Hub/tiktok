import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Confettis, Flash } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { finMotT, motT } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
// Début (frame locale) du mot de la scène `id` qui commence par `t`.
const w = (p: PlanProps, id: string, t: string, occ = 0) => motT(id, t, occ) - p.o;
const wf = (p: PlanProps, id: string, t: string, occ = 0) => finMotT(id, t, occ) - p.o;

const PECHE = C.liserePeche;
const FROID = C.lisereFroid;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const TEAL = "#2A7A6A";
const R = BONES.headR;
const E = EXPRESSIONS;
const PARLE: Expression = { eyes: "arc", browY: -0.06, browTilt: -6, mouth: "ovale", fx: { joues: true } };
const RACONTE: Expression = { eyes: "arc", browY: -0.1, browTilt: -10, mouth: "sourire" };
const COMPTE: Expression = { ...E.concentre, fx: { sueur: true }, look: { x: 0.6, y: 0.6 } };
const MUET: Expression = { ...E.panique, mouth: "o", fx: { sueur: true, eclat: true } };
const ECOUTE: Expression = { eyes: "rond", browY: -0.06, browTilt: -4, mouth: "trait", look: { x: 1, y: -0.1 } };
const JOIE_LARMES: Expression = { ...E.sanglots, mouth: "sourire", fx: { larmes: "coule", joues: true } };
const RECRUTE: Expression = { eyes: "arc", browY: -0.04, browTilt: -4, mouth: "sourire" };

const parle = (f: number, a: number, b: number, e: Expression, vite = 3): Expression =>
  f >= a && f < b && Math.floor((f - a) / vite) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : e.mouth === "o" ? "ovale" : "o" } : e;

const duree = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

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

// ——— Personnages ———

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const RIM_G: Rim[] = [{ dx: 10, dy: -7, color: "#7A86A8" }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_J: Look = { outfit: "costume", rims: RIM_TOI };
const MERE: Look = { outfit: "pull", rims: RIM_F, cheveux: { couleur: "#9C98A4", style: "carre" } };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_F, tete: <Casquette /> };
const BOULANGERE: Look = { outfit: "blouse", rims: RIM_F, cheveux: { couleur: "#B8742E", style: "chignon" } };
const RECRUTEUSE: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#2A1E18", style: "carre" }, tete: <Lunettes /> };
const PASSANT: Look = { outfit: "costume", rims: RIM_G };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);

const P = {
  debout: POSES.debout,
  vocal: { ...POSES.debout, lean: 2, head: -4, armBack: [-14, 8], armFront: [58, 98] },
  vocal2: { ...POSES.debout, lean: 4, head: -8, armBack: [-40, 50], armFront: [58, 98] },
  tient: { ...POSES.debout, lean: 2, head: 6, armBack: [-12, 8], armFront: [40, 60] },
  surpris: { ...POSES.debout, lean: -6, head: -6, armBack: [-30, 20], armFront: [60, 70] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  joues: { ...POSES.debout, lean: -4, head: -4, armBack: [-30, 150], armFront: [30, 150] },
  bouscule: { ...POSES.debout, lean: -18, head: -16, armBack: [-110, 30], armFront: [100, 40] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  pointe: { ...POSES.debout, lean: 4, head: 0, armBack: [-20, 14], armFront: [88, 4] },
  regarde: { ...POSES.debout, lean: -4, head: -14, armBack: [-14, 8], armFront: [14, 8] },
  mime: { ...POSES.debout, lean: 2, head: 4, armBack: [-88, 6], armFront: [88, -6] },
  mime2: { ...POSES.debout, lean: -2, head: -2, armBack: [-96, -10], armFront: [96, 10] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-12, 8], armFront: [30, 140] },
  rire: { ...POSES.debout, lean: 12, head: 14, armBack: [20, 80], armFront: [58, 98] },
  raconte: { ...POSES.debout, lean: -4, head: -6, armBack: [-130, 30], armFront: [58, 98] },
  tend: { ...POSES.debout, lean: 6, head: 2, armBack: [-14, 8], armFront: [80, 6] },
  assis: POSES.assis,
  assisParle: { ...POSES.assis, lean: -2, head: -4, armBack: [20, 50], armFront: [70, 60] },
  assisMain: { ...POSES.assis, lean: 0, head: -2, armBack: [20, 50], armFront: [80, 20] },
  assisPanique: { ...POSES.assis, lean: -10, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  assisEcoute: { ...POSES.assis, lean: 6, head: 8, armBack: [20, 50], armFront: [40, 60] },
  assisJoie: { ...POSES.assis, lean: -8, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  assisGeste: { ...POSES.assis, lean: -4, head: -6, armBack: [20, 50], armFront: [110, 40] },
} satisfies Record<string, Pose>;

// ——— Habillages communs ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42, rot = 0 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.0;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={lin(f, dur - 8, dur, 1, 0)} transform={`translate(${x} ${yy}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};
const Fixe: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; fin?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, rot = 0, fin }) => {
  if (f < 0) return null;
  const k = ressort(f, 320, 11);
  const op = Math.min(1, f / 3) * (fin !== undefined ? lin(f, fin, fin + 5, 1, 0) : 1);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>{text}</text>
  );
};
const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const wd = text.length * size * 0.64 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-wd / 2} y={-h / 2} width={wd} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.88)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const FondSchema: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1E2A4E 0%, #121A34 60%, #0A0E1E 100%)" }}>
    <Svg>
      {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 96} y1={0} x2={i * 96} y2={H} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
      {Array.from({ length: 21 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 96} x2={W} y2={i * 96} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
    </Svg>
  </AbsoluteFill>
);

// Bulle de parole (SVG), queue vers (qx, qy) relatif au centre.
const Bulle: React.FC<{ x: number; y: number; k: number; lignes: string[]; size?: number; qx?: number; qy?: number; fond?: string; couleur?: string; rot?: number }> = ({ x, y, k, lignes, size = 56, qx = -120, qy = 160, fond = CREME, couleur = "#1F2A44", rot = 0 }) => {
  if (k <= 0.01) return null;
  const lw = Math.max(...lignes.map((l) => l.length)) * size * 0.6 + size * 1.2;
  const lh = lignes.length * size * 1.15 + size * 0.9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d={`M ${qx * 0.25 - 30} ${lh / 2 - 10} L ${qx} ${qy} L ${qx * 0.25 + 30} ${lh / 2 - 10} Z`} fill={fond} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={size * 0.7} fill={fond} stroke={NOIR} strokeWidth={6} />
      <path d={`M ${qx * 0.25 - 26} ${lh / 2 - 4} L ${qx * 0.25 + 26} ${lh / 2 - 4}`} stroke={fond} strokeWidth={10} />
      {lignes.map((l, i) => (
        <text key={i} x={0} y={-lh / 2 + size * 0.45 + (i + 1) * size * 1.08} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={couleur}>{l}</text>
      ))}
    </g>
  );
};

// Bulle vide (aucun son ne sort) : trois points gris.
const BulleVide: React.FC<{ x: number; y: number; k: number; f: number; qx?: number; qy?: number }> = ({ x, y, k, f, qx = -110, qy = 150 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M ${qx * 0.25 - 24} 50 L ${qx} ${qy} L ${qx * 0.25 + 24} 50 Z`} fill="#5A5A66" stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-150} y={-70} width={300} height={140} rx={70} fill="#5A5A66" stroke={NOIR} strokeWidth={6} />
      {[-70, 0, 70].map((dx, i) => <circle key={i} cx={dx} cy={0} r={18} fill="#9A9AA8" opacity={0.4 + 0.6 * (Math.floor(f / 6) % 3 === i ? 1 : 0)} />)}
    </g>
  );
};

// Horloge à chiffres.
const Horloge: React.FC<{ x: number; y: number; k: number; texte: string; color?: string; s?: number }> = ({ x, y, k, texte, color = "#FF5A5A", s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-150} y={-66} width={300} height={132} rx={26} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
      <text y={38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={color} style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{texte}</text>
    </g>
  );
};

// Nuage « pouf ».
const Pouf: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#D8D4E4" }) => {
  if (f < 0 || f > 22) return null;
  const k = lin(f, 0, 22);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const r = 20 + 70 * k;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r - 20 * k} r={34 * (1 - k * 0.5)} fill={color} />;
      })}
    </g>
  );
};

// Téléphone tenu à plat devant la bouche (repère de la main).
const TelMain: React.FC<{ rot?: number; rec?: boolean; f?: number }> = ({ rot = -62, rec = false, f = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-28} y={-54} width={56} height={108} rx={11} fill="#22222C" stroke="#55556A" strokeWidth={4} />
    <rect x={-22} y={-46} width={44} height={88} rx={6} fill="#2E4870" />
    {rec && <circle cx={0} cy={26} r={11} fill="#FF4A4A" opacity={0.6 + 0.4 * Math.sin(f / 3)} />}
  </g>
);

// Forme d'onde (barres) ; prog = part déjà lue (allumée).
const Onde: React.FC<{ x: number; y: number; n: number; larg: number; haut: number; f: number; prog?: number; vivant?: boolean; c?: string; c0?: string; graine?: string }> = ({ x, y, n, larg, haut, f, prog = 1, vivant = false, c = CYAN, c0 = "#5A6A7A", graine = "o" }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }).map((_, i) => {
      const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + random(`${graine}${i}`) * 3));
      const v = vivant ? 0.3 + 0.7 * random(`${graine}${i}-${Math.floor(f / 2)}`) : 1;
      const h = Math.max(10, haut * base * v);
      const bx = (i / n) * larg;
      return <rect key={i} x={bx} y={-h / 2} width={(larg / n) * 0.55} height={h} rx={4} fill={i / n < prog ? c : c0} />;
    })}
  </g>
);

// Bulle d'enregistrement flottante : point rouge, onde vivante, chrono (rouge au-delà d'une minute), puis « ENVOYÉ ».
const Enreg: React.FC<{ x: number; y: number; k: number; sec: number; f: number; envoye?: number; s?: number }> = ({ x, y, k, sec, f, envoye = -1, s = 1 }) => {
  if (k <= 0.01) return null;
  const trop = sec >= 60;
  const ke = envoye >= 0 ? lin(envoye, 0, 6) : 0;
  const part = envoye >= 0 ? lin(envoye, 14, 26) : 0;
  const coul = trop ? "#FF4A4A" : "#F4F4F8";
  return (
    <g transform={`translate(${x} ${y - 260 * part}) scale(${k * s * (1 - part * 0.5)})`} opacity={1 - part}>
      <rect x={-270} y={-92} width={540} height={184} rx={92} fill="#000" opacity={0.35} transform="translate(10 14)" />
      <rect x={-270} y={-92} width={540} height={184} rx={92} fill={trop ? "#3A1A22" : "#18202C"} stroke={trop ? "#FF4A4A" : "#3A4A5E"} strokeWidth={8} />
      {ke < 1 && (
        <g opacity={1 - ke}>
          <circle cx={-196} cy={0} r={30} fill="#FF4A4A" opacity={0.55 + 0.45 * Math.abs(Math.sin(f / 5))} />
          <Onde x={-148} y={0} n={12} larg={170} haut={96} f={f} vivant c={trop ? "#FF8A8A" : CYAN} c0={trop ? "#FF8A8A" : CYAN} graine="rec" />
          <text x={140} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={coul} style={trop ? { filter: "drop-shadow(0 0 14px #FF3A3A)" } : undefined}>{duree(sec)}</text>
        </g>
      )}
      {ke > 0 && (
        <g opacity={ke}>
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={trop ? "#FF8A8A" : VERT}>ENVOYÉ ✓</text>
        </g>
      )}
    </g>
  );
};

// Mots qui tombent de la bouche et se cassent par terre.
const MotsTombent: React.FC<{ f: number; x: number; y: number; sol: number; texte: string; size?: number }> = ({ f, x, y, sol, texte, size = 84 }) => {
  if (f < 0) return null;
  return (
    <g>
      {texte.split("").map((ch, i) => {
        if (ch === " ") return null;
        const t = f - i * 3;
        if (t < 0) return null;
        const vx = 5 + i * 1.6;
        const vy = -9;
        const g = 1.5;
        let px = x + vx * t;
        let py = y + vy * t + 0.5 * g * t * t;
        const tSol = (-vy + Math.sqrt(vy * vy + 2 * g * (sol - y))) / g;
        const pose = t >= tSol;
        if (pose) {
          px = x + vx * tSol;
          py = sol;
        }
        const rot = pose ? (i % 2 ? 1 : -1) * (40 + (i % 3) * 20) : t * 4 * (i % 2 ? 1 : -1);
        const op = pose ? lin(t - tSol, 30, 50, 1, 0) : 1;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${rot})`} opacity={op}>
            <text y={pose ? -6 : size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={pose ? "#A8A4B4" : CREME} stroke={NOIR} strokeWidth={size * 0.14} paintOrder="stroke fill">{ch}</text>
            {pose && <path d={`M ${-size * 0.2} ${-size * 0.7} L ${size * 0.05} ${-size * 0.35} L ${-size * 0.1} ${-size * 0.1}`} stroke={NOIR} strokeWidth={6} fill="none" />}
          </g>
        );
      })}
      {texte.split("").map((ch, i) => {
        if (ch === " ") return null;
        const t = f - i * 3;
        const vy = -9;
        const g = 1.5;
        const tSol = (-vy + Math.sqrt(vy * vy + 2 * g * (sol - y))) / g;
        return <Pouf key={`p${i}`} f={t - tSol} x={x + (5 + i * 1.6) * tSol} y={sol - 10} s={0.45} color="#B8B4C4" />;
      })}
    </g>
  );
};

// La voix qui s'envole (sens = 1) ou qui revient dans la bouche (sens = -1).
const Voix: React.FC<{ f: number; x: number; y: number; sens?: 1 | -1; dur?: number }> = ({ f, x, y, sens = 1, dur = 30 }) => {
  if (f < 0 || f > dur) return null;
  const k0 = lin(f, 0, dur);
  const k = sens === 1 ? k0 : 1 - k0;
  const px = x + 640 * k;
  const py = y - 520 * k - 120 * Math.sin(k * Math.PI);
  const sc = 1 - 0.45 * k;
  const op = sens === 1 ? lin(f, dur - 8, dur, 1, 0) : lin(f, 0, 6);
  return (
    <g transform={`translate(${px} ${py}) rotate(${-20 + 30 * Math.sin(f / 3)}) scale(${sc})`} opacity={op}>
      <path d="M -120 0 C -90 -40 -60 40 -30 0 C 0 -40 30 40 60 0 C 90 -40 120 40 150 0" stroke={JAUNE} strokeWidth={18} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${JAUNE})` }} />
      <text x={20} y={-46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={JAUNE} stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">TA VOIX</text>
    </g>
  );
};

// Sablier ; k = sable déjà tombé.
const Sablier: React.FC<{ x: number; y: number; s: number; k: number; f: number }> = ({ x, y, s, k, f }) => {
  if (s <= 0.01) return null;
  const haut = 1 - k;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-200} width={260} height={30} rx={12} fill="#8E6A4E" stroke={NOIR} strokeWidth={6} />
      <rect x={-130} y={170} width={260} height={30} rx={12} fill="#8E6A4E" stroke={NOIR} strokeWidth={6} />
      <path d={`M -100 -170 L 100 -170 L 14 0 L 100 170 L -100 170 L -14 0 Z`} fill="rgba(200,220,255,0.18)" stroke="#C8D8F0" strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${-100 * haut + 14 * (1 - haut)} ${-170 * haut} L ${100 * haut - 14 * (1 - haut)} ${-170 * haut} L 14 0 L -14 0 Z`} fill={JAUNE} opacity={haut > 0.02 ? 1 : 0} />
      <path d={`M -100 170 L 100 170 L ${100 - 86 * k * 0.0} ${170 - 150 * k} Q 0 ${170 - 190 * k} ${-100} ${170 - 150 * k} Z`} fill={JAUNE} />
      {haut > 0.02 && <line x1={0} y1={0} x2={0} y2={170 - 150 * k} stroke={JAUNE} strokeWidth={6} strokeDasharray="10 8" strokeDashoffset={-f * 3} />}
    </g>
  );
};

// Petit portrait rond.
const Avatar: React.FC<{ id: string; look: Look; expr: Expression; r: number; fond?: string; f?: number }> = ({ id, look, expr, r, fond = "#2E3A58", f = 0 }) => {
  const sc = r / 150;
  return (
    <g>
      <defs>
        <clipPath id={`av-${id}`}>
          <circle r={r} />
        </clipPath>
      </defs>
      <circle r={r} fill={fond} />
      <g clipPath={`url(#av-${id})`}>
        <Stickman x={0} y={-r * 0.12 + 516 * sc} scale={sc} pose={{ ...P.debout, head: Math.sin(f / 12) * 3 }} expr={expr} outfit={look.outfit} rims={look.rims}
          tete={look.tete} cheveux={look.cheveux} shadow={false} />
      </g>
      <circle r={r} fill="none" stroke={NOIR} strokeWidth={6} />
    </g>
  );
};

// Téléphone (écran en coordonnées locales, centre en 0,0 ; 280 × 544).
const Tel: React.FC<{ x: number; y: number; s: number; rot?: number; children?: React.ReactNode; ecran?: string }> = ({ x, y, s, rot = 0, children, ecran = "#0F1A22" }) => {
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#000" opacity={0.4} transform="translate(14 18)" />
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#101016" stroke="#4A4A5A" strokeWidth={6} />
      <rect x={-140} y={-272} width={280} height={544} rx={28} fill={ecran} />
      <rect x={-40} y={-262} width={80} height={16} rx={8} fill="#101016" />
      {children}
    </g>
  );
};

// Petit message vocal dans une conversation (largeur 220, centre en 0,0).
const MiniVocal: React.FC<{ x: number; y: number; k: number; texte: string; rouge?: boolean; vert?: boolean; droite?: boolean; graine: string }> = ({ x, y, k, texte, rouge, vert, droite = true, graine }) => {
  if (k <= 0.01) return null;
  const fond = droite ? TEAL : "#2A3442";
  const c = rouge ? "#FF7A7A" : vert ? "#9BF0B8" : "#F4F4F8";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-118} y={-30} width={236} height={60} rx={22} fill={fond} />
      <path d="M -96 -12 L -74 0 L -96 12 Z" fill="#F4F4F8" />
      <Onde x={-62} y={0} n={9} larg={96} haut={34} f={0} c="#C8E8E0" c0="#C8E8E0" graine={graine} />
      <text x={86} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={c}>{texte}</text>
    </g>
  );
};

// Écran de conversation de groupe.
const Conv: React.FC<{ titre: string; children?: React.ReactNode }> = ({ titre, children }) => (
  <g>
    <rect x={-140} y={-272} width={280} height={84} fill="#1A2630" />
    <circle cx={-96} cy={-224} r={24} fill="#3E6A8A" />
    <text x={-60} y={-214} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#F4F4F8">{titre}</text>
    {children}
  </g>
);

// Icône dans un rond blanc, qui monte (contenu de la conversation).
const IconeBulle: React.FC<{ f: number; x: number; y: number; type: "chat" | "meteo" | "voisin" | "palmier" | "courbe"; dur?: number; s?: number }> = ({ f, x, y, type, dur = 60, s = 1 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 300, 11);
  const yy = y - f * 2.2;
  const op = lin(f, dur - 10, dur, 1, 0);
  let ic: React.ReactNode = null;
  if (type === "chat") {
    ic = (
      <g>
        <path d="M -40 -10 L -36 -52 L -12 -28 L 12 -28 L 36 -52 L 40 -10 Q 40 40 0 40 Q -40 40 -40 -10 Z" fill="#3A3A44" />
        <circle cx={-16} cy={-2} r={7} fill={JAUNE} />
        <circle cx={16} cy={-2} r={7} fill={JAUNE} />
        <path d="M -50 12 L -22 14 M -50 24 L -22 20 M 50 12 L 22 14 M 50 24 L 22 20" stroke="#3A3A44" strokeWidth={4} />
      </g>
    );
  } else if (type === "meteo") {
    ic = (
      <g>
        <circle cx={-12} cy={-14} r={26} fill={JAUNE} />
        {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={-12 + Math.cos(i * 0.785) * 34} y1={-14 + Math.sin(i * 0.785) * 34} x2={-12 + Math.cos(i * 0.785) * 46} y2={-14 + Math.sin(i * 0.785) * 46} stroke={JAUNE} strokeWidth={6} strokeLinecap="round" />)}
        <path d="M -30 34 Q -42 12 -18 10 Q -10 -8 12 2 Q 34 -6 38 14 Q 54 18 46 34 Z" fill="#B8C4D8" />
      </g>
    );
  } else if (type === "voisin") {
    ic = (
      <g>
        <circle cx={0} cy={-6} r={34} fill="#3A3A44" />
        <path d="M -4 8 Q 10 0 26 8 Q 10 16 -4 8 Z" fill="#7A4A2A" />
        <circle cx={8} cy={-12} r={5} fill="#F4F4F8" />
        <circle cx={22} cy={-12} r={5} fill="#F4F4F8" />
        <path d="M -30 46 Q 0 26 30 46" stroke="#3A3A44" strokeWidth={14} fill="none" />
      </g>
    );
  } else if (type === "palmier") {
    ic = (
      <g>
        <path d="M 0 44 Q 6 10 0 -20" stroke="#8E6A4E" strokeWidth={9} fill="none" />
        {[-150, -110, -60, -20].map((a, i) => <path key={i} d={`M 0 -20 Q ${Math.cos((a * Math.PI) / 180) * 30} ${-20 + Math.sin((a * Math.PI) / 180) * 40} ${Math.cos((a * Math.PI) / 180) * 50} ${-10 + Math.sin((a * Math.PI) / 180) * 30}`} stroke="#3E9A5A" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <path d="M -44 44 L 44 44" stroke="#E8C88A" strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  } else {
    ic = (
      <g>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-40 + i * 21} y={30 - (i + 1) * 16} width={15} height={(i + 1) * 16} fill="#3E9A5A" />)}
        <path d="M -42 20 L -10 -6 L 10 4 L 42 -34" stroke={ROUGE} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 42 -34 L 28 -32 M 42 -34 L 40 -20" stroke={ROUGE} strokeWidth={7} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${yy}) scale(${k * s})`} opacity={op}>
      <circle r={70} fill={CREME} stroke={NOIR} strokeWidth={6} />
      {ic}
    </g>
  );
};

// ——— La rue (ouverture, jour J, fin : même cadrage) ———

const RUE_TOI = { x: 330, y: 1720, scale: 1.12 };
const ENREG = { x: 690, y: 700 };

const ScRue: React.FC<{ f: number; pose: Pose; expr: Expression; tel: boolean; rec: boolean; extra?: React.ReactNode; avant?: React.ReactNode; shake?: number }> = ({ f, pose, expr, tel, rec, extra, avant, shake = 0 }) => {
  const toi: Place = { ...RUE_TOI, facing: 1, pose };
  return (
    <AbsoluteFill>
      <Camera f={f} d={1} from={1} to={1} origin="40% 55%" shake={shake}>
        <Rue moment="jour" blur={12} />
        <AbsoluteFill style={{ background: "rgba(30,20,40,0.12)" }} />
        <Svg>
          {avant}
          <Perso p={toi} look={TOI_J} expr={expr} blink={blinkAt(f, 2)} held={tel ? <TelMain rec={rec} f={f} /> : undefined} />
          {extra}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
const bouche = (pose: Pose) => {
  const t = jointWorld({ ...RUE_TOI, facing: 1, pose }, "head");
  return { x: t.x + 60, y: t.y + 40 };
};

// ——— Ouverture : 1:01, ta voix vient de partir ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const tMin = w(p, "s01", "minute");
  const tSec = w(p, "s01", "seconde");
  const tVoix = w(p, "s01", "voix");
  const tPart = w(p, "s01", "partir");
  const tBouche = w(p, "s02", "bouche");
  const tMots = w(p, "s02", "mots");
  const tTerre = w(p, "s02", "terre");
  const sec = f < tMin ? 59 : f < tSec ? 60 : 61;
  const pose = withLean(poseAt(f, FPS, [[0, P.vocal], [tPart, P.tient], [tBouche, P.surpris], [tTerre, P.joues]], 200), breathe(f, 0.6));
  const expr = exprAt(f, [[0, parle(f, 0, tSec, PARLE)], [tSec, { ...E.choc, look: { x: 1, y: -0.6 } }], [tPart, E.ebahi], [tBouche, { ...E.choc, mouth: "o" }], [tMots, { ...E.ebahi, mouth: "o" }], [tTerre, MUET]]);
  const b = bouche(pose);
  return (
    <ScRue f={f} pose={pose} expr={expr} tel={f < tBouche} rec={f < tSec} shake={f >= tSec && f < tSec + 6 ? 10 : 0}
      extra={
        <>
          <Enreg x={ENREG.x} y={ENREG.y} k={1} sec={sec} f={f} envoye={f >= tVoix ? f - tVoix : -1} />
          {f >= tSec && f < tSec + 4 && <Flash f={f - tSec} dur={4} color="#FF4A4A" />}
          <Voix f={f - tPart} x={b.x} y={b.y} />
          <MotsTombent f={f - tMots} x={b.x + 70} y={b.y + 10} sol={1730} texte="ALLÔ ?" size={92} />
          <Fixe f={f - tTerre} x={740} y={1180} text="PLUS UN SON" size={68} rot={-4} />
        </>
      }
    />
  );
};

// ——— La règle ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tMin = w(p, "s03", "minute");
  const tVoix = w(p, "s03", "voix");
  const tHeure = w(p, "s03", "heure");
  const toi: Place = { x: 210, y: 1760, scale: 0.8, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tHeure, P.gene]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.8, y: -0.8 } }], [tHeure, E.gene]]);
  const kV = ressort(f - 2, 240, 12);
  const sec = Math.min(61, Math.floor(lin(f, 4, tMin + 4, 0, 61)));
  const kEg = ressort(f - tVoix + 4, 260, 12);
  const kS = ressort(f - tVoix, 220, 12);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={CREME} opacity={kV}>VOCAL DE PLUS D'1 MIN</text>
          <Enreg x={540} y={700} k={kV} sec={sec} f={f} s={0.95} />
          {kEg > 0.01 && (
            <g transform={`translate(540 880) scale(${kEg})`}>
              <rect x={-70} y={-34} width={140} height={22} rx={11} fill={CREME} />
              <rect x={-70} y={12} width={140} height={22} rx={11} fill={CREME} />
            </g>
          )}
          <Sablier x={420} y={1110} s={kS * 0.62} k={lin(f, tVoix, d, 0, 0.7)} f={f} />
          {kS > 0.01 && <text x={700} y={1150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150 * kS} fill={JAUNE} stroke={NOIR} strokeWidth={18} paintOrder="stroke fill">1 H</text>}
          <TamponSvg f={f - tHeure} x={640} y={1290} text="SANS VOIX" size={64} angle={-8} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Toi, le pote aux vocaux de sept minutes ———

export const Vocaux: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPote = w(p, "s04", "pote");
  const tVoc = w(p, "s04", "vocaux");
  const toi: Place = { x: 230, y: 1740, scale: 0.98, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.vocal], [tPote, P.fier]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, parle(f, 0, tPote, PARLE)], [tPote, E.fier]]);
  const durees = ["7:12", "6:48", "9:03", "12:30", "8:15", "7:59"];
  const t0 = Math.min(tVoc, 6);
  const n = durees.filter((_, i) => f >= t0 + i * 7).length;
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="60% 50%">
        <Svg>
          <Tel x={700} y={930} s={ressort(f, 220, 13) * 1.32}>
            <Conv titre="LES POTES">
              {durees.map((t, i) => {
                const rang = n - 1 - i;
                if (i >= n) return null;
                return <MiniVocal key={i} x={20} y={220 - rang * 78} k={ressort(f - t0 - i * 7, 300, 12)} texte={t} rouge={i >= 3} graine={`v${i}`} />;
              })}
            </Conv>
          </Tel>
          <Pop f={f - tPote} x={290} y={760} text="C'EST TOI" size={84} rot={-6} dur={60} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} held={f < tPote ? <TelMain rec f={f} /> : undefined} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Demain, 9 h : l'entretien de ta vie ———

export const Convoc: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tDem = w(p, "s05", "demain");
  const tNeuf = w(p, "s05", "neuf");
  const tEnt = w(p, "s05", "lentretien");
  const tVie = w(p, "s05", "vie");
  const toi: Place = { x: 250, y: 1760, scale: 0.98, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tVie, P.joues]]), breathe(f, 0.7)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 1, y: -1 } }], [tEnt, { ...E.inquiet, fx: { sueur: true }, look: { x: 1, y: -1 } }], [tVie, { ...E.panique, look: { x: 1, y: -1 } }]]);
  const kL = ressort(f - Math.max(0, tDem - 6), 160, 13);
  const rot = -5 + Math.sin(f / 14) * 2;
  return (
    <AbsoluteFill>
      <Chambre blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.3)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="55% 45%">
        <Svg>
          <g transform={`translate(620 ${860 - (1 - kL) * 1300}) rotate(${rot})`}>
            <rect x={-330} y={-330} width={660} height={660} rx={18} fill="#000" opacity={0.35} transform="translate(14 18)" />
            <rect x={-330} y={-330} width={660} height={660} rx={18} fill={CREME} stroke={NOIR} strokeWidth={8} />
            <rect x={-330} y={-330} width={660} height={120} rx={18} fill="#2E4870" />
            <text x={0} y={-252} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#F4F4F8" letterSpacing={3}>CONVOCATION</text>
            <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#3A3A48">ENTRETIEN D'EMBAUCHE</text>
            <line x1={-260} y1={-118} x2={260} y2={-118} stroke="#C8BEA8" strokeWidth={5} />
            {f >= tDem - 2 && <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#1F2A44">DEMAIN</text>}
            {f >= tNeuf - 2 && <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130} fill={ROUGE}>9 H 00</text>}
            {[170, 210, 250].map((y, i) => <line key={i} x1={-240} y1={y} x2={i === 2 ? 60 : 240} y2={y} stroke="#C8BEA8" strokeWidth={10} strokeLinecap="round" />)}
          </g>
          <TamponSvg f={f - tVie} x={620} y={1290} text="LE POSTE DE TES RÊVES" size={50} angle={-6} color={JAUNE} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 4)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Carte : la bulle de message vocal ———

const Papier: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #0E1A20 0%, #12232A 50%, #0B141A 100%)" }}>
    <Svg>
      {Array.from({ length: 40 }).map((_, i) => {
        const x = (i % 6) * 190 + ((Math.floor(i / 6) % 2) * 95) + 40;
        const y = Math.floor(i / 6) * 280 + 120;
        const t = i % 4;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 37) % 60 - 30})`} opacity={0.08} stroke="#9AD8C8" strokeWidth={5} fill="none">
            {t === 0 && <path d="M -20 -30 Q 0 -44 20 -30 L 20 10 Q 0 24 -20 10 Z M 0 24 L 0 40 M -16 40 L 16 40" />}
            {t === 1 && <path d="M 0 22 C -40 -6 -30 -36 -10 -32 Q 0 -30 0 -20 Q 0 -30 10 -32 C 30 -36 40 -6 0 22 Z" />}
            {t === 2 && <path d="M -30 -20 L 30 -20 L 30 16 L -6 16 L -20 30 L -18 16 L -30 16 Z" />}
            {t === 3 && <circle r={22} />}
          </g>
        );
      })}
    </Svg>
  </AbsoluteFill>
);

export const CarteVocal: React.FC<PlanProps & { n: number; sujet: string; couleur: string; idc: string; look: Look; expr: Expression; cible: number; tampon: string; tamponC: string }> = (p) => {
  const { f, d, n, sujet, couleur, idc, look, expr, cible, tampon, tamponC } = p;
  const kB = ressort(f + 2, 170, 11);
  const tSujet = Math.min(Math.max(w(p, idc, sujet.split(" ").pop() ?? "", 0) - 2, 12), d - 26);
  const kS = ressort(f - tSujet, 260, 11);
  const tFin = Math.min(tSujet + 14, d - 14);
  const prog = lin(f, 8, tFin, 0, 1);
  const sec = Math.floor(cible * prog);
  const trop = sec >= 60;
  const X = 540;
  const Y = 900;
  const L = 900;
  const Hh = 420;
  const balance = Math.sin(f / 8) * 2 * (1 - lin(f, 0, 40));
  const ws = sujet.length * 36 + 90;
  return (
    <AbsoluteFill>
      <Papier />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= 4 && f < 10 ? 10 * (1 - (f - 4) / 6) : 0}>
        <Svg>
          <g transform={`translate(${X} ${Y - (1 - kB) * 1400}) rotate(${-3 + balance})`}>
            {/* en-tête */}
            <text x={-L / 2 + 30} y={-Hh / 2 - 40} fontFamily={FONT} fontWeight={900} fontSize={96} fill="#F4F4F8" stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">VOCAL N°{n}</text>
            <rect x={-L / 2} y={-Hh / 2} width={L} height={Hh} rx={70} fill="#000" opacity={0.4} transform="translate(16 20)" />
            <path d={`M ${L / 2 - 70} ${Hh / 2 - 10} L ${L / 2 + 40} ${Hh / 2 + 40} L ${L / 2 - 10} ${Hh / 2 - 90} Z`} fill={trop ? "#7A2A32" : TEAL} />
            <rect x={-L / 2} y={-Hh / 2} width={L} height={Hh} rx={70} fill={trop ? "#7A2A32" : TEAL} stroke={NOIR} strokeWidth={10} />
            <g transform={`translate(${-L / 2 + 140} 0)`}>
              <Avatar id={`c${n}`} look={look} expr={expr} r={96} f={f} fond="#1E3A44" />
            </g>
            {/* lecture */}
            <g transform={`translate(${-L / 2 + 300} -20)`}>
              {prog < 1 ? <path d="M -26 -36 L 34 0 L -26 36 Z" fill="#F4F4F8" /> : <g fill="#F4F4F8"><rect x={-28} y={-34} width={20} height={68} rx={4} /><rect x={8} y={-34} width={20} height={68} rx={4} /></g>}
            </g>
            <Onde x={-L / 2 + 360} y={-20} n={22} larg={430} haut={120} f={f} prog={prog} c="#F4F4F8" c0={trop ? "#C88A90" : "#7AB8AA"} graine={`carte${n}`} />
            <circle cx={-L / 2 + 360 + 430 * prog} cy={-20} r={16} fill="#F4F4F8" />
            <text x={L / 2 - 60} y={140} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={100} fill={trop ? "#FFB0B0" : "#F4F4F8"}
              style={trop ? { filter: "drop-shadow(0 0 14px #FF3A3A)" } : undefined}>{duree(sec)}</text>
            <text x={-L / 2 + 300} y={140} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#D8F0E8" opacity={0.8}>1:00 MAX</text>
          </g>
          {kS > 0.01 && (
            <g transform={`translate(${X} ${Y + 340}) scale(${kS}) rotate(-3)`}>
              <rect x={-ws / 2} y={-52} width={ws} height={104} rx={52} fill={couleur} stroke={NOIR} strokeWidth={8} />
              <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF" stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">{sujet}</text>
            </g>
          )}
          <TamponSvg f={f - tFin} x={X + 40} y={Y + 30} text={tampon} size={78} angle={-10} color={tamponC} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Vocal à maman : 7 minutes ———

export const Mere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tChat = w(p, "s06", "chat");
  const tMet = w(p, "s06", "meteo");
  const tVois = w(p, "s06", "voisin");
  const tFin = d - 8;
  const pose = withLean(poseAt(f, FPS, [[0, P.vocal], [tChat - 4, P.raconte], [tMet, P.vocal2], [tVois, P.raconte]], 200), breathe(f, 0.8) + Math.sin(f / 5) * 2);
  const toi: Place = { x: 330, y: 1740, scale: 1.08, facing: 1, pose };
  const expr = parle(f, 0, tFin, RACONTE, 3);
  const t = jointWorld(toi, "head");
  const sec = Math.floor(lin(f, 0, tFin, 4, 432));
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <Camera f={f} d={d} from={1} to={1.05} origin="40% 55%">
        <Svg>
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={<TelMain rec f={f} />} />
          <Enreg x={700} y={640} k={ressort(f, 260, 12)} sec={sec} f={f} envoye={f >= tFin ? f - tFin : -1} />
          <IconeBulle f={f - tChat} x={t.x + 250} y={t.y - 60} type="chat" />
          <IconeBulle f={f - tMet} x={t.x + 420} y={t.y + 20} type="meteo" />
          <IconeBulle f={f - tVois} x={t.x + 300} y={t.y + 90} type="voisin" />
          <Fixe f={f - 2} x={700} y={520} text="À : MAMAN" size={52} color={CREME} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La boulangerie : le mime de la baguette ———

const Baguette: React.FC<{ x: number; y: number; rot: number; l?: number }> = ({ x, y, rot, l = 260 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-l / 2} y={-18} width={l} height={36} rx={18} fill="#D89A4A" stroke="#8A5A22" strokeWidth={4} />
    {[-0.3, 0, 0.3].map((k, i) => <path key={i} d={`M ${k * l - 20} -8 L ${k * l + 20} 8`} stroke="#F2C27A" strokeWidth={6} strokeLinecap="round" />)}
  </g>
);
const Parapluie: React.FC = () => (
  <g>
    <path d="M 0 0 L -330 0" stroke="#3A3A44" strokeWidth={10} strokeLinecap="round" />
    <path d="M -40 -8 Q -150 -34 -300 -4 L -300 4 Q -150 34 -40 8 Z" fill="#C8413B" stroke={NOIR} strokeWidth={5} />
    <path d="M -90 -18 L -250 -6 M -90 18 L -250 6" stroke="#9A2A26" strokeWidth={4} />
    <path d="M 0 0 Q 40 0 40 30 Q 40 52 18 52" stroke="#3A3A44" strokeWidth={11} fill="none" strokeLinecap="round" />
  </g>
);

export const Boulangerie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tBoul = w(p, "s07", "boulangerie");
  const tMime = w(p, "s07", "mimes");
  const tBag = w(p, "s07", "baguette");
  const tTend = w(p, "s07", "tend");
  const tPara = w(p, "s07", "parapluie");
  const mimeP = Math.floor(f / 7) % 2 === 0 ? P.mime : P.mime2;
  const toi: Place = { x: 290, y: 1740, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.gene], [tMime, mimeP], [tPara, P.panique]], 240), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.inquiet, mouth: "o" }], [tMime, { ...E.concentre, mouth: "o", fx: { sueur: true } }], [tPara, { ...E.gene, look: { x: 1, y: 0 } }]]);
  const elle: Place = { x: 830, y: 1740, scale: 0.98, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tTend, P.tend]]), breathe(f + 30, 0.6)) };
  const exprB = exprAt(f, [[0, RECRUTE], [tBag, { ...E.choc, look: { x: 1, y: 0 } }], [tTend, { ...E.fier, mouth: "sourire" }]]);
  const t = jointWorld(toi, "head");
  const mainA = jointWorld(toi, "handFront");
  const mainB = jointWorld(toi, "handBack");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #6A4A36 0%, #8A6248 60%, #4A3428 100%)" }} />
      <AbsoluteFill style={{ filter: "blur(10px)" }}>
        <Svg>
          {[520, 700, 880].map((y, r) => (
            <g key={r}>
              <rect x={460} y={y} width={620} height={18} fill="#3E2A1E" />
              {Array.from({ length: 9 }).map((_, i) => <Baguette key={i} x={500 + i * 66} y={y - 60} rot={70 + (i % 3) * 6} l={150} />)}
            </g>
          ))}
          <rect x={60} y={440} width={340} height={520} rx={20} fill="#F2E4C8" opacity={0.25} />
        </Svg>
      </AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <text x={760} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#F2E4C8" letterSpacing={6} opacity={0.9}>BOULANGERIE</text>
          <Perso p={elle} look={BOULANGERE} expr={exprB} blink={blinkAt(f, 5)} />
          {/* comptoir */}
          <rect x={560} y={1300} width={560} height={460} fill="#7A4A2E" stroke={NOIR} strokeWidth={6} />
          <rect x={560} y={1290} width={560} height={30} fill="#C8BEB0" />
          <rect x={590} y={1340} width={500} height={150} rx={10} fill="rgba(220,240,255,0.25)" stroke="#C8D8E8" strokeWidth={4} />
          {[640, 740, 840, 940, 1030].map((x, i) => <ellipse key={i} cx={x} cy={1460} rx={38} ry={20} fill={i % 2 ? "#C8823A" : "#E8B86A"} />)}
          {f >= tTend && (
            <g transform={`translate(${860 - 140 * ressort(f - tTend, 220, 12)} 1150) rotate(${-4 + Math.sin(f / 6) * 2}) scale(1.15)`}>
              <Parapluie />
            </g>
          )}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
          {f >= tMime && f < tPara && (
            <g opacity={0.9}>
              <rect x={Math.min(mainA.x, mainB.x)} y={(mainA.y + mainB.y) / 2 - 22} width={Math.abs(mainA.x - mainB.x)} height={44} rx={22} fill="none" stroke={JAUNE} strokeWidth={6} strokeDasharray="18 12" strokeDashoffset={-f * 2} />
            </g>
          )}
          <BulleVide x={t.x + 170} y={t.y - 230} k={ressort(f - 2, 280, 12) * lin(f, tMime - 4, tMime, 1, 0)} f={f} />
          <Pop f={f - tBag} x={420} y={1060} text="UNE BAGUETTE !" size={60} rot={-5} dur={34} color={CREME} />
          <Pop f={f - tPara} x={t.x + 40} y={t.y - 170} text="?!" size={130} dur={50} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La ruse : couper en vocaux de 59 secondes ———

const Ciseaux: React.FC<{ x: number; y: number; ouv: number; s?: number }> = ({ x, y, ouv, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${-12 - ouv * 18})`}>
      <path d="M 0 0 L 150 -10 L 150 4 Z" fill="#D8DCE4" stroke={NOIR} strokeWidth={4} />
      <circle cx={-60} cy={-24} r={34} fill="none" stroke={ROUGE} strokeWidth={16} />
      <path d="M 0 0 L -36 -14" stroke={ROUGE} strokeWidth={16} />
    </g>
    <g transform={`rotate(${12 + ouv * 18})`}>
      <path d="M 0 0 L 150 10 L 150 -4 Z" fill="#C8CCD4" stroke={NOIR} strokeWidth={4} />
      <circle cx={-60} cy={24} r={34} fill="none" stroke={ROUGE} strokeWidth={16} />
      <path d="M 0 0 L -36 14" stroke={ROUGE} strokeWidth={16} />
    </g>
    <circle r={9} fill="#3A3A44" />
  </g>
);

export const Decoupe: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tMalin = w(p, "s08", "malin");
  const tCoupe = w(p, "s08", "coupes");
  const tCinq = w(p, "s08", "cinquante");
  const toi: Place = { x: 210, y: 1770, scale: 0.8, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tMalin, P.fier]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, E.concentre], [tMalin, E.sournois], [tCinq, E.fier]]);
  const cut = lin(f, tCoupe, tCoupe + 24);
  const kBar = ressort(f - 2, 220, 13);
  const X0 = 90;
  const L = 900;
  const parts = 7;
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 50%">
        <Svg>
          {Array.from({ length: parts }).map((_, i) => {
            const coupe = cut * parts > i + 0.5;
            const tc = tCoupe + ((i + 0.5) / parts) * 24;
            const kf = lin(f, tc + 2, tc + 16);
            const col = i % 2;
            const row = Math.floor(i / 2);
            const xA = X0 + (i + 0.5) * (L / parts);
            const yA = 640;
            const xB = col === 0 ? 330 : 750;
            const yB = 820 + row * 110;
            const x = xA + (xB - xA) * kf;
            const y = yA + (yB - yA) * kf;
            const sx = 1 + kf * (220 / (L / parts) - 1);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${kBar})`}>
                {kf < 0.5 ? (
                  <g transform={`scale(${sx} 1)`}>
                    <rect x={-L / parts / 2 + (coupe ? 3 : 0)} y={-56} width={L / parts - (coupe ? 6 : 0)} height={112} fill={TEAL} />
                    <Onde x={-L / parts / 2 + 10} y={0} n={4} larg={L / parts - 20} haut={70} f={0} c="#C8E8E0" c0="#C8E8E0" graine={`d${i}`} />
                  </g>
                ) : (
                  <MiniVocal x={0} y={0} k={1} texte="0:59" vert graine={`m${i}`} />
                )}
              </g>
            );
          })}
          {cut <= 0 && kBar > 0.01 && (
            <g transform={`scale(${kBar})`} style={{ transformOrigin: "540px 640px" }}>
              <rect x={X0} y={584} width={L} height={112} rx={56} fill="none" stroke={NOIR} strokeWidth={6} />
              <text x={X0 + L - 30} y={560} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#FF7A7A" stroke={NOIR} strokeWidth={10} paintOrder="stroke fill">7:00</text>
            </g>
          )}
          {cut > 0 && cut < 1 && <Ciseaux x={X0 + L * cut - 60} y={640} ouv={Math.abs(Math.sin(f / 2))} s={1.1} />}
          <Fixe f={f - tCinq} x={560} y={1290} text="0:59 = 0 H SANS VOIX" size={64} color={VERT} rot={-3} />
          <Pop f={f - tMalin} x={300} y={1080} text="MALIN" size={70} rot={-8} dur={40} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La soirée en onze vocaux, et Léo ———

export const Soiree: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tR = p.s.r1 ?? d - 40;
  const tTrop = w(p, "s09", "trop");
  const fin11 = Math.max(20, tTrop - 4);
  const n = Math.min(11, 1 + Math.floor(lin(f, 4, fin11, 0, 10.99)));
  const toi: Place = { x: 230, y: 1760, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.raconte], [12, P.rire], [24, P.raconte], [36, P.rire], [tR, P.gene]], 200), breathe(f, 0.8)) };
  const expr = exprAt(f, [[0, parle(f, 0, tR, E.fouRire, 4)], [tR + 6, E.gene]]);
  const visibles = 6;
  return (
    <AbsoluteFill>
      <Chambre blur={14} />
      <AbsoluteFill style={{ background: "rgba(8,8,30,0.35)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="60% 50%">
        <Svg>
          <Horloge x={220} y={560} k={ressort(f, 300, 12)} texte="23:00" s={0.8} />
          <Tel x={720} y={940} s={ressort(f, 220, 13) * 1.3}>
            <Conv titre="LES POTES">
              {Array.from({ length: n }).map((_, i) => {
                const rang = n - 1 - i + (f >= tR ? 1 : 0);
                if (rang >= visibles) return null;
                return <MiniVocal key={i} x={20} y={220 - rang * 72} k={ressort(f - 4 - i * ((fin11 - 4) / 10), 300, 12)} texte="0:59" vert graine={`s${i}`} />;
              })}
              {f >= tR && (
                <g transform={`translate(-20 220) scale(${ressort(f - tR, 300, 12)})`}>
                  <rect x={-110} y={-34} width={240} height={68} rx={22} fill="#F4F4F8" />
                  <text x={10} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#1F2A44">Frère… fais court.</text>
                  <g transform="translate(-134 0)"><Avatar id="leo" look={LEO} expr={{ ...E.sournois, mouth: "grimace" }} r={26} f={f} /></g>
                </g>
              )}
            </Conv>
          </Tel>
          {n > 1 && (
            <g transform={`translate(${940} ${560}) scale(${1 + 0.2 * Math.max(0, 1 - ((f - 4) % ((fin11 - 4) / 10)) / 6)})`}>
              <circle r={64} fill={VERT} stroke={NOIR} strokeWidth={6} />
              <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF">×{n}</text>
            </g>
          )}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={f < tR ? <TelMain rec f={f} /> : undefined} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le jour J : 58, 59… on te bouscule ———

export const JourJ: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const tChance = w(p, "s10", "bonne");
  const tRep = w(p, "s10", "reponds");
  const t58 = w(p, "s10", "cinquante", 1);
  const t59 = w(p, "s10", "cinquante", 2);
  const tBous = w(p, "s11", "bouscule");
  const tGlisse = w(p, "s11", "glisse");
  const tSec = w(p, "s11", "seconde");
  const tEnv = tSec + 6;
  const sec = f < t58 ? Math.floor(lin(f, tRep, t58, 52, 57.99)) : f < t59 ? 58 : f < tGlisse ? 59 : f < tSec ? 60 : 61;
  const rec = f >= tRep && f < tEnv;
  const pose = withLean(
    poseAt(f, FPS, [[0, P.tient], [tRep - 4, P.vocal], [tBous, P.bouscule], [tBous + 10, P.vocal], [tEnv + 4, P.panique]], 220),
    breathe(f, 0.6),
  );
  const expr = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0.4 } }], [tRep, parle(f, tRep, t58, PARLE)], [t58, COMPTE], [tBous, { ...E.choc, look: { x: -1, y: 0 } }], [tGlisse, E.panique], [tSec, MUET]]);
  const b = bouche(pose);
  // le passant pressé qui traverse et bouscule
  const passX = 1300 - (f - (tBous - 26)) * 34;
  const passant: Place = { x: passX, y: 1740, scale: 1.08, facing: -1, pose: walkPose(f, 0.5) };
  const kN = ressort(f - tChance + 6, 260, 12) * lin(f, tRep + 6, tRep + 12, 1, 0);
  return (
    <ScRue f={f} pose={pose} expr={expr} tel={f >= tRep - 6} rec={rec} shake={f >= tBous && f < tBous + 8 ? 16 : 0}
      avant={<Horloge x={220} y={560} k={ressort(f, 300, 12)} texte="8:50" color={JAUNE} s={0.8} />}
      extra={
        <>
          {kN > 0.01 && (
            <g transform={`translate(640 640) scale(${kN})`}>
              <rect x={-320} y={-80} width={640} height={160} rx={36} fill="#F4F4F8" stroke={NOIR} strokeWidth={6} />
              <g transform="translate(-230 0)"><Avatar id="maman" look={MERE} expr={RECRUTE} r={56} /></g>
              <text x={-150} y={-14} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#3A4A5E">MAMAN</text>
              <text x={-150} y={42} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#1F2A44">Bonne chance !! ❤</text>
            </g>
          )}
          {f >= tRep && <Enreg x={ENREG.x} y={ENREG.y} k={ressort(f - tRep, 260, 12)} sec={sec} f={f} envoye={f >= tEnv ? f - tEnv : -1} />}
          {f >= tBous - 30 && passX > -300 && <Perso p={passant} look={PASSANT} expr={{ ...E.concentre, look: { x: 1, y: 0.3 } }} blink={blinkAt(f, 7)} held={<TelMain rot={-10} />} />}
          <Pop f={f - tBous} x={430} y={1000} text="BAM !" color={CREME} size={100} dur={22} rot={-8} />
          {f >= tSec && f < tSec + 4 && <Flash f={f - tSec} dur={4} color="#FF4A4A" />}
          <Voix f={f - tEnv - 4} x={b.x} y={b.y} />
        </>
      }
    />
  );
};

// ——— La frise : ta voix revient à 9 h 50, l'entretien est à 9 h ———

export const Frise: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRev = w(p, "s12", "revient");
  const tHeure = w(p, "s12", "heure");
  const tEnt = w(p, "s12", "lentretien");
  const tDix = w(p, "s12", "dix");
  const X0 = 110;
  const L = 860;
  const xT = (m: number) => X0 + (L * m) / 75; // minutes depuis 8 h 45
  const kAx = ressort(f, 220, 13);
  const zone = lin(f, tRev - 2, tHeure + 6);
  const toi: Place = { x: 250, y: 1780, scale: 0.86, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tEnt, P.joues], [tDix, P.panique]]), breathe(f, 0.8)) };
  const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: 1, y: -1 } }], [tEnt, { ...E.panique, look: { x: 1, y: -1 } }]]);
  const kE = ressort(f - tEnt, 260, 11);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= tDix && f < tDix + 8 ? 12 : 0}>
        <Svg>
          <g opacity={kAx}>
            <line x1={X0} y1={940} x2={X0 + L} y2={940} stroke={CREME} strokeWidth={8} strokeLinecap="round" />
            {[[5, "8:50"], [15, "9:00"], [45, "9:30"], [65, "9:50"]].map(([m, t]) => (
              <g key={t as string}>
                <line x1={xT(m as number)} y1={915} x2={xT(m as number)} y2={965} stroke={CREME} strokeWidth={6} />
                <text x={xT(m as number)} y={1030} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={CREME}>{t}</text>
              </g>
            ))}
          </g>
          {zone > 0 && (
            <g>
              <rect x={xT(6)} y={860} width={(xT(66) - xT(6)) * zone} height={60} rx={14} fill={ROUGE} opacity={0.9} />
              <text x={xT(6) + 20} y={905} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF" opacity={lin(zone, 0.5, 1)}>SANS VOIX</text>
            </g>
          )}
          <Fixe f={f - tHeure - 4} x={xT(66)} y={800} text="VOIX ✓" color={VERT} size={52} />
          {kE > 0.01 && (
            <g transform={`translate(${xT(15)} 700) scale(${kE})`}>
              <path d="M 0 150 L -24 108 L 24 108 Z" fill={JAUNE} stroke={NOIR} strokeWidth={5} />
              <rect x={-150} y={-60} width={300} height={170} rx={24} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
              <text y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={NOIR}>ENTRETIEN</text>
              <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={NOIR}>9 H 00</text>
            </g>
          )}
          <TamponSvg f={f - tDix} x={640} y={1230} text="DANS 10 MIN" size={70} angle={-8} />
          <Perso p={toi} look={TOI_J} expr={expr} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— L'entretien ———

const SEAT = 1360;
const Chaise: React.FC<{ x: number; facing: 1 | -1 }> = ({ x, facing }) => (
  <g>
    <rect x={x - 90} y={SEAT} width={180} height={26} rx={8} fill="#3A3A48" />
    <rect x={x - facing * 90 - 13} y={SEAT - 300} width={26} height={326} rx={10} fill="#3A3A48" />
    <rect x={x - 70} y={SEAT + 26} width={18} height={1740 - SEAT - 26} fill="#2A2A34" />
    <rect x={x + 52} y={SEAT + 26} width={18} height={1740 - SEAT - 26} fill="#2A2A34" />
  </g>
);
const Bureau2: React.FC<{ f: number }> = () => (
  <g>
    <rect x={390} y={1300} width={300} height={36} rx={8} fill="#A8805E" stroke={NOIR} strokeWidth={5} />
    <rect x={410} y={1336} width={260} height={404} fill="#7A5A42" stroke={NOIR} strokeWidth={5} />
    <rect x={560} y={1220} width={110} height={80} rx={6} fill="#2A2A34" />
    <rect x={570} y={1230} width={90} height={60} rx={4} fill="#5A8AB8" />
    <rect x={420} y={1268} width={110} height={32} rx={4} fill={CREME} stroke={NOIR} strokeWidth={3} />
    <text x={475} y={1294} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#3A3A48">RH</text>
  </g>
);
const sc = 1.0;
const seatY = SEAT + 128 * sc;

export const Entretien: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tNeuf = w(p, "s13", "neuf");
  const tSourit = w(p, "s13", "sourit");
  const tR = p.s.r2 ?? 40;
  const tFinR = wf(p, "r2", "presentez");
  const tBouche = w(p, "s14", "bouche");
  const tRien = w(p, "s14", "rien");
  const tMot = w(p, "s14", "mot");
  const toi: Place = { x: 250, y: seatY, scale: sc, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.assis], [tBouche, P.assisParle], [tRien, P.assisPanique]]), breathe(f, 0.6)) };
  const elle: Place = { x: 830, y: seatY, scale: sc, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.assis], [tR, P.assisGeste], [tFinR + 6, P.assis]]), breathe(f + 20, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.inquiet, fx: { sueur: true } }], [tSourit, { ...E.joie, mouth: "grimace", fx: { sueur: true } }], [tBouche, { ...E.choc, mouth: "o" }], [tRien, MUET]]);
  const exprE = parle(f, tR, tFinR, exprAt(f, [[0, RECRUTE], [tRien + 10, { ...E.choc, look: { x: 1, y: 0 } }]]));
  const t = jointWorld(toi, "head");
  const te = jointWorld(elle, "head");
  return (
    <AbsoluteFill>
      <Bureau blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.2)" }} />
      <Camera f={f} d={d} from={1} to={1.07} origin="35% 55%">
        <Svg>
          <Horloge x={540} y={560} k={ressort(f - tNeuf, 300, 12) * lin(f, tR - 4, tR, 1, 0)} texte="9:00" s={0.8} />
          <Chaise x={250} facing={1} />
          <Chaise x={830} facing={-1} />
          <Perso p={toi} look={TOI_J} expr={exprT} blink={blinkAt(f, 2)} />
          <Perso p={elle} look={RECRUTEUSE} expr={exprE} blink={blinkAt(f, 6)} />
          <Bureau2 f={f} />
          <Bulle x={te.x - 170} y={te.y - 300} k={ressort(f - tR, 280, 12) * lin(f, tBouche - 4, tBouche, 1, 0)} lignes={["PRÉSENTEZ-", "VOUS."]} size={56} qx={120} qy={170} />
          <BulleVide x={t.x + 170} y={t.y - 260} k={ressort(f - tRien, 280, 12)} f={f} />
          <Pop f={f - tMot} x={540} y={1040} text="cri… cri…" size={60} color={VERT} dur={40} rot={-4} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Elle parle d'elle huit minutes, tu écoutes, tu es pris ———

export const Ecoute: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tHuit = w(p, "s15", "huit");
  const tPrem = w(p, "s15", "premiere");
  const tEcoutes = w(p, "s15", "ecoutes");
  const tHoche = w(p, "s15", "hoches");
  const tR = p.s.r3 ?? d - 50;
  const tPris = w(p, "r3", "pris");
  const nod = f >= tHoche && f < tR ? Math.sin((f - tHoche) / 3.2) * 9 : f >= tEcoutes && f < tR ? Math.sin(f / 6) * 4 : 0;
  const poseT = poseAt(f, FPS, [[0, P.assisEcoute], [tPris, P.assisJoie]]);
  const toi: Place = { x: 250, y: seatY, scale: sc, facing: 1, pose: { ...withLean(poseT, breathe(f, 0.6)), head: poseT.head + nod } };
  const gestes = [P.assisGeste, P.assisParle, P.assisMain, P.assisGeste];
  const poseE = f < tR ? gestes[Math.floor(f / 14) % gestes.length] : f < tPris ? P.assisMain : P.assisJoie;
  const elle: Place = { x: 830, y: seatY, scale: sc, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.assisParle], [Math.floor(f / 14) * 14, poseE]], 200), breathe(f + 20, 0.6)) };
  const exprT = exprAt(f, [[0, ECOUTE], [tPrem, { ...ECOUTE, mouth: "sourire" }], [tHoche, { ...E.joie }], [tR, { ...E.choc, look: { x: 1, y: -0.2 } }], [tPris, JOIE_LARMES]]);
  const exprE = parle(f, 0, tR - 4, RACONTE, 3);
  const exprE2 = f >= tR ? parle(f, tR, tPris + 10, { ...E.fier, mouth: "sourire" }, 3) : exprE;
  const t = jointWorld(toi, "head");
  const te = jointWorld(elle, "head");
  const sec = Math.floor(lin(f, 0, tR - 6, 6, 480));
  const kT = ressort(f, 260, 12) * lin(f, tR - 2, tR + 4, 1, 0);
  return (
    <AbsoluteFill>
      <Bureau blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.2)" }} />
      <Camera f={f} d={d} from={1.04} to={1.1} origin="45% 60%">
        <Svg>
          {kT > 0.01 && (
            <g transform={`translate(${te.x - 40} ${te.y - 330}) scale(${kT})`}>
              <rect x={-200} y={-66} width={400} height={132} rx={66} fill="#18202C" stroke={JAUNE} strokeWidth={7} />
              <text x={-170} y={-12} fontFamily={FONT} fontWeight={900} fontSize={30} fill={JAUNE}>ELLE PARLE</text>
              <text x={170} y={42} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#F4F4F8">{duree(sec)}</text>
            </g>
          )}
          <IconeBulle f={f - 4} x={te.x - 260} y={te.y - 40} type="chat" dur={50} s={0.9} />
          <IconeBulle f={f - tHuit} x={te.x - 330} y={te.y + 40} type="palmier" dur={50} s={0.9} />
          <IconeBulle f={f - tHuit - 30} x={te.x - 230} y={te.y + 20} type="courbe" dur={50} s={0.9} />
          <IconeBulle f={f - tPrem} x={te.x - 320} y={te.y + 30} type="chat" dur={50} s={0.9} />
          <Chaise x={250} facing={1} />
          <Chaise x={830} facing={-1} />
          <Perso p={toi} look={TOI_J} expr={exprT} blink={blinkAt(f, 2)} />
          <Perso p={elle} look={RECRUTEUSE} expr={exprE2} blink={blinkAt(f, 6)} />
          <Bureau2 f={f} />
          <Pop f={f - tPrem} x={t.x + 30} y={t.y - 190} text="1ʳᵉ FOIS" size={70} dur={44} rot={-6} />
          {f >= tHoche && f < tR && <Fixe f={f - tHoche} x={t.x + 40} y={t.y - 170} text="OUI. OUI." size={56} color={CREME} fin={tR - tHoche - 2} />}
          <TamponSvg f={f - tPris} x={540} y={720} text="PRIS !" size={120} color={VERT} angle={-8} />
          {f >= tPris && <Confettis f={f - tPris} n={60} burst={{ x: 540, y: 720 }} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : ta voix revient… et un vocal à maman (boucle) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRev = w(p, "s16", "revient");
  const tRef = w(p, "s16", "reflexe");
  const tVoc = w(p, "s16", "vocal");
  const sec = f < tVoc ? 0 : Math.min(59, Math.floor(lin(f, tVoc, d - 1, 0, 59.999)));
  const pose = withLean(poseAt(f, FPS, [[0, P.tient], [tRev, P.fier], [tRef, P.vocal]], 200), breathe(f, 0.6));
  const expr = exprAt(f, [[0, { ...E.inquiet, mouth: "trait" }], [tRev, { ...E.joie, fx: { joues: true } }], [tRef, parle(f, tRef, d, PARLE)]]);
  const b = bouche(pose);
  const kH = ressort(f, 300, 12) * lin(f, tRef, tRef + 6, 1, 0);
  return (
    <ScRue f={f} pose={pose} expr={expr} tel={f >= tRef - 8} rec={f >= tVoc}
      avant={<Horloge x={220} y={560} k={kH} texte="10:00" color={VERT} s={0.8} />}
      extra={
        <>
          <Voix f={f - tRev + 30} x={b.x} y={b.y} sens={-1} />
          <Pop f={f - tRev - 2} x={720} y={900} text="AAAH !" size={90} color={VERT} dur={30} />
          {f >= tRef && <Enreg x={ENREG.x} y={ENREG.y} k={ressort(f - tRef, 260, 12)} sec={sec} f={f} />}
          {f >= tRef && f < tVoc + 4 && <Fixe f={f - tRef} x={690} y={500} text="À : MAMAN" size={52} color={CREME} fin={tVoc - tRef} />}
        </>
      }
    />
  );
};

// Portraits des cartes.
export const LOOKS = { mere: MERE, leo: LEO, sourire: RECRUTE, blase: { ...E.neutre, lid: 0.6, browTilt: 4, mouth: "trait" } as Expression };
