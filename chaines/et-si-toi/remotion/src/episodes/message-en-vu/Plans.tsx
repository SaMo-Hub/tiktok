import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Cuisine } from "../../decor/Cuisine";
import { Rue } from "../../decor/Rue";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Svg } from "../../ui/Outils";
import { touffe } from "./cheveux";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const doux = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const VERT = C.plus;
const R = BONES.headR;
const SOL = 1560;
const BRUN = "#7A4A2C";
const BRUN_CLAIR = "#9C6540";

// ——— Cheveux (la règle de l'épisode) ———

const pol = (r: number, a: number) => ({ x: r * Math.cos((a * Math.PI) / 180), y: -r * Math.sin((a * Math.PI) / 180) });
const ANGLES = Array.from({ length: 12 }, (_, i) => 44 + i * 11.6);
// Ordre de chute : la frange recule, puis un trou au sommet, puis le reste.
const ORDRE = [0, 1, 2, 3, 6, 7, 5, 8, 4, 9, 10, 11];

const Meche: React.FC<{ a: number; c: string }> = ({ a, c }) => {
  const p1 = pol(R * 0.86, a - 7);
  const p2 = pol(R * 1.06, a - 7);
  const c1 = pol(R * 1.3, a - 4);
  const tip = pol(R * 1.42, a + 6);
  const c2 = pol(R * 1.14, a + 9);
  const p3 = pol(R * 1.05, a + 8);
  const p4 = pol(R * 0.86, a + 8);
  return <path d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} Q ${c1.x} ${c1.y} ${tip.x} ${tip.y} Q ${c2.x} ${c2.y} ${p3.x} ${p3.y} L ${p4.x} ${p4.y} Z`} fill={c} />;
};

// Reflet d'un crâne chauve (boule de bowling).
const Brille: React.FC<{ eclat?: number }> = ({ eclat = 0 }) => (
  <g>
    <ellipse cx={-R * 0.12} cy={-R * 0.7} rx={R * 0.36} ry={R * 0.11} fill="#FFFFFF" opacity={0.5} transform={`rotate(-18 ${-R * 0.12} ${-R * 0.7})`} />
    <circle cx={R * 0.3} cy={-R * 0.76} r={R * 0.06} fill="#FFFFFF" opacity={0.6} />
    {eclat > 0.01 && (
      <g transform={`translate(${-R * 0.1} ${-R * 1.0}) scale(${eclat}) rotate(${eclat * 40})`}>
        <path d="M 0 -60 L 12 -12 L 60 0 L 12 12 L 0 60 L -12 12 L -60 0 L -12 -12 Z" fill="#FFFFFF" />
      </g>
    )}
  </g>
);

// Chevelure du héros (repère de la tête) : k = part restante (0 à 1).
const Coiffe: React.FC<{ k: number; eclat?: number }> = ({ k, eclat }) => {
  const enleve = Math.round((1 - k) * ANGLES.length);
  const parties = new Set(ORDRE.slice(0, enleve));
  return (
    <g>
      {k < 0.5 && <Brille eclat={eclat} />}
      {ANGLES.map((a, i) => (parties.has(i) ? null : <Meche key={i} a={a} c={i % 2 ? BRUN : BRUN_CLAIR} />))}
    </g>
  );
};

// Brushing de ta mère : un nuage de cheveux sur le haut et l'arrière du crâne.
const Brushing: React.FC<{ f: number }> = ({ f }) => {
  const bosses = Array.from({ length: 9 }, (_, i) => 30 + i * 22);
  return (
    <g>
      {bosses.map((a, i) => {
        const c = pol(R * 1.08, a);
        return <circle key={i} cx={c.x} cy={c.y} r={R * (0.42 + 0.06 * Math.sin(i * 1.7))} fill={i % 2 ? "#8A5232" : "#A0623C"} />;
      })}
      <path d={`M ${pol(R * 0.88, 26).x} ${pol(R * 0.88, 26).y} A ${R * 0.88} ${R * 0.88} 0 0 0 ${pol(R * 0.88, 214).x} ${pol(R * 0.88, 214).y} L ${pol(R * 1.2, 214).x} ${pol(R * 1.2, 214).y} A ${R * 1.2} ${R * 1.2} 0 0 1 ${pol(R * 1.2, 26).x} ${pol(R * 1.2, 26).y} Z`} fill="#94583A" />
      {[0, 1, 2].map((i) => {
        const a = 70 + i * 45;
        const c = pol(R * 1.35, a);
        const s = 0.5 + 0.5 * Math.sin(f / 5 + i * 2);
        return <path key={i} transform={`translate(${c.x} ${c.y}) scale(${0.25 + 0.2 * s})`} d="M 0 -60 L 12 -12 L 60 0 L 12 12 L 0 60 L -12 12 L -60 0 L -12 -12 Z" fill="#FFF4D8" />;
      })}
    </g>
  );
};

// Casquette de Léo (repère de la tête, visage vers +x).
const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);

// Un cheveu qui tombe en tournoyant (f = frames depuis le départ).
const Cheveu: React.FC<{ f: number; x: number; y: number; seed: number; dur?: number; dist?: number; s?: number }> = ({
  f, x, y, seed, dur = 40, dist = 420, s = 1,
}) => {
  if (f < 0 || f > dur) return null;
  const t = f / dur;
  const yy = y + dist * (t * 0.6 + t * t * 0.4);
  const xx = x + Math.sin(f / 5 + seed * 7) * 36 * Math.min(1, t * 3);
  const rot = Math.sin(f / 7 + seed * 3) * 60;
  return (
    <g transform={`translate(${xx} ${yy}) rotate(${rot}) scale(${s})`} opacity={interpolate(t, [0, 0.08, 0.8, 1], [0, 1, 1, 0])}>
      <path d="M 0 -34 q 16 17 0 34 q -16 17 0 34" stroke={BRUN_CLAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

// Pluie de cheveux depuis une tête (un départ toutes les « pas » frames entre a et b).
const Pluie: React.FC<{ f: number; a: number; b: number; x: number; y: number; pas?: number; s?: number; dist?: number }> = ({ f, a, b, x, y, pas = 3, s = 1, dist = 420 }) => {
  const n = Math.max(0, Math.floor((b - a) / pas));
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t0 = a + i * pas;
        return <Cheveu key={i} f={f - t0} x={x + (random(`px${i}`) - 0.5) * 160 * s} y={y - random(`py${i}`) * 60 * s} seed={i} s={s} dist={dist} />;
      })}
    </>
  );
};

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID };
const CRUSH: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#B8692E", style: "carre" } };
const MAMAN: Look = { outfit: "pull", rims: RIM_FROID };

const P = {
  debout: POSES.debout,
  tel: { ...POSES.debout, lean: 2, head: 14, armBack: [-14, 8], armFront: [34, 110] },
  telHaut: { ...POSES.debout, lean: -2, head: 4, armBack: [-14, 8], armFront: [52, 96] },
  tend: { ...POSES.debout, lean: 8, head: 2, armBack: [-14, 8], armFront: [96, 8] },
  arrache: { ...POSES.debout, lean: 6, head: 4, armBack: [-14, 8], armFront: [150, 30] },
  tete: { ...POSES.debout, lean: -2, head: -4, armBack: [-170, 20], armFront: [170, -20] },
  casquette: { ...POSES.debout, lean: 2, head: 6, armBack: [-14, 8], armFront: [152, 52] },
  loupe: { ...POSES.debout, lean: 8, head: 6, armBack: [-14, 8], armFront: [70, 50] },
  croise: { ...POSES.debout, lean: -4, head: -4, armBack: [36, 104], armFront: [44, 100] },
  pointe: { ...POSES.pointe, head: -4 },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  assisTel: { ...POSES.assis, lean: -2, head: 14, armBack: [40, 50], armFront: [30, 108] },
  assisRage: { ...POSES.assis, lean: 6, head: 6, armBack: [60, 90], armFront: [40, 112] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const ECRAN: Expression = { eyes: "demi", lid: 0.4, browY: 0.02, browTilt: 0, mouth: "coin", look: { x: 0.6, y: 0.9 } };
const ESPOIR: Expression = { eyes: "rond", browY: -0.1, browTilt: -8, mouth: "sourire", look: { x: 0.6, y: 0 } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};
const teteDe = (p: Place) => jointWorld(p, "head");

// Téléphone tenu en main (repère de la main).
const Telephone: React.FC<{ s?: number; ecran?: string; lueur?: number }> = ({ s = 1, ecran = "#7FB8E8", lueur = 0.18 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={74} ry={64} fill={ecran} opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill={ecran} opacity={0.9} />
  </g>
);

const Loupe: React.FC = () => (
  <g transform="rotate(-30)">
    <rect x={-9} y={-10} width={18} height={70} rx={8} fill="#5A3B22" />
    <circle cx={0} cy={-62} r={52} fill="#BFE6F2" opacity={0.35} stroke="#D8DEE8" strokeWidth={12} />
    <path d="M -24 -82 Q -8 -96 12 -90" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);

// Texte qui s'envole (« −1 »).
const Gain: React.FC<{ f: number; x: number; y: number; text?: string; color?: string; size?: number }> = ({
  f, x, y, text = "−1", color = ROUGE, size = 56,
}) => {
  if (f < 0 || f > 30) return null;
  return (
    <text x={x} y={y - f * 3.5} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}
      stroke="#15131A" strokeWidth={10} paintOrder="stroke fill" opacity={interpolate(f, [0, 3, 22, 30], [0, 1, 1, 0])}>{text}</text>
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
      <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const Coeur: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#E8434B" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 12 C -22 -4 -28 -18 -18 -27 C -9 -34 0 -28 0 -19 C 0 -28 9 -34 18 -27 C 28 -18 22 -4 0 12 Z" fill={c} />
);

const Smiley: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill={JAUNE} stroke="#B8901A" strokeWidth={3} />
    <circle cx={-10} cy={-8} r={4.5} fill="#3A2A10" />
    <circle cx={10} cy={-8} r={4.5} fill="#3A2A10" />
    <path d="M -15 6 Q 0 22 15 6" stroke="#3A2A10" strokeWidth={4.5} fill="none" strokeLinecap="round" />
  </g>
);

// ——— Écran de conversation ———

type Bulle = {
  t: number; text?: string; moi?: boolean; photo?: boolean; auteur?: string; couleurAuteur?: string; systeme?: boolean;
  statut?: { text: string; t: number; color?: string };
  cote?: boolean; // statut à gauche de la bulle, sur la même ligne
};

const hauteurBulle = (b: Bulle) => (b.systeme ? 70 : b.photo ? 200 : 84) + (b.auteur ? 40 : 0) + (b.statut && !b.cote ? 44 : 0) + 18;

const Chat: React.FC<{ f: number; id: string; x: number; y: number; w: number; h: number; titre: string; sous?: string; avatar?: React.ReactNode; bulles: Bulle[]; fs?: number }> = ({
  f, id, x, y, w, h, titre, sous, avatar, bulles, fs = 40,
}) => {
  const x0 = x - w / 2;
  const y0 = y - h / 2;
  const head = 128;
  const zone = h - head - 20;
  // défilement automatique : la dernière bulle reste visible
  const total = bulles.reduce((acc, b) => acc + hauteurBulle(b) * Math.min(1, ressort(f - b.t, 220, 16)), 0);
  const scroll = Math.max(0, total - zone);
  let cy = y0 + head + 20 - scroll;
  return (
    <g>
      <rect x={x0 - 22} y={y0 - 22} width={w + 44} height={h + 44} rx={64} fill="#15171F" stroke="#9BA3B5" strokeWidth={8}
        style={{ filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.6))" }} />
      <rect x={x0} y={y0} width={w} height={h} rx={44} fill="#0E1118" />
      <defs><clipPath id={`zone-${id}`}><rect x={x0} y={y0 + head} width={w} height={h - head} rx={20} /></clipPath></defs>
      <g clipPath={`url(#zone-${id})`}>
        {bulles.map((b, i) => {
          const k = ressort(f - b.t, 240, 14);
          const hb = hauteurBulle(b);
          const top = cy;
          cy += hb * Math.min(1, ressort(f - b.t, 220, 16));
          if (k <= 0.01) return null;
          const yb = top + (b.auteur ? 40 : 0);
          if (b.systeme) {
            const ww = Math.min(w - 60, (b.text?.length ?? 0) * fs * 0.48 + 60);
            return (
              <g key={i} opacity={Math.min(1, k * 1.5)} transform={`translate(${x} ${yb + 35}) scale(${k})`}>
                <rect x={-ww / 2} y={-30} width={ww} height={60} rx={30} fill="#2A2E3C" />
                <text x={0} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs * 0.78} fill="#C9CEDC">{b.text}</text>
              </g>
            );
          }
          const bw = b.photo ? 270 : Math.min(w - 90, (b.text?.length ?? 0) * fs * 0.5 + 60);
          const bh = b.photo ? 200 : 84;
          const bx = b.moi ? x0 + w - 24 - bw : x0 + 24;
          const kS = b.statut ? ressort(f - b.statut.t, 260, 12) : 0;
          return (
            <g key={i} opacity={Math.min(1, k * 1.5)}>
              {b.auteur && <text x={bx + 8} y={top + 30} fontFamily={FONT} fontWeight={900} fontSize={fs * 0.68} fill={b.couleurAuteur ?? JAUNE}>{b.auteur}</text>}
              <g transform={`translate(${bx + (b.moi ? bw : 0)} ${yb + bh}) scale(${k}) translate(${-(b.moi ? bw : 0)} ${-bh})`}>
                <rect x={0} y={0} width={bw} height={bh} rx={30} fill={b.moi ? "#2F7CF6" : "#353A4A"} />
                {b.photo ? (
                  <g>
                    <rect x={12} y={12} width={bw - 24} height={bh - 24} rx={20} fill="#8DB4D8" />
                    <g transform={`translate(${bw / 2} ${bh / 2 + 14})`}>
                      <path d="M -54 -30 L -40 -84 L -10 -46 Z M 54 -30 L 40 -84 L 10 -46 Z" fill="#E8913A" />
                      <circle r={62} fill="#E8913A" />
                      <circle cx={-22} cy={-8} r={9} fill="#2A1A10" />
                      <circle cx={22} cy={-8} r={9} fill="#2A1A10" />
                      <path d="M -8 14 L 8 14 L 0 24 Z" fill="#E86A8A" />
                      <path d="M -30 22 L -80 14 M -30 30 L -80 34 M 30 22 L 80 14 M 30 30 L 80 34" stroke="#2A1A10" strokeWidth={3} />
                    </g>
                  </g>
                ) : (
                  <text x={30} y={bh / 2 + fs * 0.36} fontFamily={FONT} fontWeight={800} fontSize={fs} fill="#FFFFFF">{b.text}</text>
                )}
              </g>
              {b.statut && kS > 0.01 && (
                <text x={b.cote ? bx - 20 : b.moi ? bx + bw - 6 : bx + 8} y={b.cote ? yb + bh / 2 + 12 : yb + bh + 36} textAnchor={b.moi || b.cote ? "end" : "start"} fontFamily={FONT} fontWeight={900}
                  fontSize={fs * 0.72} fill={b.statut.color ?? "#8A90A2"} opacity={Math.min(1, kS * 1.5)}
                  transform={`translate(0 ${(1 - kS) * 14})`}>{b.statut.text}</text>
              )}
            </g>
          );
        })}
      </g>
      {/* en-tête */}
      <rect x={x0} y={y0} width={w} height={head} rx={44} fill="#1C2030" />
      <rect x={x0} y={y0 + head - 40} width={w} height={40} fill="#1C2030" />
      <line x1={x0} y1={y0 + head} x2={x0 + w} y2={y0 + head} stroke="#2E3446" strokeWidth={3} />
      <path d={`M ${x0 + 44} ${y0 + head / 2 - 18} L ${x0 + 28} ${y0 + head / 2} L ${x0 + 44} ${y0 + head / 2 + 18}`} stroke="#6FB2FF" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x0 + 110} cy={y0 + head / 2} r={40} fill="#3A4058" />
      <g transform={`translate(${x0 + 110} ${y0 + head / 2})`}>{avatar}</g>
      <text x={x0 + 170} y={y0 + head / 2 + (sous ? -2 : 16)} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#F4F4F8">{titre}</text>
      {sous && <text x={x0 + 170} y={y0 + head / 2 + 36} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#8A90A2">{sous}</text>}
    </g>
  );
};

