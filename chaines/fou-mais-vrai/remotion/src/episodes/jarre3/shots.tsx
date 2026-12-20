import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BeanBoard, Hands } from '../../characters/BeanBoard';
import type { PExpr as Expr } from '../../characters/Puppet';
import { pop, prog } from '../../lib/anim';
import { CamSpec, lerpCam3, screenOf } from '../../lib/rig3d';
import type { PostSettings } from '../../lib/post3d';
import { C } from '../../lib/theme';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Carte, LONGXI, LUOYANG, heightAt } from './Carte';
import { LOOKS, Who } from './cast';
import { Jarre, ballAt, dragonAt, toadAt } from './Jarre';
import { Labo } from './Labo';
import { Mecanisme, WEST } from './Mecanisme';
import { Cheval, Poussiere, Route } from './Route';
import { Mood, Rose, Salle, Vase } from './Salle';
import { Ville } from './Ville';

// Épisode 3 en 3D (Three.js). Chaque plan : un décor, une caméra qui bouge, des personnages
// animés, calés sur les mots de la voix (cue). Grammaire : references/grammaire-ricksclips.md.

type V3 = [number, number, number];
const ease = (f: number, a: number, b: number) => prog(f, a, b);
const lin = (f: number, a: number, b: number) => prog(f, a, b, (t) => t);
const cam = (pos: V3, look: V3, fov = 45, roll = 0): CamSpec => ({ pos, look, fov, roll });
const move = (a: CamSpec, b: CamSpec, t: number) => lerpCam3(a, b, t);

// Secousse de caméra (séisme, impact)
const shaken = (c: CamSpec, f: number, at: number, amp = 0.06, len = 12): CamSpec => {
  const t = f - at;
  if (t < 0 || t > len) return c;
  const k = amp * (1 - t / len);
  return { ...c, pos: [c.pos[0] + Math.sin(t * 2.9) * k, c.pos[1] + Math.cos(t * 3.7) * k, c.pos[2]], look: [c.look[0] + Math.sin(t * 2.3) * k, c.look[1], c.look[2]] };
};

const WARM: PostSettings = { bloom: 1.1, bloomThreshold: 0.72, focusRange: 3, bokeh: 4, saturation: 0.15, contrast: 0.08 };
const NIGHT: PostSettings = { bloom: 1.3, bloomThreshold: 0.6, focusRange: 3, bokeh: 4, saturation: 0.05, contrast: 0.12, vignette: 0.85 };

// Personnage avec son jeu : respiration, rire (rebond et balancement), marche
type Gest = 'ventre' | 'montreG' | 'montreD' | 'explique' | 'leve' | 'bras' | 'tete';
type Act = { who: Who; at: V3; h?: number; expr?: Expr; look?: { x: number; y: number }; lean?: number; hands?: Hands; laugh?: boolean; walk?: boolean; seed?: number; glow?: number; face?: number; light?: -1 | 1; gest?: Gest };

// Gestes animés (unités locales : origine aux pieds, y vers le bas ; épaules en ±54, -188).
// La phase est arrondie à quelques positions pour ne redessiner que peu de textures.
const gesture = (g: Gest, f: number, s: number): Hands => {
  const ph = Math.round(Math.sin((f + s * 11) / 3.5) * 2) / 2; // -1, -0.5, 0, 0.5, 1
  switch (g) {
    case 'ventre': return { l: { x: -38, y: -112 + ph * 10 }, r: { x: 42, y: -118 - ph * 10 } };
    case 'montreG': return { l: { x: -215, y: -250 + ph * 6 }, r: { x: 40, y: -115 + ph * 8 } };
    case 'montreD': return { r: { x: 215, y: -250 + ph * 6 }, l: { x: -40, y: -115 + ph * 8 } };
    case 'explique': return { l: { x: -150, y: -215 + ph * 35 }, r: { x: 140, y: -250 - ph * 35 } };
    case 'leve': return { r: { x: 110, y: -430 }, l: { x: -78, y: -80 } };
    case 'bras': return { l: { x: -160, y: -400 + ph * 15 }, r: { x: 160, y: -400 - ph * 15 } };
    case 'tete': return { l: { x: -95, y: -330 }, r: { x: 95, y: -330 } };
  }
};
const Perso: React.FC<{ a: Act; f: number }> = ({ a, f }) => {
  const s = a.seed ?? 0;
  const breath = Math.sin((f + s * 13) / 14) * 0.012;
  const laugh = a.laugh ? Math.abs(Math.sin((f + s * 5) / 3.2)) : 0;
  const walk = a.walk ? Math.abs(Math.sin((f + s * 7) / 4)) : 0;
  const blink = (f + s * 41) % 97 < 3 && a.expr !== 'joie' && a.expr !== 'endormi';
  return (
    <BeanBoard look={LOOKS[a.who]} at={a.at} height={a.h ?? 1.6} expr={a.expr} lookDir={a.look} hands={a.hands ?? (a.gest ? gesture(a.gest, f, s) : undefined)} glow={a.glow}
      lean={(a.lean ?? 0) + (a.laugh ? Math.sin((f + s * 5) / 3.2) * 6 : 0) + (a.walk ? Math.sin((f + s * 7) / 4) * 3 : 0)}
      bob={breath + laugh * 0.08 + walk * 0.07} squash={1 + laugh * 0.06 - walk * 0.03} blink={blink} face={a.face} light={a.light}
      step={a.walk ? Math.sin((f + s * 7) / 4) : 0} />
  );
};
const Cast: React.FC<{ acts: Act[]; f: number }> = ({ acts, f }) => <>{acts.map((a, i) => <Perso key={i} a={a} f={f} />)}</>;

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; x: number; y: number; rot: number }> = ({ k, name, role, x, y, rot }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Étiquette posée sur un point 3D (villes de la carte, directions)
const Label3D: React.FC<{ c: CamSpec; p: V3; text: string; color?: string; size?: number; k?: number }> = ({ c, p, text, color = C.ink, size = 46, k = 1 }) => {
  const s = screenOf(c, p);
  if (!s.visible || k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: s.x, top: s.y, transform: `translate(-50%, -100%) scale(${k})`, fontFamily: FONT, fontWeight: 1000, fontSize: size, color, WebkitTextStroke: '10px #F4EEDC', paintOrder: 'stroke fill', whiteSpace: 'nowrap', letterSpacing: 1 }}>{text}</div>
  );
};

