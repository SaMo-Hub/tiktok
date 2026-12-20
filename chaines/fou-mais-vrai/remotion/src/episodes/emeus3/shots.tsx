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
import { Caisse, Fumee } from '../boulets3/objets';
import { Journal } from '../reveil3/objets';
import { Eclat } from '../miroir3/objets';
import { LOOKS } from './cast';
import { Ambiance, BLE_Z, Campagne, CampagneProps, DAM, DAM_R } from './Decors';
import { Bille, Camion, Douilles, Emeu, EmeuPos, Lettre, Lewis, PLATEAU_Y, Regard, Troupeau } from './objets';

// Épisode 27 en 3D : « La guerre que l'Australie a perdue contre des émeus » (Campion, Australie-Occidentale, 1932).
// Style v2 (comme tickets3). Gabarit « le bulletin de guerre » : la campagne racontée au premier degré comme une vraie
// guerre (ennemi, embuscade, arme secrète, retraite, bilan), cartons « FRONT DE CAMPION — JOUR n ».
// Lieux : la piste devant le champ de blé, la ferme, le point d'eau (Campagne), le bureau du ministre et le Sénat
// (Salle de loto3), le studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ca: React.FC<SceneP & CampagneProps> = ({ c, f, focus, cInf, acts = [], children, ambiance = 'jour', ...decor }) => (
  <Scene3D cam={c} post={v2(ambiance === 'soir' ? 'dore' : 'jour', c, focus, cInf)} env={0.35}>
    <Campagne ambiance={ambiance} {...decor} />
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

// ---- repères
const H = 1.6;
const head = (at: V3, h = 1.75): V3 => [at[0], at[1] + h, at[2]];
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const SALUT = { r: { x: 46, y: -330 } };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hash = (i: number, k = 1) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
// cadence de tir : la flamme clignote une image sur deux
const tir = (f: number, a: number, b: number) => (f >= a && f < b ? (f % 3 === 0 ? 1 : f % 3 === 1 ? 0.5 : 0) : 0);

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>DES OISEAUX</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.08, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>ONT BATTU L'ARMÉE</div>
  </div>
);

// Carton de bulletin de guerre : bandeau kaki « FRONT DE CAMPION » et le jour en gros
const Front: React.FC<{ k: number; jour: string; sub?: string; rot?: number }> = ({ k, jour, sub, rot = -3 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 240, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'inline-block', background: '#5E5A36', borderRadius: '12px 12px 0 0', padding: '8px 28px 4px', fontWeight: 1000, fontSize: 40, color: '#F4EEDC', letterSpacing: 6, whiteSpace: 'nowrap' }}>FRONT DE CAMPION</div>
      <div style={{ background: '#E8DFC0', border: `8px solid ${C.ink}`, borderRadius: 14, padding: '4px 34px 0', fontWeight: 1000, fontSize: 104, lineHeight: 1.05, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 10px 0 rgba(0,0,0,0.35)' }}>{jour}</div>
      {sub && <div style={{ marginTop: 12, display: 'inline-block', background: C.ink, borderRadius: 12, padding: '6px 24px', fontWeight: 1000, fontSize: 52, color: '#F4EEDC', whiteSpace: 'nowrap' }}>{sub}</div>}
    </div>
  );

// Tampon REFUSÉ (fin)
const Tampon: React.FC<{ k: number }> = ({ k }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 330, transform: `translate(-50%, 0) rotate(-8deg) scale(${1 + (1 - k) * 0.8})`, opacity: k, border: '14px solid #B0322A', borderRadius: 18, padding: '4px 40px 0', fontFamily: FONT, fontWeight: 1000, fontSize: 132, color: '#B0322A', letterSpacing: 6, background: 'rgba(244,238,220,0.85)', whiteSpace: 'nowrap' }}>REFUSÉ</div>
  );

// Étiquette posée sur une caisse de munitions
const CaisseMun: React.FC<{ at: V3; ry?: number; label?: string }> = ({ at, ry = 0, label = '.303' }) => {
  const tex = textTex(`mun-${label}`, 256, 128, '#4E5A3A', [{ text: label, size: 64, y: 84, color: '#F4EEDC', weight: 900 }]);
  return (
    <group>
      <Caisse at={at} s={0.45} ry={ry} c="#6A7A4A" />
      <mesh position={[at[0] + Math.sin(ry) * 0.228, at[1] + 0.24, at[2] + Math.cos(ry) * 0.228]} rotation={[0, ry, 0]}><planeGeometry args={[0.34, 0.17]} /><meshStandardMaterial map={tex} /></mesh>
    </group>
  );
};

// troupeau dispersé autour d'un point (groupes), pour les plans larges
const nuee = (n: number, c: V3, rx: number, rz: number, seed = 1, f = 0, run = 0, dir = 0, speed = 0): ((i: number) => EmeuPos) => (i) => {
  const x = c[0] + (hash(i, seed) - 0.5) * 2 * rx + Math.sin(dir) * speed * f;
  const z = c[2] + (hash(i, seed + 1) - 0.5) * 2 * rz + Math.cos(dir) * speed * f;
  const peck = run > 0 ? 0 : Math.max(0, Math.sin((f + i * 13) / 9)) * (hash(i, seed + 2) < 0.6 ? 1 : 0);
  return { p: [x, 0, z], ry: run > 0 ? dir + (hash(i, seed + 3) - 0.5) * 0.4 : hash(i, seed + 4) * 6.28, run, peck };
};

