import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose, type Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Svg } from "../../ui/Outils";
import { T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;

const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const CYAN = C.cyan;
const ROSE = "#FF9CC2";
const R = BONES.headR;
const SOL = 1560;
const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118; // chute hanche → pied en position assise
const LED = "#FF4A3A";

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const RIM_LUNE: Rim[] = [{ dx: -11, dy: -8, color: "#9DB8F2" }];

// ——— Accessoires de tête (repère de la tête, visage vers +x) ———

const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);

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

// Bonnet de nuit qui retombe vers l'arrière, avec pompon.
const Bonnet: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.95} ${-R * 0.25} A ${R} ${R} 0 0 1 ${R * 0.8} ${-R * 0.55} Q ${R * 0.1} ${-R * 1.7} ${-R * 1.25} ${-R * 1.15} Q ${-R * 1.0} ${-R * 0.6} ${-R * 0.95} ${-R * 0.25} Z`} fill="#E7A3B8" />
    <path d={`M ${-R * 0.95} ${-R * 0.25} Q ${-R * 0.1} ${-R * 0.62} ${R * 0.8} ${-R * 0.55}`} stroke="#F4F0E6" strokeWidth={R * 0.16} fill="none" strokeLinecap="round" />
    <circle cx={-R * 1.28} cy={-R * 1.1} r={R * 0.2} fill="#F4F0E6" />
  </g>
);

// Trace de l'oreiller sur la joue (côté arrière du visage, loin de la moustache).
const JOUE = { x: -R * 0.3, y: R * 0.52 };
const Trace: React.FC = () => (
  <g fill="none" stroke="#FF8FA6" strokeWidth={R * 0.07} strokeLinecap="round">
    <path d={`M ${-R * 0.52} ${R * 0.38} q ${R * 0.16} ${-R * 0.1} ${R * 0.4} ${-R * 0.02}`} />
    <path d={`M ${-R * 0.56} ${R * 0.53} q ${R * 0.18} ${-R * 0.1} ${R * 0.46} ${-R * 0.02}`} />
    <path d={`M ${-R * 0.48} ${R * 0.68} q ${R * 0.14} ${-R * 0.08} ${R * 0.34} ${-R * 0.02}`} />
  </g>
);

// Cheveux en bataille du réveil.
const Epis: React.FC = () => (
  <g stroke={C.silhouette} strokeWidth={R * 0.12} strokeLinecap="round" fill="none">
    <path d={`M ${-R * 0.3} ${-R * 0.9} q ${-R * 0.1} ${-R * 0.35} ${R * 0.1} ${-R * 0.5}`} />
    <path d={`M ${R * 0.05} ${-R * 0.95} q ${R * 0.05} ${-R * 0.3} ${R * 0.3} ${-R * 0.35}`} />
    <path d={`M ${-R * 0.6} ${-R * 0.75} q ${-R * 0.3} ${-R * 0.15} ${-R * 0.35} ${-R * 0.45}`} />
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI, tete: <Epis /> };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };
const CRUSH: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#B8692E", style: "carre" } };
const CHEF: Look = { outfit: "costume", rims: RIM_FROID, tete: <Lunettes /> };
const COLLEGUE: Look = { outfit: "chemise", rims: RIM_FROID, cheveux: { couleur: "#3A2A22", style: "queue" } };
const PATRON: Look = {
  outfit: "pyjamaRose", rims: RIM_FROID,
  tete: (<g><Moustache /><Lunettes /><Bonnet /><Trace /></g>),
};
const PATRON_LIT: Look = { ...PATRON, rims: RIM_LUNE };

const P = {
  debout: POSES.debout,
  assis: POSES.assis,
  lit: { ...POSES.assis, head: 12, armFront: [38, 42], armBack: [32, 40] },
  litPanique: { ...POSES.assis, lean: -8, head: -6, armBack: [-150, 30], armFront: [150, -30] },
  allonge: { lean: 0, head: -6, armBack: [-10, 0], armFront: [-12, 0], legBack: [0, 0], legFront: [2, 0] },
  assisTel: { ...POSES.assis, head: 10, armFront: [50, 70] },
  assisDort: { ...POSES.assis, lean: 8, head: 22, armFront: [30, 40] },
  assisJoie: { ...POSES.assis, lean: -8, head: -10, armBack: [-150, 10], armFront: [150, -10] },
  assisCarte: { ...POSES.assis, head: 0, armFront: [70, 60], armBack: [60, 70] },
  assisMange: { ...POSES.assis, head: 6, armFront: [50, 90] },
  assisNumero: { ...POSES.assis, head: -6, armFront: [120, 20] },
  parle: { ...POSES.debout, head: 2, armFront: [56, 50] },
  pointe: { ...POSES.debout, head: -4, armFront: [150, 10] },
  souffle: { ...POSES.debout, lean: 14, head: 8, armBack: [20, 20], armFront: [26, 24], legBack: [-10, 4], legFront: [12, 4] },
  rage: { ...POSES.debout, lean: 6, head: 4, armBack: [-30, 90], armFront: [30, 90] },
  tete: { ...POSES.debout, lean: -2, head: -4, armBack: [-170, 20], armFront: [170, -20] },
  pleure: { ...POSES.debout, lean: 10, head: 14, armBack: [40, 150], armFront: [46, 150] },
  gene: { ...POSES.debout, lean: 2, head: 6, armBack: [-10, 8], armFront: [60, 130] },
  stop: { ...POSES.debout, lean: -8, head: -4, armBack: [-40, 20], armFront: [40, 20] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const DORT: Expression = { eyes: "demi", lid: 1, browY: 0.04, browTilt: -4, mouth: "sourire" };
const DORT2: Expression = { eyes: "demi", lid: 1, browY: 0.02, browTilt: 0, mouth: "o" };
const FATIGUE: Expression = { eyes: "demi", lid: 0.75, eyeTilt: -8, browY: 0.05, browTilt: -10, mouth: "trait" };
const EVEILLE: Expression = { eyes: "rond", browY: -0.08, browTilt: 0, mouth: "o", look: { x: 0.6, y: 0 } };
const ESSOUFFLE: Expression = { eyes: "rond", browY: -0.06, browTilt: -16, mouth: "cri", look: { x: 0.5, y: 0 }, fx: { sueur: true } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire", fx: { joues: true } };

// Bouche qui parle (ovale une frame sur deux paires) entre a et b.
const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "sourire" ? "cri" : "ovale" } : e;

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const assisA = (x: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: SIEGE + H0 * scale, scale, facing, pose });

// ——— Heure du réveil ———

const plus = (base: string, n: number) => {
  const [h, m] = base.split(":").map(Number);
  return `${String((((h + n) % 24) + 24) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// Enfoncement de la main sur le bouton (0 = levée, 1 = bouton enfoncé) pour des appuis aux frames ts.
const frappe = (f: number, ts: number[]) =>
  Math.max(0, ...ts.map((t) => (f < t - 5 ? 0 : f < t ? (f - (t - 5)) / 5 : f < t + 3 ? 1 : f < t + 12 ? 1 - (f - t - 3) / 9 : 0)));

// ——— Le radio-réveil (x, y = milieu du bas) ———

const Radio: React.FC<{ x: number; y: number; s?: number; jour?: string; heure: string; appui?: number; sonne?: boolean; f: number; couleur?: string }> = ({
  x, y, s = 1, jour = "LUN", heure, appui = 0, sonne = false, f, couleur = LED,
}) => {
  const tr = sonne ? Math.sin(f * 2.2) * 3.5 : 0;
  const dy = sonne ? Math.abs(Math.sin(f * 2.2)) * -5 : 0;
  return (
    <g transform={`translate(${x} ${y + dy}) scale(${s}) rotate(${tr})`}>
      <ellipse cx={0} cy={-90} rx={260} ry={150} fill={couleur} opacity={0.14} />
      {sonne &&
        [-1, 1].map((k) =>
          [0, 1].map((i) => (
            <path key={`${k}${i}`} d={`M ${k * (200 + i * 34)} -150 q ${k * 26} 60 0 120`} stroke="#F2ECDF" strokeWidth={10} fill="none" strokeLinecap="round"
              opacity={0.55 + 0.45 * Math.sin(f * 1.3 + i)} />
          )),
        )}
      {/* bouton « ENCORE 5 MIN » */}
      <rect x={-120} y={-206 + appui * 22} width={240} height={52} rx={14} fill={appui > 0.6 ? "#F5C530" : "#E8B62A"} stroke="#15131A" strokeWidth={6} />
      <text x={0} y={-172 + appui * 22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={27} fill="#15131A" letterSpacing={1}>ENCORE 5 MIN</text>
      {/* boîtier */}
      <rect x={-175} y={-172} width={350} height={172} rx={34} fill="#1C1A22" stroke="#3A3642" strokeWidth={7} />
      <rect x={-148} y={-148} width={296} height={118} rx={16} fill="#0E090B" />
      <text x={-130} y={-118} fontFamily={FONT} fontWeight={800} fontSize={24} fill={couleur} opacity={0.9}>{jour}</text>
      <text x={14} y={-46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#3A1214" letterSpacing={3}>88:88</text>
      <text x={14} y={-46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={couleur} letterSpacing={3}
        style={{ filter: `drop-shadow(0 0 10px ${couleur})` }}>{heure}</text>
      <rect x={-150} y={-6} width={40} height={14} rx={5} fill="#15131A" />
      <rect x={110} y={-6} width={40} height={14} rx={5} fill="#15131A" />
    </g>
  );
};

// Compteur « ×N » qui saute au-dessus d'un réveil.
const Compte: React.FC<{ f: number; x: number; y: number; n: number; size?: number; color?: string }> = ({ f, x, y, n, size = 86, color = JAUNE }) => {
  if (f < 0 || n <= 0) return null;
  const k = ressort(f, 320, 11);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke="#15131A" strokeWidth={12}
      paintOrder="stroke fill" transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>×{n}</text>
  );
};

// Bras qui sort de la couette et frappe le bouton.
const Bras: React.FC<{ from: Vec; bouton: Vec; down: number; rim?: string; manche?: string }> = ({ from, bouton, down, rim = PECHE, manche }) => {
  const h = { x: bouton.x - (1 - down) * 40, y: bouton.y - 28 - (1 - down) * 170 };
  const e = { x: from.x * 0.45 + h.x * 0.55 - 20, y: Math.min(from.y, h.y) - 60 };
  const d = `M ${from.x} ${from.y} Q ${e.x} ${e.y} ${h.x} ${h.y}`;
  const c1 = { x: (from.x + e.x) / 2, y: (from.y + e.y) / 2 };
  const mi = { x: 0.25 * from.x + 0.5 * e.x + 0.25 * h.x, y: 0.25 * from.y + 0.5 * e.y + 0.25 * h.y };
  const dm = `M ${from.x} ${from.y} Q ${c1.x} ${c1.y} ${mi.x} ${mi.y}`;
  return (
    <g>
      <g transform="translate(-10 -8)">
        <path d={d} stroke={rim} strokeWidth={30} fill="none" strokeLinecap="round" />
        <ellipse cx={h.x} cy={h.y} rx={34} ry={28} fill={rim} />
      </g>
      <path d={d} stroke={C.silhouette} strokeWidth={30} fill="none" strokeLinecap="round" />
      {manche && <path d={dm} stroke={manche} strokeWidth={54} fill="none" strokeLinecap="round" />}
      <ellipse cx={h.x} cy={h.y} rx={34} ry={28} fill={C.silhouette} />
    </g>
  );
};

// ——— La chambre : même cadre à l'ouverture, au réveil « automatique », au lundi fatal et à la boucle ———

const TETE_LIT = { x: 670, y: 1206 };
const RX = 915;
const BOUTON = { x: RX, y: 1250 - 206 * 0.72 };
const EPAULE = { x: 570, y: 1214 };
const MANCHES: Partial<Record<Outfit, string>> = { pyjama: "#8FB3E8", pyjamaRose: "#E7A3B8" };
const ZOOM_LIT = "79% 64%";

// Héros couché sur le dos, la tête à droite près du réveil, le visage vers le plafond.
const Couche: React.FC<{ f: number; look: Look; expr: Expression }> = ({ f, look, expr }) => (
  <g transform={`translate(${TETE_LIT.x - 505} ${TETE_LIT.y}) rotate(90)`}>
    <Stickman x={0} y={0} scale={1} facing={-1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={expr} blink={0} shadow={false}
      outfit={look.outfit} rims={[{ dx: 10, dy: -8, color: "#9DB8F2" }]} cheveux={look.cheveux} tete={look.tete} />
  </g>
);

const Lit: React.FC<{ children?: React.ReactNode; devant?: boolean }> = ({ children }) => (
  <g>
    <rect x={752} y={1010} width={40} height={550} rx={10} fill="#3A2A30" />
    <ellipse cx={690} cy={1262} rx={105} ry={42} fill="#C9CFE0" />
    {children}
    <path d="M -80 1218 Q 160 1168 380 1180 Q 500 1174 610 1222 L 622 1330 L -80 1330 Z" fill="#4F6AA8" />
    <path d="M -80 1218 Q 160 1168 380 1180 Q 500 1174 610 1222" stroke="#6E88C4" strokeWidth={10} fill="none" />
    <rect x={-60} y={1300} width={840} height={110} rx={24} fill="#5A3E3A" />
    <rect x={40} y={1410} width={26} height={150} fill="#3A2A30" />
    <rect x={710} y={1410} width={26} height={150} fill="#3A2A30" />
  </g>
);

const LitScene: React.FC<{
  f: number; look: Look; assis?: boolean; expr: Expression; appuis: number[]; base: string; jour: string; n?: number;
  heure?: string; sonne?: boolean; rapide?: [number, number]; extras?: React.ReactNode; fenetre?: number; poseAssis?: Pose;
}> = ({ f, look, assis, expr, appuis, base, jour, n, heure, sonne = true, rapide, extras, fenetre = 0, poseAssis = P.litPanique }) => {
  const enRafale = rapide && f >= rapide[0] && f < rapide[1];
  const down = enRafale ? (Math.sin(f * 1.6) + 1) / 2 : frappe(f, appuis);
  const faits = appuis.filter((t) => f >= t).length;
  const h = heure ?? plus(base, n ?? faits);
  return (
    <>
      <Chambre />
      {fenetre > 0 && (
        <Svg>
          <rect x={560} y={500} width={400} height={520} fill="#FFE6A8" opacity={fenetre * 0.55} style={{ filter: "blur(14px)" }} />
        </Svg>
      )}
      <Svg>
        {/* table de nuit */}
        <rect x={800} y={1250} width={250} height={310} rx={10} fill="#2A2026" />
        <rect x={800} y={1250} width={250} height={18} fill="#3A2E34" />
        <Radio x={RX} y={1250} s={0.72} jour={jour} heure={h} appui={assis ? 0 : down} sonne={sonne && !assis && down < 0.5} f={f} />
        <Lit>
          {assis ? (
            <Stickman x={560} y={1440} scale={1.1} facing={-1} pose={withLean(poseAssis, breathe(f))} expr={expr} blink={blinkAt(f)}
              outfit={look.outfit} rims={look.rims} cheveux={look.cheveux} tete={look.tete} />
          ) : (
            <Couche f={f} look={look} expr={expr} />
          )}
        </Lit>
        {!assis && <Bras from={EPAULE} bouton={BOUTON} down={down} rim="#9DB8F2" manche={MANCHES[look.outfit]} />}
        {extras}
      </Svg>
    </>
  );
};

// Petits « Zzz » qui montent.
const Zzz: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const t = (f + i * 14) % 42;
      return (
        <text key={i} x={x + t * 1.6 * s} y={y - t * 3 * s} fontFamily={FONT} fontWeight={900} fontSize={(44 + i * 10) * s} fill="#CFDDF2"
          opacity={interpolate(t, [0, 8, 34, 42], [0, 1, 1, 0])}>Z</text>
      );
    })}
  </g>
);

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

const Etincelles: React.FC<{ f: number; x: number; y: number; r?: number }> = ({ f, x, y, r = 150 }) => {
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        const k = 0.6 + 0.4 * Math.sin(f / 4 + i * 1.7);
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r * 0.9;
        const s = 22 * k * Math.min(1, f / 6);
        return <path key={i} d={`M ${px} ${py - s} L ${px + s * 0.28} ${py - s * 0.28} L ${px + s} ${py} L ${px + s * 0.28} ${py + s * 0.28} L ${px} ${py + s} L ${px - s * 0.28} ${py + s * 0.28} L ${px - s} ${py} L ${px - s * 0.28} ${py - s * 0.28} Z`} fill="#FFF4C8" />;
      })}
    </g>
  );
};

