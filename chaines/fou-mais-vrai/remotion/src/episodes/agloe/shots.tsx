import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C } from '../../lib/theme';
import { Cam, V3, lerpCam } from '../../lib/camera';
import { pop, prog } from '../../lib/anim';
import { FONT } from '../../ui/fonts';
import { Bureau, CastMember, penOnAgloe } from './Bureau';
import { Catskills } from './Catskills';
import { Book, EssoMap, GnisCard, Mousetrap, OnDesk, PaperHouse, Stamp } from './props';
import { AGLOE, BASE_CAM, CENTER_HIP, DESK_Y, ERNEST_HIP, OTTO_HIP, agloeWorld, mapWorld, overhead } from './world';

// Les plans de l'épisode. Chaque plan reçoit l'image courante (f), sa durée (d)
// et cue(ligne, mot) qui donne l'image d'un mot de la voix, relative au plan.

export type ShotProps = { f: number; d: number; cue: (line: number, word?: string) => number };

// Têtes (centre approximatif, en tenant compte de l'inclinaison des personnages)
const OTTO_HEAD: V3 = { x: -24, y: 101, z: 268 };
const ERNEST_HEAD: V3 = { x: 28, y: 101, z: 272 };
const faceCam = (h: V3, dist: number, f = 1250): Cam => ({ x: h.x, y: h.y + 6, z: h.z - dist, pitch: 6, f });

// Mains posées au bord du bureau, pour les gros plans (la carte est derrière la caméra)
const rest = (hip: V3) => ({ l: { x: hip.x - 20, y: DESK_Y, z: 226 }, r: { x: hip.x + 20, y: DESK_Y, z: 226 } });
const close = { pen: undefined };

const duo = (o: Partial<CastMember> = {}, e: Partial<CastMember> = {}): CastMember[] => [
  { who: 'otto', hip: OTTO_HIP, rotate: 11, expr: 'sournois', look: { x: 8, y: 6 }, hands: { l: mapWorld(14, 44) }, pen: penOnAgloe(), seed: 0, ...o },
  { who: 'ernest', hip: ERNEST_HIP, rotate: -9, expr: 'joie', hands: { l: mapWorld(63, 24), r: mapWorld(90, 12) }, seed: 1, ...e },
];

// Légère secousse après un impact (tampon, tapette)
const shake = (f: number, at: number, amp = 14) => {
  const t = f - at;
  if (t < 0 || t > 10) return { x: 0, y: 0 };
  const k = amp * (1 - t / 10);
  return { x: Math.sin(t * 2.7) * k, y: Math.cos(t * 3.3) * k * 0.6 };
};