// ===== L0 — « L'Australie a perdu une guerre contre des oiseaux. »
const E0: V3 = [0, 0, 0.9];
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.15, 4.4], [0, 1.85, -2], 46, -4) }, { at: d, c: cam([0.25, 1.15, 4.0], [0, 1.88, -2], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[
        { who: 'artilleur', at: [-0.95, 0, -1.2], h: H, expr: 'peur', seed: 3, gest: 'ventre', tilt: -8, look: { x: 1, y: 0 } },
        { who: 'artilleur2', at: [0.95, 0, -1.3], h: H, expr: 'choc', seed: 5, gest: 'bras', tilt: 8, look: { x: -1, y: 0 } },
      ]}>
        <Lewis at={[-0.55, 0.22, -0.6]} ry={0.5} bipied s={1.1} />
        <Emeu at={E0} t={f} regard="mechant" yaw={Math.sin(f / 9) * 0.3} flap={0} seed={1} />
        <Troupeau n={40} t={f} pos={nuee(40, [0, 0, -9], 12, 5, 3, f)} />
      </Ca>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Elle avait des mitrailleuses, et eux ne savent même pas voler. »
const PromesseShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(1, 'mitrailleuses');
  const c = punch(keys(f, [{ at: 0, c: cam([1.0, 1.05, 2.9], [0.1, 1.0, -0.5], 42, 4) }], 0.003), f, mi, d, 0.006);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} focus={[0, 0.5, 0]} cInf={11} acts={[
        { who: 'artilleur', at: [-0.45, 0, -0.9], h: H, expr: 'grin', seed: 3, gest: 'hanches', tilt: 6 },
        { who: 'major', at: [0.55, 0, -1.4], h: H, expr: 'malin', seed: 2, hands: SALUT, tilt: -5 },
      ]}>
        <Lewis at={[0, 0.3, 0]} ry={0.35} bipied s={1.2} />
        <Lewis at={[0.9, 0.3, -0.5]} ry={-0.2} bipied s={1.2} />
        <CaisseMun at={[-0.7, 0, 0.2]} ry={0.4} />
      </Ca>
      <Promesse />
    </AbsoluteFill>
  );
};
const Voler: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vo = cue(1, 'voler');
  const at: V3 = [0, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.15, 1.35, 3.2], [0, 1.55, 0], 42, 3) }, { at: d, c: cam([0.1, 1.35, 2.9], [0, 1.58, 0], 42, 4), dur: d }], 0.003), f, [{ at: vo, amp: 2 }]);
  const hop = f >= vo ? Math.max(0, Math.sin(((f - vo) / 10) * Math.PI)) * 0.12 : 0;
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} focus={head(at)} cInf={13}>
        <Emeu at={[0, hop, 0]} t={f} flap={f >= vo - 6 ? 1 : 0} regard={f >= vo ? 'surpris' : 'malin'} ry={-0.25} seed={2} />
      </Ca>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Australie de l'Ouest, 1932 : d'anciens soldats sont devenus fermiers. »
const FermeShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const so = cue(2, 'soldats');
  const c = keys(f, [{ at: 0, c: cam([0.7, 1.55, 4.6], [-0.4, 1.6, -8], 44, 0) }, { at: d, c: cam([0.5, 1.5, 3.8], [-0.4, 1.55, -8], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[
        { who: 'fermier', at: [-0.45, 0, 0.2], h: H, expr: f >= so ? 'joie' : 'neutre', seed: 4, ...(f >= so ? { hands: SALUT } : { gest: 'hanches' }), tilt: 5 },
        { who: 'fermier2', at: [0.5, 0, -0.1], h: H, expr: f >= so ? 'grin' : 'neutre', seed: 6, ...(f >= so + 4 ? { hands: SALUT } : { gest: 'ventre' }), tilt: -5 },
      ]} />
      <Card k={pop(f, 3)} text="AUSTRALIE-OCCIDENTALE" sub="1932 · le blé des anciens soldats" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Mais vingt mille émeus envahissent leurs champs de blé. »
const VingtMille: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(3, 'vingt');
  const c = punch(keys(f, [{ at: 0, c: cam([0, 3.6, 3.5], [0, 0.9, -22], 46, 3) }, { at: d, c: cam([0, 3.2, 2.6], [0, 0.9, -22], 46, 4), dur: d }], 0.002), f, vi, 30, 0.004);
  const pos = (i: number): EmeuPos => {
    const x = (hash(i, 7) - 0.5) * 60, z0 = -120 + hash(i, 8) * 70;
    const z = Math.min(-6 - hash(i, 9) * 20, z0 + f * 0.55);
    const arrive = z0 + f * 0.55 > z;
    return { p: [x, 0, z], ry: arrive ? hash(i, 2) * 6 : 0, run: arrive ? 0 : 1, peck: arrive ? Math.max(0, Math.sin((f + i * 5) / 8)) : 0 };
  };
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ferme>
        <Troupeau n={900} t={f} pos={pos} />
      </Ca>
      <Bam k={pop(f, vi) * 0.9} text="20 000 ÉMEUS" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L3 fin / L4 — « … champs de blé. Ils mangent tout, et défoncent les clôtures. »
const Mangent: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [0.1, 0, -3.0];
  const c = keys(f, [{ at: 0, c: cam([0.7, 1.45, 0.9], [0.05, 1.35, -3.0], 42, -4) }, { at: d, c: cam([0.6, 1.45, 0.6], [0.05, 1.35, -3.0], 42, -5), dur: d }], 0.003);
  return (
    <Ca c={c} f={f} ravage={0.6} focus={[0.1, 1.0, -2.6]} cInf={12}>
      <Emeu at={at} t={f} peck={Math.max(0, Math.sin(f / 5))} regard="malin" ry={0.3} seed={3} />
      <Emeu at={[-1.3, 0, -4.6]} t={f} peck={Math.max(0, Math.sin(f / 6 + 1))} ry={0.8} seed={4} />
      <Emeu at={[1.6, 0, -5.2]} t={f} peck={Math.max(0, Math.sin(f / 4 + 2))} ry={-0.6} seed={5} />
    </Ca>
  );
};
const Clotures: React.FC<ShotProps> = ({ f, d }) => {
  const hit = 8;
  const z = -3.4 + Math.min(f, d) * 0.2;
  const c = kicks(keys(f, [{ at: 0, c: cam([0.9, 1.3, 3.4], [-0.2, 1.25, -1.8], 44, 3) }, { at: d, c: cam([0.8, 1.3, 3.1], [-0.2, 1.25, -1.6], 44, 5), dur: d }], 0.003), f, [{ at: hit, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} casse={f >= hit ? 0 : undefined} ravage={0.5}>
        <Emeu at={[0, 0, z]} t={f} run={1} regard="mechant" seed={6} />
        <Emeu at={[-1.2, 0, z - 2.2]} t={f} run={1} regard="mechant" seed={7} />
        {f >= hit && f < hit + 12 && <Fumee at={[0, 0.3, -1.8]} t={(f - hit) / 12} s={0.8} color="#c89a70" />}
      </Ca>
      <Bam k={bam(f, hit, 30) * 0.85} text="CRAC !" x={540} y={1150} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Alors les fermiers demandent au ministre de la Défense d'envoyer des mitrailleuses. »
const MIN: V3 = [0.45, 0, -2.25];
const Ministre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(5, 'mitrailleuses');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 1.7], [0.0, 1.35, -1.8], 44, 0) }, { at: d, c: cam([0.0, 1.5, 1.4], [0.0, 1.37, -1.8], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="bureau" enseigne="DÉFENSE" acts={[
        { who: 'ministre', at: MIN, h: H, expr: f >= mi ? 'choc' : 'pense', seed: 7, gest: 'menton', tilt: f >= mi ? 8 : -6, look: { x: -1, y: 0 } },
        { who: 'fermier', at: [-0.45, 0, -0.7], h: H, expr: 'colere', seed: 4, gest: 'doigt', tilt: 6, look: { x: 1, y: 0 } },
        { who: 'fermier3', at: [-0.95, 0, -1.6], h: H, expr: 'inquiet', seed: 8, gest: 'ventre', tilt: -6, look: { x: 1, y: 0 } },
      ]} />
      <Card k={pop(f, 3)} text="GEORGE PEARCE" sub="ministre de la Défense" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Et il dit oui. »
const Oui: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ou = cue(6, 'oui');
  const c = punch(keys(f, [{ at: 0, c: cam([0.35, 1.5, -0.3], [0.45, 1.35, -2.25], 40, -4) }], 0.003), f, ou, d, 0.007);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="bureau" enseigne="DÉFENSE" focus={[MIN[0], 1.4, MIN[2]]} cInf={13} acts={[
        { who: 'ministre', at: MIN, h: H, expr: f >= ou ? 'grin' : 'malin', seed: 7, gest: f >= ou ? 'leve' : 'menton', tilt: 8 },
      ]} />
      <Bam k={pop(f, ou) * 0.9} text="OUI !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Le major Meredith part avec deux artilleurs, deux mitrailleuses et dix mille cartouches. »
const Major: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(7, 'artilleurs');
  const mi = cue(7, 'mitrailleuses');
  const ca = cue(7, 'cartouches');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 2.6], [0, 1.4, 0], 44, -3) }, { at: mi, c: cam([0.6, 1.3, 2.9], [0.3, 0.9, 0], 44, -4), dur: 26 }, { at: ca, c: cam([-0.15, 1.45, 3.1], [-0.35, 0.85, -0.1], 44, -3), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[
        { who: 'major', at: [0, 0, -0.5], h: H, expr: 'malin', seed: 2, gest: 'hanches', tilt: 6 },
        ...(f >= ar - 4 ? [
          { who: 'artilleur', at: [-0.75, 0, -0.9] as V3, h: H, expr: 'neutre' as const, seed: 3, hands: SALUT },
          { who: 'artilleur2', at: [0.75, 0, -0.9] as V3, h: H, expr: 'neutre' as const, seed: 5, hands: SALUT },
        ] : []),
      ]}>
        {f >= mi - 4 && <Lewis at={[0.25, 0.3, 0.6]} ry={0.3} bipied s={1.0 * ease(f, mi - 4, mi + 4)} />}
        {f >= mi - 2 && <Lewis at={[0.85, 0.3, 0.3]} ry={-0.1} bipied s={1.0 * ease(f, mi - 2, mi + 6)} />}
        {f >= ca - 6 && [0, 1, 2, 3].map((i) => <CaisseMun key={i} at={[-0.4 - (i % 2) * 0.5, (i > 1 ? 0.45 : 0) + (1 - ease(f, ca - 6 + i * 3, ca + i * 3)) * 0.8, -0.05 - (i % 2) * 0.1]} ry={0.2} />)}
      </Ca>
      <Card k={pop(f, 3)} text="MAJOR MEREDITH" sub="artillerie royale australienne" y={250} rot={-3} />
      <Bam k={pop(f, ca) * 0.8} text="10 000 BALLES" x={540} y={1180} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Premier jour : les émeus se dispersent en petits groupes, hors de portée. »
const Jour1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(8, 'dispersent');
  const t = Math.max(0, f - di);
  const pos = (i: number): EmeuPos => {
    const g = i % 6;
    const a = -1.2 + g * 0.48;
    const cx = Math.sin(a) * (2 + t * 0.35), cz = -12 - Math.cos(a) * (2 + t * 0.35);
    return { p: [cx + (hash(i, 3) - 0.5) * 2.2, 0, cz + (hash(i, 4) - 0.5) * 2.2], ry: t > 0 ? a + Math.PI : hash(i, 5) * 6, run: t > 0 ? 1 : 0, peck: t > 0 ? 0 : Math.max(0, Math.sin((f + i * 9) / 8)) };
  };
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.7, 3.6], [-0.2, 1.1, -10], 44, 0) }, { at: d, c: cam([0.7, 1.75, 3.0], [-0.2, 1.1, -10], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[
        { who: 'artilleur', at: [-0.95, 0, 0.0], h: H, expr: f >= di ? 'choc' : 'malin', seed: 3, gest: f >= di ? 'tete' : 'hanches', tilt: f >= di ? -10 : 4, look: { x: 0.3, y: 0 } },
        { who: 'major', at: [1.0, 0, -0.4], h: H, expr: f >= di ? 'colere' : 'malin', seed: 2, gest: 'montreG', tilt: 6, look: { x: -0.4, y: 0 } },
      ]}>
        <Troupeau n={60} t={f} pos={pos} />
        <Lewis at={[0.05, 0.3, 0.9]} ry={Math.PI} bipied />
      </Ca>
      <Front k={pop(f, 2)} jour="JOUR 1" sub="2 novembre 1932" />
    </AbsoluteFill>
  );
};

