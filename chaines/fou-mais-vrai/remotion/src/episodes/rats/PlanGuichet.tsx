import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Subtitle } from '../../ui/Subtitle';
import '../../ui/fonts';
import { Guichet } from './Guichet';
import { BASE_CAM, CLERK_HIP, DESK_Y, HUNTER_HIP, LEDGER, RAT_SPOT, onDesk } from './world';

// Image de contrôle : le chasseur rapporte ses queues, le rat sans queue se tient juste à côté
export const PlanGuichet: React.FC = () => (
  <AbsoluteFill>
    <Guichet
      c={BASE_CAM}
      frame={0}
      cast={[
        {
          who: 'fonctionnaire', hip: CLERK_HIP, rotate: 6, expr: 'blase', look: { x: 6, y: 8 },
          hands: { l: onDesk(LEDGER.x - 20, LEDGER.z + 4, 1) },
          pen: { hand: { x: LEDGER.x + 2, y: DESK_Y + 16, z: LEDGER.z + 12 }, tip: onDesk(LEDGER.x + 12, LEDGER.z + 2, 0.4) },
        },
        {
          who: 'chasseur', hip: HUNTER_HIP, rotate: -8, expr: 'sournois', look: { x: -4, y: 2 },
          hands: { l: onDesk(34, 196, 2), r: { x: 50, y: 124, z: 214 } }, holdTails: true, seed: 1,
        },
      ]}
      rat={{ at: RAT_SPOT, tail: 'stub', mood: 'sournois' }}
    />
    <Subtitle text="la queue." />
  </AbsoluteFill>
);