// --- Distributions
const EMPEREUR: Act = { who: 'empereur', at: [0, 1.95, -15.95], h: 1.55, expr: 'blase', seed: 3 };
const GARDES: Act[] = [{ who: 'garde', at: [-2.7, 0.4, -14.4], h: 1.75, expr: 'blase', seed: 4 }, { who: 'garde', at: [2.7, 0.4, -14.4], h: 1.75, expr: 'blase', seed: 5 }];
const COUR = (expr: Expr = 'neutre', laugh = false): Act[] => [
  { who: 'courtisan', at: [-2.4, 0, -3.5], expr: laugh ? 'rire' : expr, laugh, seed: 6, gest: laugh ? 'ventre' : undefined },
  { who: 'rival', at: [-2.9, 0, -6.2], expr: laugh ? 'rire' : 'sournois', laugh, seed: 7, gest: laugh ? 'montreD' : undefined },
  { who: 'courtisan2', at: [-2.5, 0, -9], expr, laugh, seed: 8 },
  { who: 'courtisan2', at: [2.5, 0, -4.2], expr, laugh, seed: 9 },
  { who: 'rival', at: [2.9, 0, -7], expr: laugh ? 'rire' : 'blase', laugh, seed: 10, gest: laugh ? 'ventre' : undefined },
  { who: 'courtisan', at: [2.4, 0, -10], expr, laugh, seed: 11 },
  { who: 'courtisan', at: [-3.7, 0, -5], expr, laugh, seed: 14 },
  { who: 'courtisan2', at: [3.7, 0, -5.6], expr, laugh, seed: 15 },
  { who: 'garde', at: [-3.6, 0, -8.4], h: 1.75, expr: laugh ? 'joie' : 'blase', laugh, seed: 16 },
  { who: 'garde', at: [3.6, 0, -8.8], h: 1.75, expr: laugh ? 'joie' : 'blase', laugh, seed: 17 },
];
const ZHANG = (o: Partial<Act> = {}): Act => ({ who: 'zhang', at: [1.9, 0, 1.7], h: 1.6, expr: 'joie', seed: 1, ...o });

// --- La salle avec la jarre, prête à filmer
const Hall: React.FC<{ c: CamSpec; f: number; mood?: Mood; focus?: number; post?: PostSettings; drops?: number[]; open?: number[]; empty?: number[]; jar?: boolean; acts?: Act[]; rose?: number; ceiling?: boolean; children?: React.ReactNode }> = ({ c, f, mood = 'jour', focus, post, drops, open, empty, jar = true, acts = [], rose, ceiling = true, children }) => (
  <Scene3D cam={c} post={{ ...(mood === 'nuit' ? NIGHT : WARM), focus, ...post }} env={mood === 'nuit' ? 0.12 : 0.35}>
    <Salle mood={mood} frame={f} ceiling={ceiling} />
    {jar && <Jarre drops={drops} open={open} empty={empty} />}
    {rose !== undefined && <Rose west={rose} />}
    <Cast acts={acts} f={f} />
    {children}
  </Scene3D>
);

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Gros plan sur un dragon k : la tête et la bille ensemble, vues de côté (side en radians)
const dragonCam = (k: number, d = 1.1, side = 0.8, up = -0.1, fov = 36): CamSpec => {
  const b = ballAt(k);
  const h = dragonAt(k);
  const target: V3 = [(b[0] + h[0]) / 2, (b[1] + h[1]) / 2 - 0.05, (b[2] + h[2]) / 2];
  const a = (k / 8) * Math.PI * 2 + side;
  return cam([Math.sin(a) * (1.5 + d), target[1] + up, Math.cos(a) * (1.5 + d)], target, fov);
};

// ===== Accroche : Zhang Heng glisse la bille, prévient l'empereur, les courtisans ricanent

