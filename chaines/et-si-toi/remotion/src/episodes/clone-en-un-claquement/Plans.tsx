import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { type Expression } from "../../rig/Face";
import { BONES, mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));

// ——— Le clone : même sweat, liseré cyan au lieu de pêche ———

export const CYAN = C.cyan;
const PECHE = C.liserePeche;

type Look = { outfit: Outfit; cheveux?: Cheveux; rims?: Rim[] };
const HEROS: Look = { outfit: "sweat", rims: [{ dx: -11, dy: -8, color: PECHE }] };
const CLONE: Look = { outfit: "sweat", rims: [{ dx: 11, dy: -8, color: CYAN }] };
const PYJAMA: Look = { outfit: "chemise", rims: [{ dx: -11, dy: -8, color: PECHE }] };
const CHEF: Look = { outfit: "costume" };
const MERE: Look = { outfit: "gilet", cheveux: { couleur: "#B9B2A8", style: "chignon" } };
const JOSETTE: Look = { outfit: "pull", cheveux: { couleur: "#8E8A94", style: "carre" } };
const AMIE: Look = { outfit: "gilet", cheveux: { couleur: "#3A2418", style: "queue" } };
const AMI: Look = { outfit: "sweatRouge" };

// ——— Poses et expressions ———

const P = {
  debout: POSES.debout,
  fatigue: { ...POSES.debout, lean: 12, head: 16, armBack: [-4, 4], armFront: [6, 4] },
  pointe: POSES.pointe,
  ok: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [120, 70] },
  salue: { ...POSES.debout, armFront: [150, 20] },
  mallette: { ...POSES.debout, armFront: [8, 6] },
  allonge: { lean: 0, head: -6, armBack: [-6, 4], armFront: [20, 30], legBack: [0, 0], legFront: [2, 0] },
  assisTable: { ...POSES.assis, lean: 4, head: 6, armBack: [40, 50], armFront: [58, 34] },
  assisRit: { ...POSES.assis, lean: -12, head: -14, armBack: [40, 50], armFront: [62, 40] },
  affale: { ...POSES.assis, lean: -16, head: -8, armBack: [-40, 20], armFront: [60, 30] },
  affaleTel: { ...POSES.assis, lean: -12, head: 10, armBack: [-40, 20], armFront: [30, 105] },
  raconte: { ...POSES.assis, lean: 2, head: -4, armBack: [60, 50], armFront: [120, 30] },
  raconte2: { ...POSES.assis, lean: -4, head: 2, armBack: [40, 60], armFront: [155, 10] },
  tend: { ...POSES.debout, lean: 8, head: 4, armBack: [-14, 8], armFront: [78, 6] },
  joue: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 8], armFront: [96, 26] },
  epaule: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 8], armFront: [64, 14] },
  calin: { ...POSES.debout, lean: 10, head: 6, armBack: [60, 70], armFront: [70, 70] },
  assiettes: { ...POSES.debout, lean: -2, armBack: [40, 70], armFront: [44, 72] },
  mainPoitrine: { ...POSES.debout, lean: -6, head: -10, armBack: [-30, 20], armFront: [45, 155] },
  hausse: { ...POSES.debout, lean: -2, head: 8, armBack: [-44, -90], armFront: [44, 90] },
  brasCroises: { ...POSES.debout, lean: -3, head: -4, armBack: [40, 112], armFront: [44, 116] },
  claque: POSES.claque,
  porte: { ...POSES.debout, lean: 4, head: 6, armBack: [-14, 8], armFront: [60, 30] },
} satisfies Record<string, Pose>;

const RAVI: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };
const RIT: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "ovale" };
const STUPEUR: Expression = { eyes: "rond", browY: -0.14, browTilt: -10, mouth: "ovale", look: { x: 0.8, y: 0 } };
const REGARDE: Expression = { eyes: "rond", browY: -0.06, browTilt: -2, mouth: "trait", look: { x: 0.9, y: 0 } };
const FATIGUE: Expression = { eyes: "demi", lid: 0.75, eyeTilt: -8, browY: 0.05, browTilt: -10, mouth: "trait" };
const BAILLE: Expression = { eyes: "demi", lid: 0.9, eyeTilt: -8, browY: -0.04, browTilt: -10, mouth: "ovale" };
const DORT: Expression = { eyes: "demi", lid: 1, browY: 0.04, browTilt: 0, mouth: "trait" };
const PARESSE: Expression = { eyes: "demi", lid: 0.6, eyeTilt: 6, browY: 0.02, browTilt: 0, mouth: "sourire" };
const INQUIET: Expression = { eyes: "rond", browY: -0.04, browTilt: -22, mouth: "grimace", look: { x: 0, y: 0 } };
const FACE: Expression = { eyes: "rond", browY: -0.02, browTilt: 0, mouth: "trait", look: { x: 0, y: 0 } };
const SOURNOIS: Expression = { eyes: "demi", lid: 0.55, eyeTilt: 10, browY: 0.04, browTilt: 14, mouth: "coin", look: { x: 0, y: 0 } };
const COLERE: Expression = { eyes: "rond", browY: 0.04, browTilt: 26, mouth: "ovale", look: { x: 0.7, y: 0 } };
const BOF: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -4, browY: -0.06, browTilt: -12, mouth: "coin" };
const VISE: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 6, browY: 0.05, browTilt: 22, mouth: "trait" };

const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth === "sourire" ? "sourire" : "trait" });
const rire = (f: number): Expression => ({ ...RIT, mouth: Math.floor(f / 5) % 2 ? "ovale" : "sourire" });

// Hauteur des hanches au-dessus des pieds en position assise (pose « assis »).
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

// ——— La main géante qui claque des doigts (ouverture et fin) ———

type V = { x: number; y: number };
const mixV = (a: V, b: V, t: number): V => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// k = 0 : majeur appuyé sur le pouce (prêt à claquer) ; k = 1 : majeur claqué dans la paume, pouce relâché.
const MainForme: React.FC<{ k: number; c: string; manche?: string }> = ({ k, c, manche }) => {
  const pouce = mixV({ x: -100, y: -196 }, { x: -178, y: -150 }, k);
  const coude = mixV({ x: 18, y: -272 }, { x: 52, y: -165 }, k);
  const bout = mixV({ x: -84, y: -218 }, { x: 22, y: -55 }, k);
  const doigt = { stroke: c, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <g>
      <line x1={10} y1={60} x2={40} y2={1100} stroke={c} strokeWidth={150} strokeLinecap="round" />
      <line x1={28} y1={360} x2={60} y2={1200} stroke={manche ?? c} strokeWidth={270} strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={112} ry={124} fill={c} />
      <circle cx={72} cy={-96} r={46} fill={c} />
      <circle cx={88} cy={-22} r={44} fill={c} />
      <circle cx={76} cy={44} r={40} fill={c} />
      <path d={`M -78 0 L ${pouce.x} ${pouce.y}`} strokeWidth={66} {...doigt} />
      <path d={`M 0 -90 L ${coude.x} ${coude.y} L ${bout.x} ${bout.y}`} strokeWidth={60} {...doigt} />
    </g>
  );
};

const MAIN_RIMS: Rim[] = [
  { dx: -15, dy: -10, color: PECHE },
  { dx: 15, dy: -6, color: CYAN },
];

