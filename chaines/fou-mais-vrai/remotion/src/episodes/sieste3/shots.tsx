import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec, screenOf } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Atelier, DALI_CHAIR } from './Atelier';
import { LOOKS } from './cast';
import { BARS, BAR_H, BAR_X, CHAMBRE_DESK, Chambre, EXO_SCREEN, Exterieur, Graphique, Salle, Stade } from './Institut';
import { DOOR, Labo, LaboProps } from './Labo';
import { ARM_DY, Ampoule, Assiette, Bille, Cle, NAP_HANDS, SEAT_DY, chute, handWorld } from './objets';
import { Reve } from './Reve';

// Épisode 5 en 3D : la sieste d'Edison. Grammaire : references/grammaire-ricksclips.md.
// Repères : labo, fauteuil d'Edison en (0 ; 0 ; 0) tourné vers +z, porte du fond en (1 ; -4) ;
// assiettes au sol sous les mains, en x = ±0,77.

const WARM: PostSettings = { bloom: 0.9, bloomThreshold: 0.75, saturation: 0.25, contrast: 0.18, vignette: 0.85, focusRange: 2, bokeh: 4 };
const DREAM: PostSettings = { bloom: 1.4, bloomThreshold: 0.6, saturation: 0.35, contrast: 0.15, vignette: 1, focusRange: 3, bokeh: 3 };
const COOL: PostSettings = { bloom: 0.7, bloomThreshold: 0.8, saturation: 0.15, contrast: 0.18, vignette: 0.85, focusRange: 2.5, bokeh: 4 };

// Edison assis sur sa chaise en bois (marionnette toon, tournée vers +z ; tête à 1,32 m du bas du panneau)
const HEAD_UP = 1.32;
const SEAT: V3 = [0, SEAT_DY, 0.06];
const HEAD: V3 = [0, SEAT_DY + HEAD_UP, 0.06];
const BALL_R = 0.055;
const PLATE_TOP = 0.035;
const ballAt = (side: 'l' | 'r', seat: V3 = SEAT) => handWorld(seat, 1.6, 0, NAP_HANDS[side]);
const PLATES: V3[] = [[ballAt('l')[0], 0, 0.12], [ballAt('r')[0], 0, 0.12]];

// Les deux billes : tenues, puis lâchées à l'image `release` (ralenti `slow` < 1)
const Billes: React.FC<{ f: number; release?: number; slow?: number; seat?: V3; only?: 'l' | 'r' }> = ({ f, release, slow = 1, seat = SEAT, only }) => {
  const sides: ('l' | 'r')[] = only ? [only] : ['l', 'r'];
  return (
    <>
      {sides.map((s, i) => {
        const p = ballAt(s, seat);
        const drop = p[1] - (PLATE_TOP + BALL_R);
        const t = release === undefined ? 0 : ((f - release - (only ? 0 : i * 2)) / 30) * slow;
        const y = release === undefined || t <= 0 ? p[1] : PLATE_TOP + BALL_R + chute(drop, t);
        const tHit = Math.sqrt((2 * drop) / 9.8);
        const ring = release !== undefined && t > tHit ? t - tHit : 0;
        return (
          <group key={s}>
            <Bille at={[p[0], y, p[2]]} r={BALL_R} />
            <Assiette at={[p[0], 0.002, PLATES[0][2]]} ring={ring} />
          </group>
        );
      })}
    </>
  );
};

// Instant d'impact (en images après le lâcher) pour un ralenti donné
const impactAfter = (slow: number) => Math.round((Math.sqrt((2 * (ballAt('r')[1] - PLATE_TOP - BALL_R)) / 9.8) / slow) * 30);