// ——— s01 — ouverture : trois appuis… et mardi ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const appuis = T.ouv.map((t) => t - o);
  const defile = T.ouvDefile - o;
  const mardi = T.mardi - o;
  const assis = f >= mardi;
  const enDefile = f >= defile && f < mardi;
  const heure = enDefile ? plus("10:00", Math.floor((f - defile) * 1.5)) : assis ? "10:00" : undefined;
  const jour = f >= mardi ? "MAR" : enDefile && Math.floor((f - defile) / 3) % 2 ? "MAR" : "LUN";
  const fenetre = enDefile ? (Math.sin((f - defile) * 0.9) + 1) / 2 : assis ? 0.6 : 0;
  const faits = appuis.filter((t) => f >= t).length;
  const der = appuis.filter((t) => f >= t).pop() ?? 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.12} to={1.17} origin={ZOOM_LIT} shake={assis && f < mardi + 8 ? 14 : 0}>
        <LitScene f={f} look={TOI_PYJ} assis={assis} expr={assis ? E.panique : DORT} appuis={appuis} base="07:00" jour={jour} heure={heure} fenetre={fenetre}
          extras={<>
            {!enDefile && !assis && <Compte f={f - der} x={890} y={960} n={faits} />}
            {!assis && <Zzz f={f} x={640} y={1080} s={0.9} />}
          </>} />
      </Camera>
      {assis && <Flash f={f - mardi} dur={5} color="rgba(255,240,220,0.5)" />}
      <Tampon f={f - mardi - 2} text="MARDI ?!" color={ROUGE} x={540} y={760} size={130} angle={-7} />
    </AbsoluteFill>
  );
};