const MainGeante: React.FC<{ x: number; y: number; s: number; k: number; tremble?: number; f: number }> = ({ x, y, s, k, tremble = 0, f }) => {
  const dx = tremble ? (random(`mx${f}`) - 0.5) * tremble : 0;
  const dy = tremble ? (random(`my${f}`) - 0.5) * tremble : 0;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s}) rotate(8)`}>
      {MAIN_RIMS.map((r, i) => (
        <g key={i} transform={`translate(${r.dx} ${r.dy})`}>
          <MainForme k={k} c={r.color} />
        </g>
      ))}
      <MainForme k={k} c={C.silhouette} manche={C.sweatBleu} />
    </g>
  );
};

// Pointe du pouce / du majeur au moment du claquement (repère écran).
const pointeMain = (x: number, y: number, s: number): V => {
  const a = (8 * Math.PI) / 180;
  const lx = -92;
  const ly = -205;
  return { x: x + (lx * Math.cos(a) - ly * Math.sin(a)) * s, y: y + (lx * Math.sin(a) + ly * Math.cos(a)) * s };
};

// Plan serré de la main : fond flou, main au centre.
const PlanMain: React.FC<{ f: number; k: number; zoom: number; tremble?: number; snap?: number }> = ({ f, k, zoom, tremble, snap }) => {
  const X = 560;
  const Y = 1180;
  const S = 1.55;
  const tip = pointeMain(X, Y, S);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${tip.x}px ${tip.y}px` }}>
        <Salon blur={26} nuit />
        <Assombrir a={0.35} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${tip.x}px ${tip.y}px, rgba(127,227,240,0.22) 0%, transparent 38%)` }} />
        <Svg>
          <MainGeante x={X} y={Y} s={S} k={k} f={f} tremble={tremble} />
          {snap !== undefined && <Onde f={f - snap} x={tip.x} y={tip.y} color={CYAN} max={360} />}
          {snap !== undefined && f >= snap && f < snap + 10 && [-40, -10, 20].map((a, i) => {
            const r = (a * Math.PI) / 180 - Math.PI * 0.75;
            const o = 120 + (f - snap) * 12;
            return <line key={i} x1={tip.x + Math.cos(r) * o} y1={tip.y + Math.sin(r) * o} x2={tip.x + Math.cos(r) * (o + 90)} y2={tip.y + Math.sin(r) * (o + 90)}
              stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={1 - (f - snap) / 10} />;
          })}
        </Svg>
      </AbsoluteFill>
      {snap !== undefined && <Flash f={f - snap} dur={7} color={CYAN} />}
    </AbsoluteFill>
  );
};

// ——— Effets ———

// Gerbe d'étincelles cyan quand le clone apparaît (g = frames depuis l'apparition).
const Etincelles: React.FC<{ g: number; x: number; y: number; n?: number; graine: string }> = ({ g, x, y, n = 18, graine }) => {
  if (g < 0 || g > 26) return null;
  return (
    <g opacity={interpolate(g, [0, 26], [1, 0])}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`${graine}a${i}`) * 0.4;
        const v = 14 + random(`${graine}v${i}`) * 16;
        const px = x + Math.cos(a) * v * g;
        const py = y + Math.sin(a) * v * g * 0.9;
        const t = 16 - g * 0.4;
        return <path key={i} d={`M ${px} ${py - t} L ${px + t * 0.6} ${py} L ${px} ${py + t} L ${px - t * 0.6} ${py} Z`} fill={i % 3 ? CYAN : "#FFFFFF"} />;
      })}
    </g>
  );
};

// Apparition du clone : il « pousse » depuis ses pieds en s'étirant, avec onde et étincelles.
const Apparition: React.FC<{ g: number; x: number; y: number; scale: number; children: React.ReactNode }> = ({ g, x, y, scale, children }) => {
  if (g < 0) return null;
  const sp = ressort(g, 260, 11);
  const sx = interpolate(sp, [0, 1], [1.7, 1]);
  const centre = { x, y: y - 330 * scale };
  return (
    <g>
      <ellipse cx={x} cy={y - 300 * scale} rx={260 * scale} ry={420 * scale} fill={CYAN} opacity={0.22 * Math.max(0, 1 - g / 24)} style={{ filter: "blur(30px)" }} />
      <g transform={`translate(${x} ${y}) scale(${sx} ${Math.max(0.01, sp)}) translate(${-x} ${-y})`}>{children}</g>
      <Onde f={g} x={centre.x} y={centre.y} color={CYAN} max={340 * scale} />
      <Etincelles g={g} x={centre.x} y={centre.y} graine={`ap${x}`} />
    </g>
  );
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

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (BONES.headR + marge) * p.scale };
};

// « +1 » cyan qui saute puis file vers le score du clone dans le bandeau.
export const VOL = 16;
const PlusUn: React.FC<{ g: number; x?: number; y?: number }> = ({ g, x = 540, y = 900 }) => {
  if (g < 0 || g > 34) return null;
  const pop = ressort(g, 260, 10);
  const t = interpolate(g, [14, 14 + VOL], [0, 1], { ...clamp, easing: (v) => v * v });
  const px = x + (690 - x) * t;
  const py = y + (372 - y) * t;
  const sc = pop * (1 - 0.6 * t);
  return (
    <div style={{
      position: "absolute", left: px, top: py, transform: `translate(-50%, -50%) scale(${sc}) rotate(-6deg)`,
      fontFamily: FONT, fontWeight: 900, fontSize: 210, color: CYAN, opacity: g > 14 + VOL ? 0 : 1,
      WebkitTextStroke: "14px #0D0D12", paintOrder: "stroke fill", textShadow: `0 0 40px ${CYAN}AA`,
    }}>+1</div>
  );
};

// ——— Accessoires ———

const Bonnet: React.FC = () => {
  const r = BONES.headR;
  return (
    <g>
      <path d={`M ${-r * 0.95} ${-r * 0.42} Q ${-r * 0.2} ${-r * 1.15} ${r * 0.7} ${-r * 0.75} Q ${-r * 0.3} ${-r * 1.3} ${-r * 1.55} ${-r * 1.05} Z`} fill="#5C78C8" />
      <path d={`M ${-r * 1.0} ${-r * 0.4} Q ${-r * 0.1} ${-r * 0.95} ${r * 0.78} ${-r * 0.68}`} stroke="#EEF1F4" strokeWidth={r * 0.22} strokeLinecap="round" fill="none" />
      <circle cx={-r * 1.6} cy={-r * 1.05} r={r * 0.2} fill="#EEF1F4" />
    </g>
  );
};

const Mallette: React.FC = () => (
  <g>
    <path d="M -22 4 q 0 -22 22 -22 q 22 0 22 22" stroke="#2A1A12" strokeWidth={8} fill="none" />
    <rect x={-62} y={4} width={124} height={88} rx={10} fill="#6B4A32" />
    <rect x={-62} y={30} width={124} height={8} fill="#4E3424" />
  </g>
);

const Bouquet: React.FC = () => (
  <g transform="rotate(-20)">
    {[-26, -8, 10, 26].map((dx, i) => <line key={i} x1={0} y1={30} x2={dx} y2={-70} stroke="#3E7A44" strokeWidth={7} />)}
    <path d="M -30 -10 L 30 -10 L 10 40 L -10 40 Z" fill="#E9D9C0" />
    {[[-30, -80, "#F05A7E"], [0, -100, "#F5C530"], [28, -78, "#F05A7E"], [-12, -60, "#FF8FB0"], [16, -56, "#F5C530"]].map(([x, y, c], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 12} cy={Math.sin((a * Math.PI) / 180) * 12} r={11} fill={c as string} />)}
        <circle r={7} fill="#FFF3C0" />
      </g>
    ))}
  </g>
);

const PileAssiettes: React.FC<{ f: number }> = ({ f }) => (
  <g transform="translate(40 -30)">
    {[0, 1, 2, 3, 4].map((i) => (
      <ellipse key={i} cx={0} cy={-i * 16} rx={70} ry={14} fill={i % 2 ? "#E6EAF0" : "#F6F8FA"} stroke="#B8C0CC" strokeWidth={3} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const t = ((f * 0.9 + i * 11) % 60) / 60;
      const bx = Math.sin(i * 2.3 + f / 12) * 60 + (i - 2.5) * 18;
      return <circle key={i} cx={bx} cy={-90 - t * 220} r={10 + (i % 3) * 6} fill="none" stroke="#DDF6FF" strokeWidth={3} opacity={1 - t} />;
    })}
  </g>
);

const Telephone: React.FC = () => (
  <g transform="rotate(-12)">
    <ellipse cx={0} cy={-40} rx={70} ry={60} fill="#9FD3F5" opacity={0.18} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />
  </g>
);

// Lit vu de profil, dessiné autour du héros couché (oreiller derrière, couette devant).
const Lit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={60} y={1060} width={36} height={500} rx={10} fill="#3A2A30" />
    <ellipse cx={200} cy={1262} rx={120} ry={40} fill="#C9CFE0" />
    {children}
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215 L 910 1330 L 330 1330 Z" fill="#4F6AA8" />
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215" stroke="#6E88C4" strokeWidth={10} fill="none" />
    <rect x={90} y={1300} width={840} height={110} rx={24} fill="#5A3E3A" />
    <rect x={110} y={1410} width={26} height={150} fill="#3A2A30" />
    <rect x={880} y={1410} width={26} height={150} fill="#3A2A30" />
  </g>
);

// Héros couché sur le dos, la tête à gauche, le visage vers le plafond.
const Couche: React.FC<{ f: number; expr: Expression; blink?: number }> = ({ f, expr, blink }) => (
  <g transform="translate(720 1210) rotate(-90)">
    <Stickman x={0} y={0} scale={1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={expr} blink={blink ?? blinkAt(f)} shadow={false}
      outfit="chemise" rims={[{ dx: 10, dy: 8, color: PECHE }]} tete={<Bonnet />} />
  </g>
);

const Reveil: React.FC<{ x: number; y: number; heure: string; s?: number }> = ({ x, y, heure, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={160} ry={90} fill="#FF4A3A" opacity={0.16} />
    <rect x={-95} y={-90} width={190} height={92} rx={18} fill="#16141C" stroke="#2E2A36" strokeWidth={6} />
    <text x={0} y={-26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FF4A3A" letterSpacing={2}
      style={{ filter: "drop-shadow(0 0 10px #FF4A3A)" }}>{heure}</text>
  </g>
);

const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 100 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke="#15131A" strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

const Canape: React.FC<{ couleur?: string }> = ({ couleur = "#7A4A3E" }) => (
  <g>
    <rect x={110} y={1080} width={860} height={280} rx={46} fill={couleur} />
    <rect x={80} y={1330} width={920} height={150} rx={30} fill={couleur} style={{ filter: "brightness(1.15)" }} />
    <rect x={50} y={1200} width={130} height={290} rx={44} fill={couleur} style={{ filter: "brightness(0.9)" }} />
    <rect x={900} y={1200} width={130} height={290} rx={44} fill={couleur} style={{ filter: "brightness(0.9)" }} />
    <rect x={120} y={1480} width={30} height={80} fill="#2A2026" />
    <rect x={930} y={1480} width={30} height={80} fill="#2A2026" />
  </g>
);

// Le dossier seul (derrière les personnages assis), puis l'assise et les accoudoirs (devant leurs jambes).
const CanapeDos: React.FC<{ couleur: string }> = ({ couleur }) => <rect x={110} y={1080} width={860} height={280} rx={46} fill={couleur} />;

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

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string }> = ({ x0, x1, top, floor = 1560, c = "#7A5A44" }) => (
  <g>
    <rect x={x0 + 20} y={top + 20} width={20} height={floor - top - 20} fill="#4A3426" />
    <rect x={x1 - 40} y={top + 20} width={20} height={floor - top - 20} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

const Coeur: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o}
    d="M 0 30 C -24 12 -38 -2 -30 -19 C -22 -34 -6 -30 0 -17 C 6 -30 22 -34 30 -19 C 38 -2 24 12 0 30 Z" fill="#FF6B8A" />
);

// Cœurs qui montent depuis un point (g = frames depuis le début).
const Coeurs: React.FC<{ g: number; x: number; y: number; graine: string }> = ({ g, x, y, graine }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const t = g - i * 7;
      if (t < 0 || t > 40) return null;
      const dx = (random(`${graine}${i}`) - 0.5) * 220;
      return <Coeur key={i} x={x + dx + Math.sin(t / 6 + i) * 14} y={y - t * 6} s={1.6 + i * 0.2} o={interpolate(t, [0, 6, 30, 40], [0, 1, 1, 0])} />;
    })}
  </g>
);

// Texte « HA HA » qui saute (rires).
const Rires: React.FC<{ g: number; x: number; y: number; graine: string; n?: number }> = ({ g, x, y, graine, n = 3 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const t = g - i * 9;
      if (t < 0 || t > 30) return null;
      const dx = (random(`${graine}x${i}`) - 0.5) * 300;
      const dy = (random(`${graine}y${i}`) - 0.5) * 120;
      return (
        <text key={i} x={x + dx} y={y + dy - t * 2.5} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70}
          fill={C.jaune} stroke="#15131A" strokeWidth={10} paintOrder="stroke" opacity={interpolate(t, [0, 4, 22, 30], [0, 1, 1, 0])}
          transform={`rotate(${(random(`${graine}r${i}`) - 0.5) * 24} ${x + dx} ${y + dy})`}>HA HA</text>
      );
    })}
  </>
);

// ——— s01 → s02b — le claquement ———

const ICONES = ["MÊME TÊTE", "MÊME VOIX", "MÊMES SOUVENIRS"];

export const Claquement: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const snap = mot(p, "s01", 3) + 4;
  const cut = snap + 6;
  if (f < cut) {
    const k = interpolate(f, [snap - 2, snap], [0, 1], clamp);
    const zoom = interpolate(f, [0, snap], [1, 1.1], clamp);
    return (
      <AbsoluteFill>
        <PlanMain f={f} k={k} zoom={zoom} tremble={f < snap ? interpolate(f, [0, snap], [2, 9]) : 0} snap={snap} />
        <Sfx at={snap} name="claque" volume={0.9} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const s02 = p.s.s02;
  const s02b = p.s.s02b;
  const fat = mot(p, "s02b", 5);
  const ordre = mot(p, "s02b", 7);
  const tetes = [mot(p, "s02", 0), mot(p, "s02", 2), mot(p, "s02", 4)];
  const penche = (h: number): Pose => ({ ...P.debout, head: h });
  const sync: [number, Pose][] = [[tetes[0], penche(12)], [tetes[1], penche(-12)], [tetes[2], penche(6)], [s02b, P.debout]];
  const herosPose = poseAt(f, FPS, [
    [0, P.claque], [cut + 8, POSES.surpris], [mot(p, "s01b", 2), P.debout], ...sync, [fat - 4, P.fatigue], [ordre, P.pointe],
  ]);
  const clonePose = poseAt(f, FPS, [[0, P.debout], [cut + 14, P.salue], [mot(p, "s01b", 4) + 6, P.debout], ...sync, [mot(p, "s02b", 9) + 4, P.ok]]);
  const heros: Place = { x: 300, y: 1560, scale: 1.1, pose: withLean(herosPose, breathe(f)) };
  const clone: Place = { x: 780, y: 1560, scale: 1.1, facing: -1, pose: withLean(clonePose, breathe(f + 9)) };
  const herosExpr = exprAt(f, [[0, STUPEUR], [s02, REGARDE], [fat - 4, BAILLE], [fat + 14, FATIGUE], [ordre, VISE]]);
  const cloneExpr = exprAt(f, [[0, RAVI], [s02, { ...REGARDE, mouth: "sourire" }], [s02b, RAVI]]);
  const batt = ressort(f - fat, 220, 12);
  const egal = ressort(f - s02, 200, 12) * interpolate(f, [s02b - 6, s02b + 4], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.07} origin="50% 60%">
        <Salon />
        <Svg>
          <Stickman {...heros} {...HEROS} expr={herosExpr} blink={blinkAt(f)} />
          <Apparition g={g} x={clone.x} y={clone.y} scale={clone.scale}>
            <Stickman {...clone} {...CLONE} expr={cloneExpr} blink={blinkAt(f, 1)} />
          </Apparition>
          {egal > 0.01 && (
            <text x={540} y={1180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200} fill={CYAN}
              transform={`translate(540 1110) scale(${egal}) translate(-540 -1110)`} stroke="#0D0D12" strokeWidth={12} paintOrder="stroke">=</text>
          )}
          <Pastille {...audessus({ ...heros, pose: P.fatigue }, 70)} text="5 %" color="#FF4D4D" k={batt} />
          <Pastille {...audessus({ ...clone, pose: P.debout }, 70)} text="100 %" color={CYAN} k={batt} />
        </Svg>
      </Camera>
      {/* les trois points communs, cochés au rythme de la voix */}
      {ICONES.map((t, i) => {
        const a = ressort(f - tetes[i], 220, 13);
        const o = interpolate(f, [s02b - 6, s02b + 4], [1, 0], clamp);
        if (a <= 0.01 || o <= 0) return null;
        return (
          <div key={t} style={{
            position: "absolute", left: W / 2, top: 500 + i * 96, transform: `translate(-50%, 0) scale(${a})`, opacity: o,
            fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#F4F4F8", whiteSpace: "nowrap",
            background: "rgba(13,13,18,0.82)", border: `5px solid ${CYAN}`, borderRadius: 22, padding: "4px 26px",
          }}><span style={{ color: CYAN }}>✓</span> {t}</div>
        );
      })}
      <Flash f={g} dur={6} color={CYAN} />
      {tetes.map((t) => <Sfx key={t} at={t} name="bip" volume={0.3} />)}
      <Sfx at={fat} name="erreur" volume={0.3} />
      <Sfx at={mot(p, "s02b", 9) + 4} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s03, s04 — lundi, 7 h ———

const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(Math.floor(min % 60)).padStart(2, "0")}`;

