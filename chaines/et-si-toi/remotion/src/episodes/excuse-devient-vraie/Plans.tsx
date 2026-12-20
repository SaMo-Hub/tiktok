import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Confettis, Flash, FondNuit, Tampon } from "../../ui/Habillage";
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
const GARGOUILLE = "#A6D86A";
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
const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);
// Chapeau pointu de fête.
const ChapeauFete: React.FC<{ c?: string }> = ({ c = "#E8728A" }) => (
  <g transform={`translate(${-R * 0.1} ${-R * 0.92}) rotate(-12)`}>
    <path d={`M ${-R * 0.42} 0 L 0 ${-R * 1.0} L ${R * 0.42} 0 Z`} fill={c} />
    <path d={`M ${-R * 0.28} ${-R * 0.3} L ${R * 0.28} ${-R * 0.3} M ${-R * 0.16} ${-R * 0.6} L ${R * 0.16} ${-R * 0.6}`} stroke="#FFFFFF" strokeWidth={R * 0.08} />
    <circle cx={0} cy={-R * 1.0} r={R * 0.12} fill={JAUNE} />
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const PATRON: Look = { outfit: "costume", rims: RIM_FROID, tete: <><Calvitie /><Lunettes /></> };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };
const mamie = (blanc: number): Look => {
  const g = Math.round(150 + 90 * blanc);
  return { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: `rgb(${g},${g},${Math.min(255, g + 8)})`, style: "chignon" }, tete: <Lunettes /> };
};

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; shadow?: boolean; tete?: React.ReactNode }> = ({ p, look, expr, blink = 0, held, shadow, tete }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    cheveux={look.cheveux} held={held} tete={tete ?? look.tete} shadow={shadow} />
);

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  pointe: POSES.pointe,
  tel: { ...POSES.debout, head: 14, armBack: [-14, 8], armFront: [36, 98] },
  telHaut: { ...POSES.debout, head: 6, armBack: [-14, 8], armFront: [60, 80] },
  ventre: { ...POSES.debout, lean: 12, head: 10, armBack: [16, 104], armFront: [22, 100], legBack: [-8, 6], legFront: [10, 6] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  haussement: { ...POSES.debout, lean: 0, head: 8, armBack: [-46, -70], armFront: [46, 70] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  bras: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, 10] },
  recule: { ...POSES.debout, lean: -18, head: -12, armBack: [-40, -100], armFront: [60, 100] },
  poing: { ...POSES.debout, lean: 4, head: -2, armBack: [-14, 8], armFront: [150, 20] },
  croise: { ...POSES.debout, lean: 0, head: 4, armBack: [40, 110], armFront: [40, 110] },
  reclame: { ...POSES.debout, lean: 6, head: 0, armBack: [-14, 8], armFront: [80, -10] },
  dossier: { ...POSES.debout, lean: 2, head: 6, armBack: [-14, 8], armFront: [44, 60] },
  canne: { ...POSES.debout, lean: 16, head: 4, armBack: [-14, 30], armFront: [34, -14], legBack: [-6, 10], legFront: [10, 8] },
  assisTel: { ...POSES.assis, lean: 6, head: 18, armBack: [24, 60], armFront: [38, 92] },
  assisVentre: { ...POSES.assis, lean: 14, head: 12, armBack: [20, 100], armFront: [26, 96] },
  assisPleure: { ...POSES.assis, lean: 14, head: 16, armBack: [40, 150], armFront: [46, 150] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const DOULEUR: Expression = { ...E.douleur, fx: { sueur: true } };
const BLASE: Expression = { eyes: "demi", lid: 0.62, eyeTilt: -4, browY: 0.04, browTilt: -6, mouth: "grimace", look: { x: 0.4, y: 0.2 } };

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

// Étincelles (le vœu, la magie de la règle).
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

// Ondes de gargouillis (cercles verdâtres qui partent du ventre).
const Gargouillis: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  if (f < 0 || s <= 0.01) return null;
  return (
    <g>
      {Array.from({ length: 3 }, (_, i) => {
        const t = (((f + i * 6) % 18) + 18) % 18 / 18;
        const rr = (40 + t * 170) * s;
        return <path key={i} d={`M ${x - rr} ${y} Q ${x - rr * 0.5} ${y - rr * 0.3} ${x} ${y} Q ${x + rr * 0.5} ${y + rr * 0.3} ${x + rr} ${y}`}
          stroke={GARGOUILLE} strokeWidth={10 * (1 - t * 0.5)} fill="none" strokeLinecap="round" opacity={(1 - t) * 0.9}
          transform={`rotate(${i * 60 + f * 2} ${x} ${y})`} />;
      })}
    </g>
  );
};

// ——— Téléphones et conversations ———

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

// Petit gâteau d'anniversaire (icône des messages de Léo).
const Gateau: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-26} y={-10} width={52} height={30} rx={6} fill="#F0A8C0" />
    <rect x={-26} y={-10} width={52} height={9} rx={4} fill="#FFFFFF" />
    <rect x={-3} y={-28} width={6} height={18} fill="#7FE3F0" />
    <path d="M 0 -40 Q 6 -32 0 -28 Q -6 -32 0 -40 Z" fill={JAUNE} />
  </g>
);

type Msg = { t: number; de: "moi" | "lui"; lignes: string[]; tape?: number; heure?: string; gateau?: boolean };
const LH = 46;
const msgH = (m: Msg) => 44 + m.lignes.length * LH;

// Conversation de messagerie : messages qui apparaissent à leur instant t (les miens se tapent lettre à lettre).
const Conv: React.FC<{ w: number; h: number; f: number; nom: string; sous?: string; couleur: string; lettre: string; msgs: Msg[]; ecrit?: [number, number] }> = ({
  w, h, f, nom, sous = "en ligne", couleur, lettre, msgs, ecrit,
}) => {
  const visibles = msgs.filter((m) => f >= m.t);
  const enCours = ecrit && f >= ecrit[0] && f < ecrit[1];
  let y = h - 30 - (enCours ? 90 : 0);
  const placees = [...visibles].reverse().map((m) => {
    const hh = msgH(m);
    y -= hh + 20;
    return { m, y };
  });
  return (
    <g>
      <rect width={w} height={h} fill="#E9E4DA" />
      {placees.map(({ m, y: yy }, i) => {
        const k = ressort(f - m.t, 300, 14);
        const hh = msgH(m);
        const moi = m.de === "moi";
        const total = m.lignes.join("").length;
        const n = m.tape ? Math.floor((f - m.t) * m.tape) : total;
        let reste = n;
        const lignes = m.lignes.map((l) => {
          const s = l.slice(0, Math.max(0, reste));
          reste -= l.length;
          return s;
        });
        const longueur = Math.max(...m.lignes.map((l) => l.length));
        const bw = Math.min(w - 70, longueur * 21 + 56 + (m.gateau ? 60 : 0));
        const bx = moi ? w - 30 - bw : 30;
        return (
          <g key={i} transform={`translate(${bx} ${yy})`} opacity={Math.min(1, k * 2)}>
            <rect x={0} y={0} width={bw} height={hh} rx={26} fill={moi ? "#2F7FE0" : "#FFFFFF"} />
            {lignes.map((l, j) => (
              <text key={j} x={24} y={52 + j * LH} fontFamily={FONT} fontWeight={800} fontSize={36} fill={moi ? "#FFFFFF" : NOIR}>{l}</text>
            ))}
            {m.gateau && <g transform={`translate(${bw - 44} ${hh / 2 + 4})`}><Gateau s={0.9} /></g>}
            {m.heure && <text x={bw - 18} y={hh - 10} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={20} fill={moi ? "#CFE0F8" : "#8A8E9A"}>{m.heure}</text>}
          </g>
        );
      })}
      {enCours && (
        <g transform={`translate(30 ${h - 110})`}>
          <rect width={130} height={70} rx={30} fill="#FFFFFF" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={36 + i * 30} cy={35} r={9} fill="#8A8E9A" opacity={0.4 + 0.6 * (Math.floor(f / 5) % 3 === i ? 1 : 0)} />
          ))}
        </g>
      )}
      <rect width={w} height={120} fill="#2A3A5E" />
      <circle cx={70} cy={60} r={38} fill={couleur} />
      <text x={70} y={76} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF">{lettre}</text>
      <text x={128} y={58} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">{nom}</text>
      <text x={128} y={94} fontFamily={FONT} fontWeight={700} fontSize={24} fill="#B9C4DC">{sous}</text>
    </g>
  );
};

