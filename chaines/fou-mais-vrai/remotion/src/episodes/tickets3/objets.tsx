import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { TICKET_RATIO, TicketMode, makeTicket, ticketTexture } from './ticket';

// Objets de l'épisode 15 (le ticket « morpion »). Unités : mètres.

const tickets = new Map<number, ReturnType<typeof makeTicket>>();
export const ticketData = (seed: number, gagnant = true) => {
  const k = seed * 2 + (gagnant ? 1 : 0);
  if (!tickets.has(k)) tickets.set(k, makeTicket(seed, gagnant));
  return tickets.get(k)!;
};

// Ticket à gratter, debout ou à plat ; `w` = largeur en mètres (vrai ticket ≈ 0,1 m, ticket géant ≈ 3 m)
export const TicketMorpion: React.FC<{ at: V3; rot?: [number, number, number]; w?: number; seed?: number; gagnant?: boolean; mode?: TicketMode; glow?: number }> = ({ at, rot = [0, 0, 0], w = 0.1, seed = 1, gagnant = true, mode = {}, glow = 0 }) => {
  const tex = ticketTexture(ticketData(seed, gagnant), seed, mode);
  const h = w * TICKET_RATIO;
  return (
    <group position={at} rotation={rot}>
      <mesh castShadow><boxGeometry args={[w, h, Math.max(0.001, w * 0.012)]} /><meshStandardMaterial color="#f2e8d0" roughness={0.8} /></mesh>
      <mesh position={[0, 0, w * 0.0065]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={glow} roughness={0.75} />
      </mesh>
    </group>
  );
};

// Pile de tickets (vue de côté : tranches crème, celui du dessus visible)
export const PileTickets: React.FC<{ at: V3; n?: number; ry?: number; seed?: number; etiquette?: string; couleur?: string }> = ({ at, n = 10, ry = 0, seed = 3, etiquette, couleur = '#2E8A4A' }) => {
  const r = useMemo(() => rand(seed), [seed]);
  const offs = useMemo(() => Array.from({ length: n }, () => [(r() - 0.5) * 0.01, (r() - 0.5) * 0.2] as [number, number]), [n, r]);
  const tag = etiquette ? textTex(`etiq-${etiquette}-${couleur}`, 512, 160, couleur, [{ text: etiquette, size: 78, y: 84, color: '#fff', weight: 900 }], '#241726') : null;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {offs.map(([dx, a], i) => (
        <mesh key={i} position={[dx, 0.002 + i * 0.0022, 0]} rotation={[0, a, 0]} castShadow>
          <boxGeometry args={[0.1, 0.0018, 0.15]} />
          <meshStandardMaterial color={i % 2 ? '#f6ecd4' : '#efe2c4'} roughness={0.8} />
        </mesh>
      ))}
      <TicketMorpion at={[0, 0.004 + n * 0.0022, 0]} rot={[-Math.PI / 2, 0, offs[n - 1][1]]} w={0.1} seed={seed} />
      {tag && <mesh position={[0, 0.003, 0.11]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.12, 0.0375]} /><meshStandardMaterial map={tag} roughness={0.7} /></mesh>}
    </group>
  );
};

// Enveloppe kraft adressée à la loterie
export const Enveloppe: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; open?: number }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, open = 0 }) => {
  const tex = textTex('env-olg', 768, 384, '#d8b07a', [
    { text: 'LOTERIE DE L\'ONTARIO', size: 44, y: 190, color: '#241726', weight: 800 },
    { text: 'Service de la sécurité', size: 30, y: 240, color: '#241726', weight: 600 },
    { text: 'URGENT', size: 40, y: 80, color: '#C0302A', weight: 900 },
  ]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><boxGeometry args={[0.24, 0.12, 0.006]} /><meshStandardMaterial color="#c9a068" roughness={0.9} /></mesh>
      <mesh position={[0, 0, 0.0035]}><planeGeometry args={[0.24, 0.12]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      <mesh position={[0, 0.06, -0.004]} rotation={[Math.PI - open * 2.2, 0, 0]}>
        <shapeGeometry args={[useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-0.12, 0); sh.lineTo(0.12, 0); sh.lineTo(0, -0.07); sh.closePath(); return sh; }, [])]} />
        <meshStandardMaterial color="#b88e58" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
};

