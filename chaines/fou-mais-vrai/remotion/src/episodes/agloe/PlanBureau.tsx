import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Subtitle } from '../../ui/Subtitle';
import '../../ui/fonts';
import { Bureau, penOnAgloe } from './Bureau';
import { BASE_CAM, ERNEST_HIP, OTTO_HIP, mapWorld } from './world';

// Image de contrôle validée le 2026-10-26 : les deux cartographes inventent Agloe
export const PlanBureau: React.FC = () => (
  <AbsoluteFill>
    <Bureau
      c={BASE_CAM}
      frame={0}
      cast={[
        { who: 'otto', hip: OTTO_HIP, rotate: 11, expr: 'sournois', look: { x: 8, y: 6 }, hands: { l: mapWorld(14, 44) }, pen: penOnAgloe() },
        { who: 'ernest', hip: ERNEST_HIP, rotate: -9, expr: 'joie', hands: { l: mapWorld(63, 24), r: mapWorld(90, 12) }, seed: 1 },
      ]}
    />
    <Subtitle text="qui n’existe pas." />
  </AbsoluteFill>
);
