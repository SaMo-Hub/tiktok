import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, lin, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Label, Pions } from '../hasard3/objets';
import { Studio } from '../loto3/Decors';
import { Livre } from '../truie3/objets';
import { LOOKS } from './cast';
import { Ambiance, BUREAU, BUREAU_Y, Cabinet, FOULE, LETTRE, MARCHAND, Marche, PASSANT, TABLE_Y } from './Decors';
import { Boite, Bouclier, Lance, Telephone } from './objets';

// Épisode 20 en 3D : « Une lance imparable contre un bouclier incassable » (le Han Feizi). Style v2 (comme tickets3).
// Lieux : le studio noir des objets (loto3), la rue de marché du royaume de Chu (Decors.tsx), le cabinet de Han Fei
// la nuit (Decors.tsx), la boutique de téléphones d'aujourd'hui (comptoir dans le studio).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ma: React.FC<SceneP & { stock?: boolean; ambiance?: Ambiance }> = ({ c, f, focus, cInf, acts = [], children, stock, ambiance = 'jour' }) => (
  <Scene3D cam={c} post={v2(ambiance === 'soir' ? 'dore' : 'jour', c, focus, cInf)} env={0.3}>
    <Marche frame={f} stock={stock} ambiance={ambiance} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ca: React.FC<SceneP & { n?: number }> = ({ c, f, focus, cInf, acts = [], children, n }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.15}>
    <Cabinet frame={f} n={n} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const VENDEUR: V3 = [0.35, 0, -0.75];
const CLIENT_B: V3 = [-0.6, 0, 0.15];
const COMPTOIR: V3 = [0.25, 0.92, -0.25];
const Bo: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.3}>
    <Studio>
      <mesh position={[COMPTOIR[0], 0.45, COMPTOIR[2]]} castShadow receiveShadow><boxGeometry args={[1.5, 0.9, 0.55]} /><meshStandardMaterial color="#f4f1ea" roughness={0.4} /></mesh>
      <mesh position={[COMPTOIR[0], 0.6, COMPTOIR[2] + 0.28]}><boxGeometry args={[1.5, 0.12, 0.01]} /><meshStandardMaterial color="#F07A2A" emissive="#F07A2A" emissiveIntensity={0.3} /></mesh>
      <spotLight position={[0.5, 4, 3]} angle={0.6} penumbra={0.6} intensity={25} distance={10} color="#fff0d8" />
    </Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// Lance posée par sa pointe et sa direction (vecteur vers la pointe)
const LanceVers: React.FC<{ tip: V3; dir: V3; L?: number; casse?: number; glow?: number; gris?: boolean; frame?: number }> = ({ tip, dir, L = 2.3, ...rest }) => {
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const base: V3 = [tip[0] - d.x * L, tip[1] - d.y * L, tip[2] - d.z * L];
  return <group position={base} quaternion={q}><Lance at={[0, 0, 0]} L={L} {...rest} /></group>;
};

// ---- le marchand et ce qu'il tient (bouclier à sa gauche, lance dans sa main droite)
type Tient = { bouclier?: number; lance?: number }; // 0 → 1 : l'objet monte dans sa main
const MAIN_B = { x: -100, y: -215 };
const MAIN_L = { x: 112, y: -235 };
const marchand = (expr: Act['expr'], extra: Partial<Act> = {}, t: Tient = {}): Act => ({
  who: 'marchand', at: MARCHAND, h: H, expr, seed: 3,
  hands: { l: (t.bouclier ?? 0) > 0.5 ? MAIN_B : { x: -60, y: -168 }, r: (t.lance ?? 0) > 0.5 ? MAIN_L : { x: 60, y: -168 } }, ...extra,
});
const Armes: React.FC<{ c: CamSpec; f: number; t: Tient; glowB?: number; glowL?: number }> = ({ c, f, t, glowB = 0, glowL = 0 }) => {
  const ry = faceCam(c, MARCHAND);
  const b = t.bouclier ?? 0;
  const l = t.lance ?? 0;
  return (
    <group>
      {b > 0 && <Bouclier at={add(onBoard(MARCHAND, c, -128, -200, 0.28), [0, (b - 1) * 0.7, 0])} rot={[0, ry, 0.06]} s={0.78} glow={glowB} />}
      {l > 0 && <Lance at={add(onBoard(MARCHAND, c, 118, -10, 0.2), [0, (l - 1) * 1.6, 0])} rot={[0, ry, -0.04]} L={2.5} frame={f} glow={glowL} />}
    </group>
  );
};