// ===== L9 — « Deux jours plus tard, embuscade près d'un point d'eau : plus de mille émeus. »
const Jour3: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(9, 'mille');
  const pos = (i: number): EmeuPos => {
    const a = hash(i, 11) * Math.PI * 2, r = DAM_R + 0.3 + hash(i, 12) * 4;
    return { p: [DAM[0] + Math.cos(a) * r, 0, DAM[2] - 2 + Math.sin(a) * r * 0.6], ry: Math.atan2(-Math.cos(a), -Math.sin(a)), peck: Math.max(0, Math.sin((f + i * 11) / 9)) };
  };
  const c = punch(keys(f, [{ at: 0, c: cam([2.0, 4.2, 6.4], [-0.3, 0.3, DAM[2] - 1], 46, 4) }, { at: d, c: cam([1.8, 3.9, 5.8], [-0.3, 0.3, DAM[2] - 1], 46, 5), dur: d }], 0.002), f, mi, 30, 0.004);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} dam ble={0} acts={[
        { who: 'artilleur2', at: [1.25, 0, 2.6], h: H, expr: 'malin', seed: 5, gest: 'doigt', tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        <Troupeau n={420} t={f} pos={pos} />
        <Lewis at={[0.6, 0.3, 2.3]} ry={Math.PI + 0.15} bipied />
      </Ca>
      <Front k={pop(f, 2)} jour="JOUR 3" sub="embuscade au point d'eau" rot={3} />
      <Bam k={pop(f, mi) * 0.85} text="1 000 ÉMEUS" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L10 — « La mitrailleuse tire, une douzaine tombent, et elle s'enraye. »
const GUN: V3 = [0.15, 0.3, 1.2];
const Tire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ti = cue(10, 'tire');
  const fl = tir(f, ti - 2, d + 10);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.75, 1.1, 3.2], [0, 0.7, -8], 42, -3) }, { at: d, c: cam([0.65, 1.1, 2.9], [0, 0.7, -8], 42, -4), dur: d }], 0.003), f, [{ at: ti, amp: 1.5 }, { at: ti + 8, amp: 1.2 }]);
  const pos = (i: number): EmeuPos => {
    const a = hash(i, 11) * Math.PI * 2, r = DAM_R + 0.3 + hash(i, 12) * 4;
    const scat = Math.max(0, f - ti) * 0.25;
    return { p: [DAM[0] + Math.cos(a) * (r + scat), 0, DAM[2] - 2 + Math.sin(a) * (r + scat) * 0.6], ry: Math.atan2(Math.cos(a), Math.sin(a)), run: f >= ti ? 1 : 0 };
  };
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} dam ble={0} acts={[{ who: 'artilleur', at: [-0.55, 0, 0.6], h: H, expr: 'colere', seed: 3, gest: 'bras', tilt: 6 }]}>
        <Troupeau n={300} t={f} pos={pos} />
        <Lewis at={GUN} ry={Math.PI} rx={-0.05} bipied flash={fl} recul={fl * 0.03} />
      </Ca>
      <Bam k={bam(f, ti, 40) * 0.8} text="RA-TA-TA !" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};