// ——— s02 — la règle : 5 minutes pour toi, 1 heure pour le monde ———

const Cadran: React.FC<{ x: number; y: number; r: number; minutes: number; label: string; color: string; k: number }> = ({ x, y, r, minutes, label, color, k }) => {
  if (k <= 0.01) return null;
  const aM = (minutes / 60) * 360;
  const aH = (minutes / 720) * 360 + 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r + 40} fill={color} opacity={0.14} style={{ filter: "blur(20px)" }} />
      <circle r={r} fill="#F2ECDF" stroke={color} strokeWidth={14} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-r + 14} x2={0} y2={-r + 34} stroke="#2A2026" strokeWidth={7} transform={`rotate(${i * 30})`} />
      ))}
      <path d={`M 0 0 L 0 ${-r + 20} A ${r - 20} ${r - 20} 0 ${aM > 180 ? 1 : 0} 1 ${Math.sin((aM * Math.PI) / 180) * (r - 20)} ${-Math.cos((aM * Math.PI) / 180) * (r - 20)} Z`}
        fill={color} opacity={minutes >= 60 ? 0 : 0.35} />
      {minutes >= 60 && <circle r={r - 20} fill={color} opacity={0.35} />}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#15131A" strokeWidth={14} strokeLinecap="round" transform={`rotate(${aH})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={ROUGE} strokeWidth={8} strokeLinecap="round" transform={`rotate(${aM})`} />
      <circle r={12} fill="#15131A" />
      <text x={0} y={-r - 40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={color} letterSpacing={3}>{label}</text>
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const appui = mot(p, "s02", 3);
  const heure = mot(p, "s02", 8);
  const toi = mot(p, "s02b", 0);
  const monde = mot(p, "s02b", 4);
  const kR = ressort(f, 180, 14);
  const sort = lin(f, toi - 6, toi + 4, 0, 1);
  const kT = ressort(f - toi + 2, 200, 13);
  const kM = ressort(f - monde + 2, 200, 13);
  const minToi = lin(f, toi + 4, toi + 24, 0, 5);
  const minMonde = lin(f, monde + 2, monde + 30, 0, 60);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g opacity={1 - sort} transform={`translate(0 ${-sort * 300})`}>
          <g transform={`translate(540 1150) scale(${0.4 + 0.6 * kR}) translate(-540 -1150)`}>
            <Radio x={540} y={1150} s={1.5} heure={f >= appui ? "07:05" : "07:00"} jour="LUN" appui={frappe(f, [appui])} sonne={f < appui - 3} f={f} />
          </g>
          {f >= appui && f < toi && (
            <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill={CYAN} stroke="#15131A" strokeWidth={10} paintOrder="stroke fill">
              {f >= heure ? "" : "+5 MIN ?"}
            </text>
          )}
        </g>
        <Cadran x={290} y={950} r={190} minutes={minToi} label="TOI" color={PECHE} k={kT} />
        <Cadran x={790} y={950} r={190} minutes={minMonde} label="LE MONDE" color={CYAN} k={kM} />
        {kT > 0.01 && (
          <text x={290} y={1250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={PECHE} opacity={Math.min(1, kT)}>5 MIN</text>
        )}
        {kM > 0.01 && (
          <text x={790} y={1250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={CYAN} opacity={Math.min(1, kM)}>1 H</text>
        )}
      </Svg>
      {f < toi && <Tampon f={f - heure} text="5 MIN = 1 H" color={JAUNE} x={540} y={760} size={120} angle={-6} />}
    </AbsoluteFill>
  );
};

// ——— Mobilier ———

const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = SOL, facing = 1, c = "#3A2A30" }) => {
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

const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 100 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={150} fill={JAUNE} opacity={0.12} style={{ filter: "blur(30px)" }} />
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke={ROUGE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

const Telephone: React.FC = () => (
  <g transform="rotate(-12)">
    <ellipse cx={0} cy={-40} rx={74} ry={64} fill="#7FB8E8" opacity={0.18} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.9} />
  </g>
);

// ——— s03 — la réunion interminable ———

export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const genial = mot(p, "s03", 2);
  const reunion = mot(p, "s03", 4);
  const reveil = mot(p, "s03", 9);
  const appui = mot(p, "s03", 11);
  const fin = p.s.s03b ?? d;
  const yeux = mot(p, "s03b", 3);
  const parti = mot(p, "s03b", 8);
  const bebe = mot(p, "s03b", 17);
  const apres = f >= fin;
  const dort = f >= appui + 4 && f < fin + 4;
  const toi = assisA(270, 1.0, 1, withLean(
    poseAt(f, FPS, [[0, P.assisJoie], [reunion, P.assis], [reveil - 4, P.assisTel], [appui + 6, P.assisDort], [yeux, P.assis], [bebe - 2, P.assisJoie]]), breathe(f)));
  const exprToi = exprAt(f, [[0, RAVI], [reunion, FATIGUE], [appui + 4, DORT2], [yeux, EVEILLE], [parti, E.choc], [bebe - 2, E.fier]]);
  const heure = apres ? 16 + lin(f, fin, fin + 8, 0, 0) : 15 + lin(f, 0, d, 0, 0.1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="30% 60%">
        <Bureau />
        <Svg>
          {/* tableau avec la courbe */}
          <g transform="translate(600 560)">
            <rect x={0} y={0} width={420} height={300} rx={10} fill="#F2F2F4" stroke="#2A2A33" strokeWidth={10} />
            <path d="M 30 60 L 120 120 L 200 100 L 290 190 L 390 250" stroke={ROUGE} strokeWidth={10} fill="none" strokeLinecap="round" />
            <text x={30} y={278} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2A2A33">DIAPO 47 / 112</text>
          </g>
          <Horloge x={170} y={640} h={heure} r={78} />
          {!apres && (
            <>
              <Chaise x={600} seat={SIEGE} facing={-1} />
              <Stickman {...assisA(600, 0.95, -1, withLean(P.assis, breathe(f + 20, 0.8)))} {...COLLEGUE} expr={f >= reunion ? FATIGUE : E.neutre} blink={blinkAt(f, 3)} />
              <Stickman x={880} y={SOL} scale={0.98} facing={-1} pose={withLean(poseAt(f, FPS, [[0, P.parle], [reunion, P.pointe], [reveil, P.parle]]), breathe(f, 0.8))}
                {...CHEF} expr={parle(f, reunion - 20, fin, E.neutre)} blink={blinkAt(f, 1)} />
            </>
          )}
          {apres && <Chaise x={600} seat={SIEGE} facing={-1} />}
          <Chaise x={270} seat={SIEGE} facing={1} />
          <Stickman {...toi} {...TOI} expr={exprToi} blink={dort || exprToi === E.fier ? 0 : blinkAt(f)} held={f >= reveil - 4 && f < appui + 10 ? <Telephone /> : undefined} />
          <Table x0={330} x1={540} top={1300} c="#6E5A48" />
          {dort && <Zzz f={f} x={330} y={860} />}
          {f >= genial && f < reunion && <Etincelles f={f - genial} x={300} y={1010} r={130} />}
          {f >= bebe && <Etincelles f={f - bebe} x={300} y={1010} r={140} />}
        </Svg>
      </Camera>
      {apres && <Assombrir a={0.45} />}
      {apres && f < fin + 6 && <Flash f={f - fin} dur={6} color="rgba(0,0,0,0.9)" />}
      {apres && (
        <Svg>
          <Pastille x={540} y={560} text="+1 H DE SIESTE" color={CYAN} k={ressort(f - fin - 4, 220, 13)} fs={58} />
        </Svg>
      )}
      <Tampon f={f - bebe - 4} text="PEAU DE BÉBÉ" color={ROSE} x={720} y={1040} size={84} angle={-8} />
    </AbsoluteFill>
  );
};

