import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { textTex } from '../../three/Instanced';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { Amb, CANON_AT, CAISSE_VIDE, Entrepont, FOUR_AT, FORT_CANONS, Fond, Fort, Labo, Mer, PLATEAU, Pont, PontProps, RATELIER, SURFACE, TONNEAU_A, TONNEAU_B } from './Decors';
import { Boulet, BouletEnchaine, BouletRame, Boulons, Coffre, Corde, Drapeau, Ferraille, Fumee, Gerbe, Grappe, Navire, NavireProps, Raisin, TROU_Y, TROU_Z, bouche } from './objets';

// Épisode 11 en 3D : les niveaux de boulets de canon des pirates.
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Séquences et lumières : pont en plein jour (Caraïbes), entrepont aux lanternes, fond de la mer bleu,
// laboratoire blanc, fort au crépuscule, final au soleil couchant ; le dernier plan reprend le premier.

const JOUR: PostSettings = { bloom: 0.35, bloomThreshold: 0.9, saturation: 0.22, contrast: 0.12, vignette: 0.6 };
const SOIR: PostSettings = { bloom: 0.55, bloomThreshold: 0.85, saturation: 0.25, contrast: 0.14, vignette: 0.85 };
const LANT: PostSettings = { bloom: 0.7, bloomThreshold: 0.82, saturation: 0.2, contrast: 0.18, vignette: 1.0 };
const EAU: PostSettings = { bloom: 0.5, bloomThreshold: 0.85, saturation: 0.12, contrast: 0.1, vignette: 0.9 };
const LAB: PostSettings = { bloom: 0.3, bloomThreshold: 0.92, saturation: 0.12, contrast: 0.1, vignette: 0.6 };
const CREP: PostSettings = { bloom: 0.75, bloomThreshold: 0.8, saturation: 0.25, contrast: 0.16, vignette: 0.95 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode; range?: number };
const postOf = (base: PostSettings, c: CamSpec, focus: V3 | undefined, range: number, post?: PostSettings): PostSettings =>
  ({ ...base, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post });

