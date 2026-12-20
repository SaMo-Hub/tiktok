import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { Restaurant } from "../../decor/Restaurant";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Confettis, Flash, FondNuit, Onde } from "../../ui/Habillage";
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
const fin = (p: PlanProps, id: string) => {
  const l = p.m[id];
  return l && l.length ? l[l.length - 1] + 10 : p.d;
};

const PECHE = C.liserePeche;
const FROID = C.lisereFroid;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const BLANC = C.visage;
const ROSE = "#E8728A";
const ENCRE = C.silhouette;
const R = BONES.headR;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118; // chute hanche → pied en position assise

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; tete?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, tete, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={tete ?? look.tete} shadow={false} opacity={opacity} />
);

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  assis: POSES.assis,
  bras: { ...POSES.debout, lean: -6, head: -10, armBack: [-160, 10], armFront: [160, -10] },
  verse: { ...POSES.debout, lean: 6, head: 10, armBack: [-14, 8], armFront: [100, 10] },
  recule: { ...POSES.debout, lean: -14, head: -10, armBack: [-40, -100], armFront: [60, 100] },
  serveur: { ...POSES.debout, lean: 0, head: -2, armBack: [-10, 6], armFront: [30, 100] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  pleure: { ...POSES.debout, lean: 12, head: 16, armBack: [40, 150], armFront: [46, 150] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 20], armFront: [150, 20] },
  penche: { ...POSES.debout, lean: 30, head: 18, armBack: [-20, 10], armFront: [40, 40] },
  affale: { ...POSES.assis, lean: -24, head: -4, armBack: [30, 40], armFront: [50, 70] },
  boude: { ...POSES.assis, lean: -6, head: -16, armBack: [60, 110], armFront: [70, 105] },
  assisSurpris: { ...POSES.assis, lean: -10, head: -6, armBack: [-140, 20], armFront: [140, -20] },
  litReveil: { ...POSES.assis, lean: -6, head: -4, armBack: [-150, 30], armFront: [150, -30] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;
const AMOUREUX: Expression = { eyes: "arc", browY: -0.06, browTilt: -8, mouth: "sourire", fx: { joues: true } };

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
  const w = text.length * fs * 0.66 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const Impact: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#FFF4C8" }) => {
  if (f < 0 || f > 14) return null;
  const k = ressort(f, 300, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={lin(f, 8, 14, 1, 0)}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const l2 = 58 + (i % 2) * 22;
        return <line key={i} x1={Math.cos(a) * 26} y1={Math.sin(a) * 26} x2={Math.cos(a) * l2} y2={Math.sin(a) * l2} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const w = text.length * size * 0.66 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(255,255,255,0.12)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Cœurs qui montent.
const Coeur: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number }> = ({ x, y, s = 1, color = ROSE, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={color} stroke={NOIR} strokeWidth={5}
    d="M 0 18 C -30 -6 -34 -30 -16 -36 C -6 -40 0 -32 0 -24 C 0 -32 6 -40 16 -36 C 34 -30 30 -6 0 18 Z" />
);
const Coeurs: React.FC<{ f: number; x: number; y: number; n?: number; s?: number; color?: string }> = ({ f, x, y, n = 4, s = 1, color = ROSE }) => {
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f + i * 11) % 40) + 40) % 40;
        return <Coeur key={i} x={x + (i - (n - 1) / 2) * 60 * s + Math.sin((f + i * 9) / 7) * 14} y={y - t * 4 * s} s={s * (0.8 + 0.4 * random(`c${i}`))} color={color}
          o={interpolate(t, [0, 6, 30, 40], [0, 1, 1, 0])} />;
      })}
    </g>
  );
};

// Étoile à 5 branches centrée en 0.
const etoile = (r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

// Rangée de cinq étoiles : les « note » premières s'allument une à une à partir de t0.
const Etoiles: React.FC<{ x: number; y: number; note: number; f: number; t0?: number; pas?: number; r?: number; gap?: number; vide?: string }> = ({
  x, y, note, f, t0 = 0, pas = 4, r = 46, gap = 112, vide = "#D9D3C6",
}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const cx = x + (i - 2) * gap;
      const k = i < note ? ressort(f - t0 - i * pas, 340, 10) : 0;
      return (
        <g key={i} transform={`translate(${cx} ${y})`}>
          <path d={etoile(r)} fill={vide} stroke="#00000022" strokeWidth={3} strokeLinejoin="round" />
          {k > 0.01 && (
            <g transform={`scale(${k})`}>
              <path d={etoile(r * 1.25)} fill={JAUNE} opacity={0.3} style={{ filter: "blur(6px)" }} />
              <path d={etoile(r)} fill={JAUNE} stroke="#B88A10" strokeWidth={4} strokeLinejoin="round" />
            </g>
          )}
        </g>
      );
    })}
  </g>
);

