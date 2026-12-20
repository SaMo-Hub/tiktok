import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C } from '../../lib/theme';
import { pop, prog } from '../../lib/anim';
import { FONT } from '../../ui/fonts';
import { Bam, Card, Shaken, shake } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Jarre } from './Jarre';
import { Figure } from './Palais';
import { Salle, Zoom } from './Salle';
import { Carte, Coupe, Porte, Sismo, VueDessus } from './Schemas';

// Les plans de l'épisode 3. Même contrat que les épisodes précédents :
// image courante (f), durée (d), cue(ligne, mot) = image du mot dans le plan.

const COURT: Figure[] = [
  { who: 'empereur', x: 540, y: 880, scale: 0.42, expr: 'blase', seed: 3 },
  { who: 'rival', x: 330, y: 960, scale: 0.38, expr: 'sournois', seed: 4 },
  { who: 'rival', x: 760, y: 950, scale: 0.36, expr: 'blase', seed: 5 },
];
const ZHANG_SIDE: Figure = { who: 'zhang', x: 960, y: 1330, scale: 0.95, expr: 'choc', look: { x: -14, y: 6 }, rotate: -6, seed: 1 };
const lerpZoom = (a: Zoom, b: Zoom, t: number): Zoom => ({ cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, k: a.k + (b.k - a.k) * t });
const OPEN: Zoom = { cx: 540, cy: 960, k: 1 };
const DRAGON: Zoom = { cx: 450, cy: 760, k: 1.08 };

// Étiquette de nom accrochée au personnage
const NameTag: React.FC<{ k: number; name: string; role: string; x: number; y: number; rot: number }> = ({ k, name, role, x, y, rot }) =>
  k <= 0 ? null : (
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

// 1. Accroche : le cadrage de l'image de contrôle, la bille tombe sur « tombe »
const Accroche: React.FC<ShotProps> = ({ f, d, cue }) => (
  <Salle
    frame={f}
    blur={7}
    back={COURT}
    front={[ZHANG_SIDE]}
    zoom={lerpZoom(OPEN, DRAGON, prog(f, 0, d))}
    jar={{ x: 450, y: 1235, scale: 1.1, drops: [prog(f, cue(0, 'bille'), cue(0, 'tombe') + 6, (t) => t)] }}
    id="accroche"
  />
);

// 2. La cour des Han, an 132
const Cour: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Salle
      frame={f}
      horizon={1250}
      zoom={lerpZoom({ cx: 540, cy: 1000, k: 1 }, { cx: 540, cy: 1040, k: 1.08 }, prog(f, 0, d))}
      back={[
        { who: 'empereur', x: 540, y: 1050, scale: 0.6, expr: 'blase', seed: 3 },
        { who: 'rival', x: 300, y: 1190, scale: 0.55, expr: 'sournois', seed: 4 },
        { who: 'rival', x: 790, y: 1180, scale: 0.52, expr: 'blase', seed: 5 },
      ]}
      front={[{ who: 'zhang', x: 820, y: 1500, scale: 0.85, expr: 'joie', look: { x: -10, y: 0 }, seed: 1 }]}
      jar={{ x: 300, y: 1480, scale: 0.55 }}
      id="cour"
    />
    <Card k={pop(f, 4)} text="CHINE · AN 132" sub="dynastie Han" />
  </AbsoluteFill>
);

// 3. Zhang Heng présente son invention
const Zhang: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Salle
      frame={f}
      blur={5}
      back={COURT}
      zoom={lerpZoom({ cx: 600, cy: 1060, k: 1.15 }, { cx: 640, cy: 1060, k: 1.22 }, prog(f, 0, d))}
      front={[{ who: 'zhang', x: 770, y: 1420, scale: 1.0, expr: 'joie', look: { x: -12, y: 0 }, seed: 1, hands: { l: { x: 560, y: 1080 } } }]}
      jar={{ x: 330, y: 1330, scale: 0.75 }}
      id="zhang"
    />
    <NameTag k={pop(f, 6)} name="ZHANG HENG" role="astronome de l’empereur" x={680} y={200} rot={-3} />
  </AbsoluteFill>
);