// ——— s01, s01b et s11 — la conversation avec ta mère (même cadre au début et à la fin) ———

const ANCIENS: Bulle[] = [
  { t: -100, text: "Coucou mon chéri" },
  { t: -100, text: "Tu as bien mangé ?" },
  { t: -100, text: "Oui", moi: true, statut: { text: "Lu", t: -100 } },
];

const AvatarMaman = <Coeur x={0} y={6} s={1.25} />;

const ConversationMaman: React.FC<{ f: number; derniere: number; vu?: number; ecrit?: number }> = ({ f, derniere, vu, ecrit }) => {
  const bulles: Bulle[] = [...ANCIENS, { t: derniere, text: "Tu rentres quand ?", statut: vu !== undefined ? { text: "Vu · 19:42", t: vu, color: CYAN } : undefined }];
  const points = ecrit !== undefined && f >= ecrit && f < derniere;
  return (
    <g>
      <Chat f={f} id="maman" x={540} y={930} w={600} h={900} titre="Maman" sous={points ? "écrit…" : "en ligne"} avatar={AvatarMaman} bulles={bulles} fs={42} />
      {points && (
        <g transform="translate(300 1000)">
          <rect x={-60} y={-34} width={150} height={68} rx={34} fill="#353A4A" />
          {[0, 1, 2].map((i) => <circle key={i} cx={-22 + i * 36} cy={0} r={11} fill="#C9CEDC" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 3 - i))} />)}
        </g>
      )}
    </g>
  );
};

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vu = mot(p, "s01", 4);
  const tombe = mot(p, "s01b", 0);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 62%">
        <Salon nuit blur={22} />
        <Assombrir a={0.4} />
        <Svg>
          <ConversationMaman f={f} derniere={-100} vu={vu} />
          <Cheveu f={f - tombe + 4} x={640} y={500} seed={3} dur={44} dist={560} s={1.6} />
          <Gain f={f - mot(p, "s01b", 2)} x={560} y={1220} text="−1 CHEVEU" size={70} />
        </Svg>
      </Camera>
      {f >= vu && f < vu + 14 && <Svg><Onde f={f - vu} x={330} y={1100} color={CYAN} max={140} /></Svg>}
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ecrit = mot(p, "s11", 0);
  const bulle = mot(p, "s11", 2) - 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1.0} origin="50% 62%">
        <Salon nuit blur={22} />
        <Assombrir a={0.4} />
        <Svg>
          <ConversationMaman f={f} derniere={bulle} ecrit={ecrit - 6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02 — la règle : un message lu sans réponse = un cheveu ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const message = mot(p, "s02", 4);
  const lu = mot(p, "s02", 5);
  const arrache = mot(p, "s02", 8);
  const cheveu = mot(p, "s02", 10);
  const homme: Place = { x: 770, y: 1720, scale: 1.25, pose: poseAt(f, FPS, [[0, P.debout], [arrache - 4, P.tete]], 180) };
  const tete = teteDe(homme);
  const kB = ressort(f - message, 220, 13);
  const kV = ressort(f - lu, 260, 12);
  const kL = ressort(f - arrache + 2, 200, 14);
  const expr = exprAt(f, [[0, E.neutre], [message, E.inquiet], [arrache, E.douleur], [arrache + 14, E.choc]]);
  const t = Math.max(0, f - arrache);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04}>
        <Svg>
          {kB > 0.01 && (
            <g transform={`translate(270 820) scale(${kB})`}>
              <rect x={-190} y={-70} width={380} height={140} rx={50} fill="#353A4A" />
              <path d="M -150 60 L -175 105 L -110 64 Z" fill="#353A4A" />
              <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#F4F4F8">Message</text>
              <g opacity={Math.min(1, kV * 1.5)} transform={`translate(0 ${118 + (1 - kV) * 20})`}>
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={CYAN}>VU ✓✓</text>
                <text x={0} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#8A90A2">sans réponse</text>
              </g>
            </g>
          )}
          {kL > 0.02 && (
            <path d={`M 400 900 Q 560 760 ${tete.x - 140} ${tete.y - 120}`} stroke={JAUNE} strokeWidth={10} strokeDasharray="22 18"
              strokeDashoffset={-f * 3} fill="none" opacity={Math.min(1, kL)} />
          )}
          <Stickman {...homme} {...TOI} tete={<Coiffe k={touffe(o + f)} />} expr={expr} blink={blinkAt(f)} />
          {f >= arrache && (
            <g transform={`translate(${tete.x + t * 3} ${tete.y - R * 1.5 * homme.scale - t * 9}) rotate(${t * 14}) scale(1.8)`} opacity={lin(t, 18, 28, 1, 0)}>
              <path d="M 0 -34 q 16 17 0 34 q -16 17 0 34" stroke={BRUN_CLAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          )}
          <Gain f={f - arrache - 2} x={tete.x + 190} y={tete.y - 120} text="−1" size={80} />
          {f >= arrache && <Onde f={f - arrache} x={tete.x} y={tete.y - R * 1.2 * homme.scale} color={ROUGE} max={180} />}
        </Svg>
      </Camera>
      <Tampon f={f - cheveu} text="1 VU = 1 CHEVEU" color={JAUNE} x={540} y={590} angle={-4} size={86} />
    </AbsoluteFill>
  );
};