// Gobelet de café à couvercle
export const Gobelet: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.045, 0.035, 0.14, 24]} /><meshStandardMaterial color="#f4f1ea" roughness={0.6} /></mesh>
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.0462, 0.04, 0.05, 24, 1, true]} /><meshStandardMaterial color="#8a5a2a" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.148, 0]}><cylinderGeometry args={[0.048, 0.048, 0.016, 24]} /><meshStandardMaterial color="#2a2a30" roughness={0.5} /></mesh>
  </group>
);

// Sachet de chips
export const Chips: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const tex = textTex('chips', 256, 384, '#E8B83A', [{ text: 'CHIPS', size: 64, y: 160, color: '#C0302A', weight: 1000 }, { text: 'nature', size: 34, y: 230, color: '#241726', weight: 700 }], '#C0302A');
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh castShadow scale={[1, 1, 0.35]}><sphereGeometry args={[0.1, 20, 14]} /><meshStandardMaterial color="#E8B83A" roughness={0.35} metalness={0.2} /></mesh>
      <mesh position={[0, 0, 0.036]}><planeGeometry args={[0.13, 0.17]} /><meshStandardMaterial map={tex} roughness={0.4} transparent /></mesh>
    </group>
  );
};

// Cadeau emballé dont la forme trahit le contenu (une guitare)
export const CadeauGuitare: React.FC<{ at: V3; ry?: number; s?: number; lift?: number }> = ({ at, ry = 0, s = 1, lift = 0 }) => {
  const paper = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#D8342A'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#F5D33A';
    for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.beginPath(); g.arc(x + (y % 128 ? 32 : 0), y + 32, 10, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const mat = <meshStandardMaterial map={paper} roughness={0.45} />;
  return (
    <group position={[at[0], at[1] + lift, at[2]]} rotation={[0, ry, 0.12]} scale={s}>
      <mesh position={[0, 0.32, 0]} scale={[1, 1.05, 0.38]} castShadow><sphereGeometry args={[0.32, 24, 18]} />{mat}</mesh>
      <mesh position={[0, 0.72, 0]} scale={[0.82, 0.85, 0.36]} castShadow><sphereGeometry args={[0.26, 24, 18]} />{mat}</mesh>
      <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[0.1, 0.8, 0.07]} />{mat}</mesh>
      <mesh position={[0, 1.78, 0]} castShadow><boxGeometry args={[0.16, 0.2, 0.08]} />{mat}</mesh>
      {/* ruban et nœud */}
      <mesh position={[0, 0.9, 0]}><boxGeometry args={[0.6, 0.06, 0.26]} /><meshStandardMaterial color="#F5D33A" roughness={0.3} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.1, 0.98, 0.1]} rotation={[0, 0, k * 0.6]} scale={[1, 0.6, 0.4]}><torusGeometry args={[0.07, 0.025, 8, 16]} /><meshStandardMaterial color="#F5D33A" roughness={0.3} /></mesh>)}
    </group>
  );
};