export const Lundi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sonne = mot(p, "s03", 4);
  const clac = mot(p, "s03", 6) + 3;
  const part = mot(p, "s03", 11);
  const s04 = p.s.s04;
  const avance = [mot(p, "s04", 3), mot(p, "s04", 5) + 10];
  const sonnerie = f >= sonne && f < clac;
  const min = interpolate(f, avance, [7 * 60, 12 * 60], clamp);
  const tremble = sonnerie ? (random(`rv${f}`) - 0.5) * 14 : 0;
  const bips: number[] = [];
  for (let t = sonne; t < clac - 2; t += 8) bips.push(t);
  const expr = exprAt(f, [[0, DORT], [sonne + 4, FATIGUE], [clac, PARESSE], [s04 + 4, DORT]]);
  const g = f - clac - 3;
  const cx = f < part ? 780 : 780 + Math.pow(Math.max(0, f - part), 1.15) * 16;
  const clone: Place = { x: cx, y: 1660, scale: 1.12, pose: f < part ? withLean(P.mallette, breathe(f)) : { ...walkPose(f - part, 0.45), armFront: P.mallette.armFront } };
  const bras = interpolate(f, [clac - 10, clac - 4, clac + 14, clac + 22], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.03} to={1.0} origin="50% 62%">
        <Chambre />
        <Svg>
          <Lit>
            <Couche f={f} expr={expr} blink={0} />
          </Lit>
          {/* bras qui sort de la couette pour claquer */}
          {bras > 0 && (
            <g opacity={bras}>
              <line x1={470} y1={1220} x2={470 + 20 * bras} y2={1220 - 150 * bras} stroke={C.silhouette} strokeWidth={26} strokeLinecap="round" />
              <circle cx={470 + 20 * bras} cy={1220 - 150 * bras} r={17} fill={C.silhouette} />
            </g>
          )}
          <Onde f={f - clac} x={490} y={1070} color={CYAN} max={200} />
          <rect x={915} y={1300} width={140} height={260} rx={8} fill="#2E2430" />
          <g transform={`translate(${tremble} 0)`}>
            <Reveil x={975} y={1300} heure={hhmm(min)} s={0.6} />
          </g>
          {sonnerie && [0, 1].map((i) => (
            <path key={i} d={`M ${895 - i * 26} ${1190 - i * 20} q -20 30 0 60 M ${1052 + i * 22} ${1190 - i * 20} q 20 30 0 60`}
              stroke="#FF4A3A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.floor(f / 4) % 2 ? 1 : 0.4} />
          ))}
          {f >= s04 && [0, 1, 2].map((i) => {
            const t = (f - s04 - i * 12) % 48;
            if (f - s04 - i * 12 < 0) return null;
            return (
              <text key={i} x={230 + t * 2.2 + i * 10} y={1090 - t * 4} fontFamily={FONT} fontWeight={900} fontSize={56 + i * 16}
                fill="#CFDDF2" opacity={interpolate(t, [0, 6, 36, 48], [0, 1, 1, 0])}>Z</text>
            );
          })}
          <Apparition g={g} x={clone.x} y={clone.y} scale={clone.scale}>
            <Stickman {...clone} {...CLONE} held={<Mallette />} expr={RAVI} blink={blinkAt(f, 2)} />
          </Apparition>
        </Svg>
      </Camera>
      <Flash f={f - clac} dur={6} color={CYAN} />
      {bips.map((t) => <Sfx key={t} at={t} name="bip" volume={0.28} />)}
      <Sfx at={clac} name="claque" volume={0.85} />
      <Sfx at={part} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— Cartes de manche : affiche de combat, toi contre ton clone ———