// Zhang Heng au pied du dragon 0 ; sa main gauche porte la bille jusqu'à la gueule.
const ZH_AT: V3 = [0.62, 0, 1.78];
const ZH_H = 1.7;
const GLISSE_A = cam([2.4, 1.6, 5.8], [0.3, 1.6, 1.6], 44);
const GLISSE_B = cam([2.1, 1.65, 5.2], [0.25, 1.65, 1.6], 42);
// Main en unités locales de la marionnette (origine aux pieds, y vers le bas) → point du monde,
// le panneau étant tourné vers la caméra c
const handWorld = (c: CamSpec, at: V3, h: number, hand: { x: number; y: number }): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  const k = h / 385;
  return [at[0] + Math.cos(yaw) * hand.x * k, at[1] - hand.y * k, at[2] - Math.sin(yaw) * hand.x * k];
};
const Glisse: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(GLISSE_A, GLISSE_B, ease(f, 0, d));
  const reach = ease(f, 2, 22);
  const target = ballAt(0);
  // la main part du torse et monte vers la gueule ; la bille y entre à la fin du geste
  const yaw = Math.atan2(c.pos[0] - ZH_AT[0], c.pos[2] - ZH_AT[2]);
  const k = ZH_H / 385;
  const tx = ((target[0] - ZH_AT[0]) * Math.cos(yaw) - (target[2] - ZH_AT[2]) * Math.sin(yaw)) / k;
  const ty = -(target[1] - ZH_AT[1]) / k;
  const hand = { x: -70 + (tx + 20 - -70) * reach, y: -190 + (ty + 30 - -190) * reach };
  const inside = reach > 0.98;
  const bw = handWorld(c, ZH_AT, ZH_H, { x: hand.x - 10, y: hand.y - 22 });
  return (
    <Hall c={c} f={f} empty={inside ? [] : [0]} focus={dist(c.pos, ZH_AT) - 0.4} post={{ focusRange: 2 }}
      acts={[{ who: 'zhang', at: ZH_AT, h: ZH_H, expr: inside ? 'sournois' : 'neutre', look: { x: -14, y: -12 }, seed: 1, hands: { l: hand } }]}>
      {!inside && <mesh position={bw}><sphereGeometry args={[0.075, 24, 18]} /><meshStandardMaterial color="#e3ad3e" metalness={1} roughness={0.25} /></mesh>}
    </Hall>
  );
};

// « dans la gueule d'un dragon » : très gros plan, la bille est en place
const Gueule0: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(dragonCam(0, 0.95, 0.75, -0.05, 32), dragonCam(0, 0.8, 0.7, -0.12, 30), ease(f, 0, d));
  return <Hall c={c} f={f} focus={dist(c.pos, ballAt(0))} post={{ focusRange: 0.8 }} />;
};

// « et prévient l'empereur » : l'empereur sur son trône, vu derrière le flanc de la jarre
const Previent: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.15, 2.05, 2.9], [0.1, 2.3, -16], 30), cam([1.95, 2.1, 2.5], [0.1, 2.35, -16], 28), ease(f, 0, d));
  return <Hall c={c} f={f} focus={dist(c.pos, EMPEREUR.at)} post={{ focusRange: 4, bokeh: 6 }} acts={[{ ...EMPEREUR, expr: 'blase', look: { x: 0, y: 4 } }, ...GARDES]} />;
};

// « Le jour où elle tombe… » : Zhang Heng lève l'index, sérieux
const Avertit: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.6, 1.5, 5.0], [0.62, 1.35, 1.78], 38), cam([1.45, 1.5, 4.6], [0.62, 1.38, 1.78], 37), ease(f, 0, d));
  const lift = ease(f, 0, 8);
  return (
    <Hall c={c} f={f} focus={dist(c.pos, ZH_AT)} post={{ focusRange: 1 }}
      acts={[{ who: 'zhang', at: ZH_AT, h: ZH_H, expr: 'gene', look: { x: 4, y: 0 }, seed: 1, hands: { r: { x: 120, y: -200 - lift * 230 } } }]} />
  );
};

// « c'est que la terre a tremblé » : au premier plan, deux courtisans ricanent, Zhang Heng au loin
const Ricanent: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.15, 1.55, 7.7], [0.3, 1.4, 1.5], 46, 6), cam([0.1, 1.55, 7.2], [0.3, 1.4, 1.5], 44, 8), ease(f, 0, d));
  return (
    <Hall c={c} f={f} focus={dist(c.pos, [0, 1.4, 4.8])} post={{ focusRange: 1.6 }}
      acts={[
        { who: 'rival', at: [-0.38, 0, 4.85], h: 1.6, expr: 'sournois', lean: 8, seed: 7, look: { x: 12, y: 0 } },
        { who: 'courtisan2', at: [0.5, 0, 4.6], h: 1.6, expr: 'joie', lean: -10, seed: 9, look: { x: -12, y: 0 }, hands: { r: { x: 40, y: -290 } } },
        { who: 'zhang', at: ZH_AT, h: ZH_H, expr: 'neutre', seed: 1, hands: { r: { x: 120, y: -430 } } },
      ]} />
  );
};

// ===== 1. Ouverture : gros plan d'un dragon doré qui tient sa bille
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(dragonCam(0, 1.1, 0.85), dragonCam(0, 0.85, 0.75, -0.12, 34), ease(f, 0, d));
  return <Hall c={c} f={f} focus={dist(c.pos, ballAt(0))} post={{ focusRange: 1 }} />;
};

// 2. « huit dragons » : orbite rapide autour du sommet de la jarre
const Orbite: React.FC<ShotProps> = ({ f, d }) => {
  const a = -0.6 + ease(f, 0, d) * 1.6;
  const c = cam([Math.sin(a) * 3.2, 3.1, Math.cos(a) * 3.2], [0, 2.1, 0], 46);
  return <Hall c={c} f={f} focus={3.4} post={{ focusRange: 2 }} />;
};