// ——— s03 — tu en as cent mille : la pub, ton ex, en vu ———

const Notif: React.FC<{ x: number; y: number; k: number; app: string; texte: string; icone: React.ReactNode; vu: number }> = ({ x, y, k, app, texte, icone, vu }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y + (1 - k) * -80})`} opacity={Math.min(1, k * 1.4)}>
      <rect x={-300} y={-82} width={600} height={164} rx={36} fill="#F2ECDF" style={{ filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))" }} />
      <g transform="translate(-226 0)">{icone}</g>
      <text x={-150} y={-14} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1F2A44">{app}</text>
      <text x={-150} y={40} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#5C6478">{texte}</text>
      {vu > 0.01 && (
        <g transform={`translate(214 -60) rotate(10) scale(${interpolate(vu, [0, 1], [2.2, 1])})`} opacity={Math.min(1, vu * 2)}>
          <rect x={-74} y={-36} width={148} height={72} rx={14} fill="#0D0D12" stroke={CYAN} strokeWidth={6} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={CYAN}>VU</text>
        </g>
      )}
    </g>
  );
};

export const Fier: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const pas = mot(p, "s03", 0);
  const cent = mot(p, "s03", 6);
  const pizza = mot(p, "s03", 9);
  const vu1 = mot(p, "s03", 13);
  const ex = mot(p, "s03", 14);
  const vu2 = mot(p, "s03", 17);
  const toi: Place = { x: 300, y: SOL, scale: 1.05, pose: poseAt(f, FPS, [[0, P.tel], [cent - 6, P.joie], [pizza - 4, P.tel]], 170) };
  const tete = teteDe(toi);
  const expr = exprAt(f, [[0, ECRAN], [pas, E.fier], [cent, E.fier], [pizza, ECRAN], [vu1, E.sournois], [ex, E.choc], [ex + 12, E.sournois], [vu2, E.fier]]);
  const haut = tete.y - R * 1.3 * toi.scale;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="40% 60%">
        <Rue moment="jour" blur={12} decalage={(o + f) * 2} />
        <Assombrir a={0.1} />
        <Svg>
          <Stickman {...toi} {...TOI} tete={<Coiffe k={touffe(o + f)} />} expr={expr} blink={blinkAt(f)} held={f >= cent - 6 && f < pizza - 4 ? undefined : <Telephone s={1.15} />} />
          <Notif x={690} y={760} k={ressort(f - pizza + 4, 220, 14)} app="PIZZA EXPRESS" texte="−50 % ce soir !" vu={ressort(f - vu1, 260, 12)}
            icone={<g><rect x={-46} y={-46} width={92} height={92} rx={22} fill="#D8343A" /><path d="M -26 26 L 0 -32 L 26 26 Z" fill="#F5C530" /><circle cx={-4} cy={6} r={7} fill="#B8333A" /><circle cx={8} cy={16} r={6} fill="#B8333A" /></g>} />
          <Notif x={690} y={960} k={ressort(f - ex + 4, 220, 14)} app="TON EX" texte="Tu me manques…" vu={ressort(f - vu2, 260, 12)}
            icone={<g><circle r={46} fill="#7A5A9E" /><Coeur x={0} y={4} s={1.2} c="#F2ECDF" /></g>} />
          <Cheveu f={f - vu1 - 2} x={tete.x - 20} y={haut} seed={1} />
          <Cheveu f={f - vu2 - 2} x={tete.x + 20} y={haut} seed={2} />
          <Gain f={f - vu1 - 2} x={tete.x + 150} y={haut} size={52} />
          <Gain f={f - vu2 - 2} x={tete.x + 150} y={haut} size={52} />
        </Svg>
      </Camera>
      <Tampon f={f - cent} text="100 000 CHEVEUX" color={VERT} x={540} y={570} angle={-5} size={84} />
    </AbsoluteFill>
  );
};

// ——— s04, s04b — le groupe de la famille ———

export const Groupe: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const groupe = mot(p, "s04", 6);
  const tata = mot(p, "s04b", 0);
  const quarante = mot(p, "s04b", 3);
  const mamie = mot(p, "s04b", 8);
  const dix = mot(p, "s04b", 13);
  const photos: Bulle[] = Array.from({ length: 7 }, (_, i) => ({ t: tata + 6 + i * 6, photo: true, auteur: i === 0 ? "Tata Martine" : undefined, couleurAuteur: "#FF9A5A" }));
  const bulles: Bulle[] = [
    { t: -100, text: "Qui vient dimanche ?", auteur: "Papa", couleurAuteur: "#7FE3F0" },
    { t: -100, text: "MDR", auteur: "Tonton Gérard", couleurAuteur: "#9AE87F" },
    ...photos,
    { t: mamie, text: "Bonne nuit à tous !", auteur: "Mamie", couleurAuteur: "#F5A0D0", statut: { text: "10:02", t: mamie, color: "#8A90A2" } },
  ];
  const toi: Place = { x: 200, y: 1790, scale: 1.12, pose: { ...P.tel, head: -4 } };
  const tete = teteDe(toi);
  const expr = exprAt(f, [[0, ECRAN], [groupe, E.choc], [tata, E.panique], [mamie, E.inquiet], [dix, E.ebahi], [dix + 16, E.panique]]);
  const kBadge = ressort(f - groupe, 260, 11);
  const kDix = ressort(f - dix, 240, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 55%" shake={f >= tata && f < mamie ? 4 : 0}>
        <Salon blur={22} />
        <Assombrir a={0.3} />
        <Svg>
          <Chat f={f} id="famille" x={640} y={870} w={540} h={780} titre="LA FAMILLE" sous="23 membres" fs={38}
            avatar={<g><path d="M -24 4 L 0 -20 L 24 4 L 24 24 L -24 24 Z" fill="#F5C530" /><rect x={-6} y={8} width={12} height={16} fill="#3A4058" /></g>} bulles={bulles} />
          {kBadge > 0.01 && (
            <g transform={`translate(880 500) scale(${kBadge})`}>
              <circle r={64} fill={ROUGE} stroke="#0D0D12" strokeWidth={6} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF">{f >= tata ? "999+" : "47"}</text>
            </g>
          )}
          {kDix > 0.01 && (
            <ellipse cx={412} cy={1236} rx={70 * kDix} ry={40 * kDix} fill="none" stroke={JAUNE} strokeWidth={8} />
          )}
          <Stickman {...toi} {...TOI} tete={<Coiffe k={touffe(o + f)} />} expr={expr} blink={0} held={<Telephone s={1.1} ecran="#FFFFFF" lueur={0.3} />} />
          <Pluie f={f} a={tata} b={d - 6} x={tete.x} y={tete.y - R * 1.2 * toi.scale} pas={3} s={1.1} dist={520} />
        </Svg>
      </Camera>
      <Svg>
        <Pastille x={330} y={760} text="×40" color="#FF9A5A" k={ressort(f - quarante, 240, 12) * (f < mamie ? 1 : lin(f, mamie, mamie + 6, 1, 0))} fs={64} />
      </Svg>
      <Tampon f={f - dix - 4} text="À 10 H DU MATIN" color={JAUNE} x={600} y={640} angle={-6} size={64} />
    </AbsoluteFill>
  );
};

// ——— s05 — tu quittes le groupe, ta tante te rajoute ———

const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

const Canape: React.FC = () => (
  <g>
    <rect x={120} y={1060} width={840} height={260} rx={50} fill="#5A3E66" />
    <rect x={100} y={1290} width={880} height={120} rx={40} fill="#6A4A76" />
    <rect x={80} y={1180} width={90} height={260} rx={36} fill="#4E3658" />
    <rect x={910} y={1180} width={90} height={260} rx={36} fill="#4E3658" />
    <rect x={150} y={1410} width={26} height={150} fill="#2A1E2E" />
    <rect x={900} y={1410} width={26} height={150} fill="#2A1E2E" />
  </g>
);

const PiluleSysteme: React.FC<{ x: number; y: number; k: number; text: string; color?: string }> = ({ x, y, k, text, color = "#C9CEDC" }) => {
  if (k <= 0.01) return null;
  const w = text.length * 22 + 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2} y={-40} width={w} height={80} rx={40} fill="#22263A" stroke="#3A4058" strokeWidth={4} style={{ filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.5))" }} />
      <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={color}>{text}</text>
    </g>
  );
};

export const Quitte: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const quittes = mot(p, "s05", 1);
  const rajoute = mot(p, "s05", 7);
  const minute = mot(p, "s05", 10);
  const toi: Place = { x: 540, y: SIEGE + H0 * 1.05 - 20, scale: 1.05, pose: poseAt(f, FPS, [[0, P.assisTel], [rajoute, P.assisRage]], 190) };
  const tete = teteDe(toi);
  const expr = exprAt(f, [[0, E.concentre], [quittes + 4, E.fier], [rajoute, E.choc], [rajoute + 10, E.rage]]);
  const ajouts = [rajoute, rajoute + 9, minute];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%" shake={f >= minute ? 5 : 0}>
        <Salon blur={18} />
        <Assombrir a={0.15} />
        <Svg>
          <Canape />
          <Stickman {...toi} {...TOI} tete={<Coiffe k={touffe(o + f)} />} expr={expr} blink={blinkAt(f)} held={<Telephone s={1.15} />} />
          <Pluie f={f} a={rajoute} b={d} x={tete.x} y={tete.y - R * 1.2 * toi.scale} pas={4} s={1} dist={360} />
          <PiluleSysteme x={540} y={540} k={ressort(f - quittes, 240, 13)} text="Tu as quitté « LA FAMILLE »" color={VERT} />
          {ajouts.map((t, i) => (
            <PiluleSysteme key={i} x={540 + (i - 1) * 20} y={650 + i * 105} k={ressort(f - t, 260, 11)} text="Tata Martine t'a ajouté" color="#FF9A5A" />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s06 — trois soirs devant le miroir ———

export const Miroir: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const soir1 = mot(p, "s06", 1);
  const recule = mot(p, "s06", 4);
  const soir2 = mot(p, "s06", 7);
  const soir3 = mot(p, "s06", 11);
  const chauve = mot(p, "s06", 12);
  const bowling = mot(p, "s06", 17);
  const k = touffe(o + f);
  const etape = f >= soir3 ? 3 : f >= soir2 ? 2 : f >= soir1 ? 1 : 0;
  const coupe = [soir1, soir2, soir3][etape - 1] ?? 0;
  const toi: Place = { x: 540, y: 2000, scale: 1.55, facing: -1, pose: { ...POSES.debout, head: 2 } };
  const tete = teteDe(toi);
  const expr = exprAt(f, [[0, E.inquiet], [recule, { ...E.inquiet, fx: { sueur: true } }], [soir2, E.panique], [soir3, E.choc], [chauve, E.panique], [bowling, E.sanglots]]);
  const eclat = f >= bowling ? Math.sin(Math.min(Math.PI, ((f - bowling) / 14) * Math.PI)) : 0;
  return (
    <AbsoluteFill>
      <SalleDeBain blur={8} />
      <Svg>
        <rect x={130} y={490} width={820} height={36} rx={18} fill="#EAF6FA" style={{ filter: "drop-shadow(0 0 30px rgba(220,245,255,0.9))" }} />
        <rect x={150} y={545} width={780} height={1000} rx={40} fill="#C9D3D6" />
        <defs><clipPath id="glace"><rect x={170} y={565} width={740} height={960} rx={28} /></clipPath></defs>
        <g clipPath="url(#glace)">
          <rect x={170} y={565} width={740} height={960} fill="#3C5560" />
          <Stickman {...toi} {...TOI} tete={<Coiffe k={k} eclat={eclat} />} expr={expr} blink={0} />
          <path d="M 240 600 L 420 600 L 200 900 L 200 760 Z" fill="#FFFFFF" opacity={0.08} />
          <path d="M 700 1500 L 880 1240 L 880 1360 L 790 1500 Z" fill="#FFFFFF" opacity={0.06} />
        </g>
        {etape > 0 && <Pluie f={f} a={coupe} b={coupe + 14} x={tete.x} y={tete.y - R * 1.2 * toi.scale} pas={2} s={1.5} dist={560} />}
        {etape > 0 && <Pastille x={330} y={660} text={`SOIR ${etape}`} color={etape === 3 ? ROUGE : JAUNE} k={ressort(f - coupe, 260, 12)} fs={54} />}
      </Svg>
      {etape > 0 && <Flash f={f - coupe} dur={5} />}
    </AbsoluteFill>
  );
};

// ——— s07, s07b — au bureau, tout le monde est chauve ———

export const BureauPlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const chauveW = mot(p, "s07", 8);
  const regle = mot(p, "s07", 9);
  const crane = mot(p, "s07b", 1);
  const alors = mot(p, "s07b", 9);
  const toiW = mot(p, "s07b", 15);
  const toi: Place = { x: 250, y: SOL, scale: 1.0, pose: poseAt(f, FPS, [[0, P.debout], [chauveW, { ...POSES.surpris }], [chauveW + 24, P.debout], [alors, P.loupe]], 170) };
  const patron: Place = { x: 640, y: SOL, scale: 0.95, facing: -1, pose: poseAt(f, FPS, [[0, P.croise], [regle, P.debout]], 170) };
  const collegue: Place = { x: 900, y: SOL, scale: 0.92, facing: -1, pose: poseAt(f, FPS, [[0, P.tel]], 170) };
  const eclat = (t: number) => (f >= t ? Math.sin(Math.min(Math.PI, ((f - t) / 14) * Math.PI)) : 0);
  const exprToi = exprAt(f, [[0, E.neutre], [chauveW - 4, E.ebahi], [crane, E.concentre], [alors, E.sournois]]);
  const exprCol = exprAt(f, [[0, E.neutre], [regle, E.gene]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={f >= alors ? 1.0 : 1.03} origin="30% 55%">
        <AbsoluteFill style={{ transform: `scale(${1 + 0.16 * doux(f, alors, alors + 18)})`, transformOrigin: "24% 52%" }}>
          <Bureau blur={16} />
          <Assombrir a={0.15} />
          <Svg>
            <Stickman {...patron} outfit="costume" rims={RIM_FROID} tete={<Brille eclat={eclat(chauveW)} />} expr={f >= regle ? exprCol : E.neutre} blink={blinkAt(f, 3)} />
            <Stickman {...collegue} outfit="sweatVert" rims={RIM_FROID} tete={<Brille eclat={eclat(chauveW + 5)} />} expr={f >= regle ? exprCol : ECRAN} blink={blinkAt(f, 6)} held={<Telephone s={1.0} />} />
            <Stickman {...toi} {...TOI} tete={<Coiffe k={0} />} expr={exprToi} blink={blinkAt(f)} held={f >= alors ? <Loupe /> : undefined} />
            <Pastille x={audessus(patron, 70).x} y={audessus(patron, 70).y} text="EN VU" color={CYAN} k={ressort(f - regle, 240, 12) * (f < alors ? 1 : 0)} fs={40} />
            <Pastille x={audessus(collegue, 70).x} y={audessus(collegue, 70).y - 70} text="EN VU" color={CYAN} k={ressort(f - regle - 5, 240, 12) * (f < alors ? 1 : 0)} fs={40} />
          </Svg>
        </AbsoluteFill>
      </Camera>
      <Tampon f={f - crane} text="CHAUVE = LAISSE EN VU" color={CYAN} x={540} y={580} angle={-4} size={68} />
      {f >= toiW && <Svg><Onde f={f - toiW} x={250 + 160} y={1000} color={JAUNE} max={200} /></Svg>}
    </AbsoluteFill>
  );
};

// ——— Tableau d'enquête en liège (gabarit de l'épisode) ———

const Liege: React.FC = () => (
  <AbsoluteFill style={{ background: "#A8774B" }}>
    <Svg>
      {Array.from({ length: 520 }).map((_, i) => (
        <circle key={i} cx={random(`lx${i}`) * 1080} cy={random(`ly${i}`) * 1920} r={2 + random(`lr${i}`) * 5}
          fill={random(`lc${i}`) > 0.5 ? "#8C5F38" : "#C4936A"} opacity={0.7} />
      ))}
      <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#4A2E1A" strokeWidth={60} />
    </Svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(20,10,4,0.65) 100%)" }} />
  </AbsoluteFill>
);

type Suspect = { x: number; y: number; rot: number; label: string; fond: string; photo: (f: number) => React.ReactNode; tampon?: { text: string; color: string } };

const Polaroid: React.FC<{ f: number; id: string; s: Suspect; k: number; kNom: number; kT: number; taille?: number }> = ({ f, id, s, k, kNom, kT, taille = 1 }) => {
  if (k <= 0.01) return null;
  const sc = interpolate(k, [0, 1], [1.6, 1]) * taille;
  return (
    <g transform={`translate(${s.x} ${s.y - (1 - k) * 80}) rotate(${s.rot + (1 - k) * 12}) scale(${sc})`} opacity={Math.min(1, k * 2)}>
      <rect x={-157} y={-187} width={330} height={400} fill="#000" opacity={0.35} style={{ filter: "blur(10px)" }} />
      <rect x={-165} y={-195} width={330} height={400} fill="#F4F0E6" />
      <defs><clipPath id={`photo-${id}`}><rect x={-145} y={-175} width={290} height={290} /></clipPath></defs>
      <g clipPath={`url(#photo-${id})`}>
        <rect x={-145} y={-175} width={290} height={290} fill={s.fond} />
        {s.photo(f)}
      </g>
      <text x={0} y={168} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#1E1E26" opacity={kNom}>{s.label}</text>
      {kT > 0.01 && s.tampon && (
        <g transform={`translate(0 -30) rotate(-14) scale(${interpolate(kT, [0, 1], [2.2, 1])})`} opacity={Math.min(1, kT * 2)}>
          <rect x={-132} y={-40} width={264} height={80} rx={12} fill="rgba(10,10,16,0.35)" stroke={s.tampon.color} strokeWidth={8} />
          <text x={0} y={15} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={s.tampon.text.length > 9 ? 34 : 44} fill={s.tampon.color}>{s.tampon.text}</text>
        </g>
      )}
      <circle cx={0} cy={-185} r={18} fill="#C8282E" />
      <circle cx={-5} cy={-190} r={6} fill="#FF8A8A" />
    </g>
  );
};