export const Manche: React.FC<PlanProps & { id: string; n: number; titre: string; eh: Expression; ec: Expression }> = (p) => {
  const { f, id, n, titre, eh, ec } = p;
  const entree = ressort(f, 190, 16);
  const vs = 10;
  const tTitre = mot(p, id, 2) - 2;
  const vsK = f < vs ? 0 : interpolate(ressort(f - vs, 260, 11), [0, 1], [2.6, 1]);
  const titreK = ressort(f - tTitre, 230, 12);
  const heros: Place = { x: 245, y: 1840, scale: 1.32, pose: withLean({ ...P.debout, head: 6 }, breathe(f)) };
  const clone: Place = { x: 835, y: 1840, scale: 1.32, facing: -1, pose: withLean({ ...P.debout, head: 6 }, breathe(f + 7)) };
  const gx = `gM${n}`;
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      <Svg>
        <defs>
          <radialGradient id={`${gx}a`} cx="0.3" cy="0.6" r="0.8">
            <stop offset="0" stopColor="#7A3E22" />
            <stop offset="1" stopColor="#1C0F0B" />
          </radialGradient>
          <radialGradient id={`${gx}b`} cx="0.7" cy="0.6" r="0.8">
            <stop offset="0" stopColor="#14566A" />
            <stop offset="1" stopColor="#081419" />
          </radialGradient>
        </defs>
        <g transform={`translate(${(1 - entree) * -760} 0)`}>
          <polygon points="0,0 650,0 430,1920 0,1920" fill={`url(#${gx}a)`} />
          <Stickman {...heros} {...HEROS} expr={eh} blink={blinkAt(f, 3)} />
        </g>
        <g transform={`translate(${(1 - entree) * 760} 0)`}>
          <polygon points="650,0 1080,0 1080,1920 430,1920" fill={`url(#${gx}b)`} />
          <Stickman {...clone} {...CLONE} expr={ec} blink={blinkAt(f, 4)} />
        </g>
        <line x1={650} y1={0} x2={430} y2={1920} stroke={C.jaune} strokeWidth={26} opacity={0.35 * entree} style={{ filter: "blur(10px)" }} />
        <line x1={650} y1={0} x2={430} y2={1920} stroke={C.jaune} strokeWidth={9} opacity={entree} />
        <text x={245} y={985} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={PECHE} letterSpacing={3} opacity={entree}>TOI</text>
        <text x={835} y={985} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={CYAN} letterSpacing={3} opacity={entree}>TON CLONE</text>
      </Svg>
      <div style={{
        position: "absolute", left: W / 2, top: 470, transform: `translate(-50%, 0) scale(${entree})`,
        fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.jaune, letterSpacing: 8, whiteSpace: "nowrap",
        WebkitTextStroke: "10px #0D0D12", paintOrder: "stroke fill",
      }}>MANCHE {n}</div>
      {titreK > 0.01 && (
        <div style={{
          position: "absolute", left: W / 2, top: 600, transform: `translate(-50%, 0) translateY(${(1 - titreK) * -80}px) scale(${0.6 + 0.4 * titreK})`,
          opacity: Math.min(1, titreK * 2), fontFamily: FONT, fontWeight: 900, fontSize: 142, color: "#F4F4F8", whiteSpace: "nowrap",
          WebkitTextStroke: "14px #0D0D12", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)",
        }}>{titre}</div>
      )}
      {vsK > 0 && (
        <div style={{
          position: "absolute", left: 540, top: 1060, transform: `translate(-50%, -50%) rotate(-8deg) scale(${vsK})`,
          fontFamily: FONT, fontWeight: 900, fontSize: 190, fontStyle: "italic", color: C.jaune,
          WebkitTextStroke: "16px #0D0D12", paintOrder: "stroke fill", textShadow: `0 0 50px ${C.jaune}88`,
        }}>VS</div>
      )}
      <Flash f={f - vs} dur={5} />
      <Sfx at={0} name="whoosh" volume={0.55} />
      <Sfx at={vs} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s05 — au bureau ———

