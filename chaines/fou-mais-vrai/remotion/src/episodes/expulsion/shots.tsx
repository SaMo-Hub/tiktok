import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../../lib/theme';
import { pop, prog } from '../../lib/anim';
import { FONT } from '../../ui/fonts';
import { Bam, Shaken, shake } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Desk, Fig, Figure, Frame, Newspaper, OpenSpace, Piece, Porte, T } from './Decors';

// Les plans de l'épisode 4. Même contrat que les épisodes précédents.

const lerpZ = (a: { cx: number; cy: number; k: number }, b: { cx: number; cy: number; k: number }, t: number) => ({ cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, k: a.k + (b.k - a.k) * t });
const DOOR = { cx: 540, cy: 960, k: 1 };
const HUBLOT = { cx: 540, cy: 690, k: 1.35 };

// Tani assis dans la petite pièce, derrière le bureau
const taniSeated = (o: Partial<Fig> = {}): Fig => ({ who: 'tani', x: 540, y: 1180, scale: 1.05, expr: 'blase', seed: 1, hands: { l: { x: 420, y: 1200 }, r: { x: 660, y: 1200 } }, ...o });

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
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

const inside = (f: number) => <Piece frame={f} figs={[taniSeated({ inHandR: <g transform="translate(-60 -20)"><Newspaper /></g>, hands: { l: { x: 470, y: 1060 }, r: { x: 610, y: 1060 } }, expr: 'blase' })]} desk={[]} />;

// 1. Accroche : à travers le hublot de la porte, Tani seul dans la pièce
const Accroche: React.FC<ShotProps> = ({ f, d }) => (
  <Frame zoom={lerpZ(DOOR, { cx: 540, cy: 860, k: 1.12 }, prog(f, 0, d))}>
    <Porte frame={f} inside={inside(f)} />
  </Frame>
);

// Collègues de l'open space
const team = (f: number, tani: Partial<Fig> = {}): Fig[] => [
  { who: 'collegue', x: 210, y: 1250, scale: 0.8, expr: 'neutre', seed: 2, rotate: Math.sin(f / 9) * 2 },
  { who: 'collegue2', x: 870, y: 1250, scale: 0.8, expr: 'joie', seed: 3 },
  { who: 'tani', x: 540, y: 1330, scale: 0.95, expr: 'joie', seed: 1, ...tani },
];

// 2. Shusaku Tani, ingénieur chez Sony
const Ingenieur: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Frame zoom={lerpZ({ cx: 540, cy: 1060, k: 1 }, { cx: 540, cy: 1100, k: 1.08 }, prog(f, 0, d))} bg="#DCE6EA">
      <OpenSpace frame={f} figs={team(f)} front={<><Desk x={210} y={1420} w={340} items={['pc', 'papers']} /><Desk x={870} y={1420} w={340} items={['pc', 'phone']} /><Desk x={540} y={1500} w={420} items={['pc', 'photo', 'papers']} /></>} />
    </Frame>
    <NameTag k={pop(f, 4)} name="SHUSAKU TANI" role="ingénieur chez Sony · 32 ans" x={540} y={170} rot={-2} />
  </AbsoluteFill>
);

// 3. Son poste est supprimé : le bureau se vide, tampon
const Supprime: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'supprimé');
  const gone = f >= at;
  return (
    <Shaken s={shake(f, at + 2)}>
      <Frame zoom={{ cx: 540, cy: 1200, k: 1.25 }} bg="#DCE6EA">
        <OpenSpace frame={f} figs={team(f, { expr: gone ? 'choc' : 'neutre' })} front={<Desk x={540} y={1500} w={420} items={gone ? [] : ['pc', 'photo', 'papers']} />} />
        {gone && (
          <g transform={`translate(540 1360) rotate(-10) scale(${1 + (1 - Math.min(1, pop(f, at))) * 0.8})`}>
            <rect x={-250} y={-60} width={500} height={120} rx={10} fill="none" stroke="#D0201C" strokeWidth={12} />
            <T x={0} y={24} size={64} fill="#D0201C">POSTE SUPPRIMÉ</T>
          </g>
        )}
      </Frame>
    </Shaken>
  );
};

