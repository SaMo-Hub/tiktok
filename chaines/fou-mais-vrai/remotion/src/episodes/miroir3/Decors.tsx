import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';
import { canvasTex } from '../hasard3/Decors';
import { Mur } from '../reveil3/Decors';
import { Eclat, Manipulateur } from './objets';

// Décors de l'épisode 23 (le miroir des courses). Unités : mètres, y en haut.
// - Hippodrome : la ligne droite d'arrivée le long de x (piste en terre z ∈ [-3 ; 5], les chevaux courent vers -x, c'est-à-dire
//   vers la droite de l'image quand on regarde depuis les tribunes vers +z). Tribunes à gradins derrière (z < -6), poteau
//   d'arrivée en x = 0. Au-delà de la piste : la pelouse, une haute palissade (z = 11), les arbres du fermier (avec un
//   télégraphiste perché, ARBRE_SIEGE), la ville au loin et son grand immeuble (IMM) dont le dernier étage est une vraie pièce
//   (BUREAU_SOL) : une caméra dans la pièce regarde l'hippodrome par la fenêtre (vers -z).
//   Cabane du télégraphe (CABANE) au bout des tribunes, avec la boîte où arrivent les fils (BOITE) et un poteau.
// - SalleParis : salle de paris en ville (tableau des cotes au fond, guichet grillagé, télégraphe sur le comptoir).

// ---------------------------------------------------------------- repères de l'hippodrome
export const PISTE_Z0 = -3.2;
export const PISTE_Z1 = 5.2;
export const GRADIN = (i: number) => ({ y: 0.6 + 0.5 * i, z: -6 - 1.1 * (i + 0.5) });
export const PLACE = (i: number, x: number): V3 => [x, GRADIN(i).y, GRADIN(i).z];
export const ARRIVEE_X = -7;
export const IMM: V3 = [22, 0, 100]; // pied du grand immeuble (centre)
export const IMM_W = 12;
export const BUREAU_SOL = 27; // plancher du dernier étage
export const FENETRE: V3 = [IMM[0], BUREAU_SOL + 1.5, IMM[2] - IMM_W / 2]; // centre de la fenêtre (face -z)
export const ARBRE_SIEGE: V3 = [-15, 3.24, 14.6]; // plateforme de l'arbre loué (côté piste)
export const CABANE: V3 = [30, 0, -6.5];
export const BOITE: V3 = [27.6, 1.45, -4.6]; // boîte de raccordement des fils (sur un poteau bas)

const terreTex = () => canvasTex('piste-terre', 512, 512, (g) => {
  const r = rand(5);
  g.fillStyle = '#B88A5A'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${130 + r() * 50},${90 + r() * 40},${50 + r() * 30},0.35)`; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 22, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(90,60,35,0.35)'; g.lineWidth = 2; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + 30, y + (r() - 0.5) * 6); g.stroke(); }
}, [60, 4]);
const herbeTex = () => canvasTex('piste-herbe', 256, 256, (g) => {
  const r = rand(9);
  g.fillStyle = '#5E9A44'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${60 + r() * 50},${120 + r() * 50},${40 + r() * 30},0.5)`; g.fillRect(r() * 256, r() * 256, 3, 6); }
}, [120, 120]);
const boisTex = (key: string, base: string) => canvasTex(key, 256, 256, (g) => {
  const r = rand(key.length * 11);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(40,24,12,0.5)'; g.fillRect(0, y + 30, 256, 2); }
}, [8, 2]);

// Lisse blanche (poteaux + main courante) le long de x
const Lisse: React.FC<{ z: number; x0?: number; x1?: number }> = ({ z, x0 = -120, x1 = 120 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 0.5 }), []);
  const geo = useMemo(() => new THREE.BoxGeometry(0.08, 1.1, 0.08), []);
  const mats = useMemo(() => Array.from({ length: Math.floor((x1 - x0) / 2.5) }, (_, i) => place(x0 + i * 2.5, 0.55, z)), [x0, x1, z]);
  return (
    <group>
      <Instanced geo={geo} mat={mat} mats={mats} shadow />
      <mesh position={[(x0 + x1) / 2, 1.08, z]} material={mat} castShadow><boxGeometry args={[x1 - x0, 0.09, 0.12]} /></mesh>
    </group>
  );
};

