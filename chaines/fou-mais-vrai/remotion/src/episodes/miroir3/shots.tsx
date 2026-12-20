import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { textTex } from '../../three/Instanced';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Piece } from '../hasard3/objets';
import { Studio } from '../loto3/Decors';
import { Horloge } from '../reveil3/objets';
import { LOOKS } from './cast';
import { ARBRE_SIEGE, BOITE, BUREAU_SOL, COMPTOIR_Y, COMPTOIR_Z, FENETRE, GUICHET, Hippodrome, PLACE, SalleParis } from './Decors';
import { Ampoule, Caleche, Foudre, ChevalCourse, Drapeau, Eclat, MONTURES, Manipulateur, Miroir, Parapluie, Pigeon, Pince, Rayon, Ticket } from './objets';

// Épisode 23 en 3D : le miroir des courses (Gravesend 1891, John Payne, Mont Tennes). Style v2 (comme tickets3).
// Gabarit « la guerre des ruses » : les combines des parieurs de Gravesend, la riposte de l'hippodrome, puis le miroir de poche.
// Lieux : l'hippodrome (tribunes, piste, arbres du fermier, cabane du télégraphe, grand immeuble au loin dont le dernier
// étage est la pièce du télégraphiste), la salle de paris en ville, le studio des schémas (loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Hi: React.FC<SceneP & { coupe?: number; lumiere?: number; appui?: number; soir?: boolean; trou?: [number, number] }> = ({ c, f, focus, cInf, acts = [], children, coupe, lumiere, appui, soir, trou }) => (
  <Scene3D cam={c} post={v2(soir ? 'dore' : 'jour', c, focus, cInf)} env={0.3}>
    <Hippodrome frame={f} coupe={coupe} lumiere={lumiere} appui={appui} soir={soir} trou={trou} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP & { gagnant?: number; faux?: number; nuit?: boolean }> = ({ c, f, focus, cInf, acts = [], children, gagnant, faux, nuit }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.25}>
    <SalleParis frame={f} gagnant={gagnant} faux={faux} nuit={nuit} />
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
const K = H / 385; // mètres par unité de marionnette
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const blinkOn = (f: number, at: number, period = 5) => (f >= at && Math.floor((f - at) / period) % 2 === 0 ? 1 : 0);

// L'homme au miroir, dans les tribunes, et le geste du miroir levé (main droite)
const SX = 3.0;
const SPOT: V3 = PLACE(2, SX);
const MAIN_MIROIR = { x: 96, y: -344 };
const spotter = (expr: Act['expr'], extra: Partial<Act> = {}): Act => ({ who: 'miroir', at: SPOT, h: H, expr, seed: 2, hands: { r: MAIN_MIROIR, l: { x: -60, y: -166 } }, ...extra });
const MiroirTenu: React.FC<{ c: CamSpec; at?: V3; flash: number; star?: number; hand?: { x: number; y: number } }> = ({ c, at = SPOT, flash, star = 1.6, hand = MAIN_MIROIR }) => {
  const p = onBoard(at, c, hand.x, hand.y - 30, 0.14);
  return (
    <group>
      <Miroir at={p} rot={[0, faceCam(c, p), 0.25]} s={1.2} flash={flash} />
      <Eclat at={add(p, [0, 0, 0])} s={star * flash} k={flash} rot={flash * 0.6} />
    </group>
  );
};

// Le peloton : six chevaux vers -x, `x` = abscisse du cheval de tête
const LANES = [-2.0, 0.9, -0.6, 3.6, 2.2, 0.2];
const ECARTS = [0, 1.6, 2.4, 3.9, 4.6, 6.2];
const Peloton: React.FC<{ f: number; x: number; ordre?: number[]; n?: number; lanes?: number[] }> = ({ f, x, ordre = [0, 1, 2, 3, 4, 5], n = 6, lanes = LANES }) => (
  <group>
    {ordre.slice(0, n).map((m, i) => <ChevalCourse key={m} at={[x + ECARTS[i], 0, lanes[i]]} ry={-Math.PI / 2} f={f} m={MONTURES[m]} seed={m} />)}
  </group>
);

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 108, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>LE GAGNANT</div>
    <div style={{ fontWeight: 1000, fontSize: 88, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>AVANT LES AUTRES</div>
  </div>
);

// ===== L0 — « Ce miroir allait plus vite que les chevaux. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const vi = cue(0, 'vite');
  const c = keys(f, [{ at: 0, c: cam([SX + 0.2, 2.6, 4.6], [SX, 2.45, -8.75], 28, -3) }, { at: vi + 6, c: cam([SX + 0.1, 2.65, 3.9], [SX, 2.5, -8.75], 25, -4), dur: 22 }], 0.003);
  const flash = f < vi - 2 ? 0.35 + 0.15 * Math.sin(f / 2) : 1;
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[spotter('malin')]}>
        <MiroirTenu c={c} flash={flash} star={3.4} />
        <Peloton f={f} x={SX + 0.9 - f * 0.24} lanes={[-0.4, 0.9, -1.6, 0.3, -1.0, 1.4]} />
      </Hi>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et ce petit éclat de soleil a fini par valoir une fortune. »
const PromesseShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ec = cue(1, 'éclat'), fo = cue(1, 'fortune');
  const c = kicks(keys(f, [{ at: 0, c: cam([SX + 0.2, 3.15, -5.0], [SX + 0.05, 2.95, -8.75], 40, 2) }, { at: ec + 4, c: cam([SX + 0.25, 3.25, -5.9], [SX + 0.15, 3.15, -8.75], 38, 4), dur: 24 }], 0.003), f, [{ at: fo, amp: 2 }]);
  const flash = f >= ec - 2 ? 1 : 0.4;
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[spotter(f >= fo ? 'grin' : 'malin', { tilt: -6 })]}>
        <MiroirTenu c={c} flash={flash} star={1.1} />
      </Hi>
      <Promesse />
      <Bam k={bam(f, fo, d)} text="$ $ $" x={560} y={1120} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Il y a plus d'un siècle, en Amérique, on parie dans des salles en ville, loin des courses. »