// ---- le studio : bouclier debout au centre, lance qui arrive d'en haut à droite
const SH: V3 = [0, 1.0, 0];
const CONTACT: V3 = [0.02, 1.12, 0.05];
const DIR: V3 = [-0.4, -0.75, -0.5];
const DN = (() => { const n = Math.hypot(...DIR); return DIR.map((v) => v / n) as V3; })();
const tipAt = (gap: number): V3 => add(CONTACT, DN, -gap); // gap > 0 : devant le bouclier ; < 0 : à travers
const Duel: React.FC<{ f: number; gap: number; hole?: number; casse?: number; glowB?: number; glowL?: number; grisB?: boolean; grisL?: boolean }> = ({ f, gap, hole = 0, casse = 0, glowB = 0, glowL = 0, grisB, grisL }) => (
  <group>
    <Bouclier at={SH} s={1.1} hole={hole} glow={glowB} gris={grisB} />
    <LanceVers tip={tipAt(gap)} dir={DIR} L={2.4} casse={casse} glow={glowL} gris={grisL} frame={f} />
    {/* deux projecteurs */}
    <spotLight position={[-2, 4, 3]} target-position={[0, 1, 0]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
    <spotLight position={[2.5, 3.5, 2]} angle={0.5} penumbra={0.6} intensity={18} distance={10} color="#d8e0ff" />
  </group>
);

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>LA LANCE</div>
    <div style={{ fontWeight: 1000, fontSize: 92, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>OU LE BOUCLIER ?</div>
  </div>
);

// ===== L0 — « Ce bouclier arrête tout, et cette lance perce tout. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const la = cue(0, 'cette');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.6, 1.9, 4.6], [0.3, 1.75, 0], 46, -3) }, { at: la + 4, c: cam([-0.3, 1.9, 4.0], [0.35, 1.8, 0.2], 44, -4), dur: 20 }], 0.003), f, [{ at: cue(0, 'perce'), amp: 2 }]);
  const gap = 0.9 - lin(f, 0, cue(0, 'perce') + 6) * 0.75;
  return (
    <AbsoluteFill>
      <St c={c} f={f}><Duel f={f} gap={gap} glowB={f < la ? 0.6 : 0} glowL={f >= la ? 0.6 : 0} /></St>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et cette dispute a donné un mot que plus d'un milliard de gens utilisent encore. »
const PromesseShot: React.FC<ShotProps> = ({ f, cue }) => {
  const mi = cue(1, 'milliard');
  const c = kick(keys(f, [{ at: 0, c: cam([0.3, 1.7, 3.4], [0.2, 1.4, 0], 44, 3) }, { at: mi, c: cam([0.4, 3.4, 7.8], [0, 1.4, -3], 46, 3), dur: 26 }], 0.003), f, mi, 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={0.15} />
        <Pions at={[0, 0, -6.5]} />
        {f >= mi && <Label at={[0, 1.8, -0.6]} text="1 MILLIARD" sub="de gens disent ce mot" s={1.1 * Math.min(1, pop(f, mi))} />}
      </St>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Chine, il y a plus de deux mille ans, sur un marché du royaume de Chu. »
const passants = (f: number): Act[] => [
  { who: 'foule1', at: walkTo([-1.6, 0, -9], [-1.2, 0, -3], f, 0, 200), h: H, expr: 'neutre', seed: 11, walk: true },
  { who: 'foule2', at: walkTo([1.4, 0, -4], [1.6, 0, -12], f, 0, 200), h: H, expr: 'joie', seed: 12, walk: true },
  { who: 'foule3', at: [-2.0, 0, -6.2], h: H, expr: 'joie', seed: 13, tilt: 8 },
  { who: 'foule4', at: walkTo([0.8, 0, -16], [0.6, 0, -8], f, 0, 200), h: H, expr: 'neutre', seed: 14, walk: true },
  { who: 'foule5', at: [2.2, 0, -8], h: H, expr: 'neutre', seed: 15, tilt: -6 },
];
const Chine: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([3.5, 9, 15], [0, 2.5, -8], 50) }, { at: cue(2, 'mille') + 10, c: cam([1.6, 3.6, 8], [0, 1.8, -4], 48, 3), dur: 44 }], 0.002);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('neutre'), ...passants(f)]} />
      <Card k={pop(f, 2)} text="CHINE" sub={f >= cue(2, 'deux') - 3 ? 'il y a + de 2 000 ans' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};
const MarcheShot: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.6, 4.4], [0, 1.3, -2.5], 46, -3) }, { at: cue(2, 'chu'), c: cam([0.6, 1.55, 3.4], [0, 1.3, -2.5], 44, -3), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('neutre', { look: { x: 20, y: 0 } }), { who: 'foule3', at: [-2.0, 0, -6.2], h: H, expr: 'joie', seed: 13 }, { who: 'foule2', at: walkTo([1.6, 0, -4.5], [1.8, 0, -9], f, 0, 120), h: H, expr: 'joie', seed: 12, walk: true }]} />
      <Card k={pop(f, 1)} text="ROYAUME DE CHU" sub="un marché" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Un marchand déballe un bouclier. »