// Photo de portrait : tête et épaules du personnage, centrées dans la photo.
const Portrait: React.FC<{ look: Look; tete?: React.ReactNode; expr: Expression; f: number }> = ({ look, tete, expr, f }) => {
  const s = 0.95;
  return <Stickman x={-10} y={-40 + 526 * s} scale={s} pose={{ ...POSES.debout, head: 2 }} {...look} tete={tete} expr={expr} blink={blinkAt(f, 2)} shadow={false} />;
};

const SUSPECTS: Suspect[] = [
  { x: 285, y: 790, rot: -6, label: "TON CRUSH", fond: "#9CC3E0", photo: (f) => <Portrait look={CRUSH} expr={E.joie} f={f} />, tampon: { text: "PAS OUVERT", color: "#E8781E" } },
  { x: 795, y: 815, rot: 5, label: "LÉO", fond: "#E0B49C", photo: (f) => <Portrait look={LEO} tete={<Casquette />} expr={E.sournois} f={f} />, tampon: { text: "COUPABLE", color: "#C8282E" } },
  { x: 540, y: 1110, rot: -3, label: "MAMAN", fond: "#B9DCA8", photo: (f) => <Portrait look={MAMAN} tete={<Brushing f={f} />} expr={E.joie} f={f} /> },
];

