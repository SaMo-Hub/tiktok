import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { textTex } from '../../three/Instanced';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { BANC_Y, BUREAU_Y, BUREAU_Z, Salle, SalleKind, Studio } from '../loto3/Decors';
import { Piece } from '../lustig3/Decors';
import { Paysage } from '../rails3/Decors';
import { Coffre } from '../tetzel3/objets';
import { Eclat } from '../miroir3/objets';
import { LOOKS } from './cast';
import { Bat, FACADE_Z, Place, SOCLE_H, STATUE } from './Decors';
import { Canard, Feuille, Kepi, Liasse, Sabre, Serviette, Statue, Vareuse } from './objets';

// Épisode 26 en 3D : « Le cordonnier qui s'est déguisé en capitaine pour prendre une mairie » (Köpenick, 1906).
// Style v2 (comme tickets3). Gabarit « les quatre ordres » : chaque étape est un ordre donné et aussitôt obéi
// (carton ORDRE N° 1 à 4). Lieux : la place de la mairie de Köpenick, la caserne et la prison (Place), le bureau du
// maire et le commissariat (Piece de lustig3), la caisse et le tribunal (Salle de loto3), un champ (Paysage de
// rails3) et le studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Pl: React.FC<SceneP & { bat?: Bat; panneau?: boolean; socle?: boolean }> = ({ c, f, focus, cInf, acts = [], children, bat = 'mairie', panneau, socle }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Place frame={f} bat={bat} panneau={panneau} socle={socle} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Pc: React.FC<SceneP & { enseigne: string }> = ({ c, f, focus, cInf, acts = [], children, enseigne }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Piece frame={f} kind="bureau" enseigne={enseigne} tour={false} table={false} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP & { kind: SalleKind; enseigne?: string }> = ({ c, f, focus, cInf, acts = [], children, kind, enseigne }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind={kind} enseigne={enseigne} dossier={null} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio light={light}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ch: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Paysage ambiance="matin" />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.82, at[2]];
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const SALUT = { r: { x: 46, y: -330 } }; // main droite à la tempe (salut militaire)
const SOLDATS = ['soldat', 'soldat2', 'soldat3', 'sergent'];

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 108, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>UN COSTUME</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.08, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>PREND LA MAIRIE</div>
  </div>
);

// Carton d'ordre : tampon rouge « ORDRE N° n » et l'ordre en dessous
const Ordre: React.FC<{ k: number; n: number; text: string }> = ({ k, n, text }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 240, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'inline-block', border: '10px solid #B0322A', borderRadius: 16, padding: '6px 30px 2px', background: 'rgba(244,238,220,0.94)', fontWeight: 1000, fontSize: 96, color: '#B0322A', letterSpacing: 4, whiteSpace: 'nowrap' }}>ORDRE N° {n}</div>
      <div style={{ marginTop: 14, display: 'inline-block', background: C.ink, borderRadius: 12, padding: '8px 26px', fontWeight: 1000, fontSize: 60, color: '#F4EEDC', whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );

// Soldats en rang (positions données), tournés vers la caméra
const rang = (pos: V3[], expr: Act['expr'] = 'neutre', extra: Partial<Act> = {}): Act[] =>
  pos.map((at, i) => ({ who: SOLDATS[i % 4], at, h: H, expr, seed: 11 + i * 3, ...extra }));

// ===== L0 — « Un cordonnier a pris une mairie avec un costume d'occasion. »
const CAP0: V3 = [0, 0, -1.6];
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.25, 2.6], [0, 1.6, -4], 46, -3) }, { at: d, c: cam([0.3, 1.25, 2.0], [0, 1.65, -4], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        ...rang([[-1.1, 0, -3.0], [-0.5, 0, -3.1], [0.5, 0, -3.1], [1.1, 0, -3.0]], 'neutre', { hands: SALUT }),
        { who: 'capitaine', at: CAP0, h: H, expr: 'malin', seed: 2, gest: 'hanches', tilt: 6, look: { x: 0.2, y: 0 } },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et personne n'a osé lui demander qui il était. »
const PromesseShot: React.FC<ShotProps> = ({ f, cue }) => {
  const os = cue(1, 'osé');
  const c = keys(f, [{ at: 0, c: cam([1.9, 1.5, 1.3], [-0.3, 0.95, -3.6], 42, 4) }, { at: os + 10, c: cam([1.7, 1.48, 0.9], [-0.3, 1.0, -3.6], 40, 5), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        ...rang([[-1.2, 0, -2.6], [-0.55, 0, -2.75]], f >= os ? 'inquiet' : 'neutre', { hands: SALUT, look: { x: 1, y: 0 } }),
        { who: 'maire', at: [-0.1, 0.45, -5.0], h: H, expr: f >= os ? 'peur' : 'inquiet', seed: 5, gest: 'ventre', tilt: -8, look: { x: 1, y: 0 } },
        { who: 'capitaine', at: [0.55, 0, -1.6], h: H, expr: 'grin', seed: 2, gest: 'hanches', tilt: -5, look: { x: -1, y: 0 } },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Berlin, 1906 : Wilhelm Voigt sort de prison, où il a passé vingt-cinq ans. »
const PrisonShot: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([0, 0, -5.4], [0.25, 0, -3.3], f, 4, Math.min(d - 4, 50));
  const marche = f >= 4 && f < Math.min(d - 4, 50);
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.55, 1.6], [0.1, 1.9, -5.5], 44, 0) }, { at: d, c: cam([0.7, 1.5, 0.8], [0.15, 1.7, -5.0], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="prison" acts={[{ who: 'voigt', at, h: H, expr: marche ? 'blase' : 'reve', seed: 3, walk: marche, tilt: marche ? 0 : 8 }]} />
      <Card k={pop(f, 3)} text="WILHELM VOIGT" sub="cordonnier · Berlin, 1906" y={430} rot={-3} />
    </AbsoluteFill>
  );
};
const VP: V3 = [0.25, 0, -3.3];
const VingtCinq: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 1.45, -1.5], [0.25, 1.3, -3.3], 40, -4) }], 0.003), f, 2, d, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="prison" focus={head(VP)} cInf={13} acts={[{ who: 'voigt', at: VP, h: H, expr: 'gene', seed: 3, gest: 'tete', tilt: -10 }]} />
      <Bam k={pop(f, 3) * 0.85} text="25 ANS" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L3 — « La police l'expulse de la ville : un ancien détenu, ça dérange. »