// Petite fiche d'avis flottante (ouverture, cinq étoiles, fin).
const MiniAvis: React.FC<{ x: number; y: number; k: number; note: number; f: number; t0?: number; pas?: number }> = ({ x, y, k, note, f, t0 = 0, pas = 4 }) => {
  if (k <= 0.01) return null;
  const rouge = note <= 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(-4) scale(${k})`}>
      <rect x={-300 + 12} y={-110 + 16} width={600} height={220} rx={30} fill="#000" opacity={0.35} />
      <rect x={-300} y={-110} width={600} height={220} rx={30} fill={CREME} />
      <circle cx={-232} cy={-46} r={40} fill="#2A2A36" />
      <g transform="translate(-232 -40) scale(0.36)"><TeteChat humeur="mepris" bouche="plate" /></g>
      <text x={-176} y={-50} fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>PACHA</text>
      <text x={-176} y={-14} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#8A7E70">A NOTÉ SON HUMAIN</text>
      <text x={250} y={-34} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={58} fill={rouge ? ROUGE : VERT}>{note}/5</text>
      <Etoiles x={0} y={54} note={note} f={f} t0={t0} pas={pas} r={34} gap={84} />
    </g>
  );
};

// Bulle de parole dessinée dans le SVG, pointe vers (px, py).
const Bulle: React.FC<{ x: number; y: number; px: number; py: number; text: string; k: number; fs?: number; color?: string }> = ({ x, y, px, py, text, k, fs = 46, color = NOIR }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.6 + 70;
  const h = fs * 1.7;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <path d={`M ${x - 26} ${y + h / 2 - 6} L ${px} ${py} L ${x + 26} ${y + h / 2 - 6} Z`} fill={CREME} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={CREME} />
      <text x={x} y={y + fs * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color}>{text}</text>
    </g>
  );
};

// ——— Pacha, le chat (silhouette noire, liseré froid, visage blanc) ———

type Humeur = "mepris" | "agace" | "rond" | "pitie" | "content" | "dort" | "choc";
type Bouche = "fermee" | "ouverte" | "plate";

// Tête du chat, centrée en 0 (rayon ≈ 90). mono = silhouette d'une seule couleur (liseré).
const TeteChat: React.FC<{ humeur: Humeur; bouche: Bouche; look?: { x: number; y: number }; mono?: string; blink?: number }> = ({ humeur, bouche, look = { x: 0, y: 0 }, mono, blink = 0 }) => {
  const ink = mono ?? ENCRE;
  const forme = (
    <g fill={ink}>
      <path d="M -86 -26 L -70 -116 L -18 -70 Z" strokeLinejoin="round" stroke={ink} strokeWidth={10} />
      <path d="M 86 -26 L 70 -116 L 18 -70 Z" strokeLinejoin="round" stroke={ink} strokeWidth={10} />
      <ellipse cx={0} cy={0} rx={94} ry={80} />
    </g>
  );
  if (mono) return forme;
  const yeux = [-34, 34].map((ex) => {
    const ey = -8;
    const lx = look.x * 7;
    const ly = look.y * 5;
    const ferme = blink > 0.6 && (humeur === "rond" || humeur === "pitie" || humeur === "choc");
    if (humeur === "content" || (ferme && humeur !== "choc"))
      return <path key={ex} d={`M ${ex - 20} ${ey + 4} Q ${ex} ${ey - 18} ${ex + 20} ${ey + 4}`} stroke={BLANC} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (humeur === "dort")
      return <path key={ex} d={`M ${ex - 20} ${ey - 2} Q ${ex} ${ey + 14} ${ex + 20} ${ey - 2}`} stroke={BLANC} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (humeur === "mepris" || humeur === "agace")
      return (
        <g key={ex}>
          <path d={`M ${ex - 23} ${ey - 2} Q ${ex} ${ey + 24} ${ex + 23} ${ey - 2} Z`} fill={BLANC} />
          <ellipse cx={ex + 2 + lx} cy={ey + 6 + ly * 0.4} rx={5} ry={8} fill={ENCRE} />
          <path d={`M ${ex - 27} ${ey - 3 + (ex < 0 ? 2 : -2) * (humeur === "agace" ? 3 : 0)} L ${ex + 25} ${ey - 3 - (ex < 0 ? 2 : -2) * (humeur === "agace" ? 3 : 0)}`} stroke={BLANC} strokeWidth={6} strokeLinecap="round" />
          {humeur === "agace" && <path d={ex < 0 ? `M ${ex - 24} ${ey - 40} L ${ex + 20} ${ey - 26}` : `M ${ex - 20} ${ey - 26} L ${ex + 24} ${ey - 40}`} stroke={BLANC} strokeWidth={8} strokeLinecap="round" />}
        </g>
      );
    if (humeur === "pitie")
      return (
        <g key={ex}>
          <circle cx={ex} cy={ey} r={28} fill={BLANC} />
          <circle cx={ex + lx} cy={ey + 2 + ly} r={20} fill={ENCRE} />
          <circle cx={ex - 7 + lx} cy={ey - 7 + ly} r={7} fill={BLANC} />
          <circle cx={ex + 7 + lx} cy={ey + 9 + ly} r={3} fill={BLANC} />
          <path d={ex < 0 ? `M ${ex - 26} ${ey - 36} L ${ex + 18} ${ey - 52}` : `M ${ex - 18} ${ey - 52} L ${ex + 26} ${ey - 36}`} stroke={BLANC} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    if (humeur === "choc")
      return (
        <g key={ex}>
          <circle cx={ex} cy={ey} r={30} fill={BLANC} />
          <circle cx={ex + lx * 0.5} cy={ey + ly * 0.5} r={6} fill={ENCRE} />
        </g>
      );
    return (
      <g key={ex}>
        <ellipse cx={ex} cy={ey} rx={21} ry={25} fill={BLANC} />
        <ellipse cx={ex + lx} cy={ey + ly} rx={7} ry={18} fill={ENCRE} />
        <circle cx={ex + 7 + lx} cy={ey - 10 + ly} r={4} fill={BLANC} />
      </g>
    );
  });
  return (
    <g>
      {forme}
      <path d="M -66 -40 L -60 -92 L -32 -66 Z M 66 -40 L 60 -92 L 32 -66 Z" fill="#3A2E40" />
      {yeux}
      {[-1, 1].map((sd) => (
        <g key={sd} stroke={BLANC} strokeWidth={3.5} opacity={0.6} strokeLinecap="round">
          <line x1={sd * 34} y1={26} x2={sd * 104} y2={12} />
          <line x1={sd * 34} y1={32} x2={sd * 108} y2={32} />
          <line x1={sd * 34} y1={38} x2={sd * 100} y2={52} />
        </g>
      ))}
      <path d="M -12 16 L 12 16 L 0 28 Z" fill={ROSE} />
      {bouche === "ouverte" ? (
        <path d="M -20 34 Q 0 74 20 34 Q 0 42 -20 34 Z" fill="#5A1E2A" stroke={BLANC} strokeWidth={5} strokeLinejoin="round" />
      ) : bouche === "plate" ? (
        <path d="M -16 42 L 16 39" stroke={BLANC} strokeWidth={5} strokeLinecap="round" />
      ) : (
        <path d="M 0 28 L 0 36 M -17 36 Q -8 46 0 36 Q 8 46 17 36" stroke={BLANC} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

type ChatProps = {
  x: number; y: number; s?: number; f: number; facing?: 1 | -1; humeur: Humeur; parle?: boolean; look?: { x: number; y: number };
  couche?: boolean; queue?: "basse" | "haute"; incl?: number; baisse?: number; rot?: number; blink?: number; ombre?: boolean;
};

// Chat assis (ou couché en boule si couche), face vers +x. (x, y) = sol sous le chat.
const Chat: React.FC<ChatProps> = ({ x, y, s = 1, f, facing = 1, humeur, parle: parleK, look, couche, queue = "basse", incl = 0, baisse = 0, rot = 0, blink = 0, ombre = true }) => {
  const bouche: Bouche = parleK && Math.floor(f / 3) % 2 === 0 ? "ouverte" : humeur === "mepris" || humeur === "agace" ? "plate" : "fermee";
  const w = Math.sin(f / 9) * 14;
  const tete = couche ? { x: 112, y: -112, s: 0.82 } : { x: 18, y: -272 + baisse, s: 1 };
  const corps = (ink: string) => (
    <g fill={ink} stroke={ink}>
      {couche ? (
        <>
          <ellipse cx={0} cy={-62} rx={132} ry={64} strokeWidth={0} />
          <path d={`M -122 -34 Q ${-150} ${-4} -60 2 Q 20 6 70 -6`} strokeWidth={24} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {queue === "haute" ? (
            <path d={`M -78 -90 Q -150 -190 ${-112 + w} -330 Q ${-96 + w} -372 ${-62 + w} -352`} strokeWidth={24} fill="none" strokeLinecap="round" />
          ) : (
            <path d={`M -70 -16 Q -172 -4 ${-150 + w * 0.6} ${-96 + w * 0.3}`} strokeWidth={24} fill="none" strokeLinecap="round" />
          )}
          <path d="M -92 0 C -112 -110 -72 -205 6 -212 C 84 -205 118 -110 98 0 Z" strokeWidth={0} />
          <rect x={10} y={-134} width={34} height={134} rx={17} strokeWidth={0} />
          <rect x={56} y={-134} width={34} height={134} rx={17} strokeWidth={0} />
        </>
      )}
    </g>
  );
  const teteG = (mono?: string) => (
    <g transform={`translate(${tete.x} ${tete.y}) rotate(${incl}) scale(${tete.s})`}>
      <TeteChat humeur={humeur} bouche={bouche} look={look} mono={mono} blink={blink} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${rot} 0 -100)`}>
      {ombre && <ellipse cx={0} cy={4} rx={couche ? 150 : 120} ry={14} fill="#000" opacity={0.3} />}
      <g transform="translate(-10 -8)">{corps(FROID)}{teteG(FROID)}</g>
      {corps(ENCRE)}
      {teteG()}
    </g>
  );
};