// ——— Les toilettes ———

const WC: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 250} y={1150} width={170} height={300} rx={18} fill="#E6EBEE" stroke="#8E9AA2" strokeWidth={6} />
    <rect x={x - 262} y={1134} width={194} height={30} rx={10} fill="#F2F5F6" stroke="#8E9AA2" strokeWidth={6} />
    <circle cx={x - 165} cy={1180} r={14} fill="#B8C2C8" />
    <path d={`M ${x - 150} ${1490} Q ${x - 140} ${1620} ${x - 50} ${1640} L ${x + 60} ${1640} Q ${x + 150} ${1610} ${x + 160} ${1490} Z`} fill="#E6EBEE" stroke="#8E9AA2" strokeWidth={6} />
    <rect x={x - 70} y={1630} width={130} height={60} rx={10} fill="#DCE2E6" stroke="#8E9AA2" strokeWidth={6} />
    <ellipse cx={x + 5} cy={1482} rx={170} ry={26} fill="#F4F6F7" stroke="#8E9AA2" strokeWidth={6} />
  </g>
);

// Rouleau de papier toilette ; reste = 1 plein, 0 = carton nu.
const Rouleau: React.FC<{ x: number; y: number; reste?: number }> = ({ x, y, reste = 1 }) => {
  const r = 14 + 16 * reste;
  return (
    <g>
      <rect x={x - 6} y={y - 60} width={12} height={60} fill="#8E9AA2" />
      <rect x={x - 50} y={y - r} width={100} height={r * 2} rx={r} fill="#F4F2EC" />
      <rect x={x - 50} y={y - 12} width={100} height={24} rx={12} fill="#B89A72" opacity={1 - reste} />
      {reste > 0.05 && <rect x={x + 24} y={y} width={26} height={70 * reste} fill="#F4F2EC" />}
    </g>
  );
};

const SIEGE_WC = 1482 - 10;
const placeWC = (x: number, pose: Pose, scale = 1): Place => ({ x, y: SIEGE_WC + H0 * scale + 6, scale, facing: 1, pose });

// Scène des toilettes de l'ouverture, réutilisée telle quelle pour la boucle de fin.
// f ≤ 0 : image fixe de la toute première image de la vidéo.
const ScWC: React.FC<{ f: number; vrai: number; tampon: boolean }> = ({ f, vrai, tampon }) => {
  const X = 430;
  const g = Math.max(0, f);
  const cyc = ((f % 1872) + 1872) % 1872; // cycles continus, identiques à f = 0 au début et à la fin
  const pose = withLean(poseAt(g, FPS, [[0, P.assisTel], [vrai, P.assisVentre]], 220), Math.sin(g * 1.4) * 1.5);
  const place = placeWC(X, pose);
  const expr = exprAt(g, [[0, DOULEUR], [vrai, E.panique]]);
  const ventre = jointWorld(place, "hip");
  return (
    <>
      <SalleDeBain />
      <Svg>
        <Rouleau x={150} y={1300} />
        <WC x={X} />
        <Gargouillis f={cyc} x={ventre.x + 70} y={ventre.y - 90} s={1.2} />
        <Perso p={place} look={TOI_PYJ} expr={expr} blink={0} held={<Telephone s={1.15} ecran="#FFFFFF" lueur={0.35} />} shadow={false} />
        {/* le message qu'il vient d'envoyer */}
        <g transform="translate(560 560) rotate(3)">
          <rect x={-8} y={-8} width={470} height={230} rx={34} fill="#000" opacity={0.3} />
          <rect x={0} y={0} width={460} height={220} rx={32} fill="#1E2230" stroke="#9BA3B5" strokeWidth={5} />
          <text x={34} y={56} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#B9C4DC" letterSpacing={2}>À : MAMAN</text>
          <rect x={30} y={82} width={400} height={104} rx={28} fill="#2F7FE0" />
          <text x={56} y={130} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFFFFF">Désolé, j'ai</text>
          <text x={56} y={172} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFFFFF">la gastro…</text>
          <text x={420} y={176} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#CFE0F8">✓✓</text>
        </g>
        <Pop f={cyc % 26} x={ventre.x + 230} y={ventre.y - 150} text="GRRR" color={GARGOUILLE} size={74} dur={26} rot={-8} />
        <Pop f={(cyc + 13) % 26} x={ventre.x - 250} y={ventre.y - 330} text="BLOUB" color={GARGOUILLE} size={56} dur={26} rot={8} />
      </Svg>
      {tampon && <Tampon f={f - vrai} text="C'EST VRAI" color={VERT} x={760} y={1060} angle={-8} size={86} />}
    </>
  );
};

// ——— s01 — ouverture : aux toilettes ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vrai = mot(p, "s01b", 3);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="45% 55%" shake={f >= vrai ? 6 : 3}>
        <ScWC f={f} vrai={vrai} tampon />
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle : l'excuse devient vraie ———

const BulleExcuse: React.FC<{ x: number; y: number; w: number; h: number; texte: string; fs: number; vrai: number; k: number }> = ({ x, y, w, h, texte, fs, vrai, k }) => {
  if (k <= 0.01) return null;
  const c = vrai > 0.5 ? VERT : "#9BA3B5";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={vrai > 0.5 ? "#F4FFF2" : "#2A2E3E"} stroke={c} strokeWidth={10}
        strokeDasharray={vrai > 0.5 ? undefined : "26 18"} />
      <path d={`M ${-w * 0.2} ${h / 2 - 4} L ${-w * 0.28} ${h / 2 + 50} L ${-w * 0.06} ${h / 2 - 4} Z`} fill={vrai > 0.5 ? "#F4FFF2" : "#2A2E3E"} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={vrai > 0.5 ? NOIR : "#C9CEDC"}>{texte}</text>
    </g>
  );
};