const SIEGE = 1330;

const Ordinateur: React.FC = () => (
  <g>
    <rect x={560} y={1292} width={190} height={14} rx={5} fill="#2A2D36" />
    <path d="M 742 1296 L 700 1150 L 712 1146 L 756 1294 Z" fill="#2A2D36" />
    <path d="M 735 1290 L 697 1158" stroke="#9FD3F5" strokeWidth={5} opacity={0.6} />
  </g>
);

const Enveloppe: React.FC<{ x: number; y: number; a: number; s: number; o: number }> = ({ x, y, a, s, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} opacity={o}>
    <rect x={-40} y={-27} width={80} height={54} rx={6} fill="#F2ECDF" />
    <path d="M -40 -27 L 0 6 L 40 -27" stroke="#B8B0A0" strokeWidth={5} fill="none" />
    <circle cx={30} cy={-24} r={14} fill={C.plus} />
    <path d="M 23 -24 l 5 5 l 9 -10" stroke="white" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

export const BureauPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const avance = mot(p, "s05", 2);
  const mails = [mot(p, "s05", 6), mot(p, "s05", 10) + 12];
  const rit = mot(p, "s05", 12);
  const chefT = mot(p, "s05", 11) - 6;
  const n = Math.round(interpolate(f, mails, [0, 200], clamp));
  const tape = f >= mails[0] && f < mails[1] + 6;
  const base = f >= rit ? P.assisRit : P.assisTable;
  const pose = tape ? { ...base, armFront: [58 + Math.sin(f * 1.6) * 10, 34] as [number, number], armBack: [40 + Math.cos(f * 1.6) * 10, 50] as [number, number] } : base;
  const clone: Place = { x: 360, y: SIEGE + H0 * 1.05, scale: 1.05, pose: withLean(pose, f >= rit ? Math.sin(f / 2.5) * 3 : breathe(f)) };
  const chefX = interpolate(f, [chefT, chefT + 18], [1260, 880], clamp);
  const chefMarche = f >= chefT && f < chefT + 18;
  const chef: Place = { x: chefX, y: 1560, scale: 1.06, facing: -1, pose: chefMarche ? walkPose(f, 0.4) : withLean(f >= rit + 6 ? P.debout : P.tend, f >= rit + 6 ? Math.sin(f / 2.5) * 3 : breathe(f)) };
  const cExpr = f >= rit ? rire(f) : tape ? { ...VISE, mouth: "trait" as const, look: { x: 1, y: 0.4 } } : RAVI;
  const chefExpr = f >= rit + 6 ? rire(f + 2) : parle(f, RAVI);
  const pastK = ressort(f - mails[0], 220, 12) * interpolate(f, [rit - 4, rit + 6], [1, 0], clamp);
  const tampon = f < mails[0] - 2 ? f - avance : -1;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 60%">
        <Bureau />
        <Svg>
          <Horloge x={770} y={760} h={7 + 52 / 60 + f / 3000} r={80} />
          <Chaise x={clone.x - 10} seat={SIEGE + 8} facing={1} c="#2E3038" />
          <Stickman {...clone} {...CLONE} expr={cExpr} blink={tape ? 0 : blinkAt(f, 1)} />
          <Table x0={540} x1={940} top={1300} c="#8A7B68" />
          <Ordinateur />
          {f >= mails[0] && Array.from({ length: 14 }).map((_, i) => {
            const t = f - mails[0] - i * 4;
            if (t < 0 || t > 26) return null;
            const a = -1.2 - random(`env${i}`) * 0.9;
            return <Enveloppe key={i} x={690 + Math.cos(a) * t * 22} y={1180 + Math.sin(a) * t * 22} a={(random(`ea${i}`) - 0.5) * 50} s={0.9} o={interpolate(t, [0, 3, 18, 26], [0, 1, 1, 0])} />;
          })}
          <Pastille x={700} y={1010} text={`${n} ✓`} color={C.plus} k={pastK} fs={58} />
          {f >= chefT && <Stickman {...chef} {...CHEF} expr={chefExpr} blink={blinkAt(f, 5)} />}
          {f >= rit && <Rires g={f - rit} x={560} y={900} graine="bur" />}
        </Svg>
      </Camera>
      <Tampon f={tampon} text="EN AVANCE" color={C.plus} size={92} y={620} angle={-7} />
      <Sfx at={avance} name="impact" volume={0.4} />
      <Sfx at={mails[0]} name="whoosh" volume={0.4} />
      <Sfx at={mails[1]} name="ding" volume={0.5} />
      <Sfx at={chefT} name="whoosh" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s06 — « Toi, je t'augmente ! » ———

export const Augmente: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const aug = mot(p, "s06", 2);
  const chef: Place = { x: 330, y: 1730, scale: 1.45, pose: withLean(P.epaule, breathe(f)) };
  const clone: Place = { x: 780, y: 1730, scale: 1.45, facing: -1, pose: withLean(f >= aug + 4 ? { ...POSES.debout, lean: -6, head: -10 } : P.debout, breathe(f + 5)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.08} to={1.0} origin="50% 50%">
        <Bureau blur={20} />
        <Svg>
          <Stickman {...chef} {...CHEF} expr={parle(f, RAVI)} blink={blinkAt(f, 5)} />
          <Stickman {...clone} {...CLONE} expr={f >= aug ? RAVI : REGARDE} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
      <Tampon f={f - aug} text="+ 300 € / MOIS" color={C.plus} size={96} y={640} angle={-6} />
      <Sfx at={aug} name="piece" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s06b — toi, en pyjama ———

export const Pyjama: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const point = mot(p, "s06b", 11);
  const heros: Place = { x: 470, y: SIEGE + 140, scale: 1.1, pose: withLean(P.affale, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, PARESSE], [mot(p, "s06b", 9), BAILLE], [point - 4, { ...INQUIET, look: { x: 0, y: -0.2 } }]]);
  const tv = 0.5 + 0.5 * Math.sin(f / 3) * Math.sin(f / 7.3);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.14} to={1.22} origin="50% 68%">
        <Salon nuit />
        <Svg>
          <Canape couleur="#4A4260" />
          <Stickman {...heros} {...PYJAMA} tete={<Bonnet />} expr={expr} blink={blinkAt(f)} />
          <ellipse cx={1080} cy={1150} rx={300} ry={500} fill="#7FB8E8" opacity={0.12 + 0.08 * tv} style={{ filter: "blur(40px)" }} />
          <g transform="translate(760 1300)">
            <ellipse cx={0} cy={0} rx={80} ry={22} fill="#C9CFE0" />
            <path d="M -80 0 Q 0 70 80 0 Z" fill="#B8C0CC" />
            {[-40, -12, 18, 44].map((x, i) => <ellipse key={i} cx={x} cy={-10 - (i % 2) * 8} rx={22} ry={13} fill="#E8B04A" />)}
          </g>
        </Svg>
      </Camera>
      <PlusUn g={f - point} />
      <Sfx at={point} name="ding" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s07 — la flemme ———

