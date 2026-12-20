import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';
import { canvasTex } from '../hasard3/Decors';

// Décors de l'épisode 17 (Bohr et les duels de western). Unités : mètres.
// - Western : la grand-rue d'une ville de western en plein midi. Rue le long de x (z ∈ [-4 ; 5]), rangée de façades
//   à fausse devanture au fond (face avant en z = -6, porches jusqu'à z = -4,4) et rangée d'en face (z = 7,5, tournée
//   vers -z), mesas tout autour au loin. Duel : DUEL_G (méchant) et DUEL_D (héros) sur la rue, 5 m d'écart.
//   `bus` : un autobus rouge qui traverse la rue (abscisse du centre), pour le plan « esquiver un bus ».
// - Cinema : salle de cinéma des années 1930. Écran en z = -6,9 (film de western peint), rangées de fauteuils rouges
//   tournées vers l'écran ; un spectateur « assis » = marionnette debout enfoncée (SIEGE) derrière le dossier du rang
//   de devant, filmée depuis l'écran (caméra en z < rang, regard vers +z).

export const DUEL_G: V3 = [-1.2, 0, 0.6];
export const DUEL_D: V3 = [1.2, 0, 0.6];
export const RUE_Z0 = -6; // face avant des façades du fond

const sable = () => canvasTex('western-sable', 512, 512, (g) => {
  const r = rand(21);
  g.fillStyle = '#D8B47E'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${150 + r() * 50},${110 + r() * 40},${60 + r() * 30},0.35)`; g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 26, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(110,80,45,0.45)'; g.fillRect(r() * 512, r() * 512, 3, 3); }
}, [40, 40]);

const planches = (base: string, key: string) => canvasTex(`planches-${key}`, 256, 256, (g) => {
  const r = rand(key.length * 7 + 3);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; g.fillRect(0, y, 256, 30);
    g.fillStyle = 'rgba(40,24,12,0.55)'; g.fillRect(0, y + 30, 256, 2);
  }
}, [2, 3]);

type Bat = { x: number; w: number; h: number; c: string; sign: string; signC: string; porch: boolean };
const RANG_FOND: Bat[] = [
  { x: -21, w: 6.4, h: 5.2, c: '#B07A4A', sign: 'BARBIER', signC: '#2E5A8A', porch: true },
  { x: -14, w: 6.6, h: 6.4, c: '#9A5A3A', sign: 'SALOON', signC: '#8A2A22', porch: true },
  { x: -7, w: 6.2, h: 5.0, c: '#C8A070', sign: 'BANQUE', signC: '#2E6A4A', porch: false },
  { x: 0, w: 6.6, h: 6.0, c: '#A86A42', sign: 'HÔTEL', signC: '#6A2A5A', porch: true },
  { x: 7, w: 6.2, h: 4.8, c: '#D0B080', sign: 'SHÉRIF', signC: '#1E2E52', porch: true },
  { x: 14, w: 6.6, h: 5.6, c: '#8A6A4A', sign: 'ÉPICERIE', signC: '#8A4A1E', porch: true },
  { x: 21, w: 6.4, h: 5.0, c: '#B88A5A', sign: 'FORGE', signC: '#3A3236', porch: false },
];
const RANG_FACE: Bat[] = [
  { x: -17.5, w: 6.4, h: 5.4, c: '#A0704A', sign: 'POSTE', signC: '#2E5A8A', porch: true },
  { x: -10.5, w: 6.6, h: 6.0, c: '#C09060', sign: 'ÉCURIE', signC: '#6A3A1E', porch: false },
  { x: -3.5, w: 6.2, h: 5.2, c: '#9A6040', sign: 'CROQUE-MORT', signC: '#1E1A1E', porch: true },
  { x: 3.5, w: 6.6, h: 6.2, c: '#B88A5A', sign: 'GAZETTE', signC: '#8A2A22', porch: true },
  { x: 10.5, w: 6.2, h: 5.0, c: '#A87A52', sign: 'PENSION', signC: '#2E6A4A', porch: true },
  { x: 17.5, w: 6.4, h: 5.6, c: '#C8A070', sign: 'SELLERIE', signC: '#6A2A5A', porch: false },
];

// Une façade à fausse devanture, face vers +z (porche et enseigne)
const Facade: React.FC<{ b: Bat; i: number }> = ({ b, i }) => {
  const mats = useMemo(() => {
    const t = planches(b.c, b.c).clone(); t.needsUpdate = true; t.repeat.set(b.w / 2, b.h / 2);
    const signTex = textTex(`west-${b.sign}`, 1024, 220, '#F0E2C0', [{ text: b.sign, size: Math.min(150, Math.floor(980 / (b.sign.length * 0.72))), y: 118, color: b.signC, weight: 900, font: 'Georgia, serif' }], '#3a2a1a');
    return {
      mur: new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }),
      bois: new THREE.MeshStandardMaterial({ color: '#6A4A2E', roughness: 0.9 }),
      sombre: new THREE.MeshStandardMaterial({ color: '#2A1E1A', roughness: 1 }),
      vitre: new THREE.MeshStandardMaterial({ color: '#3A5068', roughness: 0.2, metalness: 0.3 }),
      sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }),
      toit: new THREE.MeshStandardMaterial({ color: '#5A4232', roughness: 0.95, side: THREE.DoubleSide }),
    };
  }, [b]);
  const hb = b.h - 1.2; // hauteur du bâtiment derrière la fausse devanture
  return (
    <group position={[b.x, 0, 0]}>
      {/* corps du bâtiment (vers -z) et fausse devanture plus haute */}
      <mesh position={[0, hb / 2, -4]} material={mats.mur} castShadow receiveShadow><boxGeometry args={[b.w - 0.1, hb, 8]} /></mesh>
      <mesh position={[0, b.h / 2, -0.05]} material={mats.mur} castShadow receiveShadow><boxGeometry args={[b.w, b.h, 0.1]} /></mesh>
      <mesh position={[0, b.h + 0.06, -0.05]} material={mats.bois}><boxGeometry args={[b.w + 0.2, 0.12, 0.2]} /></mesh>
      {/* enseigne */}
      <mesh position={[0, b.h - 0.85, 0.02]} material={mats.sign}><planeGeometry args={[b.w * 0.82, b.w * 0.82 * 0.215]} /></mesh>
      {/* porte battante et fenêtres */}
      <mesh position={[0, 1.15, 0.01]} material={mats.sombre}><planeGeometry args={[1.2, 2.3]} /></mesh>
      {[-0.32, 0.32].map((x) => <mesh key={x} position={[x, 1.25, 0.04]} material={mats.bois}><boxGeometry args={[0.55, 1.0, 0.04]} /></mesh>)}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * b.w * 0.3, 1.55, 0.01]}>
          <mesh material={mats.vitre}><planeGeometry args={[1.2, 1.3]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={mats.bois}><boxGeometry args={[0.06, 1.3, 0.03]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={mats.bois}><boxGeometry args={[1.2, 0.06, 0.03]} /></mesh>
          {i % 2 === 0 && <mesh position={[0, 1.6, 0]} material={mats.vitre}><planeGeometry args={[0.9, 0.9]} /></mesh>}
        </group>
      ))}
      {/* porche : plancher, poteaux, auvent */}
      {b.porch && (
        <group>
          <mesh position={[0, 0.12, 0.8]} material={mats.bois} receiveShadow castShadow><boxGeometry args={[b.w, 0.24, 1.6]} /></mesh>
          {[-b.w / 2 + 0.15, b.w / 2 - 0.15, 0.9 - b.w / 6, -0.9 + b.w / 6].map((x) => <mesh key={x} position={[x, 1.55, 1.5]} material={mats.bois} castShadow><boxGeometry args={[0.14, 2.9, 0.14]} /></mesh>)}
          <mesh position={[0, 3.05, 0.78]} rotation={[0.22, 0, 0]} material={mats.toit} castShadow><boxGeometry args={[b.w + 0.1, 0.06, 1.75]} /></mesh>
          <mesh position={[0, 1.0, 1.5]} material={mats.bois}><boxGeometry args={[b.w * 0.5, 0.08, 0.08]} /></mesh>
        </group>
      )}
    </group>
  );
};

const Mesas: React.FC = () => {
  const list = useMemo(() => {
    const r = rand(33);
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 + r() * 0.2;
      const d = 160 + r() * 90;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, w: 18 + r() * 30, h: 14 + r() * 26, c: ['#B8603A', '#C87848', '#A85A3A', '#D08A58'][i % 4] };
    });
  }, []);
  return (
    <group>
      {list.map((m, i) => (
        <group key={i} position={[m.x, 0, m.z]}>
          <mesh position={[0, m.h / 2, 0]}><cylinderGeometry args={[m.w * 0.42, m.w * 0.6, m.h, 7]} /><meshStandardMaterial color={m.c} roughness={1} flatShading /></mesh>
          <mesh position={[0, m.h + 0.4, 0]}><cylinderGeometry args={[m.w * 0.44, m.w * 0.42, 0.8, 7]} /><meshStandardMaterial color="#8A4A2E" roughness={1} flatShading /></mesh>
        </group>
      ))}
    </group>
  );
};

const Tonneau: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.9, 14]} /><meshStandardMaterial color="#8A5A32" roughness={0.9} /></mesh>
    {[0.15, 0.75].map((y) => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.305, 0.02, 6, 20]} /><meshStandardMaterial color="#3a3236" /></mesh>)}
  </group>
);
// Barre d'attache des chevaux et abreuvoir
const Attache: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 1.1, 0.5, 0]} castShadow><boxGeometry args={[0.12, 1.0, 0.12]} /><meshStandardMaterial color="#6A4A2E" /></mesh>)}
    <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[2.4, 0.1, 0.1]} /><meshStandardMaterial color="#6A4A2E" /></mesh>
    <mesh position={[0, 0.25, 0.5]} castShadow><boxGeometry args={[1.8, 0.5, 0.5]} /><meshStandardMaterial color="#7A5232" /></mesh>
    <mesh position={[0, 0.48, 0.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.7, 0.4]} /><meshStandardMaterial color="#5A8AB0" roughness={0.1} /></mesh>
  </group>
);
// Virevoltant (boule d'herbes sèches) qui roule le long de x
const Virevoltant: React.FC<{ x: number; z: number; f: number }> = ({ x, z, f }) => (
  <group position={[x, 0.32 + Math.abs(Math.sin(f / 7)) * 0.15, z]} rotation={[0, 0, -f / 6]}>
    {[0, 1, 2, 3].map((k) => <mesh key={k} rotation={[k * 0.8, k * 1.3, 0]}><torusGeometry args={[0.28, 0.025, 4, 10]} /><meshStandardMaterial color="#A8864A" roughness={1} /></mesh>)}
  </group>
);

// Autobus rouge à impériale (face avant vers +x), centre en (x, 0, z)
export const Bus: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const mats = useMemo(() => ({
    rouge: new THREE.MeshStandardMaterial({ color: '#C8302A', roughness: 0.45 }),
    vitre: new THREE.MeshStandardMaterial({ color: '#2A3A52', roughness: 0.1, metalness: 0.4 }),
    noir: new THREE.MeshStandardMaterial({ color: '#1E1A1E', roughness: 0.8 }),
    phare: new THREE.MeshStandardMaterial({ color: '#fff6d0', emissive: '#fff0b0', emissiveIntensity: 0.8 }),
    plaque: new THREE.MeshStandardMaterial({ map: textTex('bus-ligne', 512, 128, '#1E1A1E', [{ text: 'LIGNE 21', size: 80, y: 66, color: '#F5D33A' }]) }),
  }), []);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.25, 0]} material={mats.rouge} castShadow><boxGeometry args={[8.5, 3.9, 2.5]} /></mesh>
      {[1.55, 3.3].map((y) => [-3, -1.5, 0, 1.5, 3].map((xx) => (
        <group key={`${y}${xx}`}>
          <mesh position={[xx, y, 1.26]} material={mats.vitre}><planeGeometry args={[1.25, 0.8]} /></mesh>
          <mesh position={[xx, y, -1.26]} rotation={[0, Math.PI, 0]} material={mats.vitre}><planeGeometry args={[1.25, 0.8]} /></mesh>
        </group>
      )))}
      <mesh position={[4.26, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.vitre}><planeGeometry args={[2.1, 1.1]} /></mesh>
      <mesh position={[4.27, 3.6, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.plaque}><planeGeometry args={[1.8, 0.45]} /></mesh>
      {[-0.8, 0.8].map((zz) => <mesh key={zz} position={[4.26, 0.8, zz]} rotation={[0, Math.PI / 2, 0]} material={mats.phare}><circleGeometry args={[0.16, 16]} /></mesh>)}
      {[-2.8, 2.6].map((xx) => [-1.15, 1.15].map((zz) => <mesh key={`${xx}${zz}`} position={[xx, 0.5, zz]} rotation={[Math.PI / 2, 0, 0]} material={mats.noir}><cylinderGeometry args={[0.5, 0.5, 0.35, 18]} /></mesh>))}
      <mesh position={[0, 0.32, 0]} material={mats.noir}><boxGeometry args={[8.3, 0.2, 2.3]} /></mesh>
    </group>
  );
};

export type WesternProps = { frame: number; bus?: number | null; virevoltant?: number | null; children?: React.ReactNode };
export const Western: React.FC<WesternProps> = ({ frame, bus = null, virevoltant = null, children }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: sable(), roughness: 1 }), []);
  const ornieres = useMemo(() => new THREE.MeshStandardMaterial({ color: '#B8905C', roughness: 1, transparent: true, opacity: 0.6 }), []);
  return (
    <group>
      <color attach="background" args={['#9cc4ec']} />
      <Ciel top="#2E6AC8" mid="#7AAEE6" horizon="#F0DCB8" id="western" />
      <hemisphereLight args={['#fff4e0', '#b08a5a', 0.8]} />
      <directionalLight position={[8, 18, 12]} intensity={2.6} color="#fff0d8" castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-camera-far={80} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={sol} receiveShadow><planeGeometry args={[700, 700]} /></mesh>
      {[-0.6, 1.8].map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]} material={ornieres}><planeGeometry args={[80, 0.35]} /></mesh>)}
      <group position={[0, 0, RUE_Z0]}>{RANG_FOND.map((b, i) => <Facade key={i} b={b} i={i} />)}</group>
      <group position={[0, 0, 7.5]} rotation={[0, Math.PI, 0]}>{RANG_FACE.map((b, i) => <Facade key={i} b={b} i={i + 1} />)}</group>
      <Mesas />
      {[[-10.2, 0, -3.8], [-9.6, 0, -3.6], [9.8, 0, -3.9], [17.2, 0, -3.9]].map((p, i) => <Tonneau key={i} at={p as V3} />)}
      <Attache at={[-5.2, 0, -3.4]} />
      <Attache at={[11.5, 0, 5.3]} />
      {/* poteau télégraphique */}
      {[-24, 24].map((x) => (
        <group key={x} position={[x, 0, -3.2]}>
          <mesh position={[0, 4, 0]}><cylinderGeometry args={[0.1, 0.13, 8, 8]} /><meshStandardMaterial color="#5A4232" /></mesh>
          <mesh position={[0, 7.4, 0]}><boxGeometry args={[1.6, 0.1, 0.1]} /><meshStandardMaterial color="#5A4232" /></mesh>
        </group>
      ))}
      {virevoltant !== null && <Virevoltant x={virevoltant} z={2.6} f={frame} />}
      {bus !== null && <Bus x={bus} z={1.0} />}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- cinéma
export const ECRAN = { y: 2.9, z: -6.9, w: 8, h: 4.5 };
export const RANGS = [-2.2, -1.0, 0.2, 1.4, 2.6];
// Position d'un spectateur (rang i, place x) : marionnette enfoncée pour que seuls la tête et le haut du buste dépassent
export const SIEGE = (rang: number, x: number, dy = -0.3): V3 => [x, dy, RANGS[rang]];

// Film projeté : désert de western, deux silhouettes en duel, soleil
const filmTex = (t: number) => canvasTex(`film-western-${t}`, 1024, 576, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#E8D8B0'); sky.addColorStop(1, '#F8F0DC');
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 576);
  g.fillStyle = '#FFF8E0'; g.beginPath(); g.arc(512, 140, 70, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#B8A888';
  [[60, 300, 220, 120], [760, 290, 230, 140]].forEach(([x, y, w, h]) => { g.fillRect(x, y, w, h); });
  g.fillStyle = '#8A7A62'; g.fillRect(0, 400, 1024, 176);
  const cowboy = (x: number, s: number, arm: number) => {
    g.fillStyle = '#1E1A1E';
    g.beginPath(); g.ellipse(x, 300, 40 * s, 10 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 22 * s, 270, 44 * s, 32);
    g.beginPath(); g.arc(x, 330, 24 * s, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 30 * s, 350, 60 * s, 90);
    g.fillRect(x - 26 * s, 440, 20 * s, 70); g.fillRect(x + 6 * s, 440, 20 * s, 70);
    g.save(); g.translate(x + 30 * s * Math.sign(arm || 1), 370); g.rotate(-arm); g.fillRect(0, -8, 70 * Math.sign(arm || 1), 16); g.restore();
  };
  cowboy(300, 1, t > 0 ? 1.4 : 0.1);
  cowboy(724, 1, t > 1 ? -1.4 : -0.1);
  g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 1024, 0, 2, 576);
});

export const Cinema: React.FC<{ frame: number; film?: number; children?: React.ReactNode }> = ({ frame, film = 0, children }) => {
  const mats = useMemo(() => ({
    mur: new THREE.MeshStandardMaterial({ color: '#5A1E26', roughness: 0.95, side: THREE.DoubleSide }),
    sol: new THREE.MeshStandardMaterial({ color: '#2A1A1E', roughness: 1 }),
    velours: new THREE.MeshStandardMaterial({ color: '#A82A32', roughness: 0.85 }),
    bois: new THREE.MeshStandardMaterial({ color: '#4A2E1E', roughness: 0.8 }),
    rideau: new THREE.MeshStandardMaterial({ color: '#8A1E26', roughness: 0.9 }),
    or: new THREE.MeshStandardMaterial({ color: '#C9A048', metalness: 0.5, roughness: 0.4 }),
    applique: new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffc870', emissiveIntensity: 1.4 }),
  }), []);
  const ecran = useMemo(() => new THREE.MeshBasicMaterial({ map: filmTex(film), toneMapped: false }), [film]);
  const flick = 1 + Math.sin(frame * 1.7) * 0.04 + Math.sin(frame * 0.53) * 0.05;
  const H = 5.2;
  return (
    <group>
      <color attach="background" args={['#0a0608']} />
      <hemisphereLight args={['#6a6a90', '#1a0e12', 0.35]} />
      {/* la lumière du film, depuis l'écran vers la salle */}
      <directionalLight position={[0, 3.2, -6]} intensity={1.7 * flick} color="#e8ecff" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-3} shadow-bias={-0.0005} target-position={[0, 0.8, 3]} />
      <pointLight position={[0, 2.4, -4.5]} intensity={6 * flick} distance={12} decay={2} color="#dfe6ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} material={mats.sol} receiveShadow><planeGeometry args={[13, 14]} /></mesh>
      <mesh position={[0, H / 2, -7.05]} material={mats.mur}><planeGeometry args={[13, H]} /></mesh>
      {[-6.5, 6.5].map((x) => <mesh key={x} position={[x, H / 2, -1]} rotation={[0, Math.PI / 2, 0]} material={mats.mur}><planeGeometry args={[14, H]} /></mesh>)}
      <mesh position={[0, H / 2, 6]} rotation={[0, Math.PI, 0]} material={mats.mur}><planeGeometry args={[13, H]} /></mesh>
      <mesh position={[0, H, -1]} rotation={[Math.PI / 2, 0, 0]} material={mats.mur}><planeGeometry args={[13, 14]} /></mesh>
      {/* écran, cadre doré, rideaux */}
      <mesh position={[0, ECRAN.y, ECRAN.z]} material={ecran}><planeGeometry args={[ECRAN.w, ECRAN.h]} /></mesh>
      <mesh position={[0, ECRAN.y, ECRAN.z - 0.02]} material={mats.or}><planeGeometry args={[ECRAN.w + 0.3, ECRAN.h + 0.3]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (ECRAN.w / 2 + 0.8), H / 2, ECRAN.z + 0.1]} material={mats.rideau}><boxGeometry args={[1.4, H, 0.2]} /></mesh>)}
      <mesh position={[0, 0.3, ECRAN.z + 0.6]} material={mats.bois}><boxGeometry args={[10, 0.6, 1.2]} /></mesh>
      {/* appliques murales */}
      {[-4, 0, 4].map((z) => [-6.4, 6.4].map((x) => <mesh key={`${x}${z}`} position={[x, 3, z]} material={mats.applique}><sphereGeometry args={[0.14, 12, 8]} /></mesh>))}
      {/* fauteuils : assise, dossier (côté +z), accoudoirs */}
      {RANGS.map((z, ri) => Array.from({ length: 13 }, (_, k) => -3.6 + k * 0.6).map((x) => (
        <group key={`${ri}${x}`} position={[x, 0, z]}>
          <mesh position={[0, 0.42, 0.05]} material={mats.velours} castShadow><boxGeometry args={[0.52, 0.12, 0.45]} /></mesh>
          <mesh position={[0, 0.7, 0.3]} material={mats.velours} castShadow receiveShadow><boxGeometry args={[0.54, 0.62, 0.1]} /></mesh>
          <mesh position={[0.29, 0.55, 0.1]} material={mats.bois}><boxGeometry args={[0.05, 0.3, 0.5]} /></mesh>
        </group>
      )))}
      {children}
    </group>
  );
};