const Etiquette2: React.FC<{ x: number; y: number; vrai: boolean; k: number; fs?: number }> = ({ x, y, vrai, k, fs = 44 }) => {
  if (k <= 0.01) return null;
  const c = vrai ? VERT : ROUGE;
  const t = vrai ? "✓ VRAI" : "FAUX";
  const w = fs * 4.4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${vrai ? -6 : 5}) scale(${k})`}>
      <rect x={-w / 2} y={-fs * 0.8} width={w} height={fs * 1.6} rx={fs * 0.3} fill="#0D0D12" stroke={c} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={c}>{t}</text>
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const excuse = mot(p, "s02", 3);
  const devient = mot(p, "s02", 7);
  const s2 = p.s.s02b ?? d;
  const tout = mot(p, "s02b", 1);
  const vrai = f >= devient + 4 ? 1 : 0;
  const kB = ressort(f - excuse + 6, 240, 12);
  const kOut = lin(f, s2 - 2, s2 + 8);
  const toi: Place = { x: 880, y: 1730, scale: 0.85, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [devient + 4, P.surpris]], 200), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.choc, look: { x: 0.6, y: -0.4 } }], [devient + 4, E.ebahi]]);
  const foule = [
    { x: 150, t: "PANNE" }, { x: 330, t: "MALADE" }, { x: 510, t: "BOUCHONS" }, { x: 690, t: "RÉUNION" }, { x: 870, t: "PLUS DE BATTERIE" },
  ];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 45%">
        <Svg>
          {kOut < 1 && (
            <g opacity={1 - kOut}>
              <BulleExcuse x={540} y={720} w={760} h={210} texte="« J'AI LA GASTRO »" fs={70} vrai={vrai} k={kB} />
              <Etincelles f={f - devient} x={540} y={720} r={380} n={12} />
              <Etiquette2 x={540} y={960} vrai={vrai > 0.5} k={ressort(f - excuse - 4, 260, 12)} fs={58} />
              <Impact f={f - devient - 4} x={540} y={960} s={2.2} color={VERT} />
              <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} shadow={false} />
            </g>
          )}
          {kOut > 0 && (
            <g opacity={kOut}>
              {foule.map((q, i) => {
                const t = tout + i * 4;
                const ok = f >= t + 6;
                const pl: Place = { x: q.x, y: 1500, scale: 0.42, facing: i % 2 ? -1 : 1, pose: withLean(ok ? P.surpris : P.debout, breathe(f + i * 7)) };
                return (
                  <g key={i}>
                    <Perso p={pl} look={{ outfit: (["pull", "chemise", "sweatVert", "costume", "gilet"] as Outfit[])[i], rims: RIM_FROID }} expr={ok ? E.ebahi : E.sournois} blink={blinkAt(f, i)} shadow={false} />
                    <g transform={`translate(${q.x} ${1000 - (i % 2) * 120})`}>
                      <rect x={-84} y={-44} width={168} height={88} rx={30} fill={ok ? "#F4FFF2" : "#2A2E3E"} stroke={ok ? VERT : "#9BA3B5"} strokeWidth={6} strokeDasharray={ok ? undefined : "16 12"} />
                      <text x={0} y={q.t.length > 10 ? -2 : 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={q.t.length > 10 ? 24 : 32} fill={ok ? NOIR : "#C9CEDC"}>{q.t.length > 10 ? "PLUS DE" : q.t}</text>
                      {q.t.length > 10 && <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={ok ? NOIR : "#C9CEDC"}>BATTERIE</text>}
                    </g>
                    {ok && <Impact f={f - t - 6} x={q.x} y={1000 - (i % 2) * 120} s={1.1} color={VERT} />}
                  </g>
                );
              })}
              <Pastille x={540} y={640} text="POUR TOUT LE MONDE" color={JAUNE} k={ressort(f - s2, 260, 12)} fs={50} />
            </g>
          )}
        </Svg>
      </Camera>
      <Flash f={f - devient - 4} dur={4} />
    </AbsoluteFill>
  );
};

// ——— « Fausse panne, faux bouchons, fausse fièvre » ———

const IconePanne: React.FC = () => (
  <g>
    <path d="M -110 20 L -90 -30 Q -80 -50 -50 -50 L 50 -50 Q 80 -50 90 -30 L 110 20 Z" fill="#4F86D8" />
    <rect x={-120} y={10} width={240} height={50} rx={18} fill="#3E6FB8" />
    <circle cx={-70} cy={62} r={24} fill="#1A1A22" />
    <circle cx={70} cy={62} r={24} fill="#1A1A22" />
    <path d="M -50 -40 L -40 -20 L 40 -20 L 50 -40 Z" fill="#BFD8F5" />
    {[0, 1, 2].map((i) => <circle key={i} cx={60 + i * 22} cy={-80 - i * 30} r={18 + i * 6} fill="#9BA3B5" opacity={0.7 - i * 0.15} />)}
  </g>
);
const IconeBouchons: React.FC = () => (
  <g>
    {[-120, 0, 120].map((x, i) => (
      <g key={i} transform={`translate(${x} ${i * -6})`}>
        <rect x={-52} y={-30} width={104} height={56} rx={16} fill={["#C8413B", "#E0A23A", "#3E9A5A"][i]} />
        <rect x={-34} y={-50} width={68} height={30} rx={10} fill={["#A2302C", "#B07E22", "#2F7C47"][i]} />
        <circle cx={-30} cy={28} r={14} fill="#1A1A22" />
        <circle cx={30} cy={28} r={14} fill="#1A1A22" />
        <rect x={40} y={-18} width={14} height={14} rx={4} fill="#FF4A4A" />
      </g>
    ))}
  </g>
);
const IconeFievre: React.FC = () => (
  <g transform="rotate(-30)">
    <rect x={-120} y={-22} width={220} height={44} rx={22} fill="#F4F4F8" stroke={NOIR} strokeWidth={5} />
    <circle cx={110} cy={0} r={34} fill={ROUGE} stroke={NOIR} strokeWidth={5} />
    <rect x={-100} y={-8} width={200} height={16} rx={8} fill={ROUGE} />
    <text x={-10} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={JAUNE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill" transform="rotate(30 -10 -40)">39°</text>
  </g>
);

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const items = [
    { t: mot(p, "s02c", 0), y: 590, label: "FAUSSE PANNE", Ic: IconePanne },
    { t: mot(p, "s02c", 2), y: 860, label: "FAUX BOUCHONS", Ic: IconeBouchons },
    { t: mot(p, "s02c", 4), y: 1130, label: "FAUSSE FIÈVRE", Ic: IconeFievre },
  ];
  const tous = mot(p, "s02c", 6);
  const place: Place = { x: 870, y: 1790, scale: 1.15, facing: -1, pose: withLean({ ...P.gene, head: 4 }, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.sournois, look: { x: 0.6, y: -0.4 } }], [tous, { ...E.gene, look: { x: -0.4, y: -0.2 } }]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.05} to={1} origin="40% 50%">
        <Svg>
          {items.map(({ t, y, label, Ic }, i) => {
            const k = ressort(f - t, 260, 12);
            if (k <= 0.01) return null;
            return (
              <g key={i} transform={`translate(${290} ${y}) scale(${k}) rotate(${i % 2 ? 3 : -3})`}>
                <rect x={-230} y={-120} width={460} height={240} rx={30} fill="#1C2440" stroke="#3A4670" strokeWidth={5} />
                <g transform="translate(-60 -10) scale(0.8)"><Ic /></g>
                <text x={0} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME} letterSpacing={1}>{label}</text>
                <g transform="translate(150 -78) rotate(12)">
                  <rect x={-74} y={-26} width={148} height={52} rx={10} fill={ROUGE} />
                  <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">EXCUSE</text>
                </g>
              </g>
            );
          })}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes « EXCUSE N° » : tableau d'affichage à palettes ———

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
type Etape = { t: number; texte: string; couleur: string };

// Une rangée de palettes ; chaque case claque jusqu'à sa lettre, l'une après l'autre (pas en frames).
const Palettes: React.FC<{ f: number; x: number; y: number; n: number; cw: number; ch: number; etapes: Etape[]; pas?: number; seed: string }> = ({
  f, x, y, n, cw, ch, etapes, pas = 1.6, seed,
}) => {
  const gap = cw * 0.1;
  const total = n * cw + (n - 1) * gap;
  const pad = (s: string) => {
    const l = Math.max(0, n - [...s].length);
    const g = Math.floor(l / 2);
    return [...(" ".repeat(g) + s + " ".repeat(l - g))];
  };
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x - total / 2 + i * (cw + gap);
        let ch1 = " ";
        let col = CREME;
        let roule = false;
        etapes.forEach((e, k) => {
          const debut = e.t + i * pas;
          const fin = debut + 7;
          if (f >= debut) {
            const cible = pad(e.texte)[i];
            const avant = k > 0 ? pad(etapes[k - 1].texte)[i] : " ";
            if (f < fin && (cible !== " " || avant !== " ")) {
              roule = true;
              ch1 = ALPHA[Math.floor(random(`${seed}${i}${k}${Math.floor(f / 2)}`) * ALPHA.length)];
            } else ch1 = cible;
            col = e.couleur;
          }
        });
        const demi = roule && Math.floor(f / 2) % 2 === 0;
        return (
          <g key={i} transform={`translate(${cx} ${y - ch / 2})`}>
            <rect x={0} y={4} width={cw} height={ch} rx={8} fill="#000" opacity={0.5} />
            <rect x={0} y={0} width={cw} height={ch} rx={8} fill="#1B1B21" />
            <rect x={0} y={0} width={cw} height={ch / 2} rx={8} fill="#24242C" />
            <text x={cw / 2} y={ch * 0.74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={ch * 0.7} fill={col}>{ch1}</text>
            {demi && <rect x={0} y={0} width={cw} height={ch / 2} rx={8} fill="#2E2E38" opacity={0.85} />}
            <rect x={0} y={ch / 2 - 2} width={cw} height={4} fill="#08080B" />
            <circle cx={3} cy={ch / 2} r={4} fill="#3A3A44" />
            <circle cx={cw - 3} cy={ch / 2} r={4} fill="#3A3A44" />
          </g>
        );
      })}
    </g>
  );
};

export const CarteExcuse: React.FC<PlanProps & { n: number; sujet: string }> = ({ f, d, n, sujet }) => {
  const kM = ressort(f, 150, 11);
  const X = 70;
  const Y = 520;
  const Wd = 940;
  const Hd = 760;
  const tStatut = 12;
  const tVrai = Math.min(30, d - 22);
  const vrai = f >= tVrai + 5 * 1.2 + 7;
  const voyant = vrai ? (Math.floor((f - tVrai) / 6) % 2 === 0 ? 1 : 0.35) : f >= tStatut ? 0.9 : 0;
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(245,197,48,0.14) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= tVrai + 16 && f < tVrai + 22 ? 8 : 0}>
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1300})`}>
            {/* suspentes */}
            <line x1={X + 160} y1={Y - 300} x2={X + 160} y2={Y} stroke="#3A3A44" strokeWidth={8} />
            <line x1={X + Wd - 160} y1={Y - 300} x2={X + Wd - 160} y2={Y} stroke="#3A3A44" strokeWidth={8} />
            <rect x={X + 14} y={Y + 22} width={Wd} height={Hd} rx={26} fill="#000" opacity={0.4} />
            <rect x={X} y={Y} width={Wd} height={Hd} rx={26} fill="#101014" stroke="#3A3A44" strokeWidth={8} />
            <rect x={X} y={Y} width={Wd} height={92} rx={26} fill="#1F3C8A" />
            <rect x={X} y={Y + 60} width={Wd} height={32} fill="#1F3C8A" />
            <text x={X + 40} y={Y + 62} fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF" letterSpacing={4}>TABLEAU DES EXCUSES</text>
            <g transform={`translate(${X + Wd - 70} ${Y + 46})`}>
              <circle r={30} fill="#FFFFFF" />
              <line x1={0} y1={0} x2={0} y2={-20} stroke="#1F3C8A" strokeWidth={6} strokeLinecap="round" />
              <line x1={0} y1={0} x2={14} y2={6} stroke="#1F3C8A" strokeWidth={6} strokeLinecap="round" />
            </g>
            <Palettes f={f} x={540} y={Y + 210} n={10} cw={80} ch={140} seed={`a${n}`} pas={1.1} etapes={[{ t: 3, texte: `EXCUSE N°${n}`, couleur: JAUNE }]} />
            <Palettes f={f} x={540} y={Y + 400} n={11} cw={70} ch={118} seed={`b${n}`} pas={1.1} etapes={[{ t: 8, texte: sujet, couleur: CREME }]} />
            <line x1={X + 40} y1={Y + 500} x2={X + Wd - 40} y2={Y + 500} stroke="#2A2A33" strokeWidth={4} />
            <text x={X + 50} y={Y + 628} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#8A8A96" letterSpacing={3}>STATUT</text>
            <Palettes f={f} x={X + 560} y={Y + 612} n={6} cw={74} ch={124} seed={`c${n}`} pas={1.2}
              etapes={[{ t: tStatut, texte: "FAUSSE", couleur: ROUGE }, { t: tVrai, texte: "VRAIE", couleur: VERT }]} />
            <circle cx={X + Wd - 60} cy={Y + 612} r={26} fill={vrai ? VERT : ROUGE} opacity={voyant} />
            <circle cx={X + Wd - 60} cy={Y + 612} r={44} fill={vrai ? VERT : ROUGE} opacity={voyant * 0.25} style={{ filter: "blur(8px)" }} />
          </g>
        </Svg>
      </Camera>
      <Flash f={f - tVrai - 16} dur={4} color="rgba(47,179,87,0.5)" />
    </AbsoluteFill>
  );
};