// 4. La retraite anticipée… il refuse
const Refuse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const no = cue(2, 'refuse');
  const envelope = (
    <g transform="translate(20 -40) rotate(-8)">
      <rect x={-90} y={-55} width={180} height={110} rx={8} fill="#F4F1EA" stroke={C.ink} strokeWidth={6} />
      <path d="M -90 -55 L 0 10 L 90 -55" fill="none" stroke={C.ink} strokeWidth={5} />
      <text y={42} fontFamily={FONT} fontWeight={900} fontSize={20} textAnchor="middle" fill="#B5302A">RETRAITE ANTICIPÉE</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Frame zoom={lerpZ({ cx: 540, cy: 1150, k: 1.1 }, { cx: 540, cy: 1150, k: 1.18 }, prog(f, 0, d))} bg="#DCE6EA">
        <OpenSpace
          frame={f}
          figs={[
            { who: 'patron', x: 330, y: 1400, scale: 1.0, expr: 'joie', seed: 4, hands: { r: { x: 560, y: 1080 } }, inHandR: envelope },
            { who: 'tani', x: 790, y: 1420, scale: 1.0, expr: f >= no ? 'blase' : 'neutre', rotate: f >= no ? Math.sin((f - no) / 2) * 6 * Math.max(0, 1 - (f - no) / 20) : 0, seed: 1 },
          ]}
        />
      </Frame>
      <Bam k={pop(f, no)} text="NON." x={800} y={560} rot={6} />
    </AbsoluteFill>
  );
};

// 5. La petite pièce : rien à faire
const PetitePiece: React.FC<ShotProps> = ({ f, d }) => (
  <Frame zoom={lerpZ({ cx: 540, cy: 760, k: 0.9 }, { cx: 540, cy: 800, k: 1.05 }, prog(f, 0, d))} bg="#BFC5C9">
    <Piece frame={f} figs={[taniSeated()]} />
  </Frame>
);

// 6. Ses journées : journal, internet, manuels
const Journees: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(4, 'journal');
  const b = cue(4, 'internet');
  const c = cue(4, 'manuels');
  const stage = f >= c - 3 ? 2 : f >= b - 3 ? 1 : f >= a - 3 ? 0 : -1;
  const items: React.ComponentProps<typeof Desk>['items'] = stage === 1 ? ['pc'] : stage === 2 ? ['book'] : [];
  return (
    <Frame zoom={{ cx: 540, cy: 1000, k: 1.35 }} bg="#BFC5C9">
      <Piece frame={f} clockSpeed={8} figs={[taniSeated({ expr: stage === 2 ? 'endormi' : 'blase', inHandR: stage === 0 ? <g transform="translate(-60 -20)"><Newspaper /></g> : undefined, hands: stage === 0 ? { l: { x: 470, y: 1060 }, r: { x: 610, y: 1060 } } : undefined })]} desk={items} />
    </Frame>
  );
};