const Enraye: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(10, "s'enraye");
  const fl = tir(f, 0, en);
  const c = kicks(keys(f, [{ at: 0, c: cam([1.1, 1.05, 1.8], [-0.1, 0.75, -0.5], 42, 4) }], 0.003), f, [{ at: en, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} dam ble={0} focus={[0, 0.35, 0]} cInf={12} acts={[{ who: 'artilleur2', at: [-0.35, 0, -1.0], h: H, expr: f >= en ? 'choc' : 'colere', seed: 5, gest: f >= en ? 'tete' : 'bras', tilt: f >= en ? -10 : 6 }]}>
        <Lewis at={[0, 0.3, 0]} ry={Math.PI * 0.9} bipied flash={fl} recul={fl * 0.03} s={1.2} />
        {f >= en && <Fumee at={[0.05, 0.42, -0.2]} t={Math.min(1, (f - en) / 20)} s={0.5} color="#bdbab4" />}
      </Ca>
      <Bam k={bam(f, en, 40) * 0.9} text="ENRAYÉE !" x={540} y={1170} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Alors le major fixe une mitrailleuse sur un camion. »
const Camion1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(11, 'camion');
  const c = punch(keys(f, [{ at: 0, c: cam([3.4, 2.0, 3.6], [0, 1.2, -1.0], 44, 0) }, { at: d, c: cam([2.8, 1.9, 3.2], [0, 1.2, -1.0], 44, 3), dur: d }], 0.002), f, ca, 30, 0.004);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[
        { who: 'artilleur', at: [0.3, PLATEAU_Y, -1.8], h: H, expr: 'grin', seed: 3, gest: 'hanches', tilt: 5 },
        { who: 'major', at: [1.5, 0, -0.2], h: H, expr: 'malin', seed: 2, gest: 'montreG', tilt: 8, look: { x: -1, y: 0 } },
      ]}>
        <Camion at={[0, 0, 0]} ry={0} />
        <Lewis at={[-0.2, PLATEAU_Y + 0.75, -1.3]} ry={0.6} trepied={0.75} />
      </Ca>
      <Card k={pop(f, 2)} text="L'ARME SECRÈTE" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Mais les émeus courent à cinquante kilomètres à l'heure. »
const Course: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ci = cue(12, 'cinquante');
  const x0 = f * 0.45;
  const c = cam([x0 - 0.2, 1.35, 5.2], [x0 + 0.6, 1.05, 0], 44, 3);
  return (
    <AbsoluteFill>
      <Ca c={kicks(c, f, [{ at: ci, amp: 1.5 }])} f={f}>
        {[0, 1, 2].map((i) => <Emeu key={i} at={[x0 + 0.2 + i * 1.0, 0, 0.2 + (i % 2) * 1.3]} ry={Math.PI / 2} t={f * 1.4} run={1} regard="malin" seed={10 + i} />)}
        <Camion at={[x0 - 3.6, 0, 0.9]} ry={Math.PI / 2} dist={x0} secousse={1} t={f} />
      </Ca>
      <Bam k={pop(f, ci) * 0.9} text="50 KM/H" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Et le camion secoue tellement que personne ne peut viser. »
const Secoue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(13, 'secoue');
  const vi = cue(13, 'viser');
  const sh = Math.sin(f * 1.7) * 0.05 + Math.sin(f * 2.9 + 1) * 0.04;
  const base = keys(f, [{ at: 0, c: cam([-0.9, 2.1, -5.0], [0.05, 1.75, -1.6], 44, 4) }, { at: d, c: cam([-0.8, 2.1, -4.6], [0.05, 1.75, -1.6], 44, 6), dur: d }], 0.003);
  const c = kicks({ ...base, pos: [base.pos[0], base.pos[1] + sh, base.pos[2]] }, f, [{ at: se, amp: 2 }, { at: se + 10, amp: 2 }, { at: vi, amp: 2.5 }]);
  const fl = tir(f, se, vi);
  const aim = Math.sin(f * 0.9) * 0.35;
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} acts={[{ who: 'artilleur2', at: [0.15, PLATEAU_Y + sh, -2.0], h: H, expr: 'peur', seed: 5, gest: 'bras', tilt: Math.sin(f / 2) * 12, lean: Math.sin(f / 3) * 6 }]}>
        <Camion at={[0, 0, 0]} secousse={1} t={f} />
        <Lewis at={[-0.25, PLATEAU_Y + 0.75 + sh, -1.3]} ry={aim} rx={Math.sin(f * 1.3) * 0.25} trepied={0.75} flash={fl} />
      </Ca>
      <Bam k={bam(f, vi - 4, 60) * 0.75} text="RATÉ !" x={540} y={1170} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « En fait, une mitrailleuse est faite pour une foule serrée, et les émeus ne restent jamais groupés. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(14, 'serrée');
  const ja = cue(14, 'jamais');
  const t = Math.max(0, f - ja + 6);
  const pos = (i: number): EmeuPos => {
    const a = hash(i, 21) * Math.PI * 2, r = Math.sqrt(hash(i, 22)) * 1.3;
    const R = r + t * (0.12 + hash(i, 23) * 0.1);
    return { p: [Math.cos(a) * R, 0, -4 + Math.sin(a) * R * 0.7], ry: t > 0 ? Math.atan2(Math.cos(a), Math.sin(a)) : 0, run: t > 0 ? 1 : 0 };
  };
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 3.4, 2.6], [0, 0.6, -3.6], 46, 0) }, { at: d, c: cam([0.0, 3.7, 2.9], [0, 0.6, -3.8], 48, 3), dur: d }], 0.002), f, se, 25, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={0.9}>
        <Troupeau n={60} t={f} pos={pos} s={0.7} />
        <Lewis at={[0, 0.35, 0.6]} ry={Math.PI} bipied s={1.3} flash={f >= se - 4 && f < se + 8 ? tir(f, se - 4, se + 8) : 0} />
        <mesh position={[0, 0.02, -4]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.45, 1.6, 48]} /><meshBasicMaterial color="#ff5a3a" transparent opacity={f < ja ? 0.9 : Math.max(0, 0.9 - (f - ja) / 12)} /></mesh>
      </St>
      <Card k={pop(f, 2)} text="EN FAIT…" y={250} rot={-3} />
      <Bam k={bam(f, se, ja - se) * 0.75} text="FOULE SERRÉE" x={540} y={1180} rot={-5} />
      <Bam k={bam(f, ja, d) * 0.75} text="CHACUN SA ROUTE" x={540} y={1180} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L15 — « C'est comme renverser un sac de billes et vouloir toutes les attraper d'une seule main. »