// Ondes de « traduction » entre deux points.
const Traduction: React.FC<{ f: number; x: number; y: number; dir?: 1 | -1; color?: string; k?: number }> = ({ f, x, y, dir = 1, color = C.cyan, k = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {[0, 1, 2].map((i) => {
        const t = ((f / 18 + i / 3) % 1 + 1) % 1;
        const r = 30 + t * 90;
        return <path key={i} d={`M ${x + dir * r * 0.5} ${y - r * 0.8} Q ${x + dir * r * 1.05} ${y} ${x + dir * r * 0.5} ${y + r * 0.8}`} stroke={color} strokeWidth={9}
          fill="none" strokeLinecap="round" opacity={Math.sin(t * Math.PI)} />;
      })}
    </g>
  );
};

// ——— Le canapé du salon (ouverture, câlins, ignorance, fin) ———

const SOL = 1640;
const ASSISE = SOL - 150;
const Canape: React.FC<{ x0?: number; x1?: number; avant?: boolean }> = ({ x0 = 120, x1 = 700, avant }) =>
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
const assis = (x: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: ASSISE - 10 + H0 * scale, scale, facing, pose });

// Scène commune à l'ouverture et à la fin (même cadrage, pour la boucle).
const OUV_TOI = { x: 830, y: SOL + 80, scale: 0.95 };
const OUV_CHAT = { x: 470, y: ASSISE + 4, s: 0.82 };
const ScOuverture: React.FC<{ f: number; toi: Place; exprToi: Expression; chat: Partial<ChatProps>; avis: { k: number; note: number; t0: number }; children?: React.ReactNode }> = ({
  f, toi, exprToi, chat, avis, children,
}) => (
  <>
    <Salon blur={16} />
    <Svg>
      <Canape />
      <Canape avant />
      <Chat x={OUV_CHAT.x} y={OUV_CHAT.y} s={OUV_CHAT.s} f={f} humeur="mepris" {...chat} />
      <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
      <MiniAvis x={450} y={760} k={avis.k} note={avis.note} f={f} t0={avis.t0} />
      {children}
    </Svg>
  </>
);

// ——— s01 — ouverture : une étoile sur cinq ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const face = mot(p, "s01b", 5);
  const toi: Place = { ...OUV_TOI, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.recule], [face, P.surpris]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, E.panique], [face, { ...E.panique, look: { x: 0.3, y: 0.2 } }]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%">
        <ScOuverture f={f} toi={toi} exprToi={expr} chat={{ parle: f >= mot(p, "s01b", 0) - 4 && f < face + 8, look: { x: 1, y: 0 } }} avis={{ k: 1, note: 1, t0: -30 }}>
          <Traduction f={f} x={600} y={1170} dir={1} k={lin(f, mot(p, "s01b", 0) - 4, mot(p, "s01b", 0) + 4) * lin(f, face + 10, face + 20, 1, 0)} />
        </ScOuverture>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02 — la règle : tu comprends tous les animaux ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const animaux = mot(p, "s02", 6);
  const place: Place = { x: 540, y: 1960, scale: 1.4, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [animaux, P.bras]], 200), breathe(f)) };
  const tete = jointWorld(place, "head");
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0, y: -0.5 } }], [animaux, E.ebahi]]);
  const cris: [string, number, number, number][] = [["MIAOU", 200, 640, 2], ["OUAF", 870, 700, 8], ["ROUCOU", 270, 900, 14], ["COUIC", 840, 960, 20]];
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(127,227,240,0.18) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          {[0, 12, 24, 36].map((o) => <Onde key={o} f={(f - animaux + 2 - o + 48) % 48} x={tete.x} y={tete.y} color={C.cyan} max={360} />)}
          {cris.map(([t, x, y, at]) => {
            const k = ressort(f - at, 300, 11);
            const trad = f >= animaux;
            return (
              <g key={t}>
                <Bulle x={x} y={y} px={tete.x + (x < 540 ? -60 : 60)} py={tete.y - 40} text={trad ? "TRADUIT" : t} k={k} fs={46} color={trad ? VERT : NOIR} />
              </g>
            );
          })}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
          <Pastille x={540} y={520} text="TU COMPRENDS LES ANIMAUX" color={C.cyan} k={ressort(f - animaux, 260, 12)} fs={40} />
        </Svg>
      </Camera>
      <Flash f={f - animaux} dur={4} color="rgba(127,227,240,0.5)" />
    </AbsoluteFill>
  );
};

// ——— s02b — le pigeon, le chien du voisin ———

const Pigeon: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const hoche = Math.sin(f / 4) * 6;
  const forme = (ink: string) => (
    <g fill={ink}>
      <path d="M -60 -40 L -120 -24 L -62 -14 Z" />
      <ellipse cx={0} cy={-48} rx={70} ry={44} />
      <circle cx={52 + hoche} cy={-104} r={32} />
      <path d={`M ${30 + hoche} -96 Q 30 -60 50 -50 L 20 -50 Z`} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g stroke="#E8B04A" strokeWidth={6}><line x1={-10} y1={-6} x2={-14} y2={6} /><line x1={14} y1={-6} x2={18} y2={6} /></g>
      <g transform="translate(-8 -6)">{forme(FROID)}</g>
      {forme(ENCRE)}
      <path d={`M ${80 + hoche} -108 L ${104 + hoche} -100 L ${80 + hoche} -94 Z`} fill="#E8B04A" />
      <circle cx={62 + hoche} cy={-112} r={9} fill={BLANC} />
      <circle cx={64 + hoche} cy={-112} r={4} fill={ENCRE} />
      <path d={`M ${50 + hoche} -128 L ${74 + hoche} -122`} stroke={BLANC} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Chien: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const queue = Math.sin(f / 1.6) * 22;
  const saut = Math.abs(Math.sin(f / 4)) * 16;
  const corps = (fill: string) => (
    <g fill={fill} stroke={fill}>
      <ellipse cx={0} cy={-170} rx={130} ry={62} />
      {[-90, -50, 60, 100].map((lx, i) => <line key={i} x1={lx} y1={-150} x2={lx + (i % 2 ? 6 : -6)} y2={-6} strokeWidth={26} strokeLinecap="round" />)}
      <path d={`M -120 -190 Q ${-190 - queue} -260 ${-170 - queue} -320`} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M 100 -190 L 150 -260" strokeWidth={60} strokeLinecap="round" />
      <circle cx={170} cy={-280} r={66} />
      <ellipse cx={238} cy={-262} rx={52} ry={34} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - saut}) scale(${s})`}>
      <g transform="translate(-10 -8)">{corps(FROID)}</g>
      {corps(ENCRE)}
      <path d="M 150 -330 Q 100 -330 110 -250 Q 130 -260 150 -330 Z" fill="#2A2A34" />
      <ellipse cx={282} cy={-272} rx={14} ry={11} fill={ENCRE} />
      <circle cx={190} cy={-300} r={20} fill={BLANC} />
      <circle cx={194} cy={-298} r={12} fill={ENCRE} />
      <path d="M 236 -236 Q 238 -196 222 -194 Q 212 -196 214 -236 Z" fill={ROSE} />
    </g>
  );
};

const Cadre: React.FC<{ x: number; y: number; w: number; h: number; k: number; fond: string; titre: string; children: React.ReactNode; id: string }> = ({ x, y, w, h, k, fond, titre, children, id }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <rect x={x - w / 2 + 10} y={y - h / 2 + 14} width={w} height={h} rx={26} fill="#000" opacity={0.35} />
      <clipPath id={`cadre-${id}`}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={26} /></clipPath>
      <g clipPath={`url(#cadre-${id})`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={fond} />
        {children}
      </g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={26} fill="none" stroke="#3A4670" strokeWidth={6} />
      <text x={x - w / 2 + 28} y={y - h / 2 + 56} fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME} letterSpacing={2}>{titre}</text>
    </g>
  );
};