// 3. « et une bille qui tombe » : la mâchoire s'ouvre, la bille tombe dans la gueule du crapaud
const Chute: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = lin(f, cue(0, 'tombe') - 2, cue(0, 'tombe') + 10);
  const top = dragonAt(0);
  const bot = toadAt(0);
  const c = move(cam([1.1, top[1] - 0.3, top[2] + 1.6], [top[0], top[1] - 0.25, top[2]], 42), cam([0.9, 0.9, bot[2] + 1.7], [bot[0], 0.5, bot[2]], 44), ease(f, cue(0, 'tombe') - 2, cue(0, 'tombe') + 12));
  return <Hall c={c} f={f} focus={1.8} drops={[t]} post={{ focusRange: 1.4 }} />;
};

// 4. « Nous sommes en Chine, en l'an 132 » : par-dessus l'épaule de l'empereur, l'armée se révèle
const Empire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.9, 2.1, 4.4], [0.2, 0.8, -20], 42), cam([0, 9, 9], [0, -10, -80], 50), ease(f, 6, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.6} post={{ bloom: 0.4, bloomThreshold: 0.9, saturation: 0.3, contrast: 0.12, focus: dist(c.pos, [0, -12, -60]), focusRange: 60, bokeh: 2 }}>
        <Ville frame={f} />
        <Cast f={f} acts={[{ who: 'empereur', at: [0.2, 0, 2.6], h: 1.75, expr: 'sournois', seed: 3, look: { x: 0, y: 6 } }, { who: 'garde', at: [-2.6, 0, 3.4], h: 1.8, expr: 'blase', seed: 4 }, { who: 'garde', at: [3, 0, 3.4], h: 1.8, expr: 'blase', seed: 5 }]} />
      </Scene3D>
      <Card k={pop(f, cue(1, 'l’an') - 4)} text="CHINE · AN 132" sub="dynastie Han" y={170} />
    </AbsoluteFill>
  );
};

// 5. « L'astronome de l'empereur » : le trône, plan frontal symétrique qui avance
const Trone: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 2.5, -3.5], [0, 2.2, -16], 46), cam([0, 2.4, -6.5], [0, 2.3, -16], 42), ease(f, 0, d));
  return <Hall c={c} f={f} jar={false} focus={dist(c.pos, EMPEREUR.at)} acts={[EMPEREUR, ...GARDES, ...COUR().slice(1, 3), ...COUR().slice(4, 6)]} />;
};

// 6. « Zhang Heng » : contre-plongée sur l'astronome, la jarre derrière lui
const Zhang: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.4, 0.8, 5.6], [1.5, 1.6, 1.2], 44), cam([3.1, 0.75, 5.0], [1.6, 1.6, 1.3], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} focus={dist(c.pos, [1.9, 1, 1.7])} acts={[ZHANG({ expr: 'joie', look: { x: 10, y: -4 }, hands: { r: { x: 150, y: -260 } } })]} />
      <NameTag k={pop(f, 4)} name="ZHANG HENG" role="astronome de l’empereur" x={540} y={170} rot={-3} />
    </AbsoluteFill>
  );
};

// 7. « présente son invention à la cour » : derrière les courtisans, toute la salle
const Cour: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.8, 10.2], [0, 1.6, -3], 48), cam([0.2, 2.0, 9.2], [0, 1.7, -4], 46), ease(f, 0, d));
  return (
    <Hall c={c} f={f} focus={dist(c.pos, [0, 1.5, 0])} post={{ focusRange: 5 }}
      acts={[
        { who: 'courtisan', at: [-0.6, 0, 8.0], h: 1.6, expr: 'blase', seed: 12, face: 0 },
        { who: 'courtisan2', at: [0.85, 0, 7.8], h: 1.6, expr: 'blase', seed: 13, face: 0 },
        ZHANG({ at: [1.9, 0, 1.5], expr: 'joie', hands: { l: { x: -200, y: -220 } } }), EMPEREUR, ...GARDES, ...COUR('sournois'),
      ]} />
  );
};

// 8. « Une jarre géante » : la caméra monte le long de la jarre, des crapauds jusqu'au couvercle
const Geante: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d);
  const c = cam([0.6, 0.35 + t * 2.6, 3.6 - t * 0.4], [0, 0.7 + t * 2.0, 0], 50);
  return <Hall c={c} f={f} focus={3.4} acts={[ZHANG({ at: [2.3, 0, 1.4], expr: 'joie', look: { x: -12, y: -6 } })]} />;
};

// 9. « entourée de huit dragons » : orbite à hauteur des dragons
const Tour: React.FC<ShotProps> = ({ f, d }) => {
  const a = 0.4 + ease(f, 0, d) * 2.2;
  const c = cam([Math.sin(a) * 4.2, 2.4, Math.cos(a) * 4.2], [0, 2.0, 0], 44);
  return <Hall c={c} f={f} focus={3.9} />;
};

// 10. « Chacun tient une bille dans sa gueule » : gros plan qui glisse vers la gueule
const Gueule: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(dragonCam(1, 1.3, -0.85, 0.05), dragonCam(1, 1.0, -0.75, -0.1, 34), ease(f, 0, d));
  return <Hall c={c} f={f} focus={dist(c.pos, ballAt(1))} post={{ focusRange: 1 }} />;
};