const Deballe: React.FC<ShotProps> = ({ f, cue }) => {
  const b = cue(3, 'bouclier');
  const c = keys(f, [{ at: 0, c: cam([0.7, 1.5, 0.9], [0, 1.15, -2.55], 44, 3) }, { at: b, c: cam([0.5, 1.45, 0.4], [-0.1, 1.15, -2.55], 42, 4), dur: 18 }], 0.003);
  const t = ease(f, b - 8, b + 6);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand(t > 0.5 ? 'grin' : 'malin', { tilt: t > 0.5 ? 8 : -4, look: { x: -20, y: 0 } }, { bouclier: t })]}>
        <Armes c={c} f={f} t={{ bouclier: t }} />
      </Ma>
      <Card k={pop(f, 1)} text="UN MARCHAND" sub={f >= b - 3 ? 'et son bouclier' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Rien au monde ne peut le percer ! »
const Percer: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pe = cue(4, 'percer');
  const c = kick(punch(cam([-0.35, 1.45, -0.3], [0, 1.25, -2.55], 42, -4), f, 0, d, 0.006), f, pe, 2);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={head(MARCHAND)} cInf={12} acts={[marchand('joie', { tilt: -10, talk: true }, { bouclier: 1 })]}>
        <Armes c={c} f={f} t={{ bouclier: 1 }} glowB={0.4} />
      </Ma>
      <Card k={pop(f, 1)} text="RIEN NE LE PERCE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L5 — « La foule approche, donc il sort une lance. »
const FOULE_LOIN: V3[] = [[-2.4, 0, 3.0], [-1.0, 0, 3.6], [2.6, 0, 2.6], [-3.0, 0, 4.2], [3.0, 0, 4.0]];
const foule = (f: number, exprs: Act['expr'][] = [], arrive?: [number, number], extra: Partial<Act> = {}): Act[] =>
  FOULE.map((p, i) => ({
    who: `foule${i + 1}`, at: arrive ? walkTo(FOULE_LOIN[i], p, f, arrive[0] + i * 3, arrive[1] + i * 3) : p, h: H,
    expr: exprs[i] ?? 'neutre', seed: 11 + i, walk: arrive ? f < arrive[1] + i * 3 : false, look: { x: p[0] > 0 ? -20 : 20, y: -2 }, ...extra,
  }));
const Foule: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-2.6, 2.0, 5.2], [0.1, 1.1, -1.2], 48, -3) }, { at: d, c: cam([-2.2, 1.8, 4.4], [0.1, 1.1, -1.4], 46, -4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('joie', { tilt: 6 }, { bouclier: 1 }), ...foule(f, ['joie', 'reve', 'joie', 'neutre', 'reve'], [0, 40])]}>
        <Armes c={c} f={f} t={{ bouclier: 1 }} />
      </Ma>
      <Card k={pop(f, 1)} text="LA FOULE APPROCHE" y={300} rot={3} />
    </AbsoluteFill>
  );
};
const Sort: React.FC<ShotProps> = ({ f, cue }) => {
  const l = cue(5, 'lance');
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.35, 0.9], [0.2, 1.4, -2.55], 44, 4) }, { at: l, c: cam([0.8, 1.2, 0.5], [0.3, 1.7, -2.55], 44, 5), dur: 16 }], 0.004);
  const t = ease(f, l - 10, l + 4);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand(t > 0.5 ? 'grin' : 'malin', { tilt: t > 0.5 ? -8 : 4, look: { x: 20, y: -8 } }, { bouclier: 1, lance: t })]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: t }} />
      </Ma>
      <Card k={pop(f, 1)} text="ET UNE LANCE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Et ma lance, elle, perce absolument tout ! » (contre-plongée)
const Tout: React.FC<ShotProps> = ({ f, cue }) => {
  const to = cue(6, 'tout');
  const c = kick(keys(f, [{ at: 0, c: cam([0.25, 0.75, 0.3], [0.1, 1.75, -2.55], 48, -4) }, { at: to, c: cam([0.2, 0.7, 0.0], [0.15, 1.85, -2.55], 48, -5), dur: 14 }], 0.004), f, to, 3);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('joie', { tilt: 10, talk: true, look: { x: 0, y: -10 } }, { bouclier: 1, lance: 1 })]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} glowL={0.5} />
      </Ma>
      <Card k={pop(f, 1)} text="ELLE PERCE TOUT" y={300} rot={3} />
      <Bam k={bam(f, to, 24)} text="TCHAK !" x={700} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Deux produits parfaits, sur le même étal. »