// 7. Le rapport du soir
const LINES = ['9 h : lu le journal', '11 h : internet', '15 h : révisé un manuel', '18 h : rédigé ce rapport'];
const Rapport: React.FC<ShotProps> = ({ f, d, cue }) => {
  const k = pop(f, cue(5, 'rapport') - 4);
  return (
    <AbsoluteFill>
      <Frame zoom={{ cx: 540, cy: 900, k: 1.1 }} bg="#BFC5C9">
        <Piece frame={f} figs={[taniSeated({ expr: 'blase' })]} desk={['report']} dusk={1} />
      </Frame>
      {k > 0 && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <g transform={`translate(540 430) rotate(-3) scale(${0.8 * k})`}>
            <rect x={-360} y={-300} width={720} height={600} rx={10} fill="#F4F1EA" stroke={C.ink} strokeWidth={8} />
            <T x={0} y={-220} size={52}>RAPPORT DU JOUR</T>
            <line x1={-300} y1={-190} x2={300} y2={-190} stroke={C.ink} strokeWidth={4} />
            {LINES.map((l, i) => {
              const t = prog(f, cue(5, 'sur') + i * 8, cue(5, 'sur') + i * 8 + 10, (x) => x);
              return <T key={l} x={-300} y={-110 + i * 90} size={44} anchor="start" weight={800} fill="#2F4F7F">{l.slice(0, Math.round(l.length * t))}</T>;
            })}
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

// 8. Plus de deux ans : le calendrier s'effeuille
const Deux: React.FC<ShotProps> = ({ f, d }) => {
  const months = Math.min(27, Math.floor(prog(f, 0, d - 6, (x) => x) * 27));
  const MOIS = ['JANV.', 'FÉVR.', 'MARS', 'AVR.', 'MAI', 'JUIN', 'JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.', 'DÉC.'];
  const m = (10 + months) % 12;
  const y = 2010 + Math.floor((10 + months) / 12);
  return (
    <Frame bg="#BFC5C9">
      <Piece frame={f} clockSpeed={40} figs={[taniSeated({ expr: 'endormi' })]} />
      <g transform="translate(860 330) rotate(4)">
        <rect x={-130} y={-150} width={260} height={300} fill="#F4F1EA" stroke={C.ink} strokeWidth={8} />
        <rect x={-130} y={-150} width={260} height={80} fill="#B5302A" stroke={C.ink} strokeWidth={8} />
        <T x={0} y={-94} size={44} fill="#F4F1EA">{MOIS[m]}</T>
        <T x={0} y={40} size={110}>{String(y)}</T>
      </g>
      <g transform={`translate(860 640) scale(${months >= 26 ? 1 : 0})`}>
        <rect x={-170} y={-50} width={340} height={100} rx={12} fill="#F4EEDC" stroke={C.ink} strokeWidth={6} />
        <T x={0} y={20} size={56}>+ 2 ANS</T>
      </g>
    </Frame>
  );
};

// 9. L'oidashi-beya
const Nom: React.FC<ShotProps> = ({ f, cue }) => {
  const a = pop(f, cue(7, 'l’oid') - 4);
  const b = pop(f, cue(7, 'chambre') - 4);
  return (
    <Frame bg="#1E1A1A">
      <rect x={0} y={0} width={1080} height={1920} fill="#1E1A1A" />
      <circle cx={540} cy={700} r={330} fill="#B5302A" />
      <g transform={`translate(540 720) scale(${a})`}>
        <text y={40} fontWeight={900} fontSize={150} fill="#F4F1EA" textAnchor="middle" fontFamily="'Hiragino Mincho ProN', 'Hiragino Sans', serif">追い出し部屋</text>
        <T x={0} y={180} size={64} fill="#F4F1EA" spacing={4}>OIDASHI-BEYA</T>
      </g>
      <g transform={`translate(540 1170) scale(${b})`}>
        <T x={0} y={0} size={62} fill="#F5D33A">« chambre d’expulsion »</T>
      </g>
    </Frame>
  );
};

// 10. Le tribunal : licencier, c'est prouver qu'on n'avait pas le choix
const Tribunal: React.FC<ShotProps> = ({ f, d, cue }) => {
  const gavel = cue(8, 'juges');
  const hit = Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, (f - gavel + 6) / 6) * Math.PI)));
  return (
    <Shaken s={shake(f, gavel + 2, 8)}>
      <Frame zoom={lerpZ({ cx: 540, cy: 1000, k: 1 }, { cx: 540, cy: 980, k: 1.08 }, prog(f, 0, d))} bg="#6B4A2A">
        <rect x={-400} y={0} width={1880} height={1300} fill="#7A5230" />
        {[100, 300, 500, 700, 900].map((x) => <rect key={x} x={x - 60} y={80} width={120} height={1100} fill="#6B4424" stroke="#4A2E18" strokeWidth={6} />)}
        <circle cx={540} cy={330} r={110} fill="#C9A060" stroke={C.ink} strokeWidth={8} />
        <T x={540} y={352} size={58} fill="#7A5230">⚖</T>
        <Figure f={{ who: 'juge', x: 540, y: 1000, scale: 0.95, expr: 'blase', seed: 6, hands: { r: { x: 720, y: 820 - hit * 80 } } }} frame={f} />
        <rect x={140} y={960} width={800} height={340} fill="#4A2E18" stroke={C.ink} strokeWidth={10} />
        <rect x={700} y={790 - hit * 80} width={90} height={44} rx={8} fill="#8A5A2C" stroke={C.ink} strokeWidth={6} transform={`rotate(-20 745 ${812 - hit * 80})`} />
        <rect x={-400} y={1300} width={1880} height={800} fill="#5A3A20" />
        <Figure f={{ who: 'patron', x: 540, y: 1660, scale: 1.0, expr: f >= gavel ? 'choc' : 'neutre', seed: 4 }} frame={f} />
        <g transform="translate(830 1180)">
          <rect x={-150} y={-120} width={300} height={240} fill="#F4F1EA" stroke={C.ink} strokeWidth={6} />
          {['nécessaire ?', 'évité ?', 'critères ?', 'consulté ?'].map((s, i) => <T key={s} x={-125} y={-70 + i * 54} size={32} anchor="start" weight={800}>{`☐ ${s}`}</T>)}
        </g>
      </Frame>
    </Shaken>
  );
};