// 11. « au-dessus d'un crapaud, la bouche grande ouverte » : la grue descend jusqu'au sol
const Crapaud: React.FC<ShotProps> = ({ f, d }) => {
  const p = toadAt(1);
  const a = (1 / 8) * Math.PI * 2 - 0.35;
  const top = cam([Math.sin(a) * 2.6, 2.2, Math.cos(a) * 2.6], [p[0], 1.6, p[2]], 40);
  const low = cam([Math.sin(a) * 2.5, 0.22, Math.cos(a) * 2.5], [p[0], 0.55, p[2]], 44);
  const c = move(top, low, ease(f, 0, d * 0.7));
  return <Hall c={c} f={f} focus={dist(low.pos, p)} post={{ focusRange: 0.9 }} />;
};

// 12. « Son idée : si la terre tremble » : Zhang explique, la salle tremble
const Idee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const q = cue(3, 'tremble');
  let c = move(cam([3.4, 1.7, 5.2], [0.6, 1.6, 0], 44), cam([3.0, 1.8, 4.6], [0.6, 1.7, 0], 42), ease(f, 0, d));
  c = shaken(c, f, q, 0.09, 16);
  const shaking = f >= q && f < q + 16;
  return <Hall c={c} f={f} focus={dist(c.pos, [1.9, 1, 1.7])} acts={[ZHANG({ expr: shaking ? 'peur' : 'sournois', look: { x: -10, y: 0 }, gest: shaking ? 'bras' : 'explique', lean: shaking ? Math.sin(f) * 4 : 0 })]} />;
};

// 13. « un dragon lâche sa bille » : gros plan, la mâchoire s'ouvre
const Lache: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = lin(f, cue(3, 'lâche') - 2, cue(3, 'bille') + 8);
  const c = move(dragonCam(WEST, 1.1, 0.85, 0.0), dragonCam(WEST, 1.3, 0.9, -0.6, 42), ease(f, cue(3, 'lâche'), d));
  const drops = Array(8).fill(0);
  drops[WEST] = t;
  return <Hall c={c} f={f} drops={drops} focus={dist(c.pos, ballAt(WEST))} post={{ focusRange: 1.4 }} />;
};

// 14. « Et le crapaud qui l'attrape » : au ras du sol, la bille tombe dans la gueule
const Attrape: React.FC<ShotProps> = ({ f, cue }) => {
  const p = toadAt(WEST);
  const a = (WEST / 8) * Math.PI * 2 + 0.4;
  const c = cam([Math.sin(a) * 2.4, 0.35, Math.cos(a) * 2.4], [p[0], 0.75, p[2]], 40);
  const drops = Array(8).fill(0);
  drops[WEST] = 0.75 + lin(f, 0, cue(3, 'l’attrape') + 4) * 0.25;
  return <Hall c={shaken(c, f, cue(3, 'l’attrape') + 4, 0.03, 8)} f={f} drops={drops} focus={dist(c.pos, p)} post={{ focusRange: 0.8 }} />;
};

// 15. « montre d'où vient le séisme » : vue du dessus, la flèche de l'ouest s'allume
const Dessus: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 9, 0.6], [0, 0, 0], 48), cam([0, 11, 0.4], [0, 0, 0], 50), ease(f, 0, d));
  const drops = Array(8).fill(0);
  drops[WEST] = 1;
  const w = ease(f, cue(3, 'montre') - 4, cue(3, 'séisme'));
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} drops={drops} rose={w} focus={10} post={{ focusRange: 20 }} ceiling={false} />
      <Label3D c={c} p={[-4.6, 0, 0]} text="OUEST" color="#c0201a" k={pop(f, cue(3, 'séisme') - 4)} />
    </AbsoluteFill>
  );
};

// 16. « Quelques années plus tard… » : la salle déserte, la nuit
const Nuit: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.5, 2.4, 11], [0, 1.6, -2], 44), cam([-0.8, 2.3, 7.5], [0, 1.8, -1], 42), ease(f, 0, d));
  const drops = Array(8).fill(0);
  return <Hall c={c} f={f} mood="nuit" drops={drops} focus={dist(c.pos, [0, 1.5, 0])} post={{ focusRange: 6 }} />;
};

// 17. « clac ! » : le dragon de l'ouest lâche sa bille dans la nuit
const Clac: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(4, 'clac');
  const c = shaken(move(dragonCam(WEST, 1.2, -0.85, 0.05, 38), dragonCam(WEST, 1.0, -0.8, -0.3, 38), ease(f, 0, d)), f, at + 3, 0.05, 10);
  const drops = Array(8).fill(0);
  drops[WEST] = lin(f, at - 3, at + 10);
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} mood="nuit" drops={drops} focus={dist(c.pos, ballAt(WEST))} post={{ focusRange: 1.4 }} />
      <Bam k={pop(f, at)} text="CLAC !" x={760} y={520} />
    </AbsoluteFill>
  );
};

// 18. « Une bille tombe, du côté de l'ouest » : vue du dessus de nuit
const Ouest: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 10, 0.5], [0, 0, 0], 50), cam([-1.2, 8, 0.5], [-1, 0, 0], 48), ease(f, 0, d));
  const drops = Array(8).fill(0);
  drops[WEST] = 1;
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} mood="nuit" drops={drops} rose={ease(f, cue(4, 'côté') - 4, cue(4, 'ouest'))} focus={9} post={{ focusRange: 20 }} ceiling={false} />
      <Label3D c={c} p={[-4.6, 0, 0]} text="OUEST" color="#ff5a2a" k={pop(f, cue(4, 'ouest') - 2)} />
    </AbsoluteFill>
  );
};

