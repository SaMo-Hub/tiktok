import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import { canvasTex } from '../boulets3/objets';
import { Ciel, Montagnes } from '../jarre3/Ville';
import { std } from '../gage3/Decors';

// Décors de l'épisode 36 (les diamants semés, 1872). Unités : mètres, y en haut, caméra côté +z.
// - Plateau : plateau de grès du nord-ouest du Colorado, sol ocre rouge, armoise gris-vert, cailloux, buttes et mesas
//   rouges au fond (z < -25), montagnes enneigées au loin. `ambiance` : 'jour' | 'nuit' (lune, ciel bleu nuit) |
//   'automne' (lumière basse et dorée, King). Zone dégagée autour de l'origine (|x| < 6, z ∈ [-6 ; 6]).
// - Jardin : pelouse d'aujourd'hui, haie au fond (z = -3), massifs, clôture blanche, maison au fond.

const solTex = (key: string, base: string, tache: string, grain: string) => canvasTex(key, 512, 512, (g) => {
  const r = rand(key.length * 11);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const x = r() * 512, y = r() * 512, rr = 8 + r() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, tache); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1500; i++) { g.fillStyle = grain; g.fillRect(r() * 512, r() * 512, 3, 3); }
}, [40, 40]);

const flat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true });

// Butte de grès à sommet plat : prisme à 7 pans, bandes de couleur
const Mesa: React.FC<{ at: [number, number, number]; w: number; h: number; d: number; ry: number }> = ({ at, w, h, d, ry }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, h * 0.3, 0]} scale={[w, h * 0.6, d]} material={flat('#B0583A')} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.5, 1, 7]} /></mesh>
    <mesh position={[0, h * 0.7, 0]} scale={[w, h * 0.22, d]} material={flat('#C87A4E')} castShadow><cylinderGeometry args={[0.38, 0.42, 1, 7]} /></mesh>
    <mesh position={[0, h * 0.88, 0]} scale={[w, h * 0.14, d]} material={flat('#D8A070')} castShadow><cylinderGeometry args={[0.36, 0.38, 1, 7]} /></mesh>
  </group>
);
const Armoise: React.FC<{ at: [number, number, number]; s: number; c: string }> = ({ at, s, c }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.22, 0]} scale={[1, 0.6, 1]} material={flat(c)} castShadow><icosahedronGeometry args={[0.4, 0]} /></mesh>
    <mesh position={[0.22, 0.16, 0.1]} scale={[0.7, 0.5, 0.7]} material={flat(c)} castShadow><icosahedronGeometry args={[0.35, 0]} /></mesh>
  </group>
);

