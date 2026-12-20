import React from 'react';
import { FONT } from './fonts';

// Sous-titre mot à mot (STYLE.md §4) : 1 à 3 mots, blanc, très gras, contour noir,
// centré à ~70 % de la hauteur.
export const Subtitle: React.FC<{ text: string; scale?: number }> = ({ text, scale = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: 60,
      right: 60,
      top: 1344 - 60,
      textAlign: 'center',
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 84,
      lineHeight: '120px',
      color: '#FFFFFF',
      WebkitTextStroke: '16px #111',
      paintOrder: 'stroke fill',
      textShadow: '0 8px 0 rgba(0,0,0,0.45)',
      letterSpacing: -0.5,
      transform: `scale(${scale})`,
    }}
  >
    {text}
  </div>
);
