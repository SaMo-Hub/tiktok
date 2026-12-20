import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C } from '../../lib/theme';
import { Cam, V3, lerpCam, project } from '../../lib/camera';
import { pop, prog } from '../../lib/anim';
import { FONT } from '../../ui/fonts';
import type { ShotProps } from '../agloe/shots';
import { Egout, EgoutRat } from './Egout';
import { FERME_CAM, Ferme } from './Ferme';
import { CastMember, Guichet } from './Guichet';
import { RUE_CAM } from './PlanRue';
import { Rue, StreetCast } from './Rue';
import { Tableau } from './Tableau';
import { BASE_CAM, BASKET, CLERK_HIP, DESK_Y, HUNTER_HIP, LEDGER, onDesk } from './world';

// Les plans de l'épisode 2. Même contrat que l'épisode 1 : image courante (f), durée (d),
// et cue(ligne, mot) qui donne l'image d'un mot de la voix, relative au plan.

type Rat = { at: V3; tail: 'full' | 'stub' | 'none'; mood?: 'neutre' | 'sournois' | 'choc'; flip?: boolean; size?: number };

const lerp3 = (a: V3, b: V3, t: number): V3 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
// Petit sautillement de rat qui trottine
const hop = (f: number, seed: number) => Math.abs(Math.sin((f + seed * 7) / 2.6)) * 3;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

// Légère secousse après un impact
const shake = (f: number, at: number, amp = 14) => {
  const t = f - at;
  if (t < 0 || t > 10) return { x: 0, y: 0 };
  const k = amp * (1 - t / 10);
  return { x: Math.sin(t * 2.7) * k, y: Math.cos(t * 3.3) * k * 0.6 };
};
const Shaken: React.FC<{ s: { x: number; y: number }; children: React.ReactNode }> = ({ s, children }) => (
  <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) scale(1.03)` }}>{children}</AbsoluteFill>
);

// Carton de lieu et de date
const Card: React.FC<{ k: number; text: string; sub?: string; y?: number }> = ({ k, text, sub, y = 230 }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0',
        background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 34px 12px', textAlign: 'center',
        boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT,
      }}
    >
      <div style={{ fontWeight: 1000, fontSize: 70, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>{text}</div>
      {sub && <div style={{ fontWeight: 800, fontSize: 38, color: '#B0322A' }}>{sub}</div>}
    </div>
  );

// Pièce d'un cent indochinois, percée au centre, qui surgit à l'écran
const CentCoin: React.FC<{ k: number; x: number; y: number; r?: number }> = ({ k, x, y, r = 120 }) =>
  k <= 0 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${(1 - Math.min(1, k)) * 90})`}>
        <circle r={r + 10} fill="#000" opacity={0.25} cy={14} />
        <circle r={r} fill="#C98543" stroke={C.ink} strokeWidth={10} />
        <circle r={r * 0.8} fill="none" stroke="#9A5E28" strokeWidth={6} />
        <circle r={r * 0.2} fill="#2A1D17" />
        <text y={-r * 0.36} fontFamily={FONT} fontWeight={1000} fontSize={r * 0.34} fill="#5A2C12" textAnchor="middle">1 CENT</text>
        <text y={r * 0.6} fontFamily={FONT} fontWeight={900} fontSize={r * 0.24} fill="#5A2C12" textAnchor="middle">1902</text>
      </g>
    </svg>
  );

