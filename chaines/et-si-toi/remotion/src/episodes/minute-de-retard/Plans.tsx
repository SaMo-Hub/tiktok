import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { fmt } from "../../ui/Bandeau";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);

const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const VERT = C.plus;
const R = BONES.headR;

// ——— Personnages ———

// Casquette de Léo (repère de la tête, visage vers +x).
const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_LEO: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_MARIE: Look = { outfit: "costume", rims: RIM_TOI };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_LEO, tete: <Casquette /> };
const LEO_TEMOIN: Look = { outfit: "costume", rims: RIM_LEO, tete: <Casquette /> };

const P = {
  debout: POSES.debout,
  montre: { ...POSES.debout, lean: 2, head: 16, armBack: [-14, 8], armFront: [62, 92] },
  croise: { ...POSES.debout, lean: -4, head: -4, armBack: [36, 104], armFront: [44, 100] },
  souffle: { lean: 34, head: -26, armBack: [-4, 14], armFront: [10, 16], legBack: [-14, 18], legFront: [24, -22], crouch: 0 },
  tel: { ...POSES.debout, lean: 2, head: 14, armBack: [-14, 8], armFront: [34, 110] },
  telOreille: { ...POSES.debout, lean: 0, head: 4, armBack: [-14, 8], armFront: [20, 150] },
  tend: { ...POSES.debout, lean: 6, head: 2, armBack: [-14, 8], armFront: [78, 12] },
  pancarte: { ...POSES.debout, lean: 2, head: 10, armBack: [60, 60], armFront: [64, 56] },
  hausse: { ...POSES.debout, lean: -2, head: 8, armBack: [-44, -90], armFront: [44, 90] },
  rit: { ...POSES.debout, lean: -10, head: -16, armBack: [30, 100], armFront: [40, 96] },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  assisTel: { ...POSES.assis, lean: -2, head: 12, armBack: [40, 50], armFront: [30, 105] },
  assisFier: { ...POSES.assis, lean: -8, head: -8, armBack: [40, 50], armFront: [60, 40] },
  assisMains: { ...POSES.assis, lean: 0, head: 6, armBack: [50, 50], armFront: [62, 46] },
  assisBras: { ...POSES.assis, lean: -6, head: -12, armBack: [-150, 10], armFront: [150, -10] },
  allonge: { lean: 0, head: -6, armBack: [-6, 4], armFront: [90, 0], legBack: [0, 0], legFront: [2, 0] },
  allongeDort: { lean: 0, head: -6, armBack: [-6, 4], armFront: [20, 30], legBack: [0, 0], legFront: [2, 0] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const FIER: Expression = E.fier;
const SOURNOIS: Expression = E.sournois;
const DORT: Expression = { eyes: "demi", lid: 1, eyeTilt: 0, browY: 0.02, browTilt: -6, mouth: "o" };
const ENNUI: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -4, browY: 0.02, browTilt: -6, mouth: "trait", look: { x: 0.6, y: -0.4 } };
const ECRAN: Expression = { eyes: "demi", lid: 0.4, browY: 0.02, browTilt: 0, mouth: "coin", look: { x: 0.6, y: 0.9 } };
const RAVI: Expression = { eyes: "arc", browY: -0.1, browTilt: -10, mouth: "ovale" };
const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth });

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (BONES.headR + marge) * p.scale };
};

// Hauteur des hanches au-dessus des pieds en position assise.
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;
const SIEGE = 1330;

// ——— Accessoires ———

const Telephone: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={70} ry={60} fill="#9FD3F5" opacity={0.18} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />
  </g>
);

const Console: React.FC = () => (
  <g transform="rotate(-6)">
    <rect x={-80} y={-60} width={160} height={70} rx={30} fill="#2A2E3A" stroke="#4A5064" strokeWidth={4} />
    <circle cx={-46} cy={-26} r={12} fill="#5A6074" />
    <circle cx={40} cy={-34} r={7} fill={ROUGE} />
    <circle cx={54} cy={-20} r={7} fill={VERT} />
    <circle cx={28} cy={-18} r={7} fill={JAUNE} />
  </g>
);

const Addition: React.FC<{ tampon: number }> = ({ tampon }) => (
  <g transform="rotate(-8)">
    <rect x={-30} y={-250} width={200} height={260} rx={6} fill="#F4F0E6" />
    <text x={70} y={-205} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#2A2630">ADDITION</text>
    {[0, 1, 2].map((i) => <rect key={i} x={-6} y={-178 + i * 34} width={150 - i * 26} height={10} rx={5} fill="#C9C2B4" />)}
    <text x={70} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2A2630">40 €</text>
    {tampon > 0 && (
      <g transform={`translate(70 -110) rotate(-16) scale(${tampon})`} opacity={Math.min(1, tampon * 1.5)}>
        <rect x={-92} y={-30} width={184} height={60} rx={8} fill="none" stroke={ROUGE} strokeWidth={6} />
        <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={ROUGE}>PAYÉ : LÉO</text>
      </g>
    )}
  </g>
);

const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = 1560, facing = 1, c = "#5E3E30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={c} />
    </g>
  );
};

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string }> = ({ x0, x1, top, floor = 1560, c = "#8E6A4E" }) => (
  <g>
    <rect x={(x0 + x1) / 2 - 14} y={top + 20} width={28} height={floor - top - 20} fill="#4A3426" />
    <rect x={(x0 + x1) / 2 - 90} y={floor - 16} width={180} height={16} rx={6} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Tasse de café sur la table (x, y = dessous de la tasse).
const Tasse: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={70} ry={12} fill="#D9D2C4" />
    <path d="M -46 -84 L 46 -84 L 38 -6 Q 0 4 -38 -6 Z" fill="#EDE6D6" />
    <path d="M 44 -66 Q 78 -62 70 -36 Q 64 -20 40 -24" stroke="#EDE6D6" strokeWidth={10} fill="none" />
    <ellipse cx={0} cy={-84} rx={46} ry={10} fill="#4A2E20" />
    {k > 0 && <ellipse cx={0} cy={-84} rx={44} ry={9} fill={JAUNE} opacity={0.6 * k} />}
  </g>
);