const Shaken: React.FC<{ s: { x: number; y: number }; children: React.ReactNode }> = ({ s, children }) => (
  <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) scale(1.03)` }}>{children}</AbsoluteFill>
);

// Étiquette de nom accrochée sous un personnage
const NameTag: React.FC<{ k: number; name: string; role: string; x: number; y: number; rot: number }> = ({ k, name, role, x, y, rot }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0',
      background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center',
      boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT,
    }}
  >
    <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
    <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A' }}>{role}</div>
  </div>
);

// 1. Accroche : le cadrage validé, AGLOE s'écrit pendant « dessiner une ville »
const Accroche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam(BASE_CAM, { x: 6, y: 152, z: 74, pitch: 33, f: 1300 }, prog(f, 0, d));
  const reveal = prog(f, cue(0, 'dessiner'), cue(0, 'qui'), (t) => t);
  return <Bureau c={c} frame={f} cast={duo()} reveal={reveal} />;
};

// 2. Plan large : années 1920, l'atelier
const Annees: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: -40, y: 190, z: -40, pitch: 22, f: 1150 }, { x: 30, y: 185, z: -20, pitch: 23, f: 1150 }, prog(f, 0, d));
  return <Bureau c={c} frame={f} cast={duo({ expr: 'neutre', look: { x: 6, y: 10 } }, { expr: 'neutre', look: { x: -6, y: 10 } })} reveal={0} />;
};

// 3-4. Gros plans avec étiquettes
const OttoNom: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam(faceCam(OTTO_HEAD, 150), faceCam(OTTO_HEAD, 128), prog(f, 0, d));
  return (
    <AbsoluteFill>
      <Bureau c={c} frame={f} cast={duo({ ...close, expr: 'neutre', look: { x: 0, y: 0 }, hands: rest(OTTO_HIP) }, { expr: 'neutre', look: { x: -10, y: 4 }, hands: rest(ERNEST_HIP) })} reveal={0} focus={OTTO_HEAD} />
      <NameTag k={pop(f, 4)} name="OTTO G. LINDBERG" role="fondateur de General Drafting" x={540} y={210} rot={-3} />
    </AbsoluteFill>
  );
};

const ErnestNom: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam(faceCam(OTTO_HEAD, 128), faceCam(ERNEST_HEAD, 135), prog(f, 0, Math.min(d, 14)));
  return (
    <AbsoluteFill>
      <Bureau c={c} frame={f} cast={duo({ ...close, expr: 'neutre', look: { x: 10, y: 4 }, hands: rest(OTTO_HIP) }, { expr: 'joie', hands: rest(ERNEST_HIP) })} reveal={0} focus={ERNEST_HEAD} />
      <NameTag k={pop(f, 12)} name="ERNEST ALPERS" role="son assistant" x={540} y={210} rot={2} />
    </AbsoluteFill>
  );
};

// 5. Les cartes Esso, vues du dessus
const Esso: React.FC<ShotProps> = ({ f, d }) => {
  const center = mapWorld(48, 36);
  const c = lerpCam(overhead(center, 125), overhead(center, 150), prog(f, 0, d));
  const maps: [V3, number, number][] = [
    [{ x: -26, y: DESK_Y, z: 150 }, -14, 0],
    [{ x: 2, y: DESK_Y, z: 140 }, 5, 6],
    [{ x: 28, y: DESK_Y, z: 152 }, 16, 12],
  ];
  return (
    <Bureau
      c={c}
      frame={f}
      reveal={0}
      id="esso"
      onDesk={maps.map(([at, rot, delay], i) => {
        const k = pop(f, 2 + delay);
        return k > 0 ? <OnDesk key={i} c={c} at={{ ...at, z: at.z + (1 - Math.min(k, 1)) * 30 }} rot={rot} scale={0.6 + 0.4 * k}><EssoMap /></OnDesk> : null;
      })}
    />
  );
};

// 6. Le concurrent qui décalque
const roadPts: [number, number][] = [[0, 47], [20, 43], [40, 37], [AGLOE[0], AGLOE[1]], [72, 29]];
const alongRoad = (t: number): [number, number] => {
  const x = t * (roadPts.length - 1);
  const i = Math.min(roadPts.length - 2, Math.floor(x));
  const k = x - i;
  return [roadPts[i][0] + (roadPts[i + 1][0] - roadPts[i][0]) * k, roadPts[i][1] + (roadPts[i + 1][1] - roadPts[i][1]) * k];
};

const Copieur: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: 0, y: 175, z: 20, pitch: 30, f: 1300 }, { x: -12, y: 150, z: 66, pitch: 35, f: 1300 }, prog(f, 0, d));
  const t = interpolate(f, [0, d], [0.25, 0.9], { extrapolateRight: 'clamp' });
  const [u, v] = alongRoad(t);
  const tip = mapWorld(u, v);
  const cast: CastMember[] = [
    {
      who: 'copieur', hip: CENTER_HIP, rotate: 4, expr: 'sournois', look: { x: -6, y: 8 }, seed: 2,
      hands: { l: mapWorld(18, 20) },
      pen: { hand: { x: tip.x + 4, y: DESK_Y + 16, z: tip.z + 12 }, tip },
    },
  ];
  return <Bureau c={c} frame={f} wall="rival" cast={cast} content="tracing" tracing={t} focus={tip} id="rival" />;
};

// 7. L'idée sournoise : avancée jusqu'à Otto, spot qui se resserre
const Idee: React.FC<ShotProps> = ({ f, d }) => {
  const k = prog(f, 0, d);
  const c = lerpCam({ x: -10, y: 160, z: 60, pitch: 26, f: 1300 }, faceCam(OTTO_HEAD, 112), k);
  return (
    <Bureau
      c={c}
      frame={f}
      cast={duo({ ...close, expr: 'sournois', look: { x: 0, y: 0 }, hands: rest(OTTO_HIP) }, { expr: 'neutre', look: { x: -12, y: 2 }, hands: rest(ERNEST_HIP) })}
      reveal={0}
      spot={1 + k * 0.9}
      focus={{ ...OTTO_HEAD, y: OTTO_HEAD.y - 10 }}
    />
  );
};

// 8. Le croisement vu du dessus : AGLOE s'écrit sur le dernier mot
const Croisement: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam(overhead(mapWorld(48, 36), 150), overhead(mapWorld(AGLOE[0] + 12, AGLOE[1] + 6), 72), prog(f, 0, d));
  const at = cue(4, 'Agloe');
  return <Bureau c={c} frame={f} reveal={prog(f, at - 2, at + 12, (t) => t)} id="crois" />;
};

// 9. Les initiales mélangées
const NAMES = [
  { text: 'OTTO G. LINDBERG', y: 690, picks: { 0: 3, 5: 1, 8: 2 } as Record<number, number> },
  { text: 'ERNEST ALPERS', y: 860, picks: { 0: 4, 7: 0 } as Record<number, number> },
];
const TARGET = 'AGLOE';

const Initiales: React.FC<ShotProps> = ({ f, cue }) => {
  const c = overhead(mapWorld(AGLOE[0] + 12, AGLOE[1] + 6), 72);
  const fly = prog(f, cue(5, 'mélangées') - 4, cue(5, 'mélangées') + 14);
  const adv = 52;
  return (
    <AbsoluteFill>
      <Bureau c={c} frame={f} reveal={0} id="init" />
      <AbsoluteFill style={{ background: 'rgba(18,10,22,0.55)' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {NAMES.map((n, ni) => {
          const k = pop(f, 2 + ni * 6);
          const x0 = 540 - ((n.text.length - 1) * adv) / 2;
          return (
            <g key={n.text} opacity={Math.min(1, k)}>
              {n.text.split('').map((ch, i) => {
                const target = n.picks[i];
                const picked = target !== undefined;
                const tx = 540 + ((target ?? 0) - 2) * 120;
                const ty = 1110;
                const t = picked ? fly : 0;
                const x = x0 + i * adv + (tx - (x0 + i * adv)) * t;
                const y = n.y + (ty - n.y) * t - Math.sin(t * Math.PI) * 120;
                const size = 76 + (picked ? 60 * t : 0);
                return (
                  <text
                    key={i}
                    x={x}
                    y={y}
                    fontFamily={FONT}
                    fontWeight={1000}
                    fontSize={size}
                    textAnchor="middle"
                    fill={picked ? '#F5D33A' : '#FFFFFF'}
                    opacity={picked ? 1 : 1 - fly * 0.65}
                    stroke="#111"
                    strokeWidth={12}
                    paintOrder="stroke"
                  >
                    {ch}
                  </text>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 10. Le vrai croisement : rien
const DRONE_A: Cam = { x: -260, y: 950, z: -300, pitch: 20, f: 1200 };
const DRONE_B: Cam = { x: 160, y: 850, z: 150, pitch: 21, f: 1200 };
const Rien: React.FC<ShotProps> = ({ f, d }) => <Catskills c={lerpCam(DRONE_A, DRONE_B, prog(f, 0, d))} frame={f} />;

// 11. Le piège
const Piege: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = { x: 4, y: DESK_Y, z: 150 };
  const snapAt = cue(7, 'copie');
  const c = lerpCam(overhead(at, 110), overhead(at, 84), prog(f, 0, d));
  const snap = prog(f, snapAt, snapAt + 3, (t) => t);
  return (
    <Shaken s={shake(f, snapAt + 3)}>
      <Bureau c={c} frame={f} reveal={1} id="piege" onDesk={<OnDesk c={c} at={at} rot={8} scale={1.5}><Mousetrap snap={snap} /></OnDesk>} focus={at} />
    </Shaken>
  );
};

// 12. Des années plus tard : la carte Rand McNally
const Rand: React.FC<ShotProps> = ({ f, d, cue }) => {
  const choc = f >= cue(8, 'Agloe');
  const c = lerpCam({ x: 0, y: 168, z: 30, pitch: 28, f: 1300 }, { x: 0, y: 158, z: 58, pitch: 31, f: 1300 }, prog(f, 0, d));
  const cast = duo(
    { expr: choc ? 'choc' : 'neutre', look: { x: 6, y: 10 }, pen: undefined, hands: { l: mapWorld(10, 40), r: mapWorld(40, 46) } },
    { expr: choc ? 'choc' : 'neutre', look: { x: -6, y: 10 }, hands: { l: mapWorld(70, 44), r: mapWorld(90, 12) } },
  );
  return <Bureau c={c} frame={f} cast={cast} content="rm" id="rand" />;
};

// 13. Zoom sur Agloe dans la carte copiée, puis « COPIÉ ! »
const RmZoom: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam(overhead(mapWorld(48, 36), 150), overhead(mapWorld(AGLOE[0] + 13, AGLOE[1] + 6), 64), prog(f, 0, Math.min(d, 40)));
  const stampAt = cue(9);
  const stampPos = mapWorld(AGLOE[0] + 13, AGLOE[1] + 2);
  return (
    <Shaken s={shake(f, stampAt + 4, 18)}>
      <Bureau
        c={c}
        frame={f}
        content="rm"
        mark={prog(f, 4, 22, (t) => t)}
        id="rmz"
        front={<OnDesk c={c} at={stampPos} rot={0}><Stamp k={pop(f, stampAt)} text="COPIÉ !" /></OnDesk>}
      />
    </Shaken>
  );
};

// 14. Les archives : l'archiviste montre le registre
const Archives: React.FC<ShotProps> = ({ f, d, cue }) => {
  const push = prog(f, cue(10, 'Un') - 6, cue(10, 'Un') + 30);
  const c = lerpCam({ x: 0, y: 172, z: 40, pitch: 28, f: 1300 }, { x: 0, y: 140, z: 92, pitch: 36, f: 1300 }, push);
  const line: V3 = { x: 22, y: DESK_Y + 0.6, z: 186 - 23 };
  const cast: CastMember[] = [
    { who: 'archiviste', hip: CENTER_HIP, rotate: -3, expr: 'blase', look: { x: 4, y: 6 }, seed: 3, hands: { l: { x: -28, y: DESK_Y, z: 176 }, r: line } },
  ];
  return <Bureau c={c} frame={f} wall="archives" cast={cast} content="ledger" highlight={prog(f, cue(10, 'commerce'), cue(10, 'commerce') + 10, (t) => t)} focus={line} id="arch" />;
};

// 15. Le pavillon Agloe Lodge sort de terre au même endroit
const Lodge: React.FC<ShotProps> = ({ f, d, cue }) => {
  const grow = pop(f, cue(11, 'pavillon') - 4);
  const push = prog(f, cue(11, 'rebaptisé'), d);
  const c = lerpCam(lerpCam(DRONE_A, DRONE_B, 0.5), { x: 600, y: 420, z: 1350, pitch: 12, f: 1200 }, push);
  return <Catskills c={c} frame={f} lodge={grow} />;
};

// 16. La ville inventée existe : choc
const Existe: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: 2, y: 112, z: 150, pitch: 6, f: 1050 }, { x: 2, y: 110, z: 166, pitch: 6, f: 1050 }, prog(f, 0, d));
  const cast = duo(
    { ...close, expr: 'choc', look: { x: 0, y: 0 }, hands: rest(OTTO_HIP) },
    { expr: 'grimace', look: { x: 0, y: 0 }, hands: rest(ERNEST_HIP) },
  );
  return <Bureau c={c} frame={f} cast={cast} content="rm" focus={{ x: 2, y: 100, z: 270 }} id="existe" />;
};

// 17. Ville de papier : des maisons se déplient sur la carte
const Papier: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = lerpCam({ x: agloeWorld.x + 6, y: 128, z: agloeWorld.z - 72, pitch: 38, f: 1300 }, { x: agloeWorld.x + 12, y: 118, z: agloeWorld.z - 58, pitch: 38, f: 1300 }, prog(f, 0, d));
  const start = cue(13, 'appelle');
  const houses: [number, number, number][] = [[AGLOE[0] - 6, AGLOE[1] - 4, 0], [AGLOE[0] + 5, AGLOE[1] - 6, 3], [AGLOE[0] + 2, AGLOE[1] + 4, 6], [AGLOE[0] - 9, AGLOE[1] + 5, 9], [AGLOE[0] + 12, AGLOE[1] + 1, 12]];
  return (
    <Bureau
      c={c}
      frame={f}
      reveal={1}
      id="papier"
      front={houses.map(([u, v, delay], i) => <PaperHouse key={i} c={c} at={mapWorld(u, v)} h={7} k={pop(f, start + delay)} tint={i % 2 ? '#F4EEDC' : '#FBE3C8'} />)}
    />
  );
};

// 18. Le roman
const Roman: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = { x: 30, y: DESK_Y, z: 140 };
  const c = lerpCam(overhead(at, 86), overhead(at, 72), prog(f, 0, d));
  const k = pop(f, 0);
  return <Bureau c={c} frame={f} reveal={1} id="roman" focus={at} onDesk={<OnDesk c={c} at={{ ...at, x: at.x + (1 - Math.min(1, k)) * 50 }} rot={-8 + 8 * Math.min(1, k)}><Book /></OnDesk>} />;
};

// 19. Le registre officiel : « non officiel »
const Gnis: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = { x: 0, y: DESK_Y, z: 140 };
  const c = lerpCam(overhead(at, 104), overhead(at, 88), prog(f, 0, d));
  const k = pop(f, 0);
  const stampAt = cue(14, 'mention');
  return (
    <Shaken s={shake(f, stampAt + 4, 16)}>
      <Bureau
        c={c}
        frame={f}
        content="rm"
        id="gnis"
        focus={at}
        onDesk={<OnDesk c={c} at={{ ...at, z: at.z - (1 - Math.min(1, k)) * 40 }} rot={-3}><GnisCard /></OnDesk>}
        front={<OnDesk c={c} at={{ x: at.x + 4, y: DESK_Y, z: at.z + 3 }} scale={0.72}><Stamp k={pop(f, stampAt)} text="NON OFFICIEL" w={58} /></OnDesk>}
      />
    </Shaken>
  );
};

// 20. Le village minuscule au bord de la route
const Village: React.FC<ShotProps> = ({ f, d, cue }) => {
  const push = prog(f, cue(15, 'méfie'), d);
  const c = lerpCam({ x: -60, y: 175, z: 300, pitch: 3, f: 1150 }, { x: -270, y: 190, z: 1080, pitch: 3, f: 1150 }, push);
  return <Catskills c={c} frame={f} sign={pop(f, cue(15, 'village') - 3)} />;
};

// 21. Retour au cadrage de l'accroche, carte vierge : la vidéo boucle
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = lerpCam({ x: -30, y: 200, z: -30, pitch: 24, f: 1200 }, BASE_CAM, prog(f, 0, d - 1));
  return <Bureau c={c} frame={f} cast={duo()} reveal={0} />;
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche,
  annees: Annees,
  'otto-nom': OttoNom,
  'ernest-nom': ErnestNom,
  esso: Esso,
  copieur: Copieur,
  idee: Idee,
  croisement: Croisement,
  initiales: Initiales,
  rien: Rien,
  piege: Piege,
  rand: Rand,
  'rm-zoom': RmZoom,
  archives: Archives,
  lodge: Lodge,
  existe: Existe,
  papier: Papier,
  roman: Roman,
  gnis: Gnis,
  village: Village,
  boucle: Boucle,
};