const PAR1: V3 = [-0.75, 0, -1.2];
const PAR2: V3 = [0.15, 0, -0.9];
const PAR3: V3 = [-1.6, 0, -1.9];
const Salle1: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.3, 1.75, 3.8], [0.0, 1.7, -2.5], 44, 0) }, { at: d, c: cam([0.1, 1.75, 3.1], [0.1, 1.7, -2.5], 42, 0), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'bookmaker', at: GUICHET, h: H, expr: 'blase', seed: 4, gest: 'lit' },
        { who: 'parieur', at: PAR1, h: H, expr: 'pense', seed: 1, gest: 'menton' },
        { who: 'parieur2', at: PAR2, h: H, expr: 'joie', seed: 3, talk: true },
        { who: 'parieur3', at: PAR3, h: H, expr: 'neutre', seed: 5 },
      ]} />
      <Card k={pop(f, 2)} text="AMÉRIQUE" sub="il y a plus d'un siècle" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Salle2: React.FC<ShotProps> = ({ f, cue }) => {
  const lo = cue(2, 'loin');
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.6, 2.0], [0.2, 1.75, -1.5], 40, 4) }, { at: lo + 3, c: cam([0.7, 1.65, 1.6], [0.0, 1.75, -1.5], 38, 5), dur: 20 }], 0.003);
  const p = onBoard(PAR2, c, 100, -350, 0.12);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'parieur', at: PAR1, h: H, expr: 'pense', seed: 1, gest: 'menton' },
        { who: 'parieur2', at: PAR2, h: H, expr: f >= lo ? 'grin' : 'joie', seed: 3, hands: { r: { x: 96, y: -330 }, l: { x: -60, y: -166 } }, tilt: 6 },
        { who: 'bookmaker', at: GUICHET, h: H, expr: 'blase', seed: 4 },
      ]}>
        <Ticket at={p} rot={[0, faceCam(c, p), 0.2]} s={1.4} n="4" />
      </Sa>
      <Card k={pop(f, lo - 2)} text="LOIN DES COURSES" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Le gagnant y arrive par télégraphe : chaque seconde d'avance vaut de l'or. »
const Telegraphe: React.FC<ShotProps> = ({ f, cue }) => {
  const te = cue(3, 'télégraphe');
  const c = punch(cam([2.9, 1.65, -0.9], [2.4, 1.3, -2.6], 38, -4), f, te, 30, 0.006);
  const clic = Math.floor(f / 3) % 3 === 0;
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} gagnant={f >= te + 6 ? 2 : -1} acts={[{ who: 'bookmaker', at: [2.1, 0, -3.1], h: H, expr: f >= te + 6 ? 'choc' : 'pense', seed: 4, gest: 'lit', tilt: 8 }]}>
        <Eclat at={[2.6, COMPTOIR_Y + 0.25, COMPTOIR_Z + 0.12]} s={0.35} k={clic ? 0.8 : 0} />
      </Sa>
      <Bam k={bam(f, te, 20)} text="TAC TAC" x={520} y={1080} rot={-6} />
    </AbsoluteFill>
  );
};
const Seconde: React.FC<ShotProps> = ({ f, cue, d }) => {
  const se = cue(3, 'seconde'), or = cue(3, "l'or");
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.5, 4.4], [0, 1.4, 0], 40, 3) }, { at: d, c: cam([0.1, 1.5, 3.8], [0, 1.4, 0], 40, 4), dur: 40 }], 0.003), f, [{ at: or, amp: 2 }]);
  const n = Math.max(0, Math.min(9, Math.floor((f - or + 4) / 2)));
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Horloge at={[0, 1.6, 0]} r={0.75} h={2} m={Math.floor(f / 4) % 60} on={0} />
        {Array.from({ length: n }, (_, i) => <Piece key={i} at={[-0.9 + (i % 5) * 0.45, 0.3 + Math.floor(i / 5) * 0.32, 0.4]} t="P" r={0.16} gold spin={f * 0.08 + i} />)}
        <spotLight position={[1.5, 4, 3]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
      </St>
      <Card k={pop(f, se - 3)} text="1 SECONDE" sub="d'avance" y={250} rot={-3} />
      <Bam k={bam(f, or, d)} text="= DE L'OR" x={540} y={1120} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L4 — « En 1891, à Brooklyn, un hippodrome coupe les fils des bookmakers. »
const Brooklyn: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([5, 7, 15], [-1, 3, -8], 42, 0) }, { at: d, c: cam([3.5, 6.2, 13], [-1, 3, -8], 40, 0), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f}><Peloton f={f} x={8 - f * 0.3} /></Hi>
      <Card k={pop(f, 2)} text="BROOKLYN, 1891" sub="hippodrome de Gravesend" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PATRON: V3 = [26.75, 0, -4.15];
const Coupe: React.FC<ShotProps> = ({ f, cue, d }) => {
  const co = cue(4, 'coupe'), fi = cue(4, 'fils');
  const c = kicks(keys(f, [{ at: 0, c: cam([25.2, 1.75, -0.6], [27.2, 1.6, -4.4], 40, -3) }, { at: d, c: cam([25.6, 1.75, -1.1], [27.3, 1.6, -4.4], 38, -4), dur: 30 }], 0.003), f, [{ at: fi, amp: 2.5 }]);
  const cut = f >= fi ? Math.min(1, (f - fi) / 6) : 0;
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} coupe={cut} acts={[{ who: 'patron', at: PATRON, h: H, expr: f >= fi ? 'grin' : 'colere', seed: 6, hands: { r: { x: 120, y: -300 }, l: { x: -60, y: -170 } }, tilt: f >= fi ? -8 : 4 }]}>
        <Pince at={add(BOITE, [-0.05, 0.42, 0.18])} rot={[0, -0.4, -0.5]} s={1.3} open={f < fi ? 1 : 0} />
      </Hi>
      <Card k={pop(f, co - 2)} text="FILS COUPÉS" y={250} rot={3} />
      <Bam k={bam(f, fi, 18)} text="CLAC !" x={420} y={1080} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Mais les parieurs ripostent. »