// 4. La jarre : huit dragons, gros plan sur une gueule, puis sur le crapaud
const JarreTour: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(2, 'Chacun');
  const b = cue(2, 'crapaud');
  const jar = { x: 540, y: 1300, scale: 0.95 };
  const whole: Zoom = { cx: 540, cy: 900, k: 1 };
  const mouth: Zoom = { cx: 540, cy: jar.y - 560 * jar.scale, k: 2 };
  const toad: Zoom = { cx: 540, cy: jar.y - 120 * jar.scale, k: 2 };
  const z = f < b - 6 ? lerpZoom(whole, mouth, prog(f, a - 6, a + 10)) : lerpZoom(mouth, toad, prog(f, b - 6, b + 10));
  return <Salle frame={f} blur={6} back={COURT} zoom={z} jar={{ ...jar, turn: interpolate(f, [0, Math.max(1, a - 6)], [-45, 0], { extrapolateRight: 'clamp' }) }} id="tour" />;
};

// 5. L'idée : vue du dessus, la bille de l'ouest tombe, la flèche montre la direction
const Idee: React.FC<ShotProps> = ({ f, cue }) => (
  <VueDessus frame={f} fall={prog(f, cue(3, 'lâche'), cue(3, 'lâche') + 12, (t) => t)} arrow={prog(f, cue(3, 'montre') - 2, cue(3, 'montre') + 14, (t) => t)} />
);

// 6. Clac ! La nuit, une bille tombe
const Clac: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(4, 'clac');
  return (
    <Shaken s={shake(f, at + 2, 16)}>
      <Salle frame={f} night={0.75} zoom={lerpZoom({ cx: 540, cy: 980, k: 1.05 }, { cx: 540, cy: 900, k: 1.2 }, prog(f, 0, d))} jar={{ x: 540, y: 1300, scale: 0.95, drops: [prog(f, at - 2, at + 12, (t) => t)] }} id="clac" />
      <Bam k={pop(f, at)} text="CLAC !" x={780} y={520} />
    </Shaken>
  );
};

// Grand vase sur son socle, qui ne bouge pas d'un millimètre
const Vase: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <rect x={800} y={1430} width={180} height={40} fill="#3A1A12" stroke={C.ink} strokeWidth={6} />
    <path d="M 850 1430 Q 800 1360 830 1280 Q 860 1220 845 1160 L 935 1160 Q 920 1220 950 1280 Q 980 1360 930 1430 Z" fill="#E8EEF4" stroke={C.ink} strokeWidth={7} />
    <path d="M 830 1300 Q 890 1270 950 1300 M 836 1360 Q 890 1340 944 1360" fill="none" stroke="#2F4F7F" strokeWidth={8} />
  </svg>
);

// 7. Personne n'a rien senti : la cour, immobile
const Rien: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Salle
      frame={f}
      horizon={1250}
      zoom={lerpZoom({ cx: 540, cy: 1060, k: 1.05 }, { cx: 560, cy: 1080, k: 1.1 }, prog(f, 0, d))}
      back={[
        { who: 'empereur', x: 540, y: 1050, scale: 0.6, expr: 'blase', seed: 3 },
        { who: 'rival', x: 330, y: 1200, scale: 0.6, expr: 'blase', seed: 4 },
        { who: 'rival', x: 720, y: 1190, scale: 0.58, expr: 'blase', seed: 5 },
      ]}
      jar={{ x: 200, y: 1500, scale: 0.5, drops: [1] }}
      id="rien"
    />
    <Vase />
  </AbsoluteFill>
);

// 8. Les rivaux jubilent
const Rivaux: React.FC<ShotProps> = ({ f, d }) => (
  <Salle
    frame={f}
    blur={6}
    back={[{ who: 'zhang', x: 560, y: 1150, scale: 0.55, expr: 'grimace', seed: 1 }, ...COURT.slice(0, 1)]}
    front={[
      { who: 'rival', x: 330, y: 1560, scale: 1.15, expr: 'joie', rotate: Math.sin(f / 3) * 5, seed: 4, hands: { r: { x: 520, y: 1100 } } },
      { who: 'rival', x: 780, y: 1580, scale: 1.1, expr: 'joie', rotate: Math.sin(f / 3 + 1) * -5, seed: 5, hands: { l: { x: 600, y: 1120 } } },
    ]}
    zoom={lerpZoom({ cx: 540, cy: 1060, k: 1 }, { cx: 540, cy: 1080, k: 1.06 }, prog(f, 0, d))}
    jar={null}
    reflet={false}
    id="rivaux"
  />
);