const Piece: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(Math.cos(a))) * s} ${s})`}>
    <circle r={34} fill="#B8860B" />
    <circle r={28} fill="#F5C530" />
    <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#B8860B">€</text>
  </g>
);

// Pièce qui tombe de haut en bas dans la tasse : t = frames depuis le lâcher.
export const PIECE_CHUTE = 12;
const PieceTombe: React.FC<{ t: number; x: number; y0: number; y1: number; graine: string }> = ({ t, x, y0, y1, graine }) => {
  if (t < 0 || t > PIECE_CHUTE) return null;
  const u = t / PIECE_CHUTE;
  return <Piece x={x + (random(graine) - 0.5) * 30 * (1 - u)} y={y0 + (y1 - y0) * u * u} a={t * 0.5} s={0.9} />;
};

// Texte « +1 € » qui s'envole (coordonnées SVG).
const Gain: React.FC<{ f: number; x: number; y: number; text?: string; color?: string; size?: number }> = ({
  f, x, y, text = "+1 €", color = VERT, size = 60,
}) => {
  if (f < 0 || f > 26) return null;
  return (
    <text x={x} y={y - f * 4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}
      stroke="#15131A" strokeWidth={10} paintOrder="stroke fill" opacity={interpolate(f, [0, 3, 18, 26], [0, 1, 1, 0])}>{text}</text>
  );
};

// Pluie de pièces (déterministe).
const PluiePieces: React.FC<{ f: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number }> = ({ f, n = 26, x0 = 60, x1 = 1020, y0 = 380, y1 = 1700 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const t = f - random(`pd${i}`) * 30;
      if (t < 0) return null;
      const x = x0 + random(`px${i}`) * (x1 - x0);
      const y = y0 + t * (14 + random(`pv${i}`) * 10);
      if (y > y1) return null;
      return <Piece key={i} x={x} y={y} a={t * 0.25 + i} s={0.9 + random(`ps${i}`) * 0.5} />;
    })}
  </g>
);

const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 100 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke={ROUGE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

// Heure numérique (hh:mm) à partir d'un nombre de minutes depuis minuit.
const hhmm = (min: number) => {
  const m = Math.floor(min);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

// Affichage d'heure façon réveil numérique.
const Ecran: React.FC<{ x: number; y: number; text: string; color?: string; s?: number; label?: string }> = ({ x, y, text, color = "#FF4A3A", s = 1, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={220} ry={90} fill={color} opacity={0.14} />
    <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#16141C" stroke="#2E2A36" strokeWidth={8} />
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill={color} letterSpacing={3}
      style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{text}</text>
    {label && <text x={0} y={-86} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#C9D2E6" letterSpacing={4}>{label}</text>}
  </g>
);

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

// Bulle de SMS.
const Sms: React.FC<{ x: number; y: number; k: number; text: string }> = ({ x, y, k, text }) => {
  if (k <= 0.01) return null;
  const w = text.length * 30 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-54} width={w} height={108} rx={40} fill="#2F7CF6" />
      <path d={`M ${w / 2 - 50} 44 L ${w / 2 - 6} 74 L ${w / 2 - 20} 30 Z`} fill="#2F7CF6" />
      <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#FFFFFF">{text}</text>
    </g>
  );
};

// Notification bancaire sous le bandeau.
const Notif: React.FC<{ f: number; montant: string; texte: string; negatif?: boolean }> = ({ f, montant, texte, negatif }) => {
  if (f < 0) return null;
  const s = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 180 } });
  return (
    <div style={{
      position: "absolute", left: 60, top: 470, width: W - 120, height: 150, borderRadius: 36, background: "rgba(242,236,223,0.96)",
      transform: `translateY(${(1 - s) * -260}px)`, opacity: s, display: "flex", alignItems: "center", gap: 28, padding: "0 36px",
      boxShadow: "0 20px 50px rgba(0,0,0,0.45)", fontFamily: FONT, boxSizing: "border-box",
    }}>
      <div style={{ width: 92, height: 92, borderRadius: 24, background: negatif ? ROUGE : VERT, color: "white", fontWeight: 900,
        fontSize: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>€</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: 34, color: "#5C6478" }}>MA BANQUE · maintenant</div>
        <div style={{ fontWeight: 800, fontSize: 44, color: "#1F2A44" }}>{texte}</div>
      </div>
      <div style={{ fontWeight: 900, fontSize: 60, color: negatif ? ROUGE : VERT, fontVariantNumeric: "tabular-nums" }}>{montant}</div>
    </div>
  );
};

// Bruit d'une pièce à chaque instant de la liste.
const Pieces: React.FC<{ at: number[]; volume?: number }> = ({ at, volume = 0.35 }) => (
  <>{at.map((t, i) => <Sfx key={i} at={t} name="piece" volume={volume} />)}</>
);

// Instants réguliers entre a et b (n instants).
const ticks = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / Math.max(1, n - 1)));

// ——— Ticket de retard (gabarit de l'épisode) ———

type Ligne = { label: string; value: string; color?: string };

// Ticket de caisse qui sort d'une fente et s'imprime ligne par ligne.
// imp = frame où chaque ligne apparaît (même longueur que lignes) ; tot = frame du total.
const Ticket: React.FC<{
  f: number; n?: number; lignes: Ligne[]; imp: number[]; total: string; totalColor: string; tot: number; payeur: string; payeurColor: string;
  x?: number; y?: number; w?: number; s?: number; angle?: number;
}> = ({ f, n, lignes, imp, total, totalColor, tot, payeur, payeurColor, x = 540, y = 470, w = 660, s = 1, angle = -2 }) => {
  const pas = 74;
  const hFull = 210 + lignes.length * pas + 230;
  // le papier sort par à-coups : une étape par ligne imprimée, puis le total
  const etapes: [number, number][] = [[0, 170], ...lignes.map((_, i) => [imp[i], 210 + (i + 1) * pas] as [number, number]), [tot, hFull]];
  let sortie = 0;
  let prev = 0;
  for (const [t, v] of etapes) {
    if (f < t) break;
    sortie = prev + (v - prev) * Math.min(1, (f - t) / 6);
    prev = v;
  }
  const x0 = -w / 2;
  const nDents = Math.round(w / 30);
  const bord = Array.from({ length: nDents + 1 }, (_, i) => `L ${-x0 - (i * w) / nDents} ${sortie + (i % 2 ? 16 : 0)}`).join(" ");
  const ligneY = (i: number) => 210 + i * pas + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* imprimante */}
      <rect x={-w / 2 - 60} y={-70} width={w + 120} height={96} rx={26} fill="#2A2E3A" stroke="#454B5E" strokeWidth={6} />
      <rect x={-w / 2 - 10} y={10} width={w + 20} height={14} rx={7} fill="#08080C" />
      <circle cx={w / 2 + 20} cy={-22} r={12} fill={f % 16 < 8 ? VERT : "#1C5E30"} />
      <g transform={`rotate(${angle})`}>
        <defs>
          <clipPath id={`papier${n ?? 0}${y}`}><rect x={x0 - 10} y={16} width={w + 20} height={sortie + 20} /></clipPath>
        </defs>
        <g clipPath={`url(#papier${n ?? 0}${y})`}>
          <path d={`M ${x0} 16 L ${-x0} 16 ${bord} Z`} fill="#F4F0E6" style={{ filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.5))" }} />
          <text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2A2630" letterSpacing={4}>TICKET DE RETARD</text>
          {n !== undefined && <text x={0} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#7A7268" letterSpacing={6}>N° 00{n}</text>}
          <line x1={x0 + 30} y1={186} x2={-x0 - 30} y2={186} stroke="#B4AC9C" strokeWidth={4} strokeDasharray="14 10" />
          {lignes.map((l, i) => f >= imp[i] && (
            <g key={i}>
              <text x={x0 + 40} y={ligneY(i)} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#5A5248">{l.label}</text>
              <text x={-x0 - 40} y={ligneY(i)} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={48} fill={l.color ?? "#2A2630"}>{l.value}</text>
            </g>
          ))}
          {f >= tot && (
            <g>
              <line x1={x0 + 30} y1={ligneY(lignes.length) - 40} x2={-x0 - 30} y2={ligneY(lignes.length) - 40} stroke="#B4AC9C" strokeWidth={4} strokeDasharray="14 10" />
              <text x={x0 + 40} y={ligneY(lignes.length) + 36} fontFamily={FONT} fontWeight={900} fontSize={52} fill="#2A2630">TOTAL</text>
              <text x={-x0 - 40} y={ligneY(lignes.length) + 40} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={total.length > 9 ? 64 : 76} fill={totalColor}>{total}</text>
              <text x={0} y={ligneY(lignes.length) + 124} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={payeurColor} letterSpacing={3}>{payeur}</text>
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

const sfxTicket = (imp: number[], tot: number) => (
  <>
    {imp.map((t, i) => <Sfx key={i} at={t} name="bip" volume={0.28} />)}
    <Sfx at={tot} name="ding" volume={0.4} />
  </>
);

export const CarteRetard: React.FC<PlanProps & { id: string; n: number; titre: string; rdv: string; payeur: string; payeurColor: string }> = (p) => {
  const { f, id, n, titre, rdv, payeur, payeurColor } = p;
  const tf = mot(p, id, 3);
  const kt = ressort(f - tf, 260, 12);
  const imp = [4, 9, 14];
  const tot = 20;
  const clign = Math.floor(f / 6) % 2 ? 1 : 0.35;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2A2438 0%, #16121F 60%, #0A0810 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 8px)" }} />
      <Svg>
        <circle cx={540} cy={800} r={420} fill={JAUNE} opacity={0.07} style={{ filter: "blur(60px)" }} />
        <Ticket f={f} n={n} lignes={[
          { label: "RDV", value: rdv },
          { label: "ARRIVÉE", value: "??:??", color: ROUGE },
          { label: "RETARD", value: "?? MIN", color: ROUGE },
        ]} imp={imp} total="??? €" totalColor={`rgba(216,52,58,${clign})`} tot={tot} payeur={payeur} payeurColor={payeurColor} y={470} w={600} s={0.8} />
        <text x={540} y={1135} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill="#F4F4F8" letterSpacing={4}
          opacity={Math.min(1, f / 4)}>RETARD N°{n}</text>
        <g transform={`translate(540 1235) scale(${kt})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={JAUNE} letterSpacing={3}>{titre}</text>
        </g>
      </Svg>
      <Sfx at={1} name="whoosh" volume={0.35} />
      {sfxTicket(imp, tot)}
      <Sfx at={tf} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s01, s01b / s12, s12b — le café : quelqu'un attend, la chaise d'en face est vide ———

const ATTEND: Place = { x: 300, y: SIEGE + H0 * 1.05, scale: 1.05, pose: P.assisTel };
const TASSE = { x: 560, y: 1300 };

const Cafe: React.FC<{ f: number; qui: Look; expr: Expression; vide: string; vk: number; chutes: number[]; heure: number; pose?: Pose }> = ({
  f, qui, expr, vide, vk, chutes, heure, pose,
}) => {
  const place = { ...ATTEND, pose: withLean(pose ?? P.assisTel, breathe(f)) };
  const derniere = chutes.filter((t) => f >= t + PIECE_CHUTE).length;
  return (
    <>
      <Restaurant />
      <Assombrir a={0.08} />
      <Svg>
        <Horloge x={830} y={640} h={heure} r={95} />
        <Chaise x={place.x - 10} seat={SIEGE + 8} facing={1} c="#3A2A30" />
        <Stickman {...place} {...qui} expr={expr} blink={blinkAt(f, 2)} held={<Telephone />} />
        <Chaise x={850} seat={SIEGE + 8} facing={-1} c="#3A2A30" />
        <Table x0={440} x1={800} top={1300} />
        <Tasse x={TASSE.x} y={TASSE.y} k={Math.min(1, derniere / 6)} />
        {chutes.map((t, i) => <PieceTombe key={i} t={f - t} x={TASSE.x} y0={460} y1={TASSE.y - 90} graine={`c${i}`} />)}
        {chutes.map((t, i) => <Gain key={`g${i}`} f={f - t - PIECE_CHUTE} x={TASSE.x + 30} y={TASSE.y - 150} />)}
        <Pastille x={850} y={1040} text={vide} color={JAUNE} k={vk} fs={48} />
      </Svg>
    </>
  );
};

// Les pièces tombent toutes les 9 frames dans l'ouverture (9 pièces, comme le bandeau).
export const CHUTES_OUVERTURE = Array.from({ length: 9 }, (_, i) => 2 + i * 9);

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const riche = mot(p, "s01b", 4);
  const expr = exprAt(f, [[0, ENNUI], [12, ECRAN], [riche - 2, FIER]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 60%">
        <Cafe f={f} qui={TOI} expr={expr} vide="LÉO ?" vk={ressort(f, 240, 12)} chutes={CHUTES_OUVERTURE} heure={9 + (f / 30 + 1) / 60} />
      </Camera>
      <Pieces at={CHUTES_OUVERTURE.map((t) => t + PIECE_CHUTE)} volume={0.3} />
    </AbsoluteFill>
  );
};

// Pièces de la fin, pour un plan de d frames (le bandeau en compte autant).
export const chutesFin = (d: number) => Array.from({ length: Math.floor(d / 9) }, (_, i) => 2 + i * 9).filter((t) => t < d - PIECE_CHUTE);

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sourit = mot(p, "s12", 13);
  const chutes = chutesFin(d);
  const expr = exprAt(f, [[0, ENNUI], [mot(p, "s12", 8), ECRAN], [sourit, SOURNOIS], [mot(p, "s12b", 1), FIER]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="45% 60%">
        <Cafe f={f} qui={LEO} expr={expr} vide="TOI ?" vk={ressort(f - mot(p, "s12", 4), 240, 12)} chutes={chutes} heure={9 + (f / 30 + 1) / 60} />
      </Camera>
      <Pieces at={chutes.map((t) => t + PIECE_CHUTE)} volume={0.25} />
    </AbsoluteFill>
  );
};

// ——— s02, s02b — la règle : 1 minute = 1 euro, versé à celui qui attend ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const euro = mot(p, "s02", 9);
  const verse = p.s.s02b;
  const attend = mot(p, "s02b", 5);
  const kH = ressort(f, 220, 13);
  const retard: Place = { x: 270, y: 1330, scale: 0.62, pose: walkPose(f, 0.7) };
  const attendP: Place = { x: 820, y: 1330, scale: 0.62, facing: -1, pose: withLean(P.croise, breathe(f)) };
  const vol = Array.from({ length: 14 }, (_, i) => euro - 4 + i * 6);
  const a = { x: 330, y: 1120 };
  const b = { x: 760, y: 1120 };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform={`translate(540 600) scale(${kH}) translate(-540 -600)`}>
          <circle cx={540} cy={600} r={160} fill={JAUNE} opacity={0.1} style={{ filter: "blur(40px)" }} />
          <Horloge x={540} y={600} h={8 + f / 40} r={115} />
        </g>
        <Stickman {...retard} outfit="chemise" rims={RIM_LEO} expr={E.panique} blink={0} />
        <Stickman {...attendP} outfit="gilet" rims={RIM_TOI} expr={f >= verse ? FIER : ENNUI} blink={blinkAt(f, 3)} />
        {vol.map((t, i) => {
          const u = (f - t) / 14;
          if (u < 0 || u > 1) return null;
          const x = a.x + (b.x - a.x) * u;
          const y = a.y - Math.sin(u * Math.PI) * 160;
          return <Piece key={i} x={x} y={y} a={(f - t) * 0.4} s={0.8} />;
        })}
        {vol.map((t, i) => <Gain key={`m${i}`} f={f - t} x={a.x} y={a.y - 40} text="−1 €" color={ROUGE} size={50} />)}
        {vol.map((t, i) => <Gain key={`p${i}`} f={f - t - 14} x={b.x} y={b.y - 40} size={50} />)}
        <Pastille {...audessus(retard, 60)} text="EN RETARD" color={ROUGE} k={ressort(f - mot(p, "s02", 6), 240, 12)} fs={40} />
        <Pastille {...audessus(attendP, 60)} text="QUI ATTEND" color={VERT} k={ressort(f - attend + 2, 240, 12)} fs={40} />
      </Svg>
      <Tampon f={f - euro} text="1 MIN = 1 €" color={JAUNE} x={540} y={790} angle={-5} size={92} />
      <Sfx at={euro} name="impact" volume={0.45} />
      <Pieces at={vol.filter((_, i) => i % 2 === 0).map((t) => t + 14)} volume={0.22} />
    </AbsoluteFill>
  );
};

// ——— s03, s03b — Léo, jamais à l'heure, encore au lit ———

// Lit vu de profil, dessiné autour du dormeur (oreiller derrière, couette devant).
const Lit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={60} y={1060} width={36} height={500} rx={10} fill="#3A2A30" />
    <ellipse cx={200} cy={1262} rx={120} ry={40} fill="#C9CFE0" />
    {children}
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215 L 910 1330 L 330 1330 Z" fill="#8E3A3A" />
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215" stroke="#B05050" strokeWidth={10} fill="none" />
    <rect x={90} y={1300} width={840} height={110} rx={24} fill="#5A3E3A" />
    <rect x={110} y={1410} width={26} height={150} fill="#3A2A30" />
    <rect x={880} y={1410} width={26} height={150} fill="#3A2A30" />
  </g>
);

// Léo couché sur le dos, tête à gauche, visage vers le plafond.
const Couche: React.FC<{ f: number; expr: Expression; pose?: Pose; tel?: boolean }> = ({ f, expr, pose = P.allonge, tel }) => (
  <g transform="translate(720 1210) rotate(-90)">
    <Stickman x={0} y={0} scale={1} pose={withLean(pose, breathe(f, 0.4))} expr={expr} blink={0} shadow={false}
      outfit={LEO.outfit} rims={[{ dx: 10, dy: 8, color: C.lisereFroid }]} tete={LEO.tete}
      held={tel ? <g transform="rotate(90) translate(0 30)"><Telephone s={1.3} /></g> : undefined} />
  </g>
);
const TETE_COUCHE = { x: 204, y: 1196 };

export const LeoPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const leo = mot(p, "s03", 3);
  const jamais = mot(p, "s03", 5);
  const replique = p.s.s03b;
  const parleL = f >= replique && f < replique + 44;
  const expr = f < replique ? exprAt(f, [[0, DORT], [leo, { ...ECRAN, look: { x: 0.9, y: 0 } }]]) : parleL ? parle(f, RAVI) : SOURNOIS;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin="30% 62%">
        <Chambre />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,214,150,0.18), rgba(255,214,150,0))" }} />
        <Svg>
          <Lit>
            <Couche f={f} expr={expr} tel={f >= leo - 6} pose={f >= leo - 6 ? P.allonge : P.allongeDort} />
          </Lit>
          <Pastille x={TETE_COUCHE.x + 20} y={TETE_COUCHE.y - 190} text="LÉO" color={CYAN} k={ressort(f - leo, 240, 12)} fs={52} />
          {f < leo && [0, 1, 2].map((i) => {
            const t = (f + i * 12) % 36;
            return <text key={i} x={300 + t * 3} y={1080 - t * 5} fontFamily={FONT} fontWeight={900} fontSize={40 + i * 8} fill="#C9D2E6" opacity={interpolate(t, [0, 8, 28, 36], [0, 1, 1, 0])}>Z</text>;
          })}
        </Svg>
      </Camera>
      <Tampon f={f - jamais} text="JAMAIS À L'HEURE" color={ROUGE} x={560} y={720} angle={-6} size={84} />
      <Parole f={f - replique} x={560} y={980} text="J'ARRIVE DANS 2 MIN !" color="#1F2A44" size={56} />
      <Sfx at={jamais} name="erreur" volume={0.35} />
      <Sfx at={replique - 2} name="bip" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s04, s04b — le ciné : 20 h 25, vingt-cinq euros pour toi ———

const Cinema: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute", filter: "blur(4px)" }}>
    <rect x={70} y={560} width={940} height={1000} fill="#2A1E36" />
    <rect x={110} y={600} width={860} height={190} rx={18} fill="#14101C" stroke="#E8B04A" strokeWidth={10} />
    {Array.from({ length: 22 }).map((_, i) => (
      <circle key={i} cx={130 + i * 39} cy={612} r={8} fill="#FFD27A" opacity={(i + Math.floor(f / 5)) % 3 ? 1 : 0.3} />
    ))}
    {Array.from({ length: 22 }).map((_, i) => (
      <circle key={`b${i}`} cx={130 + i * 39} cy={778} r={8} fill="#FFD27A" opacity={(i + Math.floor(f / 5)) % 3 ? 0.3 : 1} />
    ))}
    <text x={540} y={738} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#FFE2A0" letterSpacing={14}
      style={{ filter: "drop-shadow(0 0 16px #FFB040)" }}>CINÉMA</text>
    <rect x={130} y={880} width={190} height={280} rx={8} fill="#5A2E5E" stroke="#E8B04A" strokeWidth={6} />
    <rect x={760} y={880} width={190} height={280} rx={8} fill="#2E4A6E" stroke="#E8B04A" strokeWidth={6} />
    <rect x={380} y={1000} width={320} height={560} fill="#0E0C14" />
    <rect x={392} y={1012} width={145} height={548} fill="#3A3450" opacity={0.6} />
    <rect x={543} y={1012} width={145} height={548} fill="#3A3450" opacity={0.6} />
  </svg>
);

export const Cine: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vingt = mot(p, "s04", 3);
  const leoW = mot(p, "s04", 4);
  const arrive = mot(p, "s04", 5);
  const vc = mot(p, "s04", 9);
  const ess = mot(p, "s04", 11);
  const gain = p.s.s04b;
  const pourToi = mot(p, "s04b", 3);
  const minutes = 20 * 60 + interpolate(f, [vingt, vc], [0, 25], clamp);
  const ticksT = ticks(vingt + 2, vc, 9);
  const lx = interpolate(f, [arrive, arrive + 16], [1260, 760], clamp);
  const court = f >= arrive && f < arrive + 16;
  const leo: Place = { x: lx, y: 1560, scale: 0.95, facing: -1, pose: court ? withLean(walkPose(f, 0.8), 12) : withLean(P.souffle, Math.sin(f / 3) * 3) };
  const toi: Place = { x: 300, y: 1560, scale: 0.95, pose: withLean(poseAt(f, FPS, [[0, P.montre], [arrive + 10, P.croise], [gain, P.joie]]), breathe(f)) };
  const toiExpr = exprAt(f, [[0, { ...ENNUI, look: { x: 0.6, y: 0.8 } }], [vingt, SOURNOIS], [gain, FIER]]);
  const leoExpr = f < arrive + 16 ? E.panique : { ...E.panique, mouth: Math.floor(f / 5) % 2 ? "cri" : "o" } as Expression;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%">
        <Rue moment="soir" blur={14} />
        <Cinema f={f} />
        <Assombrir a={0.12} />
        <Svg>
          <Stickman {...toi} {...TOI} expr={toiExpr} blink={blinkAt(f)} />
          {f >= arrive && <Stickman {...leo} {...LEO} expr={leoExpr} blink={0} />}
          {ticksT.map((t, i) => <Gain key={i} f={f - t} x={300} y={880} />)}
          {f >= gain && <Gain f={(f - gain) % 26} x={760} y={1000} text="−25 €" color={ROUGE} size={70} />}
        </Svg>
      </Camera>
      <Svg>
        <Ecran x={540} y={560} text={hhmm(minutes)} color={f >= vc ? ROUGE : "#FFD27A"} s={0.8} label="SÉANCE 20:00" />
      </Svg>
      <Tampon f={f - pourToi + 6} text="+25 €" color={VERT} x={330} y={820} angle={-8} size={140} />
      <Pieces at={ticksT} volume={0.22} />
      <Sfx at={leoW} name="whoosh" volume={0.35} />
      <Sfx at={ess} name="erreur" volume={0.3} />
      <Sfx at={pourToi - 6} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s05, s05b — le resto : 40 minutes, l'addition payée avec son argent ———

export const Resto: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const quarante = mot(p, "s05", 4);
  const fin5 = mot(p, "s05", 7) + 10;
  const cut = p.s.s05b;
  const avec = mot(p, "s05b", 3);
  if (f < cut) {
    const ticksT = ticks(quarante, fin5, 10);
    const place: Place = { ...ATTEND, pose: withLean(P.assisMains, breathe(f)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.05} origin="50% 60%">
          <Restaurant />
          <Assombrir a={0.1} />
          <Svg>
            <Horloge x={830} y={640} h={21 + interpolate(f, [quarante, fin5], [0, 40], clamp) / 60} r={95} />
            <Chaise x={place.x - 10} seat={SIEGE + 8} facing={1} c="#3A2A30" />
            <Stickman {...place} {...TOI} expr={exprAt(f, [[0, ENNUI], [quarante, SOURNOIS]])} blink={blinkAt(f)} />
            <Chaise x={850} seat={SIEGE + 8} facing={-1} c="#3A2A30" />
            <Table x0={440} x1={800} top={1300} c="#6E4A3A" />
            <rect x={470} y={1284} width={120} height={16} rx={6} fill="#EDE6D6" />
            <rect x={650} y={1284} width={120} height={16} rx={6} fill="#EDE6D6" />
            {ticksT.map((t, i) => <Gain key={i} f={f - t} x={300} y={860} />)}
            <Pastille x={850} y={1040} text="LÉO ?" color={JAUNE} k={ressort(f - 4, 240, 12)} fs={48} />
          </Svg>
        </Camera>
        <Tampon f={f - quarante} text="40 MIN" color={ROUGE} x={560} y={800} angle={-6} size={120} />
        <Pieces at={ticksT} volume={0.2} />
        <Sfx at={quarante} name="impact" volume={0.4} />
      </AbsoluteFill>
    );
  }
  // gros plan : tu tends l'addition, Léo enrage
  const g = f - cut;
  const toi: Place = { x: 330, y: 2050, scale: 1.7, pose: withLean(poseAt(g, FPS, [[0, P.tel], [avec - cut, P.tend]]), breathe(f, 0.6)) };
  const leo: Place = { x: 900, y: 1900, scale: 1.3, facing: -1, pose: withLean(P.debout, f >= avec ? Math.sin(f / 2) * 2 : breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.06} origin="40% 55%">
        <Restaurant blur={24} />
        <Assombrir a={0.12} />
        <Svg>
          <Stickman {...leo} {...LEO} expr={f >= avec ? E.rage : E.inquiet} blink={blinkAt(f, 4)} />
          <Stickman {...toi} {...TOI} expr={f >= avec ? SOURNOIS : FIER} blink={blinkAt(f)} held={<g transform="translate(-40 40) scale(1.1)"><Addition tampon={ressort(f - avec - 4, 260, 12)} /></g>} />
        </Svg>
      </Camera>
      <Sfx at={cut + 2} name="whoosh" volume={0.3} />
      <Sfx at={avec + 4} name="claque" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s06, s06b — rendez-vous à 6 h… réveil à midi ———

export const Reveil: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const rdv = mot(p, "s06", 6);
  const exprès = mot(p, "s06", 2);
  const cut = p.s.s06b;
  const midi = mot(p, "s06b", 4);
  if (f < cut) {
    const toi: Place = { x: 400, y: 2000, scale: 1.75, pose: withLean(P.tel, breathe(f, 0.6)) };
    const tel = jointWorld(toi, "handFront");
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.07} origin="40% 55%">
          <Salon nuit blur={20} />
          <Assombrir a={0.15} />
          <Svg>
            <Stickman {...toi} {...TOI} expr={exprAt(f, [[0, ECRAN], [exprès, SOURNOIS]])} blink={blinkAt(f)} held={<Telephone s={1.2} />} />
            <Sms x={600} y={tel.y - 330} k={ressort(f - rdv, 240, 12)} text="RDV DEMAIN 6 H !" />
          </Svg>
        </Camera>
        <Sfx at={rdv} name="bip" volume={0.35} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const heure = interpolate(f, [cut, midi], [6 * 60, 12 * 60], clamp);
  const reveille = f >= midi;
  const bips = f >= midi ? [midi, midi + 8, midi + 16] : [];
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="35% 60%" shake={reveille ? lin(f, midi, midi + 12, 14, 0) : 0}>
        <Chambre />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,226,160,0.35), rgba(255,214,150,0.08))" }} />
        <Svg>
          <Lit>
            {!reveille && <Couche f={f} expr={DORT} pose={P.allongeDort} />}
            {reveille && (
              <Stickman x={300} y={1420} scale={1} pose={withLean({ ...P.hausse, legBack: [85, -85], legFront: [90, -90] }, Math.sin(f / 2) * 2)}
                {...LEO} expr={E.panique} blink={0} shadow={false} />
            )}
          </Lit>
          <Ecran x={720} y={830} text={hhmm(heure)} color={reveille ? ROUGE : "#FF8A3A"} s={reveille ? 1 + 0.08 * Math.sin(f) : 0.9} />
          {!reveille && <text x={720} y={980} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#FFFFFF" opacity={0.8}>▶▶</text>}
        </Svg>
      </Camera>
      <Flash f={f - midi} dur={5} />
      <Sfx at={cut} name="rembobine" volume={0.3} />
      {bips.map((t) => <Sfx key={t} at={t} name="bip" volume={0.4} />)}
    </AbsoluteFill>
  );
};

// ——— s06c — 6 heures de retard = 360 € ———

export const GainPlan: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const six = mot(p, "s06c", 0);
  const retard = mot(p, "s06c", 3);
  const trois = mot(p, "s06c", 4);
  const k1 = ressort(f - six, 240, 12);
  const k2 = ressort(f - retard, 240, 12);
  const k3 = ressort(f - trois, 220, 10);
  const toi: Place = { x: 540, y: 1100 + 516 * 1.5, scale: 1.5, pose: withLean(P.rit, Math.sin(f / 2.5) * 3) };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {f >= trois && <PluiePieces f={f - trois} n={30} />}
        <g transform={`translate(540 560) scale(${k1})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#F4F4F8">6 H DE RETARD</text>
        </g>
        <g transform={`translate(540 690) scale(${k2})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#C9D2E6">× 60 MIN</text>
        </g>
        <g transform={`translate(540 880) scale(${k3})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill={VERT}
            stroke="#0D0D12" strokeWidth={14} paintOrder="stroke fill" style={{ filter: `drop-shadow(0 0 30px ${VERT})` }}>= 360 €</text>
        </g>
        <Stickman {...toi} {...TOI} expr={f >= trois ? E.fouRire : RAVI} blink={0} />
      </Svg>
      <Sfx at={six} name="bip" volume={0.3} />
      <Sfx at={retard} name="bip" volume={0.3} />
      <Sfx at={trois} name="impact" volume={0.5} />
      <Pieces at={[trois + 4, trois + 9, trois + 15, trois + 22, trois + 30]} volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s07 — vendredi, compte vide : il vend sa console ———

export const Ruine: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vide = mot(p, "s07", 4);
  const cut = mot(p, "s07", 5) - 2;
  if (f < cut) {
    const leo: Place = { x: 480, y: 2000, scale: 1.7, pose: withLean(P.tel, breathe(f, 0.6)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.06} origin="45% 55%">
          <Salon blur={20} />
          <Assombrir a={0.12} />
          <Svg>
            <Stickman {...leo} {...LEO} expr={f >= vide ? E.panique : ECRAN} blink={f >= vide ? 0 : blinkAt(f)} held={<Telephone s={1.2} />} />
          </Svg>
        </Camera>
        <Notif f={f - mot(p, "s07", 1)} montant="0,00 €" texte="Solde de Léo" negatif />
        <Sfx at={mot(p, "s07", 1)} name="bip" volume={0.35} />
        <Sfx at={vide} name="erreur" volume={0.45} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const console_ = mot(p, "s07", 8);
  const leo: Place = { x: 470, y: 1560, scale: 1.05, pose: withLean(P.pancarte, breathe(f)) };
  const main = jointWorld(leo, "handFront");
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.06} origin="45% 60%">
        <Rue moment="jour" blur={14} />
        <Assombrir a={0.1} />
        <Svg>
          <Stickman {...leo} {...LEO} expr={E.sanglots} blink={0} />
          <g transform={`translate(${main.x + 10} ${main.y + 10}) rotate(-4)`}>
            <rect x={-170} y={-40} width={340} height={210} rx={10} fill="#C9A26A" stroke="#8A6A3A" strokeWidth={6} />
            <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#2A2026">CONSOLE</text>
            <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={ROUGE}>À VENDRE</text>
          </g>
          <g transform={`translate(${main.x + 10} ${main.y - 90}) scale(${ressort(f - console_, 240, 12) * 1.2})`}>
            <Console />
          </g>
        </Svg>
      </Camera>
      <Sfx at={cut + 2} name="whoosh" volume={0.3} />
      <Sfx at={console_} name="claque" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s08, s08b — Léo a compris : une heure en avance, c'est lui qui t'attend ———

export const Avance: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const compris = mot(p, "s08", 4);
  const cut = mot(p, "s08", 5) - 2;
  if (f < cut) {
    const leo: Place = { x: 520, y: 2000, scale: 1.75, pose: withLean({ ...P.debout, head: -6, armFront: [70, 110] }, breathe(f, 0.6)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.1} origin="50% 50%">
          <Salon blur={22} />
          <Assombrir a={0.2} />
          <Svg>
            <circle cx={520} cy={1000} r={340} fill={CYAN} opacity={0.12 * lin(f, compris - 6, compris + 4)} style={{ filter: "blur(40px)" }} />
            <Stickman {...leo} {...LEO} expr={f >= compris - 4 ? { ...SOURNOIS, fx: { eclat: true } } : E.inquiet} blink={blinkAt(f)} />
          </Svg>
        </Camera>
        <Sfx at={compris - 4} name="ding" volume={0.4} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const avanceW = mot(p, "s08", 12);
  const attend = mot(p, "s08", 17);
  const toiT = p.s.s08b;
  const deux = mot(p, "s08b", 5);
  const leo: Place = { x: 760, y: 1560, scale: 0.95, facing: -1, pose: withLean(f >= deux ? P.joie : P.croise, f >= deux ? 0 : breathe(f)) };
  const tx = interpolate(f, [toiT - 4, toiT + 12], [-200, 300], clamp);
  const court = f >= toiT - 4 && f < toiT + 12;
  const toi: Place = { x: tx, y: 1560, scale: 0.95, pose: court ? withLean(walkPose(f, 0.8), 12) : withLean(P.souffle, Math.sin(f / 3) * 2) };
  const minutes = f < toiT ? 16 * 60 + interpolate(f, [cut, toiT], [0, 4], clamp) : 17 * 60 + 2;
  const tapis = f < toiT ? Math.sin(f / 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="50% 60%">
        <Rue moment="jour" blur={14} />
        <Assombrir a={0.1} />
        <Svg>
          <g transform={`translate(0 ${tapis * 0.2})`}>
            <Stickman {...leo} {...LEO} expr={f >= deux ? FIER : SOURNOIS} blink={blinkAt(f, 4)} />
          </g>
          {f >= toiT - 4 && <Stickman {...toi} {...TOI} expr={f >= deux ? E.gene : E.panique} blink={0} />}
          <Pastille {...audessus(leo, 70)} text="IL T'ATTEND" color={CYAN} k={ressort(f - attend + 2, 240, 12) * (f >= toiT ? lin(f, toiT, toiT + 6, 1, 0) : 1)} fs={44} />
          <Gain f={f - deux} x={760} y={900} text="+2 €" color={VERT} size={84} />
          <Gain f={f - deux} x={300} y={1000} text="−2 €" color={ROUGE} size={84} />
        </Svg>
      </Camera>
      <Svg>
        <Ecran x={540} y={560} text={hhmm(minutes)} color={f >= toiT ? ROUGE : "#7FE3F0"} s={0.8} label="RDV 17:00" />
      </Svg>
      {f < toiT + 6 && <Tampon f={f - avanceW} text="1 H D'AVANCE" color={CYAN} x={540} y={700} angle={-6} size={96} />}
      <Sfx at={avanceW} name="impact" volume={0.4} />
      <Sfx at={toiT - 4} name="whoosh" volume={0.35} />
      <Pieces at={[deux, deux + 6]} volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s09 — ton mariage : le train a 2 h de retard, 200 invités t'attendent ———

const Gare: React.FC<{ clign: boolean }> = ({ clign }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #18203A 0%, #232C4A 60%, #141A2C 100%)" }}>
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute" }}>
      <g style={{ filter: "blur(8px)" }}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-40 + i * 300} y={440} width={30} height={1200} fill="#2E3858" />)}
        <path d="M -40 470 Q 540 380 1120 470" stroke="#2E3858" strokeWidth={30} fill="none" />
        <rect x={0} y={1460} width={W} height={460} fill="#2A2F3E" />
        <rect x={0} y={1460} width={W} height={18} fill={JAUNE} opacity={0.7} />
      </g>
      <rect x={70} y={520} width={940} height={360} rx={18} fill="#0A0C14" stroke="#3A4256" strokeWidth={10} />
      <text x={110} y={590} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#C9D2E6" letterSpacing={4}>DÉPARTS</text>
      {[
        ["TER 812", "15:00", "À L'HEURE", "#7FE3F0"],
        ["TGV 6142", "15:00", "+120 MIN", ROUGE],
        ["RER B", "15:10", "SUPPRIMÉ", ROUGE],
      ].map(([t, h, e, c], i) => (
        <g key={i} opacity={i === 1 && !clign ? 0.35 : 1}>
          <text x={110} y={680 + i * 80} fontFamily={FONT} fontWeight={800} fontSize={50} fill="#FFD27A">{t}</text>
          <text x={470} y={680 + i * 80} fontFamily={FONT} fontWeight={800} fontSize={50} fill="#FFD27A">{h}</text>
          <text x={970} y={680 + i * 80} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={50} fill={c}>{e}</text>
        </g>
      ))}
      <rect x={90} y={640 + 80 - 52} width={900} height={66} rx={8} fill="none" stroke={ROUGE} strokeWidth={5} opacity={clign ? 0.8 : 0} />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(3,4,12,0.7) 100%)" }} />
  </AbsoluteFill>
);

// Salle de mariage : mur crème, arche de fleurs, guirlandes (floue).
const SalleMariage: React.FC<{ blur?: number }> = ({ blur = 14 }) => (
  <AbsoluteFill>
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute", filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murMar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A4658" />
          <stop offset="1" stopColor="#8A6A6E" />
        </linearGradient>
      </defs>
      <rect width={W} height={1920} fill="url(#murMar)" />
      <path d="M 300 1500 L 300 820 Q 540 560 780 820 L 780 1500" stroke="#E8D9C0" strokeWidth={46} fill="none" />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = Math.PI + (i / 15) * Math.PI;
        return <circle key={i} cx={540 + Math.cos(a) * 250} cy={830 + Math.sin(a) * 250} r={34} fill={i % 2 ? "#F2B8C6" : "#FFFFFF"} />;
      })}
      {Array.from({ length: 18 }).map((_, i) => (
        <circle key={`l${i}`} cx={40 + i * 60} cy={520 + Math.sin(i / 2) * 30} r={12} fill="#FFE2A0" />
      ))}
      <rect y={1500} width={W} height={420} fill="#3A2A30" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(5,3,8,0.6) 100%)" }} />
  </AbsoluteFill>
);

// Rangée d'invités vus de face (têtes et épaules), qui regardent leur montre.
const Invites: React.FC<{ f: number; y: number; n: number; s: number; graine: string; trou?: number; expr?: Expression }> = ({ f, y, n, s, graine, trou, expr }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      if (i === trou) return null;
      const x = (W / n) * (i + 0.5) + (random(`${graine}x${i}`) - 0.5) * 30;
      const yy = y + Math.sin(f / 9 + i) * 3;
      const r = 62 * s;
      const habit = ["#5E6472", "#7A5A9E", "#9CC0E4", "#C8413B", "#3E9A5A", "#D49A2E"][Math.floor(random(`${graine}h${i}`) * 6)];
      return (
        <g key={i}>
          <path d={`M ${x - r * 1.5} ${yy + r * 2.6} Q ${x - r * 1.4} ${yy + r * 0.9} ${x} ${yy + r * 0.9} Q ${x + r * 1.4} ${yy + r * 0.9} ${x + r * 1.5} ${yy + r * 2.6} Z`} fill={habit} />
          <circle cx={x - 6 * s} cy={yy - 6 * s} r={r} fill={C.liserePeche} opacity={0.5} />
          <circle cx={x} cy={yy} r={r} fill={C.silhouette} />
          <g transform={`translate(${x} ${yy}) scale(${s * 0.65})`}>
            {expr ? null : (
              <g fill={C.visage}>
                <path d={`M -42 4 L -14 4 A 14 8 0 0 1 -42 4 Z`} />
                <path d={`M 14 4 L 42 4 A 14 8 0 0 1 14 4 Z`} />
                <rect x={-42} y={-30} width={28} height={7} rx={3} transform="rotate(8 -28 -26)" />
                <rect x={14} y={-30} width={28} height={7} rx={3} transform="rotate(-8 28 -26)" />
                <rect x={-14} y={40} width={28} height={6} rx={3} />
              </g>
            )}
          </g>
        </g>
      );
    })}
  </g>
);

