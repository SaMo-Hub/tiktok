import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { Metro } from "../../decor/Metro";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Confettis, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Svg } from "../../ui/Outils";
import { T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);

const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const VERT = C.plus;
const ROSE = "#FF9CC2";
const R = BONES.headR;
const SOL = 1560;
const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118; // chute hanche → pied en position assise

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Accessoires de tête (repère de la tête, visage vers +x) ———

const Moustache: React.FC = () => (
  <path d={`M ${R * 0.02} ${R * 0.3} Q ${R * 0.2} ${R * 0.18} ${R * 0.38} ${R * 0.3} Q ${R * 0.46} ${R * 0.4} ${R * 0.5} ${R * 0.34} Q ${R * 0.44} ${R * 0.48} ${R * 0.2} ${R * 0.36} Q ${-R * 0.04} ${R * 0.48} ${-R * 0.1} ${R * 0.34} Q ${-R * 0.06} ${R * 0.4} ${R * 0.02} ${R * 0.3} Z`} fill="#6A6F80" />
);

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const MAMIE: Look = { outfit: "pull", rims: RIM_FROID, cheveux: { couleur: "#C9CCD6", style: "chignon" } };
const TONTON: Look = { outfit: "chemise", rims: RIM_FROID, tete: <Moustache /> };
const TATA: Look = { outfit: "sweatVert", rims: RIM_FROID, cheveux: { couleur: "#6A3E22", style: "carre" } };
const RECRUTEUR: Look = { outfit: "costume", rims: RIM_FROID, tete: <Lunettes /> };
const CRUSH: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#B8692E", style: "carre" } };
const TYPE: Look = { outfit: "costume", rims: RIM_FROID };