// Foule instanciée sur les gradins (corps + tête + chapeau), sans le trou réservé aux personnages
const COULEURS = ['#3A3A44', '#6A4A30', '#2E4A6A', '#7A3A3A', '#C8B8A0', '#4A5A3A', '#E8E0D0', '#8A5A8A'];
const Foule: React.FC<{ trou?: [number, number]; rangs?: number }> = ({ trou = [-2.5, 4.4], rangs = 8 }) => {
  const groups = useMemo(() => {
    const r = rand(77);
    const out: { body: THREE.Matrix4[]; head: THREE.Matrix4[]; hat: THREE.Matrix4[] }[] = COULEURS.map(() => ({ body: [], head: [], hat: [] }));
    for (let i = 0; i < rangs; i++) {
      const { y, z } = GRADIN(i);
      for (let x = -24; x <= 24; x += 0.75 + r() * 0.5) {
        if (x > trou[0] && x < trou[1]) continue;
        if (r() < 0.12) continue;
        const k = Math.floor(r() * COULEURS.length);
        const s = 0.9 + r() * 0.2;
        const dz = (r() - 0.5) * 0.2;
        out[k].body.push(place(x, y + 0.5 * s, z + dz, 0, s));
        out[(k + 3) % COULEURS.length].head.push(place(x, y + 1.15 * s, z + dz, 0, s));
        out[r() < 0.5 ? 0 : (k + 5) % COULEURS.length].hat.push(place(x, y + 1.33 * s, z + dz, 0, s));
      }
    }
    return out;
  }, [trou, rangs]);
  const geos = useMemo(() => ({
    body: new THREE.CapsuleGeometry(0.2, 0.5, 4, 8),
    head: new THREE.SphereGeometry(0.17, 12, 10),
    hat: new THREE.CylinderGeometry(0.16, 0.2, 0.12, 12),
  }), []);
  const mats = useMemo(() => COULEURS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })), []);
  const peau = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E8C0A0', roughness: 0.7 }), []);
  return (
    <group>
      {groups.map((g, k) => (
        <group key={k}>
          {g.body.length > 0 && <Instanced geo={geos.body} mat={mats[k]} mats={g.body} />}
          {g.head.length > 0 && <Instanced geo={geos.head} mat={peau} mats={g.head} />}
          {g.hat.length > 0 && <Instanced geo={geos.hat} mat={mats[k]} mats={g.hat} />}
        </group>
      ))}
    </group>
  );
};