const Expulse: React.FC<ShotProps> = ({ f, cue }) => {
  const ex = cue(3, "l'expulse");
  const de = cue(3, 'dérange');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.5, 1.0], [0.15, 1.3, -2.8], 44, 3) }, { at: de, c: cam([0.18, 1.48, 0.7], [0.15, 1.3, -2.8], 44, 5), dur: 24 }], 0.003), f, [{ at: ex, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="prison" acts={[
        { who: 'agent', at: [0.5, 0, -3.0], h: H, expr: 'colere', seed: 6, gest: 'montreG', tilt: 6, look: { x: -1, y: 0 } },
        { who: 'voigt', at: [-0.2, 0, -2.6], h: H, expr: f >= ex ? 'peur' : 'inquiet', seed: 3, gest: 'ventre', tilt: -10, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={bam(f, ex + 2, 40) * 0.85} text="DEHORS !" x={540} y={1170} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Alors il achète chez des brocanteurs les morceaux d'un uniforme de capitaine. »
const VB: V3 = [-0.22, 0, 0];
const Brocante: React.FC<ShotProps> = ({ f, cue }) => {
  const br = cue(4, 'brocanteurs');
  const mo = cue(4, 'morceaux');
  const un = cue(4, 'uniforme');
  const ca = cue(4, 'capitaine');
  const k1 = ease(f, br, br + 8), k2 = ease(f, mo, mo + 8), k3 = ease(f, un, un + 8);
  const gone = ease(f, ca - 2, ca + 4);
  const look = f >= ca + 2 ? 'capitaine' : f >= un + 6 ? 'voigtVar' : f >= mo + 6 ? 'voigtCas' : 'voigt';
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.6, 3.1], [0.05, 1.55, 0], 44, -3) }, { at: ca, c: cam([0.05, 1.55, 2.6], [0, 1.45, 0], 44, -4), dur: 24 }], 0.003), f, [{ at: ca + 2, amp: 2 }]);
  const bob = (i: number) => Math.sin((f + i * 20) / 10) * 0.04;
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'brocanteur', at: [0.72, 0, -1.2], h: H, expr: 'grin', seed: 8, gest: 'invite', tilt: -6, look: { x: -1, y: 0 } },
        { who: look, at: VB, h: H, expr: f >= ca + 2 ? 'malin' : 'pense', seed: 3, gest: f >= ca + 2 ? 'hanches' : 'menton', tilt: f >= ca + 2 ? 8 : -6 },
      ]}>
        {k1 * (1 - gone) > 0.01 && <Kepi at={[-0.45, 1.74 + bob(0), 0.1]} rot={[0.3, 0.3, 0]} s={1.3 * k1 * (1 - gone)} prix="2 M" />}
        {k2 * (1 - gone) > 0.01 && <Vareuse at={[0.05, 1.74 + bob(1), 0.05]} rot={[0, -0.1, 0.05]} s={0.75 * k2 * (1 - gone)} prix="8 M" />}
        {k3 * (1 - gone) > 0.01 && <Sabre at={[0.5, 1.72 + bob(2), 0.15]} rot={[0, 0, 0.5]} s={0.8 * k3 * (1 - gone)} prix="3 M" />}
        {gone > 0 && gone < 1 && <Eclat at={[VB[0], 1.3, 0.3]} s={1.6 * gone} k={1 - gone} />}
      </St>
      <Card k={pop(f, 2)} text="D'OCCASION" sub="chez des brocanteurs" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Le 16 octobre, il arrête des soldats en pleine relève de la garde. »
