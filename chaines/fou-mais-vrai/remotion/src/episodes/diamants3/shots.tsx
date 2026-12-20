import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { Label } from '../hasard3/objets';
import { Eclat } from '../miroir3/objets';
import { Liasse } from '../kopenick3/objets';
import { Journal } from '../reveil3/objets';
import { LOOKS } from './cast';
import { Ambiance, Banque, Jardin, Plateau, TABLE, TABLE_Y } from './Decors';
import { Gemme, Loupe, Oeuf, Pelle, Poignee, Retournee, Sac, Sorte, Tente, Trou } from './objets';

// Épisode 36 en 3D : « Les deux cousins qui ont semé des diamants dans le désert » (le canular de 1872).
// Style v2 (comme tickets3). Gabarit « la cote de la mine » : un carton de tableau de bourse (`Cote` : montant qui
// défile jusqu'à sa valeur, flèche verte ou rouge, légende) marque chaque tournant : 20 000 $ (le sac acheté),
// 150 000 $ (Tiffany), 660 000 $ (payés aux cousins), 0 $ (la fraude).
// Lieux : le plateau du Colorado (nuit des cousins, jour de l'ingénieur, automne de King), la banque de San Francisco,
// la bijouterie de New York, le studio (pierres, journal), un jardin d'aujourd'hui (analogie des œufs de Pâques).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Pl: React.FC<SceneP & { amb?: Ambiance }> = ({ c, f, focus, cInf, acts = [], children, amb = 'jour' }) => (
  <Scene3D cam={c} post={v2(amb === 'nuit' ? 'nuit' : amb === 'automne' ? 'dore' : 'jour', c, focus, cInf)} env={amb === 'nuit' ? 0.15 : 0.35}>
    <Plateau ambiance={amb}>{children}</Plateau>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ba: React.FC<SceneP & { enseigne?: string; bijou?: boolean }> = ({ c, f, focus, cInf, acts = [], children, enseigne, bijou }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Banque enseigne={enseigne} bijouterie={bijou}>{children}</Banque>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.25}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ja: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Jardin>{children}</Jardin>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 9 / p.text.length)} {...p} />;