// 19. « Sauf qu'au palais, personne n'a rien senti » : la cour s'ennuie, l'empereur somnole
const Personne: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.2, 2.0, -6.5], [0.3, 1.9, -15.5], 42), cam([-0.6, 2.0, -8.2], [0.3, 2.0, -15.5], 40), ease(f, 0, d));
  const drops = Array(8).fill(0);
  drops[WEST] = 1;
  return <Hall c={c} f={f} drops={drops} focus={dist(c.pos, EMPEREUR.at)} acts={[{ ...EMPEREUR, expr: 'endormi', lean: 8 }, ...GARDES.map((g) => ({ ...g, expr: 'endormi' as Expr })), ...COUR('blase')]} />;
};

// 20. « Pas une secousse. Pas un vase renversé. » : le vase, immobile
const VasePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.0, 1.9, 8.6], [-3.4, 1.4, 4.6], 42), cam([-1.4, 1.8, 7.8], [-3.4, 1.5, 4.6], 38), ease(f, 0, d));
  return (
    <Hall c={c} f={f} focus={dist(c.pos, [-3.4, 1.5, 4.6])} post={{ focusRange: 1.6 }} jar={false} acts={[{ who: 'garde', at: [-2.6, 0, 3.9], h: 1.75, expr: 'endormi', seed: 4, lean: -10 }]}>
      <Vase x={-3.4} z={4.6} />
    </Hall>
  );
};

// 21. « Les rivaux de Zhang Heng jubilent » : les rivaux au premier plan, caméra inclinée
const Rivaux: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.6, 7.5], [0.2, 1.4, 0], 46, -8), cam([0.1, 1.6, 7.0], [0.2, 1.4, 0], 44, -10), ease(f, 0, d));
  return (
    <Hall c={c} f={f} focus={dist(c.pos, [0, 1.4, 4.4])} post={{ focusRange: 1.8 }}
      acts={[
        { who: 'rival', at: [-0.42, 0, 4.5], h: 1.6, expr: 'rire', laugh: true, seed: 7, gest: 'ventre' },
        { who: 'rival', at: [0.5, 0, 4.2], h: 1.6, expr: 'rire', laugh: true, seed: 10, gest: 'montreG' },
        ZHANG({ at: [0.25, 0, 0.9], expr: 'grimace' }),
      ]} />
  );
};

// 22. « sa machine est détraquée ! » : l'un montre la jarre, l'autre tombe de rire
const Detraquee: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.5, 1.6, 7.3], [0.2, 1.35, 1.5], 46), cam([2.3, 1.6, 6.9], [0.2, 1.4, 1.5], 44), ease(f, 0, d));
  const fall = ease(f, 6, 20);
  return (
    <Hall c={c} f={f} focus={dist(c.pos, [0.4, 1.2, 3.6])} post={{ focusRange: 2.2 }}
      acts={[
        { who: 'rival', at: [1.05, 0, 4.4], h: 1.6, expr: 'rire', laugh: true, seed: 7, gest: 'montreG' },
        { who: 'rival', at: [1.25, 0, 3.4], h: 1.6, expr: 'rire', laugh: true, seed: 10, lean: fall * 65, gest: 'ventre' },
        { who: 'courtisan', at: [0.35, 0, 2.6], h: 1.6, expr: 'rire', laugh: true, seed: 6, gest: 'ventre' },
      ]} />
  );
};

// 23. « Quelques jours plus tard, un messager arrive au galop » : il fonce vers la caméra
const Messager: React.FC<ShotProps> = ({ f, d }) => {
  const z = -60 + lin(f, 0, d) * 52;
  const c = move(cam([1.4, 1.1, z + 9], [0, 1.9, z - 1], 44), cam([1.0, 0.8, z + 6.5], [0, 2.0, z], 48), ease(f, 0, d));
  return (
    <Scene3D cam={c} env={0.5} post={{ bloom: 0.9, bloomThreshold: 0.8, saturation: 0.25, contrast: 0.1, focus: dist(c.pos, [0, 1.5, z]), focusRange: 6, bokeh: 3 }}>
      <Route frame={f} />
      <group position={[0, 0, z]}>
        <Cheval frame={f} />
        <Perso f={f} a={{ who: 'messager', at: [0, 1.85, 0.05], h: 1.25, expr: 'choc', seed: 2, lean: -6 }} />
      </group>
      <Poussiere x={0} z={z - 1.2} frame={f} />
      <Cast f={f} acts={[
        { who: 'courtisan2', at: [-3.4, 0, -12], expr: z < -14 ? 'neutre' : 'choc', seed: 21, gest: z < -14 ? undefined : 'bras' },
        { who: 'courtisan', at: [3.3, 0, -20], expr: z < -22 ? 'neutre' : 'peur', seed: 22, gest: z < -22 ? undefined : 'tete' },
        { who: 'courtisan2', at: [-3.2, 0, -33], expr: z < -35 ? 'neutre' : 'choc', seed: 23 },
        { who: 'garde', at: [3.6, 0, -46], h: 1.75, expr: z < -48 ? 'blase' : 'choc', seed: 24 },
      ]} />
    </Scene3D>
  );
};