const CAPC: V3 = [0.9, 0, -0.6];
const Caserne: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ar = cue(5, 'arrête');
  const stop = ar + 6;
  const col = (i: number): V3 => {
    const x0 = -4.2 - i * 0.75, x1 = -0.4 - i * 0.75;
    return walkTo([x0, 0, -1.9], [x1, 0, -1.9], f, 0, stop);
  };
  const c = keys(f, [{ at: 0, c: cam([1.9, 1.5, 4.4], [-0.6, 1.5, -2], 44, 0) }, { at: d, c: cam([1.6, 1.5, 3.6], [-0.3, 1.5, -2], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="caserne" acts={[
        ...[0, 1, 2].map((i) => ({ who: SOLDATS[i], at: col(i), h: H, expr: (f >= stop ? 'inquiet' : 'neutre') as Act['expr'], seed: 11 + i, walk: f < stop, look: { x: 1, y: 0 } })),
        { who: 'capitaine', at: CAPC, h: H, expr: f >= ar ? 'colere' : 'malin', seed: 2, gest: f >= ar ? 'leve' : 'hanches', tilt: 6, look: { x: -1, y: 0 } },
      ]} />
      <Card k={pop(f, 2)} text="16 OCTOBRE 1906" sub="midi, relève de la garde" y={250} rot={-3} />
      <Bam k={bam(f, ar + 2, 24) * 0.8} text="HALTE !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Premier ordre : « Suivez-moi. » »
const Ordre1: React.FC<ShotProps> = ({ f, cue, d }) => {
  const su = cue(6, 'suivez-moi');
  const c = punch(keys(f, [{ at: 0, c: cam([0.55, 1.5, 1.0], [0.75, 1.35, -0.6], 40, 4) }], 0.003), f, su, d, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="caserne" focus={head(CAPC)} cInf={13} acts={[{ who: 'capitaine', at: CAPC, h: H, expr: f >= su ? 'colere' : 'malin', seed: 2, gest: 'doigt', tilt: -8, look: { x: -0.5, y: 0 } }]} />
      <Ordre k={pop(f, 1)} n={1} text="« SUIVEZ-MOI ! »" />
    </AbsoluteFill>
  );
};

// ===== L7 — « Et ils le suivent. »
const Suivent: React.FC<ShotProps> = ({ f, d }) => {
  const cap = walkTo([0.6, 0, -0.9], [2.8, 0, -0.9], f, 0, d + 20);
  const sol = (i: number) => walkTo([-0.6 - i * 0.8, 0, -1.3], [1.6 - i * 0.8, 0, -1.3], f, 2 + i * 2, d + 22);
  const c = keys(f, [{ at: 0, c: cam([0.6, 1.6, 4.6], [0.3, 1.3, -1], 44, 3) }, { at: d, c: cam([1.3, 1.6, 4.3], [1.0, 1.3, -1], 44, 4), dur: d }], 0.003);
  return (
    <Pl c={c} f={f} bat="caserne" acts={[
      { who: 'capitaine', at: cap, h: H, expr: 'grin', seed: 2, walk: true, look: { x: 1, y: 0 } },
      ...[0, 1, 2].map((i) => ({ who: SOLDATS[i], at: sol(i), h: H, expr: 'neutre' as const, seed: 11 + i, walk: true, look: { x: 1, y: 0 } })),
    ]} />
  );
};

// ===== L8 — « Il en ramasse d'autres, et file en train jusqu'à Köpenick. »
const Troupe: React.FC<ShotProps> = ({ f, d }) => {
  const n = Math.min(10, 3 + Math.floor(f / 4));
  const z0 = -4.2 + (f / 30) * 1.1;
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.75, 4.5], [0, 1.3, -3], 44, -3) }, { at: d, c: cam([0.7, 1.7, 4.0], [0, 1.3, -2.6], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} bat="caserne" acts={[
        { who: 'capitaine', at: [0, 0, z0 + 1.0], h: H, expr: 'joie', seed: 2, walk: true },
        ...Array.from({ length: n }, (_, i) => ({ who: SOLDATS[i % 4], at: [(i % 2 ? 0.45 : -0.45), 0, z0 - Math.floor(i / 2) * 0.85] as V3, h: H, expr: 'neutre' as const, seed: 11 + i, walk: true })),
      ]} />
      <Bam k={pop(f, 8) * 0.75} text={`× ${n}`} x={800} y={1150} rot={8} />
    </AbsoluteFill>
  );
};
const Arrivee: React.FC<ShotProps> = ({ f, d }) => {
  const cap = walkTo([-5.5, 0, -1.4], [-0.6, 0, -2.2], f, 0, d + 10);
  const c = keys(f, [{ at: 0, c: cam([3.4, 2.2, 7.4], [-0.5, 3.6, -5], 46, 0) }, { at: d, c: cam([2.8, 2.0, 6.4], [-0.5, 3.3, -5], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'capitaine', at: cap, h: H, expr: 'malin', seed: 2, walk: true, look: { x: 1, y: 0 } },
        ...[0, 1, 2, 3, 4, 5].map((i) => ({ who: SOLDATS[i % 4], at: [cap[0] - 0.9 - Math.floor(i / 2) * 0.8, 0, cap[2] + (i % 2 ? 0.45 : -0.35) + Math.floor(i / 2) * 0.15] as V3, h: H, expr: 'neutre' as const, seed: 11 + i, walk: true, look: { x: 1, y: 0 } })),
      ]} />
      <Card k={pop(f, 3)} text="KÖPENICK" sub="en train, dans la banlieue de Berlin" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Deuxième ordre : bloquez les sorties de la mairie. »
const Ordre2: React.FC<ShotProps> = ({ f, cue, d }) => {
  const bl = cue(9, 'bloquez');
  const k = ease(f, bl, bl + 14);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 1.55, 2.6], [0, 1.9, -5], 44, -4) }, { at: d, c: cam([0.5, 1.55, 2.1], [0, 1.95, -5], 44, -5), dur: d }], 0.003), f, [{ at: bl + 12, amp: 2 }]);
  const lerp = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'soldat', at: lerp([-0.7, 0, -2.6], [-1.15, 0.45, -5.0]), h: H, expr: 'neutre', seed: 11, walk: k > 0 && k < 1 },
        { who: 'soldat2', at: lerp([0.7, 0, -2.6], [1.15, 0.45, -5.0]), h: H, expr: 'neutre', seed: 12, walk: k > 0 && k < 1 },
        { who: 'capitaine', at: [0.25, 0, -1.4], h: H, expr: 'colere', seed: 2, gest: 'montreG', tilt: 6, look: { x: -1, y: 0 } },
      ]} />
      <Ordre k={pop(f, 1)} n={2} text="BLOQUEZ LES SORTIES" />
    </AbsoluteFill>
  );
};

