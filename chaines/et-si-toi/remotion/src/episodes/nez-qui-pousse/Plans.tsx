import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, solve, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Svg } from "../../ui/Outils";
import { fmtNez, nezA, nezCm, nezL, T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const VERT = "#3FD07A";
const ROUGE = C.moins;
const R = BONES.headR;

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Le nez (repère de la tête, visage vers +x) ———

const NX = R * 0.9;
const NY = R * 0.27;

const Nez: React.FC<{ cm: number }> = ({ cm }) => {
  const L = nezL(cm);
  if (L <= 0) return null;
  const th = R * 0.14;
  const tp = R * 0.1;
  const x1 = NX + L;
  const corps = `M ${NX - 22} ${NY - th} L ${x1} ${NY - tp} A ${tp} ${tp} 0 0 1 ${x1} ${NY + tp} L ${NX - 22} ${NY + th} Z`;
  const lis = `M ${R * 0.97} ${NY - th} L ${x1} ${NY - tp} A ${tp} ${tp} 0 0 1 ${x1 + tp} ${NY} L ${R * 0.97} ${NY} Z`;
  return (
    <g>
      <path d={lis} fill={PECHE} transform="translate(-2 -7)" />
      <path d={corps} fill={C.silhouette} />
    </g>
  );
};

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };

// Point du repère de la tête → écran.
const pointTete = (p: Place, lx: number, ly: number) => {
  const j = solve(p.pose);
  const a = (j.headAngle * Math.PI) / 180;
  const rx = lx * Math.cos(a) - ly * Math.sin(a);
  const ry = lx * Math.sin(a) + ly * Math.cos(a);
  const fa = p.facing ?? 1;
  return { x: p.x + (j.head.x + rx) * p.scale * fa, y: p.y + (j.head.y + ry) * p.scale };
};
const bout = (p: Place, cm: number) => pointTete(p, NX + nezL(cm) + R * 0.1, NY);
const teteW = (p: Place) => pointTete(p, 0, 0);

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

// Gouttes d'eau sur la tête (douche).
const Gouttes: React.FC<{ f: number }> = ({ f }) => (
  <g fill="#8FDCF5">
    {[0, 1, 2, 3].map((i) => {
      const t = (f * 2 + i * 23) % 60;
      return <ellipse key={i} cx={-R * 0.6 + i * R * 0.4} cy={-R * 0.9 + t * 2.4} rx={R * 0.05} ry={R * 0.08} opacity={lin(t, 40, 60, 1, 0)} />;
    })}
  </g>
);

const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };
const COLLEGUE: Look = { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#3A2A22", style: "queue" } };
const COLLEGUE2: Look = { outfit: "pull", rims: RIM_FROID, cheveux: { couleur: "#8A5A30", style: "chignon" } };
const COLLEGUE3: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#B8692E", style: "carre" } };
const CHEF: Look = { outfit: "costume", rims: RIM_FROID, tete: <Lunettes /> };

const P = {
  debout: POSES.debout,
  pousse: { ...POSES.debout, lean: 14, head: -6, armBack: [-50, 70], armFront: [70, 70], legBack: [-30, 10], legFront: [16, -4] },
  recule: { ...POSES.debout, lean: -12, head: -10, armBack: [-60, 30], armFront: [60, 30], legBack: [-12, 0], legFront: [14, 0] },
  tel: { ...POSES.debout, head: 12, armBack: [-10, 8], armFront: [30, 112] },
  fier: { ...POSES.debout, lean: -4, head: -14, armBack: [-34, 96], armFront: [34, 96] },
  menton: { ...POSES.debout, lean: -3, head: -10, armBack: [-14, 6], armFront: [14, 8] },
  tasse: POSES.tientTasse,
  parle: { ...POSES.debout, head: 2, armFront: [56, 50] },
  montre: { ...POSES.debout, head: -2, armFront: [92, -6] },
  pointe: { ...POSES.debout, head: -4, armFront: [150, 10] },
  rage: { ...POSES.debout, lean: 6, head: 4, armBack: [-30, 90], armFront: [30, 90] },
  pleure: { ...POSES.debout, lean: 10, head: 14, armBack: [40, 150], armFront: [46, 150] },
  surpris: POSES.surpris,
  croise: { ...POSES.debout, lean: -2, head: -6, armBack: [24, 112], armFront: [24, 100] },
  impatient: { ...POSES.debout, head: 4, armBack: [-24, 100], armFront: [30, 96] },
  assis: POSES.assis,
  assisTriste: { ...POSES.assis, lean: 10, head: 16, armFront: [40, 60], armBack: [34, 60] },
  assisCroise: { ...POSES.assis, lean: -2, head: -6, armBack: [24, 112], armFront: [24, 100] },
  assisPanique: { ...POSES.assis, lean: -8, head: -6, armBack: [-150, 30], armFront: [150, -30] },
  assisApplaudit: { ...POSES.assis, head: -4, armBack: [60, 70], armFront: [64, 66] },
  assisTel: { ...POSES.assis, head: 6, armBack: [-100, -104], armFront: [30, 50] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const FORCE: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -8, browY: -0.03, browTilt: -16, mouth: "sourire", fx: { sueur: true } };
const FATIGUE: Expression = { eyes: "demi", lid: 0.7, eyeTilt: -8, browY: 0.05, browTilt: -10, mouth: "trait" };
const LOUCHE: Expression = { eyes: "rond", browY: -0.12, browTilt: -8, mouth: "o", look: { x: 1, y: 0.6 }, fx: { eclat: true } };
const GENE_NEZ: Expression = { ...E.gene, look: { x: 1, y: 0.6 } };
const IMPATIENT: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 12, browY: 0.05, browTilt: 22, mouth: "grimace" };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "sourire" ? "cri" : "ovale" } : e;