// Ordinateur de 2003 : écran cathodique beige, clavier ; l'écran montre une carte en courbes de niveau
const ecranTex = (kind: 'carte' | 'code') => {
  const key = `crt-${kind}`;
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d')!;
  if (kind === 'carte') {
    g.fillStyle = '#0e2a20'; g.fillRect(0, 0, 512, 384);
    const cols = ['#3AA05A', '#7CBB48', '#E8B83A', '#E8762A', '#D8342A'];
    for (let i = 0; i < 9; i++) { g.strokeStyle = cols[i % 5]; g.lineWidth = 4; g.beginPath(); g.ellipse(250 + i * 4, 190 - i * 3, 220 - i * 22, 150 - i * 15, 0.3, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#F4F1EA'; g.font = '700 22px monospace'; g.fillText('GISEMENT  ·  KRIGEAGE', 20, 360);
  } else {
    g.fillStyle = '#081018'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#5AF07A'; g.font = '700 24px monospace';
    ['SI gagnants < QUOTA', '  ALORS imprimer()', 'nombre = hasard(39)', 'grille[i] = nombre', '...'].forEach((l, i) => g.fillText(l, 24, 60 + i * 52));
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.name = key; return t;
};
export const Ordinateur: React.FC<{ at: V3; ry?: number; s?: number; ecran?: 'carte' | 'code'; glow?: number }> = ({ at, ry = 0, s = 1, ecran = 'carte', glow = 0.9 }) => {
  const tex = useMemo(() => ecranTex(ecran), [ecran]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.2, -0.05]} castShadow><boxGeometry args={[0.42, 0.36, 0.38]} /><meshStandardMaterial color="#d8d0bc" roughness={0.7} /></mesh>
      <mesh position={[0, 0.2, 0.141]}><planeGeometry args={[0.34, 0.26]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={glow} roughness={0.2} /></mesh>
      <mesh position={[0, 0.015, 0.0]}><boxGeometry args={[0.2, 0.03, 0.2]} /><meshStandardMaterial color="#cfc6b0" roughness={0.7} /></mesh>
      <mesh position={[0, 0.012, 0.32]} castShadow><boxGeometry args={[0.44, 0.024, 0.15]} /><meshStandardMaterial color="#e2dac6" roughness={0.7} /></mesh>
    </group>
  );
};

// Lampe de bureau articulée (allumée : petite lumière chaude)
export const LampeBureau: React.FC<{ at: V3; ry?: number; on?: boolean }> = ({ at, ry = 0, on = false }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.08, 0.09, 0.03, 20]} /><meshStandardMaterial color="#2E5A3A" roughness={0.4} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.38, 8]} /><meshStandardMaterial color="#2E5A3A" /></mesh>
    <mesh position={[0.12, 0.38, 0]} rotation={[0, 0, -1.1]}><cylinderGeometry args={[0.012, 0.012, 0.3, 8]} /><meshStandardMaterial color="#2E5A3A" /></mesh>
    <mesh position={[0.24, 0.33, 0]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.09, 0.14, 20, 1, true]} /><meshStandardMaterial color="#2E5A3A" side={THREE.DoubleSide} roughness={0.4} /></mesh>
    <mesh position={[0.25, 0.29, 0]}><sphereGeometry args={[0.03, 12, 8]} /><meshStandardMaterial color="#fff6d0" emissive="#ffd890" emissiveIntensity={on ? 4 : 0} /></mesh>
    {on && <pointLight position={[0.26, 0.22, 0]} intensity={2.2} distance={2.6} decay={2} color="#ffc878" castShadow />}
  </group>
);

// Échantillons de roche (carottes) sur un présentoir
export const Carottes: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => {
  const cols = ['#8a7a6a', '#a8654a', '#6a6a72', '#c0a878', '#5a4a3a'];
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.5, 0.04, 0.16]} /><meshStandardMaterial color="#6a4a2a" roughness={0.8} /></mesh>
      {cols.map((c, i) => <mesh key={i} position={[-0.2 + i * 0.1, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.09 + (i % 2) * 0.03, 14]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>)}
    </group>
  );
};

// Pancarte posée (texte court, en majuscules)
export const Pancarte: React.FC<{ at: V3; ry?: number; text: string; sub?: string; s?: number; color?: string }> = ({ at, ry = 0, text, sub, s = 1, color = '#C0302A' }) => {
  const size = Math.min(110, Math.floor(900 / (text.length * 0.62)));
  const tex = textTex(`pancarte-${text}-${sub}-${color}`, 1024, 512, '#F4F1EA', [
    { text, size, y: sub ? 210 : 256, color, weight: 1000 },
    ...(sub ? [{ text: sub, size: 54, y: 340, color: '#241726', weight: 700 }] : []),
  ], color);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh castShadow><boxGeometry args={[0.8, 0.4, 0.02]} /><meshStandardMaterial color="#f4f1ea" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.8, 0.4]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
    </group>
  );
};

// Pièces d'un et deux dollars canadiens (« huard » doré, « toonie » bicolore), à plat
export const Pieces3 : React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    {[[-0.03, 0, 0.0, '#c9a048', '#c9a048'], [0.025, 0, 0.01, '#b8b8c0', '#c9a048']].map(([x, , z, ext, int], i) => (
      <group key={i} position={[x as number, 0.003 + i * 0.002, z as number]}>
        <mesh castShadow><cylinderGeometry args={[0.014 + i * 0.0015, 0.014 + i * 0.0015, 0.002, 24]} /><meshStandardMaterial color={ext as string} metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0.0012, 0]}><cylinderGeometry args={[0.009, 0.009, 0.0004, 24]} /><meshStandardMaterial color={int as string} metalness={0.8} roughness={0.3} /></mesh>
      </group>
    ))}
  </group>
);