const Ripostent: React.FC<ShotProps> = ({ f, cue }) => {
  const ri = cue(5, 'ripostent');
  const c = kicks(punch(cam([-0.3, 1.7, 2.6], [-0.4, 1.75, -1.2], 40, 4), f, ri, 30, 0.008), f, [{ at: ri, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'parieur', at: PAR1, h: H, expr: 'colere', seed: 1, gest: 'doigt', tilt: -6 },
        { who: 'parieur2', at: [0.0, 0, -1.4], h: H, expr: 'malin', seed: 3, gest: 'hanches' },
        { who: 'parieur3', at: PAR3, h: H, expr: 'colere', seed: 5, gest: 'bras' },
      ]} />
      <Bam k={bam(f, ri, 30)} text="RIPOSTE !" x={540} y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Dans les tribunes, des complices agitent drapeaux, mouchoirs et parapluies. »
const COMP: V3 = PLACE(1, -0.75);
const DAME: V3 = PLACE(2, 0.75);
const PAR3T: V3 = PLACE(1, 0.55);
const Tribunes: React.FC<ShotProps> = ({ f, cue }) => {
  const dr = cue(6, 'drapeaux'), mo = cue(6, 'mouchoirs');
  const c = keys(f, [{ at: 0, c: cam([0.1, 2.4, -3.0], [0.0, 2.4, -8], 46, 0) }, { at: dr + 2, c: cam([-0.1, 2.4, -3.5], [-0.1, 2.45, -8], 44, -3), dur: 24 }], 0.003);
  const wave = Math.sin(f / 3) * 0.35;
  const pd = onBoard(COMP, c, 110, -360, 0.12);
  const pm = onBoard(PAR3T, c, 100, -400, 0.1);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[
        { who: 'complice', at: COMP, h: H, expr: 'malin', seed: 7, hands: { r: { x: 106, y: -350 }, l: { x: -60, y: -166 } } },
        { who: 'parieur3', at: PAR3T, h: H, expr: f >= mo ? 'joie' : 'neutre', seed: 5, hands: { r: { x: 96, y: -400 + Math.sin(f / 2.5) * 20 }, l: { x: -60, y: -166 } } },
        { who: 'dame', at: DAME, h: H * 0.95, expr: 'malin', seed: 8 },
      ]}>
        {f >= dr - 4 && <Drapeau at={add(pd, [0, -0.1, 0])} ry={faceCam(c, pd)} color="#C0302A" f={f} tilt={wave} />}
        {f >= mo - 4 && <mesh position={pm} rotation={[0, faceCam(c, pm), Math.sin(f / 2.5) * 0.4]}><planeGeometry args={[0.28, 0.28]} /><meshStandardMaterial color="#F4F1EA" side={THREE.DoubleSide} /></mesh>}
      </Hi>
      <Card k={pop(f, 2)} text="DANS LES TRIBUNES" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const ParapluieShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.0, 3.1, -4.5], [0.8, 3.2, -8.75], 46, 4) }, { at: d, c: cam([0.95, 3.1, -5.0], [0.8, 3.25, -8.75], 46, 5), dur: 30 }], 0.003);
  const p = onBoard(DAME, c, 100, -300, 0.15);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} focus={DAME} cInf={12} acts={[{ who: 'dame', at: DAME, h: H * 0.95, expr: 'clin', seed: 8, hands: { r: { x: 100, y: -290 }, l: { x: -60, y: -166 } }, tilt: -6 }]}>
        <Parapluie at={p} rot={[0, faceCam(c, p), 0.35 + Math.sin(f / 3) * 0.3]} color="#3A8A4A" s={0.95} />
      </Hi>
      <Bam k={bam(f, 4, d)} text="· — · ·" x={540} y={1110} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L7 — « D'autres font entrer des pigeons voyageurs en douce. »
const Pigeons: React.FC<ShotProps> = ({ f, cue }) => {
  const pi = cue(7, 'pigeons'), dou = cue(7, 'douce');
  const c = keys(f, [{ at: 0, c: cam([-0.4, 2.15, -4.4], [-0.75, 2.15, -7.65], 38, 0) }, { at: dou, c: cam([-0.5, 2.25, -4.8], [-0.75, 2.4, -7.65], 38, -4), dur: 24 }], 0.003);
  const chest = onBoard(COMP, c, 0, -200, 0.16);
  const t = lin(f, pi, pi + 10);
  const away = lin(f, dou + 2, dou + 30);
  const pos = add(add(chest, [0, t * 0.12, 0]), [0.4, 1.4, -0.6], away);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} focus={COMP} cInf={11} acts={[{ who: 'complice', at: COMP, h: H, expr: f >= dou ? 'clin' : 'malin', seed: 7, gest: 'ventre', tilt: 6 }]}>
        {f >= pi - 3 && <Pigeon at={pos} ry={faceCam(c, chest) + 0.6} s={1.2} flap={away > 0 ? 1 : 0} f={f} />}
      </Hi>
      <Card k={pop(f, pi - 2)} text="PIGEONS VOYAGEURS" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Un fermier loue ses arbres cent dollars par jour, avec un télégraphiste perché dedans. »