// Une scène dans le labo
const Lab: React.FC<{ c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode } & Omit<LaboProps, 'frame'>> = ({ c, f, focus, post, acts = [], children, ...labo }) => (
  <Scene3D cam={c} post={{ ...WARM, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.3}>
    <Labo frame={f} {...labo} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// Edison dans son fauteuil (mains pendantes au-dessus des assiettes, ou autre geste)
const edison = (f: number, expr: Act['expr'], extra: Partial<Act> = {}, seat: V3 = SEAT): Act => ({
  who: 'edison', at: seat, h: 1.6, expr, seed: 2, face: 0, hands: NAP_HANDS, light: -1, pose: 'assis', ...extra,
});
// Les deux assistants dans l'encadrement de la porte
const assistants = (expr: Act['expr'], laugh = false, extra: Partial<Act> = {}): Act[] => [
  { who: 'assistant', at: [DOOR[0] - 0.2, 0, DOOR[2] - 0.35], h: 1.6, expr, laugh, seed: 5, gest: laugh ? 'ventre' : undefined, tilt: 10, ...extra },
  { who: 'assistant2', at: [DOOR[0] + 0.32, 0, DOOR[2] - 0.7], h: 1.55, expr, laugh, seed: 8, gest: laugh ? 'montreG' : undefined, tilt: -12, ...extra },
];

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// « Z z z » qui montent au-dessus d'une tête endormie
const Zzz: React.FC<{ c: CamSpec; at: V3; f: number; k?: number }> = ({ c, at, f, k = 1 }) => {
  const s = screenOf(c, at);
  if (!s.visible || k <= 0) return null;
  const size = Math.min(140, s.ppm * 0.22);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 14) % 42) / 42;
        return (
          <div key={i} style={{ position: 'absolute', left: s.x + t * size * 1.2, top: s.y - t * size * 2.2, transform: 'translate(-50%, -50%) rotate(-12deg)', fontFamily: FONT, fontWeight: 1000, fontSize: size * (0.6 + i * 0.2), color: '#F4F1EA', WebkitTextStroke: `${Math.max(4, size / 14)}px ${C.ink}`, paintOrder: 'stroke fill', opacity: k * Math.sin(t * Math.PI) }}>Z</div>
        );
      })}
    </>
  );
};

// ===== L0 — Accroche : Edison somnole, une bille dans chaque main ; ses assistants pouffent à la porte
const OUV_A = cam([0.4, 1.4, 3.9], [0.45, 1.12, -1], 42);
const OUV_B = cam([0.35, 1.38, 3.3], [0.45, 1.12, -1], 40);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 20));
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={HEAD} acts={[edison(f, f > 30 ? 'reve' : 'blase', { lean: Math.min(3, f / 10), tilt: Math.min(14, f / 3) }), ...assistants('rire', true)]}>
        <Billes f={f} />
      </Lab>
      <NameTag k={pop(f, 6)} name="THOMAS EDISON" role="inventeur" />
    </AbsoluteFill>
  );
};

// « avec une bille d'acier dans chaque main » : gros plan sur la main droite
const Bille1: React.FC<ShotProps> = ({ f, d }) => {
  const b = ballAt('r');
  const c = move(cam([b[0] + 0.55, b[1] + 0.32, 1.25], [b[0] - 0.1, b[1] + 0.05, 0], 36), cam([b[0] + 0.42, b[1] + 0.22, 0.95], [b[0] - 0.05, b[1] + 0.02, 0], 32), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={b} post={{ focusRange: 0.6, bokeh: 6 }} acts={[edison(f, 'reve', { tilt: 14 })]}>
      <Billes f={f} />
    </Lab>
  );
};

// ===== L1 — « Et par terre, juste en dessous… » : la caméra descend au ras du sol, sur l'assiette
const Assiettes: React.FC<ShotProps> = ({ f, d }) => {
  const p = PLATES[1];
  const c = move(cam([p[0] + 0.3, 0.75, 1.3], [p[0], 0.35, 0], 40), cam([p[0] + 0.25, 0.16, 1.0], [p[0] - 0.05, 0.25, 0], 40), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={p} post={{ focusRange: 0.8 }} acts={[edison(f, 'reve', { tilt: 14 })]}>
      <Billes f={f} />
    </Lab>
  );
};

// « deux assiettes en métal » : plan large, et derrière, les assistants se tordent de rire
const Deux: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, 0.75, 5.0], [0.35, 0.95, -2], 44), cam([0.2, 0.75, 4.5], [0.35, 0.95, -2], 42), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={SEAT} post={{ focusRange: 6 }} acts={[edison(f, 'reve', { tilt: 14 }), ...assistants('rire', true)]}>
      <Billes f={f} />
    </Lab>
  );
};

// ===== L2 — « Dès qu'il s'endort, ses mains se relâchent » : la tête tombe
const Endort: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sleep = cue(2, 's’endort');
  const c = move(cam([0.1, 1.3, 2.9], [0, 1.08, 0], 40), cam([0.05, 1.28, 2.4], [0, 1.08, 0], 38), ease(f, 0, d));
  const droop = ease(f, sleep, sleep + 25);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={HEAD} acts={[edison(f, f >= sleep ? 'endormi' : 'blase', { lean: droop * 4, tilt: 6 + droop * 22, hands: { l: { x: -100, y: -125 + droop * 14 }, r: { x: 100, y: -125 + droop * 14 } } })]}>
        <Billes f={f} />
      </Lab>
      <Zzz c={c} at={[0.3, HEAD[1] + 0.3, 0.06]} f={f} k={droop} />
    </AbsoluteFill>
  );
};

