import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from '../../ui/Captions';
import '../../ui/fonts';
import { FPS, Line, SceneRef, Word, buildChunks, buildShots, wordTime } from '../../lib/timeline';
import { SHOTS } from './shots';
import words from '../../../../episodes/2026-11-20-dashcams-russes/words.json';
import lines from '../../../../episodes/2026-11-20-dashcams-russes/lines.json';
import scenes from '../../../../episodes/2026-11-20-dashcams-russes/scenes-3d.json';

// Épisode 36 en 3D : pourquoi tous les conducteurs russes filment la route (dashcams, météore de Tcheliabinsk). Style v2, montage repris de tickets3.
// Montage v2 (d'après les mesures de 20 shorts RicksClips, references/claude-animated-shorts/) :
// - coupe franche par défaut ; fondu de 7 images seulement aux changements de lieu ou de moment ;
// - panoramique filé (`whip`) : flou DIRECTIONNEL horizontal (filtre SVG), rampe de 3 images, 10 images en tout ;
// - flash blanc de 4 images (1 ; 0,75 ; 0,45 ; 0,2) au premier plan après l'accroche ;
// - la vidéo s'arrête sur le dernier mot (pas de queue).

type Scene3 = SceneRef & { transition?: 'cut' | 'fade' | 'whip' };
const W = words as Word[];
const L = lines as Line[];
const S = scenes as Scene3[];

export const DASHCAM3D_DURATION = Math.ceil((L[L.length - 1].end + 0.3) * FPS);
const shots = buildShots(S, W, L, DASHCAM3D_DURATION);
const chunks = buildChunks(W, DASHCAM3D_DURATION);
const FADE = 7;
const WHIP = 5; // de chaque côté de la coupe
const FLASH = [1, 0.75, 0.45, 0.2];
const FLASH_SHOT = 4; // le plan après l'accroche et la promesse (la Lada qui roule)

// Le son (voix + musique composée + bruitages) est posé APRÈS le rendu muet, depuis le mix de
// pipeline/musique/compose.py (`--mix mix.mp3`, déjà à -15 LUFS) : voir production-auto.md. `true` = aperçu dans le Studio.
const MUSIQUE = false;

const WhipFilter: React.FC<{ id: string; px: number }> = ({ id, px }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${px} 0`} /></filter>
  </svg>
);

const ShotView: React.FC<{ i: number; id: string; from: number; dur: number; enter: string; exitWhip: boolean }> = ({ i, id, from, dur, enter, exitWhip }) => {
  const f = useCurrentFrame();
  const Comp = SHOTS[id];
  const cue = (line: number, word?: string) => Math.round(wordTime(W, L, line, word) * FPS) - from;
  const opacity = enter === 'fade' ? interpolate(f, [0, FADE], [0, 1], { extrapolateRight: 'clamp' }) : 1;
  // flou directionnel : 0 → max en 3 images avant la coupe, max → 0 après
  const ramp = (t: number) => interpolate(t, [0, 2, WHIP], [1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blurIn = enter === 'whip' ? ramp(f) : 0;
  const blurOut = exitWhip ? ramp(dur - 1 - f) : 0;
  const k = Math.max(blurIn, blurOut);
  const slide = enter === 'whip' && f < WHIP ? (1 - f / WHIP) ** 2 * 260 : exitWhip && f > dur - WHIP ? -(((f - (dur - WHIP)) / WHIP) ** 2) * 260 : 0;
  const fid = `whip-${i}`;
  return (
    <AbsoluteFill style={{ opacity }}>
      {k > 0.02 && <WhipFilter id={fid} px={k * 46} />}
      <AbsoluteFill style={{ filter: k > 0.02 ? `url(#${fid})` : undefined, transform: slide ? `translateX(${slide}px) scale(${1 + Math.abs(slide) / 540})` : undefined }}>
        <Comp f={f} d={dur} cue={cue} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const n = f - at;
  if (n < 0 || n >= FLASH.length) return null;
  return <AbsoluteFill style={{ background: '#fff', opacity: FLASH[n] }} />;
};

export const Dashcam3D: React.FC<{ stills?: { id: string; frame: number }[] }> = () => (
  <AbsoluteFill style={{ backgroundColor: '#1a2030' }}>
    {shots.map((s, i) => {
      const next = S[i + 1];
      const tail = next?.transition === 'fade' ? FADE : 0;
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur + tail}>
          <ShotView i={i} id={s.id} from={s.from} dur={s.dur} enter={i === 0 ? 'cut' : S[i].transition ?? 'cut'} exitWhip={next?.transition === 'whip'} />
        </Sequence>
      );
    })}
    <Flash at={shots[FLASH_SHOT].from} />
    <Captions chunks={chunks} />
    <Audio src={staticFile('episodes/2026-11-20-dashcams-russes/voice.mp3')} />
    {MUSIQUE && <Audio src={staticFile('episodes/2026-11-20-dashcams-russes/musique.mp3')} />}
    {MUSIQUE && <Audio src={staticFile('episodes/2026-11-20-dashcams-russes/bruitages.mp3')} />}
  </AbsoluteFill>
);

// Images fixes pour la planche de contrôle : 60 % de chaque plan
export const DASHCAM3D_STILLS = shots.map((s) => ({ id: s.id, frame: s.from + Math.floor(s.dur * 0.6) }));