const FERMIER: V3 = [-13.5, 0, 17.6];
const Fermier: React.FC<ShotProps> = ({ f, cue }) => {
  const ce = cue(8, 'cent');
  const c = keys(f, [{ at: 0, c: cam([-13.0, 1.4, 21.9], [-13.8, 1.05, 15], 50, 0) }, { at: ce + 4, c: cam([-13.1, 1.4, 21.2], [-13.8, 1.0, 15], 48, 3), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[{ who: 'fermier', at: FERMIER, h: H, expr: f >= ce ? 'grin' : 'malin', seed: 9, gest: f >= ce ? 'montreG' : 'hanches', tilt: f >= ce ? 6 : 0 }]} />
      <Card k={pop(f, ce - 2)} text="100 $ PAR JOUR" sub="pour quelques arbres" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Perche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-14.1, 4.6, 11.7], [-15, 4.1, 14.6], 44, 4) }, { at: d, c: cam([-14.3, 4.5, 12.2], [-15, 4.15, 14.6], 42, 5), dur: 30 }], 0.003);
  const key = add(ARBRE_SIEGE, [0.35, 0.02, -0.55]);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[{ who: 'telegraphiste', at: ARBRE_SIEGE, h: H, expr: 'pense', seed: 10, gest: 'clavier', look: { x: 0, y: 4 } }]}>
        <Manipulateur at={key} ry={Math.PI} s={1.6} down={Math.floor(f / 3) % 2} />
      </Hi>
      <Card k={pop(f, 3)} text="PERCHÉ DEDANS" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Et un cocher porte un haut-de-forme à ampoule, qu'il allume du pied. »
const CAL: V3 = [8, 0, -4.7];
const COCHER: V3 = [CAL[0] - 0.55, 0.78, CAL[2]];
const Cocher: React.FC<ShotProps> = ({ f, cue }) => {
  const am = cue(9, 'ampoule');
  const c = keys(f, [{ at: 0, c: cam([5.2, 2.7, 0.8], [7.4, 2.1, -4.7], 44, 0) }, { at: am + 3, c: cam([6.2, 2.7, -1.2], [7.45, 2.4, -4.7], 40, -4), dur: 22 }], 0.003);
  const top = onBoard(COCHER, c, 0, -478, 0.04);
  const on = f >= am ? 0.35 + 0.65 * blinkOn(f, am, 4) : 0.2;
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[{ who: 'cocher', at: COCHER, h: H, expr: f >= am ? 'malin' : 'neutre', seed: 11, hands: { r: { x: 70, y: -190 }, l: { x: -70, y: -190 } } }]}>
        <Caleche at={CAL} ry={-Math.PI / 2} f={f} />
        <ChevalCourse at={[CAL[0] - 3.1, 0, CAL[2]]} ry={-Math.PI / 2} f={f} m={MONTURES[3]} galop={0.05} nu />
        <Ampoule at={top} on={on} />
      </Hi>
      <Card k={pop(f, am - 3)} text="UNE AMPOULE" sub="sur le chapeau" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Pied: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pi = cue(9, 'pied');
  const c = punch(cam([1.35, 0.95, 1.45], [0, 0.35, 0.3], 40, 5), f, pi, 30, 0.007);
  const down = Math.floor(f / 5) % 2;
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.3}>
        <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[1.6, 0.1, 1.2]} /><meshStandardMaterial color="#2A1E3A" /></mesh>
        <Manipulateur at={[0, 0.1, 0.05]} s={2.4} down={down} />
        {/* la botte du cocher */}
        <group position={[0.0, 0.42 - down * 0.07, 0.5]} rotation={[0.25, 0, 0]}>
          <mesh castShadow><boxGeometry args={[0.16, 0.12, 0.34]} /><meshStandardMaterial color="#6A4228" roughness={0.4} /></mesh>
          <mesh position={[0, 0.25, -0.1]} castShadow><cylinderGeometry args={[0.08, 0.09, 0.45, 12]} /><meshStandardMaterial color="#4A5A7A" /></mesh>
        </group>
        <Ampoule at={[-0.35, 0.95, -0.4]} on={down} />
        <spotLight position={[1, 3, 2]} angle={0.5} penumbra={0.6} intensity={45} distance={8} color="#fff0d8" />
      </St>
      <Bam k={bam(f, pi, d)} text="CLIC !" x={560} y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L10 — « L'hippodrome engage cent trente détectives. »