// « Les billes tombent… » : ralenti, au ras de l'assiette ; l'impact tombe sur « BANG »
const SLOW = 0.32;
const Chute: React.FC<ShotProps> = ({ f, d, cue }) => {
  const rel = cue(2, 'BANG') - impactAfter(SLOW);
  const p = PLATES[1];
  const c = move(cam([p[0] + 0.9, 0.3, 0.9], [p[0], 0.32, 0.05], 38), cam([p[0] + 0.75, 0.24, 0.75], [p[0], 0.26, 0.05], 36), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={p} post={{ focusRange: 0.9 }} acts={[edison(f, 'endormi', { lean: 4, tilt: 28, hands: { l: { x: -100, y: -108 }, r: { x: 100, y: -108 } } })]}>
      <Billes f={f} release={rel} slow={SLOW} />
    </Lab>
  );
};

// « BANG ! » : les billes frappent, Edison sursaute
const Bang: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'BANG');
  const rel = at - impactAfter(1);
  const c = shaken(move(cam([0.25, 1.1, 4.4], [0.3, 1.0, -1], 44), cam([0.25, 1.1, 4.0], [0.3, 1.0, -1], 42), ease(f, 0, d)), f, at, 0.08, 14);
  const jump = f >= at ? Math.max(0, Math.sin(((f - at) / 9) * Math.PI)) * 0.18 : 0;
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={SEAT} post={{ focusRange: 6 }} acts={[edison(f, f >= at ? 'choc' : 'endormi', { at: [SEAT[0], SEAT[1] + jump, SEAT[2]], tilt: f >= at ? -6 : 28, hands: f >= at ? { l: { x: -125, y: -405 }, r: { x: 125, y: -405 } } : { l: { x: -100, y: -108 }, r: { x: 100, y: -108 } }, feet: f >= at && f < at + 9 ? { l: { x: -60, y: -40 }, r: { x: 60, y: -40 } } : undefined }), ...assistants(f >= at ? 'choc' : 'rire', f < at, f >= at ? { tilt: 0, gest: 'tete' } : {})]}>
        <Billes f={f} release={rel} />
      </Lab>
      <Bam k={pop(f, at)} text="BANG !" x={540} y={420} rot={-6} />
    </AbsoluteFill>
  );
};

// « Il se réveille en sursaut » : gros plan, yeux grands ouverts
const Sursaut: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(cam([0.05, 1.3, 1.75], [0, 1.25, 0], 38), cam([0.05, 1.3, 2.0], [0, 1.24, 0], 40), ease(f, 0, d)), f, 0, 0.05, 12);
  return (
    <Lab c={c} f={f} focus={HEAD} acts={[edison(f, f < 12 ? 'choc' : 'inquiet', { tilt: f < 12 ? 0 : -8, hands: { l: { x: -110, y: -330 }, r: { x: 110, y: -330 } }, look: { x: Math.round(Math.sin(f / 3)) * 10, y: 0 } })]}>
      <Billes f={f} release={-30} />
    </Lab>
  );
};

// ===== L3 — « Pourquoi se réveiller exprès ? » : les assistants, perplexes
const Pourquoi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.9, 1.45, -0.4], [1.05, 1.15, -4.5], 44), cam([0.95, 1.42, -0.9], [1.05, 1.15, -4.5], 42), ease(f, 0, d));
  return <Lab c={c} f={f} door={0.9} focus={[1.05, 1.2, -4.5]} acts={[
    { who: 'assistant', at: [DOOR[0] - 0.25, 0, DOOR[2] - 0.35], h: 1.6, expr: f < d / 2 ? 'pense' : 'inquiet', seed: 5, look: { x: 12, y: 0 }, gest: 'tete', tilt: 14 },
    { who: 'assistant2', at: [DOOR[0] + 0.32, 0, DOOR[2] - 0.7], h: 1.55, expr: 'pense', seed: 8, look: { x: -12, y: 0 }, gest: 'menton', tilt: -16 },
  ]} />;
};

// « Parce qu'il ne voulait pas dormir » : Edison, l'œil malin, explique
const Explique: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.35, 1.32, 2.5], [0, 1.15, 0], 40), cam([-0.25, 1.3, 2.15], [0, 1.18, 0], 38), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={HEAD} acts={[edison(f, f < d * 0.45 ? 'malin' : 'clin', { hands: undefined, gest: 'doigt', talk: true, tilt: -10, look: { x: -6, y: 0 } })]}>
      <Billes f={f} release={-60} />
    </Lab>
  );
};