const pin = (s: Suspect) => {
  const a = (s.rot * Math.PI) / 180;
  return { x: s.x + 185 * Math.sin(a), y: s.y - 185 * Math.cos(a) };
};

const GRAND = 1.35;
const centre = (s: Suspect, n: number): Suspect => ({ ...s, x: n === 2 ? 640 : 540, y: n === 3 ? 1110 : 1040, rot: -3 });
const grandeur = (n: number) => (n === 3 ? 1.2 : GRAND);
const pinG = (s: Suspect, t = 1) => {
  const a = (s.rot * Math.PI) / 180;
  return { x: s.x + 185 * t * Math.sin(a), y: s.y - 185 * t * Math.cos(a) };
};

export const CarteSuspect: React.FC<PlanProps & { id: string; n: number }> = (p) => {
  const { f, id, n } = p;
  const pose = mot(p, id, 0) + 2;
  const nom = mot(p, id, 3);
  const kTitre = ressort(f - 1, 220, 14);
  return (
    <AbsoluteFill>
      <Liege />
      <Svg>
        {SUSPECTS.slice(0, n).map((s, i) => {
          if (i === 0) return null;
          const a = pin(SUSPECTS[i - 1]);
          const b = i === n - 1 ? pinG(centre(s, n), grandeur(n)) : pin(s);
          const t = i === n - 1 ? doux(f, pose + 6, pose + 20) : 1;
          const bx = a.x + (b.x - a.x) * t;
          const by = a.y + (b.y - a.y) * t;
          return <path key={i} d={`M ${a.x} ${a.y} Q ${(a.x + bx) / 2} ${Math.max(a.y, by) + 60 * t} ${bx} ${by}`} stroke="#C8282E" strokeWidth={6} fill="none" />;
        })}
        {SUSPECTS.slice(0, n).map((s, i) => {
          const neuf = i === n - 1;
          return (
            <Polaroid key={i} f={f} id={`${id}-${i}`} s={neuf ? centre(s, n) : s} k={neuf ? ressort(f - pose, 200, 14) : 1} kNom={neuf ? lin(f, nom - 2, nom + 4) : 1} kT={neuf ? 0 : 1} taille={neuf ? grandeur(n) : 1} />
          );
        })}
        <g transform={`translate(540 545) rotate(-2) scale(${kTitre})`}>
          <rect x={-300} y={-62} width={600} height={112} fill="#F2E6B8" opacity={0.95} style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.4))" }} />
          <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={78} fill="#1E1E26" letterSpacing={3}>{`SUSPECT N°${n}`}</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s08 — ton crush : tous ses cheveux… elle n'a même pas ouvert ton message ———