// ——— Excuse n°1 : le boulot ———

export const Sms: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lundi = mot(p, "s03", 0);
  const ecris = mot(p, "s03b", 1);
  const gastro = mot(p, "s03b", 5);
  const msgs: Msg[] = [
    { t: -60, de: "lui", lignes: ["Réunion à 9 h,", "sois à l'heure."], heure: "Dim. 22:14" },
    { t: gastro - 4, de: "moi", lignes: ["Désolé chef,", "j'ai la gastro…"], tape: 1.1, heure: "08:02 ✓✓" },
  ];
  const toi: Place = { x: 900, y: 1760, scale: 0.95, facing: -1, pose: withLean(P.tel, breathe(f)) };
  const exprToi = exprAt(f, [[0, BLASE], [ecris, { ...E.sournois, look: { x: 0.5, y: 0.4 } }], [gastro + 30, { ...E.sournois, lid: 0.7, mouth: "sourire", look: { x: -0.4, y: 0 } }]]);
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 50%">
        <Svg>
          <GrandTel id="chef" x={430} y={930} w={540} h={680} rot={-3} k={ressort(f - 2, 200, 13)}>
            <Conv w={540} h={680} f={f} nom="CHEF" sous="Patron" couleur="#5E6472" lettre="C" msgs={msgs} />
          </GrandTel>
          <Pastille x={540} y={500} text="LUNDI · 8 H 02" color={CYAN} k={ressort(f - lundi, 260, 12)} fs={46} />
          <Perso p={toi} look={TOI_PYJ} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Dix minutes plus tard, ton ventre gargouille. » : gros plan.
export const Ventre: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dix = mot(p, "s03c", 0);
  const ventre = mot(p, "s03c", 5);
  const garg = mot(p, "s03c", 6);
  const place: Place = { x: 520, y: 2140, scale: 2.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [ventre, P.ventre]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.sournois, mouth: "sourire" }], [ventre, E.choc], [garg, E.panique]]);
  const hip = jointWorld(place, "hip");
  const sh = jointWorld(place, "shoulder");
  const bx = (hip.x + sh.x) / 2 + 20;
  const by = hip.y * 0.65 + sh.y * 0.35;
  return (
    <AbsoluteFill>
      <Chambre blur={22} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%" shake={f >= garg ? 14 : 0}>
        <Svg>
          {f >= garg && <Gargouillis f={f - garg} x={bx} y={by} s={2} />}
          <Perso p={place} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
          <Pop f={f - garg} x={250} y={790} text="GRRRR" color={GARGOUILLE} size={110} dur={60} rot={-10} />
          <Pop f={f - garg - 10} x={830} y={720} text="BLOUB" color={GARGOUILLE} size={84} dur={50} rot={10} />
        </Svg>
      </Camera>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Svg>
          <Pastille x={540} y={520} text="+10 MIN" color={JAUNE} k={ressort(f - dix, 260, 12)} fs={56} />
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// « Deux jours aux toilettes. Ton patron t'écrit : Courage ! »
export const Wc: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const deux = mot(p, "s03d", 0);
  const jours = mot(p, "s03d", 1);
  const s2 = p.s.s03e ?? d;
  const courage = mot(p, "s03e", 3);
  const X = 520;
  const pose = withLean(poseAt(f, FPS, [[0, P.assisVentre], [jours + 8, P.assisPleure]], 200), breathe(f, 0.8));
  const place = placeWC(X, pose, 0.95);
  const expr = exprAt(f, [[0, DOULEUR], [jours + 8, E.sanglots], [courage + 6, { ...E.sanglots, browTilt: 10 }]]);
  const jour = f >= jours + 6 ? 2 : 1;
  const flipJ = ressort(f - jours - 6, 260, 12);
  const reste = lin(f, deux, s2, 1, 0);
  const kN = ressort(f - courage + 2, 240, 13);
  return (
    <AbsoluteFill>
      <SalleDeBain blur={12} />
      <Camera f={f} d={d} from={1.06} to={1.0} origin="50% 55%">
        <Svg>
          {/* calendrier au mur */}
          <g transform={`translate(830 760) rotate(4)`}>
            <rect x={-130} y={-150} width={260} height={300} rx={18} fill="#F4F4F8" stroke="#8E9AA2" strokeWidth={6} />
            <rect x={-130} y={-150} width={260} height={80} rx={18} fill={ROUGE} />
            <rect x={-130} y={-100} width={260} height={30} fill={ROUGE} />
            <text x={0} y={-92} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF">JOUR</text>
            <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190} fill={NOIR}
              transform={`translate(0 ${30}) scale(1 ${jour === 2 ? 0.3 + 0.7 * flipJ : 1}) translate(0 ${-30})`}>{jour}</text>
          </g>
          <Rouleau x={160} y={1250} reste={reste} />
          <WC x={X} />
          <Perso p={place} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
          {f >= s2 - 10 && (
            <g transform={`translate(540 ${470 + (1 - kN) * -260})`} opacity={Math.min(1, kN * 2)}>
              <rect x={-410} y={-10} width={820} height={190} rx={36} fill="#F6F7FB" opacity={0.97} />
              <rect x={-380} y={20} width={64} height={64} rx={16} fill="#5E6472" />
              <text x={-348} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF">C</text>
              <text x={-296} y={50} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#7A7E8C" letterSpacing={1}>MESSAGES · CHEF</text>
              <text x={-296} y={90} fontFamily={FONT} fontWeight={900} fontSize={34} fill={NOIR}>Chef</text>
              <text x={-380} y={150} fontFamily={FONT} fontWeight={900} fontSize={54} fill={NOIR}>Courage !!</text>
            </g>
          )}
          <Pop f={f - deux} x={300} y={980} text="48 H" color={ROUGE} size={96} dur={46} rot={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Excuse n°2 : Léo ———

export const Leo: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const annule = mot(p, "s04", 3);
  const meme = mot(p, "s04b", 4);
  const douze = mot(p, "s04c", 0);
  const finS = d - 6;
  const dates = ["Sam. 12/01", "Ven. 02/02", "Sam. 23/03", "Sam. 27/04", "Ven. 24/05", "Sam. 22/06", "Sam. 20/07", "Ven. 30/08", "Sam. 21/09", "Sam. 19/10", "Ven. 15/11", "Sam. 21/12"];
  // Le premier message arrive sur « l'anniversaire » ; les onze autres s'empilent jusqu'à la fin du plan.
  const t0 = meme + 2;
  const pas = Math.max(2, (finS - (douze - 4)) / 11);
  const msgs: Msg[] = [
    { t: annule - 2, de: "moi", lignes: ["Soirée chez moi", "samedi ?"], heure: "18:30 ✓✓" },
    ...dates.map((h, i): Msg => ({ t: i === 0 ? t0 : douze - 4 + i * pas, de: "lui", lignes: ["Désolé, c'est l'anniv'", "de ma grand-mère"], gateau: true, heure: h })),
  ];
  const n = msgs.filter((m) => m.de === "lui" && f >= m.t).length;
  const leo: Place = { x: 900, y: 1760, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [douze, P.telHaut]], 200), breathe(f)) };
  const exprLeo = exprAt(f, [[0, { ...E.sournois, look: { x: 0.5, y: 0.4 } }], [meme, { ...E.gene, look: { x: 0.4, y: 0.3 } }], [douze + 10, { ...E.fouRire }]]);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 50%">
        <Svg>
          <GrandTel id="leo" x={430} y={935} w={540} h={690} rot={-3} k={ressort(f - 2, 200, 13)}>
            <Conv w={540} h={690} f={f} nom="LÉO" couleur="#C8413B" lettre="L" msgs={msgs} />
          </GrandTel>
          <Pastille x={540} y={500} text={`SOIRÉES ANNULÉES : ${n}`} color={n >= 12 ? ROUGE : JAUNE} k={ressort(f - meme, 260, 12)} fs={46} />
          <Perso p={leo} look={LEO} expr={exprLeo} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Alors sa grand-mère a fêté douze anniversaires. Elle a pris douze ans en un an. »
