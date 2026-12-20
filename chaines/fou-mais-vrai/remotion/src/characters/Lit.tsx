import React from 'react';

// Éclairage d'un personnage 2D posé dans une scène : il prend la teinte de la lumière ambiante,
// reçoit un liseré lumineux sur le bord tourné vers la source, et se floute s'il est hors de la
// zone de netteté. Le personnage (SVG) est passé en enfant.

export type Light = {
  tint: string; // couleur de la lumière ambiante (multipliée sur le personnage)
  tintAmount?: number; // 0 → 1
  rim?: string; // couleur du liseré
  rimSide?: -1 | 1; // -1 = lumière à gauche, 1 = à droite
  rimWidth?: number; // en pixels
  blur?: number; // flou de profondeur, en pixels
  dim?: number; // assombrissement global (0 → 1)
};

export const Lit: React.FC<{ id: string; light: Light; children: React.ReactNode }> = ({ id, light, children }) => {
  const { tint, tintAmount = 0.45, rim, rimSide = -1, rimWidth = 9, blur = 0, dim = 0 } = light;
  const dx = -rimSide * rimWidth;
  return (
    <g filter={`url(#${id})`}>
      <defs>
        <filter id={id} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          {/* teinte de la scène */}
          <feFlood floodColor={tint} result="tint" />
          <feBlend in="SourceGraphic" in2="tint" mode="multiply" result="mul" />
          <feComposite in="mul" in2="SourceAlpha" operator="in" result="mulA" />
          <feComposite in="mulA" in2="SourceGraphic" operator="arithmetic" k1={0} k2={tintAmount} k3={1 - tintAmount} k4={0} result="lit" />
          <feComponentTransfer in="lit" result="dimmed">
            <feFuncR type="linear" slope={1 - dim} />
            <feFuncG type="linear" slope={1 - dim} />
            <feFuncB type="linear" slope={1 - dim} />
          </feComponentTransfer>
          {/* liseré : la silhouette moins elle-même décalée à l'opposé de la lumière */}
          {rim ? (
            <>
              <feOffset in="SourceAlpha" dx={dx} dy={rimWidth * 0.3} result="shifted" />
              <feComposite in="SourceAlpha" in2="shifted" operator="out" result="crescent" />
              <feGaussianBlur in="crescent" stdDeviation={rimWidth * 0.25} result="soft" />
              <feFlood floodColor={rim} result="rimC" />
              <feComposite in="rimC" in2="soft" operator="in" result="rimL" />
              <feComposite in="rimL" in2="SourceAlpha" operator="in" result="rimIn" />
              <feMerge result="withRim">
                <feMergeNode in="dimmed" />
                <feMergeNode in="rimIn" />
              </feMerge>
            </>
          ) : (
            <feMerge result="withRim"><feMergeNode in="dimmed" /></feMerge>
          )}
          <feGaussianBlur in="withRim" stdDeviation={blur} />
        </filter>
      </defs>
      {children}
    </g>
  );
};

// Ombre de contact au sol, sous un personnage
export const ContactShadow: React.FC<{ x: number; y: number; w: number; opacity?: number; blur?: number; id: string }> = ({ x, y, w, opacity = 0.5, blur = 8, id }) => (
  <g>
    <defs>
      <filter id={id} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={blur} /></filter>
    </defs>
    <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} fill="#000" opacity={opacity} filter={`url(#${id})`} />
  </g>
);
