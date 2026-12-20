import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { ChevalCourse, MONTURES } from '../miroir3/objets';
import { std } from './Decors';

// Objets de l'épisode 33 (Phineas Gage).
// - Tige : cylindre entre deux points (rênes, manches, fils). Barre : la barre à bourrer (1,1 m, bout effilé côté `b`).
// - BarreTraverse : la barre qui passe à travers une tête vue de face (seules les parties hors de la tête sont dessinées).
// - Crane : crâne de face (+z), trou de sortie sur le dessus, sans mâchoire inférieure (comme à Harvard).
// - Charrette à bœufs (vers +z local), Diligence à six chevaux (vers +z local, siège du cocher à DIL_COCHER).
// - Explosion (boule de feu + fumée), Calendrier (52 semaines, une en rouge), Sacoche de médecin.

const UP = new THREE.Vector3(0, 1, 0);
export const segXf = (a: V3, b: V3) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return { pos: [m.x, m.y, m.z] as V3, rot: [e.x, e.y, e.z] as V3, len };
};
export const Tige: React.FC<{ a: V3; b: V3; r?: number; color?: string; metal?: number }> = ({ a, b, r = 0.01, color = '#3A2A1A', metal = 0 }) => {
  const x = segXf(a, b);
  if (x.len < 1e-4) return null;
  return <mesh position={x.pos} rotation={x.rot} material={std(color, metal ? 0.35 : 0.8, metal)} castShadow><cylinderGeometry args={[r, r, x.len, 8]} /></mesh>;
};