export const Animaux: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pigeon = mot(p, "s02b", 1);
  const chien = mot(p, "s02b", 5);
  const kP = ressort(f - pigeon + 4, 220, 12);
  const kC = ressort(f - chien + 4, 220, 12);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 50%">
        <Svg>
          <Cadre id="pigeon" x={540} y={760} w={900} h={440} k={kP} fond="#2C3A5E" titre="LE PIGEON DU BALCON">
            <rect x={90} y={760} width={900} height={20} fill="#6A7488" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={110 + i * 105} y={780} width={14} height={220} fill="#6A7488" />)}
            <Pigeon x={300} y={760} s={1.25} f={f} />
            <Bulle x={680} y={640} px={420} py={640} text="T'AS VU TA TÊTE ?" k={ressort(f - pigeon - 6, 280, 12)} fs={44} />
          </Cadre>
          <Cadre id="chien" x={540} y={1240} w={900} h={440} k={kC} fond="#3A4A3A" titre="LE CHIEN DU VOISIN">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={100 + i * 110} y={1300} width={70} height={180} rx={8} fill="#8A6A44" />)}
            <Chien x={250} y={1450} s={0.8} f={f} />
            <Bulle x={700} y={1130} px={520} py={1180} text="BALLE ? BALLE ?" k={ressort(f - chien - 6, 280, 12)} fs={44} />
          </Cadre>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02c-d — Pacha, six ans, 2 190 gamelles ———

const Coussin: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <ellipse cx={x} cy={y + 30} rx={w / 2 + 20} ry={30} fill="#000" opacity={0.3} />
    <rect x={x - w / 2} y={y - 40} width={w} height={80} rx={40} fill="#A2463E" />
    <rect x={x - w / 2 + 20} y={y - 40} width={w - 40} height={18} rx={9} fill="#C2645A" />
  </g>
);

