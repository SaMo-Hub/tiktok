import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Metro } from "../../decor/Metro";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose, type Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit } from "../../ui/Habillage";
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
const VERT = C.plus;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const SOMMEIL = "#9DB8F2"; // couleur des heures de sommeil (les « Z »)
const CERNE = "#6A55A8";
const R = BONES.headR;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118; // chute hanche → pied en position assise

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
// Cheveux repoussés (le proprio rajeunit) : calotte brune et houppe.
const Houppe: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.12} A ${R} ${R} 0 0 1 ${R * 0.82} ${-R * 0.58} Q ${R * 1.0} ${-R * 1.25} ${R * 0.15} ${-R * 1.22} Q ${-R * 0.7} ${-R * 1.2} ${-R * 0.98} ${-R * 0.12} Z`} fill="#4A3426" />
);
const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);
// Masque de nuit rose sur les yeux, cils fermés brodés.
const Masque: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.12} L ${-R * 0.2} ${-R * 0.2}`} stroke="#B86A84" strokeWidth={R * 0.12} />
    <rect x={-R * 0.3} y={-R * 0.3} width={R * 1.28} height={R * 0.48} rx={R * 0.22} fill="#E8728A" />
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M ${R * 0.2 + sd * R * 0.3 - R * 0.15} ${-R * 0.06} Q ${R * 0.2 + sd * R * 0.3} ${R * 0.06} ${R * 0.2 + sd * R * 0.3 + R * 0.15} ${-R * 0.06}`}
        stroke="#FFF4F6" strokeWidth={R * 0.06} fill="none" strokeLinecap="round" />
    ))}
  </g>
);
// Cernes sous les yeux ; k = 0 légères, 1 = jusqu'au menton.
const Cernes: React.FC<{ k?: number }> = ({ k = 0 }) => (
  <g fill={CERNE} opacity={0.92}>
    {[-1, 1].map((sd) => {
      const cx = R * 0.2 + sd * R * 0.32;
      const top = R * 0.16;
      const bas = top + R * (0.1 + 0.62 * k);
      const w = R * (0.17 + 0.05 * k);
      return <path key={sd} d={`M ${cx - w} ${top} Q ${cx} ${top + R * 0.06} ${cx + w} ${top} Q ${cx + w * 0.7} ${bas} ${cx} ${bas} Q ${cx - w * 0.7} ${bas} ${cx - w} ${top} Z`} />;
    })}
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const PROPRIO: Look = { outfit: "costume", rims: RIM_FROID, tete: <><Calvitie /><Lunettes /></> };
const PROPRIO_PYJ: Look = { outfit: "pyjamaRose", rims: RIM_FROID, tete: <><Calvitie /><Masque /></> };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };
const AGENTE: Look = { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#D9B35A", style: "carre" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; shadow?: boolean; tete?: React.ReactNode; rims?: Rim[] }> = ({ p, look, expr, blink = 0, held, shadow, tete, rims }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    cheveux={look.cheveux} held={held} tete={tete ?? look.tete} shadow={shadow} />
);

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  pointe: POSES.pointe,
  assis: POSES.assis,
  lit: { ...POSES.assis, head: 8, armBack: [32, 40], armFront: [38, 42] },
  litPanique: { ...POSES.assis, lean: -8, head: -6, armBack: [-150, 30], armFront: [150, -30] },
  allonge: { lean: 0, head: -6, armBack: [-10, 0], armFront: [-12, 0], legBack: [0, 0], legFront: [2, 0] },
  balai: { ...POSES.debout, lean: -6, head: -18, armBack: [-30, 20], armFront: [168, 4] },
  assisDort: { ...POSES.assis, lean: 10, head: 26, armBack: [20, 40], armFront: [24, 40] },
  assisReveil: { ...POSES.assis, lean: -10, head: -8, armBack: [-140, 20], armFront: [140, -20] },
  assisTable: { ...POSES.assis, lean: 4, head: 6, armBack: [40, 60], armFront: [50, 50] },
  tombe: { ...POSES.assis, lean: 52, head: 26, armBack: [60, 30], armFront: [70, 30] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  bras: { ...POSES.debout, lean: -6, head: -10, armBack: [-170, 6], armFront: [170, -6] },
  yoga: { ...POSES.debout, lean: -2, head: -10, armBack: [-176, 0], armFront: [176, 0], legBack: [-4, 0], legFront: [52, -110] },
  recule: { ...POSES.debout, lean: -18, head: -12, armBack: [-40, -100], armFront: [60, 100] },
  presente: { ...POSES.debout, lean: 2, head: 4, armBack: [-14, 8], armFront: [70, 30] },
  tete: { ...POSES.debout, lean: 0, head: -4, armBack: [-30, 140], armFront: [20, 150] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const DORT: Expression = { eyes: "demi", lid: 1, eyeTilt: -4, browY: 0.06, browTilt: -6, mouth: "trait", look: { x: 0, y: 0.3 } };
const BEAT: Expression = { eyes: "arc", browY: -0.02, browTilt: -6, mouth: "sourire" };
const EPUISE: Expression = { eyes: "geant", browY: -0.04, browTilt: -18, mouth: "grimace", fx: { sueur: true } };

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
  const w = text.length * fs * 0.68 + 56;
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

const Etincelles: React.FC<{ f: number; x: number; y: number; r?: number; n?: number; color?: string }> = ({ f, x, y, r = 160, n = 8, color = JAUNE }) => {
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + f / 40;
        const t = ((f + i * 7) % 28) / 28;
        const s = Math.sin(t * Math.PI);
        const rr = r * (0.7 + 0.3 * random(`et${i}`));
        return (
          <path key={i} transform={`translate(${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}) scale(${0.4 + s})`} opacity={s}
            d="M 0 -22 Q 4 -4 22 0 Q 4 4 0 22 Q -4 4 -22 0 Q -4 -4 0 -22 Z" fill={color} />
        );
      })}
    </g>
  );
};

// Tampon dessiné dans le SVG (suit la caméra).
const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const w = text.length * size * 0.66 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(255,255,255,0.06)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Petite lune (icône des heures de sommeil).
const Lune: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 30, color = JAUNE }) => (
  <path d={`M ${x + r * 0.2} ${y - r} A ${r} ${r} 0 1 0 ${x + r * 0.2} ${y + r} A ${r * 0.78} ${r * 0.78} 0 1 1 ${x + r * 0.2} ${y - r} Z`} fill={color} />
);

// Flot de « Z » : des heures de sommeil qui voyagent d'une tête à une autre.
const FluxZ: React.FC<{ f: number; a: Vec; b: Vec; n?: number; color?: string; s?: number; courbe?: number; vitesse?: number; k?: number }> = ({
  f, a, b, n = 7, color = SOMMEIL, s = 1, courbe = 120, vitesse = 36, k = 1,
}) => {
  if (k <= 0.01) return null;
  const c = { x: (a.x + b.x) / 2 + courbe, y: (a.y + b.y) / 2 };
  return (
    <g opacity={k}>
      <path d={`M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`} stroke={color} strokeWidth={26 * s} opacity={0.16} fill="none" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const t = ((((f / vitesse) + i / n) % 1) + 1) % 1;
        const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x;
        const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y;
        const o = Math.sin(t * Math.PI);
        const sz = (30 + 34 * o) * s;
        return (
          <text key={i} x={x} y={y + sz * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={sz} fill={color} stroke={NOIR}
            strokeWidth={sz * 0.14} paintOrder="stroke fill" opacity={Math.min(1, o * 1.6)} transform={`rotate(${Math.sin(f / 8 + i) * 14} ${x} ${y})`}>Z</text>
        );
      })}
    </g>
  );
};

// Petits « Zzz » qui montent.
const Zzz: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#CFDDF2" }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const t = (((f + i * 14) % 42) + 42) % 42;
      return (
        <text key={i} x={x + t * 1.6 * s} y={y - t * 3 * s} fontFamily={FONT} fontWeight={900} fontSize={(44 + i * 10) * s} fill={color}
          opacity={interpolate(t, [0, 8, 34, 42], [0, 1, 1, 0])}>Z</text>
      );
    })}
  </g>
);

// Réveil numérique.
const Reveil: React.FC<{ x: number; y: number; s?: number; heure: string; clignote?: boolean; f?: number }> = ({ x, y, s = 1, heure, clignote, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-70} width={160} height={80} rx={14} fill="#1A1A22" stroke="#4A4A56" strokeWidth={5} />
    <rect x={-66} y={-58} width={132} height={56} rx={6} fill="#0A0508" />
    <text x={0} y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FF3B3B"
      opacity={clignote && Math.floor(f / 8) % 2 ? 0.25 : 1} style={{ filter: "drop-shadow(0 0 6px #FF3B3B)" }}>{heure}</text>
  </g>
);

// Personnage couché, vu de côté : tête en (hx, hy), corps vers la gauche (ou vers la droite si gauche = true).
const Couche: React.FC<{ hx: number; hy: number; s: number; look: Look; expr: Expression; f: number; gauche?: boolean; tete?: React.ReactNode; rims?: Rim[] }> = ({
  hx, hy, s, look, expr, f, gauche, tete, rims,
}) => (
  <g transform={`translate(${hx} ${hy}) rotate(${gauche ? -90 : 90})`}>
    <Stickman x={0} y={515 * s} scale={s} facing={gauche ? 1 : -1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={expr} blink={0} shadow={false}
      outfit={look.outfit} rims={rims ?? [{ dx: 10, dy: -8, color: SOMMEIL }]} cheveux={look.cheveux} tete={tete ?? look.tete} />
  </g>
);

// Couette posée sur un dormeur couché tête à droite (en hx, hy).
const Couette: React.FC<{ hx: number; hy: number; s: number; c?: string; c2?: string; long?: number }> = ({ hx, hy, s, c = "#4F6AA8", c2 = "#6E88C4", long = 1 }) => {
  const x0 = hx - 600 * s * long;
  const x1 = hx - 120 * s;
  return (
    <g>
      <path d={`M ${x0} ${hy + 110 * s} L ${x0} ${hy - 40 * s} Q ${(x0 + x1) / 2} ${hy - 90 * s} ${x1} ${hy - 60 * s} Q ${x1 + 30 * s} ${hy} ${x1 + 10 * s} ${hy + 110 * s} Z`} fill={c} />
      <path d={`M ${x0} ${hy - 40 * s} Q ${(x0 + x1) / 2} ${hy - 90 * s} ${x1} ${hy - 60 * s}`} stroke={c2} strokeWidth={10 * s} fill="none" />
    </g>
  );
};

// ——— L'immeuble en coupe : ouverture, coups de balai, boucle de fin ———

const HAUT = { y0: 470, y1: 880 }; // appartement du proprio
const BAS = { y0: 920, y1: 1330 }; // ton studio
const TETE_PROPRIO = { x: 800, y: 760 };
const S_COUPE = 0.5;
const TETE_TOI_ASSIS = { x: 790, y: 1060 }; // repère : pour le flot de Z

type Bas = "assis" | "balai" | "dort";

const ScCoupe: React.FC<{ f: number; bas: Bas; exprBas: Expression; poseBas?: Pose; jour?: boolean; leo?: number; choc?: number; heure?: string; fluxK?: number; ronfle?: boolean }> = ({
  f, bas, exprBas, poseBas, jour, leo = 0, choc = -100, heure = "4:00", fluxK = 1, ronfle = true,
}) => {
  const sec = random(`coupe`);
  const secousse = f - choc >= 0 && f - choc < 10 ? Math.sin((f - choc) * 2.5) * 6 * (1 - (f - choc) / 10) : 0;
  // Toi
  const placeAssis: Place = { x: 800, y: 1236 + H0 * 0.55, scale: 0.55, facing: -1, pose: withLean(poseBas ?? P.lit, breathe(f)) };
  const placeBalai: Place = { x: 640, y: BAS.y1, scale: 0.6, facing: 1, pose: poseBas ?? P.balai };
  const teteToi = bas === "assis" ? jointWorld(placeAssis, "head") : bas === "dort" ? { x: 830, y: 1200 } : jointWorld(placeBalai, "head");
  // Léo, sur le canapé (fin)
  const placeLeo: Place = { x: 250, y: 1238 + H0 * 0.5, scale: 0.5, facing: 1, pose: withLean({ ...P.assis, head: -4, armBack: [30, 50], armFront: [36, 46] }, breathe(f + 9)) };
  const teteLeo = jointWorld(placeLeo, "head");
  return (
    <>
      <AbsoluteFill style={{ background: jour ? "linear-gradient(#5E8CC8, #9CC4E8)" : "linear-gradient(#0B1024, #1B2340)" }} />
      <Svg>
        {/* étoiles / soleil sur les côtés */}
        {!jour && Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={random(`et-x${i}`) * 1080} cy={440 + random(`et-y${i}`) * 300} r={2 + random(`et-r${i}`) * 3} fill="#DCE6FF" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />
        ))}
        {/* façade coupée */}
        <rect x={50} y={440} width={980} height={1500} fill="#3A3640" />
        {/* appartement du proprio : chaud, cossu */}
        <g transform={`translate(0 ${secousse})`}>
          <rect x={80} y={HAUT.y0} width={920} height={HAUT.y1 - HAUT.y0} fill={jour ? "#B98E5E" : "#6B5236"} />
          <rect x={80} y={HAUT.y0} width={920} height={HAUT.y1 - HAUT.y0} fill="url(#coupeLampe)" />
          <defs>
            <radialGradient id="coupeLampe" cx="0.55" cy="0.2" r="0.7">
              <stop offset="0" stopColor="#FFD9A0" stopOpacity={jour ? 0.1 : 0.35} />
              <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* moulure, tableau doré, fenêtre */}
          <rect x={80} y={HAUT.y0} width={920} height={18} fill="#8A6A44" />
          <rect x={120} y={520} width={170} height={200} fill={jour ? "#FFE9A8" : "#18203C"} stroke="#E8D2A6" strokeWidth={10} />
          {jour ? <circle cx={205} cy={600} r={40} fill="#FFD24A" /> : <Lune x={210} y={590} r={34} color="#E8EEFF" />}
          <rect x={420} y={520} width={170} height={120} fill="#3E5E4A" stroke="#D9B35A" strokeWidth={12} />
          <path d="M 440 620 L 490 560 L 530 600 L 560 570 L 575 620 Z" fill="#7FA87A" />
          {/* lustre */}
          <line x1={640} y1={HAUT.y0 + 18} x2={640} y2={540} stroke="#D9B35A" strokeWidth={4} />
          <path d="M 600 540 Q 640 580 680 540 Z" fill="#D9B35A" />
          {[605, 640, 675].map((x) => <circle key={x} cx={x} cy={548} r={7} fill="#FFF0C8" opacity={jour ? 0.5 : 1} />)}
          {/* grand lit */}
          <rect x={900} y={640} width={40} height={210} rx={10} fill="#5A3A2A" />
          <rect x={360} y={790} width={570} height={60} rx={14} fill="#7A4A34" />
          <rect x={372} y={850} width={22} height={30} fill="#5A3A2A" />
          <rect x={900} y={850} width={22} height={30} fill="#5A3A2A" />
          <ellipse cx={840} cy={788} rx={70} ry={26} fill="#F2ECDF" />
          <Couche hx={TETE_PROPRIO.x} hy={TETE_PROPRIO.y} s={S_COUPE} look={PROPRIO_PYJ} expr={BEAT} f={f} />
          <Couette hx={TETE_PROPRIO.x} hy={TETE_PROPRIO.y} s={S_COUPE} c="#B8455A" c2="#D9687C" long={0.75} />
          {ronfle && <Zzz f={f} x={TETE_PROPRIO.x + 20} y={TETE_PROPRIO.y - 60} s={0.8} color="#FFE6B0" />}
          {ronfle && <Pop f={((f % 40) + 40) % 40} x={640} y={700} text="RONF" color="#FFE6B0" size={56} dur={40} rot={-6} />}
        </g>
        {/* dalle */}
        <rect x={50} y={HAUT.y1} width={980} height={BAS.y0 - HAUT.y1} fill="#585660" />
        {Array.from({ length: 16 }, (_, i) => <line key={i} x1={60 + i * 64} y1={BAS.y0 - 4} x2={90 + i * 64} y2={HAUT.y1 + 4} stroke="#47454E" strokeWidth={5} />)}
        {/* ton studio : froid, humide, ampoule nue */}
        <rect x={80} y={BAS.y0} width={920} height={BAS.y1 - BAS.y0} fill={jour ? "#4A5878" : "#26304A"} />
        <ellipse cx={330} cy={990} rx={80} ry={46} fill="#3A4A3E" opacity={0.6} />
        <ellipse cx={360} cy={1010} rx={40} ry={24} fill="#3A4A3E" opacity={0.6} />
        <line x1={600} y1={BAS.y0} x2={600} y2={970} stroke="#1A1A22" strokeWidth={4} />
        <circle cx={600} cy={980} r={14} fill={bas === "dort" ? "#3A3A44" : "#FFF0B0"} />
        {bas !== "dort" && <circle cx={600} cy={980} r={60} fill="#FFF0B0" opacity={0.12} />}
        {/* canapé */}
        <rect x={110} y={1150} width={330} height={100} rx={26} fill="#6A4A7A" />
        <rect x={110} y={1230} width={330} height={60} rx={18} fill="#7A5A8A" />
        <rect x={96} y={1200} width={44} height={100} rx={18} fill="#5A3A6A" />
        <rect x={410} y={1200} width={44} height={100} rx={18} fill="#5A3A6A" />
        <rect x={130} y={1290} width={16} height={40} fill="#2A1E30" />
        <rect x={404} y={1290} width={16} height={40} fill="#2A1E30" />
        {leo > 0 && (
          <g opacity={Math.min(1, leo)}>
            <Perso p={placeLeo} look={LEO} expr={EPUISE} tete={<><Casquette /><Cernes k={1} /></>} shadow={false} />
            <rect x={110} y={1268} width={330} height={22} rx={10} fill="#7A5A8A" />
          </g>
        )}
        {/* caisse + réveil */}
        <rect x={490} y={1270} width={100} height={60} fill="#8A6A44" />
        <Reveil x={540} y={1268} s={0.55} heure={heure} clignote={bas === "assis"} f={f} />
        {/* petit lit */}
        <rect x={930} y={1120} width={30} height={210} rx={8} fill="#3A2A30" />
        <ellipse cx={890} cy={1222} rx={52} ry={20} fill="#C9CFE0" />
        {bas === "assis" && <Perso p={placeAssis} look={TOI_PYJ} expr={exprBas} blink={0} shadow={false} tete={<Cernes k={0.35} />} />}
        {bas === "dort" && <Couche hx={850} hy={1200} s={0.5} look={TOI_PYJ} expr={exprBas} f={f} rims={[{ dx: 10, dy: -8, color: PECHE }]} />}
        <path d="M 620 1236 Q 720 1205 860 1225 L 900 1300 L 620 1300 Z" fill="#4F6AA8" opacity={bas === "balai" ? 0.95 : 1} />
        <rect x={610} y={1286} width={340} height={30} rx={8} fill="#5A3E3A" />
        {bas === "balai" && <Perso p={placeBalai} look={TOI_PYJ} expr={exprBas} blink={blinkAt(f, 3)} shadow={false} tete={<Cernes k={0.5} />}
          held={<g><line x1={0} y1={-330} x2={0} y2={150} stroke="#C9A06A" strokeWidth={14} strokeLinecap="round" /><path d="M -40 150 L 40 150 L 54 230 L -54 230 Z" fill="#D9B35A" /></g>} />}
        {/* sous-sol */}
        <rect x={50} y={BAS.y1} width={980} height={40} fill="#585660" />
        <rect x={0} y={BAS.y1 + 40} width={1080} height={700} fill="#14121A" />
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 10 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 120 - (r % 2) * 60 + 6} y={BAS.y1 + 52 + r * 60} width={108} height={48} rx={6} fill="#1E1A26" />
        )))}
        {/* les heures de sommeil qui montent */}
        <FluxZ f={f} a={{ x: teteToi.x - 10, y: teteToi.y - 40 }} b={{ x: TETE_PROPRIO.x - 20, y: TETE_PROPRIO.y - 10 }} courbe={-150 + sec * 0} k={fluxK} />
        {leo > 0 && <FluxZ f={f + 11} a={{ x: teteLeo.x + 20, y: teteLeo.y - 30 }} b={{ x: 830, y: 1190 }} courbe={0} n={6} k={Math.min(1, leo)} color="#B6E3A0" />}
      </Svg>
    </>
  );
};

// ——— s01 — ouverture ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const grace = mot(p, "s01b", 0);
  const expr = exprAt(f, [[0, EPUISE], [grace, E.panique]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="60% 50%">
        <ScCoupe f={f} bas="assis" exprBas={expr} poseBas={f >= grace ? P.litPanique : P.lit} />
        <Svg>
          <Pastille x={560} y={520} text="12 H DE SOMMEIL" color={JAUNE} k={ressort(f - 4, 260, 12)} fs={40} />
          <Pastille x={330} y={1110} text="TOI : 2 H 30" color={SOMMEIL} k={ressort(f - grace, 260, 12)} fs={40} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle : la quittance en euros devient des heures ———

const Quittance: React.FC<{ x: number; y: number; k: number; barre: number; heures: number; f: number }> = ({ x, y, k, barre, heures, f }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(-3) scale(${k})`}>
      <rect x={-330 + 14} y={-260 + 20} width={660} height={520} rx={18} fill="#000" opacity={0.35} />
      <rect x={-330} y={-260} width={660} height={520} rx={18} fill={CREME} />
      <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#5A5048" letterSpacing={3}>QUITTANCE DE LOYER</text>
      <line x1={-280} y1={-150} x2={280} y2={-150} stroke="#C9BCA6" strokeWidth={4} />
      {[-110, -70].map((yy) => <rect key={yy} x={-280} y={yy} width={yy === -110 ? 420 : 320} height={16} rx={8} fill="#D9CDB8" />)}
      <text x={-280} y={30} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#8A7E70">MONTANT</text>
      <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={NOIR} opacity={1 - heures}>800 €</text>
      {barre > 0 && heures < 1 && <line x1={-230} y1={120} x2={-230 + 460 * barre} y2={120 - 40 * barre} stroke={ROUGE} strokeWidth={22} strokeLinecap="round" />}
      {heures > 0 && (
        <g transform={`translate(0 120) scale(${0.5 + 0.5 * heures})`} opacity={heures}>
          <Lune x={-170} y={0} r={56} color="#4A6AC8" />
          <text x={50} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#2A4AA8">4 H</text>
        </g>
      )}
      <Etincelles f={heures > 0 ? f : -1} x={0} y={110} r={300} n={10} color={SOMMEIL} />
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const euros = mot(p, "s02", 9);
  const heures = mot(p, "s02b", 4);
  const toi: Place = { x: 870, y: 1780, scale: 0.85, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [heures, P.surpris]], 200), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.6, y: -0.4 } }], [heures, E.ebahi]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <Quittance x={500} y={860} k={ressort(f - 2, 200, 13)} barre={lin(f, euros - 2, euros + 6)} heures={ressort(f - heures, 240, 12)} f={f - heures} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
          <Impact f={f - heures} x={500} y={980} s={2.2} color={SOMMEIL} />
          <Pastille x={440} y={1230} text="PRÉLEVÉES CHAQUE NUIT" color={SOMMEIL} k={ressort(f - (p.s.s02d ?? d), 260, 12)} fs={40} />
        </Svg>
      </Camera>
      <Flash f={f - heures} dur={4} color="rgba(157,184,242,0.6)" />
    </AbsoluteFill>
  );
};