const Notif: React.FC<{ k: number }> = ({ k }) => (
  <div style={{
    position: "absolute", left: W / 2, top: 500, transform: `translate(-50%, 0) translateY(${(1 - k) * -60}px)`, opacity: k,
    width: 820, background: "rgba(242,236,223,0.96)", borderRadius: 36, padding: "26px 36px", boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
    fontFamily: FONT, color: "#1F2A44",
  }}>
    <div style={{ fontWeight: 900, fontSize: 44, letterSpacing: 2, color: "#C8413B" }}>MAMAN ❤</div>
    <div style={{ fontWeight: 800, fontSize: 54, marginTop: 6 }}>Déjeuner dimanche, midi ?</div>
  </div>
);

export const Flemme: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const flemme = mot(p, "s07", 8);
  const clac = mot(p, "s07", 9) + 2;
  const pose = poseAt(f, FPS, [[0, P.affaleTel], [flemme, { ...P.affale, head: 4 }], [clac - 6, { ...P.affale, armFront: [150, 40] }]]);
  const heros: Place = { x: 400, y: SIEGE + 140, scale: 1.1, pose: withLean(pose, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...REGARDE, look: { x: 0.6, y: 0.8 } }], [flemme, BAILLE], [flemme + 16, FATIGUE], [clac, PARESSE]]);
  const main = jointWorld(heros, "handFront");
  const clone: Place = { x: 820, y: 1600, scale: 1.12, facing: -1, pose: withLean(P.tend, breathe(f + 3)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.1} to={1.02} origin="40% 62%">
        <Salon />
        <Svg>
          <Canape couleur="#7A4A3E" />
          <Stickman {...heros} {...PYJAMA} tete={<Bonnet />} held={f < flemme ? <Telephone /> : undefined} expr={expr} blink={blinkAt(f)} />
          <Onde f={f - clac} x={main.x} y={main.y} color={CYAN} max={220} />
          <Apparition g={f - clac - 3} x={clone.x} y={clone.y} scale={clone.scale}>
            <Stickman {...clone} {...CLONE} held={<Bouquet />} expr={RAVI} blink={blinkAt(f, 2)} />
          </Apparition>
        </Svg>
      </Camera>
      <Notif k={ressort(f - 4, 200, 14) * interpolate(f, [flemme + 6, flemme + 14], [1, 0], clamp)} />
      <Flash f={f - clac} dur={6} color={CYAN} />
      <Sfx at={4} name="bip" volume={0.4} />
      <Sfx at={clac} name="claque" volume={0.85} />
    </AbsoluteFill>
  );
};

// ——— s08 — le déjeuner chez ta mère, en trois temps ———

const Assiette: React.FC<{ x: number; y: number; reste: number }> = ({ x, y, reste }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={86} ry={20} fill="#F2F2F4" stroke="#C9CFE0" strokeWidth={4} />
    {Array.from({ length: Math.round(reste * 9) }).map((_, i) => (
      <line key={i} x1={-50 + i * 12} y1={-6 + (i % 2) * 6} x2={-34 + i * 12} y2={-14 + (i % 3) * 5} stroke="#4E9A3E" strokeWidth={8} strokeLinecap="round" />
    ))}
  </g>
);