const Parfaits: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.7, 3.6], [0, 1.3, -2.2], 46, 3) }, { at: cue(7, 'même'), c: cam([-0.2, 1.6, 2.6], [0, 1.35, -2.3], 44, 4), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('grin', { tilt: -6 }, { bouclier: 1, lance: 1 }), ...foule(f, ['reve', 'joie', 'reve', 'joie', 'reve'])]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} glowB={0.35} glowL={0.35} />
      </Ma>
      <Card k={pop(f, 1)} text="2 PRODUITS PARFAITS" sub={f >= cue(7, 'même') - 3 ? 'sur le même étal' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Mais dans la foule, un passant lève la main. »
const Passant: React.FC<ShotProps> = ({ f, cue }) => {
  const le = cue(8, 'lève');
  const c = keys(f, [{ at: 0, c: cam([-0.9, 1.6, 3.6], [0.6, 1.3, 0.2], 46, 3) }, { at: le, c: cam([-0.4, 1.55, 3.0], [0.9, 1.4, 0.3], 44, 4), dur: 16 }], 0.003);
  const up = f >= le;
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[
        { who: 'passant', at: PASSANT, h: H, expr: up ? 'malin' : 'pense', seed: 7, gest: up ? 'doigt' : 'menton', tilt: up ? 8 : -6, look: { x: -25, y: -4 } },
        ...foule(f, ['reve', 'joie', 'reve', 'joie', 'reve']).filter((a) => a.who !== 'foule5'),
      ]} />
      <Card k={pop(f, 1)} text="MAIS…" sub={f >= cue(8, 'passant') - 3 ? 'un passant lève la main' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Et si on frappe ton bouclier avec ta lance ? »
const Question: React.FC<ShotProps> = ({ f, cue, d }) => {
  const c = punch(cam([0.25, 1.5, 2.4], [1.05, 1.36, 0.35], 42, -4), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={head(PASSANT)} cInf={13} acts={[{ who: 'passant', at: PASSANT, h: H, expr: f < cue(9, 'avec') ? 'malin' : 'clin', seed: 7, gest: 'doigt', tilt: 10, talk: true, look: { x: -30, y: -4 } }]} />
      <Card k={pop(f, 1)} text="ET SI…" sub={f >= cue(9, 'avec') - 3 ? 'ta lance contre ton bouclier ?' : 'on frappe ton bouclier'} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Silence. »
const Silence: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.15, 1.5, 0.5], [0, 1.3, -2.55], 40, 0), f, 0, d, 0.01);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('choc', { flush: 0.6, look: { x: 25, y: 0 } }, { bouclier: 1, lance: 1 })]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} />
      </Ma>
      <Card k={pop(f, 1)} text="…" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Si la lance passe, le bouclier a menti. » (studio)
const LABEL_B: V3 = [0, 2.05, 0.3];
const LABEL_L: V3 = [0.45, 2.35, 0.6];
const STC = cam([-0.1, 1.55, 3.9], [0.15, 1.4, 0], 46, 3);
const Passe: React.FC<ShotProps> = ({ f, cue }) => {
  const pa = cue(11, 'passe');
  const me = cue(11, 'menti');
  const c = kicks(keys(f, [{ at: 0, c: STC }, { at: me, c: cam([-0.05, 1.6, 3.4], [0.1, 1.5, 0], 44, 4), dur: 16 }], 0.003), f, [{ at: pa + 4, amp: 3 }]);
  const gap = 0.6 - ease(f, pa - 6, pa + 4) * 1.0;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={gap} hole={gap < 0 ? 1 : 0} grisB={f >= me} />
        {f >= me && <Label at={LABEL_B} text="MENTEUR" color="#FF5A3A" sub="le bouclier" s={0.7 * Math.min(1, pop(f, me))} />}
      </St>
      <Card k={pop(f, 1)} text="SI LA LANCE PASSE" y={300} rot={-3} />
      <Bam k={bam(f, pa + 4, 18)} text="CRAC !" x={300} y={900} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Si elle casse, c'est la lance qui a menti. »
const Casse: React.FC<ShotProps> = ({ f, cue }) => {
  const ca = cue(12, 'casse');
  const me = cue(12, 'menti');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.4, 1.6, 3.8], [0.2, 1.5, 0], 46, -3) }, { at: me, c: cam([0.5, 1.75, 3.3], [0.3, 1.7, 0.2], 44, -4), dur: 16 }], 0.003), f, [{ at: ca + 2, amp: 3 }]);
  const gap = 0.6 - ease(f, ca - 6, ca + 2) * 0.6;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={gap} casse={ease(f, ca + 2, ca + 14)} grisL={f >= me} />
        {f >= me && <Label at={LABEL_L} text="MENTEUSE" color="#FF5A3A" sub="la lance" s={0.7 * Math.min(1, pop(f, me))} />}
      </St>
      <Card k={pop(f, 1)} text="SI ELLE CASSE" y={300} rot={3} />
      <Bam k={bam(f, ca + 2, 18)} text="CLAC !" x={720} y={900} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Le marchand ne trouve rien à répondre. »