// pont du navire (pirate ou marchand)
const P: React.FC<SceneP & { k?: Omit<PontProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children, range = 2.5 }) => (
  <Scene3D cam={c} post={postOf(k.amb === 'soir' ? SOIR : k.amb === 'crepuscule' ? CREP : JOUR, c, focus, range, post)} env={0.35}>
    <Pont frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
// pleine mer (mer à y = 0)
const M: React.FC<SceneP & { amb?: Amb }> = ({ c, f, focus, post, amb = 'jour', children, range = 30 }) => (
  <Scene3D cam={c} post={postOf(amb === 'jour' ? JOUR : amb === 'soir' ? SOIR : CREP, c, focus, range, post)} env={0.3}>
    <Mer frame={f} y={0} amb={amb} shadowSize={30} />
    {children}
  </Scene3D>
);
const E: React.FC<SceneP & { vide?: boolean }> = ({ c, f, focus, post, acts = [], children, range = 1.5, vide }) => (
  <Scene3D cam={c} post={postOf(LANT, c, focus, range, post)} env={0.15}>
    <Entrepont frame={f} vide={vide} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Fo: React.FC<SceneP & { epave?: boolean; coque?: boolean }> = ({ c, f, focus, post, children, range = 4, epave, coque }) => (
  <Scene3D cam={c} post={postOf(EAU, c, focus, range, post)} env={0.2}>
    <Fond frame={f} epave={epave} coque={coque} />
    {children}
  </Scene3D>
);
const Lb: React.FC<SceneP> = ({ c, f, focus, post, acts = [], children, range = 1.5 }) => (
  <Scene3D cam={c} post={postOf(LAB, c, focus, range, post)} env={0.4}>
    <Labo frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ft: React.FC<SceneP & { flashes?: number[] }> = ({ c, f, focus, post, acts = [], children, range = 3, flashes }) => (
  <Scene3D cam={c} post={postOf(CREP, c, focus, range, post)} env={0.2}>
    <Fort frame={f} flashes={flashes} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const head = (at: V3, h = 1.6): V3 => [at[0], at[1] + h * 0.82, at[2]];
const faceTo = (at: V3, c: CamSpec) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
// objet tenu à deux mains (geste « lit ») : position monde entre les mains
const inHands = (at: V3, face: number, h = 1.6, y = -215, fwd = 0.12): V3 => handWorld(at, h, face, { x: 0, y }, fwd);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const flashAt = (f: number, at: number) => (f < at || f > at + 8 ? 0 : 1 - (f - at) / 8);
const Sueur: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => k <= 0 ? null : (
  <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})` }} width={60} height={90} viewBox="0 0 60 90">
    <path d="M 30 4 Q 54 50 30 84 Q 6 50 30 4 Z" fill="#9ad8ff" stroke={C.ink} strokeWidth={5} />
  </svg>
);

// Carton de niveau (format « niveaux ») : NIVEAU N en grand, le nom du boulet sur une plaque
const Niveau: React.FC<{ k: number; n: string; nom: string; y?: number }> = ({ k, n, nom, y = 170 }) => k <= 0 ? null : (
  <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 130, color: '#F5D33A', WebkitTextStroke: `16px ${C.ink}`, paintOrder: 'stroke fill', letterSpacing: 4, textShadow: '0 10px 0 rgba(0,0,0,0.4)', whiteSpace: 'nowrap' }}>{n}</div>
    <div style={{ display: 'inline-block', marginTop: 4, background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '8px 30px 6px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontWeight: 1000, fontSize: 56, color: '#B0322A', whiteSpace: 'nowrap' }}>{nom}</div>
  </div>
);

// ---- le navire marchand vu depuis le pont pirate (au loin, de flanc)
const MARCHAND_LOIN: Omit<NavireProps, 'frame'> = { at: [50, -3, -47], ry: -Math.PI / 4, kind: 'marchand', flag: 'marchand' };

// ===== L0 — « Le canonnier glisse un boulet dans son canon… »
const CN: V3 = [2.3, 0, 0.62];
const RECUL = 0.7;
const MUZ = bouche(CANON_AT, 0, 1.9, RECUL);
const OUV_A = cam([0.25, 1.55, 2.5], [2.3, 0.95, 0.4], 42);
const OUV_B = cam([0.4, 1.48, 2.25], [2.25, 0.95, 0.45], 42);
const chargement = (f: number, d: number) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 30));
  const face = faceTo(CN, OUV_A);
  const t = lin(f, 18, 40);
  const ball = lerp3(inHands(CN, face), [MUZ[0] + 0.05, MUZ[1], MUZ[2]], t);
  return (
    <P c={c} f={f} focus={head(CN)} k={{ recul: RECUL }} acts={[
      { who: 'canonnier', at: CN, expr: f < 20 ? 'malin' : 'grin', gest: f < 18 ? 'lit' : 'montreD', face, tilt: f < 20 ? -8 : 10, lean: t * 10, seed: 1 },
    ]}>
      {t < 0.97 && <Boulet at={ball} />}
      <Navire frame={f} {...MARCHAND_LOIN} />
    </P>
  );
};
const Ouverture: React.FC<ShotProps> = ({ f, d }) => chargement(f, d);
const Boucle: React.FC<ShotProps> = ({ f, d }) => chargement(f, d);

const CAPT: V3 = [0.4, 0, 4.3];
const Capitaine: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(cam([0.8, 1.42, 2.6], [0.4, 1.3, 4.3], 40), cam([0.7, 1.4, 2.85], [0.4, 1.32, 4.3], 40), ease(f, 0, d)), f, 6, 0.04);
  return (
    <P c={c} f={f} focus={head(CAPT)} range={1.2} acts={[{ who: 'capitaine', at: CAPT, expr: 'colere', flush: 0.7, talk: true, gest: 'doigt', tilt: -12, seed: 3 }]} />
  );
};
const Surtout: React.FC<ShotProps> = ({ f, d }) => {
  const c0 = cam([1.25, 1.45, 2.15], [2.3, 1.3, 0.62], 40);
  const c = move(c0, cam([1.4, 1.42, 1.95], [2.3, 1.3, 0.62], 40), ease(f, 0, d));
  const face = faceTo(CN, c0);
  return (
    <AbsoluteFill>
      <P c={c} f={f} focus={head(CN)} range={1.0} k={{ recul: RECUL }} acts={[{ who: 'canonnier', at: CN, expr: 'choc', gest: 'lit', face, tilt: 6, seed: 1, feet: undefined }]}>
        <Boulet at={inHands(CN, face)} />
      </P>
      <Bam k={pop(f, 4)} text="?!" x={760} y={470} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Parce qu'un pirate ne veut pas couler le navire d'en face… »
const NavirePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-30, 3.2, 42], [2, 8, 0], 38), cam([-25, 4.2, 36], [2, 8.5, 0], 38), ease(f, 0, d + 10));
  return (
    <M c={c} f={f}>
      <Navire frame={f} at={[2 + f * 0.04, 0, 0]} ry={0.2} kind="marchand" flag="marchand" />
      <Navire frame={f} at={[-30, 0, 30]} ry={0.55} kind="pirate" flag="pirate" />
    </M>
  );
};
// vue dans la longue-vue : le pont du marchand, sa cargaison
const Lunette: React.FC<ShotProps> = ({ f, d }) => {
  const sway = Math.sin(f / 9) * 0.06;
  const c = move(cam([-2.2 + sway, 2.7, 8.5], [1.0, 0.55, -0.5], 20), cam([-2.0 + sway, 2.6, 7.8], [1.0, 0.55, -0.55], 17), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <P c={c} f={f} focus={[1.0, 0.5, -0.5]} range={4} k={{ marchand: true, flag: null }} acts={[
        { who: 'marin1', at: [0.1, 0, -1.6], expr: 'neutre', gest: 'lit', seed: 4 },
        { who: 'marchand', at: [1.9, 0, 0.3], expr: 'blase', gest: 'hanches', seed: 5, tilt: 8 },
      ]}>
        <Coffre at={[1.0, 0, -0.5]} ry={-0.3} open={0.75} s={1.3} />
      </P>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 400px, #3a2a14 404px, #3a2a14 420px, #000 424px)' }} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Alors le canonnier a toute une gamme de boulets. Niveau 1… »
const Gamme: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [-1.55, 0, -0.1];
  const c = move(cam([0.6, 1.25, 1.9], [-2.1, 0.85, -1.0], 44), cam([0.3, 1.2, 1.4], [-2.1, 0.85, -1.0], 44), ease(f, 0, d));
  return <E c={c} f={f} focus={head(at)} range={2.5} acts={[{ who: 'canonnier', at, expr: f < 25 ? 'malin' : 'grin', gest: 'montreG', tilt: -10, seed: 1 }]} />;
};
const N1: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.7, 0.6, -0.25], [1.4, 0.18, -1.3], 40), cam([0.85, 0.48, -0.5], [1.4, 0.18, -1.3], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <P c={c} f={f} focus={[1.35, 0.2, -1.25]} range={0.5} />
      <Niveau k={pop(f, 4)} n="NIVEAU 1" nom="LE BOULET PLEIN" />
    </AbsoluteFill>
  );
};

// ===== L3 — « Une grosse boule de fer, qui donne même son nom au canon… »
const Fer: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [0.95, 0, -0.55];
  const c0 = cam([-0.5, 1.15, 1.6], [0.95, 0.95, -0.55], 40);
  const c = move(c0, cam([-0.3, 1.2, 1.3], [0.95, 0.95, -0.55], 40), ease(f, 0, d));
  const face = faceTo(at, c0);
  const lift = Math.min(1, f / 20);
  return (
    <P c={c} f={f} focus={head(at)} range={1.5} acts={[{ who: 'canonnier', at, expr: f < 30 ? 'grimace' : 'malin', gest: 'lit', face, lean: 5 - lift * 5, tilt: f < 30 ? 14 : -6, flush: f < 30 ? 0.4 : 0, seed: 1 }]}>
      <Boulet at={[...inHands(at, face, 1.6, -215 + (1 - lift) * 60)] as V3} />
    </P>
  );
};
const Douze: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = ease(f, cue(3, 'boulets') - 4, cue(3, 'boulets') + 10);
  const c = move(cam([-0.1, 0.55, 0.08], [1.16, 0.4, 0.02], 40), cam([0.2, 0.5, 0.8], [0.85, 0.12, 0.35], 40), t);
  const plaque = textTex('plaque-canon-12-v2', 512, 200, '#2a1a10', [{ text: 'CANON DE 12', size: 66, y: 104, color: '#F4EEDC' }], '#C9A060');
  const tag = textTex('etiquette-12-livres-v2', 512, 220, '#F0E6C8', [{ text: '12 LIVRES', size: 80, y: 116, color: '#2a1a10' }], '#2a1a10');
  return (
    <P c={c} f={f} focus={lerp3([1.17, 0.42, 0], [0.85, 0.1, 0.35], t)} range={0.5} k={{ pile: false }}>
      <mesh position={[1.16, 0.4, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.4, 0.16]} /><meshStandardMaterial map={plaque} roughness={0.6} /></mesh>
      <Boulet at={[0.85, 0.07, 0.35]} />
      <mesh position={[0.72, 0.012, 0.52]} rotation={[-Math.PI / 2, 0, -0.5]}><planeGeometry args={[0.22, 0.095]} /><meshStandardMaterial map={tag} roughness={0.8} /></mesh>
    </P>
  );
};

// ===== L4 — « Il défonce la coque… mais un trou sous la ligne de flottaison… »
const HIT: V3 = [3, TROU_Y + 0.25, TROU_Z];
const Coque: React.FC<ShotProps> = ({ f, d, cue }) => {
  const hit = Math.max(8, cue(4, 'coque'));
  const c = shaken(move(cam([9, 1.8, 12], [3, 0.8, 2.6], 40), cam([8, 1.6, 10.5], [3, 0.6, 2.6], 40), ease(f, 0, d)), f, hit, 0.12);
  const t = Math.min(1, f / hit);
  const ball = lerp3([16, 3.2, 24], HIT, t);
  const k = f - hit;
  return (
    <AbsoluteFill>
      <M c={c} f={f} focus={HIT} range={8}>
        <Navire frame={f} at={[0, 0, 0]} ry={0} kind="marchand" flag="marchand" trou={k >= 0} />
        {k < 0 && <Boulet at={ball} r={0.12} />}
        {k >= 0 && k < 24 && Array.from({ length: 12 }, (_, i) => {
          const a = i * 2.4, s = 0.08 * k;
          return <mesh key={i} position={[HIT[0] + Math.cos(a) * s, HIT[1] + Math.sin(a) * s + 0.05 * k - 0.004 * k * k, HIT[2] + 0.3 + s * 0.6]} rotation={[a, a * 2, k * 0.3]}><boxGeometry args={[0.24, 0.05, 0.05]} /><meshStandardMaterial color="#8a5a32" /></mesh>;
        })}
        <Gerbe at={[HIT[0] + 0.3, 0, HIT[2] + 0.5]} t={k / 30} s={0.3} />
      </M>
      <Bam k={pop(f, hit)} text="CRAC !" x={600} y={560} rot={-8} />
    </AbsoluteFill>
  );
};
const COFFRE0: V3 = [3, SURFACE - 0.6, -2.7];
const Coule: React.FC<ShotProps> = ({ f, d }) => {
  const ts = f / 30;
  const cy = Math.max(0.2, COFFRE0[1] - 2.8 * ts - 0.25 * ts * ts);
  const chest: V3 = [COFFRE0[0] + ts * 0.25, cy, COFFRE0[2] + ts * 0.4];
  const look = lerp3([3, SURFACE - 1.0, -3.2], chest, ease(f, 4, d));
  const c = cam([0.2, 8.5 - ts * 1.2, 3.2], look, 50);
  return (
    <Fo c={c} f={f} coque focus={chest} range={4}>
      <group position={chest} rotation={[ts * 0.25, 0.6 + ts * 0.4, ts * 0.15]}><Coffre at={[0, -0.25, 0]} open={0.9} s={1.6} /></group>
      {Array.from({ length: 16 }, (_, i) => {
        const tt = Math.max(0, ts - i * 0.05);
        return <mesh key={'or' + i} position={[chest[0] + Math.sin(i * 2.1) * (0.2 + tt * 0.35), chest[1] + 0.4 + tt * 0.9 - (i % 4) * 0.12, chest[2] + Math.cos(i * 1.7) * (0.2 + tt * 0.35)]} rotation={[i + ts * 3, i * 2, 0]}><cylinderGeometry args={[0.05, 0.05, 0.012, 14]} /><meshStandardMaterial color="#ffcc40" emissive="#a07010" emissiveIntensity={0.7} metalness={0.9} roughness={0.25} /></mesh>;
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const tt = ((f + i * 7) % 40) / 40;
        return <mesh key={i} position={[3 + Math.sin(i * 3) * 0.3, SURFACE - 0.8 + tt * 0.8, -3.0 + Math.cos(i) * 0.2]}><sphereGeometry args={[0.04 + (i % 3) * 0.02, 8, 6]} /><meshStandardMaterial color="#e8faff" transparent opacity={0.6} /></mesh>;
      })}
    </Fo>
  );
};

// ===== L5 — « Niveau 2 : le boulet ramé… qui tournoient en l'air. »
const N2: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.85, 1.05, 1.5], [-2.6, 0.68, -0.1], 36), cam([-1.95, 0.98, 1.2], [-2.6, 0.68, -0.3], 36), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <E c={c} f={f} focus={[-2.62, 0.7, 0.2]} range={0.8} />
      <Niveau k={pop(f, 4)} n="NIVEAU 2" nom="LE BOULET RAMÉ" />
    </AbsoluteFill>
  );
};
const RameVol: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / 30;
  const p: V3 = [-14 + t * 16, 9 + t * 0.6, 0];
  const c = cam([p[0] - 1.9, p[1] + 0.45, p[2] + 2.1], [p[0] + 0.6, p[1] - 0.1, p[2] - 0.7], 34);
  return (
    <M c={c} f={f} focus={p} range={3}>
      <BouletRame at={p} rot={[0, 0.75, f * 0.45]} r={0.085} bar={0.4} />
      <Navire frame={f} at={[16, 0, -30]} ry={0.8} kind="marchand" flag="marchand" />
    </M>
  );
};

// ===== L6 — « Niveau 3 : le boulet enchaîné… »
const N3: React.FC<ShotProps> = ({ f, d }) => {
  const top: V3 = [TONNEAU_A[0], 0.82 + 0.07, TONNEAU_A[2]];
  const c = move(cam([1.65, 1.25, 2.45], [1.0, 0.85, 1.6], 38), cam([1.5, 1.15, 2.25], [1.0, 0.86, 1.6], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <E c={c} f={f} focus={top} range={0.8}>
        <BouletEnchaine at={top} rot={[0, 0.5, 0]} ouvert={0.3} links={10} />
      </E>
      <Niveau k={pop(f, 4)} n="NIVEAU 3" nom="LE BOULET ENCHAÎNÉ" />
    </AbsoluteFill>
  );
};
const Chaine: React.FC<ShotProps> = ({ f, d }) => {
  const t = Math.pow(Math.min(1, f / Math.max(10, d - 2)), 0.55);
  const p = lerp3([-46, 11, 30], [0.4, 13.9, 5.6], t);
  const c = cam([1.6, 14, 6.8], [-30, 9, 24], 46);
  return (
    <M c={c} f={f} focus={p} range={30}>
      <Navire frame={f} at={[0, 0, 0]} ry={0} kind="marchand" flag="marchand" />
      <Navire frame={f} at={[-60, 0, 36]} ry={0.4} kind="pirate" flag="pirate" />
      <BouletEnchaine at={p} rot={[0.3, f * 0.3, f * 0.5]} ouvert={0.4 + t * 1.6} r={0.2} links={16} />
    </M>
  );
};
const Voiles: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [-0.4, 0, -0.1];
  const c = shaken(move(cam([-1.2, 0.5, 1.7], [0.3, 3.6, -2.0], 62), cam([-1.1, 0.45, 1.9], [0.3, 4.2, -2.0], 62), ease(f, 0, d)), f, 4, 0.05);
  return (
    <P c={c} f={f} k={{ marchand: true, dechire: true, flag: 'marchand' }} acts={[{ who: 'marin1', at, expr: 'peur', gest: 'tete', tilt: 14, lean: -10, seed: 4 }]}>
      {[0, 1, 2].map((i) => <Corde key={i} a={[-1 + i, 3 + Math.sin(f / 5 + i) * 0.3, -2 + i * 0.3]} b={[-0.6 + i * 0.9, 9, -2]} r={0.03} />)}
    </P>
  );
};
const Mat: React.FC<ShotProps> = ({ f, d }) => {
  const t = Math.min(1, Math.pow(f / 30, 2));
  const c = shaken(move(cam([-20, 6, 32], [0, 11, 0], 40), cam([-18, 5.5, 29], [0, 9, 0], 40), ease(f, 0, d)), f, 28, 0.25);
  return (
    <AbsoluteFill>
      <M c={c} f={f}>
        <Navire frame={f} at={[0, 0, 0]} ry={0} kind="marchand" flag="marchand" dechire matTombe={t} />
      </M>
      <Bam k={pop(f, 10)} text="CRAAAC !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Sans voiles, le navire ne peut plus s'enfuir. Seul défaut… »
const Fuite: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-26, 46, 70], [-5, 0, 12], 38), cam([-23, 41, 64], [-5, 0, 12], 38), ease(f, 0, d));
  return (
    <M c={c} f={f}>
      <Navire frame={f} at={[0, 0, 0]} ry={0.1} kind="marchand" flag="marchand" dechire matTombe={1} />
      <Navire frame={f} at={[-16 + f * 0.1, 0, 26]} ry={0.2} kind="pirate" flag="pirate" />
    </M>
  );
};
const Defaut: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [1.2, 0, 1.15];
  const c = shaken(move(cam([-0.4, 1.6, 2.6], [4, 0.6, -2.5], 44), cam([-0.25, 1.55, 2.4], [4, 0.5, -2.5], 44), ease(f, 0, d)), f, 4, 0.06);
  return (
    <P c={c} f={f} focus={head(at)} range={3} k={{ flash: flashAt(f, 3) }} acts={[{ who: 'canonnier', at, expr: f < 22 ? 'grin' : 'gene', flush: f < 22 ? 0 : 0.6, gest: f < 22 ? 'montreD' : 'tete', tilt: f < 22 ? 0 : 16, seed: 1 }]}>
      <Fumee at={[3.9, 0.6, 0]} t={(f - 3) / 30} s={0.6} drift={[2.5, 0.8, -0.6]} />
      <Gerbe at={[22, -3, -20]} t={(f - 20) / 30} s={1.6} />
      <Navire frame={f} {...MARCHAND_LOIN} dechire matTombe={1} />
    </P>
  );
};
const Pres: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3, 75, 34], [0, 0, 5], 34), cam([2, 66, 30], [0, 0, 5], 34), ease(f, 0, d + 10));
  return (
    <M c={c} f={f}>
      <Navire frame={f} at={[0, 0, 0]} ry={0} kind="marchand" flag="marchand" dechire matTombe={1} />
      <Navire frame={f} at={[1, 0, 10]} ry={0} kind="pirate" flag="pirate" />
    </M>
  );
};

// ===== L8 — « Niveau 4 : la mitraille… comme une grappe de raisin, qui éclate à la sortie du canon. »
const TOPB: V3 = [TONNEAU_B[0], 0.82, TONNEAU_B[2]];
const N4: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.25, 1.2, 4.0], [-0.9, 0.95, 3.2], 38), cam([-0.4, 1.12, 3.8], [-0.9, 0.95, 3.2], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <E c={c} f={f} focus={[TOPB[0], 0.95, TOPB[2]]} range={0.6}>
        <Grappe at={TOPB} s={1.2} />
      </E>
      <Niveau k={pop(f, 4)} n="NIVEAU 4" nom="LA MITRAILLE" />
    </AbsoluteFill>
  );
};
const SAC: V3 = [-0.6, 0, 0.75];
const Sac: React.FC<ShotProps> = ({ f, d }) => {
  const c0 = cam([0.6, 1.25, 2.9], [-0.6, 0.95, 0.75], 42);
  const c = move(c0, cam([0.45, 1.2, 2.55], [-0.6, 0.95, 0.75], 42), ease(f, 0, d));
  const face = faceTo(SAC, c0);
  return (
    <E c={c} f={f} focus={head(SAC)} range={1.5} acts={[{ who: 'canonnier', at: SAC, expr: f < 30 ? 'malin' : 'grin', gest: 'lit', face, tilt: -12, seed: 1 }]}>
      <Grappe at={[...inHands(SAC, face, 1.6, -205, 0.14)].map((v, i) => (i === 1 ? v - 0.12 : v)) as V3} s={1.1} />
    </E>
  );
};
const RaisinPlan: React.FC<ShotProps> = ({ f, d }) => {
  const g: V3 = [TOPB[0] - 0.1, TOPB[1], TOPB[2]];
  const r: V3 = [TOPB[0] + 0.12, TOPB[1], TOPB[2] + 0.04];
  const t = ease(f, 0, d);
  const c = move(cam([-0.85, 1.08, 3.75], [g[0], 0.95, g[2]], 36), cam([-0.68, 1.06, 3.72], [r[0], 0.94, r[2]], 36), t);
  return (
    <E c={c} f={f} focus={lerp3(g, r, t)} range={0.5}>
      <Grappe at={g} s={1.1} />
      <Raisin at={r} s={1.2} />
    </E>
  );
};
const Eclate: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(cam([6.4, 0.7, 2.2], [3.6, 0.6, 0], 40), cam([6.2, 0.7, 2.0], [3.6, 0.6, 0], 40), ease(f, 0, d)), f, 6, 0.1);
  const k = f - 6;
  const fl = k < 0 || k > 14 ? 0 : 1 - k / 14;
  return (
    <P c={c} f={f} focus={[3.5, 0.6, 0]} range={3} k={{ flash: fl, recul: -0.4 }}>
      {k > 0 && Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, spread = 0.1 + (i % 3) * 0.05;
        const s = k * 0.11;
        return <Boulet key={i} at={[3.6 + s, 0.6 + Math.sin(a) * spread * s * 4, Math.cos(a) * spread * s * 4]} r={0.045} />;
      })}
      <Fumee at={[3.9, 0.6, -0.4]} t={(k - 8) / 30} s={0.35} drift={[0.4, 1.3, -1.6]} />
    </P>
  );
};

// ===== L9 — « Cette fois, la cible, c'est l'équipage sur le pont. »
const Equipage: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(cam([-2.6, 1.3, 1.1], [1.2, 0.95, 0.45], 42), cam([-2.3, 1.25, 1.0], [1.2, 0.95, 0.45], 42), ease(f, 0, d)), f, 6, 0.06);
  return (
    <AbsoluteFill>
      <P c={c} f={f} k={{ marchand: true, flag: 'marchand' }} focus={[0.6, 1.2, 0.5]} range={2.5} acts={[
        { who: 'marin1', at: [0.15, 0, 0.95], expr: 'peur', gest: 'tete', lean: -18, tilt: 12, seed: 4 },
        { who: 'marin2', at: [1.0, 0, 0.05], expr: 'choc', gest: 'bras', seed: 6, feet: { l: { x: -60, y: -40 }, r: { x: 60, y: -40 } } },
        { who: 'marchand', at: [1.85, 0, 0.85], expr: 'peur', gest: 'tete', tilt: -10, seed: 5 },
      ]}>
        <Navire frame={f} at={[40, -3, -6]} ry={Math.PI / 2 + 0.2} kind="pirate" flag="pirate" />
        {f > 4 && Array.from({ length: 10 }, (_, i) => <Boulet key={i} at={[3.4 - (f - 4) * 0.6 + (i % 4) * 0.4, 0.6 + (i % 3) * 0.5, -0.3 + (i % 5) * 0.45]} r={0.04} />)}
      </P>
      <Bam k={pop(f, 6)} text="TCHAC !" x={560} y={500} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Et quand les balles manquent… des clous, du verre, de la ferraille. »
const Manquent: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [-1.65, 0, 0.5];
  const c = move(cam([0.2, 1.2, 2.5], [-2.0, 0.85, 0.0], 44), cam([0.0, 1.15, 2.1], [-2.0, 0.85, 0.0], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <E c={c} f={f} vide focus={head(at)} range={2} acts={[{ who: 'canonnier', at, expr: f < 20 ? 'inquiet' : 'pense', gest: 'menton', tilt: 16, seed: 1 }]}>
        <mesh position={[CAISSE_VIDE[0], 0.002, CAISSE_VIDE[2]]} />
      </E>
      <Sueur k={pop(f, 8)} x={700} y={470} />
    </AbsoluteFill>
  );
};
const Clous: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, 18);
  const c = move(cam([3.0, 1.35, 0.75], [MUZ[0] - 0.1, 0.5, 0], 40), cam([2.9, 1.2, 0.62], [MUZ[0] - 0.05, 0.5, 0], 40), ease(f, 0, d));
  return (
    <P c={c} f={f} k={{ recul: RECUL }} focus={MUZ} range={0.4}>
      <Ferraille at={[MUZ[0] + 0.06, 0.6 + (1 - t) * 0.35, 0]} spread={0.12} seed={5} n={14} />
      <Ferraille at={[2.62, 0.01, 0.32]} spread={0.3} seed={9} n={24} />
      <mesh position={[2.75, 0.04, 0.5]} rotation={[0, 0.4, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.16, 12]} /><meshStandardMaterial color="#5a9a6a" transparent opacity={0.75} roughness={0.05} /></mesh>
    </P>
  );
};

// ===== L11 — « Ce n'est pas une légende : dans un canon du navire de Barbe Noire… »
const Epave: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.2, 2.8, 2.2], [0, 0.3, -5], 44), cam([1.4, 2.0, 0.6], [-0.2, 0.3, -5], 44), ease(f, 0, d + 10));
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} epave focus={[0, 0.3, -4]} range={5} />
      <Card k={pop(f, 6)} text="QUEEN ANNE'S REVENGE" sub="le navire de Barbe Noire · 1718" y={220} rot={-3} />
    </AbsoluteFill>
  );
};
const ARCH: V3 = [0.45, 0, -1.95];
const Archeo: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.5, 1.5], [0.15, 1.05, -1.3], 42), cam([-0.15, 1.45, 1.1], [0.15, 1.05, -1.3], 42), ease(f, 0, d));
  return <Lb c={c} f={f} focus={[0.3, 1.1, -1.4]} range={1.5} acts={[{ who: 'archeo', at: ARCH, expr: 'pense', gest: 'menton', tilt: 12, seed: 7, look: { x: -10, y: 10 } }]} />;
};
const BoulonsPlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const b: V3 = [PLATEAU[0], PLATEAU[1] + 0.01, PLATEAU[2]];
  const t = ease(f, cue(11, 'trois') - 6, cue(11, 'trois') + 10);
  const c = move(cam([b[0] - 0.1, 1.4, -0.05], [b[0] - 0.08, 0.93, -0.75], 36), cam([b[0] + 0.1, 1.35, -0.1], [b[0] + 0.05, 0.93, -0.75], 36), t);
  return (
    <AbsoluteFill>
      <Lb c={c} f={f} focus={[b[0] + t * 0.2 - 0.12, 0.95, -0.75]} range={0.3}>
        <Boulons at={b} s={1.0} />
      </Lb>
      <Card k={pop(f, 4)} text="CANON C19" sub="un boulet + trois boulons" y={240} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Niveau 5 : le boulet rouge… il met le feu à tout ce qui est en bois. »
const MOUTH: V3 = [FOUR_AT[0] + 1.4, 0.59, FOUR_AT[2]];
const N5: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([MOUTH[0] + 1.3, 1.25, MOUTH[2] + 1.0], [MOUTH[0] - 0.2, 0.7, MOUTH[2]], 40), cam([MOUTH[0] + 1.1, 1.1, MOUTH[2] + 0.8], [MOUTH[0] - 0.2, 0.68, MOUTH[2]], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Ft c={c} f={f} focus={MOUTH} range={0.6} post={{ bloom: 0.4, bloomThreshold: 0.92 }} />
      <Niveau k={pop(f, 4)} n="NIVEAU 5" nom="LE BOULET ROUGE" />
    </AbsoluteFill>
  );
};
const ART: V3 = [-2.5, 0, 3.4];
const Four: React.FC<ShotProps> = ({ f, d }) => {
  const c0 = cam([-0.9, 1.45, 5.9], [-3.0, 0.95, 2.9], 42);
  const c = move(c0, cam([-1.1, 1.4, 5.5], [-3.0, 0.95, 2.9], 42), ease(f, 0, d));
  const face = faceTo(ART, c0);
  return (
    <AbsoluteFill>
      <Ft c={c} f={f} focus={head(ART)} range={2} acts={[{ who: 'artilleur', at: ART, expr: f < 20 ? 'grimace' : 'malin', gest: 'lit', face, tilt: -8, seed: 8, flush: 0.3 }]}>
        <Boulet at={inHands(ART, face)} rouge={1} />
      </Ft>
      <Sueur k={pop(f, 10)} x={420} y={560} />
    </AbsoluteFill>
  );
};
const Brule: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-16, 4, 28], [0, 6, 0], 40), cam([-13, 4.5, 24], [0, 6.5, 0], 40), ease(f, 0, d));
  return (
    <M c={c} f={f} amb="crepuscule" post={{ bloom: 0.8 }}>
      <Navire frame={f} at={[0, 0, 0]} ry={0.3} kind="marchand" flag={null} feu={0.4 + lin(f, 0, d) * 0.6} />
      <Fumee at={[0, 10, 0]} t={1 + f / 30} s={6} color="#3a3434" drift={[1, 1.2, 0]} seed={7} />
    </M>
  );
};

// ===== L13 — « Sauf qu'un navire, c'est du bois, de la toile… et des tonneaux de poudre. »
const CN2: V3 = [-1.75, 0, -4.2];
const Poudre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([-0.6, 1.3, -1.2], [-2.0, 0.85, -4.8], 42);
  const t = ease(f, cue(13, 'tonneaux') - 8, cue(13, 'tonneaux') + 8);
  const c = move(c0, cam([-2.85, 1.0, -3.0], [-2.45, 0.5, -5.2], 42), t);
  const face = faceTo(CN2, c0);
  const late = f > cue(13, 'tonneaux');
  return (
    <AbsoluteFill>
      <P c={c} f={f} k={{ amb: 'soir' }} focus={late ? [-2.45, 0.45, -5.0] : head(CN2)} range={2} acts={[
        { who: 'canonnier', at: CN2, expr: late ? 'peur' : 'inquiet', gest: 'lit', face, lean: late ? -12 : 0, tilt: 10, seed: 1 },
        { who: 'capitaine', at: [-0.7, 0, -6.8], expr: late ? 'colere' : 'choc', flush: late ? 0.7 : 0, gest: 'bras', seed: 3 },
      ]}>
        <Boulet at={inHands(CN2, face)} rouge={1} />
      </P>
      <Sueur k={late ? 0 : pop(f, 6)} x={600} y={500} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Alors le boulet rouge, ce sont surtout les forts de la côte qui le tirent… »
const FortPlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([14, -10, -58], [0, -1.5, -5], 38), cam([11, -9.5, -50], [0, -1, -5], 38), ease(f, 0, d));
  const fl = [flashAt(f, 6), flashAt(f, 18), flashAt(f, 32)];
  return (
    <Ft c={c} f={f} flashes={fl}>
      {FORT_CANONS.map((p, i) => <Fumee key={i} at={[p[0], 1, -6]} t={(f - 6 - i * 12 - (i === 2 ? 2 : 0)) / 30} s={2} color="#c8c0b8" drift={[0.5, 1, -1]} seed={i + 1} />)}
      {[0, 1].map((i) => <Gerbe key={i} at={[-6 + i * 12, -25, -48 - i * 14]} t={(f - 22 - i * 14) / 30} s={1.6} />)}
    </Ft>
  );
};
const CAPW: V3 = [0.55, 0, 5.85];
const HorsPortee: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.15, 1.5, 3.0], [0.4, 1.25, 5.85], 42), cam([1.05, 1.45, 3.3], [0.4, 1.25, 5.85], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <P c={c} f={f} k={{ amb: 'crepuscule' }} focus={head(CAPW)} range={1.5} acts={[{ who: 'capitaine', at: CAPW, expr: 'inquiet', gest: 'montreG', tilt: -12, seed: 3, lean: -4 }]}>
        <Gerbe at={[-6, -3, 28]} t={(f - 6) / 30} s={1.8} />
      </P>
      <Sueur k={pop(f, 12)} x={640} y={450} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Mais le vrai niveau ultime, c'est quand on ne tire pas du tout : on hisse le drapeau noir. »
const CU: V3 = [0.3, 0, 3.0];
const Ultime: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.95, 0.5, 1.2], [0.3, 1.55, 3.0], 48), cam([0.8, 0.45, 1.35], [0.3, 1.6, 3.0], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <P c={c} f={f} k={{ amb: 'soir', flag: null }} focus={head(CU)} range={2} acts={[{ who: 'capitaine', at: CU, expr: f < 35 ? 'malin' : 'grin', gest: 'hanches', tilt: 8, seed: 3 }]} />
      <Niveau k={pop(f, 4)} n="NIVEAU ULTIME" nom="ON NE TIRE PAS" />
    </AbsoluteFill>
  );
};
const Hisse: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.0, 1.2, 4.6], [0.8, 8, -2], 50), cam([2.8, 1.15, 4.3], [0.8, 10, -2], 50), ease(f, 0, d));
  return <P c={c} f={f} k={{ amb: 'soir', flagY: 3 + ease(f, 0, d) * 11 }} post={{ bloom: 0.5 }} />;
};

// ===== L16 — « Et très souvent, le navire d'en face se rend sans combattre. »
const MCAP: V3 = [1.4, 0, 0.35];
const Rend: React.FC<ShotProps> = ({ f, d }) => {
  const c0 = cam([-3.2, 1.45, 0.4], [1.0, 1.2, 0.4], 46);
  const c = move(c0, cam([-2.9, 1.42, 0.4], [1.0, 1.2, 0.4], 46), ease(f, 0, d));
  const face = faceTo(MCAP, c0);
  const hand = handWorld(MCAP, 1.6, face, { x: 88, y: -425 }, 0.05);
  return (
    <P c={c} f={f} k={{ marchand: true, amb: 'soir', flag: null }} focus={head(MCAP)} range={2.5} acts={[
      { who: 'marin1', at: [0.7, 0, 1.2], expr: 'peur', gest: 'bras', seed: 4, tilt: -8 },
      { who: 'marin2', at: [0.8, 0, -0.45], expr: 'inquiet', gest: 'bras', seed: 6, tilt: 10 },
      { who: 'marchand', at: MCAP, expr: 'gene', gest: 'leve', face, seed: 5, tilt: -6 },
    ]}>
      <Corde a={[hand[0], hand[1] - 0.2, hand[2]]} b={[hand[0], hand[1] + 0.75, hand[2]]} r={0.012} color="#6a4a2a" />
      <Drapeau at={[hand[0], hand[1] + 0.75, hand[2]]} kind="blanc" frame={f} w={0.6} h={0.4} ry={face - 0.4} />
      <Navire frame={f} at={[42, -3, -8]} ry={Math.PI / 2 + 0.3} kind="pirate" flag="pirate" />
    </P>
  );
};

// ===== L17 — « Pour un pirate, le meilleur boulet, c'est celui qui reste dans le canon… sauf… »
const CN3: V3 = [1.45, 0, 0.62];
const Meilleur: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.15, 1.3, 2.6], [1.7, 0.95, 0.3], 42), cam([0.6, 1.25, 2.0], [1.7, 0.95, 0.3], 42), ease(f, 0, d));
  const clin = f > cue(17, "c'est");
  return (
    <P c={c} f={f} k={{ amb: 'soir' }} focus={head(CN3)} range={1.5} acts={[{ who: 'canonnier', at: CN3, expr: clin ? 'clin' : 'reve', flush: clin ? 0.4 : 0.2, gest: 'ventre', lean: -10, tilt: clin ? 14 : -8, seed: 1 }]} />
  );
};
const Sauf: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [1.1, 0, 0.5];
  const c = shaken(move(cam([-0.75, 1.45, 0.95], [1.1, 1.3, 0.45], 40), cam([-0.95, 1.42, 1.0], [1.1, 1.3, 0.45], 40), ease(f, 0, d)), f, 4, 0.04);
  return (
    <AbsoluteFill>
      <P c={c} f={f} k={{ marchand: true, amb: 'soir', flag: 'marchand' }} focus={head(at)} range={1} acts={[{ who: 'marchand', at, expr: 'colere', flush: 0.8, gest: 'leve', tilt: -14, seed: 5, talk: true }]} />
      <Bam k={pop(f, 3)} text="NON !" x={380} y={520} rot={-10} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, capitaine: Capitaine, surtout: Surtout,
  navire: NavirePlan, lunette: Lunette,
  gamme: Gamme, n1: N1,
  fer: Fer, douze: Douze,
  coque: Coque, coule: Coule,
  n2: N2, rameVol: RameVol,
  n3: N3, chaine: Chaine, voiles: Voiles, mat: Mat,
  fuite: Fuite, defaut: Defaut, pres: Pres,
  n4: N4, sac: Sac, raisin: RaisinPlan, eclate: Eclate,
  equipage: Equipage,
  manquent: Manquent, clous: Clous,
  epave: Epave, archeo: Archeo, boulons: BoulonsPlan,
  n5: N5, four: Four, brule: Brule,
  poudre: Poudre,
  fort: FortPlan, horsPortee: HorsPortee,
  ultime: Ultime, hisse: Hisse,
  rend: Rend,
  meilleur: Meilleur, sauf: Sauf, boucle: Boucle,
};

// (réservé) valeurs utiles aux autres plans
export { RATELIER };