// Barre à bourrer : de `a` (bout plat) à `b` (pointe). Rayon cartoon un peu forcé pour rester lisible en vertical.
export const BARRE_L = 1.1;
export const Barre: React.FC<{ a: V3; b: V3; r?: number }> = ({ a, b, r = 0.022 }) => {
  const x = segXf(a, b);
  const pointe = 0.3;
  return (
    <group position={x.pos} rotation={x.rot}>
      <mesh position={[0, -pointe / 2, 0]} material={std('#3E3E44', 0.35, 0.8)} castShadow><cylinderGeometry args={[r, r, x.len - pointe, 10]} /></mesh>
      <mesh position={[0, x.len / 2 - pointe / 2, 0]} material={std('#3E3E44', 0.35, 0.8)} castShadow><cylinderGeometry args={[0.004, r, pointe, 10]} /></mesh>
      {/* reflet */}
      <mesh position={[r * 0.55, -pointe / 2, r * 0.55]} material={std('#B8BCC8', 0.2, 0.9)}><cylinderGeometry args={[r * 0.18, r * 0.18, x.len - pointe - 0.02, 4]} /></mesh>
    </group>
  );
};
// Barre qui traverse une tête vue de face : `E` entrée (pommette), `S` sortie (haut du crâne), `s0` position du bout
// plat le long de l'axe E → S (0 = au point d'entrée ; négatif = encore sous la pommette). Pointe vers le haut.
export const BarreTraverse: React.FC<{ E: V3; S: V3; s0: number; r?: number }> = ({ E, S, s0, r }) => {
  const d = [S[0] - E[0], S[1] - E[1], S[2] - E[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const u = d.map((v) => v / L);
  const P = (t: number): V3 => [E[0] + u[0] * t, E[1] + u[1] * t, E[2] + u[2] * t];
  const t0 = s0, t1 = s0 + BARRE_L;
  return (
    <group>
      {t0 < 0 && <Tige a={P(t0)} b={P(Math.min(0, t1))} r={r ?? 0.022} color="#3E3E44" metal={0.8} />}
      {t1 > L && <Barre a={P(Math.max(L, t0) - (t0 < L ? 0.0 : 0))} b={P(t1)} r={r} />}
    </group>
  );
};

// ---------------------------------------------------------------- crâne
const OS = '#D6C6A2';
export const Crane: React.FC<{ at: V3; s?: number; ry?: number; trou?: boolean }> = ({ at, s = 1, ry = 0, trou = true }) => {
  const os = std(OS, 0.6);
  const noir = std('#1A1210', 1);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {/* boîte crânienne */}
      <mesh position={[0, 0.125, -0.02]} scale={[0.86, 0.9, 1.08]} material={os} castShadow><sphereGeometry args={[0.1, 24, 18]} /></mesh>
      {/* face */}
      <mesh position={[0, 0.045, 0.045]} scale={[0.9, 0.85, 0.7]} material={os} castShadow><sphereGeometry args={[0.085, 20, 14]} /></mesh>
      <mesh position={[0, -0.02, 0.05]} scale={[1, 0.6, 0.75]} material={os} castShadow><sphereGeometry args={[0.055, 16, 12]} /></mesh>
      {/* pommettes */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.065, 0.04, 0.07]} scale={[1, 0.7, 0.8]} material={os}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
      {/* orbites et nez */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.034, 0.083, 0.1045]} rotation={[-0.15, k * 0.3, 0]} scale={[1, 0.88, 1]} material={std('#1E1612', 1)}><circleGeometry args={[0.024, 18]} /></mesh>)}
      <mesh position={[0, 0.045, 0.106]} rotation={[0.1, 0, Math.PI]} material={std('#1E1612', 1)}><circleGeometry args={[0.013, 3]} /></mesh>
      {/* dents */}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[(i - 3.5) * 0.0105, -0.03, 0.097 - Math.abs(i - 3.5) * 0.004]} material={std('#F4ECD4', 0.4)}><boxGeometry args={[0.009, 0.016, 0.008]} /></mesh>)}
      {/* trou de sortie sur le dessus (côté gauche du crâne) et éclat d'os */}
      {trou && <mesh position={[0.012, 0.236, 0.03]} rotation={[-1.35, 0, 0.1]} material={noir}><circleGeometry args={[0.026, 14]} /></mesh>}
      {trou && <mesh position={[0.04, 0.042, 0.088]} rotation={[0, 0.5, 0]} material={noir}><circleGeometry args={[0.012, 10]} /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- bœuf et charrette
export const Boeuf: React.FC<{ at: V3; ry?: number; f: number; seed?: number; robe?: string; marche?: number }> = ({ at, ry = 0, f, seed = 0, robe = '#8A5A34', marche = 0 }) => {
  const m = std(robe, 0.9);
  const p = (f / 30) * Math.PI * 2 * 0.9 + seed;
  const jambe = (x: number, z: number, ph: number) => (
    <group position={[x, 0.75, z]} rotation={[Math.sin(p + ph) * 0.35 * marche, 0, 0]}>
      <mesh position={[0, -0.37, 0]} material={m} castShadow><cylinderGeometry args={[0.07, 0.06, 0.75, 8]} /></mesh>
      <mesh position={[0, -0.72, 0]} material={std('#2A2018', 0.8)}><cylinderGeometry args={[0.07, 0.075, 0.06, 8]} /></mesh>
    </group>
  );
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={m} castShadow><capsuleGeometry args={[0.36, 0.9, 6, 14]} /></mesh>
      <mesh position={[0, 1.15, 0.85]} scale={[0.75, 0.8, 1.1]} material={m} castShadow><sphereGeometry args={[0.26, 14, 10]} /></mesh>
      <mesh position={[0, 1.05, 1.13]} scale={[1, 0.7, 0.6]} material={std('#D8B8A0', 0.8)}><sphereGeometry args={[0.15, 12, 10]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.08, 1.32, 1.0]} material={std('#140E0A', 0.3)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`c${k}`} position={[k * 0.22, 1.42, 0.8]} rotation={[0, 0, -k * 1.0]} material={std('#F0E6D0', 0.5)}><coneGeometry args={[0.04, 0.26, 8]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`o${k}`} position={[k * 0.25, 1.28, 0.72]} rotation={[0, 0, -k * 0.4]} scale={[1, 0.4, 0.7]} material={m}><sphereGeometry args={[0.09, 8, 6]} /></mesh>)}
      {jambe(0.2, 0.5, 0)}{jambe(-0.2, 0.5, Math.PI)}{jambe(0.2, -0.5, Math.PI)}{jambe(-0.2, -0.5, 0)}
      <mesh position={[0, 0.95, -0.85]} rotation={[0.4, 0, 0]} material={m}><cylinderGeometry args={[0.02, 0.02, 0.6, 6]} /></mesh>
    </group>
  );
};
export const CHAR_SIEGE: V3 = [0, 0.95, -0.6]; // plancher de la charrette (repère local), où « assoir » un personnage
export const Charrette: React.FC<{ at: V3; ry?: number; f: number; roule?: number }> = ({ at, ry = 0, f, roule = 0 }) => {
  const bois = std('#8A6440', 0.9);
  const rot = (f / 30) * roule * 1.4;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* caisse ouverte */}
      <mesh position={[0, 0.9, -0.6]} material={bois} castShadow receiveShadow><boxGeometry args={[1.4, 0.08, 2.2]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.68, 1.15, -0.6]} material={bois} castShadow><boxGeometry args={[0.06, 0.45, 2.2]} /></mesh>)}
      <mesh position={[0, 1.15, -1.68]} material={bois} castShadow><boxGeometry args={[1.4, 0.45, 0.06]} /></mesh>
      {/* foin */}
      <mesh position={[0, 1.0, -1.1]} scale={[1.2, 0.3, 1]} material={std('#D8B860', 1)}><sphereGeometry args={[0.5, 10, 8]} /></mesh>
      {/* roues pleines */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.82, 0.62, -0.6]} rotation={[rot, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={std('#6A4A2E', 0.9)} castShadow><cylinderGeometry args={[0.62, 0.62, 0.1, 18]} /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} position={[k * 0.055, 0, 0]} rotation={[(i * Math.PI) / 3, 0, 0]} material={std('#4A3020')}><boxGeometry args={[0.02, 1.1, 0.05]} /></mesh>)}
        </group>
      ))}
      {/* timon et joug */}
      <mesh position={[0, 0.95, 1.1]} rotation={[Math.PI / 2, 0, 0]} material={bois}><cylinderGeometry args={[0.04, 0.04, 2.4, 6]} /></mesh>
      <mesh position={[0, 1.42, 2.0]} rotation={[0, 0, Math.PI / 2]} material={bois}><cylinderGeometry args={[0.05, 0.05, 1.3, 8]} /></mesh>
      <Boeuf at={[-0.45, 0, 2.4]} f={f} seed={0} marche={roule} />
      <Boeuf at={[0.45, 0, 2.4]} f={f} seed={1.4} robe="#C8A07A" marche={roule} />
    </group>
  );
};