// Ciseaux qui coupent (coup sec)
const Scissors: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => {
  if (k <= 0 || k > 1.6) return null;
  const open = Math.max(0, 1 - k * 1.6) * 28;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(1.6)`} opacity={k > 1.2 ? (1.6 - k) / 0.4 : 1}>
        {[1, -1].map((s) => (
          <g key={s} transform={`rotate(${s * open})`}>
            <path d={`M 0 0 L 90 ${s * 8} L 0 ${s * 16} Z`} fill="#D9DDE3" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={-40} cy={s * 22} r={22} fill="none" stroke="#C8141C" strokeWidth={12} />
          </g>
        ))}
        <circle r={6} fill={C.ink} />
        {k > 0.5 && [0, 1, 2].map((i) => <line key={i} x1={100} y1={(i - 1) * 24} x2={130} y2={(i - 1) * 36} stroke="#FFF" strokeWidth={8} strokeLinecap="round" />)}
      </g>
    </svg>
  );
};

const HUNTER_FAR: StreetCast = { who: 'chasseur', at: { x: -44, y: 0, z: 330 }, rotate: 4, expr: 'sournois', hands: { r: { x: 22, y: 118, z: 328 } }, holdTails: true, seed: 1 };
const HERO: Rat = { at: { x: 12, y: 0, z: 74 }, tail: 'stub', mood: 'sournois' };

// Rats qui sortent de la bouche d'égout, un par un à partir de `at`
const fromGrate = (f: number, at: number, spots: V3[], gap = 4): Rat[] =>
  spots.map((p, i) => {
    const k = clamp01((f - at - i * gap) / 8);
    return { at: { ...p, y: -22 * (1 - k) + (k >= 1 ? hop(f, i) * 0.3 : 0) }, tail: 'full' as const, flip: i % 2 === 1 };
  }).filter((_, i) => f >= at + i * gap);

// 1. Accroche : au ras du sol, le rat sans queue ; sur « et elle… plus de rats », ça grouille
const Accroche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam(RUE_CAM, { x: 4, y: 9, z: 16, pitch: -9, f: 1000 }, prog(f, 0, d));
  const extra = fromGrate(f, cue(0, 'et'), [{ x: -14, y: 0, z: 70 }, { x: 32, y: 0, z: 72 }, { x: -2, y: 0, z: 92 }, { x: 24, y: 0, z: 96 }, { x: -24, y: 0, z: 84 }], 3);
  const more = fromGrate(f, cue(0, 'plus'), [{ x: 40, y: 0, z: 110 }, { x: -36, y: 0, z: 104 }, { x: 8, y: 0, z: 120 }], 2);
  return <Rue c={c} frame={f} cast={[HUNTER_FAR]} rats={[HERO, ...extra, ...more]} />;
};

// 2. Hanoï, 1902 : la rue vue de haut, carton de date
const Hanoi: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: 0, y: 230, z: -160, pitch: 9, f: 1000 }, { x: 0, y: 210, z: -60, pitch: 8, f: 1000 }, prog(f, 0, d));
  const walk = prog(f, 0, d, (t) => t);
  return (
    <AbsoluteFill>
      <Rue
        c={c}
        frame={f}
        eyes={false}
        cast={[
          { who: 'chasseur', at: { x: -50, y: 0, z: 360 - walk * 60 }, rotate: Math.sin(f / 4) * 4, expr: 'neutre', seed: 1 },
          { who: 'fonctionnaire', at: { x: 60, y: 0, z: 520 - walk * 50 }, rotate: Math.sin(f / 4 + 1) * 4, expr: 'neutre', seed: 2 },
        ]}
      />
      <Card k={pop(f, 4)} text="HANOÏ · 1902" sub="Indochine française" />
    </AbsoluteFill>
  );
};

// 3. Des égouts tout neufs : travelling dans la galerie
const Egouts: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: -20, y: 60, z: -30, pitch: 2, f: 900 }, { x: 10, y: 60, z: 120, pitch: 2, f: 900 }, prog(f, 0, d));
  return <Egout c={c} frame={f} id="egouts" />;
};

// 4. Les rats adorent : ils accourent par la galerie, cœurs au-dessus d'eux
const Adorent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: 0, y: 50, z: 0, pitch: 0, f: 900 }, { x: 0, y: 46, z: 40, pitch: 0, f: 900 }, prog(f, 0, d));
  const lanes = [[-74, 900], [70, 1000], [-56, 1150], [84, 1250], [-80, 1400], [60, 1500]];
  const rats: EgoutRat[] = lanes.map(([x, z0], i) => {
    const z = z0 - (f + 10) * (24 + i * 2);
    return { at: { x, y: hop(f, i), z: Math.max(150 + i * 30, z) }, tail: 'full', flip: x > 0 };
  });
  const hearts = rats.slice(0, 4).map((r, i) => ({ at: { ...r.at, y: 30 }, k: clamp01((f - cue(2, 'adorent') - i * 3) / 14) * 1.6 }));
  return <Egout c={c} frame={f} rats={rats} hearts={hearts} id="adorent" />;
};

// 5. Jusque dans les maisons : un rat surgit derrière l'assiette
const Maison: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: 0, y: 160, z: 50, pitch: 26, f: 1300 }, { x: -4, y: 150, z: 80, pitch: 24, f: 1300 }, prog(f, 0, d));
  const at = cue(2, 'maisons');
  const k = clamp01((f - at + 4) / 6);
  const s = shake(f, at + 2, 10);
  return (
    <Shaken s={s}>
      <Guichet
        c={c}
        frame={f}
        room="maison"
        id="maison"
        focus={onDesk(0, 160)}
        cast={[{ who: 'fonctionnaire', hip: { x: 0, y: 40, z: 268 }, expr: f >= at ? 'choc' : 'joie', hands: f >= at ? { l: { x: -40, y: 140, z: 240 }, r: { x: 40, y: 140, z: 240 } } : { l: onDesk(-24, 196, 1), r: onDesk(22, 196, 1) } }]}
        rat={k > 0 ? { at: onDesk(-8, 170, -16 * (1 - k)), tail: 'full', mood: 'neutre' } : null}
      />
    </Shaken>
  );
};

// 6. La peste : la rue s'assombrit, les rats envahissent, l'affiche tombe
const Peste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: -30, y: 150, z: -100, pitch: 5, f: 1000 }, { x: -40, y: 130, z: 0, pitch: 4, f: 1000 }, prog(f, 0, d));
  const rats: Rat[] = Array.from({ length: 10 }, (_, i) => {
    const x = ((i * 47) % 220) - 110;
    const z = 520 + (i % 5) * 90 - f * (6 + (i % 3));
    return { at: { x, y: hop(f, i), z: Math.max(120 + i * 25, z) }, tail: 'full' as const, flip: x > 0 };
  });
  const at = cue(3, 'peste');
  return (
    <Shaken s={shake(f, at, 12)}>
      <Rue c={c} frame={f} eyes={false} rats={rats} night={prog(f, 0, 30)} peste={pop(f, at - 2)} id="peste" />
    </Shaken>
  );
};

// Distribution du guichet : le fonctionnaire et le chasseur
const pair = (clerk: Partial<CastMember> = {}, hunter: Partial<CastMember> = {}): CastMember[] => [
  { who: 'fonctionnaire', hip: CLERK_HIP, rotate: 6, expr: 'blase', look: { x: 6, y: 8 }, hands: { l: onDesk(LEDGER.x - 20, LEDGER.z + 4, 1) }, pen: { hand: { x: LEDGER.x + 2, y: DESK_Y + 16, z: LEDGER.z + 12 }, tip: onDesk(LEDGER.x + 12, LEDGER.z + 2, 0.4) }, ...clerk },
  { who: 'chasseur', hip: HUNTER_HIP, rotate: -8, expr: 'sournois', look: { x: -4, y: 2 }, hands: { l: onDesk(34, 196, 2), r: { x: 50, y: 124, z: 214 } }, holdTails: true, seed: 1, ...hunter },
];
const POSTER_CAM: Cam = { x: 5, y: 157, z: 190, pitch: 0, f: 1300 };

// 7. La grande chasse : on avance vers l'affiche, la pièce d'un cent surgit
const Chasse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam(BASE_CAM, POSTER_CAM, prog(f, 0, Math.min(d, 50)));
  return (
    <AbsoluteFill>
      <Guichet c={c} frame={f} focus={{ x: 5, y: 157, z: 360 }} spot={0.6} id="chasse" />
      <CentCoin k={pop(f, cue(4, 'centime') - 2)} x={790} y={1060} />
    </AbsoluteFill>
  );
};

// 8. Plus de vingt mille : le registre vu du dessus, le compteur s'emballe
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const Compte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const target = { x: LEDGER.x + 13, y: DESK_Y, z: LEDGER.z };
  const c = lerpCam({ x: target.x, y: DESK_Y + 120, z: target.z, pitch: 90, f: 1300 }, { x: target.x, y: DESK_Y + 80, z: target.z, pitch: 90, f: 1300 }, prog(f, 0, d));
  const t = prog(f, cue(5, 'Un'), cue(5, 'mille') + 6, (x) => x * x);
  const n = f >= cue(5, 'mille') + 6 ? 20112 : t * 20112;
  return (
    <Shaken s={shake(f, cue(5, 'mille') + 6, 10)}>
      <Guichet c={c} frame={f} count={fmt(n)} focus={target} spot={0.5} id="compte" />
    </Shaken>
  );
};

const CLERK_FACE: Cam = { x: -34, y: 110, z: 140, pitch: 6, f: 1250 };

// 9. Pas question d'entasser les cadavres : le fonctionnaire grimace
const Cadavres: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ ...CLERK_FACE, z: 110, x: -30 }, CLERK_FACE, prog(f, 0, d));
  return <Guichet c={c} frame={f} cast={pair({ expr: 'grimace', pen: undefined, look: { x: 0, y: 0 }, hands: { l: { x: -60, y: 115, z: 240 }, r: { x: -16, y: 115, z: 240 } } }, { expr: 'neutre', holdTails: false })} focus={{ x: -40, y: 103, z: 268 }} spot={0.9} id="cadavres" />;
};

// 10. Il suffit d'apporter… la queue : le cadrage validé du guichet, sans le rat
const Queue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: 10, y: 170, z: 20, pitch: 30, f: 1300 }, BASE_CAM, prog(f, 0, d));
  const lift = prog(f, cue(6, 'queue') - 8, cue(6, 'queue') + 4);
  const hand = lerp3(onDesk(60, 200, 2), { x: 50, y: 124, z: 214 }, lift);
  return <Guichet c={c} frame={f} cast={pair({}, { expr: lift > 0.5 ? 'sournois' : 'neutre', hands: { l: onDesk(34, 196, 2), r: hand }, holdTails: lift > 0.2 })} id="queue" />;
};

// 11. De drôles de rats… sans queue : les rats traversent, puis gros plan sur le moignon
const SansQueue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(7, 'sans');
  const wide: Cam = { x: -30, y: 24, z: -30, pitch: -6, f: 1000 };
  const closeUp: Cam = { x: 12, y: 18, z: 20, pitch: -2, f: 1000 };
  const c = lerpCam(lerpCam(wide, { ...wide, x: -10 }, prog(f, 0, at)), closeUp, prog(f, at - 6, at + 10));
  const crossing: Rat[] = [0, 1, 2].map((i) => ({ at: { x: 120 - (f - i * 12) * 5, y: hop(f, i), z: 150 + i * 40 }, tail: i === 1 ? 'stub' : 'full', flip: false }));
  return <Rue c={c} frame={f} eyes={false} cast={[HUNTER_FAR]} rats={[{ ...HERO, mood: f >= at ? 'choc' : 'sournois' }, ...crossing.filter((r) => r.at.x > -160)]} />;
};

// 12. La combine : on coupe, on encaisse, on relâche
const Combine: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: -12, y: 40, z: -40, pitch: -2, f: 1000 }, { x: -6, y: 36, z: -10, pitch: -2, f: 1000 }, prog(f, 0, d));
  const cut = cue(8, 'coupe');
  const coin = cue(8, 'centime');
  const free = cue(8, 'relâche');
  const drop = prog(f, free, free + 12);
  const rat: Rat = { at: { x: 14, y: -26 * drop, z: 70 + 6 * drop }, tail: f >= cut + 4 ? 'stub' : 'full', mood: f >= free ? 'choc' : 'neutre', flip: true };
  const p = project(c, { x: 26, y: 6, z: 70 });
  return (
    <AbsoluteFill>
      <Rue
        c={c}
        frame={f}
        eyes={false}
        cast={[{ who: 'chasseur', at: { x: -36, y: 0, z: 150 }, rotate: 2, expr: f >= coin ? 'joie' : 'sournois', hands: { r: f >= cut + 4 ? { x: -6, y: 104, z: 148 } : { x: 2, y: 30, z: 120 } }, holdTails: f >= cut + 4, seed: 1 }]}
        rats={drop < 1 ? [rat] : []}
      />
      <Scissors k={(f - cut + 2) / 10} x={p.x - 60} y={p.y - 20} />
      <CentCoin k={pop(f, coin - 2)} x={800} y={430} r={90} />
    </AbsoluteFill>
  );
};

// 13. Des bébés… avec des queues toutes neuves
const Bebes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: -40, y: 44, z: 40, pitch: 1, f: 950 }, { x: -50, y: 40, z: 80, pitch: 1, f: 950 }, prog(f, 0, d));
  const at = cue(8, 'bébés');
  const babies: EgoutRat[] = [[-96, 236], [-46, 230], [-84, 270], [-30, 262], [-64, 300]].map(([x, z], i) => {
    const k = pop(f, at + i * 3);
    return { at: { x, y: hop(f, i) * 0.6, z }, tail: 'full' as const, size: 0.09 * Math.min(1, k), flip: i % 2 === 0 };
  }).filter((b) => (b.size ?? 0) > 0.005);
  const hearts = [{ at: { x: -70, y: 30, z: 214 }, k: clamp01((f - at + 6) / 18) * 1.6 }];
  const proud = { at: { x: -70, y: 0, z: 210 }, tail: 'stub' as const, mood: (f >= cue(8, 'queues') ? 'sournois' : 'neutre') as 'sournois' | 'neutre' };
  return <Egout c={c} frame={f} rats={[proud, ...babies]} hearts={hearts} id="bebes" />;
};

// 14. Les élevages de rats, à la sortie de la ville
const FermeShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ ...FERME_CAM, z: -120 }, FERME_CAM, prog(f, 0, d));
  const at = cue(9, 'élevages');
  const reveal = prog(f, cue(9, 'découvrent'), at + 10, (t) => t);
  return (
    <Shaken s={shake(f, at, 12)}>
      <Ferme c={c} frame={f} reveal={reveal} inspect={f >= at ? 'choc' : 'neutre'} />
    </Shaken>
  );
};

// 15. Payer pour avoir des rats : le fonctionnaire comprend
const Payer: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: -10, y: 150, z: 60, pitch: 22, f: 1300 }, { x: -16, y: 140, z: 100, pitch: 18, f: 1300 }, prog(f, 0, d));
  const at = cue(10, 'avoir');
  return <Guichet c={c} frame={f} cast={pair({ expr: f >= at ? 'grimace' : 'blase', pen: undefined, hands: { l: onDesk(-60, 200, 1), r: onDesk(-24, 200, 1) } }, { expr: 'sournois' })} focus={BASKET} id="payer" />;
};

// 16. La prime est annulée : tampon sur l'affiche
const Annulee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ ...POSTER_CAM, z: 160 }, { ...POSTER_CAM, z: 180 }, prog(f, 0, d));
  const at = cue(11, 'annulée');
  return (
    <Shaken s={shake(f, at + 2)}>
      <Guichet c={c} frame={f} annule={pop(f, at - 3)} focus={{ x: 5, y: 157, z: 360 }} spot={0.6} id="annulee" />
    </Shaken>
  );
};

// 17. Toujours autant de rats. Sinon plus.
const PlusRats: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: 0, y: 150, z: 10, pitch: 18, f: 1000 }, { x: 0, y: 140, z: 50, pitch: 18, f: 1000 }, prog(f, 0, d));
  const spots: V3[] = Array.from({ length: 14 }, (_, i) => ({ x: ((i * 61) % 200) - 100, y: 0, z: 190 + ((i * 97) % 260) }));
  const base: Rat[] = spots.slice(0, 8).map((p, i) => ({ at: { ...p, y: hop(f, i) }, tail: 'full', flip: i % 2 === 0 }));
  const more: Rat[] = spots.slice(8).map((p, i) => ({ at: { ...p, y: hop(f, i + 8) }, tail: (i % 2 ? 'stub' : 'full') as Rat['tail'], size: 0.16 * Math.min(1, pop(f, cue(11, 'Sinon') + i * 2)) })).filter((r) => (r.size ?? 0) > 0.005);
  return <Rue c={c} frame={f} cast={[{ who: 'fonctionnaire', at: { x: 0, y: 0, z: 330 }, expr: 'choc', seed: 2 }]} rats={[...base, ...more]} />;
};

// 18. L'effet cobra, au tableau
const Cobra: React.FC<ShotProps> = ({ f, d, cue }) => (
  <Tableau
    zoom={interpolate(f, [0, d], [1, 1.06])}
    title={prog(f, cue(12, 'nom'), cue(12, 'cobra') + 10, (t) => t)}
    cobra={prog(f, cue(12, 'cobra'), cue(12, 'cobra') + 30, (t) => t)}
    loop={prog(f, cue(12, 'récompense'), cue(12, 'régler') + 10, (t) => t)}
    strike={0}
    rat={0}
    ratPop={0}
  />
);

// 19. … l'effet rat : l'historien corrige le tableau
const EffetRat: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(13, 'rat');
  return (
    <Shaken s={shake(f, at + 2, 10)}>
      <Tableau
        zoom={interpolate(f, [0, d], [1.06, 1.14])}
        title={1}
        cobra={1}
        loop={1}
        strike={prog(f, cue(13, 'propose'), cue(13, 'propose') + 14, (t) => t)}
        rat={prog(f, at - 2, at + 8, (t) => t)}
        ratPop={pop(f, at + 4)}
      />
    </Shaken>
  );
};

// 20. Retour exact au cadrage de l'accroche : la vidéo boucle
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: -20, y: 40, z: -60, pitch: -4, f: 1000 }, RUE_CAM, prog(f, 0, d - 1));
  return <Rue c={c} frame={f} cast={[HUNTER_FAR]} rats={[HERO]} />;
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche,
  hanoi: Hanoi,
  egouts: Egouts,
  adorent: Adorent,
  maison: Maison,
  peste: Peste,
  chasse: Chasse,
  compte: Compte,
  cadavres: Cadavres,
  queue: Queue,
  'sans-queue': SansQueue,
  combine: Combine,
  bebes: Bebes,
  ferme: FermeShot,
  payer: Payer,
  annulee: Annulee,
  'plus-rats': PlusRats,
  cobra: Cobra,
  'effet-rat': EffetRat,
  boucle: Boucle,
};