// 11. Elles retirent tout… et elles attendent
const Retirent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const r = cue(9, 'retirent');
  const wait = cue(9, 'attendent');
  const step = f < r ? 0 : f < r + 8 ? 1 : f < r + 16 ? 2 : 3;
  const items: React.ComponentProps<typeof Desk>['items'] = (['pc', 'book', 'phone'] as const).slice(step) as React.ComponentProps<typeof Desk>['items'];
  const peek = prog(f, wait - 6, wait + 8);
  return (
    <Frame zoom={{ cx: 540, cy: 900, k: 1.05 }} bg="#BFC5C9">
      <Piece frame={f} figs={[taniSeated({ expr: 'blase' })]} desk={items} />
      {/* le patron qui guette par l'entrebâillement de la porte */}
      <rect x={1080 - 200 * peek} y={600} width={260} height={720} fill="#8C979F" stroke={C.ink} strokeWidth={8} />
      {peek > 0 && <Figure f={{ who: 'patron', x: 1150 - 200 * peek, y: 1260, scale: 0.9, expr: 'sournois', seed: 4, rotate: -10 }} frame={f} />}
    </Frame>
  );
};

// 12. 2013 : la presse révèle l'enquête du ministère
const Presse: React.FC<ShotProps> = ({ f, d }) => (
  <Frame zoom={lerpZ({ cx: 540, cy: 860, k: 0.95 }, { cx: 540, cy: 860, k: 1.08 }, prog(f, 0, d))} bg="#2A2A2E">
    <g transform="rotate(-4 540 860)">
      <rect x={110} y={250} width={860} height={1220} fill="#F4F1EA" stroke={C.ink} strokeWidth={10} />
      <T x={540} y={350} size={70} spacing={2}>LE QUOTIDIEN</T>
      <line x1={150} y1={380} x2={930} y2={380} stroke={C.ink} strokeWidth={6} />
      <T x={540} y={420} size={30} weight={800}>janvier 2013</T>
      <T x={540} y={540} size={64}>ENQUÊTE SUR LES</T>
      <T x={540} y={620} size={64} fill="#B5302A">« CHAMBRES</T>
      <T x={540} y={700} size={64} fill="#B5302A">D’EXPULSION »</T>
      <T x={540} y={790} size={34} weight={800}>Le ministère du Travail vise Sony, Panasonic,</T>
      <T x={540} y={836} size={34} weight={800}>NEC et Sharp</T>
      <rect x={160} y={890} width={360} height={260} fill="#BFC5C9" stroke={C.ink} strokeWidth={6} />
      <circle cx={340} cy={1000} r={60} fill="#F4F1EA" stroke={C.ink} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={560} y1={910 + i * 32} x2={920} y2={910 + i * 32} stroke="#9A9A9A" strokeWidth={8} />)}
    </g>
  </Frame>
);

