import React from 'react';
import { Jarre } from './Jarre';
import { BeanFigure, Figure, Palais } from './Palais';

// La salle du trône avec la jarre : décor 2D, cadré par un zoom écran (cx, cy = point visé,
// k = grossissement). `night` assombrit la salle, `reflet` dessine la jarre dans le parquet laqué.

export type Zoom = { cx: number; cy: number; k: number };
export const NO_ZOOM: Zoom = { cx: 540, cy: 960, k: 1 };

export const Salle: React.FC<{
  frame: number;
  zoom?: Zoom;
  horizon?: number;
  blur?: number;
  back?: Figure[]; // derrière la jarre
  front?: Figure[]; // devant la jarre
  jar?: { x: number; y: number; scale: number; turn?: number; drops?: number[] } | null;
  reflet?: boolean;
  night?: number;
  id?: string;
}> = ({ frame, zoom = NO_ZOOM, horizon = 1060, blur = 0, back = [], front = [], jar = { x: 450, y: 1235, scale: 1.1 }, reflet = true, night = 0, id = 'salle' }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, backgroundColor: '#1B1410' }}>
    <defs>
      <filter id={`${id}-reflet`}><feGaussianBlur stdDeviation={4} /></filter>
      <linearGradient id={`${id}-sol`} x1="0" y1={jar?.y ?? horizon} x2="0" y2="1920" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#1B1410" stopOpacity="0" />
        <stop offset="1" stopColor="#1B1410" stopOpacity="0.6" />
      </linearGradient>
      <radialGradient id={`${id}-vig`} cx={540} cy={820} r={1250} gradientUnits="userSpaceOnUse">
        <stop offset="0.5" stopColor="#120A16" stopOpacity="0" />
        <stop offset="1" stopColor="#120A16" stopOpacity="0.65" />
      </radialGradient>
    </defs>
    <g transform={`translate(540 960) scale(${zoom.k}) translate(${-zoom.cx} ${-zoom.cy})`}>
      <Palais frame={frame} blur={blur} horizon={horizon} figures={back} id={`${id}-palais`} />
      {jar && reflet && (
        <g transform={`translate(0 ${2 * jar.y}) scale(1 -1)`} opacity={0.22} filter={`url(#${id}-reflet)`}>
          <Jarre x={jar.x} y={jar.y} scale={jar.scale} turn={jar.turn} drops={(jar.drops ?? []).map(() => 0)} id={`${id}-reflet-jarre`} />
        </g>
      )}
      {jar && reflet && <rect x={-2000} y={jar.y} width={5080} height={1920} fill={`url(#${id}-sol)`} />}
      {jar && <Jarre x={jar.x} y={jar.y} scale={jar.scale} turn={jar.turn} drops={jar.drops} id={`${id}-jarre`} />}
      {[...front].sort((a, b) => a.y - b.y).map((f, i) => <BeanFigure key={i} f={f} frame={frame} />)}
    </g>
    {night > 0 && <rect width={1080} height={1920} fill="#0E1430" opacity={0.6 * night} style={{ mixBlendMode: 'multiply' }} />}
    <rect width={1080} height={1920} fill={`url(#${id}-vig)`} />
  </svg>
);