// 24-25. La carte : séisme à Longxi, puis la distance jusqu'à Luoyang
const CarteSeisme: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = shaken(move(cam([-0.6, 2.0, 1.9], [-0.6, 0.05, -0.1], 42), cam([-0.75, 1.35, 1.25], [-0.75, 0.1, -0.1], 40), ease(f, 0, d)), f, cue(8, 'longxi'), 0.025, 14);
  const k = pop(f, cue(8, 'longxi') - 2);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.4} post={{ bloom: 1, bloomThreshold: 0.75, saturation: 0.2, focus: dist(c.pos, LONGXI), focusRange: 0.6, bokeh: 4 }}>
        <Carte frame={f} quake={k} line={0} />
      </Scene3D>
      <Label3D c={c} p={[LONGXI[0], heightAt(LONGXI[0], LONGXI[2]) + 0.2, LONGXI[2]]} text="LONGXI" color="#c0201a" k={k} />
    </AbsoluteFill>
  );
};
const Distance: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.3, 2.1, 2.1], [-0.05, 0.05, 0.0], 44), cam([0.0, 3.1, 2.4], [0, 0, -0.1], 48), ease(f, 0, d));
  const line = lin(f, cue(8, 'centaines') - 6, cue(8, 'kilomètres') + 6);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.4} post={{ bloom: 1, bloomThreshold: 0.75, saturation: 0.2, focus: dist(c.pos, [0, 0, 0]), focusRange: 1.2, bokeh: 3 }}>
        <Carte frame={f} quake={1} line={line} />
      </Scene3D>
      <Label3D c={c} p={[LONGXI[0], heightAt(LONGXI[0], LONGXI[2]) + 0.2, LONGXI[2]]} text="LONGXI" color="#c0201a" size={40} />
      <Label3D c={c} p={[LUOYANG[0], heightAt(LUOYANG[0], LUOYANG[2]) + 0.25, LUOYANG[2]]} text="LUOYANG" size={40} />
      <Label3D c={c} p={[(LONGXI[0] + LUOYANG[0]) / 2, 0.45, (LONGXI[2] + LUOYANG[2]) / 2]} text="des centaines de km" size={34} k={line >= 1 ? 1 : 0} />
    </AbsoluteFill>
  );
};

// 26. « La jarre l'avait senti avant tout le monde ! » : la cour sidérée, orbite autour de la jarre
const Senti: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.8, 4.4, 6.0], [0, 1.4, -8], 54), cam([-0.6, 4.0, 5.2], [0, 1.6, -8], 52), ease(f, 0, d));
  const drops = Array(8).fill(0);
  drops[WEST] = 1;
  return (
    <Hall c={c} f={f} drops={drops} focus={9} post={{ focusRange: 8 }}
      acts={[{ ...EMPEREUR, expr: 'choc', at: [0, 1.95, -15.6], gest: 'bras' }, ...GARDES.map((g) => ({ ...g, expr: 'choc' as Expr })), ...COUR('choc').map((a, i) => ({ ...a, expr: (i % 2 ? 'peur' : 'choc') as Expr, laugh: false, gest: (i % 3 === 0 ? 'tete' : i % 3 === 1 ? 'bras' : undefined) as Gest | undefined })), ZHANG({ at: [0.9, 0, 2.4], expr: 'joie', lean: Math.sin(f / 5) * 4, gest: 'leve' })]} />
  );
};

// 27. « Le secret ? On pense qu'un pendule pendait à l'intérieur » : on plonge dans la jarre
const Secret: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d);
  const a = t * 1.2;
  const c = cam([Math.sin(a) * 0.55, 2.4 - t * 1.0, Math.cos(a) * 0.55], [0, 0.8, 0], 70 - t * 6);
  return (
    <Scene3D cam={c} env={0.2} post={{ bloom: 1.4, bloomThreshold: 0.55, focus: 1.2, focusRange: 1.5, bokeh: 3, vignette: 0.8 }}>
      <Mecanisme swing={0} push={0} frame={f} />
    </Scene3D>
  );
};

// 28. « La moindre vibration le faisait pencher… » : le pendule penche et pousse la tige
const Pencher: React.FC<ShotProps> = ({ f, d, cue }) => {
  const swing = ease(f, cue(10, 'pencher') - 6, cue(10, 'pencher') + 10);
  const c = move(cam([0.55, 1.1, 0.45], [-0.3, 0.85, 0], 62), cam([0.4, 1.0, 0.35], [-0.45, 0.85, 0], 58), ease(f, 0, d));
  return (
    <Scene3D cam={c} env={0.2} post={{ bloom: 1.4, bloomThreshold: 0.55, focus: 0.8, focusRange: 0.6, bokeh: 4, vignette: 0.8 }}>
      <Mecanisme swing={swing} push={swing} frame={f} />
    </Scene3D>
  );
};

// 29. « et ouvrait la bonne gueule de dragon » : dehors, la gueule s'ouvre, la bille part
const Ouvrait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const open = Array(8).fill(0);
  open[WEST] = ease(f, cue(10, 'ouvrait') - 4, cue(10, 'ouvrait') + 6);
  const drops = Array(8).fill(0);
  drops[WEST] = lin(f, cue(10, 'gueule') - 2, cue(10, 'dragon') + 8);
  const c = move(dragonCam(WEST, 1.0, 0.8, 0.05, 36), dragonCam(WEST, 1.15, 0.85, -0.4, 40), ease(f, 0, d));
  return <Hall c={c} f={f} drops={drops} open={open} focus={dist(c.pos, ballAt(WEST))} post={{ focusRange: 1.4 }} />;
};