// Personnage complet avec son nez.
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; nez?: number; held?: React.ReactNode; tete?: React.ReactNode; opacity?: number }> = ({
  p, look, expr, blink = 0, nez = 0, held, tete, opacity,
}) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    cheveux={look.cheveux} held={held} opacity={opacity}
    tete={<g>{look.tete}{tete}<Nez cm={nez} /></g>} />
);

// ——— Habillages ———

// Texte qui jaillit et monte (« +1 CM »).
const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number }> = ({ f, x, y, text, color = JAUNE, size = 64 }) => {
  if (f < 0 || f > 42) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.4;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke="#15131A" strokeWidth={10}
      paintOrder="stroke fill" opacity={lin(f, 30, 42, 1, 0)} transform={`translate(${x} ${yy}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};

// Compteur « ×N ».
const Compte: React.FC<{ f: number; x: number; y: number; n: number; size?: number; color?: string }> = ({ f, x, y, n, size = 92, color = JAUNE }) => {
  if (f < 0 || n <= 0) return null;
  const k = ressort(f, 320, 11);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke="#15131A" strokeWidth={12}
      paintOrder="stroke fill" transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>×{n}</text>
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
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Cote d'architecte au-dessus du nez : ⟵ 1 M 20 ⟶
const Cote: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; k: number; text: string }> = ({ a, b, k, text }) => {
  if (k <= 0.01) return null;
  const y = Math.min(a.y, b.y) - 70;
  const mx = (a.x + b.x) / 2;
  const x1 = mx + (a.x - mx) * k;
  const x2 = mx + (b.x - mx) * k;
  return (
    <g stroke={JAUNE} strokeWidth={7} strokeLinecap="round" opacity={Math.min(1, k * 1.5)}>
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 22} x2={x1} y2={y + 22} />
      <line x1={x2} y1={y - 22} x2={x2} y2={y + 22} />
      <rect x={mx - 130} y={y - 92} width={260} height={84} rx={18} fill="#0D0D12" stroke={JAUNE} strokeWidth={5} />
      <text x={mx} y={y - 28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={JAUNE} stroke="none">{text}</text>
    </g>
  );
};

// Fissures et étoiles d'impact.
const Impact: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  if (f < 0) return null;
  const k = ressort(f, 300, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const l1 = 26;
        const l2 = 58 + (i % 2) * 22;
        return <line key={i} x1={Math.cos(a) * l1} y1={Math.sin(a) * l1} x2={Math.cos(a) * l2} y2={Math.sin(a) * l2} stroke="#FFF4C8" strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ——— Le couloir de la cantine ———

const SOLC = 1520;
const PORTE = { x1: 640, x2: 880, haut: 880 };

const Couloir: React.FC<{ f: number; choc?: number; flou?: number }> = ({ f, choc = 0, flou = 0 }) => {
  const dx = choc ? (random(`c${f}`) - 0.5) * choc : 0;
  return (
    <g style={flou ? { filter: `blur(${flou}px)` } : undefined}>
      <rect width={W} height={H} fill="#44504C" />
      <rect y={1150} width={W} height={SOLC - 1150} fill="#36423F" />
      <rect y={1140} width={W} height={14} fill="#5C6A64" />
      {/* panneau d'affichage (flou) */}
      <g style={{ filter: "blur(5px)" }}>
        <rect x={70} y={820} width={300} height={230} rx={8} fill="#7A6450" />
        <rect x={95} y={845} width={110} height={80} fill="#E8E0CC" transform="rotate(-4 150 885)" />
        <rect x={225} y={850} width={120} height={150} fill="#CFE0E8" transform="rotate(3 285 925)" />
        <rect x={110} y={945} width={90} height={80} fill="#F2D27A" />
      </g>
      {/* horloge : midi */}
      <g transform="translate(250 640)">
        <circle r={78} fill="#E9E4D8" stroke="#22222A" strokeWidth={12} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} y1={-58} x2={0} y2={-66} stroke="#22222A" strokeWidth={6} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-40} stroke="#22222A" strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-58} stroke="#C8413B" strokeWidth={6} strokeLinecap="round" />
        <circle r={8} fill="#22222A" />
      </g>
      <rect y={SOLC} width={W} height={H - SOLC} fill="#2A2724" />
      <rect y={SOLC} width={W} height={10} fill="#4A4540" />
      <g transform={`translate(${dx} 0)`}>
        {/* intérieur éclairé de la cantine */}
        <rect x={PORTE.x1} y={PORTE.haut} width={PORTE.x2 - PORTE.x1} height={SOLC - PORTE.haut} fill="#E8C68C" />
        <g style={{ filter: "blur(6px)" }}>
          <rect x={PORTE.x1} y={1300} width={PORTE.x2 - PORTE.x1} height={SOLC - 1300} fill="#B89466" />
          <rect x={PORTE.x1 + 20} y={1230} width={200} height={26} fill="#8A6A48" />
          <circle cx={PORTE.x1 + 60} cy={1060} r={34} fill="#A88A62" />
          <circle cx={PORTE.x1 + 180} cy={1080} r={30} fill="#A88A62" />
        </g>
        {/* chambranle */}
        <rect x={PORTE.x1 - 30} y={PORTE.haut - 30} width={30} height={SOLC - PORTE.haut + 30} fill="#B89A6A" />
        <rect x={PORTE.x2} y={PORTE.haut - 30} width={30} height={SOLC - PORTE.haut + 30} fill="#A0845A" />
        <rect x={PORTE.x1 - 30} y={PORTE.haut - 30} width={PORTE.x2 - PORTE.x1 + 60} height={30} fill="#C8AA78" />
        {/* panneau CANTINE */}
        <rect x={(PORTE.x1 + PORTE.x2) / 2 - 140} y={PORTE.haut - 128} width={280} height={78} rx={12} fill="#EDE6D6" stroke="#22222A" strokeWidth={5} />
        <text x={(PORTE.x1 + PORTE.x2) / 2} y={PORTE.haut - 70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#C8413B" letterSpacing={3}>CANTINE</text>
      </g>
    </g>
  );
};

// Le héros coincé dans la porte (ouverture et midi : même cadre).
const COINCE: Omit<Place, "pose"> = { x: 765, y: SOLC, scale: 0.62, facing: -1 };

const Coince: React.FC<{
  f: number; o: number; chocs: number[]; expr: Expression; cote?: number; queue?: Expression; extras?: React.ReactNode;
}> = ({ f, o, chocs, expr, cote = 0, queue, extras }) => {
  const passe = chocs.filter((t) => f >= t);
  const dernier = passe.length ? passe[passe.length - 1] : -100;
  const keys: [number, Pose][] = [[0, P.pousse]];
  chocs.forEach((t) => {
    keys.push([t - 6, withLean(P.pousse, 6)]);
    keys.push([t, P.recule]);
    keys.push([t + 9, P.pousse]);
  });
  const pose = withLean(poseAt(f, FPS, keys, 220), Math.sin(f * 1.3) * 1.2);
  const place: Place = { ...COINCE, pose };
  const cm = nezA(o + f);
  const tip = bout(place, cm);
  const base = pointTete(place, R * 0.95, NY);
  const choc = f - dernier < 8 ? 16 : 0;
  const nezY = pointTete(place, R * 1.6, NY).y;
  return (
    <Svg>
      <Couloir f={f} choc={choc} />
      {queue && (
        <g>
          <Perso p={{ x: 1010, y: SOLC, scale: 0.62, facing: -1, pose: withLean(P.impatient, breathe(f)) }} look={LEO} expr={queue} blink={blinkAt(f, 2)} />
        </g>
      )}
      <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={expr} nez={cm} />
      {chocs.map((t) => <Impact key={t} f={f - t} x={PORTE.x1 - 15} y={nezY} s={0.8} />)}
      <Cote a={tip} b={base} k={cote} text={fmtNez(nezCm(o + f))} />
      {extras}
    </Svg>
  );
};

// ——— s01 — ouverture : midi, coincé dans la porte ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const chocs = [2, mot(p, "s01", 5), mot(p, "s01b", 6) + 3];
  const expr = exprAt(f, [[0, "panique"], [chocs[2], "douleur"], [chocs[2] + 12, "panique"]]);
  const zoom = interpolate(f, [0, 26], [1.45, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) + lin(f, 26, d, 0, 0.05);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={zoom} to={zoom} origin="62% 62%" shake={f >= chocs[2] && f < chocs[2] + 8 ? 18 : 0}>
        <Coince f={f} o={o} chocs={chocs} expr={expr} cote={ressort(f - 22, 160, 14)} queue={IMPATIENT} />
      </Camera>
      <Flash f={f - chocs[2]} dur={3} />
    </AbsoluteFill>
  );
};

// ——— s02 — la règle : un mensonge = un centimètre ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tampon = mot(p, "s02", 9);
  const facile = mot(p, "s02b", 3);
  const pousse = T.pousse0 - o;
  const unCm = mot(p, "s02c", 0);
  const S = 2.1;
  const pose = poseAt(f, FPS, [[0, P.debout], [facile, P.menton], [pousse, withLean(P.recule, 4)]]);
  const place: Place = { x: 390, y: 960 + 516 * S, scale: S, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const cm = nezA(o + f);
  const expr = exprAt(f, [[0, E.neutre], [mot(p, "s02", 3), E.concentre], [facile, E.fier], [pousse, E.ebahi], [unCm + 4, LOUCHE]]);
  const base = pointTete({ ...place, pose: P.debout }, R * 0.97, NY);
  const k = ressort(f - mot(p, "s02", 5), 120, 16);
  const pas = 9 * S;
  const zoom = lin(f, pousse - 4, pousse + 14, 1, 1.2);
  const tip = bout(place, cm);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={zoom} to={zoom} origin={`${(base.x / W) * 100}% ${(base.y / H) * 100}%`}>
        <Svg>
          {/* règle graduée */}
          <g transform={`translate(${base.x - 10} ${base.y + 70}) scale(${k} 1)`} opacity={Math.min(1, k * 2)}>
            <rect x={0} y={0} width={760} height={92} rx={8} fill={JAUNE} stroke="#15131A" strokeWidth={6} />
            {Array.from({ length: 37 }, (_, i) => {
              const x = 10 + nezL(i) * S;
              const grand = i % 5 === 0;
              return (
                <g key={i}>
                  <line x1={x} y1={0} x2={x} y2={grand ? 40 : 22} stroke="#15131A" strokeWidth={grand ? 5 : 3} />
                  {grand && i > 0 && <text x={x} y={78} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#15131A">{i}</text>}
                </g>
              );
            })}
            <text x={20} y={78} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#15131A">CM</text>
          </g>
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={parle(f, facile, facile + 26, expr)} blink={blinkAt(f, 1)} nez={cm} />
          <Pop f={f - pousse} x={tip.x + 30} y={tip.y - 50} text="+1 CM" size={70} />
        </Svg>
      </Camera>
      <Tampon f={f - tampon} text="1 MENSONGE = +1 CM" color={ROUGE} x={540} y={600} angle={-5} size={74} />
      {f >= facile && f < pousse + 4 && <Parole f={f - facile} x={610} y={820} text="JE NE MENS JAMAIS !" size={54} />}
    </AbsoluteFill>
  );
};

// ——— Cartes mètre ruban ———

const Ruban: React.FC<{ f: number; y: number }> = ({ f, y }) => {
  const k = lin(f, 3, 18, 0, 1);
  const kk = 1 - Math.pow(1 - k, 3);
  const x0 = 300;
  const fin = x0 + kk * 820;
  return (
    <g>
      {/* ruban */}
      <g>
        <rect x={x0} y={y} width={Math.max(0, fin - x0)} height={96} fill={JAUNE} stroke="#15131A" strokeWidth={6} />
        {Array.from({ length: 82 }, (_, i) => {
          const x = x0 + 10 + i * 10;
          if (x > fin - 6) return null;
          const g = i % 10 === 0;
          const mi = i % 5 === 0;
          return (
            <g key={i}>
              <line x1={x} y1={y + 3} x2={x} y2={y + (g ? 44 : mi ? 30 : 18)} stroke="#15131A" strokeWidth={g ? 4 : 2.5} />
              {g && i > 0 && <text x={x + 4} y={y + 82} fontFamily={FONT} fontWeight={900} fontSize={28} fill={i === 80 ? ROUGE : "#15131A"}>{i}</text>}
            </g>
          );
        })}
        <rect x={fin - 4} y={y - 14} width={22} height={124} rx={4} fill="#B8BCC6" stroke="#15131A" strokeWidth={5} />
      </g>
      {/* boîtier */}
      <g transform={`translate(170 ${y + 48}) rotate(${(1 - kk) * -40})`}>
        <rect x={-150} y={-150} width={300} height={300} rx={60} fill="#E2452F" stroke="#15131A" strokeWidth={8} />
        <circle r={92} fill="#15131A" />
        <circle r={70} fill="#2A2A33" />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={JAUNE}>CM</text>
        <rect x={-40} y={-176} width={80} height={36} rx={10} fill="#15131A" />
      </g>
    </g>
  );
};

export const CarteRuban: React.FC<PlanProps & { id: string; n: number; phrase: string; heure: string }> = (p) => {
  const { f, d, id, n, phrase, heure } = p;
  const titre = ressort(f - 1, 220, 13);
  const cite = mot(p, id, 3);
  const kb = ressort(f - cite, 260, 12);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(245,197,48,0.16) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <div style={{ position: "absolute", top: 470, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 112, color: "#F2ECDF",
          transform: `translateY(${(1 - titre) * -260}px)`, opacity: Math.min(1, titre * 2), letterSpacing: 2, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
          MENSONGE <span style={{ color: JAUNE }}>N°{n}</span>
        </div>
        <Svg>
          <Pastille x={540} y={680} text={heure} color={C.cyan} k={ressort(f - 8, 240, 14)} fs={46} />
          <Ruban f={f} y={1080} />
        </Svg>
        {kb > 0.01 && (
          <div style={{ position: "absolute", left: W / 2, top: 860, transform: `translate(-50%, -50%) scale(${kb}) rotate(-3deg)`,
            background: "#F2ECDF", color: "#15131A", fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: "26px 48px", borderRadius: 40,
            whiteSpace: "nowrap", boxShadow: "0 14px 40px rgba(0,0,0,0.5)" }}>
            « {phrase} »
            <div style={{ position: "absolute", left: 120, bottom: -34, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent",
              borderTop: "40px solid #F2ECDF" }} />
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Écran de téléphone (conversation) ———

type Msg = { t: number; text: string; moi?: boolean };
const Ecran: React.FC<{ f: number; x: number; y: number; w: number; h: number; nom: string; msgs: Msg[]; badges?: boolean }> = ({ f, x, y, w, h, nom, msgs, badges }) => {
  const vis = msgs.filter((m) => f >= m.t);
  const fs = 31;
  let cy = y + 210;
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={64} fill="#15131A" stroke="#4A4A55" strokeWidth={6} />
      <rect x={x} y={y} width={w} height={h} rx={52} fill="#EDEFF4" />
      <rect x={x} y={y} width={w} height={150} rx={52} fill="#DDE2EC" />
      <rect x={x} y={y + 100} width={w} height={50} fill="#DDE2EC" />
      <circle cx={x + 80} cy={y + 88} r={40} fill="#C8413B" />
      <path d={`M ${x + 48} ${y + 82} Q ${x + 80} ${y + 46} ${x + 112} ${y + 78} Z`} fill="#EDE6D6" />
      <text x={x + 140} y={y + 104} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#15131A">{nom}</text>
      {vis.map((m, i) => {
        const k = ressort(f - m.t, 300, 13);
        const tw = Math.min(w - 50, m.text.length * fs * 0.6 + 44);
        const bx = m.moi ? x + w - 30 - tw : x + 30;
        const top = cy;
        cy += m.moi && badges ? 150 : 104;
        return (
          <g key={i} transform={`translate(${bx + tw / 2} ${top + 40}) scale(${k}) translate(${-(bx + tw / 2)} ${-(top + 40)})`}>
            <rect x={bx} y={top} width={tw} height={80} rx={34} fill={m.moi ? "#2F7BF0" : "#FFFFFF"} stroke={m.moi ? "none" : "#C9CFDA"} strokeWidth={3} />
            <text x={bx + tw / 2} y={top + 54} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill={m.moi ? "#FFFFFF" : "#15131A"}>{m.text}</text>
            {badges && m.moi && (
              <g transform={`translate(${bx + tw} ${top + 92})`}>
                <rect x={-120} y={0} width={112} height={46} rx={23} fill={ROUGE} />
                <text x={-64} y={33} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#FFF">+1 CM</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// Petit téléphone tenu en main.
const Tel: React.FC<{ s?: number; lueur?: number }> = ({ s = 1, lueur = 0.25 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={74} ry={64} fill="#7FB8E8" opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#9FD0F5" opacity={0.95} />
  </g>
);

// ——— s03 — sous la douche : « Je suis en bas » ———

export const Douche: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const enBas = T.enBas - o;
  const leo = mot(p, "s03", 6);
  const vingt = mot(p, "s03", 11);
  const arrive = mot(p, "s03b", 0);
  const trois = mot(p, "s03b", 4);
  const place: Place = { x: 300, y: 1560, scale: 1.0, facing: 1, pose: withLean(P.tel, breathe(f, 0.8)) };
  const cm = nezA(o + f);
  const expr = exprAt(f, [[0, E.sournois], [leo, E.gene], [arrive, E.sournois], [trois, LOUCHE]]);
  const tip = bout(place, cm);
  return (
    <AbsoluteFill>
      <SalleDeBain />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="30% 55%">
        <Svg>
          {/* douche */}
          <rect x={120} y={1500} width={420} height={40} rx={10} fill="#C9D3D6" opacity={0.7} />
          <path d="M 200 470 L 200 540 Q 200 560 230 560 L 330 560" stroke="#B8C2C8" strokeWidth={16} fill="none" strokeLinecap="round" />
          <ellipse cx={340} cy={575} rx={70} ry={22} fill="#B8C2C8" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 270 + (i % 7) * 22 + (i > 6 ? 11 : 0);
            const off = ((f * 38 + i * 97) % 300);
            return <line key={i} x1={x - (x - 340) * 0.0} y1={600 + off} x2={x + (x - 340) * 0.5} y2={760 + off} stroke="#BFE6F5" strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
          })}
          <rect x={120} y={600} width={460} height={920} fill="#BFE6F5" opacity={0.06} />
          <Perso p={place} look={{ outfit: "aucun", rims: RIM_TOI }} expr={parle(f, arrive, arrive + 24, expr)} blink={blinkAt(f, 3)} nez={cm}
            held={<Tel s={1.2} />} tete={<Gouttes f={f} />} />
          <Pop f={f - enBas} x={tip.x + 20} y={tip.y - 50} text="+1 CM" size={58} />
          <Pop f={f - (T.arrive - o)} x={tip.x + 20} y={tip.y - 50} text="+1 CM" size={58} />
          <Ecran f={f} x={570} y={490} w={390} h={740} nom="LÉO" badges
            msgs={[
              { t: -40, text: "T'ES OÙ ???" },
              { t: enBas - 2, text: "JE SUIS EN BAS", moi: true },
              { t: vingt, text: "ÇA FAIT 20 MIN" },
              { t: T.arrive - o - 2, text: "J'ARRIVE 2 MIN !", moi: true },
            ]} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s04 — au bureau : « ça va » ×23 ———

const BULLES_CAVA = [
  [220, 560], [850, 600], [360, 700], [740, 760], [230, 900], [860, 940], [540, 600], [640, 920], [280, 1040], [820, 1080],
];

export const BureauCava: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const cava = T.cava.map((t) => t - o);
  const [r0, r1] = T.cavaRafale.map((t) => t - o);
  const dormi = mot(p, "s04", 10);
  const cotes: (1 | -1)[] = [1, -1, 1, -1];
  let facing: 1 | -1 = 1;
  cava.forEach((t, i) => { if (f >= t - 10) facing = cotes[i]; });
  if (f >= r0 && f < r1) facing = Math.floor((f - r0) / 4) % 2 === 0 ? 1 : -1;
  if (f >= r1) facing = 1;
  const place: Place = { x: 540, y: 1560, scale: 0.78, facing, pose: withLean(P.tasse, breathe(f)) };
  const cm = nezA(o + f);
  const expr = f >= r1 ? E.panique : exprAt(f, [[0, FATIGUE], [cava[0] - 6, FORCE], [dormi, FATIGUE], [r0, FORCE]]);
  const tip = bout(place, cm);
  const n = Math.max(0, nezCm(o + f) - 3);
  const tasse = (
    <g>
      <rect x={-22} y={-40} width={44} height={50} rx={8} fill="#EDE6D6" />
      <path d="M 22 -30 q 18 4 0 26" stroke="#EDE6D6" strokeWidth={7} fill="none" />
    </g>
  );
  return (
    <AbsoluteFill>
      <Bureau />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%">
        <Svg>
          <Perso p={{ x: 150, y: 1560, scale: 0.7, facing: 1, pose: withLean(P.parle, breathe(f, 1)) }} look={COLLEGUE2}
            expr={parle(f, cava[1] - 16, cava[1] - 4, E.joie)} blink={blinkAt(f, 4)} />
          <Perso p={{ x: 940, y: 1560, scale: 0.7, facing: -1, pose: withLean(P.parle, breathe(f + 9, 1)) }} look={COLLEGUE3}
            expr={parle(f, cava[0] - 16, cava[0] - 4, E.joie)} blink={blinkAt(f, 5)} />
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={expr} blink={blinkAt(f, 1)} nez={cm} held={tasse} />
          {cava.map((t, i) => <Pop key={i} f={f - t} x={tip.x} y={tip.y - 40} text="+1" size={54} />)}
          <Compte f={f - cava[0]} x={540} y={760} n={n} size={f >= r0 ? 120 : 92} />
          <Pastille x={540} y={560} text="3 H DE SOMMEIL" color={C.cyan} k={ressort(f - dormi, 240, 14) * (f < r0 ? 1 : lin(f, r0, r0 + 6, 1, 0))} fs={46} />
        </Svg>
        {cava.map((t, i) => {
          const qui = cotes[i] === 1 ? 940 : 150;
          return (
            <React.Fragment key={i}>
              {f >= t - 18 && f < t + 6 && <Parole f={f - (t - 18)} x={qui} y={940} text="ÇA VA ?" size={50} />}
              {f >= t - 4 && f < t + 16 && <Parole f={f - (t - 4)} x={540} y={850} text="ÇA VA !" size={56} color="#15131A" />}
            </React.Fragment>
          );
        })}
        {f >= r0 &&
          BULLES_CAVA.map(([x, y], i) => {
            const t0 = r0 + i * 3;
            return f >= t0 ? <Parole key={i} f={f - t0} x={x} y={y} text="ÇA VA ?" size={40} /> : null;
          })}
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s04c — la photo du bébé ———

const Bebe: React.FC = () => (
  <g>
    <rect x={-120} y={-150} width={240} height={300} fill="#9FC3E8" />
    <path d="M -78 20 Q -96 -70 -30 -98 Q 30 -118 72 -70 Q 102 -20 82 40 Q 60 104 -6 106 Q -70 100 -78 20 Z" fill="#E8C49A" />
    <path d="M -10 -100 q 18 -30 34 -6 q -14 -8 -20 8" stroke="#8A5A30" strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={-26} cy={-18} r={7} fill="#2A2026" />
    <circle cx={30} cy={-24} r={7} fill="#2A2026" />
    <circle cx={4} cy={36} r={20} fill="#F28FB0" />
    <circle cx={4} cy={36} r={9} fill="#D96A90" />
    <circle cx={-48} cy={-50} r={5} fill="#C9A47A" />
    <circle cx={56} cy={10} r={6} fill="#C9A47A" />
    <circle cx={-40} cy={64} r={4} fill="#C9A47A" />
  </g>
);

export const BebePhoto: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const photo = mot(p, "s04c", 3);
  const mignon = mot(p, "s04c", 9);
  const pousse = T.mignon - o;
  const place: Place = { x: 900, y: 1690, scale: 1.0, facing: -1, pose: withLean(P.debout, breathe(f)) };
  const cm = nezA(o + f);
  const tip = bout(place, cm);
  const bordTel = 600;
  const pousseTel = Math.max(0, tip.x < bordTel ? bordTel - tip.x : 0);
  const kTel = ressort(f - photo + 8, 200, 13);
  const expr = exprAt(f, [[0, E.inquiet], [photo, E.choc], [mignon - 4, FORCE], [pousse + 6, GENE_NEZ]]);
  return (
    <AbsoluteFill>
      <Bureau blur={20} />
      <Assombrir a={0.15} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 55%">
        <Svg>
          <Perso p={{ x: 170, y: 1690, scale: 1.0, facing: 1, pose: withLean(P.montre, breathe(f, 1)) }} look={COLLEGUE}
            expr={pousse > 0 && f >= pousse + 4 ? E.choc : E.fier} blink={blinkAt(f, 6)} />
          <g transform={`translate(${-pousseTel} 0) rotate(${-pousseTel * 0.15} 450 980)`} opacity={Math.min(1, kTel * 2)}>
            <g transform={`translate(450 980) scale(${0.6 + 0.4 * kTel}) translate(-450 -980)`}>
              <rect x={300} y={700} width={300} height={560} rx={44} fill="#15131A" stroke="#4A4A55" strokeWidth={6} />
              <g transform="translate(450 960)"><Bebe /></g>
              <rect x={330} y={1130} width={240} height={70} rx={20} fill="#FFFFFF" />
              <text x={450} y={1178} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#E2457A">MON BÉBÉ ♥</text>
            </g>
          </g>
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={parle(f, mignon, mignon + 14, expr)} blink={blinkAt(f, 2)} nez={cm} />
          <Pop f={f - pousse} x={tip.x + 10} y={tip.y - 60} text="+1 CM" size={64} />
        </Svg>
        {f >= mignon && <Parole f={f - mignon} x={790} y={800} text="TROP MIGNON !" size={56} />}
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s05 — le mail du chef ———

const Enveloppe: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-110} y={-72} width={220} height={144} rx={14} fill="#F2ECDF" stroke="#15131A" strokeWidth={6} />
      <path d="M -110 -66 L 0 14 L 110 -66" stroke="#15131A" strokeWidth={6} fill="none" />
      <g transform="translate(96 -70) rotate(10)">
        <rect x={-74} y={-34} width={148} height={68} rx={14} fill={VERT} stroke="#15131A" strokeWidth={5} />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#0D2A16">LU ×3</text>
      </g>
    </g>
  );
};

export const Mail: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const question = p.s.s05;
  const trois = mot(p, "s05b", 3);
  const non = mot(p, "s05b", 5);
  const pousse = T.pasVu - o;
  const place: Place = { x: 830, y: 1600, scale: 0.88, facing: -1, pose: withLean(P.debout, breathe(f)) };
  const cm = nezA(o + f);
  const tip = bout(place, cm);
  const expr = exprAt(f, [[0, E.inquiet], [trois - 6, E.gene], [non, E.sournois], [pousse + 4, LOUCHE]]);
  const tChef = teteW({ ...place, x: 250, facing: 1 });
  return (
    <AbsoluteFill>
      <Bureau />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%">
        <Svg>
          <Perso p={{ x: 250, y: 1600, scale: 0.88, facing: 1, pose: withLean(P.parle, breathe(f, 1)) }} look={CHEF}
            expr={parle(f, question, question + 30, f >= pousse + 4 ? E.choc : E.concentre)} blink={blinkAt(f, 7)} />
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={parle(f, non, non + 20, expr)} blink={blinkAt(f, 1)} nez={cm} />
          <Enveloppe k={ressort(f - trois + 4, 260, 12) * lin(f, non + 10, non + 18, 1, 0)} x={830} y={760} />
          <Pop f={f - pousse} x={tip.x} y={tip.y - 56} text="+1 CM" size={62} />
        </Svg>
        {f < trois - 4 && <Parole f={f} x={tChef.x + 60} y={tChef.y - 120} text="TU AS LU MON MAIL ?" size={50} color="#15131A" />}
        {f >= non && <Parole f={f - non} x={760} y={tChef.y - 120} text="NON, J'AI PAS VU." size={54} />}
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s05c — la réunion : « Excellente idée, chef » ———

export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const [a, b] = T.reunion.map((t) => t - o);
  const cm = nezA(o + f);
  const place: Place = { x: 180, y: 1440, scale: 0.66, facing: 1, pose: withLean(f > a + (b - a) * 0.55 ? P.assisPanique : P.assisApplaudit, breathe(f)) };
  const tip = bout(place, cm);
  const touche = tip.x > 800;
  const expr = f > a + (b - a) * 0.55 ? E.panique : f >= a ? FORCE : E.neutre;
  const n = Math.max(0, Math.round(((nezCm(o + f) - 28) / 92) * 90));
  const chef: Place = { x: 900, y: 1440, scale: 0.66, facing: -1, pose: touche ? P.recule : withLean(P.pointe, breathe(f, 1)) };
  return (
    <AbsoluteFill>
      <Bureau blur={18} />
      <Assombrir a={0.25} />
      <Camera f={f} d={d} from={1.1} to={1.0} origin="40% 55%">
        <Svg>
          {/* tableau blanc */}
          <rect x={560} y={560} width={430} height={330} rx={10} fill="#EEF1F4" stroke="#8A8F9C" strokeWidth={10} />
          <text x={775} y={622} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#15131A">PLAN 2027</text>
          <text x={775} y={664} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#C8413B">+ DE RÉUNIONS</text>
          <path d="M 600 700 L 690 840 L 760 780 L 880 860 L 950 720" stroke="#2F7BF0" strokeWidth={8} fill="none" strokeLinejoin="round" />
          <Perso p={chef} look={CHEF} expr={touche ? E.choc : E.fier} blink={blinkAt(f, 3)} />
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={expr} blink={blinkAt(f, 1)} nez={cm} />
          {/* table */}
          <rect x={-20} y={1300} width={1120} height={36} rx={10} fill="#6A4A36" />
          <rect x={20} y={1336} width={1040} height={260} fill="#4A3426" />
          <rect x={330} y={1262} width={44} height={40} rx={6} fill="#EDE6D6" />
          <rect x={620} y={1262} width={44} height={40} rx={6} fill="#EDE6D6" />
          <rect x={460} y={1280} width={110} height={20} rx={4} fill="#DCE2E8" />
          <Compte f={f - a} x={330} y={700} n={n} size={100} />
        </Svg>
        {[0, 1, 2, 3].map((i) => {
          const t = a + i * Math.round((b - a) / 4);
          return f >= t && f < t + 22 ? <Parole key={i} f={f - t} x={300} y={950 - i * 30} text="EXCELLENTE IDÉE !" size={44} /> : null;
        })}
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s06 — midi : coincé (même cadre que l'ouverture) ———

export const Midi: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const chocs = [mot(p, "s06", 4) + 2, mot(p, "s06", 7) + 2];
  const verite = mot(p, "s06b", 7);
  const parVerite = mot(p, "s06b", 8);
  const expr = exprAt(f, [[0, "panique"], [chocs[1], "douleur"], [chocs[1] + 10, "panique"], [mot(p, "s06b", 0), E.inquiet], [verite, E.concentre], [parVerite, E.fier]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.08} to={1.0} origin="45% 62%" shake={chocs.some((t) => f >= t && f < t + 7) ? 14 : 0}>
        <Coince f={f} o={o} chocs={chocs} expr={expr} cote={ressort(f - 4, 160, 14) * lin(f, verite - 6, verite, 1, 0)} queue={exprAt(f, [[0, IMPATIENT], [mot(p, "s06", 4), E.rage]])} />
      </Camera>
      <Tampon f={f - verite} text="1 VÉRITÉ = −1 CM" color={VERT} x={540} y={620} angle={-5} size={76} />
    </AbsoluteFill>
  );
};

// ——— s07 — les vérités ———

const Verite: React.FC<PlanProps & { id: string; look: Look; phrase: string; t: number; reaction: Expression; poseR: Pose }> = (p) => {
  const { f, d, o, id, look, phrase, t, reaction, poseR } = p;
  const dit = mot(p, id, 2);
  const moins = t - o;
  const cm = nezA(o + f);
  const place: Place = { x: 920, y: 1600, scale: 0.68, facing: -1, pose: withLean(P.fier, breathe(f)) };
  const tip = bout(place, cm);
  const autre: Place = { x: 190, y: 1600, scale: 0.68, facing: 1, pose: f >= moins - 4 ? poseR : withLean(P.debout, breathe(f, 1)) };
  return (
    <AbsoluteFill>
      <Svg><Couloir f={f} flou={10} /></Svg>
      <Assombrir a={0.2} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%" shake={f >= moins && f < moins + 6 ? 10 : 0}>
        <Svg>
          <Perso p={autre} look={look} expr={f >= moins - 4 ? reaction : E.inquiet} blink={blinkAt(f, 8)} />
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={parle(f, dit, moins - 4, f >= dit ? E.fier : E.concentre)} blink={blinkAt(f, 1)} nez={cm} />
          <Pop f={f - moins} x={Math.max(120, tip.x + 20)} y={tip.y - 60} text="−1 CM" color={VERT} size={66} />
        </Svg>
        {f >= dit && <Parole f={f - dit} x={600} y={720} text={phrase} size={52} />}
      </Camera>
    </AbsoluteFill>
  );
};

export const V1: React.FC<PlanProps> = (p) => (
  <Verite {...p} id="s07" look={CHEF} phrase="VOTRE IDÉE EST NULLE." t={T.v1} reaction={E.rage} poseR={P.rage} />
);
export const V2: React.FC<PlanProps> = (p) => (
  <Verite {...p} id="s07b" look={COLLEGUE} phrase="TON BÉBÉ = UNE PATATE." t={T.v2} reaction={E.sanglots} poseR={P.pleure} />
);
export const V3: React.FC<PlanProps> = (p) => (
  <Verite {...p} id="s07c" look={LEO} phrase="TA CASQUETTE EST HORRIBLE." t={T.v3} reaction={E.ebahi} poseR={P.surpris} />
);

// ——— s07d — seul à la cantine ———

export const Seul: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const normal = T.retrecit[1] - o;
  const personne = mot(p, "s07d", 10);
  const cm = nezA(o + f);
  const place: Place = { x: 230, y: 1440, scale: 0.8, facing: 1, pose: withLean(f >= personne ? P.assisTriste : P.assis, breathe(f)) };
  const expr = exprAt(f, [[0, E.concentre], [normal - 4, E.joie], [personne, E.sanglots]]);
  const tray = (x: number) => (
    <g>
      <rect x={x - 70} y={1278} width={140} height={22} rx={6} fill="#8FA3B8" />
      <circle cx={x - 25} cy={1272} r={18} fill="#E8D9C0" />
      <rect x={x + 10} y={1258} width={40} height={20} rx={5} fill="#D49A2E" />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#3E4E48" }}>
      <AbsoluteFill style={{ filter: "blur(12px)" }}>
        <Svg>
          <rect width={W} height={H} fill="#4A5A54" />
          {[0, 1, 2].map((i) => <rect key={i} x={80 + i * 340} y={560} width={260} height={360} rx={10} fill="#BFD6DC" opacity={0.55} />)}
          <rect y={1180} width={W} height={400} fill="#3A4642" />
          <rect y={1560} width={W} height={360} fill="#2A2724" />
        </Svg>
      </AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="30% 60%">
        <Svg>
          {[640, 800, 960].map((x, i) => (
            <Perso key={x} p={{ x, y: 1440, scale: 0.6, facing: 1, pose: withLean(P.assisCroise, breathe(f + i * 7, 0.8)) }}
              look={[CHEF, COLLEGUE, LEO][i]} expr={f >= personne ? E.rage : E.neutre} blink={blinkAt(f, 9 + i)} />
          ))}
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={expr} blink={blinkAt(f, 1)} nez={cm} />
          <rect x={-20} y={1300} width={500} height={30} rx={8} fill="#9AA8A0" />
          <rect x={20} y={1330} width={420} height={250} fill="#6E7C74" />
          {tray(280)}
          <rect x={560} y={1300} width={540} height={30} rx={8} fill="#9AA8A0" />
          <rect x={580} y={1330} width={500} height={250} fill="#6E7C74" />
          {[640, 800, 960].map((x) => <g key={x}>{tray(x + 40)}</g>)}
          <Pastille x={540} y={560} text={f < normal ? "−1 CM ×117" : "0 CM"} color={VERT} k={ressort(f - 2, 240, 14)} fs={48} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s08 — le soir, ta mère : « Ça va. » ———

export const Maman: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const appel = mot(p, "s08", 2);
  const question = p.s.s08m;
  const reponse = p.s.s08b;
  const pousse = T.cavaFin - o;
  const pose = poseAt(f, FPS, [[0, P.assisTriste], [appel - 4, P.assisTel], [pousse, { ...P.assisTel, lean: -6, head: -4 }]]);
  const place: Place = { x: 470, y: 1500, scale: 1.05, facing: 1, pose: withLean(pose, breathe(f)) };
  const cm = nezA(o + f);
  const tip = bout(place, cm);
  const expr = exprAt(f, [[0, E.sanglots], [appel, E.inquiet], [question + 8, FORCE], [pousse, LOUCHE], [pousse + 12, GENE_NEZ]]);
  const t = teteW(place);
  const zoom = lin(f, pousse - 2, pousse + 10, 1, 1.28);
  const sonne = f >= appel - 6 && f < question;
  return (
    <AbsoluteFill>
      <Salon nuit />
      <Assombrir a={0.15} />
      <Camera f={f} d={d} from={zoom} to={zoom} origin={`${(t.x / W) * 100}% ${(t.y / H) * 100}%`}>
        <Svg>
          {/* canapé */}
          <rect x={120} y={1180} width={780} height={150} rx={40} fill="#5A4A6E" />
          <Perso p={place} look={{ outfit: "sweat", rims: RIM_TOI }} expr={parle(f, reponse, reponse + 12, expr)} blink={blinkAt(f, 2)} nez={cm}
            tete={f >= appel - 4 ? <g transform={`translate(${-R * 0.95} ${R * 0.05}) rotate(-8)`}><rect x={-20} y={-58} width={40} height={96} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} /><rect x={-14} y={-50} width={28} height={74} rx={4} fill="#9FD0F5" /></g> : undefined} />
          <rect x={90} y={1300} width={840} height={200} rx={36} fill="#4A3C5C" />
          <rect x={60} y={1170} width={110} height={300} rx={40} fill="#4A3C5C" />
          <rect x={860} y={1170} width={110} height={300} rx={40} fill="#4A3C5C" />
          <Pop f={f - pousse} x={tip.x + 30} y={tip.y - 50} text="+1 CM" size={64} />
        </Svg>
        {f >= question && f < reponse + 4 && <Parole f={f - question} x={t.x + 120} y={t.y - 150} text="ÇA VA, MON CHÉRI ?" size={50} color="#15607A" />}
        {f >= reponse && <Parole f={f - reponse} x={t.x + 40} y={t.y - 150} text="ÇA VA." size={60} />}
      </Camera>
      <Svg>
        <Pastille x={540} y={540} text="APPEL : MAMAN" color={C.cyan} k={ressort(f - appel + 6, 240, 14) * (sonne ? 1 + 0.05 * Math.sin(f) : 1) * lin(f, reponse, reponse + 8, 1, 0)} fs={46} />
      </Svg>
    </AbsoluteFill>
  );
};