const P = {
  debout: POSES.debout,
  assis: POSES.assis,
  assisPouce: { ...POSES.assis, head: -4, armFront: [80, 70] },
  assisLeve: { ...POSES.assis, lean: -6, head: -16 },
  assisTete: { ...POSES.assis, lean: -4, head: -8, armBack: [-165, 25], armFront: [165, -25] },
  assisGeste: { ...POSES.assis, head: 2, armFront: [62, 50] },
  assisPleure: { ...POSES.assis, lean: 12, head: 14, armBack: [40, 110], armFront: [44, 112] },
  assisJoie: { ...POSES.assis, lean: -8, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  assisMain: { ...POSES.assis, lean: 4, head: 0, armFront: [84, 6] },
  croise: { ...POSES.debout, lean: -2, head: 4, armBack: [36, 104], armFront: [44, 100] },
  tete: { ...POSES.debout, lean: -2, head: -4, armBack: [-170, 20], armFront: [170, -20] },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  leve: { ...POSES.debout, lean: -4, head: -16 },
  louche: { ...POSES.debout, lean: 6, head: 6, armBack: [-14, 8], armFront: [62, 40] },
  tend: { ...POSES.debout, lean: 10, head: 4, armBack: [-14, 8], armFront: [86, 6] },
  porte: { ...POSES.debout, lean: 0, head: 0, armBack: [-14, 8], armFront: [50, 70] },
  sautille: { ...POSES.debout, lean: -8, head: -6, armBack: [-120, 30], armFront: [120, -20], legFront: [50, 70] },
  ecrase: { ...POSES.debout, lean: 4, head: 2, legFront: [30, -16] },
  parle: { ...POSES.debout, head: 2, armFront: [56, 50] },
  gene: { ...POSES.debout, lean: 2, head: 6, armBack: [-10, 8], armFront: [60, 130] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const LEVE: Expression = { eyes: "rond", browY: -0.1, browTilt: -10, mouth: "o", look: { x: 0.2, y: -1 } };
const FORCE: Expression = { eyes: "arc", browY: -0.04, browTilt: -10, mouth: "dents", fx: { sueur: true } };
const ROUGIT: Expression = { eyes: "arc", browY: -0.08, browTilt: -8, mouth: "sourire", fx: { joues: true } };
const LIT: Expression = { eyes: "rond", browY: -0.06, browTilt: 4, mouth: "trait", look: { x: -0.3, y: -1 } };
const ENVIE: Expression = { eyes: "rond", browY: -0.08, browTilt: -6, mouth: "sourire", look: { x: 0.6, y: 0.3 } };

// Bouche qui parle (ovale une frame sur deux paires) entre a et b.
const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "sourire" ? "cri" : "ovale" } : e;

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const teteDe = (p: Place) => jointWorld(p, "head");
const sommet = (p: Place, marge = 10) => {
  const h = teteDe(p);
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};
const assis = (x: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: SIEGE + H0 * scale, scale, facing, pose });

// ——— Le sous-titre de pensée : bandeau façon sous-titres télé, badge CC, mots qui s'affichent un à un ———

const Pensee: React.FC<{
  f: number; x: number; y: number; text: string; tete?: { x: number; y: number }; fs?: number; color?: string; fin?: number; pas?: number;
}> = ({ f, x, y, text, tete, fs = 62, color = "#F4F4F8", fin, pas = 3 }) => {
  if (f < 0) return null;
  const k = ressort(f, 280, 15);
  const sortie = fin !== undefined ? lin(f, fin, fin + 6, 1, 0) : 1;
  if (sortie <= 0.01) return null;
  const lignes = text.split("\n");
  const longueur = Math.max(...lignes.map((l) => l.length));
  const w = longueur * fs * 0.6 + 80;
  const lh = fs * 1.14;
  const h = lignes.length * lh + 40;
  const cx = Math.min(1030 - w / 2, Math.max(60 + w / 2, x));
  const visibles = Math.floor(f / pas) + 1;
  let compte = 0;
  return (
    <g opacity={Math.min(1, k * 1.6) * sortie}>
      {tete &&
        [0.25, 0.5, 0.75].map((t, i) => (
          <circle key={i} cx={tete.x + (cx - tete.x) * t * 0.6} cy={tete.y + (y + h / 2 - tete.y) * t} r={(8 + i * 5) * k} fill="#F4F4F8" opacity={0.85} />
        ))}
      <g transform={`translate(${cx} ${y}) scale(${0.6 + 0.4 * k})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="rgba(8,8,14,0.88)" stroke="#F4F4F8" strokeOpacity={0.3} strokeWidth={4}
          style={{ filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.55))" }} />
        <g transform={`translate(${-w / 2 + 18} ${-h / 2 - 20})`}>
          <rect x={0} y={0} width={70} height={42} rx={9} fill="#F4F4F8" />
          <text x={35} y={31} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={29} fill="#0D0D12">CC</text>
        </g>
        {lignes.map((l, li) => (
          <text key={li} x={0} y={-h / 2 + 20 + lh * li + fs * 0.92} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={1}>
            {l.split(" ").map((mot, mi) => {
              compte++;
              return (
                <tspan key={mi} fillOpacity={compte <= visibles ? 1 : 0}>
                  {mi > 0 ? " " : ""}
                  {mot}
                </tspan>
              );
            })}
          </text>
        ))}
      </g>
    </g>
  );
};

// Pensées successives au-dessus d'une même tête : [début, texte, couleur?].
const Pensees: React.FC<{ f: number; liste: [number, string, string?][]; x: number; y: number; tete?: { x: number; y: number }; fs?: number; fin?: number }> = ({
  f, liste, x, y, tete, fs, fin,
}) => {
  const actifs = liste.filter(([t]) => f >= t);
  if (!actifs.length) return null;
  const [t, text, color] = actifs[actifs.length - 1];
  return <Pensee f={f - t} x={x} y={y} text={text} tete={tete} fs={fs} color={color} fin={fin !== undefined ? fin - t : undefined} />;
};

// ——— Mobilier et objets ———

const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = SOL, facing = 1, c = "#5E3E30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={c} />
    </g>
  );
};

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string; nappe?: string }> = ({ x0, x1, top, floor = SOL, c = "#8E6A4E", nappe }) => (
  <g>
    <rect x={x0 + 30} y={top + 20} width={24} height={floor - top - 20} fill="#4A3426" />
    <rect x={x1 - 54} y={top + 20} width={24} height={floor - top - 20} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    {nappe && <path d={`M ${x0 - 6} ${top - 2} L ${x1 + 6} ${top - 2} L ${x1 + 6} ${top + 110} Q ${(x0 + x1) / 2} ${top + 128} ${x0 - 6} ${top + 110} Z`} fill={nappe} />}
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Assiette (x, y = dessus de la table) ; puree = taille du tas (0 à 1).
const Assiette: React.FC<{ x: number; y: number; puree?: number; beurk?: number; f?: number }> = ({ x, y, puree = 1, beurk = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-4} rx={96} ry={18} fill="#D9D2C4" />
    <ellipse cx={0} cy={-8} rx={70} ry={11} fill="#EDE6D6" />
    {puree > 0.01 && (
      <g transform={`translate(0 -10) scale(${puree})`}>
        <path d="M -62 0 Q -56 -44 -20 -50 Q -8 -74 14 -58 Q 50 -56 60 0 Z" fill="#E6D49A" />
        <path d="M -30 -30 Q -10 -40 10 -32 M 0 -50 Q 14 -46 22 -40" stroke="#C9B67A" strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={-8} y={-70} width={22} height={16} rx={3} fill="#F7E27A" transform="rotate(-12)" />
      </g>
    )}
    {beurk > 0.01 &&
      [-30, 0, 30].map((dx, i) => (
        <path key={i} d={`M ${dx} -70 q 14 -18 0 -36 q -14 -18 0 -36`} stroke="#9ACB5A" strokeWidth={7} fill="none" strokeLinecap="round"
          opacity={beurk * (0.5 + 0.5 * Math.sin(f / 5 + i))} transform={`translate(0 ${-((f * 1.5 + i * 12) % 30)})`} />
      ))}
  </g>
);

// Louche (repère de la main), avec ou sans purée.
const Louche: React.FC<{ pleine?: boolean }> = ({ pleine = true }) => (
  <g transform="rotate(-20)">
    <rect x={-6} y={-6} width={12} height={110} rx={6} fill="#B9BFCC" />
    <path d="M -46 100 A 46 40 0 0 0 46 100 Z" fill="#9AA0B0" />
    {pleine && <ellipse cx={0} cy={100} rx={42} ry={12} fill="#E6D49A" />}
  </g>
);

const Gateau: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-2} rx={110} ry={16} fill="#D9D2C4" />
    <rect x={-84} y={-104} width={168} height={98} rx={14} fill="#6B3A22" />
    <rect x={-84} y={-62} width={168} height={12} fill="#F2C9D6" />
    <path d="M -88 -100 Q -60 -80 -40 -100 Q -20 -80 0 -100 Q 20 -80 40 -100 Q 60 -80 88 -100 L 88 -112 L -88 -112 Z" fill="#F2C9D6" />
    <circle cx={0} cy={-128} r={16} fill="#D8343A" />
    <path d="M 2 -142 Q 10 -160 22 -164" stroke="#3E9A5A" strokeWidth={5} fill="none" />
  </g>
);

const Fourchette: React.FC = () => (
  <g fill="#C9CEDC">
    <rect x={-5} y={-10} width={10} height={70} rx={4} />
    <rect x={-16} y={-50} width={32} height={14} rx={4} />
    {[-14, -5, 4, 13].map((x) => <rect key={x} x={x - 1} y={-80} width={5} height={34} rx={2} />)}
  </g>
);

const Stylo: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <rect x={-8} y={-50} width={16} height={100} rx={6} fill={c} />
    <rect x={-8} y={-50} width={16} height={26} rx={5} fill="#1E2230" />
    <path d="M -8 50 L 0 68 L 8 50 Z" fill="#EDE6D6" />
  </g>
);

const Coeur: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#E8434B", o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M 0 12 C -22 -4 -28 -18 -18 -27 C -9 -34 0 -28 0 -19 C 0 -28 9 -34 18 -27 C 28 -18 22 -4 0 12 Z" fill={c} />
);

// Cœurs qui montent depuis un point (à partir de f = 0).
const Coeurs: React.FC<{ f: number; x: number; y: number; n?: number; c?: string }> = ({ f, x, y, n = 6, c = ROSE }) => {
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = f - i * 7;
        if (t < 0 || t > 50) return null;
        const xx = x + (random(`cx${i}`) - 0.5) * 220 + Math.sin(t / 6 + i) * 18;
        const yy = y - t * 6;
        return <Coeur key={i} x={xx} y={yy} s={1.4 + random(`cs${i}`) * 0.8} c={c} o={interpolate(t, [0, 6, 38, 50], [0, 1, 1, 0])} />;
      })}
    </g>
  );
};

// Œil qui s'ouvre (« lisible par tous »).
const Oeil: React.FC<{ x: number; y: number; k: number; s?: number; look?: { x: number; y: number } }> = ({ x, y, k, s = 1, look = { x: 0, y: 0 } }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <path d="M -70 0 Q 0 -56 70 0 Q 0 56 -70 0 Z" fill="#F2ECDF" stroke="#0D0D12" strokeWidth={6} />
      <circle cx={look.x * 22} cy={look.y * 12} r={26} fill="#3A6FD8" />
      <circle cx={look.x * 22} cy={look.y * 12} r={13} fill="#0D0D12" />
      <circle cx={look.x * 22 - 8} cy={look.y * 12 - 8} r={5} fill="#FFFFFF" />
    </g>
  );
};

// Pouce levé (repère de la main).
const Pouce: React.FC = () => (
  <g>
    <circle cx={0} cy={0} r={20} fill={C.silhouette} />
    <rect x={-7} y={-46} width={15} height={40} rx={7} fill={C.silhouette} />
  </g>
);

// Grosse chaussure qui écrase un pied.
const Chaussure: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -90 0 L -90 -54 Q -90 -78 -60 -80 L 10 -80 Q 30 -60 70 -44 Q 100 -34 100 -10 L 100 0 Z" fill="#1A1A22" stroke="#4A5064" strokeWidth={4} />
    <rect x={-94} y={-10} width={198} height={14} rx={6} fill="#3A3A46" />
  </g>
);

const Etoile: React.FC<{ x: number; y: number; k: number; c?: string }> = ({ x, y, k, c = JAUNE }) => {
  if (k <= 0.01) return null;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 40 : 96;
    return `${Math.cos(a) * r} ${Math.sin(a) * r}`;
  }).join(" L ");
  return <path transform={`translate(${x} ${y}) scale(${k})`} d={`M ${pts} Z`} fill={c} stroke="#0D0D12" strokeWidth={5} opacity={Math.min(1, k * 1.5)} />;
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

// ——— Le repas (même cadre à l'ouverture et à la fin : la boucle) ———

const ASSIETTE = { x: 540, y: 1300 };
const PLACE_TOI = (pose: Pose, f: number) => assis(290, 1.05, 1, withLean(pose, breathe(f)));

const Repas: React.FC<{
  f: number; toi: Place; exprToi: Expression; hote: Look; poseHote: Pose; exprHote: Expression; puree: number; louchePleine: boolean;
  tonton?: { expr: Expression; pose: Pose }; decor: "salon" | "cuisine"; beurk?: number; held?: React.ReactNode; bougies?: boolean;
}> = ({ f, toi, exprToi, hote, poseHote, exprHote, puree, louchePleine, tonton, decor, beurk = 0, held, bougies }) => {
  const hotePlace: Place = { x: 945, y: SOL, scale: 1.0, facing: -1, pose: withLean(poseHote, breathe(f, 0.8)) };
  const tontonPlace: Place | null = tonton ? assis(615, 0.95, -1, tonton.pose) : null;
  return (
    <>
      {decor === "salon" ? <Salon nuit={false} blur={18} /> : <Cuisine blur={18} />}
      <Assombrir a={0.18} />
      <Svg>
        <Chaise x={toi.x - 10} seat={SIEGE + 8} facing={1} c="#3A2A30" />
        {tontonPlace && <Chaise x={tontonPlace.x + 10} seat={SIEGE + 8} facing={-1} c="#3A2A30" />}
        {tontonPlace && tonton && <Stickman {...tontonPlace} {...TONTON} expr={tonton.expr} blink={blinkAt(f, 3)} />}
        <Stickman {...hotePlace} {...hote} expr={exprHote} blink={blinkAt(f, 5)} held={<Louche pleine={louchePleine} />} />
        <Table x0={420} x1={1000} top={1300} nappe={decor === "cuisine" ? "#7A2A36" : "#E9E2D2"} />
        {bougies && [760, 820].map((x, i) => (
          <g key={x}>
            <rect x={x - 9} y={1200 - i * 20} width={18} height={100 + i * 20} rx={4} fill="#F2ECDF" />
            <ellipse cx={x} cy={1188 - i * 20 + Math.sin(f / 3 + i) * 2} rx={9} ry={16} fill="#FFC85A" />
            <circle cx={x} cy={1188 - i * 20} r={40} fill="#FFC85A" opacity={0.18} />
          </g>
        ))}
        <Assiette x={ASSIETTE.x} y={ASSIETTE.y} puree={puree} beurk={beurk} f={f} />
        <Stickman {...toi} {...TOI} expr={exprToi} blink={blinkAt(f)} held={held} />
      </Svg>
    </>
  );
};

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const del = T.delicieux - o;
  const imm = T.immonde - o;
  const toi = PLACE_TOI(poseAt(f, FPS, [[0, P.assisPouce], [imm + 26, P.assisLeve]], 170), f);
  const exprToi = exprAt(f, [[0, E.fier], [imm + 26, LEVE], [imm + 46, E.gene]]);
  const exprMamie = exprAt(f, [[0, E.joie], [imm + 6, E.choc], [imm + 40, { ...E.sanglots, fx: { larmes: "coule" } }]]);
  const exprTonton = exprAt(f, [[0, E.neutre], [imm + 10, LIT], [imm + 40, E.ebahi]]);
  const haut = sommet(toi);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 62%">
        <Repas f={f} toi={toi} exprToi={exprToi} hote={MAMIE} poseHote={P.louche} exprHote={exprMamie} puree={1} louchePleine={false}
          tonton={{ expr: exprTonton, pose: { ...P.assis, head: -10 } }} decor="salon" beurk={lin(f, imm, imm + 10)} held={f < imm + 26 ? <Pouce /> : undefined} />
        <Svg>
          <Pensee f={f - imm} x={haut.x + 40} y={haut.y - 150} text="C'EST IMMONDE." tete={haut} fs={68} />
          {f >= imm && <Onde f={f - imm} x={haut.x + 60} y={haut.y - 150} color="#F4F4F8" max={260} />}
        </Svg>
      </Camera>
      {del >= 0 && f < imm && <Svg><Onde f={f - del} x={420} y={1080} color={JAUNE} max={120} /></Svg>}
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const puree = T.puree - o;
  const imm = T.imm - o;
  const cuisine = T.cuisine - o;
  const toi = PLACE_TOI(poseAt(f, FPS, [[0, P.assisJoie], [cuisine + 10, P.assisPouce]], 170), f);
  const exprToi = exprAt(f, [[0, E.fier], [cuisine, ENVIE], [puree + 2, FORCE], [imm, E.panique]]);
  const exprCrush = exprAt(f, [[0, ROUGIT], [puree, E.joie]]);
  const kP = ressort(f - puree, 260, 9);
  const haut = sommet(toi);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1.0} origin="45% 62%">
        <Repas f={f} toi={toi} exprToi={exprToi} hote={CRUSH} poseHote={poseAt(f, FPS, [[0, P.porte], [puree - 8, P.louche]], 180)} exprHote={exprCrush}
          puree={kP} louchePleine={f < puree} decor="cuisine" beurk={lin(f, puree + 4, puree + 12)} held={f >= cuisine + 10 ? <Pouce /> : undefined} bougies />
        <Svg>
          <Coeurs f={f} x={880} y={1000} n={4} />
          <Pensee f={f - imm} x={haut.x + 40} y={haut.y - 150} text="C'EST IMM…" tete={haut} fs={68} pas={5} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02, s02b — la règle : tes pensées s'affichent en sous-titres ———

const ToucheCC: React.FC<{ x: number; y: number; on: number; appui: number }> = ({ x, y, on, appui }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - appui * 0.08})`}>
    <rect x={-120} y={-150} width={240} height={300} rx={60} fill="#22263A" stroke="#4A5064" strokeWidth={6} style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }} />
    <rect x={-80} y={-100} width={160} height={110} rx={22} fill={on > 0.5 ? "#F4F4F8" : "#3A4058"} />
    <text x={0} y={-24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={on > 0.5 ? "#0D0D12" : "#8A90A2"}>CC</text>
    <circle cx={0} cy={80} r={22} fill={on > 0.5 ? VERT : "#3A2A30"} />
    {on > 0.5 && <circle cx={0} cy={80} r={46} fill={VERT} opacity={0.3} />}
  </g>
);

const OEILS = [
  { x: 105, y: 870, s: 0.95 }, { x: 975, y: 860, s: 0.9 }, { x: 120, y: 1100, s: 0.85 },
  { x: 200, y: 1440, s: 0.8 }, { x: 900, y: 1450, s: 0.85 },
];

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const ohNon = T.ohNon - o;
  const encore = T.encore - o;
  const lisible = T.lisible - o;
  const st = p.m.s02?.[10] ?? 70;
  const homme: Place = { x: 540, y: 2060, scale: 2.0, pose: poseAt(f, FPS, [[0, P.debout], [lisible, P.tete]], 170) };
  const haut = sommet(homme);
  const expr = exprAt(f, [[0, E.inquiet], [ohNon, E.choc], [lisible, E.panique]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 40%">
        <Svg>
          <Stickman {...homme} {...TOI} expr={expr} blink={blinkAt(f)} />
          <Pensees f={f} x={540} y={haut.y - 130} tete={haut} fs={70}
            liste={[[ohNon, "OH NON."], [encore, "OH NON. OH NON."], [lisible, "TOUT LE MONDE VOIT ?!", JAUNE]]} />
          {OEILS.map((e, i) => <Oeil key={i} x={e.x} y={e.y} s={e.s} k={ressort(f - lisible - i * 4, 240, 11)} look={{ x: e.x < 540 ? 0.8 : -0.8, y: -0.4 }} />)}
        </Svg>
      </Camera>
      <Svg>
        <ToucheCC x={860} y={1180} on={f >= st ? 1 : 0} appui={f >= st - 4 && f < st + 4 ? 1 : 0} />
      </Svg>
      {f >= st && f < st + 5 && <Flash f={f - st} dur={5} color="rgba(255,255,255,0.35)" />}
      <Tampon f={f - st - 2} text="SOUS-TITRES : ON" color={JAUNE} x={430} y={1250} angle={-5} size={64} />
    </AbsoluteFill>
  );
};

// ——— s03, s03b — ne penser à rien : impossible ———

export const Rien: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const essai = p.m.s03?.[4] ?? 36;
  const faim = T.faim - o;
  const ex = T.ex - o;
  const stop = T.stop - o;
  const homme: Place = { x: 540, y: 1720, scale: 1.25, pose: poseAt(f, FPS, [[0, P.debout], [essai - 4, P.croise], [ex, P.gene], [stop - 2, P.tete]], 170) };
  const haut = sommet(homme);
  const expr = exprAt(f, [[0, E.neutre], [essai, { ...E.concentre, lid: 0.85 }], [faim, E.choc], [ex, E.gene], [stop, E.panique]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 50%" shake={f >= stop ? 5 : 0}>
        <Chambre blur={16} />
        <Assombrir a={0.25} />
        <Svg>
          <Stickman {...homme} {...TOI} expr={expr} blink={0} />
          <Pensees f={f} x={540} y={haut.y - 150} tete={haut} fs={70}
            liste={[[T.rien1 - o, "RIEN."], [T.rien2 - o, "RIEN… RIEN…"], [faim, "J'AI FAIM."], [ex, "MON EX ?!", ROSE], [stop, "ARRÊTE DE PENSER !!", ROUGE]]} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s04 — le métro : on t'écrase le pied, tes sous-titres sont censurés ———

export const MetroPlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const ecrase = T.ecrase - o;
  const pardon = T.pardon - o;
  const censure = T.censure - o;
  const censures = T.censures - o;
  const toiPose = poseAt(f, FPS, [[0, P.debout], [ecrase, P.sautille], [ecrase + 26, P.debout], [censure, P.croise]], 200);
  const toi: Place = { x: 330, y: SOL, scale: 1.15, facing: 1, pose: withLean(toiPose, breathe(f)) };
  const type: Place = { x: 720, y: SOL, scale: 1.3, facing: -1, pose: poseAt(f, FPS, [[0, P.debout], [ecrase - 8, P.ecrase], [ecrase + 22, P.debout]], 200) };
  const expr = exprAt(f, [[0, E.neutre], [ecrase, E.douleur], [pardon - 4, FORCE], [censure, E.rage]]);
  const exprType = exprAt(f, [[0, E.neutre], [censure + 8, LIT], [censures, E.panique]]);
  const pied = jointWorld({ ...toi, pose: P.debout }, "footFront");
  const yC = interpolate(f, [ecrase - 6, ecrase, ecrase + 18, ecrase + 26], [pied.y - 160, pied.y + 6, pied.y + 6, pied.y - 160], clamp);
  const montreC = f >= ecrase - 6 && f < ecrase + 26;
  const haut = sommet(toi);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="40% 55%" shake={f >= ecrase && f < ecrase + 6 ? 10 : 0}>
        <Metro defile={(o + f) * 6} blur={12} />
        <Assombrir a={0.12} />
        <Svg>
          <Stickman {...type} {...TYPE} expr={exprType} blink={blinkAt(f, 4)} />
          <Stickman {...toi} {...TOI} expr={expr} blink={blinkAt(f)} />
          {montreC && <Chaussure x={pied.x + 30} y={yC} />}
          <Etoile x={pied.x + 20} y={pied.y - 50} k={ressort(f - ecrase, 300, 10) * lin(f, ecrase + 16, ecrase + 24, 1, 0)} />
          <Pensee f={f - censure} x={haut.x + 60} y={haut.y - 170} text="#@!%& DE #@%& !!" tete={haut} fs={62} color={ROUGE} />
        </Svg>
      </Camera>
      {f >= pardon - 2 && f < censure && <Parole f={f - pardon + 2} x={360} y={haut.y - 30} text="Pardon." size={56} />}
      <Tampon f={f - censures} text="CENSURÉ" color={ROUGE} x={400} y={haut.y - 170} angle={-8} size={80} />
    </AbsoluteFill>
  );
};

// ——— Cartes : le clap de cinéma (SCÈNE 1, 2, 3) ———

export const CarteScene: React.FC<PlanProps & { n: number; titre: string }> = ({ f, d, n, titre }) => {
  const kIn = ressort(f, 170, 15);
  const dy = interpolate(kIn, [0, 1], [-900, 0]);
  const clac = 10;
  const ouvert = f < clac ? interpolate(f, [0, clac], [-30, 0], { ...clamp, easing: Easing.in(Easing.quad) }) : -4 * Math.sin((f - clac) * 1.3) * Math.max(0, 1 - (f - clac) / 8);
  const x0 = 170;
  const x1 = 910;
  const top = 780;
  const bas = 1290;
  const fsT = Math.min(76, 700 / (titre.length * 0.62));
  const zoom = 1 + lin(f, clac, d, 0, 0.05);
  const rayures = (y: number, hh: number, decal: number) => (
    <g>
      <rect x={0} y={y} width={x1 - x0} height={hh} fill="#F4F4F8" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${i * 96 + decal} ${y} L ${i * 96 + 48 + decal} ${y} L ${i * 96 + 18 + decal} ${y + hh} L ${i * 96 - 30 + decal} ${y + hh} Z`} fill="#15151B" />
      ))}
    </g>
  );
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,230,170,0.22) 0%, rgba(0,0,0,0) 55%)" }} />
      <Svg>
        <g transform={`translate(540 1030) scale(${zoom}) translate(-540 -1030) translate(0 ${dy}) rotate(${(1 - kIn) * -8} 540 1030)`}>
          <rect x={x0 + 14} y={top - 46} width={x1 - x0} height={bas - top + 60} rx={22} fill="rgba(0,0,0,0.45)" style={{ filter: "blur(18px)" }} />
          {/* planchette fixe */}
          <g transform={`translate(${x0} ${top - 64})`}>
            <clipPath id={`bas${n}`}><rect x={0} y={0} width={x1 - x0} height={64} rx={8} /></clipPath>
            <g clipPath={`url(#bas${n})`}>{rayures(0, 64, 0)}</g>
          </g>
          {/* claquette mobile */}
          <g transform={`rotate(${ouvert} ${x0} ${top - 64})`}>
            <g transform={`translate(${x0} ${top - 132})`}>
              <clipPath id={`haut${n}`}><rect x={0} y={0} width={x1 - x0} height={62} rx={8} /></clipPath>
              <g clipPath={`url(#haut${n})`}>{rayures(0, 62, 40)}</g>
            </g>
            <circle cx={x0 + 26} cy={top - 66} r={14} fill="#9AA0B0" />
          </g>
          {/* ardoise */}
          <rect x={x0} y={top} width={x1 - x0} height={bas - top} rx={18} fill="#17171E" stroke="#3A3A46" strokeWidth={6} />
          <text x={540} y={top + 148} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={128} fill={JAUNE} letterSpacing={4}
            style={{ filter: `drop-shadow(0 0 18px ${JAUNE}88)` }}>SCÈNE {n}</text>
          <line x1={x0 + 30} y1={top + 196} x2={x1 - 30} y2={top + 196} stroke="#EDE6D6" strokeOpacity={0.5} strokeWidth={4} />
          <text x={540} y={top + 196 + 70 + fsT * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fsT} fill="#F4F4F8">{titre}</text>
          <line x1={x0 + 30} y1={top + 350} x2={x1 - 30} y2={top + 350} stroke="#EDE6D6" strokeOpacity={0.5} strokeWidth={4} />
          <line x1={540} y1={top + 350} x2={540} y2={bas - 20} stroke="#EDE6D6" strokeOpacity={0.5} strokeWidth={4} />
          <text x={355} y={top + 438} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#C9CEDC">PRISE 1</text>
          <text x={725} y={top + 438} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#C9CEDC">ET SI TOI</text>
        </g>
      </Svg>
      {f >= clac && f < clac + 5 && <Flash f={f - clac} dur={5} color="rgba(255,255,255,0.4)" />}
    </AbsoluteFill>
  );
};

// ——— s05, s05b, s05c — le repas de famille : tonton et le mariage ———

export const Famille: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const mariage = T.mariage - o;
  const finTonton = p.s.s05b ?? 60;
  const souris = T.souris - o;
  const divorce = T.divorce - o;
  const fourchette = T.fourchette - o;
  const gateau = T.gateau - o;
  const prive = T.prive - o;

  const toi = assis(240, 1.05, 1, withLean(poseAt(f, FPS, [[0, P.assis], [souris, P.assisPouce], [divorce + 20, P.assis], [prive, P.assisPleure]], 170), breathe(f)));
  const tonton = assis(905, 1.0, -1, poseAt(f, FPS, [[0, P.assisGeste], [finTonton, P.assis], [divorce + 8, P.assisMain]], 180));
  const tata: Place = assis(560, 0.9, 1, poseAt(f, FPS, [[0, { ...P.assisGeste, armFront: [70, 60] }], [fourchette, { ...P.assis, head: -6, armBack: [-30, -120], armFront: [30, 120] }]], 200));

  // Mamie entre, prend le gâteau et repart.
  const xM = interpolate(f, [gateau - 30, gateau - 6, gateau + 12, gateau + 50], [1250, 745, 745, 1300], clamp);
  const mamieRepart = f >= gateau + 12;
  const mamieVisible = f >= gateau - 30 && f < gateau + 50;
  const marche = (f > gateau - 30 && f < gateau - 6) || (f > gateau + 12 && f < gateau + 50);
  const mamie: Place = { x: xM, y: SOL - 20, scale: 0.92, facing: mamieRepart ? 1 : -1, pose: marche ? walkPose(f) : gateau - 6 <= f && f < gateau + 12 ? P.tend : P.porte };
  const gateauPris = f >= gateau;

  const exprToi = exprAt(f, [[0, E.neutre], [mariage + 6, E.inquiet], [souris, FORCE], [divorce + 22, E.gene], [prive, E.sanglots]]);
  const exprTonton = parle(f, mariage, finTonton - 6, exprAt(f, [[0, E.joie], [divorce + 10, E.choc], [divorce + 26, E.rage]]));
  const exprTata = exprAt(f, [[0, E.joie], [divorce + 14, LIT], [fourchette, E.ebahi]]);
  const exprMamie = exprAt(f, [[0, E.rage]]);

  const mainTata = jointWorld(tata, "handFront");
  const tChute = f - fourchette;
  const fx = tChute < 0 ? null : { x: mainTata.x + tChute * 2, y: Math.min(1290, mainTata.y + tChute * tChute * 1.4), r: tChute * 22 };
  const haut = sommet(toi);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%" shake={f >= divorce && f < divorce + 8 ? 8 : 0}>
        <Salon blur={18} />
        <Assombrir a={0.2} />
        <Svg>
          <Chaise x={toi.x - 10} seat={SIEGE + 8} facing={1} c="#3A2A30" />
          <Chaise x={tonton.x + 10} seat={SIEGE + 8} facing={-1} c="#3A2A30" />
          <Stickman {...tata} {...TATA} expr={exprTata} blink={blinkAt(f, 7)} held={tChute < 0 ? <Fourchette /> : undefined} />
          {mamieVisible && <Stickman {...mamie} {...MAMIE} expr={exprMamie} blink={0} held={gateauPris ? <g transform="rotate(0)"><Gateau x={0} y={30} s={0.8} /></g> : undefined} />}
          <Table x0={380} x1={790} top={1300} nappe="#E9E2D2" />
          {!gateauPris && <Gateau x={520} y={1300} />}
          {fx && <g transform={`translate(${fx.x} ${fx.y}) rotate(${fx.r})`}><Fourchette /></g>}
          <Stickman {...tonton} {...TONTON} expr={exprTonton} blink={blinkAt(f, 2)} />
          <Stickman {...toi} {...TOI} expr={exprToi} blink={blinkAt(f)} held={f >= souris && f < divorce + 20 ? <Pouce /> : undefined} />
          <Pensee f={f - divorce} x={haut.x + 80} y={haut.y - 150} text="ET TOI, LE DIVORCE ?" tete={haut} fs={62} fin={prive - 12 - divorce} />
        </Svg>
      </Camera>
      {f >= mariage && f < finTonton + 4 && <Parole f={f - mariage} x={800} y={880} text="Et ce mariage ?" size={52} />}
      <Tampon f={f - prive} text="PRIVÉ DE DESSERT" color={ROUGE} x={540} y={720} angle={-6} size={76} />
    </AbsoluteFill>
  );
};

