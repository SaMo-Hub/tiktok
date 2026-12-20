import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Toon, ToonProps } from '../characters/Toon';
import type { PExpr } from '../characters/Puppet';
import { LOOKS } from '../episodes/meubles3/cast';
import { Gest, gestureToon, gestureToon2 } from '../three/acting';

// Fiche de la marionnette v2 (rig 'toon2') : comparaison avec 'toon', expressions, marche, gestes.
// Une image par vue (`stills`) : en SVG plein cadre sur fond neutre, sans 3D.
// Passe « personnages v2 » du 03/11/2026.

const BG = '#CFCBC4';
const TXT = '#2A2530';
const W = 1080, H = 1920;

type Who = keyof typeof LOOKS;
const figProps = (who: Who, v2: boolean): Pick<ToonProps, 'body' | 'outfit' | 'hair' | 'hairBack' | 'face'> & { v2: boolean } => {
  const l = LOOKS[who];
  return { body: l.body, outfit: l.outfit, hair: l.hair, hairBack: l.hairBack, face: l.face, v2 };
};

const Label: React.FC<{ x: number; y: number; t: string; size?: number; anchor?: 'start' | 'middle' }> = ({ x, y, t, size = 30, anchor = 'middle' }) => (
  <text x={x} y={y} fontSize={size} fontFamily="Helvetica, Arial, sans-serif" fontWeight={700} fill={TXT} textAnchor={anchor}>{t}</text>
);

// Un personnage posé : pieds en (x, y), échelle k
const Fig: React.FC<{ id: string; who: Who; v2: boolean; x: number; y: number; k: number; extra?: Partial<ToonProps>; rot?: number }> = ({ id, who, v2, x, y, k, extra, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <Toon id={id} {...figProps(who, v2)} {...extra} />
  </g>
);

const WHOS: Who[] = ['femme', 'voisin', 'policier'];

const Comparaison: React.FC = () => (
  <g>
    <Label x={W / 2} y={90} t="toon (gauche) contre toon2 (droite)" size={44} />
    {[false, true].map((v2, r) => (
      <g key={String(v2)}>
        <Label x={60} y={r ? 1010 : 160} t={v2 ? 'toon2 : 3,5 têtes' : 'toon : 2,75 têtes'} size={34} anchor="start" />
        {WHOS.map((w, i) => (
          <Fig key={w} id={`c${r}${i}`} who={w} v2={v2} x={190 + i * 350} y={r ? 1010 + 70 + 700 : 160 + 70 + 700} k={1.75} extra={{ expr: ['neutre', 'sournois', 'choc'][i] as PExpr, light: -1 }} />
        ))}
      </g>
    ))}
  </g>
);

const EXPRS: PExpr[] = ['neutre', 'blase', 'endormi', 'reve', 'sournois', 'malin', 'clin', 'joie', 'rire', 'grin', 'choc', 'inquiet', 'peur', 'gene', 'grimace', 'colere', 'pense'] as PExpr[];

const Expressions: React.FC = () => {
  const cols = 4, cw = W / cols, ch = 340;
  return (
    <g>
      <Label x={W / 2} y={80} t="expressions en toon2" size={44} />
      {EXPRS.map((e, i) => {
        const cx = (i % cols) * cw, cy = 130 + Math.floor(i / cols) * ch;
        return (
          <g key={e}>
            <svg x={cx} y={cy} width={cw} height={ch - 40} viewBox="-100 -400 200 172">
              <Toon id={`e${i}`} {...figProps(i % 2 ? 'homme' : 'femme', true)} expr={e} flush={e === 'colere' || e === 'gene' ? 0.7 : 0} />
            </svg>
            <Label x={cx + cw / 2} y={cy + ch - 12} t={e} size={26} />
          </g>
        );
      })}
    </g>
  );
};

const Marche: React.FC = () => {
  const phases = [-1, 0, 1, 0];
  const rows: { v2: boolean; y: number }[] = [{ v2: true, y: 800 }, { v2: false, y: 1500 }];
  return (
    <g>
      <Label x={W / 2} y={80} t="marche : 4 phases (haut toon2, bas toon)" size={44} />
      {rows.map(({ v2, y }) => phases.map((st, i) => {
        // rebond 5 % et inclinaison 4 + 3·cos : ici les valeurs aux 4 phases d'un cycle de 4 images
        const ph = (i / 4) * Math.PI * 2;
        const walk = Math.abs(Math.sin(ph));
        const lean = v2 ? 4 + 3 * Math.cos(ph) : Math.sin(ph) * 3;
        const bob = v2 ? 0.05 * 385 * walk : 0.07 / 1.6 * 385 * walk;
        return (
          <g key={`${v2}${i}`}>
            <Fig id={`m${v2 ? 1 : 0}${i}`} who="homme" v2={v2} x={135 + i * 270} y={y - bob * 1.1} k={1.1} rot={lean} extra={{ step: st, light: -1, expr: 'neutre' }} />
            <Label x={135 + i * 270} y={y + 50} t={`pas ${st}`} size={24} />
          </g>
        );
      }))}
    </g>
  );
};

const GESTES: Gest[] = ['ventre', 'montreG', 'montreD', 'explique', 'leve', 'bras', 'tete', 'invite', 'lit', 'ecrit', 'clavier', 'menton', 'hanches', 'doigt'];

const Gestes: React.FC = () => {
  const cols = 3, cw = W / cols, ch = 352;
  return (
    <g>
      <Label x={W / 2} y={70} t="gestes en toon2 (mains = points d'encre)" size={40} />
      {GESTES.map((g, i) => {
        const cx = (i % cols) * cw, cy = 90 + Math.floor(i / cols) * ch;
        return (
          <g key={g}>
            <svg x={cx} y={cy} width={cw} height={ch - 28} viewBox="-240 -470 480 490">
              <Toon id={`g${i}`} {...figProps(['femme', 'homme', 'voisin'][i % 3] as Who, true)} hands={gestureToon2(g, 3, 0)} expr={['neutre', 'joie', 'sournois', 'pense'][i % 4] as PExpr} />
            </svg>
            <Label x={cx + cw / 2} y={cy + ch - 6} t={g} size={26} />
          </g>
        );
      })}
    </g>
  );
};

export const FICHETOON2_STILLS: { id: string; frame: number }[] = [
  { id: 'comparaison', frame: 0 },
  { id: 'expressions', frame: 1 },
  { id: 'marche', frame: 2 },
  { id: 'gestes', frame: 3 },
];
export const FICHETOON2_DURATION = 300;

export const FicheToon2: React.FC<{ stills?: { id: string; frame: number }[] }> = () => {
  const f = useCurrentFrame();
  const view = f < 4 ? FICHETOON2_STILLS[f].id : 'comparaison';
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {view === 'comparaison' && <Comparaison />}
        {view === 'expressions' && <Expressions />}
        {view === 'marche' && <Marche />}
        {view === 'gestes' && <Gestes />}
      </svg>
    </AbsoluteFill>
  );
};
void gestureToon;