const DETECT: V3[] = Array.from({ length: 7 }, (_, i) => [-1.1 + i * 0.55, 0, -3.9 - i * 0.65] as V3);
const Detectives: React.FC<ShotProps> = ({ f, cue }) => {
  const ce = cue(10, 'cent');
  const c = kicks(keys(f, [{ at: 0, c: cam([-1.8, 1.8, 1.2], [0.4, 1.5, -6.5], 44, 0) }, { at: ce + 6, c: cam([-1.6, 1.75, 0.4], [0.5, 1.5, -6.5], 42, -4), dur: 24 }], 0.003), f, [{ at: ce, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={DETECT.map((at, i) => ({ who: i % 2 ? 'pinkerton2' : 'pinkerton', at, h: H, expr: i === 0 ? 'colere' : 'blase', seed: 20 + i, gest: 'hanches' as const }))} />
      <Card k={pop(f, ce - 2)} text="130 DÉTECTIVES" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Ils attrapent les pigeons, changent les résultats, et les relâchent. »
const PINK: V3 = [0.2, 0, -4.4];
const Attrape: React.FC<ShotProps> = ({ f, cue }) => {
  const at = cue(11, 'attrapent');
  const c = keys(f, [{ at: 0, c: cam([0.5, 1.6, -1.6], [0.2, 1.45, -4.4], 40, 0) }, { at: at + 4, c: cam([0.6, 1.6, -2.1], [0.2, 1.5, -4.4], 38, 4), dur: 22 }], 0.003);
  const p = onBoard(PINK, c, 0, -230, 0.2);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} focus={PINK} cInf={12} acts={[{ who: 'pinkerton', at: PINK, h: H, expr: f >= at ? 'malin' : 'colere', seed: 20, hands: { l: { x: -40, y: -215 }, r: { x: 40, y: -215 } }, tilt: -5 }]}>
        <Pigeon at={add(p, [0, -0.08, 0])} ry={faceCam(c, p) + 1.2} s={1.3} f={f} />
      </Hi>
      <Card k={pop(f, at - 2)} text="ATTRAPÉ !" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const noteTex = (n: string, barre: boolean) => textTex(`note-pigeon-${n}-${barre}`, 512, 320, '#F4EEDC', [
  { text: 'GAGNANT :', size: 62, color: '#5A3A22', y: 90 },
  { text: `N° ${n}`, size: 150, color: barre ? '#8A8070' : '#B0322A', y: 220 },
], '#5A3A22');
const Change: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ch = cue(11, 'changent');
  const swap = f >= ch + 8;
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.3, 2.3], [0, 1.25, 0], 40, -3) }, { at: d, c: cam([0.05, 1.3, 2.0], [0, 1.25, 0], 40, -4), dur: 30 }], 0.003), f, [{ at: ch + 8, amp: 2 }]);
  const tex = useMemo(() => [noteTex('1', false), noteTex('3', false)], []);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <mesh position={[0, 1.25, 0]} rotation={[0, 0, swap ? 0.05 : -0.04]}><planeGeometry args={[1.5, 0.94]} /><meshStandardMaterial map={swap ? tex[1] : tex[0]} side={THREE.DoubleSide} /></mesh>
        {!swap && f >= ch && <mesh position={[0.05, 1.05, 0.02]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.9, 0.06, 0.01]} /><meshStandardMaterial color="#C0302A" /></mesh>}
        <spotLight position={[1, 3, 3]} angle={0.5} penumbra={0.6} intensity={26} distance={8} color="#fff0d8" />
      </St>
      <Card k={pop(f, 2)} text="LE MESSAGE" sub="du pigeon" y={250} rot={-3} />
      <Bam k={bam(f, ch + 8, d)} text="TRUQUÉ !" x={540} y={1120} rot={-6} />
    </AbsoluteFill>
  );
};
const Relache: React.FC<ShotProps> = ({ f, cue, d }) => {
  const re = cue(11, 'relâchent');
  const c = keys(f, [{ at: 0, c: cam([-0.6, 1.25, -1.6], [0.2, 1.55, -4.4], 46, 3) }, { at: d, c: cam([-0.7, 1.2, -1.3], [0.3, 1.8, -4.4], 48, 5), dur: 30 }], 0.003);
  const p0 = onBoard(PINK, c, 0, -300, 0.2);
  const t = lin(f, re + 2, re + 30);
  const pos = add(p0, [1.4, 2.6, -2.5], t);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[{ who: 'pinkerton', at: PINK, h: H, expr: 'grin', seed: 20, hands: t > 0.05 ? { l: { x: -90, y: -400 }, r: { x: 90, y: -400 } } : { l: { x: -40, y: -300 }, r: { x: 40, y: -300 } }, tilt: 6 }]}>
        <Pigeon at={pos} ry={faceCam(c, p0) + 2.2} s={1.3} f={f} flap={t > 0 ? 1 : 0} />
      </Hi>
      <Bam k={bam(f, re, d)} text="ENVOLE !" x={540} y={620} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Les salles paient les mauvais gagnants. »
const Paient: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ma = cue(12, 'mauvais');
  const c = punch(cam([0.9, 1.6, 2.0], [0.6, 1.5, -2.4], 44, 3), f, ma, 30, 0.006);
  const p = onBoard(GUICHET, c, -110, -250, 0.6);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} gagnant={2} acts={[
        { who: 'bookmaker', at: GUICHET, h: H, expr: 'joie', seed: 4, hands: { l: { x: -110, y: -240 }, r: { x: 60, y: -170 } } },
        { who: 'parieur2', at: [0.15, 0, -1.3], h: H, expr: 'rire', seed: 3, laugh: true },
        { who: 'parieur', at: [1.5, 0, -1.05], h: H, expr: 'gene', seed: 1, tilt: 8 },
      ]}>
        <mesh position={[p[0], COMPTOIR_Y + 0.08, COMPTOIR_Z + 0.2]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.3, 0.14]} /><meshStandardMaterial color="#7AA86A" /></mesh>
      </Sa>
      <Card k={pop(f, ma - 2)} text="MAUVAIS GAGNANTS" y={250} rot={3} />
      <Bam k={bam(f, ma + 6, d)} text="OUPS" x={300} y={1100} rot={-10} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Quelques années plus tard, à Cincinnati, John Payne fait bien plus simple. »