const Bougie: React.FC<{ x: number; y: number; chiffre: string; f: number; allume: boolean }> = ({ x, y, chiffre, f, allume }) => (
  <g transform={`translate(${x} ${y})`}>
    <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#7FE3F0" stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke fill">{chiffre}</text>
    <rect x={-3} y={-128} width={6} height={22} fill={NOIR} />
    {allume && (
      <g transform={`translate(0 ${-134}) scale(${1 + Math.sin(f / 2) * 0.08} ${1 + Math.cos(f / 3) * 0.1})`}>
        <ellipse cx={0} cy={-6} rx={30} ry={40} fill={JAUNE} opacity={0.25} />
        <path d="M 0 -40 Q 16 -12 0 4 Q -16 -12 0 -40 Z" fill="#FFB43A" />
        <path d="M 0 -24 Q 7 -8 0 0 Q -7 -8 0 -24 Z" fill="#FFF2B0" />
      </g>
    )}
  </g>
);

export const Mamie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const fete = mot(p, "s04d", 4);
  const douze = mot(p, "s04d", 5);
  const s2 = p.s.s04e ?? d;
  const pris = mot(p, "s04e", 2);
  const an = mot(p, "s04e", 6);
  const tA = fete - 2;
  const tB = pris + 6;
  const age = Math.round(lin(f, tA, tB, 78, 90));
  const pas = (tB - tA) / 12;
  const souffle = f >= tA && f < tB && (f - tA) % pas < pas * 0.35;
  const vieux = lin(f, tA, tB);
  const pose = withLean(poseAt(f, FPS, [[0, P.croise], [douze, P.croise], [s2, P.canne]], 160), breathe(f, 0.8));
  const place: Place = { x: 270, y: 1600, scale: 1.0, facing: 1, pose };
  const expr = exprAt(f, [[0, { ...E.joie }], [douze + 6, E.choc], [s2 + 4, E.rage]]);
  const main = jointWorld(place, "handFront");
  const leo: Place = { x: 920, y: 1720, scale: 0.8, facing: -1, pose: withLean(P.gene, breathe(f + 9)) };
  const exprLeo = exprAt(f, [[0, { ...E.gene, look: { x: -0.4, y: 0 } }], [an, { ...E.panique }]]);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 55%">
        <Svg>
          <Perso p={place} look={mamie(vieux)} expr={souffle ? { ...expr, mouth: "o" } : expr} blink={blinkAt(f, 2)} shadow={false} tete={<><Lunettes /><ChapeauFete /></>} />
          {f >= s2 && <line x1={main.x} y1={main.y} x2={main.x + 18} y2={place.y} stroke="#6A4A32" strokeWidth={14} strokeLinecap="round" />}
          {f >= s2 && <path d={`M ${main.x} ${main.y} Q ${main.x - 6} ${main.y - 34} ${main.x - 34} ${main.y - 30}`} stroke="#6A4A32" strokeWidth={14} fill="none" strokeLinecap="round" />}
          {/* table et gâteau */}
          <rect x={120} y={1270} width={840} height={30} rx={8} fill="#7A5440" />
          <rect x={120} y={1300} width={840} height={420} fill="#5A3E30" opacity={0.95} />
          <rect x={460} y={1150} width={420} height={120} rx={20} fill="#F0A8C0" />
          <rect x={460} y={1150} width={420} height={34} rx={14} fill="#FFFFFF" />
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={500 + i * 68} cy={1218} r={10} fill={["#7FE3F0", JAUNE, "#E8728A"][i % 3]} />)}
          <Bougie x={615} y={1150} chiffre={String(age)[0]} f={f} allume={!souffle} />
          <Bougie x={730} y={1150} chiffre={String(age)[1]} f={f} allume={!souffle} />
          {Array.from({ length: 12 }, (_, i) => (
            <Pop key={i} f={f - tA - i * pas} x={i % 2 ? 900 : 540} y={900} text="+1 AN" color={JAUNE} size={58} dur={Math.max(14, pas * 1.4)} rot={i % 2 ? 8 : -8} />
          ))}
          <Perso p={leo} look={LEO} expr={exprLeo} blink={blinkAt(f, 5)} shadow={false} />
          <Pastille x={540} y={500} text={`MAMIE : ${age} ANS`} color={age >= 90 ? ROUGE : JAUNE} k={ressort(f - 2, 260, 12)} fs={52} />
        </Svg>
      </Camera>
      {f >= pris && <Tampon f={f - pris} text="+12 ANS EN 1 AN" color={ROUGE} x={560} y={700} angle={-6} size={70} />}
    </AbsoluteFill>
  );
};

// ——— Excuse n°3 : le dossier ———

const Chemise: React.FC<{ vide?: boolean }> = ({ vide }) => (
  <g>
    <rect x={-80} y={-60} width={160} height={120} rx={8} fill="#E8B84A" stroke="#9A7420" strokeWidth={4} />
    <rect x={-80} y={-74} width={60} height={20} rx={6} fill="#E8B84A" stroke="#9A7420" strokeWidth={4} />
    <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#6A4A10">DOSSIER</text>
    {vide && <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={ROUGE}>0 PAGE</text>}
  </g>
);