const Etincelles: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const a = i * 1.7 + 0.4;
      const ph = Math.max(0, Math.sin(f / 4 + i * 1.6));
      return <path key={i} transform={`translate(${x + Math.cos(a) * 150 * s} ${y + Math.sin(a) * 110 * s - 40 * s}) scale(${0.2 + 0.25 * ph})`} d="M 0 -60 L 12 -12 L 60 0 L 12 12 L 0 60 L -12 12 L -60 0 L -12 -12 Z" fill="#FFF4D8" opacity={ph} />;
    })}
  </g>
);

export const Crush: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const elle = mot(p, "s08", 9);
  const cheveuxW = mot(p, "s08", 13);
  const bonne = mot(p, "s08", 14);
  const non = mot(p, "s08", 16);
  const ouvert = mot(p, "s08", 21);
  const xCrush = interpolate(f, [elle - 16, cheveuxW + 6], [1240, 770], clamp);
  const marche = f >= elle - 16 && f < cheveuxW + 6;
  const crush: Place = { x: xCrush, y: SOL, scale: 1.0, facing: -1, pose: marche ? { ...POSES.marche1, lean: 2 } : P.tel };
  const crushPose = marche ? (Math.floor(f / 6) % 2 ? POSES.marche1 : POSES.marche2) : P.tel;
  const toi: Place = { x: 260, y: SOL, scale: 1.0, pose: poseAt(f, FPS, [[0, P.tel], [bonne, P.joie], [non, P.tel]], 170) };
  const exprToi = exprAt(f, [[0, ECRAN], [elle, ESPOIR], [bonne, E.fier], [non, E.choc], [ouvert, E.sanglots]]);
  const exprCrush = exprAt(f, [[0, E.joie], [cheveuxW + 6, ECRAN]]);
  const tc = teteDe({ ...crush, pose: crushPose });
  const nonOuvert = f >= ouvert;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%">
        <Rue moment="jour" blur={12} decalage={(o + f) * 1.5} />
        <Assombrir a={0.12} />
        <Svg>
          <Chat f={f} id="crush" x={540} y={690} w={700} h={400} titre="Ton crush" sous="vue il y a 2 min" fs={40}
            avatar={<Coeur x={0} y={6} s={1.1} c="#F5A0D0" />}
            bulles={[{ t: -100, text: "Coucou ! Ça va ?", moi: true, statut: { text: nonOuvert ? "NON OUVERT · 3 JOURS" : "Envoyé · il y a 3 jours", t: -100, color: nonOuvert ? "#FF6A70" : "#8A90A2" } }]} />
          <Stickman {...crush} pose={crushPose} {...CRUSH} expr={exprCrush} blink={blinkAt(f, 4)} held={marche ? undefined : <Telephone s={1.0} ecran="#F5A0D0" />} />
          {f >= elle - 10 && <Etincelles f={f} x={tc.x} y={tc.y} />}
          <Stickman {...toi} {...TOI} tete={<Coiffe k={0} />} expr={exprToi} blink={blinkAt(f)} held={f >= bonne && f < non ? undefined : <Telephone s={1.1} />} />
        </Svg>
      </Camera>
      {f < non && <Tampon f={f - cheveuxW} text="100 % DES CHEVEUX" color={VERT} x={760} y={1210} angle={6} size={54} />}
      <Tampon f={f - ouvert} text="MÊME PAS OUVERT" color={ROUGE} x={540} y={1210} angle={-5} size={76} />
    </AbsoluteFill>
  );
};

