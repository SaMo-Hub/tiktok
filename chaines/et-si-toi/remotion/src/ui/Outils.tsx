import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile } from "remotion";
import { FONT, FPS, H, W } from "../theme";

// Outils communs aux plans des épisodes.

// Gain global des bruitages (Sacha les trouvait trop forts à 1).
export const SFX_GAIN = 0.45;

export const Sfx: React.FC<{ at: number; name: string; volume?: number }> = ({ at, name, volume = 0.6 }) =>
  at >= 0 ? (
    <Sequence from={Math.round(at)} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * SFX_GAIN} />
    </Sequence>
  ) : null;

// Musique de fond qui s'efface sous la voix : « sous » pendant les mots, « creux » dans les silences,
// fondu de 0,3 s entre les deux et fondu de sortie sur la dernière demi-seconde.
export const Musique: React.FC<{
  src: string; mots: { start: number; end: number }[]; duree: number; sous?: number; creux?: number; debut?: number;
}> = ({ src, mots, duree, sous = 0.077, creux = 0.136, debut = 0 }) => {
  const volume = (f: number) => {
    const t = f / FPS;
    const dist = Math.min(...mots.map((m) => (t < m.start ? m.start - t : t > m.end ? t - m.end : 0)));
    const v = interpolate(dist, [0.1, 0.4], [sous, creux], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return v * interpolate(t, [duree - 0.5, duree], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  return <Audio src={staticFile(src)} volume={volume} startFrom={Math.round(debut * FPS)} />;
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
    {children}
  </svg>
);

export const Assombrir: React.FC<{ a: number }> = ({ a }) => <AbsoluteFill style={{ background: `rgba(8,8,22,${a})` }} />;

export const ease = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

// Bulle de dialogue au-dessus d'un personnage.
export const Parole: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number }> = ({
  f, x, y, text, color = "#1F2A44", size = 58,
}) => {
  if (f < 0) return null;
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 240 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "bottom center",
      background: "#F2ECDF", color, fontFamily: FONT, fontWeight: 900, fontSize: size, padding: "18px 34px",
      borderRadius: 30, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
    }}>{text}</div>
  );
};
