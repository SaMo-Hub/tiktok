import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from '../../ui/Captions';
import '../../ui/fonts';
import { FPS, Line, SceneRef, Word, buildChunks, buildShots, wordTime } from '../../lib/timeline';
import { SHOTS } from './shots';
import words from '../../../../episodes/2026-11-03-voisin-meubles/words.json';
import lines from '../../../../episodes/2026-11-03-voisin-meubles/lines.json';
import scenes from '../../../../episodes/2026-11-03-voisin-meubles/scenes-3d.json';

// Épisode 14 en 3D (Three.js) : le voisin qui échangeait les meubles (Lakewood, 2014). Voix Microsoft Henri (production automatique), alignée en local.
// Transitions (references/grammaire-ricksclips.md) : coupe franche, panoramique filé (flou), fondu.

type Scene3 = SceneRef & { transition?: 'cut' | 'fade' | 'whip' };
const W = words as Word[];
const L = lines as Line[];
const S = scenes as Scene3[];

export const MEUBLES3D_DURATION = Math.ceil((L[L.length - 1].end + 0.35) * FPS);
const shots = buildShots(S, W, L, MEUBLES3D_DURATION);
const chunks = buildChunks(W, MEUBLES3D_DURATION);
const FADE = 10;
const WHIP = 5;

const ShotView: React.FC<{ id: string; from: number; dur: number; enter: string; exitWhip: boolean }> = ({ id, from, dur, enter, exitWhip }) => {
  const f = useCurrentFrame();
  const Comp = SHOTS[id];
  const cue = (line: number, word?: string) => Math.round(wordTime(W, L, line, word) * FPS) - from;
  const opacity = enter === 'fade' ? interpolate(f, [0, FADE], [0, 1], { extrapolateRight: 'clamp' }) : 1;
  // panoramique filé : flou de mouvement horizontal en sortie et en entrée
  const blurIn = enter === 'whip' ? interpolate(f, [0, WHIP], [28, 0], { extrapolateRight: 'clamp' }) : 0;
  const blurOut = exitWhip ? interpolate(f, [dur - WHIP, dur], [0, 28], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const blur = Math.max(blurIn, blurOut);
  const slide = enter === 'whip' ? interpolate(f, [0, WHIP], [160, 0], { extrapolateRight: 'clamp' }) : exitWhip ? interpolate(f, [dur - WHIP, dur], [0, -160], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  return (
    <AbsoluteFill style={{ opacity, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, transform: slide ? `translateX(${slide}px) scale(1.12)` : undefined }}>
      <Comp f={f} d={dur} cue={cue} />
    </AbsoluteFill>
  );
};

export const Meubles3D: React.FC<{ stills?: { id: string; frame: number }[] }> = () => (
  <AbsoluteFill style={{ backgroundColor: '#0a0c18' }}>
    {shots.map((s, i) => {
      const next = S[i + 1];
      const tail = next?.transition === 'fade' ? FADE : 0;
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur + tail}>
          <ShotView id={s.id} from={s.from} dur={s.dur} enter={i === 0 ? 'cut' : S[i].transition ?? 'cut'} exitWhip={next?.transition === 'whip'} />
        </Sequence>
      );
    })}
    <Captions chunks={chunks} />
    <Audio src={staticFile('episodes/2026-11-03-voisin-meubles/voice.mp3')} />
    {/* musique du catalogue commun, ~20 dB sous la voix (-14,6 LUFS → gain 0,095) */}
    <Audio src={staticFile('musique/quirky-talking-cute.mp3')} volume={(f) => 0.095 * interpolate(f, [MEUBLES3D_DURATION - 30, MEUBLES3D_DURATION], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} loop />
  </AbsoluteFill>
);

// Images fixes pour la planche de contrôle : 60 % de chaque plan
export const MEUBLES3D_STILLS = shots.map((s) => ({ id: s.id, frame: s.from + Math.floor(s.dur * 0.6) }));
