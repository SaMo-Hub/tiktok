import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 16 (les knocker-ups). Unités : mètres.

// Cadran (heures h, minutes m) dessiné sur canvas ; `roman` : chiffres romains (horloge d'usine)
const cadranTex = (h: number, m: number, roman: boolean, key: string) => canvasTex(`cadran-${key}-${h}-${m}`, 512, 512, (g) => {
  g.fillStyle = '#F6F0DC'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#241726'; g.lineWidth = 14; g.stroke();
  const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${roman ? 46 : 58}px sans-serif`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.fillText(roman ? R[i] : String(i === 0 ? 12 : i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190);
  }
  const hand = (a: number, len: number, w: number) => {
    g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(a) * len, 256 - Math.cos(a) * len); g.stroke();
  };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 120, 22);
  hand((m / 60) * Math.PI * 2, 175, 13);
  g.beginPath(); g.arc(256, 256, 16, 0, Math.PI * 2); g.fill();
}, [1, 1]);

// Horloge murale ronde (face vers +z), éclairée la nuit (`on`)
export const Horloge: React.FC<{ at: V3; ry?: number; r?: number; h: number; m: number; on?: number }> = ({ at, ry = 0, r = 1, h, m, on = 0 }) => {
  const tex = cadranTex(h, m, true, 'usine');
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 1.12, r * 1.12, 0.2, 40]} /><meshStandardMaterial color="#2a2226" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.11]}><circleGeometry args={[r, 48]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#fff" emissiveIntensity={on * 0.7} roughness={0.6} /></mesh>
    </group>
  );
};

// Réveil à deux cloches (face vers +z). `ring` 0-1 : il sonne (tremble, le marteau bat les cloches)
export const Reveil: React.FC<{ at: V3; s?: number; ry?: number; ring?: number; f?: number; h?: number; m?: number; prix?: string }> = ({ at, s = 1, ry = 0, ring = 0, f = 0, h = 3, m = 45, prix }) => {
  const tex = cadranTex(h, m, false, 'reveil');
  const shake = ring > 0 ? Math.sin(f * 2.6) * 0.12 * ring : 0;
  const jump = ring > 0 ? Math.abs(Math.sin(f * 1.9)) * 0.012 * ring : 0;
  const hammer = ring > 0 ? Math.sin(f * 3.1) * 0.5 * ring : 0;
  const red = '#C0302A';
  const etiquette = prix ? textTex(`prix-${prix}`, 512, 256, '#F5D33A', [{ text: prix, size: Math.min(100, 640 / prix.length), y: 150, color: '#241726', weight: 1000 }], '#241726') : null;
  return (
    <group position={[at[0], at[1] + jump * s, at[2]]} rotation={[0, ry, shake]} scale={s}>
      {/* pieds */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.05, 0.015, 0]} rotation={[0, 0, k * 0.4]}><cylinderGeometry args={[0.008, 0.012, 0.04, 8]} /><meshStandardMaterial color="#2a2226" metalness={0.6} roughness={0.4} /></mesh>)}
      {/* corps */}
      <group position={[0, 0.1, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.075, 0.075, 0.05, 36]} /><meshStandardMaterial color={red} metalness={0.4} roughness={0.35} /></mesh>
        <mesh position={[0, 0, 0.026]}><circleGeometry args={[0.064, 40]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>
        <mesh position={[0, 0, 0.026]} rotation={[0, 0, 0]}><torusGeometry args={[0.068, 0.006, 8, 40]} /><meshStandardMaterial color="#d8c070" metalness={0.8} roughness={0.25} /></mesh>
      </group>
      {/* cloches et marteau */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.05, 0.185, 0]} rotation={[0, 0, k * 0.5]}>
          <mesh><sphereGeometry args={[0.035, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#d8c070" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.005, 0.005, 0.04, 6]} /><meshStandardMaterial color="#2a2226" /></mesh>
        </group>
      ))}
      <group position={[0, 0.17, -0.005]} rotation={[0, 0, hammer]}>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.003, 0.003, 0.04, 6]} /><meshStandardMaterial color="#2a2226" /></mesh>
        <mesh position={[0, 0.042, 0]}><sphereGeometry args={[0.008, 10, 8]} /><meshStandardMaterial color="#2a2226" /></mesh>
      </group>
      <mesh position={[0, 0.215, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.03, 0.004, 8, 20, Math.PI]} /><meshStandardMaterial color="#2a2226" metalness={0.6} /></mesh>
      {etiquette && (
        <group position={[0.0, 0.045, 0.04]} rotation={[0, 0, -0.08]}>
          <mesh><planeGeometry args={[0.12, 0.06]} /><meshStandardMaterial map={etiquette} roughness={0.7} side={THREE.DoubleSide} /></mesh>
        </group>
      )}
    </group>
  );
};

// Bâton entre deux points (perche, sarbacane, matraque…)
export const Baton: React.FC<{ a: V3; b: V3; r?: number; r2?: number; color?: string; metal?: number }> = ({ a, b, r = 0.015, r2, color = '#C8A060', metal = 0 }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat: q, len: d.length() };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.6} metalness={metal} />
    </mesh>
  );
};

// Longue perche de bambou (nœuds) terminée par une touffe de fils de fer (en `b`)
export const Perche: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const u = d.map((x) => x / L) as V3;
  const at = (t: number): V3 => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
  const nodes = Math.floor(L / 0.5);
  return (
    <group>
      <Baton a={a} b={b} r={0.022} r2={0.016} color="#C8A868" />
      {Array.from({ length: nodes }, (_, k) => <Baton key={k} a={at((k + 1) / (nodes + 1) - 0.004)} b={at((k + 1) / (nodes + 1) + 0.004)} r={0.026} color="#9A7A40" />)}
      {Array.from({ length: 7 }, (_, k) => {
        const ang = (k / 7) * Math.PI * 2;
        const side: V3 = [Math.cos(ang) * 0.06, Math.sin(ang) * 0.06, Math.sin(ang * 2) * 0.04];
        const tip: V3 = [b[0] + u[0] * 0.16 + side[0], b[1] + u[1] * 0.16 + side[1], b[2] + u[2] * 0.16 + side[2]];
        return <Baton key={`w${k}`} a={b} b={tip} r={0.004} color="#8a8e98" metal={0.8} />;
      })}
      <Baton a={at(1 - 0.04 / L)} b={b} r={0.03} color="#5a5e68" metal={0.6} />
    </group>
  );
};

// Pois secs : petites sphères vertes
export const Pois: React.FC<{ at: V3; r?: number }> = ({ at, r = 0.012 }) => (
  <mesh position={at}><sphereGeometry args={[r, 10, 8]} /><meshStandardMaterial color="#8AB040" roughness={0.6} /></mesh>
);
// Trajet d'un pois (a → b, t de 0 à 1, petite cloche)
export const poisAt = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 0.15, a[2] + (b[2] - a[2]) * t];

// Petit sac de pois tenu ou posé
export const SacPois: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.08, 0]} scale={[1, 1.2, 0.9]}><sphereGeometry args={[0.08, 14, 10]} /><meshStandardMaterial color="#B89A68" roughness={1} /></mesh>
    <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.025, 0.04, 0.05, 10]} /><meshStandardMaterial color="#A88A58" roughness={1} /></mesh>
    {[[-0.02, 0.21, 0.01], [0.015, 0.215, -0.01], [0.0, 0.225, 0.015]].map((p, k) => <Pois key={k} at={p as V3} r={0.012} />)}
  </group>
);

// Journal plié (face vers +z) : titre du journal, date, gros titre
export const Journal: React.FC<{ at: V3; rot?: V3; s?: number; titre: string; date: string; une: string }> = ({ at, rot = [0, 0, 0], s = 1, titre, date, une }) => {
  const tex = useMemo(() => canvasTex(`journal-${une}`, 768, 1024, (g) => {
    g.fillStyle = '#EDE6D2'; g.fillRect(0, 0, 768, 1024);
    g.fillStyle = '#1e1a1e'; g.textAlign = 'center';
    g.font = '900 86px serif'; g.fillText(titre, 384, 110);
    g.fillRect(40, 140, 688, 6); g.fillRect(40, 196, 688, 3);
    g.font = '700 34px serif'; g.fillText(date, 384, 182);
    const words = une.split(' ');
    const lines: string[] = []; let cur = '';
    for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (t.length > 13 && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    g.font = '900 92px sans-serif';
    lines.forEach((l, k) => g.fillText(l, 384, 300 + k * 104));
    const y0 = 320 + lines.length * 104;
    const r = rand(4);
    g.fillStyle = 'rgba(30,26,30,0.55)';
    for (let c = 0; c < 3; c++) for (let y = y0; y < 990; y += 22) g.fillRect(48 + c * 232, y, 200 * (0.7 + r() * 0.3), 9);
  }, [1, 1]), [titre, date, une]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.6, 0.8]} /><meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// Baguette de pain
export const Pain: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.04, 0.5, 8, 14]} /><meshStandardMaterial color="#D8A050" roughness={0.7} /></mesh>
    {[-0.16, -0.05, 0.06, 0.17].map((x) => <mesh key={x} position={[x, 0.032, 0.012]} rotation={[0.3, 0, 0.5]}><boxGeometry args={[0.05, 0.008, 0.02]} /><meshStandardMaterial color="#F0D8A0" roughness={0.8} /></mesh>)}
  </group>
);

// Lanterne de policier tenue à la main (face vers +z)
export const Lanterne: React.FC<{ at: V3; on?: number; light?: boolean }> = ({ at, on = 1, light = true }) => (
  <group position={at}>
    <mesh><cylinderGeometry args={[0.06, 0.06, 0.14, 14]} /><meshStandardMaterial color="#2a2a30" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 0, 0.061]}><circleGeometry args={[0.045, 20]} /><meshStandardMaterial color="#ffe2a0" emissive="#ffb850" emissiveIntensity={2.5 * on} /></mesh>
    <mesh position={[0, 0.09, 0]}><coneGeometry args={[0.065, 0.05, 14]} /><meshStandardMaterial color="#2a2a30" metalness={0.6} /></mesh>
    {light && <pointLight position={[0, 0, 0.2]} intensity={1.4 * on} distance={3} decay={2} color="#ffb860" />}
  </group>
);

// Fumée continue (cheminée) : bouffées qui naissent en boucle et s'éloignent
export const FumeeContinue: React.FC<{ at: V3; t: number; s?: number; color?: string; n?: number; drift?: V3 }> = ({ at, t, s = 1, color = '#9a96a0', n = 10, drift = [-0.8, 1.2, 0] }) => {
  const period = 4;
  return (
    <group position={at} scale={s}>
      {Array.from({ length: n }, (_, i) => {
        const tt = (t + (i / n) * period) % period;
        const g = tt / period;
        return (
          <mesh key={i} position={[drift[0] * tt + Math.sin(i * 2.1) * 0.2, drift[1] * tt, drift[2] * tt + Math.cos(i * 1.7) * 0.2]} scale={0.4 + g * 1.4}>
            <sphereGeometry args={[0.5, 12, 10]} />
            <meshStandardMaterial color={color} transparent opacity={Math.max(0, 0.75 * (1 - g))} roughness={1} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Pièces de monnaie (penny de cuivre) : petit tas ou pièce qui tombe
export const Penny: React.FC<{ at: V3; rot?: V3; r?: number }> = ({ at, rot = [0, 0, 0], r = 0.03 }) => (
  <group position={at} rotation={rot}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, r * 0.12, 24]} /><meshStandardMaterial color="#B87333" metalness={0.8} roughness={0.3} /></mesh>
  </group>
);