// Tribunes : gradins, mur du fond, toit sur poteaux, enseigne
const Tribunes: React.FC<{ foule?: boolean; trou?: [number, number] }> = ({ foule = true, trou }) => {
  const bois = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('gradins', '#C8A878'), roughness: 0.8 }), []);
  const rouge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#A83A2E', roughness: 0.7 }), []);
  const blanc = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F0EADC', roughness: 0.6 }), []);
  const enseigne = useMemo(() => textTex('enseigne-hippo', 1024, 160, '#1E2E5A', [{ text: 'HIPPODROME', size: 110, color: '#F5D33A', y: 86 }], '#F5D33A'), []);
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const { y, z } = GRADIN(i);
        return <mesh key={i} position={[0, y / 2, z]} material={bois} receiveShadow castShadow><boxGeometry args={[52, y, 1.1]} /></mesh>;
      })}
      <mesh position={[0, 5, -15.3]} material={rouge} receiveShadow><boxGeometry args={[52, 10, 0.4]} /></mesh>
      {[-26, 26].map((x) => <mesh key={x} position={[x, 4.5, -10.5]} material={rouge} castShadow><boxGeometry args={[0.4, 9, 9.6]} /></mesh>)}
      {/* toit en pente */}
      <mesh position={[0, 9.0, -10.3]} rotation={[-0.16, 0, 0]} material={blanc} castShadow><boxGeometry args={[53, 0.25, 10.6]} /></mesh>
      <mesh position={[0, 9.95, -5.4]} material={rouge}><boxGeometry args={[53, 0.5, 0.3]} /></mesh>
      {[-24, -16, -8, 8, 16, 24].map((x) => <mesh key={x} position={[x, 5, -5.6]} material={blanc} castShadow><cylinderGeometry args={[0.12, 0.12, 9.6, 10]} /></mesh>)}
      <mesh position={[0, 10.7, -5.3]}><planeGeometry args={[9, 1.4]} /><meshStandardMaterial map={enseigne} /></mesh>
      {/* fanions sur le toit */}
      {[-20, -10, 0, 10, 20].map((x, i) => (
        <group key={x} position={[x, 10.6, -9]}>
          <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.04, 0.04, 2, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0.4, 1.7, 0]}><planeGeometry args={[0.8, 0.5]} /><meshStandardMaterial color={['#C0302A', '#2E6AB0', '#E8B830', '#3A8A4A', '#C0302A'][i]} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {foule && <Foule trou={trou} />}
    </group>
  );
};

// Poteau d'arrivée (disque rayé) et tour des juges sur la pelouse
const Arrivee: React.FC = () => {
  const disque = useMemo(() => canvasTex('disque-arrivee', 128, 128, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#C0302A' : '#ffffff'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 64, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4); g.fill(); }
  }), []);
  return (
    <group>
      <group position={[ARRIVEE_X, 0, PISTE_Z0 - 0.3]}>
        <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 3.2, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 3.3, 0]} rotation={[0, 0, 0]}><circleGeometry args={[0.45, 24]} /><meshStandardMaterial map={disque} side={THREE.DoubleSide} /></mesh>
      </group>
      <group position={[ARRIVEE_X, 0, PISTE_Z1 + 1.2]}>
        {[[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].map(([x, z], i) => <mesh key={i} position={[x, 1.6, z]} castShadow><boxGeometry args={[0.12, 3.2, 0.12]} /><meshStandardMaterial color="#F0EADC" /></mesh>)}
        <mesh position={[0, 3.4, 0]} castShadow><boxGeometry args={[2.2, 1.2, 2.2]} /><meshStandardMaterial color="#F0EADC" /></mesh>
        <mesh position={[0, 3.5, -1.11]}><planeGeometry args={[1.6, 0.6]} /><meshStandardMaterial color="#2a2a30" /></mesh>
        <mesh position={[0, 4.2, 0]}><coneGeometry args={[1.8, 0.8, 4]} /><meshStandardMaterial color="#A83A2E" /></mesh>
      </group>
    </group>
  );
};

// Arbre feuillu (robinier) : tronc + houppier en boules
export const Arbre: React.FC<{ at: V3; s?: number; seed?: number; plateforme?: boolean }> = ({ at, s = 1, seed = 1, plateforme = false }) => {
  const r = rand(seed);
  const blobs = useMemo(() => plateforme
    ? [[0, 6.3, 0.9, 1.7], [1.5, 5.9, 1.2, 1.4], [-1.5, 6.0, 1.3, 1.5], [0.4, 7.2, 1.6, 1.5], [-0.7, 5.6, 2.1, 1.4]]
    : Array.from({ length: 7 }, () => [(r() - 0.5) * 3.2, 4.2 + r() * 2.2, (r() - 0.5) * 3.2, 1.3 + r() * 0.9]), [seed, plateforme]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.2, 0.32, 4.4, 8]} /><meshStandardMaterial color="#5A3E2A" roughness={0.9} /></mesh>
      {blobs.map(([x, y, z, rr], i) => <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[rr, 1]} /><meshStandardMaterial color={i % 2 ? '#4E8A3A' : '#5E9A44'} roughness={0.9} flatShading /></mesh>)}
      {plateforme && <mesh position={[0, 3.2, -0.4]} castShadow><boxGeometry args={[1.4, 0.08, 1.0]} /><meshStandardMaterial color="#8A6A48" /></mesh>}
    </group>
  );
};