// ——— « La moitié de ton salaire / de tes nuits » : deux camemberts ———

const Camembert: React.FC<{ x: number; y: number; r: number; k: number; part: number; fond: string; titre: string; icone: React.ReactNode }> = ({ x, y, r, k, part, fond, titre, icone }) => {
  if (k <= 0.01) return null;
  const a = part * Math.PI * 2;
  const ex = x + r * Math.sin(a);
  const ey = y - r * Math.cos(a);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <circle cx={x} cy={y} r={r + 10} fill="#0D0D12" />
      <circle cx={x} cy={y} r={r} fill={fond} />
      {part > 0.001 && <path d={`M ${x} ${y} L ${x} ${y - r} A ${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${ex} ${ey} Z`} fill={ROUGE} />}
      {part > 0.25 && <text x={x + r * 0.45} y={y + 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">LOYER</text>}
      <g transform={`translate(${x - r * 0.45} ${y})`}>{icone}</g>
      <text x={x} y={y + r + 70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={CREME} letterSpacing={2}>{titre}</text>
    </g>
  );
};

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const salaire = mot(p, "s02c", 8);
  const nuits = mot(p, "s02c", 15);
  const place: Place = { x: 890, y: 1830, scale: 0.9, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [nuits, P.gene]], 200), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.sournois, look: { x: 0.2, y: -0.6 } }], [salaire, { ...E.inquiet, look: { x: 0.6, y: -0.6 } }], [nuits, { ...E.gene, look: { x: -0.4, y: -0.4 } }]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.04} to={1} origin="50% 45%">
        <Svg>
          <Camembert x={290} y={760} r={190} k={ressort(f - 2, 220, 12)} part={0.5 * lin(f, salaire - 4, salaire + 8)} fond="#3E9A5A" titre="TON SALAIRE"
            icone={<text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#F4FFF2">€</text>} />
          <Camembert x={790} y={760} r={190} k={ressort(f - salaire, 220, 12)} part={0.5 * lin(f, nuits - 4, nuits + 8)} fond="#2A3A78" titre="TES NUITS"
            icone={<Lune x={0} y={0} r={36} color={JAUNE} />} />
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes « LOYER N° » : avis d'échéance qui sort de l'enveloppe ———

export const CarteLoyer: React.FC<PlanProps & { n: number; sujet: string; montant: string; tampon?: string; idc: string }> = (p) => {
  const { f, d, n, sujet, montant, tampon, idc } = p;
  const kM = ressort(f, 150, 11);
  const balance = Math.sin(f / 5) * 6 * Math.exp(-f / 18);
  const ouvre = lin(f, 6, 14); // rabat : 0 fermé → 1 ouvert
  const sortie = ressort(f - 10, 170, 15); // la lettre monte
  const tSujet = Math.max(16, Math.min(mot(p, idc, 3), d - 26));
  const tMontant = tSujet + 8;
  const tTampon = d - 12;
  const X = 540;
  const EY = 1060; // haut de l'enveloppe
  const EW = 820;
  const EH = 500;
  const LW = 700;
  const LY = EY + 30 - 560 * sortie; // haut de la lettre
  const rabat = (
    <g transform={`translate(0 ${EY}) scale(1 ${1 - 1.8 * ouvre}) translate(0 ${-EY})`}>
      <path d={`M ${X - EW / 2} ${EY} L ${X} ${EY + 270} L ${X + EW / 2} ${EY} Z`} fill={ouvre > 0.55 ? "#B48552" : "#D6A86E"} stroke="#9A7040" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
  const clignote = Math.floor(f / 7) % 2 === 0;
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(214,168,110,0.18) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%" shake={f >= tTampon && f < tTampon + 6 ? 8 : 0}>
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1400}) rotate(${balance} ${X} ${EY + EH / 2})`}>
            {/* dos de l'enveloppe */}
            <rect x={X - EW / 2 + 16} y={EY + 22} width={EW} height={EH} rx={18} fill="#000" opacity={0.35} />
            <rect x={X - EW / 2} y={EY} width={EW} height={EH} rx={18} fill="#B48552" />
            {ouvre > 0.55 && rabat}
            {/* la lettre */}
            <g>
              <rect x={X - LW / 2} y={LY} width={LW} height={760} rx={14} fill={CREME} />
              <text x={X} y={LY + 62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#8A7E70" letterSpacing={4}>AVIS D'ÉCHÉANCE</text>
              <line x1={X - 290} y1={LY + 88} x2={X + 290} y2={LY + 88} stroke="#C9BCA6" strokeWidth={4} />
              <text x={X} y={LY + 200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={NOIR}>LOYER N°{n}</text>
              <g transform={`translate(${X} ${LY + 290}) scale(${ressort(f - tSujet, 280, 12)})`}>
                <rect x={-(sujet.length * 23 + 50)} y={-44} width={sujet.length * 46 + 100} height={88} rx={44} fill="#2A4AA8" />
                <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
              </g>
              <text x={X - 290} y={LY + 410} fontFamily={FONT} fontWeight={800} fontSize={38} fill="#8A7E70">MONTANT</text>
              {f >= tMontant && (
                <g transform={`translate(${X + 40} ${LY + 470}) scale(${ressort(f - tMontant, 300, 11)})`} opacity={montant.includes("?") && !clignote ? 0.4 : 1}>
                  <Lune x={-montant.length * 30 - 30} y={-34} r={34} color="#4A6AC8" />
                  <text x={20} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#2A4AA8">{montant}</text>
                </g>
              )}
            </g>
            {/* devant de l'enveloppe (poche) */}
            <path d={`M ${X - EW / 2} ${EY + 40} L ${X} ${EY + 300} L ${X + EW / 2} ${EY + 40} L ${X + EW / 2} ${EY + EH - 18} Q ${X + EW / 2} ${EY + EH} ${X + EW / 2 - 18} ${EY + EH} L ${X - EW / 2 + 18} ${EY + EH} Q ${X - EW / 2} ${EY + EH} ${X - EW / 2} ${EY + EH - 18} Z`}
              fill="#D6A86E" stroke="#9A7040" strokeWidth={5} strokeLinejoin="round" />
            <text x={X - 300} y={EY + EH - 120} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#7A5430">À : TOI (LOCATAIRE)</text>
            <rect x={X - 300} y={EY + EH - 90} width={300} height={14} rx={7} fill="#B48552" />
            <rect x={X + 230} y={EY + EH - 160} width={110} height={130} rx={6} fill="#F2ECDF" stroke="#9A7040" strokeWidth={4} strokeDasharray="10 6" />
            <Lune x={X + 285} y={EY + EH - 95} r={32} color="#4A6AC8" />
            {ouvre <= 0.55 && rabat}
            {tampon && <TamponSvg f={f - tTampon} x={X + 40} y={LY + 590} text={tampon} color={ROUGE} size={84} angle={-10} />}
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Loyer n°1 : le studio ———

export const Studio: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const m2 = mot(p, "s03", 1);
  const quatre = mot(p, "s03", 3);
  const X0 = 300;
  const X1 = 780;
  const Y0 = 700;
  const Y1 = 1120;
  const kC = ressort(f - m2 + 4, 240, 12);
  const kP = ressort(f - quatre, 200, 9);
  const place: Place = { x: 470, y: Y1, scale: 0.62, facing: -1, pose: withLean(poseAt(f, FPS, [[0, { ...P.gene, head: 20, lean: 8 }], [quatre, { ...P.recule, lean: 4, head: 16 }]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: -0.4, y: -0.6 } }], [quatre, E.panique]]);
  const swing = Math.sin((f - quatre) / 4) * 10 * Math.exp(-Math.max(0, f - quatre) / 20);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%">
        <Svg>
          {/* boîte du studio */}
          <rect x={X0 - 16} y={Y0 - 16} width={X1 - X0 + 32} height={Y1 - Y0 + 32} fill="#585660" />
          <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#2C3558" />
          <rect x={X0 + 20} y={Y1 - 90} width={170} height={60} rx={10} fill="#4F6AA8" />
          <rect x={X0 + 20} y={Y1 - 30} width={170} height={30} fill="#5A3E3A" />
          <rect x={X0 + 210} y={Y1 - 140} width={90} height={140} fill="#8E9AA2" />
          <circle cx={X0 + 235} cy={Y1 - 125} r={10} fill="#2A2A33" />
          <circle cx={X0 + 275} cy={Y1 - 125} r={10} fill="#2A2A33" />
          <rect x={X1 - 120} y={Y0 + 40} width={100} height={Y1 - Y0 - 40} fill="#9CC0E8" opacity={0.35} />
          <path d={`M ${X1 - 70} ${Y0 + 40} L ${X1 - 70} ${Y0 + 80}`} stroke="#C9CEDC" strokeWidth={8} />
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 5)} shadow={false} />
          {/* cote d'architecte */}
          {kC > 0.01 && (
            <g opacity={Math.min(1, kC * 1.5)}>
              <line x1={X0} y1={Y0 - 80} x2={X0 + (X1 - X0) * kC} y2={Y0 - 80} stroke={JAUNE} strokeWidth={6} />
              <line x1={X0} y1={Y0 - 105} x2={X0} y2={Y0 - 55} stroke={JAUNE} strokeWidth={6} />
              {kC > 0.95 && <line x1={X1} y1={Y0 - 105} x2={X1} y2={Y0 - 55} stroke={JAUNE} strokeWidth={6} />}
              <g transform={`translate(${(X0 + X1) / 2} ${Y0 - 130}) scale(${kC})`}>
                <rect x={-120} y={-56} width={240} height={86} rx={20} fill="#0D0D12" stroke={JAUNE} strokeWidth={5} />
                <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={JAUNE}>20 m²</text>
              </g>
            </g>
          )}
          {/* étiquette de prix accrochée au coin */}
          {kP > 0.01 && (
            <g transform={`translate(${X1 + 10} ${Y0 + 20}) rotate(${swing}) scale(${kP})`}>
              <line x1={0} y1={0} x2={0} y2={70} stroke={CREME} strokeWidth={5} />
              <rect x={-140} y={70} width={280} height={190} rx={22} fill="#F4ECDB" stroke="#2A4AA8" strokeWidth={8} />
              <Lune x={-70} y={140} r={34} color="#4A6AC8" />
              <text x={40} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#2A4AA8">4 H</text>
              <text x={0} y={235} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#5A5048">PAR NUIT</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Tu te couches à minuit. À quatre heures, tes yeux s'ouvrent tout seuls. »
export const ReveilPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const minuit = mot(p, "s03b", 4);
  const quatre = mot(p, "s03b", 6);
  const yeux = mot(p, "s03b", 9);
  const ouvre = yeux;
  const heure = f < quatre ? "0:00" : "4:00";
  const expr = f < ouvre ? DORT : E.ebahi;
  const HX = 700;
  const HY = 1180;
  return (
    <AbsoluteFill>
      <Chambre blur={14} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.35)" }} />
      <Camera f={f} d={d} from={1.0} to={1.12} origin="62% 62%" shake={f >= ouvre && f < ouvre + 8 ? 10 : 0}>
        <Svg>
          <rect x={790} y={1000} width={36} height={560} rx={10} fill="#3A2A30" />
          <ellipse cx={730} cy={1236} rx={110} ry={42} fill="#C9CFE0" />
          <Couche hx={HX} hy={HY} s={0.9} look={TOI_PYJ} expr={expr} f={f} tete={<Cernes k={0.25} />} />
          <Couette hx={HX} hy={HY} s={0.9} long={1.15} />
          <rect x={-60} y={1290} width={880} height={110} rx={24} fill="#5A3E3A" />
          {/* table de nuit + réveil */}
          <rect x={840} y={1250} width={220} height={310} rx={10} fill="#2A2026" />
          <Reveil x={950} y={1250} s={0.95} heure={heure} f={f} clignote={f >= quatre} />
          {f < ouvre && <Zzz f={f} x={HX + 40} y={HY - 140} s={1.1} />}
          {f >= ouvre && <Impact f={f - ouvre} x={HX + 20} y={HY - 30} s={2.4} />}
          <Pop f={f - ouvre} x={HX - 40} y={HY - 260} text="PING !" color={JAUNE} size={84} dur={36} rot={-8} />
          <Pastille x={540} y={560} text={f < quatre ? "COUCHÉ À MINUIT" : "RÉVEILLÉ À 4 H"} color={f < quatre ? SOMMEIL : ROUGE} k={ressort(f - (f < quatre ? minuit - 6 : quatre), 260, 12)} fs={46} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Au-dessus, ton proprio ronfle jusqu'à midi. » : coups de balai au plafond.
export const Dessus: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ronfle = mot(p, "s03c", 3);
  const midi = mot(p, "s03c", 5);
  const coups = [ronfle + 2, ronfle + 12, midi + 4, midi + 14];
  const dernier = [...coups].reverse().find((t) => f >= t) ?? -100;
  const enHaut = f - dernier < 5;
  const pose: Pose = { ...P.balai, armFront: [enHaut ? 172 : 150, enHaut ? 0 : 14], lean: enHaut ? -8 : -4 };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.1} to={1.16} origin="55% 50%">
        <ScCoupe f={f} bas="balai" exprBas={parle(f, ronfle, ronfle + 30, E.rage)} poseBas={pose} jour={f >= midi} choc={dernier} heure={f >= midi ? "12:00" : "6:00"} fluxK={0} />
        <Svg>
          {coups.map((t, i) => <Pop key={i} f={f - t} x={560 + (i % 2) * 140} y={HAUT.y1 + 70} text="TOC" color={CREME} size={54} dur={20} rot={i % 2 ? 8 : -8} />)}
          <Pastille x={540} y={520} text={f >= midi ? "IL EST MIDI" : "6 H DU MATIN"} color={f >= midi ? JAUNE : SOMMEIL} k={ressort(f - (f >= midi ? midi : 0), 260, 12)} fs={42} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Toi, tu t'endors dans le métro. Tu te réveilles au terminus. »
export const MetroPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const terminus = mot(p, "s03d", 10);
  const reveil = mot(p, "s03d", 6);
  const arret = Math.min(f, terminus);
  const defile = arret * 26 + (f > terminus ? (1 - Math.exp(-(f - terminus) / 6)) * 60 : 0);
  const seat = 1560 - 400;
  const place: Place = {
    x: 400, y: seat + H0 * 1.0, scale: 1.0, facing: 1,
    pose: f < reveil ? withLean(P.assisDort, Math.sin(f / 10) * 4) : poseAt(f - reveil, FPS, [[0, P.assisDort], [4, P.assisReveil]], 260),
  };
  const expr = f < reveil ? DORT : exprAt(f, [[reveil, E.ebahi], [terminus, E.panique]]);
  const tete = jointWorld(place, "head");
  return (
    <AbsoluteFill>
      <Metro defile={defile} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="40% 60%" shake={f >= reveil && f < reveil + 6 ? 8 : 0}>
        <Svg>
          <rect x={150} y={900} width={520} height={260} rx={30} fill="#2F7C8E" />
          <rect x={140} y={1150} width={540} height={70} rx={22} fill="#2A6A7A" />
          <rect x={190} y={1220} width={30} height={340} fill="#252A36" />
          <rect x={600} y={1220} width={30} height={340} fill="#252A36" />
          <Perso p={place} look={TOI} expr={expr} blink={0} shadow={false} tete={<Cernes k={0.45} />} />
          {f < reveil && <Zzz f={f} x={tete.x + 60} y={tete.y - 80} s={1.1} />}
          <rect x={860} y={560} width={22} height={1000} rx={11} fill="#C9D2E2" />
          {/* panneau TERMINUS */}
          {f >= terminus - 4 && (
            <g transform={`translate(540 ${640 + (1 - ressort(f - terminus + 4, 220, 11)) * -300})`}>
              <rect x={-330} y={-70} width={660} height={140} rx={18} fill="#1F3C8A" stroke="#F4F6FF" strokeWidth={8} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#FFFFFF" letterSpacing={6}>TERMINUS</text>
            </g>
          )}
          <Pop f={f - reveil} x={tete.x + 150} y={tete.y - 160} text="?!" color={JAUNE} size={96} dur={30} rot={10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Loyer n°2 : les charges ———

const IconeEau: React.FC = () => (
  <g>
    <path d="M -60 -50 L 30 -50 Q 60 -50 60 -20 L 60 0" stroke="#C9D2E2" strokeWidth={24} fill="none" strokeLinecap="round" />
    <rect x={-40} y={-80} width={30} height={30} rx={6} fill={ROUGE} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${60 + (i - 1) * 16} 20 q 6 16 0 30`} stroke="#7FB8E8" strokeWidth={8} fill="none" strokeLinecap="round" />)}
    {[0, 1].map((i) => <path key={i} d={`M ${-40 + i * 40} 40 q 12 -16 0 -32 q -12 -16 0 -32`} stroke="#E8EEFF" strokeWidth={7} fill="none" opacity={0.6} />)}
  </g>
);
const IconeRadiateur: React.FC = () => (
  <g>
    {[-60, -30, 0, 30, 60].map((x) => <rect key={x} x={x - 12} y={-60} width={24} height={110} rx={12} fill="#E9ECF4" />)}
    <rect x={-80} y={36} width={160} height={14} rx={7} fill="#C9D2E2" />
    {[-40, 0, 40].map((x) => <path key={x} d={`M ${x} -72 q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#FF8A5A" strokeWidth={7} fill="none" />)}
  </g>
);
const IconeAscenseur: React.FC = () => (
  <g>
    <rect x={-70} y={-80} width={140} height={150} rx={10} fill="#5E6472" stroke="#C9D2E2" strokeWidth={6} />
    <line x1={0} y1={-80} x2={0} y2={70} stroke="#C9D2E2" strokeWidth={5} />
    <path d="M -110 -30 L -90 -55 L -70 -30 Z" fill={JAUNE} transform="translate(-6 0)" />
    <path d="M -110 0 L -90 25 L -70 0 Z" fill={JAUNE} transform="translate(-6 10)" />
  </g>
);

// Jauge de la nuit : 8 heures, la part prélevée en rouge.
const JaugeNuit: React.FC<{ x: number; y: number; w: number; studio: number; charges: number; k: number }> = ({ x, y, w, studio, charges, k }) => {
  if (k <= 0.01) return null;
  const h = 110;
  const u = w / 8;
  const reste = 8 - studio - charges;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <text x={-w / 2} y={-30} fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME} letterSpacing={2}>TA NUIT</text>
      <rect x={-w / 2 - 8} y={-8} width={w + 16} height={h + 16} rx={20} fill="#0D0D12" />
      <rect x={-w / 2} y={0} width={u * reste} height={h} rx={14} fill="#3E9A5A" />
      <rect x={-w / 2 + u * reste} y={0} width={u * charges} height={h} fill="#E8823A" />
      <rect x={-w / 2 + u * (reste + charges)} y={0} width={u * studio} height={h} rx={14} fill={ROUGE} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-w / 2 + u * (i + 1)} y1={0} x2={-w / 2 + u * (i + 1)} y2={h} stroke="#0D0D12" strokeWidth={4} opacity={0.5} />)}
      {studio > 0 && <text x={-w / 2 + u * (reste + charges + studio / 2)} y={h / 2 + 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#FFFFFF">STUDIO</text>}
      {charges > 0.4 && <text x={-w / 2 + u * (reste + charges / 2)} y={h / 2 + 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">CHARGES</text>}
      <text x={-w / 2 + (u * reste) / 2} y={h / 2 + 16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF">{reste === 2.5 ? "2 H 30" : `${Math.round(reste * 10) / 10} H`}</text>
    </g>
  );
};

export const Charges: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const items = [
    { t: mot(p, "s04", 0), label: "EAU CHAUDE", Ic: IconeEau },
    { t: mot(p, "s04", 3), label: "CHAUFFAGE", Ic: IconeRadiateur },
    { t: mot(p, "s04", 4), label: "ASCENSEUR", Ic: IconeAscenseur },
  ];
  const reste = mot(p, "s04b", 2);
  const ch = items.filter((it) => f >= it.t + 6).length * 0.5;
  const place: Place = { x: 880, y: 1820, scale: 0.85, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [reste, P.tete]], 200), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: -0.5, y: -0.4 } }], [reste, E.sanglots]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.04} to={1} origin="50% 45%">
        <Svg>
          {items.map(({ t, label, Ic }, i) => {
            const k = ressort(f - t, 260, 12);
            if (k <= 0.01) return null;
            const x = 190 + i * 350;
            return (
              <g key={i} transform={`translate(${x} 640) scale(${k}) rotate(${i % 2 ? 3 : -3})`}>
                <rect x={-140} y={-140} width={280} height={280} rx={30} fill="#1C2440" stroke="#3A4670" strokeWidth={5} />
                <g transform="translate(0 -20) scale(0.9)"><Ic /></g>
                <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={CREME}>{label}</text>
                <g transform="translate(0 -142) rotate(-4)">
                  <rect x={-84} y={-28} width={168} height={56} rx={12} fill={ROUGE} />
                  <text x={0} y={15} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">−30 MIN</text>
                </g>
              </g>
            );
          })}
          <JaugeNuit x={540} y={980} w={900} studio={4} charges={ch} k={ressort(f - 4, 220, 13)} />
          <Impact f={f - reste} x={170} y={1035} s={1.6} color={VERT} />
        </Svg>
        <Svg>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 6)} shadow={false} tete={<Cernes k={0.6} />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Tu t'endors en réunion, la tête dans ton café. »
export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const endors = mot(p, "s04c", 1);
  const cafe = mot(p, "s04c", 8);
  const TABLE = 1300;
  const base: Place = { x: 360, y: TABLE + 40 + H0 * 0.95, scale: 0.95, facing: 1, pose: P.assisTable };
  const fin: Place = { ...base, pose: P.tombe };
  const teteFin = jointWorld(fin, "head");
  const pose = poseAt(f, FPS, [[0, P.assisTable], [endors, { ...P.assisDort, lean: 18 }], [cafe - 4, P.tombe]], 260);
  const place: Place = { ...base, pose: withLean(pose, f < cafe - 4 ? Math.sin(f / 7) * 3 : 0) };
  const expr = f < endors ? EPUISE : f < cafe ? DORT : E.panique;
  const chef: Place = { x: 900, y: 1640, scale: 0.85, facing: -1, pose: f < cafe ? P.pointe : P.surpris };
  const exprChef = f < cafe ? parle(f, 0, cafe, { ...E.neutre, look: { x: 0.8, y: 0 } }) : E.choc;
  const tasse = { x: teteFin.x + 6, y: TABLE - 20 };
  return (
    <AbsoluteFill>
      <Bureau blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="40% 60%" shake={f >= cafe && f < cafe + 8 ? 10 : 0}>
        <Svg>
          {/* écran avec graphique */}
          <rect x={600} y={620} width={420} height={280} rx={14} fill="#1A1E2A" stroke="#5E6472" strokeWidth={8} />
          <path d="M 640 860 L 720 800 L 800 830 L 880 720 L 980 680" stroke={VERT} strokeWidth={10} fill="none" strokeLinecap="round" />
          <Perso p={chef} look={PROPRIO} expr={exprChef} blink={blinkAt(f, 2)} shadow={false} rims={RIM_FROID} />
          <Perso p={place} look={TOI} expr={expr} blink={0} shadow={false} tete={<Cernes k={0.7} />} />
          {/* table */}
          <rect x={60} y={TABLE} width={760} height={40} rx={10} fill="#7A5A44" />
          <rect x={100} y={TABLE + 40} width={30} height={320} fill="#5A4234" />
          <rect x={750} y={TABLE + 40} width={30} height={320} fill="#5A4234" />
          {/* tasse : devant la tête une fois tombée */}
          <g transform={`translate(${tasse.x} ${tasse.y})`}>
            <path d="M -70 -90 L 70 -90 L 56 20 L -56 20 Z" fill="#F2ECDF" />
            <path d="M 66 -66 q 46 4 40 40 q -6 30 -46 26" stroke="#F2ECDF" strokeWidth={14} fill="none" />
            <ellipse cx={0} cy={-90} rx={70} ry={14} fill="#5A3A22" />
          </g>
          {f < endors && <Zzz f={f} x={460} y={900} s={0.8} />}
          {f >= endors && f < cafe && <Zzz f={f} x={teteFin.x + 40} y={teteFin.y - 180} s={1} />}
          {f >= cafe && Array.from({ length: 8 }, (_, i) => {
            const t = f - cafe;
            const a = -Math.PI / 2 + (i - 3.5) * 0.32;
            const v = 18 + (i % 3) * 5;
            return <circle key={i} cx={tasse.x + Math.cos(a) * v * t} cy={tasse.y - 90 + Math.sin(a) * v * t + 1.4 * t * t} r={14 - (i % 3) * 3} fill="#7A4A2A" opacity={lin(t, 14, 22, 1, 0)} />;
          })}
          <Pop f={f - cafe} x={tasse.x + 120} y={tasse.y - 260} text="PLOUF !" color={JAUNE} size={86} dur={40} rot={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Ton proprio, lui, dort douze heures. Il a rajeuni de dix ans. » : yoga au soleil.
export const Proprio: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const douze = mot(p, "s04d", 4);
  const rajeuni = mot(p, "s04d", 8);
  const jeune = f >= rajeuni + 4;
  const place: Place = { x: 520, y: 1560, scale: 1.15, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.bras], [douze, P.yoga]], 160), Math.sin(f / 14) * 1.5) };
  const expr = jeune ? E.fier : { ...E.joie, fx: { joues: true } };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#F4C88A, #E89A6A 60%, #B8705A)" }} />
      <Svg>
        <rect x={620} y={480} width={360} height={520} fill="#FFF0C8" opacity={0.6} />
        <circle cx={800} cy={640} r={90} fill="#FFE07A" />
        <rect x={0} y={1560} width={1080} height={400} fill="#8A5A44" />
      </Svg>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 55%">
        <Svg>
          <circle cx={520} cy={1000} r={420} fill="#FFF4C8" opacity={0.25} style={{ filter: "blur(30px)" }} />
          <rect x={220} y={1550} width={600} height={24} rx={10} fill="#3FA6A0" />
          <Perso p={place} look={{ ...PROPRIO, outfit: "pyjamaRose" }} expr={expr} blink={blinkAt(f, 1)} shadow={false}
            tete={jeune ? <Houppe /> : <Calvitie />} />
          <Etincelles f={f - rajeuni} x={520} y={900} r={330} n={10} />
          <Pastille x={540} y={530} text="12 H DE SOMMEIL" color={JAUNE} k={ressort(f - douze, 260, 12)} fs={44} />
          <Pop f={f - rajeuni - 4} x={800} y={1100} text="−10 ANS" color={VERT} size={96} dur={60} rot={-8} />
        </Svg>
      </Camera>
      <Flash f={f - rajeuni - 4} dur={5} color="rgba(255,244,200,0.8)" />
    </AbsoluteFill>
  );
};

// ——— Loyer n°3 : le trois-pièces ———

// Annonce d'agence (vitrine).
const Annonce: React.FC<{ x: number; y: number; k: number; prix: boolean; f: number }> = ({ x, y, k, prix, f }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(-2) scale(${k})`}>
      <rect x={-240 + 12} y={-300 + 16} width={480} height={600} rx={18} fill="#000" opacity={0.35} />
      <rect x={-240} y={-300} width={480} height={600} rx={18} fill="#F4F4F8" />
      <rect x={-240} y={-300} width={480} height={80} rx={18} fill={ROUGE} />
      <rect x={-240} y={-240} width={480} height={20} fill={ROUGE} />
      <text x={0} y={-246} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" letterSpacing={3}>À LOUER</text>
      <path d="M -120 -40 L 0 -150 L 120 -40 L 120 60 L -120 60 Z" fill="#9CC0E8" stroke="#2A4AA8" strokeWidth={8} strokeLinejoin="round" />
      <rect x={-30} y={0} width={60} height={60} fill="#2A4AA8" />
      <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={NOIR}>T3 · PARIS</text>
      {prix && (
        <g transform={`translate(0 230) scale(${ressort(f, 300, 10)})`}>
          <rect x={-210} y={-60} width={420} height={110} rx={20} fill="#2A4AA8" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#FFFFFF">25 H / NUIT</text>
        </g>
      )}
    </g>
  );
};

export const Agence: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dem = mot(p, "s05", 2);
  const s2 = p.s.s05b ?? d;
  const vingt = mot(p, "s05b", 3);
  const finRep = d;
  const toi: Place = { x: 260, y: 1700, scale: 0.9, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [vingt + 4, P.recule]], 220), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.joie, look: { x: 0.6, y: 0 } }], [s2, { ...E.inquiet, look: { x: 0.8, y: -0.2 } }], [vingt + 4, E.panique]]);
  const agente: Place = { x: 860, y: 1700, scale: 0.9, facing: -1, pose: withLean(f >= s2 ? P.presente : P.debout, breathe(f + 5)) };
  const exprAg = parle(f, s2, finRep - 6, { ...E.sournois, mouth: "sourire", look: { x: 0.6, y: 0 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#2E3A55, #3E4A66)" }} />
      <Svg>
        <g opacity={0.7}>
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <rect x={74 + (i % 4) * 240} y={514 + Math.floor(i / 4) * 300} width={212} height={272} rx={16} fill="#E9ECF4" opacity={0.12} />
              <rect x={80 + (i % 4) * 240} y={520 + Math.floor(i / 4) * 300} width={200} height={260} rx={12} fill="#E9ECF4" opacity={0.3} />
            </g>
          ))}
        </g>
        <rect x={0} y={1700} width={1080} height={300} fill="#232A3C" />
      </Svg>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%" shake={f >= vingt + 4 && f < vingt + 10 ? 8 : 0}>
        <Svg>
          <Pastille x={540} y={540} text="DÉMÉNAGEMENT" color={CREME} k={ressort(f - dem + 4, 260, 12) * (1 - lin(f, s2 - 6, s2))} fs={44} />
          <Annonce x={560} y={880} k={ressort(f - s2 + 4, 220, 12)} prix={f >= vingt} f={f - vingt} />
          <Perso p={agente} look={AGENTE} expr={exprAg} blink={blinkAt(f, 2)} shadow={false} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 4)} shadow={false} tete={<Cernes k={0.7} />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Il n'y a que vingt-quatre heures dans une journée. » : horloge de 24 h qui déborde.
export const Horloge: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const v24 = mot(p, "s05c", 4);
  const decouvert = p.m.s05d ? mot(p, "s05d", 7) : d + 100;
  const CX = 540;
  const CY = 880;
  const RR = 300;
  const rempli = lin(f, 0, v24 + 6, 0, 24) + lin(f, v24 + 10, v24 + 18, 0, 1);
  const arc = (h0: number, h1: number, r: number) => {
    const a0 = (h0 / 24) * Math.PI * 2;
    const a1 = (h1 / 24) * Math.PI * 2;
    const p0 = { x: CX + r * Math.sin(a0), y: CY - r * Math.cos(a0) };
    const p1 = { x: CX + r * Math.sin(a1), y: CY - r * Math.cos(a1) };
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1.x} ${p1.y}`;
  };
  const deborde = rempli > 24.02;
  const place: Place = { x: 880, y: 1820, scale: 0.8, facing: -1, pose: withLean(f >= decouvert ? P.tete : deborde ? P.surpris : P.debout, breathe(f)) };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%" shake={deborde && f < v24 + 24 ? 6 : 0}>
        <Svg>
          <circle cx={CX} cy={CY} r={RR + 30} fill="#0D0D12" stroke="#3A4670" strokeWidth={8} />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <line key={i} x1={CX + (RR - 30) * Math.sin(a)} y1={CY - (RR - 30) * Math.cos(a)} x2={CX + (RR + 10) * Math.sin(a)} y2={CY - (RR + 10) * Math.cos(a)} stroke="#5A6688" strokeWidth={i % 6 === 0 ? 10 : 5} />;
          })}
          {[0, 6, 12, 18].map((h) => {
            const a = (h / 24) * Math.PI * 2;
            return <text key={h} x={CX + (RR - 80) * Math.sin(a)} y={CY - (RR - 80) * Math.cos(a) + 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={CREME}>{h === 0 ? 24 : h}</text>;
          })}
          {rempli > 0.05 && <path d={arc(0, Math.min(23.99, rempli), RR - 10)} stroke="#2A4AA8" strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.95} />}
          {deborde && <path d={arc(0, rempli - 24, RR + 70)} stroke={ROUGE} strokeWidth={46} fill="none" strokeLinecap="round" />}
          {deborde && (
            <text x={CX + 300} y={CY - RR + 70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill={ROUGE} stroke={NOIR} strokeWidth={12} paintOrder="stroke fill"
              transform={`translate(${CX + 300} ${CY - RR + 60}) rotate(12) scale(${ressort(f - v24 - 16, 300, 10)}) translate(${-CX - 300} ${-CY + RR - 60})`}>+1 H</text>
          )}
          <text x={CX} y={CY + 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill={deborde ? ROUGE : "#FFFFFF"}>{deborde ? "25 H" : `${Math.floor(Math.min(24, rempli))} H`}</text>
          <text x={CX} y={CY + 80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#8A96B8">{deborde ? "DEMANDÉES" : "DANS UNE JOURNÉE"}</text>
          {deborde && <Pastille x={540} y={500} text="IL MANQUE 1 HEURE" color={ROUGE} k={ressort(f - v24 - 18, 260, 12)} fs={46} />}
          <TamponSvg f={f - decouvert} x={540} y={1080} text="À DÉCOUVERT" color={ROUGE} size={76} angle={-8} />
          <Perso p={place} look={TOI} expr={f >= decouvert ? E.sanglots : deborde ? E.panique : { ...E.inquiet, look: { x: -0.6, y: -0.6 } }} blink={blinkAt(f, 3)} shadow={false} tete={<Cernes k={0.7} />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Alors tu as une idée. Tu ne déménages pas. »
export const Idee: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const idee = mot(p, "s06", 4);
  const pas = mot(p, "s06", 8);
  const place: Place = { x: 540, y: 2140, scale: 2.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, { ...P.debout, head: 10 }], [idee, { ...P.pointe, armFront: [150, 10], head: -6 }]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.2, y: -0.4 } }], [idee, { ...E.sournois, mouth: "sourire" }], [pas, E.fier]]);
  const tete = jointWorld(place, "head");
  const kA = ressort(f - idee, 300, 10);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, rgba(245,197,48,${0.25 * kA}) 0%, transparent 45%)` }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 50%">
        <Svg>
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} tete={<Cernes k={0.7} />} />
          {kA > 0.01 && (
            <g transform={`translate(${tete.x + 30} ${tete.y - 330}) scale(${kA})`}>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <line key={i} x1={Math.cos(a) * 120} y1={Math.sin(a) * 120} x2={Math.cos(a) * 160} y2={Math.sin(a) * 160} stroke={JAUNE} strokeWidth={12} strokeLinecap="round" />;
              })}
              <circle r={90} fill="#FFE07A" />
              <rect x={-40} y={80} width={80} height={60} rx={10} fill="#9BA3B5" />
              <path d="M -30 10 L -10 40 L 0 10 L 10 40 L 30 10" stroke="#C88A20" strokeWidth={8} fill="none" />
            </g>
          )}
          {f >= pas - 2 && (
            <g transform={`translate(270 770) rotate(-6) scale(${0.85 * ressort(f - pas + 2, 260, 12)})`}>
              <rect x={-150} y={-110} width={300} height={220} rx={10} fill="#C89B62" />
              <rect x={-150} y={-110} width={300} height={30} fill="#A87E4A" />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#5A3E22">CARTONS</text>
              <path d="M -170 -130 L 170 130 M 170 -130 L -170 130" stroke={ROUGE} strokeWidth={22} strokeLinecap="round" />
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La sous-location : canapé, baignoire, placard ———

const Chat: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const corps = (fill: string) => (
    <g fill={fill}>
      <ellipse cx={0} cy={-40} rx={90} ry={44} />
      <circle cx={70} cy={-70} r={40} />
      <path d="M 44 -100 L 52 -136 L 72 -106 Z M 80 -106 L 100 -134 L 106 -96 Z" />
      <path d={`M -80 -30 Q -140 ${-20 + Math.sin(f / 8) * 8} -110 20`} stroke={fill} strokeWidth={18} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="translate(8 -6)">{corps(C.lisereFroid)}</g>
      {corps(C.silhouette)}
      <path d="M 66 -72 q 8 -6 16 0 M 88 -72 q 8 -6 16 0" stroke={C.visage} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={74} cy={-58} rx={10} ry={4} fill={CERNE} />
      <ellipse cx={96} cy={-58} rx={10} ry={4} fill={CERNE} />
    </g>
  );
};

const Cadre: React.FC<{ x: number; y: number; w: number; h: number; k: number; fond: string; titre: string; prix: string; children: React.ReactNode; id: string }> = ({ x, y, w, h, k, fond, titre, prix, children, id }) => {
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
      <text x={x - w / 2 + 24} y={y - h / 2 + 50} fontFamily={FONT} fontWeight={900} fontSize={36} fill={CREME} letterSpacing={2}>{titre}</text>
      <g transform={`translate(${x + w / 2 - 20} ${y - h / 2 + 10}) rotate(8)`}>
        <rect x={-150} y={-30} width={170} height={70} rx={16} fill={VERT} />
        <text x={-65} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">{prix}</text>
      </g>
    </g>
  );
};