const PAYNE: V3 = [-1.4, 0, -4.6];
const Payne: React.FC<ShotProps> = ({ f, cue }) => {
  const jo = cue(13, 'John');
  const c = keys(f, [{ at: 0, c: cam([-2.1, 1.9, -0.2], [-1.4, 1.75, -4.6], 46, 0) }, { at: jo + 4, c: cam([-1.9, 1.8, -1.2], [-1.4, 1.65, -4.6], 42, 3), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} soir acts={[{ who: 'payne', at: PAYNE, h: H, expr: f >= jo ? 'malin' : 'pense', seed: 12, gest: f >= jo ? 'doigt' : 'menton' }]} />
      <Card k={pop(f, 2)} text="CINCINNATI" sub="début des années 1900" y={250} rot={-3} />
      <Card k={pop(f, jo - 2) * 0.85} text="JOHN PAYNE" y={1020} rot={3} />
    </AbsoluteFill>
  );
};
const Simple: React.FC<ShotProps> = ({ f, cue, d }) => {
  const si = cue(13, 'simple');
  const c = kicks(punch(cam([-1.1, 1.6, -2.3], [-1.35, 1.6, -4.6], 42, -4), f, 0, d, 0.006), f, [{ at: si, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} soir focus={PAYNE} cInf={13} acts={[{ who: 'payne', at: PAYNE, h: H, expr: 'grin', seed: 12, hands: { r: { x: 96, y: -344 }, l: { x: -60, y: -166 } }, tilt: -6 }]}>
        <MiroirTenu c={c} at={PAYNE} flash={f >= si ? 1 : 0.3} star={0.9} />
      </Hi>
      <Card k={pop(f, si - 3)} text="BIEN PLUS SIMPLE" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Un homme, un miroir de poche. »
const Homme: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mi = cue(14, 'miroir');
  const c = punch(cam([SX + 0.3, 3.05, -5.6], [SX + 0.05, 2.9, -8.75], 40, 3), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} focus={SPOT} cInf={14} acts={[spotter(f >= mi ? 'malin' : 'neutre', f >= mi ? {} : { hands: { r: { x: 60, y: -166 }, l: { x: -60, y: -166 } } })]}>
        {f >= mi - 2 && <MiroirTenu c={c} flash={0.7} star={0.8} />}
      </Hi>
      <Card k={pop(f, mi - 3)} text="UN MIROIR DE POCHE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « À l'arrivée, il renvoie le soleil, en code, vers un immeuble voisin. »
const Arrivee: React.FC<ShotProps> = ({ f, cue }) => {
  const ar = cue(15, "l'arrivée");
  const c = keys(f, [{ at: 0, c: cam([-11.6, 1.5, -4.4], [-5.5, 1.3, 0.8], 40, 0) }, { at: ar + 10, c: cam([-11.2, 1.6, -4.3], [-7, 1.3, 0.8], 40, -3), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f}><Peloton f={f} x={1 - f * 0.4} ordre={[2, 0, 1, 4, 3, 5]} /></Hi>
      <Card k={pop(f, ar - 2)} text="L'ARRIVÉE" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Renvoie: React.FC<ShotProps> = ({ f, cue, d }) => {
  const re = cue(15, 'renvoie'), co = cue(15, 'code'), im = cue(15, 'immeuble');
  const c = keys(f, [{ at: 0, c: cam([SX - 0.45, 3.45, -11.7], [17, 14, 60], 52, 2) }], 0.00012);
  const m = onBoard(SPOT, c, MAIN_MIROIR.x, MAIN_MIROIR.y - 30, 0.14);
  const on = f < re ? 0 : f < co ? 1 : blinkOn(f, co, 4);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[spotter('malin')]} lumiere={on}>
        <Miroir at={m} rot={[0.3, faceCam(c, m) + Math.PI, 0.2]} s={1.2} flash={on} />
        <Rayon a={m} b={FENETRE} k={on * 0.5} r0={0.06} r1={4} color="#FFF6D0" />
        <Eclat at={FENETRE} s={14 * on} k={on} />
      </Hi>
      <Bam k={bam(f, co, 22)} text="· — · ·" x={540} y={1110} rot={-4} />
      <Card k={pop(f, im - 2)} text="UN IMMEUBLE VOISIN" y={250} rot={-3} />
      {d < 0 && null}
    </AbsoluteFill>
  );
};

// ===== L16 — « Là-haut, un télégraphiste prévient toutes les salles de la ville. »
const TELEG: V3 = [21.6, BUREAU_SOL, FENETRE[2] + 1.7];
const LaHaut: React.FC<ShotProps> = ({ f, cue }) => {
  void Previent;
  const lh = cue(16, 'Là-haut') + 3;
  const c = keys(f, [{ at: 0, c: cam([24.6, BUREAU_SOL + 1.7, FENETRE[2] + 5.2], [21.4, BUREAU_SOL + 1.5, FENETRE[2]], 46, -3) }, { at: lh + 20, c: cam([24.0, BUREAU_SOL + 1.65, FENETRE[2] + 4.4], [21.5, BUREAU_SOL + 1.5, FENETRE[2]], 44, -4), dur: 26 }], 0.003);
  const on = blinkOn(f, 0, 4);
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} lumiere={on} appui={[0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0][Math.floor(f / 3) % 14]} acts={[{ who: 'telegraphiste', at: TELEG, h: H, expr: on ? 'choc' : 'pense', seed: 10, gest: 'clavier', glow: on * 0.25 }]}>
        <Eclat at={[FENETRE[0] - 0.4, FENETRE[1] - 0.1, FENETRE[2] - 2.5]} s={2.2 * on} k={on} />
      </Hi>
      <Card k={pop(f, 3)} text="LÀ-HAUT" y={250} rot={3} />
      <Bam k={bam(f, cue(16, 'prévient'), 40)} text="TAC TAC TAC" x={540} y={620} rot={-6} />
    </AbsoluteFill>
  );
};
const Previent: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pr = cue(16, 'prévient');
  const k: V3 = [FENETRE[0] + 0.3, BUREAU_SOL + 0.79, FENETRE[2] + 1.0];
  const c = punch(cam([k[0] + 0.32, k[1] + 0.32, k[2] + 0.5], [k[0], k[1] + 0.04, k[2] - 0.02], 42, -5), f, pr, d, 0.006);
  const down = [0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0][Math.floor(f / 3) % 14];
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} appui={down} focus={k} cInf={14} />
      <Bam k={bam(f, pr, d)} text="TAC TAC TAC" x={540} y={620} rot={-6} />
    </AbsoluteFill>
  );
};
// Le réseau : un poste au centre, des fils vers les salles de la ville qui s'allument une à une
const Reseau: React.FC<{ f: number; n: number; t0: number; step?: number; rouge?: boolean; r?: number }> = ({ f, n, t0, step = 3, rouge = false, r = 2.2 }) => {
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (i % 2) * 0.2;
    const rr = r * (n > 12 ? (0.55 + (i % 3) * 0.25) : 1);
    return [Math.cos(a) * rr, 0, Math.sin(a) * rr * 0.8] as V3;
  }), [n, r]);
  const col = rouge ? '#E04A3A' : '#FFD84A';
  return (
    <group>
      <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[0.45, 1.2, 0.45]} /><meshStandardMaterial color="#A85A3E" /></mesh>
      {pts.map((p, i) => {
        const on = f >= t0 + i * step;
        const dx = p[0], dz = p[2];
        const L = Math.hypot(dx, dz);
        return (
          <group key={i}>
            <mesh position={[dx / 2, 0.9, dz / 2]} rotation={[0, -Math.atan2(dz, dx), Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, L, 4]} /><meshStandardMaterial color={on ? col : '#3a3a4a'} emissive={on ? col : '#000'} emissiveIntensity={on ? 1.2 : 0} /></mesh>
            <group position={p}>
              <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.42, 0.5, 0.36]} /><meshStandardMaterial color="#C8B8A0" /></mesh>
              <mesh position={[0, 0.58, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.34, 0.24, 4]} /><meshStandardMaterial color="#7A3A2A" /></mesh>
              <mesh position={[0, 0.27, 0.181]}><planeGeometry args={[0.16, 0.18]} /><meshStandardMaterial color={on ? col : '#2a2a3a'} emissive={on ? col : '#000'} emissiveIntensity={on ? 1.6 : 0} /></mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};
const Salles: React.FC<ShotProps> = ({ f, cue, d }) => {
  const sa = cue(16, 'salles');
  const c = keys(f, [{ at: 0, c: cam([0, 3.2, 4.4], [0, 0.4, 0], 40, 0) }, { at: d, c: cam([0.3, 3.0, 3.9], [0, 0.4, 0], 40, 3), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><Reseau f={f} n={9} t0={sa - 6} step={2} /></St>
      <Card k={pop(f, sa - 2)} text="TOUTES LES SALLES" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « En fait, la lumière, ça ne se coupe pas, et ça ne s'attrape pas. »
const RA: V3 = [-1.6, 1.4, 0];
const RB: V3 = [1.8, 1.9, -0.6];
const EnFait: React.FC<ShotProps> = ({ f, cue }) => {
  const co = cue(17, 'coupe');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.7, 3.3], [0.1, 1.55, -0.2], 42, -3) }, { at: co + 4, c: cam([0.2, 1.65, 2.8], [0.2, 1.6, -0.3], 40, -4), dur: 22 }], 0.003), f, [{ at: co + 3, amp: 2 }]);
  const mid = mix(RA, RB, 0.5);
  const close = f >= co ? Math.min(1, (f - co) / 5) : 0;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Miroir at={RA} rot={[0, 1.0, 0]} s={2.2} flash={1} />
        <Eclat at={RA} s={1.2} k={1} />
        <Rayon a={RA} b={RB} k={1} r0={0.05} r1={0.16} />
        <Eclat at={RB} s={0.8} k={1} />
        <Pince at={add(mid, [0, 0.35, 0.1])} rot={[0, 0, 0]} s={2.6} open={1 - close} />
      </St>
      <Card k={pop(f, 2)} text="EN FAIT…" y={250} rot={-3} />
      <Bam k={bam(f, co + 3, 26)} text="RATÉ !" x={540} y={1110} rot={-8} />
    </AbsoluteFill>
  );
};
const Attrape2: React.FC<ShotProps> = ({ f, cue, d }) => {
  const at = cue(17, "s'attrape");
  const P2: V3 = [0.1, 0, 0.6];
  const RA: V3 = [-1.0, 1.45, 0.2], RB: V3 = [1.3, 1.85, -0.4];
  const c = keys(f, [{ at: 0, c: cam([0, 1.65, 4.8], [0.1, 1.5, 0], 48, 3) }, { at: d, c: cam([0.05, 1.65, 4.4], [0.1, 1.5, 0], 48, 4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'pinkerton', at: P2, h: H, expr: f >= at ? 'choc' : 'colere', seed: 20, gest: f >= at ? 'tete' : 'bras', tilt: f >= at ? 8 : 0 }]}>
        <Miroir at={RA} rot={[0, 1.0, 0]} s={2.2} flash={1} />
        <Eclat at={RA} s={1.2} k={1} />
        <Rayon a={RA} b={RB} k={1} r0={0.05} r1={0.16} />
        <Eclat at={RB} s={0.8} k={1} />
      </St>
      <Card k={pop(f, at - 2)} text="IMPOSSIBLE" sub="à couper, à attraper" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « C'est comme l'éclair : on le voit avant d'entendre le tonnerre. »
const EclairShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ec = cue(18, "l'éclair"), to = cue(18, 'tonnerre');
  const c = kicks(punch(cam([0, 1.8, 5.2], [0, 2.2, 0], 44, -4), f, 0, d, 0.004), f, [{ at: to, amp: 4 }]);
  const on = (f >= ec && f < ec + 16 && Math.floor((f - ec) / 3) % 2 === 0) || (f >= to - 3 && f < to);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={on ? 2.2 : 0.7}>
        <Foudre at={[0, 2.0, -0.3]} s={1.0} k={on ? 1 : 0} />
        {[[-1.2, 3.6, -1], [0, 3.9, -1.2], [1.2, 3.6, -1], [-0.6, 3.4, -0.6], [0.7, 3.45, -0.6]].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.75, 16, 12]} /><meshStandardMaterial color="#5A5E78" roughness={1} /></mesh>
        ))}
      </St>
      <Card k={pop(f, 2)} text="1. ON VOIT" y={250} rot={-3} />
      <Bam k={bam(f, to, d)} text="2. BOUM !" x={540} y={1100} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Bonne nouvelle pour les salles : le gagnant en quelques secondes. »