export const PachaPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pacha = mot(p, "s02c", 4);
  const ans = mot(p, "s02d", 1);
  const nourris = mot(p, "s02d", 5);
  const savoir = mot(p, "s02d", 9);
  const toi: Place = { x: 230, y: 2080, scale: 1.25, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [nourris, P.fier]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: -0.2 } }], [nourris, E.fier], [savoir, { ...E.sournois, mouth: "sourire", look: { x: 1, y: -0.2 } }]]);
  const humeur: Humeur = f < pacha ? "rond" : f < savoir ? "mepris" : "agace";
  const cligne = f >= pacha + 10 && f < pacha + 22 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Salon blur={20} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.25)" }} />
      <Camera f={f} d={d} from={1.06} to={1.0} origin="60% 55%">
        <Svg>
          <Coussin x={720} y={1610} w={460} />
          <Chat x={720} y={1580} s={1.55} f={f} facing={-1} humeur={humeur} look={{ x: f < savoir ? -0.2 : -1, y: 0 }} blink={cligne} incl={f >= savoir ? -8 : 0} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} />
          <Pastille x={700} y={560} text="PACHA · 6 ANS" color={JAUNE} k={ressort(f - pacha + 2, 260, 12)} fs={46} />
          <Pastille x={700} y={680} text="2 190 GAMELLES" color={FROID} k={ressort(f - nourris, 260, 12)} fs={42} />
          {f >= savoir && <Pop f={f - savoir} x={430} y={1150} text="?!" color={C.cyan} size={110} dur={60} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes « AVIS N° » : fiche d'avis client qui tombe ———

export const CarteAvis: React.FC<PlanProps & { n: number; sujet: string; note: number; commentaire: string; idc: string; couleur: string }> = (p) => {
  const { f, d, n, sujet, note, commentaire, idc, couleur } = p;
  const kM = ressort(f, 150, 11);
  const balance = Math.sin(f / 5) * 5 * Math.exp(-f / 18);
  const tSujet = Math.max(10, Math.min(mot(p, idc, 3), d - 32));
  const tEt = tSujet + 5;
  const tCom = Math.min(tEt + note * 4 + 6, d - 20);
  const tTampon = d - 11;
  const X = 540;
  const T = 520;
  const CW = 820;
  const CH = 800;
  const nCar = Math.floor(lin(f, tCom, tCom + 12, 0, commentaire.length + 2));
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(245,197,48,0.16) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%" shake={f >= tTampon && f < tTampon + 6 ? 8 : 0}>
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${T})`}>
            <rect x={X - CW / 2 + 16} y={T + 22} width={CW} height={CH} rx={40} fill="#000" opacity={0.4} />
            <rect x={X - CW / 2} y={T} width={CW} height={CH} rx={40} fill={CREME} />
            {/* en-tête : l'auteur de l'avis */}
            <circle cx={X - 300} cy={T + 96} r={60} fill="#2A2A36" />
            <g transform={`translate(${X - 300} ${T + 104}) scale(0.52)`}><TeteChat humeur="mepris" bouche="plate" /></g>
            <text x={X - 214} y={T + 92} fontFamily={FONT} fontWeight={900} fontSize={54} fill={NOIR}>PACHA</text>
            <text x={X - 214} y={T + 134} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#8A7E70">CLIENT DEPUIS 6 ANS</text>
            <g transform={`translate(${X + 300} ${T + 92})`}>
              <circle r={34} fill={couleur} />
              <path d="M -14 0 L -4 12 L 16 -12" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <line x1={X - CW / 2 + 40} y1={T + 180} x2={X + CW / 2 - 40} y2={T + 180} stroke="#D9CDB8" strokeWidth={4} />
            <text x={X} y={T + 300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={118} fill={NOIR}>AVIS N°{n}</text>
            <g transform={`translate(${X} ${T + 392}) scale(${ressort(f - tSujet, 280, 12)})`}>
              <rect x={-(sujet.length * 18 + 50)} y={-44} width={sujet.length * 36 + 100} height={88} rx={44} fill={couleur} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
            </g>
            <Etoiles x={X} y={T + 530} note={note} f={f} t0={tEt} pas={4} r={52} gap={132} />
            {f >= tCom && (
              <text x={X} y={T + 690} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#5A5048">
                {`« ${commentaire} »`.slice(0, nCar + 2)}
              </text>
            )}
            <TamponSvg f={f - tTampon} x={X + 210} y={T + 560} text={`${note}/5`} color={ROUGE} size={110} angle={-12} />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Avis n°1 : la gamelle ———

const Gamelle: React.FC<{ x: number; y: number; s?: number; plein: number }> = ({ x, y, s = 1, plein }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {plein > 0.01 && Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={-60 + (i % 5) * 30 + (i > 4 ? 14 : 0)} cy={-44 - (i > 4 ? 16 : 0) + (1 - plein) * 30} r={13} fill="#A8743E" opacity={plein} />
    ))}
    <path d="M -100 -50 L 100 -50 L 80 0 L -80 0 Z" fill="#C8413B" />
    <rect x={-104} y={-60} width={208} height={18} rx={9} fill="#E0574F" />
    <text x={0} y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#FFE6E0">PACHA</text>
  </g>
);

const Sachet: React.FC = () => (
  <g transform="rotate(-120)">
    <rect x={-50} y={-30} width={100} height={150} rx={10} fill="#E8913A" />
    <rect x={-50} y={-30} width={100} height={26} fill="#C8742A" />
    <path d="M -24 40 L 24 40 L 0 76 Z" fill="#FFF4DC" />
  </g>
);

const Pendule: React.FC<{ x: number; y: number; r?: number; h: number; m: number }> = ({ x, y, r = 80, h, m }) => {
  const am = (m / 60) * 360;
  const ah = ((h % 12) / 12) * 360 + m / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 10} fill="#2A2026" />
      <circle r={r} fill={CREME} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + 20} stroke={NOIR} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={NOIR} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ah})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={NOIR} strokeWidth={6} strokeLinecap="round" transform={`rotate(${am})`} />
    </g>
  );
};

export const GamellePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const remplis = mot(p, "s03", 3);
  const renifle = mot(p, "s03", 6);
  const soupire = mot(p, "s03", 8);
  const reponse = p.s.s03b ?? d;
  const finRep = fin(p, "s03b");
  const plein = lin(f, remplis, remplis + 20);
  const toi: Place = {
    x: 330, y: 1640, scale: 0.95, facing: 1,
    pose: withLean(poseAt(f, FPS, [[0, P.debout], [remplis - 6, P.verse], [renifle + 4, P.debout], [reponse, P.recule]], 200), breathe(f)),
  };
  const exprToi = exprAt(f, [[0, E.joie], [remplis, E.fier], [soupire, { ...E.inquiet, look: { x: 1, y: 0.4 } }], [reponse + 6, E.choc], [mot(p, "s03b", 5), { ...E.panique, fx: { sueur: true } }]]);
  const main = jointWorld(toi, "handFront");
  const baisse = f >= renifle && f < soupire ? 40 : 0;
  const humeur: Humeur = f < renifle ? "rond" : f < soupire ? "mepris" : "agace";
  return (
    <AbsoluteFill>
      <Cuisine blur={16} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="60% 70%">
        <Svg>
          <Pendule x={820} y={620} h={7} m={lin(f, 0, d, 0, 4)} />
          <Pastille x={820} y={790} text="7 H 00" color={JAUNE} k={ressort(f - 2, 260, 12)} fs={40} />
          <Gamelle x={650} y={1640} s={1.0} plein={plein} />
          {f >= remplis - 4 && f < remplis + 18 && Array.from({ length: 6 }, (_, i) => {
            const t = ((f - remplis + i * 3) % 12) / 12;
            return <circle key={i} cx={main.x + 30 + t * (620 - main.x - 30) + (i % 3) * 8} cy={main.y + 40 + t * (1590 - main.y - 40)} r={12} fill="#A8743E" />;
          })}
          <Chat x={830} y={1640} s={1.0} f={f} facing={-1} humeur={humeur} baisse={baisse} incl={baisse ? 18 : 0} parle={f >= reponse && f < finRep}
            look={{ x: f >= reponse ? -1 : 0, y: f < soupire ? 0.6 : 0 }} />
          {f >= soupire && f < soupire + 30 && (
            <g opacity={lin(f, soupire + 18, soupire + 30, 1, 0)}>
              <ellipse cx={700 - (f - soupire) * 2} cy={1380} rx={30 + (f - soupire)} ry={18 + (f - soupire) * 0.5} fill="#DCE6F2" opacity={0.7} />
              <Pop f={f - soupire} x={700} y={1300} text="PFFF" color={FROID} size={56} dur={30} />
            </g>
          )}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 4)} held={f >= remplis - 8 && f < renifle + 4 ? <Sachet /> : undefined} />
          <Traduction f={f} x={680} y={1340} dir={-1} k={f >= reponse && f < finRep + 8 ? 1 : 0} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Tu n'es pas son maître. Tu es son serveur. »
const Serviette: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -40 -10 L 40 -10 L 34 120 L -34 120 Z" fill="#F7F4EE" stroke="#C9C2B4" strokeWidth={4} />
    <line x1={-30} y1={100} x2={30} y2={100} stroke="#C9C2B4" strokeWidth={4} />
  </g>
);
const Noeud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 0 L -46 -26 L -46 26 Z M 0 0 L 46 -26 L 46 26 Z" fill="#111" stroke="#2A2A34" strokeWidth={4} strokeLinejoin="round" />
    <circle r={12} fill="#2A2A34" />
  </g>
);
const Plateau: React.FC = () => (
  <g>
    <ellipse cx={20} cy={-8} rx={120} ry={18} fill="#C9CEDC" stroke="#8E96A8" strokeWidth={4} />
    <g transform="translate(20 -18) scale(0.55)"><Gamelle x={0} y={0} plein={1} /></g>
  </g>
);

export const Serveur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const deux = mot(p, "s03c", 0);
  const maitre = mot(p, "s03c", 6);
  const serveur = mot(p, "s03c", 10);
  const toi: Place = { x: 320, y: 1720, scale: 1.05, facing: 1, pose: withLean(P.serveur, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.inquiet, look: { x: 1, y: -0.2 } }], [serveur, E.gene]]);
  const cou = jointWorld(toi, "shoulder");
  const coude = jointWorld(toi, "elbowBack");
  const kS = lin(f, serveur - 4, serveur + 4);
  return (
    <AbsoluteFill>
      <Restaurant blur={18} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.2)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 55%">
        <Svg>
          {/* table nappée, Pacha assis dessus, serviette au cou */}
          <rect x={560} y={1360} width={440} height={50} rx={10} fill="#F2ECDF" />
          <path d="M 560 1400 L 1000 1400 L 980 1560 L 580 1560 Z" fill="#E8E0D0" />
          <rect x={600} y={1560} width={24} height={110} fill="#2A2026" />
          <rect x={940} y={1560} width={24} height={110} fill="#2A2026" />
          <rect x={890} y={1290} width={14} height={70} fill="#E8E0D0" />
          <ellipse cx={897} cy={1280} rx={10} ry={18} fill="#FFD27A" style={{ filter: "drop-shadow(0 0 12px #FFD27A)" }} />
          <Chat x={760} y={1366} s={0.95} f={f} facing={-1} humeur={f < maitre ? "mepris" : "agace"} look={{ x: -1, y: 0.2 }} ombre={false} />
          <path d="M 690 1196 L 800 1196 L 745 1290 Z" fill="#FFFFFF" stroke="#C9C2B4" strokeWidth={4} strokeLinejoin="round" />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 5)} held={<Plateau />} />
          <g opacity={kS}>
            <Noeud x={cou.x + 8} y={cou.y - 6} s={toi.scale * 0.9} />
            <Serviette x={coude.x} y={coude.y - 10} s={toi.scale * 0.8} />
          </g>
          <MiniAvis x={540} y={620} k={ressort(f - deux, 240, 12)} note={2} f={f} t0={deux + 4} />
          <Pastille x={330} y={880} text="SERVEUR" color={JAUNE} k={ressort(f - serveur, 260, 12)} fs={62} />
          {f >= maitre && f < serveur && <Pop f={f - maitre} x={330} y={880} text="MAÎTRE ?" color={FROID} size={70} dur={serveur - maitre} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Avis n°2 : la souris sur l'oreiller ———

const Souris: React.FC<{ x: number; y: number; s?: number; cadeau?: number }> = ({ x, y, s = 1, cadeau = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 -10 Q -120 -10 -130 -50 Q -136 -80 -110 -84" stroke={ENCRE} strokeWidth={7} fill="none" strokeLinecap="round" />
    <g transform="translate(-6 -6)" fill={FROID}>
      <ellipse cx={0} cy={-30} rx={64} ry={32} />
      <circle cx={56} cy={-36} r={24} />
      <circle cx={42} cy={-66} r={18} />
    </g>
    <g fill="#4A4A56">
      <ellipse cx={0} cy={-30} rx={64} ry={32} />
      <circle cx={56} cy={-36} r={24} />
      <circle cx={42} cy={-66} r={18} />
    </g>
    <circle cx={42} cy={-66} r={9} fill={ROSE} />
    <circle cx={80} cy={-34} r={7} fill={ROSE} />
    <path d="M 52 -48 L 64 -36 M 64 -48 L 52 -36" stroke={BLANC} strokeWidth={4} strokeLinecap="round" />
    <line x1={-20} y1={-2} x2={-30} y2={10} stroke="#4A4A56" strokeWidth={6} strokeLinecap="round" />
    <line x1={20} y1={-2} x2={14} y2={10} stroke="#4A4A56" strokeWidth={6} strokeLinecap="round" />
    {cadeau > 0.01 && (
      <g transform={`translate(0 -34) scale(${cadeau})`}>
        <rect x={-10} y={-36} width={20} height={72} fill={ROUGE} />
        <path d="M 0 -36 Q -40 -76 -46 -46 Q -40 -26 0 -36 Z M 0 -36 Q 40 -76 46 -46 Q 40 -26 0 -36 Z" fill={ROUGE} stroke="#9A262C" strokeWidth={4} />
      </g>
    )}
  </g>
);

// Personnage couché, vu de côté : tête en (hx, hy), corps vers la gauche.
const Couche: React.FC<{ hx: number; hy: number; s: number; expr: Expression; f: number }> = ({ hx, hy, s, expr, f }) => (
  <g transform={`translate(${hx} ${hy}) rotate(90)`}>
    <Stickman x={0} y={515 * s} scale={s} facing={-1} pose={withLean({ lean: 0, head: -6, armBack: [-10, 0], armFront: [-12, 0], legBack: [0, 0], legFront: [2, 0] }, breathe(f, 0.4))}
      expr={expr} blink={0} shadow={false} outfit="pyjama" rims={[{ dx: 10, dy: -8, color: PECHE }]} />
  </g>
);

export const SourisPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pose = mot(p, "s04", 3);
  const souris = mot(p, "s04", 5);
  const cadeau = mot(p, "s04b", 5);
  const croyais = p.s.s04b ?? d;
  const tombe = lin(f, pose, pose + 8);
  const expr = exprAt(f, [[0, { eyes: "demi", lid: 1, eyeTilt: -4, browY: 0.06, browTilt: -6, mouth: "trait" }], [souris + 4, E.panique], [croyais, { ...E.inquiet, look: { x: 0.6, y: 0 } }], [cadeau, AMOUREUX]]);
  const HY = 1240;
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <AbsoluteFill style={{ background: "rgba(8,8,30,0.3)" }} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="60% 65%">
        <Svg>
          {/* lit */}
          <rect x={20} y={HY + 60} width={1060} height={140} rx={20} fill="#3A3150" />
          <rect x={20} y={HY + 200} width={1060} height={400} fill="#2A2238" />
          <rect x={700} y={HY - 40} width={330} height={120} rx={50} fill="#E8E4F2" />
          <Couche hx={820} hy={HY} s={0.62} expr={expr} f={f} />
          <path d={`M 20 ${HY + 110} L 20 ${HY - 10} Q 300 ${HY - 70} 700 ${HY - 30} Q 740 ${HY + 30} 720 ${HY + 110} Z`} fill="#4F6AA8" />
          <Chat x={500} y={HY - 20} s={0.85} f={f} facing={1} humeur={f < pose + 10 ? "rond" : "content"} look={{ x: 1, y: 0.4 }} incl={f >= pose - 6 && f < pose + 8 ? 22 : 0}
            baisse={f >= pose - 6 && f < pose + 8 ? 30 : 0} />
          {f >= pose - 10 && <Souris x={interpolate(tombe, [0, 1], [640, 760])} y={interpolate(tombe, [0, 1], [1050, HY - 40])} s={0.9} cadeau={ressort(f - cadeau, 260, 11)} />}
          <Impact f={f - pose - 8} x={760} y={HY - 70} s={1.1} />
          <Pastille x={560} y={640} text="UN CADEAU ?" color={ROSE} k={ressort(f - cadeau, 260, 12)} fs={52} />
          {f >= cadeau && <Coeurs f={f - cadeau} x={880} y={HY - 160} n={3} s={0.9} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Pacha en gros plan : « Tu ne chasses jamais… »
export const Pitie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const faim = fin(p, "s04c");
  const toi: Place = { x: 150, y: 2250, scale: 1.7, facing: 1, pose: withLean({ ...P.debout, head: -12 }, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.choc, look: { x: 1, y: -0.4 } }], [mot(p, "s04c", 7), { ...E.ebahi, look: { x: 1, y: -0.4 } }]]);
  return (
    <AbsoluteFill>
      <Chambre blur={22} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 55%, rgba(127,227,240,0.14) 0%, rgba(8,8,22,0.35) 60%)" }} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="62% 50%">
        <Svg>
          <Chat x={700} y={1720} s={2.05} f={f} facing={-1} humeur="pitie" parle={f < faim} look={{ x: -0.6, y: 0.2 }} blink={blinkAt(f, 7)} />
          <Souris x={420} y={1700} s={1.0} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={0} />
          <Traduction f={f} x={420} y={1000} dir={-1} k={f < faim ? 1 : 0} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Pour lui, tu es un gros chaton qui ne sait pas chasser. »
const Oreilles: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.62} ${-R * 0.7} L ${-R * 0.5} ${-R * 1.45} L ${-R * 0.02} ${-R * 0.94} Z`} fill={ENCRE} stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${R * 0.3} ${-R * 0.94} L ${R * 0.72} ${-R * 1.42} L ${R * 0.8} ${-R * 0.6} Z`} fill={ENCRE} stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${-R * 0.5} ${-R * 0.82} L ${-R * 0.44} ${-R * 1.24} L ${-R * 0.16} ${-R * 0.96} Z`} fill={ROSE} />
    <path d={`M ${R * 0.38} ${-R * 0.96} L ${R * 0.66} ${-R * 1.24} L ${R * 0.7} ${-R * 0.74} Z`} fill={ROSE} />
  </g>
);
const Bavoir: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 0 Q 0 30 70 0 Q 90 120 0 150 Q -90 120 -70 0 Z" fill="#F7F4EE" stroke="#E8728A" strokeWidth={8} />
    <path d="M -36 70 Q 0 40 30 70 Q 0 100 -36 70 Z M 30 70 L 50 54 L 50 86 Z" fill="#7FB6E8" />
  </g>
);
const Jauge: React.FC<{ x: number; y: number; w: number; v: number; k: number; titre: string }> = ({ x, y, w, v, k, titre }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
      <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME} letterSpacing={2}>{titre}</text>
      <rect x={-w / 2} y={-20} width={w} height={60} rx={30} fill="#0D0D12" stroke="#3A4670" strokeWidth={6} />
      <rect x={-w / 2 + 8} y={-12} width={Math.max(0, (w - 16) * v)} height={44} rx={22} fill={ROUGE} />
      <text x={w / 2 + 30} y={26} fontFamily={FONT} fontWeight={900} fontSize={56} fill={ROUGE}>{Math.round(v * 10)}/10</text>
    </g>
  );
};