// ---------------------------------------------------------------- diligence à six chevaux
export const DIL_COCHER: V3 = [0, 2.15, 1.05]; // pieds du cocher sur la banquette (repère local)
export const Diligence: React.FC<{ at: V3; ry?: number; f: number; roule?: number; chevaux?: boolean; galop?: number }> = ({ at, ry = 0, f, roule = 0, chevaux = true, galop = 1 }) => {
  const rot = (f / 30) * roule * 3;
  const caisse = std('#A8302A', 0.55);
  const jaune = std('#E0B040', 0.6);
  const sombre = std('#2A1E18', 0.7);
  const roue = (x: number, z: number, r: number) => (
    <group key={`${x}${z}`} position={[x, r, z]} rotation={[rot / r, 0, 0]}>
      <mesh rotation={[0, Math.PI / 2, 0]} material={jaune} castShadow><torusGeometry args={[r, 0.04, 8, 28]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} rotation={[(i * Math.PI) / 7, 0, 0]} material={jaune}><boxGeometry args={[0.03, r * 2, 0.035]} /></mesh>)}
      <mesh rotation={[0, 0, Math.PI / 2]} material={sombre}><cylinderGeometry args={[0.08, 0.08, 0.16, 10]} /></mesh>
    </group>
  );
  const fen = canvasTex('gage-dil-fen', 256, 128, (g) => {
    g.fillStyle = '#A8302A'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#1E2A3A'; g.fillRect(40, 20, 176, 80);
    g.strokeStyle = '#E0B040'; g.lineWidth = 8; g.strokeRect(36, 16, 184, 88);
    g.fillStyle = 'rgba(160,200,240,0.35)'; g.fillRect(48, 26, 60, 30);
  });
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* caisse arrondie */}
      <mesh position={[0, 1.55, -0.3]} scale={[1, 1, 1.05]} material={caisse} castShadow><boxGeometry args={[1.5, 1.2, 1.9]} /></mesh>
      <mesh position={[0, 1.0, -0.3]} scale={[1, 0.4, 1]} material={caisse} castShadow><sphereGeometry args={[0.95, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.752, 1.62, -0.3]} rotation={[0, k * Math.PI / 2, 0]}><planeGeometry args={[1.5, 0.75]} /><meshStandardMaterial map={fen} roughness={0.6} /></mesh>)}
      <mesh position={[0, 2.18, -0.3]} material={jaune}><boxGeometry args={[1.56, 0.06, 2.0]} /></mesh>
      {/* bagages sur le toit */}
      <mesh position={[0.15, 2.38, -0.6]} material={std('#6A4A2E')} castShadow><boxGeometry args={[0.8, 0.34, 0.6]} /></mesh>
      <mesh position={[-0.3, 2.34, -0.05]} material={std('#3A4A5A')} castShadow><boxGeometry args={[0.5, 0.26, 0.4]} /></mesh>
      {/* banquette du cocher */}
      <mesh position={[0, 2.12, 0.95]} material={sombre} castShadow><boxGeometry args={[1.3, 0.1, 0.55]} /></mesh>
      <mesh position={[0, 1.55, 1.0]} rotation={[0.25, 0, 0]} material={caisse} castShadow><boxGeometry args={[1.2, 1.0, 0.5]} /></mesh>
      <mesh position={[0, 2.35, 0.7]} material={sombre}><boxGeometry args={[1.3, 0.4, 0.06]} /></mesh>
      {/* train et roues */}
      <mesh position={[0, 0.75, -0.2]} material={sombre}><boxGeometry args={[0.3, 0.12, 3.0]} /></mesh>
      {roue(0.82, -1.0, 0.75)}{roue(-0.82, -1.0, 0.75)}{roue(0.75, 0.9, 0.56)}{roue(-0.75, 0.9, 0.56)}
      <mesh position={[0, 0.7, 2.6]} rotation={[Math.PI / 2, 0, 0]} material={sombre}><cylinderGeometry args={[0.04, 0.04, 3.2, 6]} /></mesh>
      {chevaux && [0, 1, 2].map((rg) => [-1, 1].map((k) => (
        <ChevalCourse key={`${rg}${k}`} at={[k * 0.48, 0, 2.6 + rg * 1.85]} f={f} m={MONTURES[(rg * 2 + (k > 0 ? 1 : 0)) % 6]} nu s={0.62} speed={0.75} seed={rg * 2 + k} galop={galop} />
      )))}
    </group>
  );
};