export const SousLocation: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const canape = mot(p, "s06b", 3);
  const bain = mot(p, "s06c", 1);
  const placard = mot(p, "s06d", 1);
  const kC = ressort(f - canape + 2, 220, 12);
  const kB = ressort(f - bain + 2, 220, 12);
  const kP = ressort(f - placard + 2, 220, 12);
  const toi: Place = { x: 900, y: 1780, scale: 0.85, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.presente], [placard + 10, P.fier]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.sournois, mouth: "sourire" }], [placard + 10, E.fier]]);
  const teteToi = jointWorld(toi, "head");
  const cible = { x: teteToi.x - 30, y: teteToi.y - 40 };
  const XC = 370;
  const W0 = 620;
  const HC = 236;
  const Y = [700, 960, 1214];
  const cousin: Place = { x: XC - 30, y: Y[1] + 60 + H0 * 0.42, scale: 0.42, facing: 1, pose: { ...P.assis, head: -4, armBack: [-120, 20], armFront: [130, -10] } };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 50%">
        <Svg>
          <Cadre id="canape" x={XC} y={Y[0]} w={W0} h={HC} k={kC} fond="#2C3558" titre="LE CANAPÉ" prix="6 H">
            <rect x={XC - 230} y={Y[0] + 10} width={460} height={80} rx={24} fill="#6A4A7A" />
            <rect x={XC - 230} y={Y[0] + 70} width={460} height={50} rx={16} fill="#7A5A8A" />
            <Couche hx={XC + 150} hy={Y[0] + 50} s={0.42} look={LEO} expr={EPUISE} f={f} tete={<><Casquette /><Cernes k={0.6} /></>} rims={RIM_FROID} />
            <Couette hx={XC + 150} hy={Y[0] + 50} s={0.42} c="#3E9A5A" c2="#5AB874" long={0.8} />
          </Cadre>
          <Cadre id="bain" x={XC} y={Y[1]} w={W0} h={HC} k={kB} fond="#3A5A6A" titre="LA BAIGNOIRE" prix="2 H">
            <Perso p={cousin} look={{ outfit: "sweatVert", rims: RIM_FROID }} expr={EPUISE} shadow={false} tete={<Cernes k={0.4} />} />
            <path d={`M ${XC - 220} ${Y[1] + 40} L ${XC + 220} ${Y[1] + 40} L ${XC + 200} ${Y[1] + 120} L ${XC - 200} ${Y[1] + 120} Z`} fill="#F2F5F6" stroke="#8E9AA2" strokeWidth={6} />
            {[-150, -60, 40, 130].map((bx, i) => <circle key={i} cx={XC + bx} cy={Y[1] + 34 - (i % 2) * 10} r={22 + (i % 2) * 8} fill="#FFFFFF" opacity={0.85} />)}
          </Cadre>
          <Cadre id="placard" x={XC} y={Y[2]} w={W0} h={HC} k={kP} fond="#4A3A30" titre="LE PLACARD" prix="1 H 30">
            <rect x={XC - 110} y={Y[2] - 60} width={220} height={190} fill="#2A1E18" />
            <rect x={XC - 220} y={Y[2] - 60} width={110} height={190} fill="#8A6A44" transform={`skewY(-8)`} />
            <Chat x={XC - 10} y={Y[2] + 110} s={0.8} f={f} />
          </Cadre>
          <FluxZ f={f} a={{ x: XC + 250, y: Y[0] }} b={cible} courbe={60} n={6} k={kC} color="#B6E3A0" s={0.9} />
          <FluxZ f={f + 7} a={{ x: XC + 250, y: Y[1] }} b={cible} courbe={40} n={5} k={kB} color="#B6E3A0" s={0.9} />
          <FluxZ f={f + 13} a={{ x: XC + 250, y: Y[2] }} b={cible} courbe={20} n={5} k={kP} color="#B6E3A0" s={0.9} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 4)} shadow={false} tete={<Cernes k={0.5 * (1 - kP)} />} />
          <Pastille x={540} y={520} text="PROPRIO, C'EST TOI" color={JAUNE} k={ressort(f - placard - 14, 260, 12)} fs={44} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Léo ne dort plus. Il a des cernes jusqu'au menton. »
