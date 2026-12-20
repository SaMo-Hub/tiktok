import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Subtitle } from './Subtitle';
import type { Chunk } from '../lib/timeline';

// Affiche le groupe de mots courant avec un petit « pop » d'entrée
export const Captions: React.FC<{ chunks: Chunk[] }> = ({ chunks }) => {
  const frame = useCurrentFrame();
  const cur = chunks.find((c) => frame >= c.from && frame < c.to);
  if (!cur) return null;
  const s = interpolate(frame - cur.from, [0, 3, 5], [0.86, 1.04, 1], { extrapolateRight: 'clamp' });
  return <Subtitle text={cur.text} scale={s} />;
};