// ——— s06 → s06e — l'entretien d'embauche ———

const COULEURS_STYLOS = ["#D8343A", "#306CD8", "#2FB357", "#F5C530", "#7A5A9E", "#E8913A"];

export const Entretien: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const pourquoi = T.pourquoi - o;
  const finPourquoi = p.s.s06b ?? 48;
  const valeurs = T.valeurs - o;
  const seuls = T.seuls - o;
  const defaut = T.defaut - o;
  const finDefaut = p.s.s06d ?? 200;
  const perfection = T.perfection - o;
  const stylos = T.stylos - o;
  const fixe = T.fixe - o;
  const embauche = T.embauche - o;
  const honnete = T.honnete - o;

  const toi = assis(250, 1.05, 1, withLean(poseAt(f, FPS, [[0, P.assis], [valeurs - 4, P.assisGeste], [seuls + 12, P.assis], [perfection - 4, P.assisGeste], [stylos + 10, P.assis], [embauche + 8, P.assisJoie]], 170), breathe(f)));
  const rec = assis(840, 1.05, -1, poseAt(f, FPS, [[0, P.assisGeste], [finPourquoi, P.assis], [defaut, P.assisGeste], [finDefaut, P.assis], [embauche - 2, P.assisMain]], 180));

  const exprToi = exprAt(f, [[0, E.neutre], [valeurs, E.fier], [seuls + 10, E.gene], [perfection, E.sournois], [stylos + 10, E.panique], [fixe, { ...E.gene, look: { x: 1, y: 0 } }], [embauche, E.ebahi], [embauche + 30, E.fier]]);
  const exprRec = parle(f, defaut, finDefaut - 4, parle(f, pourquoi, finPourquoi - 4, exprAt(f, [[0, E.neutre], [seuls + 6, { ...E.choc, look: { x: 0, y: -1 } }], [defaut, E.neutre], [stylos + 6, { ...E.choc, look: { x: 0, y: -1 } }], [fixe, E.concentre], [embauche, E.joie]])));

  const haut = sommet(toi);
  const poitrine = jointWorld(toi, "shoulder");
  const zoom = interpolate(f, [fixe, fixe + 14, embauche, embauche + 6], [1, 1.1, 1.1, 1.0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "65% 55%" }}>
        <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 60%">
          <Bureau blur={16} />
          <Assombrir a={0.15} />
          <Svg>
            <Chaise x={toi.x - 10} seat={SIEGE + 8} facing={1} c="#2A2E3A" />
            <Chaise x={rec.x + 10} seat={SIEGE + 8} facing={-1} c="#2A2E3A" />
            <Stickman {...rec} {...RECRUTEUR} expr={exprRec} blink={f >= fixe && f < embauche ? 0 : blinkAt(f, 6)} />
            <Table x0={400} x1={780} top={1300} c="#5E6472" />
            {/* CV et pot à crayons vide */}
            <g transform="translate(560 1296) rotate(-4)"><rect x={-60} y={-12} width={120} height={12} fill="#F4F0E6" /></g>
            <g transform="translate(700 1300)">
              <rect x={-30} y={-80} width={60} height={80} rx={8} fill="#3A4058" />
              {f < stylos && <><rect x={-18} y={-120} width={10} height={50} fill="#D8343A" /><rect x={4} y={-112} width={10} height={44} fill="#306CD8" /></>}
            </g>
            <Stickman {...toi} {...TOI} expr={exprToi} blink={blinkAt(f)} />
            {COULEURS_STYLOS.map((c, i) => {
              const t = f - stylos - 8 - i * 3;
              if (t < 0 || t > 40) return null;
              const x = poitrine.x + 20 + (random(`sx${i}`) - 0.5) * 120 + t * (random(`sv${i}`) - 0.3) * 4;
              const y = Math.min(SOL - 10, poitrine.y + 30 + t * t * 1.1);
              return <g key={i} transform={`translate(${x} ${y}) rotate(${t * (10 + i * 4)})`}><Stylo c={c} /></g>;
            })}
            <Pensee f={f - seuls} x={haut.x + 120} y={haut.y - 170} text={"VOUS ÊTES LES SEULS\nÀ M'AVOIR RÉPONDU."} tete={haut} fs={54} fin={defaut - seuls} />
            <Pensee f={f - stylos} x={haut.x + 120} y={haut.y - 150} text="JE VOLE DES STYLOS." tete={haut} fs={60} fin={embauche - 10 - stylos} />
          </Svg>
        </Camera>
      </AbsoluteFill>
      {f >= pourquoi && f < finPourquoi + 4 && <Parole f={f - pourquoi} x={790} y={890} text="Pourquoi nous ?" size={50} />}
      {f >= valeurs - 2 && f < seuls && <Parole f={f - valeurs + 2} x={330} y={900} text="Pour vos valeurs." size={50} />}
      {f >= defaut && f < finDefaut + 4 && <Parole f={f - defaut} x={790} y={890} text="Pire défaut ?" size={50} />}
      {f >= perfection - 2 && f < stylos && <Parole f={f - perfection + 2} x={330} y={900} text="Perfectionniste." size={50} />}
      <Svg>
        <Confettis f={f - embauche} n={60} burst={{ x: 540, y: 800 }} />
        <Pastille x={540} y={880} text="100 % HONNÊTE" color={JAUNE} k={ressort(f - honnete, 240, 12)} fs={54} />
      </Svg>
      <Tampon f={f - embauche} text="EMBAUCHÉ" color={VERT} x={540} y={680} angle={-6} size={100} />
    </AbsoluteFill>
  );
};