// « Il voulait attraper ce qui se passe juste avant » : une ampoule-idée descend, il l'attrape
const Attraper: React.FC<ShotProps> = ({ f, d, cue }) => {
  const grab = cue(3, 'attraper');
  const hand = handWorld(SEAT, 1.6, 0, { x: 88, y: -425 });
  const t = ease(f, 0, grab);
  const bulb: V3 = f < grab ? [0.9 - t * (0.9 - hand[0]), 2.6 - t * (2.6 - hand[1] - 0.1), 0.3 - t * (0.3 - hand[2])] : [hand[0], hand[1] + 0.1, hand[2]];
  const c = move(cam([0.3, 1.05, 2.9], [0.15, 1.5, 0], 44), cam([0.25, 1.05, 2.6], [0.15, 1.55, 0], 42), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={HEAD} acts={[edison(f, f >= grab ? 'grin' : 'pense', { tilt: f >= grab ? 8 : -6, hands: f >= grab - 6 ? { l: { x: -64, y: -150 }, r: { x: 88, y: -425 } } : { l: { x: -64, y: -150 }, r: { x: 70, y: -200 } }, look: { x: 8, y: -12 } })]}>
      <Billes f={f} release={-60} />
      <Ampoule at={bulb} on={1.2} s={2.4} />
      <pointLight position={bulb} intensity={3} distance={3} decay={2} color="#ffd070" />
    </Lab>
  );
};

// ===== L4 — l'hypnagogie : le fauteuil flotte dans un ciel violet plein d'idées
const Dream: React.FC<{ c: CamSpec; f: number; swirl?: number; images?: number; dark?: number; acts?: Act[]; children?: React.ReactNode; post?: PostSettings }> = ({ c, f, swirl, images, dark, acts = [], children, post }) => (
  <Scene3D cam={c} post={{ ...DREAM, focus: dist(c.pos, HEAD), ...post }} env={0.2}>
    <Reve frame={f} swirl={swirl} images={images} dark={dark} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const floatSeat = (f: number): V3 => [SEAT[0], SEAT[1] + Math.sin((f / 30) * 0.9) * 0.05, SEAT[2]];

const Flou: React.FC<ShotProps> = ({ f, d }) => {
  const a = 0.35 + ease(f, 0, d) * 0.5;
  const c = cam([Math.sin(a) * 3.4, 1.5, Math.cos(a) * 3.4], [0, 1.0, 0], 46);
  return (
    <AbsoluteFill>
      <Dream c={c} f={f} swirl={0.6} acts={[edison(f, 'reve', { at: floatSeat(f), tilt: 16, face: undefined, hands: { l: { x: -95, y: -130 }, r: { x: 95, y: -130 } } })]} />
      <Zzz c={c} at={[0.3, HEAD[1] + 0.32, 0]} f={f} />
    </AbsoluteFill>
  );
};

// « les pensées partent dans tous les sens » : le tourbillon s'emballe, la caméra penche
const Pensees: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.8, 1.3, 3.6], [0, 1.05, 0], 46, -8), cam([0.8, 1.4, 3.3], [0, 1.05, 0], 44, 8), ease(f, 0, d));
  return <Dream c={c} f={f + 400} swirl={3.2} acts={[edison(f, 'inquiet', { at: floatSeat(f), tilt: Math.sin(f / 6) * 18, face: undefined, hands: { l: { x: -95, y: -130 }, r: { x: 95, y: -130 } } })]} />;
};

// « et où des images arrivent toutes seules » : des tableaux surgissent autour de lui
const Images: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.5, 3.4], [0, 1.15, 0], 46), cam([0, 1.6, 4.4], [0, 1.1, 0], 48), ease(f, 0, d));
  return <Dream c={c} f={f + 800} swirl={1} images={lin(f, 4, d - 6)} acts={[edison(f, 'reve', { at: floatSeat(f), tilt: 12, face: undefined, hands: { l: { x: -95, y: -130 }, r: { x: 95, y: -130 } } })]} />;
};

// ===== L5 — « Ça a un nom : l'hypnagogie. »
const Nom: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(5, 'l’hypnagogie');
  const c = move(cam([0, 2.6, 4.2], [0, 1.0, 0], 46), cam([0, 2.9, 5.0], [0, 1.0, 0], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Dream c={c} f={f + 1200} swirl={1.2} images={1} acts={[edison(f, 'reve', { at: floatSeat(f), tilt: 12, face: undefined, hands: { l: { x: -95, y: -130 }, r: { x: 95, y: -130 } } })]} />
      <Card k={pop(f, at - 2)} text="L’HYPNAGOGIE" sub="entre l’éveil et le sommeil" y={300} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Et Edison n'était pas le seul » : de retour au labo, il lance un regard en coin
const PasLeSeul: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.32, 2.6], [0, 1.15, 0], 40), cam([0.5, 1.32, 2.3], [0.15, 1.18, 0], 40), ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={HEAD} acts={[edison(f, 'malin', { look: { x: 14, y: 0 }, tilt: 12 })]}>
      <Billes f={f} />
    </Lab>
  );
};

