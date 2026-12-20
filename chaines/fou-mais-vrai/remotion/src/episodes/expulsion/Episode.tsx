import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from '../../ui/Captions';
import '../../ui/fonts';
import { FPS, Line, SceneRef, Word, buildChunks, buildShots, wordTime } from '../../lib/timeline';
import { SHOTS } from './shots';
import words from '../../../../episodes/2026-10-29-chambre-expulsion/v1/words.json';
import lines from '../../../../episodes/2026-10-29-chambre-expulsion/v1/lines.json';
import scenes from '../../../../episodes/2026-10-29-chambre-expulsion/v1/scenes.json';

// Épisode 4 : la chambre d'expulsion (oidashi-beya). Voix provisoire Microsoft Henri (edge-tts), alignée en local.

const W = words as Word[];
const L = lines as Line[];
const S = scenes as SceneRef[];

export const EXPULSION_DURATION = Math.ceil((L[L.length - 1].end + 0.25) * FPS);
const shots = buildShots(S, W, L, EXPULSION_DURATION);
const chunks = buildChunks(W, EXPULSION_DURATION);
const FADE = 6; // fondu enchaîné (STYLE.md §1)

const ShotView: React.FC<{ id: string; from: number; dur: number; first: boolean }> = ({ id, from, dur, first }) => {
  const f = useCurrentFrame();
  const Comp = SHOTS[id];
  const cue = (line: number, word?: string) => Math.round(wordTime(W, L, line, word) * FPS) - from;
  const opacity = first ? 1 : interpolate(f, [0, FADE], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity }}>
      <Comp f={f} d={dur} cue={cue} />
    </AbsoluteFill>
  );
};

export const Expulsion: React.FC<{ stills?: { id: string; frame: number }[] }> = () => (
  <AbsoluteFill style={{ backgroundColor: '#1B1410' }}>
    {shots.map((s, i) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.dur + (i + 1 < shots.length ? FADE : 0)}>
        <ShotView id={s.id} from={s.from} dur={s.dur} first={i === 0} />
      </Sequence>
    ))}
    <Captions chunks={chunks} />
    <Audio src={staticFile('episodes/2026-10-29-chambre-expulsion/v1/voice.mp3')} />
  </AbsoluteFill>
);

// Images fixes pour la planche de contrôle : 60 % de chaque plan
export const EXPULSION_STILLS = shots.map((s) => ({ id: s.id, frame: s.from + Math.floor(s.dur * 0.6) }));