const Billes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(15, 'renverser');
  const at = cue(15, 'attraper');
  const t = Math.max(0, f - re);
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.8, 3.4], [0, 0.85, -0.3], 44, 4) }, { at: d, c: cam([0.1, 1.8, 3.1], [0, 0.85, -0.3], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'fermier2', at: [-0.15, 0, -0.9], h: H, expr: f >= at ? 'peur' : 'choc', seed: 6, gest: f >= at ? 'bras' : 'ventre', tilt: f >= at ? Math.sin(f / 3) * 10 : -6, lean: f >= at ? 10 : 0 }]}>
        {Array.from({ length: 36 }, (_, i) => {
          const a = hash(i, 31) * Math.PI * 2, v = 0.4 + hash(i, 32) * 1.4;
          const r = v * (1 - Math.exp(-t / 14)) * 1.4;
          return <Bille key={i} i={i} at={[0.25 + Math.cos(a) * r, 0.06, 0.3 + Math.sin(a) * r * 0.8]} />;
        })}
        <mesh position={[0.3, 0.12, 0.25]} rotation={[0, 0.4, Math.PI / 2.2]} castShadow><cylinderGeometry args={[0.1, 0.16, 0.3, 10]} /><meshStandardMaterial color="#B89A6A" roughness={0.9} /></mesh>
      </St>
      <Card k={pop(f, 2)} text="UN SAC DE BILLES" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Le major écrit que ces oiseaux encaissent les balles comme des chars d'assaut. »