// Chien de profil tourné vers la gauche ; (x, y) = sol.
const Chien: React.FC<{ x: number; y: number; s?: number; f: number; gueule?: React.ReactNode }> = ({ x, y, s = 1, f, gueule }) => {
  const queue = Math.sin(f / 2) * 18;
  const corps = (fill: string) => (
    <g fill={fill} stroke={fill}>
      <ellipse cx={0} cy={-170} rx={130} ry={62} />
      {[-90, -50, 60, 100].map((lx, i) => <line key={i} x1={lx} y1={-150} x2={lx + (i % 2 ? 6 : -6)} y2={-6} strokeWidth={26} strokeLinecap="round" />)}
      <path d={`M 120 -190 Q ${190 + queue} -260 ${170 + queue} -320`} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M -100 -190 L -150 -260" strokeWidth={60} strokeLinecap="round" />
      <circle cx={-170} cy={-280} r={66} />
      <ellipse cx={-238} cy={-262} rx={52} ry={34} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={160} ry={16} fill="#000" opacity={0.28} />
      <g transform="translate(10 -8)">{corps(C.lisereFroid)}</g>
      {corps(C.silhouette)}
      <path d="M -150 -330 Q -100 -330 -110 -250 Q -130 -260 -150 -330 Z" fill="#2A2A34" />
      <ellipse cx={-282} cy={-272} rx={14} ry={11} fill="#0B0B10" />
      <ellipse cx={-190} cy={-300} rx={13} ry={16} fill={C.visage} />
      <circle cx={-194} cy={-298} r={6} fill="#0B0B10" />
      <path d="M -250 -236 Q -252 -206 -236 -204 Q -226 -206 -228 -236 Z" fill="#E8728A" />
      {gueule && <g transform="translate(-250 -236)">{gueule}</g>}
    </g>
  );
};

const Cravate: React.FC = () => (
  <g transform="rotate(70)">
    <path d="M -10 -6 L 10 -6 L 16 60 L 0 80 L -16 60 Z" fill="#B8333A" />
    <path d="M -12 -18 L 12 -18 L 8 -4 L -8 -4 Z" fill="#9A262C" />
  </g>
);

// Cache la cravate du costume une fois mangée (même géométrie que le costume du rig, buste à peu près droit).
const SansCravate: React.FC<{ p: Place }> = ({ p }) => {
  const sh = jointWorld(p, "shoulder");
  const k = p.scale;
  const fx = p.facing ?? 1;
  return (
    <g transform={`translate(${sh.x} ${sh.y}) scale(${k * fx} ${k}) rotate(${p.pose.lean})`}>
      <path d="M -38 -6 L 38 -6 L 0 100 Z" fill="#E9E6DF" />
      <path d="M -15 98 L 15 98 L 15 130 L -15 130 Z" fill="#5E6472" />
      <path d="M -6 30 Q 0 40 6 30" stroke="#B8333A" strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  );
};

const BUREAU_SOL = 1660;

const Table: React.FC = () => (
  <g>
    <rect x={160} y={1340} width={560} height={26} rx={6} fill="#6A5040" />
    <rect x={180} y={1366} width={22} height={BUREAU_SOL - 1366} fill="#4A3426" />
    <rect x={678} y={1366} width={22} height={BUREAU_SOL - 1366} fill="#4A3426" />
  </g>
);

export const Dossier: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const reclame = mot(p, "s05", 2);
  const jamais = mot(p, "s05", 8);
  const s2 = p.s.s05b ?? d;
  const paniques = mot(p, "s05b", 1);
  const mon = mot(p, "s05b", 2);
  const toi: Place = { x: 290, y: BUREAU_SOL, scale: 0.92, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [reclame + 4, P.gene], [paniques, P.surpris], [mon + 4, P.pointe]], 220), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.inquiet, look: { x: 0.6, y: -0.2 } }], [jamais, E.gene], [paniques, E.panique]]);
  const patron: Place = { x: 830, y: BUREAU_SOL, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.croise], [reclame, P.reclame], [s2 + 6, P.croise]], 220), breathe(f, 0.8)) };
  const exprP = exprAt(f, [[0, E.concentre], [reclame, E.rage], [mon + 6, { ...E.sournois, browTilt: 22 }]]);
  return (
    <AbsoluteFill>
      <Bureau floorY={BUREAU_SOL} blur={14} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 55%" shake={f >= paniques && f < paniques + 10 ? 8 : 0}>
        <Svg>
          <Table />
          <g transform={`translate(440 1300) rotate(-4)`}><Chemise vide /></g>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <Perso p={patron} look={PATRON} expr={exprP} blink={blinkAt(f, 4)} />
          {f >= reclame && f < s2 && (
            <g transform={`translate(760 700) scale(${ressort(f - reclame, 260, 12)})`}>
              <rect x={-230} y={-70} width={460} height={140} rx={40} fill={CREME} />
              <path d="M 60 66 L 110 140 L 120 66 Z" fill={CREME} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={NOIR}>LE DOSSIER ?</text>
            </g>
          )}
          {f >= mon && (
            <g transform={`translate(380 720) scale(${ressort(f - mon, 260, 12)}) rotate(-3)`}>
              <rect x={-320} y={-70} width={640} height={140} rx={40} fill="#FFFFFF" stroke={CYAN} strokeWidth={6} />
              <path d={`M -80 66 L -130 140 L -20 66 Z`} fill="#FFFFFF" />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={NOIR}>Mon chien l'a mangé !</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Tu n'as pas de chien. Un chien apparaît. Il mange le dossier. Puis la cravate du patron. »
export const ChienPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pas = mot(p, "s05c", 2);
  const s2 = p.s.s05d ?? d;
  const apparait = mot(p, "s05d", 2);
  const mange = mot(p, "s05d", 4);
  const cravate = mot(p, "s05d", 9);
  const tPouf = apparait - 4;
  const apres = f >= tPouf + 3;
  const mangeD = f >= mange + 4;
  const mangeC = f >= cravate + 4;
  // Le chien saute du dossier (au sol) au patron.
  const saut = lin(f, cravate - 6, cravate + 4);
  const cx = 560 + saut * 140;
  const cy = BUREAU_SOL - Math.sin(saut * Math.PI) * 260;
  const toi: Place = { x: 230, y: BUREAU_SOL, scale: 0.88, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.haussement], [tPouf, P.recule], [mange + 10, P.gene]], 220), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.gene, look: { x: -0.6, y: -0.2 } }], [tPouf + 2, E.ebahi], [mange + 8, E.gene], [cravate + 6, E.panique]]);
  const patron: Place = { x: 860, y: BUREAU_SOL, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.croise], [tPouf + 2, P.recule], [cravate + 4, P.surpris]], 220), 0) };
  const exprP = exprAt(f, [[0, { ...E.sournois, browTilt: 22 }], [tPouf + 2, E.choc], [cravate + 6, E.panique], [cravate + 24, E.rage]]);
  const kPouf = lin(f, tPouf, tPouf + 14);
  const feuilles = f - mange - 4;
  return (
    <AbsoluteFill>
      <Bureau floorY={BUREAU_SOL} blur={14} />
      <Camera f={f} d={d} from={1.04} to={1.0} origin="55% 60%" shake={f >= cravate + 2 && f < cravate + 12 ? 10 : 0}>
        <Svg>
          <Table />
          {!mangeD && <g transform={`translate(440 1300) rotate(-4)`}><Chemise vide /></g>}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <Perso p={patron} look={PATRON} expr={exprP} blink={blinkAt(f, 4)} />
          {mangeC && <SansCravate p={patron} />}
          {!apres && f >= pas && (
            <g opacity={0.7}>
              <g transform={`translate(560 ${BUREAU_SOL}) scale(0.62)`} opacity={0.5}>
                <ellipse cx={0} cy={-170} rx={130} ry={62} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="20 14" />
                <circle cx={-170} cy={-280} r={66} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="20 14" />
              </g>
              <text x={530} y={1430} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#FFFFFF" opacity={0.8}>?</text>
            </g>
          )}
          {apres && (
            <Chien x={cx} y={cy} s={0.62} f={f}
              gueule={mangeC ? <Cravate /> : mangeD && f < cravate - 6 ? <g transform="rotate(-10)"><rect x={-40} y={-10} width={70} height={46} rx={4} fill="#F4F4F8" /></g> : undefined} />
          )}
          {kPouf > 0 && kPouf < 1 && Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            const r = 40 + kPouf * 200;
            return <circle key={i} cx={560 + Math.cos(a) * r} cy={BUREAU_SOL - 140 + Math.sin(a) * r * 0.6} r={70 * (1 - kPouf) + 20} fill="#F4F4F8" opacity={1 - kPouf} />;
          })}
          {feuilles >= 0 && feuilles < 50 && Array.from({ length: 8 }, (_, i) => {
            const vx = (random(`fx${i}`) - 0.5) * 22;
            const vy = -14 - random(`fy${i}`) * 12;
            const x = 470 + vx * feuilles;
            const y = 1320 + vy * feuilles + 0.6 * feuilles * feuilles;
            return <rect key={i} x={x - 30} y={y - 40} width={60} height={80} rx={4} fill="#F4F4F8" stroke="#9BA3B5" strokeWidth={3}
              transform={`rotate(${feuilles * (8 + i * 3)} ${x} ${y})`} opacity={lin(feuilles, 36, 50, 1, 0)} />;
          })}
          <Pop f={f - mange - 2} x={600} y={1000} text="CROC" color={JAUNE} size={90} dur={30} rot={-8} />
          <Pop f={f - cravate - 2} x={760} y={900} text="SCRATCH" color={ROUGE} size={80} dur={34} rot={8} />
          <Pastille x={540} y={520} text={apres ? "CHIENS : 1" : "CHIENS : 0"} color={apres ? VERT : "#9BA3B5"} k={ressort(f - pas + 4, 260, 12)} fs={50} />
        </Svg>
      </Camera>
      <Flash f={f - tPouf} dur={4} />
    </AbsoluteFill>
  );
};