// 30. « La jarre originale a disparu » : le socle vide dans la salle abandonnée
const Disparu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([2.4, 2.2, 7.5], [0, 0.8, 0], 42), cam([1.2, 1.7, 5.2], [0, 0.7, 0], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} mood="abandon" jar={false} focus={dist(c.pos, [0, 0.5, 0])} post={{ bloom: 1.2, bloomThreshold: 0.6, saturation: -0.35, focusRange: 3 }}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow><cylinderGeometry args={[1.25, 1.4, 0.5, 40]} /><meshStandardMaterial color="#6e6458" roughness={0.95} /></mesh>
        {Array.from({ length: 40 }, (_, i) => {
          const y = ((i * 0.37 + f * 0.004) % 1) * 6;
          return <mesh key={i} position={[Math.sin(i * 2.1) * 3, y, Math.cos(i * 1.7) * 3]}><sphereGeometry args={[0.02, 6, 4]} /><meshBasicMaterial color="#fff2d0" transparent opacity={0.6} /></mesh>;
        })}
      </Hall>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const k = pop(f, cue(11, 'personne') + i * 5);
          return k > 0 ? <text key={i} x={300 + i * 240} y={760 - i * 70 + Math.sin(f / 6 + i) * 20} fontFamily={FONT} fontWeight={1000} fontSize={180 * k} fill="#F5D33A" stroke={C.ink} strokeWidth={10} paintOrder="stroke" textAnchor="middle">?</text> : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 31. « l'ancêtre de nos sismographes » : le tambour tourne, l'aiguille trace
const Sismo: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.2, 1.65, 1.75], [0, 1.08, 0.1], 40), cam([0.95, 1.5, 1.4], [0, 1.08, 0.1], 38), ease(f, 0, d));
  return (
    <Scene3D cam={c} env={0.15} post={{ bloom: 0.6, bloomThreshold: 0.92, focus: dist(c.pos, [0, 1.08, 0.15]), focusRange: 0.4, bokeh: 4 }}>
      <Labo frame={f} quake={0.6 + Math.sin(f / 9) * 0.4} />
    </Scene3D>
  );
};

// 32. « Il y a près de deux mille ans » : recul sur l'observatoire
const Ans: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.95, 1.5, 1.4], [0, 1.08, 0.1], 38), cam([1.2, 1.9, 3.0], [0, 1.0, -0.2], 50), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.3} post={{ bloom: 1, bloomThreshold: 0.7, focus: dist(c.pos, [0, 1.0, 0]), focusRange: 1.5, bokeh: 3 }}>
        <Labo frame={f} quake={0.3} />
      </Scene3D>
      <Card k={pop(f, cue(12, 'deux') - 3)} text="≈ 2 000 ANS" sub="d’avance" y={190} rot={-4} />
    </AbsoluteFill>
  );
};

// 33. « Alors la prochaine fois que tout le monde se moque… » : toute la cour rit, la caméra avance vers la jarre
const Moque: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 4.6, 7.5], [0, 1.4, -8], 54), cam([0.4, 3.2, 5.2], [0, 1.9, -2], 48), ease(f, 0, d));
  return <Hall c={c} f={f} focus={dist(c.pos, [0, 1.6, 0])} post={{ focusRange: 5 }} acts={[{ ...EMPEREUR, expr: 'rire', laugh: true, gest: 'ventre' }, ...GARDES.map((g) => ({ ...g, expr: 'rire' as Expr, laugh: true, gest: 'ventre' as Gest })), ...COUR('joie', true), ZHANG({ at: [0.9, 0, 2.4], expr: 'gene' })]} />;
};

// 34. « souviens-toi : » : retour exact au cadrage d'ouverture (la vidéo boucle)
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.0, 2.0, 6.8], [0.3, 1.7, 1.5], 46), GLISSE_A, ease(f, 0, d - 1));
  return <Hall c={c} f={f} empty={[0]} focus={dist(c.pos, ZH_AT) - 0.4} post={{ focusRange: 2 }} acts={[{ who: 'zhang', at: ZH_AT, h: ZH_H, expr: 'neutre', look: { x: -14, y: -12 }, seed: 1, hands: { l: { x: -70, y: -190 } } }]}>
    <mesh position={handWorld(c, ZH_AT, ZH_H, { x: -80, y: -212 })}><sphereGeometry args={[0.075, 24, 18]} /><meshStandardMaterial color="#e3ad3e" metalness={1} roughness={0.25} /></mesh>
  </Hall>;
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  glisse: Glisse, gueule0: Gueule0, previent: Previent, avertit: Avertit, ricanent: Ricanent,
  ouverture: Ouverture, orbite: Orbite, chute: Chute, empire: Empire, trone: Trone, zhang: Zhang, cour: Cour, geante: Geante,
  tour: Tour, gueule: Gueule, crapaud: Crapaud, idee: Idee, lache: Lache, attrape: Attrape, dessus: Dessus, nuit: Nuit,
  clac: Clac, ouest: Ouest, personne: Personne, vase: VasePlan, rivaux: Rivaux, detraquee: Detraquee, messager: Messager,
  carte: CarteSeisme, distance: Distance, senti: Senti, secret: Secret, pencher: Pencher, ouvrait: Ouvrait, disparu: Disparu,
  sismo: Sismo, ans: Ans, moque: Moque, boucle: Boucle,
};