export const Train: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const retard = mot(p, "s09", 6);
  const cut = mot(p, "s09", 7) - 2;
  const clign = Math.floor(f / 6) % 2 === 0;
  if (f < cut) {
    const toi: Place = { x: 540, y: 1700, scale: 1.15, pose: withLean(poseAt(f, FPS, [[0, P.debout], [retard - 6, P.hausse]]), Math.sin(f / 2) * 2) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.06} origin="50% 55%" shake={f >= retard ? lin(f, retard, retard + 10, 10, 0) : 0}>
          <Gare clign={clign} />
          <Svg>
            <Stickman {...toi} {...TOI_MARIE} expr={f >= retard - 6 ? E.panique : E.inquiet} blink={0} />
            {(() => {
              const b = jointWorld(toi, "shoulderFront");
              return <circle cx={b.x - 10} cy={b.y + 40} r={16} fill="#FFFFFF" stroke="#F2B8C6" strokeWidth={6} />;
            })()}
            <Pastille {...audessus(toi, 40)} text="LE MARIÉ" color={JAUNE} k={ressort(f - 4, 240, 12)} fs={44} />
          </Svg>
        </Camera>
        <Sfx at={retard - 6} name="erreur" volume={0.45} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const deuxCents = mot(p, "s09", 8);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.08} origin="50% 55%">
        <SalleMariage />
        <Svg>
          <Invites f={f} y={980} n={7} s={0.8} graine="r1" />
          <Invites f={f + 5} y={1170} n={6} s={1.0} graine="r2" />
          <Invites f={f + 9} y={1400} n={5} s={1.25} graine="r3" />
        </Svg>
      </Camera>
      <Tampon f={f - deuxCents} text="200 INVITÉS" color={JAUNE} x={540} y={700} angle={-6} size={110} />
      <Sfx at={cut + 1} name="whoosh" volume={0.3} />
      <Sfx at={deuxCents} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s10, s10b — 2 h × 200 personnes = 24 000 €, ton compte plonge dans le rouge ———