// ——— s04 — la main appuie toute seule ———

export const Main: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const matin = mot(p, "s04", 4);
  const main = mot(p, "s04", 8);
  const appui = mot(p, "s04", 10);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.16} to={1.24} origin={ZOOM_LIT}>
        <LitScene f={f} look={TOI_PYJ} expr={DORT} appuis={[appui]} base="07:00" jour="LUN" fenetre={f >= matin ? 0.4 : 0.2}
          extras={<>
            <Zzz f={f} x={640} y={1080} s={0.9} />
            <Compte f={f - appui} x={890} y={960} n={f >= appui ? 1 : 0} />
          </>} />
      </Camera>
      <Svg>
        <Pastille x={540} y={600} text="PILOTE AUTOMATIQUE" color={CYAN} k={ressort(f - main, 220, 13)} fs={54} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Cartes « RÉVEIL N° » : le gros réveil tombe et sonne ———

export const CarteReveil: React.FC<PlanProps & { n: number; titre: string; heure: string; jour?: string }> = ({ f, d, n, titre, heure, jour = "LUN" }) => {
  const kIn = ressort(f, 170, 14);
  const dy = interpolate(kIn, [0, 1], [-1100, 0]);
  const pose = 12;
  const kT = ressort(f - 4, 220, 14);
  const fsT = Math.min(76, 900 / (titre.length * 0.62));
  const zoom = 1 + lin(f, pose, d, 0, 0.05);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 58%, rgba(255,90,70,0.22) 0%, rgba(0,0,0,0) 55%)" }} />
      <Svg>
        <g transform={`translate(${540} ${640}) scale(${0.5 + 0.5 * kT}) translate(-540 -640)`} opacity={Math.min(1, kT * 1.5)}>
          <text x={540} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill={JAUNE} letterSpacing={4}
            style={{ filter: `drop-shadow(0 0 18px ${JAUNE}88)` }}>RÉVEIL N°{n}</text>
        </g>
        <g transform={`translate(540 1120) scale(${zoom}) translate(-540 -1120) translate(0 ${dy}) rotate(${(1 - kIn) * 10} 540 1120)`}>
          <ellipse cx={540} cy={1130} rx={330} ry={34} fill="#000" opacity={0.4} style={{ filter: "blur(10px)" }} />
          <Radio x={540} y={1120} s={1.75} heure={heure} jour={jour} sonne={f >= pose} f={f} />
        </g>
        <text x={540} y={1245} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fsT} fill="#F4F4F8" opacity={lin(f, 8, 14)}>{titre}</text>
      </Svg>
      {f >= pose && f < pose + 5 && <Flash f={f - pose} dur={5} color="rgba(255,120,100,0.35)" />}
    </AbsoluteFill>
  );
};