// 13. 2024 : environ 200 envoyés, près de la moitié partis
const Studio: React.FC<ShotProps> = ({ f, cue }) => {
  const half = cue(11, 'moitié');
  return (
    <Frame bg="#1E2430">
      <rect x={0} y={0} width={1080} height={1920} fill="#1E2430" />
      <T x={540} y={260} size={90} fill="#F5D33A">2024</T>
      <T x={540} y={340} size={40} fill="#F4F1EA" weight={800}>un grand studio de jeux vidéo</T>
      {Array.from({ length: 20 }, (_, i) => {
        const x = 180 + (i % 5) * 180;
        const y = 600 + Math.floor(i / 5) * 200;
        const k = pop(f, cue(11, '200') + i);
        const leave = i % 2 === 1 ? prog(f, half + (i % 7) * 2, half + (i % 7) * 2 + 10) : 0;
        return k > 0 ? (
          <g key={i} transform={`translate(${x + leave * 600} ${y}) scale(${0.42 * Math.min(1, k)})`} opacity={1 - leave}>
            <circle cy={-200} r={100} fill="#F4F1EA" stroke={C.ink} strokeWidth={12} />
            <rect x={-70} y={-110} width={140} height={190} rx={70} fill="#9FB3C8" stroke={C.ink} strokeWidth={12} />
          </g>
        ) : null;
      })}
      <T x={540} y={1500} size={46} fill="#F4F1EA" weight={800} opacity={pop(f, cue(11, '200'))}>1 silhouette = 10 employés</T>
    </Frame>
  );
};

// 14. L'entreprise dément
const Dement: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Frame zoom={lerpZ({ cx: 540, cy: 1000, k: 1.05 }, { cx: 540, cy: 960, k: 1.15 }, prog(f, 0, d))} bg="#2F4F7F">
      <rect x={-400} y={0} width={1880} height={1400} fill="#2F4F7F" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={60 + i * 170} y={200} width={120} height={120} rx={20} fill="#3F5F8F" />)}
      <Figure f={{ who: 'porteparole', x: 540, y: 1180, scale: 1.05, expr: 'blase', seed: 7 }} frame={f} />
      <path d="M 300 1120 L 780 1120 L 740 1500 L 340 1500 Z" fill="#1E2A3A" stroke={C.ink} strokeWidth={8} />
      {[420, 500, 580, 660].map((x, i) => <g key={x}><line x1={x} y1={1120} x2={540 + (i - 1.5) * 20} y2={990} stroke={C.ink} strokeWidth={8} /><ellipse cx={540 + (i - 1.5) * 20} cy={980} rx={16} ry={22} fill="#3A3A3A" stroke={C.ink} strokeWidth={5} /></g>)}
      <rect x={-400} y={1500} width={1880} height={600} fill="#1E2A3A" />
    </Frame>
  </AbsoluteFill>
);

// 15. Le nom officiel : la plaque change
const Plaque: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(13, 'salle');
  return (
    <Frame zoom={lerpZ({ cx: 540, cy: 1080, k: 1.25 }, { cx: 540, cy: 1100, k: 1.4 }, prog(f, 0, d))}>
      <Porte frame={f} inside={inside(f)} plate={f >= at - 2 ? 'SALLE DE CONCEPTION DE CARRIÈRE' : 'SALLE 4B'} plateK={f >= at - 2 ? 0.9 + 0.1 * pop(f, at - 2) : 1} />
    </Frame>
  );
};

// 16. Le patron et son grand sourire
const Sourire: React.FC<ShotProps> = ({ f, d, cue }) => (
  <Frame zoom={lerpZ({ cx: 540, cy: 900, k: 1.6 }, { cx: 540, cy: 860, k: 1.8 }, prog(f, 0, d))} bg="#DCE6EA">
    <OpenSpace frame={f} figs={[{ who: 'patron', x: 540, y: 1260, scale: 1.0, expr: f >= cue(14, 'sourire') - 4 ? 'joie' : 'neutre', seed: 4 }]} />
  </Frame>
);

// 17. Retour exact au cadrage de l'accroche : la vidéo boucle
const Boucle: React.FC<ShotProps> = ({ f, d }) => (
  <Frame zoom={lerpZ(HUBLOT, DOOR, prog(f, 0, d - 1))}>
    <Porte frame={f} inside={inside(f)} />
  </Frame>
);

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche,
  ingenieur: Ingenieur,
  supprime: Supprime,
  refuse: Refuse,
  piece: PetitePiece,
  journees: Journees,
  rapport: Rapport,
  'deux-ans': Deux,
  nom: Nom,
  tribunal: Tribunal,
  retirent: Retirent,
  presse: Presse,
  studio: Studio,
  dement: Dement,
  plaque: Plaque,
  sourire: Sourire,
  boucle: Boucle,
};
