import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Cam } from '../../lib/camera';
import { Subtitle } from '../../ui/Subtitle';
import '../../ui/fonts';
import { Rue } from './Rue';

// Ouverture de l'épisode 2 : au ras du sol, le rat sans queue sort de l'égout ;
// au fond de la rue, le chasseur brandit sa botte de queues.
export const RUE_CAM: Cam = { x: 0, y: 8, z: 0, pitch: -10, f: 1000 };

export const PlanRue: React.FC = () => (
  <AbsoluteFill>
    <Rue
      c={RUE_CAM}
      frame={0}
      cast={[{ who: 'chasseur', at: { x: -44, y: 0, z: 330 }, rotate: 4, expr: 'sournois', hands: { r: { x: 22, y: 118, z: 328 } }, holdTails: true, seed: 1 }]}
      rats={[
        { at: { x: 12, y: 0, z: 74 }, tail: 'stub', mood: 'sournois' },
        { at: { x: 126, y: 0, z: 250 }, tail: 'full', flip: true },
        { at: { x: 118, y: 0, z: 420 }, tail: 'full' },
      ]}
    />
    <Subtitle text="encore plus de rats." />
  </AbsoluteFill>
);