// Ville au loin (barres d'immeubles) et le grand immeuble à la pièce ouverte
const Ville: React.FC<{ lumiere?: number; appui?: number }> = ({ lumiere = 0, appui = 0 }) => {
  const r = rand(31);
  const blocs = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: -110 + i * 9 + r() * 4, z: 120 + r() * 30, w: 6 + r() * 5, h: 7 + r() * 12, c: ['#B8A08A', '#A88A70', '#C8B8A0', '#9A7A68'][i % 4] })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const fen = useMemo(() => canvasTex('imm-fenetres', 128, 256, (g) => {
    g.fillStyle = '#A85A3E'; g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) { g.fillStyle = '#2A3240'; g.fillRect(12 + x * 40, 10 + y * 32, 24, 20); g.fillStyle = '#EDE6D6'; g.fillRect(10 + x * 40, 30 + y * 32, 28, 3); }
  }, [3, 3]), []);
  const imm = useMemo(() => new THREE.MeshStandardMaterial({ map: fen, roughness: 0.8 }), [fen]);
  const H = BUREAU_SOL + 3.6;
  return (
    <group>
      {blocs.map((b, i) => <mesh key={i} position={[b.x, b.h / 2, b.z]}><boxGeometry args={[b.w, b.h, b.w]} /><meshStandardMaterial color={b.c} roughness={0.9} /></mesh>)}
      {/* le grand immeuble (le dernier étage est la pièce du télégraphiste) */}
      <mesh position={[IMM[0], BUREAU_SOL / 2, IMM[2]]} material={imm} castShadow><boxGeometry args={[IMM_W, BUREAU_SOL, IMM_W]} /></mesh>
      <PieceHaute lumiere={lumiere} appui={appui} />
      <mesh position={[IMM[0], H + 0.3, IMM[2]]}><boxGeometry args={[IMM_W + 0.6, 0.6, IMM_W + 0.6]} /><meshStandardMaterial color="#7A3A2A" /></mesh>
      {/* mât et fils qui partent du toit vers la ville */}
      <mesh position={[IMM[0] + 4, H + 3, IMM[2]]}><cylinderGeometry args={[0.1, 0.12, 6, 8]} /><meshStandardMaterial color="#3A2A1A" /></mesh>
    </group>
  );
};