// ——— s05 — le premier rendez-vous ———

const Gateau: React.FC<{ x: number; y: number; s?: number; mange?: number }> = ({ x, y, s = 1, mange = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-2} rx={80} ry={12} fill="#D9D2C4" />
    <g transform={`scale(${1 - mange * 0.75} ${1 - mange * 0.7})`}>
      <rect x={-56} y={-74} width={112} height={70} rx={10} fill="#6B3A22" />
      <rect x={-56} y={-46} width={112} height={9} fill="#F2C9D6" />
      <path d="M -58 -72 Q -40 -58 -26 -72 Q -12 -58 0 -72 Q 14 -58 26 -72 Q 40 -58 58 -72 L 58 -80 L -58 -80 Z" fill="#F2C9D6" />
      {mange < 0.5 && <circle cx={0} cy={-94} r={12} fill="#D8343A" />}
    </g>
  </g>
);

const Coeur: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#E8434B", o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M 0 12 C -22 -4 -28 -18 -18 -27 C -9 -34 0 -28 0 -19 C 0 -28 9 -34 18 -27 C 28 -18 22 -4 0 12 Z" fill={c} />
);

const Coeurs: React.FC<{ f: number; x: number; y: number; n?: number }> = ({ f, x, y, n = 6 }) => {
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = f - i * 7;
        if (t < 0 || t > 50) return null;
        return <Coeur key={i} x={x + (random(`cx${i}`) - 0.5) * 200 + Math.sin(t / 6 + i) * 16} y={y - t * 6} s={1.3 + random(`cs${i}`) * 0.7} c={ROSE}
          o={interpolate(t, [0, 6, 38, 50], [0, 1, 1, 0])} />;
      })}
    </g>
  );
};

// Liste « LÉO A PRIS : » cochée ligne à ligne.
const Liste: React.FC<{ f: number; coches: number[] }> = ({ f, coches }) => {
  const k = ressort(f - coches[0] + 6, 220, 14);
  if (k <= 0.01) return null;
  const lignes = ["TA CHAISE", "TON DESSERT", "SON NUMÉRO"];
  return (
    <g transform={`translate(560 470) rotate(3) scale(${k})`}>
      <rect x={0} y={0} width={470} height={300} rx={14} fill="#F2E7B8" style={{ filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.5))" }} />
      <text x={30} y={62} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#C8282E">LÉO A PRIS :</text>
      {lignes.map((l, i) => {
        const on = f >= coches[i];
        const kc = ressort(f - coches[i], 300, 12);
        return (
          <g key={l} opacity={on ? 1 : 0.35}>
            <rect x={30} y={92 + i * 66} width={44} height={44} rx={8} fill="none" stroke="#2A2026" strokeWidth={6} />
            {on && <path d={`M ${38} ${116 + i * 66} l 12 14 l 26 -32`} stroke="#2FB357" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round"
              transform={`translate(52 ${114 + i * 66}) scale(${kc}) translate(-52 ${-114 - i * 66})`} />}
            <text x={94} y={128 + i * 66} fontFamily={FONT} fontWeight={900} fontSize={42} fill="#2A2026">{l}</text>
          </g>
        );
      })}
    </g>
  );
};