// ——— « Une excuse, c'est un vœu » ———

export const Voeu: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const comprends = mot(p, "s06", 2);
  const excuse = mot(p, "s06", 4);
  const voeu = mot(p, "s06", 7);
  const toi: Place = { x: 540, y: 1780, scale: 1.1, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [comprends, P.pointe], [voeu + 4, P.fier]], 200), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.3, y: -0.6 } }], [comprends, { ...E.sournois, look: { x: 0.3, y: -0.6 } }], [voeu + 4, E.fier]]);
  const kE = ressort(f - excuse, 260, 12);
  const kV = ressort(f - voeu, 220, 10);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(245,197,48,${0.1 + 0.18 * kV}) 0%, transparent 55%)` }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 45%">
        <Svg>
          {/* ampoule de l'idée */}
          {f >= comprends - 2 && (
            <g transform={`translate(540 ${560}) scale(${ressort(f - comprends + 2, 260, 10) * 0.9})`}>
              <circle r={70} fill={JAUNE} />
              <rect x={-30} y={60} width={60} height={40} rx={8} fill="#9BA3B5" />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <line key={i} x1={Math.cos(a) * 92} y1={Math.sin(a) * 92} x2={Math.cos(a) * 128} y2={Math.sin(a) * 128} stroke={JAUNE} strokeWidth={10} strokeLinecap="round" />;
              })}
            </g>
          )}
          <BulleExcuse x={300} y={860} w={360} h={140} texte="EXCUSE" fs={56} vrai={1} k={kE} />
          {kE > 0.5 && <text x={540} y={884} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#FFFFFF" opacity={Math.min(1, (kE - 0.5) * 2)}>=</text>}
          {kV > 0.01 && (
            <g transform={`translate(800 860) scale(${kV}) rotate(${(1 - kV) * 40})`}>
              <path d="M 0 -130 L 34 -42 L 128 -40 L 54 18 L 80 110 L 0 56 L -80 110 L -54 18 L -128 -40 L -34 -42 Z" fill={JAUNE} stroke="#FFF2B0" strokeWidth={8} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={NOIR}>VŒU</text>
            </g>
          )}
          <Etincelles f={f - voeu} x={800} y={860} r={200} n={10} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le repas de famille ———

export const Maman: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const invite = mot(p, "s06b", 3);
  const s2 = p.s.s06c ?? d;
  const parfaite = mot(p, "s06c", 3);
  const desole = mot(p, "s06c", 4);
  const msgs: Msg[] = [
    { t: invite - 4, de: "lui", lignes: ["Repas de famille", "dimanche, 12 h !", "Tout le monde vient."], heure: "Ven. 19:40" },
    { t: desole - 2, de: "moi", lignes: ["Désolé maman,", "j'ai gagné au loto."], tape: 1.0, heure: "19:41 ✓✓" },
  ];
  const toi: Place = { x: 900, y: 1760, scale: 0.95, facing: -1, pose: withLean(P.tel, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...BLASE }], [invite + 4, { ...E.inquiet, look: { x: 0.4, y: 0.4 } }], [s2, { ...E.concentre, look: { x: 0.5, y: 0.2 } }], [parfaite, { ...E.sournois, mouth: "sourire", look: { x: 0.4, y: 0.4 } }]]);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 50%">
        <Svg>
          <GrandTel id="maman" x={430} y={935} w={540} h={690} rot={-3} k={ressort(f - 2, 200, 13)}>
            <Conv w={540} h={690} f={f} nom="MAMAN" couleur="#E8728A" lettre="M" msgs={msgs} />
          </GrandTel>
          <Pastille x={540} y={500} text={f >= parfaite ? "L'EXCUSE PARFAITE" : "REPAS DE FAMILLE"} color={f >= parfaite ? VERT : JAUNE} k={ressort(f - invite + 4, 260, 12)} fs={46} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// « Ding. Ton ticket vaut dix millions. »
export const Loto: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ticket = mot(p, "s06d", 2);
  const dix = mot(p, "s06d", 4);
  const kT = ressort(f - 1, 180, 12);
  const gratte = lin(f, ticket, dix + 2);
  const toi: Place = { x: 540, y: 1840, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.surpris], [dix + 4, P.bras]], 200), breathe(f)) };
  const expr = exprAt(f, [[0, E.ebahi], [dix + 6, E.fier]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(47,179,87,0.25) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 45%" shake={f >= dix && f < dix + 8 ? 8 : 0}>
        <Svg>
          {f >= dix && Array.from({ length: 18 }, (_, i) => {
            const g = f - dix;
            const x = random(`bx${i}`) * 1080;
            const y = -120 + g * (9 + random(`bv${i}`) * 6) - random(`by${i}`) * 500;
            return (
              <g key={i} transform={`translate(${x + Math.sin(g / 8 + i) * 30} ${y}) rotate(${g * 4 + i * 30})`}>
                <rect x={-60} y={-30} width={120} height={60} rx={6} fill="#5DBE7A" stroke="#2F7C47" strokeWidth={4} />
                <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#1E5A32">€</text>
              </g>
            );
          })}
          <g transform={`translate(540 860) rotate(-4) scale(${kT})`}>
            <rect x={-380} y={-230} width={760} height={460} rx={24} fill="#F4ECDB" stroke="#C9A24A" strokeWidth={8} />
            <rect x={-380} y={-230} width={760} height={90} rx={24} fill={ROUGE} />
            <rect x={-380} y={-170} width={760} height={30} fill={ROUGE} />
            <text x={0} y={-168} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#FFFFFF" letterSpacing={6}>SUPER LOTO</text>
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={`translate(${-300 + (i % 5) * 150} ${-80 + Math.floor(i / 5) * 70})`}>
                <circle r={28} fill={[3, 7, 12, 21, 34].includes([3, 7, 9, 12, 18, 21, 27, 34, 40, 45][i]) ? JAUNE : "#FFFFFF"} stroke="#9A7420" strokeWidth={3} />
                <text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={NOIR}>{[3, 7, 9, 12, 18, 21, 27, 34, 40, 45][i]}</text>
              </g>
            ))}
            <rect x={-330} y={80} width={660} height={120} rx={14} fill="#FFFFFF" stroke="#C9A24A" strokeWidth={4} />
            <text x={0} y={166} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={VERT}>10 000 000 €</text>
            {/* zone à gratter */}
            <rect x={-330 + 660 * gratte} y={80} width={660 * (1 - gratte)} height={120} rx={14} fill="#B8BEC8" />
          </g>
          <Pop f={f} x={830} y={560} text="DING !" color={JAUNE} size={96} dur={36} rot={8} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
      {f >= dix + 2 && <Confettis f={f - dix - 2} n={50} burst={{ x: 540, y: 860 }} />}
      <Tampon f={f - dix - 4} text="GAGNANT" color={VERT} x={760} y={600} angle={-10} size={76} />
    </AbsoluteFill>
  );
};

// « Ta mère répond : Génial ! Alors c'est toi qui invites toute la famille. »
export const Reponse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const s2 = p.s.s07b ?? d;
  const toi2 = mot(p, "s07b", 3);
  const famille = mot(p, "s07b", 6);
  const msgs: Msg[] = [
    { t: -60, de: "moi", lignes: ["Désolé maman,", "j'ai gagné au loto."], heure: "19:41 ✓✓" },
    { t: s2, de: "lui", lignes: ["Génial !!! Alors", "c'est toi qui invites", "toute la famille !"], heure: "19:41" },
  ];
  const toi: Place = { x: 900, y: 1760, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [famille + 4, P.recule]], 220), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.fier, look: { x: 0.4, y: 0.4 } }], [toi2, { ...E.choc, look: { x: 0.4, y: 0.4 } }], [famille + 4, E.panique]]);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 50%" shake={f >= famille + 4 && f < famille + 12 ? 8 : 0}>
        <Svg>
          <GrandTel id="maman2" x={430} y={935} w={540} h={690} rot={-3}>
            <Conv w={540} h={690} f={f} nom="MAMAN" couleur="#E8728A" lettre="M" msgs={msgs} ecrit={[0, s2]} sous={f < s2 ? "écrit…" : "en ligne"} />
          </GrandTel>
          <Pastille x={540} y={500} text="47 INVITÉS" color={ROUGE} k={ressort(f - famille - 2, 260, 12)} fs={50} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— « Quarante-sept cousins. Dans ton salon. » ———

const COUSINS: { look: Look; x: number; y: number; s: number; face: 1 | -1 }[] = [
  { look: { outfit: "pull", rims: RIM_FROID }, x: 80, y: 1500, s: 0.5, face: 1 },
  { look: { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#5A3A2A", style: "carre" } }, x: 210, y: 1490, s: 0.48, face: 1 },
  { look: { outfit: "sweatVert", rims: RIM_FROID }, x: 350, y: 1480, s: 0.46, face: -1 },
  { look: { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#CFCFD6", style: "chignon" } }, x: 730, y: 1480, s: 0.46, face: 1 },
  { look: { outfit: "costume", rims: RIM_FROID }, x: 870, y: 1490, s: 0.48, face: -1 },
  { look: { outfit: "pyjamaRose", rims: RIM_FROID, cheveux: { couleur: "#3A2A22", style: "queue" } }, x: 1000, y: 1500, s: 0.5, face: -1 },
  { look: { outfit: "sweatRouge", rims: RIM_FROID }, x: 140, y: 1640, s: 0.62, face: 1 },
  { look: { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#2A2026", style: "queue" } }, x: 310, y: 1660, s: 0.64, face: 1 },
  { look: { outfit: "pull", rims: RIM_FROID, cheveux: { couleur: "#6A3A26", style: "carre" } }, x: 780, y: 1660, s: 0.64, face: -1 },
  { look: { outfit: "blouse", rims: RIM_FROID }, x: 950, y: 1640, s: 0.62, face: -1 },
];

export const Cousins: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const salon = mot(p, "s07c", 4);
  const n = Math.round(lin(f, 0, salon, 0, 47));
  const toi: Place = { x: 540, y: 1780, scale: 0.85, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.surpris], [salon, P.bras]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, E.panique], [salon + 6, E.sanglots]]);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 60%">
        <Svg>
          <g transform="translate(540 1900) scale(1.35) translate(-540 -1900)">
          {/* le reste des 47 : têtes au fond */}
          {Array.from({ length: 26 }, (_, i) => {
            const t = (i / 26) * (salon - 4);
            if (f < t) return null;
            const x = 40 + (i % 13) * 82 + (Math.floor(i / 13) % 2) * 40;
            const y = 1150 + Math.floor(i / 13) * 70 + (random(`hy${i}`) - 0.5) * 30;
            return (
              <g key={i} transform={`translate(${x} ${y + Math.sin(f / 5 + i) * 4})`}>
                <circle r={42} fill={C.lisereFroid} transform="translate(5 -4)" />
                <circle r={42} fill={C.silhouette} />
                <rect x={-26} y={36} width={52} height={80} rx={20} fill={["#C8413B", "#3E9A5A", "#D49A2E", "#7A5A9E", "#5E6472"][i % 5]} />
                {i % 4 === 0 && <g transform="scale(0.45)"><ChapeauFete c={["#E8728A", "#7FE3F0", JAUNE][i % 3]} /></g>}
              </g>
            );
          })}
          {COUSINS.map((c, i) => {
            const t = 2 + (i / COUSINS.length) * (salon - 6);
            const k = ressort(f - t, 260, 12);
            if (k <= 0.01) return null;
            const pl: Place = { x: c.x, y: c.y + (1 - k) * 200, scale: c.s, facing: c.face, pose: withLean(i % 3 === 0 ? P.bras : i % 3 === 1 ? P.croise : P.debout, breathe(f + i * 5)) };
            return <Perso key={i} p={pl} look={c.look} expr={i % 2 ? E.joie : E.fouRire} blink={blinkAt(f, i)} shadow={false} tete={i % 3 === 0 ? <ChapeauFete /> : undefined} />;
          })}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
          </g>
          <Pastille x={540} y={520} text={`COUSINS : ${n}`} color={n >= 47 ? ROUGE : JAUNE} k={ressort(f - 1, 260, 12)} fs={54} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : « Désolé maman. J'ai la gastro. » puis les toilettes, au cadrage exact de l'ouverture ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ecris = mot(p, "s08", 7);
  const desole = mot(p, "s08", 8);
  const jai = mot(p, "s08", 10);
  const coupe = jai - 2;
  if (f >= coupe) {
    // Toilettes : se fige sur la première image de la vidéo à la dernière image.
    const g = f - (d - 1);
    return (
      <AbsoluteFill>
        <Camera f={f - coupe} d={d - 1 - coupe} from={1.03} to={1.0} origin="45% 55%" shake={3}>
          <ScWC f={g} vrai={1000} tampon={false} />
        </Camera>
      </AbsoluteFill>
    );
  }
  const msgs: Msg[] = [
    { t: -90, de: "lui", lignes: ["Génial !!! Alors", "c'est toi qui invites", "toute la famille !"], heure: "19:41" },
    { t: desole - 2, de: "moi", lignes: ["Désolé maman.", "J'ai la gastro…"], tape: 1.2, heure: "19:43 ✓✓" },
  ];
  const toi: Place = { x: 880, y: 1760, scale: 0.95, facing: -1, pose: withLean(P.tel, breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.sanglots }], [ecris - 6, { ...E.sournois, look: { x: 0.4, y: 0.4 } }], [desole + 10, { ...E.sournois, lid: 0.7, mouth: "sourire", look: { x: 0.4, y: 0.4 } }]]);
  return (
    <AbsoluteFill>
      <Salon blur={22} />
      <Svg>
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i} transform={`translate(${40 + i * 82} ${1180 + (i % 2) * 40 + Math.sin(f / 5 + i) * 4})`} opacity={0.6} style={{ filter: "blur(6px)" }}>
            <circle r={42} fill={C.silhouette} />
            <rect x={-26} y={36} width={52} height={80} rx={20} fill={["#C8413B", "#3E9A5A", "#D49A2E", "#7A5A9E", "#5E6472"][i % 5]} />
          </g>
        ))}
      </Svg>
      <Camera f={f} d={coupe} from={1} to={1.06} origin="45% 50%">
        <Svg>
          <GrandTel id="fin" x={430} y={935} w={540} h={690} rot={-3}>
            <Conv w={540} h={690} f={f} nom="MAMAN" couleur="#E8728A" lettre="M" msgs={msgs} />
          </GrandTel>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} held={<Telephone s={1.2} />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