// ===== L10 — « Troisième ordre : arrêtez le maire. »
const MA: V3 = [0.35, 0, -2.3];
const Ordre3: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ma = cue(10, 'maire');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.1, 1.5, 1.6], [0.1, 1.3, -2.2], 44, 3) }, { at: d, c: cam([-0.05, 1.48, 1.3], [0.15, 1.32, -2.2], 44, 4), dur: d }], 0.003), f, [{ at: ma, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} enseigne="BÜRGERMEISTER" acts={[
        { who: 'soldat3', at: [0.95, 0, -2.6], h: H, expr: 'neutre', seed: 13, look: { x: -1, y: 0 } },
        { who: 'maire', at: MA, h: H, expr: f >= ma ? 'peur' : 'choc', seed: 5, gest: f >= ma ? 'bras' : 'ventre', tilt: f >= ma ? 10 : -4 },
        { who: 'capitaine', at: [-0.5, 0, -1.3], h: H, expr: 'colere', seed: 2, gest: 'doigt', tilt: -6, look: { x: 1, y: 0 } },
      ]} />
      <Ordre k={pop(f, 1)} n={3} text="ARRÊTEZ LE MAIRE" />
    </AbsoluteFill>
  );
};

// ===== L11 — « Le chef de la police demande juste la permission d'aller prendre son bain. »
const CH: V3 = [0.35, 0, -1.9];
const Bain: React.FC<ShotProps> = ({ f, cue }) => {
  const ba = cue(11, 'bain');
  const pe = cue(11, 'permission');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 1.5], [0.0, 1.3, -1.8], 44, 0) }, { at: ba, c: cam([0.05, 1.48, 1.15], [0.05, 1.32, -1.8], 44, -3), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} enseigne="BÜRGERMEISTER" acts={[
        { who: 'chef', at: CH, h: H, expr: f >= pe ? 'grin' : 'gene', seed: 7, hands: { r: { x: 70, y: -200 }, l: { x: -50, y: -190 } }, tilt: f >= pe ? 10 : -4, look: { x: -1, y: 0 } },
        { who: 'capitaine', at: [-0.45, 0, -1.4], h: H, expr: f >= ba ? 'blase' : 'pense', seed: 2, gest: f >= ba ? 'tete' : 'menton', tilt: f >= ba ? 10 : -6, look: { x: 1, y: 0 } },
      ]}>
        <Serviette at={onBoard(CH, c, 78, -170, 0.12)} rot={[0, faceCam(c, CH), 0.1]} />
        <Canard at={onBoard(CH, c, -52, -205, 0.14)} s={1.1} />
      </Pc>
      <Card k={pop(f, 2)} text="LE CHEF DE LA POLICE" y={250} rot={3} />
      <Bam k={bam(f, ba + 2, 40) * 0.8} text="UN BAIN ?!" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Quatrième ordre : ouvrez la caisse. »