export const DatePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const retard = mot(p, "s05", 3);
  const assise = mot(p, "s05b", 3);
  const leo = mot(p, "s05b", 5);
  const pris = mot(p, "s05b", 6);
  const chaise = mot(p, "s05b", 10);
  const dessert = mot(p, "s05b", 12);
  const numero = mot(p, "s05b", 15);
  const debut = p.s.s05b ?? 60;
  const xToi = lin(f, 0, retard, -160, 190);
  const marche = f < retard;
  const toiPose = marche ? walkPose(f, 0.55) : poseAt(f, FPS, [[retard, P.souffle], [leo, P.stop], [pris, P.rage]]);
  const exprToi = exprAt(f, [[0, ESSOUFFLE], [debut, E.choc], [leo, E.ebahi], [pris, E.rage]]);
  const menu = lin(f, leo - 4, leo + 4, 0, 1);
  const leoPlace = assisA(500, 0.95, 1, withLean(poseAt(f, FPS, [[0, P.assisCarte], [leo + 4, P.assis], [dessert - 4, P.assisMange], [numero - 2, P.assis]]), breathe(f + 9, 0.8)));
  const crushPlace = assisA(960, 0.95, -1, withLean(poseAt(f, FPS, [[0, P.assis], [numero - 4, P.assisNumero]]), breathe(f + 30, 0.8)));
  const tLeo = jointWorld(leoPlace, "head");
  const note = ressort(f - numero + 2, 240, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="55% 60%">
        <Restaurant />
        <Svg>
          <Horloge x={170} y={660} h={1 + lin(f, 0, retard, 0.5, 1)} r={70} />
          <Chaise x={500} seat={SIEGE} facing={1} />
          <Chaise x={960} seat={SIEGE} facing={-1} />
          <Stickman {...leoPlace} {...LEO} expr={exprAt(f, [[0, E.neutre], [leo, E.sournois], [dessert, E.fier], [numero, E.sournois]])} blink={blinkAt(f, 4)} />
          <Stickman {...crushPlace} {...CRUSH} expr={exprAt(f, [[0, E.joie], [numero - 6, RAVI]])} blink={blinkAt(f, 2)} />
          {menu < 1 && (
            <g transform={`translate(${tLeo.x} ${tLeo.y + menu * 260})`} opacity={1 - menu * 0.9}>
              <rect x={-30} y={-140} width={190} height={260} rx={10} fill="#5A1E2A" stroke="#E9D9C0" strokeWidth={6} />
              <text x={65} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#E9D9C0">MENU</text>
            </g>
          )}
          <Table x0={600} x1={880} top={1290} c="#7A5A44" nappe="#E9E1D0" />
          <Gateau x={690} y={1290} s={1} mange={lin(f, dessert, dessert + 20)} />
          <g transform="translate(820 1290)">
            <rect x={-14} y={-70} width={28} height={70} rx={8} fill="#B9DDF0" opacity={0.7} />
            <circle cx={0} cy={-84} r={12} fill="#FFD08A" opacity={0.8 + 0.2 * Math.sin(f / 3)} />
          </g>
          {note > 0.01 && (
            <g transform={`translate(740 1060) rotate(${-8 + (1 - note) * 30}) scale(${note})`}>
              <rect x={-110} y={-60} width={220} height={120} rx={8} fill="#FFF6E0" style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.5))" }} />
              <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#2A2026">06 ·· ·· ··</text>
              <Coeur x={0} y={36} s={1.1} c="#E8434B" />
            </g>
          )}
          <Coeurs f={f - numero} x={900} y={960} />
          <Stickman x={xToi} y={SOL} scale={1.0} facing={1} pose={withLean(toiPose, breathe(f))} {...TOI} expr={exprToi} blink={blinkAt(f)} />
          {f >= leo && f < leo + 14 && <Onde f={f - leo} x={tLeo.x} y={tLeo.y} color={JAUNE} max={200} />}
        </Svg>
      </Camera>
      <Svg>
        <Liste f={f} coches={[chaise, dessert, numero]} />
      </Svg>
      {f < debut + 6 && <Tampon f={f - retard} text="+1 H DE RETARD" color={ROUGE} x={540} y={640} size={92} angle={-6} />}
    </AbsoluteFill>
  );
};

// ——— s06 — le permis de conduire ———

const AutoEcole: React.FC<{ x: number; y: number; f: number; part: boolean }> = ({ x, y, f, part }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-60} y={-232} width={120} height={44} rx={8} fill="#2E5FD0" />
    <text x={0} y={-200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#F4F4F8">AUTO-ÉCOLE</text>
    <path d="M -230 0 L -230 -70 Q -220 -110 -150 -116 L -90 -186 L 90 -186 L 160 -120 Q 230 -112 236 -70 L 236 0 Z" fill="#F2F2F4" />
    <path d="M -76 -172 L 0 -172 L 0 -122 L -126 -122 Z" fill="#9FC3DA" />
    <path d="M 14 -172 L 82 -172 L 134 -122 L 14 -122 Z" fill="#9FC3DA" />
    <circle cx={50} cy={-150} r={22} fill={C.silhouette} />
    <rect x={-230} y={-80} width={466} height={20} fill="#2E5FD0" />
    {[-140, 150].map((cx) => (
      <g key={cx} transform={`translate(${cx} 4) rotate(${part ? f * 25 : 0})`}>
        <circle r={46} fill="#141218" />
        <circle r={18} fill="#8A8A96" />
        <rect x={-4} y={-18} width={8} height={36} fill="#5A5A66" />
      </g>
    ))}
  </g>
);

const Bus: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-330} y={-300} width={660} height={270} rx={30} fill="#3E9A5A" />
    {[-280, -170, -60, 50, 160].map((wx) => <rect key={wx} x={wx} y={-270} width={92} height={100} rx={10} fill="#BFE3F0" opacity={0.85} />)}
    <rect x={250} y={-270} width={56} height={200} rx={8} fill="#2F7C47" />
    <rect x={-310} y={-150} width={240} height={50} rx={8} fill="#1E2230" />
    <text x={-190} y={-114} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#F5C530">BUS 38</text>
    {[-200, 200].map((cx) => <circle key={cx} cx={cx} cy={-30} r={46} fill="#141218" />)}
  </g>
);