export const Leo: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cernes = mot(p, "s07", 7);
  const k = lin(f, cernes - 6, cernes + 16, 0.3, 1);
  const place: Place = { x: 520, y: 2160, scale: 2.1, facing: 1, pose: withLean({ ...P.debout, head: -6 }, Math.sin(f / 6) * 1.2) };
  return (
    <AbsoluteFill>
      <Chambre blur={18} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.45)" }} />
      <Camera f={f} d={d} from={1.0} to={1.1} origin="50% 45%">
        <Svg>
          <Perso p={place} look={LEO} expr={{ ...EPUISE, fx: { sueur: true, eclat: f >= cernes } }} blink={0} shadow={false} tete={<><Casquette /><Cernes k={k} /></>} />
          <Reveil x={900} y={720} s={1.0} heure="3:00" f={f} clignote />
          <Pastille x={480} y={540} text="LÉO : 2 H PAR NUIT" color={ROUGE} k={ressort(f - 4, 260, 12)} fs={44} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : retour sur l'immeuble en coupe, même cadrage que l'ouverture ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const douze = mot(p, "s07b", 5);
  const scale = interpolate(f, [0, d - 4], [1.18, 1.0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "70% 68%" }}>
        <ScCoupe f={f} bas="dort" exprBas={BEAT} leo={1} heure="12:00" />
        <Svg>
          <Zzz f={f} x={880} y={1130} s={0.9} color="#FFE6B0" />
          <Pastille x={600} y={1110} text="TOI : 12 H" color={JAUNE} k={ressort(f - douze, 260, 12)} fs={44} />
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