// Dalí dans son fauteuil, une grosse clé dans la main droite, au-dessus d'une assiette retournée
const DSEAT: V3 = [DALI_CHAIR[0], ARM_DY, DALI_CHAIR[2] + 0.02];
const DHEAD: V3 = [DSEAT[0], ARM_DY + HEAD_UP, DSEAT[2]];
const DALI_HANDS = { l: { x: -64, y: -150 }, r: { x: 162, y: -150 } };
const keyAt = handWorld(DSEAT, 1.6, 0, DALI_HANDS.r);
const Studio: React.FC<{ c: CamSpec; f: number; focus?: V3; expr: Act['expr']; post?: PostSettings; children?: React.ReactNode; extra?: Partial<Act> }> = ({ c, f, focus = DHEAD, expr, post, children, extra }) => (
  <Scene3D cam={c} post={{ ...WARM, saturation: 0.3, focus: dist(c.pos, focus), ...post }} env={0.4}>
    <Atelier frame={f} />
    <Cast acts={[{ who: 'dali', at: DSEAT, h: 1.6, expr, seed: 3, face: 0, hands: DALI_HANDS, light: 1, pose: 'assis', ...extra }]} f={f} looks={LOOKS} />
    <Cle at={[keyAt[0], keyAt[1] - 0.08, keyAt[2]]} rot={[0, 0.3, Math.sin(f / 12) * 0.06]} s={1.2} />
    <Assiette at={[keyAt[0], 0.002, keyAt[2]]} flip r={0.2} />
    {children}
  </Scene3D>
);

const Dali: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.8, 1.55, 4.75], [0.2, 1.05, 0], 46), cam([0.6, 1.5, 4.3], [0.2, 1.05, 0.2], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Studio c={c} f={f} expr="malin" extra={{ look: { x: -6, y: 0 }, tilt: -10 }} />
      <NameTag k={pop(f, 5)} name="SALVADOR DALÍ" role="peintre" />
    </AbsoluteFill>
  );
};

// « avec une grosse clé, au-dessus d'une assiette » : gros plan
const CleShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([keyAt[0] + 0.7, 0.95, keyAt[2] + 1.5], [keyAt[0], 0.35, keyAt[2]], 38), cam([keyAt[0] + 0.55, 0.8, keyAt[2] + 1.25], [keyAt[0], 0.32, keyAt[2]], 36), ease(f, 0, d));
  return <Studio c={c} f={f} focus={[keyAt[0], 0.3, keyAt[2]]} expr="reve" extra={{ tilt: 16 }} post={{ focusRange: 0.8 }} />;
};

// ===== L7 — « Une lubie d'artistes ? » : Dalí, impassible, la moustache au garde-à-vous
const Lubie: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.0, 1.42, DSEAT[2] + 2.3], [0, DHEAD[1] - 0.12, DHEAD[2]], 40), cam([0.0, 1.42, DSEAT[2] + 1.9], [0, DHEAD[1] - 0.1, DHEAD[2]], 38), ease(f, 0, d));
  return <Studio c={c} f={f} expr={f < d * 0.5 ? 'blase' : 'malin'} extra={{ look: { x: 0, y: 4 }, tilt: f < d * 0.5 ? 0 : -14 }} />;
};

// « En 2021, des chercheurs parisiens… » : l'Institut du cerveau, au crépuscule
const Paris: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2, 7, 30], [0, 7, -6], 50), cam([1, 4, 24], [0, 7.5, -6], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={{ ...COOL, bloom: 1.1, saturation: 0.25 }} env={0.3}>
        <Exterieur />
      </Scene3D>
      <Card k={pop(f, 4)} text="PARIS · 2021" y={240} rot={2} />
    </AbsoluteFill>
  );
};

// Une scène dans la salle de sommeil
const Lab21: React.FC<{ c: CamSpec; f: number; focus?: V3; lights?: number; stade?: Stade; astuce?: boolean; acts?: Act[]; post?: PostSettings; children?: React.ReactNode }> = ({ c, f, focus, lights = 1, stade, astuce, acts = [], post, children }) => (
  <Scene3D cam={c} post={{ ...COOL, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.25 + lights * 0.15}>
    <Salle lights={lights} stade={stade} astuce={astuce} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const chercheurs = (expr: Act['expr'], extra: Partial<Act> = {}): Act[] => [
  { who: 'chercheuse', at: [0.5, 0, 1.6], h: 1.6, expr, seed: 4, gest: 'explique', talk: true, tilt: 8, ...extra },
  { who: 'chercheur', at: [-0.55, 0, 1.2], h: 1.65, expr: 'pense', seed: 9, gest: 'menton', tilt: -12, ...extra },
];

const Chercheurs: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.5, 5.6], [0, 1.1, 1], 46), cam([0, 1.45, 5.0], [0, 1.1, 1], 44), ease(f, 0, d));
  return <Lab21 c={c} f={f} focus={[0, 1.2, 1.4]} post={{ focusRange: 3 }} acts={chercheurs('malin')} />;
};