// ——— s09 — Léo : chauve sous sa casquette ———

export const LeoPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const garde = mot(p, "s09", 1);
  const enleves = mot(p, "s09", 7);
  const chauveW = mot(p, "s09", 8);
  const lit = mot(p, "s09", 13);
  const jamais = mot(p, "s09", 18);
  const retire = enleves - 4;
  const toi: Place = { x: 330, y: SOL, scale: 1.0, pose: poseAt(f, FPS, [[0, P.croise], [retire - 8, P.tend], [retire + 14, P.croise], [lit, P.pointe]], 200) };
  const leo: Place = { x: 720, y: SOL, scale: 1.0, facing: -1, pose: poseAt(f, FPS, [[0, P.debout], [garde - 4, P.casquette], [retire, P.tete], [retire + 20, P.debout]], 200) };
  const tl = teteDe(leo);
  const vol = Math.max(0, f - retire);
  const casquetteEnVol = f >= retire && vol < 40;
  const exprToi = exprAt(f, [[0, E.sournois], [retire - 8, E.concentre], [chauveW, E.ebahi], [lit + 6, E.rage]]);
  const exprLeo = exprAt(f, [[0, E.neutre], [garde, E.gene], [chauveW, E.panique], [chauveW + 24, E.gene]]);
  const eclat = f >= chauveW ? Math.sin(Math.min(Math.PI, ((f - chauveW) / 14) * Math.PI)) : 0;
  const kChat = ressort(f - lit + 4, 220, 14);
  const msgs = ["On se voit ?", "Tu dors ?", "LÉO ???"];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 60%">
        <Rue moment="soir" blur={12} />
        <Assombrir a={0.1} />
        <Svg>
          <Stickman {...leo} {...LEO} tete={f < retire ? <Casquette /> : <Brille eclat={eclat} />} expr={exprLeo} blink={blinkAt(f, 4)} />
          {casquetteEnVol && (
            <g transform={`translate(${tl.x - vol * 14} ${tl.y - 60 - vol * 16 + vol * vol * 0.35}) rotate(${-vol * 18}) scale(-1 1)`}>
              <Casquette />
            </g>
          )}
          <Stickman {...toi} {...TOI} tete={<Coiffe k={0} />} expr={exprToi} blink={blinkAt(f)} />
          {kChat > 0.01 && (
            <g opacity={Math.min(1, kChat * 1.5)} transform={`translate(0 ${(1 - kChat) * -60})`}>
              <Chat f={f} id="leo" x={540} y={676} w={640} h={440} titre="Léo" sous="en ligne" fs={38}
                avatar={<text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#C8413B">L</text>}
                bulles={msgs.map((m, i) => ({ t: lit - 4 + i * 5, text: m, moi: true, cote: true, statut: { text: "Vu ✓✓", t: lit + i * 5, color: CYAN } }))} />
            </g>
          )}
        </Svg>
      </Camera>
      <Flash f={f - chauveW} dur={5} />
      <Tampon f={f - jamais} text="COUPABLE" color={ROUGE} x={700} y={1210} angle={8} size={88} />
    </AbsoluteFill>
  );
};