const COFFRE: V3 = [0, BUREAU_Y + 0.012, BUREAU_Z];
const Ordre4: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ca = cue(12, 'caisse');
  const op = ease(f, ca - 4, ca + 14);
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.85, 2.0], [0, 1.05, -1.5], 44, -3) }], 0.003), f, ca, d, 0.006);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="bureau" enseigne="STADTKASSE" acts={[
        { who: 'tresorier', at: [0.5, 0, -2.25], h: H, expr: op > 0.5 ? 'peur' : 'inquiet', seed: 9, gest: 'ventre', tilt: -8, look: { x: -1, y: 0 } },
        { who: 'capitaine', at: [-0.55, 0, -0.75], h: H, expr: op > 0.5 ? 'grin' : 'malin', seed: 2, gest: 'doigt', tilt: 6, look: { x: 1, y: 0 } },
      ]}>
        <Coffre at={COFFRE} s={0.8} open={op} fill={0.8} />
        {op > 0.4 && <Eclat at={[COFFRE[0], COFFRE[1] + 0.45, COFFRE[2] + 0.1]} s={0.9 * op} k={op} color="#ffe08a" />}
      </Sa>
      <Ordre k={pop(f, 1)} n={4} text="OUVREZ LA CAISSE" />
    </AbsoluteFill>
  );
};

// ===== L13 — « Il repart avec plus de trois mille marks, et signe le reçu du nom de son ancien directeur de prison. »
const Argent: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ma = cue(13, 'marks');
  const c = punch(keys(f, [{ at: 0, c: cam([0.15, 1.55, 2.6], [0, 1.2, 0], 42, 3) }], 0.003), f, ma, d, 0.006);
  const piles = [[-0.35, 0.1], [0, 0.25], [0.35, 0.1], [-0.18, -0.15], [0.2, -0.12]];
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'capitaine', at: [0, 0, -0.9], h: H, expr: 'joie', seed: 2, gest: 'leve', tilt: 8 }]}>
        <mesh position={[0, 0.45, 0.2]} castShadow receiveShadow><cylinderGeometry args={[0.6, 0.65, 0.9, 24]} /><meshStandardMaterial color="#E8E0D0" roughness={0.6} /></mesh>
        {piles.map(([x, z], i) => {
          const k = ease(f, 4 + i * 5, 10 + i * 5);
          return k > 0 ? <Liasse key={i} at={[x, 0.9 + (1 - k) * 1.2, 0.2 + z]} ry={i * 0.7} n={8} /> : null;
        })}
      </St>
      <Bam k={pop(f, ma) * 0.75} text="3 557 MARKS" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};