// ===== L8 — « À l'Institut du cerveau, ils donnent à 103 volontaires… » : la file d'attente devant l'entrée
const FILE: V3[] = Array.from({ length: 14 }, (_, i) => [((i % 2) - 0.5) * 0.9 + Math.sin(i) * 0.15, 0, -3.2 + Math.floor(i / 2) * 1.25]);
const File: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(8, '103');
  const c = move(cam([2.2, 2.6, 10.5], [0, 1.3, -1], 44), cam([1.8, 2.3, 9.2], [0, 1.3, -1.5], 42), ease(f, 0, d));
  const vol = ['volontaire', 'volontaire2', 'volontaire3'];
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={{ ...COOL, bloom: 1.1, focus: dist(c.pos, [0, 1.2, 3]), focusRange: 6 }} env={0.3}>
        <Exterieur />
        <Cast acts={FILE.map((p, i) => ({ who: vol[i % 3], at: p, h: 1.5 + (i % 3) * 0.06, expr: (['joie', 'neutre', 'pense', 'blase', 'gene', 'malin'] as const)[i % 6], tilt: ((i * 7) % 5 - 2) * 6, gest: i % 5 === 2 ? 'hanches' : i % 5 === 4 ? 'menton' : undefined, seed: i + 1, look: { x: (i % 2 ? -6 : 6), y: 0 } }))} f={f} looks={LOOKS} />
      </Scene3D>
      <Card k={pop(f, at - 2)} text="103 VOLONTAIRES" y={260} />
    </AbsoluteFill>
  );
};

// « des suites de chiffres à résoudre… » : un volontaire devant l'écran, perplexe
const Chiffres: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.5, 1.4, 1.9], [-1.25, 1.15, -1.0], 42), cam([-0.6, 1.38, 1.6], [-1.3, 1.15, -1.0], 40), ease(f, 0, d));
  return <Lab21 c={c} f={f} focus={EXO_SCREEN} post={{ focusRange: 1.5 }} acts={[{ who: 'volontaire', at: [-1.0, 0, -0.75], h: 1.55, expr: f < d * 0.5 ? 'pense' : 'inquiet', seed: 1, gest: f < d * 0.5 ? 'menton' : 'tete', tilt: -12, look: { x: -12, y: 0 } }]} />;
};

// « avec une astuce cachée… » : gros plan sur l'écran, l'astuce s'allume
const Astuce: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(8, 'cachée');
  const c = move(cam([EXO_SCREEN[0] + 0.12, EXO_SCREEN[1] + 0.05, EXO_SCREEN[2] + 2.6], EXO_SCREEN, 36), cam([EXO_SCREEN[0] + 0.06, EXO_SCREEN[1] + 0.03, EXO_SCREEN[2] + 2.3], EXO_SCREEN, 36), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Lab21 c={c} f={f} astuce={f >= at} focus={EXO_SCREEN} post={{ focusRange: 0.6 }} />
      <Bam k={pop(f, at + 4)} text="ASTUCE !" x={560} y={560} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Puis ils les font se reposer vingt minutes, les yeux fermés… » : la lumière baisse
const VSEAT: V3 = [0, ARM_DY, 0.02];
const VHEAD: V3 = [0, ARM_DY + HEAD_UP * (1.55 / 1.6), 0.02];
// mains par-dessus les accoudoirs du fauteuil club (à ±0,5 m)
const VOL_HANDS = { l: { x: -150, y: -128 }, r: { x: 150, y: -128 } };
const vol = (f: number, expr: Act['expr'], extra: Partial<Act> = {}): Act => ({ who: 'volontaire', at: VSEAT, h: 1.55, expr, seed: 1, face: 0, hands: VOL_HANDS, light: 1, pose: 'assis', ...extra });
const objAt = handWorld(VSEAT, 1.55, 0, VOL_HANDS.r);
const Objet: React.FC<{ y?: number }> = ({ y = 0 }) => (
  <mesh position={[objAt[0], objAt[1] - 0.04 + y, objAt[2]]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.12, 20]} /><meshStandardMaterial color="#d8dde4" roughness={0.3} metalness={0.2} /></mesh>
);
const Repos: React.FC<ShotProps> = ({ f, d, cue }) => {
  const close = cue(9, 'fermés');
  const lights = 1 - ease(f, 4, 30) * 0.85;
  const c = move(cam([0.4, 1.4, 3.9], [0.2, 1.0, 0], 44), cam([0.3, 1.35, 3.4], [0.2, 1.0, 0], 42), ease(f, 0, d));
  return (
    <Lab21 c={c} f={f} lights={lights} focus={VHEAD} acts={[vol(f, f >= close ? 'endormi' : 'blase', { tilt: f >= close ? 12 : 0 }), { who: 'chercheuse', at: [0.85, 0, 1.2], h: 1.6, expr: 'clin', seed: 4, gest: f < 30 ? 'montreD' : undefined, tilt: 10 }]}>
      <Objet />
    </Lab21>
  );
};