const H = 1.6;
const SF = 'SAN FRANCISCO';

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: '#E8402A', letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: `5px ${C.ink}` }}>ILS ONT PLANTÉ</div>
    <div style={{ fontWeight: 1000, fontSize: 86, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>DES DIAMANTS</div>
  </div>
);

// Carton « cote de la mine » (gabarit de l'épisode) : montant qui défile de `from` à `v` (t : 0 → 1)
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const Cote: React.FC<{ k: number; v: number; from?: number; t?: number; legende: string; haut?: boolean; titre?: string; rot?: number }> = ({ k, v, from = 0, t = 1, legende, haut = true, titre = 'VALEUR DES PIERRES', rot = -2 }) => {
  if (k <= 0) return null;
  const tt = Math.max(0, Math.min(1, t));
  const val = from + (v - from) * (1 - (1 - tt) ** 3);
  const col = haut ? '#4CE070' : '#FF4A3A';
  return (
    <div style={{ position: 'absolute', left: 540, top: 205, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT, width: 860 }}>
      <div style={{ background: '#12241A', border: `8px solid ${C.ink}`, borderRadius: 20, padding: '14px 30px 18px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 1000, fontSize: 46, color: '#C8E0C8', letterSpacing: 2, whiteSpace: 'nowrap' }}>{titre}</div>
          <div style={{ fontWeight: 1000, fontSize: 40, color: C.ink, background: '#F5D33A', borderRadius: 12, padding: '2px 16px', border: `4px solid ${C.ink}` }}>1872</div>
        </div>
        <div style={{ marginTop: 6, fontWeight: 1000, fontSize: 132, lineHeight: 1.05, color: col, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 24px ${col}66` }}>
          {haut ? '▲' : '▼'} {fmt(val)} $
        </div>
        <div style={{ marginTop: 2, fontWeight: 1000, fontSize: 48, color: '#F4EEDC', whiteSpace: 'nowrap' }}>{legende}</div>
      </div>
    </div>
  );
};

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 230 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 64, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 1000, fontSize: 42, color: '#B8402A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Pierres qui tombent d'une main vers un point (semis en boucle)
const Semis: React.FC<{ f: number; a: V3; b: V3; n?: number; per?: number; kinds?: Sorte[] }> = ({ f, a, b, n = 5, per = 14, kinds = ['diamant', 'rubis', 'diamant', 'emeraude', 'diamant'] }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t = ((f + (i * per) / n) % per) / per;
      const p: V3 = [a[0] + (b[0] - a[0]) * t + Math.sin(i * 2.3) * 0.04, a[1] + (b[1] - a[1]) * t * t, a[2] + (b[2] - a[2]) * t + Math.cos(i * 1.7) * 0.04];
      return <Gemme key={i} at={p} kind={kinds[i % kinds.length]} rot={[f * 0.3 + i, f * 0.2, i]} s={2.2} glow={0.7} />;
    })}
  </>
);
// Éclats qui scintillent sur une liste de points
const Scintille: React.FC<{ f: number; pts: V3[]; s?: number }> = ({ f, pts, s = 0.25 }) => (
  <>{pts.map((p, i) => <Eclat key={i} at={p} s={s} k={0.4 + 0.6 * Math.abs(Math.sin((f + i * 11) / 6))} rot={(f + i * 7) / 20} />)}</>
);

// ===== L0 — « Pour trouver des diamants, ces deux cousins les ont d'abord enterrés. » (nuit, le plateau)
const ARN: V3 = [-0.5, 0, 0.25];
const SLA: V3 = [0.62, 0, 0.05];
const TROU0: V3 = [0.05, 0, 0.8];
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.15, 1.5, 4.1], [0.05, 0.95, 0.3], 44, -4) }, { at: d, c: cam([0.12, 1.47, 3.75], [0.05, 0.95, 0.3], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl amb="nuit" c={c} f={f} acts={[
        { who: 'arnold', at: ARN, h: H, expr: 'malin', seed: 1, hands: { l: { x: 30, y: -210 }, r: { x: 80, y: -190 } }, tilt: 8, look: { x: 0.6, y: 0.8 } },
        { who: 'slack', at: SLA, h: H, expr: 'grin', seed: 2, gest: 'hanches', tilt: -8, look: { x: -0.6, y: 0.6 } },
      ]}>
        <Sac at={[-0.18, 0.66, 0.42]} s={0.9} open={1} />
        <Semis f={f} a={[-0.12, 0.85, 0.5]} b={[0.05, 0.02, 0.8]} />
        <Trou at={TROU0} r={0.3} />
        <Pelle a={[1.0, 1.05, 0.3]} b={[0.85, 0.25, 0.55]} />
        <Tente at={[-2.6, 0, -2.4]} ry={0.5} />
      </Pl>
      <Promesse />
    </AbsoluteFill>
  );
};
const Enterres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(0, 'enterrés');
  const c = punch(keys(f, [{ at: 0, c: cam([0.35, 0.95, 2.15], [0.05, 0.2, 0.8], 40, 5) }], 0.003), f, en, 25, 0.006);
  const pel = Math.min(1, Math.max(0, (f - 4) / 14));
  return (
    <AbsoluteFill>
      <Pl amb="nuit" c={c} f={f} focus={[0.05, 0.1, 0.8]} cInf={13} acts={[
        { who: 'slack', at: [0.75, 0, 0.35], h: H, expr: 'malin', seed: 2, hands: { l: { x: -60, y: -150 }, r: { x: -30, y: -230 } }, tilt: 10 },
      ]}>
        <Trou at={TROU0} r={0.3} />
        <Poignee at={[0.05, 0.0, 0.8]} kinds={['diamant', 'rubis', 'emeraude', 'diamant']} n={10} r={0.15} glow={0.6} />
        <Scintille f={f} pts={[[0.0, 0.06, 0.82], [0.12, 0.06, 0.74], [-0.05, 0.05, 0.7]]} s={0.18} />
        <Pelle a={[0.55, 1.0 - pel * 0.15, 0.45]} b={[0.25, 0.15 + pel * 0.1, 0.75]} />
        {/* terre jetée par-dessus */}
        {pel > 0.5 && <mesh position={[0.08, 0.05, 0.8]} scale={[1, 0.25 * (pel - 0.5) * 2, 1]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color="#7A4A2E" roughness={1} /></mesh>}
      </Pl>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et les plus grands experts d'Amérique se sont fait avoir. » (studio : les experts alignés)
const Experts: React.FC<ShotProps> = ({ f, d, cue }) => {
  const av = cue(1, 'avoir');
  const pi = f >= av;
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.45, 4.6], [0, 1.25, 0], 46, 0) }, { at: d, c: cam([0, 1.45, 4.1], [0, 1.27, 0], 46, 3), dur: d }], 0.003), f, [{ at: av, amp: 2.4 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'banquier', at: [-0.85, 0, 0.05], h: H, expr: pi ? 'choc' : 'joie', seed: 3, gest: pi ? undefined : 'hanches', hands: pi ? { l: { x: -50, y: -320 }, r: { x: 50, y: -320 } } : undefined, tilt: pi ? -10 : 6, flush: pi ? 0.6 : 0 },
        { who: 'bijoutier', at: [0, 0, -0.25], h: H, expr: pi ? 'choc' : 'pense', seed: 4, gest: pi ? undefined : 'menton', hands: pi ? { l: { x: -40, y: -330 }, r: { x: 40, y: -330 } } : undefined, tilt: pi ? 8 : -4 },
        { who: 'ingenieur', at: [0.85, 0, 0.05], h: H, expr: pi ? 'peur' : 'joie', seed: 5, gest: pi ? undefined : 'montreG', hands: pi ? { l: { x: -60, y: -300 }, r: { x: 60, y: -300 } } : undefined, tilt: pi ? 10 : -6 },
      ]}>
        <Poignee at={[0, 1.02, 0.55]} kinds={['diamant', 'rubis', 'emeraude']} n={9} r={0.08} glow={0.5} s={1.6} />
        <mesh position={[0, 0.5, 0.55]}><cylinderGeometry args={[0.18, 0.22, 1, 12]} /><meshStandardMaterial color="#2A2A3A" roughness={0.6} /></mesh>
      </St>
      <Promesse />
      <Bam k={pop(f, av) * 0.9} text="PIÉGÉS !" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L2 — « San Francisco, 1872 : Philip Arnold et John Slack montrent un sac de pierres à des banquiers. »
const BQ: V3 = [0.15, 0, TABLE[2] - 0.75]; // banquier derrière le bureau
const BQ2: V3 = [0.85, 0, TABLE[2] - 0.6];
const ARN_B: V3 = [-0.75, 0, 0.05];
const SLA_B: V3 = [-1.35, 0, -0.3];
const SAC_B: V3 = [-0.1, TABLE_Y + 0.005, TABLE[2] + 0.1];
const Banq: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.65, 3.9], [-0.25, 1.15, -0.8], 48, 0) }, { at: d, c: cam([0.7, 1.6, 3.5], [-0.25, 1.15, -0.8], 48, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'banquier', at: BQ, h: H, expr: 'neutre', seed: 3, gest: 'menton', tilt: 6 },
        { who: 'banquier2', at: BQ2, h: H, expr: 'pense', seed: 6, gest: 'hanches', tilt: -6 },
        { who: 'arnold', at: ARN_B, h: H, expr: 'malin', seed: 1, gest: 'explique', talk: true, tilt: 6 },
        { who: 'slack', at: SLA_B, h: H, expr: 'grin', seed: 2, tilt: -4 },
      ]}>
        <Sac at={SAC_B} s={1} />
      </Ba>
      <Card k={pop(f, 2)} text="SAN FRANCISCO, 1872" sub="Arnold et Slack, deux cousins" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const SacOuvert: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(2, 'montrent');
  const open = f >= mo + 6 ? 1 : 0;
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 1.55, 1.35], [-0.05, 1.12, -0.85], 42, -4) }], 0.003), f, mo + 6, 25, 0.006);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[-0.1, 0.95, -0.8]} cInf={14} acts={[
        { who: 'banquier', at: BQ, h: H, expr: open ? 'choc' : 'pense', seed: 3, gest: open ? 'leve' : 'menton', tilt: open ? -10 : 4, flush: open ? 0.6 : 0 },
      ]}>
        <Sac at={SAC_B} s={1} open={open} />
        {open > 0 && <Scintille f={f} pts={[[-0.1, TABLE_Y + 0.24, SAC_B[2] + 0.05], [-0.04, TABLE_Y + 0.22, SAC_B[2] + 0.08]]} s={0.22} />}
      </Ba>
    </AbsoluteFill>
  );
};

// ===== L3 — « Des diamants, trouvés, disent-ils, dans un désert secret. »
const Secret: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(3, 'secret');
  const c = keys(f, [{ at: 0, c: cam([-0.35, 1.5, 1.85], [-0.6, 1.35, -0.1], 42, 4) }, { at: d, c: cam([-0.35, 1.5, 1.6], [-0.6, 1.37, -0.1], 42, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[-0.7, 1.35, 0.05]} cInf={13} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'arnold', at: [-0.7, 0, 0.05], h: H, expr: f >= se ? 'clin' : 'malin', seed: 1, gest: 'doigt', talk: f < se, tilt: 12, look: { x: 1, y: 0 } },
        { who: 'banquier2', at: [0.15, 0, -0.55], h: H, expr: 'pense', seed: 6, tilt: -12, look: { x: -1, y: 0 } },
      ]} />
      <Bam k={pop(f, se) * 0.85} text="CHUT…" x={300} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais en vrai, ils les ont achetés en Angleterre, pour vingt mille dollars. » (studio)
const Achat: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(4, 'vingt');
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.4, 3.6], [0, 1.0, 0], 46, -3) }, { at: d, c: cam([0.25, 1.4, 3.2], [0, 1.02, 0], 46, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'arnold', at: [-0.55, 0, 0.1], h: H, expr: f >= vi ? 'grin' : 'malin', seed: 1, gest: 'montreD', tilt: 8 },
        { who: 'slack', at: [0.6, 0, -0.1], h: H, expr: 'malin', seed: 2, gest: 'hanches', tilt: -8 },
      ]}>
        <mesh position={[0.05, 0.4, 0.55]}><boxGeometry args={[0.7, 0.8, 0.5]} /><meshStandardMaterial color="#3A2A22" roughness={0.7} /></mesh>
        <Poignee at={[0.05, 0.8, 0.55]} kinds={['diamant', 'rubis', 'diamant', 'emeraude', 'saphir']} n={22} r={0.22} glow={0.3} s={1.4} />
        <Label at={[0.05, 0.25, 0.82]} text="SOLDES" sub="pierres de rebut · Londres" s={0.6} color="#FF6A4A" />
      </St>
      <Cote k={pop(f, vi - 4)} v={20000} t={(f - vi + 4) / 20} legende="ACHETÉES EN ANGLETERRE" />
    </AbsoluteFill>
  );
};

// ===== L5 — « Le bijoutier Tiffany examine un échantillon : cent cinquante mille dollars. » (New York)
const BIJ: V3 = [0.0, 0, TABLE[2] - 0.7];
const Tiffany: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.5, 2.6], [0.0, 1.15, -1.0], 44, 3) }, { at: d, c: cam([0.45, 1.5, 2.25], [0.0, 1.17, -1.0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} bijou enseigne="TIFFANY & CO · NEW YORK" acts={[
        { who: 'bijoutier', at: BIJ, h: H, expr: 'pense', seed: 4, hands: { l: { x: -20, y: -280 }, r: { x: 70, y: -200 } }, tilt: 10, look: { x: 0, y: 1 } },
      ]}>
        <Loupe at={[-0.05, 1.27, TABLE[2] - 0.55]} rot={[0, 0, 0.2]} s={1.1} />
        <Poignee at={[0.05, TABLE_Y, TABLE[2] + 0.05]} kinds={['diamant', 'rubis', 'diamant']} n={7} r={0.08} glow={0.4} />
      </Ba>
      <Card k={pop(f, 2)} text="NEW YORK" sub="chez le bijoutier Tiffany" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Estime: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(5, 'cent');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.25, 1.45, 1.3], [0.0, 1.2, -1.0], 40, -4) }], 0.003), f, ce, 25, 0.006);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[0, 1.3, BIJ[2]]} cInf={13} bijou enseigne="TIFFANY & CO · NEW YORK" acts={[
        { who: 'bijoutier', at: BIJ, h: H, expr: f >= ce ? 'choc' : 'pense', seed: 4, hands: { l: { x: -60, y: -300 }, r: { x: 60, y: -300 } }, tilt: -8, flush: f >= ce ? 0.7 : 0 },
      ]}>
        <Gemme at={[0, 1.05, TABLE[2] - 0.35]} rot={[f * 0.05, f * 0.04, 0]} s={3} glow={0.6} />
        <Scintille f={f} pts={[[0.04, 1.1, TABLE[2] - 0.3]]} s={0.3} />
      </Ba>
      <Cote k={pop(f, ce - 2)} v={150000} from={20000} t={(f - ce + 2) / 22} legende="ESTIMATION DE TIFFANY" />
    </AbsoluteFill>
  );
};

// ===== L6 — « Donc les banquiers envoient un ingénieur sur place, sur un plateau perdu du Colorado. »
const Envoient: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ing = cue(6, 'ingénieur');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.55, 3.4], [0.15, 1.2, -0.6], 46, 0) }, { at: d, c: cam([0.0, 1.55, 3.05], [0.15, 1.22, -0.6], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'banquier', at: BQ, h: H, expr: 'joie', seed: 3, gest: 'montreD', tilt: 8, talk: true },
        { who: 'ingenieur', at: [0.85, 0, 0.0], h: H, expr: f >= ing ? 'joie' : 'neutre', seed: 5, gest: f >= ing ? 'hanches' : undefined, tilt: -6 },
      ]}>
        <Sac at={SAC_B} s={1} />
      </Ba>
      <NameTag k={pop(f, ing)} name="HENRY JANIN" role="INGÉNIEUR DES MINES" y={250} />
    </AbsoluteFill>
  );
};
const PlateauLarge: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([3.2, 2.6, 9.5], [0, 1.2, -2], 50, 0) }, { at: d, c: cam([2.6, 2.4, 8.4], [0, 1.2, -2], 50, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'ingenieur', at: [0.0, 0, 0.6], h: H, expr: 'joie', seed: 5, walk: true, tilt: 4 },
        { who: 'arnold', at: [-1.2, 0, 0.1], h: H, expr: 'malin', seed: 1, gest: 'montreD', tilt: 6 },
        { who: 'slack', at: [1.3, 0, 0.0], h: H, expr: 'grin', seed: 2, gest: 'hanches', tilt: -6 },
      ]}>
        <Tente at={[-3.4, 0, -2.4]} ry={0.4} />
        <Retournee at={[0.4, 0, -0.9]} r={0.7} seed={2} />
        <Retournee at={[-0.6, 0, -1.6]} r={0.5} seed={4} />
      </Pl>
      <Card k={pop(f, 2)} text="COLORADO, JUIN 1872" sub="un plateau perdu" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Il creuse, trouve des pierres partout, et écrit : merveilleusement riche. »
const ING: V3 = [-0.15, 0, 0.3];
const coup = (f: number) => (Math.sin(f / 4) * 0.5 + 0.5);
const Creuse: React.FC<ShotProps> = ({ f, d }) => {
  const k = coup(f);
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.35, 2.9], [0.1, 0.75, 0.4], 44, 4) }, { at: d, c: cam([0.8, 1.32, 2.6], [0.1, 0.75, 0.4], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'ingenieur', at: ING, h: H, expr: 'pense', seed: 5, hands: { l: { x: 40, y: -190 + k * 30 }, r: { x: 70, y: -120 + k * 30 } }, tilt: 14, look: { x: 0.7, y: 1 } },
        { who: 'arnold', at: [-1.1, 0, -0.6], h: H, expr: 'malin', seed: 1, tilt: 6 },
      ]}>
        <Trou at={[0.35, 0, 0.75]} r={0.3} />
        <Pelle a={[0.12, 0.95 - k * 0.12, 0.42]} b={[0.32, 0.12 - k * 0.1, 0.72]} />
        <Poignee at={[0.4, 0.01, 0.82]} kinds={['diamant', 'rubis']} n={6} r={0.1} glow={0.6} />
        <Scintille f={f} pts={[[0.4, 0.05, 0.85], [0.5, 0.05, 0.75]]} s={0.16} />
      </Pl>
    </AbsoluteFill>
  );
};
const PARTOUT: V3[] = [[0.3, 0.02, 0.7], [-0.5, 0.02, 0.2], [0.9, 0.02, -0.2], [-0.1, 0.02, -0.6], [0.6, 0.02, 1.2], [-0.9, 0.02, 0.9], [1.3, 0.02, 0.6]];
const Partout: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(7, 'partout');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 2.3, 3.5], [0.0, 0.45, -0.1], 46, -3) }], 0.003), f, pa, 25, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'ingenieur', at: [-0.25, 0, -0.9], h: H, expr: 'joie', seed: 5, gest: 'leve', tilt: 10, flush: 0.5 },
      ]}>
        {PARTOUT.map((p, i) => <Poignee key={i} at={p} kinds={i % 2 ? ['rubis', 'diamant'] : ['diamant', 'emeraude']} n={4} r={0.06} glow={0.6} seed={i + 2} s={1.3} />)}
        <Scintille f={f} pts={PARTOUT.map((p) => [p[0], 0.08, p[2]] as V3)} s={0.22} />
      </Pl>
    </AbsoluteFill>
  );
};
const Rapport: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ec = cue(7, 'écrit');
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 2.1], [0.0, 1.3, 0.2], 42, 4) }, { at: d, c: cam([0.25, 1.5, 1.85], [0.0, 1.32, 0.2], 42, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={[0, 1.3, 0.2]} cInf={12} acts={[
        { who: 'ingenieur', at: [0, 0, 0.2], h: H, expr: 'joie', seed: 5, gest: 'ecrit', tilt: 10, flush: 0.4 },
      ]} />
      <Card k={pop(f, ec + 4)} text="« MERVEILLEUSEMENT RICHE »" sub="le rapport de l'ingénieur" y={250} rot={-2} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Les cousins revendent leur part : six cent soixante mille dollars. » (la banque)
const Vente: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(8, 'six');
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.55, 2.9], [-0.35, 1.15, -0.6], 46, -3) }, { at: d, c: cam([-0.2, 1.55, 2.55], [-0.35, 1.17, -0.6], 46, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'banquier', at: BQ, h: H, expr: 'joie', seed: 3, gest: 'invite', tilt: 6 },
        { who: 'arnold', at: [-0.65, 0, 0.0], h: H, expr: f >= si ? 'grin' : 'malin', seed: 1, gest: 'hanches', tilt: 8, flush: f >= si ? 0.5 : 0 },
        { who: 'slack', at: [-1.3, 0, -0.35], h: H, expr: f >= si ? 'rire' : 'malin', seed: 2, laugh: f >= si, tilt: -8 },
      ]}>
        <Liasse at={[-0.35, TABLE_Y + 0.005, TABLE[2] + 0.1]} ry={0.3} n={8} />
        <Liasse at={[0.15, TABLE_Y + 0.005, TABLE[2] + 0.05]} ry={-0.2} n={10} />
      </Ba>
      <Cote k={pop(f, si - 4)} v={660000} from={150000} t={(f - si + 4) / 24} legende="PAYÉS AUX COUSINS" />
    </AbsoluteFill>
  );
};

// ===== L9 — « Sauf qu'un géologue, Clarence King, va creuser à son tour. » (automne)
const KG: V3 = [0.0, 0, 0.3];
const King: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ki = cue(9, 'Clarence');
  const x = interpolate(f, [0, d], [-0.6, 0.05], { extrapolateRight: 'clamp' });
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.5, 4.4], [0, 1.15, 0], 46, 0) }, { at: d, c: cam([0.5, 1.5, 3.9], [0.05, 1.17, 0], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} acts={[
        { who: 'king', at: [x, 0, 0.3], h: H, expr: 'pense', seed: 7, walk: true, hands: { l: { x: -30, y: -210 }, r: { x: 50, y: -200 } }, tilt: 6 },
      ]}>
        <Pelle a={[x + 0.25, 1.75, 0.15]} b={[x - 0.35, 0.95, 0.15]} />
        <Retournee at={[0.6, 0, -0.6]} r={0.6} seed={3} />
      </Pl>
      <NameTag k={pop(f, ki)} name="CLARENCE KING" role="GÉOLOGUE" y={250} />
    </AbsoluteFill>
  );
};
const CreuseKing: React.FC<ShotProps> = ({ f, d }) => {
  const k = coup(f + 3);
  const c = keys(f, [{ at: 0, c: cam([-0.9, 1.3, 2.8], [0.1, 0.75, 0.4], 44, -4) }, { at: d, c: cam([-0.8, 1.3, 2.5], [0.1, 0.75, 0.4], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} acts={[
        { who: 'king', at: [-0.15, 0, 0.3], h: H, expr: 'pense', seed: 7, hands: { l: { x: 40, y: -190 + k * 30 }, r: { x: 70, y: -120 + k * 30 } }, tilt: 14, look: { x: 0.7, y: 1 } },
      ]}>
        <Trou at={[0.35, 0, 0.75]} r={0.3} />
        <Pelle a={[0.12, 0.95 - k * 0.12, 0.42]} b={[0.32, 0.12 - k * 0.1, 0.72]} />
      </Pl>
    </AbsoluteFill>
  );
};

// ===== L10 — « Bonne nouvelle : il trouve des diamants. Mauvaise nouvelle : … rubis et des émeraudes, au même endroit. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.45, 1.95], [0.0, 1.25, 0.3], 42, 3) }, { at: d, c: cam([0.2, 1.45, 1.75], [0.0, 1.27, 0.3], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} focus={[0, 1.3, 0.3]} cInf={12} acts={[
        { who: 'king', at: KG, h: H, expr: 'joie', seed: 7, hands: { l: { x: -20, y: -200 }, r: { x: 40, y: -250 } }, tilt: 10 },
      ]}>
        <Gemme at={[0.08, 1.08, 0.5]} rot={[f * 0.06, f * 0.05, 0]} s={2.4} glow={0.7} />
        <Scintille f={f} pts={[[0.1, 1.12, 0.55]]} s={0.3} />
      </Pl>
    </AbsoluteFill>
  );
};
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ma = cue(10, 'Mauvaise');
  const ru = cue(10, 'rubis');
  const em = cue(10, 'émeraudes');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.3, 1.4, 1.9], [0.0, 1.15, 0.3], 42, -4) }, { at: d, c: cam([-0.25, 1.4, 1.7], [0.0, 1.17, 0.3], 42, -5), dur: d }], 0.003), f, [{ at: ru, amp: 2 }, { at: em, amp: 2 }]);
  const kinds: Sorte[] = f >= em ? ['diamant', 'rubis', 'emeraude', 'saphir'] : f >= ru ? ['diamant', 'rubis'] : ['diamant'];
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} focus={[0, 1.2, 0.3]} cInf={12} acts={[
        { who: 'king', at: KG, h: H, expr: f >= ru ? 'choc' : 'inquiet', seed: 7, hands: { l: { x: -30, y: -190 }, r: { x: 40, y: -195 } }, tilt: -10, flush: f >= em ? 0.6 : 0 },
      ]}>
        <Poignee at={[0.03, 0.92, 0.55]} kinds={kinds} n={12} r={0.09} glow={0.6} s={1.3} seed={f >= em ? 5 : f >= ru ? 4 : 3} />
      </Pl>
      <Bam k={pop(f, ru) * 0.8} text="RUBIS ?!" x={760} y={1180} rot={8} />
      <Bam k={pop(f, em) * 0.8} text="ÉMERAUDES ?!" x={360} y={1380} rot={-6} />
      {f < ma + 2 && null}
    </AbsoluteFill>
  );
};

// ===== L11 — « En fait, ces pierres ne naissent jamais ensemble dans la nature. » (studio)
const ROCHES: { x: number; k: Sorte; t: string; s: string }[] = [
  { x: -0.62, k: 'diamant', t: 'DIAMANT', s: 'Afrique du Sud' },
  { x: 0, k: 'rubis', t: 'RUBIS', s: 'Birmanie' },
  { x: 0.62, k: 'emeraude', t: 'ÉMERAUDE', s: 'Colombie' },
];
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(11, 'jamais');
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.3, 4.6], [0, 1.1, 0], 46, 0) }, { at: d, c: cam([0, 1.3, 4.3], [0, 1.12, 0], 46, -3), dur: d }], 0.003), f, [{ at: ja, amp: 2 }]);
  const ec = interpolate(f, [ja - 6, ja + 10], [0.35, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {ROCHES.map((r) => (
          <group key={r.k}>
            <mesh position={[r.x * ec, 0.4, 0]}><cylinderGeometry args={[0.13, 0.16, 0.8, 12]} /><meshStandardMaterial color="#2A2A3A" roughness={0.6} /></mesh>
            <Gemme at={[r.x * ec, 1.0, 0]} kind={r.k} rot={[f * 0.04, f * 0.05 + r.x, 0]} s={7} glow={0.5} />
            {ec > 0.9 && <Label at={[r.x * ec, 1.42, 0.05]} text={r.t} sub={r.s} s={0.26} />}
          </group>
        ))}
      </St>
      <Bam k={pop(f, ja) * 0.85} text="JAMAIS ENSEMBLE" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L12 — « C'est comme trouver des œufs en chocolat dans ton jardin : quelqu'un les a cachés. »
const OEUFS: V3[] = [[0.35, 0.01, 0.75], [-0.4, 0.01, 0.55], [0.7, 0.01, 0.2], [-0.15, 0.01, 1.05]];
const Oeufs: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.4, 3.3], [0, 0.85, 0.2], 46, 3) }, { at: d, c: cam([0.15, 1.4, 2.95], [0, 0.87, 0.2], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ja c={c} f={f} acts={[
        { who: 'enfant', at: [0, 0, 0.0], h: 1.3, expr: 'joie', seed: 8, gest: 'leve', tilt: 10, flush: 0.4 },
      ]}>
        {OEUFS.map((p, i) => <Oeuf key={i} at={p} c={i} s={1.6} rot={[0, i, 0.3]} />)}
        <Oeuf at={[0.2, 0.75, 0.3]} c={4} s={1.6} />
      </Ja>
      <Card k={pop(f, 2)} text="LE JOUR DE PÂQUES" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Caches: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(12, 'quelqu');
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.5, 3.6], [0.25, 1.1, -0.5], 46, -3) }], 0.003), f, qu, 25, 0.006);
  return (
    <AbsoluteFill>
      <Ja c={c} f={f} acts={[
        { who: 'enfant', at: [-0.35, 0, 0.1], h: 1.3, expr: f >= qu ? 'pense' : 'joie', seed: 8, gest: f >= qu ? 'menton' : 'leve', tilt: f >= qu ? -10 : 8 },
        { who: 'parent', at: [0.7, 0, -1.6], h: H, expr: f >= qu ? 'clin' : 'malin', seed: 9, gest: 'doigt', tilt: 10 },
      ]}>
        {OEUFS.map((p, i) => <Oeuf key={i} at={p} c={i} s={1.6} rot={[0, i, 0.3]} />)}
        <group position={[1.05, 0.9, -1.4]}>
          <mesh><cylinderGeometry args={[0.16, 0.12, 0.18, 12, 1, true]} /><meshStandardMaterial color="#C8A060" roughness={0.9} side={2} /></mesh>
          <Oeuf at={[0, 0.02, 0]} c={1} s={1.4} />
        </group>
      </Ja>
    </AbsoluteFill>
  );
};

// ===== L13 — « Plus profond, il n'y a rien : les pierres sont seulement dans la terre déjà retournée. »
const Profond: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ri = cue(13, 'rien');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.95, 3.0], [0.25, 0.75, 0.3], 46, 3) }, { at: d, c: cam([0.18, 1.9, 2.75], [0.25, 0.75, 0.3], 46, 4), dur: d }], 0.003), f, [{ at: ri, amp: 1.6 }]);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} acts={[
        { who: 'king', at: [0.3, 0, -0.25], h: H, expr: f >= ri ? 'inquiet' : 'pense', seed: 7, gest: f >= ri ? 'hanches' : 'menton', tilt: f >= ri ? -12 : 8, look: { x: 1, y: 1 } },
      ]}>
        <Trou at={[0.3, 0, 0.75]} r={0.42} />
        <mesh position={[0.3, -0.2, 0.75]}><cylinderGeometry args={[0.4, 0.36, 0.42, 18, 1, true]} /><meshStandardMaterial color="#5A3420" roughness={1} side={1} /></mesh>
        <Pelle a={[0.95, 1.0, 0.4]} b={[0.85, 0.05, 0.6]} />
      </Pl>
      <Bam k={pop(f, ri) * 0.85} text="RIEN" x={760} y={1160} rot={8} />
    </AbsoluteFill>
  );
};
const PATCHS: { at: V3; r: number }[] = [{ at: [-0.6, 0, -0.3], r: 0.55 }, { at: [0.7, 0, 0.4], r: 0.5 }, { at: [0.1, 0, 1.2], r: 0.45 }];
const Retournees: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(13, 'seulement');
  const c = keys(f, [{ at: 0, c: cam([0.05, 4.6, 2.3], [0.05, 0, 0.35], 46, 0) }, { at: d, c: cam([0.05, 4.2, 2.1], [0.05, 0, 0.35], 46, 4), dur: d }], 0.003);
  const k = pop(f, se);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f}>
        {PATCHS.map((p, i) => (
          <group key={i}>
            <Retournee at={p.at} r={p.r} seed={i} />
            <Poignee at={[p.at[0], 0.01, p.at[2]]} kinds={['diamant', 'rubis', 'emeraude']} n={8} r={p.r * 0.7} glow={0.6} s={1.4} seed={i + 9} />
            {k > 0 && <mesh position={[p.at[0], 0.03, p.at[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[p.r * 1.05, p.r * 1.05 + 0.05 * k, 32]} /><meshBasicMaterial color="#FFD84A" /></mesh>}
          </group>
        ))}
        <Scintille f={f} pts={PATCHS.map((p) => [p.at[0], 0.1, p.at[2]] as V3)} s={0.3} />
      </Pl>
      <Bam k={k * 0.75} text="TERRE RETOURNÉE" x={540} y={1180} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Et certaines portent même des traces d'outil de tailleur. »
const LoupeKing: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ta = cue(14, 'tailleur');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 1.4, 1.55], [0.0, 1.25, 0.3], 40, -3) }], 0.003), f, ta, 25, 0.007);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} focus={[0.05, 1.2, 0.6]} cInf={13} acts={[
        { who: 'king', at: [0, 0, 0.15], h: H, expr: f >= ta ? 'choc' : 'pense', seed: 7, hands: { l: { x: 30, y: -270 }, r: { x: 60, y: -200 } }, tilt: f >= ta ? -8 : 12 },
      ]}>
        <Loupe at={[0.07, 1.22, 0.42]} rot={[0, 0, -0.2]} s={1.3} />
        <Gemme at={[0.12, 1.04, 0.5]} rot={[0.3, f * 0.03, 0]} s={2.2} glow={0.7} />
      </Pl>
      <Bam k={pop(f, ta) * 0.85} text="DÉJÀ TAILLÉ !" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L15 — « En novembre, la fraude fait la une des journaux. »
const Une: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fr = cue(15, 'fraude');
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.3, 2.4], [0, 1.25, 0], 44, 4) }, { at: d, c: cam([0, 1.3, 2.05], [0, 1.26, 0], 44, 5), dur: d }], 0.003), f, [{ at: fr, amp: 2.4 }]);
  const spin = interpolate(f, [0, 14], [Math.PI * 3, 0], { extrapolateRight: 'clamp' });
  const s = interpolate(f, [0, 14], [0.2, 1.7], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Journal at={[0, 1.2, 0.2]} rot={[0, 0, spin]} s={s} titre="BULLETIN" date="26 NOVEMBRE 1872" une="LA MINE DE DIAMANTS EST UNE FRAUDE" />
      </St>
      <Cote k={pop(f, fr)} v={0} from={660000} t={(f - fr) / 18} haut={false} legende="LA MINE ÉTAIT FAUSSE" />
    </AbsoluteFill>
  );
};

// ===== L16 — « Arnold rend cent cinquante mille dollars, et garde tout le reste. »
const Rend: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(16, 'rend');
  const t = interpolate(f, [re, re + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.55, 3.1], [-0.15, 1.15, -0.6], 46, 3) }, { at: d, c: cam([0.25, 1.55, 2.75], [-0.15, 1.17, -0.6], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'banquier', at: BQ, h: H, expr: 'colere', seed: 3, gest: 'doigt', tilt: -8, flush: 0.8 },
        { who: 'arnold', at: [-0.7, 0, 0.0], h: H, expr: 'gene', seed: 1, gest: 'invite', tilt: 8 },
      ]}>
        <Liasse at={[-0.45 + t * 0.4, TABLE_Y + 0.005, TABLE[2] + 0.15]} ry={0.2} n={6} />
      </Ba>
      <Bam k={pop(f, re + 6) * 0.85} text="150 000 $" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};
const Garde: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ga = cue(16, 'garde');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.3, 1.45, 1.9], [-0.55, 1.3, 0.0], 42, -4) }], 0.003), f, ga, 25, 0.006);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[-0.6, 1.3, 0.05]} cInf={13} enseigne={`BANQUE · ${SF}`} acts={[
        { who: 'arnold', at: [-0.6, 0, 0.05], h: H, expr: f >= ga ? 'clin' : 'gene', seed: 1, hands: { l: { x: -40, y: -170 }, r: { x: 40, y: -170 } }, tilt: f >= ga ? 14 : 4 },
      ]}>
        <Sac at={[-0.6, 0.55, 0.3]} s={1.2} />
      </Ba>
      <Bam k={pop(f, ga + 4) * 0.85} text="ET LE RESTE ?" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Ce désert a bien rapporté une fortune en diamants, mais seulement à ceux qui les avaient enterrés. »
const Fortune: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2.6, 2.3, 7.8], [0, 1.2, -1], 48, 0) }, { at: d, c: cam([2.1, 2.1, 6.8], [0, 1.2, -1], 48, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl amb="automne" c={c} f={f} acts={[
        { who: 'king', at: [0.0, 0, 0.3], h: H, expr: 'inquiet', seed: 7, gest: 'hanches', tilt: -8 },
      ]}>
        {[[-1.4, 0, -0.4], [1.2, 0, -0.2], [0.4, 0, 1.4], [-0.8, 0, 1.1], [1.8, 0, 0.9]].map((p, i) => <Trou key={i} at={p as V3} r={0.3} frais={false} />)}
        <Tente at={[-3.4, 0, -2.4]} ry={0.4} />
      </Pl>
    </AbsoluteFill>
  );
};
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(17, 'enterrés');
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.5, 3.9], [0.05, 0.95, 0.3], 44, 4) }], 0.003), f, en, 25, 0.006);
  return (
    <AbsoluteFill>
      <Pl amb="nuit" c={c} f={f} acts={[
        { who: 'arnold', at: ARN, h: H, expr: f >= en ? 'clin' : 'grin', seed: 1, hands: { l: { x: 30, y: -210 }, r: { x: 80, y: -190 } }, tilt: 10 },
        { who: 'slack', at: SLA, h: H, expr: 'rire', seed: 2, laugh: true, tilt: -8 },
      ]}>
        <Sac at={[-0.18, 0.66, 0.42]} s={0.9} open={1} />
        <Semis f={f} a={[-0.12, 0.85, 0.5]} b={[0.05, 0.02, 0.8]} />
        <Trou at={TROU0} r={0.3} />
        <Liasse at={[0.55, 0.01, 0.75]} ry={0.4} n={8} />
      </Pl>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, enterres: Enterres, experts: Experts, banque: Banq, sac: SacOuvert, secret: Secret, achat: Achat,
  tiffany: Tiffany, estime: Estime, envoient: Envoient, plateau: PlateauLarge, creuse: Creuse, partout: Partout,
  rapport: Rapport, vente: Vente, king: King, creuseking: CreuseKing, bonne: Bonne, mauvaise: Mauvaise, enfait: EnFait,
  oeufs: Oeufs, caches: Caches, profond: Profond, retournee: Retournees, loupe: LoupeKing, une: Une, rend: Rend,
  garde: Garde, fortune: Fortune, fin: Fin,
};