// ---------------------------------------------------------------- explosion, calendrier, sacoche
export const Explosion: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  const k = Math.sin(Math.min(1, t * 2.5) * Math.PI / 2);
  const feu = Math.max(0, 1 - t * 2.2);
  const puffs = [[0, 0, 0], [0.4, 0.3, 0.1], [-0.4, 0.35, -0.1], [0.15, 0.7, 0], [-0.2, 0.9, 0.1], [0.3, 1.1, -0.1]];
  return (
    <group position={at} scale={s}>
      {feu > 0 && <mesh position={[0, 0.3, 0]} scale={0.3 + t * 1.6}><sphereGeometry args={[0.5, 14, 10]} /><meshBasicMaterial color="#FFB030" transparent opacity={feu} toneMapped={false} /></mesh>}
      {puffs.map((p, i) => (
        <mesh key={i} position={[p[0] * (0.5 + t), p[1] * (0.4 + t * 1.2), p[2]]} scale={(0.25 + t * 0.6) * k}>
          <sphereGeometry args={[0.6, 12, 9]} />
          <meshStandardMaterial color="#C8C0B4" roughness={1} transparent opacity={0.92 * (1 - t * 0.7)} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
export const Calendrier: React.FC<{ at: V3; s?: number; rouge?: number; k?: number }> = ({ at, s = 1, rouge = 1, k = 1 }) => {
  const tex = canvasTex('gage-calendrier', 1024, 1024, (g) => {
    g.fillStyle = '#F6F2E8'; g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = '#2A2A3A'; g.fillRect(0, 0, 1024, 150);
    g.fillStyle = '#F6F2E8'; g.font = '900 96px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TA VIE', 512, 80);
    const cols = 8, rows = 7, w = 112, h = 112, x0 = (1024 - cols * w) / 2, y0 = 190;
    for (let i = 0; i < 52; i++) {
      const x = x0 + (i % cols) * w, y = y0 + Math.floor(i / cols) * h;
      g.fillStyle = i === 37 ? '#D8262A' : '#DCE6D0'; g.fillRect(x + 8, y + 8, w - 16, h - 16);
      g.strokeStyle = '#2A2A3A'; g.lineWidth = 4; g.strokeRect(x + 8, y + 8, w - 16, h - 16);
      if (i === 37) { g.fillStyle = '#fff'; g.font = '900 64px Nunito, sans-serif'; g.fillText('!', x + w / 2, y + h / 2 + 4); }
    }
    void rows;
  });
  return (
    <group position={at} scale={s * k}>
      <mesh castShadow><boxGeometry args={[1.0, 1.0, 0.03]} /><meshStandardMaterial color="#2A2A3A" /></mesh>
      <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.98, 0.98]} /><meshStandardMaterial map={tex} roughness={0.8} emissive="#ffffff" emissiveIntensity={0.05 * rouge} /></mesh>
    </group>
  );
};
export const Sacoche: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.12, 0]} scale={[1, 0.8, 0.6]} material={std('#2A1A12', 0.5)} castShadow><cylinderGeometry args={[0.16, 0.2, 0.3, 14, 1, false, 0, Math.PI * 2]} /></mesh>
    <mesh position={[0, 0.27, 0]} rotation={[0, 0, Math.PI / 2]} material={std('#C8A048', 0.4, 0.7)}><torusGeometry args={[0.06, 0.012, 6, 14, Math.PI]} /></mesh>
  </group>
);