// ——— s10, s10b — ta mère : plus de cheveux que jamais, jamais un « vu » ———

export const MamanPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cheveuxW = mot(p, "s10", 4);
  const repond = mot(p, "s10", 8);
  const quatre = mot(p, "s10", 12);
  const onze = mot(p, "s10", 15);
  const vie = mot(p, "s10b", 3);
  const jamais = mot(p, "s10b", 7);
  const pasUne = mot(p, "s10b", 11);
  const maman: Place = { x: 760, y: SOL, scale: 1.0, facing: -1, pose: poseAt(f, FPS, [[0, P.telHaut], [jamais, P.joie]], 170) };
  const toi: Place = { x: 300, y: SOL, scale: 1.0, pose: poseAt(f, FPS, [[0, P.tel], [vie, P.debout]], 170) };
  const tm = teteDe(maman);
  const main = jointWorld(maman, "handFront");
  const tape = f >= repond && f < onze + 30 && f % 4 < 2 ? 5 : 0;
  const exprToi = exprAt(f, [[0, ECRAN], [cheveuxW, E.ebahi], [repond, E.choc], [vie, E.inquiet], [jamais, E.sanglots]]);
  const exprMaman = exprAt(f, [[0, E.joie], [repond, E.concentre], [onze, E.fier], [jamais, E.joie]]);
  const emojis = Array.from({ length: 11 }, (_, i) => onze - 6 + i * 2);
  const push = doux(f, pasUne - 6, pasUne + 14);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.03} origin="40% 55%">
        <AbsoluteFill style={{ transform: `scale(${1 + 0.18 * push})`, transformOrigin: "26% 52%" }}>
          <Cuisine blur={14} />
          <Assombrir a={0.1} />
          <Svg>
            <g transform={`translate(${tape} 0)`}>
              <Stickman {...maman} {...MAMAN} tete={<Brushing f={f} />} expr={exprMaman} blink={blinkAt(f, 5)} held={f < jamais ? <Telephone s={1.0} ecran={VERT} lueur={0.3} /> : undefined} />
            </g>
            {f >= cheveuxW - 4 && f < vie && <Etincelles f={f} x={tm.x} y={tm.y - 30} s={1.2} />}
            <Stickman {...toi} {...TOI} tete={<Coiffe k={0} />} expr={exprToi} blink={blinkAt(f)} held={f < vie ? <Telephone s={1.1} ecran={VERT} lueur={0.3} /> : undefined} />
            {emojis.map((t, i) => {
              const u = f - t;
              if (u < 0 || u > 40) return null;
              const ang = -150 + (i * 31) % 120;
              const dist = 120 + u * 9;
              const ex = main.x + Math.cos((ang * Math.PI) / 180) * dist;
              const ey = main.y - 60 + Math.sin((ang * Math.PI) / 180) * dist * 0.9 - u * 4;
              const op = interpolate(u, [0, 3, 30, 40], [0, 1, 1, 0]);
              return (
                <g key={i} opacity={op}>
                  {i % 3 === 1 ? <Smiley x={ex} y={ey} s={1.3} /> : <Coeur x={ex} y={ey} s={1.8} c={i % 3 ? "#F5A0D0" : "#E8434B"} />}
                </g>
              );
            })}
          </Svg>
        </AbsoluteFill>
      </Camera>
      <Svg>
        <Pastille x={760} y={640} text="RÉPONSE EN 4 S" color={VERT} k={ressort(f - quatre, 240, 12) * (f < vie ? 1 : lin(f, vie, vie + 6, 1, 0))} fs={46} />
      </Svg>
      <Tampon f={f - jamais} text="JAMAIS EN VU" color={VERT} x={540} y={600} angle={-5} size={84} />
    </AbsoluteFill>
  );
};