// La pièce du dernier étage : murs percés, grande fenêtre vers l'hippodrome, bureau du télégraphiste
const PieceHaute: React.FC<{ lumiere: number; appui: number }> = ({ lumiere, appui }) => {
  const x0 = IMM[0] - IMM_W / 2, x1 = IMM[0] + IMM_W / 2, z0 = IMM[2] - IMM_W / 2, z1 = IMM[2] + IMM_W / 2;
  const mur = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D8C8A0', roughness: 0.9, side: THREE.DoubleSide }), []);
  const brique = useMemo(() => new THREE.MeshStandardMaterial({ color: '#A85A3E', roughness: 0.9, side: THREE.DoubleSide }), []);
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('plancher-haut', '#8A5A3A'), roughness: 0.8 }), []);
  const Y = BUREAU_SOL, H = 3.6;
  const fx = FENETRE[0];
  return (
    <group>
      <mesh position={[IMM[0], Y + 0.03, IMM[2]]} rotation={[-Math.PI / 2, 0, 0]} material={sol} receiveShadow><planeGeometry args={[IMM_W, IMM_W]} /></mesh>
      <mesh position={[IMM[0], Y + H - 0.04, IMM[2]]} rotation={[Math.PI / 2, 0, 0]} material={mur}><planeGeometry args={[IMM_W, IMM_W]} /></mesh>
      {/* façade (face -z) percée d'une grande fenêtre */}
      <Mur x0={x0} x1={x1} h={Y + H} y0={Y} holes={[{ x0: fx - 1.3, x1: fx + 1.3, y0: Y + 0.9, y1: Y + 2.9 }]} mat={brique} pos={[0, 0, z0 + 0.001]} />
      <mesh position={[IMM[0], Y + H / 2, z1]} material={mur}><planeGeometry args={[IMM_W, H]} /></mesh>
      <mesh position={[x0, Y + H / 2, IMM[2]]} rotation={[0, Math.PI / 2, 0]} material={mur}><planeGeometry args={[IMM_W, H]} /></mesh>
      <mesh position={[x1, Y + H / 2, IMM[2]]} rotation={[0, -Math.PI / 2, 0]} material={mur}><planeGeometry args={[IMM_W, H]} /></mesh>
      {/* croisée de la fenêtre */}
      {[[fx, Y + 1.9, 0.06, 2.0], [fx - 1.3, Y + 1.9, 0.1, 2.0], [fx + 1.3, Y + 1.9, 0.1, 2.0]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, z0 + 0.05]}><boxGeometry args={[w, h, 0.08]} /><meshStandardMaterial color="#EDE6D6" /></mesh>)}
      <mesh position={[fx, Y + 1.9, z0 + 0.05]}><boxGeometry args={[2.6, 0.06, 0.08]} /><meshStandardMaterial color="#EDE6D6" /></mesh>
      <mesh position={[fx, Y + 0.88, z0 + 0.2]}><boxGeometry args={[2.8, 0.06, 0.4]} /><meshStandardMaterial color="#EDE6D6" /></mesh>
      {/* bureau devant la fenêtre, manipulateur et fils qui courent au plafond */}
      <mesh position={[fx, Y + 0.76, z0 + 0.9]} castShadow receiveShadow><boxGeometry args={[1.8, 0.06, 0.8]} /><meshStandardMaterial color="#6A3A1E" roughness={0.6} /></mesh>
      {[[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]].map(([dx, dz], i) => <mesh key={i} position={[fx + dx, Y + 0.38, z0 + 0.9 + dz]}><boxGeometry args={[0.06, 0.76, 0.06]} /><meshStandardMaterial color="#4A2A14" /></mesh>)}
      <Manipulateur at={[fx + 0.3, Y + 0.79, z0 + 1.0]} ry={0} s={1.4} down={appui} />
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[fx + 0.3 + i * 0.05, Y + 2.2, z0 + 1.0]}><cylinderGeometry args={[0.006, 0.006, 2.8, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
      {/* lampe de bureau */}
      <pointLight position={[fx - 0.5, Y + 2.6, z0 + 2.5]} intensity={6} distance={9} color="#FFE6B8" />
      {lumiere > 0 && <pointLight position={[fx, Y + 1.9, z0 + 1.6]} intensity={lumiere * 18} distance={6} color="#FFF4D0" />}
    </group>
  );
};