// ——— s07, s07b, s07c — ton crush ———

export const Crush: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const salut = T.salut - o;
  const tard = T.tard - o;
  const ce2 = T.ce2 - o;
  const lit = T.lit - o;
  const rougit = T.rougit - o;
  const invite = T.invite - o;

  const toi: Place = { x: 320, y: SOL, scale: 1.12, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.parle], [tard, P.debout], [ce2 + 4, P.tete], [rougit, P.gene], [invite + 6, P.joie]], 180), breathe(f)) };
  const xC = interpolate(f, [tard - 40, tard], [1250, 770], { ...clamp, easing: Easing.out(Easing.cubic) });
  const marcheC = f > tard - 40 && f < tard - 4;
  const crush: Place = { x: xC, y: SOL, scale: 1.08, facing: -1, pose: marcheC ? walkPose(f) : poseAt(f, FPS, [[0, P.debout], [rougit, P.gene], [invite, P.parle]], 180) };

  const exprToi = parle(f, salut, tard - 6, exprAt(f, [[0, { ...E.concentre, fx: { sueur: true } }], [salut, { ...E.fier, fx: { sueur: true } }], [tard, E.choc], [ce2 + 4, E.panique], [rougit + 6, E.choc], [invite + 6, E.fier]]));
  const exprCrush = parle(f, invite, invite + 26, exprAt(f, [[0, E.neutre], [ce2 + 10, LIT], [lit, LIT], [rougit, ROUGIT]]));
  const haut = sommet(toi);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%" shake={f >= ce2 && f < ce2 + 6 ? 8 : 0}>
        <Rue moment="soir" blur={14} />
        <Assombrir a={0.15} />
        <Svg>
          <Stickman {...crush} {...CRUSH} expr={exprCrush} blink={f >= lit && f < rougit ? 0 : blinkAt(f, 8)} />
          <Stickman {...toi} {...TOI} expr={exprToi} blink={blinkAt(f)} />
          <Coeurs f={f - rougit} x={teteDe(crush).x} y={teteDe(crush).y - 120} n={7} />
          <Coeurs f={f - invite - 8} x={teteDe(toi).x} y={teteDe(toi).y - 130} n={5} c="#E8434B" />
          <Pensee f={f - ce2} x={haut.x + 120} y={haut.y - 170} text={"JE T'AIME\nDEPUIS LE CE2."} tete={haut} fs={66} color={ROSE} pas={5} fin={invite - 4 - ce2} />
        </Svg>
      </Camera>
      {f >= salut - 2 && f < tard && <Parole f={f - salut + 2} x={420} y={haut.y - 40} text="Salut, ça va ?" size={52} />}
      {f >= invite && <Parole f={f - invite} x={760} y={900} text="Dîner chez moi ?" size={52} color="#7A2A56" />}
    </AbsoluteFill>
  );
};