const Recu: React.FC<ShotProps> = ({ f, cue, d }) => {
  const di = cue(13, 'directeur');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.3, 1.9], [0, 1.25, 0], 40, 3) }, { at: d, c: cam([0.0, 1.3, 1.6], [0, 1.25, 0], 40, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Feuille kind="recu" at={[0, 1.45 + Math.sin(f / 12) * 0.02, 0]} rot={[0, Math.sin(f / 18) * 0.12, 0.05]} s={2.2} />
        <spotLight position={[0.5, 3, 2]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Card k={pop(f, di - 4)} text="SON ANCIEN DIRECTEUR" sub="de prison" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « En fait, personne n'a regardé l'homme : tout le monde a obéi à l'uniforme. »
const EnFait: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ho = cue(14, "l'homme");
  const un = cue(14, "l'uniforme");
  const civil = f >= ho && f < un;
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.5, 3.2], [0, 1.25, 0], 44, 0) }, { at: d, c: cam([0.05, 1.45, 2.7], [0, 1.25, 0], 44, 3), dur: d }], 0.002), f, un, 25, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={0.8} acts={[
        { who: civil ? 'voigt' : 'capitaine', at: [0, 0, 0], h: H, expr: civil ? 'gene' : 'malin', seed: 2, gest: civil ? 'ventre' : 'hanches', tilt: civil ? -8 : 6 },
        ...rang([[-0.75, 0, -0.7], [0.75, 0, -0.7]], civil ? 'blase' : 'neutre', civil ? { look: { x: 0, y: -1 } } : { hands: SALUT }),
      ]}>
        <spotLight position={[0, 4.5, 1.5]} angle={0.45} penumbra={0.5} intensity={50} distance={8} color="#fff4dc" />
        {f >= un && f < un + 10 && <Eclat at={[0, 1.2, 0.3]} s={1.5 * (1 - (f - un) / 10)} k={1 - (f - un) / 10} />}
      </St>
      <Card k={pop(f, 2)} text="EN FAIT…" y={250} rot={-3} />
      <Bam k={bam(f, un + 2, d) * 0.7} text="L'UNIFORME" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L15 — « C'est comme un gilet fluo et un casque : on te laisse entrer partout. »
const PORTE_Z = -1.6;
const Fluo: React.FC<ShotProps> = ({ f, cue, d }) => {
  const en = cue(15, 'entrer');
  const at = walkTo([0.05, 0, 0.3], [0.05, 0, PORTE_Z - 0.6], f, en - 6, d + 8);
  const tex = textTex('porte-interdite', 512, 256, '#B0322A', [{ text: 'ENTRÉE', size: 90, y: 100, color: '#fff', weight: 900 }, { text: 'INTERDITE', size: 80, y: 196, color: '#fff', weight: 900 }], '#fff');
  const c = keys(f, [{ at: 0, c: cam([0.05, 1.5, 3.3], [0.05, 1.35, -1], 44, 4) }, { at: d, c: cam([0.05, 1.5, 2.9], [0.05, 1.4, -1.2], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'fluo', at, h: H, expr: 'malin', seed: 4, walk: f >= en - 6, gest: f < en - 6 ? 'hanches' : undefined, tilt: 6 }]}>
        <group position={[0.05, 0, PORTE_Z]}>
          {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 1.15, 0]} castShadow><boxGeometry args={[0.16, 2.3, 0.2]} /><meshStandardMaterial color="#6a5a4a" /></mesh>)}
          <mesh position={[0, 2.36, 0]}><boxGeometry args={[1.4, 0.16, 0.2]} /><meshStandardMaterial color="#6a5a4a" /></mesh>
          <mesh position={[-0.55 - 0.5 * ease(f, en - 10, en + 4), 1.1, -0.02]} rotation={[0, -1.4 * ease(f, en - 10, en + 4), 0]}><boxGeometry args={[1.08, 2.2, 0.05]} /><meshStandardMaterial color="#8a6a4a" /></mesh>
          <mesh position={[0, 2.75, 0.02]}><planeGeometry args={[1.0, 0.5]} /><meshStandardMaterial map={tex} /></mesh>
        </group>
      </St>
      <Card k={pop(f, 2)} text="LE GILET FLUO" y={410} rot={3} />
      <Bam k={bam(f, en, d) * 0.75} text="ENTREZ !" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Le maire part sous escorte, et Voigt abandonne son uniforme dans un champ. »