export const Dejeuner: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const b2 = mot(p, "s08", 5) - 3;
  const ecoute = mot(p, "s08", 8);
  const b3 = mot(p, "s08", 14) - 3;
  if (f < b2) {
    const fleurs = mot(p, "s08", 2);
    const mere: Place = { x: 320, y: 1560, scale: 1.12, pose: withLean(f >= fleurs + 8 ? P.calin : P.debout, breathe(f)) };
    const clone: Place = { x: 760, y: 1560, scale: 1.12, facing: -1, pose: withLean(f >= fleurs ? P.tend : P.debout, breathe(f + 4)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={b2} from={1.0} to={1.05} origin="50% 60%">
          <Salon />
          <Svg>
            <Stickman {...mere} {...MERE} expr={f >= fleurs + 4 ? RAVI : REGARDE} blink={blinkAt(f, 3)} />
            <Stickman {...clone} {...CLONE} held={<Bouquet />} expr={RAVI} blink={blinkAt(f, 1)} />
            <Coeurs g={f - fleurs - 6} x={330} y={900} graine="m1" />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  if (f < b3) {
    const g = f - b2;
    const clone: Place = { x: 260, y: SIEGE + H0 * 1.05, scale: 1.05, pose: withLean({ ...P.assisTable, head: f >= ecoute ? 2 + Math.sin(f / 4) * 5 : 10 }, breathe(f)) };
    const josette: Place = { x: 820, y: SIEGE + H0 * 1.05, scale: 1.05, facing: -1, pose: withLean(f >= ecoute ? P.raconte2 : P.assisTable, breathe(f + 6)) };
    const reste = interpolate(g, [0, ecoute - b2 - 2], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Camera f={g} d={b3 - b2} from={1.04} to={1.0} origin="50% 62%">
          <Salon />
          <Svg>
            <Chaise x={clone.x - 10} seat={SIEGE + 8} facing={1} />
            <Chaise x={josette.x + 10} seat={SIEGE + 8} facing={-1} />
            <Stickman {...clone} {...CLONE} expr={f >= ecoute ? { ...RAVI, look: { x: 1, y: 0 } } : { ...VISE, mouth: Math.floor(f / 4) % 2 ? "o" : "trait" }} blink={blinkAt(f, 1)} />
            <Stickman {...josette} {...JOSETTE} expr={f >= ecoute ? parle(f, RAVI, 3) : RAVI} blink={blinkAt(f, 4)} />
            <Table x0={360} x1={720} top={1330} c="#9A6E4E" />
            <Assiette x={440} y={1322} reste={reste} />
            <Assiette x={640} y={1322} reste={0.8} />
          </Svg>
        </Camera>
        {f >= ecoute && <Parole f={f - ecoute} x={800} y={880} text="… et en 1987…" size={52} />}
        <Sfx at={ecoute} name="bip" volume={0.25} />
      </AbsoluteFill>
    );
  }
  const g = f - b3;
  const clone: Place = { x: 540, y: 1600, scale: 1.18, pose: withLean(P.assiettes, breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - b3} from={1.0} to={1.06} origin="50% 55%">
        <Salon />
        <Svg>
          <Stickman {...clone} {...CLONE} held={<PileAssiettes f={f} />} expr={RAVI} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
      <Tampon f={g - 4} text="IMPECCABLE" color={CYAN} size={96} y={620} angle={-6} />
      <Sfx at={b3 + 4} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s09, s09b — « Tu as changé, mon chéri… En mieux ! » ———

export const Mere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const mieux = mot(p, "s09", 5);
  const point = mot(p, "s09b", 0);
  const parleM = f < (p.s.s09b ?? d) - 4;
  const mere: Place = { x: 340, y: 1740, scale: 1.45, pose: withLean(f >= mieux ? P.calin : P.joue, breathe(f)) };
  const clone: Place = { x: 780, y: 1740, scale: 1.45, facing: -1, pose: withLean(P.debout, breathe(f + 3)) };
  const joues = (
    <g fill="#FF8FA6" opacity={0.7}>
      <ellipse cx={BONES.headR * 0.2 - 40} cy={BONES.headR * 0.22} rx={20} ry={11} />
      <ellipse cx={BONES.headR * 0.2 + 40} cy={BONES.headR * 0.22} rx={20} ry={11} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 50%">
        <Salon blur={20} />
        <Svg>
          <Stickman {...clone} {...CLONE} tete={joues} expr={RAVI} blink={blinkAt(f, 1)} />
          <Stickman {...mere} {...MERE} expr={parleM ? parle(f, RAVI) : RAVI} blink={blinkAt(f, 3)} />
          <Coeurs g={f - mieux} x={560} y={820} graine="m2" />
        </Svg>
      </Camera>
      <PlusUn g={f - point} />
      <Sfx at={point} name="ding" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s10 — tu rentres chez toi ———

export const Porte: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ouvre = 6;
  const k = interpolate(f, [ouvre, ouvre + 12], [0, 1], clamp);
  const x = interpolate(f, [ouvre + 4, ouvre + 30], [230, 330], clamp);
  const heros: Place = { x, y: 1560, scale: 1.1, pose: f > ouvre + 4 && f < ouvre + 30 ? walkPose(f, 0.4) : withLean(P.porte, breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="30% 60%">
        <Salon nuit />
        <Svg>
          <rect x={60} y={860} width={300} height={700} fill="#E9C98A" opacity={0.85 * k} />
          <rect x={60} y={860} width={300 * (1 - k * 0.8)} height={700} fill="#5A3E3A" />
          <circle cx={60 + 300 * (1 - k * 0.8) - 30} cy={1230} r={12} fill="#C9A24A" />
          <rect x={44} y={846} width={332} height={714} fill="none" stroke="#2A2026" strokeWidth={22} />
          <Stickman {...heros} {...HEROS} expr={f > d - 22 ? { ...REGARDE, look: { x: 1, y: -0.2 } } : FATIGUE} blink={blinkAt(f)} />
          <Rires g={f - (d - 26)} x={820} y={1000} graine="por" n={2} />
        </Svg>
      </Camera>
      <Sfx at={ouvre} name="whoosh" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s10b — ton clone, sur ton canapé, avec tes amis ———

export const CanapePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const rient = mot(p, "s10b", 10);
  const tes = mot(p, "s10b", 14);
  const y = SIEGE + H0;
  const geste = mixPose(P.raconte, P.raconte2, (Math.sin(f / 6) + 1) / 2);
  const clone: Place = { x: 540, y, scale: 1.0, pose: withLean(geste, breathe(f)) };
  const amie: Place = { x: 235, y, scale: 1.0, pose: withLean(f >= rient ? P.assisRit : P.assisTable, f >= rient ? Math.sin(f / 2.5) * 3 : breathe(f + 3)) };
  const ami: Place = { x: 850, y, scale: 1.0, facing: -1, pose: withLean(f >= rient ? P.assisRit : P.assisTable, f >= rient ? Math.sin(f / 2.2) * 3 : breathe(f + 7)) };
  const regard = { ...REGARDE, mouth: "sourire" as const };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1.12} origin="50% 66%">
        <Salon nuit />
        <Svg>
          <CanapeDos couleur="#4A4260" />
          <Stickman {...amie} {...AMIE} expr={f >= rient ? rire(f) : regard} blink={blinkAt(f, 3)} />
          <Stickman {...ami} {...AMI} expr={f >= rient ? rire(f + 3) : regard} blink={blinkAt(f, 6)} />
          <Stickman {...clone} {...CLONE} expr={f >= rient && f < tes ? rire(f + 1) : parle(f, RAVI)} blink={blinkAt(f, 1)} />
          <rect x={80} y={1440} width={920} height={60} rx={24} fill="#4A4260" style={{ filter: "brightness(1.15)" }} />
          <rect x={50} y={1200} width={130} height={290} rx={44} fill="#4A4260" style={{ filter: "brightness(0.9)" }} />
          <rect x={900} y={1200} width={130} height={290} rx={44} fill="#4A4260" style={{ filter: "brightness(0.9)" }} />
          <Rires g={f - rient} x={540} y={820} graine="can" n={4} />
        </Svg>
      </Camera>
      {f >= tes && (
        <div style={{
          position: "absolute", left: 70, top: 470, transform: `scale(${ressort(f - tes, 220, 13)})`, transformOrigin: "left center",
          fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#0D0D12", background: PECHE, borderRadius: 18, padding: "8px 26px",
        }}>© TES BLAGUES</div>
      )}
      <Sfx at={rient} name="ding" volume={0.25} />
    </AbsoluteFill>
  );
};

// ——— s11 — « C'est moi, le vrai ! » ———

export const Cri: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vrai = mot(p, "s11", 2);
  const heros: Place = { x: 470, y: 1860, scale: 1.65, pose: withLean(f >= vrai ? P.mainPoitrine : P.debout, f >= vrai ? Math.sin(f / 2) * 2 : breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.1} origin="45% 50%" shake={f >= vrai && f < vrai + 14 ? 14 : 0}>
        <Salon nuit blur={22} />
        <Svg>
          <Stickman {...heros} {...HEROS} expr={f >= vrai ? COLERE : INQUIET} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      <Sfx at={vrai} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s11b — « Ouais… mais lui, il est plus drôle. » ———

export const Amie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lui = mot(p, "s11b", 2);
  const amie: Place = { x: 360, y: 1760, scale: 1.45, pose: withLean(f >= 4 ? P.hausse : P.debout, breathe(f)) };
  const clone: Place = { x: 840, y: 1500, scale: 0.95, facing: -1, pose: withLean(f >= lui ? P.salue : P.debout, breathe(f + 3)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="40% 50%">
        <Salon nuit blur={18} />
        <Svg>
          <g style={{ filter: "blur(3px)" }}>
            <Stickman {...clone} {...CLONE} expr={f >= lui ? SOURNOIS : RAVI} blink={blinkAt(f, 1)} />
          </g>
          <Stickman {...amie} {...AMIE} expr={parle(f, BOF, 4)} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s12 — trois à zéro ———

export const Score: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const k = ressort(f, 240, 12);
  const ko = 12;
  const chiffre = (t: string, c: string, x: number, dl: number) => (
    <div style={{
      position: "absolute", left: x, top: 980, transform: `translate(-50%, -50%) scale(${ressort(f - dl, 260, 11)})`,
      fontFamily: FONT, fontWeight: 900, fontSize: 380, color: c, textShadow: `0 0 60px ${c}88`, WebkitTextStroke: "16px #0D0D12", paintOrder: "stroke fill",
    }}>{t}</div>
  );
  return (
    <AbsoluteFill>
      <FondNuit />
      {([["TOI", PECHE, 300], ["TON CLONE", CYAN, 790]] as const).map(([t, c, x]) => (
        <div key={t} style={{ position: "absolute", left: x, top: 600, transform: `translate(-50%, 0) scale(${k})`, fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: 3, color: c, whiteSpace: "nowrap" }}>{t}</div>
      ))}
      {chiffre("0", PECHE, 300, 0)}
      <div style={{ position: "absolute", left: W / 2, top: 980, transform: "translate(-50%, -50%)", fontFamily: FONT, fontWeight: 900, fontSize: 200, color: "#F4F4F8", opacity: k }}>–</div>
      {chiffre("3", CYAN, 790, 3)}
      <Tampon f={f - ko} text="K.O." color={C.moins} size={150} y={1200} angle={-10} />
      <Sfx at={0} name="impact" volume={0.55} />
      <Sfx at={ko} name="erreur" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s13 — le claquement qui ne marche plus ———

export const Rate: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const snaps = [mot(p, "s13", 2) + 3, mot(p, "s13", 8) + 2, mot(p, "s13", 10)];
  const rien = mot(p, "s13", 9);
  const keys: [number, Pose][] = [[0, P.debout]];
  snaps.forEach((t) => keys.push([t - 6, P.claque], [t + 6, { ...P.claque, armFront: [30, 110] }]));
  const heros: Place = { x: 290, y: 1560, scale: 1.1, pose: withLean(poseAt(f, FPS, keys, 260), breathe(f)) };
  const clone: Place = { x: 790, y: 1560, scale: 1.1, facing: -1, pose: withLean(P.brasCroises, breathe(f + 4)) };
  const hExpr = exprAt(f, [[0, VISE], [rien, STUPEUR]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 58%">
        <Salon nuit />
        <Svg>
          <Stickman {...heros} {...HEROS} expr={hExpr} blink={blinkAt(f)} />
          <Stickman {...clone} {...CLONE} expr={f >= rien ? SOURNOIS : RAVI} blink={blinkAt(f, 1)} />
          {snaps.map((t) => {
            const h = jointWorld({ ...heros, pose: P.claque }, "handFront");
            const g = f - t;
            if (g < 0 || g > 12) return null;
            return <circle key={t} cx={h.x} cy={h.y} r={20 + g * 4} fill="none" stroke="#8A8A96" strokeWidth={5} opacity={1 - g / 12} />;
          })}
        </Svg>
      </Camera>
      {snaps.map((t, i) => <Sfx key={t} at={t} name="claque" volume={0.55 - i * 0.1} />)}
      <Sfx at={rien} name="erreur" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s14, s14b — il lève la main… et c'est lui qui claque des doigts ———

// Dernières frames : la main prête à claquer, cadrée comme l'ouverture (la vidéo boucle).
export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sourit = mot(p, "s14", 5);
  const leve = mot(p, "s14", 7);
  const main = p.s.s14b;
  if (f < main) {
    const pose = poseAt(f, FPS, [[0, P.debout], [leve, P.claque]], 150);
    const clone: Place = { x: 600, y: 2190, scale: 2.5, facing: -1, pose: withLean(pose, breathe(f, 0.6)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={main} from={1.0} to={1.08} origin="50% 45%">
          <Salon nuit blur={24} />
          <Assombrir a={0.15} />
          <Svg>
            <Stickman {...clone} {...CLONE} expr={f >= sourit ? SOURNOIS : FACE} blink={f >= sourit ? 0 : blinkAt(f, 1)} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - main;
  const zoom = interpolate(g, [0, d - main - 1], [0.93, 1], { ...clamp, easing: (v) => 1 - (1 - v) * (1 - v) });
  return (
    <AbsoluteFill>
      <PlanMain f={f} k={0} zoom={zoom} tremble={interpolate(g, [0, d - main], [1, 2], clamp)} />
      <Sfx at={main} name="whoosh" volume={0.35} />
    </AbsoluteFill>
  );
};

