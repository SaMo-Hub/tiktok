import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { ContactShadow, Light, Lit } from '../../characters/Lit';
import { blinking, breathe } from '../../lib/anim';
import { CamSpec, screenOf } from '../../lib/rig3d';
import { LOOKS, Who } from '../jarre/cast';

// Personnages 2D posés dans la scène 3D : on donne leurs pieds en coordonnées monde (mètres),
// la caméra calcule leur position et leur taille à l'écran ; la lumière de la scène les teinte
// et la profondeur de champ les floute selon leur distance à la mise au point.

export type Placed = { who: Who; at: [number, number, number]; expr?: Expr; rotate?: number; look?: { x: number; y: number }; seed?: number; height?: number; hands?: { l?: { x: number; y: number }; r?: { x: number; y: number } } };

const BEAN_UNITS = 385; // hauteur d'une marionnette, du sol au sommet du crâne (unités locales)

export const Figures3D: React.FC<{ cam: CamSpec; frame: number; figs: Placed[]; light: Light; focus?: number; dof?: number; id: string }> = ({ cam, frame, figs, light, focus, dof = 2.2, id }) => {
  const items = figs
    .map((f, i) => ({ f, i, s: screenOf(cam, f.at) }))
    .filter((x) => x.s.visible)
    .sort((a, b) => b.s.dist - a.s.dist);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      {items.map(({ f, i, s }) => {
        const scale = (s.ppm * (f.height ?? 1.55)) / BEAN_UNITS;
        const blur = focus === undefined ? 0 : Math.min(10, Math.abs(s.dist - focus) * dof);
        const look = LOOKS[f.who];
        return (
          <g key={i}>
            <ContactShadow id={`${id}-sh${i}`} x={s.x} y={s.y} w={190 * scale} opacity={0.45} blur={4 + blur} />
            <Lit id={`${id}-lit${i}`} light={{ ...light, blur: (light.blur ?? 0) + blur, rimWidth: Math.max(3, (light.rimWidth ?? 9) * scale) }}>
              <Bean x={s.x} y={s.y} scale={scale} rotate={f.rotate ?? 0} body={look.body} outfit={look.outfit} hairBack={look.hairBack} hair={look.hair} face={look.face}
                expr={f.expr ?? 'neutre'} look={f.look} bob={breathe(frame, f.seed ?? i)} blink={blinking(frame, f.seed ?? i)} hands={f.hands} />
            </Lit>
          </g>
        );
      })}
    </svg>
  );
};

// Personnage au premier plan, plus près que tout le décor : placé directement en pixels
export const Foreground: React.FC<{ who: Who; x: number; y: number; scale: number; frame: number; light: Light; expr?: Expr; rotate?: number; look?: { x: number; y: number }; seed?: number; hands?: { l?: { x: number; y: number }; r?: { x: number; y: number } }; id: string }> = ({ who, x, y, scale, frame, light, expr = 'neutre', rotate = 0, look, seed = 1, hands, id }) => {
  const l = LOOKS[who];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <Lit id={id} light={{ ...light, rimWidth: (light.rimWidth ?? 9) * scale }}>
        <Bean x={x} y={y} scale={scale} rotate={rotate} body={l.body} outfit={l.outfit} hairBack={l.hairBack} hair={l.hair} face={l.face} expr={expr} look={look} bob={breathe(frame, seed)} blink={blinking(frame, seed)} hands={hands} />
      </Lit>
    </svg>
  );
};

// Lumières types des séquences
export const WARM: Light = { tint: '#ffcc8a', tintAmount: 0.5, rim: '#ffd59a', rimSide: -1, rimWidth: 10 };
export const NIGHT: Light = { tint: '#5d6fc4', tintAmount: 0.7, rim: '#b9d0ff', rimSide: 1, rimWidth: 9, dim: 0.15 };