const Rien: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.6, 2.2], [0, 1.25, -2.4], 44, 4) }, { at: d, c: cam([0.9, 1.55, 1.4], [0, 1.25, -2.5], 42, 5), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('gene', { flush: 1, tilt: -12, look: { x: 0, y: 8 } }, { bouclier: 1, lance: 1 }), ...foule(f, ['malin', 'grin', 'malin', 'grin', 'malin'])]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} />
      </Ma>
      <Card k={pop(f, 1)} text="AUCUNE RÉPONSE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Bonne nouvelle : l'un des deux était peut-être parfait. »
const Bonne: React.FC<ShotProps> = ({ f, cue }) => {
  const pa = cue(14, 'parfait');
  const c = keys(f, [{ at: 0, c: cam([0.5, 1.5, 3.6], [0.1, 1.45, 0], 46, -3) }, { at: pa, c: cam([0.3, 1.5, 3.1], [0.05, 1.45, 0], 44, -3), dur: 18 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={0.25} glowB={ease(f, pa - 8, pa + 4)} />
        {f >= pa && <Label at={LABEL_B} text="PARFAIT ?" color="#FFD84A" s={0.6 * Math.min(1, pop(f, pa))} />}
      </St>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={300} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L15 — « Mauvaise nouvelle : l'autre, forcément pas. »
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const pa = cue(15, 'pas');
  const c = kick(cam([0.6, 1.8, 3.4], [0.35, 1.7, 0.3], 44, 5), f, pa, 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={0.25} glowB={0.8} grisL={f >= pa - 2} />
        {f >= pa && <Label at={LABEL_L} text="PAS PARFAITE" color="#FF5A3A" s={0.6 * Math.min(1, pop(f, pa))} />}
      </St>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « En fait, ce marchand n'a sans doute jamais existé. » (l'étal vide)
const EnFait: React.FC<ShotProps> = ({ f, cue, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.6, 2.4], [0, 1.3, -2.4], 46, 0) }, { at: d, c: cam([0.2, 1.55, 1.2], [0, 1.3, -2.5], 44, 3), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} />
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= cue(16, 'jamais') - 3 ? "il n'a sans doute jamais existé" : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « C'est le philosophe Han Fei qui le raconte, pour se moquer de ses rivaux. »
const HanFei: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.7, 2.4], [0, 1.15, -1.6], 46, 3) }, { at: cue(17, 'raconte'), c: cam([0.9, 1.6, 1.6], [0, 1.15, -1.6], 44, 4), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} n={0.35 + lin(f, 0, 90) * 0.3} acts={[{ who: 'hanfei', at: LETTRE, h: H, expr: 'pense', seed: 21, gest: 'ecrit', tilt: -8, look: { x: 0, y: 10 } }]} />
      <Card k={pop(f, 1)} text="LE PHILOSOPHE HAN FEI" sub="IIIᵉ siècle av. J.-C." y={300} rot={-3} />
    </AbsoluteFill>
  );
};
const Moquer: React.FC<ShotProps> = ({ f, cue, d }) => {
  const c = punch(cam([-0.45, 1.5, 0.1], [0, 1.35, -1.85], 42, -4), f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} n={0.7} focus={head(LETTRE)} cInf={13} acts={[{ who: 'hanfei', at: LETTRE, h: H, expr: f < cue(17, 'rivaux') ? 'malin' : 'rire', laugh: f >= cue(17, 'rivaux'), seed: 21, tilt: 10, gest: 'doigt', look: { x: -20, y: 0 } }]} />
      <Card k={pop(f, 1)} text="POUR SE MOQUER" sub="de ses rivaux" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Ils disaient qu'un ancien empereur était parfait… mais félicitaient un autre sage d'avoir réparé ses erreurs. »
const YAO: V3 = [-0.45, 0, 0];
const SHUN: V3 = [0.55, 0, 0.2];
const Yao: React.FC<ShotProps> = ({ f, cue }) => {
  const pa = cue(18, 'parfait');
  const c = keys(f, [{ at: 0, c: cam([-0.3, 1.6, 3.6], [-0.35, 1.45, 0], 46, -3) }, { at: pa, c: cam([-0.35, 1.55, 3.0], [-0.4, 1.5, 0], 44, -4), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'yao', at: YAO, h: H, expr: 'joie', seed: 31, gest: 'hanches', tilt: 6, glow: f >= pa ? 0.15 : 0 }]}>
        {f >= pa && <Label at={[-0.4, 2.25, 0.2]} text="PARFAIT" color="#FFD84A" s={0.6 * Math.min(1, pop(f, pa))} />}
      </St>
    </AbsoluteFill>
  );
};
const Shun: React.FC<ShotProps> = ({ f, cue }) => {
  const er = cue(18, 'erreurs');
  const c = kick(keys(f, [{ at: 0, c: cam([0.1, 1.7, 4.4], [0.05, 1.45, 0], 46, 3) }, { at: er, c: cam([0.05, 1.75, 4.0], [0.05, 1.5, 0], 46, 4), dur: 18 }], 0.003), f, er, 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'yao', at: YAO, h: H, expr: f >= er ? 'choc' : 'joie', seed: 31, tilt: f >= er ? -10 : 4, look: { x: 25, y: 0 } },
        { who: 'shun', at: walkTo([1.6, 0, 0.2], SHUN, f, 0, 24), h: H, expr: f >= er ? 'grin' : 'joie', seed: 32, walk: f < 24, gest: f >= 24 ? 'hanches' : undefined, tilt: -6 },
      ]}>
        <Label at={[-0.4, 2.25, 0.2]} text="PARFAIT" color="#FFD84A" s={0.5} />
        {f >= er && <Label at={[0.5, 2.6, 0.4]} text="ERREURS" color="#FF5A3A" sub="réparées par Shun" s={0.55 * Math.min(1, pop(f, er))} />}
      </St>
    </AbsoluteFill>
  );
};