export const Chaton: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pitie = mot(p, "s04d", 2);
  const chaton = mot(p, "s04d", 11);
  const chasser = mot(p, "s04d", 15);
  const toi: Place = { x: 380, y: 1820, scale: 1.15, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.gene], [chasser - 4, P.pleure]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.gene, look: { x: 1, y: 0 } }], [chaton, E.gene], [chasser, E.sanglots]]);
  const cou = jointWorld(toi, "shoulder");
  const kC = lin(f, chaton - 4, chaton + 4);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 60%, rgba(232,114,138,0.16) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1.04} to={1.0} origin="45% 55%">
        <Svg>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 6)} tete={kC > 0.5 ? <Oreilles /> : undefined} />
          <g opacity={kC}><Bavoir x={cou.x + 10} y={cou.y - 10} s={toi.scale * 0.9} /></g>
          <Chat x={830} y={1820} s={0.9} f={f} facing={-1} humeur="pitie" look={{ x: -1, y: -0.2 }} blink={blinkAt(f, 2)} />
          <Pastille x={540} y={560} text="IL A PITIÉ DE TOI" color={ROSE} k={ressort(f - pitie, 260, 12)} fs={46} />
          <Pastille x={380} y={760} text="GROS CHATON" color={JAUNE} k={ressort(f - chaton, 260, 12)} fs={58} />
          <Jauge x={500} y={960} w={560} v={lin(f, chasser, chasser + 14, 0.4, 0)} k={ressort(f - chasser + 6, 240, 12)} titre="TON NIVEAU DE CHASSE" />
          <Impact f={f - chaton} x={380} y={760} s={1.8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Avis n°3 : les câlins ———

// Rapproché : le ventre (≈ 560, 1300) passe en (540, 1000), au-dessus des sous-titres.
const RAPPROCHE = "translate(540 1000) scale(1.35) translate(-560 -1300)";
const SalonCalin: React.FC<{ f: number; toi: Place; exprToi: Expression; chat: Partial<ChatProps>; children?: React.ReactNode }> = ({ f, toi, exprToi, chat, children }) => {
  const ventre = (() => {
    const a = jointWorld(toi, "shoulder");
    const b = jointWorld(toi, "hip");
    return { x: a.x * 0.45 + b.x * 0.55, y: a.y * 0.45 + b.y * 0.55 };
  })();
  return (
    <g transform={RAPPROCHE}>
      <Canape />
      <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
      <Canape avant />
      <Chat x={ventre.x - 30} y={ventre.y + 56} s={0.7} f={f} facing={1} couche humeur="dort" ombre={false} {...chat} />
      {children}
    </g>
  );
};

export const Calin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ronronne = mot(p, "s05", 5);
  const amour = mot(p, "s05", 9);
  const bouge = p.s.s05b ?? d;
  const finRep = fin(p, "s05b");
  const toi = assis(560, 1.05, 1, withLean(poseAt(f, FPS, [[0, P.affale], [bouge + 4, { ...P.affale, head: -10, armBack: [-40, 40], armFront: [-30, 60] }]], 200), breathe(f, 0.8)));
  const exprToi = exprAt(f, [[0, { ...E.joie, look: { x: -0.2, y: 0.6 } }], [amour, AMOUREUX], [bouge + 6, { ...E.choc, look: { x: -0.2, y: 0.6 } }]]);
  const humeur: Humeur = f < bouge ? "dort" : "mepris";
  return (
    <AbsoluteFill>
      <Salon blur={16} nuit />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 52%">
        <Svg>
          <SalonCalin f={f} toi={toi} exprToi={exprToi} chat={{ humeur, parle: f >= bouge && f < finRep, look: { x: 0, y: -0.6 } }}>
            {f >= ronronne && f < bouge && <Pop f={(f - ronronne) % 26} x={730} y={1250} text="RRRR" color={FROID} size={52} dur={26} rot={-8} />}
            {f >= amour && f < bouge + 4 && <Coeurs f={f - amour} x={640} y={1100} n={4} s={0.9} />}
          </SalonCalin>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Caméra thermique : « Tu es son radiateur. »
export const Radiateur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const humain = mot(p, "s05c", 6);
  const radiateur = mot(p, "s05c", 10);
  const toi = assis(560, 1.05, 1, withLean({ ...P.affale, head: -10, armBack: [-40, 40], armFront: [-30, 60] }, breathe(f, 0.8)));
  const exprToi = exprAt(f, [[0, { ...E.inquiet, look: { x: -0.2, y: 0.6 } }], [humain, E.sanglots], [radiateur, { ...E.rage, fx: { veine: true, sueur: true } }]]);
  return (
    <AbsoluteFill style={{ background: "#120A2A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #2A1060 0%, #120A2A 60%)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 52%">
        <AbsoluteFill style={{ filter: "saturate(1.4)" }}>
          <Svg>
            <defs>
              <radialGradient id="chaleur">
                <stop offset="0" stopColor="#FFF2A0" />
                <stop offset="0.35" stopColor="#FF9A2A" />
                <stop offset="0.7" stopColor="#E8343A" stopOpacity="0.7" />
                <stop offset="1" stopColor="#7A1060" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx={520} cy={860} rx={420} ry={520} fill="url(#chaleur)" opacity={0.95} style={{ filter: "blur(20px)" }} />
            <SalonCalin f={f} toi={toi} exprToi={exprToi} chat={{ humeur: "content", look: { x: 0, y: 0 } }} />
            {[0, 1, 2, 3].map((i) => {
              const t = ((f + i * 9) % 36) / 36;
              const x = 380 + i * 100;
              const y = 700 - t * 200;
              return <path key={i} d={`M ${x} ${y} q 18 -20 0 -40 q -18 -20 0 -40`} stroke="#FFB04A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(t * Math.PI)} />;
            })}
          </Svg>
        </AbsoluteFill>
      </Camera>
      <Svg>
        {/* viseur de caméra thermique */}
        {[[90, 470, 1, 1], [990, 470, -1, 1], [90, 1560, 1, -1], [990, 1560, -1, -1]].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M ${x} ${y + sy * 80} L ${x} ${y} L ${x + sx * 80} ${y}`} stroke="#F4ECDB" strokeWidth={8} fill="none" />
        ))}
        <circle cx={150} cy={540} r={14} fill={ROUGE} opacity={Math.floor(f / 10) % 2 ? 0.3 : 1} />
        <text x={180} y={555} fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME} letterSpacing={2}>VISION DE PACHA</text>
        <text x={930} y={555} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#FFD25A">37 °C</text>
        <Pastille x={540} y={1530} text="RADIATEUR" color="#FF9A2A" k={ressort(f - radiateur, 260, 12)} fs={64} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Tu l'ignores… et il t'adore ———

const Barre: React.FC<{ x: number; y: number; w: number; k: number; children: React.ReactNode }> = ({ x, y, w, k, children }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {children}
      <line x1={-w / 2} y1={w / 2} x2={w / 2} y2={-w / 2} stroke={ROUGE} strokeWidth={16} strokeLinecap="round" />
      <circle r={w * 0.72} fill="none" stroke={ROUGE} strokeWidth={14} />
    </g>
  );
};

export const Ignore: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const calins = mot(p, "s06", 6);
  const bebe = mot(p, "s06", 9);
  const ignores = mot(p, "s06", 12);
  const frotte = p.s.s06b ?? d;
  const enfin = p.s.s06c ?? d;
  const cinq = mot(p, "s06c", 4);
  const finRep = fin(p, "s06c");
  const toi = assis(420, 1.0, -1, withLean(poseAt(f, FPS, [[0, P.boude], [cinq, P.assisSurpris]], 200), breathe(f, 0.8)));
  const exprToi = exprAt(f, [
    [0, { ...E.sournois, look: { x: 0, y: -0.6 } }], [ignores, { ...E.neutre, lid: 0.9, browTilt: 10, mouth: "coin", look: { x: 0, y: -0.4 } }],
    [frotte + 20, { ...E.sournois, look: { x: -1, y: 0.4 } }], [cinq, E.ebahi],
  ]);
  const xChat = interpolate(f, [frotte, frotte + 40], [1250, 250], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const frotteK = f >= frotte + 40 && f < enfin ? Math.sin((f - frotte) / 5) * 8 : 0;
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 65%">
        <Svg>
          <Canape />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} />
          <Canape avant />
          {f >= frotte && (
            <Chat x={xChat + frotteK * 2} y={SOL + 4} s={0.8} f={f} facing={-1} humeur={f < enfin ? "content" : "mepris"} queue="haute" rot={frotteK}
              parle={f >= enfin && f < finRep} look={{ x: 0, y: -0.6 }} />
          )}
          {f >= frotte + 40 && f < enfin + 10 && <Coeurs f={f - frotte - 40} x={260} y={1300} n={3} s={0.9} />}
          <Barre x={330} y={700} w={110} k={ressort(f - calins + 2, 260, 12) * lin(f, frotte, frotte + 8, 1, 0)}>
            <Coeur x={0} y={10} s={2.6} />
          </Barre>
          <Barre x={740} y={700} w={110} k={ressort(f - bebe + 2, 260, 12) * lin(f, frotte, frotte + 8, 1, 0)}>
            <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME}>BÉBÉ</text>
          </Barre>
          <Pastille x={540} y={900} text="TU L'IGNORES" color={FROID} k={ressort(f - ignores, 260, 12) * lin(f, frotte, frotte + 8, 1, 0)} fs={52} />
          <MiniAvis x={540} y={720} k={ressort(f - cinq, 220, 11)} note={5} f={f} t0={cinq + 2} pas={3} />
        </Svg>
      </Camera>
      {f >= cinq + 4 && <Confettis f={f - cinq - 4} n={70} burst={{ x: 540, y: 720 }} />}
      <Flash f={f - cinq} dur={5} color="rgba(245,197,48,0.45)" />
    </AbsoluteFill>
  );
};

// « Le seul jour où tu l'ignores, il t'adore. » : graphique en barres
export const Adore: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ignores = mot(p, "s06d", 5);
  const adore = mot(p, "s06d", 7);
  const B = 1240;
  const HMAX = 600;
  const h1 = HMAX * 0.2 * ressort(f - 2, 160, 14);
  const h2 = HMAX * ressort(f - adore, 140, 12);
  const toi: Place = { x: 880, y: 1900, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [adore, P.fier]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.choc, look: { x: -1, y: -0.4 } }], [adore, E.ebahi]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04} origin="45% 60%">
        <Svg>
          <text x={430} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={CREME} letterSpacing={2}>AMOUR DE PACHA</text>
          <line x1={110} y1={B} x2={760} y2={B} stroke="#3A4670" strokeWidth={8} strokeLinecap="round" />
          <rect x={170} y={B - h1} width={200} height={h1} rx={16} fill={ROUGE} />
          <rect x={490} y={B - h2} width={200} height={h2} rx={16} fill={VERT} />
          <text x={270} y={B - h1 - 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={ROUGE}>1/5</text>
          {f >= adore && <text x={590} y={B - h2 - 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={VERT}>5/5</text>}
          <text x={270} y={B + 66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME}>TU L'AIMES</text>
          <text x={590} y={B + 66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME} opacity={lin(f, ignores - 4, ignores + 4)}>TU L'IGNORES</text>
          {f >= adore && <Coeurs f={f - adore} x={590} y={B - h2 - 90} n={3} s={0.9} />}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : le bisou… retour au plan d'ouverture (boucle) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const craques = mot(p, "s07", 3);
  const bisou = mot(p, "s07", 8);
  const recul = bisou + 14;
  const scale = interpolate(f, [0, recul, d - 2], [1.22, 1.22, 1.0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const xToi = interpolate(f, [0, craques, bisou - 2, recul, recul + 10], [OUV_TOI.x, OUV_TOI.x, 700, 700, OUV_TOI.x], clamp);
  const pose = poseAt(f, FPS, [[0, P.debout], [craques, { ...P.debout, armFront: [60, 60], armBack: [-60, 60] }], [bisou - 10, P.penche], [recul, P.recule]], 200);
  const toi: Place = { ...OUV_TOI, x: xToi, facing: -1, pose: withLean(pose, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.sournois, look: { x: 1, y: 0.4 } }], [craques, AMOUREUX], [bisou, { ...AMOUREUX, mouth: "o" }], [recul, E.panique]]);
  const tete = jointWorld(toi, "head");
  const kAvis = ressort(f - recul - 4, 240, 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 76%" }}>
        <ScOuverture f={f} toi={toi} exprToi={expr} chat={{ humeur: f < bisou + 4 ? "rond" : "mepris", look: { x: f < bisou + 4 ? 1 : 0.6, y: 0 }, incl: f >= bisou && f < recul ? -10 : 0 }}
          avis={{ k: kAvis, note: 1, t0: recul + 6 }}>
          {f >= bisou && f < recul + 16 && (
            <>
              <Coeur x={tete.x - 100} y={tete.y - 80 - (f - bisou) * 2} s={1.6} o={lin(f, recul + 6, recul + 16, 1, 0)} />
              <Pop f={f - bisou} x={tete.x - 60} y={tete.y - 180} text="SMACK" color={ROSE} size={72} dur={26} rot={-8} />
            </>
          )}
        </ScOuverture>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