export type Ambiance = 'jour' | 'nuit' | 'automne';
export const Plateau: React.FC<{ children?: React.ReactNode; ambiance?: Ambiance }> = ({ children, ambiance = 'jour' }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('diam-sol', '#C07A50', 'rgba(150,80,50,0.45)', 'rgba(90,50,30,0.4)'), roughness: 1 }), []);
  const deco = useMemo(() => {
    const r = rand(23);
    return Array.from({ length: 110 }, () => {
      let x = (r() - 0.5) * 90, z = -6 - r() * 40;
      if (r() < 0.35) { z = (r() - 0.5) * 12; x = (r() < 0.5 ? -1 : 1) * (6 + r() * 30); }
      return { x, z, s: 0.4 + r() * 0.9, k: r() };
    });
  }, []);
  const mesas = useMemo(() => {
    const r = rand(9);
    return Array.from({ length: 9 }, (_, i) => ({ x: -160 + i * 40 + r() * 16, z: -45 - r() * 70, w: 18 + r() * 26, h: 9 + r() * 16, d: 12 + r() * 10, ry: r() * 3 }));
  }, []);
  const nuit = ambiance === 'nuit', aut = ambiance === 'automne';
  return (
    <group>
      {nuit ? <Ciel top="#0A1030" mid="#1C2A5A" horizon="#3A4A7A" id="diam-nuit" />
        : aut ? <Ciel top="#3A6AB8" mid="#A8C0E0" horizon="#F8D8A8" id="diam-aut" />
          : <Ciel top="#2F6CC4" mid="#8EC0EC" horizon="#F6E6C8" id="diam-jour" />}
      <fog attach="fog" args={[nuit ? '#1A2244' : aut ? '#E8C8A0' : '#EED8C0', 70, 380]} />
      <hemisphereLight args={nuit ? ['#6A80C8', '#2A1A20', 0.75] : ['#FFF0D8', '#9A5A3A', aut ? 0.7 : 0.9]} />
      <directionalLight position={nuit ? [-6, 12, 5] : aut ? [-12, 7, 6] : [8, 14, 7]} intensity={nuit ? 1.1 : aut ? 2.6 : 2.9} color={nuit ? '#A8B8FF' : aut ? '#FFD098' : '#FFF0D0'} castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-far={60} shadow-bias={-0.0004} />
      {nuit && <mesh position={[-60, 70, -260]} material={new THREE.MeshBasicMaterial({ color: '#F4F0D8', fog: false })}><circleGeometry args={[9, 28]} /></mesh>}
      <Montagnes z={-320} spread={900} seed={21} n={12} />
      {mesas.map((m, i) => <Mesa key={i} at={[m.x, 0, m.z]} w={m.w} h={m.h} d={m.d} ry={m.ry} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={sol} receiveShadow><planeGeometry args={[600, 400]} /></mesh>
      {deco.map((d, i) => d.k < 0.55
        ? <Armoise key={i} at={[d.x, 0, d.z]} s={d.s} c={d.k < 0.3 ? '#8A9A6A' : '#7A8A62'} />
        : <mesh key={i} position={[d.x, d.s * 0.2, d.z]} rotation={[i, i * 2.1, i * 0.7]} scale={[d.s * 0.6, d.s * 0.4, d.s * 0.5]} material={flat(d.k < 0.8 ? '#A8644A' : '#C8946A')} castShadow receiveShadow><dodecahedronGeometry args={[0.5, 0]} /></mesh>)}
      {children}
    </group>
  );
};

// Jardin d'aujourd'hui (analogie des œufs de Pâques)
export const Jardin: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const herbe = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('diam-herbe', '#6FA044', 'rgba(90,150,60,0.5)', 'rgba(50,90,30,0.35)'), roughness: 1 }), []);
  const fleurs = useMemo(() => {
    const r = rand(5);
    return Array.from({ length: 40 }, () => ({ x: (r() - 0.5) * 9, z: -2.2 - r() * 0.6, c: ['#F06A8A', '#F8D040', '#FFFFFF', '#B070E0'][Math.floor(r() * 4)] }));
  }, []);
  return (
    <group>
      <Ciel top="#3A7AD8" mid="#9ACCF4" horizon="#EAF4FA" id="diam-jardin" />
      <fog attach="fog" args={['#DDEEF6', 40, 200]} />
      <hemisphereLight args={['#FFFFFF', '#5A8A3A', 1.0]} />
      <directionalLight position={[6, 10, 6]} intensity={2.6} color="#FFF6E0" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={40} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={herbe} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      {/* haie */}
      <mesh position={[0, 0.7, -3.2]} material={flat('#3E7A34')} castShadow receiveShadow><boxGeometry args={[14, 1.4, 0.9]} /></mesh>
      {fleurs.map((p, i) => <mesh key={i} position={[p.x, 0.12, p.z]} material={flat(p.c)}><icosahedronGeometry args={[0.07, 0]} /></mesh>)}
      {/* maison au fond */}
      <mesh position={[2.5, 2.2, -9]} material={flat('#F0E4CC')} castShadow><boxGeometry args={[8, 4.4, 5]} /></mesh>
      <mesh position={[2.5, 5.2, -9]} rotation={[0, Math.PI / 4, 0]} scale={[1, 0.5, 1]} material={flat('#B8503A')}><coneGeometry args={[5.8, 3.2, 4]} /></mesh>
      {[-1.5, 1.2, 4.2].map((x) => <mesh key={x} position={[x, 2.6, -6.48]} material={flat('#7AA8D0')}><boxGeometry args={[1.1, 1.2, 0.05]} /></mesh>)}
      {/* clôture blanche sur les côtés */}
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-7 + i * 0.25 * 0 + (i < 8 ? -0 : 14) * 0, 0.5, 2 - i * 0.5]} material={flat('#F4F4F0')}><boxGeometry args={[0.08, 1, 0.08]} /></mesh>)}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- BANQUE (San Francisco, 1872) / BIJOUTERIE (New York)
// Salle à papier peint, parquet, comptoir à guichet grillagé à droite (x ≈ 1,6, z = -2,4), grand bureau à plateau de cuir
// vert au centre (dessus à TABLE_Y, centre en TABLE), coffre-fort à gauche du fond, lampes à gaz, enseigne au fond.
// `bijouterie` : vitrines éclairées au lieu du guichet, papier peint bleu nuit.
export const TABLE_Y = 0.8;
export const TABLE: [number, number, number] = [0, 0, -0.9];
export const Banque: React.FC<{ children?: React.ReactNode; enseigne?: string; bijouterie?: boolean }> = ({ children, enseigne = 'BANQUE · SAN FRANCISCO', bijouterie = false }) => {
  const papier = useMemo(() => canvasTex(`diam-papier-${bijouterie}`, 128, 128, (g) => {
    g.fillStyle = bijouterie ? '#24304A' : '#2E4A3A'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = bijouterie ? 'rgba(200,170,100,0.35)' : 'rgba(220,200,140,0.3)'; g.lineWidth = 4;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(16 + i * 32, 0); g.lineTo(16 + i * 32, 128); g.stroke(); }
  }, [8, 3]), [bijouterie]);
  const parquet = useMemo(() => canvasTex('diam-parquet', 256, 256, (g) => {
    const r = rand(4);
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgb(${100 + r() * 25},${62 + r() * 15},${36 + r() * 10})`; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, i * 32, 256, 2); g.fillRect(((i * 97) % 256), i * 32, 2, 32); }
  }, [10, 10]), []);
  const plaque = useMemo(() => canvasTex(`diam-plaque-${enseigne}`, 1024, 150, (g) => {
    g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 1024, 150);
    g.strokeStyle = '#C8A060'; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 140);
    let fs = 90; g.font = `900 ${fs}px Georgia, serif`;
    while (g.measureText(enseigne).width > 940 && fs > 30) { fs -= 2; g.font = `900 ${fs}px Georgia, serif`; }
    g.fillStyle = '#F5D33A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(enseigne, 512, 80);
  }), [enseigne]);
  const mur = useMemo(() => new THREE.MeshStandardMaterial({ map: papier, roughness: 0.9 }), [papier]);
  const or = std('#C8A060', 0.35, 0.7);
  return (
    <group>
      <color attach="background" args={['#1a1210']} />
      <hemisphereLight args={['#ffe8c8', '#3a2a20', 0.75]} />
      <directionalLight position={[2, 6, 5]} intensity={1.3} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial map={parquet} roughness={0.6} /></mesh>
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#3A2A22" /></mesh>
      <mesh position={[0, 2, -4.2]} material={mur} receiveShadow><planeGeometry args={[12, 4]} /></mesh>
      <mesh position={[-5.5, 2, 0]} rotation={[0, Math.PI / 2, 0]} material={mur}><planeGeometry args={[12, 4]} /></mesh>
      <mesh position={[5.5, 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mur}><planeGeometry args={[12, 4]} /></mesh>
      <mesh position={[0, 0.5, -4.18]} material={std('#3A1E14', 0.8)}><planeGeometry args={[12, 1]} /></mesh>
      <mesh position={[0, 3.2, -4.15]}><planeGeometry args={[3.6, 0.53]} /><meshStandardMaterial map={plaque} /></mesh>
      {/* tableaux au mur */}
      {[-2.4, 2.4].map((x) => (
        <group key={x} position={[x, 2.1, -4.15]}>
          <mesh material={or}><boxGeometry args={[1.1, 0.8, 0.04]} /></mesh>
          <mesh position={[0, 0, 0.025]} material={std(x < 0 ? '#5A6A3A' : '#7A4A3A', 0.9)}><planeGeometry args={[0.94, 0.64]} /></mesh>
        </group>
      ))}
      {/* grand bureau à plateau de cuir vert */}
      <group position={TABLE}>
        <mesh position={[0, TABLE_Y - 0.03, 0]} material={std('#4A2614', 0.5)} castShadow receiveShadow><boxGeometry args={[1.8, 0.06, 0.9]} /></mesh>
        <mesh position={[0, TABLE_Y + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#2E5A3A', 0.8)}><planeGeometry args={[1.6, 0.7]} /></mesh>
        {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, (TABLE_Y - 0.06) / 2, 0]} material={std('#3A1E10', 0.6)} castShadow><boxGeometry args={[0.5, TABLE_Y - 0.06, 0.8]} /></mesh>)}
        <mesh position={[0.62, TABLE_Y + 0.05, -0.25]} material={std('#1a1a1a', 0.4, 0.3)}><cylinderGeometry args={[0.05, 0.06, 0.1, 10]} /></mesh>
      </group>
      {bijouterie ? (
        // vitrines éclairées le long du mur de droite
        [-2.2, -0.9].map((z) => (
          <group key={z} position={[2.6, 0, z]}>
            <mesh position={[0, 0.45, 0]} material={std('#3A1E10', 0.5)} castShadow><boxGeometry args={[1.4, 0.9, 0.7]} /></mesh>
            <mesh position={[0, 1.08, 0]}><boxGeometry args={[1.36, 0.36, 0.66]} /><meshStandardMaterial color="#DDF0FF" transparent opacity={0.22} roughness={0.05} /></mesh>
            <mesh position={[0, 0.92, 0]} material={new THREE.MeshStandardMaterial({ color: '#E8E0F0', emissive: '#FFF4D8', emissiveIntensity: 0.6 })}><boxGeometry args={[1.3, 0.02, 0.6]} /></mesh>
          </group>
        ))
      ) : (
        <>
          {/* comptoir à guichet grillagé */}
          <mesh position={[2.6, 0.55, -2.4]} material={std('#5A2E18', 0.5)} castShadow receiveShadow><boxGeometry args={[3.2, 1.1, 0.6]} /></mesh>
          <mesh position={[2.6, 1.13, -2.4]} material={or}><boxGeometry args={[3.3, 0.06, 0.7]} /></mesh>
          {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[1.4 + i * 0.18, 1.7, -2.6]} material={or}><cylinderGeometry args={[0.01, 0.01, 1.1, 6]} /></mesh>)}
        </>
      )}
      {/* coffre-fort au fond à gauche */}
      <group position={[-2.6, 0, -3.6]}>
        <mesh position={[0, 0.8, 0]} material={std('#2A3A3A', 0.4, 0.5)} castShadow><boxGeometry args={[1.1, 1.6, 0.8]} /></mesh>
        <mesh position={[0, 0.85, 0.41]} rotation={[Math.PI / 2, 0, 0]} material={or}><cylinderGeometry args={[0.16, 0.16, 0.04, 20]} /></mesh>
        <mesh position={[-0.25, 1.3, 0.41]} material={or}><boxGeometry args={[0.4, 0.1, 0.02]} /></mesh>
      </group>
      {/* lampes à gaz suspendues */}
      {[[-1.8, -0.8], [1.6, -1.2], [0, 1.6]].map(([x, z], i) => (
        <group key={i} position={[x, 3.2, z]}>
          <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.01, 0.01, 0.8, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
          <mesh><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color="#FFF0C8" emissive="#FFD890" emissiveIntensity={1.4} /></mesh>
          <pointLight intensity={3.5} distance={7} color="#FFD8A0" />
        </group>
      ))}
      {children}
    </group>
  );
};