const Calendrier: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(760 820) rotate(5) scale(${k})`}>
      <rect x={-190} y={-190} width={380} height={360} rx={18} fill="#F4F0E6" style={{ filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.55))" }} />
      <rect x={-190} y={-190} width={380} height={96} rx={18} fill={ROUGE} />
      <rect x={-190} y={-120} width={380} height={26} fill={ROUGE} />
      <text x={0} y={-128} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#F4F4F8">PROCHAINE DATE</text>
      <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#2A2026">JUILLET</text>
      <text x={0} y={118} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={ROUGE}>DANS 8 MOIS</text>
      {[-120, 120].map((cx) => <rect key={cx} x={cx - 10} y={-212} width={20} height={50} rx={8} fill="#5A5F70" />)}
    </g>
  );
};

export const Permis: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const arrive = mot(p, "s06", 2);
  const exam = mot(p, "s06", 6);
  const reparti = mot(p, "s06", 9);
  const date = p.s.s06b ?? d;
  const bus = mot(p, "s06b", 5);
  const xToi = lin(f, arrive - 6, exam + 4, -160, 300);
  const court = f < exam + 4;
  const xCar = f < exam ? 720 : 720 + Math.pow(Math.max(0, f - exam), 1.8) * 1.6;
  const toiPose = court ? walkPose(f, 0.6) : poseAt(f, FPS, [[exam + 4, P.stop], [date, P.pleure]]);
  const exprToi = exprAt(f, [[0, ESSOUFFLE], [exam + 2, E.ebahi], [reparti + 4, E.panique], [date, E.sanglots]]);
  const xBus = lin(f, bus - 10, bus + 40, 1500, -500);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="35% 62%">
        <Rue moment="jour" />
        <Svg>
          {/* panneau du centre d'examen */}
          <g transform="translate(120 560)">
            <rect x={-8} y={150} width={16} height={850} fill="#4A4450" />
            <rect x={-110} y={0} width={360} height={160} rx={14} fill="#2E5FD0" stroke="#F4F4F8" strokeWidth={6} />
            <text x={70} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#F4F4F8">EXAMEN</text>
            <text x={70} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#F4F4F8">DU PERMIS</text>
          </g>
          {f >= bus - 10 && <Bus x={xBus} y={1520} />}
          {xCar < 1700 && <g transform={`translate(${xCar} 1560) scale(1.25) translate(${-xCar} -1560)`}><AutoEcole x={xCar} y={1560} f={f} part={f >= exam} /></g>}
          {f >= exam &&
            [0, 1, 2, 3].map((i) => {
              const t = f - exam - i * 4;
              if (t < 0 || t > 26) return null;
              return <circle key={i} cx={xCar - 260 - t * 3} cy={1530 - t * 2} r={20 + t * 2.4} fill="#C9C0B8" opacity={interpolate(t, [0, 26], [0.7, 0])} />;
            })}
          <Stickman x={xToi} y={SOL} scale={1.0} facing={1} pose={withLean(toiPose, breathe(f))} {...TOI} expr={exprToi} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      <Svg>
        <Calendrier k={ressort(f - date, 200, 12)} />
      </Svg>
      {f >= reparti && f < date && <Tampon f={f - reparti} text="TROP TARD" color={ROUGE} x={700} y={1020} size={96} angle={-8} />}
    </AbsoluteFill>
  );
};

// ——— s07 — lundi : cinq réveils, vingt-sept appuis ———

export const Lundi: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const cinq = mot(p, "s07", 4);
  const appuis = T.lundi.map((t) => t - o);
  const enfin = T.enfin - o;
  const vingt = T.vingtSept - o;
  const assis = f >= vingt;
  const rafale = f >= enfin && f < vingt;
  const n = assis ? 27 : rafale ? Math.min(27, 3 + Math.floor(((f - enfin) / (vingt - enfin)) * 24)) : appuis.filter((t) => f >= t).length;
  const heure = rafale ? plus("10:00", Math.floor((f - enfin) * 1.2)) : assis ? "10:00" : undefined;
  const jour = assis ? "MAR" : rafale ? (Math.floor((f - enfin) / 4) % 2 ? "MAR" : "LUN") : "LUN";
  const fenetre = rafale ? (Math.sin((f - enfin) * 0.7) + 1) / 2 : assis ? 0.6 : 0.15;
  const extras = [
    { x: 150, y: 905, s: 0.42 },
    { x: 380, y: 905, s: 0.42 },
    { x: 990, y: 905, s: 0.42 },
    { x: 440, y: 1560, s: 0.42 },
  ];
  const der = appuis.filter((t) => f >= t).pop() ?? 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin={ZOOM_LIT} shake={rafale ? 6 : assis && f < vingt + 8 ? 14 : 0}>
        <LitScene f={f} look={TOI_PYJ} assis={assis} expr={assis ? E.panique : DORT} appuis={appuis} base="07:00" jour={jour} heure={heure}
          rapide={[enfin, vingt]} fenetre={fenetre}
          extras={<>
            <rect x={40} y={905} width={460} height={20} rx={6} fill="#3A2A30" />
            <rect x={880} y={905} width={200} height={20} rx={6} fill="#3A2A30" />
            {extras.map((e, i) => {
              const k = ressort(f - cinq - i * 4, 260, 12);
              if (k <= 0.01) return null;
              return (
                <g key={i} transform={`translate(${e.x} ${e.y}) scale(${k}) translate(${-e.x} ${-e.y})`}>
                  <Radio x={e.x} y={e.y} s={e.s} heure={assis ? "10:00" : "07:00"} jour={assis ? "MAR" : "LUN"} sonne={!assis} f={f + i * 7} />
                </g>
              );
            })}
            {!rafale && !assis && <Compte f={f - der} x={890} y={960} n={n} />}
            {!assis && <Zzz f={f} x={640} y={1080} s={0.9} />}
          </>} />
      </Camera>
      {(rafale || assis) && (
        <Svg>
          <text x={540} y={rafale ? 720 : 700} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={rafale ? 150 : 190} fill={n >= 20 ? ROUGE : JAUNE}
            stroke="#15131A" strokeWidth={16} paintOrder="stroke fill" style={{ filter: `drop-shadow(0 0 20px ${n >= 20 ? ROUGE : JAUNE}88)` }}
            transform={assis ? `translate(540 660) scale(${0.6 + 0.4 * ressort(f - vingt, 260, 10)}) translate(-540 -660)` : undefined}>×{n}</text>
        </Svg>
      )}
      {assis && <Flash f={f - vingt} dur={5} color="rgba(255,240,220,0.5)" />}
    </AbsoluteFill>
  );
};

// ——— s08 — mardi, la course en pyjama, puis la porte du bureau ———

const Facade: React.FC = () => (
  <g>
    <rect x={250} y={640} width={580} height={920} fill="#4E5A6E" />
    <rect x={230} y={620} width={620} height={40} fill="#3A4456" />
    <rect x={330} y={760} width={420} height={110} rx={10} fill="#1E2230" />
    <text x={540} y={836} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={JAUNE} letterSpacing={4}>BUREAUX</text>
    <rect x={370} y={940} width={340} height={620} fill="#9EC3D6" opacity={0.75} />
    <rect x={370} y={940} width={340} height={620} fill="none" stroke="#2A2A33" strokeWidth={16} />
    <line x1={540} y1={940} x2={540} y2={1560} stroke="#2A2A33" strokeWidth={12} />
    <rect x={505} y={1220} width={12} height={90} rx={5} fill="#C9CEDC" />
    <rect x={563} y={1220} width={12} height={90} rx={5} fill="#C9CEDC" />
  </g>
);

export const Course: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const porte = p.s.s08b ?? d;
  const patron = mot(p, "s08b", 5);
  const meme = mot(p, "s08b", 8);
  const g = f - porte;
  if (f < porte) {
    return (
      <AbsoluteFill>
        <Camera f={f} d={porte} from={1.02} to={1.08} origin="50% 60%" shake={4}>
          <Rue moment="jour" decalage={f * 34} />
          <Svg>
            <Stickman x={500} y={SOL} scale={1.1} facing={1} pose={withLean(walkPose(f, 0.75), 12)} {...TOI_PYJ} expr={E.panique} blink={0} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={160 - i * 30} y1={1000 + i * 120} x2={300 - i * 30} y2={1000 + i * 120} stroke="#F4F4F8" strokeWidth={10} strokeLinecap="round"
                opacity={0.4 + 0.3 * Math.sin(f + i)} />
            ))}
          </Svg>
        </Camera>
        <Svg>
          <Pastille x={540} y={570} text="MAR · 10:00" color={ROUGE} k={ressort(f - 2, 220, 13)} fs={64} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const xToi = lin(g, 0, 26, -150, 300);
  const xPat = lin(f, patron - 22, patron + 6, 1250, 790);
  const toiPose = g < 26 ? walkPose(g, 0.75) : poseAt(g, FPS, [[26, P.stop]]);
  const patPose = f < patron + 6 ? walkPose(f, 0.75) : poseAt(f, FPS, [[patron + 6, P.stop]]);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - porte} from={1} to={1.06} origin="50% 55%">
        <Rue moment="jour" />
        <Svg>
          <Facade />
          {f >= patron - 22 && <Stickman x={xPat} y={SOL} scale={1.0} facing={-1} pose={withLean(patPose, breathe(f))} {...PATRON} expr={f < meme ? E.panique : E.choc} blink={0} />}
          <Stickman x={xToi} y={SOL} scale={1.0} facing={1} pose={withLean(toiPose, breathe(f))} {...TOI_PYJ} expr={exprAt(g, [[0, E.panique], [26, ESSOUFFLE], [meme - porte, E.ebahi]])} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      {g < 5 && <Flash f={g} dur={5} color="rgba(255,255,255,0.35)" />}
    </AbsoluteFill>
  );
};

// ——— s09 — en pyjama, lui aussi ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const aussi = mot(p, "s09", 2);
  const trace = mot(p, "s09", 5);
  const toi: Place = { x: 290, y: 1760, scale: 1.3, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.stop], [aussi, P.gene]]), breathe(f)) };
  const pat: Place = { x: 800, y: 1760, scale: 1.3, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.stop], [aussi, P.gene]]), breathe(f + 11)) };
  const tp = jointWorld(pat, "head");
  const zoom = lin(f, trace - 4, trace + 14, 1, 1.35);
  const kCercle = ressort(f - trace - 2, 220, 12);
  // joue du patron : repère de la tête (visage vers -x à l'écran)
  const joue = { x: tp.x - JOUE.x * pat.scale, y: tp.y + JOUE.y * pat.scale };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${(joue.x / 1080) * 100}% ${(joue.y / 1920) * 100}%` }}>
        <Rue moment="jour" blur={20} />
        <Svg>
          <g style={{ filter: "blur(10px)" }}>
            <Facade />
          </g>
          <Stickman {...pat} {...PATRON} expr={exprAt(f, [[0, E.choc], [aussi, E.gene]])} blink={blinkAt(f, 5)} />
          <Stickman {...toi} {...TOI_PYJ} expr={exprAt(f, [[0, E.ebahi], [aussi, E.gene]])} blink={blinkAt(f)} />
          {kCercle > 0.01 && (
            <g opacity={Math.min(1, kCercle * 1.5)}>
              <circle cx={joue.x} cy={joue.y} r={70 * kCercle} fill="none" stroke={JAUNE} strokeWidth={9} />
            </g>
          )}
        </Svg>
      </AbsoluteFill>
      <Svg>
        <Pastille x={540} y={570} text="LUI AUSSI" color={ROSE} k={ressort(f - aussi, 220, 13)} fs={64} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s09b — la boucle : le patron dans son lit, trois appuis ———

export const Boucle: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const appuis = T.boucle.map((t) => t - o);
  const faits = appuis.filter((t) => f >= t).length;
  const der = appuis.filter((t) => f >= t).pop() ?? 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.16} to={1.12} origin={ZOOM_LIT}>
        <LitScene f={f} look={PATRON_LIT} expr={DORT} appuis={appuis} base="07:00" jour="LUN"
          extras={<>
            <Compte f={f - der} x={890} y={960} n={faits} />
            <Zzz f={f} x={640} y={1080} s={0.9} />
          </>} />
      </Camera>
      {f < 5 && <Flash f={f} dur={5} color="rgba(0,0,0,0.8)" />}
    </AbsoluteFill>
  );
};