// La cabane du télégraphe au bout des tribunes, boîte des fils et poteau
const Cabane: React.FC<{ coupe: number }> = ({ coupe }) => {
  const bois = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('cabane', '#8A6A48'), roughness: 0.8 }), []);
  const plaque = useMemo(() => textTex('plaque-telegraphe', 512, 96, '#1E2E5A', [{ text: 'TÉLÉGRAPHE', size: 64, color: '#F4F1EA', y: 52 }]), []);
  const [bx, by, bz] = BOITE;
  return (
    <group>
      <group position={CABANE}>
        <mesh position={[0, 1.5, 0]} material={bois} castShadow receiveShadow><boxGeometry args={[3, 3, 3]} /></mesh>
        <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.5, 1.2, 4]} /><meshStandardMaterial color="#5A3A2A" /></mesh>
        <mesh position={[0, 2.5, 1.51]}><planeGeometry args={[2.2, 0.42]} /><meshStandardMaterial map={plaque} /></mesh>
      </group>
      {/* poteau bas avec la boîte, et les fils qui montent vers le grand poteau */}
      <mesh position={[bx, by / 2 + 0.2, bz - 0.12]} castShadow><boxGeometry args={[0.14, by + 0.4, 0.14]} /><meshStandardMaterial color="#5A4232" /></mesh>
      <mesh position={[bx, by, bz]} castShadow><boxGeometry args={[0.5, 0.4, 0.2]} /><meshStandardMaterial color="#3A4A3A" roughness={0.5} /></mesh>
      {[-0.15, -0.05, 0.05, 0.15].map((dx, i) => {
        const L = 6.2;
        const pend = coupe;
        return (
          <group key={i} position={[bx + dx, by + 0.2, bz]}>
            {/* bout du fil côté boîte : coupé, il pend */}
            <mesh position={[0, pend > 0 ? 0.06 : 0.25, 0]}><cylinderGeometry args={[0.012, 0.012, pend > 0 ? 0.12 : 0.5, 6]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
            {pend <= 0
              ? <mesh position={[0, 0.5 + L / 2 * 0.95, 0.4]} rotation={[0.13, 0, 0]}><cylinderGeometry args={[0.012, 0.012, L, 6]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
              : <mesh position={[0, 0.5 + L * 0.95 - (L * 0.5) * (0.4 + pend * 0.6), 0.75]} rotation={[0.04 * (1 - pend), 0, 0.05 * (i - 1.5) * pend]}><cylinderGeometry args={[0.012, 0.012, L * (0.4 + pend * 0.6), 6]} /><meshStandardMaterial color="#1a1a1a" /></mesh>}
          </group>
        );
      })}
      <mesh position={[bx, 4, bz + 0.8]} castShadow><cylinderGeometry args={[0.12, 0.15, 8, 8]} /><meshStandardMaterial color="#5A4232" /></mesh>
      <mesh position={[bx, 7.6, bz + 0.8]}><boxGeometry args={[1.4, 0.1, 0.1]} /><meshStandardMaterial color="#5A4232" /></mesh>
    </group>
  );
};

export type HippoProps = {
  frame: number; foule?: boolean; trou?: [number, number]; coupe?: number; lumiere?: number; appui?: number; soir?: boolean;
  arbres?: boolean; children?: React.ReactNode;
};
export const Hippodrome: React.FC<HippoProps> = ({ foule = true, trou, coupe = 0, lumiere = 0, appui = 0, soir = false, arbres = true, children }) => {
  const terre = useMemo(() => new THREE.MeshStandardMaterial({ map: terreTex(), roughness: 1 }), []);
  const herbe = useMemo(() => new THREE.MeshStandardMaterial({ map: herbeTex(), roughness: 1 }), []);
  const palis = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('palissade', '#9A7A58'), roughness: 0.9 }), []);
  return (
    <group>
      <color attach="background" args={[soir ? '#F0C890' : '#9cc4ec']} />
      <Ciel top={soir ? '#4A6AB0' : '#2E6AC8'} mid={soir ? '#E8A878' : '#7AAEE6'} horizon={soir ? '#F8D8A0' : '#EAF0E0'} id={soir ? 'hippo-soir' : 'hippo'} />
      <hemisphereLight args={[soir ? '#ffe0c0' : '#fff4e0', '#6a8a4a', 0.85]} />
      <directionalLight position={[26, 30, 18]} intensity={soir ? 2.0 : 2.6} color={soir ? '#ffd8a8' : '#fff0d8'} castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-32} shadow-camera-right={32} shadow-camera-top={32} shadow-camera-bottom={-32} shadow-camera-far={120} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={herbe} receiveShadow><planeGeometry args={[800, 800]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, (PISTE_Z0 + PISTE_Z1) / 2]} material={terre} receiveShadow><planeGeometry args={[260, PISTE_Z1 - PISTE_Z0]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -4.6]} receiveShadow><planeGeometry args={[56, 2.8]} /><meshStandardMaterial color="#C8B898" roughness={1} /></mesh>
      <Lisse z={PISTE_Z0} />
      <Lisse z={PISTE_Z1} />
      <Tribunes foule={foule} trou={trou} />
      <Arrivee />
      {/* palissade au fond de la pelouse */}
      <mesh position={[0, 2, 11]} material={palis} receiveShadow castShadow><boxGeometry args={[180, 4, 0.2]} /></mesh>
      {arbres && [[-15, 15, 1, true], [-22, 16, 2, false], [-8, 17, 3, false], [-30, 15.5, 4, false]].map(([x, z, s, p], i) => <Arbre key={i} at={[x as number, 0, z as number]} seed={s as number} plateforme={p as boolean} />)}
      {[[12, 22], [30, 20], [45, 25], [-48, 22], [60, 30], [-62, 28]].map(([x, z], i) => <Arbre key={`b${i}`} at={[x, 0, z]} seed={10 + i} s={1.2} />)}
      <Ville lumiere={lumiere} appui={appui} />
      <Cabane coupe={coupe} />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- salle de paris
