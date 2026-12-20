import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../lib/theme';
import { FONT } from './fonts';

// Habillages communs aux épisodes : carton de lieu, étiquette de nom, onomatopée, secousse.

export const shake = (f: number, at: number, amp = 14) => {
  const t = f - at;
  if (t < 0 || t > 10) return { x: 0, y: 0 };
  const k = amp * (1 - t / 10);
  return { x: Math.sin(t * 2.7) * k, y: Math.cos(t * 3.3) * k * 0.6 };
};

export const Shaken: React.FC<{ s: { x: number; y: number }; children: React.ReactNode }> = ({ s, children }) => (
  <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) scale(1.03)` }}>{children}</AbsoluteFill>
);

export const Card: React.FC<{ k: number; text: string; sub?: string; y?: number; rot?: number }> = ({ k, text, sub, y = 230, rot = -3 }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0',
        background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 34px 12px', textAlign: 'center',
        boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT,
      }}
    >
      <div style={{ fontWeight: 1000, fontSize: 66, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>{text}</div>
      {sub && <div style={{ fontWeight: 800, fontSize: 38, color: '#B0322A' }}>{sub}</div>}
    </div>
  );

// Onomatopée de bande dessinée (« CLAC ! »)
export const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, text, x, y, rot = -8 }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})`, fontFamily: FONT,
        fontWeight: 1000, fontSize: 150, color: '#F5D33A', WebkitTextStroke: `14px ${C.ink}`, paintOrder: 'stroke fill', letterSpacing: 4,
        textShadow: '0 10px 0 rgba(0,0,0,0.4)', opacity: Math.min(1, k * 1.5), whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