// « un objet dans la main » : gros plan
const ObjetShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([objAt[0] + 0.5, objAt[1] + 0.3, 1.1], [objAt[0] - 0.05, objAt[1], 0], 36), cam([objAt[0] + 0.4, objAt[1] + 0.2, 0.85], [objAt[0] - 0.05, objAt[1] - 0.02, 0], 32), ease(f, 0, d));
  return (
    <Lab21 c={c} f={f} lights={0.15} focus={objAt} post={{ focusRange: 0.6, bokeh: 6 }} acts={[vol(f, 'endormi', { tilt: 12 })]}>
      <Objet />
    </Lab21>
  );
};

// « Comme Edison. » : même cadrage, chez Edison
const Comme: React.FC<ShotProps> = (p) => <Bille1 {...p} />;

// ===== L10 — « Résultat : ceux qui ont somnolé… » : réveil, l'ampoule s'allume
const Resultat: React.FC<ShotProps> = ({ f, d }) => {
  const k = ease(f, 8, 24);
  const c = move(cam([0.3, 1.3, 3.2], [0, 1.4, 0], 44), cam([0.2, 1.3, 2.8], [0, 1.45, 0], 42), ease(f, 0, d));
  return (
    <Lab21 c={c} f={f} lights={0.15 + k * 0.85} stade="n1" focus={VHEAD} acts={[vol(f, k > 0.3 ? 'grin' : 'endormi', { tilt: k > 0.3 ? -6 : 12, hands: k > 0.3 ? { l: { x: -125, y: -405 }, r: { x: 125, y: -405 } } : VOL_HANDS })]}>
      {k > 0.3 && <Ampoule at={[0, VHEAD[1] + 0.62, 0.1]} on={1.4 * k} s={3.2} />}
      {k > 0.3 && <pointLight position={[0, VHEAD[1] + 0.62, 0.3]} intensity={4 * k} distance={3} decay={2} color="#ffd070" />}
    </Lab21>
  );
};

// Studio du graphique
const Chart: React.FC<{ c: CamSpec; f: number; grow: [number, number, number]; pk: [number, number, number]; labelOn?: [boolean, boolean, boolean]; children?: React.ReactNode }> = ({ c, f, grow, pk, labelOn, children }) => (
  <AbsoluteFill>
    <Scene3D cam={c} post={{ ...COOL, bloom: 1, saturation: 0.3, vignette: 0.9 }} env={0.3}>
      <Graphique grow={grow} frame={f} labelOn={labelOn} pk={pk} />
    </Scene3D>
    {children}
  </AbsoluteFill>
);

// « trois fois plus de chances » : les deux premières colonnes montent, ×3
const Fois3: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.55, 1.7, 7.6], [-0.55, 1.2, 0], 44), cam([-0.55, 1.6, 7.0], [-0.55, 1.2, 0], 42), ease(f, 0, d));
  const g = ease(f, 0, 30);
  return (
    <Chart c={c} f={f} grow={[g, g, 0]} pk={[0, 0, 0]}>
      <Bam k={pop(f, 10)} text="× 3" x={760} y={520} rot={-6} />
    </Chart>
  );
};

// « 83 %… contre 30 % »
const B83: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.2, 2.0, 5.6], [-1.0, 1.5, 0], 42), cam([-1.0, 2.0, 5.0], [-0.9, 1.5, 0], 40), ease(f, 0, d));
  return <Chart c={c} f={f} grow={[0.4 + ease(f, 0, 22) * 0.6, 1, 0]} pk={[pop(f, 2), 0, 0]} labelOn={[true, false, false]} />;
};
const B30: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.6, 1.8, 7.4], [-0.55, 1.2, 0], 44), cam([-0.4, 1.8, 7.0], [-0.45, 1.2, 0], 44), ease(f, 0, d));
  return <Chart c={c} f={f} grow={[1, 1, 0]} pk={[1, pop(f, 6), 0]} />;
};

// ===== L12 — « Mais ceux qui ont glissé dans un sommeil plus profond… » : sommeil lourd, tracés lents
const Profond: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.5, 1.6, 3.9], [0, 0.95, 0], 44, 4), cam([0.3, 1.3, 3.4], [0, 0.95, 0], 42, 8), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Lab21 c={c} f={f} lights={0.05} stade="n2" focus={VHEAD} acts={[vol(f, 'endormi', { lean: 6, tilt: 30, hands: { l: { x: -150, y: -105 }, r: { x: 150, y: -105 } } })]} />
      <Zzz c={c} at={[0.35, VHEAD[1] + 0.3, 0]} f={f} />
    </AbsoluteFill>
  );
};