const Rapport: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 1.8], [0, 1.15, -0.4], 42, -3) }, { at: d, c: cam([0.25, 1.5, 1.55], [0, 1.15, -0.4], 42, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ambiance="soir" focus={[0, 1.2, -0.6]} cInf={12} acts={[{ who: 'major', at: [0, 0, -0.75], h: H, expr: 'pense', seed: 2, gest: 'ecrit', tilt: -8 }]}>
        <mesh position={[0, 0.72, -0.25]} castShadow receiveShadow><boxGeometry args={[1.0, 0.05, 0.6]} /><meshStandardMaterial color="#7A5A3A" /></mesh>
        {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.36, -0.25]} castShadow><boxGeometry args={[0.05, 0.72, 0.5]} /><meshStandardMaterial color="#6A4A2A" /></mesh>)}
        <mesh position={[0.05, 0.752, -0.2]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial color="#F2EBD8" /></mesh>
      </Ca>
      <Card k={pop(f, 2)} text="LE RAPPORT DU MAJOR" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Char: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ch = cue(16, 'chars');
  const c = punch(keys(f, [{ at: 0, c: cam([0.3, 1.3, 3.3], [0, 1.4, 0], 42, 4) }], 0.003), f, ch, d, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Emeu at={[0, 0, 0]} t={f} regard="mechant" ry={-0.2} s={1.05} seed={8} />
        {[3, 9, 15, 21, 27, 33].map((k, i) => f >= k && f < k + 6 ? <Eclat key={i} at={[(hash(i, 41) - 0.5) * 0.6, 0.9 + hash(i, 42) * 0.5, 0.35]} s={0.5} k={1 - (f - k) / 6} color="#ffd88a" /> : null)}
        <spotLight position={[0.5, 3, 2]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Bam k={pop(f, ch) * 0.8} text="DES CHARS !" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Au bout de six jours, l'armée se retire. »
const Retraite: React.FC<ShotProps> = ({ f, d }) => {
  const x = -f * 0.1;
  const c = keys(f, [{ at: 0, c: cam([3.0, 1.6, 6.0], [-1.0, 1.2, -1.0], 44, 0) }, { at: d, c: cam([2.6, 1.6, 5.6], [-1.5, 1.2, -1.0], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ambiance="soir" ravage={0.4} acts={[{ who: 'artilleur', at: [x - 0.3, PLATEAU_Y, 1.0], h: H, expr: 'gene', seed: 3, tilt: -12 }]}>
        <Camion at={[x, 0, 1.0]} ry={-Math.PI / 2} dist={-x} />
        {[0, 1, 2, 3, 4].map((i) => <Emeu key={i} at={[0.8 + i * 1.1, 0, -0.9 - (i % 2) * 0.35]} ry={-0.5} t={f} regard="malin" yaw={-0.4} seed={20 + i} />)}
      </Ca>
      <Front k={pop(f, 2)} jour="JOUR 6" sub="retraite" />
    </AbsoluteFill>
  );
};

// ===== L18 — « Au Parlement, un sénateur surnomme le ministre « ministre de la guerre des émeus ». »
const ACCUSE: V3 = [-0.32, 0, -0.2];
const Senat: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 1.25, 2.7], [0.0, 1.4, -1.0], 46, 0) }, { at: d, c: cam([0.5, 1.25, 2.4], [0.0, 1.45, -1.0], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} kind="tribunal" acts={[
        { who: 'senateur', at: ACCUSE, h: H, expr: 'rire', laugh: true, seed: 9, gest: 'doigt', tilt: 8, look: { x: 1, y: 0 } },
        { who: 'ministre', at: [0.65, 0, -0.9], h: H, expr: 'gene', seed: 7, gest: 'ventre', tilt: -10, flush: 0.8, look: { x: -1, y: 0 } },
      ]} />
      <Card k={pop(f, 2)} text="AU SÉNAT" sub="Canberra, 1932" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const JournalShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.35, 2.9], [0, 1.35, 0], 40, 3) }, { at: d, c: cam([0.0, 1.35, 2.6], [0, 1.35, 0], 40, 4), dur: d }], 0.003);
  return (
    <St c={c} f={f}>
      <Journal at={[0, 1.4 + Math.sin(f / 12) * 0.02, 0]} rot={[0, Math.sin(f / 18) * 0.12, 0.04]} s={1.6} titre="LA GAZETTE" date="NOVEMBRE 1932" une="LE MINISTRE DE LA GUERRE DES ÉMEUS" />
      <spotLight position={[0.5, 3, 2]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
    </St>
  );
};