const Bonne: React.FC<ShotProps> = ({ f, cue }) => {
  const ga = cue(19, 'gagnant');
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.75, 2.9], [0.2, 1.9, -3]), }, { at: ga + 4, c: cam([0.3, 1.8, 2.3], [0.0, 2.0, -3], 42, 3), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} gagnant={f >= ga ? 0 : -1} acts={[
        { who: 'bookmaker', at: GUICHET, h: H, expr: f >= ga ? 'joie' : 'pense', seed: 4, gest: f >= ga ? 'bras' : 'lit' },
        { who: 'parieur', at: PAR1, h: H, expr: f >= ga ? 'choc' : 'pense', seed: 1 },
      ]} />
      <Card k={pop(f, 2)} text="BONNE NOUVELLE" y={250} rot={-3} />
      <Card k={pop(f, ga + 2) * 0.9} text="QUELQUES SECONDES" y={1000} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Mauvaise nouvelle : en 1907, un gangster de Chicago rachète le système. »
const TENNES0: V3 = [-2.4, 0, 1.2];
const TENNES: V3 = [0.2, 0, -1.3];
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const ga = cue(20, 'gangster');
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.6, 2.8], [-0.2, 1.7, -1.5], 42, 0) }, { at: ga + 6, c: cam([0.7, 1.6, 2.2], [0.0, 1.75, -1.5], 40, -4), dur: 26 }], 0.003);
  const at = mix(TENNES0, TENNES, lin(f, 0, ga + 6));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} nuit acts={[
        { who: 'tennes', at, h: H, expr: 'malin', seed: 13, walk: f < ga + 6, tilt: -4 },
        { who: 'bookmaker', at: GUICHET, h: H, expr: f >= ga ? 'peur' : 'neutre', seed: 4 },
      ]} />
      <Card k={pop(f, 2)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Card k={pop(f, ga - 2) * 0.9} text="CHICAGO, 1907" y={1000} rot={-3} />
    </AbsoluteFill>
  );
};
const Rachete: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ra = cue(20, 'rachète');
  const c = kicks(punch(cam([0.45, 1.55, 0.9], [0.2, 1.5, -1.3], 42, 4), f, 0, d, 0.006), f, [{ at: ra + 2, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} nuit focus={TENNES} cInf={13} acts={[{ who: 'tennes', at: TENNES, h: H, expr: 'grin', seed: 13, gest: 'hanches', tilt: 6 }]} />
      <Card k={pop(f, 2)} text="MONT TENNES" sub="rachète le système" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Deux ans plus tard, il tient tous les paris de la ville. »
const Empire: React.FC<ShotProps> = ({ f, cue, d }) => {
  const to = cue(21, 'tous');
  const c = keys(f, [{ at: 0, c: cam([0, 3.0, 6.4], [0, 1.6, -0.5], 44, 0) }, { at: d, c: cam([0.4, 2.8, 5.6], [0, 1.7, -0.5], 42, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'tennes', at: [0, 0, -3.2], h: 4.2, expr: f >= to ? 'grin' : 'malin', seed: 13, gest: 'bras', tilt: -6 }]}>
        <Reseau f={f} n={24} t0={0} step={1} rouge r={3} />
      </St>
      <Card k={pop(f, to - 2)} text="TOUS LES PARIS" sub="de Chicago" y={1420} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Un empire du crime, et tout partait d'un éclat de soleil. »
const Crime: React.FC<ShotProps> = ({ f, cue }) => {
  const cr = cue(22, 'crime');
  const c = kicks(punch(cam([-0.1, 1.35, 1.7], [0.2, 1.2, -1.3], 46, -4), f, 0, 40, 0.006), f, [{ at: cr, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} nuit acts={[{ who: 'tennes', at: TENNES, h: H, expr: 'rire', seed: 13, laugh: true, gest: 'ventre' }]} />
      <Card k={pop(f, cr - 2)} text="UN EMPIRE DU CRIME" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Fin: React.FC<ShotProps> = ({ f, cue, d }) => {
  const so = cue(22, 'soleil');
  const c = punch(cam([SX + 0.3, 3.15, -5.3], [SX + 0.05, 3.0, -8.75], 40, 3), f, 0, d, 0.008);
  const flash = f >= so - 4 ? 1 : 0.6;
  return (
    <AbsoluteFill>
      <Hi c={c} f={f} acts={[spotter('clin', { tilt: -8 })]}>
        <MiroirTenu c={c} flash={flash} star={f >= so - 4 ? 2.2 : 1.0} />
      </Hi>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, salle1: Salle1, salle2: Salle2, telegraphe: Telegraphe, seconde: Seconde,
  brooklyn: Brooklyn, coupe: Coupe, ripostent: Ripostent, tribunes: Tribunes, parapluie: ParapluieShot, pigeons: Pigeons,
  fermier: Fermier, perche: Perche, cocher: Cocher, pied: Pied, detectives: Detectives, attrape: Attrape, change: Change,
  relache: Relache, paient: Paient, payne: Payne, simple: Simple, homme: Homme, arrivee: Arrivee, renvoie: Renvoie,
  lahaut: LaHaut, salles: Salles, enfait: EnFait, attrape2: Attrape2, eclair: EclairShot, bonne: Bonne,
  mauvaise: Mauvaise, rachete: Rachete, empire: Empire, crime: Crime, fin: Fin,
};