// ===== L19 — « C'est comme vendre un téléphone incassable… avec sa coque de protection. » (aujourd'hui)
const SHOP = cam([-0.2, 1.55, 4.1], [-0.1, 1.25, -0.3], 44, 3);
const vendeurActs = (f: number, expr: Act['expr'], client: Act['expr']): Act[] => [
  { who: 'vendeur', at: VENDEUR, h: H, expr, seed: 41, hands: { r: { x: 70, y: -290 }, l: { x: -60, y: -168 } }, tilt: 6, talk: true },
  { who: 'client', at: CLIENT_B, h: H, expr: client, seed: 42, tilt: client === 'blase' ? -12 : 4, look: { x: 20, y: 0 } },
];
const Phone: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: SHOP }, { at: cue(19, 'incassable'), c: cam([-0.1, 1.55, 3.6], [-0.05, 1.3, -0.3], 42, 4), dur: 18 }], 0.003);
  return (
    <AbsoluteFill>
      <Bo c={c} f={f} acts={vendeurActs(f, 'grin', 'joie')}>
        <Telephone at={onBoard(VENDEUR, c, 72, -310, 0.3)} rot={[0, faceCam(c, VENDEUR), 0.15]} s={2.4} />
        <Boite at={[-0.05, COMPTOIR[1] + 0.01, COMPTOIR[2]]} ry={0.2} texte="INCASSABLE" c="#2A3A8A" />
      </Bo>
      <Card k={pop(f, 1)} text="TÉLÉPHONE INCASSABLE" y={300} rot={3} />
    </AbsoluteFill>
  );
};
const Coque: React.FC<ShotProps> = ({ f, cue }) => {
  const co = cue(19, 'coque');
  const c = kick(cam([0.45, 1.5, 1.4], [0.4, 1.35, -0.75], 40, -4), f, co, 2);
  return (
    <AbsoluteFill>
      <Bo c={c} f={f} focus={head(VENDEUR)} cInf={12} acts={vendeurActs(f, 'grin', 'blase')}>
        <Telephone at={onBoard(VENDEUR, c, 72, -310, 0.3)} rot={[0, faceCam(c, VENDEUR), 0.15]} s={2.4} coque={ease(f, co - 8, co + 4)} />
        <Boite at={[-0.05, COMPTOIR[1] + 0.01, COMPTOIR[2]]} ry={0.2} texte="INCASSABLE" c="#2A3A8A" />
      </Bo>
      <Card k={pop(f, 1)} text="+ SA COQUE" sub={f >= co - 3 ? 'de protection' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « L'histoire a tellement plu que la Chine en a fait un mot. »
const Mot: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-1.0, 1.7, 3.8], [0, 1.25, -1.5], 46, -3) }, { at: cue(20, 'mot'), c: cam([-0.7, 1.75, 3.1], [0, 1.3, -1.5], 44, -4), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[marchand('gene', { flush: 0.8, tilt: 10 }, { bouclier: 1, lance: 1 }), ...foule(f, ['rire', 'rire', 'rire', 'rire', 'rire'], undefined, { laugh: true }), { who: 'passant', at: PASSANT, h: H, expr: 'rire', laugh: true, seed: 7 }]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} />
      </Ma>
      <Card k={pop(f, 1)} text="TOUT LE MONDE EN RIT" sub={f >= cue(20, 'mot') - 3 ? 'et ça devient un mot' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L21-22 — « Lance se dit máo. Bouclier se dit dùn. Collés ensemble, máodùn veut dire : contradiction. »
const LANCE_X = -0.5;
const BOUC_X = 0.45;
const Pair: React.FC<{ f: number; m: number; glowL?: number; glowB?: number }> = ({ f, m, glowL = 0, glowB = 0 }) => (
  <group>
    <Lance at={[LANCE_X + m * 0.2, 0.02, 0]} L={2.4} frame={f} glow={glowL} />
    <Bouclier at={[BOUC_X - m * 0.2, 0.8, 0]} rot={[0, -0.15, 0]} s={1.15} glow={glowB} />
    <spotLight position={[0, 4, 3]} angle={0.6} penumbra={0.6} intensity={25} distance={10} color="#fff0d8" />
  </group>
);
const MOTC = cam([0, 1.55, 4.6], [0, 1.45, 0], 46, 0);
const Mao: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.7, 3.9], [-0.35, 1.7, 0], 44, -3) }, { at: cue(21, 'dit'), c: cam([-0.35, 1.8, 3.5], [-0.35, 1.85, 0], 44, -4), dur: 14 }], 0.003);
  const k = Math.min(1, pop(f, cue(21, 'dit')));
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pair f={f} m={0} glowL={0.6} />
        <Label at={[LANCE_X, 2.75, 0.2]} text="矛" color="#FFD84A" sub="MÁO = LANCE" s={0.62 * k} />
      </St>
    </AbsoluteFill>
  );
};
const Dun: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.15, 1.75, 4.9], [0.05, 1.8, 0], 46, 3) }, { at: cue(21, 'dùn'), c: cam([0.05, 1.8, 4.5], [0, 1.85, 0], 46, 3), dur: 14 }], 0.003);
  const k = Math.min(1, pop(f, cue(21, 'dit')));
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pair f={f} m={0} glowB={0.6} />
        <Label at={[LANCE_X, 2.75, 0.2]} text="矛" color="#FFD84A" sub="MÁO = LANCE" s={0.62} />
        <Label at={[BOUC_X, 2.2, 0.3]} text="盾" color="#FFD84A" sub="DÙN = BOUCLIER" s={0.62 * k} />
      </St>
    </AbsoluteFill>
  );
};
const MaoDun: React.FC<ShotProps> = ({ f, cue }) => {
  const co = cue(22, 'contradiction');
  const m = ease(f, 0, 24);
  const c = kick(keys(f, [{ at: 0, c: MOTC }, { at: co, c: cam([0, 1.85, 4.0], [0, 1.85, 0], 46, -3), dur: 16 }], 0.003), f, co, 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pair f={f} m={m} glowL={f >= co ? 0.5 : 0} glowB={f >= co ? 0.5 : 0} />
        {m < 1 && <Label at={[LANCE_X + m * 0.45, 2.75 - m * 0.2, 0.2]} text="矛" color="#FFD84A" s={0.62 * (1 - m * 0.3)} />}
        {m < 1 && <Label at={[BOUC_X - m * 0.45, 2.2 + m * 0.35, 0.3]} text="盾" color="#FFD84A" s={0.62 * (1 - m * 0.3)} />}
        {m >= 1 && <Label at={[0, 2.6, 0.35]} text="矛盾" color="#FFD84A" sub={f >= co ? '= CONTRADICTION' : 'MÁODÙN'} s={0.8 * Math.min(1, pop(f, 24) + 0.6)} />}
      </St>
      <Bam k={bam(f, co, 22)} text="!" x={880} y={620} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Le japonais et le coréen l'ont adopté aussi. »
const Langues: React.FC<ShotProps> = ({ f, cue }) => {
  const co = cue(23, 'coréen');
  const c = keys(f, [{ at: 0, c: cam([0.2, 2.0, 4.8], [0, 1.9, 0], 46, 4) }, { at: co, c: cam([-0.1, 2.0, 4.4], [0, 1.95, 0], 46, 4), dur: 16 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group position={[0, -0.45, 0]}><Pair f={f} m={1} /></group>
        <Label at={[0, 2.95, 0.35]} text="矛盾" color="#FFD84A" sub="JAPONAIS : MUJUN" s={0.68 * Math.min(1, pop(f, 2))} />
        {f >= co && <Label at={[0, 2.25, 0.5]} text="모순" color="#7AD8FF" sub="CORÉEN : MOSUN" s={0.68 * Math.min(1, pop(f, co))} />}
      </St>
    </AbsoluteFill>
  );
};

// ===== L24-25 — « Même Mao Zedong a écrit un essai intitulé « De la contradiction ». Mot à mot : « De la lance et du bouclier ». »
const LIVRE: V3 = [0, 1.25, 0];
const Essai: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 1.5, 3.2], [0, 1.3, 0], 44, 4) }, { at: cue(24, 'essai'), c: cam([0.4, 1.4, 2.4], [0, 1.3, 0], 42, 5), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Livre at={add(LIVRE, [0, Math.sin(f / 18) * 0.02, 0])} rot={[0, -0.25 + f * 0.002, 0.04]} s={3.2} titre="矛盾论" annee="1937" />
        <spotLight position={[1, 3, 3]} angle={0.5} penumbra={0.6} intensity={22} distance={8} color="#fff0d8" />
      </St>
      <Card k={pop(f, 1)} text="MAO ZEDONG, 1937" sub={f >= cue(24, 'intitulé') - 3 ? '« De la contradiction »' : 'a écrit un essai'} y={300} rot={3} />
    </AbsoluteFill>
  );
};
const MotAMot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = kick(punch(cam([0.1, 1.42, 1.6], [0, 1.4, 0], 40, -3), f, 0, d, 0.006), f, cue(25, 'lance'), 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={LIVRE} cInf={12}>
        <Livre at={LIVRE} rot={[0, -0.05, 0.03]} s={3.2} titre="矛盾论" annee="1937" />
        <spotLight position={[1, 3, 3]} angle={0.5} penumbra={0.6} intensity={22} distance={8} color="#fff0d8" />
      </St>
      <Card k={pop(f, 1)} text="MOT À MOT" sub="« de la lance et du bouclier »" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L26 — « Pour Han Fei, la lance qui perce tout et le bouclier que rien ne perce ne peuvent pas exister dans le même monde. »
const Monde: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.5, 0.6], [0, 1.4, -2.55], 42, 0) }, { at: d, c: cam([0.8, 2.6, 5.5], [0, 1.4, -2.5], 46, -3), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} ambiance="soir" acts={[marchand('pense', { tilt: -10, look: { x: 0, y: 6 } }, { bouclier: 1, lance: 1 })]}>
        <Armes c={c} f={f} t={{ bouclier: 1, lance: 1 }} />
      </Ma>
      <Card k={pop(f, 1)} text="IMPOSSIBLES" sub="dans le même monde" y={300} rot={3} />
    </AbsoluteFill>
  );
};
const Face: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.7, 1.45, 3.6], [0.2, 1.45, 0], 46, -3) }, { at: d, c: cam([-0.3, 1.55, 3.4], [0.25, 1.5, 0], 45, -4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><Duel f={f} gap={0.5 - lin(f, 0, d) * 0.3} /></St>
    </AbsoluteFill>
  );
};