export const Facture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const imp = [mot(p, "s10", 0), mot(p, "s10", 3)];
  const tot = mot(p, "s10", 6);
  const cut = p.s.s10b;
  if (f < cut) {
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #3A1E28 0%, #1C0E16 60%, #0A0608 100%)" }}>
        <Svg>
          <circle cx={540} cy={820} r={420} fill={ROUGE} opacity={0.1 * lin(f, tot, tot + 10)} style={{ filter: "blur(60px)" }} />
          <Ticket f={f} n={3} lignes={[
            { label: "RETARD", value: "120 MIN", color: ROUGE },
            { label: "INVITÉS", value: "× 200", color: ROUGE },
          ]} imp={imp} total="24 000 €" totalColor={ROUGE} tot={tot} payeur="PAYÉ PAR : TOI" payeurColor={ROUGE} y={510} w={700} />
        </Svg>
        {sfxTicket(imp, tot)}
        <Sfx at={tot} name="impact" volume={0.55} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const rouge = mot(p, "s10b", 5);
  const toi: Place = { x: 540, y: 1150 + 516 * 1.6, scale: 1.6, pose: withLean({ ...P.debout, head: 10, armBack: [30, 120], armFront: [40, 120] }, Math.sin(f / 3) * 2) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.08} origin="50% 50%" shake={lin(f, rouge, rouge + 14, 12, 0)}>
        <SalleMariage blur={24} />
        <Svg>
          <Stickman {...toi} {...TOI_MARIE} expr={E.sanglots} blink={0} />
        </Svg>
      </Camera>
      <AbsoluteFill style={{ background: ROUGE, mixBlendMode: "multiply", opacity: lin(f, rouge - 4, rouge + 4, 0, 0.45) }} />
      <Tampon f={f - rouge} text={`−${fmt(23502)} €`} color={ROUGE} x={540} y={700} angle={-6} size={110} />
      <Sfx at={rouge} name="erreur" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s11, s11b — au premier rang, ton témoin encaisse : Léo ———

export const Temoin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const encaisse = mot(p, "s11", 6);
  const leoW = p.s.s11b;
  const leo: Place = { x: 540, y: 1390 + H0 * 1.1, scale: 1.1, pose: withLean(f >= encaisse ? P.assisBras : P.assisMains, f >= encaisse ? Math.sin(f / 3) * 2 : breathe(f)) };
  const zoom = lin(f, leoW - 2, leoW + 12, 1.0, 1.25);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom * interpolate(f, [0, d], [1.0, 1.04])})`, transformOrigin: "50% 62%" }}>
        <SalleMariage />
        <Svg>
          <Invites f={f} y={900} n={7} s={0.8} graine="t1" />
          <Invites f={f + 5} y={1080} n={6} s={0.95} graine="t2" />
          <rect x={0} y={1320} width={W} height={30} fill="#2A1E22" />
          <Stickman {...leo} {...LEO_TEMOIN} expr={f >= encaisse ? FIER : SOURNOIS} blink={blinkAt(f, 2)} />
          {f >= encaisse && <PluiePieces f={f - encaisse} n={24} x0={300} x1={780} y0={420} y1={930} />}
          <Pastille {...audessus(leo, 40)} text="TÉMOIN" color={CYAN} k={ressort(f - mot(p, "s11", 5), 240, 12) * (f >= leoW ? 0 : 1)} fs={44} />
          <Pastille {...audessus(leo, 40)} text="LÉO" color={CYAN} k={ressort(f - leoW, 240, 12)} fs={58} />
          {f >= encaisse && <Gain f={(f - encaisse - 6) % 26} x={790} y={980} text="+120 €" color={VERT} size={70} />}
        </Svg>
      </AbsoluteFill>
      <Pieces at={ticks(encaisse, encaisse + 30, 6)} volume={0.3} />
      <Sfx at={leoW} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};