export const GUICHET: V3 = [0.9, 0, -3.1]; // le guichetier, derrière le comptoir
export const COMPTOIR_Y = 1.1;
export const COMPTOIR_Z = -2.4;
export const TABLEAU_Y = 2.45;
export type Ligne = { n: string; nom: string; cote: string };
export const LIGNES: Ligne[] = [
  { n: '1', nom: 'BELLE DE MAI', cote: '3/1' },
  { n: '2', nom: 'GRAND DUC', cote: '5/2' },
  { n: '3', nom: 'TONNERRE', cote: '8/1' },
  { n: '4', nom: 'PETITE MOUCHE', cote: '20/1' },
  { n: '5', nom: 'LE CAPITAINE', cote: '4/1' },
];
const tableauTex = (gagnant: number, faux: number) => canvasTex(`tableau-paris-${gagnant}-${faux}`, 1024, 512, (g) => {
  g.fillStyle = '#1E2A22'; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = '#C8A060'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 498);
  g.fillStyle = '#F4EEDC'; g.font = '900 54px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('COURSE N° 4', 512, 70);
  g.textAlign = 'left';
  LIGNES.forEach((l, i) => {
    const y = 140 + i * 78;
    const win = gagnant === i;
    if (win) { g.fillStyle = 'rgba(245,211,58,0.9)'; g.fillRect(40, y - 52, 944, 70); }
    g.fillStyle = win ? '#1a1a1a' : '#F4EEDC';
    g.font = '900 52px Nunito, sans-serif';
    g.fillText(l.n, 70, y);
    g.fillText(l.nom, 160, y);
    g.textAlign = 'right'; g.fillText(l.cote, 960, y); g.textAlign = 'left';
    if (faux === i) { g.strokeStyle = '#E04A3A'; g.lineWidth = 10; g.beginPath(); g.moveTo(150, y - 18); g.lineTo(800, y - 18); g.stroke(); }
  });
});

