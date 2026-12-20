import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../lib/theme';
import { FONT } from '../ui/fonts';

// Logo de la chaîne « Fou mais vrai » : une tête de bean sous le choc et un tampon « VRAI ».
// `avatar` : photo de profil (TikTok la recadre en cercle, tout tient dans le disque central).
// `complet` : même tête + nom de la chaîne, pour les cartons et les bannières.

const ROUGE = '#D7261E';

const Rayons: React.FC = () => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16;
      return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 900} ${Math.sin(a0) * 900} L ${Math.cos(a1) * 900} ${Math.sin(a1) * 900} Z`} fill="#fff" opacity={0.13} />;
    })}
  </g>
);

// Tête de bean, rayon 100, expression « choc » (STYLE.md §2)
const Tete: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="logo-skin" cx="0.34" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.55" stopColor="#f1ede6" />
        <stop offset="1" stopColor="#c9c1b6" />
      </radialGradient>
    </defs>
    {/* ombre portée */}
    <circle cx={8} cy={12} r={100} fill="#000" opacity={0.22} />
    <circle r={100} fill="url(#logo-skin)" stroke={C.ink} strokeWidth={7} />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 60} cy={30} rx={19} ry={11} fill="#f08a8a" opacity={0.6} />)}
    {/* yeux écarquillés, pupilles qui ne regardent pas au même endroit */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={s * 34} cy={-8} rx={22} ry={26} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <circle cx={s * 34 + (s < 0 ? 6 : -4)} cy={s < 0 ? -12 : -2} r={10} fill={C.ink} />
      </g>
    ))}
    <path d="M -50 -50 Q -34 -64 -18 -54" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    <path d="M 18 -58 Q 34 -70 52 -60" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    {/* bouche grande ouverte */}
    <path d="M -24 36 Q 0 30 24 36 Q 24 74 0 78 Q -24 74 -24 36 Z" fill="#5A1A1A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -12 68 Q 0 58 12 68" fill="#E07A7A" />
    {/* goutte de sueur et traits de surprise */}
    <path d="M 96 -44 q 14 26 0 40 q -14 -14 0 -40 Z" fill="#8fd0f5" stroke={C.ink} strokeWidth={5} />
    {[-1, 1].map((s) => (
      <g key={`t${s}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round">
        <line x1={s * 112} y1={-96} x2={s * 132} y2={-118} />
        <line x1={s * 124} y1={-66} x2={s * 152} y2={-74} />
      </g>
    ))}
  </g>
);

// Tampon encreur « VRAI ! »
const Tampon: React.FC<{ size?: number }> = ({ size = 1 }) => (
  <g transform={`scale(${size}) rotate(-14)`}>
    <rect x={-175} y={-64} width={350} height={128} rx={18} fill="#fff7ec" stroke={ROUGE} strokeWidth={12} />
    <rect x={-161} y={-50} width={322} height={100} rx={10} fill="none" stroke={ROUGE} strokeWidth={4} />
    <text x={0} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={1000} fontSize={80} fill={ROUGE} letterSpacing={2}>VRAI !</text>
  </g>
);

export const Logo: React.FC<{ variante: 'avatar' | 'complet' }> = ({ variante }) => (
  <AbsoluteFill>
    <svg viewBox="-540 -540 1080 1080" width={1080} height={1080}>
      <defs>
        <radialGradient id="logo-fond" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#FFC93C" />
          <stop offset="0.6" stopColor="#FF8A1E" />
          <stop offset="1" stopColor="#E0461A" />
        </radialGradient>
      </defs>
      <rect x={-540} y={-540} width={1080} height={1080} fill="url(#logo-fond)" />
      <Rayons />
      {variante === 'avatar' ? (
        <>
          <g transform="translate(-10 -70) rotate(-6) scale(2.35)"><Tete /></g>
          <g transform="translate(70 230)"><Tampon size={1.15} /></g>
        </>
      ) : (
        <>
          <g transform="translate(0 -170) rotate(-6) scale(1.75)"><Tete /></g>
          <g fontFamily={FONT} fontWeight={1000} textAnchor="middle" stroke={C.ink} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">
            <text x={0} y={175} fontSize={150} fill="#fff">FOU</text>
            <text x={0} y={255} fontSize={70} fill="#fff" letterSpacing={6}>MAIS</text>
          </g>
          <g transform="translate(0 380)"><Tampon size={1.05} /></g>
        </>
      )}
    </svg>
  </AbsoluteFill>
);