// « …ont perdu l'avantage : 14 % seulement. »
const B14: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(12, '14');
  const c = shaken(move(cam([0.0, 2.2, 11.6], [0.0, 1.2, 0], 44), cam([0.0, 2.0, 10.8], [0.0, 1.15, 0], 42), ease(f, 0, d)), f, at, 0.05, 12);
  return <Chart c={c} f={f} grow={[1, 1, ease(f, at - 6, at + 10)]} pk={[1, 1, pop(f, at)]} />;
};

// ===== L13 — « Le secret, c'est de s'endormir… juste un tout petit peu. » : le labo au soleil couchant
const Secret: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.6, 1.4, 3.6], [0, 1.1, 0], 44), cam([-0.3, 1.32, 2.7], [0, 1.15, 0], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} soir bulbs={0.4} focus={HEAD} acts={[edison(f, f < d * 0.4 ? 'reve' : 'clin', { tilt: f < d * 0.4 ? 14 : -8 })]}>
        <Billes f={f} />
      </Lab>
    </AbsoluteFill>
  );
};

// ===== L14 — « Alors la prochaine fois que tu bloques sur un problème… » : « toi », la nuit
const TOI: V3 = [CHAMBRE_DESK[0], 0.1, CHAMBRE_DESK[2] - 0.38];
const Nuit: React.FC<{ c: CamSpec; f: number; act: Act; children?: React.ReactNode }> = ({ c, f, act, children }) => (
  <Scene3D cam={c} post={{ ...WARM, saturation: 0.2, focus: dist(c.pos, [TOI[0], 1.2, TOI[2]]), focusRange: 1.6 }} env={0.15}>
    <Chambre />
    <Cast acts={[act]} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Toi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.35, 1.5, 1.9], [0, 1.05, -1.7], 44), cam([0.25, 1.45, 1.5], [0, 1.05, -1.7], 42), ease(f, 0, d));
  return <Nuit c={c} f={f} act={{ who: 'toi', at: TOI, h: 1.55, expr: f < d * 0.5 ? 'blase' : 'inquiet', seed: 2, gest: f < d * 0.5 ? 'menton' : 'tete', tilt: -14, pose: 'assis' }} />;
};

// « fais comme Thomas Edison » : il brandit une bille d'acier, une assiette posée sur le bureau
const ToiBille: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.25, 1.45, 1.8], [0, 1.15, -1.7], 42), cam([-0.2, 1.42, 1.45], [0, 1.15, -1.7], 40), ease(f, 0, d));
  const hand = { x: 105, y: -335 };
  const yaw = Math.atan2(c.pos[0] - TOI[0], c.pos[2] - TOI[2]);
  const b = handWorld([TOI[0], TOI[1], TOI[2]], 1.55, yaw, hand, 0.08);
  return (
    <Nuit c={c} f={f} act={{ who: 'toi', at: TOI, h: 1.55, expr: 'malin', seed: 2, hands: { l: { x: -50, y: -175 }, r: hand }, look: { x: 10, y: -8 }, tilt: 10, pose: 'assis' }}>
      <Bille at={b} r={0.05} />
      <Assiette at={[-0.45, 0.79, CHAMBRE_DESK[2] + 0.2]} r={0.14} />
    </Nuit>
  );
};

// « une sieste… avec une bille d'acier dans chaque main. » : retour au cadrage de l'accroche (boucle)
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.4, 3.4], [0.45, 1.12, -1], 41), OUV_A, ease(f, 0, d));
  return (
    <Lab c={c} f={f} focus={HEAD} acts={[edison(f, 'blase', { tilt: Math.min(14, f / 3) }), ...assistants('rire', true)]}>
      <Billes f={f} />
    </Lab>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, bille: Bille1, assiettes: Assiettes, deux: Deux, endort: Endort, chute: Chute, bang: Bang, sursaut: Sursaut,
  pourquoi: Pourquoi, explique: Explique, attraper: Attraper, flou: Flou, pensees: Pensees, images: Images, nom: Nom,
  pasleseul: PasLeSeul, dali: Dali, cle: CleShot, lubie: Lubie, paris: Paris, chercheurs: Chercheurs, file: File,
  chiffres: Chiffres, astuce: Astuce, repos: Repos, objet: ObjetShot, comme: Comme, resultat: Resultat, fois3: Fois3,
  b83: B83, b30: B30, profond: Profond, b14: B14, secret: Secret, toi: Toi, toibille: ToiBille, boucle: Boucle,
};