// ===== L27 — « Seulement dans le même mot. »
const Fin: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mo = cue(27, 'mot');
  const c = punch(cam([-0.3, 1.65, 3.6], [0.2, 1.7, 0], 46, -4), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Duel f={f} gap={0.2} glowB={0.5} glowL={0.5} />
        <Label at={[0.1, 2.45, 0.6]} text="矛盾" color="#FFD84A" sub={f >= mo - 4 ? 'LE MÊME MOT' : undefined} s={0.75 * Math.min(1, pop(f, 2))} />
      </St>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, chine: Chine, marche: MarcheShot, deballe: Deballe, percer: Percer,
  foule: Foule, sort: Sort, tout: Tout, parfaits: Parfaits, passant: Passant, question: Question, silence: Silence,
  passe: Passe, casse: Casse, rien: Rien, bonne: Bonne, mauvaise: Mauvaise, enfait: EnFait, hanfei: HanFei, moquer: Moquer,
  yao: Yao, shun: Shun, phone: Phone, coque: Coque, mot: Mot, mao: Mao, dun: Dun, maodun: MaoDun, langues: Langues,
  essai: Essai, motamot: MotAMot, monde: Monde, face: Face, fin: Fin,
};
// réservés (non utilisés) : BUREAU, BUREAU_Y, TABLE_Y
void BUREAU; void BUREAU_Y; void TABLE_Y;
