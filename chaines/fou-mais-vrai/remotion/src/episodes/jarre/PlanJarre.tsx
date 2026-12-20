import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Subtitle } from '../../ui/Subtitle';
import '../../ui/fonts';
import { Jarre } from './Jarre';
import { BeanFigure, Palais } from './Palais';

// Ouverture de l'épisode 3 : très gros plan sur la jarre, une bille tombe de la gueule du dragon
// vers le crapaud ; la cour floue au fond, Zhang Heng net sur le côté.
export const PlanJarre: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1B1410' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <Palais
        frame={0}
        blur={7}
        horizon={1060}
        figures={[
          { who: 'empereur', x: 540, y: 880, scale: 0.42, expr: 'blase', seed: 3 },
          { who: 'rival', x: 330, y: 960, scale: 0.38, expr: 'sournois', seed: 4 },
          { who: 'rival', x: 760, y: 950, scale: 0.36, expr: 'blase', seed: 5 },
        ]}
      />
      {/* reflet dans le parquet laqué */}
      <g transform="translate(0 2470) scale(1 -1)" opacity={0.22} filter="url(#reflet)">
        <Jarre x={450} y={1235} scale={1.1} turn={0} drops={[0]} id="reflet-jarre" />
      </g>
      <rect x={0} y={1235} width={1080} height={685} fill="url(#sol3)" />
      <Jarre x={450} y={1235} scale={1.1} turn={0} drops={[0.55]} />
      <BeanFigure f={{ who: 'zhang', x: 960, y: 1330, scale: 0.95, expr: 'choc', look: { x: -14, y: 6 }, rotate: -6, seed: 1 }} frame={0} />
      <rect width={1080} height={1920} fill="url(#vig3)" />
      <defs>
        <filter id="reflet"><feGaussianBlur stdDeviation={4} /></filter>
        <linearGradient id="sol3" x1="0" y1="1235" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1B1410" stopOpacity="0" />
          <stop offset="1" stopColor="#1B1410" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id="vig3" cx={500} cy={800} r={1250} gradientUnits="userSpaceOnUse">
          <stop offset="0.5" stopColor="#120A16" stopOpacity="0" />
          <stop offset="1" stopColor="#120A16" stopOpacity="0.65" />
        </radialGradient>
      </defs>
    </svg>
    <Subtitle text="et une bille qui tombe." />
  </AbsoluteFill>
);