const Fiacre: React.FC<ShotProps> = ({ f, d }) => {
  const m = walkTo([0, 0.45, -4.9], [1.6, 0, -1.6], f, 0, d + 20);
  const c = keys(f, [{ at: 0, c: cam([2.6, 1.6, 2.6], [0.2, 1.5, -3.6], 44, 0) }, { at: d, c: cam([2.9, 1.6, 2.0], [0.7, 1.4, -3], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'soldat', at: [m[0] - 0.75, 0, m[2] - 0.3], h: H, expr: 'neutre', seed: 11, walk: true, look: { x: 1, y: 0 } },
        { who: 'maire', at: [m[0], 0, m[2]], h: H, expr: 'blase', seed: 5, walk: true, tilt: -10, look: { x: 1, y: 0 } },
        { who: 'soldat2', at: [m[0] + 0.75, 0, m[2] + 0.3], h: H, expr: 'neutre', seed: 12, walk: true, look: { x: 1, y: 0 } },
      ]} />
      <Card k={pop(f, 2)} text="SOUS ESCORTE" sub="direction Berlin" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PILE: V3 = [0.35, 0, 0.3];
const Champ: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([0.0, 0, 0.0], [-1.0, 0, -2.4], f, 10, d + 30);
  const c = keys(f, [{ at: 0, c: cam([0.9, 0.85, 2.4], [0.0, 0.7, -0.6], 44, 4) }, { at: d, c: cam([0.8, 0.95, 2.1], [-0.2, 0.8, -0.8], 44, 5), dur: d }], 0.003);
  return (
    <Ch c={c} f={f} focus={[PILE[0], 0.2, PILE[2]]} cInf={11} acts={[{ who: 'voigtNu', at, h: H, expr: 'malin', seed: 3, walk: f >= 10, look: { x: -1, y: 0 } }]}>
      <Vareuse at={[PILE[0], 0.07, PILE[2]]} rot={[0, 0.4, 0]} plie />
      <Kepi at={[PILE[0] + 0.05, 0.2, PILE[2]]} rot={[0.1, 0.8, 0]} />
      <Sabre at={[PILE[0] - 0.2, 0.03, PILE[2] + 0.35]} rot={[-Math.PI / 2, 0, 1.1]} />
    </Ch>
  );
};

// ===== L17 — « Dix jours plus tard, un ancien codétenu le dénonce pour la récompense. »
const Denonce: React.FC<ShotProps> = ({ f, cue }) => {
  const de = cue(17, 'dénonce');
  const re = cue(17, 'récompense');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 1.6], [0.05, 1.3, -1.8], 44, -3) }, { at: re, c: cam([0.05, 1.48, 1.3], [0.05, 1.32, -1.8], 44, -5), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} enseigne="POLIZEI" acts={[
        { who: 'codetenu', at: [-0.38, 0, -1.6], h: H, expr: f >= re ? 'grin' : 'sournois', seed: 4, gest: f >= de ? 'doigt' : 'menton', tilt: 10, look: { x: 1, y: 0 } },
        { who: 'inspecteur', at: [0.42, 0, -2.0], h: H, expr: f >= de ? 'choc' : 'pense', seed: 7, gest: 'lit', tilt: -6, look: { x: -1, y: 0 } },
      ]} />
      <Card k={pop(f, 2)} text="10 JOURS PLUS TARD" y={250} rot={-3} />
      <Bam k={bam(f, re + 2, 60) * 0.7} text="3 000 MARKS" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Il jure qu'il voulait seulement un passeport. »
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const ACCUSE: V3 = [-0.32, 0, -0.2];
const PasseportShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pa = cue(18, 'passeport');
  const k = ease(f, pa - 4, pa + 6);
  const c = keys(f, [{ at: 0, c: cam([0.7, 1.15, 2.9], [-0.05, 1.6, -1.8], 46, 0) }, { at: d, c: cam([0.6, 1.1, 2.5], [-0.1, 1.6, -1.8], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="tribunal" acts={[
        { who: 'juge', at: JUGE, h: H, expr: f >= pa ? 'blase' : 'pense', seed: 6, gest: 'lit', tilt: -6 },
        { who: 'voigtNu', at: ACCUSE, h: H, expr: 'reve', seed: 3, gest: 'ventre', tilt: 12 },
      ]}>
        {k > 0 && <Feuille kind="passeport" at={[ACCUSE[0] + 0.55, 1.95, ACCUSE[2] + 0.3]} rot={[0, -0.2, 0.1]} s={1.3 * k} />}
        {k > 0 && k < 1 && <Eclat at={[ACCUSE[0] + 0.55, 1.95, ACCUSE[2] + 0.4]} s={1.2} k={1 - k} />}
      </Sa>
      <Card k={pop(f, 2)} text="LE PROCÈS" sub="décembre 1906" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Bonne nouvelle : il a pris la mairie. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.5, -1.4], [0, 1.55, -5], 44, -4) }, { at: d, c: cam([0.3, 1.5, -1.8], [0, 1.6, -5], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        ...rang([[-1.2, 0.45, -5.0], [1.2, 0.45, -5.0]], 'neutre', { hands: SALUT }),
        { who: 'capitaine', at: [0, 0.45, -4.85], h: H, expr: 'joie', seed: 2, gest: 'leve', tilt: 8 },
      ]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Mauvaise nouvelle : les passeports ne se faisaient pas à la mairie. »
const Mauvaise: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pa = cue(20, 'passeports');
  const c = kicks(keys(f, [{ at: 0, c: cam([1.55, 1.8, -1.9], [1.8, 2.05, -5], 42, 4) }, { at: d, c: cam([1.6, 1.8, -2.2], [1.82, 2.08, -5], 42, 5), dur: d }], 0.003), f, [{ at: pa, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} panneau acts={[{ who: 'capitaine', at: [1.3, 0.45, -4.6], h: H, expr: f >= pa ? 'choc' : 'joie', seed: 2, gest: f >= pa ? 'tete' : 'leve', tilt: f >= pa ? -12 : 8, look: { x: 1, y: 0 } }]} />
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Condamné à quatre ans, il est gracié par l'empereur. »
const Condamne: React.FC<ShotProps> = ({ f, cue, d }) => {
  const qu = cue(21, 'quatre');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.05, 1.5, 3.0], [-0.1, 1.45, -1.6], 44, -3) }, { at: d, c: cam([0.05, 1.5, 2.7], [-0.1, 1.5, -1.6], 44, -4), dur: d }], 0.003), f, [{ at: qu, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="tribunal" acts={[
        { who: 'juge', at: JUGE, h: H, expr: 'colere', seed: 6, gest: 'doigt', tilt: 6 },
        { who: 'voigtNu', at: ACCUSE, h: H, expr: f >= qu ? 'peur' : 'inquiet', seed: 3, gest: 'ventre', tilt: -10 },
      ]} />
      <Bam k={pop(f, qu) * 0.85} text="4 ANS" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};
const EmpereurShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.5, 2.8], [0, 1.3, 0], 44, 4) }, { at: d, c: cam([0.15, 1.45, 2.4], [0, 1.3, 0], 44, 6), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'empereur', at: [-0.15, 0, 0], h: H, expr: 'rire', seed: 4, laugh: true, gest: 'ventre', tilt: 6 }]}>
        <Feuille kind="grace" at={[0.38, 1.6 + Math.sin(f / 10) * 0.03, 0.3]} rot={[0, -0.3, -0.12]} s={1.15} />
      </St>
      <Card k={pop(f, 2)} text="GUILLAUME II" sub="grâce, août 1908" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Aujourd'hui, devant la mairie de Köpenick, le cordonnier a sa statue. »