export const SalleParis: React.FC<{ frame: number; gagnant?: number; faux?: number; nuit?: boolean; children?: React.ReactNode }> = ({ gagnant = -1, faux = -1, nuit = false, children }) => {
  const papier = useMemo(() => canvasTex('papier-peint-paris', 128, 128, (g) => {
    g.fillStyle = '#7A3A32'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(232,184,48,0.35)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32 + (i % 2) * 16, 5, 0, Math.PI * 2); g.fill(); }
  }, [6, 3]), []);
  const murMat = useMemo(() => new THREE.MeshStandardMaterial({ map: papier, roughness: 0.9 }), [papier]);
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('parquet-paris', '#6A4024'), roughness: 0.7 }), []);
  const comptoir = useMemo(() => new THREE.MeshStandardMaterial({ map: boisTex('comptoir-paris', '#5A2E18'), roughness: 0.5 }), []);
  const tab = tableauTex(gagnant, faux);
  const plaque = useMemo(() => textTex('plaque-paris', 1024, 140, '#1a1a1a', [{ text: 'SALLE DE PARIS', size: 96, color: '#F5D33A', y: 76 }], '#C8A060'), []);
  return (
    <group>
      <color attach="background" args={['#1a1210']} />
      <hemisphereLight args={['#ffe8c8', '#3a2a20', 0.7]} />
      <directionalLight position={[2, 6, 5]} intensity={1.2} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={sol} receiveShadow><planeGeometry args={[12, 10]} /></mesh>
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#3A2A22" /></mesh>
      <mesh position={[0, 2, -4.2]} material={murMat} receiveShadow><planeGeometry args={[12, 4]} /></mesh>
      <mesh position={[-5.5, 2, 0]} rotation={[0, Math.PI / 2, 0]} material={murMat}><planeGeometry args={[10, 4]} /></mesh>
      <mesh position={[5.5, 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={murMat}><planeGeometry args={[10, 4]} /></mesh>
      <mesh position={[0, 0.5, -4.18]}><planeGeometry args={[12, 1]} /><meshStandardMaterial color="#3A1E14" /></mesh>
      {/* tableau des cotes */}
      <mesh position={[-1.0, TABLEAU_Y, -4.15]}><planeGeometry args={[3.6, 1.8]} /><meshStandardMaterial map={tab} roughness={0.8} /></mesh>
      <mesh position={[-1.0, 3.62, -4.15]}><planeGeometry args={[3.2, 0.44]} /><meshStandardMaterial map={plaque} /></mesh>
      {/* comptoir à guichet grillagé */}
      <mesh position={[1.4, COMPTOIR_Y / 2, COMPTOIR_Z]} material={comptoir} castShadow receiveShadow><boxGeometry args={[3.4, COMPTOIR_Y, 0.6]} /></mesh>
      <mesh position={[1.4, COMPTOIR_Y + 0.03, COMPTOIR_Z]}><boxGeometry args={[3.5, 0.06, 0.7]} /><meshStandardMaterial color="#C8A060" metalness={0.6} roughness={0.35} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[0.2 + i * 0.18, COMPTOIR_Y + 0.6, COMPTOIR_Z - 0.2]}><cylinderGeometry args={[0.01, 0.01, 1.1, 6]} /><meshStandardMaterial color="#C8A060" metalness={0.8} roughness={0.3} /></mesh>)}
      {/* parleur télégraphique sur le comptoir */}
      <group position={[2.6, COMPTOIR_Y + 0.06, COMPTOIR_Z + 0.1]}>
        <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.24, 0.06, 0.18]} /><meshStandardMaterial color="#5A2E18" /></mesh>
        {[-0.05, 0.05].map((x) => <mesh key={x} position={[x, 0.1, 0]}><cylinderGeometry args={[0.035, 0.035, 0.1, 12]} /><meshStandardMaterial color="#C89A3A" metalness={0.8} roughness={0.3} /></mesh>)}
      </group>
      {/* lampes à gaz suspendues */}
      {[[-2.5, 0], [1.5, -0.5], [-0.5, 2]].map(([x, z], i) => (
        <group key={i} position={[x, 3.3, z]}>
          <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.01, 0.01, 0.7, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
          <mesh><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color="#FFF0C8" emissive="#FFD890" emissiveIntensity={1.4} /></mesh>
          <pointLight intensity={nuit ? 5 : 3.5} distance={7} color="#FFD8A0" />
        </group>
      ))}
      {/* crachoir et bancs */}
      <mesh position={[-3.5, 0.24, -1.5]} castShadow><boxGeometry args={[2.4, 0.08, 0.5]} /><meshStandardMaterial color="#5A2E18" /></mesh>
      {[-4.5, -2.5].map((x) => <mesh key={x} position={[x, 0.12, -1.5]}><boxGeometry args={[0.08, 0.24, 0.4]} /><meshStandardMaterial color="#3A1E10" /></mesh>)}
      {children}
    </group>
  );
};

void Eclat;