// ---------------------------------------------------------------- manuel debout (couverture vers +z)
const manuelTex = (titre: string, sous: string, fond: string) => canvasTex(`gage-manuel-${titre}-${sous}-${fond}`, 512, 704, (g) => {
  g.fillStyle = fond; g.fillRect(0, 0, 512, 704);
  g.strokeStyle = '#F4E8C8'; g.lineWidth = 12; g.strokeRect(24, 24, 464, 656);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#F4E8C8'; g.font = `900 ${Math.min(80, Math.floor(760 / Math.max(4, titre.length)))}px Nunito, sans-serif`; g.fillText(titre, 256, 200);
  g.fillStyle = '#FFD84A'; g.font = `900 ${Math.min(130, Math.floor(820 / Math.max(3, sous.length)))}px Nunito, sans-serif`; g.fillText(sous, 256, 430);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(60, 560, 392, 10);
});
export const Manuel: React.FC<{ at: V3; ry?: number; rz?: number; s?: number; titre: string; sous: string; fond?: string; glow?: number }> = ({ at, ry = 0, rz = 0, s = 1, titre, sous, fond = '#2A4A7A', glow = 0 }) => {
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: fond, roughness: 0.8 });
    const pages = new THREE.MeshStandardMaterial({ color: '#F0E6CC', roughness: 0.9 });
    const cover = new THREE.MeshStandardMaterial({ map: manuelTex(titre, sous, fond), roughness: 0.7, emissive: '#ffe8a0', emissiveIntensity: 0 });
    return [pages, side, pages, pages, cover, side];
  }, [titre, sous, fond]);
  (mats[4] as THREE.MeshStandardMaterial).emissiveIntensity = glow * 0.35;
  return (
    <group position={at} rotation={[0, ry, rz]} scale={s}>
      <mesh position={[0, 0.165, 0]} material={mats} castShadow><boxGeometry args={[0.24, 0.33, 0.06]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- vitrine de musée (crâne + barre couchée)
export const VIT_Y = 0.95; // dessus du socle
export const VitrineGage: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => {
  const verre = useMemo(() => new THREE.MeshStandardMaterial({ color: '#DDEEFF', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }), []);
  const bois = std('#4A2E1E', 0.6);
  const laiton = std('#C8A048', 0.35, 0.8);
  const etiquette = canvasTex('gage-etiquette', 512, 160, (g) => {
    g.fillStyle = '#F4EEDC'; g.fillRect(0, 0, 512, 160);
    g.fillStyle = '#1A1A1A'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 54px Nunito, sans-serif'; g.fillText('PHINEAS GAGE', 256, 58);
    g.font = '700 38px Nunito, sans-serif'; g.fillText('1823 – 1860', 256, 118);
  });
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, VIT_Y / 2, 0]} material={bois} castShadow receiveShadow><boxGeometry args={[1.45, VIT_Y, 0.75]} /></mesh>
      <mesh position={[0, VIT_Y - 0.01, 0]} material={laiton}><boxGeometry args={[1.5, 0.03, 0.8]} /></mesh>
      <mesh position={[0, VIT_Y - 0.25, 0.378]}><planeGeometry args={[0.5, 0.16]} /><meshStandardMaterial map={etiquette} roughness={0.8} /></mesh>
      {/* velours */}
      <mesh position={[0, VIT_Y + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.7]} /><meshStandardMaterial color="#5A1E2A" roughness={1} /></mesh>
      <Crane at={[-0.28, VIT_Y + 0.07, -0.08]} s={1.25} ry={0.25} />
      <Barre a={[-0.62, VIT_Y + 0.035, 0.2]} b={[0.5, VIT_Y + 0.035, 0.12]} r={0.02} />
      {/* cage de verre */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x * 0.72, VIT_Y + 0.33, z * 0.37]} material={laiton}><boxGeometry args={[0.025, 0.66, 0.025]} /></mesh>)}
      <mesh position={[0, VIT_Y + 0.66, 0]} material={laiton}><boxGeometry args={[1.47, 0.025, 0.77]} /></mesh>
      <mesh position={[0, VIT_Y + 0.33, 0.37]} material={verre} renderOrder={2}><planeGeometry args={[1.44, 0.64]} /></mesh>
      <mesh position={[0, VIT_Y + 0.33, -0.37]} material={verre} renderOrder={2}><planeGeometry args={[1.44, 0.64]} /></mesh>
    </group>
  );
};