const ST_TOP: V3 = [STATUE[0], SOCLE_H + 0.1, STATUE[2]];
const StatueShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const sta = cue(22, 'statue');
  const c = punch(keys(f, [{ at: 0, c: cam([4.6, 0.9, 2.6], [2.4, 2.6, FACADE_Z]), dur: 1 }, { at: Math.min(d, sta + 10), c: cam([3.6, 1.9, 1.6], [2.6, 2.3, STATUE[2]], 44, -3), dur: Math.min(d, sta + 10) }], 0.002), f, sta, 25, 0.005);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} socle>
        <Statue at={ST_TOP} ry={0.25} />
      </Pl>
      <Card k={pop(f, 2)} text="AUJOURD'HUI" sub="devant la mairie de Köpenick" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Le maire, lui, n'en a pas. »
const Fin: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2.15, 1.5, 1.9], [2.35, 1.55, STATUE[2]], 44, 4) }, { at: d, c: cam([2.15, 1.5, 1.6], [2.35, 1.6, STATUE[2]], 44, 5), dur: d }], 0.003);
  return (
    <Pl c={c} f={f} socle acts={[{ who: 'maire', at: [1.85, 0, STATUE[2] + 0.75], h: H, expr: 'blase', seed: 5, gest: 'hanches', tilt: -12, look: { x: 1, y: -0.6 } }]}>
      <Statue at={ST_TOP} ry={0.25} />
    </Pl>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, prison: PrisonShot, vingtcinq: VingtCinq, expulse: Expulse, brocante: Brocante,
  caserne: Caserne, ordre1: Ordre1, suivent: Suivent, troupe: Troupe, arrivee: Arrivee, ordre2: Ordre2, ordre3: Ordre3, bain: Bain,
  ordre4: Ordre4, argent: Argent, recu: Recu, enfait: EnFait, fluo: Fluo, fiacre: Fiacre, champ: Champ, denonce: Denonce,
  passeport: PasseportShot, bonne: Bonne, mauvaise: Mauvaise, condamne: Condamne, empereur: EmpereurShot, statue: StatueShot, fin: Fin,
};