// ===== L19 — « Mais les fermiers insistent, et l'armée revient. »
const Retour: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(19, 'revient');
  const x = -6 + Math.min(1, f / Math.max(1, re + 6)) * 5.2;
  const c = keys(f, [{ at: 0, c: cam([0.8, 1.55, 4.8], [-0.8, 1.3, 0], 44, -3) }, { at: d, c: cam([0.6, 1.55, 4.3], [-0.6, 1.3, 0], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ravage={0.7} acts={[
        { who: 'fermier', at: [0.9, 0, 1.4], h: H, expr: f >= re ? 'joie' : 'colere', seed: 4, gest: f >= re ? 'leve' : 'doigt', tilt: 6, look: { x: -1, y: 0 } },
        { who: 'fermier3', at: [1.55, 0, 0.9], h: H, expr: f >= re ? 'joie' : 'colere', seed: 8, gest: 'leve', tilt: -6, look: { x: -1, y: 0 } },
        { who: 'artilleur2', at: [x - 0.3, PLATEAU_Y, 0.4], h: H, expr: 'blase', seed: 5, tilt: 8 },
      ]}>
        <Camion at={[x, 0, 0.4]} ry={Math.PI / 2} dist={x} />
      </Ca>
      <Front k={pop(f, 2)} jour="13 NOVEMBRE" sub="deuxième tentative" rot={3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Bonne nouvelle : le major annonce près de mille émeus abattus. »
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(20, 'mille');
  const tab = textTex('tableau-986', 512, 384, '#24382c', [{ text: 'ÉMEUS', size: 70, y: 100, color: '#F4F1EA', weight: 800 }, { text: '986', size: 190, y: 290, color: '#FFD84A', weight: 900 }], '#7a5a3a');
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.55, 3.3], [0.0, 1.5, -0.6], 44, -3) }], 0.003), f, mi, d, 0.006);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ambiance="soir" acts={[{ who: 'major', at: [-0.4, 0, -0.4], h: H, expr: f >= mi ? 'joie' : 'malin', seed: 2, gest: f >= mi ? 'leve' : 'hanches', tilt: 8 }]}>
        <group position={[0.3, 0, -1.1]}>
          {[-0.5, 0.5].map((x) => <mesh key={x} position={[x * 0.9, 0.9, 0]} castShadow><boxGeometry args={[0.06, 1.8, 0.06]} /><meshStandardMaterial color="#6A4A2A" /></mesh>)}
          <mesh position={[0, 1.6, 0.04]}><planeGeometry args={[0.9, 0.68]} /><meshStandardMaterial map={tab} /></mesh>
        </group>
      </Ca>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Mauvaise nouvelle : il lui a fallu dix balles pour chacun. »
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(21, 'dix');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.4, 1.7, 3.2], [0, 0.8, -0.3], 44, 4) }, { at: d, c: cam([0.3, 1.6, 2.7], [0, 0.8, -0.3], 44, 5), dur: d }], 0.003), f, [{ at: di, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'major', at: [0.55, 0, -0.9], h: H, expr: f >= di ? 'choc' : 'gene', seed: 2, gest: f >= di ? 'tete' : 'ventre', tilt: -10 }]}>
        <Douilles at={[-0.35, 0, -0.1]} n={1400} r={1.0} h={0.7} />
        <Emeu at={[-0.5, 0, -1.6]} t={f} regard="malin" ry={0.3} s={0.8} seed={9} />
      </St>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, di) * 0.85} text="10 BALLES PAR ÉMEU" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Les fermiers redemanderont l'armée trois fois. »
const Lettres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(22, 'trois');
  const ans = ['1934', '1943', '1948'];
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.45, 3.9], [0, 1.35, 0], 44, -3) }, { at: d, c: cam([0.0, 1.45, 3.6], [0, 1.35, 0], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {ans.map((a, i) => {
          const k = ease(f, 2 + i * 9, 10 + i * 9);
          return k > 0 ? <Lettre key={a} annee={a} at={[(i - 1) * 0.62, 1.4 + (1 - k) * 1.2 + Math.sin((f + i * 20) / 14) * 0.02, -0.05 * i]} rot={[0, 0, (i - 1) * -0.08]} s={0.95} /> : null;
        })}
        <spotLight position={[0.5, 3, 2]} angle={0.6} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Card k={pop(f, 2)} text="LES FERMIERS INSISTENT" y={250} rot={-3} />
      <Bam k={pop(f, tr) * 0.8} text="× 3" x={820} y={1180} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Le gouvernement a toujours refusé la revanche. »
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(23, 'refusé');
  const at: V3 = [0, 0, -2.9];
  const c = punch(keys(f, [{ at: 0, c: cam([0.5, 1.45, 1.6], [0, 1.7, -6], 44, 4) }, { at: d, c: cam([0.4, 1.45, 1.2], [0, 1.72, -6], 44, 5), dur: d }], 0.003), f, re, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} ravage={0.8} focus={head(at)} cInf={0}>
        <Emeu at={at} t={f} regard="malin" ry={-0.15} yaw={0.2} seed={11} />
        <Troupeau n={160} t={f} pos={nuee(160, [0, 0, -12], 16, 7, 9, f)} />
      </Ca>
      <Tampon k={ease(f, re - 2, re + 4)} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, voler: Voler, ferme: FermeShot, vingtmille: VingtMille, mangent: Mangent, clotures: Clotures,
  ministre: Ministre, oui: Oui, major: Major, jour1: Jour1, jour3: Jour3, tire: Tire, enraye: Enraye, camion: Camion1, course: Course,
  secoue: Secoue, enfait: EnFait, billes: Billes, rapport: Rapport, char: Char, retraite: Retraite, senat: Senat, journal: JournalShot,
  retour: Retour, bonne: Bonne, mauvaise: Mauvaise, lettres: Lettres, fin: Fin,
};

// garder les imports utiles aux réglages de plan (évite l'avertissement d'import inutilisé)
export const _REPERES = { BANC_Y, BUREAU_Y, BUREAU_Z, BLE_Z, walkTo, lerp3 } as const;
export type _A = Ambiance | Regard;