// 9. Le messager au galop
const Messager: React.FC<ShotProps> = ({ f, d }) => <Porte frame={f} ride={prog(f, 0, d, (t) => t)} />;

// 10. La carte : séisme à Longxi, des centaines de kilomètres
const CarteShot: React.FC<ShotProps> = ({ f, cue }) => (
  <Shaken s={shake(f, cue(8, 'Longxi'), 10)}>
    <Carte frame={f} quake={pop(f, cue(8, 'Longxi') - 2)} dist={prog(f, cue(8, 'centaines') - 4, cue(8, 'kilomètres') + 6, (t) => t)} />
  </Shaken>
);

// 11. La jarre l'avait senti : stupeur générale
const Triomphe: React.FC<ShotProps> = ({ f, d }) => (
  <Salle
    frame={f}
    horizon={1250}
    zoom={lerpZoom({ cx: 540, cy: 1100, k: 1.12 }, { cx: 540, cy: 1060, k: 1 }, prog(f, 0, d))}
    back={[
      { who: 'empereur', x: 540, y: 1050, scale: 0.6, expr: 'choc', seed: 3 },
      { who: 'rival', x: 300, y: 1190, scale: 0.55, expr: 'choc', seed: 4 },
      { who: 'rival', x: 790, y: 1180, scale: 0.52, expr: 'choc', seed: 5 },
    ]}
    front={[{ who: 'zhang', x: 780, y: 1500, scale: 0.9, expr: 'joie', rotate: Math.sin(f / 4) * 4, seed: 1 }]}
    jar={{ x: 320, y: 1480, scale: 0.6, drops: [1] }}
    id="triomphe"
  />
);

// 12. La coupe : le pendule penche et ouvre la bonne gueule
const CoupeShot: React.FC<ShotProps> = ({ f, cue }) => {
  const lean = cue(10, 'pencher');
  const open = cue(10, 'ouvrait');
  const swing = f < lean - 6 ? Math.sin(f / 5) * 0.12 : prog(f, lean - 6, lean + 8);
  return <Coupe swing={swing} open={prog(f, open - 2, open + 8)} fall={prog(f, open + 6, open + 20, (t) => t)} labels={prog(f, cue(10, 'pendule') - 4, cue(10, 'pendule') + 8)} />;
};

// 13. La jarre originale a disparu
const Disparu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fade = prog(f, 0, cue(11, 'Personne'));
  return (
    <AbsoluteFill>
      <Salle frame={f} night={0.55} jar={null} zoom={{ cx: 540, cy: 900, k: 1.2 }} id="disparu" />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <g opacity={1 - fade} transform="translate(540 900) scale(1.2) translate(-540 -900)">
          <Jarre x={540} y={1300} scale={0.95} id="fantome" />
        </g>
        {[0, 1, 2].map((i) => {
          const k = pop(f, cue(11, 'Personne') + i * 5);
          return k > 0 ? (
            <text key={i} x={300 + i * 240} y={700 - i * 60 + Math.sin(f / 6 + i) * 20} fontFamily={FONT} fontWeight={1000} fontSize={180 * k} fill="#F5D33A" stroke={C.ink} strokeWidth={10} paintOrder="stroke" textAnchor="middle">?</text>
          ) : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 14. L'ancêtre de nos sismographes
const SismoShot: React.FC<ShotProps> = ({ f, cue }) => <Sismo frame={f} age={pop(f, cue(12, 'deux') - 2)} />;

// 15. Retour exact au cadrage de l'accroche : la vidéo boucle
const Boucle: React.FC<ShotProps> = ({ f, d }) => (
  <Salle frame={f} blur={7} back={COURT} front={[ZHANG_SIDE]} zoom={lerpZoom({ cx: 520, cy: 1000, k: 1.12 }, OPEN, prog(f, 0, d - 1))} jar={{ x: 450, y: 1235, scale: 1.1, drops: [0] }} id="boucle" />
);

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche,
  cour: Cour,
  zhang: Zhang,
  jarre: JarreTour,
  idee: Idee,
  clac: Clac,
  rien: Rien,
  rivaux: Rivaux,
  messager: Messager,
  carte: CarteShot,
  triomphe: Triomphe,
  coupe: CoupeShot,
  disparu: Disparu,
  sismo: SismoShot,
  boucle: Boucle,
};
